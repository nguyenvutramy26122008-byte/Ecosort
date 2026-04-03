'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/scan', label: 'Scan', icon: '📷' },
  { href: '/waste-types', label: 'Loại rác', icon: '♻️' },
  { href: '/knowledge', label: 'Kiến thức', icon: '📚' },
  { href: '/tin-tuc', label: 'Tin tức', icon: '📰' },
  { href: '/rewards', label: 'Phần thưởng', icon: '🎁' },
  { href: '/profile', label: 'Hồ sơ', icon: '👤' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="max-w-[430px] mx-auto flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-16 h-14 rounded-lg transition-all active:scale-95 ${
                isActive ? 'text-green-500' : 'text-gray-500'
              }`}
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="text-[10px] font-medium mt-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
