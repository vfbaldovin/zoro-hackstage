"""Serverul Peach Please / aftermovie personal. Contractul: docs/contract.md (v2.1).

Pornire:  uvicorn main:app --host 0.0.0.0 --port 8000
"""
from __future__ import annotations

import json
import os
import re
import secrets
import subprocess
import threading
import time
import uuid
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

import cv2
import numpy as np
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles

import deck_link
import dropkit_proxy
import faces
import logos
import magic
import montage

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent
DATA = Path(os.environ.get("DATA_DIR", ROOT / "data"))
for d in ("media", "people", "files", "song", "logos"):
    (DATA / d).mkdir(parents=True, exist_ok=True)
EVENT = os.environ.get("EVENT", "hackstage")
TZ = timezone(timedelta(hours=2))
MAX_UPLOAD = 500 * 1024 * 1024

app = FastAPI(title="Peach Please · aftermovie")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.include_router(dropkit_proxy.router)  # /api/kit, /api/gen… merg la serverul DropKit (Node)

index_pool = ThreadPoolExecutor(max_workers=int(os.environ.get("INDEX_WORKERS", "2")))
render_pool = ThreadPoolExecutor(max_workers=int(os.environ.get("RENDER_WORKERS", "2")))
# logo-urile sponsorilor: coadă separată, ca fețele (de care depinde aftermovie-ul) să nu aștepte după ele.
# 8 fire: pe RunPod tot fondul (~6 h de video) se scanează în ~75 min, față de ~3 h pe un fir.
logo_pool = ThreadPoolExecutor(max_workers=int(os.environ.get("LOGO_WORKERS", "8")))
# fișierele urcate acum au firul lor: nu stau la coadă după rescanarea întregului fond (ore, la un logo nou)
logo_new_pool = ThreadPoolExecutor(max_workers=1)
LOGO_DIR = DATA / "logos"
lock = threading.RLock()

# ------------------------------------------------------------------ stare

STATE_FILE = DATA / "state.json"
S: dict = {"users": {}, "tokens": {}, "media": {}, "jobs": {}, "sensors": [], "cheers": [],
           "push": None, "fan_counter": 0}
EMB: dict[str, list[np.ndarray]] = {}  # amprente doar pentru oamenii cu selfie


def save():
    with lock:
        tmp = STATE_FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(S, default=str))
        tmp.replace(STATE_FILE)


def load():
    global S
    if STATE_FILE.exists():
        S = json.loads(STATE_FILE.read_text())
    for f in (DATA / "people").glob("*.npy"):
        EMB[f.stem] = list(np.load(f))


load()


@app.on_event("startup")
def _resume_queue():
    """După o repornire, fișierele rămase neindexate și clipurile neterminate se reiau singure."""
    for mid, m in list(S["media"].items()):
        if m.get("status") == "queued":
            index_pool.submit(index_media, mid)
    for jid, j in list(S["jobs"].items()):
        if j.get("status") in ("queued", "working"):
            j["status"] = "queued"
            render_pool.submit(run_job, jid)
    queue_logo_scans()


class ApiError(HTTPException):
    def __init__(self, status: int, code: str, message: str):
        super().__init__(status_code=status, detail={"error": code, "message": message})


@app.exception_handler(HTTPException)
async def http_error(_req: Request, exc: HTTPException):
    if isinstance(exc.detail, dict):
        return JSONResponse(exc.detail, status_code=exc.status_code)
    return JSONResponse({"error": "error", "message": str(exc.detail)}, status_code=exc.status_code)


@app.exception_handler(Exception)
async def any_error(_req: Request, exc: Exception):
    return JSONResponse({"error": "server_error", "message": "Ceva n-a mers pe server. Încearcă din nou."},
                        status_code=500)


def now() -> datetime:
    return datetime.now(TZ)


def iso(dt: datetime) -> str:
    return dt.astimezone(TZ).isoformat(timespec="seconds")


def parse_dt(s: str | None) -> datetime | None:
    if not s:
        return None
    try:
        dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
        return dt if dt.tzinfo else dt.replace(tzinfo=TZ)
    except ValueError:
        return None


def user_of(authorization: str | None = Header(default=None)) -> dict:
    token = (authorization or "").removeprefix("Bearer ").strip()
    uid = S["tokens"].get(token)
    if not uid or uid not in S["users"]:
        raise ApiError(401, "bad_token", "Sesiunea a expirat. Deschide din nou linkul.")
    return S["users"][uid]


def rnd(n=6) -> str:
    return secrets.token_hex(n)[:n * 2]


# ------------------------------------------------------------------ lineup

def lineup() -> list[dict]:
    p = ROOT / "lineup.json"
    return json.loads(p.read_text()) if p.exists() else []


def slot_at(dt: datetime | None) -> dict | None:
    if not dt:
        return None
    for s in lineup():
        a, b = parse_dt(s.get("start")), parse_dt(s.get("end"))
        if a and b and a <= dt < b:
            return s
    return None


# ------------------------------------------------------------------ fișiere

def probe(path: Path) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams",
                          str(path)], capture_output=True, text=True).stdout
    try:
        return json.loads(out)
    except json.JSONDecodeError:
        return {}


