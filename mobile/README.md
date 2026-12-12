# Peach Please · aplicația nativă (Expo)

Parodia aplicației unui festival (aprobată de juriu), cu tab-ul nostru **Aftermovie**: acord, selfie, pozele de azi din galerie, aftermovie-ul făcut de server. Logo, desene și texte proprii; fonturi Anton + Inter (Google Fonts).

- Expo SDK 58, TypeScript, expo-router (`src/app/`)
- Serverul: `src/lib/api.ts` → `API_URLS` (întâi `https://peach-please.ro`, apoi tunelul RunPod). Aplicația îl alege pe primul care răspunde.
- Identificatori: `ro.zoro.peachplease` (iOS și Android), slug `peach-please`

## Ecrane

| Tab | Ce face |
|---|---|
| Home | banda verde, logo, GET TICKETS / CHECK IN / TOP UP / MY AFTERMOVIE, anunțuri, FAQ |
| Line-up | `GET /api/lineup`, pe zile, slotul de acum marcat LIVE |
| Map | hartă desenată (SVG) cu scenele; punctele „ai fost aici” vin din momentele clipului |
| Wallet | sold și QR de check-in **false** (decor) |
| Aftermovie | 1 acord + vârstă → 2 selfie (`POST /api/join`) → 3 pozele de azi (`POST /api/media`, cu progres) → 4 clip (`POST /api/clips`, întrebare la 2 s, video, distribuire, salvare) · ⚙︎ Setări: „Șterge-mi datele” (`DELETE /api/me`) |

Banner „push”: aplicația întreabă `GET /api/live` la 10 s și arată `push.text`.

## Pornire rapidă (Expo Go, pe orice telefon)

```bash
cd mobile
npm install
npx expo start
```

Scanezi QR-ul din terminal cu camera iPhone-ului (sau cu Expo Go pe Android). Telefonul și laptopul în aceeași rețea; dacă nu merge, `npx expo start --tunnel`.

Limită Expo Go: accesul la galerie e parțial pe Android. Pentru demo folosește build-ul de dezvoltare de mai jos.

## Build pe iPhone-ul echipei (recomandat pentru demo)

1. Xcode instalat, iPhone legat prin cablu, „Developer Mode” pornit pe telefon (Setări → Confidențialitate și securitate).
2. În Xcode → Settings → Accounts, adaugi contul Apple al echipei.
3. Rulezi:

```bash
cd mobile
npx expo run:ios --device
```

Alegi iPhone-ul din listă. La prima rulare Xcode cere echipa de semnare: alege contul echipei (bundle id `ro.zoro.peachplease`). Dacă telefonul spune „Untrusted Developer”: Setări → General → VPN și gestionare dispozitive → Ai încredere.

Simulator: `npx expo run:ios` (sau `npx expo start --ios` pentru Expo Go). În simulator nu merge camera, deci selfie-ul se testează doar pe telefon.

Android: `npx expo run:android --device` (cablu USB, depanare USB pornită).

## Verificări

```bash
npx tsc --noEmit
npx expo-doctor
npx expo export --platform ios
```

Capturi din simulator: `docs/screenshot-home.png`, `docs/screenshot-aftermovie.png`.
