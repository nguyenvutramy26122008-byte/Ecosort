import { useState, useCallback } from 'react';
import { geminiService, WasteAnalysisResult } from '../services/geminiService';
import { useScanStore } from '../store/scanStore';

interface UseGeminiScanReturn {
  isScanning: boolean;
  error: string | null;
  result: WasteAnalysisResult | null;
  imageUri: string | null;
  analyzeWaste: (base64: string, imageUri: string) => Promise<WasteAnalysisResult | null>;
  retry: () => Promise<WasteAnalysisResult | null>;
  reset: () => void;
}

export const useGeminiScan = (): UseGeminiScanReturn => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WasteAnalysisResult | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);

  const store = useScanStore();

  const analyzeWaste = useCallback(async (base64: string, uri: string): Promise<WasteAnalysisResult | null> => {
    setIsScanning(true);
    setError(null);
    setResult(null);
    setImageUri(uri);
    store.setLastImageUri(uri);
    store.setLastImageBase64(base64);
    store.setIsScanning(true);
    store.setError(null);

    try {
      const analysisResult = await geminiService.analyzeWaste(base64);
      setResult(analysisResult);
      store.setLastResult(analysisResult);
      store.setIsScanning(false);
      return analysisResult;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định';
      setError(errorMessage);
      store.setError(errorMessage);
      store.setIsScanning(false);
      return null;
    } finally {
      setIsScanning(false);
    }
  }, [store]);

  const retry = useCallback(async (): Promise<WasteAnalysisResult | null> => {
    const currentBase64 = store.lastImageBase64;
    const currentUri = store.lastImageUri;
    if (currentBase64 && currentUri) {
      return analyzeWaste(currentBase64, currentUri);
    }
    return null;
  }, [store.lastImageBase64, store.lastImageUri, analyzeWaste]);

  const reset = useCallback(() => {
    setIsScanning(false);
    setError(null);
    setResult(null);
    setImageUri(null);
    store.reset();
  }, [store]);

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
