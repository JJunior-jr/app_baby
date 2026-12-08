import { BabyGender, OnboardingState, onboardingService } from '../services/onboarding';
import { UserProfile } from '../types';

export interface ResolvedBabyProfile {
  name: string;
  inlineName: string;
  isFallback: boolean;
  gender: BabyGender;
  articleDe: 'do' | 'da' | 'de';
  withArticleDe: string;
  withSubjectArticle: string;
  withObjectArticle: string;
}

/**
 * Resolve o nome do bebê priorizando o que o usuário preencheu no onboarding.
 * Caso o usuário não tenha informado um nome, retorna o fallback "bebê".
 */
export function resolveBabyProfile(
  user?: UserProfile | null,
  onboarding?: Partial<OnboardingState> | null
): ResolvedBabyProfile {
  const ob = onboarding ?? onboardingService.getState();
  const onboardingName = ob?.babyName?.trim() || '';
  const profileNameRaw = user?.babyName?.trim() || '';

  const isLegacyDefaultJohn =
    user?.id === 'usr_849201' &&
    profileNameRaw === 'John' &&
    !onboardingName;

  const effectiveRaw =
    onboardingName || (!isLegacyDefaultJohn ? profileNameRaw : '');

  const isFallback =
    !effectiveRaw ||
    effectiveRaw.toLowerCase() === 'bebê' ||
    effectiveRaw.toLowerCase() === 'bebe';

  const gender: BabyGender =
    ob?.babyGender || user?.babyGender || 'nao_informado';

  if (isFallback) {
    const articleDe = gender === 'feminino' ? 'da' : 'do';
    const subjectCap = gender === 'feminino' ? 'A bebê' : 'O bebê';
    const subjectLower = gender === 'feminino' ? 'a bebê' : 'o bebê';
    return {
      name: 'Bebê',
      inlineName: 'bebê',
      isFallback: true,
      gender,
      articleDe,
      withArticleDe: `${articleDe} bebê`,
      withSubjectArticle: subjectCap,
      withObjectArticle: subjectLower,
    };
  }

  const articleDe: 'do' | 'da' | 'de' =
    gender === 'feminino' ? 'da' : gender === 'masculino' ? 'do' : 'de';

  return {
    name: effectiveRaw,
    inlineName: effectiveRaw,
    isFallback: false,
    gender,
    articleDe,
    withArticleDe: `${articleDe} ${effectiveRaw}`,
    withSubjectArticle: effectiveRaw,
    withObjectArticle: effectiveRaw,
  };
}
