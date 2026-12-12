"""Montajul aftermovie-ului (v2): momente reale → videoclip vertical 1080×1920 tăiat ca un clip muzical.

Fără AI generativ: doar cadre reale, ffmpeg și OpenCV.

1. Alegere și structură: momente cu fața mare, clară și puțină mișcare, fără duplicate; tăieturi pe
   bătăi; arc de videoclip: deschidere calmă și largă → acumulare → tăieturi rapide la drop →
   un moment în reluare lentă (0,5×) → final calm → cartonaș de final.
2. Încadrare: tăietura 9:16 urmărește fața omului (pista din indexare, 3 cadre/s, netezită). Fața
   termină bucata A și începe bucata B în același loc și la aceeași mărime (match cut), apoi
   încadrarea alunecă lin spre compoziția ideală, cu o apropiere ușoară.
3. Tranziții după conținut: tăietură pe bătaie; la drop zoom-punch + bliț alb; la mișcare puternică
   de cameră whip-pan (slide + blur direcțional); foto↔video fondu scurt.
4. Aspect și sunet: aceeași corecție de culoare peste tot, vinietă și granulație fină; piesa cu
   loudnorm, sunetul original al clipurilor dedesubt la ~15%.

Fiecare bucată se randează în paralel (Python decodează, decupează cadru cu cadru, ffmpeg codează
în același format intermediar), apoi o singură trecere ffmpeg face lanțul de xfade + sunetul.
"""
from __future__ import annotations

import json
import math
import os
import random
import shutil
import subprocess
import tempfile
import time
import multiprocessing as mp
from concurrent.futures import ProcessPoolExecutor, as_completed
from pathlib import Path

import cv2
import numpy as np

W, H, FPS = 1080, 1920, 30
# Eticheta spune exact ce e în clip (AI Act art. 50 + regula 9.2 a hackathonului):
# - doar tăieturi din filmări reale: nu e conținut generat, deci „montaj automat”
# - poze animate cu adâncime (parallax): pixeli reali deplasați de un model AI, deci o spunem
# - tranziții sau remake generate (Runway/fal): „conține secvențe generate cu AI”
AI_LABEL = "Montaj automat din imagini reale"
AI_LABEL_PHOTOS = "Montaj automat · poze animate cu AI din imagini reale"
AI_LABEL_GENERATED = "Conține secvențe generate cu AI"
ACCENT = "0x39FF14"
MAX_UPSCALE = 2.7            # cât mărim cel mult sursa (calitate)
SEG_MIN, SEG_MAX = 1.2, 3.0  # secunde pe bucată
END_CARD = 2.6
AMBIENT = 0.15               # sunetul original sub muzică


def _venc(q: int = 20) -> list[str]:
    v = os.environ.get("VENC", "")
    if v == "nvenc":
        return ["-c:v", "h264_nvenc", "-preset", "p4", "-rc", "vbr", "-cq", str(q), "-b:v", "0"]
    if v == "videotoolbox":
        return ["-c:v", "h264_videotoolbox", "-b:v", "12M"]
    return ["-c:v", "libx264", "-preset", "veryfast", "-crf", str(q)]


def _font(bold: bool = True) -> str:
    cands = [os.environ.get("FONT_BOLD" if bold else "FONT_REGULAR", "")]
    names = ["Inter-Bold", "Montserrat-Bold", "Poppins-Bold", "DejaVuSans-Bold"] if bold else \
            ["Inter-Regular", "Montserrat-Regular", "Poppins-Regular", "DejaVuSans"]
    for n in names:
        cands += [f"/usr/share/fonts/truetype/{d}/{n}.ttf" for d in ("inter", "montserrat", "poppins", "dejavu")]
        cands += [f"/usr/share/fonts/opentype/inter/{n}.otf", f"/Library/Fonts/{n}.ttf"]
    cands += ["/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf"]
    for p in cands:
        if p and Path(p).exists():
            return p
    out = subprocess.run(["fc-match", "-f", "%{file}", "sans:bold" if bold else "sans"], capture_output=True, text=True).stdout
    return out.strip()


def _esc(text: str) -> str:
    return text.replace("\\", "\\\\").replace(":", "\\:").replace("'", "’").replace("%", "\\%")


def _run(cmd: list[str]):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"ffmpeg a eșuat: {' '.join(cmd[:6])}…\n{r.stderr[-1500:]}")


def _cuda() -> bool:
    """Decodare pe GPU (NVDEC): serverul are doar ~15 nuclee, iar căutarea în H.264 cu GOP de 6 s e scumpă pe CPU."""
    return os.environ.get("FFMPEG_CUDA") == "1"


def _decode(path: str, ss: float, dur: float, vf_gpu: str, vf_cpu: str, pix: str) -> list[str]:
    if _cuda():
        return ["ffmpeg", "-v", "error", "-hwaccel", "cuda", "-hwaccel_output_format", "cuda", "-ss", f"{ss:.3f}",
                "-i", path, "-t", f"{dur:.3f}", "-vf", vf_gpu, "-f", "rawvideo", "-pix_fmt", pix, "-"]
    return ["ffmpeg", "-v", "error", "-threads", "6", "-ss", f"{ss:.3f}", "-i", path, "-t", f"{dur:.3f}",
            "-vf", vf_cpu, "-f", "rawvideo", "-pix_fmt", pix, "-"]


def _probe(path: str) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,r_frame_rate,width,height:format=duration",
                          "-of", "json", path], capture_output=True, text=True).stdout
    try:
        j = json.loads(out)
    except ValueError:
        return {"fps": 30.0, "audio": False, "duration": 0.0}
    fps, audio, w, h = 30.0, False, 0, 0
    for s in j.get("streams", []):
        if s.get("codec_type") == "video" and not w:
            a, b = (s.get("r_frame_rate") or "30/1").split("/")
            fps = float(a) / float(b or 1) if float(b or 1) else 30.0
            w, h = s.get("width", 0), s.get("height", 0)
        if s.get("codec_type") == "audio":
            audio = True
    return {"fps": fps, "audio": audio, "duration": float(j.get("format", {}).get("duration") or 0), "w": w, "h": h}


_POOL = None


def _pool() -> ProcessPoolExecutor:
    """Procese separate (nu fire): decupajul cadru cu cadru e în Python și s-ar bate pe GIL."""
    global _POOL
    if _POOL is None:
        _POOL = ProcessPoolExecutor(max_workers=int(os.environ.get("SEG_WORKERS", "12")),
                                    mp_context=mp.get_context("spawn"), initializer=_worker_init)
    return _POOL


