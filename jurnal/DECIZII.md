# Decizii comune

Cea mai nouă sus. O decizie se schimbă doar printr-o intrare nouă, nu prin ștergere.

Cunoștințele comune (concurență, de ce facem asta, funcții) stau în `docs/domain/`. Citiți-le înainte de pitch.

## 12 dec., 12:20 · web, planul de lucru, contractul v2

- **Web, nu Expo.** Modulul fanului e o aplicație web (`/app`), deschisă dintr-un QR sau din tab-ul Aftermovie al machetei Peach Please. Aplicația de telefon proprie rămâne în pitch.
- **Planul de lucru în paralel** e în `docs/PLAN.md`: cine pe ce folder, ce merge la fiecare oră (A 14:00, B 15:00, C 16:30, D 18:00, înghețare 19:30), unde ne legăm și ce tăiem.
- **Contractul v2** e în `docs/contract.md`: răspunsurile la întrebările lui Alex, `from`/`to`, `/api/join/frame` pentru selfie din unghiuri, Cheers Cam, lineup, live, push, tablou.
- **Totul pe o singură adresă:** serverul lui Virgil servește API-ul și paginile `/app`, `/host`, `/dashboard`, `/screen`. Fără CORS, un singur tunel HTTPS.

## 12 dec., 10:30 · Peach Please, integrare, Cheers Cam, colțul foto

- **Integrarea e povestea produsului:** modulul nostru web e un tab „Aftermovie” în aplicația festivalului și merge și singur, din QR. Arhitectura e în `docs/domain/integrare.md`, ideile în `docs/domain/idei-integrare.md`.
- **„Peach Please”:** facem demo-ul într-o machetă-parodie a aplicației Beach, Please!, cu aceeași structură de ecrane. Juriul a spus verbal că e ok. Virgil cere confirmarea și în scris (un mesaj e de ajuns) și o păstrăm.
- **Cum o refacem:** după capturile de ecran ale aplicației, nu după codul ei. Nu decompilăm aplicația și nu luăm fișiere din ea; desenăm noi, cu stilul ei.
- **Macheta rulează la ruta `/host`** și deschide modulul nostru adevărat. Legătura dintre ele e reală; notificările, traseul și brățara sunt simulate și spunem asta pe scenă.
- **Cheers Cam intră în build, ca funcție secundară:** cameră fixă la „bar”, pornită de fan cu QR, 10 secunde de „noroc!”, momentul intră în aftermovie. Fără date despre ce a cumpărat.
- **Colțul foto intră în build, ca funcție secundară:** colțul nostru din sală, cu lumină, e sursa principală de material bun pentru recunoaștere la demo.
- **Ce construim din idei-integrare:** „bisul în 2 minute, filmează acum” din tabloul casei de discuri; fanul alege piesa; contor pe piesă; „ai stat 42 de minute la concertul X”; „Fan #” din check-in.

## 12 dec., 10:05 · selfie și minori

- **Selfie-ul în stil Face ID:** cerc pe ecran, întorci capul stânga–dreapta, se umple un inel, animație de final. Serverul păstrează 3–5 amprente pe om (centru, stânga, dreapta) și potrivește după cea mai mare asemănare. Prag de pornire 0,38–0,40, se reglează pe fețele noastre. Pe web: MediaPipe Face Landmarker în browser. Pe Expo: poze automate, unghiul calculat pe server. Detalii în `docs/domain/selfie.md`.
- **Minori:** căutare după față de la 16 ani, cu acordul omului. La 16–17 ani totul e privat, fără hartă și fără clasamente, iar datele feței se șterg la 24 de ore după clip. La 14–15 ani, căutarea pornește doar după ce un părinte aprobă de pe telefonul lui; altfel primesc aftermovie doar din ce au urcat ei. Vârsta e declarată de om, fără scanare de buletin. Detalii în `docs/domain/minori.md`.
- **La demo: doar adulți.** Ecranele pentru sub 16 ani le arătăm ca machetă.
- **Încă nedecis:** web sau Expo. Alex a propus web la 09:40.

## 12 dec., 09:50 · acord, modele, lineup, ordinea funcțiilor

- **Oricine poate urca** poze și clipuri în fondul comun al evenimentului, fără selfie.
- **Selfie-ul e acordul.** Pe ecranul de selfie scrie clar: „Fac selfie ca să fiu căutat în pozele evenimentului. Pot șterge oricând.” Apăsarea pe buton e acordul explicit. Doar cine a dat selfie e căutat și primește aftermovie.
- **Fețele celor fără selfie** sunt comparate pe loc și aruncate. Nu păstrăm nimic despre ele: nicio amprentă, nicio listă.
- **Modele de fețe:** OpenCV YuNet (detecție, MIT) + SFace (recunoaștere, Apache 2.0), prin `cv2.FaceDetectorYN` și `cv2.FaceRecognizerSF`. Rezervă: AuraFace. InsightFace doar pentru comparație, niciodată în produs (licență necomercială).
- **Plasă de siguranță:** dacă recunoașterea pică, aftermovie-ul se face doar din ce a urcat omul însuși.
- **Lineup-ul** (cine, unde, de la ce oră până la ce oră) apare pe cartonașele din aftermovie și alege coloana sonoră. La demo, lineup-ul e programul hackathonului. Cerere nouă în contract: `GET /api/lineup`.
- **Concurența directă:** MyRun.eu face deja căutare cu selfie în poze de la eveniment și recunoaștere de logo-uri de sponsori. Nu le prezentăm ca noutate. Noi suntem: aftermovie video, din ce filmează fanii, pe piesa artistului, cu cifre pentru casa de discuri.
- **Ordinea funcțiilor**, după bucla de bază: lineup pe cartonașe → card de final în stil Wrapped → insigna „Fan #0042” → ecranul cu energia sălii → multicam (doar dacă bucla merge devreme) → sponsori cu logo-uri inventate.
- **Doar în pitch:** aftermovie de grup, traseul ca la Strava, notificarea „filmează acum”, pașaportul de concerte, recunoașterea automată a piesei.

## 12 dec., 09:20 · punctul de plecare

- **Ideea:** aftermovie personal. Selfie, acord, fanul urcă poze și clipuri, recunoaștere facială pe fondul comun al evenimentului, montaj pe ritmul piesei.
- **Recunoașterea facială** a primit acordul unui organizator, discutat la fața locului.
- **Formă:** aplicație de telefon făcută cu Expo (React Native). Serverul rulează pe Mac-ul lui Virgil.
- **Senzori:** zgomot, mișcare și locație, citite cât aplicația e deschisă. Ora și locul vin și din fișierele urcate.
- **Fără efecte generate cu AI pe fețe.** AI-ul alege momentele, taie pe ritm și scrie textele.
- **Demo:** evenimentul din demo este chiar hackathonul. Participanții și jurații care vor urcă poze și clipuri de azi.
- **Împărțire:** Virgil pe server (fețe, montaj), Alex pe aplicație (acord, selfie, încărcare, rezultat), Robert pe modul live cu senzori, hartă și tabloul casei de discuri.

## De hotărât

- Numele produsului.
- Ce piesă folosim la demo: una dată de organizator sau una a noastră.
- Dacă jurații testează pe telefoanele noastre sau instalează Expo Go.
