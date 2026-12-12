# Contractul dintre front-end-uri și server · v2.1

**v2.1, 12 dec., 12:30:** încărcare cu reluare (tus), clipuri până la 500 MB, miniaturi în timp ce lucrează jobul, poster pentru clip (din `docs/domain/ux.md`).

**v2, 12 dec., 12:20.** Strânge ce am acceptat în jurnal: răspunsurile din `docs/domain/functii.md` §6, propunerea `from`/`to` a lui Alex, lineup, live, selfie din mai multe unghiuri, Cheers Cam. Orice schimbare de aici încolo se anunță în jurnal, înainte de commit.

## 0. Reguli generale

- **O singură adresă.** Serverul FastAPI servește și API-ul, și paginile: `/app` (modulul fanului, Alex), `/host` (macheta Peach Please, Robert), `/dashboard` și `/screen` (Robert). Fără CORS. Un singur tunel HTTPS pentru demo.
- **Autentificare:** `Authorization: Bearer <token>` la tot ce ține de un om. Paginile publice (`/api/lineup`, `/api/live`, `/api/stats`) nu cer token.
- **Ore:** ISO 8601 cu fus orar, de exemplu `2026-12-12T18:00:00+02:00`.
- **Erori:** mereu `{ "error": "cod_scurt", "message": "text în română pentru om" }`. Coduri: 400 `bad_request`, 401 `bad_token`, 403 `no_consent`, 404 `not_found`, 413 `too_large`, 415 `bad_type`, 422 `no_face` / `many_faces` (doar la selfie), 500 `server_error`. Front-end-ul arată `message`.
- **Mod fals:** fiecare front-end are un comutator `MOCK` care întoarce exact formele de mai jos, ca să nu aștepte serverul.

## 1. Înscriere

`POST /api/join` (multipart)

| Câmp | Tip | Note |
|---|---|---|
| `event` | text | `hackstage` |
| `name` | text | prenume, apare pe clip |
| `age_band` | `18+` \| `16-17` \| `14-15` | declarat de om; la demo doar `18+` |
| `consent` | `true` | obligatoriu doar dacă trimite `selfie` |
| `selfie` | JPEG, opțional | maxim 1280 px; fără el omul doar urcă |

Răspuns: `{ "user_id": "u_ab12", "token": "…", "fan_number": 42, "can_search": true }`

`POST /api/join/frame` (multipart, cu token) · cadre în plus pentru selfie-ul din mai multe unghiuri

| Câmp | Tip | Note |
|---|---|---|
| `frame` | JPEG | maxim 640 px |
| `angle` | `center` \| `left` \| `right` \| `up` \| `down` | dat de MediaPipe pe telefon |

Răspuns: `{ "accepted": true, "angles_done": ["center", "left"], "complete": false }`. La `complete: true` (centru + stânga + dreapta) omul e gata de căutat. Selfie-ul simplu din `/api/join` contează ca `center`.

`POST /api/me/match` (multipart, cu token) · „ești în poza asta?” pentru galeria din aplicație

| Câmp | Tip | Note |
|---|---|---|
| `photo` | JPEG | miniatură, maxim 800 px; pentru clipuri, un cadru |

Răspuns: `{ "me": true, "score": 0.52, "faces": 3 }`. Poza nu se păstrează. 403 `no_consent` dacă omul n-are selfie. La `/api/join`, `name` e opțional.

## 2. Încărcare în fondul comun

`POST /api/media` (multipart, un fișier pe cerere, cu token)

| Câmp | Tip | Note |
|---|---|---|
| `file` | `image/jpeg`, `image/png`, `image/heic`, `video/mp4`, `video/quicktime` | pozele JPEG (maxim 1920 px) când se poate; HEIC îl convertește serverul (`pillow-heif`); clipurile așa cum sunt, HEVC inclus, maxim 60 s și 500 MB |
| `taken_at` | ISO 8601, opțional | la poze, `DateTimeOriginal` citit cu `exifr` înainte de micșorare; lipsă → serverul ia EXIF, apoi `com.apple.quicktime.creationdate` / `creation_time` din ffprobe, apoi ora primirii. Nu folosim `lastModified`. |
| `lat`, `lon` | număr, opțional | |
| `source` | `fan` \| `photo_corner` \| `cheers_cam` | implicit `fan` |

Răspuns: `{ "media_id": "m_91", "status": "queued" }`

