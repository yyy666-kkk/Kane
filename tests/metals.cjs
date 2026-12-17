'use strict';
const assert=require('node:assert/strict'),M=require('../assets/metals'),F=require('../assets/finance');
const line=(code,price,base,at='14:02:30',day='2026-12-16')=>'v_hf_'+code+'="'+[price,0,0,0,0,0,at,base,0,0,0,0,day,'Test'].join(',')+'";';
const text=[line('XAU','3100.00','3000'),line('XAG','39.5','40'),line('XPT','1200','1200')].join('\n');
const {next,received}=M.merge({},text);
assert.deepEqual([...received],M.codes);
assert.equal(M.percent(next.XAU),3.33);
assert.equal(M.percent(next.XAG),-1.25);
assert.equal(M.percent(next.XPT),0);
assert.equal(M.perGram(31.1034768,7),7);
for(const code of F.codes)assert.ok(M.perGram(3100,F.price(F.initial,'USD',code))>0);
const saved=M.restore(JSON.stringify(next));
assert.deepEqual(saved,next);
assert.deepEqual(M.restore('bad'),{});
for(const bad of ['', 'error', '<script>alert(1)</script>',line('XAU','0','3100'),line('XAU','123','0'),line('XAG','2','3','24:00:00'),line('XPT','5','4','14:15:00','2026-02-31'),line('XPT','1500','1200','14:02:29'),line('XAU','Infinity','5'),line('XPD','50','49')]){
 const res=M.merge(saved,bad);
 assert.deepEqual(res.next,saved);
 assert.equal(res.received.size,0);
}
const partial=M.merge(saved,line('XAU','3111.22','3000','14:03:00')+'\n'+line('XPT','bad','12'));
assert.equal(partial.next.XAU.price,3111.22);
assert.equal(partial.next.XPT.price,1200);
assert.equal(partial.received.size,1);
assert.deepEqual(M.restore('{"XAU":{"time":"2026-12-15 11:00:00","price":-5,"previous":2}}'),{});
console.log('Metal parsing, conversion, price change, cache, invalid data and partial updates passed');
