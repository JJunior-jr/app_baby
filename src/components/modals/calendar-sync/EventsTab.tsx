import React from 'react';
import { ExternalLink, Download } from 'lucide-react';
import type { CalendarProviderType, CalendarEventPayload } from '../../../services/calendarSync';

export interface EventsTabProps {
  routineEvents: CalendarEventPayload[];
  handleExportAllToAndroid: () => void;
  handleOpenSingleEvent: (event: CalendarEventPayload, provider: CalendarProviderType) => void;
}

/** Aba Rotina: eventos da rotina para enviar ao calendário. */
export const EventsTab: React.FC<EventsTabProps> = ({ routineEvents, handleExportAllToAndroid, handleOpenSingleEvent }) => (
  <>
            <div className="space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-bold text-[var(--color-card-text)]/80">
                  Eventos da Rotina prontos para Envio
                </span>
                <button
                  type="button"
                  onClick={handleExportAllToAndroid}
                  className="text-[var(--color-success-fg)] hover:text-[var(--color-success-fg)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Sincronizar Todos (.ics)</span>
                </button>
              </div>

              {/* Lista dos eventos */}
              <div className="space-y-2">
                {routineEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 rounded-2xl border text-left flex flex-col justify-between gap-2"
                    style={{
                      backgroundColor: 'var(--color-secondary)',
                      borderColor: 'var(--color-border)',
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--color-card-text)]">{ev.title}</span>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--color-dominant)]/40 text-xs font-mono text-[var(--color-accent-fg)] border border-[var(--color-border)]/5">
                          {ev.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                          {ev.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--color-card-text)]/80 mt-1">{ev.description}</p>
                    </div>

                    {/* Botões rápidos por evento */}
                    <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-[var(--color-border)]/5">
                      <button
                        type="button"
                        onClick={() => handleOpenSingleEvent(ev, 'google')}
                        className="px-2 py-1 rounded-lg bg-[var(--color-accent)]/30 hover:bg-[var(--color-accent)]/50 text-[var(--color-accent-fg)] text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        title="Enviar para Google Calendar"
                      >
                        <span>Google</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenSingleEvent(ev, 'microsoft')}
                        className="px-2 py-1 rounded-lg bg-[var(--color-accent)]/30 hover:bg-[var(--color-accent)]/50 text-[var(--color-accent-fg)] text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        title="Enviar para Microsoft Outlook"
                      >
                        <span>Outlook</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenSingleEvent(ev, 'android')}
                        className="px-2 py-1 rounded-lg bg-[var(--color-success)]/30 hover:bg-[var(--color-success)]/50 text-[var(--color-success-fg)] text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                        title="Abrir no Calendário do Android"
                      >
                        <span>Android (.ics)</span>
                        <Download className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
  </>
);
