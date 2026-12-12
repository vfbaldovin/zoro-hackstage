# InFrame: the 24h plan (crowd uploads + opt-in face search)

*InFrame* is a working name. Rename it freely.

Build on Saturday 12 December 2026, demo on 13 December, challenge **04 "Live & festivals"**. Hours are counted from the hackathon start (H0). This plan replaces Crowd Pulse for this build; the earlier plans stay in the folder as backups.

**Decisions already made (your answers):**

- Hackathon only.
- Uploads are private by default: only the uploader and the opted-in people found in them see them.
- A no-install web app, native app only later.
- Pitched under Live & festivals.
- **Demo surface:** our module runs as a tab inside the "Peach Please" mock of the festival app, and also opens on its own from a QR. Peach Please is the team's parody of the Beach, Please! app, drawn from screenshots.

> **Read first (added 12:15, after reading the team repo `vfbaldovin/zoro-hackstage`).** This plan was written before reading `jurnal/DECIZII.md`. Where they disagree, the team decisions stand until the team changes them:
>
> - **Face matching engine:**
>   - This plan uses AWS Rekognition; the team rule is local recognition on Virgil's Mac (OpenCV YuNet + SFace), no external service.
>   - What carries over whatever the engine: match only against enrolled people, one code path for new uploads and late enrolment, bystander blur, delete my face.
> - **Challenge:** the repo README targets JACKPOT; this plan says 04 Live & festivals.
> - **Product:** the team builds a personal aftermovie, while this plan delivers a private inbox of photos and frames. The inbox and the live "You're in a new photo" alert can feed the aftermovie.
> - **Minors:**
>   - The team allows face search from 16, with rules (`docs/domain/minori.md`); this plan says 18+.
>   - At the demo, both say adults only.
> - **Claude for scene labels** would send photos with faces to an external API. Check it against the team's "no external service" rule before using it.
> - **New for the team:**
>   - §3: place and time for camera-app uploads.
>   - §2: ideas.
>   - §9: legal questions.
>   - §10: the camera cost answer.

## 0. The idea in one paragraph

At a festival, 150,000 phones film the same night, and you appear in hundreds of strangers' photos and videos that you will never see. InFrame is a no-install web app: everyone can upload what they shoot, and anyone who **chooses** to take a live selfie gets every photo and video they appear in, delivered privately, within seconds. If you don't enrol, you can't be searched: no face template is ever stored for you. Every upload also gets a place and a time, from the file, its sound, its picture or one tap from the uploader, so the festival gets a live map of where the best moments happened. Most of it is shot earlier with the phone's own camera app, so the plan doesn't depend on live sensors.

**Pitch line:** "Every photo of your night, from everyone's phone. Only if you say so."

**What already exists, and what's new here:**

- **Selfie photo finders aren't new.** Kamero, Pic-Time, GeoSnapShot and Waldo all let guests find photos with a selfie, but over *official photographers'* photos. Waldo is the closest: private galleries plus an optional alert when you appear in a new photo.
- **Crowd multi-angle video was tried and died.** Vyclone (2012–16) combined clips from nearby phones by GPS and time, and was switched off in 2016. MixBit closed in 2018. CrowdFlik pivoted. No post-mortem says why. The likely reasons: it only works when many people film the same moment, and you had to install yet another app.
- **Snapchat Crowd Surf (2017)** stitched public Snaps of one performance into switchable angles, using only clips people had made public.
- **UNTOLD 2026 piloted opt-in face entry** (Rhuna + Alcatraz AI), with thousands taking part and encrypted templates. That's a local precedent for a Romanian festival audience enrolling a face when there's a reason to. No results have been published.
- **Boomtown Unboxed (UK, 2025)** sent 77,000+ personal AI video recaps within hours of closing and won an award. It used app and on-site data, not attendees' footage or faces.

**So the new part is the combination:** attendees' own footage, matched only for people who opted in, delivered privately and live, and tagged by phone sensors. None of the services found does all four.

**Mistakes to avoid on stage:**

- **City2Surf 2022:** a race photo service let anyone upload anyone's photo and get all their pictures, treating entry as consent.
- **Taylor Swift 2018:** a hidden kiosk camera checked fans against a stalker list.
- **Madison Square Garden 2022:** face recognition was used to eject a lawyer whose firm was suing the venue.
- **Coldplay 2025:** the kiss-cam clip went viral and cost a CEO his job.
- **2019:** about 40 festivals pledged not to use face recognition.

InFrame's answers to all of these are: live selfie only, explicit consent, private by default, used only to deliver your photos, and deletable in one tap.

## 1. What we build

**Must have (no demo without these):**

- **Fan web app**, opened from a zone QR (`/z/[zone]`), no login form; an anonymous session is created on first open.
  - **Upload:** pick from the gallery or capture in the page. Photos and short videos.
    - Supabase Free caps each file at 50 MB, and a 4K gallery clip reaches that in seconds.
    - Check the size on the phone before uploading.
    - Record the demo clips in the page at 1080p.
  - **Where and when:**
    - Before uploading, the phone reads each file's timestamp (and GPS, if any survived) and groups the files.
    - It then asks one tap per group to confirm the zone, prefilled from the timestamp and the QR zone.
    - Most uploads come from the camera app, so this is the default path, not a fallback (section 3).
  - **Find me:** consent screen, 18+ confirmation, live selfie from the front camera (no gallery option), then enrolment.
  - **My moments:** an inbox of every photo or video you're in. New matches pop in live with "You're in a new photo". For a video you get the blurred frame where you appear, with its timestamp. In the demo, the full clip stays with the uploader.
  - **Delete my face:** one tap removes your face template and every match.
