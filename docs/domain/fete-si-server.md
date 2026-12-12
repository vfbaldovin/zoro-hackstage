# Fețe pe video + server GPU (verdict pentru azi)

Cercetare: 12 dec 2026, făcută în ~12 minute. Completează `stack-final.md` și nu repetă ce scrie acolo. Diferența față de documentul acela: acum avem **video 1080p/4K (~10 GB) + câteva sute de poze**, iar procesarea rulează pe **un server GPU închiriat de echipă**, nu pe M1 Pro.
Legendă: **[V]** = confirmat azi dintr-o sursă (link inline) · **[N]** = neverificat (din memorie sau estimare) · **[NC]** = ponderi cu licență necomercială.

---

## Pe scurt

| Ce | Alegere | Rezervă | Cost |
|---|---|---|---|
| Detector | **SCRFD-10G** (din `buffalo_l`) la `det_size=1280` pe cadre 1080p, pe GPU | RetinaFace-R50, doar pentru re-verificarea cadrelor fără detecții | 0 |
| Recunoaștere | **ArcFace R50 `w600k_r50`** (`buffalo_l`) [NC] + **AdaFace IR-101 WebFace12M** pentru fuziunea scorurilor, dacă e timp | `antelopev2` (R100 Glint360K) [NC] | 0 |
| Video | Decodare NVDEC la **5 fps** → detecție → **ByteTrack** (MIT, din `supervision`) → **șablon per track ponderat după calitate** → potrivire set-la-set cu selfie-urile | IoU tracker scris de mână (~40 de linii) | 0 |
| Framework | **pachetul `insightface` (`FaceAnalysis`) + `onnxruntime-gpu`**; tracking-ul și agregarea le scriem noi | `uniface` (MIT) | 0 |
| SDK comercial | **Nu.** Niciunul nu e realist azi | — | — |
| Server | **RunPod Secure Cloud, 1× L40S 48 GB, regiune EU** (EU-RO-1 / EU-SE-1 / EU-CZ-1 / EU-FR-1 / EU-NL-1), 16 vCPU, 94 GB RAM + network volume de 300 GB | Scaleway L40S-1-48G (Paris, €1,40/h): furnizor european, poveste GDPR mai curată | **~$185 calcul + ~$20 stocare ≈ $205 pe 7 zile** |
| Expunere | **Cloudflare Tunnel** `cloudflared` → `api.peachplease.com` → `uvicorn :8000` | proxy RunPod `https://<pod>-8000.proxy.runpod.net` | 0 |

Recall estimat pentru mire și mireasă: **~90–95% din track-urile cu fața vizibilă ≥ 40 px și cel mult semi-profil**; **~60–75% din toate aparițiile**, pentru că spatele capului, profilul complet și cadrele cu blur puternic nu pot fi recunoscute [N]. Cifrele se confirmă cu procedura de 30 de minute de mai jos.

---

## 1. Modelul de fețe pe video

### 1a. Detectoare

Numerele de pe WIDER FACE nu se compară direct între ele: scala de test, single- vs multi-scale și split-ul (val/test) diferă de la o lucrare la alta.

