# Funcțiile produsului · ce facem azi, cine, în ce ordine

Scris pe 12 dec. 2026, înainte de 10:00. Sursă: README, `jurnal/DECIZII.md`, `jurnal/alex.md`, `docs/contract.md`, notele din `research_notes/Găsește te în mulțime plan final/` și deciziile luate azi-dimineață în discuție.
Documentul nu schimbă contractul. Propunerile pentru contract sunt la secțiunea 6 și se confirmă de toți trei.

> **Atenție:** specificația a fost scrisă pentru Expo. La 09:40 Alex a propus aplicație web, iar decizia nu e încă luată. Dacă rămânem pe web, funcțiile rămân aceleași, se schimbă doar uneltele: cameră și selfie prin `getUserMedia`, zgomot prin Web Audio (`AnalyserNode`), mișcare prin `DeviceMotionEvent` (pe iPhone cere permisiune la apăsarea unui buton), locație prin `navigator.geolocation`, distribuire prin Web Share. Toate cer HTTPS, deci tunelul către Mac.

## 0. Ce am hotărât deja (rezumat)

- **Fond comun:** oricine are aplicația poate urca poze și clipuri în fondul comun al evenimentului. Nu trebuie să-și facă selfie ca să urce.
- **Opt-in = selfie + o singură atingere de acord.** Doar cine a făcut asta este căutat în fond.
- **Fețele celor fără selfie** sunt detectate, comparate cu selfie-urile celor înscriși și aruncate imediat. Nu păstrăm nici vectorul, nici decupajul, nici coordonatele lor.
- **Lineup (cine, unde, când):** din el facem cartonașele de moment și alegem piesa de fundal. La demo, lineup-ul este programul hackathonului (deschidere, mentorat, pauza de masă, jurizare etc.).
- **Sponsori:** detectăm logouri fictive pe care le tipărim noi. Nu folosim logouri de mărci reale.
- **Extra, în ordinea asta:** cartonașe din lineup → cartonaș final tip Wrapped cu eticheta de fan → insigna „Fan #0042 Am fost acolo” → ecran mare cu energia mulțimii (nivel relativ, nu dB reali; aplicația deschisă) → multicam sincronizat după sunet → sponsori.
- **Doar în pitch:** aftermovie de grup (squad), traseu tip Strava, notificarea „filmează următoarele 10 s”, pașaportul de concerte, recunoașterea automată a piesei.
- **Ce nu e nou:** MyRun.eu face deja căutare de poze după selfie și are în beta detectarea logourilor de sponsori. Noutatea noastră este clipul montat pe ritm din materialul filmat de toată mulțimea, lineup-ul, multicamul și datele din senzori. Așa le prezentăm.

## 1. Povestea utilizatorului

### Fanul (6 pași)

1. **Intră.** Deschide aplicația, scrie prenumele și apasă o dată pe „Sunt de acord să fiu căutat în pozele de la eveniment”. Își face un selfie.
2. **Trăiește seara.** Cât ține aplicația deschisă, telefonul măsoară cât de tare e sala și cât se mișcă omul. Pe ecranul mare se vede energia mulțimii.
3. **Urcă.** Alege din galerie poze și clipuri. Toate intră în fondul comun, iar ce urcă el îi poate ajuta și pe alții.
4. **Cere filmul.** Apasă „Fă-mi aftermovie-ul”. Serverul îl caută în tot ce a urcat toată lumea.
5. **Primește clipul.** Primește un clip vertical tăiat pe ritmul piesei. Are cartonașe cu momentele din program, un cartonaș final cu eticheta lui de fan și insigna „Fan #0042”. Pe clip scrie „Montaj realizat automat cu AI din imagini reale”.
6. **Distribuie sau șterge.** Distribuie clipul cu o atingere. Oricând poate apăsa „Șterge-mi datele”.

### Casa de discuri (3 pași)

1. **Pune evenimentul.** Încarcă lineup-ul și piesele pe care are dreptul să le folosească.
2. **Urmărește seara.** Vede live câți fani s-au înscris, câte fișiere au fost urcate și unde a fost cea mai mare energie.
3. **Măsoară.** Vede câte aftermovie-uri s-au făcut și câte s-au distribuit pe fiecare piesă și pe fiecare moment din lineup, plus cât de des au apărut logourile sponsorilor.

## 2. Toate funcțiile

