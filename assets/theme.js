
'use strict';
const themeDefaults=Object.freeze({mode:'auto',color:'#208a46',black:false,vivid:true,zoom:false,scale:100});
const palettes=[
 ['#20232b','午夜黑','Midnight','#656875','#373d4d'],
 ['#78639e','星空紫','Cosmic Purple','#a29ab1','#4c426b'],
 ['#728e7e','鼠尾青','Sage','#a8b5a7','#355956'],
 ['#7397be','远峰蓝','Sierra Blue','#aec5d7','#395475'],
 ['#208a46','森林绿','Forest','#82b390','#25583b'],
 ['#306782','深海蓝','Ocean','#7595a5','#193d57'],
 ['#bf7987','玫瑰粉','Rose','#e3b1b3','#78465b'],
 ['#b88858','沙漠金','Desert Gold','#d5bfa4','#765039'],
 ['#c35043','珊瑚红','Coral','#e49b8b','#7e323b'],
 ['#71665f','原色钛','Titanium','#b9b1a8','#463e3a'],
 ['#99914c','橄榄黄','Olive','#c2bb88','#5c602e']
];
const mediaDark=matchMedia('(prefers-color-scheme: dark)');
const pref=()=>db.theme||themeDefaults;
const themeName=c=>{const p=palettes.find(a=>a[0]===c);return p?t(p[1],p[2]):t('自定义','Custom')};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const hex=v=>'#'+v.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
function mix(a,b,w){
 const dest=rgb(b);
 return hex(rgb(a).map((v,i)=>v*(1-w)+dest[i]*w));
}
function lum(c){
 const [r,g,b]=rgb(c).map(v=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
function contrast(c,dark){
 const end=dark?'#ffffff':'#000000';
 for(let i=0;i<=20;i++){
   const shade=mix(c,end,i/20);
   if(dark?lum(shade)>=.50:lum(shade)<=.116)return shade;
 }
 return end;
}
let lastChrome='';
function syncTheme(){
 const o=pref(),root=document.documentElement;
 const dark=o.mode==='dark'||(o.mode==='auto'&&(native?native.systemDark():mediaDark.matches));
 const base=o.vivid?o.color:mix(o.color,'#898989',.43);
 const bg=dark?(o.black?'#000000':mix('#101012',base,.045)):'#f5f5f7';
 const card=dark?mix(o.black?'#101012':'#1c1d20',base,.045):'#ffffff';
 const ink=dark?'#f3f3f5':'#1d1d1f', accent=contrast(base,dark);
 const tint=(n)=>mix(card,dark?mix(base,accent,.38):base,n);
 const primary=dark?accent:contrast(base,false);
 const face=mix(base,'#001822',.20);
 const vars={
   brand:base,face:contrast(face,false),edge:mix(contrast(face,false),'#061321',.46),
   bg,card,ink,accent,primary,muted:dark?'#b9bac2':'#585b62',secondary:dark?'#d2d2d7':'#44474e',
   line:mix(card,ink,dark?.13:.085),divider:mix(bg,ink,.21),control:mix(card,ink,.055),band:mix(bg,ink,.11),
   soft:tint(dark?.155:.09),pale:tint(dark?.095:.045),bar:tint(dark?.48:.34),plot:dark?accent:mix(base,accent,.32),
   wave:tint(dark?.56:.68),tint:tint(dark?.3:.16),buttonText:dark?'#101014':'#ffffff',
   warning:dark?'#ffc279':'#a4480b',danger:dark?'#ff9189':'#bf3432',positive:dark?'#79db9b':'#19753b',
   shadow:dark?'0 2px 8px #00000020':'0 2px 8px #1a1b2510,0 1px 2px #1a1b2505'
 };
 for(const [k,v] of Object.entries(vars))root.style.setProperty('--'+k,v);
 root.style.colorScheme=dark?'dark':'light';
 root.dataset.dark=String(dark);
 root.dataset.material=db.material||'flat';
 const scale=o.zoom?o.scale/100:(native?.textScale?.()||1);
 root.style.fontSize=16*scale+'px';
 root.dataset.large=String(scale>1.15);
 root.dataset.huge=String(scale>1.45);
 if(native&&lastChrome!==dark+bg){
   native.chrome(dark,parseInt(bg.slice(1),16));lastChrome=dark+bg;
 }
}
mediaDark.addEventListener('change',()=>syncTheme());
function saveTheme(patch){
 if(saveData({...db,theme:{...pref(),...patch}})){
   if(dlg.open)dlg.close();
   render(false);
 }
}
function settings(){
 const item=(a,key,title,desc='',tail='')=>btn(a,'<i class="settingMark">'+icon(key,19)+'</i>'+`<span class="grow">${title}${desc?'<small>'+desc+'</small>':''}</span>${tail}`+arrow(),'option');
 const budgetValue=budget(db,m);
 return `<div class="settingsTitle"><h1>${t('设置','Settings')}</h1><small>V1.7.0</small></div>
 ${btn('profileMenu','<span class="round avatarTail">'+avatar()+'</span><div class="grow"><h1>'+esc(db.username||'Kane')+'</h1><small>'+t('个性化与账户','Profile & account')+'</small></div>'+arrow(),'card hero who')}
 <h3>${t('个性化','Personalization')}</h3><section class="card">
 ${item('avatar','user',t('头像','Profile photo'),t('选择或更换头像','Choose or change photo'))}
 ${item('username','letters',t('用户名','Username'),esc(db.username||t('设置首页问候时的称呼','Choose your name')))}
 ${item('reminders','clock',kt('reminders'),reminderSummary())}
 ${item('lang','globe',t('语言','Language'),languageNames[db.lang])}
 ${item('material','layers',surfaceLabel('title'),surfaceLabel(db.material||'flat'))}
 ${item('theme','swatches',t('主题与调色盘','Theme & palette'),themeName(pref().color)+' · '+modeName(pref().mode),'<span class="sample" style="background:'+pref().color+'"></span>')}
 </section><h3>${t('账本','Ledger')}</h3><section class="card">
 ${item('account','wallet',t('账号货币','Account currency'),account()+' · '+unitName(account()),flag(account()))}
 ${item('budget','chart',t('月度预算','Monthly budget'),monthStr(m)+' · '+(budgetValue?money(budgetValue,0):t('未设置','No limit')))}
 ${item('notify','bell',t('预算提醒','Budget alerts'),native?(native.enabled()?t('系统通知已开启','Notifications on'):t('开启系统通知','Enable notifications')):t('已启用应用内提醒','In-app alerts enabled'))}
 </section><h3>${t('数据','Data')}</h3><section class="card">
 ${item('files','sync',t('备份与恢复','Backup & restore'))}
 ${item('dataExport','up',t('数据导出','Export data'))}
 ${item('about','shield',t('隐私与安全','Privacy & security'))}</section>`;
}
function modeName(mode){
 return {auto:t('跟随系统','System'),light:t('浅色','Light'),dark:t('深色','Dark')}[mode];
}
function sampleWallet(custom=false){
 const x=month(db,m);
 const title=x.cap?(x.left<0?t('超出预算','Over budget'):t('预算剩余','Budget left')):t('本月支出','Monthly spending');
 return `<div class="sampleWallet">${engraving}<div class="line"><span>${title}</span><span class="sampleCode" dir="ltr"></span></div>
 <strong>${money(x.cap?Math.abs(x.left):x.spent)}</strong>
 ${custom?'':'<div class="line"><span>'+esc(themeName(pref().color))+'</span><span dir="ltr">'+pref().color.toUpperCase()+'</span></div>'}</div>`;
}
function palettePage(){
 const o=pref();
 const toggle=(key,i,title)=>`<button class="toggle" data-a="toggle:${key}" role="switch" aria-checked="${o[key]}">${icon(i,22)}<span class="grow">${title}</span><span class="switch"></span></button>`;
 const custom=o.custom&&!palettes.some(p=>p[0]===o.custom)?o.custom:null;
 const tile=([c,cn,english],a)=>{
   const selected=c===o.color;
   return `<button class="tile" data-a="${a}" aria-pressed="${selected}" style="--c:${c}">
   <span class="paintDot">${selected?'<span>'+icon('check',17)+'</span>':a==='custom'?icon('edit',16):''}</span>${t(cn,english)}</button>`;
 };
 return `<div class="themeTop">${btn('back',icon('left',22),'',t('返回','Back'))}<span class="grow">${t('主题与调色盘','Theme & palette')}</span>${btn('resetTheme',icon('reset',21),'round',t('恢复默认主题','Reset theme'))}</div>
 <div class="themeBody">
 ${sampleWallet()}
 <div class="modes seg">${[['auto','auto'],['light','light'],['dark','night']].map(([k,i])=>`<button data-a="mode:${k}" aria-pressed="${o.mode===k}">${icon(i,18)}${k==='auto'?t('自动','Auto'):modeName(k)}</button>`).join('')}</div>
 <section class="card palettePanel">
 <div class="themeLine"><h2 class="grow">${t('主题色彩','Palette')}</h2>
 <div class="seg">${[['soft',t('柔和','Muted')],['vivid',t('高保真','Vivid')]].map(([k,label])=>`<button data-a="tone:${k}" aria-pressed="${(k==='vivid')===o.vivid}">${label}</button>`).join('')}</div></div>
 <div class="tiles">${palettes.map((p,i)=>tile(p,'color:'+i)).join('')}
 ${custom?tile([custom,'自定义','Custom'],'custom'):btn('custom','<span class="newColor">'+icon('add',26)+'</span>'+t('自定义','Custom'),'tile')}</div>
 </section>
 <section class="card paletteControls">
 ${toggle('black','half',t('纯黑模式','Pure black'))}
 ${toggle('zoom','letters',t('文本缩放','Text scaling'))}
 ${o.zoom?`<label class="slider"><input type="range" id="scale" min="85" max="125" step="5" aria-label="${t('文本缩放','Text scaling')}" value="${o.scale}"><output>${o.scale}%</output></label>`:''}
 </section></div>`;
}
function editUsername(){
 modal(t('用户名','Username'),`<form id="profile"><label class="field">${icon('user',20)}<input id="nickname" maxlength="32" autocomplete="off" enterkeyhint="done" value="${esc(db.username||'')}" placeholder="${t('例如 Ethan','e.g. Ethan')}"></label>
 <p id="greet"></p><small>${t('留空并保存即可取消称呼。','Save a blank name to clear it.')}</small><button class="primary">${t('保存','Save')}</button></form>`);
 updateGreeting();$('#nickname').focus();$('#nickname').select();
}
function updateGreeting(){$('#greet').textContent=greeting($('#nickname').value.trim())}
function editColor(){
 const c=pref().custom||pref().color;
 modal(t('自定义颜色','Custom color'),`<form id="customColor">${sampleWallet(true)}<div id="colourPlane" aria-hidden="true"><span></span></div><input type="range" id="hue" min="0" max="360" value="0" aria-label="H · ${t('主题色彩','Palette')}"><label class="field"><span class="sample" id="paint"></span><input id="hex" spellcheck="false" maxlength="7" autocomplete="off" aria-label="HEX" value="${c.toUpperCase()}"></label>
 ${rgb(c).map((n,i)=>`<label class="slider channel"><b>${'RGB'[i]}</b><input id="ch${i}" type="range" min="0" max="255" value="${n}"><output>${n}</output></label>`).join('')}
 <button class="primary">${t('应用颜色','Apply color')}</button></form>`);
 setupColourPlane();paint(true);
}
// The colour plane, hue, RGB and hex fields all modify a single unsaved draft.
function setupColourPlane(){
 const plane=$('#colourPlane'),hue=$('#hue');
 function point(e){
   const box=plane.getBoundingClientRect();
   const clamp=n=>Math.min(1,Math.max(0,n));
   colourFromHSV(+hue.value,clamp((e.clientX-box.left)/box.width),1-clamp((e.clientY-box.top)/box.height));
 }
 plane.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   plane.setPointerCapture(e.pointerId);point(e);
 };
 plane.onpointermove=e=>{if(plane.hasPointerCapture(e.pointerId))point(e)};
 hue.oninput=()=>colourFromHSV(+hue.value,+plane.dataset.s,+plane.dataset.v);
}
function colourFromHSV(h,s,v){
 const channel=n=>{
   const k=(n+h/60)%6;
   return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1))));
 };
 [5,3,1].forEach((n,i)=>$('#ch'+i).value=channel(n));
 paint(false,[h,s,v]);
}
function syncPlane(values,color,hsv){
 const plane=$('#colourPlane'),hue=$('#hue');
 if(!hsv){
   const [r,g,b]=values,hi=Math.max(...values),d=hi-Math.min(...values);
   const deg=d?((r===hi?(g-b)/d:g===hi?2+(b-r)/d:4+(r-g)/d)*60+360)%360:+hue.value;
   hsv=[deg,hi?d/hi:0,hi/255];
 }
 const [h,s,v]=hsv;
 plane.dataset.s=s;plane.dataset.v=v;
 plane.style.setProperty('--hue',h);hue.value=h;
 const marker=plane.firstElementChild;
 marker.style.left=(100*s)+'%';marker.style.top=(100*(1-v))+'%';
 marker.style.background=color;
 const base=pref().vivid?color:mix(color,'#898989',.43),face=contrast(mix(base,'#001822',.2),false);
 const sample=$('#customColor .sampleWallet');
 sample.style.setProperty('--face',face);sample.style.setProperty('--edge',mix(face,'#061321',.46));
 sample.querySelector('.sampleCode').textContent=color.toUpperCase();
}

