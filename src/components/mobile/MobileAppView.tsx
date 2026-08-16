import React, { useState } from 'react';
import { 
  Home, CalendarRange, Users, ShieldAlert, MoreHorizontal,
  Plus, Search, Bell, Monitor, Smartphone, Sun, Moon,
  SlidersHorizontal, Bot, CheckCircle2, ChevronRight, X
} from 'lucide-react';
import { 
  VacationRecord, Employee, NotificationAlert, DashboardStats, 
  BrandSettings, MobileTab, FilterState, AuthMode 
} from '../../types';
import { MobileHomeTab } from './MobileHomeTab';
import { MobileFarolTab } from './MobileFarolTab';
import { MobileEmployeesTab } from './MobileEmployeesTab';
import { MobileAlertsTab } from './MobileAlertsTab';
import { MobileToolsTab } from './MobileToolsTab';
import { MobileVacationDetailModal } from './MobileVacationDetailModal';
import { MobileFilterDrawer } from './MobileFilterDrawer';

// Prever Boat Mini SVG for Mobile Header
const PreverBoatMiniSVG: React.FC<{ className?: string; color?: string }> = ({
  className = '',
  color = '#06b6d4'
}) => (
  <svg viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <g fill={color}>
      <path d="M 46 42 L 64 24 C 65 23 67 23 68 24 L 92 42 Z" />
      <path d="M 102 18 C 104 18 106 20 106 22 L 106 65 C 106 78 98 86 86 90 C 84 89 83 87 84 85 C 93 82 98 75 98 64 L 98 22 C 98 20 100 18 102 18 Z" />
      <path d="M 32 38 C 30 38 28 40 28 42 L 28 58 C 28 64 32 70 38 72 C 37 70 36 68 36 65 L 36 42 C 36 40 34 38 32 38 Z" />
      <path d="M 32 46 C 42 56 60 62 82 58 C 92 56 98 52 102 46 C 103 48 102 51 100 53 C 95 60 86 65 74 66 C 54 67 38 58 30 49 C 30 47 31 46 32 46 Z" />
      <path d="M 33 55 C 43 64 61 71 81 67 C 91 65 97 60 101 54 C 102 56 101 59 99 61 C 94 68 85 73 73 74 C 53 75 37 66 31 58 C 31 56 32 55 33 55 Z" />
      <path d="M 35 64 C 45 73 62 79 80 75 C 89 73 95 68 99 62 C 100 64 99 67 97 69 C 92 76 83 81 71 82 C 52 83 38 74 33 67 C 33 65 34 64 35 64 Z" />
    </g>
  </svg>
);

interface MobileAppViewProps {
  vacations: VacationRecord[];
  employees: Employee[];
  alerts: NotificationAlert[];
  stats: DashboardStats;
  brandSettings?: BrandSettings;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSwitchToWeb: () => void;
  onOpenNotifications: () => void;
  onOpenNewVacation: () => void;
  onEditVacation: (vacation: VacationRecord) => void;
  onDeleteVacation: (id: string) => void;
  onSendNotification: (vacationId: string, employeeName: string) => void;
  onMarkAlertRead?: (id: string) => void;
  onRefreshData: () => void;
  isRefreshing?: boolean;
  onOpenAuthModal?: () => void;
  authMode?: AuthMode;
  userEmail?: string;
  onShowToast: (msg: string) => void;
}

