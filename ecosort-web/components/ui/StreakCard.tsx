'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  getHighestReachedStreakMilestone,
  getNextStreakMilestone,
  STREAK_MILESTONES,
} from '@/services/pointsService';
import { shareGeneratedCard } from '@/utils/shareCard';

interface StreakCardProps {
  currentStreak: number;
  longestStreak: number;
  currentPoints: number;
  totalScans: number;
  remainingShields: number;
  hasScannedToday: boolean;
  currentRank: number | null;
  onScanNow?: () => void;
}

export default function StreakCard({
  currentStreak,
  longestStreak,
  currentPoints,
  totalScans,
  remainingShields,
  hasScannedToday,
  currentRank,
  onScanNow,
}: StreakCardProps) {
  const [isSharing, setIsSharing] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const shareRef = useRef<HTMLDivElement | null>(null);

  const highestReachedMilestone = useMemo(
    () => getHighestReachedStreakMilestone(currentStreak),
    [currentStreak]
  );
  const nextMilestone = useMemo(() => getNextStreakMilestone(currentStreak), [currentStreak]);
  const isAtMaxMilestone = currentStreak >= STREAK_MILESTONES[STREAK_MILESTONES.length - 1].days;
  const daysRemaining = isAtMaxMilestone ? 0 : Math.max(nextMilestone.days - currentStreak, 0);
  const baseMilestone = highestReachedMilestone?.days ?? 0;
  const progressPercent = isAtMaxMilestone
    ? 100
    : Math.min(
        100,
        Math.round(
          ((currentStreak - baseMilestone) /
            Math.max(nextMilestone.days - baseMilestone, 1)) *
            100
        )
      );

  useEffect(() => {
    if (!isDetailOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isDetailOpen]);

  const handleShare = async () => {
    if (!shareRef.current) return;
    try {
      setIsSharing(true);
      await shareGeneratedCard({
        element: shareRef.current,
        fileName: `ecosort-streak-${currentStreak}.png`,
        title: 'EcoSort streak',
        text: `Tôi đang có chuỗi ${currentStreak} ngày liên tiếp trên EcoSort.`,
      });
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <>
      <div className="mb-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 p-4 text-white shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm opacity-80">Streak</p>
            <h3 className="text-3xl font-bold">{currentStreak} ngày</h3>
            <p className="mt-1 text-sm text-green-50/90">Kỷ lục của bạn: {longestStreak} ngày</p>
          </div>
          <div className="rounded-lg bg-white/20 px-3 py-2 text-right">
            <p className="text-xs text-green-100/80">Shield tháng này</p>
            <p className="text-2xl font-black">🛡️ {remainingShields}/3</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1 text-xl">
          {Array.from({ length: Math.min(currentStreak, 7) }).map((_, index) => (
            <span key={index}>🔥</span>
          ))}
          {currentStreak > 7 && (
            <span className="ml-2 text-sm font-semibold text-green-50/90">+{currentStreak - 7}</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsDetailOpen(true)}
          className="mt-4 block w-full rounded-xl bg-white/10 p-3 text-left transition hover:bg-white/15"
        >
          <div className="mb-2 flex items-center justify-between text-sm">
            <span>
              {isAtMaxMilestone
                ? 'Bạn đã mở khóa toàn bộ badge streak'
                : `Còn ${daysRemaining} ngày nữa đến badge ${nextMilestone.badge}`}
            </span>
            <span>{isAtMaxMilestone ? 'Hoàn thành' : `${nextMilestone.days} ngày`}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white" style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-medium text-green-50/90">
            <span>
              {highestReachedMilestone
                ? `Badge hiện tại: ${highestReachedMilestone.badge}`
                : 'Bạn đang trên đường mở khóa badge đầu tiên'}
            </span>
            <span>Xem mốc & hạng</span>
          </div>
        </button>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white/10 px-3 py-3">
          <div>
            <p className="text-sm font-semibold">
              {hasScannedToday ? '✅ Hôm nay đã scan' : '⚠️ Scan hôm nay để giữ chuỗi'}
            </p>
            <p className="text-xs text-green-100/90">
              {hasScannedToday
                ? 'Chuỗi của bạn đang an toàn.'
                : 'Bỏ lỡ hôm nay có thể làm mất streak nếu đã hết shield.'}
            </p>
          </div>
          {!hasScannedToday && onScanNow && (
            <button
              onClick={onScanNow}
              className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-green-600 transition-transform active:scale-95"
            >
              Quét ngay
            </button>
          )}
        </div>

        <div className="mt-4 flex gap-3">
          <button
            onClick={handleShare}
            disabled={isSharing}
            className="flex-1 rounded-lg border border-white/25 bg-white/15 py-2 text-sm font-medium text-white transition-colors hover:bg-white/25"
          >
            {isSharing ? 'Đang tạo ảnh...' : 'Chia sẻ chuỗi'}
          </button>
          <div className="rounded-full bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm">
            ⭐ {currentPoints.toLocaleString('vi-VN')} | {totalScans} lần
          </div>
        </div>
      </div>

      {isDetailOpen && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50"
          onClick={() => setIsDetailOpen(false)}
        >
          <div
            className="max-h-[calc(100dvh-80px)] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-gray-50 shadow-2xl mb-[60px]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 rounded-t-3xl border-b border-gray-100 bg-white px-6 pb-4 pt-6">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-gray-300" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-600">
                    Streak Milestones
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-gray-900">Lộ trình huy hiệu của bạn</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDetailOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-transform hover:bg-gray-200 active:scale-95"
                  aria-label="Đóng chi tiết streak"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="space-y-4 p-4">
              <div className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-gray-100">
                <div className="flex items-center gap-5">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-green-50 p-1 ring-2 ring-green-200">
                    <Image
                      src={highestReachedMilestone?.imageSrc ?? nextMilestone.imageSrc}
                      alt={highestReachedMilestone?.badge ?? nextMilestone.badge}
                      fill
                      className="object-contain p-2"
                      sizes="96px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-green-600">
                      {highestReachedMilestone ? 'Badge cao nhất đã đạt' : 'Badge đang hướng tới'}
                    </p>
                    <h4 className="mt-1 text-2xl font-bold text-gray-900">
                      {highestReachedMilestone?.badge ?? nextMilestone.badge}
                    </h4>
                    <p className="mt-1 text-sm text-gray-500">
                      {highestReachedMilestone?.description ?? nextMilestone.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-green-50 p-3 text-center">
                    <p className="text-[10px] font-medium text-green-700/70">Streak</p>
                    <p className="mt-1 text-lg font-black text-green-800">{currentStreak}</p>
                    <p className="text-[10px] text-green-700/70">ngày</p>
                  </div>
                  <div className="rounded-2xl bg-blue-50 p-3 text-center">
                    <p className="text-[10px] font-medium text-blue-700/70">Hạng</p>
                    <p className="mt-1 text-lg font-black text-blue-800">
                      {currentRank ? `#${currentRank}` : '—'}
                    </p>
                    <p className="text-[10px] text-blue-700/70">toàn cầu</p>
                  </div>
                  <div className="rounded-2xl bg-amber-50 p-3 text-center">
                    <p className="text-[10px] font-medium text-amber-700/70">Điểm</p>
                    <p className="mt-1 text-lg font-black text-amber-800">{currentPoints.toLocaleString('vi-VN')}</p>
                    <p className="text-[10px] text-amber-700/70">hiện có</p>
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] bg-white p-4 shadow-sm ring-1 ring-gray-100">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-700">
                      Mốc tiếp theo
                    </p>
                    <h4 className="mt-1 text-lg font-bold text-gray-900">{nextMilestone.badge}</h4>
                    <p className="mt-1 text-sm text-gray-600">
                      {isAtMaxMilestone
                        ? 'Bạn đã đi hết toàn bộ lộ trình streak trong EcoSort.'
                        : `Khi đạt ${nextMilestone.days} ngày, bạn nhận thêm ${nextMilestone.points} điểm thưởng.`}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-green-50 px-4 py-3 text-right">
                    <p className="text-xs text-green-600">{isAtMaxMilestone ? 'Hoàn thành' : 'Thưởng mốc'}</p>
                    <p className="mt-1 text-2xl font-black text-green-700">
                      {isAtMaxMilestone ? '∞' : `+${nextMilestone.points}`}
                    </p>
                  </div>
                </div>
                {!isAtMaxMilestone && (
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                )}
              </div>

              <div className="rounded-[28px] bg-white p-5 shadow-sm ring-1 ring-gray-100">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">Các mốc huy hiệu</h4>
                    <p className="mt-1 text-sm text-gray-500">
                      Xem trước phần thưởng và theo dõi hành trình chạm mốc mới.
                    </p>
                  </div>
                  <div className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
                    🛡️ {remainingShields}/3 shield
                  </div>
                </div>

                <div className="space-y-3">
                  {STREAK_MILESTONES.map((milestone) => {
                    const isUnlocked = currentStreak >= milestone.days;
                    const isCurrentTarget = !isUnlocked && milestone.days === nextMilestone.days;

                    return (
                      <div
                        key={milestone.key}
                        className={`rounded-[24px] p-4 transition ${
                          isUnlocked
                            ? 'bg-green-50 ring-1 ring-green-100'
                            : isCurrentTarget
                              ? 'bg-[#F5F8F3] ring-1 ring-green-200'
                              : 'bg-white ring-1 ring-gray-100'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                            <Image
                              src={milestone.imageSrc}
                              alt={milestone.badge}
                              fill
                              className="object-contain p-2"
                              sizes="72px"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h5 className="text-base font-bold text-gray-900">{milestone.badge}</h5>
                              <span
                                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                  isUnlocked
                                    ? 'bg-green-600 text-white'
                                    : isCurrentTarget
                                      ? 'bg-green-100 text-green-700'
                                      : 'bg-gray-100 text-gray-500'
                                }`}
                              >
                                {isUnlocked ? 'Đã đạt' : isCurrentTarget ? 'Mốc tiếp theo' : 'Chưa mở'}
                              </span>
                            </div>

                            <p className="mt-1 text-sm text-gray-600">{milestone.description}</p>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-100">
                                {milestone.days} ngày
                              </span>
                              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-100">
                                +{milestone.points} điểm
                              </span>
                              {!isUnlocked && (
                                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-500 ring-1 ring-gray-100">
                                  Còn {Math.max(milestone.days - currentStreak, 0)} ngày
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      <div aria-hidden="true" className="pointer-events-none absolute overflow-hidden" style={{ width: 0, height: 0 }}>
        <div
          ref={shareRef}
          style={{ width: 1080, height: 1080 }}
          className="flex flex-col justify-between overflow-hidden rounded-[48px] bg-[radial-gradient(circle_at_top,#86efac_0%,#166534_45%,#0f172a_100%)] p-16 text-white"
        >
          <div>
            <p className="text-5xl font-black tracking-[0.18em]">EcoSort</p>
            <p className="mt-6 text-[120px] font-black">🔥 {currentStreak}</p>
            <p className="text-6xl font-bold">ngày liên tiếp phân loại rác</p>
          </div>
          <div>
            <div className="mb-4 h-6 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-white" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="text-3xl font-semibold">
              {isAtMaxMilestone
                ? 'Bạn đã mở khóa toàn bộ huy hiệu streak'
                : `Còn ${daysRemaining} ngày nữa đến “${nextMilestone.badge}”`}
            </p>
            <p className="mt-6 text-3xl">
              Tổng: {currentPoints.toLocaleString('vi-VN')}⭐ | {totalScans} lần scan
            </p>
            <p className="mt-4 text-3xl">ecosort-haiphong.netlify.app</p>
          </div>
        </div>
      </div>
    </>
  );
}
