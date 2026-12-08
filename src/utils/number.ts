/**
 * Interpreta números digitados de forma tolerante (Lei de Postel):
 * aceita "120", " 120 ml", "1,5", "1.5" e "1.000,5".
 * Retorna null quando não há número válido.
 */
export function parseDecimal(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;

  let s = raw.trim().replace(/[^\d.,-]/g, '');
  if (!s || s === '-' || s === ',' || s === '.') return null;

  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > -1 && lastDot > -1) {
    // O último separador é o decimal; o outro é de milhar.
    const decimalSep = lastComma > lastDot ? ',' : '.';
    const thousandSep = decimalSep === ',' ? '.' : ',';
    s = s.split(thousandSep).join('').replace(decimalSep, '.');
  } else if (lastComma > -1) {
    s = s.replace(/,/g, '.');
  }

  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export interface NumberRule {
  min?: number;
  max?: number;
  integer?: boolean;
  label?: string;
  unit?: string;
}

/** Valida e devolve mensagem específica e acionável em caso de erro. */
export function validateNumber(raw: string, rule: NumberRule): { value: number | null; error: string | null } {
  const { min, max, integer, label = 'o valor', unit = '' } = rule;
  const u = unit ? ` ${unit}` : '';
  const value = parseDecimal(raw);

  if (value === null) return { value: null, error: `Informe ${label} usando apenas números.` };
  const v = integer ? Math.round(value) : value;
  if (min !== undefined && max !== undefined && (v < min || v > max)) {
    return { value: null, error: `Informe ${label} entre ${min} e ${max}${u}.` };
  }
  if (min !== undefined && v < min) return { value: null, error: `Informe ${label} a partir de ${min}${u}.` };
  if (max !== undefined && v > max) return { value: null, error: `Informe ${label} até ${max}${u}.` };
  return { value: v, error: null };
}
