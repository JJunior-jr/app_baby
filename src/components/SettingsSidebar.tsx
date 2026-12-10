import React, { useState } from 'react';
import {
  X,
  Palette,
  Type,
  Box,
  Bell,
  Smartphone,
  ShieldCheck,
  RefreshCw,
  MessageSquareHeart,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Sliders,
  Clock,
  Cloud,
  WifiOff,
  Images,
  KeyRound,
} from 'lucide-react';
import { themeService } from '../services/theme';

export type SettingsSection =
  | 'colors'
  | 'typography'
  | 'shapes'
  | 'reminders'
  | 'notifications'
  | 'calendar'
  | 'sync'
  | 'offline'
  | 'feedback'
  | 'suggestions'
  | 'diagnostics'
  | 'docker'
  | 'familySharing'
  | 'guestTokenEntry'
  | 'onboarding';

interface SettingsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTo: (section: SettingsSection) => void;
  activeRemindersCount?: number;
  pendingAlarmsCount?: number;
  syncPendingCount?: number;
  isOnline?: boolean;
  isSyncing?: boolean;
}

type SidebarGroupKey = 'family' | 'central' | 'appearance' | 'system';

const SETTINGS_GROUPS_STORAGE_KEY = 'babyjohn_settings_sidebar_groups_v1';

const DEFAULT_EXPANDED_GROUPS: Record<SidebarGroupKey, boolean> = {
  family: true,
  central: false,
  appearance: false,
  system: false,
};

