import React from 'react';

type DotColor = 'teal' | 'emerald' | 'rose' | 'pink' | 'purple';

interface PulsingDotProps {
  color?: DotColor;
  className?: string;
  size?: 'sm' | 'md';
}

const COLOR_MAP: Record<DotColor, { ping: string; core: string }> = {
  teal: {
    ping: 'bg-[var(--color-accent)]',
    core: 'bg-[var(--color-accent)] shadow-[0_0_8px_rgba(45,212,191,0.95)]',
  },
  emerald: {
    ping: 'bg-[var(--color-success)]',
    core: 'bg-[var(--color-success)] shadow-[0_0_8px_rgba(52,211,153,0.95)]',
  },
  rose: {
    ping: 'bg-[var(--color-danger)]',
    core: 'bg-[var(--color-danger)] shadow-[0_0_8px_rgba(251,113,133,0.95)]',
  },
  pink: {
    ping: 'bg-[var(--color-accent)]',
    core: 'bg-[var(--color-accent)] shadow-[0_0_8px_rgba(244,114,182,0.95)]',
  },
  purple: {
    ping: 'bg-[var(--color-accent)]',
    core: 'bg-[var(--color-accent)] shadow-[0_0_8px_rgba(192,132,252,0.95)]',
  },
};

export const PulsingDot: React.FC<PulsingDotProps> = ({
  color = 'teal',
  className = 'absolute -top-1 -right-1',
  size = 'md',
}) => {
  const palette = COLOR_MAP[color];
  const sizeClass = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';

  return (
    <span className={`inline-flex items-center justify-center pointer-events-none ${sizeClass} ${className}`}>
      <span
        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-80 ${palette.ping}`}
      />
      <span
        className={`relative inline-flex rounded-full ${sizeClass} ${palette.core}`}
      />
    </span>
  );
};
