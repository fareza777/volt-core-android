import { Capacitor, registerPlugin } from '@capacitor/core';

/**
 * Google Play Billing IAP Bridge for VOLT CORE (F7 Developer Standard).
 * Product: Remove Ads — USD 4.99 (non-consumable) with Restore Purchase.
 */
export const IAP_PRODUCT_REMOVE_ADS = 'com.f7developer.voltcore.remove_ads';
export const IAP_PRICE_LABEL = 'USD 4.99';

interface F7BillingPlugin {
  purchaseRemoveAds(options: { productId: string }): Promise<{ purchased: boolean; message?: string }>;
  restorePurchases(options: { productId: string }): Promise<{ restored: boolean; message?: string }>;
}

const NativeBilling = registerPlugin<F7BillingPlugin>('F7Billing');

export interface IapResult {
  ok: boolean;
  message: string;
}

class IapService {
  async purchaseRemoveAds(): Promise<IapResult> {
    if (!Capacitor.isNativePlatform()) {
      // Browser/desktop QA simulation
      return { ok: true, message: 'Remove Ads activated (Preview Mode).' };
    }
    try {
      const res = await NativeBilling.purchaseRemoveAds({ productId: IAP_PRODUCT_REMOVE_ADS });
      if (res.purchased) return { ok: true, message: 'Thank you! All banner & interstitial ads are now permanently removed.' };
      return { ok: false, message: res.message || 'Purchase was cancelled.' };
    } catch (err) {
      return { ok: false, message: String((err as Error)?.message ?? 'Google Play Billing is unavailable on this device.') };
    }
  }

  async restorePurchases(): Promise<IapResult> {
    if (!Capacitor.isNativePlatform()) {
      return { ok: false, message: 'No previous Google Play purchases found in browser preview.' };
    }
    try {
      const res = await NativeBilling.restorePurchases({ productId: IAP_PRODUCT_REMOVE_ADS });
      if (res.restored) return { ok: true, message: 'Remove Ads purchase restored successfully!' };
      return { ok: false, message: res.message || 'No active Remove Ads purchase found on this Google Play account.' };
    } catch (err) {
      return { ok: false, message: String((err as Error)?.message ?? 'Could not reach Google Play Store.') };
    }
  }
}

export const iap = new IapService();
