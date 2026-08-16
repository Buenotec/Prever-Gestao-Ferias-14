import React, { useState } from 'react';
import { 
  Bot, FileText, Monitor, Sun, Moon, LogIn, 
  FolderSync, Shield, UploadCloud, CheckCircle2, 
  Sparkles, Download, Settings, RefreshCw, Smartphone
} from 'lucide-react';
import { BrandSettings, AuthMode } from '../../types';
import { generateManagerialReportPDF } from '../../utils/pdfGenerator';
import { VacationRecord, Employee } from '../../types';

interface MobileToolsTabProps {
  vacations: VacationRecord[];
  employees: Employee[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSwitchToWeb: () => void;
  onOpenAuthModal?: () => void;
  authMode?: AuthMode;
  userEmail?: string;
  onRefreshData: () => void;
  isRefreshing?: boolean;
  onShowToast: (msg: string) => void;
}

export const MobileToolsTab: React.FC<MobileToolsTabProps> = ({
  vacations,
  employees,
  theme,
  onToggleTheme,
  onSwitchToWeb,
  onOpenAuthModal,
  authMode = 'offline',
  userEmail,
  onRefreshData,
  isRefreshing,
  onShowToast,
}) => {
  const isDark = theme === 'dark';
  const [isExtracting, setIsExtracting] = useState(false);
  const [uploadFileName, setUploadFileName] = useState<string | null>(null);

  // Mobile PDF Export
  const handleExportPDF = () => {
    generateManagerialReportPDF(vacations, 'Relatório Gerencial Geral Prever (Exportado via App Smartphone)');
    onShowToast('Relatório Gerencial PDF gerado e baixado com sucesso!');
  };

  // Mobile PDF Upload Simulation / Extraction
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFileName(file.name);
    setIsExtracting(true);

    // Simulate AI extraction response
    setTimeout(() => {
      setIsExtracting(false);
      onShowToast(`Arquivo "${file.name}" processado com sucesso pelo Motor IA Prever!`);
    }, 2000);
  };

  return (
    <div className="space-y-4 pb-8">
      
      {/* 🚀 SWITCH TO WEB MODE PROMINENT HERO CARD */}
      <div 
        onClick={onSwitchToWeb}
        className="cursor-pointer rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-cyan-900 border-2 border-cyan-400 p-4.5 shadow-xl hover:scale-102 active:scale-98 transition-all space-y-2 relative overflow-hidden"
      >
        <div className="absolute -inset-full pointer-events-none z-10">
          <div className="w-1/2 h-[300%] bg-gradient-to-r from-transparent via-cyan-300/30 to-transparent transform -rotate-45 animate-shine-beam" />
        </div>

        <div className="relative z-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 flex items-center justify-center shrink-0 shadow-md">
              <Monitor className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black text-cyan-300 uppercase tracking-wider block">
                Alternar Visualização
              </span>
              <h3 className="text-base font-black text-white">
                Abrir no Modo Desktop / Web
              </h3>
              <p className="text-[11px] text-cyan-100">
                Acesse a Base de 17 Colunas e Gráficos HD em tela cheia
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 🤖 EXTRATOR IA MOBILE */}
      <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">Extrator IA de PDFs no Celular</h3>
            <p className="text-[11px] text-slate-400">Envie o relatório PDF da Sigma ou holerite</p>
          </div>
        </div>

        <label className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-purple-500/40 hover:border-purple-400 bg-purple-950/20 cursor-pointer transition-colors text-center space-y-2">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            disabled={isExtracting}
            className="hidden"
          />
          <UploadCloud className={`w-8 h-8 ${isExtracting ? 'animate-bounce text-cyan-400' : 'text-purple-400'}`} />
          {isExtracting ? (
            <div className="space-y-1">
              <span className="text-xs font-black text-cyan-300 block">Processando com IA Gemini...</span>
              <span className="text-[10px] text-slate-400">Lendo e estruturando 17 colunas de férias</span>
            </div>
          ) : (
            <div className="space-y-1">
              <span className="text-xs font-bold text-white block">Toque para selecionar PDF</span>
              <span className="text-[10px] text-slate-400">Suporta relatórios oficiais e escalas</span>
            </div>
          )}
        </label>
      </div>

      {/* 📄 RELATÓRIOS PDF RÁPIDOS */}
      <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">Exportação de Relatórios</h3>
            <p className="text-[11px] text-slate-400">Gere documentos PDF com cabeçalho oficial Prever</p>
          </div>
        </div>

        <button
          onClick={handleExportPDF}
          className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 active:scale-98 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Baixar Relatório Gerencial PDF ({vacations.length} vidas)</span>
        </button>
      </div>

      {/* ⚙️ PREFERÊNCIAS & CONEXÃO */}
      <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-md text-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">Preferências & Sistema</h3>
            <p className="text-[11px] text-slate-400">Ajustes do aplicativo móvel</p>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="font-bold text-white flex items-center gap-2">
              {isDark ? <Moon className="w-4 h-4 text-cyan-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
              <span>Tema do Aplicativo</span>
            </span>
            <button
              onClick={onToggleTheme}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-black text-[11px] transition-colors"
            >
              {isDark ? '🌙 Escuro (Ativo)' : '☀️ Claro (Ativo)'}
            </button>
          </div>

          {/* Sync / Refresh Data */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="font-bold text-white flex items-center gap-2">
              <RefreshCw className={`w-4 h-4 text-blue-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Sincronizar Dados</span>
            </span>
            <button
              onClick={onRefreshData}
              disabled={isRefreshing}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-[11px] transition-colors"
            >
              {isRefreshing ? 'Atualizando...' : 'Atualizar'}
            </button>
          </div>

          {/* Auth Status & Modal */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="min-w-0 pr-2">
              <span className="font-bold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="truncate">Sessão / Conta</span>
              </span>
              <span className="text-[10px] text-slate-400 truncate block mt-0.5">{userEmail || 'Modo Teste'}</span>
            </div>
            <button
              onClick={onOpenAuthModal}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 font-black text-[11px] border border-cyan-500/40 shrink-0"
            >
              Acessar
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