def capture_time(path: Path, kind: str, info: dict) -> tuple[datetime | None, str]:
    if kind == "photo":
        try:
            from PIL import Image

            exif = Image.open(path).getexif()
            raw = exif.get_ifd(0x8769).get(36867) or exif.get(306)
            if raw:
                return datetime.strptime(raw, "%Y:%m:%d %H:%M:%S").replace(tzinfo=TZ), "file"
        except Exception:
            pass
        return None, "upload"
    tags = (info.get("format") or {}).get("tags") or {}
    for k in ("com.apple.quicktime.creationdate", "creation_time"):
        v = tags.get(k)
        if v:
            dt = parse_dt(v)
            if dt:
                return dt, "file"
    return None, "upload"


def to_jpeg_if_needed(path: Path) -> Path:
    if path.suffix.lower() in (".heic", ".heif"):
        from PIL import Image
        import pillow_heif

        pillow_heif.register_heif_opener()
        out = path.with_suffix(".jpg")
        img = Image.open(path)
        exif = img.info.get("exif")
        img.convert("RGB").save(out, quality=92, **({"exif": exif} if exif else {}))
        path.unlink(missing_ok=True)
        return out
    return path


# ------------------------------------------------------------------ indexare

def index_media(mid: str, people: dict | None = None):
    """Caută oamenii înscriși în fișier. Fără `people` = toți cei înscriși."""
    m = S["media"].get(mid)
    if not m:
        return
    people = EMB if people is None else people
    try:
        res = faces.scan_media(m["kind"], m["path"], {k: v for k, v in people.items() if v})
        with lock:
            m["faces"] = res["faces"]
            keep = [h for h in m.get("hits", []) if h["person"] not in people]
            m["hits"] = keep + res["hits"]
            m["status"] = "indexed"
            save()
    except Exception as e:  # noqa: BLE001
        with lock:
            m["status"] = "error"
            m["error"] = str(e)[:300]
            save()
    if people is EMB and m.get("status") == "indexed":  # doar la prima indexare, nu la rescan-ul pentru un om nou
        logo_new_pool.submit(scan_logos, mid)


# ------------------------------------------------------------------ logo-urile sponsorilor (E6)

LOGO_GEN = [0]  # crește la fiecare rezultat nou; expunerea din clipuri se recalculează atunci
_EXPOSURE: dict[str, tuple[int, list[dict]]] = {}


def scan_logos(mid: str, force: bool = False):
    """Caută logo-urile din data/logos/ într-un fișier din fond. Fără logo-uri de referință nu face nimic."""
    m = S["media"].get(mid)
    refs = logos.load(LOGO_DIR)
    if not m or m.get("status") != "indexed" or not refs:
        return
    sig = logos.signature(refs)
    if not force and (m.get("logos") or {}).get("sig") == sig:
        return
    try:
        res = logos.scan_media(m["kind"], m["path"], refs, int(m.get("w") or 0), int(m.get("h") or 0))
        rec = {"sig": sig, "fps": res["fps"], "hits": res["hits"]}
    except Exception as e:  # noqa: BLE001  (o eroare aici nu atinge fețele sau aftermovie-ul)
        rec = {"sig": sig, "fps": logos.FPS_SCAN, "hits": [], "error": str(e)[:200]}
    with lock:
        if mid in S["media"]:
            S["media"][mid]["logos"] = rec
            LOGO_GEN[0] += 1
            save()


def queue_logo_scans(force: bool = False) -> int:
    """Pune în coadă fișierele indexate care n-au fost căutate cu setul curent de logo-uri."""
    refs = logos.load(LOGO_DIR)
    if not refs:
        return 0
    sig = logos.signature(refs)
    n = 0
    for mid, m in list(S["media"].items()):
        if m.get("status") == "indexed" and (force or (m.get("logos") or {}).get("sig") != sig):
            logo_pool.submit(scan_logos, mid, force)
            n += 1
    return n


def _media_of_segment(seg: dict) -> dict | None:
    """face_id = f_<media_id>_<zecimi> (sau c_… la Cheers Cam); verificăm și numele fișierului."""
    parts = (seg.get("face_id") or "").split("_")
    m = S["media"].get("_".join(parts[1:-1])) if len(parts) > 2 else None
    return m if m and Path(m["path"]).name == seg.get("src") else None


def clip_exposure(job: dict) -> list[dict]:
    """Cât s-a văzut fiecare logo în aftermovie-ul ăsta: [{logo, media_id, role, seconds, share_avg, zones, t_src}]."""
    jid = job["job_id"]
    cached = _EXPOSURE.get(jid)
    if cached and cached[0] == LOGO_GEN[0]:
        return cached[1]
    recs = []
    for seg in (job.get("render") or {}).get("segments", []):
        m = _media_of_segment(seg)
        if m and m.get("logos"):
            for r in logos.segment_exposure(seg, m["logos"], m["kind"]):
                recs.append({**r, "media_id": m["media_id"], "role": seg.get("role")})
    _EXPOSURE[jid] = (LOGO_GEN[0], recs)
    return recs


