"""Logo-urile sponsorilor: unde apar în fondul comun și cât se văd în aftermovie-uri (funcția E6).

Referințele stau în DATA/logos/<Nume>.png (sau .jpg/.jpeg/.webp); numele fișierului e numele din tablou.
La demo folosim logo-uri inventate, tipărite de noi, nu mărci reale.

Detecția: OpenCV ORB + testul raportului + omografie RANSAC, fără model antrenat. Merge bine pe logo-uri
cu mult detaliu și contrast (desen, nu text simplu), tipărite plat. Din fiecare fișier păstrăm doar:
care logo, secunda, dreptunghiul în pixelii sursei și câte puncte s-au potrivit.

Expunerea: pentru fiecare bucată din aftermovie, montajul salvează fereastra din sursă și decupajul 9:16.
Un logo se numără pe un cadru al clipului dacă cel puțin jumătate din el cade în decupaj.
Secvențele generate cu AI nu se numără: pixelii nu mai sunt cei filmați.

Test rapid, fără server:  python logos.py <folder_logo-uri> <poză_sau_clip> [...]
"""
from __future__ import annotations

import hashlib
import os
import subprocess
import sys
import threading
from bisect import bisect_left, bisect_right
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np

FPS_SCAN = float(os.environ.get("LOGO_FPS", "2"))            # cadre pe secundă citite din clipuri
MIN_INLIERS = int(os.environ.get("LOGO_MIN_INLIERS", "12"))   # puncte potrivite după RANSAC
RATIO = float(os.environ.get("LOGO_RATIO", "0.8"))           # testul raportului (Lowe)
REF_SIDE = 480                                                # referința se aduce la latura asta
REF_LEVELS = 12
CHECK_SIDE = 96                                               # latura la care comparăm aspectul
MIN_LOOK = float(os.environ.get("LOGO_MIN_LOOK", "0.7"))      # corelația minimă cu referința
MAX_SIDE = 1920                                               # cadrele mari se micșorează la atât
FRAME_FEATURES = int(os.environ.get("LOGO_FEATURES", "6000"))
MAX_PER_FRAME = 3                                             # câte exemplare din același logo într-un cadru
MIN_INSIDE = 0.5                                              # cât din logo trebuie să rămână în decupaj
OUT_FPS = 30                                                  # cadrele clipului final (montage.FPS)
EXT = {".png", ".jpg", ".jpeg", ".webp"}


@dataclass
class Ref:
    name: str
    pts: np.ndarray       # (N, 2) pozițiile punctelor în referință
    des: np.ndarray       # descriptorii ORB
    corners: np.ndarray   # (4, 2) colțurile referinței
    aspect: float         # lățime / înălțime
    area: float
    small: np.ndarray     # referința micșorată, pentru verificarea de aspect


_cache: dict = {"key": None, "refs": []}
_cache_lock = threading.Lock()


def _orb(n: int, levels: int = 8) -> cv2.ORB:
    # un obiect nou la fiecare apel: ORB și potrivitorul nu sunt făcute pentru mai multe fire deodată
    return cv2.ORB_create(nfeatures=n, scaleFactor=1.2, nlevels=levels, edgeThreshold=15, patchSize=31, fastThreshold=12)


def _files(folder: Path) -> list[Path]:
    if not folder.is_dir():
        return []
    return sorted(p for p in folder.iterdir() if p.suffix.lower() in EXT and not p.name.startswith("."))


def _make_ref(path: Path) -> Ref | None:
    try:  # imdecode, nu imread: numele cu diacritice („Plecăm.png”) nu se deschid cu imread pe Windows
        img = cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_UNCHANGED)
    except OSError:
        img = None
    if img is None:
        return None
    if img.ndim == 3 and img.shape[2] == 4:  # transparența devine alb, ca pe hârtie
        a = img[:, :, 3:4].astype(np.float32) / 255
        img = (img[:, :, :3].astype(np.float32) * a + 255 * (1 - a)).astype(np.uint8)
    gray = img if img.ndim == 2 else cv2.cvtColor(img[:, :, :3], cv2.COLOR_BGR2GRAY)
    h, w = gray.shape
    s = REF_SIDE / max(h, w)
    gray = cv2.resize(gray, (max(1, round(w * s)), max(1, round(h * s))), interpolation=cv2.INTER_AREA)
    h, w = gray.shape
    pad = 24  # o margine albă, ca punctele de pe contur să aibă vecinătate
    big = cv2.copyMakeBorder(gray, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=255)
    # 12 niveluri: referința coboară până la ~70 px, cât poate avea un logo tipărit văzut de departe
    kps, des = _orb(2000, REF_LEVELS).detectAndCompute(big, None)
    if des is None or len(kps) < MIN_INLIERS:
        return None
    pts = np.float32([k.pt for k in kps]) - pad
    corners = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    return Ref(name=path.stem.strip(), pts=pts, des=des, corners=corners, aspect=w / h, area=float(w * h),
               small=_small(gray))


