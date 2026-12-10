export type ActivityType =
  | 'amamentacao'
  | 'sono'
  | 'fralda'
  | 'comeu'
  | 'remedio'
  | 'humor'
  | 'custom';

export type FeedingMode = 'peito' | 'formula';

export interface BreastfeedingDetails {
  mode: FeedingMode;
  leftMinutes?: number;
  rightMinutes?: number;
  formulaMl?: number;
  offeredMl?: number;
  leftoverMl?: number;
  consumedMl?: number;
  consumedPercentage?: number;
  milkType?: 'formula' | 'leite_materno';
  feeling?: string;
  notes?: string;
}

export interface SleepDetails {
  sleepType: 'noturno' | 'soneca';
  startTime: string;
  endTime?: string;
  isInProgress?: boolean;
  quality?: 'ruim' | 'regular' | 'bom' | 'excelente';
  notes?: string;
}

export interface DiaperDetails {
  diaperType: 'xixi' | 'coco' | 'ambos';
  stoolColor?: string;
  consistency?: 'Normal' | 'Ressecado' | 'Líquido' | 'Com muco';
  notes?: string;
}

export interface MealDetails {
  mealType: 'cafe' | 'almoco' | 'lanche' | 'janta';
  foodName?: string;
  description?: string;
  amount?: string;
  amountUnit?: 'g' | 'cubos';
  amountValue?: number;
  notes?: string;
}

export interface CustomActivityDetails {
  activityName: string;
  notes?: string;
}

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  subtitle?: string;
  timestamp: string; // ISO string e.g. "2026-08-19T23:05:00"
  dateStr: string;   // "2026-08-19"
  timeStr: string;   // "23:05"
  period: 'Noite' | 'Tarde' | 'Manhã';
  isInProgress?: boolean;
  durationMinutes?: number;
  assignee?: string;
  details?: {
    breastfeeding?: BreastfeedingDetails;
    sleep?: SleepDetails;
    diaper?: DiaperDetails;
    meal?: MealDetails;
    custom?: CustomActivityDetails;
    formulaMl?: number;
    diaperType?: string;
    feeling?: string;
    notes?: string;
    [key: string]: any;
  };
}

export interface CustomActivityDefinition {
  id: string;
  name: string;
  type: 'time' | 'instant';
  icon: string;
  isDefault?: boolean;
  description?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  babyName: string;
  babyBirthDate: string;
  token?: string;
  avatarId?: string;
  avatarUrl?: string;
  relationship?: 'mae' | 'pai' | 'avo' | 'tio' | 'cuidador';
  babyGender?: 'feminino' | 'masculino' | 'nao_informado';
  customActivities?: CustomActivityDefinition[];
}

export interface DailySummary {
  totalSleepMinutes: number;
  breastfeedingSessions: number;
  diaperChanges: number;
}

export type FeedbackTargetFeature =
  | 'geral'
  | 'amamentacao'
  | 'sono'
  | 'fralda'
  | 'rotinas'
  | 'calendario'
  | 'ia_insights'
  | 'lembretes';

export interface UserFeedbackItem {
  id: string;
  rating: number; // 1 a 5 estrelas
  category: 'elogio' | 'melhoria' | 'bug' | 'sugestao';
  targetFeature: FeedbackTargetFeature;
  comment: string;
  sessionDurationMinutes: number;
  interactionCount: number;
  userName?: string;
  userEmail?: string;
  createdAt: string; // ISO string
}

export interface UserEngagementStats {
  firstAccessTimestamp: number;
  totalInteractionsCount: number;
  activityCreatedCount: number;
  calendarExportCount: number;
  remindersConfiguredCount: number;
  lastFeedbackPromptTimestamp?: number;
  hasDismissedRecentPrompt?: boolean;
}

export type SyncOperationType =
  | 'CREATE_ACTIVITY'
  | 'UPDATE_ACTIVITY'
  | 'DELETE_ACTIVITY'
  | 'CREATE_CUSTOM_ACTIVITY'
  | 'SUBMIT_FEEDBACK';

export interface OfflineSyncQueueItem {
  id: string;
  operation: SyncOperationType;
  entityId: string;
  entityType: 'activity' | 'custom_activity' | 'feedback';
  title: string;
  description: string;
  payload: any;
  createdAt: string;
  retryCount: number;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  errorMessage?: string;
}

export interface SyncStatusState {
  isOnline: boolean;
  isSimulatedOffline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  lastSyncTimestamp: number | null;
  lastSyncResult?: {
    success: boolean;
    syncedCount: number;
    failedCount: number;
    timestamp: number;
  };
}

// ============================================================
// PACOTES, ÁLBUNS DE FOTOS & COMPARTILHAMENTO POR TOKEN
// ============================================================

export type SubscriptionPlanId = 'gratuito' | 'memorias' | 'familia';

export type ShareScopeId =
  | 'album_specific'
  | 'albums_all'
  | 'daily_summary'
  | 'screen_diary'
  | 'screen_routines'
  | 'screen_insights'
  | 'screen_health';

export type ShareScopeCategory = 'albuns' | 'resumo' | 'telas';

export interface ShareScopeDefinition {
  id: ShareScopeId;
  label: string;
  shortLabel: string;
  description: string;
  category: ShareScopeCategory;
  minPlan: SubscriptionPlanId;
  requiresAlbumSelection?: boolean;
}

export interface SubscriptionPlanConfig {
  id: SubscriptionPlanId;
  name: string;
  tagline: string;
  priceLabel: string;
  maxAlbums: number | null; // null = ilimitado
  maxActiveTokens: number | null; // null = ilimitado
  allowedScopes: ShareScopeId[];
  allowNoExpiration: boolean;
  features: string[];
}

export interface AlbumPhoto {
  id: string;
  albumId: string;
  imageUrl: string;
  caption: string;
  takenAt: string; // YYYY-MM-DD
  createdBy: string;
}

export interface PhotoAlbum {
  id: string;
  title: string;
  description: string;
  coverUrl?: string;
  createdAt: string;
  photos: AlbumPhoto[];
}

export type TokenRecipientRole = 'avo' | 'baba' | 'familiar' | 'pediatra' | 'outro';

export type ShareTokenStatus = 'active' | 'paused' | 'revoked';

export interface ShareToken {
  id: string;
  code: string;
  label: string;
  recipientRole: TokenRecipientRole;
  scopes: ShareScopeId[];
  allowedAlbumIds: string[];
  status: ShareTokenStatus;
  expiresAt: string | null; // ISO string or null for perpetual
  createdAt: string;
  accessCount: number;
  lastAccessedAt: string | null;
  createdByUserId: string;
}

export interface GuestAccessSession {
  tokenId: string;
  tokenCode: string;
  tokenLabel: string;
  recipientRole: TokenRecipientRole;
  ownerName: string;
  babyName: string;
  grantedScopes: ShareScopeId[];
  grantedAlbumIds: string[];
  expiresAt: string | null;
  enteredAt: string;
}

