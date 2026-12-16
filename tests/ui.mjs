
import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
for(const dir of ['build','测试截图'])mkdirSync(dir,{recursive:true});
const profile=resolve('build/test-'+Date.now());
const browser=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--no-first-run','--disable-background-networking','--no-default-browser-check','--disable-sync','--disable-extensions','--disable-gpu','--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const errors=[];
let ws,cdp;
browser.stderr.on('data',s=>{if(!ws)console.log(String(s).slice(0,400))});
browser.on('error',e=>console.error(e));
try{
 const portFile=profile+'/DevToolsActivePort';
 for(let i=0;i<120&&!existsSync(portFile);i++)await sleep(100);
 const port=readFileSync(portFile,'utf8').split('\n')[0];
 const targets=await(await fetch('http://127.0.0.1:'+port+'/json')).json();
 ws=new WebSocket(targets.find(x=>x.type==='page').webSocketDebuggerUrl);
 const pending=new Map();
 let counter=0;
 ws.onmessage=e=>{
  let v=JSON.parse(e.data);
  if(v.method==='Runtime.exceptionThrown'){errors.push(v.params.exceptionDetails.exception.description);console.log(errors.at(-1))}
  if(pending.has(v.id)){pending.get(v.id)(v);pending.delete(v.id)}
 };
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 cdp=(method,params={})=>new Promise((r,j)=>{
  const id=++counter; pending.set(id,v=>v.error?j(Error(JSON.stringify(v.error))):r(v.result));ws.send(JSON.stringify({method,params,id}));
 });
 const exec=async expression=>{
  const r=await cdp('Runtime.evaluate',{expression,returnByValue:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);
  return r.result.value;
 };
 const size=width=>cdp('Emulation.setDeviceMetricsOverride',{width,height:875,deviceScaleFactor:1,mobile:true});
 const snap=async name=>{
   await exec("$('#toast').classList.remove('show')");await sleep(250);
   const overflow=await exec('document.documentElement.scrollWidth>innerWidth');
   assert(!overflow,'overflow '+name);
   writeFileSync('测试截图/'+name+'.png',Buffer.from((await cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));
 };
 const click=a=>exec(`document.querySelector('[data-a="${a}"]').click()`);
 const input=(sel,v)=>exec(`(function(){const i=$('${sel}');i.value=${JSON.stringify(v)};i.dispatchEvent(new Event("input",{bubbles:true}))})()`);
 const quick=async v=>{await input('#words',v);await exec("$('#quick').requestSubmit()")};
 await cdp('Runtime.enable');await cdp('Page.enable');await size(400);
 await cdp('Page.navigate',{url:pathToFileURL(resolve('assets/index.html')).href});await sleep(600);
 if(process.argv.includes('--surface')){
   await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
   const pickMaterial=async k=>{
     await click('surface:'+k);
     assert.equal(await exec("document.documentElement.dataset.material"),k);
     assert.equal(await exec("JSON.parse(localStorage.wallet).material"),k);
     assert.equal(await exec("$('#materials button[aria-pressed=true]').dataset.a"),'surface:'+k);
   };
   await exec(`(()=>{
      const rows=[{id:10,k:'salary',note:'',value:420000,date:today},{id:11,k:'housing',note:'',value:51000,date:today}];
      ['breakfast','lunch','dinner','transport','shop','food','snack'].forEach((k,i)=>rows.push({id:30-i,k,note:'',value:[800,2250,1780,600,7650,3980,1250][i],date:F.addDays(today,-i)}));
      saveData({...db,username:'Ethan',budgets:{[m]:250000},rows,theme:{...themeDefaults,mode:'light'}});render()
    })()`);
   assert.equal(await exec("document.documentElement.dataset.material"),'flat');
   await snap('v170-flat');
   assert.deepEqual(await exec("[...document.querySelectorAll('.fxQuote img')].map(i=>[i.getAttribute('src'),i.naturalWidth>0])"),[['flags/us.svg',true],['flags/cn.svg',true]]);
   await click('fx');await snap('v170-fx');await click('swap');await sleep(90);
   assert.equal(await exec("$('#fxFrom').parentElement.querySelector('img').getAttribute('src')"),'flags/cn.svg');
   await click('swap');await click('account');await sleep(400);
   assert.equal(await exec("[...dlg.querySelectorAll('img.flag')].filter(i=>i.complete&&i.naturalWidth>0).length"),22);
   await snap('v170-currencies');await exec("dlg.close()");await click('back');
   await click('more');await click('theme');await click('color:3');await click('tone:soft');await snap('v170-palette');
   assert.equal(await exec('db.theme.vivid'),false);
   await click('tone:vivid');await click('custom');await sleep(360);
   const plane=await exec("$('#colourPlane').getBoundingClientRect().toJSON()");
   await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:plane.x+plane.width*.52,y:plane.y+plane.height*.55}]});
   await cdp('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:plane.x+plane.width*.69,y:plane.y+plane.height*.2}]});
   await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await input('#hue','212');
   const draft=await exec("$('#hex').value");
   assert.equal(await exec("$('#customColor .sampleCode').textContent"),draft);
   assert.equal(await exec("db.theme.color"),'#7397be');await snap('v170-custom');
   await exec("$('#customColor').requestSubmit()");
   assert.equal(await exec('db.theme.color'),draft.toLowerCase());
   await click('custom');await input('#hex','#ffffff');await exec('dlg.close()');
   assert.equal(await exec('db.theme.color'),draft.toLowerCase());
   await click('resetTheme');await click('back');await click('home');

   await input('#words','早餐五元');await click('more');await click('material');
   assert.equal(await exec("$('#materials button[aria-pressed=true]').dataset.a"),'surface:flat');
   await pickMaterial('frost');await sleep(350);await snap('v170-frost-picker');
   await pickMaterial('glass');await snap('v170-material');
   assert.equal(await exec("getComputedStyle(nav).backdropFilter.includes('blur')"),true);
   assert(await exec("dlg.getBoundingClientRect().right<=innerWidth+1"));
   const pull=async (dist)=>{
     const [x,y]=await exec("(()=>{const b=$('.sheetHandle').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()");
     const send=(type,offset=0)=>cdp('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y+offset}]});
     await send('touchStart');await send('touchMove',dist/2);await send('touchMove',dist);
     assert(await exec('sheetY>0'));
     await sleep(115);await send('touchEnd');await sleep(440);
   };
   await pull(35);assert.equal(await exec('dlg.open'),true);
   await pull(205);assert.equal(await exec('dlg.open'),false);
   await snap('v170-settings');await click('home');
   assert.equal(await exec("$('#words').value"),'早餐五元');
   await snap('v170-glass');
   await quick('早餐五元');assert.equal(await exec("$('#words').value"),'');
   await exec("scrollTo(0,380)");await snap('v170-glass-scroll');
   await exec("$('#compactTitle').click()");await sleep(680);assert(await exec("scrollY<2"));
   await click('review');await snap('v170-review');
   await click('sub:calendar');await snap('v170-calendar');
   await click('ledger');await snap('v170-ledger');
   await click('more');await click('material');await pickMaterial('frost');
   await exec("dlg.close();act('home');scrollTo(0,380)");await snap('v170-frost');
   await cdp('Page.reload');await sleep(550);
   assert.equal(await exec("db.material"),'frost');
   await exec("receiveBackup(JSON.stringify({...db,material:'other'}))");assert.equal(await exec('dlg.open'),false);
   await exec("receiveBackup(JSON.stringify({...db,material:'glass'}))");await click('confirmrestore');
   await exec("saveTheme({mode:'dark',color:'#78639e'});act('home')");
   await snap('v170-dark');await click('more');await click('material');await snap('v170-dark-picker');
   await exec('dlg.close()');
   await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
   await click('material');assert.equal(await exec("sheetY"),0);await click('close');assert.equal(await exec("dlg.open"),false);
   await size(340);await exec("saveTheme({mode:'light',zoom:true,scale:125});act('home')");await snap('v170-large');
   const bad=await exec(`(()=>{
      const errors=[];
      for(const code of Object.keys(languageNames)){
         db.lang=code;
         for(const page of ['home','review','ledger','more','theme']){
            act(page);
            if(document.documentElement.scrollWidth>innerWidth+1)errors.push([page,code,'overflow']);
            if(page==='more'){
              act('material');
              if(dlg.scrollWidth>dlg.clientWidth+1||dlg.innerText.includes('undefined'))errors.push([page,code,'material']);
              dlg.close();
            }
         }
      }
      return errors;
   })()`);
   assert.deepEqual(bad,[]);
   await exec("db.lang='zh';act('home');saveTheme({mode:'light',scale:100})");
   const contrast=await exec(`(()=>{
     const ratios=[];
     for(const mode of ['light','dark'])for(const [color] of palettes.concat([['#ffffff'],['#ffff00'],['#000000']])){
       db.theme={...themeDefaults,mode,color};syncTheme();
       const c=k=>lum(document.documentElement.style.getPropertyValue('--'+k).trim())+.05;
       for(const [a,b] of [['ink','bg'],['muted','card'],['muted','bg'],['primary','buttonText'],['accent','card'],['accent','soft']])
         ratios.push([Math.max(c(a)/c(b),c(b)/c(a)),a,b,color,mode]);
     }
     return ratios.sort((a,b)=>a[0]-b[0])[0];
   })()`);
   console.log('Minimum tested contrast',contrast);
   assert(contrast[0]>=4.5);assert.deepEqual(errors,[]);
   console.log('Surface checks passed');await cdp('Browser.close');ws.close();process.exit(0);
 }
 const checkNavigation=async()=>{
   for(const mode of ['light','dark']){
     await exec("saveTheme({mode:'"+mode+"',color:'#20232b'})");
     let previous;
     const bars=[];
     for(const page of ['home','review','ledger','more']){
       await exec("document.querySelector('nav [data-a="+page+"]').click()");
       const state=await exec(`(()=>{
         const buttons=Array.from(nav.querySelectorAll('button'));
         const filled=buttons.filter(b=>getComputedStyle(b.querySelector('svg')).backgroundColor!=='rgba(0, 0, 0, 0)').map(b=>b.dataset.a);
         const active=nav.querySelector('.active svg'), style=getComputedStyle(active);
         return {filled,bar:nav.outerHTML,layout:[getComputedStyle(nav).backgroundColor,style.backgroundColor,style.borderRadius,
           ...buttons.map(b=>b.querySelector('svg').getBoundingClientRect().toJSON()),
           ...buttons.map(b=>b.querySelector('span')?.getBoundingClientRect().top)]};
       })()`);
       assert.deepEqual(state.filled,[page]);
       assert.equal(state.layout[2],'30px');
       if(previous)assert.deepEqual(state.layout,previous);
       previous=state.layout;
       bars.push(state.bar);
     }
     assert.equal(await exec("$('.settingsTitle small').textContent"),'V1.7.0');
     if(process.argv.includes('--nav-only')){
       await exec(`nav.hidden=true;main.style.cssText='padding:0;margin:0;display:grid;gap:10px';main.innerHTML=${JSON.stringify(bars.join(''))};main.querySelectorAll('nav').forEach(n=>n.style.position='static');window.scrollTo(0,0)`);
       const height=await exec('main.offsetHeight');
       const shot=await cdp('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:400,height,scale:1}});
       writeFileSync('测试截图/v161-nav-'+mode+'.png',Buffer.from(shot.data,'base64'));
     }
   }
   assert.deepEqual(errors,[]);
   console.log('Navigation checks passed for all four tabs in light and dark mode');
 };
 const languageCases={zh:'早饭5.50','zh-Hant':'早飯5.50',en:'Breakfast 5.50',es:'Desayuno 5,50',ar:'فطور ٥٫٥٠',fr:'Petit déjeuner 5,50',ru:'Завтрак 5,50',hi:'नाश्ता ५.५०',pt:'Café da manhã 5,50',ja:'朝食5.50',de:'Frühstück 5,50'};
 await click('more');await click('lang');
 assert.equal(await exec("dlg.querySelectorAll('.languages button').length"),11);
 await snap('v165-languages');await click('close');
 const langClick=async code=>{await click('lang');await click('language:'+code)};
 for(const [code,sample] of Object.entries(languageCases)){
   await langClick(code);
   assert.equal(await exec('db.lang'),code);
   assert.equal(await exec('document.documentElement.dir'),code==='ar'?'rtl':'ltr');
   assert.equal(await exec('JSON.parse(localStorage.wallet).lang'),code);
   await exec('receiveBackup(JSON.stringify(db))');assert.equal(await exec('dlg.open'),true);
   await click('confirmrestore');assert.equal(await exec('db.lang'),code);
   assert.equal(await exec("parseQuick(t('工资','Salary')+' 3000').k"),'salary',code);
   await quick(sample);assert.equal(await exec('db.rows.at(-1).k'),'breakfast',code);
   assert.equal(await exec('db.rows.at(-1).value'),550,code);
   if(['ar','de','ru','es','fr'].includes(code))await size(350);else await size(400);
   if(['ar','zh-Hant','es','hi','ja','de','ru'].includes(code))await snap('v165-'+code);
   const result=await exec(`(()=>{
     const missing=[],old=t;
     const original=t;
     t=function(a,b,k=b,...args){
       if(!Object.hasOwn(phrases,k))missing.push(k);
       return original(a,b,k,...args);
     };
     try{
       for(const page of ['home','review','ledger','more','theme','fx','add']){
          act(page);
          if(page==='review'){act('sub:calendar');act('sub:report');exportData()}
          if(page==='ledger'){act('ledgerTab:goals');goalForm();dlg.close();act('ledgerTab:subs');library();subForm(null,'393765873');dlg.close()}
          if(document.documentElement.scrollWidth>innerWidth)missing.push('overflow '+page);
       }
     } finally{t=old}
     return missing;
   })()`);
   assert.deepEqual(result,[],code);
   if(['ar','de','ru'].includes(code)){
      await click('review');await click('sub:calendar');await snap('v165-calendar-'+code);
      await click('sub:report');await snap('v165-report-'+code);
      await click('ledger');await click('ledgerTab:goals');await snap('v165-goals-'+code);
   }
   await click('more');
   if(code==='de'||code==='ar')await snap('v165-settings-'+code);
   console.log('Language checked',code);
 }
 await size(400);await cdp('Page.reload');await sleep(500);assert.equal(await exec('db.lang'),'de');
 assert.deepEqual(errors,[]);
 await exec("localStorage.removeItem('wallet')");
 await cdp('Page.reload');await sleep(500);
 await checkNavigation();
 if(process.argv.includes('--nav-only')){
   await cdp('Browser.close');ws.close();process.exit(0);
 }
 await exec("localStorage.removeItem('wallet')");
 await cdp('Page.reload');await sleep(600);
 console.log(await exec('document.body.innerText.slice(0,280)'));
 await snap('empty');
 await click('budget');await input('#limit','100');await exec("$('#cap').requestSubmit()");
 await input('#words','早餐五元');assert.match(await exec("$('#preview').textContent"),/早餐5元/);
 await exec("$('#words').focus()");
 for(const type of ['keyDown','keyUp'])await cdp('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
 assert.equal(await exec('db.rows.length'),1);
 for(const s of ['早饭5','午餐十五块五','早餐六元','晚饭20','早餐二十','电费10','收入900'])await quick(s);
 assert.equal(await exec('month(db,m).level'),1);
 assert.equal(await exec('anomalies(db,m).length'),1);
 await quick('购物30');
 assert.equal(await exec('month(db,m).level'),3);
 assert.match(await exec("$('#toast').textContent"),/超支/);
 await click('ledger');await click('filter:in');assert.equal(await exec("document.querySelectorAll('#results .row').length"),1);
 await click('filter:out');await input('#search','早餐');assert.equal(await exec("document.querySelectorAll('#results .row').length"),4);
 await exec("$('#results .row').click()");await input('#value','16.50');await click('save');
 await exec("$('#results .row').click()");await click('delete');await click('confirmdelete');
 assert.equal(await exec('db.rows.length'),8);
 await click('home');await click('budget');await input('#limit','1800');await exec("$('#cap').requestSubmit()");
 await exec(`(()=>{
   const rows=[...db.rows];let id=Date.now()+1;
   for(let i=1;i<7;i++){
    const d=new Date();d.setDate(d.getDate()-i);
    rows.push({id:id++,date:day(d),value:i*510+410,k:['lunch','dinner','power','lunch','dinner','transport','lunch'][i],note:''});
   }
   rows.push({id:id++,date:shift(m,-1)+'-01',value:78000,k:'food',note:''});
   saveData({...db,rows});render()
 })()`);
 await snap('home');await click('review');await snap('review');
 await click('split:in');assert.match(await exec("$('.table:last-child').innerText"),/收入/);await click('split:out');
 await click('cat:breakfast');assert.equal(await exec("document.querySelectorAll('#results .row').length"),4);
 await click('ledger');await snap('ledger');await click('add');await snap('edit');
 await click('pick:power');await input('#value','32.4');await input('#note','房间电费');await click('save');
 assert.equal(await exec('db.rows.at(-1).value'),3240);
 await click('months');await click('month:'+await exec('shift(current(),-1)'));assert.equal(await exec('month(db,m).spent'),78000);
 await click('more');await langClick('en');await click('home');await click('months');await click('month:'+await exec('current()'));
 await size(350);await snap('english');await click('review');await snap('insights');await click('more');
 await exec("receiveBackup('{}')");assert.equal(await exec('dlg.open'),false);
 await exec('receiveBackup(JSON.stringify(db))');await click('confirmrestore');
 const saved=await exec('db.rows.length');
 await cdp('Page.reload');await sleep(550);assert.equal(await exec('db.rows.length'),saved);
 assert.equal(await exec('db.lang'),'en');assert.deepEqual(errors,[]);
 await click('more');await langClick('zh');await size(400);
 const old=await exec('JSON.stringify(db)');
 await click('username');await input('#nickname','Ethan');await exec("$('#profile').requestSubmit()");
 await click('theme');await click('color:3');await snap('v11-palette');
 await click('back');await snap('v11-settings');await click('home');
 assert.match(await exec("$('#headline').textContent"),/ Ethan$/);
 await exec("window.oldHours=Date.prototype.getHours;Date.prototype.getHours=()=>15;render()");
 assert.equal(await exec("$('#headline').textContent"),'下午好 Ethan');
 await snap('v11-home');await exec('Date.prototype.getHours=window.oldHours');
 await click('more');await click('theme');await click('color:1');await click('mode:dark');
 await click('toggle:black');await click('toggle:zoom');await input('#scale','110');
 await exec("$('#scale').dispatchEvent(new Event('change',{bubbles:true}))");
 await snap('v11-dark');await click('back');await click('home');await snap('v11-darkhome');
 await cdp('Page.reload');await sleep(500);
 assert.equal(await exec('db.username'),'Ethan');
 assert.equal(await exec('db.theme.scale'),110);
 assert.equal(await exec('db.theme.color'),'#78639e');
 assert.equal(await exec("getComputedStyle(document.documentElement).backgroundColor"),'rgb(0, 0, 0)');
 assert.equal(await exec('db.rows.length'),saved);
 await click('more');await click('theme');await click('custom');await input('#hex','#5752cc');await snap('v11-custom');
 await exec("$('#customColor').requestSubmit()");assert.equal(await exec('db.theme.color'),'#5752cc');
 await click('custom');await input('#ch0','213');await exec("$('#customColor').requestSubmit()");
 assert.equal(await exec('db.theme.color'),'#d552cc');
 await click('color:0');await click('custom');
 assert.equal(await exec("$('#hex').value"),'#D552CC');
 await exec("$('#customColor').requestSubmit()");assert.equal(await exec('db.theme.color'),'#d552cc');
 await click('resetTheme');await click('mode:light');await click('color:2');
 await click('back');await langClick('en');await click('theme');await size(340);await snap('v11-English');
 await click('back');await click('username');await input('#nickname','');await exec("$('#profile').requestSubmit()");
 assert.equal(await exec('db.username'),'');
 await exec('receiveBackup('+JSON.stringify(old)+')');await click('confirmrestore');
 assert.equal(await exec('db.rows.length'),saved);assert.equal(await exec('pref().mode'),'auto');
 assert.deepEqual(errors,[]);
 await size(400);
 await click('home');await quick('午饭10美元');
 assert.equal(await exec('db.rows.at(-1).value'),6700);
 await click('fx');await input('#fxAmount','100');
 assert.equal(await exec("$('#fxResult').textContent"),'670.02');
 await snap('v15-fx');await click('swap');await click('swap');await click('account');await click('unit:USD');await click('confirmUnit');
 assert.equal(await exec('db.rows.at(-1).value'),1000);assert.equal(await exec('account()'),'USD');
 await click('account');await click('unit:CNY');await click('confirmUnit');
 assert.equal(await exec('db.rows.at(-1).value'),6700);
 await click('back');await click('ledger');
 await exec("(()=>{const rows=db.rows.slice();let i=Date.now()+100;for(let date=today.slice(0,4)+'-01-01';date<today;date=F.addDays(date,1)){const n=+date.slice(-2);if(n%6!==0)rows.push({k:['breakfast','shop','lunch','dinner'][n%4],note:'',date,value:100+((n*31+i)%93)*88,id:i++});if(n===1)rows.push({k:'salary',note:'',date,value:150000,id:i++})}saveData({...db,rows});render()})()");
 await snap('v15-heat');await click('heat:'+await exec('today'));await click('toCalendar:'+await exec('today'));
 await snap('v15-calendar');await click('day:'+await exec('today'));
 await click('sub:report');await click('period:year');await snap('v15-report');
 assert.equal(await exec("exportData().lines.length-exportData().header-1"),await exec('reportData().rows.length'));
 await click('period:week');await click('repMove:-1');await click('repToday');await click('export');await click('close');
 await click('more');await snap('v15-settings');await click('avatar');await click('close');
 await click('theme');await click('mode:dark');await click('back');await langClick('en');await click('home');await size(340);await snap('v15-home');
 await click('review');await click('sub:calendar');await snap('v15-darkcal');
 await click('sub:report');await snap('v15-darkreport');
 await exec("receiveQuotes('offline')");assert.match(await exec("$('#toast').textContent"),/network/);
 assert.deepEqual(errors,[]);
 const change=async (id,v)=>{await input('#'+id,v);await exec("$('#"+id+"').dispatchEvent(new Event('change',{bubbles:true}))")};
 await click('more');await langClick('zh');await click('theme');await click('mode:light');await click('color:0');await click('back');
 await size(400);await click('username');await input('#nickname','Ethan');await exec("$('#profile').requestSubmit()");
 await snap('v16-settings');await click('dataExport');await click('close');
 await click('ledger');await click('ledgerTab:goals');
 await click('goalNew');await click('purpose:1');await input('#goalName','北海道旅行');await input('#goalAmount','6000');await input('#goalSaved','3420');
 await change('deadline','date');await snap('v16-newgoal');await click('saveGoal:0');
 await click('goalNew');await click('purpose:5');await input('#goalAmount','8900');await input('#goalSaved','2700');await click('saveGoal:0');
 assert.equal(await exec('db.goals.length'),2);await snap('v16-goals');
 const id=await exec("db.goals[0].id");await click('deposit:'+id);await input('#depositAmount','6200');await click('put:'+id);
 assert.equal(await exec('goalStatus'),'done');
 await click('ledgerTab:subs');await click('library');await snap('v16-library');await input('#findPlan','爱奇艺');await click('template:393765873');
 const since=await exec("shift(current(),-1)+'-03'");await change('renewDate',since);await snap('v16-renew');await click('saveSubscription');
 assert.equal(await exec('db.rows.find(r=>r.subscription).date'),since);
 const n=await exec("db.rows.length");await exec('postDue();postDue()');assert.equal(await exec('db.rows.length'),n);
 for(const [brand,d] of [['590338362',1],['6448311069',3],['363590051',8],['vpn',11]]){
    await click('library');await click('template:'+brand);
    if(brand==='vpn'){assert.equal(await exec("$('#subPrice').value"),'');await change('cycle','y');await input('#subPrice','160')}
    await change('renewDate',await exec('F.addDays(today,'+d+')'));await click('saveSubscription');
 }
 assert.equal(await exec('db.subs.length'),5);await snap('v16-subs');
 await click('more');await click('theme');await click('mode:dark');await click('back');await langClick('en');await size(340);
 await click('ledger');await click('ledgerTab:subs');await snap('v16-dark');await click('ledgerTab:goals');await snap('v16-darkgoals');
 await cdp('Page.reload');await sleep(550);assert.equal(await exec('db.rows.length'),n);
 await click('ledger');await click('ledgerTab:subs');const sid=await exec('db.subs[0].id');await click('subEdit:'+sid);await click('cancelSub:'+sid);await click('confirmcancelSub:'+sid);
 assert.equal(await exec('db.subs[0].active'),false);assert.equal(await exec('db.rows.length'),n);
 await exec('receiveBackup(JSON.stringify(db))');await click('confirmrestore');assert.equal(await exec('db.subs.length'),5);
 assert.equal(await exec('db.goals.length'),2);assert.deepEqual(errors,[]);
 await exec("saveData({version:1,lang:'zh',rows:[],budgets:{'2026-05':16000}});today='2026-05-07';m='2026-05';render()");
 await click('ledger');await click('ledgerTab:subs');await click('library');await click('template:393765873');await change('renewDate','2026-05-03');
 await size(400);await snap('v16-may');await click('saveSubscription');
 assert.equal(await exec('db.rows.length'),1);assert.equal(await exec('db.rows[0].date'),'2026-05-03');
 assert.equal(await exec('db.subs[0].next'),'2026-06-03');
 await exec("today='2026-06-02';m='2026-06';postDue()");await click('home');await click('openSubs');
 await exec("today='2026-06-03';postDue();postDue()");
 assert.equal(await exec("db.rows.map(r=>r.date).join(',')"),'2026-05-03,2026-06-03');
 await click('ledgerTab:rows');await exec('heatOpen=false;render()');await snap('v16-june');
 await click('ledgerTab:subs');const subId=await exec('db.subs[0].id');await click('subEdit:'+subId);
 await click('cancelSub:'+subId);await click('confirmcancelSub:'+subId);
 await exec("today='2026-09-07';postDue()");assert.equal(await exec('db.rows.length'),2);
 await click('subEdit:'+subId);assert.equal(await exec("$('#renewDate').value"),'2026-09-07');await click('close');
 assert.deepEqual(errors,[]);
 await size(400);
 await exec("today='2026-11-20';m='2026-11';saveData({version:1,lang:'zh',rows:[{id:1,k:'shop',note:'',date:today,value:100000}],budgets:{[m]:180000}})");
 await click('review');
 assert.equal(await exec("$('#budgetGuide .guideTop div+div b').textContent"),'¥80');
 assert(!await exec("$('.advice').textContent.includes('购物占支出 100%')"));
 for(let i of [1,0,2]){
   await click('lifestyle:'+i);
   await exec("$('.advice').scrollIntoView()");
   await snap('v168-budget-'+i);
 }
 await click('includeDay');assert(await exec("$('#budgetGuide').textContent.includes('11 天')"));
 await click('more');await snap('v168-settings');await click('reminders');await click('newReminder');
 await input('#reminderText','记得存钱');await input('#alarmTime','08:30');await snap('v168-editor');
 await exec("$('#reminderForm').requestSubmit()");
 const rid=await exec('db.reminders[0].id');
 assert.equal(await exec('db.reminders[0].day'),1);
 await snap('v168-reminders');
 await click('toggleReminder:'+rid);assert.equal(await exec('db.reminders[0].enabled'),false);
 await click('toggleReminder:'+rid);await click('editReminder:'+rid);
 await change('repeat','weekly');await change('repeatDay','5');await exec("$('#reminderForm').requestSubmit()");
 assert.equal(await exec('db.reminders[0].day'),5);
 await click('close');await exec('receiveBackup(JSON.stringify(db))');await click('confirmrestore');
 assert.equal(await exec('db.reminders[0].repeat'),'weekly');
 await size(340);
 for(const code of Object.keys(languageCases)){
   await exec("db.lang='"+code+"';today='2026-11-20';m='2026-11';act('review')");
   assert(await exec("$('#budgetGuide').scrollWidth<=$('#budgetGuide').clientWidth+1"),code);
   await click('more');await click('reminders');await click('editReminder:'+rid);
   await change('repeat','once');await change('repeat','monthly');
   assert(await exec("dlg.scrollWidth<=dlg.clientWidth+1"),code);
   await click('close');
 }
 await click('reminders');await click('editReminder:'+rid);await click('removeReminder:'+rid);await click('deleteReminder:'+rid);
 assert.equal(await exec("db.reminders.length"),0);await click('close');
 assert.deepEqual(errors,[]);
 console.log('UI checks passed',saved);
}finally{
 if(cdp)await cdp('Browser.close').catch(()=>{});
 else browser.kill();
 if(ws)ws.close();
}
