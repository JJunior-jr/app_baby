import React, { useState, useEffect } from 'react';
import { DraftNotice } from '../ui';
import { useDraftState, clearDraft } from '../../hooks/useDraftState';
import {
  Sun,
  Moon,
  ArrowRight,
  CheckCircle2,
  Clock,
  Frown,
  Meh,
  Smile,
  Sparkles,
  CloudDrizzle,
  Tv,
  Waves,
  Heart,
  Fan,
  Leaf,
  ChevronRight,
} from 'lucide-react';
import { isDaytimeInBrazil, getBrazilTimeString } from '../../services/brazilTime';
import { whiteNoiseService, WhiteNoiseId, WhiteNoiseTrack } from '../../services/whiteNoiseAudio';
import { WhiteNoisePlaylistModal } from './WhiteNoisePlaylistModal';
import { BaseModal } from './BaseModal';
import { useAppStore } from '../../services/store';
import { resolveBabyProfile } from '../../utils/babyName';

function getActiveSleepStartMs(): number | null {
  try {
    const saved = localStorage.getItem('babyjohn_active_sleep_start');
    if (!saved) return null;
    const parsed = parseInt(saved, 10);
    return !isNaN(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function parseTimeTodayToTimestamp(timeStr: string): number {
  const [hh, mm] = timeStr.split(':').map((n) => parseInt(n, 10));
  if (isNaN(hh) || isNaN(mm)) return Date.now();
  const d = new Date();
  d.setHours(hh, mm, 0, 0);
  if (d.getTime() > Date.now() + 60_000) {
    d.setDate(d.getDate() - 1);
  }
  return d.getTime();
}

interface SleepModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    sleepType: 'noturno' | 'soneca';
    startTime: string;
    endTime?: string;
    isInProgress: boolean;
    quality: 'ruim' | 'regular' | 'bom' | 'excelente';
    notes?: string;
  }) => void;
}

const renderWhiteNoiseIcon = (trackId: WhiteNoiseId, className = 'w-5 h-5') => {
  switch (trackId) {
    case 'white':
      return <Tv className={className} />;
    case 'ocean':
      return <Waves className={className} />;
    case 'womb':
      return <Heart className={className} />;
    case 'fan':
      return <Fan className={className} />;
    case 'breeze':
      return <Leaf className={className} />;
    case 'rain':
    default:
      return <CloudDrizzle className={className} />;
  }
};

