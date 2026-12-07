import React, { useState, useEffect } from 'react';
import { Sun, Moon, Baby, Droplets } from 'lucide-react';
import { isDaytime } from '../services/brazilTime';
import LiquidGlass from 'liquid-glass-react';

export type GaugeMode = 'sono' | 'amamentacao' | 'fralda';

interface FloatingGaugeSelectorProps {
  currentMode: GaugeMode;
  onSelectMode: (mode: GaugeMode) => void;
  containerRef?: React.RefObject<HTMLDivElement | null>;
}

export const FloatingGaugeSelector: React.FC<FloatingGaugeSelectorProps> = ({
  currentMode,
  onSelectMode,
}) => {
  const [isDay, setIsDay] = useState(() => isDaytime());

  useEffect(() => {
    const update = () => setIsDay(isDaytime());
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <LiquidGlass cornerRadius={12} className="inline-flex shrink-0" padding="0">
    <div
      className="inline-flex items-center rounded-xl p-0.5 bg-[var(--color-secondary)]/40 border border-[var(--color-border)] shadow-md select-none shrink-0"
      style={{ height: '32px' }}
    >
      {/* Segmented Option Buttons: Sono/Soneca, Peito, Fralda */}
      <div className="flex items-center gap-0.5">
        {/* Sono / Soneca */}
        <button
          type="button"
          onClick={() => onSelectMode('sono')}
          className={`px-2 py-0.5 rounded-lg text-[11px] flex items-center gap-1 transition-all cursor-pointer ${
            currentMode === 'sono'
              ? 'font-bold shadow-xs'
              : 'font-medium text-[var(--color-card-text)]/75 hover:text-[var(--color-card-text)] hover:bg-[var(--color-secondary-elevated)]'
          }`}
          style={
            currentMode === 'sono'
              ? { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }
              : undefined
          }
          title={isDay ? 'Visão Soneca (Dia)' : 'Visão Sono (Noite)'}
        >
          {isDay ? (
            <Sun className="w-3 h-3 text-amber-400" />
          ) : (
            <Moon className="w-3 h-3 text-blue-400" />
          )}
          <span>{isDay ? 'Soneca' : 'Sono'}</span>
        </button>

        {/* Peito */}
        <button
          type="button"
          onClick={() => onSelectMode('amamentacao')}
          className={`px-2 py-0.5 rounded-lg text-[11px] flex items-center gap-1 transition-all cursor-pointer ${
            currentMode === 'amamentacao'
              ? 'font-bold shadow-xs'
              : 'font-medium text-[var(--color-card-text)]/75 hover:text-[var(--color-card-text)] hover:bg-[var(--color-secondary-elevated)]'
          }`}
          style={
            currentMode === 'amamentacao'
              ? { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }
              : undefined
          }
          title="Visão Peito"
        >
          <Baby className="w-3 h-3 text-rose-400" />
          <span>Peito</span>
        </button>

        {/* Fralda */}
        <button
          type="button"
          onClick={() => onSelectMode('fralda')}
          className={`px-2 py-0.5 rounded-lg text-[11px] flex items-center gap-1 transition-all cursor-pointer ${
            currentMode === 'fralda'
              ? 'font-bold shadow-xs'
              : 'font-medium text-[var(--color-card-text)]/75 hover:text-[var(--color-card-text)] hover:bg-[var(--color-secondary-elevated)]'
          }`}
          style={
            currentMode === 'fralda'
              ? { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }
              : undefined
          }
          title="Visão Fralda"
        >
          <Droplets className="w-3 h-3 text-teal-400" />
          <span>Fralda</span>
        </button>
      </div>
    </div>
    </LiquidGlass>
  );
};
