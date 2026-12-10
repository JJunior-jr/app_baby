"""Gera os avatares 'kid' do app a partir das imagens originais.

Uso:
    python3 tools/avatars/preparar_avatares.py <pasta-com-os-originais>

Lê tools/avatars/kids.json (arquivo de origem, nome de saída e recorte de cada
avatar), recorta um quadrado em volta do rosto, reduz para size_px e grava em
public/avatars/kids/ como WebP. Requer Pillow (pip install pillow).
"""
import json
import sys
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
CONFIG = Path(__file__).with_name("kids.json")
SAIDA = RAIZ / "public" / "avatars" / "kids"


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    origem = Path(sys.argv[1])
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    lado_px = cfg["size_px"]
    SAIDA.mkdir(parents=True, exist_ok=True)
    for item in cfg["items"]:
        img = Image.open(origem / item["source"]).convert("RGB")
        w, h = img.size
        lado = int(w * item["size"])
        x = int(w * item["cx"] - lado / 2)
        y = int(h * item["cy"] - lado / 2)
        x = max(0, min(x, w - lado))
        y = max(0, min(y, h - lado))
        recorte = img.crop((x, y, x + lado, y + lado)).resize((lado_px, lado_px), Image.LANCZOS)
        destino = SAIDA / item["out"]
        recorte.save(destino, "WEBP", quality=82, method=6)
        print(f"{item['source']:>18} -> {destino.relative_to(RAIZ)} ({destino.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
