'use strict';
const Kane=(()=>{
 const P=typeof Pocket==='undefined'?require('./core.js'):Pocket;
 const FX=typeof Finance==='undefined'?require('./finance.js'):Finance;
 const cycles=typeof Plans==='undefined'?require('./plans.js'):Plans;
 function check(data){
   if(data.reminders===undefined)return;
   const seen=new Set();
   if(!Array.isArray(data.reminders)||data.reminders.length>2000)throw Error('reminders');
   for(const r of data.reminders){
     if(!Number.isSafeInteger(r.id)||r.id<1||seen.has(r.id)||typeof r.text!=='string'||!r.text.trim()||r.text.length>120||
       !P.validDay(r.date)||!['once','daily','weekly','monthly'].includes(r.repeat)||typeof r.enabled!=='boolean'||
       typeof r.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)||!Number.isInteger(r.day)||
       r.day<1||r.day>(r.repeat==='weekly'?7:31))throw Error('reminder');
     seen.add(r.id);
   }
 }
 function median(list,fallback){
   if(!list.length)return Math.round(fallback);
   list.sort((a,b)=>a-b);
   const mid=Math.floor(list.length/2);
   return Math.round((list[mid]+list[Math.floor((list.length-1)/2)])/2);
 }
 const water=/水费|水費|水道|water|agua|água|eau|вод[аыу]|مياه|الماء|पानी|wasser/i;
 function guide(data,date,q,include=false){
   const m=date.slice(0,7),x=P.month(data,m),length=P.days(m);
   if(!x.cap)return null;
   const count=Math.max(1,length-Number(date.slice(-2))+Number(include)),daily=x.cap/length;
   const start=P.shift(m,-3);
   const recent=data.rows.filter(r=>r.date>=start&&r.date<=date&&!P.isIn(r.k));
   const meal=(key,weight)=>Math.max(1,median(recent.filter(r=>r.k===key).map(r=>r.value),daily*weight));
   const base={breakfast:meal('breakfast',.10),lunch:meal('lunch',.24),dinner:meal('dinner',.24)};
   function reserve(predicate,weight){
     const months={};
     for(const row of recent.filter(predicate)){
       const key=row.date.slice(0,7);
       months[key]=(months[key]||0)+row.value;
     }
     const paid=months[m]||0;
     delete months[m];
     return Math.max(0,median(Object.values(months),x.cap*weight)-paid);
   }
   const bills={water:reserve(r=>r.k==='bill'&&water.test(r.note),.02),power:reserve(r=>r.k==='power',.05)};
   let pending=0;
   for(const p of data.subs||[]){
     if(!p.active||!p.auto||!p.next.startsWith(m))continue;
     for(let d=p.next;d.startsWith(m);d=cycles.advance(d,p.cycle,p.anchor)){
       if(d>date&&(!p.last||d>p.last))pending+=FX.convert(p.value,p.unit,FX.base(data),q);
     }
   }
   if(pending)bills.subscription=pending;
   const sum=o=>Object.values(o).reduce((s,v)=>s+v,0);
   const plans=['save','normal','plus'].map((mode,i)=>{
     const per={},once={...bills};
     for(const [k,v] of Object.entries(base))per[k]=Math.max(1,Math.round(v*[.85,1,1.2][i]));
     const free=Math.max(0,x.left-sum(per)*count-sum(once));
     if(i===1){
       per.snack=Math.floor(Math.min(daily*.09,free*.25/count));
       per.fun=Math.floor(Math.min(daily*.08,free*.20/count));
       once.friends=Math.floor(Math.min(daily*2,free*.4));
     }else if(i===2){
       per.snack=Math.round(daily*.18);
       per.fun=Math.round(daily*.15);
       once.friends=Math.round(daily*3);
       once.games=Math.round(x.cap*.06);
       once.clothes=Math.round(x.cap*.12);
     }
     const perDay=sum(per),total=perDay*count+sum(once);
     return {mode,per,once,perDay,total,balance:x.left-total};
   });
   return {count,left:x.left,average:Math.floor(Math.max(0,x.left)/count),plans};
 }
 return {guide,check};
})();
if(typeof module!=='undefined')module.exports=Kane;

