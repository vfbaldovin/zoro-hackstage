# Integrarea în aplicația festivalului: aplicația gazdă + modulul nostru web

Cercetare făcută pe 12 dec. 2026, după-amiaza. Scop: să arătăm cum intră produsul nostru în aplicația oficială a unui festival (exemplul din pitch: Beach, Please!) fără SDK și fără program de parteneri, și ce construim **azi** ca să arătăm asta convingător.
Documentul nu schimbă `docs/contract.md`. Endpoint-urile noi sunt **propuneri** (secțiunea 4.5) și se confirmă de toți trei.
Ce nu am putut verifica e marcat **[neverificat]** și strâns la final.

> Ipoteze despre aplicația Beach, Please! (din brief, nu verificate de noi): aplicație nativă făcută la comandă, cu lineup, program, favorite + push, hartă cu locația live, check-in, premii și conturi cashless pe brățară, nominale. Nu are SDK public sau program de parteneri.

---

## 1. Pe scurt

- **Forma:** festivalul adaugă în aplicația lui un tab „Aftermovie” care deschide **modulul nostru web** într-un WebView (WKWebView pe iOS, WebView pe Android). Același modul merge și singur, în browser, din QR, fără instalare.
- **Autentificare:** serverul festivalului semnează un **JWT de scurtă durată** (5 min) cu un **ID pseudonim** al omului (nu nume, nu e-mail, nu ID de brățară). Aplicația îl dă modulului prin punte; serverul nostru îl verifică cu cheia publică a festivalului și îl schimbă pe o sesiune a noastră. Fără OAuth complet: e prea mult pentru ei și nu ne trebuie identitatea.
- **Puntea:** un obiect JS mic (`window.FestivalBridge`) cu 5 mesaje: context, traseu, distribuire, notificare, închidere. Efort la ei: **~6–9 zile-om** în total (iOS + Android + backend + testare). Estimarea noastră.
- **Traseul:** nu îl înregistrăm noi. Aplicația festivalului are deja locația; cel mai ieftin e să trimită **vizite pe scene** (scena, intrare, ieșire), din geofence-uri pe fiecare scenă, nu puncte GPS brute. Fără fundal, traseul se reconstruiește din ora fișierelor urcate + check-in + favorite + lineup.
- **Fără instalare:** Instant Apps de la Google **nu mai există din decembrie 2025**. App Clip există, dar nu ne trebuie: QR-ul duce la un **link universal** care deschide tabul din aplicație dacă e instalată, altfel modulul web în browser.
- **Date personale:** festivalul este **operator**, noi suntem **persoană împuternicită** (Art. 28 GDPR), cu DPA. Nu folosim datele în scopuri proprii, ca să nu devenim operatori asociați. Casa de discuri primește doar cifre agregate. Fețele se procesează doar pe serverul nostru, în UE.
- **Demo azi:** o **machetă de aplicație de festival** cu brand inventat (nu Beach, Please! fără acord scris), ca pagină web pe telefon, care deschide modulul nostru real și îi trimite un token semnat și un traseu. Puntea și schimbul de token sunt reale; push-ul, fundalul și brățara sunt simulate. Efort total ~3–4 h împărțite la trei.

---

## 2. Arhitectura

```
┌──────────────────────────── TELEFONUL FANULUI ─────────────────────────────┐
│                                                                            │
│  APLICAȚIA FESTIVALULUI (nativă, a lor)                                    │
│  Lineup · Program · Favorite · Hartă+locație · Check-in · Brățară cashless │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ Tab „Aftermovie” = WebView (WKWebView / Android WebView)             │  │
│  │   https://app.<domeniul-nostru>/e/<eventId>                          │  │
│  │   MODULUL NOSTRU WEB: acord · selfie (MediaPipe) · urcare ·          │  │
│  │   progres · clip · Wrapped · „Șterge-mi datele”                      │  │
│  │        ▲  window.FestivalBridge (postMessage, JSON)  │               │  │
│  └────────┼─────────────────────────────────────────────┼───────────────┘  │
│           │ context: token, lineup, favorite,            │ cereri: share,   │
│           │ vizite pe scene                              │ notifică, închide│
└───────────┼──────────────────────────────────────────────┼─────────────────┘
            │                                              │ HTTPS
            │ (1) cere token                               ▼
┌───────────┴──────────────┐  (2) JWKS / cheie publică  ┌──────────────────────────────┐
│ SERVERUL FESTIVALULUI    │ ─────────────────────────▶ │ SERVERUL NOSTRU (FastAPI, UE)│
│ conturi, brățări, push   │                            │ /api/host/session (JWT→sesiune)│
│ semnează JWT (ES256)     │ ◀───────────────────────── │ fond comun, YuNet+SFace,     │
│ trimite push (APNs/FCM)  │  (3) webhook „clip gata”   │ montaj ffmpeg, lineup,       │
└──────────────────────────┘      (doar ID pseudonim)   │ energie live, statistici     │
                                                        └──────────────┬───────────────┘
                                                                       │ doar cifre agregate
                                                                       ▼
                                                        ┌──────────────────────────────┐
                                                        │ TABLOUL CASEI DE DISCURI     │
                                                        │ + ECRANUL MARE (energie)     │
                                                        └──────────────────────────────┘

Fără aplicație instalată: QR / NFC → https://app.<domeniul-nostru>/e/<eventId>
  → browser (Safari/Chrome), același modul, cont anonim al nostru + acord pe ecran.
```

