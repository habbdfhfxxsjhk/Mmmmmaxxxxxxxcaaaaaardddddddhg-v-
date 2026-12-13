'use strict';
const assert=require('node:assert/strict');
const E=require('../accounting.js');require('../reconciliation.js');require('../deposit-register.js');
const day=E.localToday(),s=E.makeState(day),D=E.depositRegister,R=E.reconciliation;
const q={date:day,time:"12:31",reference:"000123",wallet:"Sham",method:"sham_syp",original:"130000",siteRate:"13000",buyRate:"12500",transferFee:"0.10",currency:"SYP"};
const record=D.register(s,[q])[0];
assert.equal(E.capitalAsOf(s,day),15000);
assert.ok(E.verify(s));
assert.throws(()=>D.register(s,[q]));
assert.throws(()=>E.seal(s,day,day));
const before=structuredClone(s),entry=D.confirm(s,record.id,"receipt 123");
assert.equal(entry.data.operationReference,"000123");
assert.equal(E.capitalAsOf(s,day),15030);
assert.ok(E.verify(s));assert.ok(E.preserveClosed(before,s));assert.throws(()=>D.confirm(s,record.id,"again"));
assert.ok(R.auditLedger(s,day).ok);
const rejected=D.register(s,[{...q,reference:"002"}])[0];D.reject(s,rejected.id,"not received");
assert.ok(E.verify(s));
E.partnership.configure(s,{date:day,first:"A",second:"B",capital:60,profit:70,expense:50,loss:40});
E.addEntry(s,"expense",day,{amount:"1.01",category:"x"});
const statement=R.partnerStatement(s,day,day);
assert.equal(statement.difference,0);
assert.equal(statement.accounts[0].expense+statement.accounts[1].expense,-101);
const debt=E.addDebt(s,"receivable",day,{amount:"10",name:"x"});
assert.equal(R.bridge(s,day).receivableBridgeCents,1000);
E.repayDebt(s,debt.id,day,"2");assert.equal(R.bridge(s,day).receivableBridgeCents,800);
assert.ok(R.auditLedger(s,day).ok);
const capital=R.bridge(s,day).targetCents,row={name:"cash",kind:"asset",currency:"USD",reference:"ledger",rate:"1",expected:(capital/100).toFixed(2),actual:(capital/100).toFixed(2)};
assert.ok(R.inspect(s,day,[row]).matched);
assert.ok(!R.calculate([{name:"Sham",kind:"asset",currency:"SYP",reference:"statement",rate:"13000",expected:"1300000",actual:"1300001"}],10000).matched);
R.save(s,day,[row],"");assert.ok(E.verify(s));const c=E.seal(s,day,day);assert.ok(c.reconciliationV35.matched);assert.ok(E.verify(s));
console.log('V35 integration checks passed');

// Individual sequential entry: a register + confirmation is one atomic UI commit.
const next=E.makeState(day);
for(let i=1;i<=4;i++){
 const before=structuredClone(next),r=D.register(next,[{...q,reference:'00'+i}])[0];
 D.confirm(next,r.id,'receipt '+i);
 assert.ok(E.verify(next));assert.ok(E.preserveClosed(before,next));
 assert.equal(E.capitalAsOf(next,day),15000+i*30);
}
assert.ok(R.auditLedger(next,day).ok);
