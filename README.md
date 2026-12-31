# DevAtlas

DevAtlas helps developers explore mobile-development languages and frameworks through market-demand research and developer workspace tools. It includes a native Android app and an optional installable React/TypeScript progressive web app (PWA).

**Live website:** https://abdallahmhasan2.github.io/Research-About-Mobile-Development/

[Releases](https://github.com/abdallahmhasan2/Research-About-Mobile-Development/releases) · [Source code](https://github.com/abdallahmhasan2/Research-About-Mobile-Development) · [Report an issue](https://github.com/abdallahmhasan2/Research-About-Mobile-Development/issues)

## Applications

### Android

The native app is built with Kotlin and Jetpack Compose. It includes the developer atlas and market benchmarks, task and focus tools, a notes and snippets vault, workspace tools, and an AI assistant. Firebase provides authentication and cloud-backed features.

### Web and PWA

The separate app in `web/` is built with React, TypeScript, and Vite. It provides language and salary comparisons, country-specific market exploration, CSV export, workspace tools, and installable PWA support. The website is deployed to GitHub Pages.

Market figures are illustrative benchmarks for educational use. Demand and salary vary by employer, role, experience, currency, and reporting source; they are not official employment statistics or guaranteed compensation.

## Requirements

- **Android:** JDK 21, Android SDK Platform 37.0, Build Tools 37.0.0, and Gradle 9.3.1. The repository has Gradle wrapper properties but does not include the wrapper scripts or JAR, so install Gradle 9.3.1 or use Android Studio configured with that version.
- **Web:** Node.js 20.19+ (CI uses Node.js 24) and npm.
- **Firestore rules tests:** Node.js 24.12+ and JDK 25; the Firebase CLI downloads the emulator on first run.

## Build and test Android

The Android project uses a local debug keystore at the repository root. Create a disposable debug key before building if you do not already have one:

```bash
keytool -genkeypair -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -dname "CN=Android Debug,O=Android,C=US" -keyalg RSA -keysize 2048 -validity 10000
```

Keep this local debug keystore out of version control. From the repository root, run the Android unit tests and assemble the debug APK:

```bash
gradle --no-daemon :app:testDebugUnitTest :app:assembleDebug
```

The APK is written to `app/build/outputs/apk/debug/app-debug.apk`. Install it on a connected device or emulator with:

```bash
gradle --no-daemon :app:installDebug
```

### Local Firebase configuration

For Firebase-enabled local builds, place the Firebase Android configuration for application ID `com.aistudio.devatlas.kvrpmq` at `app/google-services.json`. Keep this file local and do not commit it. The Android app can build without it, but displays a Firebase setup-required screen at launch until a default Firebase app is configured.

The tracked `app/src/main/res/values/firebase_applet_config.xml` contains app resource settings, including the default Firestore database ID and reCAPTCHA site key; it is not a place for private credentials. The root `.env` is also local-only and is ignored by Git; `.env.example` contains placeholders for the Android Secrets Gradle Plugin properties. Never commit private credentials, service-account keys, or production signing keys.

The Firestore rules test uses the local emulator. From the repository root, install its dependencies and run:

```bash
npm ci
npm run test:firestore
```

## Develop and build the web app

From the `web/` directory:

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. Check TypeScript and create a production build with:

```bash
npm run check
```

This runs `npm run lint` followed by `npm run build`; the generated site is in `web/dist`. To serve that build locally, run `npm run preview`.

## Project structure

```text
app/                  Native Kotlin/Jetpack Compose Android app
  src/main/           App code, resources, and UI
  src/test/           Android unit tests
  src/androidTest/    Android instrumentation tests
gradle/               Version catalog and wrapper configuration
web/                  React/TypeScript website and PWA
  public/              Website icons and static assets
  src/                 Website UI, data, and utilities
.github/workflows/       Validation, GitHub Pages deployment, and release builds
firebase.json            Firebase CLI configuration
firebase-blueprint.json  Firebase setup blueprint
firestore.rules          Firestore security rules
build.gradle.kts         Root Android Gradle build
settings.gradle.kts      Android Gradle project settings
```

## Releases and signing

Pushing a `v*` or `android-v*` tag runs the release workflow, which tests and builds the Android debug APK and packages the web build. The APK is debug-signed, not production-signed, and is not ready for Play Store distribution; it cannot update an installation signed with another key. The APK includes Firebase client/project configuration, which is not a substitute for private server credentials. Production distribution requires a protected production keystore and credentials. Running the workflow manually builds and uploads artifacts without publishing a GitHub Release.

See [all releases](https://github.com/abdallahmhasan2/Research-About-Mobile-Development/releases) and the [changelog](CHANGELOG.md).
