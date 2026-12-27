#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
app_id='com.nullableninja.dungeonarchitect'
apk="$repo_root/native/android/app/build/outputs/apk/debug/app-debug.apk"
adb_bin="${ANDROID_HOME:+$ANDROID_HOME/platform-tools/}adb"

if ! command -v "$adb_bin" >/dev/null; then
  printf '%s\n' 'Android platform-tools (adb) are required.' >&2
  exit 2
fi

serial="${ANDROID_SERIAL:-$("$adb_bin" devices | awk '$1 ~ /^emulator-/ && $2 == "device" { print $1; exit }')}"
if [[ "$serial" != emulator-* ]] || [[ "$("$adb_bin" -s "$serial" get-state 2>/dev/null)" != device ]]; then
  printf '%s\n' 'Start a disposable Android emulator and set ANDROID_SERIAL if more than one is running.' >&2
  exit 2
fi
if [[ ! -s "$apk" ]]; then
  printf '%s\n' 'Build the debug APK with scripts/native-build.sh first.' >&2
  exit 2
fi

adb_device() { "$adb_bin" -s "$serial" "$@"; }
forward=''
drop_forward() {
  if [[ -n "$forward" ]]; then adb_device forward --remove "tcp:$forward" >/dev/null; fi
}
trap drop_forward EXIT

connect_webview() {
  local pid=''
  adb_device shell am start -n "$app_id/.MainActivity" >/dev/null
  for ((attempt = 0; attempt < 30; attempt++)); do
    pid="$(adb_device shell pidof -s "$app_id" | tr -d '\r' || true)"
    if [[ -n "$pid" ]]; then break; fi
    sleep 1
  done
  if [[ -z "$pid" ]]; then
    printf '%s\n' 'The debug WebView did not expose its DevTools socket.' >&2
    return 1
  fi
  forward="$(adb_device forward tcp:0 "localabstract:webview_devtools_remote_$pid" | tr -d '\r')"
}
adb_device install -r "$apk" >/dev/null
connect_webview
before="$(node "$repo_root/native/verify-save.mjs" "$forward" start)"
drop_forward
forward=''
adb_device shell am force-stop "$app_id"
connect_webview
after="$(node "$repo_root/native/verify-save.mjs" "$forward" read)"
drop_forward
forward=''

if [[ "$before" != "$after" ]]; then
  printf '%s\n' 'FAIL: the company saved before force-stop differs after relaunch.' >&2
  exit 1
fi
printf '%s\n' 'PASS: company seed and earned state survived an Android force-stop and relaunch.'