Principiul: **identitatea stă la festival, fețele stau la noi.** Festivalul nu primește niciodată amprente de față; noi nu primim niciodată nume, e-mail, telefon sau ID de brățară.

---

## 3. Cine ce face

| Lucru | Aplicația festivalului (gazda) | Modulul nostru web | Serverul nostru |
|---|---|---|---|
| Cont și identitate | Are contul și brățara. Calculează ID-ul pseudonim. | Nu vede identitatea. | Primește doar ID-ul pseudonim, verifică semnătura. |
| Token de intrare | Cere de la serverul lor un JWT de 5 min și îl dă prin punte. | Îl trimite la `/api/host/session`. | Verifică (JWKS), emite sesiune proprie (cookie `HttpOnly` sau token). |
| Acord pentru față (Art. 9) | Nu. Doar afișează tabul. | **Da**: ecranul de acord + selfie. Acordul se dă în modul. | Păstrează dovada acordului (oră, versiunea textului, ID pseudonim). |
| Selfie cu întoarcerea capului | Permite camera în WebView (cheia din Info.plist / permisiunea Android + delegatul de captură). | MediaPipe Face Landmarker live, alege 3–5 cadre. | YuNet + SFace, 3–5 amprente pe om. |
| Urcare poze/clipuri | Pe Android trebuie să implementeze alegerea fișierelor (`onShowFileChooser`). | `<input type="file" multiple>`, citește ora din EXIF înainte de urcare, urcare pe bucăți. | Stochează, scoate GPS-ul din fișierele altora, indexează fețe. |
| Lineup și favorite | Le are deja; le dă prin punte (sau oferă un URL JSON). | Le folosește pentru afișare. | Lineup-ul oficial îl ia direct de la festival (sursa de adevăr), favoritele doar ca indiciu. |
| Traseu / locație | Geofence pe fiecare scenă, trimite **vizite pe scene**. | Nu înregistrează în fundal. Cât e deschis, poate citi `geolocation` (opțional). | Corelează vizitele + ora fișierelor + lineup → cartonașe de moment. |
| Senzori live (zgomot, mișcare) | Nimic în plus. | Web Audio + `DeviceMotionEvent`, doar cât e deschis. | Agregă pentru ecranul mare. |
| Distribuire și salvare clip | Foaia nativă de distribuire (pe Android obligatoriu prin punte). | Cere `share` prin punte; în browser folosește Web Share. | Servește MP4 printr-un link semnat, de scurtă durată. |
| Notificări | Trimite push-ul (APNs/FCM) cu deep link spre tab. | — | Apelează webhook-ul festivalului: „clip gata pentru `<pid>`”, „filmează acum” (pe segment). |
| Ștergere | Când omul își șterge contul, ne anunță (webhook). | Butonul „Șterge-mi datele”. | Șterge tot ce ține de `pid`; confirmă festivalului. |
| Tablou casa de discuri | — | — | Doar agregate (prag minim de oameni pe celulă). |

---

## 4. Autentificare și puntea de date

### 4.1 Ce variantă de autentificare

| Variantă | Ce cere de la festival | Pentru noi | Verdict |
|---|---|---|---|
| **A. JWT semnat de serverul festivalului** (recomandat) | Un endpoint care semnează (ES256) și o cheie publică expusă (JWKS). ~1–2 zile backend. | Verificăm offline, fără apel la ei. Nu vedem identitatea. | **Da.** Cel mai mic efort pentru ei, cel mai mic risc de date. |
| B. OAuth2 / OIDC cu festivalul ca furnizor de identitate | Un server de autorizare complet (dacă nu au deja). | Primim `id_token`; ar trebui să cerem doar `sub` pereche (pairwise). | Doar dacă au deja OIDC. Altfel e prea mult pentru un tab. |
| C. Token de unică folosință în link | Un link generat de serverul lor, folosit o singură dată, 10 min. | Simplu, merge și din push, SMS, e-mail. | **Da, ca rezervă** pentru push și pentru deschiderea în browser din aplicație. |

**De ce nu dăm tokenul în URL (query):** ajunge în istoricul browserului, în loguri și în antetul `Referer`. Îl dăm prin punte. Când nu se poate (link din push), folosim varianta C, cu token valabil o singură dată, pus în fragmentul URL (`#lt=…`, care nu pleacă la server) și șters din bară imediat cu `history.replaceState`.

**ID-ul pseudonim (`pid`):** `pid = base64url(HMAC-SHA256(cheie_secretă_festival, festival_user_id + ":" + event_id))`. E stabil pentru același om la același eveniment, nu se poate întoarce în cont fără cheia lor și diferă de la un eveniment la altul, deci nu putem lega omul între festivaluri. Brățara cashless **nu intră deloc** în flux.

**Conținutul JWT-ului** (semnat ES256, `kid` în antet):

