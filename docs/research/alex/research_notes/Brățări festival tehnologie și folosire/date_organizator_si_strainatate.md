# Festival RFID/NFC wristband systems: organiser-side data, real-time access, and use abroad for queue/crowd operations (state of things, November 2026)

Reading notes for the report writer:

- Labels: **VERIFIED** = page fetched and read on 28 Nov 2026 (web pages were read through a fetch tool that summarises; three PDFs — the NAIH decision, the Sziget 2026 privacy policy and the EDPB "at a glance" sheet — were converted to text and read directly). **SNIPPET** = search-result summary only, page not read. **INFERRED** = my reasoning from the cited facts.
- For SNIPPET items the link is the search result the summary drew on. Where a bullet says "URL not confirmed", the search summary did not tie the claim to one specific result, and the link given is the most likely of several; check before quoting.
- Vendor pages carry no publication date; "fetched Nov 2026" means only that the page read that way on 28 Nov 2026.
- "Vendor claim" = marketing or vendor-authored text with no independent check. Ticket Fairy, Wristband.com, Dines, Intellitix, Tappit, Glownet, Weezevent/PlayPass, Monext and Billfold statements are all in that class.
- Not re-researched (per brief): Kaya et al. 2020 Tomorrowland RF datasets; UK HSE crowd-counting page.

---

## 1. What events does a wristband system record, and which carry a location and a timestamp?

### Takeaway
Every operation is a row with a timestamp and a device/station ID: gate check-ins and checkpoint passes (sometimes with in/out direction), top-ups, purchases (amount, merchant/station, optionally items), refunds, chip replacements. "Location" is never the person's position — it is the position of the reader or till that was tapped.