Prioritate: **T** = Trebuie, **AB** = Ar fi bine, **P** = Doar în pitch. Efort: S < 1 h, M 1–3 h, L > 3 h.
Criterii de juriu (cum le numim noi, verificați pe grila oficială): **Imp** = impact pentru artiști și case de discuri, **Ino** = inovație, **Teh** = execuție tehnică, **UX** = experiență și demo, **Vir** = potențial viral sau de creștere, **Etic** = date personale, consimțământ, AI etichetat.

| # | Funcție | Ce face (o frază) | Prio | Cine | Efort | Depinde de | Juriu | Risc |
|---|---|---|---|---|---|---|---|---|
| F1 | Acord și selfie | Prenume, o atingere de acord și selfie-ul trimise la `/api/join`. | T | Alex (app), Virgil (endpoint) | S | — | Etic, UX | Selfie fără față sau cu două fețe |
| F2 | Încărcare în fondul comun | Alegi mai multe poze și clipuri din galerie și se urcă pe rând, cu ora și locul. | T | Alex, Virgil | M | F1 (token) | UX, Teh | HEIC/MOV, Wi-Fi slab, oră lipsă |
| F3 | Indexarea fețelor | Pentru fiecare fișier detectăm fețele, le comparăm cu selfie-urile înscrișilor și le aruncăm pe cele fără potrivire. | T | Virgil | M | F1, F2 | Teh, Etic | Fețe mici sau întunecate, potriviri greșite |
| F4 | Alegerea momentelor | Din potriviri alegem cele mai bune 6–10 momente, în ordinea orei. | T | Virgil | S | F3 | Teh | Prea puține momente pentru un om |
| F5 | Montaj vertical pe ritm | Momentele sunt tăiate pe bătăile piesei, în 9:16, cu eticheta AI pe clip. | T | Virgil | M | F4, piesa | Ino, UX, Etic | ffmpeg: rotație, fps diferite |
| F6 | Cerere, progres, rezultat, distribuire | Cere clipul, arată progresul, redă clipul și deschide meniul de distribuire. | T | Alex | M | F5 | UX, Vir | Descărcarea clipului pentru distribuire |
| F7 | Ștergerea datelor | Un buton care șterge selfie-ul, senzorii, fișierele și clipurile omului. | T | Alex, Virgil | S | F1 | Etic | Fișiere urcate de alții în care apare omul (rămân, dar fără potrivire) |
| F8 | Senzori live | Nivelul relativ de zgomot, mișcarea și locul, trimise în pachete la 10 s cât aplicația e deschisă. | T | Robert | S | F1 | Ino, Teh | Permisiunea de microfon; nivelul nu e dB real |
| F9 | Tabloul casei de discuri (minim) | O pagină web cu înscriși, fișiere, clipuri făcute și distribuite pe piesă. | T | Robert | S | `/api/stats` | Imp | — |
| E1 | Cartonașe din lineup și piesa aleasă din lineup | Fiecare moment primește un cartonaș „11:42 · Deschiderea · Scena mare”, iar piesa vine din slotul în care fanul are cele mai multe momente. | AB (1) | Virgil (server), Robert (fișierul de lineup) | S–M | F4, F5 | Imp, Ino | Ore greșite pe fișiere |
| E2 | Cartonaș final tip Wrapped | Ultimele 3 s din clip: eticheta de fan („Pilon de primul rând”), 2 cifre și „generat cu AI”. Același cartonaș apare și ca imagine în aplicație. | AB (2) | Virgil (în clip), Alex (în aplicație) | S–M | F5, F8 | Vir, UX | Textul să nu jignească (etichete fixe, scrise de noi) |
| E3 | Insigna „Fan #0042 Am fost acolo” | Număr de ordine la înscriere, pus pe cartonașul final. | AB (3) | Virgil, Alex | S | F1 | Vir | — |
| E4 | Ecranul mare cu energia mulțimii | O pagină pe proiector cu un indicator live și cele mai tari momente, calculată din toate telefoanele. | AB (4) | Robert | M | F8 | Ino, UX, Vir | Wi-Fi la sală; pagina doar cu date agregate |
| E5 | Multicam sincronizat după sunet | 2–3 clipuri ale aceluiași moment, aliniate după sunet, cu tăieturi între unghiuri pe ritm. | AB (5) | Virgil | M–L | F3, F5 | Ino, Teh | Sunet saturat; corelație slabă |
| E6 | Sponsori: logouri fictive | Găsim logourile tipărite de noi în poze și clipuri și numărăm aparițiile în tablou. | AB (6) | Robert (detector), Virgil (integrare) | M | F2, F9 | Imp | Logo mic sau înclinat |
| E7 | Harta și graficul serii | Punctele fanului pe hartă și curba lui de energie, cu vârful marcat. | AB | Robert | M | F8, F2 | UX | GPS slab în interior |
| E8 | „Ești tu?” | Înainte de montaj, fanul vede 6–12 fețe găsite și le scoate pe cele greșite. | AB | Alex, Virgil | S–M | F3 | Etic, Teh | Ia timp din demo |
| P1 | Aftermovie de grup (squad) | Prietenii înscriși primesc un clip comun cu momentele în care apar împreună. | P | — | — | F3 | Vir | Consimțământ de grup |
| P2 | Traseu tip Strava | Drumul fanului între scene, peste cel mai bun cadru. | P | — | — | E7 | Vir | Locație exactă expusă |
| P3 | „Filmează următoarele 10 s” | Notificare la toți în timpul piesei principale ca să umplem fondul. | P | — | — | — | Vir | Notificări push în Expo Go |
| P4 | Pașaportul de concerte | Fiecare aftermovie e o ștampilă, plus „următorul concert lângă tine”. | P | — | — | — | Imp | — |
| P5 | Recunoașterea automată a piesei | Clipul este legat singur de piesa care se aude. | P | — | — | — | Imp | Versiunile live se recunosc greu |

