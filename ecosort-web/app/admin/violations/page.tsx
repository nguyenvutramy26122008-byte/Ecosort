'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Trash2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Award,
  X,
  MapPin,
} from 'lucide-react';
import {
  getAllViolations,
  updateViolationStatus,
  deleteViolation,
  awardPointsForViolation,
  ViolationData,
} from '@/services/adminService';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';

type StatusFilter = '' | 'new' | 'processing' | 'resolved';

const STATUS_CONFIG = {
  new: { label: 'Mới', color: 'bg-blue-100 text-blue-700', icon: AlertTriangle },
  processing: { label: 'Đang xử lý', color: 'bg-amber-100 text-amber-700', icon: Clock },
  resolved: { label: 'Đã xử lý', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
};

export default function AdminViolationsPage() {
  const [violations, setViolations] = useState<ViolationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('');

  // Dialog states
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'resolve' | 'process' | 'delete';
    violation: ViolationData;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  // Detail modal
  const [detailViolation, setDetailViolation] = useState<ViolationData | null>(null);
  // Lightbox for photo preview
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const fetchViolations = useCallback(
    async (reset = true) => {
      if (reset) {
        setLoading(true);
        setLastVisible(null);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      try {
        const result = await getAllViolations(
          statusFilter || undefined,
          reset ? null : lastVisible
        );
        if (reset) {
          setViolations(result.data);
        } else {
          setViolations((prev) => [...prev, ...result.data]);
        }
        setLastVisible(result.lastVisible);
        setHasMore(result.hasMore);
      } catch (err) {
        console.error('Failed to fetch violations:', err);
        setError('Không thể tải danh sách vi phạm.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [statusFilter, lastVisible]
  );

  useEffect(() => {
    fetchViolations(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleAction = (type: 'resolve' | 'process' | 'delete', violation: ViolationData) => {
    setConfirmAction({ type, violation });
    setConfirmOpen(true);
  };

  const executeAction = async () => {
    if (!confirmAction) return;
    setConfirmLoading(true);

    try {
      const { type, violation } = confirmAction;

      if (type === 'resolve') {
        await updateViolationStatus(violation.id, 'resolved');
        // Award 30 points to reporter
        if (violation.userId) {
          await awardPointsForViolation(violation.userId, 30);
        }
        setViolations((prev) =>
          prev.map((v) => (v.id === violation.id ? { ...v, status: 'resolved' as const } : v))
        );
      } else if (type === 'process') {
        await updateViolationStatus(violation.id, 'processing');
        setViolations((prev) =>
          prev.map((v) => (v.id === violation.id ? { ...v, status: 'processing' as const } : v))
        );
      } else if (type === 'delete') {
        await deleteViolation(violation.id);
        setViolations((prev) => prev.filter((v) => v.id !== violation.id));
      }

      setConfirmOpen(false);
      setConfirmAction(null);
    } catch (err) {
      console.error('Failed to execute action:', err);
      alert('Thao tác thất bại. Vui lòng thử lại.');
    } finally {
      setConfirmLoading(false);
    }
  };

  const formatDate = (timestamp: number) =>
    new Date(timestamp).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const getConfirmProps = () => {
    if (!confirmAction) return { title: '', message: '', variant: 'info' as const };
    const { type, violation } = confirmAction;

    if (type === 'resolve') {
      return {
        title: 'Duyệt vi phạm',
        message: `Xác nhận duyệt vi phạm "${violation.type}" do ${violation.userName} báo cáo? Người báo cáo sẽ được cộng 30 điểm thưởng.`,
        variant: 'info' as const,
      };
    }
    if (type === 'process') {
      return {
        title: 'Đánh dấu đang xử lý',
        message: `Chuyển vi phạm "${violation.type}" sang trạng thái đang xử lý?`,
        variant: 'warning' as const,
      };
    }
    return {
      title: 'Xóa vi phạm',
      message: `Bạn chắc chắn muốn xóa báo cáo vi phạm này? Thao tác không thể hoàn tác.`,
      variant: 'danger' as const,
    };
  };

  const statusTabs: { value: StatusFilter; label: string; count?: number }[] = [
    { value: '', label: 'Tất cả' },
    { value: 'new', label: 'Mới' },
    { value: 'processing', label: 'Đang xử lý' },
    { value: 'resolved', label: 'Đã xử lý' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý vi phạm</h1>
          <p className="text-sm text-gray-500 mt-1">
            {violations.length} báo cáo{hasMore ? '+' : ''}
          </p>
        </div>
        <button
          onClick={() => fetchViolations(true)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              statusFilter === tab.value
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
          {error}
          <button onClick={() => fetchViolations(true)} className="ml-2 font-medium underline">
            Thử lại
          </button>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-b border-gray-50 animate-pulse">
              <div className="w-16 h-16 bg-gray-200 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-40" />
                <div className="h-3 bg-gray-100 rounded w-60" />
              </div>
            </div>
          ))}
        </div>
      ) : violations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <AlertTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-1">Chưa có báo cáo vi phạm</h3>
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
                    Người báo cáo
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Loại vi phạm
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Vị trí
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Thời gian
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody>
                {violations.map((v) => {
                  const statusCfg = STATUS_CONFIG[v.status];
                  const StatusIcon = statusCfg.icon;

                  return (
                    <tr
                      key={v.id}
                      className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer"
                      onClick={() => setDetailViolation(v)}
                    >
                      <td className="px-6 py-4">
                        {v.photoURLs.length > 0 ? (
                          <div className="relative">
                            <img
                              src={v.photoURLs[0]}
                              alt="Vi phạm"
                              loading="lazy"
                              className="w-16 h-16 rounded-xl object-cover"
                            />
                            {v.photoURLs.length > 1 && (
                              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center font-bold">
                                {v.photoURLs.length}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                            <AlertTriangle className="w-6 h-6 text-gray-300" />
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">{v.userName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-700">{v.type}</p>
                        {v.description && (
                          <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[200px]">
                            {v.description}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={`https://www.google.com/maps?q=${v.lat},${v.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          Xem bản đồ
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        {v.address && (
                          <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[150px]">
                            {v.address}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{formatDate(v.createdAt)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusCfg.color}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          {v.status === 'new' && (
                            <button
                              onClick={() => handleAction('process', v)}
                              className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                              title="Đánh dấu đang xử lý"
                            >
                              <Clock className="w-4 h-4" />
                            </button>
                          )}
                          {v.status !== 'resolved' && (
                            <button
                              onClick={() => handleAction('resolve', v)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Duyệt (+30 điểm)"
                            >
                              <Award className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleAction('delete', v)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="p-4 text-center border-t border-gray-100">
              <button
                onClick={() => fetchViolations(false)}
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

      {/* Detail Modal */}
      {detailViolation && (
        <div
          className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDetailViolation(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h3 className="text-lg font-bold text-gray-900">Chi tiết vi phạm</h3>
              <button
                onClick={() => setDetailViolation(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {detailViolation.photoURLs.length > 0 && (
                <div className={`grid gap-2 ${detailViolation.photoURLs.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {detailViolation.photoURLs.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`Ảnh vi phạm ${i + 1}`}
                      loading="lazy"
                      className="w-full max-h-[400px] object-contain rounded-xl bg-gray-50 cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => setLightboxUrl(url)}
                    />
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Người báo cáo</p>
                  <p className="text-sm font-medium">{detailViolation.userName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Loại vi phạm</p>
                  <p className="text-sm font-medium">{detailViolation.type}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Thời gian</p>
                  <p className="text-sm">{formatDate(detailViolation.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Trạng thái</p>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                      STATUS_CONFIG[detailViolation.status].color
                    }`}
                  >
                    {STATUS_CONFIG[detailViolation.status].label}
                  </span>
                </div>
              </div>

              {detailViolation.description && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Mô tả</p>
                  <p className="text-sm text-gray-700">{detailViolation.description}</p>
                </div>
              )}

              {detailViolation.address && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Địa chỉ</p>
                  <p className="text-sm text-gray-700">{detailViolation.address}</p>
                </div>
              )}

              <a
                href={`https://www.google.com/maps?q=${detailViolation.lat},${detailViolation.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors"
              >
                <MapPin className="w-4 h-4" />
                Mở trên Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        {...getConfirmProps()}
        onConfirm={executeAction}
        onCancel={() => {
          setConfirmOpen(false);
          setConfirmAction(null);
        }}
        isLoading={confirmLoading}
      />

      {/* Photo Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[99999] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            onClick={() => setLightboxUrl(null)}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxUrl}
            alt="Xem ảnh"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
