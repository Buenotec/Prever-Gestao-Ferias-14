import React, { useState, useEffect } from 'react';
import { 
  Home, LayoutDashboard, Bell, FileText, 
  Sun, Moon, Layers, ChevronLeft, PanelLeftClose, PanelLeftOpen,
  Sparkles, CalendarRange, Smartphone
} from 'lucide-react';
import { BrandSettings, AppTab } from '../types';
import { AuthMode } from './AuthModal';

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  unreadAlertsCount: number;
  onOpenNotifications: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  brandSettings?: BrandSettings;
  onOpenAuthModal?: () => void;
  authMode?: AuthMode;
  userEmail?: string;
  onSwitchToMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  unreadAlertsCount,
  onOpenNotifications,
  theme,
  onToggleTheme,
  isCollapsed: externalIsCollapsed,
  onToggleCollapse: externalOnToggleCollapse,
  brandSettings,
  onOpenAuthModal,
  authMode = 'offline',
  userEmail,
  onSwitchToMobile,
}) => {
  const isDark = theme === 'dark';

  // Logo settings
  const logoUrl = brandSettings?.logoUrl || 'https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png';
  const logoSize = brandSettings?.logoSize || 36;
  const logoOpacity = (brandSettings?.logoOpacity ?? 100) / 100;
  const logoGlowColor = brandSettings?.logoGlowColor || 'transparent';
  const logoBrightness = brandSettings?.logoBrightness ?? 100;
  const logoContrast = brandSettings?.logoContrast ?? 100;
  const logoRotation = brandSettings?.logoRotation ?? 0;
  const logoBorderRadius = brandSettings?.logoBorderRadius ?? 8;
  const logoAnimation = brandSettings?.logoAnimation || 'none';

  const logoAnimClass = 
    logoAnimation === 'pulse' ? 'animate-pulse' :
    logoAnimation === 'glow' ? 'animate-pulse' :
    logoAnimation === 'bounce' ? 'animate-bounce' :
    logoAnimation === 'spin' ? 'animate-spin-slow' :
    logoAnimation === 'hover_scale' ? 'hover:scale-110' : '';

  const dropShadowFilter = (logoGlowColor && logoGlowColor !== 'transparent' && logoAnimation !== 'none')
    ? `drop-shadow(0 0 8px ${logoGlowColor})`
    : '';

  // Internal state if external is not provided
  const [internalIsCollapsed, setInternalIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('prever_hr_sidebar_collapsed') === 'true';
  });

  const isCollapsed = externalIsCollapsed !== undefined ? externalIsCollapsed : internalIsCollapsed;

  const handleToggle = () => {
    if (externalOnToggleCollapse) {
      externalOnToggleCollapse();
    } else {
      const next = !internalIsCollapsed;
      setInternalIsCollapsed(next);
      localStorage.setItem('prever_hr_sidebar_collapsed', String(next));
    }
  };

  return (
    <aside className={`relative flex flex-col h-screen sticky top-0 shrink-0 border-r transition-all duration-300 ease-in-out z-40 overflow-visible ${
      isCollapsed ? 'w-20' : 'w-72 sm:w-80'
    } ${
      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-900 border-slate-800 text-white'
    }`}>

      {/* 🚀 3D NEON ANIMATED FLOATING TOGGLE BUTTON (OVERFLOW VISIBLE - NEVER CUTS OFF) */}
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isCollapsed ? "Expandir menu" : "Recolher menu"}
        className="absolute -right-4.5 top-8 z-50 group flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 border-2 border-cyan-400/90 text-cyan-300 hover:text-white hover:border-cyan-300 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer shadow-[0_0_16px_rgba(6,182,212,0.85),inset_0_0_10px_rgba(6,182,212,0.4)] hover:shadow-[0_0_28px_rgba(6,182,212,1),inset_0_0_14px_rgba(6,182,212,0.6)]"
      >
        {/* Neon Glow Aura Pulse Ring */}
        <span className="absolute -inset-1 rounded-full bg-cyan-400/30 blur-md opacity-80 group-hover:opacity-100 group-hover:scale-130 transition-all duration-300 animate-pulse pointer-events-none" />

        {/* 3D Glass Inner Highlight */}
        <span className="absolute inset-0.5 rounded-full bg-gradient-to-t from-transparent via-cyan-500/10 to-cyan-400/20 pointer-events-none" />
        
        {/* Animated Chevron Icon */}
        <ChevronLeft 
          className={`w-5 h-5 relative z-10 transition-transform duration-500 ease-out text-cyan-300 group-hover:text-cyan-100 drop-shadow-[0_0_8px_rgba(6,182,212,1)] ${
            isCollapsed ? 'rotate-180 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,1)]' : 'rotate-0'
          }`} 
        />

        {/* Custom Neon Floating Tooltip (Floating cleanly to the right over main content) */}
        <span className="absolute left-12 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-950/95 text-cyan-300 text-xs font-bold rounded-xl border border-cyan-500/60 shadow-[0_0_18px_rgba(6,182,212,0.5)] opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-50 backdrop-blur-md">
          {isCollapsed ? "Expandir menu lateral" : "Recolher menu lateral"}
        </span>
      </button>

      {/* Brand Header */}
      <div className={`border-b border-slate-800/90 flex flex-col items-center justify-center text-center transition-all duration-300 ${
        isCollapsed ? 'py-4 px-2' : 'py-6 px-4'
      }`}>
        {/* Logo / Brand Container */}
        <div className={`relative group cursor-pointer flex items-center justify-center w-full max-w-full overflow-hidden ${
          isCollapsed ? 'min-h-[50px]' : 'min-h-[100px] py-2'
        }`}>
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Logo Prever Campos Elíseos"
              style={{
                height: isCollapsed ? '40px' : `${Math.max(110, Math.min(140, logoSize * 3))}px`,
                maxHeight: isCollapsed ? '44px' : '150px',
                width: isCollapsed ? 'auto' : '100%',
                maxWidth: isCollapsed ? '48px' : '250px',
                opacity: logoOpacity,
                filter: `brightness(${logoBrightness}%) contrast(${logoContrast}%) ${dropShadowFilter}`.trim(),
                borderRadius: `${logoBorderRadius}px`,
                transform: `rotate(${logoRotation}deg)`,
                imageRendering: 'auto',
              }}
              className={`object-contain transition-all duration-300 drop-shadow-lg ${logoAnimClass}`}
            />
          ) : (
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 via-cyan-500 to-indigo-600 rounded-2xl flex items-center justify-center font-black text-white shadow-lg shadow-cyan-500/25 text-2xl">
              P
            </div>
          )}
          {isCollapsed && (
            <span className="absolute left-16 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-slate-900 text-cyan-300 text-xs font-bold rounded-lg border border-cyan-500/40 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl shadow-cyan-500/10">
              Prever HR
            </span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3.5 space-y-2.5 overflow-y-auto overflow-x-hidden custom-scrollbar">
        {/* Página Inicial */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('home')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3.5 px-3.5'} py-3 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all text-left ${
              activeTab === 'home'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/35 border border-cyan-300/40'
                : 'text-cyan-300 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <Home className="w-4.5 h-4.5 shrink-0 text-cyan-300" />
            {!isCollapsed && <span>Página Inicial</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-cyan-300 text-xs font-bold rounded-lg border border-cyan-500/40 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Página Inicial
            </span>
          )}
        </div>

        {/* KPIs Executivos */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('kpis_executivos')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3.5 px-3.5'} py-3 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all text-left ${
              activeTab === 'kpis_executivos'
                ? 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white shadow-lg shadow-cyan-500/35 border border-cyan-300/40'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <Sparkles className="w-4.5 h-4.5 shrink-0 text-cyan-400 animate-pulse" />
            {!isCollapsed && <span>KPIs Executivos</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-cyan-300 text-xs font-bold rounded-lg border border-cyan-500/40 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              KPIs Executivos
            </span>
          )}
        </div>

        {/* Farol Férias */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('farol_ferias')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3.5 px-3.5'} py-3 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all text-left ${
              activeTab === 'farol_ferias'
                ? 'bg-gradient-to-r from-amber-500 via-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/35 border border-amber-300/40'
                : 'text-amber-300 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <CalendarRange className="w-4.5 h-4.5 shrink-0 text-amber-400" />
            {!isCollapsed && <span>Farol Férias</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-amber-300 text-xs font-bold rounded-lg border border-amber-500/40 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Farol Férias
            </span>
          )}
        </div>

        {/* Dashboard */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3.5 px-3.5'} py-3 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all text-left ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/35 border border-blue-400/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <LayoutDashboard className="w-4.5 h-4.5 shrink-0" />
            {!isCollapsed && <span>Dashboard Principal</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Dashboard Principal
            </span>
          )}
        </div>

        {/* Base Detalhada */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('detailed_base')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3.5 px-3.5'} py-3 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all text-left ${
              activeTab === 'detailed_base'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/35 border border-blue-400/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <Layers className="w-4.5 h-4.5 shrink-0 text-blue-400" />
            {!isCollapsed && <span>Base Detalhada</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Base Detalhada
            </span>
          )}
        </div>

        {/* Relatórios PDF */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('reports')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3.5 px-3.5'} py-3 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-all text-left ${
              activeTab === 'reports'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/35 border border-blue-400/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <FileText className="w-4.5 h-4.5 shrink-0 text-emerald-400" />
            {!isCollapsed && <span>Relatórios PDF</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Relatórios PDF
            </span>
          )}
        </div>

        {/* Alertas & Riscos CLT */}
        <div className="relative group">
          <button
            onClick={onOpenNotifications}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'justify-between px-3.5'} py-3 rounded-xl text-xs sm:text-sm font-bold tracking-tight text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors text-left`}
          >
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <Bell className="w-4.5 h-4.5 shrink-0 text-amber-400" />
                {isCollapsed && unreadAlertsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-3.5 h-3.5 bg-rose-500 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-pulse">
                    {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
                  </span>
                )}
              </div>
              {!isCollapsed && <span>Alertas & Riscos CLT</span>}
            </div>
            {!isCollapsed && unreadAlertsCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-extrabold bg-rose-500 text-white rounded-full animate-bounce">
                {unreadAlertsCount}
              </span>
            )}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Alertas & Riscos CLT ({unreadAlertsCount})
            </span>
          )}
        </div>

        {/* 📱 Modo Mobile Navigation Item */}
        {onSwitchToMobile && (
          <div className="relative group pt-1">
            <button
              onClick={onSwitchToMobile}
              className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'justify-between px-3.5'} py-2.5 rounded-xl text-xs sm:text-sm font-black tracking-tight text-emerald-300 bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/40 transition-all text-left shadow-sm`}
            >
              <div className="flex items-center gap-3.5">
                <Smartphone className="w-4.5 h-4.5 shrink-0 text-emerald-400 animate-pulse" />
                {!isCollapsed && <span>App Smartphone</span>}
              </div>
              {!isCollapsed && (
                <span className="px-1.5 py-0.5 text-[9px] font-black bg-emerald-500 text-slate-950 rounded-md uppercase">
                  Novo
                </span>
              )}
            </button>
            {isCollapsed && (
              <span className="absolute left-16 top-2 px-2.5 py-1 bg-emerald-950 text-emerald-200 text-xs font-bold rounded-lg border border-emerald-600 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                Alternar para App Mobile
              </span>
            )}
          </div>
        )}
      </nav>

      {/* Theme Toggle & Status Footer */}
      <div className="p-3 border-t border-slate-800 space-y-3">
        {/* Theme Switcher Button */}
        <div className="relative group">
          <button
            onClick={onToggleTheme}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center p-2.5' : 'justify-between p-2.5'} bg-slate-800/80 hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all border border-slate-700/60`}
          >
            <div className="flex items-center gap-2">
              {isDark ? (
                <Moon className="w-4 h-4 text-indigo-400 shrink-0" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              {!isCollapsed && <span>Tema: {isDark ? 'Escuro' : 'Claro'}</span>}
            </div>
            {!isCollapsed && (
              <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${isDark ? 'bg-indigo-600' : 'bg-slate-600'}`}>
                <div className={`w-3 h-3 rounded-full bg-white transition-transform ${isDark ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
            )}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-1.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Alternar Tema ({isDark ? 'Escuro' : 'Claro'})
            </span>
          )}
        </div>
      </div>
    </aside>
  );
};

