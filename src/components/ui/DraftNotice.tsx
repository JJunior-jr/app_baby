import React from 'react';
import { FileClock } from 'lucide-react';

/** Aviso de que o campo foi preenchido com um rascunho guardado, com opção de descartar. */
export const DraftNotice: React.FC<{ onDiscard: () => void }> = ({ onDiscard }) => (
  <div role="status" className="flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
    <FileClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    <span>Rascunho recuperado</span>
    <span aria-hidden="true">·</span>
    <button
      type="button"
      onClick={onDiscard}
      className="font-bold underline underline-offset-2 text-[var(--color-text-primary)] cursor-pointer"
    >
      Descartar
    </button>
  </div>
);
