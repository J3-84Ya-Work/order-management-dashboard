'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import {
  HomeIcon,
  ClipboardDocumentListIcon,
  CogIcon,
  Squares2X2Icon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeIconSolid,
  ClipboardDocumentListIcon as ClipboardDocumentListIconSolid,
  CogIcon as CogIconSolid,
  Squares2X2Icon as Squares2X2IconSolid,
  ChartBarIcon as ChartBarIconSolid,
} from '@heroicons/react/24/solid';

export default function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const navItems = [
    ...(user?.role === 'Admin' ? [{
      name: 'Dashboard',
      href: '/dashboard',
      icon: HomeIcon,
      activeIcon: HomeIconSolid,
    }] : []),
    ...(user?.role === 'Sales' || user?.role === 'Admin' ? [{
      name: 'Orders',
      href: '/orders',
      icon: ClipboardDocumentListIcon,
      activeIcon: ClipboardDocumentListIconSolid,
    }] : []),
    ...(user?.role === 'Production' || user?.role === 'Admin' ? [{
      name: 'Production',
      href: '/production',
      icon: CogIcon,
      activeIcon: CogIconSolid,
    }] : []),
    ...(user?.role === 'Admin' || user?.role === 'Sales' ? [{
      name: 'Reports',
      href: '/reports',
      icon: ChartBarIcon,
      activeIcon: ChartBarIconSolid,
    }] : []),
    ...(user?.role === 'Admin' ? [{
      name: 'Master',
      href: '/master',
      icon: Squares2X2Icon,
      activeIcon: Squares2X2IconSolid,
    }] : []),
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 safe-area-pb">
      <div className="max-w-lg mx-auto px-2">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const isActive = pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href.split('/').slice(0, 2).join('/') + '/')) ||
              (item.href === '/master' && pathname.startsWith('/master'));

            const Icon = isActive ? item.activeIcon : item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 h-full px-2 transition-colors ${
                  isActive
                    ? 'text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className={`text-xs mt-1 font-medium ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
