const assert=require('node:assert/strict');
const E=require('../accounting.js');
function fresh(){const s=E.makeState('2026-12-03');s.entries=[];s.movements=[];s.debts=[];s.audit=[];s.cycles=[];return s}
let checks=0;function test(label,fn){try{fn();checks++;console.log('PASS',label)}catch(e){console.error('FAIL',label);throw e}}
const D='2026-12-02';
test('opening capital $150',()=>{let s=fresh();assert.equal(E.capitalAsOf(s),15000)});
test('charge profit exact cents',()=>{let s=fresh();E.addEntry(s,'charge',D,{cost:87.65,sales:100.25});assert.equal(E.ledger(s).profitCents,1260);assert.equal(E.capitalAsOf(s),16260)});
test('negative charge profit',()=>{let s=fresh();E.addEntry(s,'charge',D,{cost:20,sales:15});assert.equal(E.ledger(s).profitCents,-500)});
test('salary: provider is informational, $100 site 7% minus $2 Sham => $5 net',()=>{let s=fresh();const a=E.addEntry(s,'salary',D,{total:100,providerPct:3,profitPct:7,sham:2});assert.equal(a.profitCents,500);assert.equal(a.data.providerFeeCents,300);assert.equal(a.data.siteFeeCents,700);assert.equal(a.data.shamCents,200);assert.equal(E.capitalAsOf(s),15500);assert.equal(a.data.calculationVersion,2)});
test('salary Sham Cash USD fee is fixed dollars not percentage',()=>{let s=fresh();E.addEntry(s,'salary',D,{total:100,providerPct:3,profitPct:7,sham:3});assert.equal(E.ledger(s).profitCents,400);assert.equal(E.capitalAsOf(s),15400)});
test('salary rejects missing and invalid percentages',()=>{let s=fresh();for(const fields of [{total:100,providerPct:101,profitPct:7,sham:2},{total:100,providerPct:3,profitPct:-1,sham:2},{total:100,providerPct:'',profitPct:7,sham:2},{total:100,providerPct:3,profitPct:7,sham:-1}])assert.throws(()=>E.addEntry(s,'salary',D,fields));assert.equal(s.entries.length,0)});
test('salary negative net is recorded as financial loss',()=>{let s=fresh();let r=E.addEntry(s,'salary',D,{total:200,providerPct:8,profitPct:1,sham:4});assert.equal(r.profitCents,-200);assert.equal(E.capitalAsOf(s),14800)});
test('salary each fee leg is rounded to cents before calculating net',()=>{let s=fresh();let r=E.addEntry(s,'salary',D,{total:11.13,providerPct:2.5,profitPct:7.5,sham:0.01});assert.equal(r.data.providerFeeCents,28);assert.equal(r.data.siteFeeCents,83);assert.equal(r.profitCents,82)});
test('salary zero commission with positive payout',()=>{let s=fresh();let r=E.addEntry(s,'salary',D,{total:100,providerPct:0,profitPct:1,sham:0});assert.equal(r.profitCents,100)});
test('salary correction preserves history and updates exact net',()=>{let s=fresh();let r=E.addEntry(s,'salary',D,{total:100,providerPct:3,profitPct:7,sham:2});let u=E.replaceEntry(s,r.id,D,{total:100,providerPct:2,profitPct:9,sham:1});assert.equal(u.profitCents,800);assert.equal(E.ledger(s).profitCents,800);assert(s.audit.some(e=>e.action==='revise'&&e.before&&e.after))});
test('salary older persisted entries remain accepted',()=>{let s=fresh();let r=E.addEntry(s,'charge',D,{sales:4,cost:2});r.kind='salary';r.data={totalCents:10000,providerCents:9600,ownerCents:400,shamCents:200};assert(E.validateImport(s));assert.equal(r.data.providerPct,undefined)});
test('Syriatel SYP exchange spread',()=>{const r=E.calculateDeposit({method:'syriatel',original:100000,siteRate:10000,buyRate:9000});assert.equal(r.data.equivalentCents,1000);assert.equal(r.profitCents,111)});
test('Sham Cash SYP exchange spread',()=>{const r=E.calculateDeposit({method:'sham_syp',original:100000,siteRate:10000,buyRate:9000});assert.equal(r.profitCents,111)});
test('Sham Cash USD commission with USDT premium',()=>{const r=E.calculateDeposit({method:'sham_usd',original:100,siteFee:5,providerFee:2,usdtBuyRate:1.01});assert.equal(r.profitCents,200)});
test('USDT percent',()=>{const r=E.calculateDeposit({method:'usdt',original:50,siteFee:3,providerFee:1});assert.equal(r.profitCents,100)});
test('custom currency exchange',()=>{const r=E.calculateDeposit({method:'other',currency:'JOD',mode:'exchange',original:100,siteRate:1.5,buyRate:1.25});assert.equal(r.profitCents,1333)});
test('custom currency percent',()=>{const r=E.calculateDeposit({method:'other',currency:'IQD',mode:'percent',original:1000,conversionRate:100,siteFee:3,providerFee:1});assert.equal(r.profitCents,20)});
test('deposit negative profit',()=>{const r=E.calculateDeposit({method:'usdt',original:100,siteFee:1,providerFee:3});assert.equal(r.profitCents,-200)});
test('expense is negative in profit and capital',()=>{const s=fresh();E.addEntry(s,'expense',D,{amount:12,category:'استضافة'});assert.equal(E.ledger(s).profitCents,-1200);assert.equal(E.capitalAsOf(s),13800)});
test('receivable creation does not affect capital',()=>{const s=fresh();E.addDebt(s,'receivable',D,{name:'علي',amount:5});assert.equal(E.capitalAsOf(s),15000)});
test('receivable $5 paid $4 leaves $1 and adds $4 capital not profit',()=>{const s=fresh();const d=E.addDebt(s,'receivable',D,{name:'علي',amount:5});E.repayDebt(s,d.id,D,4);assert.equal(E.remainingDebt(d),100);assert.equal(E.capitalAsOf(s),15400);assert.equal(E.ledger(s).profitCents,0)});
test('receivable waived $1 closes with no capital impact',()=>{const s=fresh();const d=E.addDebt(s,'receivable',D,{name:'علي',amount:5});E.repayDebt(s,d.id,D,4);E.waiveDebt(s,d.id,D,1);assert.equal(E.remainingDebt(d),0);assert.equal(E.capitalAsOf(s),15400)});
test('payable $60 deducted on creation and not twice on $40 repayment',()=>{const s=fresh();const d=E.addDebt(s,'payable',D,{name:'اشتراك',amount:60});assert.equal(E.capitalAsOf(s),9000);E.repayDebt(s,d.id,D,40);assert.equal(E.capitalAsOf(s),9000);assert.equal(E.remainingDebt(d),2000)});
test('repayment cannot exceed debt',()=>{const s=fresh();const d=E.addDebt(s,'receivable',D,{name:'علي',amount:5});assert.throws(()=>E.repayDebt(s,d.id,D,6));assert.equal(d.payments.length,0)});
test('entry correction documents before and after and fixes financial totals',()=>{const s=fresh();const r=E.addEntry(s,'deposit',D,{method:'usdt',original:50,siteFee:3,providerFee:1});E.replaceEntry(s,r.id,D,{method:'usdt',original:50,siteFee:5,providerFee:1});assert.equal(E.ledger(s).profitCents,200);assert(s.audit.some(x=>x.action==='revise'&&x.before&&x.after));assert.equal(E.entriesIn(s).length,1)});
test('void entry retains history without financial effect',()=>{const s=fresh();const r=E.addEntry(s,'charge',D,{sales:20,cost:10});E.voidEntry(s,r.id);assert.equal(E.ledger(s).profitCents,0);assert(s.audit.some(x=>x.action==='void'))});
test('dates ranges respect exact month',()=>{const s=fresh();E.addEntry(s,'charge','2026-11-02',{sales:12,cost:10});E.addEntry(s,'charge','2026-12-02',{sales:13,cost:10});assert.equal(E.ledger(s,'2026-11-01','2026-11-30').profitCents,200);assert.equal(E.ledger(s,'2026-12-01','2026-12-31').profitCents,300)});
test('capital injection not profit',()=>{const s=fresh();E.addEntry(s,'capital',D,{amount:100,note:'إضافة رصيد'});assert.equal(E.capitalAsOf(s),25000);assert.equal(E.ledger(s).profitCents,0)});
test('capital withdrawal not profit',()=>{const s=fresh();E.addEntry(s,'capital',D,{amount:-50,note:'سحب'});assert.equal(E.capitalAsOf(s),10000);assert.equal(E.ledger(s).profitCents,0)});
test('cycle close archives and locks old dates',()=>{const s=fresh();E.setCycle(s,'2026-12-01','2026-12-02');E.addEntry(s,'charge',D,{sales:11,cost:10});const c=E.closeCycle(s,'2026-12-03');assert.equal(c.profitCents,100);assert.equal(c.closingCapitalCents,15100);assert.equal(s.currentCycle.start,'2026-12-03');assert.throws(()=>E.addEntry(s,'charge',D,{sales:10,cost:9}))});
test('repayment of old debt allowed in new cycle as current-dated event',()=>{const s=fresh();E.setCycle(s,'2026-12-01','2026-12-02');const d=E.addDebt(s,'receivable',D,{name:'علي',amount:5});E.closeCycle(s,'2026-12-03');E.repayDebt(s,d.id,'2026-12-03',4);assert.equal(E.ledger(s,'2026-12-03','2026-12-03').capitalChangeCents,400);assert.equal(E.remainingDebt(d),100)});
test('archived deposit cannot be directly modified',()=>{const s=fresh();E.setCycle(s,'2026-12-01','2026-12-02');const r=E.addEntry(s,'deposit',D,{method:'usdt',original:50,siteFee:3,providerFee:1});E.closeCycle(s,'2026-12-03');assert.throws(()=>E.replaceEntry(s,r.id,'2026-12-03',{method:'usdt',original:50,siteFee:4,providerFee:1}))});
test('monthly ranking reports true month totals',()=>{const s=fresh();E.addEntry(s,'charge','2026-11-01',{sales:10,cost:9});E.addEntry(s,'charge','2026-12-01',{sales:30,cost:2});const m=E.monthSummary(s,'2026');assert.equal(m[10].profitCents,100);assert.equal(m[11].profitCents,2800)});
test('backup validates and accepts parsed JSON',()=>{const s=fresh();E.addEntry(s,'charge',D,{sales:50,cost:30});assert(E.validateImport(JSON.parse(JSON.stringify(s))))});
test('import rejects duplicate event IDs',()=>{const s=fresh();E.addEntry(s,'charge',D,{sales:50,cost:30});s.movements[0].id=s.entries[0].id;assert.throws(()=>E.validateImport(s))});
test('rejects impossible dates',()=>{const s=fresh();assert.throws(()=>E.addEntry(s,'charge','2026-02-30',{sales:10,cost:9}))});

