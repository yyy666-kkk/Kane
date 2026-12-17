'use strict';
// A holding is a balance snapshot. Amounts are cents, never ledger entries or goal deposits.
const Holdings=(()=>{
 const fx=typeof Finance==='undefined'?require('./finance.js'):Finance;
 const core=typeof Pocket==='undefined'?require('./core.js'):Pocket;
 // Display names, initial currency, non-overlapping balances and searchable aliases.
 const providers={
  wechat: ["微信","微信","WeChat","CNY",["balance","lqt"],"微信支付 微信钱包 零钱"],
  alipay: ["支付宝","支付寶","Alipay","CNY",["balance","yeb"],"支付寶"],
  qq: ["QQ钱包","QQ錢包","QQ Wallet","CNY",["balance"],"QQ錢包"],
  ecny: ["数字人民币","數字人民幣","e-CNY","CNY",["balance"],"數字人民幣"],
  jd: ["京东金融","京東金融","JD Finance","CNY",["vault"],"京東金融"],
  unionpay: ["云闪付","雲閃付","UnionPay","CNY",["cardBalance"],"雲閃付"],
  alipayhk: ["支付宝香港","支付寶香港","AlipayHK","HKD",["balance"],"支付寶香港"],
  paypal: ["贝宝","貝寶","PayPal","USD",["available"],"貝寶"],
  wise: ["Wise","Wise","Wise","-",["main","jars"],"TransferWise"],
  venmo: ["Venmo","Venmo","Venmo","USD",["balance"],""],
  cashapp: ["Cash App","Cash App","Cash App","USD",["cash","savings"],""],
  paypay: ["PayPay","PayPay","PayPay","JPY",["balance"],""],
  paylah: ["DBS PayLah!","DBS PayLah!","DBS PayLah!","SGD",["balance"],""],
  boc: ["中国银行","中國銀行","Bank of China","CNY",["assets"],"中行 BOC"],
  icbc: ["中国工商银行","中國工商銀行","ICBC","CNY",["assets"],"工行"],
  ccb: ["中国建设银行","中國建設銀行","China Construction Bank","CNY",["assets"],"建行 CCB"],
  abc: ["中国农业银行","中國農業銀行","Agricultural Bank of China","CNY",["assets"],"农行 ABC"],
  cmb: ["招商银行","招商銀行","China Merchants Bank","CNY",["assets"],"招行 CMB"],
  bocom: ["交通银行","交通銀行","Bank of Communications","CNY",["assets"],"交行 BoCom"],
  psbc: ["邮储银行","郵儲銀行","Postal Savings Bank of China","CNY",["assets"],"中国邮政储蓄银行 PSBC"],
  changsha: ["长沙银行","長沙銀行","Bank of Changsha","CNY",["assets"],"湖南 长行 長行 e钱庄 e錢莊 CSB CSYH changshayinhang"],
  hunan: ["湖南银行","湖南銀行","Bank of Hunan","CNY",["assets"],"湖南 华融湘江银行 HNYH"],
  csrcb: ["长沙农商银行","長沙農商銀行","Changsha Rural Commercial Bank","CNY",["assets"],"湖南 长沙农村商业银行 长沙农商行 CSNSYH changshanongshang"],
  hnrcc: ["湖南农信","湖南農信","Hunan Rural Credit Union","CNY",["assets"],"湖南 湖南农村信用社 湖南农商 HNNX hunannongxin"],
  citic: ["中信银行","中信銀行","China CITIC Bank","CNY",["assets"],""],
  spdb: ["浦发银行","浦發銀行","Shanghai Pudong Development Bank","CNY",["assets"],"浦东发展银行 SPDB"],
  pab: ["平安银行","平安銀行","Ping An Bank","CNY",["assets"],"平安口袋银行"],
  ceb: ["光大银行","光大銀行","China Everbright Bank","CNY",["assets"],"CEB"],
  cmbc: ["民生银行","民生銀行","China Minsheng Bank","CNY",["assets"],"CMBC"],
  cib: ["兴业银行","興業銀行","Industrial Bank","CNY",["assets"],"CIB"],
  cgb: ["广发银行","廣發銀行","China Guangfa Bank","CNY",["assets"],"CGB"],
  bob: ["北京银行","北京銀行","Bank of Beijing","CNY",["assets"],""],
  bos: ["上海银行","上海銀行","Bank of Shanghai","CNY",["assets"],""],
  webank: ["微众银行","微眾銀行","WeBank","CNY",["assets"],""],
  mybank: ["网商银行","網商銀行","MYbank","CNY",["assets"],""],
  hxb: ["华夏银行","華夏銀行","Hua Xia Bank","CNY",["assets"],"华夏 HXYH huaxia"],
  czbank: ["浙商银行","浙商銀行","China Zheshang Bank","CNY",["assets"],"浙江 ZSYH CZB"],
  cbhb: ["渤海银行","渤海銀行","China Bohai Bank","CNY",["assets"],"天津 BHYH"],
  hfb: ["恒丰银行","恆豐銀行","Evergrowing Bank","CNY",["assets"],"山东 HFYH hengfeng"],
  ningbo: ["宁波银行","寧波銀行","Bank of Ningbo","CNY",["assets"],"浙江 NBYH"],
  hangzhou: ["杭州银行","杭州銀行","Bank of Hangzhou","CNY",["assets"],"浙江 HZYH"],
  jiangsu: ["江苏银行","江蘇銀行","Bank of Jiangsu","CNY",["assets"],"南京 JSYH"],
  nanjing: ["南京银行","南京銀行","Bank of Nanjing","CNY",["assets"],"江苏 NJYH"],
  suzhou: ["苏州银行","蘇州銀行","Bank of Suzhou","CNY",["assets"],"江苏 SZYH"],
  zjrc: ["浙江农商联合银行","浙江農商聯合銀行","Zhejiang Rural Commercial United Bank","CNY",["assets"],"浙江农信 浙江农商行 丰收互联 ZJNX"],
  srcb: ["上海农商银行","上海農商銀行","Shanghai Rural Commercial Bank","CNY",["assets"],"上海农村商业银行 上海农商行 沪农商行 SHNS"],
  bjrcb: ["北京农商银行","北京農商銀行","Beijing Rural Commercial Bank","CNY",["assets"],"北京农村商业银行 北京农商行 BJNS"],
  guangzhou: ["广州银行","廣州銀行","Bank of Guangzhou","CNY",["assets"],"广东 GZYH"],
  gzrcb: ["广州农商银行","廣州農商銀行","Guangzhou Rural Commercial Bank","CNY",["assets"],"广东 广州农村商业银行 广州农商行 广农商"],
  szrcb: ["深圳农商银行","深圳農商銀行","Shenzhen Rural Commercial Bank","CNY",["assets"],"广东 深圳农村商业银行 深圳农商行"],
  dongguan: ["东莞银行","東莞銀行","Bank of Dongguan","CNY",["assets"],"广东 DGYH"],
  dgrcb: ["东莞农商银行","東莞農商銀行","Dongguan Rural Commercial Bank","CNY",["assets"],"广东 东莞农村商业银行 东莞农商行"],
  gdrc: ["广东农信","廣東農信","Guangdong Rural Credit Union","CNY",["assets"],"广东农村信用社 广东农商 GDNX"],
  crbank: ["华润银行","華潤銀行","China Resources Bank of Guangdong","CNY",["assets"],"广东华润银行 珠海华润银行 HRBank huarun"],
  xmb: ["厦门银行","廈門銀行","Xiamen Bank","CNY",["assets"],"福建 XMYH"],
  fjrc: ["福建农信","福建農信","Fujian Rural Credit Union","CNY",["assets"],"福建农村信用社 福建农商 FJNX"],
  xib: ["厦门国际银行","廈門國際銀行","Xiamen International Bank","CNY",["assets"],"福建 厦国际"],
  chengdu: ["成都银行","成都銀行","Bank of Chengdu","CNY",["assets"],"四川 CDYH"],
  cdrcb: ["成都农商银行","成都農商銀行","Chengdu Rural Commercial Bank","CNY",["assets"],"四川 成都农村商业银行 成都农商行"],
  chongqing: ["重庆银行","重慶銀行","Bank of Chongqing","CNY",["assets"],"CQYH"],
  cqrcb: ["重庆农商银行","重慶農商銀行","Chongqing Rural Commercial Bank","CNY",["assets"],"重庆农村商业银行 重庆农商行 渝农商行"],
  sichuan: ["四川银行","四川銀行","Sichuan Bank","CNY",["assets"],"SCYH"],
  hubei: ["湖北银行","湖北銀行","Hubei Bank","CNY",["assets"],"武汉 HBYH"],
  hankou: ["汉口银行","漢口銀行","Hankou Bank","CNY",["assets"],"湖北 武汉 HKYH"],
  whrcb: ["武汉农商银行","武漢農商銀行","Wuhan Rural Commercial Bank","CNY",["assets"],"湖北 武汉农村商业银行 武汉农商行"],
  jiangxi: ["江西银行","江西銀行","Jiangxi Bank","CNY",["assets"],"南昌 JXYH"],
  jiujiang: ["九江银行","九江銀行","Bank of Jiujiang","CNY",["assets"],"江西 JJYH"],
  hsbank: ["徽商银行","徽商銀行","Huishang Bank","CNY",["assets"],"安徽 合肥 HSYH"],
  zhongyuan: ["中原银行","中原銀行","Zhongyuan Bank","CNY",["assets"],"河南 郑州 ZYYH"],
  zhengzhou: ["郑州银行","鄭州銀行","Bank of Zhengzhou","CNY",["assets"],"河南 ZZYH"],
  sdrc: ["山东农信","山東農信","Shandong Rural Credit Union","CNY",["assets"],"山东农村信用社 山东农商 SDNX"],
  qilu: ["齐鲁银行","齊魯銀行","Qilu Bank","CNY",["assets"],"山东 济南 QLYH"],
  qingdao: ["青岛银行","青島銀行","Bank of Qingdao","CNY",["assets"],"山东 QDYH"],
  tianjin: ["天津银行","天津銀行","Bank of Tianjin","CNY",["assets"],"TJYH"],
  hebei: ["河北银行","河北銀行","Bank of Hebei","CNY",["assets"],"石家庄 HBYH"],
  xian: ["西安银行","西安銀行","Bank of Xi'an","CNY",["assets"],"陕西 XAYH"],
  qinnong: ["秦农银行","秦農銀行","Qinnong Rural Commercial Bank","CNY",["assets"],"陕西秦农农村商业银行 西安 QNYH"],
  shanxi: ["山西银行","山西銀行","Shanxi Bank","CNY",["assets"],"太原 SXYH"],
  shengjing: ["盛京银行","盛京銀行","Shengjing Bank","CNY",["assets"],"辽宁 沈阳 SJYH"],
  harbin: ["哈尔滨银行","哈爾濱銀行","Harbin Bank","CNY",["assets"],"黑龙江 哈行 HEBYH haerbin"],
  jilin: ["吉林银行","吉林銀行","Bank of Jilin","CNY",["assets"],"长春 JLYH"],
  gxbb: ["广西北部湾银行","廣西北部灣銀行","Guangxi Beibu Gulf Bank","CNY",["assets"],"南宁 北部湾银行"],
  guizhou: ["贵州银行","貴州銀行","Bank of Guizhou","CNY",["assets"],"贵阳 GZYH"],
  guiyang: ["贵阳银行","貴陽銀行","Bank of Guiyang","CNY",["assets"],"贵州 GYYH"],
  fudian: ["富滇银行","富滇銀行","Fudian Bank","CNY",["assets"],"云南 昆明 FDYH"],
  gansu: ["甘肃银行","甘肅銀行","Bank of Gansu","CNY",["assets"],"兰州 GSYH"],
  xinjiang: ["新疆银行","新疆銀行","Xinjiang Bank","CNY",["assets"],"乌鲁木齐 XJYH"],
  hainan: ["海南银行","海南銀行","Bank of Hainan","CNY",["assets"],"海口 HNYH"],
  qinghai: ["青海银行","青海銀行","Qinghai Bank","CNY",["assets"],"西宁 QHYH"],
  ningxia: ["宁夏银行","寧夏銀行","Bank of Ningxia","CNY",["assets"],"银川 NXYH"],
  nmg: ["内蒙古银行","內蒙古銀行","Bank of Inner Mongolia","CNY",["assets"],"呼和浩特 NMGYH neimenggu"],
  hsbc: ["汇丰银行","匯豐銀行","HSBC","HKD",["assets"],"汇丰 香港上海汇丰银行"],
  amex: ["美国运通银行","美國運通銀行","American Express","USD",["assets"],"运通银行 Amex"],
  sc: ["渣打银行","渣打銀行","Standard Chartered","HKD",["assets"],"SCB"],
  hangseng: ["恒生银行","恆生銀行","Hang Seng Bank","HKD",["assets"],""],
  bochk: ["中银香港","中銀香港","Bank of China (Hong Kong)","HKD",["assets"],"BOCHK"],
  chase: ["摩根大通银行","摩根大通銀行","Chase","USD",["assets"],"JPMorgan"],
  bofa: ["美国银行","美國銀行","Bank of America","USD",["assets"],"BOA BofA"],
  citi: ["花旗银行","花旗銀行","Citibank","USD",["assets"],"Citi"],
  wells: ["富国银行","富國銀行","Wells Fargo","USD",["assets"],""],
  capitalone: ["第一资本银行","第一資本銀行","Capital One","USD",["assets"],""],
  dbs: ["星展银行","星展銀行","DBS","SGD",["assets"],""],
  uob: ["大华银行","大華銀行","UOB","SGD",["assets"],""],
  ocbc: ["华侨银行","華僑銀行","OCBC","SGD",["assets"],""],
  barclays: ["巴克莱银行","巴克萊銀行","Barclays","GBP",["assets"],""],
  lloyds: ["劳埃德银行","勞埃德銀行","Lloyds Bank","GBP",["assets"],""],
  monzo: ["Monzo","Monzo","Monzo","GBP",["main","pots"],""],
  revolut: ["Revolut","Revolut","Revolut","-",["balance"],""],
  n26: ["N26","N26","N26","EUR",["balance"],""],
  mufg: ["三菱日联银行","三菱日聯銀行","MUFG Bank","JPY",["assets"],"三菱UFJ銀行"],
  cba: ["澳大利亚联邦银行","澳大利亞聯邦銀行","CommBank","AUD",["assets"],"Commonwealth"],
  rbc: ["加拿大皇家银行","加拿大皇家銀行","RBC","CAD",["assets"],""],
  td: ["道明银行","道明銀行","TD Canada","CAD",["assets"],""],
 };
 const special={custombank:'🏦',cash:'💵',gold:'🪙',stocks:'📈',funds:'📊',bonds:'📜',home:'🏠',custom:'💎'};
 const types=Object.keys(providers).concat(Object.keys(special));
 const fields=k=>providers[k]?.[4]||[k==='cash'?'balance':(k==='custom'||k==='custombank')?'assets':'market'];
 const group=k=>k==='custombank'?'banks':special[k]?'other':fields(k)[0]==='assets'||['monzo','revolut','n26'].includes(k)?'banks':'wallets';
 const total=p=>p.amounts.reduce((sum,v)=>sum+v,0);
 function cents(raw){
   const m=/^(\d+)(?:\.(\d{1,2}))?$/.exec(raw.trim());
   if(!m)return null;
   const value=Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));
   return value===0||core.validAmount(value)?value:null;
 }
 // Store quantity and price as decimal strings. Only round after multiplying.
 const stock=/^(?:(?:sh|sz|bj)\d{6}|hk\d{5}|us[A-Z]{1,8})$/;
 function validKey(type,key){
   if(typeof key!=='string')return false;
   if(type==='gold')return key==='gold';
   if(type==='funds')return /^jj\d{6}$/.test(key)||stock.test(key);
   return type==='stocks'&&stock.test(key);
 }
 const unitFor=k=>k.startsWith('us')?'USD':k.startsWith('hk')?'HKD':'CNY';
 const decimal=s=>typeof s==='string'&&/^\d{1,10}(?:\.\d{1,6})?$/.test(s)&&Number(s)>0;
 function scaled(s){
   const [whole,fraction='']=s.split('.');
   return BigInt(whole+fraction.padEnd(6,'0'));
 }
 function valuation(quantity,price){
   if(!decimal(quantity)||!decimal(price))return null;
   const value=Number((scaled(quantity)*scaled(price)+5000000000n)/10000000000n);
   return value===0||core.validAmount(value)?value:null;
 }
 function validQuote(q){
   return q&&decimal(q.price)&&typeof q.title==='string'&&q.title.length<=60&&
    typeof q.time==='string'&&core.validDay(q.time.slice(0,10))&&/^\d{4}-\d\d-\d\d(?: (?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d)?$/.test(q.time);
 }
 function parseQuote(key,text){
   let price,time,title;
   if(key==='gold'){
     const data=JSON.parse(text);
     if(data.heyue!=='Au99.99'||!Array.isArray(data.times)||!Array.isArray(data.data))throw Error('gold');
     // The series may contain placeholder prices after "now".
     let i=data.times.indexOf(data.now);
     // Outside trading hours "now" is wall-clock time. Use the last slot of the closed session.
     if(i<0&&/^\d\d:\d\d$/.test(data.now)){
       if(data.now>'15:30'&&data.now<'20:00')i=data.times.indexOf('15:30');
       else if(data.now>'02:30'&&data.now<'09:00')i=data.times.indexOf('02:30');
     }
     if(i<0)throw Error('time');
     price=String(data.data[i]);title=data.heyue;
     time=data.delaystr.replace(/年|月/g,'-').replace('日','');
   }else{
     const prefix='v_'+key+'="';
     if(!text.startsWith(prefix))throw Error('ticker');
     const fields=text.slice(prefix.length).split('"')[0].split('~');
     const fund=key.startsWith('jj'),code=fields[fund?0:2];
     if(!code||code.split('.')[0]!==key.slice(2))throw Error('code');
     title=fields[1];price=fields[fund?5:3];
     time=fields[fund?8:30].replaceAll('/','-').replace(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/,'$1-$2-$3 $4:$5:$6');
   }
   const q={price,time,title};
   if(!validQuote(q))throw Error('price');
   return q;
 }
 function repriced(p,q){
   if(!validQuote(q)||p.quote&&q.time<p.quote.time)return p;
   const value=valuation(p.quantity,q.price);
   if(value===null)return p;
   return {...p,quote:q,amounts:[value]};
 }
 function checkMarket(p){
   if(p.key===undefined&&p.quantity===undefined&&p.quote===undefined)return;
   if(!validKey(p.type,p.key)||unitFor(p.key)!==p.unit||!decimal(p.quantity))throw Error('instrument');
   if(p.quote===undefined?total(p)!==0:!validQuote(p.quote)||valuation(p.quantity,p.quote.price)!==total(p))throw Error('quote');
 }
 function check(data){
   if(data.maskAssets!==undefined&&typeof data.maskAssets!=='boolean')throw Error('maskAssets');
   if(data.holdings===undefined)return;
   const ids=new Set();
   if(!Array.isArray(data.holdings)||data.holdings.length>2000)throw Error('holdings');
   for(const p of data.holdings){
     if(!Number.isSafeInteger(p.id)||p.id<=0||p.id>=1e15||ids.has(p.id)||!types.includes(p.type)||
       !fx.codes.includes(p.unit)||typeof p.name!=='string'||p.name.length>50||!core.validDay(p.date)||
       !Array.isArray(p.amounts)||p.amounts.length!==fields(p.type).length||
       !p.amounts.every(v=>v===0||core.validAmount(v)))throw Error('holding');
     checkMarket(p);ids.add(p.id);
   }
 }
 function summary(items,unit,q){
   const sums={wallets:0,banks:0,other:0};
   let amount=0;
   for(const p of items){
     const value=fx.convert(total(p),p.unit,unit,q);
     sums[group(p.type)]+=value;
     amount+=value;
     if(!Number.isSafeInteger(amount))return null;
   }
   return {amount,sums};
 }
 return {providers,special,types,group,fields,cents,check,total,summary,validKey,unitFor,decimal,parseQuote,valuation,repriced};
})();
if(typeof module!=='undefined')module.exports=Holdings;
