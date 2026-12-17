'use strict';
const savingsLabels={
 custombank:'自定义银行|自訂銀行|Custom bank|Banco personalizado|بنك مخصص|Banque personnalisée|Другой банк|अन्य बैंक|Banco personalizado|銀行を追加|Eigene Bank',
 savings:'储蓄|儲蓄|Savings|Ahorros|المدخرات|Épargne|Сбережения|बचत|Poupança|貯蓄|Guthaben',
 goals:'目标|目標|Goals|Metas|الأهداف|Objectifs|Цели|लक्ष्य|Metas|目標|Ziele',
 total:'总资产|總資產|Total assets|Activos totales|إجمالي الأصول|Total des avoirs|Всего активов|कुल संपत्ति|Total de ativos|総資産|Gesamtvermögen',
 wallets:'支付平台|支付平台|Wallets|Billeteras|المحافظ|Portefeuilles|Кошельки|वॉलेट|Carteiras|ウォレット|Wallets',
 banks:'银行|銀行|Banks|Bancos|البنوك|Banques|Банки|बैंक|Bancos|銀行|Banken',
 other:'其他资产|其他資產|Other assets|Otros activos|أصول أخرى|Autres actifs|Другие активы|अन्य संपत्तियाँ|Outros ativos|その他の資産|Sonstiges',
 add:'添加资产|新增資產|Add asset|Añadir activo|إضافة أصل|Ajouter un actif|Добавить актив|संपत्ति जोड़ें|Adicionar ativo|資産を追加|Vermögen hinzufügen',
 edit:'更新资产|更新資產|Update asset|Actualizar activo|تحديث الأصل|Modifier un actif|Изменить актив|संपत्ति बदलें|Atualizar ativo|資産を更新|Vermögen ändern',
 search:'搜索平台、银行或资产|搜尋平台、銀行或資產|Search wallets, banks or assets|Buscar billeteras, bancos o activos|ابحث عن محافظ أو بنوك أو أصول|Rechercher un compte ou un actif|Поиск банка, кошелька или актива|वॉलेट, बैंक या संपत्ति खोजें|Buscar carteiras, bancos ou ativos|決済アプリ・銀行・資産を検索|Wallets, Banken oder Anlagen suchen',
 assets:'资产|資產|Assets|Activos|الأصول|Avoirs|Активы|संपत्ति|Ativos|資産|Vermögen',
 balance:'余额|餘額|Balance|Saldo|الرصيد|Solde|Баланс|शेष|Saldo|残高|Guthaben',
 change:'余额（零钱）|餘額（零錢）|Balance (Change)|Saldo (Change)|الرصيد (Change)|Solde (Change)|Баланс (Change)|शेष (Change)|Saldo (Change)|残高（小銭）|Guthaben (Change)',
 cardBalance:'银行卡余额|銀行卡餘額|Card balance|Saldo de tarjeta|رصيد البطاقة|Solde de la carte|Баланс карты|कार्ड शेष|Saldo do cartão|カード残高|Kartenguthaben',
 available:'可用余额|可用餘額|Available balance|Saldo disponible|الرصيد المتاح|Solde disponible|Доступно|उपलब्ध शेष|Saldo disponível|利用可能残高|Verfügbares Guthaben',
 main:'主账户|主帳戶|Main account|Cuenta principal|الحساب الرئيسي|Compte principal|Основной счёт|मुख्य खाता|Conta principal|メイン口座|Hauptkonto',
 market:'当前市值|目前市值|Current value|Valor actual|القيمة الحالية|Valeur actuelle|Текущая стоимость|वर्तमान मूल्य|Valor atual|現在の評価額|Aktueller Wert',
 cash:'现金|現金|Cash|Efectivo|نقد|Espèces|Наличные|नकद|Dinheiro|現金|Bargeld',
 gold:'黄金|黃金|Gold|Oro|ذهب|Or|Золото|सोना|Ouro|金|Gold',
 stocks:'股票|股票|Stocks|Acciones|أسهم|Actions|Акции|शेयर|Ações|株式|Aktien',
 funds:'基金|基金|Funds|Fondos|صناديق|Fonds|Фонды|फ़ंड|Fundos|投資信託|Fonds',
 bonds:'债券|債券|Bonds|Bonos|سندات|Obligations|Облигации|बॉन्ड|Títulos|債券|Anleihen',
 home:'房产|房產|Real estate|Inmuebles|عقارات|Immobilier|Недвижимость|अचल संपत्ति|Imóveis|不動産|Immobilien',
 show:'显示金额|顯示金額|Show amounts|Mostrar importes|إظهار المبالغ|Afficher les montants|Показать суммы|राशियाँ दिखाएँ|Mostrar valores|金額を表示|Beträge anzeigen',
 hide:'隐藏金额|隱藏金額|Hide amounts|Ocultar importes|إخفاء المبالغ|Masquer les montants|Скрыть суммы|राशियाँ छिपाएँ|Ocultar valores|金額を隠す|Beträge ausblenden',
 hint:'手动更新余额或市值。已在其他账户计入的金额无需再填。|手動更新餘額或市值。已在其他帳戶計入的金額無需再填。|Enter current balances or values. Count each asset only once.|Actualiza los saldos o valores sin contar el mismo activo dos veces.|حدّث الأرصدة أو القيم يدويًا. احسب كل أصل مرة واحدة.|Saisissez les soldes ou valeurs à jour sans compter un actif deux fois.|Обновляйте остатки и стоимость вручную. Не учитывайте активы дважды.|शेष या मूल्य स्वयं दर्ज करें। हर संपत्ति एक बार ही गिनें।|Atualize saldos ou valores manualmente. Conte cada ativo uma única vez.|残高や時価は手入力です。別の口座との重複にご注意ください。|Guthaben und Werte manuell eintragen. Jeden Betrag nur einmal zählen.',
 auto:'联网估值|連線估值|Online valuation|Valor en línea|تقييم عبر الإنترنت|Valorisation en ligne|Онлайн-оценка|ऑनलाइन मूल्य|Valor online|オンライン評価|Online-Bewertung',
 manual:'手动填写|手動輸入|Manual entry|Entrada manual|إدخال يدوي|Saisie manuelle|Вручную|मैन्युअल|Manual|手入力|Manuell',
 code:'代码|代碼|Symbol|Código|الرمز|Code|Код|कोड|Código|銘柄コード|Symbol',
 venue:'市场|市場|Market|Mercado|السوق|Marché|Рынок|बाज़ार|Mercado|市場|Markt',
 quantity:'持有数量|持有數量|Quantity|Cantidad|الكمية|Quantité|Количество|मात्रा|Quantidade|数量|Stückzahl',
 shares:'持有份额|持有份額|Units|Participaciones|الوحدات|Parts|Паи|इकाइयाँ|Cotas|保有口数|Anteile',
 grams:'克重（克）|重量（克）|Weight (g)|Peso (g)|الوزن (غ)|Poids (g)|Вес (г)|वज़न (ग्राम)|Peso (g)|重量（g）|Gewicht (g)',
 badCode:'请检查市场、代码和持有量（最多 6 位小数）。|請檢查市場、代碼和持有量（最多 6 位小數）。|Check market, symbol and quantity (up to 6 decimals).|Revisa mercado, código y cantidad (hasta 6 decimales).|تحقق من السوق والرمز والكمية (حتى 6 منازل عشرية).|Vérifiez le marché, le code et la quantité (6 décimales max.).|Проверьте рынок, код и количество (до 6 знаков).|बाज़ार, कोड और मात्रा जाँचें (6 दशमलव तक)।|Confira mercado, código e quantidade (até 6 casas decimais).|市場、コード、数量（小数6桁まで）を確認してください。|Markt, Symbol und Menge prüfen (max. 6 Nachkommastellen).',
 pricing:'按最近公布的行情或净值估算，报价可能延迟。仅发送品种代码，持有量保存在本机。|依最近行情或淨值估算，報價可能延遲。僅傳送代碼，持有量儲存在本機。|Prices or NAVs may be delayed. Only the symbol is sent. Quantities stay on this device.|Precios o valores liquidativos con posible retraso. Solo se envía el código. La cantidad queda en tu dispositivo.|قد تتأخر الأسعار أو قيم الوحدات. يُرسل الرمز فقط وتُحفظ الكمية محليًا.|Cours ou valeurs liquidatives parfois différés. Seul le code est transmis. Les quantités restent sur cet appareil.|Котировки и стоимость пая могут запаздывать. Передаётся только код, количество хранится на устройстве.|भाव या NAV देरी से मिल सकते हैं। केवल कोड भेजा जाता है। मात्रा डिवाइस पर रहती है।|Cotações e valores de cotas podem ter atraso. Só o código é enviado. A quantidade fica no aparelho.|価格・基準価額は遅れる場合があります。送信するのはコードのみで、保有量は端末内に保存します。|Kurse und Anteilwerte können verzögert sein. Nur das Symbol wird gesendet. Mengen bleiben auf dem Gerät.',
 unknown:'暂无报价，未计入总资产|暫無報價，未計入總資產|No quote yet. Excluded from total|Sin cotización. Fuera del total|لا يوجد سعر، لم يُحتسب ضمن الإجمالي|Sans cours, exclu du total|Нет котировки, не входит в итог|भाव उपलब्ध नहीं, कुल में शामिल नहीं|Sem cotação, fora do total|価格未取得のため合計対象外|Ohne Kurs, nicht eingerechnet',
 cached:'更新失败，沿用上次报价|更新失敗，沿用上次報價|Update failed. Using last quote|Sin actualizar. Se usa la última cotización|تعذر التحديث، استُخدم آخر سعر|Échec de mise à jour, dernier cours conservé|Обновить не удалось, сохранена прошлая цена|अपडेट नहीं हुआ। पिछला भाव लागू है|Falha ao atualizar. Última cotação mantida|更新できず、前回の価格を使用中|Aktualisierung fehlgeschlagen. Letzter Kurs gilt',
 quotes:'参考行情|參考行情|Market prices|Cotizaciones|الأسعار|Cotations|Котировки|बाज़ार भाव|Cotações|参考価格|Kurse',
 refresh:'刷新报价|重新整理報價|Refresh prices|Actualizar precios|تحديث الأسعار|Actualiser les cours|Обновить цены|भाव अपडेट करें|Atualizar preços|価格を更新|Kurse aktualisieren',
 local:'资产与目标进度、收支流水分开统计。|資產與目標進度、收支紀錄分開統計。|Assets, goals and ledger entries are separate.|Activos, metas y movimientos se registran por separado.|الأصول والأهداف والقيود منفصلة.|Avoirs, objectifs et opérations sont distincts.|Активы, цели и операции учитываются отдельно.|संपत्ति, लक्ष्य और लेनदेन अलग हैं।|Ativos, metas e lançamentos são separados.|資産、目標、収支は別々に集計します。|Vermögen, Ziele und Buchungen werden getrennt erfasst.',
 private:'账本和头像保存在本机。联网获取汇率和所选行情。卸载或换机前请导出备份。|帳本和頭像保存在本機。連線取得匯率及所選行情。移除前請先備份。|Records and photos stay on this device. Exchange rates and selected quotes use the network. Back up before uninstalling.|Datos y fotos locales. Internet para tipos de cambio y cotizaciones. Haz una copia antes de desinstalar.|السجلات والصور محلية. تُجلب أسعار الصرف والأسعار المختارة عبر الإنترنت. انسخ بياناتك قبل الحذف.|Données et photos locales. Taux et cours sélectionnés en ligne. Sauvegardez avant de désinstaller.|Данные и фото на устройстве. Курсы и котировки загружаются из сети. Перед удалением сделайте копию.|डेटा और फ़ोटो डिवाइस पर हैं। विनिमय दरें और भाव ऑनलाइन आते हैं। हटाने से पहले बैकअप लें।|Dados e fotos locais. Câmbio e cotações via internet. Faça backup antes de desinstalar.|記録と写真は端末に保存し、為替と選択した銘柄の価格はネットで取得します。削除前にバックアップしてください。|Daten und Fotos bleiben lokal. Wechselkurse und ausgewählte Kurse kommen aus dem Netz. Vor dem Löschen Daten sichern.',
 duplicate:'同名同币种的账户已存在，请修改名称或更新原账户。|同名同幣別的帳戶已存在，請修改名稱或更新原帳戶。|This account and currency already exist. Rename it or edit the existing account.|Esta cuenta ya existe en esa moneda. Cámbiale el nombre o edítala.|الحساب موجود بهذه العملة. غيّر الاسم أو عدّل الحساب الحالي.|Ce compte existe déjà dans cette devise. Renommez-le ou modifiez-le.|Такой счёт в этой валюте уже есть. Измените имя или обновите счёт.|इस मुद्रा में यह खाता पहले से है। नाम बदलें या खाता अपडेट करें।|A conta já existe nesta moeda. Renomeie ou edite a conta.|同じ名前と通貨の口座があります。名前を変えるか既存の口座を更新してください。|Konto mit dieser Währung vorhanden. Namen ändern oder Konto bearbeiten.',
 invalid:'请填写有效金额，最多两位小数，可填 0。|請填寫有效金額，最多兩位小數，可填 0。|Enter zero or a positive amount with up to two decimals.|Introduce cero o un importe positivo con hasta dos decimales.|أدخل صفرًا أو مبلغًا موجبًا بمنزلتين عشريتين كحد أقصى.|Saisissez zéro ou un montant positif avec deux décimales maximum.|Введите ноль или положительную сумму до двух знаков после запятой.|शून्य या दो दशमलव तक की धनात्मक राशि दर्ज करें।|Digite zero ou um valor positivo com até duas casas decimais.|0以上の金額を小数第2位まで入力してください。|Null oder positiven Betrag mit bis zu zwei Nachkommastellen eingeben.',
 backup:'备份也包含未加密的资产余额。|備份也包含未加密的資產餘額。|Asset balances are also included unencrypted.|Los saldos también se guardan sin cifrar.|تتضمن النسخة أرصدة الأصول دون تشفير.|Les soldes sont aussi inclus en clair.|Остатки также сохраняются без шифрования.|शेष भी बिना एन्क्रिप्शन के शामिल हैं।|Os saldos também são incluídos sem criptografia.|資産残高も暗号化されずに含まれます。|Auch die Guthaben sind unverschlüsselt enthalten.',
};
const st=k=>savingsLabels[k].split('|')[Object.keys(languageNames).indexOf(db.lang)];
const savingsBrand=(zh,tc,en)=>db.lang==='zh'?zh:db.lang==='zh-Hant'?tc:en;
function assetTitle(type){
 if(type==='custom')return t('自定义','Custom');
 const brand=Holdings.providers[type];
 if(!brand)return st(type);
 if(db.lang==='zh'&&type==='paypal')return 'PayPal';
 return savingsBrand(...brand);
}
function assetLabel(type,key){
 if(type==='wechat'&&key==='balance')return st('change');
 return ({lqt:savingsBrand('零钱通','零錢通','LingQianTong'),yeb:savingsBrand('余额宝','餘額寶',"Yu’e Bao"),
  vault:savingsBrand('小金库','小金庫','Jingdong Vault'),jars:'Jars',pots:'Pots'})[key]||st(key);
}

