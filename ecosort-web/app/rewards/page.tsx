'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot, orderBy, query, Timestamp } from 'firebase/firestore';
import TopBar from '@/components/layout/TopBar';
import { showPointsToast } from '@/components/ui/PointsToast';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/services/firebaseConfig';
import { getLeaderboard } from '@/services/pointsService';
import {
  getMaxRedeemableCount,
  redeemReward,
  REWARD_CATALOG,
  RewardCatalogItem,
  RewardRedemptionRecord,
  RewardStatus,
} from '@/services/rewardsService';

type Tab = 'rewards' | 'history' | 'leaderboard';

interface LeaderboardUser {
  rank: number;
  name: string;
  points: number;
  avatar: string;
  uid: string;
}

const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';

const statusConfig: Record<RewardStatus, { label: string; tone: string }> = {
  pending: {
    label: 'Dang cho xac nhan',
    tone: 'bg-amber-100 text-amber-700',
  },
  fulfilled: {
    label: 'Da giao / da gui ma',
    tone: 'bg-green-100 text-green-700',
  },
};

function formatDate(value: number): string {
  return new Date(value).toLocaleString('vi-VN', { timeZone: VIETNAM_TIMEZONE });
}

function getCategoryLabel(category: RewardCatalogItem['category']): string {
  switch (category) {
    case 'voucher':
      return 'Voucher';
    case 'plant':
      return 'Song xanh';
    case 'merch':
      return 'Merch';
    case 'lifestyle':
      return 'Do dung';
    default:
      return 'Phan qua';
  }
}

