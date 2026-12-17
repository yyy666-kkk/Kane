'use strict';
// Public USD quotes per troy ounce. Preserve the original currency and timestamp in cache.
const MetalPrices=(()=>{
 const core=typeof Pocket==='undefined'?require('./core.js'):Pocket;
 const codes=['XAU','XAG','XPT'];
 const perGram=(price,rate)=>price*rate/31.1034768;
 const valid=q=>q&&typeof q.time==='string'&&core.validDay(q.time.slice(0,10))&&
   /^\d{4}-\d\d-\d\d (?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(q.time)&&
   Number.isFinite(q.price)&&q.price>0&&q.price<1e7&&
   Number.isFinite(q.previous)&&q.previous>0&&q.previous<1e7;
 function restore(raw){
   const saved={};
   try{
     const data=JSON.parse(raw);
     for(const k of codes)if(valid(data[k])){
       const {price,previous,time}=data[k];saved[k]={price,previous,time};
     }
   }catch{}
   return saved;
 }
 function merge(cache,text){
   const next={...cache},received=new Set();
   // Parse quoted fields as data. Never evaluate the response as script.
   for(const row of text.matchAll(/v_hf_(XAU|XAG|XPT)="([^"\r\n]+)";/g)){
     const k=row[1],cells=row[2].split(',');
     if(cells.length<13||![cells[0],cells[7]].every(x=>/^\d+(?:\.\d+)?$/.test(x)))continue;
     const q={price:Number(cells[0]),previous:Number(cells[7]),time:cells[12]+' '+cells[6]};
     if(!valid(q)||next[k]&&q.time<next[k].time)continue;
     next[k]=q;received.add(k);
   }
   return {next,received};
 }
 const percent=q=>Math.round((q.price-q.previous)*10000/q.previous)/100;
 return {codes,restore,merge,percent,perGram};
})();
if(typeof module!=='undefined')module.exports=MetalPrices;