- **Matching pipeline:** each upload is checked against enrolled people only; when someone enrols, older uploads are searched too (backfill). Details in section 4.
- **Bystander blur:** in photos and video frames delivered to other people, faces of people who did not enrol are blurred. Your face only travels to strangers if you said yes.
  - The blur is baked into a copy made on the server, never a CSS blur over the original.
  - Blurring whole videos needs per-frame face tracking; that's pilot work.
- **Big screen (`/wall`):** live upload counter, zone heat map (uploads per zone per minute), and the public wall.
  - The wall shows only uploads the uploader chose to publish, moderated, with bystanders blurred.
  - It's photos only in the demo.

**Nice to have, in this order, only after milestone M4:**

1. **Place videos by their sound:** match a camera-app clip against the stage reference tracks to get its stage and exact second (section 3).
2. **Scene labels for photos without GPS:** Claude says which zone the picture shows, compared against reference photos of each zone.
3. **The moment view:** all clips from the same zone within ±60 seconds, side by side, ordered by time. In the demo, show only teammates' seed clips, since videos aren't blurred.
4. **Steadiest-clip pick:** a shake score from the difference between consecutive frames. It works for camera-app videos too, and the moment view leads with the steadiest clip.
5. **"Your clip found 3 people":** the uploader sees how many people their upload reached (a count only, never who).
6. **Hide me everywhere:** an enrolled person can ask to be blurred in every copy that goes to someone else. The same selfie that finds you can also hide you.
7. **Song tags from set times:** stage + time + the (fake) DEMO set times give "all clips of song X".
8. **Night recap:** a 20-second slideshow of your moments, ready to post. Claude writes the caption.

**We don't do:**

- CCTV, body cams, bar cameras or any fixed camera. Phones only.
- Search by an uploaded photo. You can only search with a live selfie of yourself.
- A public feed of everything. Uploads are private unless the uploader publishes them.
- Face templates for anyone who did not enrol, and no grouping of unknown faces ("person #42"). That would be a face database of people who never agreed.
- Face matching through the Claude API. Claude doesn't identify people from faces; use it only for moderation, captions and the night summary.
- Enrolment for under-18s in the demo. Beach, Please! starts at 14; the rules for minors are a lawyer question (section 9).
- Background tracking or location history. Sensors are read only at the moment of capture, while the page is open.
- Real festival logos, or any file taken from their app. The demo runs in the "Peach Please" parody mock, drawn by us from screenshots, and everything on screen says DEMO.

## 2. Ideas you hadn't listed (ranked)

1. **Private by default, "AirDrop for the whole festival".** Already chosen. It's also the strongest answer to the stalking question: nobody can browse a stranger's night.
2. **The live notification is the demo.** A juror enrols, a teammate photographs the jury table, and the juror's phone says "You're in a new photo" within seconds. Build toward that moment first.
3. **Your face only travels if you said yes.** Bystanders are blurred in every photo and video frame delivered to anyone other than the uploader. Show one juror who declined, blurred, next to one who enrolled.
4. **Liveness-gated enrolment, one face per account.** The main abuse is someone enrolling another person's face to collect every photo of them. Require the front camera, a short challenge (turn your head, blink), and one face per session. Say on stage what the demo does and does not verify.
5. **Use sensors to narrow the search.** Time and zone tell you which uploads could contain someone. That makes the backfill cheap and lets the system scan fewer strangers' faces. It's a privacy feature as well as a cost one.
6. **"Is this you?" for borderline matches.** High-confidence matches are delivered; medium ones ask the person to confirm. Fewer false matches, and the person stays in control.
7. **Upload later, match now.**
   - Festival networks choke. Glastonbury 2024 moved 225 TB and needed 10 temporary masts; 258 GB were uploaded during Coldplay's set alone.
   - Queue uploads on the phone, send a small preview first, and the full file later on Wi-Fi or after the festival.
   - Matching runs on the preview.
8. **Delete must be visible.** "Delete my face" wipes the inbox and the template live, in front of the jury.
9. **Artist link (one line on the future slide):** an opt-in "offer this clip to the artist" toggle turns crowd footage into material for the label's automatic UGC clips (the Jackpot brief), with the uploader's permission.
10. **Wi-Fi upload points** at the exits and the camping area for the pilot: the moment people wait anyway is when they upload.

## 3. Where and when: files, sound, picture, sensors

**Most uploads won't be shot in InFrame.** People film with their own camera app, during the set, and upload from the gallery later. For those files the page's live sensors are useless: GPS, compass, motion and mic read at upload time describe where the phone is *now*, not where it was when it filmed. Read them only for clips shot inside the app.

**Face matching doesn't need any of it.** It works on the pixels alone. Place and time feed the extras: the moment view, song tags, the heat map, and narrowing the search.

So every upload takes its place and time from the best source it has, top to bottom:

| Source | Gallery photo | Gallery video | Shot in InFrame | How |
|---|---|---|---|---|
| **Timestamp in the file** | Usually kept: iPhone keeps capture time when it strips GPS | Unknown, test at H0 | Live clock | Read it in the browser *before* upload: `exifr` for photos, the MP4 `mvhd` creation time for videos |
| **GPS in the file** | Rarely. Stripped by default on iPhone and Android; iPhone keeps it only if the user turns on Location under Options in the picker | No (tests found none on either platform) | Live GPS | Same libraries; treat it as a bonus |
| **The video's own sound** | – | **Always there** | Yes | Match it against each stage's reference recording; that gives the stage *and* the exact second |
| **The picture itself** | Yes | Yes (sampled frames) | Yes | Claude labels the scene against reference photos of each zone ("main stage", "bar 2", "beach"), and reads the text on the LED screen (artist name), which gives the set time |
| **The uploader** | One tap | One tap | Not needed | The app proposes "Main Stage, around 23:40 (Artist X)?" for each *group* of files with close timestamps; the user confirms or fixes it |
| **Upload context** | Weak | Weak | – | The QR zone scanned and the upload time tell you the day and the festival, not the spot |

