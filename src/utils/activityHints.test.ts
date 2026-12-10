import { describe, it, expect } from 'vitest';
import type { ActivityItem } from '../types';
import { getLastOfferedMl, getLastBreastSide, getSuggestedBreastSide } from './activityHints';

const act = (timestamp: string, details: unknown, type = 'amamentacao') =>
  ({ id: timestamp, type, timestamp, details } as unknown as ActivityItem);

describe('activityHints', () => {
  const peito = (ts: string, left: number, right: number) =>
    act(ts, { breastfeeding: { mode: 'peito', leftMinutes: left, rightMinutes: right } });

  it('sugere o lado oposto ao da última mamada de um lado só', () => {
    const lista = [peito('2026-12-07T10:00:00Z', 10, 0), peito('2026-12-07T13:00:00Z', 0, 12)];
    expect(getLastBreastSide(lista)).toBe('direito');
    expect(getSuggestedBreastSide(lista)).toEqual({ suggested: 'esquerdo', last: 'direito' });
  });

  it('não sugere quando a última mamada usou os dois lados', () => {
    const lista = [peito('2026-12-07T10:00:00Z', 10, 0), peito('2026-12-07T13:00:00Z', 8, 7)];
    expect(getLastBreastSide(lista)).toBeNull();
    expect(getSuggestedBreastSide(lista)).toBeNull();
  });

  it('ignora outros tipos e mamadeira ao achar o lado', () => {
    const lista = [
      peito('2026-12-07T09:00:00Z', 0, 9),
      act('2026-12-07T11:00:00Z', { breastfeeding: { mode: 'formula', offeredMl: 120 } }),
      act('2026-12-07T12:00:00Z', {}, 'fralda'),
    ];
    expect(getLastBreastSide(lista)).toBe('direito');
  });

  it('acha o último volume oferecido em mamadeira', () => {
    const lista = [
      act('2026-12-07T09:00:00Z', { breastfeeding: { mode: 'formula', offeredMl: 90 } }),
      act('2026-12-07T12:00:00Z', { offeredMl: 150 }),
    ];
    expect(getLastOfferedMl(lista)).toBe(150);
    expect(getLastOfferedMl([])).toBeNull();
  });
});
