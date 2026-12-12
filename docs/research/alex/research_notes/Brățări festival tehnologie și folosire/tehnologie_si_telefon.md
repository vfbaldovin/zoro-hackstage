# Festival wristband technology and what an attendee's smartphone can do with it (state: 28 Nov 2026)

Evidence tags used on every bullet: **[VERIFIED]** = page fetched and read in this session; **[SNIPPET]** = search-result summary only, page not opened; **[INFERRED]** = my reasoning from cited facts. Wording is paraphrased unless in quotation marks.

## 1. Types of festival wristband (what chips/radios they carry)

### Takeaway
"Festival wristband" covers four unrelated technologies: no electronics (fabric/Tyvek, printed barcode/QR), passive 13.56 MHz HF/NFC chips for access and cashless (mostly NXP MIFARE Ultralight-family, MIFARE Classic or compatibles, DESFire, with NTAG reserved for phone-tap marketing), LED light-show bands (infrared / RF / BLE receivers, a different product with no payment function), and active BLE/UWB location wearables. Only the 13.56 MHz passive kind is even in principle readable by a phone, and the chip is dictated by the festival's cashless vendor, not by the attendee or a third party.

### Cited Findings
**Passive RFID/NFC (access + cashless)**
- [VERIFIED] ID&C (large wristband maker) says event organisers can choose anything from low to ultra-high frequency, but most RFID wristbands use passive tags operating at high frequency; passive tags work only at very short distances. The page gives no chip names, distances in cm, or prices. — [ID&C](https://www.idcband.com/en-us/blog/how-do-rfid-wristbands-work/)
- [VERIFIED] The same ID&C page says the chip may hold a unique identifier, access permissions, contact/account/payment details, and claims (vendor claim, no technical detail) that the chip is encrypted and cannot be copied by unauthorised devices. — [ID&C](https://www.idcband.com/en-us/blog/how-do-rfid-wristbands-work/)
- [SNIPPET] A wristband vendor guide positions the chip families as: MIFARE Classic 1K/4K = the usual closed-loop cashless/access chip on most event platforms; Ultralight / Ultralight EV1 = low-cost single-use entry; DESFire EV2/EV3 = encrypted, for secure cashless; NTAG213 = phone taps (links, promos), not money. It adds that the cashless platform specifies the chip. — [Handband guide](https://www.handband.com.au/ca/rfid-wristbands-guide)
- [SNIPPET] Real deployments: Ticketea's festival system (Monkey Week, Spain) used NTAG216 and MIFARE Ultralight C in wristbands/tickets — [RFID Journal](https://www.rfidjournal.com/?p=70878); Electric Love (Salzburg, 2016) used MIFARE Ultralight C for payment and access — [NXP blog](https://nxp.com/company/about-nxp/smarter-world-blog/BL-FESTIVALS-USE-CONTACTLESS-TECHONOLOGY) (attribution of this detail to this exact NXP page comes from the search summary); Nijmegen Four Days festivities used a MIFARE DESFire chip for cashless — [NXP blog](https://blog.nxp.com/smart-city/payment/celebrating-the-future-of-payments-in-nijmegen).
- [VERIFIED] netzpolitik.org's 2016 self-test of a Glownet (gPay/gPass) wristband from Helene Beach festival found a MIFARE Ultralight C chip. — [netzpolitik.org](https://netzpolitik.org/2016/rfid-chips-bei-festivals-business-as-usual/)
- [SNIPPET] As recently as 2025 a festival cashless system (CasfID, used at Resurrection Fest 2025, Spain) used MIFARE Classic-compatible chips (Fudan FM11RF08S), per CVE-2026-4648. — [NVD](https://nvd.nist.gov/vuln/detail/cve-2026-4648), [INCIBE-CERT](https://www.incibe.es/en/incibe-cert/early-warning/vulnerabilities/cve-2026-4648)
- [VERIFIED] Reference specs for the NTAG21x family (the "phone-friendly" chip): 13.56 MHz, ISO/IEC 14443 Type A, NFC Forum Type 2; user memory 144 / 504 / 888 bytes (NTAG213/215/216); 7-byte serial number; operating distance up to 100 mm depending on antenna and field. — [NXP NTAG213/215/216](https://www.nxp.com/products/NTAG213_215_216)

**Romanian context**
- [SNIPPET] Electric Castle deployed Intellitix RFID wristbands for access and cashless from its 2016 edition — [Intellitix](https://intellitix.com/hub/intellitix-joins-forces-electric-castle-festival-deploy-cashless-payment-technology); the 2026 guide still says all payments in the festival are made only with the access wristband — [G4Media](https://www.g4media.ro/de-la-cashless-la-ec-train-ghid-de-pregatire-pentru-electric-castle-2026-parteneriat.html).
- [SNIPPET] UNTOLD 2016 used 50,000 contactless cards plus 15,000 contactless (RFID) wristbands — [Stirile ProTV](https://stirileprotv.ro/stiri/ardeal/instrumente-de-plata-la-untold-2016-cardul-contactless-si-bratara-rfid.html), with Festipay named as cashless provider for five Romanian festivals — [Finextra](https://www.finextra.com/pressarticle/64836/festipay-brings-cashless-payments-to-five-romanian-festivals). For UNTOLD 2026 Banca Transilvania reports 160,000+ card transactions for topping up festival wristbands, cards from 90 countries — [Banca Transilvania](https://www.bancatransilvania.ro/news/en/comunicate-de-presa/la-untold-2026-au-fost-peste-160000-de-tranzactii-pentru-incarcarea-bratarilor-de-festival-realizate-cu-carduri-din-90-de-tari).

**LED / light-show wristbands — a DIFFERENT technology from payment wristbands**
- [SNIPPET] PixMob bands are controlled by infrared or Bluetooth Low Energy; in the IR version, transmitters flood the venue with invisible light picked up by an IR receiver and a small 8-bit microcontroller in each band. — [Wikipedia: PixMob](https://www.wikipedia.org/wiki/PixMob), [Hackaday teardown coverage](https://hackaday.com/2023/07/01/exploring-the-tech-behind-concert-led-wristbands)
- [SNIPPET] PixMob also sells an RF-controlled line ("Waveband"). — [PixMob](https://pixmob.com/products/led-wristbands/waveband)
- [SNIPPET] Xylobands are radio-controlled, operable from up to about 300 m. — [Wikipedia: Xyloband](https://en.wikipedia.org/wiki/Xyloband)
- [SNIPPET] Reuse/recycling: PixMob says bands are made from recycled bottles and runs an on-site collection/refurbish programme — [PixMob sustainability](https://pixmob.com/sustainability); Xylobands describes its bands as reusable across deployments — [Xylobands blog](https://www.xylobands.com/blog/from-encore-to-encore-redefining-lifecycle-event-technology); Coldplay's tour ran a city leaderboard to push returns — [Waste360](https://waste360.com/waste-recycling/coldplay-encourages-concert-goers-to-recycle-led-wristbands-by-making-it-a-competition-between-cities).

**Active BLE / UWB wearables (brief)**
- [SNIPPET] Research deployment: at Amsterdam Dance Event 2016, guests wore custom BLE wristbands broadcasting an ID plus accelerometer/temperature data to Raspberry Pi receivers. — [CWI](https://ir.cwi.nl/pub/26555/MSYS1111.pdf)
- [SNIPPET] Vendors market BLE positioning wristbands/cards with SOS buttons for festivals (vendor case studies, not independent). — [Lansitec](https://www.lansitec.com/blogs/event-management-crowd-control-and-social-distancing-compliance), [Feasycom](https://www.feasycom.com/beacon-card-solution-for-music-festival-personnel-safety/)

### Inferences
- [INFERRED] LED bands are broadcast receivers: the cited control methods (IR flood, RF broadcast) address groups/zones, so a typical LED band carries no personal identity and no payment credential, and a phone cannot "read" it. They cannot substitute for a QR/NFC entry point in a web app.
- [INFERRED] Because each cashless platform specifies its own chip and data layout, a third-party app cannot assume any particular chip on "the wristband fans already wear"; it varies by festival and year (Ultralight C, Classic-compatible, DESFire all documented above).
- [INFERRED] Plain fabric/Tyvek and barcode/QR wristbands carry no radio; a printed QR on a wristband can be scanned by a phone camera like any QR.

### Gaps
- No source found in this session for per-unit cost of event RFID wristbands, nor a sourced manufacturer list beyond ID&C; ID&C's page lists no prices.
- No source confirms which chip the 2025–2026 UNTOLD, Neversea, Electric Castle or other Romanian festival wristbands use, or who the current cashless hardware vendor is.
- UHF (RAIN, 860–960 MHz) and LF (125 kHz) use at festivals: only ID&C's generic statement that such options exist; no festival case found. ICODE SLIX (ISO 15693) use in wristbands not found.
- Whether LED bands are combined with RFID inlays: a search summary asserted this generally but I could not tie it to a specific page; unconfirmed. No pricing found for LED bands. No evidence either way on LED bands carrying a unique ID.
- UWB at festivals: only an unverified blog accuracy claim; no deployment evidence.

## 2. What a phone can read — web page vs. no app vs. native app

### Takeaway
A web page can use NFC only in Chrome on Android (Web NFC, NDEF only, HTTPS + user gesture + permission); on every iPhone browser it is unavailable and WebKit has said it will not implement it, so Web NFC cannot be a core dependency. What does work without any install on both platforms is an NDEF tag containing an https URL: iPhone XS and later (and Android) read it at OS level and open the browser — on iPhone via a notification the user must tap — making such a tag functionally "a QR code you tap". Cashless wristbands themselves are not usefully readable by a third party: at most a UID on Android, nothing from a web page on iPhone.

### Cited Findings
**Frequency**
- [SNIPPET] Phone NFC hardware works only at 13.56 MHz (NFC and some HF RFID); it cannot read 125 kHz LF or 860–960 MHz UHF tags regardless of app; UHF needs an external (e.g. Bluetooth sled) reader. Sources are trade/blog pieces, not standards. — [RFID Journal](https://www.rfidjournal.com/question/can-smartphones-read-rfid-tags), [Lowry Solutions](https://lowrysolutions.com/blog/can-a-smartphone-read-data-from-an-rfid-tag/), [Science Insights](https://scienceinsights.org/how-to-read-rfid-tags-phone-apps-to-dedicated-hardware/)
- [VERIFIED] Android's NFC tag technology classes are IsoDep, NfcA, NfcB, NfcF, NfcV, Ndef, NdefFormatable, MifareClassic, MifareUltralight — no UHF/LF classes exist. — [Android NFC basics](https://developer.android.com/develop/connectivity/nfc/nfc)

**From a web page (Web NFC / NDEFReader)**
- [VERIFIED] MDN marks Web NFC as experimental, "limited availability", not Baseline; it exchanges NDEF messages only, tags must be NDEF-formatted, low-level operations are not supported. — [MDN Web NFC API](https://developer.mozilla.org/en-US/docs/Web/API/Web_NFC_API)
- [VERIFIED] MDN browser-compat-data (raw JSON): chrome (desktop) false; chrome_android 89; firefox false; safari false; safari_ios/webview_ios mirror Safari (false); firefox_android mirrors Firefox (false); samsunginternet_android, opera_android, webview_android are set to "mirror" (i.e. inherit Chrome Android); makeReadOnly from Chrome Android 100; status experimental. — [mdn/browser-compat-data NDEFReader.json](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/NDEFReader.json)
- [VERIFIED] caniuse: supported in Chrome for Android (current 158); NOT supported in Safari on iOS (through 27.2), Safari desktop incl. Technology Preview, Firefox desktop/Android, Samsung Internet (4–31), Opera Mobile, desktop Chrome/Edge; global usage 44.02%; vendor positions listed as Safari "opposed", Firefox "harmful". — [caniuse web-nfc](https://caniuse.com/webnfc)
- CONFLICT [VERIFIED both sides]: MDN data implies Samsung Internet/Opera Android/WebView inherit support from Chrome Android; caniuse lists Samsung Internet and Opera Mobile as unsupported. Not resolved here — treat Samsung Internet as unsupported until tested on a device. — [mdn/browser-compat-data NDEFReader.json](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/NDEFReader.json); contradicted by [caniuse web-nfc](https://caniuse.com/webnfc)
- [VERIFIED] Chrome's documentation: shipped in Chrome 89 for Android; scope limited to NDEF; low-level I/O (ISO-DEP, NFC-A/B, NFC-F), peer-to-peer and host card emulation are not supported; HTTPS and top-level frame only; permission must be requested during a user gesture; page must be visible; blocked when display is off or device locked; the reading event exposes `serialNumber` (empty string if the tag gives none); `makeReadOnly()` (Chrome 100+) is irreversible; `write()` can write a URL record. — [Chrome for Developers: NFC](https://developer.chrome.com/docs/capabilities/nfc)
- [VERIFIED] W3C Web NFC CG spec: interfaces are secure-context only; permission name "nfc"; NFC is suspended while the page is not visible; a tag that does not expose NDEF for reading or formatting fires `readingerror` with no serial number; an unformatted but NDEF-formattable tag is reported as an empty NDEF message (so `reading` fires, with serial number); serial numbers are usually stable UIDs but some tags have none or return a random number per read; supported tags are NFC Forum Types 1–5, with "MIFARE Standard" (Classic) optional and readable only on devices with NXP NFC hardware. — [Web NFC spec](https://w3c-cg.github.io/web-nfc/)
- [SNIPPET] WebKit's stated position (Jan 2020, webkit-dev) is that it opposes Web NFC and will not implement it; no newer position found; WWDC25/26 and Safari 26/27 release notes found in search do not mention it. — [webkit-dev](https://lists.webkit.org/pipermail/webkit-dev/2020-January/031007.html)

**Without any app (OS-level tag reading)**
- [VERIFIED] Apple: "iPhone XS and later support background tag reading." The system looks for an NDEF well-known URI ("U") record (first one if several); it shows a pop-up notification for each new tag and acts only after the user taps it; if locked, it asks the user to unlock first. — [Apple: Adding support for background tag reading](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading)
- [VERIFIED] Apple: background reading happens only while the iPhone is in use and is unavailable if the device has never been unlocked since boot, a Core NFC session is running, Wallet/Apple Pay is in use, the camera is in use, or Airplane mode is on. — [Apple](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading)
- [VERIFIED] Apple: supported URI types are website URLs (HTTP/HTTPS), mailto, sms, tel, FaceTime, Apple Maps and HomeKit setup; custom URL schemes are not supported; if no installed app claims the URL as a universal link, the system opens it in Safari. — [Apple](https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading)
- [VERIFIED] Android: devices poll for tags whenever the screen is unlocked and NFC is enabled. Since Android 16, a tag holding an http/https link triggers an ACTION_VIEW intent; from Android 17, such a tag surfaces an "open link" notification that the user must tap. Android 16 also added a per-app "Launch via NFC" allow-list. — [Android NFC basics](https://developer.android.com/develop/connectivity/nfc/nfc)
- [VERIFIED] Core NFC reads NDEF on NFC Forum tag types 1–5 (applying this list to background tag reading is INFERRED — the background-reading page does not enumerate tag types). — [Apple Core NFC](https://developer.apple.com/documentation/corenfc)

**From a native app**
- [VERIFIED] iOS Core NFC (iOS 11+; not in app extensions) lets an app read and write NDEF and talk to ISO 7816, ISO 15693, FeliCa and MIFARE tags. The framework page lists the `com.apple.developer.nfc.readersession.formats` entitlement and the `NFCReaderUsageDescription` Info.plist key among its topics. — [Apple Core NFC](https://developer.apple.com/documentation/corenfc)
- [INFERRED] That entitlement and usage string are required for an app to start a reader session (the overview page lists them but does not itself state the requirement). — [Apple Core NFC](https://developer.apple.com/documentation/corenfc)
- [VERIFIED] Core NFC's MIFARE family enum lists only unknown (generic ISO 14443-A), Ultralight, Plus and DESFire — MIFARE Classic is not listed. — [Apple NFCMiFareFamily](https://developer.apple.com/documentation/corenfc/nfcmifarefamily)
- [VERIFIED] EU/DMA opening: from iOS 17.4, EEA-established developers with Apple's HCE entitlement can do host-card-emulation transactions (payments, transit, keys, badges, event tickets) from native apps on iPhone XS+; this is card emulation toward a terminal, not tag reading, and nothing in it applies to web pages. — [Apple: HCE-based contactless transactions (EEA)](https://developer.apple.com/support/hce-transactions-in-apps/)
- [SNIPPET] iOS 18.1 added NFC & Secure Element APIs for in-app contactless transactions under a commercial agreement, entitlement and fees, in a list of non-EU countries (AU, BR, CA, JP, NZ, UK, US; CH from 18.2). — [Apple Newsroom](https://www.apple.com/newsroom/2024/08/developers-can-soon-offer-in-app-nfc-transactions-using-the-secure-element/), [Apple NFC & SE Platform](https://developer.apple.com/support/nfc-se-platform)
- [VERIFIED] Android native apps get the low-level tag ID (EXTRA_ID) and per-technology classes including MifareClassic and MifareUltralight, and can claim tags via intent filters or Android Application Records. — [Android NFC basics](https://developer.android.com/develop/connectivity/nfc/nfc)
- [SNIPPET] Example of what a festival's own app does: NFCtron (Czech cashless vendor) app lets attendees load a "chip" onto the phone and track balance/spending; Smukfest let attendees top up via the event app. — [App Store: NFCtron](https://apps.apple.com/cz/app/nfctron/id1595341751), [NXP blog](https://nxp.com/company/about-nxp/smarter-world-blog/BL-CASHLESS-TICKETLESS-EVENTS-BY-MIFARE)

**What is actually readable from a typical cashless wristband**
- [VERIFIED] In netzpolitik's test (Ultralight C, Glownet system) data was still on the chip weeks after the festival and a phone could read that data existed, but not in plaintext because the chip content was encrypted/protected; the article does not specify whether UID or balance were visible. The purchase log (what/when/where) was kept both on chip and with the organiser. — [netzpolitik.org](https://netzpolitik.org/2016/rfid-chips-bei-festivals-business-as-usual/)
- [VERIFIED] Balance location: Ticket Fairy's promoter guide says closed-loop vendors such as Intellitix, Tappit and Weezevent store the balance on the wristband chip so terminals can deduct offline. — [Ticket Fairy](https://www.ticketfairy.com/blog/cashless-at-scale-offline-fallback-strategies-for-large-festivals)
- [SNIPPET] Other vendors describe local writes to the wristband synchronised later, hybrid online/offline modes — [Weeztix](https://weeztix.com/blog/cashless-payments-systems-at-events) — or dual-write (tag + device cache, validated by a backend ledger) — [InEvent](https://inevent.com/en/products/cashless-payment-event-system.php).

### Inferences
- [INFERRED] Capability matrix for the hackathon:
  - Web page on iPhone (any browser): cannot read or write any NFC tag or wristband. The only NFC path is the OS opening the page from a URL tag.
  - Web page in Chrome on Android: can read/write NDEF tags after a button press and permission prompt; can obtain a tag serial number for NDEF or NDEF-formattable tags; cannot send any authentication or proprietary commands.
  - Web page in Samsung Internet / Firefox Android: assume no Web NFC (conflicting data for Samsung).
  - OS, no app: iPhone XS+ and Android open an https URL from an NDEF tag; iPhone always needs a tap on the notification, Android 17 too; older Android opens directly.
  - Native app: can talk to Ultralight/DESFire/ISO 7816 chips given the vendor's keys; that is what the festival's own app could do and a web page cannot.
- [INFERRED] A cashless wristband in the web app: on Android Chrome, an Ultralight/NTAG-family (Type 2) band would probably yield only its serial number (empty NDEF message); a DESFire band without an NDEF application, or a Classic band on a phone without NXP NFC hardware, would yield `readingerror`. Balance or account data is behind keys only the vendor holds. On iPhone nothing at all. Untested — depends on each band's configuration.
- [INFERRED] All iPhones first sold since late 2018 fall under "XS and later", so effectively every iPhone a young festival-goer carries in 2026 supports URL-tag reading; iPhone X/8 and older do not do it in the background.
- [INFERRED] On iPhone a tag tap fails silently while the Camera is open — exactly the state of a user who just tried the QR. Posters should say "close the camera, hold the top of the phone to the tag".
- [INFERRED] The page opened from a tag receives only the URL; it does not receive the tag UID on iPhone. Zone identity must be encoded in the URL itself (e.g. a path or query parameter per zone).
- [INFERRED] The DMA/iOS 17.4 and iOS 18.1 changes do not help a no-install web app in any way; they concern native card emulation.

### Gaps
- Not verified this session: behaviour of iPhone 7–X (manual NFC reader in Control Center), exact notification wording on iOS 26/27, and whether iPhone opens the link in Safari or the user's chosen default browser.
- Not verified: whether any non-WebKit browser engine available in the EU on iOS exposes Web NFC (no evidence found that one does).
- Samsung Internet Web NFC support is contradictory between MDN data and caniuse; needs a device test.
- UID behaviour of specific wristband chips (e.g. DESFire random-ID mode, 4-byte vs 7-byte UIDs) not sourced; only the W3C spec's general statement.
- No vendor documentation found describing byte-level layout or whether Glownet, Tappit, Billfold, Playpass store balance on-chip.
- "MifareClassic support is optional on Android" is stated by the W3C spec (NXP hardware only) but I did not open Android's advanced-NFC page to confirm.
- Android Host Card Emulation (phone acting as a card toward a terminal) was asked about but not researched this session; no Android HCE documentation was opened. Only the fact that Web NFC excludes HCE is sourced.

## 3. Security and legitimacy

### Takeaway
The cheapest wristband chips have publicly broken security (MIFARE Classic's Crypto-1 since 2008; a 2026 CVE documents cloning of Classic-compatible festival bands), which is precisely why a third-party project must not touch them: reading or copying someone's payment wristband, altering balances, or writing to it is out of bounds. The legitimate zone is narrow and sufficient: tags you bought, encoded and placed yourself, containing a public https URL.

### Cited Findings
- [SNIPPET] "Dismantling MIFARE Classic" (Garcia et al., Radboud University, ESORICS 2008) showed the secret keys of MIFARE Classic can be recovered due to weaknesses in the Crypto-1 cipher. — [Radboud paper PDF](https://sos.cs.ru.nl/applications/rfid/2008-esorics.pdf)
- [SNIPPET] The later "hardened" MIFARE Classic EV1 was also broken (Meijer and Verdult, 2015) and NXP recommends migrating away from Classic. — [Wikipedia: Crypto-1](https://en.wikipedia.org/wiki/Crypto-1)
- [SNIPPET] CVE-2026-4648: the CasfID cashless wristband system used at Resurrection Fest 2025 relied on MIFARE Classic-type chips (FM11RF08S); weak authentication allows key recovery, full read-out and copying of credentials to a rewritable chip, enabling impersonation of attendees and fraudulent use of their balance; CVSS 4.0 score 6.8; recommended fix is to stop using those chips. — [NVD](https://nvd.nist.gov/vuln/detail/cve-2026-4648), [INCIBE-CERT](https://www.incibe.es/en/incibe-cert/early-warning/vulnerabilities/cve-2026-4648)
- [VERIFIED] Privacy precedent: Berlin's data-protection authority criticised the security of RFID chips used at Berlin Festival 2015; netzpolitik documents that purchase histories stayed on the chip and with the organiser after the event, and that the vendor's consent text covered device identifiers and location data. — [netzpolitik.org](https://netzpolitik.org/2016/rfid-chips-bei-festivals-business-as-usual/)
- [VERIFIED] Web NFC deliberately excludes the low-level commands that such attacks need (no ISO-DEP/NFC-A raw I/O, no card emulation). — [Chrome for Developers](https://developer.chrome.com/docs/capabilities/nfc), [Web NFC spec](https://w3c-cg.github.io/web-nfc/)
- [SNIPPET] Kaspersky warns that public NFC tags can be reprogrammed or physically swapped to send users to phishing pages, and recommends locked/read-only tags. — [SecurityBrief UK](https://securitybrief.co.uk/story/kaspersky-warns-of-increasing-threats-from-tampered-nfc-tags)

### Inferences
- [INFERRED] Legitimate for a third party: buying blank NDEF tags, writing a public https URL, locking them, placing them with the venue's/organiser's permission; reading tags you own; letting users tap those tags.
- [INFERRED] Not legitimate without the organiser's and cashless vendor's explicit agreement: reading other people's wristbands, harvesting wristband UIDs as identifiers (a persistent per-person identifier — treat as personal data), attempting key recovery, copying a band to another chip, writing anything to a festival wristband, or emulating one. These interfere with a payment instrument and other people's data regardless of how weak the chip is.
- [INFERRED] A browser-only prototype is structurally unable to perform the attack classes above; the realistic risk for the team is reputational (appearing to "scan wristbands") and privacy-related, so the pitch should say explicitly that the app never touches the cashless chip.

### Gaps
- Relay attacks and UID-only cloning with rewritable-UID cards are well-known attack classes, but I fetched no source for them in this session; only the CVE's mention of copying to a rewritable chip is cited.
- No legal sources checked (Romanian Criminal Code provisions on unauthorised access and payment-instrument fraud, GDPR treatment of wristband UIDs); the legitimacy statements above are reasoning, not legal advice.
- No DEF CON/CCC talk specific to festival cashless was located.

## 4. Practical prototype options and costs (tag-with-URL vs printed QR)

### Takeaway
Blank NTAG213 stickers cost roughly €0.55–0.90 each in small quantities from EU specialist shops, falling to about €0.20 only at 1,000+ units (about 7 lei each in a 10-pack of NTAG215 on eMAG); they hold 144 bytes (ample for a short https URL), can be written from a phone and permanently locked. For a "tap to report this zone" poster the sensible design is QR as the universal baseline plus an NFC tag pointing to the same URL as a faster, works-in-the-dark extra — not NFC instead of QR.

### Cited Findings
- [VERIFIED] NTAG213/215/216: user memory 144/504/888 bytes; page lock bits make memory read-only (field-programmable); optional 32-bit password protection; ECC originality signature; NFC counter that increments on read and can be mirrored as ASCII into the NDEF message; 10-year data retention; 100,000 write cycles. — [NXP](https://www.nxp.com/products/NTAG213_215_216)
- [SNIPPET] Shop NFC (EU shop) NTAG213 stickers: single-unit list prices about €0.65–0.88 depending on format (Ø18/22/29 mm round, 26.5×42 mm, card-size), falling to about €0.18–0.39 at volumes of 1,000–10,000; VAT inclusion not confirmed. — [Shop NFC Ø29 mm](https://shopnfc.com/en/nfc-stickers/217-nfc-stickers-ntag213-round-o29mm.html), [Shop NFC Ø22 mm](https://www.shopnfc.com/en/nfc-stickers/364-nfc-stickers-ntag213-round-o22mm.html), [Shop NFC 26.5×42 mm](https://shopnfc.com/en/white-nfc-stickers/235-570-nfc-stickers-ntag213-27x42mm.html)
- [SNIPPET] d-logic webshop: blank NTAG213 sticker €0.55, €0.41 at 1,000. — [d-logic](https://webshop.d-logic.com/ntag213-stickers)
- [SNIPPET] eMAG (Romania): set of 10 NTAG215 25 mm tags listed at 70.27 lei (marketplace seller). — [eMAG](https://www.emag.ro/set-10-carduri-nfc-ntag215-alb-25mm-rfid-cj-ob-k0204-20260701-3090/pd/DB79VF2BM/)
- [SNIPPET] eBay.de: 10-pack of NTAG213 stickers about €7.26 plus about €1.72 shipping from China; DigiKey: about €1.82 for a single 25 mm label, excl. VAT. — [eBay.de](https://www.ebay.de/itm/354620906991), [DigiKey](https://www.digikey.ie/en/products/detail/sag/441170538-0107101/22081497)
- [SNIPPET] Third-party listings quote about 137 bytes usable NDEF capacity for NTAG213. — [NFC Maestro](https://arcade.pirillo.com/nfc-maestro.html)
- [SNIPPET] Shop NFC notes its standard hard PET tag does not work on metal surfaces. — [Shop NFC](https://shopnfc.com/en/nfc-hard-tags/206-nfc-tags-ntag213-in-pet-22mm.html)
- [VERIFIED] Writing from the web: Chrome on Android can write a URL record with `NDEFReader.write()` and permanently lock a tag with `makeReadOnly()` (Chrome 100+, irreversible). — [Chrome for Developers](https://developer.chrome.com/docs/capabilities/nfc)
- [SNIPPET] Writing from an app: NFC Tools (wakdev) reads/writes tags on iPhone and Android, has a permanent "Lock Tag" function for NTAG21x, and its developer suggests password protection when a reversible option is wanted. — [NFC Tools on Google Play](https://play.google.com/store/apps/details?id=com.wakdev.wdnfc), [wakdev guide](https://www.wakdev.com/en/knowledge-base/videos/how-to-protect-your-nfc-tags.html), [App Store](https://apps.apple.com/app/id1252962749)
- [VERIFIED] ID&C confirms the wristband form factor works the same way: NDEF-encoding a band lets a phone tap it to open a specific web page. — [ID&C](https://www.idcband.com/en-us/blog/how-do-rfid-wristbands-work/)
- [SNIPPET] QR tampering is documented at scale: Austin found fraudulent QR stickers on 29 of about 900 parking pay stations; UK cases used stickers impersonating a parking-payment brand. — [Route Fifty](https://www.route-fifty.com/cybersecurity/2022/02/think-twice-scanning-qr-code/362058/), [Netcraft](https://www.netcraft.com/blog/irl-quishing-scams-target-travelers), [CBC](https://www.cbc.ca/lite/story/1.7587253)
- [SNIPPET] NFC tags face the same substitution risk (physical swap more common than reprogramming); locked tags are the recommended mitigation. — [SecurityBrief UK](https://securitybrief.co.uk/story/kaspersky-warns-of-increasing-threats-from-tampered-nfc-tags)

### Inferences
- [INFERRED] Cost for a demo: 10–20 tags is roughly €5–15 (eMAG 10-pack ≈ 7 lei ≈ €1.40 per tag at about 5 lei/€; EU specialist shops cheaper per tag but add shipping time). AliExpress/eBay-from-China shipping will not arrive reliably before 12 Dec; order from eMAG or an EU shop.
- [INFERRED] NTAG213 is sufficient: a URL like `https://app.example/z/12` uses about 20–30 bytes of the 144; NTAG215 only matters for long URLs.
- [INFERRED] QR vs NFC tag for a zone poster:
  - Reach: QR works on every camera phone from a distance and from a screenshot/photo; NFC needs an NFC phone within a few centimetres (NXP's 100 mm is a best case; sticker antennas are much shorter range).
  - Steps on iPhone: QR = open camera, aim, tap banner; NFC = hold top edge to tag, tap banner (and fails if Camera/Wallet is open or Airplane mode is on). Roughly equal effort; NFC is not "zero-tap" on iPhone, nor on Android 17.
  - Darkness, rain, dirt: NFC is unaffected by light and works through a laminate or wet surface; QR needs light and a clean, undamaged print.
  - Cost: QR is free to print; NFC adds about €0.2–1.4 per point plus encoding time.
  - Tampering: both can be covered by a malicious sticker; an unlocked NFC tag can additionally be rewritten in place by any Android phone, so always lock. Mitigations for both: tag/QR behind laminate or inside the poster, visible short domain printed next to it, no credentials or payments ever requested on the landing page.
  - Authenticity: a static URL (QR or NFC) proves nothing about physical presence — it can be photographed/copied and shared. The NTAG counter mirror can append a tap counter to the URL but is not cryptographically protected.
  - Accessibility: NFC helps users who cannot easily aim a camera, but must be marked with a tactile/visible target; QR remains necessary for phones with NFC switched off.
  - Metal fences/poles/containers detune ordinary stickers; use on-metal tags or a non-metal backing.
- [INFERRED] Giving attendees their own cheap NFC wristband/sticker as a personal token is technically possible (tap opens a URL carrying a per-band ID) but is equivalent to a personal link and adds per-person hardware cost; it is not needed for voting/feedback and cannot be read by the web page on iPhone except through that URL-open path.

### Gaps
- Prices are search-snippet snapshots (undated listings); AliExpress, Amazon.de and nfc-tag-shop.de were not checked; no eMAG listing for silicone/fabric NFC wristbands surfaced, so wristband-format blank prices are unconfirmed.
- Exact maximum URL length on NTAG213 not sourced.
- Per-tap cryptographically unique URLs (NXP NTAG 424 DNA "SUN" feature) would address the copy/replay problem, but I did not fetch a source; treat as a lead only.
- No measured data found comparing tap vs scan speed or success rates in crowds.

## 5. Documented no-install experiences triggered by tapping an event wristband on the attendee's own phone

### Takeaway
I found the capability advertised by wristband makers (NDEF-encoded bands that open a web page when tapped on a phone) but no confirmed case of a major festival or cashless vendor (Intellitix, Glownet, Tappit, Weezevent, Billfold, Playpass) telling attendees to tap their payment wristband on their own phone to open a web flow. Documented attendee flows instead use a printed code on the band entered on a website/app, the festival's native app, or staff-held readers.

### Cited Findings
- [VERIFIED] ID&C states that NDEF encoding on a wristband lets a user tap their phone to the band to open a specific web page, and that NFC bands can be read by NFC smartphones. — [ID&C](https://www.idcband.com/en-us/blog/how-do-rfid-wristbands-work/)
- [SNIPPET] Consumer "NFC bracelet" vendors market bands whose chip opens a chosen link when held to a phone, pitched at events for lead capture; they advise testing each band before the event. — [Wavecnct](https://wavecnct.com/blogs/nfc-bracelets-how-do-they-work)
- [SNIPPET] Typical registration flow: attendee goes to the festival website/app and types the unique code printed on the wristband to link it to their booking. — [Tickts](https://tickts.co.uk/blog/nfc-tickets-wristbands-festivals)
- [SNIPPET] Wristbands are normally read by staff devices, e.g. Android handhelds running the Event Genius app at Afro Nation. — [RFID Journal](https://www.rfidjournal.com/?p=154167)
- [SNIPPET] Native-app precedent: NFCtron's app turns the phone into the payment "chip" and shows balance/spending; reviewers report scanning problems and slow balance updates. — [App Store: NFCtron](https://apps.apple.com/cz/app/nfctron/id1595341751)
- [SNIPPET] Older analysis argued wristbands beat phone NFC because not every attendee had an NFC phone. — [TechRadar](https://techradar.com/news/world-of-tech/rfid-wristbands-vs-nfc-smartphones-what-s-winning-the-contactless-battle-1167135)

### Inferences
- [INFERRED] The absence of "tap your cashless band on your phone" flows is consistent with section 2: cashless chips are not NDEF URL tags, iPhone web pages cannot read them, and vendors keep the chip closed. A festival that wanted this would have to add an NDEF URL record to its bands (possible on Ultralight/NTAG-family chips) — an organiser decision, not something a third-party web app can do.
- [INFERRED] For the hackathon the defensible precedent is NFC-on-poster / NFC merch (tag you own opens your URL), not "we read the festival wristband".

### Gaps
- Searched but found nothing for Tappit, Glownet, Intellitix, Weezevent, Billfold or Playpass "tap to register on your own phone" flows; vendor help centres were not individually opened, so absence is not proven.
- Search results hinted at NFC features at Osheaga and social-linking wristbands at Tomorrowland (titles only: [RFID Journal](https://www.rfidjournal.com/?p=74276), [Hypebot](https://www.hypebot.com/festival-wristbands-go-digital-payments-at-lollapalooza-social-networking-at-tomorrowland.md)); pages not read, so mechanism (attendee phone vs kiosk) unknown.
- No Romanian example found.
