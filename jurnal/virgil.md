# Jurnal · Virgil (server: fețe, montaj, API)

## 09:05
- Bug: montajul rămânea la 10% și pica („Montajul n-a mers”). Cauza: 91 de procese orfane din pool-ul de montaj (`montage.py`), rămase de la repornirile serverului de ieri, cu 8.566 de fire. Containerul ajunsese la 9.682 din 9.728 de procese permise, deci ffmpeg nu mai pornea. Le-am oprit (acum ~1.700 de procese) și s-au eliberat 13 GB de memorie GPU. `deploy.sh` le oprește de acum la fiecare repornire, dar numai pe cele orfane.
- Bug: pe ecranul de progres pozele dispăreau și reapăreau la fiecare 2 s, fiindcă grila se reconstruia la fiecare interogare. Acum se reface doar când se schimbă momentele (`festival-app-77d0ab62b0d4.js`, peste release-ul lui Robert 6115c89).
- Pentru toți: dacă montajul pică iar, verificați `cat /sys/fs/cgroup/pids.current`.

## 00:06
- Deploy acum, pe prima pagină (`/workspace/dropkit/web`): kitul din aftermovie ia totul din clip. Posterele de la Intro/Final, cele 3 coperți (fiecare din alt moment) și fișele Story (cadre 9:16 cu textul peste, export PNG 1080×1920) vin din cadre ale clipului. „Tot kit-ul tău” nu mai apare în kitul de aftermovie. Pe kit scrie Peach Please, nu DropKit. Bundle-ul e `festival-app-4b5295d6a733.js`.
- Tot de azi-noapte (23:33): butonul galben „Următorul artist sunt eu” e ascuns (doi jurați au zis că e mai bine fără), „Fă-mi aftermovie-ul” e galben, iar cardul „Creează un kit din acest clip” are iconițele TikTok, Instagram, YouTube și X. Am făcut și deploy-ul pentru commiturile lui Alex (`/brand`, logo-urile sponsorilor), fiindcă SSH-ul lui nu mergea. Ambele lui chei sunt pe server, deci problema e la PC-ul lui.
- Pentru Robert: sursa bundle-ului festival nu e în git. Schimbările mele sunt în DropKit: `server/festival/peach.css`, `peach.js` și `kit-from-clip.py` (patch-ul pe bundle). Fă următorul release pornind de la ele, altfel le șterge. Versiunile anterioare sunt în `releases/virgil-buttons-*` și `releases/virgil-kit-*`, cu folderul `before/`.

## 18:27
- Deploy acum: **https://peach-please.ro/ e aplicația unificată** (pagina DropKit din iOS, cu modulul aftermovie), copiată în `/workspace/dropkit/web`. Pagina de prezentare s-a mutat la `/despre/`. `/app`, `/dashboard`, `/screen`, `/files` și API-ul rămân la fel. Fără folderul DropKit revine pagina de prezentare la `/`.
- Nu servim `sw.js`-ul DropKit: interceptează tot domeniul, iar pe iPhone poate strica redarea clipurilor (cereri `Range`).
- Pentru Robert: când schimbi pagina, ea trebuie copiată din nou pe server (`rsync ios/Dropkit/WebApp/ → /workspace/dropkit/web/`), RunPod nu poate clona repo-ul privat.

