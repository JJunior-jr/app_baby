import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-accent-text)] shadow-md ring-1 ring-inset ring-[var(--color-accent-border)]',
  secondary:
    'bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] text-[var(--color-card-text)] border border-[var(--color-border)]',
  ghost:
    'bg-transparent hover:bg-[var(--color-secondary)]/60 text-[var(--color-text-primary)]',
  danger: 'bg-[var(--color-danger)] hover:brightness-110 text-white shadow-md',
};

const SIZES: Record<ButtonSize, string> = {
  lg: 'min-h-[56px] px-6 text-base',
  md: 'min-h-[48px] px-5 text-sm',
  sm: 'min-h-[44px] px-4 text-xs',
};

/**
 * Botão padrão do app. Uma ação primária por tela (Von Restorff);
 * destrutivas usam `danger`. Altura mínima de 44 px (Fitts).
 * Tamanhos: lg (56 px, ação principal de rodapé), md (48 px), sm (44 px, pares em meia largura).
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'secondary', size = 'md', fullWidth, loading, icon, className = '', children, disabled, type = 'button', ...rest },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        'inline-flex items-center justify-center gap-2 font-bold select-none cursor-pointer transition active:scale-95',
        'rounded-[var(--app-button-radius)]',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        VARIANTS[variant],
        SIZES[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : icon}
      {children}
    </button>
  )
);
Button.displayName = 'Button';
