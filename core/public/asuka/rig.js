
(() => {
 'use strict';
 const A=window.AsukaArt, cats=['hats','outfits','acc','props','scenes'];
 const translated=(keys,prefix)=>Object.defineProperties({},Object.fromEntries(keys.map(key=>[key,{enumerable:true,get:()=>window.MagiI18n.t('avatar.'+prefix+'.'+key)}])));
 const labels=translated(cats,'category');
 const faces=translated(['normal','work','talk','angry','tsun','tilt','nap','happy','wink'],'face');
 const url = k=>window.AKfiles?.[k] || `/asuka/art/${k}.webp`;
 const hash=s=>{let x=2166136261;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;return x>>>0};
 const lookup=(c,id)=>A[c].find(x=>x.id===id)||A[c][0];
 const icon={pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',cam:'M3 6h12q1 0 1 1v10q0 1-1 1H3q-1 0-1-1V7q0-1 1-1ZM16 10l6-4v12l-6-4M6 3h6',dress:'M8 3 3 5 1 11l5 2 1-2v10h10V11l1 2 5-2-2-6-5-2a4 4 0 0 1-8 0Z',tiles:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',find:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',shuffle:'M3 6h3q3 0 5 4l2 4q2 4 5 4h3m-4-4 4 4-4 4M3 18h3q2 0 4-3m4-7q2-2 4-2h3m-4-4 4 4-4 4',exit:'M5 5l14 14M19 5 5 19',arrow:'M4 12h16m-6-6 6 6-6 6',close:'M6 6l12 12m0-12L6 18'};
 const glyph=(k,n=17)=>`<svg width="${n}" height="${n}" class="ak-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icon[k]}"/></svg>`;
 const kitId=(c,id)=>`ak-${c}-${lookup(c,id).id}`;
 const src=Object.fromEntries(['lead-hands','lead-desk','school','smile','nap','tsun','angry'].map(k=>[k,url(k)]));
 function prepare(){
  if(document.getElementById('ak-library'))return;
  const symbols=cats.map(c=>A[c].map((v,i)=>`<g id="${kitId(c,v.id)}" stroke-linecap="round" stroke-linejoin="round">${v.svg('ak'+c+i+'_')}</g>`).join('')).join('');
  const poses=['school','smile','nap','tsun','angry'];
  document.body.insertAdjacentHTML('beforeend',`<svg id="ak-library" width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true"><defs>
  ${symbols}${A.effects}
  <radialGradient id="ak-night" cx="50%" cy="74%" r="67%">
   <stop stop-color="#40528b" stop-opacity=".32"/>
   <stop offset=".52" stop-color="#13234e" stop-opacity=".56"/>
   <stop offset="1" stop-color="#040b21" stop-opacity=".83"/>
  </radialGradient>
  ${Object.keys(src).map(k=>`<image id="ak-art-${k}" href="${src[k]}" ${poses.includes(k)?'x="232.5" y="110" width="537.966" height="537.966"':'x="0" y="0" width="1000" height="750"'} />`).join('')}
  <clipPath id="ak-table"><rect y="620" width="1000" height="130"/></clipPath>
  <clipPath id="ak-l"><rect width="500" height="750"/></clipPath>
  <clipPath id="ak-r"><rect x="500" width="500" height="750"/></clipPath>
  <clipPath id="ak-eye1"><rect x="346" y="324" width="133" height="102"/></clipPath>
  <clipPath id="ak-eye2"><rect x="524" y="324" width="120" height="102"/></clipPath>
  <clipPath id="ak-mouth"><ellipse cx="501" cy="454" rx="32" ry="25"/></clipPath>
  <clipPath id="ak-torso"><path d="M330 458H670L690 710H310Z"/></clipPath>
  <clipPath id="ak-hair"><path d="M0 0H1000V770H659L655 546L625 521L562 505L543 498Q503 514 457 498L411 514L370 530L332 585L309 770H0Z"/></clipPath>
  <linearGradient id="ak-arm" x2="0" y2="1"><stop stop-color="#fff6e8"/><stop offset=".62" stop-color="#ffddce"/><stop offset="1" stop-color="#eda68b"/></linearGradient>
  <g id="ak-fold" stroke="#833e32" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" fill="url(#ak-arm)">
   <ellipse cx="503" cy="626" rx="183" ry="17" fill="#883a3336" stroke="none"/>
   <path d="M628 553Q658 552 671 578Q684 608 651 619Q598 631 472 610Q443 623 419 612C404 607 413 586 431 582Q457 569 478 580L553 572Z"/>
   <path d="M359 553Q325 558 330 591Q333 618 373 621L524 614Q558 628 578 615Q590 610 581 601Q579 591 573 589Q571 581 553 578Q530 571 506 584L412 579Z"/>
   <path d="M581 601Q570 596 562 596M573 589L559 587M560 610L572 613M437 587Q456 590 479 586" fill="none" stroke="#cf7e66" stroke-width="3"/>
   <path d="M353 570Q345 573 344 585" fill="none" stroke="white" stroke-width="6"/>
  </g>
  <g id="ak-spark"><path d="M0-27Q4-4 21 0Q4 4 0 27Q-4 4-21 0Q-4-4 0-27" fill="#ffdc67" stroke="#fffbe4" stroke-width="5"/></g>
  </defs></svg>`);
 }
 const wear=(c,k)=>`<use data-part="${c}" href="#${kitId(c,k[c])}"/>`;
 const picture=(k,att='')=>`<use href="#ak-art-${k}" ${att}/>`;
 const clip=(id,cont,cl='')=>`<g clip-path="url(#ak-${id})" class="${cl}"${cl.includes('cimg-talk')?' style="display:none"':''}>${cont}</g>`;
 function render(k,id='',title=window.MagiI18n.t('avatar.name')){
  prepare();
  const seed=hash(id),scene=lookup("scenes",k.scenes);
  return `<svg class="ak-rig" data-scene="${scene.id}" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${window.MagiI18n.t('avatar.name')}" data-mood="normal" style="--ak-d:-${seed%4037}ms;--ak-b:${3850+seed%1372}ms;--ak-e:${3600+seed%3093}ms">
   <g class="ak-background">
    ${wear('scenes',k)}
    <g class="ak-weather"><use href="#ak-fx-${scene.id}"/></g>
    ${wear('props',k)}
   </g>
   <rect class="ak-shade" width="1000" height="750" fill="#040a20" fill-opacity=".42"/>
   <g class="ak-world">
    <g class="ak-breath">
     <g class="ak-body">${clip('torso',picture('school'))}${wear('outfits',k)}</g>
     <g class="ak-pivot"><g class="ak-nod">
     ${clip('hair',picture('school','class="ak-base"')+clip('eye1',picture('smile'),'ak-blink ak-b1')+clip('eye2',picture('smile'),'ak-blink ak-b2')+'<g class="cimg"></g>'+clip('mouth',picture('smile'),'ak-mouth cimg-talk'))}
     ${wear('acc',k)}${wear('hats',k)}
     </g></g>
    </g>
    <g class="ak-hands">${clip('l',picture('lead-hands','class="ak-hand"'))}${clip('r',picture('lead-hands','class="ak-hand ak-right"'))}</g>
    <g class="ak-laptop">${picture('lead-desk')}</g>
   </g>
   ${clip('table','<use class="ak-desk" href="#ak-scenes-'+scene.id+'"/>')}
   <g class="ak-sleep"><use href="#ak-fold"/></g>
   <rect class="ak-shade" width="1000" height="750" fill="url(#ak-night)"/>
   <g class="ak-sleep"><g class="ak-zzz" fill="#566092" stroke="#fff" stroke-width="11" paint-order="stroke" font-family="system-ui,sans-serif" font-weight="900"><text x="700" y="387" font-size="44">z</text><text x="746" y="337" font-size="58">z</text><text x="804" y="271" font-size="73">Z</text></g></g>
   <g class="ak-pop ak-fury"><path d="M744 230Q747 257 719 257M772 227Q769 255 797 254M719 281Q746 279 746 308M797 281Q770 280 770 310" stroke="#fff4df" fill="none" stroke-width="26" stroke-linecap="round"/><path d="M744 230Q747 257 719 257M772 227Q769 255 797 254M719 281Q746 279 746 308M797 281Q770 280 770 310" stroke="#e93a3d" fill="none" stroke-width="14" stroke-linecap="round"/></g>
   <g class="ak-pop ak-question" transform="rotate(10 789 312)"><text x="755" y="313" font-weight="900" font-size="148" fill="#5566bf" stroke="#fff" stroke-width="18" paint-order="stroke" font-family="system-ui">?</text></g>
   <g class="ak-pop ak-shy" fill="#f95573" stroke="#fff3ec" stroke-width="6"><path d="M223 321C143 278 192 233 218 263C248 222 293 276 223 321Z"/><path d="M163 240C117 216 147 189 162 208C177 185 208 208 163 240Z"/></g>
   <g class="ak-pop ak-stars"><use href="#ak-spark" x="206" y="251"/><use href="#ak-spark" x="792" y="368"/><use href="#ak-spark" x="824" y="245"/><use href="#ak-spark" x="195" y="480"/></g>
  </svg>`;
 }
 function style(el,k){
  if(!el)return;
  const scene=lookup('scenes',k.scenes);
  el.dataset.scene=scene.id;
  el.querySelector('.ak-desk').setAttribute('href','#ak-scenes-'+scene.id);
  el.querySelector('.ak-weather use').setAttribute('href','#ak-fx-'+scene.id);
  for(const c of cats)el.querySelector(`[data-part="${c}"]`)?.setAttribute('href','#'+kitId(c,k[c]));
 }
 function apply(el,mood,typing=false,talking=false,lightsOut=false){
  if(!el)return;
  el.classList.toggle('ak-night',lightsOut);
  if(el.dataset.mood!==mood){
    el.dataset.mood=mood;
    const img=({tsun:'tsun',angry:'angry',nap:'nap',happy:'smile'})[mood]||'school';
    el.querySelector('.ak-base').setAttribute('href','#ak-art-'+img);
  }
  el.classList.toggle('ak-type',typing&&mood!=='nap');
  el.classList.toggle('ak-say',talking&&mood!=='nap');
 }
 Object.assign(A,{cats,labels,faces,hash,lookup,glyph,prepare,render,apply,style});
})();
