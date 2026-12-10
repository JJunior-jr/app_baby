import React, { useEffect, useId, useRef, useState } from 'react';
import { NumberRule, parseDecimal, validateNumber } from '../utils/number';

export interface NumberFieldProps extends NumberRule {
  value: number | null | undefined;
  /** Chamado só com valores válidos. */
  onValueChange: (value: number) => void;
  /** Informa se o texto atual é válido (para bloquear o salvar). */
  onValidityChange?: (valid: boolean) => void;
  id?: string;
  className?: string;
  placeholder?: string;
  'aria-label'?: string;
}

/**
 * Campo numérico tolerante (Lei de Postel): teclado numérico, aceita "1,5" ou "1.5"
 * e sufixos como "ml"; mostra erro específico sem apagar o que foi digitado.
 */
export const NumberField: React.FC<NumberFieldProps> = ({
  value,
  onValueChange,
  onValidityChange,
  id,
  className = '',
  placeholder,
  'aria-label': ariaLabel,
  ...rule
}) => {
  const autoId = useId();
  const fieldId = id ?? `num-${autoId}`;
  const errorId = `${fieldId}-erro`;
  const [text, setText] = useState(value === null || value === undefined ? '' : String(value).replace('.', ','));
  const [error, setError] = useState<string | null>(null);
  const focused = useRef(false);

  // Sincroniza quando o valor muda de fora (ex.: outro registro aberto), sem atropelar a digitação.
  useEffect(() => {
    if (focused.current) return;
    const current = parseDecimal(text);
    if (value !== null && value !== undefined && current !== value) {
      setText(String(value).replace('.', ','));
      setError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const check = (raw: string, showError: boolean) => {
    const res = validateNumber(raw, rule);
    if (res.value !== null) {
      setError(null);
      onValidityChange?.(true);
      if (res.value !== value) onValueChange(res.value);
    } else {
      onValidityChange?.(false);
      if (showError) setError(res.error);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <input
        id={fieldId}
        type="text"
        inputMode={rule.integer ? 'numeric' : 'decimal'}
        autoComplete="off"
        enterKeyHint="done"
        value={text}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        onFocus={() => {
          focused.current = true;
        }}
        onChange={(e) => {
          setText(e.target.value);
          // Durante a digitação, só mostra erro se já havia erro (evita alarme a cada tecla).
          check(e.target.value, !!error);
        }}
        onBlur={(e) => {
          focused.current = false;
          check(e.target.value, true);
        }}
        className={`${className} min-h-[44px] ${error ? 'border-[var(--color-danger)]' : ''}`}
      />
      {error && (
        <span id={errorId} role="alert" className="text-xs font-semibold leading-snug text-[var(--color-danger-fg)]">
          {error}
        </span>
      )}
    </div>
  );
};