function loadExpandedGroups(): Record<SidebarGroupKey, boolean> {
  try {
    const raw = localStorage.getItem(SETTINGS_GROUPS_STORAGE_KEY);
    if (!raw) return DEFAULT_EXPANDED_GROUPS;
    return { ...DEFAULT_EXPANDED_GROUPS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_EXPANDED_GROUPS;
  }
}

export const SettingsSidebar: React.FC<SettingsSidebarProps> = ({
  isOpen,
  onClose,
  onNavigateTo,
  activeRemindersCount = 0,
  pendingAlarmsCount = 0,
  syncPendingCount = 0,
  isOnline = true,
  isSyncing = false,
}) => {
  const currentPalette = themeService.getCurrentPalette();
  const [expandedGroups, setExpandedGroups] = useState<Record<SidebarGroupKey, boolean>>(() =>
    loadExpandedGroups()
  );

  const toggleGroup = (key: SidebarGroupKey) => {
    setExpandedGroups((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(SETTINGS_GROUPS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const totalPending =
    activeRemindersCount + pendingAlarmsCount + (syncPendingCount > 0 ? syncPendingCount : 0);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-start pointer-events-auto animate-in fade-in duration-200">
          {/* Subtle Frosted Backdrop as a Semantic Button */}
          <button
            type="button"
            aria-label="Fechar menu lateral"
            onClick={onClose}
            className="absolute inset-0 bg-[var(--color-dominant)]/25 backdrop-blur-[2px] cursor-pointer border-none p-0 m-0 w-full h-full"
          />

          {/* Sidebar Drawer */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Configurações e Ajustes"
            className="relative w-[38vw] min-w-[264px] max-w-[500px] sm:w-[36vw] md:w-[35vw] lg:w-[32vw] h-full bg-[var(--color-dominant)] border-r border-[var(--color-border)] rounded-r-2xl text-[var(--color-text-primary)] flex flex-col shadow-2xl z-10 overflow-hidden animate-in slide-in-from-left duration-200"
          >
            {/* Header Bar */}
            <div className="p-3 sm:p-4 border-b border-[var(--color-border)] flex items-center justify-between bg-[var(--color-secondary)] relative z-10 shrink-0">
              <div className="flex items-center space-x-2 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[var(--color-accent)]/20 border border-[var(--color-accent)]/30 flex items-center justify-center text-[var(--color-accent-fg)] shrink-0">
                  <Sliders className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-xs sm:text-sm font-extrabold tracking-tight text-[var(--color-card-text)] truncate">
                      Configurações
                    </h2>
                    {totalPending > 0 && (
                      <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-ping shrink-0" />
                    )}
                  </div>
                  <p className="text-xs sm:text-xs text-[var(--color-card-text)]/75 truncate">Menu & Ajustes</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar menu"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[var(--color-dominant)]/60 hover:bg-[var(--color-dominant)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition cursor-pointer active:scale-95 shrink-0 ml-1.5 shadow-sm"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>

            {/* Scrollable Components Menu */}
            <div className="flex-1 overflow-y-auto p-2.5 sm:p-3.5 space-y-3 sm:space-y-3.5 no-scrollbar relative z-10">
              {/* Quick Status Card */}
              <div className="p-2 sm:p-2.5 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)] border border-[var(--color-border)] space-y-1.5 shadow-sm">
                <div className="flex items-center justify-between text-xs sm:text-xs font-bold text-[var(--color-card-text)]">
                  <span className="flex items-center gap-1 truncate">
                    <Sparkles className="w-3 h-3 text-[var(--color-accent-fg)] shrink-0" />
                    Tema: {currentPalette.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isOnline ? 'bg-[var(--color-success)]' : 'bg-[var(--color-warning)] animate-pulse'
                      }`}
                      title={isOnline ? 'Online' : 'Offline'}
                    />
                    <span className="text-caption whitespace-nowrap shrink-0 text-[var(--color-card-text)]/80 font-mono">
                      {isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                </div>

                {/* 60/30/10 Miniature Bar */}
                <div className="h-1.5 rounded-full overflow-hidden flex border border-[var(--color-border)] shadow-inner">
                  <div className="w-[60%]" style={{ backgroundColor: currentPalette.dominant }} title="60% Fundo" />
                  <div className="w-[30%]" style={{ backgroundColor: currentPalette.secondary }} title="30% Cards" />
                  <div className="w-[10%]" style={{ backgroundColor: currentPalette.accent }} title="10% CTA" />
                </div>
              </div>

              {/* SEÇÃO 0: FAMÍLIA, ÁLBUNS & COMPARTILHAMENTO */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => toggleGroup('family')}
                  aria-expanded={expandedGroups.family}
                  className="w-full min-h-[34px] px-2 py-1.5 rounded-xl hover:bg-[var(--color-secondary)]/60 flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <span className="text-caption sm:text-caption font-extrabold uppercase tracking-wider text-[var(--color-text-secondary)]">
                    Família &amp; Pacotes
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--color-text-secondary)] transition-transform duration-200 shrink-0 ${
                      expandedGroups.family ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {expandedGroups.family && (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateTo('familySharing');
                      }}
                      className="w-full p-2 sm:p-2.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/40 flex items-center justify-between transition cursor-pointer text-left group"
                    >
                      <div className="flex items-center space-x-2 min-w-0">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--color-accent)]/20 text-[var(--color-accent-fg)] flex items-center justify-center shrink-0 border border-[var(--color-accent)]/40">
                          <Images className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xs sm:text-xs font-bold text-[var(--color-card-text)] transition truncate">
                            Álbuns &amp; Tokens
                          </h3>
                          <p className="text-xs text-[var(--color-card-text)]/70 truncate hidden sm:block">
                            Fotos, resumos e pacotes
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--color-card-text)]/60 group-hover:text-[var(--color-card-text)] transition shrink-0 ml-1" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateTo('guestTokenEntry');
                      }}
                      className="w-full p-2 rounded-xl bg-[var(--color-secondary)]/80 hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/30 flex items-center justify-between transition cursor-pointer text-left group"
                    >
                      <div className="flex items-center space-x-2 min-w-0">
                        <KeyRound className="w-3.5 h-3.5 text-[var(--color-accent-fg)] shrink-0" />
                        <span className="text-xs sm:text-xs text-[var(--color-card-text)] truncate">
                          Entrar com Token
                        </span>
                      </div>
                      <ChevronRight className="w-3 h-3 text-[var(--color-card-text)]/60" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateTo('onboarding');
                      }}
                      className="w-full p-2 rounded-xl bg-[var(--color-secondary)]/80 hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/30 flex items-center justify-between transition cursor-pointer text-left group"
                    >
                      <div className="flex items-center space-x-2 min-w-0">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent-fg)] shrink-0" />
                        <span className="text-xs sm:text-xs text-[var(--color-card-text)] truncate">
                          Boas-vindas &amp; Avatar
                        </span>
                      </div>
                      <ChevronRight className="w-3 h-3 text-[var(--color-card-text)]/60" />
                    </button>
                  </div>
                )}
              </div>

              {/* SEÇÃO 1: CENTRAL DE AÇÕES & PENDÊNCIAS */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => toggleGroup('central')}
                  aria-expanded={expandedGroups.central}
                  className="w-full min-h-[34px] px-2 py-1.5 rounded-xl hover:bg-[var(--color-secondary)]/60 flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <span className="text-caption sm:text-caption font-extrabold uppercase tracking-wider text-[var(--color-text-secondary)]">
                    Central & Alertas
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {totalPending > 0 && (
                      <span className="text-caption whitespace-nowrap shrink-0 text-[var(--color-accent-fg)] font-extrabold">
                        {totalPending} pendente{totalPending > 1 ? 's' : ''}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[var(--color-text-secondary)] transition-transform duration-200 shrink-0 ${
                        expandedGroups.central ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {expandedGroups.central && (
                  <div className="space-y-1.5">

                {/* 1. NOTIFICAÇÕES */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('notifications');
                  }}
                  className="w-full p-2 sm:p-2.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/40 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--color-accent)]/20 text-[var(--color-accent-fg)] flex items-center justify-center shrink-0 border border-[var(--color-accent)]/40">
                      <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-1.5">
                        <h3 className="text-xs sm:text-xs font-bold text-[var(--color-card-text)] transition truncate">
                          Notificações
                        </h3>
                      </div>
                      <p className="text-xs text-[var(--color-card-text)]/70 truncate hidden sm:block">
                        Alarmes e avisos
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0 ml-1">
                    {pendingAlarmsCount > 0 ? (
                      <span className="text-xs text-[var(--color-accent-fg)] font-bold">
                        {pendingAlarmsCount}
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--color-success-fg)] font-semibold hidden sm:inline">
                        Ativo
                      </span>
                    )}
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--color-card-text)]/60 group-hover:text-[var(--color-card-text)] transition" />
                  </div>
                </button>

                {/* 2. SINCRONIZAÇÃO */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('sync');
                  }}
                  className="w-full p-2 sm:p-2.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/40 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--color-accent)]/20 text-[var(--color-accent-fg)] flex items-center justify-center shrink-0 border border-[var(--color-accent)]/40">
                      {isSyncing ? (
                        <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin text-[var(--color-accent-fg)]" />
                      ) : !isOnline ? (
                        <WifiOff className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--color-warning-fg)]" />
                      ) : (
                        <Cloud className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--color-accent-fg)]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs sm:text-xs font-bold text-[var(--color-card-text)] transition truncate">
                        Sincronização
                      </h3>
                      <p className="text-xs text-[var(--color-card-text)]/70 truncate hidden sm:block">
                        Offline & Banco Nuvem
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0 ml-1">
                    {isSyncing ? (
                      <span className="text-xs text-[var(--color-accent-fg)] font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
                        Gravando
                      </span>
                    ) : syncPendingCount > 0 ? (
                      <span className="text-caption whitespace-nowrap shrink-0 text-[var(--color-warning-fg)] font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-warning)] animate-pulse" />
                        {syncPendingCount} pendente{syncPendingCount > 1 ? 's' : ''}
                      </span>
                    ) : !isOnline ? (
                      <span className="text-caption whitespace-nowrap shrink-0 text-[var(--color-warning-fg)] font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-warning)]" />
                        Offline
                      </span>
                    ) : (
                      <span className="text-caption whitespace-nowrap shrink-0 text-[var(--color-success-fg)] font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)]" />
                        Nuvem OK
                      </span>
                    )}
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--color-card-text)]/60 group-hover:text-[var(--color-card-text)] transition" />
                  </div>
                </button>

                {/* 3. SUGESTÕES & FEEDBACK */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('feedback');
                  }}
                  className="w-full p-2 sm:p-2.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/40 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--color-accent)]/20 text-[var(--color-accent-fg)] flex items-center justify-center shrink-0 border border-[var(--color-accent)]/40">
                      <MessageSquareHeart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs sm:text-xs font-bold text-[var(--color-card-text)] transition truncate">
                        Sugestões
                      </h3>
                      <p className="text-xs text-[var(--color-card-text)]/70 truncate hidden sm:block">
                        Opiniões e ideias
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0 ml-1">
                    <span className="text-caption whitespace-nowrap shrink-0 text-[var(--color-accent-fg)] font-bold">
                      Feedback
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--color-card-text)]/60 group-hover:text-[var(--color-card-text)] transition" />
                  </div>
                </button>

                {/* 4. LEMBRETES */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('reminders');
                  }}
                  className="w-full p-2 sm:p-2.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-warning)]/40 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--color-warning)]/20 text-[var(--color-warning-fg)] flex items-center justify-center shrink-0 border border-[var(--color-warning)]/40">
                      <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs sm:text-xs font-bold text-[var(--color-card-text)] transition truncate">
                        Lembretes
                      </h3>
                      <p className="text-xs text-[var(--color-card-text)]/70 truncate hidden sm:block">
                        Rotina & intervalos
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0 ml-1">
                    {activeRemindersCount > 0 ? (
                      <span className="text-xs text-[var(--color-accent-fg)] font-bold">
                        {activeRemindersCount} ativo{activeRemindersCount > 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span className="text-caption whitespace-nowrap shrink-0 text-[var(--color-card-text)]/60 hidden sm:inline">
                        0 ativos
                      </span>
                    )}
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--color-card-text)]/60 group-hover:text-[var(--color-card-text)] transition" />
                  </div>
                </button>
                  </div>
                )}
              </div>

              {/* SEÇÃO 2: APARÊNCIA & DESIGN */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => toggleGroup('appearance')}
                  aria-expanded={expandedGroups.appearance}
                  className="w-full min-h-[34px] px-2 py-1.5 rounded-xl hover:bg-[var(--color-secondary)]/60 flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <span className="text-caption sm:text-caption font-extrabold uppercase tracking-wider text-[var(--color-text-secondary)]">
                    Aparência
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--color-text-secondary)] transition-transform duration-200 shrink-0 ${
                      expandedGroups.appearance ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {expandedGroups.appearance && (
                  <div className="space-y-1.5">

                {/* Cores 60/30/10 */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('colors');
                  }}
                  className="w-full p-2 sm:p-2.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/40 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--color-accent)]/20 text-[var(--color-accent-fg)] flex items-center justify-center shrink-0 border border-[var(--color-accent)]/40">
                      <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs sm:text-xs font-bold text-[var(--color-card-text)] transition truncate">
                        Cores 60/30/10
                      </h3>
                      <p className="text-xs text-[var(--color-card-text)]/70 truncate hidden sm:block">
                        Paletas e regra de cor
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--color-card-text)]/60 group-hover:text-[var(--color-card-text)] transition shrink-0 ml-1" />
                </button>

                {/* Tipografia */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('typography');
                  }}
                  className="w-full p-2 sm:p-2.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/40 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--color-accent)]/20 text-[var(--color-accent-fg)] flex items-center justify-center shrink-0 border border-[var(--color-accent)]/40">
                      <Type className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs sm:text-xs font-bold text-[var(--color-card-text)] transition truncate">
                        Tipografia
                      </h3>
                      <p className="text-xs text-[var(--color-card-text)]/70 truncate hidden sm:block">
                        Família de fontes
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--color-card-text)]/60 group-hover:text-[var(--color-card-text)] transition shrink-0 ml-1" />
                </button>

                {/* Formas & Brilho */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('shapes');
                  }}
                  className="w-full p-2 sm:p-2.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-warning)]/40 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--color-warning)]/20 text-[var(--color-warning-fg)] flex items-center justify-center shrink-0 border border-[var(--color-warning)]/40">
                      <Box className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs sm:text-xs font-bold text-[var(--color-card-text)] transition truncate">
                        Formas & Brilho
                      </h3>
                      <p className="text-xs text-[var(--color-card-text)]/70 truncate hidden sm:block">
                        Cantos e efeito neon
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--color-card-text)]/60 group-hover:text-[var(--color-card-text)] transition shrink-0 ml-1" />
                </button>
                  </div>
                )}
              </div>

              {/* SEÇÃO 3: SISTEMA & INTEGRAÇÕES */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => toggleGroup('system')}
                  aria-expanded={expandedGroups.system}
                  className="w-full min-h-[34px] px-2 py-1.5 rounded-xl hover:bg-[var(--color-secondary)]/60 flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <span className="text-caption sm:text-caption font-extrabold uppercase tracking-wider text-[var(--color-text-secondary)]">
                    Sistema
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--color-text-secondary)] transition-transform duration-200 shrink-0 ${
                      expandedGroups.system ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {expandedGroups.system && (
                  <div className="space-y-1.5">

                {/* Calendário */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('calendar');
                  }}
                  className="w-full p-2 sm:p-2.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-success)]/40 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--color-success)]/20 text-[var(--color-success-fg)] flex items-center justify-center shrink-0 border border-[var(--color-success)]/40">
                      <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs sm:text-xs font-bold text-[var(--color-card-text)] transition truncate">
                        Calendário
                      </h3>
                      <p className="text-xs text-[var(--color-card-text)]/70 truncate hidden sm:block">
                        Google Agenda e ICS
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--color-card-text)]/60 group-hover:text-[var(--color-card-text)] transition shrink-0 ml-1" />
                </button>

                {/* Permissões */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('diagnostics');
                  }}
                  className="w-full p-2 rounded-xl bg-[var(--color-secondary)]/80 hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/30 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-accent-fg)] shrink-0" />
                    <span className="text-xs sm:text-xs text-[var(--color-card-text)] truncate">Permissões</span>
                  </div>
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <span className="text-caption whitespace-nowrap shrink-0 text-[var(--color-accent-fg)] font-semibold">
                      Checar
                    </span>
                    <ChevronRight className="w-3 h-3 text-[var(--color-card-text)]/60" />
                  </div>
                </button>

                {/* Guia VPS */}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTo('docker');
                  }}
                  className="w-full p-2 rounded-xl bg-[var(--color-secondary)]/80 hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] hover:border-[var(--color-warning)]/30 flex items-center justify-between transition cursor-pointer text-left group"
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <HelpCircle className="w-3.5 h-3.5 text-[var(--color-warning-fg)] shrink-0" />
                    <span className="text-xs sm:text-xs text-[var(--color-card-text)] truncate">Guia VPS Docker</span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-[var(--color-card-text)]/60" />
                </button>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-2.5 border-t border-[var(--color-border)] text-center text-xs sm:text-xs text-[var(--color-text-secondary)] bg-[var(--color-secondary)]/40 relative z-10 shrink-0">
              Baby John · Configurações
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
