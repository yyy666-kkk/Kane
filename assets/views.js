
'use strict';
const F=Finance, currencies=F.currencies;
let quotes=F.initial,rateState='initial',refreshing=false,manualRefresh=false;
let fxFrom='USD',fxTo='CNY',fxInput='100',reviewMode='overview',selectedDate='',reportKind='month',reportDate='',heatOpen=true;
const account=()=>F.base(db), unitName=currencyLabel;
const original=r=>F.rawOf(r,account());
const fmt=(v,c,d=2)=>{
 const s=(v<0?'−':'')+currencies[c][2]+num(v,d);
 return db.lang==='ar'?'\u2066'+s+'\u2069':s;
};
const compact=v=>Math.abs(v)<100000?num(v,0):new Intl.NumberFormat(localeTag(),{notation:'compact',maximumFractionDigits:1}).format(Math.abs(v)/100);
function readQuotes(){
 try{
   const raw=native?native.lastQuotes():localStorage.quotes;
   if(raw){
     const saved=F.checkQuote(JSON.parse(raw));
     if(saved.time>=quotes.time){quotes=saved;rateState='cached'}
   }
 }catch(e){}
 fxTo=account();fxFrom=fxTo==='USD'?'CNY':'USD';
}
function refreshQuotes(manual=false){
 if(refreshing||!loaded)return;
 if(!native){if(manual)toast(t('预览使用内置参考价','Preview uses bundled rates'));return}
 refreshing=true;manualRefresh=manual;
 paintQuotes();native.fetchQuotes();
}
function receiveQuotes(status,html){
 refreshing=false;
 if(status==='ok'){
   try{
     const next=F.parseSheet(html);
     if(next.time<quotes.time)throw Error('old');
     const raw=JSON.stringify(next);
     if(native)native.cacheQuotes(raw);else localStorage.quotes=raw;
     quotes=next;rateState='current';
     if(manualRefresh)toast(t('已取得最新公布牌价','Latest published rates received'));
   }catch(e){status='failed'}
 }
 if(status!=='ok'){
    rateState=status;
    const message=status==='offline'?t('无可用网络，将使用之前保存的汇率进行换算','No network available. Using previously saved exchange rates.'):t('汇率暂时无法更新，将使用已保存的汇率','Update failed. Using saved exchange rates.');
    if(!dlg.open)toast(message);
    else{let note=$('#rateNotice');if(!note){note=document.createElement('small');note.id='rateNotice';dlg.append(note)}note.textContent=message}
 }
 manualRefresh=false;paintQuotes();
 if(tab==='ledger'&&((ledgerMode==='subs'&&!dlg.open)||(ledgerMode==='goals'&&savingsMode==='balances')))render(false);
}
function paintQuotes(){
 paintMetals();
 if($('#fxInfo'))$('#fxInfo').innerHTML=fxInfo();
 if($('#quote'))$('#quote').innerHTML=quoteLine();
 if($('#fxAmount'))updateFx();
 if($('#words')?.value)preview();
 if($('#entryCode'))updateEntry();
}
function fxInfo(){
 const label=refreshing?t('更新中…','Updating…'):rateState==='current'?t('最新公布','Published'):quotes===F.initial?t('内置参考','Bundled'):t('已保存','Saved');
 return `<small>${t('中国银行','Bank of China')} · ${label} · <bdi dir="ltr">${quotes.time.slice(0,-3)}</bdi> ${t('北京时间','CST')}</small>`;
}
window.addEventListener('online',()=>{
 if(typeof loaded!=='undefined'&&loaded&&!document.hidden&&['offline','failed'].includes(rateState))refreshQuotes();
});
const fxRatio=()=>localizedNumber(F.price(quotes,fxFrom,fxTo),{maximumFractionDigits:7});
const flagFor={CNY:'cn',USD:'us',EUR:'eu',JPY:'jp',GBP:'gb',HKD:'hk',MOP:'mo',SGD:'sg',AUD:'au',CAD:'ca',KRW:'kr',THB:'th',CHF:'ch',NZD:'nz',MYR:'my',PHP:'ph',AED:'ae',SEK:'se',DKK:'dk',NOK:'no',MXN:'mx',PLN:'pl'};
const flag=c=>'<img class="flag" width="28" height="21" alt="" src="flags/'+flagFor[c]+'.svg">';
function quoteLine(){return `<b>1 ${fxFrom} ≈ ${fxRatio()} ${fxTo}</b>`}
function fxCard(){
 return `<section class="card box fxCard"><div class="line"><h2>${t('多币种与汇率','Currencies & rates')}</h2>${btn('fx',t('换算','Convert')+arrow(),'link green')}</div>
 ${btn('fx',`${flag(fxFrom)}<span id="quote" class="grow">${quoteLine()}</span>${flag(fxTo)}`,'fxQuote')}
 <div id="fxInfo">${fxInfo()}</div></section>`;
}
function currencyPicker(c,id){
 return `<label class="currencyPick">${flag(c)}${c}${icon('chev',14)}<select id="${id}" aria-label="${unitName(c)}">${F.codes.map(k=>`<option value="${k}" ${c===k?'selected':''}>${k} · ${unitName(k)}</option>`).join('')}</select></label>`;
}
function fxPage(x){
 const groups={};
 for(const r of x.rows){
   const o=original(r),g=groups[o.unit]??={income:0,spent:0,net:0};
   const inc=isIn(r.k);
   g[inc?'income':'spent']+=o.amount;g.net+=inc?r.value:-r.value;
 }
 return `<header class="line">${btn('back',icon('left'),'round',t('返回','Back'))}<h2>${t('多币种与汇率','Currencies & rates')}</h2>${btn('rates',icon('sync'),'round',t('刷新汇率','Refresh rates'))}</header>
 <div class="card box">
 <div class="line fxRow">${currencyPicker(fxFrom,'fxFrom')}<input id="fxAmount" inputmode="decimal" maxlength="15" value="${esc(fxInput)}" aria-label="${t('换算金额','Amount')}"></div>
 <div class="line swap"><div class="grow"></div>${btn('swap',icon('sync'),'round green',t('互换','Swap'))}<div class="grow"></div></div>
 <div class="line fxRow">${currencyPicker(fxTo,'fxTo')}<b id="fxResult"></b></div>
 <div id="quote">${quoteLine()}</div><div id="fxInfo">${fxInfo()}</div>
 ${btn('fxAdd',icon('add')+t('按原币记一笔','Record original amount'),'primary')}
 <small>${t('按中行现汇买卖均价换算，仅供记账参考。更新不改动已入账的金额。','Uses the midpoint of Bank of China spot quotes for reference. Updates leave booked amounts unchanged.')}</small>
 </div>
 ${btn('account',badge('wallet')+`<div class="grow">${t('账号货币','Account currency')}</div>${account()} ${arrow()}`,'row card')}
 <section class="card box"><div class="line"><h2>${t('各币种收支','By currency')}</h2><small>${monthStr(m)}</small></div>
 ${Object.entries(groups).map(([c,g])=>`<div class="fxGroup"><div class="line"><b>${flag(c)} ${c}</b><small>${t('折算结余','Net')} ${money(g.net)}</small></div><div class="line"><span class="positive">+${fmt(g.income,c)}</span><span class="red">−${fmt(g.spent,c)}</span></div></div>`).join('')||`<p>${t('这个月还没有记录','No entries this month')}</p>`}
 <div class="line fxGroup"><b>${t('合计结余','Total net')}</b><b>${money(x.earned-x.spent)}</b></div></section>`;
}
function updateFx(){
 const amountIn=amount(fxInput);
 $('#fxResult').textContent=amountIn?num(F.convert(amountIn,fxFrom,fxTo,quotes)):'—';
}
function chooseAccount(){
 modal(t('账号货币','Account currency'),`<div class="field">${icon('search')}<input id="findCode" placeholder="${t('搜索货币名称或代码','Search currency or code')}"></div><div class="currencyList">${F.codes.map(c=>btn('unit:'+c,`${flag(c)}<span class="grow">${unitName(c)}</span>${c} ${c===account()?icon('check'):''}`,'row')).join('')}</div>`);
}
let proposed=null;
function propose(c){
 if(c===account()){dlg.close();return}
 try{proposed=F.rebase(db,c,quotes)}
 catch(e){toast(t('部分金额折算后不足 0.01，已保留原货币。','Some amounts would round to zero. No changes made.'));return}
 const x=month(proposed,m);
 modal(t('改用 ','Switch to ')+c+'?',`<p>${t('所有月份的账单和预算将按保存的牌价折算，原币金额保留。切回入账货币时恢复入账金额。','Recalculate all months and budgets using saved rates. Original amounts are kept. Returning to the booked currency restores the booked value.')}</p>
 <p>${monthStr(m)} · ${t('支出','Expenses')} ${fmt(x.spent,c)}<br>${t('预算','Budget')} ${x.cap?fmt(x.cap,c):'—'}</p>${fxInfo()}${btn('confirmUnit',t('确认切换','Confirm'),'primary')+btn('close',t('取消','Cancel'),'danger muted')}`);
}
function updateEntry(){
 const a=amount($('#value').value),c=$('#entryCode').value;
 const booked=F.book(draft,a,c,account(),quotes);
 $('#entryQuote').textContent=c===account()?'':a?t('折合 ','Equivalent ')+money(booked.value)+' · '+account():'1 '+c+' ≈ '+localizedNumber(F.price(quotes,c,account()),{maximumFractionDigits:7})+' '+account();
}
function avatar(){
 return db.avatar?`<img class="portrait" alt="" src="data:image/jpeg;base64,${db.avatar}">`:db.username?'<span class="monogram">'+esc(Array.from(db.username.trim())[0]||'K').toUpperCase()+'</span>':icon('user',23);
}
function avatarMenu(){
 modal(t('头像','Profile photo'),`<div class="previewPhoto">${avatar()}</div>${btn('choosePhoto',t('从手机选择图片','Choose a photo'),'primary')}${db.avatar?btn('clearPhoto',t('移除头像','Remove photo'),'danger'):''}<small>${t('图片居中裁为正方形，保存在本机。','A centered square crop is stored on your device.')}</small>`);
}
function receiveAvatar(base64){
 if(saveData({...db,avatar:base64||undefined})){
   dlg.close();render(false);toast(t('头像已更新','Profile photo updated'));
 }
}
function browsePhoto(){
 dlg.close();
 if(native){native.chooseAvatar();return}
 const f=document.createElement('input');f.type='file';f.accept='image/*';
 f.onchange=async()=>{
   try{
     const pic=await createImageBitmap(f.files[0]),c=document.createElement('canvas'),s=Math.min(pic.width,pic.height);
     c.width=c.height=256;c.getContext('2d').drawImage(pic,(pic.width-s)/2,(pic.height-s)/2,s,s,0,0,256,256);
     receiveAvatar(c.toDataURL('image/jpeg',.88).split(',')[1]);
   }catch(e){fileResult('fail')}
 };f.click();
}


