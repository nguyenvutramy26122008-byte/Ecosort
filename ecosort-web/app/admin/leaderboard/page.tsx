'use client';

import { useState, useEffect, useCallback } from 'react';
import { Trophy, Loader2, RefreshCw, Medal, Flame, Leaf, ArrowUpDown } from 'lucide-react';
import {
  getLeaderboardForAdmin,
  getBadgeDistribution,
  AdminLeaderboardEntry,
  BadgeDistribution,
} from '@/services/adminService';
import { getTierEmoji } from '@/components/ui/PointTiersModal';

type SortField = 'totalPoints' | 'totalScans' | 'totalCO2Saved';

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'totalPoints', label: 'Tổng điểm' },
  { value: 'totalScans', label: 'Số lần quét' },
  { value: 'totalCO2Saved', label: 'CO₂ tiết kiệm' },
];

const TIER_COLORS: Record<string, string> = {
  'mam-xanh': '#10b981',
  'ban-xanh': '#22c55e',
  'chien-binh': '#3b82f6',
  'anh-hung': '#f59e0b',
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-2xl">🥇</span>;
  if (rank === 2) return <span className="text-2xl">🥈</span>;
  if (rank === 3) return <span className="text-2xl">🥉</span>;
  return (
    <span className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
      {rank}
    </span>
  );
}

export default function AdminLeaderboardPage() {
  const [entries, setEntries] = useState<AdminLeaderboardEntry[]>([]);
  const [badges, setBadges] = useState<BadgeDistribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortField>('totalPoints');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [leaderboard, dist] = await Promise.all([
        getLeaderboardForAdmin(sortBy, 50),
        getBadgeDistribution(),
      ]);
      setEntries(leaderboard);
      setBadges(dist);
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
    } finally {
      setLoading(false);
    }
  }, [sortBy]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalUsers = badges.reduce((sum, b) => sum + b.count, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Trophy className="w-7 h-7 text-amber-500" />
            BXH Người dùng
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Xếp hạng theo hiệu suất hoạt động
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {/* Badge Distribution Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {badges.map((badge) => (
          <div
            key={badge.tierKey}
            className="bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{getTierEmoji(badge.tierKey)}</span>
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: `${TIER_COLORS[badge.tierKey]}15`,
                  color: TIER_COLORS[badge.tierKey],
                }}
              >
                {badge.minPoints}+ đ
              </span>
            </div>
            <p className="text-sm font-semibold text-gray-800">{badge.tierName}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{badge.count}</p>
            <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full transition-all duration-500"
                style={{
                  width: `${totalUsers > 0 ? (badge.count / totalUsers) * 100 : 0}%`,
                  backgroundColor: TIER_COLORS[badge.tierKey],
                }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {totalUsers > 0 ? ((badge.count / totalUsers) * 100).toFixed(0) : 0}% tổng
            </p>
          </div>
        ))}
      </div>

      {/* Sort Controls */}
      <div className="flex items-center gap-3">
        <ArrowUpDown className="w-4 h-4 text-gray-400" />
        <span className="text-sm text-gray-500">Sắp xếp theo:</span>
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setSortBy(opt.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              sortBy === opt.value
                ? 'bg-green-500 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-300 mx-auto" />
          <p className="text-sm text-gray-400 mt-3">Đang tải BXH...</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600">Chưa có dữ liệu</h3>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase w-16">
                    Hạng
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">
                    Người dùng
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">
                    Tier
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">
                    <div className="flex items-center justify-end gap-1">
                      <Medal className="w-3.5 h-3.5" /> Điểm
                    </div>
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">
                    Số scan
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">
                    <div className="flex items-center justify-end gap-1">
                      <Flame className="w-3.5 h-3.5" /> Streak
                    </div>
                  </th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">
                    <div className="flex items-center justify-end gap-1">
                      <Leaf className="w-3.5 h-3.5" /> CO₂
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, index) => (
                  <tr
                    key={entry.uid}
                    className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${
                      index < 3 ? 'bg-amber-50/30' : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-center">
                      <RankBadge rank={index + 1} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gray-100 overflow-hidden shrink-0">
                          {entry.photoURL ? (
                            <img
                              src={entry.photoURL}
                              alt=""
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-lg">
                              👤
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {entry.displayName}
                          </p>
                          <p className="text-xs text-gray-400 truncate">{entry.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={{
                          backgroundColor: `${TIER_COLORS[entry.tierKey]}15`,
                          color: TIER_COLORS[entry.tierKey],
                        }}
                      >
                        {getTierEmoji(entry.tierKey)} {entry.tierName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm font-bold text-gray-900">
                        {entry.totalPoints.toLocaleString('vi-VN')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-gray-600">
                      {entry.totalScans}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`text-sm font-medium ${entry.currentStreak > 0 ? 'text-orange-500' : 'text-gray-400'}`}>
                        {entry.currentStreak}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-gray-600">
                      {entry.totalCO2Saved.toFixed(3)} kg
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
