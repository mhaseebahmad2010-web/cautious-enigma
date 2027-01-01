# installs the app (test signature) in an emulator, starts a city and keeps screenshots
B=$ANDROID_HOME/cmdline-tools/latest/bin; I="system-images;android-34;google_apis;x86_64"; export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator
mkdir -p shots; export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | $B/sdkmanager "$I" emulator platform-tools >/dev/null
echo no | $B/avdmanager create avd -n t -k "$I" -d pixel_6 2>&1 | tee shots/avd.txt
emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 4096 -cores 4 > shots/emu.txt 2>&1 &
timeout 90 adb wait-for-device || { echo "no emulator" >> shots/install.txt; exit 1; }; for i in $(seq 120); do [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ] && break; sleep 3; done; sleep 15
keytool -genkeypair -keystore t.p12 -storetype PKCS12 -storepass android -alias a -keyalg RSA -validity 99 -dname CN=test 2>/dev/null
java -jar out/apksigner.jar sign --ks t.p12 --ks-pass pass:android --out t.apk out/unsigned.apk
adb shell settings put secure immersive_mode_confirmations confirmed
adb install t.apk | tee shots/install.txt
adb shell am start -W -n pk.drive.hd/.Main | tee -a shots/install.txt
adb shell dumpsys package com.google.android.webview | grep -m1 versionName | tee -a shots/install.txt
p(){ adb exec-out screencap -p > shots/$1.png; }
sleep 12; p first; sleep 48; p menu; adb shell dumpsys activity activities | grep -iE "resumed|drive" | head >> shots/install.txt
for k in $(seq 12); do
  adb exec-out uiautomator dump /dev/tty > d.xml 2>/dev/null
  b=$(tr '>' '\n' < d.xml | grep 'text="Start driving"\|content-desc="Start driving"' | grep -o 'bounds="[^"]*"' | grep -o '[0-9]*' | tr '\n' ' '); echo "try $k: $b"
  set -- $b
  if [ -n "$4" ] && [ $(($4-$2)) -gt 40 ]; then adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); break; fi
  adb shell input swipe 1100 800 1100 350 400; sleep 2
done | tee -a shots/install.txt
p start; sleep 150; p city; sleep 60; p city2
adb shell pidof pk.drive.hd | tee -a shots/install.txt
adb shell input keyevent HOME; sleep 4; adb shell am start -W -n pk.drive.hd/.Main | grep -i state | tee -a shots/install.txt; sleep 12; p back; adb shell pidof pk.drive.hd | tee -a shots/install.txt
adb logcat -d -b crash > shots/crash.txt
adb logcat -d | grep -iE "pk.drive|chromium|WebView|lowmemory|am_|ActivityTaskManager|libEGL|FATAL" | tail -150 > shots/log.txt
adb emu kill; true
