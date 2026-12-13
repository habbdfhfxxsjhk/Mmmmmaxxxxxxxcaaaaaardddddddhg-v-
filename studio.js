/* Original synthesized UI sound cues. Local preferences; no external audio. */
(function(){
'use strict';
const KEY='mc_finance_studio_v37',defaults={sound:true,volume:75,motion:true,profile:'soft',muted:[]};
let prefs={...defaults},ctx=null,last=0,observer;
try{const old=JSON.parse(localStorage.getItem(KEY)||'{}');prefs={...defaults,...old};if(!old.volumeV38&&old.volume===32)prefs.volume=75;prefs.volumeV38=true}catch{}
const profiles=['soft','digital','minimal'],events={tap:'ضغط الأزرار',navigate:'التنقل بين الأقسام',open:'فتح النوافذ',close:'إغلاق وإلغاء',review:'طلب التأكيد',confirm:'اعتماد ناجح',success:'الحفظ والنجاح',error:'خطأ أو رفض',select:'تغيير الاختيارات',delete:'حذف أو عكس',export:'تنزيل وتصدير'};
const sequences={tap:[[520,.035]],navigate:[[392,.045],[587,.055]],open:[[330,.04],[495,.065]],close:[[495,.045],[330,.06]],review:[[440,.07],[440,.055]],confirm:[[523,.07],[659,.07],[784,.12]],success:[[523,.055],[698,.095]],error:[[220,.09],[165,.13]],select:[[660,.035]],delete:[[330,.055],[247,.09]],export:[[392,.05],[523,.05],[659,.08]]};
const paths={add:'M12 5v14M5 12h14',check:'m5 12 4 4L19 6',delete:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5',export:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',edit:'m15 5 4 4M4 20l5-1L21 7l-4-4L5 15Z',view:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',calendar:'M4 6h16v14H4zM8 3v6m8-6v6M4 11h16',arrow:'M19 12H5m6-6-6 6 6 6',gear:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3m0 14v3M2 12h3m14 0h3',sound:'M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6'};
function svg(k){return '<svg class="mc-btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}}
function apply(){document.documentElement.dataset.motion=prefs.motion?'on':'off';const b=document.getElementById('mc-sound-toggle');if(b){b.setAttribute('aria-pressed',String(!!prefs.sound));b.setAttribute('title',prefs.sound?'كتم الأصوات':'تشغيل الأصوات');b.setAttribute('aria-label',b.title);b.innerHTML=svg(prefs.sound?'sound':'mute')}}
function audio(){if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A()}return ctx}
function play(kind,force=false){
 if(!force&&(!prefs.sound||prefs.muted.includes(kind)))return;
 const now=performance.now();if(!force&&kind==='tap'&&now-last<45)return;last=now;
 try{const c=audio();if(!c)return;const perform=()=>{if(c.state!=='running')return;const v=Math.max(0,Math.min(1,Number(prefs.volume)/100));if(v===0)return;let t=c.currentTime+.005;for(const [hz,d] of sequences[kind]||sequences.tap){const o=c.createOscillator(),g=c.createGain(),profile=profiles.includes(prefs.profile)?prefs.profile:'soft';o.type=profile==='digital'?'triangle':'sine';o.frequency.value=hz*(profile==='minimal'?.78:1);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0001,v*.32),t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d+.025);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.03);t+=d+.022}};
 if(c.state==='suspended')c.resume().then(perform).catch(()=>{});else perform()}catch{}
}
function kind(b){const a=b.dataset.action||'',t=b.textContent.trim();if(b.hasAttribute('data-yes'))return null;if(b.hasAttribute('data-no')||a==='close')return 'close';if(b.dataset.nav||b.id==='menu')return 'navigate';if(/remove|delete|void|reverse|reject|waive/.test(a)||/حذف|عكس|إلغاء العملية/.test(t))return 'delete';if(/export|download|print|backup|csv/.test(a)||/تصدير|طباعة|تنزيل/.test(t))return 'export';if(b.type==='submit'||/confirm|seal|approve/.test(a))return 'review';if(/new|detail|wallet|deposit|partner|quick|edit|form/.test(a))return 'open';return 'tap'}
function iconKind(b){const a=b.dataset.action||'',t=b.textContent.trim();if(b.hasAttribute('data-yes')||/تأكيد|اعتماد|حفظ/.test(t))return 'check';if(b.hasAttribute('data-no')||/إلغاء|إغلاق/.test(t))return null;if(/remove|delete|void|reject|reverse/.test(a)||/حذف|عكس/.test(t))return 'delete';if(/export|download|print|backup|csv/.test(a)||/تصدير|طباعة|تنزيل/.test(t))return 'export';if(/edit/.test(a)||/تعديل/.test(t))return 'edit';if(/new|create|quick/.test(a)||/إضافة|عملية جديدة/.test(t))return 'add';if(/period|date/.test(a)||/الفترة/.test(t))return 'calendar';if(/detail|view|statement/.test(a)||/عرض|كشف|تفاصيل/.test(t))return 'view';return null}
function decorate(root=document){for(const b of root.querySelectorAll('button:not([data-studio-icon])')){if(b.querySelector('svg')||b.id==='mc-sound-toggle'||b.closest('#nav')||b.classList.contains('kpi')||b.classList.contains('brand'))continue;b.dataset.studioIcon='1';const k=iconKind(b);if(k){const label=document.createElement('span');while(b.firstChild)label.append(b.firstChild);b.insertAdjacentHTML('beforeend',svg(k));b.append(label)}}}
function enter(){const m=document.getElementById('main');if(!m||!prefs.motion)return;m.classList.remove('mc-page-enter');void m.offsetWidth;m.classList.add('mc-page-enter')}
function panel(){return '<section class="panel"><div class="panel-head"><h2>التفاعل والصوت</h2></div><div class="form"><label class="check"><input type="checkbox" data-mc-setting="sound" '+(prefs.sound?'checked':'')+'> الأصوات التفاعلية</label><label class="check"><input type="checkbox" data-mc-setting="motion" '+(prefs.motion?'checked':'')+'> التأثيرات الحركية</label><label class="field"><span>نمط الصوت</span><select data-mc-setting="profile">'+[['soft','هادئ'],['digital','رقمي'],['minimal','مختصر']].map(([k,v])=>'<option value="'+k+'" '+(prefs.profile===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label class="field"><span>مستوى الصوت <output id="mc-volume-label">'+prefs.volume+'%</output></span><input class="mc-range" type="range" min="0" max="100" value="'+prefs.volume+'" data-mc-setting="volume"></label><div class="wide mc-audio-grid">'+Object.entries(events).map(([k,v])=>'<div class="mini"><label class="check"><input type="checkbox" data-mc-event="'+k+'" '+(!prefs.muted.includes(k)?'checked':'')+'> '+v+'</label><button class="secondary" type="button" data-mc-preview="'+k+'">استماع</button></div>').join('')+'</div></div><p class="muted">تُحفظ خيارات التفاعل على جهازك. الأصوات تعمل بعد أول تفاعل مع الصفحة.</p></section>'}

/* V38 view-only organization and local table filters. */
function organize(main,page){
 main.dataset.section=page;
 const panels=[...main.querySelectorAll(':scope > .panel, :scope > .panels > .panel')];
 const head=main.querySelector(':scope > .page-head');
 if(head&&panels.length>1){
  const wrap=document.createElement('div');wrap.className='mc-jump';const label=document.createElement('label');label.textContent='انتقال داخل القسم';const sel=document.createElement('select');sel.setAttribute('aria-label','انتقال داخل القسم');sel.className='mc-jump-select';sel.add(new Option('اختر جزءاً من القسم',''));
  panels.forEach((p,i)=>{p.id='mc-section-'+i;const t=p.querySelector('.panel-head h2')?.textContent;if(t)sel.add(new Option(t,p.id));});
  sel.onchange=()=>{const target=document.getElementById(sel.value);if(target){target.scrollIntoView({block:'start',behavior:prefs.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'});target.classList.remove('mc-highlight');void target.offsetWidth;target.classList.add('mc-highlight');target.addEventListener('animationend',()=>target.classList.remove('mc-highlight'),{once:true})}sel.value='';};
  label.append(sel);wrap.append(label);head.append(wrap);
 }
 for(const bar of main.querySelectorAll('.actions')){if(bar.closest('td,form'))continue;bar.classList.add('mc-actionbar');for(const b of bar.querySelectorAll(':scope > button')){const a=b.dataset.action||'';b.dataset.intent=/delete|void|remove|reject|reverse|waive|omit/.test(a)?'destructive':/export|csv|print|backup/.test(a)?'export':/pick|selection|columns|unomit|settled/.test(a)?'view':b.classList.contains('primary')?'primary':'normal';}}
 decorateTables(main);
}
function decorateTables(root){
 for(const wrap of root.querySelectorAll('.table-wrap:not([data-mc-filtered])')){
  if(wrap.closest('form,#entryList,#pendingBody,#depositRegisterRows')||wrap.querySelector('input,select,textarea'))continue;
  const rows=[...wrap.querySelectorAll('tbody > tr')];if(rows.length<8)continue;
  wrap.dataset.mcFiltered='1';const bar=document.createElement('div');bar.className='mc-table-tools';const input=document.createElement('input');input.type='search';input.placeholder='بحث ضمن هذا الجدول';input.setAttribute('aria-label','بحث ضمن هذا الجدول');const count=document.createElement('small');const clear=document.createElement('button');clear.type='button';clear.className='quiet';clear.textContent='مسح البحث';
  const update=()=>{const query=input.value.trim().toLocaleLowerCase();let shown=0;for(const r of rows){const visible=!query||r.textContent.toLocaleLowerCase().includes(query);r.classList.toggle('mc-row-filtered',!visible);if(visible)shown++;}count.textContent=shown+' / '+rows.length+' سجل · العرض فقط';};input.addEventListener('input',update);clear.onclick=()=>{input.value='';update();input.focus()};bar.append(input,count,clear);wrap.before(bar);update();
 }
}
function ripple(e){
 if(!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const b=e.target.closest('button');if(!b||b.disabled||b.closest('.brand'))return;
 const rect=b.getBoundingClientRect(),size=Math.max(rect.width,rect.height)*2;if(!size)return;
 const r=document.createElement('i');r.className='mc-ripple';r.setAttribute('aria-hidden','true');Object.assign(r.style,{width:size+'px',height:size+'px',left:(e.clientX-rect.left-size/2)+'px',top:(e.clientY-rect.top-size/2)+'px'});b.classList.add('mc-ripple-host');b.append(r);r.addEventListener('animationend',()=>r.remove(),{once:true});setTimeout(()=>r.remove(),650);
}

function init(){
 if(!Array.isArray(prefs.muted))prefs.muted=[];prefs.volume=Math.max(0,Math.min(100,Number(prefs.volume)||0));apply();save();decorate();document.addEventListener('pointerdown',ripple,{passive:true});
 observer=new MutationObserver(rs=>{if(rs.some(r=>r.addedNodes.length)){decorate();const modal=document.getElementById('modal');if(modal?.open)decorateTables(modal)}});observer.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='mc-sound-toggle'){prefs.sound=!prefs.sound;save();apply();const x=document.querySelector('[data-mc-setting=sound]');if(x)x.checked=prefs.sound;if(prefs.sound)play('tap',true);return}
 if(b.dataset.mcPreview){play(b.dataset.mcPreview,true);return}
 const k=kind(b);if(k)play(k);if(prefs.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!b.classList.contains('brand')){b.classList.remove('mc-pulse');void b.offsetWidth;b.classList.add('mc-pulse');b.addEventListener('animationend',()=>b.classList.remove('mc-pulse'),{once:true});}
 },true);
 document.addEventListener('change',e=>{const x=e.target,k=x.dataset.mcSetting;if(k){prefs[k]=x.type==='checkbox'?x.checked:x.type==='range'?Number(x.value):x.value;save();apply();if(k!=='motion'&&prefs.sound)play('select');return}if(x.dataset.mcEvent){const s=new Set(prefs.muted);x.checked?s.delete(x.dataset.mcEvent):s.add(x.dataset.mcEvent);prefs.muted=[...s];save();if(x.checked)play(x.dataset.mcEvent);return}if(x.matches('select,input[type=checkbox],input[type=radio],input[type=date]'))play('select')},true);
 document.addEventListener('input',e=>{const x=e.target;if(x.dataset.mcSetting==='volume'){prefs.volume=Number(x.value);const l=document.getElementById('mc-volume-label');if(l)l.textContent=prefs.volume+'%';save()}},true);
}
window.MCStudio={play,enter,panel,apply,init,organize};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
