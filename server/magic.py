"""Modul „Magic” al aftermovie-ului, după fluxul „Reception Mode” al lui Robert (mobile/tools/).

Înainte de montaj, pe momentele alese pentru omul care a cerut aftermovie-ul:
  1. pozele devin clipuri vii de 3 s cu Kling (fal), cu promptul discret al lui Robert
     (clipește, întoarce puțin capul, zâmbește; camera stă pe loc, nimic adăugat);
  2. opțional, un singur moment video primește un efect cerut prin prompt cu Runway Aleph 2
     („pune-i ochelari de soare”, „foc pe fundal”...), ca în edit_afterclip.py.

Totul se face doar pe momentele omului cu selfie (acordul lui), iar clipul final primește automat
eticheta „Conține secvențe generate cu AI” (montage.py vede câmpul `generated`).
Rezultatele se păstrează în data/magic/, ca a doua cerere pe aceleași momente să nu mai coste.
"""
from __future__ import annotations

import hashlib
import io
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

import bridges

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / "mobile" / "tools"))
import animate_afterphoto  # noqa: E402  (promptul lui Robert)
import edit_afterclip  # noqa: E402  (apelul Aleph al lui Robert)

KLING = "fal-ai/kling-video/v3/pro/image-to-video"
MAX_PHOTOS = 3          # câte poze animăm pe un aftermovie (cost ~0,35 $ / poză)
CLIP_W, CLIP_H = 1280, 720

# Nume de persoane reale în prompt = deepfake (interzis de regulament). Refuzăm simplu:
# două cuvinte cu majusculă la rând sau nume celebre des cerute.
_BLOCK = re.compile(r"\b(dj\s*khaled|drake|tupac|2pac|elvis|beatles|eminem|rihanna|taylor swift|"
                    r"[A-ZĂÂÎȘȚ][a-zăâîșț]+\s+[A-ZĂÂÎȘȚ][a-zăâîșț]+)\b")


def prompt_ok(prompt: str) -> tuple[bool, str]:
    p = (prompt or "").strip()
    if not p:
        return False, "Scrie ce efect vrei."
    if len(p) > 300:
        return False, "Promptul e prea lung (maxim 300 de caractere)."
    if _BLOCK.search(p):
        return False, "Nu putem pune persoane reale în clip. Descrie un efect sau un stil, fără nume."
    return True, ""


def _key(*parts) -> str:
    return hashlib.sha1("|".join(str(p) for p in parts).encode()).hexdigest()[:16]


def _fit_box(bbox, w, h):
    """bbox din poza originală → bbox în imaginea 1280×720 făcută de ImageOps.fit (decupaj central)."""
    scale = max(CLIP_W / w, CLIP_H / h)
    ox, oy = (w * scale - CLIP_W) / 2, (h * scale - CLIP_H) / 2
    x1, y1, x2, y2 = bbox
    return [max(0, x1 * scale - ox), max(0, y1 * scale - oy), min(CLIP_W, x2 * scale - ox), min(CLIP_H, y2 * scale - oy)]


def animate_photo(m: dict, cache: Path) -> dict:
    """Poză → clip de 3 s cu Kling. Întoarce momentul transformat în moment video."""
    out = cache / f"live_{_key(m['path'], m['bbox'])}.mp4"
    if not out.exists():
        with Image.open(m["path"]) as orig:
            img = ImageOps.fit(ImageOps.exif_transpose(orig).convert("RGB"), (CLIP_W, CLIP_H), Image.Resampling.LANCZOS)
        with tempfile.TemporaryDirectory(dir=cache) as tmp:
            still = Path(tmp) / "still.jpg"
            img.save(still, "JPEG", quality=94)
            part = Path(tmp) / "clip.mp4"
            bridges._fal_video(KLING, {
                "start_image_url": bridges._data_uri(str(still)),
                "prompt": animate_afterphoto.PROMPT,
                "duration": "3",
                "generate_audio": False,
                "negative_prompt": "identity change, speaking, hand movement, camera pan, zoom, cuts, new objects, text",
            }, str(part))
            part.rename(out)
    box = _fit_box(m["bbox"], m["w"], m["h"])
    # Kling întoarce alte dimensiuni (de ex. 1920×1080) decât imaginea trimisă: scalăm bbox-ul
    ow, oh, odur = _probe(out)
    k = min(ow / CLIP_W, oh / CLIP_H)
    qx, qy = (ow - CLIP_W * k) / 2, (oh - CLIP_H * k) / 2
    box = [box[0] * k + qx, box[1] * k + qy, box[2] * k + qx, box[3] * k + qy]
    n = dict(m)
    n.update(path=str(out), kind="video", t=odur / 2, w=ow, h=oh, bbox=box, duration=odur,
             track=[{"t": 0.3, "bbox": box}, {"t": max(0.4, odur - 0.3), "bbox": box}], generated=True)
    return n


