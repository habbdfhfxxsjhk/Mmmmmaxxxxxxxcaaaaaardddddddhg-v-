/* V38: read-only section analysis and accessible workspace tools. */
(function(){
'use strict';
const E=()=>window.MCFinance, $=(s,r=document)=>r.querySelector(s);
const sums=(xs,k)=>xs.reduce((a,x)=>a+Number(x[k]||0),0), usd=n=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}), pct=(n,d)=>d?(100*n/d).toFixed(2)+'%':'—';
const day=()=>E().localToday(), label={charge:'الشحن',salary:'الرواتب',deposit:'الإيداعات',expense:'المصاريف',capital:'رأس المال',repayment:'تسديد الديون',payable_create:'التزامات'};
const metric=(name,value,financial=false,bad=false)=>({name,value:String(value),financial,bad});
function analyze(page,s,r,ex=[]){
 const e=E(),d=e.selected(s,r,ex),date=r.to>day()?day():r.to, rows=d.rows.filter(x=>x.kind===page),profit=sums(rows,'profitCents'),loss=rows.filter(x=>x.profitCents<0),count=rows.length,m=(n,v,b=false)=>metric(n,usd(v),true,b),n=(k,v,b=false)=>metric(k,v,false,b),out=[];
 if(page==='dashboard'){
  const p=e.depositRegister.list(s).filter(x=>x.status==='pending'&&x.date<=date),w=e.wallets.report(s,date),a=e.reconciliation.auditLedger(s,date);
  return {title:'متابعة الجرد',items:[n('إيداعات تحتاج مراجعة',p.length,p.length>0),n('محافظ برصيد سالب',w.wallets.filter(x=>BigInt(x.balance)<0n).length,w.wallets.some(x=>BigInt(x.balance)<0n)),n('مشكلات ربط السجلات',a.issues.length,!!a.issues.length)],detail:'الفحوص تتعلق بنهاية الفترة المختارة، ولا تستبدل مطابقة الكشوف الفعلية.'};
 }
 if(page==='charge')out.push(n('هامش الربح',pct(profit,d.sales),profit<0),m('متوسط ربح العملية',count?Math.round(profit/count):0),n('عمليات خاسرة',loss.length,!!loss.length),m('إجمالي خسائر العمليات',-sums(loss,'profitCents'),!!loss.length));
 if(page==='salary')out.push(m('ربح قبل تكلفة الشراء',profit+sums(rows.map(x=>x.data),'shamCents')),n('هامش صافي الربح',pct(profit,sums(rows.map(x=>x.data),'totalCents')),profit<0),n('عمليات خاسرة',loss.length,!!loss.length),m('متوسط صافي العملية',count?Math.round(profit/count):0));
 if(page==='deposit'){
  const list=e.depositRegister.list(s).filter(x=>x.date>=r.from&&x.date<=r.to&&!ex.some(y=>x.date>=y.from&&x.date<=y.to)),pending=list.filter(x=>x.status==='pending'),confirmed=list.filter(x=>x.status==='confirmed'&&!s.entries.find(y=>y.id===x.entryId)?.voided),groups=new Map();
  for(const x of confirmed){const k=x.methodLabel||x.base,g=groups.get(k)||{count:0,profit:0};g.count++;g.profit+=x.profitCents;groups.set(k,g)}
  return {title:'تحليل الإيداعات',items:[n('مؤكد',confirmed.length),n('بانتظار الاعتماد',pending.length,!!pending.length),m('ربح متوقع غير معتمد',sums(pending,'profitCents')),m('رسوم المؤكد',sums(confirmed,'fee'))],headers:['طريقة الدفع','عدد المؤكد','صافي الربح'],rows:[...groups].sort((a,b)=>b[1].profit-a[1].profit).map(([k,v])=>[k,String(v.count),usd(v.profit)]),detail:'المبالغ المعلقة لا تدخل الأرباح. التحليل حسب الفترة والاستبعادات.'};
 }
 if(page==='expense'){
  const groups=new Map();for(const x of rows){const k=x.data.category||'عام';groups.set(k,(groups.get(k)||0)+x.data.amountCents)}
  return {title:'تحليل المصاريف',items:[n('عدد المصاريف',count),m('متوسط المصروف',count?Math.round(d.expenses/count):0),m('أكبر مصروف',Math.max(0,...rows.map(x=>x.data.amountCents)))],headers:['السبب','المبلغ','من إجمالي المصاريف'],rows:[...groups].sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k,usd(v),pct(v,d.expenses)])};
 }
 if(page==='receivable'||page==='payable'){
  const ds=s.debts.filter(x=>x.kind===page&&x.date<=date),balance=x=>x.amountCents-sums(x.payments.filter(p=>p.date<=date),'amountCents')-sums(x.waivers.filter(p=>p.date<=date),'amountCents'),due=ds.filter(x=>x.due&&x.due<date&&balance(x)>0),upcoming=ds.filter(x=>x.due===date&&balance(x)>0);
  return {title:'متابعة الاستحقاقات',items:[n('ديون متأخرة',due.length,!!due.length),m('المبلغ المتأخر',due.reduce((a,x)=>a+balance(x),0),!!due.length),n('مستحقة في تاريخ التقرير',upcoming.length),n('مسددة بالكامل',ds.filter(x=>balance(x)===0).length)],headers:['الجهة','الاستحقاق','المتبقي'],rows:due.slice().sort((a,b)=>a.due.localeCompare(b.due)).map(x=>[x.name,x.due,usd(balance(x))]),detail:'الحساب حتى نهاية الفترة؛ الديون بلا تاريخ استحقاق لا تعد متأخرة تلقائياً.'};
 }
 if(page==='capital'){
  const p=e.partnership.get(s),mov=e.capitalLedger(s,r.from,r.to,ex);
  out.push(m('إجمالي زيادات رأس المال',mov.reduce((a,x)=>a+Math.max(0,x.capitalCents),0)),m('إجمالي الانخفاضات',mov.reduce((a,x)=>a+Math.max(0,-x.capitalCents),0)),n('حركات الفترة',mov.length));
  if(p&&r.to>=p.start){const pr=e.partnership.report(s,r.from,r.to,ex);out.push(m('فرق مجموع الشريكين',pr.total-sums(pr.accounts,'balance')))}
 }
 if(page==='wallets'){
  const w=e.wallets.report(s,date);out.push(n('المحافظ المسجلة',w.wallets.length),n('إيداعات غير مرتبطة',w.unassigned.length,!!w.unassigned.length),n('محافظ سالبة',w.wallets.filter(x=>BigInt(x.balance)<0n).length,w.wallets.some(x=>BigInt(x.balance)<0n)),n('حركات المحافظ',e.wallets.log(s).filter(x=>x.date>=r.from&&x.date<=date).length));
 }
 if(page==='auditcenter'){
  const a=e.reconciliation.auditLedger(s,date),w=e.wallets.report(s,date),pending=e.depositRegister.list(s).filter(x=>x.date<=date&&x.status==='pending');
  out.push(n('سجلات فُحصت',a.checked),n('مشكلات الربط',a.issues.length,!!a.issues.length),n('إيداعات معلقة',pending.length,!!pending.length),n('إيداعات غير مرتبطة',w.unassigned.length,!!w.unassigned.length));
 }
 if(page==='reports'){
  const active=new Set(d.moves.map(x=>x.date)),groups=new Map();
  for(const x of d.moves)groups.set(x.source,(groups.get(x.source)||0)+x.profitCents);
  return {title:'مؤشرات الأداء',items:[n('أيام النشاط',active.size),m('متوسط الربح بيوم نشاط',active.size?Math.round(d.profit/active.size):0),m('الربح الموجب',d.moves.reduce((a,x)=>a+Math.max(0,x.profitCents),0)),m('الأثر السالب',d.moves.reduce((a,x)=>a+Math.max(0,-x.profitCents),0))],headers:['المصدر','صافي الأثر'],rows:[...groups].sort((a,b)=>b[1]-a[1]).map(([k,v])=>[label[k]||k,usd(v)])};
 }
 if(page==='monthly'){out.push(n('تقارير محفوظة',(s.settings.monthlyReports||[]).length),n('شهور فيها عمليات',new Set(s.entries.filter(x=>!x.voided).map(x=>x.date.slice(0,7))).size));}
 if(page==='periods'){out.push(n('فترات مغلقة',s.cycles.length),n('استبعادات العرض',ex.length),n('إيداعات معلقة حتى النهاية',e.depositRegister.list(s).filter(x=>x.status==='pending'&&x.date<=date).length));}
 if(page==='archive'){out.push(n('فترات مؤرشفة',s.cycles.length),n('سجلات مؤرشفة',s.cycles.reduce((a,x)=>a+(x.recordCount||0),0)),m('ربح الفترات المؤرشفة',sums(s.cycles,'profitCents')));}
 if(page==='history'){out.push(n('إجراءات موثقة',s.audit.length),n('اعتمادات يدوية',s.audit.filter(x=>x.action==='manual-approval').length),n('إجراءات اليوم',s.audit.filter(x=>x.createdAt?.slice(0,10)===new Date().toISOString().slice(0,10)).length));}
 if(page==='documents'){out.push(n('مستندات محفوظة',(s.settings.documents||[]).length),n('أنواع المستندات',new Set((s.settings.documents||[]).map(x=>x.title)).size));}
 if(page==='settings'){out.push(n('طرق مخصصة',(s.settings.customMethods||[]).length),n('عملات إضافية',(s.settings.currencies||[]).length),n('محافظ',e.wallets.cfg(s).length));}
 if(page==='help'){out.push(n('خطوة 1','إعداد الافتتاحي'),n('خطوة 2','تسجيل واعتماد العمليات'),n('خطوة 3','مطابقة ثم إغلاق'));}
 return {title:'مؤشرات القسم',items:out};
}
function el(tag,cls,t){const x=document.createElement(tag);if(cls)x.className=cls;if(t!==undefined)x.textContent=t;return x}
function enhance(page,s,r,ex,prefs){
 const main=$('#main');if(!main)return;
 const head=$('.page-head',main);if(!head)return;
 const panels=[...main.querySelectorAll('.panel')].filter(p=>!p.parentElement.closest('.panel'));
 const bar=el('div','ws-toolbar');bar.setAttribute('aria-label','أدوات القسم');
 const jump=el('select','ws-jump');jump.setAttribute('aria-label','انتقال إلى جزء من القسم');jump.append(new Option('انتقال داخل القسم…',''));panels.forEach((p,i)=>{const h=$('h2',p);if(h)jump.append(new Option(h.textContent,String(i)))});jump.onchange=()=>{if(jump.value!==''){panels[Number(jump.value)]?.scrollIntoView({block:'start'});jump.value=''}};bar.append(jump);
 if(main.querySelector('.table-wrap')&&!main.querySelector('#tableSearch')){
  const search=el('input','ws-search');search.type='search';search.placeholder='بحث في جداول القسم';search.setAttribute('aria-label',search.placeholder);
  const result=el('small','ws-search-count');result.setAttribute('aria-live','polite');
  search.oninput=()=>{const q=search.value.trim().toLocaleLowerCase(),rs=[...main.querySelectorAll('.table-wrap tbody tr')];let count=0;rs.forEach(tr=>{const visible=!q||tr.textContent.toLocaleLowerCase().includes(q);tr.hidden=!visible;if(visible)count++});result.textContent=q?count+' / '+rs.length+' سجل':''};bar.append(search,result);
 }
 const summary=analyze(page,s,r,ex);
 const toggle=el('button','secondary ws-toggle','تحليل القسم');toggle.type='button';toggle.setAttribute('aria-expanded','false');bar.append(toggle);
 const print=el('button','secondary ws-print','طباعة');print.type='button';print.onclick=()=>{if(!prefs.privacy)window.print();else window.alert('أظهر الأرقام أولاً')};bar.append(print);
 const box=el('section','ws-analysis');box.hidden=true;box.setAttribute('aria-label',summary.title);box.append(el('h2','',summary.title));
 const grid=el('div','ws-insight-grid');for(const x of summary.items){const card=el('div','ws-insight');card.append(el('small','',x.name));card.append(el('strong',(x.financial?'money num ':'')+(x.bad?'bad':''),x.value));grid.append(card)}box.append(grid);
 if(summary.rows?.length){const wrap=el('div','table-wrap'),table=el('table'),th=el('thead'),tr=el('tr');summary.headers.forEach(x=>tr.append(el('th','',x)));th.append(tr);table.append(th);const tb=el('tbody');summary.rows.forEach(row=>{const tr=el('tr');row.forEach(x=>tr.append(el('td','',x)));tb.append(tr)});table.append(tb);wrap.append(table);box.append(wrap)}
 if(summary.detail)box.append(el('p','muted',summary.detail));
 toggle.onclick=()=>{box.hidden=!box.hidden;toggle.setAttribute('aria-expanded',String(!box.hidden));toggle.textContent=box.hidden?'تحليل القسم':'إخفاء التحليل'};
 const anchor=$('.period',main)||head;anchor.after(bar,box);
 main.dataset.workspacePage=page;
}
window.MCWorkspace={analyze,enhance};
})();