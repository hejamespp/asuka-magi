// The only coordinates shared by all six sets are the wrists (y=620)
// and the shelf under each small collectible. Artwork is reused via SVG <use>.
(() => {
 'use strict';
 const A=window.AsukaArt;
 const scenes=[
  ['nerv','avatar.scene.nerv','avatar.joke.nerv','#6ef2cd','#44475f','#242a42'],
  ['front','avatar.scene.front','avatar.joke.front','#ffbe61','#737089','#3a374d'],
  ['school','avatar.scene.school','avatar.joke.school','#ffb2c7','#ffe0a6','#e69660'],
  ['plug','avatar.scene.plug','avatar.joke.plug','#ff8171','#f15a43','#991e38'],
  ['ramen','avatar.scene.ramen','avatar.joke.ramen','#ffab61','#f4ad63','#a64a3e'],
  ['beach','avatar.scene.beach','avatar.joke.beach','#66e6f3','#fdd590','#e98e5d']
 ];
 const artUrl=id=>window.AKfiles?.['scene-'+id]||'/asuka/art/scene-'+id+'.webp';
 const outline='#302439';
 const path=(d,f,s='none',w=4)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const rect=(x,y,w,h,r,f,s='none',sw=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const dot=(x,y,r,f,s='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="4"/>`;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const mirror=x=>x+'<g transform="translate(1000 0) scale(-1 1)">'+x+'</g>';
 function keyboard(accent,tech){
   const shell=tech?'#49475c':'#ffb2a9',key=tech?'#858fa8':'#fff8e8';
   // Flat keycaps sit just under the hands and stay legible on small monitors.
   return path('M245 640H755L772 700Q774 712 760 712H240Q226 712 228 700Z','#30152c44')
    +path('M252 623H748L765 688V695Q765 704 755 704H245Q235 704 235 695V688Z',tech?'#27273e':'#a87067',outline)
    +path('M255 617Q249 617 247 625L235 683Q233 693 244 693H756Q767 693 765 683L753 625Q751 617 745 617Z',shell,outline)
    +repeat(3,r=>`<g transform="translate(${260-r*4} ${624+r*21}) scale(${1+r*.017} 1)">`+repeat(15,i=>{
      if(r===2&&i>4&&i<10)return '';
      const fill=(r===2&&i===4)?'#fff2cf':(i===0||i===14||r===1&&i===13)?accent:key;
      return rect(i*32,0,i===4&&r===2?220:28,17,4,fill,outline,2.4);
    })+'</g>');
 }
 const books=path('M-10 638L183 626L181 668L-10 678Z','#fff3d9',outline)
   +path('M-10 645L183 633V622L-10 631ZM-10 670L183 658L185 669L-10 680Z','#ef736a',outline)
   +path('M-10 579L186 586L171 599V632L-10 627Z','#fff3da',outline)
   +path('M-10 577L183 583L184 595L-10 591ZM-10 618L175 622L175 633L-10 629Z','#76cdd5',outline)
   +path('M129 605L156 606L155 627L142 617L129 625Z','#ffc338',outline,2);
 const cup=path('M922 600Q991 581 966 636Q955 659 922 650Z','#ffeff2',outline)
   +path('M930 616Q961 605 946 632L931 636Z','#cd8664',outline,3)
   +path('M791 582Q790 657 809 668Q864 688 918 668Q930 655 932 582Z','#fff5ea',outline,5)
   +'<ellipse cx="861" cy="582" rx="70" ry="15" fill="#fff5ea" stroke="#302439" stroke-width="5"/><ellipse cx="861" cy="586" rx="59" ry="9" fill="#944235"/>'
   +dot(839,630,6,outline)+dot(881,630,6,outline)+path('M846 644Q857 650 860 639Q863 650 874 644','none',outline)
   +path('M816 639H828M894 639H906','none','#ff8f86',8);
 function pilots(accent,top,base){
   const side=path('M-6 580L166 584L227 632L207 700H-6Z',base,outline,6)
     +path('M-6 582H162L199 617H-6Z',top,outline,5)
     +path('M-6 618H205L184 688H-6Z','#23263c',outline,4)
     +path('M-6 623H194L186 644H-6Z','#596176')
     +repeat(5,i=>path(`M${i*34-12} 626h17l14 14h-17Z`,'#ffce5a'))
     +repeat(4,i=>rect(9+i*42,653,31,17,5,i===3?'#ff7966':accent,outline,3));
   return mirror(side)+path('M0 706H192L235 733H765L808 706H1000V758H0Z','#181a31',outline)
    +mirror(path('M0 713H179L202 729H0Z',accent)+path('M0 738H209L223 749H0Z',top))
    +repeat(8,i=>rect(387+i*29,740,21,5,2,i>5?'#494d65':accent));
 }
 function casual(id){
   const shelf=id==='school'?books:
    path('M-8 580H169L213 625L191 643H-8Z',id==='ramen'?'#bb3d32':'#52b9cb',outline,5)
    +path('M-8 580H169L213 625H-8Z',id==='ramen'?'#f7694b':'#abf0ed',outline)
    +path('M-8 634H185','none','#fff1ce',4);
   const extra=id==='beach'?path('M888 594L926 518','none','#6f4340',6)+path('M867 515Q919 456 968 551Z','#ff655c',outline)+path('M904 527L927 505L935 539Z','#fff1d4'):
     id==='ramen'?path('M6 681L193 649M9 696L194 657','none','#713838',9):'';
   return path('M0 690Q63 670 145 696T338 729M798 718L987 707M0 732L88 730','none','#b5493036',6)
     +shelf+cup+extra;
 }
 function draw(id,accent,top,base,uid){
   const tech=['nerv','front','plug'].includes(id),grad=uid+'table';
   return `<image width="1000" height="750" href="${artUrl(id)}" preserveAspectRatio="xMidYMid slice"/>
   <linearGradient id="${grad}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${base}"/></linearGradient>`
    +rect(-4,619,1008,138,0,'url(#'+grad+')',outline,6)+path('M0 625H1000','none','#fff4db99',5)
    +(tech?pilots(accent,top,base):casual(id))
    +keyboard(tech?accent:'#ff837d',tech);
 }
 const glint=(x,y)=>`<use href="#ak-spark" x="${x}" y="${y}"/>`;
 const ring=(x,y,r)=>dot(x,y,r,'#fff3a12b','#ffe8a5')+dot(x-r*.31,y-r*.52,r*.2,'white');
 const petal=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})">${path('M0 0Q-16-19 1-28Q18-24 0 0Z','#ffe8f4','#ffb9c2',2)}</g>`;
 const fx={
   nerv:path('M787 345L980 317','none','#d5ffcc',6)+dot(63,170,8,'#ffe9a8'),
   front:glint(958,361)+glint(802,481)+glint(81,486),
   school:petal(71,206,30)+petal(183,392,102)+petal(929,385,235)+petal(873,165,55),
   plug:ring(69,173,19)+ring(879,494,24)+ring(940,542,11)+ring(152,531,12),
   ramen:path('M76 474q-34-18 2-39T78 402M135 482q34-17 4-32T140 414','none','#fff7ddbe',10),
   beach:glint(96,392)+glint(209,445)+glint(792,379)+glint(938,284)
 };
 A.effects=Object.entries(fx).map(([id,d])=>`<g id="ak-fx-${id}" stroke-linecap="round">${d}</g>`).join('');
 A.scenes=scenes.map(([id,label,joke,color,top,base])=>({
    id,get label(){return window.MagiI18n.t(label)},get joke(){return window.MagiI18n.t(joke)},color,image:artUrl(id),svg:uid=>draw(id,color,top,base,uid)
 }));
})();
