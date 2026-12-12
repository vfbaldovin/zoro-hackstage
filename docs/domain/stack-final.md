# Stack final — open source vs plătit, pas cu pas (verdict pentru azi)

Cercetare: 12 dec 2026, 12:30, făcută în ~12 minute. Pornește de la `docs/research/03_tech_stack_pipeline.md` și `07_feasible_features.md` și nu repetă ce scrie acolo.
Legendă: **[V]** = confirmat azi dintr-o sursă (link inline) · **[N]** = neverificat (din memorie sau estimare), de măsurat pe MacBook · **[NC]** = licență necomercială.

Regula de fond: povestea de privacy este **„recunoașterea feței rulează local; fețele celor fără selfie nu sunt stocate niciodată”**. Orice API cloud care primește cadre cu fețe (inclusiv ale trecătorilor) strică povestea. Fețele sunt date biometrice, iar trecătorii nu au dat consimțământ. De aici reiese regula pentru restul documentului: **cloud doar pentru text, muzică și metadate; niciun pixel cu fața unui trecător nu pleacă din laptop.**

---

## Pe scurt

| # | Pas | Alegere azi | Rezervă | Cost azi | Timp de instalare |
|---|---|---|---|---|---|
| 1 | Detecție + recunoaștere facială | **SCRFD-10G + ArcFace R50 (`buffalo_l`) local**, declarat [NC], dacă trece un test A/B de 30 min; altfel rămâne YuNet + SFace | YuNet + SFace (deja în cod); AuraFace ca înlocuitor cu licență curată | 0 € | 20–40 min |
| 2 | Alegerea momentelor | **Euristici locale** (claritate, mărimea feței, volum audio, mișcare, aliniere la beat) | Claude pe 1 cadru per moment, **doar după blurarea locală a tuturor fețelor nepotrivite** | 0 € (+ <1 $ dacă folosiți Claude) | 45 min |
| 3 | Beat, downbeat, drop | **beat_this** (MIT), rulat o singură dată pe melodie; **drop marcat manual** în JSON și verificat cu un vârf de energie RMS | librosa `beat_track` | 0 € | 10 min |
| 4 | Reîncadrare 9:16 pe persoană | **ffmpeg `crop` cu centrul feței netezit** (sendcmd), folosind detecțiile de la pasul 1 | crop static pe centrul feței, per cadru | 0 € | 30–60 min |
| 5 | Aspect profesionist | Tăieturi pe beat + **speed ramp pe drop** + 1 LUT + grain + light leak generat + carduri animate | fără LUT; doar `eq` + `curves` | 0 € | 60 min |
| 6 | Randare | **ffmpeg simplu** + overlay-uri PNG generate cu Pillow/HTML; encoder `h264_videotoolbox` | Remotion doar pentru end card (licență gratuită pentru ≤3 persoane) | 0 € | 0 (există deja) |
| 7 | Muzică | **Imn „Peach Please” generat cu AI** (Suno Pro sau ElevenLabs Music), etichetat AI | Lyria 3 prin Gemini API (0,04–0,08 $/piesă) sau o piesă Pixabay | ~10 $ | 20 min |
| 8 | Text | **`claude-opus-5-5`** (effort `low`), primește **doar metadate** | `claude-haiku-5-5` | <1 $ | 15 min |
| 8b | Voce TTS | **Fără.** | — | 0 | — |
| 9 | Infrastructură | M1 Pro + **coadă cu 2 workeri** + rezultate pre-randate pentru juriu + **tunel Cloudflare cu nume** | al doilea laptop pe LAN ca worker; ngrok plătit | 0–10 $ | 20 min |

**Total plătit azi: ~10–25 $.** Nu cumpărăm GPU în cloud, API-uri de recunoaștere facială sau API-uri de randare.

---

## 1. Detecție și recunoaștere facială în fotografii de mulțime

