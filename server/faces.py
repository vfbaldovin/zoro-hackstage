"""Găsirea fețelor: InsightFace buffalo_l (SCRFD-10G + ArcFace R50).

Regula de confidențialitate: amprente (embeddings) păstrăm doar pentru oamenii
care și-au făcut selfie. Din pozele și clipurile celorlalți păstrăm doar
dreptunghiurile fețelor; când cineva nou își face selfie, trecem din nou prin fond.

Modelul buffalo_l are licență necomercială: e declarat în README.
"""
from __future__ import annotations

import os
import subprocess
import threading
from dataclasses import dataclass, field

import cv2
import numpy as np

THRESHOLD = float(os.environ.get("FACE_THRESHOLD", "0.40"))
DET_SIZE = int(os.environ.get("FACE_DET_SIZE", "1280"))
VIDEO_FPS = float(os.environ.get("FACE_VIDEO_FPS", "5"))
MAX_SIDE = 1920  # cadrele 4K se micșorează la 1920 înainte de detecție

_app = None
_lock = threading.Lock()


def engine():
    """Încarcă modelul o singură dată; pe GPU dacă există, altfel pe CPU."""
    global _app
    with _lock:
        if _app is None:
            from insightface.app import FaceAnalysis

            providers = ["CUDAExecutionProvider", "CPUExecutionProvider"]
            if os.environ.get("FACE_CPU") == "1":
                providers = ["CPUExecutionProvider"]
            app = FaceAnalysis(name="buffalo_l", providers=providers,
                               allowed_modules=["detection", "recognition"])
            app.prepare(ctx_id=0, det_size=(DET_SIZE, DET_SIZE))
            _app = app
    return _app


def _shrink(img: np.ndarray) -> tuple[np.ndarray, float]:
    h, w = img.shape[:2]
    s = min(1.0, MAX_SIDE / max(h, w))
    if s < 1.0:
        img = cv2.resize(img, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    return img, s


@dataclass
class Face:
    bbox: list[float]          # x1, y1, x2, y2 în pixelii imaginii originale
    score: float               # încrederea detecției
    emb: np.ndarray | None = field(default=None, repr=False)  # nu se salvează pe disc

    @property
    def size(self) -> float:
        return max(self.bbox[2] - self.bbox[0], self.bbox[3] - self.bbox[1])


def detect(img: np.ndarray, det_size: int | None = None) -> list[Face]:
    """Fețele din imagine. `det_size` mic (640) pentru selfie-uri, unde fața umple cadrul."""
    small, s = _shrink(img)
    out = []
    if det_size:
        from insightface.app.common import Face as IFace

        app = engine()
        bboxes, kpss = app.det_model.detect(small, input_size=(det_size, det_size), max_num=0)
        found = []
        for i in range(bboxes.shape[0]):
            f = IFace(bbox=bboxes[i, :4], kps=kpss[i] if kpss is not None else None, det_score=bboxes[i, 4])
            app.models["recognition"].get(small, f)
            found.append(f)
    else:
        found = engine().get(small)
    for f in found:
        box = [float(v) / s for v in f.bbox]
        emb = f.normed_embedding.astype(np.float32) if f.normed_embedding is not None else None
        out.append(Face(bbox=box, score=float(f.det_score), emb=emb))
    return out


def enroll_embedding(img: np.ndarray) -> tuple[np.ndarray | None, str]:
    """Selfie → o amprentă. Refuză dacă nu e exact o față clară."""
    # Detectorul e reglat pentru fețe mici din filmări (det_size 1280). Într-un selfie fața
    # umple cadrul și e ratată, deci aici detectăm la 640.
    faces = [f for f in detect(img, det_size=640) if f.score > 0.6]
    if not faces:
        return None, "no_face"
    faces.sort(key=lambda f: f.size, reverse=True)
    if len(faces) > 1 and faces[1].size > 0.6 * faces[0].size:
        return None, "many_faces"
    return faces[0].emb, "ok"


def best_match(emb: np.ndarray, people: dict[str, list[np.ndarray]]) -> tuple[str | None, float]:
    """Compară o față cu fiecare om înscris (cel mai bun unghi). Întoarce omul și scorul."""
    best_id, best = None, -1.0
    for pid, embs in people.items():
        if not embs:
            continue
        sim = float(np.max(np.stack(embs) @ emb))
        if sim > best:
            best_id, best = pid, sim
    return best_id, best


def video_frames(path: str, fps: float = VIDEO_FPS):
    """Dă (secunda, cadru BGR) la `fps` cadre pe secundă, decodat cu ffmpeg."""
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height:stream_side_data=rotation",
         "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip().splitlines()
    if not probe:
        return
    w, h = [int(x) for x in probe[0].split(",")[:2]]
    s = min(1.0, MAX_SIDE / max(w, h))
    ow, oh = int(w * s) // 2 * 2, int(h * s) // 2 * 2
    hw = ["-hwaccel", "cuda"] if os.environ.get("FFMPEG_CUDA") == "1" else []
    cmd = ["ffmpeg", "-v", "error", *hw, "-i", path,
           "-vf", f"fps={fps},scale={ow}:{oh}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = 0
    frame_bytes = None
    try:
        while True:
            # dimensiunea reală poate fi rotită (clipuri verticale de pe telefon)
            if frame_bytes is None:
                frame_bytes = ow * oh * 3
            buf = proc.stdout.read(frame_bytes)
            if len(buf) < frame_bytes:
                break
            frame = np.frombuffer(buf, np.uint8).reshape(oh, ow, 3)
            # filtrul fps din ffmpeg ia cadrul din mijlocul intervalului: cadrul n e la (n + 0.5) / fps,
            # nu la n / fps (măsurat pe filmul de nuntă: decalaj de 0,25 s la 2 cadre/s)
            yield (n + 0.5) / fps, frame, s
            n += 1
    finally:
        proc.stdout.close()
        proc.wait()


def scan_media(kind: str, path: str, people: dict[str, list[np.ndarray]]) -> dict:
    """Trece printr-o poză sau un clip.

    Întoarce:
      faces: numărul de fețe văzute (fără amprente),
      hits:  [{person, t, bbox, sim, size}] doar pentru oamenii înscriși,
      boxes: [{t, bbox}] dreptunghiurile tuturor fețelor (pentru blur / încadrare).
    Amprentele celor neînscriși nu ies din funcție.
    """
    hits, boxes, total = [], [], 0
    if kind == "photo":
        img = cv2.imread(path)
        if img is None:
            return {"faces": 0, "hits": [], "boxes": []}
        items = [(0.0, img, 1.0)]
    else:
        items = video_frames(path)
    for t, frame, s in items:
        for f in detect(frame):
            total += 1
            box = [v / s for v in f.bbox] if kind == "video" else f.bbox
            boxes.append({"t": round(t, 2), "bbox": [round(v, 1) for v in box]})
            if f.emb is None or not people:
                continue
            pid, sim = best_match(f.emb, people)
            if pid and sim >= THRESHOLD:
                hits.append({"person": pid, "t": round(t, 2), "bbox": [round(v, 1) for v in box],
                             "sim": round(sim, 3), "size": round(f.size / s if kind == "video" else f.size, 1)})
    return {"faces": total, "hits": hits, "boxes": boxes}
