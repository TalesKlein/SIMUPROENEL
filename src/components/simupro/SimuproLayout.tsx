import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Settings, 
  LogOut, 
  Zap,
  ChevronLeft,
  ChevronRight,
  Menu,
  BarChart3,
  X
} from 'lucide-react';
import enelLogo from 'figma:asset/d9061d8b1a02766f69b602a3626acd533c2bacc2.png';

interface SimuproLayoutProps {
  children: React.ReactNode;
  currentView: 'dashboard' | 'new-proposal' | 'clients' | 'settings' | 'pricing' | 'reports';
  onNavigate: (view: 'dashboard' | 'new-proposal' | 'clients' | 'settings' | 'pricing' | 'reports') => void;
  onLogout: () => void;
}

export function SimuproLayout({ children, currentView, onNavigate, onLogout }: SimuproLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new-proposal' as const, label: 'Nueva Propuesta', icon: FileText },
    { id: 'clients' as const, label: 'Clientes', icon: Users },
    { id: 'pricing' as const, label: 'Energía', icon: Zap },
    { id: 'reports' as const, label: 'Reportes', icon: BarChart3 },
    { id: 'settings' as const, label: 'Configuración', icon: Settings },
  ];

  const handleNavigate = (view: typeof currentView) => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 bg-slate-900 text-white rounded-lg shadow-xl hover:bg-slate-800 transition-colors"
      >
        {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay para móvil */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Desktop */}
      <aside className={`hidden lg:flex ${isCollapsed ? 'w-20' : 'w-64'} bg-slate-900 text-white flex-col transition-all duration-300 shadow-2xl`}>
        {/* Logo */}
        <div className={`${isCollapsed ? 'p-3' : 'p-5'} border-b border-slate-800 transition-all duration-300 bg-slate-900`}>
          {!isCollapsed && (
            <>
              {/* Logo de Enel */}
              <div className="mb-3 flex justify-center">
                <img 
                  src={enelLogo} 
                  alt="Enel Logo" 
                  className="h-10 object-contain"
                />
              </div>
              
              {/* SIMUPRO Brand */}
              <div className="flex items-center justify-center gap-2">
                <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <h1 className="text-lg font-bold leading-tight">SIMUPRO</h1>
                  <p className="text-[10px] text-slate-400">Gestión Eléctrica</p>
                </div>
              </div>
            </>
          )}
          
          {isCollapsed && (
            <div className="flex justify-center">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto bg-slate-900">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                } ${isCollapsed ? 'justify-center' : ''}`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="font-medium text-sm">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Toggle Button */}
        <div className="p-3 border-t border-slate-800 bg-slate-900">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-center gap-2'} px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-all`}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {!isCollapsed && <span className="text-xs">Colapsar</span>}
          </button>
        </div>

        {/* Logout */}
        <div className="p-3 border-t border-slate-800 bg-slate-900">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-red-900 hover:text-white transition-all"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Sidebar Mobile */}
      <aside className={`lg:hidden fixed left-0 top-0 bottom-0 w-72 bg-slate-900 text-white flex flex-col z-50 transform transition-transform duration-300 shadow-2xl ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Logo Mobile */}
        <div className="p-5 border-b border-slate-800 bg-slate-900">
          <div className="mb-3 flex justify-center">
            <img 
              src={enelLogo} 
              alt="Enel Logo" 
              className="h-10 object-contain"
            />
          </div>
          
          <div className="flex items-center justify-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <div className="text-center">
              <h1 className="text-lg font-bold">SIMUPRO</h1>
              <p className="text-[10px] text-slate-400">Gestión Eléctrica</p>
            </div>
          </div>
        </div>

        {/* Navigation Mobile */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto bg-slate-900">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout Mobile */}
        <div className="p-3 border-t border-slate-800 bg-slate-900">
          <button
            onClick={() => {
              onLogout();
              setIsMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-red-900 hover:text-white transition-all"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Espaciado para el botón móvil */}
        <div className="lg:hidden h-16" />
        {children}
      </main>
    </div>
  );
}