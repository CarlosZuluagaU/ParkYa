# Arranca todo ParkYa en el emulador Android con un solo comando:
#   1. Enciende el emulador Pixel7_API35 (si no esta encendido)
#   2. Instala Expo Go si falta
#   3. Abre Metro en una ventana aparte (modo normal: recarga al guardar, tecla "r" para recargar)
#   4. Abre la app en Expo Go
#
# Uso:  npm run demo     (o)   powershell -ExecutionPolicy Bypass -File scripts\start-android.ps1
# No depende de la IP del wifi: usa adb reverse + localhost, asi funciona en cualquier red.

param(
  [string]$Avd = "Pixel7_API35",
  [int]$Port = 0
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$sdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"
$adb = Join-Path $sdk "platform-tools\adb.exe"
$emulator = Join-Path $sdk "emulator\emulator.exe"
$expoGoApk = Join-Path $env:USERPROFILE ".expo\android-apk-cache\Expo-Go-57.0.9.apk"

function Write-Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Green }

# --- 1. Emulador ---------------------------------------------------------
Write-Step "Emulador ($Avd)"
$serial = (& $adb devices) | Select-String -Pattern "^(emulator-\d+)\s+device" |
  ForEach-Object { $_.Matches[0].Groups[1].Value } | Select-Object -First 1

if (-not $serial) {
  Write-Host "Encendiendo emulador..."
  Start-Process -FilePath $emulator -ArgumentList "-avd", $Avd -WindowStyle Normal
  & $adb wait-for-device | Out-Null
  $serial = (& $adb devices) | Select-String -Pattern "^(emulator-\d+)\s+device" |
    ForEach-Object { $_.Matches[0].Groups[1].Value } | Select-Object -First 1
} else {
  Write-Host "Ya estaba encendido ($serial)."
}

Write-Host "Esperando que termine de arrancar..."
do {
  Start-Sleep -Seconds 2
  $booted = (& $adb -s $serial shell getprop sys.boot_completed 2>$null) -join ""
} until ($booted.Trim() -eq "1")
Write-Host "Listo: $serial"

# --- 2. Expo Go ----------------------------------------------------------
Write-Step "Expo Go"
$installed = (& $adb -s $serial shell pm list packages host.exp.exponent) -join ""
if ($installed -notmatch "host.exp.exponent") {
  if (-not (Test-Path $expoGoApk)) { throw "No se encontro el APK de Expo Go en $expoGoApk" }
  Write-Host "Instalando Expo Go..."
  & $adb -s $serial install -r $expoGoApk   # sin --user 0 (rompe en este emulador)
} else {
  Write-Host "Ya instalado."
}

# --- 3. Metro ------------------------------------------------------------
Write-Step "Metro"
if ($Port -eq 0) {
  $Port = 8081
  while (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) { $Port++ }
}
& $adb -s $serial reverse "tcp:$Port" "tcp:$Port" | Out-Null

$metroCmd = "Set-Location '$projectRoot'; `$env:ANDROID_SERIAL='$serial'; Remove-Item Env:CI -ErrorAction SilentlyContinue; npx expo start --localhost --port $Port"
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", $metroCmd -WorkingDirectory $projectRoot
Write-Host "Metro abriendose en otra ventana (puerto $Port)..."

$deadline = (Get-Date).AddMinutes(2)
while (-not (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)) {
  if ((Get-Date) -gt $deadline) { throw "Metro no respondio en el puerto $Port en 2 minutos." }
  Start-Sleep -Seconds 1
}

# --- 4. Abrir la app -----------------------------------------------------
Write-Step "Abriendo ParkYa"
& $adb -s $serial shell am force-stop host.exp.exponent
& $adb -s $serial shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:$Port" host.exp.exponent | Out-Null

Write-Host "`nParkYa esta corriendo en $serial (Metro en puerto $Port)." -ForegroundColor Green
Write-Host "Edita el codigo y se recarga solo. En la ventana de Metro: 'r' recarga, 'j' abre el debugger."
