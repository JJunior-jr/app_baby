import {
  AlbumPhoto,
  GuestAccessSession,
  PhotoAlbum,
  ShareScopeDefinition,
  ShareScopeId,
  ShareToken,
  ShareTokenStatus,
  SubscriptionPlanConfig,
  SubscriptionPlanId,
  TokenRecipientRole,
} from '../types';
import albumSmileMorningImg from '../assets/images/album_smile_morning_1796672300044.jpg';
import albumNapCozyImg from '../assets/images/album_nap_cozy_1796672300415.jpg';
import albumTummyPlayImg from '../assets/images/album_tummy_play_1796672300568.jpg';
import albumParkStrollImg from '../assets/images/album_park_stroll_1796672301117.jpg';

const STORAGE_PLAN_KEY = 'babyjohn_subscription_plan_v1';
const STORAGE_ALBUMS_KEY = 'babyjohn_photo_albums_v1';
const STORAGE_TOKENS_KEY = 'babyjohn_share_tokens_v1';
const STORAGE_GUEST_SESSION_KEY = 'babyjohn_guest_session_v1';

const PLAN_RANK: Record<SubscriptionPlanId, number> = {
  gratuito: 0,
  memorias: 1,
  familia: 2,
};

export const SUBSCRIPTION_PLANS: Record<SubscriptionPlanId, SubscriptionPlanConfig> = {
  gratuito: {
    id: 'gratuito',
    name: 'Essencial',
    tagline: 'Uso pessoal no aparelho',
    priceLabel: 'Gratuito',
    maxAlbums: 2,
    maxActiveTokens: 0,
    allowedScopes: [],
    allowNoExpiration: false,
    features: [
      'Registro diário completo para mãe e pai no mesmo aparelho',
      'Até 2 álbuns de fotos locais privados',
      'Sem compartilhamento externo por token',
    ],
  },
  memorias: {
    id: 'memorias',
    name: 'Memórias & Álbuns',
    tagline: 'Compartilhe álbuns selecionados por token',
    priceLabel: 'R$ 14,90/mês',
    maxAlbums: 8,
    maxActiveTokens: 4,
    allowedScopes: ['album_specific', 'albums_all'],
    allowNoExpiration: false,
    features: [
      'Até 8 álbuns de fotos organizados por fase',
      'Até 4 tokens de acesso ativos para familiares',
      'Compartilhe um álbum específico ou todos os álbuns',
      'Validade configurável (24h, 7 dias ou 30 dias)',
    ],
  },
  familia: {
    id: 'familia',
    name: 'Família Conectada',
    tagline: 'Álbuns, Resumo do Dia e Telas por permissão',
    priceLabel: 'R$ 29,90/mês',
    maxAlbums: null,
    maxActiveTokens: null,
    allowedScopes: [
      'album_specific',
      'albums_all',
      'daily_summary',
      'screen_diary',
      'screen_routines',
      'screen_insights',
      'screen_health',
    ],
    allowNoExpiration: true,
    features: [
      'Álbuns e tokens ilimitados com revogação instantânea',
      'Compartilhe o Resumo do Dia ao vivo com avós e babás',
      'Libere telas específicas: Diário, Rotinas, Insights e Saúde',
      'Tokens com acesso permanente ou expiração programada',
    ],
  },
};

