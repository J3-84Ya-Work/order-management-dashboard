'use client';

import Header from '@/components/layout/Header';
import BottomNav from '@/components/layout/BottomNav';
import Sidebar from '@/components/layout/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar - visible on desktop (lg+) */}
      <Sidebar />

      {/* Header - visible on mobile only */}
      <div className="lg:hidden">
        <Header />
      </div>

      {/* Main Content */}
      <main className="pt-14 pb-20 lg:pt-0 lg:pb-0 lg:pl-72">
        <div className="px-4 py-4 lg:px-8 lg:py-6 max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Nav - visible on mobile only */}
      <div className="lg:hidden">
        <BottomNav />
      </div>
    </div>
  );
}
