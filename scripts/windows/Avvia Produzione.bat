@echo off
title Sistema Solare 3D - Produzione
cd /d "%~dp0..\.."
echo Avvio Sistema Solare 3D in modalita produzione...
rem "call" e' necessario: npm e' uno script .cmd e senza call il file si ferma qui.
call npm run build
if errorlevel 1 (
    echo [ERRORE] Build fallita!
    pause
    exit /b 1
)
echo Per fermare il server chiudi questa finestra.
call npm run preview
pause
