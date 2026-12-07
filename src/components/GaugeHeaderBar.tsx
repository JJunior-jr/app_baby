import React from 'react';
import { List, Share2 } from 'lucide-react';
import { GaugeMode } from './FloatingGaugeSelector';
import LiquidGlass from 'liquid-glass-react';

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
}

export const GaugeHeaderBar: React.FC<GaugeHeaderBarProps> = ({
  onSwitchToCardsView,
  onOpenFamilySharing,
}) => {
  return (
    <LiquidGlass cornerRadius={0} className="liquid-fill relative z-30 shrink-0 w-full" padding="0">
    <header
      className="px-3 sm:px-4 pt-2.5 pb-2 flex items-center justify-end gap-2 border-b select-none"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--color-dominant) 50%, transparent)',
        borderColor: 'var(--color-border)',
      }}
    >
      {onOpenFamilySharing && (
        <button
          type="button"
          onClick={onOpenFamilySharing}
          className="h-8 px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold border transition active:scale-95 cursor-pointer shadow-xs shrink-0"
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
        className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold border transition active:scale-95 cursor-pointer shadow-xs shrink-0"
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
    </LiquidGlass>
  );
};

