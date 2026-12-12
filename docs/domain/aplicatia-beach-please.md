# Aplicația Beach, Please! — scanare funcțională (fără instalare)

Data scanării: 12 decembrie 2026. Surse: App Store (RO/US/GB și API-ul iTunes lookup), Google Play (pagina și secțiunea Data safety), AppGoblin, site-urile beach-please.ro și account.beach-please.ro, presă. Nu am instalat aplicația. Capturile din magazin le-am văzut în browser, fără să le salvăm în repo.

## Pe scurt

- **Ce e:** aplicația oficială a festivalului, gratuită, pe iOS și Android. Apare din iulie 2024. Ultima versiune iOS e 2.0.7 (5 nov. 2026). Pe Android, ultima actualizare e din 19 nov. 2026.
- **Ce face, de fapt:** e un ghid de festival. Are line-up, „Find” (artiști trecuți pe rând, ca într-un swipe, cu preview Apple Music), „My Line-Up” cu remindere, harta pe Apple Maps cu planul desenat al festivalului, „Discover” (scene, activări ale sponsorilor, mâncare) și anunțuri. Tab-ul **Wallet** e un WebView al portalului de cont `account.beach-please.ro`, unde se fac check-in-ul și top-up-ul brățării cashless.
- **Cine o publică:** pe iOS, contul personal **Andrei Hagi** (Constanța). Pe Android, **SELLY MEDIA NETWORK SRL** (Craiova), adică organizatorul HACKSTAGE. Operatorul de date din politica de confidențialitate a site-ului e **Urban Nights S.R.L.** (București). Ticketingul e făcut de **Event Platform Systems**, pe un backend headless **Magento (Adobe Commerce) GraphQL**, iar plățile sunt securizate de **Banca Transilvania**.
- **Conturi:** cont Beach, Please! cu **email și parolă**, comun pentru aplicație și web („Dacă ai deja un cont deschis în Aplicația Beach, Please! (iOS sau Android), folosește datele de logare ale contului existent” — [account.beach-please.ro/account/signin](https://account.beach-please.ro/account/signin)). N-am găsit login cu Apple, Google sau telefon.
- **Ce lipsește, relevant pentru noi:** galerie foto/video, conținut generat de fani, recap după festival („Wrapped”), funcții sociale (prieteni, locația prietenilor), gamificare (în afară de „free reward” la activări), radio și playlist-uri, mai multe limbi (are doar EN). **Nu există nimic despre amintiri de după festival.** Aici e loc pentru modulul nostru.
- **Legături tehnice:** nu există `/.well-known/apple-app-site-association` și nici `/.well-known/assetlinks.json` pe beach-please.ro (ambele răspund 404). Deci nu există universal links sau app links pe domeniul principal. Nu există nici versiune web a aplicației, în afară de portalul de cont și de site.

## Fișa aplicației

| Câmp | iOS | Android |
|---|---|---|
| Nume | Beach, Please! | Beach, Please! |
| Link | [apps.apple.com/ro/app/beach-please/id6517347898](https://apps.apple.com/ro/app/beach-please/id6517347898) | [play.google.com/store/apps/details?id=ro.beachplease.beachplease](https://play.google.com/store/apps/details?id=ro.beachplease.beachplease&hl=en) |
| ID / pachet | id6517347898, bundle `ro.beach-please.beach-please` | `ro.beachplease.beachplease` |
| Dezvoltator afișat | Andrei Hagi (persoană fizică, „trader” UE, Constanța; email gmail personal) | „Beach, Please!”; la *About the developer*: **SELLY MEDIA NETWORK SRL**, Craiova, help@beach-please.ro |
| Prima lansare | 9 iulie 2024 (v1.0) | iulie 2024 (AppGoblin) |
| Versiune curentă | 2.0.7, 5 nov. 2026 („Fixed some bugs related to the local notification system as it was scheduled wrongly.”) | actualizată 19 nov. 2026; noutăți: „Camera access for wallet check-in, faster app updates and stability improvements.” |
| Rating | RO 3,77 (73 de note) · US 3,67 (3) · GB 4,33 (6) | 4,3 (86 de recenzii) |
| Instalări | n/a | 10K+ (Play); AppGoblin estimează ~42K instalări și ~1,9K utilizatori activi pe lună ([appgoblin.info](https://appgoblin.info/apps/ro.beachplease.beachplease)) |
| Mărime / cerințe | 54,5 MB; iOS/iPadOS 15.1+; macOS 12 (M1) și visionOS ca „Designed for iPad” | n/a |
| Limbi | doar EN | EN (descrierea) |
| Categorie / vârstă | Entertainment, Music; 4+ (în unele storefront-uri apare 17+, de ex. FI/AZ, conform titlurilor din căutare) | Entertainment; PEGI 3 |
| Preț | gratuit, fără IAP declarate | gratuit |

**Istoricul versiunilor iOS** (din pagina App Store RO):

| Versiune | Data | Ce a adus |
|---|---|---|
| 1.0 | 09.07.2024 | lansarea inițială |
| 1.0.1 | 09.07.2024 | hartă mai colorată, iconițe noi, fix de crash pe hartă |
| 1.0.2 | 10.07.2024 | „Live now” |
| 1.0.3 | 11.07.2024 | scroll automat la concertele în desfășurare din Lineup |
| 1.0.4 | 18.07.2024 | tap pe „Live now” duce la Lineup; filtru de scenă cu apăsare lungă; bară de filtre la scroll; stil mai clar pentru concertul curent; ore în fusul orar al festivalului; fix pentru încărcarea fără sfârșit pe rețea slabă |
| 1.0.5 | 23.07.2024 | anunțuri de premii („Prize notices”) |
| 1.1.0 | 11.04.2025 | artiștii ediției 2025 |
| 1.2.0 / 1.2.1 | 06.06 / 14.06.2025 | check-in pentru ediția 2025 |
| 1.3.0 | 07.07.2025 | hartă în aplicație |
| 1.3.1 | 09.07.2025 | FAQ actualizat |
| 1.3.2 | 08.10.2025 | bugfix-uri |
| 2.0.3 | 7 iul. 2026 | Line-Up refăcut: toți artiștii, filtru pe zile, program personal, alerte pentru favoriți, preview-uri Apple Music, știri |
| 2.0.6 | 9 iul. 2026 | filtrele pe zile corectate; tab bar-ul nu mai acoperă butoanele browserului din **wallet**; hartă refăcută; timetable |
| 2.0.7 | 5 nov. 2026 | fix la programarea notificărilor locale |

Ritmul e clar: aplicația se actualizează în rafală în jurul festivalului (iunie–iulie) și aproape deloc în rest. Versiunea 2.x (2026) e o rescriere.

**Tehnologie (dedusă, nu confirmată):** probabil **React Native + Expo**. Indicii:
1. iOS minim **15.1**, exact valoarea implicită a Expo SDK 50–52.
2. Pe Android, „faster app updates”, care seamănă cu `expo-updates` (actualizări OTA).
3. Notificările de concert sunt **locale**, programate pe telefon (2.0.7), nu push de pe server, la fel ca `expo-notifications`.
4. Harta afișează „Maps · Legal”, adică Apple Maps pe iOS, comportamentul implicit al `react-native-maps`.
5. Bara de tab-uri plutitoare, „liquid glass”, seamănă cu tab-urile native iOS 26 (de exemplu expo-router NativeTabs). Dar se poate obține și nativ, în SwiftUI.

AppGoblin n-a scanat încă SDK-urile ([pagina](https://appgoblin.info/apps/ro.beachplease.beachplease)). AppBrain și APKPure blochează accesul automat, iar pe APKMirror n-am găsit listare. Imaginile vin de pe `beachpleaseapp.b-cdn.net` (BunnyCDN), iar video-urile site-ului de pe `vz-2c57dc3d-7c5.b-cdn.net` (Bunny Stream). Site-ul e pe Next.js, cu fonturile Geist și Gravity și temă dark.

## Toate funcțiile, una câte una

Navigarea principală (v2.x) e o bară de jos cu 5 tab-uri: **Home · Line-up · Map · Wallet · Discover**.

1. **Home: countdown și CTA-uri.** Arată o bandă de text care rulează („SECURE YOUR TICKET NOW ▼ PAYMENT IN INSTALLMENTS…”), datele și locul („8 – 12 JULY 2026, NIBIRU, BLACK SEA COAST”, „THE WORLD'S LARGEST HIP-HOP FESTIVAL”), logo-ul, un numărător invers (zile/ore/min/sec) și butoanele **GET TICKETS**, **CHECK IN** și **TOP UP**. Datele vin din conținutul editorial al organizatorului. Check-in și top-up deschid probabil Wallet-ul sau portalul de cont.
2. **Announcements / News.** Știri și anunțuri ale organizatorului, ca o listă de carduri cu imagine sub Home (din 2.0.3). Mai sunt și notificări în timp real despre schimbări de program, artiști surpriză și informații de pe teren ([beach-please.ro/get-the-app](https://beach-please.ro/get-the-app)).
3. **Line-up (sub-tab „LINE-UP”).** Grilă de carduri cu artiști (2 coloane): fotografia artistului pe un triunghi magenta, numele, scena și ziua, țara (RO/US) și o inimă pentru favorite. Are căutare „SEARCH ARTISTS…”, filtre de scenă (All stages, Mainstage, Essence, Nibiru Arena…) și filtre de zi (All days, Day 1…Day 5). Datele: line-up-ul, timetable-ul și scenele.
4. **Find (sub-tab „FIND”).** Cartonaș mare cu un singur artist (de exemplu PLAYBOI CARTI, „MAINSTAGE · DAY 1”, „Thu, 9 Jul · 23:00”, „US”). Dedesubt are butoanele ✕ și ♥, ca la swipe, plus un player cu waveform verde și badge „Listen on Apple Music”. E un mod de descoperire a artiștilor cu preview audio (Apple Music, din 2.0.3).
5. **My Line-Up.** Aceeași grilă, filtrată pe favorite. Un card poate fi mare, ca highlight. Favoritele programează **notificări locale** înainte de concert. Datele stau pe telefon; posibil se sincronizează cu contul, dar nu e confirmat.
6. **Timetable.** Programul pe ore și scene (adăugat în 2.0.6).
7. **Live now.** Arată ce cântă acum; un tap duce la Lineup, cu scroll la concertul curent (2024). În 2.x n-am confirmat explicit că mai există.
8. **Map.** Apple Maps (pe Android, probabil Google Maps) cu un overlay ilustrat al festivalului pe Nibiru/Costinești: scene (MAIN STAGE), camping, zona VIP, puncte de interes, cazări din jur (vile, pensiuni) și locația utilizatorului în timp real. Folosește **locația precisă**, declarată „not linked to you”. Recenziile critică harta (2025: „nu e interactivă”, lipsește locația exactă a stației de autobuz).
9. **Wallet.** Un **WebView** al `account.beach-please.ro/account` (aceeași pagină ca pe web, cu header cu logo, comutator EN/RO, coș și meniu). Fără login arată „Trebuie să te autentifici pentru a continua” și butonul „AUTENTIFICĂ-TE”. După login are bilete, **check-in online** (adăugarea numelor pe bilete), **top-up** pentru brățara cashless, upgrade de bilet și refund. Pe Android, camera e folosită pentru „wallet check-in” (probabil scanarea unui cod QR de pe brățară sau bilet; nu e confirmat).
10. **Check-in festival.** A fost în aplicație în 2025 (1.2.x), iar din 2026 trece prin Wallet. Regula: check-in obligatoriu, gratuit în 30 de zile de la cumpărare, apoi 50 lei online sau 75 lei la fața locului ([Euronews](https://www.euronews.ro/articole/beach-please-2026-bilete-line-up-program-pe-zile-check-in-reguli)). Pentru 2027, portalul afișează „personalizationFee: 15 EUR” și „checkinFee: 10 EUR” (din bundle-ul JS al portalului).
11. **Top-up cashless.** Festivalul e 100% cashless, cu brățară nominală. Comision de 3% la încărcare, sold maxim 3.000 lei, iar soldul nefolosit se poate cere înapoi ([Euronews](https://www.euronews.ro/articole/beach-please-2026-bilete-line-up-program-pe-zile-check-in-reguli), [FAQ](https://beach-please.ro/faq)). Un recenzent spune că plata din app „merge dacă apeși de mai multe ori”.
12. **Discover.** Titlul DISCOVER și filtre-pastilă (All, Stages, Activations, Food & Drink). Secțiunile sunt **Stages** (MAIN STAGE cu o randare 3D a scenei, ESSENCE), **Activations** (de exemplu COCA COLA, cu badge „FREE REWARD”) și **Food & Drink** (de exemplu TACO BELL, cu badge „FOOD”). Sunt carduri cu contur verde. Aici apar activările sponsorilor și premiile.
13. **Premii / „Prize notices”.** Din 2024 (1.0.5). În 2026 iau forma badge-urilor „FREE REWARD” la activări. Mecanica exactă nu e publică.
14. **FAQ.** Secțiune de întrebări frecvente în aplicație (1.3.1, 2025).
15. **Autentificare.** Cont Beach, Please! cu email și parolă (în spate, Magento `generateCustomerToken` și `createCustomer`). Un recenzent din iulie 2026 se plânge că trebuie să se autentifice la fiecare deschidere a aplicației. Pe Android: „It kicks me out of the app since the newest update.”

## Ecranele (cele 7 capturi iPhone din App Store)

Toate sunt făcute pe simulatorul iPhone 17 Pro Max, pe 6 iulie 2026 (din numele fișierelor). Cele 7 capturi iPad au aceleași ore, deci probabil arată aceleași ecrane. Stilul general: **fundal negru**, accent **verde neon/lime** (butoane, pastile active, contururi de card), **magenta** (triunghiul din spatele fiecărui artist, preluat din logo), alb pentru titluri, font sans bold cu majuscule (de tip Montserrat sau Geist). Bara de tab-uri e o pastilă translucidă care plutește deasupra conținutului, iar tab-ul activ are un highlight rotunjit.

1. **Home.** Sus, o bandă verde cu text care rulează. Dedesubt, fotografia cu plaja și orașul, cu overlay întunecat. Steagul RO apare lângă „8 – 12 JULY 2026 / NIBIRU, BLACK SEA COAST”, iar în dreapta, cu magenta, „THE WORLD'S LARGEST / HIP-HOP FESTIVAL”. În centru e logo-ul „Beach, Please!” pe un triunghi verde. Urmează „TIME LEFT UNTIL BEACH, PLEASE!” cu 4 casete (01 DAYS, 07 HRS, 18 MIN, 07 SEC), un buton mare verde „GET TICKETS” și două butoane cu contur, „CHECK IN” și „TOP UP”. Jos începe o foaie neagră, „ANNOUNCEMENTS”, cu un card cu imagine de artificii.
2. **Line-up.** Un segmented control cu 3 opțiuni (LINE-UP activ, cu verde; FIND; MY LINE-UP), apoi căutarea, pastilele de scenă și pastilele de zi. Grila are 2 coloane de carduri: inimă sus-stânga, data („WED, 8 JUL”) sus-dreapta, artistul decupat pe triunghi magenta, numele cu majuscule, linia verde „TBA · DAY 1” și țara „RO”. Exemple vizibile: Albert NBN, Petre Ștefan, Iorga, Killa Fonic (variantă alb-negru, probabil cardul selectat sau trecut), Rava & Friends, Vanilla.
3. **Find.** Un card mare centrat: artistul (Playboi Carti) pe triunghi magenta, cu fundalul estompat al aceleiași poze. Numele e foarte mare, cu majuscule. Dedesubt: pastila verde „📍 MAINSTAGE · DAY 1” și chip-urile „Thu, 9 Jul · 23:00” și „🌐 US”. Mai jos, două butoane rotunde (✕ cu contur roșu, ♥ verde), apoi un player cu buton pauză verde, waveform verde și badge „Listen on Apple Music”.
4. **My Line-Up.** Aceleași controale. Favoritele au inimă verde plină: Playboi Carti (Thu 9 Jul), Future (Sat 11 Jul) și Don Toliver (Sun 12 Jul) pe un card mare, pe toată lățimea. Fiecare are linia „MAINSTAGE · DAY N”.
5. **Map.** Hartă Apple Maps pe tot ecranul, cu un overlay ilustrat în **violet/magenta**. Pe ea se văd scenele (MAIN STAGE, cu efecte de lumini), zona de camping (corturi), parcarea, plaja (galben) și marea (albastru), pin-uri pentru vile și pensiuni (Vila Epic, Casa Verona, Pensiunea Andra…), „Beach Please VIP”, „Nibiru Universe” și „Plaja Costinești”. Jos-stânga apare atribuirea „Maps · Legal”.
6. **Wallet.** WebView negru. Sus are header-ul site-ului (logo mic, 🇬🇧 EN, coș, meniu hamburger). În centru: o iconiță de profil (contur), textul „Trebuie să te autentifici pentru a continua.” și butonul verde „AUTENTIFICĂ-TE”. Jos se vede footer-ul site-ului (rețele sociale). Butoanele webview-ului sunt parțial acoperite de tab bar, problema reparată în 2.0.6.
7. **Discover.** Descris la funcția 12: titlul „DISCOVER”, pastilele All / Stages / Activations / Food & Drink și carduri pătrate cu contur verde (MAIN STAGE cu randare 3D, ESSENCE cu un ochi-țintă verde, COCA COLA cu „FREE REWARD”, TACO BELL cu „FOOD”).

Pe Google Play n-am putut citi textul capturilor, deoarece pagina e randată în JS.

## Conturi, date și permisiuni

- **Contul:** email și parolă, comun pentru aplicație, [account.beach-please.ro](https://account.beach-please.ro/account/signin) și [tickets.beach-please.ro](https://tickets.beach-please.ro/en). Există „Creează un cont” și „Ai uitat parola?”. Pe pagina de login n-am văzut Sign in with Apple, Google sau login cu telefon. Biletele sunt nominale; numele se adaugă în cont în 7 zile, gratuit (apoi 15 €). Contul e obligatoriu pentru plata în rate (până la 8 rate fără dobândă). Sursa: [FAQ](https://beach-please.ro/faq).
- **Legătura cont – brățară:** brățara e nominală și netransferabilă, se primește la intrare pe baza biletului și a actului de identitate, iar top-up-ul se face din cont. Așadar contul din aplicație e legat indirect de brățară, prin bilet. N-am găsit un ecran de „sold brățară” separat în aplicație, în afară de Wallet.
- **Etichetele de confidențialitate iOS** (declarate de dezvoltator): *Data Linked to You*: Contact Info (Physical Address) pentru Analytics; Email și Name pentru App Functionality. *Data Not Linked to You*: Precise Location pentru App Functionality. Fără tracking declarat.
- **Data safety pe Android:** „No data collected”, „No data shared with third parties”, „Data is encrypted in transit”, „You can request that data be deleted” ([pagina](https://play.google.com/store/apps/datasafety?id=ro.beachplease.beachplease&hl=en)). **Asta contrazice** eticheta iOS (nume și email colectate) și faptul că aplicația are login.
- **Permisiuni deduse:** locație precisă (hartă), notificări (locale), cameră (Android, check-in în Wallet; un utilizator din iulie 2026: „can't check in because the camera won't work (no camera permissions either)”), internet. Lista oficială de permisiuni Android n-am putut-o vedea: AppBrain și APKPure blochează, iar AppGoblin încă n-a scanat aplicația.
- **Politica de confidențialitate** ([beach-please.ro/privacy](https://beach-please.ro/privacy); Play trimite la `beach-please.ro/en/politica-de-confidentialitate-2/`): operator **Urban Nights S.R.L.**, București, Str. Banu Antonache 51, CIF RO46961040, J40/19779/2022. Datele colectate: nume, email, telefon, adresă, vârstă, achiziții, „informații despre folosirea site-urilor și/sau aplicațiilor noastre”, comunicări. Politica pomenește că datele personale pot include „imagine, voce” și „conținut generat de utilizatori”, dar n-are o secțiune pentru date biometrice sau recunoaștere facială. Procesatorii sunt numiți doar generic (IT, telecom, contabilitate, parteneri). Datele cardului nu sunt stocate de festival, ci doar de procesatorul plății.
- **Vârstă minimă la festival: 14 ani** (14: cu părinte; 15–17: cu acord parental semnat). Relevant pentru selfie și minori (vezi `minori.md`).
- **Recenzii, teme recurente:** delogare sau autentificare la fiecare deschidere, harta slabă, line-up sau food court greșit (2025), camera de check-in nu merge, plata merge doar după mai multe încercări, plângeri despre Golden Circle (organizare, nu aplicație). Laude: „good and easy to use”.

## Legături tehnice (deep links, domenii, web)

| Ce | Rezultat |
|---|---|
| `https://beach-please.ro/.well-known/apple-app-site-association` | **404** (pagina 404 a site-ului Next.js), deci fără universal links pe domeniul principal |
| `https://beach-please.ro/apple-app-site-association` | 404 |
| `https://beach-please.ro/.well-known/assetlinks.json` | **404**, deci fără Android App Links |
| Schemă custom (`beachplease://` etc.) | nu e publică; necunoscută (necesită APK/IPA) |
| Site | [beach-please.ro](https://beach-please.ro): Next.js, temă dark, are pagina [/get-the-app](https://beach-please.ro/get-the-app) cu linkuri spre App Store și Play |
| Portal cont | [account.beach-please.ro](https://account.beach-please.ro/account): Next.js + Apollo Client, endpoint `/api/graphql` cu schemă **Magento/Adobe Commerce** (ProductInterface, ConfigurableProduct, `generateCustomerToken`, PaymentConfig cu ApplePay/GooglePay/HostedFields); Google Tag Manager; Cloudflare |
| Ticketing | [tickets.beach-please.ro](https://tickets.beach-please.ro/en), „Ticketing powered by [Event Platform Systems](https://event-platform-systems.ro)”, „Securizat de Banca Transilvania” |
| CDN | `beachpleaseapp.b-cdn.net` (imagini app și site, PDF-uri) și `vz-2c57dc3d-7c5.b-cdn.net` (video Bunny Stream) |
| Versiune web a aplicației | nu există; funcțiile line-up și ghid sunt pe site ([/line-up](https://beach-please.ro/line-up), [/guide](https://beach-please.ro/guide), [/buses](https://beach-please.ro/buses)) |
| Rețele | [Instagram](https://www.instagram.com/beachplease), [TikTok](https://www.tiktok.com/@beachplease), [YouTube](https://www.youtube.com/@BEACHPLEASEfestival), [Facebook](https://www.facebook.com/beachpleasero) |
| Ediția 2027 | 7–11 iulie 2027, Nibiru, Costinești |

**Ce înseamnă pentru integrare:** cel mai simplu punct de intrare e cel pe care aplicația îl folosește deja pentru Wallet, adică **o pagină web în WebView**. Modulul nostru poate fi o rută web (de exemplu `moments.beach-please.ro` sau `/account/aftermovie`) deschisă dintr-un card din Home sau Discover. Autentificarea s-ar face cu același cont (token-ul Magento din `generateCustomerToken`). Universal links ar trebui adăugate de echipa lor, pentru că acum lipsesc.

## Ce au alte festivaluri și lipsește la Beach, Please!

| Funcție | UNTOLD / Neversea (Extasy App SRL) | Electric Castle | Beach, Please! |
|---|---|---|---|
| Line-up, My Line-Up, remindere | da | da | da |
| Hartă | da (puncte de credit, food, bar, chill, prim ajutor) | GPS, cu scene, vendori, toalete | da (Apple Maps + overlay) |
| **Galerie foto oficială** | da („exclusive photo gallery”) | n/a | **nu** |
| **Radio sau stream muzical** | da (UNTOLD Radio, în aplicație și ca app separat) | n/a | doar preview Apple Music |
| Wallpapers sau conținut pentru fani | da (UNTOLD Wallpapers) | n/a | **nu** |
| Top-up în aplicație | da, nativ; 55% din încărcările UNTOLD 2026 s-au făcut online prin aplicație, cu Pay with BT Pay integrat ([BT](https://www.bancatransilvania.ro/news/en/comunicate-de-presa/la-untold-2026-au-fost-peste-160000-de-tranzactii-pentru-incarcarea-bratarilor-de-festival-realizate-cu-carduri-din-90-de-tari)) | cashless pe brățară | da, dar prin WebView |
| Prieteni pe hartă / social | n/a | da, conform listărilor terților ([Frontstage](https://www.frontstagefestivals.com/festival/electric-castle-festival-2026)) | **nu** |
| Info oraș și transport | da | da | pe site, nu în aplicație |
| Mai multe limbi | n/a | n/a | doar EN |
| Rating iOS RO | UNTOLD 4,76 (10.450) · Neversea 4,63 (2.557) | 2,78 (23) | 3,77 (73) |

Surse: [UNTOLD](https://apps.apple.com/ro/app/untold/id1019269879), [Neversea](https://apps.apple.com/ro/app/neversea/id1232622792), [Electric Castle 2026](https://apps.apple.com/ro/app/electric-castle-2026/id6746407450).

**Lipsesc la toate:** amintiri personale după festival, aftermovie generat automat, recap de tip „Wrapped”, găsirea propriilor poze în pozele altora. Nicio aplicație de festival românească din cele trei n-are „post-festival”. Toate sunt ghiduri pentru înainte și în timpul festivalului.

## Ce e verificat vs. dedus

**Verificat direct (pagini citite pe 12.12.2026):**
- Metadatele iOS (versiune, date, rating pe storefront, bundle ID, mărime, iOS 15.1, doar EN), istoricul versiunilor, etichetele de confidențialitate, dezvoltatorul Andrei Hagi (App Store RO și iTunes lookup).
- Pe Play: 10K+ instalări, 4,3 / 86 de recenzii, actualizat 19.11.2026, noutățile, dezvoltatorul SELLY MEDIA NETWORK SRL Craiova, Data safety „no data collected”.
- Conținutul celor 7 capturi iPhone (văzute vizual) și tab-urile Home / Line-up / Map / Wallet / Discover.
- Login cu email și parolă, cont comun aplicație–web (textul paginii de login).
- Backend-ul Magento GraphQL al portalului (bundle JS); Event Platform Systems și Banca Transilvania (footer).
- AASA și assetlinks lipsesc (HTTP 404).
- Operatorul de date Urban Nights SRL și conținutul politicii de confidențialitate.
- Cashless, top-up, regulile de check-in și vârsta minimă (FAQ, Euronews).

**Dedus sau neconfirmat:**
- Stack-ul React Native + Expo (din indiciile de mai sus).
- Tab-ul Wallet ca WebView al `account.beach-please.ro` (aproape sigur: ecranul e identic cu pagina web, iar notele 2.0.6 vorbesc de „wallet browser buttons”).
- La ce folosește camera la check-in (probabil scanare QR).
- Notificările de program și știri trimise push de pe server. Notificările despre artiștii favoriți sunt confirmate ca locale.
- Sincronizarea favoritelor cu contul.
- Faptul că „Live now” mai există în 2.x.
- Furnizorul de push și SDK-urile (necunoscute; ar trebui un APK).
- Ratingul 17+ în unele storefront-uri (doar din titlurile din căutare).
- Funcțiile din aplicația Electric Castle (din surse terțe).

**N-am putut accesa:** AppBrain și APKPure (Cloudflare sau 403), APKMirror (fără listare), lista de permisiuni Android, schema de deep link custom.
