"""V15 popup workspace: actual Chromium financial UI on laptop/tablet."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1",0), partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/index.html"
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
  for width,height in [(1440,900),(1280,800),(900,1100),(390,850)]:
   ctx=browser.new_context(viewport={"width":width,"height":height}, reduced_motion="reduce",service_workers="block")
   ctx.route("**/*",lambda route: route.continue_() if route.request.url.startswith(url.split("/index.html")[0]) else route.abort())
   page=ctx.new_page();errors=[];page.on("pageerror",lambda error: errors.append(str(error)))
   page.goto(url,wait_until="domcontentloaded")
   expect(page.locator("#view .ref-dashboard")).to_be_visible()
   page.evaluate("window.originalDashboard=document.querySelector('#view')")
   def open_section(key,group=None):
    if width<=900 and not page.locator("#sidePanel").evaluate("(e)=>e.classList.contains('is-open')"):
     page.locator("#sidebarToggle").click()
    if group:
     page.locator("#"+group+"Toggle").click()
     page.locator("#"+group+"Options [data-page='"+key+"']").click()
    else: page.locator("#sidePanel [data-page='"+key+"']").click()
    expect(page.locator("#sectionWindow")).to_be_visible()
    assert page.evaluate("window.originalDashboard===document.querySelector('#view') && !!document.querySelector('#view .ref-dashboard') && document.querySelector('#view').parentElement.classList.contains('workspace-content')")
    assert page.url==url
   def close_section():
    page.locator("#sectionWindowClose").click()
    expect(page.locator("#sectionWindow")).not_to_be_visible()
   def quick(key):
    page.locator("#view [data-action='ref-new']").click()
    page.locator("#dialog [data-pro-quick='"+key+"']").click()
    expect(page.locator("#dialog")).to_be_visible()
   # Direct transaction does not open a section or leave the dashboard.
   quick("charge")
   page.locator("#dialog #chargeCost").fill("100")
   page.locator("#dialog #chargeSales").fill("130")
   expect(page.locator("#dialog #chargeNet")).to_have_text("+$30.00")
   page.locator("#dialog form button[type=submit]").click()
   expect(page.locator("#dialog")).not_to_be_visible()
   expect(page.locator("#view [data-detail=sales] .ref-kpi-value")).to_have_text("$130.00")
   expect(page.locator("#sectionWindow")).not_to_be_visible()
   # All principal sections use a separate popup and close cleanly.
   for key,group in [("charge","sites"),("salary","sites"),("deposits",None),("expenses",None),("receivable","debts"),("payable","debts"),("capital",None),("audit",None),("reports",None),("settings",None),("help",None)]:
    open_section(key,group)
    page.locator("#sectionWindowMax").click()
    expect(page.locator("#sectionWindowMax")).to_have_attribute("aria-pressed","true")
    page.locator("#sectionWindowMax").click()
    close_section()
   open_section("salary","sites")
   page.locator("#sectionView [data-pro-form=salary]").click()
   page.locator("#dialog #salaryTotal").fill("100")
   page.locator("#dialog #salaryProviderPct").fill("3.5")
   page.locator("#dialog #salaryProfitPct").fill("7")
   page.locator("#dialog #salarySham").fill("2")
   expect(page.locator("#dialog #salaryNet")).to_have_text("+$5.00")
   page.locator("#dialog form button[type=submit]").click()
   expect(page.locator("#dialog")).not_to_be_visible()
   expect(page.locator("#sectionWindow")).to_be_visible()
   close_section()
   open_section("deposits")
   page.locator("#sectionView [data-deposit-tab=add]").click()
   page.locator("#dialog #depositMethod").select_option("sham_syp")
   expect(page.locator("#dialog #fxSite")).to_be_visible()
   page.locator("#dialog #depositAmount").fill("100000")
   page.locator("#dialog #depositSiteRate").fill("10000")
   page.locator("#dialog #depositBuyRate").fill("9000")
   expect(page.locator("#dialog #depositProfit")).not_to_have_text("—")
   page.keyboard.press("Escape")
   expect(page.locator("#dialog")).not_to_be_visible()
   close_section()
   assert not errors,(width,errors)
   assert page.evaluate("document.body.scrollWidth<=innerWidth+4"),width
   page.reload(wait_until="domcontentloaded")
   expect(page.locator("#view [data-detail=sales] .ref-kpi-value")).to_have_text("$130.00")
   ctx.close()
   print("PASS",width,height,"persistent dashboard, all sections, popup forms, live calculations, persistence")
  browser.close()
finally: server.shutdown()
