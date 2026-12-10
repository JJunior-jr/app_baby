import React from 'react';
import { ExternalLink, Smartphone, Download, Sparkles, ShieldCheck } from 'lucide-react';
import type { CalendarIntegrationSettings, CalendarProviderType, CalendarEventPayload } from '../../../services/calendarSync';

export interface ProvidersTabProps {
  settings: CalendarIntegrationSettings;
  isExporting: boolean;
  routineEvents: CalendarEventPayload[];
  handleToggleProvider: (provider: CalendarProviderType) => void;
  handleExportAllToAndroid: () => void;
  handleOpenSingleEvent: (event: CalendarEventPayload, provider: CalendarProviderType) => void;
}

/** Aba Provedores: Google, Outlook e calendário do celular. */
export const ProvidersTab: React.FC<ProvidersTabProps> = ({ settings, isExporting, routineEvents, handleToggleProvider, handleExportAllToAndroid, handleOpenSingleEvent }) => (
  <>
            <div className="space-y-3.5 animate-in fade-in">
              {/* Introduction Banner */}
              <div
                className="p-3.5 rounded-2xl border text-xs space-y-1.5"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-center space-x-2 text-[var(--color-card-text)] font-bold">
                  <Sparkles className="w-4 h-4 text-[var(--color-warning-fg)]" />
                  <span>Sincronize com a sua rotina no smartphone</span>
                </div>
                <p className="text-xs text-[var(--color-card-text)]/80 leading-relaxed">
                  Receba alertas pontuais no seu relógio ou telefone para as janelas de sono,
                  mamadas, banho relaxante e consultas médicas.
                </p>
              </div>

              {/* PROVIDER 1: Google Calendar */}
              <div
                className={`p-3.5 rounded-[var(--app-card-radius)] border transition-all ${
                  settings.googleConnected
                    ? 'border-[var(--color-accent)] bg-[var(--color-secondary)] ring-1 ring-[var(--color-accent)]'
                    : 'border-[var(--color-border)] bg-[var(--color-secondary)]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[var(--color-secondary)] flex items-center justify-center shadow-sm">
                      {/* Google G / Calendar colored visual */}
                      <span className="text-sm font-black text-[var(--color-accent-fg)]">G</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-xs font-bold text-[var(--color-card-text)]">Google Calendar</h3>
                        {settings.googleConnected && (
                          <span className="text-[var(--color-accent-fg)] text-xs font-semibold">
                            ● Conectado
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-card-text)]/80">Google Agenda no Android e Web</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleProvider('google')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      settings.googleConnected
                        ? 'bg-[var(--color-danger)]/20 text-[var(--color-danger-fg)] hover:bg-[var(--color-danger)]/30'
                        : 'bg-[var(--color-accent)] hover:bg-[var(--color-accent)] text-[var(--color-card-text)] shadow'
                    }`}
                  >
                    {settings.googleConnected ? 'Desconectar' : 'Conectar'}
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--color-border)]/5 text-[var(--color-card-text)]/80">
                  <span className="text-xs text-[var(--color-card-text)]/80">
                    Sincronização direta via Web Intent & Link Oficial
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenSingleEvent(routineEvents[0], 'google')}
                    className="text-[var(--color-accent-fg)] hover:text-[var(--color-accent-fg)] flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <span>Testar no Google</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* PROVIDER 2: Microsoft Outlook / Office 365 */}
              <div
                className={`p-3.5 rounded-[var(--app-card-radius)] border transition-all ${
                  settings.microsoftConnected
                    ? 'border-[var(--color-accent)] bg-[var(--color-secondary)] ring-1 ring-[var(--color-accent)]'
                    : 'border-[var(--color-border)] bg-[var(--color-secondary)]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[var(--color-accent)] flex items-center justify-center shadow-sm">
                      <span className="text-xs font-black text-[var(--color-card-text)]">O</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-xs font-bold text-[var(--color-card-text)]">Microsoft Outlook</h3>
                        {settings.microsoftConnected && (
                          <span className="text-[var(--color-accent-fg)] text-xs font-semibold">
                            ● Conectado
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-card-text)]/70">Outlook, Hotmail & Office 365</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleProvider('microsoft')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      settings.microsoftConnected
                        ? 'bg-[var(--color-danger)]/20 text-[var(--color-danger-fg)] hover:bg-[var(--color-danger)]/30'
                        : 'bg-[var(--color-accent)] hover:bg-[var(--color-accent)] text-[var(--color-card-text)] shadow'
                    }`}
                  >
                    {settings.microsoftConnected ? 'Desconectar' : 'Conectar'}
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--color-border)] text-[var(--color-card-text)]/75">
                  <span className="text-xs text-[var(--color-card-text)]/70">
                    Deeplink com suporte a Outlook Desktop e Web
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenSingleEvent(routineEvents[0], 'microsoft')}
                    className="text-[var(--color-accent-fg)] hover:text-[var(--color-accent-fg)] flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <span>Testar no Outlook</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* PROVIDER 3: Android / Celular Nativo (.ICS) */}
              <div
                className={`p-3.5 rounded-[var(--app-card-radius)] border transition-all ${
                  settings.androidConnected
                    ? 'border-[var(--color-success)] bg-[var(--color-secondary)] ring-1 ring-[var(--color-success)]'
                    : 'border-[var(--color-border)] bg-[var(--color-secondary)]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[var(--color-success)] flex items-center justify-center shadow-sm">
                      <Smartphone className="w-4 h-4 text-[var(--color-text-primary)] stroke-[2.5]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-xs font-bold text-[var(--color-card-text)]">
                          Calendário Nativo do Android / iOS
                        </h3>
                        {settings.androidConnected && (
                          <span className="text-[var(--color-success-fg)] text-xs font-semibold">
                            ● Pronto
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--color-card-text)]/80">
                        Samsung Calendar, Xiaomi, Apple Calendar (.ics)
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportAllToAndroid}
                    disabled={isExporting}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--color-success)] hover:bg-[var(--color-success)] text-[var(--color-on-success)] shadow transition cursor-pointer flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    <span>{isExporting ? 'Exportando...' : 'Abrir no Celular'}</span>
                  </button>
                </div>

                <p className="text-xs text-[var(--color-card-text)]/80 mb-2 leading-relaxed">
                  Exporta todos os horários da rotina com alarmes configurados para 15 min antes,
                  direto para o aplicativo de agenda nativo do seu smartphone.
                </p>

                <div className="p-2 rounded-xl bg-[var(--color-dominant)]/40 border border-[var(--color-border)]/5 flex items-center justify-between text-xs text-[var(--color-success-fg)]">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-success-fg)]" />
                    Formato universal padrão RFC 5545 compatível com qualquer celular
                  </span>
                </div>
              </div>
            </div>
  </>
);
