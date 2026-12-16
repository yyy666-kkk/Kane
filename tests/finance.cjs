
const assert=require('node:assert/strict'), fs=require('node:fs');
const F=require('../assets/finance'),P=require('../assets/core');
const q=F.initial;
if(fs.existsSync('build/boc15.html')){
 const actual=F.parseSheet(fs.readFileSync('build/boc15.html','utf8'));
 assert.equal(actual.rates.CNY,1);
 if(actual.time===q.time)assert.deepEqual(actual,q);
}
assert.throws(()=>F.parseSheet('<tr><td>美元</td></tr>'));
assert.throws(()=>F.checkQuote({time:q.time,rates:{CNY:1,USD:8}}));
assert.equal(F.parseEntry('晚餐12美元','CNY',q).value,8040);
assert.equal(F.parseEntry('午饭1000日元','CNY',q).value,4137);
assert.equal(F.parseEntry('Breakfast $5','CNY',q).value,3350);
assert.equal(F.parseEntry('房租2000人民币','USD',q).origin.amount,200000);
assert.equal(F.parseEntry('工资12000','USD',q).origin.unit,'USD');
assert.equal(F.parseEntry('早饭五元','CNY',q).value,500);
assert.equal(F.parseEntry('早餐5美元10日元','CNY',q),null);
const rows=['2024-12-30','2025-01-01','2025-01-05','2025-01-06','2024-02-29'].map((date,i)=>({date,k:i===2?'salary':'lunch',note:'',value:1000,id:i+1}));
const w=F.report(rows,'2025-01-01','week','2026-01-01');
assert.equal(w.start,'2024-12-30');assert.equal(w.end,'2025-01-05');
assert.equal(w.earned,1000);assert.equal(w.spent,2000);assert.equal(w.net,-1000);
assert.equal(w.bars.reduce((a,b)=>a+b.net,0),w.net);
assert.equal(F.report(rows,'2024-02-29','year','2024-02-29').previous[1],'2023-02-28');
assert.equal(F.report(rows,'2024-02-29','month','2025-01-01').bars.at(-1).b,'2024-02-29');
const old={rows,budgets:{'2024-01':180000},lang:'zh',version:1};
const usd=F.rebase(old,'USD',q);F.validateExtra(P.validate(usd));
assert.equal(usd.rows[0].origin.amount,1000);
const restored=F.rebase(usd,'CNY',{...q,rates:{...q.rates,USD:8}});
assert.equal(restored.budgets['2024-01'],180000);
assert.equal(P.month(restored,'2025-01').spent,2000);
assert.throws(()=>F.validateExtra({...old,avatar:'<script>'}));
assert.throws(()=>F.validateExtra({...old,currency:'xxx'}));
console.log('V1.5 currency, quote, old ledger, calendar, report and validation checks passed');

