# Zoro Team · HACKSTAGE 2026

Aftermovie personal pentru fani: îți faci un selfie, urci pozele și clipurile de la eveniment, iar aplicația te găsește în tot ce au urcat și ceilalți și îți montează un clip vertical pe piesa artistului.

**Echipa:** Virgil, Alex, Robert.
**Provocare țintită:** JACKPOT (conținut UGC făcut automat pentru artiști și piesele lor).

## Două repo-uri, unite, apoi doar Aftermovie

La hackathon am lucrat în paralel pe două proiecte, fiecare în repo-ul lui:

1. **Aftermovie (Peach Please)**, în acest repo (`zoro-hackstage`): selfie, fondul comun de poze și clipuri, găsirea fețelor, montajul pe piesă, tabloul casei de discuri.
2. **DropKit**, în repo-ul separat al lui Robert (`roblanc/dropkit`): aplicația pentru creatori de conținut (kit de creator, coperți, muzică), cu serverul ei Node.

Pe 12 decembrie, pe la 18:17, le-am unit: o singură aplicație pe peach-please.ro, cu interfața DropKit și modulul Aftermovie în ea. Serverul DropKit rula pe RunPod lângă API-ul nostru, iar FastAPI îi trimitea rutele lui (vezi `jurnal/virgil.md`, intrările de la 17:45 până la 00:06).

Apoi am scos DropKit și a rămas doar **Aftermovie**. DropKit nu face parte din proiectul pe care îl prezentăm. Codul lui a stat mereu în `roblanc/dropkit`, nu aici.

În acest repo au rămas câteva urme din perioada în care aplicațiile erau unite. Nu fac parte din Aftermovie:

- `server/dropkit_proxy.py` și `server/dropkit.sh`: trimiterea rutelor către serverul DropKit și pornirea lui;
- în `server/main.py`, pagina DropKit la rădăcină, servită doar dacă există `/workspace/dropkit/web` (fără ea, la rădăcină e pagina de prezentare);
- în `deploy.sh`, pornirea serverului DropKit;
- în `mobile/src/components/aftermovie/ClipView.tsx`, butonul „Ești și tu creator de conținut?”, care deschide DropKit.

## Cum merge, pe scurt

1. Fanul deschide aplicația, își dă acordul și își face un selfie.
2. Urcă poze și clipuri de la eveniment. Toate intră într-un fond comun al evenimentului.
3. Serverul îl caută în tot fondul comun, inclusiv în ce au filmat alții.
4. Alege momentele bune, le pune în ordinea orelor și le taie pe ritmul piesei.
5. Fanul primește aftermovie-ul. Casa de discuri vede câte s-au făcut pe fiecare piesă.

## Structura repo-ului

| Folder | Ce conține | Cine |
|---|---|---|
| `server/` | Găsirea fețelor, montajul, API-ul | Virgil |
| `app/` | Modulul fanului, aplicație web la `/app` (acord, selfie, urcare, aftermovie, ștergere) | Alex |
| `app/` (modul live, hartă) și tabloul casei de discuri | Senzori, hartă, dashboard | Robert |
| `docs/contract.md` | Ce trimite aplicația și ce răspunde serverul | toți |
| `jurnal/` | Jurnalul echipei, câte un fișier de om | toți |

## Reguli de lucru

- Lucrăm pe `main`, cu commit-uri mici și dese. `git pull --rebase` înainte de `git push`.
- Fiecare scrie doar în folderul lui și în fișierul lui de jurnal. Așa nu apar conflicte.
- Orice schimbare la `docs/contract.md` se anunță în jurnal.
- Nu urcăm în repo: poze sau clipuri cu oameni, selfie-uri, modele descărcate, chei de API.

## Declarații cerute de regulament (art. 5.2)

Tot codul din acest repo este scris la eveniment, începând cu 12 decembrie 2026, ora 10:00. Înainte de 10:00 repo-ul conține doar documente: acest README, contractul și jurnalul.

**Unelte AI folosite la scrierea codului:** Claude Code (Anthropic), cu modelele Claude Opus 5.5 și, într-un commit, Claude Fable 5.2. Commit-urile scrise cu el au linia `Co-Authored-By: Claude …`.

**Modele AI folosite în produs:**

