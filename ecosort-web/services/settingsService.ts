const SETTINGS_KEY = 'ecosort_settings';

interface AppSettings {
  quickScan: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  quickScan: false,
};

export function getSettings(): AppSettings {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Partial<AppSettings>): void {
  try {
    const current = getSettings();
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ ...current, ...settings })
    );
  } catch {
    console.error('Failed to save settings');
  }
}

export function isQuickScanEnabled(): boolean {
  return getSettings().quickScan;
}