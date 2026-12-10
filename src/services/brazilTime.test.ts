import { describe, it, expect, beforeEach } from 'vitest';
import {
  setTimezone,
  getActiveTimezone,
  getBrazilHour,
  getBrazilTimeString,
  getBrazilDateString,
  getBrazilPeriod,
  isDaytime,
  getBrazilSleepEmoji,
  getBrazilSleepLabel,
} from './brazilTime';

// 2026-12-08 00:30 UTC = 2026-12-07 21:30 em São Paulo (UTC-3)
const NOITE_SP = new Date('2026-12-08T00:30:00Z');
// 2026-12-07 13:05 UTC = 10:05 em São Paulo
const MANHA_SP = new Date('2026-12-07T13:05:00Z');

describe('brazilTime', () => {
  beforeEach(() => setTimezone('America/Sao_Paulo'));

  it('usa o fuso definido', () => {
    expect(getActiveTimezone()).toBe('America/Sao_Paulo');
    setTimezone('');
    expect(getActiveTimezone()).toBe('America/Sao_Paulo');
  });

  it('converte hora, horário e data para o fuso ativo', () => {
    expect(getBrazilHour(NOITE_SP)).toBe(21);
    expect(getBrazilTimeString(NOITE_SP)).toBe('21:30');
    expect(getBrazilDateString(NOITE_SP)).toBe('2026-12-07');
  });

  it('acompanha a troca de fuso', () => {
    setTimezone('America/Manaus'); // UTC-4
    expect(getBrazilHour(NOITE_SP)).toBe(20);
    setTimezone('Asia/Tokyo'); // UTC+9: já é dia 8
    expect(getBrazilDateString(NOITE_SP)).toBe('2026-12-08');
  });

  it('classifica período, dia/noite e rótulo do sono', () => {
    expect(getBrazilPeriod(MANHA_SP)).toBe('Manhã');
    expect(getBrazilPeriod(new Date('2026-12-07T17:00:00Z'))).toBe('Tarde');
    expect(getBrazilPeriod(NOITE_SP)).toBe('Noite');
    expect(isDaytime(MANHA_SP)).toBe(true);
    expect(isDaytime(NOITE_SP)).toBe(false);
    expect(getBrazilSleepEmoji(MANHA_SP)).toBe('☀️');
    expect(getBrazilSleepLabel(NOITE_SP)).toBe('Sono noturno');
  });

  it('trata os limites de 6h e 18h', () => {
    expect(isDaytime(new Date('2026-12-07T09:00:00Z'))).toBe(true); // 06:00
    expect(isDaytime(new Date('2026-12-07T08:59:00Z'))).toBe(false); // 05:59
    expect(isDaytime(new Date('2026-12-07T21:00:00Z'))).toBe(false); // 18:00
  });
});
