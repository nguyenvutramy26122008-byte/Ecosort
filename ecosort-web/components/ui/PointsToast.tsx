'use client';

import { useEffect, useState } from 'react';

interface PointsToastData {
  amount: number;
  reason: string;
  id: number;
}

let toastIdCounter = 0;
const listeners: Set<(toast: PointsToastData) => void> = new Set();

/**
 * Trigger a points toast from anywhere in the app.
 */
export function showPointsToast(amount: number, reason: string) {
  const toast: PointsToastData = { amount, reason, id: ++toastIdCounter };
  listeners.forEach((fn) => fn(toast));
}

export default function PointsToast() {
  const [toasts, setToasts] = useState<PointsToastData[]>([]);

  useEffect(() => {
    const handler = (toast: PointsToastData) => {
      setToasts((prev) => [...prev, toast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== toast.id));
      }, 3000);
    };

    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed left-1/2 top-20 z-[9999] flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((toast) => {
        const isPositive = toast.amount >= 0;
        const toneClass = isPositive
          ? 'bg-gradient-to-r from-green-500 to-emerald-600'
          : 'bg-gradient-to-r from-amber-500 to-orange-500';
        const icon = isPositive ? '🌟' : '🎁';
        const amountLabel = `${isPositive ? '+' : '-'}${Math.abs(toast.amount)} điểm`;

        return (
          <div
            key={toast.id}
            className={`animate-bounce-in pointer-events-auto flex items-center gap-3 rounded-2xl px-5 py-3 text-white shadow-xl ${toneClass}`}
          >
            <span className="text-2xl">{icon}</span>
            <div>
              <p className="text-lg font-bold">{amountLabel}</p>
              <p className="text-xs opacity-90">{toast.reason}</p>
            </div>
          </div>
        );
      })}
      <style jsx>{`
        @keyframes bounceIn {
          0% {
            transform: translateY(-30px) scale(0.8);
            opacity: 0;
          }
          50% {
            transform: translateY(5px) scale(1.05);
            opacity: 1;
          }
          100% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }

        .animate-bounce-in {
          animation: bounceIn 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
