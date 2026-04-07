'use client';

import { useRef, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useScanStore } from '@/store/scanStore';
import { getRecentScans, ScanHistoryItem } from '@/services/scanHistoryService';
import { WASTE_COLORS, CATEGORY_ICONS } from '@/constants/wasteCategories';
import { isQuickScanEnabled } from '@/services/settingsService';

interface ScanLandingProps {
  onStartCamera: () => void;
  onUploadFromGallery: (file: File) => void;
}

export default function ScanLanding({ onStartCamera, onUploadFromGallery }: ScanLandingProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const setLastResult = useScanStore((s) => s.setLastResult);
  const setLastImageUri = useScanStore((s) => s.setLastImageUri);
  const setRevisitItem = useScanStore((s) => s.setRevisitItem);
  const [recentScans, setRecentScans] = useState<ScanHistoryItem[]>([]);

  useEffect(() => {
    const recent = getRecentScans(3);
    setRecentScans(recent);
    const quickScan = isQuickScanEnabled();
    useScanStore.getState().setQuickScan(quickScan);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFromGallery(file);
    }
  };

  const handleRecentScanClick = (item: ScanHistoryItem) => {
    // Restore result to store and navigate to result page (no API call)
    setRevisitItem(item);
    setLastImageUri(item.imageDataUrl);
    setLastResult({
      detected: true,
      waste_type: item.wasteType,
      category: item.category,
      confidence: item.confidence,
      bin_color: item.binColor,
      bin_instruction: item.binInstruction,
      handling_steps: item.handling_steps,
      recycle_tips: item.recycle_tips,
      environmental_impact: item.environmental_impact,
      examples: item.examples,
    });
    router.push('/scan/result');
  };

  return (
    <div className="relative flex-1 flex flex-col bg-gradient-to-b from-green-50 to-white">
      {/* Info button for manual onboarding */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => router.push('/onboarding')}
          className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm shadow-md flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-white active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
          aria-label="Xem giới thiệu EcoSort"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 16v-4"/>
            <path d="M12 8h.01"/>
          </svg>
        </button>
      </div>

      {/* Hero Section */}
      <div className="flex flex-col items-center pt-8 pb-6 px-6">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-green-800 text-center mb-2">
          Phân loại rác thông minh
        </h1>
        <p className="text-sm text-gray-500 text-center leading-relaxed max-w-[280px]">
          Chỉ cần chụp ảnh, AI sẽ nhận diện và hướng dẫn bạn phân loại rác đúng cách
        </p>
      </div>

      {/* Steps */}
      <div className="mx-4 bg-white rounded-2xl shadow-sm p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Cách sử dụng</h2>

        <div className="flex flex-col gap-0">
          {/* Step 1 */}
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold shrink-0">
                1
              </div>
              <div className="w-0.5 h-6 bg-green-200 my-1" />
            </div>
            <div className="pb-2">
              <p className="text-sm font-semibold text-gray-800">Chụp ảnh rác thải</p>
              <p className="text-xs text-gray-500">Đưa rác vào khung hình và chụp ảnh rõ nét</p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold shrink-0">
                2
              </div>
              <div className="w-0.5 h-6 bg-green-200 my-1" />
            </div>
            <div className="pb-2">
              <p className="text-sm font-semibold text-gray-800">AI phân tích</p>
              <p className="text-xs text-gray-500">Trí tuệ nhân tạo nhận diện loại rác trong vài giây</p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold shrink-0">
                3
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">Nhận hướng dẫn</p>
              <p className="text-xs text-gray-500">Xem cách phân loại và xử lý đúng cách</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent scans */}
      {recentScans.length > 0 && (
        <div className="mx-4 mb-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Quét gần đây</h2>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
            {recentScans.map((item) => (
              <button
                key={item.id}
                onClick={() => handleRecentScanClick(item)}
                className="flex items-center gap-2 px-3 py-2 bg-white rounded-full shadow-sm border border-gray-100 shrink-0 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                aria-label={`Quét lại ${item.wasteType}`}
              >
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                  style={{ backgroundColor: (WASTE_COLORS[item.category] || '#6B7280') + '20' }}
                >
                  {CATEGORY_ICONS[item.category] || '\uD83D\uDCF7'}
                </span>
                <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                  {item.wasteType.length > 15 ? item.wasteType.substring(0, 15) + '...' : item.wasteType}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Waste types tip */}
      <div className="mx-4 mb-6">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-gray-400">
          <span>Hỗ trợ 6 loại:</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" aria-hidden="true" />Tái chế</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" aria-hidden="true" />Hữu cơ</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-500" aria-hidden="true" />Thông thường</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" aria-hidden="true" />Nguy hại</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" aria-hidden="true" />Điện tử</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-600" aria-hidden="true" />Cồng kềnh</span>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="mt-auto px-4 pb-6 flex flex-col gap-3">
        <button
          onClick={onStartCamera}
          className="w-full py-4 bg-green-500 text-white rounded-full font-bold text-lg active:scale-[0.97] transition-transform shadow-lg shadow-green-500/25 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Quét ngay
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-3 bg-white border-2 border-green-200 text-green-700 rounded-full font-semibold text-base active:scale-[0.97] transition-transform flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Tải ảnh từ thư viện
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}
