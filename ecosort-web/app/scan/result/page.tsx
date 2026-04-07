'use client';

import { useRouter } from 'next/navigation';
import TopBar from '@/components/layout/TopBar';
import WasteResultCard from '@/components/scan/WasteResultCard';
import MiniImpactCard from '@/components/scan/MiniImpactCard';
import ShareButton from '@/components/ui/ShareButton';
import { useScanStore } from '@/store/scanStore';
import { useGreenImpact } from '@/hooks/useGreenImpact';
import { WASTE_COLORS } from '@/constants/wasteCategories';
import { formatCO2Value, formatTreesValue } from '@/utils/formatters';
import Link from 'next/link';

export default function ScanResultPage() {
  const router = useRouter();
  const { lastImageUri, lastResult, error } = useScanStore();
  const revisitItem = useScanStore((s) => s.revisitItem);
  const scanHistory = useScanStore((s) => s.scanHistory);
  const stats = useGreenImpact();

  // Check if this category was previously scanned (using Zustand store)
  const wasPreviouslyScanned = lastResult?.category
    ? scanHistory.some((item) => item.category === lastResult.category)
    : false;

  const handleScanAgain = () => {
    router.push('/scan');
  };

  // Not detected or error state
  if (error || !lastResult?.detected) {
    return (
      <>
        <TopBar title="Kết quả" showBack onBack={() => router.back()} />
        <div className="flex-1 flex flex-col items-center justify-center px-10 bg-green-50">
          <div className="w-32 h-32 rounded-full bg-white shadow-lg flex items-center justify-center mb-6">
            <span className="text-6xl">❓</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3 text-center">
            Không nhận diện được
          </h2>
          <p className="text-sm text-gray-500 text-center mb-8 leading-relaxed">
            Thử lại với góc chụp khác nhé! Đảm bảo rác chiếm khoảng 70% khung hình và có ánh sáng tốt.
          </p>
          <Link
            href="/scan"
            className="py-4 px-8 bg-green-500 text-white rounded-full font-bold flex items-center gap-2 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Thử lại
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title="Kết quả" showBack onBack={() => router.back()} />
      <div className="flex-1 overflow-y-auto pb-24">
        <div className="animate-bounce-in">
          {/* Previously scanned badge */}
          {wasPreviouslyScanned && !revisitItem && (
            <div className="mx-4 mt-4">
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Đã quét
              </span>
            </div>
          )}

          {/* Revisited from history label */}
          {revisitItem && (
            <div className="mx-4 mt-4">
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                Kết quả từ lịch sử
              </span>
              <p className="text-xs text-gray-400 mt-1">Ảnh thu nhỏ 100x100 từ lần quét trước</p>
            </div>
          )}

          {lastImageUri && lastResult && (
            <WasteResultCard result={lastResult} imageUri={lastImageUri} />
          )}

          {/* Mini Impact Card - per-item impact for sharing */}
          <MiniImpactCard />

          {/* Share Section */}
          {lastResult && (
            <div className="mx-4 mb-4">
              {(() => {
                const wasteType = lastResult.waste_type || 'Rác thải';
                // Use same displayCO2 as MiniImpactCard
                const displayCO2 = revisitItem?.co2SavedKg ?? stats.totalCO2Saved;
                const displayTrees = formatTreesValue(displayCO2);
                const displayCO2Formatted = formatCO2Value(displayCO2);
                const kmDrivingSaved = (displayCO2 / 0.24).toFixed(1);
                const shareText = `🌍 EcoSort - Tác động xanh của tôi\nTôi vừa phân loại ${wasteType}!\n🌿 Giảm được: ${displayCO2Formatted} kg CO₂\n🌱 Tương đương ${displayTrees} cây xanh hoặc ${kmDrivingSaved} km lái xe\n#EcoSort #PhanLoaiRac #MoiTruong`;
                return (
                  <ShareButton
                    shareText={shareText}
                    variant="secondary"
                    ariaLabel="Chia sẻ tác động xanh của bạn"
                    className="w-full justify-center"
                  />
                );
              })()}
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        {lastResult && (
          <div className="px-4 pb-4">
            {/* Handling Steps */}
            {lastResult.handling_steps && lastResult.handling_steps.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="text-green-500">✓</span> Cách xử lý
                </h3>
                {lastResult.handling_steps.map((step, index) => (
                  <div key={index} className="flex items-start gap-3 mb-3 last:mb-0">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold"
                      style={{ backgroundColor: lastResult.category ? WASTE_COLORS[lastResult.category] : '#6B7280' }}
                    >
                      {index + 1}
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Recycle Tips */}
            {lastResult.recycle_tips && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
                <h3 className="font-bold text-green-700 mb-2 flex items-center gap-2">
                  <span>♻️</span> Mẹo tái chế
                </h3>
                <p className="text-sm text-green-800 leading-relaxed">{lastResult.recycle_tips}</p>
              </div>
            )}

            {/* Environmental Impact */}
            {lastResult.environmental_impact && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                <h3 className="font-bold text-amber-700 mb-2 flex items-center gap-2">
                  <span>🌍</span> Tác động môi trường
                </h3>
                <p className="text-sm text-amber-800 leading-relaxed">{lastResult.environmental_impact}</p>
              </div>
            )}

            {/* Examples */}
            {lastResult.examples && lastResult.examples.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="text-blue-500">📋</span> Ví dụ
                </h3>
                <ul className="space-y-2">
                  {lastResult.examples.map((example, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-gray-400">•</span>
                      <span className="text-sm text-gray-600">{example}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="fixed bottom-20 left-4 right-4 max-w-[402px] mx-auto">
        <Link
          href="/scan"
          className="w-full py-4 bg-green-500 text-white rounded-full font-bold text-center active:scale-95 transition-transform flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Scan tiếp
        </Link>
      </div>
    </>
  );
}
