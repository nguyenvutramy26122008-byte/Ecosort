import { useCallback } from 'react';
import { geminiService, WasteAnalysisResult } from '../services/geminiService';
import { useScanStore } from '../store/scanStore';
import { addScanItem } from '../services/scanHistoryService';

interface UseGeminiScanReturn {
  isScanning: boolean;
  error: string | null;
  result: WasteAnalysisResult | null;
  imageUri: string | null;
  analyzeWaste: (base64: string, imageUri: string, uploadPromise?: Promise<string | null> | null) => Promise<WasteAnalysisResult | null>;
  retry: () => Promise<WasteAnalysisResult | null>;
  reset: () => void;
}

export const useGeminiScan = (): UseGeminiScanReturn => {
  // Use Zustand store as single source of truth
  const isScanning = useScanStore((s) => s.isScanning);
  const error = useScanStore((s) => s.error);
  const result = useScanStore((s) => s.lastResult);
  const imageUri = useScanStore((s) => s.lastImageUri);

  const analyzeWaste = useCallback(async (
    base64: string,
    uri: string,
    uploadPromise?: Promise<string | null> | null
  ): Promise<WasteAnalysisResult | null> => {
    const store = useScanStore.getState();
    if (store.isScanning) {
      return null;
    }
    store.setIsScanning(true);
    store.setError(null);
    store.setLastResult(null);
    store.setLastImageUri(uri);
    store.setLastImageBase64(base64);

    try {
      const analysisResult = await geminiService.analyzeWaste(base64);
      useScanStore.getState().setLastResult(analysisResult);
      useScanStore.getState().setIsScanning(false);

      // Add to scan history if waste was detected
      if (analysisResult.detected) {
        try {
          const savedItem = await addScanItem(analysisResult, uri, uploadPromise);
          if (savedItem) {
            useScanStore.getState().addToHistory(savedItem);
          }
        } catch (historyError) {
          // Don't fail the scan if history save fails
          console.error('Failed to save to history:', historyError);
        }
      }

      return analysisResult;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      useScanStore.getState().setError(errorMessage);
      useScanStore.getState().setIsScanning(false);
      return null;
    }
  }, []);

  const retry = useCallback(async (): Promise<WasteAnalysisResult | null> => {
    const store = useScanStore.getState();
    const currentBase64 = store.lastImageBase64;
    const currentUri = store.lastImageUri;
    if (currentBase64 && currentUri) {
      return analyzeWaste(currentBase64, currentUri);
    }
    return null;
  }, [analyzeWaste]);

  const reset = useCallback(() => {
    useScanStore.getState().reset();
  }, []);

  return {
    isScanning,
    error,
    result,
    imageUri,
    analyzeWaste,
    retry,
    reset,
  };
};
