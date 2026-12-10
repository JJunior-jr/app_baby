import React, { useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Touchpad,
  Pencil,
  Check,
} from 'lucide-react';
import { CustomActivityDefinition } from '../../types';
import { useAppStore } from '../../services/store';
import { resolveBabyProfile } from '../../utils/babyName';
import { CUSTOM_ACTIVITY_ICONS } from '../../utils/customActivityIcons';

interface NewActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (def: Omit<CustomActivityDefinition, 'id'>) => void;
}

export const NewActivityModal: React.FC<NewActivityModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const currentUser = useAppStore((s) => s.currentUser);
  const onboardingState = useAppStore((s) => s.onboardingState);
  const baby = resolveBabyProfile(currentUser, onboardingState);
  const [name, setName] = useState('');
  const [type, setType] = useState<'time' | 'instant'>('time');
  const [selectedIcon, setSelectedIcon] = useState('smile');

  if (!isOpen) return null;

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate({
      name: name.trim(),
      type,
      icon: selectedIcon,
      isDefault: false,
      description: type === 'time' ? 'Atividade com tempo' : 'Atividade instantânea',
    });
    setName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dominant)]/80 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[430px] landscape:max-w-lg h-auto max-h-[90vh] bg-[var(--color-dominant)] text-[var(--color-text-primary)] rounded-3xl flex flex-col justify-between overflow-y-auto shadow-2xl border border-[var(--color-border)] animate-in zoom-in-95 duration-200">
        
        {/* Navigation Header */}
        <header className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-[var(--color-border)]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Voltar"
            className="p-1.5 -ml-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition active:scale-95"
          >
            <ArrowLeft className="w-6 h-6 stroke-[2.2]" />
          </button>
          <h1 className="text-lg font-bold text-[var(--color-text-primary)] tracking-tight">Nova Atividade</h1>
          <div className="w-6 h-6" />
        </header>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6 no-scrollbar">
          {/* Baby Selector */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[var(--color-text-secondary)]">Para qual bebê?</h3>
            <div className="flex items-center space-x-3">
              <div className="w-14 h-14 rounded-full bg-[var(--color-secondary)] border-2 border-[var(--color-accent)] flex items-center justify-center text-[var(--color-card-text)] shadow-md">
                <span className="text-xl">👶</span>
              </div>
              <div>
                <span className="text-base font-bold text-[var(--color-text-primary)] block">{baby.name}</span>
                <span className="text-xs text-[var(--color-text-secondary)]">Perfil ativo</span>
              </div>
            </div>
          </section>

          {/* Activity Name with Floating Label */}
          <section className="pt-1">
            <div className="relative bg-[var(--color-secondary)] rounded-[var(--app-card-radius)] border-2 border-[var(--color-accent)] p-3.5 flex items-center space-x-3 shadow-sm">
              <label className="absolute -top-2.5 left-4 bg-[var(--color-dominant)] px-2 text-xs font-medium text-[var(--color-accent-fg)] tracking-tight rounded">
                Nome da Atividade
              </label>
              <Pencil className="w-4 h-4 text-[var(--color-accent-fg)] shrink-0" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Brincadeira no Tapete"
                className="w-full bg-transparent text-[var(--color-card-text)] text-base tracking-wide focus:outline-none placeholder:text-[var(--color-card-text)]/50"
              />
            </div>
          </section>

          {/* Record Type (Com Tempo vs Instantânea) */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[var(--color-text-secondary)]">Tipo de Registro</h3>
            <div className="grid grid-cols-2 gap-3">
              {/* Com Tempo */}
              <button
                type="button"
                onClick={() => setType('time')}
                className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center transition-all ${
                  type === 'time'
                    ? 'bg-[var(--color-secondary-elevated)] border-2 border-[var(--color-accent)] text-[var(--color-card-text)] shadow-md'
                    : 'bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)]/75 hover:opacity-90'
                }`}
              >
                <Clock className={`w-7 h-7 mb-2 ${type === 'time' ? 'text-[var(--color-accent-fg)]' : 'text-[var(--color-card-text)]/70'}`} />
                <span className="text-sm font-bold text-[var(--color-card-text)]">Com Tempo</span>
                <span className="text-xs text-[var(--color-card-text)]/70 mt-0.5">Início/Fim</span>
              </button>

              {/* Instantânea */}
              <button
                type="button"
                onClick={() => setType('instant')}
                className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center transition-all ${
                  type === 'instant'
                    ? 'bg-[var(--color-secondary-elevated)] border-2 border-[var(--color-accent)] text-[var(--color-card-text)] shadow-md'
                    : 'bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)]/75 hover:opacity-90'
                }`}
              >
                <Touchpad className={`w-7 h-7 mb-2 ${type === 'instant' ? 'text-[var(--color-accent-fg)]' : 'text-[var(--color-card-text)]/70'}`} />
                <span className="text-sm font-bold text-[var(--color-card-text)]">Instantânea</span>
                <span className="text-xs text-[var(--color-card-text)]/70 mt-0.5">Único Clique</span>
              </button>
            </div>
          </section>

          {/* Choose Icon Grid */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--color-text-secondary)]">Escolha um Ícone</h3>
              <span className="text-xs text-[var(--color-text-secondary)] opacity-80">
                {CUSTOM_ACTIVITY_ICONS.length} opções
              </span>
            </div>
            <div className="max-h-[248px] overflow-y-auto p-1.5 -m-1.5 no-scrollbar">
              <div className="grid grid-cols-6 gap-2.5">
                {CUSTOM_ACTIVITY_ICONS.map(({ id, label, icon: IconComp }) => {
                  const isSelected = selectedIcon === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedIcon(id)}
                      title={label}
                      aria-label={label}
                      aria-pressed={isSelected}
                      className={`w-full aspect-square max-w-[48px] mx-auto rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] scale-105 shadow-md'
                          : 'bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] hover:border-[var(--color-accent)]'
                      }`}
                    >
                      <IconComp className="w-5 h-5 stroke-[2]" />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Bottom CTA Button */}
        <footer className="p-5 pt-2 pb-6 bg-[var(--color-dominant)] border-t border-[var(--color-border)]">
          <button
            type="button"
            disabled={!name.trim()}
            onClick={handleCreate}
            className={`w-full py-4 rounded-2xl font-extrabold text-base transition flex items-center justify-center space-x-2 ${
              name.trim()
                ? 'bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-accent-text)] shadow-lg active:scale-[0.99]'
                : 'bg-[var(--color-secondary)] text-[var(--color-card-text)]/40 border border-[var(--color-border)] cursor-not-allowed'
            }`}
          >
            <Check className="w-5 h-5 stroke-[2.5]" />
            <span>Criar Atividade</span>
          </button>
        </footer>

      </div>
    </div>
  );
};
