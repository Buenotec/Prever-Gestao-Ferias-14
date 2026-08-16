import React, { useState, useMemo } from 'react';
import { 
  CalendarRange, ChevronLeft, ChevronRight, Search, 
  Building2, Users, FileText, CheckCircle2, AlertTriangle, 
  Calendar, Clock, Filter, ArrowRight, Download, Palmtree, User
} from 'lucide-react';
import { VacationRecord } from '../../types';
import { getRecordMonthNumber } from '../../utils/pdfGenerator';

interface MobileFarolTabProps {
  vacations: VacationRecord[];
  onSelectVacation: (vacation: VacationRecord) => void;
  theme: 'light' | 'dark';
}

const MONTHS = [
  { id: 1, short: 'JAN', full: 'Janeiro' },
  { id: 2, short: 'FEV', full: 'Fevereiro' },
  { id: 3, short: 'MAR', full: 'Março' },
  { id: 4, short: 'ABR', full: 'Abril' },
  { id: 5, short: 'MAI', full: 'Maio' },
  { id: 6, short: 'JUN', full: 'Junho' },
  { id: 7, short: 'JUL', full: 'Julho' },
  { id: 8, short: 'AGO', full: 'Agosto' },
  { id: 9, short: 'SET', full: 'Setembro' },
  { id: 10, short: 'OUT', full: 'Outubro' },
  { id: 11, short: 'NOV', full: 'Novembro' },
  { id: 12, short: 'DEZ', full: 'Dezembro' },
];

export const MobileFarolTab: React.FC<MobileFarolTabProps> = ({
  vacations,
  onSelectVacation,
  theme,
}) => {
  const isDark = theme === 'dark';
  const currentMonthNum = new Date().getMonth() + 1;
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonthNum);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState<string>('');

  const currentMonthObj = MONTHS.find(m => m.id === selectedMonth) || MONTHS[0];

  // Filter vacations for selected month
  const monthVacations = useMemo(() => {
    return vacations.filter(v => {
      // Month match
      const mNum = getRecordMonthNumber(v);
      const matchesMonth = mNum === selectedMonth;

      // Search match
      if (!matchesMonth) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = v.employeeName?.toLowerCase().includes(q);
        const matchesMatr = v.registrationCode?.toLowerCase().includes(q);
        const matchesDep = v.department?.toLowerCase().includes(q);
        return matchesName || matchesMatr || matchesDep;
      }
      return true;
    });
  }, [vacations, selectedMonth, searchQuery]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr || dateStr.includes('...')) return '-';
    if (dateStr.includes('/')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
    return dateStr;
  };

  return (
    <div className="space-y-4 pb-6">
      
      {/* Top Header Card */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-950/60 via-slate-900 to-slate-900 border-2 border-amber-500/40 p-4 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <CalendarRange className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-1.5">
                <span>Farol Férias Mobile</span>
                <span className="text-xs px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  {selectedYear}
                </span>
              </h2>
              <p className="text-[11px] text-slate-300">Escala anual de programação touch</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setSelectedYear(prev => prev - 1)}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-black text-white px-1">{selectedYear}</span>
            <button
              onClick={() => setSelectedYear(prev => prev + 1)}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 🗓️ TOUCH MONTH SELECTOR CAROUSEL (JAN - DEZ) */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pt-1 pb-0.5">
          {MONTHS.map((m) => {
            const isSelected = m.id === selectedMonth;
            const countForMonth = vacations.filter(v => getRecordMonthNumber(v) === m.id).length;
            
            return (
              <button
                key={m.id}
                onClick={() => setSelectedMonth(m.id)}
                className={`flex flex-col items-center justify-center min-w-[54px] py-2 px-1 rounded-2xl border transition-all active:scale-95 shrink-0 ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-black shadow-lg shadow-amber-500/30 scale-105'
                    : countForMonth > 0
                      ? 'bg-slate-900 border-amber-500/30 text-amber-300'
                      : isDark ? 'bg-slate-950/80 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
                }`}
              >
                <span className="text-[11px] font-black">{m.short}</span>
                <span className={`text-[9px] font-bold mt-0.5 ${isSelected ? 'text-slate-900 font-black' : 'text-slate-500'}`}>
                  {countForMonth > 0 ? `${countForMonth} col.` : '0'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Month Summary Bar */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <Palmtree className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-black text-white uppercase">
            {currentMonthObj.full} ({monthVacations.length} Colaboradores)
          </span>
        </div>

        <span className="text-[11px] text-slate-400">
          Total de dias: {monthVacations.reduce((acc, curr) => acc + (curr.diasGozo || 30), 0)}d
        </span>
      </div>

      {/* Instant Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`Buscar em ${currentMonthObj.full}...`}
          className={`w-full pl-9.5 pr-4 py-2.5 rounded-2xl text-xs font-medium border transition-colors outline-none ${
            isDark 
              ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500 focus:border-amber-500' 
              : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-amber-500'
          }`}
        />
      </div>

      {/* List of Vacations in Selected Month */}
      {monthVacations.length === 0 ? (
        <div className={`p-8 rounded-3xl border text-center space-y-2 ${
          isDark ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
        }`}>
          <Calendar className="w-8 h-8 mx-auto text-slate-600 mb-1" />
          <p className="text-xs font-bold text-white">Nenhuma programação encontrada para {currentMonthObj.full}</p>
          <p className="text-[11px]">Selecione outro mês acima para visualizar os agendamentos.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {monthVacations.map((vac) => {
            const diasGozo = vac.diasGozo || 30;
            const progressPercent = Math.min(100, Math.round((diasGozo / 30) * 100));
            const isCritical = vac.cltStatus === 'critico' || vac.cltStatus === 'vencido';

            return (
              <div
                key={vac.id}
                onClick={() => onSelectVacation(vac)}
                className={`p-3.5 rounded-2xl border transition-all active:scale-98 cursor-pointer shadow-md space-y-2.5 ${
                  isDark ? 'bg-slate-900/90 border-slate-800 hover:border-amber-500/50' : 'bg-white border-slate-200 hover:border-amber-500'
                }`}
              >
                {/* Employee Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 font-black text-xs flex items-center justify-center shrink-0 border border-amber-500/30">
                      {vac.employeeName ? vac.employeeName.charAt(0) : 'C'}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-extrabold text-white truncate">{vac.employeeName}</h4>
                      <p className="text-[10px] text-slate-400 truncate">
                        Matrícula: {vac.registrationCode || 'N/A'} • {vac.department || 'Geral'}
                      </p>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black shrink-0 ${
                    isCritical 
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' 
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}>
                    {vac.cltStatus === 'vencido' ? 'Vencido' : vac.cltStatus === 'critico' ? '<30 Dias' : 'Regular'}
                  </span>
                </div>

                {/* Dates and Days Bar */}
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">
                      Período: <strong className="text-amber-300">{formatDate(vac.periodoGozoInicio)}</strong> até <strong className="text-amber-300">{formatDate(vac.periodoGozoFim)}</strong>
                    </span>
                    <span className="font-extrabold text-white">{diasGozo} dias</span>
                  </div>

                  {/* Progress visual */}
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Bottom extra flags */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                  <span>CNPJ: {vac.cnpj || '05.659.102/0001-80'}</span>
                  {vac.abonoPecuniario && (
                    <span className="text-emerald-400 font-bold">✓ Abono 10d</span>
                  )}
                  <span className="text-cyan-400 font-bold flex items-center gap-1">
                    Ver Detalhes →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
