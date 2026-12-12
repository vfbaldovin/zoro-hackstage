# UX și ipotezele modulului fanului (web)

Cercetare făcută pe 12 dec. 2026, 12:30–12:45, pentru `app/` (Alex). Nu repetă `selfie.md`, `research/alex/README.md` sau `contract.md`, doar le pune la încercare. Versiunile de pachete sunt luate din npm azi. Ce n-am putut verifica e în ultima secțiune și marcat **[neverificat]**.

## Pe scurt

1. **Nu ne bazăm pe GPS din pozele urcate.** iOS îl șterge din `<input type=file>` dacă omul nu-l bifează explicit în „Opțiuni”, iar Photo Picker-ul de pe Android îl șterge implicit. **Ora din EXIF** rămâne de obicei la poze (iOS ≥ 16.4). Clientul o citește cu `exifr` **înainte** să micșoreze poza și o trimite în `taken_at`.
2. **`<input accept>` decide dacă primim HEIC.** Cu `accept="image/jpeg,…"`, iOS convertește HEIC în JPEG. Cu `image/*`, iOS 17+ poate trimite HEIC brut, pe care contractul nu-l acceptă.
3. **Clipurile video vin mari și HEVC (`.MOV`).** Le urcăm cu **tus** (reluabil), nu cu un singur POST de 200 MB. Nu le comprimăm în browser: ffmpeg.wasm e prea lent și cere COOP/COEP, care strică iframe-ul.
4. **Camera în in-app browser** (Instagram, TikTok) e o loterie. Detectăm user-agentul și afișăm „Deschide în Safari / Chrome”. Peach Please e la noi o pagină web, deci tab-ul Aftermovie e un iframe **pe aceeași origine** și camera merge, cu `allow=` complet.
5. **Distribuirea:** `navigator.share({files})` cu un MP4 H.264/AAC merge pe iOS Safari și pe Chrome Android. Blob-ul trebuie descărcat **înainte** de atingere. Nu există „direct în Instagram Stories” de pe web: omul alege Instagram din foaia de distribuire sau „Salvează videoclipul”.
6. **Ecranul cu rezultatul:** `<video playsinline muted autoplay loop>` și un buton „Pornește sunetul”. Serverul trebuie să răspundă la `Range` și MP4-ul trebuie să aibă `+faststart`. Altfel iOS nu redă clipul.
7. **Așteptarea e momentul „wow”:** în câteva secunde arătăm „Te-am găsit în 7 momente” cu miniaturi, apoi progresul montajului, apoi o dezvăluire în stil Wrapped. Pentru asta, contractul trebuie să dea **miniaturi în `moments` încă din `working`** (cerere „Pentru Virgil”, mai jos).
8. **Stack:** Vite 8 + React 19 + Tailwind 4 + `motion` 15 + `canvas-confetti`, fonturile Anton + Inter găzduite local. **Fără service worker** azi. Versiunile se fixează exact.

## Ipoteze puse la îndoială

Testele de 2 minute presupun pagina `/app/debug` (sau o pagină goală) deschisă pe telefon prin tunel, cu un `<input type=file multiple>` care afișează `name`, `type`, `size`, `lastModified` și rezultatul `exifr.parse(file)`.

