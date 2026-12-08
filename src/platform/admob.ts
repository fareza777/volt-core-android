import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdPosition,
  BannerAdSize,
  InterstitialAdPluginEvents,
  RewardAdPluginEvents,
} from '@capacitor-community/admob';

/**
 * Policy-Compliant Google AdMob Controller for VOLT CORE (Android Google Play).
 *
 * Replace the Google official test ad unit IDs below with your production
 * AdMob IDs from admob.google.com before publishing to Google Play.
 */
export const ADMOB_IDS = {
  // Official Google Android Test Unit IDs (safe for QA & testing)
  banner: 'ca-app-pub-3940256099942544/6300978111',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
  isTesting: true,
};

export interface AdHooks {
  onStart?: () => void;
  onEnd?: () => void;
}

const INTERSTITIAL_COOLDOWN_MS = 90_000;

class AdMobController {
  private initialized = false;
  private bannerVisible = false;
  private adsRemoved = false;
  private inFlight = false;
  private lastInterstitialAt = 0;
  private interstitialReady = false;
  private rewardedReady = false;

  get isAdsRemoved(): boolean {
    return this.adsRemoved;
  }

  setAdsRemoved(removed: boolean) {
    this.adsRemoved = removed;
    if (removed) void this.hideBanner();
  }

  async init(adsRemoved: boolean): Promise<void> {
    this.adsRemoved = adsRemoved;
    if (this.initialized || !Capacitor.isNativePlatform()) return;
    this.initialized = true;
    try {
      await AdMob.initialize({
        initializeForTesting: ADMOB_IDS.isTesting,
      });
      console.info('[AdMob] Initialized (testing=' + ADMOB_IDS.isTesting + ')');
      void this.preloadInterstitial();
      void this.preloadRewarded();
    } catch (err) {
      this.initialized = false;
      console.warn('[AdMob] Init error:', err);
    }
  }

  /**
   * Shows a policy-compliant banner at TOP_CENTER during menus only,
   * never overlapping gameplay controls or Android's native navigation bar.
   */
  async showMenuBanner(): Promise<void> {
    if (this.adsRemoved || this.bannerVisible) return;
    if (!Capacitor.isNativePlatform()) {
      document.body.classList.add('has-banner');
      this.bannerVisible = true;
      return;
    }
    try {
      if (!this.initialized) await this.init(this.adsRemoved);
      await AdMob.showBanner({
        adId: ADMOB_IDS.banner,
        adSize: BannerAdSize.BANNER,
        position: BannerAdPosition.TOP_CENTER,
        margin: 0,
        isTesting: ADMOB_IDS.isTesting,
      });
      this.bannerVisible = true;
      document.body.classList.add('has-banner');
      console.info('[AdMob] Banner shown');
    } catch (err) {
      this.bannerVisible = false;
      document.body.classList.remove('has-banner');
      console.warn('[AdMob] Banner failed:', err);
    }
  }

  async hideBanner(): Promise<void> {
    if (!this.bannerVisible) return;
    this.bannerVisible = false;
    document.body.classList.remove('has-banner');
    if (!Capacitor.isNativePlatform()) return;
    try {
      await AdMob.hideBanner();
    } catch {
      // Ignore
    }
  }

  private async preloadInterstitial(): Promise<void> {
    if (this.adsRemoved || !Capacitor.isNativePlatform()) return;
    try {
      await AdMob.prepareInterstitial({
        adId: ADMOB_IDS.interstitial,
        isTesting: ADMOB_IDS.isTesting,
      });
      this.interstitialReady = true;
      console.info('[AdMob] Interstitial ready');
    } catch (err) {
      this.interstitialReady = false;
      console.warn('[AdMob] Interstitial prepare failed:', err);
    }
  }

  private async preloadRewarded(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await AdMob.prepareRewardVideoAd({
        adId: ADMOB_IDS.rewarded,
        isTesting: ADMOB_IDS.isTesting,
      });
      this.rewardedReady = true;
      console.info('[AdMob] Rewarded ready');
    } catch (err) {
      this.rewardedReady = false;
      console.warn('[AdMob] Rewarded prepare failed:', err);
    }
  }

  async showInterstitial(hooks: AdHooks = {}): Promise<void> {
    if (this.adsRemoved || this.inFlight) return;
    const now = performance.now();
    if (this.lastInterstitialAt > 0 && now - this.lastInterstitialAt < INTERSTITIAL_COOLDOWN_MS) return;
    if (!Capacitor.isNativePlatform()) return;

    this.inFlight = true;
    this.lastInterstitialAt = now;
    try {
      if (!this.interstitialReady) await this.preloadInterstitial();
      if (!this.interstitialReady) return;
      hooks.onStart?.();
      await new Promise<void>((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const h1 = AdMob.addListener(InterstitialAdPluginEvents.Dismissed, done);
        const h2 = AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, done);
        void AdMob.showInterstitial().catch(done).finally(() => {
          setTimeout(() => {
            void h1.then((l) => l.remove());
            void h2.then((l) => l.remove());
          }, 500);
        });
        setTimeout(done, 15_000);
      });
    } catch {
      // Graceful fallback
    } finally {
      this.interstitialReady = false;
      this.inFlight = false;
      hooks.onEnd?.();
      void this.preloadInterstitial();
    }
  }

  async showRewarded(hooks: AdHooks = {}): Promise<boolean> {
    if (this.inFlight) return false;
    if (!Capacitor.isNativePlatform()) {
      // Browser preview fallback: grant reward cleanly
      return true;
    }

    this.inFlight = true;
    let earned = false;
    try {
      if (!this.rewardedReady) await this.preloadRewarded();
      if (!this.rewardedReady) return false;
      hooks.onStart?.();
      await new Promise<void>((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const hReward = AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
          earned = true;
        });
        const hDismiss = AdMob.addListener(RewardAdPluginEvents.Dismissed, done);
        const hFail = AdMob.addListener(RewardAdPluginEvents.FailedToShow, done);
        void AdMob.showRewardVideoAd().catch(done).finally(() => {
          setTimeout(() => {
            void hReward.then((l) => l.remove());
            void hDismiss.then((l) => l.remove());
            void hFail.then((l) => l.remove());
          }, 500);
        });
        setTimeout(done, 45_000);
      });
    } catch {
      earned = false;
    } finally {
      this.rewardedReady = false;
      this.inFlight = false;
      hooks.onEnd?.();
      void this.preloadRewarded();
    }
    return earned;
  }
}

export const admob = new AdMobController();
