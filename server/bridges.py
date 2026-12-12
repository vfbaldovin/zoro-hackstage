"""Punți AI între două momente reale: primul cadru = ultimul cadru din momentul A,
ultimul cadru = primul cadru din momentul B (first+last-frame image-to-video).

Clipurile reale rămân neatinse; AI-ul face doar „lipiciul”. Output-ul trebuie etichetat AI.

    make_bridge(first_png, last_png, prompt, seconds, provider) -> cale mp4

Furnizori (chei din env): FAL_KEY pentru fal.ai, RUNWAY_API_KEY (sau RUNWAYML_API_SECRET) pentru Runway.
Endpoint-uri și prețuri verificate pe 12 dec 2026 din paginile fal llms.txt / docs Runway.
"""
from __future__ import annotations

import base64
import io
import os
import tempfile
import time
from pathlib import Path

import requests
from PIL import Image

TIMEOUT_S = int(os.environ.get("BRIDGE_TIMEOUT", "600"))


class BridgeError(RuntimeError):
    pass


def _data_uri(path: str, max_w: int = 1280) -> str:
    """JPEG q92 ca data URI (mai mic decât PNG; ambele API-uri acceptă data URI)."""
    im = Image.open(path).convert("RGB")
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=92)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()


def _download(url: str, out: str) -> str:
    r = requests.get(url, timeout=120)
    r.raise_for_status()
    Path(out).write_bytes(r.content)
    return out


# ------------------------------------------------------------------ fal.ai (queue API)

def _fal_key() -> str:
    k = os.environ.get("FAL_KEY")
    if not k:
        raise BridgeError("FAL_KEY lipsește din env")
    return k


def _fal_run(model: str, payload: dict) -> dict:
    h = {"Authorization": f"Key {_fal_key()}", "Content-Type": "application/json"}
    r = requests.post(f"https://queue.fal.run/{model}", json=payload, headers=h, timeout=120)
    if r.status_code >= 300:
        raise BridgeError(f"fal {model}: submit {r.status_code}: {r.text[:500]}")
    sub = r.json()
    status_url, response_url = sub["status_url"], sub["response_url"]
    t0 = time.time()
    while time.time() - t0 < TIMEOUT_S:
        s = requests.get(status_url, headers=h, timeout=60)
        if s.status_code >= 300:
            raise BridgeError(f"fal {model}: status {s.status_code}: {s.text[:500]}")
        st = s.json().get("status")
        if st == "COMPLETED":
            res = requests.get(response_url, headers=h, timeout=60)
            if res.status_code >= 300:
                raise BridgeError(f"fal {model}: rezultat {res.status_code}: {res.text[:800]}")
            return res.json()
        time.sleep(3)
    raise BridgeError(f"fal {model}: timeout după {TIMEOUT_S}s")


def _fal_video(model: str, payload: dict, out: str) -> str:
    res = _fal_run(model, payload)
    url = (res.get("video") or {}).get("url")
    if not url:
        raise BridgeError(f"fal {model}: răspuns fără video: {str(res)[:500]}")
    return _download(url, out)


def _clamp(v: int, lo: int, hi: int) -> int:
    return max(lo, min(hi, v))


def fal_kling3(first, last, prompt, seconds, out):
    # Kling 3.0 Pro start+end image; duration "3".."15"; $0.112/s fără audio
    return _fal_video("fal-ai/kling-video/v3/pro/image-to-video", {
        "prompt": prompt, "start_image_url": _data_uri(first), "end_image_url": _data_uri(last),
        "duration": str(_clamp(round(seconds), 3, 15)), "generate_audio": False,
    }, out)


def fal_veo31(first, last, prompt, seconds, out):
    # Veo 3.1 first-last-frame; duration 4s/6s/8s; 720p fără audio $0.20/s
    d = min((4, 6, 8), key=lambda x: abs(x - seconds))
    return _fal_video("fal-ai/veo3.1/first-last-frame-to-video", {
        "prompt": prompt, "first_frame_url": _data_uri(first), "last_frame_url": _data_uri(last),
        "duration": f"{d}s", "resolution": "720p", "aspect_ratio": "16:9", "generate_audio": False,
    }, out)


def fal_luma32(first, last, prompt, seconds, out):
    # Luma Ray 3.2 image_url + end_image_url (interpolare); doar 5s cu 2 ancore; 720p $0.30/clip
    return _fal_video("luma/agent/ray/v3.2/image-to-video", {
        "prompt": prompt, "image_url": _data_uri(first), "end_image_url": _data_uri(last),
        "duration": "5s", "resolution": "720p", "aspect_ratio": "16:9",
    }, out)


