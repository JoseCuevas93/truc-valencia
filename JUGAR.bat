@echo off
chcp 65001 >nul
title Truc Valencia - Servidor Local
cd /d "%~dp0"

echo ======================================================
echo          TRUC VALENCIA - SERVIDOR LOCAL
echo ======================================================
echo.
echo  1. Arrancant el servidor local...
echo  2. Obrint el navegador amb la nova versio fresca...
echo.

:: Obre el navegador forcant una nova versio sense memoria cau
start "" cmd /c "timeout /t 1 /nobreak >nul & start http://localhost:8000/?v=%RANDOM%"

:: Executa el servidor Python
python serve.py
pause
