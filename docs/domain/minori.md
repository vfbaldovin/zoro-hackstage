# Minorii în aplicație: cine poate folosi căutarea după față și cum

> Notă: acesta este un plan de produs bazat pe surse publice citite pe 12 dec 2026, nu consultanță juridică. Înainte de o lansare reală, un avocat de protecția datelor trebuie să revadă fluxurile, iar organizatorul trebuie să facă o evaluare de impact (DPIA).
> Ce este deja în `research_notes/Găsește te în mulțime plan final/02_legal_privacy_music.md` (temeiul Art. 9, EDPB 3/2019, AI Act, amenzi) nu se mai repetă aici.

---

## 1. Pe scurt (recomandarea)

- **18+**: căutare după față completă, după selfie + o atingere de acord explicit.
- **16–17 ani**: căutare după față permisă **singur**, dar cu un ecran de acord mai simplu și mai lung, protecții mai stricte implicit (totul privat, fără locație precisă, fără clasamente) și ștergere mai rapidă.
- **14–15 ani**: **fără căutare după față, decât dacă un părinte o aprobă din telefonul lui.** Până atunci primesc un aftermovie fără biometrie, făcut doar din ce au filmat ei. La Beach, Please! copiii sub 15 ani sunt oricum însoțiți de un părinte cu bilet, deci părintele e pe loc și poate aproba pe loc.
- **Sub 14 ani**: nu intră în festival, deci nici în aplicație.
- **Vârsta**: data nașterii declarată + verificare cu datele de pe bilet, dacă biletul le conține. Nu scanăm buletine în aplicație.
- **Minorii care apar în filmările altora**: nu sunt căutați niciodată dacă nu s-au înscris; fața lor e comparată și aruncată, iar în aftermovie-ul altcuiva fețele celor neînscriși se estompează. Există buton de raportare și ștergere.
- **Pentru hackathon**: demo doar cu adulți. Ecranul pentru sub 16 ani îl arătăm ca machetă.

---

## 2. Ce spune legea (cu articole și surse)

### 2.1 GDPR Art. 8: vârsta pentru consimțământ online

