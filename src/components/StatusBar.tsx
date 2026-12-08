import React, { useState, useEffect } from 'react';
import { Mail, Wifi, WifiOff, Bell, RefreshCw, CloudCheck, CloudOff, Zap } from 'lucide-react';
import { syncService } from '../services/syncService';
import { getBrazilTimeString } from '../services/brazilTime';
import { SyncStatusState } from '../types';

interface StatusBarProps {
  timeStr?: string;
  batteryLevel?: number;
  onOpenOfflineSync?: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  timeStr: overrideTimeStr,
  batteryLevel = 68,
  onOpenOfflineSync,
}) => {
  const [syncStatus, setSyncStatus] = useState<SyncStatusState>(syncService.getSyncStatus());
  const [liveTime, setLiveTime] = useState<string>(() => getBrazilTimeString());

  useEffect(() => {
    const updateTime = () => setLiveTime(getBrazilTimeString());
    updateTime();
    const interval = setInterval(updateTime, 5000);
    window.addEventListener('focus', updateTime);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', updateTime);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = syncService.subscribe((status) => {
      setSyncStatus(status);
    });
    return () => unsubscribe();
  }, []);

  const displayTime = overrideTimeStr || liveTime;

  return (
    <header className="w-full pt-3 px-6 pb-2 flex justify-between items-center text-xs font-semibold text-[var(--color-card-text)]/80 select-none tracking-tight z-30">
      {/* Left side: Time and app notification glyphs */}
      <div className="flex items-center space-x-2">
        <span className="font-bold text-[13.5px] text-[var(--color-card-text)] tracking-tight">{displayTime}</span>
        <div className="flex items-center space-x-1.5 opacity-80 text-[10px]">
          <Bell className="w-3 h-3 text-[var(--color-card-text)]/80" />
          <Mail className="w-3 h-3 text-[var(--color-card-text)]/80" />
          <span className="font-bold text-[9px] px-0.5 border border-[var(--color-border)] rounded-sm leading-none">M</span>
        </div>
      </div>

      {/* Right side: Sync Status, VoLTE, Wi-Fi, Cellular, Battery */}
      <div className="flex items-center space-x-2 text-[11px] opacity-90">
        {onOpenOfflineSync && (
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
            className={`touch-target flex items-center space-x-1 px-1.5 py-0.5 rounded transition cursor-pointer active:scale-95 ${
              syncStatus.isSyncing
                ? 'bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30 text-[9px] font-bold'
                : !syncStatus.isOnline
                ? 'bg-[var(--color-warning)]/20 text-[var(--color-warning)] border border-[var(--color-warning)]/30 text-[9px] font-bold'
                : syncStatus.pendingCount > 0
                ? 'bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30 text-[9px] font-bold'
                : 'text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)]'
            }`}
          >
            {syncStatus.isSyncing ? (
              <>
                <RefreshCw className="w-2.5 h-2.5 animate-spin text-[var(--color-accent)]" />
                <span className="leading-none">Auto-Sync</span>
              </>
            ) : !syncStatus.isOnline ? (
              <>
                <WifiOff className="w-2.5 h-2.5 text-[var(--color-warning)]" />
                <span className="leading-none">
                  Offline Plus{syncStatus.pendingCount > 0 ? ` (${syncStatus.pendingCount})` : ''}
                </span>
              </>
            ) : syncStatus.pendingCount > 0 ? (
              <>
                <RefreshCw className="w-2.5 h-2.5 text-[var(--color-accent)] animate-spin" />
                <span className="leading-none">Auto-Sync ({syncStatus.pendingCount})</span>
              </>
            ) : (
              <span className="flex items-center gap-1 text-[10px] text-[var(--color-accent)] font-bold px-1.5 py-0.5 rounded bg-[var(--color-accent)]/40 border border-[var(--color-accent)]/30">
                <Zap className="w-2.5 h-2.5 fill-current" />
                <span>Offline Plus</span>
              </span>
            )}
          </button>
        )}

        {!onOpenOfflineSync && (
          syncStatus.isOnline ? (
            <Wifi className="w-3.5 h-3.5 text-[var(--color-card-text)]/80" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-[var(--color-warning)]" />
          )
        )}

        <span className="text-[9px] font-bold border border-[var(--color-border)]/80 px-1 py-0.2 rounded leading-none">
          VoLTE1
        </span>
        <div className="flex items-end space-x-[1.5px] h-3">
          <span className="w-[2px] h-1 bg-[var(--color-secondary)] rounded-xs"></span>
          <span className="w-[2px] h-1.5 bg-[var(--color-secondary)] rounded-xs"></span>
          <span className="w-[2px] h-2 bg-[var(--color-secondary)] rounded-xs"></span>
          <span className="w-[2px] h-2.5 bg-[var(--color-secondary)] rounded-xs"></span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="text-[12px] font-medium">{batteryLevel}%</span>
          <div className="w-5 h-2.5 border border-[var(--color-border)] rounded-[2px] p-[1px] flex items-center relative">
            <div
              className="bg-[var(--color-secondary)] h-full rounded-[1px]"
              style={{ width: `${batteryLevel}%` }}
            ></div>
            <div className="absolute -right-1 top-0.5 w-[2px] h-1.5 bg-[var(--color-secondary)] rounded-r-xs"></div>
          </div>
        </div>
      </div>
    </header>
  );
};