| # | Ipoteza din plan | Ce e adevărat azi | Sursa | Test de 2 minute | Ce schimbăm |
|---|---|---|---|---|---|
| 1 | „Din pozele din galerie avem locul (GPS)” | **iOS:** GPS-ul e șters la `<input type=file>` (16.4–16.5, ambele formate de cameră). Din iOS 17, foaia de alegere are „Opțiuni”, unde omul poate include locația. Implicit nu o include. Pozele făcute pe loc cu camera din picker pierd tot EXIF-ul. **Android:** Photo Picker șterge locația implicit, chiar cu `ACCESS_MEDIA_LOCATION`. Din august 2026, actualizarea Mainline adaugă un comutator „include locația”, cerut de aplicație, pe care Chrome nu-l cere **[neverificat pentru Chrome]**. | https://bugs.webkit.org/show_bug.cgi?id=207088 (c. 20–26), https://bugs.webkit.org/show_bug.cgi?id=257534, https://issuetracker.google.com/issues/243294058, https://www.androidauthority.com/android-photo-picker-location-3683074/ | Urci 1 poză cu loc de pe iPhone și 1 de pe Android și te uiți dacă `exifr` dă `latitude`. Pe iPhone, încă o dată cu „Opțiuni → Locație” pornit. | Scena se deduce din **oră + lineup** (și din sunet, la Virgil), nu din GPS. `lat`/`lon` rămân opționale. Nu scriem în UI „știm unde ai fost”. |
| 2 | „Ora rămâne în EXIF” | Pe iOS ≥ 16.4, `DateTimeOriginal` și setările camerei rămân la pozele din galerie. Înainte se ștergeau. Pe Android, ștergerea din Photo Picker e documentată doar pentru locație. | https://bugs.webkit.org/show_bug.cgi?id=207088 (c. 20–24) | Același test: `exifr` dă `DateTimeOriginal`, `OffsetTimeOriginal`? | Clientul citește ora și o trimite în `taken_at` **înainte** de micșorare, pentru că pânza (canvas) șterge tot EXIF-ul. Serverul păstrează `time_source`. |
| 3 | „`File.lastModified` e ora capturii” | **Fals pe iOS** din câte știm: fișierul e o copie temporară, deci `lastModified` e de obicei ora alegerii **[neverificat azi]**. Pe Android poate fi data fișierului original. | — | Pozi o poză veche de o săptămână și compari `lastModified` cu `DateTimeOriginal`. | Ordinea surselor: EXIF → ffprobe (pe server) → `lastModified` doar dacă e cu peste 2 min mai vechi decât acum → ora primirii. |
| 4 | „Primim JPEG” | iOS convertea HEIC în JPEG **necondiționat**. Fix-ul WebKit 275726@main (martie 2024) face conversia doar când `accept` restrânge tipurile și **nu include** HEIC, ca pe macOS. Deci cu `accept="image/*"` putem primi `.heic`. | https://bugs.webkit.org/show_bug.cgi?id=267277 | Un `<input accept="image/*">` și unul `accept="image/jpeg,image/png"`, aceeași poză HEIC: compari `type`. | `accept="image/jpeg,image/png,video/mp4,video/quicktime"`. Dacă tot vine `image/heic`, plasă de siguranță: `pillow-heif` pe server (Virgil). Micșorarea la 1920 px se face cu `createImageBitmap` → canvas → `toBlob('image/jpeg', 0.85)`. |
| 5 | „Clipurile vin cum sunt, ≤ 200 MB” | Din iOS 13.6, Safari nu mai convertește clipurile alese în H.264 720p: trimite originalul, adesea **HEVC în `.MOV`**. Există rapoarte mai noi că alegerea din Photos încă le comprimă („Se pregătește…”), iar din Files nu. 60 s în 4K HEVC înseamnă ~350–400 MB, 60 s în 1080p ~100 MB. | https://developer.apple.com/forums/thread/658708, https://developer.apple.com/forums/thread/731042 | Alegi un clip de 30 s din Photos pe iPhone: notezi `type`, `size` și dacă apare „Se pregătește”. Rulezi `ffprobe` pe server: codec, `creation_time`, `com.apple.quicktime.creationdate`. | Limita reală e **mărimea**: 200 MB e prea puțin pentru 4K. Contractul spune 60 s / 200 MB; propunem 500 MB (Pentru Virgil). Ora clipului o ia serverul din `com.apple.quicktime.creationdate` (are fus orar), nu din `creation_time`. |
| 6 | „Un POST multipart ajunge pentru clipuri” | Pe date mobile și pe Wi-Fi-ul sălii, o cerere de 200 MB pică. Când ecranul se blochează sau tab-ul trece în fundal, iOS suspendă pagina și cererea moare **[neverificat câte secunde]**. | https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API | Urci un clip de 100 MB, blochezi ecranul 30 s, deblochezi: a mers mai departe? | **tus-js-client 4.3.1** (MIT) în browser + **tuspyserver 4.4.3** (router FastAPI, https://pypi.org/project/tuspyserver/) pe server, bucăți de 5 MB, 2 fișiere în paralel. Pozele rămân pe `POST /api/media` (sunt mici după micșorare). Plus Wake Lock în timpul urcării și textul „Ține ecranul aprins până termină”. |
| 7 | „Comprimăm clipul în browser” | ffmpeg.wasm are nevoie de `SharedArrayBuffer`, adică de antetele COOP/COEP. Acestea blochează iframe-ul din Peach Please, iar transcodarea pe telefon e de câteva ori mai lentă decât timpul real **[neverificat azi]**. WebCodecs ar fi rapid, dar e prea mult de scris pentru azi. | https://web.dev/articles/coop-coep | — | Nu comprimăm. Pe server, ffmpeg nativ. |
| 8 | „MediaPipe Face Landmarker merge fluid pe iPhone” | Merge în Safari cu `runningMode: "VIDEO"`, `delegate: "GPU"` și `requestAnimationFrame`. Pe iOS Safari s-au raportat rezultate greșite cu GPU la alte sarcini (ImageSegmenter), iar după câteva minute telefonul se încălzește și scade fps-ul. Pachetul e foarte nou: 1.4.0 a ieșit **ieri** (11 dec.). | https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js, https://github.com/google-ai-edge/mediapipe/issues/6041, https://dev.to/diyoraharshit52/mediapipe-on-ios-what-the-docs-leave-out-22bl | Exemplul oficial pe iPhone și pe Android-ul cel mai slab: fps afișat, GPU vs CPU. | Fixăm `@mediapipe/tasks-vision@1.2.3` (11 nov., ultima stabilă de peste o lună), `.wasm` și `face_landmarker.task` găzduite local în `app/public/`, fără CDN. Pornim cu GPU și cădem pe CPU la eroare. Rulăm detecția la ~15 fps, nu la fiecare cadru. Oprim camera imediat după captură. |
| 9 | „Camera merge oriunde se deschide linkul” | Safari și Chrome: da, pe HTTPS. **WKWebView** (in-app browsers pe iOS): `getUserMedia` merge doar pe HTTPS, cu regresii pe versiuni (ecran negru). **Android WebView**: refuză camera dacă aplicația-gazdă nu implementează `onPermissionRequest`. Instagram/Facebook au browser propriu; comportamentul de azi nu e documentat. | https://bugs.webkit.org/show_bug.cgi?id=208667, https://docs.vida.id/identity-stack/verify/liveness/integration/liveness-web-sdk/webview-camera-prerequisites, https://www.macrumors.com/2022/08/10/instagram-tracking-users-in-app-browser/ | Trimiți linkul în DM pe Instagram și pe TikTok și îl deschizi din aplicație pe iPhone și pe Android. | Detectăm UA (`Instagram`, `FBAN`/`FBAV`, `BytedanceWebview`, `musical_ly`) și arătăm ecranul „Deschide în browser”. Pe Android încercăm `intent://…#Intent;scheme=https;package=com.android.chrome;end`. Dacă tot nu avem cameră: selfie dintr-o singură poză cu `<input type=file accept="image/*" capture="user">`. |
| 10 | „Peach Please ne deschide în iframe și camera merge” | Politica `camera` are implicit `self`: un iframe pe **aceeași origine** o primește fără nimic în plus. Unul pe altă origine are nevoie de `allow="camera"`. La fel pentru `microphone`, `accelerometer`, `gyroscope`, `screen-wake-lock` și `web-share` (fără `web-share`, distribuirea din iframe e blocată). | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy/camera | Iframe în `/host` spre `/app`: pornești camera, apoi `navigator.share`. | Robert pune `<iframe src="/app?token=…" allow="camera; microphone; accelerometer; gyroscope; screen-wake-lock; web-share; fullscreen; autoplay">`. Mai sigur: tab-ul Aftermovie face **navigare pe tot ecranul** spre `/app` cu un buton „← Peach Please”, nu iframe. |
| 11 | „Distribuim clipul în Instagram/TikTok din pagină” | `navigator.share({files:[File]})` cu MP4 merge în Safari iOS și în Chrome Android. Trebuie apelat dintr-o atingere și verificat cu `canShare`. N-am găsit o limită de mărime documentată. „Salvează videoclipul” apare doar pentru codecuri pe care Photos le acceptă: H.264/AAC merge, HEVC `hev1` pică în tăcere. Au fost buguri cu „Save to Photos” lipsă sau cu promisiunea care nu se rezolvă. **Nu există API web pentru Instagram Stories**: „Sharing to Stories” e doar pentru aplicații native. | https://web.dev/articles/files/share-files, https://developer.apple.com/forums/thread/729782, https://bugs.webkit.org/show_bug.cgi?id=231995, https://developers.facebook.com/docs/instagram-platform/sharing-to-stories/ | Pe iPhone: share cu un MP4 de 15 MB → „Salvează videoclipul” → apare în Photos? → Instagram din foaie → ajunge la Story? | Clipul ieșit e **H.264 High + AAC, 1080×1920, `-movflags +faststart`, `-tag:v avc1`**, sub ~20 MB. Blob-ul se descarcă imediat ce e gata (`fetch` → `File`), ca atingerea să nu-și piardă „activarea”. Plasă: `<a href download>` și textul „Ține apăsat pe video → Salvează”. Nu pornim timeout pe `share()`. |
| 12 | „Redăm clipul pe loc” | iOS redă inline doar cu `playsinline`, iar autoplay doar cu `muted`. Sunetul cere o atingere. Safari cere răspunsuri `206` la `Range`. | https://webkit.org/blog/6784/new-video-policies-for-ios/ | `curl -I -r 0-1 https://<tunel>/files/x.mp4` trebuie să dea `206`. Pe iPhone: pornește singur? | `<video playsinline muted autoplay loop poster=…>` plus pastila „🔊 Atinge pentru sunet”. `FileResponse` din Starlette recente știe `Range` **[de verificat cu curl]**. |
| 13 | „Senzorii de mișcare și microfonul pentru energia sălii” | iOS: `DeviceMotionEvent.requestPermission()` doar dintr-o atingere, pe HTTPS. Web Audio: `AudioContext` pornește tot dintr-o atingere (`resume()`). Cu ecranul blocat sau tab-ul în fundal, JS-ul se suspendă, deci **nu măsurăm nimic**. | https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static | Buton „Pornește” → `requestPermission` → `getUserMedia({audio})` → `AnalyserNode`; apoi blochezi ecranul și verifici că pachetele de la `/api/sensors` se opresc. | Un singur buton „Intră în energie” cere toate trei, în ordine. Wake Lock cât e ecranul deschis. Textul spune cinstit: „Funcționează cât ții ecranul aprins.” |
| 14 | „Ținem ecranul aprins” | Screen Wake Lock e disponibil în toate browserele de bază din martie 2025. Safari 18.4 a reparat Wake Lock în aplicațiile adăugate pe ecranul principal. Lock-ul se pierde când tab-ul trece în fundal și trebuie cerut din nou la `visibilitychange`. | https://developer.mozilla.org/docs/Web/API/Screen_Wake_Lock_API, https://bugs.webkit.org/show_bug.cgi?id=254545 | `await navigator.wakeLock.request('screen')`, apoi lași telefonul 1 minut. | Îl folosim la selfie, la urcare, la așteptarea montajului și pe ecranul de energie. |
| 15 | „Vibrații ușoare la fiecare liniuță a inelului” | `navigator.vibrate` **nu există în Safari iOS**. Pe iOS 18 există un truc: un `<input type=checkbox switch>` ascuns, apăsat programatic, dă o vibrație. E fragil și merge doar din atingere sau aproape de ea **[neverificat din buclă rAF]**. | https://bugs.webkit.org/show_bug.cgi?id=285120, https://unpkg.com/ios-haptics@3.1.1/README.md | `ios-haptics` pe iPhone: vibrează la `haptic()` chemat dintr-un `setTimeout`? | Vibrațiile sunt bonus: `navigator.vibrate(10)` pe Android, trucul pe iOS doar la finalul fiecărui unghi. Feedback-ul principal e vizual și sonor (un „tic” scurt cu Web Audio). |
| 16 | „Selfie-ul face poze la 640 px din video” | Video-ul de la camera frontală e în oglindă doar dacă îl oglindim noi cu CSS. Cadrul din canvas **nu** e oglindit. | — | Captură cu mâna stângă ridicată, te uiți pe server. | Oglindim doar `<video>` (`scaleX(-1)`). Ce trimitem e neoglindit. Stânga/dreapta se calibrează cu yaw-ul MediaPipe (`facialTransformationMatrixes`). |

**Pentru Virgil** (cereri pentru contract, de anunțat în jurnal):
- `moments[].thumb_url` (miniatura feței sau a cadrului, ~240 px), completat **încă din `status: working`**, ca ecranul de așteptare să arate „Te-am găsit în N momente” înainte de randare.
- Urcare reluabilă: `/api/media/tus` (tuspyserver), cu metadatele `taken_at`, `source` și tokenul în `Upload-Metadata`.
- Limita clipurilor: 500 MB. Ora din `com.apple.quicktime.creationdate`.
- Ieșirea montajului: H.264/AAC, `avc1`, `+faststart`; plus `poster_url` (cadrul cel mai bun).

## Fluxul de ecrane cu texte în română

Maximum 7 ecrane. Ton: la persoana a II-a, scurt, cald. Butonul principal e mereu jos, plin verde neon (`--neon` din `peach-please-ecrane.md`), cu text negru. Fundal negru.

### 1. Bun venit și acord (`/app`)
- Sus: „PEACH, PLEASE! · AFTERMOVIE”. Titlu Anton: **„FILMUL TĂU DE LA FESTIVAL. ÎN 60 DE SECUNDE.”**
- Trei rânduri cu iconițe:
  - „📸 Îți scanăm fața o dată, din 3 unghiuri.”
  - „🔎 Te căutăm doar pe tine în pozele și clipurile urcate de toți.”
  - „🗑️ Ștergi tot cu un buton, oricând.”
- Prenume: „Cum să-ți scriem pe film?” (placeholder „Ana”).
- Vârstă: „Am peste 18 ani” (comutator; la demo e doar 18+).
- Acord, **nebifat implicit**, cu link la detalii: „Sunt de acord să-mi fie folosită fața doar ca să fiu găsit în materialele de la HACKSTAGE. Amprenta feței nu pleacă de pe serverul evenimentului și nu e folosită la altceva.”
- Buton: **„HAI SĂ TE GĂSIM”** (inactiv până la bifă). Link secundar: „Doar urc poze, fără față”.
- Erori:
  - in-app browser: „Instagram nu ne lasă să pornim camera aici. Atinge ⋯ și alege „Deschide în browser”.”
  - fără HTTPS sau cameră: „Camera nu e disponibilă pe acest dispozitiv. Poți continua cu o poză din galerie.”

### 2. Selfie în stil Face ID
- Intro: „Ține telefonul la nivelul ochilor. Durează 10 secunde.” Buton **„PORNEȘTE CAMERA”**. Atingerea asta cere și camera, și Wake Lock.
- Încărcare model (skeleton cerc pulsând): „Pregătim scanerul…”
- Pași: „Pune-ți fața în cerc” → „Privește drept” → „Întoarce încet capul spre stânga ←” → „Acum spre dreapta →”. Liniuțele se aprind verde, cu un „tic” la fiecare unghi.
- Ajutor pe loc:
  - „Apropie-te puțin”
  - „E prea întuneric. Caută o lumină.”
  - „Văd mai multe fețe. Rămâi singur în cadru.”
- După 15 s pe un pas: „Nu-i nimic. Continuă doar cu poza din față.” Link permanent: „Nu pot să-mi mișc capul”.
- Succes: bifa se desenează, cercul se umple. **„GATA, [NUME]! TE ȘTIM DIN 3 UNGHIURI.”** Trecere automată după 1,2 s. Camera se oprește (LED-ul se stinge, semn de încredere).
- Permisiune refuzată:
  - „Fără cameră nu te putem scana. Deschide Setări › Safari › Cameră › Permite, apoi revino.”
  - Buton „Folosesc o poză din galerie”.

### 3. Urcă în fondul comun
- Titlu: **„AI POZE DE AZI? URCĂ-LE.”** Sub el: „Te ajută pe tine și pe alții: în fiecare poză pot fi zeci de oameni care se caută.”
- Buton mare: **„ALEGE DIN GALERIE”** (poze + clipuri, mai multe deodată). Link: „Sar peste, caut doar în ce au urcat alții”.
- Grilă cu miniaturi, fiecare cu inel de progres. Sus, o bară totală: „12 din 18 urcate · 140 MB”.
- Stări:
  - „Ține ecranul aprins până termină.” (cu Wake Lock activ)
  - Pe rețea proastă: „Conexiunea e lentă. Continuăm automat de unde am rămas.” (tus)
  - Clip prea lung: „Clipul are peste 60 de secunde. Taie-l în Photos și încearcă din nou.”
  - Fișier necunoscut: „Formatul ăsta nu merge. Încearcă JPEG, MP4 sau MOV.”
- Buton (activ și în timpul urcării): **„FĂ-MI AFTERMOVIE-UL”**.

### 4. Căutarea: „Te-am găsit”
- 0–2 s: skeleton de 6 dreptunghiuri verticale care pâlpâie, cu textul „Căutăm prin 240 de poze și clipuri…” (numărul vine din `/api/stats`).
- Pe măsură ce apar momente, cardurile se întorc unul câte unul cu miniatura: **„TE-AM GĂSIT ÎN 7 MOMENTE”**. Sub fiecare: „14:30 · Masa Zoro · filmat de altcineva”.
- „Ești tu?”: atingi o miniatură, apoi „Nu sunt eu”. Cardul dispare și fața merge în `exclude_faces`.
- `pending_media > 0`: „Mai indexăm 3 fișiere urcate de tine. Le punem și pe ele.”
- **Nu te-am găsit** (`no_match`), fără ton de eroare:
  - „Încă nu apari în ce s-a urcat până acum.”
  - „Fă-ți o poză în colțul foto sau urcă clipurile tale. Te anunțăm când apari.”
  - Butoane „URCĂ POZE” și „CAUTĂ DIN NOU”.

### 5. Montajul
- Inel mare de progres (`progress`) și text care se schimbă la ~3 s:
  - „Alegem cele mai bune secunde…”
  - „Tăiem pe ritmul piesei…”
  - „Punem numele tău pe final…”
- Fundal: miniaturile momentelor, care trec lent (Ken Burns).
- După 20 s: „Durează mai mult decât de obicei. Poți închide, filmul te așteaptă aici.” (tokenul rămâne în `localStorage`).
- Eroare: „Ceva s-a blocat la montaj. Încercăm din nou?” plus butonul **„ÎNCEARCĂ DIN NOU”**.

### 6. Dezvăluirea („wow”)
1. Ecran negru, vibrație, „[NUME], E GATA.” (0,8 s).
2. Trei carduri în stil Wrapped, trecute automat sau cu atingere, cu bare de progres sus ca la Stories:
   - „7 MOMENTE”
   - „3 FILMATE DE ALȚII”
   - „MOTORUL RINGULUI · FAN #42” (din `end_card`)
3. Clipul pornește pe tot ecranul, mut, în buclă, plus confetti verde și magenta. Pastilă: „🔊 Atinge pentru sunet”.
4. Bara de jos:
   - **„DISTRIBUIE”** (foaia de distribuire; înainte de prima folosire: „Alege Instagram → Story”)
   - **„SALVEAZĂ”**
   - „Refă” (alt interval sau altă piesă)
5. Eticheta fixă: „Montaj realizat automat cu AI din imagini reale.”
6. Dacă distribuirea nu merge: „Ține apăsat pe video și alege „Salvează videoclipul”.”

### 7. Datele mele
- Accesat din colțul de sus (iconiță de om) pe orice ecran.
- Listă cinstită:
  - „Selfie-ul tău (3 unghiuri)”
  - „18 fișiere urcate de tine”
  - „1 aftermovie”
  - „Amprenta feței: un șir de numere, nu o poză”
- Buton roșu, cu contur: **„ȘTERGE TOT”**. Confirmare: „Ștergem selfie-ul, amprenta, fișierele tale și filmul. Nu se poate anula. Pozele în care apari, urcate de alții, rămân la ei, dar nu te mai putem găsi în ele.” Butoane: „Da, șterge tot” / „Renunț”.
- După: „Gata. Nu mai avem nimic despre tine.” Tokenul se șterge din `localStorage` și te întorci la ecranul 1.

## Modele de copiat

| Model | Ce luăm | Sursa |
|---|---|---|
| Înscrierea Face ID | Cerc, liniuțe radiale care se aprind în direcția capului, două treceri, bifă finală, fără buton de declanșare | https://support.apple.com/en-us/108411 |
| Revolut / Onfido / Veriff (selfie KYC) | Oval pe fundal închis, o singură instrucțiune scurtă, captură automată, ajutor pe loc („prea întuneric”) | https://documentation.onfido.com/sdk/web/ (ghid de UX pentru captură) **[descris din memorie]** |
| Snapchat (permisiuni) | Ecran propriu care explică **înainte** de dialogul sistemului de ce cerem camera (pre-prompt), ca refuzul să nu fie definitiv | https://developer.apple.com/design/human-interface-guidelines/privacy |
| Apple Memories / Google Photos | Notificarea „Ai o amintire nouă”, o copertă cu un cadru bun, redare automată cu muzică, titlu cu data și locul | https://support.google.com/photos/answer/9454489 |
| Spotify Wrapped | Carduri verticale cu bare de progres sus, o cifră uriașă pe card, culori saturate, ultimul card făcut să fie distribuit | https://newsroom.spotify.com/wrapped/ |
| BeReal | Urgență cu fereastră scurtă: bate cu `POST /api/push` („Filmează acum!”) | https://bereal.com/ |
| Google Photos / WeTransfer (urcare) | Progres per fișier + total, continuare automată, poți naviga în timp ce urcă, „Ține ecranul aprins” | https://wetransfer.com/ |
| Așteptarea progresivă | Rezultate parțiale în câteva secunde (miniaturile momentelor), apoi progres real, nu un spinner gol | https://www.nngroup.com/articles/progress-indicators/ |
| Skeleton | Forma rezultatului (carduri verticale) încă din prima secundă | https://www.nngroup.com/articles/skeleton-screens/ |
| Ștergerea datelor | Un singur buton, ce se șterge scris în cuvinte simple, confirmare cu consecința, mesaj final clar | https://developer.apple.com/design/human-interface-guidelines/privacy |

## Alegeri tehnice pentru front-end

| Ce | Alegere | Versiune / licență | De ce |
|---|---|---|---|
| Schelet | `npm create vite@latest app -- --template react-ts` | Vite 8.4.2 (MIT), React 19.3.1 (MIT) | Cel mai rapid drum la o pagină statică cu `base: './'` |
| Stil | Tailwind CSS v4 (`@tailwindcss/vite`) | 4.3.5 (MIT) | Jetoanele din `peach-please-ecrane.md` devin `@theme { --color-neon: #39FF14 … }` |
| Animații | `motion` (fost Framer Motion): `AnimatePresence` între ecrane, `layout` pe carduri, `useReducedMotion` | 15.0.2 (MIT) | Trecerile de ecran și cardurile Wrapped în câteva linii |
| Confetti | `canvas-confetti` | 1.9.4 (ISC) | 3 KB, `disableForReducedMotion: true` |
| Lottie | **Nu azi.** Dacă vrem o bifă animată: SVG + `stroke-dashoffset` | — | Un fișier în minus, un pachet de 60 KB în minus |
| Kit de componente | Fără. 6–8 componente proprii (Button, Card, Ring, Sheet, Toast) | — | Nu se potrivește niciun kit cu stilul neon |
| Față | `@mediapipe/tasks-vision` **fixat 1.2.3**, `.wasm` + `face_landmarker.task` în `public/` | Apache-2.0 | 1.4.0 are o zi. Fără CDN pe Wi-Fi-ul sălii |
| EXIF | `exifr` (doar `DateTimeOriginal`, `OffsetTimeOriginal`, GPS) | 7.1.3 (MIT), nemodificat din 2022, dar stabil | Citit înainte de micșorare |
| Urcare | `tus-js-client` | 4.3.1 (MIT) | Reluare automată |
| Vibrații | `navigator.vibrate` pe Android; pe iOS trucul cu `switch` (pachetul `ios-haptics`) | MIT | Bonus, nu critic |
| PWA | Doar `manifest.webmanifest` + icon 192/512 + `apple-touch-icon` + `theme-color: #000`. **Fără service worker** (`vite-plugin-pwa` 2.0.0 doar după 22:00) | — | Un SW pus azi poate servi o versiune veche juraților |
| Fonturi | **Anton** (titluri, condensat, cel mai aproape de stilul banner) + **Inter** (text). Alternative: Archivo Black (mai lat), Bebas Neue (doar majuscule). Toate **SIL OFL 1.1**: se pot folosi și împacheta, nu se vând separat | `@fontsource/anton`, `@fontsource-variable/inter` | Găzduite local, fără Google Fonts la rulare |
| Mod fals | `VITE_MOCK=true` + un `api.ts` care întoarce formele din contract cu întârzieri realiste (ca să se vadă stările de încărcare) | — | Stările de încărcare se testează azi, nu la integrare |

Reguli mici, cu efect mare:
- `viewport-fit=cover` și `env(safe-area-inset-bottom)` pentru bara de jos. `100dvh`, nu `100vh`.
- `touch-action: manipulation`. Ținte de cel puțin 48 px. Contrast: negru pe `#39FF14` trece AA.
- Fixăm versiunile exact (`npm i -E`) și facem commit la `package-lock.json`.

## Neverificat

- `File.lastModified` pe iOS 18/26 (ora alegerii sau a capturii).
- Dacă alegerea din Photos pe iOS 18/26 încă comprimă clipurile și dacă păstrează `creationdate`.
- Dacă iOS 26 trimite HEIC cu `accept="image/*"` (fix-ul din 2024 spune că da) și dacă JPEG-ul convertit păstrează `DateTimeOriginal`.
- Dacă Chrome pe Android cere comutatorul nou „include locația” din Photo Picker (august 2026).
- Comportamentul camerei în browserele din Instagram și TikTok azi (iOS și Android).
- Limita de mărime pentru `navigator.share` cu fișiere; dacă Instagram din foaia de distribuire duce direct la Story.
- Dacă trucul de vibrație cu `switch` merge fără o atingere recentă.
- Fps-ul real al Face Landmarker pe telefoanele noastre și diferența GPU / CPU.
- Câte secunde trăiește o urcare când ecranul e blocat pe iOS.
- Suportul `Range` în versiunea de Starlette pe care o folosește Virgil (se verifică cu `curl -r`).
- Linkurile spre Onfido, Spotify Newsroom, NN/g și Google Photos sunt puse din memorie, nu deschise azi.
