'use strict';
const SmartLedger=((P,F,groups)=>{
 const mapping='food shop transport housing shop shop shop study shop shop bill fun fun fun fun health shop other shop shop transport shop bill bill bill investment transfer tax gift other'.split(' ');
 const special=mapping.slice(25,29);
 const expanded=typeof KaneExpanded==='undefined'?require('./expanded'):KaneExpanded;
 const index=new Map(),nearby=new Map();
 for(const [i,base] of groups.entries()){
  for(const word of [...base,...expanded[i]]){
   const term=word.toLowerCase(),head=term[0];
   if(!index.has(head))index.set(head,[]);
   index.get(head).push([term,i+1,/[a-z]/.test(term)]);
   if(term.length>=3&&term.length<=8&&base.includes(word)){
    if(!nearby.has(term.length))nearby.set(term.length,[]);
    nearby.get(term.length).push([term,i+1]);
   }
  }
 }
 function entities(s){
  const result=[],src=s.toLowerCase().replace(/\s+/g,' ');
  for(let pos=0;pos<src.length;pos++){
   const bucket=index.get(src[pos]);
   if(!bucket)continue;
   for(const entry of bucket){
    const [word,,english]=entry;
    if(!src.startsWith(word,pos))continue;
    if(english&&(/[a-z]/.test(src[pos-1]||'')||/[a-z]/.test(src[pos+word.length]||'')))continue;
    result.push(entry);
   }
  }
  return result.sort(([a],[b])=>b.length-a.length);
 }
 const id=n=>String(n).padStart(2,'0');
 const title=n=>groups[n-1]?.[0]||'';
 const choice=k=>P.keys.includes(k)||special.includes(k);
 const clean=s=>s.toLowerCase().replace(/\s+/g,'').replace(/^(?:买了?|购买|花了|支付|消费|记一笔)/,'');
 function classify(row,s,rules,explicit){
  const key=clean(row.note),text=clean(s);
  const rule=key&&rules.find(r=>r.key===key);
  let n=0,sub='',ambiguous=false,k='',confidence=.96;
  const incoming=/退款|退钱|报销|返现|撤销|退回|工资|奖金|股息|分红|利息收入|收到|到账|收入|收款|^\+|^利息(?!支出)/.test(s);
  const matches=entities(s);
  const outGift=/给(?:父母|爸妈)生活费|发红包|送红包|给红包|赠与|随礼现金/.test(s);
  if((incoming||P.isIn(row.k))&&!outGift&&!/借入|退还?押金|账户互转/.test(s)){
   k=/退款|退钱|报销|返现|撤销|退回/.test(s)?'refund':P.isIn(row.k)?row.k:'income';
  }else if(outGift){
   n=29;sub='现金赠与';
  }else if(!/手续费|利息|服务费/.test(s)&&/(公交卡|饭卡|校园卡|交通卡|地铁卡|储值卡|油卡|一卡通).{0,3}充(?:值|了|钱)?|还(?:了|清)?(?:信用卡|车贷|房贷|借款|花呗)|信用卡.{0,2}还(?:了|款|清)/.test(s)){
   n=27;sub='储值或还款';
  }else if(/打印|复印|列印/.test(s)&&!/打印机|复印机|打印纸|打印头|打印床|打印服务器|打印耗材/.test(s)){
   n=/合同|公司|办公|标书/.test(s)?9:/相片|照片|写真/.test(s)?13:8;
   sub=n===8?'打印复印':n===9?'办公打印':'照片打印';
  }else if(/^(?:买|买了|购入|购置)(?:汽车|车|新车|二手车|摩托车|电动车)$|车辆购置(?!税)/.test(row.note)){
   n=21;k='investment';sub='车辆购置';
  }else if(/(?:汽车|电车|车子|摩托车|私家车|电动车|轿车|小车|货车)(?:加油|加汽油|加柴油|充电|换电|停车)(?!口|器|线|宝)/.test(s)){
   n=3;sub='车辆使用';
  }else if(/(?:打车|打的|叫车|坐地铁|坐公交|骑车|乘车|乘地铁|乘公交|坐高铁|坐出租|滴滴)(?:去|回|到|上|下|送|接|往)/.test(s)){
   n=3;sub='出行';
  }else if(/宠物|猫咪|狗狗|带猫|带狗|猫打|狗打/.test(s)&&/医院|疫苗|训练|玩具|驱虫|看病|洗澡/.test(s)){
   n=17;sub='宠物服务';
  }else if(/医院|卫生院|卫生所|社区门诊|诊所|疾控中心|接种中心/.test(s)&&/打针|接种|疫苗|挂号|就诊|门诊费/.test(s)){
   n=16;sub='医疗服务';
  }else if(/充电费/.test(s)&&!/充电桩|汽车|电车|停车|车位|电动车|家里|电表|宿舍|电力|电网/.test(s)){
   n=3;sub='充电费';ambiguous=true;
  }else if(/充电费/.test(s)&&/家里|电表|宿舍|电力|电网/.test(s)){
   n=4;sub='电费';k='power';
  }else if(/文具|学习用品|学生用品/.test(s)&&!/办公|公司|单位/.test(s)&&matches.every(([,g])=>g===8||g===9)){
   n=8;sub='文具';
  }else if(/(?:医院|学校|宿舍|影院|电影院|景区|车站|酒店|机场|公司)(?:里|的|附近|门口|楼下)?(?:买|吃|喝|点了)?/.test(s)&&/(?:可乐|爆米花|咖啡|拿铁|奶茶|果茶|汉堡|煎饼|外卖|盒饭|炸鸡)$/.test(key)){
   n=1;sub='即食餐饮';
  }else{
   const target=text.split(/买了?|购入|购买|打包了?|吃了?|喝了?|点了?(?=[一-龥])/).at(-1);
   if(target!==text&&target&&!matches.some(([w])=>w===key))matches.sort(([a],[b])=>Number(target.includes(b))-Number(target.includes(a))||b.length-a.length);
   const [word,group]=matches[0]||[];
   n=group||0;sub=word||'';
   ambiguous=matches.some(([w,g])=>g!==n&&w.length===word.length&&(!target.includes(word)||target.includes(w))&&!['早餐','午餐','晚餐','早饭','午饭','晚饭'].includes(w))||
    /^(苹果|小米|华为|美团|京东|钻石|玩具|贴膜|维修|训练|购置|皮肤|翻译|基金会)$/.test(key);
   if(/(?:生|冷冻|鲜)鸡翅/.test(text)){n=2;sub='肉禽'}
   if(n===1&&/炸鸡|汉堡|薯条|鸡翅|披萨|kfc|麦当劳|肯德基/.test(text))sub='西式快餐';
   if(n===1&&/奶茶|果茶|喜茶|霸王茶姬/.test(text))sub='茶饮';
   if(!n&&!ambiguous&&key.length>=3){
    const near=nearby.get(key.length)?.find(([w])=>[...w].filter((c,i)=>c!==key[i]).length===1);
    if(near){[sub,n]=near;ambiguous=true}
   }
  }
  if(!k&&n){
   k=mapping[n-1];
   if(n===11&&/会员|订阅|membership|subscription/i.test(s))k='subscription';
   if(n===2&&/^(零食|水果|零食饮品)$/.test(row.note||P.cats[row.k][0]))k='snack';
   if(n===1&&['breakfast','lunch','dinner','snack'].includes(row.k)||n===4&&['power','bill'].includes(row.k)||n===11&&row.k==='subscription')k=row.k;
  }
  if(!k){
   const fallback=row.k!=='other'&&(!key||!/[一-龥]/.test(key)||/^(购物|日用|网购|淘宝|京东购物|超市|娱乐|餐饮|订阅|会员|账单|交通|学习|医疗|零食|电钱|水費)$/.test(key));
   if(fallback)k=row.k;
   else ambiguous=true;
  }
  if(n===30||ambiguous){confidence=.35}
  const applicable=rule&&(!incoming||P.keys.includes(rule.k)&&P.isIn(rule.k));
  if(explicit||applicable){
   const selected=explicit||rule;
   if(!choice(selected.k))throw Error('分类无效');
   k=selected.k;n=selected.group||0;sub=selected.label||'';confidence=1;
  }
  k=k||'other';
  const kind=special.includes(k)?k:P.isIn(k)?(/报销/.test(s)?'reimbursement':/返现/.test(s)?'cashback':/撤销/.test(s)?'reversal':k==='refund'?'refund':'income'):'expense';
  return {...row,k,kind,group:n?id(n):'',detail:n?id(n)+'/'+sub:sub,confidence,matchKey:key,custom:!explicit&&applicable?rule.custom||'':'',explicit:!!explicit};
 }
 function dateOf(s,now){
  const d=new Date(now);d.setHours(12,0,0,0);
  s=s.replace(/昨晚|昨早|昨天下午|昨天晚上/g,'昨天').replace(/今早|今晚/,'今天');
  const when=s.match(/今天|今日|昨天|昨日|前天|大前天|上周[一二三四五六日天]|\d{4}[-/年]\d{1,2}[-/月]\d{1,2}日?/g)||[];
  if(when.length>1||/明天|后天|下周/.test(s))throw Error('请明确日期');
  const uncertain=/上个?月|本月|这个月|月初|月底|月末|这周|本周|上星期|去年|最近|前几天|周末|前日|[几\d一二三四五六七八九十]+天前/;
  if(uncertain.test(s))return [s.replace(uncertain,''),null];
  const w=when[0]||'';
  if(/^\d/.test(w)){
   const [y,m,a]=w.match(/\d+/g).map(Number);
   d.setFullYear(y,m-1,a);
   if(d.getMonth()!==m-1||d.getDate()!==a)throw Error('日期无效');
  }else if(w.startsWith('上周'))d.setDate(d.getDate()-7-(d.getDay()+6)%7+'一二三四五六日'.indexOf(w[2].replace('天','日')));
  else d.setDate(d.getDate()-({昨天:1,昨日:1,前天:2,大前天:3}[w]||0));
  const date=P.day(d),body=s.replace(w,'').trim();
  if(!P.validDay(date)||date>P.day(now))throw Error('请确认日期');
  if(/\d月|\d{1,2}[日号]|周[一二三四五六日天]|星期/.test(body.replace(/疯狂星期四|黑色星期五/g,'').replace(/\d+日元/g,'')))return [body,null];
  return [body,date];
 }
 function one(raw,opt){
  let [s,date]=dateOf(raw,opt.now);
  let explicit;
  s=s.replace(/(?:分类[:为]?|归入|记为|#)([^\d\s¥$，,]+)/,(all,label)=>{
   const group=groups.findIndex(g=>g[0]===label)+1;
   const k=group?mapping[group-1]:P.keys.find(k=>P.cats[k][0]===label||k===label);
   if(!k)throw Error('请检查指定分类');
   explicit={k,group,label};return '';
  }).trim();
  if(/没有|没买|没花|没付|没吃|没打车|没坐|没去|未消费|未支付|未买|未付|不买|取消|打算|准备|想买|想吃|想去|计划|预计|预算|大概|约莫|[≈~?？−]|(?<![a-z])-|-(?![a-z])|(?:^|\s)(?:not|plan to)\b/i.test(s))throw Error('请确认实际交易');
  if(/[\ue000-\uf8ff]/.test(s))throw Error('请检查特殊字符');
  // Protect real product names from amount, quantity and currency parsing.
  const protectedNames=[];
  for(const [word] of entities(s)){
   if(!/[-a-z零〇一二两三四五六七八九十百千万]|美金/i.test(word)||word==='iphone')continue;
   const at=s.toLowerCase().indexOf(word);
   if(at<0)continue;
   protectedNames.push(s.slice(at,at+word.length));
   s=s.slice(0,at)+String.fromCharCode(0xe100+protectedNames.length-1)+s.slice(at+word.length);
  }
  const restore=str=>str.replace(/[\ue100-\ue1ff]/g,c=>protectedNames[c.charCodeAt(0)-0xe100]);
  s=s.replace(/^(.+?)(\d+(?:\.\d+)?元?)(退款|报销|返现|退回)$/,'$3$1$2');
  const wallet=restore(s).match(/信用卡|储蓄卡|银行卡|微信支付|微信|支付宝|现金|花呗/)?.[0]||'';
  s=s.replace(/^((?:微信|支付宝|信用卡|银行卡|现金)?(?:拿了?|用掉?|花费|花了?|充了?|付了?|支付了?|交了?|缴了?|扣了?))([零〇一二两三四五六七八九十百千万\d.点]+(?:块钱?|元)(?:[一二三四五六七八九\d]毛?)?)([^\d元块角毛分]+)$/,'$1$3$2');
  let count=1,quantities=0;
  s=s.replace(/(\d+(?:\.\d{1,2})?元?)\s*[×x*]\s*(\d+)(?=$|优惠|实付)/i,(_,price,q)=>q+'×'+price)
     .replace(/各(?:为)?(?=[零一二两三四五六七八九十百\d¥$])/g,'单价')
     .replace(/([杯份件个盒瓶张包本碗次斤])(.+?)(\d+(?:\.\d{1,2})?元?)一\1$/,'$1$2单价$3');
  s=s.replace(/([零一二两三四五六七八九十百\d]+)\s*(杯|份|件|个|盒|瓶|张|包|本|碗|次|斤|公斤|支|根|条|袋|套|双|块装|台|箱|[x×*])/gi,(_,num,u)=>{
   if(++quantities>1)throw Error('请按商品分笔');
   const q=P.amount(num)/100;
   if(!Number.isInteger(q)||!q)throw Error('数量无效');
   if(/每|单价/.test(s)||/[x×*]/i.test(u))count=q;
   else if(!/一共|合计|总共|总价|实付/.test(s)&&q>1)throw Error('请注明单价或总价');
   return '';
  }).replace(/每(?:公斤|[杯份件个盒瓶张包本碗次斤支根条袋套双台箱])|单价|一共|合计|总共|总价|总计|共计/g,'');
  if(/实付|实际支付/.test(s)){
   s=s.replace(/(?:原价|标价)?\d+(?:\.\d+)?元?(?=(?:优惠|减免|实付|实际支付))/g,'').replace(/优惠|减免|实付|实际支付|原价|标价/g,'');
   count=1;
  }
  s=s.replace(/(?:\d[万千百十]){2,}(?:\d(?!\d))?/g,v=>v.replace(/\d/g,c=>'零一二三四五六七八九'[+c]));
  s=s.replace(/(\d+(?:\.\d{1,2})?)(万|千)(?!\d)/g,(_,v,u)=>String(P.amount(v)*(u==='万'?100:10)));
  if(/(?:USD|美元|EUR|欧元|\$|€)/i.test(s)&&/\d块|人民币|¥/.test(s))throw Error('币种冲突');
  let discount=0;
  s=s.replace(/(?:优惠|减免)(\d+(?:\.\d{1,2})?)元?$/,(_,v)=>{
   discount=P.amount(v);return '';
  });
  const models=[];
  const masked=s.replace(/\b(?:A[345]|B[45]|[45]G|PS[45]|iPhone\s?\d{1,2})(?!\d)/gi,v=>{
   models.push(v);return String.fromCharCode(0xe000+models.length-1);
  });
  const r=F.parseEntry(masked,opt.unit,opt.quotes,opt.adapt);
  if(!r)throw Error('请检查金额、币种或分笔符号');
  r.note=restore(r.note.replace(/[\ue000-\ue063]/g,c=>models[c.charCodeAt(0)-0xe000]||c));
  const amount=r.origin.amount*count-discount;
  if(!P.validAmount(amount))throw Error('金额超限');
  const row=F.book({note:r.note,k:r.k,date,wallet,raw},amount,r.origin.unit,opt.unit,opt.quotes);
  if(!P.validAmount(row.value))throw Error('换算金额无效');
  return classify(row,restore(s),opt.rules,explicit);
 }
 // Accept adjacent entries only when a complete amount precedes another known
 // descriptor with its own amount. Do not split phone models, dates or discounts.
 function adjacent(text){
  if(/优惠|实付|合计|每[杯份件]|单价|原价|总价|共计|[×*]|(?:月|年|日)\d/.test(text))return [text];
  const result=[];
  let start=0;
  const pattern=/(?:\d+(?:\.\d{1,2})?(?:元|块(?:\d毛?)?)?|[零一二两三四五六七八九十百千万]+[元块])(?=[一-龥])/g;
  for(const m of text.matchAll(pattern)){
   const end=m.index+m[0].length,left=text.slice(start,m.index),right=text.slice(end);
   if(!left||!entities(left).length||/[a-zA-Z]$/.test(left)||/^\d{4}[-/年]/.test(left))continue;
   const next=right.match(/^([一-龥]{2,16}?)(?=\d|[零一二两三四五六七八九十百千万]+[元块])/);
   if(!next||!entities(next[1]).some(([w])=>next[1].startsWith(w)))continue;
   result.push(text.slice(start,end));start=end;
  }
  return [...result,text.slice(start)];
 }
 function parse(input,options={}){
  const opt={now:new Date(),unit:'CNY',quotes:F.initial,rules:[],...options};
  try{
   const parts=input.normalize('NFKC')
    .replace(/(\d),(?=\d{3}(?:\D|$))/g,'$1')
    .replace(/[,;]\s*(?=优惠|实付|实际支付|减免)/g,'')
    .replace(/(\d|[元块毛分])\s*(?=(?:一共|合计|总共|总价|共计|总计|共)[¥$零一二三四五六七八九十百千万\d])/g,'$1,')
    .replace(/(\d(?:元|块)?)\s*(?:还有|以及|然后|再买|和|加上)(?=[一-龥a-zA-Z])/g,'$1,')
    .replace(/(\d(?:元|块)?)\s+(?!(?:优惠|实付|减免|实际支付|分类|人民币|美元|欧元))(?=[一-龥]{2,}\s*\d)/g,'$1,')
    .split(/[,;。\n、]+/).map(s=>s.trim()).filter(Boolean).flatMap(adjacent);
   if(!parts.length)throw Error('请输入交易');
   const rows=[],totals=[];
   let prefix='';
   for(const p of parts){
    const when=p.match(/今天|今日|昨天|昨日|前天|大前天|上周[一二三四五六日天]|\d{4}[-/年]\d{1,2}[-/月]\d{1,2}日?/);
    if(when)prefix=when[0];
    const total=/^(?:共计|一共|合计|总计|总共|总价|共(?=[¥$零一二三四五六七八九十百千万\d]))/.test(p)&&parts.length>1;
    (total?totals:rows).push(one((when?'':prefix)+p.replace(/^(共计|总计|共(?=[¥$零一二三四五六七八九十百千万\d]))/,''),opt));
   }
   if(totals.length&&(!rows.length||totals.length!==1||rows.some(r=>r.origin.unit!==totals[0].origin.unit)||rows.reduce((sum,r)=>sum+r.origin.amount,0)!==totals[0].origin.amount))throw Error('请核对合计与明细');
   if(rows.some(r=>!r.date))return {rows:[],error:'请明确日期',candidates:rows};
   return {rows,review:rows.some(r=>r.confidence<.8)||new Set(rows.map(r=>r.raw)).size!==rows.length};
  }catch(e){return {rows:[],error:e.message}}
 }
 return {parse,special,title,choice,mapping};
})(typeof Pocket==='undefined'?require('./core'):Pocket,typeof Finance==='undefined'?require('./finance'):Finance,typeof KaneLexicon==='undefined'?require('./lexicon'):KaneLexicon);
if(typeof module!=='undefined')module.exports=SmartLedger;
