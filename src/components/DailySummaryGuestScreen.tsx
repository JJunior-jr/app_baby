import React from 'react';
import {
  Moon,
  Baby,
  Shirt,
  Clock,
  Images,
  BookOpen,
  Calendar,
} from 'lucide-react';
import { ActivityItem, DailySummary, GuestAccessSession, PhotoAlbum } from '../types';
import { getBrazilDateString } from '../services/brazilTime';
import { TabType } from './BottomNav';

interface DailySummaryGuestScreenProps {
  guestSession: GuestAccessSession;
  activities: ActivityItem[];
  dailySummary: DailySummary;
  permittedAlbums: PhotoAlbum[];
  onNavigateTab: (tab: TabType) => void;
}

export const DailySummaryGuestScreen: React.FC<DailySummaryGuestScreenProps> = ({
  guestSession,
  activities,
  dailySummary,
  permittedAlbums,
  onNavigateTab,
}) => {
  const todayStr = getBrazilDateString();
  const todayActivities = activities.filter((a) => a.dateStr === todayStr);
  const recentActivities = (todayActivities.length > 0 ? todayActivities : activities).slice(0, 6);

  const sleepHours = Math.floor(dailySummary.totalSleepMinutes / 60);
  const sleepMins = dailySummary.totalSleepMinutes % 60;

  const canSeeAlbums =
    guestSession.grantedScopes.includes('album_specific') ||
    guestSession.grantedScopes.includes('albums_all');
  const canSeeDiary = guestSession.grantedScopes.includes('screen_diary');
  const canSeeRoutines = guestSession.grantedScopes.includes('screen_routines');

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'sono':
        return <Moon className="w-4 h-4 text-amber-300" />;
      case 'amamentacao':
        return <Baby className="w-4 h-4 text-purple-300" />;
      case 'fralda':
        return <Shirt className="w-4 h-4 text-teal-300" />;
      default:
        return <Clock className="w-4 h-4 text-[var(--color-accent-fg)]" />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4.5 pt-3 pb-6 space-y-4 no-scrollbar">
      {/* Header */}
      <header className="space-y-1">
        <p className="text-xs text-[var(--color-text-secondary)]">
          Compartilhado por {guestSession.ownerName} · Token {guestSession.tokenCode}
        </p>
        <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Resumo do Dia · {guestSession.babyName}
        </h1>
      </header>

      {/* Main 3 Daily Metrics */}
      <section className="grid grid-cols-3 gap-2.5">
        <div className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-[var(--color-warning-fg)]">
            <Moon className="w-4 h-4" />
            <span className="text-xs font-semibold text-[var(--color-card-text)]/80">Sono</span>
          </div>
          <p className="text-lg font-extrabold text-[var(--color-card-text)] tabular-nums">
            {sleepHours}h {String(sleepMins).padStart(2, '0')}m
          </p>
        </div>

        <div className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-[var(--color-accent-fg)]">
            <Baby className="w-4 h-4" />
            <span className="text-xs font-semibold text-[var(--color-card-text)]/80">Mamadas</span>
          </div>
          <p className="text-lg font-extrabold text-[var(--color-card-text)] tabular-nums">
            {dailySummary.breastfeedingSessions}x
          </p>
        </div>

        <div className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-[var(--color-accent-fg)]">
            <Shirt className="w-4 h-4" />
            <span className="text-xs font-semibold text-[var(--color-card-text)]/80">Fraldas</span>
          </div>
          <p className="text-lg font-extrabold text-[var(--color-card-text)] tabular-nums">
            {dailySummary.diaperChanges}x
          </p>
        </div>
      </section>

      {/* Shortcut cards for other permitted features */}
      {(canSeeAlbums || canSeeDiary || canSeeRoutines) && (
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {canSeeAlbums && (
            <button
              type="button"
              onClick={() => onNavigateTab('albuns')}
              className="bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] rounded-2xl p-3.5 text-left flex items-center justify-between cursor-pointer transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/20 border border-[var(--color-accent)]/30 flex items-center justify-center text-[var(--color-accent-fg)] shrink-0">
                  <Images className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--color-card-text)] truncate">Álbuns liberados</p>
                  <p className="text-xs text-[var(--color-card-text)]/70 tabular-nums">
                    {permittedAlbums.length} {permittedAlbums.length === 1 ? 'álbum disponível' : 'álbuns disponíveis'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[var(--color-accent-fg)] shrink-0 ml-2">Abrir</span>
            </button>
          )}

          {canSeeDiary && (
            <button
              type="button"
              onClick={() => onNavigateTab('diario')}
              className="bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] rounded-2xl p-3.5 text-left flex items-center justify-between cursor-pointer transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/20 border border-[var(--color-accent)]/30 flex items-center justify-center text-[var(--color-accent-fg)] shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--color-card-text)] truncate">Diário completo</p>
                  <p className="text-xs text-[var(--color-card-text)]/70">Visualizar linha do tempo</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[var(--color-accent-fg)] shrink-0 ml-2">Ver</span>
            </button>
          )}

          {canSeeRoutines && (
            <button
              type="button"
              onClick={() => onNavigateTab('rotinas')}
              className="bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] rounded-2xl p-3.5 text-left flex items-center justify-between cursor-pointer transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-success)]/20 border border-[var(--color-success)]/30 flex items-center justify-center text-[var(--color-success-fg)] shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--color-card-text)] truncate">Rotinas do bebê</p>
                  <p className="text-xs text-[var(--color-card-text)]/70">Horários previstos do dia</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[var(--color-success-fg)] shrink-0 ml-2">Abrir</span>
            </button>
          )}
        </section>
      )}

      {/* Recent Timeline Highlights */}
      <section className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--color-card-text)]">Últimos registros</h2>
          <span className="text-xs text-[var(--color-card-text)]/70 tabular-nums">Somente leitura</span>
        </div>

        {recentActivities.length === 0 ? (
          <p className="text-xs text-[var(--color-card-text)]/70 py-4 text-center">
            Nenhuma atividade registrada recentemente.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {recentActivities.map((act) => (
              <div key={act.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[var(--color-dominant)] border border-[var(--color-border)] flex items-center justify-center shrink-0">
                    {getActivityIcon(act.type)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--color-card-text)] truncate">{act.title}</p>
                    <p className="text-xs text-[var(--color-card-text)]/70 truncate">
                      {act.subtitle || act.period} · {act.dateStr}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono text-[var(--color-card-text)]/80 tabular-nums shrink-0">
                  {act.timeStr}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
