#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "======================================================"
echo "         TRUC VALENCIA - SERVIDOR LOCAL"
echo "======================================================"
echo ""
echo "  Arrancant el servidor local i obrint el navegador..."
echo ""

# Obrir el navegador (Git Bash a Windows o entorn Linux)
if command -v cmd.exe >/dev/null 2>&1; then
    cmd.exe /c "start http://localhost:8000/?v=$RANDOM"
elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://localhost:8000/?v=$RANDOM" &
elif command -v open >/dev/null 2>&1; then
    open "http://localhost:8000/?v=$RANDOM" &
fi

python serve.py || python3 serve.py
