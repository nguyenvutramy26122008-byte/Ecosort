'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  createAlert,
  getAllAlerts,
  updateAlert,
  deleteAlert,
  ALERT_TYPES,
  SEVERITY_CONFIG,
  type Alert,
} from '@/services/alertService';
import { useAuth } from '@/hooks/useAuth';

export default function AdminAlertsPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<Alert['type']>('pollution');
  const [severity, setSeverity] = useState<Alert['severity']>('warning');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [radiusMeters, setRadiusMeters] = useState('500');
  const [expiresInDays, setExpiresInDays] = useState('');

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllAlerts();
      setAlerts(data);
    } catch (err) {
      console.error('Failed to load alerts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setType('pollution');
    setSeverity('warning');
    setLat('');
    setLng('');
    setRadiusMeters('500');
    setExpiresInDays('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (alert: Alert) => {
    setTitle(alert.title);
    setDescription(alert.description);
    setType(alert.type);
    setSeverity(alert.severity);
    setLat(String(alert.lat));
    setLng(String(alert.lng));
    setRadiusMeters(String(alert.radiusMeters));
    setExpiresInDays('');
    setEditingId(alert.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    const radius = parseInt(radiusMeters, 10);

    if (isNaN(latNum) || isNaN(lngNum) || isNaN(radius)) {
      alert('Vui lòng nhập đúng tọa độ và bán kính');
      return;
    }

    setSaving(true);
    try {
      const expiresAt = expiresInDays
        ? Date.now() + parseInt(expiresInDays, 10) * 24 * 60 * 60 * 1000
        : null;

      if (editingId) {
        await updateAlert(editingId, {
          title,
          description,
          type,
          severity,
          lat: latNum,
          lng: lngNum,
          radiusMeters: radius,
          expiresAt,
        });
      } else {
        await createAlert({
          title,
          description,
          type,
          severity,
          lat: latNum,
          lng: lngNum,
          radiusMeters: radius,
          active: true,
          expiresAt,
          createdBy: user.uid,
        });
      }
      resetForm();
      await loadAlerts();
    } catch (err) {
      console.error('Failed to save alert:', err);
      alert('Lỗi khi lưu cảnh báo');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (a: Alert) => {
    try {
      await updateAlert(a.id, { active: !a.active });
      await loadAlerts();
    } catch (err) {
      console.error('Failed to toggle alert:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Xóa cảnh báo này?')) return;
    try {
      await deleteAlert(id);
      await loadAlerts();
    } catch (err) {
      console.error('Failed to delete alert:', err);
    }
  };

  const formatDate = (ms: number) =>
    new Date(ms).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cảnh báo khu vực</h1>
          <p className="text-sm text-gray-500 mt-1">
            Quản lý vùng cảnh báo hiển thị trên bản đồ cộng đồng
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="px-4 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors flex items-center gap-2"
        >
          <span className="text-lg">+</span> Tạo cảnh báo
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            {editingId ? '✏️ Chỉnh sửa cảnh báo' : '🚨 Tạo cảnh báo mới'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="VD: Khu vực ô nhiễm nặng"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loại cảnh báo</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as Alert['type'])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {ALERT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.icon} {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả chi tiết về tình trạng khu vực..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vĩ độ (lat) *</label>
                <input
                  type="number"
                  step="any"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  required
                  placeholder="20.8449"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kinh độ (lng) *</label>
                <input
                  type="number"
                  step="any"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  required
                  placeholder="106.6881"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bán kính (m) *</label>
                <input
                  type="number"
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(e.target.value)}
                  required
                  min={100}
                  max={5000}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hết hạn (ngày)</label>
                <input
                  type="number"
                  value={expiresInDays}
                  onChange={(e) => setExpiresInDays(e.target.value)}
                  placeholder="Vĩnh viễn"
                  min={1}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mức độ</label>
              <div className="flex gap-3">
                {(Object.entries(SEVERITY_CONFIG) as [Alert['severity'], typeof SEVERITY_CONFIG['info']][]).map(
                  ([key, cfg]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSeverity(key)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                        severity === key
                          ? 'text-white'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                      }`}
                      style={severity === key ? { backgroundColor: cfg.color, borderColor: cfg.color } : {}}
                    >
                      {cfg.label}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Đang lưu...' : editingId ? 'Cập nhật' : 'Tạo cảnh báo'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Alerts list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl">
          <p className="text-4xl mb-3">🗺️</p>
          <p className="text-gray-500">Chưa có cảnh báo nào</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((a) => {
            const typeCfg = ALERT_TYPES.find((t) => t.value === a.type);
            const severityCfg = SEVERITY_CONFIG[a.severity];
            const isExpired = a.expiresAt ? a.expiresAt < Date.now() : false;

            return (
              <div
                key={a.id}
                className={`bg-white rounded-2xl shadow-sm border p-5 transition-all ${
                  !a.active || isExpired ? 'opacity-60 border-gray-200' : 'border-gray-100'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{typeCfg?.icon || '⚠️'}</span>
                      <h3 className="font-semibold text-gray-900">{a.title}</h3>
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-full text-white font-medium"
                        style={{ backgroundColor: severityCfg.color }}
                      >
                        {severityCfg.label}
                      </span>
                      {(!a.active || isExpired) && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-500 font-medium">
                          {isExpired ? 'Hết hạn' : 'Tắt'}
                        </span>
                      )}
                    </div>
                    {a.description && (
                      <p className="text-sm text-gray-600 mb-2">{a.description}</p>
                    )}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
                      <span>📍 {a.lat.toFixed(4)}, {a.lng.toFixed(4)}</span>
                      <span>📏 {a.radiusMeters}m</span>
                      <span>📅 {formatDate(a.createdAt)}</span>
                      {a.expiresAt && <span>⏰ Hết hạn: {formatDate(a.expiresAt)}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleToggleActive(a)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        a.active
                          ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {a.active ? 'Tắt' : 'Bật'}
                    </button>
                    <button
                      onClick={() => handleEdit(a)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
