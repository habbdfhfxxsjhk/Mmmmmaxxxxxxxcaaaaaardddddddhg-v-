/* V35 manual deposit register: pending records have no financial effect. */
(function install(E){
'use strict';
const must=(x,m)=>{if(!x)throw Error(m)}, list=s=>s.settings.depositRegisterV35||[], clone=x=>JSON.parse(JSON.stringify(x));
const txt=(v,max)=>String(v??'').trim().slice(0,max);
const bases={sham_syp:'SYP',syriatel:'SYP',sham_usd:'USD',usdt:'USDT'};
function normalize(s,q){
 E.assertWritable(s,q.date);
 if(q.simple53){
  const method=q.method;
  must(['syriatel','sham_syp','usdt','other'].includes(method),'طريقة غير متاحة');
  const currency=bases[method]||txt(q.currency,8).toUpperCase(),original=txt(q.original,40);
  must(/^[A-Z]{3,8}$/.test(currency),'أدخل رمز العملة مثل USD');
  const digits=currency==='SYP'?0:currency==='USD'?2:currency==='USDT'?6:8;
  must(/^\d+(?:\.\d+)?$/.test(original)&&(original.split('.')[1]||'').length<=digits,'تحقق من دقة المبلغ');
  const fields=method==='usdt'?{method,original,exactUSDT:true}:{method,original,currency,mode:'exchange',siteRate:q.siteRate,buyRate:q.buyRate,exact53:true};
  const c=E.calculateDeposit(fields);

  return {simple53:true,date:q.date,method,base:method,currency,original,fields,fee:0,methodLabel:c.data.methodLabel,note:txt(q.note,500),equivalentCents:c.data.equivalentCents,profitCents:c.profitCents}
 }
 const time=txt(q.time,8),reference=txt(q.reference,120),wallet=txt(q.wallet,100),method=txt(q.method,100);
 must(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(time),'أدخل وقت العملية الصحيح');
 must(reference&&wallet&&method,'رقم العملية والمحفظة وطريقة الدفع إلزامية');
 const custom=(s.settings.customMethods||[]).find(m=>m.id===method),base=custom?.base||method;
 must(custom?custom.enabled:!(s.settings.disabledMethods||[]).includes(method),'طريقة دفع معطلة');
 must(Object.hasOwn(bases,base)||base==='other','طريقة دفع غير صالحة');
 const currency=bases[base]||txt(q.currency,8).toUpperCase();
 must(/^[A-Z]{3,8}$/.test(currency),'عملة غير صالحة');
 const original=txt(q.original,40),digits=currency==='SYP'?0:currency==='USD'?2:currency==='USDT'?6:8;
 must(/^\d+(?:\.\d+)?$/.test(original)&&(original.split('.')[1]||'').length<=digits,'المبلغ يجب أن يطابق دقة العملة الأصلية');
 const f={method:base,original,currency,mode:q.mode==='exchange'?'exchange':'percent'};
 for(const k of ['siteRate','buyRate','conversionRate','siteFee','providerFee','usdtBuyRate'])f[k]=txt(q[k],40);
 const calc=E.calculateDeposit(f),fee=E.cents(q.transferFee??'0');
 return {date:q.date,time,reference,wallet,method,base,currency,original,fields:f,fee,methodLabel:custom?.name||calc.data.methodLabel,note:txt(q.note,500),equivalentCents:calc.data.equivalentCents,profitCents:calc.profitCents-fee};
}
const key=q=>q.simple53?'local:'+q.id:q.base+'|'+q.reference.normalize('NFKC').toLowerCase();
function register(s,qs){must(Array.isArray(qs)&&qs.length>0&&qs.length<=100,'أدخل من 1 إلى 100 إيداع');const items=qs.map(q=>normalize(s,q)),keys=new Set(list(s).filter(r=>r.status!=='rejected').map(key));for(const r of items){if(r.simple53)continue;must(!keys.has(key(r)),'رقم عملية مكرر: '+r.reference);keys.add(key(r));}
 const now=new Date().toISOString(),records=items.map(x=>({...x,id:E.id(),status:'pending',createdAt:now}));s.settings.depositRegisterV35=[...list(s),...records];for(const r of records)E.log(s,'register','deposit',r.id,r.date,'إيداع بانتظار تأكيد وصوله',null,r);return records;
}
function confirm(s,id,proof){
 const r=list(s).find(x=>x.id===id);must(r?.status==='pending','الإيداع غير متاح للتأكيد');E.assertWritable(s,r.date);const p=txt(proof,300);must(p,'أدخل مرجع المطابقة مع كشف المحفظة');
 const e=E.addEntry(s,'deposit',r.date,r.fields),m=s.movements.find(x=>x.sourceId===e.id);must(m,'الحركة المالية مفقودة');
 e.profitCents-=r.fee;e.capitalCents-=r.fee;m.profitCents-=r.fee;m.capitalCents-=r.fee;
 if(r.simple53)Object.assign(e.data,{note:r.note,originalExact:r.original,depositRegisterId:r.id});else Object.assign(e.data,{transferFeeCents:r.fee,note:r.note,operationReference:r.reference,operationTime:r.time,wallet:r.wallet,paidCurrency:r.currency,originalExact:r.original,depositRegisterId:r.id,confirmationProof:p,methodLabel:r.methodLabel,...(r.method!==r.base?{customMethodId:r.method}:{})});
 const before=clone(r);Object.assign(r,{status:'confirmed',entryId:e.id,confirmedAt:new Date().toISOString(),proof:p});E.log(s,'confirm','deposit',r.id,r.date,'تأكيد وصول الإيداع يدوياً',before,r);return e;
}
function reject(s,id,note){const r=list(s).find(x=>x.id===id);must(r?.status==='pending','الإيداع غير متاح للرفض');E.assertWritable(s,r.date);const reason=txt(note,300);must(reason,'سبب الرفض إلزامي');const before=clone(r);Object.assign(r,{status:'rejected',reason,rejectedAt:new Date().toISOString()});E.log(s,'reject','deposit',r.id,r.date,'رفض إيداع غير مؤكد',before,r);return r}
function confirmBatch(s,ids,proof){
 must(Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length,'حدد مجموعة إيداعات صالحة');
 const p=txt(proof,240);must(p,'يجب تأكيد المطابقة اليدوية');
 const tmp=structuredClone(s),items=ids.map(id=>list(tmp).find(r=>r.id===id));
 for(const r of items){must(r?.status==='pending','تغيرت حالة أحد الإيداعات');E.assertWritable(tmp,r.date)}
 const entries=items.map(r=>confirm(tmp,r.id,r.simple53?p:p+' | '+r.reference));
 E.verify(tmp);E.preserveClosed(s,tmp);
 const batchId=E.id();E.log(tmp,'confirm-batch','deposit',batchId,E.localToday(),'اعتماد جماعي للإيداعات حسب تواريخها الأصلية',null,{ids,entryIds:entries.map(e=>e.id)});
 Object.assign(s,tmp);return entries;
}
const verify=E.verify;
E.verify=function(s){verify(s);must(Array.isArray(list(s)),'سجل الإيداعات غير صالح');const keys=new Set(),ids=new Set();
 const entries=new Map(s.entries.map(e=>[e.id,e])),links=new Map();
 for(const e of s.entries)if(e.data.depositRegisterId){
  const k=e.data.depositRegisterId;
  must(!links.has(k)&&e.kind==='deposit','إيداع مكرر في دفتر الحسابات');
  links.set(k,e.id)
 }
 for(const r of list(s)){must(typeof r.id==='string'&&!ids.has(r.id)&&['pending','confirmed','rejected'].includes(r.status),'حالة إيداع غير صالحة');ids.add(r.id);E.parseDate(r.date);if(r.status!=='rejected'){must(!keys.has(key(r)),'رقم إيداع مكرر');keys.add(key(r));}const c=E.calculateDeposit(r.fields);must(c.data.equivalentCents===r.equivalentCents&&c.profitCents-r.fee===r.profitCents&&Number.isSafeInteger(r.fee)&&r.fee>=0,'حساب إيداع غير مطابق');if(r.status==='confirmed'){const e=entries.get(r.entryId);must(e?.data.depositRegisterId===r.id&&e.date===r.date&&e.profitCents===r.profitCents&&e.data.originalExact===r.original&&e.data.operationReference===r.reference,'ربط الإيداع المؤكد غير مطابق')}else must(!links.has(r.id),'إيداع غير مؤكد له حركة مالية');
 if(r.simple53){
  must(r.method===r.fields.method&&r.original===r.fields.original&&r.currency===c.data.currency&&r.fee===0&&
   (r.method==='usdt'?r.fields.exactUSDT===true:['syriatel','sham_syp','other'].includes(r.method)&&r.fields.exact53===true),
   'بيانات الإيداع لا تطابق سعر التحويل');
  if(r.status==='confirmed'){
   const e=entries.get(r.entryId);
   must(e.capitalCents===r.profitCents&&e.data.equivalentCents===r.equivalentCents&&e.data.method===r.method&&e.data.currency===r.currency,'قيمة الإيداع غير مطابقة للقيد');
  }
 }
 }
 for(const id of links.keys())must(ids.has(id),'إيداع غير مرتبط بسجل');
 return true};
const preserve=E.preserveClosed;
E.preserveClosed=function(a,b){preserve(a,b);const records=new Map(list(b).map(x=>[x.id,x]));for(const r of list(a)){const n=records.get(r.id);must(n,'لا يمكن حذف سجل إيداع');if(r.status!=='pending')must(JSON.stringify(r)===JSON.stringify(n),'لا يمكن تعديل سجل إيداع معتمد');else{const {status,entryId,confirmedAt,proof,reason,rejectedAt,...core}=n;const {status:old,...before}=r;must(JSON.stringify(core)===JSON.stringify(before),'لا يمكن تعديل أصل الإيداع المسجل')}}return true};
const replace=E.replaceEntry;E.replaceEntry=function(s,id,...args){must(!s.entries.find(e=>e.id===id)?.data.depositRegisterId,'الإيداع المؤكد لا يعدل مباشرة؛ استخدم إلغاء موثق');return replace(s,id,...args)};
const seal=E.seal;E.seal=function(s,from,to,now){must(!list(s).some(r=>r.status==='pending'&&r.date<=to),'يوجد إيداع غير مؤكد حتى نهاية الفترة؛ أكده أو ارفضه أولاً');return seal(s,from,to,now)};
E.depositRegister={list,normalize,register,confirm,reject,confirmBatch};
})(typeof module!=='undefined'&&module.exports?require('./accounting.js'):window.MCFinance);
