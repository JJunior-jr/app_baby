# Regressão visual

Captura 19 telas em 2 paletas com relógio congelado, animações desligadas e o onboarding marcado como concluído (bebê "John"), e compara pixel a pixel. Também há `overflow.py` (texto cortado) e `contrast.py` (contraste WCAG).

Use `ONLY=diario,saude` para capturar só algumas telas.

```bash
npm run build && npx vite preview --port 4200 &
python3 tools/visual-regression/capture.py 4200 /tmp/vr/ref    # na branch base
python3 tools/visual-regression/capture.py 4200 /tmp/vr/novo   # na branch alterada
python3 tools/visual-regression/diff.py /tmp/vr/ref /tmp/vr/novo /tmp/vr/diff
```

O `diff.py` lista a porcentagem de pixels diferentes por tela e salva, para cada tela alterada,
uma imagem com três quadros: antes, depois e as diferenças em vermelho.

Requisitos: Python 3, `playwright` e `Pillow`, e o Chrome em `/usr/bin/google-chrome`.