const metalText={
 title:'今日参考价|今日參考價|Today’s prices|Precios de hoy|أسعار اليوم|Cours du jour|Цены сегодня|आज के भाव|Preços de hoje|本日の参考価格|Tagespreise',
 XAU:'黄金|黃金|Gold|Oro|ذهب|Or|Золото|सोना|Ouro|金|Gold',
 XAG:'白银|白銀|Silver|Plata|فضة|Argent|Серебро|चाँदी|Prata|銀|Silber',
 XPT:'铂金|鉑金|Platinum|Platino|بلاتين|Platine|Платина|प्लैटिनम|Platina|プラチナ|Platin',
 london:'伦敦现货|倫敦現貨|London spot|Contado de Londres|فوري في لندن|Comptant à Londres|Спот, Лондон|लंदन हाज़िर|À vista em Londres|ロンドン現物|London Spot',
 ny:'纽约铂金|紐約鉑金|New York platinum|Platino de Nueva York|بلاتين نيويورك|Platine de New York|Платина, Нью-Йорк|न्यूयॉर्क प्लैटिनम|Platina de Nova York|ニューヨーク白金|Platin New York',
 source:'腾讯行情|騰訊行情|Tencent|Tencent|Tencent|Tencent|Tencent|Tencent|Tencent|Tencent|Tencent',
 previous:'上一交易日参考价|上一交易日參考價|Previous reference|Referencia anterior|المرجع السابق|Référence précédente|Предыдущая цена|पिछला संदर्भ भाव|Referência anterior|前営業日の参考値|Vorherige Referenz',
 time:'报价时间|報價時間|Quote time|Hora de cotización|وقت السعر|Heure du cours|Время цены|भाव का समय|Hora da cotação|価格時点|Kurszeit',
 offline:'离线|離線|Offline|Sin conexión|غير متصل|Hors ligne|Нет сети|ऑफ़लाइन|Sem conexão|オフライン|Offline',
 noData:'暂无报价，点刷新重试|暫無報價，點重新整理重試|No quotes yet. Tap refresh.|Sin precios. Pulsa actualizar.|لا توجد أسعار، اضغط للتحديث|Aucun cours. Actualisez.|Нет цен. Нажмите обновить.|भाव नहीं मिले। रिफ़्रेश करें।|Sem preços. Toque em atualizar.|価格未取得。更新してください。|Keine Kurse. Bitte aktualisieren.',
 cached:'上次报价|上次報價|Last saved|Último precio|آخر سعر|Dernier cours|Прошлая цена|पिछला भाव|Última cotação|前回の価格|Letzter Kurs',
 partial:'部分未更新|部分未更新|Partial update|Actualización parcial|تحديث جزئي|Mise à jour partielle|Частично обновлено|आंशिक अपडेट|Atualização parcial|一部未更新|Teilweise aktualisiert',
 info:'每分钟尝试更新。涨跌幅按原始美元报价计算，行情可能延迟。|每分鐘嘗試更新。漲跌幅按原始美元報價計算，行情可能延遲。|Refreshes every minute. Changes use USD prices. Quotes may lag.|Cada minuto. Variación en USD. Los precios pueden tener retraso.|تحديث كل دقيقة. التغيّر بالدولار، وقد تتأخر الأسعار.|Chaque minute. Variation en USD. Cours parfois différés.|Раз в минуту. Изменение в USD. Возможна задержка.|हर मिनट अपडेट। बदलाव USD में है। भाव में देरी हो सकती है।|A cada minuto. Variação em USD. Pode haver atraso.|毎分更新。騰落率は米ドル建て。価格は遅れる場合があります。|Minütlich. Änderung in USD. Kurse eventuell verzögert.',
 diff:'储蓄里的黄金按上金所 Au99.99 估值，两处价格可能不同。|儲蓄中的黃金按上金所 Au99.99 估值，價格可能不同。|Savings uses SGE Au99.99, so values may differ.|Ahorros usa SGE Au99.99 y puede diferir.|تستخدم المدخرات SGE Au99.99 وقد يختلف السعر.|L’épargne utilise SGE Au99.99, les prix peuvent différer.|В сбережениях используется SGE Au99.99, цены могут отличаться.|बचत में SGE Au99.99 का भाव अलग हो सकता है।|A poupança usa SGE Au99.99 e o preço pode variar.|貯蓄の金はSGE Au99.99のため価格が異なる場合があります。|Für Guthaben gilt SGE Au99.99. Preise können abweichen.'
};
const mt=k=>metalText[k].split('|')[Object.keys(languageNames).indexOf(db.lang)];
const metalPalette={
 XAU:['Au','#fff6d0','#ffdc70','#dd931e','#92500c','#fff4d7'],
 XAG:['Ag','#fff','#e7ebee','#aeb7c2','#606a77','#eff1f4'],
 XPT:['Pt','#f3fbff','#c8ddf9','#809ec5','#40577b','#e7effc']
};
function ingot(k){
 const [symbol,glint,light,mid,deep,bg]=metalPalette[k];
 const g='ingot'+k;
 return '<svg class="ingot" width="38" height="38" viewBox="0 0 40 40" aria-hidden="true" dir="ltr">'+
  '<defs><linearGradient id="'+g+'" x2="1" y2=".55"><stop stop-color="'+mid+'"/><stop offset=".34" stop-color="'+light+'"/><stop offset=".56" stop-color="'+glint+'"/><stop offset=".84" stop-color="'+light+'"/><stop offset="1" stop-color="'+mid+'"/></linearGradient></defs>'+
  '<rect width="40" height="40" rx="12" fill="'+bg+'"/><g transform="rotate(-18 20 20)">'+
  '<rect x="10.5" y="6.5" width="20" height="29" rx="4.2" fill="'+deep+'" opacity=".17"/>'+
  '<rect x="10" y="5" width="20" height="29" rx="4" fill="'+deep+'"/>'+
  '<path d="M11 9h18l1 20q0 3-3 3H13q-3 0-3-3Z" fill="'+mid+'"/>'+
  '<rect x="11" y="5" width="18" height="25" rx="3" fill="url(#'+g+')" stroke="'+mid+'" stroke-width=".7"/>'+
  '<rect x="12.7" y="6.7" width="14.6" height="21.6" rx="2" stroke="'+deep+'" opacity=".26" fill="none"/>'+
  '<path d="M14 8h11M17 25h6" stroke="'+glint+'" stroke-linecap="round"/>'+
  '<text x="20" y="21" style="font:700 9px system-ui;letter-spacing:-.4px;direction:ltr" text-anchor="middle" fill="'+deep+'">'+symbol+'</text></g></svg>';
}