## 3. Funcțiile „Trebuie” și „Ar fi bine”: cum verificăm că merg și cel mai simplu mod de a le face

Pe aplicație folosim doar module incluse în Expo Go (verificat în documentația Expo: `expo-camera`, `expo-image-picker`, `expo-image-manipulator`, `expo-audio`, `expo-sensors`, `expo-location`, `expo-sharing`, `expo-video`, `react-native-view-shot`). Le instalăm cu `npx expo install …`, ca versiunile să se potrivească cu SDK-ul.

### F1 · Acord și selfie (Alex, Virgil)
- **Gata când:** pe telefon scrii prenumele, apeși pe acord, faci selfie și primești `user_id`, `token` și `fan_number`. Fără bifă, butonul nu merge, iar serverul răspunde 403. Un selfie fără față primește 422 `no_face`, iar aplicația cere altul.
- **Cel mai simplu mod:** în aplicație, `expo-camera` (`CameraView` cu `facing="front"`, `takePictureAsync`), apoi `ImageManipulator` din `expo-image-manipulator`: redimensionare la 1280 px, salvare JPEG. Pe server, FastAPI cu `UploadFile` și `python-multipart`, `PIL.ImageOps.exif_transpose`, apoi YuNet pe selfie. Acceptăm doar o față. Vectorul SFace al selfie-ului îl ținem în memorie și într-un fișier local care nu intră în git.

### F2 · Încărcare în fondul comun (Alex, Virgil)
- **Gata când:** alegi 10 fișiere amestecate (poze HEIC de pe iPhone, clipuri MOV și MP4) și toate ajung `queued`, apoi `indexed`, cu ora corectă. Un fișier care a dat eroare se poate reîncerca.
- **Cel mai simplu mod:** `ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images','videos'], allowsMultipleSelection: true, exif: true })`. Ora se ia din `exif.DateTimeOriginal`. Pozele se transformă în JPEG pe telefon cu `expo-image-manipulator` (maxim 1920 px). Clipurile se trimit așa cum sunt, și MOV, și MP4. Se urcă unul câte unul cu `fetch` și `FormData`, maxim 2 în paralel. Pe server: `ffprobe` pentru durată, rotație și `creation_time`. Dacă telefonul nu a dat ora, o luăm din EXIF sau ffprobe, iar la final ora la care a fost urcat fișierul.
- **De verificat pe telefon:** dacă iOS păstrează GPS-ul în EXIF la pozele din galerie. Dacă nu, `lat`/`lon` rămân goale, nu e blocant.