**Clipurile mari** merg prin tus (încărcare cu reluare): `POST /api/upload/` (protocol tus 1.0, `tus-js-client` în pagină, `tuspyserver` pe server). Metadatele tus: `filename`, `taken_at`, `source`, `token`. La final serverul creează același `media_id`. Pozele pot merge direct pe `/api/media`.

`GET /api/media/{media_id}` → `{ "status": "queued | indexed | error", "faces": 3, "taken_at": "…", "time_source": "phone | file | upload" }`

## 3. Cheers Cam

`POST /api/cheers` (cu token) → `{ "t": "…" }` · fanul a scanat QR-ul de la „bar”. Serverul ia din clipurile `cheers_cam` cele 10 secunde de după `t` și le leagă de om, chiar fără potrivire de față.

Răspuns: `{ "ok": true, "window": { "from": "…", "to": "…" } }`

## 4. Senzori

`POST /api/sensors` (JSON, cu token), pachete la 2 s cât e deschis ecranul live

```json
{ "samples": [ { "t": "2026-12-12T11:02:05+02:00", "level": 0.62, "motion": 0.31, "lat": 44.47, "lon": 26.06 } ] }
```

`level` e nivelul relativ al microfonului, 0–1 (nu dB reali). `motion` e accelerația fără gravitație. `lat`/`lon` opționale.

`GET /api/live` (public) → `{ "energy": 0.72, "phones": 14, "peak": { "t": "…", "slot": "Deschiderea" } }`

## 5. Lineup

`GET /api/lineup` (public) → `[ { "slot": "Trecerea juriului", "stage": "Masa Zoro", "start": "…", "end": "…", "song": "demo" } ]`

La demo, lineup-ul e programul hackathonului. Fișierul stă în `server/lineup.json`.

## 6. Aftermovie

`POST /api/clips` (JSON, cu token)

```json
{ "song": "auto", "vertical": true, "from": "2026-12-12T18:00:00+02:00", "to": "2026-12-12T20:00:00+02:00", "exclude_faces": [] }
```

`song`: numele unui folder din `server/songs/` (de ex. `melodic-trap`, `hip-hop`) sau `"auto"` = piesa implicită. Opțional `duration` (secunde, 15–30) și `seed` (alt montaj din aceleași momente). `from`/`to` lipsă = toată ziua. Răspuns: `{ "job_id": "j_7" }`

`GET /api/clips/{job_id}` (front-end-ul întreabă la 2 s)

```json
{
  "status": "queued | working | done | no_match | error",
  "progress": 0.6,
  "pending_media": 0,
  "song": "demo",
  "from": "…", "to": "…",
  "video_url": "/files/j_7_k3f9x2.mp4",
  "poster_url": "/files/j_7_k3f9x2.jpg",
  "end_card": { "label": "Motorul ringului", "fan_number": 42, "stats": ["7 momente", "3 filmate de alții"] },
  "moments": [
    { "media_id": "m_91", "taken_at": "…", "time_source": "phone", "slot": "Trecerea juriului", "stage": "Masa Zoro", "by_me": false, "source": "fan", "angles": [], "thumb_url": "/files/t_m91_a8.jpg" }
  ]
}
```

`moments[]` cu `thumb_url` apar deja cât `status` e `working`, ca pagina să arate „te-am găsit aici” înainte să fie gata clipul. `video_url` e MP4 H.264/AAC, cu `faststart`, cam 20 MB, iar serverul răspunde la cereri `Range` (redare pe iPhone). Se descarcă fără token, are nume greu de ghicit și dispare la `DELETE /api/me`. Clipul poartă eticheta „Montaj realizat automat cu AI din imagini reale”.

`GET /api/clips/{job_id}/faces` → `[ { "face_id": "f_12", "url": "/files/f_12_x9.jpg" } ]` · pentru „Ești tu?”; fețele respinse merg în `exclude_faces` la o cerere nouă.

`POST /api/clips/{job_id}/shared` → 204 · omul a apăsat pe distribuire.

## 7. Ștergerea datelor

`DELETE /api/me` → 204. Șterge selfie-ul, amprentele, senzorii, fișierele omului și clipurile lui. Tokenul nu mai merge.

## 8. Tabloul casei de discuri

`GET /api/stats` (public)

