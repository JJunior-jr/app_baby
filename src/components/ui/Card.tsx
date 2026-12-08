import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md';
  elevated?: boolean;
  as?: 'div' | 'section' | 'article' | 'li';
}

const PADDING = { none: '', sm: 'p-3', md: 'p-4' };

/**
 * Contêiner padrão (Conectividade Uniforme). O raio segue a configuração
 * "Formas" do tema (--app-card-radius: 12 px padrão, 16 px no modo Suave).
 */
export const Card: React.FC<CardProps> = ({
  padding = 'md',
  elevated,
  as: Tag = 'div',
  className = '',
  children,
  ...rest
}) => (
  <Tag
    className={[
      'rounded-[var(--app-card-radius)] border border-[var(--color-border)] text-[var(--color-card-text)]',
      elevated ? 'bg-[var(--color-secondary-elevated)] shadow-md' : 'bg-[var(--color-secondary)] shadow-sm',
      PADDING[padding],
      className,
    ].join(' ')}
    {...rest}
  >
    {children}
  </Tag>
);
