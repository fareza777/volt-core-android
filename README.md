# VOLT CORE — Android (Google Play Edition)

**VOLT CORE** for Android by **F7 Developer** — built with Three.js (WebGL2), TypeScript, Vite, and Capacitor 7 following **Standar F7 Developer** completely.

## Features (Standar F7 Developer)

- **Dual Splash Screen**: Sequential launch ident — **VOLT CORE** game logo followed by the official **F7 Developer** animated brand video (`#07060C` handoff, tap-to-skip, silent variant).
- **Light Mode Default + Theme Settings**: Crisp **Light Mode** as default with instant switching between **Light**, **Dark**, and **Cyber Neon**, synced to Android StatusBar & Navigation SafeArea.
- **Typography & UX**: Clean Chakra Petch + Share Tech Mono typography, justified narrative copy on Onboarding, About, and How to Play, minimal scrolling, and responsive touch twin-stick controls.
- **Core Features**: First-launch 3-step **Onboarding**, premium Android adaptive app icon, **Settings**, **About**, **Rate**, **Share**, **10 Operative Badges (Achievements)**, and **Daily Supply Drop (Daily Rewards)**.
- **AdMob Monetization (Policy-Compliant)**:
  - **Adaptive Top Banner** on menu screens only (auto-hidden during gameplay; zero overlap with Android native bottom navigation buttons).
  - **Interstitial Ads** on natural transitions with 90s cooldown & audio auto-mute.
  - **Rewarded Ads** for Second Chance Revive, 2× Run Shards, +150 Armory Supply, and 2× Offline Reactor Harvest.
- **In-App Purchase (Google Play Billing)**: **Remove Ads — USD 4.99** (`com.f7developer.voltcore.remove_ads`) with **Restore Purchase** via native `F7BillingPlugin` (Google Play BillingClient v7).
- **Data, Offline Progression & Performance**: Dual-layer native `Preferences` + `localStorage` save system, **Offline Reactor Collector** (passive Core Shards up to 12 hours away), balanced Armory economy, and dynamic resolution scaling for 60 FPS Android performance.

## Build Commands

```bash
npm install
npm run build
npx cap sync android
cd android
./gradlew assembleDebug       # Debug APK
./gradlew assembleRelease     # Release APK
./gradlew bundleRelease       # Google Play AAB
```

See [`PLAYSTORE_RELEASE_GUIDE.md`](./PLAYSTORE_RELEASE_GUIDE.md) for replacing test AdMob IDs, signing keystore configuration, and Play Console store copy.
