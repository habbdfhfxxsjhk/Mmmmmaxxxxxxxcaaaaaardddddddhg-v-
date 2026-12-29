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
        # Simulate a prior V49 appearance; only the presentation should migrate.
        page.add_init_script("""if(!sessionStorage.getItem('frost_test_seeded')){
            localStorage.setItem('mc_finance_v47_preferences',JSON.stringify({theme:'light',accent:'#7545c9',target:777}));
            sessionStorage.setItem('frost_test_seeded','1');
        }""")
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        expect(page.locator("#mcStart")).not_to_be_visible(timeout=6000)
        expect(page.locator("h1")).to_have_text("لوحة التحكم")
        expect(page.locator(".signature-heading .signature-eyebrow")).to_be_visible()
        expect(page.locator(".horizon-guide")).to_be_visible()
        assert page.locator(".horizon-ambient i").count()==3
        assert page.locator("link[rel=stylesheet]").count()==1
        assert page.locator("link[href='horizon.css?v=56']").count()==1
        expect(page.locator("html")).to_have_attribute("data-theme","dark")
        expect(page.locator("html")).to_have_attribute("data-motion","on")
        assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()")=="#b7def8"
        assert page.evaluate("JSON.parse(localStorage.getItem('mc_finance_v47_preferences')).target===777")
        assert page.evaluate("JSON.parse(localStorage.getItem('mc_finance_v47_preferences')).frostV50===true")
        assert page.evaluate("getComputedStyle(document.querySelector('.horizon-ambient'),'::before').backgroundImage.includes('dawn.webp')")
        assert page.evaluate("async()=>{const r=await fetch('assets/dawn.webp');return r.ok && (await r.blob()).size>1000}")
        assert page.evaluate("async()=>{const img=new Image();img.src='assets/dawn.webp';await img.decode();return img.naturalWidth===3840 && img.naturalHeight===2160}")
        assert page.evaluate("new Set(Array.from(document.querySelectorAll('.kpi[data-kpi]'),el=>getComputedStyle(el).backgroundImage)).size===8")
        assert page.locator('.kpi[data-kpi=profit]').get_attribute('data-tone')=='profit'
        assert page.locator('.kpi[data-kpi=expenses]').get_attribute('data-tone')=='expense'
        assert page.locator('.kpi[data-kpi=capital]').get_attribute('data-tone')=='balance'
        assert page.locator('.kpi[data-kpi=payables]').get_attribute('data-tone')=='loss'
        assert page.evaluate("getComputedStyle(document.querySelector('.kpi[data-kpi=profit]')).getPropertyValue('--tone').trim()!==getComputedStyle(document.querySelector('.kpi[data-kpi=expenses]')).getPropertyValue('--tone').trim()")
        assert page.evaluate("""() => {
            const style=s=>getComputedStyle(document.querySelector(s));
            return style('.kpis [data-kpi=capital]').backgroundImage.includes('255, 255, 255') &&
                   style('.kpis [data-kpi=profit]').backgroundImage.includes('56, 221, 166') &&
                   style('#nav button.active').backgroundColor==='rgb(246, 246, 247)' &&
                   style('#nav button.active').animationName==='desk-select'
        }""")
        page.emulate_media(reduced_motion='reduce')
        assert page.evaluate("getComputedStyle(document.querySelector('#nav button.active')).animationName==='none'")
        assert page.evaluate("getComputedStyle(document.querySelector('.horizon-ambient'),'::before').animationName==='none'")
        page.emulate_media(reduced_motion='no-preference')
        expect(page.locator(".frost-parts")).to_be_visible()
        expect(page.locator(".mix-ring")).to_be_visible()
        assert page.locator(".kpis > .panels").count()==1
        expect(page.locator("#smart-favorites")).to_be_visible()
        assert page.locator("header #menu svg").count()==1
        assert page.locator("link[href='horizon.css?v=56']").count()==1
        expect(page.locator("header .top-search")).to_be_visible()
        expect(page.locator("header .topbar-work")).to_be_visible()
        for action in ["work-command","work-drafts"]:
            button=page.locator(".workspace-tools [data-action="+action+"]")
            expect(button).to_be_visible()
            assert button.evaluate("(b)=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}"),(width,action)
        if width<1200:expect(page.locator(".workspace-tools .split-control")).not_to_be_visible()
        assert page.locator("#nav details").count()==0
        assert page.locator("#nav .nav-flat-group").count()==5
        page.locator("#header-utilities summary").click()
        expect(page.locator("#privacy")).to_be_visible()
        page.locator("#header-utilities summary").click()
        assert page.locator("header [data-action=smart-alerts] svg").count()==1
        assert page.evaluate("getComputedStyle(document.querySelector('#main')).maxWidth")=="none"
        if width==900:assert page.evaluate("getComputedStyle(document.querySelector('.kpis')).gridTemplateColumns.split(' ').length")==4
        expect(page.locator("header [data-action=smart-alerts]")).to_be_visible()
        page.locator("header [data-action=smart-alerts]").click()
        expect(page.locator("#modal")).to_contain_text("مركز التنبيهات")
        page.locator("#modal [data-action=close]").click()
        if width<=900:expect(page.locator("#mobile-nav")).to_be_visible()
        else:expect(page.locator("#mobile-nav")).not_to_be_visible()
        # V39 reference: rounded rectangular bubbles, grouped navigation, ribbon only outside dashboard.
        expect(page.locator("#main .mc-ribbon")).to_have_count(0)
        assert page.locator("#nav .mc-nav-group").count()==5
        assert page.locator("#nav .mc-nav-group").evaluate_all("(els)=>els.map(e=>e.dataset.group)")==["daily","funds","review","reporting","system"]
        assert page.locator("#main .kpi-group-head h2").all_text_contents()==["المؤشرات المالية","نشاط العمليات"]
        assert page.locator("#main .kpis .kpi").count()==8
        for card in page.locator("#main .kpis .kpi").all():
            rect=card.bounding_box()
            assert rect and rect["width"]>rect["height"],(width,rect)
            assert card.evaluate("(el)=>parseFloat(getComputedStyle(el).borderTopLeftRadius)")>=18
        def open_nav():
            if width<=900:
                if not page.locator("body").evaluate("(el)=>el.classList.contains('drawer')"):
                    page.locator("#menu").click()
            elif page.locator("body").evaluate("(el)=>el.classList.contains('mc-sidebar-hidden')"):
                page.locator("#menu").click()
        if width>900:
            page.locator("#menu").click()
            expect(page.locator("#menu")).to_have_attribute("aria-expanded","false")
            expect(page.locator("#sidebar")).not_to_be_visible()
            page.locator("#menu").click()
            expect(page.locator("#menu")).to_have_attribute("aria-expanded","true")
        open_nav()
        search=page.locator('.mc-nav-search')
        search.fill('الإيداعات')
        expect(page.locator('#nav [data-nav=deposit]')).to_be_visible()
        expect(page.locator('#nav [data-nav=charge]')).not_to_be_visible()
        search.press('Escape')
        expect(page.locator('#nav [data-nav=charge]')).to_be_visible()
        original_state=page.evaluate("localStorage.getItem('mc_finance_v47_workspace')")
        keys=page.locator("#nav button[data-nav]").evaluate_all("(els)=>els.map(el=>el.dataset.nav)")
        assert len(keys)==18,keys
        for key in keys:
            open_nav()
            page.locator("#nav [data-nav="+key+"]").click()
            expect(page.locator("#main")).to_have_attribute("data-section",key)
            expect(page.locator("#nav button.active")).to_have_attribute("data-nav",key)
            if key=="dashboard":
                expect(page.locator("#main .mc-ribbon")).to_have_count(0)
            else:
                expect(page.locator("#main .mc-ribbon")).to_be_visible()
                assert page.locator("#main .mc-ribbon-primary button").count()>0,key
            assert page.evaluate("document.body.scrollWidth<=innerWidth+3"),(width,key)
            if key in ("charge","salary","deposit","expense"):
                expect(page.locator("#main .mc-ribbon-primary [data-action=new][data-id="+key+"]")).to_be_visible()
            if key=="reports":
                expect(page.locator(".frost-ledger")).to_be_visible()
                assert page.locator("[data-action=daily-csv]").count()==1
            if key=="deposit":
                expect(page.locator("#main .mc-ribbon-primary [data-action=v35-deposit-pending]")).to_be_visible()
            more=page.locator("#main .mc-ribbon-more")
            if more.count():
                more.locator("summary").click()
                expect(more).to_have_attribute("open","")
                expect(more.locator(".mc-ribbon-extra button").first).to_be_visible()
                more.locator("summary").click()
        assert page.evaluate("localStorage.getItem('mc_finance_v47_workspace')")==original_state
        open_nav()
        page.locator("#nav [data-nav=dashboard]").click()
        page.locator("[data-action=v36-opening]").click()
        page.locator("#modal [name=amount]").fill("150")
        page.locator("#modal button[type=submit]").click()
        page.locator("#confirm [data-yes]").click()
        expect(page.locator("#confirm")).not_to_be_visible()
        assert page.evaluate("window.__audioNotes.includes(880)")
        data_before=page.evaluate("localStorage.getItem('mc_finance_v47_workspace')")
        page.locator("#mc-sound-toggle").click()
        expect(page.locator("#mc-sound-toggle")).to_have_attribute("aria-pressed","false")
        page.locator("header [data-nav=settings]").click()
        assert page.locator(".settings-group-title").all_text_contents()[:2]==["الحسابات والبيانات","المظهر والتنقل"]
        page.locator("#settings-tab-1").click()
        page.locator("summary").filter(has_text="التفاعل والصوت").click()
        expect(page.locator("[data-mc-setting=sound]")).not_to_be_checked()
        assert page.evaluate("document.querySelectorAll('[data-mc-preview]').length")==20
        notes=page.evaluate("window.__audioNotes.length")
        page.locator("[data-mc-preview=error]").click()
        assert page.evaluate("window.__audioNotes.length")>notes
        page.locator("[data-mc-setting=motion]").uncheck()
        page.locator("[data-mc-setting=profile]").select_option("digital")
        page.locator("[data-mc-setting=volume]").fill("45")
        page.locator("[data-mc-event=delete]").uncheck()
        expect(page.locator("html")).to_have_attribute("data-motion","off")
        assert page.evaluate("getComputedStyle(document.querySelector('.horizon-ambient'),'::before').animationName==='none'")
        assert page.evaluate("localStorage.getItem('mc_finance_v47_workspace')")==data_before
        page.reload()
        expect(page.locator("#mcStart")).to_have_count(0)
        expect(page.locator("#mc-sound-toggle")).to_have_attribute("aria-pressed","false")
        expect(page.locator("html")).to_have_attribute("data-motion","off")
        page.locator("header [data-nav=settings]").click()
        page.locator("#settings-tab-1").click()
        page.locator("summary").filter(has_text="التفاعل والصوت").click()
        expect(page.locator("[data-mc-setting=profile]")).to_have_value("digital")
        expect(page.locator("[data-mc-setting=volume]")).to_have_value("45")
        expect(page.locator("[data-mc-event=delete]")).not_to_be_checked()
        assert page.evaluate("document.body.scrollWidth<=innerWidth+3"),width
        assert not errors,errors
        context.close()
    browser.close()
server.shutdown()
print("V56 Dawn presentation, sound event, preference migration and responsive tests passed")
