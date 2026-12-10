// Sistema de Gerenciamento de Cores e Paletas 60/30/10
export interface PaletteColorItem {
  name: string;
  hex: string;
  role?: '60% Dominante' | '30% Estrutura' | '10% Destaque' | 'Acento Secundário' | 'Realce';
}

export interface PaletteTheme {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  tag?: string;
  isDark: boolean;
  /** Família da paleta: o modo claro e o escuro de uma mesma paleta compartilham o familyId. */
  familyId?: string;
  /** Nome da família, quando difere do nome da variante (ex.: "Minimal"). */
  familyName?: string;
  /** Modo desta variante dentro da família. */
  mode?: 'light' | 'dark';
  // 60% - Cor Dominante (Canvas & Fundo)
  dominant: string;
  // 30% - Cor Secundária (Estrutura, Cards, Navegação)
  secondary: string;
  secondaryElevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  cardText?: string;
  // 10% - Cor de Destaque (Accent, CTAs, Botões de Ação)
  accent: string;
  accentHover: string;
  accentText: string;
  /** Contorno do botão principal quando o CTA tem pouco contraste com o fundo. Padrão: a própria cor de destaque. */
  accentBorder?: string;
  // Amostras completas do grupo de cores
  colors: PaletteColorItem[];
}

export const THEME_STORAGE_KEY = 'baby_john_palette_theme_id';
export const CUSTOM_THEME_STORAGE_KEY = 'baby_john_custom_palette_data';
export const PALETTE_OVERRIDES_STORAGE_KEY = 'baby_john_palette_overrides';
export const FONT_STORAGE_KEY = 'baby_john_font_family_id';
export const COLOR_MODE_STORAGE_KEY = 'baby_john_color_mode';
export const COLOR_SCHEME_CACHE_KEY = 'baby_john_color_scheme_cache';

/** Preferência de modo: segue o celular, ou fixa em claro ou escuro. */
export type ColorModePreference = 'auto' | 'light' | 'dark';
export const COLOR_MODE_OPTIONS: { id: ColorModePreference; label: string; description: string }[] = [
  { id: 'auto', label: 'Automático', description: 'Segue o modo claro ou escuro do celular' },
  { id: 'light', label: 'Claro', description: 'Sempre a versão clara da paleta' },
  { id: 'dark', label: 'Escuro', description: 'Sempre a versão escura da paleta' },
];
/** Família padrão para quem abre o app pela primeira vez (a "Recomendada" do catálogo). */
export const DEFAULT_FAMILY_ID = 'creme-petroleo';
export const RADIUS_STORAGE_KEY = 'baby_john_border_radius_id';
export const GLOW_STORAGE_KEY = 'baby_john_glow_intensity_id';

export interface FontOption {
  id: string;
  name: string;
  family: string;
  category: string;
  description: string;
  sample: string;
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'plus-jakarta',
    name: 'Plus Jakarta Sans',
    family: "'Plus Jakarta Sans', sans-serif",
    category: 'Geométrica & Moderna',
    description: 'Padrão do app. Excelente legibilidade técnica e estética contemporânea.',
    sample: '05h 15m · Soneca tranquila',
  },
  {
    id: 'fredoka',
    name: 'Fredoka',
    family: "'Fredoka', 'Plus Jakarta Sans', sans-serif",
    category: 'Infantil & Acolhedora',
    description: 'Traços amigáveis e macios, ideal para títulos e rotinas de bebês.',
    sample: '05h 15m · Rotina do Bebê',
  },
  {
    id: 'quicksand',
    name: 'Quicksand',
    family: "'Quicksand', sans-serif",
    category: 'Arredondada & Afetiva',
    description: 'Terminações arredondadas e amigáveis, perfeita para bebês e maternidade.',
    sample: '05h 15m · Soneca tranquila',
  },
  {
    id: 'poppins',
    name: 'Poppins',
    family: "'Poppins', sans-serif",
    category: 'Marcante & Expressiva',
    description: 'Geometria balanceada com forte peso visual em títulos e números.',
    sample: '05h 15m · Soneca tranquila',
  },
  {
    id: 'inter',
    name: 'Inter',
    family: "'Inter', sans-serif",
    category: 'Neutra & Alta Densidade',
    description: 'Projetada especificamente para telas e interfaces de alta usabilidade.',
    sample: '05h 15m · Soneca tranquila',
  },
  {
    id: 'outfit',
    name: 'Outfit',
    family: "'Outfit', sans-serif",
    category: 'Elegante & Clean',
    description: 'Linhas refinadas e ar futurista minimalista.',
    sample: '05h 15m · Soneca tranquila',
  },
  {
    id: 'nunito',
    name: 'Nunito',
    family: "'Nunito', sans-serif",
    category: 'Suave & Acolhedora',
    description: 'Curvas generosas com sensação macia e acolhedora.',
    sample: '05h 15m · Soneca tranquila',
  },
];

