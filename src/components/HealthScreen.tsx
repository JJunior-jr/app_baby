import React from 'react';
import { ShieldCheck, Calendar, Pill, Activity, CheckCircle2, ChevronRight } from 'lucide-react';
import { useAppStore } from '../services/store';
import { resolveBabyProfile } from '../utils/babyName';

export const HealthScreen: React.FC = () => {
  const currentUser = useAppStore((s) => s.currentUser);
  const onboardingState = useAppStore((s) => s.onboardingState);
  const baby = resolveBabyProfile(currentUser, onboardingState);

  return (
    <div className="flex-1 overflow-y-auto px-4.5 pt-2 pb-6 space-y-4 no-scrollbar">
      {/* Header */}
      <header className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)] leading-tight">
            Saúde &amp; Pediatria
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
            Acompanhamento clínico {baby.withArticleDe}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-success-fg)]">
          <ShieldCheck className="w-4 h-4 text-[var(--color-success-fg)]" />
          <span>Saúde em dia</span>
        </div>
      </header>

      {/* Biometric Stats Card - Solid Card */}
      <section className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-4 space-y-3 shadow-md relative overflow-hidden">
        <div className="flex items-center justify-between relative z-10">
          <span className="text-sm font-bold text-[var(--color-card-text)] flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[var(--color-accent-fg)]" />
            <span>Última Medição (4 Meses)</span>
          </span>
          <span className="text-xs text-[var(--color-card-text)]/70">10 de Agosto</span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center pt-1 relative z-10">
          <div className="bg-[var(--color-dominant)] p-3 rounded-xl border border-[var(--color-border)]">
            <span className="text-xs text-[var(--color-text-secondary)] block font-medium">Peso</span>
            <span className="text-lg font-black text-[var(--color-text-primary)] block mt-0.5">6.85 kg</span>
            <span className="text-xs text-[var(--color-success-fg)] font-semibold">Percentil 50</span>
          </div>

          <div className="bg-[var(--color-dominant)] p-3 rounded-xl border border-[var(--color-border)]">
            <span className="text-xs text-[var(--color-text-secondary)] block font-medium">Altura</span>
            <span className="text-lg font-black text-[var(--color-text-primary)] block mt-0.5">64.0 cm</span>
            <span className="text-xs text-[var(--color-success-fg)] font-semibold">Percentil 55</span>
          </div>

          <div className="bg-[var(--color-dominant)] p-3 rounded-xl border border-[var(--color-border)]">
            <span className="text-xs text-[var(--color-text-secondary)] block font-medium">Perímetro C.</span>
            <span className="text-lg font-black text-[var(--color-text-primary)] block mt-0.5">41.5 cm</span>
            <span className="text-xs text-[var(--color-success-fg)] font-semibold">Percentil 50</span>
          </div>
        </div>
      </section>

      {/* Pediatric Appointment - Solid Card */}
      <section className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-4 flex items-center justify-between shadow-md relative overflow-hidden">
        <div className="flex items-center space-x-3 relative z-10">
          <div className="w-11 h-11 rounded-xl bg-[var(--color-dominant)] border border-[var(--color-border)] text-[var(--color-accent-fg)] flex items-center justify-center">
            <Calendar className="w-5 h-5 text-[var(--color-accent-fg)]" />
          </div>
          <div>
            <span className="text-caption font-bold text-[var(--color-card-text)]/70 uppercase tracking-wider block">
              Próxima Consulta
            </span>
            <span className="text-sm font-bold text-[var(--color-card-text)] block mt-0.5">
              Dra. Helena (Pediatra)
            </span>
            <span className="text-xs text-[var(--color-accent-fg)] font-medium">05 de Setembro · 14:30</span>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-[var(--color-card-text)]/70 relative z-10" />
      </section>

      {/* Vaccines Check - Solid Card */}
      <section className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-4 space-y-3 shadow-md relative overflow-hidden">
        <div className="flex items-center justify-between relative z-10">
          <span className="text-sm font-bold text-[var(--color-card-text)] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--color-success-fg)]" />
            <span>Vacinas do Calendário</span>
          </span>
          <span className="text-xs text-[var(--color-success-fg)] font-bold">4 meses aplicadas</span>
        </div>

        <div className="space-y-2 text-xs relative z-10">
          {[
            { name: 'Pentavalente (2ª dose)', status: 'Aplicada em 10/08', ok: true },
            { name: 'VIP - Poliomielite (2ª dose)', status: 'Aplicada em 10/08', ok: true },
            { name: 'Pneumocócica 10V (2ª dose)', status: 'Aplicada em 10/08', ok: true },
            { name: 'Rotavírus Humano (2ª dose)', status: 'Aplicada em 10/08', ok: true },
            { name: 'Meningocócica C (Próxima)', status: 'Agendada para 5 meses', ok: false },
          ].map((vac) => (
            <div
              key={vac.name}
              className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--color-dominant)] border border-[var(--color-border)]"
            >
              <div>
                <span className="font-semibold text-[var(--color-text-primary)] block">{vac.name}</span>
                <span className="text-xs text-[var(--color-text-secondary)]">{vac.status}</span>
              </div>
              {vac.ok ? (
                <CheckCircle2 className="w-4 h-4 text-[var(--color-success-fg)]" />
              ) : (
                <span className="px-2 py-0.5 rounded-md bg-[var(--color-accent)]/20 border border-[var(--color-accent)]/40 text-[var(--color-accent-fg)] text-xs font-bold">
                  Previsto
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Daily Supplement - Solid Card */}
      <section className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-[var(--app-card-radius)] p-4 flex items-center justify-between shadow-md relative overflow-hidden">
        <div className="flex items-center space-x-3 relative z-10">
          <div className="w-11 h-11 rounded-xl bg-[var(--color-warning)]/20 border border-[var(--color-warning)]/30 text-[var(--color-warning-fg)] flex items-center justify-center">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-[var(--color-card-text)] block">Vitamina D (Colecalciferol)</span>
            <span className="text-xs text-[var(--color-card-text)]/75">2 gotas diárias pela manhã · Administrado hoje</span>
          </div>
        </div>
        <CheckCircle2 className="w-5 h-5 text-[var(--color-success-fg)] relative z-10" />
      </section>

    </div>
  );
};
