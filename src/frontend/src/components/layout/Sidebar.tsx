'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard,
  FileText,
  Users,
  DollarSign,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  Menu,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
}

const navigationItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <LayoutDashboard className="w-5 h-5" />,
  },
  {
    label: 'Propuestas',
    href: '/dashboard/proposals',
    icon: <FileText className="w-5 h-5" />,
  },
  {
    label: 'Clientes',
    href: '/dashboard/clients',
    icon: <Users className="w-5 h-5" />,
  },
  {
    label: 'Precios',
    href: '/dashboard/pricing',
    icon: <DollarSign className="w-5 h-5" />,
  },
  {
    label: 'Reportes',
    href: '/dashboard/reports',
    icon: <BarChart3 className="w-5 h-5" />,
  },
  {
    label: 'Configuración',
    href: '/dashboard/settings',
    icon: <Settings className="w-5 h-5" />,
  },
];

/**
 * Sidebar - Component
 * 
 * Main navigation sidebar
 * Features: Collapsible, active state highlighting, responsive
 * Design: Dark theme with Enel blue accents
 */
export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  const handleLogout = () => {
    // Logout logic
    window.location.href = '/login';
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={cn(
          'fixed inset-0 bg-black/50 lg:hidden z-modal-backdrop',
          'transition-opacity duration-300',
          isCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'
        )}
        onClick={() => setIsCollapsed(true)}
      />

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-full bg-gray-900 text-white',
          'transition-all duration-300 ease-in-out z-sticky',
          'flex flex-col',
          isCollapsed ? 'w-20' : 'w-64',
          'lg:translate-x-0',
          isCollapsed && 'max-lg:-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800">
          <Link
            href="/dashboard"
            className={cn(
              'flex items-center gap-3 transition-opacity',
              isCollapsed && 'opacity-0'
            )}
          >
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            {!isCollapsed && (
              <span className="font-semibold text-lg">SIMUPRO</span>
            )}
          </Link>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors lg:hidden"
            aria-label="Toggle sidebar"
          >
            {isCollapsed ? (
              <Menu className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <ul className="space-y-1">
            {navigationItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg',
                      'transition-colors duration-200',
                      'hover:bg-gray-800',
                      isActive && 'bg-blue-600 hover:bg-blue-700',
                      isCollapsed && 'justify-center'
                    )}
                    title={isCollapsed ? item.label : undefined}
                  >
                    {item.icon}
                    {!isCollapsed && (
                      <span className="flex-1 text-sm font-medium">
                        {item.label}
                      </span>
                    )}
                    {!isCollapsed && item.badge && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-blue-500 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer - Logout */}
        <div className="p-3 border-t border-gray-800">
          <button
            onClick={handleLogout}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg',
              'transition-colors duration-200',
              'hover:bg-red-600/10 text-red-400 hover:text-red-300',
              isCollapsed && 'justify-center'
            )}
            title={isCollapsed ? 'Cerrar sesión' : undefined}
          >
            <LogOut className="w-5 h-5" />
            {!isCollapsed && (
              <span className="flex-1 text-sm font-medium text-left">
                Cerrar sesión
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsCollapsed(false)}
        className="fixed bottom-4 right-4 lg:hidden z-sticky p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>
    </>
  );
}