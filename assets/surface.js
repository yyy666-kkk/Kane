'use strict';
// Order matches the languages in the existing locale picker.
const surfaces={
 title:['材质选择','材質選擇','Material','Material','الخامة','Matériau','Материал','सतह','Material','マテリアル','Material'],
 flat:['默认','預設','Default','Predeterminado','افتراضي','Par défaut','По умолчанию','डिफ़ॉल्ट','Padrão','デフォルト','Standard'],
 glass:['液态玻璃','液態玻璃','Liquid Glass','Cristal líquido','زجاج سائل','Verre liquide','Жидкое стекло','लिक्विड ग्लास','Vidro líquido','リキッドガラス','Flüssigglas'],
 frost:['半透明材质','半透明材質','Translucent','Traslúcido','شبه شفاف','Translucide','Полупрозрачный','पारभासी','Translúcido','半透明','Halbtransparent'],
 flatHint:['纯色表面，清晰利落','純色表面，清晰俐落','Solid surfaces and crisp edges','Superficies sólidas y nítidas','أسطح صلبة واضحة','Surfaces unies et nettes','Чёткие непрозрачные поверхности','साफ़ ठोस रंग','Superfícies sólidas e nítidas','すっきりとした単色の面','Klare, deckende Flächen'],
 glassHint:['通透的浮层与高光边缘','通透的浮層與高光邊緣','Clear layers with luminous edges','Capas claras y bordes luminosos','طبقات شفافة بحواف لامعة','Couches claires et bords lumineux','Прозрачные слои с бликами','चमकते किनारे और पारदर्शी परतें','Camadas claras e bordas luminosas','透明なレイヤーと光る縁','Klare Ebenen mit Lichtkanten'],
 frostHint:['柔和的雾面与背景虚化','柔和的霧面與背景模糊','Soft, blurred backgrounds','Fondo difuminado y suave','خلفية ضبابية ناعمة','Arrière-plan doux et flouté','Мягкое размытие фона','मुलायम धुँधली पृष्ठभूमि','Fundo suave e desfocado','柔らかな背景ぼかし','Sanft verschwommener Hintergrund']
};
const surfaceLabel=k=>surfaces[k][Object.keys(languageNames).indexOf(db.lang)];
const motionOff=matchMedia('(prefers-reduced-motion: reduce)');
let parentY=0,quickDraft='',shownPage='';
function surfaceAction(a,v){
 if(a==='material'){
   modal(surfaceLabel('title'),`<div class="surfacePreview" aria-hidden="true">${engraving}
   <div class="previewDock">${tabs().map(([key,i])=>'<span class="mini-'+key+'">'+icon(i,23)+'</span>').join('')}</div></div>
   <div id="materials">${['flat','glass','frost'].map(k=>btn('surface:'+k,
    '<span class="grow"><b>'+surfaceLabel(k)+'</b><small>'+surfaceLabel(k+'Hint')+'</small></span>'+icon('check',21),'row')).join('')}</div>`);
   markSurface();return true;
 }
 if(a!=='surface')return false;
 if(['flat','glass','frost'].includes(v)&&v!==(db.material||'flat')&&saveData({...db,material:v})){
   render(false);markSurface();
   if(!motionOff.matches)$('#materials button[aria-pressed=true] svg')?.animate([{transform:'scale(.55)'},{transform:'scale(1)'}],{duration:180,easing:'ease-out'});
 }
 return true;
}
function markSurface(){
 for(const button of dlg.querySelectorAll('#materials button'))
   button.setAttribute('aria-pressed',String(button.dataset.a==='surface:'+(db.material||'flat')));
}
function readScreen(){
 const plate=new Map();
 for(const el of main.querySelectorAll('.segPlate')){
   const box=el.getBoundingClientRect();
   plate.set(el.parentElement.dataset.group,{x:box.x,w:box.width});
 }
 return {page:shownPage,plate};
}
function alignSegments(prior){
 for(const group of main.querySelectorAll('.seg')){
   const selected=group.querySelector('button.selected,button[aria-pressed=true]');
   if(!selected)continue;
   const key=selected.dataset.a.split(':')[0];
   group.dataset.group=key;
   for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===selected));
   let plate=group.querySelector('.segPlate');
   if(!plate){plate=document.createElement('span');plate.className='segPlate';group.prepend(plate)}
   Object.assign(plate.style,{left:selected.offsetLeft+'px',top:selected.offsetTop+'px',width:selected.offsetWidth+'px',height:selected.offsetHeight+'px'});
   const from=prior?.plate.get(key), to=plate.getBoundingClientRect();
   if(from&&to.width&&!motionOff.matches&&Math.abs(from.x-to.x)>.5)
     plate.animate([{transform:'translateX('+(from.x-to.x)+'px) scaleX('+from.w/to.width+')'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.22,.8,.22,1)'});
 }
}
function finishScreen(prior){
 shownPage=tab;
 const active=nav.querySelector('.active');
 if(tab==='theme'&&prior.page==='theme'&&!motionOff.matches){
   $('.paintDot span')?.animate([{transform:'scale(.65)'},{transform:'scale(1)'}],{duration:180,easing:'ease-out'});
 }
 if(active){
   active.setAttribute('aria-current','page');
   const items=[...nav.querySelectorAll('button')];
   const index=items.indexOf(active);
   nav.style.setProperty('--place',document.dir==='rtl'?4-index:index);
 }
 if(tab==='home'){
   $('#words').setAttribute('aria-label',$('#quick h2').textContent);
   if(quickDraft){$('#words').value=quickDraft;preview()}
 }
 if(tab==='ledger'&&$('#search'))$('#search').setAttribute('aria-label',$('#search').placeholder);
 const title=$('#headline')||$('.settingsTitle h1');
 const compact=$('#compactTitle');
 compact.textContent=title?.textContent||'';
 syncTitle();
 alignSegments(prior);
 if(prior.page&&prior.page!==tab&&!motionOff.matches){
   const detail=['theme','edit','fx'],push=detail.includes(tab),pop=detail.includes(prior.page);
   main.animate([{opacity:.72,transform:'translateY('+(push?12:pop?-8:5)+'px) scale('+(push?.99:1)+')'},{opacity:1,transform:'none'}],
    {duration:220,easing:'cubic-bezier(.25,1,.5,1)'});
 }
}
function revealResults(){
 const searchBox=$('.search');
 if(searchBox)window.scrollTo({top:Math.max(0,searchBox.offsetTop-124),behavior:'instant'});
}
function syncTitle(){
 const el=document.getElementById('compactTitle');
 const hide=!el.textContent||window.scrollY<76;
 if(el.hidden!==hide)el.hidden=hide;
}
document.getElementById('compactTitle').onclick=()=>window.scrollTo({top:0,behavior:motionOff.matches?'instant':'smooth'});
window.addEventListener('scroll',syncTitle,{passive:true});
window.addEventListener('resize',()=>requestAnimationFrame(()=>alignSegments()));
// Layout can change in place when choosing a category or a budget scenario.
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-a]')?.dataset.a;
 if(action&&/^(lifestyle|direction|pick|includeDay)\b/.test(action)){
   const before=readScreen();
   requestAnimationFrame(()=>alignSegments(before));
 }
},true);

