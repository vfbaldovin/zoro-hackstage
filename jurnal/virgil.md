# Jurnal · Virgil (server: fețe, montaj, API)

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
