'use client';

import { useState, useEffect } from 'react';
import AdminGuard from '@/components/auth/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import MobileWarning from '@/components/admin/MobileWarning';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isMobile, setIsMobile] = useState(false);
  const [dismissedWarning, setDismissedWarning] = useState(false);

  useEffect(() => {
    const checkWidth = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);

  return (
    <AdminGuard>
      {isMobile && !dismissedWarning ? (
        <MobileWarning onDismiss={() => setDismissedWarning(true)} />
      ) : (
        <div className="flex min-h-screen bg-gray-50">
          <AdminSidebar />
          <div className="flex-1 overflow-auto">
            <div className="p-6 lg:p-8">
              {children}
            </div>
          </div>
        </div>
      )}
    </AdminGuard>
  );
}
