import { create } from 'zustand';
import { apiService } from './api';
import { authService } from './auth';
import { themeService, PaletteTheme } from './theme';
import { feedbackService, FeedbackPromptTrigger } from './feedback';
import { syncService } from './syncService';
import { remindersService } from './reminders';
import { notificationService } from './notificationService';
import { sharingService } from './sharingService';
import { onboardingService, OnboardingState } from './onboarding';
import { resolveBabyProfile } from '../utils/babyName';
import { showToast } from './toastStore';
import {
  getBrazilDateString,
  getBrazilTimeString,
  getBrazilPeriod,
  syncGeolocationTimezone,
} from './brazilTime';
import {
  ActivityItem,
  ActivityType,
  AlbumPhoto,
  CustomActivityDefinition,
  DailySummary,
  GuestAccessSession,
  PhotoAlbum,
  ShareScopeId,
  ShareToken,
  ShareTokenStatus,
  SubscriptionPlanId,
  SyncStatusState,
  TokenRecipientRole,
  UserProfile,
} from '../types';
import { TabType } from '../components/BottomNav';

export type ModalType =
  | 'activitySheet'
  | 'breastfeeding'
  | 'diaper'
  | 'sleep'
  | 'meal'
  | 'filter'
  | 'manageActivities'
  | 'newActivity'
  | 'auth'
  | 'dockerGuide'
  | 'calendarSync'
  | 'diagnostics'
  | 'feedbackPrompt'
  | 'feedbackManagement'
  | 'offlineSync'
  | 'notificationCenter'
  | 'settingsSidebar'
  | 'theme'
  | 'editActivity'
  | 'familySharing'
  | 'guestTokenEntry'
  | 'checklist'
  | null;

export interface AppState {
  // Navigation & View State
  activeTab: TabType;
  selectedDate: string;
  selectedFilter: string;
  currentPalette: PaletteTheme;

  // Active Unified Modal State
  activeModal: ModalType;
  modalData: any; // payload for modal if needed

  // Core Data State
  activities: ActivityItem[];
  customActivities: CustomActivityDefinition[];
  dailySummary: DailySummary;
  currentUser: UserProfile | null;
  syncStatus: SyncStatusState;
  pendingAlarmsCount: number;
  feedbackTriggerContext: FeedbackPromptTrigger | null;
  themeModalSection: 'colors' | 'typography' | 'shapes' | null;
  editingActivity: ActivityItem | null;

  // Sharing, Packages & Photo Albums State
  currentPlanId: SubscriptionPlanId;
  albums: PhotoAlbum[];
  shareTokens: ShareToken[];
  guestSession: GuestAccessSession | null;

  // Onboarding & Activation Checklist State
  onboardingState: OnboardingState;

  // Actions
  setActiveTab: (tab: TabType) => void;
  setSelectedDate: (date: string) => void;
  setSelectedFilter: (filter: string) => void;
  setCurrentUser: (user: UserProfile | null) => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  reopenOnboarding: (step?: number) => void;
  dismissOnboardingChecklist: () => void;
  
  // Modal Actions
  openModal: (modal: ModalType, data?: any) => void;
  closeModal: () => void;
  closeAllModals: () => void;
  openThemeModal: (section: 'colors' | 'typography' | 'shapes') => void;
  openEditActivityModal: (activity: ActivityItem) => void;

  // Sharing & Album Handlers
  setSubscriptionPlan: (planId: SubscriptionPlanId) => void;
  createPhotoAlbum: (title: string, description: string) => { album?: PhotoAlbum; error?: string };
  deletePhotoAlbum: (albumId: string) => void;
  addPhotoToAlbum: (albumId: string, photo: Omit<AlbumPhoto, 'id' | 'albumId'>) => void;
  deletePhotoFromAlbum: (albumId: string, photoId: string) => void;
  createShareToken: (params: {
    label: string;
    recipientRole: TokenRecipientRole;
    scopes: ShareScopeId[];
    allowedAlbumIds: string[];
    expirationDays: number | null;
  }) => { token?: ShareToken; error?: string };
  updateShareTokenStatus: (tokenId: string, status: ShareTokenStatus) => void;
  deleteShareToken: (tokenId: string) => void;
  redeemShareToken: (code: string) => { valid: boolean; error?: string; session?: GuestAccessSession };
  exitGuestMode: () => void;

