@echo off
REM ASTRALIS Dev Server Launcher
REM Avvia Vite in una finestra ridotta a icona; il browser lo apre Vite.
REM Il server si spegne da solo quando si chiude la pagina.

cd /d "%~dp0..\.."
start "ASTRALIS" /min cmd /c "npm run dev:auto"
