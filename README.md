# Baby John · Diário do Bebê

Aplicativo mobile para registrar e acompanhar a rotina do bebê: sono, amamentação, mamadeira, fraldas, refeições, rotinas, saúde e lembretes. É um PWA pensado para ser publicado na Play Store via TWA (Trusted Web Activity) e também acessado por URL.

> **Estado atual:** protótipo funcional. Os dados ficam no navegador (`localStorage`); a camada `services/api.ts` simula o backend e a autenticação JWT é gerada no próprio cliente. Ver [Pendências](#pendências).

## Funcionalidades

- **Início:** medidores de sono, amamentação e fraldas, com atalhos de registro rápido e visão em lista.
- **Diário:** linha do tempo por dia, resumo do bebê, filtros e calendário.
- **Rotinas:** agendamentos diários com progresso.
- **Insights** e **Saúde:** indicadores, medições, consultas e vacinas.
- **Registro:** sono, amamentação (peito com timer e mamadeira), fralda (inclusive em um toque), refeição e atividades personalizadas.
- **Lembretes e notificações:** intervalos por atividade.
- **Calendário:** exportação para Google, Outlook e calendário do celular (`.ics`).
- **Família:** álbuns de fotos e convites por token.
- **Personalização:** paletas 60/30/10, tipografia e formas (raio), com modo claro e escuro.
- **Offline:** fila de sincronização local e service worker.
- **Onboarding** e checklist de ativação.

## Stack

| Camada | Tecnologia |
|---|---|
| UI | React 19, TypeScript, Vite 6 |
| Estilo | Tailwind CSS v4 (`@tailwindcss/vite`), tokens CSS de tema |
| Estado | Zustand |
| Ícones e animação | Lucide React, Motion |
| Componentes | Componentes próprios em `src/components/ui`; `antd-mobile` ainda usado em alguns campos |
| Fontes | `@fontsource` (hospedadas no app, funcionam offline) |
| PWA | `public/manifest.json`, `public/sw.js` |

A branch `bd_feat` contém uma reorganização em `frontend/` e `backend/` (FastAPI, PostgreSQL e Docker) que **não** está integrada à `main`.

## Como rodar

Requisitos: Node.js 20 ou superior.

```bash
npm install
npm run dev       # http://localhost:3000
npm run lint      # checagem de tipos (tsc --noEmit)
npm run build     # gera dist/
npm run preview   # serve o build
```

Variáveis de ambiente: copie `.env.example` para `.env`.

## Estrutura

```
src/
  App.tsx                 # layout, navegação e registro de modais
  main.tsx, fonts.ts      # entrada e fontes
  index.css               # tokens de tema, escala tipográfica (@theme) e utilitários
  components/
    ui/                   # Button, IconButton, Card (design system)
    modals/               # modais de registro e configuração
      calendar-sync/      # abas do modal de calendário
    *Screen.tsx           # telas (Início, Diário, Rotinas, Insights, Saúde)
    *GaugeView.tsx        # medidores do Início
  services/               # store (Zustand), api simulada, tema, toasts, sync, lembretes
  utils/                  # números tolerantes, sugestões do histórico, nome do bebê
  types/
docs/
  mapa-tokens-cores.md    # mapeamento de cores para tokens
tools/
  visual-regression/      # capturas, diff de pixels, texto cortado e contraste
```

## Design system

- **Cores:** sempre por tokens (`var(--color-dominant)`, `--color-secondary`, `--color-accent`, `--color-text-primary`, `--color-card-text` etc.). Ver `docs/mapa-tokens-cores.md`.
- **Componentes:** `Button` (`primary`, `secondary`, `ghost`, `danger`; tamanhos `lg`, `md`, `sm`), `IconButton` (área de toque de 44 px) e `Card` (raio do tema).
- **Tipografia:** mínimo de 11 px para rótulos curtos (`text-caption`) e 12 px para leitura (`text-xs`).
- **Toque:** área mínima de 44×44 px; a classe `touch-target` amplia a área sem mudar o visual.
- **Feedback:** toast global (`services/toastStore.ts`) com ação, como "Desfazer" e "Tentar de novo".

## Qualidade

- `npm run lint` (TypeScript).
- `tools/visual-regression/`: captura 19 telas em 2 paletas com relógio congelado e compara pixel a pixel; também detecta texto cortado (`overflow.py`) e contraste baixo (`contrast.py`). Ver o README da pasta.
- Mudanças entram por pull request, com captura antes/depois quando afetam a interface.

## Pendências

### Layout em paisagem (rotação do celular)
Fica para quando todas as telas estiverem prontas. Diagnóstico de 08/12/2026, em 844×390:

- No Diário, só cerca de 36% da altura sobra para o conteúdo (cerca de 12% com a barra do navegador). As faixas fixas somam cerca de 245 px: barra de status simulada (40 px), filtros (~45 px), dias da semana (~80 px) e navegação inferior flutuante (78 px).
- A folha "Registrar atividade" fica cortada e não rola: Xixi, Cocô, Ambos e "Comeu" ficam inacessíveis.
- O Início (medidor) não rola: o arco é cortado e "Configurar Horário Manualmente" fica sob os atalhos.
- A barra Sono/Mamadas/Fraldas do Diário fica escondida sob a navegação.
- A largura é limitada a 576 px; sobram cerca de 270 px vazios de cada lado.
- O `manifest.json` já declara `"orientation": "portrait"`.

Decisões em aberto:
- [ ] Travar em retrato (garantir no TWA) e corrigir só o que fica inacessível, **ou** suportar paisagem de verdade (faixas compactas e duas colunas).
- [ ] Remover a barra de status simulada (40 px), que repete a do celular.

### Cores diferentes no celular (paletas claras) — causa confirmada
Relatado em 09/12/2026, testando pelo **Samsung Internet** no celular (via túnel ngrok): as paletas **Creme Suave & Petróleo** e **Pêssego & Dupla Afetiva** não aparecem com as cores definidas. No computador aparecem corretas.

- **Causa confirmada por print:** o "modo escuro" do Samsung Internet recolore sites que não têm tema escuro próprio. No print, os hexadecimais estão certos, mas as cores aparecem invertidas: `#1d646c` e `#002d37` (escuros) viram ciano claro, e o fundo creme `#fef0dd` vira marrom-escuro. A simulação do mesmo efeito no Chrome reproduz o resultado. As paletas escuras quase não mudam; por isso o problema aparece só nas claras (Creme, Pêssego e Areia & Café).
- **O app não declara `color-scheme`** e a `theme-color` é fixa em `#0c0d16`.
- **Limite importante:** segundo o próprio suporte da Samsung, não há um jeito garantido de o site desligar esse modo. Declarar `<meta name="color-scheme" content="light dark">` funciona a partir de certas versões e configurações do navegador, mas há relatos de que nem sempre resolve. O usuário pode desligar em Configurações → Labs → "Usar tema escuro do site" ou em "Forçar modo escuro em conteúdo da web".
- **No app instalado pela Play Store (TWA) o cenário é outro:** o TWA usa o Chrome, não o Samsung Internet, então o teste definitivo deve ser feito no app instalado.

**Caminho escolhido (09/12/2026): modo claro e escuro dentro de cada paleta.**
Em vez de depender do navegador respeitar a vontade do site, o app passa a ter o próprio modo escuro. O usuário escolhe a **paleta** e, separado, o **modo**: Claro, Escuro ou Automático (segue o celular). Cada paleta mantém as mesmas cores base nos mesmos papéis (60% fundo, 30% cards, 10% botões); só o fundo ganha um tom ajustado de leve onde a paleta não tem um escuro adequado.

| Família | Modo claro (atual) | Modo escuro (proposta) |
|---|---|---|
| Creme & Petróleo | fundo `#fef0dd`, cards `#1d646c`, botões `#f7a724` | **já existe como "Noturno Acolhedor"**: fundo `#002d37`, cards `#1d646c`, botões `#f7a724` |
| Pêssego & Dupla Afetiva | fundo `#f8d8c1`, cards `#269991`, botões `#ea4f88` | fundo `#2e1208` (café escurecido), cards `#1d646c`, textos `#f8d8c1`, botões `#ea4f88` |
| Areia & Café | fundo `#fef0dd`, cards `#d0bcac`, botões `#269991` | fundo `#2e1208`, cards `#461c0c`, textos `#fef0dd`, botões `#269991` |
| Minimal Dark | precisa de versão clara | atual |
| Paleta personalizada | precisa dos dois modos | precisa dos dois modos |

As versões escuras propostas passam em todos os critérios de contraste (WCAG): texto principal acima de 12:1; botão contra o fundo acima de 4,9:1, contra 1,78:1 no Creme claro atual. Prévia aplicada no app em 09/12/2026.

Por que resolve: no modo Automático, o app declara `color-scheme: light dark` e troca a paleta quando o celular muda de modo. Segundo a Samsung, quando o site tem modo escuro próprio, o Samsung Internet aplica o do site em vez do algoritmo dele. No modo Claro fixo, o app declara `only light`, que é a saída documentada do Chrome.

Limites: com o modo Claro fixo e o celular em modo escuro, o Samsung Internet ainda pode escurecer a página; para esse caso, mostrar uma dica no app de como desligar. Componentes que hoje dependem de `isDark` precisam ser revisados.

Plano de implementação:
- [ ] `theme.ts`: cada paleta com os papéis do modo claro e do modo escuro, a partir das mesmas cores base; unir Creme & Petróleo e Noturno Acolhedor numa família.
- [ ] Preferência de modo (Claro, Escuro, Automático) no seletor de tema, com Automático como padrão.
- [ ] `color-scheme` (meta e CSS) e `theme-color` conforme o modo efetivo; ouvir a mudança de modo do celular.
- [ ] Versão clara do Minimal Dark e os dois modos na paleta personalizada.
- [ ] Revisar componentes que usam `isDark` e a barra de status.
- [ ] Regressão visual cobrindo os dois modos de cada paleta.
- [ ] Testar no Samsung Internet e no Chrome com modo escuro, e no app instalado (TWA), num Android real.

### Fase 3 de UX
- [ ] **Modo claro e escuro por paleta** (ver "Cores diferentes no celular", acima). Fazer antes do item de contraste, porque redefine os papéis das cores.
- [ ] **Contraste das cores da paleta como texto:** laranja, verde e amarelo sobre creme ou teal ficam entre 1,6 e 2,7 (WCAG). Possível solução: tokens de "texto de destaque" calculados para contraste mínimo. Incluir os ícones da playlist de ruído branco, que usam tons claros fixos (`text-sky-300`, `text-violet-300` etc., em `whiteNoiseAudio.ts`) e tendem a ficar fracos na paleta clara.
- [ ] **Código sem uso:** classes CSS `btn-*`, `card-*`, `input-base` e `badge-*`; funções de "minutos personalizados" em `BreastfeedingGaugeView` e `SleepGaugeView`; `DesignSystemAuditModal`, que nenhuma tela abre.
- [ ] **Dependências não usadas:** `express`, `@google/genai`, `dotenv` e `tsx`.
- [ ] **Scripts de regressão visual:** pular o onboarding no primeiro acesso.
- [ ] Migrar `Selector` e `TextArea` restantes do `antd-mobile` para componentes próprios.
- [ ] Indicador global de atividade em andamento e rascunhos (Zeigarnik).

### Produto e infraestrutura
- [ ] **Backend real:** integrar a API (FastAPI da branch `bd_feat`) atrás da interface de `services/api.ts`.
- [ ] **Autenticação:** hoje o JWT é gerado no cliente e a senha não é verificada. Precisa de autenticação no servidor antes de usuários reais.
- [ ] **Dados sensíveis:** os registros do bebê ficam sem criptografia no `localStorage`.
- [ ] **Testes automatizados no repositório:** começar por `brazilTime.ts`, `reminders.ts`, `utils/` e a fila do `syncService`.
- [ ] Renomear o pacote (`package.json` ainda usa `react-example`).
- [ ] Validar teclado numérico e áreas de toque num Android real.
