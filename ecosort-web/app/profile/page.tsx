'use client';

import { useState, useEffect } from 'react';
import TopBar from '@/components/layout/TopBar';

type Tab = 'history' | 'points' | 'competitions';

interface ScanHistoryItem {
  id: string;
  imageUrl: string;
  result: string;
  category: string;
  timestamp: string;
  points: number;
}

interface PointsHistoryItem {
  id: string;
  type: 'earned' | 'redeemed';
  amount: number;
  description: string;
  timestamp: string;
}

interface CompetitionItem {
  id: string;
  name: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  rank?: number;
  date: string;
}

// Mock data
const mockScanHistory: ScanHistoryItem[] = [
  { id: '1', imageUrl: '', result: 'Tái chế - Chai nhựa', category: 'recyclable', timestamp: '2024-01-15 10:30', points: 10 },
  { id: '2', imageUrl: '', result: 'Hữu cơ - Thực phẩm', category: 'organic', timestamp: '2024-01-14 15:45', points: 15 },
  { id: '3', imageUrl: '', result: 'Rác thông thường', category: 'general', timestamp: '2024-01-13 09:00', points: 5 },
];

const mockPointsHistory: PointsHistoryItem[] = [
  { id: '1', type: 'earned', amount: 10, description: 'Quét chai nhựa', timestamp: '2024-01-15 10:30' },
  { id: '2', type: 'earned', amount: 15, description: 'Quét thực phẩm', timestamp: '2024-01-14 15:45' },
  { id: '3', type: 'earned', amount: 5, description: 'Quét rác thường', timestamp: '2024-01-13 09:00' },
  { id: '4', type: 'redeemed', amount: -100, description: 'Đổi voucher 10%', timestamp: '2024-01-10 12:00' },
];

const mockCompetitions: CompetitionItem[] = [
  { id: '1', name: 'Phân loại rác tháng 1', status: 'completed', rank: 5, date: '2024-01-01 - 2024-01-31' },
  { id: '2', name: 'Phân loại rác tháng 2', status: 'ongoing', date: '2024-02-01 - 2024-02-29' },
  { id: '3', name: 'Chiến dịch xanh Hải Phòng', status: 'upcoming', date: '2024-03-01 - 2024-03-31' },
];

const categoryColors: Record<string, string> = {
  recyclable: '#3B82F6',
  organic: '#22C55E',
  general: '#6B7280',
  hazardous: '#EF4444',
  electronic: '#F97316',
  bulky: '#8B5CF6',
};

const categoryIcons: Record<string, string> = {
  recyclable: '♻️',
  organic: '🟢',
  general: '⚫',
  hazardous: '☢️',
  electronic: '📱',
  bulky: '🔵',
};

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<Tab>('history');
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    // Load from localStorage (simulated with mock data for now)
    setScanHistory(mockScanHistory);
    setTotalPoints(2500);
  }, []);

  return (
    <>
      <TopBar title="Hồ sơ" />
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 pb-20">
          {/* User Info Card */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 mb-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl">
                👤
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold">Người dùng EcoSort</p>
                <p className="text-sm opacity-80">Hải Phòng</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{totalPoints.toLocaleString()}</p>
                <p className="text-xs opacity-80">điểm</p>
              </div>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6" role="tablist" aria-label="Hồ sơ">
            <button
              onClick={() => setActiveTab('history')}
              role="tab"
              aria-selected={activeTab === 'history'}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'history' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">📷</span> Lịch sử quét
            </button>
            <button
              onClick={() => setActiveTab('points')}
              role="tab"
              aria-selected={activeTab === 'points'}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'points' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">💰</span> Điểm thưởng
            </button>
            <button
              onClick={() => setActiveTab('competitions')}
              role="tab"
              aria-selected={activeTab === 'competitions'}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'competitions' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">🏆</span> Cuộc thi
            </button>
          </div>

          {/* Scan History Tab */}
          {activeTab === 'history' && (
            <div>
              <h3 className="text-base font-bold text-gray-800 mb-3">Lịch sử quét gần đây</h3>
              {scanHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-4xl mb-2" aria-hidden="true">📷</p>
                  <p>Chưa có lịch sử quét</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {scanHistory.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: categoryColors[item.category] + '20' }}
                      >
                        {categoryIcons[item.category] || '📷'}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{item.result}</p>
                        <p className="text-xs text-gray-500">{item.timestamp}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">+{item.points}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Points History Tab */}
          {activeTab === 'points' && (
            <div>
              <h3 className="text-base font-bold text-gray-800 mb-3">Lịch sử điểm thưởng</h3>
              <div className="space-y-2">
                {mockPointsHistory.map((item) => (
                  <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                      item.type === 'earned' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {item.type === 'earned' ? '💰' : '🎁'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{item.description}</p>
                      <p className="text-xs text-gray-500">{item.timestamp}</p>
                    </div>
                    <div className={`font-bold ${item.type === 'earned' ? 'text-green-600' : 'text-red-600'}`}>
                      {item.type === 'earned' ? '+' : ''}{item.amount}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Competitions Tab */}
          {activeTab === 'competitions' && (
            <div>
              <h3 className="text-base font-bold text-gray-800 mb-3">Cuộc thi đã tham gia</h3>
              <div className="space-y-3">
                {mockCompetitions.map((comp) => (
                  <div key={comp.id} className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        comp.status === 'completed' ? 'bg-green-100 text-green-600' :
                        comp.status === 'ongoing' ? 'bg-blue-100 text-blue-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {comp.status === 'completed' ? '✅' : comp.status === 'ongoing' ? '🔥' : '📅'}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{comp.name}</p>
                        <p className="text-xs text-gray-500">{comp.date}</p>
                      </div>
                      {comp.rank && (
                        <div className="text-2xl">
                          {comp.rank === 1 ? '🥇' : comp.rank === 2 ? '🥈' : comp.rank === 3 ? '🥉' : `#${comp.rank}`}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        comp.status === 'completed' ? 'bg-green-100 text-green-600' :
                        comp.status === 'ongoing' ? 'bg-blue-100 text-blue-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {comp.status === 'completed' ? 'Hoàn thành' :
                         comp.status === 'ongoing' ? 'Đang diễn ra' : 'Sắp diễn ra'}
                      </span>
                      {comp.rank && (
                        <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-600">
                          Hạng {comp.rank}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
