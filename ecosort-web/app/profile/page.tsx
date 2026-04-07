'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import TopBar from '@/components/layout/TopBar';
import GreenImpactCard from '@/components/scan/GreenImpactCard';
import ShareButton from '@/components/ui/ShareButton';
import { useGreenImpact } from '@/hooks/useGreenImpact';
import { clearScanHistory, deleteScanItems, ScanHistoryItem } from '@/services/scanHistoryService';
import { useScanStore } from '@/store/scanStore';
import { WASTE_COLORS, CATEGORY_ICONS, WasteCategory } from '@/constants/wasteCategories';
import Badge from '@/components/ui/Badge';
import { getSettings, saveSettings } from '@/services/settingsService';

type Tab = 'history' | 'points' | 'competitions';

interface MonthlyPoints {
  month: string;
  year: number;
  points: number;
  scans: number;
}

interface Contestant {
  rank: number;
  name: string;
  points: number;
  avatar: string;
}

interface ContestMonth {
  month: string;
  year: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  contestants: Contestant[];
}

const categoryLabels: Record<WasteCategory, string> = {
  recyclable: 'Tái chế',
  organic: 'Hữu cơ',
  general: 'Thông thường',
  hazardous: 'Nguy hại',
  electronic: 'Điện tử',
  bulky: 'Cồng kềnh',
};

// Monthly points data for Jan/Feb/Mar 2026
const monthlyPointsData: MonthlyPoints[] = [
  { month: 'Tháng 1', year: 2026, points: 120, scans: 12 },
  { month: 'Tháng 2', year: 2026, points: 85, scans: 8 },
  { month: 'Tháng 3', year: 2026, points: 200, scans: 20 },
];

// Contest data for Jan/Feb/Mar 2026 with realistic Vietnamese names
const contestData: ContestMonth[] = [
  {
    month: 'Tháng 1',
    year: 2026,
    status: 'completed',
    contestants: [
      { rank: 1, name: 'Nguyễn Minh Anh', points: 380, avatar: '\uD83D\uDC68\u200D\uD83C\uDF3E' },
      { rank: 2, name: 'Trần Đức Khôi', points: 320, avatar: '\uD83D\uDC68\u200D\uD83D\uDCBB' },
      { rank: 3, name: 'Lê Hoàng Sơn', points: 290, avatar: '\uD83D\uDC68\u200D\uD83C\uDFEB' },
      { rank: 4, name: 'Phạm Thị Lan', points: 250, avatar: '\uD83D\uDC69\u200D\uD83C\uDF3E' },
      { rank: 5, name: 'Bạch Quốc Việt', points: 220, avatar: '\uD83D\uDC68\u200D\uD83D\uDE80' },
    ],
  },
  {
    month: 'Tháng 2',
    year: 2026,
    status: 'completed',
    contestants: [
      { rank: 1, name: 'Nguyễn Minh Anh', points: 420, avatar: '\uD83D\uDC68\u200D\uD83C\uDF3E' },
      { rank: 2, name: 'Lê Hoàng Sơn', points: 385, avatar: '\uD83D\uDC68\u200D\uD83C\uDFEB' },
      { rank: 3, name: 'Vũ Thị Hương', points: 340, avatar: '\uD83D\uDC69\u200D\uD83C\uDF08' },
      { rank: 4, name: 'Trần Đức Khôi', points: 310, avatar: '\uD83D\uDC68\u200D\uD83D\uDCBB' },
      { rank: 5, name: 'Đặng Nam Trung', points: 280, avatar: '\uD83D\uDC68\u200D\uD83D\uDE97' },
    ],
  },
  {
    month: 'Tháng 3',
    year: 2026,
    status: 'ongoing',
    contestants: [
      { rank: 1, name: 'Lê Hoàng Sơn', points: 180, avatar: '\uD83D\uDC68\u200D\uD83C\uDFEB' },
      { rank: 2, name: 'Nguyễn Minh Anh', points: 155, avatar: '\uD83D\uDC68\u200D\uD83C\uDF3E' },
      { rank: 3, name: 'Phạm Thị Lan', points: 130, avatar: '\uD83D\uDC69\u200D\uD83C\uDF3E' },
      { rank: 4, name: 'Trần Đức Khôi', points: 110, avatar: '\uD83D\uDC68\u200D\uD83D\uDCBB' },
      { rank: 5, name: 'Hoàng Văn Minh', points: 95, avatar: '\uD83D\uDC68\u200D\uD83D\uDCBC' },
    ],
  },
];

