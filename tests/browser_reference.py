from playwright.sync_api import sync_playwright
from pathlib import Path
import re
base=Path('/mnt/data/MC_DESIGN_REFERENCE')
html=(base/'index.html').read_text()
stub="<script>window.__storage=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__storage.get(k)||null,setItem:(k,v)=>window.__storage.set(k,v),removeItem:k=>window.__storage.delete(k)}})</script>"
html=html.replace('</head>',stub+'</head>',1)
errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-web-security'])
 for w,h in [(1366,900),(900,900),(390,844)]:
  page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded',timeout=30000)
  page.wait_for_timeout(1000)
  cards=page.locator('.ref-kpi-grid .ref-kpi').count()
  chart=page.locator('.ref-trend-svg').count()
  donut=page.locator('.ref-donut').count()
  overflow=page.evaluate('document.documentElement.scrollWidth>innerWidth')
  print('SCREEN',w,h,'cards',cards,'chart',chart,'donut',donut,'overflow',overflow)
  assert cards==4 and chart==1 and donut==1
  assert not overflow
  page.screenshot(path=str(base/f'preview_{w}.png'),full_page=True,animations='disabled')
  page.locator('[data-chart-period="month"]').click()
  assert page.locator('[data-chart-period="month"]').get_attribute('aria-pressed')=='true'
  page.locator('[data-action="ref-new"]').click()
  assert page.locator('#dialog').evaluate('(el)=>el.open')
  page.locator('#dialogActions button').last.click()
  if w<=900:
   page.locator('#sidebarToggle').click()
   assert page.locator('#sidePanel').evaluate("el=>el.classList.contains('is-open')")
   page.locator('#sidebarBackdrop').click(position={'x':w-45,'y':h-50},force=True)
   assert not page.locator('#sidePanel').evaluate("el=>el.classList.contains('is-open')")
  assert page.evaluate('MCFinance.calculateSalary({total:100,providerPct:3.5,profitPct:1.5,sham:0}).netProfitCents')==150
  page.close()
 demo_script='''<script>(()=>{const E=window.MCFinance,s=E.makeState(E.localToday());
 const dates=[0,-1,-2,-3,-4,-5,-6];
 for(let i=0;i<dates.length;i++){
  const d=E.plusDays(E.localToday(),dates[i]);
  E.addEntry(s,'charge',d,{sales:100+55*i,cost:60+39*i,note:'اختبار عرض فقط'});
  E.addEntry(s,'salary',d,{total:100+20*i,providerPct:3.5,profitPct:7,sham:2});
 }
 E.addEntry(s,'deposit',E.localToday(),{method:'usdt',original:100,siteFee:4,providerFee:1});
 E.addEntry(s,'expense',E.localToday(),{amount:3,category:'اختبار'});
 localStorage.setItem('max_card_finance_pro_glass_2026_v4',JSON.stringify(s));
})();</script>'''
 # insert after first script that contains the finance engine
 pos=html.index('</script>',html.index('/* MAX CARD FINANCE PRO - pure'))+len('</script>')
 seeded=html[:pos]+demo_script+html[pos:]
 page=browser.new_page(viewport={'width':1366,'height':1000},device_scale_factor=1)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(seeded,wait_until='domcontentloaded',timeout=30000)
 page.wait_for_timeout(1000)
 page.screenshot(path=str(base/'preview_demo.png'),full_page=True,animations='disabled')
 values=page.locator('.ref-kpi-value').all_text_contents()[:4]
 print('DEMO KPI',values)
 assert values[0]!='$0.00' and values[2]!='+$0.00'
 assert page.locator('.ref-donut').get_attribute('style').count('#')>=3
 assert page.evaluate("MCFinance.calculateSalary({total:100,providerPct:3.5,profitPct:7,sham:2}).netProfitCents")==500
 page.close();browser.close()
assert not errors,errors
print('ALL BROWSER CHECKS PASSED')