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
npm test          # testes automatizados (Vitest)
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
- `npm test` (Vitest).
- `tools/visual-regression/`: captura 19 telas em 2 paletas com relógio congelado e compara pixel a pixel; também detecta texto cortado (`overflow.py`) e contraste baixo (`contrast.py`). Ver o README da pasta.
- Mudanças entram por pull request, com captura antes/depois quando afetam a interface.

## Pendências

### Quebra do layout no timer do ruído branco

- No momento em que escolhe um dos tempo o de '60m' quebra o layout e fica pra fora do card (player principal)do que esta tocando

### Dados do header mockados

- O header que simula as infos de um mobile estão mockados? verificar quais daquelas infos são necessárias para o app e quais foram criadas para simular um mobile

### Vídeos dos mascotes mais imersivos

- Hoje os vídeos abrem como algo à parte do app (tela cheia, fundo preto). A ideia é que aconteçam **dentro do ambiente do app**, com a identidade visual e a interface ao redor.
- Exemplo: no vídeo da escolha, em vez da corujinha sorrir num fundo branco, ela deveria aparecer no fundo do próprio app e sorrir ali, como se estivesse dentro dele, e não um vídeo que rolou depois de um gatilho.

**Protótipo (10/12/2026):** [`docs/prototipos/prototipo-coruja.html`](docs/prototipos/prototipo-coruja.html) (abrir no Chrome/Edge) e [imagem dos dois modelos](docs/prototipos/prototipo-coruja-modelos.png). Usa a risada real com o fundo removido (vídeo WebM com transparência), sobre as cores da paleta.

Duas opções para decidir:

| | Modelo A · Cena sobre o app | Modelo B · Dentro da etapa |
|---|---|---|
| Quando | Ao tocar em **Continuar** | No momento em que o avatar é **escolhido** |
| O que acontece | A coruja sai do próprio cartão, cresce no centro com o onboarding esmaecido atrás, ri (brilho, confete e balão sincronizados com a risada) e volta para o cartão; então entra a próxima etapa | A coruja fica num círculo no topo da etapa e reage ali mesmo (ri, o círculo brilha, aparece um balão); depois fica parada no círculo |
| Fluxo | Interrompe por ~8 s (momento de destaque) | Não cobre a tela; Continuar segue direto |
| Sensação | Mais cinematográfico | Personagem "morando" no app; cada mascote reage ao ser escolhido |

Também dá para combinar: reação do B na escolha e cena do A só no final do onboarding (família de corujas).

**Técnica e limites:**
- Fundo removido quadro a quadro (rembg, modelo isnet-general-use) e vídeo em WebM VP9 com canal alfa: toca no Chrome/Edge/Android (onde roda o app da Play Store). Safari/iPhone precisam de HEVC com alfa ou de uma imagem no lugar.
- A interface reage no momento da risada lendo o tempo do vídeo (`timeupdate`; risada entre 1,5 s e 5,2 s).
- As asas encostam nas bordas do vídeo original e saem cortadas; no protótipo as laterais foram suavizadas.

**Como gerar os próximos vídeos:** fundo liso (verde ou cor sólida, sem cenário), câmera parada, mascote centralizado e **menor que o quadro** (sem encostar nas bordas), começo e fim na mesma pose neutra do avatar, trechos curtos de 2 a 5 s, um por ação (ex.: parado em loop, escolhido/risada, despedida).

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

**Catálogo de cores (atualizado em 09/12/2026): 13 cores.** `#fff9f0` creme claro, `#fef0dd` creme, `#f8d8c1` pêssego, `#d0bcac` areia, `#f7a724` mel, `#ea4f88` rosa, `#b82975` framboesa, `#84c97a` folha, `#269991` turquesa, `#1d646c` petróleo, `#002d37` petróleo escuro, `#461c0c` café e `#5c5c5c` grafite.

Decisões de 09/12/2026:
- As versões escuras usam **somente as 13 cores do catálogo** (nenhum tom novo).
- Entram as paletas **5. Creme & Framboesa** e **6. Creme, Petróleo & Folha**.
- A **Minimal Dark** fica, como opção extra fora do catálogo.

| Família | Modo claro | Modo escuro (só catálogo) |
|---|---|---|
| 1. Creme & Petróleo | fundo `#fef0dd`, cards `#1d646c`, botões `#f7a724` | **"Noturno Acolhedor"**: fundo `#002d37`, cards `#1d646c`, botões `#f7a724` |
| 2. Pêssego & Dupla Afetiva | fundo `#f8d8c1`, cards `#269991`, botões `#ea4f88` | fundo `#461c0c`, cards `#1d646c`, texto `#f8d8c1`, botões `#ea4f88` com texto `#461c0c` |
| 3. Areia & Café | fundo `#fef0dd`, cards `#d0bcac`, botões `#269991` | fundo `#461c0c`, cards `#5c5c5c`, texto `#fef0dd`, botões `#269991` com texto `#461c0c` |
| 5. Creme & Framboesa | fundo `#fff9f0`, cards `#84c97a`, botões `#b82975` | fundo `#002d37`, cards `#5c5c5c`, texto `#fff9f0`, botões `#ea4f88` com texto `#002d37` |
| 6. Creme, Petróleo & Folha | fundo `#fff9f0`, cards `#1d646c`, botões `#84c97a` | fundo `#002d37`, cards `#1d646c`, texto `#fff9f0`, botões `#84c97a` |
| Minimal Dark (fora do catálogo) | precisa de versão clara | atual |
| Paleta personalizada | um modo só, conforme as cores escolhidas | — |

