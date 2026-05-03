'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Trophy, Gift, Star, Crown, Sprout, TreePine, Award } from 'lucide-react';

export interface PointTier {
  key: string;
  name: string;
  minPoints: number;
  maxPoints: number | null; // null = unlimited
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  reward: string;
}

export const POINT_TIERS: PointTier[] = [
  {
    key: 'mam-xanh',
    name: 'Mầm xanh',
    minPoints: 0,
    maxPoints: 99,
    icon: <Sprout className="w-6 h-6" />,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    reward: 'Bắt đầu hành trình xanh',
  },
  {
    key: 'ban-xanh',
    name: 'Người bạn xanh',
    minPoints: 100,
    maxPoints: 499,
    icon: <TreePine className="w-6 h-6" />,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    reward: 'Sticker EcoSort độc quyền',
  },
  {
    key: 'chien-binh',
    name: 'Chiến binh xanh',
    minPoints: 500,
    maxPoints: 999,
    icon: <Award className="w-6 h-6" />,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    reward: 'Voucher giảm giá sản phẩm xanh',
  },
  {
    key: 'anh-hung',
    name: 'Anh hùng Trái Đất',
    minPoints: 1000,
    maxPoints: null,
    icon: <Crown className="w-6 h-6" />,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    reward: 'Quà tặng đặc biệt + Chứng nhận',
  },
];

export function getCurrentTier(points: number): PointTier {
  for (let i = POINT_TIERS.length - 1; i >= 0; i--) {
    if (points >= POINT_TIERS[i].minPoints) {
      return POINT_TIERS[i];
    }
  }
  return POINT_TIERS[0];
}

export function getNextTier(points: number): PointTier | null {
  const currentTier = getCurrentTier(points);
  const currentIndex = POINT_TIERS.findIndex((t) => t.key === currentTier.key);
  if (currentIndex < POINT_TIERS.length - 1) {
    return POINT_TIERS[currentIndex + 1];
  }
  return null;
}

export function getTierEmoji(tierKey: string): string {
  switch (tierKey) {
    case 'mam-xanh': return '🌱';
    case 'ban-xanh': return '🌿';
    case 'chien-binh': return '🌳';
    case 'anh-hung': return '🏆';
    default: return '🌱';
  }
}

interface PointTiersModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPoints: number;
}

export default function PointTiersModal({ isOpen, onClose, currentPoints }: PointTiersModalProps) {
  const [mounted, setMounted] = useState(false);
  const currentTier = getCurrentTier(currentPoints);
  const nextTier = getNextTier(currentPoints);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!mounted || !isOpen) return null;

  // Progress to next tier
  const progressPercent = nextTier
    ? Math.min(
        ((currentPoints - currentTier.minPoints) /
          (nextTier.minPoints - currentTier.minPoints)) *
          100,
        100
      )
    : 100;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-md max-h-[90vh] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-300">
        {/* Drag indicator */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-50 rounded-xl">
              <Trophy className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Mốc điểm & Phần thưởng</h2>
              <p className="text-xs text-gray-500">Thu thập điểm để nhận quà</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Current progress */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">{getTierEmoji(currentTier.key)}</span>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{currentTier.name}</p>
                  <p className="text-xs text-gray-500">Hạng hiện tại</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">{currentPoints}</p>
                <p className="text-xs text-gray-500">điểm</p>
              </div>
            </div>

            {nextTier && (
              <>
                <div className="w-full bg-white/60 rounded-full h-2.5 mb-2">
                  <div
                    className="bg-gradient-to-r from-green-400 to-emerald-500 h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600 text-center">
                  Còn <span className="font-bold text-green-600">{nextTier.minPoints - currentPoints}</span> điểm nữa để đạt{' '}
                  <span className="font-semibold">{nextTier.name}</span>
                </p>
              </>
            )}

            {!nextTier && (
              <p className="text-xs text-center text-amber-600 font-medium mt-1">
                🎉 Bạn đã đạt hạng cao nhất!
              </p>
            )}
          </div>

          {/* Tier list */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              Các mốc thưởng
            </h3>

            {POINT_TIERS.map((tier) => {
              const isReached = currentPoints >= tier.minPoints;
              const isCurrent = tier.key === currentTier.key;

              return (
                <div
                  key={tier.key}
                  className={`relative rounded-xl p-4 border-2 transition-all ${
                    isCurrent
                      ? `${tier.bgColor} ${tier.borderColor} shadow-sm`
                      : isReached
                        ? 'bg-gray-50 border-gray-200'
                        : 'bg-white border-gray-100 opacity-60'
                  }`}
                >
                  {isCurrent && (
                    <div className="absolute -top-2 right-3 px-2 py-0.5 bg-green-500 text-white text-[10px] font-bold rounded-full">
                      HIỆN TẠI
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    <div
                      className={`flex-shrink-0 p-2 rounded-xl ${
                        isReached ? tier.bgColor : 'bg-gray-100'
                      }`}
                    >
                      <span className={isReached ? tier.color : 'text-gray-400'}>
                        {tier.icon}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-bold ${isReached ? 'text-gray-900' : 'text-gray-400'}`}>
                          {getTierEmoji(tier.key)} {tier.name}
                        </h4>
                        <span className={`text-xs font-semibold ${isReached ? tier.color : 'text-gray-400'}`}>
                          {tier.minPoints}{tier.maxPoints ? `–${tier.maxPoints}` : '+'} đ
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Gift className={`w-3.5 h-3.5 ${isReached ? 'text-pink-500' : 'text-gray-300'}`} />
                        <p className={`text-xs ${isReached ? 'text-gray-600' : 'text-gray-400'}`}>
                          {tier.reward}
                        </p>
                      </div>
                      {isReached && !isCurrent && (
                        <p className="text-[10px] text-green-600 font-medium mt-1">✓ Đã đạt</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Top Tier Monthly/Quarterly */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-100">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-5 h-5 text-amber-600" />
              <h3 className="text-sm font-bold text-gray-800">
                Top Tier hàng tháng/quý
              </h3>
            </div>
            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex items-start gap-2">
                <span className="text-base">🥇</span>
                <p><span className="font-semibold text-amber-700">Top 1</span> — Phần thưởng giá trị cao + Danh hiệu đặc biệt</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-base">🥈</span>
                <p><span className="font-semibold text-gray-600">Top 2</span> — Voucher ưu đãi + Huy hiệu bạc</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-base">🥉</span>
                <p><span className="font-semibold text-orange-600">Top 3</span> — Quà lưu niệm xanh</p>
              </div>
              <p className="text-[11px] text-gray-500 mt-2 pt-2 border-t border-amber-100">
                * BXH được cập nhật real-time. Phần thưởng do Admin trao cuối mỗi kỳ.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
