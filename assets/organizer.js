'use strict';
let ledgerMode='rows',goalStatus='open',libraryGroup='all',sortPlans=false,goalIcon=0,jobState=null;
const ledgerOptions=()=>[['rows',t('收支明细','Entries')],['goals',t('储蓄目标','Savings')],['subs',t('订阅管理','Subscriptions')]];
const ledgerTitle=()=>ledgerOptions().find(o=>o[0]===ledgerMode)[1];
const purposes=[
 ['💰','存钱','Savings'],['✈️','旅行','Travel'],['🎓','学业','Education'],['💍','结婚','Wedding'],
 ['📱','手机','Phone'],['💻','电脑','Computer'],['📷','相机','Camera'],['🎮','游戏机','Console'],
 ['🚗','买车','Car'],['🏡','住房','Home'],['🚆','出行','Train trip'],['📚','书籍','Books'],
 ['🎁','礼物','Gift'],['🎧','耳机','Headphones'],['🎸','乐器','Music'],['🎫','演唱会','Concert'],
 ['🩺','医疗','Health'],['🛟','应急金','Emergency'],['🐾','宠物','Pet'],['👪','家人','Family'],
 ['🚲','骑行','Cycling'],['🏀','运动','Sports'],['👟','穿搭','Clothing'],['🌱','自由储蓄','Rainy day']
];
const groups=()=>[t('影视','Video'),t('音乐音频','Audio'),'AI',t('教育阅读','Learning'),t('云存储','Cloud'),t('办公创作','Tools'),t('购物','Shopping')];
const cycles=()=>({m:t('每月','Monthly'),q:t('每季','Quarterly'),h:t('每半年','Half-yearly'),y:t('每年','Yearly'),w:t('每周','Weekly')});
const goals=()=>db.goals||[],subscriptions=()=>db.subs||[];
const getPlan=(key,id)=>(db[key]||[]).find(p=>p.id===+id);
const newId=key=>(db[key]||[]).reduce((max,o)=>Math.max(max,o.id+1),Date.now());
const pickOptions=(list,val)=>Object.entries(list).map(([k,label])=>`<option value="${k}" ${String(val)===k?'selected':''}>${esc(label)}</option>`).join('');
const promptField=(title,html)=>`<label class="planField"><small>${title}</small><span class="field">${html}</span></label>`;
const textBox=(id,val,ph='',type='text')=>`<input id="${id}" type="${type}" value="${esc(val)}" placeholder="${esc(ph)}" maxlength="50" ${ph==='0.00'?'inputmode="decimal"':''}>`;
const goalSymbol=i=>(purposes[i]||purposes[0])[0];
const emoji=i=>`<i class="purpose">${goalSymbol(i)}</i>`;
const ended=g=>g.saved>=g.value;
function goalPage(){
 const done=goals().filter(ended).length;
 const list=goals().filter(g=>ended(g)===(goalStatus==='done')).sort((x,y)=>(x.end||'z').localeCompare(y.end||'z'));
 return `<div class="line tools">${segments([['open',t('进行中','Active')+' '+(goals().length-done)],['done',t('已达成','Done')+' '+done]],goalStatus,'statusGoal')}${btn('goalNew',icon('add',18)+t('新目标','New'),'pill green')}</div>`+
 (list.length?list.map(g=>{
   const {left,span,daily,estimate}=Plans.forecast(g,today);
   const label=span===null?t('一直存','No deadline'):span<0?t('逾期 '+(-span)+' 天',-span+' days late','late',-span):span===0?t('今天到期','Due today'):t('还剩 '+span+' 天',span+' days left','leftDays',span);
   const info=ended(g)?t('已达成','Complete'):g.end?t('目标日期 ','Target ')+displayDate(g.end):t('一直存','No deadline');
   return `<section class="card box goal"><div class="line">${emoji(g.icon)}<div class="grow"><b>${esc(g.name)}</b><small>${info}</small></div>${btn('goalEdit:'+g.id,icon('dots'),'round',t('编辑','Edit'))}</div>
    <div class="line numbers"><strong>${fmt(g.saved,g.unit,0)}</strong><small>${t('目标 ','Goal ')+fmt(g.value,g.unit,0)}</small></div>
    <div class="track"><div style="width:${Math.min(100,100*g.saved/g.value)}%"></div></div>
    <div class="line"><small>${t('已存 ','')+pct(Math.min(g.saved,g.value),g.value)+t('',' saved')}</small><small class="${span!==null&&span<=0&&left?'red':'green'}">${left?label:'✓ '+t('已达成','Done')}</small></div>
    ${left?`<div class="line goalBottom"><div class="grow"><b>${t('还差 ','Left ')+fmt(left,g.unit,0)}</b>
     ${daily?'<small>'+t('每天需存 ','Per day ')+fmt(daily,g.unit)+'</small>':''}
     ${estimate?'<small>'+t('按进度预计 ','On track for ')+displayDate(estimate)+'</small>':''}</div>${btn('deposit:'+g.id,icon('add',16)+t('存入','Save'),'pill selected')}</div>`:''}
   </section>`;
 }).join(''):`<section class="card box planEmpty"><div>${done||goalStatus==='done'?'🏆':'✈️　🎓　💍'}</div><h2>${goalStatus==='done'?t('已达成的目标会出现在这里','Completed goals appear here'):t('想为什么存钱？','What are you saving for?')}</h2>${btn('goalNew',t('添加储蓄目标','Add savings goal'),'primary')}</section>`);
}
function goalForm(g){
 goalIcon=g?.icon||0;
 modal(g?t('编辑目标','Edit goal'):t('新建储蓄目标','New savings goal'),`<div class="purposeGrid">${purposes.map(([e,z,a],i)=>btn('purpose:'+i,'<span>'+e+'</span>'+purposeLabel(i),i===goalIcon?'chosen':'')).join('')}</div>
 ${promptField(t('目的','Purpose'),textBox('goalName',g?.name||'',t('选择上方图标，或自定义名称','Choose an icon or enter a name')))}
 <div class="pair">${promptField(t('目标金额','Target')+' · '+(g?.unit||account()),textBox('goalAmount',g?g.value/100:'','0.00'))}
 ${promptField(t('已存金额','Saved so far'),textBox('goalSaved',g?.saved?g.saved/100:'','0.00'))}</div>
 ${promptField(t('时限','Deadline'),`<select id="deadline">${pickOptions({none:t('一直存','No deadline'),date:t('指定日期','Pick a date')},g?.end?'date':'none')}</select>`)}
 <div id="endField" ${g?.end?'':'hidden'}>${promptField(t('目标日期','Target date'),textBox('goalEnd',g?.end||F.addDays(today,90),'','date'))}</div>
 <p>${t('只记录储蓄进度，不重复计入支出。','Savings track progress separately from expenses.')}</p>
 ${btn('saveGoal:'+(g?.id||0),t('保存目标','Save goal'),'primary')}${g?btn('dropGoal:'+g.id,t('删除目标','Delete goal'),'danger'):''}`);
}
function readGoal(id){
 const g=getPlan('goals',id),name=$('#goalName').value.trim()||purposeLabel(goalIcon);
 const value=amount($('#goalAmount').value),s=$('#goalSaved').value.trim(),saved=(!s||/^0+(\.0{1,2})?$/.test(s))?0:amount(s);
 const end=$('#deadline').value==='date'?$('#goalEnd').value:'';
 if(!validAmount(value)||!(saved===0||validAmount(saved)))return toast(t('请检查目标金额与已存金额','Check target and saved amounts'));
 if($('#deadline').value==='date'&&(!validDay(end)||(end<today&&end!==g?.end)))return toast(t('请选择今天或以后的日期','Choose today or a future date'));
 saveGoal({id:g?.id||newId('goals'),name,value,saved,unit:g?.unit||account(),icon:goalIcon,start:g?.start||today,end});
}
function saveGoal(g){
 if(!saveData({...db,goals:[g,...goals().filter(item=>item.id!==g.id)]}))return;
 goalStatus=ended(g)?'done':'open';dlg.close();render();toast(ended(g)?t('目标达成！','Goal reached!'):t('储蓄进度已保存','Progress saved'));
}
function deposit(g){
 modal(esc(g.name),`<p>${t('距离目标还差 ','Remaining ')+fmt(g.value-g.saved,g.unit)}</p>${promptField(t('本次存入','Deposit')+' · '+g.unit,textBox('depositAmount','','0.00'))}${btn('put:'+g.id,t('确认存入','Save deposit'),'primary')}`);
}
const sourceFor=id=>catalog.find(item=>item[0]===id);
const itemTitle=i=>{
 if(db.lang==='zh')return i[2]+' '+i[4];
 if(db.lang==='zh-Hant')return (i[2]+' '+i[4]).replace(/[爱艺腾视讯优哔网云乐马读书词飞听盐选盘级员准个胶华绿钻讯国东宝]/g,c=>({'爱':'愛','国':'國','东':'東','宝':'寶','艺':'藝','腾':'騰','视':'視','讯':'訊','优':'優','哔':'嗶','网':'網','云':'雲','乐':'樂','马':'馬','读':'讀','书':'書','词':'詞','飞':'飛','听':'聽','盐':'鹽','选':'選','盘':'盤','级':'級','员':'員','准':'準','个':'個','胶':'膠','华':'華','绿':'綠','钻':'鑽'})[c]||c);
 return i[3]+' '+(phrases[i[5]]?t(i[4],i[5]):i[5]);
};
const itemPrices=i=>Object.entries(i[7]).map(([k,v])=>fmt(Math.round(v*100),i[6],0)+' '+cycles()[k]).join(' · ');
const brand=id=>id==='vpn'?'<i class="rocket"><svg width="29" height="32" viewBox="0 0 30 34" fill="none" stroke="#7784d8" stroke-linecap="round" stroke-width="2.7"><path d="M15 2Q8 7 8 16L5 19v5l6-1q4 5 8 0l6 1v-5l-3-3Q22 7 15 2Z" /><circle cx="15" cy="13" r="3"/><path d="M13 29l2 3 2-3"/></svg></i>':logos[id]?`<img alt="" class="brand" src="data:image/png;base64,${logos[id]}">`:badge('sync');
function renewalBanner(){
 if(m!==current())return '';
 const list=subscriptions().filter(p=>p.active&&p.lead>=0&&(p.lastDue===today||p.next<=F.addDays(today,p.lead)));
 if(!list.length)return '';
 return btn('openSubs',badge('bell')+'<div class="grow"><b>'+t('续费提醒','Renewals')+'</b><small>'+list.map(p=>esc(p.name)+' · '+(p.lastDue===today?t('今天','Today'):upcoming(p))).join(' / ')+'</small></div>'+arrow(),'card row');
}
const per=p=>fmt(p.value,p.unit,0)+' · '+cycles()[p.cycle];
const upcoming=p=>{
 const d=Plans.dates(today,p.next);
 return d<=0?t('今天','Today'):d===1?t('明天','Tomorrow'):t(d+' 天后','In '+d+' days','inDays',d);
};
function subPage(){
 const live=subscriptions().filter(p=>p.active).sort((a,b)=>a.next.localeCompare(b.next));
 const yearly=live.reduce((sum,p)=>sum+F.convert(p.value,p.unit,account(),quotes)*Plans.annual[p.cycle],0);
 const sorted=live.concat(subscriptions().filter(p=>!p.active));
 if(sortPlans)sorted.sort((a,b)=>Number(b.active)-Number(a.active)||a.name.localeCompare(b.name));
 return `<section class="card subHero"><div><small>${t('月均费用','Monthly average')}</small><strong>${money(Math.round(yearly/12))}</strong><small>${t('预计年费','Est. yearly')}</small><b>${money(yearly)}</b></div>
 <div><div class="logoStack">${live.slice(0,3).map(p=>brand(p.logo)).join('')||icon('sync',29)}</div><strong>${live.length}</strong><small>${t('订阅中','Active')}</small></div></section>
 ${btn('library',icon('add')+t('添加订阅','Add subscription'),'primary')}
 ${live.length?section(t('即将续费','Up next'))+`<div class="upcoming">${live.slice(0,8).map(p=>btn('subEdit:'+p.id,`<div class="line">${brand(p.logo)}<small class="${p.next<=F.addDays(today,p.lead)?'warn':''}">● ${upcoming(p)}</small></div><b>${esc(p.name)}</b><small>${per(p)}</small>`,'card upCard tone'+(sourceFor(p.logo)?.[1]??2))).join('')}</div>`:''}
 ${sorted.length?section(t('全部订阅','Subscriptions'),'sortSubs',sortPlans?t('按名称','Name'):t('按续费日','Renewal'))+
 '<section class="card">'+sorted.map(p=>btn('subEdit:'+p.id,brand(p.logo)+`<div class="grow"><b>${esc(p.name)}</b><small>${p.active?t('续费 ','Renews ')+displayDate(p.next):t('已取消','Cancelled')}</small></div><div class="per"><b>${fmt(p.value,p.unit,0)}</b><small>${cycles()[p.cycle]} ${p.auto&&p.active?'↻':''}</small></div>`,'row')).join('')+'</section>':
 `<section class="card box planEmpty"><div class="logoStack">${['590338362','393765873','6448311069','363590051'].map(brand).join('')}</div><h2>${t('还没有订阅','No subscriptions yet')}</h2><p>${t('选择常用会员或自定义订阅，跟踪续费日期与全年费用。','Choose a template or add your own to track renewals and annual costs.')}</p></section>`}
 ${live.some(p=>p.lead>=0)&&native&&!native.renewalsEnabled()?btn('renewNotify',icon('bell',16)+t('开启系统通知，接收续费提醒','Enable renewal notifications'),'link green'):''}
 <p>${t('费用按当前汇率估算。取消仅停止本地记账和提醒，平台续费请在原平台管理。','Estimates use current rates. Cancelling here only stops local tracking and reminders.')}</p>`;
}
function library(){
 libraryGroup='all';
 modal(t('选择订阅','Choose a subscription'),`<div class="field">${icon('search',19)}<input id="findPlan" type="search" placeholder="${t('搜索名称，如爱奇艺、ChatGPT','Search by service or plan')}"></div>
 <div class="chips">${[t('全部','All'),...groups()].map((a,i)=>btn('libGroup:'+(i===0?'all':i-1),a,i?'':'selected')).join('')}</div>
 <div id="libList"></div><small>${t('参考价整理于 2026 年 12 月。人民币为中国大陆价，美元为美国价，部分参考应用商店。请按实际账单调整。','Dec 2026 reference prices for China and the US, including App Store listings. Check your bill.')}</small>`);
 filterLibrary();
}
function filterLibrary(){
 const q=$('#findPlan').value.trim().toLowerCase();
 const options=catalog.filter(i=>(libraryGroup==='all'||+libraryGroup===i[1])&&(itemTitle(i)+' '+i.slice(2,6).join(' ')).toLowerCase().includes(q));
 const pick=(id,title,fee)=>btn('template:'+id,brand(id)+'<div class="grow"><b>'+esc(title)+'</b><small>'+esc(fee)+'</small></div>'+arrow(),'row');
 $('#libList').scrollTop=0;
 $('#libList').innerHTML=(libraryGroup==='all'&&('vpn订阅 小火箭 rocket'.includes(q))?pick('vpn',t('VPN 订阅','VPN subscription'),t('自行填写金额和周期','Enter price and frequency')):'')+pick('custom',t('自定义订阅','Custom subscription'),q||t('填写其他服务','Add another service'))+options.map(i=>pick(i[0],itemTitle(i),itemPrices(i))).join('');
}
let subscriptionDraft=null;
function subForm(p,logo,custom=''){
 const i=sourceFor(logo),prices=i?.[7]||{},cycle=p?.cycle||Object.keys(prices)[0]||'',value=p?p.value/100:(prices[cycle]||'');
 const name=p?.name||(i?itemTitle(i):logo==='vpn'?t('VPN 订阅','VPN subscription'):custom);
 const unit=p?.unit||i?.[6]||account(),lead=p?.lead??1;
 subscriptionDraft={p,logo};
 modal(p?t('管理订阅','Manage subscription'):t('添加订阅','Add subscription'),`<div class="line planName">${brand(logo)}<div class="field grow">${textBox('subName',name,t('订阅名称','Service name'))}</div></div>
 ${i?`<p>${t('参考价 · ','Reference · ')+itemPrices(i)}</p>`:''}
 <div class="pair">${promptField(t('计费周期','Frequency'),`<select id="cycle">${pickOptions({'':t('请选择','Select'),...cycles()},cycle)}</select>`)}
 ${promptField(t('币种','Currency'),`<select id="subUnit">${pickOptions(Object.fromEntries(F.codes.map(c=>[c,c+' · '+unitName(c)])),unit)}</select>`)}</div>
 ${promptField(t('每次金额','Price per renewal'),textBox('subPrice',value,'0.00'))}
 ${promptField(t('续费日期','Renewal date'),textBox('renewDate',p?.active===false&&p.next<today?today:p?.next||today,'','date'))}
 <small id="scheduleHint"></small>
 ${promptField(t('续费提醒','Reminder'),`<select id="lead">${pickOptions({'-1':t('关闭','Off'),0:t('当天','On the day'),1:t('提前 1 天','1 day before'),3:t('提前 3 天','3 days before'),7:t('提前 7 天','7 days before')},lead)}</select>`)}
 <label class="checkPlan"><input id="autoPost" type="checkbox" ${p&&!p.auto?'':'checked'}>${t('自动记录周期支出','Record recurring expenses')}</label>
 <small>${t('按所选日期入账，打开应用时补记漏过的周期。仅记账，不会实际扣款。','Missed dates are posted when you open the app. No payment is made.')}</small>
 ${btn('saveSubscription',p?.active===false?t('重新启用','Reactivate'):t('保存订阅','Save subscription'),'primary')}
 ${p?btn((p.active?'cancelSub:':'dropSub:')+p.id,p.active?t('取消订阅记录','Stop tracking'):t('删除订阅记录','Delete subscription'),'danger'):btn('library',t('重新选择','Back to library'),'danger muted')}`);
 showSchedule();
}
function showSchedule(){
 const {p}=subscriptionDraft,d=$('#renewDate').value,cycle=$('#cycle').value;
 const anchor=p?.next===d&&cycle===p.cycle?p.anchor:+d.slice(-2);
 let next=d,n=0;
 if(!validDay(d)||!cycle){$('#scheduleHint').textContent='';return}
 while(next<=today){n++;next=Plans.advance(next,cycle,anchor)}
 $('#scheduleHint').textContent=(n&&$('#autoPost').checked?t('将记入 '+n+' 笔，','Will post '+n+' entries. ','willPost',n):'')+t('下次续费 ','Next renewal ')+displayDate(next);
}

