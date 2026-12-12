# Recompense pentru cine umple fondul comun

Scris pe 12 dec. 2026. Problema: aftermovie-ul unui fan e bun doar dacă **alții** au urcat poze și clipuri în care apare. Fondul comun se umple doar dacă fanii urcă, deci trebuie să merite să urci. Ideea lui Virgil: cu cât urci mai mult, cu atât câștigi mai mult (premii, merch, avantaje). Aici e schema propusă, ce a mers în altă parte, cum o ferim de abuz, ce cere legea și ce construim în seara asta.

Nu repetă `idei-integrare.md` §E (E1–E5) și §H (H1–H3), ci le transformă într-o singură schemă. Contractul (`docs/contract.md`) **nu se schimbă** de aici: §7 e doar o propunere.

Marcaj surse: [V] = pagină citită azi, [N] = neverificat (cunoștințe generale, nu se spune pe scenă ca fapt), [E] = estimarea noastră.

---

## 1. Pe scurt (recomandarea)

- **Punctele vin când ajuți pe cineva, nu când urci mult.** O încărcare validă aduce puțin (1–2 puncte, cu plafon pe oră). Grosul punctelor vine când un moment filmat de tine apare în aftermovie-ul altui fan, după ce acela a confirmat „Ești tu?” (+10). Spamul, duplicatele și clipurile de pe TikTok nu aduc nimic, pentru că nu ajută pe nimeni.
- **Nu dăm puncte pentru selfie sau pentru acord.** Acordul pentru biometrie trebuie să fie liber; dacă îl plătim cu puncte, nu mai e (§4).
- **Patru niveluri, cu insigne:** Spectator → **Cameraman de primul rând** → Regizorul mulțimii → Legenda scenei.
- **Recompense în trepte:** întâi digitale (aftermovie HD, piesa la alegere, numele tău în genericul aftermovie-ului oficial), apoi avantaje care nu costă mult (acces anticipat la bilete), apoi fizice plătite de sponsor (credit pe brățara cashless, merch), plus o **tragere la sorți** pentru meet & greet.
- **Cine plătește:** sponsorul de băuturi plătește creditul și merch-ul (în schimb are cartonașul de final și cifrele agregate), casa de discuri și festivalul dau meet & greet-ul și accesul anticipat, iar noi dăm recompensele digitale. Organizatorul legal al campaniei e festivalul sau sponsorul, nu noi.
- **Minorii:** puncte și insigne doar private, fără clasamente, fără tragere la sorți pentru 14–15 ani fără părinte, fără nimic legat de alcool.
- **Demo-ul din seara asta:** un contor de puncte, o insignă („Cameraman de primul rând”) și un card de sponsor în Wallet. Restul e pentru pitch.

---

## 2. Ce a mers în altă parte și ce nu

### Festivaluri

