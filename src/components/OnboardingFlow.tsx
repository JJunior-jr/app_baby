import React, { useEffect, useRef, useState } from 'react';
import {
  Baby,
  Calendar,
  Check,
  ChevronLeft,
  Droplets,
  Hand,
  Heart,
  LogOut,
  Milk,
  Moon,
  Shield,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { AVATAR_CATALOG, AvatarDisplay, DEFAULT_AVATAR_ID } from '../services/avatars';
import { getAvatarVideo } from '../config/kidAvatars';
import { VideoInterlude } from './VideoInterlude';
import {
  BabyGender,
  FocusAreaId,
  OnboardingState,
  ParentRelationship,
  onboardingService,
} from '../services/onboarding';
import { pwaInstallService } from '../services/pwaInstall';
import { UserProfile } from '../types';

export type FirstVictoryActionType = 'sono' | 'amamentacao' | 'fralda' | 'rotina';

interface OnboardingFlowProps {
  isOpen: boolean;
  currentUser: UserProfile | null;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onTriggerFirstAction: (type: FirstVictoryActionType) => Promise<void>;
  onFinish: (preferredFocus: FocusAreaId[]) => void;
  onSkip: () => void;
}

const RELATIONSHIP_OPTIONS: Array<{
  id: ParentRelationship;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'mae', label: 'Mãe', Icon: Heart },
  { id: 'pai', label: 'Pai', Icon: User },
  { id: 'avo', label: 'Avó/Avô', Icon: Users },
  { id: 'tio', label: 'Tio(a)', Icon: Users },
  { id: 'cuidador', label: 'Cuidador(a)', Icon: Shield },
];

const FOCUS_OPTIONS: Array<{
  id: FocusAreaId;
  title: string;
  description: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'sono',
    title: 'Sono',
    description: 'Cochilos, noites, padrões',
    Icon: Moon,
  },
  {
    id: 'amamentacao',
    title: 'Amamentação',
    description: 'Horários, tempo, quantidade',
    Icon: Milk,
  },
  {
    id: 'fralda',
    title: 'Fraldas',
    description: 'Trocas, cores e intervalos',
    Icon: Droplets,
  },
  {
    id: 'rotina',
    title: 'Rotina',
    description: 'Organizar o dia a dia',
    Icon: Calendar,
  },
];

const FIRST_VICTORY_COPY: Record<
  FirstVictoryActionType,
  { title: string; subtitle: string; cta: string; badge: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  sono: {
    title: 'Registrar primeira soneca ou sono',
    subtitle: 'Cria seu primeiro registro no diário e ativa o medidor de descanso.',
    cta: 'Registrar soneca de teste agora',
    badge: 'Primeira soneca registrada!',
    Icon: Moon,
  },
  amamentacao: {
    title: 'Registrar primeira mamada (150ml)',
    subtitle: 'Preenche o medidor de alimentação das últimas 24h em 1 toque.',
    cta: 'Registrar mamada agora',
    badge: 'Primeira mamada registrada!',
    Icon: Milk,
  },
  fralda: {
    title: 'Registrar primeira troca de fralda',
    subtitle: 'Inicia o contador de intervalo desde a última troca.',
    cta: 'Marcar troca de fralda (Xixi)',
    badge: 'Primeira troca registrada!',
    Icon: Droplets,
  },
  rotina: {
    title: 'Registrar primeira refeição da rotina',
    subtitle: 'Adiciona um registro real na timeline do dia.',
    cta: 'Registrar refeição inicial',
    badge: 'Primeiro marco da rotina criado!',
    Icon: Calendar,
  },
};

