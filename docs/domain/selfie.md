# Selfie „ca la Face ID”: înscrierea feței din mai multe unghiuri

Cercetare făcută pe 12 dec. 2026, dimineața. Scop: ecranul de selfie să arate premium (cerc, inel de progres, vibrații ușoare, animație de final), să ne dea **3–5 poze din unghiuri diferite** pentru recunoaștere mai bună și o verificare simplă că e un om real, nu o poză ținută în fața camerei.

Versiunile de mai jos sunt luate din registrul npm azi. Ce nu am putut verifica e marcat **[neverificat]**.

> **Dacă rămânem pe aplicație web (propunerea lui Alex de la 09:40):** documentul de mai jos e scris pentru Expo. Pe web, varianta cea mai bună e alta și chiar mai simplă: **MediaPipe Face Landmarker** de la Google (`@mediapipe/tasks-vision`, licență Apache 2.0) rulează direct în browser, pe camera din `getUserMedia`, și dă unghiul capului live, cadru cu cadru, fără nicio versiune specială de aplicație. Inelul se umple în timp real, iar telefonul trimite serverului doar 3–5 cadre alese (centru, stânga, dreapta). Partea de server din acest document (3–5 amprente pe om, potrivire după cea mai mare asemănare, prag de pornire 0,38–0,40) rămâne la fel. **[neverificat azi]:** viteza MediaPipe pe iPhone-uri mai vechi în Safari; testați pe primul telefon la 10:30. Vibrațiile nu merg pe iPhone din browser, deci pe web se înlocuiesc cu un sunet scurt sau doar cu animația.

---

## 1. Verdict pe scurt

| | Varianta A (o facem prima) | Varianta B (doar dacă rămâne timp) |
|---|---|---|
| Unde rulează | **Expo Go**, fără build nativ | **Development build** (`expo prebuild` / `expo run:ios` sau EAS dev client) |
| Cine măsoară unghiul capului | **Serverul**, din cele 5 puncte YuNet | Telefonul, cu ML Kit (`yawAngle`, `pitchAngle`, `rollAngle`) |
| Cum arată inelul | Se umple pe măsură ce serverul confirmă unghiurile, de 2–3 ori pe secundă | Se umple în timp real, la fiecare cadru (~15–30 pe secundă) |
| Risc azi | Mic | Mare: VisionCamera v5 e rescris de la zero (aprilie 2026), Xcode, semnare, ML Kit |
| Efort Alex / Virgil | M / S–M | L / S |

**Recomandare clară: Expo Go + fotografii rapide trimise serverului (Varianta A).** Ecranul arată la fel de bine, iar diferența de fluiditate nu se vede într-o demonstrație de 2 minute. Varianta B are sens doar dacă Alex are deja un development build care merge pe telefonul real înainte de ora 16:00. Nu o începem „pe încercate”.

De ce nu Varianta B de la început:
- `expo-face-detector` nu mai există de la **SDK 51**. Expo trimite spre `react-native-vision-camera`. Detectorul fusese scos din Expo Go și mai devreme. Surse: https://docs.expo.dev/versions/latest/sdk/facedetector și https://github.com/expo/fyi/blob/main/face-detector-removed.md
- `expo-camera` (58.0.15, în Expo Go) **nu mai face detecție de fețe**. Știe doar coduri de bare. Sursă: https://docs.expo.dev/versions/latest/sdk/camera/
- Toate variantele cu unghiuri în timp real (VisionCamera + ML Kit) cer **cod nativ**, deci development build. Nu merg în Expo Go.
- VisionCamera v5 a fost rescrisă pe Nitro Modules (16 apr. 2026). Pluginurile pentru v4 nu mai merg, iar tutorialele vechi te încurcă. Sursă: https://margelo.com/blog/whats-new-in-visioncamera-v5
- ML Kit pe iOS nu are variantă pentru simulator ARM64 pe iOS 26, deci se testează doar pe telefon (README-ul pachetului).

---

## 2. Varianta A pas cu pas (Expo Go)

### 2.1 Ideea