def _worker_init():
    cv2.setNumThreads(2)  # 12 procese × toate nucleele = se calcă pe picioare


_LOOK = {}


def _look():
    """Corecția de culoare (curbă mată + umbre reci / lumini calde) ca LUT și vinieta ca mască, calculate o dată."""
    if not _LOOK:
        x = np.arange(256) / 255.0
        y = np.clip((x - 0.5) * 1.07 + 0.5, 0, 1) ** 1.02
        y = np.interp(y, [0, 0.25, 0.75, 1], [0.03, 0.22, 0.79, 0.97])
        warm, cool = 0.03 * x ** 2, 0.03 * (1 - x) ** 2
        b = np.clip(y + cool - warm * 0.8, 0, 1)
        g = np.clip(y + 0.004, 0, 1)
        r = np.clip(y - cool * 0.8 + warm, 0, 1)
        _LOOK["lut"] = np.stack([b, g, r], 1).reshape(256, 1, 3).__mul__(255).round().astype(np.uint8)
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        rr = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
        mask = 1 - 0.38 * _ease((rr - 0.55) / 0.6)
        _LOOK["vig"] = cv2.merge([(mask * 255).astype(np.uint8)] * 3)
    return _LOOK


def _finish(frame: np.ndarray) -> np.ndarray:
    lk = _look()
    out = cv2.LUT(frame, lk["lut"])
    return cv2.multiply(out, lk["vig"], scale=1 / 255)


def _ease(x):
    x = np.clip(x, 0.0, 1.0)
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- piesa și ritmul

def song_info(song_dir: Path) -> dict:
    """Citește song.json: {file, start, drop?, beats?}. Calculează bătăile dacă lipsesc."""
    meta_path = song_dir / "song.json"
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else {}
    if "file" not in meta:
        for ext in ("mp3", "m4a", "wav"):
            cand = [c for c in song_dir.glob(f"*.{ext}") if not c.name.startswith("_")]
            if cand:
                meta["file"] = cand[0].name
                break
    if not meta.get("beats") and meta.get("file"):
        meta["beats"] = compute_beats(song_dir / meta["file"])
        try:
            meta_path.write_text(json.dumps(meta, indent=1))
        except OSError:
            pass
    return meta


def compute_beats(path: Path) -> list[float]:
    try:
        import librosa

        y, sr = librosa.load(str(path), sr=22050, mono=True)
        _, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
        return [round(float(b), 3) for b in beats]
    except Exception:
        return [round(i * 0.5, 3) for i in range(600)]  # 120 bpm ca plasă de siguranță


def test_beat(out: Path, seconds: float, drop: float, bpm: float = 120.0):
    """Ritm de probă 120 bpm (doar sinusoide și zgomot din ffmpeg) cât nu avem piesa."""
    p = 60.0 / bpm
    b = f"mod(t,{p})"
    o = f"mod(t+{p / 2},{p})"
    c = f"mod(t+{p},{2 * p})"
    kick = f"0.9*exp(-7*{b})*sin(2*PI*(48*{b}+130*(1-exp(-28*{b}))/28))"
    hat = f"(random(0)*2-1)*exp(-70*{o})*0.16"
    pad = f"0.05*(sin(2*PI*220*t)+sin(2*PI*277.2*t)+sin(2*PI*329.6*t))*(0.6+0.4*sin(2*PI*t/{4 * p}))"
    bass = f"gte(t,{drop})*0.35*sin(2*PI*55*t)*(1-exp(-40*{b}))*exp(-3*{b})"
    clap = f"gte(t,{drop})*(random(1)*2-1)*exp(-22*{c})*0.28"
    riser = f"lt(t,{drop})*gte(t,{drop - 2 * p * 2})*(random(2)*2-1)*0.12*(t-{drop - 4 * p})/{4 * p}"
    expr = f"{kick}+{hat}+{pad}+{bass}+{clap}+{riser}"
    _run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"aevalsrc='{expr}':s=48000:d={seconds:.2f}",
          "-af", "alimiter=limit=0.9", "-ac", "2", str(out)])


def _song(song_dir: Path, tmp: Path, total_hint: float) -> dict:
    meta = song_info(song_dir) if song_dir and song_dir.exists() else {}
    if meta.get("file") and (song_dir / meta["file"]).exists():
        meta["path"] = str(song_dir / meta["file"])
        if not meta.get("beats"):
            meta["beats"] = compute_beats(Path(meta["path"]))
        return meta
    drop = 7.0
    path = tmp / "_testbeat.wav"
    test_beat(path, total_hint + 4, drop)
    return {"path": str(path), "file": None, "start": 0.0, "drop": drop,
            "beats": [round(i * 0.5, 3) for i in range(int((total_hint + 4) * 2))]}


# ---------------------------------------------------------------- structura (arcul de videoclip)

def beat_grid(beats: list[float], start: float, target: float) -> tuple[float, list[float], float]:
    """Bătăile în timpul clipului. Începutul real = prima bătaie de la `start` încolo, ca 0 să cadă pe bătaie.

    Bătăile lipsă (librosa ratează uneori intro-ul) se prelungesc cu perioada, înainte și după.
    """
    allb = sorted(float(b) for b in beats) or [start]
    period = float(np.median(np.diff(allb))) if len(allb) > 2 else 0.5
    while allb[0] > start + 0.02:
        allb.insert(0, allb[0] - period)
    while allb[-1] < start + target + 6:
        allb.append(allb[-1] + period)
    bs = [b for b in allb if b >= start - 0.02]
    s0 = max(0.0, bs[0])
    return s0, [b - s0 for b in bs], period


