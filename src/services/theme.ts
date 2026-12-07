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
  // Amostras completas do grupo de cores
  colors: PaletteColorItem[];
}

export const BASE_9_COLORS: PaletteColorItem[] = [
  { name: 'Creme Suave', hex: '#fef0dd' },
  { name: 'Pêssego Claro', hex: '#f8d8c1' },
  { name: 'Areia Natural', hex: '#d0bcac' },
  { name: 'Mel Dourado', hex: '#f7a724' },
  { name: 'Rosa Afetivo', hex: '#ea4f88' },
  { name: 'Turquesa Suave', hex: '#269991' },
  { name: 'Verde Petróleo', hex: '#1d646c' },
  { name: 'Petróleo Noturno', hex: '#002d37' },
  { name: 'Café Acolhedor', hex: '#461c0c' },
];

export const THEME_STORAGE_KEY = 'baby_john_palette_theme_id';
export const CUSTOM_THEME_STORAGE_KEY = 'baby_john_custom_palette_data';
export const PALETTE_OVERRIDES_STORAGE_KEY = 'baby_john_palette_overrides';
export const FONT_STORAGE_KEY = 'baby_john_font_family_id';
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

export const DEFAULT_PALETTES: PaletteTheme[] = [
  // 1. CREME SUAVE & PETRÓLEO (Recomendada)
  {
    id: 'creme-petroleo',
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
];

type ThemeListener = (palette: PaletteTheme) => void;
const listeners: ThemeListener[] = [];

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

  getCurrentPalette(): PaletteTheme {
    try {
      const activeId = localStorage.getItem(THEME_STORAGE_KEY) || 'minimal-dark';
      const all = this.getAllPalettes();
      return all.find((p) => p.id === activeId) || all[0];
    } catch {
      return DEFAULT_PALETTES[0];
    }
  },

  setPalette(paletteId: string): PaletteTheme {
    const all = this.getAllPalettes();
    const found = all.find((p) => p.id === paletteId) || all[0];
    try {
      localStorage.setItem(THEME_STORAGE_KEY, found.id);
    } catch {}
    this.applyTheme(found);
    listeners.forEach((fn) => fn(found));
    return found;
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
    const activeId = localStorage.getItem(THEME_STORAGE_KEY);
    if (activeId === paletteId) {
      return this.setPalette(paletteId);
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
    return this.setPalette(paletteId);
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

    // Apply color scheme attribute for browser elements
    root.style.colorScheme = palette.isDark ? 'dark' : 'light';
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
