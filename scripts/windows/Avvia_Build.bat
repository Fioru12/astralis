@echo off
title Avvia Build - Sistema Solare
cd /d "%~dp0..\.."
echo =========================================
echo   Avvio Build Sistema Solare
echo =========================================
echo.

if not exist "dist\index.html" (
    echo [ERRORE] La build non esiste!
    echo.
    echo Esegui prima build.bat per crearla.
    pause
    exit /b 1
)

call npm run preview -- --open
pause
