'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import TopBar from '@/components/layout/TopBar';
import QRModal from '@/components/profile/QRModal';
import { db } from '@/services/firebaseConfig';
import { useAuth } from '@/hooks/useAuth';
import { useGreenImpact } from '@/hooks/useGreenImpact';
import { useScanStore } from '@/store/scanStore';

interface UserStatsSnapshot {
  totalPoints: number;
  totalScans: number;
  totalCO2Saved: number;
  currentStreak: number;
}

function ProfileStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className={`rounded-2xl p-4 ${tone}`}>
      <p className="text-xs uppercase tracking-[0.14em] text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-black text-gray-900">{value}</p>
    </div>
  );
}

export default function ProfilePage() {
  const { user, loginWithGoogle, logout, isAdmin } = useAuth();
  const quickScan = useScanStore((state) => state.quickScan);
  const setQuickScan = useScanStore((state) => state.setQuickScan);
  const scanHistory = useScanStore((state) => state.scanHistory);
  const impact = useGreenImpact();
  const [firebaseStats, setFirebaseStats] = useState<UserStatsSnapshot | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    if (!user) return;

    const unsub = onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
      if (!snapshot.exists()) return;
      const data = snapshot.data();
      setFirebaseStats({
        totalPoints: Number(data.totalPoints || 0),
        totalScans: Number(data.totalScans || 0),
        totalCO2Saved: Number(data.totalCO2Saved || 0),
        currentStreak: Number(data.currentStreak || 0),
      });
    });

    return () => unsub();
  }, [user]);

  const summary = useMemo(() => {
    if (user && firebaseStats) {
      return firebaseStats;
    }

    return {
      totalPoints: scanHistory.length * 5,
      totalScans: scanHistory.length,
      totalCO2Saved: impact.totalCO2Saved,
      currentStreak: 0,
    };
  }, [firebaseStats, impact.totalCO2Saved, scanHistory.length, user]);

  return (
    <>
      <TopBar title="Ho so" />
      <div className="flex-1 overflow-y-auto bg-[#F6F8F4]">
        <div className="mx-auto w-full max-w-3xl p-4 pb-24">
          <div className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#14532D] via-[#166534] to-[#10B981] p-5 text-white shadow-xl">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-white/30 bg-white/10">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Avatar nguoi dung" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl">👤</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm uppercase tracking-[0.2em] text-green-100">Tai khoan EcoSort</p>
                <h2 className="mt-1 truncate text-2xl font-black">{user?.displayName || 'Nguoi dung an danh'}</h2>
                <p className="truncate text-sm text-green-50/90">{user?.email || 'Dang su dung o che do khach'}</p>
                <p className="mt-2 text-sm text-green-100/90">Streak hien tai: {summary.currentStreak} ngay</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {!user ? (
                <button
                  onClick={async () => {
                    const result = await loginWithGoogle();
                    if (result?.error) alert(result.error);
                  }}
                  className="rounded-full bg-white px-4 py-3 text-sm font-semibold text-green-700"
                >
                  Dang nhap voi Google
                </button>
              ) : (
                <>
                  <button
                    onClick={() => setShowQRModal(true)}
                    className="rounded-full bg-white px-4 py-3 text-sm font-semibold text-green-700"
                  >
                    Ma QR cua toi
                  </button>
                  <button
                    onClick={logout}
                    className="rounded-full border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white"
                  >
                    Dang xuat
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <ProfileStat label="Tong scan" value={summary.totalScans.toLocaleString('vi-VN')} tone="bg-white shadow-sm" />
            <ProfileStat label="Tong diem" value={summary.totalPoints.toLocaleString('vi-VN')} tone="bg-white shadow-sm" />
            <ProfileStat label="CO2 tiet kiem" value={`${summary.totalCO2Saved.toFixed(2)} kg`} tone="bg-white shadow-sm" />
          </div>

          <div className="mt-6 rounded-[28px] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.16em] text-green-700">Settings</p>
                <h3 className="mt-1 text-xl font-bold text-gray-900">Cai dat tai khoan</h3>
              </div>
              <Link
                href="/rewards"
                className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700"
              >
                Mo Phan thuong
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-[#F7FAF7] px-4 py-4">
                <div className="pr-4">
                  <p className="text-sm font-semibold text-gray-900">Scan nhanh</p>
                  <p className="mt-1 text-xs text-gray-500">Bo qua buoc xem truoc anh, phan tich ngay sau khi chup.</p>
                </div>
                <button
                  role="switch"
                  aria-checked={quickScan}
                  onClick={() => setQuickScan(!quickScan)}
                  className={`relative h-7 w-14 rounded-full transition-colors ${quickScan ? 'bg-green-500' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${quickScan ? 'translate-x-8' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="rounded-2xl bg-[#F7FAF7] p-4">
                <p className="text-sm font-semibold text-gray-900">Thong bao</p>
                <p className="mt-1 text-xs text-gray-500">Phase hien tai chua bat module push notification. UI nay duoc giu de noi voi phase sau.</p>
              </div>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center justify-between rounded-2xl bg-[#111827] px-4 py-4 text-white"
                >
                  <div>
                    <p className="text-sm font-semibold">Trang quan tri</p>
                    <p className="mt-1 text-xs text-gray-300">Truy cap dashboard admin cua EcoSort.</p>
                  </div>
                  <span className="text-xl">→</span>
                </Link>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-[28px] bg-white p-5 shadow-sm">
            <p className="text-sm uppercase tracking-[0.16em] text-green-700">EcoSort V2</p>
            <h3 className="mt-1 text-xl font-bold text-gray-900">Trang ca nhan gon hon, dung muc dich hon</h3>
            <p className="mt-2 text-sm text-gray-600">
              Lich su scan, diem, streak va bang xep hang da duoc dua sang tab Thuong. Ho so nay tap trung vao dinh danh, QR ca nhan va cai dat.
            </p>
          </div>
        </div>
      </div>

      {user && (
        <QRModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          uid={user.uid}
          displayName={user.displayName || 'Nguoi dung EcoSort'}
        />
      )}
    </>
  );
}
