import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw, Zap } from 'lucide-react';
import { syncService } from '../services/syncService';
import { SyncStatusState } from '../types';

interface StatusBarProps {
  onOpenOfflineSync?: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({ onOpenOfflineSync }) => {
  const [syncStatus, setSyncStatus] = useState<SyncStatusState>(syncService.getSyncStatus());

  useEffect(() => {
    const unsubscribe = syncService.subscribe((status) => {
      setSyncStatus(status);
    });
    return () => unsubscribe();
  }, []);

  if (!onOpenOfflineSync) return null;

  return (
    <header className="w-full pt-2 px-4 sm:px-6 pb-1 flex justify-end items-center text-xs font-semibold select-none tracking-tight z-30">
      <button
        type="button"
        onClick={onOpenOfflineSync}
        title={
          syncStatus.isSyncing
            ? 'Sincronizando com o banco de dados...'
            : syncStatus.isOnline
            ? 'Online: Banco de dados conectado'
            : 'Modo Offline: Registros salvos no celular'
        }
        className={`touch-target flex items-center space-x-1 px-2 py-0.5 rounded-md border text-xs font-bold transition cursor-pointer active:scale-95 ${
          syncStatus.isSyncing
            ? 'bg-[var(--color-accent-subtle)] text-[var(--color-accent-fg)] border-[var(--color-accent-subtle-border)]'
            : !syncStatus.isOnline
            ? 'bg-[var(--color-warning-subtle)] text-[var(--color-warning-fg)] border-[var(--color-warning)]/30'
            : syncStatus.pendingCount > 0
            ? 'bg-[var(--color-accent-subtle)] text-[var(--color-accent-fg)] border-[var(--color-accent-subtle-border)]'
            : 'bg-[var(--color-accent-subtle)] text-[var(--color-accent-fg)] border-[var(--color-accent-subtle-border)]'
        }`}
      >
        {syncStatus.isSyncing ? (
          <>
            <RefreshCw className="w-3 h-3 animate-spin text-[var(--color-accent-fg)]" />
            <span className="leading-none">Auto-Sync</span>
          </>
        ) : !syncStatus.isOnline ? (
          <>
            <WifiOff className="w-3 h-3 text-[var(--color-warning-fg)]" />
            <span className="leading-none">
              Offline Plus{syncStatus.pendingCount > 0 ? ` (${syncStatus.pendingCount})` : ''}
            </span>
          </>
        ) : syncStatus.pendingCount > 0 ? (
          <>
            <RefreshCw className="w-3 h-3 text-[var(--color-accent-fg)] animate-spin" />
            <span className="leading-none">Auto-Sync ({syncStatus.pendingCount})</span>
          </>
        ) : (
          <>
            <Zap className="w-3 h-3 fill-current" />
            <span className="leading-none">Offline Plus</span>
          </>
        )}
      </button>
    </header>
  );
};
