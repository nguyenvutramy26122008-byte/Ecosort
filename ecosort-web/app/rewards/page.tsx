'use client';

import { useState } from 'react';
import TopBar from '@/components/layout/TopBar';

type Tab = 'rewards' | 'leaderboard';

// Mock data for rewards
const mockRewards = [
  { id: '1', title: 'Voucher 50% giảm giá', description: 'Khi đổi 1000 điểm', points: 1000, color: '#22C55E' },
  { id: '2', title: 'Voucher 100% miễn phí', description: 'Khi đổi 2000 điểm', points: 2000, color: '#3B82F6' },
  { id: '3', title: 'Túi vải EcoSort', description: 'Khi đổi 500 điểm', points: 500, color: '#8B5CF6' },
];

// Mock data for leaderboard
const mockLeaderboard = [
  { rank: 1, name: 'Nguyễn Văn A', points: 12500, avatar: '🥇' },
  { rank: 2, name: 'Trần Thị B', points: 11200, avatar: '🥈' },
  { rank: 3, name: 'Lê Văn C', points: 10800, avatar: '🥉' },
  { rank: 4, name: 'Phạm Thị D', points: 9500, avatar: '👤' },
  { rank: 5, name: 'Hoàng Văn E', points: 8900, avatar: '👤' },
];

export default function RewardsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('rewards');

  return (
    <>
      <TopBar title="Phần thưởng" />
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 pb-20">
          {/* Tab Switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6" role="tablist" aria-label="Phần thưởng">
            <button
              onClick={() => setActiveTab('rewards')}
              role="tab"
              aria-selected={activeTab === 'rewards'}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'rewards' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">🎁</span> Đổi quà
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              role="tab"
              aria-selected={activeTab === 'leaderboard'}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'leaderboard' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">🏆</span> BXH
            </button>
          </div>

          {activeTab === 'rewards' ? (
            /* Rewards Section */
            <div>
              {/* User Points */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 mb-6 text-white">
                <p className="text-sm opacity-80">Điểm tích lũy của bạn</p>
                <p className="text-3xl font-bold">2,500 <span className="text-lg">điểm</span></p>
                <p className="text-xs opacity-80 mt-1">Tương đương voucher 25%</p>
              </div>

              {/* Rewards List */}
              <h3 className="text-base font-bold text-gray-800 mb-3">Đổi quà</h3>
              <div className="space-y-3">
                {mockRewards.map((reward) => (
                  <div
                    key={reward.id}
                    className="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: reward.color + '20' }}
                      >
                        🎁
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{reward.title}</p>
                        <p className="text-sm text-gray-500">{reward.description}</p>
                      </div>
                    </div>
                    <button
                      className="px-4 py-2 rounded-full text-sm font-semibold text-white"
                      style={{ backgroundColor: reward.color }}
                    >
                      {reward.points.toLocaleString()} đ
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Leaderboard Section */
            <div>
              {/* Top 3 */}
              <div className="flex items-end justify-center gap-3 mb-6">
                {/* 2nd place */}
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-3xl mb-1 mx-auto">
                    {mockLeaderboard[1].avatar}
                  </div>
                  <p className="text-sm font-semibold text-gray-700">{mockLeaderboard[1].name}</p>
                  <p className="text-xs text-gray-500">{mockLeaderboard[1].points.toLocaleString()} đ</p>
                </div>
                {/* 1st place */}
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-4xl mb-1 mx-auto shadow-lg">
                    {mockLeaderboard[0].avatar}
                  </div>
                  <p className="text-sm font-bold text-gray-800">{mockLeaderboard[0].name}</p>
                  <p className="text-xs text-gray-500">{mockLeaderboard[0].points.toLocaleString()} đ</p>
                </div>
                {/* 3rd place */}
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-3xl mb-1 mx-auto">
                    {mockLeaderboard[2].avatar}
                  </div>
                  <p className="text-sm font-semibold text-gray-700">{mockLeaderboard[2].name}</p>
                  <p className="text-xs text-gray-500">{mockLeaderboard[2].points.toLocaleString()} đ</p>
                </div>
              </div>

              {/* Rest of leaderboard */}
              <h3 className="text-base font-bold text-gray-800 mb-3">Bảng xếp hạng</h3>
              <div className="space-y-2">
                {mockLeaderboard.slice(3).map((user) => (
                  <div
                    key={user.rank}
                    className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
                      {user.rank}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      {user.avatar}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{user.name}</p>
                    </div>
                    <p className="font-bold text-green-600">{user.points.toLocaleString()} đ</p>
                  </div>
                ))}
              </div>

              {/* User's rank */}
              <div className="mt-4 bg-green-50 rounded-xl p-4 border border-green-200">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-sm font-bold text-green-600">
                    12
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    👤
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">Bạn</p>
                  </div>
                  <p className="font-bold text-green-600">2,500 đ</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
