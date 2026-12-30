
'use strict';
const {cats,keys,isIn,pad,day,shift,days,validDay,validAmount,parse,budget,month,anomalies,validate}=Pocket;
const $=s=>document.querySelector(s), main=$('main'), nav=$('nav'), dlg=$('dialog');
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const native=window.Wallet;
let db={version:1,lang:'zh',rows:[],budgets:{}}, loaded=true;
try{
 const raw=native?native.load():localStorage.wallet;
 if(raw)db=F.validateExtra(validate(JSON.parse(raw)));
}catch(e){loaded=false}
let today=day(),m=today.slice(0,7),tab='home',filter='all',search='',category='',split='out',draft=null,restoreData=null,year=0;
const current=()=>today.slice(0,7);
const name=categoryLabel;
const num=(v,d=2)=>(Math.abs(v)/100).toLocaleString(localeTag(),{minimumFractionDigits:d,maximumFractionDigits:2});
const money=(v,d=2)=>fmt(v,account(),d);
const plain=v=>!han()||account()!=='CNY'?money(v,0):num(v,0)+'元';
const dateStr=d=>!han()?localizedDate(d,{month:'short',day:'numeric'}):+d.slice(5,7)+'月'+ +d.slice(-2)+'日';
const monthStr=d=>!han()?localizedDate(d+'-01',{month:'long',year:'numeric'}):d.slice(0,4)+'年'+ +d.slice(-2)+'月';
const pct=(v,b)=>localizedNumber(b?v/b:0,{style:'percent',maximumFractionDigits:1});
const paths={
 layers:'M12 2 2 7.5 12 13l10-5.5zM2 12l10 5.5L22 12M2 16.5 12 22l10-5.5',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6',
 left:'M21 12H3M11 4l-8 8 8 8',
 mode:'M12 2l3 3h4v4l3 3-3 3v4h-4l-3 3-3-3H5v-4l-3-3 3-3V5h4zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 light:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M19 19l-1.4-1.4M5 19l1.4-1.4M19 5l-1.4 1.4',
 night:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
 auto:'M3 13a9 9 0 0 1 2-7M8 4l2-1M14 3l2 1M19 6q2 2 2 6M21 15A9 9 0 0 1 4 16M3 20v-5h5M12 8l1.4 2.6L16 12l-2.6 1.4L12 16l-1.4-2.6L8 12l2.6-1.4Z',
 swatches:'M7 5l10-3 5 15-10 4zM5 8v12h3M2 14v4M12 7h.1',
 palette:'M12 22a10 10 0 1 1 10-10c0 4-3 5-6 5h-2q-2 0-1 2t-1 3zM6.5 12h1M9 7.5h1M14 7h1M17 11h1',
 sync:'M3 11a9 9 0 0 1 16-5l2 2M21 3v5h-5M21 13a9 9 0 0 1-16 5l-2-2M3 21v-5h5',
 reset:'M11 2 6 6l5 4M6 6h7a8 8 0 1 1-8 9',
 half:'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M12 2v20M9 3v18M6 5v14M4 7v10',
 letters:'M2 5h13M8.5 5v14M13 10h9M17.5 10v9',
 info:'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M12 7v.5M12 11v6',
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1z',
 chart:'M3 21V13h3v8zM10 21V8h3v13zM17 21V3h3v18z',
 card:'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h4',
 more:'M10 2h4l.6 2.2 1.8.8 2-1.1 2.7 2.8-1 2 .8 1.7 2 .6v3l-2 .6-.8 1.8 1 2-2.7 2.7-2-1-1.8.8L14 23h-4l-.6-2.1-1.8-.8-2 1-2.7-2.7 1-2-.8-1.8-2-.6v-3l2-.6.8-1.7-1-2L5.6 4l2 1 1.8-.8zM15.5 12.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 add:'M5 12h14M12 5v14',back:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',chev:'M6 9l6 6 6-6',
 user:'M7.5 7a4.5 4.5 0 1 1 9 0 4.5 4.5 0 1 1-9 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
 cal:'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2zM3 9h18M8 2v4M16 2v4',
 down:'M12 3v16M5 12l7 7 7-7M5 22h14',up:'M12 21V4M5 11l7-7 7 7',
 sun:'M2 18h20M5 21h14M6 15a6 6 0 0 1 12 0M12 3v2M4 7l1.5 1.5M20 7l-1.5 1.5M2 14h1M21 14h1',
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14ZM18 3v6M15 6h6',
 meal:'M3 3v6q0 2 2 2h4q2 0 2-2V3M7 3v18M20 21V3q-5 1-5 7v4h5',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7z',cup:'M3 5h14v8a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 6h2a3 3 0 0 1 0 6h-2M2 22h17',
 car:'M3 10l2-6h14l2 6v8H3zM3 10h18M6 14h2M16 14h2M5 18v3M19 18v3',
 bag:'M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4',
 bill:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
 ticket:'M2 8V5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6zM15 5v3M15 11v2M15 16v3',
 heart:'M12 21 3 12C-2 4 8 0 12 7 16 0 26 4 21 12z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 dots:'M5 12h.5m6.5 0h.5m6.5 0h.5',
 wallet:'M20 7V4H5a2 2 0 0 0-2 2v12q0 2 2 2h16V8H5Q3 8 3 6M21 12h-5a2 2 0 0 0 0 4h5',
 search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0M15 15l6 6',
 send:'M12 20V4M5 11l7-7 7 7',close:'M5 5l14 14M19 5 5 19',check:'M4 12l5 5L20 6',
 edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
 bell:'M3 17q3-3 3-8a6 6 0 0 1 12 0q0 5 3 8zM10 21h4',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6'
};
const icon=(k,size=21)=>`<svg class="ico-${k}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==='dots'?3.5:1.85}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const btnIcon=i=>'<i class="themed">'+icon(i)+'</i>';
const badge=(i,c)=>!c?btnIcon(i):`<i style="background:${c}16;color:${c}">${icon(i)}</i>`;
const ci=k=>badge(cats[k][2],cats[k][3]);
const btn=(a,html,cls='',label='')=>`<button type="button" data-a="${a}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${html}</button>`;
const arrow=()=>icon('right',16);
const section=(title,to='',label=t('全部','See all'))=>`<div class="line section"><h2>${title}</h2>${to?btn(to,label+arrow(),'link'):''}</div>`;
const wave=`<svg class="wave" viewBox="0 0 220 112" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop stop-color="var(--wave)" stop-opacity=".07"/><stop offset="1" stop-color="var(--wave)" stop-opacity=".42"/></linearGradient></defs><path fill="url(#g)" d="M0 112C54 96 52 52 103 61S169 -3 220 14V112Z"/></svg>`;
const tabs=()=>[['home','home',t('首页','Home')],['review','chart',t('复盘','Insights')],['add','add',t('记一笔','Add')],['ledger','card',t('明细','Ledger')],['more','more',t('设置','Settings')]];
function greeting(username){
 const h=new Date().getHours();
 const hello=h<6?t('夜深了','Good evening'):h<12?t('早上好','Good morning'):h<18?t('下午好','Good afternoon'):t('晚上好','Good evening');
 return hello+(username?' '+username:'');
}
function heading(){
 const title={home:db.username?esc(greeting(db.username)):'Kane',review:t('复盘','Insights'),ledger:t('明细','Ledger')}[tab];
 const pick=!(tab==='ledger'&&ledgerMode!=='rows')&&!(tab==='review'&&reviewMode==='report');
 const dateLabel=m===current()?localizedDate(today,{month:'long',day:'numeric',weekday:'short'}):monthStr(m);
 const date=tab==='home'?btn('months',dateLabel+icon('chev',14),'homeDate',monthStr(m)):'';
 return `<header class="line pageTitle"><div class="grow">${date}<h1 id="headline">${title}</h1></div>
 <div class="line headTools">${pick&&tab!=='home'?btn('months',monthStr(m)+icon('chev',14),'pill month'):''}
 ${btn('more',avatar(),'round userFace',t('设置','Settings'))}</div></header>`;
}
function totals(x){
 return `<div class="pair cashflow">${[[true,x.earned,t('收入','Income')],[false,x.spent,t('支出','Expenses')]].map(([inc,v,label])=>btn('filter:'+(inc?'in':'out'),`<div><small>${icon(inc?'down':'up',14)}${label}</small><b>${money(v)}</b></div>`,'stat')).join('')}</div>`;
}
function warning(x){
 return x.level===3?t('已超支 ','Over budget by ')+money(-x.left):x.level===2?t('本月预算已用完','Budget fully used'):t('已用 ','Used ')+pct(x.spent,x.cap)+t('，仅剩 ',' · Only ')+money(x.left)+t('',' left');
}
// Fine lines echo the engraved pattern of a banknote.
const engraving=`<svg aria-hidden="true" class="engraving" viewBox="0 0 360 190" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width=".66">${Array.from({length:22},(_,i)=>`<path d="M${25+4*i} 210 C${268-1.6*i} ${176-6*i} ${218+5*i} ${20+6*i} 390 ${8+i*2.7}"/>`).join('')}</svg>`;
function hero(x,full=false){
 const cap=x.cap,ratio=cap?Math.min(1,x.spent/cap):0,value=cap?Math.abs(x.left):x.spent;
 const label=cap?t(x.left<0?'超出预算':'预算剩余',x.left<0?'Over budget':'Budget left'):t('本月支出','Monthly spending');
 const editLabel=cap?t('调整预算','Edit budget'):t('设置预算','Set budget');
 const summary=cap?(x.level>=2?warning(x):t('预算 ','Limit ')+money(cap,0)):t('设置每月生活费上限，开启余额提醒','Set a monthly limit for budget alerts');
 const percent=localizedNumber(ratio<1?Math.min(.99,ratio):1,{style:'percent',maximumFractionDigits:0});
 const ring=cap?`<span class="allowanceRing" aria-hidden="true">
   <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="36"/><circle class="arc" cx="40" cy="40" r="36" pathLength="100" stroke-dasharray="${ratio*100} 100" stroke-opacity="${ratio?1:0}"/></svg>
   <span><b>${percent}</b>${han()?'<small>'+t('已用 ','Used ')+'</small>':''}</span></span>`:'';
 return `<section class="card walletFace ${full?'full':''} level${x.level}">${engraving}
 ${btn('budget',`<div class="line"><div class="grow"><div class="walletLabel">${label} ${icon('edit',15)}</div>
 <strong class="${money(value).length>10?'long':''}">${money(value)}</strong>
 <div class="budgetNote">${summary}</div></div>
 ${ring||'<span class="setCap">'+editLabel+'</span>'}</div>`,'balance',editLabel+' · '+label+' '+money(value)+' · '+summary+(cap?' · '+t('已用 ','Used ')+pct(x.spent,cap):''))}
 ${full?totals(x):''}</section>`;
}
function row(r,recent=false){
 const inc=isIn(r.k),o=original(r);
 return btn('edit:'+r.id,ci(r.k)+`<div class="grow"><b>${esc(r.note||esc(r.raw?smartLabel(r):name(r.k)))}</b>${recent||r.note?'<small>'+(recent?dateStr(r.date)+(r.note?' · '+esc(r.raw?smartLabel(r):name(r.k)):''):esc(r.raw?smartLabel(r):name(r.k)))+'</small>':''}</div><b class="${inc?'positive':''}">${inc?'+':'−'}${money(r.value)}${o.unit!==account()?'<small class="original">'+fmt(o.amount,o.unit)+' · '+o.unit+'</small>':''}</b>`,'row');
}
function bars(x){
 const end=m===current()?+today.slice(-2):days(m);
 const data=Array.from({length:7},(_,i)=>{
   const n=end-6+i;
   const d=day(new Date(+m.slice(0,4),+m.slice(-2)-1,n));
   return {d,v:db.rows.reduce((a,r)=>r.date===d&&!isIn(r.k)?a+r.value:a,0)};
 });
 const peak=Math.max(1,...data.map(a=>a.v)),sum=data.reduce((s,a)=>s+a.v,0);
 return `<div class="card box"><div class="line"><h2>${m===current()?t('近七天支出','Last 7 days'):t('月末七天支出','Final 7 days')}</h2><b>${money(sum)}</b></div>
 <div class="bars">${data.map(({d,v})=>btn('daily:'+d,`<div class="bar" style="height:${v?Math.max(4,v/peak*72):2}px"><span>${v?compact(v):''}</span></div><small>${shortDate(d)}</small>`,'barcol')).join('')}</div></div>`;
}
function home(x){
 return hero(x,true)+`<form id="quick" class="card box"><div class="line"><h2>${t('一句话记账','Quick entry')}</h2>${btn('smartManage',t('规则','Rules'),'link')}${btn('add',t('手动记账','Manual')+arrow(),'link')}</div><div class="field">${icon('edit',19)}<input maxlength="100" id="words" enterkeyhint="done" autocomplete="off" placeholder="${t('试试「早餐五元」或「早饭5」','Try “Breakfast 5” or “Salary 3000”')}"><button class="send" aria-label="${t('保存','Save')}">${icon('send',20)}</button></div><div id="preview" aria-live="polite"></div></form>`+
 renewalBanner()+fxCard()+metalCard()+bars(x)+(x.exp.length?section(t('支出分类','Spending by category'),'review')+
 `<div class="three card categories">${x.exp.slice(0,3).map(a=>btn('cat:'+a.k,ci(a.k)+`<span>${name(a.k)}</span><b>${money(a.value,0)}</b><small>${pct(a.value,x.spent)}</small>`,'mini')).join('')}</div>`:'')+
 section(t('最近记录','Recent entries'),'ledger')+`<div class="card">${x.rows.slice(0,5).map(r=>row(r,true)).join('')||empty()}</div>`;
}
function empty(){return `<div class="empty">${badge('wallet')}${t('这个月还没有记录','No entries this month')}${btn('add',t('记第一笔','Add an entry'),'green')}</div>`}


