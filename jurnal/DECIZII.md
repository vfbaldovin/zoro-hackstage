# Decizii comune

Cea mai nouă sus. O decizie se schimbă doar printr-o intrare nouă, nu prin ștergere.

Cunoștințele comune (concurență, de ce facem asta, funcții) stau în `docs/domain/`. Citiți-le înainte de pitch.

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
