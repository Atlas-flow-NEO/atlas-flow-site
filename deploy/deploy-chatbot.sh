#!/usr/bin/env sh
# Met à jour l'assistant (LangGraph + OpenAI) sur le VPS.
# À relancer après avoir modifié chatbot/app.py ou les textes du site (src/content/fr.js).
# Usage, depuis le dossier atlas-flow-site :  sh deploy/deploy-chatbot.sh
set -e
KEY="$HOME/.ssh/atlasneodig_vps"
HOST="root@2.24.149.95"

node scripts/knowledge.mjs
scp -q -i "$KEY" chatbot/app.py chatbot/db.py chatbot/admin.py chatbot/knowledge.md chatbot/requirements.txt "$HOST:/opt/atlas-chatbot/"
ssh -i "$KEY" "$HOST" 'sed -i "s/\r$//" /opt/atlas-chatbot/*.py; /opt/atlas-chatbot/.venv/bin/pip install -q -r /opt/atlas-chatbot/requirements.txt; systemctl restart atlas-chatbot; sleep 3; curl -s localhost:8100/api/health; echo'
