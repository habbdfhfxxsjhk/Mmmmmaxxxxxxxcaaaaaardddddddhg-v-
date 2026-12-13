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
function stamp(s,date){const p=E.partnership?.get(s);return JSON.stringify([s.startingCapitalCents,s.movements.filter(m=>!m.voided&&m.date<=date).map(m=>[m.id,m.source,m.sourceId,m.date,m.profitCents,m.capitalCents]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))),s.debts.filter(d=>d.date<=date).map(d=>[d.id,d.kind,d.date,d.amountCents,d.payments.filter(x=>x.date<=date),d.waivers.filter(x=>x.date<=date)]),p&&p.start<=date?[p.start,p.versions.filter(x=>x.date<=date),p.transfers.filter(x=>x.date<=date)]:null,E.wallets?.cfg(s).filter(x=>x.date<=date)||[],E.wallets?.log(s).filter(x=>x.date<=date)||[]])}
function calculate(rows,capital){
 must(Number.isSafeInteger(capital),'رأس المال غير صالح');must(Array.isArray(rows)&&rows.length>0&&rows.length<=200,'أدخل حساباً واحداً على الأقل وحتى 200 حساب');
 let expected=0n,actual=0n;const names=new Set();
 const lines=rows.map(r=>{
 const name=String(r.name||'').trim(),currency=r.currency,key=name.normalize('NFKC').toLowerCase()+'|'+currency;must(name.length>0&&name.length<=100&&!names.has(key),'اسم الحساب والعملة مكرران أو غير صالحين');names.add(key);must(Object.hasOwn(scale,currency),'عملة غير مدعومة');must(['asset','liability'].includes(r.kind),'حدد أصل أو التزام');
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
function walletIssues(s,date,lines){if(!E.wallets)return [];const w=E.wallets.report(s,date),issues=w.unassigned.map(x=>'إيداع بلا محفظة مرتبطة: '+x.reference+' ('+x.wallet+')');for(const x of w.wallets){const line=lines.find(l=>l.name.trim().normalize('NFKC').toLowerCase()===x.name.trim().normalize('NFKC').toLowerCase()&&l.currency===x.currency);if(!line){issues.push('محفظة غير مدرجة في المطابقة: '+x.name+' '+x.currency);continue}const n=BigInt(x.balance);if(line.kind!==(n<0n?'liability':'asset')||E.wallets.units(line.expected,x.currency)!==(n<0n?-n:n))issues.push('الرصيد المتوقع لا يطابق سجل المحفظة: '+x.name+' '+x.currency);}return issues;}
function inspect(s,date,rows){E.parseDate(date);must(date<=E.localToday(),'تاريخ مستقبلي');E.verify(s);const b=bridge(s,date),r=calculate(rows,b.targetCents);const p=E.partnership?.get(s);const pr=p&&date>=p.start?E.partnership.report(s,p.start,date):null;const partnerDifference=pr?safe(BigInt(pr.total)-pr.accounts.reduce((a,x)=>a+BigInt(x.balance),0n)):null;const walletProblems=walletIssues(s,date,r.lines);return {...r,...b,partnerDifference,walletIssues:walletProblems,matched:r.matched&&(partnerDifference===null||partnerDifference===0)&&walletProblems.length===0}}
const list=s=>s.settings.reconciliationsV35||[];
function save(s,date,rows,note){E.assertWritable(s,date);const r=inspect(s,date,rows);const record={id:E.id(),date,createdAt:new Date().toISOString(),note:String(note||'').slice(0,500),stamp:stamp(s,date),...r};s.settings.reconciliationsV35=[...list(s),record];E.log(s,'reconcile','capital',record.id,date,r.matched?'مطابقة كاملة':'مطابقة مع فروقات',null,{difference:r.difference,matched:r.matched});return record}
function status(s,date){const r=list(s).filter(x=>x.date===date).at(-1);if(!r)return {state:'missing',record:null};if(r.stamp!==stamp(s,date)||r.capitalCents!==bridge(s,date).targetCents||r.ledgerCapitalCents!==E.capitalAsOf(s,date))return {state:'stale',record:r};return {state:r.matched?'matched':'difference',record:r}}
const verify=E.verify;
E.verify=function(s){verify(s);must(Array.isArray(list(s)),'سجل المطابقة غير صالح');const ids=new Set();for(const r of list(s)){E.parseDate(r.date);must(typeof r.id==='string'&&!ids.has(r.id)&&typeof r.stamp==='string','معرف مطابقة غير صالح');ids.add(r.id);must(Number.isSafeInteger(r.ledgerCapitalCents)&&Number.isSafeInteger(r.receivableBridgeCents)&&r.receivableBridgeCents>=0&&BigInt(r.ledgerCapitalCents)+BigInt(r.receivableBridgeCents)===BigInt(r.capitalCents)&&r.targetCents===r.capitalCents,'جسر رأس المال غير متطابق');const c=calculate(r.lines,r.capitalCents);for(const k of ['expectedCents','actualCents','difference','expectedDifference'])must(c[k]===r[k],'نتيجة مطابقة تالفة');must(JSON.stringify(c.lines)===JSON.stringify(r.lines),'تفاصيل مطابقة تالفة');must(r.partnerDifference===null||Number.isSafeInteger(r.partnerDifference),'فرق الشراكة غير صالح');must(r.matched===(c.matched&&(r.partnerDifference===null||r.partnerDifference===0)&&(!r.walletIssues||r.walletIssues.length===0)),'حالة مطابقة تالفة')}return true};
const preserve=E.preserveClosed;
E.preserveClosed=function(a,b){preserve(a,b);const records=list(b);must(list(a).every((r,i)=>JSON.stringify(r)===JSON.stringify(records[i])),'لا يمكن حذف أو تعديل سجل المطابقة');return true};

function auditLedger(s,date){
 E.parseDate(date);const issues=[],expected=new Map(),actual=new Map(),counts={charge:0,salary:0,deposit:0,expense:0,capital:0,receivable:0,payable:0};
 const push=(section,id,message)=>issues.push({section,id,message});
 const want=(section,id,source,day,profit,capital)=>{if(expected.has(id))push(section,id,'مرجع مكرر');expected.set(id,{section,source,day,profit,capital})};
 for(const e of s.entries.filter(e=>!e.voided&&e.date<=date)){counts[e.kind]=(counts[e.kind]||0)+1;want(e.kind,e.id,e.kind,e.date,e.profitCents,e.capitalCents);
 if(e.kind==='charge'&&e.data.salesCents-e.data.costCents!==e.profitCents)push(e.kind,e.id,'فرق المبيعات والمشتريات لا يطابق الربح');
 if(e.kind==='expense'&&(-e.data.amountCents!==e.profitCents||e.capitalCents!==e.profitCents))push(e.kind,e.id,'المصروف غير مطابق للحركة');
 if(e.kind==='salary'&&e.data.calculationVersion===2&&e.data.beforeShamCents-e.data.shamCents!==e.profitCents)push(e.kind,e.id,'صافي ربح الرواتب غير مطابق');
 if(e.kind==='capital'&&e.data.adjustmentCents!==e.capitalCents)push(e.kind,e.id,'قيمة تعديل رأس المال غير مطابقة');
 }
 for(const d of s.debts.filter(d=>d.date<=date)){counts[d.kind]++;if(d.kind==='payable')want(d.kind,d.id,'payable_create',d.date,0,-d.amountCents);
 for(const p of d.payments.filter(x=>x.date<=date))want(d.kind,p.id,'repayment',p.date,0,d.kind==='receivable'?p.amountCents:0);
 for(const w of d.waivers.filter(x=>x.date<=date))want(d.kind,w.id,'debt_waiver',w.date,0,0);
 }
 let net=BigInt(s.startingCapitalCents);
 for(const m of s.movements.filter(m=>!m.voided&&m.date<=date)){net+=BigInt(m.capitalCents);const w=expected.get(m.sourceId);
 if(!w){push('capital',m.id,'حركة لا ترتبط بمصدر معروف');continue}
 actual.set(m.sourceId,(actual.get(m.sourceId)||0)+1);
 if(m.source!==w.source||m.date!==w.day||m.profitCents!==w.profit||m.capitalCents!==w.capital)push(w.section,m.sourceId,'الحركة لا تطابق السجل الأصلي');
 }
 for(const [id,w] of expected)if(actual.get(id)!==1)push(w.section,id,'حركة مفقودة أو مكررة');
 if(net!==BigInt(E.capitalAsOf(s,date)))push('capital','','فرق في إجمالي رأس المال');
 return {date,counts,issues,ok:issues.length===0,checked:expected.size};
}


function partnerStatement(s,from,to){
 const p=E.partnership.get(s);must(p&&to>=p.start,'لا توجد شراكة في الفترة');E.range(from,to);
 const start=from<p.start?p.start:from,r=E.partnership.report(s,start,to),prior=start===p.start?null:E.partnership.report(s,p.start,E.plusDays(start,-1));
 const out=r.accounts.map((a,i)=>{const opening=prior?prior.accounts[i].balance:r.base[i];const period=r.period[i];const delta=safe(r.rows.reduce((n,x)=>n+BigInt(x.ns[i]),0n));must(safe(BigInt(opening)+BigInt(delta))===a.balance,'كشف الشريك غير متطابق');return {name:r.names[i],opening,delta,closing:a.balance,profit:period.profit,expense:period.expense,loss:period.loss,net:period.net,contributions:period.contribution,capitalWithdrawals:period.capitalWithdrawal,profitWithdrawals:period.profitWithdrawal,transfers:period.transfer,other:period.other,retained:a.retained,available:E.partnership.available(a)}});
 return {from:start,to,names:r.names,accounts:out,rows:r.rows,capital:r.total,difference:safe(BigInt(r.total)-out.reduce((n,x)=>n+BigInt(x.closing),0n)),reconciliation:status(s,to).state};
}

const seal=E.seal;
E.seal=function(s,from,to,now){const audit=auditLedger(s,to);must(audit.ok,'لا يمكن الإغلاق: توجد أخطاء في ترابط السجلات المالية');const x=status(s,to);must(x.state==='matched','لا يمكن الإغلاق: سجّل مطابقة حديثة بلا فروقات بتاريخ نهاية الفترة');const c=seal(s,from,to,now);c.reconciliationV35=clone(x.record);return c};
E.reconciliation={scale,calculate,inspect,save,status,list,bridge,auditLedger,partnerStatement,walletIssues};
})(typeof module!=='undefined'&&module.exports?require('./accounting.js'):window.MCFinance);