// Intelligent live preview must be strictly read-only and match ledger cents.
test('screenshot regression: vendor 3.5% is not our loss; site 1.5% is $1.50 profit',()=>{const x=E.analyzeSalary({total:100,providerPct:3.5,profitPct:1.5,sham:0});assert.equal(x.netProfitCents,150);assert.equal(x.lossCents,0);assert.equal(x.gainCents,150);assert.equal(x.providerFeeCents,350);assert.equal(x.outcome,'profit');assert.equal(x.reason,'covered');assert.equal(x.breakEvenPct,0)});
test('live salary profit separates positive amount from loss',()=>{const x=E.analyzeSalary({total:100,providerPct:3,profitPct:7,sham:2});assert.equal(x.netProfitCents,500);assert.equal(x.gainCents,500);assert.equal(x.lossCents,0);assert.equal(x.breakEvenPct,2);assert.equal(x.outcome,'profit')});
test('live salary break-even shows zero profit and zero loss',()=>{const x=E.analyzeSalary({total:100,providerPct:3,profitPct:2,sham:2});assert.equal(x.netProfitCents,0);assert.equal(x.gainCents,0);assert.equal(x.lossCents,0);assert.equal(x.outcome,'even');assert.equal(x.coveragePct,100)});
test('intelligent alert highlights Sham Cash not covered',()=>{const x=E.analyzeSalary({total:100,providerPct:3,profitPct:1,sham:2});assert.equal(x.lossCents,100);assert.equal(x.reason,'sham-not-covered');assert.equal(x.coveragePct,50);assert.equal(x.breakEvenPct,2)});
test('intelligent break-even handles impossible >100% commission',()=>{const x=E.analyzeSalary({total:100,providerPct:100,profitPct:20,sham:120});assert.equal(x.breakEvenPct,null);assert.equal(x.outcome,'loss')});
test('intelligent preview cannot modify accounting data',()=>{const st=fresh();const original=JSON.stringify(st);const x=E.analyzeSalary({total:100,providerPct:3,profitPct:7,sham:2});assert.equal(x.netProfitCents,500);assert.equal(JSON.stringify(st),original);assert.equal(st.entries.length,0);assert.equal(st.movements.length,0)});
test('intelligent preview uses identical cents to stored operation',()=>{const f={total:11.13,providerPct:2.5,profitPct:7.5,sham:0.01};const x=E.analyzeSalary(f);const st=fresh();const e=E.addEntry(st,'salary',D,f);assert.equal(x.netProfitCents,82);assert.equal(e.profitCents,x.netProfitCents)});
test('intelligent preview rejects incomplete or invalid fees',()=>{for(const f of [{total:100,providerPct:'',profitPct:7,sham:1},{total:100,providerPct:101,profitPct:7,sham:1},{total:100,providerPct:3,profitPct:7,sham:''}])assert.throws(()=>E.analyzeSalary(f))});

