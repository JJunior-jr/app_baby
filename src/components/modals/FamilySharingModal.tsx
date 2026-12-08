import React, { useState, useEffect } from 'react';
import {
  X,
  Images,
  KeyRound,
  Crown,
  Copy,
  Check,
  Lock,
  Play,
  Pause,
  Trash2,
  Eye,
  Plus,
  Link2,
  AlertCircle,
} from 'lucide-react';
import {
  AlbumPhoto,
  PhotoAlbum,
  ShareScopeId,
  ShareToken,
  ShareTokenStatus,
  SubscriptionPlanId,
  TokenRecipientRole,
} from '../../types';
import {
  SHARE_SCOPES,
  SUBSCRIPTION_PLANS,
  TOKEN_PRESETS,
  sharingService,
} from '../../services/sharingService';
import { AlbumsView } from '../AlbumsView';
import { ConfirmFromRequest, ConfirmRequest } from './ConfirmDialog';

type HubTab = 'albuns' | 'tokens' | 'pacotes';

interface FamilySharingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: HubTab;
  preselectedAlbumId?: string | null;
  currentPlanId: SubscriptionPlanId;
  albums: PhotoAlbum[];
  shareTokens: ShareToken[];
  babyName?: string;
  authorName?: string;
  onChangePlan: (planId: SubscriptionPlanId) => void;
  onCreateAlbum: (title: string, description: string) => { album?: PhotoAlbum; error?: string };
  onDeleteAlbum: (albumId: string) => void;
  onAddPhoto: (albumId: string, photo: Omit<AlbumPhoto, 'id' | 'albumId'>) => void;
  onDeletePhoto: (albumId: string, photoId: string) => void;
  onCreateToken: (params: {
    label: string;
    recipientRole: TokenRecipientRole;
    scopes: ShareScopeId[];
    allowedAlbumIds: string[];
    expirationDays: number | null;
  }) => { token?: ShareToken; error?: string };
  onUpdateTokenStatus: (tokenId: string, status: ShareTokenStatus) => void;
  onDeleteToken: (tokenId: string) => void;
  onPreviewAsGuest: (tokenCode: string) => void;
  onOpenGuestEntry: () => void;
}