def plan(beats: list[float], start: float, drop: float | None, target: float) -> list[dict]:
    """Rolurile și momentele de tăietură (în secunde, pe bătăi) pentru clipul fără cartonașul final.

    Întoarce [{role, t0, t1}] — t0/t1 în timpul clipului (0 = `start` din piesă).
    """
    start, bs, period = beat_grid(beats, start, target)
    body = max(10.0, target - END_CARD)
    d = (drop - start) if drop is not None else None
    if d is None or not (3.5 <= d <= body * 0.6):
        d = body * 0.4

    def snap(x, lo):
        ok = [b for b in bs if b >= lo - 1e-3]
        return min(ok, key=lambda b: abs(b - x)) if ok else lo

    fast_beats = max(1, math.ceil(SEG_MIN / period - 1e-6))
    D = snap(d, 2 * SEG_MIN)
    # deschiderea: calmă, 2,4–3 s; apoi acumulare în bucăți de ~2 s până fix la drop
    n_build = max(0, round((D - 2.8) / 2.0))
    while n_build and (D - SEG_MAX) / n_build < SEG_MIN:
        n_build -= 1
    op = min(SEG_MAX, max(SEG_MIN, D - 2.0 * n_build)) if n_build else D
    edges = [0.0, snap(op, SEG_MIN) if n_build else D]
    for k in range(1, n_build):
        edges.append(snap(edges[1] + (D - edges[1]) * k / n_build, edges[-1] + SEG_MIN))
    if edges[-1] < D - 1e-3:
        edges.append(D)
    segs = []
    roles = ["opener"] + ["build"] * (len(edges) - 2)
    for i, r in enumerate(roles):
        segs.append({"role": r, "t0": edges[i], "t1": edges[i + 1]})
    # tăieturile rapide de după drop
    n_fast = 3 if body < 15 else 4 if body < 20 else 5
    t = D
    for k in range(n_fast):
        t1 = snap(t + fast_beats * period, t + SEG_MIN)
        segs.append({"role": "drop" if k == 0 else "fast", "t0": t, "t1": t1})
        t = t1
    # reluarea lentă, eventual câteva bucăți medii, apoi finalul calm
    t1 = snap(t + 3.0, t + 2.4)
    segs.append({"role": "slowmo", "t0": t, "t1": min(t1, t + SEG_MAX)})
    t = segs[-1]["t1"]
    while body - t > 2.6 + 1.8:
        t1 = snap(t + 1.8, t + SEG_MIN)
        segs.append({"role": "medium", "t0": t, "t1": t1})
        t = t1
    t1 = snap(max(body, t + 2.2), t + 2.0)
    t1 = min(t1, t + SEG_MAX) if t1 - t > SEG_MAX else t1
    segs.append({"role": "outro", "t0": t, "t1": t1})
    for s in segs:
        if s["t1"] - s["t0"] > SEG_MAX + 0.05:
            s["t1"] = s["t0"] + SEG_MAX
    # fără găuri: capătul fiecăreia e începutul următoarei
    for a, b in zip(segs, segs[1:]):
        b["t0"] = a["t1"]
    return segs


# ---------------------------------------------------------------- pista feței și calitatea momentului

class Track:
    """Pista feței omului înscris într-un clip (din indexare), interpolată și netezită."""

    def __init__(self, hits: list[dict], fallback_bbox):
        pts = sorted(({"t": h["t"], "b": h["bbox"]} for h in hits if h.get("bbox")), key=lambda h: h["t"])
        if not pts:
            pts = [{"t": 0.0, "b": fallback_bbox}]
        keep = [pts[0]]
        for p in pts[1:]:  # o potrivire greșită sare brusc: o scoatem
            q = keep[-1]
            cq = ((q["b"][0] + q["b"][2]) / 2, (q["b"][1] + q["b"][3]) / 2)
            cp = ((p["b"][0] + p["b"][2]) / 2, (p["b"][1] + p["b"][3]) / 2)
            sz = max(q["b"][3] - q["b"][1], 20)
            if math.hypot(cp[0] - cq[0], cp[1] - cq[1]) > sz * (2.5 + 6 * (p["t"] - q["t"])):
                continue
            keep.append(p)
        self.t = np.array([p["t"] for p in keep], float)
        b = np.array([p["b"] for p in keep], float)
        self.cx, self.cy = (b[:, 0] + b[:, 2]) / 2, (b[:, 1] + b[:, 3]) / 2
        self.fh = np.maximum(b[:, 3] - b[:, 1], b[:, 2] - b[:, 0])
        self.span = (float(self.t[0]), float(self.t[-1]))

    def at(self, ts: np.ndarray, sigma: float = 0.35):
        cx = np.interp(ts, self.t, self.cx)
        cy = np.interp(ts, self.t, self.cy)
        fh = np.interp(ts, self.t, self.fh)
        if len(ts) > 3:
            dt = max(1e-3, float(ts[1] - ts[0]))
            k = max(1, int(sigma / dt))
            ker = np.exp(-0.5 * (np.arange(-2 * k, 2 * k + 1) / k) ** 2)
            ker /= ker.sum()
            sm = lambda a: np.convolve(np.pad(a, 2 * k, mode="edge"), ker, mode="valid")  # noqa: E731
            cx, cy = sm(cx), sm(cy)
            fh = 0.5 * sm(fh) + 0.5 * float(np.median(fh))
        return cx, cy, fh


def _features(m: dict) -> dict:
    """Calitatea momentului din pista feței (fără decodare: serverul are puține nuclee, GOP-ul e de 6 s).

    - mărimea și stabilitatea feței (câte apariții la rând), potrivirea cu selfie-ul;
    - mișcarea: viteza feței în cadru (px sursă / s) ≈ mișcarea camerei sau a omului;
    - pan_v: viteza orizontală a conținutului în timp, pentru whip-pan la tăietură.
    """
    if m.get("feat"):
        return m["feat"]
    tr = m.get("track") or []
    pts = sorted(((h["t"], h["bbox"]) for h in tr if h.get("bbox")), key=lambda p: p[0])
    f = {"sharp": 60.0, "motion": 0.0, "pan_t": [m["t"]], "pan_v": [0.0], "ok": True, "n": len(pts)}
    if m["kind"] == "video" and len(pts) >= 2:
        t = np.array([p[0] for p in pts])
        b = np.array([p[1] for p in pts], float)
        cx = (b[:, 0] + b[:, 2]) / 2
        fh = np.maximum(b[:, 3] - b[:, 1], 1)
        dt = np.maximum(np.diff(t), 1e-3)
        v = np.diff(cx) / dt
        f["pan_t"] = list((t[1:] + t[:-1]) / 2)
        f["pan_v"] = list(v)
        # mișcare relativă la fața omului (în fețe pe secundă), 0..~2
        f["motion"] = float(np.median(np.abs(v) / fh[1:])) * 6.0
        # fața care se schimbă brusc de mărime = detecție instabilă/neclară
        f["sharp"] = float(120.0 / (1.0 + 8.0 * np.std(np.diff(fh) / fh[1:])))
    m["feat"] = f
    return f


def _pan_at(m: dict, t: float, width: float = 0.35) -> float:
    f = m.get("feat") or {}
    pt, pv = np.array(f.get("pan_t", [0.0])), np.array(f.get("pan_v", [0.0]))
    sel = np.abs(pt - t) <= width
    return float(np.median(pv[sel])) if sel.any() else 0.0


