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
  const { user } = useAuth();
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
      // Resize image to save storage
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

      // Add points for reporting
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
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-end sm:items-center justify-center" onClick={handleClose}>
      <div 
        className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white rounded-t-2xl border-b border-gray-100 p-4 flex items-center justify-between z-10">
          <h2 className="text-lg font-bold text-gray-800">📋 Báo cáo vi phạm</h2>
          <button onClick={handleClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
            ✕
          </button>
        </div>

        <div className="p-4">
          {/* Step 1: Photo */}
          {step === 'photo' && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">📸</span>
              </div>
              <h3 className="text-base font-semibold text-gray-800 mb-2">Chụp ảnh vi phạm</h3>
              <p className="text-sm text-gray-500 mb-6">Chụp ảnh rõ ràng để báo cáo được xử lý nhanh hơn</p>
              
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
                className="w-full py-3 bg-red-500 text-white rounded-xl font-semibold active:scale-95 transition-transform"
              >
                📷 Chụp ảnh / Chọn từ thư viện
              </button>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 'details' && (
            <div className="space-y-4">
              {/* Image preview */}
              {imageBase64 && (
                <div className="relative rounded-xl overflow-hidden">
                  <img src={imageBase64} alt="Vi phạm" className="w-full h-48 object-cover" />
                  <button 
                    onClick={() => { setImageBase64(''); setStep('photo'); }}
                    className="absolute top-2 right-2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white text-sm"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Violation type */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Loại vi phạm</label>
                <div className="space-y-2">
                  {VIOLATION_TYPES.map((type) => (
                    <label
                      key={type}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        violationType === type
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="violationType"
                        value={type}
                        checked={violationType === type}
                        onChange={(e) => setViolationType(e.target.value)}
                        className="accent-red-500"
                      />
                      <span className="text-sm text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  Mô tả thêm <span className="text-gray-400 font-normal">(tùy chọn)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 200))}
                  placeholder="Mô tả chi tiết tình trạng vi phạm..."
                  rows={3}
                  className="w-full p-3 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <p className="text-xs text-gray-400 text-right mt-1">{description.length}/200</p>
              </div>

              {/* Location info */}
              <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-2">
                <span className="text-lg">📍</span>
                <div>
                  <p className="text-xs text-gray-500">Vị trí báo cáo</p>
                  <p className="text-sm font-medium text-gray-700">{lat.toFixed(4)}, {lng.toFixed(4)}</p>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm">{error}</div>
              )}

              {/* Submit */}
              <button
                onClick={handleSubmit}
                className="w-full py-3 bg-red-500 text-white rounded-xl font-semibold active:scale-95 transition-transform"
              >
                Gửi báo cáo (+{POINTS.VIOLATION_REPORT} điểm)
              </button>
            </div>
          )}

          {/* Step 3: Submitting */}
          {step === 'submitting' && (
            <div className="text-center py-12">
              <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 font-medium">Đang gửi báo cáo...</p>
            </div>
          )}

          {/* Step 4: Done */}
          {step === 'done' && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">✅</span>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Đã gửi thành công!</h3>
              <p className="text-sm text-gray-500">Cảm ơn bạn đã góp phần bảo vệ môi trường</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
