'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, ChevronDown, Shield, User, Loader2, Users as UsersIcon, RefreshCw } from 'lucide-react';
import {
  getAllUsers,
  updateUserRole,
  UserData,
  PaginatedResult,
} from '@/services/adminService';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';

const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearchQuery, setAppliedSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'admin' | 'user' | ''>('');
  const lastVisibleRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);

  // Confirm dialog state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<{ userId: string; name: string; newRole: 'admin' | 'user' } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const fetchUsers = useCallback(async (reset = true) => {
    if (reset) {
      setLoading(true);
      lastVisibleRef.current = null;
    } else {
      setLoadingMore(true);
    }
    setError(null);

    try {
      const cursor = reset ? null : lastVisibleRef.current;
      const result: PaginatedResult<UserData> = await getAllUsers(
        cursor,
        appliedSearchQuery || undefined,
        filterRole || undefined
      );

      if (reset) {
        setUsers(result.data);
      } else {
        setUsers((prev) => [...prev, ...result.data]);
      }
      lastVisibleRef.current = result.lastVisible;
      setHasMore(result.hasMore);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError('Không thể tải danh sách người dùng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [appliedSearchQuery, filterRole]);

  useEffect(() => {
    fetchUsers(true);
  }, [fetchUsers]);

  const handleSearch = () => {
    const nextSearch = searchQuery.trim();
    if (nextSearch === appliedSearchQuery) {
      fetchUsers(true);
      return;
    }
    setAppliedSearchQuery(nextSearch);
  };

  const handleRoleChange = (userId: string, name: string, newRole: 'admin' | 'user') => {
    setConfirmTarget({ userId, name, newRole });
    setConfirmOpen(true);
  };

  const executeRoleChange = async () => {
    if (!confirmTarget) return;
    setConfirmLoading(true);
    try {
      await updateUserRole(confirmTarget.userId, confirmTarget.newRole);
      // Update local state
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === confirmTarget.userId ? { ...u, role: confirmTarget.newRole } : u
        )
      );
      setConfirmOpen(false);
      setConfirmTarget(null);
    } catch (err) {
      console.error('Failed to update role:', err);
      alert('Không thể cập nhật quyền. Vui lòng thử lại.');
    } finally {
      setConfirmLoading(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: VIETNAM_TIMEZONE,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý người dùng</h1>
          <p className="text-sm text-gray-500 mt-1">
            {users.length} người dùng{hasMore ? '+' : ''}
          </p>
        </div>
        <button
          onClick={() => fetchUsers(true)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm theo email hoặc tên..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value as '' | 'admin' | 'user')}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">Tất cả quyền</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
        <button
          onClick={handleSearch}
          className="px-6 py-2.5 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 transition-colors"
        >
          Tìm kiếm
        </button>
      </div>

      {appliedSearchQuery && (
        <p className="text-xs text-amber-600 -mt-1">
          Chỉ tìm trong {users.length} người dùng đã tải. Xóa từ khóa tìm kiếm để tiếp tục tải thêm.
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => fetchUsers(true)} className="text-red-700 font-medium underline">
            Thử lại
          </button>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-b border-gray-50 animate-pulse">
              <div className="w-10 h-10 bg-gray-200 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-32" />
                <div className="h-3 bg-gray-100 rounded w-48" />
              </div>
              <div className="h-4 bg-gray-200 rounded w-16" />
            </div>
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <UsersIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-1">Chưa có người dùng</h3>
          <p className="text-sm text-gray-400">Không tìm thấy kết quả phù hợp</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Người dùng
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Điểm
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Số lần quét
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    CO₂
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Ngày tham gia
                  </th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Quyền
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.uid}
                    className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {user.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt=""
                            className="w-10 h-10 rounded-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium text-gray-900">{user.displayName}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {user.totalPoints.toLocaleString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{user.totalScans}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {user.totalCO2Saved.toFixed(2)} kg
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(user.createdAt)}</td>
                    <td className="px-6 py-4">
                      <div className="relative">
                        <select
                          value={user.role}
                          onChange={(e) =>
                            handleRoleChange(
                              user.uid,
                              user.displayName,
                              e.target.value as 'admin' | 'user'
                            )
                          }
                          className={`appearance-none pl-8 pr-8 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-500 ${
                            user.role === 'admin'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-gray-50 text-gray-600 border-gray-200'
                          }`}
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                          {user.role === 'admin' ? (
                            <Shield className="w-3.5 h-3.5 text-green-600" />
                          ) : (
                            <User className="w-3.5 h-3.5 text-gray-400" />
                          )}
                        </div>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="p-4 text-center border-t border-gray-100">
              <button
                onClick={() => fetchUsers(false)}
                disabled={loadingMore || !!appliedSearchQuery}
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

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title={
          confirmTarget?.newRole === 'admin'
            ? 'Cấp quyền Admin'
            : 'Thu hồi quyền Admin'
        }
        message={
          confirmTarget?.newRole === 'admin'
            ? `Bạn chắc chắn muốn cấp quyền Admin cho "${confirmTarget?.name}"? Người dùng này sẽ có toàn quyền quản trị hệ thống.`
            : `Bạn chắc chắn muốn thu hồi quyền Admin của "${confirmTarget?.name}"? Người dùng này sẽ trở thành User thông thường.`
        }
        confirmLabel="Xác nhận"
        variant={confirmTarget?.newRole === 'admin' ? 'info' : 'warning'}
        onConfirm={executeRoleChange}
        onCancel={() => {
          setConfirmOpen(false);
          setConfirmTarget(null);
        }}
        isLoading={confirmLoading}
      />
    </div>
  );
}
