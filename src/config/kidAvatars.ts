/**
 * Avatares "kid" que o usuário escolhe no onboarding e no perfil.
 *
 * Para trocar uma imagem: substitua o arquivo em public/avatars/kids/ mantendo o nome.
 * Para adicionar ou remover: inclua ou tire uma linha aqui (e o arquivo da pasta).
 * O `id` fica salvo no perfil do usuário: não mude o id de um avatar existente.
 *
 * As imagens são geradas a partir dos originais com
 * `python3 tools/avatars/preparar_avatares.py <pasta-dos-originais>` (ver tools/avatars/kids.json).
 */
export interface KidAvatarConfig {
  id: string;
  label: string;
  /** Nome do arquivo dentro de public/avatars/kids/. */
  file: string;
}

export const KID_AVATARS: KidAvatarConfig[] = [
  { id: 'kid_coelho', label: 'Coelho', file: 'coelho.webp' },
  { id: 'kid_ovelha', label: 'Ovelha', file: 'ovelha.webp' },
  { id: 'kid_coruja', label: 'Coruja', file: 'coruja.webp' },
  { id: 'kid_porquinho', label: 'Porquinho', file: 'porquinho.webp' },
  { id: 'kid_girafa', label: 'Girafa', file: 'girafa.webp' },
  { id: 'kid_cavalo', label: 'Cavalo', file: 'cavalo.webp' },
  { id: 'kid_passaro', label: 'Passarinho', file: 'passaro.webp' },
];

/** Pasta pública dos avatares (respeita o base do Vite). */
export const KID_AVATARS_BASE = `${import.meta.env.BASE_URL}avatars/kids/`;
