"""Edit one short shot with Aleph, with a Kling fallback for exhausted Runway credits."""

import argparse
import base64
import fcntl
import hashlib
import json
import os
from pathlib import Path
import time
from urllib.parse import urlparse

import requests

API = "https://api.dev.runwayml.com/v1"
FAL_EDIT = "https://queue.fal.run/fal-ai/kling-video/o3/standard/video-to-video/edit"


def fal_queue_url(url: str) -> str:
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.netloc != "queue.fal.run":
        raise ValueError("Unexpected fal queue URL.")
    return url


def no_runway_credits(response: requests.Response) -> bool:
    if response.status_code == 402:
        return True
    if response.status_code != 400:
        return False
    return "not have enough credits" in response.text.lower()


def submit(session: requests.Session, video: str, prompt: str) -> dict:
    response = session.post(f"{API}/video_to_video", json={
        "model": "aleph2", "videoUri": video, "promptText": prompt,
    }, timeout=60)
    fal_key = os.getenv("FAL_KEY")
    if no_runway_credits(response) and fal_key:
        fallback = requests.post(
            FAL_EDIT,
            headers={"Authorization": f"Key {fal_key}"},
            json={"video_url": video, "prompt": f"edit @Video1. {prompt}", "keep_audio": False},
            timeout=60,
        )
        fallback.raise_for_status()
        ticket = fallback.json()
        return {"provider": "fal", "status_url": ticket["status_url"], "response_url": ticket["response_url"]}
    response.raise_for_status()
    return {"provider": "runway", "id": response.json()["id"]}


def wait_for_asset(session: requests.Session, job: dict) -> str:
    deadline = time.monotonic() + 720
    fal_job = job.get("provider") == "fal"
    if fal_job:
        fal_key = os.environ.get("FAL_KEY")
        if not fal_key:
            raise ValueError("FAL_KEY is unavailable for the pending Kling job.")
        headers = {"Authorization": f"Key {fal_key}"}
    while time.monotonic() < deadline:
        if fal_job:
            response = requests.get(fal_queue_url(job["status_url"]), headers=headers, timeout=30)
        else:
            response = session.get(f"{API}/tasks/{job['id']}", timeout=30)
        response.raise_for_status()
        task = response.json()
        state = task["status"]
        if fal_job and state == "COMPLETED":
            result = requests.get(fal_queue_url(job["response_url"]), headers=headers, timeout=30)
            result.raise_for_status()
            return result.json()["video"]["url"]
        if not fal_job and state == "SUCCEEDED":
            return task["output"][0]
        if state in {"FAILED", "CANCELED", "CANCELLED"}:
            raise RuntimeError(f"VFX job {state}: {task.get('failureCode', 'unknown')}")
        time.sleep(6)
    raise TimeoutError("The provider is still rendering. Run the same command again to resume the existing job.")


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
            job = {**submit(session, video_uri, prompt), "fingerprint": fingerprint}
            job_file.write_text(json.dumps(job))

        asset_url = wait_for_asset(session, job)
        part = output.with_suffix(output.suffix + ".part")
        # Provider credentials stay off asset download URLs.
        with requests.get(asset_url, stream=True, timeout=90) as asset, part.open("wb") as file:
            asset.raise_for_status()
            for chunk in asset.iter_content(64 * 1024):
                file.write(chunk)
        part.rename(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("prompt", type=Path, help="text file describing the effect")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    edit(args.source, args.prompt.read_text(encoding="utf-8"), args.output)
