// Exercise the real SVG layers, including state changes that reuse an existing card.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.SITE||'http://127.0.0.1:14749';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--disable-background-networking','--disable-extensions']});
 try{
  const p=await browser.newPage({viewport:{width:1100,height:800},serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const seed={id:'lamp',proj:'_codex',title:'夜班测试',mtime:Date.now(),state:'idle'};
  await p.route('**/*',r=>{
   const q=r.request(),u=new URL(q.url());
   if(u.origin!==base)return r.abort();
   if(u.pathname==='/api/board')return r.fulfill({json:[seed]});
   if(q.method()!=='GET')return r.fulfill({json:{ok:true}});
   return r.continue();
  });
  await p.goto(base+'/?view=monitor&demo=1&at=1');
  await p.locator('#ak-cards .ak-rig').first().waitFor({timeout:6000});
  const lights=await p.evaluate(r=>{
   const all=[];
   for(const extra of [{},{state:'turn'},{state:'working'},{state:'waiting'},{state:'blocked'},
    {state:'working',asuka:{kind:'ask',waiting:true,at:Date.now()}},
    {state:'turn',subActive:1},{state:'working',title:'晚安'},{state:'turn',asuka:{kind:'say',at:Date.now()}},{}]){
     AsukaStudio.ingest([{...r,...extra}]);
     const svg=document.querySelector('#ak-cards .ak-rig');
     all.push([...svg.querySelectorAll('.ak-shade')].map(el=>getComputedStyle(el).opacity).join(''));
   }
   return all;
  },seed);
  assert.deepEqual(lights,['11','11','00','00','00','00','00','00','00','11']);
  await p.locator('.ak-camera .ak-dress').first().click();
  assert.equal(await p.locator('#ak-fit .ak-shade').first().evaluate(el=>getComputedStyle(el).opacity),'0');
  await p.keyboard.press('Escape');
  await p.locator('#ak-cards .ak-camera').first().hover();
  await p.locator('#ak-cards .ak-mark').first().click();
  await p.locator('[data-filter=done]').click();
  await p.locator('#ak-cards .ak-camera[data-state=done] .ak-night').first().waitFor({timeout:3000});
  await p.locator('[data-v=call]').click();
  const calls=await p.evaluate(()=>{
    clearSpeaking();hidePresent();layout();
    const tile=document.querySelector('#t-main');
    tile.style.display='';
    S.present='main';
    document.querySelector('#pcam').innerHTML=tile.querySelector('.ak-rig').outerHTML;
    const states=['working','done','speaking','idle','waiting','blocked','stalled','working'];
    const results=[];
    for(const s of states){
      tile.classList.remove(...states);
      if(s!=='idle')tile.classList.add(s);
      AsukaStudio.updateCall();
      results.push([tile,document.querySelector('#pcam')].map(t=>Number(!!t.querySelector('.ak-night'))).join(''));
    }
    return results;
  });
  assert.deepEqual(calls,['00','11','00','11','00','00','00','00']);
  assert.deepEqual(errors,[]);
  console.log('PASS: monitor lights, activity, mark handled, wardrobe, call and presenter, reduced motion.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