export default function ProfilePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('history');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showDeleteOneConfirm, setShowDeleteOneConfirm] = useState<string | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [quickScan, setQuickScanState] = useState(() => getSettings().quickScan);
  const setQuickScan = useScanStore((s) => s.setQuickScan);

  // Use Zustand store directly for scan history
  const scanHistory = useScanStore((s) => s.scanHistory);
  const setScanHistory = useScanStore((s) => s.setScanHistory);
  const setRevisitItem = useScanStore((s) => s.setRevisitItem);
  const setLastResult = useScanStore((s) => s.setLastResult);
  const setLastImageUri = useScanStore((s) => s.setLastImageUri);
  const totalPoints = scanHistory.length * 10;
  const stats = useGreenImpact();

  const handleToggleQuickScan = (enabled: boolean) => {
    setQuickScanState(enabled);
    saveSettings({ quickScan: enabled });
    setQuickScan(enabled);
  };

  const handleClearHistory = () => {
    clearScanHistory();
    setScanHistory([]);
    setShowClearConfirm(false);
  };

  const handleDeleteOne = (id: string) => {
    deleteScanItems([id]);
    setScanHistory(scanHistory.filter((item) => item.id !== id));
    setShowDeleteOneConfirm(null);
  };

  const handleDeleteSelected = () => {
    const ids = Array.from(selectedIds);
    deleteScanItems(ids);
    setScanHistory(scanHistory.filter((item) => !selectedIds.has(item.id)));
    setSelectedIds(new Set());
    setIsSelecting(false);
    setShowClearConfirm(false);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === scanHistory.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(scanHistory.map((item) => item.id)));
    }
  };

  const handleToggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleHistoryItemClick = (item: ScanHistoryItem) => {
    if (isSelecting) {
      handleToggleSelect(item.id);
      return;
    }
    // Restore result to store and navigate to result page (no API call)
    setRevisitItem(item);
    setLastImageUri(item.imageDataUrl);
    setLastResult({
      detected: true,
      waste_type: item.wasteType,
      category: item.category,
      confidence: item.confidence,
      bin_color: item.binColor,
      bin_instruction: item.binInstruction,
      handling_steps: item.handling_steps,
      recycle_tips: item.recycle_tips,
      environmental_impact: item.environmental_impact,
      examples: item.examples,
    });
    router.push('/scan/result');
  };

  const handlePointerDown = (id: string) => {
    longPressTimerRef.current = setTimeout(() => {
      setShowDeleteOneConfirm(id);
    }, 500);
  };

  const handlePointerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handlePointerLeave = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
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

          {/* Settings */}
          <div className="bg-white rounded-xl p-4 mb-4 border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Cài đặt</h3>

            {/* Scan nhanh toggle */}
            <div className="flex items-center justify-between py-2">
              <div className="flex-1 mr-4">
                <p className="text-sm font-medium text-gray-800">
                  Scan nhanh
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Bỏ qua bước xem trước ảnh, phân tích ngay sau khi chụp
                </p>
              </div>
              <button
                role="switch"
                aria-checked={quickScan}
                aria-label="Bật tắt chế độ scan nhanh"
                onClick={() => handleToggleQuickScan(!quickScan)}
                className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 ${quickScan ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${quickScan ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          {/* Share Button */}
          {stats.totalScans > 0 && (
            <div className="mb-6">
              {(() => {
                const shareText = `🌍 EcoSort - Tác động xanh của tôi\n🌿 Tổng cộng: ${stats.totalCO2Saved.toFixed(2)} kg CO₂ tiết kiệm từ ${stats.totalScans} lần scan!\n🌱 Tương đương ${stats.treesEquivalent.toFixed(1)} cây xanh hoặc ${stats.kmDrivingSaved.toFixed(1)} km lái xe.\n#EcoSort #PhanLoaiRac #MoiTruong`;
                return (
                  <ShareButton
                    shareText={shareText}
                    variant="secondary"
                    ariaLabel="Chia sẻ tác động xanh của bạn"
                    className="w-full justify-center"
                  />
                );
              })()}
            </div>
          )}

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
                {isSelecting ? (
                  <>
                    <button
                      onClick={() => {
                        setIsSelecting(false);
                        setSelectedIds(new Set());
                      }}
                      className="text-sm text-gray-600 hover:text-gray-800 font-medium"
                    >
                      Hủy
                    </button>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSelectAll}
                        className="text-sm text-green-600 hover:text-green-700 font-medium"
                      >
                        {selectedIds.size === scanHistory.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                      </button>
                      <button
                        onClick={() => setShowClearConfirm(true)}
                        disabled={selectedIds.size === 0}
                        className={`text-sm font-medium ${selectedIds.size > 0 ? 'text-red-500 hover:text-red-600' : 'text-gray-300 cursor-not-allowed'}`}
                      >
                        Xóa ({selectedIds.size})
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="text-base font-bold text-gray-800">Lịch sử quét gần đây</h3>
                    {scanHistory.length > 0 && (
                      <button
                        onClick={() => setIsSelecting(true)}
                        className="text-xs text-green-600 hover:text-green-700 font-medium"
                      >
                        Chọn nhiều
                      </button>
                    )}
                  </>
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
                    <div
                      key={item.id}
                      className={`bg-white rounded-xl p-4 shadow-sm flex items-center gap-3 text-left active:scale-[0.98] transition-transform ${isSelecting ? 'cursor-pointer' : 'cursor-pointer active:bg-gray-50'}`}
                      onPointerDown={() => !isSelecting && handlePointerDown(item.id)}
                      onPointerUp={handlePointerUp}
                      onPointerLeave={handlePointerLeave}
                      onClick={() => handleHistoryItemClick(item)}
                    >
                      {/* Checkbox for selection mode */}
                      {isSelecting && (
                        <div className="flex-shrink-0">
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                              selectedIds.has(item.id)
                                ? 'bg-green-500 border-green-500'
                                : 'border-gray-300'
                            }`}
                          >
                            {selectedIds.has(item.id) && (
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                        </div>
                      )}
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
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-gray-800">{item.wasteType}</p>
                          <Badge
                            text={item.category ? categoryLabels[item.category] : 'Không xác định'}
                            color={item.category ? WASTE_COLORS[item.category] : '#6B7280'}
                          />
                        </div>
                        <p className="text-xs text-gray-500">
                          {new Date(item.timestamp).toLocaleString('vi-VN')}
                        </p>
                      </div>
                      {!isSelecting && (
                        <div className="text-right">
                          <p className="font-bold text-green-600">+{Math.round(item.co2SavedKg * 100)}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Points History Tab */}
          {activeTab === 'points' && (
            <div id="tabpanel-points" role="tabpanel" aria-labelledby="tab-points">
              <h3 className="text-base font-bold text-gray-800 mb-4">Điểm theo tháng</h3>
              {/* Bar chart */}
              <div className="bg-white rounded-xl p-4 shadow-sm mb-4">
                <div className="flex items-end justify-between gap-2 h-40">
                  {monthlyPointsData.map((item, index) => {
                    const maxPoints = Math.max(...monthlyPointsData.map(d => d.points));
                    const heightPercent = (item.points / maxPoints) * 100;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full flex flex-col items-center">
                          <span className="text-sm font-bold text-green-600">{item.points}</span>
                          <div
                            className="w-full max-w-12 bg-gradient-to-t from-green-500 to-emerald-400 rounded-t-lg transition-all"
                            style={{ height: `${heightPercent}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600">{item.month}</span>
                        <span className="text-[10px] text-gray-400">{item.scans} quét</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              {/* Monthly breakdown */}
              <div className="space-y-3">
                {monthlyPointsData.map((item, index) => (
                  <div key={index} className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                          \uD83D\uDCB0
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{item.month} {item.year}</p>
                          <p className="text-xs text-gray-500">{item.scans} lần quét</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-green-600">{item.points}</p>
                        <p className="text-xs text-gray-400">điểm</p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-green-500 to-emerald-400 h-2 rounded-full"
                        style={{ width: `${(item.points / 220) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Competitions Tab */}
          {activeTab === 'competitions' && (
            <div id="tabpanel-competitions" role="tabpanel" aria-labelledby="tab-competitions">
              <h3 className="text-base font-bold text-gray-800 mb-4">Bảng xếp hạng</h3>
              <div className="space-y-6">
                {contestData.map((contest, contestIndex) => (
                  <div key={contestIndex} className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          contest.status === 'completed' ? 'bg-green-100 text-green-600' :
                          contest.status === 'ongoing' ? 'bg-blue-100 text-blue-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {contest.status === 'completed' ? '\u2705' : contest.status === 'ongoing' ? '\uD83D\uDD25' : '\uD83D\uDCC5'}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{contest.month} {contest.year}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            contest.status === 'completed' ? 'bg-green-100 text-green-600' :
                            contest.status === 'ongoing' ? 'bg-blue-100 text-blue-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {contest.status === 'completed' ? 'Đã kết thúc' :
                             contest.status === 'ongoing' ? 'Đang diễn ra' : 'Sắp tới'}
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* Top 3 podium */}
                    <div className="flex items-end justify-center gap-2 mb-4">
                      {/* 2nd place */}
                      <div className="flex-1 flex flex-col items-center">
                        <span className="text-lg mb-1">{contest.contestants[1]?.avatar}</span>
                        <div className="w-full bg-gray-200 rounded-t-lg flex flex-col items-center justify-center py-2" style={{ height: '60px' }}>
                          <span className="text-lg">\uD83E\uDD48</span>
                          <span className="text-xs font-medium text-gray-700 truncate w-full text-center px-1">
                            {contest.contestants[1]?.name.split(' ').pop()}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-gray-600">{contest.contestants[1]?.points} đ</span>
                      </div>
                      {/* 1st place */}
                      <div className="flex-1 flex flex-col items-center">
                        <span className="text-xl mb-1">{contest.contestants[0]?.avatar}</span>
                        <div className="w-full bg-yellow-400 rounded-t-lg flex flex-col items-center justify-center py-2" style={{ height: '80px' }}>
                          <span className="text-2xl">\uD83E\uDD47</span>
                          <span className="text-xs font-bold text-yellow-900 truncate w-full text-center px-1">
                            {contest.contestants[0]?.name.split(' ').pop()}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-yellow-600">{contest.contestants[0]?.points} đ</span>
                      </div>
                      {/* 3rd place */}
                      <div className="flex-1 flex flex-col items-center">
                        <span className="text-lg mb-1">{contest.contestants[2]?.avatar}</span>
                        <div className="w-full bg-orange-300 rounded-t-lg flex flex-col items-center justify-center py-2" style={{ height: '45px' }}>
                          <span className="text-lg">\uD83E\uDD49</span>
                          <span className="text-xs font-medium text-gray-700 truncate w-full text-center px-1">
                            {contest.contestants[2]?.name.split(' ').pop()}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-orange-600">{contest.contestants[2]?.points} đ</span>
                      </div>
                    </div>
                    {/* Rest of leaderboard */}
                    <div className="space-y-2">
                      {contest.contestants.slice(3).map((person, idx) => (
                        <div key={idx} className="flex items-center gap-3 py-2 border-t border-gray-100">
                          <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-500">
                            {person.rank}
                          </span>
                          <span className="text-lg">{person.avatar}</span>
                          <span className="flex-1 font-medium text-gray-700">{person.name}</span>
                          <span className="font-bold text-gray-600">{person.points} đ</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete One Confirmation Modal */}
      {showDeleteOneConfirm && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-one-title"
        >
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h2 id="delete-one-title" className="text-lg font-bold text-gray-800 mb-2">
              Xóa item này?
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteOneConfirm(null)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
              >
                Hủy
              </button>
              <button
                onClick={() => handleDeleteOne(showDeleteOneConfirm)}
                className="flex-1 py-3 bg-red-500 text-white rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All / Delete Selected Confirmation Modal */}
      {showClearConfirm && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-confirm-title"
        >
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h2 id="clear-confirm-title" className="text-lg font-bold text-gray-800 mb-2">
              {selectedIds.size > 0 ? `Xóa ${selectedIds.size} item đã chọn?` : 'Xóa toàn bộ lịch sử?'}
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowClearConfirm(false);
                  if (!isSelecting) {
                    // Clear all
                    handleClearHistory();
                  }
                }}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
              >
                Hủy
              </button>
              <button
                onClick={handleDeleteSelected}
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