1. Camera frontală (`expo-camera`, `CameraView`) e afișată într-un cerc.
2. Aplicația face poze una după alta cu `takePictureAsync` (fără sunet, fără animație de declanșare), le micșorează la ~640 px și trimite **fiecare poză** la server imediat ce e gata.
3. Serverul (YuNet) găsește fața, calculează din cele 5 puncte dacă e **centru / stânga / dreapta** (opțional sus / jos) și răspunde în ~20–50 ms (estimare).
4. Aplicația aprinde pe inel segmentul pentru unghiul confirmat, dă o vibrație scurtă și trece la instrucțiunea următoare.
5. Când avem centru + stânga + dreapta, serverul calculează amprentele (SFace) și înscrierea e gata.

Ritm realist: o poză la ~300–600 ms pe iPhone (mai lent pe unele Android-uri) **[neverificat, de măsurat la 11:00]**. Adică 2–3 confirmări pe secundă. E destul ca inelul să pară „viu”.

### 2.2 Stările ecranului

| # | Stare | Ce vede omul | Ce face aplicația |
|---|---|---|---|
| 0 | Intro | Ilustrație cu cerc, textul „Îți scanăm fața din 3 unghiuri. Durează 10 secunde.” și butonul **Începe** | Cere permisiunea pentru cameră |
| 1 | Încadrare | Cerc cu camera, inel gri cu ~60 de liniuțe, textul „Pune-ți fața în cerc” | Trimite poze. Așteaptă de la server `face: true`, fața centrată și destul de mare |
| 2 | Centru | „Privește drept în cameră”. Arcul de sus se face verde | Prima poză bună din față → vibrație de succes |
| 3 | Stânga | „Întoarce încet capul spre stânga ←”, cu o săgeată animată pe partea stângă a inelului | Așteaptă `pose: "left"`. Liniuțele din stânga se aprind pe rând, cu o vibrație ușoară pentru fiecare |
| 4 | Dreapta | „Acum spre dreapta →” | La fel, pentru dreapta |
| 5 | (opțional) Sus / jos | „Ridică puțin bărbia” | Doar dacă merge bine până la 15:00 |
| 6 | Se procesează | Inelul complet pulsează, apoi textul „Gata aproape…” | `POST /api/join/finish` |
| 7 | Succes | Inelul devine un cerc plin, apare o bifă desenată din linii și textul „Gata! Te vom recunoaște în pozele de la eveniment.” | Vibrație de succes, după 1,2 s trece mai departe |
| E | Eroare sau timp expirat | Mesaj clar plus **Încearcă din nou** și **Continuă doar cu poza din față** | Vezi secțiunea 5 |

Reguli:
- **Fără buton de declanșare.** Pozele se fac automat, ca la Revolut, Onfido și Veriff.
- Instrucțiunea se schimbă doar după confirmarea de la server, nu după un cronometru. Altfel nu mai e verificare.
- Imaginea din cerc e în oglindă (așa se așteaptă oamenii). „Stânga” e stânga omului: pe ecranul în oglindă, capul se mișcă spre stânga ecranului. Semnul pentru yaw de pe server **se calibrează în 5 minute, cu un om real**. Nu-l ghicim.

### 2.3 Detalii pentru `expo-camera` (verificate în documentație)

- `CameraView` cu `facing="front"`, `animateShutter={false}`, `mode="picture"`. Aparatul se pornește doar după `onCameraReady`.
- `takePictureAsync({ quality: 0.5, shutterSound: false })`. Apelurile se fac **unul după altul** (cu `await`), niciodată în paralel.
- `skipProcessing: true` grăbește mult, dar orientarea pozei poate ieși greșită. Încercăm întâi fără. Dacă ne trebuie viteză, îl activăm și rotim pe server după EXIF.
- Nu facem poze cât timp previzualizarea e pe pauză. Pe Android aruncă eroare, iar pe iOS dă ultimul cadru de pe ecran.
- Micșorare cu `expo-image-manipulator` la lățime 640 (JPEG 0.6). Pentru `selfie`, contractul cere deja cel mult 1280 px.
- Sursă: https://docs.expo.dev/versions/latest/sdk/camera/

### 2.4 De ce nu varianta cu video

