const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.SITE||'http://127.0.0.1:14749';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--disable-extensions','--disable-background-networking']});
 try{
 const p=await b.newPage({viewport:{width:1140,height:850},locale:'zh-CN'});p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{
   const q=r.request(),u=new URL(q.url());
   if(u.origin!==base)return r.abort();
   if(u.pathname==='/api/board')return r.fulfill({json:[]});
   if(q.method()!=='GET')return r.fulfill({json:{ok:true}});
   return r.continue();
 });
 await p.goto(base+'/?view=monitor');
 await p.locator('#m-sim').click();
 await p.locator('#ak-cards .ak-camera').nth(5).waitFor();
 assert.equal(new Set(await p.locator('#ak-cards .ak-rig').evaluateAll(ns=>ns.map(n=>n.dataset.scene))).size,6);
 for(const [i,x] of [[0,'2'],[1,'0'],[2,'1'],[1,'0']]){
   await p.locator('.m-density button').nth(i).click();
   assert.equal(await p.locator('#ak-wall').getAttribute('data-size'),x);
 }
 await p.locator('#m-gear').click();
 await p.locator('#ak-wardrobe [data-val=school]').click();
 await p.keyboard.press('Escape');
 await p.locator('#m-exit').click();
 await p.locator('#m-sim').waitFor();
 await p.locator('#bMenu').click();
 await p.locator('#m-exercise').click();
 assert.equal(await p.locator('#ak-cards .ak-camera').count(),6);
 await p.locator('#bMenu').click();await p.locator('#mPrefs').click();
 await p.locator('#prefs.on').waitFor();
 await p.screenshot({path:'qa/settings.png'});
 await p.locator('#prefsX').click();
 for(const w of [320,390,620,800,801,960,1050,1140,1280,1500]){
  await p.setViewportSize({width:w,height:830});
  await p.waitForTimeout(105);
  const bad=await p.evaluate(()=>['body','header','#ak-wall','.ak-tools','#ak-scroll','#m-rail'].filter(x=>{const e=document.querySelector(x);return e.scrollWidth-e.clientWidth>1}));
  if(bad.length)console.log('overflow',w,bad);
  assert.equal(bad.length,0);
 }
 assert.deepEqual(errors,[]);console.log('PASS: empty, practice, exit, menu, density, equipment, settings, 10 widths');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