def _quality(m: dict) -> float:
    f = m.get("feat") or {}
    size = max(10.0, (m["bbox"][3] - m["bbox"][1]))
    sim = float(m.get("sim", 0.5))
    sharp = min(1.0, (f.get("sharp", 0.0) / 120.0) ** 0.5)
    motion = min(1.0, f.get("motion", 0.0) / 4.0)
    steady = min(1.0, f.get("n", 1) / 6.0)
    return max(0.02, sim - 0.32) * math.sqrt(size) * (0.55 + 0.45 * sharp) * (0.85 + 0.3 * motion) * (0.7 + 0.3 * steady)


def count_slots(song_dir: Path | None, target: float) -> int:
    meta = song_info(song_dir) if song_dir and song_dir.exists() else {}
    if meta.get("beats"):
        return len(plan(meta["beats"], float(meta.get("start", 0)), meta.get("drop"), target))
    return len(plan([i * 0.5 for i in range(200)], 0.0, 7.0, target))


def choose(cands: list[dict], n: int, seed: int | None = None, workers: int = 16) -> list[dict]:
    """Alege `n` momente bune și diferite din `cands` (dicționarele de intrare ale lui render).

    Preferă fețe mari, clare, cu ceva mișcare în cadru; fără două momente din același clip la
    mai puțin de 6 s și fără momente la mai puțin de 4 s unul de altul. Ordinea finală: a orelor.
    """
    rng = random.Random(seed)
    pool, per = [], {}
    for c in sorted(cands, key=lambda c: -c.get("score", 1.0)):  # cel mult 2 pe clip la analiză
        if per.get(c["path"], 0) < 2:
            per[c["path"]] = per.get(c["path"], 0) + 1
            pool.append(c)
    pool = pool[: max(n * 3, 28)]
    for c in pool:
        _features(c)
    for c in pool:
        c["quality"] = _quality(c) * (1.0 + (rng.uniform(-0.25, 0.25) if seed is not None else 0.0))
    chosen: list[dict] = []
    ranked = [c for c in sorted(pool, key=lambda c: -c["quality"]) if (c.get("feat") or {}).get("ok", True)]
    # întâi cel mult un moment pe clip și la 20 s distanță; dacă nu ajung, relaxăm treptat
    for per_file, gap_file, gap_any in ((1, 1e9, 20.0), (2, 15.0, 8.0), (3, 6.0, 4.0)):
        for c in ranked:
            if len(chosen) >= n:
                break
            if any(c is x for x in chosen):
                continue
            same = [x for x in chosen if x["path"] == c["path"]]
            if len(same) >= per_file or any(abs(x["t"] - c["t"]) < gap_file for x in same):
                continue
            if c.get("at_s") is not None and any(x.get("at_s") is not None and abs(x["at_s"] - c["at_s"]) < gap_any
                                                 for x in chosen):
                continue
            chosen.append(c)
    chosen.sort(key=lambda c: (c.get("at_s") or 0.0, c["t"]))
    return chosen


# ---------------------------------------------------------------- încadrarea (match cuts)

def _frame_limits(sw: int, sh: int) -> tuple[float, float]:
    """Înălțimea tăieturii 9:16: maximă (toată sursa) și minimă (cât ne permite calitatea)."""
    chmax = min(sh, sw * H / W)
    chmin = min(chmax, H / MAX_UPSCALE)
    return chmin, chmax


def _crops(cx, cy, fh, u, v, f, sw, sh, chmin, chmax):
    ch = np.clip(fh / np.maximum(f, 1e-3), chmin, chmax)
    cw = ch * W / H
    x = np.clip(cx - u * cw, 0, sw - cw)
    y = np.clip(cy - v * ch, 0, sh - ch)
    return x, y, cw, ch


def _comp(cx, cy, fh, x, y, cw, ch):
    return (cx - x) / cw, (cy - y) / ch, fh / ch


IDEAL = {"opener": (0.5, 0.40, 0.0), "build": (0.5, 0.40, 0.11), "drop": (0.5, 0.40, 0.13),
         "fast": (0.5, 0.40, 0.12), "slowmo": (0.5, 0.38, 0.14), "medium": (0.5, 0.40, 0.11),
         "outro": (0.5, 0.42, 0.0)}


def _layout(segs: list[dict]):
    """Calculează tăietura pe fiecare cadru, secvențial, ca fața să continue de la o bucată la alta."""
    prev_end = None
    for sg in segs:
        m = sg["m"]
        n = sg["n"]
        sw, sh = m["w"], m["h"]
        chmin, chmax = _frame_limits(sw, sh)
        ts = sg["s"] + np.arange(n) / FPS * sg["speed"]
        cx, cy, fh = sg["track"].at(ts)
        if m["kind"] == "photo":
            cx, cy, fh = np.full(n, cx[0]), np.full(n, cy[0]), np.full(n, fh[0])
        u1, v1, f1 = IDEAL[sg["role"]]
        if f1 == 0.0:  # deschiderea și finalul: cât mai larg
            f1 = float(np.median(fh)) / chmax
        push = 1.0 + (0.10 if sg["role"] in ("slowmo", "opener", "outro") else 0.06)
        if prev_end is not None and sg["role"] != "opener":
            u0, v0, f0 = prev_end
            u0 = float(np.clip(u0, 0.2, 0.8))
            v0 = float(np.clip(v0, 0.2, 0.7))
        else:
            u0, v0, f0 = u1, v1, f1
        tau = np.arange(n) / max(1, n - 1)
        e = _ease(tau / 0.7)
        u = u0 + (u1 - u0) * e
        v = v0 + (v1 - v0) * e
        f = (f0 + (f1 - f0) * e) * (1.0 + (push - 1.0) * tau)
        if m["kind"] == "photo":  # Ken Burns: continuă direcția de mișcare a bucății dinainte
            dirx = sg.get("dir", 0) or 1
            u = u0 - 0.10 * dirx * tau
            f = f0 * (1 + 0.14 * tau)
        x, y, cw, ch = _crops(cx, cy, fh, u, v, f, sw, sh, chmin, chmax)
        if sg.get("punch"):  # zoom-punch la drop: pornim strâns și ne retragem repede
            k = min(n, int(0.35 * FPS))
            z = np.ones(n)
            z[:k] = 1.0 + 0.22 * (1 - _ease(np.arange(k) / k))
            ncw, nch = cw / z, ch / z
            x, y = x + (cw - ncw) / 2, y + (ch - nch) / 2
            cw, ch = ncw, nch
        if n > 6:  # netezire finală (după limitele cadrului), primul cadru rămâne exact
            ker = np.ones(5) / 5
            sm = lambda a: np.concatenate([[a[0]], np.convolve(np.pad(a, 2, mode="edge"), ker, mode="valid")[1:]])  # noqa: E731
            x, y, cw = sm(x), sm(y), sm(cw)
            ch = cw * H / W
        sg["crop"] = np.stack([x, y, cw, ch], 1)
        prev_end = _comp(cx[-1], cy[-1], fh[-1], x[-1], y[-1], cw[-1], ch[-1])
        sg["crop_vx"] = float((x[-1] - x[max(0, n - 6)]) / max(1, min(5, n - 1)) * FPS)
        sg["comp_end"] = prev_end


