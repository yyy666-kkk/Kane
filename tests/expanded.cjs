'use strict';
// Coverage invariant only. This is NOT a measure of accuracy on unseen inputs.
const assert=require('node:assert/strict'),fs=require('node:fs');
const start=performance.now(),S=require('../assets/smart'),ms=performance.now()-start;
const seed=require('../assets/lexicon'),terms=require('../assets/expanded');
const known=new Set(seed.slice(0,29).flatMap(g=>g.slice(1)).map(w=>w.toLowerCase()));
const initial=known.size;
let chinese=0;
assert.equal(terms.length,30);
for(const [i,bucket] of terms.entries())for(const w of bucket){
 assert.equal(w.normalize('NFKC').toLowerCase().trim(),w);
 assert.ok(!known.has(w),w);
 known.add(w);
 if(/^[一-龥]+$/.test(w))chinese++;
 const r=S.parse(w+' 18元');
 assert.deepEqual([r.rows.length,r.review,+r.rows[0]?.group,r.rows[0]?.value],[1,false,i+1,1800],w);
}
assert.ok(chinese>10000);
const notice=fs.readFileSync('assets/THIRD-PARTY.txt','utf8');
for(const n of ['Shopify','THUNLP','lvwzhen'])assert.ok(notice.includes(n));
console.log({initial,imported:known.size-initial,chineseAdded:chinese,total:known.size,hanOnly:[...known].filter(w=>/^[一-龥]+$/.test(w)).length,coldRequireMs:ms});
