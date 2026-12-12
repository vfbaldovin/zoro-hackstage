# Jurnal · Robert (modul live cu senzori, hartă, tabloul casei de discuri)

## 16:54

- Catalogul mobil de Aftermovie are 60 de preseturi în opt categorii, inclusiv Cartoon, Față & avatar, Look și Cameră. Selectorul afișează o categorie odată și păstrează opțiunile de efect personalizat și poze vii.
- TypeScript, lint pe fișierele schimbate și exportul Expo pentru iOS au trecut. Toate cele 60 de prompturi trec validarea existentă a serverului.
- Cercetarea despre efecte și sursele verificate pentru un montaj de rezervă de la HackStage sunt în `mobile/AFTERMOVIE-EFFECTS.md`.

## 15:51

- Încep deploy-ul RunPod pe ultimul `main`, la cererea lui Robert. Indexarea raportează zero fișiere în coadă înainte de deploy.

## 15:38

- În Aftermovie am adăugat un selector reutilizabil de efecte: decor, scenă, accesorii și transformări. Alege un singur efect per montaj, cu opțiune separată pentru poze vii. Efectul ales folosește contractul Magic deja implementat de Virgil.
- Dacă Runway refuză explicit o cerere din lipsă de credite, adaptorul încearcă același efect cu Kling O3 prin fal, când cheia există. Jobul se poate relua din fișierul de stare al exportului.

## 15:22

- În Aftermovie pe iPhone/Android, selfie-ul pentru căutare poate fi ales și din galerie. Aplicația redimensionează fotografia la maximum 1280 px și folosește fluxul de acord și API-ul existente.
- Am pus demo-ul Reception Mode în două etape în `mobile/tools/`: două poze devin clipuri scurte cu Kling, apoi se îmbină cu filmarea și VFX-urile pe beat. Demo-ul și mostrele video se găsesc pe RunPod, în `server/data/demos-robert/reception-mode/`.
- Pentru Virgil: etapa foto → video se poate integra în jobul Aftermovie printr-o opțiune explicită pentru fotografiile selectate. Acordul pentru selfie rămâne acordul pentru căutare în filmări.
