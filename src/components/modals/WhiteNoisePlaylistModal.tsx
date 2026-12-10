import { createPortal } from 'react-dom';
import React, { useEffect, useState } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Volume1,
  Clock,
  Sparkles,
  Info,
  SkipBack,
  SkipForward,
  Smartphone,
  CloudDrizzle,
  CloudRain,
  Tv,
  Waves,
  Heart,
  Fan,
  Leaf,
} from 'lucide-react';
import {
  whiteNoiseService,
  WHITE_NOISE_TRACKS,
  WhiteNoiseId,
  WhiteNoiseTrack,
} from '../../services/whiteNoiseAudio';

interface WhiteNoisePlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TIMER_OPTIONS = [
  { label: 'Contínuo', minutes: null },
  { label: '15m', minutes: 15 },
  { label: '30m', minutes: 30 },
  { label: '45m', minutes: 45 },
  { label: '60m', minutes: 60 },
];

const renderTrackIcon = (trackId: WhiteNoiseId, className = 'w-5 h-5') => {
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

export const WhiteNoisePlaylistModal: React.FC<WhiteNoisePlaylistModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(() => whiteNoiseService.isPlaying());
  const [currentTrack, setCurrentTrack] = useState<WhiteNoiseTrack>(() =>
    whiteNoiseService.getCurrentTrack()
  );
  const [volume, setVolume] = useState<number>(() => whiteNoiseService.getVolume());
  const [timerMinutes, setTimerMinutes] = useState<number | null>(() =>
    whiteNoiseService.getTimerMinutes()
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(() =>
    whiteNoiseService.getRemainingTimerSeconds()
  );

  // Sync state with audio engine
  useEffect(() => {
    const updateState = () => {
      setIsPlaying(whiteNoiseService.isPlaying());
      setCurrentTrack(whiteNoiseService.getCurrentTrack());
      setVolume(whiteNoiseService.getVolume());
      setTimerMinutes(whiteNoiseService.getTimerMinutes());
      setRemainingSeconds(whiteNoiseService.getRemainingTimerSeconds());
    };

    const unsubscribe = whiteNoiseService.subscribe(updateState);
    updateState();

    const interval = setInterval(() => {
      setRemainingSeconds(whiteNoiseService.getRemainingTimerSeconds());
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTogglePlay = (trackId?: WhiteNoiseId) => {
    whiteNoiseService.togglePlay(trackId);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    whiteNoiseService.setVolume(val);
  };

  const handleSelectTimer = (minutes: number | null) => {
    whiteNoiseService.setTimer(minutes);
  };

  const formatRemainingTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return createPortal(

    <div className="font-sans contents">
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--color-dominant)]/80 backdrop-blur-sm transition-all p-0 sm:p-4">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Main Bottom Sheet / Modal Card */}
      <section
        aria-labelledby="whitenoise-playlist-title"
        aria-modal="true"
        role="dialog"
        className="relative w-full max-w-[480px] bg-[var(--color-dominant)] text-[var(--color-text-primary)] rounded-t-[32px] sm:rounded-3xl pt-3 pb-6 px-5 z-10 shadow-2xl border-t sm:border border-[var(--color-border)] max-h-[92vh] flex flex-col no-scrollbar animate-in slide-in-from-bottom-6 duration-200"
      >
        {/* Drag handle on mobile */}
        <div className="w-12 h-1.5 bg-[var(--color-border)] rounded-full mx-auto mb-2.5 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border)]">
          <div className="flex items-center space-x-3">
            <div className="relative w-10 h-10 rounded-2xl bg-[var(--color-accent-subtle)] border border-[var(--color-accent-subtle-border)] flex items-center justify-center text-[var(--color-accent-fg)]">
              <CloudRain className="w-5 h-5" />
              {isPlaying && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[var(--color-danger)] animate-ping" />
              )}
            </div>
            <div>
              <h2
                id="whitenoise-playlist-title"
                className="text-base font-bold text-[var(--color-text-primary)] tracking-tight flex items-center gap-1.5"
              >
                <span>Playlist de Ruído Branco</span>
                <Sparkles className="w-4 h-4 text-[var(--color-warning-fg)]" />
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] font-medium">
                Escolha o som calmante ideal para o bebê dormir
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)] flex items-center justify-center transition active:scale-95 cursor-pointer"
            aria-label="Fechar playlist"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Master Active Sound Bar & Quick Controls */}
        <div className="mt-3.5 p-3 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)] border border-[var(--color-border)] shadow-md text-[var(--color-card-text)]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center space-x-2.5 min-w-0 flex-1">
              <div className={`w-9 h-9 rounded-xl bg-[var(--color-dominant)]/50 border border-[var(--color-border)] flex items-center justify-center shrink-0 ${currentTrack.color}`}>
                {renderTrackIcon(currentTrack.id, 'w-4 h-4')}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[var(--color-card-text)] truncate">
                    {currentTrack.name}
                  </span>
                  {isPlaying && (
                    <span className="text-caption px-1.5 py-0.5 rounded-md bg-[var(--color-success)]/20 text-[var(--color-success-fg)] font-bold tracking-wider uppercase flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)] animate-pulse" />
                      Tocando
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--color-card-text)]/70 truncate">
                  {currentTrack.tag}
                </p>
              </div>
            </div>

            {/* Player controls */}
            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                type="button"
                onClick={() => whiteNoiseService.playPreviousTrack()}
                title="Som anterior"
                className="w-8 h-8 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 text-[var(--color-card-text)] flex items-center justify-center transition active:scale-95 cursor-pointer"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => handleTogglePlay()}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center space-x-1.5 transition active:scale-95 cursor-pointer shadow-md ${
                  isPlaying
                    ? 'bg-[var(--color-danger)] text-[var(--color-card-text)] hover:bg-[var(--color-danger)]'
                    : 'bg-[var(--color-accent)] text-[var(--color-card-text)]/80 hover:bg-[var(--color-accent)] font-extrabold'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Ouvir</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => whiteNoiseService.playNextTrack()}
                title="Próximo som"
                className="w-8 h-8 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 text-[var(--color-card-text)] flex items-center justify-center transition active:scale-95 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Volume Slider & Timer Controls */}
          <div className="mt-3 pt-2.5 border-t border-[var(--color-border)] space-y-2.5">
            {/* Background playback status */}
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-[var(--color-dominant)] border border-[var(--color-border)] text-xs">
              <div className="flex items-center space-x-1.5 text-[var(--color-text-primary)]">
                <Smartphone className="w-3.5 h-3.5 shrink-0 text-[var(--color-accent-fg)]" />
                <span className="font-semibold">Segundo plano & Tela de bloqueio ativo</span>
              </div>
              <span className="text-xs text-[var(--color-success-fg)] font-bold">
                ● Media Session
              </span>
            </div>
            {/* Volume */}
            <div className="flex items-center space-x-2.5">
              <button
                type="button"
                onClick={() => whiteNoiseService.setVolume(volume > 0 ? 0 : 0.7)}
                className="text-[var(--color-card-text)]/70 hover:text-[var(--color-card-text)] transition cursor-pointer"
                title={volume === 0 ? 'Ativar som' : 'Silenciar'}
              >
                {volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-[var(--color-danger-fg)]" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-4 h-4 text-[var(--color-card-text)]/80" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[var(--color-accent-fg)]" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={volume}
                onChange={handleVolumeChange}
                className="flex-1 h-1.5 bg-[var(--color-dominant)] rounded-lg appearance-none cursor-pointer accent-[var(--color-accent)]"
                aria-label="Volume do ruído branco"
              />
              <span className="text-xs font-mono text-[var(--color-card-text)]/70 w-8 text-right">
                {Math.round(volume * 100)}%
              </span>
            </div>

            {/* Timer Pills */}
            <div className="flex items-center justify-between gap-1.5 pt-1">
              <div className="flex items-center space-x-1 text-[var(--color-card-text)]/75 text-xs">
                <Clock className="w-3 h-3 text-[var(--color-warning-fg)]" />
                <span>Timer:</span>
                {remainingSeconds !== null && (
                  <span className="text-[var(--color-warning-fg)] font-mono font-bold">
                    ({formatRemainingTime(remainingSeconds)})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {TIMER_OPTIONS.map((opt) => {
                  const isSelected = timerMinutes === opt.minutes;
                  return (
                    <button
                      key={`timer-${opt.label}`}
                      type="button"
                      onClick={() => handleSelectTimer(opt.minutes)}
                      className={`px-2 py-0.5 rounded-lg text-xs font-bold transition cursor-pointer active:scale-95 ${
                        isSelected
                          ? 'bg-[var(--color-warning)] text-[var(--color-card-text)]/80 font-extrabold shadow-xs'
                          : 'bg-[var(--color-dominant)]/60 hover:bg-[var(--color-dominant)] text-[var(--color-card-text)]/75 hover:text-[var(--color-card-text)] border border-[var(--color-border)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Track Playlist (6 options) */}
        <div className="mt-3 flex-1 overflow-y-auto no-scrollbar space-y-2 pr-0.5 max-h-[46vh]">
          <div className="flex items-center justify-between px-1">
            <span className="text-caption font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">
              Escolha uma Opção ({WHITE_NOISE_TRACKS.length} sons):
            </span>
            <span className="text-xs text-[var(--color-accent-fg)]">Toque para trocar</span>
          </div>

          {WHITE_NOISE_TRACKS.map((track) => {
            const isSelected = currentTrack.id === track.id;
            const isCurrentPlaying = isSelected && isPlaying;

            return (
              <div
                key={track.id}
                onClick={() => handleTogglePlay(track.id)}
                className={`p-2.5 min-h-[68px] rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 active:scale-[0.98] ${
                  isSelected
                    ? 'bg-[var(--color-accent-subtle)] border-[var(--color-accent)] shadow-sm text-[var(--color-text-primary)]'
                    : 'bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border-[var(--color-border)] text-[var(--color-card-text)]'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  {/* Track Icon Avatar */}
                  <div
                    className={`w-11 h-11 rounded-[var(--app-card-radius)] flex items-center justify-center shrink-0 border transition-all ${
                      isSelected
                        ? `bg-[var(--color-accent)]/15 border-[var(--color-accent)]/40 shadow-xs ${track.color}`
                        : `bg-[var(--color-dominant)]/50 border-[var(--color-border)] ${track.color}`
                    }`}
                  >
                    {renderTrackIcon(track.id, 'w-5 h-5')}
                  </div>

                  {/* Track Details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <h3
                        className={`text-xs font-bold leading-tight truncate ${
                          isSelected ? 'text-[var(--color-text-primary)]' : 'text-[var(--color-card-text)]'
                        }`}
                      >
                        {track.name}
                      </h3>
                      <span
                        className={`text-caption leading-none px-1.5 py-0.5 rounded font-bold uppercase tracking-normal whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-[var(--color-accent)]/20 text-[var(--color-accent-fg)]'
                            : 'bg-[var(--color-dominant)]/50 text-[var(--color-card-text)]/75'
                        }`}
                      >
                        {track.tag}
                      </span>
                    </div>
                    <p
                      className={`text-xs mt-1 leading-snug line-clamp-1 ${
                        isSelected ? 'text-[var(--color-text-secondary)]' : 'text-[var(--color-card-text)]/70'
                      }`}
                    >
                      {track.description}
                    </p>
                  </div>
                </div>

                {/* Right Action / Visualizer */}
                <div className="flex items-center space-x-2 shrink-0">
                  {isCurrentPlaying ? (
                    <div className="flex items-end space-x-0.5 h-4 px-2 py-0.5 rounded-lg bg-[var(--color-success)]/20 border border-[var(--color-success)]/40">
                      <span className="w-1 h-3 bg-[var(--color-success)] rounded-full animate-pulse" />
                      <span className="w-1 h-4 bg-[var(--color-success)] rounded-full animate-pulse [animation-delay:150ms]" />
                      <span className="w-1 h-2 bg-[var(--color-success)] rounded-full animate-pulse [animation-delay:300ms]" />
                    </div>
                  ) : isSelected ? (
                    <div className="w-7 h-7 rounded-full bg-[var(--color-secondary)]/10 border border-[var(--color-border)]/20 flex items-center justify-center text-[var(--color-card-text)]">
                      <Play className="w-3 h-3 fill-current translate-x-0.5" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[var(--color-dominant)]/40 hover:bg-[var(--color-dominant)] flex items-center justify-center text-[var(--color-card-text)]/70">
                      <Play className="w-3 h-3 fill-current translate-x-0.5" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Helpful Note */}
        <div className="mt-3 pt-2.5 border-t border-[var(--color-border)] flex items-center space-x-2 text-[var(--color-text-secondary)] text-xs">
          <Info className="w-3.5 h-3.5 text-[var(--color-accent-fg)] shrink-0" />
          <p className="leading-tight">
            O som continua tocando mesmo fechando esta janela enquanto o aplicativo estiver aberto.
          </p>
        </div>
      </section>
    </div>

    </div>,

    document.body

  );
};
