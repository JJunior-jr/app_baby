import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Calendar,
  Filter,
  Plus,
  Moon,
  Baby,
  Utensils,
  Shirt,
  MoreVertical,
  BarChart2,
  Trash2,
  Edit3,
  Sparkles,
  Droplets,
  Clock,
  CheckCircle2,
  Sun,
  Sunrise,
  ClipboardList,
  Milk,
  Search,
  Share2,
} from 'lucide-react';
import { ActivityItem, DailySummary } from '../types';
import { CalendarModal } from './modals/CalendarModal';
import { DiaryTopSummary } from './DiaryTopSummary';
import { useAppStore } from '../services/store';
import { resolveBabyProfile } from '../utils/babyName';

interface DiaryScreenProps {
  activities: ActivityItem[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  selectedFilter: string;
  onSelectFilter?: (filter: string) => void;
  onOpenFilterModal: () => void;
  onOpenActivitySheet: () => void;
  onDeleteActivity: (id: string) => void;
  onUpdateActivity?: (id: string, updates: Partial<ActivityItem>) => void;
  onEditActivity: (activity: ActivityItem) => void;
  dailySummary: DailySummary;
  onOpenCalendarSync?: () => void;
  readOnly?: boolean;
  onOpenSharing?: () => void;
}

export const DiaryScreen: React.FC<DiaryScreenProps> = ({
  activities,
  selectedDate,
  onSelectDate,
  selectedFilter,
  onSelectFilter,
  onOpenFilterModal,
  onOpenActivitySheet,
  onDeleteActivity,
  onUpdateActivity,
  onEditActivity,
  dailySummary,
  onOpenCalendarSync,
  readOnly = false,
  onOpenSharing,
}) => {
  const currentUser = useAppStore((s) => s.currentUser);
  const onboardingState = useAppStore((s) => s.onboardingState);
  const baby = resolveBabyProfile(currentUser, onboardingState);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState<boolean>(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState<boolean>(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const selectedDayRef = useRef<HTMLButtonElement | null>(null);

  // Generate continuous list of days for current month (or centered around selected date)
  const daysList = useMemo(() => {
    const parsed = new Date(selectedDate + 'T12:00:00');
    const year = isNaN(parsed.getTime()) ? 2026 : parsed.getFullYear();
    const month = isNaN(parsed.getTime()) ? 7 : parsed.getMonth(); // 7 = August

    const totalDays = new Date(year, month + 1, 0).getDate();
    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const list = [];

    for (let d = 1; d <= totalDays; d++) {
      const dStr = String(d).padStart(2, '0');
      const mStr = String(month + 1).padStart(2, '0');
      const dateStr = `${year}-${mStr}-${dStr}`;
      const dateObj = new Date(year, month, d, 12);
      const dayName = dayNames[dateObj.getDay()];
      list.push({ day: dayName, num: d, dateStr });
    }
    return list;
  }, [selectedDate]);

  // Compute activity counts by date for dot indicators
  const activityCountByDate = useMemo(() => {
    const counts: Record<string, number> = {};
    activities.forEach((act) => {
      if (act.dateStr) {
        counts[act.dateStr] = (counts[act.dateStr] || 0) + 1;
      }
    });
    return counts;
  }, [activities]);

  // Auto-scroll selected day into view with smooth momentum
  useEffect(() => {
    if (selectedDayRef.current) {
      selectedDayRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [selectedDate]);

  // Format selected date for display label
  const formattedDateLabel = useMemo(() => {
    try {
      const parts = selectedDate.split('-');
      if (parts.length === 3) {
        const d = parseInt(parts[2], 10);
        const m = parseInt(parts[1], 10);
        const monthShortNames = [
          'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
          'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
        ];
        const dateObj = new Date(parseInt(parts[0], 10), m - 1, d, 12);
        const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        const dayName = dayNames[dateObj.getDay()];
        return `${dayName}, ${d} ${monthShortNames[m - 1]}`;
      }
    } catch {
      // fallback
    }
    return selectedDate;
  }, [selectedDate]);

  // Toggle filter by clicking summary icons
  const handleToggleFilter = (filterType: string) => {
    const nextFilter = selectedFilter === filterType ? 'all' : filterType;
    if (onSelectFilter) {
      onSelectFilter(nextFilter);
    }
  };

  // Filter activities based on date and filter
  const filteredActivities = activities.filter((act) => {
    const matchesDate = act.dateStr === selectedDate;
    if (!matchesDate) return false;
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'amamentacao') return act.type === 'amamentacao';
    if (selectedFilter === 'sono') return act.type === 'sono';
    if (selectedFilter === 'fralda') return act.type === 'fralda';
    if (selectedFilter === 'comeu' || selectedFilter === 'alimentacao') return act.type === 'comeu';
    return true;
  });

  // Group activities by period
  const periods = ['Noite', 'Tarde', 'Manhã'] as const;

  const renderIcon = (type: string, isCustom = false) => {
    switch (type) {
      case 'sono':
        return <Moon className="w-4 h-4 text-amber-400 fill-current" />;
      case 'amamentacao':
        return <Baby className="w-4 h-4 text-purple-400" />;
      case 'fralda':
        return <Shirt className="w-4 h-4 text-teal-300" />;
      case 'comeu':
        return <Utensils className="w-4 h-4 text-rose-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-[var(--color-accent-fg)]" />;
    }
  };

  const getFilterLabel = () => {
    switch (selectedFilter) {
      case 'amamentacao':
        return 'Amamentação';
      case 'sono':
        return 'Sono';
      case 'fralda':
        return 'Fralda';
      case 'comeu':
      case 'alimentacao':
        return 'Alimentação';
      case 'remedio':
        return 'Remédio';
      case 'humor':
        return 'Humor';
      default:
        return 'Todas as atividades';
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative">
      
      {/* Top Filter Buttons Bar */}
      <section className="px-4.5 pt-2 pb-2 flex items-center space-x-2 shrink-0 overflow-x-auto no-scrollbar">
        {/* Filter button */}
        <button
          type="button"
          onClick={onOpenFilterModal}
          className={`flex items-center space-x-1.5 px-3.5 py-2 min-h-[36px] touch-target rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer ${
            selectedFilter !== 'all'
              ? 'border border-[var(--color-border)]/30 shadow-sm'
              : 'bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] hover:border-[var(--color-border-hover)]'
          }`}
          style={
            selectedFilter !== 'all'
              ? { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }
              : undefined
          }
        >
          <Filter className="w-3.5 h-3.5" />
          <span>{getFilterLabel()}</span>
        </button>

        {/* Date scope button - opens calendar */}
        <button
          type="button"
          onClick={() => setIsCalendarModalOpen(true)}
          className="flex items-center space-x-1.5 px-3.5 py-2 min-h-[36px] touch-target rounded-xl bg-[var(--color-secondary)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-card-text)] shrink-0 hover:border-[var(--color-border-hover)] transition cursor-pointer shadow-sm"
        >
          <Calendar className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" />
          <span>{formattedDateLabel}</span>
        </button>

        {!readOnly && onOpenSharing && (
          <button
            type="button"
            onClick={onOpenSharing}
            className="flex items-center space-x-1.5 px-3 py-2 min-h-[36px] touch-target rounded-xl bg-[var(--color-secondary)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-card-text)] shrink-0 hover:border-[var(--color-accent)] transition cursor-pointer shadow-sm ml-auto"
          >
            <Share2 className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" />
            <span>Compartilhar</span>
          </button>
        )}
      </section>

      {/* Week Day Strip Selector - Swipeable & Floating */}
      <section
        className="px-3.5 py-2.5 flex items-center shrink-0 border-b backdrop-blur-lg gap-2 transition-colors"
        style={{
          backgroundColor: 'var(--color-dominant)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Open Calendar Month Picker Button */}
        <button
          type="button"
          onClick={() => setIsCalendarModalOpen(true)}
          aria-label="Abrir calendário completo"
          title="Ver calendário do mês"
          className="w-11 h-16 rounded-2xl border flex flex-col items-center justify-center text-[var(--color-card-text)] shrink-0 transition-all duration-300 hover:-translate-y-1 active:scale-92 group cursor-pointer"
          style={{
            backgroundColor: 'var(--color-secondary)',
            borderColor: 'var(--color-border)',
            borderRadius: 'var(--app-card-radius)',
          }}
        >
          <Calendar className="w-5 h-5 group-hover:scale-110 transition-transform text-[var(--color-accent-fg)]" />
          <span className="text-caption font-extrabold text-[var(--color-card-text)] mt-1 uppercase tracking-tighter">
            Mês
          </span>
        </button>

        {/* Scrollable / Swipeable Floating Days Strip */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-x-auto no-scrollbar scroll-smooth flex items-center space-x-2 py-1 px-1 touch-pan-x snap-x"
        >
          {daysList.map((d) => {
            const isSelected = selectedDate === d.dateStr;
            const hasActivities = (activityCountByDate[d.dateStr] || 0) > 0;
            const isToday = d.dateStr === '2026-08-19';

            return (
              <button
                key={d.dateStr}
                ref={isSelected ? selectedDayRef : null}
                type="button"
                onClick={() => onSelectDate(d.dateStr)}
                className={`relative shrink-0 w-12 h-16 flex flex-col items-center justify-between py-2 px-1 transition-all duration-300 ease-out snap-center cursor-pointer select-none overflow-hidden ${
                  isSelected
                    ? 'font-black scale-105 -translate-y-1 shadow-lg ring-2 ring-purple-300/80'
                    : 'text-[var(--color-card-text)] border hover:-translate-y-1 active:scale-92'
                }`}
                style={{
                  backgroundColor: isSelected ? 'var(--color-accent)' : 'var(--color-secondary)',
                  color: isSelected ? 'var(--color-accent-text)' : 'var(--color-card-text)',
                  borderColor: isSelected ? 'transparent' : 'var(--color-border)',
                  borderRadius: 'var(--app-card-radius)',
                }}
              >
                {/* Day name */}
                <span
                  className={`text-caption uppercase tracking-wider relative z-10 ${
                    isSelected ? 'font-black' : 'font-semibold opacity-75'
                  }`}
                >
                  {d.day}
                </span>

                {/* Day number */}
                <span
                  className={`text-base tracking-tight relative z-10 leading-none ${
                    isSelected
                      ? 'font-black'
                      : isToday
                      ? 'font-extrabold text-[var(--color-accent-fg)]'
                      : 'font-extrabold'
                  }`}
                >
                  {d.num}
                </span>

                {/* Activity & Today Indicators */}
                <div className="flex items-center gap-1 relative z-10 h-2">
                  {isSelected ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  ) : hasActivities ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] shadow-[0_0_6px_rgba(168,85,247,0.7)]" />
                  ) : isToday ? (
                    <span className="w-1 h-1 rounded-full bg-[var(--color-accent)]/60" />
                  ) : (
                    <span className="w-1 h-1 opacity-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content Area: Timeline OR Empty State */}
      <div className="flex-1 overflow-y-auto px-4.5 pt-3 pb-32 no-scrollbar">
        {/* Top Summary: Ofertado/Consumido, Sono/Acordado, e Resumo Dinâmico em Tempo Real */}
        <DiaryTopSummary
          activities={activities}
          selectedDate={selectedDate}
          dailySummary={dailySummary}
        />

        {filteredActivities.length === 0 ? (
          /* Empty State matching Image 17 */
          <div className="flex flex-col items-center justify-center pt-10 px-4 text-center">
            {/* Badge container */}
            <div className="relative w-44 h-44 mb-6 flex items-center justify-center">
              <div className="relative w-36 h-36 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] flex flex-col items-center justify-center p-4 shadow-sm">
                <ClipboardList className="w-10 h-10 text-[var(--color-accent-fg)] mb-2" />
                <span className="text-xs font-bold tracking-wider">BABY JOHN DIÁRIO</span>
              </div>
            </div>

            <h2 className="text-xl font-extrabold text-[var(--color-text-primary)] tracking-tight mb-1.5">
              A história {baby.withArticleDe} começa aqui
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] max-w-xs leading-relaxed mb-6 font-normal">
              Faça o primeiro registro e ele aparece aqui na hora.
            </p>

            {!readOnly && (
              <button
                type="button"
                onClick={onOpenActivitySheet}
                className="px-6 py-3.5 rounded-xl font-extrabold text-sm shadow-md active:scale-95 transition flex items-center space-x-2"
                style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Registrar agora</span>
              </button>
            )}
          </div>
        ) : (
          /* Timeline */
          <div className="space-y-5">
            {periods.map((period) => {
              const periodActivities = filteredActivities.filter((a) => a.period === period);
              if (periodActivities.length === 0) return null;

              return (
                <section key={period} className="space-y-3">
                  {/* Period Header - Clean badge */}
                  <div className="flex items-center justify-between pt-1.5 pb-0.5">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-secondary)] border border-[var(--color-border)] shadow-xs text-xs font-bold text-[var(--color-card-text)] tracking-wide uppercase">
                      {period === 'Noite' ? (
                        <Moon className="w-3.5 h-3.5 text-blue-400" />
                      ) : period === 'Tarde' ? (
                        <Sunrise className="w-3.5 h-3.5 text-[var(--color-warning-fg)]" />
                      ) : (
                        <Sun className="w-3.5 h-3.5 text-amber-300" />
                      )}
                      <span>{period}</span>
                    </div>
                    <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                      {periodActivities.length} {periodActivities.length === 1 ? 'registro' : 'registros'}
                    </span>
                  </div>

                  {/* Activity Cards List */}
                  <div className="space-y-3">
                    {periodActivities.map((act) => (
                      <div key={act.id} className={`relative ${activeMenuId === act.id ? 'z-50' : ''}`}>
                        <div
                          className={`p-3.5 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)] text-[var(--color-card-text)] border border-[var(--color-border)] shadow-sm transition relative overflow-visible ${
                            act.type === 'fralda'
                              ? 'border-[var(--color-accent)]/40'
                              : act.isInProgress
                              ? 'border-[var(--color-accent)] ring-1 ring-purple-400/50'
                              : ''
                          }`}
                        >
                          <div className="flex items-center justify-between relative z-10">
                            {/* Title & Icon */}
                            <div className="flex items-center space-x-2.5">
                              <div className="w-9 h-9 rounded-xl bg-[var(--color-dominant)]/15 border border-[var(--color-border)] flex items-center justify-center">
                                {renderIcon(act.type)}
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <h3 className="text-sm font-bold tracking-tight leading-tight">
                                    {act.title}
                                  </h3>
                                  {act.isInProgress && (
                                    <span className="text-[var(--color-warning-fg)] text-xs font-bold flex items-center gap-1.5 animate-pulse">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-warning)]"></span>
                                      Em andamento
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center space-x-2 text-xs opacity-85 font-medium mt-0.5">
                                  <span className="font-mono font-semibold">{act.timeStr}</span>
                                  {act.subtitle && (
                                    <>
                                      <span className="opacity-40">·</span>
                                      <span className="font-semibold">{act.subtitle}</span>
                                    </>
                                  )}
                                  {act.assignee && (
                                    <>
                                      <span className="opacity-40">·</span>
                                      <span className="opacity-80">{act.assignee}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* 3-Dots Action Menu - hidden in readOnly guest mode */}
                            {!readOnly && (
                              <div className="relative z-30">
                                <button
                                  type="button"
                                  onClick={() => setActiveMenuId(activeMenuId === act.id ? null : act.id)}
                                  aria-label="Mais opções"
                                  className="touch-target p-1.5 opacity-75 hover:opacity-100 rounded-lg transition hover:bg-[var(--color-dominant)]/15 active:scale-95 cursor-pointer"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>

                                {activeMenuId === act.id && (
                                  <>
                                    <div
                                      className="fixed inset-0 z-40"
                                      onClick={() => setActiveMenuId(null)}
                                    />
                                    <div className="absolute right-0 top-8 w-40 bg-[var(--color-secondary)] backdrop-blur-2xl rounded-[var(--app-card-radius)] shadow-2xl border border-[var(--color-border)] py-1.5 z-50 animate-in fade-in-50 zoom-in-95 duration-150 text-[var(--color-card-text)]">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onEditActivity(act);
                                          setActiveMenuId(null);
                                        }}
                                        className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-[var(--color-dominant)]/15 flex items-center space-x-2 transition cursor-pointer"
                                      >
                                        <Edit3 className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" />
                                        <span>Editar</span>
                                      </button>
                                      <div className="h-[1px] bg-[var(--color-border)] my-1" />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onDeleteActivity(act.id);
                                          setActiveMenuId(null);
                                        }}
                                        className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--color-danger-fg)] hover:bg-[var(--color-danger)]/50 flex items-center space-x-2 transition cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5 text-[var(--color-danger-fg)]" />
                                        <span>Excluir</span>
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Extra Details preview if present */}
                          {act.details && (
                            <div className="mt-2 pt-2 border-t border-[var(--color-border)] flex flex-wrap gap-2 text-xs">
                              {act.details.feeling && (
                                <span className="px-2 py-0.5 rounded-md bg-[var(--color-accent)]/60 border border-[var(--color-accent)]/40 text-[var(--color-accent-fg)]">
                                  {act.details.feeling}
                                </span>
                              )}
                              {act.details.breastfeeding?.consumedMl != null ? (
                                <span className="px-2 py-0.5 rounded-md bg-[var(--color-accent)]/70 border border-[var(--color-accent)]/40 text-[var(--color-accent-fg)] font-bold flex items-center gap-1">
                                  <Milk className="w-3 h-3 text-blue-300" />
                                  <span>{act.details.breastfeeding.consumedMl}ml bebidos ({act.details.breastfeeding.consumedPercentage}%)</span>
                                </span>
                              ) : act.details.formulaMl ? (
                                <span className="px-2 py-0.5 rounded-md bg-[var(--color-accent)]/60 border border-[var(--color-accent)]/40 text-[var(--color-accent-fg)] flex items-center gap-1">
                                  <Milk className="w-3 h-3 text-blue-300" />
                                  <span>{act.details.formulaMl}ml</span>
                                </span>
                              ) : null}

                              {act.details.breastfeeding?.offeredMl != null && (
                                <span className="px-2 py-0.5 rounded-md bg-[var(--color-dominant)]/15 border border-[var(--color-border)] text-xs">
                                  Ofertado: {act.details.breastfeeding.offeredMl}ml · Sobrou: {act.details.breastfeeding.leftoverMl ?? 0}ml
                                </span>
                              )}
                              {act.details.diaperType && (
                                <span className="px-2 py-0.5 rounded-md bg-[var(--color-accent)]/60 border border-[var(--color-accent)]/40 text-[var(--color-accent-fg)]">
                                  Tipo: {act.details.diaperType}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* Docked Day Summary Pill Bar with Clickable Filter Icons */}
      <section className="shrink-0 px-3 pt-1.5 pb-1 z-20 bg-[var(--color-dominant)]">
        {selectedFilter !== 'all' && (
          <div className="mb-1.5 flex items-center justify-between px-3 py-1 bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] text-xs text-[var(--color-card-text)] shadow-md animate-in fade-in slide-in-from-bottom-2">
            <span className="flex items-center gap-1.5 font-medium text-xs">
              <Search className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" />
              <span>Filtrando:</span>
              <strong className="font-bold">{getFilterLabel()}</strong>
            </span>
            <button
              type="button"
              onClick={() => handleToggleFilter(selectedFilter)}
              className="text-xs font-bold bg-[var(--color-dominant)]/20 hover:bg-[var(--color-dominant)]/30 px-2 py-0.5 rounded-lg transition cursor-pointer"
            >
              ✕ Limpar filtro
            </button>
          </div>
        )}

        <div className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-2 shadow-lg flex items-center justify-between gap-1.5">
          {/* 3 Clickable Filter Buttons for the Day Summary */}
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            {/* Sono Total (Clicável para filtrar) */}
            <button
              type="button"
              onClick={() => handleToggleFilter('sono')}
              title={selectedFilter === 'sono' ? 'Remover filtro de sono' : 'Filtrar histórico por sono'}
              className={`flex-1 min-w-0 min-h-[44px] py-1.5 px-2 rounded-xl flex items-center justify-center space-x-1.5 border transition active:scale-95 cursor-pointer ${
                selectedFilter === 'sono'
                  ? 'bg-[var(--color-warning)]/25 border-[var(--color-warning)] text-[var(--color-warning-fg)] ring-2 ring-amber-400/40 shadow-md'
                  : 'bg-[var(--color-dominant)]/15 border-[var(--color-border)] text-[var(--color-card-text)] hover:bg-[var(--color-dominant)]/25'
              }`}
            >
              <Moon className={`w-3.5 h-3.5 shrink-0 ${selectedFilter === 'sono' ? 'fill-amber-300 text-amber-300' : 'text-amber-400'}`} />
              <div className="flex flex-col text-left min-w-0 leading-tight">
                <span className="text-caption font-bold opacity-75 uppercase tracking-tighter truncate">
                  Sono
                </span>
                <span className="text-xs font-extrabold truncate">
                  {Math.floor(dailySummary.totalSleepMinutes / 60)}h{dailySummary.totalSleepMinutes % 60}m
                </span>
              </div>
            </button>

            {/* Amamentação / Mamadas (Clicável para filtrar) */}
            <button
              type="button"
              onClick={() => handleToggleFilter('amamentacao')}
              title={selectedFilter === 'amamentacao' ? 'Remover filtro de amamentação' : 'Filtrar histórico por mamadas'}
              className={`flex-1 min-w-0 min-h-[44px] py-1.5 px-2 rounded-xl flex items-center justify-center space-x-1.5 border transition active:scale-95 cursor-pointer ${
                selectedFilter === 'amamentacao'
                  ? 'bg-[var(--color-accent)]/25 border-[var(--color-accent)] text-[var(--color-accent-fg)] ring-2 ring-purple-400/40 shadow-md'
                  : 'bg-[var(--color-dominant)]/15 border-[var(--color-border)] text-[var(--color-card-text)] hover:bg-[var(--color-dominant)]/25'
              }`}
            >
              <Baby className={`w-3.5 h-3.5 shrink-0 ${selectedFilter === 'amamentacao' ? 'text-purple-300' : 'text-purple-400'}`} />
              <div className="flex flex-col text-left min-w-0 leading-tight">
                <span className="text-caption font-bold opacity-75 uppercase tracking-tighter truncate">
                  Mamadas
                </span>
                <span className="text-xs font-extrabold truncate">
                  {dailySummary.breastfeedingSessions}x
                </span>
              </div>
            </button>

            {/* Fraldas (Clicável para filtrar) */}
            <button
              type="button"
              onClick={() => handleToggleFilter('fralda')}
              title={selectedFilter === 'fralda' ? 'Remover filtro de fraldas' : 'Filtrar histórico por fraldas'}
              className={`flex-1 min-w-0 min-h-[44px] py-1.5 px-2 rounded-xl flex items-center justify-center space-x-1.5 border transition active:scale-95 cursor-pointer ${
                selectedFilter === 'fralda'
                  ? 'bg-[var(--color-accent)]/25 border-[var(--color-accent)] text-[var(--color-accent-fg)] ring-2 ring-teal-400/40 shadow-md'
                  : 'bg-[var(--color-dominant)]/15 border-[var(--color-border)] text-[var(--color-card-text)] hover:bg-[var(--color-dominant)]/25'
              }`}
            >
              <Shirt className={`w-3.5 h-3.5 shrink-0 ${selectedFilter === 'fralda' ? 'text-teal-200' : 'text-teal-400'}`} />
              <div className="flex flex-col text-left min-w-0 leading-tight">
                <span className="text-caption font-bold opacity-75 uppercase tracking-tighter truncate">
                  Fraldas
                </span>
                <span className="text-xs font-extrabold truncate">
                  {dailySummary.diaperChanges}x
                </span>
              </div>
            </button>
          </div>

          {/* Plus action button */}
          {!readOnly && (
            <button
              type="button"
              onClick={onOpenActivitySheet}
              aria-label="Registrar nova atividade"
              className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg active:scale-95 transition shrink-0 ml-0.5 cursor-pointer"
              style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
            >
              <Plus className="w-5 h-5 stroke-[2.8]" />
            </button>
          )}
        </div>
      </section>

      {/* Calendar Modal */}
      <CalendarModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
        activities={activities}
        onOpenCalendarSync={onOpenCalendarSync}
      />
    </div>
  );
};
