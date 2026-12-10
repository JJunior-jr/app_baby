import React, { useEffect, useState } from 'react';
import { Baby, Moon, ChevronRight } from 'lucide-react';
import { readActiveSession, formatElapsed, ActiveSession } from '../services/activeSession';

interface ActiveSessionPillProps {
  /** Esconde o selo (ex.: na tela Início, que já mostra o cronômetro). */
  hidden?: boolean;
  onOpen: () => void;
}

/**
 * Selo global de atividade em andamento (efeito Zeigarnik): lembra, de qualquer tela,
 * que há uma mamada ou um sono sendo cronometrado, e leva de volta ao Início.
 */
export const ActiveSessionPill: React.FC<ActiveSessionPillProps> = ({ hidden, onOpen }) => {
  const [session, setSession] = useState<ActiveSession | null>(() => readActiveSession());

  useEffect(() => {
    const tick = () => setSession(readActiveSession());
    const id = window.setInterval(tick, 1000);
    window.addEventListener('storage', tick);
    window.addEventListener('babyjohn:sleep-sync', tick);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('storage', tick);
      window.removeEventListener('babyjohn:sleep-sync', tick);
    };
  }, []);

  if (hidden || !session) return null;

  const isNursing = session.kind === 'amamentacao';
  const label = isNursing
    ? `Amamentação · lado ${session.side === 'left' ? 'esquerdo' : 'direito'}`
    : 'Sono em andamento';
  const Icon = isNursing ? Baby : Moon;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${label}, ${formatElapsed(session.seconds)}. Abrir no Início`}
      className="touch-target mx-auto mb-2 flex items-center gap-2 rounded-full bg-[var(--color-secondary)] border border-[var(--color-accent)] pl-2 pr-3 py-1.5 shadow-lg text-[var(--color-card-text)] text-xs font-bold active:scale-95 transition cursor-pointer"
    >
      <span className="relative flex w-6 h-6 items-center justify-center rounded-full bg-[var(--color-accent)] text-[var(--color-accent-text)]">
        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--color-success)] animate-pulse" />
      </span>
      <span>{label}</span>
      <span className="font-mono text-[var(--color-accent-fg)]">{formatElapsed(session.seconds)}</span>
      <ChevronRight className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
    </button>
  );
};
