"""Turn two approved photos into three-second clips using the server's Kling configuration."""

import argparse
import fcntl
import io
from pathlib import Path
import sys
import tempfile

from PIL import Image, ImageOps

SERVER = Path(__file__).resolve().parents[2] / "server"
sys.path.insert(0, str(SERVER))
import bridges

PROMPT = (
    "Animate this wedding photograph as a restrained three-second live photo. "
    "Keep the camera locked and preserve the original framing, faces, clothing, hands, objects and background. "
    "One person makes a gentle natural blink, turns their head a few degrees toward the person beside them and gives "
    "a small closed-mouth smile. Other people hold their pose. Keep all movement understated and continuous."
)


def prepare(source: Path) -> bytes:
    with Image.open(source) as original:
        photo = ImageOps.fit(ImageOps.exif_transpose(original).convert("RGB"), (1280, 720), Image.Resampling.LANCZOS)
        result = io.BytesIO()
        photo.save(result, "JPEG", quality=94)
        return result.getvalue()


def animate(photos: list[Path], folder: Path) -> None:
    prepared = [(f"photo-{number:02}", prepare(photo)) for number, photo in enumerate(photos, start=1)]
    folder.mkdir(parents=True, exist_ok=True)
    with (folder / ".animate.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        for name, image in prepared:
            still, clip = folder / f"{name}.jpg", folder / f"{name}.mp4"
            if (still.exists() and still.read_bytes() != image) or (clip.exists() and not still.exists()):
                raise ValueError(f"{name} already contains different material. Choose a new output directory.")
        pending = [(name, image) for name, image in prepared if not (folder / f"{name}.mp4").is_file()]
        if pending and not bridges.has_key("fal_kling3"):
            raise RuntimeError("FAL_KEY is unavailable. Use the existing server configuration.")
        for name, image in pending:
            still = folder / f"{name}.jpg"
            still.write_bytes(image)
            with tempfile.TemporaryDirectory(prefix="animate-", dir=folder) as temp:
                clip = Path(temp) / "clip.mp4"
                bridges._fal_video("fal-ai/kling-video/v3/pro/image-to-video", {
                    "start_image_url": bridges._data_uri(str(still)),
                    "prompt": PROMPT,
                    "duration": "3",
                    "generate_audio": False,
                    "negative_prompt": "identity change, speaking, hand movement, camera pan, zoom, cuts, new objects, text",
                }, str(clip))
                clip.rename(folder / f"{name}.mp4")
                print(f"Ready: {folder / f'{name}.mp4'}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("photos", type=Path, nargs=2)
    args = parser.parse_args()
    animate(args.photos, args.output)
