import React from 'react';
import { 
  Monitor, Smartphone, ArrowRight, Sparkles, Shield, 
  Layers, BarChart3, CalendarRange, FileSpreadsheet,
  Zap, Clock, CheckCircle2, Touchpad, FileText, Bot
} from 'lucide-react';
import { PlatformMode } from '../types';

interface PlatformChoiceCardsProps {
  onSelectPlatform: (mode: 'web' | 'mobile') => void;
  totalColaboradores: number;
  aderenciaCLT: string;
  totalAlertas: number;
}

export const PlatformChoiceCards: React.FC<PlatformChoiceCardsProps> = ({
  onSelectPlatform,
  totalColaboradores,
  aderenciaCLT,
  totalAlertas,
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pt-2 pb-4">
      
      {/* Selector Section Title Badge */}
      <div className="flex flex-col items-center space-y-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-cyan-950/90 via-blue-950/90 to-indigo-950/90 border border-cyan-400/50 text-cyan-300 text-xs font-black tracking-widest uppercase shadow-[0_0_20px_rgba(6,182,212,0.35)] backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-cyan-300 animate-spin-slow" />
          <span>Selecione o Modo de Experiência</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-lg text-center">
          Escolha como deseja navegar no <strong className="text-white">Portal Prever de Férias</strong>. Alterne entre os modos a qualquer momento.
        </p>
      </div>

      {/* 🚀 DUAL VERTICAL STACK CARDS: SISTEMA WEB (TOP) & SISTEMA MOBILE (BELOW) */}
      <div className="grid grid-cols-1 gap-5 text-left">
        
        {/* 💻 CARD 1 (TOP): SISTEMA WEB — PORTAL EXECUTIVO COMPLETO */}
        <div
          id="choice-sistema-web"
          onClick={() => onSelectPlatform('web')}
          className="group relative cursor-pointer rounded-3xl bg-gradient-to-br from-slate-900/95 via-slate-900/90 to-indigo-950/80 border-2 border-cyan-500/50 hover:border-cyan-300 p-5 sm:p-7 shadow-[0_0_35px_rgba(6,182,212,0.3)] hover:shadow-[0_0_60px_rgba(6,182,212,0.7)] backdrop-blur-2xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.99] overflow-hidden"
        >
          {/* Continuous Light Beam Sweep over Card */}
          <div className="absolute -inset-full pointer-events-none z-10">
            <div className="w-1/2 h-[300%] bg-gradient-to-r from-transparent via-cyan-300/25 to-transparent transform -rotate-45 animate-shine-beam" />
          </div>

          {/* Ambient Glow in corner */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl group-hover:bg-cyan-400/30 transition-all" />

          <div className="relative z-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            
            {/* Left: Icon + Title + Description */}
            <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border-2 border-cyan-400/60 text-cyan-300 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/20 group-hover:scale-110 group-hover:rotate-3 transition-transform">
                <Monitor className="w-8 h-8 sm:w-9 sm:h-9 text-cyan-300" />
              </div>

              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-black uppercase tracking-wider">
                    Desktop / Computador
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-bold">
                    Recomendado para Gestores
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-cyan-200 transition-colors flex items-center gap-2">
                  <span>SISTEMA WEB</span>
                  <span className="text-sm font-semibold text-slate-400">— Portal Executivo</span>
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                  Ambiente analítico completo para computadores e monitores: <strong>Base Detalhada com 17 colunas oficiais</strong>, Matriz Farol A4, Gráficos HD, Extrator IA de PDFs e Painéis Executivos.
                </p>

                {/* Feature Chips */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-cyan-300 bg-cyan-950/60 px-2.5 py-1 rounded-lg border border-cyan-800/60">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-400" />
                    <span>17 Colunas Oficiais</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-blue-300 bg-blue-950/60 px-2.5 py-1 rounded-lg border border-blue-800/60">
                    <CalendarRange className="w-3.5 h-3.5 text-blue-400" />
                    <span>Farol Férias A4</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-purple-300 bg-purple-950/60 px-2.5 py-1 rounded-lg border border-purple-800/60">
                    <Bot className="w-3.5 h-3.5 text-purple-400" />
                    <span>Extrator IA Gemini</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Enter Button Action */}
            <div className="w-full sm:w-auto flex sm:flex-col items-center justify-between sm:justify-center gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
              <div className="hidden sm:flex flex-col items-center text-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Acesso</span>
                <span className="text-xs font-black text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Pronto
                </span>
              </div>

              <button
                type="button"
                className="w-full sm:w-auto px-5 sm:px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white font-black text-xs sm:text-sm shadow-lg shadow-cyan-500/40 group-hover:shadow-cyan-500/80 flex items-center justify-center gap-2 group-hover:translate-x-1 transition-all"
              >
                <span>Acessar Web</span>
                <ArrowRight className="w-4 h-4 text-cyan-200 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

          </div>
        </div>

        {/* 📱 CARD 2 (EMBAIXO): SISTEMA MOBILE — 100% OTIMIZADO PARA SMARTPHONE */}
        <div
          id="choice-sistema-mobile"
          onClick={() => onSelectPlatform('mobile')}
          className="group relative cursor-pointer rounded-3xl bg-gradient-to-br from-slate-900/95 via-emerald-950/40 to-slate-900/95 border-2 border-emerald-500/60 hover:border-emerald-300 p-5 sm:p-7 shadow-[0_0_35px_rgba(16,185,129,0.25)] hover:shadow-[0_0_60px_rgba(16,185,129,0.65)] backdrop-blur-2xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.99] overflow-hidden"
        >
          {/* Continuous Light Beam Sweep over Card */}
          <div className="absolute -inset-full pointer-events-none z-10">
            <div className="w-1/2 h-[300%] bg-gradient-to-r from-transparent via-emerald-300/25 to-transparent transform -rotate-45 animate-shine-beam" />
          </div>

          {/* Ambient Glow in corner */}
          <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl group-hover:bg-emerald-400/30 transition-all" />

          <div className="relative z-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            
            {/* Left: Icon + Title + Description */}
            <div className="flex items-start gap-4 sm:gap-5 flex-1 min-w-0">
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-600/30 border-2 border-emerald-400/60 text-emerald-300 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20 group-hover:scale-110 group-hover:-rotate-3 transition-transform">
                <Smartphone className="w-8 h-8 sm:w-9 sm:h-9 text-emerald-300" />
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 text-[9px] font-black text-slate-950 items-center justify-center shadow-md">
                    ★
                  </span>
                </span>
              </div>

              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-400 animate-pulse" />
                    Novo • 100% Smartphone
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-bold">
                    Touch-First & Rápido
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-emerald-200 transition-colors flex items-center gap-2">
                  <span>SISTEMA MOBILE</span>
                  <span className="text-sm font-semibold text-emerald-400/80">— App Smartphone</span>
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                  Experiência fluida desenhada para celulares e telas touch: <strong>Farol na palma da mão</strong>, contagem regressiva de prazos CLT, busca instantânea de colaboradores, alertas rápidos e exportação ágil.
                </p>

                {/* Feature Chips */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-800/60">
                    <Touchpad className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Navegação Touch & Bottom Bar</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-300 bg-amber-950/60 px-2.5 py-1 rounded-lg border border-amber-800/60">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Farol & Prazos Rápidos</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-teal-300 bg-teal-950/60 px-2.5 py-1 rounded-lg border border-teal-800/60">
                    <Zap className="w-3.5 h-3.5 text-teal-400" />
                    <span>Ações de 1 Toque</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Enter Button Action */}
            <div className="w-full sm:w-auto flex sm:flex-col items-center justify-between sm:justify-center gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
              <div className="hidden sm:flex flex-col items-center text-center">
                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider">Otimizado</span>
                <span className="text-xs font-black text-white flex items-center gap-1">
                  iOS & Android
                </span>
              </div>

              <button
                type="button"
                className="w-full sm:w-auto px-5 sm:px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 text-white font-black text-xs sm:text-sm shadow-lg shadow-emerald-500/40 group-hover:shadow-emerald-500/80 flex items-center justify-center gap-2 group-hover:translate-x-1 transition-all"
              >
                <span>Acessar Mobile</span>
                <ArrowRight className="w-4 h-4 text-emerald-200 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

          </div>
        </div>

      </div>

      {/* Floating Mode Switch Note */}
      <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium pt-1">
        <Shield className="w-3.5 h-3.5 text-cyan-400" />
        <span>Todos os dados de colaboradores, férias e alertas são compartilhados em tempo real entre Web e Mobile.</span>
      </div>

    </div>
  );
};
