# Cercetarea lui Alex

Material adunat de Alex cu Claude Code, între 29 noiembrie și 12 decembrie 2026. O parte a fost scrisă înainte de deciziile din `jurnal/DECIZII.md`. Unde se contrazic, contează deciziile.

| Fișier | Ce găsești | Limba |
|---|---|---|
| [Plan 24h InFrame.md](<Plan 24h InFrame.md>) | Plan de 24h pentru încărcări de la fani + căutare după față doar cu acord: fluxul de potrivire, ora și locul, senzori, demo, întrebări juridice, costuri | engleză |
| [reports/Brățări festival tehnologie și folosire.md](<reports/Brățări festival tehnologie și folosire.md>) | Ce se poate face cu brățara cashless Beach, Please! și cu cardul NIBIRU. Pe scurt: nu direct, doar date agregate, într-un pilot | română |
| [reports/Parteneri HACKSTAGE lipsuri și idei.md](<reports/Parteneri HACKSTAGE lipsuri și idei.md>) | HACKSTAGE, juriul, ecosistemul Global Records, aplicațiile NIBIRU și Beach, Please! și ce le lipsește | română |
| `research_notes/` | Notele brute din care au ieșit cele două rapoarte, cu surse | engleză |

## Ce e nou față de `docs/domain/` și `docs/research/`

- **Ora și locul pentru ce e filmat cu camera telefonului** (planul, §3):
  - iPhone și Android șterg GPS-ul la încărcarea din galerie.
  - Ora rămâne de obicei la poze. La clipuri nu știm încă: de testat.
  - Sunetul unui clip, comparat cu ce se cântă pe fiecare scenă, dă scena și secunda exactă.
  - Tremuratul se calculează din diferența dintre cadre, fără senzorul de mișcare.
- **Limite verificate în browser** (§3):
  - Pe Android 14–15, `<input capture>` nu mai oferă camera, deci folosim `getUserMedia` + `MediaRecorder`.
  - Pe iOS, permisiunea de mișcare se cere doar dintr-o atingere.
  - Clipurile înregistrate în pagină ies MP4 fără durată, deci cadrele se iau în timp ce se filmează.
- **Fețele celor fără selfie** (§4, §9):
  - Aceeași cale de cod pentru pozele noi și pentru cine își face selfie mai târziu.
  - Păstrăm doar dreptunghiul feței (coordonate), nu amprenta.
  - Fețele lor se blurează în tot ce pleacă spre alții. La clipuri asta cere urmărirea feței cadru cu cadru, deci în demo trimitem cadrul.
- **Precedente** (§0):
  - UNTOLD 2026 a testat intrarea cu fața, opțional (Rhuna + Alcatraz AI).
  - Boomtown Unboxed a trimis peste 77.000 de recap-uri personale.
  - City2Surf 2022 arată ce să nu facem: oricine putea căuta pe oricine.
- **Camere la bar sau pe staff** (§10):
  - CCTV-ul NIBIRU e de pază și nu se potrivește.
  - Body cam Motorola costă 29 $ pe lună, cu contract pe 5 ani.
  - Ilustrativ, 200 de body cam timp de 5 zile ar face cam 29 TB de video.

## Unde se bate cu deciziile echipei

- **Recunoașterea:** planul folosește AWS Rekognition, dar regula echipei e recunoaștere locală pe Mac-ul lui Virgil (YuNet + SFace). Ideile de flux rămân valabile, stack-ul nu.
- **Provocarea:** planul zice 04 Live & festivaluri, README-ul repo-ului zice JACKPOT.
- **Produsul:** planul livrează un inbox privat de poze și cadre, echipa face aftermovie.
- **Vârsta:** planul zice 18+ pentru căutare, echipa a decis de la 16 ani, cu reguli (`docs/domain/minori.md`). La demo, ambele zic doar adulți.
- **Etichetele de loc cu Claude** ar trimite poze cu fețe la un API extern.
