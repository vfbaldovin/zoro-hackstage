# Jurnal · Alex (aplicația: acord, selfie, încărcare, rezultat)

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
