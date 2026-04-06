'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

interface CameraViewProps {
  onCapture: (base64: string, imageUri: string) => void;
  onError?: (error: string) => void;
}

export default function CameraView({ onCapture, onError }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onErrorRef = useRef(onError);
  const [isStreaming, setIsStreaming] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [showPreview, setShowPreview] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Keep onError ref updated without triggering camera restart
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const startCamera = useCallback(async () => {
    try {
      // Stop existing stream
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
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsStreaming(true);
        };
      }
    } catch (err) {
      console.error('Camera error:', err);
      onErrorRef.current?.('Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập.');
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    // Compress to quality 0.7
    const imageData = canvas.toDataURL('image/jpeg', 0.7);
    setPreviewImage(imageData);
    setShowPreview(true);
  };

  const confirmCapture = () => {
    if (previewImage) {
      // Extract base64 part from data URL
      const base64 = previewImage.split(',')[1];
      onCapture(base64, previewImage);
    }
  };

  const cancelCapture = () => {
    setPreviewImage(null);
    setShowPreview(false);
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  if (showPreview && previewImage) {
    return (
      <div className="relative w-full h-full bg-black flex flex-col">
        <img src={previewImage} alt="Preview" className="flex-1 object-contain" />
        <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-6 rounded-t-3xl">
          <p className="text-white text-center mb-4">Ảnh đã chụp</p>
          <div className="flex gap-4">
            <button
              onClick={cancelCapture}
              aria-label="Hủy ảnh đã chụp"
              className="flex-1 py-3 rounded-full bg-white/20 text-white font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              Hủy
            </button>
            <button
              onClick={confirmCapture}
              aria-label="Phân tích ảnh đã chụp"
              className="flex-1 py-3 rounded-full bg-green-500 text-white font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              Phân tích
            </button>
          </div>
        </div>
      </div>
    );
  }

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

      {/* Scan overlay - Real camera viewfinder style */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[75%] aspect-[3/4] relative">
          {/* Clear viewfinder area with surrounding dark overlay */}
          <div className="absolute inset-0 bg-transparent" style={{ boxShadow: '0 0 0 9999px rgba(0,0,0,0.4)' }} />

          {/* Viewfinder frame - camera style corners */}
          <div className="absolute inset-0">
            {/* Top-left corner */}
            <div className="absolute top-0 left-0 w-12 h-12">
              <div className="absolute top-0 left-0 w-full h-1 bg-white" />
              <div className="absolute top-0 left-0 w-1 h-full bg-white" />
            </div>
            {/* Top-right corner */}
            <div className="absolute top-0 right-0 w-12 h-12">
              <div className="absolute top-0 right-0 w-full h-1 bg-white" />
              <div className="absolute top-0 right-0 w-1 h-full bg-white" />
            </div>
            {/* Bottom-left corner */}
            <div className="absolute bottom-0 left-0 w-12 h-12">
              <div className="absolute bottom-0 left-0 w-full h-1 bg-white" />
              <div className="absolute bottom-0 left-0 w-1 h-full bg-white" />
            </div>
            {/* Bottom-right corner */}
            <div className="absolute bottom-0 right-0 w-12 h-12">
              <div className="absolute bottom-0 right-0 w-full h-1 bg-white" />
              <div className="absolute bottom-0 right-0 w-1 h-full bg-white" />
            </div>
          </div>

          {/* Center alignment crosshair */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-8 h-0.5 bg-white/60" />
            <div className="w-0.5 h-8 bg-white/60 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>

          {/* Object alignment guides - small dots at center edges */}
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
      <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-8">
        <button
          onClick={toggleCamera}
          aria-label="Chuyển camera"
          className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        <button
          onClick={capturePhoto}
          disabled={!isStreaming}
          aria-label="Chụp ảnh"
          className="w-20 h-20 rounded-full bg-white flex items-center justify-center active:scale-95 transition-transform shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="w-16 h-16 rounded-full border-4 border-green-500" />
        </button>

        <label
          className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Tải ảnh từ thư viện"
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
