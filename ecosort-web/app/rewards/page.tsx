'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { collection, doc, onSnapshot, orderBy, query, Timestamp } from 'firebase/firestore';
import TopBar from '@/components/layout/TopBar';
import StreakCard from '@/components/ui/StreakCard';
import { showPointsToast } from '@/components/ui/PointsToast';
import PointTiersModal, { getCurrentTier, getTierEmoji } from '@/components/ui/PointTiersModal';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/services/firebaseConfig';
import {
  getLeaderboard,
  getUserLeaderboardRank,
  type LeaderboardPeriod,
} from '@/services/pointsService';
import {
  getMaxRedeemableCount,
  redeemReward,
  REWARD_CATALOG,
  type RewardCatalogItem,
  type RewardRedemptionRecord,
  type RewardStatus,
} from '@/services/rewardsService';

type RewardsTab = 'overview' | 'catalog' | 'history' | 'leaderboard';
type HistorySubTab = 'points' | 'scans';

interface UserRewardSnapshot {
  totalPoints: number;
  totalScans: number;
  currentStreak: number;
  longestStreak: number;
  streakShields: number;
  lastScanDate: string;
}

interface PointsHistoryItem {
  id: string;
  amount: number;
  reason: string;
  type: string;
  status: string;
  createdAt: number;
}

interface ScanHistoryEntry {
  id: string;
  wasteType: string;
  category: string;
  imageDataUrl: string;
  confidence: number;
  co2SavedKg: number;
  timestamp: number;
}

interface LeaderboardUser {
  rank: number;
  name: string;
  points: number;
  avatar: string;
  uid: string;
  streak: number;
}

const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';

const statusConfig: Record<RewardStatus, { label: string; tone: string }> = {
  pending: { label: 'Đang chờ xác nhận', tone: 'bg-amber-100 text-amber-700' },
  fulfilled: { label: 'Đã giao / đã gửi mã', tone: 'bg-green-100 text-green-700' },
};

function formatDate(value: number): string {
  return new Date(value).toLocaleString('vi-VN', { timeZone: VIETNAM_TIMEZONE });
}

function getCategoryLabel(category: RewardCatalogItem['category']): string {
  switch (category) {
    case 'voucher':
      return 'Voucher';
    case 'plant':
      return 'Sống xanh';
    case 'merch':
      return 'Merch';
    case 'lifestyle':
      return 'Đồ dùng';
    default:
      return 'Phần quà';
  }
}

function getHistoryIcon(type: string, amount: number) {
  if (type === 'streak_milestone') return '🔥';
  if (type === 'reward_redeem') return '🛍️';
  if (type === 'violation_bonus' || type === 'violation_resolved') return '🏆';
  if (type === 'violation') return '📍';
  return amount >= 0 ? '⭐' : '💳';
}

