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
  Ban,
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

type StatusFilter = '' | 'pending' | 'processing' | 'approved' | 'rejected';
type ActionType = 'approve' | 'process' | 'reject' | 'delete';

const STATUS_CONFIG = {
  pending: { label: 'Chờ duyệt', color: 'bg-blue-100 text-blue-700', icon: AlertTriangle },
  processing: { label: 'Đang xử lý', color: 'bg-amber-100 text-amber-700', icon: Clock },
  approved: { label: 'Đã duyệt', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  rejected: { label: 'Từ chối', color: 'bg-rose-100 text-rose-700', icon: Ban },
} as const;

export default function AdminViolationsPage() {
  const [violations, setViolations] = useState<ViolationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: ActionType;
    violation: ViolationData;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [detailViolation, setDetailViolation] = useState<ViolationData | null>(null);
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
        setError('Khong the tai danh sach vi pham.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [statusFilter, lastVisible]
  );

  useEffect(() => {
    fetchViolations(true);
  }, [fetchViolations]);

  const handleAction = (type: ActionType, violation: ViolationData) => {
    setConfirmAction({ type, violation });
    setConfirmOpen(true);
  };

  const updateLocalViolationStatus = (violationId: string, status: ViolationData['status']) => {
    setViolations((prev) =>
      prev.map((violation) =>
        violation.id === violationId ? { ...violation, status } : violation
      )
    );
    setDetailViolation((prev) =>
      prev && prev.id === violationId ? { ...prev, status } : prev
    );
  };

  const executeAction = async () => {
    if (!confirmAction) return;
    setConfirmLoading(true);

    try {
      const { type, violation } = confirmAction;

      if (type === 'approve') {
        await updateViolationStatus(violation.id, 'approved');
        if (violation.userId) {
          await awardPointsForViolation(violation.userId);
        }
        updateLocalViolationStatus(violation.id, 'approved');
      } else if (type === 'process') {
        await updateViolationStatus(violation.id, 'processing');
        updateLocalViolationStatus(violation.id, 'processing');
      } else if (type === 'reject') {
        await updateViolationStatus(violation.id, 'rejected');
        updateLocalViolationStatus(violation.id, 'rejected');
      } else if (type === 'delete') {
        await deleteViolation(violation.id);
        setViolations((prev) => prev.filter((item) => item.id !== violation.id));
        setDetailViolation((prev) => (prev?.id === violation.id ? null : prev));
      }

      setConfirmOpen(false);
      setConfirmAction(null);
    } catch (err) {
      console.error('Failed to execute action:', err);
      alert('Thao tac that bai. Vui long thu lai.');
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
    if (!confirmAction) {
      return { title: '', message: '', variant: 'info' as const };
    }

    const { type, violation } = confirmAction;

    if (type === 'approve') {
      return {
        title: 'Duyệt báo cáo',
        message: `Xác nhận duyệt vi phạm "${violation.type}" do ${violation.userName} báo cáo? Người dùng sẽ được cộng thêm 10 điểm bonus.`,
        variant: 'info' as const,
      };
    }

    if (type === 'process') {
      return {
        title: 'Đánh dấu đang xử lý',
        message: `Chuyển báo cáo "${violation.type}" sang trạng thái đang xử lý?`,
        variant: 'warning' as const,
      };
    }

    if (type === 'reject') {
      return {
        title: 'Từ chối báo cáo',
        message: `Đánh dấu báo cáo "${violation.type}" là không hợp lệ? Người dùng vẫn giữ 50 điểm đã nhận khi gửi báo cáo.`,
        variant: 'danger' as const,
      };
    }

    return {
      title: 'Xoá báo cáo',
      message: 'Bạn chắc chắn muốn xoá báo cáo này? Thao tác này không thể hoàn tác.',
      variant: 'danger' as const,
    };
  };

  const statusTabs: { value: StatusFilter; label: string }[] = [
    { value: '', label: 'Tất cả' },
    { value: 'pending', label: 'Chờ duyệt' },
    { value: 'processing', label: 'Đang xử lý' },
    { value: 'approved', label: 'Đã duyệt' },
    { value: 'rejected', label: 'Từ chối' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quan ly vi pham</h1>
          <p className="mt-1 text-sm text-gray-500">
            {violations.length} bao cao{hasMore ? '+' : ''}
          </p>
        </div>
        <button
          onClick={() => fetchViolations(true)}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Lam moi
        </button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-xl bg-gray-100 p-1">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              statusFilter === tab.value
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button
            onClick={() => fetchViolations(true)}
            className="ml-2 font-medium underline"
          >
            Thu lai
          </button>
        </div>
      )}

      {loading ? (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className="flex animate-pulse items-center gap-4 border-b border-gray-50 p-4"
            >
              <div className="h-16 w-16 rounded-xl bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 rounded bg-gray-200" />
                <div className="h-3 w-60 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      ) : violations.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center">
          <AlertTriangle className="mx-auto mb-4 h-16 w-16 text-gray-300" />
          <h3 className="mb-1 text-lg font-semibold text-gray-600">Chưa có báo cáo vi phạm</h3>
          <p className="text-sm text-gray-400">Không tìm thấy kết quả phù hợp.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Anh
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Nguoi bao cao
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Loai vi pham
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Vi tri
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Thoi gian
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Trang thai
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Hanh dong
                  </th>
                </tr>
              </thead>
              <tbody>
                {violations.map((violation) => {
                  const statusCfg = STATUS_CONFIG[violation.status];
                  const StatusIcon = statusCfg.icon;

                  return (
                    <tr
                      key={violation.id}
                      className="cursor-pointer border-b border-gray-50 transition-colors hover:bg-gray-50/50"
                      onClick={() => setDetailViolation(violation)}
                    >
                      <td className="px-6 py-4">
                        {violation.photoURLs.length > 0 ? (
                          <div className="relative">
                            <img
                              src={violation.photoURLs[0]}
                              alt="Violation preview"
                              loading="lazy"
                              className="h-16 w-16 rounded-xl object-cover"
                            />
                            {violation.photoURLs.length > 1 && (
                              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                                {violation.photoURLs.length}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gray-100">
                            <AlertTriangle className="h-6 w-6 text-gray-300" />
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-900">{violation.userName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-700">{violation.type}</p>
                        {violation.description && (
                          <p className="mt-0.5 max-w-[220px] truncate text-xs text-gray-400">
                            {violation.description}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={`https://www.google.com/maps?q=${violation.lat},${violation.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          Xem ban do
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        {violation.address && (
                          <p className="mt-0.5 max-w-[150px] truncate text-xs text-gray-400">
                            {violation.address}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(violation.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${statusCfg.color}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className="flex items-center gap-2"
                          onClick={(event) => event.stopPropagation()}
                        >
                          {violation.status === 'pending' && (
                            <button
                              onClick={() => handleAction('process', violation)}
                              className="rounded-lg p-2 text-amber-600 transition-colors hover:bg-amber-50"
                              title="Đánh dấu đang xử lý"
                            >
                              <Clock className="h-4 w-4" />
                            </button>
                          )}
                          {violation.status !== 'approved' && (
                            <button
                              onClick={() => handleAction('approve', violation)}
                              className="rounded-lg p-2 text-green-600 transition-colors hover:bg-green-50"
                              title="Duyệt (+10 bonus)"
                            >
                              <Award className="h-4 w-4" />
                            </button>
                          )}
                          {violation.status !== 'rejected' && (
                            <button
                              onClick={() => handleAction('reject', violation)}
                              className="rounded-lg p-2 text-rose-600 transition-colors hover:bg-rose-50"
                              title="Từ chối"
                            >
                              <Ban className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleAction('delete', violation)}
                            className="rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                            title="Xoá"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {hasMore && (
            <div className="border-t border-gray-100 p-4 text-center">
              <button
                onClick={() => fetchViolations(false)}
                disabled={loadingMore}
                className="rounded-xl bg-gray-100 px-6 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:opacity-50"
              >
                {loadingMore ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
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

      {detailViolation && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDetailViolation(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between rounded-t-2xl border-b border-gray-100 bg-white px-6 py-4">
              <h3 className="text-lg font-bold text-gray-900">Chi tiet vi pham</h3>
              <button
                onClick={() => setDetailViolation(null)}
                className="rounded-full p-2 transition-colors hover:bg-gray-100"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              {detailViolation.photoURLs.length > 0 && (
                <div
                  className={`grid gap-2 ${
                    detailViolation.photoURLs.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                  }`}
                >
                  {detailViolation.photoURLs.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Violation ${index + 1}`}
                      loading="lazy"
                      className="max-h-[400px] w-full cursor-pointer rounded-xl bg-gray-50 object-contain transition-opacity hover:opacity-90"
                      onClick={() => setLightboxUrl(url)}
                    />
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="mb-1 text-xs text-gray-500">Nguoi bao cao</p>
                  <p className="text-sm font-medium">{detailViolation.userName}</p>
                </div>
                <div>
                  <p className="mb-1 text-xs text-gray-500">Loai vi pham</p>
                  <p className="text-sm font-medium">{detailViolation.type}</p>
                </div>
                <div>
                  <p className="mb-1 text-xs text-gray-500">Thoi gian</p>
                  <p className="text-sm">{formatDate(detailViolation.createdAt)}</p>
                </div>
                <div>
                  <p className="mb-1 text-xs text-gray-500">Trang thai</p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                      STATUS_CONFIG[detailViolation.status].color
                    }`}
                  >
                    {STATUS_CONFIG[detailViolation.status].label}
                  </span>
                </div>
              </div>

              {detailViolation.description && (
                <div>
                  <p className="mb-1 text-xs text-gray-500">Mo ta</p>
                  <p className="text-sm text-gray-700">{detailViolation.description}</p>
                </div>
              )}

              {detailViolation.address && (
                <div>
                  <p className="mb-1 text-xs text-gray-500">Dia chi</p>
                  <p className="text-sm text-gray-700">{detailViolation.address}</p>
                </div>
              )}

              <a
                href={`https://www.google.com/maps?q=${detailViolation.lat},${detailViolation.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100"
              >
                <MapPin className="h-4 w-4" />
                Mo tren Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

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

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white/20 p-2 text-white transition-colors hover:bg-white/30"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxUrl}
            alt="Violation lightbox"
            className="max-h-[90vh] max-w-full rounded-lg object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
