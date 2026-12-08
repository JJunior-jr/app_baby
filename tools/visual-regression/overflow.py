"""Conta textos que transbordam ou são cortados em cada tela.
Uso: python3 overflow.py <porta>   (imprime uma linha por tela/paleta)"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
from capture import screens, FIXED, NOANIM, SEED
JS = """() => {
  const res=[];
  for (const e of document.querySelectorAll('body *')) {
    const st=getComputedStyle(e); if (st.display==='none'||st.visibility==='hidden') continue;
    const r=e.getBoundingClientRect(); if (!r.width||!r.height||r.bottom<0||r.top>innerHeight) continue;
    const hasText=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    if (!hasText) continue;
    if (['auto','scroll'].includes(st.overflowX)) continue;
    const cut = e.scrollWidth > e.clientWidth + 1 || (st.webkitLineClamp!=='none' && e.scrollHeight > e.clientHeight + 1);
    if (cut) res.push(e.textContent.trim().replace(/\\s+/g,' ').slice(0,28));
  }
  return res;
}"""
port = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for pal in ["creme-petroleo", "noturno-acolhedor"]:
        ctx = b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR")
        pg = ctx.new_page(); pg.clock.install(time=FIXED)
        pg.goto(f"http://127.0.0.1:{port}/"); pg.wait_for_timeout(800)
        pg.evaluate(SEED); pg.evaluate(f"localStorage.setItem('baby_john_palette_theme_id','{pal}')")
        for name, go in screens(pg):
            try:
                pg.reload(); pg.add_style_tag(content=NOANIM); pg.wait_for_timeout(1200); go(); pg.wait_for_timeout(800)
                cut = pg.evaluate(JS); print(f"{pal}__{name}\t{len(cut)}\t{' | '.join(sorted(set(cut)))[:300]}")
            except Exception as e:
                print(f"{pal}__{name}\tFALHA\t{str(e).splitlines()[0]}")
        ctx.close()
    b.close()
