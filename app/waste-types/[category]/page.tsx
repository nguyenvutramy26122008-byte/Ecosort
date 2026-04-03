'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import TopBar from '@/components/layout/TopBar';
import WasteDetailSection from '@/components/waste/WasteDetailSection';
import { getWasteById } from '@/constants/wasteCategories';

export function generateStaticParams() {
  return [
    { category: 'recyclable' },
    { category: 'organic' },
    { category: 'general' },
    { category: 'hazardous' },
    { category: 'electronic' },
    { category: 'bulky' },
  ];
}


export default function WasteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const category = params.category as string;
  const waste = getWasteById(category as any);

  if (!waste) {
    return (
      <>
        <TopBar title="Chi tiết" showBack onBack={() => router.back()} />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">Không tìm thấy thông tin loại rác này</p>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title="Chi tiết" showBack onBack={() => router.back()} />
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Header */}
        <div
          className="px-5 pt-6 pb-8 rounded-b-3xl"
          style={{ backgroundColor: waste.color }}
        >
          <span className="text-6xl block text-center mb-3">{waste.icon}</span>
          <h1 className="text-2xl font-bold text-white text-center mb-2">{waste.name}</h1>
          <p className="text-white/90 text-sm text-center leading-relaxed">
            {waste.shortDescription}
          </p>
        </div>

        <div className="px-4 py-4">
          {/* Examples */}
          <WasteDetailSection title="Ví dụ thường gặp" icon="📋">
            <ul className="space-y-2">
              {waste.examples.map((example, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-gray-400">•</span>
                  <span className="text-sm text-gray-600">{example}</span>
                </li>
              ))}
            </ul>
          </WasteDetailSection>

          {/* Identification */}
          <WasteDetailSection title="Cách nhận biết" icon="🔍">
            <ul className="space-y-2">
              {waste.identification.map((item, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-green-500">✓</span>
                  <span className="text-sm text-gray-600">{item}</span>
                </li>
              ))}
            </ul>
          </WasteDetailSection>

          {/* Handling Steps */}
          <WasteDetailSection title="Cách xử lý đúng cách" icon="✅">
            <div className="space-y-3">
              {waste.handlingSteps.map((step, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: waste.color }}
                  >
                    {index + 1}
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed pt-1">{step}</p>
                </div>
              ))}
            </div>
          </WasteDetailSection>

          {/* Common Mistakes */}
          <WasteDetailSection title="Lỗi thường gặp" icon="⚠️" variant="warning">
            <ul className="space-y-2">
              {waste.commonMistakes.map((mistake, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-amber-600">•</span>
                  <span className="text-sm text-amber-800">{mistake}</span>
                </li>
              ))}
            </ul>
          </WasteDetailSection>

          {/* Benefits */}
          <WasteDetailSection title="Lợi ích" icon="🌟" variant="success">
            <p className="text-sm text-green-800 leading-relaxed">{waste.benefits}</p>
          </WasteDetailSection>

          {/* Special Notes */}
          {waste.specialNotes && (
            <WasteDetailSection title="Lưu ý đặc biệt" icon="📌">
              <p className="text-sm text-gray-600 leading-relaxed">{waste.specialNotes}</p>
            </WasteDetailSection>
          )}

          {/* Locations */}
          {waste.locations && (
            <WasteDetailSection title="Điểm thu gom / Xử lý" icon="📍">
              <p className="text-sm text-blue-700 leading-relaxed">{waste.locations}</p>
            </WasteDetailSection>
          )}
        </div>
      </div>

      {/* Scan Button */}
      <div className="fixed bottom-20 left-4 right-4 max-w-[402px] mx-auto">
        <Link
          href="/scan"
          className="block w-full py-4 text-white rounded-full font-bold text-center active:scale-95 transition-transform flex items-center justify-center gap-2"
          style={{ backgroundColor: waste.color }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Scan ngay
        </Link>
      </div>
    </>
  );
}
