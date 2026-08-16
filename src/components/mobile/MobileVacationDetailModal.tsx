import React, { useState } from 'react';
import { 
  X, Calendar, User, Building2, Clock, ShieldAlert, 
  CheckCircle2, AlertTriangle, FileText, DollarSign,
  Briefcase, Mail, Phone, ExternalLink, Edit3, Trash2,
  Share2, ArrowRight
} from 'lucide-react';
import { VacationRecord, CLTStatus } from '../../types';

interface MobileVacationDetailModalProps {
  vacation: VacationRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (vac: VacationRecord) => void;
  onDelete?: (id: string) => void;
  theme: 'light' | 'dark';
}

export const MobileVacationDetailModal: React.FC<MobileVacationDetailModalProps> = ({
  vacation,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  theme,
}) => {
  if (!isOpen || !vacation) return null;

  const isDark = theme === 'dark';
  const [activeSubTab, setActiveSubTab] = useState<'geral' | 'clt' | 'valores' | 'doc'>('geral');

  // Status Badge formatting
  const getCLTBadge = (status: CLTStatus) => {
    switch (status) {
      case 'vencido':
        return {
          label: 'Vencido (Dobro)',
          color: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
          dot: 'bg-rose-500',
        };
      case 'critico':
        return {
          label: 'Crítico (<30d)',
          color: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
          dot: 'bg-amber-500',
        };
      case 'atencao':
        return {
          label: 'Atenção (<60d)',
          color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
          dot: 'bg-yellow-400',
        };
      case 'em_dia':
      default:
        return {
          label: 'Em Dia (Regular)',
          color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
          dot: 'bg-emerald-400',
        };
    }
  };

  const badge = getCLTBadge(vacation.cltStatus);

  const formatDate = (dateStr?: string) => {
    if (!dateStr || dateStr.includes('...')) return '-';
    if (dateStr.includes('/')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateStr;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      
      {/* Mobile Drawer/Modal Body */}
      <div className={`w-full max-w-lg max-h-[90vh] rounded-t-3xl sm:rounded-3xl border-t sm:border shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 duration-300 ${
        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Top Drag Handle (Mobile feel) */}
        <div className="pt-3 pb-1 flex justify-center sm:hidden">
          <div className="w-12 h-1.5 rounded-full bg-slate-700/60" />
        </div>

        {/* Header Section */}
        <div className={`p-4 sm:p-5 border-b flex items-start justify-between gap-3 ${
          isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'
        }`}>
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-black text-base shrink-0 shadow-md">
              {vacation.employeeName ? vacation.employeeName.charAt(0).toUpperCase() : 'C'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border flex items-center gap-1.5 ${badge.color}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${badge.dot} animate-pulse`} />
                  {badge.label}
                </span>
                <span className={`text-[11px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Matrícula: {vacation.registrationCode || 'N/A'}
                </span>
              </div>
              <h3 className="font-extrabold text-base sm:text-lg text-white truncate mt-1">
                {vacation.employeeName}
              </h3>
              <p className={`text-xs truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {vacation.role || 'Colaborador'} • {vacation.department || 'Geral'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs inside Modal */}
        <div className={`flex border-b px-2 py-1.5 gap-1 text-xs font-bold ${
          isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200 bg-slate-100/70'
        }`}>
          <button
            onClick={() => setActiveSubTab('geral')}
            className={`flex-1 py-2 px-2 rounded-xl text-center transition-all ${
              activeSubTab === 'geral'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-sm'
                : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📋 Geral
          </button>
          <button
            onClick={() => setActiveSubTab('clt')}
            className={`flex-1 py-2 px-2 rounded-xl text-center transition-all ${
              activeSubTab === 'clt'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-sm'
                : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            ⚖️ Prazos CLT
          </button>
          <button
            onClick={() => setActiveSubTab('valores')}
            className={`flex-1 py-2 px-2 rounded-xl text-center transition-all ${
              activeSubTab === 'valores'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-sm'
                : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            💰 Abono/13º
          </button>
          <button
            onClick={() => setActiveSubTab('doc')}
            className={`flex-1 py-2 px-2 rounded-xl text-center transition-all ${
              activeSubTab === 'doc'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-sm'
                : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            📄 Origem
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 max-h-[50vh] text-xs">
          
          {/* TAB 1: DADOS GERAIS */}
          {activeSubTab === 'geral' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">CPF</span>
                  <span className="text-xs font-black text-white">{vacation.cpf || 'Não informado'}</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Data de Admissão</span>
                  <span className="text-xs font-black text-white">{formatDate(vacation.dataAdmissao || vacation.admissionDate)}</span>
                </div>
              </div>

              <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Empresa & Unidade</span>
                </div>
                <p className="text-xs font-bold text-white">
                  {vacation.empresa || 'Grupo Prever'}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span>CNPJ: <strong>{vacation.cnpj || '05.659.102/0001-80'}</strong></span>
                  <span>Unidade: <strong>{vacation.unidade || 'Matriz'}</strong></span>
                </div>
              </div>

              <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Período de Gozo Agendado</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Início:</span>
                    <span className="text-xs font-black text-emerald-400">{formatDate(vacation.periodoGozoInicio || vacation.inicioGozoFeriasReport)}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500" />
                  <div>
                    <span className="text-[10px] text-slate-400 block">Término:</span>
                    <span className="text-xs font-black text-emerald-400">{formatDate(vacation.periodoGozoFim)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">Dias:</span>
                    <span className="text-xs font-black text-white">{vacation.diasGozo || vacation.diasGozoReport || 30} dias</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COMPLIANCE E PRAZOS CLT */}
          {activeSubTab === 'clt' && (
            <div className="space-y-3.5">
              <div className={`p-4 rounded-2xl border ${
                vacation.cltStatus === 'vencido' 
                  ? 'bg-rose-950/40 border-rose-500/50' 
                  : vacation.cltStatus === 'critico'
                    ? 'bg-amber-950/40 border-amber-500/50'
                    : isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
              } space-y-3`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className={`w-5 h-5 ${vacation.cltStatus === 'vencido' ? 'text-rose-400' : 'text-amber-400'}`} />
                    <span className="text-xs font-black text-white uppercase">Prazo Limite CLT (Art. 134/137)</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${badge.color}`}>
                    {vacation.daysToDeadline !== undefined ? `${vacation.daysToDeadline} dias` : '-'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Vencto Férias:</span>
                    <span className="font-bold text-white">{formatDate(vacation.venctoFerias)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Limite Concessivo:</span>
                    <span className="font-bold text-amber-300">{formatDate(vacation.prazoLimiteConcessao || vacation.limiteParaGozoReport)}</span>
                  </div>
                </div>

                {vacation.cltStatus === 'vencido' && (
                  <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-200 text-[11px] leading-tight">
                    ⚠️ <strong>Risco de Pagamento em Dobro:</strong> O período concessivo ultrapassou o limite legal. É obrigatório a regularização imediata com o RH.
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-[10px] font-bold text-slate-400 block">Férias Vencidas</span>
                  <span className="text-xs font-black text-white">{vacation.feriasVencidas ?? 0} período(s)</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-[10px] font-bold text-slate-400 block">Férias Proporcionais</span>
                  <span className="text-xs font-black text-cyan-400">{vacation.feriasProporcionais || '12/12'}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: VALORES, ABONO & 13º */}
          {activeSubTab === 'valores' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-[10px] font-bold text-slate-400 block">Dias de Direito</span>
                  <span className="text-xs font-black text-white">{vacation.diasDireito ?? 30} dias</span>
                </div>
                <div className={`p-3 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <span className="text-[10px] font-bold text-slate-400 block">Dias Restantes</span>
                  <span className="text-xs font-black text-white">{vacation.diasRestantes ?? 30} dias</span>
                </div>
              </div>

              <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Abono Pecuniário (Venda 1/3)</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    vacation.abonoPecuniario || (vacation.diasAbono && vacation.diasAbono > 0)
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    {vacation.abonoPecuniario || (vacation.diasAbono && vacation.diasAbono > 0) ? 'Sim (10 Dias)' : 'Não'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span>Dias de Abono: <strong>{vacation.diasAbonoReport || vacation.diasAbono || 0}</strong></span>
                  <span>Adiantamento 13º: <strong>{vacation.decimoTerceiro || 'Não Solicitado'}</strong></span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ORIGEM DO DOCUMENTO & DRIVE */}
          {activeSubTab === 'doc' && (
            <div className="space-y-3">
              <div className={`p-3.5 rounded-2xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'} space-y-2`}>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Arquivo Fonte do Relatório</span>
                </div>
                <p className="text-xs font-mono text-cyan-300 break-all">
                  {vacation.sourceFileName || 'PROGRAMACAO_DE_FERIAS_SIGMA.PDF'}
                </p>
                <div className="text-[11px] text-slate-400 pt-1">
                  Extração processada via Motor IA Prever em {formatDate(vacation.extractedAt || new Date().toISOString())}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className={`p-4 border-t flex items-center justify-between gap-3 ${
          isDark ? 'border-slate-800 bg-slate-950/80' : 'border-slate-100 bg-slate-50'
        }`}>
          {onDelete && (
            <button
              onClick={() => {
                if (window.confirm(`Deseja excluir o registro de ${vacation.employeeName}?`)) {
                  onDelete(vacation.id);
                  onClose();
                }
              }}
              className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30 text-xs font-bold flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Excluir</span>
            </button>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                isDark ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              Fechar
            </button>

            {onEdit && (
              <button
                onClick={() => {
                  onClose();
                  onEdit(vacation);
                }}
                className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-cyan-600/30"
              >
                <Edit3 className="w-4 h-4" />
                <span>Editar</span>
              </button>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
