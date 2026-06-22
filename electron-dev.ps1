
# Remove ELECTRON_RUN_AS_NODE so Electron runs in GUI mode
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $ScriptDir

$env:NODE_ENV = "development"

Write-Host "Iniciando Vite na porta 5173..."
$vite = Start-Process -FilePath "node" -ArgumentList ".\node_modules\.bin\vite", "--port", "5173" -WindowStyle Hidden -PassThru

Write-Host "Aguardando Vite ficar pronto..."
Start-Sleep -Seconds 5

Write-Host "Abrindo Elitte Certificados..."
$electron = Start-Process -FilePath ".\node_modules\electron\dist\electron.exe" -ArgumentList "." -WindowStyle Normal -PassThru

$electron.WaitForExit()

$vite | Stop-Process -Force -ErrorAction SilentlyContinue
