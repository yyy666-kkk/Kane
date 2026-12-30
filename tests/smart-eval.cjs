'use strict';
// Frozen synthetic phrases, separate from the regression fixtures and dictionary builder.
const S=require('../assets/smart'),os=require('os');
const sample=[
 ['加班回家叫了辆出租车37.6元',3,3760],['周末去逛博物馆九十元',13,9000],['楼下买了袋大米45',2,4500],
 ['公司采购A4纸39元',9,3900],['给猫咪打疫苗一百二',17,12000],['学校门口复印了讲义6块5',8,650],
 ['晚自习后吃了份黄焖鸡22',1,2200],['宿舍买抽纸9.9',5,990],['给娃买了尿不湿79',19,7900],
 ['去理发花了三十五',7,3500],['跑了趟门诊花费六十元',16,6000],['给同事寄快递十二元',23,1200],
 ['补交了宽带费160',11,16000],['小区物业费800',4,80000],['高铁改签费15',3,1500],
 ['给朋友挑了条围巾58',6,5800],['电脑换固态硬盘499',10,49900],['下班打羽毛球30',14,3000],
 ['昨晚住民宿一晚268',15,26800],['昨晚steam买了个DLC28',12,2800],['给车换轮胎680',21,68000],
 ['给爸妈买了个空气炸锅230',20,23000],['和朋友喝精酿啤酒68',22,6800],['网购了一箱纯净水26',2,2600],
 ['中午点份麻辣烫十六块五',1,1650],['交了银行卡年费10',25,1000],['给孩子交幼儿园费用2千',19,200000],
 ['帮室友带了份炒饭13',1,1300],['新办的护照花了120',15,12000],['早上路边摊买煎饼¥7',1,700]
];
let correct=0,amount=0,unknown=0;
for(const [s,g,v] of sample){
 const r=S.parse(s).rows[0],ok=r?.confidence>=.8&&+r.group===g;
 correct+=+ok;amount+=+(r?.origin.amount===v);unknown+=+(!r||!r.group||r.confidence<.8);
 if(!ok||r?.origin.amount!==v)console.log('miss',s,r?.detail,r?.value);
}
const spans=[];
for(let i=0;i<100;i++)for(const [s] of sample){
 const start=performance.now();S.parse(s);spans.push(performance.now()-start);
}
spans.sort((a,b)=>a-b);
console.log(os.cpus()[0].model,process.version,{n:sample.length,correct,amount,unknown,median:spans[1500],p95:spans[2850],max:spans.at(-1)});
