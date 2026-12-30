'use strict';
// Run against the test build with NODE_PATH set to a directory containing Playwright.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = new URL(process.env.SITE || 'http://127.0.0.1:14749').origin;
const store = 'asuka.school.1';
const scenes = ['nerv', 'front', 'school', 'plug', 'ramen', 'beach'];
const outfit = {hats:'berry', outfits:'mint', acc:'stars', props:'cat'};
const original = {hats:'grad', outfits:'sailor', acc:'bow', props:'plant'};
const rows = Array.from({length:6}, (_,i) => ({
  proj:'_codex', id:'qa-scene-' + i, title:'场景测试 ' + i, state:'working',
  asked:Date.now()-180000+i*1000, mtime:Date.now()-12000,
  asuka:{kind:'write', task:'build', at:Date.now()-200}
}));

// Frozen v1 ID calculation. Seed before any application script runs, once per context.
function legacyID(row) {
  const key = JSON.stringify([row.proj, row.id, 'main']);
  function hash(s) {
    let x = 2166136261;
    for (let i=0; i<s.length; i++) x = Math.imul(x^s.charCodeAt(i), 16777619);
    x ^= x>>>16; x = Math.imul(x,0x7feb352d); x ^= x>>>15;
    return (x>>>0).toString(36);
  }
  return hash('a'+key)+'-'+hash('b'+key);
}
const firstID = legacyID(rows[0]);