```json
{
  "iss": "https://api.festival-exemplu.ro",
  "aud": "aftermovie.domeniul-nostru",
  "sub": "pid_9fQ2kLx0bA7…",
  "event": "bp2027",
  "age_band": "18+",
  "locale": "ro",
  "iat": 1797086400,
  "exp": 1797086700,
  "jti": "c1b7f1e2-…"
}
```

- `age_band` (`18+`, `16-17`, `14-15`) vine din datele biletului, dacă festivalul le are; altfel omul o declară în modul (vezi `minori.md`). Nu primim data nașterii.
- Pe server: verificăm semnătura, `aud`, `exp`, `jti` nefolosit (anti-reluare), apoi emitem sesiunea noastră. Biblioteci: `PyJWT` sau `joserfc` în Python **[versiunile neverificate azi]**.

### 4.2 Puntea: forma mesajelor

Un singur plic pentru toate mesajele, în ambele direcții:

```json
{ "v": 1, "id": "m-42", "type": "context", "payload": { } }
```

**Gazda → modul, la pornire (`context`):**

```json
{
  "v": 1,
  "id": "h-1",
  "type": "context",
  "payload": {
    "token": "eyJhbGciOiJFUzI1NiIsImtpZCI6ImZlc3QtMjAyNyJ9…",
    "event": "bp2027",
    "host": { "app": "festival-ios", "version": "4.12.0", "platform": "ios" },
    "theme": { "accent": "#FF3D7F", "dark": true },
    "lineup_url": "https://api.festival-exemplu.ro/public/bp2027/lineup.json",
    "favourites": ["act_412", "act_077"],
    "stage_visits": [
      { "stage": "main",  "from": "2027-07-09T21:02:00+03:00", "to": "2027-07-09T22:41:00+03:00" },
      { "stage": "beach", "from": "2027-07-09T22:55:00+03:00", "to": "2027-07-09T23:30:00+03:00" }
    ],
    "checkins": [{ "gate": "A", "at": "2027-07-09T19:48:00+03:00" }],
    "capabilities": ["share", "notify_optin", "close", "open_external"]
  }
}
```

**Modul → gazdă (cereri):**

| `type` | Payload | Ce face gazda |
|---|---|---|
| `ready` | `{}` | Răspunde cu `context`. |
| `refresh_token` | `{}` | Cere alt JWT și trimite `context` doar cu `token`. |
| `share` | `{ "url": "https://…/c/abc.mp4", "title": "Aftermovie-ul meu" }` | Descarcă fișierul și deschide foaia nativă de distribuire (pe Android WebView nu există Web Share). |
| `notify_optin` | `{ "topic": "aftermovie_ready" }` | Abonează omul la push-ul „clipul tău e gata”. |
| `close` | `{}` | Închide tabul sau revine la ecranul anterior. |

**Cod în modul (detectează gazda, merge și fără ea):**

```js
// bridge.js — un fișier, fără dependențe
const send = (msg) => {
  const s = JSON.stringify({ v: 1, id: crypto.randomUUID(), ...msg });
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);          // react-native-webview
  else if (window.webkit?.messageHandlers?.festival) window.webkit.messageHandlers.festival.postMessage(s); // iOS nativ
  else if (window.FestivalAndroid) window.FestivalAndroid.postMessage(s);          // Android @JavascriptInterface
  else if (window.parent !== window) window.parent.postMessage(s, HOST_ORIGIN);    // demo: iframe
};
window.addEventListener('message', (e) => {
  if (window.parent !== window && e.origin !== HOST_ORIGIN) return;               // verificăm originea în iframe
  const msg = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
  if (msg?.type === 'context') onContext(msg.payload);
});
send({ type: 'ready' });
// fără răspuns în 800 ms → mod „singur în browser” (acord + cont anonim al nostru)
```

Gazda răspunde injectând `window.postMessage(JSON.stringify(msg), '*')` în pagina noastră (`evaluateJavaScript` pe iOS, `evaluateJavascript` pe Android, `webviewRef.postMessage` / `injectJavaScript` în react-native-webview). Pagina noastră acceptă `context` doar dacă tokenul trece verificarea pe server, deci un mesaj fals nu deschide nimic.

Reguli de securitate pentru gazdă: puntea se activează **doar** pentru originea noastră (verifică URL-ul paginii înainte de a răspunde), navigarea în WebView e limitată la domeniul nostru, iar linkurile externe se deschid în browser.

### 4.3 Ce trebuie să adauge festivalul și cât durează (estimarea noastră)

