import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

/**
 * Reliable dual-layer save system for Android Google Play:
 * Mirrors synchronous localStorage with native Capacitor Preferences
 * so saves survive WebView cache clears.
 */
class ReliableStorage {
  private cache = new Map<string, string>();
  private synced = false;

  async init(keys: string[]): Promise<void> {
    if (this.synced) return;
    this.synced = true;
    for (const k of keys) {
      let val: string | null = null;
      if (Capacitor.isNativePlatform()) {
        try {
          const res = await Preferences.get({ key: k });
          if (res.value !== null && res.value !== undefined) val = res.value;
        } catch {
          // Fall back to localStorage
        }
      }
      if (val === null) {
        try {
          val = localStorage.getItem(k);
        } catch {
          val = null;
        }
      }
      if (val !== null) {
        this.cache.set(k, val);
        try {
          localStorage.setItem(k, val);
        } catch {
          // Ignore quota
        }
      }
    }
  }

  getItem(key: string): string | null {
    if (this.cache.has(key)) return this.cache.get(key)!;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  setItem(key: string, value: string): void {
    this.cache.set(key, value);
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore quota
    }
    if (Capacitor.isNativePlatform()) {
      void Preferences.set({ key, value }).catch(() => {});
    }
  }
}

export const storage = new ReliableStorage();
