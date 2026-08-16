import React from 'react';
import { 
  Users, ShieldCheck, Calendar, AlertTriangle, Sparkles, 
  ArrowRight, Search, Plus, FileText, CalendarRange, Clock, 
  ChevronRight, Building2, UserCheck, Flame, BellRing, Phone
} from 'lucide-react';
import { DashboardStats, VacationRecord, MobileTab } from '../../types';

interface MobileHomeTabProps {
  stats: DashboardStats;
  vacations: VacationRecord[];
  setActiveMobileTab: (tab: MobileTab) => void;
  onOpenNewVacation: () => void;
  onSelectVacation: (vacation: VacationRecord) => void;
  theme: 'light' | 'dark';
}

export const MobileHomeTab: React.FC<MobileHomeTabProps> = ({
  stats,
  vacations,
  setActiveMobileTab,
  onOpenNewVacation,
  onSelectVacation,
  theme,
}) => {
  const isDark = theme === 'dark';

  // Compliance percentage
  const total = vacations.length;
  const critical = stats.prazoCriticoCount || 0;
  const expired = stats.vencidasDobroCount || 0;
  const attention = stats.prazoAtencaoCount || 0;
  const inCompliance = Math.max(0, total - critical - expired - attention);
  const complianceRate = total > 0 ? ((inCompliance / total) * 100).toFixed(1) : '100.0';

  // Active / Upcoming vacations
  const activeNow = vacations.filter(v => v.status === 'em_gozo');
  const upcoming = vacations.filter(v => v.status === 'agendada').slice(0, 5);

  const formatDate = (dateStr?: string) => {
    if (!dateStr || dateStr.includes('...')) return '-';
    if (dateStr.includes('/')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
    return dateStr;
  };

  return (
    <div className="space-y-5 pb-6">
      
      {/* 🚀 SMARTPHONE HERO BANNER WITH BRAND GLOW */}
      <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/80 to-slate-900 border-2 border-cyan-500/50 p-4.5 shadow-[0_0_25px_rgba(6,182,212,0.25)] overflow-hidden">
        {/* Shine Beam */}
        <div className="absolute -inset-full pointer-events-none z-10">
          <div className="w-1/2 h-[300%] bg-gradient-to-r from-transparent via-cyan-300/15 to-transparent transform -rotate-45 animate-shine-beam" />
        </div>

        <div className="relative z-20 flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-black text-cyan-300 uppercase tracking-wider">
                App Prever Mobile • v1.4
              </span>
            </div>
            <h2 className="text-lg font-black text-white truncate">
              Painel de Governança
            </h2>
            <p className="text-xs text-slate-300 font-medium line-clamp-1">
              Controle de férias e compliance CLT em tempo real
            </p>
          </div>

          <button
            onClick={() => setActiveMobileTab('farol')}
            className="p-3 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30 active:scale-95 transition-transform shrink-0"
            title="Abrir Farol"
          >
            <CalendarRange className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 📊 HORIZONTAL SCROLLABLE KPI METRIC CARDS */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">Indicadores Rápidos</span>
          <span className="text-[10px] text-cyan-400 font-bold">Deslize para ver mais →</span>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 pt-1 -mx-4 px-4">
          
          {/* Card 1: Total Colaboradores */}
          <div 
            onClick={() => setActiveMobileTab('colaboradores')}
            className="cursor-pointer min-w-[150px] p-3.5 rounded-2xl bg-gradient-to-br from-slate-900/95 to-slate-800/90 border border-slate-800 text-left shrink-0 shadow-md active:scale-95 transition-transform"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </div>
            <span className="text-xl font-black text-white block mt-2">{stats.totalColaboradores}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Vidas Monitoradas</span>
          </div>

          {/* Card 2: Aderência CLT */}
          <div 
            onClick={() => setActiveMobileTab('alertas')}
            className="cursor-pointer min-w-[150px] p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-900/95 border border-emerald-500/40 text-left shrink-0 shadow-md active:scale-95 transition-transform"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-black text-emerald-400 uppercase">CLT</span>
            </div>
            <span className="text-xl font-black text-emerald-400 block mt-2">{complianceRate}%</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Aderência Prazo</span>
          </div>

          {/* Card 3: Férias Ativas */}
          <div 
            onClick={() => setActiveMobileTab('farol')}
            className="cursor-pointer min-w-[150px] p-3.5 rounded-2xl bg-gradient-to-br from-blue-950/60 to-slate-900/95 border border-blue-500/40 text-left shrink-0 shadow-md active:scale-95 transition-transform"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-black text-blue-400">AGORA</span>
            </div>
            <span className="text-xl font-black text-blue-400 block mt-2">{stats.feriasAtivas}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Em Gozo Atual</span>
          </div>

          {/* Card 4: Alertas Críticos */}
          <div 
            onClick={() => setActiveMobileTab('alertas')}
            className={`cursor-pointer min-w-[150px] p-3.5 rounded-2xl border text-left shrink-0 shadow-md active:scale-95 transition-transform ${
              critical + expired > 0 
                ? 'bg-gradient-to-br from-rose-950/70 to-slate-900/95 border-rose-500/50' 
                : 'bg-slate-900/95 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${critical + expired > 0 ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>
                <AlertTriangle className="w-4 h-4" />
              </div>
              {critical + expired > 0 && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
            </div>
            <span className={`text-xl font-black block mt-2 ${critical + expired > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
              {critical + expired}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Risco Passivo</span>
          </div>

        </div>
      </div>

      {/* ⚡ FAST ACTION BUTTON TILES */}
      <div className="space-y-2">
        <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider px-1">Ações Rápidas</span>
        
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={onOpenNewVacation}
            className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-950/60 to-slate-900 border border-cyan-500/40 text-left flex items-center gap-3 active:scale-95 transition-transform"
          >
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 shrink-0">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-black text-white block">Cadastrar Férias</span>
              <span className="text-[10px] text-slate-400">Novo agendamento</span>
            </div>
          </button>

          <button
            onClick={() => setActiveMobileTab('farol')}
            className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-950/60 to-slate-900 border border-amber-500/40 text-left flex items-center gap-3 active:scale-95 transition-transform"
          >
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <CalendarRange className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-black text-white block">Farol Mobile</span>
              <span className="text-[10px] text-slate-400">Escala JAN-DEZ</span>
            </div>
          </button>

          <button
            onClick={() => setActiveMobileTab('colaboradores')}
            className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-950/60 to-slate-900 border border-purple-500/40 text-left flex items-center gap-3 active:scale-95 transition-transform"
          >
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 shrink-0">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-black text-white block">Buscar Equipe</span>
              <span className="text-[10px] text-slate-400">Prazos & Detalhes</span>
            </div>
          </button>

          <button
            onClick={() => setActiveMobileTab('mais')}
            className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-500/40 text-left flex items-center gap-3 active:scale-95 transition-transform"
          >
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-black text-white block">Relatórios PDF</span>
              <span className="text-[10px] text-slate-400">Extratos e IA</span>
            </div>
          </button>
        </div>
      </div>

      {/* 🏖️ FÉRIAS ATIVAS NO MOMENTO (QUICK LIST) */}
      {activeNow.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                Em Gozo Hoje ({activeNow.length})
              </span>
            </div>
            <button 
              onClick={() => setActiveMobileTab('farol')}
              className="text-[10px] font-bold text-cyan-400 hover:underline"
            >
              Ver Todas
            </button>
          </div>

          <div className="space-y-2">
            {activeNow.slice(0, 3).map((vac) => (
              <div
                key={vac.id}
                onClick={() => onSelectVacation(vac)}
                className="cursor-pointer p-3 rounded-2xl bg-slate-900/90 border border-blue-500/40 flex items-center justify-between gap-3 active:scale-98 transition-transform shadow-md"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 font-black text-sm flex items-center justify-center shrink-0">
                    {vac.employeeName ? vac.employeeName.charAt(0) : 'C'}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-extrabold text-white truncate">{vac.employeeName}</h4>
                    <p className="text-[10px] text-slate-400 truncate">{vac.department || 'Geral'}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-black">
                    {formatDate(vac.periodoGozoInicio)} até {formatDate(vac.periodoGozoFim)}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">{vac.diasGozo || 30} dias</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 📅 PRÓXIMAS FÉRIAS AGENDADAS (COUNTDOWN FEED) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
            Próximos Agendamentos ({upcoming.length})
          </span>
          <button 
            onClick={() => setActiveMobileTab('colaboradores')}
            className="text-[10px] font-bold text-cyan-400 hover:underline"
          >
            Ver Base Completa
          </button>
        </div>

        <div className="space-y-2">
          {upcoming.map((vac) => {
            const isCritical = vac.cltStatus === 'critico' || vac.cltStatus === 'vencido';
            return (
              <div
                key={vac.id}
                onClick={() => onSelectVacation(vac)}
                className="cursor-pointer p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 flex items-center justify-between gap-3 active:scale-98 transition-all shadow-md"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-300 font-black text-sm flex items-center justify-center shrink-0 border border-slate-700">
                    {vac.employeeName ? vac.employeeName.charAt(0) : 'C'}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{vac.employeeName}</h4>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <span>{vac.department || 'Geral'}</span>
                      <span>•</span>
                      <span>{vac.cnpj ? `CNPJ ...${vac.cnpj.slice(-4)}` : 'Matriz'}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                    isCritical ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {formatDate(vac.periodoGozoInicio || vac.inicioGozoFeriasReport)}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5 font-medium">
                    {vac.diasGozo || 30} dias
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
