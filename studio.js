/* Original synthesized UI sound cues. Local preferences; no external audio. */
(function(){
'use strict';
const KEY='mc_finance_v47_studio',defaults={sound:true,volume:85,motion:true,profile:'soft',muted:[]};
let prefs={...defaults},ctx=null,last=0,observer;
try{const old=JSON.parse(localStorage.getItem(KEY)||'{}');prefs={...defaults,...old};if(!old.volumeV38&&old.volume===32)prefs.volume=75;prefs.volumeV38=true}catch{}
const profiles=['soft','digital','minimal'];
const events={tap:'ضغط الأزرار',touch:'لمس الشاشة',navigate:'التنقل بين الأقسام',open:'فتح النوافذ',close:'إغلاق وإلغاء',review:'طلب التأكيد',confirm:'اعتماد ناجح',success:'الحفظ والنجاح',error:'خطأ أو رفض',select:'تغيير الاختيارات',delete:'حذف أو عكس',export:'تنزيل وتصدير',search:'البحث',add:'إضافة عملية',edit:'تعديل سجل',filter:'الفلترة والترتيب',draft:'المسودات',tab:'تبويبات العمل',toggle:'تبديل أدوات العرض',field:'التركيز على حقل'};
const sequences={tap:[[880,.023,.13]],touch:[[330,.025,.07]],navigate:[[440,.035,.15],[660,.05,.15]],open:[[392,.035,.12],[587,.06,.16]],close:[[587,.028,.12],[392,.042,.13]],review:[[523,.05,.15],[784,.07,.18]],confirm:[[523,.055,.17],[659,.055,.17],[880,.095,.2]],success:[[587,.04,.14],[880,.07,.18],[1175,.075,.12]],error:[[220,.08,.18],[165,.09,.14]],select:[[740,.03,.11]],delete:[[349,.045,.13],[233,.085,.17]],export:[[440,.035,.13],[554,.045,.14],[740,.065,.15]],search:[[659,.028,.10],[988,.038,.12]],add:[[494,.035,.14],[740,.05,.17]],edit:[[523,.025,.11],[622,.045,.12]],filter:[[370,.026,.11],[554,.04,.12]],draft:[[392,.045,.12],[523,.06,.13]],tab:[[622,.024,.11],[831,.03,.12]],toggle:[[466,.03,.13]],field:[[1047,.016,.055]]};
const paths={add:'M12 5v14M5 12h14',check:'m5 12 4 4L19 6',delete:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5',export:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',edit:'m15 5 4 4M4 20l5-1L21 7l-4-4L5 15Z',view:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',calendar:'M4 6h16v14H4zM8 3v6m8-6v6M4 11h16',arrow:'M19 12H5m6-6-6 6 6 6',gear:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3m0 14v3M2 12h3m14 0h3',sound:'M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6'};
function svg(k){return '<svg class="mc-btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}}
function apply(){document.documentElement.dataset.motion=prefs.motion?'on':'off';const b=document.getElementById('mc-sound-toggle');if(b){b.setAttribute('aria-pressed',String(!!prefs.sound));b.setAttribute('title',prefs.sound?'كتم الأصوات':'تشغيل الأصوات');b.setAttribute('aria-label',b.title);b.innerHTML=svg(prefs.sound?'sound':'mute')}}
function audio(){if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A()}return ctx}
function play(kind,force=false,variant=''){
 if(!force&&(!prefs.sound||prefs.muted.includes(kind)))return;
 const now=performance.now();if(!force&&['tap','touch','field','select','toggle','tab'].includes(kind)&&now-last<45)return;last=now;
 try{const c=audio();if(!c)return;const perform=()=>{if(c.state!=='running')return;const v=Math.max(0,Math.min(1,Number(prefs.volume)/100));if(!v)return;let t=c.currentTime+.006;const profile=profiles.includes(prefs.profile)?prefs.profile:'soft';const variation=variant&&['tap','navigate','open','add','edit','filter','draft','tab','toggle','search'].includes(kind)?1+([...variant].reduce((x,ch)=>(x*31+ch.codePointAt(0))%17,0)-8)*.006:1;
 for(const [hz,d,level] of sequences[kind]||sequences.tap){const o=c.createOscillator(),g=c.createGain();o.type=profile==='digital'?'triangle':'sine';o.frequency.value=hz*variation*(profile==='minimal'?.8:1);const peak=Math.max(.0001,v*level*(profile==='minimal'?.65:1));g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d+.014);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.018);t+=d+.012;}};
 if(c.state==='suspended')c.resume().then(perform).catch(()=>{});else perform()}catch{}
}
function kind(b){const a=b.dataset.action||'',t=b.textContent.trim();if(b.hasAttribute('data-yes'))return null;if(b.hasAttribute('data-no')||a==='close')return 'close';if(b.dataset.draftSave||b.dataset.draftRestore||b.dataset.draftDiscard||/draft/.test(a))return 'draft';if(/work-(open|close|page)/.test(a))return 'tab';if(b.dataset.nav||b.id==='menu')return 'navigate';if(/remove|delete|void|reverse|reject|waive/.test(a)||/حذف|عكس|إلغاء العملية/.test(t))return 'delete';if(/export|download|print|backup|csv/.test(a)||/تصدير|طباعة|تنزيل/.test(t))return 'export';if(b.type==='submit'||/confirm|seal|approve/.test(a))return 'review';if(/search|command/.test(a))return 'search';if(/filter|sort|period|columns/.test(a)||b.classList.contains('smart-sort'))return 'filter';if(/edit|repeat/.test(a))return 'edit';if(/new|quick|create|opening/.test(a))return 'add';if(/focus|rail|split|favorite|undo|timeline/.test(a)||b.id==='privacy')return 'toggle';if(/detail|wallet|deposit|form|preview|alerts/.test(a))return 'open';return 'tap'}
function iconKind(b){const a=b.dataset.action||'',t=b.textContent.trim();if(b.hasAttribute('data-yes')||/تأكيد|اعتماد|حفظ/.test(t))return 'check';if(b.hasAttribute('data-no')||/إلغاء|إغلاق/.test(t))return null;if(/remove|delete|void|reject|reverse/.test(a)||/حذف|عكس/.test(t))return 'delete';if(/export|download|print|backup|csv/.test(a)||/تصدير|طباعة|تنزيل/.test(t))return 'export';if(/edit/.test(a)||/تعديل/.test(t))return 'edit';if(/new|create|quick/.test(a)||/إضافة|عملية جديدة/.test(t))return 'add';if(/period|date/.test(a)||/الفترة/.test(t))return 'calendar';if(/detail|view|statement/.test(a)||/عرض|كشف|تفاصيل/.test(t))return 'view';return null}
function decorate(root=document){for(const b of root.querySelectorAll('button:not([data-studio-icon])')){if(b.querySelector('svg')||b.id==='mc-sound-toggle'||b.closest('#nav')||b.classList.contains('kpi')||b.classList.contains('brand'))continue;b.dataset.studioIcon='1';const k=iconKind(b);if(k){const label=document.createElement('span');while(b.firstChild)label.append(b.firstChild);b.insertAdjacentHTML('beforeend',svg(k));b.append(label)}}}
let entranceTimer,previousSection;
function enter(){
 const m=document.getElementById('main');
 if(!m)return;
 const section=m.dataset.section;
 const items=[...document.querySelectorAll('#nav button[data-nav]')].map(b=>b.dataset.nav);
 const direction=items.indexOf(section)<items.indexOf(previousSection)?-1:1;
 previousSection=section;
 clearTimeout(entranceTimer);
 m.classList.remove('mc-page-enter');
 if(!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 m.style.setProperty('--turn',direction);
 const cards=m.querySelectorAll(':scope > .panel,:scope > .mini-grid > .mini,.kpis > .kpi,.kpis > .panels > .panel,.deskTasks > button,.deskWork > .panel');
 cards.forEach((card,i)=>card.style.setProperty('--stage',Math.min(i,8)*28+'ms'));
 for(const line of m.querySelectorAll('.chart polyline'))line.setAttribute('pathLength','1');
 m.querySelectorAll('.profit-column').forEach((bar,i)=>{
  bar.style.setProperty('--lag',Math.min(i,30)*12+'ms');
  bar.style.transformOrigin=bar.getAttribute('fill')==='var(--bad)'?'center top':'center bottom';
 });
 void m.offsetWidth;
 m.classList.add('mc-page-enter');
 entranceTimer=setTimeout(()=>m.classList.remove('mc-page-enter'),1350);
}
function panel(){return '<section class="panel"><div class="panel-head"><h2>التفاعل والصوت</h2></div><div class="form"><label class="check"><input type="checkbox" data-mc-setting="sound" '+(prefs.sound?'checked':'')+'> الأصوات التفاعلية</label><label class="check"><input type="checkbox" data-mc-setting="motion" '+(prefs.motion?'checked':'')+'> التأثيرات الحركية</label><label class="field"><span>نمط الصوت</span><select data-mc-setting="profile">'+[['soft','Aurora · زجاجي ناعم'],['digital','Pulse · رقمي'],['minimal','Silent touch · خافت']].map(([k,v])=>'<option value="'+k+'" '+(prefs.profile===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label class="field"><span>مستوى الصوت <output id="mc-volume-label">'+prefs.volume+'%</output></span><input class="mc-range" type="range" min="0" max="100" value="'+prefs.volume+'" data-mc-setting="volume"></label><div class="wide mc-audio-grid">'+Object.entries(events).map(([k,v])=>'<div class="mini"><label class="check"><input type="checkbox" data-mc-event="'+k+'" '+(!prefs.muted.includes(k)?'checked':'')+'> '+v+'</label><button class="secondary" type="button" data-mc-preview="'+k+'">استماع</button></div>').join('')+'</div></div><p class="muted">تُحفظ خيارات التفاعل على جهازك. الأصوات تعمل بعد أول تفاعل مع الصفحة.</p></section>'}

/* V38 view-only organization and local table filters. */
function fold(title,nodes){
 const d=document.createElement('details');d.className='mc-fold';const s=document.createElement('summary');s.textContent=title;d.append(s);for(const n of nodes)d.append(n);return d;
}
function countUp(main){
 if(!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('privacy'))return;
 for(const n of main.querySelectorAll('.kpi .money')){
  const raw=n.textContent.trim(),m=raw.match(/^(−|-)?\$([\d,]+)\.(\d{2})$/);if(!m)continue;
  const cents=Number(m[2].replace(/,/g,''))*100+Number(m[3]);if(!Number.isSafeInteger(cents)||!cents)continue;
  const start=performance.now();function frame(t){if(!n.isConnected)return;if(document.body.classList.contains('privacy')||!prefs.motion){n.textContent=raw;return}const f=Math.min(1,(t-start)/300);n.textContent=f===1?raw:(m[1]||'')+'$'+(Math.round(cents*(1-(1-f)**3))/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});if(f<1)requestAnimationFrame(frame)}requestAnimationFrame(frame);
 }
}
function signaturePanels(main,page){
 const titleMap={'حالة الجرد':'review','آخر العمليات':'records','اتجاه صافي الربح':'chart','الأرباح والمصاريف حسب المصدر':'chart','ملخص حركة رأس المال':'summary','ملخص الأقسام':'summary','آخر تحديث':'meta','متابعة الإيداعات اليدوية':'review'};
 for(const panel of main.querySelectorAll('.panel')){const h=panel.querySelector(':scope > .panel-head h2');if(!h)continue;const title=h.textContent.trim();panel.dataset.signatureRole=titleMap[title]||(/سجل|كشف/.test(title)?'records':'default')}
}
function organize(main,page){
 main.dataset.section=page;
 document.body.dataset.section=page;
 styleNavigation();
 const insight=main.querySelector(':scope > .mc-insight');if(insight){const d=fold('تحليلات إضافية',[]);insight.before(d);d.append(insight)}
 if(page==='dashboard')orderDashboard(main);
 signaturePanels(main,page);
 const panels=[...main.querySelectorAll(':scope > .panel')];
 const secondary={
  dashboard:['ملخص حركة رأس المال','ملخص الأقسام','آخر تحديث'],
  capital:['سلامة السجلات المالية'],wallets:['الإيداعات غير المرتبطة بمحفظة معرّفة'],
  periods:['الفترات المستبعدة من العرض','الفترات المغلقة'],
  monthly:['التقارير المحفوظة']
 };
 for(const panel of panels){const title=panel.querySelector('.panel-head h2')?.textContent||'';
  if(title==='سلامة السجلات المالية'||(secondary[page]||[]).includes(title)){const d=fold(title,[]);panel.before(d);d.append(panel)}
  if(page==='deposit'&&title==='متابعة الإيداعات اليدوية'){const grid=main.querySelector(':scope > .mini-grid');if(grid)grid.after(panel);panel.classList.add('mc-pending')}
 }
 for(const bar of main.querySelectorAll('.actions')){
  if(bar.closest('td,form'))continue;bar.classList.add('mc-actionbar');
  const buttons=[...bar.querySelectorAll(':scope > button')];if(buttons.length<3)continue;
  const extras=buttons.filter(b=>!b.classList.contains('primary')&&/^(plus-(pick-all|pick-none|selection|omit|unomit|export-entries|columns|export-selected|print|custom-report|compare|batch)|csv|print|import|export|new)$/.test(b.dataset.action||'')&&(b.dataset.action!=='new'||['settlement','correction'].includes(b.dataset.id)));
  if(extras.length>1){const d=fold('أدوات إضافية',extras);d.classList.add('mc-tools');bar.append(d)}
 }
 if(page==='settings')organizeSettings(main);
 const more=[...main.querySelectorAll(':scope > .mc-fold')];if(more.length>1){const area=document.createElement('section');area.className='mc-more';const h=document.createElement('h2');h.textContent='التفاصيل والأدوات';area.append(h,...more);main.append(area)}
 labelCards(main);decorateTables(main);commandRibbon(main,page);countUp(main);
}

/* V42: keep dashboard and settings ordered by operational priority. */
function orderDashboard(main){
 const heading=title=>[...main.querySelectorAll(':scope > .panel')].find(p=>p.querySelector('.panel-head h2')?.textContent===title);
 const quick=main.querySelector(':scope > .owner-overview'),audit=heading('حالة الجرد'),latest=heading('آخر العمليات'),graphs=main.querySelector(':scope > .panels');
 if(quick&&audit)quick.after(audit);
 if(audit&&latest)audit.after(latest);
 const cards=main.querySelector('.kpis');
 if(cards&&graphs){
  const second=cards.querySelectorAll('.kpi-group-head')[1];
  cards.insertBefore(graphs,second||null);
 }
}
function organizeSettings(main){
 const sections=[...main.querySelectorAll(':scope > .panel')],title=p=>p.querySelector('.panel-head h2')?.textContent||'';
 const definitions=[['الحسابات والبيانات',['إعدادات الحساب','البيانات والنسخ الاحتياطية']],['المظهر والتنقل',['المظهر والواجهة','تخصيص لوحة التحكم','التحكم المتقدم بالعرض','التفاعل والصوت']]];
 const area=document.createElement('div');area.className='settings-workspace';
 const used=new Set();
 for(const [label,titles] of definitions){
  const group=document.createElement('section');group.className='settings-group';
  const h=document.createElement('h2');h.className='settings-group-title';h.textContent=label;group.append(h);
  for(const name of titles){const p=sections.find(x=>title(x)===name);if(!p)continue;used.add(p);const d=fold(name,[]);d.dataset.settingsPanel=name;d.append(p);d.open=name==='إعدادات الحساب';group.append(d)}
  if(group.childElementCount>1)area.append(group);
 }
 const remaining=sections.filter(p=>!used.has(p));
 if(remaining.length){const group=document.createElement('section');group.className='settings-group';const h=document.createElement('h2');h.className='settings-group-title';h.textContent='خيارات إضافية';group.append(h);for(const p of remaining){const d=fold(title(p)||'خيارات',[]);d.append(p);group.append(d)}area.append(group)}
 const tabs=document.createElement('div');tabs.className='settings-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','تصنيف الإعدادات');
 const panels=[...area.children],buttons=[];
 function activate(i){panels.forEach((p,j)=>{p.hidden=j!==i;buttons[j].setAttribute('aria-selected',String(j===i));buttons[j].tabIndex=j===i?0:-1});settingsTab=i;}
 panels.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='secondary';b.id='settings-tab-'+i;b.dataset.settingsTab=String(i);b.setAttribute('role','tab');b.setAttribute('aria-controls','settings-pane-'+i);b.textContent=p.querySelector('h2').textContent;p.id='settings-pane-'+i;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);b.onclick=()=>activate(i);b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?panels.length-1:(i+(e.key==='ArrowLeft'?1:-1)+panels.length)%panels.length;activate(j);buttons[j].focus()};buttons.push(b);tabs.append(b)});
 main.append(tabs,area);activate(Math.min(settingsTab,panels.length-1));
}
let settingsTab=0;
/* V42 navigation: one group definition in app.js, rendered without replacing handlers. */
const navOpen=new Map();
function styleNavigation(){
 const nav=document.getElementById('nav');if(!nav)return;
 const buttons=[...nav.querySelectorAll('button[data-nav]')];if(!buttons.length||nav.querySelector('.mc-nav-group'))return;
 const sections=[...nav.querySelectorAll('.nav-label[data-group]')].map(x=>({key:x.dataset.group,label:x.textContent,keys:buttons.filter(b=>b.dataset.group===x.dataset.group).map(b=>b.dataset.nav)}));
 const out=document.createDocumentFragment();
 for(const group of sections){
  const groupBox=document.createElement('section');groupBox.className=group.key==='home'?'nav-home':'mc-nav-group nav-flat-group';groupBox.dataset.group=group.key;
  const head=document.createElement('h2');head.className='nav-section-title';head.textContent=group.key==='home'?'نظرة عامة':group.label;groupBox.append(head);
  const sub=document.createElement('div');sub.className='nav-flat-items';
  for(const b of buttons.filter(x=>group.keys.includes(x.dataset.nav))){
   const name=b.textContent.trim();b.title=name;b.setAttribute('aria-label',name);
   const label=document.createElement('span');label.className='nav-item-label';label.textContent=name;
   const ic=b.querySelector('svg');b.replaceChildren(...(ic?[ic]:[]),label);
   if(b.classList.contains('active'))b.setAttribute('aria-current','page');
   sub.append(b);
  }
  groupBox.append(sub);out.append(groupBox);
 }
 nav.replaceChildren(out);setupNavSearch(nav);
}
function setupNavSearch(nav){
 const wrap=document.createElement('div');wrap.className='nav-search-wrap';
 const input=document.createElement('input');input.type='search';input.className='mc-nav-search';input.placeholder='ابحث في القائمة';input.setAttribute('aria-label','بحث عن قسم');
 wrap.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM16 16l5 5"/></svg>';wrap.append(input);nav.prepend(wrap);
 const norm=s=>s.trim().toLocaleLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064b-\u065f]/g,'');
 input.addEventListener('input',()=>{const q=norm(input.value);
  for(const b of nav.querySelectorAll('button[data-nav]'))b.hidden=!!q&&!norm(b.textContent).includes(q)&&!norm(b.closest('section')?.querySelector('h2')?.textContent||'').includes(q);
  for(const group of nav.querySelectorAll('section[data-group]'))group.hidden=!!q&&![...group.querySelectorAll('button[data-nav]')].some(b=>!b.hidden);
 });
 input.addEventListener('keydown',e=>{if(e.key==='Escape'){input.value='';input.dispatchEvent(new Event('input'));}if(e.key==='Enter'){const b=[...nav.querySelectorAll('button[data-nav]')].find(b=>!b.hidden);if(input.value.trim()&&b){e.preventDefault();b.click();}}});
}
/* V39 Windows command ribbon: move original commands, never financial handlers. */
function commandRibbon(main,page){
 if(page==='dashboard')return;
 const head=main.querySelector(':scope > .page-head');if(!head||head.querySelector('.mc-ribbon'))return;
 const ribbon=document.createElement('div');ribbon.className='mc-ribbon';ribbon.setAttribute('role','group');ribbon.setAttribute('aria-label','أوامر القسم');
 const primary=document.createElement('div');primary.className='mc-ribbon-primary';
 const more=document.createElement('details');more.className='mc-ribbon-more';
 const summary=document.createElement('summary');summary.textContent='⋯ المزيد';more.append(summary);
 const grid=document.createElement('div');grid.className='mc-ribbon-extra';more.append(grid);
 const eligible=b=>b.matches('button[data-action],button[data-nav]')&&!b.closest('form,table,.kpis,.note,.mc-insight')&&(!b.closest('details')||b.closest('details').classList.contains('mc-tools'));
 const buttons=[...main.querySelectorAll('.page-head .actions button,.period .actions button,.panel-head button,.panel .actions button')].filter(eligible);
 const rank=b=>{const k=b.dataset.action||'',id=b.dataset.id||'';if(page==='deposit'&&k==='v35-deposit-pending')return 1;if(b.closest('.page-head')&&b.classList.contains('primary'))return 0;if(k==='v35-deposit-register')return 2;if(k==='period')return 5;if(b.closest('.page-head'))return 3;if(b.classList.contains('primary'))return 4;if(k==='v35-section-sheet'||k==='import'||k==='v35-reconcile')return 6;if(k==='plus-selection'||k==='print')return 7;return 10;};
 buttons.sort((a,b)=>rank(a)-rank(b));
 const seen=new Set();
 let count=0;
 for(const b of buttons){
  const key=[b.dataset.action||'',b.dataset.nav||'',b.dataset.id||''].join('|');
  if(seen.has(key)){continue;}seen.add(key);
  b.classList.add('mc-command');b.title=b.textContent.trim();
  if(count<5&&(rank(b)<10||count===0)){primary.append(b);count++}else grid.append(b);
 }
 const search=main.querySelector('#tableSearch, .mc-table-tools input[type=search]');
 const table=main.querySelector('.table-wrap');
 const target=search||table||main.querySelector('form, .panel');
 if(target){
  const jump=document.createElement('button');jump.type='button';jump.className='quiet mc-command';jump.dataset.mcJump='1';jump.innerHTML=svg('view')+'<span>'+ (search?'بحث':table?'عرض السجل':'عرض التفاصيل')+'</span>';jump.addEventListener('click',()=>{for(let p=target.parentElement;p&&p!==main;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;target.scrollIntoView({block:'center',behavior:'auto'});if(search)search.focus({preventScroll:true})});primary.append(jump);
 }
 if(!primary.childElementCount){const jump=document.createElement('button');jump.type='button';jump.className='quiet mc-command';jump.textContent='عرض القسم';jump.onclick=()=>window.scrollTo(0,0);primary.append(jump);}
 for(const d of main.querySelectorAll('.mc-tools'))if(!d.querySelector('button'))d.remove();
 for(const bar of main.querySelectorAll('.actions'))if(!bar.childElementCount)bar.classList.add('mc-empty-actions');
 ribbon.append(primary);if(grid.childElementCount)ribbon.append(more);head.append(ribbon);head.classList.add('mc-ribbon-head');
 more.addEventListener('click',e=>{if(e.target.closest('button'))more.open=false});
 ribbon.addEventListener('keydown',e=>{if(e.key==='Escape'&&more.open){more.open=false;summary.focus()}});
}
function desktopMenu(){
 const b=document.getElementById('menu');if(!b)return;
 const mq=matchMedia('(min-width:901px)');
 function sync(){const hidden=mq.matches?document.body.classList.contains('mc-sidebar-hidden'):!document.body.classList.contains('drawer');b.setAttribute('aria-expanded',String(!hidden));b.setAttribute('aria-controls','sidebar');b.title=hidden?'إظهار القائمة الجانبية':'إخفاء القائمة الجانبية';}
 b.addEventListener('click',e=>{if(!mq.matches){queueMicrotask(sync);return;}e.preventDefault();e.stopImmediatePropagation();document.body.classList.toggle('mc-sidebar-hidden');document.body.classList.remove('drawer');document.getElementById('shade').hidden=true;sync();},true);
 mq.addEventListener?.('change',sync);new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});sync();
}