### F3 · Indexarea fețelor (Virgil)
- **Gata când:** pe 3 poze făcute acum cu echipa, scriptul afișează cine apare în fiecare poză și cu ce scor. O față a unei persoane fără selfie nu lasă nicio urmă pe disc (verificăm cu `grep` în folderul de date: nu există nicio intrare fără `user_id`).
- **Cel mai simplu mod (API OpenCV verificat în `opencv_zoo`):**
  - `det = cv2.FaceDetectorYN.create("face_detection_yunet_2026may.onnx", "", (w, h), 0.8, 0.3, 5000)`, apoi `det.setInputSize((w, h))` și `_, faces = det.detect(img)`. Fiecare rând din `faces` are 15 valori: chenarul, cele 5 puncte și scorul.
  - `rec = cv2.FaceRecognizerSF.create("face_recognition_sface_2021dec.onnx", "")`, apoi `crop = rec.alignCrop(img, face)`, `feat = rec.feature(crop)` (128 de valori) și `rec.match(f1, f2, cv2.FaceRecognizerSF_FR_COSINE)`.
  - Pragul recomandat de `opencv_zoo` este similaritatea cosinus ≥ **0,363** (sau distanța L2 ≤ 1,128). Pornim de la 0,363 și îl calibrăm în 20 de minute pe pozele de azi. Dacă apar potriviri greșite, îl ridicăm spre 0,40–0,45.
  - Poze: la rezoluția întreagă, maxim 1920 px. Clipuri: 2 cadre pe secundă cu `ffmpeg -vf fps=2,scale=1280:-2`. Fețele mai mici de 40 px le ignorăm.
  - Indexul pornește de la selfie: pentru fiecare față din fond calculăm imediat similaritatea cu toți înscrișii. Păstrăm doar `(media_id, t, user_id, scor, chenar)` pentru scorurile peste prag, restul se aruncă. Când se înscrie un om nou, refacem doar comparația, deci trecem din nou prin fond: la volumul unei zile, câteva minute. Dacă e prea lent, ținem în memorie (niciodată pe disc) vectorii fețelor necunoscute până la sfârșitul zilei. Asta trebuie spus ca atare juriului, nu ascuns.
  - **Modelele se descarcă din `opencv_zoo` la 10:00 și nu intră în repo.**

### F4 · Alegerea momentelor (Virgil)
- **Gata când:** pentru un om cu cel puțin 3 apariții, `GET /api/clips/{id}` dă o listă `moments` ordonată după oră, fără duplicate la mai puțin de 3 s distanță.
- **Cel mai simplu mod:** scorul momentului = similaritatea × claritatea (varianța Laplacianului cu `cv2.Laplacian(gray, cv2.CV_64F).var()`) × mărimea feței. Pentru clipuri luăm o fereastră de 2–3 s în jurul celui mai bun cadru. Dacă omul are sub 3 momente, completăm cu cadre generale din fond (fără fețe potrivite) marcate `by_me: false`. Sub un moment, status `no_match`.

### F5 · Montaj vertical pe ritm (Virgil)
- **Gata când:** un MP4 de 15–20 s, 1080×1920, 30 fps, care se redă pe iPhone și Android, cu tăieturile pe bătăi și textul „Montaj realizat automat cu AI din imagini reale” vizibil tot timpul.
- **Cel mai simplu mod:** bătăile piesei le calculăm o singură dată (`librosa.beat.beat_track`), iar tăieturile le punem la fiecare 2 sau 4 bătăi. Fiecare moment se randează separat ca segment intermediar uniform: `crop=ih*9/16:ih` centrat pe față, `scale=1080:1920`, `fps=30`, `format=yuv420p`, `setsar=1`. Pozele primesc un zoom lent cu `zoompan` (scalăm întâi mare, ca să nu tremure). Apoi `concat`, peste care punem un PNG cu eticheta și piesa (`-ss` la refren, `-t 15`, `afade`). Export: `-c:v libx264 -preset veryfast -crf 20 -movflags +faststart` (sau `h264_videotoolbox`). Decupaj fix pe segment, fără urmărire în mișcare: aceea vine doar dacă rămâne timp.
- **Piesa:** doar o piesă pe care avem dreptul să o folosim (a noastră, una dată de organizator sau una cu licență liberă), declarată în README.

### F6 · Cerere, progres, rezultat, distribuire (Alex)
- **Gata când:** după „Fă-mi aftermovie-ul” se vede o bară de progres, apoi clipul pornește singur. „Distribuie” deschide meniul sistemului cu fișierul MP4. Pe `no_match` apare un mesaj clar („Încă nu te-am găsit. Urcă mai multe clipuri sau roagă-ți prietenii să urce.”).
- **Cel mai simplu mod:** interogare la 2 s (cum scrie în contract). Redare cu `expo-video` (`useVideoPlayer` și `VideoView`). Pentru distribuire, descărcăm întâi fișierul local cu `expo-file-system`, apoi `Sharing.shareAsync(uri, { mimeType: 'video/mp4' })`. După distribuire, `POST /api/clips/{id}/shared`. Pentru Instagram Stories direct ar trebui un development build, așa că rămânem la meniul sistemului.

