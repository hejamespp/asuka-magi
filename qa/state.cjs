
const fs=require('node:fs'),{chromium}=require('playwright'),a=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--disable-background-networking','--disable-extensions']});
 try{
 const p=await b.newPage({viewport:{width:1050,height:760},serviceWorkers:'block'});
 p.setDefaultTimeout(6000);
 let rows=[{id:'qa',proj:'_codex',title:'核对模型',mtime:Date.now(),state:'working'}],err=[],out=0,full=new Set(),mark=0;
 p.on('pageerror',e=>err.push(e.name));
 const addr=process.env.SITE||'http://127.0.0.1:14749';
 await p.route('**/*',async r=>{
 const q=r.request(),u=new URL(q.url());
 if(!/^https?:$/.test(u.protocol))return r.continue();
 if(u.origin!==addr){out++;return r.abort()}
 if(q.method()!=='GET'){if(u.pathname==='/api/done')mark++;return r.fulfill({json:{ok:true}})}
 if(u.pathname==='/api/session'&&!u.searchParams.has('after'))full.add(u.searchParams.get('id'));
 if(u.pathname==='/api/board'&&rows)return r.fulfill({json:rows});
 return r.continue();
 });
 await p.goto(addr+'/?view=monitor&demo=1&at=1',{waitUntil:'domcontentloaded'});
 await p.locator('.ak-camera').first().waitFor();
 let x=await p.evaluate(async()=>{
  const now=Date.now();
  const C=AsukaStudio,r={id:'qa',proj:'_codex',title:'核对模型',mtime:now,asked:now-9000,state:'working'};
  const samples=['error','search','say','draw','write','test','plan','read','stop'].map(kind=>C.emotion({...r,asuka:{at:now,kind}},now).mood);
  const tasks=['谢谢你','排查失败原因','为我设计一张插画','怎么做','晚安','编写代码'].map(title=>C.emotion({...r,title},now).mood);
  const flow=[];for(const [kind,state] of [['write','working'],['error','working'],['say','working'],['done','turn'],['done','idle']]){
   C.ingest([{...r,state,asuka:{kind,at:now}}]);const doc=document.querySelector('#ak-cards .ak-rig');flow.push([doc.dataset.mood,doc.classList.contains('ak-type'),doc.classList.contains('ak-say')]);
  }
  return {samples,tasks,flow};
 });
 console.log(x);
 a.deepEqual(x.samples,['angry','tilt','talk','wink','normal','normal','tilt','tilt','angry']);a.deepEqual(x.tasks,['tsun','angry','wink','tilt','nap','normal']);
 a.deepEqual(x.flow,[['normal',true,false],['angry',false,false],['talk',false,true],['happy',false,false],['nap',false,false]]);
 await p.locator('#ak-cards .ak-camera').first().hover();await p.locator('#ak-cards .ak-mark').click();await p.waitForTimeout(100);console.log('mark',mark);await p.locator('[data-filter=done]').click();await p.locator('#ak-cards .ak-camera').first().hover();await p.locator('#ak-cards .ak-mark').click();await p.waitForTimeout(100);console.log('mark',mark);a.equal(mark,2);
 await p.locator('[data-v=call]').click();
 await p.evaluate(()=>{clearSpeaking();hidePresent();layout();S.status.main='working';S.act.main="写代码";paintStates();setFocus('main');startTalk('main','测试','')});
 await p.waitForTimeout(250);
 const data=await p.evaluate(async()=>{
  const svg=document.querySelector('#t-main .ak-rig'),hands=svg.querySelectorAll('.ak-hand'),lip=svg.querySelector('.cimg-talk');
  const sets=[new Set(),new Set(),new Set()];
  for(let i=0;i<30;i++){
    await new Promise(r=>setTimeout(r,43));sets[0].add(getComputedStyle(lip).display);
    sets[1].add(getComputedStyle(hands[0]).transform);sets[2].add(getComputedStyle(svg.querySelector('.ak-nod')).transform);
  }
  stopTalk('main');return {ticks:sets.map(s=>s.size),mouthClosed:getComputedStyle(lip).display==='none'};
 });
 console.log(data);a(data.mouthClosed&&data.ticks[0]===2&&data.ticks[1]>2&&data.ticks[2]>2);
 console.log('external',out,'non-delta sessions',full.size,'errors',err);a(!err.length&&out===0&&full.size===1);
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,520));process.exitCode=1})