export default function RewardsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<RewardsTab>('overview');
  const [leaderboardPeriod, setLeaderboardPeriod] = useState<LeaderboardPeriod>('all');
  const [snapshot, setSnapshot] = useState<UserRewardSnapshot>({
    totalPoints: 0,
    totalScans: 0,
    currentStreak: 0,
    longestStreak: 0,
    streakShields: 3,
    lastScanDate: '',
  });
  const [pointsHistory, setPointsHistory] = useState<PointsHistoryItem[]>([]);
  const [scanHistory, setScanHistory] = useState<ScanHistoryEntry[]>([]);
  const [isLoadingScans, setIsLoadingScans] = useState(true);
  const [historySubTab, setHistorySubTab] = useState<HistorySubTab>('points');
  const [redemptions, setRedemptions] = useState<RewardRedemptionRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(true);
  const [currentRank, setCurrentRank] = useState<number | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [selectedReward, setSelectedReward] = useState<RewardCatalogItem | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState('');
  const [bannerMessage, setBannerMessage] = useState('');
  const [showTiersModal, setShowTiersModal] = useState(false);

  useEffect(() => {
    if (!user) {
      setSnapshot({
        totalPoints: 0,
        totalScans: 0,
        currentStreak: 0,
        longestStreak: 0,
        streakShields: 3,
        lastScanDate: '',
      });
      return;
    }

    const unsub = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
      if (!docSnap.exists()) return;
      const data = docSnap.data();
      setSnapshot({
        totalPoints: Number(data.totalPoints || 0),
        totalScans: Number(data.totalScans || 0),
        currentStreak: Number(data.currentStreak || 0),
        longestStreak: Number(data.longestStreak || 0),
        streakShields: Number.isFinite(data.streakShields) ? Number(data.streakShields) : 3,
        lastScanDate: String(data.lastScanDate || ''),
      });
    });

    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) {
      setPointsHistory([]);
      setRedemptions([]);
      setIsLoadingHistory(false);
      return;
    }

    setIsLoadingHistory(true);
    const historyQuery = query(
      collection(db, 'users', user.uid, 'pointsHistory'),
      orderBy('createdAt', 'desc')
    );
    const rewardsQuery = query(
      collection(db, 'users', user.uid, 'rewardRedemptions'),
      orderBy('createdAt', 'desc')
    );

    const unsubHistory = onSnapshot(historyQuery, (snapshotData) => {
      setPointsHistory(
        snapshotData.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            amount: Number(data.amount || 0),
            reason: String(data.reason || data.description || ''),
            type: String(data.type || ''),
            status: String(data.status || 'confirmed'),
            createdAt:
              data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now(),
          };
        })
      );
      setIsLoadingHistory(false);
    });

    const unsubRewards = onSnapshot(rewardsQuery, (snapshotData) => {
      setRedemptions(
        snapshotData.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            rewardId: String(data.rewardId || ''),
            title: String(data.title || ''),
            imageSrc: String(data.imageSrc || ''),
            quantity: Number(data.quantity || 1),
            unitPoints: Number(data.unitPoints || 0),
            totalPointsSpent: Number(data.totalPointsSpent || 0),
            status: (data.status as RewardStatus) || 'pending',
            category: data.category || 'voucher',
            createdAt:
              data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now(),
          };
        })
      );
    });

    return () => {
      unsubHistory();
      unsubRewards();
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      setScanHistory([]);
      setIsLoadingScans(false);
      return;
    }

    setIsLoadingScans(true);
    const scanQuery = query(
      collection(db, 'users', user.uid, 'scanHistory'),
      orderBy('timestamp', 'desc')
    );
    const unsubScans = onSnapshot(scanQuery, (snap) => {
      setScanHistory(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            wasteType: String(data.wasteType || ''),
            category: String(data.category || ''),
            imageDataUrl: String(data.imageDataUrl || ''),
            confidence: Number(data.confidence || 0),
            co2SavedKg: Number(data.co2SavedKg || 0),
            timestamp: Number(data.timestamp || 0),
          };
        })
      );
      setIsLoadingScans(false);
    });

    return () => unsubScans();
  }, [user]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setIsLoadingLeaderboard(true);
        const entries = await getLeaderboard(leaderboardPeriod, 10);
        const mapped = entries.map((entry, index) => ({
          rank: index + 1,
          name: entry.displayName || 'Người dùng ẩn danh',
          points:
            leaderboardPeriod === 'week'
              ? entry.weeklyPoints
              : leaderboardPeriod === 'month'
                ? entry.monthlyPoints
                : entry.totalPoints,
          avatar: entry.photoURL || '👤',
          uid: entry.uid,
          streak: entry.currentStreak,
        }));
        setLeaderboard(
          mapped.filter((entry) => entry.points > 0 || leaderboardPeriod === 'all')
        );
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setIsLoadingLeaderboard(false);
      }
    };

    fetchLeaderboard();
  }, [leaderboardPeriod]);

  useEffect(() => {
    const fetchCurrentRank = async () => {
      if (!user) {
        setCurrentRank(null);
        return;
      }

      try {
        const rank = await getUserLeaderboardRank(user.uid, 'all');
        setCurrentRank(rank);
      } catch (error) {
        console.error('Error fetching current rank:', error);
        setCurrentRank(null);
      }
    };

    fetchCurrentRank();
  }, [user, snapshot.totalPoints]);

  useEffect(() => {
    if (!bannerMessage) return;
    const timer = setTimeout(() => setBannerMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [bannerMessage]);

  useEffect(() => {
    document.body.style.overflow = selectedReward ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [selectedReward]);

  const selectedRewardMax = selectedReward
    ? getMaxRedeemableCount(selectedReward, snapshot.totalPoints)
    : 0;
  const totalPreviewCost = selectedReward
    ? selectedReward.pointsCost * selectedQuantity
    : 0;
  const recentTransactions = pointsHistory.slice(0, 6);
  const hasScannedToday = user
    ? snapshot.lastScanDate ===
      new Date().toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
    : false;
  useEffect(() => {
    if (!selectedReward) return;
    if (selectedRewardMax === 0) {
      setSelectedQuantity(1);
      return;
    }
    setSelectedQuantity((current) =>
      Math.min(Math.max(current, 1), selectedRewardMax)
    );
  }, [selectedReward, selectedRewardMax]);

  const handleRedeem = async () => {
    if (!selectedReward) return;
    if (!user) {
      setRedeemError('Bạn cần đăng nhập để đổi quà.');
      return;
    }
    if (selectedRewardMax <= 0) {
      setRedeemError('Bạn chưa đủ điểm để đổi phần quà này.');
      return;
    }

    try {
      setIsRedeeming(true);
      setRedeemError('');
      await redeemReward(user, selectedReward.id, selectedQuantity);
      showPointsToast(
        -selectedReward.pointsCost * selectedQuantity,
        `Đổi ${selectedReward.title}`
      );
      setBannerMessage(`Đã ghi nhận đổi ${selectedReward.title} x${selectedQuantity}.`);
      setActiveTab('history');
      setSelectedReward(null);
    } catch (error) {
      setRedeemError(
        error instanceof Error ? error.message : 'Không thể đổi quà lúc này.'
      );
    } finally {
      setIsRedeeming(false);
    }
  };

  return (
    <>
      <TopBar title="Thưởng" />
      <div className="flex-1 overflow-y-auto">
        <div className="w-full p-4 pb-24">
          <div className="bg-white border-2 border-green-300 rounded-xl p-4 mb-6">
            <p className="text-sm text-green-700 font-medium">Điểm tích lũy của bạn</p>
            <div className="flex items-center gap-2">
              <p className="text-3xl font-bold text-green-800">
                {snapshot.totalPoints.toLocaleString('vi-VN')}
                <span className="text-lg text-green-600"> điểm</span>
              </p>
              <span className="text-lg">{getTierEmoji(getCurrentTier(snapshot.totalPoints).key)}</span>
            </div>
            <p className="text-xs text-green-600/80 mt-1">
              Scan thành công +5 điểm · tối đa 50 điểm/ngày
            </p>
            <button
              onClick={() => setShowTiersModal(true)}
              className="mt-2 px-4 py-1.5 bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg text-xs font-medium text-green-700 transition-colors"
            >
              {getTierEmoji(getCurrentTier(snapshot.totalPoints).key)} Xem mốc thưởng →
            </button>
          </div>

          {bannerMessage && (
            <div className="mb-4 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
              {bannerMessage}
            </div>
          )}

          <div
            className="flex bg-gray-100 rounded-xl p-1 mb-6"
            role="tablist"
          >
            {[
              { id: 'overview', label: 'Tổng quan', icon: '📊' },
              { id: 'catalog', label: 'Đổi quà', icon: '🎁' },
              { id: 'history', label: 'Lịch sử', icon: '🧾' },
              { id: 'leaderboard', label: 'BXH', icon: '🏆' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as RewardsTab)}
                className={`flex-1 py-3 rounded-lg text-xs font-semibold transition-all
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                  activeTab === tab.id ? 'bg-white text-green-600 shadow' : 'text-gray-500'
                }`}
              >
                <span aria-hidden="true">{tab.icon}</span> {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-4">
              <StreakCard
                currentStreak={snapshot.currentStreak}
                longestStreak={snapshot.longestStreak}
                currentPoints={snapshot.totalPoints}
                totalScans={snapshot.totalScans}
                remainingShields={snapshot.streakShields}
                hasScannedToday={hasScannedToday}
                currentRank={currentRank}
                onScanNow={() => router.push('/scan')}
              />

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white p-4 shadow-sm">
                  <p className="text-xs text-gray-500 font-medium">
                    Tổng điểm
                  </p>
                  <p className="mt-2 text-2xl font-bold text-gray-800">
                    {snapshot.totalPoints.toLocaleString('vi-VN')}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-4 shadow-sm">
                  <p className="text-xs text-gray-500 font-medium">
                    Tổng scan
                  </p>
                  <p className="mt-2 text-2xl font-bold text-gray-800">
                    {snapshot.totalScans.toLocaleString('vi-VN')}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-4 shadow-sm">
                  <p className="text-xs text-gray-500 font-medium">
                    Hạng hiện tại
                  </p>
                  <p className="mt-2 text-2xl font-bold text-gray-800">
                    {currentRank ? `#${currentRank}` : '--'}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white p-4 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      Lịch sử gần đây
                    </h3>
                  </div>
                  <button
                    onClick={() => setActiveTab('history')}
                    className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700"
                  >
                    Xem tất cả
                  </button>
                </div>
                <div className="space-y-3">
                  {recentTransactions.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      Chưa có giao dịch điểm nào.
                    </p>
                  ) : (
                    recentTransactions.map((item) => {
                      const isNegative = item.amount < 0;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-2xl bg-[#F8FAF7] p-3"
                        >
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-full ${
                              isNegative
                                ? 'bg-red-100 text-red-600'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {getHistoryIcon(item.type, item.amount)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-gray-800">
                              {item.reason}
                            </p>
                            <p className="text-xs text-gray-400">
                              {formatDate(item.createdAt)}
                            </p>
                          </div>
                          <span
                            className={`text-sm font-bold ${
                              isNegative ? 'text-red-600' : 'text-green-700'
                            }`}
                          >
                            {item.amount >= 0 ? '+' : '-'}
                            {Math.abs(item.amount)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'catalog' && (
            <div className="space-y-5">
              {!user && (
                <div className="rounded-2xl border border-dashed border-green-300 bg-green-50 p-4 text-sm text-green-800">
                  Đăng nhập để đổi quà, trừ điểm tự động và lưu lịch sử đổi thưởng.
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                {REWARD_CATALOG.map((reward) => {
                  const affordableCount = getMaxRedeemableCount(
                    reward,
                    snapshot.totalPoints
                  );
                  const canRedeem = affordableCount > 0;

                  return (
                    <article
                      key={reward.id}
                      className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100"
                    >
                      <button
                        onClick={() => setSelectedReward(reward)}
                        className="block w-full text-left"
                      >
                        <div className="relative aspect-square overflow-hidden bg-[#EEF6EF]">
                          <Image
                            src={reward.imageSrc}
                            alt={reward.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 50vw"
                          />
                          <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-700 shadow">
                            {getCategoryLabel(reward.category)}
                          </div>
                        </div>
                      </button>
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">
                              {reward.title}
                            </h3>
                            <p className="mt-1 text-sm text-gray-600">
                              {reward.shortDescription}
                            </p>
                          </div>
                          <div
                            className="shrink-0 rounded-2xl px-3 py-2 text-sm font-bold text-white"
                            style={{ backgroundColor: reward.color }}
                          >
                            {reward.pointsCost.toLocaleString('vi-VN')} đ
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between rounded-2xl bg-gray-50 px-3 py-2 text-sm text-gray-600">
                          <span>Tối đa/lần: {reward.maxPerOrder}</span>
                          <span>
                            {user
                              ? `Đổi được: ${affordableCount}`
                              : `${reward.stock} suất`}
                          </span>
                        </div>
                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => setSelectedReward(reward)}
                            className="flex-1 rounded-full border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700"
                          >
                            Xem chi tiết
                          </button>
                          <button
                            onClick={() => setSelectedReward(reward)}
                            className="flex-1 rounded-full px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                            style={{ backgroundColor: reward.color }}
                            disabled={user ? !canRedeem : false}
                          >
                            Đổi bằng điểm
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="grid gap-3 grid-cols-3">
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-xs text-gray-500">Lịch sử điểm</p>
                  <p className="mt-1 text-2xl font-black text-gray-900">
                    {pointsHistory.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-xs text-gray-500">Lịch sử quét</p>
                  <p className="mt-1 text-2xl font-black text-gray-900">
                    {scanHistory.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-xs text-gray-500">Đổi thưởng</p>
                  <p className="mt-1 text-2xl font-black text-gray-900">
                    {redemptions.length}
                  </p>
                </div>
              </div>

              {/* Sub-tabs */}
              <div className="flex gap-2 rounded-2xl bg-white p-1 shadow-sm">
                {[
                  { value: 'points' as HistorySubTab, label: '💰 Điểm', count: pointsHistory.length },
                  { value: 'scans' as HistorySubTab, label: '📷 Quét', count: scanHistory.length },
                ].map((sub) => (
                  <button
                    key={sub.value}
                    onClick={() => setHistorySubTab(sub.value)}
                    className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                      historySubTab === sub.value
                        ? 'bg-green-600 text-white shadow'
                        : 'text-gray-600'
                    }`}
                  >
                    {sub.label} ({sub.count})
                  </button>
                ))}
              </div>

              {historySubTab === 'points' && (
                <>
                  {/* Points timeline */}
                  <div className="rounded-[28px] bg-white p-5 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900">Timeline điểm</h3>
                    <div className="mt-4 space-y-3">
                      {isLoadingHistory ? (
                        <p className="text-sm text-gray-500">Đang tải lịch sử...</p>
                      ) : pointsHistory.length === 0 ? (
                        <div className="flex flex-col items-center py-8 text-center">
                          <span className="text-4xl">📭</span>
                          <p className="mt-3 text-sm text-gray-500">Chưa có giao dịch điểm nào.</p>
                          <p className="mt-1 text-xs text-gray-400">Hãy quét rác để nhận điểm!</p>
                        </div>
                      ) : (
                        pointsHistory.map((item) => {
                          const isNegative = item.amount < 0;
                          return (
                            <div
                              key={item.id}
                              className="flex items-center gap-3 rounded-2xl bg-[#F8FAF7] p-3"
                            >
                              <div
                                className={`flex h-11 w-11 items-center justify-center rounded-full ${
                                  isNegative
                                    ? 'bg-red-100 text-red-600'
                                    : item.status === 'pending'
                                      ? 'bg-gray-200 text-gray-600'
                                      : 'bg-green-100 text-green-700'
                                }`}
                              >
                                {item.status === 'pending'
                                  ? '⏳'
                                  : getHistoryIcon(item.type, item.amount)}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-gray-800">
                                  {item.reason}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {formatDate(item.createdAt)}
                                </p>
                              </div>
                              <span
                                className={`text-sm font-bold ${
                                  isNegative
                                    ? 'text-red-600'
                                    : item.status === 'pending'
                                      ? 'text-gray-600'
                                      : 'text-green-700'
                                }`}
                              >
                                {item.amount >= 0 ? '+' : '-'}
                                {Math.abs(item.amount)}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Redemptions */}
                  <div className="rounded-[28px] bg-white p-5 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900">Lịch sử đổi thưởng</h3>
                    <div className="mt-4 space-y-3">
                      {redemptions.length === 0 ? (
                        <p className="text-sm text-gray-500">
                          Chưa có lần đổi thưởng nào.
                        </p>
                      ) : (
                        redemptions.map((item) => {
                          const cfg = statusConfig[item.status];
                          return (
                            <div
                              key={item.id}
                              className="flex gap-4 rounded-2xl bg-[#F8FAF7] p-4"
                            >
                              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-gray-100">
                                <Image
                                  src={item.imageSrc}
                                  alt={item.title}
                                  fill
                                  className="object-cover"
                                  sizes="96px"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-base font-bold text-gray-900">
                                    {item.title}
                                  </h4>
                                  <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cfg.tone}`}
                                  >
                                    {cfg.label}
                                  </span>
                                </div>
                                <p className="mt-1 text-sm text-gray-500">
                                  {item.quantity} x{' '}
                                  {item.unitPoints.toLocaleString('vi-VN')} điểm
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                  {formatDate(item.createdAt)}
                                </p>
                                <p className="mt-3 text-lg font-bold text-red-600">
                                  -{item.totalPointsSpent.toLocaleString('vi-VN')} điểm
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}

              {historySubTab === 'scans' && (
                <div className="rounded-[28px] bg-white p-5 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900">Lịch sử quét rác</h3>
                  <div className="mt-4 space-y-3">
                    {isLoadingScans ? (
                      <p className="text-sm text-gray-500">Đang tải lịch sử quét...</p>
                    ) : scanHistory.length === 0 ? (
                      <div className="flex flex-col items-center py-8 text-center">
                        <span className="text-4xl">📸</span>
                        <p className="mt-3 text-sm text-gray-500">Chưa có lần quét nào.</p>
                        <p className="mt-1 text-xs text-gray-400">Chụp ảnh rác để bắt đầu!</p>
                      </div>
                    ) : (
                      scanHistory.map((scan) => {
                        const categoryMap: Record<string, { label: string; color: string }> = {
                          recyclable: { label: 'Tái chế', color: 'bg-green-100 text-green-700' },
                          organic: { label: 'Hữu cơ', color: 'bg-amber-100 text-amber-700' },
                          general: { label: 'Thông thường', color: 'bg-gray-200 text-gray-600' },
                          hazardous: { label: 'Nguy hại', color: 'bg-red-100 text-red-700' },
                          electronic: { label: 'Điện tử', color: 'bg-blue-100 text-blue-700' },
                          medical: { label: 'Y tế', color: 'bg-purple-100 text-purple-700' },
                        };
                        const cat = categoryMap[scan.category] || { label: scan.category, color: 'bg-gray-100 text-gray-600' };

                        return (
                          <div
                            key={scan.id}
                            className="flex items-start gap-3 rounded-2xl bg-[#F8FAF7] p-3"
                          >
                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                              {scan.imageDataUrl ? (
                                <img
                                  src={scan.imageDataUrl}
                                  alt={scan.wasteType}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-2xl">📷</div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-gray-800 line-clamp-1">
                                {scan.wasteType}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${cat.color}`}>
                                  {cat.label}
                                </span>
                                <span className="text-[10px] text-gray-400">
                                  {scan.confidence}% chính xác
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-gray-400">
                                {formatDate(scan.timestamp)}
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <span className="text-xs font-bold text-green-700">+5 đ</span>
                              <p className="mt-0.5 text-[10px] text-gray-400">
                                {scan.co2SavedKg.toFixed(2)} kg CO₂
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              <div className="flex gap-2 rounded-2xl bg-white p-1 shadow-sm">
                {[
                  { value: 'week', label: 'Tuần này' },
                  { value: 'month', label: 'Tháng này' },
                  { value: 'all', label: 'Mọi thời gian' },
                ].map((period) => (
                  <button
                    key={period.value}
                    onClick={() => setLeaderboardPeriod(period.value as LeaderboardPeriod)}
                    className={`flex-1 rounded-xl px-3 py-3 text-sm font-semibold ${
                      leaderboardPeriod === period.value
                        ? 'bg-green-600 text-white shadow'
                        : 'text-gray-600'
                    }`}
                  >
                    {period.label}
                  </button>
                ))}
              </div>

              {isLoadingLeaderboard ? (
                <div className="rounded-2xl bg-white p-6 text-center text-gray-500 shadow-sm">
                  Đang tải bảng xếp hạng...
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-center text-gray-500 shadow-sm">
                  Chưa có dữ liệu cho bộ lọc này.
                </div>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {leaderboard.slice(0, 3).map((entry, index) => (
                      <div
                        key={entry.uid}
                        className={`rounded-[24px] p-4 text-center shadow-sm ${
                          index === 0
                            ? 'bg-gradient-to-br from-yellow-100 to-amber-50'
                            : 'bg-white'
                        }`}
                      >
                        <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white shadow">
                          {entry.avatar.startsWith('http') ? (
                            <img
                              src={entry.avatar}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-4xl">{entry.avatar}</span>
                          )}
                        </div>
                        <p className="mt-3 text-sm font-semibold text-gray-800">
                          {index === 0 ? '👑 ' : index === 1 ? '🥈 ' : '🥉 '}
                          {entry.name}
                        </p>
                        <p className="mt-1 text-2xl font-black text-green-700">
                          {entry.points.toLocaleString('vi-VN')}
                        </p>
                        <p className="text-xs text-gray-500">
                          Streak {entry.streak} ngày
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    {leaderboard.slice(3).map((entry) => {
                      const isCurrentUser = entry.uid === user?.uid;
                      return (
                        <div
                          key={entry.uid}
                          className={`flex items-center gap-3 rounded-2xl p-4 shadow-sm ${
                            isCurrentUser
                              ? 'bg-green-50 ring-1 ring-green-200'
                              : 'bg-white'
                          }`}
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-700">
                            {entry.rank}
                          </div>
                          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-gray-100">
                            {entry.avatar.startsWith('http') ? (
                              <img
                                src={entry.avatar}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="text-xl">{entry.avatar}</span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-gray-800">
                              {entry.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Streak {entry.streak} ngày
                            </p>
                          </div>
                          <p className="font-bold text-green-700">
                            {entry.points.toLocaleString('vi-VN')} đ
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedReward && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 pb-20 sm:items-center sm:p-6">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-[32px] bg-white shadow-2xl sm:rounded-[32px]">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#EEF6EF]">
              <Image
                src={selectedReward.imageSrc}
                alt={selectedReward.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 720px"
              />
              <button
                onClick={() => setSelectedReward(null)}
                aria-label="Đóng chi tiết phần quà"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl text-gray-700 shadow"
              >
                ×
              </button>
            </div>
            <div className="space-y-5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-green-700">
                    {getCategoryLabel(selectedReward.category)}
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-gray-900">
                    {selectedReward.title}
                  </h2>
                  <p className="mt-2 text-sm text-gray-600">
                    {selectedReward.description}
                  </p>
                </div>
                <div
                  className="rounded-2xl px-4 py-3 text-right text-white shadow"
                  style={{ backgroundColor: selectedReward.color }}
                >
                  <p className="text-xs text-white/80">
                    Quy đổi
                  </p>
                  <p className="text-2xl font-black">
                    {selectedReward.pointsCost.toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F8F3] p-4">
                <ul className="space-y-2 text-sm text-gray-700">
                  {selectedReward.details.map((detail) => (
                    <li key={detail} className="flex gap-2">
                      <span className="text-green-600">•</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-3 rounded-2xl border border-gray-100 p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-gray-400">
                    Tồn mô tả
                  </p>
                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {selectedReward.stock} suất
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">
                    Tối đa / lần
                  </p>
                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {selectedReward.maxPerOrder}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">
                    Có thể đổi
                  </p>
                  <p className="mt-1 text-lg font-bold text-green-700">
                    {selectedRewardMax}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
                <p className="text-sm font-medium text-green-900">
                  {selectedReward.redemptionNote}
                </p>
              </div>

              <div className="space-y-4 rounded-[24px] bg-gray-50 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Số lượng muốn đổi</p>
                      <p className="text-lg font-bold text-gray-900">
                        {selectedQuantity} x{' '}
                        {selectedReward.pointsCost.toLocaleString('vi-VN')} điểm
                      </p>
                    </div>
                    <div className="flex items-center gap-2 rounded-full bg-white p-1 shadow-sm">
                      <button
                        onClick={() =>
                          setSelectedQuantity((value) => Math.max(1, value - 1))
                        }
                        disabled={selectedQuantity <= 1}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-gray-700 disabled:opacity-40"
                      >
                        -
                      </button>
                      <span className="min-w-10 text-center text-base font-bold text-gray-900">
                        {selectedQuantity}
                      </span>
                      <button
                        onClick={() =>
                          setSelectedQuantity((value) =>
                            Math.min(selectedRewardMax || 1, value + 1)
                          )
                        }
                        disabled={
                          selectedRewardMax === 0 ||
                          selectedQuantity >= selectedRewardMax
                        }
                        className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-gray-700 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                    <div>
                      <p className="text-sm text-gray-500">Tổng điểm cần dùng</p>
                      <p className="text-xl font-black text-gray-900">
                        {totalPreviewCost.toLocaleString('vi-VN')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Điểm còn lại</p>
                      <p className="text-lg font-bold text-green-700">
                        {Math.max(
                          snapshot.totalPoints - totalPreviewCost,
                          0
                        ).toLocaleString('vi-VN')}
                      </p>
                    </div>
                  </div>

                  {redeemError && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {redeemError}
                    </div>
                  )}

                  <button
                    onClick={handleRedeem}
                    disabled={isRedeeming || selectedRewardMax === 0}
                    className="w-full rounded-full bg-green-600 px-5 py-3 text-base font-semibold text-white disabled:opacity-50"
                  >
                    {isRedeeming ? 'Đang xử lý đổi quà...' : 'Xác nhận đổi quà'}
                  </button>
                </div>
            </div>
          </div>
        </div>
      )}

      <PointTiersModal
        isOpen={showTiersModal}
        onClose={() => setShowTiersModal(false)}
        currentPoints={snapshot.totalPoints}
      />
    </>
  );
}