export const FamilySharingModal: React.FC<FamilySharingModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'albuns',
  preselectedAlbumId = null,
  currentPlanId,
  albums,
  shareTokens,
  babyName = 'John',
  authorName = 'Papai & Mamãe',
  onChangePlan,
  onCreateAlbum,
  onDeleteAlbum,
  onAddPhoto,
  onDeletePhoto,
  onCreateToken,
  onUpdateTokenStatus,
  onDeleteToken,
  onPreviewAsGuest,
  onOpenGuestEntry,
}) => {
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);
  const [activeTab, setActiveTab] = useState<HubTab>(initialTab);
  const [isCreatingToken, setIsCreatingToken] = useState(false);

  // Token Form State
  const [recipientLabel, setRecipientLabel] = useState('');
  const [recipientRole, setRecipientRole] = useState<TokenRecipientRole>('avo');
  const [selectedScopes, setSelectedScopes] = useState<ShareScopeId[]>(['album_specific', 'daily_summary']);
  const [selectedAlbumIds, setSelectedAlbumIds] = useState<string[]>(albums[0] ? [albums[0].id] : []);
  const [expirationDays, setExpirationDays] = useState<number | null>(7);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      if (preselectedAlbumId) {
        setActiveTab('tokens');
        setIsCreatingToken(true);
        setSelectedScopes((prev) => (prev.includes('album_specific') ? prev : ['album_specific', ...prev]));
        setSelectedAlbumIds([preselectedAlbumId]);
      }
    }
  }, [isOpen, initialTab, preselectedAlbumId]);

  if (!isOpen) return null;

  const currentPlan = SUBSCRIPTION_PLANS[currentPlanId];

  const handleShareSpecificAlbum = (albumId: string) => {
    setActiveTab('tokens');
    setIsCreatingToken(true);
    setSelectedScopes(['album_specific']);
    setSelectedAlbumIds([albumId]);
    setTokenError(null);
  };

  const applyPreset = (presetId: string) => {
    const preset = TOKEN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setRecipientRole(preset.recipientRole);
    if (!recipientLabel.trim()) {
      setRecipientLabel(preset.label);
    }
    const unlockedOnly = preset.scopes.filter((s) => sharingService.isScopeUnlocked(currentPlanId, s));
    setSelectedScopes(unlockedOnly);
    if (unlockedOnly.includes('album_specific') && selectedAlbumIds.length === 0 && albums[0]) {
      setSelectedAlbumIds([albums[0].id]);
    }
    setTokenError(null);
  };

  const toggleScope = (scopeId: ShareScopeId) => {
    if (!sharingService.isScopeUnlocked(currentPlanId, scopeId)) return;
    setSelectedScopes((prev) => {
      const exists = prev.includes(scopeId);
      let next = exists ? prev.filter((s) => s !== scopeId) : [...prev, scopeId];
      // Mutual convenience between album_specific and albums_all
      if (!exists && scopeId === 'albums_all') {
        next = next.filter((s) => s !== 'album_specific');
      } else if (!exists && scopeId === 'album_specific') {
        next = next.filter((s) => s !== 'albums_all');
      }
      return next;
    });
    setTokenError(null);
  };

  const toggleAlbumSelection = (albumId: string) => {
    setSelectedAlbumIds((prev) =>
      prev.includes(albumId) ? prev.filter((id) => id !== albumId) : [...prev, albumId]
    );
  };

  const handleCreateTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onCreateToken({
      label: recipientLabel || 'Convidado',
      recipientRole,
      scopes: selectedScopes,
      allowedAlbumIds: selectedAlbumIds,
      expirationDays,
    });

    if (res.error) {
      setTokenError(res.error);
      return;
    }

    setTokenError(null);
    setRecipientLabel('');
    setIsCreatingToken(false);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const getRoleLabel = (role: TokenRecipientRole) => {
    const map: Record<TokenRecipientRole, string> = {
      avo: 'Avós',
      baba: 'Babá / Cuidador',
      familiar: 'Familiar',
      pediatra: 'Pediatra',
      outro: 'Convidado',
    };
    return map[role];
  };

  return (
    <>
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Família, Álbuns e Compartilhamento"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dominant)]/80 backdrop-blur-xs p-2 sm:p-4"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div
        className="relative z-10 w-full max-w-[460px] landscape:max-w-2xl h-[90dvh] max-h-[820px] rounded-3xl flex flex-col overflow-hidden shadow-2xl border"
        style={{
          backgroundColor: 'var(--color-dominant)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Header */}
        <header className="px-4 pt-4 pb-3 border-b border-[var(--color-border)] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[var(--color-text-primary)] tracking-tight truncate">
              Família &amp; Compartilhamento
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] truncate">
              Pacote {currentPlan.name} · {currentPlan.priceLabel}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenGuestEntry}
              className="min-h-[40px] px-3 rounded-xl bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-card-text)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span>Digitar token</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="w-10 h-10 rounded-full bg-[var(--color-secondary)] hover:bg-[var(--color-secondary-elevated)] flex items-center justify-center text-[var(--color-card-text)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Segmented Tab Switcher */}
        <div className="px-4 pt-3 pb-2 shrink-0">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('albuns')}
              className={`min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                activeTab === 'albuns'
                  ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-sm'
                  : 'text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)]'
              }`}
            >
              <Images className="w-4 h-4" />
              <span>Álbuns</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tokens')}
              className={`min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                activeTab === 'tokens'
                  ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-sm'
                  : 'text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)]'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>Tokens ({shareTokens.filter((t) => t.status === 'active').length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pacotes')}
              className={`min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                activeTab === 'pacotes'
                  ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-sm'
                  : 'text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)]'
              }`}
            >
              <Crown className="w-4 h-4" />
              <span>Pacotes</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {activeTab === 'albuns' && (
            <AlbumsView
              albums={albums}
              babyName={babyName}
              authorName={authorName}
              maxAlbums={currentPlan.maxAlbums}
              onCreateAlbum={onCreateAlbum}
              onDeleteAlbum={onDeleteAlbum}
              onAddPhoto={onAddPhoto}
              onDeletePhoto={onDeletePhoto}
              onShareSpecificAlbum={handleShareSpecificAlbum}
              onRequireUpgrade={() => setActiveTab('pacotes')}
            />
          )}

          {activeTab === 'tokens' && (
            <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6 space-y-4 no-scrollbar">
              {/* Plan gate notice when on Gratuito */}
              {currentPlan.allowedScopes.length === 0 ? (
                <div className="bg-[var(--color-secondary)] border border-[var(--color-warning)]/40 rounded-2xl p-5 space-y-3 text-center text-[var(--color-card-text)]">
                  <Lock className="w-8 h-8 text-[var(--color-warning)] mx-auto" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[var(--color-card-text)]">
                      Compartilhamento por token indisponível no pacote {currentPlan.name}
                    </h3>
                    <p className="text-xs text-[var(--color-card-text)]/80 leading-relaxed">
                      Contrate o pacote <strong>Memórias &amp; Álbuns</strong> para compartilhar fotos ou{' '}
                      <strong>Família Conectada</strong> para liberar também Resumo do Dia, Diário e Rotinas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('pacotes')}
                    className="min-h-[44px] px-5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-accent-text)] text-xs font-bold cursor-pointer"
                  >
                    Ver pacotes disponíveis
                  </button>
                </div>
              ) : (
                <>
                  {/* Create Token Header Action */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div>
                      <h3 className="text-base font-bold text-[var(--color-text-primary)]">Tokens de Acesso</h3>
                      <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                        {shareTokens.filter((t) => t.status === 'active').length} ativos
                        {currentPlan.maxActiveTokens !== null
                          ? ` · Limite: ${currentPlan.maxActiveTokens}`
                          : ' · Ilimitados'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatingToken((v) => !v);
                        setTokenError(null);
                      }}
                      className="min-h-[44px] px-3.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-accent-text)] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isCreatingToken ? 'Fechar formulário' : 'Gerar token'}</span>
                    </button>
                  </div>

                  {/* Create Token Form */}
                  {isCreatingToken && (
                    <form
                      onSubmit={handleCreateTokenSubmit}
                      className="bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl p-4 space-y-4 text-[var(--color-card-text)]"
                    >
                      {/* Presets */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-[var(--color-card-text)]/80 block">
                          Modelo rápido de permissão
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {TOKEN_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => applyPreset(preset.id)}
                              className="p-2.5 rounded-xl bg-[var(--color-dominant)] hover:opacity-90 border border-[var(--color-border)] text-left cursor-pointer transition"
                            >
                              <p className="text-xs font-bold text-[var(--color-text-primary)] truncate">{preset.label}</p>
                              <p className="text-[11px] text-[var(--color-text-secondary)] line-clamp-1 mt-0.5">
                                {preset.description}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Recipient Name & Role */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-[var(--color-card-text)]/80 block">
                            Para quem é este token?
                          </label>
                          <input
                            type="text"
                            required
                            value={recipientLabel}
                            onChange={(e) => setRecipientLabel(e.target.value)}
                            placeholder="Ex: Vovó Ana, Tia Júlia..."
                            className="w-full bg-[var(--color-dominant)] border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-accent)]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-[var(--color-card-text)]/80 block">
                            Vínculo
                          </label>
                          <select
                            value={recipientRole}
                            onChange={(e) => setRecipientRole(e.target.value as TokenRecipientRole)}
                            className="w-full bg-[var(--color-dominant)] border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)]"
                          >
                            <option value="avo">Avós</option>
                            <option value="baba">Babá / Cuidador</option>
                            <option value="familiar">Familiar</option>
                            <option value="pediatra">Pediatra</option>
                            <option value="outro">Outro</option>
                          </select>
                        </div>
                      </div>

                      {/* Granular Scopes Matrix */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[var(--color-card-text)]/80">
                            O que este token poderá acessar?
                          </span>
                          <span className="text-[11px] text-[var(--color-card-text)]/70">
                            Conforme pacote {currentPlan.name}
                          </span>
                        </div>

                        <div className="space-y-2">
                          {SHARE_SCOPES.map((scope) => {
                            const unlocked = sharingService.isScopeUnlocked(currentPlanId, scope.id);
                            const checked = selectedScopes.includes(scope.id) && unlocked;
                            return (
                              <button
                                key={scope.id}
                                type="button"
                                onClick={() => {
                                  if (!unlocked) {
                                    setActiveTab('pacotes');
                                    return;
                                  }
                                  toggleScope(scope.id);
                                }}
                                className={`w-full p-3 rounded-xl border text-left flex items-start justify-between gap-3 transition cursor-pointer ${
                                  !unlocked
                                    ? 'bg-[var(--color-dominant)]/60 border-[var(--color-border)] opacity-75'
                                    : checked
                                      ? 'bg-[var(--color-accent)]/15 border-[var(--color-accent)]'
                                      : 'bg-[var(--color-dominant)] border-[var(--color-border)] hover:border-[var(--color-accent)]/60'
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[var(--color-text-primary)] flex items-center gap-1.5">
                                    <span>{scope.label}</span>
                                    {!unlocked && (
                                      <span className="text-[11px] font-medium text-[var(--color-warning)]">
                                        · Pacote {SUBSCRIPTION_PLANS[scope.minPlan].name}
                                      </span>
                                    )}
                                  </p>
                                  <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5 leading-snug">
                                    {scope.description}
                                  </p>
                                </div>

                                <div className="shrink-0 mt-0.5">
                                  {!unlocked ? (
                                    <Lock className="w-4 h-4 text-[var(--color-warning)]" />
                                  ) : (
                                    <div
                                      className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                                        checked
                                          ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-[var(--color-accent-text)]'
                                          : 'border-[var(--color-border)] bg-[var(--color-secondary)]'
                                      }`}
                                    >
                                      {checked && <Check className="w-3.5 h-3.5" />}
                                    </div>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Specific Albums Selection */}
                      {selectedScopes.includes('album_specific') && (
                        <div className="space-y-2 p-3 rounded-xl bg-[var(--color-dominant)] border border-[var(--color-border)]">
                          <span className="text-xs font-semibold text-[var(--color-text-primary)] block">
                            Selecione os álbuns permitidos:
                          </span>
                          {albums.length === 0 ? (
                            <p className="text-xs text-[var(--color-text-secondary)]">Crie um álbum primeiro na aba Álbuns.</p>
                          ) : (
                            <div className="space-y-1.5">
                              {albums.map((alb) => {
                                const isChosen = selectedAlbumIds.includes(alb.id);
                                return (
                                  <button
                                    key={alb.id}
                                    type="button"
                                    onClick={() => toggleAlbumSelection(alb.id)}
                                    className={`w-full px-3 py-2 rounded-lg border text-left flex items-center justify-between cursor-pointer text-xs ${
                                      isChosen
                                        ? 'bg-[var(--color-accent)]/15 border-[var(--color-accent)] text-[var(--color-text-primary)] font-semibold'
                                        : 'bg-[var(--color-secondary)] border-[var(--color-border)] text-[var(--color-card-text)]/80'
                                    }`}
                                  >
                                    <span className="truncate">
                                      {alb.title} ({alb.photos.length} fotos)
                                    </span>
                                    {isChosen && <Check className="w-4 h-4 text-[var(--color-accent)] shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Expiration */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-[var(--color-card-text)]/80 block">Validade do token</span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[
                            { label: '24 horas', value: 1 },
                            { label: '7 dias', value: 7 },
                            { label: '30 dias', value: 30 },
                            { label: 'Sem prazo', value: null },
                          ].map((opt) => {
                            const lockedNoExp = opt.value === null && !currentPlan.allowNoExpiration;
                            const active = expirationDays === opt.value && !lockedNoExp;
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                disabled={lockedNoExp}
                                onClick={() => setExpirationDays(opt.value)}
                                className={`min-h-[38px] rounded-xl text-[11px] font-semibold border transition cursor-pointer whitespace-nowrap ${
                                  lockedNoExp
                                    ? 'bg-[var(--color-dominant)]/60 border-[var(--color-border)] text-[var(--color-text-secondary)]/50 cursor-not-allowed'
                                    : active
                                      ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-[var(--color-accent-text)]'
                                      : 'bg-[var(--color-dominant)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-accent)]'
                                }`}
                              >
                                {lockedNoExp ? 'Família' : opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {tokenError && (
                        <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[var(--color-danger)]/50 border border-[var(--color-danger)]/40 text-xs text-[var(--color-danger)]">
                          <AlertCircle className="w-4 h-4 text-[var(--color-danger)] shrink-0 mt-0.5" />
                          <span>{tokenError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full min-h-[46px] rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-accent-text)] text-xs font-bold cursor-pointer"
                      >
                        Criar Token de Compartilhamento
                      </button>
                    </form>
                  )}

                  {/* Tokens List */}
                  <div className="space-y-3">
                    {shareTokens.map((tok) => {
                      const shareLink = `${window.location.origin}/?token=${tok.code}`;
                      const scopeNames = tok.scopes
                        .map((s) => SHARE_SCOPES.find((def) => def.id === s)?.shortLabel || s)
                        .join(' · ');

                      const albumNames =
                        tok.scopes.includes('album_specific') && tok.allowedAlbumIds.length > 0
                          ? albums
                              .filter((a) => tok.allowedAlbumIds.includes(a.id))
                              .map((a) => a.title)
                              .join(', ')
                          : null;

                      return (
                        <div
                          key={tok.id}
                          className={`bg-[var(--color-secondary)] border rounded-2xl p-4 space-y-3 text-[var(--color-card-text)] ${
                            tok.status === 'active'
                              ? 'border-[var(--color-border)]'
                              : 'border-[var(--color-border)] opacity-75'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-[var(--color-card-text)] truncate">
                                  {tok.label}
                                </span>
                                <span
                                  className={`text-xs font-semibold ${
                                    tok.status === 'active' ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'
                                  }`}
                                >
                                  {tok.status === 'active' ? 'Ativo' : 'Pausado'}
                                </span>
                              </div>
                              <p className="text-xs text-[var(--color-card-text)]/70 mt-0.5 tabular-nums">
                                {getRoleLabel(tok.recipientRole)} · {tok.accessCount}{' '}
                                {tok.accessCount === 1 ? 'acesso' : 'acessos'}
                                {tok.expiresAt
                                  ? ` · Expira em ${tok.expiresAt.slice(0, 10)}`
                                  : ' · Sem expiração'}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleCopy(tok.id, tok.code)}
                              className="px-3 py-1.5 rounded-xl bg-[var(--color-dominant)] border border-[var(--color-border)] hover:border-[var(--color-accent)] text-xs font-mono font-bold text-[var(--color-accent)] flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                              <span>{tok.code}</span>
                              {copiedId === tok.id ? (
                                <Check className="w-3.5 h-3.5 text-[var(--color-success)]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="text-xs text-[var(--color-card-text)]/85 space-y-1">
                            <p>
                              <span className="text-[var(--color-card-text)]/65">Permissões: </span>
                              {scopeNames}
                            </p>
                            {albumNames && (
                              <p>
                                <span className="text-[var(--color-card-text)]/65">Álbuns: </span>
                                {albumNames}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-[var(--color-border)]">
                            {tok.status === 'active' && (
                              <button
                                type="button"
                                onClick={() => onPreviewAsGuest(tok.code)}
                                className="flex-1 min-h-[40px] px-3 rounded-xl bg-[var(--color-accent)]/15 hover:bg-[var(--color-accent)]/25 border border-[var(--color-accent)]/40 text-[var(--color-card-text)] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Testar visão</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleCopy(`${tok.id}-link`, shareLink)}
                              className="min-h-[40px] px-3 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 border border-[var(--color-border)] text-[var(--color-card-text)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              {copiedId === `${tok.id}-link` ? (
                                <Check className="w-3.5 h-3.5 text-[var(--color-success)]" />
                              ) : (
                                <Link2 className="w-3.5 h-3.5" />
                              )}
                              <span>Link</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateTokenStatus(
                                  tok.id,
                                  tok.status === 'active' ? 'paused' : 'active'
                                )
                              }
                              aria-label={tok.status === 'active' ? 'Pausar token' : 'Reativar token'}
                              className="min-h-[40px] px-2.5 rounded-xl bg-[var(--color-secondary-elevated)] hover:opacity-90 border border-[var(--color-border)] text-[var(--color-card-text)] cursor-pointer"
                            >
                              {tok.status === 'active' ? (
                                <Pause className="w-3.5 h-3.5" />
                              ) : (
                                <Play className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setConfirmRequest({
                                  title: 'Revogar convite?',
                                  message: `Quem usa o convite "${tok.label}" perde o acesso imediatamente. Esta ação não pode ser desfeita.`,
                                  confirmLabel: 'Revogar',
                                  onConfirm: () => onDeleteToken(tok.id),
                                })
                              }
                              aria-label="Revogar token"
                              className="min-h-[40px] px-2.5 rounded-xl bg-[var(--color-secondary-elevated)] hover:bg-[var(--color-danger)]/60 border border-[var(--color-border)] hover:border-[var(--color-danger)]/40 text-[var(--color-card-text)]/70 hover:text-[var(--color-danger)] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'pacotes' && (
            <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6 space-y-3 no-scrollbar">
              <div className="pt-1 space-y-1">
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">Pacotes &amp; Permissões de Partilha</h3>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                  O pacote contratado define quais álbuns, resumos e telas podem ser compartilhados via token. Alterne abaixo para simular cada plano.
                </p>
              </div>

              {(['gratuito', 'memorias', 'familia'] as SubscriptionPlanId[]).map((pid) => {
                const plan = SUBSCRIPTION_PLANS[pid];
                const isSelected = currentPlanId === pid;
                return (
                  <div
                    key={pid}
                    className={`rounded-2xl p-4 border space-y-3 transition ${
                      isSelected
                        ? 'bg-[var(--color-secondary-elevated)] border-[var(--color-accent)] text-[var(--color-card-text)]'
                        : 'bg-[var(--color-secondary)] border-[var(--color-border)] text-[var(--color-card-text)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-[var(--color-card-text)]">{plan.name}</h4>
                          {isSelected && (
                            <span className="text-xs font-bold text-[var(--color-accent)]">· Plano atual</span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--color-card-text)]/80 mt-0.5">{plan.tagline}</p>
                      </div>
                      <span className="text-sm font-extrabold text-[var(--color-card-text)] tabular-nums shrink-0">
                        {plan.priceLabel}
                      </span>
                    </div>

                    <ul className="space-y-1.5 text-xs text-[var(--color-card-text)]/90">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[var(--color-success)] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      disabled={isSelected}
                      onClick={() => onChangePlan(pid)}
                      className={`w-full min-h-[44px] rounded-xl text-xs font-bold transition cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--color-dominant)]/40 text-[var(--color-card-text)]/60 cursor-default'
                          : 'bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[var(--color-accent-text)]'
                      }`}
                    >
                      {isSelected ? 'Pacote ativo' : `Simular pacote ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
      <ConfirmFromRequest request={confirmRequest} onClose={() => setConfirmRequest(null)} />
    </>
  );
};
