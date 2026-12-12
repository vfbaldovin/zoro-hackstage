# „Peach Please”: ecranele de refăcut

Făcut pe 12 dec. 2026 după o înregistrare de ecran de 45 de secunde a aplicației Beach, Please! (iOS, decembrie, în afara sezonului). Cadrele stau local, în `research_notes/bp_frames/`, în afara git-ului. Nu copiem imagini, logo sau fonturi din aplicație: desenăm noi, cu aceeași structură și același stil. Acordul juriului pentru parodie e în `jurnal/DECIZII.md`.

## Ce se vede în aplicație acum

Afară din sezon, doar **Home** și **Wallet** au conținut. **Line-up**, **Map** și **Discover** arată un ecran „COMING SOON”. Pentru demo le umplem noi, după descrierile din `aplicatia-beach-please.md`.

### Structura comună

- **Fundal negru** peste tot, text alb.
- **Bandă verde neon sus**, sub bara de stare, cu text care curge continuu, majuscule, separat cu ▼: „SECURE YOUR TICKET NOW ▼ PAYMENT IN INSTALLMENTS AVAILABLE ▼ …”.
- **Bara de tab-uri jos**, plutitoare, în formă de pastilă gri închis, cu 5 iconițe și text mic: Home, Line-up, Map, Wallet, Discover. Tab-ul activ are iconița verde neon.

### Home

1. **Hero pe tot ecranul:** fotografie întunecată de concert (flăcări, public) cu o peliculă neagră. Sus stânga: steag RO + „7 - 11 JULY 2027” în verde și „NIBIRU, BLACK SEA COAST” mic, spațiat. Sus dreapta: „THE WORLD'S LARGEST” în magenta și „HIP-HOP FESTIVAL” alb. Centru: logo-ul, scris de mână, alb, peste un triunghi verde cu vârful în jos.
2. **Butoane:** „GET TICKETS” mare, plin verde, text negru, colțuri rotunjite, cu strălucire verde. Dedesubt două butoane mici cu contur verde: „CHECK IN” și „TOP UP”.
3. **„ANNOUNCEMENTS”:** titlu alb, gros, centrat. Apoi carduri, unul sub altul: imagine mare cu colțuri rotunjite, dată mică în verde („10 NOV, 2025”), titlu alb gros cu emoji („🏆 BE PART OF THE STORY …”, „🔔 YEAT JOINS THE LINEUP”), un rând de text gri și „SEE MORE →”. Între carduri, o linie subțire.
4. **„LOAD MORE”:** buton lat, plin verde.
5. **„FAQ”:** titlu alb centrat, apoi rânduri tip acordeon pe fundal gri închis, cu „+” verde în dreapta: „When and where does the festival take place?”, „How can I buy tickets?”, „Can I bring food or drinks inside?”, „Is there an age restriction?”, „How does the top-up system work?”, „What items are prohibited?”.

### Line-up, Map, Discover (în afara sezonului)

Ecran gol, negru: titlu alb mare („LINE-UP”, „FESTIVAL MAP”, „DISCOVER”), „COMING SOON” verde, „7 - 11 JULY 2027” magenta, „NIBIRU, BLACK SEA COAST” mic și butonul „GET TICKETS”.

### Wallet

E site-ul de cont deschis în aplicație: încărcare, apoi iconiță de om, „Trebuie să te autentifici pentru a continua.” și butonul verde „AUTENTIFICĂ-TE”. Jos: „Ticketing oferit de Event Platform Systems”, „Securizat de Banca Transilvania”, linkuri legale și siglele ANPC. Sus: comutator RO / EN, iconiță de cont și meniu.

## Stilul, ca jetoane pentru Peach Please

Valorile sunt citite din video, aproximativ.

| Jeton | Valoare | Unde |
|---|---|---|
| `--bg` | `#000000` | fundal |
| `--surface` | `#1A1A1A` | carduri FAQ, bara de tab-uri |
| `--neon` | `#39FF14` | banda de sus, butoane, date, tab activ |
| `--magenta` | `#FF1FD1` | „THE WORLD'S LARGEST”, datele de pe ecranele goale |
| `--text` | `#FFFFFF` | titluri |
| `--muted` | `#A0A0A0` | text secundar |
| Font titluri | grotesc foarte gros, majuscule (de ex. Archivo Black sau Anton din Google Fonts) | titluri, butoane |
| Font text | grotesc obișnuit (de ex. Inter) | paragrafe, FAQ |
| Logo | scris de mână, alb, peste un triunghi verde | îl desenăm noi: „Peach, Please!” cu o piersică în triunghi |

## Ce adăugăm noi în Peach Please

- **Tab nou „Aftermovie”** între Wallet și Discover sau în locul lui Discover. Deschide modulul nostru web în interiorul aplicației.
- **Un card în Announcements:** „🎬 AFTERMOVIE-UL TĂU E GATA”, cu „SEE MORE →” care duce în modul.
- **Lângă CHECK IN și TOP UP:** al treilea buton „MY AFTERMOVIE”.
- **Line-up și Map umplute** cu programul hackathonului ca lineup (scene = mesele și scena din sală), ca să aibă sens cartonașele „14:30 · Masa Zoro”.
- **Banda de sus:** „FIND YOURSELF IN THE CROWD ▼ YOUR AFTERMOVIE IS READY ▼ …”.