```json
{
  "event": "hackstage", "users": 12, "media": 240, "clips_created": 9, "clips_shared": 4,
  "by_song": [ { "song": "demo", "clips": 9, "shared": 4 } ],
  "by_slot": [ { "slot": "Trecerea juriului", "clips": 5, "media": 80 } ],
  "sponsors": [ { "logo": "Sponsor A", "media": 31, "seconds": 74 } ],
  "energy_peak": { "t": "…", "slot": "…" }
}
```

**Sponsori (propus de Alex, 12 dec., neanunțat încă; doar câmpuri noi, cele vechi rămân la fel).** Fiecare rând din `sponsors`:

```json
{
  "logo": "Sponsor A",
  "media": 31, "seconds": 74,
  "clips": 9, "clip_seconds": 21.4, "shared_clips": 4, "shared_seconds": 9.8,
  "screen_share": 0.06, "screen_share_max": 0.14,
  "zones": [ { "zone": "jos", "seconds": 12.1 }, { "zone": "sus-dreapta", "seconds": 4.0 } ],
  "roles": [ { "role": "drop", "seconds": 3.2 }, { "role": "slowmo", "seconds": 2.9 } ],
  "places": [ { "stage": "Scena mare", "slot": "Seara", "seconds": 15.0 } ],
  "points": [ { "lat": 44.4268, "lon": 26.1025, "seconds": 3.0 } ]
}
```

- `media`, `seconds`: în câte fișiere din fondul comun apare logo-ul și câte secunde de filmare (pozele contează la fișiere, cu 0 s).
- `clips`, `clip_seconds`: în câte aftermovie-uri terminate se vede și câte secunde în total; `shared_*`, la fel, doar pentru cele distribuite. Un logo se numără cât timp cel puțin jumătate din el e în decupajul 9:16. Secvențele generate cu AI nu se numără.
- `screen_share`: cât din ecran ocupă în medie (0–1); `screen_share_max`: cel mai mare cadru.
- `zones`: unde apare în cadru (`sus` / `mijloc` / `jos`, cu `-stânga` / `-dreapta` când nu e pe centru).
- `roles`: în ce bucăți din montaj (`opener`, `build`, `drop`, `fast`, `slowmo`, `medium`, `outro`).
- `places`: scena și slotul din lineup după ora filmării. `points`: doar pentru fișierele urcate cu `lat`/`lon`.
- Lista e ordonată după `clip_seconds`, apoi după `seconds`. Logo-urile fără nicio apariție apar cu zero.

`POST /api/admin/logos` (antetul `x-admin`, multipart `name` + `file`) → `{ "logos": [ … ], "queued": 12 }` · adaugă sau înlocuiește logo-ul unui sponsor în `data/logos/` și îl caută în tot fondul. La demo, doar logo-uri inventate. 422 dacă desenul are prea puțin detaliu ca să fie recunoscut.
`POST /api/admin/logos/rescan` (antetul `x-admin`) → `{ "logos": [ … ], "queued": 240 }` · caută din nou toate logo-urile în tot fondul.

**Sponsori, câmpuri pentru tabloul de sponsori (propus de Alex, 12 dec., neimplementat; doar câmpuri noi, cele de mai sus rămân la fel).** Mock-ul tabloului citește exact forma asta.

Filtre opționale: `GET /api/stats?day=2026-07-11&stage=Scena%20mare`. `day` e ziua de festival: ce se filmează până la 06:00 dimineața se numără la ziua de dinainte. `stage` e un nume din `places[].stage`. Fără filtre, totul e pe tot evenimentul. Răspunsul le repetă în `filter`.

Câmpuri noi la rădăcina răspunsului:

```json
{
  "filter": { "day": "2026-07-11", "stage": null },
  "drops": [ { "id": "d_412", "t": "2026-07-12T00:41:07+03:00", "stage": "Scena mare", "slot": "Seara", "clips": 14, "energy": 0.93 } ]
}
```

- `drops`: drop-urile live găsite din sunet. Pentru fiecare clip din fond se caută vârful de volum de după o pauză sau o creștere. Vârfurile din clipuri diferite, la cel mult 2 s distanță pe `taken_at`, devin un singur drop dacă apar în cel puțin 2 clipuri. `stage` și `slot` vin din lineup (§5), `clips` e numărul de clipuri care l-au prins, iar `energy` e energia sălii în acel moment, din §4 (0–1, `null` fără senzori).

Câmpuri noi în fiecare rând din `sponsors`:

