import React, { useState } from 'react';
import { X, Shield, Key, LogOut, CheckCircle2, Copy, Check, Sparkles } from 'lucide-react';
import { authService, parseJwt } from '../../services/auth';
import { AVATAR_CATALOG, AvatarDisplay, DEFAULT_AVATAR_ID } from '../../services/avatars';
import { resolveBabyProfile } from '../../utils/babyName';
import { UserProfile } from '../../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onUserChange: (user: UserProfile | null) => void;
  onUpdateProfile?: (patch: Partial<UserProfile>) => void;
  onOpenGuestTokenEntry?: () => void;
  onOpenOnboarding?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChange,
  onUpdateProfile,
  onOpenGuestTokenEntry,
  onOpenOnboarding,
}) => {
  const resolvedBaby = resolveBabyProfile(currentUser);
  const [mode, setMode] = useState<'status' | 'login' | 'register'>('status');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [babyName, setBabyName] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentToken = authService.getToken();
  const parsedToken = currentToken ? parseJwt(currentToken) : null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;
    const { user } = authService.login(cleanEmail, password);
    onUserChange(user);
    setMode('status');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    if (!cleanEmail || !cleanName) return;
    const { user } = authService.register(cleanName, cleanEmail, babyName.trim());
    onUserChange(user);
    setMode('status');
  };

  const handleLogout = () => {
    authService.logout();
    onUserChange(null);
    setMode('login');
  };

  const copyToken = () => {
    if (currentToken) {
      navigator.clipboard.writeText(currentToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dominant)]/80 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      <div
        className="relative z-10 w-full max-w-[440px] landscape:max-w-xl max-h-[92vh] rounded-3xl flex flex-col justify-between overflow-hidden shadow-2xl border animate-in zoom-in-95 duration-200 transition-colors"
        style={{
          backgroundColor: 'var(--color-dominant)',
          borderColor: 'var(--color-border)',
        }}
      >
        
        {/* Navigation Header */}
        <header
          className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-[var(--color-border)] shrink-0"
          style={{ backgroundColor: 'var(--color-dominant)' }}
        >
          <div className="flex items-center space-x-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-text)',
              }}
            >
              <Shield className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[var(--color-text-primary)] tracking-tight leading-tight">Autenticação JWT</h1>
              <p className="text-xs text-[var(--color-text-secondary)]">Segurança de tokens e dados do usuário</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-8 h-8 rounded-full bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] flex items-center justify-center text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)] transition cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.2]" />
          </button>
        </header>

        {/* Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-4.5 no-scrollbar">
          {mode === 'status' && (
            <>
              {/* Authenticated Banner */}
              <div
                className="p-4 rounded-2xl border space-y-3"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <AvatarDisplay
                      avatarId={currentUser?.avatarId}
                      avatarUrl={currentUser?.avatarUrl}
                      alt={currentUser?.name || 'Avatar'}
                      sizeClassName="w-12 h-12"
                      className="border border-[var(--color-border)]"
                    />
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-sm font-bold text-[var(--color-card-text)]">{currentUser?.name || 'Papai'}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success-fg)]" />
                      </div>
                      <span className="text-xs text-[var(--color-card-text)]/70 block">{currentUser?.email || 'jacsonsajr.study@gmail.com'}</span>
                      <span className="text-xs text-[var(--color-accent-fg)] font-medium mt-0.5 block">
                        Bebê: {resolvedBaby.name} · Role: {currentUser?.role || 'admin_parent'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Sair da conta"
                    className="p-2 text-[var(--color-card-text)]/70 hover:text-[var(--color-danger-fg)] transition cursor-pointer"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>

                {onUpdateProfile && (
                  <div className="pt-2 border-t border-[var(--color-border)]/70 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--color-card-text)]/85">
                        Avatar do perfil
                      </span>
                      {onOpenOnboarding && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenOnboarding();
                          }}
                          className="text-xs font-bold text-[var(--color-accent-fg)] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Editar guia inicial</span>
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                      {AVATAR_CATALOG.map((av) => {
                        const selected = (currentUser?.avatarId || DEFAULT_AVATAR_ID) === av.id;
                        return (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => onUpdateProfile({ avatarId: av.id, avatarUrl: av.imageUrl })}
                            title={av.label}
                            aria-label={`Selecionar avatar ${av.label}`}
                            className={`p-1 rounded-full border transition shrink-0 cursor-pointer ${
                              selected
                                ? 'border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/40'
                                : 'border-[var(--color-border)] opacity-75 hover:opacity-100'
                            }`}
                          >
                            <AvatarDisplay avatarId={av.id} avatarUrl={av.imageUrl} alt={av.label} sizeClassName="w-8 h-8" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* JWT Token Card */}
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--color-text-secondary)] flex items-center space-x-1.5">
                    <Key className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" />
                    <span>Token JWT Ativo (Bearer)</span>
                  </span>
                  <button
                    type="button"
                    onClick={copyToken}
                    className="text-xs text-[var(--color-accent-fg)] hover:underline flex items-center space-x-1 cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <div className="bg-[var(--color-secondary)] p-3 rounded-[var(--app-card-radius)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-card-text)]/90 break-all select-all max-h-24 overflow-y-auto">
                  {currentToken || 'Nenhum token ativo'}
                </div>
              </section>

              {/* Decoded Claims Preview */}
              {parsedToken && (
                <section className="space-y-2">
                  <span className="text-xs font-bold text-[var(--color-text-secondary)]">Payload Decodificado (Claims):</span>
                  <div className="bg-[var(--color-secondary)] p-3 rounded-[var(--app-card-radius)] border border-[var(--color-border)] text-xs font-mono text-[var(--color-success-fg)]">
                    <pre className="overflow-x-auto whitespace-pre-wrap text-xs">
                      {JSON.stringify(parsedToken.payload, null, 2)}
                    </pre>
                  </div>
                </section>
              )}

              {/* FastAPI Protected Endpoints Info */}
              <div
                className="p-3.5 rounded-2xl border text-xs text-[var(--color-card-text)]/85 space-y-1.5 leading-relaxed"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <span className="font-bold text-[var(--color-card-text)] block">Proteção de Rotas com FastAPI:</span>
                <p className="text-xs text-[var(--color-card-text)]/75">
                  Todas as requisições de atividades e agendamentos incluem automaticamente o header{' '}
                  <code className="bg-[var(--color-dominant)] px-1 py-0.5 rounded text-[var(--color-accent-fg)] font-mono text-xs">
                    Authorization: Bearer &lt;token&gt;
                  </code>
                  , garantindo isolamento total por usuário e bebê.
                </p>
              </div>

              {/* Actions */}
              <div className="pt-2 flex space-x-2">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="flex-1 py-3 rounded-xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-card-text)] transition cursor-pointer"
                >
                  Trocar de Conta
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  style={{
                    backgroundColor: 'var(--color-accent)',
                    color: 'var(--color-accent-text)',
                  }}
                  className="flex-1 py-3 rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
                >
                  Novo Cadastro
                </button>
              </div>

              {onOpenGuestTokenEntry && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGuestTokenEntry();
                  }}
                  className="w-full py-3 rounded-xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-accent-fg)] flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Entrar com Token de Convidado (Avós / Babá)</span>
                </button>
              )}
            </>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4 pt-2">
              <div>
                <label className="text-xs font-semibold text-[var(--color-text-secondary)] block mb-1.5">E-mail</label>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@email.com"
                  className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl p-3.5 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--color-text-secondary)] block mb-1.5">Senha</label>
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl p-3.5 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                }}
                className="w-full py-4 font-bold text-sm rounded-2xl transition shadow-md cursor-pointer"
              >
                Entrar e Gerar JWT
              </button>

              <button
                type="button"
                onClick={() => setMode('status')}
                className="w-full py-2 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
              >
                Cancelar
              </button>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5 pt-2">
              <div>
                <label className="text-xs font-semibold text-[var(--color-text-secondary)] block mb-1">Seu Nome</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Papai ou Mamãe"
                  className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl p-3 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--color-text-secondary)] block mb-1">Nome do Bebê</label>
                <input
                  type="text"
                  value={babyName}
                  onChange={(e) => setBabyName(e.target.value)}
                  placeholder="Ex: Maria, Lucas..."
                  className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl p-3 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--color-text-secondary)] block mb-1">E-mail</label>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl p-3 text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/50 focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                }}
                className="w-full py-4 font-bold text-sm rounded-2xl transition shadow-md cursor-pointer"
              >
                Cadastrar e Obter JWT
              </button>

              <button
                type="button"
                onClick={() => setMode('status')}
                className="w-full py-2 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
              >
                Cancelar
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <footer
          className="p-4 pt-3 pb-5 border-t border-[var(--color-border)] text-center shrink-0"
          style={{ backgroundColor: 'var(--color-dominant)' }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: 'var(--color-secondary)',
              color: 'var(--color-card-text)',
            }}
            className="w-full py-3 rounded-2xl font-bold text-xs border border-[var(--color-border)] hover:opacity-80 transition cursor-pointer"
          >
            Fechar Janela
          </button>
        </footer>

      </div>
    </div>
  );
};
