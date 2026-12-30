'use strict'
const $=s=>document.querySelector(s), main=$('article'), key='maxcard_mist57'
const names={home:'لوحة التحكم',charge:'جرد الشحن',salary:'جرد سحب الرواتب',deposit:'جرد الإيداعات',exchange:'شراء USDT',send:'تحويل للمزوّد',owed:'الديون إلنا',due:'الديون علينا',expense:'المصاريف',add:'الإضافات المالية',settings:'الإعدادات'}
const paths=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M14 2L4 14h7l-1 8 10-13h-7z','M4 4h16v16H4z M8 12l4 4 4-4 M12 7v9','M3 6h18v13H3z M3 10h18 M7 15h3','M3 7h17l-4-4 M21 17H4l4 4','M2 11L22 2l-8 20-3-9z M11 13L22 2','M19 5L5 19V8 M5 19h11','M5 19L19 5v11 M19 5H8','M5 3h14v18l-4-3-3 3-3-3-4 3z M9 8h6 M9 12h4','M12 3v18 M3 12h18','M4 7h16 M4 17h16 M9 4v6 M15 14v6']
$('nav').innerHTML=Object.keys(names).map((k,i)=>`<button data-page="${k}"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[i]}"/></svg>${names[k]}</button>`).join('')
const day=(n=0)=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Damascus'}).format(Date.now()+n*86400000)
const fmt=v=>(v<0n?'−':'')+(abs(v)/U).toLocaleString('en-US')+'.'+String(abs(v)%U).padStart(6,'0').replace(/(?<=\d\d)0+$/,'')
const abs=v=>v<0n?-v:v,esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let raw,state,page='home',editing=null,ctx,timer,limit=30,filter='',only=false
function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3000)}
try{
 raw=localStorage.getItem(key);state=raw===null?{rows:[],sound:true,motion:true}:JSON.parse(raw)
 state.rows.forEach(entry)
}catch{main.textContent='تعذّر فتح التخزين المحلي. لم تُكتب بيانات جديدة.';throw Error('Storage unavailable')}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
window.addEventListener('storage',e=>{if(e.key===key||!e.key)toast('تغيّرت السجلات في تبويب آخر، حدّث الصفحة')})
function save(next){
 if(localStorage.getItem(key)!==raw)throw Error('حدّث الصفحة أولاً، تغيّرت السجلات')
 let data=JSON.stringify(next)
 localStorage.setItem(key,data);raw=data;state=next
}
function sound(kind=0){
 if(!state.sound)return
 try{
 ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()
 const notes=[[540,810],[720,1080,1440],[350,245],[950],[460,690]][kind]
 notes.forEach((hz,i)=>{let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.042
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.88,t+.09)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.035,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.12)
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.13)})
 }catch{}
}
const moves=()=>state.motion&&!matchMedia('(prefers-reduced-motion:reduce)').matches
document.onpointermove=e=>{
 let b=e.target.closest('button')
 if(!b||!moves()||e.pointerType!=='mouse')return
 let r=b.getBoundingClientRect()
 b.style.transform='translate('+(e.clientX-r.left-r.width/2)*.09+'px,'+(e.clientY-r.top-r.height/2)*.14+'px) scale(1.025)'
 b.onpointerleave=()=>b.style.transform=''
}
function count(el,to,suffix=' $',duration=630){
 cancelAnimationFrame(el.frame)
 const from=el.valueNow??0n,start=performance.now()
 function tick(t){
 let p=moves()?Math.min(1,Math.max(0,(t-start)/duration)):1
 el.valueNow=from+(to-from)*BigInt(Math.round((1-(1-p)**3)*1e6))/U
 el.textContent=fmt(el.valueNow)+suffix
 if(p<1&&el.isConnected)el.frame=requestAnimationFrame(tick)
 }
 tick(start)
}
const observer=new IntersectionObserver(items=>items.forEach(({target:t,isIntersecting:on})=>{
 t.classList.toggle('show',on)
 if(on){
 t.querySelectorAll('[data-value]').forEach(el=>{el.valueNow=0n;count(el,BigInt(el.dataset.value),el.dataset.unit)})
 if(t.classList.contains('graph')&&ctx)sound(4)
 }
}),{threshold:0})
function reveal(){
 main.querySelectorAll('section').forEach((t,i)=>{
 t.style.transitionDelay=(i%4)*55+'ms';observer.observe(t)
 })
}
const num=(v,u=' $')=>`<b data-value="${v}" data-unit="${u}" class="${v<0n?'neg':''}">${fmt(v)}${u}</b>`
function card(label,v,desc,i){return `<section class="metric" style="--t:${['#498aff45','#21da984a','#b28aff40','#ff986134'][i]}"><small>${label}</small>${num(v)}<small>${desc}</small></section>`}
function home(){
 const rows=state.rows.map(x=>({...x,...entry(x)}))
 const sum=(k,t='',date='')=>rows.reduce((s,x)=>s+((!t||x.type===t)&&(!date||x.date===date)?x[k]:0n),0n)
 let net=sum('profit'),cap=sum('capital'),bad=rows.filter(x=>x.diff),dep=rows.filter(x=>x.type==='deposit').length
 let percent=dep?Math.round(100*(dep-bad.length)/dep):0
 let days=Array.from({length:7},(_,i)=>{let d=day(i-6);return [d,sum('sales','',d),sum('cost','',d)]})
 let max=days.flatMap(x=>x.slice(1)).reduce((a,b)=>a>b?a:b,1n)
 main.innerHTML=`<div class="grid cards">${card('رأس المال الحالي',cap+net,'الإضافات وصافي الربح',0)}${card('صافي الربح',net,'بعد المصاريف والتحويلات',1)}${card('ربح الشحن',sum('profit','charge'),'المبيعات ناقص المشتريات',2)}${card('ربح سحب الرواتب',sum('profit','salary'),'بعد عمولة المزود والتصريف',3)}</div>
 <div class="grid charts"><section class="graph"><div class="row"><h3 class="grow">حركة الشحن</h3><small>آخر ٧ أيام</small></div>
 <small class="pos">● المبيعات</small>　<small style="color:#adc6ff">● المشتريات</small>
 <div class="plot">${days.map(([d,a,b],i)=>`<button class="day" style="--delay:${i*60}ms" title="${d} · ${fmt(a)} $ / ${fmt(b)} $">${[a,b].map(v=>`<span style="height:${Number(v*10000n/max)/100}%"></span>`).join('')}<small>${d.slice(8)}/${d.slice(5,7)}</small></button>`).join('')}</div><small id="read">اختر يوماً لعرض المبيعات والمشتريات بالدولار</small></section>
 <section class="graph"><h3>مطابقة الإيداعات</h3><div class="ring"><svg viewBox="0 0 120 120" fill="none" stroke-width="10"><circle cx="60" cy="60" r="50" stroke="#ffffff15"/><circle cx="60" cy="60" r="50" stroke="#70f6c5" pathLength="100" stroke-dasharray="0 100" style="--pct:${percent}"/></svg><b data-value="${BigInt(percent)*U}" data-unit="%"></b></div><div class="row"><small class="grow">${dep-bad.length} من ${dep} متطابق</small><button data-page="deposit" id="bad" class="${bad.length?'neg':''}">${bad.length} فروقات</button></div></section></div>
 <div class="grid">${[['تفاصيل الجرد',['إجمالي المبيعات',sum('sales')],['إجمالي المشتريات',sum('cost')],['عمولات المزوّد',sum('fee')],['المصاريف',sum('expense')]],['المركز المالي',['إضافات رأس المال',cap],['ديون إلنا',sum('debt','owed')],['ديون علينا',sum('debt','due')],['تغيّر ربح اليوم عن أمس',sum('profit','',day())-sum('profit','',day(-1))]]].map(([title,...a])=>`<section><h3>${title}</h3>${a.map(([k,v])=>`<div class="item row"><small class="grow">${k}</small>${num(v)}</div>`).join('')}</section>`).join('')}</div>`
 main.querySelectorAll('.day').forEach(b=>b.onfocus=b.onpointerenter=b.onclick=()=>$('#read').textContent=b.title)
}
const fields={
 charge:['إجمالي المبيعات','مجموع المشتريات من المزودين $'],salary:['المدفوع للعميل','صافي المستلم من التطبيق $'],
 deposit:['المستلم فعلياً','المضاف بالموقع'],send:['المرسل للمزوّد USDT قبل العمولة'],exchange:['المبلغ المصروف بالليرة'],add:['المبلغ المضاف'],expense:['المصروف'],owed:['الدين','المسدّد حتى الآن'],due:['الدين','المسدّد حتى الآن']}
