"""Smoke tests for progressive motion, settings persistence, responsive layout and accounting isolation.
python tests/browser_motion.py
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML=(ROOT / 'index.html').read_text()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox','--disable-dev-shm-usage'])
    for width,height in [(1366,850),(900,1100),(390,850)]:
        ctx=browser.new_context(viewport={'width':width,'height':height})
        page=ctx.new_page();page.set_default_timeout(7000)
        page.route('https://**',lambda route:route.abort())
        errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        page.evaluate("Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>(window.__store||{})[k]||null,setItem:(k,v)=>{window.__store=window.__store||{};window.__store[k]=v}}})")
        page.set_content(HTML,wait_until='domcontentloaded',timeout=18000)
        page.locator('#view .metric').first.wait_for()
        assert page.locator('#view .metric').count()>=9
        assert page.locator('body').get_attribute('data-motion-level')=='ultra'
        print('open',width,flush=True)
        page.locator('.nav-btn[data-page="settings"]').click()
        page.locator('#appearanceForm').wait_for()
        assert page.locator('#uiMotionLevel').input_value()=='ultra'
        assert page.locator('#uiSpotlight').is_checked()
        assert page.locator('#uiCountUp').is_checked()
        page.locator('#uiMotionLevel').select_option('minimal')
        assert page.locator('body').get_attribute('data-motion-level')=='minimal'
        page.locator('#uiSpotlight').uncheck()
        page.locator('#uiCountUp').uncheck()
        page.locator('#appearanceForm button[type="submit"]').click()
        page.set_content(HTML,wait_until='domcontentloaded')
        page.locator('.nav-btn[data-page="settings"]').click()
        assert page.locator('#uiMotionLevel').input_value()=='minimal'
        assert not page.locator('#uiSpotlight').is_checked()
        assert not page.locator('#uiCountUp').is_checked()
        page.locator('#uiMotionLevel').select_option('ultra')
        page.locator('#uiSpotlight').check()
        page.locator('#uiCountUp').check()
        page.locator('#appearanceForm button[type="submit"]').click()
        page.locator('.nav-btn[data-page="dashboard"]').click()
        page.locator('.metric[data-detail="profit"]').click()
        assert page.locator('#dialog').evaluate('(dialog)=>dialog.open')
        name=page.locator('#dialog').evaluate('(dialog)=>getComputedStyle(dialog).animationName')
        assert name=='fx-dialog-in',(width,name)
        page.locator('#dialogX').click()
        print('settings/dialog',width,flush=True)
        metric=page.locator('.metric[data-detail="profit"]');metric.scroll_into_view_if_needed();box=metric.bounding_box()
        page.mouse.move(box['x']+box['width']*.42,box['y']+box['height']*.45)
        page.wait_for_timeout(100)
        assert metric.evaluate('(el)=>el.classList.contains("fx-spotlight")'),'Pointer glow not activated'
        assert 'px' in metric.evaluate('(el)=>el.style.getPropertyValue("--fx-spot-x")')
        page.wait_for_timeout(930)
        assert metric.locator('strong').inner_text() in ['+$0.00','−$0.00']
        assert page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth+4'),width
        assert not errors,(width,errors)
        print('PASS',width,'settings persistence, pointer glow, animated dialog, number counters, viewport',flush=True)
        ctx.close()
    ctx=browser.new_context(viewport={'width':900,'height':900},reduced_motion='reduce')
    page=ctx.new_page();page.route('https://**',lambda route:route.abort());page.evaluate("Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>null,setItem:(k,v)=>{}}})");page.set_content(HTML,wait_until='domcontentloaded')
    page.locator('.metric[data-detail="profit"]').click()
    assert page.locator('#dialog').evaluate('(d)=>getComputedStyle(d).animationName')=='none'
    print('PASS prefers-reduced-motion: dialog animation disabled',flush=True)
    ctx.close();browser.close()