/* MAX CARD FINANCE V47 — isolated local workspace. */
(function(root){
'use strict';
const E=typeof module!=='undefined'&&module.exports?require('./accounting.js'):root.MCFinance;
const KEY='mc_finance_v47_workspace',PREF='mc_finance_v47_preferences',STUDIO='mc_finance_v47_studio';
const active=new Set([KEY,PREF,STUDIO]);
function purgeLegacy(storage){
 const removed=[];
 for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k&&/^mc_finance_/i.test(k)&&!active.has(k))removed.push(k)}
 for(const k of removed)storage.removeItem(k);
 return removed;
}
function create(){const s=E.makeState();s.startingCapitalCents=0;s.settings.defaultSiteFee=0;s.settings.salaryProfitPct=0;s.settings.workspaceGeneration=47;return s}
function verify(s){
 E.verify(s);
 if(s.settings.workspaceGeneration!==47)throw Error('هذه نسخة من إصدار سابق؛ مساحة V47 لا تستورد البيانات القديمة');
 if('partnership' in s.settings||s.entries.some(e=>e.data?.partner)||s.cycles.some(c=>'partnership' in c))throw Error('النسخة تحتوي على بيانات توزيع قديمة غير مدعومة');
 return true;
}
function read(storage){
 purgeLegacy(storage);
 const raw=storage.getItem(KEY),state=raw===null?create():JSON.parse(raw);
 verify(state);return {raw,state};
}
function save(storage,expected,next){
 if(storage.getItem(KEY)!==expected)throw Error('تغيرت السجلات في تبويب آخر؛ حدّث الصفحة أولاً');
 verify(next);const raw=JSON.stringify(next);storage.setItem(KEY,raw);return raw;
}
function csvCell(value){
 const x=String(value??'');
 const unsafe=typeof value!=='number'&&/^(?:[\s\u0000-\u001f\ufeff]*[=+@-]|[\t\r\n])/.test(x);
 return '"'+(unsafe?"'"+x:x).replace(/"/g,'""')+'"';
}
const api={KEY,PREF,STUDIO,purgeLegacy,create,verify,read,save,csvCell};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MCWorkspace=api;
})(typeof window!=='undefined'?window:globalThis);
