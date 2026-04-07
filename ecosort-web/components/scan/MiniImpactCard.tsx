'use client';

import { useScanStore } from '@/store/scanStore';
import { useGreenImpact } from '@/hooks/useGreenImpact';
import { formatCO2Value, formatTreesValue } from '@/utils/formatters';

export default function MiniImpactCard() {
  const stats = useGreenImpact();
  const revisitItem = useScanStore((s) => s.revisitItem);

  // When viewing a revisited scan from history, show only that item's impact
  const displayCO2 = revisitItem?.co2SavedKg ?? stats.totalCO2Saved;
  const displayLabel = revisitItem
    ? `từ lần quét "${revisitItem.wasteType}"`
    : 'Tác động xanh của bạn';

  if (stats.totalScans === 0 && !revisitItem) {
    return null;
  }

  return (
    <div className="mx-4 mb-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 text-white">
      <p className="text-xs font-medium opacity-90 mb-2">{displayLabel}</p>
      <div className="flex gap-6">
        <div>
          <p className="text-lg font-bold">{formatCO2Value(displayCO2)}</p>
          <p className="text-[10px] opacity-80">kg CO₂ tiết kiệm</p>
        </div>
        <div>
          <p className="text-lg font-bold">{formatTreesValue(displayCO2)}</p>
          <p className="text-[10px] opacity-80">cây xanh tương đương</p>
        </div>
      </div>
    </div>
  );
}
