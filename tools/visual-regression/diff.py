"""Compara duas pastas de capturas. Uso: python3 diff.py <ref> <novo> <saida>"""
import sys, os
from PIL import Image, ImageChops
ref, new, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
rows=[]
for f in sorted(os.listdir(ref)):
    a=Image.open(f"{ref}/{f}").convert("RGB")
    if not os.path.exists(f"{new}/{f}"): rows.append((f,"FALTA",0)); continue
    b=Image.open(f"{new}/{f}").convert("RGB")
    if a.size!=b.size: rows.append((f,"TAMANHO",100)); continue
    d=ImageChops.difference(a,b).convert("L").point(lambda v:255 if v>24 else 0)
    pct=100*sum(d.histogram()[255:])/(a.size[0]*a.size[1])
    if pct>0:
        red=Image.new("RGB",a.size,(255,0,0)); hi=Image.composite(red,b,d)
        s=Image.new("RGB",(a.size[0]*3,a.size[1])); s.paste(a,(0,0)); s.paste(b,(a.size[0],0)); s.paste(hi,(a.size[0]*2,0)); s.save(f"{out}/{f}")
    rows.append((f,"ok" if pct==0 else "DIFERENTE",pct))
for f,st,p in rows: print(f"{p:6.2f}%  {st:9}  {f}")
