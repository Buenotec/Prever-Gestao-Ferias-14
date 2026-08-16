import React, { useState, useMemo, useEffect } from 'react';
import { 
  FileText, ShieldAlert, Calendar, DollarSign, UserCheck, 
  Download, FileSpreadsheet, Sparkles, Filter, CheckCircle2, 
  Search, Building2, ChevronRight, FileCheck, Layers, Printer,
  ArrowUpDown, ChevronUp, ChevronDown, RotateCcw, X
} from 'lucide-react';
import { VacationRecord, Employee } from '../types';
import { MultiSelectFilter, MultiSelectOption } from './MultiSelectFilter';
import { 
  generateManagerialReportPDF, 
  generateCLTRiskReportPDF, 
  generateDepartmentScheduleReportPDF, 
  generateAbonoReportPDF, 
  generateEmployeeStatementPDF 
} from '../utils/pdfGenerator';

interface ReportsViewProps {
  vacations: VacationRecord[];
  employees: Employee[];
  theme?: 'light' | 'dark';
  clearTrigger?: number;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ vacations, employees, theme = 'light', clearTrigger }) => {
  const [selectedEmpresa, setSelectedEmpresa] = useState<string[]>([]);
  const [selectedCnpj, setSelectedCnpj] = useState<string[]>([]);
  const [selectedColaborador, setSelectedColaborador] = useState<string[]>([]);
  const [selectedDept, setSelectedDept] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [selectedCLTStatus, setSelectedCLTStatus] = useState<string[]>([]);
  const [selectedAno, setSelectedAno] = useState<string[]>([String(new Date().getFullYear())]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateStart, setDateStart] = useState<string>('');
  const [dateEnd, setDateEnd] = useState<string>('');
  
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [sortColumn, setSortColumn] = useState<string>('employeeName');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleResetFilters = () => {
    setSelectedEmpresa([]);
    setSelectedCnpj([]);
    setSelectedColaborador([]);
    setSelectedDept([]);
    setSelectedStatus([]);
    setSelectedCLTStatus([]);
    setSelectedAno([String(new Date().getFullYear())]);
    setSearchQuery('');
    setDateStart('');
    setDateEnd('');
    setSelectedEmployeeId('');
  };

  useEffect(() => {
    if (clearTrigger !== undefined && clearTrigger > 0) {
      handleResetFilters();
    }
  }, [clearTrigger]);

  const isDark = theme === 'dark';

  // Active Filter Count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim()) count++;
    if (selectedEmpresa.length > 0) count++;
    if (selectedCnpj.length > 0) count++;
    if (selectedColaborador.length > 0) count++;
    if (selectedDept.length > 0) count++;
    if (selectedStatus.length > 0) count++;
    if (selectedCLTStatus.length > 0) count++;
    if (selectedAno.length > 0) count++;
    if (dateStart) count++;
    if (dateEnd) count++;
    return count;
  }, [searchQuery, selectedEmpresa, selectedCnpj, selectedColaborador, selectedDept, selectedStatus, selectedCLTStatus, selectedAno, dateStart, dateEnd]);

  // Options formatted for MultiSelectFilter
  const anoOptions = useMemo<MultiSelectOption[]>(() => {
    const set = new Set<string>(['2024', '2025', '2026', '2027', '2028']);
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
      const name = v.empresa || 'Empresa';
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
      if (v.cnpj) map.set(v.cnpj, v.empresa || 'Empresa');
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

  const departments = Array.from(new Set(vacations.map(v => v.department))).filter(Boolean);

  const handleSort = (key: string) => {
    if (sortColumn === key) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(key);
      setSortDirection('asc');
    }
  };

  // Filtered dataset for custom reports
  const filteredVacations = useMemo(() => {
    return vacations.filter(v => {
      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = (v.employeeName || '').toLowerCase().includes(q);
        const codeMatch = (v.registrationCode || '').toLowerCase().includes(q);
        const deptMatch = (v.department || '').toLowerCase().includes(q);
        const cnpjMatch = (v.cnpj || '').toLowerCase().includes(q);
        const empresaMatch = (v.empresa || '').toLowerCase().includes(q);
        const cpfMatch = (v.cpf || '').toLowerCase().includes(q);
        if (!nameMatch && !codeMatch && !deptMatch && !cnpjMatch && !empresaMatch && !cpfMatch) {
          return false;
        }
      }

      // Empresa filter
      if (selectedEmpresa.length > 0) {
        const empName = v.empresa || 'Empresa';
        if (!selectedEmpresa.some(e => empName.toLowerCase() === e.toLowerCase())) {
          return false;
        }
      }

      // CNPJ filter
      if (selectedCnpj.length > 0) {
        const vCnpj = v.cnpj || '51.849.201/0001-80';
        if (!selectedCnpj.includes(vCnpj)) {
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
      if (selectedAno.length > 0) {
        const gozoYear = v.periodoGozoInicio ? v.periodoGozoInicio.split('-')[0] : '';
        const aquisYear = v.periodoAquisitivoFim ? v.periodoAquisitivoFim.split('-')[0] : '';
        const limiteYear = v.prazoLimiteConcessao ? v.prazoLimiteConcessao.split('-')[0] : '';
        const reportStartYear = v.inicioGozoFeriasReport ? v.inicioGozoFeriasReport.split('-')[0] : '';
        const matches = selectedAno.includes(gozoYear) || 
                        selectedAno.includes(aquisYear) || 
                        selectedAno.includes(limiteYear) || 
                        selectedAno.includes(reportStartYear);
        if (!matches) return false;
      }

      // Date Start filter
      if (dateStart) {
        const vStart = v.inicioGozoFeriasReport || v.periodoGozoInicio || '';
        if (vStart && vStart < dateStart) {
          return false;
        }
      }

      // Date End filter
      if (dateEnd) {
        const vStart = v.inicioGozoFeriasReport || v.periodoGozoInicio || '';
        if (vStart && vStart > dateEnd) {
          return false;
        }
      }

      // Single employee selector override if selected
      if (selectedEmployeeId && v.id !== selectedEmployeeId && v.employeeName !== selectedEmployeeId) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      let valA: any = '';
      let valB: any = '';

      switch (sortColumn) {
        case 'employeeName':
          valA = a.employeeName || '';
          valB = b.employeeName || '';
          break;
        case 'empresa':
          valA = a.empresa || a.cnpj || '';
          valB = b.empresa || b.cnpj || '';
          break;
        case 'department':
          valA = a.department || '';
          valB = b.department || '';
          break;
        case 'periodoAquisitivo':
          valA = a.periodoAquisitivoInicio || '';
          valB = b.periodoAquisitivoInicio || '';
          break;
        case 'periodoGozo':
          valA = a.periodoGozoInicio || '';
          valB = b.periodoGozoInicio || '';
          break;
        case 'prazoLimite':
          valA = a.prazoLimiteConcessao || '';
          valB = b.prazoLimiteConcessao || '';
          break;
        case 'cltStatus':
          valA = a.cltStatus || '';
          valB = b.cltStatus || '';
          break;
        default:
          valA = a.employeeName || '';
          valB = b.employeeName || '';
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      return sortDirection === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
    });
  }, [vacations, searchQuery, selectedEmpresa, selectedCnpj, selectedColaborador, selectedDept, selectedStatus, selectedCLTStatus, dateStart, dateEnd, selectedEmployeeId, sortColumn, sortDirection]);

  // Export CSV
  function handleExportCSV() {
    const headers = ['Colaborador', 'Matricula', 'CPF', 'CNPJ_Empresa', 'Empresa', 'Departamento', 'Aquisitivo_Inicio', 'Aquisitivo_Fim', 'Ferias_Inicio', 'Ferias_Fim', 'Dias_Ferias', 'Abono_Pecuniario', 'Status_CLT', 'Fruicao'];
    const rows = filteredVacations.map(v => [
      `"${v.employeeName}"`,
      `"${v.registrationCode}"`,
      `"${v.cpf || ''}"`,
      `"${v.cnpj || '51.849.201/0001-80'}"`,
      `"${v.empresa || 'UNIPREV S/A'}"`,
      `"${v.department}"`,
      `"${v.periodoAquisitivoInicio}"`,
      `"${v.periodoAquisitivoFim}"`,
      `"${v.periodoGozoInicio}"`,
      `"${v.periodoGozoFim}"`,
      v.diasGozo,
      v.abonoPecuniario ? 'SIM' : 'NAO',
      `"${v.cltStatus}"`,
      `"${v.status}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Relatorio_Ferias_Prever_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Export JSON
  function handleExportJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredVacations, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `Export_Ferias_Prever_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(dlAnchorElem);
    dlAnchorElem.click();
    dlAnchorElem.remove();
  }

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className={`p-6 rounded-2xl border transition-colors ${
        isDark 
          ? 'bg-slate-900 border-slate-800 text-white' 
          : 'bg-white border-slate-200 text-slate-900 shadow-xs'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className={`p-2 rounded-xl ${isDark ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'bg-blue-50 text-blue-600'}`}>
                <FileText className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold tracking-tight">Central de Relatórios PDF & Exportações (Grupo Prever)</h2>
            </div>
            <p className={`text-xs mt-1 max-w-2xl ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Gere documentos oficiais, relatórios de compliance trabalhista (CLT Art. 135/137), escalas anuais por departamento e extratos em formato PDF prontos para impressão ou arquivo.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border ${
                isDark 
                  ? 'bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border-emerald-800' 
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              <span>Exportar CSV</span>
            </button>

            <button
              onClick={handleExportJSON}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border ${
                isDark 
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              <Layers className="w-4 h-4 text-blue-500" />
              <span>Exportar JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Toolbar for PDF Reports */}
      <div className={`p-5 rounded-2xl border ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-xs'
      } shadow-xl space-y-4`}>
        
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Filtros dos Relatórios PDF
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
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar Filtros</span>
            </button>
          )}
        </div>

        {/* 9-field Filter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          
          {/* Item 1: BUSCAR */}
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
                className={`w-full pl-9 pr-8 py-2 text-xs border rounded-xl outline-none transition-all ${
                  isDark ? 'bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-blue-500 font-medium' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500'
                }`}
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
            selectedValues={selectedAno}
            onChange={setSelectedAno}
            isDark={isDark}
          />

          {/* Row 1 - Item 2: EMPRESA */}
          <MultiSelectFilter
            label="EMPRESA"
            placeholder="Todas as Empresas"
            options={empresaOptions}
            selectedValues={selectedEmpresa}
            onChange={setSelectedEmpresa}
            isDark={isDark}
          />

          {/* Row 1 - Item 3: CNPJ */}
          <MultiSelectFilter
            label="CNPJ"
            placeholder="Todos os 13 CNPJs"
            options={cnpjOptions}
            selectedValues={selectedCnpj}
            onChange={setSelectedCnpj}
            isDark={isDark}
            fontMono={true}
          />

          {/* Row 1 - Item 4: COLABORADOR */}
          <MultiSelectFilter
            label="COLABORADOR"
            placeholder="Todos os Colaboradores"
            options={colaboradorOptions}
            selectedValues={selectedColaborador}
            onChange={setSelectedColaborador}
            isDark={isDark}
          />

          {/* Row 2 - Item 5: DEPARTAMENTO */}
          <MultiSelectFilter
            label="DEPARTAMENTO"
            placeholder="Todos os Departamentos"
            options={departamentoOptions}
            selectedValues={selectedDept}
            onChange={setSelectedDept}
            isDark={isDark}
          />

          {/* Row 2 - Item 6: FRUIÇÃO */}
          <MultiSelectFilter
            label="FRUIÇÃO"
            placeholder="Todos os Status"
            options={statusOptions}
            selectedValues={selectedStatus}
            onChange={setSelectedStatus}
            isDark={isDark}
          />

          {/* Row 2 - Item 7: STATUS CLT */}
          <MultiSelectFilter
            label="STATUS CLT"
            placeholder="Todos os Status"
            options={cltStatusOptions}
            selectedValues={selectedCLTStatus}
            onChange={setSelectedCLTStatus}
            isDark={isDark}
          />

          {/* Row 2 - Item 8: DATA - INÍCIO */}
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

          {/* Row 2 - Item 9: DATA - FIM */}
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
      </div>

      {/* Grid of Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Report 1: Relatório Gerencial Completo */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all hover:shadow-lg ${
          isDark 
            ? 'bg-slate-900 border-slate-800 hover:border-blue-500/50' 
            : 'bg-white border-slate-200 hover:border-blue-300 shadow-xs'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 bg-blue-500/10 text-blue-500 rounded-xl border border-blue-500/20">
                <FileCheck className="w-6 h-6" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-500">
                Geral / RH
              </span>
            </div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              1. Relatório Gerencial Completo
            </h3>
            <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Visão panorâmica consolidada em modo paisagem. Apresenta nome, matrícula, departamento, períodos aquisitivos, férias agendadas e status de concessão CLT de toda a equipe.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">
              {filteredVacations.length} registros selecionados
            </span>
            <button
              onClick={() => generateManagerialReportPDF(filteredVacations, selectedDept ? `Departamento: ${selectedDept}` : 'Todos os setores')}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md shadow-blue-600/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Gerar PDF</span>
            </button>
          </div>
        </div>

        {/* Report 2: Relatório de Riscos & Compliance CLT */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all hover:shadow-lg ${
          isDark 
            ? 'bg-slate-900 border-rose-900/40 hover:border-rose-500/50' 
            : 'bg-rose-50/40 border-rose-200 hover:border-rose-300 shadow-xs'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 bg-rose-500/10 text-rose-500 rounded-xl border border-rose-500/20">
                <ShieldAlert className="w-6 h-6" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600">
                Compliance CLT
              </span>
            </div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              2. Audit de Riscos & Dobro CLT
            </h3>
            <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Identificação imediata de concessões vencidas (Art. 137 da CLT) e prazos em nível crítico (&lt;30 dias). Inclui recomendação legal de notificação e previne passivo trabalhista.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-rose-200/60 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
              {vacations.filter(v => v.cltStatus === 'vencido' || v.cltStatus === 'critico').length} alertas urgentes
            </span>
            <button
              onClick={() => generateCLTRiskReportPDF(vacations)}
              className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md shadow-rose-600/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Gerar PDF Riscos</span>
            </button>
          </div>
        </div>

        {/* Report 3: Escala Anual por Departamento */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all hover:shadow-lg ${
          isDark 
            ? 'bg-slate-900 border-slate-800 hover:border-emerald-500/50' 
            : 'bg-white border-slate-200 hover:border-emerald-300 shadow-xs'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
                <Calendar className="w-6 h-6" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600">
                Escala & Operações
              </span>
            </div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              3. Escala Anual por Departamento
            </h3>
            <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Mapeamento mensal de férias agrupado por setor (Atendimento, Financeiro, Operações, TI, etc.) para garantir a cobertura operacional e evitar sobreposição de férias.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">
              {departments.length} setores mapeados
            </span>
            <button
              onClick={() => generateDepartmentScheduleReportPDF(filteredVacations)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md shadow-emerald-600/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Gerar Escala PDF</span>
            </button>
          </div>
        </div>

        {/* Report 4: Relatório de Abonos Pecuniários */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all hover:shadow-lg ${
          isDark 
            ? 'bg-slate-900 border-slate-800 hover:border-purple-500/50' 
            : 'bg-white border-slate-200 hover:border-purple-300 shadow-xs'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 bg-purple-500/10 text-purple-500 rounded-xl border border-purple-500/20">
                <DollarSign className="w-6 h-6" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600">
                Folha de Pagamento
              </span>
            </div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              4. Relatório de Abonos Pecuniários
            </h3>
            <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Demonstrativo de colaboradores que optaram pela conversão de 1/3 do período de férias em abono pecuniário (venda de 10 dias). Ideal para auditoria do setor Financeiro e DP.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
              {vacations.filter(v => v.abonoPecuniario).length} abonos aprovados
            </span>
            <button
              onClick={() => generateAbonoReportPDF(vacations)}
              className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md shadow-purple-600/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Gerar Abonos PDF</span>
            </button>
          </div>
        </div>

        {/* Report 5: Extrato Individual do Colaborador */}
        <div className={`p-6 rounded-2xl border flex flex-col justify-between transition-all hover:shadow-lg ${
          isDark 
            ? 'bg-slate-900 border-slate-800 hover:border-amber-500/50' 
            : 'bg-white border-slate-200 hover:border-amber-300 shadow-xs'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
                <UserCheck className="w-6 h-6" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600">
                Ficha Individual
              </span>
            </div>
            <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              5. Extrato Individual de Férias
            </h3>
            <p className={`text-xs mt-2 leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Emissão da ficha cadastral completa do funcionário com histórico de férias, saldos acumulados e limite CLT para anexar ao prontuário do colaborador.
            </p>

            <div className="mt-3">
              <select
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                className={`w-full px-3 py-1.5 text-xs rounded-lg border outline-none font-medium ${
                  isDark 
                    ? 'bg-slate-950 border-slate-800 text-slate-200' 
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <option value="">Selecione um Colaborador...</option>
                {vacations.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.employeeName} ({v.registrationCode})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">
              {selectedEmployeeId ? 'Pronto para emitir' : 'Selecione acima'}
            </span>
            <button
              onClick={() => {
                const found = vacations.find(v => v.id === selectedEmployeeId) || filteredVacations[0];
                if (found) {
                  generateEmployeeStatementPDF(found);
                } else {
                  alert("Por favor, selecione um colaborador.");
                }
              }}
              disabled={!selectedEmployeeId && filteredVacations.length === 0}
              className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md shadow-amber-600/20 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Emitir Extrato</span>
            </button>
          </div>
        </div>

      </div>

      {/* Dataset Preview Table */}
      <div className={`p-6 rounded-2xl border transition-colors ${
        isDark 
          ? 'bg-slate-900 border-slate-800 text-white' 
          : 'bg-white border-slate-200 text-slate-900 shadow-xs'
      }`}>
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold">Pré-visualização dos Dados para Relatórios</h3>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Exibindo os {filteredVacations.length} registros que serão incluídos na geração dos documentos.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-mono">{filteredVacations.length} itens</span>
          </div>
        </div>

        <div className="overflow-x-auto overflow-y-auto max-h-[600px] mt-4 border border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className={`sticky top-0 z-10 backdrop-blur-md ${isDark ? 'bg-slate-900/95 text-slate-300' : 'bg-slate-100/95 text-slate-600'}`}>
              <tr className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                isDark ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-200'
              }`}>
                <th 
                  onClick={() => handleSort('employeeName')}
                  className="py-3 px-3 cursor-pointer select-none hover:text-blue-400 transition-colors"
                  title="Clique para ordenar por Colaborador"
                >
                  <div className="flex items-center space-x-1">
                    <span>Colaborador / Matrícula</span>
                    {sortColumn === 'employeeName' ? (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-500" /> : <ChevronDown className="w-3 h-3 text-blue-500" />) : <ArrowUpDown className="w-3 h-3 opacity-40" />}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('empresa')}
                  className="py-3 px-3 cursor-pointer select-none hover:text-blue-400 transition-colors"
                  title="Clique para ordenar por Empresa"
                >
                  <div className="flex items-center space-x-1">
                    <span>CNPJ / Empresa</span>
                    {sortColumn === 'empresa' ? (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-500" /> : <ChevronDown className="w-3 h-3 text-blue-500" />) : <ArrowUpDown className="w-3 h-3 opacity-40" />}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('department')}
                  className="py-3 px-3 cursor-pointer select-none hover:text-blue-400 transition-colors"
                  title="Clique para ordenar por Departamento"
                >
                  <div className="flex items-center space-x-1">
                    <span>Departamento</span>
                    {sortColumn === 'department' ? (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-500" /> : <ChevronDown className="w-3 h-3 text-blue-500" />) : <ArrowUpDown className="w-3 h-3 opacity-40" />}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('periodoAquisitivo')}
                  className="py-3 px-3 cursor-pointer select-none hover:text-blue-400 transition-colors"
                  title="Clique para ordenar por Período Aquisitivo"
                >
                  <div className="flex items-center space-x-1">
                    <span>Período Aquisitivo</span>
                    {sortColumn === 'periodoAquisitivo' ? (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-500" /> : <ChevronDown className="w-3 h-3 text-blue-500" />) : <ArrowUpDown className="w-3 h-3 opacity-40" />}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('periodoGozo')}
                  className="py-3 px-3 cursor-pointer select-none hover:text-blue-400 transition-colors"
                  title="Clique para ordenar por Período de Férias"
                >
                  <div className="flex items-center space-x-1">
                    <span>Período de Férias</span>
                    {sortColumn === 'periodoGozo' ? (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-500" /> : <ChevronDown className="w-3 h-3 text-blue-500" />) : <ArrowUpDown className="w-3 h-3 opacity-40" />}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('prazoLimite')}
                  className="py-3 px-3 cursor-pointer select-none hover:text-blue-400 transition-colors"
                  title="Clique para ordenar por Prazo Limite CLT"
                >
                  <div className="flex items-center space-x-1">
                    <span>Prazo Limite CLT</span>
                    {sortColumn === 'prazoLimite' ? (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-500" /> : <ChevronDown className="w-3 h-3 text-blue-500" />) : <ArrowUpDown className="w-3 h-3 opacity-40" />}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('cltStatus')}
                  className="py-3 px-3 cursor-pointer select-none hover:text-blue-400 transition-colors"
                  title="Clique para ordenar por Status CLT"
                >
                  <div className="flex items-center space-x-1">
                    <span>Status CLT</span>
                    {sortColumn === 'cltStatus' ? (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-500" /> : <ChevronDown className="w-3 h-3 text-blue-500" />) : <ArrowUpDown className="w-3 h-3 opacity-40" />}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-slate-800/80 text-slate-300' : 'divide-slate-100 text-slate-700'}`}>
              {filteredVacations.map((v) => (
                <tr key={v.id} className={isDark ? 'hover:bg-slate-800/40 transition-colors' : 'hover:bg-slate-50/80 transition-colors'}>
                  <td className="py-3 px-3 font-semibold">
                    <div>{v.employeeName}</div>
                    <div className="text-[10px] text-slate-400 font-normal">
                      Matrícula: {v.registrationCode || '—'}{v.cpf ? ` • CPF: ${v.cpf}` : ''}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[11px]">
                    <div className="font-semibold text-slate-200">{v.empresa || ''}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{v.cnpj || ''}</div>
                  </td>
                  <td className="py-3 px-3">{v.department || ''}</td>
                  <td className="py-3 px-3 font-mono text-[11px]">{v.periodoAquisitivoInicio} a {v.periodoAquisitivoFim}</td>
                  <td className="py-3 px-3 font-semibold text-blue-500">{v.periodoGozoInicio} a {v.periodoGozoFim} ({v.diasGozo}d)</td>
                  <td className="py-3 px-3 font-mono text-amber-500">{v.prazoLimiteConcessao}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      v.cltStatus === 'vencido' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400' :
                      v.cltStatus === 'critico' ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400' :
                      v.cltStatus === 'atencao' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400' :
                      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                    }`}>
                      {v.cltStatus.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
