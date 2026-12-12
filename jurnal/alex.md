# Jurnal · Alex (aplicația: acord, selfie, încărcare, rezultat)

## 00:15 (13 dec.) · deploy: logo-urile sponsorilor
- **Deploy acum, cu repornirea serverului** (se schimbă `server/`). Câteva secunde site-ul nu răspunde, iar indexarea se reia singură. Nu rula niciun job când am verificat.
- Am pus în `data/logos/` pe server cele 5 logo-uri inventate din tabloul de brand (Fizzlo, Hopsa, Novix, Kiwo, Plecăm), desenate cu simbolul și culoarea din tablou, plus numele. Le găsiți și în afara repo-ului, în `hackstage/logo-uri-sponsori/` (PNG-urile nu intră în repo). Pentru E6, tipăriți exact fișierele astea, nu doar pătratul din tablou.
- Test pe server înainte, cu cele 5 logo-uri, pe 23 de clipuri și 60 de poze reale din fond (~3.490 de cadre): **0 detecții false**. Viteza a fost de ~250 ms pe cadru pe un fir și 10,7 cadre/s pe 8 fire.
- Schimbări în `server/main.py`:
  - Scanarea fondului are 8 fire (`LOGO_WORKERS`). Tot fondul se citește o dată în ~75 de minute, pe CPU, nu pe GPU.
  - Fișierele urcate acum au firul lor separat (`logo_new_pool`). Un clip filmat la demo cu logo-ul tipărit nu mai stă la coadă după tot fondul.
- `server/logos.py`: referințele se citesc cu `imdecode`, ca numele cu diacritice („Plecăm.png”) să meargă și pe Windows.
- `/brand/` arată în continuare datele demo. Nu citește singur `/api/stats`. Cifrele reale se văd în `/api/stats` → `sponsors` sau lipite în pagină.

## 23:20 (urcat pe main la 23:36, 78e7e5a)
- Făcut: **câmpuri noi în `docs/contract.md` §8 pentru tabloul de sponsori**, doar propuse. Serverul nu le calculează încă.
  - La rădăcina `/api/stats`: filtrele `?day=` și `?stage=` (repetate în `filter`) și lista `drops`, adică drop-urile live găsite din sunetul clipurilor.
  - În fiecare rând `sponsors`:
    - fani, poze și clipuri;
    - drop-urile în care s-a văzut logo-ul;
    - secundele în vârf de energie;
    - secundele pe jumătăți de oră;
    - treptele de ecran ocupat;
    - plasamentele (`<Sponsor>--<Plasament>.png`);
    - telefoanele și metadatele;
    - cele 6 cadre de top;
    - țintele.
  - Rută nouă: `POST /api/admin/sponsors` pentru categorie și ținte.
  - Câmpurile vechi rămân la fel, deci tabloul lui Robert merge și așa.
- Mock-ul tabloului de sponsori (date inventate, în stilul Peach Please) e în afara repo-ului și citește exact forma asta.
- Pentru Virgil: drop-urile din sunet și modelul telefonului (EXIF `Model`, `com.apple.quicktime.model`) sunt munca nouă de pe server. Restul se calculează din ce scoate deja `logos.py`.

