@echo off
title Sistema Solare 3D - Apertura Browser
cd /d "%~dp0..\.."
echo Compilazione progetto in corso...
call npm run build
if errorlevel 1 (
    echo [ERRORE] Build fallita!
    pause
    exit /b 1
)
echo.
echo Apertura nel browser... (chiudi questa finestra per fermare il server)
rem Serve un server HTTP: aperta come file:// la build non si avvia.
call npm run preview -- --open
pause
