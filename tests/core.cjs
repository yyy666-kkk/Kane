
const assert=require('node:assert/strict');
const {parse,amount,day,shift,days,month,budget,anomalies,validate,level,validDay}=require('../assets/core');
const samples=[
 ['早餐五元','breakfast',500],['早饭5','breakfast',500],['早点五块','breakfast',500],
 ['早餐五元二角三分','breakfast',523],['中饭十二点五','lunch',1250],['午餐十五块五','lunch',1550],
 ['晚餐二十三元','dinner',2300],['晚饭 ９.９９ 元','dinner',999],['电费两百零三元五角六分','power',20356],
 ['Breakfast ¥5','breakfast',500],['Electricity 32.5','power',3250],['收到生活费1500','allowance',150000],
 ['工资到账5,000','salary',500000],['收入300','income',30000],['Lunch 25','lunch',2500],
 ['退款50','refund',5000],['晚饭十块半','dinner',1050],['买书20','study',2000],
 ['公交2','transport',200],['5早餐','breakfast',500],['买菜 4.5','shop',450]
];
for(const [s,k,v] of samples){const r=parse(s);assert.equal(r?.k,k,s);assert.equal(r.value,v,s)}
for(const s of ['早饭','午餐0','早餐5.999','早餐5晚餐12','早餐五元午餐十元','早餐-3','午饭5.','昨天5今天2'])assert.equal(parse(s),null,s);
assert.equal(amount('一千二百三十四元五角'),123450);
assert.equal(amount('10000000'),0);
assert.equal(shift('2026-12',1),'2027-01');
assert.equal(days('2028-02'),29);
assert(!validDay('2026-02-29'));
assert.equal(day(new Date(2026,10,14,0,1)),'2026-11-14');
const db={version:1,lang:'zh',budgets:{'2026-10':2000,'2027-01':10000},rows:[]};
function add(s,date){db.rows.push({...parse(s),id:db.rows.length+1,date})}
add('早餐五元','2026-10-02'); add('早餐六元','2026-10-03');add('早餐四元','2026-10-04');
add('工资2000','2026-11-01');add('早餐15','2026-11-14');add('电费1','2026-11-15');
assert.equal(budget(db,'2026-09'),0);
assert.equal(budget(db,'2026-12'),2000);
assert.equal(budget(db,'2027-01'),10000);
assert.equal(month(db,'2026-11').earned,200000);
assert.equal(month(db,'2026-11').spent,1600);
assert.equal(month(db,'2026-11').level,1);
assert.equal(month(db,'2026-11').left,400);
assert.equal(level(1999,2500),0);
assert.equal(level(2500,2500),2);
assert.equal(level(2501,2500),3);
assert.equal(anomalies(db,'2026-11')[0].median,500);
assert.equal(anomalies(db,'2026-11')[0].r.value,1500);
assert.deepEqual(validate(JSON.parse(JSON.stringify(db))),db);
assert.throws(()=>validate({...db,rows:[db.rows[0],db.rows[0]]}));
assert.throws(()=>validate({...db,budgets:{'2026-17':1}}));
console.log('Parser, calendar, monthly totals, alerts, median and restore validation passed');

