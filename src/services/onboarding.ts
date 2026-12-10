import { ActivityItem } from '../types';
import { KID_AVATARS } from '../config/kidAvatars';

export type OnboardingStatus = 'pending' | 'completed' | 'skipped';
export type ParentRelationship = 'mae' | 'pai' | 'avo' | 'tio' | 'cuidador';
export type BabyGender = 'feminino' | 'masculino' | 'nao_informado';
export type FocusAreaId = 'sono' | 'amamentacao' | 'fralda' | 'rotina';

export interface OnboardingMetrics {
  startedAt: number | null;
  firstValueAt: number | null;
  completedAt: number | null;
  skippedAtStep: number | null;
  stepVisited: number[];
}

export interface OnboardingState {
  status: OnboardingStatus;
  currentStep: number; // 0..3
  userName: string;
  relationship: ParentRelationship;
  avatarId: string;
  avatarUrl?: string;
  babyName: string;
  babyBirthDate: string;
  babyGender: BabyGender;
  focusAreas: FocusAreaId[];
  firstVictoryDone: boolean;
  firstVictoryLabel?: string;
  checklistDismissed: boolean;
  personalizedThemeOrRoutine: boolean;
  exploredSharingOrCalendar: boolean;
  metrics: OnboardingMetrics;
}

export interface ActivationChecklistItem {
  id: 'profile' | 'first_activity' | 'personalize' | 'share_sync';
  title: string;
  subtitle: string;
  done: boolean;
  rewardLabel: string;
}

const ONBOARDING_STORAGE_KEY = 'baby_john_onboarding_v1';

const DEFAULT_STATE: OnboardingState = {
  status: 'pending',
  currentStep: 0,
  userName: '',
  relationship: 'mae',
  avatarId: KID_AVATARS[0].id,
  babyName: '',
  babyBirthDate: '',
  babyGender: 'masculino',
  focusAreas: ['sono', 'amamentacao'],
  firstVictoryDone: false,
  checklistDismissed: false,
  personalizedThemeOrRoutine: false,
  exploredSharingOrCalendar: false,
  metrics: {
    startedAt: null,
    firstValueAt: null,
    completedAt: null,
    skippedAtStep: null,
    stepVisited: [0],
  },
};

type Listener = (state: OnboardingState) => void;
const listeners = new Set<Listener>();

function loadState(): OnboardingState {
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE, metrics: { ...DEFAULT_STATE.metrics, startedAt: Date.now() } };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      metrics: {
        ...DEFAULT_STATE.metrics,
        ...(parsed?.metrics || {}),
      },
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState(state: OnboardingState): OnboardingState {
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(state));
  } catch {}
  listeners.forEach((cb) => cb(state));
  return state;
}

export const onboardingService = {
  getState(): OnboardingState {
    return loadState();
  },

  subscribe(cb: Listener): () => void {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },

  updateState(patch: Partial<OnboardingState>): OnboardingState {
    const current = loadState();
    const next: OnboardingState = {
      ...current,
      ...patch,
      metrics: {
        ...current.metrics,
        ...(patch.metrics || {}),
      },
    };
    return saveState(next);
  },

  setStep(step: number): OnboardingState {
    const current = loadState();
    const visited = current.metrics.stepVisited.includes(step)
      ? current.metrics.stepVisited
      : [...current.metrics.stepVisited, step];
    return saveState({
      ...current,
      currentStep: step,
      metrics: {
        ...current.metrics,
        startedAt: current.metrics.startedAt || Date.now(),
        stepVisited: visited,
      },
    });
  },

  markFirstVictory(label: string): OnboardingState {
    const current = loadState();
    return saveState({
      ...current,
      firstVictoryDone: true,
      firstVictoryLabel: label,
      metrics: {
        ...current.metrics,
        firstValueAt: current.metrics.firstValueAt || Date.now(),
      },
    });
  },

  completeOnboarding(): OnboardingState {
    const current = loadState();
    return saveState({
      ...current,
      status: 'completed',
      metrics: {
        ...current.metrics,
        completedAt: Date.now(),
      },
    });
  },

  skipOnboarding(step: number): OnboardingState {
    const current = loadState();
    return saveState({
      ...current,
      status: 'skipped',
      metrics: {
        ...current.metrics,
        skippedAtStep: step,
      },
    });
  },

  reopenOnboarding(startStep = 0): OnboardingState {
    const current = loadState();
    return saveState({
      ...current,
      status: 'pending',
      currentStep: startStep,
      checklistDismissed: false,
    });
  },

  markPersonalized(): OnboardingState {
    const current = loadState();
    if (current.personalizedThemeOrRoutine) return current;
    return saveState({ ...current, personalizedThemeOrRoutine: true });
  },

  markSharedOrSynced(): OnboardingState {
    const current = loadState();
    if (current.exploredSharingOrCalendar) return current;
    return saveState({ ...current, exploredSharingOrCalendar: true });
  },

  dismissChecklist(): OnboardingState {
    const current = loadState();
    return saveState({ ...current, checklistDismissed: true });
  },

  /**
   * Calcula os marcos reais de ativação a partir do estado do app.
   */
  getActivationChecklist(
    state: OnboardingState,
    activities: ActivityItem[]
  ): {
    items: ActivationChecklistItem[];
    completedCount: number;
    percent: number;
    milestoneTitle: string;
  } {
    const hasCustomProfile =
      state.status === 'completed' || Boolean(state.userName.trim()) || Boolean(state.babyName.trim());
    const hasLoggedActivity = state.firstVictoryDone || activities.length > 0;

    const items: ActivationChecklistItem[] = [
      {
        id: 'profile',
        title: 'Perfil e avatar configurados',
        subtitle: 'Personalize seu nome, avatar e os dados do bebê',
        done: hasCustomProfile,
        rewardLabel: 'Painel adaptado',
      },
      {
        id: 'first_activity',
        title: 'Primeiro registro concluído',
        subtitle: 'Registre sono, mamada, fralda ou refeição em 1 toque',
        done: hasLoggedActivity,
        rewardLabel: 'Marco: Primeira Vitória',
      },
      {
        id: 'personalize',
        title: 'Aparência ou rotina ajustada',
        subtitle: 'Escolha uma paleta de cores ou crie um horário na rotina',
        done: state.personalizedThemeOrRoutine,
        rewardLabel: 'Ambiente do seu jeito',
      },
      {
        id: 'share_sync',
        title: 'Família ou agenda conectada',
        subtitle: 'Explore convites familiares ou sincronização de lembretes',
        done: state.exploredSharingOrCalendar,
        rewardLabel: 'Rede de apoio ativa',
      },
    ];

    const completedCount = items.filter((i) => i.done).length;
    const percent = Math.round((completedCount / items.length) * 100);

    let milestoneTitle = 'Primeiros passos';
    if (completedCount === items.length) {
      milestoneTitle = 'Você já dominou o básico!';
    } else if (completedCount >= 2) {
      milestoneTitle = 'Bom ritmo na rotina';
    } else if (completedCount === 1) {
      milestoneTitle = 'Primeira vitória alcançada';
    }

    return { items, completedCount, percent, milestoneTitle };
  },
};
