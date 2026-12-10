import React, { useState, useEffect } from 'react';
import {
  ChevronDown,
  ArrowLeft,
  Plus,
  Trash2,
  Baby,
  Utensils,
  Shirt,
  Moon,
  Target,
  Smile,
  Bell,
  BellRing,
  Clock,
  Check,
  Sparkles,
  HelpCircle,
  Palette,
  Calendar as CalendarIcon,
  Smartphone,
  ExternalLink,
  Download,
  ShieldCheck,
  MessageSquareHeart,
  Cloud,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import { CustomActivityDefinition } from '../../types';
import { ThemeSelector } from '../ThemeSelector';
import { GooeyTabs } from '../GooeyTabs';
import { calendarSyncService } from '../../services/calendarSync';
import {
  remindersService,
  ActivityReminderConfig,
  ReminderIntervalPreset,
  formatMinutesHuman,
  getIntervalMinutes,
} from '../../services/reminders';
import { showToast as showGlobalToast } from '../../services/toastStore';
import { ConfirmFromRequest, ConfirmRequest } from './ConfirmDialog';
import { NumberField } from '../NumberField';

interface ManageActivitiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  activities: CustomActivityDefinition[];
  onDeleteActivity: (id: string) => void;
  onOpenNewActivity: () => void;
  onRemindersUpdated?: () => void;
  onOpenCalendarSync?: () => void;
  onOpenDiagnostics?: () => void;
  onOpenFeedback?: () => void;
  onOpenOfflineSync?: () => void;
  initialTab?: 'reminders' | 'palettes' | 'calendar';
  initialSubTab?: 'colors' | 'typography' | 'shapes';
  onOpenSidebar?: () => void;
}

