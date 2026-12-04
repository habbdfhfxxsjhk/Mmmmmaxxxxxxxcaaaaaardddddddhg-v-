/* MAX CARD FINANCE PRO - browser UI for GitHub Pages. Zero runtime dependencies. */
(function(){'use strict';
const E=window.MCFinance,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const STORAGE='max_card_finance_pro_glass_2026_v4';
let dashboardChartMode='week';
let st=load(),page='dashboard',subDeposit='add',filter={from:st.currentCycle.start,to:st.currentCycle.end},auditKind='all',auditQuery='',debtHistory=false,debtFilter={from:'',to:''},selectedMethod='all',reportYear=Number(E.localToday().slice(0,4)),editingId=null;
const icons={dashboard:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',layers:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M7 10h10m-10 5h7"/>',chevron:'<path d="m6 9 6 6 6-6"/>',cart:'<circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/><path d="M2 4h3l2.5 12h12l2.5-9H6"/>',briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12c6 4 12 4 18 0"/>',deposit:'<path d="M12 3v14m-5-5 5 5 5-5"/><path d="M4 19v2h16v-2"/>',receipt:'<path d="M5 3v18l4-3 3 3 3-3 4 3V3H5Z"/><path d="M8 8h8M8 12h8"/>',debt:'<circle cx="12" cy="12" r="9"/><path d="M8 14h8M8 10h8M12 6v12"/>',wallet:'<rect x="3" y="6" width="18" height="15" rx="2"/><path d="M3 9V5a2 2 0 0 1 2-2h13M16 13h5v5h-5a2 2 0 0 1 0-5Z"/>',database:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 4 18 4 18 0V5M3 12c0 4 18 4 18 0"/>',chart:'<path d="M4 20V4M4 20h17M8 16l4-5 3 2 5-7"/>',settings:'<path d="M12 2v3m0 14v3M4.9 4.9 7 7m10 10 2.1 2.1M2 12h3m14 0h3M4.9 19.1 7 17m10-10 2.1-2.1"/><circle cx="12" cy="12" r="4"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-1.3.5-1 2-1 2M12 17h.01"/>',download:'<path d="M12 3v13m-5-5 5 5 5-5M4 18v3h16v-3"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18M7 14h4"/>',plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',edit:'<path d="m4 18 1-5L16 2l6 6-11 11-5 1Z"/>',lock:'<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',check:'<path d="M4 12l5 5 11-11"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',print:'<path d="M6 9V3h12v6M6 18H3v-7h18v7h-3M6 15h12v7H6Z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',spark:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z"/>',upload:'<path d="M12 20V7m-5 5 5-5 5 5M4 4h16"/>',history:'<path d="M3 12a9 9 0 1 0 3-7M3 3v6h6M12 7v6l4 2"/>'};
/* Lucide Icons (pinned UMD, progressive enhancement); inline SVG fallback works offline. */
const LUCIDE_SYMBOLS={dashboard:'LayoutDashboard',layers:'PanelsTopLeft',chevron:'ChevronDown',cart:'ShoppingCart',briefcase:'BriefcaseBusiness',deposit:'ArrowDownToLine',receipt:'ReceiptText',debt:'HandCoins',wallet:'WalletCards',database:'Database',chart:'ChartNoAxesCombined',settings:'Settings2',help:'CircleHelp',download:'Download',calendar:'CalendarDays',plus:'Plus',minus:'Minus',eye:'Eye',edit:'PencilLine',lock:'LockKeyhole',check:'Check',search:'Search',print:'Printer',clock:'Clock',spark:'Sparkles',upload:'Upload',history:'History'};
function officialLucideSvg(name){
 try{
  const lib=window.lucide,def=lib?.icons?.[LUCIDE_SYMBOLS[name]||'Sparkles'];
  if(!def||typeof lib.createElement!=='function')return '';
  const svg=lib.createElement(def,{'aria-hidden':'true','stroke-width':1.8});
  if(!svg||typeof svg.outerHTML!=='string')return '';
  svg.setAttribute('data-lucide-ref',name);
  return svg.outerHTML;
 }catch{return ''}
}
function icon(name){return officialLucideSvg(name)||'<svg data-lucide-ref="'+name+'" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.spark)+'</svg>'}
function enhanceLucideIcons(){
 if(!window.lucide?.createElement)return;
 document.querySelectorAll('svg[data-lucide-ref]').forEach(original=>{
  const name=original.getAttribute('data-lucide-ref'),markup=officialLucideSvg(name);
  if(!markup||original.classList.contains('lucide'))return;
  const template=document.createElement('template');template.innerHTML=markup.trim();
  const svg=template.content.firstElementChild;
  if(svg)original.replaceWith(svg);
 });
}
function loadLucideIcons(){
 /* The application has complete local SVG fallbacks: a blocked CDN must never block rendering. */
 if(location.protocol==='file:'||window.lucide?.createElement)return;
 const script=document.createElement('script');
 script.src='https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js';
 script.async=true;script.crossOrigin='anonymous';
 script.onload=enhanceLucideIcons;script.onerror=()=>{};
 document.head.appendChild(script);
}
function escape(v){return String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
function money(c=0){return '$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function signed(c=0){return (c>=0?'+':'−')+money(Math.abs(c))}
function sum(rows,key){return rows.reduce((a,r)=>a+(r[key]||0),0)}
function prettyDate(s){return s?s.split('-').reverse().join('/'):'—'}
function validDate(s){try{E.parseDate(s);return true}catch{return false}}
function load(){try{const raw=localStorage.getItem(STORAGE);if(raw){const v=JSON.parse(raw);E.validateImport(v);return v}}catch(error){console.warn('Invalid saved state',error);}
 return E.makeState()}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(st));$('#saveStatus').textContent='تم الحفظ محلياً'}catch(error){$('#saveStatus').textContent='تعذر حفظ البيانات - نزّل نسخة احتياطية';notify('لم يتم حفظ البيانات. مساحة المتصفح ربما ممتلئة.',true)}}
function transact(fn){try{const out=fn();save();render();return out}catch(error){notify(error.message||'حدث خطأ أثناء تنفيذ العملية',true);return null}}
function notify(msg,bad=false){const node=$('#toast');($('#dialog').open?$('#dialog'):document.body).append(node);node.textContent=msg;node.className='toast show'+(bad?' bad':'');clearTimeout(notify.timer);notify.timer=setTimeout(()=>node.className='toast',3700)}
function modal(title,body,buttons=[]){$('#dialogTitle').textContent=title;$('#dialogBody').innerHTML=body;$('#dialogActions').innerHTML='';buttons.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='btn '+(x.primary?'primary':x.danger?'red':'');b.innerHTML=icon(x.primary?'check':x.danger?'lock':'minus')+'<span>'+escape(x.label)+'</span>';b.addEventListener('click',x.run);$('#dialogActions').append(b)});$('#dialog .win-badge').innerHTML=icon(/تسديد|دين/.test(title)?'debt':/إغلاق|تأكيد|إلغاء|استعادة/.test(title)?'lock':/إضافة|تعديل|جديد/.test(title)?'edit':'layers');if(!$('#dialog').open){$('#dialog').classList.remove('is-max');$('#dialogMax').textContent='□';$('#dialogMax').setAttribute('aria-pressed','false');$('#dialog').showModal()}$('#dialogBody').scrollTop=0;updateComputed();if($('#depositMethod'))updateDepositFields()}
function closeModal(){const d=$('#dialog');if(d.open)d.close();document.body.append($('#toast'));$('#dialogBody').replaceChildren();$('#dialogActions').replaceChildren();applyUi()}
function ask(title,text,action,label='نعم، تأكيد'){modal(title,'<div class="notice warning">'+escape(text)+'</div>',[{label:'إلغاء',run:closeModal},{label,primary:true,run:()=>{closeModal();action()}}])}
function badge(text,locked=false){return '<span class="tag '+(locked?'locked':'')+'">'+text+'</span>'}
function hero(en,title,desc,ico){const tone={dashboard:'#b484ff',cart:'#63b5ff',briefcase:'#62e7bb',deposit:'#70d9a2',receipt:'#ff9d8c',debt:'#ee97bd',wallet:'#f2c87c',database:'#b28fff',chart:'#83ccff',settings:'#c697ff',help:'#f3c88e'}[ico]||'#b484ff';return '<section class="glass hero neon-section-hero" style="--hero-tone:'+tone+'"><div><div class="eyebrow">'+en+'</div><h1>'+title+'</h1><p>'+desc+'</p></div><div class="orb">'+icon(ico)+'</div></section>'}
function panel(title,body,extra=''){return '<section class="glass panel"><div class="panel-head"><h2>'+title+'</h2>'+extra+'</div>'+body+'</section>'}
function formField(id,label,value='',type='text',more=''){return '<div class="field"><label for="'+id+'">'+label+'</label><input id="'+id+'" name="'+id+'" type="'+type+'" value="'+escape(value)+'" '+more+'></div>'}
function formSelect(id,label,options,chosen){return '<div class="field"><label for="'+id+'">'+label+'</label><select id="'+id+'" name="'+id+'">'+options.map(o=>'<option value="'+escape(o[0])+'" '+(String(chosen)===String(o[0])?'selected':'')+'>'+escape(o[1])+'</option>').join('')+'</select></div>'}
const UI_PRESETS={skin:'obsidian',pattern:'diagonal',lineIntensity:44,accent:'violet',glow:65,typography:'normal',favorite:'salary',smartInsights:true,quickActions:true,dimensional:true,defaultRange:'cycle',motionLevel:'ultra',countUp:true,spotlight:true};
const ACCENTS={violet:'#b681ff',blue:'#69baff',emerald:'#65e4b8',rose:'#ff9fcb',gold:'#efce82'};
const FAVORITES={salary:['سحب الرواتب','briefcase'],charge:['موقع الشحن','cart'],deposits:['الإيداعات','deposit'],expenses:['المصاريف','receipt'],receivable:['ديون للموقع','debt'],payable:['ديون على الموقع','debt'],capital:['رأس المال','wallet'],audit:['الجرد','database'],reports:['التحليلات','chart']};
function getUi(){return safeUi({...UI_PRESETS,...(st.settings.ui||{})})}
function safeUi(next){return {skin:['obsidian','cyber','aurora','titan'].includes(next.skin)?next.skin:'obsidian',pattern:['diagonal','grid','soft','none'].includes(next.pattern)?next.pattern:'diagonal',lineIntensity:Math.min(100,Math.max(0,Math.round(Number(next.lineIntensity)||0))),accent:ACCENTS[next.accent]?next.accent:'violet',glow:Math.min(100,Math.max(0,Math.round(Number(next.glow)||0))),typography:['normal','large'].includes(next.typography)?next.typography:'normal',favorite:FAVORITES[next.favorite]?next.favorite:'salary',smartInsights:!!next.smartInsights,quickActions:!!next.quickActions,dimensional:!!next.dimensional,defaultRange:['cycle','today','week','month','all'].includes(next.defaultRange)?next.defaultRange:'cycle',motionLevel:['ultra','balanced','minimal','off'].includes(next.motionLevel)?next.motionLevel:'ultra',countUp:next.countUp!==false,spotlight:next.spotlight!==false}}
function rangeFor(preset){const today=E.localToday();if(preset==='cycle')return {from:st.currentCycle.start,to:st.currentCycle.end};if(preset==='today')return {from:today,to:today};if(preset==='week')return {from:E.plusDays(today,-6),to:today};if(preset==='month')return {from:today.slice(0,7)+'-01',to:today};return {from:'',to:''}}
function applyUi(proposed=getUi()){
 const u=safeUi(proposed),root=document.documentElement;
 root.style.setProperty('--accent-color',ACCENTS[u.accent]);
 root.style.setProperty('--lines-alpha',String(u.lineIntensity/100));
 root.style.setProperty('--glow-transparency',(100-u.glow)+'%');
 document.body.dataset.wallpaper=u.pattern;
 document.body.dataset.neoSkin=u.skin;
 document.body.classList.toggle('large-type',u.typography==='large');
 document.body.classList.toggle('flat-buttons',!u.dimensional);
 document.body.dataset.motionLevel=u.motionLevel;
 document.body.classList.toggle('no-motion',st.settings.motion===false||u.motionLevel==='off');
 root.style.setProperty('--fx-motion-speed',u.motionLevel==='minimal'?'0.46':u.motionLevel==='balanced'?'0.74':'1');
 root.style.setProperty('--fx-enter-time',u.motionLevel==='minimal'?'180ms':u.motionLevel==='balanced'?'320ms':'430ms');
 root.style.setProperty('--fx-short-time',u.motionLevel==='minimal'?'120ms':u.motionLevel==='balanced'?'175ms':'220ms');
 return u;
}
function commandHero(l,metrics){
 const state=l.profitCents>0?'gain':l.profitCents<0?'loss':'even';
 const stateTitle=state==='gain'?'الفترة رابحة':state==='loss'?'تحتاج مراجعة':'الفترة متعادلة';
 const count=metrics.operations;
 return '<section class="finance-command glass" data-finance-state="'+state+'"><div class="finance-command-copy"><div class="command-overline"><span class="system-led"></span> FINANCIAL INTELLIGENCE DESK <span class="command-separator">/</span> MAX CARD</div><h1>مركز القيادة المالية <span>PRO</span></h1><p>راقب نتائج الجرد، وتتبع حركة رأس المال، واكتشف مؤشرات الربح والخسارة من السجلات الحقيقية.</p><div class="command-state"><span class="command-state-dot"></span>'+stateTitle+' <span class="command-state-count">· '+count+' عملية في الفترة</span></div></div><div class="finance-command-cards"><div class="command-money"><span>صافي نتيجة الفترة</span><strong class="'+(l.profitCents<0?'negative':'positive')+'">'+signed(l.profitCents)+'</strong><small>المبيعات والرواتب والإيداعات والمصاريف</small></div><div class="command-money capital"><span>رأس المال في نهاية الفترة</span><strong>'+money(l.closingCapitalCents)+'</strong><small>يشمل تغيرات رأس المال الفعلية</small></div></div><div class="command-actions"><button class="btn btn-pill" data-page="salary" type="button">'+icon('briefcase')+' جرد الرواتب</button><button class="btn btn-glass" data-page="audit" type="button">'+icon('database')+' مراجعة الحركات</button></div></section>';
}
function dashboardIntelligence(l,metrics){
 const {sales,cost,salaries,deposits,expense,operations,receivables,payables}=metrics;
 if(!operations){return panel('مركز التحليل المالي الذكي','<div class="finance-empty-analysis"><span class="finance-empty-glyph">'+icon('spark')+'</span><div><strong>جاهز لتحليل أول عملية</strong><p>أضف جرد شحن أو رواتب أو إيداع، وستظهر مؤشرات مبنية على بياناتك الفعلية، دون توقعات مختلقة.</p></div><button type="button" class="btn btn-pill" data-page="charge">'+icon('plus')+' جرد جديد</button></div>');}
 const saleProfit=sales-cost;
 const margin=sales>0?(saleProfit/sales*100):null;
 const sources=[['الشحن',saleProfit],['الرواتب',salaries],['الإيداعات',deposits]].sort((a,b)=>b[1]-a[1]);
 const stat=l.profitCents<0?'negative':l.profitCents===0?'neutral':'positive';
 const profitMessage=l.profitCents<0?'صافي الفترة سالب؛ راجع الحركات قبل إغلاق الجرد.':l.profitCents===0?'لا يوجد ربح أو خسارة صافية خلال الفترة المحددة.':'صافي الفترة موجب حسب الحركات المسجلة؛ لا يمثل ذلك الرصيد النقدي وحده.';
 const pressure=expense>0&&sales+Math.max(0,salaries)+Math.max(0,deposits)>0?expense/(sales+Math.max(0,salaries)+Math.max(0,deposits))*100:null;
 const debtMessage=payables>0?'عليك التزامات متبقية '+money(payables)+'؛ هذه أرقام ديون وليست خسارة إضافية.':'لا توجد ديون متبقية على الموقع بنهاية الفترة.';
 const items=[
  {tone:stat,icon:'chart',over:'نتيجة الفترة',title:signed(l.profitCents),desc:profitMessage,target:'profit',action:'تفصيل الأرباح'},
  {tone:margin===null?'neutral':margin<0?'negative':'info',icon:'cart',over:'هامش موقع الشحن',title:margin===null?'لا توجد مبيعات':margin.toFixed(1)+'%',desc:margin===null?'أدخل المبيعات لحساب هامش الشحن.':'مبيعات '+money(sales)+'، مشتريات '+money(cost)+'، صافي '+signed(saleProfit)+'.',target:'sales',action:'تفاصيل الشحن'},
  {tone:expense>0?'warning':'positive',icon:'receipt',over:'مراجعة المصاريف',title:money(expense),desc:pressure===null?'مصاريف مسجلة خلال الفترة؛ لم تُحسب نسبة الضغط لعدم كفاية بيانات الإيرادات.':'تمثل '+pressure.toFixed(1)+'% من مجموع المبيعات والربح الموجب للرواتب والإيداعات (مؤشر تقريبي فقط).',target:'expense',action:'تفصيل المصاريف'},
  {tone:payables>0?'warning':'positive',icon:'debt',over:'التزامات بنهاية الفترة',title:money(payables),desc:debtMessage+' مستحقات الموقع: '+money(receivables)+'.',target:'debt',action:'سجل الديون'}
 ];
 return panel('مركز التحليل المالي الذكي <span class="intel-method">RULE-BASED · LIVE</span>','<div class="intelligence-intro"><span>'+icon('spark')+'</span><div><strong>إشارات مالية محسوبة تلقائياً</strong><small>أعلى مساهمة تشغيلية: '+escape(sources[0][0])+' ('+signed(sources[0][1])+'). التوصيات إرشادية ولا تغيّر أي سجل.</small></div></div><div class="intelligence-grid">'+items.map((item,i)=>'<button type="button" class="intelligence-card" data-detail="'+item.target+'" data-tone="'+item.tone+'"><span class="intel-top"><span class="intel-symbol">'+icon(item.icon)+'</span><span class="intel-overline">'+item.over+'</span></span><strong>'+item.title+'</strong><small>'+item.desc+'</small><span class="intel-link">'+item.action+' <span aria-hidden="true">↗</span></span></button>').join('')+'</div><p class="intelligence-footnote">كل المؤشرات مستخرجة من السجلات المحفوظة. لا يتم تغيير المعادلات المالية، وعمولة مزود سحب الرواتب تبقى معلوماتية فقط.</p>');
}
function settingsAppearanceForm(){const u=getUi();return '<div class="neon-design-preview"><span class="tech-mode-tag">DARK NEON GLASS</span><span><strong>هوية النظام · Modern Tech / Neon UI</strong><small>واجهة ليلية زجاجية مع خطوط هندسية وأزرار 3D ملونة. التخصيص أدناه يغير الشكل فقط، وليس الحسابات.</small></span><span class="neon-swatches" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div><form data-form="appearance" class="formgrid settings-form" id="appearanceForm">'+
 formSelect('uiSkin','نظام ألوان الواجهة',[['obsidian','Obsidian Violet · أسود وموف'],['cyber','Cyber Blue · أزرق تقني'],['aurora','Aurora Mint · أخضر زمردي'],['titan','Titan Gold · ذهبي فاخر']],u.skin)+
 formSelect('uiPattern','نمط الخلفية',[['diagonal','خطوط مائلة دقيقة'],['grid','شبكة هندسية'],['soft','هالات هادئة'],['none','خلفية صافية']],u.pattern)+
 formSelect('uiAccent','اللون الرئيسي',[['violet','موف فاخر'],['blue','أزرق ثلجي'],['emerald','زمردي'],['rose','وردي مضيء'],['gold','ذهبي هادئ']],u.accent)+
 formSelect('uiTypography','حجم خطوط النظام',[['normal','قياسي'],['large','أكبر للوضوح']],u.typography)+
 '<div class="field"><label for="uiLines">وضوح الخطوط <strong id="uiLinesLabel">'+u.lineIntensity+'%</strong></label><input type="range" id="uiLines" min="0" max="100" step="5" value="'+u.lineIntensity+'"></div>'+
 '<div class="field"><label for="uiGlow">قوة إضاءة الأزرار <strong id="uiGlowLabel">'+u.glow+'%</strong></label><input type="range" id="uiGlow" min="0" max="100" step="5" value="'+u.glow+'"></div>'+
 formSelect('uiFavorite','اختصارك المفضل',Object.entries(FAVORITES).map(([key,data])=>[key,data[0]]),u.favorite)+
 formSelect('uiDefaultRange','التاريخ الافتراضي للوحة التحكم',[['cycle','الدورة الحالية'],['today','اليوم'],['week','آخر 7 أيام'],['month','هذا الشهر'],['all','كل السجلات']],u.defaultRange)+
 formSelect('uiMotionLevel','مستوى الحركة والانتقالات',[['ultra','فائقة السلاسة · Ultra Smooth'],['balanced','متوازن · أداء وسلاسة'],['minimal','خفيف للأجهزة الأبطأ'],['off','إيقاف التأثيرات']],u.motionLevel)+
 '<div class="wide settings-checks">'+
 '<label class="settings-check"><input type="checkbox" id="uiCountUp" '+(u.countUp?'checked':'')+'><span><strong>العداد التصاعدي للأرقام</strong><small>حركة للعرض على بطاقات لوحة التحكم دون تغيير الحسابات أو القيم المحفوظة</small></span></label>'+
 '<label class="settings-check"><input type="checkbox" id="uiSpotlight" '+(u.spotlight?'checked':'')+'><span><strong>تتبع ضوء المؤشر</strong><small>إضاءة موف ناعمة على البطاقات عند مرور الماوس فقط</small></span></label>'+
 '<label class="settings-check"><input type="checkbox" id="uiInsights" '+(u.smartInsights?'checked':'')+'><span><strong>المساعد المالي الذكي</strong><small>يعرض أسباب الربح والخسارة المحسوبة ضمن الفترة</small></span></label>'+
 '<label class="settings-check"><input type="checkbox" id="uiQuick" '+(u.quickActions?'checked':'')+'><span><strong>اختصارات لوحة التحكم</strong><small>إظهار أزرار الإدخال السريع الملونة</small></span></label>'+
 '<label class="settings-check"><input type="checkbox" id="ui3d" '+(u.dimensional?'checked':'')+'><span><strong>الأزرار ثلاثية الأبعاد</strong><small>تشغيل تأثير العمق الزجاجي لكل قسم</small></span></label></div>'+
 '<div class="wide actions"><button class="btn primary" type="submit">'+icon('check')+'حفظ إعدادات المظهر</button><button class="btn" type="button" data-action="reset-ui">'+icon('history')+'استعادة الشكل الافتراضي</button></div></form>'}
function appearanceFields(form){return {skin:form.querySelector('#uiSkin').value,pattern:form.querySelector('#uiPattern').value,accent:form.querySelector('#uiAccent').value,typography:form.querySelector('#uiTypography').value,lineIntensity:form.querySelector('#uiLines').value,glow:form.querySelector('#uiGlow').value,favorite:form.querySelector('#uiFavorite').value,defaultRange:form.querySelector('#uiDefaultRange').value,smartInsights:form.querySelector('#uiInsights').checked,quickActions:form.querySelector('#uiQuick').checked,dimensional:form.querySelector('#ui3d').checked,motionLevel:form.querySelector('#uiMotionLevel').value,countUp:form.querySelector('#uiCountUp').checked,spotlight:form.querySelector('#uiSpotlight').checked}}

function get(id){const e=($('#dialog').open&&$('#dialog').querySelector('#'+id))||$('#'+id);return e?e.value:''}
function requireRange(from,to){if(from&&to&&from>to)throw Error('تاريخ البداية يجب ألا يتجاوز النهاية')}
function dateRangeForm(prefix,from=filter.from,to=filter.to,button='عرض النتائج'){return '<form class="field-row range-form" data-form="'+prefix+'">'+formField(prefix+'From','من تاريخ',from,'date')+formField(prefix+'To','إلى تاريخ',to,'date')+'<button class="btn primary" type="submit">'+icon('calendar')+button+'</button></form>'}
function metric(label,value,small,ico,tone='#b77aff',detail=''){return '<'+(detail?'button':'article')+' '+(detail?'type="button" data-detail="'+detail+'"':'')+' class="glass metric finance-metric" style="--tone:'+tone+'"><div class="metric-top"><span class="metric-label">'+label+'</span><span class="icon-tile">'+icon(ico)+'</span></div><strong class="metric-value">'+value+'</strong><small>'+small+(detail?' · اضغط للتفاصيل':'')+'</small><span class="finance-metric-edge" aria-hidden="true"></span></'+(detail?'button':'article')+'>'}
function table(headers,rows){return '<div class="table-scroll">'+(rows.length?'<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(cols=>'<tr>'+cols.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<div class="empty">لا توجد عمليات مطابقة ضمن هذه الفترة</div>')+'</div>'}
function sectionActions(buttons){return '<div class="feature-actions">'+buttons.map(b=>'<button type="button" class="feature-btn" data-page="'+b[0]+'" style="--navTone:'+b[3]+'"><span class="icon-tile" style="--tone:'+b[3]+'">'+icon(b[2])+'</span><span>'+b[1]+'</span></button>').join('')+'</div>'}
function controlLink(pageId,label,desc,ico,tone){return '<button type="button" class="control-link" data-page="'+pageId+'" style="--navTone:'+tone+'"><span class="icon-tile" style="--tone:'+tone+'">'+icon(ico)+'</span><span><strong>'+label+'</strong><small>'+desc+'</small></span></button>'}
function buttonStylePreview(){return '<div class="button-showcase" aria-label="أنماط أزرار النظام">'+
'<div class="button-style-card"><strong>01 · زر كبسولي</strong><button class="btn btn-pill" type="button" data-page="salary">'+icon('briefcase')+'فتح سحب الرواتب</button><small>للإجراءات الرئيسية والتأكيد</small></div>'+
'<div class="button-style-card"><strong>02 · مستطيل ناعم</strong><button class="btn btn-rounded" type="button" data-page="deposits">'+icon('deposit')+'فتح الإيداعات</button><small>للتنقل والوظائف المتكررة</small></div>'+
'<div class="button-style-card"><strong>03 · زر زجاجي</strong><button class="btn btn-glass" type="button" data-page="audit">'+icon('database')+'الجرد الشامل</button><small>للمراجعة والإجراءات الثانوية</small></div>'+
'<div class="button-style-card"><strong>04 · زر أيقوني</strong><button class="btn btn-icon" type="button" data-page="dashboard" aria-label="فتح لوحة التحكم" title="فتح لوحة التحكم">'+icon('dashboard')+'</button><small>للوظائف المختصرة والأدوات</small></div>'+
'</div>'}

function entries(from='',to='',kind=''){return E.entriesIn(st,from,to).filter(x=>!kind||x.kind===kind).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt.localeCompare(a.createdAt))}
function getMovements(){return E.movementsIn(st,filter.from,filter.to).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt.localeCompare(a.createdAt))}
function dashRange(){return E.ledger(st,filter.from,filter.to)}
function rangeChips(){const items=[['cycle','الدورة الحالية'],['today','اليوم'],['week','آخر 7 أيام'],['month','هذا الشهر'],['all','كل السجلات']];return '<div class="mini-chips" style="margin-top:12px">'+items.map(i=>'<button type="button" class="btn" data-preset="'+i[0]+'">'+i[1]+'</button>').join('')+'</div>'}
/* Screenshot-inspired Finance Pro dashboard. No fabricated orders or revenue: every KPI and chart reads the real ledger. */
function dashboardPeriodPoints(mode){
 const end=filter.to||E.localToday();
 const ranges=[];
 if(mode==='month'){
  const endDate=E.parseDate(end);
  for(let i=5;i>=0;i--){
   const d=new Date(endDate.getFullYear(),endDate.getMonth()-i,1),yy=d.getFullYear(),mm=String(d.getMonth()+1).padStart(2,'0');
   const first=yy+'-'+mm+'-01',last=E.localToday(new Date(yy,d.getMonth()+1,0));
   const from=filter.from&&filter.from>first?filter.from:first;
   const to=filter.to&&filter.to<last?filter.to:last;
   if(from<=to)ranges.push({label:mm+'/'+String(yy).slice(-2),from,to});
  }
 }else{
  for(let i=6;i>=0;i--){
   const date=E.plusDays(end,-i);
   if((!filter.from||date>=filter.from)&&(!filter.to||date<=filter.to))ranges.push({label:date.slice(5).replace('-','/'),from:date,to:date});
  }
 }
 return ranges.map(r=>{
  const data=E.entriesIn(st,r.from,r.to);
  const sales=sum(data.filter(x=>x.kind==='charge').map(x=>x.data),'salesCents');
  const net=E.ledger(st,r.from,r.to).profitCents;
  return {...r,sales,profit:net};
 });
}
function graphCurve(points){
 if(!points.length)return '';
 if(points.length===1)return `M${points[0][0].toFixed(2)},${points[0][1].toFixed(2)}`;
 let out=`M${points[0][0].toFixed(2)},${points[0][1].toFixed(2)}`;
 for(let i=0;i<points.length-1;i++){
  const p=points[i],next=points[i+1],dx=(next[0]-p[0])*.42;
  out+=` C${(p[0]+dx).toFixed(2)},${p[1].toFixed(2)} ${(next[0]-dx).toFixed(2)},${next[1].toFixed(2)} ${next[0].toFixed(2)},${next[1].toFixed(2)}`;
 }
 return out;
}
function dashboardTrendChart(){
 const list=dashboardPeriodPoints(dashboardChartMode),W=710,H=270,L=59,R=23,T=19,B=38;
 const values=list.flatMap(x=>[x.sales,x.profit]);
 let high=Math.max(100,...values),low=Math.min(0,...values);
 const step=Math.max(100,Math.ceil((high-low)/400)/1*100);
 high=Math.ceil(high/step)*step;low=Math.floor(low/step)*step;
 if(high===low)high+=step;
 const yOf=c=>T+(high-c)/(high-low)*(H-T-B);
 const xOf=i=>L+(list.length===1?(W-L-R)/2:(W-L-R)*i/Math.max(1,list.length-1));
 const salesPts=list.map((d,i)=>[xOf(i),yOf(d.sales)]),profitPts=list.map((d,i)=>[xOf(i),yOf(d.profit)]);
 const salesPath=graphCurve(salesPts),profitPath=graphCurve(profitPts);
 const floorY=yOf(0);
 const fillPath=salesPts.length>1?salesPath+` L${salesPts.at(-1)[0].toFixed(2)},${floorY.toFixed(2)} L${salesPts[0][0].toFixed(2)},${floorY.toFixed(2)} Z`:'';
 const guide=Array.from({length:5},(_,i)=>{
  const value=high-(high-low)*i/4,y=yOf(value);
  const txt=value===0?'$0':(value<0?'−':'')+'$'+Math.abs(value/100).toLocaleString('en-US',{maximumFractionDigits:0});
  return `<line x1="${L}" y1="${y.toFixed(2)}" x2="${W-R}" y2="${y.toFixed(2)}" stroke="#756593" stroke-opacity=".16" stroke-dasharray="4 7"/><text x="${L-11}" y="${(y+4).toFixed(2)}" font-size="11" fill="#8f879e" text-anchor="end">${txt}</text>`;
 }).join('');
 const labels=list.map((r,i)=>`<text x="${xOf(i).toFixed(2)}" y="${H-9}" text-anchor="middle" fill="#aea5c1" font-size="11">${r.label}</text>`).join('');
 const points=salesPts.map(([x,y])=>`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="4.4" fill="#171125" stroke="#bc71ff" stroke-width="2.8"/>`).join('');
 const profitPoints=profitPts.map(([x,y])=>`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3" fill="#171125" stroke="#39bddb" stroke-width="2"/>`).join('');
 const empty=values.every(x=>x===0);
 return '<svg class="ref-trend-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="رسم بياني فعلي للمبيعات وصافي الربح خلال '+(dashboardChartMode==='week'?'أيام الفترة':'أشهر الفترة')+'">'+
 '<defs><linearGradient id="refAreaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#9b4cea" stop-opacity=".43"/><stop offset="100%" stop-color="#7034c2" stop-opacity=".035"/></linearGradient></defs>'+
 guide+labels+(fillPath?`<path d="${fillPath}" fill="url(#refAreaFill)"/>`:'')+
 (salesPts.length>1?`<path d="${salesPath}" stroke="#aa5ef1" stroke-width="3.2" stroke-linecap="round" fill="none"/>`:'')+
 (profitPts.length>1?`<path d="${profitPath}" stroke="#38bcd7" stroke-width="2.3" stroke-dasharray="6 7" stroke-linecap="round" fill="none"/>`:'')+
 (empty?'':points+profitPoints)+
 '</svg>'+(empty?'<div class="ref-chart-empty">ما في حركات مالية ضمن الفترة المحددة بعد</div>':'');
}
function dashboardProfitDonut({charge,salaries,deposits}){
 const values=[Math.max(0,charge),Math.max(0,salaries),Math.max(0,deposits)],total=values.reduce((a,b)=>a+b,0);
 const labels=['ربح موقع الشحن','ربح سحب الرواتب','ربح الإيداعات'];
 const palette=['#ac5cf0','#29bad8','#29ca98'];
 let position=0;
 const stops=values.map((value,i)=>{
  if(!value)return '';
  const a=position/total*100;position+=value;const b=position/total*100;
  return `${palette[i]} ${a.toFixed(3)}% ${b.toFixed(3)}%`;
 }).filter(Boolean);
 const bg=total?`conic-gradient(${stops.join(',')})`:'conic-gradient(#443359 0 30%,#2e2440 30% 66%,#312444 66% 100%)';
 return `<section class="ref-card ref-donut-card"><div class="ref-card-heading"><h2>توزيع مصادر الربح</h2><small>الأرباح الموجبة المسجلة حسب نوع العملية</small></div><div class="ref-donut-wrap"><div class="ref-donut" style="background:${bg}" role="img" aria-label="${total?'إجمالي الربح من المصادر الموجبة '+money(total):'لا توجد أرباح مسجلة'}"><div><small>إجمالي المصادر</small><strong>${total?money(total):'—'}</strong><small>${total?'100% من الأرباح الموجبة':'لا توجد بيانات'}</small></div></div></div><div class="ref-donut-legend">${labels.map((label,i)=>`<div><span class="ref-dot" style="background:${palette[i]}"></span><span>${label}</span><strong>${money(values[i])}</strong></div>`).join('')}</div><p class="ref-data-note">المصاريف والخسائر تظهر بصافي الربح، ولا تعتبر جزءاً من توزيع مصادر الربح الموجبة.</p></section>`;
}
function dashboardRefKpi(label,value,sub,iconName,tone,detail,chip){
 return '<button class="ref-card ref-kpi ref-kpi-'+tone+'" type="button" data-detail="'+detail+'"><div class="ref-kpi-head"><div><small>'+label+'</small><strong class="ref-kpi-value">'+value+'</strong></div><span class="ref-kpi-icon">'+icon(iconName)+'</span></div><div class="ref-kpi-foot"><span class="ref-kpi-chip">'+chip+'</span><small>'+sub+'</small></div></button>';
}
function dashboardRefPage(){
 const l=dashRange(),es=entries(filter.from,filter.to),moves=getMovements();
 const charges=es.filter(x=>x.kind==='charge'),salaries=es.filter(x=>x.kind==='salary'),deposits=es.filter(x=>x.kind==='deposit');
 const sales=sum(charges.map(x=>x.data),'salesCents'),cost=sum(charges.map(x=>x.data),'costCents');
 const salaryProfit=sum(salaries,'profitCents'),depositProfit=sum(deposits,'profitCents');
 const chargeProfit=sales-cost,expenses=sum(es.filter(x=>x.kind==='expense').map(x=>x.data),'amountCents');
 const net=l.profitCents;
 const dateLabel=filter.from&&filter.to?prettyDate(filter.from)+' — '+prettyDate(filter.to):'جميع السجلات';
 const positive=net>0,negative=net<0;
 const latest=moves.slice(0,10);
 const localSources={charge:'موقع الشحن',salary:'سحب الرواتب',deposit:'الإيداعات',expense:'المصاريف',capital:'رأس المال',payable_create:'ديون على الموقع',repayment:'تسديد دين',debt_waiver:'إسقاط دين'};
 return '<div class="ref-dashboard">'+
 '<header class="ref-dashboard-head"><div class="ref-dashboard-intro"><div class="ref-overline"><span class="ref-online-dot"></span> MAX CARD · FINANCIAL OVERVIEW</div><h1>نظرة عامة على الأعمال</h1><p>مرحباً، هنا ملخص أدائك المالي وجميع عمليات الجرد المسجلة خلال الفترة.</p></div><div class="ref-dashboard-actions"><button type="button" class="ref-action ref-action-main" data-action="ref-new">'+icon('plus')+'عملية جديدة</button><button type="button" class="ref-action ref-action-secondary" data-action="print">'+icon('download')+'تصدير التقرير</button></div></header>'+
 '<div class="ref-kpi-grid">'+
 dashboardRefKpi('إجمالي مبيعات الشحن',money(sales),'موقع الشحن','cart','purple','sales','إجمالي الفترة')+
 dashboardRefKpi('صافي الربح',signed(net),'بعد المصاريف والعمولات','chart',negative?'pink':'green','profit',positive?'ربح محقق':negative?'خسارة مسجلة':'قيد المتابعة')+
 dashboardRefKpi('أرباح سحب الرواتب',signed(salaryProfit),'المزود للعرض فقط','briefcase','amber','salary',salaries.length+' عمليات')+
 dashboardRefKpi('رأس المال بنهاية الفترة',money(l.closingCapitalCents),'يشمل تغيّرات رأس المال','wallet','cyan','capital','الرصيد المحاسبي')+
 '</div>'+
 '<div class="ref-analytics">'+
 '<section class="ref-card ref-line-card"><div class="ref-card-heading ref-line-title"><div><h2>تحليل المبيعات والأرباح</h2><small>مقارنة المبيعات مع صافي الربح حسب سجلاتك الفعلية</small></div><div class="ref-chart-tabs" role="group" aria-label="تغيير فترة المخطط"><button type="button" data-chart-period="week" class="'+(dashboardChartMode==='week'?'active':'')+'" aria-pressed="'+(dashboardChartMode==='week')+'">أسبوعي</button><button type="button" data-chart-period="month" class="'+(dashboardChartMode==='month'?'active':'')+'" aria-pressed="'+(dashboardChartMode==='month')+'">شهري</button></div></div><div class="ref-chart-legend"><span><i class="ref-legend-swatch" style="--legend:#b16af3"></i>مبيعات موقع الشحن ($)</span><span><i class="ref-legend-swatch" style="--legend:#36bfdb"></i>صافي الأرباح ($)</span></div><div class="ref-chart-canvas">'+dashboardTrendChart()+'</div></section>'+
 dashboardProfitDonut({charge:chargeProfit,salaries:salaryProfit,deposits:depositProfit})+'</div>'+
 '<section class="ref-card ref-filter"><div class="ref-filter-head"><div><h2>'+icon('calendar')+' الفترة المالية المحددة</h2><p>غيّر التاريخ أو اختَر فترة سريعة؛ جميع البطاقات والرسوم تتحدث حسب السجلات.</p></div><span class="ref-filter-date">'+escape(dateLabel)+'</span></div>'+dateRangeForm('dash',filter.from,filter.to,'تطبيق التاريخ')+rangeChips()+'</section>'+
 '<div class="ref-secondary-grid">'+
 dashboardRefKpi('المشتريات',money(cost),'مشتريات الشحن','receipt','pink','purchases','التكلفة المسجلة')+
 dashboardRefKpi('ربح الإيداعات',signed(depositProfit),'الربح فقط وليس كامل الإيداع','deposit','green','deposit',deposits.length+' عمليات')+
 dashboardRefKpi('المصاريف',money(expenses),'إجمالي المصاريف المسجلة','receipt','amber','expense','خصم من الأرباح')+
 dashboardRefKpi('عدد العمليات',String(es.length),'عمليات الجرد والإيداع والمصاريف','database','cyan','profit','في الفترة المحددة')+'</div>'+
 (getUi().smartInsights?'<div class="ref-smart-panel">'+dashboardIntelligence(l,{sales,cost,salaries:salaryProfit,deposits:depositProfit,expense:expenses,operations:es.length,receivables:0,payables:0})+'</div>':'')+
 '<section class="ref-card ref-recent"><div class="ref-card-heading ref-recent-head"><div><h2>آخر العمليات المالية</h2><small>سجل مباشر للحركات المسجلة في الفترة المحددة</small></div><button type="button" class="ref-action ref-action-secondary" data-page="audit">عرض السجل الكامل '+icon('eye')+'</button></div>'+table(['التاريخ','القسم','الحركة المالية','أثر الربح','أثر رأس المال'],latest.map(m=>[prettyDate(m.date),escape(localSources[m.source]||m.source),escape(m.label),'<span class="'+(m.profitCents<0?'negative':'positive')+'">'+signed(m.profitCents)+'</span>','<span class="'+(m.capitalCents<0?'negative':'positive')+'">'+signed(m.capitalCents)+'</span>']))+'</section>'+
 '<div class="ref-footer-links">'+sectionActions([['charge','جرد موقع الشحن','cart','#8d73ee'],['salary','سحب الرواتب','briefcase','#40c9a5'],['deposits','إضافة إيداع','deposit','#3cadca'],['receivable','ديون للموقع','debt','#e78ebc'],['capital','إدارة رأس المال','wallet','#e5b66d'],['reports','التقارير','chart','#ab72f0']])+'</div>'+
 '<div class="ref-data-assurance">'+icon('lock')+'كل الأرقام من السجلات المحفوظة على هذا المتصفح فقط، بدون أرقام أو بيانات وهمية. تذكّر تنزيل نسخة احتياطية JSON.</div></div>';
}
function pageDashboard(){return dashboardRefPage()}
function movementDetail(title,items,profit=false){const gain=sum(items.filter(x=>x.capitalCents>0),'capitalCents'),loss=sum(items.filter(x=>x.capitalCents<0),'capitalCents'),pc=sum(items,'profitCents');return '<div class="breakdown"><div><span>زيادات رأس المال</span><strong class="positive">'+signed(gain)+'</strong></div><div><span>نواقص رأس المال</span><strong class="negative">'+signed(loss)+'</strong></div><div><span>صافي الربح</span><strong class="'+(pc<0?'negative':'positive')+'">'+signed(pc)+'</strong></div></div>'+table(['التاريخ','المصدر','التفاصيل','رأس المال','الربح'],items.map(x=>[prettyDate(x.date),escape(x.source),escape(x.label),signed(x.capitalCents),signed(x.profitCents)]))}
function showMetric(type){const typeSource={sales:['charge'],purchases:['charge'],salary:['salary'],deposit:['deposit'],expense:['expense'],debt:['payable_create','repayment','debt_waiver'],capital:null,profit:null};let arr=getMovements().filter(x=>!typeSource[type]||typeSource[type].includes(x.source));let title={sales:'تفاصيل المبيعات',purchases:'تفاصيل المشتريات',salary:'تفاصيل سحب الرواتب',deposit:'تفاصيل الإيداعات',expense:'تفاصيل المصاريف',debt:'تفاصيل حركات الديون',capital:'سجل رأس المال',profit:'تفاصيل الأرباح'}[type]||'تفاصيل العمليات';
 if(type==='sales')arr=arr.filter(x=>x.source==='charge');if(type==='purchases')arr=arr.filter(x=>x.source==='charge');
 let extra='';if(type==='sales'||type==='purchases'){const a=entries(filter.from,filter.to,'charge');const amount=sum(a.map(x=>x.data),type==='sales'?'salesCents':'costCents');extra='<div class="notice">الإجمالي '+money(amount)+' · كل صف بالجرد يحتوي على المشتريات والمبيعات وصافي الربح معاً.</div>'}
 if(type==='deposit')extra='<div class="mini-chips">'+[...new Set(entries(filter.from,filter.to,'deposit').map(r=>r.data.methodLabel))].map(s=>'<button class="btn" type="button" data-deposit-method="'+escape(s)+'">'+escape(s)+'</button>').join('')+'</div>';
 modal(title,extra+movementDetail(title,arr),[{label:'إغلاق',run:closeModal}])}
