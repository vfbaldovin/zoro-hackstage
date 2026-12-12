# Legal, privacy, hackathon-rule and music constraints for "Găsește-te în mulțime" (selfie face-search at festivals, RO/EU, Dec 2026)

Not formal legal advice. "Cited Findings" = read in a source this session. "Inferences" = my interpretation. "Gaps" = not verified this session (includes things I believe from background knowledge but did not re-check).
Caveat on quotes: hackstage.ai/rules, beach-please.ro/rules and the AI Act pages were read through a summarising fetch tool that returns short quote fragments; re-read the originals before quoting them to a juror. The EDPB text was extracted directly from the PDF and is quoted exactly, but it is the July 2019 consultation version (v1.0); the final v2.0 (29 Jan 2020) keeps the same examples with possibly shifted paragraph numbers.

## 1. Hackathon rules (hackstage.ai/rules): what 9.5 really says, and two other rules that hit the demo plan

### Takeaway
Art. 9.5 is not an absolute ban: it forbids entering real persons' personal data into AI tools "without a legal basis, per GDPR", so explicit opt-in consent is a rule-compliant route. The bigger demo risk is Art. 10.2 (participants may not film/photograph other people without their consent) and Art. 11.7 (organiser's own footage cannot be used by participants in their own name), which together undercut "film the room all day".