// zh, en, then extraLocales.
const kaneLabels={
 allowance:'平均每天可用|Available per day|平均每天可用|Disponible al día|المتاح يوميًا|Disponible par jour|Доступно в день|प्रतिदिन उपलब्ध|Disponível por dia|1日あたり|Pro Tag verfügbar',
 reminders:'定时提醒|Scheduled reminders|定時提醒|Recordatorios|تذكيرات مجدولة|Rappels programmés|Напоминания|तय रिमाइंडर|Lembretes|定期リマインダー|Erinnerungen',
 create:'添加提醒|Add reminder|新增提醒|Añadir recordatorio|إضافة تذكير|Ajouter un rappel|Добавить напоминание|रिमाइंडर जोड़ें|Adicionar lembrete|リマインダーを追加|Erinnerung hinzufügen',
 text:'提醒内容|Message|提醒內容|Mensaje|نص التذكير|Message|Текст|संदेश|Mensagem|メッセージ|Nachricht',
 example:'例如，每月存钱|E.g. save money|例如，每月存錢|Ej. ahorrar|مثلاً ادّخار المال|Ex. épargner|Например, отложить деньги|जैसे पैसे बचाना|Ex. poupar|例・貯金する|Z. B. Geld sparen',
 time:'提醒时间|Time|提醒時間|Hora|الوقت|Heure|Время|समय|Hora|時刻|Uhrzeit',
 once:'仅一次|Once|僅一次|Una vez|مرة واحدة|Une fois|Один раз|एक बार|Uma vez|一度のみ|Einmal',
 daily:'每天|Daily|每天|Diario|يوميًا|Chaque jour|Ежедневно|रोज़|Diário|毎日|Täglich',
 short:'当月没有这一天时，改在月末提醒。|Shorter months use the last day.|當月沒有這一天時，改在月底提醒。|Si falta ese día, se usa el último del mes.|إذا لم يتوفر اليوم يُستخدم آخر يوم من الشهر.|Si ce jour manque, le dernier du mois est utilisé.|В коротком месяце выберем последний день.|छोटे महीने में आखिरी दिन।|Em meses curtos, vale o último dia.|該当日がない月は月末に通知します。|In kürzeren Monaten gilt der letzte Tag.',
 invalid:'请填写内容，选择有效的提醒时间|Enter a message and a valid future time|請填寫內容並選擇有效時間|Escribe un mensaje y elige una hora futura|أدخل نصًا ووقتًا مستقبليًا|Saisissez un message et une heure à venir|Введите текст и время в будущем|संदेश और भविष्य का समय चुनें|Informe a mensagem e um horário futuro|内容と今後の日時を指定してください|Text und zukünftige Zeit eingeben',
 expired:'已到期|Expired|已到期|Vencido|انتهى|Expiré|Истекло|समाप्त|Expirado|期限切れ|Abgelaufen',
 lock:'通知栏和锁屏可显示提醒内容，取决于系统设置。|Messages may appear on the lock screen and in notifications, subject to system settings.|通知列與鎖定畫面可顯示內容，依系統設定而定。|El mensaje puede aparecer en la pantalla de bloqueo según los ajustes.|قد يظهر النص على شاشة القفل حسب الإعدادات.|Le message peut apparaître sur l’écran verrouillé selon vos réglages.|Текст может быть виден на экране блокировки в зависимости от настроек.|सेटिंग के अनुसार लॉक स्क्रीन पर संदेश दिख सकता है।|O texto pode aparecer na tela bloqueada conforme os ajustes.|設定に応じてロック画面にも内容を表示します。|Je nach Einstellung ist der Text auf dem Sperrbildschirm sichtbar.',
 exact:'允许精确提醒，否则可能延迟|Allow exact alarms to reduce delays|允許精確提醒，否則可能延遲|Permite alarmas exactas para evitar retrasos|اسمح بالمنبهات الدقيقة لتقليل التأخير|Autoriser les alarmes exactes pour limiter les retards|Разрешите точные будильники во избежание задержек|देरी घटाने के लिए सटीक अलार्म चालू करें|Ative alarmes exatos para reduzir atrasos|遅延を防ぐには正確なアラームを許可|Exakte Alarme für pünktliche Hinweise erlauben',
 failed:'未能安排提醒，请重新打开应用|Scheduling failed. Reopen the app.|無法排程，請重開應用程式|Error al programar. Vuelve a abrir la app.|تعذرت الجدولة. أعد فتح التطبيق.|Échec de programmation. Rouvrez l’appli.|Ошибка расписания. Откройте приложение заново.|रिमाइंडर सेट नहीं हुआ। ऐप फिर खोलें।|Falha ao agendar. Reabra o app.|設定に失敗しました。アプリを再起動してください|Planung fehlgeschlagen. App erneut öffnen.',
 save:'省钱|Save|省錢|Ahorro|توفير|Économe|Экономно|बचत|Econômico|節約|Sparsam',
 normal:'普通|Regular|普通|Normal|عادي|Normal|Обычно|सामान्य|Normal|標準|Normal',
 plus:'奢侈|Splurge|奢侈|Lujo|ترف|Luxe|С размахом|विलासिता|Luxo|贅沢|Luxus',
 water:'水费|Water|水費|Agua|المياه|Eau|Вода|पानी|Água|水道代|Wasser',
 friends:'朋友聚餐|Meal with friends|朋友聚餐|Comida con amigos|وجبة مع الأصدقاء|Repas entre amis|Ужин с друзьями|दोस्तों संग खाना|Refeição com amigos|友人との食事|Essen mit Freunden',
 games:'游戏|Games|遊戲|Juegos|ألعاب|Jeux|Игры|गेम|Jogos|ゲーム|Spiele',
 clothes:'衣物|Clothing|衣物|Ropa|ملابس|Vêtements|Одежда|कपड़े|Roupas|衣類|Kleidung',
 include:'算上今天|Include today|包含今天|Incluir hoy|يشمل اليوم|Inclure aujourd’hui|Включая сегодня|आज शामिल करें|Incluir hoje|今日を含む|Heute einrechnen',
 tomorrow:'从明天起|From tomorrow|從明天起|Desde mañana|من الغد|Dès demain|С завтрашнего дня|कल से|A partir de amanhã|明日から|Ab morgen',
 reserve:'月底前预留|Set aside this month|月底前預留|Reservar este mes|مخصصات الشهر|Réserves du mois|Резерв до конца месяца|महीने का आरक्षित खर्च|Reservar este mês|月末までの取り置き|Rücklagen bis Monatsende',
 total:'预计再花|Planned spending|預計再花|Gasto previsto|الإنفاق المتوقع|Dépenses prévues|План расходов|अनुमानित खर्च|Gasto previsto|今後の支出|Geplante Ausgaben',
 left:'月底预计剩余|Left at month-end|月底預計剩餘|Saldo previsto|المتبقي بنهاية الشهر|Reste en fin de mois|Остаток к концу месяца|महीने के अंत में शेष|Sobra no fim do mês|月末の残額|Rest am Monatsende',
 deficit:'月底预计超支|Over budget at month-end|月底預計超支|Exceso previsto|التجاوز المتوقع|Dépassement prévu|Перерасход к концу месяца|बजट से अधिक|Excesso previsto|月末の予算超過|Über Budget am Monatsende',
 even:'月底刚好用完|Budget used in full|月底剛好用完|Sin saldo restante|الميزانية مستنفدة|Budget épuisé|Без остатка|पूरा बजट खर्च|Saldo zero|予算を使い切ります|Budget aufgebraucht',
 basis:'按近期餐费和水电记录估算，缺少记录时参考月预算。如有本月待自动入账的订阅，已一并预留。|Based on recent meals and utilities or your monthly limit. Includes upcoming automatic entries for subscriptions.|依近期餐費及水電或月預算估算，含待自動入帳訂閱。|Según comidas y servicios recientes o el límite mensual. Incluye suscripciones automáticas.|حسب الطعام والفواتير الأخيرة أو ميزانية الشهر، مع الاشتراكات التلقائية.|Selon les repas et charges récents ou le budget mensuel, abonnements automatiques inclus.|По расходам на еду и услуги или лимиту месяца, включая автоподписки.|भोजन और बिल या मासिक बजट के आधार पर। स्वतः दर्ज सदस्यताएँ शामिल हैं।|Com base em refeições e contas recentes ou no limite mensal. Inclui assinaturas automáticas.|最近の食費と光熱費または月予算で試算。自動記帳予定のサブスクを含みます。|Basierend auf Mahlzeiten und Nebenkosten oder dem Monatsbudget, inklusive automatischer Abos.'
};
const kt=k=>kaneLabels[k].split('|')[db.lang==='zh'?0:db.lang==='en'?1:2+extraLocales.indexOf(db.lang)];
let lastSchedule='',scheduleFailed=false;
const reminders=()=>db.reminders||[];
const expired=r=>r.repeat==='once'&&new Date(r.date+'T'+r.time).getTime()<=Date.now();
const repetition=()=>({monthly:cycles().m,weekly:cycles().w,daily:kt('daily'),once:kt('once')});
const weekName=d=>localizedDate('2024-01-0'+d,{weekday:'long'});
const monthDay=d=>localizedNumber(d)+(han()||db.lang==='ja'?'日':'');
function reminderSummary(){
 const active=reminders().filter(r=>r.enabled&&!expired(r));
 if(!active.length)return kt('create');
 return active.length===1?describeReminder(active[0]):kt('reminders')+' · '+localizedNumber(active.length);
}
function describeReminder(r){
 const suffix=r.repeat==='monthly'?monthDay(r.day):r.repeat==='weekly'?weekName(r.day):r.repeat==='once'?displayDate(r.date):'';
 return [repetition()[r.repeat],suffix,r.time].filter(Boolean).join(' ');
}
function syncReminders(force=false){
 if(!native?.reminders)return;
 const raw=JSON.stringify(reminders()),state=db.lang+raw;
 if(!force&&lastSchedule===state)return;
 try{scheduleFailed=!native.reminders(raw,kt('reminders'))}catch(e){scheduleFailed=true}
 lastSchedule=scheduleFailed?'':state;
}
function reminderList(){
 const enabled=native?.remindersEnabled?.(),exact=native?.exactEnabled?.();
 const body=reminders().map(r=>{
   const done=expired(r);
   return '<div class="line alarmRow">'+btn('editReminder:'+r.id,
   '<span class="grow"><b dir="auto">'+esc(r.text)+'</b><small>'+describeReminder(r)+(done?' · '+kt('expired'):'')+'</small></span>'+icon('edit',17),'row')+
   (done?'':'<button role="switch" aria-label="'+esc(r.text)+'" aria-checked="'+r.enabled+'" data-a="toggleReminder:'+r.id+'"><span class="switch"></span></button>')+'</div>';
 }).join('');
 modal(kt('reminders'),'<section id="reminderList"><p>'+kt('lock')+'</p>'+
   (native?btn('noticeSettings',icon('bell',19)+'<span class="grow">'+(enabled?t('通知已开启','Notifications on'):t('开启通知','Enable notifications'))+'</span>'+arrow(),'row '+(enabled?'green':'warn'))+
   (exact?'':btn('alarmSettings','<span class="grow">'+kt('exact')+'</span>'+arrow(),'row warn')):'')+
   (scheduleFailed?'<p class="red">'+kt('failed')+'</p>':'')+
   btn('newReminder',icon('add',19)+kt('create'),'primary')+body+'</section>');
}
function reminderEditor(r){
 const repeat=r?.repeat||'monthly';
 modal(r?t('编辑','Edit'):kt('create'),'<form id="reminderForm">'+
 promptField(kt('text'),'<input required id="reminderText" maxlength="120" autocomplete="off" placeholder="'+kt('example')+'" value="'+esc(r?.text||'')+'">')+
 '<div class="pair">'+promptField(t('重复周期','Frequency'),'<select id="repeat">'+pickOptions(repetition(),repeat)+'</select>')+
 promptField(kt('time'),'<input type="time" id="alarmTime" required value="'+(r?.time||'09:00')+'">')+'</div>'+
 '<div id="alarmDay"></div><small>'+kt('lock')+'</small>'+
 '<button class="primary">'+t('保存','Save')+'</button>'+
 (r?btn('removeReminder:'+r.id,t('删除','Delete'),'danger'):'')+
 btn('reminders',t('取消','Cancel'),'danger muted')+'</form>');
 const change=()=>{
   const type=$('#repeat').value,monthly=type==='monthly';
   const options=Object.fromEntries(Array.from({length:monthly?31:7},(_,i)=>[i+1,monthly?monthDay(i+1):weekName(i+1)]));
   $('#alarmDay').innerHTML=type==='daily'?'':type==='once'?promptField(t('日期','Date'),'<input id="onceDate" type="date" min="'+day()+'" value="'+(r?.repeat==='once'?r.date:day())+'" required>'):
    promptField(t('日期','Date'),'<select id="repeatDay">'+pickOptions(options,r?.repeat===type?r.day:1)+'</select>')+
    (monthly?'<small>'+kt('short')+'</small>':'');
 };
 $('#repeat').onchange=change;change();
 $('#reminderForm').onsubmit=e=>{
   e.preventDefault();
   const entry={id:r?.id||newId('reminders'),enabled:true,text:$('#reminderText').value.trim(),time:$('#alarmTime').value,
     repeat:$('#repeat').value,day:Number($('#repeatDay')?.value||1),date:$('#onceDate')?.value||day()};
   if(!entry.text||!entry.time||!validDay(entry.date)||expired(entry))return toast(kt('invalid'));
   updateReminders(r?reminders().map(x=>x.id===r.id?entry:x):[...reminders(),entry],true);
 };
}
function updateReminders(list,enable){
 if(!saveData({...db,reminders:list}))return;
 render(false);reminderList();
 if(enable&&native&&!native.remindersEnabled())native.reminderSettings();
}
let lifestyle=1,includeToday=false;
function budgetGuide(x){
 if(m!==current())return '';
 if(!x.cap)return btn('budget',t('设置预算','Set budget')+arrow(),'link green');
 const last=+today.slice(-2)===days(m);
 const g=Kane.guide(db,today,quotes,last||includeToday),p=g.plans[lifestyle];
 const label=k=>Object.hasOwn(cats,k)?name(k):kt(k);
 const row=(a,b,cls='')=>'<div class="line guideRow '+cls+'"><span>'+a+'</span><b>'+b+'</b></div>';
 const rows=group=>Object.entries(group).map(([k,v])=>row(label(k),money(v,0))).join('');
 const span=t('还剩 '+g.count+' 天',g.count+' days left','leftDays',g.count);
 const result=p.balance>0?kt('left'):p.balance<0?kt('deficit'):kt('even');
 return '<div id="budgetGuide">'+
 '<div class="line horizon">'+span+(last?t('今天','Today'):btn('includeDay',(includeToday?kt('include'):kt('tomorrow'))+icon('sync',14),'pill green'))+'</div>'+
 '<div class="guideTop"><div><small>'+t('预算剩余','Budget left')+'</small><b>'+money(g.left,0)+'</b></div><div><small>'+kt('allowance')+'</small><b>'+money(g.average,0)+'</b></div></div>'+
 '<div class="seg">'+g.plans.map(({mode},i)=>'<button aria-pressed="'+(i===lifestyle)+'" class="'+(i===lifestyle?'selected':'')+'" data-a="lifestyle:'+i+'">'+kt(mode)+'</button>').join('')+'</div>'+
 '<section aria-live="polite">'+row(result,money(Math.abs(p.balance),0),'outcome '+(p.balance<0?'red':'green'))+
 row(kt('total'),money(p.total,0))+
 row(kt('daily'),money(p.perDay,0)+' × '+g.count+' = '+money(p.perDay*g.count,0),'guideHead')+rows(p.per)+
 row(kt('reserve'),money(p.total-p.perDay*g.count,0),'guideHead')+rows(p.once)+'</section>'+
 '<small>'+kt('basis')+'</small></div>';
}
function kaneAction(a,v){
 const r=a.endsWith('Reminder')&&v?reminders().find(x=>x.id===+v):null;
 switch(a){
  case 'reminders':reminderList();break;
  case 'newReminder':reminderEditor();break;
  case 'editReminder':reminderEditor(r);break;
  case 'toggleReminder':updateReminders(reminders().map(x=>x===r?{...x,enabled:!x.enabled}:x),!r.enabled);break;
  case 'removeReminder':modal(t('删除','Delete')+'?', '<p>'+esc(r.text)+'</p>'+btn('deleteReminder:'+r.id,t('确认删除','Delete'),'primary remove')+btn('editReminder:'+r.id,t('取消','Cancel'),'danger muted'));break;
  case 'deleteReminder':updateReminders(reminders().filter(x=>x!==r),false);break;
  case 'noticeSettings':native.reminderSettings();break;
  case 'alarmSettings':native.exactSettings();break;
  case 'includeDay':case 'lifestyle':
   if(a==='includeDay')includeToday=!includeToday;else lifestyle=+v;
   $('#budgetGuide').outerHTML=budgetGuide(month(db,m));
   break;
  default:return false;
 }
 return true;
}