export const ManageActivitiesModal: React.FC<ManageActivitiesModalProps> = ({
  isOpen,
  onClose,
  activities,
  onDeleteActivity,
  onOpenNewActivity,
  onRemindersUpdated,
  onOpenCalendarSync,
  onOpenDiagnostics,
  onOpenFeedback,
  onOpenOfflineSync,
  initialTab = 'reminders',
  initialSubTab = 'colors',
  onOpenSidebar,
}) => {
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);
  const [reminders, setReminders] = useState<Record<string, ActivityReminderConfig>>({});
  const [activeTab, setActiveTab] = useState<'reminders' | 'palettes' | 'calendar'>(initialTab);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  // Sync reminders from storage on open
  useEffect(() => {
    if (isOpen) {
      const stored = remindersService.getAll();
      setReminders(stored);
      // If none expanded yet, auto-expand the first enabled one or default to Amamentação
      const activeKeys = Object.keys(stored).filter((k) => stored[k]?.enabled);
      if (activeKeys.length > 0) {
        setExpandedId(activeKeys[0]);
      } else {
        setExpandedId('def-1');
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const showToast = (msg: string) => showGlobalToast(msg);

  const renderIcon = (name: string, icon: string) => {
    if (name.includes('Amamentação') || icon === 'baby') return <Baby className="w-5 h-5 text-indigo-300" />;
    if (name.includes('Comeu') || icon === 'utensils') return <Utensils className="w-5 h-5 text-purple-300" />;
    if (name.includes('Fralda') || icon === 'shirt') return <Shirt className="w-5 h-5 text-teal-300" />;
    if (name.includes('Sono') || icon === 'moon') return <Moon className="w-5 h-5 text-indigo-300" />;
    if (name.includes('Tommy') || icon === 'target') return <Target className="w-5 h-5 text-[var(--color-accent-fg)]" />;
    return <Smile className="w-5 h-5 text-purple-300" />;
  };

  const getOrCreateReminder = (act: CustomActivityDefinition): ActivityReminderConfig => {
    if (reminders[act.id]) {
      return reminders[act.id];
    }
    // Default fallback
    return {
      activityId: act.id,
      activityName: act.name,
      enabled: false,
      intervalType: '3h',
      customMinutes: 180,
      recommendedHours: 3,
      objectiveExplanation: 'Lembrete automático para manter a rotina estruturada e previsível para o bebê.',
    };
  };

  const handleToggle = (act: CustomActivityDefinition) => {
    const current = getOrCreateReminder(act);
    const nextEnabled = !current.enabled;
    const updated: ActivityReminderConfig = {
      ...current,
      enabled: nextEnabled,
    };

    const newMap = { ...reminders, [act.id]: updated };
    setReminders(newMap);
    remindersService.save(updated);
    if (onRemindersUpdated) onRemindersUpdated();

    if (nextEnabled) {
      setExpandedId(act.id);
      const minutes = getIntervalMinutes(updated.intervalType, updated.customMinutes);
      showToast(`Lembrete de ${act.name} ativado a cada ${formatMinutesHuman(minutes)}!`);
    } else {
      showToast(`Lembrete de ${act.name} desativado`);
    }
  };

  const handleIntervalChange = (act: CustomActivityDefinition, intervalType: ReminderIntervalPreset) => {
    const current = getOrCreateReminder(act);
    const updated: ActivityReminderConfig = {
      ...current,
      intervalType,
    };

    const newMap = { ...reminders, [act.id]: updated };
    setReminders(newMap);
    remindersService.save(updated);
    if (onRemindersUpdated) onRemindersUpdated();

    const minutes = getIntervalMinutes(intervalType, updated.customMinutes);
    showToast(`Intervalo de ${act.name} definido para ${formatMinutesHuman(minutes)}`);
  };

  const handleCustomMinutesChange = (act: CustomActivityDefinition, minutes: number) => {
    const safeMinutes = Math.max(5, Math.min(1440, minutes)); // Between 5 min and 24 hours
    const current = getOrCreateReminder(act);
    const updated: ActivityReminderConfig = {
      ...current,
      intervalType: 'custom',
      customMinutes: safeMinutes,
    };

    const newMap = { ...reminders, [act.id]: updated };
    setReminders(newMap);
    remindersService.save(updated);
    if (onRemindersUpdated) onRemindersUpdated();
  };

  const handleTestAlert = (act: CustomActivityDefinition) => {
    const config = getOrCreateReminder(act);
    const minutes = getIntervalMinutes(config.intervalType, config.customMinutes);
    showToast(`Alerta Teste: Hora da ${act.name}! Intervalo configurado: a cada ${formatMinutesHuman(minutes)}.`);
    
    // Audio feedback if supported
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch {
      // Audio context might be restricted before interaction, fail silently
    }
  };

  const intervalPresets: { label: string; value: ReminderIntervalPreset; hours: number }[] = [
    { label: '2h', value: '2h', hours: 2 },
    { label: '3h', value: '3h', hours: 3 },
    { label: '4h', value: '4h', hours: 4 },
    { label: '6h', value: '6h', hours: 6 },
    { label: '8h', value: '8h', hours: 8 },
  ];

  const activeRemindersCount = (Object.values(reminders) as ActivityReminderConfig[]).filter(
    (r) => r.enabled
  ).length;

  return (
    <>
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dominant)]/80 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      <div
        className="relative z-10 w-full max-w-[440px] landscape:max-w-xl h-auto max-h-[90vh] rounded-3xl flex flex-col justify-between overflow-hidden shadow-2xl border animate-in zoom-in-95 duration-200 transition-colors"
        style={{
          backgroundColor: 'var(--color-dominant)',
          borderColor: 'var(--color-border)',
        }}
      >
        
        {/* Navigation Header */}
        <header
          className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-[var(--color-border)] shrink-0"
          style={{ backgroundColor: 'var(--color-dominant)' }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Voltar"
            className="p-1.5 -ml-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6 stroke-[2.2]" />
          </button>
          
          <div className="flex flex-col items-center">
            <h1 className="text-base font-bold text-[var(--color-text-primary)] tracking-tight flex items-center gap-1.5">
              <span>Gerenciar Atividades & Lembretes</span>
              {activeRemindersCount > 0 && (
                <span className="text-[var(--color-accent-fg)] text-xs font-bold">
                  ({activeRemindersCount} ativo{activeRemindersCount > 1 ? 's' : ''})
                </span>
              )}
            </h1>
            <span className="text-xs text-[var(--color-text-secondary)]">Configure intervalos de lembretes e alertas para cada atividade</span>
          </div>
        </header>

        {/* In-Modal Toast Feedback */}

        {/* Guidance Banner */}
        <div className="px-5 pt-3 shrink-0">
          <div className="bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] rounded-[var(--app-card-radius)] p-3 flex items-start space-x-2.5">
            <div className="w-7 h-7 rounded-xl bg-[var(--color-dominant)]/15 border border-[var(--color-border)] flex items-center justify-center shrink-0 text-[var(--color-accent-fg)] mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="text-xs opacity-90 leading-relaxed">
              <span className="font-bold opacity-100">Lembretes automáticos: </span>
              Ative o toggle nas atividades para receber alertas nos intervalos recomendados. Isso ajuda a acompanhar a rotina e não perder horários cruciais.
            </div>
          </div>
        </div>

        {/* Activities List */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3.5 no-scrollbar">
          {activities.map((act) => {
            const reminderConfig = getOrCreateReminder(act);
            const isEnabled = reminderConfig.enabled;
            const isExpanded = expandedId === act.id;
            const currentMinutes = getIntervalMinutes(reminderConfig.intervalType, reminderConfig.customMinutes);

            return (
              <div
                key={act.id}
                className={`bg-[var(--color-secondary)] text-[var(--color-card-text)] rounded-[var(--app-card-radius)] transition-all duration-200 shadow-sm border overflow-hidden gooey-card-hover ${
                  isEnabled
                    ? 'border-[var(--color-accent)]'
                    : 'border-[var(--color-border)]'
                }`}
              >
                {/* Main Activity Header Row */}
                <div className="p-3.5 flex items-center justify-between gap-2.5">
                  {/* Left info with min-w-0 so text truncation doesn't push the toggle out */}
                  <div
                    role="button"
                    tabIndex={0}
                    aria-expanded={isEnabled ? isExpanded : undefined}
                    aria-controls={`intervalo-${act.id}`}
                    className="flex items-center space-x-3 cursor-pointer flex-1 min-w-0 select-none rounded-xl focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                    onClick={() => setExpandedId(isExpanded ? null : act.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedId(isExpanded ? null : act.id);
                      }
                    }}
                  >
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors shrink-0 border ${
                      isEnabled ? 'bg-[var(--color-dominant)]/25 border-[var(--color-accent)]' : 'bg-[var(--color-dominant)]/15 border-[var(--color-border)]'
                    }`}>
                      {renderIcon(act.name, act.icon)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h3 className="text-sm font-bold tracking-tight truncate" title={act.name}>
                          {act.name}
                        </h3>
                        {act.isDefault ? (
                          <span className="text-caption font-extrabold px-1.5 py-0.5 rounded bg-[var(--color-accent-subtle)] text-[var(--color-accent-fg)] border border-[var(--color-accent-subtle-border)] shrink-0">
                            PADRÃO
                          </span>
                        ) : (
                          <span className="text-caption font-medium px-1.5 py-0.5 rounded bg-[var(--color-accent)]/30 text-[var(--color-accent-fg)] shrink-0">
                            PERSONALIZADA
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-xs min-w-0">
                        {isEnabled ? (
                          <span className="text-[var(--color-success-fg)] font-bold flex items-center gap-1 truncate">
                            <BellRing className="w-3 h-3 shrink-0" />
                            <span className="truncate">A cada {formatMinutesHuman(currentMinutes)}</span>
                            <ChevronDown
                              aria-hidden="true"
                              className={`w-3.5 h-3.5 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                            />
                          </span>
                        ) : (
                          <span className="opacity-70 font-normal truncate">
                            Notificações desligadas
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Actions: Delete (if custom) + Toggle Switch (always shrink-0 and securely within rectangle) */}
                  <div className="flex items-center space-x-2 shrink-0 ml-1">
                    {!act.isDefault && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmRequest({
                            title: 'Excluir atividade?',
                            message: `O tipo de atividade "${act.name}" será removido da lista. Esta ação não pode ser desfeita.`,
                            confirmLabel: 'Excluir',
                            onConfirm: () => onDeleteActivity(act.id),
                          })
                        }
                        title="Excluir atividade"
                        className="p-1.5 text-[var(--color-danger-fg)] hover:text-[var(--color-danger-fg)] hover:bg-[var(--color-danger)]/30 rounded-xl transition shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 stroke-[2]" />
                      </button>
                    )}

                    {/* Toggle Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isEnabled}
                      onClick={() => handleToggle(act)}
                      title={isEnabled ? 'Desativar lembretes' : 'Ativar lembretes'}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isEnabled ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-secondary)]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[var(--color-secondary)] shadow ring-0 transition duration-200 ease-in-out ${
                          isEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Expanded Section: Visible when toggle is ON or expanded */}
                {isEnabled && isExpanded && (
                  <div id={`intervalo-${act.id}`} className="px-3.5 pb-3.5 pt-1 border-t border-[var(--color-border)] space-y-3">
                    
                    {/* Header of Interval Section */}
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="font-bold flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" />
                        <span>Intervalo da Notificação:</span>
                      </span>
                      <span className="text-xs opacity-75 font-medium">
                        Repetir a cada
                      </span>
                    </div>

                    {/* Preset Interval Buttons: 2h, 3h, 4h, 6h, 8h, Personalizado */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {intervalPresets.map((preset) => {
                        const isSelected = reminderConfig.intervalType === preset.value;
                        const isRecommended = reminderConfig.recommendedHours === preset.hours;

                        return (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => handleIntervalChange(act, preset.value)}
                            className={`py-2 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center justify-center border relative cursor-pointer ${
                              isSelected
                                ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] border-[var(--color-accent)] shadow-md'
                                : 'bg-[var(--color-dominant)] text-[var(--color-text-primary)] border-[var(--color-border)] hover:border-[var(--color-accent)]'
                            }`}
                          >
                            <span className="text-xs">{preset.label}</span>
                            {isRecommended && (
                              <span className={`text-caption font-extrabold tracking-tight whitespace-nowrap ${
                                isSelected ? 'opacity-90' : 'text-[var(--color-warning-fg)]'
                              }`}>
                                ★ Recomendado
                              </span>
                            )}
                          </button>
                        );
                      })}

                      {/* Custom Button */}
                      <button
                        type="button"
                        onClick={() => handleIntervalChange(act, 'custom')}
                        className={`py-2 px-2 rounded-xl text-xs font-bold transition flex flex-col items-center justify-center border cursor-pointer ${
                          reminderConfig.intervalType === 'custom'
                            ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] border-[var(--color-accent)] shadow-md'
                            : 'bg-[var(--color-dominant)] text-[var(--color-text-primary)] border-[var(--color-border)] hover:border-[var(--color-accent)]'
                        }`}
                      >
                        <span>Personalizado</span>
                        <span className="text-caption opacity-80 whitespace-nowrap">Definir min</span>
                      </button>
                    </div>

                    {/* Custom Minutes Input Section */}
                    {reminderConfig.intervalType === 'custom' && (
                      <div className="bg-[var(--color-dominant)] border border-[var(--color-border)] text-[var(--color-text-primary)] rounded-xl p-3 space-y-2.5 animate-in fade-in-50 duration-150">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor={`custom-min-${act.id}`} className="font-bold">
                            Tempo em minutos:
                          </label>
                          <span className="text-xs text-[var(--color-text-secondary)]">
                            Ex: 60 min = 1h, 120 min = 2h
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <NumberField
                            id={`custom-min-${act.id}`}
                            aria-label="Intervalo do lembrete em minutos"
                            min={5}
                            max={1440}
                            integer
                            label="o intervalo"
                            unit="minutos"
                            value={reminderConfig.customMinutes || 60}
                            onValueChange={(m) => handleCustomMinutesChange(act, m)}
                            className="w-24 px-3 py-2 rounded-lg bg-[var(--color-secondary)] border border-[var(--color-border)] text-[var(--color-card-text)] text-center font-bold text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                          />
                          <span className="text-xs opacity-85 font-semibold">minutos</span>
                          
                          {/* Live hours conversion */}
                          <div className="flex-1 text-right">
                            <span className="text-[var(--color-accent-fg)] text-xs font-bold">
                              = {formatMinutesHuman(reminderConfig.customMinutes || 60)}
                            </span>
                          </div>
                        </div>

                        {/* Quick increment buttons */}
                        <div className="flex items-center gap-1.5 pt-1">
                          <span className="text-xs text-[var(--color-text-secondary)]">Ajuste rápido:</span>
                          {[
                            { label: '-15m', diff: -15 },
                            { label: '+15m', diff: 15 },
                            { label: '+30m', diff: 30 },
                            { label: '+60m (1h)', diff: 60 },
                          ].map((step) => (
                            <button
                              key={step.label}
                              type="button"
                              onClick={() => handleCustomMinutesChange(act, (reminderConfig.customMinutes || 60) + step.diff)}
                              className="px-2 py-1 rounded-md bg-[var(--color-secondary)] border border-[var(--color-border)] text-xs font-bold text-[var(--color-card-text)] hover:opacity-85 transition cursor-pointer"
                            >
                              {step.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Pediatric Objective / Purpose Callout */}
                    <div className="bg-[var(--color-dominant)]/15 border border-[var(--color-border)] rounded-xl p-2.5 flex items-start space-x-2">
                      <HelpCircle className="w-3.5 h-3.5 text-[var(--color-warning-fg)] shrink-0 mt-0.5" />
                      <div className="text-xs opacity-85 leading-snug">
                        <span className="font-bold text-[var(--color-warning-fg)]">Objetivo da notificação: </span>
                        {reminderConfig.objectiveExplanation ||
                          'Garante acompanhamento regular dos horários e mantém a rotina previsível para a criança.'}
                      </div>
                    </div>

                    {/* Test Notification Button */}
                    <div className="pt-1 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => handleTestAlert(act)}
                        className="px-3 py-1.5 rounded-xl bg-[var(--color-dominant)] hover:bg-[var(--color-dominant)]/25 border border-[var(--color-border)] text-[var(--color-accent-fg)] text-xs font-semibold flex items-center space-x-1.5 transition active:scale-95 cursor-pointer"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        <span>Testar notificação de {act.name}</span>
                      </button>
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <footer
          className="p-4 pt-3 pb-5 border-t border-[var(--color-border)] flex items-center gap-3 shrink-0"
          style={{ backgroundColor: 'var(--color-dominant)' }}
        >
          <button
            type="button"
            onClick={onOpenNewActivity}
            className="flex-1 py-3.5 rounded-2xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] active:scale-[0.99] text-[var(--color-card-text)] font-bold text-sm border border-[var(--color-border)] flex items-center justify-center space-x-2 transition shadow cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Nova Atividade</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: 'var(--color-accent)',
              color: 'var(--color-accent-text)',
            }}
            className="flex-1 py-3.5 rounded-2xl active:scale-[0.99] font-extrabold text-sm shadow-lg flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>Salvar & Fechar</span>
          </button>
        </footer>

      </div>
    </div>
      <ConfirmFromRequest request={confirmRequest} onClose={() => setConfirmRequest(null)} />
    </>
  );
};
