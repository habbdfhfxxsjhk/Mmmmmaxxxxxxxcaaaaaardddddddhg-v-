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
        page.add_init_script("""window.__audioNotes=[]; window.AudioContext=class {
            constructor(){this.state='running';this.currentTime=0;this.destination={}}
            createOscillator(){const o={frequency:{value:0},connect(){},start(){window.__audioNotes.push(o.frequency.value)},stop(){}};return o}
            createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
        };""")
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        expect(page.locator("h1")).to_have_text("لوحة التحكم")
        expect(page.locator("html")).to_have_attribute("data-theme","dark")
        expect(page.locator("html")).to_have_attribute("data-motion","on")
        assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()")=="#7044c4"
        page.locator("[data-action=v36-opening]").click()
        page.locator("#modal [name=amount]").fill("150")
        page.locator("#modal button[type=submit]").click()
        page.locator("#confirm [data-yes]").click()
        expect(page.locator("#confirm")).not_to_be_visible()
        assert page.evaluate("window.__audioNotes.includes(784)")
        data_before=page.evaluate("localStorage.getItem('mc_finance_v36_clean_workspace')")
        page.locator("#mc-sound-toggle").click()
        expect(page.locator("#mc-sound-toggle")).to_have_attribute("aria-pressed","false")
        page.locator("header [data-nav=settings]").click()
        expect(page.locator("[data-mc-setting=sound]")).not_to_be_checked()
        assert page.evaluate("document.querySelectorAll('[data-mc-preview]').length")==11
        notes=page.evaluate("window.__audioNotes.length")
        page.locator("[data-mc-preview=error]").click()
        assert page.evaluate("window.__audioNotes.length")>notes
        page.locator("[data-mc-setting=motion]").uncheck()
        page.locator("[data-mc-setting=profile]").select_option("digital")
        page.locator("[data-mc-setting=volume]").fill("45")
        page.locator("[data-mc-event=delete]").uncheck()
        expect(page.locator("html")).to_have_attribute("data-motion","off")
        assert page.evaluate("localStorage.getItem('mc_finance_v36_clean_workspace')")==data_before
        page.reload()
        expect(page.locator("#mc-sound-toggle")).to_have_attribute("aria-pressed","false")
        expect(page.locator("html")).to_have_attribute("data-motion","off")
        page.locator("header [data-nav=settings]").click()
        expect(page.locator("[data-mc-setting=profile]")).to_have_value("digital")
        expect(page.locator("[data-mc-setting=volume]")).to_have_value("45")
        expect(page.locator("[data-mc-event=delete]")).not_to_be_checked()
        assert page.evaluate("document.body.scrollWidth<=innerWidth+3"),width
        assert not errors,errors
        context.close()
    browser.close()
server.shutdown()
print("V37 visual, sound event, preference persistence and responsive tests passed")