def vfx_moment(m: dict, prompt: str, cache: Path) -> dict:
    """Un moment video (~4 s) trimis prin Runway Aleph 2 cu efectul cerut."""
    out = cache / f"vfx_{_key(m['path'], m['t'], prompt)}.mp4"
    start = max(0.0, m["t"] - 2.0)
    if not out.exists():
        with tempfile.TemporaryDirectory(dir=cache) as tmp:
            shot = Path(tmp) / "shot.mp4"
            # Aleph primește cel mult ~5 MB: 4 s la 1280×720, fără sunet
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.2f}", "-i", m["path"], "-t", "4",
                            "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
                            "-r", "24", "-an", "-c:v", "libx264", "-crf", "26", "-preset", "veryfast", "-pix_fmt", "yuv420p", str(shot)],
                           check=True)
            # o încercare eșuată lasă în urmă fișierul de job Runway; cu el, edit() refuză orice reluare
            stale = out.with_suffix(out.suffix + ".runway.json")
            stale.unlink(missing_ok=True)
            edit_afterclip.edit(shot, prompt, out)
    # bbox: din sursă → în cadrul 1280×720 trimis → în ce a întors Aleph (alte dimensiuni posibile)
    s = min(1280 / m["w"], 720 / m["h"])
    px, py = (1280 - m["w"] * s) / 2, (720 - m["h"] * s) / 2
    x1, y1, x2, y2 = m["bbox"]
    box = [x1 * s + px, y1 * s + py, x2 * s + px, y2 * s + py]
    ow, oh, odur = _probe(out)
    k = min(ow / 1280, oh / 720)
    qx, qy = (ow - 1280 * k) / 2, (oh - 720 * k) / 2
    box = [box[0] * k + qx, box[1] * k + qy, box[2] * k + qx, box[3] * k + qy]
    n = dict(m)
    n.update(path=str(out), kind="video", t=min(m["t"] - start, max(0.5, odur - 0.5)), w=ow, h=oh, bbox=box,
             duration=odur, track=[{"t": 0.2, "bbox": box}, {"t": max(0.3, odur - 0.2), "bbox": box}], generated=True)
    return n


def _probe(path: Path) -> tuple[int, int, float]:
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height:format=duration", "-of", "default=nw=1", str(path)],
                       capture_output=True, text=True).stdout
    vals = dict(line.split("=", 1) for line in r.splitlines() if "=" in line)
    return int(vals.get("width", 1280)), int(vals.get("height", 720)), float(vals.get("duration", 4.0))


def with_photos(picked: list[dict], pool: list[dict], n: int = 2) -> list[dict]:
    """În modul Magic, pozele omului intră sigur în montaj: înlocuim momentele video cele mai slabe din mijloc."""
    have = {m["path"] for m in picked}
    photos = [c for c in pool if c["kind"] == "photo" and c["path"] not in have][: max(0, n - sum(m["kind"] == "photo" for m in picked))]
    if not photos or len(picked) < 4:
        return picked
    middle = sorted(range(1, len(picked) - 1), key=lambda i: picked[i].get("quality", 0))
    out = list(picked)
    for i, ph in zip(middle, photos):
        out[i] = ph
    out.sort(key=lambda c: (c.get("at_s") or 0.0, c["t"]))
    return out


def apply(picked: list[dict], job: dict, data_dir: Path, progress=lambda p: None, pool: list[dict] | None = None) -> list[dict]:
    """Aplică modul Magic pe lista de momente alese de montage.choose(). Eșecurile cad pe originalul real."""
    cache = data_dir / "magic"
    cache.mkdir(parents=True, exist_ok=True)
    if job.get("mode") == "magic" and pool:
        picked = with_photos(picked, pool)
    out = list(picked)
    tasks = []
    if job.get("mode") == "magic" and bridges.has_key("fal_kling3"):
        photos = [i for i, m in enumerate(out) if m["kind"] == "photo"][:MAX_PHOTOS]
        tasks += [(i, "live") for i in photos]
    vfx = (job.get("vfx_prompt") or "").strip()
    if vfx:
        vids = sorted((i for i, m in enumerate(out) if m["kind"] == "video"),
                      key=lambda i: -(out[i]["bbox"][3] - out[i]["bbox"][1]))
        if vids:
            tasks.append((vids[0], "vfx"))
    if not tasks:
        return out
    done = 0

    def run(task):
        i, kind = task
        try:
            return i, (animate_photo(out[i], cache) if kind == "live" else vfx_moment(out[i], vfx, cache)), None
        except Exception as e:  # noqa: BLE001
            return i, None, f"{kind}: {e}"[:200]

    errors = []
    with ThreadPoolExecutor(max_workers=4) as ex:
        for i, new, err in ex.map(run, tasks):
            done += 1
            progress(0.05 + 0.25 * done / len(tasks))
            if new:
                out[i] = new
            if err:
                errors.append(err)
    if errors:
        job["magic_errors"] = errors
    return out