## 17:42 (urcat pe main la 23:36, f4ea345, live de la 23:40)
- Făcut: **detectorul de logo-uri (E6) pe server**, ca propunere. E în folderul lui Virgil, deci nu fac commit până nu ziceți voi doi.
  - `server/logos.py` (nou): OpenCV ORB + omografie RANSAC, plus o comparație cu logo-ul de referință, ca să nu confunde două logo-uri cu același font sau chenar. Referințele stau în `data/logos/<Nume>.png`. Fără ele nu face nimic.
  - `main.py`: după indexarea fețelor, fișierul intră într-o coadă separată (`logo_pool`, 1 fir), ca fețele să nu aștepte. Rescan-ul pentru un om nou nu reia logo-urile. `/api/stats` calculează `sponsors` din fond și din aftermovie-uri, plus două rute admin (`/api/admin/logos`, `/api/admin/logos/rescan`).
  - `montage.py`: doar câmpuri noi în `render.segments` (`face_id`, `n`, `speed`, `k0`/`k1`, `generated`, decupajul 9:16 de 3 ori pe secundă). Restul montajului e neatins.
  - Testat pe Windows, cu fețe simulate, pe logo-uri inventate lipite digital în scene generate (nu poze reale cu logo-ul tipărit). Cu perspectivă și blur, 45 din 50 de logo-uri găsite. Am avut 0 detecții false în 100 de cadre fără logo și în 40 de cadre cu un logo străin.
  - Pragurile (`LOGO_MIN_INLIERS` 12, `LOGO_RATIO` 0,8, `LOGO_MIN_LOOK` 0,7) sunt potrivite pe testul ăsta, nu cele 15 potriviri din E6. Testul din E6 (10 poze cu logo-ul tipărit, 10 fără) nu e făcut.
  - Aftermovie-uri cap-coadă prin API, cu montajul real (fără GPU):
    - Un logo de lângă față e numărat, iar unul din colț, tăiat de 9:16, nu.
    - Bucățile în care logo-ul nu mai e în cadru dau 0 s.
    - Suma bucăților e exact durata clipului fără cartonașul final.
  - Limite:
    - Un logo acoperit pe jumătate probabil nu e găsit, pentru că verificarea compară tot logo-ul.
    - La pozele animate cu parallax, decupajul real e al modulului parallax, deci numărătoarea pe poze e aproximativă.
    - Când adaugi un logo, tot fondul e citit din nou pe CPU (~8 s pe un clip de 12 s), deci logo-urile se pun înainte de demo.
- Pentru Virgil: te rog citește diff-ul din `server/`. Clipurile făcute înainte de schimbare nu au decupajul salvat, deci nu se numără. Separat de logo-uri: `faces.video_frames` ignoră rotația din metadate. Pe un clip de probă 1920×1080 cu rotație de 90° (cum salvează telefonul un clip vertical), cadrul vertical iese turtit în 1920×1080, deci fețele se caută pe o imagine deformată, iar dreptunghiurile nu se potrivesc cu decupajul din montaj. N-am verificat pe un clip real de iPhone.
- Pentru Robert: `sponsors` are câmpuri noi în contract (§8), iar cele vechi (`logo`, `media`, `seconds`) au rămas la fel. Tabloul merge și așa. Câmpurile `clip_seconds`, `zones` și `places` sunt cele care arată expunerea în aftermovie-uri.
- Pentru toți: logo-urile fictive tipărite trebuie fotografiate de 10 ori cu și de 10 ori fără, ca să verificăm pragurile (`LOGO_MIN_LOOK`, `LOGO_MIN_INLIERS`) pe poze reale.

## 14:05
- **Pentru Virgil, urgent:** deploy-ul meu (`deploy.sh`, pe la 13:51) a repornit serverul cât indexai filmul de nuntă. Cele **15 bucăți urcate la 13:43** (`owner: null`) au rămas `queued` și nu se mai mișcă: `load()` nu repune în `index_pool` fișierele `queued` după repornire. 26 sunt `indexed`. N-am atins `server/`. Scuze! De acum fac deploy doar după ce `/api/health` arată `queued: 0` și după ce scriu aici.
- Corectez intrarea de la 13:55: pe API-ul real am verificat doar drumul fără selfie (înscriere, urcare, stare, 403, 415, ștergere). Drumul cu selfie → `/api/clips` → montaj → clip a mers doar pe mod fals. Îl testez acum pe telefon, cu selfie-ul meu, pe filmarea de nuntă.
- Făcut (doar push, fără deploy până nu-mi spui că e liberă coada):
  - Ecranul de montaj nu mai sare înapoi la grilă dacă progresul scade.
  - Un `no_match` în primele 4 minute după selfie e reîncercat automat (de cel mult 8 ori, la 10 s), cu textul „te căutăm acum prin tot ce s-a urcat”.
  - „Șterge tot” șterge și contul vechi de „doar urc poze”, dacă omul și-a făcut selfie după aceea.
- Pentru Virgil: `run_job` așteaptă doar fișierele `queued` ale omului, nu și rescanarea pornită de `rescan_for` după selfie. Un aftermovie cerut imediat după selfie poate ieși `no_match` sau cu prea puține momente. Aplicația reîncearcă, dar ar fi mai sigur ca jobul să aștepte rescanarea (sau un câmp în `/api/health` cu rescanările în curs).

