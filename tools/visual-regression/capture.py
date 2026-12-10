"""Captura telas do app com relógio congelado, animações desligadas e onboarding concluído.
Uso: python3 capture.py <porta> <pasta_saida>"""
import sys, os, re, datetime
from playwright.sync_api import sync_playwright
FIXED = datetime.datetime(2026, 12, 7, 21, 0, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=-3)))
NOANIM = "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}"
SEED = """(()=>{const k='baby_john_activities_v2';const l=JSON.parse(localStorage.getItem(k)||'[]');l.slice(0,4).forEach((a,i)=>{a.dateStr='2026-12-07';a.timestamp='2026-12-07T1'+i+':00:00';a.timeStr='1'+i+':00'});localStorage.setItem(k,JSON.stringify(l));
localStorage.setItem('baby_john_onboarding_v1',JSON.stringify({status:'completed',currentStep:0,userName:'Ana',relationship:'mae',babyName:'John',babyBirthDate:'2026-08-07',babyGender:'masculino',focusAreas:['sono','amamentacao'],firstVictoryDone:true}));})()"""
def screens(pg):
    tab = lambda n: pg.get_by_label(n, exact=True).first.click()
    def lista():
        tab("Início"); pg.wait_for_timeout(500)
        if pg.locator("[title=\"Abrir Menu Lateral de Configurações\"]:visible").count() == 0:
            pg.locator("button[title=\"Alternar para visão em lista\"]:visible").first.click(); pg.wait_for_timeout(500)
    yield "inicio", lambda: tab("Início")
    yield "diario", lambda: tab("Diário")
    yield "rotinas", lambda: tab("Rotinas")
    yield "insights", lambda: tab("Insights")
    yield "saude", lambda: tab("Saúde")
    yield "folha-registro", lambda: (tab("Diário"), pg.wait_for_timeout(500), pg.get_by_label("Registrar nova atividade").click())
    yield "editar-atividade", lambda: (tab("Diário"), pg.wait_for_timeout(500), pg.get_by_label("Mais opções").first.click(), pg.wait_for_timeout(200), pg.get_by_role("button", name="Editar").first.click())
    def sheet(item):
        tab("Diário"); pg.wait_for_timeout(500); pg.get_by_label("Registrar nova atividade").click(); pg.wait_for_timeout(400)
        pg.get_by_role("button", name=item, exact=True).first.click()
    yield "modal-sono", lambda: sheet("Sono")
    yield "modal-amamentacao", lambda: sheet("Amamentação")
    yield "modal-fralda", lambda: pg.get_by_label("Diário", exact=True).first.click() or pg.wait_for_timeout(500) or pg.get_by_label("Registrar nova atividade").click() or pg.wait_for_timeout(400) or pg.get_by_label("Fralda: registrar com detalhes").click()
    yield "modal-refeicao", lambda: sheet("Comeu")
    yield "drawer-formula", lambda: (lista(), pg.locator("[title=\"Escolher fórmula em drawer\"]:visible, [aria-label=\"Escolher fórmula em drawer\"]:visible").first.click())
    def abrir_item(item):
        # O menu de Configurações é um acordeão: abre as seções até o item ficar visível.
        alvo = pg.get_by_text(item, exact=True)
        for secao in ["Central & Alertas", "Aparência", "Sistema", "Família & Pacotes"]:
            if alvo.count() and alvo.first.is_visible(): break
            cab = pg.get_by_text(re.compile("^" + re.escape(secao) + "$", re.I))
            if cab.count(): cab.first.click(); pg.wait_for_timeout(350)
        alvo.first.click()
    def menu(item=None):
        lista(); pg.locator("[title=\"Abrir Menu Lateral de Configurações\"]:visible").first.click(); pg.wait_for_timeout(500)
        if item: abrir_item(item)
    yield "configuracoes", lambda: menu()
    yield "notificacoes", lambda: menu("Notificações")
    yield "tema-cores", lambda: menu("Cores 60/30/10")
    yield "calendario", lambda: menu("Calendário")
    yield "calendario-rotina", lambda: (menu("Calendário"), pg.wait_for_timeout(500), pg.get_by_role("button", name=re.compile(r"^Rotina")).first.click())
    yield "calendario-alarmes", lambda: (menu("Calendário"), pg.wait_for_timeout(500), pg.get_by_role("button", name=re.compile(r"^Alarmes")).first.click())
    yield "lembretes", lambda: menu("Lembretes")
if __name__ == '__main__':
    port, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for pal in ["creme-petroleo", "noturno-acolhedor"]:
            ctx = b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/Sao_Paulo", locale="pt-BR")
            pg = ctx.new_page(); pg.clock.install(time=FIXED)
            pg.goto(f"http://127.0.0.1:{port}/"); pg.wait_for_timeout(800)
            pg.evaluate(SEED); pg.evaluate(f"localStorage.setItem('baby_john_palette_theme_id','{pal}')")
            only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
            for name, go in screens(pg):
                if only and name not in only: continue
                try:
                    pg.reload(); pg.add_style_tag(content=NOANIM); pg.wait_for_timeout(1200)
                    go(); pg.wait_for_timeout(900); pg.add_style_tag(content=NOANIM)
                    pg.screenshot(path=f"{out}/{pal}__{name}.png")
                except Exception as e:
                    print("FALHA", pal, name, str(e).splitlines()[0])
            ctx.close()
        b.close()
    print("ok", len(os.listdir(out)), "capturas")
