# Planul de lucru în paralel · 12 dec., 12:20 → 22:00

Suntem la 12:20 și nimeni n-a scris cod încă. Avem cam 9 ore și jumătate. Planul e făcut ca să nu ne așteptăm unii pe alții: fiecare are folderul lui, contractul (`docs/contract.md` v2) e granița, iar până la integrare fiecare lucrează pe răspunsuri false.

## 0a. Schimbări de la 12:50 (au prioritate față de 0)

- **Fețe:** InsightFace `buffalo_l` (SCRFD-10G + ArcFace R50) e modelul principal, nu YuNet + SFace. Pe 4K: `det_size` 1280 pe cadre micșorate la 1920, plus 2×2 bucăți pe cadrele largi. Pe video: 5 cadre/s, urmărire cu ByteTrack (`supervision`), câte un șablon pe față din cele mai bune 5 cadre, prag de pornire 0,40. AdaFace IR-101 doar dacă testul arată fețe mici ratate. Detalii: `docs/domain/fete-si-server.md`.
- **Server cu placă video:** RunPod Secure Cloud, un L40S de 48 GB într-o regiune UE, cam 1,09 $/oră (vreo 205 $ pe 7 zile). Îl închiriază Virgil. Mac-ul rămâne rezervă.
- **Date de demo:** filmarea de la nunta Alinei și a lui Alex, cu acordul lor. Doar ei doi sunt căutați; invitații nu sunt identificați și nu se păstrează nimic despre ei. Pozele sunt la Robert, video-urile pe Drive.
- **Aplicații native:** Peach Please devine aplicație Expo pentru iPhone și Android (merge și pe Mac-urile M). Tab-ul Aftermovie deschide modulul web al lui Alex. Aplicația adaugă ce nu poate web-ul: propune singură pozele și clipurile de azi din galerie, locația reală, notificări. O face Robert; Virgil o instalează pe iPhone cu contul Apple al echipei.
- **Domeniu:** `peachplease.com` (dacă e liber) prin Cloudflare.

## 0. Uneltele alese (12:30, din `docs/domain/stack-final.md` și `docs/domain/ux.md`)

**Virgil · server**
- Python 3.12, FastAPI, ffmpeg nativ arm64 (din `/opt/homebrew`, nu cel Intel din `/usr/local`).
- **Fețe:** YuNet + SFace (`cv2.FaceDetectorYN`, `cv2.FaceRecognizerSF`), prag 0,363. Între 12:45 și 13:15 faci un test A/B cu InsightFace `buffalo_l` pe pozele zilei; dacă găsește clar mai mulți oameni, îl folosim la demo, declarat ca necomercial în README.
- **Amprente doar pentru cei cu selfie.** Din pozele altora păstrezi doar dreptunghiurile fețelor; când cineva își face selfie, treci din nou prin fond (ideea lui Alex).
- **Încărcare:** `tuspyserver` pentru clipuri mari, `pillow-heif` pentru HEIC, ora din EXIF / `com.apple.quicktime.creationdate`.
- **Montaj:** ffmpeg cu `h264_videotoolbox`, `crop` + `sendcmd` pe centrul feței netezit, tăieturi pe ritm cu `beat_this` (rulat o dată pe piesă), drop-ul scris de mână în `server/song.json`, accelerare pe drop, cartonașe animate, culoare cu `eq`/`curves`. Ieșire H.264/AAC cu `faststart` și răspuns la `Range`.
- **Texte:** Claude (`claude-opus-5-5`, efort mic), doar din date fără imagini.

**Alex · modulul fanului**
- Vite + React 19 + Tailwind 4 + `motion` + `canvas-confetti`, fonturi Anton + Inter găzduite local.
- **Selfie:** MediaPipe Face Landmarker **1.2.3**, găzduit local (nu 1.4.0, abia apărut), inel de progres, centru → stânga → dreapta.
- **Urcare:** `accept="image/jpeg,image/png,video/mp4,video/quicktime"`, ora citită cu `exifr` înainte de micșorare, clipurile prin `tus-js-client`, Wake Lock cât urcă.
- **Rezultat:** miniaturile „te-am găsit aici” cât lucrează serverul, apoi video `playsinline muted autoplay`, descărcarea fișierului înainte de apăsarea pe distribuire, `navigator.share` cu fișierul MP4.
- **În Instagram/TikTok** (browserul din aplicație): detectezi și arăți „Deschide în browser”.

