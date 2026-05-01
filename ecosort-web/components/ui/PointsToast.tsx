'use client';

import { useState, useEffect, useCallback } from 'react';

interface PointsToastData {
  amount: number;
  reason: string;
  id: number;
}

let toastIdCounter = 0;
const listeners: Set<(toast: PointsToastData) => void> = new Set();

/**
 * Trigger a points toast from anywhere in the app
 */
export function showPointsToast(amount: number, reason: string) {
  const toast: PointsToastData = { amount, reason, id: ++toastIdCounter };
  listeners.forEach(fn => fn(toast));
}

/**
 * PointsToast component — renders animated toasts for point gains
 * Place this component once in your layout
 */
export default function PointsToast() {
  const [toasts, setToasts] = useState<PointsToastData[]>([]);

  useEffect(() => {
    const handler = (toast: PointsToastData) => {
      setToasts(prev => [...prev, toast]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== toast.id));
      }, 3000);
    };

    listeners.add(handler);
    return () => { listeners.delete(handler); };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-bounce-in bg-gradient-to-r from-green-500 to-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 pointer-events-auto"
        >
          <span className="text-2xl">🌟</span>
          <div>
            <p className="text-lg font-bold">+{toast.amount} điểm</p>
            <p className="text-xs opacity-90">{toast.reason}</p>
          </div>
        </div>
      ))}
      <style jsx>{`
        @keyframes bounceIn {
          0% { transform: translateY(-30px) scale(0.8); opacity: 0; }
          50% { transform: translateY(5px) scale(1.05); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounceIn 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
