import React, { useState, useMemo } from 'react';
import { 
  Printer, FileText, Calendar, Filter, Sparkles, Search, 
  Building2, Users, ShieldCheck, AlertTriangle, ChevronDown, 
  X, CheckCircle2, User, Clock, ArrowRight, Eye, RefreshCw, Download, LayoutGrid, Table, RotateCcw, Palmtree
} from 'lucide-react';
import { VacationRecord, BrandSettings, AppTab } from '../types';
import { generateVacationNoticePDF, generateFarolFeriasPDF, generateFarolFeriasVisualGridPDF, getRecordMonthNumber, formatCompactName } from '../utils/pdfGenerator';
import { MultiSelectFilter, MultiSelectOption } from './MultiSelectFilter';

interface FarolFeriasViewProps {
  vacations: VacationRecord[];
  brandSettings?: BrandSettings;
  theme: 'light' | 'dark';
  setActiveTab: (tab: AppTab) => void;
}

const MONTH_NAMES = [
  { key: 1, short: 'JAN', full: 'Janeiro' },
  { key: 2, short: 'FEV', full: 'Fevereiro' },
  { key: 3, short: 'MAR', full: 'Março' },
  { key: 4, short: 'ABR', full: 'Abril' },
  { key: 5, short: 'MAI', full: 'Maio' },
  { key: 6, short: 'JUN', full: 'Junho' },
  { key: 7, short: 'JUL', full: 'Julho' },
  { key: 8, short: 'AGO', full: 'Agosto' },
  { key: 9, short: 'SET', full: 'Setembro' },
  { key: 10, short: 'OUT', full: 'Outubro' },
  { key: 11, short: 'NOV', full: 'Novembro' },
  { key: 12, short: 'DEZ', full: 'Dezembro' }
];

