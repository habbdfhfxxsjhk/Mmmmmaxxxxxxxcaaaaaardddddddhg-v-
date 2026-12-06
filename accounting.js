/* MAX CARD FINANCE PRO - pure, deterministic accounting core.  No external dependencies. */
(function (global) {
'use strict';
const VERSION=4, DEFAULT_CAPITAL=15000;
const isoNow=()=>new Date().toISOString();
function localToday(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function parseDate(s){if(!/^\d{4}-\d\d-\d\d$/.test(String(s)))throw Error('تاريخ غير صالح'); const d=new Date(s+'T12:00:00');if(Number.isNaN(d.getTime())||localToday(d)!==s)throw Error('تاريخ غير صالح');return d}
function plusDays(s,days){const d=parseDate(s);d.setDate(d.getDate()+days);return localToday(d)}
function diffDays(a,b){return Math.round((parseDate(b)-parseDate(a))/86400000)+1}
function round(num){if(!Number.isFinite(num))throw Error('رقم غير صالح');return Math.round((num+Number.EPSILON)*100)/100}
function cents(n,{allowZero=true,allowNegative=false,max=1e10}={}){if(n===''||n===null||n===undefined||!Number.isFinite(Number(n)))throw Error('مبلغ غير صالح');const val=Number(n);if(Math.abs(val)>max||(!allowNegative&&val<0)||(!allowZero&&val===0))throw Error('مبلغ خارج المجال');if(Math.abs(val*100-Math.round(val*100))>0.0001)throw Error('أدخل الدولار بخانتين عشريتين');return Math.round(val*100)}
function positive(n,max=1e12){const v=Number(n);if(n===''||n===null||n===undefined||!Number.isFinite(v)||v<=0||v>max)throw Error('المبلغ أو سعر الصرف غير صالح');return v}
function nonNegative(n,max=1e10){const v=Number(n);if(n===''||n===null||n===undefined||!Number.isFinite(v)||v<0||v>max)throw Error('المبلغ غير صالح');return v}
function percent(n){const v=nonNegative(n,100);return v}

/* New percentage-based salary withdrawal settlement.
   Provider fee = withdrawal * provider commission %.
   Site commission = withdrawal * profit commission %.
   Provider fee is INFORMATIVE ONLY: it does not reduce the site's profit.
   Net = site fee - fixed USD Sham Cash purchase fee.
   Round each actual money leg to cents before netting to prevent floating drift. */
function calculateSalary(fields){
 const totalCents=cents(fields.total,{allowZero:false});
 const providerPct=percent(fields.providerPct);
 const profitPct=percent(fields.profitPct);
 const shamCents=cents(fields.sham);
 const providerFeeCents=Math.round(totalCents*providerPct/100);
 const siteFeeCents=Math.round(totalCents*profitPct/100);
 const beforeShamCents=siteFeeCents; // Provider fee belongs to provider, not our expenses
 const netProfitCents=beforeShamCents-shamCents;
 if(![providerFeeCents,siteFeeCents,beforeShamCents,netProfitCents].every(Number.isSafeInteger))throw Error('قيمة حساب الرواتب خارج الحدود');
 return {totalCents,providerPct,profitPct,providerFeeCents,siteFeeCents,beforeShamCents,shamCents,netProfitCents,
 data:{totalCents,providerPct,profitPct,providerFeeCents,siteFeeCents,beforeShamCents,shamCents,calculationVersion:2}};
}


/* Live salary assessment: read-only and calculated from the exact settlement
   used by addEntry. Break-even is searched in 0.01%-steps using cents,
   so the advice follows the same rounding as the financial ledger. */
function analyzeSalary(fields){
 const c=calculateSalary(fields);
 const gainCents=Math.max(0,c.netProfitCents),lossCents=Math.max(0,-c.netProfitCents);
 const neededFeeCents=c.shamCents;
 let breakEvenPct=null;
 if(neededFeeCents<=c.totalCents){
  let lo=0,hi=10000;
  while(lo<hi){const mid=Math.floor((lo+hi)/2);
   if(Math.round(c.totalCents*mid/10000)>=neededFeeCents)hi=mid;else lo=mid+1;
  }
  breakEvenPct=lo/100;
 }
 const outcome=c.netProfitCents>0?'profit':c.netProfitCents<0?'loss':'even';
 const reason=c.shamCents>c.beforeShamCents?'sham-not-covered':
    c.netProfitCents===0?'break-even':'covered';
 const coveragePct=c.shamCents===0?(c.beforeShamCents>=0?100:0):Math.max(0,Math.min(100,Math.round(c.beforeShamCents/c.shamCents*100)));
 return {...c,gainCents,lossCents,outcome,reason,breakEvenPct,coveragePct,
  netMarginPct:c.netProfitCents*100/c.totalCents,
  gapCents:lossCents};
}

function id(){return (global.crypto?.randomUUID?.()||('mc'+Date.now()+Math.random().toString(16).slice(2)))}
function makeState(start=localToday()){const ym=start.slice(0,7);const y=Number(ym.slice(0,4)),m=Number(ym.slice(5));return {schema:VERSION,createdAt:isoNow(),startingCapitalCents:DEFAULT_CAPITAL,currentCycle:{start:ym+'-01',end:localToday(new Date(y,m,0))},cycles:[],entries:[],debts:[],movements:[],audit:[],settings:{currencies:[{code:'JOD',name:'دينار أردني'},{code:'EGP',name:'جنيه مصري'},{code:'IQD',name:'دينار عراقي'},{code:'LBP',name:'ليرة لبنانية'}],reminderHour:1,defaultSiteFee:3,glass:16,compact:false,motion:true}}}
function assertDate(s,now=localToday()){parseDate(s);if(s>now)throw Error('لا يمكن تسجيل عملية بتاريخ مستقبلي')}
function isArchived(st,date){return st.cycles.some(c=>c.start<=date&&date<=c.end)}
function assertWritable(st,date,now=localToday()){assertDate(date,now);if(isArchived(st,date))throw Error('هذا التاريخ مؤرشف ومغلق. أضف حركة تصحيح بتاريخ دورة مفتوحة')}
function audit(st,action,entity,entityId,date,message,before=null,after=null){st.audit.push({id:id(),createdAt:isoNow(),date,action,entity,entityId,message,before:before===null?null:structuredClone(before),after:after===null?null:structuredClone(after)})}
function movement(st,source,sourceId,date,label,profitCents,capitalCents,meta={}){const obj={id:id(),source,sourceId,date,label,profitCents,capitalCents,meta,createdAt:isoNow(),voided:false};st.movements.push(obj);return obj}
function addEntry(st,kind,date,fields){assertWritable(st,date);let data,profit=0,capital=0,label='';
 if(kind==='charge'){const salesCents=cents(fields.sales,{allowZero:true}),costCents=cents(fields.cost,{allowZero:true});if(salesCents+costCents<=0)throw Error('أدخل مبيعات أو مشتريات');profit=salesCents-costCents;capital=profit;data={salesCents,costCents,note:String(fields.note||'').slice(0,200)};label='جرد موقع الشحن';}
 else if(kind==='salary'){const calc=calculateSalary(fields);profit=calc.netProfitCents;capital=profit;data=calc.data;label='جرد سحب الرواتب';}
 else if(kind==='deposit'){const calc=calculateDeposit(fields);data=calc.data;profit=calc.profitCents;capital=profit;label='إيداع '+calc.data.methodLabel;}
 else if(kind==='expense'){const amountCents=cents(fields.amount,{allowZero:false});profit=-amountCents;capital=-amountCents;data={amountCents,category:String(fields.category||'عام').slice(0,80),note:String(fields.note||'').slice(0,400)};label='مصروف: '+data.category;}
 else if(kind==='capital'){const adjustmentCents=cents(fields.amount,{allowNegative:true,allowZero:false});if(adjustmentCents===0)throw Error('التعديل لا يمكن أن يكون صفراً');data={adjustmentCents,note:String(fields.note||'').slice(0,300)};capital=adjustmentCents;label=adjustmentCents>0?'إضافة رأس مال':'سحب رأس مال';}
 else throw Error('نوع العملية غير مدعوم');
 const item={id:id(),kind,date,data,profitCents:profit,capitalCents:capital,createdAt:isoNow(),updatedAt:null,voided:false};st.entries.push(item);movement(st,kind,item.id,date,label,profit,capital);audit(st,'create',kind,item.id,date,'إنشاء '+label,null,item);return item}
const METHOD_LABEL={syriatel:'سيريتل كاش',sham_syp:'شام كاش ليرة',sham_usd:'شام كاش دولار',usdt:'USDT'};
function calculateDeposit(f){const method=String(f.method||'');const original=positive(f.original);let data={method,original,methodLabel:METHOD_LABEL[method]||'',currency:'',mode:'',siteRate:null,buyRate:null,conversionRate:null,siteFee:null,providerFee:null,usdtBuyRate:null,equivalentCents:0};let profitUSD=0,equiv=0;
 if(['syriatel','sham_syp'].includes(method)||(method==='other'&&f.mode==='exchange')){const siteRate=positive(f.siteRate),buyRate=positive(f.buyRate);data.siteRate=siteRate;data.buyRate=buyRate;data.currency=method==='other'?validCurrency(f.currency):'SYP';data.mode='exchange';data.methodLabel=method==='other'?data.currency:METHOD_LABEL[method];equiv=original/siteRate;profitUSD=(original/buyRate)-equiv;}
 else if(method==='usdt'){data.currency='USDT';data.mode='percent';equiv=original;data.siteFee=percent(f.siteFee);data.providerFee=percent(f.providerFee);profitUSD=equiv*(data.siteFee-data.providerFee)/100;}
 else if(method==='sham_usd'){data.currency='USD';data.mode='percent';equiv=original;data.siteFee=percent(f.siteFee);data.providerFee=percent(f.providerFee);data.usdtBuyRate=positive(f.usdtBuyRate,1000);profitUSD=equiv*(data.siteFee-data.providerFee)/100-equiv*(data.usdtBuyRate-1);}
 else if(method==='other'&&f.mode==='percent'){data.currency=validCurrency(f.currency);data.mode='percent';data.methodLabel=data.currency;data.conversionRate=positive(f.conversionRate);data.siteFee=percent(f.siteFee);data.providerFee=percent(f.providerFee);equiv=original/data.conversionRate;profitUSD=equiv*(data.siteFee-data.providerFee)/100;}
 else throw Error('طريقة الإيداع غير مدعومة');
 data.equivalentCents=Math.round(equiv*100);const profitCents=Math.round(profitUSD*100);if(!Number.isSafeInteger(data.equivalentCents)||!Number.isSafeInteger(profitCents)||Math.abs(profitCents)>1e12)throw Error('قيمة الإيداع خارج الحدود');return {data,profitCents};}
function validCurrency(code){const c=String(code||'').trim().toUpperCase();if(!/^[A-Z]{3,8}$/.test(c))throw Error('رمز العملة غير صالح');return c}
function replaceEntry(st,entryId,date,fields){const old=st.entries.find(x=>x.id===entryId&&!x.voided);if(!old)throw Error('العملية غير موجودة');assertWritable(st,old.date);assertWritable(st,date);if(!['deposit','charge','salary','expense','capital'].includes(old.kind))throw Error('نوع غير قابل للتعديل');const snapshot=structuredClone(old);const newEntry=addEntry(st,old.kind,date,fields);const movementOld=st.movements.find(x=>x.sourceId===old.id&&!x.voided);if(movementOld)movementOld.voided=true;old.voided=true;newEntry.replaces=old.id;audit(st,'revise',old.kind,newEntry.id,date,'تصحيح موثّق للسجل '+old.id,snapshot,newEntry);return newEntry}
function voidEntry(st,entryId){const old=st.entries.find(x=>x.id===entryId&&!x.voided);if(!old)throw Error('السجل غير موجود');assertWritable(st,old.date);const before=structuredClone(old);old.voided=true;for(const m of st.movements)if(m.sourceId===old.id)m.voided=true;audit(st,'void',old.kind,old.id,localToday(),'إلغاء سجل مفتوح مع حفظ الأثر',before,old);return old}
function addDebt(st,kind,date,fields){assertWritable(st,date);if(!['receivable','payable'].includes(kind))throw Error('نوع الدين غير صالح');const amountCents=cents(fields.amount,{allowZero:false}),name=String(fields.name||fields.note||'').trim().slice(0,150);if(!name)throw Error('أدخل اسم الشخص أو سبب الدين');const item={id:id(),kind,date,amountCents,name,note:String(fields.note||'').slice(0,400),repaidCents:0,waivedCents:0,payments:[],waivers:[],createdAt:isoNow()};st.debts.push(item);
 // Business-specific rule: payable is deducted immediately on recognition, not again on settlement.
 if(kind==='payable')movement(st,'payable_create',item.id,date,'التزام على الموقع: '+name,0,-amountCents);
 audit(st,'create','debt',item.id,date,kind==='receivable'?'تسجيل دين للموقع (دون أثر على رأس المال)':'تسجيل دين على الموقع (خصم رأس المال مرة واحدة)',null,item);return item}
function remainingDebt(d){return d.amountCents-d.repaidCents-d.waivedCents}
function repayDebt(st,debtId,date,amount){const d=st.debts.find(x=>x.id===debtId);if(!d)throw Error('الدين غير موجود');assertWritable(st,date);if(date<d.date)throw Error('تاريخ التسديد يسبق تاريخ الدين');const amountCents=cents(amount,{allowZero:false});if(amountCents>remainingDebt(d))throw Error('المبلغ أكبر من المتبقي');const p={id:id(),date,amountCents,createdAt:isoNow()};d.payments.push(p);d.repaidCents+=amountCents;
 // Business-specific rule: receivable paid adds capital but NOT profit; payable paid has no second capital deduction.
 movement(st,'repayment',p.id,date,d.kind==='receivable'?'قبض دين من '+d.name:'تسديد التزام لـ '+d.name,0,d.kind==='receivable'?amountCents:0,{debtId:d.id,kind:d.kind});audit(st,'repay','debt',d.id,date,'تسديد '+(amountCents/100).toFixed(2)+' USD',{remainingCents:remainingDebt(d)+amountCents},{remainingCents:remainingDebt(d),payment:p});return p}
function waiveDebt(st,debtId,date,amount){const d=st.debts.find(x=>x.id===debtId);if(!d||d.kind!=='receivable')throw Error('الإسقاط متاح للديون المستحقة للموقع فقط');assertWritable(st,date);if(date<d.date)throw Error('تاريخ الإسقاط غير صالح');const amountCents=cents(amount,{allowZero:false});if(amountCents>remainingDebt(d))throw Error('المبلغ أكبر من المتبقي');d.waivedCents+=amountCents;const w={id:id(),date,amountCents};d.waivers.push(w);movement(st,'debt_waiver',w.id,date,'إسقاط دين: '+d.name,0,0,{debtId});audit(st,'waive','debt',d.id,date,'إسقاط غير نقدي '+(amountCents/100).toFixed(2)+' USD',null,w);return w}
function entriesIn(st,from='',to=''){if(from)parseDate(from);if(to)parseDate(to);if(from&&to&&from>to)throw Error('بداية الفترة بعد نهايتها');return st.entries.filter(x=>!x.voided&&(!from||x.date>=from)&&(!to||x.date<=to))}
function movementsIn(st,from='',to=''){return st.movements.filter(x=>!x.voided&&(!from||x.date>=from)&&(!to||x.date<=to))}
function sum(arr,key){return arr.reduce((n,x)=>n+(x[key]||0),0)}
function ledger(st,from='',to=''){const moves=movementsIn(st,from,to);const before=movementsIn(st,'',from?plusDays(from,-1):'');const opening=from?st.startingCapitalCents+sum(before,'capitalCents'):st.startingCapitalCents;
 return {from,to,moves,openingCapitalCents:opening,profitCents:sum(moves,'profitCents'),capitalChangeCents:sum(moves,'capitalCents'),closingCapitalCents:opening+sum(moves,'capitalCents')};}
function capitalAsOf(st,date=localToday()){return st.startingCapitalCents+sum(movementsIn(st,'',date),'capitalCents')}
function closeCycle(st,now=localToday(),force=false){const c=st.currentCycle;if(!c)throw Error('لا توجد دورة');parseDate(c.start);parseDate(c.end);if(c.start>c.end)throw Error('تواريخ الدورة غير صحيحة');if(!force&&c.end>=now)throw Error('الدورة لم تنتهِ بعد');if(force&&c.end>now)throw Error('لا يمكن إغلاق تاريخ في المستقبل');if(st.cycles.some(x=>x.start<=c.end&&x.end>=c.start))throw Error('الدورة تتداخل مع دورة مغلقة');const snap=ledger(st,c.start,c.end);const sealed={id:id(),start:c.start,end:c.end,closedAt:isoNow(),openingCapitalCents:snap.openingCapitalCents,profitCents:snap.profitCents,capitalChangeCents:snap.capitalChangeCents,closingCapitalCents:snap.closingCapitalCents,recordCount:entriesIn(st,c.start,c.end).length+st.debts.filter(d=>d.date>=c.start&&d.date<=c.end).length,manual:!!force};st.cycles.push(sealed);audit(st,'close','cycle',sealed.id,c.end,'إغلاق دورة '+c.start+' - '+c.end,null,sealed);
 const days=diffDays(c.start,c.end);const start=plusDays(c.end,1);st.currentCycle={start,end:plusDays(start,days-1)};return sealed}
function advanceCycles(st,now=localToday()){let count=0;while(st.currentCycle.end<now&&count<4000){closeCycle(st,now,false);count++}return count}
function setCycle(st,from,to){parseDate(from);parseDate(to);const len=diffDays(from,to);if(from>to||len>3660)throw Error('المدة غير صالحة أو تتجاوز عشر سنوات');const last=st.cycles.at(-1);if(last&&from<=last.end)throw Error('الدورة تتداخل مع الأرشيف');const prev=structuredClone(st.currentCycle);st.currentCycle={start:from,end:to};audit(st,'configure','cycle','current',localToday(),'تغيير فترة الدورة',prev,st.currentCycle);return st.currentCycle}
function monthSummary(st,year){const months=[];for(let m=1;m<=12;m++){const a=year+'-'+String(m).padStart(2,'0')+'-01';const last=localToday(new Date(Number(year),m,0));const items=entriesIn(st,a,last);const l=ledger(st,a,last);months.push({month:a.slice(0,7),salesCents:sum(items.filter(x=>x.kind==='charge').map(x=>x.data),'salesCents'),costCents:sum(items.filter(x=>x.kind==='charge').map(x=>x.data),'costCents'),profitCents:l.profitCents,capitalChangeCents:l.capitalChangeCents,count:items.length})}return months}
function validateImport(st){if(!st||st.schema!==VERSION||!Array.isArray(st.entries)||!Array.isArray(st.debts)||!Array.isArray(st.movements)||!Array.isArray(st.audit)||!Array.isArray(st.cycles)||!st.currentCycle||!st.settings)throw Error('ملف النسخة غير متوافق مع الإصدار الحالي');
 if(cents(st.startingCapitalCents/100,{allowNegative:true})!==st.startingCapitalCents)throw Error('رأس المال غير صالح');if(st.entries.length+st.movements.length+st.debts.length+st.audit.length>500000)throw Error('حجم النسخة أكبر من الحد المسموح');if(st.cycles.length>5000)throw Error('عدد دورات غير مقبول');
 const ids=new Set();for(const collection of [st.entries,st.debts,st.movements,st.audit,st.cycles])for(const item of collection){if(!item||typeof item.id!=='string'||ids.has(item.id))throw Error('معرف عملية غير صالح أو مكرر');ids.add(item.id);if(item.date)parseDate(item.date)}
 for(const e of st.entries){if(!['charge','salary','deposit','expense','capital'].includes(e.kind)||!Number.isSafeInteger(e.profitCents)||!Number.isSafeInteger(e.capitalCents)||typeof e.voided!=='boolean'||!e.data)throw Error('سجل مالي غير صالح')}
 for(const m of st.movements){if(!Number.isSafeInteger(m.profitCents)||!Number.isSafeInteger(m.capitalCents)||typeof m.voided!=='boolean'||!m.date)throw Error('حركة مالية غير صالحة')}
 for(const d of st.debts){if(!['receivable','payable'].includes(d.kind)||!Number.isSafeInteger(d.amountCents)||!Number.isSafeInteger(d.repaidCents)||!Number.isSafeInteger(d.waivedCents)||d.repaidCents+d.waivedCents>d.amountCents||!Array.isArray(d.payments)||!Array.isArray(d.waivers))throw Error('دين غير صالح')}
 parseDate(st.currentCycle.start);parseDate(st.currentCycle.end);for(const c of st.cycles){parseDate(c.start);parseDate(c.end);if(c.end<c.start||!Number.isSafeInteger(c.closingCapitalCents))throw Error('دورة مؤرشفة غير صالحة')}
 return true}
const api={VERSION,makeState,localToday,parseDate,plusDays,diffDays,cents,round,positive,percent,calculateSalary,analyzeSalary,addEntry,calculateDeposit,replaceEntry,voidEntry,addDebt,remainingDebt,repayDebt,waiveDebt,entriesIn,movementsIn,ledger,capitalAsOf,closeCycle,advanceCycles,setCycle,monthSummary,isArchived,assertWritable,validateImport,id};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
global.MCFinance=api;
})(typeof window!=='undefined'?window:globalThis);
(function(E){'use strict';
const copy=structuredClone, sum=(xs,k)=>xs.reduce((n,x)=>n+Number(x[k]||0),0);
function range(from,to){E.parseDate(from);E.parseDate(to);if(from>to)throw Error('بداية الفترة بعد نهايتها');return {from,to}}
function selected(s,r,ex=[]){range(r.from,r.to);for(const x of ex)range(x.from,x.to);const inside=d=>d>=r.from&&d<=r.to&&!ex.some(x=>d>=x.from&&d<=x.to);const rows=s.entries.filter(e=>!e.voided&&inside(e.date)),moves=s.movements.filter(m=>!m.voided&&inside(m.date));const debt=(k)=>s.debts.filter(d=>d.kind===k&&d.date<=r.to).map(d=>({d,remaining:d.amountCents-sum(d.payments.filter(p=>p.date<=r.to),'amountCents')-sum(d.waivers.filter(p=>p.date<=r.to),'amountCents')}));return {rows,moves,profit:sum(moves,'profitCents'),capitalChange:sum(moves,'capitalCents'),capital:E.capitalAsOf(s,r.to),opening:E.capitalAsOf(s,E.plusDays(r.from,-1)),sales:sum(rows.filter(e=>e.kind==='charge').map(e=>e.data),'salesCents'),cost:sum(rows.filter(e=>e.kind==='charge').map(e=>e.data),'costCents'),deposits:sum(rows.filter(e=>e.kind==='deposit').map(e=>e.data),'equivalentCents'),expenses:sum(rows.filter(e=>e.kind==='expense').map(e=>e.data),'amountCents'),receivables:sum(debt('receivable'),'remaining'),payables:sum(debt('payable'),'remaining')}}
function log(s,action,entity,entityId,date,message,before=null,after=null){s.audit.push({id:E.id(),createdAt:new Date().toISOString(),date,action,entity,entityId,message,before:copy(before),after:copy(after)})}
function seal(s,from,to,now=E.localToday()){range(from,to);if(to>now)throw Error('لا يمكن إغلاق فترة مستقبلية');if(s.cycles.some(c=>c.start<=to&&c.end>=from))throw Error('الفترة تتداخل مع فترة مغلقة');const l=E.ledger(s,from,to),c={id:E.id(),start:from,end:to,closedAt:new Date().toISOString(),openingCapitalCents:l.openingCapitalCents,profitCents:l.profitCents,capitalChangeCents:l.capitalChangeCents,closingCapitalCents:l.closingCapitalCents,recordCount:E.entriesIn(s,from,to).length+s.debts.filter(d=>d.date>=from&&d.date<=to).length,manual:true};s.cycles.push(c);s.cycles.sort((a,b)=>a.start.localeCompare(b.start));log(s,'close','cycle',c.id,to,'إغلاق فترة محددة',null,c);return c}
function setPeriod(s,from,to){range(from,to);const before=copy(s.currentCycle);s.currentCycle={start:from,end:to};log(s,'configure','cycle','current',E.localToday(),'تعيين فترة العمل',before,s.currentCycle)}
function preserveClosed(old,next){for(const c of old.cycles){const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);if(!next.cycles.some(x=>equal(x,c)))throw Error('النسخة لا تحافظ على الفترة المغلقة');for(const k of ['entries','movements']){const a=old[k].filter(x=>x.date>=c.start&&x.date<=c.end),b=next[k].filter(x=>x.date>=c.start&&x.date<=c.end);if(!equal(a,b))throw Error('النسخة تغيّر سجلات مغلقة')}for(const d of old.debts){const n=next.debts.find(x=>x.id===d.id),inside=x=>x.date>=c.start&&x.date<=c.end;if(inside(d.date)){if(!n)throw Error('دين مؤرشف مفقود');const staticPart=({payments,waivers,repaidCents,waivedCents,...x})=>x;if(!equal(staticPart(d),staticPart(n)))throw Error('النسخة تغيّر أصل دين مغلق')}for(const k of ['payments','waivers'])if(!equal(d[k].filter(inside),n?.[k]?.filter(inside)||[]))throw Error('النسخة تغيّر تسديداً مغلقاً')}for(const d of next.debts){const n=old.debts.find(x=>x.id===d.id);if(!n&&((d.date>=c.start&&d.date<=c.end)||[...d.payments,...d.waivers].some(x=>x.date>=c.start&&x.date<=c.end)))throw Error('دين جديد في فترة مغلقة')}}if(old.cycles.length&&old.startingCapitalCents!==next.startingCapitalCents)throw Error('لا يمكن تغيير رأس المال الافتتاحي بعد الإغلاق')}
function verify(s){E.validateImport(s);const sorted=s.cycles.slice().sort((a,b)=>a.start.localeCompare(b.start));for(let i=1;i<sorted.length;i++)if(sorted[i].start<=sorted[i-1].end)throw Error('فترات مغلقة متداخلة');for(const d of s.debts){if(d.amountCents<=0||d.repaidCents<0||d.waivedCents<0||sum(d.payments,'amountCents')!==d.repaidCents||sum(d.waivers,'amountCents')!==d.waivedCents)throw Error('مجاميع الدين غير متطابقة');for(const p of [...d.payments,...d.waivers]){E.parseDate(p.date);if(p.date<d.date||!Number.isSafeInteger(p.amountCents)||p.amountCents<=0)throw Error('دفعة دين غير صالحة')}}return true}
Object.assign(E,{range,selected,seal,setPeriod,preserveClosed,verify,log});
})(typeof module!=='undefined'&&module.exports?module.exports:window.MCFinance);

