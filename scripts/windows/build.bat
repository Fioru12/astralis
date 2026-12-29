@echo off
title Build Production - Sistema Solare
cd /d "%~dp0..\.."
echo =========================================
echo   Build Production Sistema Solare
echo =========================================
echo.

rem Vite svuota dist e copia da solo le texture ottimizzate.
call npm run build
if errorlevel 1 (
    echo.
    echo [ERRORE] Build fallita!
    pause
    exit /b 1
)

echo.
echo [SUCCESSO] Build creata nella cartella 'dist'.
echo Puoi caricarla su qualsiasi server web statico.
echo Per provarla in locale usa: Avvia_Build.bat
echo.
pause