### F7 · Ștergerea datelor (Alex, Virgil)
- **Gata când:** după „Șterge-mi datele”, `GET /api/clips/{id}` dă 404, iar tokenul primește 401. Pe disc nu mai există selfie-ul, vectorul, senzorii, fișierele și clipurile omului. Aplicația revine la ecranul de început.
- **Cel mai simplu mod:** toate fișierele unui om stau în `data/users/{user_id}/`. Ștergerea face `shutil.rmtree` pe acel folder, scoate rândurile lui din index și îi invalidează tokenul. În aplicație, o confirmare cu `Alert.alert`.

### F8 · Senzori live (Robert)
- **Gata când:** cu aplicația deschisă, serverul primește un pachet la 10 s. Valorile cresc când batem din palme și sărim.
- **Cel mai simplu mod:** `expo-audio`: `useAudioRecorder({ ...RecordingPresets.LOW_QUALITY, isMeteringEnabled: true })`, `recorder.record()`, apoi `useAudioRecorderState(recorder, 500).metering` (verificat în documentație: inclus în Expo Go; documentația nu dă intervalul valorilor, în practică dBFS negativi, maxim 0). Nu păstrăm sunetul: oprim și ștergem înregistrarea periodic. Mișcarea: `Accelerometer.setUpdateInterval(100)` din `expo-sensors`, mărimea = |√(x²+y²+z²) − 1| (în g). Locul: `Location.getCurrentPositionAsync` o dată pe minut. Doar cu aplicația deschisă (înregistrarea în fundal cere development build). Pe ecran scrie „nivel relativ”, nu „dB”.

### F9 · Tabloul casei de discuri (Robert)
- **Gata când:** o pagină web deschisă pe laptop, care se reîncarcă la 5 s, arată numerele din `/api/stats` și o bară pe piesă.
- **Cel mai simplu mod:** un singur fișier HTML servit de FastAPI (`StaticFiles`), cu `fetch` la 5 s și bare desenate în HTML/CSS sau cu Chart.js. Fără build și fără framework.

### E1 · Cartonașe din lineup și piesa din lineup (Virgil, Robert)
- **Gata când:** clipul are cel puțin 2 cartonașe de 1 s cu ora, numele slotului și scena din programul hackathonului. Dacă schimbăm slotul dominant al unui om, piesa se schimbă.
- **Cel mai simplu mod:** `server/data/lineup.json` cu `[{ "slot": "Deschiderea", "stage": "Sala mare", "start": "...", "end": "...", "song": "demo_a" }]`. Momentul primește slotul în care cade `taken_at`. Cartonașul se face cu `drawtext` din ffmpeg (fontul se dă explicit cu `fontfile=`) sau ca PNG generat cu Pillow și pus cu `overlay`. Piesa = cântecul slotului cu cele mai multe momente; dacă nu există, `demo`. Numele din lineup sunt doar sloturile hackathonului sau nume inventate, fără artiști reali.

### E2 · Cartonaș final tip Wrapped (Virgil, Alex)
- **Gata când:** clipul se termină cu un cartonaș de 3 s: eticheta de fan, 2 cifre (de exemplu „apari în 7 clipuri filmate de 4 oameni” și „vârful tău de energie: 15:42”) și „generat cu AI”. În aplicație, același cartonaș se poate salva ca imagine și distribui.
- **Cel mai simplu mod:** eticheta vine din reguli simple, nu din model (de exemplu cea mai mare mișcare → „Motorul ringului”, multe momente filmate de alții → „Vedeta mulțimii”, cele mai multe fișiere urcate → „Cronicarul serii”). Alegem dintr-o listă fixă de 6 etichete. Dacă folosim un LLM pentru o frază, îi trimitem doar cifre, fără nume sau imagini, și o declarăm. Pe server, Pillow face un PNG de 1080×1920 adăugat ca ultim segment. În aplicație, `captureRef(view, { format: 'png', quality: 1, result: 'tmpfile' })` din `react-native-view-shot`, apoi `Sharing.shareAsync`.

### E3 · Insigna „Fan #0042” (Virgil, Alex)
- **Gata când:** fiecare înscris are un număr unic și crescător, care apare pe cartonașul final și pe ecranul de rezultat.
- **Cel mai simplu mod:** un contor în SQLite (sau numărul de rânduri din tabelul de înscrieri + 1), returnat la `/api/join`. Text: „Fan #0042 · Am fost acolo · HACKSTAGE · 12.12.2026”. Fără blockchain și fără locație exactă.