**Robert · Peach Please, tablou, ecran live, zona de filmare**
- Același stack ca Alex, ca să puteți împărți componente.
- **Peach Please:** tab-ul Aftermovie deschide `/app` pe tot ecranul (nu iframe); dacă rămâne iframe, cu `allow="camera; microphone; web-share; fullscreen"`.
- **Ecranul live:** Web Audio pentru nivelul microfonului, `DeviceMotionEvent` cu permisiune cerută dintr-o atingere (iPhone).
- **Muzica pentru demo:** un imn „Peach Please” generat în Suno (cam 10 $), marcat ca AI, fără nume de artiști în prompt. Rezervă: o piesă de pe Pixabay. Îl dai lui Virgil până la 14:00, cu momentul drop-ului notat.
- **Zona de filmare:** telefon pe trepied, lumină, afiș cu acord, QR spre `/app` și QR pentru Cheers Cam.

**Teste de 2 minute, primul care are telefonul la îndemână** (lista completă în `docs/domain/ux.md`): GPS-ul din pozele urcate (așteptăm să lipsească, deci locul îl scoatem din oră + lineup), ora la clipuri, HEIC, camera în pagina deschisă din Instagram, distribuirea video pe iPhone.

**Bani:** Suno cam 10 $, Claude sub 1 $, domeniu pentru tunel dacă nu avem. Total cam 10–25 $.

## 1. Cine pe ce, fără suprapuneri

| | Virgil | Alex | Robert |
|---|---|---|---|
| **Ce** | Serverul: fețe, montaj, API, servirea paginilor | Modulul fanului (web): acord, selfie din unghiuri, urcare, aftermovie | Peach Please (macheta aplicației festivalului), tabloul casei de discuri, ecranul live, zona de filmare |
| **Folder** | `server/` | `app/` | `host/`, `dashboard/`, `screen/` |
| **Pagina** | `/api/*`, `/files/*` | `/app` | `/host`, `/dashboard`, `/screen` |
| **Funcții** | F3 F4 F5 F7, E1 E2 E3 E5, Cheers Cam | F1 F2 F6 F7, E8, selfie în stil Face ID | F8 F9, E4 E6 E7, Peach Please, colțul foto |
| **Nu atinge** | `app/`, `host/`, `dashboard/`, `screen/` | `server/`, paginile lui Robert | `server/`, `app/` |

`docs/contract.md` îl schimbă doar Virgil, după ce anunță în jurnal.

## 2. Cum stă repo-ul

```
server/            Python 3.12, FastAPI, OpenCV (YuNet + SFace), ffmpeg
  main.py          API + montează /app, /host, /dashboard, /screen din build-urile statice
  lineup.json      programul hackathonului ca lineup (îl scrie Robert, îl citește serverul)
  data/            fișiere, amprente, clipuri (în .gitignore)
app/               modulul fanului; build static în app/dist
host/              Peach Please; build static în host/dist
dashboard/         tabloul casei de discuri
screen/            ecranul mare cu energia sălii
```

- **Unelte front-end:** fiecare alege ce vrea (Vite + React sau HTML simplu), dar build-ul iese static în `<folder>/dist`, cu căi relative.
- **În dezvoltare:** fiecare front-end rulează pe serverul lui de dezvoltare cu proxy pentru `/api` și `/files` către `http://localhost:8000`.
- **Mod fals:** `MOCK=true` întoarce formele din contract. Se oprește la integrare.
- **Telefoanele:** se conectează prin tunelul HTTPS al lui Virgil (camera, microfonul și mișcarea cer HTTPS).

## 3. Ora cu oră