Am cântărit și varianta „filmăm 4 secunde, apoi serverul alege cadrele” (`recordAsync({ maxDuration: 4 })`):
- **Plusuri:** multe cadre, mișcare fluidă.
- **Minusuri:**
  - Inelul nu poate reacționa în timp real; ar trebui animat după un cronometru.
  - Pe iOS probabil cere și microfonul **[neverificat dacă `mute` scapă de permisiune]**.
  - Clipurile au 2–6 MB, deci încărcare lentă pe Wi-Fi-ul de la hackathon.
  - iPhone filmează HEVC. Decodarea cu OpenCV pe Mac depinde de cum e compilat FFmpeg **[neverificat]**.
  - **Pe iOS vibrațiile sunt de obicei oprite cât timp se înregistrează audio [neverificat pentru expo-camera].**

Concluzie: pozele una câte una dau senzația cea mai bună cu riscul cel mai mic. Varianta cu video rămâne rezervă dacă `takePictureAsync` e foarte lent pe telefonul de demonstrație.

### 2.5 Rezervă și pentru rețea

Dacă Wi-Fi-ul e prost (răspunsurile vin în peste 1,5 s), aplicația trece pe **mod „lot”**:
- inelul se umple după un cronometru (2 s pentru fiecare direcție), iar aplicația face 3–4 poze pentru fiecare direcție;
- la final trimite toate pozele odată la `/api/join`;
- serverul alege cele mai bune și spune ce direcție lipsește, iar aplicația cere doar acel pas din nou.

---

## 3. Varianta B (development build): ce ar trebui, exact

Doar dacă e timp. Versiunile sunt din npm, la 12 dec. 2026.

| Pachet | Versiune | Licență | Rol |
|---|---|---|---|
| `react-native-vision-camera` | 5.2.5 | MIT | camera (v5, Nitro) |
| `react-native-nitro-modules` | 0.37.2 | MIT | obligatoriu pentru v5 |
| `react-native-nitro-image` | 0.15.2 | MIT | obligatoriu pentru v5 |
| `react-native-vision-camera-face-detector` | 2.1.0 (11 sep. 2026) | MIT | ML Kit Face Detection, **cere VisionCamera ≥ 5.0.10** |
| `expo-dev-client` | 58.0.23 | MIT | development build |

```bash
cd app
npx expo install expo-dev-client react-native-vision-camera react-native-nitro-modules react-native-nitro-image react-native-vision-camera-face-detector
# app.json: ios.infoPlist.NSCameraUsageDescription + android.permissions ["android.permission.CAMERA"]
npx expo prebuild
npx expo run:ios --device   # sau: npx expo run:android --device
```

Cod, pe scurt (API-ul v2.x, verificat în sursa pachetului):

```tsx
import { Camera } from 'react-native-vision-camera-face-detector'
<Camera
  isActive device="front" style={StyleSheet.absoluteFill}
  performanceMode="fast" trackingEnabled minFaceSize={0.3}
  onFacesDetected={(faces) => { const f = faces[0]; /* f.yawAngle, f.pitchAngle, f.rollAngle */ }}
  onError={console.warn}
/>
```

- `Face` are `yawAngle`, `pitchAngle`, `rollAngle`, `trackingId`, `bounds`, plus opțional `landmarks` / `contours` / `classifications` (ochi deschiși, zâmbet).
- Pragurile din exemplele comunității sunt `|yaw| > 15°`. Noi am folosi 20–25° pentru stânga / dreapta.
- Poza la unghiul bun: `usePhotoOutput()` din VisionCamera, apoi `photoOutput.capturePhoto(...)` sau `capturePhotoToFile(...)`. Ieșirea se pune în `outputs={[photoOutput]}`.

Riscuri cunoscute:
- v5 e nouă. Tutorialele pentru v4 (`useFrameProcessor`, `react-native-worklets-core`, `VisionCameraProxy`) **nu se mai aplică**. README-ul pachetului amestecă încă `react-native-worklets` cu `-core`.
- Nu există simulator iOS 26 pentru ML Kit, deci testăm doar pe telefon.
- Pe Android apar erori Gradle (`compileDebugKotlin`), probabil din cache.
- `react-native-worklets` 0.14 / `react-native-reanimated` 4.8 cer RN 0.87–0.89. Folosim `npx expo install`, nu `npm i`, ca versiunile să se potrivească cu SDK-ul.
- Pentru `expo run:ios` pe telefon trebuie semnare Apple (cont de dezvoltator, Team ID).

