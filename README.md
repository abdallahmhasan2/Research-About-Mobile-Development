# DevAtlas

DevAtlas is a native Android app for exploring mobile-development languages and frameworks, with an optional installable React/PWA website. The Android app is built with Kotlin and Jetpack Compose; both apps compare market demand, salary ranges, learning difficulty, and recommendations across 10 hiring markets.

**Live website:** https://abdallahmhasan2.github.io/Research-About-Mobile-Development/

[Releases](https://github.com/abdallahmhasan2/Research-About-Mobile-Development/releases) · [Source code](https://github.com/abdallahmhasan2/Research-About-Mobile-Development) · [Report an issue](https://github.com/abdallahmhasan2/Research-About-Mobile-Development/issues)

## Android app

The native Android app is the primary application. It uses Jetpack Compose and includes developer market research, authentication, workspace tools, and Firebase-backed features.

### Build and install

Requirements: JDK 17 or newer, Android SDK Platform 37, and Gradle 9.3.1. The repository currently includes Gradle wrapper properties but not the wrapper scripts or JAR, so install Gradle 9.3.1 or build from Android Studio configured to use that Gradle version.

From the repository root:

```bash
gradle :app:testDebugUnitTest :app:assembleDebug
```

The debug APK is written to `app/build/outputs/apk/debug/app-debug.apk`. To install it on a connected device or emulator:

```bash
gradle :app:installDebug
```

## Optional web app

The React/TypeScript website is kept as a separate sibling app in `web/`. It provides interactive market and salary comparisons, country exploration, CSV export, workspace tools, and PWA installation.

Requirements: Node.js 20 or newer.

```bash
cd web
npm ci
npm run dev
```

Open `http://localhost:3000`. To type-check and create a production website build:

```bash
npm run check
npm run preview
```

The generated `web/dist` directory can be hosted by a static web server. GitHub Pages deployment remains available for the website.

## Project structure

```text
app/                  Native Kotlin/Jetpack Compose Android application
gradle/               Gradle version catalog and wrapper configuration
web/                  React/TypeScript website and PWA
  public/             Website icons and static assets
  src/                Website UI, data, and utilities
.github/workflows/    GitHub Pages deployment and tagged releases
firebase.json         Shared Firebase CLI configuration
firestore.rules       Firestore security rules
build.gradle.kts      Root Android Gradle build
settings.gradle.kts   Android Gradle project settings
```

## Releases and signing

Tagged GitHub releases include an Android debug APK and a ZIP of the website. The APK is signed with a generated non-production test key so it can be installed without storing release-signing secrets in the repository. It is not Play Store-ready and cannot update an app signed with a different key. Production distribution requires configuring a protected production keystore and credentials.

The release workflow can also be run manually to test the builds and download both artifacts without publishing a GitHub Release. Only a pushed version tag publishes a release.

## Data notice

The figures in these applications are illustrative market benchmarks intended for educational research. Demand indexes and salary ranges vary significantly by employer, role, experience, currency, and reporting source. They should not be treated as official employment statistics or guaranteed compensation.
