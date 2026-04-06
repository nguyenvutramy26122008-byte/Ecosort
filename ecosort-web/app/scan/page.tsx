'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import TopBar from '@/components/layout/TopBar';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useGeminiScan } from '@/hooks/useGeminiScan';
import { useScanStore } from '@/store/scanStore';

// Dynamic import for CameraView (client-only component)
const CameraView = dynamic(() => import('@/components/scan/CameraView'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-black" role="status" aria-live="polite">
      <p className="text-base text-white">Loading camera...</p>
    </div>
  ),
});

export default function ScanPage() {
  const router = useRouter();
  const { isScanning, analyzeWaste, error } = useGeminiScan();
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Clean up base64 data when leaving the scan page to free memory
  useEffect(() => {
    return () => {
      useScanStore.getState().clearBase64();
    };
  }, []);

  const handleCapture = async (base64: string, imageUri: string) => {
    setCameraError(null);
    const result = await analyzeWaste(base64, imageUri);
    if (result) {
      router.push('/scan/result');
    }
  };

  const handleError = (errorMsg: string) => {
    setCameraError(errorMsg);
  };

  const displayError = cameraError || error;

  if (isScanning) {
    return (
      <>
        <TopBar title="Scan" />
        <LoadingSpinner />
      </>
    );
  }

  return (
    <>
      <TopBar title="Scan" />
      <div className="flex-1 flex flex-col relative">
        <CameraView onCapture={handleCapture} onError={handleError} />
        {displayError && (
          <div
            className="absolute bottom-24 left-4 right-4 bg-red-50 border-2 border-red-400 p-4 rounded-xl shadow-lg"
            role="alert"
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl" aria-hidden="true">⚠️</span>
              <p className="text-base text-red-700 font-medium">{displayError}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="w-full min-h-[48px] bg-red-500 text-white rounded-xl font-semibold text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              Thử lại
            </button>
          </div>
        )}
      </div>
    </>
  );
}
