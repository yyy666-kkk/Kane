const assert=require('node:assert/strict'),K=require('../assets/kane'),F=require('../assets/finance');
const date='2026-11-20',q=F.initial;
const x={version:1,lang:'zh',budgets:{'2026-11':180000},rows:[{id:1,value:100000,date,k:'shop',note:''}]};
const g=K.guide(x,date,q);
assert.equal(g.count,10);assert.equal(g.average,8000);
assert.equal(K.guide(x,date,q,true).count,11);
assert.equal(K.guide(x,'2026-11-30',q).count,1);
assert.equal(K.guide({...x,budgets:{}},date,q),null);
assert.equal(K.guide(x,'2026-11-18',q).count,12);
assert.deepEqual(g.plans.map(p=>p.balance),[37820,10400,-44560]);
for(const p of g.plans)assert.equal(g.left-p.balance,p.total);
const data={...x,rows:x.rows.concat([{date,k:'bill',note:'水费',value:3600},{date,k:'power',note:'',value:3000},
 {date,k:'bill',note:'话费',value:1000},{date,k:'breakfast',note:'',value:950},{date,k:'salary',value:900000}]),
 subs:[{active:true,auto:true,next:'2026-11-21',cycle:'w',unit:'USD',value:100}]};
let p=K.guide(data,date,q).plans[1];
assert.equal(p.per.breakfast,950);assert.equal(p.once.water,0);assert.equal(p.once.power,6000);assert.equal(p.once.subscription,1340);
for(const cap of [1,999,100000,100001,450000,99999999]){
 const g=K.guide({...x,budgets:{'2026-11':cap}},date,q);
 for(const p of g.plans){
   const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
   assert.equal(sum(p.once)+sum(p.per)*g.count+p.balance,g.left);
   assert(Object.values(p.per).concat(Object.values(p.once)).every(n=>Number.isInteger(n)&&n>=0));
 }
 assert(g.plans[0].balance>=g.plans[1].balance&&g.plans[1].balance>=g.plans[2].balance);
}
K.check(x);
const r={text:'存钱',id:1,date,time:'09:00',repeat:'monthly',enabled:true,day:31};
K.check({reminders:[r]});
for(const patch of [{day:32},{text:''},{repeat:'weekly',day:8},{time:'24:00'},{date:'2026-11-31'},{enabled:1}]){
 assert.throws(()=>K.check({reminders:[{...r,...patch}]}));
}
assert.throws(()=>K.check({reminders:[r,r]}));
console.log('Budget and reminder validation passed');
