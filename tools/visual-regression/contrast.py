"""Lista textos com contraste baixo (WCAG) em cada tela e paleta.
Uso: python3 contrast.py <porta> [limite]   (limite padrão: 3.0)
Considera a cor do texto (com opacidade) sobre o primeiro fundo opaco
encontrado subindo na árvore. Ignora textos com sombra/gradiente de fundo."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
from capture import screens, FIXED, NOANIM, SEED
LIMIT = float(sys.argv[2]) if len(sys.argv) > 2 else 3.0
JS = r"""(limit) => {
  const parse = c => { const m=c.match(/rgba?\(([^)]+)\)/); if(!m) return null; const p=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; };
  const lum = ({r,g,b}) => { const f=v=>{v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}; return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b); };
  const blend = (fg,bg) => ({r:fg.r*fg.a+bg.r*(1-fg.a), g:fg.g*fg.a+bg.g*(1-fg.a), b:fg.b*fg.a+bg.b*(1-fg.a), a:1});
  const bgOf = el => { const layers=[]; let e=el; while(e){ const s=getComputedStyle(e); if(s.backgroundImage!=='none') return null; const c=parse(s.backgroundColor); if(c&&c.a>0){ layers.push(c); if(c.a>=0.99) break; } e=e.parentElement; }
    let acc={r:255,g:255,b:255,a:1}; if(!e){ const bc=parse(getComputedStyle(document.body).backgroundColor); if(bc) acc=bc; }
    for(let i=layers.length-1;i>=0;i--) acc=blend(layers[i],acc); return acc; };
  const opacityOf = el => { let o=1,e=el; while(e){ o*=parseFloat(getComputedStyle(e).opacity); e=e.parentElement;} return o; };
  const out=[];
  for (const el of document.querySelectorAll('body *')) {
    const own=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();
    if(!own) continue;
    const st=getComputedStyle(el); if(st.visibility==='hidden'||st.display==='none') continue;
    const r=el.getBoundingClientRect(); if(!r.width||!r.height||r.bottom<0||r.top>innerHeight) continue;
    if(el.closest('[aria-hidden="true"],[disabled]')) continue;
    const cx=Math.min(Math.max(r.left+Math.min(r.width,40)/2,1),innerWidth-1), cy=Math.min(Math.max(r.top+r.height/2,1),innerHeight-1);
    const hit=document.elementFromPoint(cx,cy); if(!hit||!(el.contains(hit)||hit.contains(el))) continue;
    const fg=parse(st.color); const bg=bgOf(el); if(!fg||!bg) continue;
    const op=opacityOf(el); if(op<0.3) continue;
    const c=blend({...fg,a:fg.a*op},bg);
    const L1=lum(c),L2=lum(bg); const ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
    if(ratio<limit) out.push({t:own.slice(0,30),ratio:Math.round(ratio*100)/100,cls:(el.className||'').toString().match(/text-\[var\(--[a-z-]+\)\][\/\d]*/g)});
  }
  return out;
}"""
port = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
    for pal in ["creme-petroleo", "noturno-acolhedor"]:
        ctx = b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        pg = ctx.new_page(); pg.clock.install(time=FIXED)
        pg.goto(f"http://127.0.0.1:{port}/"); pg.wait_for_timeout(800)
        pg.evaluate(SEED); pg.evaluate(f"localStorage.setItem('baby_john_palette_theme_id','{pal}')")
        for name, go in screens(pg):
            if only and name not in only: continue
            try:
                pg.reload(); pg.add_style_tag(content=NOANIM); pg.wait_for_timeout(1100); go(); pg.wait_for_timeout(700)
                res = pg.evaluate(JS, LIMIT)
                print(f"{pal}__{name}\t{len(res)}\t" + " | ".join(f"{r['t']} ({r['ratio']}) {r['cls'] or ''}" for r in res)[:900])
            except Exception as e:
                print(f"{pal}__{name}\tFALHA\t{str(e).splitlines()[0]}")
        ctx.close()
    b.close()