Contraste (WCAG) das versões escuras: texto principal entre 10,9 e 14,0:1; texto dos cards entre 5,96 e 6,49:1. Nos botões rosa e turquesa, o máximo que o catálogo permite mantendo a cor de destaque é cerca de 4,2:1 (acima de 3:1, abaixo do ideal de 4,5:1 para texto pequeno; o Pêssego claro atual tem 3,13:1). Na paleta 6 clara, o botão verde-folha contra o fundo creme tem 1,89:1; o texto dentro dele é legível (7,42:1), mas o contorno precisa de borda ou sombra.

Por que resolve: no modo Automático, o app declara `color-scheme: light dark` e troca a paleta quando o celular muda de modo. Segundo a Samsung, quando o site tem modo escuro próprio, o Samsung Internet aplica o do site em vez do algoritmo dele. No modo Claro fixo, o app declara `only light`, que é a saída documentada do Chrome.

Limites: com o modo Claro fixo e o celular em modo escuro, o Samsung Internet ainda pode escurecer a página; para esse caso, mostrar uma dica no app de como desligar. Componentes que hoje dependem de `isDark` precisam ser revisados.

Plano de implementação:
- [x] `theme.ts`: cada paleta com os papéis do modo claro e do modo escuro, só com cores do catálogo; unir Creme & Petróleo e Noturno Acolhedor numa família.
- [x] Preferência de modo (Claro, Escuro, Automático) no seletor de tema, com Automático como padrão.
- [x] `color-scheme` (meta e CSS) e `theme-color` conforme o modo efetivo; ouvir a mudança de modo do celular.
- [x] Paletas 5 e 6 nos dois modos; versão clara do Minimal Dark; paleta personalizada com um modo só.
- [x] Revisar componentes que usam `isDark` e a barra de status.
- [x] Botão principal com contorno quando o CTA quase some no fundo (Creme, Petróleo & Folha no modo claro).
- [ ] Regressão visual cobrindo os dois modos de cada paleta.
- [ ] Testar no Samsung Internet e no Chrome com modo escuro, e no app instalado (TWA), num Android real.

### Fase 3 de UX
- [x] **Modo claro e escuro por paleta** (ver "Cores diferentes no celular", acima). Fazer antes do item de contraste, porque redefine os papéis das cores.
- [ ] **Contraste das paletas claras antigas (cores da própria paleta):** em Pêssego & Dupla Afetiva e Areia Orgânica & Café o texto dos cards e do botão fica perto de 3,1:1; o botão mel do Creme & Petróleo quase some no creme (1,8:1). Avaliar junto com o item abaixo.
- [x] **Contraste das cores da paleta como texto** (feito: `--color-accent-fg` e equivalentes de status, calculados por superfície; ícones claros escurecem só em superfície clara; texto abaixo de 3:1 caiu de 105 para 24 casos na auditoria): laranja, verde e amarelo sobre creme ou teal ficam entre 1,6 e 2,7 (WCAG). Possível solução: tokens de "texto de destaque" calculados para contraste mínimo. Incluir os ícones da playlist de ruído branco, que usam tons claros fixos (`text-sky-300`, `text-violet-300` etc., em `whiteNoiseAudio.ts`) e tendem a ficar fracos na paleta clara.
- [x] **Código sem uso:** removidos 53 blocos de CSS sem uso (`btn-*`, `card-*`, `input-base`, `badge-*`, `theme-*`, `animate-caret`), as funções de "minutos personalizados" de `BreastfeedingGaugeView` e `SleepGaugeView` e o `DesignSystemAuditModal`.
- [x] **Dependências não usadas:** removidas `express`, `@types/express`, `@google/genai`, `dotenv`, `tsx` e `autoprefixer`.
- [x] **Scripts de regressão visual:** pular o onboarding no primeiro acesso.
- [x] Migrar `Selector` e `TextArea` restantes do `antd-mobile` para componentes próprios (`ui/ChoiceChips` e `ui/TextArea`; `antd-mobile` removido).
- [x] Indicador global de atividade em andamento e rascunhos (Zeigarnik): selo acima da barra inferior fora do Início; observações de Sono, Amamentação, Fralda e Refeição guardadas como rascunho, com selo "Rascunho" no seletor de atividade.

### Produto e infraestrutura
- [ ] **Backend real:** integrar a API (FastAPI da branch `bd_feat`) atrás da interface de `services/api.ts`.
- [ ] **Autenticação:** hoje o JWT é gerado no cliente e a senha não é verificada. Precisa de autenticação no servidor antes de usuários reais.
- [ ] **Dados sensíveis:** os registros do bebê ficam sem criptografia no `localStorage`.
- [x] **Testes automatizados no repositório:** Vitest (`npm test`), 53 testes em `brazilTime`, `reminders`, `utils/number`, `utils/activityHints`, fila do `syncService`, sessão ativa, rascunhos e contraste/paletas do tema.
- [x] Renomear o pacote (`package.json` agora usa `baby-john`).
- [ ] Validar teclado numérico e áreas de toque num Android real.