export const SHARE_SCOPES: ShareScopeDefinition[] = [
  {
    id: 'album_specific',
    label: 'Álbuns específicos',
    shortLabel: 'Álbum específico',
    description: 'O convidado vê apenas os álbuns de fotos que você marcar.',
    category: 'albuns',
    minPlan: 'memorias',
    requiresAlbumSelection: true,
  },
  {
    id: 'albums_all',
    label: 'Todos os álbuns de fotos',
    shortLabel: 'Todos álbuns',
    description: 'Libera acesso a todos os álbuns atuais e futuros.',
    category: 'albuns',
    minPlan: 'memorias',
  },
  {
    id: 'daily_summary',
    label: 'Resumo do Dia',
    shortLabel: 'Resumo do Dia',
    description: 'Totais de sono, mamadas, fraldas e destaques de hoje.',
    category: 'resumo',
    minPlan: 'familia',
  },
  {
    id: 'screen_diary',
    label: 'Tela Diário (Timeline)',
    shortLabel: 'Diário',
    description: 'Linha do tempo detalhada por dia em modo somente leitura.',
    category: 'telas',
    minPlan: 'familia',
  },
  {
    id: 'screen_routines',
    label: 'Tela Rotinas & Horários',
    shortLabel: 'Rotinas',
    description: 'Agenda prevista de sonecas, mamadas e cuidados para cuidadores.',
    category: 'telas',
    minPlan: 'familia',
  },
  {
    id: 'screen_insights',
    label: 'Tela Insights & Padrões',
    shortLabel: 'Insights',
    description: 'Gráficos semanais e médias de sono e alimentação.',
    category: 'telas',
    minPlan: 'familia',
  },
  {
    id: 'screen_health',
    label: 'Tela Saúde & Pediatria',
    shortLabel: 'Saúde',
    description: 'Peso, altura, vacinas e próximas consultas médicas.',
    category: 'telas',
    minPlan: 'familia',
  },
];

export interface TokenPreset {
  id: string;
  label: string;
  recipientRole: TokenRecipientRole;
  description: string;
  scopes: ShareScopeId[];
}

export const TOKEN_PRESETS: TokenPreset[] = [
  {
    id: 'preset_avos',
    label: 'Avós & Família',
    recipientRole: 'avo',
    description: 'Álbuns selecionados + Resumo do Dia',
    scopes: ['album_specific', 'daily_summary'],
  },
  {
    id: 'preset_baba',
    label: 'Babá / Cuidador',
    recipientRole: 'baba',
    description: 'Resumo do Dia + Diário + Rotinas (sem fotos)',
    scopes: ['daily_summary', 'screen_diary', 'screen_routines'],
  },
  {
    id: 'preset_album_unico',
    label: 'Apenas Álbum de Fotos',
    recipientRole: 'familiar',
    description: 'Somente os álbuns escolhidos, sem dados da rotina',
    scopes: ['album_specific'],
  },
  {
    id: 'preset_pediatra',
    label: 'Pediatra',
    recipientRole: 'pediatra',
    description: 'Resumo do Dia + Saúde + Insights',
    scopes: ['daily_summary', 'screen_health', 'screen_insights'],
  },
];

const INITIAL_ALBUMS: PhotoAlbum[] = [
  {
    id: 'alb-sorrisos',
    title: 'Primeiros Sorrisos (4 Meses)',
    description: 'Manhãs no berço e descobertas no tapete de atividades.',
    coverUrl: albumSmileMorningImg,
    createdAt: '2026-08-15T10:00:00.000Z',
    photos: [
      {
        id: 'ph-1',
        albumId: 'alb-sorrisos',
        imageUrl: albumSmileMorningImg,
        caption: 'Sorriso largo logo depois da soneca da manhã',
        takenAt: '2026-08-18',
        createdBy: 'Mamãe',
      },
      {
        id: 'ph-2',
        albumId: 'alb-sorrisos',
        imageUrl: albumTummyPlayImg,
        caption: 'Sustentando a cabecinha no tummy time com a mamãe',
        takenAt: '2026-08-19',
        createdBy: 'Papai',
      },
    ],
  },
  {
    id: 'alb-passeios',
    title: 'Sonecas & Passeios',
    description: 'Momentos calmos no quarto e passeios no parque ao entardecer.',
    coverUrl: albumNapCozyImg,
    createdAt: '2026-08-17T16:30:00.000Z',
    photos: [
      {
        id: 'ph-3',
        albumId: 'alb-passeios',
        imageUrl: albumNapCozyImg,
        caption: 'Soneca profunda com a mantinha de tricô',
        takenAt: '2026-08-19',
        createdBy: 'Papai',
      },
      {
        id: 'ph-4',
        albumId: 'alb-passeios',
        imageUrl: albumParkStrollImg,
        caption: 'Pezinhos aquecidos no passeio de fim de tarde',
        takenAt: '2026-08-20',
        createdBy: 'Mamãe',
      },
    ],
  },
];

