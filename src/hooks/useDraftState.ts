import { useCallback, useEffect, useRef, useState } from 'react';

/** Prefixo das chaves de rascunho no localStorage. */
export const DRAFT_PREFIX = 'babyjohn_draft:';

/** Formulários com rascunho. A chave de cada campo é `${DRAFT_PREFIX}${form}:${campo}`. */
export type DraftForm = 'sono' | 'amamentacao' | 'fralda' | 'refeicao';

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(DRAFT_PREFIX + key);
  } catch {
    return null;
  }
};

/** Há algum campo com rascunho guardado para este formulário? */
export function hasDraft(form: DraftForm): boolean {
  try {
    const prefix = `${DRAFT_PREFIX}${form}:`;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix) && (localStorage.getItem(k) ?? '').trim() !== '') return true;
    }
  } catch {}
  return false;
}

/** Apaga todos os campos de rascunho de um formulário (chamar depois de salvar). */
export function clearDraft(form: DraftForm): void {
  try {
    const prefix = `${DRAFT_PREFIX}${form}:`;
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {}
}

/**
 * useState de texto que sobrevive a fechar o modal, recarregar ou matar o app.
 * Devolve também `restored`: true quando o valor inicial veio de um rascunho.
 */
export function useDraftState(form: DraftForm, field: string, initial = '') {
  const key = `${form}:${field}`;
  const saved = useRef(read(key));
  const [value, setValue] = useState<string>(saved.current ?? initial);
  const [restored, setRestored] = useState<boolean>(!!saved.current && saved.current.trim() !== '');

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        if (value.trim() === '') localStorage.removeItem(DRAFT_PREFIX + key);
        else localStorage.setItem(DRAFT_PREFIX + key, value);
      } catch {}
    }, 300);
    return () => window.clearTimeout(t);
  }, [key, value]);

  const set = useCallback((v: string) => {
    setValue(v);
    setRestored(false);
  }, []);

  /** Limpa o campo e o rascunho guardado. */
  const reset = useCallback(() => {
    setValue(initial);
    setRestored(false);
    try {
      localStorage.removeItem(DRAFT_PREFIX + key);
    } catch {}
  }, [initial, key]);

  return [value, set, { restored, reset }] as const;
}
