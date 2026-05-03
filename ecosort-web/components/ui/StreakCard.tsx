'use client';

import { useMemo, useRef, useState } from 'react';
import { STREAK_MILESTONES } from '@/services/pointsService';
import { shareGeneratedCard } from '@/utils/shareCard';

interface StreakCardProps {
  currentStreak: number;
  longestStreak: number;
  currentPoints: number;
  totalScans: number;
  remainingShields: number;
  hasScannedToday: boolean;
  onScanNow?: () => void;
}

function getNextMilestone(streak: number) {
  return (
    STREAK_MILESTONES.find((item) => item.days > streak) ??
    STREAK_MILESTONES[STREAK_MILESTONES.length - 1]
  );
}

export default function StreakCard({
  currentStreak,
  longestStreak,
  currentPoints,
  totalScans,
  remainingShields,
  hasScannedToday,
  onScanNow,
}: StreakCardProps) {
  const [isSharing, setIsSharing] = useState(false);
  const shareRef = useRef<HTMLDivElement | null>(null);

  const nextMilestone = useMemo(() => getNextMilestone(currentStreak), [currentStreak]);
  const daysRemaining = Math.max(nextMilestone.days - currentStreak, 0);
  const baseMilestone =
    STREAK_MILESTONES
      .slice()
      .reverse()
      .find((item) => item.days <= currentStreak)?.days ?? 0;
  const progressPercent = Math.min(
    100,
    Math.round(
      ((currentStreak - baseMilestone) / Math.max(nextMilestone.days - baseMilestone, 1)) * 100
    )
  );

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
      <div className="rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 p-4 mb-4 text-white shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm opacity-80">Streak</p>
            <h3 className="text-3xl font-bold">{currentStreak} ngày</h3>
            <p className="mt-1 text-sm text-green-50/90">Kỷ lục của bạn: {longestStreak} ngày</p>
          </div>
          <div className="bg-white/20 rounded-lg px-3 py-2 text-right">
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

        <div className="mt-4 bg-white/10 rounded-xl p-3">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span>Còn {daysRemaining} ngày nữa đến badge {nextMilestone.badge}</span>
            <span>{nextMilestone.days} ngày</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 bg-white/10 rounded-xl px-3 py-3">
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
              className="px-4 py-2 bg-white text-green-600 rounded-lg font-bold text-sm active:scale-95 transition-transform"
            >
              Quét ngay
            </button>
          )}
        </div>

        <div className="mt-4 flex gap-3">
          <button
            onClick={handleShare}
            disabled={isSharing}
            className="flex-1 py-2 bg-white/15 border border-white/25 rounded-lg text-sm font-medium text-white hover:bg-white/25 transition-colors"
          >
            {isSharing ? 'Đang tạo ảnh...' : 'Chia sẻ chuỗi'}
          </button>
          <div className="rounded-full bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm">
            ⭐ {currentPoints.toLocaleString('vi-VN')} | {totalScans} lần
          </div>
        </div>
      </div>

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
              Còn {daysRemaining} ngày nữa đến “{nextMilestone.badge}”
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
