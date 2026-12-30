(() => {
  const byId=id=>document.getElementById(id);
  const t=(key)=>window.MagiI18n.t(key);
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
  const wardrobeLabel=document.createElement('span');
  wardrobeAction.replaceChildren(wardrobeLabel,byId('charNow'));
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
  function describe(el,key) {
    if (!el) return;
    const label=t(key);
    el.title=label;
    el.setAttribute('aria-label',label);
  }
  function localize() {
    wardrobeLabel.textContent=t('avatar.wardrobe');
    describe(wardrobeAction,'avatar.wardrobe');
    describe(gear,'controls.openWardrobe');
    gear.querySelector('strong').textContent=t('controls.gear');
    for (const b of nav) {
      const key='controls.nav.'+b.dataset.v;
      // English technical sublabels recall the NERV operations-console design;
      // the visible context label and accessible name use the selected language.
      b.querySelector('strong').textContent=t(key);
      describe(b,key);
    }
    byId('m-rail').setAttribute('aria-label',t('controls.navigation'));
    byId('m-watch').querySelector('b').textContent=t('controls.local');
    byId('m-watch').title=t('controls.localTime');
    byId('m-exercise').querySelector('span').textContent=t('controls.exercise');
    for (const [id,key] of Object.entries({bLog:'activityLog',bMenu:'settings',bMute:'sound',bPlay:'playPause'}))describe(byId(id),'controls.'+key);
  }
  localize();
  window.addEventListener('magi-localechange',()=>queueMicrotask(localize));
  const mark=document.createElement('div');
  mark.className='m-about';
  mark.innerHTML='<span>ASUKA MAGI</span> &nbsp; / &nbsp; VER. 1.0.2';
  byId('menu').append(mark);
})();
