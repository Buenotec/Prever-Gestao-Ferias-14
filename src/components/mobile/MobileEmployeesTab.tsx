import React, { useState, useMemo } from 'react';
import { 
  Search, Users, Filter, ShieldAlert, CheckCircle2, 
  AlertTriangle, Clock, ArrowRight, UserCheck, Phone, 
  Mail, Building2, ChevronRight, SlidersHorizontal, Sparkles
} from 'lucide-react';
import { VacationRecord, Employee } from '../../types';

interface MobileEmployeesTabProps {
  vacations: VacationRecord[];
  employees: Employee[];
  onSelectVacation: (vacation: VacationRecord) => void;
  onOpenFilterDrawer: () => void;
  activeFilterCount: number;
  theme: 'light' | 'dark';
}

export const MobileEmployeesTab: React.FC<MobileEmployeesTabProps> = ({
  vacations,
  employees,
  onSelectVacation,
  onOpenFilterDrawer,
  activeFilterCount,
  theme,
}) => {
  const isDark = theme === 'dark';
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeChip, setActiveChip] = useState<'todos' | 'gozo' | 'critico' | 'atencao' | 'em_dia' | 'abono'>('todos');

  // Filtered dataset
  const filteredList = useMemo(() => {
    return vacations.filter(v => {
      // Chip match
      if (activeChip === 'gozo' && v.status !== 'em_gozo') return false;
      if (activeChip === 'critico' && v.cltStatus !== 'critico' && v.cltStatus !== 'vencido') return false;
      if (activeChip === 'atencao' && v.cltStatus !== 'atencao') return false;
      if (activeChip === 'em_dia' && v.cltStatus !== 'em_dia') return false;
      if (activeChip === 'abono' && !v.abonoPecuniario && !(v.diasAbono && v.diasAbono > 0)) return false;

      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = v.employeeName?.toLowerCase().includes(q);
        const matchesMatr = v.registrationCode?.toLowerCase().includes(q);
        const matchesDep = v.department?.toLowerCase().includes(q);
        const matchesCpf = v.cpf?.toLowerCase().includes(q);
        const matchesCnpj = v.cnpj?.toLowerCase().includes(q);
        return matchesName || matchesMatr || matchesDep || matchesCpf || matchesCnpj;
      }
      return true;
    });
  }, [vacations, activeChip, searchQuery]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr || dateStr.includes('...')) return '-';
    if (dateStr.includes('/')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateStr;
  };

  return (
    <div className="space-y-4 pb-6">
      
      {/* 🔍 TOP SEARCH & FILTER BAR */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nome, matrícula, CPF, depto..."
            className={`w-full pl-9.5 pr-4 py-3 rounded-2xl text-xs font-medium border transition-colors outline-none ${
              isDark 
                ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus:border-cyan-500' 
                : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-cyan-500'
            }`}
          />
        </div>

        <button
          onClick={onOpenFilterDrawer}
          className={`relative p-3 rounded-2xl border transition-all active:scale-95 flex items-center justify-center shrink-0 ${
            activeFilterCount > 0
              ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow-md shadow-cyan-500/30'
              : isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
          }`}
          title="Abrir Filtros"
        >
          <SlidersHorizontal className="w-4.5 h-4.5" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* 🏷️ FILTER CHIPS CAROUSEL */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 pt-0.5">
        <button
          onClick={() => setActiveChip('todos')}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeChip === 'todos'
              ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow-md shadow-cyan-500/20'
              : isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
          }`}
        >
          Todos ({vacations.length})
        </button>

        <button
          onClick={() => setActiveChip('gozo')}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeChip === 'gozo'
              ? 'bg-blue-500 text-white border-blue-400 font-black shadow-md shadow-blue-500/20'
              : isDark ? 'bg-slate-900 border-slate-800 text-blue-400' : 'bg-white border-slate-200 text-blue-600'
          }`}
        >
          Em Férias Hoje
        </button>

        <button
          onClick={() => setActiveChip('critico')}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeChip === 'critico'
              ? 'bg-rose-500 text-white border-rose-400 font-black shadow-md shadow-rose-500/20'
              : isDark ? 'bg-slate-900 border-slate-800 text-rose-400' : 'bg-white border-slate-200 text-rose-600'
          }`}
        >
          ⚠️ Prazo Crítico & Vencidas
        </button>

        <button
          onClick={() => setActiveChip('atencao')}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeChip === 'atencao'
              ? 'bg-amber-500 text-slate-950 border-amber-400 font-black shadow-md shadow-amber-500/20'
              : isDark ? 'bg-slate-900 border-slate-800 text-amber-400' : 'bg-white border-slate-200 text-amber-600'
          }`}
        >
          Atenção (&lt;60d)
        </button>

        <button
          onClick={() => setActiveChip('em_dia')}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeChip === 'em_dia'
              ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black shadow-md shadow-emerald-500/20'
              : isDark ? 'bg-slate-900 border-slate-800 text-emerald-400' : 'bg-white border-slate-200 text-emerald-600'
          }`}
        >
          Em Dia
        </button>

        <button
          onClick={() => setActiveChip('abono')}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
            activeChip === 'abono'
              ? 'bg-purple-500 text-white border-purple-400 font-black shadow-md shadow-purple-500/20'
              : isDark ? 'bg-slate-900 border-slate-800 text-purple-400' : 'bg-white border-slate-200 text-purple-600'
          }`}
        >
          Com Abono 1/3
        </button>
      </div>

      {/* List count */}
      <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
        <span>Mostrando <strong>{filteredList.length}</strong> colaborador(es)</span>
        <span>Toque no card para ver todas as 17 colunas</span>
      </div>

      {/* List of Employee Cards */}
      {filteredList.length === 0 ? (
        <div className={`p-8 rounded-3xl border text-center space-y-2 ${
          isDark ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
        }`}>
          <Users className="w-8 h-8 mx-auto text-slate-600 mb-1" />
          <p className="text-xs font-bold text-white">Nenhum colaborador localizado</p>
          <p className="text-[11px]">Tente alterar sua busca ou redefinir os filtros.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredList.map((vac) => {
            const isVencido = vac.cltStatus === 'vencido';
            const isCritico = vac.cltStatus === 'critico';
            const isAtencao = vac.cltStatus === 'atencao';

            const deadlineColor = isVencido 
              ? 'text-rose-400 bg-rose-500/20 border-rose-500/40' 
              : isCritico 
                ? 'text-amber-400 bg-amber-500/20 border-amber-500/40' 
                : isAtencao 
                  ? 'text-yellow-300 bg-yellow-500/20 border-yellow-500/40' 
                  : 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40';

            return (
              <div
                key={vac.id}
                onClick={() => onSelectVacation(vac)}
                className={`p-4 rounded-3xl border transition-all active:scale-98 cursor-pointer shadow-md space-y-3 ${
                  isDark ? 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/60' : 'bg-white border-slate-200 hover:border-cyan-500'
                }`}
              >
                {/* Top Row: Avatar + Name + CLT Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-500/40 text-cyan-300 font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
                      {vac.employeeName ? vac.employeeName.charAt(0) : 'C'}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-extrabold text-white truncate">{vac.employeeName}</h4>
                      <p className="text-[11px] text-slate-400 truncate">
                        Matrícula: <strong>{vac.registrationCode || 'N/A'}</strong> • {vac.department || 'Geral'}
                      </p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black border shrink-0 ${deadlineColor}`}>
                    {isVencido ? 'VENCIDO' : isCritico ? '<30 DIAS' : isAtencao ? '<60 DIAS' : 'EM DIA'}
                  </span>
                </div>

                {/* Middle Box: Prazos e Datas */}
                <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/90 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Limite Concessivo CLT</span>
                    <span className={`font-black text-xs ${isVencido ? 'text-rose-400' : isCritico ? 'text-amber-400' : 'text-slate-200'}`}>
                      {formatDate(vac.prazoLimiteConcessao || vac.limiteParaGozoReport)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Período Agendado</span>
                    <span className="font-extrabold text-cyan-400 text-xs">
                      {formatDate(vac.periodoGozoInicio || vac.inicioGozoFeriasReport)} ({vac.diasGozo || 30}d)
                    </span>
                  </div>
                </div>

                {/* Bottom Row: CNPJ and Quick Detail Cue */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    <span className="truncate max-w-[170px]">{vac.empresa || 'Grupo Prever'}</span>
                  </div>

                  <div className="flex items-center gap-1 text-cyan-400 font-extrabold text-xs">
                    <span>17 Colunas</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
