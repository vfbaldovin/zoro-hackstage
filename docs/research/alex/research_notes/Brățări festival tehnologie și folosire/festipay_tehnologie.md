# Festipay (Budapest) — technology and data fact sheet

Research date: 28 November 2026. Narrow, time-boxed follow-up (about 28 tool calls).

**Labels.** VERIFIED = page or file fetched and read in this session. SNIPPET = search-result summary or title only, page not read. INFERRED = my reasoning from cited facts. Web pages were read through a fetch-and-extract tool, so wording of web pages is paraphrased from its extraction; the Balaton Sound 2023 PDF was read directly and in full. Sources older than 2020 carry their year and describe the past, not today.

**Bottom line for the hackathon team.** The Festipay wristband (as documented for Sziget-group events in 2023) is a closed-loop RFID/NFC voucher issued by the festival organiser and operated by Festipay; it is not a bank card. Festipay's undated marketing page says transactions are kept in three places (chip, terminal, server). No source names the chip family. No public API, developer portal or data-export documentation was found. The only documented integration pattern is organiser-side: the organiser's own account or app (Sziget "Fesztivál Fiók", 2023) handles registration, top-up and refund against the Festipay system. A third-party web app could plug in only through the organiser and Festipay under contract. NIBIRU-specific details (form of the medium, CODE/PIN, Festipay's data-protection role) are not documented on the public pages read.

---

## 1. What is physically in a Festipay wristband or card? Who issues it? Where is the balance?

### Takeaway
The current product (documented for Sziget-group events in 2023) is a contactless RFID "payment chip" on the entry wristband, legally a closed-network cash-substitute voucher issued by the organiser and operated by Festipay Zrt.; the document states it is not a bank card. Festipay says each transaction is stored on the card, the terminal and the server; no source states the chip family (MIFARE, NTAG, DESFire or other).

### Cited Findings
- VERIFIED (PDF dated 22 June 2023, Heineken Balaton Sound 2023): the wristband carries a contactless RFID payment chip; the guide says the chip does not qualify as a bank card and is a cash-substitute payment instrument ("készpénz-helyettesítő fizetési eszköz"). — [Balaton Sound Festipay user guide 2023](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (same PDF, 2023): the issuer is the organiser, Sziget Kulturális Menedzser Iroda Zrt. The chip is described as a "specific" cash-substitute instrument usable only on festival grounds within the closed network of vendors contracted with the organiser. The title calls it a "Festipay voucher" (utalvány) and the text an "electronic voucher". — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (same PDF, 2023): Festipay Zrt. is named as the operator of the voucher system; CARDNET Zrt. is named as a further company handling data in connection with the chip. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (undated services page, read 28 Nov 2026): Festipay describes "Semi-online operation" and states: "Each transaction is stored on the cards, the terminals and the server". — [festipay.com/services](https://festipay.com/services/)
- VERIFIED (same page): Festipay offers both "Closed loop and Open Loop" cashless, and lists payment media as wristbands, RFID cards, bracelets, watches and dog tags. — [festipay.com/services](https://festipay.com/services/)
- VERIFIED (2023 PDF): one balance belongs to each chip, kept in HUF only; maximum balance HUF 360,000; the balance is internally split by top-up channel (on-site top-ups are spent first, then festival-account balance, then festival-account bank-card top-up). — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2023 PDF): for disputes the visitor accepts the organiser's database and statements as final and authoritative for the balance. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2023 PDF): a transaction can be reversed only on the terminal where it happened, and only if it was the last transaction of both the chip and the terminal. When a chip is replaced, the old balance is moved to the new chip 30 minutes later at the helpdesk. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2023 PDF): the same customer-facing reader accepts either a bank card or the payment chip to finalise a payment. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (App Store listing, read 28 Nov 2026, current version 2.5): a phone top-up by bank card must afterwards be activated by staff at any merchant, help desk, top-up point or other POS-terminal location. — [App Store, Festipay 2.0](https://apps.apple.com/hu/app/festipay-2-0/id1567642243?l=hu)
- VERIFIED (undated homepage, read 28 Nov 2026): Festipay says that in 2017 it was among the first to deploy NFC-enabled wristbands combining ticketing, access and cashless payment. — [festipay.com](https://festipay.com/)
- VERIFIED (2018 source, 28 Feb 2018): from summer 2018 Sziget-group festivals dropped the separate FestiPay card; the chip on the wristband took over the payment function; contactless bank card ("PayPass") payment stayed. — [Privátbankár, 2018](https://privatbankar.hu/cikkek/vasarlo/mesz-a-szigetre-a-balaton-soundra-komoly-valtozas-jon-a-fesztivaloknal-316639.html)
- SNIPPET (historical only; 444.hu dated 20 July 2016 by its URL; the Finextra item's year was not confirmed, c. 2015–2016): article titles refer to a "Festipay Prepaid MasterCard" card and a limited-edition Mastercard prepaid card at Sziget. — [444.hu, 2016](https://444.hu/2016/07/20/van-nalad-penz-hitelkartya-es-jo-az-neked-nem-lenne-jobb-inkabb-egy-festipay-prepaid-mastercard-kartya); [Finextra, c. 2015–2016](https://www.finextra.com/pressarticle/65360/festipay-launches-limited-edition-mastercard-prepaid-card-at-the-sziget-festival)
- VERIFIED (NIBIRU refund policy, © 2026, read 28 Nov 2026): the policy speaks of a preloaded "Nibiru card" ("cardul Nibiru") topped up at TOP UP points; a 5 lei guarantee is kept on the first top-up and returned when the card is handed back; bank cards are also accepted; maximum total top-up 3,000 RON; maximum cash refund 1,500 RON. The page does not name Festipay. — [nibiru.net refund policy](https://nibiru.net/legal/politica-de-rambursare)
- VERIFIED (NIBIRU FAQ, read 28 Nov 2026; only question headings rendered): one FAQ heading asks whether payment inside NIBIRU is by wristband ("brățară") or bank card. So the two NIBIRU pages use different words for the medium. — [nibiru.net FAQ](https://nibiru.net/intrebari-frecvente)

### Inferences
- INFERRED: the Mastercard-prepaid era (about 2015–2017) ended for Sziget-group events in 2018; the 2023 document explicitly rules out bank-card status. The current wristband is therefore not an EMV prepaid product in another form. Whether any Festipay client still uses a bank-issued prepaid card in 2026 is not documented.
- INFERRED: the balance lives both on the chip and on the server. Evidence: Festipay's own statement that transactions are stored on cards, terminals and server; "semi-online" operation; terminal activation of app top-ups (the server-side top-up has to be written to the chip); reversal rule tied to the chip's last transaction; the organiser's database being authoritative; the 30-minute wait before a replaced chip's balance is moved (time for terminals to report in).
- INFERRED: "activate the top-up at a terminal" means an online top-up is first only a server record and becomes spendable once a terminal writes it to the chip. This is consistent with offline-capable purchases.
- INFERRED: the medium is a 13.56 MHz contactless (NFC-class) chip, because Festipay calls the wristbands NFC-enabled and the same reader takes contactless bank cards. This says nothing about the chip family.
- INFERRED: the organiser-as-issuer, closed-network wording matches a limited-network instrument rather than bank-issued e-money; no source read mentions an e-money licence for Festipay or CARDNET.
- INFERRED: the form of the NIBIRU medium is unclear from public pages (refund policy says "card", FAQ heading says "wristband"). The returnable 5 lei guarantee suggests a reusable medium that is handed back, but this does not settle whether it is a card, a tag on a wristband, or both.

### Gaps
- Chip family and standard: not stated in any source read (festipay.com home and services pages, festipay.hu, the 2023 guide, the App Store listing, Hungarian and English press). Searched "Festipay MIFARE", "Festipay karszalag chip", "NFC", "RFID"; only "RFID" and "NFC-enabled" appear. Do not assume a family.
- How the team can find out legitimately: read the print on a wristband tag or card they own; scan their own kept wristband with a generic NFC information app, which reports the tag type read-only; ask the organiser or Festipay (sales@festipay.com, info@festipay.hu).
- Issuer of the 2015–2017 Mastercard prepaid cards (a bank or an e-money institution): not verified; the Finextra pages returned HTTP 403.
- Issuer and legal nature of the NIBIRU card in 2026: not stated on the NIBIRU pages read; the FAQ answers at nibiru.net/intrebari-frecvente did not render (questions only).
- Whether NIBIRU's medium is the same product as the Sziget-group wristband chip: not documented.

---

## 2. What do the CODE and PIN do? Is there a public balance page?

### Takeaway
Sources describe a card number plus a four-character PIN used to register the chip to an account (festival account or Festipay app), which unlocks balance and transaction history, blocking of a lost chip, replacement and refund; the PIN is not used for purchases. No public "type your card number to see the balance" web page was found; balance checks are at terminals, top-up points, self-service machines (type not specified), or inside a logged-in account.

### Cited Findings
- VERIFIED (App Store listing, read 28 Nov 2026): the user receives a PIN on the receipt when first loading the card; that PIN is required to register the card in the app; the card number can be typed in manually; several cards can be registered. — [App Store, Festipay 2.0](https://apps.apple.com/hu/app/festipay-2-0/id1567642243?l=hu)
- VERIFIED (same listing): the app shows balance and transaction history per festival, claims real-time purchase tracking, lets the user disable a lost card and move the funds to a new card at a top-up point. — [App Store, Festipay 2.0](https://apps.apple.com/hu/app/festipay-2-0/id1567642243?l=hu)
- VERIFIED (2023 PDF): at Balaton Sound 2023, registration was done in the organiser's festival account with a PIN that is either the last four characters of the visitor's ticket voucher number (printed under the QR code) or four characters handed over at on-site ticket purchase. — [Balaton Sound guide 2023](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2023 PDF): the chip works without registration; only a registered user can block a lost chip; without registration anyone who finds the chip can spend the balance; without the PIN no replacement is possible. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2023 PDF): a purchase is completed by touching the wristband to the reader after the amount is displayed; no PIN entry is described. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2023 PDF): the balance can be queried at accepting merchants, top-up points and self-service machines ("automaták", type not specified), and in the festival account after registration. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2023 PDF): refunds follow the top-up channel. On-site top-ups are redeemed in cash at top-up points before the chip expiry (ID may be checked above HUF 20,000). Festival-account top-ups are refunded automatically to the bank card after the festival, minus a HUF 600 fee. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2019 source, Sziget 2019): the wristband PIN was printed on a receipt given at the entrance or was the last four characters of the ticket ID; app top-ups were confirmed with a separate mPIN created when the bank card was added. — [festipay.hu, 2019](https://festipay.hu/integrated-event-management-payment-wristband-by-festipay/)
- SNIPPET (older "Festipay" app listing): the app let users view the transaction list, change the PIN, and block or delete a card. — [App Store, Festipay (old app)](https://apps.apple.com/hu/app/festipay/id994092720?l=hu)
- VERIFIED (App Store listing, read 28 Nov 2026): Festipay 2.0 has an average rating of 1.0 from 2 ratings. — [App Store, Festipay 2.0](https://apps.apple.com/hu/app/festipay-2-0/id1567642243?l=hu)

### Inferences
- INFERRED: card number plus PIN is a proof-of-possession pair that binds an otherwise anonymous medium to an online account. Since a registered account shows balance and transaction history, the server holds a per-card ledger that is updated as terminals report in.
- INFERRED: because the PIN at Sziget-group events is derived from the ticket voucher number, the wristband is already linked server-side to the ticket (and so to the ticket buyer's e-mail) even before the holder registers.

### Gaps
- A "CODE" printed on the back of the tag: no source read describes a printed CODE and PIN on the medium. The sources describe a card number, and a PIN delivered on a receipt or derived from the ticket voucher. How the NIBIRU card is labelled is not documented on the public pages read.
- Public balance-lookup page: none found. Searched Hungarian terms for balance query, card number and PIN; results were only the app listings. This does not prove none exists for a specific event.
- Whether the Festipay 2.0 app is used at NIBIRU and other Romanian events in 2026: not confirmed.
- Google Play listing: HTTP 404 at a guessed package ID; the real listing was not located, so its data-safety section was not read.

---

## 3. Terminals and network

### Takeaway
Festipay deploys Android-based terminals (all food vendors at Sziget 2025), with a seller-side POS unit and a customer-facing reader with display; closed-loop chip payments are described as "semi-online" and independent of network state, while bank-card payments are online and go through Festipay's own payment switch. Hardware models, the terminal software and sync intervals are not published (that the terminal app is Festipay's own is INFERRED, not stated).

### Cited Findings
- VERIFIED (undated services page): semi-online operation is claimed to give full uptime regardless of network state; a transaction is claimed to take 2 seconds; devices are event-exclusive and the setup is customisable. — [festipay.com/services](https://festipay.com/services/)
- VERIFIED (about August 2025, undated page based on a Portfolio interview with Attila Solti): at Sziget 2025 Festipay prepared over 1,000 terminals and about 300 staff; all food vendors ran on new Android-based terminals. — [festipay.com news, 2025](https://festipay.com/new-festipay-developments-on-the-latest-festivals/)
- VERIFIED (same page, 2025): the transaction service was fully migrated to Festipay's own switching solution, presented as ensuring stable bank acceptance; a bank-card transaction is described as an online process; terminals can show one of more than 100 rejection codes. — [festipay.com news, 2025](https://festipay.com/new-festipay-developments-on-the-latest-festivals/)
- VERIFIED (5 Aug 2025): Daily News Hungary, citing Portfolio, repeats the 1,000+ terminals and the in-house switch, notes real-time sales data for organisers, and says not all transactions process instantly. — [Daily News Hungary, 2025](https://dailynewshungary.com/?p=666686)
- VERIFIED (2023 PDF): the terminal has two parts: a customer-visible reader with display fixed on a stand, and a POS terminal on the seller's side. The seller enters the amount; the reader shows it; the visitor taps; the reader then shows the new balance. Tipping options appear on a customer-side monitor. — [Balaton Sound guide 2023](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (undated services page): a "front end sale solution" offers touch-screen order entry, a client-side display for promotion, and instant stock reports; the system automatically handles data provision to NTAK (the Hungarian tourism data service). — [festipay.com/services](https://festipay.com/services/)
- VERIFIED (2023 PDF): the chip balance can also be queried at self-service machines ("automaták"); the guide does not say what kind of machine or whether they take payments. — [Balaton Sound guide 2023](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)

### Inferences
- INFERRED: when the network drops, chip payments continue against the on-chip balance and are queued on the terminal for later upload; bank-card payments and app-top-up activation depend on connectivity. Server-side balances and any real-time report are therefore near-real-time, not guaranteed live.
- INFERRED: the 30-minute wait before a lost chip's balance is transferred (2023) indicates the operator's working assumption for how long terminals may take to report in.

### Gaps
- Terminal hardware makes and models, Android version, reader type: not stated anywhere read.
- Sync frequency, offline limits, blacklist distribution to terminals: not documented.
- The private network for online card payments (Portfolio 2022, from earlier research) was not re-researched; no additional network details (Wi-Fi, 4G/5G) were found.

---

## 4. Organiser-side data, access control, visitor flows

### Takeaway
Festipay markets real-time reporting, per-product consumption data from Android terminals, instant stock reports, and an access-management module giving the real-time number of attendees on site; it ran access control together with payments at major Hungarian and Romanian festivals in 2025 (events unnamed). Visitor-flow forecasting and heatmaps exist only as a grant-funded project, "FestipAI", due by 31 August 2027.

### Cited Findings
- VERIFIED (undated services page): access management promises real-time insight into the exact number of attendees on site, streamlined entry flow to specific areas, elimination of ticket fraud, and staff management. — [festipay.com/services](https://festipay.com/services/)
- VERIFIED (same page): the ticketing module covers ticket and product management, online and physical sales, accreditation, wristband inventory management and reporting. — [festipay.com/services](https://festipay.com/services/)
- VERIFIED (undated homepage): the service list includes ticketing, access control, cashless payments, merchant solutions, accreditation, staff management, crowd management, brand activation and real-time reporting, without detail. — [festipay.com](https://festipay.com/)
- VERIFIED (about August 2025): the new Android terminals provide product consumption data used by organisers and vendors; the wristband is described as carrying access, coupons and payment, and as letting visitors identify themselves and move between zones. — [festipay.com news, 2025](https://festipay.com/new-festipay-developments-on-the-latest-festivals/)
- VERIFIED (undated, covers 2025; syndicated copy dated 30 Jan 2026 per SNIPPET): Festipay ran access control and cashless payments simultaneously at major Hungarian and Romanian festivals in summer 2025 and was named official partner for access control and digital payment for several event series. Events are not named. — [festipay.com, 2025 results](https://festipay.com/festipay-manages-huf-39-bln-of-payments-in-2025-up-15-year-on-year/)
- VERIFIED (same article): at Sziget 2025 Festipay introduced time-based discounts and a digital meal-coupon system for staff and artists. — [festipay.com, 2025 results](https://festipay.com/festipay-manages-huf-39-bln-of-payments-in-2025-up-15-year-on-year/)
- VERIFIED (undated page, assets dated February 2026): FestiPay Zrt. won HUF 139,407,032 (53% support rate) under project DIMOP_PLUSZ-1.1.2/B-24-2025-00001 to build "FestipAI", an AI decision-support system; planned end 31 August 2027. It is to process events' operational and business data in real time, forecast visitor and commercial processes, offer real-time traffic tracking and heatmap-based site and resource planning, and give organisers and merchants a natural-language interface. — [festipay.hu grant page](https://festipay.hu/sikeres-palyazat-mesterseges-intelligencia-alapu-dontestamogatas-a-fesztivalszervezesben-es-vendeglatasban/)
- VERIFIED (2023 PDF): the same wristband gives entry and carries the payment chip at Sziget-group events. — [Balaton Sound guide 2023](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)

### Inferences
- INFERRED: where Festipay runs both gates and payments, it holds time-stamped, location-stamped tap events (gate, zone, vendor terminal) per wristband. That is the raw material for visitor-flow analysis, and is consistent with the August 2026 Romanian press statement (from earlier research) that Festipay manages operational data on user flows and transactions at NIBIRU.
- INFERRED: flow analytics as a packaged product is not yet on the market; FestipAI is a development project, so any 2026 "flow" reporting is likely operational counts and sales reports rather than heatmaps or forecasts.

### Gaps
- No named dashboard or product ("Festipay Insights" or similar) and no screenshots or feature list of the organiser back office were found.
- Per-vendor, per-terminal, per-product report granularity: implied by "product consumption data" and "instant stock reports", not documented in detail.
- Which specific events use Festipay access control and ticket validation: not named in the sources read. NIBIRU 2026 gate module: not confirmed here.
- No public statement by Festipay about analysing crowd movement at a live event beyond the FestipAI project description.

---

## 5. Integrations: API, festival apps, banks, sponsors, exports

### Takeaway
No public API, SDK, developer portal, webhook or data-export documentation was found. Documented integrations are all bilateral and organiser- or bank-side: top-up, registration and refund inside the organiser's own festival account (Sziget group, 2023), OTP as card acquirer and SimplePay as processor in Hungary, Festipay's own payment switch (2025), and automatic NTAK reporting.

### Cited Findings
- VERIFIED (2023 PDF): at Balaton Sound 2023 the chip was registered, pre-loaded (even before the wristband was collected, using the ticket voucher), checked and refunded through the organiser's "Fesztivál Fiók" on the festival website, not through a Festipay-branded page. — [Balaton Sound guide 2023](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2023 PDF): if an automatic refund to a blocked bank card fails, OTP Bank's card complaints department performs the refund. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (policy effective 1 March 2019): Festipay's privacy terms name OTP Mobil Ltd. (SimplePay) as a data processor receiving name, e-mail and card data. — [festipay.com terms of data management, 2019](https://festipay.com/terms-of-data-management)
- VERIFIED (about August 2025): Festipay moved its transaction service to its own switching solution for bank-card acceptance. — [festipay.com news, 2025](https://festipay.com/new-festipay-developments-on-the-latest-festivals/)
- VERIFIED (undated services page): the Festipay app offers bank-card top-up and refund, card-usage notifications, and registration or login with a Facebook account; brand activation is offered in one generic sentence; NTAK data provision is automatic. — [festipay.com/services](https://festipay.com/services/)
- SNIPPET (2018 source; the article page returned the site homepage when fetched): Festipay and Cellum launched the festival payment wristband; Cellum's software let visitors top up by registering bank cards in each festival's official app. — [Budapest Business Journal, 2018](https://bbj.hu/finance/festipay-and-cellum-launch-festival-payment-wristband-_151839)
- SNIPPET (2026; page returned HTTP 403): Banca Transilvania reports over 160,000 wristband top-up transactions at UNTOLD 2026 with cards from 90 countries; a search summary adds that 55% of top-ups were made online in the UNTOLD app and that BT, as official bank, supplied the payments ecosystem including top-up points. Festipay is not named in the snippet. — [Banca Transilvania press release, 2026](https://www.bancatransilvania.ro/news/en/comunicate-de-presa/la-untold-2026-au-fost-peste-160000-de-tranzactii-pentru-incarcarea-bratarilor-de-festival-realizate-cu-carduri-din-90-de-tari)
- VERIFIED via extraction (covers 2025): Festipay's own results article names UNTOLD and Summerwell among the events it served in 2025, and separately names UNTOLD Dubai. The extraction does not show whether "UNTOLD" there means the Cluj-Napoca festival or only UNTOLD Dubai. — [festipay.com, 2025 results](https://festipay.com/festipay-manages-huf-39-bln-of-payments-in-2025-up-15-year-on-year/)

### Inferences
- INFERRED: the Sziget-group flow (voucher-linked pre-top-up, in-account balance, automatic refund) requires a server-to-server interface between the organiser's ticketing/account platform and Festipay. So a private integration interface exists, but it is contractual and undocumented publicly.
- INFERRED: a third-party web app cannot plug in on its own. Realistic routes are: (a) the organiser asks Festipay for a data feed or export of aggregated counts and sales; (b) the organiser's own app or account system, which already talks to Festipay, exposes something; (c) from 2027, whatever FestipAI offers. Reading or writing the chips directly is neither documented nor legitimate for a third party.
- INFERRED: in Romania the bank role (acquiring, top-up points, in-app card top-up) may sit with Banca Transilvania while a cashless vendor runs chips and terminals. The UNTOLD 2026 vendor is not verified; a search summary claiming UNTOLD does not use Festipay conflicts with Festipay's own 2025 list and is not relied on.

### Gaps
- API documentation, developer contact, sandbox, webhook or export formats: searched festipay.com, festipay.hu and press; nothing found.
- Whether the UNTOLD, Neversea or Sziget app top-up is an embedded Festipay web view or an API call: not documented. The Cellum 2018 lead points to an in-app SDK at that time, unverified.
- BT Pay or BT iPay integration with Festipay: no source found.
- Sponsor "tap to win" or loyalty activations: no concrete case found, only the generic brand-activation sentence and the coupon and time-based discount features.
- Neversea, Summer Well, Beach, Please! current vendor status for 2026: not checked.

---

## 6. Privacy

### Takeaway
Festipay's own privacy policy (English version effective 1 March 2019; the Hungarian page's date was not extracted) covers the mobile app and bank-card top-up data, with FestiPay Zrt. as controller; it does not mention wristbands, organisers, sponsors or access-control data. For the wristband itself, the 2023 Sziget-group document makes the organiser the controller and Festipay Zrt. its processor, so wristband data questions go to the organiser.

### Cited Findings
- VERIFIED (English version states effective date 1 March 2019; the Hungarian version at /szabalyzat/ has matching content but its date was not extracted; the App Store links to festipay.hu/adatkezelesi-szabalyzat/, which was not fetched separately): controller is FestiPay Készpénzmentes Fizetési Szolgáltatások Zrt., 1135 Budapest, Reitter Ferenc utca 46-48; no data protection officer; contact info@festipay.hu; supervisory authority NAIH. — [festipay.com terms of data management](https://festipay.com/terms-of-data-management); [festipay.hu/szabalyzat](https://festipay.hu/szabalyzat/)
- VERIFIED (same policy, 2019): data categories are mobile phone number; bank card number, security code and expiry; first name, surname and birth date as on the bank card; e-mail, delivery and billing address. Purpose: use of the mobile transaction/payment service. — [festipay.com terms of data management](https://festipay.com/terms-of-data-management)
- VERIFIED (same policy, 2019): retention is until the user deletes the data in the app or the bank card expires; accounting data follow Act C of 2000. Recipients are banks and financial institutions, Festipay's processors, and merchants taking part in the transactions. No transfers outside the EEA. — [festipay.com terms of data management](https://festipay.com/terms-of-data-management)
- VERIFIED (same policy, 2019): organisers, sponsors, wristbands, access control and location data are not mentioned; children appear only in generic legal wording. The policy states FestiPay Zrt. is the exclusive owner of the FestiPay app. — [festipay.hu/szabalyzat](https://festipay.hu/szabalyzat/)
- VERIFIED (2023 PDF): for the wristband chip, the organiser (Sziget Zrt.) is controller; Festipay Zrt. (given there as 1126 Budapest, Derkovits utca 3-5, company no. 01-10-048644), operator of the voucher system, is the organiser's processor; CARDNET Zrt. (1135 Budapest, Reitter Ferenc utca 46-48, company no. 01-10-042150) also handles data in connection with the chip. The full notice is on the organiser's site. — [Balaton Sound guide 2023](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (2023 PDF): the chip can be used unregistered; registration ties it to an e-mail address; replacement of an unregistered chip relies on the ticket voucher number or the ticket-purchase e-mail plus the holder describing the transaction history; ID may be checked for cash refunds above HUF 20,000. — [same guide](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (App Store listing, read 28 Nov 2026): seller is CARDNET Kártyarendszerek és -szolgáltatások Zrt. Developer-declared privacy labels: contact info used for tracking; financial info (payment info) and contact info (e-mail, name, phone) linked to the user; crash diagnostics not linked. Age rating 16+ on the Hungarian storefront. Privacy link: festipay.hu/adatkezelesi-szabalyzat. — [App Store, Festipay 2.0](https://apps.apple.com/hu/app/festipay-2-0/id1567642243?l=hu)

### Inferences
- INFERRED: an unregistered, cash-loaded wristband is pseudonymous (a chip ID with a transaction trail); it becomes personal data once linked to a ticket voucher, an account e-mail or a bank-card top-up. At events where the wristband is also the ticket, that link exists from the start.
- INFERRED: any sharing of visitor data with a hackathon project would be the organiser's decision as controller, with Festipay acting on its instructions; aggregated, non-personal counts are the realistic ask.
- Conflict to keep visible: the 2019 policy calls FestiPay Zrt. the exclusive app owner, while the 2026 App Store seller is CARDNET Zrt. Both use the Reitter Ferenc utca address. The exact split of roles is not explained in any source read.

### Gaps
- No Romanian-language Festipay privacy notice was found, and the NIBIRU pages read do not name Festipay or describe its role under GDPR.
- Retention of wristband transaction and access logs, sharing with sponsors, and rules for minors' wristbands: not addressed in any Festipay document read. They would be in each organiser's privacy notice (not read; the Balaton Sound notice is at balatonsound.com/hu/hazirend-aszf).
- Whether the 2019 policy has been updated since: the page shows only the 2019 effective date.

---

## 7. Company facts

### Takeaway
FestiPay Készpénzmentes Fizetési Szolgáltatások Zrt. (Budapest) operates the system and CARDNET Kártyarendszerek és -szolgáltatások Zrt., at the same address, publishes the app; Festipay reports close to HUF 39 billion of payments in 2025 across more than 100 events. Public spokesperson is Attila Solti (board member/COO); technical lead named on the site is Péter Balogh. No Romanian legal entity was found.

### Cited Findings
- VERIFIED (2019 policy; 2023 PDF): legal name FestiPay Készpénzmentes Fizetési Szolgáltatások Zrt., company no. 01-10-048644, tax no. 25405983-2-43; addresses given as Reitter Ferenc utca 46-48 (policy, site footer) and Derkovits utca 3-5 (2023 guide). — [festipay.hu/szabalyzat](https://festipay.hu/szabalyzat/); [Balaton Sound guide 2023](https://balatonsound.com/wp-content/uploads/2024/02/festipay_haszn_lati_tmutat_2023_bs_kont_nerre_weboldalra_v2_tiszta.pdf)
- VERIFIED (App Store, read 28 Nov 2026): CARDNET Zrt., 1135 Budapest, Reitter Ferenc utca 46-48, is the seller of Festipay 2.0 (version 1.0 dated 15 May 2023; latest 2.5). — [App Store, Festipay 2.0](https://apps.apple.com/hu/app/festipay-2-0/id1567642243?l=hu)
- VERIFIED (covers 2025): close to HUF 39 billion in payments in 2025, up 15% in value; transaction count up 7%; more than 100 festival-type events, 19 new clients; by end of August about HUF 29 billion in Hungary and HUF 10 billion in Europe and MENA; top-up-point turnover HUF 1 billion; eleventh year at Sziget. — [festipay.com, 2025 results](https://festipay.com/festipay-manages-huf-39-bln-of-payments-in-2025-up-15-year-on-year/)
- VERIFIED via extraction, needs a second look: the same article gives a Romania figure of turnover up 5.5% to nearly EUR 23 million; that figure is not tied to named Romanian events (the article names UNTOLD and Summerwell in its general event list). — [festipay.com, 2025 results](https://festipay.com/festipay-manages-huf-39-bln-of-payments-in-2025-up-15-year-on-year/)
- VERIFIED (undated homepage): operating countries listed as Hungary, Romania, Croatia, France, Italy and Georgia; named people are Attila Solti (COO) and Péter Balogh (Head of Technical Department). — [festipay.com](https://festipay.com/)
- VERIFIED (5 Aug 2025): Daily News Hungary says Festipay operates in 13 countries and served nearly 70 events in 2025 to date, including Bahrain Formula 1 and UNTOLD Dubai. — [Daily News Hungary, 2025](https://dailynewshungary.com/?p=666686)
- VERIFIED (2025): Attila Solti is described as a member of Festipay's board and is the person answering Portfolio's questions. — [festipay.com news, 2025](https://festipay.com/new-festipay-developments-on-the-latest-festivals/)
- SNIPPET (older Finextra items, year not confirmed, c. 2015–2018; pages returned HTTP 403): a search summary says a Finextra piece quotes László Márki as CEO of Festipay Zrt. (the specific article was not identified), that Festipay entered Romania in 2015 with UNTOLD, and that a 2016 client list included Airfield and Summer Well. — [Finextra, c. 2015–2016](https://www.finextra.com/pressarticle/64836/festipay-brings-cashless-payments-to-five-romanian-festivals)

### Inferences
- INFERRED: Festipay and CARDNET are closely related companies (shared address, CARDNET publishes the Festipay app and handles chip data). The exact ownership chain was not confirmed in a source read; a company-register extract would settle it.
- INFERRED: for a Romanian event, the people to involve are the organiser first (controller and issuer), then Festipay's commercial and technical leads (Attila Solti; Péter Balogh) via sales@festipay.com.

### Gaps
- Employee count and ownership structure: not found in sources read.
- Romanian subsidiary or branch: searched "Festipay România" and "Festipay Romania SRL"; no entity found. Not checked against the Romanian trade register.
- Whether László Márki is still CEO in 2026: not verified.
- The country count differs between sources (six listed on the homepage; 13 in the August 2025 press report).
