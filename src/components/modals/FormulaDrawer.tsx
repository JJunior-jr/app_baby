import { createPortal } from 'react-dom';
import React, { useState, useEffect } from 'react';
import { X, Check, Droplets, Plus, Minus, Sparkles, AlertCircle, Milk, Heart } from 'lucide-react';
import { Button } from '../ui';
import { getLastOfferedMl } from '../../utils/activityHints';

export interface FormulaConfirmData {
  offeredMl: number;
  leftoverMl: number;
  consumedMl: number;
  consumedPercentage: number;
  milkType: 'formula' | 'leite_materno';
  notes?: string;
}

interface FormulaDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: FormulaConfirmData | number, notes?: string) => void;
}

const PRESET_OFFERED = [30, 60, 90, 120, 150, 180, 210, 240];
const PRESET_LEFTOVER = [0, 10, 20, 30, 40, 50, 60];

export const FormulaDrawer: React.FC<FormulaDrawerProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [offeredMl, setOfferedMl] = useState<number>(150);
  const [leftoverMl, setLeftoverMl] = useState<number>(0);
  const [milkType, setMilkType] = useState<'formula' | 'leite_materno'>('formula');
  const [customNote, setCustomNote] = useState<string>('');
  const [lastOfferedMl, setLastOfferedMl] = useState<number | null>(null);

  // Tesler: abre com o último volume oferecido, em vez de sempre 150 ml.
  useEffect(() => {
    if (!isOpen) return;
    const last = getLastOfferedMl();
    setLastOfferedMl(last);
    setOfferedMl(last ?? 150);
    setLeftoverMl(0);
  }, [isOpen]);

  if (!isOpen) return null;

  // Real-time calculation of consumed and percentage
  const safeLeftover = Math.min(offeredMl, Math.max(0, leftoverMl));
  const consumedMl = Math.max(0, offeredMl - safeLeftover);
  const consumedPercentage = offeredMl > 0 ? Math.round((consumedMl / offeredMl) * 100) : 0;

  const handleConfirm = () => {
    const payload: FormulaConfirmData = {
      offeredMl,
      leftoverMl: safeLeftover,
      consumedMl,
      consumedPercentage,
      milkType,
      notes: customNote.trim() || undefined,
    };
    onConfirm(payload, customNote);
    onClose();
  };

  return createPortal(

    <div className="font-sans contents">
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--color-dominant)]/75 backdrop-blur-xs transition-all">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Card */}
      <section
        aria-labelledby="formula-drawer-title"
        aria-modal="true"
        role="dialog"
        className="relative w-full max-w-[440px] landscape:max-w-2xl bg-[var(--color-dominant)] text-[var(--color-text-primary)] rounded-t-[32px] pt-3 pb-6 px-5 z-10 shadow-2xl border-t border-[var(--color-border)] max-h-[88vh] overflow-y-auto no-scrollbar animate-in slide-in-from-bottom-6 duration-200"
      >
        {/* Drag handle */}
        <div className="w-12 h-1.5 bg-[var(--color-border)] rounded-full mx-auto mb-3" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border)]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/15 border border-[var(--color-accent)]/30 flex items-center justify-center text-[var(--color-accent-fg)]">
              <Milk className="w-5 h-5" />
            </div>
            <div>
              <h2 id="formula-drawer-title" className="text-base font-bold text-[var(--color-text-primary)] tracking-tight">
                Mamadeira & Quantidade
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)]">Registre o volume ofertado e o que sobrou</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar drawer"
            className="p-1.5 text-[var(--color-card-text)]/70 hover:text-[var(--color-card-text)] transition rounded-xl bg-[var(--color-secondary)] border border-[var(--color-border)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Milk Type Toggle */}
        <div className="grid grid-cols-2 gap-2 mt-3.5 p-1 bg-[var(--color-secondary)] rounded-[var(--app-card-radius)] border border-[var(--color-border)]">
          <button
            type="button"
            onClick={() => setMilkType('formula')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              milkType === 'formula'
                ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-sm'
                : 'text-[var(--color-card-text)]/75 hover:text-[var(--color-card-text)]'
            }`}
          >
            <Milk className="w-3.5 h-3.5" />
            <span>Fórmula infantil</span>
          </button>
          <button
            type="button"
            onClick={() => setMilkType('leite_materno')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
              milkType === 'leite_materno'
                ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-sm'
                : 'text-[var(--color-card-text)]/75 hover:text-[var(--color-card-text)]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Leite materno (ordenhado)</span>
          </button>
        </div>

        {/* SECTION 1: Quanto eu ofertei */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--color-text-primary)] flex items-center gap-1.5">
              <span>1. Quanto você ofertou?</span>
              <span className="text-xs text-[var(--color-text-secondary)] font-normal">(ofertado)</span>
            </label>
            <span className="text-xs font-bold text-[var(--color-text-primary)] font-mono bg-[var(--color-accent-subtle)] px-2 py-0.5 rounded-lg border border-[var(--color-accent-subtle-border)]">
              {offeredMl} ml
            </span>
          </div>

          {/* Counter with - / + buttons */}
          <div className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-3 flex items-center justify-between shadow-inner text-[var(--color-card-text)]">
            <button
              type="button"
              onClick={() => setOfferedMl((prev) => Math.max(10, prev - 10))}
              className="w-9 h-9 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 text-[var(--color-card-text)] flex items-center justify-center transition active:scale-95 border border-[var(--color-border)]"
            >
              <Minus className="w-4 h-4" />
            </button>

            <div className="text-center">
              <span className="text-3xl font-black text-[var(--color-card-text)] tracking-tight font-mono">
                {offeredMl}
              </span>
              <span className="text-xs font-bold text-[var(--color-accent-fg)] ml-1.5 uppercase">ml</span>
              <span className="block text-xs text-[var(--color-card-text)]/70">
                {lastOfferedMl !== null && offeredMl === lastOfferedMl ? 'mesmo volume da última mamadeira' : 'volume preparado'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setOfferedMl((prev) => prev + 10)}
              className="w-9 h-9 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 text-[var(--color-card-text)] flex items-center justify-center transition active:scale-95 border border-[var(--color-border)]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Quick preset buttons for offered */}
          <div className="grid grid-cols-4 gap-1.5 pt-0.5">
            {PRESET_OFFERED.map((vol) => {
              const isSelected = offeredMl === vol;
              return (
                <button
                  key={`offered-${vol}`}
                  type="button"
                  onClick={() => setOfferedMl(vol)}
                  className={`py-1.5 px-1 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                    isSelected
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-md ring-2 ring-[var(--color-accent)]/50'
                      : 'bg-[var(--color-secondary)] text-[var(--color-card-text)]/80 hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)]'
                  }`}
                >
                  <span className="text-xs font-extrabold">{vol}</span>
                  <span className="text-xs opacity-75">ml</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: Quanto sobrou na mamadeira (Mesmo padrão!) */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[var(--color-accent-fg)] flex items-center gap-1.5">
              <span>2. Quanto sobrou na mamadeira?</span>
              <span className="text-xs text-[var(--color-text-secondary)] font-normal">(sobra)</span>
            </label>
            <span className="text-xs font-bold text-[var(--color-text-primary)] font-mono bg-[var(--color-accent)]/15 px-2 py-0.5 rounded-lg border border-[var(--color-accent)]/30">
              {safeLeftover} ml
            </span>
          </div>

          {/* Counter with - / + buttons (mesmo padrão) */}
          <div className="bg-[var(--color-secondary)] border border-[var(--color-accent)]/30 rounded-[var(--app-card-radius)] p-3 flex items-center justify-between shadow-inner text-[var(--color-card-text)]">
            <button
              type="button"
              onClick={() => setLeftoverMl((prev) => Math.max(0, prev - 5))}
              className="w-9 h-9 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 text-[var(--color-accent-fg)] flex items-center justify-center transition active:scale-95 border border-[var(--color-accent)]/30"
            >
              <Minus className="w-4 h-4" />
            </button>

            <div className="text-center">
              <span className="text-3xl font-black text-[var(--color-card-text)] tracking-tight font-mono">
                {safeLeftover}
              </span>
              <span className="text-xs font-bold text-[var(--color-accent-fg)] ml-1.5 uppercase">ml</span>
              <span className="block text-xs text-[var(--color-card-text)]/70">
                {safeLeftover === 0 ? 'Nada sobrou (tomou tudo!)' : 'restante descartado / guardado'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLeftoverMl((prev) => Math.min(offeredMl, prev + 5))}
              className="w-9 h-9 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 text-[var(--color-accent-fg)] flex items-center justify-center transition active:scale-95 border border-[var(--color-accent)]/30"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Quick preset buttons for leftover */}
          <div className="grid grid-cols-4 gap-1.5 pt-0.5">
            {PRESET_LEFTOVER.map((vol) => {
              const isSelected = safeLeftover === vol;
              return (
                <button
                  key={`leftover-${vol}`}
                  type="button"
                  onClick={() => setLeftoverMl(vol)}
                  className={`py-1.5 px-1 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                    isSelected
                      ? 'bg-[var(--color-accent)] text-[var(--color-card-text)]/80 shadow-md ring-2 ring-teal-300'
                      : 'bg-[var(--color-secondary)] text-[var(--color-card-text)]/80 hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)]'
                  }`}
                >
                  <span className="text-xs font-extrabold">{vol === 0 ? '0 (Tudo)' : `${vol}ml`}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 3: Live Calculation Summary Card */}
        <div className="mt-4 bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-3.5 space-y-2 text-[var(--color-card-text)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)]/15 border border-[var(--color-accent)]/40 flex items-center justify-center text-[var(--color-accent-fg)]">
                <Milk className="w-4 h-4" />
              </div>
              <div>
                <span className="text-caption text-[var(--color-card-text)]/70 uppercase tracking-wider font-bold block">
                  Total consumido pelo bebê
                </span>
                <span className="text-base font-extrabold text-[var(--color-card-text)]">
                  {consumedMl} ml <span className="text-[var(--color-accent-fg)] text-sm font-bold">({consumedPercentage}%)</span>
                </span>
              </div>
            </div>

            {safeLeftover === 0 ? (
              <span className="text-[var(--color-success-fg)] text-xs font-extrabold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                100% Ingerido
              </span>
            ) : (
              <span className="text-[var(--color-warning-fg)] text-xs font-bold">
                Sobrou {safeLeftover} ml
              </span>
            )}
          </div>

          {/* Visual Progress Bar */}
          <div className="w-full bg-[var(--color-dominant)]/25 h-2 rounded-full overflow-hidden border border-[var(--color-border)]">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                consumedPercentage >= 80
                  ? 'bg-[var(--color-success)]'
                  : consumedPercentage >= 50
                  ? 'bg-[var(--color-accent)]'
                  : 'bg-[var(--color-warning)]'
              }`}
              style={{ width: `${Math.min(100, consumedPercentage)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--color-card-text)]/70 pt-0.5">
            <span>Ofertado: <b className="text-[var(--color-card-text)]">{offeredMl} ml</b></span>
            <span>Sobrou: <b className="text-[var(--color-card-text)]">{safeLeftover} ml</b></span>
            <span>Bebido: <b className="text-[var(--color-success-fg)]">{consumedMl} ml</b></span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2.5 mt-4">
          <Button variant="secondary" size="sm"
            type="button"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button variant="primary" size="sm"
            type="button"
            onClick={handleConfirm} className="flex-1"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Salvar {consumedMl}ml ({consumedPercentage}%)</span>
          </Button>
        </div>
      </section>
    </div>

    </div>,

    document.body

  );
};