(function(E){'use strict';
const K=['capital','profit','expense','loss'],clone=x=>JSON.parse(JSON.stringify(x)),get=s=>s.settings.partnership||null,last=s=>s.cycles.reduce((d,c)=>c.end>d?c.end:d,'');
function split(n,b){if(!Number.isSafeInteger(n)||!Number.isInteger(b)||b<0||b>10000)throw Error('مبلغ أو نسبة غير صالحة');const a=Number((BigInt(Math.abs(n))*BigInt(b)+5000n)/10000n)*Math.sign(n);return [a||0,n-a]}
function rate(q){return Object.fromEntries(K.map(k=>{const x=E.percent(q[k]),b=Math.round(x*100);if(Math.abs(x*100-b)>1e-5)throw Error('منزلتان عشريتان فقط للنسب');return [k,b]}))}
function name(q){const n=[String(q.first||'').trim().slice(0,80),String(q.second||'').trim().slice(0,80)];if(!n[0]||!n[1]||n[0]===n[1])throw Error('أدخل اسمين مختلفين');return n}
function effective(s,date){E.assertWritable(s,date);if(date<=last(s))throw Error('تاريخ السريان يجب أن يكون بعد آخر فترة مغلقة')}
function configure(s,q){const p=get(s);if(p){E.parseDate(q.date);if(q.date<=last(s))throw Error('تاريخ السريان يجب أن يكون بعد آخر فترة مغلقة')}else effective(s,q.date);const v={date:q.date,...rate(q)};if(!p){s.settings.partnership={start:q.date,names:name(q),visible:true,versions:[v],transfers:[]};E.log(s,'create','partnership','partners',q.date,'بدء الشراكة',null,get(s));return}
if(q.date<=p.versions.at(-1).date)throw Error('اختر تاريخاً بعد آخر تاريخ سريان؛ النسب تسري من بداية اليوم');const before=clone(p);p.versions.push(v);E.log(s,'configure','partnership','partners',q.date,'تغيير نسب الشراكة',before,p)}
function rename(s,q){const p=get(s),old=clone(p.names);p.names=name(q);E.log(s,'configure','partnership','partners',E.localToday(),'تعديل الأسماء',old,p.names)}
function visible(s,on){get(s).visible=!!on;E.log(s,'configure','partnership','partners',E.localToday(),on?'إظهار الشراكة':'إخفاء تفاصيل الشراكة فقط')}
const empty=()=>({opening:0,profit:0,expense:0,loss:0,other:0,contribution:0,capitalWithdrawal:0,profitWithdrawal:0,transfer:0,balance:0,net:0,retained:0});
function report(s,from,to,ex=[]){E.range(from,to);const p=get(s);if(!p||to<p.start)return null;const base=split(E.capitalAsOf(s,E.plusDays(p.start,-1)),p.versions[0].capital),accounts=[empty(),empty()],period=[empty(),empty()],rows=[],at=d=>p.versions.filter(v=>v.date<=d).at(-1);
function add(a,k,n){a[k]+=n;a.balance+=n;if(['profit','expense','loss'].includes(k))a.net+=n;if(['profit','expense','loss','profitWithdrawal'].includes(k))a.retained+=n}
base.forEach((n,i)=>add(accounts[i],'opening',n));const map=new Map(s.entries.map(e=>[e.id,e]));const moves=s.movements.filter(m=>!m.voided&&m.date>=p.start&&m.date<=to).map(m=>({...m,isTransfer:false})).concat(p.transfers.filter(t=>t.date<=to).map(t=>({...t,isTransfer:true}))).sort((a,b)=>a.date.localeCompare(b.date)||String(a.createdAt||'').localeCompare(String(b.createdAt||''))||a.id.localeCompare(b.id));
function record(m,k,ns){const before=accounts.map(a=>a.balance),inRange=m.date>=from&&!ex.some(r=>r.from<=m.date&&r.to>=m.date);ns.forEach((n,i)=>{add(accounts[i],k,n);if(inRange)add(period[i],k,n)});if(inRange)rows.push({id:m.id,sourceId:m.sourceId||m.id,source:m.isTransfer?'transfer':m.source,date:m.date,label:m.label,kind:k,ns,before,after:accounts.map(a=>a.balance),ratio:m.isTransfer?null:at(m.date)[k==='other'?'capital':k]??null})}
for(const m of moves){const v=at(m.date);if(m.isTransfer){record(m,'transfer',m.index===0?[-m.amountCents,m.amountCents]:[m.amountCents,-m.amountCents]);continue}if(m.profitCents){const k=m.source==='expense'?'expense':m.profitCents>0?'profit':'loss';record(m,k,split(m.profitCents,v[k]))}const extra=m.capitalCents-m.profitCents;if(extra){const a=m.source==='capital'?map.get(m.sourceId)?.data?.partner:null;record(m,a?a.type:'other',a?(a.index===0?[extra,0]:[0,extra]):split(extra,v.capital))}}
const total=E.capitalAsOf(s,to);if(accounts[0].balance+accounts[1].balance!==total)throw Error('عدم تطابق حسابات الشراكة');return {from,to,start:p.start,names:clone(p.names),rate:clone(at(to)),accounts,period,rows,total,base}}
function move(s,q,transfer=false){const p=get(s),i=Number(q.index),n=E.cents(q.amount,{allowZero:false});if(!p||q.date<p.start||![0,1].includes(i)||!String(q.note||'').trim())throw Error('حدد الشريك والتاريخ والسبب');E.assertWritable(s,q.date);const type=q.type;if(!transfer&&!['contribution','capitalWithdrawal','profitWithdrawal'].includes(type))throw Error('نوع غير صالح');if(transfer||type!=='contribution'){const d=report(s,p.start,q.date).accounts[i],now=report(s,p.start,E.localToday()).accounts[i];if(n>Math.min(d.balance,now.balance))throw Error('المبلغ أكبر من رصيد الشريك');if(!transfer&&type==='profitWithdrawal'&&n>Math.min(d.retained,now.retained))throw Error('المبلغ أكبر من الأرباح المتبقية')}
if(transfer){const t={id:E.id(),date:q.date,index:i,amountCents:n,label:'نقل حصة: '+String(q.note).slice(0,300),createdAt:new Date().toISOString()};p.transfers.push(t);E.log(s,'transfer','partnership',t.id,q.date,'نقل حصة بين الشريكين',null,t);return t}
const e=E.addEntry(s,'capital',q.date,{amount:(type==='contribution'?n:-n)/100,note:q.note});e.data.partner={index:i,type};E.log(s,'details','partnership',e.id,q.date,'حركة شخصية: '+p.names[i],null,e);return e}
const verify=E.verify,preserve=E.preserveClosed,seal=E.seal;
E.verify=function(s){verify(s);const p=get(s);if(!p){if(s.entries.some(e=>e.data?.partner))throw Error('حركة شريك بلا إعدادات');return true}E.parseDate(p.start);if(!Array.isArray(p.names)||p.names.length!==2||p.names.some(n=>typeof n!=='string'||!n.trim())||p.names[0]===p.names[1]||typeof p.visible!=='boolean'||!Array.isArray(p.versions)||!p.versions.length||p.versions[0].date!==p.start||!Array.isArray(p.transfers))throw Error('إعدادات شراكة غير صالحة');let prev='';for(const v of p.versions){E.parseDate(v.date);if(v.date<=prev||K.some(k=>!Number.isInteger(v[k])||v[k]<0||v[k]>10000))throw Error('نسب غير صالحة');prev=v.date}const ids=new Set();for(const t of p.transfers){E.parseDate(t.date);if(t.date<p.start||![0,1].includes(t.index)||!Number.isSafeInteger(t.amountCents)||t.amountCents<=0||typeof t.id!=='string'||ids.has(t.id))throw Error('نقل حصة غير صالح');ids.add(t.id)}for(const e of s.entries.filter(e=>e.data?.partner)){const x=e.data.partner;if(e.kind!=='capital'||e.date<p.start||![0,1].includes(x.index)||!['contribution','capitalWithdrawal','profitWithdrawal'].includes(x.type)||(x.type==='contribution'?e.capitalCents<=0:e.capitalCents>=0))throw Error('حركة شخصية غير صالحة')}report(s,p.start,E.localToday());return true}
E.preserveClosed=function(a,b){preserve(a,b);const p=get(a),q=get(b),end=last(a),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);if(p){if(!q||p.start!==q.start)throw Error('لا يمكن حذف حسابات الشراكة أو تغيير بدايتها');if(p.versions.some(v=>!q.versions.some(x=>same(x,v)))||q.versions.some(v=>!p.versions.some(x=>x.date===v.date)&&v.date<=end))throw Error('لا يمكن تغيير نسب سابقة أو مغلقة');if(p.transfers.some(t=>!q.transfers.some(x=>same(x,t)))||q.transfers.some(t=>!p.transfers.some(x=>x.id===t.id)&&a.cycles.some(c=>c.start<=t.date&&t.date<=c.end)))throw Error('لا يمكن تعديل نقل حصص موثق أو مغلق')}else if(q&&q.start<=end)throw Error('لا يمكن تفعيل الشراكة بأثر رجعي على الأرشيف')};
E.seal=function(s,from,to,now){const c=seal(s,from,to,now),r=report(s,from,to);if(r){c.partnership={names:r.names,rate:r.rate,start:r.start,accounts:r.accounts,period:r.period,total:r.total};E.log(s,'close','partnership',c.id,to,'أرشفة لقطة الشراكة',null,c.partnership)}return c};
E.partnership={get,last,split,configure,rename,visible,report,move};
})(typeof module!=='undefined'&&module.exports?module.exports:window.MCFinance);

