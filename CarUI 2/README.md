# Car UI 5

## Files (app/src/main/assets)
| File | What is inside |
|---|---|
| css/ui.css | look, sizes, icon styles |
| css/anim.css | animations, start-up, always-on |
| js/background.js | city road with light trails |
| js/home.js | clock, speedometer, music, dock |
| js/apps.js | app buttons, More Apps 3D cards |
| js/dancers.js | the three dancing characters |
| js/idle.js | break-and-fly always-on display |
| js/panel.js | pull-down controls |
| js/customize.js | all options (add one line for a new option) |
| js/music.js, store.js, icons.js, main.js | music sensing, saved settings, icons, start |
java/.../MainActivity.java = Wi-Fi, Bluetooth, apps, volume, music, speed link

## Make the APK
Put this folder on GitHub (git init, add, commit, push). GitHub > Actions > Build APK > download CarUI-apk.
On a PC: JDK 17, Gradle 8.7, Android SDK 34, then `gradle assembleRelease`.
Uninstall the old Car UI first.

## Set up once on the box
1. Set as Home app (Customise).
2. Tap CarPlay and choose the box's CarPlay app.
3. Customise > Allow song names (Android 15: App info > 3 dots > Allow restricted settings, if greyed out).
4. Customise > Allow beat sync (Android calls it microphone permission).
