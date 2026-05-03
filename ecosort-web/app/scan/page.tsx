'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import TopBar from '@/components/layout/TopBar';
import ScanLanding from '@/components/scan/ScanLanding';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { useGeminiScan } from '@/hooks/useGeminiScan';
import { useScanStore } from '@/store/scanStore';
import { loadScanHistory } from '@/services/scanHistoryService';
import { uploadScanImage } from '@/services/scanHistoryService';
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
  const { user, isLoading: isAuthLoading } = useAuth();
  const { isScanning, analyzeWaste, error } = useGeminiScan();
  const cameraActive = useScanStore((s) => s.cameraActive);
  const setCameraActive = useScanStore((s) => s.setCameraActive);
  const setError = useScanStore((s) => s.setError);
  const setScanHistory = useScanStore((s) => s.setScanHistory);
  const quickScan = useScanStore((s) => s.quickScan);
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [checked, setChecked] = useState(false);
  const uploadPromiseRef = useRef<Promise<string | null> | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;

    let cancelled = false;

    const initializePage = async () => {
      const history = await loadScanHistory();
      if (cancelled) return;

      setScanHistory(history);

      if (shouldShowOnboarding() && history.length === 0) {
        router.replace('/onboarding');
        return;
      }

      setChecked(true);
    };

    initializePage();

    return () => {
      cancelled = true;
      const store = useScanStore.getState();
      store.clearBase64();
      store.setCameraActive(false);
    };
  }, [isAuthLoading, router, setScanHistory, user?.uid]);

  if (!checked || isAuthLoading) {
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
    // Close camera immediately so user sees loading spinner
    setCameraActive(false);

    // Start uploading image to Firebase Storage in parallel with AI analysis
    uploadPromiseRef.current = uploadScanImage(base64, imageUri);

    const result = await analyzeWaste(base64, imageUri, uploadPromiseRef.current);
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
    if (!file.type.startsWith('image/')) {
      setError('Chá»‰ cháº¥p nháº­n file áº£nh (JPG, PNG, WebP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('áº¢nh khÃ´ng Ä‘Æ°á»£c vÆ°á»£t quÃ¡ 10MB');
      return;
    }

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