**Sound is the sensor that survives.** At any moment each stage plays different music, so a video's soundtrack tells you both *which stage* and *which second*.

- **At a real festival,** the reference is each stage's soundboard recording, which most productions already make.
- **In the demo,** it's the track you play in the hall.
- **The upgrade:** this replaces GPS and the clock for every gallery video, so audio alignment moves up from "stretch" to the first nice-to-have.

**What replaces each lost sensor for gallery content:**

| Lost (camera-app content) | Replacement |
|---|---|
| GPS | Sound vs stage references (videos); scene recognition (photos); one-tap confirm |
| Clock | File timestamp; sound alignment; LED-screen text + set times |
| Compass | Scene recognition says which stage is in the shot |
| Motion (shake score) | Difference between consecutive sampled frames: a shaky clip changes a lot frame to frame |
| Microphone loudness | The video's own soundtrack, decoded in the browser with Web Audio (`decodeAudioData`) |

**Tips for gallery uploads:**

- **Read metadata on the phone, before upload,** and group the picked files by timestamp. Ask one "where was this?" question per group, never per file.
- **Show the iPhone tip on the upload screen:** "Tap Options → turn Location on". Whether it's on or off by default isn't documented, so test it.
- **When you send frames to Claude for scene labels, ask only for the place,** never about the people. Claude also becomes a processor of these photos (section 9).
- **Don't fake precision:** a group placed only by one tap shows "around 23:40", while one placed by sound shows "23:41:07".
- **The real fix is the native app later.** With photo-library permission, iOS and Android apps can read the location and time the camera app recorded. A web page can't.
- **In-app capture stays as a bonus,** with instant matching and exact tags. Don't build the product around it: nobody switches camera apps in the middle of a drop.

**Live sensors, for clips shot inside InFrame only.** The demo runs in one indoor hall, so GPS won't tell zones apart there; take the zone from the QR, as the earlier plans do.

| Sensor | What it gives InFrame | How, in the browser | 24h build? | Watch out for |
|---|---|---|---|---|
| **Clock** | Capture time: the backbone for matching moments, song tags and the backfill filter | `Date.now()` at capture; the file's timestamp for gallery items | **Must** | Phone clocks drift by seconds; fine for ±60 s moments |
| **QR / zone** | Which stage or bar, reliably, even indoors | The zone in the QR link, changeable from a list | **Must** | Already solved in your earlier plans |
| **GPS** | Zone outdoors; "who could be in frame" at a real festival | Geolocation API, HTTPS + permission, page visible only | Record it, don't rely on it | About 5 m under open sky, worse in crowds and near stage structures; useless in the demo hall |
| **Compass heading** | Which way the camera faced, so which stage is in shot | iOS: `DeviceOrientationEvent.requestPermission()` from a tap, then `webkitCompassHeading`. Android Chrome: `deviceorientationabsolute` | Nice to have | iOS has no absolute-orientation event. A new W3C draft (Nov 2026) and Chrome 151 add a permission call; call it wherever it exists |
| **Motion** (accelerometer, gyro) | Shake score (steadiest clip); jump energy (the drop) | `DeviceMotionEvent`, same iOS permission tap | Nice to have | Only while recording in the page; gallery items have none |
| **Microphone** | Loudness peaks (hype moments); audio sync of clips; hearing nudge | `getUserMedia` audio + Web Audio `AnalyserNode`, relative dBFS | Peaks: nice to have. Sync: stretch | Safari ignores `autoGainControl`; `echoCancellation:false` turns gain control off too. Uncalibrated and clips at concert levels, so store relative values, never "dB" |
| **Camera itself** | Faces, plus later scene labels (stage, fireworks, crowd) | `getUserMedia` video + `MediaRecorder` | **Must** (in-page capture) | See the capture tips below |
| **NFC** | Tap a zone sticker instead of scanning | Android Chrome reads it in the page; iPhone just opens the URL | Optional | Already researched for Crowd Pulse |
| **Not available on the web** | Barometer, Bluetooth beacon scanning, ambient light, background location, background upload on iPhone | Native app later | No | Background Fetch works only in Chrome/Samsung Internet, not Safari |

**Capture and upload tips:**

- **Build in-page capture with `getUserMedia` + `MediaRecorder`, not `<input capture>`.** On Android 14–15, Chrome's file input no longer offers the camera.
  - Pick the format with `MediaRecorder.isTypeSupported()`. Safari records MP4; Chrome now can, but its default is WebM.
- **Grab video frames while recording, not afterwards.** Draw the live camera stream to a canvas once a second during capture.
  - In-page recordings come out as fragmented MP4 with no duration, and they seek badly.
  - For gallery videos, use `<video playsinline muted>`: set `currentTime`, wait for `seeked`, then draw. On iPhone, draw twice if the first frame comes out black.
- **One "Start" button asks for everything in a single tap:** camera, mic, motion and location. iOS refuses motion permission outside a tap.
- **Never upload through Vercel.** Its functions reject bodies over 4.5 MB.
  - Create a signed upload URL on the server (`createSignedUploadUrl`), then upload from the phone (`uploadToSignedUrl`).
  - Above 6 MB, use Supabase's resumable (TUS) upload.
- **Supabase Free caps each file at 50 MB.** That's about 30–40 seconds of phone video. Cap clips at 30 s in the demo, or move to Pro (up to 500 GB per file).
- **Don't restrict `accept` to `image/jpeg`.** Let iPhones send HEIC and convert on your side, or Safari's conversion may drop metadata.

