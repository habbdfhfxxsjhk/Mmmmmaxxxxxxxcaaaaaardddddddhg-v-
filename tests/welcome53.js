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
