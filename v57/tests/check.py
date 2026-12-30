from playwright.sync_api import sync_playwright
import threading,http.server,os,shutil
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1320,'height':850})
 p.set_default_timeout(3500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://127.0.0.1:%s/'%server.server_port)
 p.evaluate("localStorage.mc_finance_v47_workspace='old';localStorage.mc_v53_before_deposits='old';localStorage.other='keep'")
 p.reload()
 assert p.evaluate("localStorage.other==='keep' && localStorage.mc_finance_v47_workspace==='old'")
 p.wait_for_timeout(1100)
 fog=p.locator('.valley')
 assert fog.evaluate("e=>getComputedStyle(e,'::before').animationName")=='drift'
 assert fog.evaluate("e=>getComputedStyle(e,'::after').animationName")=='lowFog'
 assert fog.evaluate("e=>getComputedStyle(e).pointerEvents")=='none'
 p.emulate_media(reduced_motion='reduce')
 assert not fog.is_visible()
 p.emulate_media(reduced_motion='no-preference')
 p.screenshot(path='/tmp/home.png')
 click=p.click
 def go(k):click('nav [data-page='+k+']')
 def fill(**args):
  for k,v in args.items():p.fill('[name='+k+']',v)
 def submit():
  click('form .primary');click('#yes')
 go('settings');click('article [data-page=add]');fill(a='1500',rate='150');submit()
 go('charge');fill(a='10',b='7')
 p.wait_for_timeout(450)
 assert p.inner_text('#answer')=='3.00 $',p.inner_text('#answer')
 submit()
 go('deposit');fill(a='0',b='20');submit()
 go('deposit');fill(a='100',b='100');submit()
 go('send');fill(a='5');submit()
 go('home');p.wait_for_timeout(1500)
 assert p.inner_text('.metric b')=='12.90 $'
 assert p.inner_text('.ring b')=='50.00%'
 assert p.evaluate("document.querySelector('circle:last-child').getBoundingClientRect().width>0")
 assert p.evaluate("getComputedStyle(document.querySelector('circle:last-child')).strokeDasharray").startswith('50')
 raw=p.evaluate('localStorage.maxcard_mist57')
 click('#calc')
 for n in "2+3=":p.get_by_role("button",name=n,exact=True).click()
 assert p.inner_text('output')=='5'
 assert raw==p.evaluate('localStorage.maxcard_mist57')
 click('#close');go('send');click('[data-del]');click('#yes')
 go('charge');click('[data-edit]');fill(b='8');submit()
 p.reload();p.wait_for_timeout(1000)
 assert p.inner_text('.metric b')=='12.00 $'
 for w in [1024,820,390]:
  p.set_viewport_size({'width':w,'height':740})
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  go('add');fill(a='1500',rate='150');click('form .primary')
  if w==820:p.screenshot(path='/tmp/tab.png')
  click('#no');go('home')
 go('salary');fill(b='100',provider='2',commission='5',rate='10000',client='9900')
 click('#pay')
 assert p.input_value('[name=a]')=='920700.00'
 p.wait_for_timeout(500)
 assert p.inner_text('#answer')=='5.93 $'
 submit()
 go('home');p.wait_for_timeout(1300)
 assert p.inner_text('.metric b')=='17.93 $'
 assert not errors,errors
 print('Browser passed')