export default function RewardsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('rewards');
  const { user, loginWithGoogle } = useAuth();

  const [userPoints, setUserPoints] = useState<number>(0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(true);
  const [redemptions, setRedemptions] = useState<RewardRedemptionRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [selectedReward, setSelectedReward] = useState<RewardCatalogItem | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState('');
  const [bannerMessage, setBannerMessage] = useState('');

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

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setIsLoadingLeaderboard(true);
        const entries = await getLeaderboard(10);
        setLeaderboard(
          entries.map((entry, index) => ({
            rank: index + 1,
            name: entry.displayName || 'Nguoi dung an danh',
            points: entry.totalPoints || 0,
            avatar: entry.photoURL || '👤',
            uid: entry.uid,
          }))
        );
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setIsLoadingLeaderboard(false);
      }
    };

    fetchLeaderboard();
  }, []);

  useEffect(() => {
    if (!user) {
      setRedemptions([]);
      setIsLoadingHistory(false);
      return;
    }

    setIsLoadingHistory(true);
    const rewardsQuery = query(
      collection(db, 'users', user.uid, 'rewardRedemptions'),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(
      rewardsQuery,
      (snapshot) => {
        const items: RewardRedemptionRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            rewardId: data.rewardId || '',
            title: data.title || '',
            imageSrc: data.imageSrc || '',
            quantity: data.quantity || 1,
            unitPoints: data.unitPoints || 0,
            totalPointsSpent: data.totalPointsSpent || 0,
            status: data.status || 'pending',
            category: data.category || 'voucher',
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now(),
          };
        });
        setRedemptions(items);
        setIsLoadingHistory(false);
      },
      (error) => {
        console.error('Error fetching reward history:', error);
        setIsLoadingHistory(false);
      }
    );

    return () => unsub();
  }, [user]);

  const userRankIndex = leaderboard.findIndex((item) => item.uid === user?.uid);
  const userRank = userRankIndex !== -1 ? userRankIndex + 1 : 'N/A';
  const totalRedeemedPoints = useMemo(
    () => redemptions.reduce((sum, item) => sum + item.totalPointsSpent, 0),
    [redemptions]
  );
  const totalRedeemedItems = useMemo(
    () => redemptions.reduce((sum, item) => sum + item.quantity, 0),
    [redemptions]
  );
  const maxRedeemable = selectedReward ? getMaxRedeemableCount(selectedReward, userPoints) : 0;
  const totalPreviewCost = selectedReward ? selectedReward.pointsCost * selectedQuantity : 0;

  useEffect(() => {
    if (!selectedReward) return;
    if (maxRedeemable === 0) {
      setSelectedQuantity(1);
      return;
    }
    setSelectedQuantity((current) => Math.min(Math.max(current, 1), maxRedeemable));
  }, [selectedReward, maxRedeemable]);

  useEffect(() => {
    if (!bannerMessage) return;
    const timer = setTimeout(() => setBannerMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [bannerMessage]);

  const openRewardPreview = (reward: RewardCatalogItem) => {
    setSelectedReward(reward);
    setSelectedQuantity(1);
    setRedeemError('');
  };

  const closeRewardPreview = () => {
    setSelectedReward(null);
    setSelectedQuantity(1);
    setRedeemError('');
    setIsRedeeming(false);
  };

  const handleLogin = async () => {
    const result = await loginWithGoogle();
    if (result?.error) {
      setRedeemError(result.error);
    }
  };

  const handleRedeem = async () => {
    if (!selectedReward) return;
    if (!user) {
      setRedeemError('Ban can dang nhap de doi qua.');
      return;
    }
    if (maxRedeemable <= 0) {
      setRedeemError('Ban chua du diem cho phan qua nay.');
      return;
    }

    try {
      setIsRedeeming(true);
      setRedeemError('');
      await redeemReward(user, selectedReward.id, selectedQuantity);
      showPointsToast(-selectedReward.pointsCost * selectedQuantity, `Doi ${selectedReward.title}`);
      setBannerMessage(`Da ghi nhan doi ${selectedReward.title} x${selectedQuantity}.`);
      setActiveTab('history');
      closeRewardPreview();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Khong the doi qua luc nay.';
      setRedeemError(message);
    } finally {
      setIsRedeeming(false);
    }
  };

  return (
    <>
      <TopBar title="Phan thuong" />
      <div className="flex-1 overflow-y-auto bg-[#F6F8F4]">
        <div className="mx-auto w-full max-w-3xl p-4 pb-24">
          <div className="mb-6 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#14532D] via-[#166534] to-[#0F766E] text-white shadow-xl">
            <div className="grid gap-4 p-5 sm:grid-cols-[1.6fr,1fr]">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-green-100">EcoSort Rewards</p>
                <h2 className="mt-2 text-3xl font-bold">Doi diem thanh qua xanh</h2>
                <p className="mt-2 max-w-xl text-sm text-emerald-50/90">
                  Chon qua, xem quy doi va xac nhan doi ngay trong app. Moi lan doi qua se duoc luu lich su va tru diem tu dong.
                </p>
              </div>
              <div className="rounded-[24px] bg-white/12 p-4 backdrop-blur-sm">
                <p className="text-sm text-green-50/80">Diem hien co</p>
                <p className="mt-1 text-4xl font-black">{userPoints.toLocaleString('vi-VN')}</p>
                <p className="mt-1 text-sm text-green-50/80">Tong da doi: {totalRedeemedPoints.toLocaleString('vi-VN')} diem</p>
                <p className="mt-3 text-xs text-green-100/80">Moc doi qua dang dung: 200 / 700 / 1.000 / 1.500 / 2.200 diem</p>
              </div>
            </div>
          </div>

          {bannerMessage && (
            <div className="mb-4 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
              {bannerMessage}
            </div>
          )}

          <div className="mb-6 grid grid-cols-3 gap-2 rounded-2xl bg-white p-1 shadow-sm" role="tablist" aria-label="Rewards">
            {[
              { id: 'rewards', label: 'Doi qua', icon: '🎁' },
              { id: 'history', label: 'Lich su', icon: '🧾' },
              { id: 'leaderboard', label: 'BXH', icon: '🏆' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`rounded-xl px-3 py-3 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                  activeTab === tab.id ? 'bg-green-600 text-white shadow' : 'text-gray-600'
                }`}
              >
                <span aria-hidden="true">{tab.icon}</span> {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'rewards' && (
            <div className="space-y-5" role="tabpanel">
              {!user && (
                <div className="rounded-2xl border border-dashed border-green-300 bg-green-50 p-4 text-sm text-green-800">
                  Dang nhap de doi qua va luu lich su doi thuong cua ban.
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                {REWARD_CATALOG.map((reward) => {
                  const affordableCount = getMaxRedeemableCount(reward, userPoints);
                  const canRedeem = affordableCount > 0;

                  return (
                    <article
                      key={reward.id}
                      className="overflow-hidden rounded-[26px] bg-white shadow-sm ring-1 ring-gray-100"
                    >
                      <button
                        onClick={() => openRewardPreview(reward)}
                        className="block w-full text-left"
                        aria-label={`Xem chi tiet ${reward.title}`}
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
                            <h3 className="text-lg font-bold text-gray-900">{reward.title}</h3>
                            <p className="mt-1 text-sm text-gray-600">{reward.shortDescription}</p>
                          </div>
                          <div
                            className="shrink-0 rounded-2xl px-3 py-2 text-sm font-bold text-white"
                            style={{ backgroundColor: reward.color }}
                          >
                            {reward.pointsCost.toLocaleString('vi-VN')} đ
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between rounded-2xl bg-gray-50 px-3 py-2 text-sm text-gray-600">
                          <span>Toi da moi lan doi: {reward.maxPerOrder}</span>
                          <span>{user ? `Ban doi duoc toi da ${affordableCount}` : `${reward.stock} suat`}</span>
                        </div>

                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => openRewardPreview(reward)}
                            className="flex-1 rounded-full border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700"
                          >
                            Xem chi tiet
                          </button>
                          <button
                            onClick={() => openRewardPreview(reward)}
                            className="flex-1 rounded-full px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                            style={{ backgroundColor: reward.color }}
                            disabled={user ? !canRedeem : false}
                          >
                            Doi bang diem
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
            <div className="space-y-4" role="tabpanel">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-sm text-gray-500">So lan doi thuong</p>
                  <p className="mt-1 text-3xl font-bold text-gray-900">{redemptions.length}</p>
                  <p className="mt-1 text-sm text-gray-500">Tong san pham da doi: {totalRedeemedItems}</p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-sm text-gray-500">Tong diem da dung</p>
                  <p className="mt-1 text-3xl font-bold text-green-700">{totalRedeemedPoints.toLocaleString('vi-VN')}</p>
                  <p className="mt-1 text-sm text-gray-500">Diem se duoc tru tu dong ngay khi doi thanh cong</p>
                </div>
              </div>

              {!user ? (
                <div className="rounded-2xl bg-white p-6 text-center text-gray-500 shadow-sm">
                  Dang nhap de xem lich su doi thuong cua ban.
                </div>
              ) : isLoadingHistory ? (
                <div className="rounded-2xl bg-white p-6 text-center text-gray-500 shadow-sm">
                  Dang tai lich su doi thuong...
                </div>
              ) : redemptions.length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-center text-gray-500 shadow-sm">
                  Chua co lan doi thuong nao. Hay chon mot phan qua trong tab Doi qua.
                </div>
              ) : (
                <div className="space-y-3">
                  {redemptions.map((item) => {
                    const cfg = statusConfig[item.status];
                    return (
                      <div key={item.id} className="rounded-[24px] bg-white p-4 shadow-sm">
                        <div className="flex gap-4">
                          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-gray-100">
                            <Image src={item.imageSrc} alt={item.title} fill className="object-cover" sizes="96px" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold text-gray-900">{item.title}</h3>
                              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cfg.tone}`}>
                                {cfg.label}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-gray-500">
                              {item.quantity} x {item.unitPoints.toLocaleString('vi-VN')} diem
                            </p>
                            <p className="mt-1 text-sm text-gray-500">{formatDate(item.createdAt)}</p>
                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-sm text-gray-500">{getCategoryLabel(item.category)}</span>
                              <span className="text-lg font-bold text-red-600">
                                -{item.totalPointsSpent.toLocaleString('vi-VN')} diem
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div role="tabpanel">
              {isLoadingLeaderboard ? (
                <div className="rounded-2xl bg-white p-6 text-center text-gray-500 shadow-sm">
                  Dang tai bang xep hang...
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-center text-gray-500 shadow-sm">
                  Chua co du lieu.
                </div>
              ) : (
                <>
                  <div className="mb-6 grid gap-3 sm:grid-cols-3">
                    {leaderboard.slice(0, 3).map((item, index) => (
                      <div
                        key={item.uid}
                        className={`rounded-[24px] p-4 text-center shadow-sm ${
                          index === 0 ? 'bg-gradient-to-br from-yellow-100 to-amber-50' : 'bg-white'
                        }`}
                      >
                        <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white shadow">
                          {item.avatar.startsWith('http') ? (
                            <img src={item.avatar} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <span className="text-4xl">{item.avatar}</span>
                          )}
                        </div>
                        <p className="mt-3 text-sm font-semibold text-gray-800">{item.name}</p>
                        <p className="mt-1 text-xl font-bold text-green-700">{item.points.toLocaleString('vi-VN')}</p>
                        <p className="text-xs text-gray-500">Hang #{item.rank}</p>
                      </div>
                    ))}
                  </div>

                  {leaderboard.length > 3 && (
                    <div className="space-y-2">
                      {leaderboard.slice(3).map((item) => (
                        <div key={item.uid} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
                            {item.rank}
                          </div>
                          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-gray-100">
                            {item.avatar.startsWith('http') ? (
                              <img src={item.avatar} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <span className="text-xl">{item.avatar}</span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-gray-800">{item.name}</p>
                          </div>
                          <p className="font-bold text-green-700">{item.points.toLocaleString('vi-VN')} đ</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {user && (
                    <div className="mt-4 rounded-2xl border border-green-200 bg-green-50 p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-700">
                          {userRank}
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-white">
                          {user.photoURL ? (
                            <img src={user.photoURL} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <span className="text-xl">👤</span>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">Ban</p>
                        </div>
                        <p className="font-bold text-green-700">{userPoints.toLocaleString('vi-VN')} đ</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedReward && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6">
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
                onClick={closeRewardPreview}
                aria-label="Dong xem chi tiet phan qua"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl font-semibold text-gray-700 shadow"
              >
                ×
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-700">
                    {getCategoryLabel(selectedReward.category)}
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-gray-900">{selectedReward.title}</h2>
                  <p className="mt-2 text-sm text-gray-600">{selectedReward.description}</p>
                </div>
                <div
                  className="rounded-2xl px-4 py-3 text-right text-white shadow"
                  style={{ backgroundColor: selectedReward.color }}
                >
                  <p className="text-xs uppercase tracking-[0.16em] text-white/80">Quy doi</p>
                  <p className="text-2xl font-black">{selectedReward.pointsCost.toLocaleString('vi-VN')}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F8F3] p-4">
                <p className="text-sm font-semibold text-gray-800">Phan qua gom:</p>
                <ul className="mt-3 space-y-2 text-sm text-gray-600">
                  {selectedReward.details.map((detail) => (
                    <li key={detail} className="flex gap-2">
                      <span className="mt-0.5 text-green-600">•</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-3 rounded-2xl border border-gray-100 p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-gray-400">Ton mo ta</p>
                  <p className="mt-1 text-lg font-bold text-gray-900">{selectedReward.stock} suat</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-gray-400">Toi da / lan</p>
                  <p className="mt-1 text-lg font-bold text-gray-900">{selectedReward.maxPerOrder}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-gray-400">Ban co the doi</p>
                  <p className="mt-1 text-lg font-bold text-green-700">{user ? maxRedeemable : 0}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
                <p className="text-sm font-medium text-green-900">{selectedReward.redemptionNote}</p>
              </div>

              {user ? (
                <div className="space-y-4 rounded-[24px] bg-gray-50 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">So luong muon doi</p>
                      <p className="text-lg font-bold text-gray-900">
                        {selectedQuantity} x {selectedReward.pointsCost.toLocaleString('vi-VN')} diem
                      </p>
                    </div>
                    <div className="flex items-center gap-2 rounded-full bg-white p-1 shadow-sm">
                      <button
                        onClick={() => setSelectedQuantity((value) => Math.max(1, value - 1))}
                        disabled={selectedQuantity <= 1}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-gray-700 disabled:opacity-40"
                        aria-label="Giam so luong doi"
                      >
                        -
                      </button>
                      <span className="min-w-10 text-center text-base font-bold text-gray-900">{selectedQuantity}</span>
                      <button
                        onClick={() => setSelectedQuantity((value) => Math.min(maxRedeemable || 1, value + 1))}
                        disabled={maxRedeemable === 0 || selectedQuantity >= maxRedeemable}
                        className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-gray-700 disabled:opacity-40"
                        aria-label="Tang so luong doi"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
                    <div>
                      <p className="text-sm text-gray-500">Tong diem can dung</p>
                      <p className="text-xl font-black text-gray-900">{totalPreviewCost.toLocaleString('vi-VN')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Diem con lai</p>
                      <p className="text-lg font-bold text-green-700">
                        {Math.max(userPoints - totalPreviewCost, 0).toLocaleString('vi-VN')}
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
                    disabled={isRedeeming || maxRedeemable === 0}
                    className="w-full rounded-full bg-green-600 px-5 py-3 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isRedeeming ? 'Dang xu ly doi qua...' : 'Xac nhan doi qua'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3 rounded-[24px] bg-gray-50 p-4">
                  {redeemError && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {redeemError}
                    </div>
                  )}
                  <button
                    onClick={handleLogin}
                    className="w-full rounded-full bg-green-600 px-5 py-3 text-base font-semibold text-white"
                  >
                    Dang nhap de doi qua
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