def fal_seedance25flash(first, last, prompt, seconds, out):
    # Seedance 2.5 Flash image_url + end_image_url; duration "4".."30"; 720p ~$0.30/s
    return _fal_video("bytedance/seedance-2.5/flash/image-to-video", {
        "prompt": prompt, "image_url": _data_uri(first), "end_image_url": _data_uri(last),
        "duration": str(_clamp(round(seconds), 4, 30)), "resolution": "720p", "generate_audio": False,
    }, out)


# ------------------------------------------------------------------ Runway

RUNWAY_API = "https://api.dev.runwayml.com/v1"


def _runway(model: str, ratio: str, duration: int, first, last, prompt, out) -> str:
    key = os.environ.get("RUNWAY_API_KEY") or os.environ.get("RUNWAYML_API_SECRET")
    if not key:
        raise BridgeError("RUNWAY_API_KEY lipsește din env")
    h = {"Authorization": f"Bearer {key}", "X-Runway-Version": "2024-11-06",
         "Content-Type": "application/json"}
    body = {"model": model, "promptText": prompt[:1000], "ratio": ratio, "duration": duration,
            "promptImage": [{"uri": _data_uri(first), "position": "first"},
                            {"uri": _data_uri(last), "position": "last"}]}
    r = requests.post(f"{RUNWAY_API}/image_to_video", json=body, headers=h, timeout=120)
    if r.status_code >= 300:
        raise BridgeError(f"runway {model}: {r.status_code}: {r.text[:500]}")
    task_id = r.json()["id"]
    t0 = time.time()
    while time.time() - t0 < TIMEOUT_S:
        time.sleep(5)  # Runway cere minimum 5 s între poll-uri
        t = requests.get(f"{RUNWAY_API}/tasks/{task_id}", headers=h, timeout=60).json()
        st = t.get("status")
        if st == "SUCCEEDED":
            return _download(t["output"][0], out)
        if st in ("FAILED", "CANCELLED"):
            raise BridgeError(f"runway {model}: {st} {t.get('failureCode')} {t.get('failure')}")
    raise BridgeError(f"runway {model}: timeout după {TIMEOUT_S}s")


def runway_kling3(first, last, prompt, seconds, out):
    # kling3.0_standard: 3–15 s, 1280:720, first+last
    return _runway("kling3.0_standard", "1280:720", _clamp(round(seconds), 3, 15), first, last, prompt, out)


def runway_veo31fast(first, last, prompt, seconds, out):
    # veo3.1_fast: 4/6/8 s, first+last
    d = min((4, 6, 8), key=lambda x: abs(x - seconds))
    return _runway("veo3.1_fast", "1280:720", d, first, last, prompt, out)


# ------------------------------------------------------------------ registry

# cost estimat USD per secundă de output (fără audio), din paginile de preț la 12 dec 2026
PROVIDERS = {
    "fal_kling3":          (fal_kling3,          "FAL_KEY",        0.112),
    "fal_veo31":           (fal_veo31,           "FAL_KEY",        0.20),
    "fal_luma32":          (fal_luma32,          "FAL_KEY",        0.06),   # $0.30 / 5 s la 720p
    "fal_seedance25flash": (fal_seedance25flash, "FAL_KEY",        0.3024),
    "runway_kling3":       (runway_kling3,       "RUNWAY_API_KEY", 0.10),   # [neverificat] credite/s
    "runway_veo31fast":    (runway_veo31fast,    "RUNWAY_API_KEY", 0.10),   # $0.10/s fără audio
}


def has_key(provider: str) -> bool:
    env = PROVIDERS[provider][1]
    if env == "RUNWAY_API_KEY":
        return bool(os.environ.get("RUNWAY_API_KEY") or os.environ.get("RUNWAYML_API_SECRET"))
    return bool(os.environ.get(env))


def make_bridge(first_png: str, last_png: str, prompt: str, seconds: float = 4,
                provider: str = "fal_kling3", out: str | None = None) -> str:
    """Generează puntea AI și întoarce calea mp4-ului descărcat."""
    if provider not in PROVIDERS:
        raise BridgeError(f"furnizor necunoscut: {provider} (ai: {', '.join(PROVIDERS)})")
    fn = PROVIDERS[provider][0]
    out = out or tempfile.mktemp(prefix=f"bridge_{provider}_", suffix=".mp4")
    return fn(first_png, last_png, prompt, seconds, out)
