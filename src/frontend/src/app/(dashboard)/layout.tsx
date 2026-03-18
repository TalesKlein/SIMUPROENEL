'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

/**
 * DashboardLayout - Layout Component
 * 
 * Main layout for authenticated dashboard pages
 * Structure: Sidebar (left) + Main Content (Header + Body)
 * Responsive: Sidebar collapses on mobile
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="lg:pl-64 transition-all duration-300">
        {/* Top Header */}
        <Header />

        {/* Page Content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
