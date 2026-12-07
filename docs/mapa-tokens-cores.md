# Mapa de tokens de cor

Cores de interface passam pelos tokens definidos em `src/index.css` (variáveis `--color-*`), que o `ThemeSelector` controla via `src/services/theme.ts`.

## Tokens usados
| Token | Uso |
|---|---|
| `--color-dominant` | fundo principal, centro de trilhas |
| `--color-secondary` | superfícies de cards e bordas das trilhas |
| `--color-secondary-elevated` | superfícies elevadas |
| `--color-border` | bordas |
| `--color-text-primary` / `--color-text-secondary` | textos |
| `--color-card-text` | texto sobre cards (criado nesta rodada, definido em `theme.ts`) |
| `--color-accent`, `--color-accent-hover`, `--color-accent-text` | destaques e ações |
| `--color-success`, `--color-warning`, `--color-danger` | estados |

## Mantido com cor fixa (decisão deliberada)
- **Cores de conteúdo do bebê:** escala de cores das fezes em `DiaperModal.tsx` e escala de frescor em `DiaperGaugeView.tsx`.
- **Cores dos badges de categoria** em `FilterModal.tsx`.
- **Cores de arco, brilho e rótulos dos medidores** em `<svg>` (gradientes de progresso, `floodColor`, estrelas e textos). Só as trilhas de fundo passaram a usar tokens.
- **`ThemeSelector.tsx`** fica fora desta mudança e mantém as cores originais.
