import React from 'react';
import { X, Palette, Type, Box } from 'lucide-react';
import { ThemeSelector } from '../ThemeSelector';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  section: 'colors' | 'typography' | 'shapes';
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  onClose,
  section,
}) => {
  if (!isOpen) return null;

  const getHeaderInfo = () => {
    switch (section) {
      case 'colors':
        return {
          title: 'Aparência · Cores 60/30/10',
          subtitle: 'Paletas de cores e distribuição harmônica',
          icon: Palette,
          color: 'text-[var(--color-accent-fg)]',
        };
      case 'typography':
        return {
          title: 'Aparência · Tipografia',
          subtitle: 'Escolha a família de fontes do aplicativo',
          icon: Type,
          color: 'text-[var(--color-accent-fg)]',
        };
      case 'shapes':
        return {
          title: 'Aparência · Formas & Brilho',
          subtitle: 'Ajuste o arredondamento dos cantos e brilho',
          icon: Box,
          color: 'text-[var(--color-warning-fg)]',
        };
      default:
        return {
          title: 'Aparência',
          subtitle: 'Personalize a estética do aplicativo',
          icon: Palette,
          color: 'text-[var(--color-accent-fg)]',
        };
    }
  };

  const header = getHeaderInfo();
  const Icon = header.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[var(--color-dominant)]/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-[480px] bg-[var(--color-dominant)] rounded-t-[32px] sm:rounded-3xl pt-3 pb-6 px-5 z-10 shadow-2xl border-t sm:border border-[var(--color-border)] max-h-[90vh] flex flex-col no-scrollbar animate-in slide-in-from-bottom-6 duration-200 text-[var(--color-text-primary)]">
        {/* Mobile handle indicator */}
        <div className="w-12 h-1.5 bg-[var(--color-border)] rounded-full mx-auto mb-3 shrink-0 sm:hidden" />

        {/* Clean Header */}
        <header className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--color-border)] shrink-0">
          <div className="flex items-center space-x-3">
            <div className={`w-9 h-9 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)] border border-[var(--color-border)] flex items-center justify-center ${header.color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-[var(--color-text-primary)] leading-tight">
                {header.title}
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{header.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)] transition cursor-pointer"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Content Body without redundant header tabs */}
        <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5 space-y-4">
          <ThemeSelector
            initialTab={section}
            hideHeaderTabs={true}
          />
        </div>
      </div>
    </div>
  );
};