(function(E){'use strict';
const P=E.partnership,available=a=>Math.max(0,Math.min(a.balance,a.retained));
function overview(s,from,to,ex=[]){const r=P.report(s,from,to,ex);if(!r)return null;const p=P.get(s),now=P.report(s,p.start,E.localToday());return {...r,available:r.accounts.map(available),now:now.accounts.map(a=>({...a,available:available(a)})),share:r.accounts.map(a=>r.total>0&&a.balance>=0&&a.balance<=r.total?a.balance/r.total*100:null),difference:r.total-r.accounts.reduce((n,a)=>n+a.balance,0),next:p.versions.find(v=>v.date>E.localToday())||null}}
function payout(s,q){const p=P.get(s);if(!p||q.date<p.start)throw Error('التاريخ يسبق بدء الشراكة');E.assertWritable(s,q.date);const ns=[E.cents(q.first),E.cents(q.second)];if(!ns.some(Boolean)||!String(q.note||'').trim())throw Error('أدخل مبلغاً وسبباً');const a=P.report(s,p.start,q.date),b=P.report(s,p.start,E.localToday());for(let i=0;i<2;i++)if(ns[i]>Math.min(available(a.accounts[i]),available(b.accounts[i])))throw Error('المبلغ يتجاوز الأرباح المتاحة محاسبياً لـ '+p.names[i]);const batch=E.id(),ids=[];for(let i=0;i<2;i++)if(ns[i]){const e=P.move(s,{date:q.date,index:i,type:'profitWithdrawal',amount:ns[i]/100,note:q.note});e.data.partner.batch=batch;ids.push(e.id)}E.log(s,'payout','partnership',batch,q.date,'دفعة أرباح مشتركة',null,{ids,amounts:ns});return ns}
function reverse(s,id,date,note){const p=P.get(s),t=p?.transfers.find(x=>x.id===id);if(!t||t.reverses||p.transfers.some(x=>x.reverses===id))throw Error('النقل غير متاح للعكس');if(date<t.date||!String(note||'').trim())throw Error('حدد تاريخاً صالحاً وسبباً للعكس');const x=P.move(s,{date,index:1-t.index,amount:t.amountCents/100,note:'عكس نقل سابق: '+note},true);x.reverses=t.id;E.log(s,'reverse','partnership',x.id,date,'عكس نقل دون حذف الأصل',null,{original:t.id,reversal:x.id});return x}
function cancel(s,id,note){const e=s.entries.find(x=>x.id===id&&!x.voided);if(!e?.data?.partner||!String(note||'').trim())throw Error('حدد حركة شخصية وسبب الإلغاء');E.assertWritable(s,e.date);E.voidEntry(s,id);E.log(s,'void','partnership',id,E.localToday(),'إلغاء حركة شخصية: '+String(note).slice(0,300));return e}
const verify=E.verify;E.verify=function(s){verify(s);const p=P.get(s);if(!p)return true;const seen=new Set();for(const t of p.transfers){if(!t.reverses)continue;const old=p.transfers.find(x=>x.id===t.reverses);if(!old||old.reverses||old.index===t.index||old.amountCents!==t.amountCents||old.date>t.date||seen.has(old.id))throw Error('عكس نقل غير متطابق');seen.add(old.id)}return true};Object.assign(P,{available,overview,payout,reverse,cancel});
})(typeof module!=='undefined'&&module.exports?module.exports:window.MCFinance);
