import { create } from 'zustand';
import { WasteAnalysisResult } from '../services/geminiService';

interface ScanState {
  lastImageUri: string | null;
  lastImageBase64: string | null;
  lastResult: WasteAnalysisResult | null;
  isScanning: boolean;
  error: string | null;
  cameraActive: boolean;

  setLastImageUri: (uri: string | null) => void;
  setLastImageBase64: (base64: string | null) => void;
  setLastResult: (result: WasteAnalysisResult | null) => void;
  setIsScanning: (scanning: boolean) => void;
  setError: (error: string | null) => void;
  setCameraActive: (active: boolean) => void;
  clearBase64: () => void;
  reset: () => void;
}

export const useScanStore = create<ScanState>((set) => ({
  lastImageUri: null,
  lastImageBase64: null,
  lastResult: null,
  isScanning: false,
  error: null,
  cameraActive: false,

  setLastImageUri: (uri) => set({ lastImageUri: uri }),
  setLastImageBase64: (base64) => set({ lastImageBase64: base64 }),
  setLastResult: (result) => set({ lastResult: result }),
  setIsScanning: (scanning) => set({ isScanning: scanning }),
  setError: (error) => set({ error }),
  setCameraActive: (active) => set({ cameraActive: active }),
  clearBase64: () => set({ lastImageBase64: null }),
  reset: () =>
    set({
      lastImageUri: null,
      lastImageBase64: null,
      lastResult: null,
      isScanning: false,
      error: null,
      cameraActive: false,
    }),
}));
