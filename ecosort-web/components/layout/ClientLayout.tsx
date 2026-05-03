'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import MobileContainer from '@/components/layout/MobileContainer';
import BottomNav from '@/components/layout/BottomNav';
import PointsToast from '@/components/ui/PointsToast';
import GreenChatbot from '@/components/chat/GreenChatbot';
import { useAuth } from '@/hooks/useAuth';
import OnboardingScreen, { hasSeenOnboarding } from '@/components/onboarding/OnboardingScreen';
import LoginScreen from '@/components/auth/LoginScreen';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const isAdminRoute = pathname.startsWith('/admin');

  // Track onboarding state client-side
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);

  useEffect(() => {
    // Check onboarding status after mount (localStorage is client-only)
    setShowOnboarding(!hasSeenOnboarding());
    setOnboardingChecked(true);
  }, []);

  // --- Loading state ---
  if (isLoading || !onboardingChecked) {
    return (
      <div className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-gradient-to-b from-green-500 to-emerald-600">
        <div className="flex flex-col items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <svg className="h-8 w-8 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-white">EcoSort</p>
            <p className="text-sm text-green-100/80 mt-1">Đang tải...</p>
          </div>
        </div>
      </div>
    );
  }

  // --- Step 1: Onboarding (first-time users) ---
  if (showOnboarding) {
    return (
      <MobileContainer>
        <OnboardingScreen onComplete={() => setShowOnboarding(false)} />
      </MobileContainer>
    );
  }

  // --- Step 2: Login required (not authenticated) ---
  // Allow admin routes to handle their own auth
  if (!isAdminRoute && (!user || user.isAnonymous)) {
    return (
      <MobileContainer>
        <LoginScreen />
      </MobileContainer>
    );
  }

  // --- Step 3: Authenticated — render app ---

  // Admin routes get full-width layout without MobileContainer
  if (isAdminRoute) {
    return (
      <main id="main-content">
        {children}
      </main>
    );
  }

  // Regular app routes get MobileContainer + BottomNav
  return (
    <MobileContainer>
      <div className="flex-1 flex flex-col min-h-0">
        <main id="main-content" className="flex-1 overflow-y-auto pb-20">
          {children}
        </main>
      </div>
      <BottomNav />
      <PointsToast />
      <GreenChatbot />
    </MobileContainer>
  );
}
