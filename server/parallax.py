"""„Poză vie": o fotografie → un clip vertical scurt cu o mișcare de cameră 2.5D (paralaxă).

Doar pixeli reali: nu se generează nimic, fețele nu se modifică. Pașii:
  1. încadrare 9:16 în jurul feței (fața puțin peste mijloc), cu o margine pentru mișcare;
  2. hartă de adâncime cu Depth Anything V2 Small (Apache-2.0), normalizată, „umflată" spre
     prim-plan (ca marginile oamenilor să rămână rigide și întinderea să cadă pe fundal) și netezită;
  3. fața (cu o margine) primește o adâncime constantă → se mută/mărește rigid, fără deformare;
  4. pentru fiecare cadru: deplasare per pixel = adâncime × offset-ul camerei, eșantionare inversă
     (grid_sample pe GPU sau cv2.remap pe CPU) → nu apar găuri negre, zonele dezvelite se umplu
     prin întinderea marginii fundalului;
  5. cadrele intră direct în ffmpeg (H.264, yuv420p).

API:  render_photo(src_path, out_mp4, seconds, face_bbox=None, direction=None, fps=30,
                   size=(1080, 1920), venc_args=None) -> out_mp4
direction = direcția în care se mișcă CAMERA: "left" / "right" (travling + ușoară apropiere),
"in" (apropiere), "out" (depărtare). None → alege singur (spre partea cu mai mult loc).
"""
from __future__ import annotations

import subprocess
import threading
from pathlib import Path

import cv2
import numpy as np

MODEL_ID = "depth-anything/Depth-Anything-V2-Small-hf"

# amplitudinile mișcării (fracțiuni din lățimea cadrului final)
PAN = 0.025        # translația globală a camerei pe tot clipul
PARALLAX = 0.030   # diferența de deplasare între cel mai apropiat și cel mai depărtat plan
PUSH = 0.05        # cât se apropie camera (zoom) pe tot clipul
PUSH_SIDE = 0.035  # apropierea care însoțește un travling stânga/dreapta
DOLLY_PAR = 0.035  # paralaxa radială pentru in/out (prim-planul crește mai mult decât fundalul)
MARGIN = 0.05      # margine păstrată în jurul cadrului pentru mișcare (din lățime/înălțime)

_depth_pipe = None
_lock = threading.Lock()


def _torch():
    try:
        import torch
        return torch
    except Exception:  # noqa: BLE001
        return None


def _device() -> str:
    t = _torch()
    return "cuda" if t is not None and t.cuda.is_available() else "cpu"


def depth_model():
    """Pipeline-ul de adâncime, încărcat o singură dată per proces."""
    global _depth_pipe
    with _lock:
        if _depth_pipe is None:
            from transformers import pipeline
            dev = 0 if _device() == "cuda" else -1
            _depth_pipe = pipeline("depth-estimation", model=MODEL_ID, device=dev)
        return _depth_pipe


def _read(src_path: str) -> np.ndarray:
    img = cv2.imread(str(src_path), cv2.IMREAD_COLOR)  # aplică și orientarea EXIF
    if img is None:  # HEIC & co.
        from PIL import Image, ImageOps
        try:
            import pillow_heif
            pillow_heif.register_heif_opener()
        except Exception:  # noqa: BLE001
            pass
        pil = ImageOps.exif_transpose(Image.open(src_path)).convert("RGB")
        img = cv2.cvtColor(np.asarray(pil), cv2.COLOR_RGB2BGR)
    return img


# ---------------------------------------------------------------- încadrare

