# The Torch for Android

An app around the website in this repository. It keeps a copy of the whole site on the phone, so it opens without internet.

**New issues and edits need no app work.** Pushing to `main` is enough: the app looks at `main` when it is opened (at most every 10 minutes, or when someone presses "Check for updates" on the Write screen), downloads the files that changed, and offers an Update button.

What the app changes on the page is in `app/src/main/assets/layer/` (app.css, app.js) and in `MainActivity.fromPhone`: four screens with a bar at the bottom instead of one long page, snow that is picked up at once, softer page turns, the resting flame at full frame rate, and the "Check for updates" button (on the Write screen).

## Building

Needs the Android SDK (platform 36), JDK 17 or later, Gradle 8.14, and a fetched `origin/main`:

    TORCH_SIGNING=/path/to/signing.properties gradle assembleRelease

The signing key is not in this public repository. Without the same key, phones refuse the update.
If the website's font links change, run `python3 -I tools/fonts.py` first.

## Publishing a new version of the app

1. Raise `versionCode` and `versionName` in `app/build.gradle`, and build.
2. Make a GitHub release with two files: `TheTorch.apk`, and `latest.json` with
   `{"versionCode": 2, "sha256": "<sha256 of the APK>"}`.

The app reads the newest release and offers it. Always attach both files, or the app finds nothing.
