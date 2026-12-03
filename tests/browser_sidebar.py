"""Visual/UI regression for RTL right sidebar, sticky search topbar, drawer, finance shortcuts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,height in [(1366,850),(900,1100),(390,844)]:
  ctx=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1)
  page=ctx.new_page()
  page.route('https://**',lambda route:route.abort())
  errors=[]; page.on('pageerror',lambda exc:errors.append(str(exc)))
  page.set_content(html,wait_until='domcontentloaded',timeout=30000)
  page.locator('#view .metric').first.wait_for(timeout=15000)
  assert page.locator('#topSearch').is_visible(),(width,'missing search')
  assert page.locator('#topBalanceAmount').inner_text().strip()!='—',(width,'missing capital')
  page.locator('#topSearch').fill('إيداع')
  page.locator('#topSearchResults [data-page="deposits"]').wait_for()
  page.locator('#topSearchResults [data-page="deposits"]').click()
  assert page.locator('#depositForm').count()>0,(width,'topbar search navigation')
  if width<=900:
   assert not page.locator('#sidePanel').evaluate("el=>el.classList.contains('is-open')")
   page.locator('#sidebarToggle').click()
   assert page.locator('#sidePanel').evaluate("el=>el.classList.contains('is-open')")
   page.locator('#sidePanel .nav-btn[data-page="settings"]').click()
   assert not page.locator('#sidePanel').evaluate("el=>el.classList.contains('is-open')")
  else:
   side=page.locator('#sidePanel').bounding_box();main=page.locator('.workspace-content').bounding_box()
   assert side and main and side['x']>main['x'],(width,'sidebar is not right side',side,main)
   page.locator('#sidePanel .nav-btn[data-page="settings"]').click()
  page.locator('#appearanceForm').wait_for()
  assert page.locator('.button-style-card').count()==4,(width,'four button types')
  assert page.locator('#uiPattern').count()==1
  page.locator('#notificationsToggle').click()
  assert page.locator('#notificationsPanel').is_visible(),(width,'activity panel')
  page.locator('#notificationsToggle').click()
  assert not page.locator('#notificationsPanel').is_visible()
  assert not errors,(width,errors)
  assert page.evaluate('document.body.scrollWidth <= window.innerWidth+4'),(width,'horizontal overflow',page.evaluate('document.body.scrollWidth'))
  page.screenshot(path=str(root/f'sidebar_{width}.png'),full_page=True)
  print(f'PASS {width}: RTL sidebar + drawer + working top search + capital indicator + notifications + settings; no errors')
  ctx.close()
 browser.close()