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
      <div className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#14532D] via-[#166534] to-[#16A34A] p-5 text-white shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-green-100">Streak</p>
            <h3 className="mt-2 text-4xl font-black">{currentStreak} ngày</h3>
            <p className="mt-1 text-sm text-green-50/90">Kỷ lục của bạn: {longestStreak} ngày</p>
          </div>
          <div className="rounded-2xl bg-white/12 px-3 py-2 text-right backdrop-blur-sm">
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

        <div className="mt-5 rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span>Còn {daysRemaining} ngày nữa đến badge {nextMilestone.badge}</span>
            <span>{nextMilestone.days} ngày</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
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
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-green-700"
            >
              Quét ngay
            </button>
          )}
        </div>

        <div className="mt-4 flex gap-3">
          <button
            onClick={handleShare}
            disabled={isSharing}
            className="flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm disabled:opacity-60"
          >
            {isSharing ? 'Đang tạo ảnh...' : 'Chia sẻ chuỗi'}
          </button>
          <div className="rounded-full bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm">
            ⭐ {currentPoints.toLocaleString('vi-VN')} | {totalScans} lần
          </div>
        </div>
      </div>

      <div className="pointer-events-none fixed left-[-9999px] top-0 z-[-1]">
        <div
          ref={shareRef}
          className="flex h-[1080px] w-[1080px] flex-col justify-between overflow-hidden rounded-[48px] bg-[radial-gradient(circle_at_top,#86efac_0%,#166534_45%,#0f172a_100%)] p-16 text-white"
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
