'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import TopBar from '@/components/layout/TopBar';
import QRModal from '@/components/profile/QRModal';
import PointTiersModal, { getCurrentTier, getTierEmoji } from '@/components/ui/PointTiersModal';
import { db } from '@/services/firebaseConfig';
import { useAuth } from '@/hooks/useAuth';
import { useGreenImpact } from '@/hooks/useGreenImpact';
import { useScanStore } from '@/store/scanStore';

const APP_VERSION = '3.2.2';

type ProfileModal = 'intro' | 'faq' | 'privacy' | null;
type OverlayModal = 'qr' | 'tiers' | null;

interface UserStatsSnapshot {
  totalPoints: number;
  totalScans: number;
  totalCO2Saved: number;
  currentStreak: number;
}

function ProfileStat({
  label,
  value,
  icon,
}: {
  label: React.ReactNode;
  value: string;
  icon: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm p-3 text-center">
      <span className="text-2xl mb-1">{icon}</span>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-green-50/80 mt-1">{label}</p>
    </div>
  );
}

export default function ProfilePage() {
  const { user, logout, isAdmin } = useAuth();
  const quickScan = useScanStore((state) => state.quickScan);
  const setQuickScan = useScanStore((state) => state.setQuickScan);
  const scanHistory = useScanStore((state) => state.scanHistory);
  const impact = useGreenImpact();
  const [firebaseStats, setFirebaseStats] = useState<UserStatsSnapshot | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showTiersModal, setShowTiersModal] = useState(false);
  const [activeModal, setActiveModal] = useState<ProfileModal>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    document.body.style.overflow = activeModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [activeModal]);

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

  const faqItems = [
    {
      q: 'EcoSort có miễn phí không?',
      a: 'Hoàn toàn miễn phí. EcoSort không thu phí người dùng ở bất kỳ tính năng nào.',
    },
    {
      q: 'Dữ liệu của tôi được lưu ở đâu?',
      a: 'Dữ liệu tài khoản, điểm thưởng, lịch sử scan và báo cáo được lưu để vận hành tính năng. QR cá nhân chỉ mã hóa UID, không chứa email hay số điện thoại.',
    },
    {
      q: 'AI nhận diện rác có chính xác không?',
      a: 'EcoSort sử dụng Gemini AI của Google. Độ chính xác phụ thuộc vào chất lượng ảnh chụp, vì vậy hãy chụp rõ nét và đủ sáng để có kết quả tốt nhất.',
    },
    {
      q: 'Ảnh tôi chụp có bị lưu lại không?',
      a: 'Ảnh scan và ảnh báo cáo chỉ được dùng cho phân tích và các tính năng liên quan mà bạn chủ động sử dụng trong ứng dụng.',
    },
    {
      q: 'Điểm tích lũy dùng để làm gì?',
      a: 'Điểm tích lũy dùng để đổi voucher, quà tặng và theo dõi streak trong tab Thưởng.',
    },
    {
      q: 'Tại sao cần phân loại rác tại nguồn?',
      a: 'Phân loại tại nguồn giúp tăng tỉ lệ tái chế, giảm lượng rác chôn lấp và giảm chi phí xử lý môi trường.',
    },
  ];

  return (
    <>
      <TopBar title="Hồ sơ" />
      <div className="flex-1 overflow-y-auto">
        <div className="w-full p-4 pb-24">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 mb-6 text-white">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-white/30 bg-white/10">
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="Avatar người dùng"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl">
                    👤
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs opacity-80">
                  Tài khoản EcoSort
                </p>
                <h2 className="mt-1 truncate text-2xl font-bold">
                  {user?.displayName || 'Người dùng'}
                </h2>
                <p className="text-sm opacity-80 truncate">
                  {user?.email || ''}
                </p>
                <p className="mt-2 text-sm text-green-100/90">
                  Streak hiện tại: {summary.currentStreak} ngày
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => setShowQRModal(true)}
                className="mt-4 w-full py-2 bg-white text-green-600 rounded-lg font-bold shadow-sm active:scale-95 transition-transform"
              >
                Mã QR của tôi
              </button>
              <button
                onClick={logout}
                className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-white/15 hover:bg-white/25 rounded-lg text-sm font-medium transition-colors active:scale-95"
              >
                Đăng xuất
              </button>
            </div>
          </div>

          <div className="mt-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4">
            <div className="grid grid-cols-3 gap-3">
              <ProfileStat
                icon="📷"
                label="Tổng scan"
                value={summary.totalScans.toLocaleString('vi-VN')}
              />
              <ProfileStat
                icon="⭐"
                label={<><span className="text-xs">{getTierEmoji(getCurrentTier(summary.totalPoints).key)}</span> Tổng điểm</>}
                value={summary.totalPoints.toLocaleString('vi-VN')}
              />
              <ProfileStat
                icon="🌿"
                label={<>CO<sub className="text-[0.6em] font-bold align-baseline relative top-[0.3em]">2</sub> tiết kiệm</>}
                value={`${summary.totalCO2Saved.toFixed(2)} kg`}
              />
            </div>
            <button
              onClick={() => setShowTiersModal(true)}
              className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-white/15 hover:bg-white/25 rounded-lg text-sm font-medium text-white transition-colors active:scale-95"
            >
              {getTierEmoji(getCurrentTier(summary.totalPoints).key)} Xem mốc thưởng →
            </button>
          </div>

          <div className="mt-6 rounded-xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-lg font-bold text-gray-800">
                Cài đặt tài khoản
              </h3>
              <Link
                href="/rewards"
                className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700"
              >
                Mở phần thưởng
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between py-2">
                <div className="pr-4">
                  <p className="text-sm font-semibold text-gray-900">Scan nhanh</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Bỏ qua bước xem trước ảnh, phân tích ngay sau khi chụp.
                  </p>
                </div>
                <button
                  role="switch"
                  aria-checked={quickScan}
                  onClick={() => setQuickScan(!quickScan)}
                  className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${
                    quickScan ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      quickScan ? 'translate-x-8' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="bg-white rounded-xl p-4 border border-gray-100">
                <p className="text-sm font-semibold text-gray-900">Thông báo</p>
                <p className="mt-1 text-xs text-gray-500">
                  Phase hiện tại chưa bật module push notification. UI này được giữ
                  để nối với phase sau.
                </p>
              </div>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-3 bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-4 text-white hover:from-gray-800 hover:to-gray-700 transition-all active:scale-[0.98]"
                >
                  <div>
                    <p className="text-sm font-semibold">Trang quản trị</p>
                    <p className="mt-1 text-xs text-gray-300">
                      Truy cập dashboard admin của EcoSort.
                    </p>
                  </div>
                  <span className="text-xl">→</span>
                </Link>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-800">Thông tin ứng dụng</h3>
                <p className="mt-1 text-xs text-gray-500">Phiên bản {APP_VERSION}</p>
              </div>
              <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
                Mới nhất
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-white p-4 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800">Về EcoSort</h3>
            <div className="mt-3 flex flex-col divide-y divide-gray-100">
              <button
                onClick={() => setActiveModal('intro')}
                className="-mx-4 flex items-center gap-3 px-4 py-3 text-left transition hover:bg-gray-50"
              >
                <svg
                  className="h-5 w-5 shrink-0 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="flex-1 text-sm text-gray-700">Về chúng tôi</span>
                <svg
                  className="h-4 w-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>

              <button
                onClick={() => setActiveModal('faq')}
                className="-mx-4 flex items-center gap-3 px-4 py-3 text-left transition hover:bg-gray-50"
              >
                <svg
                  className="h-5 w-5 shrink-0 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="flex-1 text-sm text-gray-700">
                  Câu hỏi thường gặp
                </span>
                <svg
                  className="h-4 w-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>

              <button
                onClick={() => setActiveModal('privacy')}
                className="-mx-4 flex items-center gap-3 px-4 py-3 text-left transition hover:bg-gray-50"
              >
                <svg
                  className="h-5 w-5 shrink-0 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <span className="flex-1 text-sm text-gray-700">
                  Chính sách bảo mật
                </span>
                <svg
                  className="h-4 w-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>

              <div className="-mx-4 px-4 py-3">
                <div className="flex items-center gap-3">
                  <svg
                    className="h-5 w-5 shrink-0 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                    />
                  </svg>
                  <div>
                    <p className="text-xs text-gray-500">© 2026 EcoSort</p>
                    <p className="text-xs text-gray-400">Phiên bản {APP_VERSION}</p>
                    <p className="text-xs text-gray-400">
                      Phát triển bởi Lương Hải Anh - Giáo viên trường THPT Chuyên Nguyễn Trãi
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {user && (
        <QRModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          uid={user.uid}
          displayName={user.displayName || 'Người dùng EcoSort'}
          photoURL={user.photoURL}
        />
      )}

      {activeModal === 'intro' && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="max-h-[calc(100dvh-80px)] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-white transition-transform duration-300 mb-[60px]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 border-b border-gray-100 bg-white px-6 pb-4 pt-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">
                  Giới thiệu về EcoSort
                </h2>
                <button
                  onClick={() => setActiveModal(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-transform hover:bg-gray-200 active:scale-95"
                  aria-label="Đóng"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6">
              <p className="mb-4 text-sm leading-relaxed text-gray-600">
                EcoSort là ứng dụng phân loại rác thải thông minh sử dụng AI, được
                phát triển nhằm góp phần thực hiện mục tiêu chuyển đổi xanh của thành
                phố Hải Phòng.
              </p>
              <p className="mb-4 text-sm leading-relaxed text-gray-600">
                Chỉ cần chụp ảnh rác thải, AI sẽ nhận diện loại rác và hướng dẫn bạn
                phân loại, xử lý đúng cách, giúp giảm thiểu ô nhiễm và bảo vệ môi
                trường.
              </p>
              <p className="text-sm leading-relaxed text-gray-600">
                Mỗi lần bạn phân loại đúng là một hành động nhỏ tạo nên sự thay đổi
                lớn cho thành phố xanh.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'faq' && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="max-h-[calc(100dvh-80px)] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-white transition-transform duration-300 mb-[60px]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 border-b border-gray-100 bg-white px-6 pb-4 pt-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">
                  Câu hỏi thường gặp
                </h2>
                <button
                  onClick={() => setActiveModal(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-transform hover:bg-gray-200 active:scale-95"
                  aria-label="Đóng"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-4">
              {faqItems.map((item, index) => (
                <div key={index} className="border-b border-gray-100 last:border-0">
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="flex w-full items-center justify-between py-4 text-left"
                  >
                    <span className="flex-1 pr-4 text-sm font-medium text-gray-800">
                      {item.q}
                    </span>
                    <svg
                      className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${
                        openFaq === index ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                  {openFaq === index && (
                    <div className="pb-4">
                      <p className="text-sm leading-relaxed text-gray-500">{item.a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModal === 'privacy' && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="max-h-[calc(100dvh-80px)] w-full max-w-[430px] overflow-y-auto rounded-t-3xl bg-white transition-transform duration-300 mb-[60px]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 border-b border-gray-100 bg-white px-6 pb-4 pt-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">
                  Chính sách bảo mật
                </h2>
                <button
                  onClick={() => setActiveModal(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-transform hover:bg-gray-200 active:scale-95"
                  aria-label="Đóng"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6">
              <p className="mb-6 text-xs text-gray-400">
                Cập nhật lần cuối: tháng 5 năm 2026
              </p>

              <h3 className="mb-2 text-sm font-bold text-gray-800">THU THẬP DỮ LIỆU</h3>
              <p className="mb-6 text-sm leading-relaxed text-gray-600">
                EcoSort lưu các dữ liệu cần thiết để vận hành tính năng như tài khoản,
                lịch sử scan, điểm thưởng, báo cáo vi phạm và ảnh bạn chủ động gửi lên.
              </p>

              <h3 className="mb-2 text-sm font-bold text-gray-800">QR CÁ NHÂN</h3>
              <p className="mb-6 text-sm leading-relaxed text-gray-600">
                Mã QR cá nhân chỉ mã hóa UID của Firebase Auth. EcoSort không đưa email,
                số điện thoại hay thông tin nhận dạng nhạy cảm vào QR.
              </p>

              <h3 className="mb-2 text-sm font-bold text-gray-800">ẢNH VÀ AI</h3>
              <p className="mb-6 text-sm leading-relaxed text-gray-600">
                Ảnh bạn chụp được dùng cho phân tích AI và các tính năng tương ứng trong
                ứng dụng. Việc xử lý phụ thuộc vào luồng scan hoặc báo cáo mà bạn chủ động sử dụng.
              </p>

              <h3 className="mb-2 text-sm font-bold text-gray-800">QUYỀN TRUY CẬP</h3>
              <p className="text-sm leading-relaxed text-gray-600">
                EcoSort chỉ yêu cầu các quyền cần thiết như camera để quét ảnh. Ứng dụng
                không tự ý truy cập danh bạ hay các dữ liệu cá nhân không liên quan.
              </p>
            </div>
          </div>
        </div>
      )}

      <PointTiersModal
        isOpen={showTiersModal}
        onClose={() => setShowTiersModal(false)}
        currentPoints={summary.totalPoints}
      />
    </>
  );
}