export const FarolFeriasView: React.FC<FarolFeriasViewProps> = ({
  vacations,
  brandSettings,
  theme,
  setActiveTab,
}) => {
  const isDark = theme === 'dark';
  const logoUrl = brandSettings?.logoUrl || 'https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png';

  // Filters State
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMes, setSelectedMes] = useState<string[]>([]);
  const [selectedEmpresa, setSelectedEmpresa] = useState<string[]>([]);
  const [selectedCnpj, setSelectedCnpj] = useState<string[]>([]);
  const [selectedColaborador, setSelectedColaborador] = useState<string[]>([]);
  const [selectedDept, setSelectedDept] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [selectedCLTStatus, setSelectedCLTStatus] = useState<string[]>([]);
  const [selectedAnoFilter, setSelectedAnoFilter] = useState<string[]>([String(new Date().getFullYear())]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateStart, setDateStart] = useState<string>('');
  const [dateEnd, setDateEnd] = useState<string>('');

  // Modal State for inspecting an employee
  const [selectedRecord, setSelectedRecord] = useState<VacationRecord | null>(null);

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedYear(new Date().getFullYear());
    setSelectedMes([]);
    setSelectedEmpresa([]);
    setSelectedCnpj([]);
    setSelectedColaborador([]);
    setSelectedDept([]);
    setSelectedStatus([]);
    setSelectedCLTStatus([]);
    setSelectedAnoFilter([String(new Date().getFullYear())]);
    setSearchQuery('');
    setDateStart('');
    setDateEnd('');
  };

  // Count active filters
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim()) count++;
    if (selectedMes.length > 0) count++;
    if (selectedEmpresa.length > 0) count++;
    if (selectedCnpj.length > 0) count++;
    if (selectedColaborador.length > 0) count++;
    if (selectedDept.length > 0) count++;
    if (selectedStatus.length > 0) count++;
    if (selectedCLTStatus.length > 0) count++;
    if (selectedAnoFilter.length > 0) count++;
    if (dateStart) count++;
    if (dateEnd) count++;
    return count;
  }, [searchQuery, selectedMes, selectedEmpresa, selectedCnpj, selectedColaborador, selectedDept, selectedStatus, selectedCLTStatus, selectedAnoFilter, dateStart, dateEnd]);

  const anoOptions = useMemo<MultiSelectOption[]>(() => {
    const set = new Set<string>(['2024', '2025', '2026', '2027']);
    vacations.forEach(v => {
      if (v.periodoGozoInicio) set.add(v.periodoGozoInicio.split('-')[0]);
      if (v.periodoAquisitivoFim) set.add(v.periodoAquisitivoFim.split('-')[0]);
      if (v.prazoLimiteConcessao) set.add(v.prazoLimiteConcessao.split('-')[0]);
    });
    return Array.from(set)
      .filter(y => y && y.length === 4 && !isNaN(Number(y)))
      .sort((a, b) => Number(a) - Number(b))
      .map(y => ({
        value: y,
        label: `Ano ${y}`,
      }));
  }, [vacations]);

  // Options formatted for MultiSelectFilter
  const empresaOptions = useMemo<MultiSelectOption[]>(() => {
    const set = new Set<string>();
    vacations.forEach(v => {
      const name = v.empresa || 'Grupo Prever';
      if (name) set.add(name);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR')).map(emp => ({
      value: emp,
      label: emp,
    }));
  }, [vacations]);

  const cnpjOptions = useMemo<MultiSelectOption[]>(() => {
    const map = new Map<string, string>();
    vacations.forEach(v => {
      if (v.cnpj) map.set(v.cnpj, v.empresa || 'Grupo Prever');
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'pt-BR')).map(([cnpj, empresa]) => ({
      value: cnpj,
      label: cnpj,
      sublabel: empresa ? empresa : undefined,
    }));
  }, [vacations]);

  const colaboradorOptions = useMemo<MultiSelectOption[]>(() => {
    const map = new Map<string, string>();
    vacations.forEach(v => {
      if (v.employeeName) map.set(v.employeeName, v.department || '');
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'pt-BR')).map(([name, dept]) => ({
      value: name,
      label: name,
      sublabel: dept || undefined,
    }));
  }, [vacations]);

  const departamentoOptions = useMemo<MultiSelectOption[]>(() => {
    const set = new Set<string>();
    vacations.forEach(v => {
      if (v.department) set.add(v.department);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR')).map(dept => ({
      value: dept,
      label: dept,
    }));
  }, [vacations]);

  const mesOptions: MultiSelectOption[] = [
    { value: '1', label: '01 - Janeiro (JAN)' },
    { value: '2', label: '02 - Fevereiro (FEV)' },
    { value: '3', label: '03 - Março (MAR)' },
    { value: '4', label: '04 - Abril (ABR)' },
    { value: '5', label: '05 - Maio (MAI)' },
    { value: '6', label: '06 - Junho (JUN)' },
    { value: '7', label: '07 - Julho (JUL)' },
    { value: '8', label: '08 - Agosto (AGO)' },
    { value: '9', label: '09 - Setembro (SET)' },
    { value: '10', label: '10 - Outubro (OUT)' },
    { value: '11', label: '11 - Novembro (NOV)' },
    { value: '12', label: '12 - Dezembro (DEZ)' },
  ];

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

  // Helper to adjust dates for selected target year (2024, 2025, 2026)
  const adjustRecordForYear = (v: VacationRecord, targetYear: number): VacationRecord => {
    const replaceYearStr = (dateStr?: string, yearVal?: number): string => {
      if (!dateStr) return '';
      // Format YYYY-MM-DD
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        return `${yearVal}-${parts[1]}-${parts[2]}`;
      }
      // Format DD/MM/YYYY
      const brParts = dateStr.split('/');
      if (brParts.length === 3) {
        return `${brParts[0]}/${brParts[1]}/${yearVal}`;
      }
      return dateStr;
    };

    const adjGozoInicio = replaceYearStr(v.periodoGozoInicio, targetYear);
    const adjGozoFim = replaceYearStr(v.periodoGozoFim, targetYear);
    const adjAquisInicio = replaceYearStr(v.periodoAquisitivoInicio, targetYear - 1);
    const adjAquisFim = replaceYearStr(v.periodoAquisitivoFim, targetYear);
    const adjLimite = replaceYearStr(v.prazoLimiteConcessao, targetYear + 1);

    return {
      ...v,
      periodoGozoInicio: adjGozoInicio,
      periodoGozoFim: adjGozoFim,
      periodoAquisitivoInicio: adjAquisInicio,
      periodoAquisitivoFim: adjAquisFim,
      prazoLimiteConcessao: adjLimite,
      venctoFerias: adjAquisFim
    };
  };

  // Filter records
  const filteredVacations = useMemo(() => {
    return vacations.filter(v => {
      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const name = (v.employeeName || '').toLowerCase();
        const code = (v.registrationCode || '').toLowerCase();
        const dept = (v.department || '').toLowerCase();
        const cpf = (v.cpf || '').toLowerCase();
        if (!name.includes(q) && !code.includes(q) && !dept.includes(q) && !cpf.includes(q)) {
          return false;
        }
      }

      // Empresa filter
      if (selectedEmpresa.length > 0) {
        const empName = v.empresa || 'Grupo Prever';
        if (!selectedEmpresa.some(e => empName.toLowerCase() === e.toLowerCase())) {
          return false;
        }
      }

      // CNPJ filter
      if (selectedCnpj.length > 0) {
        if (!v.cnpj || !selectedCnpj.includes(v.cnpj)) {
          return false;
        }
      }

      // Colaborador filter
      if (selectedColaborador.length > 0) {
        if (!v.employeeName || !selectedColaborador.some(c => v.employeeName.toLowerCase().includes(c.toLowerCase()))) {
          return false;
        }
      }

      // Department filter
      if (selectedDept.length > 0) {
        if (!v.department || !selectedDept.some(d => v.department.toLowerCase() === d.toLowerCase())) {
          return false;
        }
      }

      // Fruição (status) filter
      if (selectedStatus.length > 0) {
        if (!v.status || !selectedStatus.includes(v.status)) {
          return false;
        }
      }

      // CLT status match
      if (selectedCLTStatus.length > 0) {
        if (!v.cltStatus || !selectedCLTStatus.includes(v.cltStatus)) {
          return false;
        }
      }

      // Ano filter match
      if (selectedAnoFilter.length > 0) {
        const gozoYear = v.periodoGozoInicio ? v.periodoGozoInicio.split('-')[0] : '';
        const aquisYear = v.periodoAquisitivoFim ? v.periodoAquisitivoFim.split('-')[0] : '';
        const limiteYear = v.prazoLimiteConcessao ? v.prazoLimiteConcessao.split('-')[0] : '';
        const matches = selectedAnoFilter.includes(gozoYear) || selectedAnoFilter.includes(aquisYear) || selectedAnoFilter.includes(limiteYear);
        if (!matches) return false;
      }

      // Mês filter match
      if (selectedMes.length > 0) {
        const adjusted = adjustRecordForYear(v, selectedYear);
        const mNum = getRecordMonthNumber(adjusted);
        if (!selectedMes.includes(String(mNum))) {
          return false;
        }
      }

      // Date Start filter
      if (dateStart) {
        if (!v.periodoGozoInicio || v.periodoGozoInicio < dateStart) {
          return false;
        }
      }

      // Date End filter
      if (dateEnd) {
        if (!v.periodoGozoInicio || v.periodoGozoInicio > dateEnd) {
          return false;
        }
      }

      return true;
    });
  }, [vacations, selectedEmpresa, selectedCnpj, selectedColaborador, selectedDept, selectedStatus, selectedCLTStatus, selectedAnoFilter, selectedMes, searchQuery, dateStart, dateEnd, selectedYear]);

  // Group records into 12 months for selectedYear
  const monthlyData = useMemo(() => {
    const map: Record<number, VacationRecord[]> = {
      1: [], 2: [], 3: [], 4: [], 5: [], 6: [],
      7: [], 8: [], 9: [], 10: [], 11: [], 12: []
    };

    filteredVacations.forEach((v) => {
      const adjusted = adjustRecordForYear(v, selectedYear);
      const monthNum = getRecordMonthNumber(adjusted);
      map[monthNum].push(adjusted);
    });

    Object.keys(map).forEach(mKey => {
      const m = Number(mKey);
      map[m].sort((a, b) => {
        const dA = a.periodoGozoInicio || '';
        const dB = b.periodoGozoInicio || '';
        if (dA !== dB) return dA.localeCompare(dB);
        return (a.employeeName || '').localeCompare(b.employeeName || '', 'pt-BR');
      });
    });

    return map;
  }, [filteredVacations, selectedYear]);

  // Handle PDF Export - Visual Grid
  const handleSaveVisualPDF = () => {
    const empresaText = selectedEmpresa.length > 0 ? selectedEmpresa.join(', ') : 'Todas as Empresas';
    const mesText = selectedMes.length > 0
      ? selectedMes.map(m => MONTH_NAMES.find(mn => mn.key === Number(m))?.full || m).join(', ')
      : 'Todos os Meses';
    const yearAdjustedVacations = filteredVacations.map(v => adjustRecordForYear(v, selectedYear));
    generateFarolFeriasVisualGridPDF(yearAdjustedVacations, selectedYear, empresaText, mesText);
  };

  // Handle PDF Export - Detailed Table
  const handleSaveTablePDF = () => {
    const empresaText = selectedEmpresa.length > 0 ? selectedEmpresa.join(', ') : 'Todas as Empresas';
    const mesText = selectedMes.length > 0
      ? selectedMes.map(m => MONTH_NAMES.find(mn => mn.key === Number(m))?.full || m).join(', ')
      : 'Todos os Meses';
    const yearAdjustedVacations = filteredVacations.map(v => adjustRecordForYear(v, selectedYear));
    generateFarolFeriasPDF(yearAdjustedVacations, selectedYear, empresaText, mesText);
  };

  // Handle A4 Print
  const handlePrint = () => {
    try {
      window.print();
    } catch (e) {
      handleSaveVisualPDF();
    }
  };

  // Format BR Date helper
  const formatDateBR = (dateStr?: string) => {
    if (!dateStr) return 'N/I';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}`;
    }
    return dateStr;
  };

  // Short format date e.g. 01.09.23/31.08.24
  const formatPeriodoShort = (inicio?: string, fim?: string) => {
    if (!inicio || !fim) return 'N/I';
    const fIn = formatDateBR(inicio).replace(/\//g, '.');
    const fFim = formatDateBR(fim).replace(/\//g, '.');
    return `${fIn}/${fFim}`;
  };

  // Farol color helper for CLT Status
  const getFarolBadgeClass = (cltStatus: string, isGozoNow: boolean) => {
    if (isGozoNow) {
      return 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]';
    }
    switch (cltStatus) {
      case 'critico':
      case 'vencido':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.3)]';
      case 'atencao':
        return 'bg-amber-500/20 text-amber-300 border-amber-400/50 shadow-[0_0_10px_rgba(245,158,11,0.3)]';
      case 'em_dia':
      default:
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]';
    }
  };

  return (
    <div className={`space-y-6 animate-in fade-in duration-300 ${
      isDark ? 'text-slate-100' : 'text-slate-900'
    }`}>

      {/* 🖨️ PRINT-ONLY HIGH RESOLUTION A4 LANDSCAPE HEADER */}
      <div className="hidden print:block mb-4 p-4 border-b-2 border-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logoUrl} alt="Logo Grupo Prever" className="h-12 w-auto object-contain" />
            <div>
              <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                GRUPO PREVER — ASSISTÊNCIA FAMILIAR
              </h1>
              <p className="text-xs font-bold text-slate-600">
                DEMONSTRATIVO ANUAL DE FÉRIAS E ESCALA OPERACIONAL / {selectedYear}
              </p>
            </div>
          </div>
          <div className="text-right text-[10px] font-bold text-slate-600">
            <p>Data de Emissão: {new Date().toLocaleDateString('pt-BR')}</p>
            <p>Total de Colaboradores: {filteredVacations.length}</p>
            <p>Documento Oficial do Sistema de Inteligência</p>
          </div>
        </div>
      </div>

      {/* 1. TOP HEADER & SCREEN CONTROL BAR */}
      <div className="print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/20 via-emerald-500/20 to-teal-500/20 border border-amber-400/40 text-amber-400 shadow-xl shadow-amber-500/10">
            <Calendar className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Farol Férias
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-400/40">
                Demonstrativo Anual
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Escala anual de férias distribuída nos 12 meses do ano com sistema visual de cores e exportação em PDF de alta qualidade.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Print A4 Option */}
          <button
            onClick={handlePrint}
            title="Imprimir visualização da página"
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all cursor-pointer shadow-md"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* Salvar PDF Matriz Visual */}
          <button
            onClick={handleSaveVisualPDF}
            title="Exportar demonstrativo visual de 12 meses em PDF"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-600 hover:opacity-95 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-amber-300/40"
          >
            <LayoutGrid className="w-4 h-4 text-slate-950" />
            <span>PDF Matriz Visual</span>
          </button>

          {/* Salvar PDF Tabela Analítica */}
          <button
            onClick={handleSaveTablePDF}
            title="Exportar relatório analítico em tabela PDF"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 hover:text-teal-200 font-bold text-xs shadow-md flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-teal-500/30"
          >
            <Table className="w-4 h-4 text-teal-400" />
            <span>PDF Tabela</span>
          </button>
        </div>
      </div>

      {/* 2. FILTER TOOLBAR (SCREEN ONLY) */}
      <div className="print:hidden rounded-2xl border border-slate-800 p-5 my-6 bg-slate-900/90 shadow-xl space-y-4">
        
        {/* Header Bar with Active Filter Counter and Clear Button */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Filtros e Pesquisa do Farol
            </h3>
            {activeFiltersCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                {activeFiltersCount} filtro{activeFiltersCount > 1 ? 's' : ''} ativo{activeFiltersCount > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {activeFiltersCount > 0 && (
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar Filtros</span>
            </button>
          )}
        </div>

        {/* 10-field Filter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          
          {/* Item 1: Buscar */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              BUSCAR
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Nome, CPF, Matrícula..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs border rounded-xl outline-none transition-all bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-blue-500 font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Item 2: ANO */}
          <MultiSelectFilter
            label="ANO"
            placeholder="Todos os Anos"
            options={anoOptions}
            selectedValues={selectedAnoFilter}
            onChange={(selected) => {
              setSelectedAnoFilter(selected);
              if (selected.length === 1) {
                const yNum = Number(selected[0]);
                if (!isNaN(yNum)) setSelectedYear(yNum);
              }
            }}
            isDark={isDark}
          />

          {/* Item 3: MÊS DE FÉRIAS */}
          <MultiSelectFilter
            label="MÊS DE FÉRIAS"
            placeholder="Todos os Meses"
            options={mesOptions}
            selectedValues={selectedMes}
            onChange={setSelectedMes}
            isDark={isDark}
          />

          {/* Item 4: Empresa */}
          <MultiSelectFilter
            label="EMPRESA"
            placeholder="Todas as Empresas"
            options={empresaOptions}
            selectedValues={selectedEmpresa}
            onChange={setSelectedEmpresa}
            isDark={isDark}
          />

          {/* Item 5: CNPJ */}
          <MultiSelectFilter
            label="CNPJ"
            placeholder="Todos os 13 CNPJs"
            options={cnpjOptions}
            selectedValues={selectedCnpj}
            onChange={setSelectedCnpj}
            isDark={isDark}
            fontMono={true}
          />

          {/* Item 6: Colaborador */}
          <MultiSelectFilter
            label="COLABORADOR"
            placeholder="Todos os Colaboradores"
            options={colaboradorOptions}
            selectedValues={selectedColaborador}
            onChange={setSelectedColaborador}
            isDark={isDark}
          />

          {/* Item 7: Departamento */}
          <MultiSelectFilter
            label="DEPARTAMENTO"
            placeholder="Todos os Departamentos"
            options={departamentoOptions}
            selectedValues={selectedDept}
            onChange={setSelectedDept}
            isDark={isDark}
          />

          {/* Item 8: Fruição */}
          <MultiSelectFilter
            label="FRUIÇÃO"
            placeholder="Todos os Status"
            options={statusOptions}
            selectedValues={selectedStatus}
            onChange={setSelectedStatus}
            isDark={isDark}
          />

          {/* Item 9: Status CLT */}
          <MultiSelectFilter
            label="STATUS CLT"
            placeholder="Todos os Status"
            options={cltStatusOptions}
            selectedValues={selectedCLTStatus}
            onChange={setSelectedCLTStatus}
            isDark={isDark}
          />

          {/* Item 10: DATA - INÍCIO */}
          <div>
            <label className="block text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-amber-400" />
              DATA - INÍCIO
            </label>
            <input
              type="date"
              value={dateStart}
              onChange={(e) => setDateStart(e.target.value)}
              onClick={(e) => { try { (e.target as any).showPicker?.(); } catch (err) {} }}
              className={`w-full px-2.5 py-2 text-xs border rounded-xl outline-none transition-all cursor-pointer font-medium ${
                isDark 
                  ? 'bg-slate-950 border-slate-800 text-white focus:border-amber-500 [color-scheme:dark]' 
                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-500'
              }`}
            />
          </div>

          {/* Item 11: DATA - FIM */}
          <div>
            <label className="block text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-amber-400" />
              DATA - FIM
            </label>
            <input
              type="date"
              value={dateEnd}
              onChange={(e) => setDateEnd(e.target.value)}
              onClick={(e) => { try { (e.target as any).showPicker?.(); } catch (err) {} }}
              className={`w-full px-2.5 py-2 text-xs border rounded-xl outline-none transition-all cursor-pointer font-medium ${
                isDark 
                  ? 'bg-slate-950 border-slate-800 text-white focus:border-amber-500 [color-scheme:dark]' 
                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-500'
              }`}
            />
          </div>

        </div>

        {/* Quick Year & Month Filter Bar */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          
          {/* Year Buttons Group */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-extrabold uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              ANO:
            </span>
            <div className="flex items-center bg-slate-950/90 border border-slate-800 rounded-xl p-1 shadow-md">
              {[2024, 2025, 2026, 2027].map(year => (
                <button
                  key={year}
                  type="button"
                  onClick={() => {
                    setSelectedYear(year);
                    setSelectedAnoFilter([String(year)]);
                  }}
                  className={`px-3 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                    selectedYear === year
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 scale-105'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>

          {/* Month Buttons Group */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold uppercase text-amber-400 tracking-wider flex items-center gap-1.5 mr-1">
              Classificar / Filtrar por Mês:
            </span>
            <button
              type="button"
              onClick={() => setSelectedMes([])}
              className={`px-2.5 py-1 text-xs font-extrabold rounded-xl transition-all cursor-pointer border ${
                selectedMes.length === 0
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                  : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
              }`}
            >
              Todos ({filteredVacations.length})
            </button>
            {MONTH_NAMES.map(m => {
              const isSelected = selectedMes.includes(String(m.key));
              const countForMonth = (monthlyData[m.key] || []).length;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedMes(selectedMes.filter(x => x !== String(m.key)));
                    } else {
                      setSelectedMes([...selectedMes, String(m.key)]);
                    }
                  }}
                  className={`px-2 py-1 text-xs font-bold rounded-xl transition-all cursor-pointer border flex items-center gap-1 ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                      : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>{m.short}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                    isSelected ? 'bg-slate-950 text-amber-400' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {countForMonth}
                  </span>
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* 🌟 LEGENDA DO FAROL — 3D NEON CARDS (POSICIONADA ACIMA DO DEMONSTRATIVO DE FÉRIAS) */}
      <div className="w-full p-4 rounded-2xl bg-slate-900/90 border border-slate-800/90 shadow-2xl space-y-3.5 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
            <h3 className="text-amber-400 font-black uppercase tracking-wider text-xs md:text-sm flex items-center gap-1.5">
              LEGENDA DO FAROL CLT — REGRAS DE CONCESSÃO E STATUS
            </h3>
          </div>
          <div className="text-slate-300 text-xs font-semibold bg-slate-950/90 px-3.5 py-1.5 rounded-xl border border-slate-800 shadow-inner">
            Exibindo <span className="text-amber-400 font-black text-sm">{filteredVacations.length}</span> agendamentos
          </div>
        </div>

        {/* 4 3D Animated Neon Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          
          {/* Card 1: Em Dia */}
          <div className="group relative p-4 rounded-2xl bg-gradient-to-br from-emerald-950/70 via-slate-900 to-emerald-900/40 border-2 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.45)] hover:border-emerald-400 hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 cursor-pointer flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.35)] group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            </div>
            <div>
              <div className="text-emerald-300 font-black text-sm md:text-base tracking-tight drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]">
                Em Dia (&gt; 60d)
              </div>
              <div className="text-emerald-200/70 text-xs font-medium leading-tight">
                Prazo seguro de concessão
              </div>
            </div>
          </div>

          {/* Card 2: Atenção */}
          <div className="group relative p-4 rounded-2xl bg-gradient-to-br from-amber-950/70 via-slate-900 to-amber-900/40 border-2 border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:shadow-[0_0_30px_rgba(245,158,11,0.45)] hover:border-amber-400 hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 cursor-pointer flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.35)] group-hover:scale-110 transition-transform">
              <Clock className="w-6 h-6 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
            </div>
            <div>
              <div className="text-amber-300 font-black text-sm md:text-base tracking-tight drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]">
                Atenção (&lt; 60d)
              </div>
              <div className="text-amber-200/70 text-xs font-medium leading-tight">
                Agendar aviso nos próx. 30d
              </div>
            </div>
          </div>

          {/* Card 3: Crítico */}
          <div className="group relative p-4 rounded-2xl bg-gradient-to-br from-rose-950/70 via-slate-900 to-rose-900/40 border-2 border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.2)] hover:shadow-[0_0_30px_rgba(244,63,94,0.45)] hover:border-rose-400 hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 cursor-pointer flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.35)] group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-6 h-6 text-rose-400 drop-shadow-[0_0_8px_rgba(251,113,133,0.8)] animate-bounce" />
            </div>
            <div>
              <div className="text-rose-300 font-black text-sm md:text-base tracking-tight drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]">
                Crítico (&lt; 30d / Dobro)
              </div>
              <div className="text-rose-200/70 text-xs font-medium leading-tight">
                Risco iminente de dobra CLT
              </div>
            </div>
          </div>

          {/* Card 4: Em Férias Ativas */}
          <div className="group relative p-4 rounded-2xl bg-gradient-to-br from-cyan-950/70 via-slate-900 to-cyan-900/40 border-2 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_30px_rgba(6,182,212,0.45)] hover:border-cyan-400 hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 cursor-pointer flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.35)] group-hover:scale-110 transition-transform">
              <Palmtree className="w-6 h-6 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse" />
            </div>
            <div>
              <div className="text-cyan-300 font-black text-sm md:text-base tracking-tight drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]">
                Em Férias Ativas
              </div>
              <div className="text-cyan-200/70 text-xs font-medium leading-tight">
                Colaborador descansando
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. 🌟 DEMONSTRATIVO DE FÉRIAS / {YEAR} MATRIX TABLE (MODERN 12-MONTH LAYOUT) */}
      <div className="w-full overflow-x-auto rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl print:shadow-none print:border-slate-900 print:bg-white print:rounded-none">
        
        {/* Banner Header inside Matrix */}
        <div className="p-4 bg-gradient-to-r from-amber-500/20 via-slate-900 to-cyan-900/30 border-b border-slate-800 flex items-center justify-between print:bg-slate-100 print:border-slate-900 print:text-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-black text-sm">
              PREVER
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white print:text-slate-900">
                DEMONSTRATIVO DE FÉRIAS / {selectedYear}
              </h2>
              <p className="text-xs text-slate-400 print:text-slate-600 font-medium">
                Cronograma anual unificado de concessão de férias — Grupo Prever Assistência Familiar
              </p>
            </div>
          </div>

          <div className="hidden sm:block text-right">
            <span className="px-3 py-1 rounded-full bg-slate-950 border border-slate-700 text-amber-400 text-xs font-black print:bg-slate-200 print:text-slate-900">
              A3 / A4 Impressão Paisagem
            </span>
          </div>
        </div>

        {/* 12 MONTH GRID CONTAINER */}
        <div className="min-w-[1100px] grid grid-cols-12 divide-x divide-slate-800/80 print:divide-slate-300 print:text-slate-900">
          
          {MONTH_NAMES.map(m => {
            const list = monthlyData[m.key] || [];
            
            return (
              <div key={m.key} className="flex flex-col min-h-[500px] bg-slate-950/40 print:bg-white">
                
                {/* Month Header Pillar */}
                <div className="p-2.5 text-center bg-amber-400 text-slate-950 border-b border-amber-500 font-black text-xs uppercase tracking-wider flex flex-col items-center justify-center shadow-md print:bg-amber-300 print:text-slate-900">
                  <span>{m.short}</span>
                  <span className="text-[10px] font-extrabold opacity-80 mt-0.5">
                    ({list.length})
                  </span>
                </div>

                {/* List of Employee Cards in this Month */}
                <div className="p-1.5 space-y-2 flex-1 overflow-y-auto max-h-[650px] print:max-h-none print:overflow-visible">
                  {list.length === 0 ? (
                    <div className="h-20 flex items-center justify-center text-[10px] text-slate-600 print:text-slate-400 italic">
                      —
                    </div>
                  ) : (
                    list.map((rec, idx) => {
                      const isGozoNow = rec.status === 'em_gozo';
                      const badgeClass = getFarolBadgeClass(rec.cltStatus, isGozoNow);

                      return (
                        <div
                          key={`${rec.id}-${idx}`}
                          onClick={() => setSelectedRecord(rec)}
                          className={`p-2 rounded-xl bg-slate-900/90 border border-slate-800/90 hover:border-amber-400/80 transition-all cursor-pointer group shadow-sm hover:shadow-md hover:scale-[1.02] print:bg-slate-50 print:border-slate-300 print:text-slate-900 ${
                            isGozoNow ? 'ring-1 ring-cyan-400' : ''
                          }`}
                        >
                          {/* Employee Name */}
                          <div className="font-extrabold text-[11px] text-slate-100 group-hover:text-amber-300 leading-tight print:text-slate-900">
                            {formatCompactName(rec.employeeName)}
                          </div>

                          {/* Role / Dept */}
                          <div className="text-[9px] text-slate-400 truncate mt-0.5 font-medium print:text-slate-600">
                            {rec.role || rec.department || 'CLT'}
                          </div>

                          {/* Aquisitive Period Dates */}
                          <div className="mt-1.5 pt-1 border-t border-slate-800/60 print:border-slate-300 flex items-center justify-between text-[9px] font-bold text-slate-300 print:text-slate-800">
                            <span>{formatPeriodoShort(rec.periodoAquisitivoInicio, rec.periodoAquisitivoFim)}</span>
                          </div>

                          {/* Status Badge */}
                          <div className="mt-1 flex items-center justify-between">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-black border uppercase ${badgeClass} print:bg-slate-200 print:text-slate-900 print:border-slate-400 flex items-center gap-1`}>
                              {isGozoNow ? (
                                <>
                                  <Palmtree className="w-2.5 h-2.5 text-cyan-300 shrink-0" />
                                  <span>Em Férias</span>
                                </>
                              ) : rec.cltStatus === 'critico' || rec.cltStatus === 'vencido' ? (
                                <>
                                  <AlertTriangle className="w-2.5 h-2.5 text-rose-300 shrink-0" />
                                  <span>Crítico</span>
                                </>
                              ) : rec.cltStatus === 'atencao' ? (
                                <>
                                  <Clock className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                                  <span>Atenção</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-2.5 h-2.5 text-emerald-300 shrink-0" />
                                  <span>Em Dia</span>
                                </>
                              )}
                            </span>

                            {rec.abonoPecuniario && (
                              <span className="text-[8px] font-bold text-purple-400 bg-purple-950/60 border border-purple-500/30 px-1 rounded print:bg-purple-100 print:text-purple-900">
                                10d
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            );
          })}

        </div>

        {/* Matrix Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 print:bg-slate-100 print:text-slate-800 print:border-slate-900">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-amber-400 print:text-slate-900">GRUPO PREVER — ASSISTÊNCIA FAMILIAR</span>
            <span>•</span>
            <span>Sistema Preditivo de Governança e Compliance CLT</span>
          </div>

          <div className="text-[11px] font-bold">
            Página 1 de 1 — Relatório Demonstrativo A4
          </div>
        </div>

      </div>

      {/* 4. EMPLOYEE DETAIL INSPECTOR MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 print:hidden">
          <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5 shadow-2xl text-slate-100">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-400">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {selectedRecord.employeeName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Matrícula: {selectedRecord.registrationCode} • {selectedRecord.department || 'Geral'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedRecord(null)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Info Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Empresa / CNPJ</span>
                <span className="font-bold text-white block truncate">{selectedRecord.empresa || selectedRecord.cnpj || 'Grupo Prever'}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Cargo / Função</span>
                <span className="font-bold text-white block truncate">{selectedRecord.role || 'N/I'}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Período Aquisitivo</span>
                <span className="font-bold text-cyan-300 block">
                  {formatDateBR(selectedRecord.periodoAquisitivoInicio)} a {formatDateBR(selectedRecord.periodoAquisitivoFim)}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Prazo Limite CLT</span>
                <span className="font-bold text-rose-400 block">
                  {formatDateBR(selectedRecord.prazoLimiteConcessao)}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 col-span-2">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Período de Férias Agendado</span>
                <div className="flex items-center justify-between font-bold text-emerald-400">
                  <span>{formatDateBR(selectedRecord.periodoGozoInicio)} a {formatDateBR(selectedRecord.periodoGozoFim)}</span>
                  <span>({selectedRecord.diasGozo} dias)</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-800">
              <button
                onClick={() => {
                  generateVacationNoticePDF(selectedRecord);
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Gerar Aviso de Férias PDF</span>
              </button>

              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer transition-all"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