test('provider percentage changes only informational vendor fee, not our profit or capital',()=>{const s=fresh();const a=E.addEntry(s,'salary',D,{total:100,providerPct:0,profitPct:1.5,sham:0});const b=E.addEntry(s,'salary',D,{total:100,providerPct:99,profitPct:1.5,sham:0});assert.equal(a.profitCents,150);assert.equal(b.profitCents,150);assert.equal(b.data.providerFeeCents,9900);assert.equal(E.ledger(s).profitCents,300);assert.equal(E.capitalAsOf(s),15300)});
test('only Sham Cash dollars can turn a positive site fee into a salary loss',()=>{const a=E.analyzeSalary({total:100,providerPct:99,profitPct:1.5,sham:2});assert.equal(a.netProfitCents,-50);assert.equal(a.lossCents,50);assert.equal(a.breakEvenPct,2);assert.equal(a.coveragePct,75);assert.equal(a.reason,'sham-not-covered')});
test('old percentage-based salary records are not silently recalculated',()=>{const st=fresh();const r=E.addEntry(st,'salary',D,{total:100,providerPct:3.5,profitPct:1.5,sham:0});r.data.calculationVersion=undefined;r.profitCents=-200;r.capitalCents=-200;st.movements[0].profitCents=-200;st.movements[0].capitalCents=-200;const snapshot=JSON.stringify(st);assert(E.validateImport(st));assert.equal(E.ledger(st).profitCents,-200);assert.equal(E.capitalAsOf(st),14800);assert.equal(JSON.stringify(st),snapshot);const updated=E.replaceEntry(st,r.id,D,{total:100,providerPct:3.5,profitPct:1.5,sham:0});assert.equal(updated.profitCents,150);assert.equal(E.ledger(st).profitCents,150);assert.equal(st.entries[0].profitCents,-200);assert(st.entries[0].voided);assert(st.audit.some(x=>x.action==='revise'))});
test('archived old salary stays unchanged instead of silently rewriting closure',()=>{const st=fresh();E.setCycle(st,'2026-12-01','2026-12-02');const r=E.addEntry(st,'salary',D,{total:100,providerPct:3.5,profitPct:1.5,sham:0});r.data.calculationVersion=undefined;r.profitCents=-200;r.capitalCents=-200;st.movements[0].profitCents=-200;st.movements[0].capitalCents=-200;E.closeCycle(st,'2026-12-03');assert.equal(st.cycles[0].profitCents,-200);assert.throws(()=>E.replaceEntry(st,r.id,'2026-12-03',{total:100,providerPct:3.5,profitPct:1.5,sham:0}));assert.equal(E.ledger(st).profitCents,-200)});


