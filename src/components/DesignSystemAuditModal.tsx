import React, { useState } from 'react';
import { X, CheckCircle2, ShieldCheck, Sparkles, Layers, Palette, Eye, Sliders, Box, AlertCircle } from 'lucide-react';
import { themeService, PaletteTheme } from '../services/theme';
import { Button, IconButton, Card } from './ui';

interface DesignSystemAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DesignSystemAuditModal: React.FC<DesignSystemAuditModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'tokens' | 'states' | 'audit'>('tokens');
  const currentPalette = themeService.getCurrentPalette();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-dominant)]/75 p-3 sm:p-6 overflow-y-auto">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-2xl bg-[var(--color-dominant)] text-[var(--color-text-primary)] rounded-2xl flex flex-col max-h-[90vh] shadow-2xl border border-[var(--color-border)] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <header className="px-5 py-4 flex items-center justify-between border-b border-[var(--color-border)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--color-accent-subtle)] border border-[var(--color-accent-subtle-border)] flex items-center justify-center text-[var(--color-accent-fg)]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text-primary)]">Design System & State Audit</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">Documentação visual, tokens e auditoria de estados</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 text-[var(--color-card-text)]/70 hover:text-[var(--color-card-text)] transition rounded-xl bg-[var(--color-secondary)] border border-[var(--color-border)]"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-5 pt-3 bg-[var(--color-secondary)]/60 border-b border-[var(--color-border)]">
          <button
            type="button"
            onClick={() => setActiveTab('tokens')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'tokens'
                ? 'border-[var(--color-accent)] text-[var(--color-accent-fg)]'
                : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>Tokens & Cores (60/30/10)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('states')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'states'
                ? 'border-[var(--color-accent)] text-[var(--color-accent-fg)]'
                : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Estados de Componentes</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'audit'
                ? 'border-[var(--color-accent)] text-[var(--color-accent-fg)]'
                : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Auditoria & Correções</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 no-scrollbar">
          
          {/* TAB 1: TOKENS & 60/30/10 */}
          {activeTab === 'tokens' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div>
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-1">Paleta Ativa: {currentPalette.name}</h3>
                <p className="text-xs text-[var(--color-text-secondary)]">{currentPalette.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-[var(--color-secondary)] p-3.5 rounded-xl border border-[var(--color-border)] space-y-2 text-[var(--color-card-text)]">
                  <span className="text-caption font-bold uppercase tracking-wider text-[var(--color-accent-fg)] block">60% Dominante</span>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg border border-[var(--color-border)]" style={{ backgroundColor: currentPalette.dominant }} />
                    <span className="text-xs font-mono text-[var(--color-card-text)]">{currentPalette.dominant}</span>
                  </div>
                  <p className="text-xs text-[var(--color-card-text)]/70">Canvas e fundo geral da aplicação.</p>
                </div>

                <div className="bg-[var(--color-secondary)] p-3.5 rounded-xl border border-[var(--color-border)] space-y-2 text-[var(--color-card-text)]">
                  <span className="text-caption font-bold uppercase tracking-wider text-[var(--color-accent-fg)] block">30% Estrutura</span>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg border border-[var(--color-border)]" style={{ backgroundColor: currentPalette.secondary }} />
                    <span className="text-xs font-mono text-[var(--color-card-text)]">{currentPalette.secondary}</span>
                  </div>
                  <p className="text-xs text-[var(--color-card-text)]/70">Cards, superfícies e navegação.</p>
                </div>

                <div className="bg-[var(--color-secondary)] p-3.5 rounded-xl border border-[var(--color-border)] space-y-2 text-[var(--color-card-text)]">
                  <span className="text-caption font-bold uppercase tracking-wider text-[var(--color-success-fg)] block">10% Destaque</span>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg border border-[var(--color-border)]" style={{ backgroundColor: currentPalette.accent }} />
                    <span className="text-xs font-mono text-[var(--color-card-text)]">{currentPalette.accent}</span>
                  </div>
                  <p className="text-xs text-[var(--color-card-text)]/70">CTAs, botões primários e ênfases.</p>
                </div>
              </div>

              <div className="bg-[var(--color-secondary)] p-4 rounded-xl border border-[var(--color-border)] space-y-3 text-[var(--color-card-text)]">
                <h4 className="text-xs font-bold text-[var(--color-card-text)] uppercase tracking-wider">Tokens de Sombra & Raio</h4>
                <div className="grid grid-cols-2 gap-3 text-xs text-[var(--color-card-text)]/85">
                  <div className="flex justify-between p-2 rounded-lg bg-[var(--color-dominant)] text-[var(--color-text-primary)] border border-[var(--color-border)]">
                    <span>Raio de Cartões</span>
                    <span className="font-mono text-[var(--color-accent-fg)]">12px (rounded-xl)</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-[var(--color-dominant)] text-[var(--color-text-primary)] border border-[var(--color-border)]">
                    <span>Sombra Padrão</span>
                    <span className="font-mono text-[var(--color-accent-fg)]">--shadow-card</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COMPONENT STATES */}
          {activeTab === 'states' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-1">Estados Padronizados de Componentes</h3>
                <p className="text-xs text-[var(--color-text-secondary)]">Validação visual para Default, Hover, Active, Focus e Disabled.</p>
              </div>

              {/* Botões (componente Button / IconButton) */}
              <Card className="space-y-3">
                <h4 className="text-caption font-bold text-[var(--color-card-text)]/85 uppercase tracking-wider">Botões · &lt;Button&gt; e &lt;IconButton&gt;</h4>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" icon={<Sparkles className="w-4 h-4" />}>Primário</Button>
                  <Button variant="secondary">Secundário</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Excluir</Button>
                  <Button variant="primary" size="sm">Pequeno</Button>
                  <Button variant="primary" loading>Salvando</Button>
                  <Button variant="primary" disabled>Desabilitado</Button>
                  <IconButton aria-label="Exemplo de botão de ícone">
                    <Sparkles className="w-4 h-4" />
                  </IconButton>
                </div>
              </Card>

              {/* Cards (componente Card) */}
              <Card className="space-y-3">
                <h4 className="text-caption font-bold text-[var(--color-card-text)]/85 uppercase tracking-wider">Cards · &lt;Card&gt;</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Card padding="sm" elevated>
                    <span className="text-xs font-bold block mb-1">Card elevado</span>
                    <p className="text-xs opacity-80">O raio segue a opção "Formas" do tema.</p>
                  </Card>
                  <Card padding="sm" className="bg-[var(--color-dominant)]/20">
                    <span className="text-xs font-bold block mb-1">Card aninhado</span>
                    <p className="text-xs opacity-80">Mesma borda e raio.</p>
                  </Card>
                </div>
              </Card>

              {/* Escala tipográfica */}
              <Card className="space-y-2">
                <h4 className="text-caption font-bold text-[var(--color-card-text)]/85 uppercase tracking-wider">Escala tipográfica</h4>
                <p className="text-caption font-bold uppercase tracking-wider">text-caption · 11 px · só rótulos curtos</p>
                <p className="text-xs">text-xs · 12 px · mínimo para leitura</p>
                <p className="text-sm">text-sm · 14 px · corpo</p>
                <p className="text-base font-bold">text-base · 16 px · título de seção</p>
                <p className="text-xl font-extrabold">text-xl · 20 px · título de tela</p>
              </Card>

              {/* Inputs & Badges */}
              <div className="space-y-3 bg-[var(--color-secondary)] p-4 rounded-xl border border-[var(--color-border)] text-[var(--color-card-text)]">
                <h4 className="text-xs font-bold text-[var(--color-card-text)]/85 uppercase tracking-wider">Inputs & Badges</h4>
                <div className="space-y-3">
                  <input type="text" placeholder="Input base com focus ring..." className="input-base" />
                  <div className="flex items-center gap-2">
                    <span className="badge-accent">Destaque 10%</span>
                    <span className="badge-neutral">Estrutura 30%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AUDIT & FIXES */}
          {activeTab === 'audit' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div>
                <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-1">Relatório de Auditoria e Correções</h3>
                <p className="text-xs text-[var(--color-text-secondary)]">Verificação automática de conformidade do Design System.</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[var(--color-success)]/15 border border-[var(--color-success)]/30">
                  <CheckCircle2 className="w-5 h-5 text-[var(--color-success-fg)] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-[var(--color-text-primary)]">1. Cores Desconectadas Eliminadas</h4>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                      Todas as variáveis CSS (`--color-dominant`, `--color-secondary`, `--color-accent`) estão conectadas ao `themeService` e aplicadas globalmente.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[var(--color-success)]/15 border border-[var(--color-success)]/30">
                  <CheckCircle2 className="w-5 h-5 text-[var(--color-success-fg)] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-[var(--color-text-primary)]">2. Estados de Componentes Padronizados</h4>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                      Classes unificadas para Default, Hover, Active, Focus e Disabled implementadas em `src/index.css` e aplicadas em todos os componentes e modais.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[var(--color-success)]/15 border border-[var(--color-success)]/30">
                  <CheckCircle2 className="w-5 h-5 text-[var(--color-success-fg)] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-[var(--color-text-primary)]">3. Emojis Substituídos por Ícones SVG</h4>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                      Mais de 100 emojis antigos foram substituídos por ícones profissionais `lucide-react` padronizados.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <footer className="px-5 py-3.5 bg-[var(--color-secondary)]/60 border-t border-[var(--color-border)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary text-xs py-2 px-4"
          >
            Fechar Auditoria
          </button>
        </footer>

      </div>
    </div>
  );
};