let savingsMode='balances',assetGroup='all';
const assetList=()=>db.holdings||[];
const assetIcon=k=>Holdings.special[k]?'<i class="holdingEmoji">'+Holdings.special[k]+'</i>':'<img class="brand" src="banks/'+k+'.jpg" alt="">';
const assetName=p=>p.name||(p.type==='gold'?st('gold'):p.quote?.title)||(p.key&&p.key!=='gold'?p.key.toUpperCase():assetTitle(p.type));
const assetGroups=['wallets','banks','other'];
const assetValue=(v,c)=>db.maskAssets?'••••••':fmt(v,c);
const eyeIcon=()=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.25"/>'+(db.maskAssets?'<path d="M3 3L21 21"/>':'')+'</svg>';
function savingsPage(){
 const selector='<div class="savingsSwitch">'+['balances','targets'].map((v,i)=>
  '<button data-a="savingsMode:'+v+'" aria-pressed="'+(savingsMode===v)+'">'+st(i?'goals':'savings')+'</button>').join('')+'</div>';
 return selector+(savingsMode==='targets'?goalPage():balancesPage());
}
function holdingRow(p){
 const fields=Holdings.fields(p.type),value=Holdings.total(p),foreign=p.unit!==account();
 const details=fields.map((k,i)=>'<span>'+assetLabel(p.type,k)+' <bdi>'+assetValue(p.amounts[i],p.unit)+'</bdi></span>').join('');
 const line=p.key?marketLine(p):fields.length>1?details:assetLabel(p.type,fields[0])+(foreign&&!db.maskAssets?' · ≈ '+money(F.convert(value,p.unit,account(),quotes)):'');
 return btn('assetEdit:'+p.id,assetIcon(p.type)+'<div class="grow"><div class="holdingHeadline"><b>'+esc(assetName(p))+'</b><strong><bdi>'+(missingPrice(p)?'—':assetValue(value,p.unit))+'</bdi></strong></div>'+
 '<small class="holdingDetails'+(p.key?' investment':'')+'">'+line+'</small></div>'+arrow(),'row holdingRow');
}
function balancesPage(){
 const items=assetList(),summary=Holdings.summary(items,account(),quotes);
 const priced=g=>items.some(p=>Holdings.group(p.type)===g&&!missingPrice(p));
 const market=items.some(p=>p.key),pending=items.filter(missingPrice).length;
 const foreign=market||items.some(p=>p.unit!==account());
 const groups=assetGroups.filter(g=>items.some(p=>Holdings.group(p.type)===g));
 const showShares=summary?.amount>0&&!db.maskAssets;
 const bar=showShares?'<div class="assetBar">'+groups.map(g=>'<i class="'+g+'" style="width:'+100*summary.sums[g]/summary.amount+'%"></i>').join('')+'</div>':'';
 const legend=groups.map(g=>'<span><i class="'+g+'"></i>'+st(g)+(showShares&&priced(g)?' '+pct(summary.sums[g],summary.amount):'')+'</span>').join('');
 const heading='<section class="card assetHero">'+engraving+'<div class="line"><span>'+st('total')+' · '+account()+'</span>'+
 btn('maskAssets',eyeIcon(),'round',st(db.maskAssets?'show':'hide'))+'</div><strong id="assetTotal">'+
 (items.length&&pending===items.length?'—':summary?(foreign&&!db.maskAssets?'≈ ':'')+assetValue(summary.amount,account()):'—')+'</strong>'+bar+
 (groups.length?'<div class="assetLegend">'+legend+'</div>':'')+(pending?'<div class="assetNotice">'+pending+' · '+st('unknown')+'</div>':'')+'</section>';
 const add=btn('assetNew',icon('add',19)+st('add'),'primary');
 const list=groups.map(g=>'<div class="line assetHeading"><h2>'+st(g)+'</h2><bdi>'+(summary&&priced(g)?assetValue(summary.sums[g],account()):'—')+'</bdi></div>'+
 '<section class="card holdings">'+items.filter(p=>Holdings.group(p.type)===g).map(holdingRow).join('')+'</section>').join('');
 const empty='<section class="card box planEmpty"><div class="logoStack">'+['wechat','alipay','boc','hsbc'].map(assetIcon).join('')+'</div><h2>'+st('wallets')+' · '+st('banks')+' · '+st('other')+'</h2><p>'+st('hint')+'</p></section>';
 const prices=market?'<div class="marketLine"><small>'+st('quotes')+' · '+[items.some(p=>p.key==='gold')?'SGE':'',items.some(p=>p.key&&p.key!=='gold')?'Tencent':''].filter(Boolean).join(' / ')+'</small>'+btn('refreshMarket',icon('sync',16)+(inFlight.size?t('更新中…','Updating…'):st('refresh')),'link green')+'</div>':'';
 return heading+add+prices+(list||empty)+'<div class="assetFoot">'+(items.some(p=>p.unit!==account())?fxInfo():'')+'<small>'+st('local')+'</small></div>';
}
function assetPicker(){
 assetGroup='all';
 modal(st('add'),'<div class="field">'+icon('search',19)+'<input id="assetQuery" type="search" maxlength="50" placeholder="'+st('search')+'"></div>'+
 '<div class="chips">'+['all',...assetGroups].map(k=>btn('assetGroup:'+k,k==='all'?t('全部','All'):st(k),k==='all'?'selected':'')).join('')+'</div>'+
 '<div id="assetLibrary"></div><div id="assetCustom"></div>');
 filterAssets();
}
function filterAssets(){
 const query=$('#assetQuery').value.normalize('NFKC').toLowerCase().trim();
 const custom=assetGroup==='banks'?'custombank':'custom';
 $('#assetCustom').innerHTML=btn('assetPick:'+custom,icon('add',18)+assetTitle(custom),'link green');
 const visible=Holdings.types.filter(k=>k!=='custombank'&&k!=='custom'&&(assetGroup==='all'||assetGroup===Holdings.group(k)));
 const rows=visible.map(k=>{
   const labels=Holdings.fields(k).map(field=>assetLabel(k,field)).join(' · ');
   const alias=Holdings.providers[k]||[];
   const keys=[assetTitle(k),k,labels,...alias].join(' ').replaceAll('_',' ').toLowerCase();
   if(!query.split(/\s+/).every(part=>keys.includes(part)))return '';
   const caption=labels+(alias[3]&&alias[3]!=='-'?' · '+alias[3]:'');
   return btn('assetPick:'+k,assetIcon(k)+'<div class="grow"><b>'+assetTitle(k)+'</b><small>'+caption+'</small></div>'+arrow(),'row');
 }).join('');
 $('#assetLibrary').innerHTML=rows||'<div class="empty">'+t('没有匹配的记录','No matches')+'</div>';
 $('#assetLibrary').scrollTop=0;
}
function assetForm(type,p){
 const unit=p?.unit||Holdings.providers[type]?.[3];
 const name=p?.name??(['custom','custombank'].includes(type)?$('#assetQuery')?.value.trim()||'':'');
 const units=Object.fromEntries(F.codes.map(c=>[c,c+' · '+unitName(c)]));
 const fields=Holdings.fields(type).map((key,i)=>promptField(assetLabel(type,key),
   textBox('assetAmount'+i,p?p.amounts[i]/100:'','0.00'))).join('');
 modal(p?st('edit'):st('add'),'<div class="line assetIdentity">'+assetIcon(type)+'<b class="grow">'+assetTitle(type)+'</b>'+
 (p?'<small>'+displayDate(p.date)+'</small>':'')+'</div>'+
 promptField(t('名称','Name'),textBox('assetName',name,assetTitle(type)))+
 (marketTypes.includes(type)?marketFields(type,p):'')+'<div id="manualAssets">'+promptField(t('币种','Currency'),'<select id="assetUnit">'+pickOptions(units,unit&&unit!=='-'?unit:account())+'</select>')+
 '<div class="assetInputs">'+fields+'</div><p>'+st('hint')+'</p></div><div id="error" class="red" role="alert"></div>'+
 btn('assetSave:'+(p?.id||type),t('保存','Save'),'primary')+
 (p?btn('assetDrop:'+p.id,t('删除','Delete'),'danger'):''));
 pricingModeChanged();
}
function saveHolding(v){
 const prev=getPlan('holdings',v),type=prev?.type||v;
 const name=$('#assetName').value.trim(),unit=$('#assetUnit').value;
 let item={type,id:prev?.id||newId('holdings'),name,unit,date:day()};
 if($('#pricingMode')?.value==='auto'){
   item=readInstrument(item,prev);
   if(!item)return toast(st('badCode'));
 }else{
   const inputs=Array.from(dlg.querySelectorAll('#manualAssets .assetInputs input'));
   const values=inputs.map(i=>normalizeDigits(i.value.trim()));
   item.amounts=values.map(s=>s?Holdings.cents(s):0);
   if(!values.some(Boolean)||item.amounts.includes(null)){
     inputs[Math.max(0,item.amounts.indexOf(null))].focus();
     return toast(st('invalid'));
   }
 }
 const same=p=>p.id!==item.id&&p.type===type&&p.unit===item.unit&&p.key===item.key&&
   (p.name.toLowerCase()===name.toLowerCase()||assetName(p).toLowerCase()===assetName(item).toLowerCase());
 if(assetList().some(same)){$('#assetName').focus();return toast(st('duplicate'))}
 const items=prev?assetList().map(p=>p.id===prev.id?item:p):[...assetList(),item];
 if(!Holdings.summary(items,account(),quotes))return toast(st('invalid'));
 if(saveData({...db,holdings:items})){dlg.close();render(false);if(item.key)refreshMarket(item.key)}
}
function savingsAction(a,v){
 switch(a){
 case 'savingsMode':savingsMode=v;render(false);break;
 case 'maskAssets':if(saveData({...db,maskAssets:!db.maskAssets}))render(false);break;
 case 'refreshMarket':refreshMarket();refreshQuotes(true);break;
 case 'assetNew':assetPicker();break;
 case 'assetGroup':
   assetGroup=v;
   dlg.querySelectorAll('.chips button').forEach(b=>b.classList.toggle('selected',b.dataset.a===a+':'+v));
   filterAssets();break;
 case 'assetPick':assetForm(v);break;
 case 'assetEdit':{const p=getPlan('holdings',v);assetForm(p.type,p);break}
 case 'assetSave':saveHolding(v);break;
 case 'assetDrop':{
   const item=getPlan('holdings',v);
   modal(t('确认删除？','Delete this item?'),'<p>'+esc(assetName(item))+' · '+assetValue(Holdings.total(item),item.unit)+'</p>'+
    btn('assetRemove:'+v,t('确认','Confirm'),'primary remove')+btn('assetEdit:'+v,t('返回','Back'),'danger muted'));
   break;
 }
 case 'assetRemove':
   if(saveData({...db,holdings:assetList().filter(p=>p.id!==+v)})){dlg.close();render(false)}
   break;
 default:return false;
 }
 return true;
}
document.addEventListener('input',e=>{if(e.target.id==='assetQuery')filterAssets()});


