import { describe, it, expect, beforeEach } from 'vitest';
import { getSettings, saveSettings, isQuickScanEnabled } from '../services/settingsService';

// Mock localStorage for tests
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock });

describe('getSettings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns default settings when localStorage is empty', () => {
    const settings = getSettings();
    expect(settings).toEqual({ quickScan: false });
  });

  it('returns default settings when localStorage has invalid JSON', () => {
    localStorage.setItem('ecosort_settings', 'not valid json');
    const settings = getSettings();
    expect(settings).toEqual({ quickScan: false });
  });

  it('returns saved settings when localStorage has valid data', () => {
    localStorage.setItem('ecosort_settings', JSON.stringify({ quickScan: true }));
    const settings = getSettings();
    expect(settings).toEqual({ quickScan: true });
  });

  it('merges saved settings with defaults (partial save)', () => {
    localStorage.setItem('ecosort_settings', JSON.stringify({ quickScan: true }));
    const settings = getSettings();
    expect(settings.quickScan).toBe(true);
    // Other fields should be defaults
    expect(settings).toHaveProperty('quickScan');
  });
});

describe('saveSettings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves partial settings to localStorage', () => {
    saveSettings({ quickScan: true });
    const stored = JSON.parse(localStorage.getItem('ecosort_settings')!);
    expect(stored.quickScan).toBe(true);
  });

  it('preserves existing settings when saving partial', () => {
    saveSettings({ quickScan: true });
    saveSettings({ quickScan: false });
    const stored = JSON.parse(localStorage.getItem('ecosort_settings')!);
    expect(stored.quickScan).toBe(false);
  });

  it('does not throw when localStorage throws', () => {
    // Override setItem to throw
    const originalSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    expect(() => saveSettings({ quickScan: true })).not.toThrow();
    localStorage.setItem = originalSetItem;
  });
});

describe('isQuickScanEnabled', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns false when quickScan is not set', () => {
    expect(isQuickScanEnabled()).toBe(false);
  });

  it('returns true when quickScan is enabled', () => {
    saveSettings({ quickScan: true });
    expect(isQuickScanEnabled()).toBe(true);
  });

  it('returns false when quickScan is explicitly disabled', () => {
    saveSettings({ quickScan: false });
    expect(isQuickScanEnabled()).toBe(false);
  });
});
