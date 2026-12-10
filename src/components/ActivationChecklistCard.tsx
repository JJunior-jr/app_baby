import React, { useEffect, useState } from 'react';
import { Award, Check, ChevronRight, Download, X } from 'lucide-react';
import { ActivityItem } from '../types';
import {
  ActivationChecklistItem,
  OnboardingState,
  onboardingService,
} from '../services/onboarding';
import { pwaInstallService } from '../services/pwaInstall';
import { BaseModal } from './modals/BaseModal';

interface ActivationChecklistContentProps {
  onboardingState: OnboardingState;
  activities: ActivityItem[];
  onActionStep: (stepId: ActivationChecklistItem['id']) => void;
  onDismiss: () => void;
}

export const ActivationChecklistContent: React.FC<ActivationChecklistContentProps> = ({
  onboardingState,
  activities,
  onActionStep,
  onDismiss,
}) => {
  const [canInstall, setCanInstall] = useState(() => pwaInstallService.canInstall());

  useEffect(() => {
    return pwaInstallService.subscribe(() => {
      setCanInstall(pwaInstallService.canInstall());
    });
  }, []);

  const { items, completedCount, percent, milestoneTitle } =
    onboardingService.getActivationChecklist(onboardingState, activities);

  const showPwaInvite = canInstall && completedCount >= 1;

  return (
    <div className="space-y-3">
      {/* Header & Progress Bar */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[var(--color-accent-subtle)] border border-[var(--color-accent-subtle-border)] flex items-center justify-center text-[var(--color-accent-fg)] shrink-0">
            <Award className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[var(--color-card-text)] truncate">
              {milestoneTitle}
            </h3>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Painel {percent}% completo · {completedCount} de {items.length} passos
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dispensar checklist de primeiros passos"
          className="p-1.5 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-card-text)] hover:bg-[var(--color-dominant)]/25 transition cursor-pointer shrink-0"
          title="Ocultar por agora"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Track */}
      <div className="w-full h-2 rounded-full bg-[var(--color-dominant)] border border-[var(--color-border)] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${percent}%`,
            backgroundColor: 'var(--color-accent)',
          }}
        />
      </div>

      {/* Real Action Steps */}
      <div className="space-y-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onActionStep(item.id)}
            className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2.5 text-left transition cursor-pointer ${
              item.done
                ? 'bg-[var(--color-dominant)]/30 border-[var(--color-border)] opacity-80'
                : 'bg-[var(--color-dominant)]/60 border-[var(--color-border)] hover:border-[var(--color-accent)]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                  item.done
                    ? 'bg-[var(--color-success)] border-[var(--color-success)] text-[var(--color-on-success)]'
                    : 'border-[var(--color-border)]'
                }`}
              >
                {item.done && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
              <div className="min-w-0">
                <span
                  className={`text-xs font-bold block truncate ${
                    item.done ? 'line-through text-[var(--color-text-secondary)]' : 'text-[var(--color-card-text)]'
                  }`}
                >
                  {item.title}
                </span>
                <span className="text-[11px] text-[var(--color-text-secondary)] block truncate">
                  {item.done ? item.rewardLabel : item.subtitle}
                </span>
              </div>
            </div>
            {!item.done && (
              <ChevronRight className="w-4 h-4 text-[var(--color-text-secondary)] shrink-0" />
            )}
          </button>
        ))}
      </div>

      {/* PWA Install Prompt (somente quando beforeinstallprompt já disparou + após ação crítica) */}
      {showPwaInvite && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => void pwaInstallService.promptInstall()}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[var(--color-accent)]/40 bg-[var(--color-accent-subtle)] text-[var(--color-accent-fg)] text-xs font-bold flex items-center justify-center gap-2 hover:opacity-90 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Instalar app no dispositivo (PWA)</span>
          </button>
        </div>
      )}
    </div>
  );
};

interface ActivationChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onboardingState: OnboardingState;
  activities: ActivityItem[];
  onActionStep: (stepId: ActivationChecklistItem['id']) => void;
  onDismiss: () => void;
}

export const ActivationChecklistModal: React.FC<ActivationChecklistModalProps> = ({
  isOpen,
  onClose,
  onboardingState,
  activities,
  onActionStep,
  onDismiss,
}) => {
  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Primeiros Passos"
      subtitle="Marcos reais da sua rotina"
    >
      <ActivationChecklistContent
        onboardingState={onboardingState}
        activities={activities}
        onActionStep={(id) => {
          onClose();
          onActionStep(id);
        }}
        onDismiss={() => {
          onDismiss();
          onClose();
        }}
      />
    </BaseModal>
  );
};
