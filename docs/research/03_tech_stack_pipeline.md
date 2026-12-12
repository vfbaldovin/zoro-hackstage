# Tech stack and pipeline: "find yourself in the crowd" → beat-synced 9:16 clip, local on Apple Silicon

Research date: 7 Dec 2026. Conventions used below:
- **[VERIFIED-LOCAL]** = measured/inspected on the team's own MacBook during this research (Apple M1 Pro, 8P+2E cores, 16 GB, macOS 27.0, ffmpeg 7.1). No source URL exists for these; they are first-hand.
- **[UNVERIFIED]** = from the researcher's memory or an estimate, not confirmed by a fetched source. Treat as a hypothesis to test on prep day.
- **[NC]** = non-commercial licence flag.
- Licences marked "GitHub API" were read from `https://api.github.com/repos/<repo>/license` on 7 Dec 2026; the repo URL is given as the source.

TL;DR stack (details and caveats per section):

| Layer | Primary | Fallback | Licence note |
|---|---|---|---|
| Face detect | SCRFD-10G (InsightFace `buffalo_l` pack) | OpenCV YuNet (`face_detection_yunet_2026may.onnx`) | SCRFD weights **[NC]**; YuNet MIT |
| Face embed | ArcFace R50 `w600k_r50` (buffalo_l) | AuraFace-v1 (Apache-2.0) / OpenCV SFace (Apache-2.0) | buffalo_l **[NC]**; AuraFace is the licence-clean swap |
| Runtime | `onnxruntime` 1.32 (CoreML EP bundled in macOS wheel), benchmark CPU vs CoreML | CPU EP only | MIT |
| Decode / sampling | `ffmpeg` CLI pipe → numpy (2 fps, 1280 px wide) | PyAV 19 | ffmpeg LGPL/GPL build, PyAV BSD-3 |
| Shots | PySceneDetect 0.7.4 or ffmpeg `scdet` | fixed 3 s windows | BSD-3 |
| Index | in-RAM numpy matrix + brute-force dot product | sqlite-vec / FAISS (not needed) | — |
| Reframe | ffmpeg `sendcmd` → `crop` (fixed w/h, per-frame x/y) → `scale=1080:1920` | static centred crop per shot | — |
| Beats | `beat_this` (MIT, beats + downbeats), computed once per song | `librosa.beat.beat_track`; or a hand-typed cue list | MIT / ISC |
| Render | one ffmpeg `filter_complex` (trim+concat, overlay PNG, song audio) | — | — |
| Web | FastAPI + 1–2 render workers + polling; `<input type=file capture="user">` | getUserMedia | — |
| Exposure | Named Cloudflare Tunnel (needs domain on Cloudflare) | quick tunnel / local Wi-Fi | cloudflared Apache-2.0 |

---

## 1. Face detection + recognition models (local, macOS arm64)

### Takeaway
The most accurate, least painful option is InsightFace `buffalo_l` (SCRFD-10G detector + ArcFace R50 recogniser) through onnxruntime, but **its weights are non-commercial-research-only**; the licence-clean equivalent is YuNet (MIT) + AuraFace-v1 (Apache-2.0), which loads through the same InsightFace/uniface API. Code against a 2-function interface (`detect(img) -> boxes+5 landmarks`, `embed(img, landmarks) -> vector`) and pick the pair after a 30-minute A/B on real crowd footage on prep day. No published M-series latency numbers exist for these models; they must be measured.

### Cited Findings