| Ce | iOS | Android | Backend |
|---|---|---|---|
| Tab/ecran „Aftermovie” cu WebView, temă, buton înapoi | 0,5 z | 0,5 z | — |
| Camera în WebView: `NSCameraUsageDescription` + `NSMicrophoneUsageDescription` (dacă nu există), delegatul `requestMediaCapturePermissionFor` care acordă doar originii noastre | 0,5 z | 0,5 z: `onPermissionRequest` care acordă doar `RESOURCE_VIDEO_CAPTURE` / `RESOURCE_AUDIO_CAPTURE` după permisiunea de sistem | — |
| Alegerea fișierelor din WebView | gata în WKWebView | 0,5 z: `onShowFileChooser` (fără el, `<input type=file>` nu face nimic) | — |
| Puntea (5 mesaje) + share nativ | 1 z | 1 z | — |
| Semnare JWT + JWKS + `pid` | — | — | 1 z |
| Webhook de push („clip gata”, „filmează acum”) + deep link `/aftermovie` | 0,25 z | 0,25 z | 1 z |
| Geofence pe scene → `stage_visits` (opțional, faza 2) | 1–2 z | 1–2 z | — |
| Testare + trimitere în magazine | 0,5 z | 0,5 z | 0,5 z |
| **Total** | **~3–5 z** | **~3–5 z** | **~2,5 z** |

Adică **~6–9 zile-om fără geofence**, ~10–13 cu ele. Dacă aplicația lor e în React Native sau Flutter, `react-native-webview` / `webview_flutter` au deja mare parte din asta, deci mai puțin.

### 4.4 Ce trebuie știut despre WebView (fapte verificate azi)