export interface RadiusOption {
  id: string;
  name: string;
  cardRadius: string;
  description: string;
}

export const RADIUS_OPTIONS: RadiusOption[] = [
  {
    id: 'compact',
    name: 'Padrão (12px - rounded-xl)',
    cardRadius: '12px',
    description: 'Bordas arredondadas modernas, sólidas e elegantes (rounded-xl).',
  },
  {
    id: 'smooth',
    name: 'Suave (16px - rounded-2xl)',
    cardRadius: '16px',
    description: 'Equilíbrio visual suave e agradável ao toque.',
  },
];

export interface GlowOption {
  id: string;
  name: string;
  intensity: 'none' | 'subtle';
  filter: string;
  description: string;
}

export const GLOW_OPTIONS: GlowOption[] = [
  {
    id: 'none',
    name: 'Nenhum / Sólido Clean',
    intensity: 'none',
    filter: 'none',
    description: 'Sem efeitos de brilho ou blur. Aparência limpa e profissional.',
  },
  {
    id: 'subtle',
    name: 'Suave Discreto',
    intensity: 'subtle',
    filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.2))',
    description: 'Sombra suave de profundidade sem neon.',
  },
];

// Helper para calcular luminância e contraste ideal de texto (Preto ou Branco)
export function getContrastTextColor(hexColor: string): string {
  if (!hexColor) return '#ffffff';
  let cleanHex = hexColor.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map((c) => c + c).join('');
  }
  const r = parseInt(cleanHex.substring(0, 2), 16) || 0;
  const g = parseInt(cleanHex.substring(2, 4), 16) || 0;
  const b = parseInt(cleanHex.substring(4, 6), 16) || 0;
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 140 ? '#0f172a' : '#ffffff';
}

export function isColorDark(hexColor: string): boolean {
  if (!hexColor) return true;
  let cleanHex = hexColor.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map((c) => c + c).join('');
  }
  const r = parseInt(cleanHex.substring(0, 2), 16) || 0;
  const g = parseInt(cleanHex.substring(2, 4), 16) || 0;
  const b = parseInt(cleanHex.substring(4, 6), 16) || 0;
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq < 140;
}

// ── Contraste: destaque usado como texto ─────────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return '#' + ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
/**
 * Devolve a cor `fg` ajustada para ser legível sobre `bg` (padrão WCAG AA, 4,5:1).
 * Mantém o tom: só escurece ou clareia o mínimo necessário.
 */
