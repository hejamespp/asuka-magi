'use strict';
// End-to-end UI test on the real worker, with an empty synthetic profile.
// NODE_PATH can point to an existing Playwright install; CHROME can select
// another Chromium build. MAGI_SCREENSHOTS is an optional output directory.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {fork} = require('node:child_process');
const {randomBytes} = require('node:crypto');
const {once} = require('node:events');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const profile = require('../desktop/environment.cjs');
const expected = {
  en: ['Monitor', 'Operations Room', 'Asuka’s Gear Bay', 'Unit-02 Entry Plug', 'Asuka'],
  ja: ['監視', '作戦監視室', 'アスカ装備庫', 'エヴァ2号機・エントリープラグ', 'アスカ'],
  'zh-CN': ['监考', '监考室', '明日香装备库', '二号机驾驶舱', '明日香']
};
const tags={en:'en',ja:'ja','zh-CN':'zh-Hans-CN'};
async function run() {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'magi-locale-ui-'));
  const key=randomBytes(32).toString('hex');
  const worker=fork(path.resolve(__dirname,'../core/server.js'),[],{cwd:dir,
    env:{HOME:dir,USERPROFILE:dir,XDG_CONFIG_HOME:dir,APPDATA:dir,LOCALAPPDATA:dir,
      SystemRoot:process.env.SystemRoot || '',...profile(dir,true),AGENT_STANDUP_CHILD:'1',MAGI_SESSION:key,PORT:'0'},
    stdio:['ignore','ignore','inherit','ipc']});
  let browser;
  try {
    const [msg]=await once(worker,'message',{signal:AbortSignal.timeout(15000)});
    const site='http://127.0.0.1:'+msg.port;
    browser=await chromium.launch({executablePath:process.env.CHROME || undefined,
      headless:true,args:['--disable-background-networking','--disable-dev-shm-usage','--disable-gpu']});
    const errors=[], calls=[];
    async function newPage(locale) {
      const p=await browser.newPage({locale,viewport:{width:1250,height:830},reducedMotion:'reduce',serviceWorkers:'block'});
      p.setDefaultTimeout(7500);
      p.on('pageerror',e=>errors.push(e.message));
      await p.route('**/*',route=>{
        const req=route.request(),u=new URL(req.url());
        if (u.origin!==site) return route.abort();
        if (['/api/translate','/api/warm'].includes(u.pathname)) calls.push(u.pathname);
        return route.continue({headers:{...req.headers(),'x-magi-session':key}});
      });
      return p;
    }
    async function ready(p,code) {
      try { await p.waitForFunction(v=>document.documentElement.lang===v&&document.getElementById('langSel').options.length>2,tags[code]); }
      catch(e) { throw Error('Expected '+code+'; state '+JSON.stringify(await p.evaluate(()=>({tag:document.documentElement.lang,system:[navigator.language,...navigator.languages],saved:window.SAVED_PREFS?.lang,chosen:window.SAVED_PREFS?.langChosen,errors:typeof ERRS!=='undefined'?[...ERRS.seen]:[]})))+'; '+e.message); }
      await p.waitForFunction(x=>document.querySelector('#viewSeg [data-v=monitor] strong')?.textContent===x,expected[code][0]);
      assert.equal(await p.locator('#ak-wall .m-label b').textContent(),expected[code][1]);
    }
    async function choose(p,code) {
      if(!await p.locator('#menu').isVisible())await p.locator('#bMenu').click();
      const select=p.locator('#langSel');
      if(!await select.isVisible())await p.locator('#menu h4[data-en="Language"]').click();
      await select.selectOption(code);
    }
    async function closeMenu(p) { if(await p.locator('#menu').isVisible()) await p.locator('#bMenu').click(); }
    async function shot(p,name) { if(process.env.MAGI_SCREENSHOTS){fs.mkdirSync(process.env.MAGI_SCREENSHOTS,{recursive:true});await p.screenshot({path:path.join(process.env.MAGI_SCREENSHOTS,name+'.png')});} }
    const p=await newPage('it-IT'); await p.goto(site); await ready(p,'en');
    assert.equal(await p.locator('#langSel').inputValue(),'auto');
    assert.equal(await p.evaluate(()=>MagiI18n.systemLocale(['it-IT','ja-JP'],'en-US')),'ja');
    for(const code of ['en','ja','zh-CN']) {
      await choose(p,code); await ready(p,code); await closeMenu(p);
      if(await p.locator('#m-exit').isVisible())await p.locator('#m-exit').click();
      await p.locator('#m-sim').click(); await p.locator('#ak-cards .ak-camera').nth(5).waitFor();
      await shot(p,code+'-monitor');
      await p.locator('#m-gear').click();
      assert.equal(await p.locator('#ak-wardrobe h2').innerText(),expected[code][2]);
      const plug=p.locator('[data-cat=scenes] [data-val=plug]');
      assert.equal((await plug.innerText()).trim(),expected[code][3]);
      await plug.click();
      assert.equal(await plug.getAttribute('aria-pressed'),'true');
      await shot(p,code+'-gear');
      await p.locator('.ak-confirm').click();
      await p.setViewportSize({width:620,height:550});
      const overflow=await p.evaluate(()=>['body','header','#ak-wall','.ak-tools','#m-rail'].filter(s=>{
        const e=document.querySelector(s);return e.scrollWidth-e.clientWidth>1;
      })); assert.deepEqual(overflow,[],code+' layout at desktop minimum');
      await p.setViewportSize({width:1250,height:830});
      await p.locator('#m-exit').click();
      await p.reload(); await ready(p,code);
      assert.equal(await p.locator('#langSel').inputValue(),code);
      console.log('PASS',code,'Settings, simulation, six scenes, wardrobe save, narrow layout, reload');
    }
    // Refresh open interfaces without rebuilding the character/changing focus.
    await p.locator('#m-sim').click(); await p.locator('.m-density button').last().click();
    await p.locator('#m-gear').click(); const opt=p.locator('[data-cat=scenes] [data-val=plug]');
    await opt.click(); await opt.focus();
    await p.evaluate(()=>setLang('ja',true)); await ready(p,'ja');
    assert.equal(await opt.getAttribute('aria-pressed'),'true');
    assert.equal(await opt.evaluate(e=>e===document.activeElement),true);
    assert.equal(await p.locator('#ak-wall').getAttribute('data-size'),'1');
    assert.ok(await p.locator('.ak-close svg').count());
    await p.keyboard.press('Escape');
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('cc.prefs')).lang==='ja');
    await p.waitForFunction(async()=>{const r=await fetch('/api/prefs');return (await r.json()).lang==='ja';});
    const second=await newPage('en-US'); await second.goto(site+'/?demo=1&at=5'); await ready(second,'ja');
    await second.locator('[data-v=call]').click();
    await second.waitForFunction(()=>S.demo&&S.events.some(e=>e.textL10n));
    for(const code of ['ja','en','zh-CN']) {
      await choose(second,code);await ready(second,code);await closeMenu(second);
      assert.equal(await second.evaluate(()=>S.agents.main.name),expected[code][4]);
      const [raw,shown,localized]=await second.evaluate(()=>{const e=S.events.find(x=>x.textL10n);return [e.text,baseText(e,2000),e.textL10n[prefs.lang]]});
      assert.equal(shown,localized||raw);
      for(const v of ['tree','board','call'])await second.locator('[data-v='+v+']').click();
      const caption=await second.evaluate(()=>{const e=S.events[S.idx];return [e.textL10n?pieces(spoken(e))[0]:null,document.querySelector('#t-'+e.agent+' .bubble').textContent];});
      if(caption[0])assert.ok(caption[1].includes(caption[0]),code+' current recorded subtitle');
      await shot(second,code+'-call');
    }
    await choose(second,'auto');await ready(second,'en');
    assert.equal(await second.locator('#langSel').inputValue(),'auto');
    await second.waitForFunction(async()=>{const r=await fetch('/api/prefs');return (await r.json()).langChosen===false;});
    const japanese=await newPage('ja-JP');await japanese.goto(site);await ready(japanese,'ja');
    const chinese=await newPage('zh-Hans-CN');await chinese.goto(site);await ready(chinese,'zh-CN');
    assert.deepEqual(errors,[]);assert.deepEqual(calls,[]);
    console.log('PASS selected language survives a new browser, system locale follows new browser, real demo, no translation requests or JS errors');
  } finally {
    if(browser)await browser.close();
    if(worker.connected){const exited=once(worker,'exit');worker.disconnect();await exited;}
    fs.rmSync(dir,{recursive:true,force:true});
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