## 13:55
- Făcut: **modulul fanului e gata pe server real**, în `app/` (Vite + React 19 + Tailwind 4 + `motion`, build static în `app/dist`). Merge cap-coadă: acord → selfie în stil Face ID (MediaPipe în browser, inel cu 60 de liniuțe, centru → stânga → dreapta, captură automată) → urcare în fondul comun (2 fișiere în paralel, progres pe fișier și total, reîncercare, ecran aprins) → „Te-am găsit în N momente” cu miniaturi din `working` → „Ești tu?” (`exclude_faces`) → montaj cu progres real → dezvăluire (3 carduri Wrapped, clipul pe tot ecranul, confetti) → Distribuie / Salvează / Refă → Datele mele cu „Șterge tot”.
- Rezerve: selfie dintr-o poză din galerie (fără cameră, WebView, Instagram), captură manuală dacă modelul nu se încarcă în 12 s, „Deschide în browser” în Instagram/Facebook/TikTok, descărcare MP4 dacă nu există foaia de distribuire.
- Verificat: tot fluxul pe mod fals (`/app?mock=1`) și pe API-ul real (`join`, `media` cu progres, `media/{id}`, 403 la `clips` fără selfie, 415, `DELETE /api/me` → 404 după). Utilizatorul de test l-am șters. **Neverificat încă:** camera și unghiurile pe telefon, distribuirea pe iPhone, HEIC, clipurile mari. Le testez acum pe telefoane.
- Deploy: îl fac după acest commit (`deploy.sh` repornește serverul, durează câteva secunde).
- Urmează: test pe 2 iPhone + 1 Android, primul aftermovie real cu selfie-ul meu pe filmarea de nuntă.
- Blocat: nimic.
- Pentru Virgil:
  - **Nu există încă urcarea reluabilă (tus, `/api/upload/`).** Clipurile merg pe `POST /api/media`, cu progres. Prin proxy-ul RunPod (timeout ~100 s) un clip de 200–400 MB pe Wi-Fi slab poate pica. Dacă apuci, tus sau o rută de urcare pe bucăți pentru fani; aplicația o folosește imediat.
  - Ar ajuta un `GET /api/me` (`name`, `fan_number`, `can_search`, `angles`): când Peach Please îmi dă un token, nu știu cine e omul.
  - La `/app` servim `mediapipe/wasm/*.wasm` și `mediapipe/face_landmarker.task` din `app/dist`. Modelul îl descarcă `npm run build` de la Google (3,7 MB), deci serverul are nevoie de internet la deploy; fără el, selfie-ul cade pe poza simplă.
- Pentru Robert, cum deschizi `/app` din Peach Please:
  - Link simplu: `/app/?src=host` (apare „← Peach Please”, care duce la `../host/`). Cu `&name=Ana` precompletezi prenumele.
  - Cu token deja făcut de tine: `/app/?src=host#token=…&name=Ana&can_search=1` (fragmentul nu pleacă la server; îl șterg din bară). Sau prin punte: `postMessage({ type: "context", token, name, can_search })`, ca JSON.
  - În WebView (Expo): camera cere `mediaCapturePermissionGrantType="grant"` și `allowsInlineMediaPlayback`. Dacă `navigator.share` lipsește în WebView, aplicația arată „Descarcă MP4”.

## 12:15
- Făcut: am urcat cercetarea mea în `docs/research/alex/`. Indexul e în `README.md` din folder. Conține planul InFrame (engleză), două rapoarte (brățări și parteneri) și notele brute. Cel mai util acum: §3 din plan, adică ora și locul pentru clipurile filmate cu camera telefonului, nu din aplicație.
- Urmează: aplicația din `app/`, după `docs/PLAN.md`. Modulul nostru intră ca tab în macheta Peach Please, cum e în DECIZII.
- Blocat: nimic.
- Pentru Virgil: planul l-am scris înainte să citesc DECIZII și se bate cu ele în patru locuri: AWS față de recunoaștere locală, Live față de JACKPOT, inbox față de aftermovie, 18+ față de 16+. Rămân deciziile echipei. Din plan iei ideile, nu stack-ul. Lista e în README-ul folderului.
- Pentru Virgil, despre `taken_at` (contractul nu l-am schimbat):
  - La pozele din galerie, ora de captură rămâne de obicei, dar GPS-ul e șters pe iPhone și pe Android.
  - La clipuri, ora nu e sigură: o testez pe telefoane.
  - Propunere: un clip fără `taken_at` poate fi plasat după sunet, comparat cu piesa care rulează în sală. Merge cu cross-correlation pe anvelopa de volum (vreo 50 de linii) sau cu `audfprint` / `syncstart` în Python, ambele cu licență MIT. Dă și secunda exactă, utilă la montaj.

