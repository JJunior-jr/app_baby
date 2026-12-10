import React from 'react';

import type { CalendarIntegrationSettings } from '../../../services/calendarSync';

export interface PreferencesTabProps {
  settings: CalendarIntegrationSettings;
  handleToggleCategory: (categoryKey: keyof CalendarIntegrationSettings['syncCategories']) => void;
  handleSetReminderMinutes: (minutes: number) => void;
}

/** Aba Alarmes: categorias sincronizadas e antecedência dos lembretes. */
export const PreferencesTab: React.FC<PreferencesTabProps> = ({ settings, handleToggleCategory, handleSetReminderMinutes }) => (
  <>
            <div className="space-y-4 animate-in fade-in text-xs">
              {/* Categorias para sincronizar */}
              <div
                className="p-3.5 rounded-2xl border space-y-2.5"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <span className="font-bold text-[var(--color-card-text)] block">
                  Quais itens da rotina você deseja na sua agenda?
                </span>

                <div className="space-y-2">
                  <label className="flex items-center justify-between p-2 rounded-xl bg-[var(--color-dominant)]/30 cursor-pointer">
                    <span className="text-xs text-[var(--color-card-text)]/80 flex items-center gap-2">
                      <span>😴</span>
                      <span>Janelas de Sono & Sonecas</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.syncCategories.sleep}
                      onChange={() => handleToggleCategory('sleep')}
                      className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2 rounded-xl bg-[var(--color-dominant)]/30 cursor-pointer">
                    <span className="text-xs text-[var(--color-card-text)]/80 flex items-center gap-2">
                      <span>🍼</span>
                      <span>Mamadas & Horários de Refeição</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.syncCategories.feed}
                      onChange={() => handleToggleCategory('feed')}
                      className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2 rounded-xl bg-[var(--color-dominant)]/30 cursor-pointer">
                    <span className="text-xs text-[var(--color-card-text)]/80 flex items-center gap-2">
                      <span>🛁</span>
                      <span>Ritual de Banho & Relaxamento</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.syncCategories.bath}
                      onChange={() => handleToggleCategory('bath')}
                      className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2 rounded-xl bg-[var(--color-dominant)]/30 cursor-pointer">
                    <span className="text-xs text-[var(--color-card-text)]/80 flex items-center gap-2">
                      <span>🩺</span>
                      <span>Consultas Pediátricas & Vacinas</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.syncCategories.appointments}
                      onChange={() => handleToggleCategory('appointments')}
                      className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Alarme prévio no celular */}
              <div
                className="p-3.5 rounded-2xl border space-y-2.5"
                style={{
                  backgroundColor: 'var(--color-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--color-card-text)]">Alarme prévio no celular:</span>
                  <span className="text-[var(--color-accent-fg)] font-bold">
                    {settings.reminderMinutesBefore === 0
                      ? 'No momento exato'
                      : `${settings.reminderMinutesBefore} minutos antes`}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 text-center">
                  {[0, 10, 15, 30].map((mins) => {
                    const isSelected = settings.reminderMinutesBefore === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => handleSetReminderMinutes(mins)}
                        className={`py-1.5 rounded-xl font-bold text-xs transition cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--color-accent)] text-[var(--color-card-text)] shadow'
                            : 'bg-[var(--color-dominant)]/30 text-[var(--color-card-text)]/80 hover:bg-[var(--color-dominant)]/50 border border-[var(--color-border)]/5'
                        }`}
                      >
                        {mins === 0 ? 'Na hora' : `${mins}m antes`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
  </>
);
