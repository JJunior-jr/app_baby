# Vídeos dos mascotes

Vídeos que tocam no onboarding conforme o avatar escolhido.

| Momento | Quando toca |
|---|---|
| `afterChoice` | o usuário escolhe o avatar e toca em "Continuar" (uma vez por avatar) |
| `onboardingEnd` | o usuário conclui o onboarding |

**Adicionar o vídeo de um mascote:** copie o `.mp4` (e, se quiser, um `.jpg` de capa) para esta pasta
e preencha `videos` na linha do mascote em `src/config/kidAvatars.ts`. Um teste avisa se o arquivo não existir.

**Formato:** MP4 H.264 + AAC, 720p, com `+faststart`. Exemplo de conversão:

```
ffmpeg -i original.mp4 -vf scale=720:-2 -c:v libx264 -crf 26 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart saida.mp4
```

(use `scale=1280:-2` para vídeo na horizontal)
