'use client';

import { usePathname } from 'next/navigation';
import MobileContainer from '@/components/layout/MobileContainer';
import BottomNav from '@/components/layout/BottomNav';
import PointsToast from '@/components/ui/PointsToast';
import GreenChatbot from '@/components/chat/GreenChatbot';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');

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