| Opțiune | Calitate pe fețe mici, blurate sau din profil | Viteză pe M1 Pro | Licență | Potrivire cu privacy | Verdict |
|---|---|---|---|---|---|
| **YuNet + SFace** (actual) | YuNet are WIDER-hard ~0,70–0,75 și detectează fețe de la ~10 px. SFace este un MobileFaceNet de 128-d, slab la poze din profil [N]. ([YuNet](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet), [SFace](https://github.com/opencv/opencv_zoo/tree/main/models/face_recognition_sface)) | foarte rapid pe CPU [N] | MIT / Apache-2.0 | local ✔ | **rezervă sigură**, deja funcționează |
| **SCRFD-10G + ArcFace R50 (`buffalo_l`)** | SCRFD-10G are WIDER-hard **82,8**. ArcFace R50 are CFP-FP **99,33**, IJB-C 97,25. ([uniface zoo](https://yakhyo.github.io/uniface/models/)) | ~30–60 ms/cadru la detecție, ~15–30 ms/față la recunoaștere [N] | ponderi **[NC]**: „non-commercial research purposes only” ([InsightFace](https://github.com/deepinsight/insightface)) | local ✔ | **primar, dacă e declarat** |
| AuraFace-v1 (R100) | CFP-FP 95,19, CPLFW 90,93: mai slab la profil decat R50 ([HF](https://huggingface.co/fal/AuraFace-v1)) | ~1,5× mai lent decât R50 [N] | Apache-2.0 | local ✔ | răspunsul pentru producție la întrebarea despre licență |
| antelopev2 (SCRFD + R100 Glint360K) | puțin peste R50 [N] | mai lent | [NC] | local ✔ | nu merită azi |
| AdaFace IR-101 / EdgeFace / TopoFR | AdaFace IJB-C 97,66 ([repo](https://github.com/mk-minchul/AdaFace)). Ar fi cel mai bun pe imagini de calitate slabă, dar se încarcă doar prin PyTorch și licența este neclară | — | NOASSERTION | local ✔ | **sari peste** (risc de setup) |
| AWS Rekognition | foarte bun [N]; 0,001 $/imagine la SearchFacesByImage ([preț](https://aws.amazon.com/rekognition/pricing/)) | latență de rețea | comercial | **✘ trimite fețele tuturor trecătorilor la AWS** | nu |
| Azure Face | identificarea este **Limited Access**, cu formular și aprobare Microsoft ([MS Learn](https://learn.microsoft.com/legal/cognitive-services/computer-vision/limited-access-identity)) | — | — | ✘ | **imposibil azi** |
| Face++ (Megvii) | bun [N] | rețea | comercial | ✘ trimite date biometrice în afara UE (art. 9 GDPR) | nu |
| Google | nu oferă API de identificare facială [N] | — | — | — | — |

**De ce nu folosim cloud:** pentru a găsi fanul trebuie să trimiți **toate fețele din toate cadrele**, deci și pe ale celor fără selfie. Asta înseamnă prelucrare de date biometrice fără temei legal (art. 9 GDPR) și transfer către un procesator terț. Promisiunea „fețele trecătorilor nu sunt stocate niciodată” devine falsă: Rekognition salvează vectorii faciali în colecții. Pe deasupra, regula hackathonului spune că datele personale nu intră în unelte AI fără temei legal.

**Răspunsul la întrebarea despre `buffalo_l` [NC]:** pentru un demo de hackathon, care e cercetare/prototip, fără vânzare, este acceptabil **dacă îl declarați explicit** în submission: „ponderi InsightFace, licență necomercială de cercetare; în producție AuraFace (Apache-2.0) sau o licență comercială InsightFace”. Interpretarea este a noastră, nu un aviz juridic [N]. Dacă juriul are un partener comercial (label-ul), riscul este de imagine, nu legal.

**Plan concret:** păstrați interfața `detect()` și `embed()`. La 13:30 rulați un A/B de 30 de minute pe 50 de poze reale cu echipa în mulțime: comparați recall@prag pentru YuNet+SFace și SCRFD+R50. Treceți la `buffalo_l` doar dacă recall-ul crește cu peste 10 puncte procentuale.

**Praguri** (similaritate cosinus, embedding-uri normalizate L2):

| Model | Respinge | Zonă gri (cere confirmarea fanului: „tu ești?”) | Acceptă |
|---|---|---|---|
| SFace | < 0,30 | 0,30–0,363 | **≥ 0,363**, pragul implicit din sample-ul OpenCV [N] |
| ArcFace R50 / AuraFace | < 0,25 | 0,25–0,40 | **≥ 0,40**; decizie per track: `max ≥ 0,45` sau `media top-3 ≥ 0,38` [N] |

Alte reguli de calitate: față ≥ 40 px (între 40 și 60 px se cere prag +0,05), scor de detecție ≥ 0,6. Detecția pe cadre late se face pe tile-uri la rezoluție întreagă. Scorul final este **maximul peste cele 3 unghiuri de selfie**. Pragul se calibrează pe loc: cel mai mare scor impostor + 0,03.

---

## 2. Alegerea momentelor din clipurile fanilor

| Opțiune | Calitate | Viteză / cost | Privacy | Verdict |
|---|---|---|---|---|
| **Euristici locale**: varianța Laplacianului (claritate), aria feței fanului, RMS audio (strigăte, drop), mișcare (diferența dintre cadre, `scdet`), ora (headliner > soundcheck) | bună pentru „e clar, e fanul, e energie” | ms per cadru, 0 € | ✔ local | **primar** |
| Gemini 3 Flash / Pro, video întreg | foarte bună la „ce se întâmplă” | ~0,50 $/1M tokeni input la Flash, prețul variază între snapshot-uri ([preț](https://ai.google.dev/gemini-api/docs/pricing)) | ✘ urcă video întreg, cu toți trecătorii | nu |
| Twelve Labs Marengo / Pegasus | foarte bună la căutare în video | ~0,042 $/min indexare, ~0,029 $/min analiză ([preț](https://twelvelabs.io/pricing)) | ✘ la fel | nu |
| Claude vision pe cadre | bună pe 1–3 cadre | cenți | ✔ **doar** dacă fețele nepotrivite sunt blurate local înainte | **opțional**, pentru etichete de vibe |
| Qwen3-VL-4B prin MLX (local) | decentă | pe M1 Pro, probabil 5–20 s/cadru și ~3 GB RAM [N]; nu există benchmark M1 ([model 4bit](https://huggingface.co/mlx-community/Qwen3-VL-4B-Instruct-4bit)) | ✔ local | nu azi: concurează cu randarea pe RAM |

**Ce putem trimite:** doar cadrele în care fanul a fost deja potrivit, cu **toate celelalte fețe blurate local** (`cv2.GaussianBlur` pe bounding box-urile nepotrivite, cu margine de 20%) și fără metadate EXIF/GPS. Orice cadru brut cu trecători rămâne local. Pentru carduri ajung metadatele: oră, scenă, slot în lineup, scorurile euristicilor.

**Verdict:** euristici. VLM-ul nu aduce destulă valoare peste un scor bun de claritate + față + energie ca să justifice riscul de setup și de privacy. Dacă rămâne timp după ora 19:00, folosiți Claude pe un cadru blurat per moment, ca să generați o etichetă („crowd surf”, „confetti”).

---

## 3. Beat, downbeat și drop

| Opțiune | Licență | Ce dă | Setup pe M1 / Python 3.12 | Verdict |
|---|---|---|---|---|
| **beat_this** | MIT | beat + downbeat, SOTA ISMIR 2024, fără DBN ([README](https://raw.githubusercontent.com/CPJKU/beat_this/main/README.md)) | pip + torch; rulează pe CPU (`--gpu=-1`) | **primar** |
| madmom | BSD (ponderi CC-BY-NC [N]) | beat/downbeat cu DBN; într-un benchmark 2026 a câștigat la consensul crowdsourced ([GlobalTap](https://arxiv.org/pdf/2611.11137)) | ultima versiune pe PyPI e veche, se instalează din git, poate da erori de compilare [N] | doar dacă beat_this greșește |
| allin1 | MIT [N] | beat + **segmente** (intro, chorus, drop) | depinde de madmom + natten + demucs; greu pe Mac [N] | sari peste |
| essentia | **AGPL** | multe | wheels există [N] | sari peste (AGPL) |
| Plătit | nu există un API relevant de beat tracking [N] | — | — | — |

**Drop-ul:** melodia este una singură și știută dinainte, deci analiza se face **o singură dată**, offline. Algoritm: calculați energia RMS în banda 20–150 Hz pe ferestre de 1 beat și luați cel mai mare salt pozitiv aliniat la un downbeat, după un build de ≥ 8 bare. Apoi **verificați după ureche** și scrieți rezultatul în `song.json` (`{"beats":[], "downbeats":[], "drop": 47.3}`). Pentru demo, un JSON corectat manual bate orice algoritm.

---

## 4. Reîncadrare 9:16 care urmărește persoana

| Opțiune | Verdict |
|---|---|
| **ffmpeg `crop` + `sendcmd`**, cu x/y venite din bounding box-urile fanului (deja calculate la pasul 1). Netezire: EMA (α≈0,15) sau Savitzky-Golay, plus o zonă moartă de 5% din lățime ca să nu tremure cadrul | **primar**, 0 dependențe noi |
| MediaPipe (Apache-2.0) | nu e nevoie, avem deja detecțiile; BlazeFace e slab la distanță |
| Cloudinary `g_auto` / Shotstack / Creatomate smart crop / Google Video Intelligence | ✘ urcă video cu trecători, latență, cost; **nu** |

Regulă: dacă fanul nu apare în cadrele dintre detecții (2 fps), interpolați liniar. Dacă lipsește mai mult de 1 s, păstrați ultima poziție. Pentru fotografii (nu video), folosiți Ken Burns cu `zoompan` centrat pe față, câte 1–2 beat-uri per foto.

---

## 5. Aspect și finisaj: ce dă cel mai mult aspect „pro” per minut de dezvoltare

| Rang | Tehnică | Comandă ffmpeg | Cost de dezvoltare | Impact |
|---|---|---|---|---|
| 1 | Tăieturi exact pe beat, iar pe drop tăieturi la ½ beat | trim pe timestamp-urile din `song.json` | (există) | ★★★★★ |
| 2 | **Speed ramp** pe drop (slow-mo 0,5× înainte, apoi 1×) | `setpts=2*PTS` pe segment; `minterpolate` e prea lent, nu-l folosiți | 20 min | ★★★★ |
| 3 | Carduri de moment animate + end card în stilul Wrapped | PNG-uri generate (Pillow/HTML) + `overlay` cu `fade` | 60 min | ★★★★ |
| 4 | Un grading unitar | `lut3d=file=peach.cube` sau, fără probleme de licență, `eq=contrast=1.08:saturation=1.15,curves=preset=increase_contrast,colorbalance=rs=.05:bs=-.03` | 15 min | ★★★ |
| 5 | Film grain + vignetă | `noise=alls=6:allf=t,vignette=PI/5` | 5 min | ★★ |
| 6 | Light leak **generat procedural** (fără licență de asset) | gradient portocaliu + `gblur`, peste clip cu `blend=all_mode=screen:all_opacity=0.35` pe 0,3 s la drop | 20 min | ★★★ |
| 7 | Tranziții `xfade` (2–3, nu la fiecare tăietură) | `xfade=transition=fadewhite:duration=0.15` (cer aceeași rezoluție și fps) | 20 min | ★★ |
| 8 | Stabilizare | `vidstab` are nevoie de 2 treceri, adaugă ~1–2× timp real per clip [N]. Aplicați **doar** pe clipurile cu mișcare mare, la ingest, nu la randare | 20 min | ★★ |
| 9 | Denoise | `hqdn3d=2:1:3:3` (ieftin) | 2 min | ★ |
| ✘ | Real-ESRGAN / upscale AI | secunde per cadru pe M1: prea lent pentru 15 utilizatori simultan [N] | — | sari peste |

**LUT-uri:** pachetele „free” au licențe foarte diferite și nu le-am verificat. Varianta curată: exportați propriul `.cube` din DaVinci Resolve (gratuit) sau rămâneți la `eq`/`curves`. **Overlay-uri light leak descărcate de pe site-uri de stock:** licențe neverificate, deci le generăm noi.

---

## 6. Motorul de randare

| Opțiune | Viteză pe M1 Pro | Template-uri / animație text | Cost | Licență / privacy | Verdict |
|---|---|---|---|---|---|
| **ffmpeg simplu** (`filter_complex`, `h264_videotoolbox`) | cel mai rapid; clip de 30 s în 1080×1920 în ~10–25 s cu VideoToolbox [N] | slabă nativ, se rezolvă cu PNG-uri pre-randate | 0 | LGPL/GPL, local ✔ | **primar** |
| MoviePy 2 | de 3–10× mai lent decât ffmpeg direct [N] | ok | 0 | MIT | nu |
| **Remotion** | randează cu Chrome headless: 30 s de video ≈ 30–90 s pe M1 [N] | **cea mai bună** (React, animații) | gratuit pentru „individuals and companies of **up to 3 people**”; altfel 0,01 $/randare, minim 100 $/lună ([pricing](https://www.remotion.dev/docs/license/pricing.md)) | local ✔ | doar pentru end card-ul Wrapped (o randare de 5 s), apoi `overlay` în ffmpeg |
| Shotstack | cloud | bune | 0,20–0,30 $/min ([pricing](https://www.shotstack.io/pricing)) | ✘ urcă footage | nu |
| Creatomate / JSON2Video | cloud | bune | abonament [N] | ✘ | nu |

**Despre licența Remotion:** echipa are fix 3 oameni, deci intră în limita scrisă. Pagina nu menționează explicit echipele de hackathon; verificați cu [quiz-ul de eligibilitate](https://www.remotion.dev/license/quiz). Atenție: dacă mentorii sau alți colaboratori scriu cod, echipa trece de 3 persoane. **Verdict:** e mai simplu să randați end card-ul ca HTML → PNG (Playwright screenshot) sau direct cu Pillow. Remotion are sens doar dacă cineva îl știe deja.

---

## 7. Muzică pentru demo

| Opțiune | Licență pentru demo + social media | Cost | Verdict |
|---|---|---|---|
| **Suno Pro** | piesele create cât timp ești abonat au drept de uz comercial, păstrat și după anulare. Pro are 20 de download-uri/lună. Termenii din sep. 2026 spun că **nu ești neapărat proprietarul** piesei ([Help](https://help.suno.com/en/articles/2746945), [FAQ](https://help.suno.com/en/articles/13614785)). Planul gratuit nu are uz comercial | ~10 $/lună [N] | **primar pentru imn** (cele mai bune piese cu voce) |
| **ElevenLabs Music** | planul Creator permite postare organică pe social, nu reclame plătite ([termeni](https://elevenlabs.io/eleven-music-v1-terms)) | plan plătit [N] | rezervă cu termeni clari + API |
| **Lyria 3 / 3 Pro** (Gemini API) | uz comercial permis; watermark **SynthID** + C2PA, ceea ce ajută la eticheta AI ([Vertex docs](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/lyria/lyria-3), [blog](https://blog.google/innovation-and-ai/technology/developers-tools/lyria-3-developers/)) | 0,04–0,08 $/piesă [N] | rezervă scriptabilă |
| Udio / Stable Audio 2.5 | neverificat azi | — | — |
| Pixabay Music | uz pe social și comercial, fără atribuire. Unele piese sunt înregistrate în Content ID și se rezolvă cu certificatul de licență ([FAQ](https://pixabay.com/service/faq/)) | 0 | plasă de siguranță |
| Uppbeat / Epidemic | abonament; licență legată de canal [N] | — | nu e nevoie |

**Imnul „Peach Please” este un moment wow bun:** e original, are numele festivalului și nu atinge drepturile niciunui artist. **Nu folosiți nume de artiști în prompt.** Etichetați pe ecran și în end card: „Muzică generată cu AI (Suno)”. Generați 4–6 variante și alegeți una cu drop clar în jurul secundei 40–50. Apoi faceți analiza de la pasul 3 o singură dată.

---

## 8. Text și voce

- **Model:** `claude-opus-5-5` (4 $/20 $ per 1M tokeni), cu `output_config: {effort: "low"}`. Thinking nu se poate dezactiva pe Opus 5.5; effort `low` e suficient. Pentru volum, `claude-haiku-5-5` (0,10 $/0,50 $). **Prețuri din referința Claude API, cache din 3 nov. 2026.** Cost estimat azi: < 1 $.
- **Ce primește modelul:** doar metadate: `{ora, scena, artist_slot, nr_momente, scor_energie, durata}`. **Nu primește** imagini, nume reale sau selfie-uri. Ieșirea cerută: titluri de moment (≤ 5 cuvinte, RO/EN), eticheta de personalitate („Front-Row Loyalist”), caption-uri. Folosiți structured output (`output_config.format`) și **cache-uiți răspunsul** per fan, ca să nu existe latență la demo.
- **Badge-ul de fan** se calculează determinist din metadate; Claude doar îl numește.
- **TTS (ElevenLabs):** **nu azi.** Adaugă un risc de „voce falsă”, o licență de verificat și timp de mixaj, pentru un câștig mic. Textul pe ecran e suficient pentru Reels.

---

## 9. Infrastructură

**Ajunge M1 Pro-ul pentru 10–15 jurați simultan?** Da, dacă:
1. Indexarea fețelor din pool se face **la upload**, nu la cerere. Căutarea unui fan devine atunci doar un produs scalar de matrice, sub 100 ms.
2. Randarea trece printr-o **coadă cu 2 workeri** (`h264_videotoolbox`). 15 randări × ~20 s / 2 ≈ 2,5 min până la ultimul [N]. UI-ul arată „Montăm aftermovie-ul tău… #4 la rând”.
3. Pentru demo-ul pe scenă, **pre-randați** 3–4 aftermovie-uri ale echipei. Live rulează doar unul.

| Opțiune | Privacy | Verdict |
|---|---|---|
| GPU în cloud (RunPod / Modal / Replicate) | fețele și footage-ul ajung la un procesator terț. „Rulează local” devine fals, iar povestea trebuie rescrisă cu DPA | **nu** |
| **Al doilea laptop pe LAN ca worker** (doar randare, primește clipuri deja tăiate) | hardware controlat de echipă, povestea rămâne validă | **rezervă**: worker pe același Redis/SQLite sau prin HTTP |
| **Tunel Cloudflare cu nume** (cont gratuit + domeniu pe Cloudflare) | TLS terminat la Cloudflare (proxy, nu stochează) | **primar** |
| Tunel rapid Cloudflare (`trycloudflare`) | maximum **200 de cereri simultane**, **fără SSE**, fără garanție de uptime, „doar pentru testare” ([docs](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)) | doar pentru dezvoltare; folosiți polling, nu SSE |
| ngrok plătit | domeniu stabil | rezervă (~8–10 $/lună [N]) |
| Wi-Fi local / hotspot + IP-ul laptopului | cel mai puțin dependent de internet | plasa finală la pitch |

---

## Ce plătim și cât (estimat azi)

| Element | Cost | Obligatoriu? |
|---|---|---|
| Suno Pro, o lună (sau ElevenLabs Music) | ~10 $ [N] | da, pentru imn |
| Claude API (`claude-opus-5-5`, câteva sute de apeluri scurte) | < 1 $ | da |
| Lyria 3 prin Gemini API (rezervă) | < 1 $ | nu |
| Domeniu pe Cloudflare (dacă nu aveți) | ~10 $/an [N] | recomandat |
| ngrok plătit (rezervă) | ~8–10 $ [N] | nu |
| **Total** | **~10–25 $** | |

Declarați în submission: Claude (text), Suno/ElevenLabs (muzică AI, etichetată), InsightFace `buffalo_l` [NC] dacă îl folosiți, rulat local.

---

## Comenzi de instalare

```bash
# mediu (onnxruntime 1.32 cere Python ≥ 3.11)
python3.12 -m venv .venv && source .venv/bin/activate
pip install fastapi uvicorn[standard] opencv-python numpy pillow onnxruntime anthropic

# pas 1 — buffalo_l fără compilare insightface: doar cele două fișiere ONNX
pip install huggingface_hub "uniface[cpu]"    # uniface = wrapper MIT pentru SCRFD/ArcFace/AuraFace
python -c "from huggingface_hub import snapshot_download as s; s('immich-app/buffalo_l', local_dir='models/buffalo_l')"
# alternativ, licență curată:
python -c "from huggingface_hub import snapshot_download as s; s('fal/AuraFace-v1', local_dir='models/auraface')"

# pas 3 — beats (o singură dată pe melodie)
pip install torch torchaudio "git+https://github.com/CPJKU/beat_this.git" librosa soundfile
beat_this song.mp3 --gpu=-1 -o song.beats    # verificați flag-urile cu --help

# pas 5/6 — verificare ffmpeg
ffmpeg -hide_banner -filters | grep -E "lut3d|vidstab|xfade|zoompan|sendcmd"
ffmpeg -hide_banner -encoders | grep videotoolbox

# pas 9 — tunel cu nume
brew install cloudflared
cloudflared tunnel login && cloudflared tunnel create zoro
cloudflared tunnel route dns zoro aftermovie.<domeniu>
cloudflared tunnel run --url http://localhost:8000 zoro
```

---

## Ce rămâne neverificat (de testat azi, în ordinea priorității)

1. **Viteza reală pe M1 Pro** a SCRFD-10G și ArcFace R50 (CPU vs CoreML EP) și randarea unui clip de 30 s cu `h264_videotoolbox`. Aici se decide dacă 15 jurați simultan sunt realiști.
2. **Recall-ul YuNet+SFace vs `buffalo_l`** pe poze reale de mulțime (test A/B) și pragul SFace 0,363 pe footage-ul vostru.
3. Dacă `vidstab` este compilat în ffmpeg-ul local (`--enable-libvidstab`).
4. Flag-urile CLI exacte ale `beat_this` și timpul de rulare pe CPU pentru o piesă de 3 minute.
5. Prețul actual Suno Pro, termenii de proprietate de după 3 sep. 2026 și tier-ul ElevenLabs Music necesar pentru social.
6. Eligibilitatea Remotion pentru o echipă de hackathon (quiz), doar dacă îl folosiți.
7. Prețul Gemini 3 Flash pentru video: snapshot-urile se contrazic (0,50 $ vs 1,50 $ per 1M tokeni). Contează doar dacă schimbați verdictul de la pasul 2.
8. Licențele pachetelor de LUT și light leak gratuite. Le evităm, generăm noi.
9. Dacă regulamentul HACKSTAGE cere o formulare anume pentru declararea uneltelor AI plătite.