async function test(page) {
  const errors = [];
  page.setDefaultTimeout(8000);
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('response',r=>{
    if (r.status() >= 400 && r.url().startsWith(base+'/asuka/')) errors.push(r.status()+' '+r.url());
  });
  await page.route('**/*', route=>{
    const req=route.request(), url=new URL(req.url()), path=url.pathname;
    if (!/^https?:$/.test(url.protocol)) return route.continue();
    if (url.origin!==base) return route.abort();
    if (req.method()!=='GET') return route.fulfill({json:{ok:true}});
    if (path==='/api/board') return route.fulfill({json:rows});
    if (path==='/api/prefs.js') return route.fulfill({
      contentType:'text/javascript',
      body:'window.SAVED_PREFS={lang:"zh-CN",voice:false,notify:false,notifyChosen:true,charPack:"none",usageAsked:true,updateAsked:true};'
    });
    if (path==='/api/session' && url.searchParams.get('proj')==='_demo') return route.continue();
    if (path.startsWith('/api/')) {
      const mock={'/api/sessions':[], '/api/projects':[], '/api/packs':[], '/api/characters':{chars:[]}, '/api/missing':[], '/api/health':{claude:null}};
      return route.fulfill({json:mock[path]||{}});
    }
    return route.continue();
  });
  await page.addInitScript(({store,initial})=>{
    if (!sessionStorage.getItem('qa-seeded')) {
      localStorage.setItem(store, JSON.stringify(initial));
      sessionStorage.setItem('qa-seeded','1');
    }
  }, {store,initial:{[firstID]:{group:'main', manual:true, kit:outfit, base:original}}});

  const cards=page.locator('#ak-cards .ak-camera');
  const card=cards.filter({hasText:rows[0].title});
  const fit=page.locator('#ak-fit .ak-rig');
  const modal=page.locator('#ak-wardrobe');
  const chooser=modal.locator('[data-cat=scenes] button[data-val]');
  const sceneButton=id=>modal.locator('[data-cat=scenes] button[data-val="'+id+'"]');
  const pose=id=>modal.locator('.ak-actions button[data-val="'+id+'"]').click();
  const open=()=>card.locator('.ak-dress').click();
  const storage=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)), store);
  const snapshot=()=>cards.locator('.ak-rig').evaluateAll(els=>els.map(svg=>({
    scene:svg.dataset.scene,
    parts:Object.fromEntries([...svg.querySelectorAll('[data-part]')].filter(n=>n.dataset.part!=='scenes')
      .map(n=>[n.dataset.part,n.getAttribute('href').replace('#ak-'+n.dataset.part+'-','')]))
  })));
  await page.goto(base+'/?view=monitor&demo=1&at=1',{waitUntil:'domcontentloaded'});
  await cards.nth(5).waitFor();
  const before=await snapshot();
  assert.equal(before.length,rows.length);
  assert.deepEqual(before[0].parts,outfit,'legacy outfit changed on first paint');
  assert.ok(before.every(s=>scenes.includes(s.scene)),'missing or unknown initial scene');
  await page.waitForFunction(({store,firstID})=>{
    const user=JSON.parse(localStorage.getItem(store))[firstID];
    return user?.kit?.scenes && user?.base?.scenes;
  }, {store,firstID});
  const migrated=(await storage())[firstID];
  assert.equal(migrated.manual,true);
  assert.deepEqual(migrated.kit,{...outfit,scenes:before[0].scene});
  assert.ok(scenes.includes(migrated.base.scenes));
  assert.deepEqual(migrated.base,{...original,scenes:migrated.base.scenes});

  await open();
  assert.deepEqual(new Set(await chooser.evaluateAll(bs=>bs.map(b=>b.dataset.val))),new Set(scenes));
  await pose('normal');
  const frames=new Set(), decoded=new Set();
  for (const id of scenes) {
    await sceneButton(id).click();
    assert.equal(await sceneButton(id).getAttribute('aria-pressed'),'true');
    assert.equal(await fit.getAttribute('data-scene'),id);
    assert.equal(await fit.getAttribute('data-mood'),'normal');
    const images=await page.evaluate(async ()=>{
      const nodes=document.querySelectorAll('#ak-library image, #ak-fit image, #ak-wardrobe [data-cat=scenes] img');
      const urls=[...new Set([...nodes].map(n=>n.getAttribute('href')||n.getAttribute('src')).filter(Boolean))];
      await Promise.all(urls.map(async url=>{
        const image=new Image(); image.src=url;
        try {await image.decode()} catch {throw Error('Cannot decode '+url.slice(0,160))}
      }));
      return urls;
    });
    for (const url of images) decoded.add(url);
    // Same model, pose and outfit throughout. Compare pixels, not only the selector state.
    frames.add((await fit.screenshot({animations:'disabled'})).toString('base64'));
  }
  assert.equal(frames.size,6,'two scenes produced identical frames');
  const backgrounds=[...decoded].filter(url=>!/^\/asuka\/art\/(?:lead-desk|lead-hands|school|smile|angry|nap|tsun)\.webp$/.test(new URL(url,base).pathname));
  assert.ok(backgrounds.length>=6,'scene images not found');
  const selected=scenes.find(id=>id!==before[0].scene);
  await sceneButton(selected).click();
  for (const mood of ['angry','tilt','tsun','nap','work','wink']) {
    await pose(mood);
    assert.equal(await fit.getAttribute('data-mood'),mood);
    assert.equal(await fit.getAttribute('data-scene'),selected);
  }
  await page.keyboard.press('Escape');
  await modal.waitFor({state:'hidden'});
  assert.deepEqual(await snapshot(),before,'preview leaked into cards');
  assert.deepEqual((await storage())[firstID],migrated,'cancel wrote to storage');

  await open();
  await sceneButton(selected).click();
  await modal.locator('.ak-confirm').click();
  await modal.waitFor({state:'hidden'});
  const expected=structuredClone(before);
  expected[0].scene=selected;
  assert.deepEqual(await snapshot(),expected,'a scene edit altered clothes or another session');
  const saved=(await storage())[firstID];
  assert.deepEqual(saved.kit,{...outfit,scenes:selected});
  assert.deepEqual(saved.base,migrated.base);
  await page.reload({waitUntil:'domcontentloaded'});
  await cards.nth(5).waitFor();
  assert.deepEqual(await snapshot(),expected,'scene or outfit lost after reload');
  await open();
  assert.equal(await sceneButton(selected).getAttribute('aria-pressed'),'true');
  await modal.locator('[data-cat=hats] button[data-val=cat]').click();
  assert.equal(await fit.getAttribute('data-scene'),selected);
  await modal.locator('.ak-confirm').click();
  await modal.waitFor({state:'hidden'});
  expected[0].parts.hats='cat';
  assert.deepEqual(await snapshot(),expected,'changing a hat reset the background');
  assert.deepEqual(errors,[]);
  console.log('PASS: legacy migration, '+frames.size+' distinct scenes, '+decoded.size+' decoded images, poses, cancel, isolated save, reload and hat edit');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--disable-background-networking','--disable-extensions']});
  try {
    const page=await browser.newPage({viewport:{width:1152,height:846},locale:'zh-CN',serviceWorkers:'block',reducedMotion:'reduce'});
    await test(page);
  } finally { await browser.close() }
})().catch(e=>{ console.error(e); process.exitCode=1 });
