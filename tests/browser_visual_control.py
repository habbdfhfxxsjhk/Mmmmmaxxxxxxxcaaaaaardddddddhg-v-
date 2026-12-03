"""End-to-end visual, settings, persistence and accounting smoke tests.
Run with: python tests/browser_visual_control.py"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  for width,height in [(1366,850),(900,1100),(390,850)]:
   ctx=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1)
   pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
   pg.evaluate("Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>(window.__store||{})[k]||null,setItem:(k,v)=>{window.__store=window.__store||{};window.__store[k]=v}}})")
   pg.set_content(html,wait_until='domcontentloaded');pg.locator('#view .metric').first.wait_for(timeout=10000)
   assert pg.locator('#view .metric').count()>=9
   assert 'التحليل الذكي للفترة' in pg.locator('#view').inner_text()
   assert pg.locator('.dashboard-favorite .control-link').is_visible()
   pg.locator('[data-page="settings"].nav-btn').click()
   assert pg.locator('#appearanceForm').is_visible()
   assert pg.locator('form[data-form="financeprefs"]').is_visible()
   pg.locator('#uiPattern').select_option('grid')
   pg.locator('#uiAccent').select_option('blue')
   pg.locator('#uiTypography').select_option('large')
   pg.locator('#uiFavorite').select_option('charge')
   pg.locator('#uiDefaultRange').select_option('today')
   pg.locator('#uiLines').fill('70')
   pg.locator('#uiGlow').fill('95')
   assert pg.locator('body').get_attribute('data-wallpaper')=='grid'
   pg.locator('#appearanceForm button[type="submit"]').click()
   assert pg.locator('body').get_attribute('data-wallpaper')=='grid'
   assert pg.evaluate('getComputedStyle(document.documentElement).getPropertyValue("--accent-color").trim()')=='#69baff'
   assert 'settings' not in (pg.locator('#toast').inner_text().lower())
   pg.locator('#defaultSiteFee').fill('4.5')
   pg.locator('#reminderHour').select_option('6')
   pg.locator('form[data-form="financeprefs"] button[type="submit"]').click()
   pg.locator('[data-page="dashboard"].nav-btn').click()
   assert 'موقع الشحن' in pg.locator('.dashboard-favorite').inner_text()
   assert 'التحليل الذكي للفترة' in pg.locator('#view').inner_text()
   pg.locator('.metric[data-detail="profit"]').click()
   assert pg.locator('#dialog').evaluate('(el)=>el.open')
   pg.locator('#dialogX').click()
   pg.set_content(html,wait_until='domcontentloaded')
   pg.locator('#view .metric').first.wait_for(timeout=10000)
   assert pg.locator('body').get_attribute('data-wallpaper')=='grid'
   assert 'موقع الشحن' in pg.locator('.dashboard-favorite').inner_text()
   pg.locator('[data-page="settings"].nav-btn').click()
   assert pg.locator('#defaultSiteFee').input_value()=='4.5'
   assert pg.locator('#reminderHour').input_value()=='6'
   pg.locator('#uiInsights').uncheck()
   pg.locator('#uiQuick').uncheck()
   pg.locator('#ui3d').uncheck()
   pg.locator('#appearanceForm button[type="submit"]').click()
   pg.locator('[data-page="dashboard"].nav-btn').click()
   assert 'التحليل الذكي للفترة' not in pg.locator('#view').inner_text()
   assert pg.locator('.dashboard-favorite').count()==0
   assert pg.locator('body.flat-buttons').count()==1
   pg.locator('[data-page="settings"].nav-btn').click()
   pg.locator('[data-action="reset-ui"]').click()
   assert pg.locator('#dialog').evaluate('(el)=>el.open')
   pg.locator('#dialogActions .primary').click()
   assert pg.locator('#uiPattern').input_value()=='diagonal'
   assert pg.locator('#uiInsights').is_checked()
   assert pg.locator('#defaultSiteFee').input_value()=='4.5'
   pg.locator('[data-page="salary"]').first.click() if pg.locator('[data-page="salary"].nav-btn').count() else pg.locator('#sitesToggle').click()
   if not pg.locator('form[data-form="salary"]').count():
    pg.locator('[data-page="salary"]').first.click()
   assert pg.locator('form[data-form="salary"]').count()>0
   for sel,val in [('#salaryTotal','100'),('#salaryProviderPct','3.5'),('#salaryProfitPct','1.5'),('#salarySham','0')]:pg.locator(sel).fill(val)
   assert pg.locator('#salaryNet').inner_text()=='+$1.50'
   assert pg.locator('#salaryLiveLoss').inner_text()=='$0.00'
   assert pg.locator('#salaryLiveGain').inner_text()=='$1.50'
   assert not errors,(width,errors)
   bsw=pg.evaluate('document.body.scrollWidth');vw=pg.evaluate('window.innerWidth')
   assert bsw<=vw+4,(width,bsw,vw)
   pg.locator('[data-page="dashboard"].nav-btn').click()
   pg.screenshot(path=str(root/f'visual_control_{width}.png'),full_page=True)
   print('PASS',width,'3D colours, live preferences, reload persistence, dates, salary, modal, visual fit')
   ctx.close()
  browser.close()
finally:
 pass