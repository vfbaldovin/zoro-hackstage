# Contractul dintre aplicație și server

Propunere de pornire. O confirmăm toți trei înainte de 10:30, apoi orice schimbare se anunță în jurnal.

Adresa serverului: un singur loc în aplicație, o constantă `API_URL`.

## 1. Înscriere: acord și selfie

`POST /api/join` (multipart)

| Câmp | Tip | Note |
|---|---|---|
| `event` | text | codul evenimentului, de exemplu `hackstage` |
| `name` | text | prenume, apare pe clip |
| `consent` | `true` | fără el serverul refuză |
| `selfie` | fișier JPEG | micșorat pe telefon la cel mult 1280 px |

Răspuns: `{ "user_id": "u_ab12", "token": "…" }`

Tokenul merge apoi în antetul `Authorization: Bearer …` la toate cererile.

## 2. Încărcare de poze și clipuri

`POST /api/media` (multipart, un fișier pe cerere)

| Câmp | Tip | Note |
|---|---|---|
| `file` | JPEG sau MP4 | clipuri de cel mult 60 s |
| `taken_at` | ISO 8601 | ora la care a fost făcut, din galerie |
| `lat`, `lon` | număr | opțional, dacă telefonul le dă |

Răspuns: `{ "media_id": "m_91", "status": "queued" }`

## 3. Date din senzori (modul live)

`POST /api/sensors` (JSON)

```json
{
  "samples": [
    { "t": "2026-12-12T11:02:05Z", "db": -22.5, "motion": 0.31, "lat": 44.47, "lon": 26.06 }
  ]
}
```

`db` este nivelul de zgomot dat de telefon, `motion` este mărimea accelerației fără gravitație. Se trimit în pachete, o dată la 10 secunde.

## 4. Cererea de aftermovie

`POST /api/clips` (JSON): `{ "song": "demo", "vertical": true }`

Răspuns: `{ "job_id": "j_7" }`

`GET /api/clips/{job_id}`

```json
{
  "status": "queued | working | done | no_match | error",
  "progress": 0.6,
  "moments_found": 7,
  "video_url": "/files/j_7.mp4",
  "moments": [
    { "media_id": "m_91", "taken_at": "…", "lat": 44.47, "lon": 26.06, "by_me": false }
  ]
}
```

Aplicația întreabă o dată la 2 secunde până când `status` e `done`, `no_match` sau `error`.

## 5. Harta și graficul serii

`GET /api/me/night` → `{ "points": [ { "t": "…", "lat": …, "lon": …, "kind": "photo | video | sensor" } ], "energy": [ { "t": "…", "value": 0.8 } ], "peak": { "t": "…", "label": "Cel mai tare moment" } }`

## 6. Ștergerea datelor

`DELETE /api/me` → șterge selfie-ul, datele din senzori și tot ce a urcat omul.

## 7. Tabloul casei de discuri

`GET /api/stats` → `{ "event": "hackstage", "users": 12, "media": 240, "clips_created": 9, "clips_shared": 4, "by_song": [ { "song": "demo", "clips": 9 } ] }`

`POST /api/clips/{job_id}/shared` → aplicația anunță că omul a apăsat pe distribuire.
