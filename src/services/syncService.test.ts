import { describe, it, expect, beforeEach, vi } from 'vitest';
import { syncService } from './syncService';

const setOnline = (v: boolean) => Object.defineProperty(navigator, 'onLine', { value: v, configurable: true });

describe('syncService (fila offline)', () => {
  beforeEach(() => {
    // O serviço registra no console cada gravação e falha; nos testes isso é ruído.
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.clear();
    syncService.toggleSimulatedOffline(false);
    setOnline(true);
  });

  it('online: registra direto como sincronizado', () => {
    const item = syncService.enqueue('CREATE_ACTIVITY', 'activity', 'a1', 'Fralda', 'xixi', {});
    expect(item.status).toBe('synced');
    expect(syncService.getPendingQueue()).toHaveLength(0);
  });

  it('offline: guarda como pendente, o mais novo primeiro', () => {
    setOnline(false);
    syncService.enqueue('CREATE_ACTIVITY', 'activity', 'a1', 'Fralda', '', {});
    syncService.enqueue('CREATE_ACTIVITY', 'activity', 'a2', 'Sono', '', {});
    const fila = syncService.getPendingQueue();
    expect(fila.map((i) => i.entityId)).toEqual(['a2', 'a1']);
    expect(fila.every((i) => i.status === 'pending')).toBe(true);
  });

  it('modo offline simulado também segura a fila', () => {
    syncService.toggleSimulatedOffline(true);
    expect(syncService.isNetworkAvailable()).toBe(false);
    expect(syncService.enqueue('CREATE_ACTIVITY', 'activity', 'a1', 'x', '', {}).status).toBe('pending');
  });

  it('mantém no máximo 50 itens', () => {
    setOnline(false);
    for (let i = 0; i < 55; i++) syncService.enqueue('CREATE_ACTIVITY', 'activity', `a${i}`, 'x', '', {});
    expect(syncService.getQueue()).toHaveLength(50);
    expect(syncService.getQueue()[0].entityId).toBe('a54');
  });

  it('sincroniza os pendentes quando a rede volta', async () => {
    vi.useFakeTimers();
    setOnline(false);
    syncService.enqueue('CREATE_ACTIVITY', 'activity', 'a1', 'x', '', {});
    syncService.enqueue('CREATE_ACTIVITY', 'activity', 'a2', 'x', '', {});
    setOnline(true);
    const p = syncService.syncPendingQueue();
    await vi.runAllTimersAsync();
    expect(await p).toEqual({ syncedCount: 2, failedCount: 0, total: 2 });
    expect(syncService.getPendingQueue()).toHaveLength(0);
    vi.useRealTimers();
  });

  it('marca como falha e conta a tentativa quando a gravação dá erro', async () => {
    vi.useFakeTimers();
    setOnline(false);
    syncService.enqueue('CREATE_ACTIVITY', 'activity', 'a1', 'x', '', {});
    setOnline(true);
    vi.spyOn(syncService as unknown as { processItemToDatabase: () => Promise<void> }, 'processItemToDatabase')
      .mockRejectedValue(new Error('servidor fora'));
    const p = syncService.syncPendingQueue();
    await vi.runAllTimersAsync();
    expect(await p).toMatchObject({ syncedCount: 0, failedCount: 1 });
    const [item] = syncService.getPendingQueue();
    expect(item).toMatchObject({ status: 'failed', retryCount: 1, errorMessage: 'servidor fora' });
    vi.useRealTimers();
  });

  it('não tenta sincronizar offline', async () => {
    setOnline(false);
    syncService.enqueue('CREATE_ACTIVITY', 'activity', 'a1', 'x', '', {});
    expect(await syncService.syncPendingQueue()).toEqual({ syncedCount: 0, failedCount: 0, total: 0 });
  });
});