### Cited Findings
- **VERIFIED (vendor API doc, undated).** Howler's cashless API (South Africa) exposes `GET /api/v2/events/{event_id}/pokes`; each "poke" is one onsite operation: check-ins, ticket validations, box-office purchases, top-ups, refunds, onsite product sales (paid by NFC card/wristband or money), checkpoints, card replacements, cash reconciliation. Checkpoint records carry `access_direction` ("in / out"). Records carry `device_id` and `station_id` ("the id of the station where the operation happened"), plus two times: `date` (when it happened onsite) and `created_at` ("the date when the transaction was stored in the server"). — [Howler Cashless API](https://help.howler.co.za/l/en/article/0ehgvsumnw-howler-cashless-api)
- **VERIFIED (primary, festival privacy policy dated 28 Jul 2026).** Sziget lists what its payment chip logs. Top-up: "amount of the top-up, top-up time, top-up method (cash or bank card)", bank-card transaction status, receipt number. Payment: "amount of purchase, time of purchase, place of purchase (merchant identification)". Refund: method and time. Chip serial number and PIN are also processed. Processors named: Netpositive (wristband chips, balance statement), Festipay (voucher system), OTP Mobil (top-up), Cardnet (use of balance). — [Sziget privacy policy 2026 (PDF)](https://szigetfestival.com/wp-content/uploads/2026/07/PRIVACY-POLICY-concerning-participation-at-Day-of-Brody-Songs-Sziget-Icons-and-SZIGET-Festival_20260728-.pdf)
- **VERIFIED (same policy).** Access side: the wristband chip serial number and the time of ticket exchange are stored with name, nationality, date of birth, gender and facial image; at the gate staff compare the face with the stored image and check wristband validity ("only log data is generated"). VIP zone eligibility is checked by "visual checking of the wristband or machine-reading of the chip". Baggage lockers use a barcode on a locker ticket, not the wristband. — [Sziget privacy policy 2026 (PDF)](https://szigetfestival.com/wp-content/uploads/2026/07/PRIVACY-POLICY-concerning-participation-at-Day-of-Brody-Songs-Sziget-Icons-and-SZIGET-Festival_20260728-.pdf)
- **VERIFIED (primary, regulator decision 23 May 2019).** At Sziget the organiser "assigns the personal data of the visitor, as well as his authorisations (… the days when he is authorised to enter the festival area, which camping he is authorised to enter) to the wristband", and "the RFID chip is read every time a person enters through the admission gates". The organiser itself said the system "reveals whether a given person entered the event". — [NAIH decision NAIH/2019/55/5 (PDF)](https://naih.hu/files/2019-55-5_SZIGET_decision_final_2019-05-23.pdf)
- **VERIFIED (Romanian vendor doc, undated).** Oveit's wallet transaction record has: `rfid_code` (bracelet), `amount` (negative = debit, positive = credit), `date` (ATOM timestamp), `seller_user_oveit_email` (merchant user), optional `device` ("Identifier for the device used to perform the transaction"), `uuid_v4_transaction`, optional `products_json` (items). — [Oveit Batch Wallet Transactions API](https://oveit.com/knowledge-base/batch-wallet-transactions-api/)
- **VERIFIED (vendor blog, 5 Jun 2026).** A wristband manufacturer's description: barcode/QR bands "record a timestamp and scanner location each time staff scans the code"; RFID readers at zone boundaries, stage perimeters and vendor clusters log passes, from which zone dwell times are derived; cashless transactions capture what was bought, where and when. — [Wristband.com blog](https://www.wristband.com/blogs/news/how-events-use-wristband-data-to-improve-operations)
- **VERIFIED (press, 11 Jun 2015 — older landmark).** Download 2015's FAQ told fans "Your dog tag will not be equipped with GPS technology and therefore it will be impossible to track your movements"; The Register countered that the access-control function lets a database operator locate a tag "by logging its passage into each access-controlled area". — [The Register](https://www.theregister.com/2015/06/11/download_festival_big_brother_playground_leicestershire_police)
- **SNIPPET (press, June 2015).** At Download 2015 every person on site, staff included, needed the RFID "dog tag" to move around and buy — i.e. staff accreditation ran on the same system. — [eFestivals](https://efestivals.co.uk/news/15/150611c.shtml)
- **VERIFIED (press, 15 Aug 2019).** Tomorrowland wristbands are registered online and the attendee can view their consumption there; Tomorrowland said it uses purchase data (time, stand, product) to decide where to put water and beer bars. — [VRT NWS](https://www.vrt.be/vrtnws/nl/2019/08/14/festivals-betaalsystemen/)
- **VERIFIED (press, 4 Jul 2014 — older landmark).** Tomorrowland's 2014 bracelet gave festival and campsite access plus an optional social function: link a Facebook account, then "push a button to connect with other people nearby". — [Hypebot](https://www.hypebot.com/festival-wristbands-go-digital-payments-at-lollapalooza-social-networking-at-tomorrowland.md)

### Inferences
- INFERRED: the usable grain for an operations feed is (station_id or merchant_id, event type, timestamp). Station-to-map-position is a lookup table the organiser/vendor maintains; mobile handheld tills break that mapping unless the table is kept current.
- INFERRED: exit taps are not universal. The Howler schema supports in/out direction, but the Sziget documents describe reading at entry only; where exits are free-flow, "occupancy" from taps drifts upward over the day.

### Gaps
- Brand-activation taps ("tap to enter a contest") and social check-ins: only the 2014 Tomorrowland social bracelet and a vendor-blog mention of activation dwell data were found; no schema or case with numbers.
- Locker access by wristband: not found (Sziget uses a barcode ticket).
- No vendor publishes a full public event schema apart from the Howler page and the Oveit write endpoint.

---

## 2. Online vs offline: where the balance lives and how fresh the data is

### Takeaway
Most closed-loop systems are built to keep selling without a network (balance on the chip and/or transactions queued on the terminal, synced later), so the organiser's "real-time" dashboard is only as fresh as each terminal's last sync. No vendor found publishes a sync interval or a latency guarantee.

### Cited Findings
- **VERIFIED (vendor page, fetched Nov 2026).** Intellitix: "Transactions are stored locally and sync automatically when the connection is restored." It also advertises "Real-time reporting by vendor and zone" and "Live visibility into vendor performance, product sales, and per-head spending while your event is still running." — [Intellitix ITX POS](http://www.intellitix.com/itxpos)
- **VERIFIED (vendor page, fetched Nov 2026).** PlayPass "joined Weezevent Group" in September 2020. For access control, after sync "data is stored locally on each device" and "you can continue scanning participants' tickets even if the network goes down"; for cashless, "Track your sales in real time with intuitive dashboards". Where the cashless balance is stored is not stated on the page. — [PlayPass by Weezevent](https://weezevent.com/en-gb/playpass/)
- **SNIPPET (trade press, PlayPass-authored).** A PlayPass business-development head wrote that the system can work fully offline, writing the live balance to the chip. — [Event Industry News](https://www.eventindustrynews.com/?p=11429) (page returned 404 when fetched)
- **VERIFIED (promoter-platform blog, 24 Aug 2025; marketing).** Ticket Fairy says Intellitix, Tappit and Weezevent "store the attendee's balance directly on the wristband's chip", so a deduction needs no external connection, and systems "sync the data once the network is back". It gives no sync delay. — [Ticket Fairy](https://www.ticketfairy.com/blog/cashless-at-scale-offline-fallback-strategies-for-large-festivals.md)
- **SNIPPET (payment-partner marketing).** Monext on Weezevent: amounts can be pre-loaded on bracelets "ensuring that transactions will go through even when there is no Internet connection"; Monext cites 100 transactions per second at peak for online top-ups. — [Monext](https://www.monext.com/en-gb/blog/weezevent-x-monext-payment-technologies-are-revolutionising-events-sector)
- **VERIFIED (press, 15 Aug 2019).** Tomorrowland: "Ons cashless systeem draait op een wifinetwerk, en dat kan altijd verstoord geraken" (our cashless system runs on a wifi network, which can always be disrupted); fallback is physical tokens. — [VRT NWS](https://www.vrt.be/vrtnws/nl/2019/08/14/festivals-betaalsystemen/)
- **VERIFIED (vendor help page, undated).** Oveit (Romania) lists as requirements "NFC-enabled Android smartphones, NFC tags (wristbands or cards), and an internet connection"; no offline mode is described. — [Oveit setup guide](https://oveit.com/dwkb/how-to-set-up-a-cashless-payment-system/)
- **VERIFIED (press, 5 Aug 2025).** Festipay at Sziget 2025: more than 1,000 terminals and nearly 300 staff; all food vendors on Android-based terminals for the first time; real-time sales data cited as letting vendors restock quickly; peak strain comes before headliners, when "thousands try to pay simultaneously". — [Daily News Hungary](https://dailynewshungary.com/?p=666686)
- **SNIPPET (Hungarian press, 2022 and older).** Festipay app top-ups can be written to the wristband offline; a private network was added for online card payments at Sziget, Strand and EFOTT (2022). — [Portfolio.hu 2022](https://www.portfolio.hu/uzlet/20220831/izgalmas-technologiat-mutattak-be-a-szigeten-az-efott-on-es-a-strand-fesztivalon-563805)
- **SNIPPET (old, undated in the summary; URL not confirmed).** A Cardnet statement said data sit in a central system that the festival can query up to date "several times a day". — possibly [Pénzcentrum 2015](https://www.penzcentrum.hu/utazas/20150818/sziget-igy-mukodott-valojaban-a-kartyas-fizetes-1046017)
- **VERIFIED (trade press, 12 Sep 2019).** Billfold is card-linked rather than preloaded ("creates a secure connection to a patron's credit or debit card"), lists "working offline" as a perk without detail, and "runs sales in real time" with "live data on individual locations within a venue or festival". — [Pollstar](https://news.pollstar.com/2019/09/12/live-tech-billfold-pos-helps-move-the-booze-cut-the-line/)
- **VERIFIED (press, 4 Jul 2014 — older).** Lollapalooza's opt-in "Lolla Cashless" linked a card to the wristband with a PIN and "can also work offline by storing transaction info till the network is restored". — [Hypebot](https://www.hypebot.com/festival-wristbands-go-digital-payments-at-lollapalooza-social-networking-at-tomorrowland.md)
- **VERIFIED (vendor pages, fetched Nov 2026).** Glownet's site promises "live insight while there is still time to respond" but states nothing about offline/sync; Tappit advertises "Real-Time Insights" and says nothing about offline. — [Glownet](https://www.glownet.com/); [Tappit](https://tappit.com/industries/festivals)
- **VERIFIED (vendor blog, 5 Jun 2026) — conflicts with the above.** "The chip holds only a unique ID number; all guest data and transaction records live in a secure cloud platform." — [Wristband.com blog](https://www.wristband.com/blogs/news/how-events-use-wristband-data-to-improve-operations); contradicted for Intellitix/Tappit/Weezevent by [Ticket Fairy](https://www.ticketfairy.com/blog/cashless-at-scale-offline-fallback-strategies-for-large-festivals.md)
- **VERIFIED (press, 6 Dec 2023).** Hadra Festival (France) tried cashless in 2015 and dropped it after WiFi problems caused failed transactions. — [Resident Advisor](https://ra.co/news/78973)
- **VERIFIED (press, 16 Aug 2023).** Dutch trade body VVEM on why large festivals stay with tokens: cashless needs stable infrastructure, "Maar op het moment dat 20.000 mensen met een zendmast verbonden zijn, is dat niet zo." Of 28 large Dutch festivals (25,000+) surveyed, 6 accepted contactless payment. — [NOS](https://nos.nl/l/2486847)

### Inferences
- INFERRED: three architectures coexist — (a) balance on chip, terminals sync opportunistically; (b) server wallet, terminal must be online (Oveit's documented requirement, Tomorrowland's wifi statement); (c) open-loop bank cards with store-and-forward. Which one a given festival runs must be asked, not assumed.
- INFERRED: freshness is seconds when terminals are online, and unbounded (minutes to hours) when they are not. The Howler schema's two timestamps (`date` onsite vs `created_at` on server) show that vendors themselves model this lag; the difference is a direct per-station staleness measure.
- INFERRED: when the network drops, an offline-capable system keeps selling but the live feed goes silent — the opposite of what a status app needs. Silence must map to "grey/unknown", never to "green".

### Gaps
- No vendor documentation found stating a sync interval, a latency SLA, or what share of terminals is typically online.
- Not found or not verified: Event Genius/Festicket, Eventbrite/ID&C, Dice, PayByWave — no current organiser-data documentation surfaced. Company status questions (whether Intellitix and Glownet are linked, Tappit's current trading status, Festicket/Event Genius/Lyte insolvencies) were searched once and not confirmed; treat any such claim as unverified.
- Weezevent's own cashless product page could not be fetched (two URLs returned 404).

---

## 3. APIs, webhooks, exports and live dashboards

### Takeaway
Live dashboards for the organiser are universal in vendor marketing; documented, publicly readable APIs for cashless/access events are rare. The only read endpoint for onsite events that I could read is Howler's "pokes"; Oveit (Romanian) documents an API but the page I read is a write endpoint. No documented third-party product consuming live cashless or access data during a festival was found.

### Cited Findings
- **VERIFIED.** Howler: `GET /api/v2/events/{event_id}/pokes` returns every onsite operation (see Q1). Authentication, access policy and webhooks are not stated on the page; the article says it "completes the Howler Cashless API Documentation" hosted elsewhere. — [Howler Cashless API](https://help.howler.co.za/l/en/article/0ehgvsumnw-howler-cashless-api)
- **VERIFIED.** Oveit: "The Batch Wallet Transactions API allows for the processing of multiple cashless payment transactions in a single request" — a POST with CSV to `https://l.oveit.com/api/wallet/batch?token={AUTH_TOKEN}&event_id={EVENT_ID}`. It is a write API; read operations, webhooks and real-time reports are not described on that page. — [Oveit Batch Wallet Transactions API](https://oveit.com/knowledge-base/batch-wallet-transactions-api/)
- **SNIPPET (URL not confirmed).** Oveit's site lists an "API Documentation" page, an article titled "Building an NFC Wristband Scanning System with Oveit's Tickets API", and a "Real Time Reporting" product item. — one of several [oveit.com](https://oveit.com/?p=35755) results
- **VERIFIED (third-party API catalogue).** A Weezevent API is catalogued with 18 endpoints, API-key authentication, and resources for participants, checkpoints and webhooks (e.g. `GET /evenement/{id_event}/participants`, `GET /checkpoints`). Cashless/WeezPay transactions are not mentioned. — [Jentic listing](https://jentic.com/apis/weezevent.com/weezevent.md)
- **VERIFIED.** Zapier's Weezevent connector offers only ticketing objects: triggers "New Event" and "New Transaction" ("Triggers when a new attendee is created or modified in Weezevent") and an "Add New Attendee" action; nothing for cashless or scans. — [Zapier](https://zapier.com/apps/weezevent-da56471/integrations)
- **SNIPPET.** Weeztix (Dutch ticketing, part of Weezevent Group) publishes webhook docs for ticketing and points to Weezevent for cashless. — [Weeztix webhooks](https://docs.weeztix.com/docs/webhooks/overview/); [Weeztix cashless](https://weeztix.com/cashless-payments)
- **VERIFIED (vendor pages, fetched Nov 2026).** Intellitix lists integrations ("integrate with more than 20 ticketing platforms", payments "powered by Adyen") and a single reporting dashboard, but no public API. Glownet lists partner integrations (Viva.com, Stripe, PayPal, Ingenico) and an analytics view, no API. Tappit: "Our system is agnostic and works easily with your existing systems and tech stack", no API described. PlayPass: dashboards, no API mentioned. — [Intellitix](http://www.intellitix.com/itxpos); [Glownet](https://www.glownet.com/); [Tappit](https://tappit.com/industries/festivals); [PlayPass](https://weezevent.com/en-gb/playpass/)
- **SNIPPET (vendor claims; atVenu URL not confirmed).** atVenu says its dashboards show "second-by-second data"; a WristCoin API reference exists on Notion (content not readable); PlayPass appears in an API directory by title only. — likely [atVenu](https://www.atvenu.com/post/the-festival-pos-built-for-scale-speed-and-cashless-sales); [WristCoin](https://wristcoin.notion.site/WristCoin-API-Reference-5dfab7ca4c00482a937f12703a77afed); [apitracker](https://apitracker.io/a/playpass-be)
- **VERIFIED (research project page).** imec's iFEST project (31 Dec 2014 – 30 Dec 2016; partners ID&T, Playpass, Sentiance, Sendrato, Telenet, 3factr, UGent) built "a new generation of festival wristbands" and a software platform that "gathers and interprets different types of realtime data". No results, dashboard or privacy handling are reported on the page. — [imec iFEST](https://www.imec-int.com/en/what-we-offer/research-portfolio/ifest)

### Inferences
- INFERRED: access to live data is a commercial/contractual matter (organiser as data controller instructs the vendor), not a self-serve developer sign-up. For a December hackathon the realistic artefact is an adapter that accepts a "pokes"-like stream, fed by a simulator, with the real feed swapped in during a pilot.
- INFERRED: a CSV/dashboard export every few minutes is the lowest common denominator if a vendor has no API.

### Gaps
- Weezevent's official developer documentation could not be reached: `developers.weezevent.com` and `docs.weezevent.com` did not resolve from my environment, which proves nothing about their existence. Whether WeezPay exposes transactions/wallets by API or webhook is unconfirmed.
- The Howler endpoint path and "poke" vocabulary resemble what I remember of Glownet's platform, which would make it a white-label deployment; I could not confirm this (no Glownet developer page or repository was found — `github.com/Glownet/glownet_web` returned 404).
- Festipay, Tappit, Billfold, Intellitix: no public API documentation found.
- Searched and not found: any documented third-party integration that consumes live cashless or access data during an event (queries listed under Q5).

---

## 4. Uses abroad for queues and crowd operations

### Takeaway
Documented uses are almost all organiser-internal and mostly after-the-fact: bar placement, staffing plans for the next edition, vendor restocking. Hard numbers come from vendors and are inconsistent even within one vendor. I found no independently reported case of bar staff being redeployed during a show on the basis of a live cashless feed.

### Cited Findings
- **VERIFIED (press, 15 Aug 2019).** Tomorrowland uses purchase data (time, stand, product) to position water and beer bars. — [VRT NWS](https://www.vrt.be/vrtnws/nl/2019/08/14/festivals-betaalsystemen/)
- **VERIFIED (press, 5 Aug 2025).** Sziget/Festipay: real-time sales data lets vendors restock quickly when an item becomes popular; load peaks just before headliners. — [Daily News Hungary](https://dailynewshungary.com/?p=666686)
- **SNIPPET (vendor case study; page blocked with 429/403).** HebCelt festival with Dines: sales-by-bar data led to a new staffing plan — main bar daytime team cut from 20 to 12, night shift raised to 31; bar sales +17%, revenue per head about +22%. Vendor's own figures; the snippet describes a rebuilt plan, not live redeployment. — [Dines](https://dines.co.uk/newsroom/hebcelt)
- **VERIFIED (student blog, 6 Apr 2017, secondary; landmark 2015).** Roskilde Festival with Copenhagen Business School and IBM (2015): "over 91 million tracking points", "primarily collected from festival-goers' smartphones through an opt-in program", plus food and beverage sales over time and 12,000+ interviews; food sales tracked temperature and time of day. Live crowding and queue information for attendees was a stated aim for the following year, not a reported result. — [Harvard Digital Initiative blog](https://d3.harvard.edu/platform-digit/submission/big-data-for-music-festivals/index.html)
- **SNIPPET.** CBS said the Roskilde data would be anonymised, that the project complied with EU and Danish law and used no individual data. — [CBS](https://www.cbs.dk/en/node/517737) (404 when fetched)
- **VERIFIED (vendor claims, fetched Nov 2026).** Intellitix product page: transaction time drops "from 90 seconds to an average of 15 seconds", "100+ transactions per minute", "an average of 35% increase (as high as 70% in some cases) in on-site spending". Intellitix blog (17 Apr, apparently 2026): "A tap-and-go transaction takes roughly two to three seconds", per-capita spend "often 15% to 30% higher", and capabilities listed as "Redeploy staff to high-traffic vendor zones in real time", "Restock inventory based on what is actually happening on the ground", "Adjust pricing or trigger promotions based on live sales velocity". No named event backs any of these. — [Intellitix ITX POS](http://www.intellitix.com/itxpos); [Intellitix blog](https://www.intellitix.com/blog/why-cashless-tech-matters)
- **VERIFIED (vendor claim, undated).** Tappit: "On average our clients see a 22% increase in revenue when implementing cashless solutions." — [Tappit](https://tappit.com/industries/festivals)
- **VERIFIED (trade press quoting vendor, 12 Sep 2019).** Billfold: "transactions taking less than 5 seconds", bartenders handling "as many as 200 orders per hour"; a promoter said of per-head spend "Our expectations were doubled, sometimes tripled". — [Pollstar](https://news.pollstar.com/2019/09/12/live-tech-billfold-pos-helps-move-the-booze-cut-the-line/)
- **SNIPPET (vendor case study; URL not confirmed).** Intellitix, St. Pete's Country Festival: 10,449 on-site wristband swaps with zero reported queue incidents. — likely [Intellitix blog](https://www.intellitix.com/blog/l8wd7l4l923jn5w6l457dnzn3n64r8) (404 when fetched)
- **VERIFIED (press, 15 Aug 2019).** Counter-view on spend uplift: economist Geert Noels argues that a festival currency ("pearls") makes people lose their euro reference and so spend more. — [VRT NWS](https://www.vrt.be/vrtnws/nl/2019/08/14/festivals-betaalsystemen/)
- **VERIFIED (consumer organisation, 12 May 2026).** Tomorrowland 2026 is bracelet-only ("Op het terrein kun je niet betalen met cash of bankkaart"); last year's Pearl was about €1.82; a 2-Pearl refund fee and a €15–22 "Treasure Case Fee" apply; on-site top-ups must be reclaimed manually by 14 August 2026, a window Test-Aankoop calls "opvallend kort". — [Test-Aankoop](https://www.test-aankoop.be/familie-prive/vrije-tijd/nieuws/tomorrowland-festival-belgie)
- **SNIPPET (unnamed cases, marketing; URLs not confirmed).** Ticket Fairy blog posts say unnamed festivals cut entry waits by about 40%, and that cutting queue times lifts per-head revenue 15–20% "as seen with cashless conversions and mobile orders". The two figures came from two different searches, each returning several Ticket Fairy posts. — likely [Ticket Fairy, crowd-management tech](https://www.ticketfairy.com/blog/crowd-management-tech-for-festivals-from-heat-maps-to-ai-monitoring) and [Ticket Fairy, no lines more sales](https://www.ticketfairy.com/blog/no-lines-more-sales-cutting-wait-times-at-bars-bathrooms-concessions-in-2026.md)
- **SNIPPET (older).** Glastonbury: Michael Eavis told BBC Newsbeat he was interested in RFID wristbands after seeing them at a Dutch festival (the URL path suggests January 2012; date not otherwise confirmed). No organiser statement on why Glastonbury has not adopted cashless wristbands was found. — [eFestivals](https://efestivals.co.uk/news/12/120116b.shtml)

### Inferences
- INFERRED: the pattern across sources is "data → next edition's layout and rota" rather than "data → action within the hour". The live-redeployment story exists as a vendor capability statement, not as a documented case.
- INFERRED: claimed transaction times range from 2–3 s to 15 s and claimed spend uplift from 15% to 35% (up to 70%), all from sellers of the systems, with no method given; they should be quoted only as vendor claims.

### Gaps
- No verifiable, organiser-data case found for Coachella, Lollapalooza (beyond 2014 launch), Bonnaroo, Exit, Primavera Sound, Mad Cool, Rock in Rio, Download/Reading/Leeds. One extended search covering Mad Cool/Primavera/Rock in Rio/EXIT returned only generic vendor pages.
- Live occupancy per zone from in/out taps: only vendor descriptions and sample dashboards (InEvent, Wristband.com, HID 2024 blog); no named festival case with numbers.
- Dynamic pricing or happy-hour nudges driven by live sales: no case found, only the Intellitix capability sentence.
- Stadium cases with POS-derived operations numbers: not found.

---

## 5. Has any festival shown attendees a live "how busy is it" status derived from wristband or POS data?

### Takeaway
None found. Attendee-facing wait indicators that exist in venues are camera-based; the one festival found that publicly planned live queue information (Roskilde, 2015–16) had collected mainly opt-in phone tracking, did not say what the live feature would run on, and I found no evidence it shipped. This absence is itself a finding: a wristband/POS-driven public status would be new, or at least undocumented.

### Cited Findings
- **VERIFIED (secondary, 2017).** Roskilde/CBS/IBM stated the aim of real-time analytics the following year with live updates for attendees (crowding per concert, queues at food outlets and toilets); the source does not confirm implementation and does not say which data the live feature would use (the 2015 data were mainly opt-in smartphone tracking). — [Harvard Digital Initiative blog](https://d3.harvard.edu/platform-digit/submission/big-data-for-music-festivals/index.html)
- **SNIPPET.** Arena precedent is camera-based: WaitTime analyses images of lines at concessions and restrooms and shows waits in apps and on screens (Detroit Pistons/Palace of Auburn Hills; Buffalo Sabres app and concourse monitors, 2017). — [The Spoon](https://thespoon.tech/waittime-is-like-the-waze-for-long-food-lines-at-stadiums/); [TheStadiumBusiness](https://www.thestadiumbusiness.com/2017/10/09/wait-time-bathrooms-concessions-tracked-sabres-app)
- **SNIPPET (marketing, unnamed).** Ticket Fairy writes that "some festivals even use their mobile apps or social media to live-update queue times" without naming a festival or a data source. — [Ticket Fairy](https://www.ticketfairy.com/blog/festival-queue-science-gates-bars-and-shuttles.md)
- **SNIPPET (theme-park analogue; fan sites, 2015–2022; first URL not confirmed).** Disney's posted waits are commonly attributed to timed "flick" (FLIK) cards scanned at the start and end of the queue; a fan-blog headline says Disney has since retired that tool. The claim that MagicBand long-range readers feed posted times appears only in a fan-forum post. — possibly [Mickey Visit](https://mickeyvisit.com/wait-times-at-disney/); [Disney Tourist Blog](https://disneytouristblog.com/disney-world-ends-flik-wait-times-estimate-tool); [WDWMagic forum](https://forums.wdwmagic.com/threads/lightning-lane-premier-pass.984915/page-51)

### Inferences
- INFERRED: venues that do publish waits chose cameras, which see the queue itself; POS/wristband data see only the till. That is consistent with Q8's limit.

### Gaps
- Queries run without a hit: "festival app live bar queue times attendees 'quietest bar' cashless data real-time"; "stadium app live concession wait times from point-of-sale transaction data fans shortest line"; Dutch "festival app drukte bar wachtrij live polsbandje betaaldata bezoekers rustigste bar"; "RFID access control real-time zone occupancy in out taps festival capacity dashboard case study VIP area live count". Not searched: German-, French- or Spanish-language press, app-store listings of individual festival apps. "None found" therefore means none in English/Dutch web sources reachable on 28 Nov 2026.

---

## 6. Failures: cashless/wristband outages and what they imply

### Takeaway
Failures cluster at the edges of the system — activation, top-up, connectivity — and the consequences are queues, lost sales, free product and refunds. For a live status the lesson is that the feed is least reliable exactly when queues are worst. No named European wristband outage from 2023–2026 was found.

### Cited Findings
- **VERIFIED (trade press, 27 Jun 2012 — older landmark).** Hurricane Festival (Germany): the RFID system for gate access and cashless payment (supplier EITS Global) was abandoned after it "did not appear to scan wristbands correctly". The promoter set aside €250,000 for refunds and had about €100,000 left; fans had "problems activating the band", possibly crediting €100 at each attempt. — [Pollstar](https://news.pollstar.com/2012/06/27/rfid-failure-at-hurricane/)
- **SNIPPET (press, June 2015 — older landmark) + VERIFIED vendor name.** Download 2015, first major UK festival fully cashless (wristbands "provided by German RFID specialists YouChip"): top-ups failed, systems crashed, some balances were not visible, long queues at information points; the organiser spoke of "minor technical issues, affecting around 1% of attendees". Cashless-only was scrapped for 2016. — [eFestivals 2015](https://efestivals.co.uk/news/15/150611c.shtml); [Gigwise](https://www.gigwise.com/news/101100/download-festival-cashless-wristband-system-causes-problems/); [The Register](https://www.theregister.com/2015/06/11/download_festival_big_brother_playground_leicestershire_police); [eFestivals 2016](https://efestivals.co.uk/news/16/160301h.shtml)
- **VERIFIED (press, 6 Dec 2023).** Hadra Festival dropped cashless after WiFi-related failed transactions (2015); Boomtown attendees alleged overcharging (£30 for a hot dog, £28 for three Coke Zero cans), with the festival saying disputes are "a handful" and refundable; one UK festival reported £50,000–£100,000 of unclaimed wristband balances per event, about 16% unclaimed. — [Resident Advisor](https://ra.co/news/78973)
- **VERIFIED (local press, 27 Aug 2021).** Reading Festival 2021 (cashless via bank cards, not wristbands): at the Nando's stand "the card machines stopped working" on day one; because of the cashless policy it could not take cash, served only voucher holders and later gave away free chips. — [Get Reading](https://www.getreading.co.uk/whats-on/whats-on-news/reading-festival-2021-nandos-stormzy-21423214)
- **VERIFIED (press, 16 Aug 2023).** Sterren Muziekfeest, Waalwijk (NL), 2022: a digital token app malfunctioned and visitors were given free drinks. An industry voice calls system failures "echt de horrorverhalen in de branche". — [NOS](https://nos.nl/l/2486847)
- **SNIPPET (press, June 2022).** Glastonbury 2022: some bars went cash-only at a busy peak. — [LADbible](https://ladbible.com/news/people-at-glastonbury-furious-as-bars-suddenly-go-cashonly-20220626)
- **SNIPPET (anonymous blog, March 2026; low reliability).** A regional New South Wales festival's cashless system reportedly crashed for ninety minutes during the headliner, with a forty-minute bar queue. — [Access All Areas (AU)](https://accessallareas.net.au/blog/2026-03-10-festival-cashless-payment-reality/)

### Inferences
- INFERRED: three failure signatures matter for a status app — (1) total outage: zero transactions everywhere while queues grow; (2) partial sync loss: some bars go silent; (3) top-up failure: bars quiet because people cannot pay, top-up points overloaded. In all three, low transaction counts coincide with bad queues, so "few sales = green" is a dangerous rule.
- INFERRED: a pilot should include a manual staff override and an explicit "no data" state, and should never present wristband-derived status as authoritative during an incident.

### Gaps
- Searched ("festival cashless system outage 2024 OR 2025 wristband payment failure queues refunds"; extended search for 2023–2026 crashes) and found no named, press-reported European wristband-system outage in 2023–2026. This may reflect search coverage rather than a clean record.
- Pukkelpop 2019 was checked as a candidate and is not a case: it used paper vouchers then ([VRT NWS](https://www.vrt.be/vrtnws/nl/2019/08/14/festivals-betaalsystemen/), VERIFIED).

---

## 7. Privacy and law (GDPR, Romania)

### Takeaway
The only regulator decision on festival wristbands that I found (Hungary, 2019) concerns identity data tied to the wristband at admission, not tap trails — but it sets the test: only data needed for a legitimate, organiser-level purpose. No regulator guidance on tracking movement through wristband taps, on sponsor sharing, or on minimum counts was found. The 2026 EDPB anonymisation guidelines give the working rule: counts are safe only if no one can be isolated, linked or meaningfully inferred — and a processor inherits the controller's view of what is personal.

### Cited Findings
- **VERIFIED (primary; decision dated Budapest, 23 May 2019).** NAIH found Sziget's admission data processing unlawful (no appropriate legal basis; breach of purpose limitation and data minimisation) and levied "a data protection fine of HUF 30,000,000". The organiser had "reserved the right to invalidate the wristband and deny entry to the event, if the data subjects did not give their consent". — [NAIH decision](https://naih.hu/files/2019-55-5_SZIGET_decision_final_2019-05-23.pdf)
- **VERIFIED (same decision, GDPR-period analysis, section III.2).** What NAIH accepted: it is "acceptable practice" to check "that only those persons enter the festival area to whom wristbands were assigned", and the organiser "has a legitimate economic interest" in stopping ticket abuse. What it rejected: "the image and name of the person wishing to enter shown in the admission screen should suffice"; processing gender and date of birth as well "does not comply with the requirements according to Article 5(1)(c) of GDPR"; recording every visitor's country of origin for a hypothetical emergency "qualifies as stockpiling". The fine was justified because the organiser "processed the personal data of hundreds of thousands of visitors without an appropriate legal basis". — [NAIH decision](https://naih.hu/files/2019-55-5_SZIGET_decision_final_2019-05-23.pdf)
- **VERIFIED (same decision, pre-GDPR analysis, section III.1).** The same reasoning under the earlier Hungarian Privacy Act: "recording a photograph and a name and the personalisation of the wristband" is acceptable for abuse prevention; terror prevention is a public task that "is not the Obligee's task directly". — [NAIH decision](https://naih.hu/files/2019-55-5_SZIGET_decision_final_2019-05-23.pdf)
- **VERIFIED (festival policy, 28 Jul 2026).** Aftermath: "From 30th July 2019" Hungarian law (Szvtv. 72/C) "mandatorily obliges Sziget Zrt. to record" name, nationality, date of birth, gender, issuing state and facial image of every visitor to a mass event. Payment-chip data rest on contract (Art. 6(1)(b)) and Sziget "anonymises … the above data upon the expiry of 1 year after the Events". "Persons under 16 may not submit their personal data, except if they have requested permission from the person exercising parental rights." — [Sziget privacy policy 2026](https://szigetfestival.com/wp-content/uploads/2026/07/PRIVACY-POLICY-concerning-participation-at-Day-of-Brody-Songs-Sziget-Icons-and-SZIGET-Festival_20260728-.pdf)
- **VERIFIED (press, 11 Jun 2015).** Download 2015's privacy policy said it would collect information "through the use of the cashless payment wristbands" and "share that information with other companies"; Leicestershire Police ran NeoFace facial recognition at the same event; Intel Security's Raj Samani: "There is a risk that RFID tags could be used for the profiling and/or tracking of individuals." — [The Register](https://www.theregister.com/2015/06/11/download_festival_big_brother_playground_leicestershire_police)
- **VERIFIED (press, 6 Dec 2023).** An anonymous RFID vendor employee called cashless a "huge data-mining exercise that will assess spending patterns" and said "The data isn't sold to third parties." Billfold's CEO said names and emails are "anonymised" from the wristband's unique number. Hadra's director: "People were also anxious about being tracked." Prof. Tom Stoneham (York) called RFID "a fairly privacy-friendly technology" that "can't be used to identify users other than in the context of the event". Open Rights Group warned the UK DPDI Bill would let such data be "freely repurposed" and "shared with authorities legally". — [Resident Advisor](https://ra.co/news/78973)
- **VERIFIED (press, 15 Aug 2019).** Prof. Ingrid De Poorter (UGent): under GDPR festivals may use personal data only where necessary. — [VRT NWS](https://www.vrt.be/vrtnws/nl/2019/08/14/festivals-betaalsystemen/)
- **VERIFIED (EDPB "Guidelines at a glance", October 2026).** Anonymity is relative: "information may be anonymous for some entities but not others". Three tests — no record isolation, no linkage, no inference; "If all 3 criteria are met, the data can be safely considered anonymous." An inference counts when it "relates to a single identified or identifiable individual" and is liable to affect that person's rights and interests. Where one entity processes on behalf of a controller, "if the information is personal data for the controller, it is also personal for the entity which is actually doing the work". Passing data on to someone able to re-identify makes it personal again for the sender. — [EDPB at a glance (PDF)](https://www.edpb.europa.eu/system/files/2026-11/edpb-guidelines-at-a-glance-102026-anonymisation_en.pdf)
- **VERIFIED (law-firm summary, 13 Aug 2026).** EDPB Guidelines 02/2026 on anonymisation were adopted in draft on 7 July 2026, consultation open to 30 October 2026; inference risks "can arise from both record-level and aggregated data"; the summary states no k-anonymity figure or minimum group size. — [DLA Piper Privacy Matters](https://privacymatters.dlapiper.com/2026/08/eu-edpb-publishes-draft-guidelines-on-anonymisation/)
- **SNIPPET.** Earlier EDPB position on location data: insufficiently aggregated location data should not be deemed anonymised, and a single pattern tracing a person's location over time cannot be fully anonymised. — [CMS summary](https://cms.law/en/bgr/legal-updates/location-apps-in-the-time-of-covid-19); [TechCrunch](https://techcrunch.com/?p=1978320)
- **SNIPPET (trade blog, 4 May 2026; not a regulator).** Industry advice that RFID tracking should be opt-in and that many festivals use "anonymous data sets" for heatmaps. — [FestivalPro](https://festivalpro.com/festival-management/5524/news/2026/5/4/GDPR-General-Data-Protection-Regulation-Compliance-for-Music-Festivals-in-2026.html)

### Inferences
- INFERRED — the dividing line. Acceptable: the vendor or organiser computes counts per reader per time bin and hands only those to the app; no wristband IDs, no per-person sequences, no join to ticket identity. Profiling: any dataset where one UID's taps can be followed across readers or time (a trail), or joined to name, age or spend.
- INFERRED — role matters. If Crowd Pulse receives raw taps to aggregate them, it is a processor and the data are personal for it (EDPB controller-perspective rule), needing a processing agreement and falling inside the organiser's DPIA. If it receives only pre-aggregated counts, the data can be anonymous for it — provided small cells cannot single anyone out.
- INFERRED — small zones. A count of 1 at a medical or welfare point at 03:10 fails the "no inference" test for anyone who saw who walked in, and the inferred fact is health-related. Such readers should be excluded from the feed altogether; elsewhere a minimum-count rule (suppress or merge bins below a threshold chosen in the DPIA) is the standard statistical-disclosure answer. No regulator figure for that threshold was found.
- INFERRED — minors. Wristband systems hold date of birth alongside the UID (Sziget does), so age is linkable. A status feed must not carry age bands per reader. Aggregated counts avoid the consent question entirely; anything individual-level would raise parental-authorisation issues for 14–17-year-olds.

### Gaps
- Queries run: "festival RFID wristband tracking GDPR privacy data protection authority attendees movement"; "Autoriteit Persoonsgegevens OR CNIL OR ICO festival wristband bracelet cashless données tracking visitors guidance"; "EDPB anonymisation location data aggregated counts minimum threshold k-anonymity small groups guidance mobility"; "Romania Legea 190/2018 vârsta consimțământ minori 16 ani GDPR ANSPDCP brățări festival date personale". None returned guidance from the Dutch AP, CNIL or the ICO specific to festival wristbands or tap-based movement tracking, any enforcement over sharing wristband data with sponsors, any DPIA published by a festival, or any regulator-stated k or minimum count for small zones. The regulators' own sites were not searched directly.
- ANSPDCP (Romania) was covered only by that last mixed query, which returned criminal-law results and nothing on wristbands. This is a weak negative: a dedicated search of dataprotection.ro was not done.
- Romania's age threshold for a child's own consent under GDPR Art. 8 / Law 190/2018 was not confirmed (search returned criminal-law results; the DLA Piper country page returned HTTP 526). From memory Romania did not lower the default of 16, but treat this as unverified.
- The full text of EDPB Guidelines 02/2026 was not read (only the at-a-glance sheet and a law-firm summary); whether it contains a location-data or small-count example is unknown. Its final (post-consultation) status as of late November 2026 was not checked.
- Festipay's own privacy notice (https://festipay.hu/szabalyzat/) was not read.

---

## 8. Limits of the signal

### Takeaway
A till log records service completions, not the line. Queueing research shows queue length can be inferred from transaction times only when service start and end are both recorded and arrivals behave like a Poisson process — conditions a festival bar log does not meet. No vendor or paper was found that validates queue estimates from festival cashless data.

### Cited Findings
- **VERIFIED (abstract).** Larson, "The Queue Inference Engine: Deducing Queue Statistics from Transactional Data", Management Science 36(5), 1990: from "recorded times of service commencement and service completion for each customer served" it deduces mean wait, time-dependent mean number in queue and the queue-length distribution for each congestion period, "from only the transactional data and the Poisson assumption"; exact for homogeneous Poisson arrivals, approximate when the rate varies slowly. — [RePEc](https://ideas.repec.org/a/inm/ormnsc/v36y1990i5p586-601.html)
- **SNIPPET.** Follow-ups: Bertsimas & Servi (1992) give an O(n³) algorithm for transient queue lengths and waits; Daley & Servi use Markov chains on departure and service-start times; Asanjarani, Nazarathy & Taylor (2021) survey estimation in queues "difficult to observe" but with recorded services. The motivating example is ATMs, which log service start and end but cannot see the line. — [RePEc, Operations Research 1992](https://ideas.repec.org/a/inm/oropre/v40y1992i3-supplement-2ps217-s228.html); [J. Applied Probability](https://www.cambridge.org/core/journals/journal-of-applied-probability/article/exploiting-markov-chains-to-infer-queue-length-from-transactional-data/CDE7D72F5AE0F10386D365E2FD4F5BD0)
- **VERIFIED (vendor claim, fetched Nov 2026).** Intellitix says ops teams "can see which vendors are hitting capacity" and spot lines before they become a problem; no method is given. — [Intellitix blog](https://www.intellitix.com/blog/why-cashless-tech-matters)
- **VERIFIED (festival policy, 2026).** Failed transactions are logged and treated as a signal: "several failed transactions may indicate defects, abuses". — [Sziget privacy policy 2026](https://szigetfestival.com/wp-content/uploads/2026/07/PRIVACY-POLICY-concerning-participation-at-Day-of-Brody-Songs-Sziget-Icons-and-SZIGET-Festival_20260728-.pdf)
- **VERIFIED (press, 2025).** Demand at Sziget peaks just before headliners, when "thousands try to pay simultaneously" — a show-schedule-driven surge, far from steady Poisson arrivals. — [Daily News Hungary](https://dailynewshungary.com/?p=666686)
- **VERIFIED (vendor API doc).** Each record carries the onsite time and the server-stored time, so staleness per station is observable. — [Howler Cashless API](https://help.howler.co.za/l/en/article/0ehgvsumnw-howler-cashless-api)

### Inferences
- INFERRED: a festival POS log has payment timestamps only (no "service started"), several servers per bar whose number changes, and arrivals in bursts between sets. Larson-type inference therefore does not transfer directly; at best the log yields a saturation indicator.
- INFERRED: a defensible reading of transactions per minute is utilisation — rate ÷ that bar's own recent peak rate. Sustained near-peak with short, regular gaps between taps means "working flat out: a queue exists, length unknown" (yellow-or-worse, never a precise wait). Low rate after a recent peak with other bars still busy suggests a problem (stock-out, terminal down, closed) rather than calm. Zero rate must be grey unless the station is known to be open.
- INFERRED: gate taps give cumulative entries and, where exits are scanned, a net on-site total; they say nothing about distribution inside the site. Per-zone occupancy needs readers at zone boundaries in both directions, which exist mainly for VIP, camping and backstage.
- INFERRED: the cheapest ground truth for calibrating any of this in a pilot is periodic manual queue counts by stewards at a few bars, compared with the utilisation indicator.

### Gaps
- Searched ("estimating queue length from transaction data timestamps inference service times unobserved queue") and found the queue-inference literature, but no paper applying it to festival bars or cashless wristband logs, and no vendor documentation of capacity-relative, inter-tap or abandoned-transaction methods.
- "Abandoned transaction" as a logged event was not found in any schema; only failed/insufficient-funds outcomes are documented.

---

## Synthesis: what a third-party app could realistically plug into

### Takeaway
A pilot can realistically obtain per-station transaction counts and gate-scan counts, on the organiser's instruction and through the vendor, with minutes-level freshness when terminals are online. It cannot obtain queue length, in-site distribution or a guaranteed live feed, and it should ask for aggregates rather than taps.

### Cited Findings
- The schema that makes this possible (station ID + operation type + onsite time + server time) is documented for one vendor. — [Howler Cashless API](https://help.howler.co.za/l/en/article/0ehgvsumnw-howler-cashless-api) (VERIFIED)
- The Romanian vendor Oveit documents an API and treats transactions as (bracelet, amount, time, seller, device) rows, but requires connectivity. — [Oveit API](https://oveit.com/knowledge-base/batch-wallet-transactions-api/); [Oveit setup](https://oveit.com/dwkb/how-to-set-up-a-cashless-payment-system/) (VERIFIED)
- Vendors sell live per-vendor/per-zone reporting to organisers, so the aggregation already exists inside their dashboards. — [Intellitix](http://www.intellitix.com/itxpos); [PlayPass](https://weezevent.com/en-gb/playpass/) (VERIFIED, vendor claims)
- Terminals may be offline and sync later. — [Intellitix](http://www.intellitix.com/itxpos); [VRT NWS](https://www.vrt.be/vrtnws/nl/2019/08/14/festivals-betaalsystemen/) (VERIFIED)
- Pre-aggregated data can be anonymous for the recipient; raw data handled for the organiser cannot. — [EDPB at a glance](https://www.edpb.europa.eu/system/files/2026-11/edpb-guidelines-at-a-glance-102026-anonymisation_en.pdf) (VERIFIED)

### Inferences
- Order of realism for a pilot: (1) vendor-side aggregate export (counts per station per 1–5 min, pushed or polled) agreed by the organiser; (2) organiser's API key to a "pokes"-style endpoint with aggregation done by a small organiser-side script that drops UIDs before anything reaches the app; (3) periodic CSV export from the dashboard. Direct self-serve integration without the organiser and vendor is not available anywhere I looked.
- Keeping the simulated feeds, clearly labelled, is consistent with the evidence: no festival is documented as having published a wristband-derived status, and feed reliability is weakest during incidents.

### Gaps
- No vendor contacted; real access terms, pricing and willingness to expose a feed to a third party are unknown.
- Which cashless/access vendors Romanian festivals currently use, and their architectures, were outside this brief's scope and not researched here.

### Feed table

| Data feed | What it really measures | What it is wrongly taken to measure | How fresh | Who must grant access |
|---|---|---|---|---|
| Cashless purchases per station per minute | Completed sales = service rate of that till/bar | Queue length or wait time | Seconds if terminal online; minutes to hours if it syncs later; silent in an outage | Organiser (controller) + cashless vendor; merchant if tills are concession-run |
| Top-up transactions per top-up point | Top-up throughput; failures hint at payment trouble | Queue at the top-up point; demand at bars | Same as above; online card top-ups depend on bank link | Organiser + vendor (+ payment processor for card data, not needed) |
| Failed / insufficient-funds transactions | Payment friction, defects, abuse | Abandoned queue | Same as above | Organiser + vendor |
| Gate entry scans | People admitted per gate per minute; cumulative entries | Queue outside the gate; crowd inside a zone | Usually near-live; devices keep scanning offline and upload later | Organiser + access-control vendor |
| Gate exit scans (where they exist) | Departures; with entries, net on-site total | Where people are on site | As above; often absent | Organiser + access-control vendor |
| Zone checkpoint taps (VIP, camping, backstage) | Passes through a controlled boundary; occupancy only if both directions are read | General-area density | As above | Organiser + vendor; small zones need suppression |
| Server-vs-onsite timestamp gap per station | Staleness of that station's data | — (it is a quality signal) | Computed on arrival | Comes with any event-level feed |
| Taps at medical / welfare points | Individual visits to a sensitive location | A "busy" indicator | — | Should not be requested at all |
