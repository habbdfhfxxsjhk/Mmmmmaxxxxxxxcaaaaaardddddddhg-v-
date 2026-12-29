const assert=require('node:assert/strict'),vm=require('node:vm'),src=require('node:fs').readFileSync('welcome.js','utf8')
function run(day){
 let cb,done=false,words=[],els={strong:{},div:{},button:{}}
 const d={querySelector:k=>els[k],showModal(){},close(){done=true}}
 const document={createElement:()=>d,body:{append(){}},addEventListener(){},removeEventListener(){}}
 vm.runInNewContext(src,{document,Date:class extends Date{constructor(){super(day)}},setTimeout(fn,n){assert.equal(n,1000);cb=fn;words.push(els.strong.textContent)}})
 for(let i=0;i<3;i++)cb()
 assert(done);assert.equal(new Set(words).size,3);return words
}
let last=[]
for(let day=0;day<32;day++){
 const words=run(Date.UTC(2026,11,28+day,9))
 assert(!words.some(t=>last.includes(t)));last=words
}
console.log('32 daily sequences passed')
// Reloading in Damascus on the same day should not block the workspace again.
const cache=new Map()
let opened=0
function visit(time){
 const dialog={querySelector:()=>({}),showModal(){opened++}}
 vm.runInNewContext(src,{Date:class extends Date{constructor(){super(time)}},
  localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)},
  document:{createElement:()=>dialog,body:{append(){}},addEventListener(){},removeEventListener(){}},setTimeout(){}})
}
visit('2026-12-29T20:58:00Z')
visit('2026-12-29T20:59:00Z')
assert.equal(opened,1)
visit('2026-12-29T21:00:00Z')
assert.equal(opened,2)
