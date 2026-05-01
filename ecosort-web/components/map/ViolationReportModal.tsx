'use client';

import { useState, useRef } from 'react';
import { createViolation, VIOLATION_TYPES } from '@/services/violationService';
import { addPoints, POINTS } from '@/services/pointsService';
import { showPointsToast } from '@/components/ui/PointsToast';
import { useAuth } from '@/hooks/useAuth';

interface ViolationReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  lat: number;
  lng: number;
  onCreated?: () => void;
}

export default function ViolationReportModal({ isOpen, onClose, lat, lng, onCreated }: ViolationReportModalProps) {
  const { user, loginWithGoogle } = useAuth();
  const [step, setStep] = useState<'photo' | 'details' | 'submitting' | 'done'>('photo');
  const [imageBase64, setImageBase64] = useState<string>('');
  const [violationType, setViolationType] = useState<string>(VIOLATION_TYPES[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_W = 800;
        const MAX_H = 600;
        let w = img.width;
        let h = img.height;
        if (w > MAX_W) { h = h * MAX_W / w; w = MAX_W; }
        if (h > MAX_H) { w = w * MAX_H / h; h = MAX_H; }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, w, h);
        const resized = canvas.toDataURL('image/jpeg', 0.6);
        setImageBase64(resized);
        setStep('details');
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!user) {
      setError('Vui lòng đăng nhập để báo cáo vi phạm');
      return;
    }
    if (!imageBase64) {
      setError('Vui lòng chụp ảnh vi phạm');
      return;
    }

    setStep('submitting');
    setError('');

    try {
      await createViolation({
        userId: user.uid,
        userName: user.displayName || 'Ẩn danh',
        userPhoto: user.photoURL || '',
        type: violationType,
        description: description.trim(),
        imageBase64,
        lat,
        lng,
      });

      await addPoints(user.uid, POINTS.VIOLATION_REPORT, 'Báo cáo vi phạm');
      showPointsToast(POINTS.VIOLATION_REPORT, 'Báo cáo vi phạm');

      setStep('done');
      setTimeout(() => {
        handleClose();
        onCreated?.();
      }, 1500);
    } catch (err) {
      console.error('Error creating violation:', err);
      setError('Không thể gửi báo cáo. Vui lòng thử lại.');
      setStep('details');
    }
  };

  const handleClose = () => {
    setStep('photo');
    setImageBase64('');
    setViolationType(VIOLATION_TYPES[0]);
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-[9999] flex items-end justify-center" 
      onClick={handleClose}
    >
      <div 
        className="bg-white rounded-t-3xl w-full max-w-[430px] max-h-[85vh] mb-[64px] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white px-6 pt-6 pb-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-800">📋 Báo cáo vi phạm</h2>
            <button
              onClick={handleClose}
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-95 transition-transform"
              aria-label="Đóng"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 pb-[max(24px,env(safe-area-inset-bottom))]">
          <div className="space-y-4">
            {/* Not logged in */}
            {!user && step === 'photo' && (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-3xl">🔒</span>
                </div>
                <h3 className="text-sm font-semibold text-gray-800 mb-2">Cần đăng nhập</h3>
                <p className="text-xs text-gray-500 mb-4">Đăng nhập Google để báo cáo vi phạm</p>
                <button
                  onClick={loginWithGoogle}
                  className="px-6 py-2.5 bg-blue-500 text-white rounded-xl font-semibold text-sm active:scale-95 transition-transform"
                >
                  Đăng nhập với Google
                </button>
              </div>
            )}

            {/* Step 1: Photo */}
            {user && step === 'photo' && (
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-3xl">📸</span>
                </div>
                <h3 className="text-sm font-semibold text-gray-800 mb-1">Chụp ảnh vi phạm</h3>
                <p className="text-xs text-gray-500 mb-4">Chụp ảnh rõ ràng để báo cáo được xử lý nhanh hơn</p>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleCapture}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 bg-red-500 text-white rounded-xl font-semibold text-sm active:scale-95 transition-transform"
                >
                  📷 Chụp ảnh / Chọn từ thư viện
                </button>
              </div>
            )}

            {/* Step 2: Details */}
            {step === 'details' && (
              <div className="space-y-3">
                {/* Image preview */}
                {imageBase64 && (
                  <div className="relative rounded-xl overflow-hidden">
                    <img src={imageBase64} alt="Vi phạm" className="w-full h-36 object-cover" />
                    <button 
                      onClick={() => { setImageBase64(''); setStep('photo'); }}
                      className="absolute top-2 right-2 w-7 h-7 bg-black/50 rounded-full flex items-center justify-center text-white text-xs"
                    >
                      ✕
                    </button>
                  </div>
                )}

                {/* Violation type - compact grid */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">Loại vi phạm</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {VIOLATION_TYPES.map((type) => (
                      <label
                        key={type}
                        className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all text-xs ${
                          violationType === type
                            ? 'border-red-500 bg-red-50 font-medium'
                            : 'border-gray-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="violationType"
                          value={type}
                          checked={violationType === type}
                          onChange={(e) => setViolationType(e.target.value)}
                          className="accent-red-500 w-3 h-3"
                        />
                        <span className="text-gray-700 truncate">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1 block">
                    Mô tả <span className="text-gray-400 font-normal">(tùy chọn)</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value.slice(0, 200))}
                    placeholder="Mô tả chi tiết..."
                    rows={2}
                    className="w-full p-2.5 border border-gray-200 rounded-xl text-xs resize-none focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <p className="text-[10px] text-gray-400 text-right">{description.length}/200</p>
                </div>

                {/* Location */}
                <div className="bg-gray-50 rounded-xl p-2.5 flex items-center gap-2">
                  <span className="text-sm">📍</span>
                  <div>
                    <p className="text-[10px] text-gray-500">Vị trí báo cáo</p>
                    <p className="text-xs font-medium text-gray-700">{lat.toFixed(4)}, {lng.toFixed(4)}</p>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-600 p-2.5 rounded-xl text-xs">{error}</div>
                )}

                {/* Submit */}
                <button
                  onClick={handleSubmit}
                  className="w-full py-2.5 bg-red-500 text-white rounded-xl font-semibold text-sm active:scale-95 transition-transform"
                >
                  Gửi báo cáo (+{POINTS.VIOLATION_REPORT} điểm)
                </button>
              </div>
            )}

            {/* Step 3: Submitting */}
            {step === 'submitting' && (
              <div className="text-center py-10">
                <div className="w-14 h-14 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-gray-600 font-medium text-sm">Đang gửi báo cáo...</p>
              </div>
            )}

            {/* Step 4: Done */}
            {step === 'done' && (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-3xl">✅</span>
                </div>
                <h3 className="text-base font-bold text-gray-800 mb-1">Đã gửi thành công!</h3>
                <p className="text-xs text-gray-500">Cảm ơn bạn đã góp phần bảo vệ môi trường</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