Alternative studiate și respinse pentru azi:
- `@infinitered/react-native-mlkit-face-detection` 5.0.0 (MIT, nov. 2025): modul Expo, dar lucrează pe **imagini**, nu pe cadre live. Tot development build cere **[neverificat dacă întoarce unghiurile capului]**.
- `react-native-mediapipe` 0.6.0 (MIT): ultima versiune e din dec. 2024, făcută pentru VisionCamera v4 și worklets-core. Nu e compatibilă cu v5.
- `vision-camera-face-detection` (fork pentru v4): învechit.
- Kituri comerciale de liveness (AWS Amplify Liveness, Regula, `@hoddy-ui/liveness`, `face-liveness-recognition`): cer cont sau cheie, au licențe neclare ori sunt prea noi. Nu le folosim la hackathon.

---

## 4. Interfața: cum arată „premium”

### 4.1 Ce copiem (din memorie, **[neverificat față de capturi actuale]**)

- **Face ID (iPhone):** fața stă într-un cerc. În jurul cercului sunt ~60 de liniuțe scurte, radiale. Omul își rotește capul încet, iar liniuțele din direcția spre care se uită se fac verzi. Textul e de forma „mișcă-ți capul încet ca să completezi cercul”. Sunt două scanări, apoi un ecran de final cu bifă. Pagina Apple: https://support.apple.com/en-us/108411
- **Revolut / Onfido / Veriff:** contur oval sau cerc pe fundal închis, instrucțiune scurtă deasupra („Apropie-te”, „Întoarce capul”), poze automate fără buton, bifă verde la final. Mesajele de eroare sunt pe loc: „Prea întuneric”, „Prea departe”.

### 4.2 Ce construim (Expo Go, totul inclus)

Instalare: `npx expo install react-native-reanimated react-native-svg expo-haptics expo-image-manipulator expo-camera`. Toate sunt în Expo Go. `npx expo install` alege versiunile potrivite pentru SDK.

| Element | Cum |
|---|---|
| Fereastra rotundă | `CameraView` într-un `View` pătrat cu `borderRadius: size/2, overflow: 'hidden'`. Pe Android, `overflow` peste cameră poate să nu taie **[neverificat]**: atunci punem deasupra un SVG cu gaură (`Path` cu `fillRule="evenodd"`) |
| Liniuțele inelului | `react-native-svg`: 60 de `Line` radiale, fiecare cu `useAnimatedProps` (Reanimated 4) pentru culoare și lungime. Segmentele sunt stânga (~150°–210°), dreapta (~330°–30°) și sus pentru centru |
| Inel de progres | `Circle` cu `strokeDasharray` și `strokeDashoffset` animate cu `withTiming` |
| Bifa de final | `Path` cu `strokeDashoffset` animat de la lungimea liniei la 0, plus `withSpring` pe scară |
| Vibrații | `expo-haptics` 58.x: `selectionAsync()` pentru fiecare liniuță aprinsă (cel mult o dată la 60 ms), `impactAsync(ImpactFeedbackStyle.Light)` la fiecare direcție terminată, `notificationAsync(NotificationFeedbackType.Success)` la final și `...Error` la eșec |
| Mișcare redusă | `useReducedMotion()` din Reanimated: fără pulsații, doar trecerea de culoare |

Skia (`@shopify/react-native-skia` 2.14) ar arăta și mai fin, dar e încă o bibliotecă de învățat. SVG ajunge.

Nu am găsit o componentă open-source de „înscriere a feței” în stil Face ID pe care s-o putem lua ca atare, cu licență clară și compatibilă cu Expo SDK 58. O facem noi: ~150 de linii.

---

## 5. Accesibilitate și cazuri grele

Texte (în română, scurte, la persoana a II-a):
- „Pune-ți fața în cerc” / „Apropie telefonul” / „Ține telefonul la nivelul ochilor”
- „Întoarce încet capul spre stânga” / „Acum spre dreapta” / „Privește drept în cameră”
- „E prea întuneric. Mută-te mai aproape de o lumină.”
- „Scoate ochelarii de soare sau șapca, te rog.” Ochelarii obișnuiți rămân.
- „Văd mai multe fețe. Rămâi singur în cadru.”