const INITIAL_TOKENS: ShareToken[] = [
  {
    id: 'tok-vovo',
    code: 'VOVO-2026',
    label: 'Vovó Maria',
    recipientRole: 'avo',
    scopes: ['album_specific', 'daily_summary'],
    allowedAlbumIds: ['alb-sorrisos'],
    status: 'active',
    expiresAt: null,
    createdAt: '2026-08-18T14:00:00.000Z',
    accessCount: 4,
    lastAccessedAt: '2026-08-20T09:15:00.000Z',
    createdByUserId: 'usr-default',
  },
  {
    id: 'tok-baba',
    code: 'BABA-CARE',
    label: 'Babá Carla',
    recipientRole: 'baba',
    scopes: ['daily_summary', 'screen_diary', 'screen_routines'],
    allowedAlbumIds: [],
    status: 'active',
    expiresAt: null,
    createdAt: '2026-08-19T08:00:00.000Z',
    accessCount: 9,
    lastAccessedAt: '2026-08-20T11:30:00.000Z',
    createdByUserId: 'usr-default',
  },
];

export function generateShareCode(prefix = 'JOHN'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const cleanPrefix = prefix
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4) || 'BABY';
  return `${cleanPrefix}-${suffix}`;
}

export const sharingService = {
  getCurrentPlanId(): SubscriptionPlanId {
    try {
      const saved = localStorage.getItem(STORAGE_PLAN_KEY) as SubscriptionPlanId | null;
      if (saved && SUBSCRIPTION_PLANS[saved]) {
        return saved;
      }
    } catch {}
    return 'familia';
  },

  setCurrentPlanId(planId: SubscriptionPlanId): SubscriptionPlanConfig {
    try {
      localStorage.setItem(STORAGE_PLAN_KEY, planId);
    } catch {}
    return SUBSCRIPTION_PLANS[planId];
  },

  getPlanConfig(planId?: SubscriptionPlanId): SubscriptionPlanConfig {
    return SUBSCRIPTION_PLANS[planId || this.getCurrentPlanId()];
  },

  isScopeUnlocked(planId: SubscriptionPlanId, scopeId: ShareScopeId): boolean {
    const plan = SUBSCRIPTION_PLANS[planId];
    return plan.allowedScopes.includes(scopeId);
  },

  comparePlanRank(a: SubscriptionPlanId, b: SubscriptionPlanId): number {
    return PLAN_RANK[a] - PLAN_RANK[b];
  },

  getAlbums(): PhotoAlbum[] {
    try {
      const raw = localStorage.getItem(STORAGE_ALBUMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      localStorage.setItem(STORAGE_ALBUMS_KEY, JSON.stringify(INITIAL_ALBUMS));
    } catch {}
    return INITIAL_ALBUMS;
  },

  saveAlbums(albums: PhotoAlbum[]): void {
    try {
      localStorage.setItem(STORAGE_ALBUMS_KEY, JSON.stringify(albums));
    } catch {}
  },

  createAlbum(title: string, description: string): { album?: PhotoAlbum; error?: string } {
    const plan = this.getPlanConfig();
    const current = this.getAlbums();
    if (plan.maxAlbums !== null && current.length >= plan.maxAlbums) {
      return {
        error: `Seu pacote ${plan.name} permite até ${plan.maxAlbums} álbuns. Faça upgrade para criar mais.`,
      };
    }

    const newAlbum: PhotoAlbum = {
      id: `alb-${Date.now()}`,
      title: title.trim() || 'Novo Álbum',
      description: description.trim() || 'Momentos especiais do bebê',
      createdAt: new Date().toISOString(),
      photos: [],
    };
    const updated = [newAlbum, ...current];
    this.saveAlbums(updated);
    return { album: newAlbum };
  },

  deleteAlbum(albumId: string): PhotoAlbum[] {
    const updated = this.getAlbums().filter((a) => a.id !== albumId);
    this.saveAlbums(updated);
    // Clean album references inside tokens
    const tokens = this.getTokens().map((t) => ({
      ...t,
      allowedAlbumIds: t.allowedAlbumIds.filter((id) => id !== albumId),
    }));
    this.saveTokens(tokens);
    return updated;
  },

  addPhotoToAlbum(
    albumId: string,
    photo: Omit<AlbumPhoto, 'id' | 'albumId'>
  ): PhotoAlbum[] {
    const current = this.getAlbums();
    const newPhoto: AlbumPhoto = {
      ...photo,
      id: `ph-${Date.now()}`,
      albumId,
    };
    const updated = current.map((alb) => {
      if (alb.id !== albumId) return alb;
      const photos = [newPhoto, ...alb.photos];
      return {
        ...alb,
        coverUrl: alb.coverUrl || newPhoto.imageUrl,
        photos,
      };
    });
    this.saveAlbums(updated);
    return updated;
  },

  deletePhoto(albumId: string, photoId: string): PhotoAlbum[] {
    const updated = this.getAlbums().map((alb) => {
      if (alb.id !== albumId) return alb;
      const photos = alb.photos.filter((p) => p.id !== photoId);
      return {
        ...alb,
        coverUrl: photos[0]?.imageUrl,
        photos,
      };
    });
    this.saveAlbums(updated);
    return updated;
  },

  getTokens(): ShareToken[] {
    try {
      const raw = localStorage.getItem(STORAGE_TOKENS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
      localStorage.setItem(STORAGE_TOKENS_KEY, JSON.stringify(INITIAL_TOKENS));
    } catch {}
    return INITIAL_TOKENS;
  },

  saveTokens(tokens: ShareToken[]): void {
    try {
      localStorage.setItem(STORAGE_TOKENS_KEY, JSON.stringify(tokens));
    } catch {}
  },

  createToken(params: {
    label: string;
    recipientRole: TokenRecipientRole;
    scopes: ShareScopeId[];
    allowedAlbumIds: string[];
    expirationDays: number | null;
    createdByUserId: string;
    babyName?: string;
  }): { token?: ShareToken; error?: string } {
    const plan = this.getPlanConfig();

    if (plan.allowedScopes.length === 0) {
      return {
        error: `O pacote ${plan.name} não inclui compartilhamento por token. Ative Memórias ou Família.`,
      };
    }

    const activeCount = this.getTokens().filter((t) => t.status === 'active').length;
    if (plan.maxActiveTokens !== null && activeCount >= plan.maxActiveTokens) {
      return {
        error: `Limite de ${plan.maxActiveTokens} tokens ativos atingido no pacote ${plan.name}.`,
      };
    }

    const allowedScopes = params.scopes.filter((s) => plan.allowedScopes.includes(s));
    if (allowedScopes.length === 0) {
      return {
        error: 'Selecione ao menos um recurso liberado pelo seu pacote atual.',
      };
    }

    if (
      allowedScopes.includes('album_specific') &&
      !allowedScopes.includes('albums_all') &&
      params.allowedAlbumIds.length === 0
    ) {
      return {
        error: 'Escolha pelo menos 1 álbum específico para compartilhar.',
      };
    }

    const effectiveExpirationDays =
      params.expirationDays === null && !plan.allowNoExpiration
        ? 30
        : params.expirationDays;

    const expiresAt =
      effectiveExpirationDays !== null
        ? new Date(Date.now() + effectiveExpirationDays * 24 * 60 * 60 * 1000).toISOString()
        : null;

    const newToken: ShareToken = {
      id: `tok-${Date.now()}`,
      code: generateShareCode(params.label || params.babyName || 'JOHN'),
      label: params.label.trim() || 'Convidado',
      recipientRole: params.recipientRole,
      scopes: allowedScopes,
      allowedAlbumIds: allowedScopes.includes('album_specific') ? params.allowedAlbumIds : [],
      status: 'active',
      expiresAt,
      createdAt: new Date().toISOString(),
      accessCount: 0,
      lastAccessedAt: null,
      createdByUserId: params.createdByUserId,
    };

    const updated = [newToken, ...this.getTokens()];
    this.saveTokens(updated);
    return { token: newToken };
  },

  updateTokenStatus(tokenId: string, status: ShareTokenStatus): ShareToken[] {
    const updated = this.getTokens().map((t) =>
      t.id === tokenId ? { ...t, status } : t
    );
    this.saveTokens(updated);
    return updated;
  },

  deleteToken(tokenId: string): ShareToken[] {
    const updated = this.getTokens().filter((t) => t.id !== tokenId);
    this.saveTokens(updated);
    return updated;
  },

  validateAndRedeemToken(
    rawCode: string,
    ownerContext?: { ownerName?: string; babyName?: string }
  ): { valid: boolean; error?: string; session?: GuestAccessSession } {
    const normalized = rawCode.trim().toUpperCase().replace(/[\s_]+/g, '-');
    if (!normalized) {
      return { valid: false, error: 'Digite um token de acesso válido.' };
    }

    const plan = this.getPlanConfig();
    if (plan.allowedScopes.length === 0) {
      return {
        valid: false,
        error: 'O titular está no pacote Essencial (Gratuito), que não possui compartilhamento ativo.',
      };
    }

    const tokens = this.getTokens();
    const found = tokens.find((t) => t.code.toUpperCase() === normalized);

    if (!found) {
      return {
        valid: false,
        error: 'Token não encontrado. Confira o código com a mãe ou o pai.',
      };
    }

    if (found.status === 'paused') {
      return {
        valid: false,
        error: 'Este token foi temporariamente pausado pelo responsável.',
      };
    }

    if (found.status === 'revoked') {
      return {
        valid: false,
        error: 'Este token foi revogado e não tem mais permissão de acesso.',
      };
    }

    if (found.expiresAt && new Date(found.expiresAt).getTime() < Date.now()) {
      return {
        valid: false,
        error: 'Este token expirou. Solicite um novo código ao responsável.',
      };
    }

    // Intersect token scopes with current plan's allowed scopes (package gating enforced!)
    const grantedScopes = found.scopes.filter((s) => plan.allowedScopes.includes(s));
    if (grantedScopes.length === 0) {
      return {
        valid: false,
        error: 'Os recursos deste token exigem um pacote superior do titular.',
      };
    }

    // Increment access telemetry
    const nowIso = new Date().toISOString();
    const updatedTokens = tokens.map((t) =>
      t.id === found.id
        ? { ...t, accessCount: t.accessCount + 1, lastAccessedAt: nowIso }
        : t
    );
    this.saveTokens(updatedTokens);

    const session: GuestAccessSession = {
      tokenId: found.id,
      tokenCode: found.code,
      tokenLabel: found.label,
      recipientRole: found.recipientRole,
      ownerName: ownerContext?.ownerName || 'Papai & Mamãe',
      babyName: ownerContext?.babyName || 'bebê',
      grantedScopes,
      grantedAlbumIds: found.allowedAlbumIds,
      expiresAt: found.expiresAt,
      enteredAt: nowIso,
    };

    try {
      localStorage.setItem(STORAGE_GUEST_SESSION_KEY, JSON.stringify(session));
    } catch {}

    return { valid: true, session };
  },

  getGuestSession(): GuestAccessSession | null {
    try {
      const raw = localStorage.getItem(STORAGE_GUEST_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as GuestAccessSession;
      // Re-validate against live token state so revoking immediately cuts access
      const liveToken = this.getTokens().find((t) => t.id === parsed.tokenId);
      if (!liveToken || liveToken.status !== 'active') {
        this.exitGuestSession();
        return null;
      }
      if (liveToken.expiresAt && new Date(liveToken.expiresAt).getTime() < Date.now()) {
        this.exitGuestSession();
        return null;
      }
      const plan = this.getPlanConfig();
      const grantedScopes = liveToken.scopes.filter((s) => plan.allowedScopes.includes(s));
      if (grantedScopes.length === 0) {
        this.exitGuestSession();
        return null;
      }
      return {
        ...parsed,
        grantedScopes,
        grantedAlbumIds: liveToken.allowedAlbumIds,
      };
    } catch {
      return null;
    }
  },

  exitGuestSession(): void {
    try {
      localStorage.removeItem(STORAGE_GUEST_SESSION_KEY);
    } catch {}
  },

  getPermittedAlbumsForGuest(session: GuestAccessSession, allAlbums: PhotoAlbum[]): PhotoAlbum[] {
    if (session.grantedScopes.includes('albums_all')) {
      return allAlbums;
    }
    if (session.grantedScopes.includes('album_specific')) {
      return allAlbums.filter((a) => session.grantedAlbumIds.includes(a.id));
    }
    return [];
  },
};