**Placing a video by its sound (the first nice-to-have):**

- **In the browser:**
  1. Decode the video's audio with Web Audio's `decodeAudioData`. Test an iPhone `.mov` and an Android `.mp4` at H0.
  2. Turn it into a loudness envelope, one value every 50 ms.
  3. Cross-correlate that with the reference track's envelope. The peak gives the offset in seconds.
- **About 50 lines of code.** No ready JavaScript library was found.
- **Server-side alternative in Python:** `audfprint` or `syncstart` (both MIT) find the offset between two recordings.
- **Demo setup:**
  - Play one known track in the hall as "Main Stage DEMO" and keep the file as the reference.
  - Play a second track from another speaker as "Bar DEMO".
  - The clip matches one and not the other, and that's how it's placed.
- **Song tags:** Shazam-style recognition needs near-exact audio and fails on live versions. Stage + time + set times is cheaper and always right, and the sound alignment gives you the time.

**Ideas worth keeping for the pitch:**

- **Who could be in frame:** GPS + compass heading give the direction the camera faced, and that narrows which enrolled people could appear. In-app captures only.
- **Energy map:** loudness from the soundtracks, motion from the frames, and upload bursts per zone mark the best minutes of the night. The organizer gets "the drop at Main Stage, 23:41" without any camera of their own.
- **Steadiest angle:** the frame-difference shake score picks the best clip of a moment, even for camera-app videos.
- **Song tags without Shazam:** stage + capture time + set times identify the song.
- **Hearing nudge (stretch):** sustained loud levels trigger an "earplugs at the info point" message. Phone mics aren't calibrated, so call it a nudge, never a measurement.

## 4. Stack and data flow

- **Next.js + Tailwind on Vercel,** pages: `/z/[zone]` (fan), `/me` (my moments), `/wall` (big screen), `/regie` (moderation queue).
- **Supabase:** Postgres, Storage (the files), Realtime (the live inbox and the wall).
- **AWS Rekognition** in eu-west-1, called only from server routes; keys never reach the browser.
- **Claude API** (server only): scene labels for photos without GPS (place only, never people), caption and text moderation, the night summary, the recap caption.
- **`exifr`** in the browser to read photo timestamps and any surviving GPS before upload.

**Face matching: one design, chosen.** Rekognition in **eu-west-1 (Ireland)**. It's the only EU region with Face Liveness, and its default rate limits are higher than Frankfurt's (search 50/s vs 5/s). The face collection holds **only enrolled people**. Nobody else's face vector is ever stored.

- **Setup (H0):**
  - Create one collection.
  - Turn on the AWS Organizations AI-services opt-out policy. Without it, AWS may keep and use your images to improve the service.
  - Supabase Storage isn't S3, so send image bytes from the server: at most 5 MB, JPEG or PNG.
- **Enrolment:**
  1. Server: `CreateFaceLivenessSession` returns a session id.
  2. Browser: Amplify's `FaceLivenessDetector` component (`@aws-amplify/ui-react-liveness`).
  3. Server: `GetFaceLivenessSessionResults`. Require `SUCCEEDED` and a confidence above your threshold. The result includes a reference image.
  4. `IndexFaces` on that reference image, with `MaxFaces=1`, `QualityFilter=HIGH` and `ExternalImageId` set to the session id (never a name). Save the returned face id.
  5. **The selfie itself is never saved.** It's used once for `IndexFaces` and dropped. Say so on the consent screen.
- **New upload:**
  1. The phone shrinks photos to JPEG of at most 1920px.
     - Videos give one JPEG frame per second, at most 10 frames, evenly spaced on longer clips.
     - For in-page recordings, the frames are grabbed live while recording.
  2. Server: `DetectFaces`, which keeps nothing. Save the face boxes (coordinates only) on the upload or frame row.
  3. For each face box, crop with padding (at least 80px) and call `SearchFacesByImage` with `MaxFaces=1` and a threshold around 90. This step is needed because that call only searches the *largest* face in an image.
     - Run the crops **in parallel**: a 10-face photo is 11 calls, about 1–2 seconds in parallel and far longer one after another.
     - eu-west-1 allows 50 searches and 100 detections per second by default.
  4. A hit creates a `matches` row. Realtime then notifies the person's inbox.
  5. Catch the error for crops where no face is found.
- **Backfill (enrol late, still get everything), the same code path:**
  - Re-run step 3 over the stored face boxes of older uploads. The new person's template is now in the collection, so their faces match.
  - Narrow first with time and zone if you have them.
  - Run it in chunks, not in one long request. At demo scale (a few hundred photos) that's under a minute, run in parallel.
  - One mechanism covers new uploads, late enrolment and the nightly re-scan in section 10. No selfie needs to be kept.
