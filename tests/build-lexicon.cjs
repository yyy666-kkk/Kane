const fs=require('fs');
const lines=fs.readFileSync(process.argv[2],'utf8').split(/\r?\n/).filter(x=>/^\d\d /.test(x));
const tree=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
if(tree.sha!=='7263e6ed9a0defd0227151532afbd09a5cffa458'||lines.length!==30)throw Error('source');
const groups=lines.map((line,i)=>{
 const [title,content]=line.split('：');
 if(+title.slice(0,2)!==i+1)throw Error(title);
 return [title.slice(3).split('（')[0],...new Set(content.split(/[。；]/)[0].replace(/饭卡\/公交卡等储值充值/,'饭卡充值、公交卡充值、储值充值').split(/[、（）]/).filter(Boolean))];
});
const additions=[
'早饭 午饭 中饭 晚饭 外卖 配送费 早茶 宵夜 肯德基 KFC 麦当劳 McDonalds 星巴克 瑞幸 蜜雪冰城 喜茶 霸王茶姬 必胜客 沙县小吃 海底捞 牛肉面 麦辣鸡腿堡 拿铁 美式 摩卡 冰淇淋 冰激凌 烤串 奶綠 奶绿 珍珠奶茶 炸雞 friedchicken burger pizza latte bubbletea',
'生鸡翅 鸡胸肉 猪肉 牛肉 鸡蛋 牛奶 酸奶 大米 面粉 食用油 酱油 食盐 土豆 西红柿 香蕉 橙子 草莓 西瓜 矿泉水 泡面 薯片 生鲜 超市买菜 买菜',
'打车 打的 出租 嘀嗒 的士 公交车 打車 轻轨票 火车票 飞机票 停车 高速费 汽车充电 车充电 电车充电 网约 车票 骑车 单车 taxi uber didi',
'租金 房租费 天然气 暖气费 宿舍 物业管理费',
'日用品 洗衣粉 卷纸 抽纸 肥皂 牙线 洗手液 垃圾桶 拖把',
'黄金项链 项链 戒指 耳环 衣服 衣裳 T恤 衬衫 羽绒服 牛仔裤 运动鞋 球鞋 皮鞋 袜子 背包 服装',
'剪头发 剪发 染发 烫发 口红 面膜 洗面奶 面霜 护发素',
'打印资料 打印作业 打印论文 复印资料 打印复印 影印 列印 打印文件 买书 书本 笔记本纸 学习 补习费 学杂费 print photocopy',
'打印合同 打印公司合同 办公用品 办公室 公司采购',
'手机充电器 手机膜 手机贴膜 笔记本电脑 蓝牙耳机 充电线 数据线 固态硬盘 显示屏 手机维修 iphone ipad airpods laptop',
'网费 手机费 流量包 宽带费 AI订阅 GPT会员 GPT订阅 Claude会员 云盘 网络费',
'游戏 游戏皮肤 游戏充值 氪金 Steam游戏 原神 王者荣耀 game',
'打印照片 冲印 照片冲印 电影票 看电影 剧院 音乐会 展览票',
'健身 健身房 羽毛球 篮球 足球 网球 乒乓球',
'住宿 旅馆 旅行 旅游 度假',
'医院 看病 买药 药店 药费 感冒药 止痛药 创口贴 邦迪 布洛芬 门诊 配眼镜',
'猫罐头 猫咪 狗狗 宠物医院 猫疫苗 宠物疫苗 猫玩具 狗玩具',
'请客 贺礼 礼金',
'纸尿裤 婴儿用品 宝宝玩具',
'沙发 床垫 衣柜 书桌 椅子 热水器',
'汽车贴膜 汽车维修 汽车保养 加机油 买车',
'买烟 买酒 红酒 茅台',
'运费 快递费 顺丰 中通 圆通 寄件',
'办证 服务费公证 律师费',
'保险费 手续费 利息支出 借款利息',
'投资 理财产品 投资金条 买房 买股票 定投 比特币',
'还信用卡 还贷 还钱 转账 转帐 转入 转出 提现 储值 充值饭卡 充值公交卡 地铁卡充值 一卡通充值 还花呗 房贷本金',
'税款 缴税 交税 社会保险',
'捐款 捐赠 捐钱 赠与 现金赠与 发红包 随礼现金',
''];
groups.forEach((g,i)=>g.push(...additions[i].split(' ').filter(Boolean)));
const seen=new Set(groups.flat().map(x=>x.toLowerCase()));
let dishes=0;
for(const {path} of tree.tree){
 if(!/^dishes\/(aquatic|breakfast|dessert|meat_dish|soup|staple|vegetable_dish)\//.test(path))continue;
 const word=path.split('/').pop().match(/^([\u4e00-\u9fff]{3,14})\.md$/)?.[1];
 if(word&&!seen.has(word)&&!/(做法|教程|方法|模板|制作|指南)/.test(word)){
  groups[0].push(word);seen.add(word);dishes++;
 }
}
const result=groups.map(g=>[g[0],...new Set(g.slice(1).map(x=>x.toLowerCase()))]);
console.log(dishes,new Set(result.flatMap(g=>g.slice(1))).size);
fs.writeFileSync('assets/lexicon.js',"'use strict';\nconst KaneLexicon=[\n"+result.map(g=>JSON.stringify(g)).join(',\n')+"\n];\nif(typeof module!=='undefined')module.exports=KaneLexicon;\n");
