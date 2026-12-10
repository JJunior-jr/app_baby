import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  Bell,
  BellOff,
  Plus,
  Sun,
  Sunset,
  Moon,
  Baby,
  Utensils,
  Shirt,
  Sparkles,
  Calendar,
  Smartphone,
  ChevronRight,
} from 'lucide-react';
import { useAppStore } from '../services/store';
import { resolveBabyProfile } from '../utils/babyName';

interface RoutinesScreenProps {
  onOpenCalendarSync?: () => void;
  onOpenDiagnostics?: () => void;
  onOpenFeedback?: () => void;
  onOpenOfflineSync?: () => void;
  readOnly?: boolean;
}

interface RoutineSchedule {
  id: string;
  time: string;
  title: string;
  category: 'sleep' | 'feed' | 'diaper' | 'bath' | 'play';
  period: 'Manhã' | 'Tarde' | 'Noite';
  completed: boolean;
  notify: boolean;
  notes?: string;
}

const INITIAL_ROUTINES: RoutineSchedule[] = [
  {
    id: 'r1',
    time: '07:00',
    title: 'Despertar & Troca matinal',
    category: 'diaper',
    period: 'Manhã',
    completed: true,
    notify: true,
    notes: 'Verificar temperatura e trocar fralda da noite',
  },
  {
    id: 'r2',
    time: '07:30',
    title: 'Primeira amamentação / Fórmula',
    category: 'feed',
    period: 'Manhã',
    completed: true,
    notify: true,
    notes: '150ml de fórmula ou 15min cada lado',
  },
  {
    id: 'r3',
    time: '09:00',
    title: 'Soneca matinal (Janela de sono)',
    category: 'sleep',
    period: 'Manhã',
    completed: true,
    notify: true,
    notes: 'Ambiente com ruído branco suave',
  },
  {
    id: 'r4',
    time: '12:00',
    title: 'Almoço: Papinha de legumes',
    category: 'feed',
    period: 'Tarde',
    completed: true,
    notify: true,
    notes: 'Introdução alimentar fase 1',
  },
  {
    id: 'r5',
    time: '13:30',
    title: 'Soneca da tarde',
    category: 'sleep',
    period: 'Tarde',
    completed: false,
    notify: true,
    notes: 'Duração estimada: 1h 30m',
  },
  {
    id: 'r6',
    time: '16:30',
    title: 'Banho morno & Estimulação',
    category: 'bath',
    period: 'Tarde',
    completed: false,
    notify: false,
    notes: 'Tommy time de 10 minutos',
  },
  {
    id: 'r7',
    time: '19:30',
    title: 'Janta & Ritual do sono',
    category: 'feed',
    period: 'Noite',
    completed: false,
    notify: true,
    notes: 'Diminuir luzes e falar baixo',
  },
  {
    id: 'r8',
    time: '21:00',
    title: 'Sono noturno contínuo',
    category: 'sleep',
    period: 'Noite',
    completed: false,
    notify: true,
    notes: 'Berço seguro e temperatura de 22°C',
  },
];