export const SleepModal: React.FC<SleepModalProps> = ({ isOpen, onClose, onSave }) => {
  const currentUser = useAppStore((s) => s.currentUser);
  const onboardingState = useAppStore((s) => s.onboardingState);
  const baby = resolveBabyProfile(currentUser, onboardingState);
  const [sleepType, setSleepType] = useState<'noturno' | 'soneca'>(() =>
    isDaytimeInBrazil() ? 'soneca' : 'noturno'
  );
  const [startTime, setStartTime] = useState(() => getBrazilTimeString());
  const [endTime, setEndTime] = useState(() => getBrazilTimeString());
  const [isInProgress, setIsInProgress] = useState<boolean>(false);
  const [isRegisteredGreen, setIsRegisteredGreen] = useState<boolean>(false);
  const [quality, setQuality] = useState<'ruim' | 'regular' | 'bom' | 'excelente'>('bom');
  const [notes, setNotes, notesDraft] = useDraftState('sono', 'notes');
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);
  const [isPlayingWhiteNoise, setIsPlayingWhiteNoise] = useState(() => whiteNoiseService.isPlaying());
  const [currentTrack, setCurrentTrack] = useState<WhiteNoiseTrack>(() =>
    whiteNoiseService.getCurrentTrack()
  );

  useEffect(() => {
    if (isOpen) {
      const activeStartMs = getActiveSleepStartMs();
      if (activeStartMs) {
        const activeDate = new Date(activeStartMs);
        setSleepType(isDaytimeInBrazil(activeDate) ? 'soneca' : 'noturno');
        setStartTime(getBrazilTimeString(activeDate));
        setEndTime(getBrazilTimeString());
        setIsInProgress(true);
      } else {
        const now = getBrazilTimeString();
        setSleepType(isDaytimeInBrazil() ? 'soneca' : 'noturno');
        setStartTime(now);
        setEndTime(now);
        setIsInProgress(false);
      }
      setIsRegisteredGreen(false);
    }
    const handleSoundState = () => {
      setIsPlayingWhiteNoise(whiteNoiseService.isPlaying());
      setCurrentTrack(whiteNoiseService.getCurrentTrack());
    };
    const unsub = whiteNoiseService.subscribe(handleSoundState);
    handleSoundState();
    return () => unsub();
  }, [isOpen]);

  const handleSave = () => {
    setIsRegisteredGreen(true);
    if (isInProgress) {
      const startMs = parseTimeTodayToTimestamp(startTime);
      try {
        localStorage.setItem('babyjohn_active_sleep_start', String(startMs));
      } catch {}
      window.dispatchEvent(
        new CustomEvent('babyjohn:sleep-sync', { detail: { isSleeping: true, startMs } })
      );
    } else {
      try {
        localStorage.removeItem('babyjohn_active_sleep_start');
      } catch {}
      window.dispatchEvent(
        new CustomEvent('babyjohn:sleep-sync', { detail: { isSleeping: false, startMs: 0 } })
      );
    }
    setTimeout(() => {
      onSave({
        sleepType,
        startTime,
        endTime: isInProgress ? undefined : endTime,
        isInProgress,
        quality,
        notes,
      });
      clearDraft('sono');
      notesDraft.reset();
      onClose();
    }, 450);
  };

  const qualityOptions: Array<{
    id: 'ruim' | 'regular' | 'bom' | 'excelente';
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
  }> = [
    { id: 'ruim', label: 'Ruim', Icon: Frown, iconColor: 'text-[var(--color-danger-fg)]' },
    { id: 'regular', label: 'Regular', Icon: Meh, iconColor: 'text-[var(--color-warning-fg)]' },
    { id: 'bom', label: 'Bom', Icon: Smile, iconColor: 'text-[var(--color-success-fg)]' },
    { id: 'excelente', label: 'Excelente', Icon: Sparkles, iconColor: 'text-[var(--color-accent-fg)]' },
  ];

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={sleepType === 'soneca' ? 'Registrar Soneca' : 'Registrar Sono'}
      subtitle={`Hoje · ${startTime}`}
      headerIcon={
        <div className="w-8 h-8 rounded-lg bg-[var(--color-secondary)] border border-[var(--color-border)] flex items-center justify-center">
          {sleepType === 'soneca' ? (
            <Sun className="w-4 h-4 text-amber-300" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-300" />
          )}
        </div>
      }
      footer={
        <button
          type="button"
          onClick={handleSave}
          className={`w-full py-3.5 font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] cursor-pointer ${
            isRegisteredGreen || isInProgress
              ? 'bg-[var(--color-success)] hover:bg-[var(--color-success)] text-[var(--color-on-success)] border border-[var(--color-success)]/50'
              : 'hover:opacity-95'
          }`}
          style={{
            borderRadius: 'var(--app-button-radius)',
            ...(isRegisteredGreen || isInProgress
              ? {}
              : {
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                }),
          }}
        >
          {isRegisteredGreen || isInProgress ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[var(--color-card-text)] shrink-0" />
              <span>
                Registrado como {sleepType === 'soneca' ? 'Soneca' : 'Sono'} em Andamento
              </span>
            </>
          ) : (
            <>
              {sleepType === 'soneca' ? (
                <Sun className="w-4 h-4 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 shrink-0" />
              )}
              <span>
                Registrar {sleepType === 'soneca' ? 'Soneca Finalizada' : 'Sono Finalizado'}
              </span>
            </>
          )}
        </button>
      }
    >
      {/* Section Header with Standard Icon */}
      <section className="flex items-center gap-3.5 pt-1">
        <div className="w-12 h-12 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)] border border-[var(--color-border)] flex items-center justify-center shrink-0">
          {sleepType === 'soneca' ? (
            <Sun className="w-6 h-6 text-amber-300" />
          ) : (
            <Moon className="w-6 h-6 text-indigo-300" />
          )}
        </div>
        <div className="min-w-0">
          <h3 className="text-xl font-bold text-[var(--color-text-primary)] tracking-tight leading-tight">
            {sleepType === 'soneca' ? 'Soneca' : 'Sono'}
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)] font-medium mt-0.5">
            {isInProgress
              ? `Início d${sleepType === 'soneca' ? 'a soneca' : 'o sono'} registrado (em andamento)`
              : `Registrar período de descanso ${baby.withArticleDe}`}
          </p>
        </div>
      </section>

      {/* Toggle Selector: Sono Noturno vs Soneca */}
      <section className="bg-[var(--color-secondary)] p-1 rounded-[var(--app-card-radius)] flex items-center gap-1 border border-[var(--color-border)]">
        <button
          type="button"
          onClick={() => setSleepType('noturno')}
          className={`flex-1 py-2.5 px-3 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            sleepType === 'noturno'
              ? 'bg-[var(--color-dominant)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-xs'
              : 'text-[var(--color-card-text)] opacity-80 hover:opacity-100 border border-transparent'
          }`}
        >
          <Moon className={`w-4 h-4 ${sleepType === 'noturno' ? 'text-indigo-400' : 'opacity-70'}`} />
          <span>Sono noturno</span>
        </button>

        <button
          type="button"
          onClick={() => setSleepType('soneca')}
          className={`flex-1 py-2.5 px-3 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            sleepType === 'soneca'
              ? 'bg-[var(--color-dominant)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-xs'
              : 'text-[var(--color-card-text)] opacity-80 hover:opacity-100 border border-transparent'
          }`}
        >
          <Sun className={`w-4 h-4 ${sleepType === 'soneca' ? 'text-amber-400' : 'opacity-70'}`} />
          <span>Soneca</span>
        </button>
      </section>

      {/* Time Cards: Início -> Fim */}
      <section className="flex items-center gap-3">
        <div className="flex-1 bg-[var(--color-secondary)] rounded-[var(--app-card-radius)] p-3.5 border border-[var(--color-border)] text-[var(--color-card-text)]">
          <span className="text-xs font-semibold opacity-75 flex items-center gap-1.5 mb-1">
            <Clock className="w-3 h-3" />
            <span>Início</span>
          </span>
          <input
            type="time"
            aria-label="Horário de início"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full bg-transparent text-xl sm:text-2xl font-extrabold tracking-tight leading-none mb-1 font-mono text-[var(--color-card-text)] focus:outline-none cursor-pointer"
          />
          <span className="text-xs font-medium opacity-75">Hoje</span>
        </div>

        <div className="text-[var(--color-text-secondary)] flex items-center justify-center px-0.5">
          <ArrowRight className="w-4 h-4 stroke-[2.2]" />
        </div>

        <div className={`flex-1 bg-[var(--color-secondary)] rounded-[var(--app-card-radius)] p-3.5 border border-[var(--color-border)] text-[var(--color-card-text)] ${isInProgress ? 'opacity-65' : ''}`}>
          <span className="text-xs font-semibold opacity-75 flex items-center gap-1.5 mb-1">
            <Clock className="w-3 h-3" />
            <span>Fim</span>
          </span>
          {isInProgress ? (
            <div className="text-base sm:text-lg font-extrabold tracking-tight leading-tight mb-1 font-mono">
              Em andamento
            </div>
          ) : (
            <input
              type="time"
              aria-label="Horário de término"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full bg-transparent text-xl sm:text-2xl font-extrabold tracking-tight leading-none mb-1 font-mono text-[var(--color-card-text)] focus:outline-none cursor-pointer"
            />
          )}
          <span className="text-xs font-medium opacity-75">
            {isInProgress ? 'Sono ativo' : 'Hoje'}
          </span>
        </div>
      </section>

      {/* Em andamento Switch Toggle */}
      <section className="bg-[var(--color-secondary)] rounded-[var(--app-card-radius)] px-4 py-3 flex items-center justify-between border border-[var(--color-border)] text-[var(--color-card-text)]">
        <div className="flex items-center gap-2.5">
          {sleepType === 'soneca' ? (
            <Sun className="w-4 h-4 text-amber-300 shrink-0" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-300 shrink-0" />
          )}
          <span className="text-sm font-semibold">
            Em andamento (dormindo agora)
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isInProgress}
          onClick={() => setIsInProgress(!isInProgress)}
          className={`w-12 h-6 rounded-full p-0.5 border flex items-center transition-colors cursor-pointer shrink-0 ${
            isInProgress ? 'bg-[var(--color-success)] border-[var(--color-success)]' : 'bg-[var(--color-dominant)] border-[var(--color-border)]'
          }`}
        >
          <div
            className={`w-5 h-5 bg-[var(--color-secondary)] rounded-full shadow-md transition-transform ${
              isInProgress ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </section>

      {/* Qualidade do sono */}
      <section>
        <h4 className="text-sm font-bold text-[var(--color-text-primary)] mb-2.5">Qualidade do sono</h4>
        <div className="grid grid-cols-4 gap-2">
          {qualityOptions.map(({ id, label, Icon, iconColor }) => {
            const isSelected = quality === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setQuality(id)}
                className={`rounded-xl py-3 px-1.5 flex flex-col items-center justify-center gap-1.5 border transition-all active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-text-primary)] shadow-xs'
                    : 'bg-[var(--color-secondary)] border-[var(--color-border)] text-[var(--color-card-text)] hover:opacity-90'
                }`}
              >
                <Icon className={`w-5 h-5 ${isSelected ? iconColor : 'opacity-70'}`} />
                <span className={`text-xs font-semibold ${isSelected ? 'font-bold' : ''}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Ruído Branco & Playlist */}
      <section>
        <div
          onClick={() => setIsPlaylistModalOpen(true)}
          className={`p-3.5 rounded-xl border flex items-center justify-between gap-2.5 cursor-pointer transition active:scale-[0.99] bg-[var(--color-secondary)] text-[var(--color-card-text)] ${
            isPlayingWhiteNoise
              ? 'border-[var(--color-danger)]/50'
              : 'border-[var(--color-border)] hover:opacity-95'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                isPlayingWhiteNoise
                  ? 'bg-[var(--color-danger)]/15 border-[var(--color-danger)]/35 text-[var(--color-danger-fg)]'
                  : 'bg-[var(--color-dominant)]/15 border-[var(--color-border)] text-[var(--color-accent-fg)]'
              }`}
            >
              {renderWhiteNoiseIcon(isPlayingWhiteNoise ? currentTrack.id : 'rain', 'w-5 h-5')}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold truncate">
                  Ruído Branco & Playlist
                </span>
                {isPlayingWhiteNoise && (
                  <span className="text-caption px-1.5 py-0.5 rounded bg-[var(--color-success)]/20 text-[var(--color-success-fg)] font-bold uppercase shrink-0">
                    Tocando
                  </span>
                )}
              </div>
              <p className="text-xs opacity-75 truncate mt-0.5">
                {isPlayingWhiteNoise
                  ? `${currentTrack.name} · Toque para ajustar`
                  : 'Escolha entre 6 ruídos calmantes para o sono'}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-[var(--color-dominant)]/20 border border-[var(--color-border)] flex items-center gap-1 shrink-0">
            <span>{isPlayingWhiteNoise ? 'Ajustar' : 'Escolher'}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-75" />
          </span>
        </div>
      </section>

      {/* Observações */}
      <section className="space-y-2">
        <h4 className="text-sm font-bold text-[var(--color-text-primary)]">Observações (opcional)</h4>
        <div className="w-full bg-[var(--color-secondary)] rounded-[var(--app-card-radius)] border border-[var(--color-border)] p-3.5 min-h-[80px] focus-within:border-[var(--color-accent)] transition-colors">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={`Como foi o sono ${baby.withArticleDe}?`}
            rows={2}
            className="w-full h-full bg-transparent text-sm text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/60 focus:outline-none resize-none"
          />
        </div>
        {notesDraft.restored && <DraftNotice onDiscard={notesDraft.reset} />}
      </section>

      {/* White Noise Playlist Modal */}
      <WhiteNoisePlaylistModal
        isOpen={isPlaylistModalOpen}
        onClose={() => setIsPlaylistModalOpen(false)}
      />
    </BaseModal>
  );
};