### Cited Findings
- Art. 9.5: "Participanții nu introduc date personale ale unor persoane reale în instrumente AI fără un temei legal, conform GDPR."; the article also says test runs should use fictional data (paraphrase by fetch tool) — [hackstage.ai/rules](https://hackstage.ai/rules)
- Art. 10.2 lists as prohibited conduct: "fotografierea sau filmarea, de către participanți, a altor persoane fără acordul acestora" — [hackstage.ai/rules](https://hackstage.ai/rules)
- Art. 11.7: participants consent to free promotional use of their image/voice/name by the organiser; "Evenimentul este fotografiat, filmat și poate fi transmis live."; rights in photos/recordings made by or for the Organiser "aparțin Organizatorului iar participantii nu le vor putea utiliza in nume propriu"; minors need a parent/guardian signed consent (Annex 3) for filming/image use — [hackstage.ai/rules](https://hackstage.ai/rules)
- Art. 9.1: no "muzică, imagini, voci, nume, mărci sau alte materiale" of artists and third parties without permission; exception for materials the Organiser provides, usable only for the Event — [hackstage.ai/rules](https://hackstage.ai/rules)
- Art. 9.2: "Este interzisă generarea cu AI a vocii, imaginii sau asemănării unei persoane reale (deepfake) fără acordul ei scris"; "Conținutul generat sau manipulat cu AI se marchează ca atare" — [hackstage.ai/rules](https://hackstage.ai/rules)
- Art. 9.3: data, materials and accesses provided by Organiser/partners are confidential. Art. 9.4: participants must respect the terms of use of AI tools and services they use — [hackstage.ai/rules](https://hackstage.ai/rules)
- Art. 5.2: all work during the Event; existing open-source/public libraries, frameworks, components allowed "cu respectarea licențelor acestora"; teams must list libraries, open-source components, datasets and AI tools used and which parts were AI-generated/assisted — [hackstage.ai/rules](https://hackstage.ai/rules)
- Art. 8.4: economic rights belong to team; Organiser has "un drept de opțiune exclusiv, valabil 12 luni de la data Evenimentului", price EUR 1,000 gross per project split equally — [hackstage.ai/rules](https://hackstage.ai/rules)
- The rules do not mention Discord. Official channel: email given at registration (Art. 14.6); contact hello@hackstage.ai (Art. 1.5); GDPR requests also to hello@hackstage.ai (Art. 11.6) — [hackstage.ai/rules](https://hackstage.ai/rules)

### Inferences
- 9.5 + GDPR: a locally-run face model is still an "instrument AI"; what makes it compliant is the legal basis (explicit consent, Art. 9(2)(a) GDPR), not the fact that it is local. Local/no-cloud is a strong supporting argument (no third-party recipient, no transfer, no training on the data, Art. 9.4 tool-terms irrelevant).
- 10.2 means the team should film only people who have individually agreed (a marked "filming corner", volunteers, own team), not pan across the room. A wide shot of the room would also put non-consenting participants' faces through the embedding model, which is exactly the scenario EDPB calls unlawful (section 2).
- 11.7 means the organiser's official photo/video of the hackathon cannot be used as demo corpus unless the organiser provides it as "materials for the Event" (9.1 exception) and says so in writing.
- 9.1 "licences must be respected" + 5.2 disclosure: a non-commercial model licence (InsightFace buffalo_l) is arguably fine for a hackathon demo but poisons "applicability" and the EUR 1,000 buy-option; use commercially-usable weights (section 8).
- 9.2 labelling: the clip is real footage, automatically selected and cut. Safest: add a small label such as "Montaj realizat automat cu AI din imagini reale" - it costs nothing and removes the argument.
- Safest demo options, ranked:
  1. Written OK from organiser (email) + a consent screen/QR for each juror and volunteer + footage filmed by the team only of consenting people in a marked zone + delete-on-stage at the end. Best demo, compliant with 9.5/10.2 if consents are real and recorded.
  2. Team members' own faces only (3 devs + friends who signed), footage shot by the team; jurors watch rather than upload. Zero third-party data; weaker "wow".
  3. Organiser-provided festival footage (9.1 exception) + only team/juror opt-in selfies. Requires the organiser to confirm in writing that the footage may be run through face recognition; bystanders in that footage are still a GDPR problem unless the design is opt-in-only indexing (section 2), so pair it with pre-selected clips showing only consenting people, or treat as fallback.
  4. Licensed stock crowd footage with model releases, or fully synthetic faces. Clean on 9.5 ("date fictive") but stock licences often prohibit biometric/ML use - check the licence; least convincing.
  5. CC-licensed real festival footage from the web: worst option. Copyright licence does not cover the personal data/image rights of the people in it; no consent from anyone; conflicts with 9.5 and looks like scraping.

### Gaps
- Whether a Discord server exists for participants (not in the rules). Whether Annex 3 or any annex adds data rules. Whether organiser will supply festival footage/music stems.
- Rules were read through a summariser; article texts beyond the quoted fragments are paraphrased.

## 2. GDPR: is a face embedding Art. 9 data, which basis works, and the bystander problem

### Takeaway
Yes: an embedding made to find one specific person is biometric data processed "for the purpose of uniquely identifying" (Art. 9), and the only realistic basis is explicit consent. EDPB says creating even a momentary template of a non-consenting person is unlawful, so indexing every face in crowd footage and matching later is the non-compliant architecture; the compliant one only ever templates enrolled people.

### Cited Findings
- EDPB Guidelines 3/2019 para 74-75: Art. 9 applies when biometric data is processed "for the purpose of uniquely identifying a natural person"; three criteria: nature of data (physical/physiological/behavioural characteristics), means ("resulting from a specific technical processing"), purpose (uniquely identifying) — [EDPB Guidelines 3/2019, consultation version](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf); final version page: [EDPB](https://www.edpb.europa.eu/documents/guideline/guidelines-32019-on-processing-of-personal-data-through-video-devices_ga)
- Footnote 16 quoting GDPR Recital 51: photographs are biometric data "only when processed through a specific technical means allowing the unique identification or authentication of a natural person" — [same](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf)
- Para 76: biometric recognition by private entities for their own purposes "will, in most cases, require explicit consent of all data subjects (Article 9 (2) (a))" — [same](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf)
- Example 6 (shop): "The system would be unlawful if it captures visitors or passer-by who have not consented to the creation of their biometric template, even if their template is deleted within the shortest possible period. Indeed, these temporary templates constitute biometric data processed in order to uniquely identify a person" — [same](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf)
- Para 83: in uncontrolled environments where faces of anyone in camera range are templated and compared with enrolled users, "an exception under Article 9 (2) GDPR is still needed for anyone captured by the camera" — [same](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf)
- Example 7 (hotel VIP): unlawful "unless all other guests monitored (in order to identify the VIPs) have consented". Example 8 (concert hall): controller "must set up clearly separated entrances; one with a biometric system and one without ... in a way that prevents the system from capturing biometric templates of non-consenting spectators" — [same](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf)
- Example 4: recognition "should be triggered by the data subject himself, for instance by pushing a button"; an alternative without biometrics must always be offered. Para 85: controller "shall not condition the access to its services to the acceptance of the biometric processing"; alternative "without restraints or additional cost" — [same](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf)
- Para 78: once match/no-match is obtained, intermediate templates made on the fly "are immediately and securely deleted"; enrolment templates kept only for the purpose, not archived. Para 86-89: minimise template content, prefer storage under user control/encrypted, separate templates from identity data, delete raw data — [same](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf)
- Para 79 + Example 5: mere detection/classification without templates to uniquely identify is not Art. 9 — [same](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf)
- EDPB Guidelines 05/2022 concern facial recognition in law enforcement; final version adopted 26 April 2023 per Taylor Wessing — [Taylor Wessing](https://www.taylorwessing.com/de/global-data-hub/2023/november---facial-recognition-technology-biometrics-and-monitoring/spanish-supervisory-authoritys-approach-to-biometrics); [EDPB press release](https://edpb.europa.eu/news/news/2022/edpb-adopts-guidelines-calculation-fines-guidelines-use-facial-recognition_bg)
- Vendor practice: Sportograf's event privacy notice (as published by Tough Mudder) relies only on "legitimate interests according to Art. 6 Para. 1 lit. f GDPR", never uses the word "biometric", and describes selfie search as an algorithm determining "anonymous and non-personal characteristics" of participants so images can be found later; gives a right to object; no retention period stated — [Sportograf policy on toughmudder.com](https://toughmudder.com/?p=47797)
- Consent that is a condition of getting a ticket is not freely given (Art. 7(4)) per a 2026 commentary — [gdprlocal.com](https://gdprlocal.com/?p=134236)

### Inferences
- Sportograf's "anonymous characteristics / legitimate interest" position is hard to square with EDPB Example 6 and para 83 (pre-computing face features of every participant so they can be found later is template creation for unique identification). It shows market practice exists, not that it is safe; do not copy it. A challenger who knows the EDPB text will win that argument.
- Detection is not the problem; embedding is. Face detection (bounding boxes) and non-identifying processing (blur, crop, motion/energy scoring, beat detection) on crowd footage stay outside Art. 9 (para 79). The Art. 9 line is crossed when an identity embedding is computed for a face.
- "Index at query time, compare-and-discard" does NOT fix the bystander issue under EDPB's reading: computing a bystander's embedding to compare with the selfie is still a "temporary template" (Example 6). It reduces risk (no persistent database, no re-identification later) and is the minimum, but is not a clean answer.
- Cleanest designs, best first:
  A. Enrolled-zone capture (EDPB concert-hall logic): a "Fan Cam" spot / photo gantry / roaming photographer where only people who scanned a QR and consented are filmed. Every face in that footage is a consenting person. This is also the right hackathon demo.
  B. Non-biometric pre-filter + opt-in match: locate the candidate footage without faces (wristband/RFID/QR check-in at a camera zone, time+location self-declaration "I was at front-left during artist X at 22:10", ticket zone), then run face matching only on that narrow slice, in RAM, discarding non-matching embeddings immediately, never persisting or logging them; all other faces in the exported clip blurred or cropped out. Still some residual bystander templating - call it mitigated, not eliminated; needs DPIA.
  C. Full-festival embedding index of all faces: avoid. This is the Example 6/7 architecture and also the worst story under AI Act Annex III (section 4).
- Consent must be: explicit, specific to "face matching", separate from ticket T&Cs, not a condition of entry, revocable with one tap, and with a non-biometric alternative (e.g. browse by time/stage). A ticket clause "you may be filmed" covers image use for promotion, not biometric matching.
- Roles at a real festival: organiser (footage owner) is most likely controller or joint controller with the product company; a DPIA is mandatory in practice (Art. 35; every enforcement case in section 3 turns on it); Art. 28/26 contract needed. For the hackathon, the team is the controller for the demo.
- Retention design: selfie + selfie embedding deleted on clip delivery or within 24 h (festival: at most end of festival + N days, stated up front); non-matching embeddings never written to disk; consent log (timestamp, version of text, pseudonymous ID) kept separately as proof (Art. 7(1)); generated clips kept until user deletes or 30 days.
- What to say when challenged (short): "We treat the face vector as special-category biometric data. Basis is explicit consent under Art. 9(2)(a), given per person on a separate screen, revocable in one tap. Matching is triggered by the user, runs locally, no cloud, no training. We only compute face templates in footage from opt-in zones, so we do not template bystanders - that follows EDPB Guidelines 3/2019, concert-hall example. Selfie and vector are deleted after the clip is produced. In production the organiser is controller, we are processor, with a DPIA before launch."

### Gaps
- GDPR article texts (Art. 4(14), 9(1), 9(2)(a), 7, 35) were not re-fetched from EUR-Lex this session; they are referenced via the EDPB guidelines. Canonical text: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Could not open sportograf.com/privacy (empty response); the Tough Mudder-hosted copy may be older than Sportograf's current policy. Privacy policies of Waldo, GeoSnapShot, Memzo not retrieved - no evidence either way on how they justify indexing.
- Did not verify paragraph numbering in final v2.0 of Guidelines 3/2019. Did not read Guidelines 05/2022 text (law-enforcement scope, limited direct relevance).
- No DPA decision found specifically on "find my photos" face search at festivals or races.

## 3. Enforcement cases and the Romanian DPA

### Takeaway
No festival-specific decision was found, but the pattern is consistent: regulators sanction biometric systems for missing/weak DPIAs, lack of necessity and capturing non-consenting people, and even opt-in stadium facial recognition has been fined in Spain. ANSPDCP has acted against biometrics mainly in employment contexts.

### Cited Findings
- Spain, Osasuna: AEPD sanctioned the club for opt-in facial recognition access at El Sadar, EUR 200,000, ban on further use and deletion of biometric data — [Biometric Update, Jan 2025](https://www.biometricupdate.com/202501/biometrics-in-live-event-venues-face-pushback-from-privacy-regulators)
- Spain, GSMA/Mobile World Congress: EUR 200,000 for failing to carry out a proper DPIA for facial-recognition check-in; assessment called "merely nominal" — [TechCrunch](https://techcrunch.com/2023/05/08/gsma-mwc-aedp-gdpr-dpia-fine/)
- Spain, LaLiga: fined EUR 1 million over a DPIA failure for a facial recognition/biometric system — [Pinsent Masons](https://www.pinsentmasons.com/out-law/news/data-protection-warning-stadiums-biometric-features); CMS tracker mentions EUR 1m and EUR 600k fines against Spanish football bodies — [CMS](https://cms.law/en/int/publication/gdpr-enforcement-tracker-report/individuals-and-private-associations)
- Spain, Mercadona: EUR 2,520,000 (27 July 2021, PS/00120/2021) for in-store facial recognition in 48 shops to detect banned individuals; system captured faces of all customers including children and employees — [Hunton](https://www.hunton.com/privacy-and-cybersecurity-law-blog/spanish-dpa-fines-supermarket-chain-2520000-eur-for-unlawful-use-of-facial-recognition-system); [Enforcement Tracker](https://www.enforcementtracker.com/ETid-777)
- Sweden, Skellefteå school: SEK 200,000 for a facial-recognition attendance pilot in one class; violations of Art. 5, 9, 35, 36 — [EDPB news](https://edpb.europa.eu/news/national-news/2019/facial-recognition-school-renders-swedens-first-gdpr-fine_sv); [IMY](https://imy.se/en/about-us/arkiv/nyhetsarkiv/facial-recognition-in-school-renders-swedens-first-gdpr-fine)
- Netherlands, Clearview AI: EUR 30.5 million (decision dated 16 May 2024), no legal basis and breach of Art. 9 for biometric processing, plus transparency failures — [EDPB news](https://www.edpb.europa.eu/news/dutch-supervisory-authority-imposes-a-fine-on-clearview-because-of-illegal-data-collection-for_en)
- Italy, Rome Olympic Stadium: system reportedly captured seven photos of every spectator 2021-2025; under investigation — [Pinsent Masons](https://www.pinsentmasons.com/en-gb/out-law/news/venues-face-growing-scrutiny-facial-recognition-technology)
- Romania: ANSPDCP issued a warning (2026) to a company that wanted facial-recognition access control for employees, citing lawfulness/necessity and recommending a less intrusive solution — [StartupCafe](https://startupcafe.ro/gdpr-2026-o-firma-a-primit-avertisment-de-la-anspdcp-dupa-ce-a-vrut-sa-introduca-in-sediile-sale-un-sistem-de-recunoastere-faciala-pentru-angajati-96180)
- Romania: fine of 26,236 lei (EUR 5,000) for fingerprint time-tracking, Art. 5(1)(c) with Art. 9, and order to replace with non-biometric system — reported by StartupCafe per search summary — [StartupCafe](https://startupcafe.ro/?p=19463)

### Inferences
- Lessons for the pitch: (1) have a DPIA outline on a slide - the absence of one is the most common fine ground; (2) show necessity/proportionality (voluntary entertainment feature, opt-in zone, alternative offered); (3) never capture everyone to find a few.
- Osasuna shows opt-in alone is not a shield when the DPA finds the biometric route unnecessary versus alternatives. A fun, optional, user-initiated "find my clip" feature is more defensible than access control, but the necessity question will be asked.
- ANSPDCP has a cautious, necessity-focused line; no published ANSPDCP position on consumer face-search was found.

### Gaps
- Exact legal grounds in the Osasuna decision not read (secondary source only). The Swedish DPA's reasoning on why pupils' consent was invalid (dependency) is my recollection, not confirmed by the sources retrieved.
- No Dutch football-club or festival facial-recognition decision retrieved. No ANSPDCP guidance document on facial recognition retrieved (dataprotection.ro pages appeared in search but were not opened).

## 4. EU AI Act as applicable in December 2026

### Takeaway
User-initiated selfie matching against opt-in footage is best characterised as biometric identification with the person's active involvement (or 1:N search limited to consenting people), not "remote" biometric identification and not a prohibited practice; the Annex III high-risk regime was postponed to 2 December 2027 anyway. The architecture that indexes all crowd faces is the one that drifts toward "remote biometric identification" (high-risk from Dec 2027).

### Cited Findings
- Definitions (Art. 3): biometric verification = "the automated, one-to-one verification, including authentication, of the identity of natural persons"; remote biometric identification system = "an AI system for the purpose of identifying natural persons, without their active involvement, typically at a distance"; deep fake = "AI-generated or manipulated image, audio or video content that resembles existing persons" (fragments) — [artificialintelligenceact.eu Art. 3](https://artificialintelligenceact.eu/article/3/)
- Annex III point 1: biometrics "in so far as their use is permitted under relevant Union or national law": (a) remote biometric identification systems, excluding systems "intended to be used for biometric verification" whose "sole purpose" is confirming a person is who they claim to be; (b) biometric categorisation by sensitive attributes; (c) emotion recognition — [artificialintelligenceact.eu Annex III](https://artificialintelligenceact.eu/annex/3/)
- Recital 17: RBI defined functionally, identification without active involvement, typically at a distance; verification/authentication excluded — [Recital 17](https://artificialintelligenceact.eu/recital/17/)
- Commission high-risk guidelines focus on distinguishing "remote" identification from uses requiring active and conscious involvement of individuals — [Hogan Lovells](https://www.hoganlovells.com/en/publications/european-commission-publishes-long-awaited-guidelines-on-high-risk-ai-systems)
- Digital Omnibus on AI is adopted and in force as Regulation (EU) 2026/1744: Annex III high-risk obligations moved from 2 Aug 2026 to 2 Dec 2027; Annex I product-embedded to 2 Aug 2028; Art. 50(2) grace period to 2 Dec 2026 for generative systems placed on the market before 2 Aug 2026; new prohibitions (nudifier/NCII, CSAM) apply from 2 Dec 2026 — [Orrick, July 2026](https://www.orrick.com/en/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes); [Gibson Dunn](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement)
- Sources conflict on adoption date (29 June, 1 July or 8 July 2026); one says entry into force 27 July 2026 — [Loyens & Loeff / search summary](https://www.loyensloeff.com/fr/insights/news--events/news/eu-ai-act-key-amendments-adopted-under-digital-omnibus-package/); [Addleshaw Goddard](https://www.addleshawgoddard.com/link/af39a9d031ef435783624cfc029d00b4.aspx)
- Commission guidelines on prohibited practices exist (Feb 2025) — [Commission](https://digital-strategy.ec.europa.eu/en/pages/ai-act-guidelines-prohibitions); [Orrick summary](https://www.orrick.com/en/Insights/2025/04/EU-Commission-Publishes-Guidelines-on-the-Prohibited-AI-Practices-under-the-AI-Act)

### Inferences
- Prohibited practice? No, on the intended design. The Art. 5 facial-database prohibition targets untargeted scraping of facial images from the internet or CCTV to build recognition databases; a consented selfie plus official event footage of opt-in zones is neither untargeted nor scraped. Risk flag: bulk-embedding all faces from general festival cameras starts to look like building a face database from camera footage - another reason to avoid design C. The real-time RBI prohibition concerns law enforcement in public spaces - not this use.
- High-risk? The opt-in, user-triggered flow has "active involvement" of the person and the gallery contains only consenting enrolled people, so it should fall outside "remote" biometric identification. It is strictly 1:N (one selfie vs. many faces), so it is not pure "verification"; the argument rests on "not remote / active involvement", not on the verification carve-out. With a full-crowd index, bystanders are identified-against without involvement, which is the RBI pattern. Either way, Annex III duties do not bite until 2 Dec 2027.
- What applies in Dec 2026 to this product: Art. 5 prohibitions (since 2 Feb 2025), AI literacy (Art. 4), and Art. 50 transparency (original application date 2 Aug 2026). GDPR is the binding constraint, not the AI Act.
- Art. 50 labelling: the clip is authentic footage, automatically selected/trimmed/cut to a beat. That is not content "that resembles existing persons" falsely appearing authentic, and standard/assistive editing that does not substantially alter the content is outside the deepfake disclosure duty. So no legal labelling duty on the conservative reading, provided no generative fill, face enhancement, AI upscaling of faces or synthetic crowd is added. Hackathon rule 9.2 is broader ("generat sau manipulat cu AI"), so label anyway.
- Art. 50(3) (deployers of emotion recognition / biometric categorisation must inform people) is not triggered if the system does no emotion or attribute inference. Do not add "detect happiest moment via facial emotion" without re-checking; use audio energy/motion instead.

### Gaps
- Art. 5(1)(e), Art. 50(2)-(4) and Art. 113 exact texts not re-fetched this session (canonical: https://artificialintelligenceact.eu/article/5/, /article/50/, /article/113/). Orrick does not state the general Art. 50 application date; I rely on the original 2 Aug 2026 date being unchanged except for the 50(2) grace period - verify.
- The Commission's (draft) guidelines on Annex III classification, section on point 1(a), not read; no source found addressing "find my own photos" services explicitly ([draft seen in search](https://www.dirittobancario.it/wp-content/uploads/2026/05/Draft-Guidelines-on-the-classification-of-high-risk-AI-Annex-III.pdf)).
- Whether the Omnibus changed biometric-verification wording or AI-literacy duties: not confirmed.

## 5. Minors (14-17), Romanian consent age, image rights and festival T&Cs

### Takeaway
Romania's digital-consent age is 16, and Beach, Please! admits attendees from 14, so a real product needs an age gate: 16+ self-consent, under 16 only with verified parental consent or (simpler) excluded. Festival T&Cs give the organiser broad image/promo rights but say nothing that amounts to consent for biometric matching.

### Cited Findings
- Romania's age of digital consent under GDPR Art. 8 is 16; no national-specific law lowers it — [Bird & Bird](https://childreninthedigitalworld.twobirds.com/home/romania); [White & Case](https://www.whitecase.com/insight-our-thinking/gdpr-guide-national-implementation-romania)
- A "Digital Age of Majority" bill requiring parental consent for under-16s was approved by the Romanian Senate on 6 Oct 2025; enactment status not confirmed — [CMS](https://cms.law/en/rou/legal-updates/romania-approves-draft-law-creating-stricter-rules-for-protecting-children-online)
- Beach, Please! rules (English version; Romanian prevails per art. 19.7), organiser Urban Nights S.R.L. (art. 1.1): art. 5.1 "Minors under 14 are not allowed access to the Festival."; art. 5.2 under 15 only accompanied by parent/guardian; art. 5.3 older minors may attend alone with a signed Parental Consent Declaration — [beach-please.ro/rules](https://beach-please.ro/rules)
- Same rules, image: art. 9.1 "Participants acknowledge and agree that they may appear in these materials without any financial or other claims" and organiser "may use them in advertising campaigns without offering Participants financial or other compensation"; art. 9.5 organiser may record the whole festival and publish it; art. 9.2-9.3 participants may film only for personal purposes and may not otherwise use recordings without organiser consent; art. 10.2 surveillance-camera data processed throughout the perimeter — [beach-please.ro/rules](https://beach-please.ro/rules)
- HACKSTAGE itself requires parent/guardian signed consent for filming minors (Art. 11.7 / Annex 3) — [hackstage.ai/rules](https://hackstage.ai/rules)

### Inferences
- The T&C image clause is a contractual acknowledgement for promotional footage. It is bundled with ticket purchase, so it cannot serve as explicit, freely given consent for biometric processing (Art. 7(4), EDPB para 85). The product needs its own consent layer.
- Under-16s: Art. 8 strictly covers consent to information-society services; for special-category data of minors a DPA will expect parental authorisation regardless. Practical product rule: self-declared 16+ checkbox plus, at festivals that already collect a Parental Consent Declaration, add an optional biometric line to that form for 14-15 (and arguably all minors). For the hackathon: adults only.
- Bystander minors in exported clips are an extra reason to blur/crop non-users.
- A fan posting a clip showing other identifiable people is the fan's own publication, but the product generates it; default-blur of other faces reduces Civil Code image-right exposure for the operator.
- Note: Beach, Please! organiser entity in its rules is Urban Nights S.R.L., not Selly Media Network SRL - relevant when asking "who is the controller of festival footage".

### Gaps
- Romanian Civil Code art. 73-74 (right to own image; prohibition on capturing/using a person's image without consent) and art. 76 (presumed consent when the person makes the data available in connection with a public activity) were NOT verified this session; recalled from background knowledge. Check on https://legislatie.just.ro before citing.
- Law 190/2018 specific provisions on biometric data (I recall art. 3 restricts biometric/genetic/health data for automated decision-making or profiling without explicit consent) not verified.
- Romanian-language Beach, Please! text and Untold T&Cs not retrieved.

## 6. Music: burned-in song vs. silent clip + official sound

### Takeaway
Export a silent (or licensed-placeholder) beat-cut clip and have the fan attach the official sound inside TikTok/Instagram; burning the master into the file needs sync/master/publishing clearance, risks muting or removal, and no evidence was found that it counts toward the official sound's video total. No documented way was found for a third-party app to pre-select a TikTok sound; Instagram has an Audio API for Reels limited to Meta-cleared audio.

### Cited Findings
- TikTok Content Sharing Guidelines (Content Posting API): app must show "By posting, you agree to TikTok's Music Usage Confirmation." before publish; apps must "not superimpose or otherwise include any brand name, logo, watermark, other promotional branding" on shared content; user must expressly consent before upload, see a preview, and manually choose privacy level; unaudited API clients are restricted to private-visibility posts and to 5 users per 24 h; the page does not address attaching/selecting a sound — [TikTok for Developers](https://developers.tiktok.com/doc/content-sharing-guidelines)
- Direct Post has commercial-content toggles (brand_organic_toggle for own business, brand_content_toggle for paid partnership) — [TikTok Direct Post reference](https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post)
- For photo posts the API has auto_add_music (recommended music, user can change later in TikTok) — [TikTok photo post reference](https://developers.tiktok.com/doc/content-posting-api-reference-photo-post)
- Share Kit supports sharing video, multi-video and multi-image into TikTok, where the user continues editing; product page mentions sharing hashtags — [Share Kit Android quickstart](https://developers.tiktok.com/docs/en/share-kit-android-quickstart-v2); [Share Kit product page](https://developers.tiktok.com/products/share-kit)
- TikTok Sound Kit lets creators/artists bring original sounds from third-party apps into TikTok (sound in, not selecting an existing TikTok sound) — [TikTok Newsroom](https://newsroom.tiktok.com/en-us/share-sounds-and-login-with-tiktok-through-all-new-developer-kits)
- Third-party aggregator docs (not official) describe posting TikTok videos with a Commercial Music Library song_clip_id set at creation — [bundle.social](https://info.bundle.social/api-reference/platforms/tiktok-music)
- TikTok: business accounts only see the Commercial Music Library; general-library songs are "not pre-cleared for commercial content" — [TikTok Business help](https://ads.tiktok.com/resources/help/article/how-to-use-the-commercial-music-library); [TikTok business blog](https://ads.tiktok.com/business/en-US/blog/audio-library-royalty-free-music)
- TikTok fingerprints uploaded audio against copyrighted tracks; muted videos can sometimes be repaired via "Change sound" (vendor sources, non-authoritative) — [Mubert guide](https://mubert.com/blog/how-to-add-music-to-tiktok-videos-without-getting-muted-2026-guide)
- Instagram: licensed audio from the library "must be attributed or linked to the artist and include the name of the track"; muted reels prompt the user to replace audio — [Instagram Help](https://help.instagram.com/iphone-app/329208821595430)
- Instagram Audio API lets apps search and attach audio to Reels via content publishing, only on the Facebook Login path, only audio authorised for third-party use — [Meta developers](https://developers.facebook.com/docs/instagram-platform/content-publishing/audio-api/)
- Instagram "Sharing to Reels" intents (iOS/Android) take a background video and optional sticker (JPG/PNG); no audio parameter documented — [Meta iOS](https://developers.facebook.com/docs/ios/sharing-to-reels-instagram/); [Meta Android](https://developers.facebook.com/docs/android/sharing-to-reels-instagram)
- A Pex analysis discusses uploads with embedded music carrying their own sound IDs rather than the official one — [Pex](https://pex.com/blog/sound-id-fraud-on-tiktok-exposing-how-uploaders-avoid-copyright-claims/) (title/summary only, article not read)

### Inferences
- Burned-in audio: the product (a business) would reproduce and distribute the master and the composition inside a new audiovisual work. That needs the master owner's and the publisher's (UCMR-ADA/author) authorisation; the platforms' user-facing music licences cover users picking sounds in-app for personal content, not a third-party service pre-syncing commercial masters. Consequences: possible mute/takedown, and the video likely sits under an "original sound" rather than the official sound page.
- Silent + in-app sound: the platform licence covers the use, the video is attached to the official sound and counts toward it (the label's actual KPI), and no rights are needed by the product. Technical trick: cut to the beat grid of the exact segment the official TikTok/IG sound uses, start the clip at the sound's offset 0, and show the fan "1. Tap Add sound 2. Search <title>" plus a link to the sound page. Optionally include a very low-volume or no audio track so the edit still makes sense.
- What the master-owning label (Global Records for its artists) can legitimately do: license its own masters to the product; supply the official sound link/ID per track; run it as an official campaign. It still does not by itself hold publishing for co-writers or other labels' artists; per-track check needed. On TikTok, branded/commercial posts are meant to use CML music, so campaign framing (fans' personal posts vs. brand content) matters.
- Hackathon demo: Art. 9.1 bans artists' music unless organiser-provided. Use an organiser-provided track if offered in writing; otherwise a CC0/royalty-free track or a track made by the team, and say "in production: silent export + official sound".
- TikTok Content Posting API is impractical for a 2-day demo (audit needed for public posts; no watermark allowed). Use the OS share sheet / Share Kit or simply download + manual post.

### Gaps
- No authoritative source found on whether a video with pre-embedded commercial audio is matched to and counted under the official sound on TikTok or Instagram. Treat "it will not count" as likely but unverified.
- No official TikTok documentation found for a Share Kit/Content Posting parameter that pre-selects an existing sound for video posts, nor for a "use this sound" deep link; the tiktok-share-kit-overview URL returned 404. Third-party claims about song_clip_id are unverified against TikTok docs.
- TikTok Music Usage Confirmation text and Meta's Music Guidelines not read directly.

## 7. Open-source face model licences (for "applicability" and the buy-option)

### Takeaway
Do not build on InsightFace's buffalo_l/antelopev2 weights (non-commercial); use AuraFace (Apache-2.0 recognition weights) with a non-InsightFace detector, or OpenCV Zoo YuNet + SFace, and declare them under Art. 5.2.

### Cited Findings
- InsightFace: library code is MIT, but pretrained models (downloaded manually or automatically) are for non-commercial research only; commercial licences are sold for buffalo_l, antelopev2, buffalo_s, buffalo_m — [InsightFace README](https://raw.githubusercontent.com/deepinsight/insightface/HEAD/README.md); [InsightFace licensing page](https://www.insightface.ai/solutions/face-recognition-licensing)
- AuraFace-v1 (fal): model card lists licence apache-2.0, intended as commercially usable open face recognition — [Hugging Face model card](https://huggingface.co/fal/AuraFace-v1/blob/main/README.md); [intro blog](https://huggingface.co/blog/isidentical/auraface)
- Caveat: AuraFace packs bundle an SCRFD detector from InsightFace's model zoo that stays non-commercial; replace the detector — [Mixpeek model page](https://mixpeek.com/models/auraface-v1.md)
- One vendor benchmark: AuraFace 0.927 recall@1 vs 0.976 for buffalo_l on the same set (single source, indicative only); AuraFace outputs 512-d vectors — [Mixpeek](https://mixpeek.com/models/auraface-v1.md); [Mixpeek buffalo_l](https://mixpeek.com/models/insightface-buffalo-l.md)
- OpenCV YuNet (detector) + SFace (128-d recogniser) described as the commercial-friendly Apache-2.0 alternative (third-party redistribution page) — [Hugging Face mudler/face-detect-gguf](https://huggingface.co/mudler/face-detect-gguf)

### Inferences
- Recommended stack to state on the slide: YuNet (detector) + AuraFace or SFace (embeddings), all local via ONNX Runtime/OpenCV; "no InsightFace model-zoo weights".
- Training-data provenance of any face model (web-scraped celebrity datasets) is a reputational question a sharp juror may raise; answer: weights only, no dataset used or redistributed, licence permits commercial use.

### Gaps
- OpenCV Zoo licence files for YuNet/SFace not opened directly (https://github.com/opencv/opencv_zoo). dlib face-recognition model licence, FaceNet (facenet-pytorch, VGGFace2/CASIA-trained weights) and DeepFace wrapper/model licences not verified this session.

## 8. Ready-to-use Romanian wording (drafts; interpretation, not sourced text)

### Takeaway
Use a separate, explicit consent screen for face matching, and send the organiser a short written question by email (the rules name email, not Discord, as the official channel), reusing the same text on Discord if a server exists.

### Cited Findings
- Design requirements these drafts implement: explicit consent, user-triggered, alternative without biometrics, immediate deletion of templates — [EDPB Guidelines 3/2019](https://www.edpb.europa.eu/sites/default/files/consultation/edpb_guidelines_201903_videosurveillance.pdf); legal-basis condition and consent-to-film rule — [hackstage.ai/rules](https://hackstage.ai/rules)

### Inferences
- Consent screen (demo):
  "Găsește-te în mulțime - acord pentru recunoaștere facială
  Ca să te găsim în filmările făcute azi de echipa noastră, transformăm selfie-ul tău într-un cod numeric al feței (date biometrice) și îl comparăm doar cu filmările din zona marcată «Fan Cam».
  - Totul rulează local, pe laptopul echipei. Nimic nu ajunge în cloud și nu antrenăm niciun model cu datele tale.
  - Selfie-ul și codul feței se șterg imediat după generarea clipului, cel târziu la finalul prezentării.
  - Clipul îl primești tu; nu îl publicăm.
  - Poți refuza sau te poți răzgândi oricând (butonul «Șterge-mi datele»). Fără acord poți vedea demo-ul cu fețele echipei.
  [ ] Am peste 18 ani și sunt de acord în mod expres cu prelucrarea datelor mele biometrice în scopul de mai sus.
  [Sunt de acord] [Nu, mulțumesc]
  Operator: echipa <nume>, <email>."
- Filming-zone sign: "Zonă Fan Cam - aici filmăm pentru demo-ul nostru. Intră în cadru doar dacă ești de acord să fii filmat(ă). Detalii: <QR>."
- Product version changes: age line "Am cel puțin 16 ani" (or parental flow), retention "până la finalul festivalului + 7 zile", controller = organiser, link to full notice, non-biometric alternative ("Caută după scenă și oră").
- Question to organisers (email to hello@hackstage.ai; same text for Discord):
  "Salut! Suntem echipa <nume>. Lucrăm la o funcție prin care un fan își încarcă un selfie și primește un clip cu el din filmările evenimentului. Avem trei întrebări legate de Art. 9.1, 9.5 și 10.2:
  1. Pentru demo vrem să folosim recunoaștere facială rulată local (fără cloud), doar pe persoane care își dau acordul expres pe ecran (membrii echipei și jurații/voluntarii care vor). Confirmați că acordul expres este un temei acceptat în sensul Art. 9.5?
  2. Putem filma noi, într-o zonă marcată, doar persoanele care acceptă? Sau puteți pune la dispoziție materiale video ale Organizatorului pe care avem voie să le prelucrăm astfel?
  3. Puneți la dispoziție o piesă (sau un fragment) pe care o putem folosi în demo? Dacă nu, folosim muzică royalty-free.
  Ștergem toate datele la finalul prezentării. Mulțumim!"
- Other things to ask before the event: are any jurors/participants minors; may the consent QR be shown on the pitch screen; does the EUR 1,000 option (Art. 8.4) cover only event code; is a festival-footage dataset with releases planned for the challenge.

### Gaps
- Wording is a draft by a non-lawyer; have someone with Romanian data-protection practice glance at it before production use.