// A single interruptible spring drives the edge sheet, including its drag release.
let sheetFrame=0,sheetY=0,sheetSpeed=0,drag=null;
function moveSheet(y){
 sheetY=y;
 dlg.style.transform='translate3d(0,'+y+'px,0)';
}
function springSheet(target,velocity,closing){
 cancelAnimationFrame(sheetFrame);
 sheetSpeed=velocity;
 let time=performance.now();
 const tick=now=>{
   if(!dlg.open||drag)return;
   let dt=Math.max(0,Math.min(40,now-time))/1000;
   time=now;
   while(dt>0){
     const h=Math.min(dt,1/120);
     sheetSpeed+=((target-sheetY)*660-48*sheetSpeed)*h;
     moveSheet(sheetY+sheetSpeed*h);dt-=h;
   }
   if(Math.abs(target-sheetY)>.35||Math.abs(sheetSpeed)>5)sheetFrame=requestAnimationFrame(tick);
   else{
     moveSheet(target);sheetSpeed=0;
     if(closing)dlg.close();
   }
 };
 sheetFrame=requestAnimationFrame(tick);
}
function dismissSheet(){
 if(!dlg.open)return;
 if(dlg.contains(document.activeElement))document.activeElement.blur();
 if(motionOff.matches){dlg.close();return}
 springSheet(dlg.offsetHeight+8,sheetSpeed,true);
}
function presentSheet(opened){
 dlg.setAttribute('aria-labelledby','sheetName');
 cancelAnimationFrame(sheetFrame);drag=null;
 if(!opened){
   sheetSpeed=0;moveSheet(motionOff.matches?0:Math.min(260,dlg.offsetHeight));
   if(!motionOff.matches)springSheet(0,0,false);
 }else {moveSheet(0);sheetSpeed=0;}
}
const sheetElement=document.querySelector('dialog');
sheetElement.addEventListener('cancel',e=>{e.preventDefault();dismissSheet()});
sheetElement.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!e.target.closest('.sheetHandle,.sheetTitle')||e.target.closest('button'))return;
 cancelAnimationFrame(sheetFrame);
 sheetElement.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,start:e.clientY,offset:sheetY,samples:[[e.timeStamp,e.clientY]]};
});
sheetElement.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const y=e.clientY-drag.start+drag.offset;
 moveSheet(y>=0?y:y*.3/(1+Math.abs(y)/75));
 drag.samples.push([e.timeStamp,e.clientY]);
 while(drag.samples.length>1&&e.timeStamp-drag.samples[0][0]>85)drag.samples.shift();
});
function releaseSheet(e){
 if(!drag||drag.id!==e.pointerId)return;
 const [time,y]=drag.samples[0];
 const v=(e.clientY-y)*1000/Math.max(12,e.timeStamp-time);
 const close=e.type==='pointerup'&&sheetY>9&&sheetY+v*.16>Math.min(150,dlg.offsetHeight*.34);
 drag=null;
 if(motionOff.matches){moveSheet(0);if(close)dlg.close();return}
 springSheet(close?dlg.offsetHeight+5:0,v,close);
}
sheetElement.addEventListener('pointerup',releaseSheet);
sheetElement.addEventListener('pointercancel',releaseSheet);
sheetElement.addEventListener('lostpointercapture',releaseSheet);