## 18:26
- Făcut: **aftermovie-ul Peach Please e în DropKit** (`roblanc/dropkit`, `main`, `ios/Dropkit/WebApp/static/peach.js` + `peach.css`, două rânduri în `index.html`). Pe Home e cardul „Aftermovie-ul tău de la HACKSTAGE” (sau `?aftermovie` în link): selfie + acord → `/api/join`, pozele de azi → `/api/media` cu progres, clipul → `/api/clips` cu momentele găsite, video cu eticheta AI, Distribuie / Salvează / Alt montaj, „Șterge-mi datele”. Doar stilul și clasele DropKit, merge în tema întunecată și deschisă.
- Testat pe serverul real, în browser: înscriere (Fan #0017), urcare, clip → „nu te-am găsit” (fața de test nu e în fond), ștergere (204, serverul a revenit la 3 oameni). Ecranul cu videoul gata nu l-am văzut încă cu un clip adevărat.
- Pentru Robert: fă build iOS din `main` (fișierele noi intră singure, `WebApp` e folder). Modulul vorbește direct cu `https://peach-please.ro` (proxy-ul local din aplicație nu trimite `Authorization` și taie la 16 MB). Copiile din `server/` și `android/` nu au încă modulul. Butonul „Fă-ți kitul de creator” duce deocamdată doar la Home; legătura reală cu kitul (clipul ca piesă de lansare) e a ta.
- Blocat: nimic.

## 18:17
- Schimbare de plan: Peach Please și DropKit devin o singură aplicație, cu UI-ul DropKit, totul pe peach-please.ro.
- Făcut: **serverul DropKit rulează pe RunPod** lângă API-ul nostru (`server/dropkit.sh`, Node pe 127.0.0.1:8787, codul în `/workspace/dropkit/server`). FastAPI îi trimite rutele `/api/{kit,gen,job,idea,voice-song,beat,site,beats,engine,hum-engine}`, `/gen/*` și `/s/*` (`server/dropkit_proxy.py`). Fac deploy acum.
- Pentru Robert: în aplicația iOS pune serverul la distanță pe `https://peach-please.ro` în loc de tunelul Cloudflare; `/api/*` și `/gen/*` merg de acolo la ambele servere. Pune pe RunPod (în `/workspace/admin.env`) cheile Gemini și ElevenLabs, dacă vrei coperți și muzică; textele merg deja cu Claude. Atenție: Gemini la tine merge prin Chrome (`CDP_URL`), deci pe server nu merge așa.
- Blocat: nimic.

## 17:45
- Făcut: **legătura Peach Please → DropKit**, după predarea lui Robert. Sub „DISTRIBUIE” și „SALVEAZĂ”, când aftermovie-ul e gata, apare butonul galben „Ești și tu creator de conținut?”, care deschide `dropkit://creator` (`mobile/src/components/aftermovie/ClipView.tsx`). Dacă DropKit nu e instalat, apare un mesaj. `tsc` trece.
- Făcut: patch-ul pentru DropKit e pe `main` în `roblanc/dropkit`: schema `dropkit://` pe iOS și Android, tema întunecată la prima pornire.
- Urmează: build Peach Please pe TestFlight (eu).
- Pentru Robert: construiește DropKit din `main`-ul actualizat, instalează-l pe același iPhone cu noul Peach Please din TestFlight și testează: aftermovie gata → butonul galben → se deschide DropKit, în tema întunecată. Apăsarea cu ambele aplicații instalate n-a testat-o încă nimeni.
- Blocat: nimic.

## 17:30
- Făcut: **senzorii merg**: pagina de telefon `/screen/live/` („Aprinde ecranul mare”). Telefonul măsoară mișcarea (accelerometru) și cât de tare e în jur (doar volumul, sunetul nu pleacă de pe telefon) și trimite `/api/sensors` la 2 s. Arată două inele (sala și tu), telefoanele din sală, minutele în mișcare, „ai stat X min la <slot>”, bisul ca notificare iOS și butonul spre aftermovie. Folosește tokenul din `/app` dacă omul e înscris, altfel intră fără selfie. QR-ul de pe `/screen/` duce acum aici. Testat cap-coadă pe serverul real (utilizator de test șters).
- Atenție: testul a lăsat vârful de energie la 80% („Trecerea juriului”, 17:28); îl resetează doar serverul (`S["energy_peak"]`).
- Atenție: fără microfon, energia unui telefon urcă cel mult la 30% (formula serverului e 0,7 sunet + 0,3 mișcare). La demo cerem și microfonul.
- Urmează: test pe iPhone real (permisiunea de mișcare din iOS, microfonul, ecranul aprins).
- Blocat: nimic.

## 15:20
- Făcut: **aplicația de telefon ajunge la server**. Pe telefon nu plecase nicio cerere `/api/join` (jurnalul serverului n-o are): eroarea era în rețea, înainte de server; cel mai probabil DNS-ul Digi încă nu știa de peach-please.ro, iar aplicația alegea serverul o singură dată la pornire, nu trecea pe RunPod la eroare și `fetch` ascundea motivul. Acum fiecare cerere încearcă peach-please.ro, apoi RunPod, și eroarea spune motivul (DNS, TLS, timp expirat). În Setări e un rând „Diagnostic” cu ce server răspunde. Galeria: filtre Azi / Ultimele 7 zile / Toate, butonul „Adaugă la momentele serii”, progres pe fișier, rezumat, reîncercare; clipurile peste 95 MB sunt refuzate cu mesaj (Cloudflare taie la 100 MB).
- Urmează: TestFlight pentru Virgil și Robert.
- Blocat: nimic.

## 14:47
- Făcut: **montajul v2 (fără AI generativ) arată ca un videoclip**: tăieturi pe bătăile piesei; arc deschidere calmă → acumulare → drop cu zoom-punch și bliț alb → tăieturi rapide → reluare lentă 0,5× → final calm → cartonaș final pe fundalul ultimului cadru, estompat. Încadrarea 9:16 urmărește fața (pista din indexare, netezită) și o ține în același loc între bucăți (match cut), cu o apropiere lentă. Whip-pan cu blur unde camera se mișcă tare, fondu la poze (paralaxa lui `parallax.py`, altfel Ken Burns). Aceeași corecție de culoare peste tot, vinietă, granulație, loudnorm -14 LUFS, sunetul original sub piesă la 15%. Cartonașele cu ora apar animat, mici, jos-stânga.
- Făcut: `POST /api/clips` primește acum, opțional, `song` = un folder din `data/songs/` (ex. `hip-hop`), `duration` (15–25 s) și `seed`. Randarea durează ~33 s pe server (înainte de NVDEC/procese era 70 s).
- Urmează: mostrele în `research_notes/aftermovie-alex-v2*.mp4`; dacă e timp, scad trecerea finală (~13 s).
- Blocat: nimic.

## 14:19
- Făcut: în `docs/domain/recompense.md` am adăugat **skinurile Bronze / Silver / Gold**: merch în ediție limitată cu emblema festivalului pentru cei care au ajutat cei mai mulți oameni să își găsească fața în ce au urcat. Gold (locurile 1–3): maiou, șapcă, shorts și adidași aurii. Silver (4–20): maiou, șapcă, shorts. Bronze (21–100): maiou și șapcă. Minorii nu intră în clasament. Câmpul `rank` e propus în `GET /api/me/rewards`.
- Urmează: nimic pe recompense până nu decidem ce intră în demo.
- Blocat: nimic.

## 14:12
- Făcut: **schema de recompense** e în `docs/domain/recompense.md`: punctele mari vin când un moment filmat de tine apare în aftermovie-ul altui fan care confirmă „Ești tu?” (+10), urcarea simplă aduce 1–2 puncte cu plafon; fără puncte pentru selfie sau acord. Niveluri (insigna „Cameraman de primul rând” la 30), scară de premii plătite de sponsor și label, reguli pentru minori, legea premiilor (10% peste 600 lei), API propus (`GET /api/me/rewards`). Contractul nu e schimbat.
- Urmează: dacă o aprobăm, `GET /api/me/rewards` pe server (S), calculat din ce există deja.
- Blocat: nimic.
- Pentru Alex: contorul de puncte și insigna în tab-ul Aftermovie (§8), cu `MOCK` după forma din §7.
- Pentru Robert: cardul de sponsor „Băutura de la Sponsor A” în Wallet, stil „FREE REWARD” (§8).

## 14:35
- Făcut: **primul aftermovie cap-coadă.** Filmul de nuntă (82 min) băgat în fond ca 41 de clipuri de 2 min, indexat pe GPU; Alex înscris cu un selfie; `POST /api/clips` → 15 s vertical, 9 momente cu el în ordinea orelor, ora pe fiecare cartonaș, eticheta AI, cartonaș final „Vedeta mulțimii · Fan #0001”. Încă fără muzică (n-avem piesă), deci tăieturile sunt pe un ritm implicit.
- Făcut: deploy-ul nu mai repornește serverul decât dacă se schimbă `server/`; paginile se înlocuiesc dintr-o mișcare; lacăt contra deploy-urilor simultane. Pagina de prezentare e la rădăcina https://peach-please.ro, tabloul la `/dashboard/`, ecranul la `/screen/`, modulul lui Alex la `/app/`. Aplicația de telefon Expo e în `mobile/`.
- Urmează: piesa (Suno, marcată AI), tranzițiile AI după ce sunt cheile Runway/fal pe server, regizorul cu Claude (planul de montaj), poze animate în golurile dintre clipuri.
- Pentru Alex: modulul tău e live la https://peach-please.ro/app/ — testează-l pe telefon contra serverului real; contul tău de test „Alex” e înscris cu selfie, deci te găsește în filmul de nuntă.
- Pentru Robert: `mobile/` (Peach Please, Expo) e al tău de aici; rulează pe iPhone cu `npx expo run:ios --device`.

## 14:05
- Făcut: **tabloul casei de discuri și ecranul mare sunt live**: https://p91v0q251aw77z-8000.proxy.runpod.net/dashboard/ și /screen/ (Vite + TypeScript, `dashboard/` și `screen/`, deploy făcut). Tabloul: cifrele mari, aftermovie-uri pe piesă și pe fiecare slot din lineup, sponsori, vârful de energie, butonul „Bisul începe în 2 minute. Filmează acum!” și mesaj liber spre `/api/push`. Ecranul: energia animată lin, telefoane conectate, slotul curent și următorul, ultimul push (bandă magenta, 10 minute), QR spre `peach-please.ro/app`. Stările goale arată bine; verificate pe API-ul real și cu date false în browser.
- Urmează: nimic pe ele până nu vin cifre reale; butonul de push n-a fost apăsat pe serverul real, ca să nu apară pe telefoanele colegilor.
- Blocat: nimic. `peach-please.ro` încă nu răspunde, așa că proxy-ul de dezvoltare merge spre RunPod (`API_TARGET` îl schimbă).
- Pentru Robert: `dashboard/` și `screen/` erau goale, le-am făcut eu; sunt ale tale de acum încolo dacă vrei să le schimbi.

## 13:55
- Făcut: **pagina publică e în `site/`** (Vite + JS simplu, build în `site/dist`, căi relative). Are: ce e produsul, cum merge în 4 pași, modul Magic (AI doar între momente, etichetat), tab-ul „Aftermovie” în Peach Please, promisiunile despre date, panoul pentru casele de discuri, galeria „Exemple” din `examples.json` și „Care model AI leagă cel mai bine momentele?” din `bakeoff.json`. Ambele JSON-uri se citesc la rulare; fără ele sau cu clipuri care dau 404 apare un mesaj.
- Urmează: montarea lui `site/dist` la rădăcina `peach-please.ro` în server (și `site` în bucla din `deploy.sh`); încă nu e făcută.
- Blocat: nimic.

## 13:50
- Făcut: **recunoașterea merge pe filmarea de nuntă.** Cu un singur selfie al lui Alex, pe primele 20 de minute din film (2.401 cadre la 2/s, 107 s pe GPU): găsit de cam 1.500 de ori, cele mai sigure potriviri la 0,77, toate corecte; la 0,40–0,45 tot el, din profil sau cu capul aplecat; sub 0,35 apar și cadre îndoielnice. Pragul rămâne 0,40, plus „Ești tu?” în aplicație.
- Reparat: selfie-urile se detectează la 640 (la 1280 fața care umple cadrul era ratată).
- Domeniul `peach-please.ro`: înregistrarea e în IONOS, nginx e pregătit pe serverul zorocut; certificatul și trimiterea spre RunPod pornesc singure când IONOS publică DNS-ul.
- Urmează: filmul întreg indexat prin API, primul aftermovie cap-coadă, apoi AdaFace ca al doilea model.

## 13:20
- Făcut: **serverul e live** pe un GPU RunPod (L40, 48 GB, UE): https://p91v0q251aw77z-8000.proxy.runpod.net. `/api/health` și `/api/lineup` merg. Codul e în `server/` (`main.py` după contractul v2.1, `faces.py` cu InsightFace `buffalo_l` pe GPU, `montage.py` cu ffmpeg + NVENC). Acces și deploy: `docs/SERVER.md`.
- Urmează: test de recunoaștere pe filmarea de nuntă (Alina și Alex, cu acordul lor), apoi AdaFace IR-101 ca al doilea model peste ArcFace, ca să prindem și fețele mici sau neclare.
- Blocat: nimic.
- Pentru Alex și Robert:
  - **Aveți SSH:** `ssh -p 23475 root@81.27.69.177`, cu cheile voastre de pe GitHub.
  - **Deploy:** `ssh -p 23475 root@81.27.69.177 '/workspace/repo/deploy.sh'`. Trage `main`, construiește `app/`, `host/`, `dashboard/`, `screen/` dacă au `package.json` (build în `dist/`, căi relative) și repornește serverul. Paginile apar la `/app`, `/host`, `/dashboard`, `/screen`.
  - **Opriți modul fals și legați-vă de API-ul real** când vreți: adresa de mai sus, fără CORS de configurat.
  - **Nu opriți serverul din RunPod:** discul se șterge. Scrieți în jurnal înainte de deploy.
- Pentru Robert: aplicația Peach Please (Expo) poate deschide `/app` de pe adresa de mai sus până legăm `peach-please.ro`.

## 12:20
- Făcut: toată cercetarea e în `docs/domain/` și `docs/research/`. Am scris `docs/PLAN.md` și contractul v2 (`docs/contract.md`). Am trecut pe web, cum a propus Alex.
- Urmează: mediul, modelele de fețe, FastAPI și tunelul HTTPS până la 12:45; apoi join, media și potrivirea, pentru punctul A la 14:00.
- Blocat: nimic.
- Pentru Alex: contractul v2 răspunde la întrebările 1–7 ale tale și conține `from`/`to`. Totul merge pe aceeași adresă cu serverul (`/app`), deci fără CORS. Pentru tokenul celor care doar urcă: `/api/join` fără selfie, cu `can_search: false`.
- Pentru Robert: citește `docs/PLAN.md` și `docs/domain/peach-please-ecrane.md`. Ai `host/`, `dashboard/`, `screen/` și `server/lineup.json`. Scrie prima intrare în jurnalul tău.

## 09:20
- Făcut: repo-ul, jurnalul și propunerea de contract din `docs/contract.md`. Încă niciun cod, începem la 10:00.
- Urmează: mediul de Python pe Mac, apoi găsirea feței pe trei poze făcute acum.
- Blocat: nimic.
- Pentru Alex și Robert: citiți `docs/contract.md` și spuneți până la 10:30 ce vreți schimbat.