### E4 · Ecranul mare cu energia mulțimii (Robert)
- **Gata când:** pe proiector, un indicator mare urcă vizibil în 2–3 s după ce sala aplaudă, cu cel puțin 3 telefoane deschise.
- **Cel mai simplu mod:** serverul ține ultimele valori ale fiecărui telefon (normalizate per telefon între minimul și maximul lui, ca să compensăm microfoanele diferite) și dă media prin `GET /api/live`, interogată de pagina web la 1 s. WebSocket-ul FastAPI e un pas următor, opțional. Pentru asta F8 trebuie să trimită la 1–2 s, nu la 10 s (vezi propunerea de contract). Pe ecran scrie „energie relativă”.

### E5 · Multicam sincronizat după sunet (Virgil)
- **Gata când:** din 3 clipuri filmate de noi în același timp, la același moment, scriptul dă decalajele (cu eroare sub 0,1 s), iar clipul final taie între unghiuri pe bătăi fără să sară momentul.
- **Cel mai simplu mod:** candidații sunt clipurile cu `taken_at` la mai puțin de 60 s unul de altul. `ffmpeg -ac 1 -ar 8000` scoate sunetul în WAV. Decalajul îl dă `scipy.signal.correlate(a, b, mode='full', method='fft')` pe anvelopa de energie (sau pe `librosa.onset.onset_strength`), unde vârful corelației este decalajul. Încrederea = raportul dintre primul și al doilea vârf; dacă e mic, folosim doar orele. Alternativă gata făcută: `audio-offset-finder` de la BBC (Apache-2.0). Pentru demo filmăm noi un moment cu 3 telefoane azi.

### E6 · Sponsori: logouri fictive tipărite (Robert, Virgil)
- **Gata când:** pe 10 poze cu logoul tipărit și 10 fără, detectorul găsește corect cel puțin 8 din 10 pe fiecare parte. Tabloul arată „Logo X: în 14 fișiere, 37 s pe ecran”.
- **Cel mai simplu mod:** OpenCV `cv2.ORB_create(2000)`, `BFMatcher(cv2.NORM_HAMMING)` cu testul raportului, apoi `cv2.findHomography(..., cv2.RANSAC)`. Logoul e găsit dacă avem cel puțin 15 potriviri bune. Logourile le desenăm noi (formă cu contrast mare și mult detaliu, nu text simplu) și le tipărim A4. Pentru clipuri rulează pe aceleași cadre la 2 fps ca F3.

### E7 · Harta și graficul serii (Robert)
- **Gata când:** ecranul arată punctele omului (poze, clipuri, senzori) și o curbă de energie cu vârful marcat.
- **Cel mai simplu mod:** în Expo Go, `react-native-maps` (inclus în Expo Go) sau, mai sigur în interior, o schemă a sălii desenată cu `react-native-svg` pe care se pun punctele după zonă. Curba se desenează cu `react-native-svg` (`Polyline`). Datele vin din `/api/me/night`.

### E8 · „Ești tu?” (Alex, Virgil)
- **Gata când:** înainte de montaj, fanul vede fețele găsite. Una scoasă nu mai apare în clip.
- **Cel mai simplu mod:** serverul dă decupaje mici (200 px) din fețele potrivite cu omul, care sunt deja ale lui. Aplicația le arată într-o grilă `FlatList` cu `numColumns={3}`. Cele scoase se trimit înapoi și se exclud.

## 4. Ordinea de construcție pe ore (10:00–22:00)

Orele de trecere ale juriului nu le știm încă. Presupunem 3 treceri, în jur de 13:00, 16:30 și 19:30; le mutăm când le aflăm.

