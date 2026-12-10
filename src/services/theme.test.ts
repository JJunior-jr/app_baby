import { describe, it, expect } from 'vitest';
import { contrastRatio, readableOn, DEFAULT_PALETTES } from './theme';

describe('contraste', () => {
  it('calcula a razão WCAG', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
  });

  it('mantém a cor quando já é legível', () => {
    expect(readableOn('#002d37', '#fef0dd')).toBe('#002d37');
  });

  it('ajusta a cor até 4,5:1 quando não é legível', () => {
    const c = readableOn('#f7a724', '#fef0dd');
    expect(c).not.toBe('#f7a724');
    expect(contrastRatio(c, '#fef0dd')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('paletas', () => {
  const CATALOGO = new Set(
    ['#fff9f0', '#fef0dd', '#f8d8c1', '#d0bcac', '#f7a724', '#ea4f88', '#b82975', '#84c97a', '#269991', '#1d646c', '#002d37', '#461c0c', '#5c5c5c'],
  );

  it('ids únicos', () => {
    const ids = DEFAULT_PALETTES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('variantes escuras novas usam só cores do catálogo', () => {
    for (const p of DEFAULT_PALETTES.filter((x) => x.id.endsWith('-escuro'))) {
      for (const c of [p.dominant, p.secondary, p.secondaryElevated, p.accent, p.textPrimary, p.cardText]) {
        expect(CATALOGO.has(c.toLowerCase()), `${p.id}: ${c}`).toBe(true);
      }
    }
  });

  it('texto principal legível no fundo em todas as paletas', () => {
    for (const p of DEFAULT_PALETTES) {
      expect(contrastRatio(p.textPrimary, p.dominant), p.id).toBeGreaterThanOrEqual(4.5);
    }
  });
});
