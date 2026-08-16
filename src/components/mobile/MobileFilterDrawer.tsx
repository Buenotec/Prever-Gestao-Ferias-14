import React from 'react';
import { X, Filter, RotateCcw, Check, Building2, Users, Calendar, ShieldCheck } from 'lucide-react';
import { FilterState, Employee } from '../../types';

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onChangeFilter: (key: keyof FilterState, value: any) => void;
  onResetFilters: () => void;
  departments: string[];
  cnpjs: string[];
  theme: 'light' | 'dark';
  totalResults: number;
}

export const MobileFilterDrawer: React.FC<MobileFilterDrawerProps> = ({
  isOpen,
  onClose,
  filters,
  onChangeFilter,
  onResetFilters,
  departments,
  cnpjs,
  theme,
  totalResults,
}) => {
  if (!isOpen) return null;
  const isDark = theme === 'dark';

  const cltStatusOptions = [
    { value: 'em_dia', label: 'Em Dia (Regular)', color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10' },
    { value: 'atencao', label: 'Atenção (<60d)', color: 'text-yellow-300 border-yellow-500/40 bg-yellow-500/10' },
    { value: 'critico', label: 'Crítico (<30d)', color: 'text-amber-400 border-amber-500/40 bg-amber-500/10' },
    { value: 'vencido', label: 'Vencido (Dobro)', color: 'text-rose-400 border-rose-500/40 bg-rose-500/10' },
  ];

  const handleToggleArray = (key: 'departamento' | 'cnpj' | 'cltStatus', value: string) => {
    const current = filters[key] || [];
    const next = current.includes(value)
      ? current.filter(item => item !== value)
      : [...current, value];
    onChangeFilter(key, next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`w-full max-w-lg max-h-[85vh] rounded-t-3xl border-t shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 duration-300 ${
        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Drag Handle */}
        <div className="pt-3 pb-1 flex justify-center">
          <div className="w-12 h-1.5 rounded-full bg-slate-700/60" />
        </div>

        {/* Header */}
        <div className={`p-4 border-b flex items-center justify-between ${
          isDark ? 'border-slate-800' : 'border-slate-100'
        }`}>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Filter className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Filtros Avançados</h3>
              <p className="text-[11px] text-slate-400">{totalResults} registro(s) encontrado(s)</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onResetFilters}
              title="Limpar Filtros"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Filters */}
        <div className="p-4 overflow-y-auto space-y-5 text-xs">
          
          {/* Status CLT */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-extrabold text-slate-300 uppercase text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Status CLT & Passivo</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {cltStatusOptions.map((opt) => {
                const isSelected = filters.cltStatus?.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    onClick={() => handleToggleArray('cltStatus', opt.value)}
                    className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                      isSelected 
                        ? `${opt.color} border-current font-black shadow-sm` 
                        : isDark ? 'bg-slate-950/60 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CNPJ / Empresa */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-extrabold text-slate-300 uppercase text-[11px]">
              <Building2 className="w-3.5 h-3.5 text-blue-400" />
              <span>Empresas & CNPJs ({cnpjs.length})</span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
              {cnpjs.map((cnpj) => {
                const isSelected = filters.cnpj?.includes(cnpj);
                return (
                  <button
                    key={cnpj}
                    onClick={() => handleToggleArray('cnpj', cnpj)}
                    className={`px-3 py-1.5 rounded-xl border text-xs transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-400 font-black shadow-sm'
                        : isDark ? 'bg-slate-950/60 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    {cnpj}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Departamentos */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-extrabold text-slate-300 uppercase text-[11px]">
              <Users className="w-3.5 h-3.5 text-purple-400" />
              <span>Departamentos ({departments.length})</span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-1">
              {departments.map((dep) => {
                const isSelected = filters.departamento?.includes(dep);
                return (
                  <button
                    key={dep}
                    onClick={() => handleToggleArray('departamento', dep)}
                    className={`px-3 py-1.5 rounded-xl border text-xs transition-all ${
                      isSelected
                        ? 'bg-purple-600 text-white border-purple-400 font-black shadow-sm'
                        : isDark ? 'bg-slate-950/60 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    {dep}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer Apply Button */}
        <div className={`p-4 border-t ${
          isDark ? 'border-slate-800 bg-slate-950/80' : 'border-slate-100 bg-slate-50'
        }`}>
          <button
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white font-black text-sm shadow-lg shadow-cyan-600/30 active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>Aplicar Filtros ({totalResults} encontrados)</span>
          </button>
        </div>

      </div>
    </div>
  );
};