export function readableOn(fg: string, bg: string, target = 4.5): string {
  if (!/^#[0-9a-f]{6}$/i.test(fg) || !/^#[0-9a-f]{6}$/i.test(bg)) return fg;
  if (contrastRatio(fg, bg) >= target) return fg;
  let best: { color: string; t: number } | null = null;
  for (const end of ['#000000', '#ffffff']) {
    for (let step = 1; step <= 20; step++) {
      const t = step / 20;
      const c = mixHex(fg, end, t);
      if (contrastRatio(c, bg) >= target) {
        if (!best || t < best.t) best = { color: c, t };
        break;
      }
    }
  }
  if (best) return best.color;
  return contrastRatio('#000000', bg) > contrastRatio('#ffffff', bg) ? '#000000' : '#ffffff';
}
/** Cores de status fixas (iguais às de index.css). */
const STATUS_COLORS = { success: '#10b981', warning: '#f59e0b', danger: '#ef4444' } as const;

const isLightSurface = (hex: string) => /^#[0-9a-f]{6}$/i.test(hex) && luminance(hex) > 0.4;

export const DEFAULT_PALETTES: PaletteTheme[] = [
  // 1. CREME SUAVE & PETRÓLEO (Recomendada)
  {
    id: 'creme-petroleo',
    familyId: 'creme-petroleo',
    mode: 'light',
    name: 'Creme Suave & Petróleo',
    subtitle: 'Equilíbrio moderno para o dia a dia',
    description: 'Texto ideal: #002d37 sobre #fef0dd. Foge do clichê azul/rosa com uma combinação solar, limpa e totalmente unissex.',
    tag: 'Recomendada',
    isDark: false,
    dominant: '#fef0dd',
    secondary: '#1d646c',
    secondaryElevated: '#002d37',
    border: '#d0bcac',
    textPrimary: '#002d37',
    textSecondary: '#4a6168',
    cardText: '#fef0dd',
    accent: '#f7a724',
    accentHover: '#e29514',
    accentText: '#002d37',
    colors: [
      { name: 'Creme Base', hex: '#fef0dd', role: '60% Dominante' },
      { name: 'Verde Petróleo', hex: '#1d646c', role: '30% Estrutura' },
      { name: 'Mel Dourado', hex: '#f7a724', role: '10% Destaque' },
      { name: 'Petróleo Escuro', hex: '#002d37', role: 'Acento Secundário' },
      { name: 'Pêssego Suave', hex: '#f8d8c1', role: 'Realce' },
    ],
  },

  // 2. PÊSSEGO & DUPLA AFETIVA (Lúdica)
  {
    id: 'pessego-afetiva',
    familyId: 'pessego-afetiva',
    mode: 'light',
    name: 'Pêssego & Dupla Afetiva',
    subtitle: 'Lúdica, calorosa e inclusiva',
    description: 'Texto ideal: #461c0c sobre #f8d8c1. Une turquesa e rosa na mesma tela sobre pêssego neutro, representando meninos e meninas juntos.',
    tag: 'Lúdica',
    isDark: false,
    dominant: '#f8d8c1',
    secondary: '#269991',
    secondaryElevated: '#1d646c',
    border: '#d0bcac',
    textPrimary: '#461c0c',
    textSecondary: '#5c6f75',
    cardText: '#fef0dd',
    accent: '#ea4f88',
    accentHover: '#d63b75',
    accentText: '#fef0dd',
    colors: [
      { name: 'Pêssego Base', hex: '#f8d8c1', role: '60% Dominante' },
      { name: 'Turquesa Apoio', hex: '#269991', role: '30% Estrutura' },
      { name: 'Rosa Afetivo', hex: '#ea4f88', role: '10% Destaque' },
      { name: 'Creme Claro', hex: '#fef0dd', role: 'Acento Secundário' },
      { name: 'Café Escuro', hex: '#461c0c', role: 'Realce' },
    ],
  },

  // 3. AREIA ORGÂNICA & CAFÉ (Minimalista)
  {
    id: 'areia-cafe',
    familyId: 'areia-cafe',
    mode: 'light',
    name: 'Areia Orgânica & Café',
    subtitle: 'Visual natural e sensorial',
    description: 'Texto ideal: #461c0c sobre #fef0dd e #d0bcac. Estética montessoriana atemporal, leve e sem estereótipos de gênero.',
    tag: 'Minimalista',
    isDark: false,
    dominant: '#fef0dd',
    secondary: '#d0bcac',
    secondaryElevated: '#f8d8c1',
    border: '#c2ab99',
    textPrimary: '#461c0c',
    textSecondary: '#5c6f75',
    cardText: '#461c0c',
    accent: '#269991',
    accentHover: '#1d646c',
    accentText: '#fef0dd',
    colors: [
      { name: 'Creme Base', hex: '#fef0dd', role: '60% Dominante' },
      { name: 'Areia Apoio', hex: '#d0bcac', role: '30% Estrutura' },
      { name: 'Turquesa CTA', hex: '#269991', role: '10% Destaque' },
      { name: 'Café Texto', hex: '#461c0c', role: 'Acento Secundário' },
      { name: 'Pêssego Suave', hex: '#f8d8c1', role: 'Realce' },
    ],
  },

  // 4. NOTURNO ACOLHEDOR (Modo Escuro)
  {
    id: 'noturno-acolhedor',
    familyId: 'creme-petroleo',
    mode: 'dark',
    name: 'Noturno Acolhedor',
    subtitle: 'Modo escuro para hora do sono',
    description: 'Texto ideal: #fef0dd ou #f8d8c1 sobre #002d37. Ideal para pais usarem no quarto escuro sem incomodar o bebê.',
    tag: 'Modo Escuro',
    isDark: true,
    dominant: '#002d37',
    secondary: '#1d646c',
    secondaryElevated: '#269991',
    border: '#269991',
    textPrimary: '#fef0dd',
    textSecondary: '#f8d8c1',
    cardText: '#fef0dd',
    accent: '#f7a724',
    accentHover: '#e29514',
    accentText: '#002d37',
    colors: [
      { name: 'Petróleo Noturno', hex: '#002d37', role: '60% Dominante' },
      { name: 'Verde Petróleo', hex: '#1d646c', role: '30% Estrutura' },
      { name: 'Mel Dourado', hex: '#f7a724', role: '10% Destaque' },
      { name: 'Creme Texto', hex: '#fef0dd', role: 'Acento Secundário' },
      { name: 'Pêssego Suave', hex: '#f8d8c1', role: 'Realce' },
    ],
  },

  // 5. MINIMAL DARK (Padrão Sólido)
  {
    id: 'minimal-dark',
    familyName: 'Minimal',
    familyId: 'minimal',
    mode: 'dark',
    name: 'Minimal Dark',
    subtitle: 'Fundo escuro neutro com acento azul sólido',
    description: 'Design minimalista focado em clareza, alto contraste e conforto visual.',
    isDark: true,
    dominant: '#0f172a',
    secondary: '#1e293b',
    secondaryElevated: '#334155',
    border: '#334155',
    textPrimary: '#f8fafc',
    textSecondary: '#94a3b8',
    accent: '#3b82f6',
    accentHover: '#2563eb',
    accentText: '#ffffff',
    colors: [
      { name: 'Slate 900 (Fundo)', hex: '#0f172a', role: '60% Dominante' },
      { name: 'Slate 800 (Cards)', hex: '#1e293b', role: '30% Estrutura' },
      { name: 'Slate 700 (Bordas)', hex: '#334155', role: 'Acento Secundário' },
      { name: 'Blue 500 (Destaque)', hex: '#3b82f6', role: '10% Destaque' },
      { name: 'Slate 400 (Textos)', hex: '#94a3b8', role: 'Realce' },
    ],
  },
  // Versões escuras (somente cores do catálogo) e paletas 5 e 6 do catálogo de 09/12/2026
  {
    id: 'pessego-afetiva-escuro',
    familyId: 'pessego-afetiva',
    mode: 'dark',
    name: 'Pêssego & Dupla Afetiva · Escuro',
    subtitle: 'Versão escura da paleta lúdica',
    description: 'Texto ideal: #f8d8c1 sobre #461c0c. Mantém turquesa e rosa sobre café escuro.',
    isDark: true,
    dominant: '#461c0c',
    secondary: '#1d646c',
    secondaryElevated: '#269991',
    border: '#269991',
    textPrimary: '#f8d8c1',
    textSecondary: '#d0bcac',
    cardText: '#fef0dd',
    accent: '#ea4f88',
    accentHover: '#ea4f88',
    accentText: '#461c0c',
    colors: [
      { name: 'Café Escuro', hex: '#461c0c', role: '60% Dominante' },
      { name: 'Petróleo', hex: '#1d646c', role: '30% Estrutura' },
      { name: 'Rosa Afetivo', hex: '#ea4f88', role: '10% Destaque' },
      { name: 'Turquesa', hex: '#269991', role: 'Acento Secundário' },
      { name: 'Pêssego', hex: '#f8d8c1', role: 'Realce' },
    ],
  },
  {
    id: 'areia-cafe-escuro',
    familyId: 'areia-cafe',
    mode: 'dark',
    name: 'Areia Orgânica & Café · Escuro',
    subtitle: 'Versão escura da paleta minimalista',
    description: 'Texto ideal: #fef0dd sobre #461c0c. Café, grafite e areia com destaque turquesa.',
    isDark: true,
    dominant: '#461c0c',
    secondary: '#5c5c5c',
    secondaryElevated: '#d0bcac',
    border: '#d0bcac',
    textPrimary: '#fef0dd',
    textSecondary: '#d0bcac',
    cardText: '#fef0dd',
    accent: '#269991',
    accentHover: '#269991',
    accentText: '#461c0c',
    colors: [
      { name: 'Café Escuro', hex: '#461c0c', role: '60% Dominante' },
      { name: 'Grafite', hex: '#5c5c5c', role: '30% Estrutura' },
      { name: 'Turquesa', hex: '#269991', role: '10% Destaque' },
      { name: 'Areia', hex: '#d0bcac', role: 'Acento Secundário' },
      { name: 'Creme', hex: '#fef0dd', role: 'Realce' },
    ],
  },
  {
    id: 'creme-framboesa',
    familyId: 'creme-framboesa',
    mode: 'light',
    name: 'Creme & Framboesa',
    subtitle: 'Inspirada diretamente na referência',
    description: 'Texto ideal: #5c5c5c sobre #fff9f0 e #002d37 sobre #84c97a. O verde folha equilibra o magenta para atender bem meninos e meninas.',
    tag: 'Nova',
    isDark: false,
    dominant: '#fff9f0',
    secondary: '#84c97a',
    secondaryElevated: '#f8d8c1',
    border: '#d0bcac',
    textPrimary: '#5c5c5c',
    textSecondary: '#5c5c5c',
    cardText: '#002d37',
    accent: '#b82975',
    accentHover: '#b82975',
    accentText: '#fff9f0',
    colors: [
      { name: 'Creme Claro', hex: '#fff9f0', role: '60% Dominante' },
      { name: 'Verde Folha', hex: '#84c97a', role: '30% Estrutura' },
      { name: 'Framboesa', hex: '#b82975', role: '10% Destaque' },
      { name: 'Grafite', hex: '#5c5c5c', role: 'Acento Secundário' },
      { name: 'Pêssego', hex: '#f8d8c1', role: 'Realce' },
    ],
  },
  {
    id: 'creme-framboesa-escuro',
    familyId: 'creme-framboesa',
    mode: 'dark',
    name: 'Creme & Framboesa · Escuro',
    subtitle: 'Versão escura da paleta de referência',
    description: 'Texto ideal: #fff9f0 sobre #002d37. Grafite nos cards, rosa nos botões e folha nas bordas.',
    isDark: true,
    dominant: '#002d37',
    secondary: '#5c5c5c',
    secondaryElevated: '#1d646c',
    border: '#84c97a',
    textPrimary: '#fff9f0',
    textSecondary: '#f8d8c1',
    cardText: '#fff9f0',
    accent: '#ea4f88',
    accentHover: '#b82975',
    accentText: '#002d37',
    colors: [
      { name: 'Petróleo Escuro', hex: '#002d37', role: '60% Dominante' },
      { name: 'Grafite', hex: '#5c5c5c', role: '30% Estrutura' },
      { name: 'Rosa', hex: '#ea4f88', role: '10% Destaque' },
      { name: 'Verde Folha', hex: '#84c97a', role: 'Acento Secundário' },
      { name: 'Creme Claro', hex: '#fff9f0', role: 'Realce' },
    ],
  },
  {
    id: 'creme-petroleo-folha',
    familyId: 'creme-petroleo-folha',
    mode: 'light',
    name: 'Creme, Petróleo & Folha',
    subtitle: 'Fusão fresca entre suas cores e a referência',
    description: 'Texto ideal: #002d37 ou #5c5c5c sobre #fff9f0. Visual botânico, sereno e neutro, ideal para uso contínuo dos pais.',
    tag: 'Nova',
    isDark: false,
    dominant: '#fff9f0',
    secondary: '#1d646c',
    secondaryElevated: '#002d37',
    border: '#d0bcac',
    textPrimary: '#002d37',
    textSecondary: '#5c5c5c',
    cardText: '#fff9f0',
    accent: '#84c97a',
    accentHover: '#84c97a',
    accentText: '#002d37',
    accentBorder: '#1d646c',
    colors: [
      { name: 'Creme Claro', hex: '#fff9f0', role: '60% Dominante' },
      { name: 'Verde Petróleo', hex: '#1d646c', role: '30% Estrutura' },
      { name: 'Verde Folha', hex: '#84c97a', role: '10% Destaque' },
      { name: 'Petróleo Escuro', hex: '#002d37', role: 'Acento Secundário' },
      { name: 'Grafite', hex: '#5c5c5c', role: 'Realce' },
    ],
  },
  {
    id: 'creme-petroleo-folha-escuro',
    familyId: 'creme-petroleo-folha',
    mode: 'dark',
    name: 'Creme, Petróleo & Folha · Escuro',
    subtitle: 'Versão escura da paleta botânica',
    description: 'Texto ideal: #fff9f0 sobre #002d37. Petróleo nos cards e verde folha nos botões.',
    isDark: true,
    dominant: '#002d37',
    secondary: '#1d646c',
    secondaryElevated: '#269991',
    border: '#269991',
    textPrimary: '#fff9f0',
    textSecondary: '#f8d8c1',
    cardText: '#fff9f0',
    accent: '#84c97a',
    accentHover: '#84c97a',
    accentText: '#002d37',
    colors: [
      { name: 'Petróleo Escuro', hex: '#002d37', role: '60% Dominante' },
      { name: 'Verde Petróleo', hex: '#1d646c', role: '30% Estrutura' },
      { name: 'Verde Folha', hex: '#84c97a', role: '10% Destaque' },
      { name: 'Turquesa', hex: '#269991', role: 'Acento Secundário' },
      { name: 'Creme Claro', hex: '#fff9f0', role: 'Realce' },
    ],
  },
  {
    id: 'minimal-claro',
    familyName: 'Minimal',
    familyId: 'minimal',
    mode: 'light',
    name: 'Minimal Claro',
    subtitle: 'Versão clara da Minimal (fora do catálogo)',
    description: 'Texto ideal: #0f172a sobre #f8fafc. Cinzas frios com destaque azul.',
    isDark: false,
    dominant: '#f8fafc',
    secondary: '#e2e8f0',
    secondaryElevated: '#cbd5e1',
    border: '#cbd5e1',
    textPrimary: '#0f172a',
    textSecondary: '#475569',
    cardText: '#0f172a',
    accent: '#2563eb',
    accentHover: '#1d4ed8',
    accentText: '#ffffff',
    colors: [
      { name: 'Branco Gelo', hex: '#f8fafc', role: '60% Dominante' },
      { name: 'Cinza Claro', hex: '#e2e8f0', role: '30% Estrutura' },
      { name: 'Azul', hex: '#2563eb', role: '10% Destaque' },
      { name: 'Ardósia', hex: '#475569', role: 'Acento Secundário' },
      { name: 'Azul Noite', hex: '#0f172a', role: 'Realce' },
    ],
  },
];

type ThemeListener = (palette: PaletteTheme) => void;
const listeners: ThemeListener[] = [];

let systemModeListening = false;

/** Cria ou atualiza uma <meta name="..."> no <head>. */
function setMeta(name: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.name = name;
    document.head.appendChild(el);
  }
  el.content = content;
}

