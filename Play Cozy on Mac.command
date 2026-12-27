#!/bin/sh
cd "$(dirname "$0")" || exit 1
command -v python3 >/dev/null 2>&1 || { echo "Cozy needs Python 3. Your Mac may offer to install it now. If not, get it once from python.org, then open this again."; read -r _; exit 1; }
exec python3 hub/serve.py
