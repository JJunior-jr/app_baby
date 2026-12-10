import { describe, it, expect, beforeEach } from 'vitest';
import { DRAFT_PREFIX, hasDraft, clearDraft } from './useDraftState';

describe('rascunhos', () => {
  beforeEach(() => localStorage.clear());

  it('detecta rascunho não vazio só do formulário pedido', () => {
    localStorage.setItem(`${DRAFT_PREFIX}fralda:notes`, 'assadura');
    localStorage.setItem(`${DRAFT_PREFIX}sono:notes`, '   ');
    expect(hasDraft('fralda')).toBe(true);
    expect(hasDraft('sono')).toBe(false);
    expect(hasDraft('refeicao')).toBe(false);
  });

  it('apaga todos os campos de um formulário e mantém os outros', () => {
    localStorage.setItem(`${DRAFT_PREFIX}refeicao:notes`, 'a');
    localStorage.setItem(`${DRAFT_PREFIX}refeicao:food`, 'b');
    localStorage.setItem(`${DRAFT_PREFIX}fralda:notes`, 'c');
    clearDraft('refeicao');
    expect(hasDraft('refeicao')).toBe(false);
    expect(hasDraft('fralda')).toBe(true);
  });
});
