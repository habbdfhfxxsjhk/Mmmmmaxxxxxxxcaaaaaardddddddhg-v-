'use strict';
const E=require('../accounting.js'),assert=require('node:assert/strict');
const day='2025-01-01',s=E.makeState(day);assert.equal(E.partnership,undefined);assert.equal(E.partnerSources,undefined);
const e=E.addEntry(s,'capital',day,{amount:20,note:'historical capital contribution'});e.data.partner={index:0,type:'contribution'};s.settings.partnership={start:day,names:['A','B'],visible:true,versions:[{date:day,capital:5000,profit:5000,expense:5000,loss:5000}],transfers:[]};
assert.equal(E.capitalAsOf(s,day),17000);assert.ok(E.verify(s));const next=structuredClone(s);E.addEntry(next,'charge',day,{sales:30,cost:20});assert.equal(E.capitalAsOf(next,day),18000);assert.ok(E.preserveClosed(s,next));
const bad=structuredClone(s);delete bad.settings.partnership;assert.throws(()=>E.preserveClosed(s,bad));const edit=structuredClone(s);edit.entries[0].data.note='changed';assert.throws(()=>E.preserveClosed(s,edit));
const clean=E.makeState(day),attempt=structuredClone(clean);attempt.settings.partnership=s.settings.partnership;assert.throws(()=>E.preserveClosed(clean,attempt));
const closed=E.seal(next,day,day);assert.equal(closed.partnership,undefined);assert.equal(closed.closingCapitalCents,18000);
console.log('V40 single-owner and historical-data protection checks passed');
