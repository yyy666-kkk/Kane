'use strict';
const assert=require('node:assert/strict'),S=require('../assets/smart'),F=require('../assets/finance'),P=require('../assets/core');
const now=new Date(2026,0,5,0,1);
const parse=(s,opts)=>S.parse(s,{now,...opts});
function one(s,opts){
 const result=parse(s,opts);
 assert.equal(result.rows.length,1,s+' '+result.error);
 return result.rows[0];
}
for(const [s,g,v] of [
 ['炸鸡18元',1,18],['打印18元',8,18],['打印公司合同18元',9,18],['打印照片18元',13,18],['买生鸡翅18元',2,18],['奶茶12块',1,12],['打车回学校25',3,25],['创可贴5块',16,5],['游戏皮肤88',12,88],['AI会员140',11,140],['基金500',26,500],['汽车充电50',3,50],['手机充电器50',10,50],['公交卡充值50',27,50],['黄金项链3000',6,3000],['投资金条3000',26,3000],['还信用卡2000',27,2000],['信用卡买衣服200',6,200]
]){
 const row=one(s);
 assert.deepEqual([+row.group,row.value,row.confidence>=.8],[g,v*100,true],s);
}
assert.equal(one('打印18').detail,'08/打印复印');
assert.equal(one('炸鸡18').detail,'01/西式快餐');
assert.equal(one('信用卡买衣服200').wallet,'信用卡');
for(const [s,v] of Object.entries({'炸鸡十八块':18,'18块5':18.5,'十八块五毛':18.5,'¥18.5':18.5,'五千八':5800,'1.2万':12000,'三杯奶茶每杯15':45,'两份炸鸡一共36':36,'原价50优惠10实付40':40,'2×15':30,'奶茶0.01':.01}))assert.equal(one(s).value,v*100,s);
const rows=parse('今天早饭8块，午饭18，打印资料5元，晚上打车20块').rows;
assert.deepEqual(rows.map(r=>r.value),[800,1800,500,2000]);
assert.equal(parse('炸鸡18，奶茶12，合计30').rows.length,2);
assert.equal(parse('炸鸡18元 奶茶12元').rows.length,2);
assert.equal(parse('昨天早餐8，打车18').rows[1].date,'2026-01-04');
assert.equal(one('奶茶15优惠3').value,1200);
assert.equal(one('买衣服100退款').kind,'refund');
for(const [s,d] of [['昨天打车20','2026-01-04'],['前天买衣服100','2026-01-03'],['上周五聚餐80','2026-01-02']])assert.equal(one(s).date,d);
for(const s of ['上个月交房租1500','没买炸鸡18','明天想买炸鸡18','炸鸡-1','打印0','打印','USD20人民币','18美元20元','打印18，炸鸡','打印18，炸鸡10，合计29','午餐1.999','2026-02-30打车20'])assert.ok(parse(s).error,s);
for(const s of ['苹果20','未知咕噜20','打印18，打印18','18块5'])assert.ok(parse(s).review,s);
assert.equal(one('KFC炸鸡 USD 8').origin.unit,'USD');
for(const [s,k] of [['基金500','investment'],['还信用卡2000','transfer'],['报销10','reimbursement'],['退钱3','refund'],['返现4','cashback'],['工资6000','income'],['个税100','tax'],['捐款20','gift']])assert.equal(one(s).kind,k,s);
const rules=[{key:'打印',group:9,k:'shop',label:'工作办公'}];
assert.equal(one('打印12',{rules}).k,'shop');
assert.equal(one('打印12 分类:餐饮',{rules}).k,'food');
const old={version:1,lang:'zh',rows:[{k:'other',note:'打印',id:1,value:1800,date:'2026-01-01'}],budgets:{'2026-01':60000}};
const before=JSON.stringify(old),check=d=>F.validateExtra(P.validate(d));
check(old);assert.equal(JSON.stringify(old),before);
const migrated=check(JSON.parse(JSON.stringify({...old,smartRules:rules,separate:[{...one('基金500'),id:2}]})));
assert.deepEqual(P.month(migrated,'2026-01'),P.month(old,'2026-01'));
assert.throws(()=>check({...old,smartRules:[{}]}));
assert.throws(()=>check({...old,separate:[{}]}));
for(const [s,v] of [['奶茶三杯每杯15元一共45',4500],['奶茶15元×3',4500],['两杯奶茶各15',3000],['文具2支各3元',600],['一次性尿布100',10000],['三角钢琴2000',200000],['盐酸美金刚片18',1800],['充了五十元话费',5000],['1千2百元',120000],['买了iPhone 15 5000',500000]])assert.equal(one(s).value,v,s);
assert.equal(one('公交卡充了50').kind,'transfer');
assert.equal(one('激光打印机800').group,'10');
assert.equal(one('打车去医院30').group,'03');
assert.equal(one('信用卡年费100').group,'25');
assert.equal(one('转账手续费2').group,'25');
assert.equal(parse('昨天吃饭28，打车30，共58').rows.length,2);
assert.equal(parse('早饭8午饭18晚饭25').rows.length,3);
for(const s of ['两杯奶茶每杯15共40','昨天没打车20','早餐5午餐12共22','明天买鞋300','2杯奶茶3杯拿铁每杯15'])assert.ok(parse(s).error,s);
const uncertain=parse('上个月交房租1500');
assert.deepEqual(uncertain.rows,[]);
assert.equal(uncertain.candidates[0].date,null);
assert.equal(uncertain.candidates[0].value,150000);
console.log('Smart ledger regression passed');