| Exemplu | Ce făceau | Ce a mers | Ce a scârțâit | Sursă |
|---|---|---|---|---|
| **Coachella Quests** (2024) | Ștampile digitale și XP pentru misiuni: două capitole înainte de festival (Discord, cod ascuns într-un video) și două pe teren (de ex. un QR ascuns la cortul Yuma, „Disco Shark”, cu număr limitat de ștampile pe zi). Premii: cutie de merch, acces în lounge-ul VIP, muzică nelansată; marele premiu, „Coachella Key” (2 bilete pe 2025), tras la sorți între cei care au terminat tot. | Aprox. 50.000 de misiuni făcute în două weekenduri. Organizatorul spune că jocul mută oamenii spre activări, mâncare și scene, iar datele ajută la planificarea lineup-ului și a barurilor. | Totul pe portofel NFT (OpenSea, Avalanche): frecare la înscriere, iar „fanii foarte implicați” erau împărțiți cu partenerii pe adresa de portofel. Modelul Web3 nu s-a mai repetat la fel. | [Event Marketer](https://eventmarketer.com/article/coachella-quests-gamified-scavenger-hunts) [V], [GamesBeat](https://gamesbeat.com/coachella-and-avalanche-create-web3-loyalty-game-for-coachella-quests/) [N] |
| **Beach, Please!** (2026) | Badge „FREE REWARD” pe cardurile de activare ale sponsorilor (de ex. Coca-Cola) în Discover. | Sponsorul plătește, festivalul doar afișează. E exact canalul în care intră cardul nostru de sponsor. | Mecanica nu e publică; nu leagă premiul de nimic din ce face fanul în aplicație. | `aplicatia-beach-please.md` funcțiile 12–13 [V] |
| **Tomorrowland, Lollapalooza, Untold** | Aplicațiile au lineup, program, hartă, cashless. N-am găsit misiuni sau puncte pentru conținut urcat de fani. | Untold: 55% din încărcările cashless din 2026 făcute din aplicație, deci fanii folosesc deja portofelul din aplicație. | — | `idei-integrare.md` [V], `aplicatia-beach-please.md` [V] |
| **Furnizori de aplicații de festival** (Appmiral) | Vând misiuni, insigne de colecție, „sponsored quests”, recompense pentru că ai pus un artist la favorite sau ai atins conținutul sponsorului. | E un produs standard; sponsorii sunt obișnuiți să plătească pe misiune. | Fără cifre publice de rezultat. | [Appmiral](https://appmiral.com/features/gamification) [V] |
| **Puncte pe poză urcată** (CrowdCameo de la FanMaker, pe stadioane; FestieFam; Loop) | O sumă fixă de puncte pentru fiecare imagine urcată (de ex. 50), schimbate pe merch sau bilete; unele verifică pozele cu AI. | Simplu de înțeles. | Răsplătește cantitatea, nu utilitatea: exact ce vrem să evităm (§3). | [FanMaker](https://help.fanmaker.com/en/articles/267-what-is-crowdcameo) [V], [FestieFam](https://apps.apple.com/app/id6757775838) [V], [Loop](https://loop.fans/blog/festival-ugc-attendees-content-creators) [V] |

### Serii, niveluri, puncte de fidelitate

- **Duolingo:** seria de zile e motorul retenției; „Streak Freeze” (o zi iertată) ține oamenii mai bine decât o regulă rigidă, iar un pariu pe serie a crescut retenția la 7 zile cu 14% în testul lor ([Duolingo](https://blog.duolingo.com/how-duolingo-streak-builds-habit) [V], [Duolingo Engineering](https://making.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals) [V]). Partea proastă: oamenii fac lecția cea mai scurtă doar ca să nu piardă seria ([dev.to](https://dev.to/pocket_linguist/why-duolingos-gamification-works-and-when-it-doesnt-1d4) [V]). **Pentru noi:** un festival are 3–5 zile, deci seria zilnică aduce puțin și împinge spre urcat orice. O folosim doar ca „ai urcat în fiecare zi de festival” → o insignă, fără pedeapsă dacă rupi seria, și **deloc la minori** (`minori.md` regula 5).
- **Strava:** statutul vine din segmente și „kudos”, adică din recunoașterea altora, nu din volum [N]. **Pentru noi:** „ai ajutat 7 oameni să se vadă” e kudos-ul nostru.
- **Programe de fidelitate:** ghidurile de industrie recomandă premii mici și dese plus un premiu mare ([Ticket Fairy](https://www.ticketfairy.com/blog/gamifying-the-festival-experience-interactive-challenges-to-boost-engagement) [V], din `idei-integrare.md`). Asta e forma scării din §5.

### Ce reținem

1. **Misiuni legate de un loc și o oră** (Coachella) aduc mișcare și conținut exact unde vrea organizatorul. La noi: „Ora de aur” și misiunile pe piesă (`idei-integrare.md` C2, E2).
2. **Un mare premiu tras la sorți** între cei care au atins un prag ține oamenii până la capăt fără să facă din premiu o loterie plătită.
3. **Puncte pe cantitate = spam.** Punctele trebuie legate de folosul pentru alții.
4. **Nu cerem portofele, NFT-uri sau conturi noi.** Contul și brățara există deja în Beach, Please!.
5. **Nu împărțim cu sponsorii liste de „fani implicați”.** Sponsorul primește doar cifre agregate.

---

## 3. Anti-abuz: puncte doar pentru ce folosește

Cum ar încerca cineva să adune puncte: aceeași poză de 50 de ori, rafale de cadre aproape identice, clipuri descărcate de pe TikTok sau de la ediția trecută, poze cu ecranul, conturi multiple, filmat insistent pe cineva anume.

| Regulă | Ce prinde | Cum | Efort |
|---|---|---|---|
| **Punctul mare vine doar din „ai ajutat pe cineva”** | Aproape tot. Spamul nu apare în aftermovie-ul nimănui. | +10 când un moment de-al tău intră în aftermovie-ul altui fan **și** acela confirmă „Ești tu?”. O singură dată pe pereche (fișier, fan). Nu primești nimic pentru propriul tău aftermovie. | mic: datele există (`moments[].by_me`, `media_id`) |
| **Fereastra evenimentului** | Clipuri vechi, de pe internet | Ora (`taken_at` din EXIF / QuickTime, `time_source: phone`) trebuie să fie în orele festivalului; dacă vine din `upload` (ora primirii), încărcarea e acceptată în fond, dar nu aduce puncte. Locația, dacă există, în perimetrul festivalului. Mai târziu: amprenta sonoră a setului (E5). | mic |
| **Duplicate** | Aceeași poză urcată de mai multe ori, rafale | Hash perceptual (pHash, `imagehash`) pe poze și pe 3 cadre din clip; distanță Hamming ≤ 8 față de ce ai urcat deja = duplicat, fără puncte. Același hash la alt cont = posibil furat: fără puncte la al doilea. | mic (o bibliotecă) |
| **Calitate minimă** | Poze negre, neclare, cu ecranul | Variația Laplacianului sub un prag = neclar; luminozitate medie prea mică; clip sub 2 s. Fără puncte, dar intră în fond (poate tot ajută). | mic |
| **Plafon pe oră și pe zi** | Rafale, scripturi | Maximum 20 de puncte din încărcări pe oră și 60 pe zi. Punctele „ai ajutat pe cineva” nu au plafon, pentru că nu se pot fabrica singur. | mic |
| **Un cont = un om** | Conturi multiple | Contul e cel din aplicația festivalului, legat de bilet și de brățara nominală. Premiile fizice se ridică doar pe brățară. | zero (există) |
| **Revizie înainte de premiile fizice** | Ce scapă | Primii din tragere și oricine primește credit peste un prag: o privire umană pe ce au urcat. | operațional |
| **Raportare** | Conținut furat sau jignitor | Butonul „Nu e al tău / scoate-l” (`minori.md` regula 3) anulează și punctele câștigate cu acel fișier. | mic |

**Ce nu facem**, chiar dacă ar crește punctele: nu dăm puncte pe numărul de fețe dintr-o poză (ar împinge spre filmatul oamenilor de aproape), nu spunem cui i-ai fost util și nu dăm puncte pentru „a găsi” pe cineva anume (§4).

---

## 4. Etică și confidențialitate

1. **Niciun punct pentru filmat oameni.** Punctele vin doar când un om înscris, care a cerut el aftermovie-ul, se recunoaște și confirmă. Fețele celor neînscriși sunt comparate în memorie și aruncate (`minori.md` regula 1), deci nu aduc niciun punct. Nu există misiuni de tipul „filmează-l pe X”, „găsește-o pe Y” sau „cel mai filmat fan”.
2. **Nu spunem pe cine ai ajutat.** Fanul vede „ai ajutat 4 oameni să se vadă”, nu nume, fețe sau ore. Numărul se actualizează în pachete (de ex. la 30 de minute), ca să nu poți deduce cine apare într-o anumită poză urcând-o singură și urmărind contorul. Un minor care s-a găsit într-o poză nu crește contorul cuiva înainte de a confirma el „Ești tu?”.
3. **Acordul pentru selfie nu se cumpără.** Acordul pentru date biometrice trebuie să fie liber (GDPR art. 7 și 9). Un bonus pentru selfie ar fi o presiune exact unde legea cere să nu fie. Selfie-ul nu aduce puncte; poți câștiga orice recompensă doar urcând, fără să te fi înscris pentru căutare.
4. **Minorii** (conform `minori.md`):
   - **16–17 ani:** puncte și insigne vizibile doar lor; fără clasament, fără numele în genericul public, fără serii și fără notificări „mai ai 2 puncte!”. Recompense fără alcool (credit doar pentru băuturi nealcoolice sau mâncare, marcat ca atare la sponsor). Pot intra la tragerea pentru meet & greet doar dacă regulamentul o permite pentru 16+ [de verificat de organizator].
   - **14–15 ani:** urcările lor sunt private implicit, deci rar ajută pe alții; nu primesc puncte din „ai ajutat pe cineva” decât dacă părintele le-a făcut publice. Fără tragere la sorți fără acordul părintelui. Fără clasament în orice caz.
   - Datele de vârstă vin din înscriere (`age_band`); „în caz de îndoială, tratăm ca minor”.
5. **Nimic de tip joc de noroc.** Fără cutii cu premii surpriză, roți norocoase, puncte cumpărate, puncte de schimbat pe bani sau dat altcuiva. Tragerea la sorți e una, anunțată dinainte, cu participare gratuită (§5, §6). Punctele nu expiră în timpul festivalului ca să nu creeze grabă.
6. **Clasamentul e opțional și doar pentru adulți:** pe poreclă, nu pe nume, pornit de om, și doar pe „oameni ajutați”, nu pe număr de urcări.
7. **Sponsorul nu vede oameni.** Primește doar cifre agregate (câte credite s-au dat, câte au fost folosite), cu grupuri de minimum 20, ca la tablou (`minori.md` regula 6).

---

## 5. Schema concretă

### Ce aduce puncte

| Acțiune | Puncte | Plafon | Note |
|---|---|---|---|
| Poză acceptată (în fereastra evenimentului, nu duplicat, nu neclară) | 1 | 20 puncte din încărcări pe oră, 60 pe zi | Încărcările care nu trec filtrul intră în fond, dar fără puncte |
| Clip acceptat (≥ 2 s) | 2 | același plafon | |
| **Un moment de-al tău intră în aftermovie-ul altui fan, care confirmă „Ești tu?”** | **10** | fără | O dată pe pereche (fișier, fan); nu pentru propriul aftermovie |
| Acel fan distribuie aftermovie-ul în care e momentul tău | 5 | o dată pe aftermovie | Semnalul `POST /api/clips/{id}/shared` |
| Misiune pe piesă / „Ora de aur” (clip filmat în fereastra anunțată, de ex. refrenul de la „Weekend”) | 15 | o dată pe misiune | Push din tablou, ca `/api/push` |
| Ai urcat în fiecare zi a festivalului | insignă, 0 puncte | — | Doar adulți; fără pedeapsă dacă lipsești o zi |
| Selfie, acord, înscriere | **0** | — | §4.3 |

**De ce cifrele astea [E]:** un fan obișnuit urcă 10–30 de fișiere pe festival, deci 15–40 de puncte din urcări. Fanul care filmează bine din mulțime ajută 5–20 de oameni, adică încă 50–200. Pragurile de mai jos sunt puse astfel încât nivelul 2 să fie la îndemâna oricui urcă și ajută puțin, iar nivelul 4 să ceară să fi fost util multora.

### Niveluri și insigne

| Nivel | Prag | Insignă | Ce spune cartonașul |
|---|---|---|---|
| 1 · Spectator | 0 | — | — |
| 2 · **Cameraman de primul rând** | 30 | 🎥 | „Ai ajutat 2 oameni să se vadă” |
| 3 · Regizorul mulțimii | 120 | 🎬 | „Momentele tale sunt în 9 aftermovie-uri” |
| 4 · Legenda scenei | 300 | ⭐ | „Ai ajutat 25 de oameni” |

Insigne în plus, fără puncte: „Primul la bis” (prima încărcare validă după push-ul de bis), „Ora de aur”, „Toate zilele” (doar adulți), „Veteran” (a 3-a ediție, `idei-integrare.md` D3).

### Scara de recompense

| La | Recompensă | Cine plătește | Cost [E] | Note |
|---|---|---|---|---|
| Nivel 2 | Aftermovie HD fără filigran + piesa la alegere dintre 3 (`idei-integrare.md` F1) | noi | aproape zero | Digital, instant |
| Nivel 2 | O intrare la tragerea pentru meet & greet | label / festival | zero bani | Vezi mai jos |
| Nivel 3 | **Credit de 15 lei pe brățara cashless** de la sponsor („Băutura de la [sponsor]”) | sponsor | 15 lei × câți ajung la nivel 3 | Stoc limitat, anunțat; pentru 14–17 doar produse nealcoolice |
| Nivel 3 | Numele (porecla) tău în genericul aftermovie-ului oficial | festival | zero | Opt-in, doar adulți |
| Nivel 3 | A doua intrare la tragere | — | — | |
| Nivel 4 | **Acces anticipat la bilete** pentru ediția următoare (cod de presale cu 24 h înainte) | festival | aproape zero | Cel mai ieftin avantaj cu valoare mare |
| Nivel 4 | Tricou / merch de ediție, ridicat de la stand cu brățara | sponsor / festival | 50–80 lei bucata | Stoc limitat |
| Nivel 4 | A treia intrare la tragere (maximum) | — | — | |
| Tragere, ultima zi | **Meet & greet** cu un artist din lineup (3–5 câștigători) | label | zero bani | Și o intrare gratuită fără puncte, vezi §6 |

**Exemplu de buget pentru sponsor [E]:** dacă 2.000 de fani ajung la nivelul 3, creditul costă 30.000 lei. Un credit de 15 lei e sub pragul de 600 lei, deci nu se reține impozit (§6). Sponsorul primește în schimb cartonașul de final pe fiecare aftermovie distribuit (`idei-integrare.md` J4) și cifra „X credite folosite la barul nostru”, adică o atribuire clară.

**De ce așa:** premii mici dese (HD, piesa, creditul) + un premiu mare (meet & greet), ca la Coachella. Primul pas e ieftin pentru toată lumea, iar ce costă bani e plătit de cine câștigă din conținut (sponsorul și casa de discuri).

### Cum apare în aplicație (Peach Please)

- **Home:** o bandă mică sub countdown, „🎥 42 de puncte · ai ajutat 3 oameni”, care duce în tab-ul Aftermovie.
- **Tab-ul Aftermovie (modulul lui Alex):** după fiecare încărcare, „+2” scurt; dacă nu primește puncte, motivul în cuvinte simple („Asta ai mai urcat-o”, „E filmată înainte de festival”). Un card de progres spre nivelul următor și insignele. Pe cartonașul de final, deja în contract: „3 filmate de alții” → pentru cel care a filmat devine „+10”.
- **Wallet:** cardurile de recompensă, în stilul „FREE REWARD” pe care aplicația îl are deja la activări: „Băutura de la [sponsor] · 15 lei pe brățară · Activează”. După activare, creditul apare în soldul cashless (pe festivalul real; la demo e simulat).
- **Discover:** misiunile de azi („Ora de aur la 20:40, Main Stage”) ca activări cu badge.
- **Notificări:** doar „Momentele tale au ajutat 3 oameni astăzi” o dată pe zi și push-urile de misiune din tablou. Nimic de tip „pierzi seria!”. Minorii nu primesc notificări de puncte.

---

## 6. Legea în România (pe scurt)

> Notă: nu e consultanță juridică. E un rezumat din surse publice ca să știm ce trebuie să facă organizatorul; pentru un festival real îl revede avocatul lui.

- **Cine e organizatorul.** Campania cu premii o organizează festivalul sau sponsorul, pe numele lor. Noi suntem furnizorul tehnic și împuternicit pentru date (GDPR art. 28).
- **Regulament oficial.** Campaniile promoționale cu premii se fac după OG 99/2000 privind comercializarea produselor și serviciilor; regulamentele festivalurilor și ale sponsorilor din România o citează ca temei, uneori ca „loterie publicitară” (de ex. [Orange, Neversea 2022](https://www.orange.ro/docs/festivals/neversea/Regulament-Neversea-2022.pdf) [V], [Orange, Summer Well](https://www.orange.ro/docs/festivals/summer-well/REGULAMENT_OFICIAL_CAMPANIE_PROMOTIONALA_RO+GDPR.pdf) [V]). Ce conține de obicei: organizatorul și partenerii, durata și locul, cine poate participa (vârsta minimă!), mecanica (inclusiv tabelul de puncte de mai sus), premiile cu valoarea lor, cum se face tragerea, cum se anunță și se ridică premiile, impozitul, protecția datelor, litigiile ([Fiscalitatea](https://www.fiscalitatea.ro/cum-inregistram-un-regulament-de-promotie-la-notar-3469/) [V]). Practica e ca regulamentul să fie **autentificat la notar înainte de start și disponibil gratuit oricui** (pe site și în aplicație) [N: din cunoștințe generale, de verificat în textul consolidat al OG 99/2000 pe legislatie.just.ro].
- **Participare gratuită.** Mecanica nu trebuie să ceară o plată în plus față de bilet; altfel riscă să intre sub regimul jocurilor de noroc (OUG 77/2009), care cer licență ONJN [N]. De aceea: punctele nu se cumpără, iar la tragere există și **o intrare fără puncte** (de ex. un formular în aplicație, o intrare pe om), ca premiul să nu depindă doar de cât ai urcat.
- **Impozitul pe premii.** Premiile din campanii promoționale sunt impozitate cu **10%**, reținut la sursă de organizator, aplicat la ce depășește **600 lei pe premiu** ([Fiscalitatea](https://www.fiscalitatea.ro/venituri-din-premii-iata-ce-taxe-si-impozite-trebuie-platite-18509/) [V], [Economedia](https://economedia.ro/?p=92724) [V]). Exemplu: un premiu de 1.000 lei → 10% × 400 = 40 lei impozit. Organizatorul îl declară și îl plătește la ANAF (pentru premiile în natură, cum ar fi un meet & greet cu bilete, plătește el impozitul, nu câștigătorul). O sursă spune că, dacă campania nu respectă regulile comerciale, plafonul de 600 lei poate să nu se mai aplice [N]. **Pentru schema noastră:** creditul de 15 lei și tricoul sunt sub prag; meet & greet-ul cu bilete pentru anul următor poate trece de 600 lei, deci organizatorul reține impozitul pe diferență.
- **Protecția consumatorului (ANPC).** Practicile comerciale trebuie să nu fie înșelătoare: premiile, stocurile și șansele spuse clar, „stoc limitat” cu numărul real, fără „toată lumea câștigă” dacă nu e așa [N]. Reclama spre minori are reguli în plus (fără presiune directă de cumpărare).
- **Alcoolul.** Recompensele cu alcool doar pentru 18+, verificat pe brățară la bar.
- **Date personale.** Câștigătorilor li se cer doar datele necesare premiului și impozitului; ce se publică despre câștigători (de obicei prenume + inițiala) se scrie în regulament. Lista câștigătorilor nu se dă sponsorului decât dacă el e organizatorul și plătește premiul.

---

## 7. Date și API (propunere, contractul nu se schimbă de aici)

Dacă o aprobăm, o anunțăm în jurnal și o trecem în `docs/contract.md` ca v2.2.

**În răspunsul la încărcare** (`POST /api/media` și `GET /api/media/{id}`), două câmpuri noi:

```json
{ "media_id": "m_91", "status": "indexed", "points": 2, "points_reason": "accepted" }
```

`points_reason`: `accepted` | `duplicate` | `outside_event` | `low_quality` | `hourly_cap` | `pending` (încă nu e indexat).

**Endpoint nou** `GET /api/me/rewards` (cu token):

```json
{
  "points": 42,
  "helped_people": 3,
  "level": { "id": 2, "name": "Cameraman de primul rând", "next_at": 120 },
  "badges": [ { "id": "cameraman", "name": "Cameraman de primul rând", "earned_at": "2026-12-12T18:40:00+02:00" } ],
  "rewards": [
    { "id": "r_drink", "title": "Băutura de la Sponsor A", "value": "15 lei pe brățară", "sponsor": "Sponsor A",
      "unlock_at": 120, "status": "locked | available | claimed", "stock_left": 312 }
  ],
  "draw": { "title": "Meet & greet", "entries": 1, "max_entries": 3, "draw_at": "…", "rules_url": "/regulament" },
  "leaderboard_opt_in": false
}
```

Pentru minori: `leaderboard_opt_in` lipsește, iar `draw` lipsește dacă nu sunt eligibili.

`POST /api/me/rewards/{id}/claim` → `{ "status": "claimed", "code": "…" }` (la demo, doar schimbă starea).

**Pe server (`server/`):**
- tabel `points_ledger`: `user_id`, `media_id`, `beneficiary_user_id` (doar intern, nu iese niciodată prin API), `kind` (`upload` | `helped` | `shared` | `mission`), `points`, `t`. Unicitate pe (`media_id`, `beneficiary_user_id`, `kind`).
- pe `media`: `phash`, `quality_ok`, `in_event_window`.
- punctele `helped` se scriu când fanul care primește aftermovie-ul confirmă fața (`exclude_faces` nu o conține) și jobul e `done`, pentru fiecare `moment` cu `by_me: false`.
- `DELETE /api/me` șterge și rândurile lui din registru. Punctele altora câștigate cu ajutorul lui rămân (nu conțin date despre el).

**În tablou (`/api/stats`):** `rewards: { "claimed": 120, "by_sponsor": [ { "sponsor": "Sponsor A", "claimed": 80 } ] }`, doar agregat.

---

## 8. Ce facem în seara asta și ce rămâne pentru pitch

### Construim (mic, sub 2 ore în total)

| Ce | Cine | Cum | Efort |
|---|---|---|---|
| `GET /api/me/rewards` cu puncte calculate din ce există deja: 1–2 pe fiecare `media` indexat al omului (fără filtre) + 10 pe fiecare `moment` din aftermovie-urile altora care vine din fișierul lui | Virgil | o funcție în `main.py`, fără tabel nou; niveluri și o recompensă fixă în cod | S |
| Contorul de puncte și insigna „Cameraman de primul rând” în tab-ul Aftermovie, plus „+2” după încărcare | Alex | citește `/api/me/rewards`; `MOCK` cu forma de mai sus | S |
| **Un card de sponsor în Wallet**: „Băutura de la Sponsor A · 15 lei pe brățară”, blocat până la nivelul 2 (la demo, pragul nivelului 2 coboară la 10 puncte, ca să se vadă în 2 minute), apoi „Activează” → „Activat, arată brățara la bar” | Robert | în macheta Peach Please, stilul „FREE REWARD” | S |

**Momentul din demo:** juratul urcă 3 poze cu noi în colțul foto → +3. Noi ne facem aftermovie-ul, în care apare poza lui → contorul lui sare la 13 și insigna „Cameraman de primul rând” se aprinde → în Wallet se deblochează băutura de la sponsor. Fraza: *„Nu te răsplătim pentru cât urci. Te răsplătim când filmarea ta îl face pe altcineva să se vadă.”*

### Doar în pitch

- Filtrele anti-abuz (hash perceptual, fereastra evenimentului, calitate, plafon) — le spunem, nu le arătăm.
- Tragerea la sorți pentru meet & greet și regulamentul oficial.
- Creditul real pe brățara cashless (cere integrare cu furnizorul de cashless al festivalului).
- Accesul anticipat la bilete, merch-ul, misiunile pe piesă, clasamentul opțional.
- Regulile pentru minori (le avem scrise, le spunem dacă juriul întreabă).

---

## 9. Răspunsuri gata pentru juriu

- **„Nu o să urce lumea gunoi ca să ia puncte?”** Nu ia nimic pe gunoi: punctele mari vin doar când filmarea ta apare în aftermovie-ul altcuiva și omul acela confirmă că e el. Duplicatele, clipurile vechi și cele de pe net nu aduc puncte.
- **„Nu încurajați filmatul oamenilor fără acord?”** Nu dăm puncte pe fețe. Cine nu s-a înscris nu e găsit și nu aduce nimic; nu există misiuni de tipul „găsește-l pe X”, iar tu nu afli niciodată pe cine ai ajutat.
- **„Cine plătește premiile?”** Sponsorul plătește creditul și merch-ul și primește cartonașul de final plus atribuirea vizionare → băutură. Casa de discuri dă meet & greet-ul, care o costă timp, nu bani, și primește clipuri pe piesa ei.
- **„E legal?”** E o campanie promoțională obișnuită: regulament oficial, participare gratuită, impozit de 10% peste 600 lei pe premiu, reținut de organizator. O face festivalul sau sponsorul, cum fac deja la activările „FREE REWARD”.
- **„Și minorii?”** Puncte doar private, fără clasament, fără serii, fără alcool, fără tragere pentru 14–15 fără părinte.
