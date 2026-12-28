/* MAX CARD FINANCE V47 — isolated local workspace. */
(function(root){
'use strict';
const E=typeof module!=='undefined'&&module.exports?require('./accounting.js'):root.MCFinance;
const KEY='mc_finance_v47_workspace',PREF='mc_finance_v47_preferences',STUDIO='mc_finance_v47_studio';
const RECOVERY='mc_v53_before_deposits';
const active=new Set([KEY,PREF,STUDIO,RECOVERY]);
function purgeLegacy(storage){
 const removed=[];
 for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k&&/^mc_finance_/i.test(k)&&!active.has(k))removed.push(k)}
 for(const k of removed)storage.removeItem(k);
 return removed;
}
function create(){const s=E.makeState();s.startingCapitalCents=0;s.settings.defaultSiteFee=0;s.settings.salaryProfitPct=0;s.settings.workspaceGeneration=47;s.settings.batch53=true;s.settings.defaultMethod="syriatel";return s}
function verify(s){
 E.verify(s);
 if(s.settings.workspaceGeneration!==47)throw Error('هذه نسخة من إصدار سابق؛ مساحة V47 لا تستورد البيانات القديمة');
 if('partnership' in s.settings||s.entries.some(e=>e.data?.partner)||s.cycles.some(c=>'partnership' in c))throw Error('النسخة تحتوي على بيانات توزيع قديمة غير مدعومة');
 // Bound every possible subtotal, including periods with exclusions.
 const limit=BigInt(Number.MAX_SAFE_INTEGER);
 let capital=BigInt(Math.abs(s.startingCapitalCents)),gross=0n,profit=0n;
 for(const m of s.movements)if(!m.voided){
  capital+=BigInt(Math.abs(m.capitalCents));
  profit+=BigInt(Math.abs(m.profitCents));
 }
 for(const e of s.entries)if(!e.voided){
  const value=e.data.equivalentCents??e.data.salesCents??e.data.totalCents??e.data.amountCents??0;
  if(!Number.isSafeInteger(value)||value<0)throw Error('قيمة القيد غير صالحة');
  gross+=BigInt(value);
 }
 if(capital>limit||gross>limit||profit>limit)throw Error('المجموع يتجاوز دقة الحساب المسموحة');
 return true;
}
// Preserve the balance of each previously linked wallet per day.
function carryWallets(s){
 const wallets=E.wallets;
 if(!wallets||!wallets.cfg(s).length)return;
 const before=wallets.report(s,E.localToday()).wallets;
 const movements=wallets.log(s).slice();
 for(const w of before){
  const totals=new Map();
  for(const row of w.rows)if(row.kind==='deposit')
   totals.set(row.date,(totals.get(row.date)||0n)+BigInt(row.amount));
  for(const [date,n] of totals){
   if(!n)continue;
   const id=E.id();
   movements.push({id,date,kind:'in',reference:'تسوية رصيد '+date+' · '+id.slice(0,8),
    note:'حفظ الرصيد السابق عند التحديث',legs:[{wallet:w.id,amount:String(n)}],createdAt:new Date().toISOString()});
  }
 }
 s.settings.walletMovesV36=movements;
 return before.map(w=>w.balance);
}
// V53 removes old deposit rows once. Keep each day's closing capital unchanged.
function resetDeposits(s){
 const balances=carryWallets(s);
 const old=E.ledger(s).closingCapitalCents,byDay=new Map();
 for(const m of s.movements)if(m.source==='deposit'&&!m.voided)
  byDay.set(m.date,(byDay.get(m.date)||0)+m.capitalCents);
 s.entries=s.entries.filter(e=>e.kind!=='deposit');
 s.movements=s.movements.filter(m=>m.source!=='deposit');
 s.audit=s.audit.filter(a=>a.entity!=='deposit');
 for(const k of ['depositRegisterV35','lastDeposit','customMethods','disabledMethods'])delete s.settings[k];
 if(!['syriatel','sham_syp','usdt','other'].includes(s.settings.defaultMethod))s.settings.defaultMethod='syriatel';
 const carry=create();
 for(const [date,n] of byDay)if(n)E.addEntry(carry,'capital',date,{amount:n/100,note:'تسوية صافي الإيداعات السابقة لحفظ الرصيد'});
 s.entries.push(...carry.entries);s.movements.push(...carry.movements);s.audit.push(...carry.audit);
 for(const c of s.cycles){
  if(![...byDay.keys()].some(d=>d>=c.start&&d<=c.end))continue;
  const l=E.ledger(s,c.start,c.end);
  if(c.closingCapitalCents!==l.closingCapitalCents)throw Error('تعذر التحقق من رصيد الفترة');
  c.profitCents=l.profitCents;c.capitalChangeCents=l.capitalChangeCents;
  c.recordCount=E.entriesIn(s,c.start,c.end).length+s.debts.filter(d=>d.date>=c.start&&d.date<=c.end).length;
 }
 if(E.ledger(s).closingCapitalCents!==old)throw Error('توقف التحديث لحماية الرصيد');
 if(balances){
  const after=E.wallets.report(s,E.localToday()).wallets;
  if(after.some((w,i)=>w.balance!==balances[i]))throw Error('توقف التحديث لحماية أرصدة المحافظ');
 }
 s.settings.batch53=true;
}
function read(storage){

 const raw=storage.getItem(KEY),state=raw===null?create():JSON.parse(raw);
 verify(state);
 if(!state.settings.batch53){
  const legacy=state.entries.some(e=>e.kind==='deposit')||state.settings.depositRegisterV35?.length;
  if(legacy&&raw!==null){
   const existing=storage.getItem(RECOVERY);
   if(existing!==null&&existing!==raw)throw Error('توجد نسخة سابقة مختلفة. احتفظ بالنسختين قبل المتابعة');
   if(existing===null)storage.setItem(RECOVERY,raw);
   if(storage.getItem(RECOVERY)!==raw)throw Error('تعذر تأمين نسخة ما قبل التحديث');
  }
  resetDeposits(state);
  if(raw!==null)return {raw:save(storage,raw,state),state};
 }
 return {raw,state};
}
function save(storage,expected,next){
 if(storage.getItem(KEY)!==expected)throw Error('تغيرت السجلات في تبويب آخر؛ حدّث الصفحة أولاً');
 verify(next);const raw=JSON.stringify(next);storage.setItem(KEY,raw);return raw;
}
function csvCell(value){
 const x=String(value??'');
 const unsafe=typeof value!=='number'&&/^(?:[\s\u0000-\u001f\ufeff]*[=+@-]|[\t\r\n])/.test(x);
 return '"'+(unsafe?"'"+x:x).replace(/"/g,'""')+'"';
}
const api={KEY,RECOVERY,PREF,STUDIO,purgeLegacy,create,verify,read,save,csvCell};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MCWorkspace=api;
})(typeof window!=='undefined'?window:globalThis);
