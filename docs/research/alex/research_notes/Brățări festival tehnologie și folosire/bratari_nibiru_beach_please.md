# Wristbands, access control and cashless at NIBIRU and Beach, Please! (2023–2026)

Research date: 28 November 2026. Evidence tags used on every bullet:
**[VERIFIED]** = page fetched and read by me (live page, raw HTML/JS, or a Wayback snapshot, as stated);
**[SNIPPET]** = search-result summary only, page not read;
**[INFERRED]** = my reasoning from the cited facts, not stated by any source.

Two warnings that affect everything below:

1. **Edition trap.** The live pages of both sites have already been rewritten for 2027 (Beach, Please! 7–11 July 2027; NIBIRU 24 June–5 September 2027). For 2026 I used Wayback snapshots where they exist. Each bullet says which version it comes from.
2. **Date correction to the brief.** NIBIRU's 2026 season was **16 July–30 August 2026**, not "24 June–early September 2026". "24 June–5 September" is the announced **2027** season. Beach, Please! 2026 (8–12 July) therefore ran on the NIBIRU site **before** the resort's daily programme opened. Sources in the NIBIRU section.

Three things are kept separate throughout: (a) the ACCESS wristband, (b) the CASHLESS payment medium, (c) the NIBIRU top-up CARD.

---

## 1. Beach, Please! 2023–2026: what the wristband is, how entry, payment, top-up, refund and personal linking work

### Takeaway
At Beach, Please! one wristband is both the access credential and the cashless wallet: it is scanned at the gates, topped up online or on site with a 3% fee, and issued to one named person after ID check. The organiser's own illustration (read in November 2026) shows a fabric band with a rigid tag carrying a printed CODE and PIN on the back. No official page says "RFID" or "NFC"; the chip is strongly implied (online top-ups must be "activated" on the wristband at a bar terminal) but its type is not published.

### Cited Findings

