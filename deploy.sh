#!/usr/bin/env bash
# Deploy pe serverul RunPod: trage main, construiește paginile, repornește API-ul.
set -euo pipefail
cd /workspace/repo
git pull --ff-only

for d in app host dashboard screen site mobile-web; do
  if [ -f "$d/package.json" ]; then
    echo "== build $d"
    (cd "$d" && (npm ci --silent || npm install --silent) && npm run build --silent)
  fi
done

cd server
. .venv/bin/activate
pip install -q -r requirements.txt

pkill -f "uvicorn main:app" || true
sleep 1
export VENC=nvenc FFMPEG_CUDA=1 FACE_VIDEO_FPS=${FACE_VIDEO_FPS:-3}
[ -f /workspace/admin.env ] && . /workspace/admin.env && export ADMIN_TOKEN
nohup uvicorn main:app --host 0.0.0.0 --port 8000 --workers 1 > /workspace/server.log 2>&1 &
sleep 3
curl -s localhost:8000/api/health && echo " · serverul a pornit"