Reguli:
- **Timp limită:** 15 s pentru fiecare pas. După el, mesaj de ajutor plus butonul „Continuă doar cu poza din față”.
- **Cine nu poate întoarce capul** (gât rigid, dizabilitate): același buton, afișat de la început ca link discret „Nu pot să-mi mișc capul”. Ținem doar amprenta din față, cu recunoaștere ceva mai slabă. Fără penalizare și fără să cerem motivul.
- **Lumină slabă:** în Expo Go nu avem senzor de lumină. Serverul calculează luminozitatea medie a feței (canalul Y, prag ~60/255 **[de calibrat]**) și trimite `hint: "dark"`.
- **Ochelari / șapcă / mască:** YuNet are scor mic sau lipsesc puncte, așa că serverul trimite `hint: "occluded"`.
- **Cititor de ecran:** fiecare instrucțiune nouă se anunță cu `AccessibilityInfo.announceForAccessibility(text)`. Starea nu e transmisă doar prin culoare: avem și text, și vibrație.
- **Telefon ținut prea jos:** dacă `pitch` arată constant în sus („văd sub bărbie”), apare „Ridică telefonul la nivelul ochilor”.

---

## 6. Serverul (Virgil)

### 6.1 Endpointuri (propunere: se anunță în jurnal și se trece în `contract.md`, nu acum)

- `POST /api/join/frame` (multipart: `session`, `frame` JPEG ~640 px) → `{ "face": true, "pose": "left|center|right|up|down|none", "yaw": -0.21, "pitch": 0.55, "hint": null|"dark"|"far"|"multiple"|"occluded"|"blur", "have": ["center","left"] }`
- `POST /api/join` rămâne cum e (`event`, `name`, `consent`, `selfie` = cea mai bună poză din față) și primește `session`. Dacă `session` lipsește, merge ca acum, cu o singură poză (compatibilitate).
- Pozele ținute în memorie pentru `session` se șterg imediat după calculul amprentelor.

### 6.2 Unghiul din cele 5 puncte YuNet

`FaceDetectorYN.detect` dă pe fiecare rând: `x, y, w, h, x_re, y_re, x_le, y_le, x_nt, y_nt, x_rcm, y_rcm, x_lcm, y_lcm, score`. Adică ochiul drept, ochiul stâng, vârful nasului, colțul drept și colțul stâng al gurii. Documentație: https://docs.opencv.org/4.x/df/d20/classcv_1_1FaceDetectorYN.html

```python
import numpy as np

def pose_from_yunet(f):
    re, le, nose = np.array(f[4:6]), np.array(f[6:8]), np.array(f[8:10])
    rm, lm = np.array(f[10:12]), np.array(f[12:14])
    eye_mid, mouth_mid = (re + le) / 2, (rm + lm) / 2
    iod = np.linalg.norm(le - re) + 1e-6           # distanța dintre ochi
    roll = np.degrees(np.arctan2(le[1] - re[1], le[0] - re[0]))
    # yaw: cât de deplasat e nasul față de mijlocul ochilor, raportat la distanța dintre ochi
    yaw = (nose[0] - eye_mid[0]) / iod             # ~0 din față; |0.15–0.2| ≈ 15–20°; |0.35| ≈ 35°+
    # pitch: unde e nasul pe verticală între ochi și gură
    pitch = (nose[1] - eye_mid[1]) / (mouth_mid[1] - eye_mid[1] + 1e-6)  # din față ~0.5–0.6; sus mai mic, jos mai mare
    return yaw, pitch, roll

def bucket(yaw, pitch):
    if abs(yaw) < 0.08 and 0.4 < pitch < 0.7: return "center"
    if yaw <= -0.18: return "left"     # SEMNUL se calibrează cu un om real!
    if yaw >= 0.18:  return "right"
    return "none"
```

Pragurile sunt **estimări [neverificat]**: le calibrăm în 10 minute, cu 2–3 oameni și log-uri. O variantă mai stabilă la fețe mici e raportul `dist(nas, ochi_stâng) / dist(nas, ochi_drept)`: e ~1 din față și se depărtează de 1 când capul se întoarce. Pentru o estimare în grade se poate folosi `cv2.solvePnP` cu un model 3D generic de 5–6 puncte, dar nu ne trebuie.

