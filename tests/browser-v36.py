from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect

server = ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1])))
Thread(target=server.serve_forever,daemon=True).start()
KEY="mc_finance_v36_clean_workspace"
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
    for width,height in [(1440,900),(900,1100),(390,850)]:
        ctx=browser.new_context(viewport={"width":width,"height":height},service_workers="block")
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        expect(page.locator("h1")).to_have_text("لوحة التحكم")
        state=lambda:page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",KEY)
        def nav(k):
            if width<=900 and not page.locator("body").evaluate("(el)=>el.classList.contains('drawer')"):
                page.locator("#menu").click()
            page.locator(f"#nav [data-nav={k}]").click()
        def yes():
            page.locator("#confirm [data-yes]").click()
            expect(page.locator("#confirm")).not_to_be_visible()
        page.locator("[data-action=v36-opening]").click()
        page.locator("#modal [name=amount]").fill("300")
        page.locator("#modal button[type=submit]").click()
        yes()
        assert state()["startingCapitalCents"]==30000
        nav("wallets")
        page.locator("[data-action=v36-wallet-create]").click()
        form=page.locator("#modal form")
        form.locator("[name=name]").fill("Sham")
        form.locator("[name=currency]").select_option("SYP")
        form.locator("[name=opening]").fill("0")
        form.locator("button[type=submit]").click()
        yes()
        nav("deposit")
        page.locator("[data-action=new][data-id=deposit]").click()
        form=page.locator("#modal form")
        form.locator("[name=method]").select_option("sham_syp")
        form.locator("[name=wallet]").fill("Sham")
        form.locator("[name=reference]").fill("0001")
        form.locator("[name=original]").fill("130000")
        form.locator("[name=siteRate]").fill("13000")
        form.locator("[name=buyRate]").fill("12500")
        form.locator("[name=transferFee]").fill("0.10")
        form.locator("button[value=next]").click()
        expect(page.locator("#modal [name=reference]")).to_have_value("")
        assert not state()["entries"]
        form.locator("[name=reference]").fill("0002")
        form.locator("[name=original]").fill("130000")
        form.locator("button[value=review]").click()
        assert not state()["entries"]
        page.locator("#confirmDepositBatch").click()
        page.locator("#confirm [data-no]").click()
        assert not state()["entries"]
        page.locator("#confirmDepositBatch").click()
        yes()
        assert len(state()["entries"])==2
        assert sum(m["profitCents"] for m in state()["movements"])==60
        page.locator("#modal [data-action=close]").click()
        nav("charge")
        page.locator("[data-action=new][data-id=charge]").click()
        form=page.locator("#modal form")
        form.locator("[name=cost]").fill("120")
        form.locator("[name=sales]").fill("160")
        form.locator("button[type=submit]").click()
        page.locator("#confirm [data-no]").click()
        assert len(state()["entries"])==2
        form.locator("button[type=submit]").click()
        yes()
        assert sum(m["profitCents"] for m in state()["movements"])==4060
        for k in ["dashboard","charge","salary","deposit","expense","receivable","payable","capital","wallets","auditcenter","reports","monthly","periods","archive","history","documents","settings","help"]:
            nav(k)
            expect(page.locator("h1")).to_be_visible()
            assert page.evaluate("document.body.scrollWidth<=innerWidth+3"),(width,k)
        nav("dashboard")
        page.reload()
        expect(page.locator("h1")).to_have_text("لوحة التحكم")
        assert len(state()["entries"])==3
        assert not errors,errors
        ctx.close()
    browser.close()
server.shutdown()
print("V36 browser tests passed on desktop, tablet and mobile")
