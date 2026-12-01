---
description: Launch ParkYa on the Android emulator (Pixel7_API35)
---

# Launch ParkYa on Android

## Context

- AVD: `Pixel7_API35` (Android 35 / API 35, google_apis, x86_64)
- AVD config: `%USERPROFILE%\.android\avd\Pixel7_API35.avd\`
- Expo Go APK cached at: `%USERPROFILE%\.expo\android-apk-cache\Expo-Go-57.0.9.apk`
- **Do NOT use the `Pixel_7` AVD** — it runs Android 37.1 where ADB shell commands are broken (exit code 224, "Broken pipe"). Always use `Pixel7_API35`.
- Multiple Metro servers may be leftover on ports 8081–8086. Use a fresh port (8087+) to avoid interactive port-conflict prompts in non-interactive mode.

## Quick path (preferred)

Run `npm run demo` (= `scripts/start-android.ps1`). It boots the emulator if needed, installs Expo Go if missing, picks a free port from 8081, sets `adb reverse`, opens Metro (normal/watch mode) in its own window with `--localhost`, and opens `exp://127.0.0.1:<port>` in Expo Go. Network-independent (no LAN IP). Use the manual steps below only if it fails.

## Steps

### 1. Launch the emulator

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Pixel7_API35
```

Run in background. Wait for boot:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" wait-for-device shell getprop sys.boot_completed
```

Returns `1` when ready.

### 2. Install Expo Go (first time only — skip if already installed)

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" -s emulator-5554 install -r "$env:USERPROFILE\.expo\android-apk-cache\Expo-Go-57.0.9.apk"
```

**Critical**: do NOT use `--user 0` flag — it causes "Can't find service: package" on this emulator.

### 3. Start Metro bundler

```powershell
$env:ANDROID_SERIAL = "emulator-5554"
cd C:\Users\carlo\AndroidStudioProjects\ParkYa
npx expo start --port 8087
```

Run in background.

### 4. Open ParkYa in Expo Go

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" -s emulator-5554 shell am start -a android.intent.action.VIEW -d "exp://192.168.0.13:8087" host.exp.exponent
```

## Notes

- `npx expo start --android` fails in non-interactive mode when it needs to install Expo Go (uses `--user 0` which breaks). Use steps 3+4 instead.
- If the emulator is on a port other than 5554, check with `adb devices` and substitute the correct serial.
- The host IP `192.168.0.13` is the LAN IP. If it changes, check with `ipconfig` and update the `exp://` URL.