function depositStages(){
 const d=document.getElementById('modal');if(!d?.open)return;
 const title=d.querySelector('.modal-head h2')?.textContent||'';
 const step=title==='إضافة إيداع'?1:title==='مراجعة الإيداعات قبل الاعتماد'?2:0;
 if(!step||d.querySelector('.mc-steps'))return;
 const el=document.createElement('div');el.className='mc-steps';el.setAttribute('aria-label','مراحل تسجيل الإيداع');
 ['بيانات الإيداع','التأكيد','تم الاعتماد'].forEach((label,i)=>{const x=document.createElement('span');x.className=i+1===step?'active':i+1<step?'done':'';const n=document.createElement('b');n.textContent=i+1<step?'✓':String(i+1);x.append(n,document.createTextNode(label));if(i+1===step)x.setAttribute('aria-current','step');el.append(x)});d.querySelector('.modal-body')?.prepend(el);
}
function installSort(wrap,rows){
 const tbody=wrap.querySelector('tbody'),headers=[...wrap.querySelectorAll('thead th')];if(!tbody||!headers.length)return;
 const value=(row,i)=>{const t=row.cells[i]?.textContent.trim()||'',n=t.replace(/[,$\s]/g,'').replace('−','-');return /^-?\d+(\.\d+)?$/.test(n)?Number(n):t};
 headers.forEach((h,i)=>{if(!h.textContent.trim()||h.querySelector('input,button')||rows.some(r=>r.cells[i]?.querySelector('button,input,select')))return;const b=document.createElement('button');b.type='button';b.className='smart-sort';b.textContent=h.textContent+' ↕';b.setAttribute('aria-label','فرز حسب '+h.textContent);h.replaceChildren(b);let dir=1;b.onclick=()=>{if(document.body.classList.contains('privacy')&&rows.some(r=>r.cells[i]?.querySelector('.money')))return;for(const other of headers)other.removeAttribute('aria-sort');h.setAttribute('aria-sort',dir===1?'ascending':'descending');const sorted=rows.slice().sort((x,y)=>{const a=value(x,i),b=value(y,i);return dir*(typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'ar',{numeric:true}))});for(const r of sorted)tbody.append(r);dir=-dir}});
}
function labelCards(root){for(const t of root.querySelectorAll('.premium-records table:not([data-card-labels])')){t.dataset.cardLabels='1';const heads=[...t.querySelectorAll('thead th')].map(h=>h.textContent.trim());for(const row of t.querySelectorAll('tbody tr'))[...row.cells].forEach((c,i)=>c.dataset.label=heads[i]||'الإجراء')}}
function decorateTables(root){
 for(const wrap of root.querySelectorAll('.table-wrap:not([data-mc-filtered])')){
  if(wrap.closest('form,#entryList,#pendingBody,#depositRegisterRows')||wrap.querySelector('select,textarea,input:not([type=checkbox])'))continue;
  const rows=[...wrap.querySelectorAll('tbody > tr')];if(rows.length<2)continue;installSort(wrap,rows);
  wrap.dataset.mcFiltered='1';const bar=document.createElement('div');bar.className='mc-table-tools';const input=document.createElement('input');input.type='search';input.placeholder='بحث ضمن هذا الجدول';input.setAttribute('aria-label','بحث ضمن هذا الجدول');const count=document.createElement('small');const clear=document.createElement('button');clear.type='button';clear.className='quiet';clear.textContent='مسح البحث';
  const update=()=>{const query=input.value.trim().toLocaleLowerCase();let shown=0;for(const r of rows){const visible=!query||r.textContent.toLocaleLowerCase().includes(query);r.classList.toggle('mc-row-filtered',!visible);if(visible)shown++;}count.textContent=shown+' / '+rows.length+' سجل · العرض فقط (لا يغيّر التصدير أو التحديد)';};input.addEventListener('input',update);clear.onclick=()=>{input.value='';update();input.focus()};bar.append(input,count,clear);wrap.before(bar);update();
 }
}
function ripple(e){
 if(!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const b=e.target.closest('button');if(!b||b.disabled||b.closest('.brand'))return;
 const rect=b.getBoundingClientRect(),size=Math.max(rect.width,rect.height)*2;if(!size)return;
 const r=document.createElement('i');r.className='mc-ripple';r.setAttribute('aria-hidden','true');Object.assign(r.style,{width:size+'px',height:size+'px',left:(e.clientX-rect.left-size/2)+'px',top:(e.clientY-rect.top-size/2)+'px'});b.classList.add('mc-ripple-host');b.append(r);r.addEventListener('animationend',()=>r.remove(),{once:true});setTimeout(()=>r.remove(),650);
}

function init(){
 // Replay the first entrance once the daily greeting releases the dashboard.
 document.getElementById('mcStart')?.addEventListener('close',enter,{once:true});

 if(!Array.isArray(prefs.muted))prefs.muted=[];prefs.volume=Math.max(0,Math.min(100,Number(prefs.volume)||0));apply();save();decorate();desktopMenu();document.addEventListener('pointerdown',e=>{ripple(e);if(e.pointerType==='touch'&&!e.target.closest('button,summary'))play('touch')},{passive:true});document.addEventListener('focusin',e=>{if(e.target.matches('input:not([type=checkbox]):not([type=radio]),textarea,select'))play('field')});document.addEventListener('click',e=>{if(e.target.closest('summary'))play('toggle')},true);
 observer=new MutationObserver(rs=>{if(rs.some(r=>r.addedNodes.length)){decorate();const entry=document.getElementById('entryList');if(entry)labelCards(entry);const modal=document.getElementById('modal');if(modal?.open){decorateTables(modal);depositStages()}}});observer.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='mc-sound-toggle'){prefs.sound=!prefs.sound;save();apply();const x=document.querySelector('[data-mc-setting=sound]');if(x)x.checked=prefs.sound;if(prefs.sound)play('tap',true);return}
 if(b.dataset.mcPreview){play(b.dataset.mcPreview,true);return}
 const k=kind(b);if(k)play(k,false,b.dataset.action||b.dataset.nav||b.id||'');if(prefs.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!b.classList.contains('brand')){b.classList.remove('mc-pulse');void b.offsetWidth;b.classList.add('mc-pulse');b.addEventListener('animationend',()=>b.classList.remove('mc-pulse'),{once:true});}
 },true);
 document.addEventListener('change',e=>{const x=e.target,k=x.dataset.mcSetting;if(k){prefs[k]=x.type==='checkbox'?x.checked:x.type==='range'?Number(x.value):x.value;save();apply();if(k!=='motion'&&prefs.sound)play('select');return}if(x.dataset.mcEvent){const s=new Set(prefs.muted);x.checked?s.delete(x.dataset.mcEvent):s.add(x.dataset.mcEvent);prefs.muted=[...s];save();if(x.checked)play(x.dataset.mcEvent);return}if(x.matches('select,input[type=checkbox],input[type=radio],input[type=date]'))play('select')},true);
 document.addEventListener('input',e=>{const x=e.target;if(x.dataset.mcSetting==='volume'){prefs.volume=Number(x.value);const l=document.getElementById('mc-volume-label');if(l)l.textContent=prefs.volume+'%';save()}},true);
}
window.MCStudio={play,enter,panel,apply,init,organize};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
