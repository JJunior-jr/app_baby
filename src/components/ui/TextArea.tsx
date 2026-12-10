import React, { useLayoutEffect, useRef } from 'react';

export interface TextAreaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string) => void;
  /** Linhas mínimas e máximas; a altura acompanha o texto entre esses limites. */
  minRows?: number;
  maxRows?: number;
}

/** Campo de texto que cresce com o conteúdo (substitui o TextArea do antd-mobile). */
export const TextArea: React.FC<TextAreaProps> = ({
  value,
  onChange,
  minRows = 2,
  maxRows = 4,
  className = '',
  ...rest
}) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const line = parseFloat(getComputedStyle(el).lineHeight) || 20;
    el.style.height = 'auto';
    const h = Math.min(Math.max(el.scrollHeight, line * minRows), line * maxRows);
    el.style.height = `${h}px`;
    el.style.overflowY = el.scrollHeight > line * maxRows ? 'auto' : 'hidden';
  }, [value, minRows, maxRows]);

  return (
    <textarea
      ref={ref}
      value={value}
      rows={minRows}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full resize-none bg-transparent text-sm leading-5 text-[var(--color-card-text)] placeholder:text-[var(--color-card-text)]/60 outline-none ${className}`}
      {...rest}
    />
  );
};