- **Camera în WKWebView:** `getUserMedia` e disponibil în WKWebView de la **iOS 14.3**, doar pe HTTPS. — [WebKit, bug 208667](https://bugs.webkit.org/show_bug.cgi?id=208667), [Kioskgroup](https://support.kioskgroup.com/article/920-webrtc-getusermedia-not-supported), [Twilio video.js 2.21.0](https://github.com/twilio/twilio-video.js/releases/tag/2.21.0)
- **Permisiunea pe iOS 15+:** delegatul `webView(_:requestMediaCapturePermissionFor:initiatedByFrame:type:decisionHandler:)` decide `grant` / `deny` / `prompt`. Fără el, omul vede întrebarea de permisiune **la fiecare** deschidere a camerei. Handlerul trebuie apelat, altfel camera rămâne neagră. — [Apple Developer Forums 682293](https://developer.apple.com/forums/thread/682293), [Ionic forum](https://forum.ionicframework.com/t/prevent-for-reprompting-webrtc-webview-permissions-ios15/215240), [Microsoft Q&A](https://learn.microsoft.com/en-us/answers/a/1173301)
- **react-native-webview:** `mediaCapturePermissionGrantType` (iOS 15+) are valorile `grantIfSameHostElsePrompt`, `grantIfSameHostElseDeny`, `deny`, `grant`, `prompt`; implicit `prompt`, adică „întreabă mereu”. Folosim `grantIfSameHostElseDeny`. Mai trebuie `allowsInlineMediaPlayback` (altfel video-ul camerei se deschide pe tot ecranul) și `mediaPlaybackRequiresUserAction={false}`. `injectedJavaScriptBeforeContentLoaded` nu e 100% sigur pe Android; documentația recomandă `injectedJavaScriptObject`, vizibil însă din toate cadrele paginii (deci nu punem tokenul acolo). — [react-native-webview, Reference.md](https://github.com/react-native-webview/react-native-webview/blob/master/docs/Reference.md)
- **Camera în Android WebView:** cererea vine în `WebChromeClient.onPermissionRequest`; `grant()` pe firul UI și **doar** resursele de care e nevoie (documentația numește greșit `grant(request.getResources())`). Aplicația trebuie să aibă deja permisiunea de sistem `CAMERA`. — [Android, PermissionRequest](https://developer.android.com/reference/android/webkit/PermissionRequest), [VIDA, cerințe cameră în WebView](https://docs.vida.id/identity-stack/verify/liveness/integration/liveness-web-sdk/webview-camera-prerequisites)
- **GPS din EXIF la urcare pe iPhone:** nesigur. WebKit are rapoarte din 2020 până în 2023 că pozele urcate prin `<input type=file>` pierd GPS-ul, în funcție de sursă (galerie sau cameră), de formatul HEIC și de versiunea iOS; în selectorul de poze omul poate porni/opri locația din „Opțiuni”. — [WebKit bug 207088](https://bugs.webkit.org/show_bug.cgi?id=207088), [WebKit bug 257534](https://bugs.webkit.org/show_bug.cgi?id=257534), [Apple Forums 733292](https://developer.apple.com/forums/thread/733292?answerId=758148022). **Concluzie:** ne bazăm pe **oră** (EXIF `DateTimeOriginal`, altfel `File.lastModified`) + vizitele pe scene de la gazdă, nu pe GPS-ul din fișier. Oricum, din fișierele altora noi **ștergem** GPS-ul la stocare.
- **Web Share:** în Android WebView `navigator.share` lipsește (raportat din 2020, nimic nou găsit); în WKWebView există de la iOS 14. Deci distribuirea trece **prin punte**, iar `navigator.share` doar în browser. — [Capacitor, discuția 3213](https://github-redirect.dependabot.com/ionic-team/capacitor/discussions/3213), [caniuse Web Share](https://caniuse.com/web-share), [web.dev](https://web.dev/articles/web-share)
- **MediaPipe în WebView:** nu am găsit rapoarte specifice pentru Face Landmarker în WKWebView. Există rapoarte de erori cu delegatul GPU pe iOS Safari (rezultate greșite la ImageSegmenter) și căderi ale procesului GPU în WKWebView pe iOS 26.4. WebGPU în WKWebView e activ implicit abia de la iOS 26. **Regula noastră:** pornim cu `delegate: "GPU"`, prindem eroarea și cădem pe `"CPU"`; dacă nici așa nu avem ≥10 cadre/s, trecem pe Varianta A din `selfie.md` (unghiul calculat pe server). — [MediaPipe issue 6142](https://github.com/google-ai-edge/mediapipe/issues/6142), [Apple Forums 822200](https://developer.apple.com/forums/thread/822200), [Apple Forums 770862](https://developer.apple.com/forums/thread/770862)
- **HTTPS:** obligatoriu pentru cameră, microfon, `DeviceMotion` și geolocație, în browser și în WebView. Pe Android, `getUserMedia` nu merge din `file://`. Azi: tunel HTTPS spre Mac-ul lui Virgil.

### 4.5 Propuneri pentru contract (de confirmat de toți trei)

- `POST /api/host/session` — body `{ token }` → verifică JWT-ul, răspunde `{ session, pid, age_band }`.
- `POST /api/host/context` — body `{ favourites, stage_visits, checkins }` → salvat pe `pid`, folosit la cartonașe.
- Webhook spre festival: `POST <url festival>/aftermovie/notify` — `{ pid, template: "clip_ready" | "film_now", deep_link }`, semnat HMAC.
- `POST /api/host/erase` — `{ pid }` de la festival, când omul își șterge contul.

---

## 5. Traseul și senzorii

### 5.1 Variantele, de la cea mai ieftină

| # | Sursa traseului | Cine | Baterie | Precizie pentru „la ce scenă erai” | Recomandare |
|---|---|---|---|---|---|
| 1 | **Fără fundal:** ora fișierelor urcate + check-in la poartă + favorite + lineup + locația citită când omul deschide aplicația | Noi + gazda | zero | Bună cât timp omul a filmat; goluri între clipuri | **Pornim cu asta** (și la demo) |
| 2 | **Geofence pe fiecare scenă** (intrare/ieșire) | Gazda | mică | Bună: scenele sunt puține și mari | Faza 2, recomandat |
| 3 | Locație continuă în fundal | Gazda | mare | Foarte bună | Doar dacă festivalul o are deja pentru hartă și omul a dat „Întotdeauna” |

Pentru cartonașe ne trebuie **vizite pe scene**, nu un traseu GPS. De aceea gazda ne trimite `stage_visits`, nu puncte brute (minimizarea datelor, secțiunea 7). Traseul „ca la Strava” rămâne în pitch.

### 5.2 iOS

- **Geofence-uri:** Core Location nu lasă o aplicație să urmărească mai mult de **20 de condiții (regiuni) simultan**, la fel cu noul `CLMonitor` (iOS 17+). Un festival are sub 20 de scene, deci încape. Există rapoarte de fiabilitate mai slabă pe iOS 17.3+ și iOS 18. — [Apple Forums 736099](https://developer.apple.com/forums/thread/736099), [Apple Forums 769113](https://developer.apple.com/forums/thread/769113), [Apple Forums 806783](https://developer.apple.com/forums/thread/806783), [Radar, limitele geofencing-ului pe iOS](https://radar.com/blog/limitations-of-ios-geofencing)
- **Schimbări semnificative de locație** (significant-change): foarte economice, dar grosiere (ordinul sutelor de metri), deci nu disting două scene vecine **[pragul exact neverificat azi]**. Folositoare doar ca „a fost la festival”.
- **Locație continuă în fundal:** cere modul de fundal „location” și, pe iOS 17+, `CLLocationUpdate.liveUpdates` cu `CLBackgroundActivitySession` (apare indicatorul albastru) **[detaliile pe iOS 26 neverificate azi]**. Scump pe baterie; doar dacă harta lor o face deja.
- **Mișcare după fapt:** `CMPedometer.queryPedometerData(from:to:)` dă pașii pe un interval trecut. Dezvoltatorii raportează că merge doar pe ~7 zile în urmă (nu e o limită documentată). Pentru noi ajunge: seara de festival e azi sau ieri. — [Apple, CMPedometer](https://developer.apple.com/documentation/coremotion/cmpedometer), [forum Expo](https://forums.expo.dev/t/is-the-pedometer-limited-to-the-last-7-days/3665). Asta o poate face **doar gazda** (nativ), nu modulul web.

### 5.3 Android

- **Serviciu în prim-plan pentru locație:** de la Android 14 fiecare serviciu în prim-plan își declară tipul (`location`) și permisiunea `FOREGROUND_SERVICE_LOCATION`, cu notificare vizibilă. Nu poate fi pornit din fundal decât cu excepții (de exemplu aplicația are permisiunea de locație în fundal). Google Play cere declararea folosirii în consolă. — [Android, tipuri de servicii](https://developer.android.com/develop/background-work/services/fgs/service-types), [Android, restricții de pornire din fundal](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start), [Google Play, cerințe](https://support.google.com/googleplay/android-developer/answer/13392821)
- **Geofence-uri:** Geofencing API din Google Play services, limită de 100 de geofence-uri pe aplicație pe dispozitiv **[neverificat azi]**; pentru intrări/ieșiri în fundal e nevoie de `ACCESS_BACKGROUND_LOCATION`.
- **Pași după fapt:** prin Health Connect o aplicație citește date până la **30 de zile înainte** de prima permisiune acordată; pentru mai vechi trebuie `PERMISSION_READ_HEALTH_DATA_HISTORY`. — [Android, Health Connect, citire agregată](https://developer.android.com/guide/health-and-fitness/health-connect/develop/aggregate-data), [HealthPermission](https://developer.android.com/reference/kotlin/androidx/health/connect/client/permission/HealthPermission). Pentru festival: opțional, faza 3.

### 5.4 Ce face modulul web singur

Cât e deschis: `navigator.geolocation` (o citire la deschidere și la fiecare urcare), Web Audio pentru zgomot relativ, `DeviceMotionEvent` pentru mișcare (pe iPhone cere apăsare pe buton). În WebView pe Android, geolocația din pagină merge doar dacă gazda o permite (`geolocationEnabled` în react-native-webview, `onGeolocationPermissionsShowPrompt` nativ). În fundal: nimic. Asta e intenționat: traseul de fundal e treaba aplicației care are deja permisiunea.

---

## 6. QR, App Clip, NFC, notificări

- **Android Instant Apps: închise.** Din decembrie 2025 nu se mai pot publica prin Google Play, API-urile Instant din Play services nu mai merg, iar Play nu le mai servește. Google recomandă linkuri spre aplicația normală. — [Android, pachetul instantapps](https://developers.google.com/android/reference/com/google/android/gms/instantapps/package-summary), [Android Authority](https://androidauthority.com/google-killing-android-instant-apps-3567211), [heise](https://heise.de/-10447201)
- **iOS App Clips: există**, dar nu le recomandăm pentru noi. Limite: 10 MB (iOS 15 și mai vechi), 15 MB (iOS 16+), **100 MB** pe iOS 17+ dacă App Clip-ul pornește doar din invocări digitale sau prin linkul demo generat în App Store Connect (care merge și din QR/NFC). — [Apple, alegerea funcțiilor App Clip](https://developer.apple.com/tutorials/data/documentation/appclip/choosing-the-right-functionality-for-your-app-clip.md), [App Store Connect, dimensiuni maxime](https://developer.apple.com/help/app-store-connect/reference/maximum-build-file-sizes/), [WWDC23 sesiunea 10178](https://developer.apple.com/videos/play/wwdc2023/10178/). Ar fi treaba festivalului (App Clip-ul aparține aplicației lor). Modulul nostru web face deja același lucru fără instalare.
- **QR la poartă, pe scenă, pe ecranul mare:** un singur URL, `https://app.<domeniul-nostru>/e/<eventId>?src=gate`. Festivalul îl declară ca **link universal** (iOS, `apple-app-site-association`) și **App Link** (Android, `assetlinks.json`) pe domeniul lui sau pe al nostru. Dacă aplicația e instalată, se deschide tabul „Aftermovie” cu tokenul; dacă nu, modulul se deschide în browser, cu cont anonim al nostru și ecranul de acord.
- **„Acord precompletat” din QR:** **nu.** Acordul pentru față (Art. 9) trebuie dat activ, pe ecranul nostru, de om. QR-ul poate preselecta doar evenimentul și limba.
- **NFC pe brățară:** iPhone (de la XS) și Android citesc o etichetă NFC cu un URL NDEF fără aplicație deschisă **[comportamentul exact pe iOS 26 neverificat azi]**. Brățările cashless folosesc de obicei cipuri închise (de tip MIFARE DESFire) și **nu știm dacă pot avea și un URL NDEF** — trebuie întrebat furnizorul de cashless. Alternativă sigură: autocolant NFC/QR pe standuri și pe ecranul mare.
- **Push „Aftermovie-ul tău e gata”:** serverul nostru apelează webhook-ul festivalului cu `pid` + șablon; serverul lor știe cui îi corespunde `pid`-ul și trimite push-ul prin APNs/FCM, cu deep link spre tab (varianta C de token). Noi nu atingem token-uri de push.
- **Push „Filmează acum — bis!”:** același webhook, cu `template: "film_now"` și un segment (cei abonați, aflați la scena X). Doar pentru cei care s-au abonat explicit, niciodată pentru 14–17 ani (vezi `minori.md`, AI Act Art. 5 și ghidurile DSA). Rămâne în pitch.

---

## 7. Protecția datelor în integrare

> Plan de produs, nu consultanță juridică. Detaliile despre temei (Art. 9), AI Act și minori sunt în `research_notes/…/02_legal_privacy_music.md` și `minori.md`; aici doar ce schimbă integrarea.

### 7.1 Cine e operator și cine împuternicit

| Rol | Cine | De ce |
|---|---|---|
| **Operator** (Art. 4(7)) | Festivalul (ex. Urban Nights S.R.L. pentru Beach, Please!) | Decide scopul (aftermovie pentru participanți) și mijloacele esențiale (cine e căutat, cât timp se păstrează). Funcția apare în aplicația lui, sub brandul lui. |
| **Persoană împuternicită** (Art. 28) | Noi | Procesăm doar la instrucțiunile lui: recunoaștere, montaj, stocare. |
| **Sub-împuterniciți** | Găzduirea noastră (în UE), stocarea de fișiere | Listă în DPA, cu acordul festivalului. |
| **Destinatar de date agregate** | Casa de discuri | Primește doar cifre agregate (anonime), deci nu date personale, dacă pragul de agregare e respectat. |

**Ce ne-ar face operatori asociați (Art. 26), de evitat:** să folosim fețele, fișierele sau statisticile și pentru scopuri proprii (antrenarea modelelor, profiluri de fani între festivaluri, vânzarea de date). Criteriul e „cine stabilește scopul”: [EDPB, Ghidul 07/2020 privind operatorul și persoana împuternicită](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-072020-concepts-controller-and-processor-gdpr_en), [GDPR Art. 26](https://gdpr-info.eu/art-26-gdpr/), [GDPR Art. 28](https://gdpr-info.eu/art-28-gdpr/). Dacă mai târziu vrem „pașaportul de concerte” între festivaluri, acela e un produs separat, cu cont al nostru și acord al nostru, unde suntem operator.

### 7.2 Ce date circulă

| Flux | Date | Minimizare |
|---|---|---|
| Festival → noi | `pid`, `age_band`, evenimentul, favorite, vizite pe scene, check-in | Fără nume, e-mail, telefon, ID brățară, tranzacții cashless, GPS brut. |
| Om → noi | Selfie (3–5 cadre), fișiere urcate, senzori cât e deschis | Selfie-ul brut se șterge după calculul amprentelor; GPS-ul se scoate din fișiere. |
| Noi → festival | `pid` + „clip gata” / „date șterse” | Niciodată amprente, fețe sau fișiere. |
| Noi → casa de discuri | Numărători agregate pe piesă, moment, scenă | Prag minim (ex. ≥10 oameni pe celulă), fără `pid`. |
| Ecranul mare | Energie agregată | Fără fețe, fără nume. |

Fețele celor fără selfie: detectate, comparate și aruncate pe loc, fără să fie păstrate (decizia din 09:50). Amprentele înscrișilor: criptate, legate de `pid`, șterse la sfârșitul perioadei (adulți 30 de zile, 16–17 ani 24 h după clip).

### 7.3 Clauze în DPA (Art. 28(3)), pe scurt

1. Procesăm doar la instrucțiuni scrise; scopul: aftermovie personal + statistici agregate pentru festival și casa de discuri.
2. Confidențialitatea personalului; acces la amprente doar pentru serviciul de recunoaștere.
3. Măsuri de securitate (Art. 32): criptare la stocare, chei separate pentru amprente, loguri de acces, date doar în UE.
4. Sub-împuterniciți doar cu acord, listați în anexă.
5. Ajutăm festivalul la cererile oamenilor (acces, ștergere) — `POST /api/host/erase` în 24 h.
6. Notificarea încălcărilor de securitate fără întârziere (ținta noastră: sub 24 h, ca festivalul să încapă în cele 72 h).
7. Ștergere sau returnare la final; termenele de păstrare de mai sus.
8. Audit și informații pentru **DPIA**, pe care festivalul trebuie s-o facă (biometrie la scară mare, Art. 35).
9. Interdicție explicită: fără antrenare de modele pe datele festivalului, fără profiluri între evenimente.

### 7.4 Unde rulează procesarea feței

- **Pe telefon:** doar MediaPipe pentru unghiul capului la selfie. Nu calculează amprenta; cadrele pleacă la server.
- **Pe serverul nostru (UE):** YuNet + SFace, comparare, montaj. Festivalul nu rulează nimic biometric.
- **Acordul explicit** se cere și se înregistrează **în modulul nostru**, în numele festivalului (operatorul), cu textul aprobat de el. Retragerea: butonul „Șterge-mi datele” + din contul festivalului (webhook).

---

## 8. Ce construim azi pentru demo

### 8.1 Brandul

**Brand inventat** (ex. „Litoral Live 2027”, culori proprii, logo desenat de noi). Beach, Please! îl spunem în pitch ca țintă („așa ar arăta în aplicația Beach, Please!”), dar **nu folosim numele, logo-ul sau capturi din aplicația lor în machetă fără acord scris** de la organizator. Dacă organizatorul de la fața locului ne dă azi acordul scris (un e-mail ajunge), putem pune numele lor.

### 8.2 Varianta aleasă: macheta gazdei ca pagină web (zero instalare)

De ce nu Expo cu `react-native-webview`: ar arăta mai „nativ”, dar cere Expo Go pe telefonul juratului, iar decizia de dimineață înclină spre web. Ca pagină web, macheta merge din același QR.

- **Ruta `/host`** pe serverul nostru (alt fișier, aceeași origine sau un subdomeniu al tunelului): un ecran de aplicație de festival cu bara de taburi jos: **Lineup · Program · Hartă · Favorite · Aftermovie**. Pe laptop/proiector, într-un cadru de telefon (CSS); pe telefon, pe tot ecranul.
- **Tabul „Aftermovie”** = `<iframe src="/e/demo" allow="camera; microphone; geolocation; fullscreen">` cu modulul nostru real. Atributul `allow` e obligatoriu, altfel camera nu pornește în iframe.
- **Puntea:** `window.parent.postMessage` / `iframe.contentWindow.postMessage`, cu origine verificată. Este exact `bridge.js` de la 4.2, ramura „iframe”.
- **Token:** macheta are un buton „Intră ca Ana (cont festival)”; serverul nostru, în rolul „server festival demo”, semnează un JWT ES256 cu o cheie de test; modulul îl trimite la `/api/host/session`, care îl verifică prin JWKS. Real, nu simulat.
- **Context:** lineup-ul hackathonului (același `GET /api/lineup`), 2 favorite și `stage_visits` pregătite pe sălile hackathonului (Scena mare = sala principală, Scena Beach = zona de mentorat etc.).
- **Push simulat:** când clipul e gata, serverul apelează webhook-ul machetei; macheta arată un banner în stil notificare iOS „Aftermovie-ul tău e gata 🎬” care deschide tabul. Se spune clar „notificare simulată”.
- **Diagrama de la secțiunea 2** pe un slide, cu „ce trebuie să adauge festivalul: ~6–9 zile-om”.

### 8.3 Ce e real și ce e simulat

| Real | Simulat (și o spunem) |
|---|---|
| Modulul nostru complet (acord, selfie, urcare, clip) | Aplicația festivalului (machetă web) |
| JWT semnat + verificare JWKS + sesiune | Serverul festivalului (rulează la noi, cu cheie de test) |
| Puntea cu mesaje JSON, în ambele direcții | Push-ul (banner în pagină, nu APNs/FCM) |
| Cartonașele din lineup + vizitele pe scene | Traseul de fundal (vizite scrise de mână pentru demo) |
| Butonul „Distribuie” (Web Share în browser) | Brățara cashless și NFC (doar pe slide) |

### 8.4 Efort și ordine (după bucla de bază, nu înaintea ei)

| Cine | Ce | Efort | Când |
|---|---|---|---|
| **Alex** | `bridge.js` în modul: `ready` → `context`, mod „singur în browser” dacă nu răspunde nimeni în 800 ms; tema din context; butonul „Distribuie” prin punte sau Web Share | S (~45 min) | după ce merge rezultatul (F6) |
| **Virgil** | `POST /api/host/session` (verificare ES256 + `aud`/`exp`/`jti`), `/.well-known/jwks.json` demo, `POST /api/host/context`, apel webhook „clip gata” | S–M (~1 h) | după montaj (F5) |
| **Robert** | Ruta `/host`: bara de taburi, Lineup și Hartă refolosite din ce face oricum, cadrul de telefon, iframe-ul, bannerul de push, `stage_visits` de demo | M (~1,5–2 h) | după tabloul minim (F9) |
| Toți | Repetiția: QR → macheta → „Intră ca Ana” → Aftermovie → selfie → urcare → banner → clip | S (~20 min) | înainte de 21:00 |

**Plan B dacă nu e timp:** fără ruta `/host`; un singur slide cu diagrama și un clip de 15 s înregistrat de pe ecran cu modulul deschis dintr-un iframe simplu.

**Riscuri de testat devreme:** camera în iframe pe iPhone Safari (atributul `allow` + aceeași origine prin tunel); MediaPipe în iframe (aceeași regulă GPU → CPU); dacă tunelul trimite antete care blochează iframe-ul (`X-Frame-Options`, CSP `frame-ancestors`) — le setăm noi explicit.

---

## 9. Neverificat

- Cum e făcută efectiv aplicația Beach, Please! (nativ Swift/Kotlin, React Native sau Flutter), dacă au deja OIDC, geofence-uri sau WebView-uri; estimarea de 6–9 zile-om presupune o echipă care își cunoaște codul.
- Dacă brățările cashless ale festivalului pot avea și un URL NDEF (depinde de furnizorul de cashless).
- Pragul exact al schimbărilor semnificative de locație pe iOS și comportamentul `CLLocationUpdate` / `CLBackgroundActivitySession` pe iOS 26.
- Limita de 100 de geofence-uri pe Android (din memorie, nu recitită azi).
- Dacă Android WebView a primit între timp `navigator.share` (ultimele surse găsite sunt din 2020–2023).
- Performanța MediaPipe Face Landmarker în WKWebView și în iframe pe iPhone-uri mai vechi; căderile GPU raportate pe iOS 26.4.
- Dacă GPS-ul din EXIF se păstrează la urcare pe iOS 26 (rapoartele găsite se opresc la iOS 18).
- Limita de ~7 zile a `CMPedometer` (raportată de dezvoltatori, nu documentată de Apple).
- Versiunile actuale ale `react-native-webview`, `PyJWT` / `joserfc` (nu le-am verificat în registre azi).
- Calificarea juridică operator / împuternicit pentru cazul concret (trebuie revăzută de un avocat, împreună cu DPIA festivalului).