export const RoutinesScreen: React.FC<RoutinesScreenProps> = ({
  onOpenCalendarSync,
  onOpenDiagnostics,
  onOpenFeedback,
  onOpenOfflineSync,
  readOnly = false,
}) => {
  const currentUser = useAppStore((s) => s.currentUser);
  const onboardingState = useAppStore((s) => s.onboardingState);
  const baby = resolveBabyProfile(currentUser, onboardingState);
  const [routines, setRoutines] = useState<RoutineSchedule[]>(INITIAL_ROUTINES);
  const [filterPeriod, setFilterPeriod] = useState<string>('todos');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('15:00');
  const [newCategory, setNewCategory] = useState<'sleep' | 'feed' | 'diaper' | 'bath' | 'play'>('feed');

  const toggleComplete = (id: string) => {
    if (readOnly) return;
    setRoutines((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const toggleNotify = (id: string) => {
    if (readOnly) return;
    setRoutines((prev) =>
      prev.map((r) => (r.id === id ? { ...r, notify: !r.notify } : r))
    );
  };

  const handleAddRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const hour = parseInt(newTime.split(':')[0], 10);
    const period = hour < 12 ? 'Manhã' : hour < 18 ? 'Tarde' : 'Noite';

    const newRoutine: RoutineSchedule = {
      id: `r-${Date.now()}`,
      time: newTime,
      title: newTitle.trim(),
      category: newCategory,
      period,
      completed: false,
      notify: true,
    };

    setRoutines((prev) => [...prev, newRoutine].sort((a, b) => a.time.localeCompare(b.time)));
    setNewTitle('');
    setIsAdding(false);
  };

  const completedCount = routines.filter((r) => r.completed).length;
  const progressPercent = Math.round((completedCount / routines.length) * 100);

  const displayedRoutines = routines.filter((r) => {
    if (filterPeriod === 'todos') return true;
    return r.period.toLowerCase() === filterPeriod;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'sleep':
        return <Moon className="w-4 h-4 text-amber-400" />;
      case 'feed':
        return <Utensils className="w-4 h-4 text-rose-400" />;
      case 'diaper':
        return <Shirt className="w-4 h-4 text-teal-400" />;
      case 'bath':
        return <Sparkles className="w-4 h-4 text-[var(--color-accent-fg)]" />;
      default:
        return <Baby className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4.5 pt-2 pb-6 space-y-4 no-scrollbar">
      
      {/* Screen Header */}
      <header className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)] leading-tight">
            Agendamentos Diários
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
            Rotina planejada para o desenvolvimento {baby.withArticleDe}
          </p>
        </div>

        {!readOnly && (
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold shadow-md transition active:scale-95 cursor-pointer"
              style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Novo Agendamento</span>
            </button>
          </div>
        )}
      </header>

      {/* Daily Progress Banner */}
      <section className="bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] rounded-[var(--app-card-radius)] p-4 shadow-sm relative overflow-hidden space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold relative z-10">
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[var(--color-accent-fg)]" />
            <span>Progresso da Rotina Diária</span>
          </span>
          <span className="text-[var(--color-success-fg)] font-extrabold font-mono tracking-tight">{progressPercent}% Concluído</span>
        </div>

        {/* Bar */}
        <div className="w-full h-2.5 bg-[var(--color-dominant)] border border-[var(--color-border)] rounded-full overflow-hidden p-0.5 relative z-10">
          <div
            className="h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%`, backgroundColor: 'var(--color-accent)' }}
          />
        </div>

        <div className="flex items-center justify-between text-xs opacity-85 font-medium pt-0.5 relative z-10">
          <span>{completedCount} de {routines.length} agendamentos finalizados</span>
          <span>Hoje</span>
        </div>
      </section>

      {/* Calendar Integration Promo Banner */}
      {!readOnly && onOpenCalendarSync && (
        <section className="bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] hover:border-[var(--color-accent)] rounded-[var(--app-card-radius)] p-3.5 shadow-sm transition-all flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-dominant)]/15 border border-[var(--color-border)] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[var(--color-success-fg)]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs font-bold">Sincronizar com seu Celular</h3>
                <span className="text-[var(--color-success-fg)] text-caption font-black uppercase tracking-wider">
                  Novo
                </span>
              </div>
              <p className="text-xs opacity-80 mt-0.5 leading-snug">
                Google Agenda • Microsoft Outlook • Calendário do Android
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCalendarSync}
            className="px-3 py-2 rounded-xl active:scale-95 text-xs font-bold shrink-0 flex items-center gap-1 shadow-sm transition cursor-pointer"
            style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
          >
            <span>Conectar</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </section>
      )}

      {/* Filter Tabs */}
      <section className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-0.5">
        {[
          { id: 'todos', label: 'Todos os Horários' },
          { id: 'manhã', label: 'Manhã', icon: Sun },
          { id: 'tarde', label: 'Tarde', icon: Sunset },
          { id: 'noite', label: 'Noite', icon: Moon },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterPeriod(tab.id)}
            className={`flex items-center space-x-1.5 px-3.5 py-2 min-h-[36px] touch-target rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer ${
              filterPeriod === tab.id
                ? 'border border-[var(--color-border)]/30 shadow-sm'
                : 'bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] hover:border-[var(--color-border-hover)]'
            }`}
            style={
              filterPeriod === tab.id
                ? { backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }
                : undefined
            }
          >
            {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
            <span>{tab.label}</span>
          </button>
        ))}
      </section>

      {/* Form: Add new schedule */}
      {isAdding && (
        <form onSubmit={handleAddRoutine} className="bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] rounded-xl p-4 space-y-3 animate-in fade-in-50 shadow-sm relative overflow-hidden">
          <h3 className="text-sm font-bold relative z-10">Criar Novo Horário</h3>
          
          <div className="relative z-10">
            <label className="text-xs opacity-80 block mb-1">Título da Atividade</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex: Passeio ao ar livre"
              className="w-full bg-[var(--color-dominant)] border border-[var(--color-border)] rounded-xl p-2.5 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 relative z-10">
            <div>
              <label className="text-xs opacity-80 block mb-1">Categoria</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="w-full bg-[var(--color-dominant)] border border-[var(--color-border)] rounded-xl p-2 text-xs text-[var(--color-text-primary)]"
              >
                <option value="feed" className="bg-[var(--color-dominant)]">Alimentação</option>
                <option value="sleep" className="bg-[var(--color-dominant)]">Sono</option>
                <option value="diaper" className="bg-[var(--color-dominant)]">Fralda</option>
                <option value="bath" className="bg-[var(--color-dominant)]">Banho</option>
                <option value="play" className="bg-[var(--color-dominant)]">Brincadeira</option>
              </select>
            </div>
            <div>
              <label className="text-xs opacity-80 block mb-1">Horário</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full bg-[var(--color-dominant)] border border-[var(--color-border)] rounded-xl p-2 text-xs text-[var(--color-text-primary)]"
              />
            </div>
          </div>

          <div className="flex space-x-2 pt-1 relative z-10">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl text-xs font-bold shadow-sm active:scale-98 transition cursor-pointer"
              style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
            >
              Salvar Agendamento
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2.5 rounded-xl bg-[var(--color-dominant)] border border-[var(--color-border)] text-xs text-[var(--color-text-primary)] hover:opacity-90 transition cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Routine Cards List */}
      <section className="space-y-2.5">
        {displayedRoutines.map((routine) => (
          <div
            key={routine.id}
            className={`p-3.5 rounded-[var(--app-card-radius)] border transition-all flex items-center justify-between relative overflow-hidden shadow-sm ${
              routine.completed
                ? 'bg-[var(--color-secondary)] border-[var(--color-success)]/40 text-[var(--color-card-text)] opacity-85'
                : 'bg-[var(--color-secondary)] border-[var(--color-border)] hover:border-[var(--color-border-hover)] text-[var(--color-card-text)]'
            }`}
          >
            {/* Left: Checkbox + Time + Info */}
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => toggleComplete(routine.id)}
                title={routine.completed ? 'Marcar como pendente' : 'Marcar como concluído'}
                className="transition active:scale-90 cursor-pointer"
              >
                {routine.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-[var(--color-success-fg)] fill-emerald-950/60" />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-[var(--color-text-muted)] hover:border-[var(--color-accent)]" />
                )}
              </button>

              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-black text-[var(--color-accent-fg)] font-mono tracking-tight">
                    {routine.time}
                  </span>
                  <span className={`text-sm font-bold ${routine.completed ? 'opacity-65 line-through' : ''}`}>
                    {routine.title}
                  </span>
                </div>
                {routine.notes && (
                  <p className="text-xs opacity-80 font-medium mt-0.5 truncate">
                    {routine.notes}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Category badge + Calendar sync + Alarm toggle */}
            <div className="flex items-center space-x-1.5 shrink-0 ml-2">
              {!readOnly && onOpenCalendarSync && (
                <button
                  type="button"
                  onClick={onOpenCalendarSync}
                  title="Sincronizar este horário com o calendário do celular (Google/Outlook/Android)"
                  className="w-8 h-8 rounded-xl bg-[var(--color-dominant)]/15 hover:bg-[var(--color-dominant)]/25 border border-[var(--color-border)] text-[var(--color-accent-fg)] flex items-center justify-center transition cursor-pointer active:scale-95 shadow-xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                </button>
              )}

              <div className="w-8 h-8 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)]/10 border border-[var(--color-border)]/15 flex items-center justify-center shadow-xs">
                {getCategoryIcon(routine.category)}
              </div>

              <button
                type="button"
                onClick={() => toggleNotify(routine.id)}
                title={routine.notify ? 'Alarme ativado' : 'Alarme desativado'}
                className="p-1 text-[var(--color-card-text)]/80 hover:text-[var(--color-warning-fg)] transition cursor-pointer"
              >
                {routine.notify ? (
                  <Bell className="w-4 h-4 text-[var(--color-warning-fg)]" />
                ) : (
                  <BellOff className="w-4 h-4 text-[var(--color-card-text)]/80" />
                )}
              </button>
            </div>
          </div>
        ))}
      </section>

    </div>
  );
};