**InsightFace (buffalo_l)**
- Code is MIT; "training data … and the models trained with these data are available for non-commercial research purposes only"; auto-downloaded models follow the same policy. Commercial licence for the open recognition packs (e.g. buffalo_l) via recognition-oss-pack@insightface.ai (2025-11-24 update). **[NC]** — [InsightFace README](https://github.com/deepinsight/insightface)
- buffalo_l = SCRFD-10GF detector + ResNet50@WebFace600K recogniser + 2d106/3d68 landmarks + gender/age, 326 MB; `buffalo_sc` uses the SCRFD-500MF detector at 640×640 (fastest). — [mixpeek model card mirror](https://mixpeek.com/models/insightface-buffalo-l.md), [buffalo_sc](https://mixpeek.com/models/insightface-buffalo-sc.md) (aggregator, consistent with InsightFace's own model zoo as I remember it)
- Immich re-hosts the same ONNX files (`detection/`, `recognition/`) with licence tag "insightface" — a no-compile way to fetch just the two ONNX files. — [immich-app/buffalo_l](https://huggingface.co/immich-app/buffalo_l)
- `insightface` on PyPI is at 2.1 (released 2026-10-03), requires Python ≥ 3.10, **no prebuilt macOS arm64 wheel is listed** (source build → needs Xcode CLT / Cython compile). — [PyPI JSON](https://pypi.org/pypi/insightface/json)
- Accuracy as re-measured by uniface: SCRFD-10G_KPS WIDER FACE 95.40 / 94.01 / 82.80 (easy/med/hard), SCRFD-500M_KPS 90.97 / 88.44 / 69.49; ArcFace R50 (WebFace600K) LFW 99.83, CFP-FP 99.33, AgeDB-30 98.23, IJB-C 97.25; ArcFace MobileNet (buffalo_s/sc recogniser) LFW 99.70, IJB-C 95.02. — [uniface model zoo](https://yakhyo.github.io/uniface/models/)

**AuraFace-v1 (fal)**
- Licence tag apache-2.0; ResNet100 with ArcFace loss; trained on a commercial dataset; LFW 99.65, CFP-FP 95.19, AgeDB 96.10, CALFW 94.70, CPLFW 90.93. Loads with `FaceAnalysis(name="auraface", root=".")` after `snapshot_download("fal/AuraFace-v1", local_dir="models/auraface")`. The model card's snippet has a bug (`cv2.imread(...).convert("RGB")` fails — just pass the BGR array from `cv2.imread`). Card warns accuracy may vary by ethnicity. — [fal/AuraFace-v1](https://huggingface.co/fal/AuraFace-v1)
- Size 249 MB (R100) — roughly 1.5× the compute of the 166 MB ArcFace R50, and visibly weaker on pose-heavy sets (CFP-FP 95.2 vs 99.3; CPLFW 90.9). — [uniface model zoo](https://yakhyo.github.io/uniface/models/)
- A CoreML fp16 conversion of AuraFace-v1 exists on HF (third-party, untested). — [TechnoThinker/visuals-models-open](https://huggingface.co/TechnoThinker/visuals-models-open)

**OpenCV Zoo: YuNet + SFace**
- YuNet: MIT; detects faces "between around 10x10 to 300x300" px; WIDER FACE val 0.834/0.824/0.708 (intro) or 0.8844/0.8656/0.7503 (eval table — page gives both without explanation); current default file `face_detection_yunet_2026may.onnx` has dynamic input shape; older `2023mar` is fixed-shape. — [opencv_zoo YuNet](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet)
- SFace: Apache-2.0; MobileFaceNet backbone trained with SFace loss; accuracy 0.9940 (dataset not named on the page); needs 5-landmark alignment (YuNet provides it). — [opencv_zoo SFace](https://github.com/opencv/opencv_zoo/tree/main/models/face_recognition_sface)
- `opencv-python` 5.1.0.95 (2026-11-17) ships macOS arm64 wheels; Apache-2.0. — [PyPI JSON](https://pypi.org/pypi/opencv-python/json)

**uniface (one-pip wrapper worth knowing)**
- MIT library (v4.4.1, 2026-12-06, Python ≥ 3.11), `pip install "uniface[cpu]"` for CPU/Apple Silicon; bundles detectors RetinaFace/SCRFD/CenterFace/YOLOv5-Face/YOLOv8-Face/BlazeFace and recognisers AdaFace/ArcFace/AuraFace/EdgeFace/HyperFace/MobileFace/SphereFace, plus BYTETracker, head pose, AffectNet emotion, eDifFIQA quality, FAISS store. Weights download on first use; "some pretrained weights are not" MIT. Does not mention CoreML; no M-series benchmarks. — [yakhyo/uniface](https://github.com/yakhyo/uniface), [PyPI](https://pypi.org/pypi/uniface/json)
- Only AuraFace (Apache-2.0) and HyperFace (MIT, synthetic-data, LFW 98.27 — weak) have a stated weight licence in its zoo. — [uniface model zoo](https://yakhyo.github.io/uniface/models/)

**Other candidates (licences)**
- EdgeFace: repo licence not machine-detected ("NOASSERTION"), page doesn't state checkpoint licence; edgeface_base 18.2 M params LFW 99.83 / CPLFW 93.75; xs_gamma_06 1.77 M params LFW 99.73 / CPLFW 91.58; loads via `torch.hub.load('otroshi/edgeface', ...)`; README snippets contain bugs. Treat licence as **unknown → do not rely on**. — [otroshi/edgeface](https://github.com/otroshi/edgeface)
- AdaFace: licence not machine-detected (NOASSERTION); IR-101 WebFace12M IJB-C 97.66 % TAR@FAR=0.01 %. — [mk-minchul/AdaFace](https://github.com/mk-minchul/AdaFace), [uniface zoo](https://yakhyo.github.io/uniface/models/)
- facenet-pytorch: MIT code. — [timesler/facenet-pytorch](https://github.com/timesler/facenet-pytorch)
- DeepFace: MIT wrapper (wrapped models keep their own licences). — [serengil/deepface](https://github.com/serengil/deepface)
- face_recognition: MIT; dlib: BSL-1.0. — [ageitgey/face_recognition](https://github.com/ageitgey/face_recognition), [davisking/dlib](https://github.com/davisking/dlib)
- MediaPipe: Apache-2.0. — [google-ai-edge/mediapipe](https://github.com/google-ai-edge/mediapipe)
- Ultralytics YOLO: AGPL-3.0 (PyPI 8.4.228). — [ultralytics/ultralytics](https://github.com/ultralytics/ultralytics); community YOLO-face weights repo is GPL-3.0 — [akanametov/yolo-face](https://github.com/akanametov/yolo-face)

**onnxruntime + CoreML on macOS**
- `pip install onnxruntime` on macOS already includes the CoreML EP; it must be explicitly requested: `providers=[('CoreMLExecutionProvider', {"ModelFormat":"MLProgram","MLComputeUnits":"ALL","RequireStaticInputShapes":"1","ModelCacheDirectory":"/path/cache"}), 'CPUExecutionProvider']`. Dynamic shapes are allowed but "can hurt performance"; unsupported ops fall back to CPU; `ModelCacheDirectory` avoids recompiling the CoreML model at each start. — [ONNX Runtime CoreML EP docs](https://onnxruntime.ai/docs/execution-providers/CoreML-ExecutionProvider.html)
- onnxruntime 1.32.0 (2026-11-13) requires **Python ≥ 3.11**, wheel tag macosx_14_0_arm64. — [PyPI JSON](https://pypi.org/pypi/onnxruntime/json)
- Only independent CoreML-vs-CPU datapoint found: YOLOv11n 256×256 on an M1 — CPU and CoreML "near parity" (7–8 ms median), CoreML needs warm-up runs. Not a face model. — [nativeORT benchmark vignette](https://cran.r-project.org/web/packages/nativeORT/vignettes/BenchmarkPerformance.html)

**Threshold guidance**
- LocalAI's face-recognition docs (as summarised by search; the page itself could not be fetched) give cosine-**distance** cut-offs ≈ 0.35 for ArcFace R50 (buffalo_l), ≈ 0.40 for the buffalo_s MBF recogniser, ≈ 0.50 for OpenCV SFace. Distance = 1 − similarity, so that reading implies similarity ≥ 0.65 for buffalo_l, which is far stricter than common practice — **suspect; do not copy blindly**. — [LocalAI face recognition](https://localai.io/docs/features/face-recognition/)
- A threshold tuned on one dataset does not transfer; too low a similarity cut-off ↑ false accepts, too high ↑ false rejects. — [arXiv 2405.09403](https://arxiv.org/pdf/2405.09403.pdf)

### Inferences
- **Recommendation.** Primary for the demo: `buffalo_l` detection (`det_10g.onnx`) + recognition (`w600k_r50.onnx`), run directly through `onnxruntime` or via `insightface.app.FaceAnalysis(name="buffalo_l", allowed_modules=["detection","recognition"])` (skipping landmark/genderage modules saves ~half the per-face cost [UNVERIFIED]). Declare in the submission: "InsightFace pretrained weights, non-commercial research licence; production would use AuraFace (Apache-2.0) or a paid InsightFace licence". Because the product is pitched to organisers/labels (commercial), have the **AuraFace + YuNet** path working behind the same interface so the licence answer to the jury is "already swappable".
- **Why not the others**: dlib/face_recognition (128-d, HOG/CNN detector weak on small faces, dlib compiles from source), FaceNet/VGGFace2 and MediaPipe BlazeFace (short-range ~2 m per uniface zoo) are all weaker on small, dark, occluded crowd faces than SCRFD + ArcFace [UNVERIFIED as a ranking, but consistent with WIDER-hard numbers above]. Ultralytics = AGPL → avoid entirely. EdgeFace/AdaFace = licence unclear + PyTorch-only loading → skip.
- **Embedding dimension**: ArcFace R50, AuraFace are 512-d; SFace 128-d; dlib 128-d [UNVERIFIED — none of the fetched pages states it; check `sess.get_outputs()[0].shape`].
- **Minimum usable face size** [UNVERIFIED rule of thumb]: detection works down to ~10–20 px (YuNet states 10 px), but recognition needs more: ArcFace aligns to 112×112, so faces under ~40 px wide are upsampled ≥ 3× and embeddings get unreliable; treat < 40 px as "detect but don't index", 40–60 px as "index but require higher similarity", ≥ 80 px as good. On a 1080p wide crowd shot a face 10 m from a phone is often only 20–40 px → **4K sources and medium/close shots are what makes the product work**; run detection on the full-resolution frame in tiles (or at `det_size=1280`) for wide shots, not on a 640 px downscale.
- **Speed expectation on M1 Pro** [UNVERIFIED estimates, must be benchmarked]: SCRFD-10G at 640×640 ≈ 30–60 ms/frame on CPU EP; ArcFace R50 ≈ 15–30 ms/face on CPU EP; CoreML EP may be 1–3× faster for the fixed-shape recogniser and may be no faster (or fail to delegate) for the dynamic-shape detector. Fix `det_size` and set `RequireStaticInputShapes=1` when trying CoreML. Batch the recogniser (stack N aligned 112×112 crops) for a further gain on CPU.
- **Threshold guidance** (cosine *similarity*, L2-normalised embeddings, ArcFace-family) [UNVERIFIED starting points from general practice, calibrate on-site]: < 0.20 different person; 0.20–0.35 ambiguous; ≥ 0.35–0.40 probable match for good-quality faces; ≥ 0.50 confident. For crowd footage start at **0.40 accept**, and use a **per-track decision** rather than per-frame: accept a track if `max_sim ≥ 0.45` or (`mean of top-3 sims ≥ 0.38`). Show the user the best 6 thumbnails ("is this you?") — a one-tap confirmation removes most false-positive risk and is good consent UX.
- **Calibration procedure (20 min on site)**: take 5 team members + ~200 random faces from the footage; compute all genuine and impostor similarities; set the threshold at the highest impostor score + 0.03. Thresholds differ per model (AuraFace/SFace distributions differ from buffalo_l) — recalibrate after any swap.
- **Multiple selfie angles**: capture 1 frontal + optionally left/right; keep all 3 embeddings and score a face by `max` over them (better than averaging when poses differ); additionally average the embedding with its horizontal-flip embedding (cheap test-time augmentation). After the first confident matches, add the top-2 matched *in-event* embeddings as extra queries (query expansion) — event lighting/make-up differs from the selfie.
- **Quality gate before indexing a face**: det score ≥ 0.6; face width ≥ 40 px; blur = variance of Laplacian on the 112×112 aligned crop above a threshold tuned on the footage (start ~50–100); pose from the 5 landmarks (nose x-offset relative to the eye midpoint / inter-ocular distance; reject > ~0.5 i.e. near-profile). Gate the selfie too (exactly one face, ≥ 200 px, not blurred) and re-prompt.
- **Install pain points**: (1) `insightface` builds a Cython extension — needs Xcode Command Line Tools; if it fails, skip the package and load the two ONNX files directly with onnxruntime + ~60 lines of SCRFD post-processing and the standard 5-point `cv2.estimateAffinePartial2D` alignment (but that code must then be written at the event). (2) onnxruntime 1.32 needs Python ≥ 3.11, PyAV 19 needs ≥ 3.12 → create a **Python 3.12** env (the Mac's current default is 3.10.12 — see §10). (3) CoreML first-run compile of each model takes seconds–tens of seconds; warm up at server start and set `ModelCacheDirectory`.

### Gaps
- No published latency for SCRFD/ArcFace/AuraFace under onnxruntime CPU or CoreML EP on any M-series chip was found (searched Immich, InsightFace, ORT docs). All speed figures above are estimates; run the benchmark one-liner in §10.
- Whether the `fal/AuraFace-v1` HF repo also bundles a detector (I recall it ships SCRFD/landmark ONNX files alongside `glintr100.onnx` so that `FaceAnalysis(name="auraface")` works) and under what licence those extra files fall — not confirmed by the model card.
- EdgeFace and AdaFace licence texts were not read (GitHub could not classify them).
- The exact LocalAI threshold table could not be fetched (redirect); the 0.35-"distance" figure is second-hand.
- No source quantifies recognition accuracy specifically under stage lighting / night crowd; expect a marked drop vs LFW-type numbers.

---

## 2. Video indexing strategy

### Takeaway
Index offline before the fans arrive: decode with an ffmpeg pipe at 2 fps (downscale only for bookkeeping; detect at high resolution), embed only quality-gated faces, group them into per-shot tracks, and keep everything in an in-RAM numpy matrix — brute-force cosine search over ≤ 100k vectors is milliseconds, so no vector DB is needed. Query-time scanning of 30–60 min of footage cannot meet the 60 s budget; the privacy-friendly variant is an ephemeral RAM-only index (no names, no disk persistence, purged at the end of the event).

### Cited Findings
- **[VERIFIED-LOCAL]** ffmpeg 7.1 on the M1 Pro (running as an **x86_64 binary under Rosetta**, so pessimistic): a 20 s 3840×2160 30 fps H.264 synthetic clip sampled with `-vf "fps=3,scale=1280:-2" -f rawvideo -pix_fmt bgr24` took 2.34 s with software decode (≈ 8.5× real time), **5.74 s with `-hwaccel videotoolbox`** (slower — frame download overhead), and 2.02 s decoding keyframes only (`-skip_frame nokey`). Synthetic `testsrc2` content; real phone HEVC will differ.
- **[VERIFIED-LOCAL]** this ffmpeg build has `videotoolbox` hwaccel, `h264_videotoolbox`/`hevc_videotoolbox` encoders, `libx264`, and the `scdet`, `select`, `xfade`, `zoompan`, `overlay`, `drawtext`, `amix`, `loudnorm`, `ebur128` filters.
- PySceneDetect: BSD-3-Clause; PyPI `scenedetect` 0.7.4 released 2026-12-05, Python ≥ 3.10. — [Breakthrough/PySceneDetect](https://github.com/Breakthrough/PySceneDetect), [PyPI](https://pypi.org/pypi/scenedetect/json)
- Trackers: ByteTrack (FoundationVision) MIT; `supervision` (Roboflow, 0.33.0) MIT; `roboflow/trackers` Apache-2.0; original SORT is GPL-3.0; uniface ships a BYTETracker. — [ByteTrack](https://github.com/FoundationVision/ByteTrack), [supervision](https://github.com/roboflow/supervision), [trackers](https://github.com/roboflow/trackers), [SORT](https://github.com/abewley/sort), [uniface](https://github.com/yakhyo/uniface)
- Stores: FAISS MIT (faiss-cpu 1.16.1, macOS 15 arm64 wheel); sqlite-vec Apache-2.0/MIT (0.1.9, arm64 wheel); LanceDB Apache-2.0. — [faiss](https://github.com/facebookresearch/faiss), [sqlite-vec](https://github.com/asg017/sqlite-vec), [lancedb](https://github.com/lancedb/lancedb)
- Decoders: PyAV BSD-3 (av 19.0.2, **Python ≥ 3.12**, macOS 14 arm64 wheels); decord Apache-2.0. — [PyAV](https://github.com/PyAV-Org/PyAV), [PyPI av](https://pypi.org/pypi/av/json), [decord](https://github.com/dmlc/decord)

### Inferences
- **Decode**: use the ffmpeg CLI as a subprocess writing raw BGR frames to a pipe (`ffmpeg -i in.mp4 -vf fps=2 -f rawvideo -pix_fmt bgr24 -`), read `w*h*3` bytes per frame into numpy. It is the tool the team already knows, handles rotation metadata and HDR/HEVC phone files automatically, and avoids PyAV API learning. Do **not** bother with `-hwaccel videotoolbox` for sampling (measured slower when frames must come back to CPU). decord has no maintained arm64 wheels as far as I recall [UNVERIFIED] — skip.
- **iPhone pitfalls**: HEVC 10-bit HDR (Dolby Vision) clips look washed-out when naively converted; add `-vf "...,format=yuv420p"` and, if colours look grey, a `zscale`/`tonemap` chain or ask the organiser to export "Most Compatible" [UNVERIFIED]. Variable frame rate phone video: always address source positions by **time (seconds)**, never by frame index, and force `fps=30` at render.
- **Sampling**: 2 fps for the index (a person visible ≥ 1.5 s gets ≥ 3 samples). 60 min → 7,200 frames. Detection on a full 4K frame should be done at `det_size` ≈ 1280 (or 2×2 tiles at 640 with overlap) for wide shots, otherwise small faces vanish.
- **Indexing time budget** [estimate built on the unverified per-inference figures in §1]: 7,200 frames × (decode ~0.04 s + detect at 1280 ~0.15 s) ≈ 23 min, plus embeddings. A crowd frame can hold 20–50 faces; embedding all of them at ~20 ms ≈ 0.4–1 s/frame → **an extra 50–120 min — the real bottleneck**. Mitigations, in order: (a) quality-gate (size ≥ 40 px, score, blur) before embedding — typically removes most background faces; (b) embed at most the K=3 best samples per track; (c) batch the recogniser; (d) split the footage across the three MacBooks and merge `.npy` files; (e) index at 1 fps. Plan for "60 min of footage indexed in ~20–40 min on one M-series laptop" and **verify on prep day**; for the demo, 10–20 min of curated footage is plenty.
- **Shots/tracks**: hand-held phone footage is mostly long continuous takes, so shot detection adds little; use PySceneDetect (`detect-adaptive`) or ffmpeg `scdet` only for edited/camera footage, and otherwise cut into fixed 2–4 s windows. At 2 fps, IoU tracking breaks under camera motion; link detections across consecutive samples by **embedding similarity ≥ 0.5 OR IoU ≥ 0.3** within a shot (greedy, ~40 lines of code). ByteTrack is unnecessary at index time. Dense tracking is only needed for reframing and is done at render time on the 4–6 selected segments only (§4).
- **Index layout**: `E` = float32 array [N, 512] L2-normalised; parallel arrays/JSON for `{video_id, t, bbox, det_score, blur, yaw, track_id}`. 100k faces × 512 × 4 B ≈ 205 MB RAM; `sims = E @ q` takes single-digit ms in numpy. FAISS/sqlite-vec/LanceDB add install and API risk for zero benefit at this scale.
- **Optional pre-clustering**: cluster track centroids at index time (agglomerative, sim ≥ 0.5). A selfie then matches a cluster, and results can be cached per cluster (§7). Skip unless time allows.
- **Privacy variant**: query-time scanning = re-running detection + embedding over all footage per selfie = tens of minutes → infeasible. Feasible compromise: (1) index lives only in process memory (or an encrypted temp file if crash-recovery is needed), never committed, deleted at event end; (2) store embeddings + bbox + timestamps only, no thumbnails, no identity labels, no clustering into "persons"; (3) the selfie and its embedding are deleted when the job finishes (TTL 15 min for the MP4); (4) optionally blur other faces above a size threshold in the output (expensive; cut first). Whether transient embeddings of non-consenting attendees are acceptable is a legal question (biometric data under GDPR Art. 9) for the legal/ethics note, not a technical one.

### Gaps
- No measured end-to-end indexing throughput; the numbers are extrapolations and the dominant term (faces per frame × embed time) depends on the footage.
- Real 4K HEVC phone footage decode speed not measured (synthetic H.264 only, and under Rosetta).
- decord arm64 wheel status not checked.

---

## 3. Moment scoring

### Takeaway
Score candidate segments with cheap signals already produced by the indexer (face size, detection confidence, sharpness, frontal-ness, match similarity) plus two near-free signals (audio loudness and frame-difference motion); add diversity constraints (different videos/times). Learned aesthetics (CLIP/SigLIP) and emotion models are optional polish and the first thing to cut.

### Cited Findings
- uniface bundles relevant optional models: eDifFIQA face-quality (T variant 6.6 MB; output roughly in [0,1], uncalibrated; licence not stated), AffectNet-7/8 emotion classifier (18 MB; licence not stated), head pose. — [uniface model zoo](https://yakhyo.github.io/uniface/models/)
- LAION improved-aesthetic-predictor (MLP on CLIP ViT-L/14 embeddings) is Apache-2.0; idealo NIMA image-quality-assessment is Apache-2.0. — [improved-aesthetic-predictor](https://github.com/christophschuhmann/improved-aesthetic-predictor), [idealo/image-quality-assessment](https://github.com/idealo/image-quality-assessment)
- librosa is ISC-licensed (RMS / onset strength for loudness and cheer peaks). — [librosa](https://github.com/librosa/librosa)

### Inferences
- **Segment construction**: for the matched person, merge matched samples that are ≤ 1.5 s apart in the same video into "appearances"; each appearance yields candidate windows of the length required by the cut plan (§5) centred on its best sample.
- **Score** (all terms normalised 0–1, weights to tune by eye):
  `score = 0.30·size + 0.20·sharpness + 0.15·frontal + 0.15·similarity + 0.10·audio_energy + 0.10·motion`
  - `size` = clip(face_height / frame_height / 0.25); `sharpness` = clip(varLaplacian / T); `frontal` = 1 − |nose offset|; `similarity` = (sim − thr)/(0.7 − thr); `audio_energy` = percentile rank of librosa RMS in that window within its video (cheers/drops); `motion` = mean abs frame difference at 2 fps (penalise extremes = shaky).
  - Hard filters: person visible for ≥ 80 % of the window's samples; face not cut by the frame edge; not within 0.5 s of a shot boundary.
- **Selection**: greedy top-K with diversity — max 2 segments per source video, ≥ 5 s apart, and order the final sequence wide → close so that the biggest/sharpest face lands on the drop.
- **Smile/emotion**: cheap proxy from landmarks is unreliable; an AffectNet model works but AffectNet itself is a research dataset **[likely NC — UNVERIFIED]**. Skip unless everything else is done.
- **CLIP/SigLIP aesthetic**: adds a ~400 MB–1 GB model and ~50–100 ms/frame [UNVERIFIED]; marginal benefit versus the face-quality terms for this product. Use only for the "Seria POV" add-on where there is no target face.
- If fewer than 4 good segments exist: reuse one with a different crop/zoom, fill with generic best-of crowd/stage shots chosen by the organiser ("B-roll pool"), or return a shorter clip — decide this fallback up front, it will happen often.

### Gaps
- No benchmark found on which lightweight signals best predict "good clip moment"; the weights are heuristics.
- Licences of the eDifFIQA and AffectNet weights distributed by uniface are not stated.

---

## 4. Auto-reframe to 9:16 following the person

### Takeaway
Compute a smoothed crop-centre path in Python and let ffmpeg apply it with `sendcmd` driving a fixed-size `crop` filter, then `scale=1080:1920` — verified working on the team's ffmpeg 7.1 (3 s segment with 90 per-frame commands rendered in under 1 s). Keep crop width/height constant (runtime w/h changes are buggy) and fall back to a static per-segment crop if tracking is shaky.

### Cited Findings
- **[VERIFIED-LOCAL]** ffmpeg 7.1 `crop` exposes `x`, `y`, `w`, `h` as runtime-changeable options (flag `T` in `ffmpeg -h filter=crop`), and `sendcmd` accepts a commands file (`f=`/`filename=`).
- **[VERIFIED-LOCAL]** this pipeline works: commands file with one line per frame `"<t_seconds> crop x <int>;"` and
  `ffmpeg -ss 2 -t 3 -i src1080.mp4 -vf "sendcmd=f=cmd.txt,crop=608:1080:600:0,scale=1080:1920:flags=bicubic,fps=30" -c:v h264_videotoolbox -b:v 8M -an out.mp4`
  → 1080×1920 output, crop position demonstrably changes between frames, 0.95 s wall time for a 3 s segment (x86_64 ffmpeg under Rosetta on M1 Pro).
- crop "supports the following commands … w, h, x, y" usable via sendcmd/zmq; writing all x/y values to a file and sending them with sendcmd is the approach recommended on ffmpeg-user. — [ffmpeg-user 2023-06](https://ffmpeg.org/pipermail/ffmpeg-user/2023-June/056457.html), [ffmpeg-user 2018-06](https://ffmpeg.org/pipermail/ffmpeg-user/2018-June/040076.html)
- Known bugs: changing crop **w/h** via sendcmd is reported broken (ticket 9454); relative expressions such as `x=x+1` don't work in crop (ticket 11438); x and y are separate commands, so diagonal pans can stair-step if sent at different times. — [ticket 9454](https://trac.ffmpeg.org/ticket/9454), [ticket 11438](https://trac.ffmpeg.org/ticket/11438)
- Official filter reference (crop "Commands", sendcmd "Commands syntax"). — [ffmpeg-filters](https://ffmpeg.org/ffmpeg-filters.html)
- MoviePy is MIT; latest PyPI release is 2.2.1 from 2025-05-21 (no release in ~18 months). — [PyPI moviepy](https://pypi.org/pypi/moviepy/json)
- MediaPipe (home of AutoFlip) is Apache-2.0. — [google-ai-edge/mediapipe](https://github.com/google-ai-edge/mediapipe)

### Inferences
- **Render-time dense track (per selected segment)**: decode the 1.5–4 s segment at ~10 fps, run the detector, pick the target face per frame by embedding similarity on the first frame then nearest-IoU/nearest-centre afterwards (re-verify by embedding every ~5th frame). 5 segments × ~30 frames × ~50 ms ≈ 8 s [UNVERIFIED]. Can be parallelised across segments or precomputed for cluster caches.
- **Crop geometry**: for a landscape W×H source, crop `cw = round(H·9/16)` (1080p → 608×1080; 4K → 1215×2160, use even numbers 1214/1216), `ch = H`, only `x` moves. For zoom-in on a small subject choose a smaller fixed (cw, ch) per segment (never below ~540×960 from the source, otherwise upscaling blur) and move both x and y. For already-vertical phone footage: just scale/pad to 1080×1920 or apply a fixed mild punch-in. Place the face at ~35–40 % from the top of the frame, not the centre, so the body is in shot.
- **Smoothing recipe**: interpolate the 10 fps centres to 30 fps → fill gaps (hold last, max 0.5 s) → Gaussian or Savitzky–Golay low-pass (σ ≈ 0.3–0.5 s) → dead-zone (don't move if the target stays within the central ±10 % of the crop) → clamp velocity → clamp to [0, W − cw] → round to **even integers**. Send the x and y commands on the same timestamp line (`0.0333 crop x 412, crop y 60;`) to avoid stair-stepping [syntax per ffmpeg docs; multi-command line UNVERIFIED locally — only single `crop x` lines were tested].
- **Timestamp gotcha**: `sendcmd` times are in the filter's input timeline. With `-ss` before `-i` timestamps restart near 0 (as in the verified test). When several segments are built in one `filter_complex`, use `trim=start:end,setpts=PTS-STARTPTS` **before** `sendcmd` in each branch, with a separate commands file per branch. Safer and easier to debug: render each segment to an intermediate file (all-intra or high-bitrate), then concat in a second pass — costs ~1 s per segment.
- **Alternatives**: (a) one long `x='if(lt(t,0.1),a,if(lt(t,0.2),b,...))'` expression — works but becomes unreadable and slow beyond ~100 keyframes [UNVERIFIED]; (b) Python OpenCV crops piped as raw frames into ffmpeg — maximum flexibility (also enables zoom changes, drawing), cost ≈ decode + resize + pipe ≈ real-time-ish for 15 s, a sound **plan B** if sendcmd misbehaves; (c) MoviePy 2.x — slow per-frame Python path and stale releases, avoid; (d) `zoompan` — designed for stills, awkward on video, avoid.
- **Prior art**: Google AutoFlip (MediaPipe, Apache-2.0) does saliency-aware reframing with stationary/panning/tracking camera modes, but it is a legacy C++/Bazel graph that is painful to build on macOS [UNVERIFIED] — use it for ideas (choose "stationary" when the subject's motion range fits in the crop; else "pan"), not as a dependency.
- When the target face is lost for most of a segment, fall back to the static crop centred on the median position; never let the crop chase noisy detections.

### Gaps
- Multi-command sendcmd lines and sendcmd inside a multi-branch `filter_complex` were not tested locally.
- No open-source Python reframing repo was evaluated for reuse (and rules require original code anyway).
- AutoFlip's current maintenance status was not checked.

---

## 5. Beat-synced editing and export

### Takeaway
Analyse the song once per event (not per fan): get beats and downbeats with `beat_this` (MIT code and weights) or `librosa`, pick the ~15 s hook manually or with an energy-jump heuristic, and cache a fixed cut plan (cut times on downbeats). Per fan, the renderer only fills the slots: a single ffmpeg invocation with trim/concat, PNG overlay, the song segment as audio, `loudnorm`, H.264/AAC 1080×1920@30.

### Cited Findings
- beat_this (CPJKU, ISMIR 2024): code and published weights MIT; `pip install beat-this` (PyTorch ≥ 2.0 first); CLI `beat_this song.mp3 -o song.beats`; Python `File2Beats(checkpoint_path="final0", device=..., dbn=False)` returns `(beats, downbeats)`; madmom needed only for optional `--dbn`; README gives no MPS/CPU timings. PyPI 1.1.0 (2026-04-14). — [CPJKU/beat_this](https://github.com/CPJKU/beat_this), [PyPI](https://pypi.org/pypi/beat-this/json)
- madmom: PyPI licence field "BSD, CC BY-NC-SA" (code BSD, model files **[NC]**), last PyPI release 0.16.1 from **2018-11-14**. — [PyPI madmom](https://pypi.org/pypi/madmom/json), [CPJKU/madmom](https://github.com/CPJKU/madmom)
- essentia: AGPL-3.0. — [MTG/essentia](https://github.com/MTG/essentia)
- BeatNet: CC-BY-4.0. — [mjhydri/BeatNet](https://github.com/mjhydri/BeatNet)
- all-in-one (allin1; beats, downbeats, segments/chorus labels): MIT; last PyPI release 1.1.0 from 2023-10-10. — [mir-aidj/all-in-one](https://github.com/mir-aidj/all-in-one), [PyPI allin1](https://pypi.org/pypi/allin1/json)
- librosa ISC; Demucs MIT; pyloudnorm MIT. — [librosa](https://github.com/librosa/librosa), [demucs](https://github.com/facebookresearch/demucs), [pyloudnorm](https://github.com/csteinmetz1/pyloudnorm)
- **[VERIFIED-LOCAL]** ffmpeg `loudnorm` defaults: I = −24 LUFS, LRA = 7, TP = −2 dBTP, `linear=true` — the default target is far quieter than social-video practice, so set it explicitly.
- **[VERIFIED-LOCAL]** encoding 15 s of 1080×1920@30: `h264_videotoolbox -b:v 8M` 2.76 s (12.1 MB file); `libx264 -preset veryfast -crf 20` 2.74 s (5.3 MB file; synthetic content). Both ≈ 5× real time even with the Rosetta ffmpeg.
- Third-party 2026 spec guides agree on 9:16, 1080×1920, MP4, H.264 + AAC, 30 fps; bitrate advice ranges 3.5–5 Mbps, 5–8 Mbps, to "≥ 10 Mbps for Reels"; audio AAC 128–192 kbps, 48 kHz. None is an official TikTok/Meta spec. — [Sprout Social](https://sproutsocial.com/insights/twitter-video/), [Picsart](https://picsart.com/tutorials/how-to-export-videos-for-tiktok-reels-youtube-and-stories/), [online-tech-tips](https://www.online-tech-tips.com/premiere-pro-export-settings-tiktok-instagram-reels-youtube-shorts/)

### Inferences
- **Tool choice**: `beat_this` for downbeats (bar starts) — the only modern option with clean MIT weights and a trivial install; run it on prep day on the candidate songs and compare with `librosa.beat.beat_track` by ear using a click track (`librosa.clicks`). Avoid madmom (NC models, unmaintained, breaks on modern Python/NumPy [UNVERIFIED]), essentia (AGPL), BeatNet and allin1 (both depend on madmom [UNVERIFIED] → install pain). MPS support for beat_this is unconfirmed; CPU on a 3-minute song should take seconds to a minute [UNVERIFIED] and it runs once.
- **Hook/drop**: no boring library does "drop detection". Heuristic: low-band (20–150 Hz) RMS + spectral flux, smoothed over 1 bar; the drop = downbeat with the largest increase versus the preceding 2–4 bars; hook window = 8 bars from there (at 128 BPM 8 bars = 15.0 s). **Cheapest and most reliable: the organiser types `hook_start_s` in the upload form** (they know their song), snapped to the nearest downbeat. Build the manual field first, the heuristic only if time remains.
- **Cut plan template** (8 bars, 5–6 slots, all cuts on downbeats, shortest slots right before the drop for build-up): e.g. bars `[2, 1, 1, 2, 2]` or `[2, 2, 1, 1, 1, 1]`; put the best-scored segment on the slot that starts on the drop. Cut 1–2 frames *before* the beat (≈ 40 ms) — cuts perceived as on-beat [editing convention, UNVERIFIED].
- **ffmpeg graph**: per slot `[i:v]trim,setpts=PTS-STARTPTS,sendcmd,crop,scale=1080:1920,fps=30,format=yuv420p,setsar=1[vi]` → `concat=n=K:v=1:a=0` → `overlay` the branded 1080×1920 transparent PNG → output with the song segment (`-ss hook_start -t 15 -i song.wav`, short `afade` in/out). Hard cuts via concat are the reliable choice; `xfade` needs identical resolution/fps/timebase/pixel format on both inputs and an offset computed per pair [UNVERIFIED from docs memory] — skip it.
- **Beat accents (cheap, in order of value)**: white flash on each cut (`fade=t=in:st=<cut>:d=0.08:color=white` per segment); 3–5 % punch-in zoom pulse on downbeats (do in the crop path — free); slow-mo into the drop (`setpts=2*PTS` on the preceding slot with source ≥ 60 fps, otherwise it stutters). All optional.
- **Export preset**: `-c:v libx264 -preset veryfast -crf 20 -maxrate 10M -bufsize 20M -profile:v high -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -movflags +faststart` (or `h264_videotoolbox -b:v 8M` if CPU is saturated by concurrent jobs). `+faststart` matters for in-browser preview. Loudness: `loudnorm=I=-14:TP=-1.5:LRA=11` is the common streaming-style target [UNVERIFIED — no official TikTok/IG LUFS figure found]; since the song is identical for every fan, normalise it **once** at analysis time and skip `loudnorm` per render.
- **Mixing source ambience**: optionally add crowd audio from the clips at −18 dB under the song (`amix`) for "being there" feel; skip by default (sync and quality issues).
- **Silent export + official sound**: technically trivial (`-an`, or keep a low-volume guide track). Then the fan adds the official sound inside TikTok/Instagram, which gives the label attribution/charts credit and avoids distributing the master in an MP4. Catch: the app decides the sound's start offset, so beat sync holds only if the cut plan is built on the same excerpt that the platform's sound uses (fans can trim the sound start in TikTok [UNVERIFIED]). Offer both buttons: "with music (preview/Stories)" and "sound-ready (add the official sound)".

### Gaps
- No official or programmatic way to pre-attach an official/commercial sound to an uploaded video was researched to a source (TikTok Share Kit/Content Posting API capabilities unverified); treat "cue the official sound" as a manual fan step.
- No official platform loudness target or bitrate spec found; only third-party guides.
- beat_this runtime on Apple Silicon (CPU/MPS) not found; BeatNet/allin1 dependency claims are from memory.
- The xfade and concat option details were not re-read in the ffmpeg docs (page too large to fetch fully).

---

## 6. Mobile web capture, upload, status, share

### Takeaway
Use the native file input (`<input type="file" accept="image/*" capture="user">`) as the default selfie path — it sidesteps the iOS getUserMedia quirks — with client-side downscale via canvas, a job-polling loop, and `navigator.share({files})` behind a `canShare` check with a plain download link as fallback. File sharing is supported on iOS Safari 14+ and Chrome Android, but mp4 sharing must be tested on real phones.

### Cited Findings
- `navigator.canShare({files})`: caniuse lists the `data.files` parameter as supported on iOS Safari 14 → 26.x and Chrome for Android (current), desktop Chrome 89+; web.dev lists different version numbers (conflict noted). — [caniuse canShare files](https://caniuse.com/mdn-api_navigator_canshare_data_files_parameter), [web.dev Web Share](https://web.dev/articles/web-share)
- MDN lists video/mp4 (.mp4, .m4v) among usually shareable types and says to always test with `navigator.canShare()`; `share()` requires a secure context and transient user activation. — [MDN Navigator.share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share)
- iOS WebKit requires `playsinline` on the `<video>` showing a getUserMedia stream (otherwise only the first frame shows); recommended `<video autoplay playsinline>`. — [WebKit bug 212040](https://bugs.webkit.org/show_bug.cgi?id=212040)
- getUserMedia in home-screen (standalone) web apps has a history of bugs on iOS (stream not working on some devices on 17.4.1; freezes on 17.5.1; permission re-prompts; stream stops on route change). — [WebKit bug 273938](https://bugs.webkit.org/show_bug.cgi?id=273938), [WebKit bug 185448](https://bugs.webkit.org/show_bug.cgi?id=185448), [Apple forum 788518](https://developer.apple.com/forums/thread/788518), [WebKit bug 215884](https://bugs.webkit.org/show_bug.cgi?id=215884)
- python-qrcode exists for QR generation (licence not machine-classified by GitHub; BSD as I recall [UNVERIFIED]). — [lincolnloop/python-qrcode](https://github.com/lincolnloop/python-qrcode)

### Inferences
- **Capture**: file input with `capture="user"` opens the front camera directly on iOS and Android, returns a JPEG, and needs no permission prompt of its own; no live preview/guide overlay though. getUserMedia gives a nicer guided UI (face oval, auto-capture) but requires HTTPS, `playsinline muted autoplay`, a user gesture to start, and fails inside some in-app browsers. Build the file input first (15 min), getUserMedia only as polish. Do **not** make it an installable PWA (standalone-mode camera bugs above) — plain Safari/Chrome tab.
- **QR scanners open in-app browsers** (Instagram, TikTok, Facebook, some Android camera apps' webviews): camera access and Web Share may be missing there [UNVERIFIED]. Print "open in Safari/Chrome" hint under the QR; test with the native iOS Camera app and Android Google Lens.
- **Before upload**: draw the image to a canvas, downscale to max 1280 px, `toBlob('image/jpeg', 0.9)` → ~200–400 kB (fast on venue 4G). Canvas drawing applies EXIF orientation in current browsers; server-side still run `PIL.ImageOps.exif_transpose` (front-camera photos are often rotated/mirrored) [UNVERIFIED details]. iOS converts HEIC to JPEG for `accept="image/*"` uploads in most cases, but handle HEIC server-side failure with a clear "retake" message [UNVERIFIED].
- **Consent**: explicit unchecked checkbox + short text before the camera button; send `consent=true` + timestamp with the job; show "delete my data" button on the result page (calls `DELETE /jobs/{id}`).
- **Status**: `POST /jobs` returns `job_id`; poll `GET /jobs/{id}` every 1 s (stages: queued → matching → selecting → rendering → done / no_match / error) with a position-in-queue number. Avoid SSE: Cloudflare quick tunnels don't support it (§7); polling is the boring choice.
- **Share**: on `done`, pre-fetch the MP4 as a Blob while the user watches the preview; the Share button's click handler must call `navigator.share({files:[new File([blob],'clip.mp4',{type:'video/mp4'})]})` synchronously-ish (user activation expires after a few seconds, so don't fetch inside the handler). Fallback: `<a href download>`; on iOS a downloaded MP4 goes to Files, not Photos — the share sheet's "Save Video" is the route to the camera roll, and then to TikTok/IG [UNVERIFIED]. Serve the MP4 with `Content-Type: video/mp4`, Range support (FastAPI `FileResponse` handles it) — iOS Safari will not play a `<video>` without byte-range support [UNVERIFIED but well known].
- **QR**: generate once with `qrcode` (or `segno`) for the tunnel URL; put it on the pitch slide.

### Gaps
- No 2025–2026 primary source confirming current iOS (26.x/27) behaviour of `capture="user"`, HEIC conversion, or mp4 Web Share to TikTok/Instagram targets; must be tested on the team's own iPhone and Android on prep day.
- In-app-browser capability matrix not researched.

---

## 7. Serving, tunnel, concurrency

### Takeaway
One FastAPI process on the strongest MacBook, models loaded once, a small in-process job queue with 1–2 render workers, MP4s served as static files, exposed through a named Cloudflare Tunnel (requires a domain on Cloudflare) with a quick tunnel and local Wi-Fi as fallbacks. Only selfies and finished MP4s should cross the tunnel; organiser footage is ingested from local disk. A cloud GPU is unnecessary and conflicts with the "face processing stays local" claim.

### Cited Findings
- Named (locally-managed) tunnel steps: `brew install cloudflared` → `cloudflared tunnel login` → `cloudflared tunnel create <NAME>` → `~/.cloudflared/config.yml` with `url: http://localhost:8000`, `tunnel: <UUID>`, `credentials-file: …json` → `cloudflared tunnel route dns <NAME> <hostname>` → `cloudflared tunnel run <NAME>`. Prerequisite: a website/domain added to Cloudflare with Cloudflare nameservers. — [Cloudflare: create a locally-managed tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/get-started/create-local-tunnel/)
- Quick tunnels (`cloudflared tunnel --url http://localhost:8000`, random `trycloudflare.com` hostname): limit of 200 in-flight requests (HTTP 429 beyond), **no Server-Sent Events**. — [Cloudflare TryCloudflare docs](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/)
- Request body cap of 100 MB on Cloudflare Free/Pro plans (200 MB Business, 500 MB Enterprise default) — third-party sources; only the Enterprise 500 MB default was seen in a Cloudflare-authored changelog. — [fast.io summary](https://fast.io/resources/cloudflare-upload-limit/), [Cloudflare changelog 2026-09-04](https://developers.cloudflare.com/changelog/post/2026-09-04-enterprise-self-serve-upload-limits/)
- cloudflared is Apache-2.0; `arq` (async Redis queue) MIT. — [cloudflared](https://github.com/cloudflare/cloudflared), [python-arq/arq](https://github.com/python-arq/arq)
- `navigator.share` and getUserMedia need a secure context (HTTPS). — [MDN Navigator.share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share)

### Inferences
- **No Redis/Celery**: use an `asyncio.Queue` + N worker tasks that call blocking code via `run_in_executor` (or a `ThreadPoolExecutor(max_workers=2)`); job state in a dict (+ JSON dump for crash recovery). Run `uvicorn` with **one** worker process so the index and models are loaded once. onnxruntime sessions can be shared across threads for `run()` [UNVERIFIED].
- **Latency budget per job** [estimates]: upload 1–2 s; selfie detect+embed < 0.3 s; search < 0.05 s; scoring < 0.2 s; dense tracking of 5 segments 5–10 s; ffmpeg render 4–8 s; total ≈ 12–20 s on an idle M-series laptop — comfortably under 60 s for one user.
- **5–10 jurors at once**: serial processing → the 10th waits ~2–3 min. Mitigations in order of cost: (1) 2 parallel render workers (ffmpeg is already multi-threaded, expect ~1.5× throughput, not 2×); (2) **cache by matched identity** — key = id of the best-matched track/cluster; a repeat selfie from the same person returns the same MP4 instantly; (3) pre-render the jury/team: enrol jurors' faces if they appear in the test footage — or film the jury on arrival and index that footage; (4) second MacBook as a render worker pulling jobs over HTTP from the first (only if time); (5) show queue position + a live "found you in N shots" thumbnail grid immediately after matching (perceived speed: the match result is available in ~2 s even if rendering is queued).
- **Throttle ffmpeg** with `-threads 4` per job when running 2 jobs on an 8P-core machine; keep the detector on CPU EP threads limited (`intra_op_num_threads`) to avoid oversubscription.
- **Tunnel**: the tunnel gives HTTPS (needed for share/getUserMedia) and works through venue NAT. Risk = venue Wi-Fi blocking/unstable → have a phone hotspot ready; cloudflared needs only outbound 443 (falls back from QUIC to HTTP/2) [UNVERIFIED]. Create the named tunnel + DNS on prep day (configuration, not project code). Keep a quick tunnel command as an instant fallback (URL changes each start → QR must be regenerated).
- **Local Wi-Fi fallback** (`http://192.168.x.x:8000`): file-input capture and download still work over plain HTTP; Web Share and getUserMedia do not (secure-context requirement). Venue Wi-Fi often has client isolation → a hotspot from one phone is the reliable LAN.
- **Footage ingest**: 30–60 min of 4K is tens of GB — never upload through the tunnel (100 MB cap per request on Free, if the third-party figure is right); organiser "upload" in the demo = folder on the Mac / AirDrop / USB-C SSD, with a simple local admin page to trigger indexing.
- **Cloud GPU**: detection/recognition of faces on a rented GPU means biometric data leaves the device → contradicts the rules' "no real personal data into AI tools" intent and the product's privacy story, and is not needed for the speed targets. Note for the pitch: "runs entirely on a MacBook; in production it runs on the organiser's own machine or EU-hosted infrastructure under a DPA". Note also that the Cloudflare tunnel **does** transit selfies and clips through Cloudflare's network (TLS terminated at Cloudflare) — it is transport, not AI processing, but should be declared honestly.

### Gaps
- Cloudflare Free-plan 100 MB body limit not confirmed on an official Cloudflare page.
- Thread-safety of onnxruntime with the CoreML EP under concurrent `run()` not verified.
- No measured throughput for 2 concurrent renders.

---

## 8. Add-on modules (brief)

### Takeaway
All three add-ons are feasible only as thin demos: POV highlights = heuristic pre-selection + a local VLM (mlx-vlm, small Qwen3-VL) for titles; sponsor screen-time = zero-shot/feature-matching detection on sampled frames; crowd choir = ffmpeg `amix` of time-aligned recordings. Build none of them before the core loop works end-to-end.

### Cited Findings
- mlx-vlm: MIT, PyPI 0.8.3 (2026-12-04), Python ≥ 3.10; supports video input via `--video` with optional `--fps`. — [PyPI mlx-vlm](https://pypi.org/pypi/mlx-vlm/json), [mlx-vlm docs index](https://docsearch.algolia.com/mcp/docs/repo/blaizzy/mlx-vlm)
- MLX 4-bit Qwen3-VL-8B-Instruct conversion exists. — [lmstudio-community/Qwen3-VL-8B-Instruct-MLX-4bit](https://huggingface.co/lmstudio-community/Qwen3-VL-8B-Instruct-MLX-4bit)
- Reported mlx-vlm throughput on an **M4 Max**: Qwen3-4B 159 tok/s, Qwen3-8B 93.3 tok/s (quantisation and whether image tokens are included not stated). — [Pebblous blog](https://blog.pebblous.ai/blog/mlx-vlm-physical-ai-edge/en/)
- A community 4-bit VLM (Mage-VL) reports 30.6 tok/s image decoding on a base M4 16 GB (different model, indicative only). — [sr29/Mage-VL-mlx-4bit](https://huggingface.co/sr29/Mage-VL-mlx-4bit)
- Zero-shot detectors: Grounding DINO Apache-2.0; OWL-ViT/OWLv2 live in google-research/scenic, Apache-2.0; YOLO-World GPL-3.0; Ultralytics AGPL-3.0. — [GroundingDINO](https://github.com/IDEA-Research/GroundingDINO), [scenic](https://github.com/google-research/scenic), [YOLO-World](https://github.com/AILab-CVC/YOLO-World), [ultralytics](https://github.com/ultralytics/ultralytics)
- OpenCV is Apache-2.0 (feature/template matching). — [opencv](https://github.com/opencv/opencv)
- **[VERIFIED-LOCAL]** ffmpeg build includes `amix`, `sidechaincompress`, `acrossfade`, `loudnorm`.

### Inferences
- **Seria POV (highlights + titles)**: do not feed a whole video to a VLM. Pre-select 5–10 candidate moments with the cheap signals from §3 (audio RMS peaks, motion, shot changes), then send 3–4 frames per candidate to a local VLM with a prompt like "one punchy 4-word title in Romanian + score 1–10". On the 16 GB M1 Pro use a ≤ 4B 4-bit model (Qwen3-VL-4B or SmolVLM2) — an 8B 4-bit model (~5–6 GB) plus the face models plus ffmpeg is tight in 16 GB [UNVERIFIED]. Expect several seconds per candidate on M1 Pro (M4 Max numbers above are ≥ 3× faster hardware [UNVERIFIED ratio]). Frames contain identifiable people → a cloud VLM API would breach the "no personal data into AI tools" rule unless frames are face-free; a **text-only** LLM API call for titles from non-personal metadata ("crowd jumping, confetti, drop at 01:12") is the compliant paid-API variant. Qwen models are Apache-2.0 and Gemma uses Google's own Gemma terms [UNVERIFIED — check each model card].
- **Sponsor logo screen-time**: known logo files → start with OpenCV: SIFT/ORB feature matching + RANSAC homography for flat banners, multi-scale `matchTemplate` for LED-screen logos; sample 1 fps; `screen_time % = frames_with_logo / frames_sampled`, plus mean logo area % and "seen while a face was on screen" count. If matching is brittle (it will be for stylised/low-contrast logos), switch to OWLv2 image-conditioned or text-prompted detection through `transformers` (`google/owlv2-base-patch16-ensemble`, Apache-2.0 [UNVERIFIED model id]) on MPS at ~1 fps. Avoid YOLO-World (GPL-3.0) and Ultralytics (AGPL-3.0).
- **Crowd feat (choir)**: each fan records ~10 s singing over the chorus via `<input type=file accept="audio/*" capture>` or MediaRecorder (iOS produces AAC/MP4, Android WebM/Opus → normalise with ffmpeg to 48 kHz mono WAV). Align each take to the reference chorus with cross-correlation of onset envelopes (librosa) or have the page play the backing track and record in sync (latency varies by phone — still cross-correlate). Mix: `ffmpeg -i ref.wav -i v1.wav … -filter_complex "[1][2][3]amix=inputs=3:normalize=0,highpass=f=120,acompressor,volume=…[choir];[0][choir]amix=inputs=2:normalize=0,alimiter" out.wav`. With headphones-less recording the backing track bleeds into the take; Demucs (MIT) vocal separation fixes it at ~10–30 s per take on CPU [UNVERIFIED]. Voice recordings are personal data too → local only, same consent flow.
- Priority if time remains: sponsor screen-time (most "B2B value" per hour, pure offline batch, no UX) > POV titles > choir.

### Gaps
- No Qwen3-VL/SmolVLM tokens-per-second figure for an M1 Pro or for multi-frame input was found.
- Licences of the specific VLM weights (Qwen3-VL, Gemma 3, SmolVLM2) and of OWLv2 checkpoints were not read on their model cards.
- No accuracy data for zero-shot logo detection on concert footage.

---

## 9. Risk list with numbers, cut order, and JSON contract

### Takeaway
The main technical risk is recognition recall on small/dark/occluded crowd faces, followed by indexing time, ffmpeg filter-graph debugging, and venue network; the mitigation is controlling the test footage (4K, medium shots, the team and jurors in it) and getting an ugly end-to-end clip by ~14:00. The three components should agree at 10:00 on four JSON documents: index records, song analysis/cut plan, job status, and render spec.

### Cited Findings
- Detector recall drops sharply on hard (small/occluded) faces even for the best candidate: SCRFD-10G 95.4 % easy vs 82.8 % hard AP on WIDER FACE; SCRFD-500M 69.5 % hard; YuNet 70.8–75.0 % hard. — [uniface model zoo](https://yakhyo.github.io/uniface/models/), [opencv_zoo YuNet](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet)
- Recognition drops on pose variation for the licence-clean model: AuraFace CFP-FP 95.19 / CPLFW 90.93 vs ArcFace R50 CFP-FP 99.33. — [uniface model zoo](https://yakhyo.github.io/uniface/models/)
- InsightFace pretrained weights are non-commercial research only. **[NC]** — [InsightFace README](https://github.com/deepinsight/insightface)
- Quick tunnels: 200 in-flight requests, no SSE; named tunnels need a Cloudflare-managed domain. — [TryCloudflare docs](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/), [create-local-tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/get-started/create-local-tunnel/)
- crop w/h runtime changes are buggy in ffmpeg. — [ticket 9454](https://trac.ffmpeg.org/ticket/9454)
- **[VERIFIED-LOCAL]** the Mac's ffmpeg is an x86_64 build under Rosetta; Python default is 3.10.12 while onnxruntime 1.32 needs ≥ 3.11 and PyAV 19 needs ≥ 3.12 ([PyPI onnxruntime](https://pypi.org/pypi/onnxruntime/json), [PyPI av](https://pypi.org/pypi/av/json)).

### Inferences

**Risks (likelihood / impact / mitigation)** — percentages are judgement calls [UNVERIFIED]:
1. **Fan not found / too few shots (high / fatal for the demo).** Causes: face < 40 px in wide shots; back-of-head and profile views; coloured stage light and motion blur; phones/hands/sunglasses occluding. Expect recall well below benchmark numbers — plan for "a person who was filmed in ≥ 3 medium shots gets ≥ 4 segments" rather than "anyone in the crowd". Mitigate: demo footage shot in 4K by the team with medium/close crowd shots; index team + (with consent) jurors; "no match" UX that offers a generic event clip instead of an error; fall back to padding with B-roll.
2. **False positive — wrong person in someone's clip (medium / reputationally bad, privacy-relevant).** Mitigate: threshold ≥ 0.40 + track-level rule + "is this you?" confirmation grid; never auto-publish.
3. **Indexing too slow (medium / high).** 60 min of crowded 4K could take > 1 h if every face is embedded. Mitigate: quality gate, 1–2 fps, split across laptops, index only 10–20 min for the demo, start indexing by 16:00 at the latest and persist the index to a local `.npy` (delete after the event).
4. **ffmpeg filter-graph time sink (high / medium).** sendcmd timestamps, concat with mismatched SAR/fps/pixel formats, rotated phone video, VFR, HDR. Mitigate: normalise every segment to an intermediate (1080×1920, 30 fps, yuv420p, SAR 1) then concat; static crop first, moving crop second.
5. **Environment/install (medium / high at 10:00).** Python version, insightface compile, CoreML compile time, Rosetta ffmpeg. Mitigate: all on prep day (§10), identical env on all three laptops.
6. **Venue network (medium / high).** Mitigate: named tunnel + quick tunnel + hotspot + pre-rendered sample clips stored on phones for the pitch.
7. **Concurrency at judging (medium / medium).** Mitigate: queue position UI, identity cache, 2 workers, pre-rendered clips for jurors.
8. **Thermals/battery**: sustained indexing + rendering on a fanless MacBook Air throttles; use a MacBook Pro on mains power as the server [UNVERIFIED but standard].
9. **Licence/rules exposure**: buffalo_l NC weights; song copyright in exported MP4s; Cloudflare transit of selfies. Mitigate: declare all three; AuraFace swap path; "sound-ready" export.

**Time sinks to refuse**: getUserMedia live-guide UI, xfade/transitions, speed ramps, emotion models, vector DBs, Celery/Redis, automatic drop detection, CoreML tuning beyond a 20-minute A/B, blurring bystanders.

**Cut order (first to go → last)**: add-ons (choir → POV → sponsor) → emotion/aesthetic scoring → beat flashes/zoom pulses → multi-angle selfie → moving crop (use static per-segment crop) → automatic hook detection (manual cue) → shot detection (fixed windows) → Web Share (download link) → named tunnel (quick tunnel). **Never cut**: consent step, match confirmation, the 9:16 beat-cut MP4.

**Suggested checkpoints**: 12:00 selfie → list of matched timestamps printed in a terminal; 14:00 ugly end-to-end MP4 from the phone via tunnel (static crops, hard cuts); 17:00 moving crop + overlay + queue; 19:00 feature freeze, full footage indexed; 20:00 add-on demo or polish; 21:00 pitch video recorded as backup.

**Ownership split**: Dev A — indexer + matcher (face models, index, thresholds, scoring). Dev B — renderer (song analysis, cut plan, dense tracking → crop path, ffmpeg). Dev C — FastAPI, queue, mobile web, tunnel, QR, overlay graphics, then add-on.

**Minimal JSON contracts**

```jsonc
// (1) Indexer output — one file per event, loaded into RAM (embeddings in a side .npy, row-aligned)
{
  "event_id": "hackstage-demo",
  "model": {"det": "scrfd_10g", "rec": "w600k_r50", "dim": 512, "metric": "cosine"},
  "videos": [{"video_id": "v01", "path": "footage/v01.mp4", "duration_s": 312.4,
              "width": 3840, "height": 2160, "fps": 29.97, "rotation": 0}],
  "faces": [{"row": 0, "video_id": "v01", "t": 12.5, "bbox": [x, y, w, h],   // source pixels
             "kps": [[x,y],[x,y],[x,y],[x,y],[x,y]], "det": 0.83,
             "blur": 142.0, "yaw": 0.12, "track_id": "v01-0007"}],
  "tracks": [{"track_id": "v01-0007", "video_id": "v01", "t0": 11.0, "t1": 16.5,
              "rows": [0, 1, 2], "best_row": 1}]
}

// (2) Song analysis — computed once per song, cached
{
  "song_id": "hook-01", "path": "songs/hook-01.wav", "bpm": 128.0,
  "beats_s": [0.47, 0.94], "downbeats_s": [0.47, 2.34],
  "hook": {"start_s": 61.87, "end_s": 76.87},
  "slots": [{"i": 0, "start_s": 0.0, "dur_s": 3.75, "accent": "none"},
            {"i": 1, "start_s": 3.75, "dur_s": 1.875, "accent": "flash"},
            {"i": 3, "start_s": 7.5, "dur_s": 3.75, "accent": "drop"}]   // times relative to hook start
}

// (3) Web <-> API
// POST /api/jobs  (multipart: selfie=<jpeg>, consent=true, event_id, song_id) -> {"job_id": "j_8f3a"}
// GET  /api/jobs/{job_id}
{
  "job_id": "j_8f3a",
  "status": "queued|matching|selecting|rendering|done|no_match|error",
  "queue_pos": 2, "progress": 0.6,
  "matches": {"n_tracks": 7, "n_videos": 3, "thumbs": ["/media/j_8f3a/t0.jpg"]},
  "result": {"mp4_url": "/media/j_8f3a/clip.mp4", "silent_url": "/media/j_8f3a/clip_silent.mp4",
             "duration_s": 15.0, "expires_at": "2026-12-12T21:30:00Z"},
  "error": null
}
// POST /api/jobs/{job_id}/confirm {"ok": true}   (optional "is this you?" gate)
// DELETE /api/jobs/{job_id}                      (erase selfie, embedding, outputs)

// (4) Matcher -> Renderer (render spec; the renderer needs nothing else)
{
  "job_id": "j_8f3a", "song_id": "hook-01",
  "output": {"w": 1080, "h": 1920, "fps": 30, "overlay_png": "brand/overlay.png"},
  "segments": [{"slot": 0, "video_id": "v01", "src_start_s": 11.2, "dur_s": 3.75,
                "score": 0.81, "target_hint": {"t": 12.5, "bbox": [x, y, w, h]},
                "query_rows": [0, 1]}]
  // renderer adds per segment: "crop": {"w": 1214, "h": 2160, "path": [{"t": 0.0, "x": 880, "y": 0}]}
}
```

### Gaps
- All likelihoods and time estimates are judgement calls, not sourced data.
- No source quantifies face-recognition recall for concert footage; the "≥ 3 medium shots" expectation must be validated on the team's own test footage.

---

## 10. What can be prepared before the event (no project code)

### Takeaway
Everything environmental can and should be done on prep day: a native arm64 toolchain, a Python 3.12 env with pinned packages, all model weights pre-downloaded and warm-started, the tunnel and domain configured, test footage and songs shot/collected, and speed checked with throwaway one-liners. The team's Mac currently has two concrete problems to fix: ffmpeg is an Intel build under Rosetta, and the default Python is 3.10.

### Cited Findings
- **[VERIFIED-LOCAL]** machine: Apple M1 Pro (8 performance + 2 efficiency cores), 16 GB RAM, macOS 27.0, 124 GB free disk; `/usr/local/bin/ffmpeg` is **x86_64** (Rosetta) while `/opt/homebrew/bin/brew` (arm64 Homebrew) also exists; `python3` = miniforge arm64 Python 3.10.12; `cv2`, `onnxruntime`, `insightface`, `cloudflared`, `uv` are not installed; no `~/.insightface/models`.
- Version/compatibility facts: onnxruntime 1.32.0 needs Python ≥ 3.11; av (PyAV) 19.0.2 needs ≥ 3.12; uniface 4.4.1 needs ≥ 3.11, < 3.15; insightface 2.1 needs ≥ 3.10 and has no macOS arm64 wheel; opencv-python 5.1.0.95 and faiss-cpu 1.16.1 have macOS 15 arm64 wheels. — PyPI JSON: [onnxruntime](https://pypi.org/pypi/onnxruntime/json), [av](https://pypi.org/pypi/av/json), [uniface](https://pypi.org/pypi/uniface/json), [insightface](https://pypi.org/pypi/insightface/json), [opencv-python](https://pypi.org/pypi/opencv-python/json), [faiss-cpu](https://pypi.org/pypi/faiss-cpu/json)
- YuNet's default model is now `face_detection_yunet_2026may.onnx` with dynamic input and notes about OpenCV 5.x's ONNX Runtime engine; the older fixed-shape `2023mar` file targets OpenCV 4.x. — [opencv_zoo YuNet](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet)
- CoreML EP: compiled-model cache via `ModelCacheDirectory`; warm-up needed. — [ORT CoreML EP docs](https://onnxruntime.ai/docs/execution-providers/CoreML-ExecutionProvider.html), [nativeORT vignette](https://cran.r-project.org/web/packages/nativeORT/vignettes/BenchmarkPerformance.html)
- Named tunnel prerequisites (domain on Cloudflare, `cloudflared tunnel login/create/route dns`). — [Cloudflare docs](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/get-started/create-local-tunnel/)

### Inferences

**Environment (same on all three laptops; commands are suggestions, package versions as of 7 Dec 2026)**
```bash
xcode-select --install                                  # compiler for insightface's Cython ext
/opt/homebrew/bin/brew install ffmpeg cloudflared uv    # native arm64 ffmpeg; then make sure
which ffmpeg && file -L "$(which ffmpeg)"               # -> must say arm64, not x86_64 (fix PATH order)
uv venv --python 3.12 ~/hackstage-env && source ~/hackstage-env/bin/activate
uv pip install "numpy" "opencv-python" "onnxruntime" "insightface" "huggingface_hub" \
               "fastapi" "uvicorn[standard]" "python-multipart" "pillow" "qrcode[pil]" \
               "librosa" "soundfile" "scenedetect" "torch" "torchaudio" "beat-this"
# optional: "uniface[cpu]" (alt. wrapper incl. AuraFace), "mlx-vlm" (POV add-on), "demucs", "transformers"
uv pip freeze > ~/hackstage-requirements.txt            # pin; copy to the other two laptops
```
- OpenCV 5.x is a major-version change (new DNN engine); if anything from memory-era 4.x tutorials breaks, pin `opencv-python<5` [UNVERIFIED that breakage exists — just be aware].
- If `insightface` fails to build: use `uniface[cpu]` or raw ONNX files from `immich-app/buffalo_l`.

**Weights to pre-download** (so the venue network is irrelevant)
```bash
python -c "from insightface.app import FaceAnalysis; a=FaceAnalysis(name='buffalo_l'); a.prepare(ctx_id=-1, det_size=(640,640))"   # -> ~/.insightface/models/buffalo_l  [NC weights]
python -c "from huggingface_hub import snapshot_download; snapshot_download('fal/AuraFace-v1', local_dir='models/auraface')"         # Apache-2.0
# YuNet + SFace .onnx: download from the opencv_zoo repo pages (git-lfs files)
beat_this some_song.mp3 -o some_song.beats        # downloads the "final0" checkpoint on first run
python -c "import demucs.pretrained as p; p.get_model('htdemucs')"   # only if the choir add-on is planned
# VLM (optional): python -m mlx_vlm.generate --model <mlx-community Qwen3-VL 4B 4-bit repo> --image test.jpg --prompt "title?"
```

**Speed tests (throwaway one-liners, not project code)**
```bash
# Detection + embedding per frame, CPU vs CoreML (run on a real crowd frame; ignore the first runs)
python - <<'PY'
import cv2, time, sys
from insightface.app import FaceAnalysis
img = cv2.imread(sys.argv[1] if len(sys.argv) > 1 else "crowd.jpg")
for prov in (["CPUExecutionProvider"], ["CoreMLExecutionProvider", "CPUExecutionProvider"]):
    for size in (640, 1280):
        app = FaceAnalysis(name="buffalo_l", allowed_modules=["detection", "recognition"], providers=prov)
        app.prepare(ctx_id=-1, det_size=(size, size))
        for _ in range(3): faces = app.get(img)
        t = time.perf_counter(); [app.get(img) for _ in range(10)]
        print(prov[0], size, f"{(time.perf_counter()-t)/10*1000:.0f} ms/frame", len(faces), "faces")
PY
# Decode/sampling speed on a real phone clip
time ffmpeg -hide_banner -loglevel error -i clip4k.mov -vf "fps=2,scale=1920:-2" -f rawvideo -pix_fmt bgr24 /dev/null
# Final encode speed
time ffmpeg -y -t 15 -i clip4k.mov -vf "crop=ih*9/16:ih,scale=1080:1920,fps=30" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -an /tmp/o.mp4
```
- Record: ms/frame at 640 and 1280, faces found, CPU vs CoreML → decide provider and `det_size` before the event. Also eyeball similarity scores: selfie vs own face in footage vs strangers → initial threshold.

**Other legitimate prep**
- **Test footage**: shoot 10–20 min in 4K/30 (and one 1080p/60 clip) with the team in a crowd-like setting — wide, medium and close shots, dim/coloured light, some occlusion; include every team member in ≥ 5 shots. Obtain written consent from everyone identifiable. Also 5–10 photos. This doubles as the demo dataset and the threshold-calibration set.
- **Song**: obtain a track with clear rights (label partner's track with permission, or royalty-free); note BPM and hook start by ear; run `beat_this` on it.
- **Tunnel**: buy/attach a domain to Cloudflare, `cloudflared tunnel login && cloudflared tunnel create hackstage && cloudflared tunnel route dns hackstage clip.<domain>`; test from a phone on mobile data against any hello-world server.
- **Phones**: test on the team's own iPhone + Android (in the native camera QR scanner and in Safari/Chrome): `<input capture="user">`, mp4 download, `navigator.canShare({files})` on a public demo page (e.g. the web.dev share demo).
- **Assets** (not code): 1080×1920 transparent PNG overlay, logo, fonts, pitch slide with a QR placeholder, consent copy text, sponsor logo files for the add-on.
- **Paper artefacts**: the JSON contracts in §9, endpoint list, filter-graph sketch, cut-plan template, task split and checkpoint schedule. Design documents are not code, but **confirm with the organisers** whether pre-written specs/pseudocode are acceptable — the rule text was not available to this research.
- **Declaration list** for the submission: onnxruntime (MIT), InsightFace code (MIT) + buffalo_l weights (**non-commercial research licence**), AuraFace (Apache-2.0), OpenCV (Apache-2.0), ffmpeg, PySceneDetect (BSD-3), beat_this (MIT), librosa (ISC), FastAPI, cloudflared (Apache-2.0), optional mlx-vlm (MIT) + the VLM weights, optional Demucs (MIT); no cloud AI API touches faces, selfies or voices.

### Gaps
- The exact HACKSTAGE rule wording on pre-event preparation (specs, pseudocode, shell one-liners) was not available; "legal" here follows the brief's own framing.
- None of the pip installs or weight downloads were executed during this research (downloads were out of scope without the user's go-ahead), so install success on macOS 27 / Python 3.12 is unconfirmed — do it early on prep day.
- The benchmark one-liner above is untested; `allowed_modules` and `providers` are `FaceAnalysis` keyword arguments as I remember them from insightface 0.7.x — check against v2.1.
