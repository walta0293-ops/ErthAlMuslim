#!/usr/bin/env bash
# Build ERTH local APK without Gradle: aapt2 + javac + d8 + apksigner.
# Requires: JDK 17 (javac, keytool) and Android SDK with
#   platforms;android-34  and  build-tools;34.0.0
# Usage: ANDROID_HOME=/path/to/sdk ./build.sh
set -euo pipefail
cd "$(dirname "$0")"

: "${ANDROID_HOME:?Set ANDROID_HOME to your Android SDK directory}"
BT="$ANDROID_HOME/build-tools/34.0.0"
ANDROID_JAR="$ANDROID_HOME/platforms/android-34/android.jar"
OUT=build
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex"

echo "== compile resources =="
"$BT/aapt2" compile --dir app/src/main/res -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/base.apk" -I "$ANDROID_JAR" \
  --manifest app/src/main/AndroidManifest.xml \
  --java "$OUT/gen" -A app/src/main/assets --min-sdk-version 26 --target-sdk-version 34 \
  "$OUT/res.zip"

echo "== compile java =="
find app/src/main/java "$OUT/gen" -name '*.java' > "$OUT/sources.txt"
javac -encoding UTF-8 -source 17 -target 17 -cp "$ANDROID_JAR" \
  -d "$OUT/classes" @"$OUT/sources.txt"

echo "== dex =="
"$BT/d8" --lib "$ANDROID_JAR" --min-api 26 --output "$OUT/dex" \
  $(find "$OUT/classes" -name '*.class')

echo "== package =="
cp "$OUT/base.apk" "$OUT/erth-unsigned.apk"
(cd "$OUT/dex" && zip -q ../erth-unsigned.apk classes.dex)
"$BT/zipalign" -f 4 "$OUT/erth-unsigned.apk" "$OUT/erth-aligned.apk"

if [ ! -f "$OUT/debug.keystore" ]; then
  keytool -genkeypair -keystore "$OUT/debug.keystore" -storepass android \
    -keypass android -alias erth-debug -keyalg RSA -keysize 2048 \
    -validity 10000 -dname "CN=ERTH Local Debug,O=ERTH,C=YE" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks "$OUT/debug.keystore" --ks-pass pass:android \
  --key-pass pass:android --out "$OUT/ErthAlMuslim.apk" "$OUT/erth-aligned.apk"
"$BT/apksigner" verify "$OUT/ErthAlMuslim.apk"
echo "APK: $OUT/ErthAlMuslim.apk"
ls -l "$OUT/ErthAlMuslim.apk"
sha256sum "$OUT/ErthAlMuslim.apk" || shasum -a 256 "$OUT/ErthAlMuslim.apk"
