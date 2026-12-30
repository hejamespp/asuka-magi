
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.SITE||'http://127.0.0.1:14749';
const local=process.argv.includes('live'),pic=(p,n)=>local?0:p.screenshot({path:`qa/${n}.png`});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--disable-background-networking','--no-default-browser-check','--disable-extensions']});
 try{
 const p=await b.newPage({viewport:{width:1152,height:846},locale:'zh-CN',serviceWorkers:'block'}),errors=[];
 p.setDefaultTimeout(6000);
 p.on('pageerror',e=>{console.error(e.name,e.message.slice(0,160),e.stack.split('\n')[1]);errors.push(e.name)});
 let boards=0,sessions=0;
 await p.route('**/*',async r=>{
  const q=r.request(),u=new URL(q.url());
  if(!/^https?:$/.test(u.protocol))return r.continue();
  if(u.origin!==base)return r.abort();
  if(q.method()!=='GET')return r.fulfill({json:{ok:true}});
  if(u.pathname==='/api/session')sessions++;
  if(u.pathname==='/api/board'){
   boards++;
   if(!local){
    const now=Date.now(),names=['核对实验设置与模型参数','修复训练脚本的路径异常','给工作区设计新头像','准备第二轮数据集评估','整理综述与参考文献','记录今天的实验进度','谢谢你，改得很棒！','制作下周的项目简报','同步工作笔记','导出三视图回放','编写安装说明','整理数据集目录'];
    const fake=names.map((name,i)=>({id:'sample'+i,proj:'_codex',title:name,mtime:now-[12000,9000,29000,35000,77000,11000,130000,800000,2095000,2160000,5500000,6800000][i],asked:now+1000*i-180000,state:i<5?'working':i<8?'turn':'idle',subActive:i===3?2:0,asuka:{waiting:i===0,kind:['ask','error','draw','test','say','done','done'][i],task:['review','debug','creative','test','search','build','praise'][i],at:now-1000}}));
    return r.fulfill({json:fake});
   }
  }
  return r.continue();
 });
 await p.goto(base+'/?view=monitor'+(local?'':'&demo=1&at=1'),{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(1000);
 console.log(await p.evaluate(()=>[document.body.className,document.querySelectorAll('.ak-camera').length,typeof AsukaStudio,!!document.getElementById('ak-wardrobe'),typeof S!=='undefined'&&S.agents?.main?.name==='明日香']));
 await pic(p,'wall');
 await p.waitForSelector('.ak-camera');
 const kits=()=>p.evaluate(()=>[...document.querySelectorAll('#ak-cards .ak-rig')].map(x=>[...x.querySelectorAll('[data-part]')].map(u=>u.getAttribute('href')).join('|')));
 const all=await kits();assert.equal(all.length,new Set(all).size);
 if(local){
   const id=process.env.CODEX_THREAD_ID;
   await p.waitForFunction(id=>document.querySelectorAll('.ak-camera').length&&S.rows?.some(r=>r.id===id),id);
   await p.evaluate(id=>{
    const item=S.rows.find(r=>r.id===id);
    const k=AsukaStudio.profile(AsukaStudio.keyOf(item)).kit;
    const card=[...document.querySelectorAll('.ak-camera')].find(x=>Array.from(x.querySelectorAll('[data-part]')).every(n=>n.getAttribute('href').endsWith('-'+k[n.dataset.part])));
    if(!card)throw Error('no card');
    window.targetKit=k;
    card.querySelector('.ak-enter').click();
   },id);
   await p.waitForFunction(id=>S.cur?.id===id&&document.getElementById('t-main').offsetHeight>0,id);
   await p.waitForTimeout(550);
   const live=await p.evaluate(()=>{
    const kit=e=>[...e.querySelectorAll('[data-part]')].map(x=>x.getAttribute('href')).join('|');
    const t=[...document.querySelectorAll('#stage .tile:not(#t-user)')];return {agentTiles:t.length,rigs:t.filter(e=>e.querySelector('.ak-rig')).length,kits:new Set(t.map(kit)).size,userRig:!!document.querySelector('#t-user .ak-rig'),same:[...document.querySelectorAll('#t-main [data-part]')].every(x=>x.getAttribute('href').endsWith('-'+window.targetKit[x.dataset.part])),size:document.querySelector('#t-main .ak-rig').getBoundingClientRect().width}
   });
   console.log(live);assert(live.same&&!live.userRig&&live.agentTiles===live.rigs&&live.rigs===live.kits&&live.size>0);
   await p.locator('#t-main .ak-dress').click();
   await p.locator('.ak-close').click();
   for(const v of ['tree','board','monitor'])await p.locator(`#viewSeg [data-v=${v}]`).click();
   await p.waitForSelector('#ak-cards .ak-camera');
   await p.waitForTimeout(3100);
   console.log({sessions,boards});
  }else{
   await p.locator('#ak-cards .ak-dress').first().click();await p.waitForTimeout(600);await pic(p,'wardrobe');
   for(const c of ['hats','acc','outfits','props'])await p.locator(`[data-cat=${c}] button`).nth(2).click();
   for(const state of ['tilt','angry','tsun','nap','wink','talk','work','normal']){
     await p.locator(`button[data-val=${state}]`).click();
     assert(await p.locator('#ak-fit [data-mood='+state+']').count());
   }
   await p.locator('.ak-confirm').click();
   const k=await kits();assert(k[0]!==all[0]&&k.slice(1).join()===all.slice(1).join());
   await p.reload();await p.waitForSelector('.ak-camera'); assert.deepEqual(await kits(),k);
   await p.locator('.ak-filters [data-filter=idle]').click();assert.equal(await p.locator('.ak-camera').count(),4);
   await p.locator('.ak-filters [data-filter=all]').click();await p.locator('#ak-find').fill('评估');assert.equal(await p.locator('.ak-camera').count(),1);await p.locator('#ak-find').fill('');
   for(const w of [1050,790,390]){
    await p.setViewportSize({width:w,height:w===1050?760:844});await p.waitForTimeout(340);await pic(p,'wall'+w);
   }
   await p.locator('#ak-cards .ak-dress').first().click();await p.waitForTimeout(600);await pic(p,'wardrobe390');await p.keyboard.press('Escape');
   await p.setViewportSize({width:1260,height:920});
   await p.locator('[data-v=call]').click();await p.evaluate(()=>{showMoment(5);layout()});await p.waitForTimeout(620);await pic(p,'call');
   console.log('Demo call',await p.evaluate(()=>[document.querySelectorAll('#stage .ak-rig').length,document.querySelector('#t-main')?.className]));
  }
  console.log('errors',errors);assert.equal(errors.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,740));process.exitCode=1});

