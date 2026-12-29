# Script per creare automaticamente il collegamento desktop con icona
$ErrorActionPreference = "Stop"

Write-Host "🚀 Creazione collegamento desktop per Sistema Solare 3D..." -ForegroundColor Cyan
Write-Host ""

# Percorsi
$projectPath = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$batFile = Join-Path $PSScriptRoot "Avvia Sviluppo.bat"
$icoFile = Join-Path $projectPath "solar-system-icon.ico"
$desktopPath = [Environment]::GetFolderPath("Desktop")
$shortcutPath = Join-Path $desktopPath "Sistema Solare 3D.lnk"

# Verifica file esistenti
if (-not (Test-Path $batFile)) {
    Write-Host "❌ Errore: File 'Avvia Sviluppo.bat' non trovato!" -ForegroundColor Red
    pause
    exit
}

# Crea collegamento desktop
Write-Host "🔗 Creazione collegamento desktop..." -ForegroundColor Yellow
try {
    $WshShell = New-Object -ComObject WScript.Shell
    $Shortcut = $WshShell.CreateShortcut($shortcutPath)
    $Shortcut.TargetPath = $batFile
    $Shortcut.WorkingDirectory = $projectPath
    $Shortcut.Description = "Sistema Solare 3D - Visualizzazione Interattiva"
    
    if (Test-Path $icoFile) {
        $Shortcut.IconLocation = $icoFile
    }
    
    $Shortcut.Save()
    Write-Host "✅ Collegamento desktop creato!" -ForegroundColor Green
} catch {
    Write-Host "❌ Errore nella creazione del collegamento: $_" -ForegroundColor Red
    pause
    exit
}

Write-Host ""
Write-Host "🎉 COMPLETATO!" -ForegroundColor Green
Write-Host ""
Write-Host "Collegamento creato sul Desktop: 'Sistema Solare 3D'" -ForegroundColor White
Write-Host ""
Write-Host "Premi un tasto per chiudere..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
