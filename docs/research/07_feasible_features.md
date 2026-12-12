# 07 — Feasible "magic" features (1–3h each) — research 12 Dec 2026

Stack assumed: Expo/RN app (dev build preferred) + FastAPI on Apple Silicon MacBook, ffmpeg, OpenCV YuNet+SFace (local), numpy/librosa.
Effort: S <1h, M 1–3h, L >3h. Wow: 1–5.

## 1. Multicam sync of the same drop (audio cross-correlation) — VERDICT: DO IT
- What: 2–3 phone clips of the same moment → align by audio → edit that cuts between angles on the beat ("3 phones, one drop").
- Libs: `audio-offset-finder` (BBC, Apache-2.0, MFCC cross-correlation, ~0.01 s accuracy, uses ffmpeg; `find_offset_between_files(a, b, trim=30)`) https://pypi.org/project/audio-offset-finder/ · https://github.com/bbc/audio-offset-finder. Alternative: 20 lines of numpy `scipy.signal.correlate` on onset envelope / 8 kHz mono (https://dev.to/hiisi13/find-an-audio-within-another-audio-in-10-lines-of-python-1866), or `syncstart` (https://github.com/rpuntaie/syncstart/).
- Pipeline: ffmpeg → mono 8–16 kHz wav → offset → trim with `-ss` → cut list alternating angles every N beats (librosa beat_track on the song) → ffmpeg concat/xfade.
- Effort: M (sync S, multicam edit M). Risks: clipped/distorted crowd audio (use onset envelope, not raw waveform; check correlation peak ratio as confidence; fall back to capture timestamps); different fps → normalise with `-r 30`. Pre-shoot 3-phone footage at the hackathon itself for the demo.
- Wow: 5. Nobody in "AI clip tool" land does this; it is the strongest differentiator and is non-personal (audio only).

## 2. Squad mode (group aftermovie) — VERDICT: DO IT (cheap given SFace already)
- What: 2–4 friends each opt in with a selfie → find clips where ≥2 of them co-occur → "squad cut"; "who you spent the night with" graph only among opted-in members of the squad (never strangers).
- Libs: existing YuNet+SFace embeddings (OpenCV, Apache-2.0); co-occurrence = set intersection per frame/clip; graph in app with react-native-svg or a simple force layout; server side networkx (BSD) optional.
- Effort: M. Risks: consent — store squad as explicit invite code; unknown faces never get identities/embeddings persisted; threshold tuning (SFace cosine ~0.363 default). Wow: 4 (social/viral hook, "tag your squad").