def _frame(sw: int, sh: int, bbox, out_w: int, out_h: int):
    """Fereastra 9:16 vizibilă (vx, vy, vw, vh) + pânza cu margine (cx0, cy0, cx1, cy1), în pixeli sursă."""
    ar = out_w / out_h
    vw = min(sw / (1 + 2 * MARGIN), sh / (1 + 2 * MARGIN) * ar)
    if bbox is not None:
        fx, fy = (bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2
        fh = bbox[3] - bbox[1]
        # fețe foarte mici → ne apropiem puțin (dar nu mai mult de 1.35×, ca la video)
        if fh < 0.10 * (vw / ar):
            vw /= min(1.35, 0.10 * (vw / ar) / max(fh, 1))
    else:
        fx, fy = sw / 2, sh * 0.45
    vh = vw / ar
    mx, my = vw * MARGIN, vh * MARGIN
    vx = min(max(fx - vw / 2, mx), sw - vw - mx)
    vy = min(max(fy - vh * 0.42, my), sh - vh - my)  # fața puțin peste mijloc
    return (vx, vy, vw, vh), (vx - mx, vy - my, vx + vw + mx, vy + vh + my)


def _ease(t):
    return 0.5 - 0.5 * np.cos(np.pi * np.clip(t, 0.0, 1.0))


# ---------------------------------------------------------------- adâncime

def _depth(canvas_bgr: np.ndarray, face_box_c, out_shape) -> tuple[np.ndarray, float]:
    """Adâncime în [0,1] (1 = aproape), netezită, cu marginile protejate și fața rigidă."""
    from PIL import Image
    h, w = canvas_bgr.shape[:2]
    s = 640 / max(h, w)
    small = cv2.resize(canvas_bgr, (max(1, round(w * s)), max(1, round(h * s))), interpolation=cv2.INTER_AREA)
    res = depth_model()(Image.fromarray(cv2.cvtColor(small, cv2.COLOR_BGR2RGB)))
    d = res["predicted_depth"]
    d = d.squeeze().float().cpu().numpy() if hasattr(d, "cpu") else np.asarray(d, np.float32)
    d = cv2.resize(d.astype(np.float32), (small.shape[1], small.shape[0]), interpolation=cv2.INTER_LINEAR)

    lo, hi = np.percentile(d, 2), np.percentile(d, 98)
    d = np.clip((d - lo) / max(hi - lo, 1e-6), 0, 1).astype(np.float32)

    sh_, sw_ = d.shape
    k = max(3, int(0.022 * sw_) | 1)
    # „umflăm" prim-planul peste fundal: siluetele se mută rigid, întinderea cade pe fundal
    d = cv2.dilate(d, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    d = cv2.GaussianBlur(d, (0, 0), 0.012 * sw_)

    d_f = float(np.percentile(d, 75))
    if face_box_c is not None:
        x1, y1, x2, y2 = [v * s for v in face_box_c]
        cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
        rx, ry = (x2 - x1) * 0.95, (y2 - y1) * 1.05  # cap + păr + puțin gât
        ix1, ix2 = int(max(0, x1)), int(min(sw_, x2))
        iy1, iy2 = int(max(0, y1)), int(min(sh_, y2))
        if ix2 > ix1 and iy2 > iy1:
            d_f = float(np.max(d[iy1:iy2, ix1:ix2]))
        yy, xx = np.mgrid[0:sh_, 0:sw_].astype(np.float32)
        r = np.sqrt(((xx - cx) / max(rx, 1)) ** 2 + ((yy - cy) / max(ry, 1)) ** 2)
        wgt = np.clip((1.6 - r) / 0.6, 0, 1)          # 1 în elipsă, coborâre lină până la 1.6×
        wgt = wgt * wgt * (3 - 2 * wgt)
        d = d * (1 - wgt) + d_f * wgt
    d = cv2.resize(d, (out_shape[1], out_shape[0]), interpolation=cv2.INTER_CUBIC)
    return np.clip(d, 0, 1).astype(np.float32), d_f


# ---------------------------------------------------------------- mișcare

def _motion(direction: str, n: int):
    """Pentru fiecare cadru: (zoom, camera_x, dolly) — camera_x în [-0.5, 0.5], dolly în [0, 1]."""
    e = _ease(np.linspace(0, 1, n)) if n > 1 else np.zeros(1)
    if direction in ("left", "right"):
        sgn = -1.0 if direction == "left" else 1.0
        return 1 + PUSH_SIDE * e, sgn * (e - 0.5), np.zeros(n)
    if direction == "out":
        return 1 + PUSH * (1 - e), np.zeros(n), 1 - e
    return 1 + PUSH * e, np.zeros(n), e  # "in"


def _ffmpeg(out_mp4: str, w: int, h: int, fps: int, venc_args):
    venc = list(venc_args) if venc_args else ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18"]
    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}",
           "-r", str(fps), "-i", "-", "-an", *venc, "-pix_fmt", "yuv420p", "-r", str(fps),
           "-movflags", "+faststart", str(out_mp4)]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)


