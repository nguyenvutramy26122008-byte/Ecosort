'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Leaf,
  AlertTriangle,
  Award,
  TrendingUp,
  Activity,
  Trophy,
  ArrowRight,
  Loader2,
  Upload,
  CheckCircle2,
  Recycle,
} from 'lucide-react';
import {
  getGlobalStats,
  getCategoryDistribution,
  getDailyScanStats,
  getUserGrowthStats,
  getLeaderboardForAdmin,
  getBadgeDistribution,
  migrateBase64ImagesToStorage,
  GlobalStats,
  CategoryStat,
  DailyStat,
  MonthlyStat,
  AdminLeaderboardEntry,
  BadgeDistribution,
  MigrationResult,
} from '@/services/adminService';
import { WASTE_COLORS } from '@/constants/wasteCategories';
import { getTierEmoji } from '@/components/ui/PointTiersModal';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from 'recharts';

const CATEGORY_LABELS: Record<string, string> = {
  recyclable: 'Tái chế',
  organic: 'Hữu cơ',
  general: 'Thông thường',
  hazardous: 'Nguy hại',
  electronic: 'Điện tử',
  medical: 'Y tế',
};

const TIER_COLORS: Record<string, string> = {
  'mam-xanh': '#10b981',
  'ban-xanh': '#22c55e',
  'chien-binh': '#3b82f6',
  'anh-hung': '#f59e0b',
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [categoryData, setCategoryData] = useState<CategoryStat[]>([]);
  const [dailyData, setDailyData] = useState<DailyStat[]>([]);
  const [growthData, setGrowthData] = useState<MonthlyStat[]>([]);
  const [topUsers, setTopUsers] = useState<AdminLeaderboardEntry[]>([]);
  const [badges, setBadges] = useState<BadgeDistribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [migrating, setMigrating] = useState(false);
  const [migrationResult, setMigrationResult] = useState<MigrationResult | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsResult, catResult, dailyResult, growthResult, top5, badgeDist] =
        await Promise.all([
          getGlobalStats(),
          getCategoryDistribution(),
          getDailyScanStats(7),
          getUserGrowthStats(6),
          getLeaderboardForAdmin('totalPoints', 5),
          getBadgeDistribution(),
        ]);
      setStats(statsResult);
      setCategoryData(catResult);
      setDailyData(dailyResult);
      setGrowthData(growthResult);
      setTopUsers(top5);
      setBadges(badgeDist);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError('Không thể tải dữ liệu. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleMigrate = async () => {
    if (migrating) return;
    if (!confirm('Bạn muốn migrate tất cả ảnh base64 sang Firebase Storage?')) return;
    setMigrating(true);
    setMigrationResult(null);
    try {
      const result = await migrateBase64ImagesToStorage();
      setMigrationResult(result);
    } catch (err) {
      console.error('Migration failed:', err);
      setMigrationResult({ total: 0, migrated: 0, errors: 1 });
    } finally {
      setMigrating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Tổng quan</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-3" />
              <div className="h-8 bg-gray-200 rounded w-16" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 h-80 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-32 mb-4" />
              <div className="h-full bg-gray-100 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertTriangle className="w-16 h-16 text-red-400 mb-4" />
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={fetchData}
          className="px-6 py-2.5 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition-colors"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Tổng người dùng',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'bg-blue-500',
      bgLight: 'bg-blue-50',
    },
    {
      label: 'Tổng lượt quét',
      value: stats?.totalScans || 0,
      icon: Recycle,
      color: 'bg-teal-500',
      bgLight: 'bg-teal-50',
    },
    {
      label: 'CO₂ tiết kiệm',
      value: `${(stats?.totalCO2Saved || 0).toFixed(1)} kg`,
      icon: Leaf,
      color: 'bg-green-500',
      bgLight: 'bg-green-50',
    },
    {
      label: 'Báo cáo vi phạm',
      value: stats?.totalViolations || 0,
      icon: AlertTriangle,
      color: 'bg-amber-500',
      bgLight: 'bg-amber-50',
    },
    {
      label: 'Tổng điểm thưởng',
      value: (stats?.totalPoints || 0).toLocaleString('vi-VN'),
      icon: Award,
      color: 'bg-purple-500',
      bgLight: 'bg-purple-50',
    },
  ];

  const pieData = categoryData.map((item) => ({
    name: CATEGORY_LABELS[item.category] || item.category,
    value: item.count,
    color: WASTE_COLORS[item.category] || '#6B7280',
  }));

  const totalBadgeUsers = badges.reduce((sum, b) => sum + b.count, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tổng quan</h1>
          <p className="text-sm text-gray-500 mt-1">Thống kê toàn bộ hệ thống EcoSort</p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <Activity className="w-4 h-4" />
          Làm mới
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-gray-500">{card.label}</span>
                <div className={`p-2 rounded-xl ${card.bgLight}`}>
                  <Icon className={`w-4 h-4 ${card.color.replace('bg-', 'text-')}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Top 5 Users + Badge Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Leaderboard */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              Top 5 người dùng
            </h3>
            <Link
              href="/admin/leaderboard"
              className="flex items-center gap-1 text-sm text-green-600 font-medium hover:text-green-700"
            >
              Xem tất cả <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {topUsers.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Chưa có dữ liệu</p>
            ) : (
              topUsers.map((user, index) => (
                <div
                  key={user.uid}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                    index < 3 ? 'bg-amber-50/50' : 'hover:bg-gray-50'
                  }`}
                >
                  <span className="text-lg w-8 text-center shrink-0">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-gray-100 overflow-hidden shrink-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt=""
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sm">👤</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {user.displayName}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {getTierEmoji(user.tierKey)} {user.tierName}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-900">
                      {user.totalPoints.toLocaleString('vi-VN')}
                    </p>
                    <p className="text-[10px] text-gray-400">điểm</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Badge Distribution */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-500" />
            Phân bố hạng người dùng
          </h3>
          <div className="space-y-4">
            {badges.map((badge) => {
              const pct = totalBadgeUsers > 0 ? (badge.count / totalBadgeUsers) * 100 : 0;
              return (
                <div key={badge.tierKey}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getTierEmoji(badge.tierKey)}</span>
                      <span className="text-sm font-medium text-gray-700">{badge.tierName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">{badge.count}</span>
                      <span className="text-xs text-gray-400">({pct.toFixed(0)}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(pct, 2)}%`,
                        backgroundColor: TIER_COLORS[badge.tierKey],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Migration Tool */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Công cụ quản trị</h4>
            <button
              onClick={handleMigrate}
              disabled={migrating}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
            >
              {migrating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang migrate ảnh...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Migrate ảnh base64 → Storage
                </>
              )}
            </button>
            {migrationResult && (
              <div className="mt-2 p-3 rounded-lg bg-green-50 border border-green-100">
                <div className="flex items-center gap-2 text-sm text-green-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Hoàn tất: {migrationResult.migrated}/{migrationResult.total} ảnh
                    {migrationResult.errors > 0 && ` (${migrationResult.errors} lỗi)`}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart - Category Distribution */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Phân bố loại rác</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} lần`, 'Số lần quét']} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">
              Chưa có dữ liệu quét
            </div>
          )}
        </div>

        {/* Bar Chart - Daily Scans */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Lượt quét 7 ngày gần nhất</h3>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" fontSize={12} tickLine={false} />
                <YAxis fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip
                  formatter={(value) => [`${value} lần`, 'Lượt quét']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                />
                <Bar dataKey="count" fill="#22C55E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">
              Chưa có dữ liệu
            </div>
          )}
        </div>

        {/* Line Chart - User Growth */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            <TrendingUp className="w-5 h-5 inline mr-2 text-green-500" />
            Tăng trưởng người dùng 6 tháng gần nhất
          </h3>
          {growthData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" fontSize={12} tickLine={false} />
                <YAxis fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip
                  formatter={(value) => [`${value} người`, 'Người dùng mới']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Người dùng mới"
                  stroke="#22C55E"
                  strokeWidth={3}
                  dot={{ fill: '#22C55E', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">
              Chưa có dữ liệu
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