**Physical form and identifiers**
- [VERIFIED] The account site's help image for linking a wristband is an **illustration** (not a photo) of a woven fabric band threaded through a rectangular tag; the tag's "Back side of wristband" carries a printed **CODE** and a **PIN**. Caption: "Get your wristband CODE & PIN from here". The digits shown ("0123456789" and "6393") are placeholders, so the real code length is not established. Read live on 28 Nov 2026; I have no dated copy from July 2026. — [account.beach-please.ro/images/wcodepin.png](https://account.beach-please.ro/images/wcodepin.png)
- [VERIFIED] The wristband-linking interface itself existed during the 2026 cycle: the 19 Jul 2026 snapshot of the account site contains the strings "I have a wristband", "Enter wristband details", "Could not link wristband. Please try again later." and "My Wristbands". — [account snapshot 19 Jul 2026](https://web.archive.org/web/20260719054942/https://account.beach-please.ro/en/account)
- [VERIFIED] The account site's "Wristbands, top-up & transactions" page (`/account/cashless`) links a wristband with a `LinkWristband(serial, pin)` call; form fields are labelled "Code" and "PIN"; other calls are `WristbandOnlineRefund(serial)` and `getWristbandTransactions(serial)`. Data fields include `code`, `status`, `allow_topup`, `balance`, `online_topup`, `item_type` (ticket or wristband). Read from the public JavaScript bundle on 28 Nov 2026 (bundle file names change with each site build). — [cashless page bundle](https://account.beach-please.ro/_next/static/chunks/pages/account/cashless-805c2c9d8283304b.js), [account.beach-please.ro](https://account.beach-please.ro/)
- [VERIFIED] No official Beach, Please! page read for this research (rules 2024, 2025, 2026, 2027; FAQ; refund policy; privacy policy; account site strings; App Store listing) uses the words RFID, NFC, chip/cip or QR for the wristband. The only QR/barcode mentioned is on the **ticket**. — [rules (live, 2027)](https://beach-please.ro/rules), [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules)

**Is it scanned at entry?**
- [VERIFIED] 2026 rules (snapshot 6 Jul 2026), art. 3.2(e): Early Entry applies "if the ticket holder presents themselves for **wristband scanning** by 17:00". Art. 12.3: 3 entries and 2 exits per day. — [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules)
- [VERIFIED] 2025 rules (snapshot 1 Jul 2025), art. 12.3: "Organizatorul va scana brățara Participantului pentru fiecare intrare și ieșire din perimetrul Festivalului" (3 entries/day, intact wristband required). — [regulament-bp25 snapshot](https://web.archive.org/web/20250701122908/https://beach-please.ro/regulament-bp25/)
- [VERIFIED] 2027 rules (live), art. 12.3: "The Organiser will scan the Participant's wristband at each entry to and exit from the Festival perimeter." — [beach-please.ro/rules](https://beach-please.ro/rules)
- [VERIFIED] 2024 rules, art. 9.3: 3 entries, "cu condiția de a avea pe mână brățară de Festival, intactă" (scanning not mentioned in 2024 text). — [Regulament-BP-2024-m.pdf snapshot 22 Jun 2024](https://web.archive.org/web/20240622082706/https://beach-please.ro/wp-content/uploads/2024/04/Regulament-BP-2024-m.pdf)

**Is payment done with it?**
- [VERIFIED] 2026 rules, art. 14.1: purchases "will be done using a rechargeable bracelet or electronic card". Same wording in 2025 (art. 14.1: "brățări reîncărcabile sau … card electronic"; wristbands received at the entrance against valid ticket + ID; cards collected at special centres; both loadable at top-up points) and 2024 (art. 11.1). — [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules), [2025 snapshot](https://web.archive.org/web/20250701122908/https://beach-please.ro/regulament-bp25/), [2024 PDF snapshot](https://web.archive.org/web/20240622082706/https://beach-please.ro/wp-content/uploads/2024/04/Regulament-BP-2024-m.pdf)
- [SNIPPET] The account site's landing text ("About Online Check-In BP2026") says purchases "will be made exclusively through the rechargeable wristband" and recommends online top-up "to avoid queues". The page is JavaScript-rendered and I could not read this text directly. — [account.beach-please.ro](https://account.beach-please.ro/)
- [VERIFIED] InfoCons guide (8 Jul 2026) is generic consumer advice, not a system description: "plățile în incintă se realizează, de regulă, printr-un sistem cashless, prin brățară sau card electronic"; "accesul se face pe bază de bilete și brățări nominale și netransferabile, asociate unui singur purtător"; it tells readers to check "politica de rambursare a sumelor rămase pe brățară și eventualele taxe de reîncărcare" on official channels. No vendor, no regulament link. — [InfoCons 2026](https://infocons.ro/ghidul-infocons-al-participantilor-la-festivalul-beach-please-2026/)

**Top-up: channels, fee, limits**
- [VERIFIED] Fee: 3% including VAT on every top-up, online or on site; maximum top-up 3,000 RON; the fee is invoiced by **Beach Please Festival S.R.L.** (CUI 51195543, 69 Nicolae G. Caranfil St., 2nd floor, Bucharest). In 2025 and 2026 texts. — [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules), [2025 snapshot](https://web.archive.org/web/20250701122908/https://beach-please.ro/regulament-bp25/)
- [VERIFIED] The 2024 rules contain no top-up fee clause. — [2024 PDF snapshot](https://web.archive.org/web/20240622082706/https://beach-please.ro/wp-content/uploads/2024/04/Regulament-BP-2024-m.pdf)
- [VERIFIED] Online top-up is done in the Beach, Please! web account, paid by bank card through Banca Transilvania (button label "Top-up with BT"; "Plata online prin BT iPay"). Strings read from the account site on 28 Nov 2026 and from the 19 Jul 2026 snapshot. — [account.beach-please.ro](https://account.beach-please.ro/), [snapshot 19 Jul 2026](https://web.archive.org/web/20260719054942/https://account.beach-please.ro/en/account)
- [VERIFIED] **Online credit does not appear on the wristband by itself.** Account-site warnings (present in the 19 Jul 2026 snapshot and today): "IMPORTANT: After each online top-up, go to any vendor or bar and ask to activate the credit on your wristband." and "If the balance on your wristband doesn't match your online top-up, please visit any vendor or bar to have the credit activated." — [snapshot 19 Jul 2026](https://web.archive.org/web/20260719054942/https://account.beach-please.ro/en/account)
- [VERIFIED] The top-up page lists both tickets and wristbands as items that can hold a balance. Interface strings: "No toppable tickets available"; "add your ticket's barcode in the … section to Top-up Online and see your balance & transaction history"; and, for an item with status `redeemed`, "Money transferred to wristband. Add wristband to see transactions." — [account.beach-please.ro](https://account.beach-please.ro/), [cashless page bundle](https://account.beach-please.ro/_next/static/chunks/pages/account/cashless-805c2c9d8283304b.js)
- [VERIFIED] The official mobile app (iOS seller: an individual developer account, "Andrei Hagi") lists line-up, schedule, map and notifications; 2025 versions added "check-in to the 2025 event inside the app"; version 2.0.6 (9 Jul, 2026 cycle) fixed "a tab bar that blocked buttons in the 'wallet browser'". No top-up, wristband or NFC feature is described. — [App Store listing](https://apps.apple.com/us/app/-/id6517347898), [beach-please.ro/get-the-app](https://beach-please.ro/get-the-app)
- [VERIFIED] The web account and the app share one login ("If you already opened an account in the Beach, Please! App (iOS or Android), use the log-in data of the existing account"). — [account.beach-please.ro](https://account.beach-please.ro/)
- [SNIPPET] Banca Transilvania ran "BT Pay × Beach, Please!" campaigns: 900 top-up vouchers of 70 lei each for the 2024 edition and again for 2026; ticket-upgrade codes in 2025. The PDFs returned HTTP 403 to my fetches. — [BT campaign rules 2026](https://www.bancatransilvania.ro/files/app/media/Regulament-oficial/Campanie/2026/regulamentul-oficial-al-campanieiregulamentul-oficial-al-campaniei-bt-pay-beach-please-2026.pdf)

**Refund of unused balance**
- [VERIFIED] 2026 rules, art. 14.10: refund of remaining funds "until the Event's conclusion on 13.07.2026 in the Festival Area"; maximum refundable 3,000 RON. — [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules)
- [VERIFIED] Refund-policy page as archived on 12 Jun 2026 still showed **2025** dates: on-site at Top-Up Points until Mon 14 Jul 2025 06:00, booths at the main entrance 08:00–21:00 that Monday; cash refund capped at 1,500 RON for card-funded top-ups; online refund form 16–20 Jul 2025, limited to the amount topped up online for that wristband; bank transfer within 15 working days. I found no archived copy with 2026 dates. — [refund-policy snapshot 12 Jun 2026](http://web.archive.org/web/20260612085432/https://beach-please.ro/refund-policy)
- [VERIFIED] Account-site strings in the 19 Jul 2026 snapshot: "Online Refund. Heads up!", "Proceed with refund", "Online refund successfully registered.", "Your refund will be processed before August 15." — [snapshot 19 Jul 2026](https://web.archive.org/web/20260719054942/https://account.beach-please.ro/en/account)
- [VERIFIED] The live top-up page code (read 28 Nov 2026) has separate refund calls for a wristband and for a ticket and warns: "we can only refund up to the amount you added online… Anything extra in your balance can't be refunded this way". — [cashless page bundle](https://account.beach-please.ro/_next/static/chunks/pages/account/cashless-805c2c9d8283304b.js)
- [VERIFIED] 2027 terms (live): same structure; online request 13–18 Jul 2027 via "Wristbands, Top-up, Transactions" → "ASK FOR A REFUND"; payment by 15 August; the 3% fee is not refundable. — [beach-please.ro/refund-policy](https://beach-please.ro/refund-policy), [beach-please.ro/rules](https://beach-please.ro/rules)
- [VERIFIED] 2024: refund until the end of the event on 14.07.2024 (art. 11.8). — [2024 PDF snapshot](https://web.archive.org/web/20240622082706/https://beach-please.ro/wp-content/uploads/2024/04/Regulament-BP-2024-m.pdf)

**Nominal / linked to a person**
- [VERIFIED] FAQ (snapshot 12 Jun 2026): "WRISTBANDS ARE NOMINAL AND NON-TRANSFERABLE. THEY ARE PERSONALIZED, and EACH WRISTBAND IS ASSIGNED TO A SPECIFIC PERSON. ACCESS TO THE FESTIVAL CANNOT BE GRANTED WITH SOMEONE ELSE'S WRISTBAND." — [FAQ snapshot 12 Jun 2026](https://web.archive.org/web/20260612082510/https://beach-please.ro/faq)
- [VERIFIED] ProTV, 8 Jul 2026: "La fel ca biletele, brățările de acces sunt nominale și netransmisibile. Fiecare brățară este personalizată și atribuită unei singure persoane." — [stirileprotv.ro](https://stirileprotv.ro/divers/beach-please-2026-programul-pe-zile-reguli-de-access-si-tot-ce-trebuie-sa-stii-despre-festival.html)
- [VERIFIED] Chain of identity in 2026: ticket (personal, nominal, name cannot be changed, art. 3.6) → mandatory **check-in** (free online within 30 days of purchase; afterwards 50 RON online or 75 RON in person, art. 4) with name and date of birth as on the ID and a **selfie** ("In order to complete the check-in process, please take a photo of yourself") → wristband handed over against ID. — [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules), [account snapshot 19 Jul 2026](https://web.archive.org/web/20260719054942/https://account.beach-please.ro/en/account)
- [VERIFIED] The identity chain is recent. The 2024 rules (10–14 July 2024) contain no check-in procedure, no top-up fee, no online top-up and do not use the words "nominal" or "scan". The 2025 rules (9–13 July 2025) introduced mandatory registration/check-in (free until 30 June 2025, then 50 RON online / 75 RON in person), nominal tickets and the 3% top-up fee. — [2024 PDF snapshot](https://web.archive.org/web/20240622082706/https://beach-please.ro/wp-content/uploads/2024/04/Regulament-BP-2024-m.pdf), [2025 snapshot](https://web.archive.org/web/20250701122908/https://beach-please.ro/regulament-bp25/)
- [VERIFIED] Wristbands could be collected before the festival at mall stands in 2025 (Palas Iași 28–29 June 2025; also Iulius Mall and Iulius Town Timișoara). — [bzi.ro, 27 Jun 2025](https://www.bzi.ro/ridica-ti-bratara-pentru-beach-please-din-palas-in-acest-weekend-5295847)
- [VERIFIED] Lost or damaged wristband: not replaced unless the ticket purchase can be proven; otherwise a new day ticket is needed (2024, 2025, 2026 texts). — [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules)

**Year-by-year summary**

| Edition | Access wristband | Payment medium | Top-up fee | Online top-up | Evidence |
|---|---|---|---|---|---|
| 2023 | not established | not established | not established | not established | no readable source (see Gaps) |
| 2024 (10–14 Jul) | wristband given at entrance on ticket + ID; 3 entries | "brățara reîncărcabilă sau cardul electronic" | none in rules | not in rules | [VERIFIED] 2024 rules PDF |
| 2025 (9–13 Jul, refunds 14 Jul) | scanned at every entry and exit | rechargeable wristband or electronic card | 3% incl. VAT | yes (online refund form existed) | [VERIFIED] 2025 rules + refund page |
| 2026 (8–12 Jul, NIBIRU site) | "wristband scanning"; nominal; linkable to the web account (CODE + PIN form seen Nov 2026) | rechargeable wristband or electronic card | 3% incl. VAT, max 3,000 RON | yes, in web account, activation at vendor/bar | [VERIFIED] rules snapshot + account snapshot; physical form [INFERRED] from the Nov 2026 illustration |
| 2027 (7–11 Jul, announced) | scanned at each entry/exit | same | 3% incl. VAT | yes | [VERIFIED] live rules |

### Inferences
- [INFERRED] The wristband tag contains a contactless chip that **stores the balance on the chip itself** (an "offline" or chip-first cashless design). Reason: an online top-up only becomes spendable after a terminal at a vendor or bar "activates" it, i.e. writes it to the tag. A purely online, server-side wallet would not need that step.
- [INFERRED] The 2026 wristband physically looked like the organiser's illustration (fabric band, rigid tag, CODE and PIN printed on the back). The illustration was read in November 2026 and may have been drawn for 2027; the linking interface existed in July 2026.
- [INFERRED] Before a wristband is issued, an online top-up is held against the **ticket** (identified by its barcode) and is moved to the wristband when the wristband is issued or first activated; that is my reading of the "toppable tickets" and "Money transferred to wristband" strings, not something the site states.
- [INFERRED] The printed CODE is a tag/account serial and the PIN is a shared secret used only for linking the tag to a web account and for refunds. Anyone holding CODE + PIN can link the wristband and request an online refund to a bank account, so a third-party app must **never ask for the PIN**.
- [INFERRED] The "electronic card" in art. 14.1 is the same cashless medium in card form for people without a wristband (staff, guests, replacements); no page explains who gets one.
- [INFERRED] The app's "wallet browser" is probably an in-app web view of the account site's wristband/top-up page, since the app listing describes no native wallet.

### Gaps
- **Chip type and standard (NFC ISO 14443? MIFARE Ultralight/DESFire? other)**: not published anywhere I could read. How to find out: scan a kept 2026 wristband with a free NFC reader app on an Android phone (reports tag family, UID, memory); read the small print on the tag; ask the organiser or the cashless vendor.
- **Whether the access scan reads the chip or a printed code**: the rules say "scan" without the method.
- **2023 edition**: both archived 2023 rule PDFs on Wayback are captures of an anti-bot "One moment, please…" page, not the document ([example](https://web.archive.org/web/20231001120736/https://beach-please.ro/wp-content/uploads/2023/04/Regulament-BeachPlease_-2.pdf)). Nothing established for 2023.
- **2026 refund dates and how many people used online vs on-site top-up**: not found.
- **Google Play listing** of the Beach, Please! app returned truncated content; developer name there not confirmed ([link](https://play.google.com/store/apps/details?id=ro.beachplease.beachplease)).

---

## 2. Who supplies cashless, access control and ticketing at each

### Takeaway
Ticketing for both NIBIRU and Beach, Please! is "powered by Event Platform Systems" (EPS, Bucharest). The cashless infrastructure at NIBIRU in 2026 is Festipay (Budapest), named in press on 10 Aug 2026. For Beach, Please!, Festipay itself announced it as cashless provider for the first edition (2022); for 2023–2026 no source names the vendor, though the system's behaviour matches Festipay's documented model.

### Cited Findings

**Ticketing platform: Event Platform Systems (EPS)**
- [VERIFIED] Footer of beach-please.ro pages: "Ticketing powered by Event Platform Systems"; "EPS" is also among partner logos. — [beach-please.ro/faq](https://beach-please.ro/faq), [beach-please.ro/partners](https://beach-please.ro/partners)
- [VERIFIED] Footer of nibiru.net pages: "Ticketing powered by Event Platform Systems"; the July 2026 Promenade checkout also showed "Securizat de Banca Transilvania". — [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente), [promenada snapshot 11 Jul 2026](https://web.archive.org/web/20260711110833/https://nibiru.net/promenada)
- [VERIFIED] NIBIRU regulation, art. 5.28: "Vânzarea Biletelor pe Site se realizează prin intermediul Event Platform Systems S.R.L., în calitate de 'Operator de Servicii Ticketing'"; EPS also runs the 2–3 instalment payment plan under its own terms. — [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament)
- [VERIFIED] EPS's own site describes only a "Whitelabel Event Ticket Management System"; legal name EVENT PLATFORM SYSTEMS S.R.L., address Nicolae G. Caranfil 69, Et. 2, Bucharest, Sector 1. It lists no clients and does not mention access control, cashless, RFID or NFC. — [event-platform-systems.ro](https://event-platform-systems.ro)
- [VERIFIED] EPS terms and conditions: EPS is the "Operator de Servicii Ticketing" (CUI 54062665, trade-register no. J2026012420003, i.e. registered in 2026). Art. 4.7: "Accesul la evenimentul pentru care s-au achizitionat Biletele … se face in baza scanarii codului QR de pe Bilet… Codurile QR sunt unice, Biletele fiind nominale si netransmisibile"; art. 4.8: "odata scanat un cod QR, o alta persoana nu mai poate intra cu acesta"; art. 4.10: a ticket's QR code cannot be regenerated or reissued. The terms contain no clause on top-up, wristbands, cashless or check-in, and do not name Festipay. — [event-platform-systems.ro/terms.html](https://event-platform-systems.ro/terms.html)
- [VERIFIED] EPS privacy policy lists only categories of recipients ("furnizorilor de servicii de plata/bancare; furnizorilor de servicii IT; furnizorilor de servicii de marketing"); no named processors. — [event-platform-systems.ro/privacy.html](https://event-platform-systems.ro/privacy.html)
- [VERIFIED] The Beach, Please! web account (check-in, wristband linking, top-up, refunds, instalments) is a Next.js storefront on account.beach-please.ro carrying the same EPS credit; card payments go through BT iPay. — [account.beach-please.ro](https://account.beach-please.ro/)
- [VERIFIED] Beach, Please! 2027 rules, art. 3.1: official sales through beach-please.ro, Event Platform Systems and authorised partner Iabilet.ro. 2025 and 2026 rules name only the site and "partenerul său autorizat, Iabilet.ro". — [beach-please.ro/rules](https://beach-please.ro/rules), [2025 snapshot](https://web.archive.org/web/20250701122908/https://beach-please.ro/regulament-bp25/)

**Cashless at NIBIRU: Festipay**
- [VERIFIED] Zile și Nopți, 10 Aug 2026: "Cifra este confirmată de Festipay, compania care asigură infrastructura tehnologică de plăți cashless și gestionează datele operaționale aferente fluxurilor de utilizatori și tranzacțiilor din NIBIRU." The article quotes Festipay's Attila Sükösd: "Infrastructura implementată a fost construită pentru a putea susține volume mari de utilizatori și tranzacții". It reads as partner-supplied content. — [zilesinopti.ro](https://zilesinopti.ro/2026/08/10/nibiru-depaseste-pragul-1000000-vizite/)
- [VERIFIED] Revista Biz, 10 Aug 2026, same statement and the same Festipay quote (Sükösd titled Deputy CEO). — [revistabiz.ro](https://www.revistabiz.ro/statiunea-nibiru-a-strans-un-milion-de-vizitatori-in-mai-putin-de-o-luna-de-la-deschidere/)
- [VERIFIED] Festipay's own website does not list NIBIRU among references or news (checked 28 Nov 2026). — [festipay.com](https://festipay.com), [festipay.com/news](https://festipay.com/news)

**Cashless at Beach, Please!: Festipay in 2022; unconfirmed afterwards**
- [VERIFIED] Festipay news item "Beach, please! – new festival in Romania, cashless by Festipay", dated **2022-04-29** on Festipay's news index (the article page itself shows no date): "The first edition of BEACH, PLEASE! festival will take place in Costinesti Beach, Costinesti, Romania between April 29 – May 1"; "Festipay will provide cashless and card payment solutions at this festival, just like most of the other festivals in Romania as well." Access control is not mentioned. — [festipay.com article](https://festipay.com/beach-please-new-festival-in-romania-cashless-by-festipay/), [news index with dates](https://festipay.com/news)
- [VERIFIED] No Beach, Please! page names a cashless or access-control supplier. The privacy policy lists only categories of recipients ("IT or telecommunications service providers… integrated solution providers"), no named processors. — [beach-please.ro/privacy](https://beach-please.ro/privacy)
- [VERIFIED] Partner logos on the festival site include Banca Transilvania, Mastercard, EPS, Orange, eMAG, Lidl and media partners; none is a cashless-technology vendor from the candidate list. — [beach-please.ro/partners](https://beach-please.ro/partners)
- [VERIFIED] Festipay's 2025 results article names Sziget, UNTOLD and Summerwell and says Romanian events' turnover rose 5.5% to nearly EUR 23 million; it does not name Beach, Please!. — [festipay.com 2025 results](https://festipay.com/festipay-manages-huf-39-bln-of-payments-in-2025-up-15-year-on-year/)
- [VERIFIED] Festipay's app description matches the Beach, Please! flow step for step: a card is registered in the app with a **PIN**; top-up by bank card from the phone; then "activate the transfer" at a merchant, help desk, top-up point or any POS terminal. (App seller: CARDNET Kártyarendszerek és -szolgáltatások Zrt.) — [Festipay 2.0 on the App Store](https://apps.apple.com/hu/app/festipay-2-0/id1567642243?l=hu)
- [VERIFIED] Festipay describes its product as cashless payment, access control, ticketing, prepaid cards and "NFC-enabled wristbands" combining ticketing, access and payment; references listed include UNTOLD, Neversea, Summer Well, VIBE, Awake (Romania) and Sziget, VOLT, Balaton Sound (Hungary). — [festipay.com](https://festipay.com)

**Access control**
- [VERIFIED] No source names the access-control (gate scanning) supplier for either Beach, Please! or NIBIRU. NIBIRU's regulation only says tickets "pot fi verificate prin: a) scanare electronică; b) verificare vizuală; c) verificare în lista de rezervări". — [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament)

**Legal entities (useful for knowing whom to ask)**
- [VERIFIED] Beach, Please! organiser: Urban Nights S.R.L. (rules art. 1.1; 2024 rules: co-organised with Global Records SRL). Fees invoiced by Beach Please Festival S.R.L. — [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules), [2024 PDF snapshot](https://web.archive.org/web/20240622082706/https://beach-please.ro/wp-content/uploads/2024/04/Regulament-BP-2024-m.pdf)
- [VERIFIED] NIBIRU administrator and organiser of its own festivals: Live Events Operations S.R.L., Bucharest (regulation art. 1.2); the same company is the seller of the NIBIRU app. — [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament), [NIBIRU app, App Store](https://apps.apple.com/us/app/nibiru/id6787697821)

**Candidates checked and not found**
- [VERIFIED] A whole-word search of the account page and the 25 public JavaScript files it loads (including the wristband/top-up page code), read on 28 Nov 2026, finds none of: Oveit, Festipay, Cardnet, Playpass, Weezevent, Glownet, Intellitix, Tappit, Billfold, PayByFace, Entertix, LivePass. The wristband calls (`LinkWristband`, `getWristbandTransactions`, `WristbandOnlineRefund`) go to the account site's own backend, so the cashless vendor is not visible from the browser. — [account.beach-please.ro](https://account.beach-please.ro/)
- [VERIFIED] Banca Transilvania and Mastercard appear on the festival site as sponsors, and Banca Transilvania (BT iPay) as the online card processor; neither is presented as the cashless-technology supplier. — [beach-please.ro/partners](https://beach-please.ro/partners), [account.beach-please.ro](https://account.beach-please.ro/)

### Inferences
- [INFERRED] Festipay is the **most likely** cashless vendor for Beach, Please! 2026, but this is **not confirmed**. Supporting facts: Festipay did the 2022 edition; it runs NIBIRU's cashless for the same founders on the same site; the CODE + PIN linking and "activate at a terminal" behaviour match Festipay's app. Against: no 2023–2026 source says so, and the same behaviour also fits other chip-first systems (UNTOLD and Electric Castle describe a similar activation step).
- [INFERRED] The festival's web account is a layer built by or for EPS on top of the cashless vendor's system: EPS owns the user account, ticket barcode, check-in and online top-up payment; the cashless vendor owns the tags, terminals and balances. An integration for a hackathon app would therefore most plausibly go through EPS's account system, not through the wristband chip.
- [INFERRED] EPS is closely tied to the festival group: EPS and Beach Please Festival S.R.L. give the same street address and floor (Nicolae G. Caranfil 69, 2nd floor) in their respective pages.

### Gaps
- Cashless vendor for Beach, Please! 2023, 2024, 2025, 2026: not established. Where to find out: ask the organiser; read the brand on top-up terminals or on the receipt from a top-up point; look at the legal text printed on the wristband tag or electronic card.
- Access-control supplier (gates, handheld scanners) at both: not established; could be EPS's own scanning app, Festipay, or another firm.
- Whether iaBilet did any access control: no evidence; it appears only as an authorised reseller.
- Named data processors: none of the three privacy policies (Beach, Please!, NIBIRU, EPS) names any.
- Other candidate vendors: web searches pairing Beach, Please! or NIBIRU with Oveit, Playpass, Weezevent, Glownet, Intellitix, Tappit, Billfold, PayByFace, Global Payments, Salt Bank, Revolut or Pago returned nothing relevant. This is absence of search hits, not proof of absence. Event Genius, Entertix, LivePass and bilete.ro were not searched individually.
- Festipay does not list Beach, Please! (after 2022) or NIBIRU on its own site; a LinkedIn search for a Festipay post about either was not possible with my tools.

---

## 3. When Beach, Please! 2026 ran at NIBIRU: which system applied, and were they unified?

### Takeaway
On paper they were two separate regimes. Beach, Please! 2026 (8–12 July) ran under its own rules with its own rechargeable wristband and 3% top-up fee, a week before NIBIRU's daily season opened on 16 July with "bank card or NIBIRU card" payments. No source says the two were unified; a shared vendor (Festipay) is plausible but unproven.

### Cited Findings
- [VERIFIED] Beach, Please! 2026 rules as archived two days before the festival (6 Jul 2026) define payment by "rechargeable bracelet or electronic card", 3% fee, refunds until 13.07.2026. They do not mention NIBIRU or a NIBIRU card. — [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules)
- [VERIFIED] A week after the festival (19 Jul 2026) the Beach, Please! account site still showed wristband linking, online top-up and wristband refund functions. — [account snapshot 19 Jul 2026](https://web.archive.org/web/20260719054942/https://account.beach-please.ro/en/account)
- [VERIFIED] NIBIRU opened officially on 16 July 2026 ("NIBIRU își deschide oficial porțile azi, 16 iulie"), after Beach, Please!. — [cotidianul.ro, 16 Jul 2026](https://www.cotidianul.ro/nibiru-se-deschide-astazi-romania-inaugureaza-prima-statiune-de-entertainment-pe-litoral-si-cea-mai-ampla-destinatie-dedicata-divertismentului-din-europa/)
- [VERIFIED] An advertorial on 9 Jul 2026 was titled "BEACH, PLEASE! 2026 a deschis oficial NIBIRU în fața a 90.000 de oameni"; it says nothing about wristbands, payment or access technology. — [g4media.ro (advertorial)](https://www.g4media.ro/beach-please-2026-a-deschis-oficial-nibiru-in-fata-a-90-000-de-oameni-si-a-dat-startul-celei-mai-mari-editii-din-istoria-festivalului.html)
- [VERIFIED] ProTV's 8 Jul 2026 guide places the festival "în stațiunea NIBIRU" and describes only nominal tickets and wristbands. — [stirileprotv.ro](https://stirileprotv.ro/divers/beach-please-2026-programul-pe-zile-reguli-de-access-si-tot-ce-trebuie-sa-stii-despre-festival.html)
- [VERIFIED] NIBIRU's own payment policy (archived 2 Oct 2026, unchanged today) describes a different medium and different terms: a prepaid "Card Nibiru" or bank card, 5 lei deposit, no percentage fee mentioned, refund the same night until 03:00. — [politica-de-rambursare snapshot 2 Oct 2026](https://web.archive.org/web/20261002153529/https://nibiru.net/legal/politica-de-rambursare)
- [VERIFIED] For 2027 the two will overlap in time: Beach, Please! 7–11 July 2027 at "Nibiru Resort"; NIBIRU open 24 June–5 September 2027. The Beach, Please! 2027 rules still describe the festival's own rechargeable wristband with a 3% fee and do not mention NIBIRU; NIBIRU's 2027 regulation describes bank card or NIBIRU card and says a NIBIRU festival ticket also gives Promenade access. — [beach-please.ro/guide](https://beach-please.ro/guide), [beach-please.ro/rules](https://beach-please.ro/rules), [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament), [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente)

### Inferences
- [INFERRED] In July 2026 the Beach, Please! wristband system applied inside the festival perimeter, and the NIBIRU card regime started with the resort's opening on 16 July. They were separate products with separate rules (3% fee vs 5 lei deposit; multi-day balance with online refund vs same-day refund).
- [INFERRED] If both run on Festipay hardware, the same merchant terminals may have been used for both, which would make technical unification possible; no source confirms this.
- [INFERRED] Bank cards may or may not have been accepted directly at Beach, Please! 2026 bars: the festival's text says wristband "exclusively" (snippet) while NIBIRU's policy allows bank cards. Not resolved.

### Gaps
- No source states whether a Beach, Please! wristband balance could be spent at NIBIRU venues after 12 July 2026, or whether a NIBIRU card worked during the festival.
- No source states whether direct bank-card payment was accepted at Beach, Please! 2026 points of sale.
- NIBIRU's 2026-season regulation was not archived (the 2 Oct 2026 capture says "Regulamentul pentru Nibiru 2027 va fi disponibil în curând" — [snapshot](https://web.archive.org/web/20261002153417/https://nibiru.net/legal/regulament)); the detailed NIBIRU clauses below are the 2027 text.

---

## 4. NIBIRU itself: what is on the wrist, how tickets are scanned, RFID, the "NIBIRU card", Any-Day

### Takeaway
NIBIRU does not use a payment wristband. Visitors pay with their own bank card, or with a prepaid "NIBIRU card" (5 lei deposit) loaded with cash at TOP UP points; wristbands at NIBIRU are only access markers given after ticket control for Arena festivals and the Berărie. Entry is by ticket (printed or digital, shown in the web account or app and "ready to scan at the gate"). Nothing published says RFID or NFC.

### Cited Findings

**Season and operator**
- [VERIFIED] 2026 season: daily from 16 July to 30 August 2026 ("rămâne deschis timp de 46 de zile consecutive, până pe 30 august"; a banner on the same page says 31 August). — [zilesinopti.ro, 3 Jul 2026](https://zilesinopti.ro/2026/07/03/cat-costa-experienta-completa-la-nibiru/), [NIBIRU app listing](https://apps.apple.com/us/app/nibiru/id6787697821), [rhn.ro, 15 Jul 2026](https://rhn.ro/en/wp-json/wp/v2/posts/127549)
- [VERIFIED] Opening on 16 July 2026 was announced in March 2026. — [revistabiz.ro, 23 Mar 2026](https://www.revistabiz.ro/nibiru-se-deschide-pe-16-iulie-la-costinesti-si-anunta-startul-experientelor-verii-2026/)
- [VERIFIED] 2027 season: 24 June–5 September 2027, daily 17:00–03:00 per the live FAQ (the regulation's art. 3.3 gives the Promenade programme as 18–03). — [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente), [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament)

**Payment: bank card or NIBIRU card**
- [VERIFIED] FAQ question "Cum pot plăti în interiorul NIBIRU: cu brățară sau cu card bancar?" Answer: "Poți plăti direct cu cardul bancar în locațiile din NIBIRU. Dacă ai numerar, poți obține un card NIBIRU și îl poți încărca la punctele de top-up din stațiune, urmând să îl folosești pentru plăți." The answer never mentions a wristband. (Live page, 2027 version.) — [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente)
- [VERIFIED] Same statement during the 2026 season in an English-language report of 15 Jul 2026: "All payments within the venue are exclusively digital, with bank cards or a dedicated NIBIRU card accepted… which can be topped up with cash at the resort's top-up points." — [rhn.ro](https://rhn.ro/en/wp-json/wp/v2/posts/127549)
- [VERIFIED] "Politica de Returnare — Plata în cadrul Festivalului (Card Electronic)" (archived 2 Oct 2026 and live): payment "cu ajutorul unui card preîncărcat sau al unui card bancar"; the Nibiru card is loaded at points "semnalate ca TOP UP"; **5 lei deposit** on first load, returned when the card is handed back at any TOP-UP point by the end of the day; minimum load 1 leu; maximum load 3,000 RON; maximum cash refund 1,500 RON; "Cardurile deteriorate pot fi dezactivate și înlocuite cu alte carduri la punctul de Help Desk"; refund of remaining funds until 03:00. — [snapshot 2 Oct 2026](https://web.archive.org/web/20261002153529/https://nibiru.net/legal/politica-de-rambursare), [live](https://nibiru.net/legal/politica-de-rambursare)
- [VERIFIED] Regulation (2027 text), section G "Plata în cadrul zonelor NIBIRU, card electronic", art. 2.51–2.58: "politică 'fără numerar'"; payment "cu card bancar sau cu ajutorul cardului electronic NIBIRU"; cards collected at centres in NIBIRU Arena for the cash to be loaded plus "o garanție cu valoarea de 5 RON per card", to be returned on leaving; maximum load and refund **5,000 RON**; refund "exclusiv în aceeași zi" until closing, for "sumele depuse atât fizic, cât și online pe cardul electronic NIBIRU". — [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament)
- [VERIFIED] The two NIBIRU documents disagree on the maximum load: 3,000 RON (refund policy) vs 5,000 RON (2027 regulation). — [refund policy](https://nibiru.net/legal/politica-de-rambursare); contradicted by [regulation](https://nibiru.net/legal/regulament)
- [VERIFIED] Drink vouchers: the online Promenade ticket bought before midnight includes a 25 RON drinks voucher; the regulation also describes consumption vouchers of 50/100/200/500 RON valid only on the day of access, which "nu reprezintă instrumente de plată, monedă electronică" and are never refunded. How a voucher is redeemed at the bar is not described. — [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente), [regulation art. 11](https://nibiru.net/legal/regulament)
- [VERIFIED] Some attractions use their own tokens: at Hype Play "jocurile arcade și experiențele VR funcționează pe bază de tokenuri". — [zilesinopti.ro, 3 Jul 2026](https://zilesinopti.ro/2026/07/03/cat-costa-experienta-completa-la-nibiru/)

**What is on the wrist**
- [VERIFIED] Regulation art. 2.54: each participant at an event or festival in NIBIRU Arena or the Berărie "va primi o brățară după verificarea biletului de acces, corespunzătoare tipului de bilet achiziționat"; it must be worn for the whole stay and can be inspected anywhere. Art. 2.55: a damaged band is replaced only if the damaged band and the ticket are handed in; lost bands are never replaced. — [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament)
- [VERIFIED] Berărie, art. 4.9: after the security check "fiecare Participant primește o brățară prin care se atestă că intrarea și controlul au fost validate". — [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament)
- [VERIFIED] Promenade access is by ticket only; no wristband is mentioned for the Promenade (art. 3.7: "să prezinte la intrare biletul în format tipărit sau digital"). — [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament)
- [VERIFIED] FAQ: "Resolution Points" on site handle "orice problemă legată de bilet, brățară sau acces". — [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente)
- [VERIFIED] No NIBIRU page read uses the words RFID, NFC or chip. — [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament)

**Tickets, scanning, app**
- [VERIFIED] Tickets live in the nibiru.net account ("intră în contul tău de pe nibiru.net și îl regăsești în secțiunea de bilete"). Berărie tickets "pot fi verificate prin: a) scanare electronică; b) verificare vizuală; c) verificare în lista de rezervări". — [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente), [regulation art. 4.4](https://nibiru.net/legal/regulament)
- [VERIFIED] NIBIRU app (iOS id6787697821; Android `com.nibiru.nibiru`), seller LIVE EVENTS OPERATIONS SRL: buy tickets for festivals, concerts, Promenade access; tickets stored in the account, accessible "anytime, even at the gate" and "ready to scan at the gate"; mentions Any-Day Promenade passes. No wallet, card, top-up or wristband feature is described. — [App Store listing](https://apps.apple.com/us/app/nibiru/id6787697821), [nibiru.net](https://nibiru.net/)
- [VERIFIED] Press on opening day: the app "reunește programul complet al festivalurilor și spectacolelor, harta interactivă a stațiunii" and had about 9,000 downloads on launch day. — [cotidianul.ro, 16 Jul 2026](https://www.cotidianul.ro/nibiru-se-deschide-astazi-romania-inaugureaza-prima-statiune-de-entertainment-pe-litoral-si-cea-mai-ampla-destinatie-dedicata-divertismentului-din-europa/)
- [VERIFIED] Arena festival tickets bought online are nominal: personalisation (name as on ID) within 7 days and a separate check-in within 30 days, with fees of 75 RON online / 100 RON in person afterwards; tickets bought physically on the day are not nominal. Promenade and Berărie tickets are exempt. — [regulation art. 5.6–5.14](https://nibiru.net/legal/regulament)
- [VERIFIED] FAQ: whether a ticket is transferable "depinde de eveniment/festival". — [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente)

**Any-Day**
- [VERIFIED] "Any-Day" is a **ticket option**, not a physical pass: "Bilet Any-Day — Vii în ce zi vrei, fără să alegi data dinainte" (15 RON on the live 2027 page; a 10 RON "Opțiune Any Day pe zi" add-on in the 11 Jul 2026 checkout). "Biletele de Promenadă nu sunt pe nume." — [nibiru.net/promenada](https://nibiru.net/promenada), [snapshot 11 Jul 2026](https://web.archive.org/web/20260711110833/https://nibiru.net/promenada)
- [VERIFIED] Promenade pricing in August 2026: 25 RON online with drinks voucher (before midnight), 25 RON online access only (after midnight), 35 RON physical ticket at the gate. — [snapshot 11 Aug 2026](https://web.archive.org/web/20260811091739/https://nibiru.net/promenada)

**Vendor**
- [VERIFIED] Cashless infrastructure and "operational data on user flows and transactions": Festipay (see section 2). — [zilesinopti.ro, 10 Aug 2026](https://zilesinopti.ro/2026/08/10/nibiru-depaseste-pragul-1000000-vizite/)

### Inferences
- [INFERRED] The NIBIRU card is a Festipay prepaid contactless card of the kind Festipay sells as "prepaid cards"; it is anonymous (no registration step is described, it is returned for a deposit). Card technology not stated by any source.
- [INFERRED] NIBIRU wristbands are most likely plain colour-coded bands (ticket category / "entry validated" markers). Nothing in the regulation gives them a payment or scanning function; a chip cannot be excluded but nothing supports it.
- [INFERRED] Because most NIBIRU visitors pay with their own bank card and Promenade tickets are not nominal, there is **no universal per-visitor identifier on the wrist** at NIBIRU. The only thing every visitor has is a ticket with a code in an EPS account.
- [INFERRED] The "1,000,000 visits" figure confirmed by Festipay suggests Festipay data also covers visitor flows, which could mean it supplies gate counting or access control; the articles do not say how visits were counted.

### Gaps
- NIBIRU's regulation as in force during the 2026 season was not archived; whether "online" loading of the NIBIRU card existed in 2026 is unknown (it appears in the 2027 text).
- Technology and vendor branding of the NIBIRU card: look at the card itself (logo, small print) or scan it with an NFC reader app.
- Whether NIBIRU Arena festival wristbands (Galaxia, Nebula X, K-POP Days, Retrograde, Rock Days, PORC Fest) carried chips or were scanned: not stated.
- Format of the ticket code at NIBIRU gates: EPS's general terms say access is by scanning the unique QR code on the ticket ([terms art. 4.7](https://event-platform-systems.ro/terms.html)) and the NIBIRU app says tickets are "ready to scan at the gate"; I did not see a NIBIRU ticket itself. (The Beach, Please! account site calls the ticket identifier a "barcode".)
- Google Play listing of the NIBIRU app was not read ([link](https://play.google.com/store/apps/details?id=com.nibiru.nibiru)).
- A search hit on "nibirii.com — Cashless payment & Top up" ("your RFID chip is like cash") belongs to a differently spelled site and was not read; it should not be attributed to NIBIRU Costinești without checking ([link](https://nibirii.com/?p=53928)).

---

## 5. Documented problems with wristbands or cashless

### Takeaway
I found no press report, ANPC action or InfoCons complaint about wristband or cashless failures at Beach, Please! or NIBIRU. The documented ANPC fines at Beach, Please! (2025) concern food vendors. The only hard evidence of friction is in the organiser's own texts: online top-ups that do not show until "activated" at a bar, fees for late check-in, a non-refundable 3% top-up fee and strict no-replacement rules.

### Cited Findings
- [VERIFIED] Built-in friction acknowledged by the organiser: "If the balance on your wristband doesn't match your online top-up, please visit any vendor or bar to have the credit activated." — [account snapshot 19 Jul 2026](https://web.archive.org/web/20260719054942/https://account.beach-please.ro/en/account)
- [VERIFIED] Error states exist in the account site for failed linking, failed top-up and failed refund requests ("Could not link wristband…", "Top-up could not be done…", "There was an error processing your refund request…"). These are interface strings, not reports of incidents. — [account.beach-please.ro](https://account.beach-please.ro/)
- [VERIFIED] Costs that fall on fans: 3% top-up fee, not refunded; check-in fee of 50 RON online / 75 RON in person after 30 days (2026); lost wristband means buying a new day ticket unless purchase is proven; cash refund cap of 1,500 RON for card top-ups; online refund only for the amount topped up online. — [rules snapshot 6 Jul 2026](http://web.archive.org/web/20260706145458/https://beach-please.ro/rules), [refund-policy snapshot](http://web.archive.org/web/20260612085432/https://beach-please.ro/refund-policy)
- [VERIFIED] The organiser gives no guarantee on entry time: "Organizatorul nu acordă nicio garanție în legătură cu durata procesului de intrare, având în vedere numărul mare de vizitatori" (2024 rules, art. 12.1). — [2024 PDF snapshot](https://web.archive.org/web/20240622082706/https://beach-please.ro/wp-content/uploads/2024/04/Regulament-BP-2024-m.pdf)
- [SNIPPET] The account site recommends online top-up "to avoid queues" at top-up points. — [account.beach-please.ro](https://account.beach-please.ro/)
- [SNIPPET] ANPC at Beach, Please! 2025: fines to food operators after a complaint about mould in a food product; headline total 15,000 lei in one outlet, 50,000 lei for one operator in another. Not about wristbands or payments. — [stiripesurse.ro](https://www.stiripesurse.ro/anpc-a-facut-controale-in-zona-de-alimentatie-publica-a-festivalului-beach-please-si-a-dat-amenzi-de-15000-de-lei_3753684.html); differing amount in [playtech.ro](https://playtech.ro/2025/amenzi-de-15-000-de-lei-la-beach-please-descoperirea-neplacuta-facuta-de-anpc-in-farfuriile-petrecaretilor/)
- [SNIPPET] ANPC had an on-site stand for complaints at the 2025 edition. — [puterea.ro](https://www.puterea.ro/?p=506899)
- [SNIPPET] InfoCons 2025 guide listed "taxă de top-up: 3% + TVA; rambursare disponibilă până la 14 iulie". The official rules say 3% **including** VAT. — [InfoCons 2025](https://infocons.ro/participi-la-beach-please-2025-ramai-informat-cu-infocons-protectia-consumatorului/); contradicted by [2025 rules snapshot](https://web.archive.org/web/20250701122908/https://beach-please.ro/regulament-bp25/)
- [VERIFIED] NIBIRU: refunds of cancelled-event tickets could be slow ("în perioadele aglomerate procesarea poate dura mai mult"; all completed by 1 October); this concerns tickets, not cashless. — [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente)

### Inferences
- [INFERRED] The "activate at a vendor or bar" step is the most likely real-world pain point (people top up online, tap, and see no balance). It is also the best argument for a simple status channel that does not depend on the wristband.
- [INFERRED] Absence of press coverage is weak evidence of absence: much coverage of both brands in 2026 is advertorial or partner-supplied (G4Media labels its article "Advertorial"; Zile și Nopți is a media partner on the festival site).

### Gaps
- Six web searches for 2023–2026 complaints (queues at top-up, outages, refund disputes, ANPC fines on cashless, lost wristbands, activation problems, Reddit threads) for both Beach, Please! and NIBIRU returned no relevant result. This is absence of search hits, not evidence that there were no problems.
- No Reddit, TikTok or Facebook evidence was retrieved; social platforms were not searchable from my tools. A manual search of r/Romania and the festival's Facebook/TikTok comments from 8–14 July 2026 would be needed.
- No ANPC or InfoCons release about cashless/wristband practices at either venue was found for 2023–2026.
- No outage or queue data for NIBIRU's top-up points.

---

## 6. Comparison only: UNTOLD, Neversea, Electric Castle, SAGA

### Takeaway
The large Romanian festivals a jury knows all use the same pattern as Beach, Please!: one personalised wristband for access and payment, online top-up in an account/app, on-site top-up points, and a refund window. Vendor names are documented only by Festipay's own (mostly undated or older) pages; none of the 2026 festival guides names a vendor or says "NFC".

### Cited Findings

| Festival | Wristband = access + payment? | Top-up | Vendor evidence | Tag |
|---|---|---|---|---|
| UNTOLD 2026 | Yes: "Toate plățile… exclusiv prin sistemul cashless, folosind brățara de acces"; personalised, scanned at each entry | Online in the UNTOLD account after check-in, then **activated** at Online Top-Up points, Credit Points, bars or check-in points; cash/card at Credit Points; online refund min. 15 lei | Festipay lists UNTOLD as a reference and (2021) as "official payment service provider, for the 6th time"; Festipay's 2025 results name UNTOLD. Banca Transilvania is the festival's bank (160,000+ top-up transactions, 55% online, per BT) | [VERIFIED] [economedia.ro, 5 Aug 2026](https://economedia.ro/?p=364651); [VERIFIED] [festipay.com/news](https://festipay.com/news), [Festipay 2025 results](https://festipay.com/festipay-manages-huf-39-bln-of-payments-in-2025-up-15-year-on-year/); [SNIPPET] [BT release](https://www.bancatransilvania.ro/news/en/comunicate-de-presa/la-untold-2026-au-fost-peste-160000-de-tranzactii-pentru-incarcarea-bratarilor-de-festival-realizate-cu-carduri-din-90-de-tari) |
| Neversea | Yes (wristband top-up tied to the check-in account) | Online and in the Neversea app | Festipay lists Neversea as a reference; a Festipay post (about 2024) says it handled access and/or cashless at Neversea | [SNIPPET] [business-review.eu](https://business-review.eu/?p=232667); [VERIFIED] [festipay.com](https://festipay.com), [Festipay "outstanding year"](https://festipay.com/outstanding-year-for-festipay-integrated-event-payment/) |
| Electric Castle 2026 | Yes: payments "exclusiv cu brățara de acces" | Online via account on the cashless platform; credit must be activated inside the festival; on-site counters cash/card; lost band replaced and balance transferred | Festipay said (2021) it provides "access control, cashless payments and more" for EC, and listed EC among its 2024 festivals. Intellitix was the supplier in 2016. Current vendor not confirmed for 2026 | [SNIPPET] [g4media.ro EC 2026 guide](https://www.g4media.ro/de-la-cashless-la-ec-train-ghid-de-pregatire-pentru-electric-castle-2026-parteneriat.html); [VERIFIED] [Festipay on EC](https://festipay.com/back-to-life-festipays-new-cooperation-with-electric-castle/); [SNIPPET] [Intellitix 2016](https://www.live-production.tv/news/products/intellitix-joins-forces-electric-castle-festival-deploy-cashless-payment-technology) |
| SAGA (2024 data) | Yes: ticket swapped for a wristband; payment with the wristband | Top-up points, cash or card | Vendor not established | [SNIPPET] [euronews.ro SAGA 2024](https://www.euronews.ro/articole/saga-2024-tot-ce-trebuie-sa-stii-despre-festival-programul-pe-zilei-reguli-acces) |

- [VERIFIED] Festipay's site says its wristbands are "NFC-enabled" and combine ticketing, access and cashless payment; this is a vendor-level statement, not specific to any 2026 edition. — [festipay.com](https://festipay.com)
- [VERIFIED] The UNTOLD 2026 guide does not mention RFID, NFC or a chip, and names no provider. — [economedia.ro](https://economedia.ro/?p=364651)

### Inferences
- [INFERRED] The "online top-up must be activated at a terminal" step is common to UNTOLD, Electric Castle and Beach, Please!, which points to the same class of chip-first system across the Romanian market, and possibly the same vendor.

### Gaps
- Current (2026) cashless vendor for Electric Castle and SAGA, and chip type for all four: not established from sources read.
- Neversea 2026 details were not checked (snippet evidence refers to earlier editions and to Neversea Kapital).

---

## 7. What this means for reusing the wristband in a no-install QR web app

### Takeaway
Reusing the wristband chip as an input is not realistic for a browser-only app, and at NIBIRU proper most visitors have no chip at all. The identifiers that do exist and are human-usable are the printed wristband CODE (Beach, Please!) and the ticket code in the EPS account (both venues); using either needs the organiser's backend to validate it.

### Cited Findings
- [VERIFIED] The organiser's own site links a wristband by having the user **type** a CODE and a PIN printed on the back of the tag, rather than tap the band on a phone (illustration and form read 28 Nov 2026). — [wcodepin.png](https://account.beach-please.ro/images/wcodepin.png)
- [VERIFIED] Every Beach, Please! attendee has an EPS account linking ticket barcode, name, date of birth, selfie and wristband; the same login works in the official app. — [account snapshot 19 Jul 2026](https://web.archive.org/web/20260719054942/https://account.beach-please.ro/en/account)
- [VERIFIED] At NIBIRU the default payment medium is the visitor's own bank card; the NIBIRU card is for cash users and is returned for a deposit; Promenade tickets are not nominal. — [nibiru.net/intrebari-frecvente](https://nibiru.net/intrebari-frecvente), [nibiru.net/promenada](https://nibiru.net/promenada)
- [VERIFIED] Festipay "gestionează datele operaționale aferente fluxurilor de utilizatori și tranzacțiilor din NIBIRU". — [zilesinopti.ro, 10 Aug 2026](https://zilesinopti.ro/2026/08/10/nibiru-depaseste-pragul-1000000-vizite/)

### Inferences
- [INFERRED] (background technical knowledge, not sourced in this research) A web page cannot read contactless tags on iPhones at all, and on Android only Chrome can read tags formatted as NDEF; cashless payment tags are normally not NDEF and are access-protected. So "tap your wristband on your phone" would at best work for a minority of users and needs testing on a real tag.
- [INFERRED] The printed CODE alone (never the PIN) could serve as a typed or photographed pseudo-identifier for "one vote per wristband", but only the organiser/EPS/cashless vendor can confirm that a code is real and belongs to an attendee.
- [INFERRED] For the queue "traffic light", the valuable asset is not the wristband but the **transaction and gate-scan stream** the cashless vendor already holds per point of sale and per zone; that is an organiser-side data feed, not a fan-side input.
- [INFERRED] A design that works at both venues should not depend on the wristband: at NIBIRU's Promenade there is a ticket but usually no wristband and no stored-value medium.

### Gaps
- Whether EPS or Festipay expose any API or export (login/SSO, ticket validation, per-zone transaction counts) to partners: unknown; only the organisers can say.
- Whether the wristband tags are NDEF-readable: testable in two minutes with a kept wristband and an Android phone.

---

## 8. Questions only the organisers can answer

### Takeaway
Five questions decide feasibility; none can be answered from public sources.

### Cited Findings
- [VERIFIED] Public documents name EPS for ticketing at both venues and Festipay for cashless at NIBIRU, but no document names the 2026 Beach, Please! cashless vendor, the access-control supplier, or the chip type. — [beach-please.ro/rules](https://beach-please.ro/rules), [nibiru.net/legal/regulament](https://nibiru.net/legal/regulament), [zilesinopti.ro](https://zilesinopti.ro/2026/08/10/nibiru-depaseste-pragul-1000000-vizite/)

### Inferences
- [INFERRED] Questions to put to the NIBIRU / Beach, Please! jurors:
  1. **Who supplies cashless and gate scanning for Beach, Please! 2027, and is it the same Festipay system as NIBIRU?** Will the festival wristband and the NIBIRU card be one system in July 2027, when the festival runs inside the open resort?
  2. **What chip is in the Beach, Please! wristband tag and in the NIBIRU card** (standard, model), is anything on it readable by a phone, and is the balance stored on the chip or on a server?
  3. **Can a third-party web app verify an attendee through the EPS account** (login/SSO or a ticket-barcode / wristband-CODE check) without ever handling the PIN?
  4. **Can EPS or Festipay provide a live or near-live feed per zone** (gate scans in/out, transactions per bar or top-up point, terminal status) to drive a queue "traffic light"?
  5. **At NIBIRU's own festivals and on the Promenade, what does a visitor carry that is unique and scannable** (ticket QR in the app only? a chip wristband at Arena festivals?), and what share of spending goes through NIBIRU cards versus bank cards?

### Gaps
- All five remain open after this research.
