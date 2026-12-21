#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [[ -z "$SDK" ]]; then echo "Android SDK is required" >&2; exit 1; fi
TOOLS="$SDK/build-tools/35.0.0"
if [[ ! -x "$TOOLS/aapt2" ]]; then TOOLS="$(find "$SDK/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)"; fi
PLATFORM="$SDK/platforms/android-35/android.jar"
if [[ ! -f "$PLATFORM" ]]; then PLATFORM="$SDK/platforms/android-34/android.jar"; fi
[[ -f "$PLATFORM" && -x "$TOOLS/aapt2" ]]
OUT="$PWD/build/android"
rm -rf "$OUT"; mkdir -p "$OUT"/{classes,dex,assets}
cp index.html "$OUT/assets/"
cp -r icons "$OUT/assets/"
cp manifest.webmanifest sw.js "$OUT/assets/"
"$TOOLS/aapt2" compile --dir android/res -o "$OUT/res.zip"
"$TOOLS/aapt2" link -I "$PLATFORM" --manifest android/AndroidManifest.xml -A "$OUT/assets" -o "$OUT/unsigned.apk" "$OUT/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$PLATFORM" -d "$OUT/classes" android/src/com/absurdistan/crm/MainActivity.java
jar cf "$OUT/classes.jar" -C "$OUT/classes" .
"$TOOLS/d8" --min-api 23 --lib "$PLATFORM" --output "$OUT/dex" "$OUT/classes.jar"
zip -j "$OUT/unsigned.apk" "$OUT/dex/classes.dex"
"$TOOLS/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
keytool -genkeypair -keystore "$OUT/debug.keystore" -storepass android -keypass android -alias androiddebugkey -dname "CN=Absurdistan Debug,O=Absurdistan,C=SK" -keyalg RSA -keysize 2048 -validity 10000
"$TOOLS/apksigner" sign --ks "$OUT/debug.keystore" --ks-pass pass:android --key-pass pass:android --out "$OUT/Absurdistan.apk" "$OUT/aligned.apk"
"$TOOLS/apksigner" verify --verbose "$OUT/Absurdistan.apk"
ls -lh "$OUT/Absurdistan.apk"
