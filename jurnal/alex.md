# Jurnal · Alex (aplicația: acord, selfie, încărcare, rezultat)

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