// Price history is local to the holding. A missing price is never saved as a quote.
const marketTypes=['gold','stocks','funds'];
const inFlight=new Set(),failedPrices=new Set();
const missingPrice=p=>p.key&&!p.quote;
function marketLine(p){
 const status=inFlight.has(p.key)?t('更新中…','Updating…'):failedPrices.has(p.key)&&p.quote?st('cached'):'';
 const price=p.quote?'<bdi>'+(db.maskAssets?'••••':esc(p.quantity)+(p.type==='gold'?' g':'')+' × '+esc(p.quote.price)+' '+p.unit)+'</bdi>':'';
 const detail=p.quote?price+'<span>'+esc(p.quote.time)+'</span>':st('unknown');
 return '<bdi>'+esc(p.key==='gold'?'Au99.99':p.key.toUpperCase())+'</bdi> · '+detail+(status?'<span class="warn">'+status+'</span>':'');
}
function marketFields(type,p){
 const gold=type==='gold',fund=type==='funds',mode=p&&!p.key?'manual':'auto';
 const exchanges=han()?{sh:'上海',sz:'深圳',bj:'北京',hk:'香港',us:savingsBrand('美国','美國','US')}:{sh:'Shanghai',sz:'Shenzhen',bj:'Beijing',hk:'Hong Kong',us:'US'};
 const options=fund?{jj:savingsBrand('场外基金','場外基金','NAV')+' · CNY',...exchanges}:exchanges;
 const exchange=p?.key?.slice(0,2)||(fund?'jj':'sh');
 return promptField(st('market'),'<select id="pricingMode">'+pickOptions({auto:st('auto'),manual:st('manual')},mode)+'</select>')+
  '<div id="marketInputs" '+(mode==='manual'?'hidden':'')+'>'+
  (gold?'<p>Au99.99 · CNY/g</p>':'<div class="assetInputs">'+promptField(st('venue'),'<select id="venue">'+pickOptions(options,exchange)+'</select>')+
  promptField(st('code'),textBox('symbol',p?.key?.slice(2)||''))+'</div>')+
  promptField(st(gold?'grams':fund?'shares':'quantity'),'<input id="quantity" inputmode="decimal" maxlength="18" value="'+esc(p?.quantity||'')+'" placeholder="0.000000">')+
  '<p>'+st('pricing')+'</p></div>';
}
function pricingModeChanged(){
 if(!$('#pricingMode'))return;
 const manual=$('#pricingMode').value==='manual';
 $('#manualAssets').hidden=!manual;
 $('#marketInputs').hidden=manual;
 const el=$('#symbol');
 if(el){
   const v=$('#venue').value;
   el.placeholder={jj:'000001',sh:'600000',sz:'000001',bj:'920001',hk:'00700',us:'AAPL'}[v];
   el.inputMode=v==='us'?'text':'numeric';
 }
}
document.addEventListener('change',e=>{
 if(['pricingMode','venue'].includes(e.target.id))pricingModeChanged();
});
function readInstrument(item,prev){
 const prefix=$('#venue')?.value;
 let code=normalizeDigits($('#symbol')?.value.trim()||'').toUpperCase();
 if(prefix==='hk'&&/^\d{1,4}$/.test(code))code=code.padStart(5,'0');
 const key=item.type==='gold'?'gold':prefix+code;
 const raw=$('#quantity').value.trim().normalize('NFKC').replace(/٫/g,'.');
 // Do not misread a fractional quantity such as 1,125 or 1.125 as 1125.
 const quantity=normalizeDigits(raw.replace(/[.,]/g,'#')).replace('#','.');
 if(!Holdings.validKey(item.type,key)||!Holdings.decimal(quantity))return null;
 const old=prev?.key===key?prev.quote:assetList().find(p=>p.key===key&&p.quote)?.quote;
 const result={...item,key,quantity,unit:Holdings.unitFor(key),amounts:[0]};
 if(!old)return result;
 const priced=Holdings.repriced(result,old);
 return priced.quote?priced:null;
}
function renderMarket(){
 if(tab==='ledger'&&ledgerMode==='goals'&&savingsMode==='balances')render(false);
}
function refreshMarket(only){
 if(!loaded||!native?.fetchMarket)return;
 const keys=[...new Set(assetList().map(p=>p.key).filter(k=>k&&(!only||k===only)))];
 for(const key of keys){
   if(inFlight.has(key))continue;
   inFlight.add(key);failedPrices.delete(key);
   try{native.fetchMarket(key)}catch(e){inFlight.delete(key);failedPrices.add(key)}
 }
 if(keys.length)renderMarket();
}
function receiveMarket(key,body){
 if(!inFlight.delete(key))return;
 try{
   const quote=Holdings.parseQuote(key,body);
   let changed=false;
   const holdings=assetList().map(p=>{
     if(p.key!==key)return p;
     const updated=Holdings.repriced(p,quote);
     if(updated===p)throw Error('older or invalid quote');
     if(!p.quote||p.quote.time!==quote.time||p.quote.price!==quote.price)changed=true;
     return updated;
   });
   if(changed&&!saveData({...db,holdings}))throw Error('save');
   failedPrices.delete(key);
 }catch(e){failedPrices.add(key)}
 renderMarket();
}
window.addEventListener('online',()=>{if(!document.hidden)refreshMarket()});