function segments(options,val,a){
 return `<div class="seg">${options.map(([v,label])=>btn(a+':'+v,label,v===val?'selected':'')).join('')}</div>`;
}
function ledger(x){
 const head=segments(ledgerOptions(),ledgerMode,'ledgerTab');
 if(ledgerMode==='goals')return head+savingsPage();
 if(ledgerMode==='subs')return head+subPage();
 return head+hero(x)+heatmap()+segments([['all',t('全部','All')],['out',t('支出','Expenses')],['in',t('收入','Income')]],filter,'filter')+
 `<div class="field search">${icon('search',20)}<input type="search" id="search" placeholder="${t('搜索分类、备注或金额','Category, note or amount')}" value="${esc(search)}"></div>
 ${category?btn('uncat',name(category)+icon('close',15),'pill green'):''}<div id="results">${results(x)}</div>`;
}
function results(x){
 const groups={},q=search.trim().toLowerCase();
 for(const r of x.rows){
   if(category&&r.k!==category||filter!=='all'&&isIn(r.k)!==(filter==='in'))continue;
   if(![r.note,r.raw,r.detail,r.custom,r.wallet,SL.title(+r.group),...cats[r.k].slice(0,2),name(r.k),num(r.value),r.date,String(r.value/100),original(r).unit,String(original(r).amount/100)].join(' ').toLowerCase().includes(q))continue;
   (groups[r.date]??=[]).push(r);
 }
 return Object.entries(groups).map(([d,rows])=>{
   const total=rows.reduce((s,r)=>s+(isIn(r.k)?1:-1)*r.value,0);
   return `<div class="card"><div class="line group"><b>${d===today?t('今天 · ','Today · '):''}${dateStr(d)}</b><b class="${total>0?'positive':''}">${total>0?'+':''}${money(total)}</b></div>${rows.map(r=>row(r)).join('')}</div>`;
 }).join('')||(x.rows.length?`<div class="empty">${t('没有匹配的记录','No matches')}</div>`:empty());
}
function distribution(x){
 const inc=split==='in',list=inc?x.income:x.exp,total=inc?x.earned:x.spent;
 let start=0;
 const stops=list.map(a=>{
   const end=start+a.value*100/total,stop=cats[a.k][3]+' '+start+'% '+end+'%';
   start=end;return stop;
 });
 return `<div class="card box"><div class="line"><h2>${t('分类分布','Breakdown')}</h2>${segments([['out',t('支出','Expenses')],['in',t('收入','Income')]],split,'split')}</div>
 ${!list.length?`<div class="empty">${t('暂无记录','No entries')}</div>`:`<div class="donut" style="background:conic-gradient(${stops.join(',')})"><div><small>${inc?t('总收入','Income'):t('总支出','Spent')}</small><b>${money(total)}</b></div></div>
 <div class="table labels"><span>${t('分类','Category')}</span><span>${t('笔数','Count')}</span><span>${t('占比','Share')}</span><span>${t('金额','Amount')}</span></div>
 ${list.map(a=>btn('cat:'+a.k,`<span><em style="background:${cats[a.k][3]}"></em>${name(a.k)}</span><span>${a.count}</span><span>${pct(a.value,total)}</span><b>${money(a.value)}</b>`,'table')).join('')}`}</div>`;
}
function trend(x){
 const end=m===current()?+today.slice(-2):days(m);
 const vals=Array.from({length:end},()=>0);
 for(const r of x.rows)if(!isIn(r.k))vals[+r.date.slice(-2)-1]+=r.value;
 const max=Math.max(1,...vals),peak=vals.indexOf(max),dx=308/Math.max(1,end-1);
 const points=vals.map((v,i)=>(6+i*dx)+','+(97-v/max*85));
 const marks=Array.from(new Set([1,Math.round((end+1)/2),end]));
 return `<div class="card box"><div class="line"><h2>${t('每日支出','Daily spending')}</h2><small>${peak>=0?dateStr(m+'-'+pad(peak+1))+' · '+money(max):''}</small></div>
 <svg viewBox="0 0 320 125" class="trend"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--bar)"/><stop offset="1" stop-color="var(--pale)"/></linearGradient></defs>
 <path d="M6 12H314 M6 54H314 M6 97H314" stroke="var(--line)" stroke-dasharray="4 3"/>
 <polygon points="6,97 ${points.join(' ')} ${end===1?6:314},97" fill="url(#area)"/>
 <polyline points="${points.join(' ')}" fill="none" stroke="var(--plot)" stroke-width="2.5" stroke-linejoin="round"/>
 ${vals.map((v,i)=>`<circle cx="${6+i*dx}" cy="${97-v/max*85}" r="${i===peak?4:2}" fill="var(--card)" stroke="var(--plot)" stroke-width="1.6"/>`).join('')}
 ${marks.map(n=>`<text x="${8+(n-1)*dx*.985}" y="119" text-anchor="middle" font-size="11" fill="var(--muted)">${n}</text>`).join('')}</svg></div>`;
}
function insights(x){
 const odd=anomalies(db,m),next=shift(m,1),nextCap=budget(db,next);
 let msg='';
 const history=[1,2,3].map(i=>month(db,shift(m,-i))).filter(a=>a.spent);
 if(history.length&&x.exp.length){
   const higher=x.exp.map(a=>{
     const prev=history.reduce((total,h)=>total+(h.exp.find(b=>a.k===b.k)?.value||0),0);
     return {...a,avg:Math.round(prev/history.length)};
   }).filter(a=>a.avg>0&&a.value>=1.2*a.avg&&a.value-a.avg>=500)
     .sort((a,b)=>(b.value-b.avg)-(a.value-a.avg))[0];
   if(higher){
     const cat=name(higher.k),avg=money(higher.avg),save=money(higher.value-higher.avg);
     msg+=`<p>${t(cat+'本月已花 '+money(higher.value)+'，过去 3 个月中有记录的 '+history.length+' 个月平均为 '+avg+'。下月若回到这个水平，可少花 '+save+'。',cat+' is at '+money(higher.value)+', above the '+avg+' average for logged months in the last 3 months. Returning to that level would save '+save+' next month.','higher',cat,money(higher.value),avg,save)}</p>`;
   }
 }

 if(x.cap&&x.level)msg+=`<p class="warn">${warning(x)}</p>`;
 if(nextCap){
   const avg=money(Math.floor(nextCap/days(next)));
   msg+=`<p>${t('下月预算 '+money(nextCap,0)+'，平均每天 '+avg+'。','Next month’s budget is '+money(nextCap,0)+', or '+avg+' a day.','nextBudget',money(nextCap,0),avg)}</p>`;
   if(x.spent>nextCap){
     const gap=money(x.spent-nextCap),big=name(x.exp[0].k);
     msg+=`<p>${t('下月需比本月已记支出少花 '+gap+'。先复查占比最高的'+big+'（'+pct(x.exp[0].value,x.spent)+'），划出固定开销后再安排其余支出。','Cut '+gap+' from this month’s spending to stay within that limit. Review '+big+' first, your largest category at '+pct(x.exp[0].value,x.spent)+'. Set aside fixed costs before other purchases.','cut',gap,big,pct(x.exp[0].value,x.spent))}</p>`;
   }else if(x.exp.length>1 && m<current()){
     const top=x.exp[0],cap=money(Math.floor(top.value/x.spent*nextCap));
     msg+=`<p>${t(name(top.k)+'占支出 '+pct(top.value,x.spent)+'。按这个比例，下月可为这项预留 '+cap+'。',name(top.k)+' accounts for '+pct(top.value,x.spent)+'. At this share, set aside '+cap+' for it next month.','share',name(top.k),pct(top.value,x.spent),cap)}</p>`;
   }
 }else msg+=`<p>${t('先设置生活费上限，即可查看下月每天可用的金额。','Set a limit to see a daily allowance for next month.')}</p>`;
 return `<div class="card box"><h2>${t('异常消费','Unusual spending')}</h2>
 ${odd.map(({r,median})=>btn('edit:'+r.id,ci(r.k)+`<div class="grow"><b>${dateStr(r.date)} · ${name(r.k)}</b><small>${t('以往中位数 ','Past median ')}${money(median)}</small></div><b class="warn">${money(r.value)}</b>`,'row')).join('')||`<p>${t('暂未发现异常。每类至少有 3 笔历史记录后开始比较。','No flags yet. Each category needs at least 3 earlier entries.')}</p>`}
 <small>${t('对比当月及前 3 个月中此前最近 30 笔同类消费。达到中位数的 1.8 倍且至少高出 5 个账号货币单位时标记。','Flags amounts at least 1.8× the median and 5 account currency units higher. Uses up to 30 prior entries in the category from this month and the previous 3 months.')}</small>
 </div><div class="card box advice"><h2>${t('预算建议','Budget plan')}</h2>${budgetGuide(x)}${msg}${btn('nextbudget',t('设置下月预算','Set next month’s limit')+arrow(),'link green')}</div>`;
}
function review(x){
 if(reviewMode==='calendar')return reviewTabs()+calendar(x);
 if(reviewMode==='report')return reviewTabs()+reportPage();
 return reviewTabs()+overview(x);
}
function overview(x){
 const prev=month(db,shift(m,-1));
 const partial=m===current()&&+today.slice(-2)<days(m);
 if(partial)prev.spent=prev.rows.reduce((s,r)=>s+(!isIn(r.k)&&r.date.slice(-2)<=today.slice(-2)?r.value:0),0);
 const diff=x.spent-prev.spent;
 const change=prev.spent?`${diff>0?'↑ ':diff<0?'↓ ':''}${money(Math.abs(diff))} (${pct(Math.abs(diff),prev.spent)})`:partial?t('上月同期无支出','No spending in the prior period'):t('上月无支出','No expenses last month');
 return `<div class="card hero netSummary"><span>${t('本月结余 · 收入减支出','Net balance · Income less expenses')}</span><strong>${money(x.earned-x.spent)}</strong>
 <div class="sub ${diff>0&&prev.spent?'warn':''}">${prev.spent?(partial?t('支出较上月同期 ','Spending vs same period '):t('支出较上月 ','Spending vs last month ')):''}${change}</div></div>`+
 totals(x)+distribution(x)+trend(x)+insights(x)+btn('ledger',t('查看本月全部明细','All transactions')+arrow(),'card row');
}
let previousTab='home',previousScroll=0,capMonth='',toastTimer;
function edit(r){
 if(tab!=='edit'){previousTab=tab;previousScroll=window.scrollY}
 draft=r?{...r}:{k:'breakfast',note:'',date:m===current()?today:m+'-01',value:0};
 tab='edit';render();
 if(!r)$('#value').focus();
}
function picker(){
 const inc=isIn(draft.k);
 return segments([['out',icon('up',18)+t('支出','Expense')],['in',icon('down',18)+t('收入','Income')]],inc?'in':'out','direction')+
 `<div class="card box"><h2>${t('分类','Category')}</h2><div class="grid">${keys.filter(k=>isIn(k)===inc).map(k=>btn('pick:'+k,ci(k)+name(k),k===draft.k?'chosen':'')).join('')}</div></div>`;
}
function editor(){
 const o=draft.id?original(draft):{amount:draft.value,unit:draft.initCode||account()};
 return `<header class="line">${btn('back',icon('left'),'round',t('返回','Back'))}<h2>${draft.id?t('编辑记录','Edit entry'):t('记一笔','New entry')}</h2>${btn('save',t('保存','Save'),'green')}</header>
 <form id="manual"><div class="card hero"><label for="value">${t('金额','Amount')}</label>${wave}
 <div class="big">${currencyPicker(o.unit,'entryCode')}<input id="value" inputmode="decimal" autocomplete="off" maxlength="15" placeholder="0.00" value="${o.amount?o.amount/100:''}"></div></div>
 <div id="entryQuote" class="green"></div><div id="picker">${picker()}</div>
 <div class="card"><label class="row">${badge('cal')}${t('日期','Date')}<input id="date" type="date" min="1900-01-01" max="${today}" value="${draft.date}"></label>
 <label class="row">${badge('bill')}${t('备注','Note')}<input id="note" maxlength="120" placeholder="${t('可选','Optional')}" value="${esc(draft.note)}"></label></div>
 ${draft.matchKey&&!draft.explicit?'<label class="row"><input id="rememberSmart" type="checkbox">'+t('记住相同描述的分类','Remember this category')+'</label>':''}
 <button type="submit" class="primary">${icon('check')}${t('保存记录','Save entry')}</button></form>
 ${draft.id?btn('delete',t('删除记录','Delete entry'),'danger'):''}`;
}
function render(scroll=true){
 const prior=readScreen();
 applyLocale();
 const x=month(db,m);
 syncTheme();
 main.className=tab==='theme'||tab==='more'?tab:'';
 document.body.dataset.page=tab;
 nav.hidden=['edit','theme','fx'].includes(tab);
 nav.innerHTML=tabs().map(([a,i,n])=>btn(a,icon(i,a==='add'?30:23)+(a==='add'?'':'<span>'+n+'</span>'),a==='add'?'fab':tab===a?'active':'',n)).join('');
 main.innerHTML=tab==='fx'?fxPage(x):tab==='theme'?palettePage():tab==='more'?settings():tab==='edit'?editor():heading()+({home,review,ledger}[tab](x));
 if(tab==='fx')updateFx();
 if(tab==='edit')updateEntry();
 if(scroll)window.scrollTo(0,0);
 finishScreen(prior);refreshMetals();
}
function toast(message){
 if(dlg.open){let error=$('#error');if(!error){error=document.createElement('p');error.id='error';error.className='red';dlg.append(error)}error.textContent=message;return}
 const el=$('#toast');el.textContent=message;el.classList.add('show');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3400);
}
function modal(title,html){
 const opened=dlg.open;
 dlg.innerHTML=`<div class="sheetHandle" aria-hidden="true"></div><div class="line sheetTitle"><h2 id="sheetName">${title}</h2>${btn('close',icon('close',19),'round',t('关闭','Close'))}</div>${html}`;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;presentSheet(opened);
}
function saveData(data){
 try{
   F.validateExtra(validate(data));
   const raw=JSON.stringify(data);
   if(native){if(!native.store(raw))throw Error('save')}
   else localStorage.wallet=raw;
   db=data;syncJobs();return true;
 }catch(e){
   toast(t('保存失败，原账本未改动。请检查存储空间。','Could not save. Check device storage.'));return false;
 }
}
function commit(data,target,subtitle,entry){
 const before=month(db,target);
 if(!saveData(data))return;
 const x=month(db,target);
 if(entry&&tab==='home')quickDraft='';
 dlg.close();
 if(tab==='edit')tab=previousTab;
 if(tab==='ledger'&&entry){category='';filter='all';search=''}
 if(tab==='home'||entry)m=target;
 render();
 let alert='';
 if(x.level&&(x.level>before.level||x.spent>before.spent||x.cap<before.cap)){
   alert=warning(x);
   if(native&&target===current())native.alert(t('Kane · 预算提醒','Kane · Budget alert'),alert,x.level===before.level);
 }else if(native&&target===current()&&(x.spent!==before.spent||x.cap!==before.cap))native.clearAlert();
 if(entry)native?.confirmEntry?.();
 if(entry&&!isIn(entry.k)&&anomalies(db,target).some(a=>a.r.id===entry.id))alert+=(alert?'\n':'')+t('这笔比平时高，详情见复盘','Higher than usual. See Insights.');
 toast(subtitle+(alert?'\n'+alert:''));
}
function addRow(r,smartRules=db.smartRules){
 if(!validAmount(r.value)){toast(t('请输入有效金额，最多两位小数','Enter a positive amount with up to 2 decimals'));return}
 if(!validDay(r.date)||r.date>day()){toast(t('请选择今天或之前的日期','Choose today or an earlier date'));return}
 if(!r.id)r.id=db.rows.reduce((max,item)=>Math.max(max,item.id+1),Date.now());
 const rows=db.rows.filter(item=>item.id!==r.id).concat(r);
 commit({...db,rows,smartRules},r.date.slice(0,7),t('已记 · ','Saved · ')+summary(r),r);
}
function summary(r){
 const o=original(r);
 return dateStr(r.date)+' '+(r.note||name(r.k))+(!han()?' ':'')+(o.unit===account()?plain(r.value):fmt(o.amount,o.unit)+' ≈ '+money(r.value));
}
function quick(){
 submitSmart();
}
function revealPreview(){
 const box=$('#quick');
 if(!box||document.activeElement!==$('#words'))return;
 const bottom=box.getBoundingClientRect().bottom;
 const usable=innerHeight-nav.getBoundingClientRect().height-15;
 if(bottom>usable)window.scrollBy(0,bottom-usable);
}
window.addEventListener('resize',()=>requestAnimationFrame(revealPreview));
document.addEventListener('focusin',e=>{if(e.target.id==='words')requestAnimationFrame(revealPreview)});
function preview(){
 requestAnimationFrame(revealPreview);
 smartPreview();
}
function manual(){
 const v=amount($('#value').value);
 let r=F.book({...draft},v,$('#entryCode').value,account(),quotes);
 delete r.initCode;
 let rules=db.smartRules;
 const rule={key:r.matchKey,k:r.k,group:0,label:''};
 if(r.raw&&db.rows.find(x=>x.id===r.id)?.k!==r.k)r=changeClass(r,rule);
 if($('#rememberSmart')?.checked)rules=rulesOf().filter(x=>x.key!==rule.key).concat(rule);
 addRow({...r,date:$('#date').value,note:$('#note').value.trim()},rules);
}
function limit(target){
 capMonth=target;const v=budget(db,target);
 modal(t('生活费预算','Spending limit'),`<form id="cap"><p>${monthStr(target)}</p><label class="field">${account()}<input id="limit" inputmode="decimal" autocomplete="off" maxlength="15" value="${v?v/100:''}" placeholder="${t('输入每月上限','Monthly limit')}"></label>
 <p>${t('从该月开始沿用，直到下次设置。达到 80% 时提醒。','Applies from this month until the next limit you set. Alerts start at 80%.')}</p>
 <button class="primary">${t('保存预算','Save budget')}</button></form>`);
 $('#limit').focus();$('#limit').select();
}
function saveLimit(){
 const value=amount($('#limit').value);
 if(!value){toast(t('请输入大于零的预算','Enter a positive limit'));return}
 const target=capMonth;
 commit({...db,limits:{...db.limits,[target]:{unit:account(),amount:value}},budgets:{...db.budgets,[target]:value}},target,t('已保存 ','Saved ')+monthStr(target)+' · '+money(value,0));
 if(native&&!native.enabled()&&!localStoragePrompted){
   localStoragePrompted=true;
   modal(t('开启系统通知？','Enable notifications?'),`<p>${t('达到预算提醒线时通知你。不开启也能在应用里看到提醒。','Get notified at budget thresholds. In-app warnings stay on either way.')}</p>`+btn('notify',t('开启通知','Enable notifications'),'primary')+btn('close',t('暂不开启','Later'),'danger muted'));
 }
}
let localStoragePrompted=false;
function months(){
 modal(t('选择月份','Choose a month'),`<div class="line year">${btn('year:-1',icon('back'),'round')}<b>${year}</b>${btn('year:1',arrow(),'round')}</div>
 <div class="months">${Array.from({length:12},(_,i)=>{
   const dt=year+'-'+pad(i+1);
   return `<button data-a="month:${dt}" class="${m===dt?'selected':''}" ${dt>current()?'disabled':''}>${localizedDate(dt+'-01',{month:'short'})}</button>`;
 }).join('')}</div>${btn('month:'+current(),t('回到本月','This month'),'primary') }`);
}
function goBack(){
 if(dlg.open){dismissSheet();return true}
 if(tab==='fx'){tab='home';render();window.scrollTo(0,parentY);return true}
 if(tab==='theme'){tab='more';render();window.scrollTo(0,parentY);return true}
 if(tab==='edit'){tab=previousTab;render();window.scrollTo(0,previousScroll);return true}
 if(tab!=='home'){tab='home';render();return true}
 if(m!==current()){m=current();render();return true}
 return false;
}
function fileResult(kind){toast(kind==='report'?t('报告已导出','Report exported'):kind==='ok'?t('备份已保存','Backup saved'):t('操作失败，请检查文件或存储空间','Could not complete. Check the file or available storage.'))}
function receiveBackup(raw){
 try{restoreData=F.validateExtra(validate(JSON.parse(raw)))}
 catch(e){toast(t('备份无效，账本未改动','Invalid backup. Ledger unchanged.'));return}
 modal(t('确认恢复？','Restore backup?'),`<p>${t('备份中有 '+restoreData.rows.length+' 条记录。恢复将覆盖当前全部账本和设置，建议先导出当前备份。','This will replace all entries and settings with '+restoreData.rows.length+' backed-up entries. Export your current data first.','restore',restoreData.rows.length)}</p>`+btn('confirmrestore',t('覆盖并恢复','Replace and restore'),'primary')+btn('close',t('取消','Cancel'),'danger muted'));
}
function act(action){
 const [a,v]=action.split(':');
 if(smartAction(a,v))return;
 if(metalAction(a,v)||savingsAction(a,v)||surfaceAction(a,v)||kaneAction(a,v)||planAction(a,v)||extraAction(a,v))return;
 if(['ledger','cat','filter','daily'].includes(a))ledgerMode='rows';
 if(['home','review','ledger','more'].includes(a)){reviewMode='overview';tab=a;filter='all';search='';category='';split='out';render();return}
 switch(a){
   case 'back':goBack();break;
   case 'theme':parentY=scrollY;tab='theme';render();break;
   case 'username':editUsername();break;
   case 'tone':saveTheme({vivid:v==='vivid'});break;
   case 'mode':saveTheme({mode:v,black:v==='light'?false:pref().black});break;
   case 'toggle':saveTheme({[v]:!pref()[v],...(v==='black'&&!pref().black?{mode:'dark'}:{})});break;
   case 'color':saveTheme({color:palettes[+v][0]});break;
   case 'resetTheme':saveTheme({...themeDefaults,custom:undefined});break;
   case 'custom':editColor();break;
   case 'files':
     modal(t('备份与恢复','Backup & restore'),'<p>'+t('备份包含未加密的账目、目标、订阅、头像、用户名和设置，请妥善保管。','Backups include unencrypted records, goals, subscriptions, photo, username and settings. Keep them private.')+' '+st('backup')+'</p>'+
       btn('backup',icon('up')+t('导出备份','Export backup'),'primary')+
       btn('restore',icon('down')+t('从备份恢复','Restore backup'),'danger muted'));
     break;
   case 'about':
     modal('Kane'+' V1.7.4','<p>'+st('private')+'</p><p>'+t('支出达到 80%、用完预算或超支时提醒。收入单独统计，不增加可用预算。','Alerts at 80%, 100% and over budget. Income does not raise your limit.')+'</p>');
     break;
   case 'close':dismissSheet();break;
   case 'months':year=+m.slice(0,4);months();break;
   case 'year':year=Math.min(+today.slice(0,4),Math.max(1900,year+Number(v)));months();break;
   case 'month':reportDate='';selectedDate='';m=v;search='';category='';dlg.close();render();break;
   case 'budget':limit(m);break;
   case 'nextbudget':limit(shift(m,1));break;
   case 'lang':selectionDialog();break;
   case 'language':
     if(Object.hasOwn(languageNames,v)&&saveData({...db,lang:v})){
       dlg.close();render(false);
     }break;
   case 'add':if(tab==='ledger'&&ledgerMode==='goals'){if(savingsMode==='balances')assetPicker();else goalForm()}else if(tab==='ledger'&&ledgerMode==='subs')library();else edit();break;
   case 'edit':dlg.close();edit(db.rows.find(r=>r.id===+v));break;
   case 'pick':case 'direction':
     draft.k=a==='pick'?v:v==='in'?(isIn(draft.k)?draft.k:'salary'):(isIn(draft.k)?'breakfast':draft.k);
     $('#picker').innerHTML=picker();break;
   case 'save':manual();break;
   case 'delete':modal(t('删除这笔记录？','Delete this entry?'),`<p>${esc(summary(draft))}</p>`+btn('confirmdelete',t('确认删除','Delete'),'primary remove'));break;
   case 'confirmdelete':commit({...db,rows:db.rows.filter(r=>r.id!==draft.id)},draft.date.slice(0,7),t('已删除','Deleted'));break;
   case 'filter':{const open=tab!=='ledger';filter=v;category='';tab='ledger';render(false);if(open)revealResults();break;}
   case 'split':split=v;render(false);break;
   case 'cat':tab='ledger';category=v;filter=isIn(v)?'in':'out';search='';render();revealResults();break;
   case 'daily':m=v.slice(0,7);tab='ledger';search=v;category='';filter='out';render();revealResults();break;
   case 'uncat':category='';render();break;
   case 'notify':dlg.close();if(native)native.notifications();else toast(t('已启用应用内提醒','In-app alerts enabled'));break;
   case 'backup':dlg.close();
     if(native){if(saveData(db))native.backup()}
     else{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));link.download='Kane.json';link.click()}
     break;
   case 'restore':dlg.close();
     if(native)native.restore();
     else{const f=document.createElement('input');f.type='file';f.onchange=async()=>receiveBackup(await f.files[0].text());f.click()}
     break;
   case 'confirmrestore':
     if(restoreData&&saveData(restoreData)){if(native)native.clearAlert();restoreData=null;quickDraft='';readQuotes();postDue();refreshMarket();dlg.close();m=current();act('home');toast(t('已恢复','Restored'))}
     break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');
 if(b){e.preventDefault();act(b.dataset.a)}
 if(e.target===dlg&&e.clientY<dlg.getBoundingClientRect().top)dismissSheet();
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='quick')quick();
 if(e.target.id==='manual')manual();
 if(e.target.id==='cap')saveLimit();
});
document.addEventListener('input',e=>{
 if(e.target.id==='words'){quickDraft=e.target.value;preview()}
 if(e.target.id==='search'){search=e.target.value;$('#results').innerHTML=results(month(db,m))}
});
function resumeWallet(foreground=false){
 if(!loaded)return;
 if(foreground){refreshMetals(true);refreshMarket();syncReminders(true);if(dlg.open&&$("#reminderList"))reminderList()}
 syncTheme();
 if(tab==='home'&&$('#headline')&&db.username)$('#headline').textContent=greeting(db.username);
 const now=day();
 if(now!==today&&tab!=='edit'&&!dlg.open){
   const follow=m===current(),words=$('#words')?.value;today=now;postDue();syncJobs();
   if(follow)m=current();
   render(false);
   if(words&&$('#words')){$('#words').value=words;preview()}
 }else if(!dlg.open&&(tab==='more'||(tab==='ledger'&&ledgerMode==='subs')))render(false);
}
if(loaded){
 readQuotes();readMetals();postDue();syncJobs();render();refreshQuotes();refreshMarket();setInterval(resumeWallet,60000);
}else main.textContent='无法读取账本，已停止写入以保护原始数据。 Ledger unreadable. Writes paused.';

