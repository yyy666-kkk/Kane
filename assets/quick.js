'use strict';
const SL=SmartLedger;
const rulesOf=()=>db.smartRules||[], separate=()=>db.separate||[];
const smartRead=s=>SL.parse(normalizeDigits(s).replace(/歐元/g,'欧元').replace(/日圓/g,'日元').replace(/人民幣/g,'人民币'),{unit:account(),quotes,rules:rulesOf(),adapt:localizeEntry});
let pendingSmart,lastSmart;
function smartLabel(r){
 const group=SL.title(+r.group),sub=r.detail?.split('/').at(-1);
 if(SL.special.includes(r.k))return group||r.k;
 return (han()&&group?group+(sub&&sub!==group?'/'+sub:''):name(r.k))+(r.custom?' · '+r.custom:'');
}
function smartSummary(r){
 return SL.special.includes(r.k)?r.date+' '+r.note+' '+fmt(r.origin.amount,r.origin.unit):summary(r);
}
function smartPreview(){
 const s=$('#words').value,result=smartRead(s);
 const partial=(result.candidates||[]).map(r=>smartLabel(r)+' '+fmt(r.origin.amount,r.origin.unit)).join(' / ');
 $('#preview').textContent=!s.trim()?'':result.error?[t(result.error,'Check date, amount and currency'),partial].filter(Boolean).join(' · '):
 (result.review?t('待确认 · ','Review · '):'')+result.rows.map(r=>smartSummary(r)+' · '+smartLabel(r)).join(' / ');
}
function smartPicker(r,i,learn){
 const options=keys.concat(SL.mapping.slice(0,29).map((_,j)=>String(j+1)));
 return '<label class="row">'+esc(r.raw||r.key)+'<select id="smartPick'+i+'">'+options.map(v=>
 '<option value="'+v+'" '+(String(+r.group||r.k)===v?'selected':'')+'>'+esc(+v?SL.title(+v):name(v))+'</option>').join('')+
 '</select></label><input class="field" maxlength="30" id="custom'+i+'" placeholder="'+t('自定义标签（可选）','Custom label')+'" value="'+esc(r.custom||'')+'">'+
 (learn&&r.matchKey&&!r.explicit?'<label class="row"><input type="checkbox" id="learn'+i+'">'+t('记住相同描述','Remember this description')+'</label>':'');
}
function picked(i,key){
 const v=$('#smartPick'+i).value,group=+v||0,k=group?SL.mapping[group-1]:v;
 return {key,k,group,label:SL.title(group),custom:$('#custom'+i).value.trim()};
}
function changeClass(r,rule){
 const {group,k,custom}=rule;
 return {...r,k,custom,group:group?pad(group):'',detail:rule.label||'',confidence:1,kind:SL.special.includes(k)?k:isIn(k)?k==='refund'?'refund':'income':'expense'};
}
function submitSmart(){
 const input=$('#words').value.trim();
 if(!input)return;
 const result=smartRead(input);
 if(result.error){toast(t(result.error,'Check transaction details'));return}
 const {rows}=result;
 if(lastSmart?.input===input&&Date.now()-lastSmart.time<3000){toast(t('刚刚已保存','Already saved'));return}
 pendingSmart={rows,input};
 if(result.review){
  modal(t('核对后保存','Review entries'),rows.map((r,i)=>'<p>'+esc(smartSummary(r))+'</p>'+smartPicker(r,i,true)).join('')+btn('smartSave',t('确认保存','Confirm'),'primary'));
 }else saveSmart(false);
}
function saveSmart(review){
 if(!pendingSmart)return;
 const {input,rows}=pendingSmart;
 let rules=rulesOf(),next=db.rows.slice(),extra=separate().slice();
 let id=[...next,...extra].reduce((a,r)=>Math.max(a,r.id+1),Date.now());
 const added=rows.map((r,i)=>{
  if(review){
   const rule=picked(i,r.matchKey);
   if($('#learn'+i)?.checked)rules=rules.filter(x=>x.key!==rule.key).concat(rule);
   if(rule.group!==+r.group||(!rule.group&&rule.k!==r.k))r=changeClass(r,rule);
   else r.custom=rule.custom;
   r.confirmed=true;
  }
  const item={...r,id:id++};
  (SL.special.includes(item.k)?extra:next).push(item);
  return item;
 });
 const first=added.find(r=>!SL.special.includes(r.k));
 const data={...db,rows:next,separate:extra,smartRules:rules};
 const target=(first||added[0]).date.slice(0,7);
 commit(data,target,t('已记 · ','Saved · ')+(added.length===1?smartSummary(added[0]):added.length+t(' 笔',' entries')),first);
 if(db!==data)return;
 lastSmart={input,time:Date.now(),added};pendingSmart=null;
 if(!first){quickDraft='';render()}
}
function smartManage(){
 const extras=separate().filter(r=>r.date.startsWith(m));
 const sums=new Map();
 for(const r of extras){
  const key=smartLabel(r)+' · '+r.origin.unit;
  sums.set(key,(sums.get(key)||0)+r.origin.amount);
 }
 modal(t('记账规则与独立流水','Rules and separate entries'),
 (lastSmart?btn('smartUndo',t('撤销上次记账','Undo last batch'),'link'):'')+
 '<h2>'+t('个人规则','Personal rules')+'</h2>'+
 rulesOf().map((r,i)=>smartPicker(r,i,false)+btn('ruleUpdate:'+i,t('保存','Save'),'link')+btn('ruleRemove:'+i,t('移除','Remove'),'danger')).join('')+
 '<p>'+t('编辑账单时可勾选记住分类。以下流水不计入消费或收入，也不改变持仓。','Remember categories when editing. These entries do not affect spending, income or holdings.')+'</p><h2>'+esc(m)+'</h2>'+
 [...sums].map(([k,v])=>'<p>'+esc(k)+' '+(v/100).toFixed(2)+'</p>').join('')+
 extras.map(r=>'<div class="row">'+esc(smartSummary(r))+' '+btn('removeSeparate:'+r.id,t('删除','Delete'),'danger')+'</div>').join(''));
}
function smartAction(a,v){
 switch(a){
 case 'smartManage':smartManage();break;
 case 'smartSave':saveSmart(true);break;
 case 'ruleRemove':case 'ruleUpdate':{
  const smartRules=rulesOf().slice();
  if(a==='ruleRemove')smartRules.splice(+v,1);
  else smartRules[v]=picked(v,smartRules[v].key);
  if(saveData({...db,smartRules})){smartManage();if($('#words'))smartPreview()}
  break;
 }
 case 'removeSeparate':
  modal(t('删除该笔流水？','Delete entry?'),btn('confirmSeparate:'+v,t('确认删除','Delete'),'danger'));break;
 case 'confirmSeparate':
  if(saveData({...db,separate:separate().filter(r=>r.id!==+v)}))smartManage();
  break;
 case 'smartUndo':{
  if(!lastSmart)break;
  const all=new Set([...db.rows,...separate()]);
  if(!lastSmart.added.every(r=>all.has(r))){toast(t('记录已变更，请逐笔处理','Entries changed'));break}
  const keep=r=>!lastSmart.added.includes(r);
  const data={...db,rows:db.rows.filter(keep),separate:separate().filter(keep)};
  commit(data,m,t('已撤销','Undone'));
  if(db===data)lastSmart=null;
  break;
 }
 default:return false;
 }
 return true;
}
