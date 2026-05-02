import { useScanStore } from '../store/scanStore';

const SETTINGS_KEY = 'ecosort_settings';

interface AppSettings {
  quickScan: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  quickScan: false,
};

export function getSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Partial<AppSettings>): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getSettings();
    const nextSettings = { ...current, ...settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(nextSettings));
    useScanStore.getState().setQuickScan(nextSettings.quickScan);
  } catch {
    console.error('Failed to save settings');
  }
}

export function isQuickScanEnabled(): boolean {
  return getSettings().quickScan;
}
