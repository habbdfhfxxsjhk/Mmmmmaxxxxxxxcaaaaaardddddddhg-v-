// Exercise the UI's template and event routing without a browser or production data.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const load=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
const events={},nodes=new Map(),storage=new Map()
const empty=()=>{}
function el(key){
 if(!nodes.has(key))nodes.set(key,{style:{setProperty:empty},dataset:{},setAttribute:empty,removeAttribute:empty,addEventListener:empty,
  classList:{add:empty,remove:empty,toggle:empty,contains:()=>false},append:empty,focus:empty,querySelector:()=>null,querySelectorAll:()=>[],
  close(){this.open=false},showModal(){this.open=true}})
 return nodes.get(key)
}
const document={querySelector:el,querySelectorAll:()=>[],documentElement:el('html'),body:el('body'),
 addEventListener:(k,fn)=>(events[k]??=[]).push(fn)}
const env={document,structuredClone,crypto,Intl,console,navigator:{},innerWidth:1280,scrollTo:empty,addEventListener:empty,setTimeout:empty,clearTimeout:empty,
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}}
env.window=env
vm.createContext(env)
const run=name=>vm.runInContext(load(name),env,{filename:name})
for(const f of ['accounting','reconciliation','deposit-register','wallet-ledger','monthly','workspace'])run(f+'.js')
const E=env.MCFinance,W=env.MCWorkspace,today=E.localToday()
function press(dataset){
 const target={dataset,closest:s=>s==='button'?target:null}
 for(const fn of events.click)fn({target})
 assert.notEqual(el('#toast').className,'error',el('#toast').textContent)
}
function renderAll(){
 run('app.js')
 const keys=[...el('#nav').innerHTML.matchAll(/data-nav="([^"]+)"/g)].map(x=>x[1])
 assert.equal(keys.length,18)
 const before=storage.get(W.KEY)
 for(const nav of keys){
  press({nav})
  const html=el('#main').innerHTML
  assert.match(html,/<h1>[^<]+<\/h1>/)
  assert.doesNotMatch(html,/NaN|undefined|تعذر التحقق من السجلات|<unsafe>/,nav)
  if(nav==='deposit')assert.match(html,/v35-deposit-pending/)
  if(nav==='dashboard')assert.match(html,/deskTasks/)
 }
 assert.equal(storage.get(W.KEY),before)
}
renderAll()
const s=W.create()
E.addEntry(s,'charge',today,{sales:'110',cost:'75',note:'<unsafe>'})
E.addEntry(s,'expense',today,{amount:'4'})
E.addEntry(s,'salary',today,{total:'100',profitPct:'4',providerPct:'3.5',sham:'2'})
const q={simple53:true,date:today,method:'sham_syp',original:'120000',siteRate:'12000',buyRate:'10000'}
const rec=E.depositRegister.register(s,[q,{...q,method:'usdt',original:'100'}])
E.depositRegister.confirmBatch(s,[rec[0].id],'test')
W.save(env.localStorage,null,s)
for(const k of Object.keys(events))delete events[k]
renderAll()
press({nav:'deposit'})
assert.match(el('#main').innerHTML,/120000 SYP/)
assert.match(el('#main').innerHTML,/بانتظار التأكيد · 1/)
press({action:'short-period',id:'today'})
assert.match(el('#main').innerHTML,/\$2\.00/)
console.log('18 templates rendered with empty and populated ledgers')
