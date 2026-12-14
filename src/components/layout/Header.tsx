'use client';

import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

const pageNames: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/orders': 'Orders',
  '/orders/new': 'New Order',
  '/production': 'Production',
  '/master': 'Master',
  '/master/products': 'Products',
  '/master/customers': 'Customers',
};

export default function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  // Get page name - check for exact match first, then partial match for dynamic routes
  let pageName = pageNames[pathname];
  if (!pageName) {
    // Check for order detail page
    if (pathname.startsWith('/orders/') && pathname !== '/orders/new') {
      pageName = 'Order Details';
    } else {
      pageName = 'Dashboard';
    }
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-gray-200 z-40">
      <div className="h-full px-4 flex items-center justify-between max-w-7xl mx-auto">
        <h1 className="text-lg font-semibold text-gray-900">{pageName}</h1>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Logout"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
