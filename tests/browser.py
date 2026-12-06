from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1])))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=["--no-sandbox"])
 for width,height in [(1440,900),(900,1100),(390,850)]:
  ctx=b.new_context(viewport={"width":width,"height":height},service_workers="block")
  page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
  page.goto(f"http://127.0.0.1:{server.server_port}/");expect(page.locator("h1")).to_have_text("لوحة التحكم")
  def add(k,fields):
   page.locator("header [data-action=quick]").click()
   page.locator("#modal [data-action=new][data-id="+k+"]").click()
   f=page.locator("#modal form")
   for n,v in fields.items():f.locator("[name="+n+"]").fill(v)
   f.locator("button[type=submit]").click()
   page.locator("#confirm [data-yes]").click()
   expect(page.locator("#modal")).not_to_be_visible()
  add("charge",{"sales":"160","cost":"120"})
  add("salary",{"total":"100","providerPct":"3.5","profitPct":"4","sham":"2"})
  add("expense",{"amount":"5","category":"hosting"})
  add("deposit",{"original":"100","siteFee":"0","providerFee":"0"})
  expect(page.locator(".kpi[data-nav=reports] strong")).to_have_text("$37.00")
  expect(page.locator(".kpi[data-nav=capital] strong")).to_have_text("$187.00")
  page.locator(".kpi[data-nav=reports]").click()
  expect(page.locator("h1")).to_have_text("التقارير")
  page.locator("[data-action=period]").click()
  page.locator("#modal [name=from]").fill("2026-01-01")
  page.locator("#modal [name=to]").fill("2026-01-31")
  page.locator("#modal button[type=submit]").click()
  expect(page.locator(".period")).to_contain_text("2026-01-01")
  page.reload();expect(page.locator(".period")).to_contain_text("2026-01-01")
  assert page.evaluate("document.body.scrollWidth<=innerWidth+3")
  assert not errors,errors
  ctx.close()
 b.close()
server.shutdown()