## 3. Song/track recognition on fan clips — VERDICT: DO IT via API, with fallback
- Live concert audio ≠ studio recording; Chromaprint/AcoustID is designed for exact recordings and fails on live crowd audio, and the AcoustID web service is non-commercial-free only (https://acoustid.org/webservice). Use a commercial ID API:
  - ACRCloud: 14-day trial, full API, no card; supports mic/noisy recognition https://acrcloud.com/music-recognition/ · docs https://docs.acrcloud.com/tutorials/recognize-music
  - AudD: first 300 requests free (per site), then $5/1000 https://audd.io/ · https://docs.audd.io/
- Better/faster demo route since the lineup is known: match against the label's own masters locally (the song the organiser provides) using the same cross-correlation as #1 → "this clip = 1:02 of Track X". Works offline, no API risk.
- Use: label clips with track/artist, power the label dashboard ("most-filmed moment of Song X"), choose the backing track automatically.
- Effort: S (API) / M (local matching). Risks: live versions misidentify; rate limits; declare APIs in submission. Send only 10 s audio snippets (no personal data). Wow: 4 (label dashboard gold).

## 4. Best-moment scoring + crowd-cheer / crowd-singing detection — VERDICT: DO IT (heuristic first)
- Visual: sharpness = variance of Laplacian (OpenCV, S); exposure; face size; smiles/eyes-open via YuNet landmarks is weak → skip or use MediaPipe Face Landmarker blendshapes (Apache-2.0) if time.
- Audio: RMS loudness peaks (librosa, ISC) + onset strength; YAMNet (Apache-2.0 code/model; AudioSet labels CC BY 4.0) has classes Cheering, Applause, Crowd, Singing, Choir https://github.com/tensorflow/models/tree/master/research/audioset/yamnet · TFLite/MediaPipe https://huggingface.co/litert-community/MediaPipe-AudioClassifier-YAMNet · ONNX https://huggingface.co/audiomagic/yamnet-onnx . PANNs CNN14 is more accurate but heavier (MIT code) https://github.com/qiuqiangkong/audioset_tagging_cnn.
- "Crowd singing" = YAMNet Singing/Choir score high while song recognition says a track is playing → "the moment everyone sang along" chapter.
- Effort: M (heuristics S; YAMNet +1h). Risks: tensorflow install on Apple Silicon — prefer onnxruntime + ONNX YAMNet. Wow: 3–4 (makes edits obviously "smart").

## 5. Wrapped-style share card + share to Stories — VERDICT: DO IT
- Card: render server-side with Pillow (HPND) or in-app with `react-native-view-shot` (MIT) capturing a styled View; animated version = ffmpeg drawtext over a 9:16 loop.
- Share: `expo-sharing` (works in Expo Go, generic sheet). Direct to Instagram Stories needs `react-native-share` + Facebook App ID (mandatory since 2023) + dev build https://react-native-share.github.io/react-native-share/docs/share-single · Meta docs https://developers.facebook.com/docs/instagram-platform/sharing-to-stories . Video background via share has open Android issues (https://github.com/react-native-share/react-native-share/issues/1243) → for demo share the image sticker or use generic share sheet with the mp4. TikTok needs its Share Kit SDK + app review → skip, use share sheet.
- Stats: "you were in 14 clips from 9 phones", "peak 104 dB at 23:41 during Song X", "your night in 3 words".
- Effort: S–M. Label "AI-generated" on card. Wow: 4 (judges get Spotify Wrapped instantly).

## 6. LLM captions / chapter titles / "your night in 3 words" — VERDICT: DO IT (S)
- Input only non-personal metadata: lineup slot, track title, timestamps, dB peaks, cheer scores, GPS zone name. No faces/images/names to the LLM. Any paid LLM API with JSON output; declare it. Optional TTS narration (declare; avoid voice cloning = deepfake risk).
- Effort: S. Risks: latency (pre-generate), hallucinated facts (constrain to given fields). Burn captions into video with ffmpeg `drawtext`/`subtitles` + visible "AI-generated" label. Wow: 3.

## 7. Live crowd-energy wall (big screen) + venue heatmap — VERDICT: DO IT if 1 person free
- Phones stream {dB, accel magnitude, coarse zone} every 1–2 s over WebSocket (FastAPI native websockets) → big-screen web page with live meter + heatmap (Leaflet + leaflet.heat, BSD/MIT, or a static venue SVG grid).
- Expo: `expo-audio` recorder with `isMeteringEnabled` → `metering` in recorder state (dBFS-like, −160..0; calibrate to "pseudo-dB" by offset, don't claim SPL) https://docs.expo.dev/versions/latest/sdk/audio/ ; `expo-sensors` Accelerometer (Expo Go ok); `expo-location` (indoor GPS poor → use manual zone pick or fake grid for demo).
- Background: recording in background needs dev build + `enableBackgroundRecording` config plugin (Android shows foreground-service notification) — for demo keep app foregrounded.
- Effort: M. Risks: venue Wi-Fi; mic permission UX; iOS mic metering with other audio sessions. Wow: 5 live on stage ("raise your phones, jump!").

## 8. Photo → subtle motion ("live photo") + beat-synced effects — VERDICT: DO IT (S)
- ffmpeg `zoompan` Ken Burns (upscale first, e.g. `scale=8000:-1,zoompan=z='min(zoom+0.0015,1.3)':d=90:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920` to avoid jitter); beat flash/punch-zoom: librosa beat times → ffmpeg `eq=brightness` / `scale` with `enable='between(t,b,b+0.08)'` or pre-split segments; `xfade` transitions on beats.
- Effort: S each. Risks: zoompan jitter if not upscaled; long filtergraphs slow → render per-segment then concat. Wow: 3 (polish, makes photos usable in aftermovie).

## 9. Map of the night / GPS from media — VERDICT: partial
- `expo-media-library` asset info: iOS returns location; Android needs `ACCESS_MEDIA_LOCATION` (`isAccessMediaLocationEnabled` in config plugin, default false) https://docs.expo.dev/versions/latest/sdk/media-library/ . expo-image-picker may strip EXIF/GPS (iOS "Location" toggle in share sheet, Android redaction) → upload originals via media-library URIs or record location at capture time in-app. Server: `exiftool`/`ffprobe` for video `com.apple.quicktime.location.ISO6709`.
- Effort: M. Risk: indoor venue → GPS useless; fine for "festival grounds" demo. Wow: 2–3.

## 10. Others considered
- Crowd time-lapse: ffmpeg `setpts=0.05*PTS` + `tmix`/`minterpolate` over all uploads sorted by timestamp → 10 s "the night in fast-forward". S, wow 3. Non-personal if faces blurred (YuNet boxes + `boxblur` for non-opted-in faces — also a strong privacy story: "strangers auto-blurred", M, wow 4).
- On-device AR filters (Snap Camera Kit / VisionCamera frame processors): L, native setup, skip.
- Generative video (photo-to-video models): risks deepfake rules and cost/latency; skip.
- Barometer "jump detection" (expo-sensors Barometer): iOS/Android support patchy, accelerometer is enough.
- Expo Go vs dev build: Expo Go fine for camera/sensors/audio metering/location/expo-sharing; dev build needed for react-native-share IG Stories, background recording, ACCESS_MEDIA_LOCATION config.

## Ranked top 8 for today
1. Multicam sync of the same drop (M, wow 5)
2. Live crowd-energy wall over WebSocket (M, wow 5)
3. Squad mode with opt-in friends (M, wow 4)
4. Track recognition: local match vs label masters + ACRCloud/AudD fallback (S–M, wow 4)
5. Wrapped share card + share sheet (S–M, wow 4)
6. Best-moment scoring: sharpness + loudness + YAMNet cheer/sing-along (M, wow 3–4)
7. Auto-blur non-opted-in strangers (M, wow 4 for jury/legal)
8. Beat FX + zoompan live photos + LLM captions with AI label (S each, wow 3)
