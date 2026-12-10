# Avatares "kid"

Imagens que o usuário escolhe como avatar no onboarding e no perfil.

- **Trocar uma imagem:** substitua o arquivo mantendo o mesmo nome (512 × 512 px, WebP).
- **Adicionar ou remover:** edite a lista em `src/config/kidAvatars.ts`.
- **Gerar a partir dos originais** (PNG em retrato): ajuste o recorte em
  `tools/avatars/kids.json` e rode
  `python3 tools/avatars/preparar_avatares.py <pasta-dos-originais>`.

Originais: pasta `baby_john_mascotes` (arquivos `*_kid.png`).