// V51 — precision, exclusions and read-only reports.
test('decimal commission ties round once and match the live result',()=>{
 const f={total:'10',profitPct:'16.15',providerPct:'16.15',sham:'1.62'};
 const c=E.analyzeSalary(f);
 assert.equal(c.providerFeeCents,162);assert.equal(c.siteFeeCents,162);
 assert.equal(c.breakEvenPct,16.15);assert.equal(c.netProfitCents,0);
 assert.equal(E.addEntry(fresh(),'salary',D,f).profitCents,0);
});
test('daily net and balance bridge retain exclusions exactly once',()=>{
 const s=fresh(),next='2026-12-03';
 E.addEntry(s,'charge',D,{sales:60,cost:30});
 E.addEntry(s,'charge',D,{sales:5,cost:8});
 E.addEntry(s,'expense',D,{amount:7});
 E.addEntry(s,'capital',D,{amount:25});
 E.addDebt(s,'payable',D,{amount:8,name:'supplier'});
 E.addEntry(s,'expense',next,{amount:4});
 E.voidEntry(s,E.addEntry(s,'expense',D,{amount:999}).id);
 const before=JSON.stringify(s),range={from:D,to:next},skip={from:next,to:next};
 const r=E.performanceReport(s,range,[skip,skip]);
 assert.equal(r.safe,true);assert.equal(r.daily.length,1);
 assert.deepEqual(r.totals,{gain:3000,loss:300,expenses:700,net:2000,capital:2500,debt:-800,other:0,excluded:-400,opening:15000,closing:18300,expected:18300,difference:0,entryDifference:0});
 assert.equal(r.bySource.reduce((n,x)=>n+x.net,0),2000);
 assert.deepEqual(E.performanceReport(s,range).daily.map(r=>r.running),[2000,1600]);
 assert.equal(JSON.stringify(s),before);
 s.movements[0].profitCents++;assert.equal(E.performanceReport(s,range).totals.entryDifference,1);
});
test('aging is historical, counts due today within term and subtracts waivers',()=>{
 const s=fresh(),d=E.addDebt(s,'receivable',D,{amount:70,name:'customer'});d.due=D;
 E.repayDebt(s,d.id,D,20);E.waiveDebt(s,d.id,'2026-12-03',5);
 assert.deepEqual(E.debtAge(s.debts,D),[5000,0,0,0,0]);
 assert.deepEqual(E.debtAge(s.debts,'2026-12-09'),[0,4500,0,0,0]);
 assert.deepEqual(E.debtAge(s.debts,'2026-12-10'),[0,0,4500,0,0]);
 assert.deepEqual(E.debtAge(s.debts,'2027-01-02'),[0,0,0,4500,0]);
 delete d.due;assert.deepEqual(E.debtAge(s.debts,D),[0,0,0,0,5000]);
});

console.log('\n'+checks+' accounting regression checks passed');
