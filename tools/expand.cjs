'use strict';
// Run after tests/build-lexicon.cjs, or against the checked-in seed table.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const seed=require('../assets/lexicon'),dir=process.argv[2]||'./sources-174-13';
const root=path.resolve(__dirname,'..');
function load(file,hash){
 const bytes=fs.readFileSync(path.join(dir,file));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),hash.toLowerCase(),file);
 return bytes.toString('utf8');
}
const cn=load('zh-CN-stable.txt','87383B76431CBD456A78293435AB26F285D676A52E634FF30DD73254463848BC');
const en=load('en-stable.txt','152B2FBAF5E203DFE101940BB66D73C9EA1EC1CEE8FAC12802488BC1E16E35A7');
const food=load('food.txt','084CAA96AD4F976720003E9420097BA7CB5DDBB17F9F8C8F76BC4B8E0CC777FD');
const meds=JSON.parse(load('med.json','7C7C77DE77EE8F893B4A71DA6CE5AF815A4E59BD6B12CBA96E8F530D0F382A89'));
const medical=load('medical.txt','A01F39F1677AF0B6A620BBC68BF293E8E436F06248B74ADB625CD61D9AD7BBCD');
const notices=[
 ['Shopify Product Taxonomy v2026-08','https://github.com/Shopify/product-taxonomy/tree/v2026-08',load('shop-stable.txt','6A2261660CC6CB406ED6EF788347D8CB35E939F4537DEF9E699ABF88ED025273')],
 ['THUOCL food and medical','https://github.com/thunlp/THUOCL',load('thu.txt','DB4B8CCA414DB4CF487B933D07A0514F77CAF44F9F3D392F2BC9D7BA0D511C58')],
 ['Original medicine names','https://github.com/lvwzhen/medicine',load('med-license.txt','8801B10A7C6D6A49BC0E3896A444BD4F5A91116131322A9DF842D38442CC9B73')]
];
function read(text){
 const map=new Map();
 for(const line of text.split(/\r?\n/)){
  if(!line.startsWith('gid:'))continue;
  const [raw,label]=line.split(' : '),key=raw.split('/').pop().trim();
  assert(!map.has(key));map.set(key,label.split(' > ').pop().trim());
 }
 return map;
}
const byCode={
 ap:17,aa:6,ae:13,'ae-3':18,bt:19,co:10,el:10,fb:2,'fb-4':0,'fb-1-1':22,'fb-3':22,
 fr:20,'fr-1':19,'fr-12':9,'fr-13':9,'ha-9':5,'ha-15':5,'ha-11':5,'ha-10':4,
 'hb-1':16,'hb-3':7,'hb-3-19':16,'hb-3-7':16,'hb-3-12':5,'hb-3-8':5,'hb-3-3':5,'hb-3-4':5,
 hg:5,'hg-3':20,'hg-8':20,'hg-9':20,'hg-11-6':20,'hg-11-7':20,'hg-12':20,'hg-13':20,'hg-14':20,'hg-17':20,'hg-19':22,
 lb:6,me:13,'me-8':8,'me-9':8,'me-1':8,os:9,'os-1':8,'os-11':8,'os-14':23,
 'se-1':21,'se-3':9,'se-5':4,'se-9':1,so:11,'so-2':0,'so-3':12,sg:14,'sg-3':13,tg:13,'tg-5':19,'tg-3':19,'vp-1':21
};
function category(code){
 while(code){if(Object.hasOwn(byCode,code))return byCode[code];code=code.split('-').slice(0,-1).join('-')}
 return 0;
}
const normalize=w=>w.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const base=new Set(seed.flatMap(g=>g.slice(1)).map(normalize)),seen=new Set([...base,...seed.map(g=>g[0])]);
const words=new Map(),clashes=new Set();
function add(w,n,source,code){
 w=normalize(w);
 if(!w||seen.has(w)||clashes.has(w))return;
 if(words.has(w)){
  if(words.get(w).n!==n){words.delete(w);clashes.add(w)}
  return;
 }
 words.set(w,{n,source,code});
}
const chinese=read(cn),english=read(en);
const parent=new Set([...chinese.keys()].map(k=>k.split('-').slice(0,-1).join('-')));
for(const [code,w] of chinese){
 const n=category(code),e=english.get(code);
 if(!n||parent.has(code)||!e)continue;
 if(/计划|周日|气枪|弹匣|发射器|混合制剂|炸药|枪弹|子弹|鱼雷|爆炸物|枪套|活体动物|弹壳/.test(w))continue;
 // Do not synthesize names from taxonomy paths, split umbrella labels, or accept generic fragments.
 if(!/^[\u4e00-\u9fff]{3,16}$/.test(w)||/和|以及|与|其他|用品$|配件$|零件$|替换件$|部件$|附件$|相关|服务$|设备$|装置$|工具$|材料$|未分类|杂项|套件$|制品$|通用|专用$|礼品卡|代金券|礼券|票券|通行证|武器|弹药|枪械|枪支|大麻/.test(w))continue;
 add(w,n,'Shopify-ZH',code);
 if(/^[a-zA-Z][a-zA-Z -]{4,44}$/.test(e)&&!/\b(?:other|or|and|miscellaneous|accessories|parts|sets|tools|supplies|kits|equipment|products|services|general|devices|materials|pieces|attachments|components|misc)\b/i.test(e))add(e,n,'Shopify-EN',code);
}
const shortFood=new Set('烤鸭 烤鸡 烧鹅 烧肉 凤爪 烤串 卤肉 青团 比萨 川菜 湘菜 粤菜 鲁菜 凉菜 糖水 冷面 凉粉 春卷 扣肉 牛扒 白粥 肉粥 米粥 豆汁 汤包 布丁 薄饼 点心 云吞 蒸饺 烧卖 馄饨 烧麦 羊排 拌饭 砂锅 汤粉 麻花 炒面 水饺 意面 寿司 蛋卷 蛋糕 炒饭 粽子 鸭脖'.split(' '));
const shortFresh=new Set('萝卜 青梅 淀粉 奶油 豆油 木耳 生姜 黄豆 海带 鱿鱼 冬瓜 韭菜 豆芽 香草 鱼头 虾米 香肠 桔子 猪肝 咖喱 紫菜 带鱼 酥油 肉干 海盐 腊肉 花菜 雪梨 莲藕 芥末 芦笋 培根 牛乳 杏子 草鱼 甜瓜 辣子 鱼丸 鹅肉 粉条 牛油 菱角 墨鱼 豆豉 猪血 扇贝 脐橙 红椒 里脊 鳕鱼 白茶 黑米 海蜇 生蚝 银鱼 起司 芽菜 螺蛳 鹅肝 豆皮 面筋 莴笋 孜然 牛尾 西芹 松茸 山竹 蒜苗 牛骨'.split(' '));
for(const line of food.trim().split(/\r?\n/)){
 const w=line.split(/\s+/)[0];
 if(shortFood.has(w)||shortFresh.has(w))add(w,shortFood.has(w)?1:2,'THUOCL',w);
 if(!/^[一-龥]{3,13}$/.test(w)||/硫|氯|磷|氢|酯|钠|酶|钾|氨|胺|肽|尿|苯|甲基|乙基|原料|色素|添加剂|香精|酸盐|葡萄糖|糖浆|糖精|维生素|素食主义|集团|公司|品牌|协会|大酒店|餐厅|食品厂|中国|之乡|自制|做法|制作|食谱|做菜|餐具|电饭|榨汁机|料理机|饼干模|蛋糕模|鱼缸|酒吧|饭店/.test(w))continue;
 let n=0;
 if(/(?:白酒|啤酒|黄酒|葡萄酒|香槟|鸡尾酒|伏特加|威士忌|白兰地|朗姆酒|果酒|米酒)$/.test(w))n=22;
 else if(/(?:食用油|花生油|菜籽油|橄榄油|豆油|香油|辣椒油|酱油|调味粉|香醋|陈醋|蚝油|沙拉酱|番茄酱|辣椒酱|豆瓣酱|花生酱|芝麻酱|果酱|豆豉|大米|面粉|淀粉|干酪|鲜奶|牛奶|奶粉|牛肉干|肉松|火腿肠|方便面|矿泉水|纯净水|苹果|葡萄|猕猴桃|哈密瓜|樱桃|柑橘|柚子|荔枝|芒果|草莓|核桃|瓜子|花生米|开心果|杏仁|枣干|葡萄干|巧克力|糖果|饼干|薯片)$/.test(w))n=2;
 else if(/(?:饭|粥|面|粉丝汤|河粉|米粉|米线|凉粉|酸辣粉|粉条|馄饨|饺子|水饺|蒸饺|煎饺|锅贴|烧卖|包子|汤包|馒头|饼|馍|汤|羹|煲|点心|糕|挞|布丁|蛋卷|甜品|酥|面包|汉堡|披萨|寿司|刺身|火锅|麻辣烫|烤肉|烤鱼|炸鸡|烧鸡|烤鸭|沙拉|冰淇淋|冰激凌|奶茶|咖啡|拿铁|奶昔|果汁|冰沙|甜汤|甜酒酿|豆花|豆腐脑|汤圆|元宵|烧烤|串串|烧麦|肠粉|牛排|鸡排|猪排|春卷|卷饼|鸡翅|肉丝|肉片|肉丸|肉末|排骨|鸭掌|牛腩|猪蹄|虾仁|鱼片|鱼头|豆腐|茄子|鸡丁)$/.test(w)||
 /(?:红烧|清蒸|糖醋|凉拌|香煎|油焖|爆炒|水煮|干烧|小炒|香辣|鱼香|铁板|宫保|葱爆|酱爆|干煸|葱油|椒盐|粉蒸|油炸|蒜蓉|麻婆|回锅|干锅|拔丝|白灼|炖|炒|焖|煸|砂锅|油淋).*(?:鸡|猪|肉|鸭|鱼|羊|牛|豆|菜|笋|瓜|虾|蟹|肠|肝|菇|椒|萝卜|藕|蛋|排|肚|丝|丁|蛙|鲍|蹄|粉|片|翅|骨|贝|鱿|茄|白菜)/.test(w))n=1;
 if(/抗衰老|减肥|美容养颜|特效|治疗|壮阳|补肾|丰胸|祛病|降压|排毒/.test(w))continue;
 if(/^(冷冻|速冻|生鲜)|^(方豆腐|板豆腐|冻豆腐|牛肉片|羊肉片|猪肉片|生鱼片)$/.test(w))n=2;
 if(n)add(w,n,'THUOCL',w);
}
for(const {name} of meds){
 if(/^[一-龥]{4,22}(?:片|胶囊|颗粒|混悬剂|滴眼液|喷雾剂|口服液|乳膏|软膏|滴剂|凝胶|溶液|贴剂|糖浆|散|丸)$/.test(name))add(name,16,'medicine',name);
}
// Local everyday aliases for services and colloquial names absent from product taxonomies.
const everyday={
 1:'炒饭 蛋炒饭 炒面 炒粉 肉夹馍 肠粉 煎饼果子 小笼包 馄饨 水饺 凉皮 关东煮 麻辣香锅 沙拉 轻食 盒饭 盒马外卖 盒饭钱 炸酱面 炸鸡排 寿司 烤肉 烤鱼 炸串 烤冷面 酸辣粉 煲仔饭 冒菜 麻辣拌 麦当当 麦咖啡 库迪 茶百道 古茗 沪上阿姨 茶颜悦色 柠檬茶 杨枝甘露 冰美式 可乐 爆米花 一点点奶茶 食堂饭卡消费',
 2:'纯净水 桶装水 瓶装水 苏打水 鲜奶 牛肉干 水果店 米面粮油 菜钱 买水果 调料 酱醋 植物油 豆腐干 猪里脊 排骨 鸡腿肉 羊肉片 西兰花 胡萝卜 娃娃菜 油麦菜 小白菜 青菜 黄瓜 白糖 挂面 速冻水饺 车厘子 奇异果 蓝莓 猕猴桃 橙汁 酸牛奶',
 3:'打了辆车 打了个车 打的士 叫车 出租车费 快车 专车 地铁票 公交费 坐车 拼车 搭车 公交刷卡 公交卡乘车 通勤费 过桥费 高速通行费 高速过路费 ETC扣费 路桥费 停车场费 临停费 充电站 电动车充电 油费 汽油费 加满油 加柴油 骑行费 共享电动车 哈啰单车 美团单车 青桔单车 船票 客运票 汽车票 动车票 补票费 行李托运 机建费 燃油附加费 驾考费 学车费 机场大巴 网约车费',
 4:'租房费 房屋租金 合租费 水电费 电费充值 水电燃气费 物业费 燃气费 暖气 水暖费 供热费 开锁费 换锁费 家政服务 阿姨保洁 维修水管 修水管 通下水道 下水道疏通 除甲醛 家电清洗 钟点工 搬家费',
 5:'洗衣凝珠 垃圾袋 纸抽 厨房纸 卫生纸 卫生棉 护垫 毛巾架 洗手皂 外卖餐具 牙线棒 拖鞋清洗 衣物干洗 洗鞋费 裁纸刀 电池组 充电电池',
 6:'卫衣 风衣 夹克 羽绒马甲 皮带 短袖 长袖 衬衣 休闲裤 半身裙 运动裤 板鞋 跑鞋 靴子 双肩包 斜挎包 钻戒 金镯子 金手镯 金项链 金戒指 银项链 耳钉 珠宝 手链 改裤脚',
 7:'防晒霜 染头发 烫头发 剪头 洗头 洗发护发 剃须刀 修眉 烫睫毛 做指甲 护手霜 润唇膏 精华液 粉底液 卸妆水 洗脸 护肤品',
 8:'教科书 参考书 试卷 讲义 复习资料 学习资料 培训班 网课 报名费 考试费 补考费 学分费 辅导费 考公 公考 英语课 论文查重 查重费 打印费 冲印资料 复印费 背单词 词典 练习册 学生证补办',
 9:'工牌 办公费 办公桌椅 办公用纸 打印纸 硒鼓 墨盒 招聘费 客户招待 会议费 展位费 投标费 差旅费 发票邮寄 设计费 文印费',
 10:'打印机 激光打印机 喷墨打印机 复印机 打印头 显示器支架 扩展坞 移动硬盘 内存条 电源适配器 快充头 充电头 充电插头 移动电源 耳麦 无线耳机 无线鼠标 网线 网卡 散热器 电脑主机 电脑维修 换屏幕 数码相机 机械键盘 智能手环 手机支架 手机钢化膜 苹果手机 小米手机 游戏手柄 电脑电源',
 11:'手机话费 手机充值 手机月租 充话费 套餐月租 宽带续费 网费充值 流量费 数据流量 流量充值 短信费 国际漫游 通讯费 服务器续费 主机托管 云主机 云服务费 云计算 云空间 云盘会员 百度网盘 阿里云 腾讯云 苹果云存储 AI订阅费 模型调用费 API费用 梯子订阅',
 12:'皮肤礼包 道具礼包 游戏道具 游戏月卡 游戏季票 游戏通行证 网游充值 游戏点卡 手游充值 游戏内购 氪了 首充 游戏加速器 电竞馆 网咖 游戏光盘 游戏卡带 王者点券 原石充值',
 13:'看展 影票 影城购票 看演出 演出门票 舞台剧 音乐节 音乐会门票 话剧票 相声 喜剧 脱口秀门票 漫展 漫画书 小说会员 视频会员 追剧 电影会员 腾讯视频 爱奇艺 优酷会员 哔哩哔哩大会员 网易云音乐 照片冲洗 洗照片 相片冲印 棋牌室 密室逃脱 游乐场',
 14:'健身月卡 健身年卡 游泳卡 私教课 场馆费 球馆费 打球 球场费 羽毛球馆 跑步机 跳绳 运动手套 搏击课 瑜伽课 舞蹈课 滑雪票 雪场门票 潜水课',
 15:'景点门票 景区票 旅游团费 旅行社 跟团游 景区摆渡车 缆车票 客栈 旅店 青年旅舍 住宿费 住店 房费 酒店房费 度假村 订房 酒店预订 签证费 护照费 导游费 纪念品 旅行险 行李寄存费',
 16:'看医生 医院挂号 诊疗费 门诊费 中药 西药 处方药 诊所 药房 买口罩 口腔科 牙医 洗牙 拔牙 补牙 牙套 配镜 验光 验血 抽血 化验费 核酸检测 超声检查 拍片费 康复治疗 医疗费 医药费 急诊 急救费',
 17:'宠物店 养猫 养狗 猫罐 狗罐头 猫条 猫爬架 宠物粮 猫零食 狗零食 兽医 宠物看病 遛狗费 猫咪洗澡 狗狗洗澡 猫砂盆',
 18:'朋友礼物 生日蛋糕礼物 礼品 请朋友吃饭 婚礼份子 结婚随礼 婚宴 伴娘服 情人节礼物 花束',
 19:'婴儿奶粉 配方奶粉 婴儿纸尿裤 拉拉裤 湿纸巾婴儿用 早教 早教课 托班 托管费 保育费 育儿嫂 保姆费 奶嘴 婴儿用品',
 20:'电视机 家用电器 电风扇 烤箱 电磁炉 电水壶 空气净化器 家电维修 修空调 空调安装 修冰箱 床头柜 办公椅 餐桌 鞋柜 床架 沙发套 抱枕',
 21:'维修车辆 修车费 汽车美容 汽车维修费 汽车零件 更换轮胎 换胎 换机油 车膜 汽车贴膜 洗车卡 精洗 车蜡 雨刮器 车辆年检 汽车年审 过户费 汽车保养费',
 22:'烟钱 烟草 香烟钱 中华烟 威士忌酒 扎啤 精酿啤酒 果酒 红葡萄酒 白葡萄酒 鸡尾酒',
 23:'寄快递 寄件费 顺丰快递 中通快递 圆通快递 京东物流 菜鸟裹裹 快递邮费 运费险 代取快递 物流费 退货运费 退货邮费 同城配送 同城跑腿 快递包装费 邮寄费 邮政包裹',
 24:'律师咨询 律师咨询费 代理律师 法律咨询 法律服务 公证费 公证处 诉讼费 证件工本费 身份证补办 补办身份证 居住证工本费 翻译费 审计费 中介费 评估费 鉴定费',
 25:'保费 保险缴费 寿险保费 商业保险 交强险 机动车保险 保险服务费 基金托管费 证券手续费 股票佣金 银行年费 转账手续费 提现手续费 还款手续费 信用卡利息 信用卡年费 借款手续费 贷款服务费',
 26:'买基金 基金定投 基金申购 申购基金 购买理财 买入股票 投资理财 股票买入 买入债券 购买国债 存定期 定期存款 买金条 购房款 购房首付 房屋首付款',
 27:'信用卡还钱 信用卡账单还款 偿还信用卡 还卡 还房贷 还车贷 房贷还款 车贷还款 贷款还款 还借款 还本金 还款本金 借给朋友 借给同事 借了钱 归还借款 转到银行卡 转到余额 银行转账 微信转账 支付宝转账 内部转账 账户划转 余额充值 充值校园卡 校园卡充值 交通卡充值 充值交通卡 公交充值 饭卡充钱 充饭卡 油卡充值 储值卡充值 购物卡充值 租房押金 退押金 退还押金',
 28:'个人所得税 缴纳个税 个人社保 缴社保 医保缴费 养老保险缴费 住房公积金 车辆购置税 车船税 印花税 增值税 违章罚款 交通罚款 违约金',
 29:'捐赠款 爱心捐款 慈善捐款 公益捐赠 公益捐款 无偿赠与 赡养费 给父母生活费 给爸妈生活费'
};
everyday[1]+=' 烤鸭 烧鹅 烤鸡 卤肉饭 烤鸡腿 手抓饼 煲仔菜 生煎 生煎包 小馄饨 鸡蛋饼 凉拌面';
// Do not import diseases, symptoms, research terms or wholesale drug inventories.
const care=new Set('眼药水 滴眼液 软膏 口服液 眼膏 药棉 医用酒精 消毒液 碘伏 纱布 绷带 棉签 创可贴 退热贴 冰袋 体温表 血压计 血糖仪 止咳糖浆 抗病毒口服液 维生素片 健胃消食片 复方甘草片 阿莫西林胶囊 板蓝根颗粒 维生素C片 蒙脱石散 红霉素软膏 叶酸片 阿司匹林肠溶片 复方丹参片 牛黄解毒片 速效救心丸 六味地黄丸 阿司匹林 阿莫西林 对乙酰氨基酚 葡萄糖注射液 连花清瘟胶囊 感冒清热颗粒 双黄连口服液 氯化钠注射液 口腔检查 洗牙 补牙 拔牙 雾化治疗 心电图 血常规 尿常规 血液检查 胃镜 肠镜 彩超 核磁共振 超声波检查 牙齿矫正 针灸治疗 麻醉费 护理费 输液费 手术费 诊察费 门诊费 检查费 住院费 治疗费 医疗保险费'.split(' '));
for(const line of medical.trim().split(/\r?\n/)){
 const w=line.split(/\s+/)[0];
 if(care.has(w)&&!words.has(w))add(w,w==='医疗保险费'?25:16,'THUOCL-medical',w);
}
const common={
 1:'吃饭 吃饭钱 饭钱 餐费 饭费 工作餐 快餐 餐馆 餐厅 便当 盖浇饭 套餐饭 鸡肉饭 米饭 西餐厅 汤面 面条 刀削面 拌面 肉包 菜包 煎蛋 鸡蛋灌饼 肯德基套餐 烤肠 面馆 牛杂 餐盒费 炸酱面 烤串 烤鸡 奶咖 茶饮 奶盖茶 酸奶碗 饮品店 奶茶店 果汁 橙汁饮料 冰棍 雪糕 甜点 甜甜圈 宵夜费 早餐店',
 2:'面包 吐司 馒头 黄油 糖果 巧克力 饼干 坚果 瓜子 红枣 蛋白棒 花生 苹果汁 果冻 蛋挞 即食麦片 燕麦片 糙米 玉米 大豆 红豆 黑豆 绿豆 牛排肉 羊肉 鸡肉 鸭肉 肉馅 肉丸 猪排骨 五花肉 肥牛 鸡翅根 鲫鱼 鲤鱼 三文鱼 鱼肉 虾仁 龙虾 螃蟹 海鲜 冻虾 肉松 芝士 鲜鸡蛋 奶酪 方便面 火腿肠 泡菜 橄榄油 酸奶 饮料整箱 茶叶 青椒 芹菜 小葱 大葱 洋葱 香菜 大蒜 胡椒 胡椒粉 辣椒 菠菜 茄子 红薯 生菜 油菜 白菜 豆腐 豆干 山药 番茄 南瓜 菜花 蘑菇 香菇 榴莲 桃子 梨子 菠萝 柠檬 柚子 葡萄 荔枝 芒果 橘子 橙子 柿子 火龙果 石榴 椰子 哈密瓜 柚子 橘子 橙汁 青提 提子',
 3:'公交票 车钱 打车费 骑车费 地铁费 地铁刷卡 坐公交 客车票 车站接送 机场快线 通行费 停车钱 停车缴费 月租停车费 充电桩服务费',
 5:'洗漱用品 纸杯 玻璃杯 保温杯 水杯 一次性筷子 碗筷 筷子 勺子 饭盒 餐具 汤锅 拖布 洗涤剂 洗衣皂 清洁剂 抹布 梳子 枕头 毛毯 被子 床单',
 6:'裤子 鞋子 鞋带 袜子 拖鞋 裙子 开衫 大衣 毛衣 马甲 棉服 短裤 羽绒背心 新衣 胸针 银饰 金饰 金耳环 珍珠项链',
 8:'书费 书店 课本 学杂费 教材费 课程费 培训费 试题 题库 笔芯 铅笔 圆珠笔 橡皮擦 作业本 课堂笔记本 笔记本子 书包 学生文具 资料费',
 9:'办公采购 办公耗材 纸张费 传真费 工牌补办 客户招待费',
 11:'会员费 网络会员 软件会员 软件授权 手机套餐 手机套餐费 通话费 宽带安装 网费续费 光纤费 流量加油包 云空间续费 服务器租金 邮箱会员',
 13:'电影院 影院 影票钱 舞台剧票 剧场 展览门票 博物馆门票 歌剧票 音乐节门票 演唱会票 话剧门票 乐园门票 游乐园门票 照相馆 写真照 休闲娱乐',
 16:'牙科治疗 手术费 门诊挂号 药钱 体检费 检验费 看医生 买眼药水 退烧药 消炎药 过敏药 止咳药 药膏 医用口罩 医用纱布 医疗器械',
 27:'还了信用卡 还了花呗 信用卡还了 信用卡还钱 学校饭卡充值 校园一卡通充值 充公交卡 还朋友钱 还借款 转存 转出余额 银行取款 取现金 取钱 存现金 存钱 存款转账'
};
for(const [n,list] of Object.entries(common))everyday[n]+=' '+list;
for(const [n,list] of Object.entries(everyday))for(const w of list.split(' ')){
 if(!words.has(w))add(w,+n,'Kane',w);
}
const out=Array.from({length:30},()=>[]),counts={},sources={};
for(const [w,{n,source,code}] of words){
 out[n-1].push(w);counts[source]=(counts[source]||0)+1;
 (sources[source]??=[]).push([w,code]);
}
out.forEach(g=>g.sort());
const eligible=new Set(seed.slice(0,29).flatMap(g=>g.slice(1)).map(normalize));
const stats={base:eligible.size,counts,distinct:eligible.size+words.size,ambiguousExcluded:clashes.size};
console.log(stats,out.map(r=>r.length));
assert.equal(out.flat().length,new Set(out.flat()).size);
fs.writeFileSync(path.join(root,'assets/expanded.js'),"'use strict';\n// Generated by tools/expand.cjs. See THIRD-PARTY.txt.\nconst KaneExpanded=[\n"+out.map(a=>JSON.stringify(a)).join(',\n')+"\n];\nif(typeof module!=='undefined')module.exports=KaneExpanded;\n");
fs.writeFileSync(path.join(root,'assets/THIRD-PARTY.txt'),notices.map(n=>n.join('\n')).join('\n\n'));
fs.writeFileSync(path.join(dir,'provenance.json'),JSON.stringify({stats,sources},null,1));
