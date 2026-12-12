# Idei de integrare: modulul nostru × aplicația Beach, Please!

Scris pe 12 dec. 2026. Nu repetă `functii.md` (F1–F9, E1–E8), `de-ce.md` sau `concurenta.md`. Aici e doar **ce câștigăm dacă legăm modulul nostru de funcțiile pe care aplicația gazdă le are deja**: lineup, timetable, favorite cu notificări, hartă cu locație live, știri, „live now”, previzualizări Apple Music, check-in, premii în aplicație, cont cashless nominal pe brățară.

Legendă: **Risc** = risc de confidențialitate (scăzut / mediu / ridicat). **Efort** = efort pentru demo azi (S = sub 1 h, M = 1–3 h, L = peste 3 h sau imposibil fără datele reale). **Juriu** = cui îi place în primul rând (Șelaru/Selly = creator și share, Coțofană = clipuri de fani pe piesă, The Motans / Cotoi = artist, Bible Chat = retenție și creștere în aplicații de consum, Google = AI și scară).
Marcaj surse: [V] = pagină citită azi, [N] = neverificat.

---

## 0. Ideea centrală (de spus în 10 secunde)

Aplicația festivalului știe deja **unde, când și pe cine** a ales fanul. Noi aducem **imaginea**. Împreună putem spune ceva ce nicio aplicație de festival nu poate azi: *„ai fost 42 de minute la The Motans, în față, stânga; iată-te în 3 clipuri filmate de alții, pe „Weekend”, iar 812 oameni au făcut un clip pe piesa asta”.* Cele mai multe aplicații mari (Tomorrowland, Lollapalooza, Untold, Beach, Please!) se opresc la lineup + program + hartă + cashless ([Tomorrowland](https://apps.apple.com/app/id652140946) [V], [Lolla Berlin](https://apps.apple.com/us/app/id1638900738) [V], [Untold](https://apps.apple.com/app/id1019269879) [V], [Beach, Please!](https://apps.apple.com/app/id6517347898) [V]). Datele există; nimeni nu le transformă în amintire.

---

## 1. Idei pe funcție gazdă

### A. Favorite (cu notificări)

| # | Ce vede fanul (un rând) | Date gazdă | Fan / Label / Festival / Sponsor | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| A1 | **„Ai dat stea la 9, ai fost la 6”** — cartonaș care compară lista de favorite cu seturile la care a fost efectiv (din locație + fețe găsite) | favorite, timetable, locație | Fan: amuzant, distribuibil. Label: află cine *chiar vine* vs. doar „îi place”. Festival: date de conversie favorite→prezență. | mediu (date de locație) | S (mock de date) | ridicat (Coțofană, Bible Chat) |
| A2 | **Coloana sonoră din favorite** — aftermovie-ul zilei folosește piesele artiștilor cu stea, nu o piesă aleasă de noi | favorite, Apple Music | Fan: e „al lui”. Label: mai multe piese diferite primesc clipuri, nu doar hitul. | scăzut | S | ridicat (Coțofană) |
| A3 | **Notificarea de după set** — „Tocmai s-a terminat Cotoi. Ești în 2 clipuri. Vezi-le” (folosește același canal ca reminder-ul de început) | favorite + push | Fan: recompensă imediată. Festival: deschideri de aplicație în timpul festivalului. | scăzut | S (notificare simulată în UI) | ridicat (Bible Chat: retenție) |
| A4 | **„Ai ratat-o? Uite cum a fost”** — pentru favoritele la care *nu* a ajuns, primește un mini-montaj din fondul comun (fără fețe, doar scenă) | favorite, timetable | Fan: FOMO transformat în conținut. Artist: reach și la cei absenți. | scăzut | M | mediu |

### B. Timetable + locație live

| # | Ce vede fanul | Date gazdă | Valoare | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| B1 | **„Ai fost 42 min la setul The Motans”** — durata calculată din locația în zona scenei × intervalul din program; intră pe cartonașul de moment | timetable, poligoane de scenă pe hartă, locație | Fan: Wrapped real. Label: timp de ascultare live pe artist. Festival: încărcare pe scene. | mediu | S (date simulate) | ridicat |
| B2 | **Cartonaș de moment automat fără ca fanul să fi filmat** — ora + scena + artistul + piesa cântată atunci (din setlist) | timetable, locație, setlist [N: setlist live nu e în aplicație azi] | Fan: amintire chiar fără telefon scos. | mediu | S | ridicat |
| B3 | **„Drumul tău prin festival”** — traseul zilei pe hartă, cu clipurile prinse în locurile unde ai fost (opțional, doar pe telefon, nu distribuit implicit) | hartă, locație | Fan: nostalgie. | **ridicat** (traseu precis) → îl ținem local și grosier (pe zone, nu pe GPS) | M | mediu |
| B4 | **Filtru de căutare „acolo unde am fost eu”** — face search întâi în clipurile filmate în aceeași zonă și același interval, apoi în rest | locație, timetable | Tehnic: mai puține fețe comparate, mai puține potriviri false, mai rapid. Google o să întrebe de scară — asta e răspunsul. | mediu | M | ridicat (Google) |

### C. „Live now” + push

| # | Ce vede fanul | Date gazdă | Valoare | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| C1 | **„Bis în 2 minute: filmează acum”** — notificare trimisă doar celor din zona scenei; toți filmează aceeași piesă → fond plin de multicam sincronizat | live now, push, locație | Label: zeci de unghiuri pe *aceeași* piesă, deci un video multicam al fanilor publicabil. Festival: moment de vârf controlat. | scăzut (participare voluntară) | S (buton „trimite alertă” în tabloul labelului) | **foarte ridicat** (Coțofană, Motans) |
| C2 | **„Ora de aur”** — o singură alertă pe zi la apus/headliner: „ridică telefonul 15 secunde”. Clipurile intră în aftermovie-ul oficial al mulțimii (D1) | push, live now | Festival: conținut oficial gratuit. Sponsor: momentul poate fi „adus de” un sponsor. | scăzut | S | ridicat |
| C3 | **„Live now” arată energia** — lângă fiecare scenă din lista „live now”, un indicator de energie (din E4) și câte clipuri se urcă pe minut | live now, senzorii noștri | Fan: alege unde merge. Festival: vede scenele „moarte”. | scăzut (agregat) | S (refolosim E4) | mediu |
| C4 | **Alertă de artist** — artistul apasă din tabloul lui „următoarea piesă e nouă, filmați-o” | push, artist | Label: lansare cu conținut UGC din prima seară. | scăzut | S | **foarte ridicat** (Cotoi, Motans, Selly) |

### D. Check-in

| # | Ce vede fanul | Date gazdă | Valoare | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| D1 | **„Fan #0042” = ordinea reală de check-in**, nu ordinea de înscriere la noi | check-in | Fan: mândrie, „am fost printre primii”. Festival: motiv să intri devreme (descarcă cozile). | scăzut | S | mediu |
| D2 | **Aftermovie pe zi** — check-in-ul delimitează zilele; fiecare zi are propriul montaj și o copertă „Ziua 3 din 5” | check-in | Fan: 5 lucruri de distribuit în loc de unul. Label: 5× expuneri. | scăzut | S | ridicat |
| D3 | **Insignă de veteran** — „al 3-lea Beach, Please!” dacă check-in-ul apare în edițiile trecute | istoric check-in [N: depinde de datele festivalului] | Festival: loialitate. | scăzut | S (mock) | mediu |
| D4 | **Check-in = momentul de opt-in** — la intrare, ecran „Vrei aftermovie-ul tău? Fă un selfie” — un singur flux, nu două | check-in | Conversie mare la opt-in (momentul de emoție maximă). | mediu (consimțământ dat în grabă) → fără bifă pre-selectată, ecran separat | S | ridicat (Bible Chat: onboarding) |

### E. Premii în aplicație (gamificare)

Precedent: **Coachella Quests** (2024–2025): XP și ștampile digitale pentru misiuni pe teren, premii de la cutii de merch până la acces VIP și „Coachella Key” cu 2 pase pe viață, aprox. 50.000 de mini-misiuni completate ([Event Marketer](https://eventmarketer.com/article/coachella-quests-gamified-scavenger-hunts) [V], [GamesBeat](https://gamesbeat.com/coachella-and-avalanche-create-web3-loyalty-game-for-coachella-quests/) [V]). Get Moments face la Sziget misiuni pentru sponsori (vezi `concurenta.md`). Ghidurile de industrie recomandă premii mici dese + un premiu mare ([Ticket Fairy](https://www.ticketfairy.com/blog/gamifying-the-festival-experience-interactive-challenges-to-boost-engagement) [V]).

| # | Ce vede fanul | Date gazdă | Valoare | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| E1 | **„Urcă 5 clipuri → intri la tragerea pentru meet & greet”** | premii, cont | Label/festival: umple fondul comun (problema „pornirii la rece”). | scăzut | S | ridicat |
| E2 | **Misiuni pe piesă** — „Filmează refrenul de la «Weekend»” → ștampilă; colecția completă a setului → merch | premii, timetable, setlist | Coțofană: clipuri *pe piesa aleasă de label*, exact metrica lui. | scăzut | M | **foarte ridicat** |
| E3 | **Top contribuitori** — clasament pe festival, pe zi, pe scenă; premiul: intri în aftermovie-ul oficial cu numele tău la final | premii | Fan: statut. Festival: conținut. | mediu (nume public) → poreclă, opt-in separat | S | mediu |
| E4 | **Premiu pentru „cel mai bun unghi”** — votul artistului pe clipurile din multicam | premii, artist | Artist implicat direct; fanul vrea să fie ales. | scăzut | M | ridicat (Motans, Cotoi) |
| E5 | **Anti-abuz** — doar clipurile filmate în incintă, în timpul setului (locație + oră + amprenta sonoră E5) contează la premii | locație, timetable | Credibilitate: nu urci clipuri de pe TikTok ca să câștigi. | scăzut | M | ridicat (Google) |

### F. Previzualizări Apple Music

| # | Ce vede fanul | Date gazdă | Valoare | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| F1 | **Alege piesa aftermovie-ului** dintre piesele artistului (lista de previzualizări existentă), cu montajul re-tăiat pe noul beat | Apple Music previews | Fan: control. Label: vede *ce piesă aleg fanii* pentru amintiri — semnal A&R. | scăzut | S (2–3 piese locale) | **foarte ridicat** (Coțofană) |
| F2 | **După distribuire: „Ascultă piesa întreagă / pre-add la single-ul nou”** — deep link | Apple Music | Label: conversie de la clip la stream; pre-add-urile Apple Music există pentru asta ([Apple](https://artists.apple.com/support/1118-apple-music-pre-adds) [V]). | scăzut | S | ridicat (Selly, Global) |
| F3 | **Piesa nelansată ca fundal exclusiv** — doar cine a fost la set o poate folosi 7 zile; după, lansare | Apple Music, timetable | Label: campanie de lansare cu UGC pregătit. | scăzut (dar drepturi!) | M | ridicat |
| F4 | **„Piesa ta a festivalului”** — piesa cu cele mai multe clipuri ale tale, pe cartonașul Wrapped | Apple Music, fondul nostru | Fan: identitate. | scăzut | S | mediu |

### G. Hartă

| # | Ce vede fanul | Date gazdă | Valoare | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| G1 | **Harta de căldură a momentelor** — unde s-au filmat cele mai bune clipuri (energie + număr de clipuri) | hartă, fondul nostru | Festival: planificare scene, ecrane, baruri. | scăzut (agregat, prag minim 20 persoane/celulă) | S (refolosim E7) | ridicat |
| G2 | **„Locul de aur” pentru anul viitor** — „Cele mai bune unghiuri la scena principală au fost din zona B3” | hartă | Fan: sfat util; Festival: teaser pentru ediția următoare. | scăzut | S | mediu |
| G3 | **Puncte de selfie / „photo spots” sponsorizate** pe hartă, unde clipurile primesc automat cadru de sponsor | hartă, sponsor | Sponsor: expunere măsurabilă. | scăzut | S | mediu |
| G4 | **Găsește-ți prietenii prin clipuri** — „prietenul tău e în 4 clipuri de la scena 2 din ultimele 10 min” | hartă, prieteni | | **ridicat** (urmărire prin față) → **NU facem** | — | negativ; îl dăm ca exemplu de ce *refuzăm* |

### H. Cashless (atenție)

| # | Ce vede fanul | Date gazdă | Valoare | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| H1 | **Răscumpărare la sponsor cu aftermovie-ul** — arăți cartonașul la barul sponsorului → băutură redusă, debitată pe brățară | cashless, sponsor | Sponsor: atribuire clară vizionare→cumpărare. | mediu | M (mock) | ridicat (sponsori, Selly) |
| H2 | **Credit pentru contribuitori** — top 100 contribuitori primesc 20 lei pe brățară | cashless, premii | Fond comun plin. | scăzut | S (mock) | mediu |
| H3 | **„Runda dată prietenilor”** ca moment pe cartonaș | tranzacții | | **ridicat** (cumpărături, alcool, minori 14+) → **NU facem**; cashless-ul doar *primește* bani/credite, nu e citit | — | negativ (dar bun ca exemplu de limită) |

Notă: brățara e nominală și nu se transferă ([InfoCons](https://infocons.ro/ghidul-infocons-al-participantilor-la-festivalul-beach-please-2026/) [V]) — tocmai de aceea nu folosim tranzacțiile ca date de conținut. Festivalul e 14+ ([InfoCons](https://infocons.ro/ghidul-infocons-al-participantilor-la-festivalul-beach-please-2026/) [V]); vezi `minori.md`.

### I. Știri

| # | Ce vede fanul | Date gazdă | Valoare | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| I1 | **Aftermovie-ul mulțimii, zilnic, la 10:00** în știri — montat doar din clipuri cu opt-in pentru „oficial”, fără fețe ale celor neînscriși (blur) | știri, fondul nostru | Festival: conținut zilnic gratuit. Fan: „sunt în aftermovie-ul oficial”. | mediu → blur automat pe fețe neînscrise | M | ridicat |
| I2 | **„Momentul zilei”** — cel mai filmat moment (vârf de clipuri + energie), cu toate unghiurile | știri, E5 multicam | Artist: clip gata de repostat. | scăzut | S (reutilizăm E5) | ridicat |
| I3 | **Știre personalizată** — „ești în aftermovie-ul de azi la 0:42” | știri, push | Retenție. | scăzut | S | mediu |

### J. Artiști, sponsori, label (folosesc mai multe surse gazdă)

| # | Ce vede fanul / clientul | Date gazdă | Valoare | Risc | Efort | Juriu |
|---|---|---|---|---|---|---|
| J1 | **Repost de la artist** — artistul alege din tablou cele mai bune aftermovie-uri; fanul primește „The Motans ți-a distribuit clipul” | push, cont | Cea mai puternică recompensă posibilă pentru fan. | mediu (repost public → cerem acord separat la momentul repostului) | S (buton + notificare) | **foarte ridicat** (Motans, Cotoi) |
| J2 | **Tabloul artistului** — piesele cu cele mai multe clipuri, momentul cu cea mai mare energie, harta de unde au filmat fanii | timetable, setlist, fondul nostru | Artist: setlist mai bun data viitoare. | scăzut (agregat) | M (extindere F9) | ridicat |
| J3 | **Contor pe piesă (pentru Coțofană)** — clipuri create / distribuite / pre-add-uri generate, pe piesă, pe zi | Apple Music, fondul nostru | Label: exact metrica de succes de azi. | scăzut | S (F9 are deja baza) | **foarte ridicat** |
| J4 | **Cadru de final (end-card) cu sponsorul zilei** + număr de afișări din distribuiri | sponsor | Sponsor: expunere măsurabilă, în conținut care circulă. | scăzut | S | mediu |
| J5 | **Presale pentru ediția următoare** doar pentru fanii cu aftermovie distribuit | bilete, cont | Festival: bilete vândute din amintire caldă. Precedent: discount-urile de bilete Beach, Please! ([Știri pe surse](https://www.stiripesurse.ro/beach-please-lanseaza-o-campanie-de-bilete-cu-reduceri-de-pana-la-50_3873595) [V]) | scăzut | S (ecran) | ridicat (Global, Selly) |
| J6 | **Retrospectiva anului** (ca Bandsintown „High Notes”, care trimite recap personal fanilor activi — [Bandsintown](https://www.company.bandsintown.com/2025-high-notes) [V]) — în decembrie, „anul tău Global Records”: festivaluri + concerte + clipuri | cont, check-in mai multe evenimente | Label: relație pe tot anul, nu 5 zile. | mediu | L | ridicat (Selly, Bible Chat) |

### K. Alte idei din practica 2024–2026

| # | Idee | Sursa / precedent | Risc | Efort | Juriu |
|---|---|---|---|---|---|
| K1 | **Hub TikTok/Reels cu hashtag oficial**, în care aftermovie-urile sunt exportate deja cu sunetul oficial al piesei (sunetul contează la numărătoarea labelului) | Tomorrowland × TikTok 2025, hub dedicat ([Social Media Today](https://www.socialmediatoday.com/news/tiktok-announces-partnership-tomorrowland-electronic-music-festival/752258/) [V]) | scăzut | M | **foarte ridicat** (Coțofană, Selly) |
| K2 | **Program comun cu prietenii** + „ați fost amândoi la Cotoi → aftermovie comun” | Festiverse: prieteni + programul prietenilor ([App Store](https://apps.apple.com/us/app/festiverse/id6744997695) [V]); Frontstage friend finder ([Frontstage](https://www.frontstagefestivals.com/app) [V]) | mediu (doar prieteni confirmați reciproc) | M | ridicat |
| K3 | **Concursuri și jocuri în aplicație** legate de clipuri | Lollapalooza Paris: concursuri exclusive în aplicație ([App Store](https://apps.apple.com/us/app/id1629495919) [V]) | scăzut | S | mediu |
| K4 | **Recomandări de concerte după festival** — „ți-a plăcut Cotoi live? E la Sala Palatului în martie” | Shazam Concerts pe datele Bandsintown ([MacRumors](https://www.macrumors.com/2022/03/22/shazam-concert-discovery/) [V]); Spotify Live Events feed ([Spotify](https://newsroom.spotify.com/2025-10-20/live-music-venues-on-spotify/) [V]) | scăzut | S (ecran) | ridicat (Global = organizator de turnee) |
| K5 | **Card de distribuit înainte de show** („mergem la The Motans”) care devine, după show, aftermovie-ul | Spotify Reserved share cards, sept. 2026 (în `concurenta.md`) | scăzut | S | mediu |
| K6 | **Radio/streaming oficial + clipurile fanilor ca vizualizare** | Untold are radio și galerie în aplicație ([App Store](https://apps.apple.com/app/id1019269879) [V]) | scăzut | L | scăzut |
| K7 | **Comandă înainte la bar din cartonaș** (sponsor) | Lollapalooza Brasil: băuturi cumpărate din aplicație ([Canaltech](https://canaltech.com.br/apps/app-do-lollapalooza-tem-mapa-agenda-e-compra-antecipada-de-bebidas-confira/) [V]) | mediu | L | scăzut |

Neverificat [N] azi: funcții 2025–2026 ale aplicațiilor Glastonbury, Primavera Sound, Ultra, Coachella (oficială: doar lineup + favorite găsite — [App Store](https://apps.apple.com/app/id632833729) [V]); nicio aplicație mare nu a arătat în căutări recap personal *video*. Nu spunem pe scenă „nimeni nu face” fără verificare; spunem „n-am găsit”.

---

## 2. Alegeri

### Top 5 de CONSTRUIT azi (merg pe datele noastre de demo, refolosesc F/E existente)

1. **C1 + C4 · „Bis în 2 minute: filmează acum”** declanșat de label/artist din tablou → toate telefoanele din sală primesc alerta → fondul se umple cu aceeași piesă → multicam (E5). Demo live cu juriul în sală: e *momentul* prezentării. Coțofană vede clipurile pe piesă apărând în timp real.
2. **F1 + F2 · Alege piesa + link de stream/pre-add după distribuire.** Ieftin (2–3 piese locale), arată direct drumul clip → stream pe care îl vinde labelul.
3. **J3 · Contor pe piesă** (clipuri create / distribuite / click-uri spre stream), extindere F9. E metrica lui Coțofană, literal.
4. **B1 + B2 · „Ai fost 42 min la set” pe cartonaș** + cartonaș chiar fără clip propriu. Din programul hackathonului + locație simulată. Face Wrapped-ul (E2) credibil.
5. **D1 + D2 · Fan # din check-in + aftermovie pe zi.** Aproape gratis peste E3; arată că ne lipim de datele lor, nu inventăm.

### Top 5 de ARĂTAT ca ecrane mock (fără logică reală)

1. **A1 · „Ai dat stea la 9, ai fost la 6”** — cel mai amuzant cartonaș; ilustrează integrarea favorite × locație într-un singur ecran.
2. **E2 + E1 · Misiuni pe piesă și tragere la sorți pentru meet & greet** — cu precedentul Coachella Quests pe slide.
3. **J1 · „The Motans ți-a distribuit clipul”** — notificarea + tabloul artistului cu butonul „repost”; ecranul pe care îl vor ține minte artiștii din juriu.
4. **G1 · Harta de căldură a momentelor** (refolosește E7) cu „locul de aur” pentru anul viitor.
5. **J5 · Presale pentru fanii cu aftermovie** — ecranul care închide bucla de bani a festivalului.

### Top 5 doar pentru PITCH (prea mari sau prea sensibile azi, dar dau viziune)

1. **J6 · „Anul tău Global Records”** — retrospectivă anuală peste toate evenimentele labelului; răspunde la „de ce ar plăti Global și după festival”.
2. **K1 · Export cu sunetul oficial pe TikTok/Reels** — fiecare aftermovie numără la piesă; e argumentul pentru care labelul ne dă masterul.
3. **F3 · Piesa nelansată, exclusivă 7 zile pentru cei de la set** — campanie de lansare cu UGC gata pregătit.
4. **H1 · Răscumpărare la sponsor cu brățara cashless** — atribuire vizionare → cumpărare, fără să citim tranzacțiile.
5. **B4 · Căutare limitată la „unde și când ai fost”** — răspunsul pentru Google la întrebarea despre scară și potriviri false.

Plus, explicit în pitch, **ce refuzăm**: G4 (găsit prietenii prin față) și H3 (momente din tranzacții). Arătăm că am văzut ideea și am ales să n-o facem — câștigăm încredere la întrebarea despre confidențialitate.

### De ce aceste alegeri

- **Construim** ce (a) se sprijină pe ce avem deja în F/E, (b) se poate demonstra live în sală cu telefoanele juriului și (c) atinge direct metrica declarată a lui Coțofană (clipuri pe piesă). C1 e singura idee care *creează* conținut în timpul demo-ului, nu doar îl afișează.
- **Arătăm ca mock** ce depinde de date pe care nu le avem azi (favorite reale, premii reale, conturi de artist), dar se înțelege dintr-un singur ecran.
- **Lăsăm pentru pitch** ce cere parteneriate (TikTok, Apple Music, sponsori, drepturi pe master) sau mai multe evenimente — exact lucrurile pe care juriul de la Global le poate debloca.

---

## 3. Trei fraze de pitch (integrare)

1. „Aplicația Beach, Please! știe deja pe cine ai pus cu stea, când ai intrat și pe ce scenă ai stat; noi adăugăm singurul lucru care lipsea: te vedem în imagini și facem din asta un clip pe piesa artistului.”
2. „Cu un singur buton în tabloul labelului — «bis în 2 minute, filmați acum» — o mie de telefoane devin o echipă de filmare, iar Global Records vede în timp real câte clipuri primește fiecare piesă.”
3. „Nu construim încă o aplicație de festival: ne lipim de cea pe care fanii o au deja instalată, transformăm favoritele, check-in-ul și premiile în amintiri, iar amintirile în stream-uri și bilete pentru anul viitor.”

---

## 4. Idei secundare: camere la bar și colțul foto (adăugat 12 dec., Virgil)

Material filmat de aproape, cu lumină bună, exact ce ne lipsește în mulțime.

| Idee | Ce vede fanul | Verdict |
|---|---|---|
| **Camere purtate de barmani** | Clipuri cu el la bar | **Nu așa.** Filmează continuu pe toți clienții, fără acord (regula 10.2 și GDPR), iar „ce ai băut” legat de față e exact profilarea pe care o refuzăm. |
| **„Cheers Cam” la bar** | O cameră fixă deasupra barului. Fanul scanează QR-ul sau atinge brățara, are 10 secunde de „noroc!” cu prietenii, iar momentul intră în aftermovie. | **Da, secundar.** Pornește doar la cererea fanului, deci acordul e clar. Poate fi sponsorizată de brandul de băutură, care apare în cadru și în raportul de sponsori. Fără date despre ce a cumpărat. |
| **Colțul foto (Fan Cam)** | Un loc amenajat cu lumină și cameră 4K. Intri, faci 20 de secunde de show, ieși. | **Da, secundar.** Cel mai bun material pentru recunoaștere. La festival: 4–6 colțuri. La demo: colțul nostru din sală. |

Ce câștigă festivalul: material garantat pentru fiecare aftermovie, chiar și când fondul comun e subțire, plus două locuri noi de vândut sponsorilor.
