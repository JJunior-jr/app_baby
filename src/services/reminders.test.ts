import { describe, it, expect, beforeEach } from 'vitest';
import {
  getIntervalMinutes,
  formatMinutesHuman,
  remindersService,
  DEFAULT_ACTIVITY_REMINDERS,
} from './reminders';

describe('getIntervalMinutes', () => {
  it('converte os intervalos prontos', () => {
    expect(getIntervalMinutes('2h', 0)).toBe(120);
    expect(getIntervalMinutes('3h', 0)).toBe(180);
    expect(getIntervalMinutes('8h', 0)).toBe(480);
  });

  it('usa o personalizado com mínimo de 5 e padrão de 60', () => {
    expect(getIntervalMinutes('custom', 45)).toBe(45);
    expect(getIntervalMinutes('custom', 2)).toBe(5);
    expect(getIntervalMinutes('custom', 0)).toBe(60);
  });
});

describe('formatMinutesHuman', () => {
  it('formata minutos e horas', () => {
    expect(formatMinutesHuman(45)).toBe('45 min');
    expect(formatMinutesHuman(120)).toBe('2h (120 min)');
    expect(formatMinutesHuman(90)).toBe('1h 30min (90 min)');
  });
});

describe('remindersService', () => {
  beforeEach(() => localStorage.clear());

  it('grava os padrões no primeiro acesso', () => {
    expect(remindersService.getAll()).toEqual(DEFAULT_ACTIVITY_REMINDERS);
    expect(localStorage.length).toBeGreaterThan(0);
  });

  it('salva um lembrete e conta os ativos', () => {
    const id = Object.keys(DEFAULT_ACTIVITY_REMINDERS)[0];
    const atual = remindersService.get(id)!;
    const antes = remindersService.getActiveCount();
    remindersService.save({ ...atual, enabled: !atual.enabled });
    expect(remindersService.get(id)!.enabled).toBe(!atual.enabled);
    expect(remindersService.getActiveCount()).toBe(antes + (atual.enabled ? -1 : 1));
  });

  it('volta aos padrões se o armazenamento estiver corrompido', () => {
    remindersService.getAll();
    localStorage.setItem(localStorage.key(0)!, '{quebrado');
    expect(remindersService.getAll()).toEqual(DEFAULT_ACTIVITY_REMINDERS);
  });
});
