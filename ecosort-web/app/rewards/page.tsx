'use client';

import { useState } from 'react';
import TopBar from '@/components/layout/TopBar';

type Tab = 'rewards' | 'leaderboard';

// Mock data for rewards
const mockRewards = [
  { id: '1', title: 'Voucher 50% discount', description: 'Redeem for 1000 points', points: 1000, color: '#22C55E' },
  { id: '2', title: 'Voucher 100% free', description: 'Redeem for 2000 points', points: 2000, color: '#3B82F6' },
  { id: '3', title: 'EcoSort canvas bag', description: 'Redeem for 500 points', points: 500, color: '#8B5CF6' },
];

// Mock data for leaderboard
const mockLeaderboard = [
  { rank: 1, name: 'Nguyen Van A', points: 12500, avatar: '\uD83E\uDD47' },
  { rank: 2, name: 'Tran Thi B', points: 11200, avatar: '\uD83E\uDD48' },
  { rank: 3, name: 'Le Van C', points: 10800, avatar: '\uD83E\uDD49' },
  { rank: 4, name: 'Pham Thi D', points: 9500, avatar: '\uD83D\uDC64' },
  { rank: 5, name: 'Hoang Van E', points: 8900, avatar: '\uD83D\uDC64' },
];

const MOCK_USER_POINTS = 2500;

export default function RewardsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('rewards');

  return (
    <>
      <TopBar title="Rewards" />
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 pb-20">
          {/* Tab Switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6" role="tablist" aria-label="Rewards">
            <button
              onClick={() => setActiveTab('rewards')}
              role="tab"
              id="tab-rewards"
              aria-selected={activeTab === 'rewards'}
              aria-controls="tabpanel-rewards"
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                activeTab === 'rewards' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">&#x1F381;</span> Redeem
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              role="tab"
              id="tab-leaderboard"
              aria-selected={activeTab === 'leaderboard'}
              aria-controls="tabpanel-leaderboard"
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                activeTab === 'leaderboard' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">&#x1F3C6;</span> Leaderboard
            </button>
          </div>

          {activeTab === 'rewards' ? (
            /* Rewards Section */
            <div id="tabpanel-rewards" role="tabpanel" aria-labelledby="tab-rewards">
              {/* User Points */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 mb-6 text-white">
                <p className="text-sm opacity-80">Your accumulated points</p>
                <p className="text-3xl font-bold">{MOCK_USER_POINTS.toLocaleString()} <span className="text-lg">points</span></p>
                <p className="text-xs opacity-80 mt-1">Equivalent to 25% voucher</p>
              </div>

              {/* Rewards List */}
              <h3 className="text-base font-bold text-gray-800 mb-3">Redeem gifts</h3>
              <div className="space-y-3">
                {mockRewards.map((reward) => {
                  const canRedeem = MOCK_USER_POINTS >= reward.points;
                  return (
                    <div
                      key={reward.id}
                      className="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                          style={{ backgroundColor: reward.color + '20' }}
                        >
                          &#x1F381;
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{reward.title}</p>
                          <p className="text-sm text-gray-500">{reward.description}</p>
                        </div>
                      </div>
                      <button
                        disabled={!canRedeem}
                        aria-label={`Redeem ${reward.title} for ${reward.points} points${!canRedeem ? ' - not enough points' : ''}`}
                        className="px-4 py-2 rounded-full text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ backgroundColor: reward.color }}
                      >
                        {reward.points.toLocaleString()} pts
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Leaderboard Section */
            <div id="tabpanel-leaderboard" role="tabpanel" aria-labelledby="tab-leaderboard">
              {/* Top 3 */}
              <div className="flex items-end justify-center gap-3 mb-6">
                {/* 2nd place */}
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-3xl mb-1 mx-auto">
                    {mockLeaderboard[1].avatar}
                  </div>
                  <p className="text-sm font-semibold text-gray-700">{mockLeaderboard[1].name}</p>
                  <p className="text-xs text-gray-500">{mockLeaderboard[1].points.toLocaleString()} pts</p>
                </div>
                {/* 1st place */}
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-4xl mb-1 mx-auto shadow-lg">
                    {mockLeaderboard[0].avatar}
                  </div>
                  <p className="text-sm font-bold text-gray-800">{mockLeaderboard[0].name}</p>
                  <p className="text-xs text-gray-500">{mockLeaderboard[0].points.toLocaleString()} pts</p>
                </div>
                {/* 3rd place */}
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-3xl mb-1 mx-auto">
                    {mockLeaderboard[2].avatar}
                  </div>
                  <p className="text-sm font-semibold text-gray-700">{mockLeaderboard[2].name}</p>
                  <p className="text-xs text-gray-500">{mockLeaderboard[2].points.toLocaleString()} pts</p>
                </div>
              </div>

              {/* Rest of leaderboard */}
              <h3 className="text-base font-bold text-gray-800 mb-3">Leaderboard</h3>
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
                    <p className="font-bold text-green-600">{user.points.toLocaleString()} pts</p>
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
                    &#x1F464;
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">You</p>
                  </div>
                  <p className="font-bold text-green-600">{MOCK_USER_POINTS.toLocaleString()} pts</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
