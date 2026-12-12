# Zoro Team · HACKSTAGE 2026

Aftermovie personal pentru fani: îți faci un selfie, urci pozele și clipurile de la eveniment, iar aplicația te găsește în tot ce au urcat și ceilalți și îți montează un clip vertical pe piesa artistului.

**Echipa:** Virgil, Alex, Robert.
**Provocare țintită:** JACKPOT (conținut UGC făcut automat pentru artiști și piesele lor).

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

**Unelte AI folosite la scrierea codului:** Claude Code (Anthropic).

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

**Părți generate cu AI în produs:** se completează (de exemplu textele de pe cartonașe).

## Reguli pe care nu le încălcăm

- Căutăm doar fețele celor care și-au dat acordul și selfie-ul.
- Recunoașterea facială rulează pe laptopul nostru, nu într-un serviciu extern.
- Nu folosim muzică, imagini sau nume de artiști fără permisiune.
- Clipul final poartă eticheta „Montaj realizat automat cu AI din imagini reale”.
- Buton de ștergere a datelor pentru fiecare om.
