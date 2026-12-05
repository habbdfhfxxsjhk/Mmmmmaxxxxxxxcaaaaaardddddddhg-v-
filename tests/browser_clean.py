from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
 for width,height in [(1440,900),(900,1100),(390,850)]:
  ctx=browser.new_context(viewport={"width":width,"height":height},reduced_motion="reduce",service_workers="block")
  page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
  page.goto(url,wait_until="domcontentloaded");expect(page.locator("#dashboard h1")).to_be_visible()
  def quick(key,fields):
   page.locator("#dashboard [data-open=quick]").click()
   page.locator("dialog[open] [data-act=new][data-id="+key+"]").click()
   f=page.locator("dialog[open] form")
   for k,v in fields.items():f.locator("[name="+k+"]").fill(v)
   f.locator("button[type=submit]").click()
   page.locator("dialog[open][data-key=confirm] [data-confirm=yes]").click()
   expect(page.locator("dialog[open]")).to_have_count(0)
  quick("charge",{"cost":"120","sales":"160"})
  quick("salary",{"total":"100","providerPct":"3.5","profitPct":"4","sham":"2"})
  quick("expense",{"amount":"5","category":"test"})
  quick("deposit",{"original":"100","siteFee":"0","providerFee":"0"})
  expect(page.locator("#dashboard [data-open=profit] strong")).to_have_text("$37.00")
  expect(page.locator("#dashboard [data-open=deposit].kpi strong")).to_have_text("$100.00")
  expect(page.locator("#topBalance")).to_have_text("$187.00")
  for k in ["charge","salary","deposit","expense","receivable","payable","capital","audit","reports","archive","history","import","notifications","settings","help"]:
   page.evaluate("(k)=>document.querySelector('#nav [data-open='+k+']').click()",k)
   d=page.locator("dialog[open]");expect(d).to_have_count(1)
   d.locator("[data-win=max]").click();expect(d).to_have_class("win max")
   d.locator("[data-win=max]").click();d.locator("[data-win=close]").click()
   expect(page.locator("dialog[open]")).to_have_count(0)
   assert page.url==url
  # Direct dashboard links, not programmatic navigation.
  for k in ["charge","salary","deposit","expense","receivable","payable","capital","audit","reports","archive","history","import","drafts","notifications","settings","help"]:
   page.locator("#dashboard .section-shortcuts [data-open="+k+"]").click()
   expect(page.locator("dialog[open]")).to_have_count(1)
   page.locator("dialog[open] [data-win=close]").click()
  for k in ["charge","salary","deposit","expense","receivable","payable","capital","settlement"]:
   page.locator("#dashboard .quick-actions [data-id="+k+"]").click()
   expect(page.locator("dialog[open] form[data-kind="+k+"]")).to_be_visible()
   page.locator("dialog[open] [data-win=close]").click()
  page.locator("#dashboard .dash-stat[data-open=purchases]").click()
  expect(page.locator("dialog[open]")).to_be_visible()
  page.locator("dialog[open] [data-win=min]").click()
  expect(page.locator("#taskbar button")).to_have_count(1)
  page.locator("#taskbar button").click()
  expect(page.locator("dialog[open]")).to_be_visible()
  page.locator("dialog[open] [data-act=toggle-privacy]").click()
  expect(page.locator("body")).to_have_class("privacy")
  page.locator("dialog[open] [data-act=toggle-privacy]").click()
  page.locator("dialog[open] [data-win=close]").click()
  # Theme controls are real and saved, not decorative.
  page.locator("#dashboard .tools-shortcuts [data-act=prefs]").click()
  form=page.locator("dialog[open] form")
  form.locator("[name=theme]").select_option("cyan")
  form.locator("[name=fontSize]").select_option("large")
  form.locator("[name=glow]").select_option("strong")
  form.locator("button[type=submit]").click()
  expect(page.locator("html")).to_have_attribute("data-theme","cyan")
  expect(page.locator("html")).to_have_attribute("data-font","large")
  expect(page.locator("html")).to_have_attribute("data-glow","strong")
  if width>530:
   page.locator("#dashboard .section-shortcuts [data-open=charge]").click()
   d=page.locator("dialog[open]")
   header=d.locator(".wintitle").bounding_box()
   page.mouse.move(header["x"]+10,header["y"]+10)
   page.mouse.down()
   page.mouse.move(header["x"]+45,header["y"]+25,steps=5)
   page.mouse.up()
   expect(d).to_have_attribute("data-dragged","yes")
   d.locator("[data-win=close]").click()
  page.reload(wait_until="domcontentloaded")
  expect(page.locator("html")).to_have_attribute("data-theme","cyan")
  expect(page.locator("#dashboard [data-open=profit] strong")).to_have_text("$37.00")
  assert not errors,errors
  assert page.evaluate("document.body.scrollWidth<=innerWidth+4"),width
  print("PASS",width,height,"accounting, windows, reload")
  ctx.close()
 browser.close()
server.shutdown()
