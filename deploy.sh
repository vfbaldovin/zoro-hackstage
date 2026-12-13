#!/usr/bin/env bash
# Deploy pe serverul RunPod: trage main, construiește paginile, repornește API-ul doar dacă e nevoie.
#
# - Un singur deploy o dată (lacăt): dacă rulează deja unul, al doilea așteaptă.
# - Paginile (app, host, dashboard, screen, site) se construiesc într-un folder nou și se schimbă dintr-o
#   mișcare cu cel vechi, deci site-ul nu dă erori cât se construiește.
# - Serverul Python (care indexează și randează) se repornește DOAR dacă s-a schimbat ceva în server/,
#   a apărut o pagină nouă sau se cere explicit: ./deploy.sh --restart
#   Repornirea întrerupe pentru câteva secunde site-ul; indexarea și clipurile se reiau singure.
set -euo pipefail
exec 9>/workspace/deploy.lock
flock 9

cd /workspace/repo
before=$(git rev-parse HEAD)
git pull --ff-only -q
after=$(git rev-parse HEAD)

restart=0
[ "${1:-}" = "--restart" ] && restart=1
if [ "$before" != "$after" ] && git diff --name-only "$before" "$after" | grep -q '^server/'; then
  restart=1
fi

for d in app host dashboard screen site; do
  [ -f "$d/package.json" ] || continue
  changed=1
  if [ "$before" = "$after" ] || ! git diff --name-only "$before" "$after" | grep -q "^$d/"; then changed=0; fi
  if [ -d "$d/dist" ] && [ "$changed" = "0" ] && [ "${1:-}" != "--rebuild" ]; then
    continue  # nimic nou de construit
  fi
  [ -d "$d/dist" ] || restart=1  # pagină nouă: serverul trebuie s-o monteze
  echo "== build $d"
  (cd "$d" && (npm ci --silent || npm install --silent) \
     && npx vite build --outDir dist.new --emptyOutDir --logLevel error \
     && rm -rf dist.old && { if [ -d dist ]; then mv dist dist.old; fi; } && mv dist.new dist && rm -rf dist.old)
  echo "   gata"
done

cd server
. .venv/bin/activate
# Procesele din pool-ul de montaj (montage.py, ProcessPoolExecutor „spawn”) supraviețuiesc serverului care le-a pornit.
# La fiecare repornire rămâneau orfane (părinte: tini), cu ~190 de fire fiecare; pe 13 dec. ajunseseră la 9.682 din
# 9.728 de procese permise, ffmpeg nu mai pornea și montajele picau la 10%. Le oprim doar pe cele orfane.
reap_orphans() {
  ps -eo pid=,ppid=,args= | awk '/server\/\.venv\/bin\/python -c from multiprocessing/ {print $1, $2}' |
    while read -r p pp; do
      case "$(ps -o comm= -p "$pp" 2>/dev/null)" in tini|init|"") echo "$p" ;; esac
    done
}
if [ "$restart" = "1" ]; then
  pip install -q -r requirements.txt
  pkill -f "uvicorn main:app" || true
  sleep 1
  orphans=$(reap_orphans)
  if [ -n "$orphans" ]; then
    kill $orphans 2>/dev/null || true; sleep 2
    left=$(reap_orphans); [ -n "$left" ] && kill -9 $left 2>/dev/null || true
    echo "am oprit $(echo $orphans | wc -w) procese orfane din pool-ul de montaj"
  fi
  export VENC=nvenc FFMPEG_CUDA=1 FACE_VIDEO_FPS=${FACE_VIDEO_FPS:-3}
  if [ -f /workspace/admin.env ]; then set -a; . /workspace/admin.env; set +a; fi
  # 9>&- : serverul nu moștenește lacătul (altfel îl ține cât trăiește și deploy-ul următor așteaptă la nesfârșit)
  nohup uvicorn main:app --host 0.0.0.0 --port 8000 --workers 1 >> /workspace/server.log 2>&1 9>&- &
  for i in $(seq 1 30); do curl -sf localhost:8000/api/health >/dev/null && break; sleep 1; done
  echo "serverul a repornit: $(curl -s localhost:8000/api/health)"
else
  echo "serverul NU a fost repornit (nimic nou în server/): $(curl -s localhost:8000/api/health)"
fi

# serverul DropKit (Node), dacă nu rulează deja
pgrep -f "^node server.mjs" >/dev/null || bash ./dropkit.sh
