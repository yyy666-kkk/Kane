'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const H=require('../assets/holdings'),F=require('../assets/finance');
const old={rows:[],budgets:{},goals:[{saved:90000}],subs:[]};
H.check(old);
for(const key of Object.keys(H.providers)){
 const img=fs.readFileSync(path.resolve(__dirname,'../assets/banks',key+'.jpg'));
 assert.equal(img.readUInt16BE(0),0xffd8);
 assert.ok(H.providers[key][3]==='-'||F.codes.includes(H.providers[key][3]));
}
assert.equal(H.types.filter(k=>H.group(k)==='wallets').length,13);
const banks=Object.keys(H.providers).filter(k=>H.group(k)==='banks');
assert.equal(banks.length,100);
assert.equal(banks.filter(k=>H.providers[k][3]==='CNY').length,78);
assert.equal(H.providers.changsha[0],'长沙银行');
assert.equal(H.providers.csrcb[0],'长沙农商银行');
assert.equal(H.group('custombank'),'banks');
const records=[...banks,'custombank'].map((type,i)=>({id:i+1,type,unit:'CNY',date:'2026-12-16',name:'',amounts:H.fields(type).map(()=>100)}));
H.check({holdings:records});
assert.equal(H.summary(records,'CNY',F.initial).sums.banks,records.reduce((s,p)=>s+100*p.amounts.length,0));
const wechat={id:1,type:'wechat',name:'',unit:'CNY',date:'2026-12-16',amounts:[12050,30500]};
const bank={...wechat,id:2,type:'amex',unit:'USD',amounts:[5000]};
const gold={...wechat,id:3,type:'gold',key:'gold',quantity:'1.25',amounts:[0]};
const items=[wechat,bank,gold];
H.check({...old,holdings:items});
for(const invalid of [[bank,bank],[{...wechat,amounts:[10]}],[{...gold,key:'usMSFT'}],[{...gold,amounts:[5]}],[{...bank,unit:'BAD'}],[{...bank,amounts:[-1]}],[{...bank,type:'../bad'}]]){
 assert.throws(()=>H.check({holdings:invalid}));
}
assert.equal(H.cents('0.00'),0);
assert.equal(H.cents('11100000.09'),1110000009);
for(const bad of ['1.001','1e3','-9','', 'Infinity'])assert.equal(H.cents(bad),null);
const q={rates:{CNY:1,USD:7.12}};
assert.deepEqual(H.summary(items,'CNY',q),{amount:78150,sums:{wallets:42550,banks:35600,other:0}});
assert.equal(H.summary(items,'USD',q).amount,5000+Math.round(42550/7.12));
const goldQuote=now=>H.parseQuote('gold',JSON.stringify({heyue:'Au99.99',times:['14:15','15:30'],data:['788.61','799.1'],now,delaystr:'2026年12月16日 14:15:55'}));
const first=H.repriced(gold,goldQuote('14:15'));
assert.equal(first.amounts[0],98576);
assert.equal(goldQuote('18:02').price,'799.1');
assert.equal(H.repriced(first,{...first.quote,time:'2026-12-14'}),first);
assert.equal(H.repriced(first,null),first);
assert.equal(H.repriced(first,{...first.quote,price:'0'}),first);
assert.equal(H.valuation('0.001','5.00'),1);
assert.equal(H.valuation('80.134567','1.0937'),8764);
assert.equal(H.valuation('0.001','-1'),null);
H.check(JSON.parse(JSON.stringify({holdings:[first]})));
assert.throws(()=>H.check({holdings:[{...first,quantity:'555'}]}));
const nav=H.parseQuote('jj000001','v_jj000001="000001~测试~0~0~~1.0420~3.6150~1.46~2026-12-15~";');
assert.equal(nav.price,'1.0420');
for(const [ticker,code,time,unit] of [['sh600000','600000','20261216100000','CNY'],['usAAPL','AAPL.OQ','2026-12-16 10:00:00','USD'],['hk00700','00700','2026/12/16 10:00:00','HKD']]){
 const cols=Array(31).fill('');
 Object.assign(cols,{1:'Test',2:code,3:'16.251',30:time});
 const raw='v_'+ticker+'="'+cols.join('~')+'";';
 assert.equal(H.parseQuote(ticker,raw).time,'2026-12-16 10:00:00');
 assert.equal(H.unitFor(ticker),unit);
 assert.throws(()=>H.parseQuote('sh000000',raw));
}
for(const text of ['','v_pv_none_match="";','<html></html>','v_jj000001="000001~测试~0~0~~0~0~0~2026-12-15~";'])assert.throws(()=>H.parseQuote('jj000001',text));
console.log('Holdings, icons, precision, backup, quotes, cache and conversion OK');
