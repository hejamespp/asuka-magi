'use strict';
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const site = process.env.SITE || 'http://127.0.0.1:14749';
const portrait = '/asuka/art/gendo.webp';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--disable-background-networking','--disable-extensions']});
  try {
    const page=await browser.newPage({locale:'zh-CN',viewport:{width:1070,height:730},deviceScaleFactor:1.5,reducedMotion:'reduce',serviceWorkers:'block'});
    const errors=[];
    page.setDefaultTimeout(6500);
    page.on('pageerror',err=>errors.push(err.message));
    await page.route('**/*',route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin!==site)return route.abort();
      if(req.method()!=='GET')return route.fulfill({json:{ok:true}});
      if(['/api/board','/api/sessions','/api/projects'].includes(url.pathname))return route.fulfill({json:[]});
      return route.continue();
    });
    await page.goto(site+'/?view=call&demo=1&at=5');
    const image=page.locator('#t-user > .ak-commander image');
    await image.waitFor({state:'attached'});
    await page.locator('[data-v=call]').click();
    await image.waitFor();
    assert.equal(await image.getAttribute('href'),portrait);
    assert.equal(await page.locator('#t-user .ak-rig,#t-user .ak-dress,#t-user .fig').count(),0);
    assert.equal(await page.locator('#t-main .ak-rig').count(),1);
    assert.equal(await page.locator('#stage .ak-commander').count(),1);
    const dimensions=await page.evaluate(async()=>{
      const user=S.agents.user;
      const photo=avatarImg(user,0);
      await photo.decode();
      if(avatarImg(user,2)!==photo)throw Error('Unexpected portrait swap');
      if(AsukaStudio.portrait({...user,custom:{name:'you'}}))throw Error('Custom portrait ignored');
      clearSpeaking();hidePresent();setFocus('user');layout();
      return [new URL(photo.src).pathname,photo.naturalWidth,photo.naturalHeight];
    });
    assert.equal(dimensions[0],portrait);
    assert(dimensions[1]>0 && dimensions[1]*3===dimensions[2]*4);
    await page.waitForTimeout(550);
    await page.screenshot({path:'qa/commander.png'});
    await page.evaluate(()=>{S.present='user';buildStage();paintStatus();layout()});
    assert.equal(await page.locator('#pcam .ak-commander image').getAttribute('href'),portrait);
    assert.equal(await image.getAttribute('href'),portrait);
    await page.evaluate(()=>{S.present=null;buildStage();paintStatus();layout()});
    for(const width of [620,390,1160]){
      await page.setViewportSize({width,height:720});
      await page.evaluate(()=>layout());
      assert(await image.isVisible());
      assert.equal(await page.locator('#stage .ak-commander').count(),1);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: user tile, shared-screen inset, image decoding, Asuka gear separation, compact and full widths.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