  // Data Handlers
  loadData: () => Promise<void>;
  /** As ações save* retornam o id da atividade criada (undefined se falhar). */
  saveBreastfeeding: (data: any) => Promise<string | undefined>;
  saveFormula: (data: any, notes?: string) => Promise<string | undefined>;
  saveDiaper: (data: any) => Promise<string | undefined>;
  saveSleep: (data: any) => Promise<string | undefined>;
  saveMeal: (data: any) => Promise<string | undefined>;
  quickTrack: (
    type: 'sleep' | 'diaper_xixi' | 'diaper_coco' | 'custom',
    customName?: string
  ) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;
  updateActivity: (id: string, updates: Partial<ActivityItem>) => Promise<void>;
  createCustomActivity: (def: Omit<CustomActivityDefinition, 'id'>) => Promise<void>;
  deleteCustomActivity: (id: string) => Promise<void>;
  checkForFeedbackPrompt: (
    type: 'activity' | 'calendar' | 'general',
    featureType?: string
  ) => void;
  initStore: () => () => void;
}

/**
 * Envolve as ações de registro: confirma o sucesso com "Desfazer" e, em caso de falha,
 * informa o erro com "Tentar de novo" (Limiar de Doherty e Regra do Pico-Fim).
 */
function guardedSave<A extends unknown[]>(
  fn: (...args: A) => Promise<string>
): (...args: A) => Promise<string | undefined> {
  const run = async (...args: A): Promise<string | undefined> => {
    try {
      const id = await fn(...args);
      const act = useAppStore.getState().activities.find((a) => a.id === id);
      showToast(`Registrado: ${act?.title ?? 'atividade'}`, {
        tone: 'success',
        actionLabel: 'Desfazer',
        onAction: () => void useAppStore.getState().deleteActivity(id),
      });
      return id;
    } catch (err) {
      console.error('Falha ao salvar registro:', err);
      showToast('Não foi possível salvar o registro.', {
        tone: 'error',
        actionLabel: 'Tentar de novo',
        durationMs: 8000,
        onAction: () => void run(...args),
      });
      return undefined;
    }
  };
  return run;
}

// Exclusões adiadas: o item some da tela na hora e só é apagado após o prazo de "Desfazer".
const UNDO_WINDOW_MS = 5000;
const pendingActivityDeletes = new Map<string, ReturnType<typeof setTimeout>>();

const commitActivityDelete = (id: string) => {
  const t = pendingActivityDeletes.get(id);
  if (t) clearTimeout(t);
  pendingActivityDeletes.delete(id);
  return apiService.deleteActivity(id);
};

// Se o app for fechado ou ficar em segundo plano, confirma as exclusões pendentes.
if (typeof window !== 'undefined') {
  const flush = () => {
    Array.from(pendingActivityDeletes.keys()).forEach((id) => void commitActivityDelete(id));
  };
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
}