def sponsor_stats() -> list[dict]:
    """Tabloul sponsorilor. `media` și `seconds` sunt din fond (ca în contract); restul, din aftermovie-uri."""
    agg: dict[str, dict] = {}

    def row(name: str) -> dict:
        return agg.setdefault(name, {"logo": name, "media": 0, "seconds": 0.0, "clips": 0, "clip_seconds": 0.0,
                                     "shared_clips": 0, "shared_seconds": 0.0, "share_sum": 0.0, "share_max": 0.0,
                                     "zones": Counter(), "roles": Counter(), "places": Counter(), "points": Counter()})

    for r in logos.load(LOGO_DIR):
        row(r.name)
    for m in list(S["media"].values()):
        for name, sec in logos.pool_seconds(m.get("logos"), m["kind"]).items():
            r = row(name)
            r["media"] += 1
            r["seconds"] += sec
    for j in list(S["jobs"].values()):
        if j.get("status") != "done":
            continue
        per_logo = Counter()
        for e in clip_exposure(j):
            r, sec = row(e["logo"]), e["seconds"]
            per_logo[e["logo"]] += sec
            r["clip_seconds"] += sec
            r["share_sum"] += e["share_avg"] * sec
            r["share_max"] = max(r["share_max"], e["share_max"])
            r["zones"].update(e["zones"])
            r["roles"][e["role"]] += sec
            m = S["media"].get(e["media_id"])
            base = parse_dt(m["taken_at"]) if m else None
            sl = slot_at(base + timedelta(seconds=e["t_src"])) if base else None
            r["places"][(sl.get("stage"), sl.get("slot")) if sl else (None, None)] += sec
            if m and m.get("lat") is not None and m.get("lon") is not None:
                r["points"][(round(float(m["lat"]), 4), round(float(m["lon"]), 4))] += sec
        for name, sec in per_logo.items():
            agg[name]["clips"] += 1
            if j.get("shared"):
                agg[name]["shared_clips"] += 1
                agg[name]["shared_seconds"] += sec
    out = []
    for r in agg.values():
        cs = r["clip_seconds"]
        out.append({"logo": r["logo"], "media": r["media"], "seconds": round(r["seconds"], 1),
                    "clips": r["clips"], "clip_seconds": round(cs, 1),
                    "shared_clips": r["shared_clips"], "shared_seconds": round(r["shared_seconds"], 1),
                    "screen_share": round(r["share_sum"] / cs, 3) if cs else 0.0,
                    "screen_share_max": round(r["share_max"], 3),
                    "zones": [{"zone": z, "seconds": round(v, 1)} for z, v in r["zones"].most_common()],
                    "roles": [{"role": k, "seconds": round(v, 1)} for k, v in r["roles"].most_common()],
                    "places": [{"stage": st, "slot": sl, "seconds": round(v, 1)}
                               for (st, sl), v in r["places"].most_common()],
                    "points": [{"lat": la, "lon": lo, "seconds": round(v, 1)}
                               for (la, lo), v in r["points"].most_common()]})
    out.sort(key=lambda r: (-r["clip_seconds"], -r["seconds"], r["logo"]))
    return out


def _safe_sponsors() -> list[dict]:
    try:  # tabloul nu are voie să cadă din cauza logo-urilor
        return sponsor_stats()
    except Exception:  # noqa: BLE001
        return []


def rescan_for(uid: str):
    """Omul nou înscris e căutat în tot ce s-a urcat deja."""
    one = {uid: EMB.get(uid, [])}
    for mid, m in list(S["media"].items()):
        if m.get("status") == "indexed":
            index_pool.submit(index_media, mid, one)


# ------------------------------------------------------------------ 1. înscriere

def _read_image(data: bytes):
    img = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise ApiError(415, "bad_type", "Poza nu a putut fi citită. Încearcă din nou.")
    return img


def _add_embedding(uid: str, img) -> None:
    emb, why = faces.enroll_embedding(img)
    if emb is None:
        msg = {"no_face": "Nu ți-am văzut fața. Apropie telefonul și caută lumină.",
               "many_faces": "Sunt mai multe fețe în cadru. Fă selfie-ul singur."}[why]
        raise ApiError(422, why, msg)
    EMB.setdefault(uid, []).append(emb)
    np.save(DATA / "people" / f"{uid}.npy", np.stack(EMB[uid]))


@app.post("/api/join")
async def join(event: str = Form(EVENT), name: str = Form(""), age_band: str = Form("18+"),
               consent: str = Form("false"), selfie: UploadFile | None = File(None)):
    if selfie is not None and consent != "true":
        raise ApiError(403, "no_consent", "Avem nevoie de acordul tău ca să te căutăm în poze.")
    if age_band == "14-15" and selfie is not None:
        raise ApiError(403, "no_consent", "Sub 16 ani, căutarea pornește doar după acordul unui părinte.")
    uid = "u_" + rnd(3)
    token = secrets.token_urlsafe(24)
    with lock:
        S["fan_counter"] += 1
        user = {"user_id": uid, "name": name.strip()[:40], "age_band": age_band, "event": event,
                "fan_number": S["fan_counter"], "can_search": False, "angles": [],
                "created": iso(now()), "consent_at": iso(now()) if consent == "true" else None}
        S["users"][uid] = user
        S["tokens"][token] = uid
    if selfie is not None:
        try:
            _add_embedding(uid, _read_image(await selfie.read()))
        except ApiError:
            with lock:
                S["users"].pop(uid, None)
                S["tokens"].pop(token, None)
            raise
        user["can_search"] = True
        user["angles"] = ["center"]
        threading.Thread(target=rescan_for, args=(uid,), daemon=True).start()
    save()
    return {"user_id": uid, "token": token, "fan_number": user["fan_number"], "can_search": user["can_search"]}


