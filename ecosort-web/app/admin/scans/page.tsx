'use client';

import { useState, useEffect, useCallback } from 'react';
import { Recycle, Loader2, RefreshCw, AlertCircle, SlidersHorizontal } from 'lucide-react';
import { getAllScans, ScanData } from '@/services/adminService';
import { WASTE_COLORS, WasteCategory } from '@/constants/wasteCategories';
import { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { LightboxThumbnail } from '@/components/ui/ImageLightbox';

const CATEGORY_LABELS: Record<string, string> = {
  recyclable: 'Tái chế',
  organic: 'Hữu cơ',
  general: 'Thông thường',
  hazardous: 'Nguy hại',
  electronic: 'Điện tử',
  medical: 'Y tế',
};

const ALL_CATEGORIES: WasteCategory[] = [
  'recyclable',
  'organic',
  'general',
  'hazardous',
  'electronic',
  'medical',
];

export default function AdminScansPage() {
  const [scans, setScans] = useState<ScanData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<WasteCategory | ''>('');
  const [confidenceFilter, setConfidenceFilter] = useState<'' | 'low'>('');

  const fetchScans = useCallback(
    async (reset = true) => {
      if (reset) {
        setLoading(true);
        setLastVisible(null);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      try {
        const result = await getAllScans(
          reset ? null : lastVisible,
          categoryFilter || undefined
        );

        let data = result.data;

        // Client-side confidence filter
        if (confidenceFilter === 'low') {
          data = data.filter((s) => s.confidence < 70);
        }

        if (reset) {
          setScans(data);
        } else {
          setScans((prev) => [...prev, ...data]);
        }
        setLastVisible(result.lastVisible);
        setHasMore(result.hasMore);
      } catch (err) {
        console.error('Failed to fetch scans:', err);
        setError('Không thể tải dữ liệu lịch sử quét.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [categoryFilter, confidenceFilter, lastVisible]
  );

  useEffect(() => {
    fetchScans(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryFilter, confidenceFilter]);

  const formatDate = (timestamp: number) =>
    new Date(timestamp).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const getConfidenceColor = (conf: number) => {
    if (conf >= 80) return 'text-green-600 bg-green-50';
    if (conf >= 60) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Lịch sử quét</h1>
          <p className="text-sm text-gray-500 mt-1">
            Kiểm tra độ chính xác AI - {scans.length} kết quả{hasMore ? '+' : ''}
          </p>
        </div>
        <button
          onClick={() => fetchScans(true)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <SlidersHorizontal className="w-4 h-4 text-gray-400" />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as WasteCategory | '')}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">Tất cả loại rác</option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>

        <select
          value={confidenceFilter}
          onChange={(e) => setConfidenceFilter(e.target.value as '' | 'low')}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">Tất cả độ tin cậy</option>
          <option value="low">Confidence thấp (&lt;70%)</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
          {error}
          <button onClick={() => fetchScans(true)} className="ml-2 font-medium underline">
            Thử lại
          </button>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-b border-gray-50 animate-pulse">
              <div className="w-12 h-12 bg-gray-200 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-32" />
                <div className="h-3 bg-gray-100 rounded w-48" />
              </div>
            </div>
          ))}
        </div>
      ) : scans.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <Recycle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-1">Chưa có dữ liệu quét</h3>
          <p className="text-sm text-gray-400">Không tìm thấy kết quả phù hợp</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Ảnh
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Loại rác AI nhận diện
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Phân loại
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Độ tin cậy
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    CO₂
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Trọng lượng
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Thời gian
                  </th>
                </tr>
              </thead>
              <tbody>
                {scans.map((scan) => (
                  <tr
                    key={scan.id}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      {scan.imageDataUrl ? (
                        <LightboxThumbnail
                          src={scan.imageDataUrl}
                          alt={scan.wasteType}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Recycle className="w-5 h-5 text-gray-300" />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{scan.wasteType}</p>
                      {scan.isBulky && (
                        <span className="inline-block mt-1 px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-[10px] font-semibold">
                          Cồng kềnh
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${WASTE_COLORS[scan.category]}15`,
                          color: WASTE_COLORS[scan.category],
                        }}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: WASTE_COLORS[scan.category] }}
                        />
                        {CATEGORY_LABELS[scan.category] || scan.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${getConfidenceColor(
                          scan.confidence
                        )}`}
                      >
                        {scan.confidence < 70 && <AlertCircle className="w-3 h-3" />}
                        {scan.confidence}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {scan.co2SavedKg.toFixed(3)} kg
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {scan.estimatedWeightKg.toFixed(2)} kg
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(scan.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="p-4 text-center border-t border-gray-100">
              <button
                onClick={() => fetchScans(false)}
                disabled={loadingMore}
                className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                {loadingMore ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang tải...
                  </span>
                ) : (
                  'Tải thêm'
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