Limite: dincolo de ~35–40° YuNet pierde puncte, iar SFace se descurcă mai prost. Cerem rotiri **moderate** (~20–30°) și oprim pasul imediat ce intrăm în zona bună.

### 6.3 Filtru de calitate pentru fiecare poză

- un singur chip cu `score ≥ 0.9` (sau cea mai mare față, dacă celelalte sunt mici)
- lățimea feței ≥ 25% din lățimea pozei (altfel `hint: "far"`)
- claritate: `cv2.Laplacian(gray_face, cv2.CV_64F).var() > ~60` **[de calibrat]**, altfel `blur`
- luminozitatea medie a feței > ~60, altfel `dark`

### 6.4 Câte amprente și cum le combinăm

- Păstrăm **3 amprente** (centru, stânga, dreapta), maximum 5 cu sus / jos. Pentru fiecare direcție alegem poza cu cea mai bună calitate (scor YuNet × claritate).
- `recognizer.alignCrop(img, face_row)` → `recognizer.feature(...)` → vector 128, normalizat L2.
- **Potrivirea:** pentru fiecare față din pozele de la eveniment calculăm cosinusul cu fiecare amprentă a omului și păstrăm **maximul**. Motivul: în mulțime oamenii apar din profil, iar amprenta cea mai apropiată ca unghi câștigă.
  - Media amprentelor (un singur vector mediu) e mai simplă și mai rezistentă la o amprentă proastă. Dar „netezește” unghiurile și pierde exact avantajul pentru care facem pozele din lateral.
  - Compromis bun: `scor = max(cos_i)`, și acceptăm doar dacă **și** `cos(față, vector_mediu) ≥ prag − 0.05`. Asta taie potrivirile întâmplătoare cu o singură amprentă.
- **Prag:** OpenCV recomandă cosinus ≥ **0.363** pentru SFace. Cu mai multe amprente și maxim, șansele de potrivire falsă cresc puțin, așa că pornim de la **0.38–0.40** și ajustăm pe pozele noastre. Sursă: https://docs.opencv.org/4.x/d0/dd4/tutorial_dnn_face.html
- **Verificare de consistență** la înscriere: cele 3 amprente trebuie să semene între ele (cos ≥ ~0.3 între centru și fiecare lateral) **[de calibrat]**. Altfel e altă persoană în cadru, așa că reîncepem.

### 6.5 Verificarea „e om real” (simplă, nu de securitate)

Trecem dacă:
- avem centru, stânga și dreapta în cel mult ~20 s;
- yaw-ul se schimbă treptat (nu sare dintr-o parte în alta);
- e aceeași persoană în toate pozele (6.4).

O poză ținută în fața camerei nu își schimbă unghiul așa. Un video pe alt telefon trece, și **e în regulă**: nu promitem securitate.

---

## 7. Confidențialitate: formulări gata de pus în aplicație

- Pe ecranul Intro: „Facem câteva poze ale feței tale din unghiuri diferite, ca să te recunoaștem mai bine în pozele și clipurile de la eveniment. Pozele merg doar la serverul nostru de la eveniment.”
- Sub cerc, mic: „Folosim pozele doar ca să te găsim în materialele de la eveniment. Le poți șterge oricând din Setări.” (`DELETE /api/me`)
- Varianta A, ca să fim corecți: aplicația trimite pozele la server ca să afle unghiul capului. Serverul le păstrează **doar** pe cele 3–5 alese (sau doar amprentele, dacă ne hotărâm așa) și le șterge imediat pe celelalte.
- Varianta B: „Telefonul doar urmărește unghiul capului. La server trimitem doar pozele alese.”
- Nu scriem „verificare anti-fraudă” sau „liveness certificat”. Scriem: „verificăm că ești chiar tu în fața camerei”. La juriu spunem clar că verificarea e simplă și nu e una de securitate.
- Pozele din lateral **nu** se urcă în repo (regula din README).

---

## 8. Efort și împărțire

