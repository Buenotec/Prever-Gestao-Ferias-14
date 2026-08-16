import React, { useState } from 'react';
import { Download, Plus, Sparkles, RefreshCw, Bell, Sun, Moon, FileText, Settings, LogIn, FilterX, AlertTriangle, Trash2, Smartphone } from 'lucide-react';
import { BrandSettings, AppTab } from '../types';

interface HeaderProps {
  onOpenExtractor: () => void;
  onOpenNotifications: () => void;
  onOpenNewVacation: () => void;
  unreadAlertsCount: number;
  onRefreshData: () => void;
  isRefreshing?: boolean;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  onExportPDF: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  brandSettings?: BrandSettings;
  onOpenAuthModal?: () => void;
  onClearAllFilters?: () => void;
  onSwitchToMobile?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenExtractor,
  onOpenNotifications,
  onOpenNewVacation,
  unreadAlertsCount,
  onRefreshData,
  isRefreshing,
  activeTab,
  setActiveTab,
  onExportPDF,
  theme,
  onToggleTheme,
  brandSettings,
  onOpenAuthModal,
  onClearAllFilters,
  onSwitchToMobile,
}) => {
  const isDark = theme === 'dark';
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  return (
    <header className={`min-h-[5rem] py-3.5 border-b px-8 flex items-center justify-between shrink-0 sticky top-0 z-30 transition-colors ${
      isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      <div className="flex items-center gap-4 min-w-0 pr-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
            {activeTab === 'home' && 'Página Inicial — Portal de Inteligência Grupo Prever'}
            {activeTab === 'kpis_executivos' && 'KPIs Executivos — Inteligência de Dados'}
            {activeTab === 'farol_ferias' && 'Farol Férias — Demonstrativo Anual de Férias A4'}
            {activeTab === 'dashboard' && 'Gestão de Férias & Compliance'}
            {activeTab === 'detailed_base' && 'Base Detalhada — Espelho do Relatório Oficial'}
            {activeTab === 'reports' && 'Relatórios PDF & Emissão de Extratos'}
            {activeTab === 'settings' && 'Configurações e Gestão da Base de Dados'}
          </h1>
          <p className={`text-xs font-medium mt-0.5 truncate max-w-3xl ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {activeTab === 'home' && 'Visão executiva e científica de ciência de dados para governança de férias, análise preditiva e compliance CLT'}
            {activeTab === 'kpis_executivos' && 'Monitoramento preditivo de adesão CLT, riscos trabalhistas, escala operacional e módulos de governança'}
            {activeTab === 'farol_ferias' && 'Matriz anual de escala por mês (JAN-DEZ) formatada para impressão A4 e relatórios em PDF de alta qualidade'}
            {activeTab === 'dashboard' && 'Gestão Inteligente de Férias — Processamento e controle automático de períodos de férias e compliance CLT'}
            {activeTab === 'detailed_base' && 'Visão tabular completa com todas as 17 colunas oficiais e dados 100% reais de todas as empresas'}
            {activeTab === 'reports' && 'Documentos formais, auditorias de riscos CLT e escalas por departamento'}
            {activeTab === 'settings' && 'Edições, criação e exclusão de registros, atualizaciones de PDFs e link do Google Sheets'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Limpar Todos os Filtros (Trash Icon) - Placed right next to the Sun/Moon icon */}
        <button
          onClick={() => setIsConfirmClearOpen(true)}
          title="Limpar todos os filtros de todas as páginas"
          className={`p-2.5 rounded-xl border transition-all ${
            isDark 
              ? 'bg-slate-800 text-rose-400 border-slate-700 hover:bg-rose-950/40 hover:border-rose-500/50 hover:text-rose-300' 
              : 'bg-slate-100 text-rose-600 border-slate-200 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700'
          }`}
        >
          <Trash2 className="w-4 h-4" />
        </button>

        {/* Theme Toggle Button (Sun / Moon) */}
        <button
          onClick={onToggleTheme}
          title={isDark ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
          className={`p-2.5 rounded-xl border transition-all ${
            isDark 
              ? 'bg-slate-800 text-amber-300 border-slate-700 hover:bg-slate-700' 
              : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
          }`}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>

        {/* Settings Icon Button */}
        <button
          onClick={() => setActiveTab('settings')}
          title="Configurações & Ajustes"
          className={`p-2.5 rounded-xl border transition-all ${
            activeTab === 'settings'
              ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/30 ring-2 ring-blue-500/50'
              : isDark 
                ? 'bg-slate-800 text-blue-400 border-slate-700 hover:bg-slate-700 hover:text-blue-300' 
                : 'bg-slate-100 text-blue-600 border-slate-200 hover:bg-slate-200 hover:text-blue-700'
          }`}
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Refresh button */}
        <button
          onClick={onRefreshData}
          disabled={isRefreshing}
          title="Atualizar Dados"
          className={`p-2.5 rounded-xl border transition-colors ${
            isDark 
              ? 'text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-slate-200'
          }`}
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-500' : ''}`} />
        </button>

        {/* Notifications Bell */}
        <button
          onClick={onOpenNotifications}
          className={`relative p-2.5 rounded-xl border transition-colors ${
            isDark 
              ? 'text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-slate-200'
          }`}
          title="Central de Alertas CLT"
        >
          <Bell className="w-4 h-4 text-amber-400" />
          {unreadAlertsCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
              {unreadAlertsCount}
            </span>
          )}
        </button>

        {/* Export PDF Button */}
        <button
          onClick={() => setActiveTab('reports')}
          className={`border px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-semibold transition-colors shadow-2xs ${
            isDark 
              ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' 
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4 text-emerald-500" />
          <span className="hidden sm:inline">Relatórios PDF</span>
        </button>

        {/* 📱 Modo Mobile Button */}
        {onSwitchToMobile && (
          <button
            onClick={onSwitchToMobile}
            className="bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 hover:text-emerald-200 border border-emerald-500/50 hover:border-emerald-400 px-3 py-2 rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-1.5 cursor-pointer group"
            title="Alternar para o Sistema 100% Mobile / Smartphone"
          >
            <Smartphone className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform animate-pulse" />
            <span className="hidden md:inline">Modo Mobile</span>
          </button>
        )}

        {/* Acessar / Logar button with Green Alert Dot */}
        <button
          onClick={onOpenAuthModal}
          className="bg-slate-900 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 border border-cyan-500/50 hover:border-cyan-400 px-3.5 py-2 rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-2 cursor-pointer group relative"
          title="Abrir Central de Conexão e Autenticação"
        >
          <LogIn className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          <span className="hidden sm:inline">Acessar / Logar</span>
          <span className="relative flex h-2.5 w-2.5 ml-0.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.9)]"></span>
          </span>
        </button>

        {/* New Vacation primary button */}
        <button
          onClick={onOpenNewVacation}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Férias</span>
        </button>
      </div>

      {/* Confirmation Modal for Clearing All Filters */}
      {isConfirmClearOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 text-left">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-rose-500/20 border border-rose-500/30 rounded-xl text-rose-400 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">
                  Limpar Todos os Filtros
                </h3>
                <p className="text-xs text-slate-200 leading-relaxed font-bold">
                  Tem certeza que deseja limpar todos os filtros
                </p>
                <p className="text-[11px] text-slate-400 leading-normal pt-1">
                  Esta ação redefinirá todas as buscas, seleções de empresas, departamentos, status e registros flegados em todas as páginas do sistema.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsConfirmClearOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsConfirmClearOpen(false);
                  if (onClearAllFilters) {
                    onClearAllFilters();
                  }
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold rounded-xl transition-all shadow-lg shadow-rose-600/30 active:scale-95"
              >
                Sim, Limpar Tudo
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