# ---------------------------------------------------------------- randarea bucăților

GRADE = "eq=saturation=1.08,unsharp=5:5:0.45"  # restul corecției: LUT + vinietă în _finish


def _card_filters(label: str | None, dur: float, fb: str, fr: str) -> str:
    if not label:
        return ""
    parts = label.split(" · ", 1)
    a0, fade = 0.25, 0.35
    out_at = max(a0 + fade + 0.3, dur - 0.35)
    alpha = f"'if(lt(t,{a0}),0,if(lt(t,{a0 + fade}),(t-{a0})/{fade},if(gt(t,{out_at}),max(0,1-(t-{out_at})/0.25),1)))'"
    slide = f"18*(1-min(1,max(0,(t-{a0})/{fade})))"
    y0 = H - 300
    f = (f",drawtext=fontfile='{fb}':text='▌':fontsize=58:fontcolor={ACCENT}:alpha={alpha}:"
         f"x=52:y='{y0}+{slide}'")
    f += (f",drawtext=fontfile='{fb}':text='{_esc(parts[0])}':fontsize=46:fontcolor=white:alpha={alpha}:"
          f"shadowcolor=black@0.55:shadowx=0:shadowy=2:x=96:y='{y0 + 2}+{slide}'")
    if len(parts) > 1:
        f += (f",drawtext=fontfile='{fr}':text='{_esc(parts[1].upper())}':fontsize=26:fontcolor=white@0.85:"
              f"alpha={alpha}:shadowcolor=black@0.55:shadowx=0:shadowy=2:x=98:y='{y0 + 58}+{slide}'")
    return f