| Sarcină | Cine | Mărime | Timp estimat |
|---|---|---|---|
| Ecran cu cerc, cameră frontală, permisiune | Alex | S | 45 min |
| Inel cu liniuțe (SVG + Reanimated) și bifa de final | Alex | M | 1,5 h |
| Bucla de poze → micșorare → `POST /api/join/frame` → stări | Alex | M | 1 h |
| Vibrații, texte, timp limită, buton „doar din față”, mod lot | Alex | S | 45 min |
| `pose_from_yunet` + bucket + calibrarea cu oameni reali | Virgil | S | 45 min |
| `/api/join/frame`, sesiune în memorie, filtru de calitate și sugestii | Virgil | S–M | 1 h |
| Mai multe amprente pentru un om + potrivire max cu medie | Virgil | S | 45 min |
| (opțional) Varianta B, development build cu ML Kit | Alex | L | 3–5 h, cu risc |

Total Varianta A: ~4 h Alex, ~2,5 h Virgil. Ordinea: Virgil face întâi `/api/join/frame`, ca Alex să poată testa pe server real până la ~13:00. Până atunci Alex lucrează pe un server fals (răspuns după un cronometru).

---

## 9. Riscuri

1. **`takePictureAsync` prea lent** pe telefonul de demonstrație (>800 ms) → inelul pare blocat. Măsurăm la început. Remediu: `skipProcessing: true` + rotire pe server, sau modul lot.
2. **Wi-Fi-ul de la hackathon:** hotspot de pe telefon / Mac pe aceeași rețea, cu `API_URL` setat pe IP-ul local.
3. **Semnul pentru stânga / dreapta inversat** (oglindire). Se calibrează o dată și se scrie în jurnal.
4. **Mai multe fețe în cadru** în sala aglomerată: alegem fața cea mai mare și centrată.
5. **Fără `overflow: hidden` peste cameră** pe Android: punem deasupra o mască SVG.
6. **Vibrațiile** pot fi oprite de setările telefonului sau de modul Low Power. Nu sunt critice.
7. Varianta B: compatibilitatea VisionCamera v5 cu SDK 58 / RN 0.87+, semnarea iOS, ML Kit fără simulator.

## 10. Ce nu e verificat

- Timpul real al `takePictureAsync` pe telefoanele noastre și latența rețelei de la eveniment.
- Pragurile pentru yaw, pitch, claritate, lumină și consistență: toate sunt estimări care trebuie calibrate.
- Cum arată exact azi ecranele Face ID / Revolut / Onfido / Veriff (am descris din memorie).
- Dacă `recordAsync` cu `mute` scapă de permisiunea pentru microfon pe iOS și dacă vibrațiile merg în timpul filmării cu `expo-camera`.
- Dacă `overflow: hidden` taie previzualizarea camerei pe Android în SDK 58.
- Dacă `@infinitered/react-native-mlkit-face-detection` 5.0.0 întoarce unghiurile capului.
- Că `react-native-vision-camera-face-detector` 2.1.0 se compilează fără probleme cu SDK 58 (verificat doar API-ul din sursă și dependențele: VisionCamera ≥ 5.0.10, Nitro ≥ 0.35).

## Surse

- Expo FaceDetector (scos de la SDK 51): https://docs.expo.dev/versions/latest/sdk/facedetector
- Nota Expo despre scoaterea detectorului: https://github.com/expo/fyi/blob/main/face-detector-removed.md
- expo-camera (în Expo Go, opțiuni `takePictureAsync`): https://docs.expo.dev/versions/latest/sdk/camera/
- VisionCamera v5 (rescriere pe Nitro, 16 apr. 2026): https://margelo.com/blog/whats-new-in-visioncamera-v5
- Documentația VisionCamera: https://visioncamera.margelo.com/docs
- Detectorul de fețe pentru VisionCamera (MIT, probleme cunoscute): https://github.com/luicfrr/react-native-vision-camera-face-detector
- Registrul npm (versiuni, licențe, dependențe): https://registry.npmjs.org/react-native-vision-camera-face-detector și pachetele din tabele
- OpenCV FaceDetectorYN (formatul celor 5 puncte): https://docs.opencv.org/4.x/df/d20/classcv_1_1FaceDetectorYN.html
- Tutorial OpenCV YuNet + SFace (prag 0.363): https://docs.opencv.org/4.x/d0/dd4/tutorial_dnn_face.html
- Apple, configurarea Face ID: https://support.apple.com/en-us/108411
