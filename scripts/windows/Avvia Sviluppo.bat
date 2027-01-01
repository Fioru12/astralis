@echo off
title Sistema Solare 3D - Sviluppo
cd /d "%~dp0..\.."
echo Avvio Sistema Solare 3D in modalita sviluppo...
echo Il server si spegne da solo quando chiudi la pagina.
call npm run dev:auto
if errorlevel 1 pause