| Ora | Virgil (server) | Alex (aplicație) | Robert (live, tablou) | Repere comune |
|---|---|---|---|---|
| 10:00–10:30 | Mediul Python, modelele YuNet și SFace descărcate, FastAPI pornit | Scheletul Expo, navigarea, `API_URL` și răspunsuri false | Fișierul de lineup (programul hackathonului), logourile fictive desenate și trimise la tipar | 10:30: contractul confirmat |
| 10:30–12:00 | F3 pe 3 poze, `/api/join`, `/api/media` | F1 (acord, selfie) pe răspunsuri false, apoi pe server | F8 senzori în `app/src/live/`, `/api/sensors` | Pozele și clipurile de test se filmează acum, cu acordul celor din ele |
| 12:00–13:00 | F4 plus primul montaj urât (F5 cu tăieturi fixe) | F2 încărcare pe server | F9 tablou minim | **12:45: tot drumul merge cap-coadă** |
| **Trecerea 1 (~13:00)** | Juriul vede: selfie pe telefon → urcare → în terminal apare „te-am găsit în 4 fișiere” → un prim clip vertical, încă simplu. Le dăm codul de eveniment ca să urce și ei. | | | |
| 13:00–15:00 | F5 pe ritm, eticheta AI, F7 pe server | F6 (progres, redare, distribuire), F7 în aplicație | E4 ecranul mare | 14:30: calibrarea pragului pe pozele zilei |
| 15:00–16:30 | E1 cartonașe și piesa din lineup | E3 insigna pe ecranul de rezultat, curățenie UX | E4 pe proiector, E7 dacă rămâne timp | |
| **Trecerea 2 (~16:30)** | Juriul vede: clipul pe ritm, cu cartonașe din program și eticheta AI, cu juratul în el (dacă a făcut selfie). Ecranul mare reacționează când bat din palme. Ștergerea datelor live. | | | |
| 16:30–18:30 | E2 cartonaș final, apoi E5 multicam | E2 în aplicație cu `view-shot`, E8 „Ești tu?” | E6 detectorul de logouri | 18:30: înghețăm funcțiile noi |
| 18:30–19:30 | Indexăm tot fondul zilei, reparăm erori | Testăm pe 2 iPhone și 1 Android | Tabloul cu sponsori și distribuiri | |
| **Trecerea 3 (~19:30)** | Juriul vede: clipul final cu cartonaș Wrapped și „Fan #00xx”, multicamul (dacă a ieșit), tabloul casei de discuri cu piese, sloturi și sponsori. | | | |
| 19:30–21:00 | Clipurile de rezervă randate dinainte, curățenie | Înregistrarea video a demo-ului (pentru cazul în care pică Wi-Fi-ul) | Slide-urile pentru pitch | |
| 21:00–22:00 | README: librăriile, licențele, părțile AI | Repetiția pitch-ului | Repetiția pitch-ului | 22:00: commit final pe `main` |
| Mâine (1 h) | Repetiție, reparații mici, nimic nou | | | |

**Ordinea de tăiere** (primul care pleacă, când suntem în urmă):
1. E6 sponsori (rămâne doar în pitch)
2. E5 multicam (rămâne în pitch, cu un clip făcut manual ca exemplu, spus ca atare)
3. E7 harta (rămâne doar graficul de energie)
4. E8 „Ești tu?” (pragul se ridică la 0,45)
5. E4 ecranul mare (rămân doar senzorii pe telefon)
6. E2 cartonașul final (rămâne insigna E3 ca text pe clip)
7. E1 cartonașele (o singură piesă pentru toți)
8. Zoom-ul pe poze și tăieturile pe ritm din F5 (rămân tăieturi fixe la 2 s)

F1–F4, F6, F7, eticheta AI din F5 și F9 nu se taie.

## 5. Ce le spunem juraților la fiecare regulă

- **Cod scris la eveniment:** repo-ul are doar documente până la 10:00, iar commit-urile sunt mici și dese.
- **Fără deepfake:** nu generăm și nu modificăm fețe. AI-ul doar alege, taie și scrie texte.
- **AI etichetat:** pe clip, pe cartonaș și în README.
- **Muzică și nume:** doar piese pe care avem dreptul să le folosim, doar nume din programul hackathonului și logouri inventate de noi.
- **Fețe:** căutăm doar oamenii cu selfie și acord. Ceilalți sunt comparați și aruncați, iar totul rulează pe Mac-ul nostru.

## 6. Propuneri pentru `docs/contract.md` (doar propuneri, nu sunt aplicate)

### 6.1 Răspunsuri propuse la cele 5 întrebări ale lui Alex

1. **HEIC și MOV.** Pozele le face aplicația JPEG (`expo-image-manipulator`, maxim 1920 px). Clipurile rămân cum sunt: serverul primește MOV și MP4 (și HEVC), le citește cu ffmpeg și le convertește el. Limite: 60 s și 200 MB pe clip. Câmpul `file` acceptă deci `image/jpeg`, `video/mp4` și `video/quicktime`.
2. **`video_url` și tokenul.** Da, se lipește după `API_URL`. Fișierul se descarcă **fără** `Authorization`, ca `expo-video` și descărcarea pentru distribuire să meargă simplu. În schimb numele lui e greu de ghicit (`/files/j_7_k3f9x2.mp4`) și se șterge la `DELETE /api/me`.
3. **Erori.** Același corp peste tot: `{ "error": "cod_scurt", "message": "text în română pentru om" }`. Coduri: 400 `bad_request`, 401 `bad_token`, 403 `no_consent`, 404 `not_found`, 413 `too_large`, 415 `bad_type`, 422 `no_face` sau `many_faces` (doar la selfie), 500 `server_error`. Aplicația arată `message`.
4. **`taken_at` lipsă.** Devine opțional. Serverul îl ia din EXIF sau ffprobe (`creation_time`) și, la nevoie, folosește ora la care a primit fișierul. În `moments` apare `time_source: "phone" | "file" | "upload"`, ca să știm cât să ne bazăm pe el.
5. **Cerere cu fișiere încă `queued`.** Da, se poate. Jobul așteaptă întâi fișierele omului (maxim 60 s), apoi lucrează cu ce e indexat. În `GET /api/clips/{id}` apare `pending_media: 2`. Pentru fișierele urcate mai târziu de alții, aplicația poate cere un clip nou, cu un buton „Caută din nou”.

