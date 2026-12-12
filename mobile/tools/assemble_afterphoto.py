"""Assemble the original and processed assets into an input/output aftermovie demo."""

import argparse
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import subprocess
import tempfile
from PIL import Image, ImageDraw, ImageFont

FPS = 30
TRANSITION = 0.2


def title_font():
    candidates = (
        Path("/System/Library/Fonts/Supplemental/Arial Bold.ttf"),
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
    )
    for font in candidates:
        if font.is_file():
            return ImageFont.truetype(str(font), 29)
    return ImageFont.load_default(size=29)


def label(path, words):
    canvas = Image.new('RGBA', (1920, 1080))
    draw = ImageDraw.Draw(canvas)
    font = title_font()
    x, y = 55, 981
    w = round(draw.textlength(words, font=font)) + 53
    draw.rounded_rectangle((x, y, x + w, y + 52), radius=10, fill=(8, 10, 16, 218))
    draw.rounded_rectangle((x + 12, y + 13, x + 17, y + 39), radius=2, fill=(176, 191, 255, 255))
    draw.text((x + 29, y + 26), words, font=font, anchor='lm', fill='white')
    canvas.save(path)


def duration(path):
    info = subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
        'stream=duration', '-of', 'csv=p=0', str(path),
    ], text=True).strip()
    return float(info)


def encode_segment(source, out, seconds, *, still=False, seek=None, retime=False, words=None, closing=False):
    filters = []
    if retime:
        filters.append(f'setpts=(PTS-STARTPTS)*{seconds/duration(source):.9f}')
    filters.extend([
        f'fps={FPS}', 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos',
        'crop=1920:1080', 'setsar=1', 'format=yuv420p',
    ])
    if still:
        filters.insert(3, 'scale=in_range=full:out_range=tv')
    if closing:
        filters += [f'fade=t=out:st={seconds-.27:.3f}:d=0.27', 'format=yuv420p']
    filters.extend([f'tpad=stop_mode=clone:stop_duration={seconds}', f'trim=end_frame={round(seconds * FPS)}', 'setpts=PTS-STARTPTS'])
    cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-threads', '1']
    if still:
        cmd += ['-loop', '1', '-framerate', '30']
    if seek is not None:
        cmd += ['-ss', str(seek)]
    cmd += ['-i', str(source)]
    graph = '[0:v]' + ','.join(filters)
    if words:
        png = out.with_suffix('.png')
        label(png, words)
        cmd += ['-i', str(png)]
        visibility = ":enable='lt(t,1.3)'" if retime else ''
        graph += f"[main];[main][1:v]overlay=eof_action=repeat{visibility},format=yuv420p"
    graph += '[v]'
    subprocess.run(cmd + [
        '-filter_complex_threads', '1', '-filter_complex', graph, '-map', '[v]', '-an', '-frames:v', str(round(seconds * FPS)),
        '-c:v', 'libx264', '-threads', '2', '-preset', 'fast', '-crf', '17', '-pix_fmt', 'yuv420p',
        '-color_range', 'tv', str(out),
    ], check=True)


