import React from 'react';
import { Moon, Utensils, Baby, X } from 'lucide-react';
import { ActivityType } from '../../types';
import { hasDraft } from '../../hooks/useDraftState';

interface ActivityBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectActivity: (type: ActivityType) => void;
  /** Registra a fralda direto, sem abrir o formulário. */
  onQuickDiaper?: (type: 'xixi' | 'coco' | 'ambos') => void;
}

export const ActivityBottomSheet: React.FC<ActivityBottomSheetProps> = ({
  isOpen,
  onClose,
  onSelectActivity,
  onQuickDiaper,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--color-dominant)]/75 backdrop-blur-xs transition-all">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Bottom Sheet Modal Container */}
      <section
        aria-labelledby="modal-title"
        aria-modal="true"
        role="dialog"
        className="relative w-full max-w-[430px] landscape:max-w-xl sm:max-w-md bg-[var(--color-dominant)]/95 backdrop-blur-2xl rounded-t-[36px] pt-3 pb-8 px-6 z-10 shadow-[0_-12px_45px_rgba(0,0,0,0.75)] border-t border-[var(--color-border)] max-h-[85vh] overflow-y-auto no-scrollbar animate-in slide-in-from-bottom-5 duration-200"
      >
        {/* Drag handle indicator */}
        <div className="w-12 h-1.5 bg-[var(--color-border)] rounded-full mx-auto mb-4"></div>

        {/* Modal Header */}
        <div className="relative text-center mb-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="touch-target absolute right-0 top-0 p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-extrabold text-[var(--color-text-primary)] tracking-tight" id="modal-title">
            Registrar atividade
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1 font-normal">
            Selecione o tipo de atividade
          </p>
        </div>

        {/* 2x2 Activity Tiles Grid - Soft Frosted Glass */}
        <div className="grid grid-cols-2 gap-3.5 mb-3" data-purpose="activity-options-grid">
          {/* Card 1: Sono */}
          <button
            type="button"
            onClick={() => {
              onSelectActivity('sono');
            }}
            className="relative flex flex-col justify-between items-start h-[126px] p-4 rounded-2xl bg-[var(--color-secondary)] backdrop-blur-xl border border-[var(--color-warning)]/35 hover:border-[var(--color-warning)]/60 active:scale-[0.98] transition-all text-left group shadow-md cursor-pointer"
          >
            <div className="text-[var(--color-warning-fg)] group-hover:scale-105 transition-transform">
              <Moon className="w-8 h-8 fill-current drop-shadow-sm" />
            </div>
            <span className="text-base font-bold text-[var(--color-card-text)] tracking-tight">
              Sono
            </span>
              {hasDraft('sono') && <DraftBadge />}
          </button>

          {/* Card 2: Amamentação */}
          <button
            type="button"
            onClick={() => {
              onSelectActivity('amamentacao');
            }}
            className="relative flex flex-col justify-between items-start h-[126px] p-4 rounded-2xl bg-[var(--color-secondary)] backdrop-blur-xl border border-[var(--color-accent)]/35 hover:border-[var(--color-accent)]/60 active:scale-[0.98] transition-all text-left group shadow-md cursor-pointer"
          >
            <div className="text-[var(--color-accent-fg)] group-hover:scale-105 transition-transform">
              <Baby className="w-8 h-8 drop-shadow-sm" />
            </div>
            <span className="text-base font-bold text-[var(--color-card-text)] tracking-tight">
              Amamentação
            </span>
              {hasDraft('amamentacao') && <DraftBadge />}
          </button>

          {/* Card 3: Fralda — toque no topo abre os detalhes; a linha de baixo registra em 1 toque */}
          <div className="flex flex-col h-[126px] p-0 overflow-hidden rounded-[var(--app-card-radius)] bg-[var(--color-secondary)] backdrop-blur-xl border border-[var(--color-accent)]/35 hover:border-[var(--color-accent)]/60 active:scale-[0.98] transition-all text-left group shadow-md cursor-pointer">
            <button
              type="button"
              onClick={() => onSelectActivity('fralda')}
              aria-label="Fralda: registrar com detalhes"
              className="relative flex-1 flex flex-col justify-between items-start w-full px-4 pt-4 pb-1 text-left cursor-pointer"
            >
              <div className="text-[var(--color-accent-fg)] group-hover:scale-105 transition-transform">
                <svg className="w-7 h-7 drop-shadow-sm" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24">
                <circle cx="9" cy="6" r="2.2"></circle>
                <path d="M6 11h6v4H6z"></path>
                <path d="M4 19h16"></path>
                <path d="M15 15h4v-3"></path>
                <path d="M9 15v4"></path>
                <path d="M12 11V9a2 2 0 0 0-2-2H8"></path>
              </svg>
              </div>
              <span className="text-base font-bold text-[var(--color-card-text)] tracking-tight">
                Fralda
              </span>
                {hasDraft('fralda') && <DraftBadge />}
            </button>
            {onQuickDiaper && (
              <div className="grid grid-cols-3 gap-1 px-1.5 pb-1.5" role="group" aria-label="Registrar fralda em um toque">
                {([
                  ['xixi', 'Xixi'],
                  ['coco', 'Cocô'],
                  ['ambos', 'Ambos'],
                ] as const).map(([type, label]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onQuickDiaper(type)}
                    className="min-h-[44px] rounded-xl bg-[var(--color-dominant)]/40 border border-[var(--color-border)] text-xs font-bold text-[var(--color-card-text)] active:scale-95 transition cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Card 4: Comeu */}
          <button
            type="button"
            onClick={() => {
              onSelectActivity('comeu');
            }}
            className="relative flex flex-col justify-between items-start h-[126px] p-4 rounded-2xl bg-[var(--color-secondary)] backdrop-blur-xl border border-[var(--color-danger)]/35 hover:border-[var(--color-danger)]/60 active:scale-[0.98] transition-all text-left group shadow-md cursor-pointer"
          >
            <div className="text-[var(--color-danger-fg)] group-hover:scale-105 transition-transform">
              <Utensils className="w-8 h-8 drop-shadow-sm" />
            </div>
            <span className="text-base font-bold text-[var(--color-card-text)] tracking-tight">
              Comeu
            </span>
            {hasDraft('refeicao') && <DraftBadge />}
          </button>
        </div>

        {/* Mobile home indicator bar */}
        <div className="w-32 h-1 bg-[var(--color-border)] rounded-full mx-auto mt-6"></div>
      </section>
    </div>
  );
};

/** Selo de rascunho guardado num tipo de atividade. */
const DraftBadge: React.FC = () => (
  <span className="absolute top-2 right-2 text-caption font-bold px-1.5 py-0.5 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-text)]">
    Rascunho
  </span>
);
