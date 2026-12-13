/* V35 exact native-currency reconciliation, schema-4 compatible. */
(function install(E){
'use strict';
const scale={SYP:0,USD:2,USDT:6};
const must=(ok,msg)=>{if(!ok)throw Error(msg)};
const clone=x=>JSON.parse(JSON.stringify(x));
function units(x,d){
 const s=String(x??'').trim();must(/^\d+(?:\.\d+)?$/.test(s),'أدخل مبلغاً موجباً أو صفراً دون فواصل');
 const [a,b='']=s.split('.');must(b.length<=d,'عدد الخانات العشرية غير صالح للعملة');
 const n=BigInt(a)*10n**BigInt(d)+BigInt((b+'0'.repeat(d)).slice(0,d)||'0');
 must(n<=9007199254740991n,'المبلغ خارج الحدود الآمنة');return n;
}
function decimal(n,d){let s=n.toString().padStart(d+1,'0');return d?s.slice(0,-d)+'.'+s.slice(-d):s}
function rounded(n,d){must(d>0n,'سعر الصرف يجب أن يكون أكبر من صفر');return (n+d/2n)/d}
function safe(n){must(n>=-9007199254740991n&&n<=9007199254740991n,'إجمالي خارج الحدود الآمنة');return Number(n)}
function stamp(s,date){return JSON.stringify([s.startingCapitalCents,s.movements.filter(m=>!m.voided&&m.date<=date).map(m=>[m.id,m.source,m.sourceId,m.date,m.profitCents,m.capitalCents]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])))])}
function calculate(rows,capital){
 must(Number.isSafeInteger(capital),'رأس المال غير صالح');must(Array.isArray(rows)&&rows.length>0&&rows.length<=200,'أدخل حساباً واحداً على الأقل وحتى 200 حساب');
 let expected=0n,actual=0n;const names=new Set();
 const lines=rows.map(r=>{
 const name=String(r.name||'').trim();must(name.length>0&&name.length<=100&&!names.has(name.toLowerCase()),'اسم الحساب مفقود أو مكرر');names.add(name.toLowerCase());
 const currency=r.currency;must(Object.hasOwn(scale,currency),'عملة غير مدعومة');must(['asset','liability'].includes(r.kind),'حدد أصل أو التزام');
 const reference=String(r.reference||'').trim();must(reference.length>0&&reference.length<=300,'أدخل مرجع الرصيد المتوقع لكل حساب');
 const d=scale[currency],a=units(r.expected,d),b=units(r.actual,d),rate=currency==='USD'?100000000n:units(r.rate,8);
 must(rate>0n,'سعر الصرف غير صالح');const den=10n**BigInt(d)*rate,sign=r.kind==='asset'?1n:-1n;
 const ec=sign*rounded(a*10000000000n,den),ac=sign*rounded(b*10000000000n,den);
 expected+=ec;actual+=ac;
 return {name,currency,kind:r.kind,reference,expected:decimal(a,d),actual:decimal(b,d),rate:decimal(rate,8),differenceUnits:(b-a).toString(),expectedCents:safe(ec),actualCents:safe(ac)};
 });
 const difference=safe(actual-BigInt(capital)),expectedDifference=safe(expected-BigInt(capital));
 return {lines,expectedCents:safe(expected),actualCents:safe(actual),capitalCents:capital,difference,expectedDifference,matched:difference===0&&expectedDifference===0&&lines.every(r=>r.differenceUnits==='0')};
}
function bridge(s,date){const receivables=s.debts.filter(d=>d.kind==='receivable'&&d.date<=date).reduce((n,d)=>n+BigInt(d.amountCents)-[...d.payments,...d.waivers].filter(x=>x.date<=date).reduce((a,x)=>a+BigInt(x.amountCents),0n),0n);const ledgerCapital=E.capitalAsOf(s,date);return {ledgerCapitalCents:ledgerCapital,receivableBridgeCents:safe(receivables),targetCents:safe(BigInt(ledgerCapital)+receivables)}}
function inspect(s,date,rows){E.parseDate(date);must(date<=E.localToday(),'تاريخ مستقبلي');E.verify(s);const b=bridge(s,date),r=calculate(rows,b.targetCents);const p=E.partnership?.get(s);const pr=p&&date>=p.start?E.partnership.report(s,p.start,date):null;const partnerDifference=pr?safe(BigInt(pr.total)-pr.accounts.reduce((a,x)=>a+BigInt(x.balance),0n)):null;return {...r,...b,partnerDifference,matched:r.matched&&(partnerDifference===null||partnerDifference===0)}}
const list=s=>s.settings.reconciliationsV35||[];
function save(s,date,rows,note){E.assertWritable(s,date);const r=inspect(s,date,rows);const record={id:E.id(),date,createdAt:new Date().toISOString(),note:String(note||'').slice(0,500),stamp:stamp(s,date),...r};s.settings.reconciliationsV35=[...list(s),record];E.log(s,'reconcile','capital',record.id,date,r.matched?'مطابقة كاملة':'مطابقة مع فروقات',null,{difference:r.difference,matched:r.matched});return record}
function status(s,date){const r=list(s).filter(x=>x.date===date).at(-1);if(!r)return {state:'missing',record:null};if(r.stamp!==stamp(s,date)||r.capitalCents!==bridge(s,date).targetCents||r.ledgerCapitalCents!==E.capitalAsOf(s,date))return {state:'stale',record:r};return {state:r.matched?'matched':'difference',record:r}}
const verify=E.verify;
E.verify=function(s){verify(s);must(Array.isArray(list(s)),'سجل المطابقة غير صالح');const ids=new Set();for(const r of list(s)){E.parseDate(r.date);must(typeof r.id==='string'&&!ids.has(r.id)&&typeof r.stamp==='string','معرف مطابقة غير صالح');ids.add(r.id);must(Number.isSafeInteger(r.ledgerCapitalCents)&&Number.isSafeInteger(r.receivableBridgeCents)&&r.receivableBridgeCents>=0&&BigInt(r.ledgerCapitalCents)+BigInt(r.receivableBridgeCents)===BigInt(r.capitalCents)&&r.targetCents===r.capitalCents,'جسر رأس المال غير متطابق');const c=calculate(r.lines,r.capitalCents);for(const k of ['expectedCents','actualCents','difference','expectedDifference'])must(c[k]===r[k],'نتيجة مطابقة تالفة');must(JSON.stringify(c.lines)===JSON.stringify(r.lines),'تفاصيل مطابقة تالفة');must(r.partnerDifference===null||Number.isSafeInteger(r.partnerDifference),'فرق الشراكة غير صالح');must(r.matched===(c.matched&&(r.partnerDifference===null||r.partnerDifference===0)),'حالة مطابقة تالفة')}return true};
const preserve=E.preserveClosed;
E.preserveClosed=function(a,b){preserve(a,b);const records=list(b);must(list(a).every((r,i)=>JSON.stringify(r)===JSON.stringify(records[i])),'لا يمكن حذف أو تعديل سجل المطابقة');return true};
const seal=E.seal;
E.seal=function(s,from,to,now){const x=status(s,to);must(x.state==='matched','لا يمكن الإغلاق: سجّل مطابقة حديثة بلا فروقات بتاريخ نهاية الفترة');const c=seal(s,from,to,now);c.reconciliationV35=clone(x.record);return c};
E.reconciliation={scale,calculate,inspect,save,status,list,bridge};
})(typeof module!=='undefined'&&module.exports?require('./accounting.js'):window.MCFinance);
