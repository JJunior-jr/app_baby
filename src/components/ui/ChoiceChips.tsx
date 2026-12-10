import React from 'react';

const cn = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

export interface ChoiceOption<T extends string> {
  value: T;
  label: React.ReactNode;
}

export interface ChoiceChipsProps<T extends string> {
  options: ChoiceOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Cor do item escolhido. */
  tone?: 'accent' | 'success';
  size?: 'sm' | 'md';
  /** Rótulo lido por leitores de tela para o grupo. */
  ariaLabel?: string;
  className?: string;
}

const CHECKED: Record<NonNullable<ChoiceChipsProps<string>['tone']>, string> = {
  accent: 'bg-[var(--color-accent)] text-[var(--color-accent-text)] border-[var(--color-accent)]',
  success: 'bg-[var(--color-success)] text-[var(--color-on-success)] border-[var(--color-success)]',
};

const SIZE = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-3.5 py-3 text-sm',
};

/**
 * Escolha única entre opções em forma de chips (substitui o Selector do antd-mobile).
 * Acessível como radiogroup; setas não são necessárias porque cada chip é um botão.
 */
export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
  tone = 'accent',
  size = 'sm',
  ariaLabel,
  className,
}: ChoiceChipsProps<T>) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((opt) => {
        const checked = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(opt.value)}
            className={cn(
              'touch-target inline-flex items-center justify-center rounded-[var(--app-button-radius)] border font-medium transition active:scale-95 cursor-pointer',
              SIZE[size],
              checked
                ? CHECKED[tone]
                : 'bg-[var(--color-secondary)] text-[var(--color-card-text)] border-[var(--color-border)] hover:border-[var(--color-border-hover)]'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