function getInitialBabyNameInput(savedName: string, user?: UserProfile | null): string {
  if (savedName.trim()) return savedName;
  const raw = user?.babyName?.trim() || '';
  if (!raw || raw.toLowerCase() === 'bebê' || raw.toLowerCase() === 'bebe') return '';
  if (user?.id === 'usr_849201' && raw === 'John') return '';
  return raw;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  isOpen,
  currentUser,
  onUpdateProfile,
  onTriggerFirstAction,
  onFinish,
  onSkip,
}) => {
  // Vídeo do mascote em tela cheia (ver src/config/kidAvatars.ts → videos).
  const [interlude, setInterlude] = useState<{ src: string; poster?: string; label: string; onDone: () => void } | null>(null);
  // Avatar cujo vídeo de escolha já tocou (não repete ao voltar e avançar de novo).
  const playedChoiceVideoFor = useRef<string | null>(null);
  const [state, setState] = useState<OnboardingState>(() => {
    const saved = onboardingService.getState();
    return {
      ...saved,
      userName: saved.userName || currentUser?.name || '',
      babyName: getInitialBabyNameInput(saved.babyName, currentUser),
      babyBirthDate: saved.babyBirthDate || currentUser?.babyBirthDate || '',
      avatarId: saved.avatarId || currentUser?.avatarId || DEFAULT_AVATAR_ID,
      avatarUrl: saved.avatarUrl || currentUser?.avatarUrl,
      relationship: saved.relationship || currentUser?.relationship || 'mae',
      babyGender: saved.babyGender || currentUser?.babyGender || 'masculino',
    };
  });

  const [selectedVictoryType, setSelectedVictoryType] = useState<FirstVictoryActionType>('sono');
  const [isExecutingVictory, setIsExecutingVictory] = useState(false);
  const [canInstallPwa, setCanInstallPwa] = useState(() => pwaInstallService.canInstall());

  useEffect(() => {
    const unsub = pwaInstallService.subscribe(() => {
      setCanInstallPwa(pwaInstallService.canInstall());
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const saved = onboardingService.getState();
    setState((prev) => ({
      ...saved,
      userName: saved.userName || prev.userName || currentUser?.name || '',
      babyName: saved.babyName || prev.babyName || getInitialBabyNameInput('', currentUser),
      babyBirthDate: saved.babyBirthDate || prev.babyBirthDate || currentUser?.babyBirthDate || '',
      avatarId: saved.avatarId || prev.avatarId || currentUser?.avatarId || DEFAULT_AVATAR_ID,
    }));
  }, [isOpen, currentUser]);

  useEffect(() => {
    const primary = state.focusAreas[0];
    if (primary && primary !== selectedVictoryType) {
      setSelectedVictoryType(primary);
    }
  }, [state.focusAreas]);

  if (!isOpen) return null;

  const totalSteps = 4;
  const step = Math.min(totalSteps - 1, Math.max(0, state.currentStep));

  const patchOnboarding = (patch: Partial<OnboardingState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      onboardingService.updateState(patch);
      return next;
    });
  };

  const syncProfileToApp = () => {
    const cleanName = state.userName.trim() || currentUser?.name || 'Papai';
    const cleanBaby = state.babyName.trim() || 'bebê';
    onUpdateProfile({
      name: cleanName,
      babyName: cleanBaby,
      babyBirthDate: state.babyBirthDate || currentUser?.babyBirthDate || '2026-04-10',
      avatarId: state.avatarId,
      avatarUrl: state.avatarUrl,
      relationship: state.relationship,
      babyGender: state.babyGender,
    });
  };

  const goToStep = (nextStep: number) => {
    syncProfileToApp();
    onboardingService.setStep(nextStep);
    setState((prev) => ({ ...prev, currentStep: nextStep }));
  };

  const handleToggleFocus = (id: FocusAreaId) => {
    const exists = state.focusAreas.includes(id);
    const next = exists
      ? state.focusAreas.length > 1
        ? state.focusAreas.filter((f) => f !== id)
        : state.focusAreas
      : [...state.focusAreas, id];
    patchOnboarding({ focusAreas: next });
  };

  const handleSkipAll = () => {
    syncProfileToApp();
    onboardingService.skipOnboarding(step);
    onSkip();
  };

  const handleExecuteVictory = async () => {
    if (isExecutingVictory) return;
    setIsExecutingVictory(true);
    try {
      syncProfileToApp();
      await onTriggerFirstAction(selectedVictoryType);
      const label = FIRST_VICTORY_COPY[selectedVictoryType].badge;
      onboardingService.markFirstVictory(label);
      setState((prev) => ({
        ...prev,
        firstVictoryDone: true,
        firstVictoryLabel: label,
      }));
    } finally {
      setIsExecutingVictory(false);
    }
  };

  const completeAndEnter = () => {
    syncProfileToApp();
    onboardingService.completeOnboarding();
    onFinish(state.focusAreas);
  };

  const handleCompleteAndEnter = () => {
    const video = getAvatarVideo(state.avatarId, 'onboardingEnd');
    if (!video) return completeAndEnter();
    syncProfileToApp();
    setInterlude({
      ...video,
      label: 'Vídeo de boas-vindas',
      onDone: () => {
        setInterlude(null);
        completeAndEnter();
      },
    });
  };

  /** Avança da etapa do avatar; se o mascote escolhido tiver vídeo, toca antes. */
  const handleContinue = () => {
    const video = step === 0 ? getAvatarVideo(state.avatarId, 'afterChoice') : null;
    if (!video || playedChoiceVideoFor.current === state.avatarId) return goToStep(step + 1);
    playedChoiceVideoFor.current = state.avatarId;
    setInterlude({
      ...video,
      label: 'Vídeo do mascote escolhido',
      onDone: () => {
        setInterlude(null);
        goToStep(1);
      },
    });
  };

  const babyDisplayName = state.babyName.trim() || 'bebê';
  const genderArticle =
    babyDisplayName === 'bebê'
      ? state.babyGender === 'feminino'
        ? 'da'
        : 'do'
      : state.babyGender === 'feminino'
        ? 'da'
        : state.babyGender === 'masculino'
          ? 'do'
          : 'de';

  const victoryCopy = FIRST_VICTORY_COPY[selectedVictoryType];
  const VictoryIcon = victoryCopy.Icon;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center items-stretch overflow-hidden font-sans"
      style={{
        backgroundColor: 'var(--color-dominant)',
        color: 'var(--color-text-primary)',
      }}
    >
      <div className="w-full max-w-[430px] sm:max-w-md md:max-w-lg lg:max-w-xl h-full flex flex-col justify-between border-x border-[var(--color-border)] bg-[var(--color-dominant)]">
        {/* Top Navigation Bar */}
        <header className="px-4 pt-3 pb-2 flex items-center justify-between gap-3 shrink-0">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => goToStep(step - 1)}
              aria-label="Voltar etapa"
              className="min-w-[44px] min-h-[44px] -ml-2 rounded-xl flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-secondary)] transition cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          ) : (
            <div className="w-11 h-11 shrink-0" aria-hidden="true" />
          )}

          {/* Segmented Progress Indicators */}
          <div
            className="flex items-center gap-1.5"
            role="progressbar"
            aria-valuenow={step + 1}
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-label={`Etapa ${step + 1} de ${totalSteps}`}
          >
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx === step
                    ? 'w-7 bg-[var(--color-accent)]'
                    : idx < step
                    ? 'w-2.5 bg-[var(--color-accent)]/55'
                    : 'w-2.5 bg-[var(--color-border)]'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleSkipAll}
            className="min-h-[44px] px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-secondary)] transition whitespace-nowrap shrink-0 cursor-pointer"
            title="Pular configuração inicial por agora"
          >
            <span>Pular por agora</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </header>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-5 no-scrollbar">
          {/* ETAPA 1: Boas-vindas, Nome, Parentesco e Avatar */}
          {step === 0 && (
            <div className="space-y-5 animate-in fade-in-50 duration-200">
              <div className="space-y-2.5 pt-1">
                <div className="w-11 h-11 rounded-2xl bg-[var(--color-accent-subtle)] border border-[var(--color-accent-subtle-border)] flex items-center justify-center text-[var(--color-accent-fg)]">
                  <Hand className="w-6 h-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance text-[var(--color-text-primary)]">
                  Olá! Bem-vindo(a) ao App John
                </h1>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  Vamos juntos preparar o ambiente para você e sua família.
                </p>
              </div>

              {/* Nome */}
              <div className="space-y-1.5">
                <label
                  htmlFor="onboarding-user-name"
                  className="text-xs font-semibold text-[var(--color-text-secondary)] block"
                >
                  Seu nome (opcional)
                </label>
                <input
                  id="onboarding-user-name"
                  type="text"
                  value={state.userName}
                  onChange={(e) => patchOnboarding({ userName: e.target.value })}
                  placeholder="Ex: Ana ou Papai"
                  className="w-full min-h-[48px] bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl px-4 py-3 text-sm font-medium text-[var(--color-card-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              {/* Escolha do Avatar (Catálogo preparado para imagens de BD) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--color-text-primary)]">
                    Escolha seu avatar
                  </span>
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    {AVATAR_CATALOG.find((a) => a.id === state.avatarId)?.label || AVATAR_CATALOG[0].label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {AVATAR_CATALOG.map((avatar) => {
                    const isSelected = state.avatarId === avatar.id;
                    return (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() =>
                          patchOnboarding({ avatarId: avatar.id, avatarUrl: avatar.imageUrl })
                        }
                        aria-pressed={isSelected}
                        aria-label={`Selecionar avatar ${avatar.label}`}
                        className={`min-h-[64px] p-2 rounded-2xl border flex flex-col items-center justify-center gap-1 transition active:scale-95 cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--color-secondary)] border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]'
                            : 'bg-[var(--color-secondary)] border-[var(--color-border)] hover:border-[var(--color-border-hover)]'
                        }`}
                      >
                        <AvatarDisplay
                          avatarId={avatar.id}
                          avatarUrl={avatar.imageUrl}
                          alt={avatar.label}
                          sizeClassName="w-12 h-12"
                        />
                        <span className="text-caption font-semibold text-[var(--color-card-text)] truncate max-w-full">
                          {avatar.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Parentesco */}
              <div className="space-y-2">
                <span className="text-sm font-bold text-[var(--color-text-primary)] block">
                  Seu parentesco
                </span>
                <div className="space-y-2">
                  {RELATIONSHIP_OPTIONS.map(({ id, label, Icon }) => {
                    const isSelected = state.relationship === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => patchOnboarding({ relationship: id })}
                        className={`w-full min-h-[50px] px-4 py-3 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--color-accent-subtle)] border-[var(--color-accent)] text-[var(--color-text-primary)]'
                            : 'bg-[var(--color-secondary)] border-[var(--color-border)] text-[var(--color-card-text)] hover:border-[var(--color-border-hover)]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon
                            className={`w-4 h-4 ${
                              isSelected ? 'text-[var(--color-accent-fg)]' : 'opacity-80'
                            }`}
                          />
                          <span className="text-sm font-semibold">{label}</span>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                            isSelected
                              ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-[var(--color-accent-text)]'
                              : 'border-[var(--color-border)]'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ETAPA 2: Sobre o bebê */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in-50 duration-200">
              <div className="space-y-2.5 pt-1">
                <div className="w-11 h-11 rounded-2xl bg-[var(--color-accent-subtle)] border border-[var(--color-accent-subtle-border)] flex items-center justify-center text-[var(--color-accent-fg)]">
                  <Baby className="w-6 h-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance text-[var(--color-text-primary)]">
                  Agora, sobre o bebê!
                </h1>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  Preencha os dados básicos para ajustarmos sugestões e horários. Você pode editar depois.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="onboarding-baby-name"
                    className="text-xs font-semibold text-[var(--color-text-secondary)] block"
                  >
                    Nome do bebê
                  </label>
                  <input
                    id="onboarding-baby-name"
                    type="text"
                    value={state.babyName}
                    onChange={(e) => patchOnboarding({ babyName: e.target.value })}
                    placeholder="Ex: Maria, Lucas..."
                    className="w-full min-h-[48px] bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl px-4 py-3 text-sm font-medium text-[var(--color-card-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="onboarding-baby-birth"
                    className="text-xs font-semibold text-[var(--color-text-secondary)] block"
                  >
                    Data de nascimento
                  </label>
                  <input
                    id="onboarding-baby-birth"
                    type="date"
                    value={state.babyBirthDate}
                    onChange={(e) => patchOnboarding({ babyBirthDate: e.target.value })}
                    className="w-full min-h-[48px] bg-[var(--color-secondary)] border border-[var(--color-border)] rounded-2xl px-4 py-3 text-sm font-medium text-[var(--color-card-text)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-sm font-bold text-[var(--color-text-primary)] block">
                  Gênero
                </span>
                <div className="space-y-2">
                  {(
                    [
                      { id: 'feminino', label: 'Feminino' },
                      { id: 'masculino', label: 'Masculino' },
                      { id: 'nao_informado', label: 'Prefiro não informar' },
                    ] as Array<{ id: BabyGender; label: string }>
                  ).map((item) => {
                    const isSelected = state.babyGender === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => patchOnboarding({ babyGender: item.id })}
                        className={`w-full min-h-[50px] px-4 py-3 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--color-accent-subtle)] border-[var(--color-accent)] text-[var(--color-text-primary)]'
                            : 'bg-[var(--color-secondary)] border-[var(--color-border)] text-[var(--color-card-text)] hover:border-[var(--color-border-hover)]'
                        }`}
                      >
                        <span className="text-sm font-semibold">{item.label}</span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                            isSelected
                              ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-[var(--color-accent-text)]'
                              : 'border-[var(--color-border)]'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ETAPA 3: O que mais importa agora? */}
          {step === 2 && (
            <div className="space-y-5 animate-in fade-in-50 duration-200">
              <div className="space-y-2.5 pt-1">
                <div className="w-11 h-11 rounded-2xl bg-[var(--color-accent-subtle)] border border-[var(--color-accent-subtle-border)] flex items-center justify-center text-[var(--color-accent-fg)]">
                  <Heart className="w-6 h-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance text-[var(--color-text-primary)]">
                  O que mais importa pra você agora?
                </h1>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  Vou deixar o painel inicial pronto para acompanhar a fase {genderArticle}{' '}
                  <strong className="text-[var(--color-text-primary)]">{babyDisplayName}</strong>.
                </p>
              </div>

              <div className="space-y-2.5">
                {FOCUS_OPTIONS.map(({ id, title, description, Icon }) => {
                  const isSelected = state.focusAreas.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleToggleFocus(id)}
                      className={`w-full min-h-[64px] px-4 py-3.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--color-accent-subtle)] border-[var(--color-accent)] text-[var(--color-text-primary)]'
                          : 'bg-[var(--color-secondary)] border-[var(--color-border)] text-[var(--color-card-text)] hover:border-[var(--color-border-hover)]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            isSelected ? 'text-[var(--color-accent-fg)]' : 'opacity-75'
                          }`}
                        />
                        <div className="min-w-0">
                          <span className="text-sm font-bold block">{title}</span>
                          <span className="text-xs text-[var(--color-text-secondary)] block mt-0.5">
                            {description}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                          isSelected
                            ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-[var(--color-accent-text)]'
                            : 'border-[var(--color-border)]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-[var(--color-text-secondary)]">
                Você pode escolher mais de uma opção e alternar quando quiser.
              </p>
            </div>
          )}

          {/* ETAPA 4: Primeira Vitória Real (Time-to-Value) */}
          {step === 3 && (
            <div className="space-y-5 animate-in fade-in-50 duration-200">
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-3">
                  <AvatarDisplay
                    avatarId={state.avatarId}
                    avatarUrl={state.avatarUrl}
                    alt={state.userName || 'Seu avatar'}
                    sizeClassName="w-12 h-12"
                    className="border-2 border-[var(--color-accent)]"
                  />
                  <div>
                    <h1 className="text-2xl font-extrabold tracking-tight leading-tight text-balance text-[var(--color-text-primary)]">
                      Dê o primeiro passo agora
                    </h1>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                      Faça seu primeiro registro real em 1 toque — ou entre direto no painel.
                    </p>
                  </div>
                </div>
              </div>

              {/* Seletor rápido de qual ação experimentar */}
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-border)]">
                {(
                  [
                    { id: 'sono', label: 'Sono' },
                    { id: 'amamentacao', label: 'Mamada' },
                    { id: 'fralda', label: 'Fralda' },
                    { id: 'rotina', label: 'Refeição' },
                  ] as Array<{ id: FirstVictoryActionType; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedVictoryType(tab.id)}
                    className={`min-h-[38px] rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                      selectedVictoryType === tab.id
                        ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-xs'
                        : 'text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Cartão da Primeira Vitória */}
              <div className="p-5 rounded-3xl bg-[var(--color-secondary)] border border-[var(--color-border)] space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--color-accent-subtle)] border border-[var(--color-accent-subtle-border)] flex items-center justify-center text-[var(--color-accent-fg)] shrink-0">
                    <VictoryIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-[var(--color-card-text)]">
                      {victoryCopy.title}
                    </h2>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                      {victoryCopy.subtitle}
                    </p>
                  </div>
                </div>

                {state.firstVictoryDone ? (
                  <div className="p-3.5 rounded-2xl bg-[var(--color-success-subtle)] border border-[var(--color-success)]/40 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[var(--color-success)] text-[var(--color-on-success)] flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[var(--color-text-primary)] block">
                        {state.firstVictoryLabel || victoryCopy.badge}
                      </span>
                      <span className="text-xs text-[var(--color-text-secondary)] block">
                        Marco inicial desbloqueado · já aparece no Diário e no Medidor.
                      </span>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isExecutingVictory}
                    onClick={handleExecuteVictory}
                    className="w-full min-h-[48px] px-4 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.98] cursor-pointer disabled:opacity-60"
                    style={{
                      backgroundColor: 'var(--color-accent)',
                      color: 'var(--color-accent-text)',
                    }}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isExecutingVictory ? 'Registrando...' : victoryCopy.cta}</span>
                  </button>
                )}
              </div>

              {/* Convite condicional de instalação PWA (só aparece após ação real + beforeinstallprompt) */}
              {state.firstVictoryDone && canInstallPwa && (
                <div className="p-4 rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-border)] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[var(--color-card-text)] block">
                      Instalar como aplicativo
                    </span>
                    <span className="text-xs text-[var(--color-text-secondary)] block">
                      Acesso rápido na tela inicial e suporte offline.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void pwaInstallService.promptInstall()}
                    className="min-h-[40px] px-3.5 rounded-xl text-xs font-bold border border-[var(--color-accent)] text-[var(--color-accent-fg)] hover:bg-[var(--color-accent-subtle)] transition whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Instalar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <footer className="px-5 pt-2 pb-5 border-t border-[var(--color-border)] bg-[var(--color-dominant)] shrink-0 space-y-2">
          {step < 3 ? (
            <button
              type="button"
              onClick={handleContinue}
              className="w-full min-h-[48px] py-3.5 px-4 rounded-2xl text-sm font-bold shadow-md transition active:scale-[0.99] cursor-pointer"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-text)',
              }}
            >
              Continuar
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCompleteAndEnter}
                className="w-full min-h-[48px] py-3.5 px-4 rounded-2xl text-sm font-bold shadow-md transition active:scale-[0.99] cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                }}
              >
                {state.firstVictoryDone ? 'Abrir meu painel' : 'Finalizar e Começar!'}
              </button>
              {!state.firstVictoryDone && (
                <button
                  type="button"
                  onClick={handleCompleteAndEnter}
                  className="w-full min-h-[40px] py-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition cursor-pointer"
                >
                  Pular teste e ir direto para o painel
                </button>
              )}
            </>
          )}
        </footer>
      </div>
      {interlude && (
        <VideoInterlude src={interlude.src} poster={interlude.poster} label={interlude.label} onDone={interlude.onDone} />
      )}
    </div>
  );
};
