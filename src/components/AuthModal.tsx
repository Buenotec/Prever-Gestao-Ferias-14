import React, { useState } from 'react';
import { 
  X, LogIn, Shield, Mail, Phone, UserCheck, UserPlus, 
  CheckCircle2, ArrowRight, ShieldCheck, Sparkles, KeyRound, Smartphone
} from 'lucide-react';

export type AuthMode = 'offline' | 'anonymous' | 'google' | 'microsoft' | 'email' | 'phone';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMode: AuthMode;
  userEmail?: string;
  onSelectAuthMode: (mode: AuthMode, email?: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentMode,
  userEmail,
  onSelectAuthMode,
}) => {
  const [activeForm, setActiveForm] = useState<'options' | 'email_login' | 'register' | 'phone_login'>('options');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleGoogleAuth = () => {
    onSelectAuthMode('google', 'usuario.google@familiaprever.com.br');
    showToast('Conectado com sucesso via Google Workspace!');
    setTimeout(onClose, 600);
  };

  const handleMicrosoftAuth = () => {
    onSelectAuthMode('microsoft', 'usuario.outlook@familiaprever.com.br');
    showToast('Conectado com sucesso via Microsoft Outlook!');
    setTimeout(onClose, 600);
  };

  const handleAnonymousAuth = () => {
    onSelectAuthMode('anonymous');
    showToast('Sessão iniciada como Visitante Anônimo.');
    setTimeout(onClose, 600);
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    onSelectAuthMode('email', emailInput);
    showToast(`Bem-vindo! Login realizado para ${emailInput}`);
    setTimeout(onClose, 600);
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput) return;
    onSelectAuthMode('phone', `SMS (+55 ${phoneInput})`);
    showToast('Código de verificação enviado por SMS!');
    setTimeout(onClose, 600);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    onSelectAuthMode('email', emailInput);
    showToast('Novo usuário cadastrado com sucesso!');
    setTimeout(onClose, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      
      {/* Toast alert */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-950 border border-emerald-500/50 text-emerald-300 text-xs font-bold shadow-2xl animate-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden text-slate-100 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
              <LogIn className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">Central de Conexão &amp; Autenticação</h2>
              <p className="text-[11px] text-slate-400">Escolha como deseja se conectar ao sistema</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Status Banner */}
        <div className="px-5 py-2.5 bg-slate-950/90 border-b border-slate-800/80 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Status Atual:</span>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-extrabold text-emerald-400">
              {currentMode === 'offline' && 'Modo Teste (Offline)'}
              {currentMode === 'anonymous' && 'Login Anônimo (Visitante)'}
              {currentMode === 'google' && `Google: ${userEmail || 'Conectado'}`}
              {currentMode === 'microsoft' && `Outlook: ${userEmail || 'Conectado'}`}
              {currentMode === 'email' && `Conta: ${userEmail}`}
              {currentMode === 'phone' && `Celular: ${userEmail}`}
            </span>
          </div>
        </div>

        {/* Modal Content Options */}
        <div className="p-6 space-y-3">
          
          {activeForm === 'options' && (
            <div className="space-y-3">
              
              {/* Option 1: Google */}
              <button
                onClick={handleGoogleAuth}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/50 text-slate-100 text-xs font-bold transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Conectar com o Google</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
              </button>

              {/* Option 2: Microsoft */}
              <button
                onClick={handleMicrosoftAuth}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-blue-500/50 text-slate-100 text-xs font-bold transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="grid grid-cols-2 gap-0.5 w-4 h-4 shrink-0">
                    <div className="bg-[#F25022] w-2 h-2" />
                    <div className="bg-[#7FBA00] w-2 h-2" />
                    <div className="bg-[#00A4EF] w-2 h-2" />
                    <div className="bg-[#FFB900] w-2 h-2" />
                  </div>
                  <span>Conectar com Microsoft / Outlook</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
              </button>

              {/* Option 3: E-mail e Senha */}
              <button
                onClick={() => setActiveForm('email_login')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/50 text-slate-100 text-xs font-bold transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Entrar com E-mail e Senha</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
              </button>

              {/* Option 4: Telefone SMS */}
              <button
                onClick={() => setActiveForm('phone_login')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-500/50 text-slate-100 text-xs font-bold transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Número de Telefone (Celular / SMS)</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
              </button>

              {/* Option 5: Login Anônimo (Visitante) */}
              <button
                onClick={handleAnonymousAuth}
                className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 hover:border-purple-500/50 text-slate-100 text-xs font-bold transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <UserCheck className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Login Anônimo (Visitante)</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all" />
              </button>

              {/* Divider */}
              <div className="pt-3 border-t border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 font-medium block mb-3">
                  Ainda não possui cadastro na plataforma?
                </span>

                {/* Create Account Button */}
                <button
                  onClick={() => setActiveForm('register')}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 hover:text-emerald-200 text-xs font-black tracking-wider uppercase transition-all flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                  <span>CRIAR USUÁRIO DENTRO DA PLATAFORMA</span>
                </button>
              </div>

            </div>
          )}

          {/* Form: Email & Password */}
          {activeForm === 'email_login' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-extrabold text-slate-300 block mb-1">E-mail Corporativo</label>
                <input
                  type="email"
                  required
                  placeholder="usuario@familiaprever.com.br"
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold text-slate-300 block mb-1">Senha</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordInput}
                  onChange={e => setPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveForm('options')}
                  className="w-1/2 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-bold"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/30"
                >
                  Entrar
                </button>
              </div>
            </form>
          )}

          {/* Form: Phone / SMS */}
          {activeForm === 'phone_login' && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-extrabold text-slate-300 block mb-1">Telefone Celular (DDD + Número)</label>
                <input
                  type="tel"
                  required
                  placeholder="(11) 99999-9999"
                  value={phoneInput}
                  onChange={e => setPhoneInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveForm('options')}
                  className="w-1/2 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-bold"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30"
                >
                  Enviar SMS
                </button>
              </div>
            </form>
          )}

          {/* Form: Register */}
          {activeForm === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-extrabold text-slate-300 block mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Nome do Colaborador"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold text-slate-300 block mb-1">E-mail Corporativo</label>
                <input
                  type="email"
                  required
                  placeholder="usuario@familiaprever.com.br"
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveForm('options')}
                  className="w-1/2 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-bold"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30"
                >
                  Cadastrar Usuário
                </button>
              </div>
            </form>
          )}

        </div>

      </div>

    </div>
  );
};
