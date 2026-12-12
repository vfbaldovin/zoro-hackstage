# Remake AI — clipul fanului în stil de film (cercetare rapidă)

> Cercetare făcută pe 12 dec 2026, 14:00, pentru demo-ul de mâine la 11:00. Prețurile vin din paginile oficiale citite azi, iar unde nu e așa scrie explicit.
> **[neverificat]** = cifră luată de la terți sau estimată de noi; trebuie confirmată în consolă înainte de demo.
> Latențele **nu** apar în documentațiile oficiale, deci toate latențele de mai jos sunt estimări **[neverificat]**. Măsurați-le azi cu 2–3 rulări de test.

## TL;DR

- **Primar: Luma Ray 3.2 `video_edit`.** Are singurul parametru oficial de „cât de departe pleacă de la original”: 9 trepte, de la `adhere_1` la `reimagine_3`, care se potrivesc direct pe slider-ul „temperatură”.
- **Fallback: Runway Aleph 2 (`aleph2`).** Costă $0.28/s, adică ~$1.40 per clip de 5 s. E solid la restyle, dar nu are parametru de strength. „Temperatura” se controlează din prompt și din `prompt_images`.
- **Fallback ieftin / al doilea fallback: Kling O1 Edit pe fal.ai** ($0.168/s, ~$0.84 per 5 s).
- **Capătul „high” al slider-ului (continuare):** image-to-video din ultimul cadru, cu Kling 3.0/O3 sau Veo 3.1 Fast prin API-ul Runway ($0.10–0.17/s).
- **De evitat azi:**
  - Sora 2 API a fost **închis pe 24 sep 2026**.
  - Gemini Omni Flash **nu permite editarea/extinderea videoclipurilor încărcate în SEE/UK**, deci nici în România.
  - Wan VACE local pe L40 e prea lent fără distilare.
  - Higgsfield nu are un endpoint de restyle video-to-video confirmat și nu are termeni clari despre date.
- **Cost pentru ~30 de remake-uri:** ~$25–75, cu tot cu reîncercări.

---

## 1. Higgsfield — are API public?

| Întrebare | Răspuns | Sursă |
|---|---|---|
| API public? | **Da.** Self-serve, cu sold prepaid în USD și cheie API (pereche). Abonamentul de consumator NU include API. REST + SDK Python/TS, async cu polling sau webhook. | https://higgsfield.ai/blog/higgsfield-api (16 sep 2026), https://higgsfield.ai/creator-hub/help-center/integrations/what-is-the-higgsfield-api |
| Docs / base URL | https://docs.higgsfield.ai/docs, `api.higgsfield.ai` | idem |
| Modele | 50+ modele. **Proprii:** Soul 2, Soul Cinema, DoP, Marketing Studio Image, Genjutsu (motion transfer). **Terți:** Seedance, Kling, Wan, MiniMax, LTX, PixVerse, Grok, Recraft, Ideogram, Qwen. **Veo și Sora nu apar** în paginile citite. | idem |
| Preț/s (exemple de pe pagina lor) | Kling 2.5 $0.042 · Kling 2.6 $0.07 · Kling 3.0 $0.112 · Seedance 2.5 $0.0738 · Wan 3.0 $0.20 · LTX 2.5 Pro $0.17 · MiniMax H3 $0.13 · PixVerse 6 $0.115 · DoP $0.125/generare. Valoarea „Seedance 2.0 $0.9332/s” pare o eroare pe pagină **[neverificat]**. Parte din prețuri sunt promoționale (−50%). Request-urile eșuate nu se taxează. | https://higgsfield.ai/blog/higgsfield-api |
| Video-to-video? | **Neconfirmat.** Singurul endpoint video→video văzut e `/higgsfield/genjutsu/motion-transfer/v1.0`: video sursă de minimum 4 s + imagine de referință, adică transfer de mișcare, nu restyle. Endpointuri de tip Kling O1/O3 Edit prin Higgsfield: **[neverificat]**. | https://docs.higgsfield.ai/docs |
| Latență | Nedeclarată. | — |
| Date / antrenare pe upload-uri | **Nedeclarate** în paginile API. Se spune doar că output-urile stau minimum 7 zile și că drepturile asupra output-ului rămân la utilizator. Nu există clauză no-train pentru input și nici regiune de procesare declarată. | idem |

**Concluzie:** Higgsfield e un agregator bun pentru text/image-to-video. Pentru un clip cu o persoană reală care a consimțit, lipsa termenilor de date îl face nepotrivit. Nu îl folosiți ca primar.

---

