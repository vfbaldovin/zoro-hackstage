# Reception Mode · demo foto → video

Două fotografii aprobate devin două clipuri de 3 secunde, cu mișcări discrete. Montajul arată întâi clipul și fotografiile originale, apoi combină clipurile generate cu un aftermovie care are deja VFX. Tăieturile urmăresc grila piesei, iar cele două intrări în materialul procesat au tranziții scurte.

## 1. Generează cele două fotografii vii

Pe server, folosește Python din `server/.venv`, cu mediul RunPod deja încărcat. Pe un Mac cu Python, sunt necesare `Pillow`, `requests` și, pentru montaj, `ffmpeg` și `ffprobe`.

```bash
server/.venv/bin/python mobile/tools/animate_afterphoto.py \
  /cale/mostre /cale/foto-1.jpg /cale/foto-2.jpg
```

Comanda pregătește `photo-01.jpg` și `photo-02.jpg` și cere maximum două generări Kling, de câte 3 secunde. La reluare refolosește clipurile deja scrise în același director pentru aceleași poze.

## Pregătirea unui cadru cu VFX

Pentru foc, accesorii sau alte modificări în filmarea originală, dă-i lui Aleph o secvență scurtă și un fișier text cu efectul dorit. Pentru o transformare care începe într-o stare și se termină în alta, adaptorul `make_bridge` din `server/bridges.py` acceptă cadrele de start și final.

```bash
server/.venv/bin/python mobile/tools/edit_afterclip.py \
  /cale/cadru-original.mp4 /cale/prompt.txt /cale/cadru-vfx.mp4
```

Adaptorul Aleph primește MP4-uri de până la 3,5 MB înainte de codare. Dacă descărcarea se întrerupe, aceeași comandă recuperează jobul salvat lângă fișierul de ieșire.
La un refuz explicit din lipsă de credite Runway, același flux poate relua efectul cu Kling O3 prin fal dacă pe server există `FAL_KEY`. Kling acceptă clipuri de 3–15 secunde cu latura scurtă de minimum 720 px.

## 2. Montează comparația

```bash
server/.venv/bin/python mobile/tools/assemble_afterphoto.py \
  --photos /cale/mostre \
  --original /cale/extras-original.mp4 \
  --vfx /cale/aftermovie-vfx.mp4 \
  --music /cale/piesa.m4a \
  --bpm 150 --music-start 0.05 --vfx-start 3.2 \
  --output /cale/demo.mp4
```

`--music-start` este poziția primei bătăi în fișierul audio. `--vfx-start` este secunda de la care vrem să păstrăm montajul VFX; folosește același tempo ca piesa. La 150 BPM, demo-ul are 26,4 secunde, din care primele 6,4 sunt comparația cu materialul original. Pentru asamblare se pot folosi și mostre deja generate, fără apeluri la furnizor.

## Legătura cu Aftermovie

În aplicația mobilă, o fotografie aleasă din galerie poate fi trimisă ca selfie prin `POST /api/join`. Aceeași sesiune cere montajul personal prin `POST /api/clips`; serverul își caută momentele în filmările indexate. Instrumentul de mai sus rămâne un pas separat, rulat pe fotografii selectate pentru demo. Autorizarea selfie-ului pentru căutare și autorizarea fotografiilor trimise la modelul de animație sunt două acorduri distincte.