def _small(gray: np.ndarray) -> np.ndarray:
    h, w = gray.shape
    sw = CHECK_SIDE if w >= h else max(8, round(CHECK_SIDE * w / h))
    sh = max(8, round(sw * h / w))
    return cv2.GaussianBlur(cv2.resize(gray, (sw, sh), interpolation=cv2.INTER_AREA), (0, 0), 1.0)


def _looks_like(gray: np.ndarray, hom: np.ndarray, ref: Ref) -> float:
    """Aduce zona găsită înapoi în forma referinței și o compară cu ea (corelație normalizată, -1..1).

    Punctele potrivite pot veni doar dintr-o parte comună cu alt logo (un chenar, un font);
    comparația pe tot logo-ul le respinge."""
    w, h = int(ref.corners[2][0]), int(ref.corners[2][1])
    patch = cv2.warpPerspective(gray, hom, (w, h), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP,
                                borderMode=cv2.BORDER_REPLICATE)
    sm = _small(patch)
    if sm.shape != ref.small.shape:
        sm = cv2.resize(sm, (ref.small.shape[1], ref.small.shape[0]))
    return float(cv2.matchTemplate(sm, ref.small, cv2.TM_CCOEFF_NORMED)[0, 0])


def load(folder: Path) -> list[Ref]:
    """Referințele din folder, încărcate o singură dată (se reîncarcă dacă se schimbă fișierele)."""
    files = _files(Path(folder))
    key = tuple((p.name, p.stat().st_mtime_ns, p.stat().st_size) for p in files)
    with _cache_lock:
        if _cache["key"] != key:
            _cache["refs"] = [r for r in (_make_ref(p) for p in files) if r is not None]
            _cache["key"] = key
        return list(_cache["refs"])


def signature(refs: list[Ref]) -> str:
    """Se schimbă când se schimbă setul de logo-uri; fișierele scanate cu alt set se rescanează."""
    h = hashlib.sha1()
    for r in refs:
        h.update(r.name.encode())
        h.update(r.des.tobytes())
    h.update(f"{MIN_INLIERS}|{RATIO}|{FPS_SCAN}|{REF_LEVELS}|{MIN_LOOK}".encode())
    return h.hexdigest()[:12]


# ---------------------------------------------------------------- detecția într-un cadru

def _plausible(quad: np.ndarray, ref: Ref, fw: int, fh: int) -> bool:
    q = quad.reshape(-1, 1, 2).astype(np.float32)
    if not cv2.isContourConvex(q):
        return False
    area = cv2.contourArea(q)
    if area < 0.0003 * fw * fh or area > 0.9 * fw * fh:
        return False
    side = [float(np.linalg.norm(quad[(i + 1) % 4] - quad[i])) for i in range(4)]
    if min(side) < 12:
        return False
    if max(side[0], side[2]) / max(1e-3, min(side[0], side[2])) > 3 or \
       max(side[1], side[3]) / max(1e-3, min(side[1], side[3])) > 3:
        return False  # perspectivă absurdă
    aspect = (side[0] + side[2]) / max(1e-3, side[1] + side[3])
    return 1 / 3 < aspect / ref.aspect < 3


