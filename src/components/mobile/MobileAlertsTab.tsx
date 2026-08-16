import React, { useState } from 'react';
import { 
  ShieldAlert, AlertTriangle, Clock, CheckCircle2, 
  Send, Mail, Bell, ShieldCheck, Flame, ArrowRight,
  User, Check, Calculator, Sparkles
} from 'lucide-react';
import { VacationRecord, NotificationAlert } from '../../types';

interface MobileAlertsTabProps {
  vacations: VacationRecord[];
  alerts: NotificationAlert[];
  onSelectVacation: (vacation: VacationRecord) => void;
  onSendNotification: (vacationId: string, employeeName: string) => void;
  onMarkAlertRead?: (id: string) => void;
  theme: 'light' | 'dark';
}

export const MobileAlertsTab: React.FC<MobileAlertsTabProps> = ({
  vacations,
  alerts,
  onSelectVacation,
  onSendNotification,
  onMarkAlertRead,
  theme,
}) => {
  const isDark = theme === 'dark';
  const [selectedSubTab, setSelectedSubTab] = useState<'clt' | 'calculadora'>('clt');

  // Calculator State
  const [admissionDate, setAdmissionDate] = useState<string>('2023-01-15');
  const [lastVacationEnd, setLastVacationEnd] = useState<string>('2024-01-14');

  // Calculate critical items
  const expiredList = vacations.filter(v => v.cltStatus === 'vencido');
  const criticalList = vacations.filter(v => v.cltStatus === 'critico');
  const attentionList = vacations.filter(v => v.cltStatus === 'atencao');

  const formatDate = (dateStr?: string) => {
    if (!dateStr || dateStr.includes('...')) return '-';
    if (dateStr.includes('/')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateStr;
  };

  // CLT Calculator Logic
  const calcConcessiveLimit = () => {
    if (!lastVacationEnd) return null;
    const d = new Date(lastVacationEnd);
    if (isNaN(d.getTime())) return null;
    d.setFullYear(d.getFullYear() + 1); // +12 months limit
    return d.toLocaleDateString('pt-BR');
  };

  return (
    <div className="space-y-4 pb-6">
      
      {/* Top Selector (Alertas CLT vs Calculadora CLT) */}
      <div className="flex p-1 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs font-black">
        <button
          onClick={() => setSelectedSubTab('clt')}
          className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            selectedSubTab === 'clt'
              ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Alertas de Passivo CLT ({expiredList.length + criticalList.length})</span>
        </button>

        <button
          onClick={() => setSelectedSubTab('calculadora')}
          className={`flex-1 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            selectedSubTab === 'calculadora'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Calculadora CLT</span>
        </button>
      </div>

      {selectedSubTab === 'clt' ? (
        <div className="space-y-4">
          
          {/* CLT Summary Card */}
          <div className="p-4 rounded-3xl bg-gradient-to-br from-rose-950/70 via-slate-900 to-slate-900 border-2 border-rose-500/50 shadow-lg space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 shrink-0">
                  <Flame className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Governança Art. 137 CLT</h3>
                  <p className="text-[11px] text-slate-300">Proteção preventiva contra pagamento em dobro</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="p-2.5 rounded-2xl bg-rose-950/60 border border-rose-500/30">
                <span className="text-lg font-black text-rose-400 block">{expiredList.length}</span>
                <span className="text-[9px] font-extrabold text-rose-200 uppercase">Vencidas (Dobro)</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-amber-950/60 border border-amber-500/30">
                <span className="text-lg font-black text-amber-400 block">{criticalList.length}</span>
                <span className="text-[9px] font-extrabold text-amber-200 uppercase">&lt;30 Dias Limite</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-yellow-950/60 border border-yellow-500/30">
                <span className="text-lg font-black text-yellow-300 block">{attentionList.length}</span>
                <span className="text-[9px] font-extrabold text-yellow-200 uppercase">&lt;60 Dias Limite</span>
              </div>
            </div>
          </div>

          {/* SECTION 1: VENCIDAS (DOBRO) */}
          {expiredList.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 px-1 text-rose-400 font-extrabold text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4" />
                <span>Vencidas — Risco de Dobro ({expiredList.length})</span>
              </div>

              <div className="space-y-2.5">
                {expiredList.map((vac) => (
                  <div
                    key={vac.id}
                    className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/60 shadow-md space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="text-xs font-black text-white truncate">{vac.employeeName}</h4>
                        <p className="text-[10px] text-rose-200 truncate">
                          Matrícula: {vac.registrationCode} • {vac.department || 'Geral'}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black uppercase shrink-0">
                        Pagar Dobro
                      </span>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-950/80 border border-rose-500/30 flex items-center justify-between text-[11px]">
                      <span className="text-slate-300">
                        Limite Concessivo: <strong className="text-rose-400">{formatDate(vac.prazoLimiteConcessao || vac.limiteParaGozoReport)}</strong>
                      </span>
                      <span className="text-rose-300 font-black">Vencido</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        onClick={() => onSelectVacation(vac)}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 text-xs font-bold"
                      >
                        Ver Detalhes
                      </button>

                      <button
                        onClick={() => onSendNotification(vac.id, vac.employeeName)}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md shadow-rose-600/30 active:scale-95"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Notificar Gestor</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 2: PRAZO CRÍTICO (<30 DIAS) */}
          {criticalList.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 px-1 text-amber-400 font-extrabold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>Prazo Crítico &lt;30 Dias ({criticalList.length})</span>
              </div>

              <div className="space-y-2.5">
                {criticalList.map((vac) => (
                  <div
                    key={vac.id}
                    className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/50 shadow-md space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="text-xs font-black text-white truncate">{vac.employeeName}</h4>
                        <p className="text-[10px] text-amber-200 truncate">
                          Matrícula: {vac.registrationCode} • {vac.department || 'Geral'}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black uppercase shrink-0">
                        Urgente
                      </span>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-950/80 border border-amber-500/30 flex items-center justify-between text-[11px]">
                      <span className="text-slate-300">
                        Limite Concessivo: <strong className="text-amber-400">{formatDate(vac.prazoLimiteConcessao || vac.limiteParaGozoReport)}</strong>
                      </span>
                      <span className="text-amber-300 font-black">
                        {vac.daysToDeadline ? `${vac.daysToDeadline}d restantes` : '<30 dias'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        onClick={() => onSelectVacation(vac)}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 text-xs font-bold"
                      >
                        Ver Detalhes
                      </button>

                      <button
                        onClick={() => onSendNotification(vac.id, vac.employeeName)}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-md active:scale-95"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Notificar Gestor</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* When everything is regular */}
          {expiredList.length === 0 && criticalList.length === 0 && (
            <div className="p-8 rounded-3xl bg-emerald-950/30 border border-emerald-500/40 text-center space-y-2">
              <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto mb-1" />
              <h4 className="text-sm font-black text-white">Nenhum Risco Crítico Imediato</h4>
              <p className="text-xs text-slate-300">Todos os colaboradores estão com concessões agendadas dentro do prazo regular da CLT.</p>
            </div>
          )}

        </div>
      ) : (
        /* TAB 2: CALCULADORA CLT MOBILE */
        <div className="p-4 rounded-3xl bg-slate-900/95 border-2 border-cyan-500/40 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Calculadora de Prazos CLT</h3>
              <p className="text-[11px] text-slate-400">Simule o limite concessivo máximo do Art. 134</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300">Fim do Período Aquisitivo:</label>
              <input
                type="date"
                value={lastVacationEnd}
                onChange={(e) => setLastVacationEnd(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-xs outline-none focus:border-cyan-500"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-cyan-950/50 border border-cyan-500/40 space-y-2">
              <span className="text-[10px] font-black text-cyan-300 uppercase tracking-wider block">
                Resultado do Prazo Limite Concessivo:
              </span>
              <div className="flex items-center justify-between">
                <span className="text-base font-black text-white">{calcConcessiveLimit() || '-'}</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                  +12 Meses CLT
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                As férias devem ser gozadas antes desta data para evitar pagamento com acréscimo de 100% (em dobro).
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