def _encoder(sg: dict, tmp: Path, fb: str, fr: str, video_in: list[str] | None = None, extra: str = "") -> list[str]:
    """ffmpeg care primește cadrele 1080×1920 (pe stdin sau din `video_in`) și scrie bucata .mkv cu sunet."""
    m, n = sg["m"], sg["n"]
    dur = n / FPS
    vin = video_in or ["-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    if sg.get("ambient") and m["kind"] == "video" and sg.get("has_audio"):
        ain = ["-ss", f"{sg['s']:.3f}", "-t", f"{dur + 0.1:.3f}", "-i", m["path"]]
    else:
        ain = ["-f", "lavfi", "-t", f"{dur + 0.1:.3f}", "-i", "anullsrc=r=48000:cl=stereo"]
    vf = f"fps={FPS},{extra}{GRADE}{_card_filters(sg.get('card'), dur, fb, fr)},format=yuv420p"
    return ["ffmpeg", "-y", "-v", "error", *vin, *ain, "-map", "0:v:0", "-map", "1:a:0",
            "-vf", vf, "-af", "aresample=48000,aformat=sample_fmts=s16:channel_layouts=stereo",
            *_venc(17), "-c:a", "pcm_s16le", "-frames:v", str(n), "-t", f"{dur:.3f}", sg["out"]]


def _render_video_seg(sg: dict, tmp: Path, fb: str, fr: str):
    m, n = sg["m"], sg["n"]
    sw, sh = m["w"], m["h"]
    src_fps = sg["src_fps"]
    src_dur = n / FPS * sg["speed"] + 0.25
    rate = min(src_fps, FPS / sg["speed"])  # ffmpeg aruncă cadrele de care nu avem nevoie
    src_fps = rate
    gpu = _cuda() and os.environ.get("SEG_NVDEC") == "1" and not sg.get("cpu_decode")  # CPU e mai rapid în paralel
    if gpu:  # NV12 de pe GPU, convertit în BGR de OpenCV
        dcmd = _decode(m["path"], sg["s"], src_dur, f"fps={rate:.4f},hwdownload,format=nv12", "", "nv12")
        fbytes = sw * sh * 3 // 2
    else:
        dcmd = ["ffmpeg", "-v", "error", "-threads", "6", "-ss", f"{sg['s']:.3f}", "-i", m["path"], "-t", f"{src_dur:.3f}",
                "-vf", f"fps={rate:.4f}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"]
        fbytes = sw * sh * 3
    dec = subprocess.Popen(dcmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    enc = subprocess.Popen(_encoder(sg, tmp, fb, fr), stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    cur, idx = None, -1
    blur_in, blur_out = sg.get("blur_in", 0), sg.get("blur_out", 0)
    try:
        for k in range(n):
            want = int(round(k / FPS * sg["speed"] * src_fps))
            while idx < want:
                buf = dec.stdout.read(fbytes)
                if len(buf) < fbytes:
                    break
                if gpu:
                    cur = cv2.cvtColor(np.frombuffer(buf, np.uint8).reshape(sh * 3 // 2, sw), cv2.COLOR_YUV2BGR_NV12)
                else:
                    cur = np.frombuffer(buf, np.uint8).reshape(sh, sw, 3)
                idx += 1
            if cur is None:
                if gpu:  # GPU-ul n-a putut decoda: reluăm bucata pe CPU
                    enc.kill()
                    enc.wait()
                    dec.kill()
                    dec.wait()
                    return _render_video_seg({**sg, "cpu_decode": True}, tmp, fb, fr)
                raise RuntimeError(f"nu pot decoda {m['path']} la {sg['s']:.2f}s")
            x, y, cw, ch = sg["crop"][k]
            sc = W / cw
            M = np.array([[sc, 0, -x * sc], [0, sc, -y * sc]], np.float32)
            out = _finish(cv2.warpAffine(cur, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT))
            q = 0.0
            if blur_in and k < blur_in:
                q = 1 - k / blur_in
            if blur_out and k >= n - blur_out:
                q = max(q, (k - (n - blur_out) + 1) / blur_out)
            if q > 0:
                ks = int(8 + 110 * q * q)
                out = cv2.blur(out, (ks, 1))
            if sg.get("keep_last") and k == n - 1:
                cv2.imwrite(sg["keep_last"], out, [cv2.IMWRITE_JPEG_QUALITY, 90])
            enc.stdin.write(out.tobytes())
    finally:
        try:
            enc.stdin.close()
        except BrokenPipeError:
            pass
        err = enc.stderr.read().decode(errors="replace")
        enc.wait()
        dec.stdout.close()
        dec.kill()
        dec.wait()
    if enc.returncode != 0:
        raise RuntimeError(f"ffmpeg (bucată) a eșuat: {err[-1200:]}")


def _render_photo_seg(sg: dict, tmp: Path, fb: str, fr: str):
    m, n = sg["m"], sg["n"]
    try:  # efectul 2.5D din hartă de adâncime, dacă modulul există pe server
        import parallax  # type: ignore

        raw = str(tmp / (Path(sg["out"]).stem + "_px.mp4"))
        parallax.render_photo(m["path"], raw, n / FPS + 0.1, face_bbox=m.get("bbox"),
                              direction="left" if sg.get("dir", 1) < 0 else "right", fps=FPS, size=(W, H),
                              venc_args=_venc(16))
        if Path(raw).exists() and Path(raw).stat().st_size > 1000:
            _run(_encoder(sg, tmp, fb, fr, video_in=["-i", raw], extra="eq=contrast=1.07,vignette=angle=PI/5.5,"))
            if sg.get("keep_last"):
                _run(["ffmpeg", "-y", "-v", "error", "-sseof", "-0.1", "-i", sg["out"], "-frames:v", "1", sg["keep_last"]])
            return
    except Exception:  # noqa: BLE001 — cădem pe Ken Burns
        pass
    img = cv2.imread(m["path"])
    if img is None:
        raise RuntimeError(f"nu pot citi poza {m['path']}")
    enc = subprocess.Popen(_encoder(sg, tmp, fb, fr), stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    try:
        for k in range(n):
            x, y, cw, ch = sg["crop"][k]
            sc = W / cw
            M = np.array([[sc, 0, -x * sc], [0, sc, -y * sc]], np.float32)
            out = _finish(cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT))
            if sg.get("keep_last") and k == n - 1:
                cv2.imwrite(sg["keep_last"], out, [cv2.IMWRITE_JPEG_QUALITY, 90])
            enc.stdin.write(out.tobytes())
    finally:
        enc.stdin.close()
        err = enc.stderr.read().decode(errors="replace")
        enc.wait()
    if enc.returncode != 0:
        raise RuntimeError(f"ffmpeg (poză) a eșuat: {err[-1200:]}")


def _render_seg(sg: dict, tmp: Path, fb: str, fr: str):
    (_render_video_seg if sg["m"]["kind"] == "video" else _render_photo_seg)(sg, tmp, fb, fr)


def _end_card(lines: list[str], n: int, still: str, out: str, fb: str, fr: str):
    img = cv2.imread(still) if still and Path(still).exists() else None
    if img is None:
        img = np.zeros((H, W, 3), np.uint8)
    small = cv2.resize(img, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), 6)
    bg = (cv2.resize(small, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32) * 0.42).astype(np.uint8)
    bgp = str(Path(out).with_suffix(".jpg"))
    cv2.imwrite(bgp, bg, [cv2.IMWRITE_JPEG_QUALITY, 92])
    txt, y = [], 780
    for i, line in enumerate(lines):
        size = 92 if i == 0 else 50 if i == 1 else 36
        color = ACCENT if i == 0 else "white" if i == 1 else "white@0.8"
        a0 = 0.25 + 0.18 * i
        alpha = f"'min(1,max(0,(t-{a0})/0.35))'"
        slide = f"24*(1-min(1,max(0,(t-{a0})/0.35)))"
        txt.append(f"drawtext=fontfile='{fb if i < 2 else fr}':text='{_esc(line)}':fontsize={size}:fontcolor={color}:"
                   f"alpha={alpha}:shadowcolor=black@0.5:shadowy=3:x=(w-text_w)/2:y='{y}+{slide}'")
        y += 140 if i == 0 else 86 if i == 1 else 64
    dur = n / FPS
    zoom = f"scale=w='{W}*(1+0.04*t/{dur:.2f})':h=-2:eval=frame,crop={W}:{H}"
    _run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-framerate", str(FPS), "-i", bgp,
          "-f", "lavfi", "-t", f"{dur + 0.1:.3f}", "-i", "anullsrc=r=48000:cl=stereo",
          "-map", "0:v", "-map", "1:a", "-vf", f"{zoom},{','.join(txt)},format=yuv420p",
          "-af", "aformat=sample_fmts=s16:channel_layouts=stereo", *_venc(17), "-c:a", "pcm_s16le",
          "-frames:v", str(n), "-t", f"{dur:.3f}", out])


# ---------------------------------------------------------------- tot clipul

def _window(m: dict, need: float, duration: float) -> float:
    """Începutul ferestrei din sursă: cuprinde momentul cel mai bun și rămâne pe pista feței."""
    if m["kind"] != "video":
        return 0.0
    tr = m["_track"]
    a, b = tr.span
    if b - a >= need:
        s = min(max(m["t"] - need / 2, a), b - need)
    else:
        s = (a + b) / 2 - need / 2
    return float(min(max(0.0, s), max(0.0, duration - need - 0.2)))


def render(moments: list[dict], song_dir: Path, out_mp4: Path, poster: Path, end_lines: list[str],
           target_seg: float = 1.6, progress=lambda p: None, target: float = 20.0, seed: int | None = None) -> dict:
    """moments: [{path, kind, t, bbox, w, h, label, track?, duration?, sim?}] în ordinea orelor.

    `target` = durata totală dorită (15–25 s, cu tot cu cartonașul final). Întoarce {duration, song, timings}.
    """
    t_start = time.time()
    fb, fr = _font(True), _font(False)
    tmp = Path(tempfile.mkdtemp(prefix="render_"))
    timings = {}
    try:
        target = float(min(25.0, max(15.0, target)))
        song = _song(song_dir, tmp, target + 2)
        start = beat_grid(song["beats"], float(song.get("start", 0.0)), target)[0]
        segs = plan(song["beats"], start, song.get("drop"), target)
        moments = [dict(m) for m in moments]
        if len(moments) > len(segs):
            moments = choose(moments, len(segs), seed)
        while len(segs) > len(moments) and len(segs) > 1:  # prea puține momente: scoatem bucăți rapide/medii
            drop_i = next((i for i in range(len(segs) - 1, -1, -1) if segs[i]["role"] in ("medium", "fast", "build")), None)
            if drop_i is None:
                drop_i = len(segs) - 2 if len(segs) > 2 else len(segs) - 1
            seg = segs.pop(drop_i)
            for later in segs[drop_i:]:
                later["t0"] -= seg["t1"] - seg["t0"]
                later["t1"] -= seg["t1"] - seg["t0"]
        moments = moments[: len(segs)]
        for m in moments:
            _features(m)
        timings["features"] = round(time.time() - t_start, 2)
        # rolurile speciale: deschiderea cea mai calmă dintre primele două, reluarea lentă = fața cea mai mare
        roles = [s["role"] for s in segs]

        def calm(m):
            return (m.get("feat") or {}).get("motion", 0.0)

        if len(moments) > 2 and calm(moments[1]) < calm(moments[0]) * 0.7:
            moments[0], moments[1] = moments[1], moments[0]
        if "slowmo" in roles:
            p = roles.index("slowmo")
            nb = [i for i in (p - 1, p, p + 1) if 0 < i < len(moments) and roles[i] not in ("opener", "outro", "drop")]

            def emo(i):
                m = moments[i]
                return (m["bbox"][3] - m["bbox"][1]) * (1.2 - min(1.0, calm(m) / 4.0)) * (1 if m["kind"] == "video" else 0.3)
            if nb:
                best = max(nb, key=emo)
                moments[p], moments[best] = moments[best], moments[p]
        progress(0.15)

        # cadrele, ferestrele, tranzițiile
        items, cuts = [], []
        for sg, m in zip(segs, moments):
            info = _probe(m["path"]) if m["kind"] == "video" else {"fps": FPS, "audio": False, "duration": 0}
            m["_track"] = Track(m.get("track") or [{"t": m["t"], "bbox": m["bbox"]}], m["bbox"])
            items.append({"role": sg["role"], "m": m, "speed": 0.5 if sg["role"] == "slowmo" and m["kind"] == "video" else 1.0,
                          "src_fps": info["fps"] or 30.0, "has_audio": info["audio"],
                          "duration": m.get("duration") or info["duration"] or 1e9})
            cuts.append(int(round(sg["t0"] * FPS)))
        cuts.append(int(round(segs[-1]["t1"] * FPS)))
        n_end = int(END_CARD * FPS)
        cuts.append(cuts[-1] + n_end)
        # tranziția dinaintea bucății i: (tip, cadre)
        trans = [("none", 0)]
        whips = 0
        for i in range(1, len(items)):
            a, b = items[i - 1], items[i]
            kinds = {a["m"]["kind"], b["m"]["kind"]}
            if b["role"] == "drop":
                trans.append(("fadewhite", 6))
            elif "photo" in kinds:
                trans.append(("fade", 10))
            elif "slowmo" in (a["role"], b["role"]):
                trans.append(("fade", 8))
            else:
                trans.append(("cut", 0))
        trans.append(("fade", 12))  # spre cartonașul final
        # ferestrele în sursă (au nevoie de lungimea bucății, deci de tranziții)
        for i, it in enumerate(items):
            n = cuts[i + 1] + trans[i + 1][1] // 2 - (cuts[i] - trans[i][1] // 2)
            it["n"] = n
            need = n / FPS * it["speed"]
            it["s"] = _window(it["m"], need, it["duration"])
            it["track"] = it["m"]["_track"]
        # whip-pan unde camera se mișcă tare la tăietură
        for i in range(1, len(items)):
            if trans[i][0] != "cut" or whips >= 3 or (i > 1 and trans[i - 1][0].startswith("slide")):
                continue
            a, b = items[i - 1], items[i]
            if a["m"]["kind"] != "video" or b["m"]["kind"] != "video":
                continue
            va = _pan_at(a["m"], a["s"] + a["n"] / FPS * a["speed"])
            vb = _pan_at(b["m"], b["s"])
            v = va if abs(va) >= abs(vb) else vb
            if abs(v) > 260 and (va * vb >= 0 or min(abs(va), abs(vb)) < 120):
                trans[i] = ("slideleft" if v < 0 else "slideright", 6)
                a["blur_out"], b["blur_in"] = 7, 7
                whips += 1
        for i, it in enumerate(items):  # lungimile cu tranzițiile finale
            n = cuts[i + 1] + trans[i + 1][1] // 2 - (cuts[i] - trans[i][1] // 2)
            if n != it["n"]:
                it["n"] = n
                it["s"] = _window(it["m"], n / FPS * it["speed"], it["duration"])
            it["punch"] = it["role"] == "drop"
            it["ambient"] = it["role"] != "slowmo"
        # cartonașele cu ora: doar pe bucățile mai lungi și doar când se schimbă
        last = None
        for it in items:
            lab = it["m"].get("label")
            if lab and lab != last and it["n"] >= 1.8 * FPS:
                it["card"] = lab
                last = lab
        _layout(items)
        for i in range(1, len(items)):  # direcția Ken Burns pentru poze: continuă mișcarea dinainte
            if items[i]["m"]["kind"] == "photo":
                items[i]["dir"] = -1 if items[i - 1].get("crop_vx", 0) > 0 else 1
        _layout(items)
        for i, it in enumerate(items):
            it["out"] = str(tmp / f"s{i:03d}.mkv")
        last_still = str(tmp / "last.jpg")
        items[-1]["keep_last"] = last_still
        timings["plan"] = round(time.time() - t_start, 2)

        futs = [_pool().submit(_render_seg, it, tmp, fb, fr) for it in items]
        for k, fu in enumerate(as_completed(futs)):
            fu.result()
            progress(0.15 + 0.6 * (k + 1) / len(items))
        end_out = str(tmp / "end.mkv")
        _end_card(end_lines, n_end + trans[-1][1] // 2, last_still, end_out, fb, fr)
        timings["segments"] = round(time.time() - t_start, 2)

        # ---- o singură trecere: lanțul de tranziții + sunetul
        parts = [it["out"] for it in items] + [end_out]
        lens = [it["n"] for it in items] + [n_end + trans[-1][1] // 2]
        starts = [cuts[i] - trans[i][1] // 2 for i in range(len(parts))]
        total_frames = cuts[-1]
        total = total_frames / FPS
        inputs = []
        for p in parts:
            inputs += (["-hwaccel", "cuda"] if _cuda() else []) + ["-i", p]
        si = len(parts)
        inputs += ["-ss", f"{start:.3f}", "-i", song["path"]]
        fc = []
        for i in range(len(parts)):
            fc.append(f"[{i}:v]fps={FPS},settb=AVTB,setpts=PTS-STARTPTS,format=yuv420p[v{i}]")
        # blocuri lipite cu concat (tăieturi), legate între ele cu xfade
        blocks, cur = [], [0]
        for i in range(1, len(parts)):
            if trans[i][1] > 0:
                blocks.append(cur)
                cur = [i]
            else:
                cur.append(i)
        blocks.append(cur)
        blabels = []
        for bi, bl in enumerate(blocks):
            if len(bl) == 1:
                blabels.append(f"v{bl[0]}")
            else:
                fc.append("".join(f"[v{i}]" for i in bl) + f"concat=n={len(bl)}:v=1:a=0[b{bi}]")
                blabels.append(f"b{bi}")
        acc = blabels[0]
        for bi in range(1, len(blocks)):
            i = blocks[bi][0]
            kind, xd = trans[i]
            fc.append(f"[{acc}][{blabels[bi]}]xfade=transition={kind}:duration={xd / FPS:.4f}:offset={starts[i] / FPS:.4f}[x{bi}]")
            acc = f"x{bi}"
        label = AI_LABEL
        if any(it.get("generated") or it["m"].get("generated") for it in items):
            label = AI_LABEL_GENERATED
        elif any(it["m"]["kind"] == "photo" for it in items):
            label = AI_LABEL_PHOTOS
        ai = (f"drawtext=fontfile='{fr}':text='{_esc(label)}':fontsize=26:fontcolor=white@0.82:"
              f"shadowcolor=black@0.6:shadowy=2:x=(w-text_w)/2:y=84:alpha='min(1,t/0.5)'")
        fc.append(f"[{acc}]noise=c0s=6:c0f=t+u,{ai},format=yuv420p[vout]")
        # sunetul: piesa + sunetul original al bucăților, dedesubt
        amb = []
        for i, it in enumerate(items):
            if not it.get("ambient") or not it.get("has_audio"):
                continue
            ln = lens[i] / FPS
            d_ms = int(starts[i] / FPS * 1000)
            fc.append(f"[{i}:a]atrim=0:{ln:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,"
                      f"afade=t=out:st={max(0, ln - 0.12):.3f}:d=0.12,volume={AMBIENT},adelay={d_ms}|{d_ms}[a{i}]")
            amb.append(f"[a{i}]")
        fc.append(f"[{si}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{total:.3f},asetpts=PTS-STARTPTS,"
                  f"afade=t=in:d=0.04,afade=t=out:st={max(0, total - 1.8):.3f}:d=1.8[mus]")
        if amb:
            fc.append("".join(amb) + f"amix=inputs={len(amb)}:normalize=0[amb]")
            fc.append("[mus][amb]amix=inputs=2:normalize=0:duration=first[mix]")
        else:
            fc.append("[mus]anull[mix]")
        fc.append("[mix]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]")
        _run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(fc),
              "-map", "[vout]", "-map", "[aout]", *_venc(20), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
              "-t", f"{total:.3f}", "-movflags", "+faststart", str(out_mp4)])
        timings["final"] = round(time.time() - t_start, 2)
        pt = next((cuts[i] / FPS + 0.6 for i, it in enumerate(items) if it["role"] == "slowmo"), 0.8)
        _run(["ffmpeg", "-y", "-v", "error", "-ss", f"{pt:.2f}", "-i", str(out_mp4), "-frames:v", "1", "-q:v", "3", str(poster)])
        progress(1.0)
        return {"duration": round(total, 2), "song": song.get("file"), "timings": timings,
                "segments": [{"role": it["role"], "t": round(cuts[i] / FPS, 2), "src": Path(it["m"]["path"]).name,
                              "s": round(it["s"], 2), "trans_in": trans[i][0], **_view(it, i, cuts, trans)}
                             for i, it in enumerate(items)],
                "used": [it["m"] for it in items]}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def _view(it: dict, i: int, cuts: list[int], trans: list[tuple]) -> dict:
    """Ce s-a văzut din sursă în bucata i, pentru numărarea logo-urilor (logos.segment_exposure).

    k0..k1 = cadrele bucății care nu se suprapun cu tranzițiile; crop = decupajul 9:16 în pixelii sursei,
    la fiecare al 10-lea cadru (3 pe secundă) și pe ultimul. Doar numere simple, ca să intre în state.json.
    """
    try:  # doar statistici: o eroare aici nu are voie să strice clipul deja făcut
        k0 = trans[i][1] // 2
        crop = it.get("crop")
        samples = []
        if crop is not None and len(crop):
            ks = sorted(set(range(0, len(crop), 10)) | {len(crop) - 1})
            samples = [[int(k), *(int(round(float(v))) for v in crop[k])] for k in ks]
        return {"face_id": it["m"].get("face_id"), "kind": it["m"]["kind"], "n": int(it["n"]),
                "speed": float(it["speed"]), "k0": int(k0), "k1": int(k0 + cuts[i + 1] - cuts[i]),
                "generated": bool(it.get("generated") or it["m"].get("generated")), "crop": samples}
    except Exception:  # noqa: BLE001
        return {}


def face_thumb(path: str, kind: str, t: float, bbox, out: Path, size: int = 360):
    """Miniatură pătrată cu fața, pentru „te-am găsit aici” și „Ești tu?”."""
    if kind == "video":
        tmp = out.with_suffix(".frame.jpg")
        _run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", str(tmp)])
        img = cv2.imread(str(tmp))
        tmp.unlink(missing_ok=True)
    else:
        img = cv2.imread(path)
    if img is None:
        return
    x1, y1, x2, y2 = bbox
    s = max(x2 - x1, y2 - y1) * 1.8
    cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
    h, w = img.shape[:2]
    a, b = int(max(0, cx - s / 2)), int(max(0, cy - s / 2))
    c, d = int(min(w, cx + s / 2)), int(min(h, cy + s / 2))
    crop = img[b:d, a:c]
    if crop.size:
        cv2.imwrite(str(out), cv2.resize(crop, (size, size)), [cv2.IMWRITE_JPEG_QUALITY, 88])