- Art. 8(1): pentru serviciile societății informaționale oferite direct unui copil, consimțământul copilului e valabil **de la 16 ani**. Sub această vârstă e nevoie de consimțământul dat sau autorizat de părinte. Statele pot coborî pragul, dar nu sub 13 ani. — [gdpr-info.eu Art. 8](https://gdpr-info.eu/art-8-gdpr/), [text RO](https://gdpr-text.com/ro/read/article-8)
- Art. 8(2): operatorul trebuie să facă „eforturi rezonabile” să verifice că acordul vine de la părinte, ținând cont de tehnologia disponibilă. — [gdpr-info.eu Art. 8](https://gdpr-info.eu/art-8-gdpr/)
- **România: pragul este 16 pentru că România NU l-a schimbat.** Am citit Legea 190/2018 pe legislatie.just.ro: **nu are niciun articol despre vârsta consimțământului** și nu pomenește minorii deloc. Deci nu cităm „art. X din Legea 190/2018” pentru vârsta de 16 ani; cităm direct GDPR Art. 8(1). — [Legea 190/2018, legislatie.just.ro](https://legislatie.just.ro/Public/DetaliiDocumentAfis/203151); confirmat și de [Bird & Bird](https://childreninthedigitalworld.twobirds.com/home/romania)
- **Legea 190/2018 art. 3(1)**: prelucrarea datelor biometrice „în scopul realizării unui proces decizional automatizat sau pentru crearea de profiluri” e permisă doar cu **consimțământul explicit** al persoanei sau pe baza unei legi exprese. Potrivirea feței noastre (sistemul decide automat „ești tu în clipul ăsta”) intră probabil aici, deci încă un motiv pentru acord explicit. — [Legea 190/2018](https://legislatie.just.ro/Public/DetaliiDocumentAfis/203151)
- **Proiect în lucru: „Legea majoratului digital”** (PL-x 356/2025): aprobată de Senat pe 6 oct 2025; prevede că sub 16 ani conturile online se fac doar cu acordul expres al părinților și obligă platformele să verifice vârsta. Nu am găsit confirmarea votului final în Camera Deputaților sau publicarea în Monitorul Oficial. — [CMS](https://cms.law/en/rou/legal-updates/romania-approves-draft-law-creating-stricter-rules-for-protecting-children-online), [Edupedu](https://www.edupedu.ro/un-proiect-de-lege-a-majoratului-online-discutat-in-parlament-impune-acordul-verificabil-al-parintilor-atunci-cand-minorii-vor-sa-acceseze-servicii-online-initi/), critica [APADOR-CH](https://apador.org/tag/cont-online-cu-buletinul/). Planul nostru (părinte pentru sub 16) e compatibil oricum.

### 2.2 Date biometrice ale minorilor (GDPR Art. 9)

- Temeiul rămâne **consimțământul explicit** (Art. 9(2)(a)) — vezi notele 02, secțiunea 2.
- **Poate un tânăr de 16–17 ani să dea singur acordul explicit pentru biometrie?** GDPR nu spune direct. Art. 8 se referă la consimțământ în general (Art. 6(1)(a)), nu separat la Art. 9. Lectura noastră: aplicația e un serviciu al societății informaționale, deci de la 16 ani acordul tânărului e valabil și pentru biometrie, **cu condiția** ca informarea să fie pe înțelesul lui (Art. 12 și considerentul 58 cer limbaj clar pentru copii) și ca riscul să fie mic (comparare locală, ștergere rapidă). Considerentul 38 spune că datele copiilor merită protecție specifică. Aceasta e o interpretare, nu o regulă scrisă.
- **Poate un părinte să dea acordul pentru un copil de 14–15 ani?** Da, Art. 8(1) permite acordul „dat sau autorizat” de părinte. Ca bună practică, cerem **și** acordul copilului (dublu acord), pentru că în dreptul civil român copilul de 14+ are deja un cuvânt de spus (vezi 2.4).
- **EDPB, Declarația 1/2025 despre verificarea vârstei** (11 feb 2025, revizuită 1 apr 2025): 10 principii (drepturi, proporționalitate, prevenirea riscurilor, minimizare, eficacitate, transparență, privacy by design, securitate, responsabilitate). Paragraful 32: când se folosesc acte de identitate sau date biometrice, trebuie evitată orice „unnecessary access to, processing, sharing and storage” a datelor. Concluzia pentru noi: **nu scanăm buletine și nu estimăm vârsta din selfie** doar ca să aflăm vârsta. — [EDPB Statement 1/2025 (PDF)](https://www.edpb.europa.eu/system/files/2025-04/edpb_statement_20250211ageassurance_v1-2_en.pdf), [versiunea RO](https://www.edpb.europa.eu/system/files/2025-07/edpb_statement_20250211ageassurance_ro.pdf)
- Copiii au mai multe potriviri greșite la recunoașterea facială: un raport NIST citat în presă arată rate mai mari de potriviri false la copii pentru majoritatea algoritmilor. — [Techdirt](https://www.techdirt.com/articles/20190803/19564942711/they-grow-up-so-fast-these-days-facial-recognition-tech-edition.shtml). Motiv practic să cerem confirmare umană („Ești tu?”) înainte să intre un cadru în aftermovie.

### 2.3 EU AI Act

- **Art. 5(1)(b)** interzice sistemele AI care exploatează vulnerabilitățile cauzate de vârstă pentru a distorsiona comportamentul. Ghidul danez tratează „copiii” ca persoane sub 18 ani. Aplicația noastră nu face asta, cu condiția să **nu folosim tehnici de „engagement” pentru minori** (streak-uri, presiune socială, notificări agresive). — [AI Act Service Desk, Art. 5](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-5), [ghid danez](https://digst.dk/media/lnphp20y/vejledning-om-forbud-mod-ai-der-udnytter-saerlige-saarbarheder.pdf), [FPF](https://fpf.org/blog/red-lines-under-the-eu-ai-act-understanding-manipulative-techniques-and-the-exploitation-of-vulnerabilities/)
- Obligațiile pentru sisteme cu risc ridicat (Anexa III) se aplică abia din 2 dec 2027 (vezi notele 02, secțiunea 4).

### 2.4 Codul civil: imagine și capacitate

- **Art. 73**: orice persoană are drept la propria imagine și poate opri reproducerea și folosirea înfățișării sau vocii sale. — [notari.pro, art. 73](https://notari.pro/noul-cod-civil-legea-287-2009/art-73-dreptul-la-propria-imagine-respectul-vietii-private-si-al-demnitatii-persoanei-umane-respectul-datorat-fiintei-umane-si-drepturilor-ei-inerente), [avocatcivil.net](https://avocatcivil.net/ncc-actualizat-comentat/art-73)
- **Art. 41** (capacitate de exercițiu restrânsă între 14 și 18 ani) și **art. 76** (prezumția de consimțământ): textul nu a fost citit în această sesiune. O sursă secundară spune că între 14 și 16 ani e nevoie și de acordul copilului, și de cel al părintelui pentru folosirea imaginii, iar de la 16 ani ajunge acordul copilului. — [e-juridic.manager.ro](https://e-juridic.manager.ro/articole/dreptul-la-imagine-ce-trebuie-sa-stii-despre-protectia-propriei-identitati-30272.html). Coincide cu pragul de 16 din GDPR, ceea ce susține planul nostru.

### 2.5 DSA Art. 28 și ghidurile din iulie 2025

- Art. 28(1) obligă **platformele online** accesibile minorilor să asigure „un nivel ridicat de confidențialitate, siguranță și securitate”. Ghidurile Comisiei din **14 iulie 2025** spun ce înseamnă asta: conturile minorilor sunt **private implicit**, minorii pot bloca orice utilizator, nu pot fi adăugați în grupuri fără acord, **conținutul postat de minori nu se poate descărca sau captura**, funcțiile de folosire excesivă (streak-uri, autoplay, notificări) sunt oprite implicit, există instrumente de raportare și de control parental. „Accesibil minorilor” se interpretează larg: dacă minorii folosesc efectiv serviciul, o interdicție în termeni nu ajunge. — [Comisia, ghiduri](https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors), [anunț](https://digital-strategy.ec.europa.eu/en/news/commission-presents-guidelines-and-age-verification-app-prototype-safer-online-space-children), [Taylor Wessing](https://www.taylorwessing.com/en/insights-and-events/insights/2025/07/rd-european-commission-guidelines-on-protection-of-minors-under-the-digital-services-act)
- Verificarea vârstei: ghidurile recomandă verificare strictă pentru conținut pentru adulți sau când legea națională impune o vârstă minimă, și estimarea vârstei în alte cazuri; metodele trebuie să fie exacte, robuste și neintruzive. — [Comisia](https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors)
- **Relevanța pentru noi**: dacă „piscina” comună de poze e vizibilă tuturor participanților, aplicația devine probabil „platformă online” (găzduire + difuzare către public). Microîntreprinderile și întreprinderile mici sunt în afara ghidurilor (și, după părerea noastră, în afara Art. 28, prin Art. 19 DSA — neverificat aici). Un festival mare care o rulează nu ar fi exceptat. Adoptăm măsurile oricum: ne costă puțin și arată bine în fața juriului.

### 2.6 Aplicația UE de verificare a vârstei

- Prototip prezentat pe 14 iulie 2025; dovedește doar „am peste 18 ani”, fără alte date. Pe 29 aprilie 2026 Comisia a cerut statelor să o lanseze până la sfârșitul lui 2026, ca aplicație separată sau în portofelul european de identitate digitală (EUDI Wallet). Țări pilot: Danemarca, Franța, Grecia, Italia, Spania. — [Comisia, 29.04.2026](https://commission.europa.eu/news-and-media/news/commission-urges-fast-rollout-age-verification-app-2026-04-29_en), [Better Internet for Kids](https://better-internet-for-kids.europa.eu/en/news/how-age-verification-blueprint-can-help-make-internet-safer-children)
- Nu am găsit dovezi că există o versiune românească disponibilă. **În pitch**: „Când aplicația UE de verificare a vârstei devine disponibilă în România, o acceptăm ca dovadă de 18+ fără să vedem buletinul.”

---

## 3. Ce fac festivalurile și alte aplicații

### 3.1 Beach, Please! 2027 (7–11 iulie 2027, Costinești; organizator Urban Nights S.R.L.) — [beach-please.ro/rules](https://beach-please.ro/rules)

- Art. 5.1: sub 14 ani nu au acces.
- Art. 5.2: sub 15 ani doar însoțiți de un părinte sau tutore, **care trebuie să aibă și el bilet**. Art. 12.12: un copil sub 15 ani găsit nesupravegheat duce la anunțarea autorităților.
- Art. 5.3: de la 15 la 18 ani pot veni singuri, cu **Declarația de consimțământ parental** semnată în original, purtată tot timpul; se predă la primirea brățării și rămâne la organizator. Art. 5.4: declarația conține un contact de urgență al părintelui. Art. 5.5: organizatorul nu verifică semnăturile.
- Art. 2.4: fiecare participant trebuie să aibă act de identitate pentru verificarea vârstei. Art. 12.11: organizatorul poate cere actul oricând.
- Art. 5.6: zone interzise sub 18 ani.
- **Brățări colorate pentru minori: regulamentul nu spune nimic.**
- **Declarația pentru minori** ([beach-please.ro/minor-declaration](https://beach-please.ro/minor-declaration), PDF bilingv, generat pe 5 nov 2026) conține: datele părintelui (nume, adresă, serie și număr CI/pașaport), calitatea (părinte/tutore/împuternicit), numele minorului, asumarea răspunderii și un acord ca Urban Nights să prelucreze „numele și vârsta minorului, serie și număr pașaport / carte de identitate” pentru bilet și participare. **Nu conține nimic despre imagine, filmare sau biometrie.** Pe aceeași foaie s-ar putea adăuga o căsuță opțională separată pentru aplicația noastră (vezi secțiunea 5).

### 3.2 Alte festivaluri din România

- **Untold**: minorii intră doar însoțiți de un părinte sau tutore; recomandare ca cei sub 7 ani să plece până la ora 19:00; unele zone (VIP) interzise sub 18. — [untold.com info](https://untold.com/info/08498e1d-9843-41e4-b848-f5b19fcacf49), [termeni Untold](https://untold.com/terms-and-conditions)
- **Neversea / Electric Castle**: nu am găsit regulile actuale pentru minori. — [Neversea T&C](https://neversea.com/terms-and-conditions)
- Formularele de declarație parentală din alte evenimente din România (pe bilete.ro) au aceeași structură: părintele își asumă răspunderea, cu trimitere la Codul civil și la falsul în declarații. — [exemplu bilete.ro](https://www.bilete.ro/media/30228/declaratie-parinte.pdf)

### 3.3 Aplicații de căutare foto după față

- **Waldo** (tabere, școli, SUA): **părintele** încarcă poza de referință a copilului și acceptă politica; copilul nu face nimic. Fețele sunt folosite pentru a trimite părinților pozele cu propriul copil. — [Waldo pentru școli](https://waldophotos.com/schools/), [TechCrunch](https://techcrunch.com/2021/11/17/waldo-brings-its-ad-free-private-photo-sharing-service-direct-to-consumers), [Fast Company](https://www.fastcompany.com/90204346/summer-camps-are-using-face-recognition-to-keep-track-of-camper-photos)
- **Sportograf** se bazează pe „interes legitim” și nu tratează fața ca biometrie (vezi notele 02). Nu am găsit reguli speciale pentru minori. Nu e un model de urmat.
- **Kwikpic, MyRun, firme de poze școlare din UE**: nu am găsit politici publice pentru minori în această sesiune.

### 3.4 Metode de verificare a acordului părintelui (modelul american COPPA)

- Regula FTC nu impune o metodă anume: operatorul alege una „reasonably designed” ca să confirme că acordul vine chiar de la părinte. Metode aprobate: formular semnat, tranzacție cu cardul, întrebări de verificare a identității, act de identitate + selfie live comparat cu poza din act (cu ștergere rapidă). **Respins**: un cod SMS trimis pe același telefon, pentru că copilul ar putea aproba singur. — [FTC, ghid VPC](https://search.ftc.gov/business-guidance/privacy-security/verifiable-parental-consent-childrens-online-privacy-rule)
- **Concluzia pentru noi**: aprobarea părintelui trebuie să se facă **pe alt dispozitiv** decât al copilului (telefonul părintelui), legată de ceva ce copilul nu poate falsifica ușor (biletul părintelui sau declarația semnată de la poartă).
- **Instagram/Snapchat** folosesc același tipar: cont de adolescent privat implicit, iar supravegherea parentală se activează prin invitație acceptată din contul părintelui. (Din cunoștințe generale, nu verificat în această sesiune.)

---

## 4. Variante de design și alegerea noastră

| Variantă | Pe scurt | Pro | Contra |
|---|---|---|---|
| **A. Căutare după față doar 18+** | Minorii primesc doar aftermovie din ce au filmat ei | Simplu, cel mai sigur juridic, ușor de explicat | Pierzi o parte mare din publicul Beach, Please!; minorii vor minți la vârstă ca să intre |
| **B. 16–17 singuri, sub 16 doar cu părinte** | Urmează exact pragul GDPR | Corect juridic, acoperă tot publicul | Ai nevoie de un flux pentru părinte |
| **C. Părintele se leagă prin bilet / QR de pe brățară** | Părintele aprobă din aplicația lui sau printr-un link pe SMS/email; vede și șterge | Verificare reală a părintelui, la Beach, Please! părintele copiilor sub 15 ani e oricum la festival cu bilet | Depinde de integrarea cu sistemul de bilete al organizatorului |
| **D. Cum aflăm vârsta** | Data nașterii declarată + verificare cu biletul; fără scanare de buletin | Minimizare (EDPB), fără date în plus | Declarația se poate falsifica; o acoperim cu verificarea de la poartă |

**Alegerea noastră: B + C + D, cu A ca regulă de rezervă.**

- 18+ și 16–17: căutare după față după acordul propriu; 16–17 au protecții suplimentare (secțiunea 5).
- 14–15: căutare după față **doar** după aprobarea părintelui din telefonul lui (C). Fără aprobare, varianta A: aftermovie fără biometrie.
- Vârsta: D. Dacă organizatorul nu ne dă data nașterii de pe bilet, aplicăm regula „în caz de îndoială, tratăm ca minor”.
- Dacă organizatorul sau avocatul lui preferă prudența maximă la primul festival: pornim cu A (18+) și activăm B+C anul următor. Arhitectura e aceeași, doar se schimbă un prag în configurare.

**Reguli care se aplică tuturor, mai ales minorilor:**

1. **Nimeni nu e căutat dacă nu s-a înscris.** Fețele celor neînscriși (inclusiv minori) sunt comparate în memorie și aruncate imediat; nu se salvează nimic.
2. **Estompare automată** a fețelor celor neînscriși în aftermovie-ul exportat (implicit pornită; adultul o poate opri doar pentru prietenii care s-au înscris și ei).
3. **Raportare și ștergere**: pe orice poză din piscină, „Sunt eu / e copilul meu, scoateți-o”. Ștergere în maximum 24 h, fără întrebări.
4. **Minori = privat implicit**: ce încarcă un minor nu apare în piscina publică decât dacă alege explicit; nu se poate descărca de alții (ghidurile DSA).
5. **Senzori pentru minori**: locația doar la nivel de „scenă” (nu GPS precis), fără hartă cu oameni, fără clasamente („cel mai energic fan”), fără streak-uri sau notificări de tip FOMO.
6. **Panoul pentru casa de discuri**: doar date agregate și anonime (de exemplu, energia publicului pe scenă și pe oră), grupuri de minimum 20 de persoane; datele minorilor nu apar separat și nu pot fi filtrate pe vârstă.
7. **Ștergere mai rapidă pentru minori**: selfie-ul și codul feței se șterg la 24 h după ce primesc clipul sau la sfârșitul zilei de festival; clipurile rămân 14 zile (adulți: 30 zile).
8. **Confirmare „Ești tu?”**: un minor vede cadrele găsite și le aprobă înainte să intre în aftermovie (și pentru că sistemele greșesc mai des la copii).

---

## 5. Fluxul pas cu pas

### 5.0 Ecranul de vârstă (toată lumea)

> **Câți ani ai?**
> Avem nevoie de data nașterii ca să-ți arătăm opțiunile potrivite. Nu îți cerem buletinul.
> [ Zi ] [ Lună ] [ An ]
> [Continuă]
>
> *Mic: Dacă data nu se potrivește cu biletul tău, te vom trata ca minor până lămurim.*

- Sub 14: „Ne pare rău, aplicația e pentru participanții la festival. Festivalul e de la 14 ani.” Nu salvăm data.
- 14–15: flux 5.2. 16–17: flux 5.1. 18+: fluxul normal (vezi notele 02, secțiunea 8).
- Salvăm doar categoria (14–15 / 16–17 / 18+), nu data completă.

### 5.1 Fluxul pentru 16–17 ani

**Ecran 1 — Ce face funcția**
> **Găsește-te în mulțime**
> Faci un selfie și te căutăm în pozele și filmările încărcate de alți participanți. Apoi îți facem un aftermovie doar cu tine.
> Ca să meargă, transformăm fața ta într-un cod numeric. Legea numește asta **date biometrice**, adică date sensibile. De asta te întrebăm separat.
> [Vreau să aflu mai mult] [Nu acum]

**Ecran 2 — Ce se întâmplă cu datele tale (pe înțeles)**
> - Selfie-ul și codul feței tale se șterg **la 24 de ore după ce primești clipul**, cel târziu la sfârșitul zilei.
> - Nu antrenăm nicio inteligență artificială cu fața ta.
> - Contul tău e **privat**. Nimeni nu îți vede pozele dacă nu le arăți tu.
> - Nu îți arătăm locația pe hartă și nu apari în niciun clasament.
> - Poți opri totul oricând din **Setări > Șterge-mi fața**.
> - Dacă nu vrei, primești oricum un aftermovie din ce ai filmat tu.
> [Am înțeles]

**Ecran 3 — Acordul**
> **Ești de acord?**
> ☐ Am cel puțin 16 ani și sunt de acord ca fața mea să fie folosită ca să mă găsiți în pozele și filmările de la festival.
> [Da, caută-mă] (activ doar după bifă) [Nu, mulțumesc]

**Ecran 4 — Selfie** → **Ecran 5 — „Te-am găsit în 12 cadre. Ești tu?”** (aprobă sau scoate fiecare cadru) → **Ecran 6 — Aftermovie** cu fețele celorlalți estompate, butoanele [Salvează] [Distribuie] și eticheta „Montaj realizat automat cu AI din imagini reale”.

### 5.2 Fluxul pentru 14–15 ani (sub 16)

**Ecran 1 — Pentru tine, fără recunoaștere facială**
> **Aftermovie-ul tău e gata să înceapă!**
> Filmează și fă poze în aplicație, iar noi le transformăm într-un aftermovie.
> Ca să te căutăm și în pozele altora, avem nevoie de **acordul unui părinte**. Așa spune legea pentru cei sub 16 ani.
> [Cere acordul unui părinte] [Continuă fără]

**Ecran 2 — Cum aprobă părintele**
> **Arată acest cod părintelui tău**
> [ QR ]  sau codul: **K7M-2QP**
> Părintele îl scanează **din telefonul lui** (cu aplicația sau din link).
> *Valabil 30 de minute. Nu îl poți aproba de pe telefonul tău.*

Variante de legare, de la cea mai sigură:
1. **Părintele e la festival** (obligatoriu pentru sub 15 ani la Beach, Please!): scanează QR-ul cu aplicația, care e legată de biletul lui.
2. **Copilul de 15 ani vine singur**: pe declarația parentală de la poartă există o căsuță separată, opțională (text mai jos), plus numărul de telefon al părintelui. Părintele primește SMS cu link și confirmă.
3. Fără 1 sau 2: rămâne la aftermovie-ul fără biometrie.

**Ecran 3 (telefonul părintelui) — Aprobare**
> **[Prenume copil] vrea să fie găsit(ă) în pozele de la Beach, Please!**
> Dacă aprobați:
> - [Prenume] face un selfie, iar noi îl/o căutăm în pozele și filmările încărcate de alți participanți.
> - Fața este transformată într-un cod numeric (date biometrice). Se șterge la 24 de ore după ce primește clipul.
> - Contul copilului rămâne privat. Fără locație pe hartă, fără clasamente.
> - Puteți vedea clipurile copilului și le puteți șterge oricând din acest ecran.
> ☐ Sunt părintele sau tutorele legal al lui [Prenume] și sunt de acord.
> [Aprob] [Nu aprob]

**Ecran 4 (telefonul copilului) — Și tu trebuie să fii de acord**
> **Părintele tău a aprobat. Vrei și tu?**
> ☐ Sunt de acord ca fața mea să fie folosită ca să mă găsiți în pozele de la festival.
> [Da, caută-mă] [Nu, mulțumesc]

Apoi aceleași ecrane ca la 16–17 (selfie → „Ești tu?” → aftermovie). Părintele primește o notificare când clipul e gata și are butonul **[Șterge tot]**.

**Text pentru căsuța opțională de pe declarația parentală a festivalului** (de propus organizatorului):
> ☐ (Opțional) Sunt de acord ca minorul să poată folosi funcția „Găsește-te în mulțime” din aplicația festivalului, care folosește recunoașterea facială (date biometrice) pentru a-l găsi în pozele participanților. Codul feței se șterge la 24 de ore după primirea clipului. Pot retrage acordul oricând la [email]. Telefon pentru confirmare: __________
> *Bifarea nu este o condiție pentru intrarea în festival.*

### 5.3 Ecran pentru oricine apare în poza altcuiva

> **Apari într-o poză și nu vrei?**
> Scrie-ne sau apasă [Scoate-mă] pe poză. O ștergem în maximum 24 de ore. Dacă e vorba de copilul tău, alege „Este copilul meu”.

---

## 6. Ce construim azi vs ce rămâne în pitch

| Construim azi (hackathon) | Arătăm doar în pitch |
|---|---|
| Ecranul de vârstă (salvăm doar categoria) | Verificarea cu datele de pe bilet |
| Flux complet 18+: acord → selfie → „Ești tu?” → aftermovie | Aplicația părintelui și legarea prin bilet/brățară |
| Ramura sub 16: ecranul „Cere acordul unui părinte” + QR (machetă, fără backend) | SMS către părinte, căsuța de pe declarația festivalului |
| Estomparea fețelor neînscrise în export | Aplicația UE de verificare a vârstei ca dovadă de 18+ |
| Comparare în memorie și aruncare pentru fețele neînscrise | Termene de ștergere automate pe categorii de vârstă |
| Setări implicite „privat” pentru minori (un flag în profil) | Panoul cu minimum 20 de persoane pe grup, minorii excluși |
| Buton „Scoate-mă” pe poză | DPIA, contract operator/împuternicit cu organizatorul |

**Demo-ul se face doar cu adulți** (membrii echipei și jurații care acceptă). Ecranul pentru sub 16 îl arătăm cu un profil de test, fără selfie real.

---

## 7. Ce spunem juriului

> „Beach, Please! are mulți spectatori minori, așa că am construit aplicația pe pragul din GDPR: de la 16 ani te înscrii singur, sub 16 doar cu aprobarea unui părinte, dată din telefonul lui. La sub 15 ani părintele e oricum la festival cu bilet. Nimeni nu e căutat dacă nu s-a înscris, fețele celorlalți sunt aruncate imediat și estompate în clip, iar pentru minori totul e privat implicit, fără locație și fără clasamente. Iar un copil fără acordul părintelui primește tot un aftermovie, doar fără recunoaștere facială.”

**Ce arătăm**: fluxul 18+ în direct; 10 secunde cu ecranul „Ai 15 ani → Cere acordul unui părinte → QR” și ecranul de aprobare de pe telefonul părintelui.

**Dacă suntem întrebați „și dacă minte la vârstă?”**: „Declarația de vârstă e doar primul pas. În producție o verificăm cu biletul, pentru că festivalul verifică oricum buletinul la poartă. Nu scanăm noi buletine, pentru că EDPB cere să nu colectăm mai multe date decât e nevoie. Iar când aplicația UE de verificare a vârstei ajunge în România, o acceptăm.”

---

## 8. Neverificat

- **Codul civil art. 41 și art. 76**: textul nu a fost citit. Pragurile 14/16 pentru imaginea minorului vin dintr-o sursă secundară ([e-juridic](https://e-juridic.manager.ro/articole/dreptul-la-imagine-ce-trebuie-sa-stii-despre-protectia-propriei-identitati-30272.html)). De verificat pe legislatie.just.ro.
- **Dacă un tânăr de 16–17 ani poate da singur acordul explicit pentru biometrie (Art. 9)**: interpretarea noastră, fără ghid EDPB sau ANSPDCP care să o confirme. Nu am găsit niciun ghid ANSPDCP despre minori.
- **Statutul „Legii majoratului digital”** (PL-x 356/2025) în decembrie 2026: neconfirmat.
- **Dacă Art. 28 DSA se aplică** unei aplicații de festival (este „platformă online”?) și excepția pentru întreprinderi mici (Art. 19 DSA): nu am citit textul.
- **AI Act Art. 9(9)** (obligația ca riscul pentru persoanele sub 18 ani să fie luat în calcul la sistemele cu risc ridicat): din memorie, nu verificat.
- **Lista completă a metodelor COPPA** (16 CFR 312.5, „email plus”, apel video, estimarea vârstei după față): nu am citit-o direct.
- **Dacă biletele Beach, Please! conțin data nașterii** și dacă minorii au brățări de altă culoare: regulamentul nu spune nimic; trebuie întrebat organizatorul.
- **Regulile pentru minori la Neversea și Electric Castle 2026**, politicile Kwikpic, MyRun și ale firmelor de poze școlare din UE: nu au fost găsite.
- **Supravegherea parentală la Instagram și Snapchat**: din cunoștințe generale.
- **Dacă aplicația UE de verificare a vârstei e disponibilă în România** la data pitch-ului.
