'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import TopBar from '@/components/layout/TopBar';
import ScanLanding from '@/components/scan/ScanLanding';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useGeminiScan } from '@/hooks/useGeminiScan';
import { useScanStore } from '@/store/scanStore';
import { getScanHistory } from '@/services/scanHistoryService';
import { shouldShowOnboarding } from '@/components/onboarding/OnboardingScreen';

const CameraView = dynamic(() => import('@/components/scan/CameraView'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-black" role="status" aria-live="polite">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-white text-sm">Đang khởi động camera...</p>
      </div>
    </div>
  ),
});

interface PendingImage {
  base64: string;
  dataUrl: string;
}

export default function ScanPage() {
  const router = useRouter();
  const { isScanning, analyzeWaste, error } = useGeminiScan();
  const cameraActive = useScanStore((s) => s.cameraActive);
  const setCameraActive = useScanStore((s) => s.setCameraActive);
  const quickScan = useScanStore((s) => s.quickScan);
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // Load scan history from localStorage on mount
    const history = getScanHistory();
    useScanStore.getState().setScanHistory(history);

    // Check if onboarding should be shown (only for new users without scan history)
    if (shouldShowOnboarding()) {
      router.replace('/onboarding');
      return;
    }
    setChecked(true);

    return () => {
      const store = useScanStore.getState();
      store.clearBase64();
      store.setCameraActive(false);
    };
  }, [router]);

  if (!checked) {
    return (
      <div className="flex-1 flex items-center justify-center bg-green-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Đang tải...</p>
        </div>
      </div>
    );
  }

  const handleCapture = async (base64: string, imageUri: string) => {
    const result = await analyzeWaste(base64, imageUri);
    if (result) {
      router.push('/scan/result');
    }
  };

  const handleStartCamera = () => {
    setCameraActive(true);
  };

  const handleCloseCamera = () => {
    setCameraActive(false);
  };

  const handleUploadFromGallery = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const base64 = dataUrl.split(',')[1];
      if (quickScan) {
        setPendingImage(null);
        handleCapture(base64, dataUrl);
      } else {
        setPendingImage({ base64, dataUrl });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmUpload = async () => {
    if (!pendingImage) return;
    setPendingImage(null);
    await handleCapture(pendingImage.base64, pendingImage.dataUrl);
  };

  const handleCancelUpload = () => {
    setPendingImage(null);
  };

  // Loading state during AI analysis
  if (isScanning) {
    return (
      <>
        <TopBar title="Scan" />
        <LoadingSpinner />
      </>
    );
  }

  // Camera view (full-screen fixed overlay, bypasses layout scroll container)
  if (cameraActive) {
    return (
      <div className="fixed inset-0 z-[100] bg-black">
        <CameraView
          onCapture={handleCapture}
          onClose={handleCloseCamera}
          quickScan={quickScan}
        />
      </div>
    );
  }

  // Gallery image preview (full-screen overlay)
  if (pendingImage) {
    return (
      <div className="fixed inset-0 z-[100] bg-black flex flex-col">
        <img src={pendingImage.dataUrl} alt="Preview" className="flex-1 object-contain" />
        <div className="bg-black/70 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] rounded-t-3xl">
          <p className="text-white text-center mb-4">Xác nhận ảnh</p>
          <div className="flex gap-4">
            <button
              onClick={handleCancelUpload}
              className="flex-1 py-3 rounded-full bg-white/20 text-white font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              Hủy
            </button>
            <button
              onClick={handleConfirmUpload}
              className="flex-1 py-3 rounded-full bg-green-500 text-white font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              Phân tích
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Landing view (default)
  return (
    <>
      <TopBar title="Scan" />
      <ScanLanding
        onStartCamera={handleStartCamera}
        onUploadFromGallery={handleUploadFromGallery}
      />
      {error && (
        <div
          className="absolute bottom-24 left-4 right-4 bg-red-50 border-2 border-red-400 p-4 rounded-xl shadow-lg"
          role="alert"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden="true">&#9888;&#65039;</span>
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        </div>
      )}
    </>
  );
}