let metalCache={},metalFresh=new Set(),metalState='initial',metalSerial=0,metalRequest=0;
let metalTimer=0,metalTimeout=0,nextMetalCheck=0;
const ounceUnit=()=>db.lang==='zh'?'美元/金衡盎司':db.lang==='zh-Hant'?'美元/金衡盎司':'USD/oz t';
const metalUnit=()=>account()==='CNY'?'¥/g':account()+'/g';
const metalNumber=(n,d=2)=>localizedNumber(n,{minimumFractionDigits:d,maximumFractionDigits:d});
const metalValue=q=>metalNumber(MetalPrices.perGram(q.price,F.price(quotes,'USD',account())));
function metalStatus(k){
 const cached=k?metalCache[k]:Object.keys(metalCache).length>0;
 if(metalRequest&&!cached)return t('更新中…','Updating…');
 if(!cached)return mt('noData');
 if(metalState==='offline')return mt('offline')+' · '+mt('cached');
 if(k)return metalFresh.has(k)?mt('source'):mt('cached');
 return !metalFresh.size?mt('cached'):metalFresh.size<3?mt('partial'):mt('source');
}
function metalChange(q){
 if(!q)return '<span class="metalMove">—</span>';
 const change=MetalPrices.percent(q);
 const value=localizedNumber(Math.abs(change)/100,{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2});
 return '<bdi dir="ltr" class="metalMove '+(change>0?'rise':change<0?'fall':'')+'">'+(change>0?'+':change<0?'−':'')+value+'</bdi>';
}
function metalLabel(k){
 const stale=metalFresh.size&&!metalFresh.has(k)&&metalCache[k];
 return mt(k)+(stale?'<small>'+mt('cached')+'</small>':'');
}
function metalFigures(k){
 const q=metalCache[k];
 return '<bdi dir="ltr" class="metalPrice">'+(q?metalValue(q):'—')+'</bdi>'+metalChange(q);
}
function metalStamp(){
 const times=Object.values(metalCache).map(q=>q.time).sort();
 const time=times.at(-1);
 return metalStatus()+(time?' · <bdi dir="ltr">'+time.slice(0,16)+'</bdi> '+t('北京时间','CST'):'');
}
function metalCard(){
 return '<section class="card box metalCard" aria-labelledby="metalTitle"><div class="line"><h2 id="metalTitle">'+mt('title')+'</h2>'+
 '<div class="metalTools"><bdi dir="ltr" id="metalUnit">'+metalUnit()+'</bdi>'+btn('reloadMetals',icon('sync',18),'metalRefresh',st('refresh'))+'</div></div>'+
 MetalPrices.codes.map(k=>btn('metal:'+k,ingot(k)+'<span class="metalName">'+metalLabel(k)+'</span><span class="metalFigures" id="metal'+k+'">'+metalFigures(k)+'</span>','metalRow')).join('')+
 '<small id="metalStamp">'+metalStamp()+'</small></section>';
}
function metalSheet(k){
 const q=metalCache[k],row=(label,value)=>'<div class="line metalDatum"><small>'+label+'</small><bdi dir="ltr">'+value+'</bdi></div>';
 const market=mt(k==='XPT'?'ny':'london');
 return '<small>'+mt('source')+' · '+market+' · '+k+'</small>'+
 (q?'<div class="line metalLarge"><strong><bdi dir="ltr">'+metalValue(q)+' '+metalUnit()+'</bdi></strong>'+metalChange(q)+'</div>'+
 row(mt('time')+' (UTC+8)',q.time)+row(k,metalNumber(q.price)+' '+ounceUnit())+row(mt('previous'),metalNumber(q.previous)+' '+ounceUnit())+
 (account()==='USD'?'':row(t('换算','Convert'),'1 USD ≈ '+localizedNumber(F.price(quotes,'USD',account()),{maximumFractionDigits:7})+' '+account())+fxInfo())+
 (metalFresh.has(k)?'':'<p>'+metalStatus(k)+'</p>'):'<p>'+metalStatus(k)+'</p>')+
 '<p>'+mt('info')+(k==='XAU'?' '+mt('diff'):'')+'</p>'+
 btn('reloadMetals',icon('sync',17)+(metalRequest?t('更新中…','Updating…'):st('refresh')),'primary');
}
function paintMetals(){
 const refresh=$('.metalRefresh');
 if(!refresh)return;
 refresh.setAttribute('aria-busy',String(!!metalRequest));
 for(const k of MetalPrices.codes){
   const el=$('#metal'+k),html=metalFigures(k),label=metalLabel(k);
   if(el.previousElementSibling.innerHTML!==label)el.previousElementSibling.innerHTML=label;
   if(el.innerHTML!==html)el.innerHTML=html;
 }
 $('#metalStamp').innerHTML=metalStamp();
 const detail=$('#metalSheet');
 if(detail&&dlg.open){
   const restoreFocus=detail.contains(document.activeElement);
   detail.innerHTML=metalSheet(detail.dataset.code);
   if(restoreFocus)detail.querySelector('button').focus({preventScroll:true});
 }
}
function metalAction(a,k){
 if(a==='reloadMetals'){refreshMetals(true);return true}
 if(a!=='metal'||!MetalPrices.codes.includes(k))return false;
 modal(mt(k),'<div id="metalSheet" data-code="'+k+'">'+metalSheet(k)+'</div>');
 return true;
}
function readMetals(){
 try{metalCache=MetalPrices.restore(native?native.lastMetals?.():localStorage.metals)}catch{}
}
function refreshMetals(force=false){
 clearTimeout(metalTimer);
 if(!loaded||document.hidden||tab!=='home'||!native?.fetchMetals)return;
 if(force)nextMetalCheck=0;
 if(!metalRequest&&Date.now()>=nextMetalCheck){
   nextMetalCheck=Date.now()+60000;
   const id=metalRequest=++metalSerial;
   paintMetals();
   metalTimeout=setTimeout(()=>receiveMetals(id,'failed',''),18000);
   try{native.fetchMetals(id)}catch{receiveMetals(id,'failed','')}
 }
 metalTimer=setTimeout(refreshMetals,Math.max(1000,nextMetalCheck-Date.now()));
}
function receiveMetals(id,state,body){
 if(!metalRequest||id!==metalRequest)return;
 clearTimeout(metalTimeout);metalRequest=0;
 const {next,received}=MetalPrices.merge(metalCache,state==='ok'?body:'');
 metalState=state;metalFresh=received;
 if(received.size){
   metalCache=next;
   try{
     const raw=JSON.stringify(next);
     if(native)native.cacheMetals(raw);else localStorage.metals=raw;
   }catch{}
 }
 paintMetals();
}
if(typeof window!=='undefined'){
 window.addEventListener('online',()=>refreshMetals(true));
 document.addEventListener('visibilitychange',()=>refreshMetals());
}
