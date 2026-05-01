'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, ShieldAlert } from 'lucide-react';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isLoggedIn, isAdmin } = useAuth();
  const router = useRouter();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    if (!isLoggedIn) {
      setRedirecting(true);
      router.push('/');
      return;
    }

    if (!isAdmin) {
      setRedirecting(true);
      router.push('/');
      return;
    }
  }, [user, isLoading, isLoggedIn, isAdmin, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-green-500 animate-spin mx-auto" />
          <p className="text-gray-500 text-sm">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  if (redirecting || !isLoggedIn || !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <ShieldAlert className="w-16 h-16 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold text-gray-800">Không có quyền truy cập</h2>
          <p className="text-gray-500 text-sm">Bạn không có quyền truy cập trang này.</p>
          <p className="text-gray-400 text-xs">Đang chuyển hướng về trang chủ...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
