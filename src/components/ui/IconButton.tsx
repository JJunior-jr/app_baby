import React from 'react';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Obrigatório: descreve a ação para leitores de tela. */
  'aria-label': string;
  variant?: 'ghost' | 'secondary';
}

/** Botão só com ícone. Visual compacto, área de toque de 44 px via `touch-target`. */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ variant = 'ghost', className = '', type = 'button', children, ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      className={[
        'touch-target inline-flex items-center justify-center p-1.5 rounded-xl cursor-pointer transition active:scale-95',
        variant === 'ghost'
          ? 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-secondary)]/60'
          : 'bg-[var(--color-secondary)] text-[var(--color-card-text)] border border-[var(--color-border)] hover:bg-[var(--color-secondary-elevated)]',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  )
);
IconButton.displayName = 'IconButton';
