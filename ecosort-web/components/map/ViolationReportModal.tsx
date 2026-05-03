'use client';

import { useState, useRef, useEffect } from 'react';
import { createViolation, VIOLATION_TYPES } from '@/services/violationService';
import { addPoints, POINTS } from '@/services/pointsService';
import { showPointsToast } from '@/components/ui/PointsToast';
import { useAuth } from '@/hooks/useAuth';

const MAX_PHOTOS = 3;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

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
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [violationType, setViolationType] = useState<string>(VIOLATION_TYPES[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewsRef = useRef<string[]>([]);
  const isMountedRef = useRef(true);
  const isOpenRef = useRef(isOpen);
  const gpsRequestIdRef = useRef(0);

  // Self-managed GPS
  const [gpsLat, setGpsLat] = useState<number>(lat);
  const [gpsLng, setGpsLng] = useState<number>(lng);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  const requestGPS = () => {
    if (!navigator.geolocation) return;
    const requestId = ++gpsRequestIdRef.current;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (!isMountedRef.current || !isOpenRef.current || requestId !== gpsRequestIdRef.current) {
          return;
        }
        setGpsLat(pos.coords.latitude);
        setGpsLng(pos.coords.longitude);
        setGpsAccuracy(Math.round(pos.coords.accuracy));
        setGpsLoading(false);
      },
      () => {
        if (!isMountedRef.current || !isOpenRef.current || requestId !== gpsRequestIdRef.current) {
          return;
        }
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (!isOpen) {
      gpsRequestIdRef.current += 1;
      setGpsLoading(false);
    }
  }, [isOpen]);

  // Request GPS every time modal opens
  useEffect(() => {
    if (isOpen) {
      setGpsLat(lat);
      setGpsLng(lng);
      setGpsAccuracy(null);
      requestGPS();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      previewsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  if (!isOpen) return null;

  const handleSelectPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files);
    const totalSlots = MAX_PHOTOS - photos.length;
    const filesToAdd: File[] = [];
    const newPreviews: string[] = [];
    const errors: string[] = [];

    for (const file of newFiles.slice(0, totalSlots)) {
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`"${file.name}" vượt quá 10MB`);
        continue;
      }
      filesToAdd.push(file);
      newPreviews.push(URL.createObjectURL(file));
    }

    if (errors.length > 0) {
      setError(errors.join(', '));
    } else {
      setError('');
    }

    if (filesToAdd.length > 0) {
      setPhotos((prev) => [...prev, ...filesToAdd]);
      setPreviews((prev) => [...prev, ...newPreviews]);
      if (step === 'photo') {
        setStep('details');
      }
    }

    // Reset input so same file can be re-selected
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));

    // If no photos left, go back to photo step
    if (photos.length <= 1) {
      setStep('photo');
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      setError('Vui lòng đăng nhập để báo cáo vi phạm');
      return;
    }
    if (photos.length === 0) {
      setError('Vui lòng chụp ít nhất 1 ảnh');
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
        photos,
        lat: gpsLat,
        lng: gpsLng,
      });

      await addPoints(
        user.uid,
        POINTS.VIOLATION_REPORT,
        'Bao cao vi pham',
        'violation',
        'confirmed'
      );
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
    previews.forEach((url) => URL.revokeObjectURL(url));
    setStep('photo');
    setPhotos([]);
    setPreviews([]);
    setViolationType(VIOLATION_TYPES[0]);
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <div 
      className="absolute inset-0 bg-black/60 z-[9999] flex items-end justify-center" 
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
                  onClick={async () => {
                    const result = await loginWithGoogle();
                    if (result?.error) {
                      alert(result.error);
                    }
                  }}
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
                <p className="text-xs text-gray-500 mb-1">Chụp ảnh rõ ràng để báo cáo được xử lý nhanh hơn</p>
                <p className="text-[10px] text-gray-400 mb-4">Tối đa 3 ảnh, mỗi ảnh tối đa 10MB</p>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleSelectPhotos}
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
                {/* Photo previews grid */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 mb-1.5 block">
                    Ảnh vi phạm ({photos.length}/{MAX_PHOTOS})
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {previews.map((url, i) => (
                      <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                        <img src={url} alt={`Ảnh ${i + 1}`} className="w-full h-full object-cover" />
                        <button
                          onClick={() => removePhoto(i)}
                          className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center text-white text-[10px] opacity-0 group-hover:opacity-100 transition-opacity active:scale-90"
                        >
                          ✕
                        </button>
                        {/* Always-visible remove button on mobile */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
                        <button
                          onClick={() => removePhoto(i)}
                          className="absolute top-1 right-1 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center text-white text-[10px] sm:hidden"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    {/* Add more button */}
                    {photos.length < MAX_PHOTOS && (
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:border-red-400 hover:text-red-400 transition-colors"
                      >
                        <span className="text-lg">+</span>
                        <span className="text-[10px]">Thêm ảnh</span>
                      </button>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleSelectPhotos}
                    className="hidden"
                  />
                </div>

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
                  <div className="flex-1">
                    <p className="text-[10px] text-gray-500">Vị trí báo cáo</p>
                    <p className="text-xs font-medium text-gray-700">{gpsLat.toFixed(5)}, {gpsLng.toFixed(5)}</p>
                    {gpsAccuracy !== null && (
                      <p className={`text-[10px] ${gpsAccuracy > 500 ? 'text-red-500 font-medium' : gpsAccuracy > 100 ? 'text-amber-500' : 'text-green-500'}`}>
                        {gpsAccuracy > 500 ? '⚠️ ' : gpsAccuracy > 100 ? '⚡ ' : '✅ '}
                        Độ chính xác: ~{gpsAccuracy}m
                        {gpsAccuracy > 500 && ' (thấp - hãy bấm Cập nhật)'}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={requestGPS}
                    disabled={gpsLoading}
                    className="shrink-0 px-2 py-1 bg-blue-500 text-white text-[10px] rounded-lg active:scale-95 transition-transform disabled:opacity-50"
                  >
                    {gpsLoading ? '...' : '📡 Cập nhật'}
                  </button>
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
                <p className="text-gray-600 font-medium text-sm">Đang tải ảnh và gửi báo cáo...</p>
                <p className="text-xs text-gray-400 mt-1">Vui lòng không đóng cửa sổ</p>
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
