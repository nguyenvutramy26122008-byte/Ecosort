'use client';

import { useGreenImpact } from '@/hooks/useGreenImpact';
import { formatCO2Value, formatTreesValue } from '@/utils/formatters';

export default function MiniImpactCard() {
  const stats = useGreenImpact();

  if (stats.totalScans === 0) {
    return null;
  }

  return (
    <div className="mx-4 mb-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 text-white">
      <p className="text-xs font-medium opacity-90 mb-2">Tác động xanh của bạn</p>
      <div className="flex gap-6">
        <div>
          <p className="text-lg font-bold">{formatCO2Value(stats.totalCO2Saved)}</p>
          <p className="text-[10px] opacity-80">kg CO₂ tiết kiệm</p>
        </div>
        <div>
          <p className="text-lg font-bold">{formatTreesValue(stats.totalCO2Saved)}</p>
          <p className="text-[10px] opacity-80">cây xanh tương đương</p>
        </div>
      </div>
    </div>
  );
}
