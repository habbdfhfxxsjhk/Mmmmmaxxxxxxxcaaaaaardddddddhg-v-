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
        ctx=browser.new_context(viewport={"width":width,"height":height},service_workers="block")
        page=ctx.new_page(); errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        expect(page.locator(".ws-toolbar")).to_be_visible()
        page.locator("[data-action=v36-opening]").click()
        page.locator("#modal [name=amount]").fill("300")
        page.locator("#modal button[type=submit]").click()
        page.locator("#confirm [data-yes]").click()
        raw=page.evaluate("localStorage.getItem('mc_finance_v36_clean_workspace')")
        for k in ["dashboard","charge","salary","deposit","expense","receivable","payable","capital","wallets","auditcenter","reports","monthly","periods","archive","history","documents","settings","help"]:
            if width<=900:page.locator("#menu").click()
            page.locator(f"#nav [data-nav={k}]").click()
            expect(page.locator(".ws-toolbar")).to_be_visible()
            page.locator(".ws-toggle").click()
            expect(page.locator(".ws-analysis")).to_be_visible()
            assert page.locator(".ws-insight").count()>=2,k
            page.locator(".ws-toggle").click()
            expect(page.locator(".ws-analysis")).not_to_be_visible()
            assert page.evaluate("document.body.scrollWidth<=innerWidth+3"),(width,k)
        page.locator("header [data-nav=settings]").click()
        expect(page.locator("[data-mc-setting=volume]")).to_have_value("72")
        assert page.evaluate("localStorage.getItem('mc_finance_v36_clean_workspace')")==raw
        assert not errors,errors
        ctx.close()
    browser.close()
server.shutdown()
print("V38 workspace, all section insights, sound defaults and data isolation passed")
