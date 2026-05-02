'use client';

import { useState, useRef, useMemo, useEffect } from 'react';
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
import { useAuth } from '@/hooks/useAuth';
import { doc, collection, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '@/services/firebaseConfig';

const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';

interface PointsHistoryItem {
  amount: number;
  reason: string;
  type: string;
  createdAt: number;
}

type Tab = 'history' | 'points' | 'competitions';

interface MonthlyStat {
  month: string;
  year: number;
  monthIndex: number; // 0-11 for sorting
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
  medical: 'Y tế',
};

// Computed monthly stats from user's actual scan history
// Each scan = 10 points, grouped by month

// Contest data for Jan/Feb/Mar 2026 with realistic Vietnamese names
const contestData: ContestMonth[] = [
  {
    month: 'Tháng 1',
    year: 2026,
    status: 'completed',
    contestants: [
      { rank: 1, name: 'Nguyễn Minh Anh', points: 380, avatar: '👨‍🌾' },
      { rank: 2, name: 'Trần Đức Khôi', points: 320, avatar: '👨‍💻' },
      { rank: 3, name: 'Lê Hoàng Sơn', points: 290, avatar: '👨‍🏫' },
      { rank: 4, name: 'Phạm Thị Lan', points: 250, avatar: '👩‍🌾' },
      { rank: 5, name: 'Bạch Quốc Việt', points: 220, avatar: '👨‍🚀' },
    ],
  },
  {
    month: 'Tháng 2',
    year: 2026,
    status: 'completed',
    contestants: [
      { rank: 1, name: 'Nguyễn Minh Anh', points: 420, avatar: '👨‍🌾' },
      { rank: 2, name: 'Lê Hoàng Sơn', points: 385, avatar: '👨‍🏫' },
      { rank: 3, name: 'Vũ Thị Hương', points: 340, avatar: '👩‍🎨' },
      { rank: 4, name: 'Trần Đức Khôi', points: 310, avatar: '👨‍💻' },
      { rank: 5, name: 'Đặng Nam Trung', points: 280, avatar: '👨‍🔧' },
    ],
  },
  {
    month: 'Tháng 3',
    year: 2026,
    status: 'ongoing',
    contestants: [
      { rank: 1, name: 'Lê Hoàng Sơn', points: 180, avatar: '👨‍🏫' },
      { rank: 2, name: 'Nguyễn Minh Anh', points: 155, avatar: '👨‍🌾' },
      { rank: 3, name: 'Phạm Thị Lan', points: 130, avatar: '👩‍🌾' },
      { rank: 4, name: 'Trần Đức Khôi', points: 110, avatar: '👨‍💻' },
      { rank: 5, name: 'Hoàng Văn Minh', points: 95, avatar: '👨‍💼' },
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
  const setQuickScan = useScanStore((s) => s.setQuickScan);
  const quickScan = useScanStore((s) => s.quickScan);
  const [activeModal, setActiveModal] = useState<'intro' | 'faq' | 'privacy' | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const { user, loginWithGoogle, logout, isAdmin } = useAuth();
  const [firebasePoints, setFirebasePoints] = useState<number | null>(null);
  const [pointsHistory, setPointsHistory] = useState<PointsHistoryItem[]>([]);

  // Use Zustand store directly for scan history
  const scanHistory = useScanStore((s) => s.scanHistory);
  const setScanHistory = useScanStore((s) => s.setScanHistory);
  const setRevisitItem = useScanStore((s) => s.setRevisitItem);
  const setLastResult = useScanStore((s) => s.setLastResult);
  const setLastImageUri = useScanStore((s) => s.setLastImageUri);
  const localPoints = scanHistory.length * 10;
  const totalPoints = user ? (firebasePoints ?? 0) : localPoints;
  const stats = useGreenImpact();

  // Listen to Firestore points + pointsHistory
  useEffect(() => {
    if (!user) return;
    const unsub1 = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
      if (docSnap.exists() && docSnap.data().totalPoints !== undefined) {
        setFirebasePoints(docSnap.data().totalPoints);
      }
    });
    const historyQuery = query(
      collection(db, 'users', user.uid, 'pointsHistory'),
      orderBy('createdAt', 'desc')
    );
    const unsub2 = onSnapshot(historyQuery, (snapshot) => {
      const items: PointsHistoryItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          amount: data.amount || 0,
          reason: data.reason || '',
          type: data.type || '',
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now(),
        };
      });
      setPointsHistory(items);
    });
    return () => { unsub1(); unsub2(); };
  }, [user]);

  const monthlyStats = useMemo((): MonthlyStat[] => {
    const groups: Record<string, { points: number; scans: number }> = {};
    scanHistory.forEach((item) => {
      const date = new Date(item.timestamp);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (!groups[key]) {
        groups[key] = { points: 0, scans: 0 };
      }
      groups[key].points += 10;
      groups[key].scans += 1;
    });
    const monthNames = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
                        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    return Object.entries(groups)
      .map(([key, { points, scans }]) => {
        const [year, monthIndex] = key.split('-').map(Number);
        return { month: monthNames[monthIndex], year, monthIndex, points, scans };
      })
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.monthIndex - a.monthIndex;
      });
  }, [scanHistory]);

  const maxMonthlyPoints = Math.max(...monthlyStats.map((m) => m.points), 1);

  const handleToggleQuickScan = (enabled: boolean) => {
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
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl overflow-hidden">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  '👤'
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-bold truncate">{user ? user.displayName : 'Người dùng Ẩn danh'}</p>
                <p className="text-sm opacity-80 truncate">{user ? user.email : 'Chưa đăng nhập'}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-bold">{totalPoints.toLocaleString()}</p>
                <p className="text-xs opacity-80">điểm</p>
              </div>
            </div>
            
            {!user ? (
              <button 
                onClick={async () => {
                  const result = await loginWithGoogle();
                  if (result?.error) {
                    alert(result.error);
                  }
                }}
                className="mt-4 w-full py-2 bg-white text-green-600 rounded-lg font-bold shadow-sm active:scale-95 transition-transform"
              >
                Đăng nhập với Google
              </button>
            ) : (
              <button 
                onClick={logout}
                className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-white/15 hover:bg-white/25 rounded-lg text-sm font-medium transition-colors active:scale-95"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Đăng xuất
              </button>
            )}
          </div>

          {/* Green Impact Card */}
          <GreenImpactCard />

          {/* Admin Dashboard Link */}
          {isAdmin && (
            <Link
              href="/admin"
              className="flex items-center gap-3 bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-4 mb-4 text-white hover:from-gray-800 hover:to-gray-700 transition-all active:scale-[0.98]"
            >
              <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">Quản trị hệ thống</p>
                <p className="text-xs text-gray-400">Truy cập trang Admin Dashboard</p>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          )}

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
                          {CATEGORY_ICONS[item.category] || '📷'}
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
                          {new Date(item.timestamp).toLocaleString('vi-VN', { timeZone: VIETNAM_TIMEZONE })}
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
              {/* Firestore Points History (violation rewards etc.) */}
              {pointsHistory.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-base font-bold text-gray-800 mb-3">Lịch sử điểm thưởng</h3>
                  <div className="space-y-2">
                    {pointsHistory.map((item, i) => (
                      <div key={i} className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                          {item.type === 'violation_resolved' ? '🏆' : '🎁'}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800">{item.reason}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(item.createdAt).toLocaleString('vi-VN', { timeZone: VIETNAM_TIMEZONE })}
                          </p>
                        </div>
                        <span className="text-lg font-bold text-green-600">+{item.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <h3 className="text-base font-bold text-gray-800 mb-4">Điểm theo tháng (quét)</h3>
              {monthlyStats.length === 0 && pointsHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-4xl mb-2" aria-hidden="true">💰</p>
                  <p className="mb-4">Chưa có dữ liệu điểm</p>
                  <Link
                    href="/scan"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-full font-semibold active:scale-95 transition-transform"
                  >
                    Bắt đầu quét để tích điểm
                  </Link>
                </div>
              ) : monthlyStats.length === 0 ? null : (
                <>
                  {/* Bar chart */}
                  <div className="bg-white rounded-xl p-4 shadow-sm mb-4">
                    <div className="flex items-end justify-between gap-2 h-40">
                      {monthlyStats.map((item) => {
                        const heightPercent = (item.points / maxMonthlyPoints) * 100;
                        return (
                          <div key={`${item.year}-${item.monthIndex}`} className="flex-1 flex flex-col items-center gap-2">
                            <div className="w-full flex flex-col items-center">
                              <span className="text-sm font-bold text-green-600">{item.points}</span>
                              <div
                                className="w-full max-w-12 bg-gradient-to-t from-green-500 to-emerald-400 rounded-t-lg transition-all"
                                style={{ height: `${heightPercent}%`, minHeight: item.points > 0 ? '4px' : '0' }}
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
                    {monthlyStats.map((item) => (
                      <div key={`${item.year}-${item.monthIndex}`} className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                              💰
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
                            style={{ width: `${(item.points / maxMonthlyPoints) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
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
                          {contest.status === 'completed' ? '✅' : contest.status === 'ongoing' ? '🔥' : '📅'}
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
                          <span className="text-lg">🥈</span>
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
                          <span className="text-2xl">🥇</span>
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
                          <span className="text-lg">🥉</span>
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

          {/* Về EcoSort */}
          <div className="bg-white rounded-xl p-4 mt-6 border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Về EcoSort</h3>
            <div className="flex flex-col divide-y divide-gray-100">
              {/* Giới thiệu */}
              <button
                onClick={() => setActiveModal('intro')}
                className="flex items-center gap-3 py-3 text-left active:bg-gray-50 -mx-4 px-4 focus-visible:outline-none focus-visible:bg-gray-50"
              >
                <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="flex-1 text-sm text-gray-700">Giới thiệu</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              {/* FAQ */}
              <button
                onClick={() => setActiveModal('faq')}
                className="flex items-center gap-3 py-3 text-left active:bg-gray-50 -mx-4 px-4 focus-visible:outline-none focus-visible:bg-gray-50"
              >
                <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="flex-1 text-sm text-gray-700">Câu hỏi thường gặp</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              {/* Chính sách bảo mật */}
              <button
                onClick={() => setActiveModal('privacy')}
                className="flex items-center gap-3 py-3 text-left active:bg-gray-50 -mx-4 px-4 focus-visible:outline-none focus-visible:bg-gray-50"
              >
                <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span className="flex-1 text-sm text-gray-700">Chính sách bảo mật</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              {/* Bản quyền */}
              <div className="py-3 -mx-4 px-4">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-500">© 2026 EcoSort</p>
                    <p className="text-xs text-gray-400">Phiên bản 3.2.1</p>
                    <p className="text-xs text-gray-400">Phát triển bởi Lương Hải Anh - Giáo viên trường THPT Chuyên Nguyễn Trãi</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
              {selectedIds.size > 0 ? `Xóa ${selectedIds.size} item đã chọn?` : 'Xóa lịch sử trên thiết bị này?'}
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

      {/* Intro Modal */}
      {activeModal === 'intro' && (
        <div
          className="fixed inset-0 bg-black/50 z-[100] flex items-end justify-center"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white rounded-t-3xl w-full max-w-[430px] max-h-[80vh] mb-[64px] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white px-6 pt-6 pb-4 border-b border-gray-100 shrink-0">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">Giới thiệu về EcoSort</h2>
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-95 transition-transform"
                  aria-label="Đóng"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 pb-[max(24px,env(safe-area-inset-bottom))]">
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                EcoSort là ứng dụng phân loại rác thải thông minh sử dụng AI, được phát triển nhằm góp phần thực hiện mục tiêu chuyển đổi xanh của thành phố Hải Phòng giai đoạn 2026–2030.
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Chỉ cần chụp ảnh rác thải, AI sẽ nhận diện loại rác và hướng dẫn bạn phân loại, xử lý đúng cách — giúp giảm thiểu ô nhiễm và bảo vệ môi trường cho thế hệ tương lai.
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                Mỗi lần bạn phân loại đúng là một hành động nhỏ tạo nên sự thay đổi lớn cho Hải Phòng xanh.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FAQ Modal */}
      {activeModal === 'faq' && (
        <div
          className="fixed inset-0 bg-black/50 z-[100] flex items-end justify-center"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white rounded-t-3xl w-full max-w-[430px] max-h-[80vh] mb-[64px] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white px-6 pt-6 pb-4 border-b border-gray-100 shrink-0">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">Câu hỏi thường gặp</h2>
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-95 transition-transform"
                  aria-label="Đóng"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 pb-[max(24px,env(safe-area-inset-bottom))]">
              {[
                {
                  q: 'EcoSort có miễn phí không?',
                  a: 'Hoàn toàn miễn phí. EcoSort không thu phí người dùng ở bất kỳ tính năng nào.',
                },
                {
                  q: 'Dữ liệu của tôi được lưu ở đâu?',
                  a: 'Toàn bộ dữ liệu (lịch sử scan, điểm tích lũy, cài đặt) được lưu trực tiếp trên thiết bị của bạn. EcoSort không lưu thông tin cá nhân lên bất kỳ máy chủ nào.',
                },
                {
                  q: 'AI nhận diện rác có chính xác không?',
                  a: 'EcoSort sử dụng Gemini AI của Google — một trong những mô hình AI tiên tiến nhất hiện nay. Độ chính xác phụ thuộc vào chất lượng ảnh chụp. Để kết quả tốt nhất, hãy chụp rõ nét và đủ sáng.',
                },
                {
                  q: 'Ảnh tôi chụp có bị lưu lại không?',
                  a: 'Không. Ảnh chỉ được gửi đến Gemini AI để phân tích trong thời gian thực và không được lưu trữ trên bất kỳ máy chủ nào.',
                },
                {
                  q: 'Điểm tích lũy dùng được gì?',
                  a: 'Điểm tích lũy có thể đổi lấy voucher và quà tặng trong mục Phần thưởng. Tính năng đổi quà thực tế đang được phát triển trong giai đoạn tiếp.',
                },
                {
                  q: 'Tại sao cần phân loại rác tại nguồn?',
                  a: 'Phân loại rác tại nguồn giúp tăng tỉ lệ tái chế, giảm lượng rác chôn lấp và tiết kiệm chi phí xử lý. Hải Phòng đặt mục tiêu 80% hộ dân phân loại rác tại nguồn vào năm 2030.',
                },
              ].map((item, index) => (
                <div key={index} className="border-b border-gray-100 last:border-0">
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full flex items-center justify-between py-4 text-left focus-visible:outline-none focus-visible:bg-gray-50"
                  >
                    <span className="flex-1 text-sm font-medium text-gray-800 pr-4">{item.q}</span>
                    <svg
                      className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${openFaq === index ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {openFaq === index && (
                    <div className="pb-4">
                      <p className="text-sm text-gray-500 leading-relaxed">{item.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Privacy Modal */}
      {activeModal === 'privacy' && (
        <div
          className="fixed inset-0 bg-black/50 z-[100] flex items-end justify-center"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white rounded-t-3xl w-full max-w-[430px] max-h-[90vh] mb-[64px] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white px-6 pt-6 pb-4 border-b border-gray-100 shrink-0">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">Chính sách bảo mật</h2>
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-95 transition-transform"
                  aria-label="Đóng"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 pb-[max(24px,env(safe-area-inset-bottom))]">
              <p className="text-xs text-gray-400 mb-6">Cập nhật lần cuối: tháng 4 năm 2026</p>

              <h3 className="text-sm font-bold text-gray-800 mb-2">THU THẬP DỮ LIỆU</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                EcoSort không thu thập, lưu trữ hoặc chia sẻ thông tin cá nhân của người dùng.
              </p>

              <h3 className="text-sm font-bold text-gray-800 mb-2">LƯU TRỮ CỤC BỘ</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-2">
                Các dữ liệu sau được lưu trên thiết bị của bạn thông qua localStorage:
              </p>
              <ul className="text-sm text-gray-600 leading-relaxed mb-4 pl-4 list-disc space-y-1">
                <li>Lịch sử quét rác (ảnh thumbnail, kết quả AI)</li>
                <li>Điểm tích lũy và Green Impact Score</li>
                <li>Cài đặt ứng dụng (chế độ Scan nhanh)</li>
                <li>Trạng thái onboarding</li>
              </ul>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                Bạn có thể xóa dữ liệu này bất cứ lúc nào trong mục Hồ sơ → Xóa lịch sử trên thiết bị này.
              </p>

              <h3 className="text-sm font-bold text-gray-800 mb-2">XỬ LÝ ẢNH</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Ảnh bạn chụp được gửi đến Gemini AI (Google) để phân tích và nhận diện loại rác. Ảnh không được lưu trữ sau khi phân tích xong. Xem chính sách bảo mật của Google tại: policies.google.com
              </p>

              <h3 className="text-sm font-bold text-gray-800 mb-2">QUYỀN TRUY CẬP</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                EcoSort chỉ yêu cầu quyền truy cập camera để chụp ảnh rác thải. Không yêu cầu quyền vị trí, danh bạ hay bất kỳ thông tin cá nhân nào khác.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
