import { describe, it, expect, beforeEach } from 'vitest';
import { readActiveSession, formatElapsed } from './activeSession';

const NOW = 1_800_000_000_000;

describe('activeSession', () => {
  beforeEach(() => localStorage.clear());

  it('sem cronômetro, não há sessão', () => {
    expect(readActiveSession(NOW)).toBeNull();
  });

  it('soma os segundos já guardados dos dois lados ao lado em andamento', () => {
    localStorage.setItem('babyjohn_active_nursing_side', 'right');
    localStorage.setItem('babyjohn_active_nursing_start', String(NOW - 90_000));
    localStorage.setItem('babyjohn_active_nursing_left_secs', '300');
    expect(readActiveSession(NOW)).toEqual({ kind: 'amamentacao', side: 'right', seconds: 390 });
  });

  it('lê o sono em andamento', () => {
    localStorage.setItem('babyjohn_active_sleep_start', String(NOW - 3_900_000));
    expect(readActiveSession(NOW)).toEqual({ kind: 'sono', seconds: 3900 });
  });

  it('formata o tempo decorrido', () => {
    expect(formatElapsed(65)).toBe('01:05');
    expect(formatElapsed(3900)).toBe('1h05');
  });
});
