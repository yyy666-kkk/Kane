
'use strict';
const Finance=(()=>{
 const P=typeof Pocket==='undefined'?require('./core.js'):Pocket;
 // CNY per unit, midpoint of Bank of China spot buying/selling rates per 100 units.
 const currencies={
 CNY:['人民币','Chinese yuan','¥','🇨🇳',1], USD:['美元','US dollar','$','🇺🇸',6.70015],
 EUR:['欧元','Euro','€','🇪🇺',7.19355], JPY:['日元','Japanese yen','JP¥','🇯🇵',.041367],
 GBP:['英镑','British pound','£','🇬🇧',8.5935],HKD:['港币','Hong Kong dollar','HK$','🇭🇰',.8552],
 MOP:['澳门元','Macanese pataca','MOP ','🇲🇴',.8305],SGD:['新加坡元','Singapore dollar','S$','🇸🇬',5.1504],
 AUD:['澳大利亚元','Australian dollar','A$','🇦🇺',4.3176],CAD:['加拿大元','Canadian dollar','C$','🇨🇦',4.6434],
 KRW:['韩国元','South Korean won','₩','🇰🇷',.005012],THB:['泰国铢','Thai baht','฿','🇹🇭',.1972],
 CHF:['瑞士法郎','Swiss franc','CHF ','🇨🇭',7.7143],NZD:['新西兰元','NZ dollar','NZ$','🇳🇿',3.58505],
 MYR:['林吉特','Malaysian ringgit','RM','🇲🇾',1.6039],PHP:['菲律宾比索','Philippine peso','₱','🇵🇭',.1046],
 AED:['阿联酋迪拉姆','UAE dirham','AED ','🇦🇪',1.8235],SEK:['瑞典克朗','Swedish krona','SEK ','🇸🇪',.634],
 DKK:['丹麦克朗','Danish krone','DKK ','🇩🇰',.9621],NOK:['挪威克朗','Norwegian krone','NOK ','🇳🇴',.6637],
 MXN:['墨西哥比索','Mexican peso','MX$','🇲🇽',.338],PLN:['波兰兹罗提','Polish zloty','zł','🇵🇱',1.6101]
 };
 const codes=Object.keys(currencies);
 const initial={time:'2026-12-15 19:30:03',rates:Object.fromEntries(codes.map(c=>[c,currencies[c][4]]))};
 const stamp=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d ([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(s)&&P.validDay(s.slice(0,10));
 function checkQuote(q){
   if(!q||!stamp(q.time)||!q.rates||q.rates.CNY!==1||!codes.every(c=>Number.isFinite(q.rates[c])&&q.rates[c]>0&&q.rates[c]<1000))throw Error('rates');
   return q;
 }
 function parseSheet(html){
   const rates={CNY:1},times=[];
   if(!html.includes('现汇买入价')||!html.includes('现汇卖出价'))throw Error('source');
   for(const row of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
     const cols=Array.from(row[1].matchAll(/<td\b[^>]*>([^<]*)<\/td>/gi),v=>v[1].trim());
     const code=codes.find(c=>currencies[c][0]===cols[0]);
     if(!code||code==='CNY')continue;
     const buy=+cols[1],sell=+cols[3],ts=(cols[6]||'').replaceAll('/','-');
     if(!stamp(ts)||!Number.isFinite(sell)||!(sell>=buy&&buy>0&&sell<buy*1.5))continue;
     rates[code]=+((buy+sell)/200).toFixed(8);
     times.push(ts);
   }
   return checkQuote({rates,time:times.sort()[0]});
 }
 const base=d=>d.currency||'CNY';
 const price=(q,a,b)=>q.rates[a]/q.rates[b];
 function convert(value,a,b,q){
   if(a===b)return value;
   const n=BigInt(Math.round(q.rates[a]*1e8)),d=BigInt(Math.round(q.rates[b]*1e8));
   return Number((BigInt(value)*n+d/2n)/d);
 }
 const rawOf=(r,account)=>r.origin||{unit:account,amount:r.value,book:account,locked:r.value};
 function book(r,amount,unit,account,q){
   const old=r.id?rawOf(r,account):null;
   if(old&&amount===old.amount&&old.unit===unit)return r;
   const value=convert(amount,unit,account,q);
   return {...r,value,origin:{amount,unit,book:account,locked:value,time:q.time}};
 }
 function rebase(data,unit,q){
   const account=base(data);
   if(unit===account)return data;
   const rows=data.rows.map(r=>{
     const origin=rawOf(r,account);
     const value=unit===origin.book?origin.locked:convert(origin.amount,origin.unit,unit,q);
     return {...r,origin,value};
   });
   const budgets={},limits={};
   for(const [key,amount] of Object.entries(data.budgets)){
     limits[key]=data.limits?.[key]||{unit:account,amount};
     budgets[key]=convert(limits[key].amount,limits[key].unit,unit,q);
   }
   if(rows.some(r=>r.value<1)||Object.values(budgets).some(v=>v<1))throw Error('rounding');
   return {...data,currency:unit,rows,budgets,limits};
 }
 const aliases={'人民币':'CNY','RMB':'CNY','￥':'CNY','¥':'CNY','美金':'USD','港元':'HKD','日币':'JPY','韩元':'KRW','澳元':'AUD','加元':'CAD','泰铢':'THB','新币':'SGD','马币':'MYR','新西兰元':'NZD'};
 for(const c of codes){
   aliases[c]=c;aliases[currencies[c][0]]=c;aliases[currencies[c][2].trim().toUpperCase()]=c;
 }
 const token=new RegExp(Object.keys(aliases).sort((a,b)=>b.length-a.length).map(k=>{
   const v=k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return /^[A-Z]/.test(k)?'(?<![A-Za-z])'+v+(k.endsWith('$')?'':'(?![A-Za-z])'):v;
 }).join('|'),'gi');
 function parseEntry(text,account,q,adapt){
   let unit='',conflict=false;
   const body=text.normalize('NFKC').replace(token,(s,index,full)=>{
     if(/[0-9一二三四五六七八九十]\s*$/.test(full.slice(0,index))&&/^\s*[0-9一二三四五六七八九十]/.test(full.slice(index+s.length)))conflict=true;
     const c=aliases[s.toUpperCase()];
     if(unit&&unit!==c)conflict=true;unit=c;return '';
   }).trim();
   if(conflict)return null;
   const r=P.parse(body);
   if(!r)return null;
   return book(adapt?adapt(r,body):r,r.value,unit||account,account,q);
 }
 function validateExtra(data){
   if(!codes.includes(base(data)))throw Error('currency');
   if(data.avatar!==undefined&&(typeof data.avatar!=='string'||data.avatar.length>200000||!/^\/9j\/[a-zA-Z0-9+/]+=*$/.test(data.avatar)))throw Error('avatar');
   if(data.limits!==undefined){
     if(!data.limits||typeof data.limits!=='object'||Array.isArray(data.limits))throw Error('limits');
     for(const [k,v] of Object.entries(data.limits)){
       if(!Object.hasOwn(data.budgets,k)||!codes.includes(v.unit)||!P.validAmount(v.amount))throw Error('limit');
     }
   }
   let total=0;
   for(const r of data.rows){
     const o=r.origin;
     if(o!==undefined&&(!o||!codes.includes(o.unit)||!codes.includes(o.book)||!P.validAmount(o.amount)||!P.validAmount(o.locked)||
       (o.time!==undefined&&!stamp(o.time))||(o.book===base(data)&&o.locked!==r.value)||(o.unit===base(data)&&o.amount!==r.value)))throw Error('original');
     total+=r.value;
   }
   if(!Number.isSafeInteger(total))throw Error('total');
   const rules=data.smartRules===undefined?[]:data.smartRules;
   const extra=data.separate===undefined?[]:data.separate;
   if(!Array.isArray(rules)||!Array.isArray(extra)||rules.length>10000||extra.length>100000)throw Error('smart');
   const seen=new Set(),ids=new Set(data.rows.map(r=>r.id));
   const special=['investment','transfer','tax','gift'];
   const short=(v,n)=>typeof v==='string'&&v.length<=n;
   for(const r of rules){
     if(!r||!short(r.key,120)||!r.key||seen.has(r.key)||!Number.isInteger(r.group)||r.group<0||r.group>29||
       ![...P.keys,...special].includes(r.k)||!short(r.label,120)||!short(r.custom??'',30))throw Error('rule');
     seen.add(r.key);
   }
   for(const r of extra){
     if(!r||!Number.isSafeInteger(r.id)||r.id<=0||r.id>=1e15||ids.has(r.id)||!special.includes(r.k)||
       !P.validDay(r.date)||!P.validAmount(r.value)||!short(r.note,120)||!codes.includes(r.origin?.unit)||!P.validAmount(r.origin.amount))throw Error('separate');
     ids.add(r.id);
   }
   for(const r of [...data.rows,...extra]){
     if(!short(r.raw??'',120)||!short(r.matchKey??'',120)||!short(r.custom??'',30)||!short(r.detail??'',150)||
       !short(r.group??'',2))throw Error('metadata');
   }
   if(typeof Kane!=='undefined')Kane.check(data);
   if(typeof Plans!=='undefined')Plans.check(data);
   if(typeof Holdings!=='undefined')Holdings.check(data);
   return data;
 }
 function addDays(date,n){
   const d=new Date(date+'T12:00');d.setDate(d.getDate()+n);return P.day(d);
 }
 const weekday=date=>(new Date(date+'T12:00').getDay()+6)%7;
 function daily(rows){
   const map={};
   for(const r of rows){
     const d=map[r.date]??={income:0,spent:0,rows:[]};
     d[P.isIn(r.k)?'income':'spent']+=r.value;d.rows.push(r);
   }
   return map;
 }
 function summary(rows){
   let earned=0,spent=0;
   const totals={};
   for(const r of rows){
     if(P.isIn(r.k))earned+=r.value;else spent+=r.value;
     totals[r.k]=(totals[r.k]||0)+r.value;
   }
   const groups=inc=>Object.entries(totals).filter(([k])=>P.isIn(k)===inc).sort((a,b)=>b[1]-a[1]);
   return {rows,earned,spent,net:earned-spent,inc:groups(true),exp:groups(false)};
 }
 function period(date,kind,n=0){
   const m=date.slice(0,7);
   if(kind==='week'){
     const start=addDays(date,n*7-weekday(date));return [start,addDays(start,6)];
   }
   if(kind==='year'){const y=+date.slice(0,4)+n;return [y+'-01-01',y+'-12-31']}
   const target=P.shift(m,n);return [target+'-01',target+'-'+P.days(target)];
 }
 function report(rows,date,kind,today){
   const [start,full]=period(date,kind);
   const end=full>today?today:full;
   const previous=period(date,kind,-1);
   if(full>today){
     if(kind==='week')previous[1]=addDays(end,-7);
     else if(kind==='month')previous[1]=previous[0].slice(0,8)+P.pad(Math.min(+end.slice(-2),P.days(previous[0].slice(0,7))));
     else previous[1]=previous[0].slice(0,4)+end.slice(4).replace('-02-29','-02-28');
   }
   const slice=(a,b)=>summary(rows.filter(r=>r.date>=a&&r.date<=b).sort((x,y)=>y.date.localeCompare(x.date)||y.id-x.id));
   const x=slice(start,end),prev=slice(...previous),map=daily(x.rows);
   const peak=Object.keys(map).sort((a,b)=>map[b].spent-map[a].spent)[0];
   const bars=Array.from({length:kind==='week'?7:kind==='year'?12:Math.ceil(P.days(start.slice(0,7))/5)},(_,i)=>{
     const a=kind==='year'?start.slice(0,5)+P.pad(i+1)+'-01':addDays(start,i*(kind==='week'?1:5));
     const b=kind==='year'?a.slice(0,8)+P.days(a.slice(0,7)):kind==='week'?a:addDays(a,4);
     return {a,b:b>full?full:b,...slice(a,b>full?full:b)};
   });
   const length=Math.round((Date.parse(end)-Date.parse(start))/86400000)+1;
   return {...x,prev,previous,bars,start,end,full,peak:x.spent?peak:null,peakValue:map[peak]?.spent||0,active:Object.values(map).filter(d=>d.spent).length,avg:Math.round(x.spent/length)};
 }
 return {currencies,codes,initial,base,price,convert,book,rawOf,parseSheet,checkQuote,parseEntry,rebase,validateExtra,daily,summary,report,period,weekday,addDays};
})();
if(typeof module!=='undefined')module.exports=Finance;

