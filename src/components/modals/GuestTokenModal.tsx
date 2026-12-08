import React, { useState } from 'react';
import { KeyRound, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { BaseModal } from './BaseModal';
import { ShareToken } from '../../types';
import { SHARE_SCOPES } from '../../services/sharingService';

interface GuestTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableTokens?: ShareToken[];
  onRedeemToken: (code: string) => { valid: boolean; error?: string };
}

export const GuestTokenModal: React.FC<GuestTokenModalProps> = ({
  isOpen,
  onClose,
  availableTokens = [],
  onRedeemToken,
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activeDemoTokens = availableTokens.filter((t) => t.status === 'active').slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onRedeemToken(code);
    if (!res.valid) {
      setError(res.error || 'Token inválido.');
      return;
    }
    setError(null);
    setCode('');
  };

  const handleQuickFill = (tokenCode: string) => {
    setCode(tokenCode);
    setError(null);
    const res = onRedeemToken(tokenCode);
    if (!res.valid && res.error) {
      setError(res.error);
    }
  };

  const getScopeSummary = (token: ShareToken) => {
    return token.scopes
      .map((s) => SHARE_SCOPES.find((def) => def.id === s)?.shortLabel || s)
      .join(' · ');
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Acessar com Token"
      subtitle="Digite o código enviado pela mãe ou pelo pai"
      headerIcon={<KeyRound className="w-5 h-5 text-[var(--color-accent)]" />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="guest-token-input" className="text-xs font-semibold text-[var(--color-text-primary)] block">
            Token de Compartilhamento
          </label>
          <input
            id="guest-token-input"
            type="text"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              if (error) setError(null);
            }}
            placeholder="Ex: VOVO-2026"
            className="w-full bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl px-4 py-3.5 text-base font-mono font-bold tracking-widest text-[var(--color-card-text)] uppercase placeholder:text-[var(--color-card-text)]/50 placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-[var(--color-accent)]"
          />
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-[var(--color-danger)]/15 border border-[var(--color-danger)]/40 text-xs text-[var(--color-danger)]">
              <AlertCircle className="w-4 h-4 text-[var(--color-danger)] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-accent-text)] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition shadow-md"
        >
          <span>Entrar como Convidado</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {activeDemoTokens.length > 0 && (
          <div className="pt-2 border-t border-[var(--color-border)] space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span>Tokens ativos disponíveis para testar agora</span>
            </div>
            <div className="space-y-2">
              {activeDemoTokens.map((tok) => (
                <button
                  key={tok.id}
                  type="button"
                  onClick={() => handleQuickFill(tok.code)}
                  className="w-full p-3 rounded-xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-left flex items-center justify-between gap-2 cursor-pointer transition"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--color-card-text)] truncate">
                      {tok.label} · <span className="font-mono text-[var(--color-accent)]">{tok.code}</span>
                    </p>
                    <p className="text-[11px] text-[var(--color-card-text)]/70 truncate mt-0.5">
                      {getScopeSummary(tok)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[var(--color-accent)] shrink-0 whitespace-nowrap">
                    Usar
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </form>
    </BaseModal>
  );
};
