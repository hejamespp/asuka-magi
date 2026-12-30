(() => {
  const byId=id=>document.getElementById(id);
  const watch=document.querySelector('#m-watch time');
  function tick(){
    if(!document.hidden)watch.textContent=new Date().toTimeString().slice(0,8);
  }
  tick();
  setInterval(tick,1000);
  const gear=byId('m-gear');
  gear.onclick=()=>{byId('menu').classList.remove('on');window.AsukaStudio.equip()};
  const wardrobeAction=byId('charPick');
  wardrobeAction.onclick=gear.onclick;
  wardrobeAction.replaceChildren(Object.assign(document.createElement('span'),{textContent:'明日香装备库'}),byId('charNow'));
  const nav=[...document.querySelectorAll('#viewSeg button')];
  nav.forEach((b,i)=>{
    b.addEventListener('keydown',e=>{
      const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
      if(step){
        e.preventDefault();e.stopPropagation();
        const target=nav[(i+step+nav.length)%nav.length];
        target.focus();target.click();
      }
    });
  });
  for (const [id,label] of Object.entries({bLog:'活动日志',bMenu:'设置',bMute:'声音',bPlay:'播放或暂停', 'm-gear':'明日香装备库'}))byId(id).setAttribute('aria-label',label);
  byId('ak-wall').querySelector('h2')?.setAttribute('aria-label','监考室');
  const mark=document.createElement('div');
  mark.className='m-about';
  mark.innerHTML='<span>ASUKA MAGI</span> &nbsp; / &nbsp; VER. 1.0.1';
  byId('menu').append(mark);
})();