def render_photo(src_path, out_mp4, seconds: float, face_bbox=None, direction: str | None = None,
                 fps: int = 30, size=(1080, 1920), venc_args=None) -> str:
    """Randează `seconds` secunde de paralaxă din fotografia `src_path` în `out_mp4` (H.264 yuv420p).

    face_bbox: [x1, y1, x2, y2] în pixelii fotografiei originale (din faces.detect) sau None.
    direction: "left" | "right" | "in" | "out" | None — direcția CAMEREI (pt. continuitate cu clipul anterior).
    venc_args: argumentele encoderului ffmpeg (ex. ["-c:v","h264_nvenc",...]); implicit libx264 veryfast crf 18.
    """
    W, H = int(size[0]), int(size[1])
    img = _read(str(src_path))
    sh, sw = img.shape[:2]
    if face_bbox is not None:  # detectorul poate da coordonate puțin în afara imaginii
        x1, y1, x2, y2 = (float(v) for v in face_bbox[:4])
        x1, x2 = max(0.0, min(x1, sw - 2)), max(1.0, min(x2, sw - 1))
        y1, y2 = max(0.0, min(y1, sh - 2)), max(1.0, min(y2, sh - 1))
        face_bbox = [x1, y1, max(x2, x1 + 1), max(y2, y1 + 1)]
    (vx, vy, vw, vh), (c0x, c0y, c1x, c1y) = _frame(sw, sh, face_bbox, W, H)
    k = W / vw                                      # pixeli sursă → pixeli de ieșire
    ix0, iy0 = int(np.floor(c0x)), int(np.floor(c0y))
    ix1, iy1 = min(sw, int(np.ceil(c1x))), min(sh, int(np.ceil(c1y)))
    crop = img[iy0:iy1, ix0:ix1]
    CW, CH = round((ix1 - ix0) * k), round((iy1 - iy0) * k)
    interp = cv2.INTER_LANCZOS4 if k > 1 else cv2.INTER_AREA
    canvas = cv2.resize(crop, (CW, CH), interpolation=interp)
    kx, ky = CW / (ix1 - ix0), CH / (iy1 - iy0)

    face_c = None
    if face_bbox is not None:
        face_c = [(face_bbox[0] - ix0) * kx, (face_bbox[1] - iy0) * ky,
                  (face_bbox[2] - ix0) * kx, (face_bbox[3] - iy0) * ky]
    depth, d_f = _depth(canvas, face_c, (CH, CW))

    # centrul de zoom: fața (sau centrul ferestrei); originea ferestrei vizibile în pânză
    ox, oy = (vx - ix0) * kx, (vy - iy0) * ky
    if face_c is not None:
        fx, fy = (face_c[0] + face_c[2]) / 2, (face_c[1] + face_c[3]) / 2
    else:
        fx, fy = ox + W / 2, oy + H * 0.42
    fx = min(max(fx, ox + W * 0.2), ox + W * 0.8)
    fy = min(max(fy, oy + H * 0.2), oy + H * 0.8)

    if direction not in ("left", "right", "in", "out"):
        # camera merge spre partea cu mai mult loc față de față; fața mare/centrată → apropiere
        rel = (fx - ox) / W
        direction = "in" if abs(rel - 0.5) < 0.06 else ("right" if rel < 0.5 else "left")

    n = max(1, int(round(seconds * fps)))
    zoom, cam, dolly = _motion(direction, n)
    rgb = cv2.cvtColor(canvas, cv2.COLOR_BGR2RGB)
    proc = _ffmpeg(str(out_mp4), W, H, fps, venc_args)
    err: list[bytes] = []
    t_err = threading.Thread(target=lambda: err.append(proc.stderr.read()), daemon=True)
    t_err.start()
    try:
        if _device() == "cuda":
            _render_torch(rgb, depth, d_f, W, H, ox, oy, fx, fy, zoom, cam, dolly, proc.stdin)
        else:
            _render_cv(rgb, depth, d_f, W, H, ox, oy, fx, fy, zoom, cam, dolly, proc.stdin)
    finally:
        try:
            proc.stdin.close()
        except BrokenPipeError:
            pass
        rc = proc.wait()
        t_err.join(timeout=5)
    if rc != 0:
        raise RuntimeError(f"ffmpeg a eșuat (parallax): {(err[0] if err else b'').decode(errors='replace')[-1500:]}")
    return str(out_mp4)