@app.post("/api/me/match")
def me_match(photo: UploadFile = File(...), user: dict = Depends(user_of)):
    """Ești în poza asta? Telefonul trimite o miniatură din galerie; nu o păstrăm nicăieri."""
    embs = EMB.get(user["user_id"])
    if not embs:
        raise ApiError(403, "no_consent", "Fă-ți întâi selfie-ul, ca să știm pe cine căutăm.")
    found = faces.detect(_read_image(photo.file.read()))
    score = max((float(np.max(np.stack(embs) @ f.emb)) for f in found if f.emb is not None), default=0.0)
    return {"me": score >= faces.THRESHOLD, "score": round(score, 3), "faces": len(found)}


@app.post("/api/join/frame")
async def join_frame(frame: UploadFile = File(...), angle: str = Form("center"), user: dict = Depends(user_of)):
    if not user.get("consent_at"):
        raise ApiError(403, "no_consent", "Avem nevoie de acordul tău ca să te căutăm în poze.")
    _add_embedding(user["user_id"], _read_image(await frame.read()))
    with lock:
        if angle not in user["angles"]:
            user["angles"].append(angle)
        first = not user["can_search"]
        user["can_search"] = True
        save()
    complete = {"center", "left", "right"} <= set(user["angles"])
    if complete or first:
        threading.Thread(target=rescan_for, args=(user["user_id"],), daemon=True).start()
    return {"accepted": True, "angles_done": user["angles"], "complete": complete}


# ------------------------------------------------------------------ 2. încărcare

ALLOWED = {".jpg": "photo", ".jpeg": "photo", ".png": "photo", ".heic": "photo", ".heif": "photo",
           ".mp4": "video", ".mov": "video", ".m4v": "video"}


def register_media(path: Path, owner: str | None, taken_at: str | None, lat, lon, source: str) -> dict:
    kind = ALLOWED.get(path.suffix.lower())
    if kind == "photo":
        path = to_jpeg_if_needed(path)
    info = probe(path)
    vs = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), {})
    w, h = int(vs.get("width") or 0), int(vs.get("height") or 0)
    rot = 0
    for sd in vs.get("side_data_list", []) or []:
        rot = int(sd.get("rotation", 0) or 0)
    if abs(rot) == 90:
        w, h = h, w
    dur = float((info.get("format") or {}).get("duration") or 0) if kind == "video" else 0
    dt = parse_dt(taken_at)
    src = "phone" if dt else None
    if not dt:
        dt, src = capture_time(path, kind, info)
    if not dt:
        dt, src = now(), "upload"
    mid = "m_" + rnd(4)
    m = {"media_id": mid, "owner": owner, "kind": kind, "path": str(path), "w": w, "h": h, "duration": dur,
         "taken_at": iso(dt), "time_source": src, "lat": lat, "lon": lon, "source": source,
         "status": "queued", "faces": 0, "hits": [], "created": iso(now())}
    with lock:
        S["media"][mid] = m
        save()
    index_pool.submit(index_media, mid)
    return m


@app.post("/api/media")
async def upload_media(file: UploadFile = File(...), taken_at: str | None = Form(None), lat: float | None = Form(None),
                       lon: float | None = Form(None), source: str = Form("fan"), user: dict = Depends(user_of)):
    ext = Path(file.filename or "").suffix.lower() or ".jpg"
    if ext not in ALLOWED:
        raise ApiError(415, "bad_type", "Putem primi doar poze (JPEG, PNG, HEIC) și clipuri (MP4, MOV).")
    dest = DATA / "media" / f"up_{rnd(5)}{ext}"
    size = 0
    with dest.open("wb") as f:
        while chunk := await file.read(1 << 20):
            size += len(chunk)
            if size > MAX_UPLOAD:
                f.close()
                dest.unlink(missing_ok=True)
                raise ApiError(413, "too_large", "Fișierul e prea mare (maxim 500 MB).")
            f.write(chunk)
    m = register_media(dest, user["user_id"], taken_at, lat, lon, source)
    return {"media_id": m["media_id"], "status": m["status"]}


@app.get("/api/media/{mid}")
def media_status(mid: str):
    m = S["media"].get(mid)
    if not m:
        raise ApiError(404, "not_found", "Fișierul nu există.")
    return {k: m.get(k) for k in ("status", "faces", "taken_at", "time_source", "error")}


# ------------------------------------------------------------------ 3. Cheers Cam

@app.post("/api/cheers")
def cheers(user: dict = Depends(user_of)):
    t = now()
    with lock:
        S["cheers"].append({"user": user["user_id"], "t": iso(t)})
        save()
    return {"ok": True, "window": {"from": iso(t), "to": iso(t + timedelta(seconds=10))}}


# ------------------------------------------------------------------ 4. senzori, live, push

