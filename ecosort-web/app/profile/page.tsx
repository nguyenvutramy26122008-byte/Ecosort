'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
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
  { id: '1', imageUrl: '', result: 'Recyclable - Plastic bottle', category: 'recyclable', timestamp: '2024-01-15 10:30', points: 10 },
  { id: '2', imageUrl: '', result: 'Organic - Food waste', category: 'organic', timestamp: '2024-01-14 15:45', points: 15 },
  { id: '3', imageUrl: '', result: 'General waste', category: 'general', timestamp: '2024-01-13 09:00', points: 5 },
];

const mockPointsHistory: PointsHistoryItem[] = [
  { id: '1', type: 'earned', amount: 10, description: 'Scanned plastic bottle', timestamp: '2024-01-15 10:30' },
  { id: '2', type: 'earned', amount: 15, description: 'Scanned food waste', timestamp: '2024-01-14 15:45' },
  { id: '3', type: 'earned', amount: 5, description: 'Scanned general waste', timestamp: '2024-01-13 09:00' },
  { id: '4', type: 'redeemed', amount: -100, description: 'Redeemed 10% voucher', timestamp: '2024-01-10 12:00' },
];

const mockCompetitions: CompetitionItem[] = [
  { id: '1', name: 'Jan Waste Sorting', status: 'completed', rank: 5, date: '2024-01-01 - 2024-01-31' },
  { id: '2', name: 'Feb Waste Sorting', status: 'ongoing', date: '2024-02-01 - 2024-02-29' },
  { id: '3', name: 'Hai Phong Green Campaign', status: 'upcoming', date: '2024-03-01 - 2024-03-31' },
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
  recyclable: '\u267B\uFE0F',
  organic: '\uD83D\uDFE2',
  general: '\u26AB',
  hazardous: '\u2622\uFE0F',
  electronic: '\uD83D\uDCF1',
  bulky: '\uD83D\uDD35',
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
      <TopBar title="Profile" />
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 pb-20">
          {/* User Info Card */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 mb-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl">
                &#x1F464;
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold">EcoSort User</p>
                <p className="text-sm opacity-80">Hai Phong</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{totalPoints.toLocaleString()}</p>
                <p className="text-xs opacity-80">points</p>
              </div>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6" role="tablist" aria-label="Profile">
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
              <span aria-hidden="true">&#x1F4F7;</span> History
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
              <span aria-hidden="true">&#x1F4B0;</span> Points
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
              <span aria-hidden="true">&#x1F3C6;</span> Contests
            </button>
          </div>

          {/* Scan History Tab */}
          {activeTab === 'history' && (
            <div id="tabpanel-history" role="tabpanel" aria-labelledby="tab-history">
              <h3 className="text-base font-bold text-gray-800 mb-3">Recent scan history</h3>
              {scanHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-4xl mb-2" aria-hidden="true">&#x1F4F7;</p>
                  <p className="mb-4">No scan history yet</p>
                  <Link
                    href="/scan"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Start scanning
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {scanHistory.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: categoryColors[item.category] + '20' }}
                      >
                        {categoryIcons[item.category] || '\uD83D\uDCF7'}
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
            <div id="tabpanel-points" role="tabpanel" aria-labelledby="tab-points">
              <h3 className="text-base font-bold text-gray-800 mb-3">Points history</h3>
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
              <h3 className="text-base font-bold text-gray-800 mb-3">Competitions</h3>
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
                        {comp.status === 'completed' ? 'Completed' :
                         comp.status === 'ongoing' ? 'Ongoing' : 'Upcoming'}
                      </span>
                      {comp.rank && (
                        <span className="text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-600">
                          Rank {comp.rank}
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
