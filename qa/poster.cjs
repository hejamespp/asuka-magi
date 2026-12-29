'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const base=process.env.SITE || 'http://127.0.0.1:14749';
const output=process.env.MAGI_OUT||'qa';
const kits=[
 ['nerv','cat','varsity','headset','plant','确认雷达上的不明物体','ask','review',12],
 ['front','pilot','mint','none','bear','修复甜甜圈空投坐标','error','debug',9],
 ['school','berry','none','blossom','pencils','设计放学后的社团海报','draw','creative',18],
 ['plug','none','track','mic','duck','检查二号机同步率','test','test',35],
 ['ramen','chef','plum','round','rabbit','整理深夜食堂菜单','done','praise',115],
 ['beach','sail','sailor','stars','cat','提交红海度假申请','done','break',1320]
];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--disable-background-networking','--disable-extensions']});
 try{
  const p=await browser.newPage({viewport:{width:1092,height:782},deviceScaleFactor:1.5,locale:'zh-CN',serviceWorkers:'block'});
  p.setDefaultTimeout(6500);
  let err=[];p.on('pageerror',e=>err.push(e.name));
  const getRows=()=>{const now=Date.now();return kits.map(([scenes,hats,outfits,acc,props,title,kind,task,age],i)=>({id:'eva-test-'+i,proj:'_demo',title,state:i===5?'idle':i===4?'turn':'working',mtime:now-age*1000,asked:now+1000*i-120000,asuka:{kind,task,at:now-900,waiting:i===0}}))};
  await p.route('**/*',r=>{
   const q=r.request(),u=new URL(q.url());
   if(u.origin!==base)return r.abort();
   if(q.method()!=='GET')return r.fulfill({json:{ok:true}});
   if(u.pathname==='/api/board')return r.fulfill({json:getRows()});
   if(u.pathname==='/api/session'&&u.searchParams.get('proj')!=='_demo')return r.fulfill({json:{}});
   if(['/api/sessions','/api/projects'].includes(u.pathname))return r.fulfill({json:[]});
   return r.continue();
  });
  await p.goto(base+'/?view=monitor&demo=1&at=1',{waitUntil:'domcontentloaded'});
  await p.locator('.ak-camera').nth(5).waitFor();
  await p.evaluate(({kits,rows})=>{
    for(const [i,[scenes,hats,outfits,acc,props]] of kits.entries()){
      const pro=AsukaStudio.profile(AsukaStudio.keyOf(rows[i]));
      pro.kit=pro.base={scenes,hats,outfits,acc,props};
    }
    AsukaStudio.ingest([]);AsukaStudio.ingest(rows);
  },{kits,rows:getRows()});
  await p.waitForTimeout(940);
  const cards=p.locator('#ak-cards');
  assert.deepEqual(await cards.locator('.ak-rig').evaluateAll(v=>v.map(n=>n.dataset.scene)),kits.map(k=>k[0]));
  const bounds=await cards.boundingBox();console.log('wall',bounds);
  if(process.argv.includes('--clip')){
    const frames=path.join('cache','reel');fs.mkdirSync(frames,{recursive:true});
    const play=async(i)=>{
      if(i===40)await cards.locator('.ak-dress').nth(3).click();
      const switchSet={40:['plug','wink'],66:['nerv','tilt'],93:['front','angry'],120:['school','tsun'],147:['ramen','happy'],174:['beach','nap']}[i];
      if(switchSet){
        const [place,face]=switchSet;
        await p.locator('[data-cat=scenes] [data-val='+place+']').click();
        await p.locator('.ak-actions [data-val='+face+']').click();
        await p.mouse.move(3,3);
      }
      if(i===204)await p.keyboard.press('Escape');
    };
    let n=0,start=performance.now();
    for(let i=0;i<229;i++){
      await play(i);
      const wait=start+i*1000/15-performance.now();if(wait>0)await p.waitForTimeout(wait);
      await p.screenshot({type:'jpeg',quality:95,path:path.join(frames,String(n++).padStart(3,'0')+'.jpg')});
    }
    console.log('Frames',n,'in',performance.now()-start,'errors',err);assert.deepEqual(err,[]);return;
  }
  await p.screenshot({path:path.join(output,'ASUKA-MAGI.png')});
  await cards.locator('.ak-dress').nth(3).click();
  await p.locator('#ak-wardrobe [data-val=wink]').click();
  await p.waitForTimeout(740);
  await p.mouse.move(3,3);
  await p.screenshot({path:path.join(output,'ASUKA-MAGI-gear.png')});
  for(const [width,height] of [[1050,760],[790,695],[390,815],[960,680],[1440,920]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(120);
    const dims=await p.evaluate(()=>['#ak-wardrobe','.ak-columns','.ak-left','.ak-options','header','body'].map(sel=>{let e=document.querySelector(sel);return [sel,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]}));
    console.log(width,dims.filter(d=>d[1]>0||d[2]>0));
    assert(dims.every(d=>d[1]<2));
  }
  await p.keyboard.press('Escape');
  await p.setViewportSize({width:1050,height:760});await p.locator('[data-v=call]').click();await p.evaluate(()=>{showMoment(5);layout()});
  await p.waitForTimeout(450);await p.screenshot({path:'qa/theme-call.png'});
  for (const v of ['tree','board','monitor']){
   await p.locator('#viewSeg [data-v='+v+']').click();
   await p.waitForTimeout(185);await p.screenshot({path:'qa/view-'+v+'.png'});
  }
  assert.deepEqual(err,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