@app.post("/api/sensors")
async def sensors(req: Request, user: dict = Depends(user_of)):
    body = await req.json()
    with lock:
        for s in (body.get("samples") or [])[:200]:
            S["sensors"].append({"user": user["user_id"], **{k: s.get(k) for k in ("t", "level", "motion", "lat", "lon")}})
        S["sensors"] = S["sensors"][-20000:]
    return {"ok": True}


@app.get("/api/live")
def live():
    cutoff = now() - timedelta(seconds=10)
    recent = [s for s in S["sensors"] if (parse_dt(s.get("t")) or cutoff) >= cutoff]
    phones = len({s["user"] for s in recent})
    energy = 0.0
    if recent:
        energy = min(1.0, float(np.mean([0.7 * (s.get("level") or 0) + 0.3 * min(1.0, (s.get("motion") or 0) / 3)
                                         for s in recent])))
    peak = S.get("energy_peak")
    if energy > (peak or {}).get("energy", 0):
        sl = slot_at(now())
        S["energy_peak"] = peak = {"t": iso(now()), "slot": sl["slot"] if sl else None, "energy": round(energy, 2)}
    return {"energy": round(energy, 2), "phones": phones, "peak": peak, "push": S.get("push")}


@app.post("/api/push")
async def push(req: Request):
    body = await req.json()
    with lock:
        S["push"] = {"text": str(body.get("text", ""))[:140], "t": iso(now())}
        save()
    return Response(status_code=204)


@app.get("/api/lineup")
def get_lineup():
    return lineup()


# ------------------------------------------------------------------ 6. aftermovie

def _moments_for(uid: str, t_from: datetime | None, t_to: datetime | None, exclude: set[str]) -> list[dict]:
    cands = []
    for mid, m in S["media"].items():
        hits = [h for h in m.get("hits", []) if h["person"] == uid]
        base = parse_dt(m["taken_at"])
        if m["kind"] == "photo":
            groups = [hits] if hits else []
        else:  # clipurile: aparițiile apropiate (sub 2 s) devin un singur moment
            groups, cur = [], []
            for h in sorted(hits, key=lambda h: h["t"]):
                if cur and h["t"] - cur[-1]["t"] > 2.0:
                    groups.append(cur)
                    cur = []
                cur.append(h)
            if cur:
                groups.append(cur)
        for g in groups:
            best = max(g, key=lambda h: h["sim"] * (h["size"] ** 0.5))
            fid = f"f_{mid}_{int(best['t'] * 10)}"
            if fid in exclude:
                continue
            at = base + timedelta(seconds=best["t"]) if base else None
            if (t_from and at and at < t_from) or (t_to and at and at > t_to):
                continue
            cands.append({"face_id": fid, "media": m, "t": best["t"], "bbox": best["bbox"], "at": at,
                          "sim": best["sim"], "track": g,
                          "score": best["sim"] * (best["size"] ** 0.5) * (1.2 if len(g) > 2 else 1.0)})
    # Cheers Cam: momentul de „noroc” al omului, chiar fără potrivire de față
    for c in S["cheers"]:
        if c["user"] != uid:
            continue
        ct = parse_dt(c["t"])
        for m in S["media"].values():
            if m["source"] != "cheers_cam" or m["kind"] != "video":
                continue
            a = parse_dt(m["taken_at"])
            if a and a <= ct <= a + timedelta(seconds=m["duration"]):
                off = (ct - a).total_seconds() + 3
                cands.append({"face_id": f"c_{m['media_id']}_{int(off)}", "media": m, "t": off, "sim": 0.6, "track": [],
                              "bbox": [m["w"] * 0.4, m["h"] * 0.3, m["w"] * 0.6, m["h"] * 0.5], "at": ct, "score": 99})
    # un bazin de candidați buni (cel mult 4 pe fișier); montajul alege din ei după calitate și ritm
    cands.sort(key=lambda c: -c["score"])
    per, chosen = Counter(), []
    for c in cands:
        if per[c["media"]["media_id"]] >= 4:
            continue
        per[c["media"]["media_id"]] += 1
        chosen.append(c)
        if len(chosen) >= int(os.environ.get("MOMENT_POOL", "48")):
            break
    chosen.sort(key=lambda c: c["at"] or now())
    return chosen


def _render_input(c: dict) -> dict:
    m = c["media"]
    return {"path": m["path"], "kind": m["kind"], "t": c["t"], "bbox": c["bbox"], "w": m["w"], "h": m["h"],
            "duration": m.get("duration"), "sim": c.get("sim", 0.5), "track": c.get("track") or [],
            "at_s": c["at"].timestamp() if c["at"] else None, "label": _label(c), "face_id": c["face_id"]}


def _label(c: dict) -> str:
    at = c["at"]
    sl = slot_at(at)
    parts = [at.astimezone(TZ).strftime("%H:%M")] if at else []
    if sl:
        parts.append(sl.get("stage") or sl.get("slot"))
    return " · ".join(p for p in parts if p)


