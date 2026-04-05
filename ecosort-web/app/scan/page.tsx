'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import TopBar from '@/components/layout/TopBar';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useGeminiScan } from '@/hooks/useGeminiScan';

// Dynamic import for CameraView (client-only component)
const CameraView = dynamic(() => import('@/components/scan/CameraView'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-black" role="status" aria-live="polite">
      <p className="text-base text-white">Đang tải camera...</p>
    </div>
  ),
});

export default function ScanPage() {
  const router = useRouter();
  const { isScanning, analyzeWaste, error } = useGeminiScan();

  const handleCapture = async (base64: string, imageUri: string) => {
    const result = await analyzeWaste(base64, imageUri);
    if (result) {
      router.push('/scan/result');
    }
  };

  const handleError = (errorMsg: string) => {
    console.error('Camera error:', errorMsg);
  };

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
        {error && (
          <div
            className="absolute bottom-24 left-4 right-4 bg-red-50 border-2 border-red-400 p-4 rounded-xl shadow-lg"
            role="alert"
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl" aria-hidden="true">⚠️</span>
              <p className="text-base text-red-700 font-medium">{error}</p>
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