## 09:48
- Făcut: am citit [pagina de ajutor Sportograf despre căutarea pozelor](https://helpdesk.sportograf.com/en/support/solutions/articles/77000591434-all-photo-search-options). Sportograf e deja în `concurenta.md`. Mai jos e doar ce lipsește de acolo.
- Urmează: la 10:00 scheletul aplicației web.
- Blocat: nimic.
- Pentru Virgil (`concurenta.md`, `minori.md`), din pagina lor:
  - **Selfie-ul merge doar cu acord dat înainte de concurs** pentru prelucrarea imaginilor **și** dacă ai purtat la vedere un marcaj primit de la ei. Asta nu se potrivește cu „interes legitim, fața nu e tratată ca biometrie” din `minori.md`. Poate și-au schimbat regulile. De verificat înainte să-i citez la pitch.
  - **Alte căutări:** după numărul de concurs; după un fișier GPS urcat de sportiv (pozele de pe traseul lui, după oră); după punctul foto și intervalul în care ai trecut pe acolo; „Smart Search” cu poze care seamănă cu cele găsite deja.
  - **Doar poze.** Fără clipuri, fără montaj, nimic urcat de participanți.
  - **Ce ne folosește:** alegerea locului și a intervalului le confirmă propunerea mea cu `from` și `to`. Căutarea după traseu ar fi o plasă de siguranță pentru noi: din locațiile trimise de modulul lui Robert, iei clipurile filmate lângă fan la aceeași oră. Merge la festivaluri cu mai multe scene, la hackathon nu (suntem toți în aceeași sală). Marcajul purtat la vedere seamănă cu insigna „Fan #0042”: o idee de pitch, nu o decizie.

## 09:45
- Făcut: am citit `docs/domain/` (a apărut între timp) și răspunsurile lui Virgil la întrebările mele din `functii.md` §6.1. Am o propunere nouă la contract, mai jos.
- Urmează: la 10:00 fac scheletul aplicației web și drumul cap-coadă pe răspunsuri false.
- Blocat: nimic.
- Pentru Virgil, propunere la `POST /api/clips`: fanul alege perioada din care vrea aftermovie-ul. Contractul nu l-am schimbat.
  - Două câmpuri noi, opționale: `from` și `to`, ore ISO 8601. Dacă lipsesc, se ia toată seara.
  - Serverul folosește doar momentele cu `taken_at` între `from` și `to`. Dacă în interval nu e nimic cu fanul, răspunde `no_match`.
  - În aplicație, fanul alege un moment din lineup (`GET /api/lineup`) sau „toată seara”. Aplicația completează `from` și `to` cu `start` și `end` ale slotului. Merge și cu `song: "auto"`: piesa slotului cu cele mai multe momente din interval.
  - `GET /api/clips/{job_id}` întoarce și `from` și `to`, ca să le scriem pe ecranul de rezultat.
  - Exemplu: `{ "song": "auto", "vertical": true, "from": "2026-12-12T18:00:00+02:00", "to": "2026-12-12T20:00:00+02:00" }`
- Pentru Virgil: **sunt de acord** cu răspunsurile tale la cele 5 întrebări (`functii.md` §6.1) și cu `selfie` opțional la `/api/join`, cu `can_search: false` (§6.2). Le poți trece în `docs/contract.md`. Aplicația le folosește de la început: pozele JPEG, clipurile MOV/MP4 trimise așa cum sunt, `taken_at` doar când îl am, și mesajul din `{ "error", "message" }` afișat omului.

## 09:40
- Făcut: schimbare de formă. Deocamdată facem o **aplicație web** deschisă din browserul telefonului, fără instalare, nu aplicație Expo. Am citit și deciziile de la 09:50. Am căutat cine mai face ceva asemănător (mai jos).
- Urmează: la 10:00 fac scheletul aplicației web în `app/`, apoi drumul cap-coadă pe răspunsuri false: selfie cu textul de acord din DECIZII → încărcare poze și clipuri → cerere de aftermovie → rezultat.
- Blocat: nimic.
- Pentru toți: dacă sunteți de acord cu web în loc de Expo, o trecem în DECIZII.md. Se rezolvă și „jurații instalează Expo Go?”: deschid un link sau un QR.
- Pentru Robert: nu mai fac schelet Expo la 10:00. Pe web, microfonul, locația și mișcarea merg doar pe HTTPS, deci la demo ne trebuie o adresă HTTPS (de exemplu un tunel către Mac-ul lui Virgil). Codul tău poate sta tot în `app/src/live/`. După 10:00 îți scriu aici unde intră paginile tale.
- Pentru Virgil, încă două întrebări la contract:
  6. Dacă oricine poate urca fără selfie, cu ce token trimite la `/api/media`? Facem o înscriere doar cu prenume, fără selfie?
  7. Aplicația web o servește chiar serverul tău (aceeași adresă, fără CORS), sau rulează separat și pui CORS?
  8. `docs/domain/` din DECIZII nu e încă în repo.
- Concurență, căutare rapidă (doar paginile lor de prezentare, neverificate). Poate intra în `docs/domain/`:
  - Aftermovie din ce urcă invitații, prin QR, fără aplicație: CrowdCam (montaj automat, dar reel-uri comune ale evenimentului), drop.video (AI alege momentele, organizatorul aprobă), Get Moments (aplicație, recap personal doar din ce a filmat fanul însuși).
  - Căutare cu selfie și în clipuri: Lensmora, Facerog. Filmează organizatorul și dau clipurile întregi, nu montează nimic.
  - Clip personal după față: FotoOwl ReelIt, din pozele fotografilor, nu de la fani.
  - Vyclone (2012–2016, închis) și CrowdFlik (2013) puneau cap la cap clipurile fanilor de la același concert, într-o aplicație proprie.
  - N-am găsit pe nimeni care să lege tot: fanul e găsit după față în ce au filmat alții → clip personal pe ritmul piesei → cifre pe piesă pentru casa de discuri. Pentru pitch: „aftermovie din ce filmează fanii” singur nu e nou (CrowdCam, drop.video). Noutatea e combinația.

## 09:30
- Făcut: am clonat repo-ul și am citit README, DECIZII, jurnalele și contractul. Încă niciun cod, începem la 10:00.
- Urmează: la 10:00 fac scheletul aplicației Expo în `app/`, apoi drumul complet pe răspunsuri false care respectă contractul: acord și prenume → selfie → alegere poze și clipuri → cerere de aftermovie → așteptare → rezultat. Adresa serverului stă într-o singură constantă `API_URL`, cu un comutator pentru răspunsurile false. Folosesc doar module care merg în Expo Go, ca să rămână deschisă varianta cu Expo Go pentru jurați.
- Blocat: nimic.
- Pentru Robert: fac eu scheletul Expo în `app/` la 10:00, ca să nu-l facem amândoi (altfel ne batem pe `package.json` și `app.json`). Propun: codul tău în `app/src/live/`, ecranele tale sub ruta `live` (`app/src/app/live/`), iar tokenul și `API_URL` le iei din `app/src/api/`. Înainte să adaugi o librărie, `git pull --rebase`, ca să nu se calce `package.json`. Zi-mi până la 10:15 dacă vrei altă împărțire.
- Pentru Virgil, întrebări la contract (nu am schimbat nimic în el):
  1. iPhone-ul dă poze HEIC și clipuri MOV. Serverul primește și MOV, sau le convertesc eu în aplicație? Pozele le pot face JPEG pe telefon; clipurile mai greu.
  2. `video_url` e relativ: îl lipesc după `API_URL`? Fișierul se descarcă fără token sau cere și el `Authorization`?
  3. Ce primesc la erori (token greșit, fără acord, fișier prea mare): ce cod HTTP și ce corp?
  4. `taken_at` e obligatoriu? Unele clipuri nu au ora în galerie: ce trimit atunci?
  5. Pot cere aftermovie-ul cât timp unele fișiere sunt încă `queued`, sau aștept să se termine?