def _personality(n: int, by_others: int) -> str:
    if by_others >= max(2, n // 2):
        return "Vedeta mulțimii"
    if n >= 7:
        return "Motorul ringului"
    if n >= 4:
        return "Mereu în cadru"
    return "Apariție de neuitat"


def _song_dir(name: str | None) -> Path:
    """`song` = numele unui folder din data/songs/ (ex. „disco-funk”); altfel piesa implicită din data/song/."""
    if name and name not in ("auto", "demo") and "/" not in name and ".." not in name:
        d = DATA / "songs" / name
        if (d / "song.json").exists():
            return d
    return DATA / "song"


def run_job(jid: str):
    job = S["jobs"][jid]
    uid = job["user"]
    user = S["users"][uid]
    try:
        job["status"] = "working"
        # așteaptă fișierele omului încă în lucru (cel mult 60 s)
        deadline = time.time() + 60
        while time.time() < deadline:
            pending = [m for m in S["media"].values() if m["owner"] == uid and m["status"] == "queued"]
            job["pending_media"] = len(pending)
            if not pending:
                break
            time.sleep(1)
        song_dir = _song_dir(job.get("song"))
        pool = _moments_for(uid, parse_dt(job.get("from")), parse_dt(job.get("to")), set(job.get("exclude_faces", [])))
        target = float(job.get("duration") or os.environ.get("CLIP_SECONDS", "20"))
        picked = montage.choose([_render_input(c) for c in pool],
                                montage.count_slots(song_dir, target), job.get("seed")) if pool else []
        by_fid = {c["face_id"]: c for c in pool}
        chosen = [by_fid[p["face_id"]] for p in picked]
        if not chosen:
            job["status"] = "no_match"
            save()
            return
        moments = []
        for c in chosen:
            m = c["media"]
            thumb = DATA / "files" / f"t_{c['face_id']}_{rnd(3)}.jpg"
            montage.face_thumb(m["path"], m["kind"], c["t"], c["bbox"], thumb)
            sl = slot_at(c["at"])
            moments.append({"media_id": m["media_id"], "face_id": c["face_id"], "taken_at": iso(c["at"]) if c["at"] else None,
                            "time_source": m["time_source"], "slot": sl.get("slot") if sl else None,
                            "stage": sl.get("stage") if sl else None, "by_me": m["owner"] == uid,
                            "source": m["source"], "angles": [], "thumb_url": f"/files/{thumb.name}"})
            job["moments"] = moments
            job["progress"] = round(0.1 * len(moments) / len(chosen), 2)
        by_others = sum(1 for x in moments if not x["by_me"])
        label = _personality(len(moments), by_others)
        job["end_card"] = {"label": label, "fan_number": user["fan_number"],
                           "stats": [f"{len(moments)} momente", f"{by_others} filmate de alții"]}
        slots = Counter(x["slot"] for x in moments if x["slot"])
        job["song"] = job.get("song") if job.get("song") not in (None, "auto") else "demo"
        name = f"j_{jid[2:]}_{rnd(4)}"
        out, poster = DATA / "files" / f"{name}.mp4", DATA / "files" / f"{name}.jpg"
        end_lines = [label.upper(), f"{user['name']} · Fan #{user['fan_number']:04d}",
                     f"{len(moments)} momente · {by_others} filmate de alții"]
        if slots:
            end_lines.append(slots.most_common(1)[0][0])

        def prog(p):
            job["progress"] = round(p, 2)

        if job.get("mode") == "magic" or job.get("vfx_prompt"):
            # modul Magic (fluxul lui Robert): poze vii cu Kling, efect Aleph pe un moment; eșecurile rămân reale
            picked = magic.apply(picked, job, DATA, progress=prog, pool=[_render_input(c) for c in pool])
        res = montage.render(picked, song_dir, out, poster, end_lines, progress=prog, target=target,
                             seed=job.get("seed"))
        job["render"] = {"duration": res["duration"], "timings": res["timings"], "segments": res["segments"]}
        job.update(status="done", video_url=f"/files/{out.name}", poster_url=f"/files/{poster.name}", progress=1.0,
                   finished=iso(now()))
        S.setdefault("stats", {}).setdefault("clips_created", 0)
        S["stats"]["clips_created"] += 1
    except Exception as e:  # noqa: BLE001
        job["status"] = "error"
        job["error"] = str(e)[:500]
    save()


@app.post("/api/clips")
async def create_clip(req: Request, user: dict = Depends(user_of)):
    if not user.get("can_search"):
        raise ApiError(403, "no_consent", "Fă-ți întâi selfie-ul ca să te putem găsi.")
    body = await req.json() if (await req.body()) else {}
    if body.get("vfx_prompt"):
        ok, why = magic.prompt_ok(body["vfx_prompt"])
        if not ok:
            raise ApiError(400, "bad_request", why)
    jid = "j_" + rnd(3)
    job = {"job_id": jid, "user": user["user_id"], "status": "queued", "progress": 0.0, "pending_media": 0,
           "song": body.get("song", "auto"), "from": body.get("from"), "to": body.get("to"),
           "exclude_faces": body.get("exclude_faces") or [], "mode": body.get("mode", "simplu"), "vfx_prompt": body.get("vfx_prompt"), "moments": [], "created": iso(now()), "shared": False}
    if isinstance(body.get("duration"), (int, float)):  # opțional, pentru demo: 15–25 s
        job["duration"] = float(body["duration"])
    if isinstance(body.get("seed"), int):  # opțional: altă alegere de momente
        job["seed"] = body["seed"]
    with lock:
        S["jobs"][jid] = job
        save()
    render_pool.submit(run_job, jid)
    return {"job_id": jid}


def _job_for(jid: str, user: dict) -> dict:
    job = S["jobs"].get(jid)
    if not job or job["user"] != user["user_id"]:
        raise ApiError(404, "not_found", "Aftermovie-ul nu există.")
    return job


@app.get("/api/clips/{jid}")
def clip_status(jid: str, user: dict = Depends(user_of)):
    job = _job_for(jid, user)
    keys = ("status", "progress", "pending_media", "song", "from", "to", "video_url", "poster_url", "end_card",
            "moments", "error")
    return {k: job.get(k) for k in keys}


@app.get("/api/clips/{jid}/faces")
def clip_faces(jid: str, user: dict = Depends(user_of)):
    job = _job_for(jid, user)
    return [{"face_id": m["face_id"], "url": m["thumb_url"]} for m in job.get("moments", [])]


@app.post("/api/clips/{jid}/shared")
def clip_shared(jid: str, user: dict = Depends(user_of)):
    job = _job_for(jid, user)
    with lock:
        job["shared"] = True
        save()
    return Response(status_code=204)


# ------------------------------------------------------------------ 7. ștergere

@app.delete("/api/me")
def delete_me(user: dict = Depends(user_of)):
    uid = user["user_id"]
    with lock:
        EMB.pop(uid, None)
        (DATA / "people" / f"{uid}.npy").unlink(missing_ok=True)
        for mid in [k for k, m in S["media"].items() if m["owner"] == uid]:
            Path(S["media"][mid]["path"]).unlink(missing_ok=True)
            del S["media"][mid]
        for m in S["media"].values():
            m["hits"] = [h for h in m.get("hits", []) if h["person"] != uid]
        for jid in [k for k, j in S["jobs"].items() if j["user"] == uid]:
            j = S["jobs"].pop(jid)
            for key in ("video_url", "poster_url"):
                if j.get(key):
                    (DATA / "files" / Path(j[key]).name).unlink(missing_ok=True)
            for mo in j.get("moments", []):
                (DATA / "files" / Path(mo["thumb_url"]).name).unlink(missing_ok=True)
        S["sensors"] = [s for s in S["sensors"] if s["user"] != uid]
        S["cheers"] = [c for c in S["cheers"] if c["user"] != uid]
        S["tokens"] = {t: u for t, u in S["tokens"].items() if u != uid}
        S["users"].pop(uid, None)
        save()
    return Response(status_code=204)


# ------------------------------------------------------------------ 8. tablou

@app.get("/api/stats")
def stats():
    jobs = list(S["jobs"].values())
    done = [j for j in jobs if j["status"] == "done"]
    by_song = Counter(j.get("song") or "demo" for j in done)
    shared_song = Counter(j.get("song") or "demo" for j in done if j.get("shared"))
    by_slot_clips, by_slot_media = Counter(), Counter()
    for j in done:
        for s in {m["slot"] for m in j.get("moments", []) if m.get("slot")}:
            by_slot_clips[s] += 1
    for m in S["media"].values():
        sl = slot_at(parse_dt(m["taken_at"]))
        if sl:
            by_slot_media[sl["slot"]] += 1
    slots = sorted(set(by_slot_clips) | set(by_slot_media))
    return {"event": EVENT, "users": len(S["users"]), "media": len(S["media"]),
            "clips_created": len(done), "clips_shared": sum(1 for j in done if j.get("shared")),
            "by_song": [{"song": s, "clips": n, "shared": shared_song[s]} for s, n in by_song.most_common()],
            "by_slot": [{"slot": s, "clips": by_slot_clips[s], "media": by_slot_media[s]} for s in slots],
            "sponsors": _safe_sponsors(), "energy_peak": S.get("energy_peak")}


ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "")