function syncJobs(){
 syncReminders();
 if(!native?.renewals)return;
 const items=subscriptions().filter(p=>p.active&&p.lead>=0).map(({name,id,next,cycle,lead,anchor,lastDue})=>({name,id,next:lastDue===today?today:next,cycle,lead,anchor}));
 const json=items.length?JSON.stringify({items,title:'Kane'+' · '+t('续费提醒','Renewals')}):'';
 if(jobState!==json){native.renewals(json);jobState=json}
}
function postDue(data=db,fromForm=false){
 const updated=Plans.process(data,today,quotes);
 if(updated===db)return;
 const n=updated.rows.length-db.rows.length;
 if(fromForm&&updated.subs.some(s=>s.active&&s.next<=today))return toast(t('请检查换算金额和账本容量','Check converted amount and ledger size'));
 if(n){
   commit(updated,current(),t('已记入 '+n+' 笔订阅支出',n+' subscription entries added','posted',n));
 }else if(saveData(updated)&&fromForm){dlg.close();render();toast(t('订阅已保存','Subscription saved'))}
}
function saveSubscription(){
 const {p,logo}=subscriptionDraft;
 const name=$('#subName').value.trim(),cycle=$('#cycle').value,next=$('#renewDate').value,unit=$('#subUnit').value,value=amount($('#subPrice').value);
 if(!name||!cycle||!validDay(next)||!validAmount(value)||!validAmount(F.convert(value||0,unit,account(),quotes)))return toast(t('请检查名称、周期、金额和续费日期','Check name, frequency, amount and renewal date'));
 if(p?.last&&next<=p.last)return toast(t('已入账至 '+p.last+'，请选择之后的日期','Already posted through '+p.last+'. Choose a later date.','lastPosted',displayDate(p.last)));
 const anchor=p?.next===next&&p.cycle===cycle?p.anchor:+next.slice(-2);
 const sub={...p,id:p?.id||newId('subs'),logo,name,cycle,next,anchor,unit,value,lead:+$('#lead').value,auto:$('#autoPost').checked,active:true};
 postDue({...db,subs:[sub,...subscriptions().filter(item=>item.id!==sub.id)]},true);
}
function planAction(a,v){
 switch(a){
 case 'profileMenu':modal(t('个性化与账户','Profile & account'),[['avatar','user',t('头像','Photo')],['username','user',t('用户名','Username')],['account','globe',t('账号货币','Account currency')]].map(([a,k,s])=>btn(a,icon(k)+'<span class="grow">'+s+'</span>'+arrow(),'row')).join(''));break;
 case 'dataExport':reportKind='month';reportDate='';exportMenu();break;
 case 'renewNotify':native.renewalNotifications();break;
 case 'openSubs':tab='ledger';ledgerMode='subs';render();break;
 case 'ledgerTab':ledgerMode=v;render();break;
 case 'statusGoal':goalStatus=v;render(false);break;
 case 'goalNew':goalForm();break;
 case 'goalEdit':goalForm(getPlan('goals',v));break;
 case 'purpose':{
   const old=purposes[goalIcon],input=$('#goalName');
   if(!input.value||old?.includes(input.value)||input.value===purposeLabel(goalIcon))input.value=purposeLabel(+v);
   goalIcon=+v;dlg.querySelectorAll('.purposeGrid button').forEach((b,i)=>b.classList.toggle('chosen',i===goalIcon));break;
 }
 case 'saveGoal':readGoal(v);break;
 case 'deposit':deposit(getPlan('goals',v));break;
 case 'put':{
   const g=getPlan('goals',v),value=amount($('#depositAmount').value);
   if(!validAmount(value)||!validAmount(g.saved+value))toast(t('请输入有效金额','Enter a valid amount'));
   else saveGoal({...g,saved:g.saved+value});break;
 }
 case 'library':library();break;
 case 'sortSubs':sortPlans=!sortPlans;render(false);break;
 case 'libGroup':
   libraryGroup=v;dlg.querySelectorAll('.chips button').forEach(b=>b.classList.toggle('selected',b.dataset.a==='libGroup:'+v));filterLibrary();break;
 case 'template':subForm(null,v,$('#findPlan').value.slice(0,50));break;
 case 'subEdit':{const p=getPlan('subs',v);subForm(p,p.logo);break}
 case 'saveSubscription':saveSubscription();break;
 case 'cancelSub':case 'dropSub':case 'dropGoal':{
   const plan=getPlan(a==='dropGoal'?'goals':'subs',v);
   const title=a==='cancelSub'?t('停止记录这项订阅？','Stop tracking?'):t('确认删除？','Delete this item?');
   modal(title,'<p>'+esc(plan.name)+'</p><p>'+(a==='dropGoal'?t('该目标及储蓄进度将被删除。','This removes the goal and its progress.'):t('停止后不再记账或提醒，已入账的支出保留。请在原平台单独关闭自动续费。','Past entries are kept. Manage actual billing with the provider.'))+'</p>'+btn('confirm'+a+':'+v,t('确认','Confirm'),'primary remove')+btn('close',t('返回','Back'),'danger muted'));break;
 }
 case 'confirmdropGoal':case 'confirmdropSub':case 'confirmcancelSub':{
   const key=a.endsWith('Goal')?'goals':'subs';
   const list=a==='confirmcancelSub'?subscriptions().map(p=>p.id===+v?{...p,active:false}:p):db[key].filter(p=>p.id!==+v);
   if(saveData({...db,[key]:list})){dlg.close();render(false)}break;
 }
 default:return false;
 }
 return true;
}
document.addEventListener('input',e=>{
 if(e.target.id==='findPlan')filterLibrary();
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='deadline')$('#endField').hidden=el.value!=='date';
 if(el.id==='cycle'){
   const i=sourceFor(subscriptionDraft.logo);
   if(i&&$('#subUnit').value===i[6])$('#subPrice').value=i[7][el.value]||'';
 }
 if(['cycle','autoPost','renewDate'].includes(el.id))showSchedule();
});
