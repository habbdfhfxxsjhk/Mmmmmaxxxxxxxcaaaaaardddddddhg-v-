(()=>{
const lines=[
'خسارة اليوم درس','بكرا بإيدك','كمّل يا حمزة',
'تعبك إلو معنى','خطوة بتفتح طريق','بلّش بأصغر خطوة',
'راجع غلطتك','غيّر طريقتك','جرّب من جديد',
'حلمك بيستاهل','خد نفس','وارجع أقوى',
'تذكّر ليش بلّشت','ركّز عاللي بإيدك','اليوم فرصة جديدة',
'الربح بده صبر','الدقّة بتحمي تعبك','احسبها وكمّل',
'وقعت مبارح؟','قوم اليوم','وابني على خبرتك',
'التعب مو فشل','ارتاح شوي','وارجع بهدوء',
'ألف محاولة؟','تعلّمت ألف درس','جرّبها بطريقة أذكى',
'مشروعك عم يكبر','كل زبون مهم','اكسب ثقته اليوم',
'كلنا منغلط','الشطارة نتعلّم','ونختار أحسن',
'يوم صعب بيمرّ','خبرتك بتبقى','كمّل بثقة',
'ما تستعجل النتيجة','أتقن خطوة اليوم','وبكرا كفّي',
'إلك حق تحلم','وإلك قدرة تبني','بلّش هلّق',
'خسارتك مو قيمتك','أنت أكبر منها','ابدأ صفحة جديدة'
];
const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Damascus'}).format(new Date());
const seenKey='mc_finance_welcome_day';
try{if(localStorage.getItem(seenKey)===date)return}catch{}
const start=3*(Date.parse(date)/86400000%(lines.length/3));
const d=document.createElement('dialog');
d.id='mcStart';
d.innerHTML='<small dir="ltr">MAX CARD</small><strong></strong><div dir="ltr">● ● ●</div><button type="button">تخطّي</button>';
document.body.append(d);
let i=0,t;
function next(){
 if(i===3){d.close();return}
 d.querySelector('strong').textContent=lines[start+i++];
 d.querySelector('div').textContent='● '.repeat(i)+'○ '.repeat(3-i);
 t=setTimeout(next,1000);
}
d.onclose=()=>{clearTimeout(t);d.remove()};
d.querySelector('button').onclick=()=>d.close();
function open(){if(document.hidden)return;document.removeEventListener('visibilitychange',open);d.showModal();try{localStorage.setItem(seenKey,date)}catch{}next()}
document.addEventListener('visibilitychange',open);open();
})();
