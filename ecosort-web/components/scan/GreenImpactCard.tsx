'use client';

import { useGreenImpact } from '@/hooks/useGreenImpact';
import { formatCO2Value, formatTreesValue, formatKmValue } from '@/utils/formatters';

export default function GreenImpactCard() {
  const stats = useGreenImpact();

  if (stats.totalScans === 0) {
    return null;
  }

  return (
    <div
      className="rounded-xl p-4 mb-6 text-white relative overflow-hidden"
      style={{ backgroundColor: '#14532d' }}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

      <p className="text-sm font-semibold mb-3 opacity-90">Green Impact của bạn</p>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-2xl font-bold">{stats.totalScans}</p>
          <p className="text-xs opacity-80">lần quét</p>
        </div>
        <div>
          <p className="text-2xl font-bold">{formatCO2Value(stats.totalCO2Saved)}</p>
          <p className="text-xs opacity-80">kg CO₂ tiết kiệm</p>
        </div>
        <div>
          <p className="text-2xl font-bold">{formatTreesValue(stats.totalCO2Saved)}</p>
          <p className="text-xs opacity-80">cây xanh tương đương</p>
        </div>
        <div>
          <p className="text-2xl font-bold">{formatKmValue(stats.totalCO2Saved)}</p>
          <p className="text-xs opacity-80">km lái xe tương đương</p>
        </div>
      </div>
    </div>
  );
}