| Detector | WIDER easy / medium / hard | Viteză GPU | Licență / ponderi | Verdict |
|---|---|---|---|---|
| **SCRFD-10G** (în `buffalo_l` și `antelopev2`) | 95,16 / 93,87 / **83,05** la VGA ([model zoo](https://github.com/deepinsight/insightface/tree/master/model_zoo)) | ~4–8 ms/cadru la 1280 pe L40S [N] | [NC]; ONNX gata de folosit | **primar** |
| SCRFD-34G | 96,06 / 94,92 / **85,29** ([model zoo](https://github.com/deepinsight/insightface/tree/master/model_zoo)); +3,86 AP hard față de TinaFace și de >3× mai rapid ([paper](https://arxiv.org/pdf/2105.04714)) | ~2× SCRFD-10G [N] | [NC]; ONNX-ul nu e în pachete, trebuie căutat sau exportat [N] | doar dacă găsiți ONNX-ul în 10 min |
| RetinaFace-R50 | 96,5 / 95,6 / **90,4** (multi-scale, rezoluție originală) ([model zoo](https://github.com/deepinsight/insightface/tree/master/model_zoo)) | ~3–5× mai lent decât SCRFD-10G [N] | MIT (cod) / ponderi [NC] | rezervă pentru cadrele fără detecții |
| YOLOv5x6-Face / YOLO5Face | 95,8 / 94,9 / 90,5 (test) ([paper](https://arxiv.org/pdf/2105.12931)) | rapid | GPL-3.0 [N] | nu aduce nimic peste SCRFD azi |
| YOLOv8/YOLO11/YOLO26-face | nu există cifre oficiale pe protocolul WIDER. Exemplu: YOLO26l are mAP50 0,801, dar „nu e protocolul oficial” ([HF](https://huggingface.co/uralman/yolo26l-widerface)) | rapid | **AGPL-3.0** | nu |
| TinaFace | ~AP hard sub SCRFD-34G ([paper SCRFD](https://arxiv.org/pdf/2105.04714)) | lent (de 3× mai lent decât SCRFD-34G) | Apache-2.0 [N] | nu |
| Detectoare 2025–2026 | nu am găsit un detector nou cu ponderi publice care să bată ~90–92 hard pe protocolul oficial | — | — | — |

**Important pentru 4K:** `FaceAnalysis` folosește implicit `det_size=(640,640)`. Un cadru 4K redus la 640 face o față de 80 px să ajungă la ~13 px, adică pierdută. Folosiți **`det_size=(1280,1280)` pe cadre scalate la 1920 px** (cu `scale_cuda` în ffmpeg). Pentru cadrele largi de mulțime, adăugați **tiling 2×2** pe 4K [N].

### 1b. Recunoaștere

| Model | Benchmark | Ponderi descărcabile | Licență | Verdict |
|---|---|---|---|---|
| **ArcFace R50 `w600k_r50`** (`buffalo_l`) | IJB-C(E4) **97,25**, MR-All **91,25** ([model zoo](https://github.com/deepinsight/insightface/tree/master/model_zoo)) | ONNX, se descarcă automat | [NC] | **primar** |
| ArcFace R100 Glint360K (`glintr100`, din `antelopev2`) | MR-All **90,66**, deci nu e mai bun decât R50 WebFace600K ([model zoo](https://github.com/deepinsight/insightface/tree/master/model_zoo)) | ONNX | [NC] | nu merită schimbat |
| **AdaFace IR-101 WebFace12M** | IJB-C 1e-4 **97,66**; TinyFace rank-1 ~72,3 ([repo](https://github.com/mk-minchul/AdaFace)). Proiectat pentru fețe de calitate slabă | PyTorch pe HF prin CVLFace ([HF](https://huggingface.co/minchul/cvlface_adaface_ir101_webface12m)) | tag MIT pe HF; trebuie respectată și licența dataset-ului WebFace ([card](https://huggingface.co/minchul/cvlface_adaface_vit_base_kprpe_webface4m)) | **al doilea model**, cu fuziune de scor; **norma embedding-ului e un scor de calitate gratuit** |
| AdaFace ViT-B KP-RPE (CVLFace) | mai robust la poză și scală ([CVPR 2024](https://arxiv.org/abs/2403.14852)) | HF, `custom_code` | MIT (tag) | doar dacă IR-101 merge în <30 min |
| TopoFR R200 | IJB-C 1e-4 **97,84** (Glint360K) ([paper](https://arxiv.org/pdf/2410.10587)) | ModelScope `facechain/face_module/TopoFR` | neclar [N] | nu azi (risc de setup) |
| TransFace-L | IJB-C 1e-4 97,61 ([repo](https://github.com/DanJun6737/TransFace)) | da | neclar [N] | nu |
| UniFace R200 | 97,91 conform tabelului TopoFR | nu am găsit ponderi | — | nu |

**Concluzie:** câștigul real pe footage de nuntă nu vine din +0,3 puncte IJB-C. Vine din **agregarea per track** și din **detecția la rezoluție mare**. `buffalo_l` ajunge. Adăugați AdaFace doar dacă procedura de validare arată ratări pe fețe mici sau blurate.

### 1c. Pipeline-ul pe video

| Pas | Alegere concretă |
|---|---|
| Decodare | `ffmpeg -hwaccel cuda -hwaccel_output_format cuda -i in.mp4 -vf "fps=5,scale_cuda=1920:-2,hwdownload,format=nv12" -f rawvideo pipe:` (sau PyAV). **5 fps** e suficient pentru găsire. Montajul folosește timestamp-urile, nu cadrele extrase |
| Tăieturi de scenă | `ffmpeg -vf "select='gt(scene,0.3)',showinfo"` sau `scdet`. Tracking-ul se resetează la fiecare tăietură |
| Tracking | **ByteTrack** ([repo original](https://github.com/ifzhang/ByteTrack), MIT [N]) prin `supervision.ByteTrack` (MIT [N]). **Nu folosiți BoxMOT: e AGPL-3.0** ([repo](https://github.com/mikel-brostrom/boxmot)). BoT-SORT și OC-SORT nu aduc mare lucru pe fețe la 5 fps |
| Calitate per cadru | `q = det_score × min(1, latura_feței/80) × frontalitate`. Frontalitatea vine din cele 5 landmark-uri (simetria ochi–nas). Opțional, înmulțiți cu norma AdaFace. CR-FIQA ([repo](https://github.com/fdbtrs/cr-fiqa)) e mai bun, dar e doar PyTorch, iR100 și fără ONNX, deci nu azi |
| Șablon per track | top-K=5 cadre după `q` → media embedding-urilor normalizate, ponderată cu `q` → re-normalizare L2 |
| Enrolment | 5–10 selfie-uri din unghiuri diferite pentru fiecare persoană → **fiecare păstrat separat** (nu medie) + o medie globală |
| Scor set-la-set | `s = max(cos(șablon_track, medie_enrol), max_i cos(șablon_track, selfie_i))`. Acceptare: `s ≥ T` **și** cel puțin 2 cadre din track au individual `≥ T−0,05` |
| Prag inițial (`w600k_r50`) | Accept **≥ 0,40**, zonă gri 0,28–0,40 (afișată pentru confirmare), respins < 0,28 [N]. **Calibrare:** vezi procedura |
| Îmbogățirea enrolment-ului | după prima trecere, adăugați în enrolment 3–5 șabloane de track cu `s ≥ 0,55`, din footage-ul nunții (lumină, machiaj, voal). De obicei crește vizibil recall-ul pe profil [N] |
| Stocare | se stochează **doar** track-urile potrivite cu cei doi miri. Embedding-urile invitaților rămân în RAM pe durata jobului și sunt șterse la final |

**Volum și timp estimat** [N]: 10 GB ≈ 1–2 h de footage (4K ~50 Mbps, 1080p ~10–15 Mbps) → la 5 fps ≈ 20–35 mii de cadre. Pe L40S, cu SCRFD-10G la 1280 (~6 ms) și recunoaștere în batch (~1 ms/față), totalul e **~10–25 min pentru tot setul**, limitat de decodare și de CPU-ul de pre-procesare, nu de GPU. Pornește în fundal cât timp lucrați la altceva.

### 1d. Framework-uri gata făcute

| Framework | Ce face | Video + tracking? | Timp până merge corect azi | Verdict |
|---|---|---|---|---|
| **`insightface` (pip) `FaceAnalysis`** | detect + landmarks + embedding, ONNX, GPU prin `onnxruntime-gpu` | nu (scriem noi ~150 de linii) | **15–30 min** | **primar** |
| `uniface` (MIT) | wrapper peste SCRFD/ArcFace/AuraFace | nu | 15 min | rezervă |
| deepface | wrapper peste multe modele, API simplu | nu, merge cadru cu cadru, lent [N] | 20 min | nu (control slab asupra batch-ului și GPU) |
| CompreFace (Apache-2.0, Docker) | server REST de recunoaștere pe imagini, self-hosted | nu | 30–60 min | nu: e doar pentru imagini și adaugă un hop HTTP per cadru |
| facenet-pytorch | MTCNN + InceptionResNet (VGGFace2) | nu | 15 min | nu: modele mai slabe decât ArcFace |
| FaceXZoo | framework de antrenare | nu | ore | nu |

### 1e. SDK-uri comerciale self-hosted

| Vendor | Trial | Realist azi? |
|---|---|---|
| Luxand FaceSDK | **5 zile fără card** sau 14 zile cu card (apoi $99/lună) ([trial](https://www.luxand.com/facesdk/trial/)) | tehnic da, dar acuratețea nu e demonstrată peste ArcFace [N] → **nu** |
| 3DiVi Face SDK | trial gratuit, ~$24,99/lună ([Capterra](https://www.capterra.com/p/10041612/3DiVi-Face-SDK-API/)) | posibil, dar integrarea durează câteva ore |
| Paravision, Corsight, NEC, Innovatrics SmartFace, Neurotechnology VeriLook | prin echipa de vânzări, NDA, licență cu cheie [N] | **nu** (zile, nu ore) |

**Verdict:** niciun SDK plătit nu merită azi. Modelele open-source din topul NIST/IJB-C sunt la nivelul lor pentru acest demo.

### 1f. Procedura de validare în 30 de minute

1. **(5 min) Setul de test.** Alegeți 3 clipuri (dans în mulțime 4K, ceremonie, lumină slabă seara), fiecare de 1–2 minute, plus 30 de poze. Enrollment: selfie-urile mirilor.
2. **(10 min) Rulare.** Rulați pipeline-ul la 5 fps. Exportați un **grid HTML cu cel mai bun crop al fiecărui track**, sortat după scor, cu `s`, mărimea feței și `q` afișate.
3. **(10 min) Etichetare manuală.** Doi oameni marchează fiecare track: `mire` / `mireasă` / `altcineva` / `nerecunoscut`. Calculați:
   - **recall** = track-uri corecte ≥ T / total track-uri cu mirii (doar cele cu fața ≥ 40 px);
   - **false accepts** = invitați ≥ T (trebuie să fie **0**).
4. **(5 min) Fixarea pragului.** `T = max(scor_invitat) + 0,03`. Dacă recall-ul < 85%: (a) creșteți `det_size` sau activați tiling; (b) adăugați AdaFace și fuzionați `s = 0,5·s_arc + 0,5·s_ada`; (c) faceți îmbogățirea enrolment-ului. Repetați pasul 2 doar pe track-urile ratate.

Bonus: distribuția scorurilor invitaților e **bimodală față de cea a mirilor**. Histograma `s` peste toate track-urile arată „valea” în 1 minut, fără etichete.

---

## 2. Serverul GPU (7 zile, EU, pornit în mai puțin de o oră)

### 2a. Comparație

Prețurile sunt fără TVA și pentru on-demand. Paginile se contrazic des, deci verificați în consolă înainte de comandă.

| Furnizor | GPU relevant și preț/oră | ~7 zile (168 h) | DC în UE | Timp până rulează | Stocare persistentă | Porturi / HTTPS | Verdict |
|---|---|---|---|---|---|---|---|
| **RunPod Secure Cloud** | L40S **$1,09**; RTX 6000 Ada $1,09; RTX 4090 $0,89; L4 $0,69; A6000 $0,69; A100 80GB $2,09 ([pricing](https://www.runpod.io/pricing)) | L40S **~$183** | EU-RO-1, EU-CZ-1, EU-FR-1, EU-NL-1, EU-SE-1 ([blog](https://www.runpod.io/blog/runpod-global-networking-expansion)) | **~5 min** (card, imagine gata) | network volume $0,07/GB/lună ([pricing](https://www.runpod.io/pricing)) | proxy HTTPS cu **timeout de 100 s**; TCP pe IP public, port mapat ([docs](https://docs.runpod.io/pods/configuration/expose-ports)) | **recomandat** |
| RunPod Community | L40S $0,79; 4090 $0,34 | ~$133 / $57 | variabil | 5 min | — | IP-ul se poate schimba | nu (host-uri terțe, poveste GDPR slabă) |
| **Scaleway** | L4 **€0,75**; L40S **€1,40**, per minut ([L40S](https://www.scaleway.com/en/l40s-gpu-instance/), [pricing](https://www.scaleway.com/en/pricing/gpu/)) | L40S **~€235** | Paris PAR2 (L4 și în WAW2) | 15–30 min; **cota GPU pentru un cont nou poate cere aprobare** [N] | Block Storage | VM complet, IP public | **rezervă** (furnizor UE) |
| OVHcloud | L4 €0,75; L40S €1,40 (Gravelines) ([prețuri](https://www.ovhcloud.com/en-ie/public-cloud/prices/)) | ~€235 | Gravelines (FR) | 30+ min, cont și cotă [N] | Block Storage | VM, IP public | ok, dar mai lent la pornire |
| Hetzner | **GEX44 nu mai apare pe pagină**. GEX45 (RTX PRO 4000 Blackwell 24 GB): **€0,3429/h** + **setup €209**. GEX63 (RTX PRO 6000 96 GB): €1,60/h + setup €999 ([GPU](https://www.hetzner.com/gpu)) | GEX45 ≈ €58 + €209 = **€267** | HEL1 / FSN1 | dedicat: livrare în ore sau zile [N] | NVMe local | IP public | **nu** (setup scump, pornire lentă) |
| Verda (ex-DataCrunch, FI) | L40S ~$1,37; RTX 6000 Ada ~$1,04 ([GPU instances](https://verda.com/gpu-instances)) | ~$230 | Finlanda | 10–20 min [N] | da | VM, IP public | alternativă UE bună |
| Lambda | A6000 ~$0,80–1,09; regiune `europe-central-1` (DE) ([docs](https://docs.lambda.ai/public-cloud/on-demand/)) | ~$150–185 | Germania | des **sold out** | da | VM | nesigur |
| Vast.ai | 4090 de la ~$0,11 (spot, marketplace) ([gpuperhour](https://gpuperhour.com/providers/vastai/rtx-4090)) | ~$20–80 | depinde de host | 5–10 min | variabil | variabil | **nu** (host necunoscut primește fețele) |
| Paperspace (DigitalOcean) | A6000 ~$1,89 ([tracker](https://gpuperhour.com/providers/paperspace/rtx-a6000)); AMS1 neclar pentru A6000 ([docs](https://docs.digitalocean.com/products/paperspace/machines/details/availability)) | ~$320 | Amsterdam (?) | — | da | VM | nu |
| Genesis Cloud | 4090 ~$0,55, H100 ~$1,60 (agregator) ([Spheron](https://www.spheron.network/blog/genesis-cloud-pricing-2026-eu-h100-cost/)) | ~$90 | NO/FR/ES/FI (neconfirmat) | cont + verificare [N] | da | VM | nesigur azi |
| Contabo | fără GPU on-demand relevant [N] | — | — | — | — | — | nu |

### 2b. De ce L40S

- **48 GB VRAM:** InsightFace (~1–2 GB) + AdaFace (~1 GB) + un VLM local de tip Qwen3-VL-8B în bf16 (~18–20 GB) încap simultan. Pe 24 GB (4090/L4) VLM-ul ar trebui cuantizat.
- **NVENC/NVDEC:** arhitectura Ada are **până la 3 encodere** per GPU; L40S și RTX 6000 Ada le au pe toate 3 active, RTX 4090 are doar 2 ([Tom's Hardware](https://www.tomshardware.com/news/nvidia-increases-concurrent-nvenc-sessions-on-consumer-gpus), [NVIDIA blog](https://developer.nvidia.com/blog/?p=59492)). Plăcile de datacenter nu au limită de sesiuni; GeForce are **8 sesiuni per sistem** ([NVENC note 12.2](https://docs.nvidia.com/video-technologies/video-codec-sdk/12.2/nvenc-application-note/index.html)). Codec-uri: H.264, HEVC 8/10-bit, AV1 la encode; **decodare HEVC 4K 10-bit (iPhone) și H.264 4K cu NVDEC** ([NVENC note 13](https://docs.nvidia.com/video-technologies/video-codec-sdk/13.0/nvenc-application-note/)). L40S are 3 NVDEC [N].
- **CPU:** 16 vCPU și 94 GB RAM la RunPod. Filtrele ffmpeg (`lut3d`, `overlay`, `noise`, crop dinamic) rulează pe CPU și sunt adevărata limită la randare, nu encoder-ul.
- **Față de M1 Pro** [N]: NVENC Ada face H.264 1080p la ~500–900 fps per encoder (preset p4), față de ~150–250 fps cu `h264_videotoolbox` pe M1 Pro. Decodarea 4K HEVC: NVDEC ~150–300 fps vs ~60–120 fps. **Un clip vertical de 30 s se randează în ~5–15 s pe server (vs ~10–25 s pe M1), iar pe server pot rula 3–6 randări în paralel.** Indexarea celor 10 GB: ~15–25 min pe L40S, față de câteva ore pe M1 Pro (CPU/CoreML).

### 2c. Pașii de pornire (RunPod, ~45 min în total)

1. **(5 min)** runpod.io → cont + card → **Pods → Deploy → Secure Cloud**. Filtru `Security & compliance` / regiune EU (EU-RO-1 sau EU-SE-1, cea unde există L40S liber).
2. **Network volume** de 300 GB în **același DC** (`/workspace`). Rămâne după oprirea pod-ului.
3. **Template:** `RunPod PyTorch` (CUDA 12.x, Ubuntu 22.04/24.04). **Env:** `NVIDIA_DRIVER_CAPABILITIES=all` (fără `video`, NVENC/NVDEC nu sunt montate în container ([NVIDIA Dynamo](https://docs.nvidia.com/dynamo/multimodal/video-decode-gpu-requirements))). **Porturi:** HTTP `8000`, TCP `22`. Container disk 50 GB.
4. **(10 min) Verificare:**
   ```bash
   nvidia-smi
   apt-get update && apt-get install -y ffmpeg rsync
   ffmpeg -hide_banner -encoders | grep nvenc
   ffmpeg -hide_banner -f lavfi -i testsrc2=size=3840x2160:rate=30 -t 10 -c:v hevc_nvenc -preset p4 /tmp/t.mp4
   ffmpeg -hide_banner -hwaccel cuda -i /tmp/t.mp4 -f null -   # trebuie să arate sute de fps
   ```
   Dacă ffmpeg-ul din apt nu are `*_nvenc`, folosiți o imagine/ffmpeg compilat cu `--enable-nvenc --enable-cuvid` [N].
5. **(10 min) Mediul Python:**
   ```bash
   cd /workspace && python -m venv .venv && . .venv/bin/activate
   pip install insightface onnxruntime-gpu supervision fastapi "uvicorn[standard]" opencv-python-headless numpy av
   python -c "import onnxruntime as o; print(o.get_available_providers())"   # trebuie CUDAExecutionProvider
   python -c "from insightface.app import FaceAnalysis as F; a=F('buffalo_l',providers=['CUDAExecutionProvider']); a.prepare(0,det_size=(1280,1280))"
   ```
6. **Urcarea celor 10 GB (porniți-o PRIMA, în paralel cu restul).** `rsync -avP --partial -e "ssh -p <PORT_TCP>" ./footage/ root@<IP>:/workspace/footage/`. La 50 Mbps upload durează ~27 min; la 200 Mbps ~7 min. Alternativ, `runpodctl send` (peer-to-peer) sau `rclone` dintr-un drive. **Nu urcați prin Cloudflare:** planul gratuit limitează body-ul unei cereri la **100 MB** [N]. Upload-ul din aplicație trebuie făcut **pe bucăți (chunked)**.
7. **(5 min) FastAPI:**
   ```bash
   uvicorn app:app --host 0.0.0.0 --port 8000 --workers 1   # un singur proces deține modelul GPU; joburile merg într-o coadă internă
   ```
   Joburile lungi (indexare, randare) sunt **asincrone + polling**: atât proxy-ul RunPod, cât și Cloudflare taie cererile după ~100 s.
8. **(10 min) Domeniul `peachplease.com` cu Cloudflare Tunnel** (fără porturi publice):
   ```bash
   curl -L -o /usr/local/bin/cloudflared https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 && chmod +x /usr/local/bin/cloudflared
   cloudflared tunnel login                       # deschide URL-ul pe laptop, alegeți zona peachplease.com
   cloudflared tunnel create peach
   cloudflared tunnel route dns peach api.peachplease.com
   nohup cloudflared tunnel run --url http://localhost:8000 peach > /workspace/cf.log 2>&1 &
   ```
   Alternativ: token de tunel creat din dashboard → `cloudflared tunnel run --token …`. Rezervă: `https://<POD_ID>-8000.proxy.runpod.net`.
9. **Igienă:** autentificare pe API (token în header), `tmux`, scripte și cod pe `/workspace`. **Opriți pod-ul după demo**; volumul costă în continuare până la ștergere.

**Cost pe 7 zile** (L40S, rulând non-stop): 168 × $1,09 = **$183** + volum 300 GB ≈ **$5–20** (rata de $0,07/GB/lună, pro-rata) → **~$190–205**. Dacă pod-ul e oprit noaptea, costul scade proporțional.

### 2d. GDPR

- RunPod publică un **DPA standard** care acoperă EU GDPR / UK GDPR ([DPA](https://www.runpod.io/legal/data-processing-agreement)) și are un trust center cu SOC 2 Type 2 și ISO 27001 ([trust](https://trust.runpod.io/)). Un DPA negociat se oferă doar de la ~$3.000/lună în sus ([docs](https://docs.runpod.io/references/security-and-compliance)). RunPod este o companie din SUA, deci rămâne un risc teoretic de acces din afara UE (CLOUD Act) [N]. **Folosiți Secure Cloud** (DC-uri partenere), nu Community (host-uri individuale).
- Formularea pentru pitch: „procesarea fețelor rulează pe un GPU dedicat, închiriat de noi, într-un DC din UE; furnizorul este procesor cu DPA; nicio față nu ajunge la un API de recunoaștere terț; embedding-urile invitaților nu sunt stocate”.
- Dacă vreți povestea cea mai curată (furnizor european): **Scaleway** sau **Verda**, cu riscul unei porniri mai lente.

---

## Neverificat

1. Disponibilitatea L40S **acum** în regiunile EU ale RunPod. Dacă nu există, luați RTX 6000 Ada (tot $1,09) sau 4090 ($0,89).
2. Dacă `apt ffmpeg` din imaginea RunPod are `h264_nvenc`/`hevc_nvenc`, și dacă `NVIDIA_DRIVER_CAPABILITIES=all` e respectat pe RunPod.
3. Timpii reali: SCRFD-10G la 1280 pe L40S, decodarea NVDEC 4K HEVC, randarea unui clip de 30 s (cifrele din §2b sunt estimări).
4. Pragurile pentru `w600k_r50` pe footage-ul vostru (0,28 / 0,40 sunt puncte de pornire).
5. Licențele exacte: ByteTrack / `supervision` (MIT, din memorie), datele de antrenare AdaFace (WebFace), YOLO5Face (GPL).
6. Numărul exact de NVDEC pe L40S și dacă L40S suportă AV1 encode (la Ada da, în general).
7. Cota GPU pe un cont Scaleway sau OVH nou (pot cere aprobare manuală).
8. Hetzner: dacă GEX44 mai poate fi comandat (pagina arată acum GEX45) și timpul de livrare.
9. Limita de 100 MB per cerere pe Cloudflare Free (din memorie). Implementați upload-ul pe bucăți oricum.
10. Recall-ul estimat (90–95% pe track-urile cu fața vizibilă) se confirmă doar cu procedura din §1f.