| Model | La ce îl folosim | Unde rulează | Licență / termeni |
|---|---|---|---|
| InsightFace `buffalo_l` (SCRFD-10G + ArcFace R50), prin librăria `insightface` 0.7.3 | Găsirea fețelor în poze și clipuri și potrivirea cu selfie-ul (`server/faces.py`) | Serverul nostru (GPU pe RunPod), nu un serviciu extern | Librăria: MIT. **Modelele `buffalo_l`: doar uz necomercial / cercetare.** Pentru un produs comercial le înlocuim cu un model cu licență permisivă (de exemplu YuNet + SFace din OpenCV). |
| MediaPipe Face Landmarker (`face_landmarker.task`) | Unghiul capului la selfie (`app/src/lib/facemesh.ts`) | În browserul fanului | Apache-2.0 |
| Depth Anything V2 Small (`depth-anything/Depth-Anything-V2-Small-hf`), prin `transformers` | Harta de adâncime pentru „pozele vii” cu parallax (`server/parallax.py`) | Serverul nostru | Apache-2.0 |
| Kling 3.0 Pro image-to-video, prin fal.ai | Modul Magic: o poză devine un clip de 3 s (`server/magic.py`) | Serviciu extern (fal.ai), doar când omul alege Magic | Termenii fal.ai / Kling, API plătit |
| Runway Aleph 2 | Modul Magic: efectul cerut în text, pe un singur moment video (`server/magic.py`, `mobile/tools/edit_afterclip.py`) | Serviciu extern (Runway), doar când omul alege Magic | Termenii Runway, API plătit |
| Kling O3 Edit (video-to-video), prin fal.ai | Rezervă pentru Aleph când Runway nu mai are credite (`mobile/tools/edit_afterclip.py`) | Serviciu extern (fal.ai) | Termenii fal.ai / Kling, API plătit |

Doar comparate, nu folosite în montaj: Veo 3.1, Luma și Seedance 2.5 Flash (prin fal.ai și Runway), în `server/bridges.py` și `server/bridge_bakeoff.py`. Rezultatele comparației apar pe pagina de prezentare.

Nu sunt AI: bătăile piesei (`librosa`, analiză audio), găsirea logo-urilor de sponsori (OpenCV ORB + RANSAC, fără model antrenat) și montajul propriu-zis (ffmpeg + OpenCV). Muzica e de pe Pixabay, nu e generată (`server/songs/README.md`).

**Librării open-source:** se completează pe măsură ce le adăugăm.

| Librărie | La ce o folosim | Licență |
|---|---|---|
| React 19 + React DOM | `app/`: interfața modulului fanului | MIT |
| Vite 8 + `@vitejs/plugin-react` | `app/`: build static în `app/dist` | MIT |
| Tailwind CSS 4 | `app/`: stilul (jetoanele Peach Please) | MIT |
| `motion` | `app/`: trecerile de ecran, inelul, cardurile Wrapped | MIT |
| `canvas-confetti` | `app/`: confetti la dezvăluirea clipului | ISC |
| `@mediapipe/tasks-vision` 1.2.3 + modelul `face_landmarker.task` | `app/`: unghiul capului la selfie, în browser (modelul se descarcă la build, nu e în repo) | Apache-2.0 |
| `exifr` | `app/`: ora pozei din EXIF, înainte de micșorare | MIT |
| Anton, Inter (`@fontsource`) | `app/`: fonturile, găzduite local | SIL OFL 1.1 |

**Părți generate cu AI în produs:**

- **Montajul obișnuit nu conține nimic generat.** Sunt doar tăieturi din filmările și pozele reale ale fanilor, pe bătăile piesei. Eticheta din clip: „Montaj automat din imagini reale”.
- **Pozele vii (parallax):** pixelii sunt reali, dar sunt deplasați după harta de adâncime a unui model AI. Eticheta: „Montaj automat · poze animate cu AI din imagini reale”.
- **Modul Magic, doar dacă omul îl alege:** pozele animate cu Kling și momentul cu efect de la Runway Aleph (sau Kling O3) sunt secvențe generate cu AI. Eticheta: „Conține secvențe generate cu AI”.
- Textele de pe cartonașe (ora, numele piesei, end card-ul) sunt scrise de noi și completate din date. Nu sunt generate cu AI.

Etichetele sunt puse în `server/montage.py` (AI Act art. 50 și regula 9.2 a hackathonului).

## Reguli pe care nu le încălcăm

- Căutăm doar fețele celor care și-au dat acordul și selfie-ul.
- Recunoașterea facială rulează pe laptopul nostru, nu într-un serviciu extern.
- Nu folosim muzică, imagini sau nume de artiști fără permisiune.
- Clipul final poartă eticheta „Montaj realizat automat cu AI din imagini reale”.
- Buton de ștergere a datelor pentru fiecare om.
