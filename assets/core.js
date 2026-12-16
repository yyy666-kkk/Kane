'use strict';
const Pocket=(()=>{
// Each amount is a positive integer in fen. Category determines direction.
const cats={
 breakfast:['早餐','Breakfast','sun','#3976dc',/早餐|早饭|早点|早膳|早食|\bbreakfast\b/i],
 lunch:['午餐','Lunch','meal','#219450',/午餐|午饭|中饭|中餐|中午饭|\blunch\b/i],
 dinner:['晚餐','Dinner','moon','#8463cf',/晚餐|晚饭|晚膳|\b(dinner|supper)\b/i],
 power:['电费','Electricity','bolt','#de8a24',/电费|电钱|电卡|用电|electric(ity)?|power bill/i],
 food:['其他餐饮','Dining','meal','#1eaaa6',/餐|外卖|饭|小吃|面馆|火锅|食堂|烧烤|夜宵|吃|餐饮|dining|food|restaurant|takeout/i],
 snack:['零食饮品','Snacks','cup','#d76b99',/奶茶|咖啡|饮料|零食|水果|饮品|蛋糕|甜品|coffee|tea\b|fruit|snack/i],
 transport:['交通','Travel','car','#5574b3',/交通|车|地铁|公交|打的|滴滴|出行|机票|加油|bus|train|taxi|metro|transport|travel|uber/i],
 shop:['购物','Shopping','bag','#3f996e',/购物|超市|衣服|网购|淘宝|京东|日用|grocer|shop|market/i],
 housing:['住房','Housing','home','#a08064',/房租|租房|住宿|房贷|住房|rent|housing/i],
 bill:['其他账单','Bills','bill','#537fc7',/水费|水費|水道代|water bill|agua|água|facture d.eau|вод[аыу]|مياه|الماء|पानी|wasser|网费|话费|燃气|物业|煤气|账单|bill|internet|phone/i],
 fun:['娱乐','Leisure','ticket','#9d70dd',/娱乐|游戏|电影|演出|旅游|门票|movie|cinema|game|leisure/i],
 study:['学习','Study','book','#188ca8',/学|书|文具|课程|教材|school|book|study/i],
 health:['医疗','Health','heart','#d35d5d',/药|医院|看病|挂号|医疗|health|medic|doctor/i],
 subscription:['订阅','Subscriptions','sync','#6179d6',/订阅|会员|subscription|membership/i],
 other:['其他支出','Other','dots','#81908d',/$^/],
 salary:['工资','Salary','wallet','#20904c',/工资|薪水|薪资|发薪|salary|paycheck/i,true],
 allowance:['生活费','Allowance','wallet','#3976dc',/生活费|零花钱|allowance/i,true],
 parttime:['兼职','Part-time','bag','#8463cf',/兼职|副业|part.time|freelance/i,true],
 refund:['退款','Refund','down','#269e9d',/退款|退钱|报销|refund/i,true],
 income:['其他收入','Income','down','#de8a24',/收入|到账|入账|收款|收到|红包|奖金|奖学金|income|received|bonus/i,true]
};
const keys=Object.keys(cats), isIn=k=>!!cats[k][5], pad=n=>String(n).padStart(2,'0');
function day(d=new Date()){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function shift(m,n){const [y,k]=m.split('-').map(Number);return day(new Date(y,k-1+n,1)).slice(0,7)}
function days(m){const [y,k]=m.split('-').map(Number);return new Date(y,k,0).getDate()}
const validDay=d=>typeof d==='string'&&/^(19|20|21)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d)&&+d.slice(-2)<=days(d.slice(0,7));
const validAmount=v=>Number.isSafeInteger(v)&&v>0&&v<=999999999999;
function integer(s){
 if(/^\d+$/.test(s))return Number(s);
 if(!s||s.length>16)return NaN;
 s=s.replace(/两/g,'二').replace(/〇/g,'零');
 const digit=c=>'零一二三四五六七八九'.indexOf(c);
 if(/^[零一二三四五六七八九]+$/.test(s))return Number([...s].map(digit).join(''));
 const parts=s.split('万');
 if(parts.length>2)return NaN;
 if(parts.length===2){
   let [a,b]=parts;
   return integer(a)*10000+(!b?0:integer(b)*(b.length===1?1000:1));
 }
 let last=10000,total=0,num=null,zero=false;
 for(const c of s){
   const mul=({十:10,百:100,千:1000})[c];
   if(mul){
     if(mul>=last || (num===null && !(mul===10 && !total)))return NaN;
     total+=(num||1)*mul;last=mul;num=null;zero=false;
   }else if(c==='零' && num===null)zero=true;
   else if(digit(c)>0 && num===null)num=digit(c);
   else return NaN;
 }
 return total+(num||0)*(zero?1:last/10);
}
function amount(raw){
 const s=raw.normalize('NFKC').trim().replace(/[¥￥\s]/g,'').replace(/块钱|元钱/g,'元').replace(/块/g,'元');
 const match=s.match(/^([0-9零〇一二两三四五六七八九十百千万]+)(?:[点.]([0-9零〇一二两三四五六七八九]{1,2}))?元?$/);
 let v;
 if(match)v=integer(match[1])*100+(match[2]?integer(match[2].padEnd(2,/\d/.test(match[2])?'0':'零')):0);
 else{
   const f=s.match(/^(?:([0-9零〇一二两三四五六七八九十百千万]+)元)?(?:([0-9零〇一二两三四五六七八九])[角毛])?(?:([0-9零〇一二两三四五六七八九])分)?$/);
   if(f)v=(f[1]?integer(f[1])*100:0)+(f[2]?integer(f[2])*10:0)+(f[3]?integer(f[3]):0);
   else{
     const g=s.match(/^([0-9零〇一二两三四五六七八九十百千万]+)元([0-9零〇一二两三四五六七八九]{1,2}|半)$/);
     if(g)v=integer(g[1])*100+(g[2]==='半'?50:integer(g[2])*(g[2].length===1?10:1));
   }
 }
 return validAmount(v)&&v<=999999999?v:0;
}
function parse(raw){
 let s=raw.normalize('NFKC').trim().replace(/[。!！]$/,'').replace(/(\d),(?=\d{3}(?:\D|$))/g,'$1');
 const positives=/^\+|收入|收到|到账|入账|收款|\bincome\b/i.test(s);
 const negatives=/^-|支出|消费|花费|花了|\bexpense\b/i.test(s);
 s=s.replace(/^[+-]\s*/,'').replace(/\s*(?:rmb|cny|yuan)$/i,'').trim();
 const mt=s.match(/(?:[¥￥]\s*)?[0-9零〇一二两三四五六七八九十百千万][0-9零〇一二两三四五六七八九十百千万点.元块钱角毛分半]*(?:\s*(?:元|块钱?))?$/)
    ||s.match(/^(?:[¥￥]\s*)?[0-9零〇一二两三四五六七八九十百千万点.元块钱角毛分半]+/);
 if(!mt)return null;
 const value=amount(mt[0]);
 let label=s.slice(0,mt.index)+s.slice(mt.index+mt[0].length);
 if(!value||/[.点]$/.test(label.replace(/早点$/,''))||/\d|[+-]|[一二两三四五六七八九十百千万]+(?:块|元|角|毛|分)|[一二两三四五六七八九十百千万]+(?:早餐|午餐|晚餐|早饭|午饭|晚饭)/.test(label))return null;
 label=label.replace(/^(今天|今日|记一笔|支出|收入|消费|收到|入账|expense\b|income\b)\s*/i,'').replace(/(?:花了|花费|用了|消费|支付|付了|支出|收入|到账|[:：,，])\s*$/,'').trim();
 const inc=!negatives&&(positives||keys.some(k=>isIn(k)&&cats[k][4].test(label)));
 const k=keys.find(k=>isIn(k)===inc&&cats[k][4].test(label))||(inc?'income':label.includes('买')?'shop':'other');
 const alias=/^(早饭|早点|早膳|中饭|午饭|中餐|晚饭|晚膳)$/;
 const note=(alias.test(label)||cats[k].slice(0,2).some(n=>n.toLowerCase()===label.toLowerCase()))?'':label;
 return {value,k,note};
}
function budget(data,m){
 const key=Object.keys(data.budgets).filter(x=>x<=m).sort().pop();
 return key?data.budgets[key]:0;
}
function level(v,b){return !b?0:v>b?3:v===b?2:v*5>=b*4?1:0}
const sum=rows=>rows.reduce((s,r)=>s+r.value,0);
function month(data,m){
 const rows=data.rows.filter(r=>r.date.startsWith(m)).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
 const groups={};
 for(const r of rows) (groups[r.k]??=[]).push(r);
 const list=inc=>Object.keys(groups).filter(k=>isIn(k)===inc).map(k=>({k,value:sum(groups[k]),count:groups[k].length})).sort((a,b)=>b.value-a.value);
 const exp=list(false),income=list(true),spent=sum(exp),earned=sum(income),cap=budget(data,m);
 return {rows,exp,income,spent,earned,cap,left:cap-spent,level:level(spent,cap)};
}
function anomalies(data,m){
 const begin=shift(m,-3);
 const history=data.rows.filter(r=>r.date>=begin&&r.date.slice(0,7)<=m&&!isIn(r.k))
   .sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id);
 const pool={},out=[];
 for(const r of history){
   const samples=pool[r.k]??=[];
   if(r.date.startsWith(m)&&samples.length>=3){
     const sorted=samples.slice().sort((a,b)=>a-b), mid=Math.floor(sorted.length/2);
     const median=(sorted[mid]+sorted[sorted.length-1-mid])/2;
     if(r.value>=median*1.8 && r.value-median>=500)out.push({r,median});
   }
   samples.push(r.value);
   if(samples.length>30)samples.shift();
 }
 return out.sort((a,b)=>(b.r.value-b.median)-(a.r.value-a.median));
}
function validate(data){
 if(!data||data.version!==1||!['zh','zh-Hant','en','es','ar','fr','ru','hi','pt','ja','de'].includes(data.lang)||!Array.isArray(data.rows)||data.rows.length>100000||
   !data.budgets||typeof data.budgets!=='object'||Array.isArray(data.budgets))throw Error('format');
 for(const [m,v] of Object.entries(data.budgets))if(!validDay(m+'-01')||!validAmount(v))throw Error('budget');
 if(data.username!==undefined&&(typeof data.username!=='string'||data.username.length>32))throw Error('username');
 if(data.material!==undefined&&!['flat','glass','frost'].includes(data.material))throw Error('material');
 if(data.theme!==undefined){
   const o=data.theme;
   if(!o||!['auto','dark','light'].includes(o.mode)||typeof o.color!=='string'||!/^#[a-f0-9]{6}$/i.test(o.color)||
      (o.custom!==undefined&&(typeof o.custom!=='string'||!/^#[a-f0-9]{6}$/i.test(o.custom)))||
      !['black','vivid','zoom'].every(k=>typeof o[k]==='boolean')||!Number.isInteger(o.scale)||o.scale<85||o.scale>125)throw Error('theme');
 }
 const ids=new Set();
 for(const r of data.rows){
   if(!Number.isSafeInteger(r.id)||r.id<=0||r.id>=1e15||ids.has(r.id)||!validAmount(r.value)||!validDay(r.date)||
     !keys.includes(r.k)||typeof r.note!=='string'||r.note.length>120)throw Error('entry');
   ids.add(r.id);
 }
 return data;
}
return {cats,keys,isIn,pad,day,shift,days,validDay,validAmount,amount,parse,budget,month,level,anomalies,validate};
})();
if(typeof module!=='undefined')module.exports=Pocket;
