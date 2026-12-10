import React, { useState, useEffect } from 'react';
import { Heart, Droplets, Clock, ArrowLeftRight, Baby, Plus, Minus, Sparkles } from 'lucide-react';
import { TextArea, Selector } from 'antd-mobile';
import { Button, IconButton } from '../ui';
import { FeedingMode } from '../../types';
import { BaseModal } from './BaseModal';
import { getLastOfferedMl, getSuggestedBreastSide } from '../../utils/activityHints';
import { useAppStore } from '../../services/store';
import { resolveBabyProfile } from '../../utils/babyName';

interface BreastfeedingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    mode: FeedingMode;
    leftMinutes?: number;
    rightMinutes?: number;
    formulaMl?: number;
    offeredMl?: number;
    leftoverMl?: number;
    consumedMl?: number;
    consumedPercentage?: number;
    milkType?: 'formula' | 'leite_materno';
    feeling?: string;
    notes?: string;
  }) => void;
}

const FORMULA_PRESETS = [30, 60, 90, 120, 150, 180, 210, 240];
const LEFTOVER_PRESETS = [0, 10, 20, 30, 40, 50, 60];

export const BreastfeedingModal: React.FC<BreastfeedingModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const currentUser = useAppStore((s) => s.currentUser);
  const onboardingState = useAppStore((s) => s.onboardingState);
  const baby = resolveBabyProfile(currentUser, onboardingState);
  const [mode, setMode] = useState<FeedingMode>('peito');
  const [leftMinutes, setLeftMinutes] = useState<number>(0);
  const [rightMinutes, setRightMinutes] = useState<number>(0);
  const [offeredMl, setOfferedMl] = useState<number>(150);
  const [leftoverMl, setLeftoverMl] = useState<number>(0);
  const [milkType, setMilkType] = useState<'formula' | 'leite_materno'>('formula');
  const [feeling, setFeeling] = useState<string>('Amamentação tranquila');
  const [notes, setNotes] = useState<string>('');

  // Tesler: sugere o último volume da mamadeira e o lado oposto ao da última mamada.
  const [sideHint, setSideHint] = useState<ReturnType<typeof getSuggestedBreastSide>>(null);
  const [lastOfferedMl, setLastOfferedMl] = useState<number | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    setSideHint(getSuggestedBreastSide());
    const last = getLastOfferedMl();
    setLastOfferedMl(last);
    setOfferedMl(last ?? 150);
  }, [isOpen]);

  // Live timer for active side
  const [activeSide, setActiveSide] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (activeSide === 'left') {
      interval = setInterval(() => {
        setLeftMinutes((prev) => prev + 1);
      }, 1000);
    } else if (activeSide === 'right') {
      interval = setInterval(() => {
        setRightMinutes((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeSide]);

  const safeLeftover = Math.min(offeredMl, Math.max(0, leftoverMl));
  const consumedMl = Math.max(0, offeredMl - safeLeftover);
  const consumedPercentage = offeredMl > 0 ? Math.round((consumedMl / offeredMl) * 100) : 0;

  const handleSave = () => {
    onSave({
      mode,
      leftMinutes: mode === 'peito' ? Math.max(1, leftMinutes) : undefined,
      rightMinutes: mode === 'peito' ? Math.max(0, rightMinutes) : undefined,
      formulaMl: mode === 'formula' ? consumedMl : undefined,
      offeredMl: mode === 'formula' ? offeredMl : undefined,
      leftoverMl: mode === 'formula' ? safeLeftover : undefined,
      consumedMl: mode === 'formula' ? consumedMl : undefined,
      consumedPercentage: mode === 'formula' ? consumedPercentage : undefined,
      milkType: mode === 'formula' ? milkType : undefined,
      feeling,
      notes,
    });
    onClose();
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrar Amamentação"
      subtitle="Hoje · Agora"
      headerIcon="🤱"
      footer={
        <Button variant="primary" size="lg" fullWidth onClick={handleSave}>
          {mode === 'peito'
            ? `Salvar Amamentação (${leftMinutes + rightMinutes} min)`
            : `Registrar Mamadeira (${consumedMl}ml bebidos - ${consumedPercentage}%)`}
        </Button>
      }
    >
      {/* Activity Heading */}
      <section className="flex items-center space-x-3.5 pt-1">
        <div className="w-12 h-12 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)]/80 border border-[var(--color-border)]/60 flex items-center justify-center text-[var(--color-accent-fg)]">
          <Baby className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)] leading-tight">Amamentação</h3>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
            Como foi a nutrição {baby.withArticleDe}?
          </p>
        </div>
      </section>

      {/* Mode Selector via AntD Selector */}
      <section>
        <Selector
          options={[
            { label: 'Peito (Timer)', value: 'peito' },
            { label: 'Mamadeira / Fórmula', value: 'formula' },
          ]}
          value={[mode]}
          onChange={(v) => {
            if (v.length > 0) setMode(v[0] as FeedingMode);
          }}
          style={{
            '--color': 'var(--color-secondary)',
            '--checked-color': 'var(--color-accent)',
            '--checked-text-color': 'var(--color-accent-text)',
            '--border-radius': 'var(--app-button-radius)',
            '--border': '1px solid var(--color-border)',
            '--padding': '8px 12px',
          }}
        />
      </section>

      {/* Mode === 'peito': Circular Timers */}
      {mode === 'peito' ? (
        <>
          <section className="pt-1 space-y-3">
            <div className="flex justify-between items-center px-4">
              <SideLabel label="Lado Esquerdo" suggested={sideHint?.suggested === 'esquerdo'} />
              <SideLabel label="Lado Direito" suggested={sideHint?.suggested === 'direito'} />
            </div>

            <div className="flex justify-between items-center px-2">
              {/* Left Circle & Timer Button */}
              <button
                type="button"
                onClick={() => setActiveSide(activeSide === 'left' ? null : 'left')}
                className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer ${
                  activeSide === 'left'
                    ? 'bg-[var(--color-accent)] text-[var(--color-card-text)] ring-4 ring-purple-300 shadow-xl scale-105 animate-pulse'
                    : 'bg-[var(--color-secondary)] border-2 border-[var(--color-border)] text-[var(--color-card-text)]/80 hover:border-[var(--color-accent)]'
                }`}
              >
                <span className="text-3xl font-black font-mono tracking-tight">{leftMinutes}</span>
                <span className="text-xs font-bold opacity-80 mt-0.5">
                  {activeSide === 'left' ? 'Amamentando ●' : 'min (tocar)'}
                </span>
              </button>

              {/* Switch side arrow */}
              <button
                type="button"
                onClick={() => {
                  const temp = leftMinutes;
                  setLeftMinutes(rightMinutes);
                  setRightMinutes(temp);
                }}
                title="Alternar minutos de lado"
                className="text-[var(--color-card-text)]/80 hover:text-[var(--color-accent-fg)] transition p-2 cursor-pointer"
              >
                <ArrowLeftRight className="w-5 h-5 stroke-[2.2]" />
              </button>

              {/* Right Circle & Timer Button */}
              <button
                type="button"
                onClick={() => setActiveSide(activeSide === 'right' ? null : 'right')}
                className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer ${
                  activeSide === 'right'
                    ? 'bg-[var(--color-accent)] text-[var(--color-card-text)] ring-4 ring-purple-300 shadow-xl scale-105 animate-pulse'
                    : 'bg-[var(--color-secondary)] border-2 border-[var(--color-border)] text-[var(--color-card-text)]/80 hover:border-[var(--color-accent)]'
                }`}
              >
                <span className="text-3xl font-black font-mono tracking-tight">{rightMinutes}</span>
                <span className="text-xs font-bold opacity-80 mt-0.5">
                  {activeSide === 'right' ? 'Amamentando ●' : 'min (tocar)'}
                </span>
              </button>
            </div>

            {/* AntD Buttons for Counter Adjustment */}
            <div className="flex justify-between items-center px-4 sm:px-6">
              <div className="flex items-center space-x-2">
                <IconButton
                  variant="secondary"
                  aria-label="Diminuir 1 minuto no peito esquerdo"
                  onClick={() => setLeftMinutes((prev) => Math.max(0, prev - 1))}
                  className="text-[var(--color-accent-fg)]"
                >
                  <Minus className="w-4 h-4" />
                </IconButton>
                <IconButton
                  variant="secondary"
                  aria-label="Aumentar 1 minuto no peito esquerdo"
                  onClick={() => setLeftMinutes((prev) => prev + 1)}
                  className="text-[var(--color-accent-fg)]"
                >
                  <Plus className="w-4 h-4" />
                </IconButton>
              </div>

              <div className="flex items-center space-x-2">
                <IconButton
                  variant="secondary"
                  aria-label="Diminuir 1 minuto no peito direito"
                  onClick={() => setRightMinutes((prev) => Math.max(0, prev - 1))}
                  className="text-[var(--color-accent-fg)]"
                >
                  <Minus className="w-4 h-4" />
                </IconButton>
                <IconButton
                  variant="secondary"
                  aria-label="Aumentar 1 minuto no peito direito"
                  onClick={() => setRightMinutes((prev) => prev + 1)}
                  className="text-[var(--color-accent-fg)]"
                >
                  <Plus className="w-4 h-4" />
                </IconButton>
              </div>
            </div>
          </section>

          {/* Total Duration Card */}
          <section className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <Clock className="w-4 h-4 text-[var(--color-accent-fg)]" />
              <span className="text-sm font-semibold text-[var(--color-card-text)]/80">Tempo Total</span>
            </div>
            <span className="text-base font-black text-[var(--color-card-text)] tracking-tight">{leftMinutes + rightMinutes} min</span>
          </section>
        </>
      ) : (
        /* Mode === 'formula': Mamadeira */
        <section className="space-y-3.5 pt-1">
          {/* Milk Type Selector */}
          <Selector
            options={[
              { label: 'Fórmula infantil', value: 'formula' },
              { label: 'Leite materno', value: 'leite_materno' },
            ]}
            value={[milkType]}
            onChange={(v) => {
              if (v.length > 0) setMilkType(v[0] as 'formula' | 'leite_materno');
            }}
            style={{
              '--color': 'var(--color-secondary)',
              '--checked-color': 'var(--color-accent)',
              '--checked-text-color': 'var(--color-accent-text)',
              '--border-radius': 'var(--app-button-radius)',
              '--border': '1px solid var(--color-border)',
            }}
          />

          {/* SECTION 1: Quanto você ofertou */}
          <div className="bg-[var(--color-secondary)]/90 rounded-[var(--app-card-radius)] border border-[var(--color-border)]/80 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[var(--color-accent-fg)]">
                1. Quanto você ofertou?
              </label>
              <span className="text-xs font-bold text-[var(--color-card-text)] font-mono bg-[var(--color-accent)]/50 px-2 py-0.5 rounded-lg border border-[var(--color-accent)]/30">
                {offeredMl} ml
              </span>
            </div>

            <div className="flex items-center justify-between bg-[var(--color-secondary)]/80 rounded-xl p-2.5">
              <IconButton
                  variant="secondary"
                  aria-label="Diminuir 10 ml oferecidos"
                  onClick={() => setOfferedMl((prev) => Math.max(10, prev - 10))}
                  className="text-[var(--color-accent-fg)]"
                >
                  <Minus className="w-4 h-4" />
                </IconButton>
              <div className="text-center">
                <span className="text-2xl font-black text-[var(--color-card-text)] font-mono">{offeredMl}</span>
                <span className="text-xs font-bold text-[var(--color-accent-fg)] ml-1">ml</span>
                {lastOfferedMl !== null && offeredMl === lastOfferedMl && (
                  <span className="block text-caption text-[var(--color-card-text)]/80">igual à última mamadeira</span>
                )}
              </div>
              <IconButton
                  variant="secondary"
                  aria-label="Aumentar 10 ml oferecidos"
                  onClick={() => setOfferedMl((prev) => prev + 10)}
                  className="text-[var(--color-accent-fg)]"
                >
                  <Plus className="w-4 h-4" />
                </IconButton>
            </div>

            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
              {FORMULA_PRESETS.map((vol) => (
                <button
                  key={`modal-offered-${vol}`}
                  type="button"
                  onClick={() => setOfferedMl(vol)}
                  className={`py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    offeredMl === vol
                      ? 'bg-[var(--color-accent)] text-[var(--color-card-text)]'
                      : 'bg-[var(--color-secondary)] text-[var(--color-card-text)]/80 hover:bg-[var(--color-secondary)]'
                  }`}
                >
                  {vol}ml
                </button>
              ))}
            </div>
          </div>

          {/* SECTION 2: Quanto sobrou na mamadeira */}
          <div className="bg-[var(--color-secondary)]/90 rounded-[var(--app-card-radius)] border border-[var(--color-accent)]/30 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[var(--color-accent-fg)]">
                2. Quanto sobrou na mamadeira?
              </label>
              <span className="text-xs font-bold text-[var(--color-card-text)] font-mono bg-[var(--color-accent)]/50 px-2 py-0.5 rounded-lg border border-[var(--color-accent)]/30">
                {safeLeftover} ml
              </span>
            </div>

            <div className="flex items-center justify-between bg-[var(--color-secondary)]/80 rounded-xl p-2.5">
              <IconButton
                  variant="secondary"
                  aria-label="Diminuir 5 ml de sobra"
                  onClick={() => setLeftoverMl((prev) => Math.max(0, prev - 5))}
                  className="text-[var(--color-accent-fg)]"
                >
                  <Minus className="w-4 h-4" />
                </IconButton>
              <div className="text-center">
                <span className="text-2xl font-black text-[var(--color-card-text)] font-mono">{safeLeftover}</span>
                <span className="text-xs font-bold text-[var(--color-accent-fg)] ml-1">ml</span>
                <span className="block text-xs text-[var(--color-card-text)]/80">
                  {safeLeftover === 0 ? 'Tomou tudo!' : 'sobra'}
                </span>
              </div>
              <IconButton
                  variant="secondary"
                  aria-label="Aumentar 5 ml de sobra"
                  onClick={() => setLeftoverMl((prev) => Math.min(offeredMl, prev + 5))}
                  className="text-[var(--color-accent-fg)]"
                >
                  <Plus className="w-4 h-4" />
                </IconButton>
            </div>

            <div className="grid grid-cols-4 gap-1.5 pt-0.5">
              {LEFTOVER_PRESETS.map((vol) => (
                <button
                  key={`modal-leftover-${vol}`}
                  type="button"
                  onClick={() => setLeftoverMl(vol)}
                  className={`py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    safeLeftover === vol
                      ? 'bg-[var(--color-accent)] text-[var(--color-card-text)]'
                      : 'bg-[var(--color-secondary)] text-[var(--color-card-text)]/80 hover:bg-[var(--color-secondary)]'
                  }`}
                >
                  {vol === 0 ? '0 (Tudo)' : `${vol}ml`}
                </button>
              ))}
            </div>
          </div>

          {/* Real-time Calculation Summary */}
          <div className="bg-[var(--color-accent)]/40 border border-[var(--color-accent)]/40 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--color-card-text)] flex items-center gap-1.5">
                <span>🍼 Ingerido pelo bebê:</span>
                <span className="text-[var(--color-accent-fg)] font-extrabold text-sm font-mono">{consumedMl} ml</span>
                <span className="text-[var(--color-accent-fg)] text-xs">({consumedPercentage}%)</span>
              </span>
              {safeLeftover === 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[var(--color-success)]/20 text-[var(--color-success-fg)] text-xs font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  100%
                </span>
              )}
            </div>

            <div className="w-full bg-[var(--color-dominant)]/40 h-2 rounded-full overflow-hidden border border-[var(--color-border)]/10">
              <div
                className="h-full bg-[var(--color-accent)] transition-all duration-300"
                style={{ width: `${Math.min(100, consumedPercentage)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--color-card-text)]/80">
              <span>Ofertado: <b className="text-[var(--color-card-text)]/80">{offeredMl}ml</b></span>
              <span>Sobrou: <b className="text-[var(--color-card-text)]/80">{safeLeftover}ml</b></span>
              <span>Bebido: <b className="text-[var(--color-success-fg)]">{consumedMl}ml</b></span>
            </div>
          </div>
        </section>
      )}

      {/* Observations via AntD TextArea */}
      <section className="space-y-2.5 pt-1">
        <h4 className="text-sm font-semibold text-[var(--color-text-secondary)]">Observações (opcional)</h4>
        <div className="bg-[var(--color-secondary)]/80 border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-2">
          <TextArea
            value={notes}
            onChange={(val) => setNotes(val)}
            placeholder="Como foi a amamentação?"
            rows={2}
            autoSize={{ minRows: 2, maxRows: 4 }}
            style={{
              '--color': 'var(--color-text-primary)',
              '--placeholder-color': 'var(--color-text-muted)',
              '--font-size': '14px',
              backgroundColor: 'transparent',
            }}
          />
        </div>

        {/* Feelings Selector via AntD Selector */}
        <Selector
          options={[
            { label: '❤️ Tranquila', value: 'Amamentação tranquila' },
            { label: '😵 Distraída', value: 'Distraída' },
            { label: '😢 Com dor', value: 'Com dor' },
          ]}
          value={[feeling]}
          onChange={(v) => {
            if (v.length > 0) setFeeling(v[0]);
          }}
          style={{
            '--color': 'var(--color-secondary)',
            '--checked-color': 'var(--color-accent)',
            '--checked-text-color': 'var(--color-accent-text)',
            '--border-radius': 'var(--app-button-radius)',
            '--border': '1px solid var(--color-border)',
            '--padding': '6px 10px',
          }}
        />
      </section>
    </BaseModal>
  );
};

/** Rótulo do lado; marca o lado sugerido (oposto ao da última mamada). */
const SideLabel: React.FC<{ label: string; suggested: boolean }> = ({ label, suggested }) => (
  <span className="flex flex-col items-center gap-0.5">
    <span className="text-xs font-bold text-[var(--color-accent-fg)] tracking-wide">{label}</span>
    {/* O espaço do selo é sempre reservado, para os dois lados ficarem alinhados. */}
    <span
      aria-hidden={!suggested}
      className={`text-caption font-bold uppercase tracking-wider px-1.5 rounded-full bg-[var(--color-accent)]/15 text-[var(--color-accent-fg)] ${suggested ? '' : 'invisible'}`}
      title={suggested ? 'A última mamada foi só no outro lado' : undefined}
    >
      Comece por aqui
    </span>
  </span>
);
