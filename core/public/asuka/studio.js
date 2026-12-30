(()=>{

 'use strict';
 const A=window.AsukaArt, local=!!window.AKPreview, $=s=>document.querySelector(s);
 const {cats,labels,faces,glyph,hash}=A;
 const keyOf=(r,id='main')=>JSON.stringify([r?.proj||'',r?.id||'standby',String(id)]);
 const storeKey=local?'asuka.school.preview.1':'asuka.school.1';
 const asId=k=>hash('a'+k).toString(36)+'-'+hash('b'+k).toString(36);
 const parse=()=>{try{const d=JSON.parse(localStorage.getItem(storeKey));return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return {}}};
 let book=parse(),hasWrite=false,writeTimer;
 function flush(){
  clearTimeout(writeTimer);if(!hasWrite)return true;
  try{
   const ks=Object.keys(book);if(ks.length>1800)for(const k of ks.filter(k=>!book[k]?.manual).slice(0,ks.length-1500))delete book[k];
   localStorage.setItem(storeKey,JSON.stringify(book));hasWrite=false;return true;
  }catch{return false}
 }
 const remember=()=>{hasWrite=true;clearTimeout(writeTimer);writeTimer=setTimeout(flush,250)};
 const clothes=cats.filter(c=>c!=='scenes');
 const wardrobeId=k=>clothes.map(c=>k?.[c]||'none').join('|');
 const signature=k=>cats.map(c=>k?.[c]||'none').join('|');
 const valid=k=>k&&clothes.every(c=>A[c].some(t=>t.id===k[c]));
 const isScene=id=>A.scenes.some(x=>x.id===id);
 const groupOf=id=>id.endsWith('"main"]')?'main':asId(id.slice(0,id.lastIndexOf(',')));
 // Balance new backgrounds inside a call or across the wall, without reshuffling saved choices.
 function assignScene(id,random=false){
   const series=A.scenes.map(x=>x.id);
   if(random)return series[Math.floor(Math.random()*series.length)];
   const counts=Object.fromEntries(series.map(s=>[s,0])),group=groupOf(id);
   for(const p of Object.values(book))if(group===p?.group&&isScene(p.kit?.scenes))counts[p.kit.scenes]++;
   const low=Math.min(...Object.values(counts));
   return series.find(s=>counts[s]===low);
 }
 function pick(id,random=false){
  const h=hash(id+(random?String(Math.random()):'')),group=groupOf(id);
  const used=new Set(),parts={};
  for(const p of Object.values(book)){
   if(!valid(p?.kit))continue;
   used.add(wardrobeId(p.kit));if(group===p.group){for (const c of clothes){const v=c+p.kit[c];parts[v]=(parts[v]||0)+1}}
  }
  let best=null,bestCost=Infinity;
  for(let i=0;i<180;i++){
   let n=hash(h+'.'+i);
   const k={};
   for(const c of clothes){k[c]=A[c][n%A[c].length].id;n=Math.floor(n/A[c].length)}
   if(used.has(wardrobeId(k)))continue;
   const cost=clothes.reduce((cost,c,i)=>cost+(parts[c+k[c]]||0)*[5,2,1,.6][i],0)+(k.hats==='none'?0.35:0)+(k.acc==='none'?0.29:0)+(k.outfits==='none'?0.25:0)+(k.props==='none'?0.28:0);
   if(cost<bestCost){best=k;bestCost=cost}if(!cost)break;
  }
  const kit=best||Object.fromEntries(clothes.map(c=>[c,A[c][hash(id+c)%A[c].length].id]));
  kit.scenes=assignScene(id,random);
  return {group,kit,base:{...kit}};
 }
 function profile(k){
  const key=asId(k);
  if(!valid(book[key]?.kit)||!valid(book[key]?.base)){book[key]=pick(k);remember()}
  const p=book[key];
  if(!isScene(p.kit.scenes)||!isScene(p.base.scenes)){
    const scene=isScene(p.base.scenes)?p.base.scenes:isScene(p.kit.scenes)?p.kit.scenes:assignScene(k);
    if(!isScene(p.kit.scenes))p.kit.scenes=scene;
    p.base.scenes=scene;remember();
  }
  return p;
 }
 const fNames={say:'正在回复',error:'上一步出错',search:'搜索资料',read:'阅读文件',test:'运行测试',write:'修改文件',run:'执行工具',draw:'绘制图像',plan:'整理计划',delegate:'协调子代理',ask:'发起提问',done:'已回复',stop:'已中止',start:'接到新任务'};
 const taskNames={debug:'排查问题',review:'检查结果',creative:'创作中',search:'查找资料',test:'验证结果',build:'编写实现',praise:'收到表扬',question:'分析问题',break:'暂停休息'};
 function intent(s){
  const t=String(s||'').slice(0,260);
  return /报错|调试|修复|失败|debug|bug\b|error|fix\b/i.test(t)?'debug':
   /绘画|画图|设计|绘制|插画|动画|换装|表情|头像|配饰|avatar|animat|illustrat/i.test(t)?'creative':
   /审查|核查|检查|评审|review/i.test(t)?'review':
   /调研|检索|搜索|查找|文献|找一下|research|search|look up/i.test(t)?'search':
   /测试|验证|评测|test|eval/i.test(t)?'test':
   /谢谢|厉害|太棒|感谢|好棒|赞|可爱|thank/i.test(t)?'praise':
   /睡觉|休息|晚安|take a break/i.test(t)?'break':
   /[?？]|怎么|为什么|什么|能不能|如何|why |how /i.test(t)?'question':
   /搭建|实现|增加|编写|部署|代码|安装|build|create|implement|code/i.test(t)?'build':'';
 }
 const tasks=new Map();
 function event(e){
   if(!S.cur||!(e.kind==='user'||e.kind==='order'))return;
   const k=keyOf(S.cur,e.kind==='user'?'main':e.to);
   tasks.set(k,{task:intent(e.text),at:e.ts||0});
   if(tasks.size>800)tasks.delete(tasks.keys().next().value);
 }
 const taskFaces={debug:'angry',review:'tilt',creative:'wink',search:'tilt',test:'normal',praise:'tsun',question:'tilt',break:'nap',build:'normal'};
 function emotion(r,now=Date.now()){
  const q=r.asuka||{},age=Math.max(0,now-(+r.mtime||now)),ta=now-(+q.at||0),fresh=ta<28000,just=ta<6300;
  const ask=r.state==='blocked'||(r.state==='working'&&q.waiting&&ta<1800000);
  const ev=tasks.get(keyOf(r)),kind=q.kind||'',task=(ev&&ev.at>=(q.taskAt||0)&&ev.task)||q.task||intent(r.title),busy=['working','waiting'].includes(r.state);
  const speak=kind==='say'&&just&&!r.done&&!ask;
  const state=r.done?'done':ask?'blocked':r.state==='turn'?'turn':busy?'working':'idle';
  let mood='normal', caption='',typing=false;
  if(state==='done'||state==='idle'){mood='nap';caption=state==='done'?'已收起':'暂时空闲'}
  else if(ask){mood='tilt';caption='等你确认'}
  else if((kind==='error'&&fresh)||r.gave||kind==='stop'&&fresh){mood='angry';caption=kind==='stop'?'已中止':'上一步出错'}
  else if(speak){mood='talk';caption='正在回复'}
  else if(state==='turn'){
   mood=task==='break'?'nap':task==='praise'?'tsun':age<45000?'happy':age<300000?'tsun':'nap';
   caption=kind==='stop'?'已中止':age<45000?'刚刚完成':'等你继续';
  }else{
   typing=true;
   const moves={draw:'wink',plan:'tilt',read:'tilt',search:'tilt',ask:'tilt',delegate:'normal',write:'normal',run:'normal',test:'normal'};
   mood=taskFaces[task]||'normal';
   if(fresh&&moves[kind]&&(just||!task))mood=moves[kind];
   if(r.state==='waiting'){mood='tilt';typing=false}
   if(mood==='nap')typing=false;
   caption=(r.state==='waiting'?'等待子代理':fresh&&fNames[kind]||taskNames[task]||'处理中');
  }
  // A resting pose can also be a reaction to a task. Use activity for the lights.
  const lightsOut=!busy&&!ask&&!speak&&!(r.subActive>0)&&['idle','turn','done'].includes(state);
  return {mood,caption,typing,speak,state,lightsOut};
 }
 const OBS=new IntersectionObserver(entries=>{for(const e of entries)e.target.classList.toggle('ak-off',!e.isIntersecting)},{rootMargin:'90px'});
 const RO=new ResizeObserver(es=>{for(const e of es){const r=e.contentRect;e.target.classList.toggle('ak-wide',r.height>0&&r.width/r.height>1.5)}});
 const attach=el=>{if(!el)return;RO.observe(el);OBS.observe(el)};
 const detach=el=>{if(el){RO.unobserve(el);OBS.unobserve(el)}};
 const watched=new Map(),badUntil=new Map();
 let practice=false,latest=[],syncAt=0,failed=false,openEdit=null,filter='all',reorder='',hasRows=false;
 const cards=new Map(),active=()=>local||document.body.classList.contains('ak-monitor');
 const enabled=()=>true;
 const same=(r,s)=>r&&s&&s.proj===r.proj&&s.id===r.id;
 const visibleTitle=r=>!r.title||/^[a-f0-9]{8}-[0-9a-f-]{27}$/i.test(r.title)?'未命名会话':r.title;
 const actionFor=(id,t)=>{
   const speaker=t.classList.contains('speaking');
   const status=t.classList, now=Date.now(),cur=latest.find(r=>same(r,S.cur))||S.rows?.find(r=>same(r,S.cur));
   const term=S.term?.[id]?.at(-1),name=(term?.tool?.name||'')+' '+(term?.tool?.d?.kind||'');
   const error=(badUntil.get(keyOf(S.cur,id))||0)>now||(term?.err&&now-(+term.end||0)<15000);
   const working=status.contains('working');
   if(speaker)return {mood:'talk',typing:working};
   if(error||status.contains('stalled'))return {mood:'angry',typing:working};
   if(status.contains('blocked')||status.contains('waiting'))return {mood:'tilt',typing:false};
   if(id==='main'&&cur&&!S.demo&&S.live){
     const sig=emotion(cur);
     // The live tile can receive a new task before the next board refresh.
     if(!working||!sig.lightsOut)return {...sig,speak:false,mood:sig.mood==='talk'?'normal':sig.mood,typing:working&&sig.mood!=='nap'};
   }
   if(status.contains('done'))return {mood:'happy',typing:false,lightsOut:true};
   if(!working)return {mood:(!S.demo&&now-(S.lastAct?.[id]||now)>300000)?'nap':'normal',lightsOut:true};
   const who=S.agents[id], task=tasks.get(keyOf(S.cur,id))?.task||intent((S.act?.[id]||'')+' '+(who?.role||'')+' '+(who?.type||''));
   const mood=/search|grep|read|web|plan/i.test(name)?'tilt':/imagegen|draw/i.test(name)?'wink':taskFaces[task]||'normal';
   return {mood,typing:true};
 };
 function updateCall(){
  if(local||active()||document.hidden||!enabled()||!S.cur||document.body.classList.contains('tree'))return;
  for(const [tile,meta] of watched){
    if(!tile.isConnected){detach(meta.svg);watched.delete(tile);continue}
    if(tile.style.display==='none')continue;
    motion(meta.svg,actionFor(meta.id,tile));
    meta.svg.classList.toggle('ak-lid',!!prefs.customLaptop);
  }
  const cam=$('#pcam .ak-rig');
  if(cam&&S.present){
    const t=document.getElementById('t-'+S.present);
    if(t)motion(cam,actionFor(S.present,t));
    cam.classList.toggle('ak-lid',!!prefs.customLaptop);
  }
 }
 function dressButton(title='换装与场景'){
  const b=document.createElement('button');b.className='ak-dress';b.type='button';b.innerHTML=glyph('dress',17);b.title=title;b.setAttribute('aria-label',title);
  return b;
 }
 // Share the same still portrait across the call, presenter thumbnail and canvas.
 function portrait(p){
  return p.id==='user'&&!p.custom?'/asuka/art/gendo.webp':'';
 }
 function avatar(p,st,uid){
  const src=portrait(p);
  if(src)return `<svg class="ak-commander" viewBox="0 0 100 75" preserveAspectRatio="xMidYMid slice" role="img" aria-label="碇司令"><image href="${src}" width="100" height="75"/></svg>`;
  if(st||p.id==='user'||!enabled()||!S.cur||!S.agents[p.id]||!(/^(?:t|c|ak)/.test(uid))||/^cp\d+_/.test(uid))return '';
  const k=keyOf(S.cur,p.id);return A.render(profile(k).kit,k);
 }
 function mounted(tile,p){
  const svg=tile.querySelector('.ak-rig');if(!svg)return;
  const k=keyOf(S.cur,p.id),b=dressButton(`给${p.name}换装或更换场景`);
  b.onkeydown=e=>e.stopPropagation();
  b.onclick=e=>{e.stopPropagation();edit(k,`${p.name} · ${p.role||'明日香'}`,()=>actionFor(p.id,tile))};
  tile.append(b);watched.set(tile,{id:p.id,k,svg});attach(svg);
 }
 function results(ev){
  if(!ev||!S.cur||S.recomputing)return;
  const k=keyOf(S.cur,ev.agent);
  if(ev.items?.some(i=>i.err||+i.tests?.fail>0))badUntil.set(k,Date.now()+10000);else badUntil.delete(k);
 }


 const states={all:'全部',working:'进行中',blocked:'待确认',turn:'已回复',idle:'空闲',done:'已处理'}, priority=['blocked','working','turn','idle','done'];
 const timeStr=ms=>ms<8000?'刚刚':ms<60000?`${Math.floor(ms/1000)} 秒前`:ms<3600000?`${Math.floor(ms/60000)} 分钟前`:`${Math.floor(ms/3600000)} 小时前`;
 const put=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 const motion=(svg,x)=>A.apply(svg,x.mood,x.typing,x.speak,x.lightsOut);
 const signatureText=kit=>cats.map(c=>A.lookup(c,kit[c]).label).filter(v=>v!=='无').join(' · ');
 function describeScene(c,kit){
   const s=A.lookup('scenes',kit.scenes);
   put(c.place.querySelector('span'),s.label);
   c.place.title=s.label+' · '+s.joke;
   c.dress.title='换装与场景 · '+s.label+'\n明日香说「'+s.joke+'」';
   c.place.style.setProperty('--ev-place',s.color);
 }
 const choose=(k,kit)=>{
  for(const [t,m] of watched)if(m.k===k)A.style(m.svg,kit);
  if(!local&&S.present&&keyOf(S.cur,S.present)===k)A.style($('#pcam .ak-rig'),kit);
  if(cards.has(k)){
    const c=cards.get(k);
    A.style(c.svg,kit);describeScene(c,kit);
  }
 };
 const wardrobe=()=>{
  const el=document.createElement('dialog');el.id='ak-wardrobe';el.setAttribute('aria-labelledby','ak-edit-name');
  el.innerHTML=`<div class="ak-hdr"><div>${glyph('dress',20)}<h2>明日香的更衣室</h2><span id="ak-edit-name"></span></div><button aria-label="关闭" class="ak-close">${glyph('exit',20)}</button></div>
   <div class="ak-columns"><div class="ak-left"><div id="ak-fit"></div>
    <div class="ev-quote" role="status"><b>明日香</b><span></span></div><div class="ak-subheading">动作预览<span>保存后跟随任务</span></div>
   <div class="ak-actions"></div></div>
   <div class="ak-options"></div></div>
   <div class="ak-panel-bottom"><button class="ak-rand">${glyph('shuffle')}随机搭配</button><button class="ak-default">恢复初始</button><span id="ak-edit-tip" role="status"></span><button class="ak-confirm">保存搭配</button></div>`;
  document.body.append(el);
  const btn=(l,key)=>{const b=document.createElement('button');b.textContent=l;b.dataset.val=key;return b};
  for(const [key,val] of Object.entries({auto:'自动',...faces})){
    const b=btn(val,key);b.onclick=()=>{openEdit.mode=key;showFitting()};el.querySelector('.ak-actions').append(b);
  }
  for(const c of ['scenes',...clothes]){
   const div=document.createElement('div');div.dataset.cat=c;div.innerHTML=`<div class="ak-subheading">${labels[c]}<span>${A[c].length} 项</span></div><div class="ak-choices"></div>`;
   for(const v of A[c]){
     const b=btn(v.label,v.id);
     if(c==='scenes'){
       b.innerHTML='<img alt=""><span></span>';
       b.querySelector('img').src=v.image;
       b.querySelector('span').textContent=v.label;
       b.title=v.joke;
     }
     b.onclick=()=>{openEdit.kit[c]=v.id;showFitting(true)};
     div.lastChild.append(b)
   }
   el.querySelector(c==='props'?'.ak-left':'.ak-options').append(div);
  }
  el.querySelector('.ak-close').onclick=()=>el.close();
  el.onclose=()=>{openEdit=null;$('#ak-fit').replaceChildren()};
  el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();el.close()}});
  el.onclick=e=>{if(e.target===el&&e.clientX!==0){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}};
  el.querySelector('.ak-rand').onclick=()=>{openEdit.kit=pick(openEdit.key,true).kit;showFitting(true)};
  el.querySelector('.ak-default').onclick=()=>{openEdit.kit={...profile(openEdit.key).base};showFitting(true)};
  el.querySelector('.ak-confirm').onclick=()=>{
    const {key,kit}=openEdit,p=profile(key);p.kit=kit;p.manual=signature(kit)!==signature(p.base);
    hasWrite=true;const saved=flush();choose(key,kit);
    if(saved)el.close();else $('#ak-edit-tip').textContent='此窗口已应用，浏览器未允许本地存储';
  };
  window.magiFitting(el);
 };
 function fittingPose(){
  if(!openEdit)return;
  const {svg,live,mode}=openEdit;
  if(mode==='auto'){const a=live();A.apply(svg,a.mood,a.typing,a.speak)}
  else A.apply(svg,mode,mode==='work',mode==='talk');
 }
 function showFitting(change=false){
  const {key,kit,svg,mode}=openEdit;
  A.style(svg,kit);
  put($('.ev-quote span'),A.lookup('scenes',kit.scenes).joke);
  if(change&&mode==='auto'&&openEdit.live().mood==='nap')openEdit.mode='normal';
  for(const b of document.querySelectorAll('#ak-wardrobe [data-val]')){
   const group=b.closest('[data-cat]')?.dataset.cat;
   b.setAttribute('aria-pressed',String(b.dataset.val===(group?kit[group]:openEdit.mode)));
  }
  const duplicate=Object.entries(book).some(([k,v])=>k!==asId(key)&&signature(v?.kit)===signature(kit));
  $('#ak-edit-tip').textContent=duplicate?'已有相同搭配':local?'仅保存到离线预览':'只为这位明日香保存';
  fittingPose();
 }
 function edit(key,title,live){
  const p=profile(key),kit={...p.kit},el=$('#ak-wardrobe');
  $('#ak-edit-name').textContent=title;
  $('#ak-fit').innerHTML=A.render(kit,key);
  openEdit={key,kit,live,mode:'auto',svg:$('#ak-fit .ak-rig')};
  showFitting();el.showModal();el.querySelector('.ak-options').scrollTop=0;el.querySelector('.ak-columns').scrollTop=0;el.querySelector('.ak-left').scrollTop=0;
 }
 function create(r){
  const key=keyOf(r),kit=profile(key).kit;
  const el=document.createElement('article');el.className='ak-camera';
  el.innerHTML=`<button class="ak-enter"><div class="ak-frame">${A.render(kit,key)}<span class="ak-chip"><b class="m-channel"></b><i></i><span></span></span><span class="ak-crowd"></span></div>
  <div class="ak-desc"><div class="ak-name"></div><div class="ak-activity"><span></span><div class="ev-place">${glyph('pin',13)}<span></span></div><time></time></div></div></button>`;
  const f=s=>el.querySelector(s),svg=f('.ak-rig');
  const ref={key,r,el,svg,enter:f('.ak-enter'),chip:f('.ak-chip span'),title:f('.ak-name'),crowd:f('.ak-crowd'),activity:f('.ak-activity>span'),place:f('.ev-place'),time:f('time')};
  const button=dressButton();ref.dress=button;el.append(button);describeScene(ref,kit);
  if(!local&&!r.drill){
    const tick=ref.tick=document.createElement('button');tick.className='ak-mark';tick.hidden=true;
    tick.onclick=async()=>{
     if(tick.disabled)return;tick.disabled=true;
     const requested=!ref.r.done;
     try{
       const response=await fetch('/api/done',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({proj:ref.r.proj,id:ref.r.id,on:requested})});
       if(!response.ok)throw Error('mark');
       for(const items of [latest,S.rows,boardAll])if(Array.isArray(items))for(const row of items)if(same(row,ref.r))row.done=requested?1:0;
       render();
     }catch{tick.title='本次操作未成功，请重试';tick.textContent='!'}
     finally{tick.disabled=false}
    };
    el.append(tick);
  }
  const show=()=>edit(ref.key,visibleTitle(ref.r),()=>emotion(ref.r));
  button.onclick=show;ref.enter.onclick=()=>{if(local||ref.r.drill)return show();flush();openSession(ref.r.proj,ref.r.id)};
  cards.set(key,ref);attach(svg);return ref;
 }
 function render(){
  if(!active()||!$('#ak-wall'))return;
  const query=$('#ak-find').value.trim().toLocaleLowerCase(),now=Date.now(),rows=[],totals={};
  for(const r of practice?sampleRows():latest){
   const a=emotion(r,now),s=a.state;
   if(query&&!`${visibleTitle(r)} ${r.dir||''} ${a.caption}`.toLocaleLowerCase().includes(query))continue;
   totals[s]=(totals[s]||0)+1;if(s!=='done')totals.all=(totals.all||0)+1;
   if(filter==='all'?s==='done':filter!==s)continue;
   rows.push({a,r,k:keyOf(r)});
  }
  rows.sort((a,b)=>priority.indexOf(a.a.state)-priority.indexOf(b.a.state)|| (a.a.state==='working'?a.r.asked-b.r.asked:b.r.mtime-a.r.mtime)||a.k.localeCompare(b.k));
  const ids=new Set(rows.map(v=>v.k));
  for(const [k,v]of cards)if(!ids.has(k)){detach(v.svg);v.el.remove();cards.delete(k)}
  const grid=$('#ak-cards');
  rows.forEach(({a,r,k},i)=>{
   const c=cards.get(k)||create(r);
   c.r=r;put(c.el.querySelector(".m-channel"),"CH "+String(i+1).padStart(2,"0"));
   if(grid.children[i]!==c.el)grid.insertBefore(c.el,grid.children[i]||null);
   if(c.el.dataset.state!==a.state)c.el.dataset.state=a.state;
   const title=visibleTitle(r),team=+r.subActive>0?`+${r.subActive} 人`:'';
   if(c.title.textContent!==title){
     put(c.title,title); c.title.title=title;
     c.enter.title=(local||r.drill?'试穿':'进入通话')+' · '+title;
     c.dress.setAttribute('aria-label','换装与场景 · '+title);
   }
   if(c.tick){
    c.tick.hidden=!['turn','idle','done'].includes(a.state);
    if(!c.tick.hidden){
     const undo=a.state==='done', label=undo?'重新打开':'标记为已处理';
     put(c.tick,undo?'↶':'✓');c.tick.title=label;c.tick.setAttribute('aria-label',label+' · '+title);
    }
   }
   c.svg.classList.toggle('ak-lid',!local&&!!prefs.customLaptop);
   put(c.chip,states[a.state]);put(c.activity,a.caption);put(c.crowd,team);
   put(c.time,timeStr(Math.max(0,now-r.mtime)));
   c.time.title='最近活动 '+new Date(r.mtime).toLocaleString('zh-CN');
   const start=r.asked>0&&a.state==='working'?'本轮开始于 '+new Date(r.asked).toLocaleTimeString('zh-CN'):'';
   c.activity.title=[r.ask,start,r.subTotal?'子代理 '+(Number(r.subActive)||0)+' / '+r.subTotal:'',r.dir].filter(Boolean).join(' · ');
   motion(c.svg,a);
  });
  for(const b of document.querySelectorAll('.ak-filters button')){
    b.setAttribute('aria-pressed',String(b.dataset.filter===filter));put(b.querySelector('i'),String(totals[b.dataset.filter]||0));
    b.hidden=b.dataset.filter==='done'&&!totals.done&&filter!=='done';
  }
  $('#ak-empty').hidden=!!rows.length;
  $('#m-sim').hidden=!!rows.length||practice||!hasRows||filter!=='all'||!!query;
  $('#m-exit').hidden=!practice;
  put($('#ak-empty'),!hasRows?(failed?'连接中断，正在重试…':'正在连接本机…'):query?'没有匹配的会话':filter==='all'?'等待本机 Codex 会话，开始任务后会自动接入。':'这里暂时没有会话');
  const sync=$('#ak-sync');sync.classList.toggle('ak-stale',!local&&(failed||now-syncAt>10000));
  put(sync,practice||local||Q.get('demo')?'本地演示':!hasRows?'连接中':failed||now-syncAt>10000?'等待重连':'实时');
 }
 const exercise=[
  ['nerv','cat','varsity','headset','plant','确认雷达上的不明物体','ask','review',12],
  ['front','pilot','mint','none','bear','修复甜甜圈空投坐标','error','debug',9],
  ['school','berry','none','blossom','pencils','设计放学后的社团海报','draw','creative',18],
  ['plug','none','track','mic','duck','检查二号机同步率','test','test',35],
  ['ramen','chef','plum','round','rabbit','整理深夜食堂菜单','done','praise',115],
  ['beach','sail','sailor','stars','cat','提交红海度假申请','done','break',1320]
 ];
 function sampleRows(){
  const now=Date.now();
  return exercise.map(([scenes,hats,outfits,acc,props,title,kind,task,age],i)=>{
    const r={id:'drill-'+i,proj:'_magi_drill',drill:true,title,state:i===5?'idle':i===4?'turn':'working',
      mtime:now-age*1000,asked:now-120000+i*1000,asuka:{kind,task,at:now-500,waiting:i===0}};
    const k=keyOf(r),hashKey=asId(k);
    if(!valid(book[hashKey]?.kit)){
      const kit={hats,outfits,acc,props,scenes};
      book[hashKey]={group:'practice',base:{...kit},kit};
    }
    return r;
  });
 }
 function ingest(rows){
  if(!Array.isArray(rows))return;
  latest=rows;hasRows=true;failed=false;syncAt=Date.now();render();
 }
 function view(v){
  const on=v==='monitor';document.body.classList.toggle('ak-monitor',on);
  if(on){
   if(!local&&S.rows?.length&&!hasRows){latest=S.rows;syncAt=S.rowsAt||0;hasRows=true}
   render();if(!local)poll();
  }else{
   practice=false;for(const c of cards.values())detach(c.svg);
   cards.clear();$('#ak-cards')?.replaceChildren();
   if(v==='call')requestAnimationFrame(()=>{layout();updateCall()});
  }
 }
 let inFlight=false;
 async function poll(){
  if(!active()||local||inFlight||document.hidden||Date.now()-syncAt<2300)return;
  inFlight=true;
  try{const resp=await fetch('/api/board',{cache:'no-store',signal:AbortSignal.timeout(7500)});if(!resp.ok)throw Error('board');ingest(await resp.json())}
  catch{failed=true;render()}finally{inFlight=false}
 }
 function boot(){
  A.prepare();wardrobe();
  const wall=document.createElement('section');wall.id='ak-wall';wall.setAttribute('aria-label','监考');
  wall.innerHTML=`<div class="ak-tools"><div class="ak-nameplate"><div class="m-label"><b>监考室</b><small>CAM GRID</small></div><span id="ak-sync"></span></div><div class="ak-filters" role="group" aria-label="按状态筛选"></div><label class="ak-search">${glyph('find',16)}<input id="ak-find" type="search" placeholder="搜索会话" aria-label="搜索会话"></label><div class="m-density" role="group" aria-label="调整小窗密度"></div></div><div id="ak-scroll"><div id="ak-cards"></div><div id="ak-empty"></div></div>`;
  wall.querySelector('#ak-scroll').insertAdjacentHTML('beforeend','<button hidden id="m-sim">体验六路场景演练</button>');
  wall.querySelector('.ak-tools').insertAdjacentHTML('afterend','<button id="m-exit" hidden>演练数据 · 返回实时监考 ↵</button>');
  (local?$('#ak-sample'):$('#center')).append(wall);
  for(const id of ['m-sim','m-exit','m-exercise']){
    const button=document.getElementById(id);if(!button)continue;
    button.onclick=()=>{
      $('#menu')?.classList.remove('on');
      practice=id!=='m-exit';filter='all';$('#ak-find').value='';
      if(!active())setView('monitor');
      render();$('#ak-scroll').scrollTop=0;
    };
  }
  for(const [k,label]of Object.entries(states)){
   const b=document.createElement('button');b.dataset.filter=k;b.innerHTML=label+' <i>0</i>';
   b.onclick=()=>{filter=k;render();$('#ak-scroll').scrollTop=0};
   $('.ak-filters').append(b);
  }
  const input=$('#ak-find');
  input.oninput=()=>{render();$('#ak-scroll').scrollTop=0};
  input.onkeydown=e=>e.stopPropagation();
  const scale=['适中','紧凑','大窗'];let ix=0;
  try{ix=Math.max(0,scale.indexOf(localStorage.getItem(storeKey+'.size')))}catch{}
  const buttons=[2,0,1].map((index,i)=>{
   const b=document.createElement('button');b.type='button';
   b.setAttribute('aria-label',scale[index]);b.title=scale[index];
   b.innerHTML='<i style="--cells:'+ (i+1)+'">'+('<b></b>').repeat((i+1)**2)+'</i>';
   b.onclick=()=>{ix=index;applySize();try{localStorage.setItem(storeKey+'.size',scale[ix])}catch{}};
   wall.querySelector('.m-density').append(b);return {b,index}
  });
  function applySize(){wall.dataset.size=String(ix);for(const {b,index} of buttons)b.setAttribute('aria-pressed',String(ix===index))}
  applySize();
  addEventListener('pagehide',flush);
  addEventListener('storage',e=>{if(e.key===storeKey&&!hasWrite){book=parse();for(const [k,c] of cards)choose(k,profile(k).kit);for(const m of watched.values())choose(m.k,profile(m.k).kit)}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll();else flush()});
  setInterval(()=>{
   if(document.hidden)return;
   if(active()){render();if(!local&&(!S.live||S.demo||Date.now()-syncAt>5000))poll()}
   else updateCall();
   if(openEdit?.mode==='auto')fittingPose();
  },800);
 }
 function equip(){
  if(active()){
    const first=$('#ak-cards .ak-camera .ak-dress');
    if(first)return first.click();
  }else if(S.cur){
    const k=keyOf(S.cur);
    return edit(k,'明日香 · 当前对话',()=>emotion(latest.find(r=>same(r,S.cur))||S.cur));
  }
  edit(keyOf(null),'明日香 · 预览',()=>({mood:'normal'}));
 }
 function cleanup(){
  watched.forEach(m=>detach(m.svg));watched.clear();
  for(const [k,t] of badUntil)if(t<Date.now())badUntil.delete(k);
 }
 window.AsukaStudio={boot,equip,event,avatar,portrait,mounted,cleanup,view,results,updateCall,ingest,emotion,enabled,profile,keyOf,edit};

})();
