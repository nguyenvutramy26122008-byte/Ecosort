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
    <div className="flex-1 flex items-center justify-center bg-black">
      <div className="text-white">Đang tải camera...</div>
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
          <div className="absolute bottom-24 left-4 right-4 bg-red-100 border border-red-300 text-red-700 p-4 rounded-xl">
            <p className="text-sm text-center mb-2">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-2 bg-red-500 text-white rounded-lg font-semibold"
            >
              Thử lại
            </button>
          </div>
        )}
      </div>
    </>
  );
}
