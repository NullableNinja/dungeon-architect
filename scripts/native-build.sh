#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

if ! command -v "${JAVA_HOME:+$JAVA_HOME/bin/}javac" >/dev/null; then
  printf '%s\n' 'A full JDK 21 with javac is required. Set JAVA_HOME to its installation.' >&2
  exit 2
fi

npx --no-install vite build
npm ci --prefix native --no-audit --no-fund
export NODE_PATH="$repo_root/native/node_modules${NODE_PATH:+:$NODE_PATH}"
npx --prefix native --no-install cap sync android
(
  cd native/android
  ./gradlew --no-daemon assembleDebug
)

apk="$repo_root/native/android/app/build/outputs/apk/debug/app-debug.apk"
test -s "$apk"
printf 'Debug APK: %s (%s bytes)\n' "$apk" "$(wc -c < "$apk")"
