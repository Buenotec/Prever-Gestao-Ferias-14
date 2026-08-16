import React, { useMemo } from 'react';
import { Search, Filter, RotateCcw, Download, Calendar } from 'lucide-react';
import { FilterState, Employee } from '../types';
import { MultiSelectFilter, MultiSelectOption } from './MultiSelectFilter';

interface FilterBarProps {
  filters: FilterState;
  onChangeFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  onResetFilters: () => void;
  employees: Employee[];
  departments: string[];
  onExportPDF: () => void;
  totalFilteredRecords: number;
  theme?: 'light' | 'dark';
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChangeFilter,
  onResetFilters,
  employees,
  departments,
  onExportPDF,
  totalFilteredRecords,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';

  // Sort employees A to Z
  const sortedEmployees = useMemo(() => {
    return [...employees].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR'));
  }, [employees]);

  // Sort departments A to Z
  const sortedDepartments = useMemo(() => {
    return [...departments].sort((a, b) => (a || '').localeCompare(b || '', 'pt-BR'));
  }, [departments]);

  // Unique Empresas (Sorted A-Z)
  const sortedEmpresas = useMemo(() => {
    const list = Array.from(new Set(employees.map(e => e.empresa).filter(Boolean) as string[]));
    return list.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [employees]);

  // Unique CNPJs with Empresa name mapping (Sorted A-Z)
  const sortedCnpjs = useMemo(() => {
    const map = new Map<string, string>();
    employees.forEach(e => {
      if (e.cnpj && !map.has(e.cnpj)) {
        map.set(e.cnpj, e.empresa || '');
      }
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
  }, [employees]);

  // Options formatted for MultiSelectFilter
  const empresaOptions = useMemo<MultiSelectOption[]>(() => {
    return sortedEmpresas.map(emp => ({
      value: emp,
      label: emp,
    }));
  }, [sortedEmpresas]);

  const cnpjOptions = useMemo<MultiSelectOption[]>(() => {
    return sortedCnpjs.map(([cnpj, empresa]) => ({
      value: cnpj,
      label: cnpj,
      sublabel: empresa ? empresa : undefined,
    }));
  }, [sortedCnpjs]);

  const colaboradorOptions = useMemo<MultiSelectOption[]>(() => {
    return sortedEmployees.map(emp => ({
      value: emp.name,
      label: emp.name,
      sublabel: emp.department ? emp.department : undefined,
    }));
  }, [sortedEmployees]);

  const departamentoOptions = useMemo<MultiSelectOption[]>(() => {
    return sortedDepartments.map(dept => ({
      value: dept,
      label: dept,
    }));
  }, [sortedDepartments]);

  const statusOptions: MultiSelectOption[] = [
    { value: 'em_gozo', label: 'Em Férias' },
    { value: 'agendada', label: 'Agendada' },
    { value: 'concluida', label: 'Concluída' },
  ];

  const cltStatusOptions: MultiSelectOption[] = [
    { value: 'em_dia', label: 'Em Dia (>60d)' },
    { value: 'atencao', label: 'Atenção (30-60d)' },
    { value: 'critico', label: 'Crítico (<30d)' },
    { value: 'vencido', label: 'Vencido (Dobro CLT)' },
  ];

  const anoOptions = useMemo<MultiSelectOption[]>(() => {
    const set = new Set<string>(['2024', '2025', '2026', '2027', '2028']);
    return Array.from(set).sort((a, b) => Number(a) - Number(b)).map(y => ({
      value: y,
      label: `Ano ${y}`,
    }));
  }, []);

  return (
    <div className={`rounded-2xl border p-5 my-6 transition-colors ${
      isDark 
        ? 'bg-slate-900 border-slate-800 text-white' 
        : 'bg-white border-slate-200 text-slate-900 shadow-xs'
    }`}>
      
      {/* Header Row */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between pb-4 border-b gap-3 mb-4 ${
        isDark ? 'border-slate-800' : 'border-slate-100'
      }`}>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-500" />
          <h3 className="text-sm font-bold">Filtros e Pesquisa de Férias</h3>
          <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
            isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
          }`}>
            {totalFilteredRecords} registros
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onResetFilters}
            className={`text-xs px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 font-semibold ${
              isDark 
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' 
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpar Filtros</span>
          </button>

          <button
            onClick={onExportPDF}
            className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 border ${
              isDark 
                ? 'bg-blue-950/60 hover:bg-blue-900 text-blue-300 border-blue-800' 
                : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 shadow-2xs'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Relatórios PDF</span>
          </button>
        </div>
      </div>

      {/* Inputs Grid - 9 items responsive */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        
        {/* Item 1: Search */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Buscar</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => onChangeFilter('searchQuery', e.target.value)}
              placeholder="Nome, CPF, Matrícula..."
              className={`w-full pl-8 pr-2.5 py-2 text-xs border rounded-xl outline-none transition-all ${
                isDark 
                  ? 'bg-slate-950 border-slate-800 text-white focus:border-blue-500' 
                  : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500'
              }`}
            />
          </div>
        </div>

        {/* Item 2: Ano */}
        <MultiSelectFilter
          label="Ano"
          placeholder="Todos os Anos"
          options={anoOptions}
          selectedValues={filters.ano || []}
          onChange={(selected) => onChangeFilter('ano', selected)}
          isDark={isDark}
        />

        {/* Item 3: Empresa */}
        <MultiSelectFilter
          label="Empresa"
          placeholder="Todas as Empresas"
          options={empresaOptions}
          selectedValues={filters.empresa || []}
          onChange={(selected) => onChangeFilter('empresa', selected)}
          isDark={isDark}
        />

        {/* Item 4: CNPJ */}
        <MultiSelectFilter
          label="CNPJ"
          placeholder="Todos os 13 CNPJs"
          options={cnpjOptions}
          selectedValues={filters.cnpj || []}
          onChange={(selected) => onChangeFilter('cnpj', selected)}
          isDark={isDark}
          fontMono={true}
        />

        {/* Item 5: Colaborador */}
        <MultiSelectFilter
          label="Colaborador"
          placeholder="Todos os Colaboradores"
          options={colaboradorOptions}
          selectedValues={filters.colaborador || []}
          onChange={(selected) => onChangeFilter('colaborador', selected)}
          isDark={isDark}
        />

        {/* Item 6: Departamento */}
        <MultiSelectFilter
          label="Departamento"
          placeholder="Todos os Departamentos"
          options={departamentoOptions}
          selectedValues={filters.departamento || []}
          onChange={(selected) => onChangeFilter('departamento', selected)}
          isDark={isDark}
        />

        {/* Item 7: Fruição */}
        <MultiSelectFilter
          label="Fruição"
          placeholder="Todos os Status"
          options={statusOptions}
          selectedValues={filters.status || []}
          onChange={(selected) => onChangeFilter('status', selected)}
          isDark={isDark}
        />

        {/* Item 8: Status CLT */}
        <MultiSelectFilter
          label="STATUS CLT"
          placeholder="Todos os Status"
          options={cltStatusOptions}
          selectedValues={filters.cltStatus || []}
          onChange={(selected) => onChangeFilter('cltStatus', selected)}
          isDark={isDark}
        />

        {/* Item 9: DATA - INÍCIO */}
        <div>
          <label className="block text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-amber-400" />
            DATA - INÍCIO
          </label>
          <input
            type="date"
            value={filters.dateStart}
            onChange={(e) => onChangeFilter('dateStart', e.target.value)}
            onClick={(e) => { try { (e.target as any).showPicker?.(); } catch (err) {} }}
            className={`w-full px-2 py-1.5 text-xs border rounded-xl outline-none transition-all cursor-pointer font-medium ${
              isDark 
                ? 'bg-slate-950 border-slate-800 text-white focus:border-amber-500 [color-scheme:dark]' 
                : 'bg-white border-slate-200 text-slate-900 focus:border-amber-500'
            }`}
          />
        </div>

        {/* Item 10: DATA - FIM */}
        <div>
          <label className="block text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-amber-400" />
            DATA - FIM
          </label>
          <input
            type="date"
            value={filters.dateEnd}
            onChange={(e) => onChangeFilter('dateEnd', e.target.value)}
            onClick={(e) => { try { (e.target as any).showPicker?.(); } catch (err) {} }}
            className={`w-full px-2 py-1.5 text-xs border rounded-xl outline-none transition-all cursor-pointer font-medium ${
              isDark 
                ? 'bg-slate-950 border-slate-800 text-white focus:border-amber-500 [color-scheme:dark]' 
                : 'bg-white border-slate-200 text-slate-900 focus:border-amber-500'
            }`}
          />
        </div>

      </div>
    </div>
  );
};
