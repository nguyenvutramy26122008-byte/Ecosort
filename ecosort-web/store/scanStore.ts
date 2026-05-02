import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WasteAnalysisResult } from '../services/geminiService';
import { ScanHistoryItem } from '../services/scanHistoryService';

interface ScanState {
  lastImageUri: string | null;
  lastImageBase64: string | null;
  lastResult: WasteAnalysisResult | null;
  isScanning: boolean;
  error: string | null;
  cameraActive: boolean;
  scanHistory: ScanHistoryItem[];
  revisitItem: ScanHistoryItem | null;
  quickScan: boolean;

  setLastImageUri: (uri: string | null) => void;
  setLastImageBase64: (base64: string | null) => void;
  setLastResult: (result: WasteAnalysisResult | null) => void;
  setIsScanning: (scanning: boolean) => void;
  setError: (error: string | null) => void;
  setCameraActive: (active: boolean) => void;
  clearBase64: () => void;
  reset: () => void;
  setScanHistory: (history: ScanHistoryItem[]) => void;
  addToHistory: (item: ScanHistoryItem) => void;
  setRevisitItem: (item: ScanHistoryItem | null) => void;
  setQuickScan: (enabled: boolean) => void;
}

const SETTINGS_KEY = 'ecosort_settings';

export const useScanStore = create<ScanState>()(
  persist(
    (set) => ({
      lastImageUri: null,
      lastImageBase64: null,
      lastResult: null,
      isScanning: false,
      error: null,
      cameraActive: false,
      scanHistory: [],
      revisitItem: null,
      quickScan: false,

      setLastImageUri: (uri) => set({ lastImageUri: uri }),
      setLastImageBase64: (base64) => set({ lastImageBase64: base64 }),
      setLastResult: (result) => set({ lastResult: result }),
      setIsScanning: (scanning) => set({ isScanning: scanning }),
      setError: (error) => set({ error }),
      setCameraActive: (active) => set({ cameraActive: active }),
      clearBase64: () => set({ lastImageBase64: null }),
      // Note: scanHistory is intentionally NOT cleared in reset() — it persists across scans.
      // Use clearScanHistory() from scanHistoryService to remove all history.
      reset: () =>
        set({
          lastImageUri: null,
          lastImageBase64: null,
          lastResult: null,
          isScanning: false,
          error: null,
          cameraActive: false,
          revisitItem: null,
        }),
      setScanHistory: (history) => set({ scanHistory: history }),
      addToHistory: (item) =>
        set((state) => {
          const newHistory = [item, ...state.scanHistory];
          return { scanHistory: newHistory.slice(0, 200) };
        }),
      setRevisitItem: (item) => set({ revisitItem: item }),
      setQuickScan: (enabled) => set({ quickScan: enabled }),
    }),
    {
      name: SETTINGS_KEY,
      partialize: (state) => ({ quickScan: state.quickScan }),
      storage: {
        getItem: (name) => {
          if (typeof window === 'undefined') return null;
          const raw = localStorage.getItem(name);
          if (!raw) return null;

          try {
            const parsed = JSON.parse(raw) as
              | { state: { quickScan?: boolean }; version?: number }
              | { quickScan?: boolean };

            if ('state' in parsed) {
              return {
                state: { quickScan: !!parsed.state?.quickScan },
                version: parsed.version ?? 0,
              };
            }

            return {
              state: { quickScan: !!parsed.quickScan },
              version: 0,
            };
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          if (typeof window === 'undefined') return;
          localStorage.setItem(
            name,
            JSON.stringify({ quickScan: !!value.state.quickScan })
          );
        },
        removeItem: (name) => {
          if (typeof window === 'undefined') return;
          localStorage.removeItem(name);
        },
      },
    }
  )
);
