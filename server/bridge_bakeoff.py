"""Bake-off pentru punțile AI dintre două momente reale (mod „magic”, opțional).

Ia 3 perechi de tăieturi din filmul de nuntă (momente cu Alex, membru al echipei care a consimțit),
extrage ultimul cadru din A și primul cadru din B, rulează TOȚI furnizorii configurați în paralel
și face un video-grilă de comparație + summary.json / summary.md.

    set -a; . /workspace/admin.env; set +a; python bridge_bakeoff.py          # rulare completă
    python bridge_bakeoff.py --dry                                            # doar cadrele
    python bridge_bakeoff.py --providers fal_kling3,fal_veo31 --seconds 4

Furnizorii fără cheie sunt săriți (mesaj clar). Fără nicio cheie → doar extrage cadrele.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import bridges

HERE = Path(__file__).resolve().parent
FILM = HERE / "data" / "raw_film1.mp4"
OUT = HERE / "data" / "bakeoff"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
TILE_W, TILE_H, COLS = 640, 360, 3

# (nume, t ultimul cadru din A, t primul cadru din B, prompt) — secunde în film
PAIRS = [
    ("p1", 91.5, 271.0,
     "smooth handheld camera whip pan transition at a wedding, motion blur, natural motion, cinematic"),
    ("p2", 272.5, 1136.0,
     "camera glides through a burst of golden confetti at a wedding party, seamless transition, cinematic"),
    ("p3", 1139.0, 84.5,
     "fast dolly push-in through soft warm light flare, dreamy wedding transition, natural motion, cinematic"),
]


def _run(cmd: list[str]):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"ffmpeg a eșuat: {' '.join(cmd[:8])}…\n{r.stderr[-1200:]}")


def extract_frame(t: float, out: Path):
    # -ss după -i = seek exact pe cadru
    if out.exists():
        return
    _run(["ffmpeg", "-y", "-v", "error", "-ss", f"{max(0, t - 2):.3f}", "-i", str(FILM),
          "-ss", f"{min(t, 2):.3f}", "-frames:v", "1", "-vf", "scale=1280:-2", str(out)])


def duration(p: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def _esc(s: str) -> str:
    return s.replace(":", "\\:").replace("'", "")


def grid_for_pair(pair: str, results: list[dict], frames: dict) -> Path | None:
    """Un rând de tile-uri: [A last] [B first] + câte un tile per furnizor, cu drawtext."""
    tiles: list[tuple[str, Path, bool]] = [(f"{pair} A last frame (real)", frames[pair][0], False),
                                           (f"{pair} B first frame (real)", frames[pair][1], False)]
    for r in results:
        if r["pair"] == pair and r["ok"]:
            tiles.append((f"{r['provider']}  AI  {r['latency_s']:.0f}s ~${r['cost_usd']:.2f}", Path(r["file"]), True))
    if len(tiles) <= 2:
        return None
    dur = max(duration(p) for _, p, vid in tiles if vid) or 4
    inputs, filters = [], []
    for i, (label, p, vid) in enumerate(tiles):
        if vid:
            inputs += ["-i", str(p)]
        else:
            inputs += ["-loop", "1", "-t", f"{dur:.2f}", "-i", str(p)]
        filters.append(
            f"[{i}:v]scale={TILE_W}:{TILE_H}:force_original_aspect_ratio=decrease,"
            f"pad={TILE_W}:{TILE_H}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=25,"
            f"tpad=stop_mode=clone:stop_duration={dur:.2f},trim=duration={dur:.2f},"
            f"drawtext=fontfile={FONT}:text='{_esc(label)}':x=10:y=10:fontsize=20:fontcolor=white:"
            f"box=1:boxcolor=black@0.6:boxborderw=6[t{i}]")
    n = len(tiles)
    while n % COLS:  # completăm grila cu negru
        inputs += ["-f", "lavfi", "-t", f"{dur:.2f}", "-i", f"color=c=black:s={TILE_W}x{TILE_H}:r=25"]
        filters.append(f"[{n}:v]setsar=1[t{n}]")
        n += 1
    layout = "|".join(f"{(i % COLS) * TILE_W}_{(i // COLS) * TILE_H}" for i in range(n))
    filters.append("".join(f"[t{i}]" for i in range(n)) + f"xstack=inputs={n}:layout={layout}[v]")
    out = OUT / f"grid_{pair}.mp4"
    _run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(filters), "-map", "[v]",
          "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", str(out)])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry", action="store_true", help="doar extrage cadrele")
    ap.add_argument("--providers", default=",".join(bridges.PROVIDERS))
    ap.add_argument("--seconds", type=float, default=4)
    ap.add_argument("--workers", type=int, default=12)
    a = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)

    frames = {}
    for name, ta, tb, _ in PAIRS:
        fa, fb = OUT / f"{name}_A_last.png", OUT / f"{name}_B_first.png"
        extract_frame(ta, fa)
        extract_frame(tb, fb)
        frames[name] = (fa, fb)
        print(f"[cadre] {name}: {fa.name} (t={ta}) → {fb.name} (t={tb})")

    wanted = [p.strip() for p in a.providers.split(",") if p.strip()]
    active = []
    for p in wanted:
        if p not in bridges.PROVIDERS:
            print(f"[skip] {p}: furnizor necunoscut")
        elif not bridges.has_key(p):
            print(f"[skip] {p}: lipsește {bridges.PROVIDERS[p][1]}")
        else:
            active.append(p)
    if a.dry or not active:
        print("[dry] nicio generare (mod --dry sau nicio cheie). Cadrele sunt gata în", OUT)
        (OUT / "summary.json").write_text(json.dumps(
            {"dry": True, "pairs": [{"pair": n, "t_a": ta, "t_b": tb, "prompt": pr} for n, ta, tb, pr in PAIRS],
             "skipped": [p for p in wanted if p not in active]}, indent=2))
        return

    def job(provider, pair, prompt):
        fa, fb = frames[pair]
        out = OUT / f"{provider}_{pair}.mp4"
        t0 = time.time()
        try:
            bridges.make_bridge(str(fa), str(fb), prompt, a.seconds, provider, str(out))
            d = duration(out)
            return {"provider": provider, "pair": pair, "ok": True, "file": str(out),
                    "latency_s": time.time() - t0, "duration_s": d,
                    "cost_usd": round(d * bridges.PROVIDERS[provider][2], 3)}
        except Exception as e:  # noqa: BLE001 — vrem toate erorile în raport
            return {"provider": provider, "pair": pair, "ok": False, "error": str(e)[:600],
                    "latency_s": time.time() - t0, "cost_usd": 0}

    results = []
    with ThreadPoolExecutor(max_workers=a.workers) as ex:
        futs = [ex.submit(job, p, n, pr) for p in active for n, _, _, pr in PAIRS]
        for f in as_completed(futs):
            r = f.result()
            results.append(r)
            print(f"[{'ok' if r['ok'] else 'FAIL'}] {r['provider']}/{r['pair']} {r['latency_s']:.0f}s "
                  + (f"~${r['cost_usd']}" if r["ok"] else r["error"][:200]), flush=True)

    grids = [g for n, *_ in PAIRS if (g := grid_for_pair(n, results, frames))]
    contact = None
    if grids:
        lst = OUT / "grids.txt"
        lst.write_text("".join(f"file '{g}'\n" for g in grids))
        contact = OUT / "comparison.mp4"
        _run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(contact)])

    by_p = {}
    for r in results:
        s = by_p.setdefault(r["provider"], {"ok": 0, "fail": 0, "lat": [], "cost": 0.0, "errors": []})
        s["ok" if r["ok"] else "fail"] += 1
        s["cost"] += r["cost_usd"]
        if r["ok"]:
            s["lat"].append(r["latency_s"])
        else:
            s["errors"].append(f"{r['pair']}: {r['error'][:200]}")
    summary = {"seconds": a.seconds, "pairs": PAIRS, "results": results, "comparison": str(contact),
               "skipped": [p for p in wanted if p not in active]}
    (OUT / "summary.json").write_text(json.dumps(summary, indent=2, default=str))
    md = ["| provider | ok | fail | avg latency s | est. cost $ |", "|---|---|---|---|---|"]
    for p, s in by_p.items():
        avg = sum(s["lat"]) / len(s["lat"]) if s["lat"] else 0
        md.append(f"| {p} | {s['ok']} | {s['fail']} | {avg:.0f} | {s['cost']:.2f} |")
    for p, s in by_p.items():
        for e in s["errors"]:
            md.append(f"\n- {p} {e}")
    md.append(f"\nComparison video: {contact}")
    (OUT / "summary.md").write_text("\n".join(md) + "\n")
    print("\n".join(md))


if __name__ == "__main__":
    main()