def build(args):
    dest = args.output
    if dest.exists():
        raise SystemExit(f"Output already exists: {dest}")
    if args.bpm <= 0 or args.music_start < 0 or args.vfx_start < 0:
        raise SystemExit("BPM must be positive, and start times must be non-negative.")

    boundaries = [round(beat * 60 / args.bpm * FPS) for beat in (0, 8, 12, 16, 24, 58, 66)]
    lengths = [(end - start) / FPS for start, end in zip(boundaries, boundaries[1:])]
    total = boundaries[-1] / FPS
    if min(lengths) <= TRANSITION or args.vfx_start + lengths[4] > duration(args.vfx) + 1/FPS:
        raise SystemExit("The beat grid requires a longer VFX montage or a different start time.")
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".photo-demo-render-", dir=dest.parent) as tmp:
        scratch = Path(tmp)
        tasks = [
            (args.original, '01-input-video', lengths[0], {'words': 'MATERIAL ORIGINAL  /  VIDEO'}),
            (args.photos / 'photo-02.jpg', '02-input-photo', lengths[1], {'still': True, 'words': 'MATERIAL ORIGINAL  /  PORTRET'}),
            (args.photos / 'photo-01.jpg', '03-input-photo', lengths[2], {'still': True, 'words': 'MATERIAL ORIGINAL  /  FOTOGRAFIE'}),
            (args.photos / 'photo-01.mp4', '04-photo-motion', lengths[3], {'retime': True, 'words': 'REZULTAT  /  FOTO ANIMATĂ + VFX'}),
            (args.vfx, '05-live-vfx', lengths[4], {'seek': args.vfx_start}),
            (args.photos / 'photo-02.mp4', '06-photo-motion', lengths[5], {'retime': True, 'closing': True}),
        ]
        def segment(task):
            source, name, sec, options = task
            video = scratch / f'{name}.mp4'
            encode_segment(source, video, sec, **options)
            return video
        with ThreadPoolExecutor(max_workers=3) as pool:
            parts = list(pool.map(segment, tasks))
        split_filter = (
            '[0:v]settb=1/30,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=0.1[a];'
            '[1:v]settb=1/30,setpts=PTS-STARTPTS,tpad=start_mode=clone:start_duration=0.1:stop_mode=clone:stop_duration=0.1[b];'
            '[2:v]settb=1/30,setpts=PTS-STARTPTS,tpad=start_mode=clone:start_duration=0.1[c];'
            f'[a][b]xfade=transition=smoothleft:duration={TRANSITION}:offset={lengths[3] - 0.1:.6f}[ab];'
            f'[ab][c]xfade=transition=fadewhite:duration={TRANSITION}:offset={sum(lengths[3:5]) - 0.1:.6f},format=yuv420p[v]'
        )
        output = scratch / '07-master-cut.mp4'
        command = ['ffmpeg', '-nostdin', '-v', 'error']
        for p in parts[3:]:
            command += ['-i', str(p)]
        subprocess.run(command + [
            '-filter_complex_threads', '2', '-filter_complex', split_filter, '-map', '[v]', '-an', '-frames:v', str(boundaries[-1] - boundaries[3]),
            '-c:v', 'libx264', '-threads', '4', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p',
            '-color_range', 'tv', str(output),
        ], check=True)
        order = scratch / 'order.txt'
        order.write_text(''.join(f"file '{p.name}'\n" for p in [*parts[:3], output]))
        generated = scratch / 'demo.mp4'
        subprocess.run([
            'ffmpeg', '-nostdin', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(order),
            '-ss', str(args.music_start), '-i', str(args.music), '-map', '0:v:0', '-map', '1:a:0',
            '-vf', 'format=yuv420p', '-c:v', 'libx264', '-threads', '4', '-preset', 'fast', '-crf', '16',
            '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709', '-color_range', 'tv',
            '-c:a', 'aac', '-b:a', '256k',
            '-af', f'volume=-2dB,afade=t=in:d=0.17,afade=t=out:st={max(0, total - 0.75):.6f}:d=0.75', '-t', str(total),
            '-movflags', '+faststart', str(generated),
        ], check=True)
        subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_type,width,height,pix_fmt,nb_frames,duration','-of','compact',str(generated)],check=True)
        subprocess.run(['mv', '-n', str(generated), str(dest)], check=True)
        if generated.exists():
            raise SystemExit(f'Output already exists: {dest}')
    print(dest)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path, required=True, help="directory produced by animate_afterphoto.py")
    parser.add_argument("--original", type=Path, required=True, help="short original video for the input section")
    parser.add_argument("--vfx", type=Path, required=True, help="existing montage with the processed footage")
    parser.add_argument("--music", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--bpm", type=float, required=True)
    parser.add_argument("--music-start", type=float, default=0, help="time in the song of the first beat")
    parser.add_argument("--vfx-start", type=float, default=0, help="start time of the portion to keep from --vfx")
    build(parser.parse_args())
