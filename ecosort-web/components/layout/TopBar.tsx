'use client';

import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';

interface TopBarProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
}

export default function TopBar({ title, showBack = false, onBack }: TopBarProps) {
  const { user, loginWithGoogle } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
      <div className="h-14 px-4 flex items-center justify-between">
        <div className="flex items-center">
          {showBack && onBack && (
            <button
              onClick={onBack}
              aria-label="Quay lại trang trước"
              className="w-10 h-10 flex items-center justify-center rounded-full active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <div className="flex items-center gap-2">
            <Image src="/icon.png" alt="Logo EcoSort - Ứng dụng phân loại rác thải thông minh" width={28} height={28} className="rounded-full object-cover" />
            <span className="text-lg font-bold text-[#166534]">EcoSort</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold text-gray-700">{title}</h1>
          {user ? (
            <img 
              src={user.photoURL || '/icon.png'} 
              alt="User Avatar" 
              className="w-8 h-8 rounded-full border border-gray-200"
            />
          ) : (
            <button
              onClick={async () => {
                const result = await loginWithGoogle();
                if (result?.error) {
                  alert(result.error);
                }
              }}
              className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-sm font-semibold border border-green-200"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
