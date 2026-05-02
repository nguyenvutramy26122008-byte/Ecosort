'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

interface CameraViewProps {
  onCapture: (base64: string, imageUri: string) => void;
  onError?: (error: string) => void;
  onClose?: () => void;
  quickScan?: boolean;
}

export default function CameraView({ onCapture, onError, onClose, quickScan = false }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onErrorRef = useRef(onError);
  const [isStreaming, setIsStreaming] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [showPreview, setShowPreview] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [hasCaptured, setHasCaptured] = useState(false);
  const [isSubmittingPreview, setIsSubmittingPreview] = useState(false);
  const [flashMode, setFlashMode] = useState<'off' | 'on'>('off');
  const [flashSupported, setFlashSupported] = useState(false);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const startCamera = useCallback(async () => {
    try {
      setPermissionDenied(false);
      setHasCaptured(false);
      setIsSubmittingPreview(false);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      streamRef.current = stream;

      // Check if torch/flash is supported (torch is not in standard TS types)
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        const capabilities = videoTrack.getCapabilities?.() as Record<string, unknown> | undefined;
        setFlashSupported(!!capabilities?.torch);
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsStreaming(true);
        };
      }
    } catch (err) {
      console.error('Camera error:', err);
      const error = err as DOMException;
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setPermissionDenied(true);
      } else {
        onErrorRef.current?.('Không thể truy cập camera. Vui lòng kiểm tra thiết bị.');
      }
    }
  }, [facingMode]);

  useEffect(() => {
    let cancelled = false;
    let localStream: MediaStream | null = null;

    const startCameraWithCleanup = async () => {
      try {
        setPermissionDenied(false);
        setHasCaptured(false);
        setIsSubmittingPreview(false);
        setFlashSupported(false);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        localStream = stream;
        streamRef.current = stream;

        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
          const capabilities = videoTrack.getCapabilities?.() as Record<string, unknown> | undefined;
          setFlashSupported(!!capabilities?.torch);
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            if (cancelled) return;
            videoRef.current?.play();
            setIsStreaming(true);
          };
        }
      } catch (err) {
        if (cancelled) return;
        console.error('Camera error:', err);
        const error = err as DOMException;
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
          setPermissionDenied(true);
        } else {
          onErrorRef.current?.('KhÃ´ng thá»ƒ truy cáº­p camera. Vui lÃ²ng kiá»ƒm tra thiáº¿t bá»‹.');
        }
      }
    };

    startCameraWithCleanup();
    return () => {
      cancelled = true;
      localStream?.getTracks().forEach((track) => track.stop());
      if (streamRef.current === localStream) {
        streamRef.current = null;
      }
      setIsStreaming(false);
    };
  }, [facingMode]);

  const capturePhoto = () => {
    if (hasCaptured || !videoRef.current || !canvasRef.current) return;

    setHasCaptured(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL('image/jpeg', 0.7);

    if (quickScan) {
      const base64 = imageData.split(',')[1];
      onCapture(base64, imageData);
    } else {
      setPreviewImage(imageData);
      setShowPreview(true);
    }
  };

  const confirmCapture = () => {
    if (isSubmittingPreview || !previewImage) return;

    setIsSubmittingPreview(true);
    if (previewImage) {
      const base64 = previewImage.split(',')[1];
      onCapture(base64, previewImage);
    }
  };

  const cancelCapture = () => {
    setPreviewImage(null);
    setShowPreview(false);
    setHasCaptured(false);
    setIsSubmittingPreview(false);
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  const toggleFlash = async () => {
    if (!streamRef.current) return;
    const videoTrack = streamRef.current.getVideoTracks()[0];
    if (!videoTrack) return;
    const newMode = flashMode === 'off' ? 'on' : 'off';
    try {
      await videoTrack.applyConstraints({ advanced: [{ torch: newMode === 'on' } as unknown as MediaTrackConstraintSet] });
      setFlashMode(newMode);
    } catch {
      // torch not supported on this device/browser - expected, fail silently
    }
  };

  // Permission denied UI
  if (permissionDenied) {
    const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
    return (
      <div className="relative w-full h-full bg-gray-900 flex flex-col items-center justify-center px-6">
        {/* Close button */}
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Dong camera"
            className="absolute top-4 left-4 z-10 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center active:scale-95 transition-transform"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>
        <h2 className="text-white text-lg font-bold mb-2 text-center">Camera bị từ chối quyền</h2>
        <p className="text-gray-400 text-sm text-center mb-6 leading-relaxed">
          {isIOS
            ? 'Vào Cài đặt > Safari > Camera > Cho phép truy cập. Sau đó quay lại và thử lại.'
            : 'Vào Cài đặt > Ứng dụng > Trình duyệt > Quyền > Camera > Cho phép. Sau đó quay lại và thử lại.'
          }
        </p>
        <div className="flex gap-3 w-full max-w-[280px]">
          {onClose && (
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-full bg-white/10 text-white font-semibold active:scale-95 transition-transform"
            >
              Quay lai
            </button>
          )}
          <button
            onClick={startCamera}
            className="flex-1 py-3 rounded-full bg-green-500 text-white font-semibold active:scale-95 transition-transform"
          >
            Thu lai
          </button>
        </div>
      </div>
    );
  }

  // Preview UI
  if (showPreview && previewImage) {
    return (
      <div className="relative w-full h-full bg-black flex flex-col">
        <img src={previewImage} alt="Preview" className="flex-1 object-contain" />
        <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] rounded-t-3xl">
          <p className="text-white text-center mb-4">Ảnh đã chụp</p>
          <div className="flex gap-4">
            <button
              onClick={cancelCapture}
              aria-label="Huy anh da chup"
              className="flex-1 py-3 rounded-full bg-white/20 text-white font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              Hủy
            </button>
            <button
              onClick={confirmCapture}
              disabled={isSubmittingPreview}
              aria-label="Phan tich anh da chup"
              className="flex-1 py-3 rounded-full bg-green-500 text-white font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Phân tích
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Camera UI
  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        playsInline
        muted
        autoPlay
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Top controls: Close + Flash */}
      <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-center">
        {onClose ? (
          <button
            onClick={onClose}
            aria-label="Đóng camera"
            className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        ) : <div />}

        {flashSupported && (
          <button
            onClick={toggleFlash}
            aria-label={flashMode === 'on' ? 'Tắt flash' : 'Bật flash'}
            className={`w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              flashMode === 'on' ? 'bg-yellow-400' : 'bg-black/50'
            }`}
          >
            <svg className={`w-5 h-5 ${flashMode === 'on' ? 'text-black' : 'text-white'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </button>
        )}
      </div>

      {/* Scan overlay - viewfinder */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[75%] aspect-[3/4] max-h-[60vh] relative">
          <div className="absolute inset-0 bg-transparent" style={{ boxShadow: '0 0 0 9999px rgba(0,0,0,0.4)' }} />

          {/* Corner brackets */}
          <div className="absolute inset-0">
            <div className="absolute top-0 left-0 w-12 h-12">
              <div className="absolute top-0 left-0 w-full h-1 bg-white" />
              <div className="absolute top-0 left-0 w-1 h-full bg-white" />
            </div>
            <div className="absolute top-0 right-0 w-12 h-12">
              <div className="absolute top-0 right-0 w-full h-1 bg-white" />
              <div className="absolute top-0 right-0 w-1 h-full bg-white" />
            </div>
            <div className="absolute bottom-0 left-0 w-12 h-12">
              <div className="absolute bottom-0 left-0 w-full h-1 bg-white" />
              <div className="absolute bottom-0 left-0 w-1 h-full bg-white" />
            </div>
            <div className="absolute bottom-0 right-0 w-12 h-12">
              <div className="absolute bottom-0 right-0 w-full h-1 bg-white" />
              <div className="absolute bottom-0 right-0 w-1 h-full bg-white" />
            </div>
          </div>

          {/* Center crosshair */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="w-8 h-0.5 bg-white/60" />
            <div className="w-0.5 h-8 bg-white/60 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>

          {/* Edge guide dots */}
          <div className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-1/2">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400" aria-hidden="true" />
          </div>
          <div className="absolute top-1/2 right-0 transform -translate-y-1/2 translate-x-1/2">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400" aria-hidden="true" />
          </div>
          <div className="absolute left-1/2 top-0 transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400" aria-hidden="true" />
          </div>
          <div className="absolute left-1/2 bottom-0 transform -translate-x-1/2 translate-y-1/2">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="absolute top-8 left-0 right-0 flex justify-center">
        <span className="bg-black/50 text-white text-sm px-4 py-2 rounded-full" role="status" aria-live="polite">
          Đưa vật cần phân loại vào khung
        </span>
      </div>

      {/* Controls */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-center items-center gap-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <button
          onClick={toggleCamera}
          aria-label="Chuyen camera"
          className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        <button
          onClick={capturePhoto}
          disabled={!isStreaming || hasCaptured}
          aria-label="Chup anh"
          className="w-20 h-20 rounded-full bg-white flex items-center justify-center active:scale-95 transition-transform shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="w-16 h-16 rounded-full border-4 border-green-500" />
        </button>

        <label
          className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Tai anh tu thu vien"
          tabIndex={0}
          role="button"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              (e.currentTarget.querySelector('input') as HTMLInputElement)?.click();
            }
          }}
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                if (!file.type.startsWith('image/')) {
                  onErrorRef.current?.('Chá»‰ cháº¥p nháº­n file áº£nh (JPG, PNG, WebP)');
                  e.target.value = '';
                  return;
                }

                if (file.size > 10 * 1024 * 1024) {
                  onErrorRef.current?.('áº¢nh khÃ´ng Ä‘Æ°á»£c vÆ°á»£t quÃ¡ 10MB');
                  e.target.value = '';
                  return;
                }

                const reader = new FileReader();
                reader.onload = (event) => {
                  const dataUrl = event.target?.result as string;
                  setPreviewImage(dataUrl);
                  setShowPreview(true);
                };
                reader.readAsDataURL(file);
              }
            }}
          />
        </label>
      </div>
    </div>
  );
}