def _coords(u, v, W, H, ox, oy, fx, fy, z, c):
    """Coordonata de bază în pânză (fără paralaxă) pentru pixelii de ieșire (u, v)."""
    bx = fx + (u + ox - fx) / z + c * PAN * W
    by = fy + (v + oy - fy) / z
    return bx, by


def _render_torch(rgb, depth, d_f, W, H, ox, oy, fx, fy, zoom, cam, dolly, sink):
    import torch
    import torch.nn.functional as F
    dev = "cuda"
    CH, CW = depth.shape
    img = torch.from_numpy(rgb).to(dev).permute(2, 0, 1)[None].float()
    dep = torch.from_numpy(depth).to(dev)[None, None]
    v, u = torch.meshgrid(torch.arange(H, device=dev, dtype=torch.float32),
                          torch.arange(W, device=dev, dtype=torch.float32), indexing="ij")

    def norm(x, y):
        return torch.stack(((x + 0.5) / CW * 2 - 1, (y + 0.5) / CH * 2 - 1), -1)[None]

    with torch.inference_mode():
        buf = None
        for i in range(len(zoom)):
            bx, by = _coords(u, v, W, H, ox, oy, fx, fy, float(zoom[i]), float(cam[i]))
            dd = F.grid_sample(dep, norm(bx, by), mode="bilinear", padding_mode="border",
                               align_corners=False)[0, 0] - d_f
            sx = bx + float(cam[i]) * PARALLAX * W * dd
            sy = by
            if dolly[i] != 0:
                s = 1 + DOLLY_PAR * float(dolly[i]) * dd    # prim-planul se mărește mai mult
                sx = fx + (sx - fx) / s
                sy = fy + (sy - fy) / s
            out = F.grid_sample(img, norm(sx, sy), mode="bicubic", padding_mode="border", align_corners=False)
            frame = out[0].clamp_(0, 255).round_().to(torch.uint8).permute(1, 2, 0).contiguous()
            if buf is not None:
                sink.write(buf.numpy().tobytes())
            buf = frame.to("cpu", non_blocking=False)
        if buf is not None:
            sink.write(buf.numpy().tobytes())


def _render_cv(rgb, depth, d_f, W, H, ox, oy, fx, fy, zoom, cam, dolly, sink):
    u, v = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    for i in range(len(zoom)):
        bx, by = _coords(u, v, W, H, ox, oy, fx, fy, float(zoom[i]), float(cam[i]))
        bx, by = bx.astype(np.float32), by.astype(np.float32)
        dd = cv2.remap(depth, bx, by, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) - d_f
        sx = bx + float(cam[i]) * PARALLAX * W * dd
        sy = by
        if dolly[i] != 0:
            s = 1 + DOLLY_PAR * float(dolly[i]) * dd
            sx = fx + (sx - fx) / s
            sy = fy + (sy - fy) / s
        frame = cv2.remap(rgb, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC,
                          borderMode=cv2.BORDER_REPLICATE)
        sink.write(frame.tobytes())


if __name__ == "__main__":
    import argparse
    import time
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--seconds", type=float, default=2.5)
    ap.add_argument("--direction", default=None)
    ap.add_argument("--bbox", default=None, help="x1,y1,x2,y2 sau 'auto' (faces.detect)")
    a = ap.parse_args()
    bb = None
    if a.bbox == "auto":
        import faces
        fs = faces.detect(_read(a.src))
        bb = max(fs, key=lambda f: f.size).bbox if fs else None
    elif a.bbox:
        bb = [float(x) for x in a.bbox.split(",")]
    depth_model()
    t0 = time.time()
    render_photo(a.src, a.out, a.seconds, face_bbox=bb, direction=a.direction)
    print(f"{a.out}: {time.time() - t0:.2f}s bbox={bb}")
