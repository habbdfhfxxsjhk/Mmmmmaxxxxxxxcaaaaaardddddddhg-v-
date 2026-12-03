const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('glass-preview.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert(script,'Browser script exists');
new Function(script);
const knownIds=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(knownIds).size,knownIds.length,'no duplicate IDs');
const required=[...script.matchAll(/\$\('([^']+)'\)/g)].map(m=>m[1]);
assert.deepEqual([...new Set(required.filter(id=>!knownIds.includes(id)&&id!=='debtPayAmount'))],[],'all static IDs exist');
const nodes=new Map();
class Element{
constructor(id){this.id=id;this.value='';this.innerHTML='';this.textContent='';this.hidden=false;this.checked=false;this.open=false;this.dataset={};this.handlers={};this.children=[];this.classList={add(){},remove(){},toggle(){}};this.style={setProperty(){}}}
addEventListener(type,callback){(this.handlers[type]??=[]).push(callback)}
dispatch(type,event={}){for(const fn of this.handlers[type]||[])fn(event)}
querySelector(sel){return nodes.get(sel.slice(1))||null}
querySelectorAll(){return []}
setAttribute(){}append(x){this.children.push(x)}showModal(){this.open=true}close(){this.open=false}scrollIntoView(){}click(){}closest(){return null}
}
for(const id of knownIds)nodes.set(id,new Element(id));
const $=id=>nodes.get(id);
const root=$('mc-preview');root.querySelector=sel=>nodes.get(sel.slice(1))||null;
for(const [id,value] of Object.entries({depType:'usdt',depMode:'percent',depAmount:'50',depSiteFee:'3',depProviderFee:'1',depUsdtRate:'1',invCost:'32',invSales:'47',salaryTotal:'100',salaryProvider:'96',salaryOwn:'4',salarySham:'2',blurSlider:'15'}))$(id).value=value;
const map=new Map(),storage={getItem:key=>map.get(key)||null,setItem:(key,val)=>map.set(key,val),removeItem:key=>map.delete(key)};
const document={getElementById:id=>$(id),addEventListener(){},createElement:tag=>new Element(tag),hidden:false};
const DummyBlob=class{};
new Function('document','localStorage','console','confirm','Blob','URL','setTimeout','clearTimeout','setInterval',script)(document,storage,console,()=>true,DummyBlob,{createObjectURL:()=>'',revokeObjectURL(){}},()=>1,()=>{},()=>1);
const state=()=>JSON.parse(map.get('max-card-finance-pro-glass-demo-v2'));
const preventDefault=()=>({preventDefault(){}});
const capital=st=>Math.round((150+st.inventory.reduce((a,r)=>a+r.sales-r.cost,0)+st.deposits.reduce((a,r)=>a+r.profit,0)+st.salaryAudits.reduce((a,r)=>a+r.netProfit,0)+st.debts.filter(d=>d.kind==='receivable').reduce((a,d)=>a+d.paid,0)-st.debts.filter(d=>d.kind==='payable').reduce((a,d)=>a+d.amount,0))*100)/100;
const first=state();assert(first.inventory.length>=1);assert(first.deposits.length>=1);
const originalCapital=capital(first);
$('debtName').value='اختبار دين';$('debtAmount').value='5';$('debtDate').value=$('depDate').value;$('debtNote').value='اختبار';
$('debtForm').dispatch('submit',preventDefault());const created=state().debts.at(-1);
assert.equal(created.amount,5);assert.equal(capital(state()),originalCapital,'receivable creation has zero capital impact');
nodes.set('debtPayAmount',new Element('debtPayAmount'));
$('debtsTable').dispatch('click',{target:{closest:q=>q==='[data-debt-pay]'?{dataset:{debtPay:String(created.id)}}:null}});
assert.equal($('debtDialogFooter').children.length,2,'repayment dialog');
$('debtPayAmount').value='4';$('debtDialogFooter').children.at(-1).dispatch('click');
assert.match($('debtDialogTitle').textContent,/تأكيد/);
$('debtDialogFooter').children.at(-1).dispatch('click');
assert.match($('debtDialogTitle').textContent,/الباقي/);
$('debtDialogFooter').children.at(-2).dispatch('click');
const paid=state().debts.at(-1);assert.equal(paid.paid,4);assert.equal(paid.waived,0);assert.equal(paid.payments.length,1);assert.equal(capital(state()),originalCapital+4);
assert.match($('globalAuditTable').innerHTML,/استلام تسديد دين/,'repayment in full audit');
$('depType').value='sham_syp';$('depType').dispatch('change');$('depAmount').value='100000';$('depSiteRate').value='10000';$('depBuyRate').value='9000';$('depAmount').dispatch('input');$('depositForm').dispatch('submit',preventDefault());
assert.equal(state().deposits.at(-1).profit,1.11,'manual SYP FX profit');
const earlier=dateShift($('debtDate').value,-2),yesterday=dateShift($('debtDate').value,-1);
function dateShift(iso,n){const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
$('cycleStartInput').value=earlier;$('cycleEndInput').value=yesterday;
$('cycleSettingsForm').dispatch('submit',preventDefault());
assert(state().archivedCycles.length>=1,'past cycle archived automatically');
assert(state().cycle.start>yesterday,'next cycle opens');
const amountBefore=state().deposits.length;
$('depDate').value=yesterday;$('depType').value='usdt';$('depType').dispatch('change');$('depositForm').dispatch('submit',preventDefault());
assert.equal(state().deposits.length,amountBefore,'no deposit into archived period');
console.log('PASS: browser initialization, DOM IDs, dated debt receipts, capital ledger, FX formula, historical audit, cycle rollover, archived write lock');
