#!/usr/bin/env bash
# Pornește (sau repornește) serverul DropKit (Node, server.mjs) pe 127.0.0.1:8787, lângă API-ul Peach Please.
# FastAPI îi trimite rutele DropKit (dropkit_proxy.py). Codul DropKit stă în /workspace/dropkit/server.
# Texte: claude CLI cu ANTHROPIC_API_KEY din /workspace/admin.env. Coperți: Gemini, muzică: ElevenLabs (cheile lor încă lipsesc).
set -euo pipefail
DK=${DROPKIT_DIR:-/workspace/dropkit/server}
[ -f "$DK/server.mjs" ] || { echo "DropKit lipsește din $DK"; exit 0; }
pkill -f "^node server.mjs" || true
sleep 0.5
cd "$DK"
mkdir -p gen logs
if [ -f /workspace/admin.env ]; then set -a; . /workspace/admin.env; set +a; fi
export PORT=8787 KIT_MODEL=${KIT_MODEL:-haiku} DROPKIT_IMG_ENGINE=${DROPKIT_IMG_ENGINE:-gemini}
nohup node server.mjs >> /workspace/dropkit.log 2>&1 9>&- &
for i in $(seq 1 20); do curl -sf localhost:8787/api/beats >/dev/null && break; sleep 0.5; done
echo "DropKit: $(curl -s -o /dev/null -w '%{http_code}' localhost:8787/api/beats)"