function entrySummary(r){switch(r.kind){case 'charge':return 'مشتريات '+money(r.data.costCents)+' / مبيعات '+money(r.data.salesCents);case 'salary':return 'سحب '+money(r.data.totalCents)+(r.data.providerPct!==undefined?' · مزود '+r.data.providerPct+'% · ربحية '+r.data.profitPct+'%':' · مزود '+money(r.data.providerCents)+' (صيغة قديمة)')+' · شام '+money(r.data.shamCents);case 'deposit':return Number(r.data.original).toLocaleString()+' '+escape(r.data.currency)+' / المعادل '+money(r.data.equivalentCents);case 'expense':return escape(r.data.category)+' / '+escape(r.data.note);case 'capital':return escape(r.data.note);default:return ''}}
function entryTable(kind){const rows=entries('', '',kind);return table(['التاريخ','التفاصيل','أثر الربح','أثر رأس المال','الإجراءات'],rows.map(r=>[escape(prettyDate(r.date)),entrySummary(r),'<span class="'+(r.profitCents>=0?'positive':'negative')+'">'+signed(r.profitCents)+'</span>','<span class="'+(r.capitalCents>=0?'positive':'negative')+'">'+signed(r.capitalCents)+'</span>','<div class="actions"><button class="btn" type="button" data-view-entry="'+r.id+'">'+icon('eye')+' تفصيل</button>'+(!E.isArchived(st,r.date)?'<button class="btn" type="button" data-edit-entry="'+r.id+'">'+icon('edit')+' تعديل</button><button class="btn red" type="button" data-void-entry="'+r.id+'">إلغاء</button>':badge('مؤرشف',true))+'</div>']))}
function chargeForm(entry=null){const d=entry?.data||{};return '<form data-form="charge" class="formgrid" data-id="'+(entry?.id||'')+'">'+formField('chargeDate','تاريخ الجرد',entry?.date||E.localToday(),'date','required')+formField('chargeCost','إجمالي المشتريات ($)',d.costCents!==undefined?d.costCents/100:'','number','required step="0.01" min="0"')+formField('chargeSales','إجمالي المبيعات ($)',d.salesCents!==undefined?d.salesCents/100:'','number','required step="0.01" min="0"')+'<div class="field wide"><label for="chargeNote">الملاحظة</label><input id="chargeNote" maxlength="200" placeholder="مبيعات الألعاب أو الخدمات" value="'+escape(d.note||'')+'"></div><div class="wide result"><span>صافي الربح = المبيعات − المشتريات</span><strong id="chargeNet">—</strong></div><div class="wide actions"><button class="btn primary" type="submit">'+icon('check')+(entry?'حفظ التعديل':'إضافة الجرد')+'</button></div></form>'}
function pageCharge(){return hero('CHARGE CENTER','جرد موقع الشحن','حدد التاريخ حتى لو كان أمس، وأدخل إجمالي المشتريات والمبيعات، وصافي الربح يطلع تلقائياً.','cart')+panel('جرد مشتريات ومبيعات جديد',chargeForm())+panel('سجل جرد الشحن',entryTable('charge'),badge(entries('','','charge').length+' سجلات'))+'<div class="notice">الإغلاق المالي الآمن: سجلات الدورات المؤرشفة لا يمكن تعديلها أو حذفها من الواجهة، وأي تصحيح يجب أن يُسجل كحركة جديدة موثّقة.</div>'}
function salaryForm(entry=null){
 const d=entry?.data||{};
 const legacy=d.totalCents!==undefined && d.providerPct===undefined;
 const oldSalaryRule=!!entry && d.calculationVersion!==2;
 const providerPct=legacy?0:(d.providerPct??3);
 const profitPct=legacy?(d.totalCents?Number((d.ownerCents/d.totalCents*100).toFixed(4)):0):(d.profitPct??7);
 return '<form data-form="salary" data-id="'+(entry?.id||'')+'" class="formgrid salary-form">'+
 formField('salaryDate','تاريخ العملية',entry?.date||E.localToday(),'date','required')+
 formField('salaryTotal','مبلغ سحب الرواتب (USD)',d.totalCents!==undefined?d.totalCents/100:100,'number','required step="0.01" min="0.01"')+
 formField('salaryProviderPct','عمولة المزود (%)',providerPct,'number','required step="0.01" min="0" max="100"')+
 formField('salaryProfitPct','العمولة الربحية للموقع (%)',profitPct,'number','required step="0.01" min="0" max="100"')+
 formField('salarySham','عمولة شراء شام كاش دولار (USD)',d.shamCents!==undefined?d.shamCents/100:2,'number','required step="0.01" min="0"')+
 '<section class="wide salary-calculation" aria-label="الحساب التلقائي للرواتب">'+
 '<div class="salary-calc-header"><div><span class="section-overline">REAL-TIME SETTLEMENT</span><h3>كشف احتساب السحب</h3><p>الحساب يتحدّث أثناء كتابة المبلغ والنسب، من دون أي إدخال إضافي.</p></div><span class="salary-auto-pill">● حساب مباشر</span></div>'+
 '<div class="salary-kpi-grid">'+
 '<div class="salary-mini"><span>قيمة عمولة المزود</span><strong id="salaryProviderValue" class="salary-informational">—</strong><small>للمراجعة فقط · ليست خسارة عليك</small></div>'+
 '<div class="salary-mini"><span>قيمة العمولة الربحية</span><strong id="salarySiteValue" class="positive">—</strong><small>المبلغ × العمولة الربحية %</small></div>'+
 '<div class="salary-mini"><span>ربحك قبل شام كاش</span><strong id="salaryBeforeSham">—</strong><small>عمولتك الربحية فقط</small></div>'+
 '<div class="salary-mini"><span>تكلفة شام كاش بالدولار</span><strong id="salaryShamValue" class="negative">—</strong><small>مبلغ ثابت وليس نسبة</small></div></div>'+
 '<div class="salary-live-compare" role="group" aria-label="معاينة الربح والخسارة الفورية">'+
 '<div class="salary-live-card gain"><span class="salary-live-card-title">'+icon('chart')+' الربح المتوقع</span><strong id="salaryLiveGain">—</strong><small>يظهر فقط عندما يكون الصافي موجباً</small></div>'+
 '<div class="salary-live-card loss"><span class="salary-live-card-title">'+icon('receipt')+' الخسارة المتوقعة</span><strong id="salaryLiveLoss">—</strong><small>يظهر فقط عندما يكون الصافي سالباً</small></div></div>'+
 '<div class="salary-final" id="salaryFinal"><div><span>صافي النتيجة الفورية</span><small>معاينة فقط · لا تتغير الحسابات إلا بعد حفظ الجرد</small></div><strong id="salaryNet" aria-live="polite">—</strong><span class="salary-result-status" id="salaryNetStatus" role="status">بانتظار البيانات</span></div>'+
 '<div class="salary-intel"><div class="salary-intel-heading"><span class="salary-intel-icon">'+icon('spark')+'</span><div><strong>التحليل الذكي للعملية</strong><small>تنبيه فوري مبني على المبالغ والعمولات الحالية</small></div><span class="salary-intel-tag" id="salaryAnalysisBadge">معاينة</span></div>'+
 '<strong class="salary-intel-title" id="salaryAnalysisTitle">أدخل بيانات السحب</strong><p id="salaryAnalysisText">سنوضح لك الربح والخسارة ومصدر الفرق فور إدخال الحقول.</p>'+
 '<div class="salary-coverage-head"><span>تغطية تكلفة شام كاش من عمولتك الربحية</span><span id="salaryCoverageLabel">—</span></div>'+
 '<div class="salary-coverage-track" role="progressbar" aria-label="تغطية تكلفة شام كاش" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="salaryCoverageTrack"><div id="salaryCoverageFill"></div></div>'+
 '<div class="salary-intel-stats"><div><span>عمولة الموقع المطلوبة للتعادل</span><strong id="salaryBreakEvenPct">—</strong></div><div><span>هامش الربح الصافي من السحب</span><strong id="salaryEffectiveRate">—</strong></div><div><span>مقدار النقص للوصول للتعادل</span><strong id="salaryBreakEvenGap">—</strong></div></div>'+
 '<p class="salary-preview-note">كل الأرقام أعلاه تُحسب لحظياً ولا تُسجَّل قبل الضغط على «تسجيل جرد سحب الرواتب».</p></div>'+

 '<p class="salary-formula">الصافي = (المبلغ × عمولتك الربحية ÷ 100) − عمولة شراء شام كاش بالدولار. <strong>عمولة المزود للعرض فقط ولا تُخصم من ربحك.</strong></p></section>'+
 (oldSalaryRule?'<p class="wide notice warning">تنبيه: هذه عملية قديمة محفوظة بمعادلة سابقة. قيمة ربحها التاريخية لا تتغير تلقائياً. عند حفظ تعديل موثّق، يُحسب الربح بالقاعدة الصحيحة الجديدة، ولا يمكن تعديل العمليات المؤرشفة.</p>':'')+
 '<div class="wide actions salary-submit"><button type="submit" class="btn primary">'+icon('check')+(entry?'حفظ تعديل الجرد':'تسجيل جرد سحب الرواتب')+'</button><button type="button" class="btn" data-page="dashboard">'+icon('dashboard')+' لوحة التحكم</button></div></form>';
}
function pageSalary(){
 const rows=entries('','','salary'),total=sum(rows.map(r=>r.data),'totalCents');
 const net=sum(rows,'profitCents'),sham=sum(rows.map(r=>r.data),'shamCents');
 const provider=sum(rows.map(r=>r.data),'providerFeeCents');
 return hero('SALARY WITHDRAWAL WORKSPACE','نظام سحب الرواتب','التاريخ، مبلغ السحب، عمولة المزود %، عمولة الموقع الربحية %، وتكلفة شراء شام كاش بالدولار؛ الصافي محسوب مباشرة ومرتبط برأس المال.','briefcase')+
 '<div class="salary-overview">'+metric('مجموع السحوبات',money(total),'جميع الأيام المسجلة','wallet','#a98cf7')+
 metric('عمولات المزود',money(provider),'معلومة فقط · ليست خسارة','receipt','#a7bfed')+
 metric('شراء شام كاش دولار',money(sham),'عمولة بالدولار الثابت','deposit','#eebc84')+
 metric('صافي ربح الرواتب',signed(net),'يضاف إلى الأرباح ورأس المال','chart','#71e6bc','salary')+'</div>'+
 '<div class="salary-workspace-grid"><div>'+panel('نافذة إدخال جرد الرواتب',salaryForm())+'</div><aside class="salary-guidance">'+
 '<div class="guide-window"><span class="section-overline">WINDOWS FINANCE ASSIST</span><h3>طريقة احتساب الربح</h3><p>أدخل مبلغ السحب، وعمولة المزود كنسبة للعرض والمراجعة فقط. عمولة المزود ليست تكلفة عليك ولا تُخصم من أرباحك.</p><p>أدخل نسبة ربح موقعك وتكلفة شراء شام كاش دولار الثابتة؛ وحدها تكلفة شام كاش تُخصم من ربحك.</p><div class="guide-example"><span>مثال توضيحي</span><strong>100$ × 7% − 2$ = <b>5$</b></strong></div><p>يمكن أن تكون النتيجة سالبة، وعندها تُسجل خسارة بشكل صحيح.</p></div></aside></div>'+
 panel('سجل عمليات سحب الرواتب',salaryHistoryTable(rows),badge(rows.length+' سجلات'));
}
function salaryHistoryTable(rows){
 return table(['التاريخ','مبلغ السحب','عمولة المزود','عمولة الربحية','شراء شام كاش','صافي الربح','إجراءات'],rows.map(r=>[
 escape(prettyDate(r.date)),money(r.data.totalCents),
 r.data.providerPct===undefined?'سجل قديم':escape(r.data.providerPct+'%')+' · '+money(r.data.providerFeeCents),
 r.data.profitPct===undefined?'سجل قديم':escape(r.data.profitPct+'%')+' · '+money(r.data.siteFeeCents),
 money(r.data.shamCents),'<strong class="'+(r.profitCents>=0?'positive':'negative')+'">'+signed(r.profitCents)+'</strong>'+(r.data.calculationVersion!==2?'<br><small>حساب قديم محفوظ</small>':''),
 '<div class="actions"><button class="btn" type="button" data-view-entry="'+r.id+'">'+icon('eye')+' كشف</button>'+(!E.isArchived(st,r.date)?'<button class="btn" type="button" data-edit-entry="'+r.id+'">'+icon('edit')+' تعديل</button><button class="btn red" data-void-entry="'+r.id+'" type="button">إلغاء</button>':badge('مؤرشف',true))+'</div>'
 ]))
}
const methodOptions=[['syriatel','سيريتل كاش'],['sham_syp','شام كاش ليرة'],['sham_usd','شام كاش دولار'],['usdt','USDT'],['other','طريقة أخرى بعملة مختلفة']];
function depositForm(r=null){const d=r?.data||{},type=d.method||'usdt';const options=st.settings.currencies.map(c=>[c.code,c.name+' ('+c.code+')']);return '<form data-form="deposit" data-id="'+(r?.id||'')+'" class="formgrid" id="depositForm">'+formField('depositDate','تاريخ الإيداع',r?.date||E.localToday(),'date','required')+formSelect('depositMethod','طريقة الإيداع',methodOptions,type)+formField('depositAmount','المبلغ المستلم',d.original??'50','number','required step="any" min="0.000001"')+'<div class="field" id="otherCurrency">'+formSelect('depositCurrency','العملة المستلمة',options,d.currency||'JOD')+'</div><div class="field" id="otherMode">'+formSelect('depositMode','حساب عملة أخرى',[['percent','نظام النسبة المئوية'],['exchange','فرق سعر الصرف']],d.mode||'percent')+'</div><div class="field" id="fxSite">'+formField('depositSiteRate','سعر صرف الموقع (عملة لكل 1$)',d.siteRate??'','number','step="any" min="0.000001"')+'</div><div class="field" id="fxBuy">'+formField('depositBuyRate','سعر شراء الدولار (عملة لكل 1$)',d.buyRate??'','number','step="any" min="0.000001"')+'</div><div class="field" id="pctConv">'+formField('depositConvRate','سعر تحويل العملة (عملة لكل 1$)',d.conversionRate??'','number','step="any" min="0.000001"')+'</div><div class="field" id="pctSite">'+formField('depositSiteFee','عمولة الموقع %',d.siteFee??st.settings.defaultSiteFee,'number','step="any" min="0" max="100"')+'</div><div class="field" id="pctProvider">'+formField('depositProviderFee','عمولة المزود / شراء USDT %',d.providerFee??1,'number','step="any" min="0" max="100"')+'</div><div class="field" id="usdtBuy">'+formField('depositUsdtBuy','سعر شراء USDT مقابل 1$ بالدولار',d.usdtBuyRate??1,'number','step="any" min="0.000001"')+'</div><div class="wide result"><div><span>معادل الإيداع بالدولار</span><strong id="depositEq">—</strong></div><div><span>صافي الربح</span><strong id="depositProfit">—</strong></div><small id="depositHint">باقي الحقول تتغير تلقائياً حسب طريقة الإيداع.</small></div><div class="wide actions"><button class="btn primary" type="submit">'+icon('check')+(r?'حفظ تعديل الإيداع':'إضافة الإيداع')+'</button></div></form>'}
function depositData(){return {method:get('depositMethod'),original:get('depositAmount'),currency:get('depositCurrency'),mode:get('depositMode'),siteRate:get('depositSiteRate'),buyRate:get('depositBuyRate'),conversionRate:get('depositConvRate'),siteFee:get('depositSiteFee'),providerFee:get('depositProviderFee'),usdtBuyRate:get('depositUsdtBuy')}}
function updateDepositFields(){if(!$('#depositMethod'))return;const type=get('depositMethod'),other=type==='other',fx=type==='syriatel'||type==='sham_syp'||(other&&get('depositMode')==='exchange');$('#otherCurrency').hidden=!other;$('#otherMode').hidden=!other;$('#fxSite').hidden=!fx;$('#fxBuy').hidden=!fx;$('#pctConv').hidden=!other||fx;$('#pctSite').hidden=fx;$('#pctProvider').hidden=fx;$('#usdtBuy').hidden=type!=='sham_usd';$('#depositAmount').previousElementSibling.textContent=type==='syriatel'||type==='sham_syp'?'المبلغ المستلم بالليرة السورية (SYP)':type==='sham_usd'?'المبلغ المستلم بالدولار (USD)':type==='usdt'?'المبلغ المستلم (USDT)':'المبلغ المستلم بالعملة الأخرى';
try{const result=E.calculateDeposit(depositData());$('#depositEq').textContent=money(result.data.equivalentCents);$('#depositProfit').textContent=signed(result.profitCents);$('#depositProfit').className=result.profitCents<0?'negative':'positive';$('#depositHint').textContent=fx?'الربح = المبلغ ÷ سعر شراء الدولار − المبلغ ÷ سعر صرف الموقع':'الربح = فرق العمولتين، مع خصم فرق شراء USDT في شام كاش دولار';}catch{if($('#depositEq'))$('#depositEq').textContent='—';if($('#depositProfit'))$('#depositProfit').textContent='—'} }
function depositTotals(from='',to=''){const rows=entries(from,to,'deposit');return {rows,total:sum(rows.map(x=>x.data),'equivalentCents'),profit:sum(rows,'profitCents')}}
function pageDeposits(){let content='';const tabs='<div class="mini-chips" style="margin-bottom:14px">'+[['add','إضافة إيداع'],['review','مراجعة الإيداعات'],['audit','جرد الإيداعات']].map(t=>'<button class="btn '+(subDeposit===t[0]?'active':'')+'" type="button" data-deposit-tab="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
if(subDeposit==='add')content=panel(editingId?'تعديل إيداع':'إضافة إيداع جديد',depositForm(editingId?st.entries.find(x=>x.id===editingId):null))+(editingId?'<button class="btn" type="button" data-action="cancel-edit">إلغاء التعديل</button>':'');
else if(subDeposit==='review')content=panel('سجل الإيداعات ومراجعتها','<div class="notice">جميع التعديلات محفوظة في سجل المراجعة. الإيداع المؤرشف مقفل وغير قابل للتعديل المباشر.</div>'+entryTable('deposit'));
else {const values=depositTotals(filter.from,filter.to);const groups={};for(const r of values.rows){const k=r.data.methodLabel;(groups[k]??={count:0,amount:0,profit:0});groups[k].count++;groups[k].amount+=r.data.equivalentCents;groups[k].profit+=r.profitCents}content=panel('تحديد فترة جرد الإيداعات',dateRangeForm('depositAudit',filter.from,filter.to,'عرض جرد الإيداعات')+rangeChips())+'<div class="breakdown"><div><span>عدد الإيداعات</span><strong>'+values.rows.length+'</strong></div><div><span>معادل المبلغ المستلم</span><strong>'+money(values.total)+'</strong></div><div><span>صافي الأرباح</span><strong>'+signed(values.profit)+'</strong></div></div>'+panel('الإيداعات حسب الطريقة',table(['طريقة الدفع','العدد','معادل USD','الربح'],Object.entries(groups).map(([key,value])=>[escape(key),value.count,money(value.amount),signed(value.profit)])))+'<div class="notice">تقدر ترجع لأي دورة قديمة بتحديد تاريخها. عند إغلاق الدورة لا تُحذف السجلات.</div>'}
return hero('DEPOSITS & EXCHANGE','الإيداعات','سيريتل، شام كاش ليرة، شام كاش دولار، USDT وعملات إضافية قابلة للتخصيص من الإعدادات.','deposit')+tabs+content}
function expenseForm(r){const d=r?.data||{};return '<form class="formgrid" data-form="expense" data-id="'+(r?.id||'')+'">'+formField('expenseDate','التاريخ',r?.date||E.localToday(),'date','required')+formField('expenseAmount','المبلغ بالدولار ($)',d.amountCents!==undefined?d.amountCents/100:'','number','required min="0.01" step="0.01"')+formSelect('expenseCategory','التصنيف',[['استضافة','استضافة'],['عمل','عمل'],['تسويق','تسويق'],['خدمات','خدمات'],['عام','عام']],d.category||'عام')+'<div class="field wide"><label for="expenseNote">سبب المصروف والملاحظات</label><textarea id="expenseNote" rows="2" maxlength="400">'+escape(d.note||'')+'</textarea></div><div class="wide notice warning">المصروف يُنقص رأس المال وصافي الربح مرة واحدة عند حفظ العملية.</div><div class="wide"><button type="submit" class="btn primary">'+icon('check')+' حفظ المصروف</button></div></form>'}
function pageExpenses(){return hero('EXPENSE TRACKER','المصاريف','تسجيل كل مصروف بالتاريخ والسبب، مع تأثيره على رأس المال والربح ومراجعة سجله.','receipt')+panel('إضافة مصروف',expenseForm())+panel('سجل المصاريف',entryTable('expense'))}
function debtForm(kind){const receivable=kind==='receivable';return '<form data-form="debt" class="formgrid" data-kind="'+kind+'">'+formField('debtDate','تاريخ تسجيل الدين',E.localToday(),'date','required')+(receivable?formField('debtName','اسم الشخص أو الجهة','','text','required maxlength="150"'):'')+formField('debtAmount','مبلغ الدين بالدولار ($)','','number','required min="0.01" step="0.01"')+'<div class="field wide"><label for="debtNote">'+(receivable?'سبب الدين / ملاحظة':'السبب / ملاحظة')+'</label><textarea id="debtNote" rows="2" maxlength="400" '+(receivable?'':'required')+'></textarea></div><div class="wide notice">'+(receivable?'إضافة دين للموقع لا تغيّر رأس المال، والقبض الفعلي فقط يزيده.':'حسب طلبك، المبلغ يُخصم من رأس المال عند تسجيل الدين على الموقع، ولا يُخصم ثانية عند التسديد.')+'</div><div class="wide"><button type="submit" class="btn primary">'+icon('plus')+' إضافة الدين</button></div></form>'}
function pageDebts(kind){const recv=kind==='receivable',list=st.debts.filter(x=>x.kind===kind),open=list.filter(x=>E.remainingDebt(x)>0),rem=sum(list.map(x=>({left:E.remainingDebt(x)})),'left');const shown=(debtHistory?list:open).filter(d=>(!debtFilter.from||d.date>=debtFilter.from)&&(!debtFilter.to||d.date<=debtFilter.to));return hero('DEBT MANAGER',recv?'ديون للموقع':'ديون على الموقع','دفعات جزئية، تأكيد على شكل نافذة Windows، متابعة الباقي، والعودة للسجلات المغلقة بالتاريخ.','debt')+
'<div class="mini-chips" style="margin-bottom:14px"><button type="button" class="btn '+(recv?'active':'')+'" data-page="receivable">ديون للموقع</button><button type="button" class="btn '+(!recv?'active':'')+'" data-page="payable">ديون على الموقع</button></div><div class="grid metrics">'+metric('إجمالي المتبقي',money(rem),'جميع الديون المفتوحة','wallet','#b68cf1')+metric('المسدّد',money(sum(list,'repaidCents')),'تسديدات فعلية','check','#70dfaa')+metric('عدد الديون المفتوحة',String(open.length),'سجلات غير منتهية','database','#e3bf88')+'</div>'+panel('إضافة دين جديد',debtForm(kind))+panel('سجل الديون',dateRangeForm('debtRange',debtFilter.from,debtFilter.to,'بحث في الديون')+'<div class="field-row" style="margin:12px 0"><label class="checkbox-inline"><input type="checkbox" id="debtHistoryToggle" '+(debtHistory?'checked':'')+'> إظهار السجلات المغلقة والمؤرشفة</label></div>'+table(['تاريخ التسجيل','الشخص / السبب','المبلغ','المدفوع','الباقي','الحالة','التحكم'],shown.sort((a,b)=>b.date.localeCompare(a.date)).map(d=>[prettyDate(d.date),escape(d.name),money(d.amountCents),money(d.repaidCents),money(E.remainingDebt(d)),badge(E.remainingDebt(d)?'مفتوح':'مغلق',!E.remainingDebt(d)),'<div class="actions"><button class="btn" data-view-debt="'+d.id+'" type="button">تفاصيل</button>'+(E.remainingDebt(d)?'<button class="btn primary" data-repay="'+d.id+'" type="button">تسديد</button>':'')+'</div>']))) }
function capitalizeForm(r){const d=r?.data||{};return '<form data-form="capital" data-id="'+(r?.id||'')+'" class="formgrid">'+formField('capitalDate','تاريخ الحركة',r?.date||E.localToday(),'date','required')+formField('capitalAmount','التغيير بالدولار (+ إضافة / − سحب)',d.adjustmentCents!==undefined?d.adjustmentCents/100:'','number','required step="0.01"')+'<div class="field wide"><label for="capitalNote">سبب التعديل</label><textarea id="capitalNote" rows="2" maxlength="300" required>'+escape(d.note||'')+'</textarea></div><div class="wide notice">تعديلات رأس المال لا تُعتبر ربحاً تشغيلياً. تظهر في كشف رأس المال فقط.</div><div class="wide"><button class="btn primary" type="submit">'+icon('check')+' تسجيل الحركة</button></div></form>'}
function pageCapital(){const l=E.ledger(st),moves=st.movements.filter(m=>!m.voided).sort((a,b)=>b.date.localeCompare(a.date));return hero('CAPITAL TIMELINE','إدارة رأس المال','تسلسل زمني يوضح كل زيادة ونقص ومصدر الحركة، دون خلط رأس المال مع صافي الأرباح.','wallet')+'<div class="grid metrics">'+metric('رأس المال الابتدائي',money(st.startingCapitalCents),'من أول يوم','wallet','#bc8aff')+metric('مجموع التغيرات',signed(l.capitalChangeCents),'كافة الحركات','chart','#7ddcb1')+metric('رأس المال الحالي',money(E.capitalAsOf(st)),'حتى تاريخ اليوم','spark','#f9d58a')+'</div>'+panel('إضافة أو سحب رأس مال',capitalizeForm())+panel('تايم لاين رأس المال',table(['التاريخ','المصدر','التفاصيل','التغيير'],moves.map(m=>[prettyDate(m.date),escape(m.source),escape(m.label),'<span class="'+(m.capitalCents>=0?'positive':'negative')+'">'+signed(m.capitalCents)+'</span>']))) }
function auditRecords(){const a=[];
for(const e of st.entries.filter(r=>!r.voided))a.push({id:e.id,date:e.date,section:e.kind,action:'تسجيل',label:entrySummary(e),profit:e.profitCents,capital:e.capitalCents});
for(const d of st.debts){a.push({id:d.id,date:d.date,section:'debt',action:'إنشاء دين',label:d.name,profit:null,capital:d.kind==='payable'?-d.amountCents:0});for(const p of d.payments)a.push({id:p.id,date:p.date,section:'debt',action:'تسديد',label:d.name,profit:null,capital:d.kind==='receivable'?p.amountCents:0});for(const w of d.waivers)a.push({id:w.id,date:w.date,section:'debt',action:'إسقاط غير نقدي',label:d.name,profit:null,capital:0})}
for(const t of st.audit.filter(x=>x.action==='revise'||x.action==='void'))a.push({id:t.id,date:t.date,section:'history',action:t.action==='revise'?'تعديل موثّق':'إلغاء موثّق',label:t.message,profit:null,capital:null});return a.sort((a,b)=>b.date.localeCompare(a.date))}
function pageAudit(){const range=filter,allowed=auditRecords().filter(x=>(!range.from||x.date>=range.from)&&(!range.to||x.date<=range.to)&&(auditKind==='all'||auditKind===x.section)&&(!auditQuery||[x.label,x.action,x.section,x.date].some(v=>String(v).toLowerCase().includes(auditQuery.toLowerCase()))));const l=E.ledger(st,range.from,range.to);return hero('COMPLETE HISTORICAL AUDIT','الجرد الشامل','كل الجرودات والإيداعات والديون والتسديدات مع تواريخها، حتى لو تجاوز عمر الأرشيف سنوات.','database')+
 panel('حدد نطاق الجرد',dateRangeForm('audit',filter.from,filter.to,'تطبيق الجرد')+'<div class="field-row" style="margin-top:11px">'+formSelect('auditKind','نوع العملية',[['all','كل الأقسام'],['charge','موقع الشحن'],['salary','سحب الرواتب'],['deposit','الإيداعات'],['expense','المصاريف'],['debt','الديون'],['capital','رأس المال'],['history','التعديلات']],auditKind)+formField('auditQuery','بحث في السجلات',auditQuery,'search','placeholder="التاريخ أو الوصف"')+'</div>'+rangeChips())+'<div class="grid metrics">'+metric('عدد العمليات',String(allowed.length),'سجلات مطابقة للفلتر','database','#bd8eff')+metric('صافي الأرباح',signed(l.profitCents),'الفترة المحددة','chart','#84e4b1')+metric('تغير رأس المال',signed(l.capitalChangeCents),'الفترة المحددة','wallet','#e9c27e')+metric('رأس مال نهاية الفترة',money(l.closingCapitalCents),'مع ما قبل الفترة','wallet','#cda0ff')+'</div>'+panel('كل سجلات الجرد',table(['التاريخ','القسم','العملية','التفصيل','أثر الربح','أثر رأس المال'],allowed.map(x=>[prettyDate(x.date),escape(x.section),escape(x.action),escape(x.label),x.profit===null?'—':signed(x.profit),x.capital===null?'—':signed(x.capital)]))+'<div class="actions" style="margin-top:12px"><button type="button" class="btn" data-action="csv">'+icon('download')+' تنزيل CSV</button><button type="button" class="btn" data-action="print">'+icon('print')+' طباعة / حفظ PDF</button></div>')+panel('سجل المراجعة والتعديلات والإغلاقات',table(['وقت الحدث','تاريخ العملية','الإجراء','القسم','الوصف'],st.audit.filter(x=>(!filter.from||x.date>=filter.from)&&(!filter.to||x.date<=filter.to)).slice().reverse().map(x=>[escape(x.createdAt.replace('T',' ').slice(0,19)),prettyDate(x.date),escape(x.action),escape(x.entity),escape(x.message)]))) }
function pageReports(){const months=E.monthSummary(st,String(reportYear)),top=Math.max(100,...months.map(x=>Math.abs(x.profitCents))),best=months.reduce((a,b)=>b.profitCents>a.profitCents?b:a,months[0]);const all=months.reduce((a,b)=>a+b.profitCents,0);return hero('FINANCIAL ANALYTICS','التقارير والتحليلات','مقارنة الأرباح شهرياً وتحليل مصادر الربح وتصدير كشف PDF باستخدام طباعة المتصفح.','chart')+panel('السنة المالية','<div class="field-row"><button class="btn" data-year="-1" type="button">السنة السابقة</button><strong style="font-size:19px">'+reportYear+'</strong><button class="btn" data-year="1" type="button">السنة التالية</button><button class="btn primary" type="button" data-action="print">'+icon('print')+' تقرير PDF</button></div>')+'<div class="grid metrics">'+metric('مجموع ربح السنة',signed(all),'من يناير حتى ديسمبر','chart','#84e6b1')+metric('أفضل شهر',best.month,'ربح '+signed(best.profitCents),'spark','#f0cc8a')+metric('عدد العمليات',String(sum(months,'count')),'من سجلات السنة','database','#bb8fe8')+'</div>'+panel('مقارنة الأشهر','<div class="bars">'+months.map(m=>'<div class="bar-slot"><strong>'+ (m.profitCents/100).toFixed(0)+'</strong><div class="bar '+(m.profitCents<0?'minus':'')+'" style="--h:'+Math.max(3,Math.abs(m.profitCents)/top*142)+'px"></div><small>'+m.month.slice(5)+'</small></div>').join('')+'</div>')+panel('التفصيل الشهري',table(['الشهر','المبيعات','المشتريات','صافي الربح','التغير برأس المال','العمليات'],months.map(m=>[m.month,money(m.salesCents),money(m.costCents),signed(m.profitCents),signed(m.capitalChangeCents),String(m.count)]))) }
function pageSettings(){const c=st.currentCycle;const currencies=st.settings.currencies;const cycleLedger=E.ledger(st,c.start,c.end);const reminderHour=String(Number(st.settings.reminderHour??1)).padStart(2,'0');return hero('CONTROL CENTER','الإعدادات العامة','مركز تحكم كامل للنظام: الدورات، العرض، العملات، النسخ الاحتياطية، والأرشفة، بواجهة مرتبة وواضحة.','settings')+panel('مركز التحكم الشامل','<div class="grid metrics">'+metric('الدورة الحالية',prettyDate(c.start)+' ← '+prettyDate(c.end),'الفترة التي تعمل عليها الآن','calendar','#c3a0ff')+metric('أرشيف الدورات',String(st.cycles.length),'عدد الدورات المغلقة والمؤرشفة','history','#9bd0ff')+metric('العملات الإضافية',String(currencies.length),'خيارات قسم الإيداعات الأخرى','deposit','#7ce0a3')+metric('رأس مال الدورة',money(cycleLedger.closingCapitalCents),'حسب سجلات الفترة الحالية','wallet','#f2c987')+'</div><div class="settings-quickgrid">'+controlLink('dashboard','لوحة التحكم','مراجعة الربح ورأس المال لحظياً','dashboard','#7eb8ff')+controlLink('salary','سحب الرواتب','حساب ذكي مباشر للربح والخسارة','briefcase','#75e3bd')+controlLink('deposits','الإيداعات','إضافة ومراجعة كل طرق الدفع','deposit','#84e888')+controlLink('audit','الجرد','فتح أي فترة تاريخية ومراجعة التفاصيل','database','#bd92ff')+controlLink('reports','التحليلات','مقارنات شهرية وتقرير PDF','chart','#88d7ff')+controlLink('help','التعليمات','مرجع سريع لقواعد النظام','help','#f0bb81')+'</div><div class="smart-status">'+['<span class="tag">حفظ محلي تلقائي</span>','<span class="tag">ساعة التذكير المخزنة '+reminderHour+':00</span>','<span class="tag '+(st.settings.motion?'':'locked')+'">'+(st.settings.motion?'حركة سلسة مفعلة':'حركة مخففة')+'</span>','<span class="tag">'+(st.settings.compact?'وضع مضغوط للتابلت':'عرض مريح كامل')+'</span>','<span class="tag">Micro-interactions · '+(getUi().motionLevel==='off'?'موقوفة':getUi().motionLevel==='ultra'?'Ultra Smooth':'محسّنة')+'</span>'].join('')+'</div>')+panel('الهوية البصرية والتخصيص المتقدم',settingsAppearanceForm()+buttonStylePreview()+'<div class="notice">معاينة الألوان والخلفية فورية. اضغط حفظ إعدادات المظهر لتثبيتها. لا تتغير أي عمليات مالية.</div>')+'<div class="columns"><div class="stack">'+panel('التحكم المالي بالدورة','<form data-form="cycle" class="formgrid">'+formField('cycleFrom','من تاريخ',c.start,'date','required')+formField('cycleTo','إلى تاريخ',c.end,'date','required')+'<div class="field"><label>رأس المال عند بداية الدورة</label><input readonly value="'+money(E.capitalAsOf(st,E.plusDays(c.start,-1)))+'"></div><div class="wide actions"><button type="submit" class="btn primary">'+icon('check')+'حفظ فترة الجرد</button><button type="button" class="btn red" data-action="close-cycle">'+icon('lock')+'إغلاق الدورة</button></div></form><div class="notice warning">الدورة تُغلق تلقائياً عند تجاوز تاريخها عند فتح الموقع. الإغلاق المبكر يحتاج تأكيداً ويؤرشف السجلات مع تفعيل قاعدة الإغلاق المالي الآمن.</div>')+panel('الإعدادات المالية الافتراضية','<form data-form="financeprefs" class="formgrid">'+formField('defaultSiteFee','عمولة الموقع الافتراضية للإيداعات (%)',st.settings.defaultSiteFee,'number','required min="0" max="100" step="0.01"')+formSelect('reminderHour','ساعة التذكير الإرشادي',Array.from({length:24},(_,h)=>[String(h),String(h).padStart(2,'0')+':00']),String(st.settings.reminderHour??1))+'<div class="field" style="justify-content:end"><button class="btn primary" type="submit">'+icon('check')+'حفظ الإعدادات المالية</button></div></form><div class="notice warning">العمولة الافتراضية تؤثر فقط على إدخالات الإيداع الجديدة ولا تعيد احتساب السجلات السابقة. ساعة التذكير محفوظة كإعداد فقط؛ لا يرسل التطبيق تنبيهاً أثناء إغلاق المتصفح.</div>')+panel('إعداد العملات وقسم الإيداعات الأخرى','<form data-form="currency" class="formgrid">'+formField('currencyName','اسم العملة (مثل دينار أردني)','','text','required maxlength="60"')+formField('currencyCode','رمز العملة (مثل JOD)','','text','required maxlength="8"')+'<div class="field" style="justify-content:end"><button class="btn primary" type="submit">'+icon('plus')+'إضافة عملة</button></div></form><div class="mini-chips" style="margin-top:12px">'+currencies.map(c=>'<button type="button" class="btn" data-remove-currency="'+c.code+'">'+escape(c.name)+' ('+c.code+') ×</button>').join('')+'</div><div class="notice">هذه القائمة تتحكم بالخيارات التي تظهر داخل قسم الإيداعات، وتفيدك عند استقبال مبالغ بعملات غير الدولار والليرة.</div>')+panel('رأس المال الابتدائي وضبط البداية','<form class="field-row" data-form="opening">'+formField('openingCapital','رأس المال المبدئي ($)',st.startingCapitalCents/100,'number','step="0.01" min="0"')+'<button class="btn" type="submit">'+icon('wallet')+'حفظ رأس المال الابتدائي</button></form><div class="notice success">إذا كان عندك حركات مالية فعلية، استخدم قسم إدارة رأس المال للتعديل حتى يبقى كل تغيير موثّق داخل لوحة التحكم.</div>')+panel('الدورات المؤرشفة',st.cycles.length?st.cycles.slice().reverse().map(c=>'<div class="archive-row"><div><strong>'+prettyDate(c.start)+' ← '+prettyDate(c.end)+'</strong><small>افتتاح '+money(c.openingCapitalCents)+' · إغلاق '+money(c.closingCapitalCents)+' · ربح '+signed(c.profitCents)+' · عدد السجلات '+c.recordCount+'</small></div><button type="button" class="btn" data-archive="'+c.id+'">'+icon('eye')+'عرض الجرد</button></div>').join(''):'<div class="empty">لم تُغلق أي دورة بعد</div>')+'</div><div class="stack">'+panel('واجهة النظام وتجربة الاستخدام','<div class="config-stack"><div class="config-row"><div><strong>قوة الزجاج</strong><p>التحكم بدرجة شفافية وتمويه الواجهة</p></div><input type="range" id="glassSlider" min="0" max="28" value="'+st.settings.glass+'"></div><div class="config-row"><div><strong>الوضع المضغوط</strong><p>تقليل المسافات لعرض أفضل على التابلت</p></div><input id="compactToggle" type="checkbox" '+(st.settings.compact?'checked':'')+'></div><div class="config-row"><div><strong>الحركة والانتقالات</strong><p>تشغيل/تقليل السلاسة حسب الأداء</p></div><input type="checkbox" id="motionToggle" '+(st.settings.motion?'checked':'')+'></div></div><div class="notice success">الأزرار والبطاقات صارت ملونة وثلاثية الأبعاد حسب كل قسم، والخلفية تحتوي على خطوط احترافية للحفاظ على هوية داكنة زجاجية واضحة.</div>')+panel('النسخ الاحتياطي والاسترجاع','<div class="actions"><button type="button" class="btn primary" data-action="backup">'+icon('download')+'تنزيل نسخة JSON</button><label class="btn attach-label" for="backupFile">'+icon('upload')+'استعادة نسخة JSON</label><input type="file" id="backupFile" accept=".json,application/json" hidden><button type="button" class="btn" data-action="csv">'+icon('database')+'تصدير CSV</button><button type="button" class="btn" data-action="print">'+icon('print')+'PDF</button></div><div class="notice warning">البيانات تحفظ محلياً على هذا الجهاز. نزّل نسخة احتياطية دورياً قبل تبديل المتصفح أو تنظيف البيانات.</div>')+panel('مركز التحكم السريع','<div class="settings-mini-list">'+controlLink('charge','موقع الشحن','إدخال المشتريات والمبيعات واستخراج الربح','cart','#6fcfff')+controlLink('expenses','المصاريف','تسجيل المصاريف وتأثيرها المباشر','receipt','#ffab9c')+controlLink('capital','رأس المال','مراجعة الإضافات والسحوبات والتغييرات','wallet','#f5d07e')+controlLink('settings','الإعدادات','أنت الآن داخل صفحة الإدارة الرئيسية','settings','#d39dff')+'</div><div class="notice">هذه الصفحة صارت مركز الإدارة الكامل للنظام: التحكم بالدورة، الأرشفة، واجهة العرض، النسخ، العملات، والانتقال السريع لأي قسم.</div>') }
function pageHelp(){const topics=[['dashboard','لوحة التحكم','اختر المدة واضغط على بطاقة الأرباح أو رأس المال لعرض أسباب كل زيادة ونقص.'],['cart','جرد موقع الشحن','أدخل مجموع المشتريات ومجموع المبيعات بتاريخك، ويُحسب الربح الفرق بينهما.'],['briefcase','سحب الرواتب','أدخل المبلغ، عمولة المزود %، العمولة الربحية %، ثم قيمة عمولة شراء شام كاش دولار بالدولار. الربح النهائي = (مبلغ السحب × عمولتك الربحية %) − عمولة شراء شام كاش بالدولار، وعمولة المزود للعرض فقط.'],['deposit','الإيداعات','في الليرة أدخل سعر صرف الموقع وسعر شراء الدولار، وفي الدولار وUSDT أدخل نسب العمولات.'],['debt','الديون للموقع','لا يتأثر رأس المال عند تسجيل الدين. عند تسديد جزء منه تضاف قيمة القبض فقط. الباقي يمكن إبقاؤه أو إسقاطه.'],['wallet','الديون على الموقع','تُخصم عند تسجيلها مرة واحدة وفق آلية المشروع المطلوبة؛ السداد لاحقاً لا يكرر الخصم.'],['database','الجرد والأرشيف','أغلق الدورة عند اكتمالها، وافتح أي فترة سابقة من الجرد الشامل أو الأرشيف.'],['history','تعديل السجلات','التعديل المتاح قبل الإغلاق يسجل نسخة سابقة في سجل المراجعة؛ بعد إغلاق الدورة يلزم تصحيح بعملية منفصلة بتاريخ مفتوح.'],['download','النسخ الاحتياطية','صدّر ملف JSON قبل تغيير المتصفح أو حذف بيانات الجهاز. تحقق من النسخ دورياً.'],['layers','نوافذ النظام','لوحة التحكم ثابتة دائماً؛ الأقسام والنماذج تفتح فوقها داخل نفس المتصفح دون انتقال. استخدم زر المربع للتكبير والاستعادة وزر × أو Escape للإغلاق. زر عملية جديدة يفتح قائمة لجميع أنواع الإدخال مباشرة.'],['receipt','المصاريف','يُخصم المصروف من صافي الربح ورأس المال مرة واحدة.'],['wallet','رأس المال','تعديل رأس المال ليس ربحاً تشغيلياً؛ سجّل السبب لكل حركة. لا تعدّل الافتتاحي بعد أول حركة.'],['settings','التخصيص المالي والبصري','تؤثر العمولة الافتراضية على الإدخالات الجديدة فقط. إعدادات الألوان والحركة والخطوط لا تغيّر السجلات المالية.'],['briefcase','مثال حساب الرواتب','مبلغ سحب 100$ × عمولة ربحية 7% − عمولة شراء شام كاش 2$ = ربح 5$. عمولة المزود للعرض فقط.'],['deposit','فروقات الصرف','الربح هو الفرق بين معادل المبلغ بسعر شراء الدولار ومعادله بسعر الموقع، أو فرق العمولات بعد تكلفة الشراء.'],['help','تذكير الساعة 1 ليلاً','المتصفح وحده لا يضمن إرسال تذكير عند إغلاقه. هذه الميزة تحتاج تطبيق Android أصلي أو خدمة إشعارات متصلة.']];return hero('HELP CENTER','مركز التعليمات','دليل مختصر لكل جزء من النظام، يشرح مصدر الحسابات والأمان وسلوك الدورة المالية.','help')+'<div class="columns"><div>'+panel('دليل الاستخدام',topics.map(t=>'<div class="help-card"><span class="icon-tile">'+icon(t[0])+'</span><div><strong>'+t[1]+'</strong><p>'+t[2]+'</p></div></div>').join(''))+'</div><div>'+panel('قواعد محاسبية ثابتة','<div class="notice success">صافي ربح سحب الرواتب = مبلغ السحب × عمولتك الربحية ÷ 100 − عمولة شراء شام كاش بالدولار، وعمولة المزود لا تُخصم من ربحك.</div><div class="notice">قيمة الإيداع المستلمة ليست كلها ربحاً. يُحسب فرق الصرف أو فرق العمولات فقط.</div><div class="notice warning">النسخة مخصصة للاستخدام المحلي التجريبي وتحتاج نشر آمن وتخزيناً خادمياً وقواعد صلاحيات قبل التعامل معها كنظام إنتاج مالي متعدد الأجهزة.</div>')+'</div></div>'}
/* Ultra-Smooth Motion Layer: progressive visual enhancement; no accounting state changes. */
const reducedMotionMedia=typeof window.matchMedia==='function'?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
function motionEnabled(){return st.settings.motion!==false&&getUi().motionLevel!=='off'&&!reducedMotionMedia?.matches}
function motionMs(base){const level=getUi().motionLevel;return Math.round(base*(level==='minimal'?.45:level==='balanced'?.72:1))}
let entranceObserver=null;
let spotlightNode=null;
let pointerFrame=0;
let nextPointer=null;
function fxReveal(el,sequence=0){
 if(!motionEnabled()||!el?.isConnected||typeof el.animate!=='function')return;
 try{el.animate([{opacity:.55,transform:'translate3d(0,12px,0) scale(.991)',filter:'brightness(.91)'},{opacity:1,transform:'translate3d(0,0,0) scale(1)',filter:'brightness(1)'}],{duration:motionMs(420),delay:Math.min(9,sequence)*motionMs(32),easing:'cubic-bezier(.16,1,.3,1)',fill:'none'});}catch(_error){}
}
function formattedCounter(raw){
 const match=/^([+−-]?)(\$?)([\d,]+(?:\.\d+)?)(%?)$/.exec(raw.trim());
 if(!match)return null;
 const number=Number(match[3].replace(/,/g,''));if(!Number.isFinite(number)||number<0)return null;
 const digits=match[3].includes('.')?match[3].split('.')[1].length:0;
 return {number,prefix:match[1]+match[2],suffix:match[4],digits,format(value){return this.prefix+Number(value).toLocaleString('en-US',{minimumFractionDigits:this.digits,maximumFractionDigits:this.digits})+this.suffix}};
}
function fxCountUp(){
 if(!motionEnabled()||!getUi().countUp)return;
 for(const node of document.querySelectorAll('#view .metric strong, #view .ref-kpi-value,#sectionView .metric strong')){
  const raw=node.textContent.trim(),spec=formattedCounter(raw);
  if(!spec||spec.number===0||spec.number>1e12)continue;
  node.setAttribute('aria-label',raw);node.dataset.finalValue=raw;
  const start=performance.now(),duration=motionMs(730);
  const step=now=>{
   if(!node.isConnected||!motionEnabled()){if(node.isConnected)node.textContent=raw;return;}
   const ratio=Math.min(1,(now-start)/duration),eased=1-Math.pow(1-ratio,4);
   node.textContent=ratio>=1?raw:spec.format(spec.number*eased);
   if(ratio<1)requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
 }
}
function animateView(){
 if(entranceObserver){entranceObserver.disconnect();entranceObserver=null}
 if(!motionEnabled())return;
 const candidates=[...document.querySelectorAll('#view .hero,#view .panel,#view .metric,#view .feature-btn,#view .control-link,#view .ref-card,#view .ref-kpi,#sectionView .hero,#sectionView .panel,#sectionView .metric,#sectionView .feature-btn,#sectionView .control-link')].slice(0,100);
 if(typeof IntersectionObserver!=='undefined'){
  let shown=0;
  entranceObserver=new IntersectionObserver(items=>{
   for(const item of items){if(!item.isIntersecting)continue;entranceObserver?.unobserve(item.target);fxReveal(item.target,shown++);}
  },{root:null,rootMargin:'0px 0px 85px 0px',threshold:0.03});
  for(const el of candidates)entranceObserver.observe(el);
 }else candidates.slice(0,35).forEach((el,index)=>fxReveal(el,index));
 fxCountUp();
}
function refreshSpotlight(){
 pointerFrame=0;
 const event=nextPointer;nextPointer=null;
 if(!event||!motionEnabled()||!getUi().spotlight||typeof matchMedia==='function'&&!matchMedia('(hover:hover) and (pointer:fine)').matches){
  spotlightNode?.classList.remove('fx-spotlight');spotlightNode=null;return;
 }
 const element=event.target?.closest?.('#view .metric,#view .panel,#view .feature-btn,#view .control-link,#sectionView .metric,#sectionView .panel,#sectionView .feature-btn,#sectionView .control-link');
 if(element!==spotlightNode){spotlightNode?.classList.remove('fx-spotlight');spotlightNode=element;spotlightNode?.classList.add('fx-spotlight')}
 if(spotlightNode){const box=spotlightNode.getBoundingClientRect();spotlightNode.style.setProperty('--fx-spot-x',(event.x-box.left)+'px');spotlightNode.style.setProperty('--fx-spot-y',(event.y-box.top)+'px')}
}
document.addEventListener('pointermove',event=>{
 if(event.pointerType!=='mouse')return;
 nextPointer={x:event.clientX,y:event.clientY,target:event.target};
 if(!pointerFrame)pointerFrame=requestAnimationFrame(refreshSpotlight);
},{passive:true});
document.addEventListener('pointerleave',()=>{spotlightNode?.classList.remove('fx-spotlight');spotlightNode=null});
reducedMotionMedia?.addEventListener?.('change',()=>{spotlightNode?.classList.remove('fx-spotlight');spotlightNode=null;applyUi();});

function render(){document.body.classList.add('dashboard-reference');document.body.classList.toggle('pro-help',page==='help');try{if(E.advanceCycles(st)>0)filter={from:st.currentCycle.start,to:st.currentCycle.end};save()}catch(e){console.warn('Cycle update',e)}if($('#liveClock'))$('#liveClock').textContent=prettyDate(E.localToday());updateWindowStatus();document.documentElement.style.setProperty('--blur',st.settings.glass+'px');document.body.classList.toggle('scale-tight',!!st.settings.compact);document.body.classList.toggle('no-motion',!st.settings.motion);applyUi();
$$('[data-page].nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.page===page));const views={dashboard:pageDashboard,charge:pageCharge,salary:pageSalary,deposits:pageDeposits,expenses:pageExpenses,receivable:()=>pageDebts('receivable'),payable:()=>pageDebts('payable'),capital:pageCapital,audit:pageAudit,reports:pageReports,settings:pageSettings,help:pageHelp};proWorkspaceRender(views);updateComputed();animateView();}
function updateComputed(){
 if($('#chargeNet')){const a=Number(get('chargeSales')),b=Number(get('chargeCost'));$('#chargeNet').textContent=get('chargeSales')!==''&&get('chargeCost')!==''&&Number.isFinite(a-b)?signed(Math.round((a-b)*100)):'—'}
 $$('form[data-form="salary"]').forEach(form=>{
  const value=id=>form.querySelector('#'+id)?.value??'';
  const node=id=>form.querySelector('#'+id);
  const text=(id,v)=>{const el=node(id);if(!el)return;const prev=el.textContent;el.textContent=v;
   if(prev!==v&&['salaryNet','salaryLiveGain','salaryLiveLoss'].includes(id)&&motionEnabled()){
    el.classList.remove('fx-value-tick');void el.offsetWidth;el.classList.add('fx-value-tick');
   }};
  const result=node('salaryFinal'),bar=node('salaryCoverageTrack'),fill=node('salaryCoverageFill');
  try{
   const c=E.analyzeSalary({total:value('salaryTotal'),providerPct:value('salaryProviderPct'),profitPct:value('salaryProfitPct'),sham:value('salarySham')});
   text('salaryProviderValue',money(c.providerFeeCents));text('salarySiteValue','+'+money(c.siteFeeCents));
   text('salaryBeforeSham',signed(c.beforeShamCents));text('salaryShamValue','−'+money(c.shamCents));
   text('salaryNet',signed(c.netProfitCents));node('salaryNet').className=c.outcome==='loss'?'negative':c.outcome==='profit'?'positive':'salary-zero';
   text('salaryLiveGain',money(c.gainCents));text('salaryLiveLoss',money(c.lossCents));
   if(result)result.dataset.outcome=c.outcome;
   const labels={profit:'ربح متوقع',loss:'خسارة متوقعة',even:'نقطة تعادل'};
   text('salaryNetStatus',labels[c.outcome]);text('salaryAnalysisBadge',labels[c.outcome]);
   const gain=node('salaryLiveGain'),loss=node('salaryLiveLoss');
   if(gain)gain.parentElement.classList.toggle('is-active',c.outcome==='profit');
   if(loss)loss.parentElement.classList.toggle('is-active',c.outcome==='loss');
   let title='',details='';
   if(c.reason==='sham-not-covered'){
    title='تنبيه: عمولتك الربحية لا تغطي تكلفة شام كاش';
    details='عمولتك الربحية '+money(c.siteFeeCents)+'، وتكلفة شراء شام كاش '+money(c.shamCents)+'؛ الفرق '+money(c.lossCents)+' خسارة عليك. عمولة المزود '+money(c.providerFeeCents)+' معلومة مستقلة ولا تُخصم.';
   }else if(c.reason==='break-even'){
    title='العملية عند نقطة التعادل';
    details='عمولتك الربحية تغطي تكلفة شام كاش بالضبط، فلا يوجد ربح أو خسارة. عمولة المزود '+money(c.providerFeeCents)+' خارج حسابك.';
   }else{
    title='العملية تحقق ربحاً صافياً';
    details='عمولتك الربحية '+money(c.siteFeeCents)+' ناقص تكلفة شراء شام كاش '+money(c.shamCents)+' = ربح '+money(c.gainCents)+'. عمولة المزود '+money(c.providerFeeCents)+' للعرض فقط ولا تُخصم.';
   }
   text('salaryAnalysisTitle',title);text('salaryAnalysisText',details);
   text('salaryCoverageLabel',c.shamCents===0?'لا توجد تكلفة شام كاش':c.coveragePct+'% مغطّى');
   if(fill)fill.style.width=c.coveragePct+'%';if(bar)bar.setAttribute('aria-valuenow',String(c.coveragePct));
   text('salaryBreakEvenPct',c.breakEvenPct===null?'غير ممكن ضمن 100%':c.breakEvenPct.toFixed(2)+'%');
   text('salaryEffectiveRate',(c.netMarginPct>=0?'+':'−')+Math.abs(c.netMarginPct).toFixed(2)+'%');
   text('salaryBreakEvenGap',money(c.gapCents));
   form.dataset.outcome=c.outcome;
  }catch(error){
   for(const id of ['salaryProviderValue','salarySiteValue','salaryBeforeSham','salaryShamValue','salaryNet','salaryLiveGain','salaryLiveLoss','salaryCoverageLabel','salaryBreakEvenPct','salaryEffectiveRate','salaryBreakEvenGap'])text(id,'—');
   text('salaryNetStatus','بيانات غير مكتملة');text('salaryAnalysisBadge','بانتظار الإدخال');
   text('salaryAnalysisTitle','أكمل بيانات السحب');text('salaryAnalysisText',error.message||'تأكد من مبلغ السحب ونسب العمولات وتكلفة شام كاش.');
   if(result)result.dataset.outcome='invalid';if(fill)fill.style.width='0%';if(bar)bar.setAttribute('aria-valuenow','0');
   const gain=node('salaryLiveGain'),loss=node('salaryLiveLoss');
   if(gain)gain.parentElement.classList.remove('is-active');if(loss)loss.parentElement.classList.remove('is-active');
   form.dataset.outcome='invalid';
  }
 });
 if($('#depositMethod'))updateDepositFields();
}
function go(p){if($('#dialog').open)closeModal();page=p;editingId=null;if(p==='deposits')subDeposit='review';hideMenus();closeSidebar();closeTopSearch();closeNotifications();if(workspaceMode==='minimized'||workspaceMode==='closed')workspace('normal');render();if(p!=='dashboard')$('#sectionWindowBody').scrollTop=0}
function hideMenus(){for(const n of ['sitesOptions','debtsOptions']){const e=$('#'+n);if(e)e.hidden=true}for(const b of ['sitesToggle','debtsToggle'])$('#'+b)?.setAttribute('aria-expanded','false')}
function toggleMenu(which){const menu=$('#'+which+'Options'),btn=$('#'+which+'Toggle');const opening=menu.hidden;hideMenus();if(opening){menu.hidden=false;btn.setAttribute('aria-expanded','true');const rect=btn.getBoundingClientRect();menu.style.position='fixed';menu.style.top=Math.min(rect.bottom+8,window.innerHeight-130)+'px';menu.style.right=Math.max(7,window.innerWidth-rect.right)+'px';menu.style.zIndex='1600';}}
function exportBlob(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function backup(){exportBlob('MAX_CARD_FINANCE_PRO_BACKUP_'+E.localToday()+'.json',JSON.stringify(st,null,2),'application/json;charset=utf-8');notify('تم تنزيل النسخة الاحتياطية')}
function exportCsv(){const rows=[['التاريخ','النوع','المصدر','التفصيل','أثر الربح USD','أثر رأس المال USD'],...st.movements.filter(m=>!m.voided).sort((a,b)=>b.date.localeCompare(a.date)).map(m=>[m.date,m.source,m.sourceId,m.label,(m.profitCents/100).toFixed(2),(m.capitalCents/100).toFixed(2)])];const safe=v=>'"'+String(v).replace(/^[=+@-]/,'\'$&').replace(/"/g,'""')+'"';exportBlob('MAX_CARD_AUDIT_'+E.localToday()+'.csv','\ufeff'+rows.map(r=>r.map(safe).join(',')).join('\r\n'),'text/csv;charset=utf-8');notify('تم تنزيل سجل الحركات CSV')}
function printReport(){const html='<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>تقرير ماكس كارد</title><style>body{font:14px Tahoma;padding:20px;color:#222}h1{font-size:23px}table{border-collapse:collapse;width:100%;font-size:12px}td,th{border:1px solid #999;padding:7px;text-align:right}small{color:#555}</style><h1>MAX CARD FINANCE PRO — تقرير مالي</h1><p>تاريخ إصدار التقرير: '+E.localToday()+'</p><p>الفترة: '+escape(filter.from||'البداية')+' إلى '+escape(filter.to||'اليوم')+'</p><p>صافي الأرباح: '+signed(E.ledger(st,filter.from,filter.to).profitCents)+' | رأس المال بنهاية الفترة: '+money(E.ledger(st,filter.from,filter.to).closingCapitalCents)+'</p>'+table(['التاريخ','القسم','التفاصيل','ربح USD','أثر رأس المال USD'],E.movementsIn(st,filter.from,filter.to).map(m=>[escape(m.date),escape(m.source),escape(m.label),signed(m.profitCents),signed(m.capitalCents)]))+'<p><small>تقرير محلي بناءً على السجلات المدخلة. يُرجى مراجعته قبل الاعتماد المالي.</small></p></html>';const frame=document.createElement('iframe');frame.style.cssText='position:absolute;width:0;height:0;border:0';document.body.append(frame);frame.contentDocument.open();frame.contentDocument.write(html);frame.contentDocument.close();frame.onload=()=>{frame.contentWindow.focus();frame.contentWindow.print();setTimeout(()=>frame.remove(),1500)};setTimeout(()=>{try{frame.contentWindow.focus();frame.contentWindow.print()}catch(e){}},300);notify('اختَر حفظ كـ PDF من نافذة الطباعة')}
function viewDebt(d){const rows=[{date:d.date,note:'إنشاء الدين',amount:d.amountCents},...d.payments.map(p=>({date:p.date,note:'تسديد',amount:p.amountCents})),...d.waivers.map(w=>({date:w.date,note:'إسقاط',amount:w.amountCents}))].sort((a,b)=>b.date.localeCompare(a.date));modal('تفاصيل الدين: '+d.name,'<div class="breakdown"><div><span>قيمة الدين</span><strong>'+money(d.amountCents)+'</strong></div><div><span>التسديدات</span><strong>'+money(d.repaidCents)+'</strong></div><div><span>الباقي</span><strong>'+money(E.remainingDebt(d))+'</strong></div></div><p>'+escape(d.note||'لا توجد ملاحظة')+'</p>'+table(['التاريخ','الحركة','القيمة'],rows.map(x=>[prettyDate(x.date),x.note,money(x.amount)])),[{label:'إغلاق',run:closeModal}])}
function repayDialog(d){const left=E.remainingDebt(d);modal('تسديد '+d.name,'<div class="notice">المتبقي على الدين '+money(left)+'؛ لا يمكن تسديد أكثر منه.</div><div class="field">'+formField('repayDate','تاريخ التسديد',E.localToday(),'date','required')+'</div><div class="field" style="margin-top:10px">'+formField('repayAmount','مبلغ التسديد بالدولار ($)',left/100,'number','step="0.01" min="0.01" max="'+left/100+'"')+'</div>',[{label:'إلغاء',run:closeModal},{label:'متابعة',primary:true,run:()=>{const date=get('repayDate'),amount=get('repayAmount');let cents;try{E.assertWritable(st,date);cents=E.cents(amount,{allowZero:false});if(cents>left)throw Error('القيمة أكبر من الباقي')}catch(e){notify(e.message,true);return}ask('تأكيد التسديد','هل تريد '+(d.kind==='receivable'?'استلام':'دفع')+' '+money(cents)+' بتاريخ '+prettyDate(date)+'؟ سيبقى '+money(left-cents)+'.',()=>{const res=transact(()=>E.repayDebt(st,d.id,date,amount));if(!res)return;notify('تم تسجيل التسديد بتاريخ '+prettyDate(date));if(d.kind==='receivable'&&E.remainingDebt(d)>0){ask('المتبقي على الشخص','تبقى '+money(E.remainingDebt(d))+' على '+d.name+'. هل تريد إسقاط المتبقي وإغلاق الدين؟ (اختيار لا يبقيه ديناً مستحقاً)',()=>{transact(()=>E.waiveDebt(st,d.id,E.localToday(),E.remainingDebt(d)/100));notify('تم إغلاق الدين مع الاحتفاظ بتاريخه')},'نعم، إسقاط المتبقي')}})} }])}
function viewEntry(r){let detail='';if(r.kind==='salary'){const d=r.data;detail=(d.calculationVersion!==2?'<div class="notice warning">قيمة تاريخية حسب القاعدة القديمة. لا يُعاد احتسابها تلقائياً حفاظاً على سجل الجرد.</div>':'')+'<div class="breakdown">'+[['مبلغ السحب',money(d.totalCents)],['عمولة المزود (ليست خسارة عليك)',d.providerPct===undefined?'سجل سابق':d.providerPct+'% = '+money(d.providerFeeCents)],['العمولة الربحية',d.profitPct===undefined?'سجل سابق':d.profitPct+'% = '+money(d.siteFeeCents)],['عمولة شراء شام كاش',money(d.shamCents)],['صافي الربح',signed(r.profitCents)],['رأس المال',signed(r.capitalCents)]].map(pair=>'<div><span>'+pair[0]+'</span><strong>'+pair[1]+'</strong></div>').join('')+'</div>'}else{detail='<div class="breakdown"><div><span>التاريخ</span><strong>'+prettyDate(r.date)+'</strong></div><div><span>صافي الربح</span><strong>'+signed(r.profitCents)+'</strong></div><div><span>تغير رأس المال</span><strong>'+signed(r.capitalCents)+'</strong></div></div>'}modal('كشف العملية · '+prettyDate(r.date),detail+'<div class="notice">'+entrySummary(r)+'</div><pre style="white-space:pre-wrap;font-size:11px;direction:ltr;text-align:left;overflow-wrap:anywhere">'+escape(JSON.stringify(r.data,null,2))+'</pre>',[{label:'إغلاق',run:closeModal}])}
function editEntry(r){if(E.isArchived(st,r.date)){notify('العملية مؤرشفة. استخدم تصحيحاً موثقاً بتاريخ جديد',true);return}editingId=r.id;let body='';if(r.kind==='deposit'){modal('تعديل الإيداع',depositForm(r),[{label:'إلغاء',run:closeModal}]);return}
if(r.kind==='charge')body=chargeForm(r);else if(r.kind==='salary')body=salaryForm(r);else if(r.kind==='expense')body=expenseForm(r);else if(r.kind==='capital')body=capitalizeForm(r);if(body)modal('تعديل مسجل في تاريخ المراجعة',body,[{label:'إغلاق',run:closeModal}]);updateComputed()}
function submitForm(form){const kind=form.dataset.form,entryId=form.dataset.id;const read=id=>form.querySelector('#'+id)?.value??get(id);try{
if(kind==='appearance'){const oldRange=getUi().defaultRange;st.settings.ui=safeUi(appearanceFields(form));if(oldRange!==st.settings.ui.defaultRange)filter=rangeFor(st.settings.ui.defaultRange);save();closeModal();render();notify('تم حفظ التخصيصات الجديدة');return}
if(kind==='financeprefs'){st.settings.defaultSiteFee=E.percent(read('defaultSiteFee'));const h=Number(read('reminderHour'));if(!Number.isInteger(h)||h<0||h>23)throw Error('ساعة غير صالحة');st.settings.reminderHour=h;save();closeModal();render();notify('تم حفظ الإعدادات المالية للعمليات الجديدة');return}
if(kind==='debtRange'){const from=read('debtRangeFrom'),to=read('debtRangeTo');requireRange(from,to);if(from)E.parseDate(from);if(to)E.parseDate(to);debtFilter={from,to};render();return}
if(kind==='dash'||kind==='audit'||kind==='depositAudit'){const from=read(kind+'From'),to=read(kind+'To');requireRange(from,to);if(from)E.parseDate(from);if(to)E.parseDate(to);filter={from,to};render();return}
if(kind==='charge'||kind==='salary'||kind==='deposit'||kind==='expense'||kind==='capital'){
 let fields,date;if(kind==='charge'){date=read('chargeDate');fields={cost:read('chargeCost'),sales:read('chargeSales'),note:read('chargeNote')}}
 if(kind==='salary'){date=read('salaryDate');fields={total:read('salaryTotal'),providerPct:read('salaryProviderPct'),profitPct:read('salaryProfitPct'),sham:read('salarySham')}}
 if(kind==='deposit'){date=read('depositDate');fields=depositData()}
 if(kind==='expense'){date=read('expenseDate');fields={amount:read('expenseAmount'),category:read('expenseCategory'),note:read('expenseNote')}}
 if(kind==='capital'){date=read('capitalDate');fields={amount:read('capitalAmount'),note:read('capitalNote')};if(!fields.note.trim())throw Error('أدخل سبب تعديل رأس المال')}
 const result=transact(()=>entryId?E.replaceEntry(st,entryId,date,fields):E.addEntry(st,kind,date,fields));if(result){editingId=null;closeModal();render();notify(entryId?'حُفظ التعديل مع الاحتفاظ بسجل التغييرات':'تمت إضافة العملية بنجاح')}return}
 if(kind==='debt'){const dkind=form.dataset.kind,date=get('debtDate'),amount=get('debtAmount'),name=dkind==='receivable'?get('debtName'):get('debtNote'),note=get('debtNote');const res=transact(()=>E.addDebt(st,dkind,date,{amount,name,note}));if(res){closeModal();notify('تم تسجيل الدين')}return}
 if(kind==='cycle'){const from=get('cycleFrom'),to=get('cycleTo');const r=transact(()=>E.setCycle(st,from,to));if(r){filter={from:st.currentCycle.start,to:st.currentCycle.end};closeModal();render();notify('تم تحديث تاريخ الدورة')}return}
 if(kind==='currency'){const name=get('currencyName').trim(),code=E.validCurrency?E.validCurrency(get('currencyCode')):String(get('currencyCode')).trim().toUpperCase();if(!name||!/^[A-Z]{3,8}$/.test(code))throw Error('اسم أو رمز العملة غير صالح');if(st.settings.currencies.some(c=>c.code===code))throw Error('العملة موجودة مسبقاً');st.settings.currencies.push({name:name.slice(0,60),code});save();closeModal();render();notify('أُضيفت العملة');return}
 if(kind==='opening'){if(st.movements.some(x=>!x.voided))throw Error('بعد أول حركة مالية لا يمكن تغيير الافتتاحي. استخدم قسم رأس المال');st.startingCapitalCents=E.cents(get('openingCapital'));save();closeModal();render();notify('تم تغيير رأس المال الافتتاحي');return}
}catch(e){notify(e.message,true)}}
function preset(which){const today=E.localToday();if(which==='cycle')filter={from:st.currentCycle.start,to:st.currentCycle.end};else if(which==='today')filter={from:today,to:today};else if(which==='week')filter={from:E.plusDays(today,-6),to:today};else if(which==='month')filter={from:today.slice(0,7)+'-01',to:today};else filter={from:'',to:''};render()}
function clickHandler(e){const b=e.target.closest('button,[data-action]');if(!b)return;
 if(b.dataset.proQuick){proDirectForm(b.dataset.proQuick);return}if(b.dataset.proForm){proOpenForm(b.dataset.proForm);return}if(b.hasAttribute('data-page')){go(b.dataset.page);return}
 if(b.id==='sitesToggle'){toggleMenu('sites');return}if(b.id==='debtsToggle'){toggleMenu('debts');return}
 if(b.dataset.preset){preset(b.dataset.preset);return}
 if(b.dataset.chartPeriod){dashboardChartMode=b.dataset.chartPeriod==='month'?'month':'week';render();return}
 if(b.dataset.detail){showMetric(b.dataset.detail);return}
 if(b.dataset.depositTab){if(b.dataset.depositTab==='add'){proDirectForm('deposits');return}subDeposit=b.dataset.depositTab;editingId=null;render();return}
 if(b.dataset.depositMethod){const method=b.dataset.depositMethod;const arr=getMovements().filter(x=>x.source==='deposit'&&st.entries.some(e=>e.id===x.sourceId&&e.data.methodLabel===method));modal('سجل إيداعات '+method,movementDetail(method,arr),[{label:'إغلاق',run:closeModal}]);return}
 if(b.dataset.viewEntry){const r=st.entries.find(x=>x.id===b.dataset.viewEntry);if(r)viewEntry(r);return}
 if(b.dataset.editEntry){const r=st.entries.find(x=>x.id===b.dataset.editEntry);if(r)editEntry(r);return}
 if(b.dataset.voidEntry){const r=st.entries.find(x=>x.id===b.dataset.voidEntry);if(r)ask('إلغاء عملية مالية','هل تؤكد إلغاء العملية بتاريخ '+prettyDate(r.date)+'؟ سيبقى أثر الإلغاء في سجل المراجعة.',()=>{transact(()=>E.voidEntry(st,r.id));notify('تم الإلغاء مع التوثيق')});return}
 if(b.dataset.viewDebt){const d=st.debts.find(x=>x.id===b.dataset.viewDebt);if(d)viewDebt(d);return}
 if(b.dataset.repay){const d=st.debts.find(x=>x.id===b.dataset.repay);if(d)repayDialog(d);return}
 if(b.dataset.year){reportYear+=Number(b.dataset.year);render();return}
 if(b.dataset.archive){const c=st.cycles.find(x=>x.id===b.dataset.archive);if(c){filter={from:c.start,to:c.end};go('audit')}return}
 if(b.dataset.removeCurrency){const code=b.dataset.removeCurrency;if(st.entries.some(e=>e.kind==='deposit'&&e.data.currency===code))return notify('العملة مستخدمة في عمليات مالية ولا يمكن حذفها',true);ask('إزالة عملة','حذف '+code+' من الخيارات؟',()=>{st.settings.currencies=st.settings.currencies.filter(x=>x.code!==code);save();render()});return}
 switch(b.dataset.action){case 'ref-new':proQuickMenu();break;case 'reset-ui':ask('إعادة ضبط شكل الواجهة','سيتم إعادة المظهر والخطوط والتخصيصات الافتراضية فقط، دون حذف أي سجل مالي.',()=>{st.settings.ui={...UI_PRESETS};save();render();notify('تمت استعادة مظهر الواجهة')});break;case 'backup':backup();break;case 'csv':exportCsv();break;case 'print':printReport();break;case 'cancel-edit':editingId=null;render();break;case 'close-cycle':ask('إغلاق الجرد المالي','هل تؤكد إغلاق دورة '+prettyDate(st.currentCycle.start)+' إلى '+prettyDate(st.currentCycle.end)+' نهائياً؟ لن تستطيع تعديل سجلاتها مباشرة.',()=>{const end=st.currentCycle.end;const closed=transact(()=>{E.closeCycle(st,E.localToday(),true);return true});if(!closed)return;filter={from:st.currentCycle.start,to:st.currentCycle.end};render();notify('تم إغلاق الدورة وأرشفتها')});break;}
}
document.addEventListener('click',clickHandler);
document.addEventListener('submit',e=>{if(e.target?.dataset.form){e.preventDefault();submitForm(e.target)}});
document.addEventListener('input',e=>{if(e.target.closest('#appearanceForm')){const form=e.target.closest('#appearanceForm');if(form){const u=safeUi(appearanceFields(form));applyUi(u);const a=form.querySelector('#uiLinesLabel'),b=form.querySelector('#uiGlowLabel');if(a)a.textContent=u.lineIntensity+'%';if(b)b.textContent=u.glow+'%'}}if(e.target.closest('#view,#sectionView,#dialog')){if(e.target.id==='depositMethod'||e.target.id==='depositMode'||e.target.id?.startsWith('deposit'))updateDepositFields();else if(e.target.id?.startsWith('charge')||e.target.id?.startsWith('salary'))updateComputed();if(e.target.id==='auditKind'){auditKind=e.target.value;render()}if(e.target.id==='auditQuery'){auditQuery=e.target.value;/* avoid replacing focused search input until blur */}}if(e.target.id==='glassSlider'){st.settings.glass=Number(e.target.value);document.documentElement.style.setProperty('--blur',st.settings.glass+'px');save()}});
document.addEventListener('change',async e=>{if(e.target.closest('#appearanceForm')){applyUi(appearanceFields(e.target.closest('#appearanceForm')));return}if(e.target.id==='auditKind'){auditKind=e.target.value;render()}else if(e.target.id==='debtHistoryToggle'){debtHistory=e.target.checked;render()}else if(e.target.id==='auditQuery'){auditQuery=e.target.value;render()}else if(e.target.id==='compactToggle'){st.settings.compact=e.target.checked;save();render()}else if(e.target.id==='motionToggle'){st.settings.motion=e.target.checked;save();render()}else if(e.target.id==='backupFile'){const file=e.target.files?.[0];if(!file)return;if(file.size>20*1024*1024){notify('النسخة تتجاوز 20MB',true);return}try{const v=JSON.parse(await file.text());E.validateImport(v);ask('استعادة نسخة احتياطية','سيتم استبدال بيانات هذا المتصفح. نزّل نسخة من بياناتك الحالية أولاً قبل المتابعة.',()=>{backup();st=v;filter={from:st.currentCycle.start,to:st.currentCycle.end};save();render();notify('تمت استعادة النسخة')},'نعم، استبدال البيانات')}catch(error){notify('ملف غير صالح: '+error.message,true)}e.target.value=''}});

// Desktop-inspired window controls and launcher; all controls have working actions.
let workspaceMode='normal';
const pageTitles={dashboard:'لوحة التحكم',charge:'موقع الشحن',salary:'سحب الرواتب',deposits:'الإيداعات',expenses:'المصاريف',receivable:'ديون للموقع',payable:'ديون على الموقع',capital:'رأس المال',audit:'الجرد',reports:'التحليلات',settings:'الإعدادات',help:'التعليمات'};
function updateWindowStatus(){
 const title=pageTitles[page]||pageTitles.dashboard;
 const crumb=$('#workspaceBreadcrumb'),cy=$('#workspaceCycle'),task=$('#taskbarClock'),status=$('#windowStatus');
 if(crumb)crumb.textContent='MAX CARD FINANCE PRO / '+title;
 if(cy)cy.textContent='الدورة '+prettyDate(st.currentCycle.start)+' — '+prettyDate(st.currentCycle.end);
 if(task)task.textContent=new Date().toLocaleString('en-GB',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'});
 if(status)status.textContent='النافذة: '+title+' · البيانات محلية';
 const section=$('#topbarSection');if(section)section.textContent=title;
 const bal=$('#topBalanceAmount');if(bal){try{bal.textContent=money(E.capitalAsOf(st,E.localToday()))}catch{bal.textContent='—'}}
 refreshNotifications();
}
/* Smart shell: accessible mobile drawer, instant local section search, and recent audit activity. */
function openSidebar(){const side=$('#sidePanel'),overlay=$('#sidebarBackdrop');if(!side||!overlay)return;side.classList.add('is-open');overlay.hidden=false;$('#sidebarToggle')?.setAttribute('aria-expanded','true');}
function closeSidebar(){const side=$('#sidePanel'),overlay=$('#sidebarBackdrop');if(!side||!overlay)return;side.classList.remove('is-open');overlay.hidden=true;$('#sidebarToggle')?.setAttribute('aria-expanded','false');}
function closeTopSearch(){const results=$('#topSearchResults');if(results)results.hidden=true;$('#topSearch')?.setAttribute('aria-expanded','false');}
function searchSections(term){const out=$('#topSearchResults');if(!out)return;const q=String(term||'').trim().toLowerCase();const items=Object.entries(pageTitles).filter(([id,label])=>!q||label.toLowerCase().includes(q)||id.includes(q)).slice(0,10);
 out.innerHTML=items.length?items.map(([id,label])=>'<button type="button" role="option" data-page="'+id+'">'+icon(id==='salary'?'briefcase':id==='charge'?'cart':id==='deposits'?'deposit':id==='receivable'||id==='payable'?'debt':id==='expenses'?'receipt':id==='capital'?'wallet':id==='audit'?'database':id==='reports'?'chart':id==='settings'?'settings':id==='help'?'help':'dashboard')+'<span>'+escape(label)+'</span></button>').join(''):'<div class="empty">ما في أقسام مطابقة للبحث</div>';
 out.hidden=false;$('#topSearch').setAttribute('aria-expanded','true');}
function refreshNotifications(){const list=$('#notificationsList');if(!list)return;const events=Array.isArray(st.audit)?st.audit.slice(-6).reverse():[];
 list.innerHTML=events.length?events.map(x=>'<div class="notifications-entry"><strong>'+escape(x.action||'حركة مالية')+'</strong><small>'+escape(x.message||x.entity||'')+' · '+escape(x.date||'')+'</small></div>').join(''):'<div class="empty">لا توجد حركات مالية مسجلة بعد</div>';
 const dot=$('#notificationDot');if(dot)dot.hidden=events.length===0;}
function closeNotifications(){const panel=$('#notificationsPanel');if(panel)panel.hidden=true;$('#notificationsToggle')?.setAttribute('aria-expanded','false');}
$('#sidebarToggle')?.addEventListener('click',()=>{if($('#sidePanel').classList.contains('is-open'))closeSidebar();else{closeNotifications();closeTopSearch();openSidebar()}});
$('#sidebarBackdrop')?.addEventListener('click',closeSidebar);
$('#topSearch')?.addEventListener('focus',e=>{closeNotifications();searchSections(e.target.value)});
$('#topSearch')?.addEventListener('input',e=>searchSections(e.target.value));
$('#topSearch')?.addEventListener('keydown',e=>{if(e.key==='Escape'){closeTopSearch();e.target.blur()}else if(e.key==='Enter'){e.preventDefault();const first=$('#topSearchResults [data-page]');if(first){go(first.dataset.page);e.target.blur()}}});
$('#notificationsToggle')?.addEventListener('click',()=>{const panel=$('#notificationsPanel');const opening=panel.hidden;closeTopSearch();panel.hidden=!opening;$('#notificationsToggle').setAttribute('aria-expanded',String(opening));if(opening)refreshNotifications()});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.topbar-search-wrap'))closeTopSearch();if(!e.target.closest('.notifications-wrap'))closeNotifications()});
window.addEventListener('resize',()=>{if(window.innerWidth>900)closeSidebar()});

function workspace(mode){
 workspaceMode=mode;const minimized=mode==='minimized'||mode==='closed';
 $('#windowShell').hidden=minimized;$('#workspaceStandby').hidden=!minimized;
 document.body.classList.toggle('window-maximized',mode==='maximized');
 document.body.classList.toggle('window-minimized',minimized);
 $('#taskWindow').setAttribute('aria-pressed',String(!minimized));
 $('#workspaceStandbyTitle').textContent=mode==='closed'?'تم إغلاق نافذة البرنامج':'البرنامج مصغّر إلى شريط المهام';
 if(minimized&&proSection.open)proSection.close();if(!minimized){updateWindowStatus();if(page!=='dashboard')render()}
}
function openLauncher(){const menu=$('#winLauncher');menu.hidden=!menu.hidden;$('#winStart').setAttribute('aria-expanded',String(!menu.hidden));if(!menu.hidden){const inp=$('#launcherSearch');inp.value='';filterLauncher('');inp.focus()}}
function closeLauncher(){const menu=$('#winLauncher');menu.hidden=true;$('#winStart').setAttribute('aria-expanded','false')}
function filterLauncher(query){const q=query.trim().toLowerCase();$$('#winLauncher [data-page]').forEach(b=>{b.hidden=!!q&&!b.textContent.toLowerCase().includes(q)})}
function setLauncherPages(){const target=$('#launcherApps');target.innerHTML=Object.entries(pageTitles).map(([id,label])=>'<button type="button" data-page="'+id+'"><span class="win-launcher-glyph">'+icon(id==='salary'?'briefcase':id==='dashboard'?'dashboard':id==='charge'?'cart':id==='deposits'?'deposit':id==='receivable'||id==='payable'?'debt':id==='expenses'?'receipt':id==='capital'?'wallet':id==='audit'?'database':id==='reports'?'chart':id==='settings'?'settings':'help')+'</span>'+label+'</button>').join('')}
setLauncherPages();
$('#winMin').addEventListener('click',()=>workspace('minimized'));
$('#winMax').addEventListener('click',()=>workspace(workspaceMode==='maximized'?'normal':'maximized'));
$('#winClose').addEventListener('click',()=>workspace('closed'));
$('#winRestore').addEventListener('click',()=>workspace('normal'));
$('#taskWindow').addEventListener('click',()=>workspace(workspaceMode==='normal'?'minimized':'normal'));
$('#winStart').addEventListener('click',openLauncher);
$('#launcherSearch').addEventListener('input',e=>filterLauncher(e.target.value));
$('#winLauncher').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b){closeLauncher();workspace('normal')}});
document.addEventListener('click',e=>{if(!e.target.closest('#winLauncher')&&!e.target.closest('#winStart'))closeLauncher()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeLauncher();closeSidebar();closeTopSearch();closeNotifications()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();closeLauncher();$('#topSearch')?.focus();return}
 if(e.altKey&&['1','2','3'].includes(e.key)){e.preventDefault();closeLauncher();workspace('normal');go(({1:'dashboard',2:'salary',3:'charge'})[e.key])}
});
// Keep Windows status clock current even while navigating.
setInterval(updateWindowStatus,30000);

filter=rangeFor(getUi().defaultRange);$('#quickBackup').addEventListener('click',backup);$('#dialogX').addEventListener('click',closeModal);$('#dialog').addEventListener('click',e=>{if(e.target===$('#dialog'))closeModal()});document.addEventListener('pointerdown',e=>{if(!e.target.closest('.nav-dropdown')&&!e.target.closest('.dropdown-items'))hideMenus()});
window.addEventListener('focus',()=>{try{const n=E.advanceCycles(st);if(n){filter={from:st.currentCycle.start,to:st.currentCycle.end};save();render();notify('أُغلقت '+n+' دورة منتهية وأُرشفت')}}catch(e){console.warn(e)}});
window.addEventListener('storage',e=>{if(e.key===STORAGE)notify('تغيّرت البيانات في نافذة أخرى. حدّث الصفحة قبل الإدخال الجديد.',true)});
setInterval(()=>{const current=$('#liveClock');if(current)current.textContent=prettyDate(E.localToday())},60000);
if('serviceWorker'in navigator&&window.isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>{});

const proView=$('#view'),proSection=$('#sectionWindow'),proContent=$('#sectionView');
const proForms=new Map();

const proIcons={charge:'cart',salary:'briefcase',deposits:'deposit',expenses:'receipt',receivable:'debt',payable:'debt',capital:'wallet',audit:'database',reports:'chart',settings:'settings',help:'help'};
const proFormNames={charge:'جرد جديد للشحن',salary:'جرد سحب رواتب',deposit:'إيداع جديد',expense:'مصروف جديد',debt:'إضافة دين',capital:'حركة رأس مال',cycle:'فترة الجرد',financeprefs:'الإعدادات المالية',currency:'إضافة عملة',opening:'رأس المال الابتدائي',appearance:'تخصيص المظهر'};
function proWorkspaceRender(views){
 // The real dashboard is never detached or replaced by another section.
 proView.innerHTML=views.dashboard();
 const dash=page==='dashboard';
 if(dash){if(proSection.open)proSection.close();proContent.replaceChildren();proForms.clear();return}
 const previousScroll=$('#sectionWindowBody').scrollTop;
 proContent.innerHTML=(views[page]||views.dashboard)();
 $('#sectionWindowTitle').textContent=pageTitles[page]||'القسم المالي';
 $('#sectionWindowIcon').innerHTML=icon(proIcons[page]||'layers');
 proForms.clear();
 proContent.querySelectorAll('form[data-form]').forEach(f=>{
  const k=f.dataset.form;if(!Object.hasOwn(proFormNames,k))return;
  const title=proFormNames[k];
  proForms.set(k,{title,body:f.outerHTML});
  const b=document.createElement('button');b.type='button';b.className='btn primary pro-open-form';b.dataset.proForm=k;
  b.innerHTML=icon(k==='appearance'||k==='financeprefs'?'settings':k==='cycle'?'calendar':k==='opening'?'wallet':'plus')+'<span>'+escape(f.dataset.id?'تعديل العملية':title)+'</span>';
  f.replaceWith(b);
 });
 if(page!=='help'){
  proContent.querySelectorAll('.notice.warning').forEach(el=>{if(!/تنبيه:|خطأ|فشل|مؤرشف/.test(el.textContent))el.classList.add('pro-explain')});
 }
 if(!proSection.open){proSection.classList.remove('is-max');$('#sectionWindowMax').textContent='□';$('#sectionWindowMax').setAttribute('aria-pressed','false');proSection.show()}
 $('#sectionWindowBody').scrollTop=previousScroll;
}
function proOpenForm(kind){const f=proForms.get(kind);if(!f)return;modal(f.title,f.body,[{label:'إلغاء',run:closeModal}])}
function proDirectForm(kind){
 const makers={charge:chargeForm,salary:salaryForm,deposits:depositForm,expenses:()=>expenseForm(null),receivable:()=>debtForm('receivable'),payable:()=>debtForm('payable'),capital:()=>capitalizeForm(null)};
 const titles={charge:'جرد موقع الشحن',salary:'جرد سحب الرواتب',deposits:'إيداع جديد',expenses:'إضافة مصروف',receivable:'دين للموقع',payable:'دين على الموقع',capital:'حركة رأس المال'};
 if(makers[kind])modal(titles[kind],makers[kind](),[{label:'إلغاء',run:closeModal}]);
}
function proQuickMenu(){
 const items=[['charge','جرد الشحن','cart'],['salary','سحب الرواتب','briefcase'],['deposits','إيداع جديد','deposit'],['expenses','مصروف جديد','receipt'],['receivable','دين للموقع','debt'],['payable','دين على الموقع','debt'],['capital','رأس المال','wallet']];
 modal('عملية مالية جديدة','<div class="pro-quick-grid">'+items.map(([key,label,ico])=>'<button class="feature-btn" type="button" data-pro-quick="'+key+'"><span class="icon-tile">'+icon(ico)+'</span><span>'+escape(label)+'</span></button>').join('')+'</div>',[{label:'إغلاق',run:closeModal}]);
}
function proMax(d,b){const active=d.classList.toggle('is-max');b.setAttribute('aria-pressed',String(active));b.textContent=active?'❐':'□'}
$('#sectionWindowMax').addEventListener('click',()=>proMax(proSection,$('#sectionWindowMax')));
$('#dialogMax').addEventListener('click',()=>proMax($('#dialog'),$('#dialogMax')));
$('#sectionWindowClose').addEventListener('click',()=>go('dashboard'));
proSection.addEventListener('cancel',e=>{e.preventDefault();go('dashboard')});
$('#dialog').addEventListener('cancel',e=>{e.preventDefault();closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&proSection.open&&!$('#dialog').open&&!e.defaultPrevented){e.preventDefault();go('dashboard')}});

render();
loadLucideIcons();
})();
