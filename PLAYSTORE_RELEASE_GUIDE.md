# Google Play Store Release Guide — VOLT CORE (F7 Developer)

## 1. Ready-to-Use Android Build Artifacts

After running Gradle build inside `android/`:
- **Debug / QA APK**: `android/app/build/outputs/apk/debug/app-debug.apk`
- **Release APK**: `android/app/build/outputs/apk/release/app-release-unsigned.apk` (or signed once keystore is added)
- **Google Play App Bundle (AAB)**: `android/app/build/outputs/bundle/release/app-release.aab`
- **Play Store Graphics (`playstore-assets/`)**:
  - **App Icon (`512 × 512`)**: `playstore-assets/icon-512x512.png`
  - **Feature Graphic (`1024 × 500`)**: `playstore-assets/feature-graphic-1024x500.png`

## 2. Production IDs to Swap Before Publishing

1. **AdMob App ID**: In `android/app/src/main/AndroidManifest.xml`, replace the Google Test App ID `ca-app-pub-3940256099942544~3347511713` with your production AdMob App ID.
2. **AdMob Unit IDs**: In `src/platform/admob.ts`, replace `ADMOB_IDS.banner`, `interstitial`, `rewarded` with your production Ad Unit IDs and set `isTesting: false`.
3. **Google Play Billing Product**: Create a non-consumable in-app product in Google Play Console:
   - **Product ID**: `com.f7developer.voltcore.remove_ads`
   - **Price**: `USD 4.99`
   - **Title**: `Remove Ads — Ad-Free Pro`
4. **Signing Key**: Add your `release.keystore` in `android/app/build.gradle` `signingConfigs.release` (or opt into Play App Signing in Google Play Console).

## 3. Google Play Store Listing Copy

- **App Name**: `VOLT CORE`
- **Package ID**: `com.f7developer.voltcore`
- **Short Description**: `3D cyberpunk bullet-hell roguelite! Orbit drones, Volt Counter slow-mo & Armory upgrades.`
- **Category**: Games → Action
