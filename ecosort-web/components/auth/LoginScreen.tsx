'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';

const ECOBOT_AVATAR = '/ecobot-welcome.png';

export default function LoginScreen() {
  const { loginWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setIsLoggingIn(true);
    try {
      const result = await loginWithGoogle();
      if (result?.error) {
        setError(result.error);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-gradient-to-b from-green-50 via-white to-emerald-50">
      <div className="relative h-[58vh] min-h-[400px] overflow-hidden bg-gradient-to-br from-green-500 via-emerald-500 to-teal-700">
        <div className="absolute -top-20 -left-20 h-60 w-60 rounded-full bg-white/10" />
        <div className="absolute top-10 -right-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute bottom-24 left-10 h-24 w-24 rounded-full bg-white/5" />
        <div className="absolute inset-x-6 top-10 h-32 rounded-full bg-white/10 blur-3xl" />

        <div className="relative z-10 flex h-full flex-col items-center px-6 pt-10">
          {/* Comic-style speech bubble */}
          <div className="relative max-w-[320px] rounded-2xl bg-white/95 backdrop-blur-sm px-5 py-3 shadow-lg">
            <p className="text-center text-lg font-bold text-gray-800 sm:text-xl">
              Chào bạn! 🌿 Mình là EcoBot
            </p>
            <p className="mt-1 text-center text-sm text-gray-500">
              Cùng bạn phân loại rác và sống xanh mỗi ngày.
            </p>
            {/* Bubble tail */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 h-4 w-4 rotate-45 bg-white/95" />
          </div>

          {/* Bot avatar — larger */}
          <div className="relative mt-3 flex-1 w-full max-w-[420px]">
            <Image
              src={ECOBOT_AVATAR}
              alt="EcoBot - Trợ lý AI thân thiện"
              fill
              priority
              sizes="(max-width: 768px) 90vw, 420px"
              className="object-contain object-bottom drop-shadow-[0_26px_40px_rgba(6,95,70,0.35)]"
            />
          </div>
        </div>

        <svg
          className="absolute bottom-0 left-0 w-full"
          viewBox="0 0 1440 80"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M0,0 C360,80 1080,80 1440,0 L1440,80 L0,80 Z"
            fill="white"
          />
        </svg>
      </div>

      <div className="flex flex-1 flex-col items-center justify-between px-8 pb-10">
        <div className="mt-6 text-center">
          <div className="mb-4 flex items-center justify-center gap-3">
            <Image
              src="/icon.png"
              alt="EcoSort Logo"
              width={40}
              height={40}
              className="rounded-xl"
            />
            <h1 className="text-3xl font-black text-gray-800">
              Eco<span className="text-green-600">Sort</span>
            </h1>
          </div>
          <p className="mx-auto whitespace-nowrap text-[clamp(0.8rem,3.2vw,1rem)] leading-relaxed text-gray-500">
            Ứng dụng AI phân loại rác thải thông minh.
          </p>
          <p className="mx-auto mt-0.5 whitespace-nowrap text-[clamp(0.75rem,3vw,0.95rem)] font-medium text-green-600">
            Chụp ảnh · Phân loại · Bảo vệ môi trường
          </p>
        </div>

        <div className="w-full max-w-[320px] space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white px-6 py-4 text-base font-bold text-gray-700 shadow-lg shadow-gray-200/50 transition-all active:scale-[0.97] hover:border-gray-300 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
          >
            {isLoggingIn ? (
              <>
                <svg className="h-5 w-5 animate-spin text-green-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Đang đăng nhập...
              </>
            ) : (
              <>
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Đăng nhập với Google
              </>
            )}
          </button>

          <p className="text-center text-xs leading-relaxed text-gray-400">
            Bằng cách đăng nhập, bạn đồng ý với
            <br />
            <span className="text-green-600">Điều khoản sử dụng</span> và <span className="text-green-600">Chính sách bảo mật</span>
          </p>
        </div>

        <p className="mt-4 text-xs text-gray-300">EcoSort v3.2.2 · Hải Phòng</p>
      </div>
    </div>
  );
}