const channels=['شام كاش • ل.س','سيرياتيل كاش • ل.س','USDT']
function result(x){
 let e=entry(x)
 return {charge:['ربح الشحن',e.profit],salary:['ربح السحب',e.profit],deposit:[e.diff<0n?'زيادة بالموقع':e.diff>0n?'نقص بالموقع':'متطابق',abs(e.diff),x.unit==='USDT'?' USDT':' ل.س'],exchange:['الكمية المشتراة',e.qty,' USDT'],add:['زيادة رأس المال',e.capital],expense:['أثر المصروف',e.profit],send:['الخصم مع العمولة',e.qty+e.fee,' USDT'],owed:['المتبقي',e.debt],due:['المتبقي',e.debt]}[x.type]
}
function summary(x){
 let [label,v,u=' $']=result(x)
 return label+'  '+fmt(v)+u
}
function breakdown(x){
 const p=payroll(x)
 const delta=p.expected-amount(x.a)
 return 'صافي المستلم '+fmt(p.received)+' $ • حق العميل '+fmt(p.due)+' $ • المستحق '+fmt(p.expected)+' ل.س'+(delta?' • '+(delta>0n?'نقص في الدفع ':'دفع زائد ')+fmt(abs(delta))+' ل.س':'')+' • الربح الفعلي '+fmt((p.received*amount(x.rate)+U/2n)/U-amount(x.a))+' ل.س'
}
function details(x){
 if(x.payroll)return [x.date,'أصل السحب '+x.b+' $','المزود '+x.provider+x.providerUnit,'الموقع '+x.commission+x.commissionUnit,'الصرف الفعلي '+x.rate,'سعر العميل '+x.client,'المدفوع '+x.a+' ل.س',breakdown(x),x.note].filter(Boolean).join(' | ')
 if(x.simple)return [x.date,'المشتريات '+x.b+' $','المبيعات '+x.a+' $',x.note].filter(Boolean).join(' | ')
 return [x.date,x.method||x.unit,fields[x.type].map((s,i)=>s+' '+(i?x.b:x.a)).join(' • '),x.rate?'الصرف '+x.rate:'',x.site?'سعر الموقع '+x.site:'',x.note].filter(Boolean).join(' | ')
}
function confirmAction(message,fn){
 let d=$('dialog');$('dialog p').textContent=message;d.showModal()
 $('#no').onclick=()=>d.close()
 $('#yes').onclick=()=>{d.close();try{fn()}catch(e){toast(e.message)}}
}
function records(){
 let box=$('#records')
 let list=state.rows.filter(x=>x.type===page&&(!only||entry(x).diff)&&details(x).toLowerCase().includes(filter.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date))
 box.innerHTML=`<small>${list.length} سجل</small>`+list.slice(0,limit).map(x=>`<div class="item row"><div class="grow"><small>${esc(details(x))}</small><b class="${entry(x).diff||entry(x).profit<0n?'neg':'pos'}">${summary(x)}</b></div><button data-edit="${x.id}">تعديل</button><button class="neg" data-del="${x.id}">حذف</button></div>`).join('')+(limit<list.length?'<button id="more">عرض المزيد</button>':'')
 if($('#more'))$('#more').onclick=()=>{limit+=30;records()}
 box.onclick=e=>{
 let {edit,del}=e.target.dataset,x=list.find(r=>r.id===(edit||del))
 if(!x)return
 if(edit){editing=x;render()}else confirmAction('حذف القيد وعكس أثره؟\n'+details(x),()=>{save({...state,rows:state.rows.filter(r=>r.id!==del)});sound(2);editing=null;render()})
 }
}
function form(){
 const x=editing||{},dep=page==='deposit',debt=['owed','due'].includes(page),salary=page==='salary'&&(!editing||x.payroll),simple=page==='charge'&&(!editing||x.simple),method=dep||(page==='salary'&&!salary),fixed=['exchange','send'].includes(page)
 let input=(k,label,type='text',val='',required=true)=>`<label id="l${k}">${label}<input name="${k}" type="${type}" value="${esc(x[k]??val)}" ${required?'required':''} ${k==='note'?'maxlength="160"':type==='text'?'inputmode="decimal" dir="ltr"':''}></label>`
 let select=(k,label,opts)=>`<label>${label}<select name="${k}">${opts.map(s=>`<option ${x[k]===s?'selected':''}>${s}</option>`).join('')}</select></label>`
 let last=state.rows.find(r=>r.type==='exchange')
 main.innerHTML=`<section><h3>${editing?'تعديل القيد':'إضافة قيد'}</h3><form>
 ${simple?input('b','إجمالي المشتريات $')+input('a','إجمالي المبيعات $'):input('date','التاريخ','date',day())}
 ${salary?input('b','مبلغ السحب الأصلي $')+
 input('provider','عمولة مزود السحب')+select('providerUnit','وحدة عمولة المزود',['%','$'])+
 input('commission','عمولة موقعنا')+select('commissionUnit','وحدة عمولة الموقع',['%','$'])+
 input('rate','سعر تصريف الدولار الفعلي بالليرة')+input('client','سعر محاسبة العميل بالليرة')+
 input('a','المدفوع للعميل بالليرة السورية')+
 '<div class="full row"><small class="grow" id="due">تُحسب النسبتان من أصل السحب</small><button type="button" id="pay" disabled>استخدام المستحق</button></div>':''}
 ${salary||simple?'':`
 ${method?select('method','الطريقة',channels):fixed?'':select('unit','العملة',['ل.س','USDT'])}
 ${fields[page].map((f,i)=>input(i?'b':'a',f,'text',debt&&i?'0':'')).join('')}
 ${dep||page==='send'?'':input('rate','سعر الصرف الفعلي • ل.س لكل USDT')}
 ${page==='charge'?input('site','سعر الموقع للمقارنة (اختياري)','text','',false):''}
 `}
 ${input('note',debt?'اسم الطرف':page==='expense'?'بند المصروف':'ملاحظة (اختياري)','text','',debt||page==='expense')}
 ${page==='charge'&&!simple&&last?`<button type="button" id="useRate">آخر شراء · ${esc(last.rate)}</button>`:''}
 <div class="full row"><div class="grow"><small id="label"></small><b id="answer" class="pos">—</b><small id="fx"></small></div><button class="primary">مراجعة وحفظ</button>${editing?'<button type="button" id="cancel">إلغاء</button>':''}</div></form></section>
 <section><div class="row"><h3>السجل</h3><input style="width:180px" id="search" placeholder="بحث بالاسم أو التاريخ" value="${esc(filter)}">${dep?'<button id="only">'+(only?'عرض الكل':'الفروقات فقط')+'</button>':''}</div><div id="records"></div></section>`
 let f=$('form'),answer=$('#answer')
 function read(){
 let z=Object.fromEntries(new FormData(f));z.type=page
 if(simple)Object.assign(z,{date:x.date||day(),unit:'USDT',simple:true})
 if(salary)Object.assign(z,{unit:'ل.س',payroll:true})
 if(method)z.unit=z.method==='USDT'?'USDT':'ل.س'
 if(fixed)z.unit=page==='send'?'USDT':'ل.س'
 for(let k of ['rate','site'])if($('#l'+k)){
 let hide=z.unit==='USDT';$('#l'+k).hidden=hide;f.elements[k].disabled=hide;if(hide)delete z[k]
 }
 if($('#useRate'))$('#useRate').hidden=z.unit==='USDT'
 if(!z.date||z.date>day())throw Error('التاريخ بالمستقبل')
 if(!dep&&!amount(z.a)&&page!=='charge'&&page!=='salary')throw Error('المبلغ صفر')
 if(!amount(z.a)&&!amount(z.b||0))throw Error('أدخل مبلغاً')
 return z
 }
 function preview(){
 if(salary){
 const pay=$('#pay')
 pay.disabled=true
 try{
 const p=payroll(Object.fromEntries(new FormData(f)))
 $('#due').textContent='من أصل السحب • المزود '+fmt(p.provider)+' $ • الموقع '+fmt(p.siteFee)+' $ • مستحق العميل '+fmt(p.due)+' $ = '+fmt(p.expected)+' ل.س'
 pay.disabled=false
 pay.onclick=()=>{f.elements.a.value=fmt(p.expected).replaceAll(',','');preview()}
 }catch(e){$('#due').textContent=e.message}
 }
 $('#fx').textContent=page==='send'?'عمولة ثابتة 0.10 $ لكل تحويل':page==='exchange'?'تحويل عملة فقط، لا يغيّر رأس المال':debt?'متابعة مستقلة عن الربح ورأس المال':''
 try{
 let z=read(),[l,v,u]=result(z);$('#label').textContent=l;answer.className=v<0n||dep&&v?'neg':'pos';count(answer,v,u,340)
 if(salary)$('#fx').textContent=breakdown(z)
 if(z.site)$('#fx').textContent='فرق الصرف المشمول في الربح  '+fmt(entry(z).fx)+' $'
 }catch{cancelAnimationFrame(answer.frame);answer.textContent='—';$('#label').textContent='أكمل المبالغ لمعاينة النتيجة'}
 }
 f.oninput=preview;preview()
 if($('#useRate'))$('#useRate').onclick=()=>{f.elements.rate.value=last.rate;preview()}
 if($('#cancel'))$('#cancel').onclick=()=>{editing=null;render()}
 f.onsubmit=e=>{
 e.preventDefault()
 try{
 let z=read();z.id=editing?.id||crypto.randomUUID()
 if((debt||page==='expense')&&!z.note.trim())throw Error('أدخل الاسم')
 let same=state.rows.some(r=>r.id!==z.id&&r.type===page&&r.date===z.date&&r.unit===z.unit&&amount(r.a)===amount(z.a)&&amount(r.b||0)===amount(z.b||0))
 confirmAction((same?'تنبيه، يوجد قيد بمبالغ مماثلة في نفس اليوم\n':'')+details(z)+'\n'+summary(z),()=>{
 save({...state,rows:editing?state.rows.map(r=>r.id===z.id?z:r):[z,...state.rows]})
 editing=null;filter='';only=false;render();sound(1);toast('تم الحفظ')
 })
 }catch(err){toast(err.message)}
 }
 $('#search').oninput=e=>{filter=e.target.value;limit=30;records()}
 if(dep)$('#only').onclick=()=>{only=!only;$('#only').textContent=only?'عرض الكل':'الفروقات فقط';records()}
 records()
}
function render(){
 observer.disconnect();window.scrollTo(0,0)
 $('h2').textContent=names[page];$('#date').textContent=day()+'  ·  دمشق'
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page))
 if(page==='home')home()
 else if(page==='settings'){
 main.innerHTML='<section><div class="row"><h3 class="grow">رأس المال</h3><button class="primary" data-page="add">إضافة رأس المال</button></div><small>كل إضافة تزيد رأس المال دون تغيير الربح.</small></section><section><h3>تفضيلات الجهاز</h3>'+['sound','motion'].map((k,i)=>`<div class="item row"><p class="grow">${i?'الحركات التفاعلية':'أصوات الواجهة'}</p><button data-set="${k}">${state[k]?'مفعّلة':'متوقفة'}</button></div>`).join('')+'<p>السجلات محفوظة في هذا المتصفح فقط. مسح بياناته يحذفها.</p><small>الحساب بالدولار على أساس 1 USDT = 1 $. المطابقة تتم يدوياً. تمثّل الإضافات وصافي الربح رأس المال الدفتري.</small></section>'
 }else form()
 document.body.classList.toggle('still',!moves());reveal()
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return
 let {page:p,set:k}=b.dataset
 if(p){sound();page=p;editing=null;filter='';only=b.id==='bad';limit=30;render()}
 else if(k){try{save({...state,[k]:!state[k]});render();sound()}catch(err){toast(err.message)}}
 else if(b.id!=='yes')sound(3)
})
$('#calc').onclick=$('#close').onclick=()=>{
 let pad=$('#pad');pad.hidden=!pad.hidden;$('#layout').classList.toggle('compact',!pad.hidden)
 if(!pad.hidden&&innerWidth<=900)window.scrollTo(0,0)
}
let acc=null,op='',replace=true,out=$('output')
$('#pad div').innerHTML=Array.from('C⌫÷×789−456+123=0.').map(k=>'<button>'+k+'</button>').join('')
$('#pad div').onclick=e=>{
 if(e.target.tagName!=='BUTTON')return
 let k=e.target.textContent,s=out.textContent
 if(k==='C'||s==='خطأ'){acc=null;op='';replace=true;out.textContent='0';return}
 if(k==='⌫'){out.textContent=s.slice(0,-1)||'0';return}
 if(/[0-9.]/.test(k)){
 if(replace)s='0'
 replace=false
 if(s.length<16&&!(k==='.'&&s.includes('.')))out.textContent=(s==='0'&&k!=='.'?'':s)+k
 return
 }
 let n=Number(s)
 if(op&&!replace)n=op==='+'?acc+n:op==='−'?acc-n:op==='×'?acc*n:acc/n
 acc=n;replace=true;op=k==='='?'':k
 out.textContent=Number.isFinite(n)?String(+n.toPrecision(13)):'خطأ'
}
render()