def detect(img: np.ndarray, refs: list[Ref]) -> list[dict]:
    """[{logo, bbox: [x1, y1, x2, y2], n}] în pixelii imaginii primite."""
    if not refs or img is None:
        return []
    gray = img if img.ndim == 2 else cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    fh, fw = gray.shape
    s = min(1.0, MAX_SIDE / max(fh, fw))
    if s < 1.0:
        gray = cv2.resize(gray, (round(fw * s), round(fh * s)), interpolation=cv2.INTER_AREA)
    kps, des = _orb(FRAME_FEATURES).detectAndCompute(gray, None)
    if des is None or len(kps) < MIN_INLIERS:
        return []
    pts = np.float32([k.pt for k in kps])
    gh, gw = gray.shape
    bf = cv2.BFMatcher(cv2.NORM_HAMMING)
    out = []
    for ref in refs:
        good = [p[0] for p in bf.knnMatch(des, ref.des, k=2)
                if len(p) == 2 and p[0].distance < RATIO * p[1].distance]
        used = np.zeros(len(kps), bool)
        for _ in range(MAX_PER_FRAME):
            g = [m for m in good if not used[m.queryIdx]]
            if len(g) < MIN_INLIERS:
                break
            src = ref.pts[[m.trainIdx for m in g]]
            dst = pts[[m.queryIdx for m in g]]
            hom, mask = cv2.findHomography(src, dst, cv2.RANSAC, 6.0)
            if hom is None:
                break
            inl = mask.ravel().astype(bool)
            n_in = int(inl.sum())
            if n_in < MIN_INLIERS:
                break
            for m, ok in zip(g, inl):
                if ok:
                    used[m.queryIdx] = True
            # punctele potrivite trebuie să acopere o bună parte din logo, nu un colț
            sp = src[inl]
            spread = float((sp[:, 0].max() - sp[:, 0].min()) * (sp[:, 1].max() - sp[:, 1].min())) / ref.area
            quad = cv2.perspectiveTransform(ref.corners[None], hom)[0]
            if spread < 0.12 or not _plausible(quad, ref, gw, gh):
                continue
            look = _looks_like(gray, hom, ref)
            if look < MIN_LOOK:
                continue
            inside = np.array([cv2.pointPolygonTest(quad.reshape(-1, 1, 2), (float(x), float(y)), False) >= 0
                               for x, y in dst])
            for m, ok in zip(g, inside):  # restul punctelor din același exemplar nu mai pot naște altul
                if ok:
                    used[m.queryIdx] = True
            x1, y1 = np.clip(quad.min(0), 0, [gw, gh]) / s
            x2, y2 = np.clip(quad.max(0), 0, [gw, gh]) / s
            if x2 - x1 < 4 or y2 - y1 < 4:
                continue
            out.append({"logo": ref.name, "bbox": [round(float(x1), 1), round(float(y1), 1),
                                                   round(float(x2), 1), round(float(y2), 1)], "n": n_in, "c": round(look, 2)})
    return _one_per_place(out)


def _iou(a, b) -> float:
    ix = max(0.0, min(a[2], b[2]) - max(a[0], b[0]))
    iy = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = ix * iy
    small = min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))
    return inter / small if small > 0 else 0.0


def _one_per_place(dets: list[dict]) -> list[dict]:
    """Un singur logo pe același loc: când două se suprapun, rămâne cel cu mai multe puncte potrivite."""
    keep = []
    for d in sorted(dets, key=lambda d: -d["n"]):
        if all(_iou(d["bbox"], k["bbox"]) < 0.4 for k in keep):
            keep.append(d)
    return keep


# ---------------------------------------------------------------- un fișier întreg

def _video_frames(path: str, w: int, h: int, fps: float):
    """(secunda, cadru BGR, scară) cu `fps` cadre pe secundă, în orientarea afișată (w, h deja rotite)."""
    s = min(1.0, MAX_SIDE / max(w, h))
    ow, oh = int(w * s) // 2 * 2, int(h * s) // 2 * 2
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={fps},scale={ow}:{oh}",
           "-f", "rawvideo", "-pix_fmt", "bgr24", "-"]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    size, n = ow * oh * 3, 0
    try:
        while True:
            buf = proc.stdout.read(size)
            if len(buf) < size:
                break
            # ca în faces.video_frames: filtrul fps ia cadrul din mijlocul intervalului
            yield (n + 0.5) / fps, np.frombuffer(buf, np.uint8).reshape(oh, ow, 3), (ow / w, oh / h)
            n += 1
    finally:
        proc.stdout.close()
        proc.kill()
        proc.wait()


def _display_size(path: str) -> tuple[int, int]:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height:stream_side_data=rotation", "-of", "default=nw=1", path],
                         capture_output=True, text=True).stdout
    vals = dict(line.split("=", 1) for line in out.splitlines() if "=" in line)
    w, h = int(vals.get("width", 0) or 0), int(vals.get("height", 0) or 0)
    if abs(int(float(vals.get("rotation", 0) or 0))) == 90:
        w, h = h, w
    return w, h


def scan_media(kind: str, path: str, refs: list[Ref], w: int = 0, h: int = 0, fps: float = FPS_SCAN) -> dict:
    """{fps, hits: [{logo, t, bbox, n}]}; bbox în pixelii sursei (aceiași ca la fețe și la decupajul montajului)."""
    hits = []
    if not refs:
        return {"fps": fps, "hits": hits}
    if kind == "photo":
        for d in detect(cv2.imread(path), refs):
            hits.append({**d, "t": 0.0})
        return {"fps": fps, "hits": hits}
    if not (w and h):
        w, h = _display_size(path)
    if not (w and h):
        return {"fps": fps, "hits": hits}
    for t, frame, (sx, sy) in _video_frames(path, w, h, fps):
        for d in detect(frame, refs):
            x1, y1, x2, y2 = d["bbox"]
            hits.append({"logo": d["logo"], "t": round(t, 2), "n": d["n"], "c": d["c"],
                         "bbox": [round(x1 / sx, 1), round(y1 / sy, 1), round(x2 / sx, 1), round(y2 / sy, 1)]})
    return {"fps": fps, "hits": hits}


