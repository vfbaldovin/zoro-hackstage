"""Run an Aleph effect on one short shot and save the rendered clip."""

import argparse
import base64
import fcntl
import hashlib
import json
import os
from pathlib import Path
import time

import requests

API = "https://api.dev.runwayml.com/v1"


def edit(source: Path, prompt: str, output: Path) -> None:
    key = os.getenv("RUNWAYML_API_SECRET") or os.getenv("RUNWAY_API_KEY")
    if not key:
        raise ValueError("Runway API key is unavailable. Use the existing server configuration.")
    if source.stat().st_size > 3_500_000:
        raise ValueError("Trim or compress the MP4 so it fits in Runway's 5 MB encoded input limit.")
    if not 0 < len(prompt.strip()) <= 1000:
        raise ValueError("The edit prompt must contain 1–1000 characters.")

    shot = source.read_bytes()
    fingerprint = hashlib.sha256(shot).hexdigest() + ":" + hashlib.sha256(prompt.encode()).hexdigest()
    output.parent.mkdir(parents=True, exist_ok=True)
    job_file = output.with_suffix(output.suffix + ".runway.json")
    with output.with_suffix(output.suffix + ".lock").open("a") as lock, requests.Session() as session:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if output.exists():
            raise FileExistsError(output)
        session.headers.update({"Authorization": f"Bearer {key}", "X-Runway-Version": "2024-11-06"})

        if job_file.exists():
            job = json.loads(job_file.read_text())
            if job["fingerprint"] != fingerprint:
                raise ValueError("This output has a different pending Runway job. Choose a new output file.")
        else:
            video_uri = "data:video/mp4;base64," + base64.b64encode(shot).decode("ascii")
            response = session.post(f"{API}/video_to_video", json={
                "model": "aleph2", "videoUri": video_uri, "promptText": prompt,
            }, timeout=60)
            response.raise_for_status()
            job = {"id": response.json()["id"], "fingerprint": fingerprint}
            job_file.write_text(json.dumps(job))

        deadline = time.monotonic() + 720
        while time.monotonic() < deadline:
            response = session.get(f"{API}/tasks/{job['id']}", timeout=30)
            response.raise_for_status()
            task = response.json()
            if task["status"] == "SUCCEEDED":
                part = output.with_suffix(output.suffix + ".part")
                # Use a separate request so the Runway credentials stay off asset download URLs.
                with requests.get(task["output"][0], stream=True, timeout=90) as asset, part.open("wb") as file:
                    asset.raise_for_status()
                    for chunk in asset.iter_content(64 * 1024):
                        file.write(chunk)
                part.rename(output)
                return
            if task["status"] in {"FAILED", "CANCELED", "CANCELLED"}:
                raise RuntimeError(f"Runway job {task['status']}: {task.get('failureCode', 'unknown')}")
            time.sleep(6)
        raise TimeoutError("Runway is still rendering. Run the same command again to resume the existing job.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("prompt", type=Path, help="text file describing the effect")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    edit(args.source, args.prompt.read_text(encoding="utf-8"), args.output)
