from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1])))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
    for width,height in [(1440,900),(900,1100),(390,850)]:
        context=browser.new_context(viewport={"width":width,"height":height},service_workers="block")
        page=context.new_page(); errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.locator("summary").filter(has_text="تحليلات إضافية").click()
        expect(page.locator(".mc-insight")).to_be_visible()
        expect(page.locator(".mc-ribbon")).to_have_count(0)
        page.locator("[data-action=v36-opening]").click()
        page.locator("#modal [name=amount]").fill("300")
        page.locator("#modal button[type=submit]").click()
        page.locator("#confirm [data-yes]").click()
        expect(page.locator("#confirm")).not_to_be_visible()
        key="mc_finance_v47_workspace"
        before=page.evaluate("(k)=>localStorage.getItem(k)",key)
        for k in ["charge","salary","deposit","expense","receivable","payable","capital","wallets","auditcenter","reports","monthly","periods","archive","history","documents","settings","help","dashboard"]:
            if width<=900:page.locator("#menu").click()
            page.locator("#nav [data-nav="+k+"]").click()
            if k=="deposit":
                metrics=page.locator("#main > .mini-grid").first
                expect(metrics).to_be_visible()
                for label in ("الإيداعات المؤكدة","رصيد العملاء","صافي فرق الصرف"):
                    expect(metrics).to_contain_text(label)
            else:
                page.locator("summary").filter(has_text="تحليلات إضافية").click()
                expect(page.locator(".mc-insight")).to_be_visible()
            assert page.evaluate("document.body.scrollWidth<=innerWidth+3"),(width,k)
        expect(page.locator(".mc-ribbon")).to_have_count(0)
        if width<=900:page.locator("#menu").click()
        page.locator("#nav [data-nav=charge]").click()
        page.locator("[data-mc-jump]").click()
        expect(page.locator(".mc-ribbon")).to_be_visible()
        page.locator("header [data-nav=settings]").click()
        page.locator("#settings-tab-1").click()
        page.locator("summary").filter(has_text="التفاعل والصوت").click()
        expect(page.locator("[data-mc-setting=volume]")).to_have_value("85")
        page.locator("[data-mc-setting=volume]").fill("85")
        page.locator("[data-mc-setting=motion]").uncheck()
        assert page.evaluate("(k)=>localStorage.getItem(k)",key)==before
        page.reload()
        expect(page.locator("html")).to_have_attribute("data-motion","off")
        page.locator("header [data-nav=settings]").click()
        page.locator("#settings-tab-1").click()
        page.locator("summary").filter(has_text="التفاعل والصوت").click()
        expect(page.locator("[data-mc-setting=volume]")).to_have_value("85")
        assert not errors,errors
        context.close()
    browser.close()
server.shutdown()
print("V38 section layout, jump navigation, sound settings and ledger isolation passed")
