import React, { useState, useEffect } from 'react';
import {
  Check,
  Sparkles,
  Palette,
  RotateCcw,
  Sliders,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Type,
  Box,
  SunMedium,
  Layers,
} from 'lucide-react';
import {
  themeService,
  COLOR_MODE_OPTIONS,
  ColorModePreference,
  PaletteTheme,
  PaletteColorItem,
  FONT_OPTIONS,
  RADIUS_OPTIONS,
  GLOW_OPTIONS,
  FontOption,
  RadiusOption,
  GlowOption,
} from '../services/theme';
import { GooeyTabs } from './GooeyTabs';
import { showToast as showGlobalToast } from '../services/toastStore';

interface ThemeSelectorProps {
  onPaletteChanged?: (palette: PaletteTheme) => void;
  initialTab?: 'colors' | 'typography' | 'shapes';
  hideHeaderTabs?: boolean;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  onPaletteChanged,
  initialTab = 'colors',
  hideHeaderTabs = false,
}) => {
  const [currentPalette, setCurrentPalette] = useState<PaletteTheme>(themeService.getCurrentPalette());
  const [palettes, setPalettes] = useState<PaletteTheme[]>(themeService.getFamilies());
  const [colorMode, setColorMode] = useState<ColorModePreference>(themeService.getColorModePreference());
  const [currentFont, setCurrentFont] = useState<FontOption>(themeService.getFont());
  const [currentRadius, setCurrentRadius] = useState<RadiusOption>(themeService.getRadius());
  const [currentGlow, setCurrentGlow] = useState<GlowOption>(themeService.getGlow());
  const [activeTab, setActiveTab] = useState<'colors' | 'typography' | 'shapes'>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // ID da paleta sendo editada nos slots 60/30/10 (ou expandida)
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});

  const isCardExpanded = (id: string) => {
    return expandedCardIds[id] ?? false;
  };

  const toggleCardExpanded = (id: string) => {
    setExpandedCardIds((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? false),
    }));
  };

  const handleToggleAll = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    palettes.forEach((p) => {
      next[p.id] = expand;
    });
    setExpandedCardIds(next);
  };

  useEffect(() => {
    // Subscribe to external changes
    const unsub = themeService.subscribe((p) => {
      setCurrentPalette(p);
      setPalettes(themeService.getFamilies());
      setCurrentFont(themeService.getFont());
      setCurrentRadius(themeService.getRadius());
      setCurrentGlow(themeService.getGlow());
    });
    return unsub;
  }, []);

  const showToast = (msg: string) => showGlobalToast(msg);

  const handleSelectFont = (font: FontOption) => {
    const updated = themeService.setFontFamily(font.id);
    setCurrentFont(updated);
    showToast(`Fonte alterada para "${font.name}"!`);
  };

  const handleSelectRadius = (radius: RadiusOption) => {
    const updated = themeService.setRadius(radius.id);
    setCurrentRadius(updated);
    showToast(`Cantos definidos como "${radius.name}"!`);
  };

  const handleSelectGlow = (glow: GlowOption) => {
    const updated = themeService.setGlow(glow.id);
    setCurrentGlow(updated);
    showToast(`Brilho do arco definido como "${glow.name}"!`);
  };

  const handleSelectPalette = (palette: PaletteTheme) => {
    const updated = themeService.setPalette(palette.id);
    setCurrentPalette(updated);
    if (onPaletteChanged) onPaletteChanged(updated);
    showToast(`Paleta "${palette.name}" ativada!`);
  };

  const handleSelectMode = (mode: ColorModePreference) => {
    const updated = themeService.setColorModePreference(mode);
    setColorMode(mode);
    setCurrentPalette(updated);
    if (onPaletteChanged) onPaletteChanged(updated);
    const label = COLOR_MODE_OPTIONS.find((o) => o.id === mode)?.label ?? mode;
    showToast(`Modo ${label} ativado`);
  };

  const sameFamily = (p: PaletteTheme) => themeService.familyOf(p) === themeService.familyOf(currentPalette);

  // Atribui uma cor específica de uma paleta para o papel 60%, 30% ou 10%
  const handleAssignRole = (
    palette: PaletteTheme,
    role: 'dominant' | 'secondary' | 'accent',
    colorHex: string
  ) => {
    const dominant = role === 'dominant' ? colorHex : palette.dominant;
    const secondary = role === 'secondary' ? colorHex : palette.secondary;
    const accent = role === 'accent' ? colorHex : palette.accent;

    const updated = themeService.updatePaletteRoles(palette.id, dominant, secondary, accent);
    setCurrentPalette(themeService.getCurrentPalette());
    setPalettes(themeService.getFamilies());

    const roleName =
      role === 'dominant' ? '60% (Fundo)' : role === 'secondary' ? '30% (Cards)' : '10% (CTA)';
    showToast(`Cor ${colorHex} definida como ${roleName}!`);
  };

  // Restaura padrão do grupo
  const handleResetGroup = (paletteId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = themeService.resetPaletteRoles(paletteId);
    setCurrentPalette(themeService.getCurrentPalette());
    setPalettes(themeService.getFamilies());
    showToast('Cores originais do grupo restauradas!');
  };

  return (
    <div className="space-y-4">
      {/* Toast */}

      {/* Navigation Tabs with Gooey Animation (Hidden when viewed directly from section) */}
      {!hideHeaderTabs && (
        <GooeyTabs
          tabs={[
            { id: 'colors', label: 'Cores 60/30/10', icon: Palette },
            { id: 'typography', label: 'Tipografia', icon: Type },
            { id: 'shapes', label: 'Formas & Brilho', icon: Box },
          ]}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as 'colors' | 'typography' | 'shapes')}
          layoutId="theme-subtabs"
          variant="dark"
        />
      )}

      {/* TAB 1: CORES 60/30/10 */}
      {activeTab === 'colors' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          {/* Modo: Automático / Claro / Escuro */}
          <div className="p-3 rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-border)] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--color-card-text)]">Modo de cor</span>
              <span className="text-caption text-[var(--color-card-text)]/80">
                {colorMode === 'auto' ? `Agora: ${currentPalette.isDark ? 'escuro' : 'claro'}` : ''}
              </span>
            </div>
            <div role="radiogroup" aria-label="Modo de cor" className="grid grid-cols-3 gap-1.5">
              {COLOR_MODE_OPTIONS.map((opt) => {
                const active = colorMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    title={opt.description}
                    onClick={() => handleSelectMode(opt.id)}
                    className={`min-h-[44px] rounded-xl text-xs font-bold border transition cursor-pointer active:scale-95 ${
                      active
                        ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] border-[var(--color-accent)]'
                        : 'bg-[var(--color-secondary-elevated)] text-[var(--color-card-text)] border-[var(--color-border)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[var(--color-card-text)]/80 leading-snug">
              {COLOR_MODE_OPTIONS.find((o) => o.id === colorMode)?.description}. Vale para as paletas que têm versão clara e escura.
            </p>
          </div>

          {/* Explanatory Rule Banner 60/30/10 */}
          <div className="p-3 rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-accent)]/20 text-xs text-[var(--color-card-text)]/80 space-y-2">
            <div className="flex items-center justify-between text-[var(--color-accent-fg)] font-bold">
              <div className="flex items-center space-x-2">
                <Palette className="w-4 h-4" />
                <span>Harmonia 60 / 30 / 10 & Escolha Livre</span>
              </div>
              <span className="text-xs text-[var(--color-card-text)]/80 font-normal">
                {palettes.length} grupos
              </span>
            </div>
            <p className="text-xs text-[var(--color-card-text)]/80 leading-relaxed">
              Você pode ativar qualquer grupo e <strong>escolher qual cor do grupo fica no 60% (Fundo), 30% (Cards) e 10% (CTA)</strong>:
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="p-2 rounded-xl bg-[var(--color-secondary-elevated)] border border-[var(--color-border)]/10 gooey-card-hover cursor-default">
                <span className="block text-xs font-black text-[var(--color-card-text)]">60%</span>
                <span className="block text-xs text-[var(--color-card-text)]/80 font-medium">Fundo Dominante</span>
              </div>
              <div className="p-2 rounded-xl bg-[var(--color-secondary-elevated)] border border-[var(--color-border)]/10 gooey-card-hover cursor-default">
                <span className="block text-xs font-black text-[var(--color-accent-fg)]">30%</span>
                <span className="block text-xs text-[var(--color-card-text)]/80 font-medium">Cards & Estrutura</span>
              </div>
              <div className="p-2 rounded-xl bg-[var(--color-accent)] border border-[var(--color-accent)] gooey-card-hover cursor-default">
                <span className="block text-xs font-black text-[var(--color-accent-text)]">10%</span>
                <span className="block text-xs text-[var(--color-accent-text)] font-medium">Botões / CTA</span>
              </div>
            </div>
          </div>

          {/* Palette Choices List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs px-1">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-[var(--color-text-primary)]">Grupos de Cores</span>
                <span className="text-xs text-[var(--color-text-secondary)] font-normal">({palettes.length})</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const anyExpanded = palettes.some((p) => isCardExpanded(p.id));
                  handleToggleAll(!anyExpanded);
                }}
                className="touch-target text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] flex items-center gap-1 cursor-pointer transition px-2.5 py-1 rounded-lg gooey-btn"
              >
                <Layers className="w-3 h-3 text-[var(--color-accent-fg)]" />
                <span>{palettes.some((p) => isCardExpanded(p.id)) ? 'Recolher todos' : 'Expandir todos'}</span>
              </button>
            </div>

            {/* Existing Palettes Cards */}
            <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-0.5 no-scrollbar">
              {palettes.map((family) => {
                const isSelected = sameFamily(family);
                // Na família ativa, mostra a variante em uso (clara ou escura); nas outras, a clara.
                const p = isSelected ? currentPalette : family;
                const bothModes = themeService.hasBothModes(themeService.familyOf(family));
                const isExpanded = isCardExpanded(p.id);

                return (
                  <div
                    key={p.id}
                    className={`w-full p-3 rounded-2xl border transition-all text-left relative overflow-hidden gooey-card-hover ${
                      isSelected
                        ? 'border-[var(--color-accent)] bg-[var(--color-secondary)] ring-1 ring-[var(--color-accent)]'
                        : 'border-[var(--color-border)]/80 bg-[var(--color-secondary)] hover:border-[var(--color-border)]'
                    }`}
                  >
                    {/* Header row: Name, status, activate button, and retract/expand toggle */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2 min-w-0">
                        <span className="text-xs font-bold text-[var(--color-card-text)] truncate">{family.familyName || family.name}</span>
                        {bothModes ? (
                          <span
                            className="text-caption font-bold px-1.5 rounded-full bg-[var(--color-secondary-elevated)] text-[var(--color-card-text)] shrink-0"
                            title="Esta paleta tem versão clara e escura"
                          >
                            {isSelected ? (p.isDark ? 'Escuro' : 'Claro') : 'Claro + Escuro'}
                          </span>
                        ) : (
                          <span className="text-caption font-bold px-1.5 rounded-full bg-[var(--color-secondary-elevated)] text-[var(--color-card-text)]/80 shrink-0" title="Esta paleta tem um modo só">
                            {p.isDark ? 'Só escuro' : 'Só claro'}
                          </span>
                        )}
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[var(--color-accent-fg)] shrink-0" title="Ativa" />
                        )}
                      </div>

                      <div className="flex items-center space-x-1 shrink-0">
                        {!isSelected && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectPalette(family);
                            }}
                            className="px-2 py-1 rounded-lg bg-[var(--color-secondary-elevated)] hover:brightness-110 text-xs font-bold text-[var(--color-card-text)] transition cursor-pointer gooey-btn"
                          >
                            Ativar
                          </button>
                        )}

                        {/* Botão Retrair / Expandir Card (apenas ícone, sem texto e sem tag chip) */}
                        <button
                          type="button"
                          onClick={() => toggleCardExpanded(p.id)}
                          className="p-1 rounded-lg text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)] hover:bg-[var(--color-secondary)]/10 transition cursor-pointer gooey-btn"
                          title={isExpanded ? 'Retrair' : 'Expandir'}
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-[var(--color-card-text)]/80' : 'text-[var(--color-card-text)]/80'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                {/* Compact Mini Preview Bar (Clicking expands/retracts) */}
                <div
                  onClick={() => toggleCardExpanded(p.id)}
                  className="w-full h-2.5 rounded-full overflow-hidden flex border border-[var(--color-border)]/10 mt-2 cursor-pointer transition hover:opacity-90"
                  title="Clique para expandir/retrair opções deste grupo"
                >
                  <div
                    style={{ width: '60%', backgroundColor: p.dominant }}
                    title={`60% Fundo: ${p.dominant}`}
                  />
                  <div
                    style={{ width: '30%', backgroundColor: p.secondary }}
                    title={`30% Cards: ${p.secondary}`}
                  />
                  <div
                    style={{ width: '10%', backgroundColor: p.accent }}
                    title={`10% CTA: ${p.accent}`}
                  />
                </div>

                {/* EXPANDED CONTENT: 60/30/10 Proportional Visual Bar, Swatches, Role Selection & Preview */}
                {isExpanded && (
                  <div className="mt-3 pt-2.5 border-t border-[var(--color-border)]/10 space-y-3 animate-in fade-in duration-150">
                    {/* 60 / 30 / 10 Proportional Visual Bar with percentages and codes */}
                    <div className="w-full h-4 rounded-lg overflow-hidden flex border border-[var(--color-border)]/10 shadow-inner">
                      <div
                        style={{ width: '60%', backgroundColor: p.dominant }}
                        className="flex items-center justify-center text-xs font-bold text-[var(--color-card-text)]/90 drop-shadow-xs truncate px-1"
                        title={`60% Fundo: ${p.dominant}`}
                      >
                        60% Fundo
                      </div>
                      <div
                        style={{ width: '30%', backgroundColor: p.secondary }}
                        className="flex items-center justify-center text-xs font-bold text-[var(--color-card-text)]/90 drop-shadow-xs truncate px-1"
                        title={`30% Cards: ${p.secondary}`}
                      >
                        30% Cards
                      </div>
                      <div
                        style={{ width: '10%', backgroundColor: p.accent }}
                        className="flex items-center justify-center text-xs font-bold text-[var(--color-card-text)] drop-shadow-xs"
                        title={`10% CTA: ${p.accent}`}
                      >
                        10%
                      </div>
                    </div>

                    {/* All Swatches Chips of this group */}
                    {p.colors && p.colors.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {p.colors.map((c, idx) => (
                          <div
                            key={idx}
                            className="flex items-center space-x-1 px-1.5 py-0.5 rounded-lg bg-[var(--color-dominant)]/40 border border-[var(--color-border)]/5"
                            title={`${c.name} (${c.hex})`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-[var(--color-border)]/20 shrink-0"
                              style={{ backgroundColor: c.hex }}
                            />
                            <span className="text-xs text-[var(--color-card-text)]/80 font-medium truncate max-w-[70px]">
                              {c.name}
                            </span>
                            <span className="text-xs text-[var(--color-card-text)]/80 font-mono">
                              {c.hex}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ESCOLHA QUAL COR SERÁ 60%, 30% E 10% DESTE GRUPO */}
                    <div className="p-2.5 rounded-xl bg-[var(--color-dominant)]/40 border border-[var(--color-border)]/10 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--color-card-text)]/80">
                          Funções das cores neste grupo:
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleResetGroup(p.id, e)}
                          className="text-xs text-[var(--color-card-text)]/80 hover:text-[var(--color-card-text)] flex items-center gap-1 cursor-pointer transition"
                          title="Voltar às cores originais do grupo"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          Restaurar padrão
                        </button>
                      </div>

                      {/* SLOT 1: 60% Fundo Dominante */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[var(--color-card-text)] flex items-center gap-1">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-[var(--color-border)]/30"
                              style={{ backgroundColor: p.dominant }}
                            />
                            60% Fundo:
                          </span>
                          <span className="font-mono text-[var(--color-accent-fg)] font-semibold text-xs">{p.dominant}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {p.colors.map((c, idx) => {
                            const isRoleActive = p.dominant.toLowerCase() === c.hex.toLowerCase();
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleAssignRole(p, 'dominant', c.hex)}
                                className={`flex items-center space-x-1 px-1.5 py-0.5 rounded-lg border text-xs cursor-pointer transition ${
                                  isRoleActive
                                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/60 text-[var(--color-card-text)] font-bold ring-1 ring-purple-400'
                                    : 'border-[var(--color-border)]/10 bg-[var(--color-secondary)]/5 text-[var(--color-card-text)]/80 hover:bg-[var(--color-secondary)]/10'
                                }`}
                              >
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-[var(--color-border)]/20 shrink-0"
                                  style={{ backgroundColor: c.hex }}
                                />
                                <span className="truncate max-w-[65px]">{c.name}</span>
                                {isRoleActive && <Check className="w-2 h-2 text-[var(--color-success-fg)]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* SLOT 2: 30% Cards / Estrutura */}
                      <div className="space-y-1 pt-1 border-t border-[var(--color-border)]/5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[var(--color-card-text)] flex items-center gap-1">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-[var(--color-border)]/30"
                              style={{ backgroundColor: p.secondary }}
                            />
                            30% Cards & Estrutura:
                          </span>
                          <span className="font-mono text-[var(--color-accent-fg)] font-semibold text-xs">{p.secondary}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {p.colors.map((c, idx) => {
                            const isRoleActive = p.secondary.toLowerCase() === c.hex.toLowerCase();
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleAssignRole(p, 'secondary', c.hex)}
                                className={`flex items-center space-x-1 px-1.5 py-0.5 rounded-lg border text-xs cursor-pointer transition ${
                                  isRoleActive
                                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/60 text-[var(--color-card-text)] font-bold ring-1 ring-purple-400'
                                    : 'border-[var(--color-border)]/10 bg-[var(--color-secondary)]/5 text-[var(--color-card-text)]/80 hover:bg-[var(--color-secondary)]/10'
                                }`}
                              >
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-[var(--color-border)]/20 shrink-0"
                                  style={{ backgroundColor: c.hex }}
                                />
                                <span className="truncate max-w-[65px]">{c.name}</span>
                                {isRoleActive && <Check className="w-2 h-2 text-[var(--color-success-fg)]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* SLOT 3: 10% CTA / Botão de Ação */}
                      <div className="space-y-1 pt-1 border-t border-[var(--color-border)]/5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[var(--color-card-text)] flex items-center gap-1">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-[var(--color-border)]/30"
                              style={{ backgroundColor: p.accent }}
                            />
                            10% Botão / CTA:
                          </span>
                          <span className="font-mono text-[var(--color-accent-fg)] font-semibold text-xs">{p.accent}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {p.colors.map((c, idx) => {
                            const isRoleActive = p.accent.toLowerCase() === c.hex.toLowerCase();
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleAssignRole(p, 'accent', c.hex)}
                                className={`flex items-center space-x-1 px-1.5 py-0.5 rounded-lg border text-xs cursor-pointer transition ${
                                  isRoleActive
                                    ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/60 text-[var(--color-card-text)] font-bold ring-1 ring-purple-400'
                                    : 'border-[var(--color-border)]/10 bg-[var(--color-secondary)]/5 text-[var(--color-card-text)]/80 hover:bg-[var(--color-secondary)]/10'
                                }`}
                              >
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-[var(--color-border)]/20 shrink-0"
                                  style={{ backgroundColor: c.hex }}
                                />
                                <span className="truncate max-w-[65px]">{c.name}</span>
                                {isRoleActive && <Check className="w-2 h-2 text-[var(--color-success-fg)]" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Mock UI Elements Preview in Miniature */}
                    <div
                      className="p-2 rounded-xl border flex items-center justify-between text-xs transition-colors duration-200"
                      style={{
                        backgroundColor: p.dominant,
                        borderColor: p.border,
                        color: p.textPrimary,
                      }}
                    >
                      <div
                        className="px-2 py-1 rounded-lg border flex items-center gap-1 font-semibold"
                        style={{
                          backgroundColor: p.secondary,
                          borderColor: p.border,
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.accent }} />
                        Card (30%)
                      </div>

                      <div
                        className="px-2 py-1 rounded-lg font-bold text-xs shadow-sm flex items-center gap-1"
                        style={{
                          backgroundColor: p.accent,
                          color: p.accentText,
                        }}
                      >
                        CTA (10%)
                      </div>
                    </div>

                    {/* Botão de ativar esta paleta no app caso não esteja ativa */}
                    {!isSelected && (
                      <button
                        type="button"
                        onClick={() => handleSelectPalette(p)}
                        className="w-full py-1.5 rounded-xl text-[var(--color-card-text)] font-bold text-xs bg-[var(--color-accent)] hover:bg-[var(--color-accent)] transition shadow cursor-pointer gooey-btn"
                      >
                        Aplicar Esta Paleta no Aplicativo
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  )}

      {/* TAB 2: TIPOGRAFIA (FONTES) */}
      {activeTab === 'typography' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          {/* Banner de Demonstração em Tempo Real */}
          <div
            className="p-4 rounded-2xl border transition-all text-left space-y-2 shadow-lg gooey-card-hover"
            style={{
              backgroundColor: currentPalette.secondary,
              borderColor: currentPalette.border,
              fontFamily: currentFont.family,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-caption font-extrabold uppercase tracking-wider text-[var(--color-accent-fg)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Fonte Ativa: {currentFont.name}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[var(--color-accent)]/15 text-[var(--color-accent-fg)] text-xs font-bold border border-[var(--color-accent)]/30">
                {currentFont.category}
              </span>
            </div>

            <div className="pt-1">
              <div className="text-2xl font-black tracking-tight text-[var(--color-card-text)]">05h 15m</div>
              <div className="text-xs font-semibold text-[var(--color-card-text)]/80 mt-0.5">
                DESDE A ÚLTIMA ATIVIDADE · BABY JOHN
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <span
                className="px-3 py-1 rounded-xl text-xs font-bold shadow-sm gooey-btn"
                style={{
                  backgroundColor: currentPalette.accent,
                  color: currentPalette.accentText,
                }}
              >
                Registrar Agora
              </span>
              <span className="text-xs text-[var(--color-card-text)]/80">
                Aa Bb Cc Dd Ee Ff · 1234567890
              </span>
            </div>
          </div>

          {/* Lista de Fontes Selecionáveis */}
          <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-0.5 no-scrollbar">
            <span className="text-xs font-bold text-[var(--color-card-text)]/80 block px-1">
              Escolha a Família Tipográfica do App:
            </span>

            {FONT_OPTIONS.map((font) => {
              const isSelected = currentFont.id === font.id;

              return (
                <div
                  key={font.id}
                  onClick={() => handleSelectFont(font)}
                  className={`w-full p-3.5 rounded-2xl border transition-all text-left cursor-pointer relative gooey-card-hover ${
                    isSelected
                      ? 'border-[var(--color-accent)] bg-[var(--color-secondary)] ring-1 ring-[var(--color-accent)] shadow-md'
                      : 'border-[var(--color-border)]/80 bg-[var(--color-secondary)] hover:border-[var(--color-border)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center space-x-2">
                      <span
                        className="text-sm font-bold text-[var(--color-card-text)]"
                        style={{ fontFamily: font.family }}
                      >
                        {font.name}
                      </span>
                      <span className="text-xs font-medium text-[var(--color-card-text)]/80">
                        · {font.category}
                      </span>
                    </div>

                    {isSelected ? (
                      <span className="text-xs font-extrabold text-[var(--color-accent-fg)] flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        Em uso
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--color-card-text)]/80 font-semibold hover:text-[var(--color-card-text)] transition">
                        Selecionar
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[var(--color-card-text)]/80 mb-2 leading-relaxed">
                    {font.description}
                  </p>

                  {/* Amostra visual com a fonte real aplicada */}
                  <div
                    className="p-2.5 rounded-xl bg-[var(--color-dominant)]/40 border border-[var(--color-border)]/5 flex items-center justify-between text-xs"
                    style={{ fontFamily: font.family }}
                  >
                    <span className="text-[var(--color-card-text)] font-bold">{font.sample}</span>
                    <span className="text-[var(--color-accent-fg)] text-xs font-semibold">13:35 (BR)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: FORMAS & BRILHO DOS ELEMENTOS */}
      {activeTab === 'shapes' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          {/* Seletor 1: Arredondamento dos Cantos (Border Radius) */}
          <div className="p-3.5 rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-border)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--color-card-text)] flex items-center gap-1.5">
                <Box className="w-4 h-4 text-[var(--color-accent-fg)]" />
                Arredondamento dos Cantos (Cards & Botões)
              </span>
              <span className="text-xs text-[var(--color-accent-fg)] font-mono font-bold">
                {currentRadius.name}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {RADIUS_OPTIONS.map((opt) => {
                const isSelected = currentRadius.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectRadius(opt)}
                    className={`p-2.5 border text-center transition cursor-pointer flex flex-col items-center justify-between gooey-card-hover gooey-btn ${
                      isSelected
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/40 text-[var(--color-card-text)] shadow-md'
                        : 'border-[var(--color-border)] bg-[var(--color-secondary-elevated)] text-[var(--color-card-text)]/80 hover:border-[var(--color-border)]'
                    }`}
                    style={{ borderRadius: opt.cardRadius }}
                  >
                    <div
                      className="w-10 h-6 border-2 border-[var(--color-accent)]/80 mb-1.5 transition-all"
                      style={{ borderRadius: opt.cardRadius }}
                    />
                    <span className="text-xs font-bold block">{opt.name.split(' ')[0]}</span>
                    <span className="text-xs text-[var(--color-card-text)]/80 block">{opt.cardRadius}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[var(--color-card-text)]/80 leading-relaxed">
              {currentRadius.description}
            </p>
          </div>

          {/* Seletor 2: Intensidade do Brilho Neon (Glow dos Arcos) */}
          <div className="p-3.5 rounded-2xl bg-[var(--color-secondary)] border border-[var(--color-border)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--color-card-text)] flex items-center gap-1.5">
                <SunMedium className="w-4 h-4 text-[var(--color-warning-fg)]" />
                Intensidade de Brilho dos Medidores (Glow)
              </span>
              <span className="text-xs text-[var(--color-warning-fg)] font-mono font-bold">
                {currentGlow.name}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {GLOW_OPTIONS.map((glow) => {
                const isSelected = currentGlow.id === glow.id;
                return (
                  <button
                    key={glow.id}
                    type="button"
                    onClick={() => handleSelectGlow(glow)}
                    className={`p-2.5 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-between gooey-card-hover gooey-btn ${
                      isSelected
                        ? 'border-[var(--color-warning)] bg-[var(--color-warning)]/30 text-[var(--color-card-text)] shadow-md'
                        : 'border-[var(--color-border)] bg-[var(--color-secondary-elevated)] text-[var(--color-card-text)]/80 hover:border-[var(--color-border)]'
                    }`}
                  >
                    {/* Visual Glow Demonstration */}
                    <div className="w-8 h-8 flex items-center justify-center my-1">
                      <div
                        className="w-6 h-6 rounded-full border-2 border-[var(--color-warning)] transition-all duration-300"
                        style={{ filter: glow.filter }}
                      />
                    </div>
                    <span className="text-xs font-bold block">{glow.name.split(' ')[0]}</span>
                    <span className="text-xs text-[var(--color-card-text)]/80 block">{glow.intensity}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[var(--color-card-text)]/80 leading-relaxed">
              {currentGlow.description}
            </p>
          </div>

          {/* Preview Completo ao Vivo */}
          <div className="p-3 rounded-2xl bg-[var(--color-dominant)]/40 border border-[var(--color-border)]/10 space-y-2 gooey-card-hover">
            <span className="text-xs font-bold text-[var(--color-card-text)]/80 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-[var(--color-accent-fg)]" />
              Prévia do Layout Customizado
            </span>
            <div
              className="p-3 border flex items-center justify-between transition-all"
              style={{
                backgroundColor: currentPalette.secondary,
                borderColor: currentPalette.border,
                borderRadius: currentRadius.cardRadius,
                fontFamily: currentFont.family,
              }}
            >
              <div>
                <div className="text-sm font-bold text-[var(--color-card-text)]">Cartão Dinâmico</div>
                <div className="text-xs text-[var(--color-card-text)]/80">
                  Cantos: {currentRadius.cardRadius} · Fonte: {currentFont.name}
                </div>
              </div>
              <button
                type="button"
                className="px-3 py-1.5 font-bold text-xs shadow-md transition gooey-btn"
                style={{
                  backgroundColor: currentPalette.accent,
                  color: currentPalette.accentText,
                  borderRadius: currentRadius.cardRadius,
                  filter: currentGlow.filter,
                }}
              >
                CTA (10%)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