export const themeService = {
  getOverrides(): Record<string, Partial<PaletteTheme>> {
    try {
      const raw = localStorage.getItem(PALETTE_OVERRIDES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  },

  saveOverrides(overrides: Record<string, Partial<PaletteTheme>>): void {
    localStorage.setItem(PALETTE_OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  },

  getAllPalettes(): PaletteTheme[] {
    const overrides = this.getOverrides();
    let baseList = [...DEFAULT_PALETTES];

    // Check custom created palettes
    const customJson = localStorage.getItem(CUSTOM_THEME_STORAGE_KEY);
    if (customJson) {
      try {
        const custom: PaletteTheme = JSON.parse(customJson);
        const existingIdx = baseList.findIndex((p) => p.id === custom.id || p.id === 'custom-user-palette');
        if (existingIdx >= 0) {
          baseList[existingIdx] = {
            ...custom,
            id: 'custom-user-palette',
            name: 'Minha paleta Personalizada',
          };
        } else {
          baseList.push(custom);
        }
      } catch {
        // ignore
      }
    }

    // Merge any user role choices (60%, 30%, 10%) per palette
    return baseList.map((palette) => {
      const ov = overrides[palette.id];
      if (!ov) return palette;
      return {
        ...palette,
        ...ov,
      };
    });
  },

  /** Família de uma paleta (paletas sem família, como a personalizada, são a própria família). */
  familyOf(palette: PaletteTheme): string {
    return palette.familyId || palette.id;
  },

  /** Uma paleta por família, para listar no seletor (prefere a variante clara). */
  getFamilies(): PaletteTheme[] {
    const seen = new Map<string, PaletteTheme>();
    for (const p of this.getAllPalettes()) {
      const fam = this.familyOf(p);
      const prev = seen.get(fam);
      if (!prev || (prev.mode === 'dark' && p.mode === 'light')) seen.set(fam, p);
    }
    return Array.from(seen.values());
  },

  /** As variantes (claro e escuro) de uma família. */
  getFamilyVariants(familyId: string): PaletteTheme[] {
    return this.getAllPalettes().filter((p) => this.familyOf(p) === familyId);
  },

  hasBothModes(familyId: string): boolean {
    const v = this.getFamilyVariants(familyId);
    return v.some((p) => p.mode === 'light') && v.some((p) => p.mode === 'dark');
  },

  getColorModePreference(): ColorModePreference {
    try {
      const saved = localStorage.getItem(COLOR_MODE_STORAGE_KEY) as ColorModePreference | null;
      if (saved === 'auto' || saved === 'light' || saved === 'dark') return saved;
      // Migração: quem já escolheu uma paleta antes desta versão mantém o que via.
      const legacyId = localStorage.getItem(THEME_STORAGE_KEY);
      if (legacyId) {
        const legacy = this.getAllPalettes().find((p) => p.id === legacyId);
        if (legacy) {
          const migrated: ColorModePreference = legacy.isDark ? 'dark' : 'light';
          localStorage.setItem(COLOR_MODE_STORAGE_KEY, migrated);
          return migrated;
        }
      }
    } catch {}
    return 'auto';
  },

  setColorModePreference(mode: ColorModePreference): PaletteTheme {
    try {
      localStorage.setItem(COLOR_MODE_STORAGE_KEY, mode);
    } catch {}
    return this.refresh();
  },

  /** Modo efetivo agora: resolve o Automático pelo modo do celular. */
  getEffectiveMode(): 'light' | 'dark' {
    const pref = this.getColorModePreference();
    if (pref !== 'auto') return pref;
    try {
      return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  },

  /** Família escolhida pelo usuário. */
  getSelectedFamilyId(): string {
    try {
      const id = localStorage.getItem(THEME_STORAGE_KEY);
      const found = id ? this.getAllPalettes().find((p) => p.id === id) : undefined;
      if (found) return this.familyOf(found);
    } catch {}
    return DEFAULT_FAMILY_ID;
  },

  getCurrentPalette(): PaletteTheme {
    try {
      const all = this.getAllPalettes();
      const familyId = this.getSelectedFamilyId();
      const variants = all.filter((p) => this.familyOf(p) === familyId);
      if (variants.length === 0) return all[0];
      const mode = this.getEffectiveMode();
      return variants.find((p) => (p.mode || (p.isDark ? 'dark' : 'light')) === mode) || variants[0];
    } catch {
      return DEFAULT_PALETTES[0];
    }
  },

  /** Escolhe a família da paleta informada; a variante exibida segue o modo. */
  setPalette(paletteId: string): PaletteTheme {
    const all = this.getAllPalettes();
    const found = all.find((p) => p.id === paletteId) || all[0];
    try {
      localStorage.setItem(THEME_STORAGE_KEY, found.id);
    } catch {}
    return this.refresh();
  },

  /** Reaplica o tema atual e avisa os ouvintes. */
  refresh(): PaletteTheme {
    const current = this.getCurrentPalette();
    this.applyTheme(current);
    listeners.forEach((fn) => fn(current));
    return current;
  },

  // Permite ao usuário redefinir as cores de 60%, 30% e 10% do grupo
  updatePaletteRoles(
    paletteId: string,
    dominant: string,
    secondary: string,
    accent: string
  ): PaletteTheme {
    const overrides = this.getOverrides();
    const isDarkBg = isColorDark(dominant);
    const accentTextColor = getContrastTextColor(accent);
    const cardTextColor = getContrastTextColor(secondary);

    overrides[paletteId] = {
      dominant,
      secondary,
      secondaryElevated: secondary,
      accent,
      accentHover: accent,
      accentText: accentTextColor,
      cardText: cardTextColor,
      isDark: isDarkBg,
      textPrimary: isDarkBg ? '#f8fafc' : '#002d37',
      textSecondary: isDarkBg ? '#cbd5e1' : '#4a6168',
      border: isDarkBg ? `${accent}40` : `${accent}35`,
    };

    this.saveOverrides(overrides);
    if (this.getCurrentPalette().id === paletteId) {
      return this.refresh();
    }
    const updated = this.getAllPalettes().find((p) => p.id === paletteId)!;
    listeners.forEach((fn) => fn(this.getCurrentPalette()));
    return updated;
  },

  // Restaura as cores originais daquele grupo
  resetPaletteRoles(paletteId: string): PaletteTheme {
    const overrides = this.getOverrides();
    delete overrides[paletteId];
    this.saveOverrides(overrides);
    return this.refresh();
  },

  saveCustomPalette(palette: PaletteTheme): PaletteTheme {
    localStorage.setItem(CUSTOM_THEME_STORAGE_KEY, JSON.stringify(palette));
    return this.setPalette(palette.id);
  },

  getFontFamilyId(): string {
    return localStorage.getItem(FONT_STORAGE_KEY) || 'plus-jakarta';
  },

  getFont(): FontOption {
    const id = this.getFontFamilyId();
    return FONT_OPTIONS.find((f) => f.id === id) || FONT_OPTIONS[0];
  },

  setFontFamily(fontId: string): FontOption {
    const found = FONT_OPTIONS.find((f) => f.id === fontId) || FONT_OPTIONS[0];
    localStorage.setItem(FONT_STORAGE_KEY, found.id);
    this.applyTheme(this.getCurrentPalette());
    listeners.forEach((fn) => fn(this.getCurrentPalette()));
    return found;
  },

  getRadiusId(): string {
    return localStorage.getItem(RADIUS_STORAGE_KEY) || 'compact';
  },

  getRadius(): RadiusOption {
    const id = this.getRadiusId();
    return RADIUS_OPTIONS.find((r) => r.id === id) || RADIUS_OPTIONS[0];
  },

  setRadius(radiusId: string): RadiusOption {
    const found = RADIUS_OPTIONS.find((r) => r.id === radiusId) || RADIUS_OPTIONS[0];
    localStorage.setItem(RADIUS_STORAGE_KEY, found.id);
    this.applyTheme(this.getCurrentPalette());
    listeners.forEach((fn) => fn(this.getCurrentPalette()));
    return found;
  },

  getGlowId(): string {
    return localStorage.getItem(GLOW_STORAGE_KEY) || 'none';
  },

  getGlow(): GlowOption {
    const id = this.getGlowId();
    return GLOW_OPTIONS.find((g) => g.id === id) || GLOW_OPTIONS[0];
  },

  setGlow(glowId: string): GlowOption {
    const found = GLOW_OPTIONS.find((g) => g.id === glowId) || GLOW_OPTIONS[0];
    localStorage.setItem(GLOW_STORAGE_KEY, found.id);
    this.applyTheme(this.getCurrentPalette());
    listeners.forEach((fn) => fn(this.getCurrentPalette()));
    return found;
  },

  applyTheme(palette: PaletteTheme): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    // 1. Apply Color CSS Variables adhering to 60/30/10
    root.style.setProperty('--color-dominant', palette.dominant);
    root.style.setProperty('--color-secondary', palette.secondary);
    root.style.setProperty('--color-secondary-elevated', palette.secondaryElevated);
    root.style.setProperty('--color-border', palette.border);
    root.style.setProperty('--color-text-primary', palette.textPrimary);
    root.style.setProperty('--color-text-secondary', palette.textSecondary);
    root.style.setProperty('--color-card-text', palette.cardText || getContrastTextColor(palette.secondary));
    root.style.setProperty('--color-accent', palette.accent);
    root.style.setProperty('--color-accent-hover', palette.accentHover);
    root.style.setProperty('--color-accent-border', palette.accentBorder || palette.accent);
    // Destaque e cores de status como texto: uma versão legível para cada superfície.
    const surfaces = { base: palette.dominant, card: palette.secondary, elevated: palette.secondaryElevated };
    const textColors = { accent: palette.accent, ...STATUS_COLORS };
    for (const [name, color] of Object.entries(textColors)) {
      for (const [surface, bg] of Object.entries(surfaces)) {
        root.style.setProperty(`--color-${name}-fg-${surface}`, readableOn(color, bg));
      }
    }
    // Tom (claro/escuro) de cada superfície, usado pelo CSS para escurecer ícones claros.
    root.setAttribute('data-tone-base', isLightSurface(palette.dominant) ? 'light' : 'dark');
    root.setAttribute('data-tone-card', isLightSurface(palette.secondary) ? 'light' : 'dark');
    root.setAttribute('data-tone-elevated', isLightSurface(palette.secondaryElevated) ? 'light' : 'dark');
    root.style.setProperty('--color-accent-text', palette.accentText);

    // 2. Apply Typography Variable
    const font = this.getFont();
    root.style.setProperty('--font-family-app', font.family);

    // 3. Apply Shape & Radius Variables
    const radius = this.getRadius();
    root.style.setProperty('--app-card-radius', radius.cardRadius);

    // 4. Apply Glow Effect Variable
    const glow = this.getGlow();
    root.style.setProperty('--app-glow-filter', glow.filter);

    // Esquema de cor declarado ao navegador (evita o escurecimento automático de alguns navegadores):
    // - Automático em família com claro e escuro: o app tem os dois temas ("light dark").
    // - Modo fixo ou paleta de um modo só: "only light" / "only dark".
    const pref = this.getColorModePreference();
    const scheme =
      pref === 'auto' && this.hasBothModes(this.familyOf(palette))
        ? 'light dark'
        : palette.isDark
          ? 'only dark'
          : 'only light';
    root.style.colorScheme = scheme;
    setMeta('color-scheme', scheme);
    setMeta('theme-color', palette.dominant);
    // Guarda para o script do <head> aplicar antes do app carregar na próxima visita.
    try {
      localStorage.setItem(COLOR_SCHEME_CACHE_KEY, JSON.stringify({ scheme, bg: palette.dominant }));
    } catch {}
    root.setAttribute('data-theme', palette.id);
    root.setAttribute('data-mode', palette.isDark ? 'dark' : 'light');

    // Update body background and font family
    if (document.body) {
      document.body.style.backgroundColor = palette.dominant;
      document.body.style.fontFamily = font.family;
    }
  },

  initTheme(): PaletteTheme {
    const current = this.getCurrentPalette();
    this.applyTheme(current);
    // No Automático, acompanha a troca de modo do celular sem recarregar.
    if (!systemModeListening && typeof window !== 'undefined' && window.matchMedia) {
      systemModeListening = true;
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = () => {
        if (this.getColorModePreference() === 'auto') this.refresh();
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else mq.addListener?.(onChange);
    }
    return current;
  },

  subscribe(listener: ThemeListener): () => void {
    listeners.push(listener);
    return () => {
      const idx = listeners.indexOf(listener);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  },
};
