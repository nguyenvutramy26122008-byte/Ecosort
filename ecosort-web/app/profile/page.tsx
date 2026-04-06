'use client';

import { useState } from 'react';
import Link from 'next/link';
import TopBar from '@/components/layout/TopBar';
import GreenImpactCard from '@/components/scan/GreenImpactCard';
import { clearScanHistory } from '@/services/scanHistoryService';
import { useScanStore } from '@/store/scanStore';
import { WASTE_COLORS, CATEGORY_ICONS } from '@/constants/wasteCategories';

type Tab = 'history' | 'points' | 'competitions';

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

// Mock data for points and competitions (not yet implemented)
const mockPointsHistory: PointsHistoryItem[] = [
  { id: '1', type: 'earned', amount: 10, description: 'Quét chai nhựa', timestamp: '2024-01-15 10:30' },
  { id: '2', type: 'earned', amount: 15, description: 'Quét rác thực phẩm', timestamp: '2024-01-14 15:45' },
  { id: '3', type: 'earned', amount: 5, description: 'Quét rác thông thường', timestamp: '2024-01-13 09:00' },
  { id: '4', type: 'redeemed', amount: -100, description: 'Đổi voucher 10%', timestamp: '2024-01-10 12:00' },
];

const mockCompetitions: CompetitionItem[] = [
  { id: '1', name: 'Phân loại rác tháng 1', status: 'completed', rank: 5, date: '2024-01-01 - 2024-01-31' },
  { id: '2', name: 'Phân loại rác tháng 2', status: 'ongoing', date: '2024-02-01 - 2024-02-29' },
  { id: '3', name: 'Chiến dịch Xanh Hải Phòng', status: 'upcoming', date: '2024-03-01 - 2024-03-31' },
];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<Tab>('history');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Use Zustand store directly for scan history
  const scanHistory = useScanStore((s) => s.scanHistory);
  const setScanHistory = useScanStore((s) => s.setScanHistory);
  const totalPoints = scanHistory.length * 10;

  const handleClearHistory = () => {
    clearScanHistory();
    setScanHistory([]);
    setShowClearConfirm(false);
  };

  return (
    <>
      <TopBar title="Hồ sơ" />
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 pb-20">
          {/* User Info Card */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 mb-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl">
                &#x1F464;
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

          {/* Green Impact Card */}
          <GreenImpactCard />

          {/* Tab Switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6" role="tablist" aria-label="Hồ sơ">
            <button
              onClick={() => setActiveTab('history')}
              role="tab"
              id="tab-history"
              aria-selected={activeTab === 'history'}
              aria-controls="tabpanel-history"
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                activeTab === 'history' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">&#x1F4F7;</span> Lịch sử
            </button>
            <button
              onClick={() => setActiveTab('points')}
              role="tab"
              id="tab-points"
              aria-selected={activeTab === 'points'}
              aria-controls="tabpanel-points"
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                activeTab === 'points' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">&#x1F4B0;</span> Điểm
            </button>
            <button
              onClick={() => setActiveTab('competitions')}
              role="tab"
              id="tab-competitions"
              aria-selected={activeTab === 'competitions'}
              aria-controls="tabpanel-competitions"
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                activeTab === 'competitions' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
              }`}
            >
              <span aria-hidden="true">&#x1F3C6;</span> Thi đấu
            </button>
          </div>

          {/* Scan History Tab */}
          {activeTab === 'history' && (
            <div id="tabpanel-history" role="tabpanel" aria-labelledby="tab-history">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-gray-800">Lịch sử quét gần đây</h3>
                {scanHistory.length > 0 && (
                  <button
                    onClick={() => setShowClearConfirm(true)}
                    className="text-xs text-red-500 hover:text-red-600 font-medium"
                  >
                    Xóa lịch sử
                  </button>
                )}
              </div>
              {scanHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-4xl mb-2" aria-hidden="true">&#x1F4F7;</p>
                  <p className="mb-4">Chưa có lịch sử quét</p>
                  <Link
                    href="/scan"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Bắt đầu quét
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {scanHistory.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl overflow-hidden"
                        style={{ backgroundColor: (WASTE_COLORS[item.category] || '#6B7280') + '20' }}
                      >
                        {item.imageDataUrl ? (
                          <img
                            src={item.imageDataUrl}
                            alt={item.wasteType}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <span className={item.imageDataUrl ? 'hidden' : ''}>
                          {CATEGORY_ICONS[item.category] || '\uD83D\uDCF7'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{item.wasteType}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(item.timestamp).toLocaleString('vi-VN')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">+10</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Points History Tab */}
          {activeTab === 'points' && (
            <div id="tabpanel-points" role="tabpanel" aria-labelledby="tab-points">
              <h3 className="text-base font-bold text-gray-800 mb-3">Lịch sử điểm</h3>
              <div className="space-y-2">
                {mockPointsHistory.map((item) => (
                  <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                      item.type === 'earned' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {item.type === 'earned' ? '\uD83D\uDCB0' : '\uD83C\uDF81'}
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
            <div id="tabpanel-competitions" role="tabpanel" aria-labelledby="tab-competitions">
              <h3 className="text-base font-bold text-gray-800 mb-3">Cuộc thi</h3>
              <div className="space-y-3">
                {mockCompetitions.map((comp) => (
                  <div key={comp.id} className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        comp.status === 'completed' ? 'bg-green-100 text-green-600' :
                        comp.status === 'ongoing' ? 'bg-blue-100 text-blue-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {comp.status === 'completed' ? '\u2705' : comp.status === 'ongoing' ? '\uD83D\uDD25' : '\uD83D\uDCC5'}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{comp.name}</p>
                        <p className="text-xs text-gray-500">{comp.date}</p>
                      </div>
                      {comp.rank && (
                        <div className="text-2xl">
                          {comp.rank === 1 ? '\uD83E\uDD47' : comp.rank === 2 ? '\uD83E\uDD48' : comp.rank === 3 ? '\uD83E\uDD49' : `#${comp.rank}`}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        comp.status === 'completed' ? 'bg-green-100 text-green-600' :
                        comp.status === 'ongoing' ? 'bg-blue-100 text-blue-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {comp.status === 'completed' ? 'Đã kết thúc' :
                         comp.status === 'ongoing' ? 'Đang diễn ra' : 'Sắp tới'}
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

      {/* Clear History Confirmation Modal */}
      {showClearConfirm && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-confirm-title"
        >
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h2 id="clear-confirm-title" className="text-lg font-bold text-gray-800 mb-2">
              Xóa lịch sử quét?
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Hành động này không thể hoàn tác. Tất cả dữ liệu quét của bạn sẽ bị xóa vĩnh viễn.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
              >
                Hủy
              </button>
              <button
                onClick={handleClearHistory}
                className="flex-1 py-3 bg-red-500 text-white rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
