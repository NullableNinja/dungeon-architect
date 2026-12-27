# Android packaging gate

C4 packages the existing Vite app for Android through Capacitor. The app ID is `com.nullableninja.dungeonarchitect`, and the app assets come from the production `dist` directory. The native project stays under `native/android`. It uses the same game and save format as the web app.

## Build

Use Node 24, JDK 21, and Android SDK Platform 36 with Build Tools 35.0.0 and Platform Tools. The Capacitor CLI, Android platform and core libraries are pinned to 8.3.10 in `native/package-lock.json`. The checked-in Gradle wrapper pins 8.14.3 and its distribution SHA-256. The generated Android project uses Android Gradle Plugin 8.13.0.

From the root of a normal checkout:

```sh
npm ci
export ANDROID_HOME=/path/to/android/sdk
sdkmanager 'platform-tools' 'platforms;android-36' 'build-tools;35.0.0'
scripts/native-build.sh
```

The script runs the production Vite build, installs the pinned native dependencies, runs `cap sync android`, and assembles a debug package. It prints the path and byte count of `native/android/app/build/outputs/apk/debug/app-debug.apk`. The debug APK uses Gradle's default debug signing. Keep the generated public assets, machine-specific SDK paths and all signing material out of Git.

## Verification on the Cloud checkout

The production Vite build and Capacitor Android sync succeeded at the v1-build baseline. The copied `index.html` matched the production output. The bootstrap used Node 24.22.3, OpenJDK 21.0.13, SDK Platform 36, and Platform Tools 37.0.3. A workspace-local full JDK supplied the compiler and `jlink` on this machine.

Gradle assembled `native/android/app/build/outputs/apk/debug/app-debug.apk` at **61,859,789 bytes**. A second `assembleDebug` completed offline with Build Tools 35.0.0 as the only installed build tools. `unzip -tq` passed, the packaged `assets/public/index.html` matched the synced copy, and `aapt dump badging` identified the intended app ID and MainActivity, with minimum API 24 and target API 36.

The persistence harness confirmed that there is no running Android emulator on this checkout and stopped before installation (exit 2). An actual force-stop and relaunch remains a device verification item.

## Save persistence

Start a disposable emulator and run `scripts/native-persist-check.sh` after the build. If multiple emulators are present, set `ANDROID_SERIAL` to the one to use. The script installs the debug APK, runs a normal raid action through the WebView, waits for the app's regular save scheduler, force-stops the app, relaunches it, and compares the company seed and raid state in `dungeon-architect:v04:company`. Its DevTools port forward exists only for the test. It does not clear existing app data.

An emulator or device run is required before treating localStorage persistence as verified. If an emulator demonstrates lost data after force-stop, test a Capacitor Preferences backup that mirrors the same save envelope and restores only when the primary store is missing or invalid. Compare save sequence and version before any restore. LocalStorage remains the current implementation and the existing export and backup path still applies.

## iOS and listings

iOS needs a Mac with Xcode, the matching Capacitor iOS dependency, a generated project, signing and a provisioning profile. On a simulator and a phone, verify cold launch, safe areas, an offline reload, background and foreground, force-quit, and save import and export. Check app updates against an existing save. The shared web source remains the entry point.

The repository already supplies the app icons, maskable icon, wordmark, splash and feature image. The Android project currently uses the Capacitor template launcher and splash. Before listing, install the game launcher and launch artwork in native resource sizes and capture screenshots from the actual packaged build. Release signing, Android App Bundle validation, package/version ownership, content ratings, store metadata, privacy and data disclosure forms, and real-device performance still need their release checks. Run the equivalent listing and signing checks for iOS when its project is available.