def pool_seconds(rec: dict | None, kind: str) -> dict[str, float]:
    """Câte secunde de filmare din fond arată fiecare logo (pozele: 0 s, contează doar ca fișier)."""
    if not rec or not rec.get("hits"):
        return {}
    if kind == "photo":
        return {h["logo"]: 0.0 for h in rec["hits"]}
    per = defaultdict(set)
    for h in rec["hits"]:
        per[h["logo"]].add(h["t"])
    step = 1.0 / (rec.get("fps") or FPS_SCAN)
    return {k: round(len(v) * step, 2) for k, v in per.items()}


# ---------------------------------------------------------------- expunerea într-un aftermovie

def _zone(cx: float, cy: float) -> str:
    v = ("sus", "mijloc", "jos")[min(2, max(0, int(cy * 3)))]
    hz = ("stânga", "centru", "dreapta")[min(2, max(0, int(cx * 3)))]
    return v if hz == "centru" else f"{v}-{hz}"


def segment_exposure(seg: dict, rec: dict | None, kind: str) -> list[dict]:
    """Cât se vede fiecare logo într-o bucată din clip.

    seg: o intrare din `render.segments` (montage.render): s, speed, k0, k1, crop = [[k, x, y, cw, ch], ...].
    rec: `logos` de pe fișierul sursă. Întoarce [{logo, seconds, share_avg, share_max, zones, t_src}].
    """
    if not rec or not rec.get("hits") or seg.get("generated") or not seg.get("crop"):
        return []
    samp = np.asarray(seg["crop"], dtype=np.float64)
    ks = np.arange(int(seg["k0"]), int(seg["k1"]))
    if not len(ks):
        return []
    xs, ys, cws, chs = (np.interp(ks, samp[:, 0], samp[:, j]) for j in range(1, 5))
    ts = float(seg.get("s", 0.0)) + ks / OUT_FPS * float(seg.get("speed", 1.0))
    hits = sorted(rec["hits"], key=lambda h: h["t"])
    times = [h["t"] for h in hits]
    tol = 0.5 / (rec.get("fps") or FPS_SCAN) + 0.02
    acc = defaultdict(lambda: {"frames": 0, "share": 0.0, "max": 0.0, "zones": Counter(), "t": 0.0})
    for i in range(len(ks)):
        x, y, cw, ch = xs[i], ys[i], cws[i], chs[i]
        if kind == "photo":
            cand = hits
        else:
            cand = hits[bisect_left(times, ts[i] - tol): bisect_right(times, ts[i] + tol)]
        best: dict[str, tuple[float, float, float]] = {}
        for h in cand:
            bx1, by1, bx2, by2 = h["bbox"]
            area = (bx2 - bx1) * (by2 - by1)
            ix1, iy1, ix2, iy2 = max(bx1, x), max(by1, y), min(bx2, x + cw), min(by2, y + ch)
            if area <= 0 or ix2 <= ix1 or iy2 <= iy1:
                continue
            inter = (ix2 - ix1) * (iy2 - iy1)
            if inter < MIN_INSIDE * area:
                continue
            share = inter / (cw * ch)
            if share > best.get(h["logo"], (0.0,))[0]:
                best[h["logo"]] = (share, ((ix1 + ix2) / 2 - x) / cw, ((iy1 + iy2) / 2 - y) / ch)
        for name, (share, cx, cy) in best.items():
            a = acc[name]
            a["frames"] += 1
            a["share"] += share
            a["max"] = max(a["max"], share)
            a["zones"][_zone(cx, cy)] += 1
            a["t"] += ts[i]
    out = []
    for name, a in acc.items():
        f = a["frames"]
        out.append({"logo": name, "seconds": round(f / OUT_FPS, 2), "share_avg": round(float(a["share"]) / f, 4),
                    "share_max": round(float(a["max"]), 4), "t_src": round(float(a["t"]) / f, 2),
                    "zones": {z: round(c / OUT_FPS, 2) for z, c in a["zones"].items()}})
    return out


# ---------------------------------------------------------------- test din linia de comandă

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    refs = load(Path(sys.argv[1]))
    print(f"{len(refs)} logo-uri: {', '.join(r.name for r in refs)}")
    for p in sys.argv[2:]:
        k = "video" if Path(p).suffix.lower() in (".mp4", ".mov", ".m4v") else "photo"
        res = scan_media(k, p, refs)
        print(p, len(res["hits"]), "apariții", pool_seconds(res, k))
        for hit in res["hits"][:20]:
            print("  ", hit)