@app.post("/api/admin/ingest")
async def admin_ingest(req: Request, x_admin: str | None = Header(default=None)):
    """Bagă în fond un fișier aflat deja pe server (filmări mari, fără upload prin internet).

    {"path": "...", "taken_at": "...", "split": 120, "source": "fan", "owner_name": "Fotograf nuntă"}
    Cu `split`, un film lung se taie fără re-encodare în bucăți de N secunde, ca niște clipuri separate.
    """
    if not ADMIN_TOKEN or x_admin != ADMIN_TOKEN:
        raise ApiError(401, "bad_token", "Doar pentru echipă.")
    body = await req.json()
    src = Path(body["path"])
    if not src.exists():
        raise ApiError(404, "not_found", "Fișierul nu există pe server.")
    base = parse_dt(body.get("taken_at"))
    split = int(body.get("split") or 0)
    owner = body.get("owner")
    files = [(src, base)]
    if split and ALLOWED.get(src.suffix.lower()) == "video":
        outdir = DATA / "media" / f"split_{rnd(3)}"
        outdir.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-c", "copy", "-map", "0:v:0", "-map", "0:a:0?",
                        "-f", "segment", "-segment_time", str(split), "-reset_timestamps", "1",
                        str(outdir / "part_%03d.mp4")], check=True)
        parts = sorted(outdir.glob("part_*.mp4"))
        files = []
        offset = 0.0
        for p in parts:
            files.append((p, base + timedelta(seconds=offset) if base else None))
            d = float((probe(p).get("format") or {}).get("duration") or split)
            offset += d
    ids = []
    for path, dt in files:
        m = register_media(path, owner, iso(dt) if dt else None, None, None, body.get("source", "fan"))
        ids.append(m["media_id"])
    return {"media": ids, "count": len(ids)}


