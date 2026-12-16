'use strict';
const Plans=(()=>{
 const P=typeof Pocket==='undefined'?require('./core.js'):Pocket;
 const FX=typeof Finance==='undefined'?require('./finance.js'):Finance;
 const {validDay,validAmount}=P;
 const dates=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);
 function advance(d,cycle,anchor){
   if(cycle==='w')return FX.addDays(d,7);
   const ym=P.shift(d.slice(0,7),{m:1,q:3,h:6,y:12}[cycle]);
   return ym+'-'+P.pad(Math.min(anchor,P.days(ym)));
 }
 const annual={w:52,m:12,q:4,h:2,y:1};
 const validName=x=>typeof x==='string'&&x.trim().length>0&&x.length<=50;
 function check(data){
   for(const key of ['goals','subs']){
     const items=data[key]===undefined?[]:data[key],ids=new Set();
     if(!Array.isArray(items)||items.length>2000)throw Error('plans');
     for(const p of items){
       if(!Number.isSafeInteger(p.id)||p.id<=0||ids.has(p.id)||!validName(p.name)||!FX.codes.includes(p.unit)||!validAmount(p.value))throw Error('plan');
       ids.add(p.id);
       if(key==='goals'){
         if(!validDay(p.start)||(p.end!==''&&!validDay(p.end))||!(p.saved===0||validAmount(p.saved))||!Number.isInteger(p.icon)||p.icon<0||p.icon>99)throw Error('goal');
       }else{
         if(!validDay(p.next)||!['w','m','q','h','y'].includes(p.cycle)||!Number.isInteger(p.anchor)||p.anchor<1||p.anchor>31||
           ![0,1,3,7,-1].includes(p.lead)||typeof p.active!=='boolean'||typeof p.auto!=='boolean'||typeof p.logo!=='string'||!/^([0-9]{6,12}|vpn|custom)$/.test(p.logo)||
           (p.lastDue!==undefined&&!validDay(p.lastDue))||(p.last!==undefined&&!validDay(p.last)))throw Error('subscription');
       }
     }
   }
   return data;
 }
 // Advance the due date in the same transaction as its rows. Keep the original day for short months.
 function process(data,now,q){
   const rows=data.rows.slice(),unit=FX.base(data);
   let id=rows.reduce((v,r)=>Math.max(v,r.id+1),Date.now()),changed=false;
   const subs=(data.subs||[]).map(p=>{
     if(!p.active||p.next>now)return p;
     let {next,last,lastDue}=p;
     while(next<=now){
       if(p.auto&&(!last||next>last)){
         const row=FX.book({date:next,note:p.name,k:'subscription'},p.value,p.unit,unit,q);
         if(!validAmount(row.value)||rows.length>=100000)break;
         rows.push({...row,id:id++,subscription:p.id});last=next;
       }
       lastDue=next;next=advance(next,p.cycle,p.anchor);changed=true;
     }
     return {...p,next,lastDue,...(last?{last}:{})};
   });
   return changed?{...data,subs,rows}:data;
 }
 function forecast(g,now){
   const left=Math.max(0,g.value-g.saved),elapsed=dates(g.start,now),span=g.end?dates(now,g.end):null;
   const eta=g.saved&&elapsed>0&&left?Math.ceil(left*elapsed/g.saved):0;
   const date=eta>0&&eta<=60000?FX.addDays(now,eta):'';
   return {left,span,daily:span>0?Math.ceil(left/span):0,estimate:validDay(date)?date:''};
 }
 return {annual,check,dates,advance,process,forecast};
})();
if(typeof module!=='undefined')module.exports=Plans;