## 2. API-uri video-to-video (restyle / modify)

| Model / API | Păstrează identitatea și mișcarea? | Control de tip „temperatură” | Lungime max input | Rezoluție | Latență 5 s | Preț 5 s | UE | Antrenare pe input / persoane reale |
|---|---|---|---|---|---|---|---|---|
| **Luma Ray 3.2 `video_edit`** ([docs](https://docs.agents.lumalabs.ai/guides/videos/editing), [preț](https://lumalabs.ai/api/pricing)) | Da la `adhere_*`. Mișcarea se păstrează și la `flex_*`. | **Da: `strength` cu 9 trepte** (`adhere_1-3`, `flex_1-3`, `reimagine_1-3`, default `flex_2`) sau `auto_controls`. Are și `first_frame` (imagine-ghid pentru primul cadru, recomandată de Luma la Ray2). | 18 s / 200 MB **[neverificat, sursă terță]**. Ray2 avea 10 s / 100 MB ([docs vechi](https://docs.lumalabs.ai/docs/modify-video)). | 360p–1080p, HDR/EXR opțional | ~1–3 min **[neverificat]** | 360 credite la 720p (180 la 360p, 720 la 1080p). Ray2 costa $1.75 la 720p/5 s. Cursul credit→USD nu apare pe pagină **[neverificat]**. | Disponibil global, fără restricție SEE găsită **[neverificat]** | Garanția „no-train” apare doar la planul Scale, nu la pay-per-use **[atenție]**. Politica pentru fețe reale: **[neverificat]**. |
| **Runway Aleph 2** (`aleph2`) ([preț](https://docs.dev.runwayml.com/guides/pricing/), [parametri via Cloudflare](https://developers.cloudflare.com/ai/models/runwayml/aleph-2/)) | Da, foarte bun la restyle păstrând mișcarea. Identitatea se păstrează bine la prompturi „restyle only” **[neverificat]**. | Nu există parametru de strength. Se controlează prin prompt, prin `prompt_images` (primul cadru stilizat), `keyframes` și `seed`. | 30 s | până la 4 MP | ~1–3 min **[neverificat]** | **$1.40** (28 cr/s, minimum 56 cr). Prin Cloudflare: $0.336/s. | API global | `content_moderation.public_figure_threshold`: blochează figurile publice. Pentru persoane private cu consimțământ e OK **[neverificat]**. Termenii de antrenare pe input-urile API: **[neverificat]**. |
| **Runway Act-Two** (`act_two`) | Transferă performanța (mișcare și expresie) pe un personaj sau o imagine. Nu e restyle. | — | — | — | — | $0.25 (5 cr/s) | idem | Util pentru „fanul devine personaj animat”. |
| **Kling O1 Edit [Pro]** pe fal ([fal](https://fal.ai/models/fal-ai/kling-video/o1/video-to-video/edit/llms.txt)) | Da, e o editare prin instrucțiune. Poate primi și `elements` (referințe de persoană). | Fără strength. Doar prompt, `image_urls` de stil și `keep_audio`. | 3–10.05 s, 200 MB, 24–60 fps, **minimum 720×720** | 720–2160 px | ~2–5 min **[neverificat]** | **$0.84** ($0.168/s). Varianta „Fast” costă ~$0.09/s **[neverificat]**. | fal e accesibil din UE | `enable_safety_checker` e activ implicit. Kling O3 Edit e disponibil și pe fal sau ca `klingO3_pro` la Runway ($0.17/s). |
| **Google Gemini Omni Flash 1.2** (`edit`/`extend`) ([docs](https://aistudio.google.com/docs/omni)) | Da | Fără strength. Docs: `temperature`/`top_p`/negative prompt **nu sunt suportate**. | 15 s | 360p–1080p (4k upscalat) | nedeclarată | La Runway: $0.11/s input + output ([preț](https://docs.dev.runwayml.com/guides/pricing/)) | **NU: editarea/extinderea videoclipurilor ÎNCĂRCATE nu e disponibilă în SEE, Elveția și UK.** Nici unele persoane recognoscibile nu se pot edita. | Are SynthID invizibil. **Exclus pentru noi.** |
| **Google Veo 3.1** | Doar text/image-to-video și extend (de regulă pe clipuri generate de Veo). Nu face restyle al unui video arbitrar. | — | — | 720p/1080p | ~1–2 min **[neverificat]** | $0.50–1.00 Fast / $1–2 standard (via Runway) | Restricții `personGeneration` în UE **[neverificat]** | Doar pentru continuare (vezi §3). |
| **OpenAI Sora 2 API** ([model](https://developers.openai.com/api/docs/models/sora-2)) | — | — | — | — | — | — | — | **Închis pe 24 sep 2026.** Remix-ul funcționa oricum doar pe video generat de Sora. **Exclus.** |
| **Seedance 2/2.5 (ByteDance)** via Runway/Higgsfield | Reference/edit cu taxă pe input video | Fără strength public **[neverificat]** | — | 480p–4K | **[neverificat]** | $0.35–1.50 per 5 s la 480p–720p + taxa de input | — | Datele ajung la ByteDance prin intermediar. Pentru demo e o alternativă, nu primar. |
| **MiniMax Hailuo 3** | Image/text-to-video. V2V nu e confirmat. | — | — | 768p/2K | — | $0.50 per 5 s (`hailuo3`, Runway) | — | Doar pentru continuare. |
| **Wan VACE 14B** (open weights) — fal ([fal](https://fal.ai/models/fal-ai/wan-vace-14b/playground)) sau local | Da: controlul pe pose/depth păstrează mișcarea | **Da: denoise / strength + tipul de control** | ~5 s (81 cadre la 16 fps) | 480p/580p/720p | fal: ~1–3 min **[neverificat]**. **Local pe L40: zeci de minute la 720p** (raportat ~40 min pe 4090 și ~20 min pe 5090 pentru Wan 2.2 T2V 720p/5 s, la 40 de pași) — [kb](https://nathanshipley.github.io/banodoco-kb/kb/wan/index.html), [gh](https://github.com/ac4k/Wan2.2). Cu LoRA de distilare (4–8 pași) la 480p: ~2–5 min **[neverificat]**. | fal: $0.20 (480p) – $0.40 (720p) per 5 s | Local = datele rămân la noi (cel mai bun pentru GDPR) | Fără politică de conținut, deci responsabilitatea e integral a noastră. |
| **fal.ai / Replicate** (agregatoare) | — | — | — | — | — | — | — | fal găzduiește Kling O1/O3 Edit, Wan VACE, Luma Ray 3.2 V2V ([fal](https://fal.ai/models/luma/agent/ray/v3.2/video-to-video/api)). Un singur API key și facturare la secundă. **Runway** a devenit și el agregator (Kling, Veo, Seedance, Wan etc. în aceeași listă de prețuri). |

---

## 3. Continuare image-to-video (din ultimul cadru)

| Opțiune | Preț 5 s | Latență | Observații |
|---|---|---|---|
| **Kling 3.0 Pro / O3 Pro** via Runway API (`kling3.0_pro`, `klingO3_pro`) | $0.60–0.85 | ~1–3 min **[neverificat]** | Calitate cinematică bună și start-frame fidel. Același cont Runway ca fallback-ul. |
| **Veo 3.1 Fast** via Runway (`veo3.1_fast`) | $0.50 fără audio / $0.75 cu audio | ~1–2 min **[neverificat]** | Cel mai „film”. Fețele reale în image-to-video pot fi blocate în UE (`personGeneration`) **[neverificat]**. |
| **Gen-4.5** (Runway) | $0.60 | ~1 min **[neverificat]** | Fallback rapid. |
| **Luma Ray 3.2** image-to-video | ~[neverificat] | — | Același furnizor ca primarul. |

Sfat: ca primul cadru al continuării, folosiți **ultimul cadru deja stilizat** (din output-ul remake-ului), nu cadrul original. Așa nu trimiteți încă o dată fața reală nestilizată, iar trecerea dintre cele două bucăți iese mai lină.

Sursă prețuri: https://docs.dev.runwayml.com/guides/pricing/

---

## 4. Recomandarea pentru demo

### Pipeline
1. **Pre-procesare:** facem crop sau blur pe ceilalți oameni din cadru, cu pipeline-ul nostru de fețe. Clipul se taie la 5 s, 720p.
2. **Claude:** primește 4–6 cadre și întoarce JSON cu `{scena, actiune, nr_persoane, mood}`. Pe baza lui, Claude scrie promptul pentru modelul video, cu stilul ales (Matrix-like „green code rain”, bullet time, neon cyberpunk) **fără nume de filme, actori sau artiști reali** în prompt.
3. **Generare:**
   - **Primar:** Luma Ray 3.2 `video_edit`.
   - **Fallback 1:** Runway `aleph2`.
   - **Fallback 2:** Kling O1 Edit pe fal.
   - **Peste 0.75 pe slider:** în plus, Kling 3.0/Veo 3.1 Fast image-to-video din ultimul cadru, lipit după remake.
4. **Post-procesare:** overlay vizibil „Generat cu AI”, manifest C2PA (c2patool) și metadate.

### Slider „temperatură” → parametri

| Slider | Luma `strength` | Runway Aleph 2 (fără strength) | Wan VACE (local/fal) | Mod |
|---|---|---|---|---|
| 0.00–0.15 | `adhere_1` | Prompt „change only color grading and lighting to …, keep everything else identical” | denoise ~0.3, control depth | Doar grading |
| 0.15–0.35 | `adhere_3` / `flex_1` | „restyle as …, keep the person, pose and camera identical” | denoise ~0.5 | Stil |
| 0.35–0.55 | `flex_2` / `flex_3` | Restyle + elemente de decor (ploaie de cod, neon) + `prompt_images` cu primul cadru stilizat | denoise ~0.7, control pose | Stil + decor |
| 0.55–0.75 | `reimagine_1` / `reimagine_2` | „transform the whole environment into …, same motion” | denoise ~0.85, control pose | Scenă nouă, aceeași mișcare |
| 0.75–1.00 | `reimagine_3` + continuare i2v | Aleph + Kling/Veo i2v din ultimul cadru | denoise 0.9–1.0 | Scenă nouă + continuare 5 s |

Opțional: `seed` fix pe Runway, pentru demo reproductibil.

### Timp și cost

- **Timp pe clip:** ~1–3 min pentru remake și încă ~1–3 min pentru continuare **[neverificat; măsurați azi]**.
- **Pentru demo live:** pre-generați 3–4 exemple, cel puțin unul la fiecare treaptă a slider-ului. Live rulați un singur remake, cu un ecran „se generează…”.

| Scenariu | Cost per clip 5 s | ~30 remake-uri | Cu reîncercări (×1.5) |
|---|---|---|---|
| Luma Ray 3.2 720p | ~$1.5–3.6 **[neverificat, depinde de cursul credit→USD]** | ~$45–110 | ~$70–160 |
| Runway Aleph 2 | $1.40 | $42 | ~$63 |
| Kling O1 Edit (fal) | $0.84 | $25 | ~$38 |
| Wan VACE (fal, 720p) | $0.40 | $12 | ~$18 |
| + continuare (Kling 3.0 Pro / Veo 3.1 Fast) pentru ~1/3 din clipuri | $0.50–0.85 | +$5–9 | +$8–13 |

**Buget realist: $50–100.** Puneți limită de cheltuieli în toate consolele.

### Guardrails legale și etice (obligatorii)

1. **Consimțământ separat și explicit pentru Remake**, distinct de consimțământul pentru aftermovie. Formularea: „clipul tău va fi trimis la [furnizor, țară] pentru generare AI”. Consimțământul se poate retrage, iar la retragere ștergem clipul și rezultatele.
2. **Doar persoana care a consimțit apare în cadru.** Ceilalți sunt decupați sau blurați *înainte* de upload. Blocăm clipul dacă după crop mai detectăm altă față. Blocăm minorii: Remake doar pentru 18+ (vezi `minori.md`).
3. **Etichetă vizibilă „Generat cu AI”** arsă în video, plus manifest **C2PA**. AI Act art. 50, obligația de marcare pentru deepfake-uri și conținut sintetic, se aplică din 2 aug 2026.
4. **Fără uzurpare realistă:** nu facem face-swap cu actori sau celebrități și nu punem nume de filme, actori sau regizori în prompt. Folosim stiluri generice („green digital rain”, „slow-motion 360° freeze”). Lista de stiluri e fixă și curatoriată, fără prompt liber de la fan.
5. **Date:** aplicăm minimizarea (5 s, 720p, fără audio), ștergem la furnizor după descărcare și ținem output-ul doar în contul fanului. Pentru furnizori fără no-train explicit (Luma pay-per-use, Higgsfield) există un risc de documentat. Varianta cea mai curată este Wan local, care însă e prea lent pentru demo.
6. **Moderare:** păstrăm `enable_safety_checker` (fal) și moderarea Runway active. Filtrul Claude respinge cererile violente sau sexuale înainte de generare.

### Ce rămâne de verificat azi (prioritar)
- [ ] Cursul credit→USD la Luma și latența reală pentru 5 s la 720p
- [ ] Termenii Runway și Luma despre antrenarea pe input-urile API
- [ ] Un test cu fața unei persoane private (cu consimțământ) la fiecare furnizor, ca să vedem dacă trece de moderare
- [ ] Clipurile verticale sub 720 px lățime pentru Kling O1 (cer minimum 720×720), cu upscale dacă e nevoie
