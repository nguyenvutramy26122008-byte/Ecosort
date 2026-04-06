'use client';

import { useRouter } from 'next/navigation';
import TopBar from '@/components/layout/TopBar';
import WasteResultCard from '@/components/scan/WasteResultCard';
import { useScanStore } from '@/store/scanStore';
import Link from 'next/link';

export default function ScanResultPage() {
  const router = useRouter();
  const { lastImageUri, lastResult, error } = useScanStore();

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
      {lastImageUri && lastResult && (
        <div className="animate-bounce-in">
          <WasteResultCard result={lastResult} imageUri={lastImageUri} />
        </div>
      )}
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
