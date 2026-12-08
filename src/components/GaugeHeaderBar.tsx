import React, { useEffect, useState } from 'react';
import { Award, CloudRain, List, Share2 } from 'lucide-react';
import { GaugeMode } from './FloatingGaugeSelector';
import { whiteNoiseService, WhiteNoiseTrack } from '../services/whiteNoiseAudio';
import { WhiteNoisePlaylistModal } from './modals/WhiteNoisePlaylistModal';
import { PulsingDot } from './PulsingDot';

interface GaugeHeaderBarProps {
  currentMode?: GaugeMode;
  onSelectMode?: (mode: GaugeMode) => void;
  onSwitchToCardsView: () => void;
  onOpenFamilySharing?: () => void;
  onAdjustSleepSeconds?: (deltaSeconds: number) => void;
  sleepSeconds?: number;
  isSleeping?: boolean;
  onAdjust24hNursingSeconds?: (addedSeconds: number) => void;
  total24hNursingSeconds?: number;
  onAdjustLastDiaperChange?: (minutesAgo: number) => void;
  lastDiaperTimeStr?: string;
  checklistCompletedCount?: number;
  checklistTotalCount?: number;
  checklistDismissed?: boolean;
  onOpenChecklist?: () => void;
}

export const GaugeHeaderBar: React.FC<GaugeHeaderBarProps> = ({
  onSwitchToCardsView,
  onOpenFamilySharing,
  checklistCompletedCount = 0,
  checklistTotalCount = 0,
  checklistDismissed = true,
  onOpenChecklist,
}) => {
  const [isPlayingSound, setIsPlayingSound] = useState(() => whiteNoiseService.isPlaying());
  const [currentTrack, setCurrentTrack] = useState<WhiteNoiseTrack>(() =>
    whiteNoiseService.getCurrentTrack()
  );
  const [isPlaylistOpen, setIsPlaylistOpen] = useState(false);

  useEffect(() => {
    const handleSoundChange = () => {
      setIsPlayingSound(whiteNoiseService.isPlaying());
      setCurrentTrack(whiteNoiseService.getCurrentTrack());
    };
    const unsubscribe = whiteNoiseService.subscribe(handleSoundChange);
    handleSoundChange();
    return () => unsubscribe();
  }, []);

  const showChecklistButton =
    Boolean(onOpenChecklist) &&
    !checklistDismissed &&
    checklistTotalCount > 0 &&
    checklistCompletedCount < checklistTotalCount;

  return (
    <>
      <header
        className="relative z-30 shrink-0 px-3 sm:px-4 pt-1.5 pb-1.5 flex items-center justify-end gap-2 backdrop-blur-md border-b select-none"
        style={{
          backgroundColor: 'var(--color-dominant)',
          borderColor: 'var(--color-border)',
        }}
      >
        {showChecklistButton && (
          <button
            type="button"
            onClick={onOpenChecklist}
            className="mr-auto touch-target h-8 px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold border transition active:scale-95 cursor-pointer shadow-xs shrink-0 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--color-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-card-text)',
            }}
            title="Abrir checklist de primeiros passos"
          >
            <Award className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--color-accent)' }} />
            <span>
              {checklistCompletedCount}/{checklistTotalCount} passos
            </span>
          </button>
        )}

        {/* White Noise / Ambient Sound Playlist Button */}
        <button
          type="button"
          onClick={() => setIsPlaylistOpen(true)}
          className="relative touch-target w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold border transition active:scale-95 cursor-pointer shadow-xs shrink-0"
          style={
            isPlayingSound
              ? {
                  backgroundColor: 'var(--color-danger)',
                  borderColor: 'var(--color-danger)',
                  color: 'var(--color-card-text)',
                }
              : {
                  backgroundColor: 'var(--color-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-accent)',
                }
          }
          title={
            isPlayingSound
              ? `Tocando: ${currentTrack.name} (Toque para abrir playlist)`
              : 'Abrir Playlist de Ruídos Brancos para Dormir'
          }
          aria-label="Ruídos brancos para dormir"
        >
          <CloudRain className="w-4 h-4 stroke-[2.2]" />
          {isPlayingSound && <PulsingDot color="rose" size="sm" />}
        </button>

        {onOpenFamilySharing && (
          <button
            type="button"
            onClick={onOpenFamilySharing}
            className="touch-target h-8 px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold border transition active:scale-95 cursor-pointer shadow-xs shrink-0"
            style={{
              backgroundColor: 'var(--color-secondary)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-card-text)',
            }}
            title="Família, Álbuns e Tokens"
          >
            <Share2 className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
            <span>Família</span>
          </button>
        )}

        {/* Right: Master Switch Button to List View */}
        <button
          type="button"
          onClick={onSwitchToCardsView}
          className="touch-target w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold border transition active:scale-95 cursor-pointer shadow-xs shrink-0"
          style={{
            backgroundColor: 'var(--color-secondary)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-card-text)',
          }}
          title="Alternar para visão em lista"
        >
          <List className="w-4 h-4" />
        </button>
      </header>

      <WhiteNoisePlaylistModal
        isOpen={isPlaylistOpen}
        onClose={() => setIsPlaylistOpen(false)}
      />
    </>
  );
};
