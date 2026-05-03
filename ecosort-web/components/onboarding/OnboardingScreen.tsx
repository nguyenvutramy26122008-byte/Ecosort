'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface OnboardingSlide {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const slides: OnboardingSlide[] = [
  {
    icon: (
      <svg className="w-20 h-20 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'EcoSort là gì?',
    description: 'EcoSort là ứng dụng AI phân loại rác thải thông minh. Chỉ cần chụp ảnh, AI sẽ nhận diện loại rác và hướng dẫn bạn cách phân loại, xử lý đúng cách để bảo vệ môi trường.',
  },
  {
    icon: (
      <svg className="w-20 h-20 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: 'Cách scan rác',
    description: 'Chụp ảnh rác thải của bạn, AI sẽ phân tích và nhận diện loại rác trong vài giây. Sau đó, bạn sẽ nhận được hướng dẫn chi tiết về cách phân loại đúng cách.',
  },
  {
    icon: (
      <svg className="w-20 h-20 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'Tích điểm đổi quà',
    description: 'Mỗi lần scan rác, bạn sẽ tích được điểm thưởng. Scan càng nhiều, điểm càng cao và bạn có thể đổi những phần quà hấp dẫn từ EcoSort!',
  },
  {
    icon: (
      <svg className="w-20 h-20 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
    title: 'Mới trong phiên bản 3.2.2',
    description: 'Trải nghiệm giao diện hoàn toàn mới, đồng bộ và mượt mà hơn. Chúng tôi đã chuẩn hóa phong cách thiết kế, tối ưu hóa điều hướng và cập nhật nội dung hoàn toàn bằng tiếng Việt có dấu.',
  },
];

const ONBOARDING_KEY = 'ecosort_onboarding_seen';

interface OnboardingScreenProps {
  onComplete?: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = slides.length;

  const handleNext = () => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      // Complete onboarding
      if (typeof window !== 'undefined') {
        localStorage.setItem(ONBOARDING_KEY, 'true');
      }
      onComplete?.();
      router.push('/scan');
    }
  };

  const handleSkip = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(ONBOARDING_KEY, 'true');
    }
    onComplete?.();
    router.push('/scan');
  };

  return (
    <div className="absolute inset-0 bg-white z-[200] flex flex-col">
      {/* Skip button - respect safe area top */}
      <div className="absolute top-0 right-0 z-10 pt-[max(16px,env(safe-area-inset-top))] pr-4">
        <button
          onClick={handleSkip}
          className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 font-medium active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 rounded-full bg-white/50 backdrop-blur-sm"
          aria-label="Bỏ qua giới thiệu"
        >
          Bỏ qua
        </button>
      </div>

      {/* Slide content - centered with proper top padding for notch devices */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 pt-16">
        <div className="mb-8 animate-bounce-in" key={currentSlide}>
          <div className="w-40 h-40 rounded-full bg-green-50 flex items-center justify-center mx-auto">
            {slides[currentSlide].icon}
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 text-center mb-4 animate-bounce-in" key={`title-${currentSlide}`}>
          {slides[currentSlide].title}
        </h1>

        <p className="text-base text-gray-500 text-center leading-relaxed max-w-[320px] animate-bounce-in" key={`desc-${currentSlide}`}>
          {slides[currentSlide].description}
        </p>
      </div>

      {/* Progress dots */}
      <div className="flex items-center justify-center gap-2 py-6">
        {slides.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentSlide
                ? 'w-6 bg-green-500'
                : index < currentSlide
                ? 'bg-green-500'
                : 'bg-gray-300'
            }`}
            aria-hidden="true"
          />
        ))}
      </div>

      {/* Navigation buttons - respect safe area bottom */}
      <div className="px-6 pb-6" style={{ paddingBottom: 'max(24px,env(safe-area-inset-bottom))' }}>
        {currentSlide === totalSlides - 1 ? (
          <button
            onClick={handleNext}
            className="w-full py-4 bg-green-500 text-white rounded-full font-bold text-lg active:scale-[0.97] transition-transform shadow-lg shadow-green-500/25 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
            aria-label="Bắt đầu sử dụng EcoSort"
          >
            Bắt đầu
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="w-full py-4 bg-green-500 text-white rounded-full font-bold text-lg active:scale-[0.97] transition-transform shadow-lg shadow-green-500/25 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
            aria-label="Tiếp theo"
          >
            Tiếp theo
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

// Helper function to check if onboarding has been seen
export function hasSeenOnboarding(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(ONBOARDING_KEY) === 'true';
}

// Helper function to check if user has scan history
export function hasScanHistory(): boolean {
  if (typeof window === 'undefined') return false;
  const history = localStorage.getItem('ecosort_scan_history');
  if (!history) return false;
  try {
    const parsed = JSON.parse(history);
    return Array.isArray(parsed) && parsed.length > 0;
  } catch {
    return false;
  }
}

// Helper function to check if onboarding should be shown
export function shouldShowOnboarding(): boolean {
  // If user has scan history, don't block with onboarding
  if (hasScanHistory()) return false;
  // Otherwise show onboarding if not yet seen
  return !hasSeenOnboarding();
}
