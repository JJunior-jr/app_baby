import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ExternalLink,
  Smartphone,
  Bell,
  Clock,
  Download,
  Sparkles,
  Info,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import {
  calendarSyncService,
  CalendarIntegrationSettings,
  CalendarProviderType,
  CalendarEventPayload,
} from '../../services/calendarSync';
import { feedbackService } from '../../services/feedback';
import {
  getActiveTimezone,
  syncGeolocationTimezone,
  getBrazilTimeString,
  getBrazilDateString,
} from '../../services/brazilTime';
import { showToast as showGlobalToast } from '../../services/toastStore';
import { ProvidersTab } from './calendar-sync/ProvidersTab';
import { EventsTab } from './calendar-sync/EventsTab';
import { PreferencesTab } from './calendar-sync/PreferencesTab';

interface CalendarSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerFeedback?: () => void;
}

export const CalendarSyncModal: React.FC<CalendarSyncModalProps> = ({
  isOpen,
  onClose,
  onTriggerFeedback,
}) => {
  const [settings, setSettings] = useState<CalendarIntegrationSettings>(
    calendarSyncService.getSettings()
  );
  const [activeTab, setActiveTab] = useState<'providers' | 'events' | 'preferences'>('providers');
  const [selectedProvider, setSelectedProvider] = useState<CalendarProviderType>('google');
  const [googleEmail, setGoogleEmail] = useState('');
  const [microsoftEmail, setMicrosoftEmail] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [activeTz, setActiveTz] = useState<string>(() => getActiveTimezone());
  const [isGeoSyncing, setIsGeoSyncing] = useState<boolean>(false);

  const handleSyncGeoTimezone = async () => {
    setIsGeoSyncing(true);
    const res = await syncGeolocationTimezone();
    setActiveTz(res.timezone);
    setIsGeoSyncing(false);
    showToast(`Sincronizado com GPS/Dispositivo: ${res.timezone} (${getBrazilTimeString()})`);
  };

  // Lista de eventos da rotina prontos para envio
  const [routineEvents, setRoutineEvents] = useState<CalendarEventPayload[]>([]);

  useEffect(() => {
    if (isOpen) {
      const current = calendarSyncService.getSettings();
      setSettings(current);
      setGoogleEmail(current.googleAccountEmail || '');
      setMicrosoftEmail(current.microsoftAccountEmail || '');
      setRoutineEvents(calendarSyncService.getDefaultRoutineEvents());
      syncGeolocationTimezone().then((res) => setActiveTz(res.timezone));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const showToast = (msg: string) => showGlobalToast(msg);

  const handleToggleProvider = (provider: CalendarProviderType) => {
    if (provider === 'google') {
      if (settings.googleConnected) {
        const updated = calendarSyncService.disconnectProvider('google');
        setSettings(updated);
        showToast('Google Calendar desconectado.');
      } else {
        const updated = calendarSyncService.connectProvider('google', googleEmail || 'minha-conta@gmail.com');
        setSettings(updated);
        showToast('Google Calendar conectado com sucesso!');
      }
    } else if (provider === 'microsoft') {
      if (settings.microsoftConnected) {
        const updated = calendarSyncService.disconnectProvider('microsoft');
        setSettings(updated);
        showToast('Microsoft Outlook desconectado.');
      } else {
        const updated = calendarSyncService.connectProvider('microsoft', microsoftEmail || 'minha-conta@outlook.com');
        setSettings(updated);
        showToast('Microsoft Outlook conectado com sucesso!');
      }
    } else if (provider === 'android') {
      if (settings.androidConnected) {
        const updated = calendarSyncService.disconnectProvider('android');
        setSettings(updated);
        showToast('Calendário nativo desconectado.');
      } else {
        const updated = calendarSyncService.connectProvider('android');
        setSettings(updated);
        showToast('Calendário do Android configurado!');
      }
    }
  };

  const handleExportAllToAndroid = () => {
    setIsExporting(true);
    try {
      calendarSyncService.exportToAndroidCalendar(routineEvents);
      const updated = calendarSyncService.getSettings();
      setSettings(updated);
      showToast('Arquivo .ics gerado! O Android abrirá seu calendário padrão.');

      // Registra marco da feature de calendário
      feedbackService.recordFeatureMilestone('calendario');
      if (onTriggerFeedback) {
        setTimeout(onTriggerFeedback, 1500);
      }
    } catch {
      showToast('Erro ao exportar eventos para o Android.');
    } finally {
      setTimeout(() => setIsExporting(false), 800);
    }
  };

  const handleOpenSingleEvent = (event: CalendarEventPayload, provider: CalendarProviderType) => {
    if (provider === 'google') {
      const url = calendarSyncService.createGoogleCalendarUrl(event);
      window.open(url, '_blank', 'noopener,noreferrer');
      showToast(`Abrindo "${event.title}" no Google Calendar...`);
    } else if (provider === 'microsoft') {
      const url = calendarSyncService.createMicrosoftOutlookUrl(event);
      window.open(url, '_blank', 'noopener,noreferrer');
      showToast(`Abrindo "${event.title}" no Microsoft Outlook...`);
    } else if (provider === 'android') {
      calendarSyncService.exportToAndroidCalendar([event], `${event.id}.ics`);
      showToast(`Enviando "${event.title}" para o Calendário do Android...`);
    }
  };

  const handleToggleCategory = (categoryKey: keyof CalendarIntegrationSettings['syncCategories']) => {
    const updatedCategories = {
      ...settings.syncCategories,
      [categoryKey]: !settings.syncCategories[categoryKey],
    };
    const updated = calendarSyncService.saveSettings({ syncCategories: updatedCategories });
    setSettings(updated);
    showToast('Preferências de sincronização salvas!');
  };

  const handleSetReminderMinutes = (minutes: number) => {
    const updated = calendarSyncService.saveSettings({ reminderMinutesBefore: minutes });
    setSettings(updated);
    showToast(`Alarmes configurados para ${minutes === 0 ? 'a hora exata' : `${minutes} min antes`}!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dominant)]/80 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      <section
        aria-modal="true"
        role="dialog"
        className="relative z-10 w-full max-w-[460px] landscape:max-w-xl flex flex-col justify-between overflow-hidden shadow-2xl border animate-in zoom-in-95 duration-200 transition-colors max-h-[92vh]"
        style={{
          backgroundColor: 'var(--color-dominant)',
          borderColor: 'var(--color-border)',
          borderRadius: 'var(--app-card-radius)',
        }}
      >
        {/* Navigation Header */}
        <header
          className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-[var(--color-border)] shrink-0"
          style={{ backgroundColor: 'var(--color-dominant)' }}
        >
          <div className="flex items-center space-x-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-text)',
              }}
            >
              <CalendarIcon className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text-primary)] tracking-tight leading-tight flex items-center gap-1.5">
                <span>Integração de Calendário</span>
                <span className="text-[var(--color-success-fg)] text-caption font-black uppercase tracking-wider">
                  Celular
                </span>
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Google Agenda, Microsoft Outlook & Calendário do Celular
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] flex items-center justify-center text-[var(--color-card-text)]/70 hover:text-[var(--color-card-text)] transition cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Tab Switcher */}
        <div className="px-5 pt-3 shrink-0">
          <div
            className="grid grid-cols-3 p-1 rounded-2xl border text-xs font-bold"
            style={{
              backgroundColor: 'var(--color-secondary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab('providers')}
              style={
                activeTab === 'providers'
                  ? {
                      backgroundColor: 'var(--color-accent)',
                      color: 'var(--color-accent-text)',
                    }
                  : undefined
              }
              className={`py-1.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer text-xs ${
                activeTab === 'providers' ? 'shadow' : 'text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)]/80'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Provedores</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              style={
                activeTab === 'events'
                  ? {
                      backgroundColor: 'var(--color-accent)',
                      color: 'var(--color-accent-text)',
                    }
                  : undefined
              }
              className={`py-1.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer text-xs ${
                activeTab === 'events' ? 'shadow' : 'text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)]/80'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Rotina ({routineEvents.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preferences')}
              style={
                activeTab === 'preferences'
                  ? {
                      backgroundColor: 'var(--color-accent)',
                      color: 'var(--color-accent-text)',
                    }
                  : undefined
              }
              className={`py-1.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer text-xs ${
                activeTab === 'preferences' ? 'shadow' : 'text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)]/80'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Alarmes</span>
            </button>
          </div>
        </div>

        {/* Geolocation & Timezone Sync Banner */}
        <div className="mx-5 mt-2.5 p-2.5 rounded-[var(--app-card-radius)] bg-[var(--color-secondary)] border border-[var(--color-border)] flex items-center justify-between text-xs text-[var(--color-card-text)] shadow-sm shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-xl bg-[var(--color-success)]/20 border border-[var(--color-success)]/30 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5 text-[var(--color-success-fg)]" />
            </div>
            <div>
              <div className="font-bold text-xs text-[var(--color-card-text)] flex items-center gap-1.5 leading-tight">
                <span>Relógio & Calendário Sincronizados</span>
                <span className="text-xs px-1.5 py-0.2 rounded-full bg-[var(--color-success)]/15 text-[var(--color-success-fg)] border border-[var(--color-success)]/40 font-mono font-bold">
                  {getBrazilTimeString()}
                </span>
              </div>
              <span className="text-xs text-[var(--color-card-text)]/70 block font-mono">
                Fuso: {activeTz} · {getBrazilDateString()}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSyncGeoTimezone}
            disabled={isGeoSyncing}
            className="px-2.5 py-1 rounded-xl bg-[var(--color-success)]/20 hover:bg-[var(--color-success)]/30 border border-[var(--color-success)]/40 text-xs font-bold text-[var(--color-success-fg)] transition active:scale-95 cursor-pointer flex items-center gap-1 shrink-0"
          >
            <RefreshCw className={`w-3 h-3 ${isGeoSyncing ? 'animate-spin' : ''}`} />
            <span>{isGeoSyncing ? 'Buscando...' : 'GPS Sync'}</span>
          </button>
        </div>

        {/* Toast Feedback */}

        {/* Content Body */}
        <div className="flex-1 min-h-0 p-5 overflow-y-auto space-y-4 no-scrollbar">
          {activeTab === 'providers' && (
            <ProvidersTab
              settings={settings}
              isExporting={isExporting}
              routineEvents={routineEvents}
              handleToggleProvider={handleToggleProvider}
              handleExportAllToAndroid={handleExportAllToAndroid}
              handleOpenSingleEvent={handleOpenSingleEvent}
            />
          )}

          {activeTab === 'events' && (
            <EventsTab
              routineEvents={routineEvents}
              handleExportAllToAndroid={handleExportAllToAndroid}
              handleOpenSingleEvent={handleOpenSingleEvent}
            />
          )}

          {activeTab === 'preferences' && (
            <PreferencesTab
              settings={settings}
              handleToggleCategory={handleToggleCategory}
              handleSetReminderMinutes={handleSetReminderMinutes}
            />
          )}
        </div>

        {/* Footer Actions */}
        <footer
          className="p-4 pt-3 pb-5 border-t border-[var(--color-border)]/5 flex items-center gap-2.5 shrink-0"
          style={{ backgroundColor: 'var(--color-dominant)' }}
        >
          <button
            type="button"
            onClick={handleExportAllToAndroid}
            disabled={isExporting}
            className="flex-1 py-3 rounded-2xl font-bold text-xs bg-[var(--color-success)] hover:bg-[var(--color-success)] text-[var(--color-on-success)] shadow-lg flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-[0.99]"
          >
            <Download className="w-4 h-4" />
            <span>Sincronizar no Calendário do Celular</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: 'var(--color-secondary)',
              color: 'var(--color-card-text)',
              borderColor: 'var(--color-border)',
            }}
            className="px-4 py-3 rounded-2xl font-bold text-xs border hover:opacity-80 transition cursor-pointer"
          >
            Concluir
          </button>
        </footer>
      </section>
    </div>
  );
};