export const useAppStore = create<AppState>((set, get) => ({
  // Navigation & View Defaults
  activeTab: 'inicio',
  selectedDate: getBrazilDateString(),
  selectedFilter: 'all',
  currentPalette: themeService.getCurrentPalette(),

  // Modal Defaults
  activeModal: null,
  modalData: null,

  // Data Defaults
  activities: [],
  customActivities: [],
  dailySummary: {
    totalSleepMinutes: 0,
    breastfeedingSessions: 0,
    diaperChanges: 0,
  },
  currentUser: null,
  syncStatus: syncService.getSyncStatus(),
  pendingAlarmsCount: notificationService.getPendingCount(),
  feedbackTriggerContext: null,
  themeModalSection: null,
  editingActivity: null,

  // Sharing & Albums Defaults
  currentPlanId: sharingService.getCurrentPlanId(),
  albums: sharingService.getAlbums(),
  shareTokens: sharingService.getTokens(),
  guestSession: sharingService.getGuestSession(),
  onboardingState: onboardingService.getState(),

  // Setters
  setActiveTab: (tab) => {
    set({
      activeTab: tab,
      activeModal: null,
      themeModalSection: null,
    });
  },

  setSelectedDate: (date) => {
    set({ selectedDate: date });
    get().loadData();
  },

  setSelectedFilter: (filter) => set({ selectedFilter: filter }),
  setCurrentUser: (user) => {
    set({ currentUser: user });
    void get().loadData();
  },
  updateUserProfile: (patch) => {
    const updated = authService.updateProfile(patch);
    set({ currentUser: updated });
  },
  reopenOnboarding: (step = 0) => {
    const next = onboardingService.reopenOnboarding(step);
    set({ onboardingState: next, activeModal: null });
  },
  dismissOnboardingChecklist: () => {
    const next = onboardingService.dismissChecklist();
    set({ onboardingState: next });
  },

  // Unified Modal Management
  openModal: (modal, data = null) => {
    if (modal === 'familySharing' || modal === 'calendarSync') {
      onboardingService.markSharedOrSynced();
    }
    set({ activeModal: modal, modalData: data });
  },

  closeModal: () => {
    set({
      activeModal: null,
      modalData: null,
      themeModalSection: null,
      editingActivity: null,
    });
  },

  closeAllModals: () => {
    set({
      activeModal: null,
      modalData: null,
      themeModalSection: null,
      editingActivity: null,
    });
  },

  openThemeModal: (section) => {
    set({
      themeModalSection: section,
      activeModal: 'theme',
    });
  },

  openEditActivityModal: (activity) => {
    set({
      editingActivity: activity,
      activeModal: 'editActivity',
    });
  },

  // Sharing, Packages & Photo Albums Actions
  setSubscriptionPlan: (planId) => {
    sharingService.setCurrentPlanId(planId);
    const activeGuest = sharingService.getGuestSession();
    set({
      currentPlanId: planId,
      guestSession: activeGuest,
    });
  },

  createPhotoAlbum: (title, description) => {
    const res = sharingService.createAlbum(title, description);
    if (res.album) {
      set({ albums: sharingService.getAlbums() });
    }
    return res;
  },

  deletePhotoAlbum: (albumId) => {
    const updated = sharingService.deleteAlbum(albumId);
    set({
      albums: updated,
      shareTokens: sharingService.getTokens(),
    });
  },

  addPhotoToAlbum: (albumId, photo) => {
    const updated = sharingService.addPhotoToAlbum(albumId, photo);
    set({ albums: updated });
  },

  deletePhotoFromAlbum: (albumId, photoId) => {
    const updated = sharingService.deletePhoto(albumId, photoId);
    set({ albums: updated });
  },

  createShareToken: (params) => {
    const { currentUser, onboardingState } = get();
    const res = sharingService.createToken({
      ...params,
      createdByUserId: currentUser?.id || 'usr-default',
      babyName: resolveBabyProfile(currentUser, onboardingState).inlineName,
    });
    if (res.token) {
      onboardingService.markSharedOrSynced();
      set({ shareTokens: sharingService.getTokens() });
    }
    return res;
  },

  updateShareTokenStatus: (tokenId, status) => {
    const updated = sharingService.updateTokenStatus(tokenId, status);
    const guestSession = sharingService.getGuestSession();
    set({
      shareTokens: updated,
      guestSession,
    });
  },

  deleteShareToken: (tokenId) => {
    const updated = sharingService.deleteToken(tokenId);
    const guestSession = sharingService.getGuestSession();
    set({
      shareTokens: updated,
      guestSession,
    });
  },

  redeemShareToken: (code) => {
    const { currentUser, onboardingState } = get();
    const res = sharingService.validateAndRedeemToken(code, {
      ownerName: currentUser?.name || 'Papai & Mamãe',
      babyName: resolveBabyProfile(currentUser, onboardingState).inlineName,
    });

    if (res.valid && res.session) {
      const scopes = res.session.grantedScopes;
      let initialGuestTab: TabType = 'resumo';
      if (scopes.includes('daily_summary')) initialGuestTab = 'resumo';
      else if (scopes.includes('album_specific') || scopes.includes('albums_all')) initialGuestTab = 'albuns';
      else if (scopes.includes('screen_diary')) initialGuestTab = 'diario';
      else if (scopes.includes('screen_routines')) initialGuestTab = 'rotinas';
      else if (scopes.includes('screen_insights')) initialGuestTab = 'insights';
      else if (scopes.includes('screen_health')) initialGuestTab = 'saude';

      set({
        guestSession: res.session,
        shareTokens: sharingService.getTokens(),
        activeTab: initialGuestTab,
        activeModal: null,
      });
    }
    return res;
  },

  exitGuestMode: () => {
    sharingService.exitGuestSession();
    set({
      guestSession: null,
      activeTab: 'inicio',
      activeModal: null,
    });
  },

  // Feedback Check Helper
  checkForFeedbackPrompt: (type, featureType) => {
    let trigger: FeedbackPromptTrigger | null = null;
    if (type === 'activity' && featureType) {
      trigger = feedbackService.recordActivityCreated(featureType);
    } else if (type === 'calendar') {
      trigger = feedbackService.recordFeatureMilestone('calendario');
    } else {
      trigger = feedbackService.recordInteraction();
    }

    if (trigger && trigger.shouldShow) {
      set({ feedbackTriggerContext: trigger });
      setTimeout(() => {
        get().openModal('feedbackPrompt');
      }, 900);
    }
  },

  // Data Loading
  loadData: async () => {
    try {
      const { selectedDate, selectedFilter } = get();
      const [acts, customs, summary] = await Promise.all([
        apiService.getActivities(undefined, selectedFilter),
        apiService.getCustomActivities(),
        apiService.getDailySummary(selectedDate),
      ]);
      set({
        activities: acts.filter((a) => !pendingActivityDeletes.has(a.id)),
        customActivities: customs,
        dailySummary: summary,
      });
    } catch (err) {
      console.error('Erro ao carregar dados na store:', err);
    }
  },

  // Time context helper
  getCurrentTimeContext: () => {
    const now = new Date();
    const dateStr = getBrazilDateString(now);
    const timeStr = getBrazilTimeString(now);
    const period = getBrazilPeriod(now);
    return { now, dateStr, timeStr, period };
  },

  // Save Breastfeeding
  saveBreastfeeding: guardedSave(async (data: any) => {
    const now = new Date();
    const dateStr = getBrazilDateString(now);
    const timeStr = getBrazilTimeString(now);
    const period = getBrazilPeriod(now);

    const isFormula = data.mode === 'formula';
    const isBottle = isFormula || data.mode === 'bottle';
    const consumed = data.consumedMl ?? data.formulaMl ?? 120;
    const pct =
      data.consumedPercentage ??
      (data.offeredMl ? Math.round((consumed / data.offeredMl) * 100) : 100);
    const milkLabel = data.milkType === 'maternal' ? 'Leite Materno' : 'Fórmula';

    let title = 'Amamentação';
    let subtitle = `Peito ${data.leftMinutes ? 'esquerdo' : 'direito'}`;

    if (isFormula || isBottle) {
      title = `Mamadeira (${milkLabel})`;
      subtitle = `${consumed}ml bebidos (${pct}%)`;
    }

    const { currentUser } = get();
    const newAct = await apiService.createActivity({
      type: 'amamentacao',
      title,
      subtitle,
      timestamp: now.toISOString(),
      dateStr,
      timeStr,
      period,
      assignee: currentUser?.name || 'Papai',
      details: {
        ...data,
        formulaMl: consumed,
        breastfeeding: {
          mode: data.mode,
          milkType: data.milkType,
          offeredMl: data.offeredMl,
          leftoverMl: data.leftoverMl,
          consumedMl: consumed,
          consumedPercentage: pct,
          leftMinutes: data.leftMinutes,
          rightMinutes: data.rightMinutes,
        },
      },
    });

    set((state) => ({
      selectedDate: dateStr,
      activities: [newAct, ...state.activities],
    }));
    await get().loadData();
    get().checkForFeedbackPrompt('activity', 'amamentacao');
    return newAct.id;
  }),

  // Save Formula
  saveFormula: guardedSave(async (data: any, notes?: string) => {
    const now = new Date();
    const dateStr = getBrazilDateString(now);
    const timeStr = getBrazilTimeString(now);
    const period = getBrazilPeriod(now);

    const isObject = typeof data === 'object' && data !== null;
    const consumed = isObject ? (data.consumedMl ?? data.formulaMl) : data;
    const offered = isObject ? data.offeredMl : data;
    const leftover = isObject ? data.leftoverMl : 0;
    const pct = isObject ? data.consumedPercentage : 100;
    const milkType = isObject && data.milkType ? data.milkType : 'formula';
    const milkLabel = milkType === 'maternal' ? 'Leite Materno' : 'Fórmula';

    const { currentUser } = get();
    const newAct = await apiService.createActivity({
      type: 'amamentacao',
      title: `Mamadeira (${milkLabel})`,
      subtitle: `${consumed}ml bebidos (${pct}%)`,
      timestamp: now.toISOString(),
      dateStr,
      timeStr,
      period,
      assignee: currentUser?.name || 'Papai',
      details: {
        notes,
        formulaMl: consumed,
        breastfeeding: {
          mode: 'formula',
          milkType,
          offeredMl: offered,
          leftoverMl: leftover,
          consumedMl: consumed,
          consumedPercentage: pct,
        },
      },
    });

    set((state) => ({
      selectedDate: dateStr,
      activities: [newAct, ...state.activities],
    }));
    await get().loadData();
    get().checkForFeedbackPrompt('activity', 'amamentacao');
    return newAct.id;
  }),

  // Save Diaper
  saveDiaper: guardedSave(async (data: any) => {
    const now = new Date();
    const dateStr = getBrazilDateString(now);
    const timeStr = getBrazilTimeString(now);
    const period = getBrazilPeriod(now);

    let title = 'Fralda (Xixi + Cocô)';
    if (data.diaperType === 'xixi') title = 'Fralda (Xixi)';
    if (data.diaperType === 'coco') title = 'Fralda (Cocô)';

    const { currentUser } = get();
    const newAct = await apiService.createActivity({
      type: 'fralda',
      title,
      timestamp: now.toISOString(),
      dateStr,
      timeStr,
      period,
      assignee: currentUser?.name || 'Papai',
      details: data,
    });

    set((state) => ({
      selectedDate: dateStr,
      activities: [newAct, ...state.activities],
    }));
    await get().loadData();
    get().checkForFeedbackPrompt('activity', 'fralda');
    return newAct.id;
  }),

  // Save Sleep
  saveSleep: guardedSave(async (data: any) => {
    const now = new Date();
    const dateStr = getBrazilDateString(now);
    const timeStr = getBrazilTimeString(now);
    const period = getBrazilPeriod(now);

    const { currentUser } = get();
    const newAct = await apiService.createActivity({
      type: 'sono',
      title: data.sleepType === 'noturno' ? 'Sono Noturno' : 'Soneca',
      subtitle: data.isInProgress ? 'Em andamento' : 'Finalizado',
      timestamp: now.toISOString(),
      dateStr,
      timeStr,
      period,
      isInProgress: data.isInProgress,
      assignee: currentUser?.name || 'Papai',
      details: data,
    });

    set((state) => ({
      selectedDate: dateStr,
      activities: [newAct, ...state.activities],
    }));
    await get().loadData();
    get().checkForFeedbackPrompt('activity', 'sono');
    return newAct.id;
  }),

  // Save Meal
  saveMeal: guardedSave(async (data: any) => {
    const now = new Date();
    const dateStr = getBrazilDateString(now);
    const timeStr = getBrazilTimeString(now);
    const period = getBrazilPeriod(now);

    const { currentUser } = get();
    const mealSubtitleMap: Record<string, string> = {
      cafe: 'Café',
      almoco: 'Almoço',
      lanche: 'Lanche',
      janta: 'Janta',
    };
    const mealLabel = mealSubtitleMap[data.mealType] || 'Refeição';
    const mealSubtitle = data.foodName
      ? `${mealLabel} · ${data.foodName}${data.amount ? ` (${data.amount})` : ''}`
      : mealLabel;

    const newAct = await apiService.createActivity({
      type: 'comeu',
      title: 'Refeição',
      subtitle: mealSubtitle,
      timestamp: now.toISOString(),
      dateStr,
      timeStr,
      period,
      assignee: currentUser?.name || 'Papai',
      details: {
        ...data,
        meal: {
          mealType: data.mealType,
          foodName: data.foodName,
          amount: data.amount,
          amountUnit: data.amountUnit,
          amountValue: data.amountValue,
          notes: data.notes,
        },
      },
    });

    set((state) => ({
      selectedDate: dateStr,
      activities: [newAct, ...state.activities],
    }));
    await get().loadData();
    get().checkForFeedbackPrompt('activity', 'comeu');
    return newAct.id;
  }),

  // Quick Track
  quickTrack: async (type, customName) => {
    const { saveDiaper, currentUser, loadData } = get();
    if (type === 'diaper_xixi') {
      await saveDiaper({ diaperType: 'xixi' });
    } else if (type === 'diaper_coco') {
      await saveDiaper({ diaperType: 'coco' });
    } else if (type === 'custom' && customName) {
      const now = new Date();
      const dateStr = getBrazilDateString(now);
      const timeStr = getBrazilTimeString(now);
      const period = getBrazilPeriod(now);

      const newAct = await apiService.createActivity({
        type: 'custom',
        title: customName,
        timestamp: now.toISOString(),
        dateStr,
        timeStr,
        period,
        assignee: currentUser?.name || 'Papai',
      });

      set((state) => ({
        selectedDate: dateStr,
        activities: [newAct, ...state.activities],
      }));
      await loadData();
    }
  },

  // Delete Activity
  deleteActivity: async (id) => {
    const removed = get().activities.find((a) => a.id === id);
    set((state) => ({
      activities: state.activities.filter((a) => a.id !== id),
    }));

    const timer = setTimeout(() => {
      void commitActivityDelete(id).then(() => get().loadData());
    }, UNDO_WINDOW_MS);
    pendingActivityDeletes.set(id, timer);

    showToast(`${removed?.title || 'Atividade'} excluída`, {
      tone: 'info',
      actionLabel: 'Desfazer',
      durationMs: UNDO_WINDOW_MS,
      onAction: () => {
        const t = pendingActivityDeletes.get(id);
        if (t) clearTimeout(t);
        pendingActivityDeletes.delete(id);
        void get().loadData();
      },
    });
  },

  // Update Activity
  updateActivity: async (id, updates) => {
    const updated = await apiService.updateActivity(id, updates);
    if (updated) {
      set((state) => ({
        activities: state.activities.map((a) => (a.id === id ? { ...a, ...updated } : a)),
      }));
      await get().loadData();
    }
  },

  // Custom Activities Definition
  createCustomActivity: async (def) => {
    const created = await apiService.createCustomActivity(def);
    onboardingService.markPersonalized();
    set((state) => ({
      customActivities: [...state.customActivities, created],
      currentUser: authService.getCurrentUser() ?? state.currentUser,
    }));
  },

  deleteCustomActivity: async (id) => {
    await apiService.deleteCustomActivity(id);
    set((state) => ({
      customActivities: state.customActivities.filter((c) => c.id !== id),
      currentUser: authService.getCurrentUser() ?? state.currentUser,
    }));
  },

  // Initialize Listeners & System Integrations
  initStore: () => {
    // Theme
    const pal = themeService.initTheme();
    set({ currentPalette: pal });
    const unsubTheme = themeService.subscribe((p) => {
      onboardingService.markPersonalized();
      set({ currentPalette: p });
    });

    // Onboarding
    set({ onboardingState: onboardingService.getState() });
    const unsubOnboarding = onboardingService.subscribe((nextOnboarding) => {
      set({ onboardingState: nextOnboarding });
    });

    // Initial user login / check
    let user = authService.getCurrentUser();
    if (!user) {
      const res = authService.login('jacsonsajr.study@gmail.com', 'default123');
      user = res.user;
    }
    set({ currentUser: user });

    // Check URL ?token=XXXX for instant guest invite deep linking
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const tokenParam = urlParams.get('token');
      if (tokenParam) {
        get().redeemShareToken(tokenParam);
      } else {
        const existingGuest = sharingService.getGuestSession();
        if (existingGuest) {
          const scopes = existingGuest.grantedScopes;
          let guestTab: TabType = 'resumo';
          if (scopes.includes('daily_summary')) guestTab = 'resumo';
          else if (scopes.includes('album_specific') || scopes.includes('albums_all')) guestTab = 'albuns';
          else if (scopes.includes('screen_diary')) guestTab = 'diario';
          else if (scopes.includes('screen_routines')) guestTab = 'rotinas';
          else if (scopes.includes('screen_insights')) guestTab = 'insights';
          else if (scopes.includes('screen_health')) guestTab = 'saude';
          set({ guestSession: existingGuest, activeTab: guestTab });
        }
      }
    } catch {}

    // Initial Data Load
    get().loadData();

    // Geolocation sync
    syncGeolocationTimezone().then(() => {
      set({ selectedDate: getBrazilDateString() });
      get().loadData();
    });

    // Notifications & Sync Services
    notificationService.init();
    const unsubSync = syncService.subscribe((status) => {
      set({ syncStatus: status });
      if (!status.isSyncing && status.pendingCount === 0) {
        get().loadData();
      }
    });

    const unsubNotif = notificationService.subscribe(() => {
      set({ pendingAlarmsCount: notificationService.getPendingCount() });
    });

    const handleFocusSync = () => {
      set({ selectedDate: getBrazilDateString() });
    };
    window.addEventListener('focus', handleFocusSync);
    document.addEventListener('visibilitychange', handleFocusSync);

    // Engagement interval
    const engagementInterval = setInterval(() => {
      const trigger = feedbackService.recordInteraction();
      if (trigger && trigger.shouldShow) {
        set({ feedbackTriggerContext: trigger });
        get().openModal('feedbackPrompt');
      }
    }, 45000);

    return () => {
      unsubTheme();
      unsubOnboarding();
      unsubSync();
      unsubNotif();
      clearInterval(engagementInterval);
      window.removeEventListener('focus', handleFocusSync);
      document.removeEventListener('visibilitychange', handleFocusSync);
    };
  },
}));