```json
{
  "category": "Răcoritoare",
  "uploaders": 311, "photos": 174, "videos": 366, "used_media": 166, "shared_media": 107,
  "drops_seen": [ { "drop": "d_412", "seconds": 3.1 } ],
  "drop_seconds": 437.2, "drop_screen_share": 0.13, "energy_seconds": 512.0,
  "hours": [ { "t": "2026-07-11T22:00:00+03:00", "seconds": 12.0, "drop_seconds": 3.1 } ],
  "prominence": [ { "from": 0, "to": 0.02, "seconds": 40.1 }, { "from": 0.02, "to": 0.05, "seconds": 210.4 } ],
  "placements": [ { "placement": "LED Scena mare", "stage": "Scena mare", "orb": 612, "media": 226, "seconds": 812.4, "clip_seconds": 498.6, "screen_share": 0.106, "drop_seconds": 328.0 } ],
  "devices": [ { "model": "iPhone 15 Pro", "os": "iOS", "media": 92 } ],
  "meta": { "gps": 348, "taken_at": 513, "portrait": 437, "upload_delay_s": 12360 },
  "top": [ { "media_id": "m_8f2", "t": "…", "stage": "Scena mare", "slot": "Seara", "drop": "d_412", "clips": 10, "screen_share": 0.214, "zone": "sus", "device": "iPhone 15 Pro", "lat": 43.9517, "lon": 28.6348 } ],
  "targets": { "clip_seconds": { "goal": 1000, "done": 847 }, "drops": { "goal": 45, "done": 47 }, "shared_clips": { "goal": 240, "done": 190 } }
}
```

- `uploaders`: câți fani diferiți au urcat fișiere cu logo-ul. `photos` + `videos` = `media`.
- `used_media`: câte fișiere cu logo au intrat în cel puțin un aftermovie. `shared_media`: câte au intrat într-un aftermovie distribuit.
- `drops_seen`: drop-urile din `drops` în care logo-ul era în cadru, cu secundele de logo din fereastra de ±5 s din jurul drop-ului. `drop_seconds` e suma lor, iar `drop_screen_share` e ecranul mediu ocupat de logo în ferestrele astea.
- `energy_seconds`: secundele cu logo filmate când energia sălii (§4) era de cel puțin 0,8.
- `hours`: secundele cu logo pe fiecare jumătate de oră, după `taken_at`. `t` e începutul intervalului. Intervalele goale lipsesc.
- `prominence`: secundele cu logo pe trepte de ecran ocupat. Treptele sunt 0–2%, 2–5%, 5–10%, 10–20% și peste 20%. O poză se numără cu 0,5 s.
- `placements`: suportul fizic. Referința se pune ca `data/logos/<Sponsor>--<Plasament>.png`. Un fișier fără `--` e plasamentul `principal`. `orb` e numărul de puncte ORB din referință: sub 150, logo-ul are prea puțin detaliu.
- `devices`: modelul telefonului, din EXIF `Make`/`Model` la poze și `com.apple.quicktime.model` sau eticheta `model` din ffprobe la clipuri. Fără model → `"Necunoscut"`.
- `meta`: câte fișiere au GPS, câte au ora din fișier (`time_source` `phone` sau `file`) și câte sunt verticale (după rotație). `upload_delay_s` e mediana dintre `taken_at` și primirea fișierului.
- `top`: cel mult 6 fișiere, ordonate după `clips` × `screen_share`, cu bonus pentru drop. `zone` ca în `zones`. `lat`/`lon` lipsesc fără GPS.
- `targets`: țintele din contractul sponsorului, mereu pe tot festivalul, indiferent de filtre. `null` dacă nu are ținte.
- Câmpuri noi la `places[]`: `media` și `clip_seconds`. Câmpuri noi la `points[]`: `t` și `drop` (id-ul drop-ului sau `null`).

`POST /api/admin/sponsors` (antetul `x-admin`, JSON) → `{ "logo": "Fizzlo", "category": "Răcoritoare", "targets": { "clip_seconds": 1000, "drops": 45, "shared_clips": 240 } }` · pune categoria și țintele unui sponsor în `data/sponsors.json`.

`POST /api/push` (fără token la demo, doar din tablou) → `{ "text": "Bisul începe în 2 minute. Filmează acum!" }` · ecranele `/app` și `/host` deschise îl afișează la următoarea întrebare a lui `/api/live`, unde apare ca `push: { "text", "t" }`.
