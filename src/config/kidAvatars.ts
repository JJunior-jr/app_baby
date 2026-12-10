/**
 * Avatares "kid" que o usuário escolhe no onboarding e no perfil.
 *
 * Para trocar uma imagem: substitua o arquivo em public/avatars/kids/ mantendo o nome.
 * Para adicionar ou remover: inclua ou tire uma linha aqui (e o arquivo da pasta).
 * O `id` fica salvo no perfil do usuário: não mude o id de um avatar existente.
 *
 * Vídeos (opcionais) ficam em public/videos/kids/. Cada avatar pode ter:
 * - `afterChoice`: toca quando o usuário escolhe este avatar e avança no onboarding;
 * - `onboardingEnd`: toca quando ele conclui o onboarding.
 * Para colocar o vídeo de outro mascote, copie o .mp4 (e um .jpg de capa, opcional)
 * para a pasta e preencha `videos` na linha dele.
 *
 * As imagens são geradas a partir dos originais com
 * `python3 tools/avatars/preparar_avatares.py <pasta-dos-originais>` (ver tools/avatars/kids.json).
 */
export interface KidAvatarConfig {
  id: string;
  label: string;
  /** Nome do arquivo dentro de public/avatars/kids/. */
  file: string;
  /** Vídeos opcionais, nomes de arquivo dentro de public/videos/kids/. */
  videos?: Partial<Record<AvatarVideoMoment, AvatarVideoFile>>;
}

export type AvatarVideoMoment = 'afterChoice' | 'onboardingEnd';

export interface AvatarVideoFile {
  /** Arquivo .mp4 (H.264 + AAC). */
  src: string;
  /** Imagem mostrada enquanto o vídeo carrega (opcional). */
  poster?: string;
}

export const KID_AVATARS: KidAvatarConfig[] = [
  { id: 'kid_coelho', label: 'Coelho', file: 'coelho.webp' },
  { id: 'kid_ovelha', label: 'Ovelha', file: 'ovelha.webp' },
  {
    id: 'kid_coruja',
    label: 'Coruja',
    file: 'coruja.webp',
    videos: {
      afterChoice: { src: 'coruja-escolha.mp4', poster: 'coruja-escolha.jpg' },
      onboardingEnd: { src: 'coruja-final.mp4', poster: 'coruja-final.jpg' },
    },
  },
  { id: 'kid_porquinho', label: 'Porquinho', file: 'porquinho.webp' },
  { id: 'kid_girafa', label: 'Girafa', file: 'girafa.webp' },
  { id: 'kid_cavalo', label: 'Cavalo', file: 'cavalo.webp' },
  { id: 'kid_passaro', label: 'Passarinho', file: 'passaro.webp' },
];

/** Pasta pública dos avatares (respeita o base do Vite). */
export const KID_AVATARS_BASE = `${import.meta.env.BASE_URL}avatars/kids/`;

/** Pasta pública dos vídeos dos avatares. */
export const KID_VIDEOS_BASE = `${import.meta.env.BASE_URL}videos/kids/`;

/** URLs do vídeo de um avatar para um momento, ou null se ele não tiver. */
export function getAvatarVideo(
  avatarId: string | undefined,
  moment: AvatarVideoMoment
): { src: string; poster?: string } | null {
  const file = KID_AVATARS.find((a) => a.id === avatarId)?.videos?.[moment];
  if (!file) return null;
  return {
    src: `${KID_VIDEOS_BASE}${file.src}`,
    poster: file.poster ? `${KID_VIDEOS_BASE}${file.poster}` : undefined,
  };
}
