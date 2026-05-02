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
  recyclable: 'TÃ¡i cháº¿',
  organic: 'Há»¯u cÆ¡',
  general: 'ThÃ´ng thÆ°á»ng',
  hazardous: 'Nguy háº¡i',
  electronic: 'Äiá»‡n tá»­',
  medical: 'Y táº¿',
};

// Computed monthly stats from user's actual scan history
// Each scan = 10 points, grouped by month

// Contest data for Jan/Feb/Mar 2026 with realistic Vietnamese names
const contestData: ContestMonth[] = [
  {
    month: 'ThÃ¡ng 1',
    year: 2026,
    status: 'completed',
    contestants: [
      { rank: 1, name: 'Nguyá»…n Minh Anh', points: 380, avatar: 'ðŸ‘¨â€ðŸŒ¾' },
      { rank: 2, name: 'Tráº§n Äá»©c KhÃ´i', points: 320, avatar: 'ðŸ‘¨â€ðŸ’»' },
      { rank: 3, name: 'LÃª HoÃ ng SÆ¡n', points: 290, avatar: 'ðŸ‘¨â€ðŸ«' },
      { rank: 4, name: 'Pháº¡m Thá»‹ Lan', points: 250, avatar: 'ðŸ‘©â€ðŸŒ¾' },
      { rank: 5, name: 'Báº¡ch Quá»‘c Viá»‡t', points: 220, avatar: 'ðŸ‘¨â€ðŸš€' },
    ],
  },
  {
    month: 'ThÃ¡ng 2',
    year: 2026,
    status: 'completed',
    contestants: [
      { rank: 1, name: 'Nguyá»…n Minh Anh', points: 420, avatar: 'ðŸ‘¨â€ðŸŒ¾' },
      { rank: 2, name: 'LÃª HoÃ ng SÆ¡n', points: 385, avatar: 'ðŸ‘¨â€ðŸ«' },
      { rank: 3, name: 'VÅ© Thá»‹ HÆ°Æ¡ng', points: 340, avatar: 'ðŸ‘©â€ðŸŽ¨' },
      { rank: 4, name: 'Tráº§n Äá»©c KhÃ´i', points: 310, avatar: 'ðŸ‘¨â€ðŸ’»' },
      { rank: 5, name: 'Äáº·ng Nam Trung', points: 280, avatar: 'ðŸ‘¨â€ðŸ”§' },
    ],
  },
  {
    month: 'ThÃ¡ng 3',
    year: 2026,
    status: 'ongoing',
    contestants: [
      { rank: 1, name: 'LÃª HoÃ ng SÆ¡n', points: 180, avatar: 'ðŸ‘¨â€ðŸ«' },
      { rank: 2, name: 'Nguyá»…n Minh Anh', points: 155, avatar: 'ðŸ‘¨â€ðŸŒ¾' },
      { rank: 3, name: 'Pháº¡m Thá»‹ Lan', points: 130, avatar: 'ðŸ‘©â€ðŸŒ¾' },
      { rank: 4, name: 'Tráº§n Äá»©c KhÃ´i', points: 110, avatar: 'ðŸ‘¨â€ðŸ’»' },
      { rank: 5, name: 'HoÃ ng VÄƒn Minh', points: 95, avatar: 'ðŸ‘¨â€ðŸ’¼' },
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
    const monthNames = ['ThÃ¡ng 1', 'ThÃ¡ng 2', 'ThÃ¡ng 3', 'ThÃ¡ng 4', 'ThÃ¡ng 5', 'ThÃ¡ng 6',
                        'ThÃ¡ng 7', 'ThÃ¡ng 8', 'ThÃ¡ng 9', 'ThÃ¡ng 10', 'ThÃ¡ng 11', 'ThÃ¡ng 12'];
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
      <TopBar title="Há»“ sÆ¡" />
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 pb-20">
          {/* User Info Card */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 mb-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl overflow-hidden">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  'ðŸ‘¤'
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-bold truncate">{user ? user.displayName : 'NgÆ°á»i dÃ¹ng áº¨n danh'}</p>
                <p className="text-sm opacity-80 truncate">{user ? user.email : 'ChÆ°a Ä‘Äƒng nháº­p'}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-bold">{totalPoints.toLocaleString()}</p>
                <p className="text-xs opacity-80">Ä‘iá»ƒm</p>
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
                ÄÄƒng nháº­p vá»›i Google
              </button>
            ) : (
              <button 
                onClick={logout}
                className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-white/15 hover:bg-white/25 rounded-lg text-sm font-medium transition-colors active:scale-95"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                ÄÄƒng xuáº¥t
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
                <p className="text-sm font-bold">Quáº£n trá»‹ há»‡ thá»‘ng</p>
                <p className="text-xs text-gray-400">Truy cáº­p trang Admin Dashboard</p>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          )}

          {/* Settings */}
          <div className="bg-white rounded-xl p-4 mb-4 border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">CÃ i Ä‘áº·t</h3>

            {/* Scan nhanh toggle */}
            <div className="flex items-center justify-between py-2">
              <div className="flex-1 mr-4">
                <p className="text-sm font-medium text-gray-800">
                  Scan nhanh
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Bá» qua bÆ°á»›c xem trÆ°á»›c áº£nh, phÃ¢n tÃ­ch ngay sau khi chá»¥p
                </p>
              </div>
              <button
                role="switch"
                aria-checked={quickScan}
                aria-label="Báº­t táº¯t cháº¿ Ä‘á»™ scan nhanh"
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
                const shareText = `ðŸŒ EcoSort - TÃ¡c Ä‘á»™ng xanh cá»§a tÃ´i\nðŸŒ¿ Tá»•ng cá»™ng: ${stats.totalCO2Saved.toFixed(2)} kg COâ‚‚ tiáº¿t kiá»‡m tá»« ${stats.totalScans} láº§n scan!\nðŸŒ± TÆ°Æ¡ng Ä‘Æ°Æ¡ng ${stats.treesEquivalent.toFixed(1)} cÃ¢y xanh hoáº·c ${stats.kmDrivingSaved.toFixed(1)} km lÃ¡i xe.\n#EcoSort #PhanLoaiRac #MoiTruong`;
                return (
                  <ShareButton
                    shareText={shareText}
                    variant="secondary"
                    ariaLabel="Chia sáº» tÃ¡c Ä‘á»™ng xanh cá»§a báº¡n"
                    className="w-full justify-center"
                  />
                );
              })()}
            </div>
          )}

          {/* Tab Switcher */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6" role="tablist" aria-label="Há»“ sÆ¡">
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
              <span aria-hidden="true">&#x1F4F7;</span> Lá»‹ch sá»­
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
              <span aria-hidden="true">&#x1F4B0;</span> Äiá»ƒm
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
              <span aria-hidden="true">&#x1F3C6;</span> Thi Ä‘áº¥u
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
                      Há»§y
                    </button>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSelectAll}
                        className="text-sm text-green-600 hover:text-green-700 font-medium"
                      >
                        {selectedIds.size === scanHistory.length ? 'Bá» chá»n táº¥t cáº£' : 'Chá»n táº¥t cáº£'}
                      </button>
                      <button
                        onClick={() => setShowClearConfirm(true)}
                        disabled={selectedIds.size === 0}
                        className={`text-sm font-medium ${selectedIds.size > 0 ? 'text-red-500 hover:text-red-600' : 'text-gray-300 cursor-not-allowed'}`}
                      >
                        XÃ³a ({selectedIds.size})
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="text-base font-bold text-gray-800">Lá»‹ch sá»­ quÃ©t gáº§n Ä‘Ã¢y</h3>
                    {scanHistory.length > 0 && (
                      <button
                        onClick={() => setIsSelecting(true)}
                        className="text-xs text-green-600 hover:text-green-700 font-medium"
                      >
                        Chá»n nhiá»u
                      </button>
                    )}
                  </>
                )}
              </div>
              {scanHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-4xl mb-2" aria-hidden="true">&#x1F4F7;</p>
                  <p className="mb-4">ChÆ°a cÃ³ lá»‹ch sá»­ quÃ©t</p>
                  <Link
                    href="/scan"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Báº¯t Ä‘áº§u quÃ©t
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
                          {CATEGORY_ICONS[item.category] || 'ðŸ“·'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-gray-800">{item.wasteType}</p>
                          <Badge
                            text={item.category ? categoryLabels[item.category] : 'KhÃ´ng xÃ¡c Ä‘á»‹nh'}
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
                  <h3 className="text-base font-bold text-gray-800 mb-3">Lá»‹ch sá»­ Ä‘iá»ƒm thÆ°á»Ÿng</h3>
                  <div className="space-y-2">
                    {pointsHistory.map((item, i) => {
                      const isNegative = item.amount < 0;
                      const icon = item.type === 'violation_resolved'
                        ? '🏆'
                        : item.type === 'reward_redeem'
                          ? '🛍️'
                          : '🎁';
                      const iconTone = isNegative ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600';
                      const amountTone = isNegative ? 'text-red-600' : 'text-green-600';
                      const amountLabel = `${isNegative ? '-' : '+'}${Math.abs(item.amount)}`;

                      return (
                        <div key={i} className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${iconTone}`}>
                            {icon}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-800">{item.reason}</p>
                            <p className="text-xs text-gray-400">
                              {new Date(item.createdAt).toLocaleString('vi-VN', { timeZone: VIETNAM_TIMEZONE })}
                            </p>
                          </div>
                          <span className={`text-lg font-bold ${amountTone}`}>{amountLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <h3 className="text-base font-bold text-gray-800 mb-4">Äiá»ƒm theo thÃ¡ng (quÃ©t)</h3>
              {monthlyStats.length === 0 && pointsHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-4xl mb-2" aria-hidden="true">ðŸ’°</p>
                  <p className="mb-4">ChÆ°a cÃ³ dá»¯ liá»‡u Ä‘iá»ƒm</p>
                  <Link
                    href="/scan"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-full font-semibold active:scale-95 transition-transform"
                  >
                    Báº¯t Ä‘áº§u quÃ©t Ä‘á»ƒ tÃ­ch Ä‘iá»ƒm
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
                            <span className="text-[10px] text-gray-400">{item.scans} quÃ©t</span>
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
                              ðŸ’°
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">{item.month} {item.year}</p>
                              <p className="text-xs text-gray-500">{item.scans} láº§n quÃ©t</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-green-600">{item.points}</p>
                            <p className="text-xs text-gray-400">Ä‘iá»ƒm</p>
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
              <h3 className="text-base font-bold text-gray-800 mb-4">Báº£ng xáº¿p háº¡ng</h3>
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
                          {contest.status === 'completed' ? 'âœ…' : contest.status === 'ongoing' ? 'ðŸ”¥' : 'ðŸ“…'}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{contest.month} {contest.year}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            contest.status === 'completed' ? 'bg-green-100 text-green-600' :
                            contest.status === 'ongoing' ? 'bg-blue-100 text-blue-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {contest.status === 'completed' ? 'ÄÃ£ káº¿t thÃºc' :
                             contest.status === 'ongoing' ? 'Äang diá»…n ra' : 'Sáº¯p tá»›i'}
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
                          <span className="text-lg">ðŸ¥ˆ</span>
                          <span className="text-xs font-medium text-gray-700 truncate w-full text-center px-1">
                            {contest.contestants[1]?.name.split(' ').pop()}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-gray-600">{contest.contestants[1]?.points} Ä‘</span>
                      </div>
                      {/* 1st place */}
                      <div className="flex-1 flex flex-col items-center">
                        <span className="text-xl mb-1">{contest.contestants[0]?.avatar}</span>
                        <div className="w-full bg-yellow-400 rounded-t-lg flex flex-col items-center justify-center py-2" style={{ height: '80px' }}>
                          <span className="text-2xl">ðŸ¥‡</span>
                          <span className="text-xs font-bold text-yellow-900 truncate w-full text-center px-1">
                            {contest.contestants[0]?.name.split(' ').pop()}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-yellow-600">{contest.contestants[0]?.points} Ä‘</span>
                      </div>
                      {/* 3rd place */}
                      <div className="flex-1 flex flex-col items-center">
                        <span className="text-lg mb-1">{contest.contestants[2]?.avatar}</span>
                        <div className="w-full bg-orange-300 rounded-t-lg flex flex-col items-center justify-center py-2" style={{ height: '45px' }}>
                          <span className="text-lg">ðŸ¥‰</span>
                          <span className="text-xs font-medium text-gray-700 truncate w-full text-center px-1">
                            {contest.contestants[2]?.name.split(' ').pop()}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-orange-600">{contest.contestants[2]?.points} Ä‘</span>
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
                          <span className="font-bold text-gray-600">{person.points} Ä‘</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Vá» EcoSort */}
          <div className="bg-white rounded-xl p-4 mt-6 border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Vá» EcoSort</h3>
            <div className="flex flex-col divide-y divide-gray-100">
              {/* Giá»›i thiá»‡u */}
              <button
                onClick={() => setActiveModal('intro')}
                className="flex items-center gap-3 py-3 text-left active:bg-gray-50 -mx-4 px-4 focus-visible:outline-none focus-visible:bg-gray-50"
              >
                <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="flex-1 text-sm text-gray-700">Giá»›i thiá»‡u</span>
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
                <span className="flex-1 text-sm text-gray-700">CÃ¢u há»i thÆ°á»ng gáº·p</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              {/* ChÃ­nh sÃ¡ch báº£o máº­t */}
              <button
                onClick={() => setActiveModal('privacy')}
                className="flex items-center gap-3 py-3 text-left active:bg-gray-50 -mx-4 px-4 focus-visible:outline-none focus-visible:bg-gray-50"
              >
                <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span className="flex-1 text-sm text-gray-700">ChÃ­nh sÃ¡ch báº£o máº­t</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              {/* Báº£n quyá»n */}
              <div className="py-3 -mx-4 px-4">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-500">Â© 2026 EcoSort</p>
                    <p className="text-xs text-gray-400">PhiÃªn báº£n 3.2.1</p>
                    <p className="text-xs text-gray-400">PhÃ¡t triá»ƒn bá»Ÿi LÆ°Æ¡ng Háº£i Anh - GiÃ¡o viÃªn trÆ°á»ng THPT ChuyÃªn Nguyá»…n TrÃ£i</p>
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
              XÃ³a item nÃ y?
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              HÃ nh Ä‘á»™ng nÃ y khÃ´ng thá»ƒ hoÃ n tÃ¡c.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteOneConfirm(null)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
              >
                Há»§y
              </button>
              <button
                onClick={() => handleDeleteOne(showDeleteOneConfirm)}
                className="flex-1 py-3 bg-red-500 text-white rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                XÃ³a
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
              {selectedIds.size > 0 ? `XÃ³a ${selectedIds.size} item Ä‘Ã£ chá»n?` : 'XÃ³a lá»‹ch sá»­ trÃªn thiáº¿t bá»‹ nÃ y?'}
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              HÃ nh Ä‘á»™ng nÃ y khÃ´ng thá»ƒ hoÃ n tÃ¡c.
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
                Há»§y
              </button>
              <button
                onClick={handleDeleteSelected}
                className="flex-1 py-3 bg-red-500 text-white rounded-full font-semibold active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                XÃ³a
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
                <h2 className="text-lg font-bold text-gray-800">Giá»›i thiá»‡u vá» EcoSort</h2>
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-95 transition-transform"
                  aria-label="ÄÃ³ng"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 pb-[max(24px,env(safe-area-inset-bottom))]">
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                EcoSort lÃ  á»©ng dá»¥ng phÃ¢n loáº¡i rÃ¡c tháº£i thÃ´ng minh sá»­ dá»¥ng AI, Ä‘Æ°á»£c phÃ¡t triá»ƒn nháº±m gÃ³p pháº§n thá»±c hiá»‡n má»¥c tiÃªu chuyá»ƒn Ä‘á»•i xanh cá»§a thÃ nh phá»‘ Háº£i PhÃ²ng giai Ä‘oáº¡n 2026â€“2030.
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Chá»‰ cáº§n chá»¥p áº£nh rÃ¡c tháº£i, AI sáº½ nháº­n diá»‡n loáº¡i rÃ¡c vÃ  hÆ°á»›ng dáº«n báº¡n phÃ¢n loáº¡i, xá»­ lÃ½ Ä‘Ãºng cÃ¡ch â€” giÃºp giáº£m thiá»ƒu Ã´ nhiá»…m vÃ  báº£o vá»‡ mÃ´i trÆ°á»ng cho tháº¿ há»‡ tÆ°Æ¡ng lai.
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                Má»—i láº§n báº¡n phÃ¢n loáº¡i Ä‘Ãºng lÃ  má»™t hÃ nh Ä‘á»™ng nhá» táº¡o nÃªn sá»± thay Ä‘á»•i lá»›n cho Háº£i PhÃ²ng xanh.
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
                <h2 className="text-lg font-bold text-gray-800">CÃ¢u há»i thÆ°á»ng gáº·p</h2>
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-95 transition-transform"
                  aria-label="ÄÃ³ng"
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
                  q: 'EcoSort cÃ³ miá»…n phÃ­ khÃ´ng?',
                  a: 'HoÃ n toÃ n miá»…n phÃ­. EcoSort khÃ´ng thu phÃ­ ngÆ°á»i dÃ¹ng á»Ÿ báº¥t ká»³ tÃ­nh nÄƒng nÃ o.',
                },
                {
                  q: 'Dá»¯ liá»‡u cá»§a tÃ´i Ä‘Æ°á»£c lÆ°u á»Ÿ Ä‘Ã¢u?',
                  a: 'ToÃ n bá»™ dá»¯ liá»‡u (lá»‹ch sá»­ scan, Ä‘iá»ƒm tÃ­ch lÅ©y, cÃ i Ä‘áº·t) Ä‘Æ°á»£c lÆ°u trá»±c tiáº¿p trÃªn thiáº¿t bá»‹ cá»§a báº¡n. EcoSort khÃ´ng lÆ°u thÃ´ng tin cÃ¡ nhÃ¢n lÃªn báº¥t ká»³ mÃ¡y chá»§ nÃ o.',
                },
                {
                  q: 'AI nháº­n diá»‡n rÃ¡c cÃ³ chÃ­nh xÃ¡c khÃ´ng?',
                  a: 'EcoSort sá»­ dá»¥ng Gemini AI cá»§a Google â€” má»™t trong nhá»¯ng mÃ´ hÃ¬nh AI tiÃªn tiáº¿n nháº¥t hiá»‡n nay. Äá»™ chÃ­nh xÃ¡c phá»¥ thuá»™c vÃ o cháº¥t lÆ°á»£ng áº£nh chá»¥p. Äá»ƒ káº¿t quáº£ tá»‘t nháº¥t, hÃ£y chá»¥p rÃµ nÃ©t vÃ  Ä‘á»§ sÃ¡ng.',
                },
                {
                  q: 'áº¢nh tÃ´i chá»¥p cÃ³ bá»‹ lÆ°u láº¡i khÃ´ng?',
                  a: 'KhÃ´ng. áº¢nh chá»‰ Ä‘Æ°á»£c gá»­i Ä‘áº¿n Gemini AI Ä‘á»ƒ phÃ¢n tÃ­ch trong thá»i gian thá»±c vÃ  khÃ´ng Ä‘Æ°á»£c lÆ°u trá»¯ trÃªn báº¥t ká»³ mÃ¡y chá»§ nÃ o.',
                },
                {
                  q: 'Äiá»ƒm tÃ­ch lÅ©y dÃ¹ng Ä‘Æ°á»£c gÃ¬?',
                  a: 'Äiá»ƒm tÃ­ch lÅ©y cÃ³ thá»ƒ Ä‘á»•i láº¥y voucher vÃ  quÃ  táº·ng trong má»¥c Pháº§n thÆ°á»Ÿng. TÃ­nh nÄƒng Ä‘á»•i quÃ  thá»±c táº¿ Ä‘ang Ä‘Æ°á»£c phÃ¡t triá»ƒn trong giai Ä‘oáº¡n tiáº¿p.',
                },
                {
                  q: 'Táº¡i sao cáº§n phÃ¢n loáº¡i rÃ¡c táº¡i nguá»“n?',
                  a: 'PhÃ¢n loáº¡i rÃ¡c táº¡i nguá»“n giÃºp tÄƒng tá»‰ lá»‡ tÃ¡i cháº¿, giáº£m lÆ°á»£ng rÃ¡c chÃ´n láº¥p vÃ  tiáº¿t kiá»‡m chi phÃ­ xá»­ lÃ½. Háº£i PhÃ²ng Ä‘áº·t má»¥c tiÃªu 80% há»™ dÃ¢n phÃ¢n loáº¡i rÃ¡c táº¡i nguá»“n vÃ o nÄƒm 2030.',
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
                <h2 className="text-lg font-bold text-gray-800">ChÃ­nh sÃ¡ch báº£o máº­t</h2>
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-95 transition-transform"
                  aria-label="ÄÃ³ng"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 pb-[max(24px,env(safe-area-inset-bottom))]">
              <p className="text-xs text-gray-400 mb-6">Cáº­p nháº­t láº§n cuá»‘i: thÃ¡ng 4 nÄƒm 2026</p>

              <h3 className="text-sm font-bold text-gray-800 mb-2">THU THáº¬P Dá»® LIá»†U</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                EcoSort khÃ´ng thu tháº­p, lÆ°u trá»¯ hoáº·c chia sáº» thÃ´ng tin cÃ¡ nhÃ¢n cá»§a ngÆ°á»i dÃ¹ng.
              </p>

              <h3 className="text-sm font-bold text-gray-800 mb-2">LÆ¯U TRá»® Cá»¤C Bá»˜</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-2">
                CÃ¡c dá»¯ liá»‡u sau Ä‘Æ°á»£c lÆ°u trÃªn thiáº¿t bá»‹ cá»§a báº¡n thÃ´ng qua localStorage:
              </p>
              <ul className="text-sm text-gray-600 leading-relaxed mb-4 pl-4 list-disc space-y-1">
                <li>Lá»‹ch sá»­ quÃ©t rÃ¡c (áº£nh thumbnail, káº¿t quáº£ AI)</li>
                <li>Äiá»ƒm tÃ­ch lÅ©y vÃ  Green Impact Score</li>
                <li>CÃ i Ä‘áº·t á»©ng dá»¥ng (cháº¿ Ä‘á»™ Scan nhanh)</li>
                <li>Tráº¡ng thÃ¡i onboarding</li>
              </ul>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                Báº¡n cÃ³ thá»ƒ xÃ³a dá»¯ liá»‡u nÃ y báº¥t cá»© lÃºc nÃ o trong má»¥c Há»“ sÆ¡ â†’ XÃ³a lá»‹ch sá»­ trÃªn thiáº¿t bá»‹ nÃ y.
              </p>

              <h3 className="text-sm font-bold text-gray-800 mb-2">Xá»¬ LÃ áº¢NH</h3>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                áº¢nh báº¡n chá»¥p Ä‘Æ°á»£c gá»­i Ä‘áº¿n Gemini AI (Google) Ä‘á»ƒ phÃ¢n tÃ­ch vÃ  nháº­n diá»‡n loáº¡i rÃ¡c. áº¢nh khÃ´ng Ä‘Æ°á»£c lÆ°u trá»¯ sau khi phÃ¢n tÃ­ch xong. Xem chÃ­nh sÃ¡ch báº£o máº­t cá»§a Google táº¡i: policies.google.com
              </p>

              <h3 className="text-sm font-bold text-gray-800 mb-2">QUYá»€N TRUY Cáº¬P</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                EcoSort chá»‰ yÃªu cáº§u quyá»n truy cáº­p camera Ä‘á»ƒ chá»¥p áº£nh rÃ¡c tháº£i. KhÃ´ng yÃªu cáº§u quyá»n vá»‹ trÃ­, danh báº¡ hay báº¥t ká»³ thÃ´ng tin cÃ¡ nhÃ¢n nÃ o khÃ¡c.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
