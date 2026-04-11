'use client';

import { useState, useEffect } from 'react';
import TopBar from '@/components/layout/TopBar';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/services/firebaseConfig';
import { collection, query, orderBy, limit, getDocs, doc, onSnapshot } from 'firebase/firestore';

type Tab = 'rewards' | 'leaderboard';

// Mock data for rewards
const mockRewards = [
  { id: '1', title: 'Voucher giảm 50%', description: 'Đổi với 1000 điểm', points: 1000, color: '#22C55E' },
  { id: '2', title: 'Voucher miễn phí 100%', description: 'Đổi với 2000 điểm', points: 2000, color: '#3B82F6' },
  { id: '3', title: 'Túi vải EcoSort', description: 'Đổi với 500 điểm', points: 500, color: '#8B5CF6' },
];

interface LeaderboardUser {
  rank: number;
  name: string;
  points: number;
  avatar: string;
  uid: string;
}

export default function RewardsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('rewards');
  const { user } = useAuth();
  
  const [userPoints, setUserPoints] = useState<number>(0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(true);

  // Fetch real points
  useEffect(() => {
    if (!user) {
      setUserPoints(0);
      return;
    }
    const unsub = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
      if (docSnap.exists() && docSnap.data().totalPoints !== undefined) {
        setUserPoints(docSnap.data().totalPoints);
      }
    });
    return () => unsub();
  }, [user]);

  // Fetch leaderboard
  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setIsLoadingLeaderboard(true);
        const usersRef = collection(db, 'users');
        const q = query(usersRef, orderBy('totalPoints', 'desc'), limit(10));
        const querySnapshot = await getDocs(q);
        
        const fetchedLeaderboard: LeaderboardUser[] = [];
        let rank = 1;
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          fetchedLeaderboard.push({
            rank: rank++,
            name: data.displayName || 'Người dùng ẩn danh',
            points: data.totalPoints || 0,
            avatar: data.photoURL || '\uD83D\uDC64',
            uid: data.uid
          });
        });
        
        setLeaderboard(fetchedLeaderboard);
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
      } finally {
        setIsLoadingLeaderboard(false);
      }
    };
    
    fetchLeaderboard();
  }, []);

  const userRankIndex = leaderboard.findIndex(u => u.uid === user?.uid);
  const userRank = userRankIndex !== -1 ? userRankIndex + 1 : 'N/A';

  return (
    <>
      <TopBar title="Phần thưởng" />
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
              <span aria-hidden="true">&#x1F381;</span> Đổi quà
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
              <span aria-hidden="true">&#x1F3C6;</span> Bảng xếp hạng
            </button>
          </div>

          {activeTab === 'rewards' ? (
            /* Rewards Section */
            <div id="tabpanel-rewards" role="tabpanel" aria-labelledby="tab-rewards">
              {/* User Points */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 mb-6 text-white">
                <p className="text-sm opacity-80">Điểm tích lũy của bạn</p>
                <p className="text-3xl font-bold">{userPoints.toLocaleString()} <span className="text-lg">điểm</span></p>
                <p className="text-xs opacity-80 mt-1">Đổi điểm lấy quà tặng hấp dẫn</p>
              </div>

              {/* Rewards List */}
              <h3 className="text-base font-bold text-gray-800 mb-3">Đổi quà</h3>
              <div className="space-y-3">
                {mockRewards.map((reward) => {
                  const canRedeem = userPoints >= reward.points;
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
                        aria-label={`Đổi ${reward.title} với ${reward.points} điểm${!canRedeem ? ' - chưa đủ điểm' : ''}`}
                        className="px-4 py-2 rounded-full text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ backgroundColor: reward.color }}
                      >
                        {reward.points.toLocaleString()} đ
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Leaderboard Section */
            <div id="tabpanel-leaderboard" role="tabpanel" aria-labelledby="tab-leaderboard">
              {isLoadingLeaderboard ? (
                <div className="text-center py-10 text-gray-500">Đang tải bảng xếp hạng...</div>
              ) : leaderboard.length === 0 ? (
                <div className="text-center py-10 text-gray-500">Chưa có dữ liệu.</div>
              ) : (
                <>
                  {/* Top 3 */}
                  <div className="flex items-end justify-center gap-3 mb-6">
                    {/* 2nd place */}
                    {leaderboard[1] && (
                      <div className="text-center w-1/3">
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden mb-1 mx-auto">
                          {leaderboard[1].avatar.startsWith('http') ? (
                            <img src={leaderboard[1].avatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-3xl">{leaderboard[1].avatar}</span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-gray-700 truncate px-1">{leaderboard[1].name}</p>
                        <p className="text-xs text-gray-500">{leaderboard[1].points.toLocaleString()} đ</p>
                      </div>
                    )}
                    {/* 1st place */}
                    {leaderboard[0] && (
                      <div className="text-center w-1/3">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center overflow-hidden mb-1 mx-auto shadow-lg p-1">
                          <div className="w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center">
                            {leaderboard[0].avatar.startsWith('http') ? (
                              <img src={leaderboard[0].avatar} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-4xl">{leaderboard[0].avatar}</span>
                            )}
                          </div>
                        </div>
                        <p className="text-sm font-bold text-gray-800 truncate px-1">{leaderboard[0].name}</p>
                        <p className="text-xs text-gray-500">{leaderboard[0].points.toLocaleString()} đ</p>
                      </div>
                    )}
                    {/* 3rd place */}
                    {leaderboard[2] && (
                      <div className="text-center w-1/3">
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden mb-1 mx-auto">
                          {leaderboard[2].avatar.startsWith('http') ? (
                            <img src={leaderboard[2].avatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-3xl">{leaderboard[2].avatar}</span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-gray-700 truncate px-1">{leaderboard[2].name}</p>
                        <p className="text-xs text-gray-500">{leaderboard[2].points.toLocaleString()} đ</p>
                      </div>
                    )}
                  </div>

                  {/* Rest of leaderboard */}
                  {leaderboard.length > 3 && (
                    <>
                      <h3 className="text-base font-bold text-gray-800 mb-3">Bảng xếp hạng</h3>
                      <div className="space-y-2">
                        {leaderboard.slice(3).map((u) => (
                          <div
                            key={u.rank}
                            className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3"
                          >
                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
                              {u.rank}
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden text-xl">
                              {u.avatar.startsWith('http') ? (
                                <img src={u.avatar} alt="" className="w-full h-full object-cover" />
                              ) : (
                                u.avatar
                              )}
                            </div>
                            <div className="flex-1 overflow-hidden">
                              <p className="font-semibold text-gray-800 truncate">{u.name}</p>
                            </div>
                            <p className="font-bold text-green-600">{u.points.toLocaleString()} đ</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* User's rank */}
                  {user && (
                    <div className="mt-4 bg-green-50 rounded-xl p-4 border border-green-200">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-sm font-bold text-green-600">
                          {userRank}
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                          {user.photoURL ? (
                            <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                          ) : (
                            '\uD83D\uDC64'
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">Bạn</p>
                        </div>
                        <p className="font-bold text-green-600">{userPoints.toLocaleString()} đ</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