### 6.2 Alte modificări cerute de funcții

- **`POST /api/join`:** `selfie` devine opțional. Fără selfie omul poate doar urca (`can_search: false`). Cu selfie, `consent` rămâne obligatoriu. Răspunsul adaugă `fan_number` (E3). (F1, F2)
- **`GET /api/media/{media_id}`:** `{ "status": "queued | indexed | error", "error": … }`, ca aplicația să arate starea fiecărui fișier. (F2)
- **`POST /api/sensors`:** câmpul `db` se redenumește `level_dbfs` (valoarea brută din `expo-audio`, nu dB reali). Pachete la 2 s în loc de 10 s cât e pornit ecranul mare. (F8, E4)
- **`GET /api/live` (nou, public, doar agregat):** `{ "energy": 0.72, "phones": 14, "peak": { "t": "…", "slot": "Deschiderea" } }`. (E4)
- **`GET /api/lineup` (nou):** `[{ "slot", "stage", "start", "end", "song" }]`, folosit de cartonașe, tablou și aplicație. (E1)
- **`POST /api/clips`:** `song` poate fi `"auto"` (piesa din lineup). Opțional `exclude_faces: ["f_12", …]` de la „Ești tu?”. (E1, E8)
- **`GET /api/clips/{job_id}`:** adaugă `song`, `pending_media`, `end_card: { "label": "Motorul ringului", "fan_number": 42, "stats": ["…", "…"] }`, iar în `moments[]`: `slot`, `stage`, `time_source` și opțional `angles: ["m_91", "m_97"]` pentru multicam. (E1, E2, E5)
- **`GET /api/clips/{job_id}/faces` (nou):** decupaje cu fețele găsite ale omului: `[{ "face_id", "url" }]`. (E8)
- **`GET /api/stats`:** adaugă `by_slot: [{ "slot", "clips", "media" }]`, `sponsors: [{ "logo", "media", "seconds" }]` și `energy_peak`. (F9, E6)
- **`DELETE /api/me`:** răspunde 204, iar tokenul nu mai merge după aceea. (F7)

## 7. Mărci de neverificat (de testat azi, nu le prezentăm ca sigure)

- Pragul SFace de 0,363 vine din `opencv_zoo` (testul lor), nu din fețe de concert. Se calibrează pe pozele de azi.
- Numele exact al fișierului SFace (`face_recognition_sface_2021dec.onnx`) și dacă YuNet `2026may` merge cu versiunea noastră de OpenCV (notele spun că `2023mar` e pentru OpenCV 4.x). Verificăm la 10:00.
- Viteza de indexare pe M1 Pro (ms pe cadru, câte fețe pe cadru de mulțime): estimare, nemăsurată.
- Intervalul valorilor `metering` din `expo-audio`: documentația nu îl dă. Presupunem dBFS negativi, maxim 0.
- Dacă `expo-image-picker` păstrează GPS-ul și ora în `exif` pentru pozele din galerie pe iOS și Android. Camera iOS nu pune GPS (scrie în documentație).
- Dacă modul `compatible` din `expo-image-picker` transformă HEIC în JPEG și HEVC în H.264. Documentația nu spune, deci nu ne bazăm pe el.
- Dacă distribuirea unui MP4 prin `expo-sharing` ajunge în Instagram sau TikTok ca video pe ambele sisteme.
- Precizia sincronizării după sunet pe sunetul saturat dintr-o sală. Încercăm pe clipurile filmate de noi.
- Cât de bine găsește ORB logourile mici sau înclinate în clipuri la 2 fps.
- Dacă juriul testează pe telefoanele noastre sau prin Expo Go (încă nehotărât în `DECIZII.md`), Wi-Fi-ul de la sală pentru ecranul mare și orele exacte ale trecerilor juriului.
- Criteriile oficiale ale juriului (în tabel le-am numit noi): de verificat în regulament.
- Ce spune MyRun.eu despre sine (selfie search și logouri în beta) vine din notele de cercetare, nu l-am reverificat azi.