export const MobileAppView: React.FC<MobileAppViewProps> = ({
  vacations,
  employees,
  alerts,
  stats,
  brandSettings,
  theme,
  onToggleTheme,
  onSwitchToWeb,
  onOpenNotifications,
  onOpenNewVacation,
  onEditVacation,
  onDeleteVacation,
  onSendNotification,
  onMarkAlertRead,
  onRefreshData,
  isRefreshing,
  onOpenAuthModal,
  authMode = 'offline',
  userEmail,
  onShowToast,
}) => {
  const isDark = theme === 'dark';
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTab>('home');
  const [selectedVacationDetail, setSelectedVacationDetail] = useState<VacationRecord | null>(null);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [useDeviceFrame, setUseDeviceFrame] = useState<boolean>(false);

  // Filters State for Mobile
  const [mobileFilters, setMobileFilters] = useState<FilterState>({
    searchQuery: '',
    colaborador: [],
    departamento: [],
    cnpj: [],
    empresa: [],
    unidade: [],
    status: [],
    cltStatus: [],
    ano: [String(new Date().getFullYear())],
    dateStart: '',
    dateEnd: '',
  });

  const handleChangeFilter = (key: keyof FilterState, value: any) => {
    setMobileFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setMobileFilters({
      searchQuery: '',
      colaborador: [],
      departamento: [],
      cnpj: [],
      empresa: [],
      unidade: [],
      status: [],
      cltStatus: [],
      ano: [String(new Date().getFullYear())],
      dateStart: '',
      dateEnd: '',
    });
    onShowToast('Filtros do Mobile limpos com sucesso.');
  };

  // Filtered dataset for mobile
  const filteredVacations = vacations.filter(v => {
    if (mobileFilters.searchQuery.trim()) {
      const q = mobileFilters.searchQuery.toLowerCase();
      const matchName = v.employeeName?.toLowerCase().includes(q);
      const matchMatr = v.registrationCode?.toLowerCase().includes(q);
      const matchDep = v.department?.toLowerCase().includes(q);
      if (!matchName && !matchMatr && !matchDep) return false;
    }
    if (mobileFilters.departamento.length > 0 && !mobileFilters.departamento.includes(v.department)) {
      return false;
    }
    if (mobileFilters.cnpj.length > 0 && v.cnpj && !mobileFilters.cnpj.includes(v.cnpj)) {
      return false;
    }
    if (mobileFilters.cltStatus.length > 0 && !mobileFilters.cltStatus.includes(v.cltStatus)) {
      return false;
    }
    return true;
  });

  const departments = Array.from(new Set(vacations.map(v => v.department))).filter(Boolean).sort();
  const cnpjs = Array.from(new Set(vacations.map(v => v.cnpj || '05.659.102/0001-80'))).filter(Boolean).sort();
  const unreadAlertsCount = alerts.filter(a => !a.read).length;
  const criticalCount = (stats.prazoCriticoCount || 0) + (stats.vencidasDobroCount || 0);

  const activeFiltersCount = 
    (mobileFilters.departamento.length > 0 ? 1 : 0) +
    (mobileFilters.cnpj.length > 0 ? 1 : 0) +
    (mobileFilters.cltStatus.length > 0 ? 1 : 0) +
    (mobileFilters.searchQuery ? 1 : 0);

  return (
    <div className={`min-h-screen w-full flex items-center justify-center transition-colors duration-300 font-sans ${
      isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-900 text-slate-100'
    }`}>

      {/* Outer Wrapper: Allows simulated smartphone mockup on desktop or full-screen */}
      <div className={`w-full h-full min-h-screen flex flex-col justify-between ${
        useDeviceFrame ? 'max-w-md my-6 mx-auto rounded-[44px] border-[6px] border-slate-700/80 shadow-2xl phone-mockup-shadow overflow-hidden bg-slate-950 min-h-[860px]' : 'max-w-xl mx-auto'
      }`}>

        {/* 📱 TOP STATUS & APP BAR */}
        <header className="sticky top-0 z-40 px-4 py-3 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 flex items-center justify-between shrink-0">
          
          {/* Left: Brand logo & Title */}
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-slate-900 border border-cyan-500/50 shadow-md shadow-cyan-500/20">
              <PreverBoatMiniSVG color="#06b6d4" className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm tracking-tight text-white">Prever</span>
                <span className="px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-400 font-black text-[9px] uppercase border border-emerald-500/30">
                  Mobile
                </span>
              </div>
              <span className="text-[10px] text-cyan-400 font-bold tracking-wider uppercase block">
                Gestão de Férias
              </span>
            </div>
          </div>

          {/* Right: Quick Action Controls */}
          <div className="flex items-center gap-2">
            
            {/* Desktop / Web Mode Switcher Pill */}
            <button
              onClick={onSwitchToWeb}
              className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-950 to-blue-950 hover:from-cyan-900 hover:to-blue-900 text-cyan-300 border border-cyan-400/50 text-[11px] font-black flex items-center gap-1 shadow-sm active:scale-95 transition-all"
              title="Alternar para o Modo Desktop / Web"
            >
              <Monitor className="w-3.5 h-3.5 text-cyan-400" />
              <span>Modo Web</span>
            </button>

            {/* Notifications Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
              title="Alertas CLT"
            >
              <Bell className="w-4 h-4 text-amber-400" />
              {unreadAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse">
                  {unreadAlertsCount}
                </span>
              )}
            </button>

            {/* Theme Toggle (Sun / Moon) */}
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>

          </div>

        </header>

        {/* 📱 SCROLLABLE MOBILE CONTENT AREA */}
        <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24 custom-scrollbar">
          
          {activeMobileTab === 'home' && (
            <MobileHomeTab
              stats={stats}
              vacations={filteredVacations}
              setActiveMobileTab={setActiveMobileTab}
              onOpenNewVacation={onOpenNewVacation}
              onSelectVacation={(vac) => setSelectedVacationDetail(vac)}
              theme={theme}
            />
          )}

          {activeMobileTab === 'farol' && (
            <MobileFarolTab
              vacations={filteredVacations}
              onSelectVacation={(vac) => setSelectedVacationDetail(vac)}
              theme={theme}
            />
          )}

          {activeMobileTab === 'colaboradores' && (
            <MobileEmployeesTab
              vacations={filteredVacations}
              employees={employees}
              onSelectVacation={(vac) => setSelectedVacationDetail(vac)}
              onOpenFilterDrawer={() => setIsFilterDrawerOpen(true)}
              activeFilterCount={activeFiltersCount}
              theme={theme}
            />
          )}

          {activeMobileTab === 'alertas' && (
            <MobileAlertsTab
              vacations={filteredVacations}
              alerts={alerts}
              onSelectVacation={(vac) => setSelectedVacationDetail(vac)}
              onSendNotification={onSendNotification}
              onMarkAlertRead={onMarkAlertRead}
              theme={theme}
            />
          )}

          {activeMobileTab === 'mais' && (
            <MobileToolsTab
              vacations={filteredVacations}
              employees={employees}
              theme={theme}
              onToggleTheme={onToggleTheme}
              onSwitchToWeb={onSwitchToWeb}
              onOpenAuthModal={onOpenAuthModal}
              authMode={authMode}
              userEmail={userEmail}
              onRefreshData={onRefreshData}
              isRefreshing={isRefreshing}
              onShowToast={onShowToast}
            />
          )}

        </main>

        {/* 📱 FIXED BOTTOM NAVIGATION APP BAR (NATIVE APP FEEL) */}
        <nav className="fixed sm:sticky bottom-0 left-0 right-0 z-40 max-w-xl mx-auto px-3 py-2 bg-slate-950/95 backdrop-blur-2xl border-t border-slate-800/90 flex items-center justify-around shadow-2xl pb-safe">
          
          {/* Tab 1: Início */}
          <button
            onClick={() => setActiveMobileTab('home')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all active:scale-95 ${
              activeMobileTab === 'home'
                ? 'text-cyan-400 font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeMobileTab === 'home' ? 'bg-cyan-500/20 shadow-sm' : ''}`}>
              <Home className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">Início</span>
          </button>

          {/* Tab 2: Farol */}
          <button
            onClick={() => setActiveMobileTab('farol')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all active:scale-95 ${
              activeMobileTab === 'farol'
                ? 'text-amber-400 font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeMobileTab === 'farol' ? 'bg-amber-500/20 shadow-sm' : ''}`}>
              <CalendarRange className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">Farol</span>
          </button>

          {/* Tab 3: Colaboradores */}
          <button
            onClick={() => setActiveMobileTab('colaboradores')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all active:scale-95 ${
              activeMobileTab === 'colaboradores'
                ? 'text-cyan-400 font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeMobileTab === 'colaboradores' ? 'bg-cyan-500/20 shadow-sm' : ''}`}>
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">Equipe</span>
          </button>

          {/* Tab 4: Alertas */}
          <button
            onClick={() => setActiveMobileTab('alertas')}
            className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all active:scale-95 ${
              activeMobileTab === 'alertas'
                ? 'text-rose-400 font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeMobileTab === 'alertas' ? 'bg-rose-500/20 shadow-sm' : ''}`}>
              <ShieldAlert className="w-5 h-5" />
            </div>
            {criticalCount > 0 && (
              <span className="absolute top-0 right-3 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center animate-badge-bounce">
                {criticalCount}
              </span>
            )}
            <span className="text-[10px] tracking-tight mt-0.5">Alertas</span>
          </button>

          {/* Tab 5: Ferramentas / Mais */}
          <button
            onClick={() => setActiveMobileTab('mais')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all active:scale-95 ${
              activeMobileTab === 'mais'
                ? 'text-purple-400 font-black'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${activeMobileTab === 'mais' ? 'bg-purple-500/20 shadow-sm' : ''}`}>
              <MoreHorizontal className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight mt-0.5">Mais</span>
          </button>

        </nav>

        {/* 📋 MOBILE VACATION 17-COLUMN DETAIL MODAL */}
        <MobileVacationDetailModal
          vacation={selectedVacationDetail}
          isOpen={!!selectedVacationDetail}
          onClose={() => setSelectedVacationDetail(null)}
          onEdit={(vac) => {
            setSelectedVacationDetail(null);
            onEditVacation(vac);
          }}
          onDelete={(id) => {
            setSelectedVacationDetail(null);
            onDeleteVacation(id);
          }}
          theme={theme}
        />

        {/* 🎛️ MOBILE FILTER BOTTOM SHEET */}
        <MobileFilterDrawer
          isOpen={isFilterDrawerOpen}
          onClose={() => setIsFilterDrawerOpen(false)}
          filters={mobileFilters}
          onChangeFilter={handleChangeFilter}
          onResetFilters={handleResetFilters}
          departments={departments}
          cnpjs={cnpjs}
          theme={theme}
          totalResults={filteredVacations.length}
        />

      </div>

    </div>
  );
};