function heatmap(){
 const y=m.slice(0,4),first=y+'-01-01',last=y+'-12-31';
 const map=F.daily(db.rows.filter(r=>r.date.startsWith(y)));
 const peak=Math.max(1,...Object.values(map).map(d=>d.spent));
 const spentDates=Object.values(map).filter(d=>d.spent).length;
 const cells=Array.from({length:F.weekday(first)},()=>'<span></span>');
 for(let d=first;d<=last;d=F.addDays(d,1)){
   const value=map[d]?.spent||0;
   const step=value?Math.max(1,Math.ceil(Math.sqrt(value/peak)*4)):0;
   cells.push(`<button class="heat h${step}" data-a="heat:${d}" ${d>today?'disabled':''} aria-label="${d} ${money(value)}" title="${d} · ${money(value)}"></button>`);
 }
 return `<section class="card box heatBox">${btn('showHeat',`<h2>${t('消费热力图','Spending heatmap')}</h2><span class="grow"></span>${y} ${icon(heatOpen?'chev':'right',16)}`,'heatTitle')}
 ${heatOpen?`<div class="heatLabels">${Array.from({length:12},(_,i)=>'<span>'+(i+1)+t('月','')+'</span>').join('')}</div>
 <div class="heatGrid" style="grid-template-columns:repeat(${Math.ceil(cells.length/7)},1fr)">${cells.join('')}</div>
 <div class="line heatFooter"><small>${t(spentDates+' 天有支出',spentDates+' spending days','daysSpent',spentDates)}</small><small>${t('低','Low')} ${[0,1,2,3,4].map(i=>`<span class="heat h${i}"></span>`).join('')} ${t('高','High')}</small></div>`:''}</section>`;
}
function reviewTabs(){
 return segments([['overview',t('月度概览','Overview')],['calendar',t('消费日历','Calendar')],['report',t('财务报告','Reports')]],reviewMode,'sub');
}
const weekNames=()=>han()?['一','二','三','四','五','六','日']:Array.from({length:7},(_,i)=>localizedDate('2024-01-0'+(i+1),{weekday:['ar','hi','de','fr','pt','es'].includes(db.lang)?'narrow':'short'}));
function calendar(x){
 const map=F.daily(x.rows),max=Math.max(1,...Object.values(map).map(d=>d.spent));
 if(!selectedDate.startsWith(m))selectedDate=m===current()?today:x.rows[0]?.date||m+'-01';
 const detail=F.summary(map[selectedDate]?.rows||[]);
 const active=Object.values(map).filter(v=>v.spent).length;
 return `<div class="card box calendar">
 <div class="line">${btn('calMove:-1',icon('back'),'round',t('上个月','Previous month'))}<h2>${monthStr(m)}</h2>${m<current()?btn('calMove:1',icon('right'),'round',t('下个月','Next month')):btn('calToday',t('今天','Today'),'link green')}</div>
 <div class="dayGrid">${weekNames().map(k=>'<small>'+k+'</small>').join('')}${'<span></span>'.repeat(F.weekday(m+'-01'))}
 ${Array.from({length:days(m)},(_,i)=>{
    const d=m+'-'+pad(i+1),v=map[d]?.spent||0,inc=map[d]?.income||0;
    return `<button data-a="day:${d}" ${d>today?'disabled':''} aria-label="${d} ${money(v)}" class="dateCell ${d===selectedDate?'picked':''}" aria-pressed="${d===selectedDate}">
    <span class="disc d${v?Math.ceil(v/max*4):0} ${inc?'hasInc':''}">${localizedNumber(i+1)}</span><small>${v?compact(v):inc?'+'+compact(inc):''}</small></button>`;
 }).join('')}</div>
 <div class="line calFoot"><small>${t(active+' 天有支出',active+' spending days','daysSpent',active)} · ${account()}</small><small>${t('低','Low')} <em class="d1"></em><em class="d2"></em><em class="d3"></em><em class="d4"></em> ${t('高','High')}　<span class="positive">● ${t('收入','Income')}</span></small></div></div>
 <section class="card"><div class="line box"><h2>${dateStr(selectedDate)}</h2>${btn('dayAdd',icon('add',17)+t('记一笔','Add'),'link green')}</div>
 ${trio(detail)}${detail.rows.map(r=>row(r)).join('')||`<div class="empty">${t('这一天没有账单','No entries for this day')}</div>`}</section>`;
}
function trio(x){
 return `<div class="trio">${[[t('收入','Income'),x.earned,'positive'],[t('支出','Spent'),x.spent,'red'],[t('结余','Net'),x.net,'']].map(([label,v,c])=>`<div><small>${label}</small><b class="${c}">${money(v)}</b></div>`).join('')}</div>`;
}
function reportData(){
 if(!reportDate)reportDate=m===current()?today:m+'-'+days(m);
 return F.report(db.rows,reportDate,reportKind,today);
}
function ring(list,total){
 let start=0;
 const stops=list.map(([k,v])=>{
   const end=start+v*100/total,seg=cats[k][3]+' '+start+'% '+end+'%';start=end;return seg;
 });
 return `<div class="repRing" style="background:${stops.length?'conic-gradient('+stops.join(',')+')':'var(--control)'}"><span></span></div>`;
}
const kindTitle=()=>({week:t('周报','Weekly'),month:t('月报','Monthly'),year:t('年报','Annual')})[reportKind];
function reportPage(){
 const x=reportData(),max=Math.max(1,...x.bars.map(v=>Math.max(v.spent,v.earned)));
 const delta=(a,b)=>!b?t('无可比数据','No baseline'):(a>b?'↑ ':a<b?'↓ ':'')+pct(Math.abs(a-b),b);
 const range=displayDate(x.start)+' — '+displayDate(x.end);
 const top=x.exp[0];
 return `<section class="card box report">
 <div class="line">${segments([['week',t('周报','Week')],['month',t('月报','Month')],['year',t('年报','Year')]],reportKind,'period')}${btn('repToday',t('回到今天','Today'),'link green')}</div>
 <div class="repNav">${btn('repMove:-1',icon('back',17),'round',t('上一期','Previous'))}<b>${range}</b><button class="round" data-a="repMove:1" ${x.full>=today?'disabled':''}>${icon('right',17)}</button></div>
 ${trio(x)}
 <div class="repBars">${x.bars.map((b,i)=>{
   const label=reportKind==='week'?weekNames()[i]:reportKind==='year'?i+1:b.a===b.b?+b.a.slice(-2):(+b.a.slice(-2))+'–'+(+b.b.slice(-2));
   return btn('bucket:'+i,`<span><i style="height:${b.earned/max*100}%"></i><i style="height:${b.spent/max*100}%"></i></span><small>${label}</small>`);
 }).join('')}</div>
 <div class="line graphKey"><small>${account()} · ${reportKind==='year'?t('月份','Month'):t('日期','Day')}</small><small><span class="positive">● ${t('收入','Income')}</span>　<span class="red">● ${t('支出','Expenses')}</span></small></div>
 </section>
 <section class="card box">
 <div class="line"><h2>${t('上期对比','Prior period')}</h2><small>${x.previous.map(displayDate).join(' – ')}</small></div>
 ${[['earned',t('收入','Income')],['spent',t('支出','Spent')]].map(([k,title])=>`<div class="line compare"><span>${title}</span><small>${money(x.prev[k])} → ${money(x[k])}</small><b>${delta(x[k],x.prev[k])}</b></div>`).join('')}
 </section>
 <section class="card box">
 <div class="line"><h2>${t('收支构成','Breakdown')}</h2>${btn('export',icon('up',16)+t('导出报告','Export'),'link green')}</div>
 <div class="pair repPair">${[[x.inc,x.earned,t('收入','Income')],[x.exp,x.spent,t('支出','Expenses')]].map(([list,total,label])=>`<div>${ring(list,total)}<b>${label}</b>${list.map(([k,v])=>`<small><em style="background:${cats[k][3]}"></em>${name(k)} · ${pct(v,total)}</small>`).join('')}</div>`).join('')}</div>
 </section>
 <section class="card box advice"><h2>${t('消费习惯','Spending habits')}</h2>
 <p>${t('本期有 '+x.active+' 天发生支出，日均支出 '+money(x.avg)+'。',x.active+' spending days. Average per calendar day: '+money(x.avg)+'.','dailyAvg',x.active,money(x.avg))}</p>
 ${top?`<p>${t(name(top[0])+'占比最高，共 '+money(top[1])+'，占支出的 '+pct(top[1],x.spent)+'。',name(top[0])+' leads at '+money(top[1])+' ('+pct(top[1],x.spent)+').','topCat',name(top[0]),money(top[1]),pct(top[1],x.spent))}</p><p>${t('单日支出最高为 ','Peak day ')+displayDate(x.peak)+' · '+money(x.peakValue)}</p>`:''}</section>
 ${btn('export',icon('up')+t('导出财务报告','Export report'),'primary')}`;
}
function exportData(){
 const x=reportData();
 const lines=[
 [t('Kane · 财务报告','Kane · Report'),kindTitle(),account()],
 [t('本期','Period'),x.start,x.end],
 [t('收入','Income'),x.earned/100],[t('支出','Expenses'),x.spent/100],[t('结余','Net'),x.net/100],
 [t('上期','Prior period'),...x.previous],[t('上期收入','Previous income'),x.prev.earned/100],[t('上期支出','Previous expenses'),x.prev.spent/100],
 [t('日均支出','Daily spending'),x.avg/100],[t('支出最高日','Peak day'),x.peak||'—',x.peakValue/100],
 ...[...x.inc,...x.exp].map(([k,v])=>[isIn(k)?t('收入','Income'):t('支出','Expense'),name(k),v/100])
 ];
 const header=lines.length;
 lines.push([t('日期','Date'),t('分类','Category'),t('收入','Income'),t('支出','Expense'),t('原币金额','Original'),t('币种','Currency'),t('备注','Note')]);
 for(const r of x.rows){
   const o=original(r);
   lines.push([r.date,name(r.k),isIn(r.k)?r.value/100:'',isIn(r.k)?'':r.value/100,o.amount/100,o.unit,r.note]);
 }
 return {lines,header};
}
function exportMenu(){
 const x=reportData();
 modal(t('导出财务报告','Export report'),`<p>${x.start} — ${x.end} · ${account()}</p>${[['xlsx','Excel (.xlsx)'],['csv','CSV (.csv)'],['pdf','PDF (.pdf)']].map(([ext,n])=>btn('output:'+ext,badge('bill')+'<span class="grow">'+n+'</span>'+arrow(),'row')).join('')}<small>${t('文件包含本期账单及备注，请妥善保管。','Includes transactions and notes. Keep the file private.')}</small>`);
}


