"""Montajul aftermovie-ului: momente → bucăți verticale 1080×1920 → lipite pe ritmul piesei.

Totul cu ffmpeg. Fiecare bucată se randează separat în același format (1080×1920,
30 fps, yuv420p, fără sunet), apoi se lipesc cu concat și se pune piesa peste.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

import cv2

W, H, FPS = 1080, 1920, 30
AI_LABEL = "Montaj realizat automat cu AI din imagini reale"


def _venc() -> list[str]:
    v = os.environ.get("VENC", "")
    if v == "nvenc":
        return ["-c:v", "h264_nvenc", "-preset", "p5", "-cq", "21", "-b:v", "0"]
    if v == "videotoolbox":
        return ["-c:v", "h264_videotoolbox", "-b:v", "8M"]
    return ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20"]


def _font() -> str:
    for p in [os.environ.get("FONT_BOLD", ""),
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
              "/Library/Fonts/Arial Bold.ttf"]:
        if p and Path(p).exists():
            return p
    out = subprocess.run(["fc-match", "-f", "%{file}", "sans:bold"], capture_output=True, text=True).stdout
    return out.strip()


def _esc(text: str) -> str:
    return text.replace("\\", "\\\\").replace(":", "\\:").replace("'", "’").replace("%", "\\%")


def _run(cmd: list[str]):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"ffmpeg a eșuat: {' '.join(cmd[:6])}…\n{r.stderr[-1500:]}")


# ---------------------------------------------------------------- piesa și ritmul

def song_info(song_dir: Path) -> dict:
    """Citește song.json: {file, start, drop?, beats?}. Calculează bătăile dacă lipsesc."""
    meta_path = song_dir / "song.json"
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else {}
    if "file" not in meta:
        for ext in ("mp3", "m4a", "wav"):
            cand = list(song_dir.glob(f"*.{ext}"))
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


def cut_plan(beats: list[float], start: float, n: int, target: float) -> list[float]:
    """Durata fiecărei bucăți, aliniată la bătăi, începând de la `start` în piesă."""
    bs = [b for b in beats if b >= start] or [start + i * 0.5 for i in range(400)]
    period = (bs[-1] - bs[0]) / max(1, len(bs) - 1) if len(bs) > 1 else 0.5
    per = max(1, round(target / max(period, 0.2)))  # câte bătăi pe bucată
    durs, i = [], 0
    for _ in range(n):
        j = min(i + per, len(bs) - 1)
        d = bs[j] - bs[i] if j > i else per * period
        durs.append(max(0.6, d))
        i = j
    return durs


# ---------------------------------------------------------------- bucățile

def _crop_box(sw: int, sh: int, cx: float, cy: float, zoom: float = 1.0) -> tuple[int, int, int, int]:
    """Dreptunghi 9:16 cât mai mare în sursă, centrat pe față, strâns cu `zoom`."""
    if sw / sh > W / H:
        ch = sh
        cw = int(ch * W / H)
    else:
        cw = sw
        ch = int(cw * H / W)
    cw, ch = int(cw / zoom) // 2 * 2, int(ch / zoom) // 2 * 2
    x = int(min(max(cx - cw / 2, 0), sw - cw))
    y = int(min(max(cy - ch * 0.42, 0), sh - ch))  # fața puțin peste mijloc
    return cw, ch, x, y


def _text_filters(label: str | None, font: str) -> str:
    f = (f"drawtext=fontfile='{font}':text='{_esc(AI_LABEL)}':fontsize=28:fontcolor=white@0.85:"
         f"box=1:boxcolor=black@0.35:boxborderw=10:x=(w-text_w)/2:y=70")
    if label:
        f += (f",drawtext=fontfile='{font}':text='{_esc(label)}':fontsize=54:fontcolor=white:"
              f"box=1:boxcolor=0x39FF14@0.0:borderw=3:bordercolor=black@0.7:x=60:y=h-260")
    return f


def segment_video(src: str, t: float, dur: float, bbox, sw: int, sh: int, label: str | None,
                  out: str, font: str):
    cx, cy = (bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2
    face_h = bbox[3] - bbox[1]
    zoom = 1.0 if face_h > sh * 0.18 else 1.35  # fețe mici → ne apropiem
    cw, ch, x, y = _crop_box(sw, sh, cx, cy, zoom)
    start = max(0.0, t - dur * 0.4)
    vf = f"crop={cw}:{ch}:{x}:{y},scale={W}:{H}:flags=lanczos,fps={FPS},eq=contrast=1.06:saturation=1.12,{_text_filters(label, font)},format=yuv420p"
    _run(["ffmpeg", "-y", "-v", "error", "-ss", f"{start:.2f}", "-i", src, "-t", f"{dur:.3f}",
          "-an", "-vf", vf, *_venc(), "-r", str(FPS), out])


def segment_photo(src: str, dur: float, bbox, label: str | None, out: str, font: str, tmp: Path):
    img = cv2.imread(src)
    sh, sw = img.shape[:2]
    cx, cy = (bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2
    cw, ch, x, y = _crop_box(sw, sh, cx, cy, 1.0)
    crop = cv2.resize(img[y:y + ch, x:x + cw], (W * 2, H * 2), interpolation=cv2.INTER_LANCZOS4)
    still = tmp / (Path(out).stem + "_still.jpg")
    cv2.imwrite(str(still), crop, [cv2.IMWRITE_JPEG_QUALITY, 93])
    frames = int(dur * FPS)
    # zoom lent spre față (Ken Burns), randat pe o imagine de 2× ca să nu tremure
    vf = (f"zoompan=z='1+0.12*on/{max(frames, 1)}':x='iw/2-(iw/zoom/2)':y='ih*0.42-(ih/zoom*0.42)':"
          f"d={frames}:s={W}x{H}:fps={FPS},eq=contrast=1.06:saturation=1.12,{_text_filters(label, font)},format=yuv420p")
    _run(["ffmpeg", "-y", "-v", "error", "-i", str(still), "-vf", vf, "-frames:v", str(frames),
          *_venc(), "-r", str(FPS), out])


def end_card(lines: list[str], dur: float, out: str, font: str):
    txt = []
    for i, line in enumerate(lines):
        size = 96 if i == 0 else 52
        y = 760 + sum(130 if j == 0 else 80 for j in range(i))
        color = "0x39FF14" if i == 0 else "white"
        txt.append(f"drawtext=fontfile='{font}':text='{_esc(line)}':fontsize={size}:fontcolor={color}:x=(w-text_w)/2:y={y}")
    txt.append(f"drawtext=fontfile='{font}':text='{_esc(AI_LABEL)}':fontsize=28:fontcolor=white@0.7:x=(w-text_w)/2:y=h-140")
    _run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"color=c=black:s={W}x{H}:r={FPS}:d={dur:.2f}",
          "-vf", ",".join(txt) + ",format=yuv420p", *_venc(), out])


# ---------------------------------------------------------------- tot clipul

def render(moments: list[dict], song_dir: Path, out_mp4: Path, poster: Path, end_lines: list[str],
           target_seg: float = 1.6, progress=lambda p: None) -> dict:
    """moments: [{path, kind, t, bbox, w, h, label}] în ordinea orelor."""
    font = _font()
    meta = song_info(song_dir) if song_dir.exists() else {}
    beats = meta.get("beats") or [i * 0.5 for i in range(600)]
    start = float(meta.get("start", 0.0))
    durs = cut_plan(beats, start, len(moments), target_seg)
    tmp = Path(tempfile.mkdtemp(prefix="render_"))
    try:
        parts = []
        for i, (m, d) in enumerate(zip(moments, durs)):
            seg = str(tmp / f"s{i:03d}.mp4")
            if m["kind"] == "video":
                segment_video(m["path"], m["t"], d, m["bbox"], m["w"], m["h"], m.get("label"), seg, font)
            else:
                segment_photo(m["path"], d, m["bbox"], m.get("label"), seg, font, tmp)
            parts.append(seg)
            progress(0.1 + 0.75 * (i + 1) / len(moments))
        card = str(tmp / "end.mp4")
        end_card(end_lines, 2.2, card, font)
        parts.append(card)
        lst = tmp / "list.txt"
        lst.write_text("".join(f"file '{p}'\n" for p in parts))
        silent = str(tmp / "silent.mp4")
        _run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", silent])
        total = sum(durs) + 2.2
        if meta.get("file"):
            song = str(song_dir / meta["file"])
            _run(["ffmpeg", "-y", "-v", "error", "-i", silent, "-ss", f"{start:.2f}", "-i", song,
                  "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                  "-af", f"afade=t=out:st={max(0, total - 1.5):.2f}:d=1.5,loudnorm=I=-14:TP=-1.5",
                  "-t", f"{total:.2f}", "-movflags", "+faststart", str(out_mp4)])
        else:
            _run(["ffmpeg", "-y", "-v", "error", "-i", silent, "-c", "copy", "-movflags", "+faststart", str(out_mp4)])
        _run(["ffmpeg", "-y", "-v", "error", "-ss", "0.5", "-i", str(out_mp4), "-frames:v", "1", "-q:v", "3", str(poster)])
        progress(1.0)
        return {"duration": round(total, 2), "song": meta.get("file")}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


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
