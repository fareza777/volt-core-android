import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { ThemeMode } from './profile';

export const PLAYSTORE_PACKAGE = 'com.f7developer.voltcore';
export const PLAYSTORE_URL = `https://play.google.com/store/apps/details?id=${PLAYSTORE_PACKAGE}`;

export async function applySystemTheme(theme: ThemeMode) {
  document.body.classList.remove('theme-light', 'theme-dark', 'theme-cyber');
  document.body.classList.add(`theme-${theme}`);
  const meta = document.querySelector('meta[name="theme-color"]');
  const hex = theme === 'light' ? '#f4f8fb' : theme === 'dark' ? '#0b1117' : '#040c10';
  meta?.setAttribute('content', hex);
  if (Capacitor.isNativePlatform()) {
    try {
      await StatusBar.setStyle({ style: theme === 'light' ? Style.Light : Style.Dark });
      await StatusBar.setBackgroundColor({ color: hex });
    } catch {
      // Ignore on unsupported devices
    }
  }
}

export async function shareGame(bestScore: number, bestFloor: number): Promise<string> {
  const text = bestScore > 0
    ? `I reached Sector B${Math.max(1, bestFloor)} with ${bestScore.toLocaleString()} PTS in VOLT CORE! Can you beat my score?`
    : 'Play VOLT CORE — a fast-paced 3D cyberpunk bullet-hell roguelite by F7 Developer!';
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({
        title: 'VOLT CORE — F7 Developer',
        text,
        url: PLAYSTORE_URL,
        dialogTitle: 'Share VOLT CORE',
      });
      return 'Shared!';
    }
    if (navigator.share) {
      await navigator.share({ title: 'VOLT CORE', text, url: PLAYSTORE_URL });
      return 'Shared!';
    }
    await navigator.clipboard?.writeText(`${text} ${PLAYSTORE_URL}`);
    return 'Link copied to clipboard!';
  } catch {
    return '';
  }
}

export function rateGame(): void {
  const url = Capacitor.isNativePlatform() ? `market://details?id=${PLAYSTORE_PACKAGE}` : PLAYSTORE_URL;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function bindAndroidLifecycle(onBack: () => void, onPauseApp: () => void, onResumeApp: () => void): void {
  if (!Capacitor.isNativePlatform()) return;
  void App.addListener('backButton', () => onBack());
  void App.addListener('appStateChange', ({ isActive }) => {
    if (isActive) onResumeApp();
    else onPauseApp();
  });
}
