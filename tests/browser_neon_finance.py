"""Visual and functional regression: neon colour schemes, saved UI, finance rules.
Runs offline with an in-memory Storage shim, since browser navigation is blocked in CI sandbox.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,height in [(1366,900),(900,1050),(390,844)]:
  ctx=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1,reduced_motion='reduce')
  page=ctx.new_page()
  page.route('https://**',lambda route:route.abort())
  errors=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  # A real localStorage getter on about:blank throws SecurityError. Replace only for sandbox visual testing.
  page.evaluate('''() => {let db={}; Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>db[k]??null,setItem:(k,v)=>db[k]=v,removeItem:k=>delete db[k],clear:()=>db={}}});}''')
  page.set_content(html,wait_until='domcontentloaded',timeout=20000)
  page.locator('.finance-command').wait_for(timeout=12000)
  assert page.locator('.finance-command .command-money').count()==2
  assert page.locator('.finance-metric').count()>=8
  assert page.locator('.finance-empty-analysis').count()==1
  assert page.evaluate('document.body.scrollWidth <= window.innerWidth+4'),(width,'initial overflow')
  page.screenshot(path=str(root/f'neon_finance_{width}.png'),full_page=False)
  if width<=900:page.locator('#sidebarToggle').click()
  page.locator('.nav-btn[data-page="settings"]').click()
  page.locator('#uiSkin').wait_for(timeout=12000)
  assert page.locator('#uiSkin').input_value()=='obsidian'
  for skin in ['cyber','aurora','titan','obsidian']:
   page.locator('#uiSkin').select_option(skin)
   assert page.evaluate('document.body.dataset.neoSkin')==skin
  page.locator('#uiSkin').select_option('cyber')
  page.locator('#appearanceForm button[type="submit"]').click()
  assert page.evaluate('document.body.dataset.neoSkin')=='cyber'
  assert '"skin":"cyber"' in page.evaluate('localStorage.getItem("max_card_finance_pro_glass_2026_v4")')
  page.locator('#topSearch').fill('سحب')
  page.locator('#topSearchResults [data-page="salary"]').first.click()
  page.locator('#salaryTotal').fill('100')
  page.locator('#salaryProviderPct').fill('3.5')
  page.locator('#salaryProfitPct').fill('7')
  page.locator('#salarySham').fill('2')
  assert '$5.00' in page.locator('#salaryNet').inner_text()
  page.locator('form[data-form="salary"] button[type="submit"]').first.click()
  page.locator('#topSearch').fill('لوحة')
  page.locator('#topSearchResults [data-page="dashboard"]').first.click()
  page.locator('.intelligence-grid .intelligence-card').first.wait_for(timeout=12000)
  assert page.locator('.intelligence-grid .intelligence-card').count()==4
  assert '$5.00' in page.locator('.finance-command').inner_text()
  assert '$155.00' in page.locator('.finance-command').inner_text()
  assert page.evaluate('document.body.scrollWidth <= window.innerWidth+4'),(width,'final overflow')
  # Re-render HTML in same test origin; emulates a fresh app session while keeping in-memory storage.
  page.set_content(html,wait_until='domcontentloaded',timeout=20000)
  page.locator('.finance-command').wait_for(timeout=12000)
  assert page.evaluate('document.body.dataset.neoSkin')=='cyber'
  assert '$155.00' in page.locator('.finance-command').inner_text()
  assert not errors,(width,errors)
  page.screenshot(path=str(root/f'neon_finance_saved_{width}.png'),full_page=False)
  print(f'PASS {width}: command centre, 4 skins, saved theme, provider fee excluded, 4 smart cards, responsive',flush=True)
  ctx.close()
 browser.close()