| Ora | Virgil | Alex | Robert | Ce trebuie să meargă |
|---|---|---|---|---|
| **12:20–12:45** | Mediu (Python 3.12, ffmpeg nativ), modelele YuNet + SFace, FastAPI „hello”, tunel HTTPS | Scheletul `app/`, ecranele pe mod fals | Scheletul `host/`, `server/lineup.json` cu programul zilei | Fiecare are pagina lui deschisă pe telefon prin tunel |
| **12:45–14:00** | `/api/join`, `/api/media`, indexarea fețelor pe poze, potrivirea selfie → momente | Acord + selfie simplu (o poză), urcare din galerie, ecranul de așteptare | Peach Please: Home (bandă, hero, butoane, anunțuri) + bara cu 5 tab-uri + tab-ul Aftermovie care deschide `/app` | **14:00 · A:** selfie pe telefon → urcare → serverul spune „te-am găsit în N fișiere” |
| **14:00–15:00** | Primul montaj: momentele găsite, tăiate fix la 2 s, vertical, cu eticheta AI → `/files/…mp4` | Rezultatul: redare, descărcare, distribuire, „Caută din nou” | Colțul foto și Cheers Cam: telefon pe trepied, lumină, afiș, QR; filmăm echipa | **15:00 · B:** primul aftermovie cap-coadă, pe telefonul unui jurat |
| **15:00–16:30** | Clipuri video în index (cadre la 2/s), tăieturi pe ritm (`beat_this`), cartonașe din lineup, Cheers Cam | Selfie în stil Face ID (MediaPipe, inel, centru/stânga/dreapta → `/api/join/frame`) | Tabloul `/dashboard` pe `/api/stats` + butonul „Filmează acum” (`/api/push`) | **16:30 · C:** aftermovie pe ritm, cu cartonașe; tabloul numără clipurile |
| **16:30–18:00** | Cartonașul final (Wrapped) + „Fan #”, „Ești tu?” (`/faces`), `DELETE /api/me` | „Ești tu?”, ștergerea datelor, ecranul pentru sub 16 ani ca machetă | Ecranul `/screen` cu energia sălii + senzorii pe telefon (`/api/sensors`) | **18:00 · D:** clipul complet, cu tot ce e „Trebuie” |
| **18:00–19:30** | Multicam după sunet **doar dacă D merge**; altfel robustețe | Testare pe 2 iPhone + 1 Android, erori, texte | Line-up și Map în Peach Please, sponsori fictivi în tablou | **19:30 · înghețăm funcțiile** |
| **19:30–21:00** | Indexăm tot fondul zilei, randăm dinainte clipurile juraților cu acord | Înregistrăm video-ul de rezervă al demo-ului | Slide-urile și scriptul de 4 minute | Demo-ul merge de 3 ori la rând |
| **21:00–22:00** | README: librării, licențe, părți AI | Repetiție | Repetiție | **22:00 · commit final pe `main`** |
| **Mâine 09:00–10:00** | Pornire, tunel, verificare | Test pe telefoane | Repetiție | Nimic nou |

Orele de trecere ale juriului nu le știm. La fiecare trecere arătăm ultimul punct atins (A, B, C sau D) și îl invităm pe jurat în colțul foto.

## 4. Unde ne legăm (singurele momente în care ne așteptăm)

1. **14:00 · Alex ↔ Virgil:** `app` trece de pe mod fals pe serverul real pentru join, media și clips.
2. **15:00 · Robert ↔ Virgil:** `lineup.json` citit de server; filmările din colțul foto urcate cu `source: photo_corner`.
3. **16:30 · Robert ↔ Virgil:** `/api/stats` și `/api/push` reale în tablou.
4. **17:30 · Robert ↔ Alex:** tab-ul Aftermovie din Peach Please deschide `/app` cu tokenul transmis (punte simplă: `?token=` sau `postMessage`, vezi `docs/domain/integrare.md`).

În rest, nimeni nu așteaptă pe nimeni.

## 5. Reguli ca să nu ne călcăm

- `git pull --rebase` înainte de fiecare push; commit mic la fiecare pas care merge.
- O intrare în jurnalul tău la fiecare punct (A, B, C, D) și oricând ești blocat mai mult de 15 minute.
- Fără fișiere cu oameni în repo: pozele, clipurile și selfie-urile stau în `server/data/`, care e în `.gitignore`.
- Fiecare librărie nouă intră în tabelul din README, cu licența.
- Dacă ai nevoie de ceva din contract care nu e acolo, scrii în jurnal „Pentru Virgil” și lucrezi mai departe pe mod fals.

## 6. Ce tăiem, în ordine, dacă suntem în urmă

1. Multicam (rămâne în pitch)
2. Sponsorii din tablou
3. Line-up și Map în Peach Please (rămân „COMING SOON”, ca în aplicația reală)
4. Ecranul live cu energia sălii
5. „Ești tu?” (pragul se ridică la 0,45)
6. Selfie-ul în stil Face ID (rămâne o poză simplă)
7. Cartonașul final și „Fan #”
8. Tăieturile pe ritm (rămân tăieturi fixe la 2 s)

**Nu se taie niciodată:** acordul, urcarea, găsirea după față, aftermovie-ul vertical cu eticheta AI, ștergerea datelor, Home + tab-ul Aftermovie din Peach Please, contorul din tablou.