@app.post("/api/admin/logos")
async def admin_logo(name: str = Form(...), file: UploadFile = File(...), x_admin: str | None = Header(default=None)):
    """Adaugă (sau înlocuiește) logo-ul unui sponsor și caută-l în tot fondul. La demo: doar logo-uri inventate."""
    if not ADMIN_TOKEN or x_admin != ADMIN_TOKEN:
        raise ApiError(401, "bad_token", "Doar pentru echipă.")
    name = " ".join(name.split())[:40]
    if not re.fullmatch(r"[\w][\w .\-]*", name):
        raise ApiError(400, "bad_request", "Numele poate avea doar litere, cifre, spații, punct și cratimă.")
    img = cv2.imdecode(np.frombuffer(await file.read(), np.uint8), cv2.IMREAD_UNCHANGED)  # păstrează transparența
    if img is None:
        raise ApiError(415, "bad_type", "Logo-ul nu a putut fi citit. Trimite un PNG sau JPEG.")
    tmp = LOGO_DIR / f".nou_{rnd(3)}.png"  # fișierele cu punct nu sunt citite ca referințe
    cv2.imwrite(str(tmp), img)
    if logos._make_ref(tmp) is None:
        tmp.unlink(missing_ok=True)
        raise ApiError(422, "bad_request", "Logo-ul are prea puțin detaliu ca să-l putem recunoaște. Încearcă un desen mai bogat.")
    for old in LOGO_DIR.glob(f"{name}.*"):
        old.unlink(missing_ok=True)
    tmp.replace(LOGO_DIR / f"{name}.png")
    refs = logos.load(LOGO_DIR)
    return {"logos": [r.name for r in refs], "queued": queue_logo_scans()}


@app.post("/api/admin/logos/rescan")
def admin_logos_rescan(x_admin: str | None = Header(default=None)):
    """Caută din nou toate logo-urile în tot fondul (după ce s-au schimbat fișierele din data/logos/)."""
    if not ADMIN_TOKEN or x_admin != ADMIN_TOKEN:
        raise ApiError(401, "bad_token", "Doar pentru echipă.")
    refs = logos.load(LOGO_DIR)
    return {"logos": [r.name for r in refs], "queued": queue_logo_scans(force=True)}


@app.get("/api/health")
def health():
    return {"ok": True, "media": len(S["media"]), "people": len(EMB),
            "queued": sum(1 for m in S["media"].values() if m["status"] == "queued"),
            "logos": len(logos.load(LOGO_DIR))}


# ------------------------------------------------------------------ pagini statice

app.mount("/files", StaticFiles(directory=DATA / "files"), name="files")
for route, folder in (("app", "app"), ("host", "host"), ("dashboard", "dashboard"), ("screen", "screen")):
    dist = REPO / folder / "dist"
    if dist.exists():
        app.mount(f"/{route}", StaticFiles(directory=dist, html=True), name=route)


# exemplele și comparația modelelor AI stau în data/ (nu se pierd la build); pagina le citește la rulare
@app.get("/examples.json")
@app.get("/despre/examples.json")
def examples_json():
    p = DATA / "examples.json"
    return JSONResponse(json.loads(p.read_text()) if p.exists() else [])


@app.get("/bakeoff.json")
@app.get("/despre/bakeoff.json")
def bakeoff_json():
    p = DATA / "bakeoff.json"
    return JSONResponse(json.loads(p.read_text()) if p.exists() else {"pairs": []})


# tabloul de brand (backoffice sponsori), cu date demo: peach-please.ro/brand, linkat din stânga primei pagini
if (REPO / "brand" / "index.html").exists():
    app.mount("/brand", StaticFiles(directory=REPO / "brand", html=True), name="brand")

SITE = REPO / "site" / "dist"
# Aplicația unificată: pagina DropKit (cu modulul aftermovie) la rădăcină, pagina de prezentare la /despre.
# Fără folderul DropKit revine pagina de prezentare la rădăcină.
DROPKIT_WEB = Path(os.environ.get("DROPKIT_WEB", "/workspace/dropkit/web"))
if (DROPKIT_WEB / "index.html").exists():
    if SITE.exists():
        app.mount("/despre", StaticFiles(directory=SITE, html=True), name="site")

    @app.get("/", include_in_schema=False)
    @app.get("/index.html", include_in_schema=False)
    def dropkit_home():
        # prima pagină, cu linkurile spre prezentare și tabloul de brand în stânga (deck_link.py); restul fișierelor le servește mount-ul
        return HTMLResponse(deck_link.page(DROPKIT_WEB / "index.html"), headers={"cache-control": "no-cache"})

    app.mount("/", StaticFiles(directory=DROPKIT_WEB, html=True), name="dropkit")
elif SITE.exists():
    app.mount("/", StaticFiles(directory=SITE, html=True), name="site")