function paint(fromHex,hsv){
 const channels=[...dlg.querySelectorAll('.channel input')];
 if(fromHex){
   const raw=$('#hex').value.trim().replace(/^#/,'');
   if(!/^[a-f0-9]{6}$/i.test(raw))return null;
   rgb('#'+raw).forEach((n,i)=>channels[i].value=n);
 }
 const values=channels.map(s=>+s.value),color=hex(values);
 if(!fromHex)$('#hex').value=color.toUpperCase();
 $('#paint').style.background=color;syncPlane(values,color,hsv);
 channels.forEach((s,i)=>{
   s.nextElementSibling.textContent=s.value;
   const edge=n=>hex(values.map((v,j)=>i===j?n:v));
   s.style.setProperty('--track','linear-gradient(to right,'+edge(0)+','+edge(255)+')');
 });
 return color;
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='nickname')updateGreeting();
 if(el.id==='scale'){el.nextElementSibling.textContent=el.value+'%';document.documentElement.style.fontSize=16*el.value/100+'px'}
 if(el.id==='hex'||el.matches('.channel input'))paint(el.id==='hex');
});
document.addEventListener('change',e=>{
 if(e.target.id==='scale')saveTheme({scale:+e.target.value});
});
document.addEventListener('submit',e=>{
 if(e.target.id==='profile'){
   e.preventDefault();
   if(saveData({...db,username:$('#nickname').value.trim()})){dlg.close();render(false)}
 }else if(e.target.id==='customColor'){
   e.preventDefault();
   const color=paint(true);
   if(color)saveTheme({color,custom:color});else toast(t('请输入六位十六进制颜色，例如 #7397BE','Enter a six-digit hex color, e.g. #7397BE'));
 }
});