function extraAction(a,v){
 switch(a){
 case 'avatar':avatarMenu();break;
 case 'choosePhoto':browsePhoto();break;
 case 'clearPhoto':receiveAvatar('');break;
 case 'account':chooseAccount();break;
 case 'unit':propose(v);break;
 case 'confirmUnit':
   if(proposed&&saveData(proposed)){
     proposed=null;dlg.close();
     fxTo=account();if(fxFrom===fxTo)fxFrom=fxTo==='USD'?'CNY':'USD';
     if(native)native.clearAlert();
     render(false);toast(t('账号货币已改为 ','Account currency set to ')+account());
   }break;
 case 'fx':parentY=scrollY;tab='fx';render();break;
 case 'swap':[fxFrom,fxTo]=[fxTo,fxFrom];render(false);break;
 case 'rates':refreshQuotes(true);break;
 case 'fxAdd':{
   const v=amount(fxInput);if(!v){toast(t('请输入换算金额','Enter an amount'));break}
   edit({k:'other',note:'',date:today,value:v,initCode:fxFrom});break;
 }
 case 'showHeat':heatOpen=!heatOpen;render(false);break;
 case 'heat':{
   const entries=db.rows.filter(r=>r.date===v).sort((a,b)=>b.id-a.id);
   modal(v,trio(F.summary(entries))+entries.map(r=>row(r)).join('')+(entries.length?'':`<div class="empty">${t('当天无账单','No entries')}</div>`)+btn('toCalendar:'+v,t('查看消费日历','Open calendar'),'primary'));break;
 }
 case 'toCalendar':dlg.close();tab='review';reviewMode='calendar';m=v.slice(0,7);selectedDate=v;render();break;
 case 'sub':reviewMode=v;reportDate='';render();break;
 case 'day':selectedDate=v;render(false);break;
 case 'dayAdd':edit({k:'breakfast',note:'',date:selectedDate,value:0});break;
 case 'calMove':if(shift(m,+v)>='1900-01'&&shift(m,+v)<=current()){m=shift(m,+v);selectedDate='';render(false)}break;
 case 'calToday':m=current();selectedDate=today;render(false);break;
 case 'period':reportKind=v;render(false);break;
 case 'repToday':reportDate=today;m=current();render(false);break;
 case 'repMove':{
    const [start,end]=F.period(reportDate,reportKind,+v);
    if(start>today||start<'1900-01-01')break;
    reportDate=end>today?today:end;m=reportDate.slice(0,7);render(false);break;
 }
 case 'bucket':{
    const b=reportData().bars[+v];
    modal(b.a===b.b?b.a:b.a+' – '+b.b,trio(b)+b.rows.map(r=>row(r,true)).join('')+(b.rows.length?'':`<div class="empty">${t('暂无记录','No entries')}</div>`));break;
 }
 case 'export':exportMenu();break;
 case 'output':{
    const x=reportData(),data=exportData();
    dlg.close();
    if(native)native.report(v,'Kane-'+x.start+'-'+x.end,JSON.stringify(data));
    else toast(t('请在安卓应用内导出','Export from the Android app'));
    break;
 }
 default:return false;
 }
 return true;
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='fxAmount'){fxInput=el.value;updateFx()}
 if(el.id==='findCode')for(const b of dlg.querySelectorAll('.currencyList button'))b.hidden=!b.textContent.toLowerCase().includes(el.value.trim().toLowerCase());
 if(el.id==='value')updateEntry();
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='fxFrom'||el.id==='fxTo'){
   if(el.id==='fxFrom'){if(fxTo===el.value)fxTo=fxFrom;fxFrom=el.value}
   else{if(fxFrom===el.value)fxFrom=fxTo;fxTo=el.value}
   render(false);
 }
 if(el.id==='entryCode'){
   el.parentElement.outerHTML=currencyPicker(el.value,'entryCode');updateEntry();
 }
});

