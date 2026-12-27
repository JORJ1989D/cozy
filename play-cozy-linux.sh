#!/bin/sh
cd "$(dirname "$0")" || exit 1
command -v python3 >/dev/null 2>&1 || { echo "Cozy needs Python 3. Install python3, then run this again."; read -r _; exit 1; }
exec python3 hub/serve.py