- **Delete my face:** `DeleteFaces` with the stored face id, then delete that session's `matches` rows and the blurred copies made for it.
- **Who sees what (the jury's web developer and CTO will ask):**
  - Every phone gets a Supabase **anonymous sign-in** (`signInAnonymously`) on first open, so `session_id` is the auth user id.
  - **Row-level security** on `matches`, `enrolments` and `uploads`: a user reads only their own rows.
  - Files live in a **private bucket**, delivered through short-lived signed URLs.
  - Delivered copies with blur are made on the server with `sharp` and stored separately. A phone never receives an unblurred original it didn't upload.
- **If liveness setup eats more than an hour:** the component needs a Cognito identity pool or a custom credentials provider. Fall back to a front-camera capture in the page, check that `DetectFaces` finds exactly one face, then `IndexFaces`. This has no anti-spoofing, so say on stage that liveness is pilot work.
- **Prices (AWS price list, eu-west-1, first tier):**
  - $0.001 per image call (`DetectFaces`, `SearchFacesByImage`, `CompareFaces`, `IndexFaces`).
  - $0.015 per liveness check.
  - $0.00001 per stored face per month.
- **One caveat for the lawyer:** AWS documents that `DetectFaces` and `CompareFaces` persist nothing. The docs don't state the same outright for `SearchFacesByImage`.
- **Alternative backfill if that caveat matters:** `CompareFaces` per photo against the enrolment image. It's stateless and checks up to 100 faces per photo, but it means keeping the selfie until the backfill ends. Not chosen.

**Open-source instead of AWS?** Not for this build.

- InsightFace's code is MIT, but all its pretrained models are for non-commercial research only.
- face-api.js hasn't had a release since 2020.
- @vladmandic/human (MIT code, runs in the browser) is the best open option for a later version where matching runs on the phone. The licence of its model weights wasn't confirmed.

**Tables:**

```
sessions     id, created_at                           -- anonymous fan session
uploads      id, session_id, kind (photo|video), storage_path, preview_path,
             captured_at, zone, lat, lng, accuracy_m, heading_deg, shake_score,
             loudness_peak, published (bool), moderation (ok|review|blocked),
             face_boxes jsonb                         -- coordinates only, no face data
frames       id, upload_id, t_seconds, storage_path, face_boxes jsonb
enrolments   session_id, rekognition_face_id, consent_at, age_18_confirmed,
             hide_me (bool), deleted_at
matches      id, upload_id, frame_id (nullable), session_id, similarity,
             bbox, delivered_path (blurred copy), status (delivered|ask|rejected),
             created_at
reports      id, upload_id, reason, created_at
```

There is deliberately **no table of face vectors**. Rekognition's collection holds only enrolled people. For everyone else the app keeps just the face *box*: four numbers saying where a face is, used to blur it and to re-scan later.

## 5. Timeline (24h)

| Hours | What you do | Done when |
|---|---|---|
| H0–H1 | Lock the scope. Repo, Supabase project, empty Vercel deploy, AWS account with Rekognition in eu-west-1 (one collection, AI opt-out policy on), server-only keys. **Phone test:** upload a gallery photo from an iPhone and an Android and log what metadata arrives. | The public URL opens on a phone |
| H1–H5 | Upload path end to end: QR zone link, gallery upload first, then in-page capture. Read file timestamps before upload, plus the one-tap "where and when" chip per group. Direct upload to Storage, metadata row, face detection on the server | **M1:** a phone photo lands in the DB with face boxes |
| H5–H9 | Enrolment: consent screen (separate, unticked), 18+ confirmation, live selfie, liveness challenge, enrol. Match new uploads against enrolled people | **M2:** a teammate who enrolled gets a match when someone else uploads a photo of them |
| H9–H12 | My moments inbox with Realtime "You're in a new photo"; blurred copies for delivery; backfill on enrolment | **M3:** enrol after 20 photos exist and the inbox fills with the old ones |
| H12–H15 | Video: sample frames on the phone, match per frame, deliver the blurred frame with its timestamp. Delete my face. Moderation on upload (Rekognition `DetectModerationLabels`, $0.001 per image; Claude for text) + report button | **M4:** a video match works and delete wipes everything live |
| H15–H18 | `/wall`: counter, zone heat map, public wall. Seed data: 150–200 rehearsal photos of teammates only, shot with normal camera apps. Then the nice-to-have list, starting with placing videos by sound | The wall runs on the projector for 30 minutes without a reload |
| H18–H20 | Polish fan pages, consent text, empty states; sleep in shifts | Whoever presents sleeps at least 3h |
| H20–H22 | Three timed rehearsals; **record the backup video at H21** | |
| H22–H24 | Buffer, slides, deploy freeze | |

**Cut lines if you're behind:** at H12 without M3, drop video (photos only) and the wall's heat map. At H15 without M4, drop the public wall; keep counter + inbox. Never cut: consent screen, live-selfie-only enrolment, bystander blur on photos and frames, row-level security, delete my face.

**Team split:**

- **2 people:** one does upload, Rekognition and matching; the other does all pages. Skip video and the wall heat map.
- **3–4 people:** add one on video frames, sensors and the wall; one on design, consent copy, seed data and phone testing.
- **5–6 people:** add a demo director who owns the seed data, the rehearsal script and the backup video.

## 6. Demo script (4 minutes)

1. **0:00 The problem.** "Last summer 150,000 people filmed the same night. You're in hundreds of those videos and you'll never see one of them."
2. **0:30 Jury scans the QR** (zone "Main Stage DEMO"). Two jurors tap "Find me": consent, 18+, live selfie with the head-turn challenge. One juror declines; that's part of the demo.
3. **1:15 A teammate photographs the jury table** and films 10 seconds with the phone's **normal camera app**, then uploads both from the gallery. That's how real people will use it. If time allowed, also upload one clip shot inside InFrame, to show the exact tags.
4. **1:45 The enrolled jurors' phones buzz:** "You're in 2 new moments". The photo shows them, and the juror who declined is blurred. From the video they get the blurred frame where they appear, stamped "0:07".
5. **2:15 Backfill:** a teammate enrols now and their inbox fills from yesterday's rehearsal photos. "Enrol late and you still get everything."
6. **2:45 Big screen:** zone heat map and upload counter. The camera-app clip from step 3 had no GPS, yet it's placed at "Main Stage DEMO, 0:42 into the track" by its sound. Then the moment view with three angles of the same minute.
7. **3:15 Delete:** a juror taps "Delete my face"; the inbox empties live. "Not enrolled means never searchable. We store no face template for anyone who didn't say yes."
8. **3:40 The ask:** an opt-in pilot on one stage in summer 2027, 18+ only, with a privacy impact assessment first. Close with: "Everything you uploaded today is deleted tonight." Then delete the collection and the bucket after the demo.

**Jury questions to rehearse:**

- *GDPR?* Explicit consent for enrolled people. Bystander faces are detected only to blur them and to check them against enrolled people. Their photo and face box stay, but no template does, so they can never be searched. Whether even that is allowed is the first question for a lawyer and the impact assessment (section 9).
- *Minors?* 18+ for face search in the pilot until a lawyer clears younger ages. Beach, Please! starts at 14.
- *Stalking?* Live selfie only, one face per account, no search by photo, private by default. You only ever receive content you're in.
- *Why not the festival's cameras?* Security CCTV was collected for security, and building face search on it is exactly what the EU AI Act targets. The phones are already there, so the hardware cost is zero.
- *Why would people upload?* They get theirs back, and "your clip found 3 people" is the thank-you. Private by default lowers the fear of uploading.
- *Music rights?* Private delivery is personal use. The public wall and anything sent to artists needs the label's rights, and the label is in the room.
- *Network at the festival?* Queue on the phone, preview first, full file later.
- *Cost?* Section 10.

## 7. Risks and fallbacks

- **Venue Wi-Fi:** run only on the public Vercel URL; the jury uses mobile data. Have a phone hotspot ready.
- **Rekognition slow or down:** pre-seeded matches for the backfill step; the backup video covers the rest.
- **iOS permission prompts:** one "Start" button asks for camera, motion and location in a single tap. Rehearse on an iPhone.
- **A juror refuses the selfie:** that's fine, it's step 2's "declined" role. Have a teammate ready to enrol instead.
- **Bad match on stage:** the "Is this you?" screen turns it into a feature.
- **Everything fails:** the backup video from H21, and the wall running from seed data.

## 8. Before you start (H0 checks)

1. **Metadata test on real phones (15 minutes):** upload one gallery photo and one video, each shot with the normal camera app, from an iPhone and an Android. Log what arrives.
   - Research says GPS is stripped on both by default and capture time usually survives on photos.
   - Unknown: whether video creation time survives, and what the iPhone's "Options → Location" toggle defaults to.
   - Also check that `decodeAudioData` decodes the audio from both videos.
2. **AWS first.** A brand-new AWS account can take time to activate, so test Rekognition from a Vercel route before anything else: one call that returns face boxes for a test image in under 2 seconds.
   - The AI opt-out is an AWS Organizations policy. If your account isn't in an organization, create one first; confirm in the console that the policy is attached.
   - Check the Vercel function time limit on your plan; it decides how big each backfill chunk can be.
3. **Liveness:** decide in 30 minutes whether a managed liveness check fits; otherwise build the head-turn challenge yourselves and say it's a demo check.
4. **Consent for the demo:** seed photos contain only teammates who agreed. Jurors enrol only if they choose to.

## 9. Legal questions for a lawyer (not legal advice)

Say on stage that a pilot starts with a privacy impact assessment (DPIA) and a lawyer. These are the questions to hand them:

1. **Enrolled people:** a face used to identify someone is special-category data under GDPR Art. 9, so enrolment needs explicit, separate consent. That part is clear.
2. **Bystanders:** "not enrolled = not searchable" is not the same as "not processed". Every face in every upload is detected and compared against enrolled people. The photo and the face box (coordinates) are kept; no template is. Is that short-lived processing allowed without the bystander's consent? This is the open question that decides the product.
3. **EU AI Act, Art. 5(1)(e):** it bans building face recognition databases by *untargeted* scraping of faces from the internet or CCTV. Collecting images of specific people only is treated as targeted and outside the ban. InFrame matches only against enrolled people and stores no bystander templates, which is designed to stay on the targeted side. What I read did not settle how the ban applies to a private event operator.
4. **High-risk classification:** whether a selfie search over event photos counts as a high-risk biometric system under the AI Act, and from when those duties apply. Not checked.
5. **Minors:** Beach, Please! admits 14-year-olds; 14–15-year-olds need a parent's signed consent. Your wristband research did not confirm Romania's age for a minor's own consent. Hence 18+ in the demo and the pilot.
6. **Retention:** how long templates and matches live after the festival (proposal: templates deleted 30 days after the last day, or at once on "Delete my face").
7. **Other processors:** frames sent to Claude for scene labels contain faces too. Anthropic and AWS are processors and need to be named in the privacy notice. Ask Claude only for the place, never about people.
8. **Uploader terms:** the licence that lets InFrame deliver your upload to the people in it, publish it only if you choose, and offer it to artists only with a separate yes. Music in videos is a rights question for anything public.

Regulators already look at festivals: Hungary's authority fined Sziget over photographing attendees and copying IDs at the entrance, and a Dutch festival's face-check app (selfie + ID) was used by only about 30% of its 2,000 visitors.

## 10. Running cost, and the earlier camera question

**The demo costs almost nothing:** a few hundred photos at $0.001 per call plus a handful of $0.015 liveness checks is under $5. Supabase and Vercel free tiers are enough. Note that a Supabase free project pauses after a week without activity.

**A festival, illustrative only.** Every count below is my assumption, not festival data:

- **Volume:**
  - 20,000 people upload 25 items each: 500,000 uploads, 70% photos, 30% videos.
  - Videos are sampled at most 10 frames each, which gives about 1.85 million images to scan.
  - Assume 2 faces per image on average, which gives about 3.7 million face searches.
- **First pass:** about 5.5 million calls at $0.001 each, so **at most about $5,500**. Volume tiers bring it down.
- **Enrolment:** 30,000 people × ($0.015 liveness + $0.001 indexing) is about **$480**. Storing their face vectors costs about $0.30 a month.
- **Backfill is the cost driver.** Re-scanning every stored face box against new enrolments costs about as much as the first pass (about $3,700 per full pass). Batch it once a night rather than once per enrolment.
- **At festival scale, a pilot would move matching to a self-hosted model** with a commercial licence. Re-checking millions of face crops on one GPU costs dollars, not thousands, and the rule of no stored vectors for people who didn't enrol stays the same.
- **Storage and downloads:** about 5 TB of files. Storage itself is cheap. Downloads (egress) are the line to watch, so price a storage provider with free or cheap egress before a pilot.

**About bounding boxes:** keep each detected face's *box* (four numbers, no face data) on the upload or frame row. That's what makes blurring and the nightly re-scan possible without detecting faces again. It's coordinates, not a face template.

### The earlier question: cameras at bars or on staff

**What exists:**

- **NIBIRU:** its FAQ lists hundreds of security agents and a 24/7 video dispatch with CCTV over the whole perimeter.
- **Beach, Please!:** advertised 24/7 CCTV in its 2024 camping area.

That's **security footage**:

- It was collected for another purpose.
- It's filmed from angles that are poor for faces.
- It's the textbook example in the AI Act's ban on building face databases from CCTV.

It doesn't fit, and I found no official 2026 photo or video gallery pipeline: the site shows a 2022 aftermovie and a gallery, and 2026 press photos are credited to Facebook. "Not found" isn't "doesn't exist", so it's worth asking the NIBIRU / Beach, Please! web developer on the jury.

**Prices found:**

- **Body cams:** Motorola's VB400 as a service is $29 per camera per month on a 5-year contract. That's from a US-only fact sheet (August 2025) and works out to about $1,740 per camera over the term.
- **Docks:** about $86 for 1 port and about $750–800 for 14 ports (CDW, undated).
- **Photographers:** 2,500–5,000 RON for an 8-hour day in Romania, from a marketplace guide.
- **Fixed bar cameras:** not priced.

**Data and scanning, illustrative** (I don't have their bar or staff counts):

- **Assumptions:** 1080p video at about 8 Mbps is 3.6 GB per camera-hour. Rekognition's stored-video face search is $0.10 per minute.
- **Body cams:** 200 staff × 8 h × 5 days = 8,000 camera-hours. That's about **29 TB** and **$48,000 just to scan**, plus $5,800 a month in camera fees on a 5-year commitment for a 5-day festival.
- **Bar cameras:** 40 bars × 12 h × 5 days = 2,400 camera-hours. That's about **8.6 TB** and **$14,400 to scan**, plus hardware and installation.

**The link to InFrame:** attendees' phones remove the capture hardware entirely. The cost moves to processing, storage and moderation, and the footage is better, because people film the moments they care about.

## Sources

**Face matching (AWS docs and price list):**

- [SearchFacesByImage](https://docs.aws.amazon.com/rekognition/latest/APIReference/API_SearchFacesByImage.html)
- [CompareFaces](https://docs.aws.amazon.com/rekognition/latest/APIReference/API_CompareFaces.html)
- [IndexFaces](https://docs.aws.amazon.com/rekognition/latest/APIReference/API_IndexFaces.html)
- [DetectFaces](https://docs.aws.amazon.com/rekognition/latest/APIReference/API_DetectFaces.html)
- [Rekognition FAQ (data opt-out)](https://aws.amazon.com/rekognition/faqs/)
- [Face Liveness](https://docs.aws.amazon.com/rekognition/latest/dg/face-liveness.html)
- [Liveness requirements](https://docs.aws.amazon.com/rekognition/latest/dg/face-liveness-requirements.html)
- [Amplify liveness component](https://ui.docs.amplify.aws/react/connected-components/liveness)
- [Endpoints and quotas](https://docs.aws.amazon.com/general/latest/gr/rekognition.html)
- [Limits](https://docs.aws.amazon.com/rekognition/latest/dg/limits.html)
- [Price list, eu-west-1](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRekognition/current/eu-west-1/index.json)
- [Pricing page](https://aws.amazon.com/rekognition/pricing/)

**Open-source and database:**

- [InsightFace model licence](https://github.com/deepinsight/insightface/tree/master/model_zoo)
- [@vladmandic/human](https://github.com/vladmandic/human)
- [face-api.js](https://github.com/justadudewhohacks/face-api.js)
- [Supabase pricing](https://supabase.com/pricing)
- [pgvector on Supabase](https://supabase.com/docs/guides/database/extensions/pgvector)

**Precedents and incidents:**

- [Vyclone shutdown](https://techcrunch.com/2016/07/07/vyclone-hits-the-deadpool)
- [MixBit](https://en.wikipedia.org/wiki/MixBit)
- [Snapchat Crowd Surf](https://techcrunch.com/2017/08/14/snapchat-crowd-surf/amp/)
- [Korn fan-filmed show](https://www.digitalcameraworld.com/uk/cameras/video-cameras/korns-30th-anniversary-show-captured-with-the-help-of-200-fans-using-blackmagics-camera-app)
- [Glastonbury 2024 network data](https://www.vodafone.co.uk/newscentre/press-release/mobile-network-data-records-broken-at-glastonbury-festival-yet-again/)
- [Kamero](https://kamero.ai/ai-face-recognition)
- [Pic-Time biometric data](https://help.pic-time.com/en/articles/9655398-does-pic-time-store-biometric-data)
- [GeoSnapShot biometrics policy](https://geosnapshot.com/biometrics_policy)
- [Waldo](https://techcrunch.com/2021/11/17/waldo-brings-its-ad-free-private-photo-sharing-service-direct-to-consumers)
- [City2Surf face recognition](https://ia.acs.org.au/article/2022/city2surf-face-recognition-raises-concerns.html)
- [UNTOLD face entry pilot](https://www.biometricupdate.com/202610/rhuna-alcatraz-ai-test-facial-biometric-entry-at-untold-festival)
- [Boomtown Unboxed](https://amplify.one/resources/news/boomtown-unboxed)
- [Coldplay kiss cam](https://www.nbcnewyork.com/news/national-international/astronomer-ceo-resigns-after-coldplay-kiss-cam-scandal/6341590/)
- [Taylor Swift kiosk](https://www.nbcnews.com/tech/tech-news/facial-recognition-tech-used-scan-stalkers-taylor-swift-show-report-n947581)
- [MSG ejection](https://www.nbcnews.com/news/us-news/girl-scout-mom-kicked-radio-city-barred-seeing-rockettes-facial-recogn-rcna62606)
- [Festival pledge 2019](https://www.engadget.com/2019-10-24-facial-recognition-music-festival-campaign.html)

**Audio and hearing:**

- [audfprint](https://github.com/dpwe/audfprint)
- [syncstart](https://github.com/rpuntaie/syncstart/)
- [ShazamKit and live audio](https://developer.apple.com/forums/thread/682024)
- [ACRCloud cover song ID](https://acrcloud.com/cover-song-identification)
- [WHO safe listening at festivals](https://www.who.int/news-room/feature-stories/detail/who-hearing-guidelines-implemented-at-major-arts-festival)
- [NIOSH sound level meter app](https://www.cdc.gov/niosh/noise/about/app.html)

**Legal:**

- [FPF on AI Act Art. 5(1)(e)](https://fpf.org/blog/red-lines-under-the-eu-ai-act-understanding-the-ban-of-the-untargeted-scraping-of-facial-images-and-facial-recognition-databases/)
- [CMS on the Commission guidelines](https://cms.law/en/gbr/legal-updates/eu-commission-issues-guidelines-on-prohibited-ai-practices-part-ii)
- [Dutch festival face check (NRC via DutchNews)](https://dutchnews.nl/2021/10/facial-recognition-used-at-25-events-in-limburg-in-one-month-nrc)
- [Sziget fine (Brown course paper)](https://cs.brown.edu/courses/csci2390/2021/assign/gdpr/yxin9-sziget.pdf)

**Cameras, photographers and festival infrastructure:**

- [Motorola VB400 as a Service](https://aem-cloud-prod-cdn.motorolasolutions.com/content/dam/msi/docs/products/body-worn-cameras/VB400-as-a-Service-fact-sheet.pdf)
- [VB400 1-port dock (CDW)](https://www.cdw.com/product/motorola-vb400-1-port-dock-charging-dock/9104198)
- [VB400 14-port dock (CDW)](https://www.cdw.com/product/motorola-charging-dock/9074871)
- [Event photographer rates (Brig.ro)](https://brig.ro/cat-costa/fotograf)
- [NIBIRU FAQ](https://nibiru.net/intrebari-frecvente)
- [Beach, Please! previous editions](https://beach-please.ro/previous-editions)
- [Beach, Please! 2026 recap (bugetul.ro)](https://www.bugetul.ro/ce-ai-ratat-daca-nu-ai-fost-la-beach-please-rezumatul-festivalului-care-a-695481/)

**Browser sensors and uploads:**

- [WebKit: GPS stripped from library photos](https://bugs.webkit.org/show_bug.cgi?id=257534)
- [WebKit: camera photos lose GPS](https://bugs.webkit.org/show_bug.cgi?id=263192)
- [GPS in iOS/Android video uploads (addpipe)](https://blog.addpipe.com/geolocation-metadata-ios-android-video-files/)
- [Android photo picker strips location](https://www.androidauthority.com/android-photo-picker-location-3683074/)
- [WebKit HEIC conversion change](https://bugs.webkit.org/show_bug.cgi?id=267277)
- [Safari 18.4 MediaRecorder formats](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/)
- [Chrome 126 MP4 recording](https://developer.chrome.com/release-notes/126)
- [MP4 duration in browser recordings (addpipe)](https://blog.addpipe.com/duration-in-mp4-files-produced-by-chrome-safari.md)
- [Android 14–15 camera option missing (addpipe)](https://blog.addpipe.com/html-file-input-accept-video-camera-option-is-missing-android-14-15.md)
- [Geolocation spec](https://w3c.github.io/geolocation/)
- [GPS accuracy](https://archive.gps.gov/systems/gps/performance/accuracy/)
- [DeviceOrientation requestPermission (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static)
- [Orientation spec draft](https://www.w3.org/TR/orientation-event/)
- [Chrome 151 release notes](https://developer.chrome.com/release-notes/151)
- [deviceorientationabsolute support](https://caniuse.com/mdn-api_window_deviceorientationabsolute_event)
- [WebKit: autoGainControl](https://bugs.webkit.org/show_bug.cgi?id=204444)
- [Generic Sensor API](https://developer.chrome.com/docs/capabilities/web-apis/generic-sensor)
- [Web NFC support](https://caniuse.com/webnfc)
- [Background Fetch support](https://caniuse.com/mdn-api_backgroundfetchmanager)
- [Vercel function limits](https://vercel.com/docs/functions/limitations)
- [Supabase file limits](https://supabase.com/docs/guides/storage/uploads/file-limits)
- [Supabase resumable uploads](https://supabase.com/docs/guides/storage/uploads/resumable-uploads)
- [createSignedUploadUrl](https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl)
- [iOS video policies (playsinline)](https://webkit.org/blog/6784/new-video-policies-for-ios/)
