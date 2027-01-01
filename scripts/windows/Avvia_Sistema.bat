@echo off
title Server Sistema Solare 3D
cd /d "%~dp0..\.."
echo =========================================
echo    Avviando il Sistema Solare 3D...
echo =========================================
echo.
echo Il browser si aprira' da solo appena il server e' pronto.
echo Il server si spegne da solo quando chiudi la pagina.
echo.
rem Il browser lo apre Vite (server.open in vite.config.js).
call npm run dev:auto
if errorlevel 1 pause
