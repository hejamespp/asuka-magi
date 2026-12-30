// SVG millinery and face accessories, fitted to the 1000 × 750 school portrait rig.
(() => {
  'use strict';
  const art = window.AsukaArt ||= {};

  const none = {id:'none',get label(){return window.MagiI18n.t('avatar.item.none')},svg:()=>''};
  const path = (d,fill='none',stroke='none',width=4)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const oval = (x,y,rx,ry,fill,stroke='none',width=4)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const g = (tf,body)=>`<g transform="${tf}">${body}</g>`;
  const both = fn => fn(0)+g('translate(1000 0) scale(-1 1)',fn(1));
  const shine = (x,y,w,h,r=-25)=>g(`translate(${x} ${y}) rotate(${r})`,oval(0,0,w,h,'#fffef2c9'));
  const star = (x,y,sz,angle=0,fill='#ffdb65',edge='#9e5127')=>g(`translate(${x} ${y}) rotate(${angle}) scale(${sz/38})`,
    path('M-4 -34Q0 -42 4 -34L12 -14L34 -12Q42 -11 36 -5L19 10L24 31Q26 40 18 35L0 23L-18 35Q-26 40 -24 31L-19 10L-36 -5Q-42 -11 -34 -12L-12 -14Z',fill,edge,5)+path('M-4 -22L-9 -9L-25 -7L-9 -3L-4 -5Z','#ffffda')+path('M-18 30L0 14L19 29L14 7L30 -7L0 4Z','#a74d332d'));
  function piece(id,label,draw){
    return {id,get label(){return window.MagiI18n.t(label)},svg(uid){
      let defs='',index=0;
      const tone=(...colors)=>{
        const ref=uid+'_hat_'+id+'_'+index++;
        defs+=`<linearGradient id="${ref}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
        return `url(#${ref})`;
      };
      const lines=draw(tone);
      return `<g stroke-linejoin="round" stroke-linecap="round">${defs?'<defs>'+defs+'</defs>':''}${lines}</g>`;
    }};
  }
  const brimShadow=path('M314 206Q502 124 686 206L681 229Q493 159 322 227Z','#77241346');
  const bow = (x,y,k,r,a='#ff6a74',b='#d12745',ink='#71243a')=>g(`translate(${x} ${y}) rotate(${r}) scale(${k})`,
    bothLocal('M-4 -10C-19 -26 -46 -36 -52 -25Q-63 12 -53 26Q-44 36 -7 12L-1 9Z',a,ink)+
    bothLocal('M-49 24Q-27 12 -9 -1L-2 11Q-34 31 -49 24ZM-36 -4Q-26 -10 -6 -4L-7 3Z',b,'none')+
    path('M-10 -12Q-2 -16 9 -12Q15 -5 10 11Q5 15 -9 12Q-15 7 -10 -12Z',b,ink)+shine(-35,-18,11,4,12)+shine(-3,-6,4,2,0));
  function bothLocal(d,f,s){return path(d,f,s,4)+g('scale(-1 1)',path(d,f,s,4))}
  const petal=(x,y,size,rot,color='#ffb7cd',outline='#a7365b')=>g(`translate(${x} ${y}) rotate(${rot}) scale(${size/38})`,
    Array.from({length:5},(_,i)=>g(`rotate(${i*72})`,path('M0 0C-19 -12 -20 -29 -9 -36Q-7 -38 0 -32Q6 -38 9 -36C21 -29 18 -11 0 0Z',color,outline,3.2)+path('M0 -4L-5 -23L0 -19L5 -23Z','#fff6df'))).join('')+
    oval(0,0,10,10,'#ffcb54',outline,3)+shine(-2,-3,4,3));
  const hats=art.hats=[none];
  hats.push(piece('berry','avatar.item.hat.berry',tone=>{
    const ink='#701f3c';
    return g('rotate(-9 500 162)',
      path('M330 188Q438 105 660 144L662 209Q522 159 342 224Z','#7d231d54')+
      path('M477 62Q453 31 470 26Q486 21 496 59Z','#c8344c',ink,5)+
      path('M342 162Q471 86 666 159L665 202Q544 151 351 209Z',tone('#952347','#d82c46'),ink,5)+
      path('M350 186C293 172 283 128 344 88C439 24 659 44 712 105Q754 156 660 184Q499 133 350 186Z',tone('#ff9191','#f44056','#d6224b'),ink,5)+
      path('M326 157Q361 159 416 141C513 115 624 173 710 110Q743 145 660 181Q498 129 350 183Q331 176 326 157','#8e173d4a')+
      path('M355 104Q401 61 502 63Q437 69 395 96L401 86Z','#ffc1b3')+
      shine(337,132,10,5,-42)+
      path('M430 61Q388 76 375 122M563 64Q627 84 645 121','none','#9d314457',3.2)+
      g('translate(618 134) rotate(20)',path('M-31 -6Q-27 -34 0 -18Q32 -31 34 -4Q34 17 6 37Q0 41 -7 36Q-32 15 -31 -6Z','#ff6d61',ink,4)+
      path('M0 -16Q-24 -40 -35 -16L-15 -14L-26 2L-4 -6L1 8L10 -8L29 -3L21 -16L33 -19Q24 -35 8 -23L12 -36L3 -38Z','#7abf7c','#334a3f',4)+
      path('M-17 6l1 4M-1 17v4M15 5l-1 4','none','#fff5ac',5))+
      path('M376 196Q513 153 639 194','none','#ffa2a0',2.8));
  }));

  hats.push(piece('cat','avatar.item.hat.cat',tone=>{
    const ink='#28243d',wool=tone('#696379','#403953','#302941');
    return brimShadow+both(()=>
      path('M338 161Q331 98 344 44Q348 27 366 37L442 99Z',wool,ink,5)+
      path('M357 127Q355 85 361 59Q393 76 410 104Z','#ffadb3',ink,4)+
      path('M367 106L368 72L390 91L372 83Z','#d97594'))+
      path('M309 198Q319 72 471 64Q657 49 690 199Q515 141 309 198Z',wool,ink,5)+
      path('M349 126Q392 73 492 75Q388 89 349 126Z','#c1b3c472')+
      both(()=>oval(453,122,7,10,'#fff4ca')+oval(429,134,11,5,'#ed8795')+path('M416 110l-12 -4M415 120l-15 2','none','#ffedcf',3))+
      path('M493 121Q500 116 507 121L500 127Z','#ffbcbc','#e99caa',2)+path('M486 130Q493 137 500 128Q506 137 514 130','none','#ffedcf',4)+
      path('M306 185Q495 124 694 185Q712 193 692 229Q506 162 308 229Q290 197 306 185Z',tone('#736480','#493f5c'),ink,5)+
      Array.from({length:24},(_,i)=>{const x=316+i*16,y=161+(x-500)**2/1200;return path('M'+x+' '+y+'l'+(x-500)/55+' 26','none','#30263b96',4)}).join('')+
      bow(633,184,.78,17);
  }));
  hats.push(piece('sail','avatar.item.hat.sail',tone=>{
    const ink='#303759';
    return brimShadow+path('M332 180Q255 125 326 88Q408 45 542 54Q690 59 704 117Q710 143 663 179Z',tone('#fffef1','#fffbfa','#c3cfde'),ink,5)+
      path('M301 124Q329 154 440 114Q553 75 676 95Q635 76 580 77Q666 71 697 107Q716 141 649 176L343 180Q301 148 301 124','#829dbe64')+
      path('M352 107Q463 54 592 83','none','#9fa9bf',3)+
      path('M331 157Q498 93 669 157L671 209Q510 154 329 209Z',tone('#506284','#223355'),ink,5)+
      path('M331 169Q498 106 669 169M332 194Q498 136 668 194','none','#f9e3a3',4)+
      g('translate(500 153)',oval(0,0,37,37,'#ffcf67',ink,5)+oval(0,0,29,29,'#344164','#ffe7ad',2.5)+
        oval(0,-14,5.5,5.5,'none','#ffdf89',4)+path('M0 -8V19M-11 -4H11M-18 5Q-5 30 18 5M-11 8L-19 5L-20 14M11 8L19 5L20 14','none','#ffdf89',4.5)+shine(-21,-24,7,2.8,-35));
  }));
  hats.push(piece('magic','avatar.item.hat.magic',tone=>{
    const ink='#302246';
    return g('rotate(5 500 170)',
      path('M219 184Q493 34 781 184Q812 212 729 237Q511 123 269 243Q184 210 219 184Z',tone('#876bb3','#4b3d78','#302748'),ink,6)+
      path('M218 206Q505 101 782 206','none','#f9c26f',4)+
      path('M348 167Q394 71 428 32Q512 11 649 74L527 72L644 166Q488 125 348 167Z',tone('#9c86c5','#7261ab','#4b3c77'),ink,5)+
      path('M429 34Q467 45 487 65L526 72Q535 77 570 104L601 138Q474 91 365 150Q403 86 429 34Z','#37255f66')+
      path('M529 73L488 69Q468 70 447 79','none','#302246',4)+
      path('M365 128Q469 80 614 118L648 161Q498 116 347 169Z',tone('#ff9971','#c73551'),ink,5)+
      path('M552 89C511 82 489 138 532 162C557 175 582 158 586 139C539 152 522 115 552 89Z','#ffdf72','#743343',4)+
      star(568,116,13,10)+star(403,95,11,-10)+star(482,46,10,19)+
      path('M645 74Q677 94 663 128','none','#764036',3)+star(663,126,22,13)+
      shine(267,174,28,5,-16));
  }));
  hats.push(piece('chef','avatar.item.hat.chef',tone=>{
    const ink='#724a58';
    return g('rotate(7 500 150)',
      path('M370 180Q278 166 314 98Q330 67 385 78Q404 24 477 29Q521 13 571 50Q655 31 679 81Q713 146 628 173Z',tone('#fffffb','#fffae8','#eed5d1'),ink,5)+
      path('M375 163Q316 155 313 116Q343 145 372 115Q379 142 443 126Q426 115 427 89Q457 128 517 115Q567 106 590 83Q594 99 567 124Q634 141 685 89Q690 148 620 163Z','#ccb3bf7a')+
      path('M385 78Q377 99 392 112M571 50Q590 65 578 78M477 29Q451 39 444 55','none','#bf9091',4)+
      path('M354 143Q480 106 646 135L630 210Q493 169 372 215Z',tone('#fffef6','#f1e2de'),ink,5)+
      path('M368 191Q487 152 635 182','none','#b82a48',12)+
      path('M371 203Q489 164 632 194','none','#d33c53',3)+
      g('translate(489 164)',path('M-16 4Q-18 -21 4 -32M16 3Q16 -16 4 -32Q30 -36 30 -18Q12 -12 4 -32','none','#417257',5)+oval(-16,7,12,13,'#ef4255','#862438')+oval(16,5,11,13,'#ea3b4c','#862438')+shine(-18,1,4,3)+shine(13,-1,4,3)));
  }));
  hats.push(piece('duck','avatar.item.hat.duck',tone=>{
    const ink='#853c27';
    return brimShadow+
      path('M306 208C314 28 667 10 694 209Q496 168 306 208Z',tone('#ffec74','#ffd34c','#f2a32c'),ink,5)+
      path('M340 147Q385 78 493 78Q398 88 340 147','#fff7b2')+
      path('M497 73Q455 49 466 37Q477 23 503 53Q516 30 526 43Q532 52 510 72','#ffe162',ink,4)+
      both(()=>oval(430,132,11,14,'#482727')+shine(427,127,4,4)+oval(403,154,14,6,'#ff946d'))+
      path('M318 191Q497 131 680 191Q663 242 499 235Q365 236 318 191Z','#cb4c28',ink,5)+
      path('M315 190Q383 161 465 157Q498 123 532 157Q629 161 685 190Q525 250 315 190Z',tone('#ffa84f','#f77f32'),ink,5)+
      both(()=>oval(490,163,3,4,ink))+
      path('M356 188Q400 173 440 174','none','#ffda80',5);
  }));
  hats.push(piece('grad','avatar.item.hat.grad',tone=>{
    const ink='#28253c';
    return g('rotate(-7 500 130)',
      path('M327 118L338 211Q514 137 676 202L678 119Z',tone('#161e3c','#484268'),ink,6)+
      path('M340 196Q510 123 675 188','none','#f5bd4d',6)+
      path('M243 98L509 32L774 116L497 179Z',tone('#656990','#353b5d'),ink,6)+
      path('M265 98L509 40L753 115L496 170Z','none','#9282a5',3)+
      path('M508 104Q355 83 275 109Q268 144 272 186','none',ink,12)+
      path('M508 104Q355 83 275 109Q268 144 272 186','none','#ffca58',6)+
      oval(506,103,17,8,'#ffcd59','#653747',4)+shine(501,100,7,2,0)+
      g('translate(-37 -40)',path('M307 214Q289 224 289 277Q307 286 329 278Q327 241 316 214Z',tone('#ffd765','#e78923'),'#85452c',4)+
      path('M307 229L301 271M313 232L318 273','none','#fff494',3)+oval(309,215,11,10,'#ffcb53','#874536',4)));
  }));
  hats.push(piece('bun','avatar.item.hat.bun',tone=>{
    const ink='#905471',fluff=tone('#fff1f6','#f8c6df','#e090be');
    return brimShadow+both(i=>g(i?'rotate(8 387 107)':'',
      path('M362 141C272 73 336 -55 443 95Z',fluff,ink,5)+
      path('M370 116C304 37 354 19 409 100Z','#ec85ac','#ce749d',3)))+
      path('M308 215Q302 135 403 96Q505 55 601 94Q693 125 692 220Q503 151 308 215Z',fluff,ink,5)+
      path('M307 191Q321 163 346 177Q368 148 397 162Q416 140 449 154Q466 134 500 145Q531 135 550 154Q585 139 602 161Q635 148 654 177Q694 161 699 207Q690 244 653 221Q630 236 608 210Q581 220 563 199Q533 214 503 192Q477 211 440 200Q410 221 391 210Q367 231 344 221Q300 244 307 191Z',tone('#fff7f4','#fff3ed','#edc9db'),ink,5)+
      both(()=>oval(457,120,6,9,'#703843')+oval(438,127,11,4,'#f87aa4'))+
      path('M494 117Q501 111 506 117L500 123Z','#b54270','#b54270')+
      path('M485 126Q496 134 500 123Q509 134 515 126','none','#843353',3)+
      petal(360,174,30,5,'#ff899d');
  }));
  hats.push(piece('pilot','avatar.item.hat.pilot',tone=>{
    const ink='#512d31', leather=tone('#d08d5c','#91503d','#733b38'),lens=tone('#3e698b','#68cde2','#d3faf7');
    return path('M287 284Q291 176 329 133Q500 -10 671 133Q707 174 713 284Q694 317 650 217Q499 123 350 217Q303 315 287 284Z',leather,ink,5)+
      path('M460 126L473 66Q490 59 527 66L540 126Z','#c67c52',ink,4)+
      both(()=>path('M315 157L392 114L408 158L303 194Z','#4b3c45',ink,5)+path('M301 261L322 231','none','#fcb35e',5)+oval(306,245,6,6,'#ffce69',ink,2))+
      path('M464 119Q500 100 536 119L523 143Q502 129 475 143Z','#ffc359',ink,4)+
      both(()=>g('translate(423 130) rotate(-8)',
        oval(0,0,71,56,'#60444b',ink,6)+oval(0,-1,63,51,'#f7b758',ink,3)+oval(0,0,52,42,lens,'#54363d',5)+
        path('M-45 6Q-46 -20 -21 -32L-4 -35L-34 18ZM-20 19L9 -36L18 -32L-12 24Z','#dffcf4aa')+
        path('M-37 -39Q-61 -25 -60 3','none','#fff9a7',4)+shine(23,-21,10,4,33)));
  }));
  hats.push(piece('frog','avatar.item.hat.frog',tone=>{
    const ink='#245247',rim=tone('#92dc85','#57b988','#308070');
    return path('M346 175L369 74Q484 37 631 74L654 175Z',tone('#c0e880','#78ce75','#45a774'),ink,5)+
      path('M360 132Q493 99 641 132L650 153Q499 119 350 153Z','#e9f99c',ink,4)+
      path('M345 154Q494 107 655 154Q680 190 710 206Q723 238 675 230Q483 172 323 230Q272 238 290 206Q314 190 345 154Z',rim,ink,5)+
      path('M344 166Q500 120 656 166M299 213Q497 150 701 213','none','#c3ef88',3)+
      both(()=>oval(403,77,37,38,'#9bdd79',ink,5)+oval(403,79,28,28,'#ffffe9')+oval(406,81,15,19,ink)+shine(400,74,6,6)+oval(445,108,12,6,'#ff9a77'))+
      path('M463 97Q491 113 513 103Q535 98 538 94','none',ink,5)+
      petal(611,175,25,8,'#fffdf4','#936c25');
  }));
  hats.push(piece('regal','avatar.item.hat.regal',tone=>{
    const gold=tone('#ffe289','#fff69b','#fec949','#eb8a29'),ink='#873b2d';
    const jewel=(x,y,s)=>g('translate('+x+' '+y+')scale('+s+')',
      path('M0 -33L22 -2L0 32L-22 -2Z','#d22959','#962433',4)+path('M0 -29L-4 -6L-18 -3Z','#fff4ec')+
      path('M0 -29L18 -2L-4 -6Z','#ff8d93')+path('M0 28L9 1L18 -2Z','#8a1245'));
    return g('rotate(8 500 178)',
      path('M373 77L438 103L500 47L562 103L627 77L605 182Q502 151 395 182Z',gold,ink,5)+
      path('M372 80Q490 185 628 80L610 157Q488 124 390 157Z','#f38527aa')+
      path('M390 147Q506 109 610 147L604 181Q494 154 396 181Z',gold,ink,4)+
      both(()=>oval(372,73,13,13,gold,ink,4)+shine(368,69,6,4)+jewel(424,135,.56))+
      oval(500,43,18,18,gold,ink,4)+shine(494,37,7,4)+jewel(500,119,1)+
      both(()=>oval(462,148,7,7,'#fff7ca','#b57b30',2.5)));
  }));
  hats.push(piece('fox','avatar.item.hat.fox',tone=>{
    const ink='#732833',red='#d73338',white=tone('#fffff9','#fff4de','#edc6b2');
    return g('translate(608 148) rotate(18) scale(.845)',
      path('M-98 1Q-122 -72 -94 -121L-32 -72Q0 -82 33 -72L96 -121Q117 -70 96 -3Q109 51 63 75L15 105Q0 112 -15 105L-63 75Q-104 52 -98 1Z',white,ink,5)+
      bothLocal('M-90 -19Q-102 -63 -90 -100L-52 -63Q-78 -45 -90 -19Z',red,ink)+
      bothLocal('M-84 4Q-67 29 -20 21Q-68 -8 -81 -19Q-77 -6 -67 3Z','#432536','none')+
      bothLocal('M-85 23L-38 39L-76 35ZM-72 43L-33 48L-58 54ZM-20 -30L-28 -51L-56 -33L-32 -39Z',red,'none')+
      path('M0 -60L11 -31L0 -6L-11 -31ZM-25 73L0 86L25 73L0 97Z',red)+
      path('M-12 50Q0 45 12 50L0 61Z','#502435',ink,3)+
      path('M84 -5Q171 -55 169 5','none','#bc2841',8)+path('M169 5L183 52L169 54L154 52Z',red,ink,4)+
      oval(169,5,10,10,'#ffd153',ink,3)+petal(94,5,28,-7,'#ff829d'));
  }));
  const acc=art.acc=[none];
  acc.push(piece('round','avatar.item.acc.round',()=>{
    const ink='#51223b';
    return path('M334 365L366 369M634 369L666 365M482 380Q500 363 518 380','none',ink,9)+
      both(()=>oval(427,385,60,54,'#a0fff514',ink,7.5)+
        path('M369 384Q371 351 402 340','none','#f9c48e',3.8)+
        path('M381 358Q398 336 421 339L372 387Z','#fff6ec71')+shine(375,365,7,3,-58)+
        oval(360,368,5,5,'#ffdc88',ink,2));
  }));
  acc.push(piece('stars','avatar.item.acc.stars',tone=>
    path('M320 291L384 248M334 313L387 278','none','#943a30',13)+
    path('M320 291L384 248M334 313L387 278','none','#fff4b8',6)+
    star(323,278,34,-23,tone('#fff691','#f5ab2a'))+
    star(365,304,19,8,'#fff3bc')+shine(312,269,5,3)));
  acc.push(piece('blossom','avatar.item.acc.blossom',tone=>
    path('M686 263Q724 285 751 241Q722 232 686 263M688 265Q713 259 730 290Q706 298 688 265Z',tone('#bada7f','#56a881'),'#36544b',4)+
    path('M698 283Q710 318 701 353M718 286L723 325','none','#ffba44',6)+
    oval(702,351,8,8,'#fff1db','#9b4536',3)+oval(723,325,6,7,'#ffe985','#9b4536',3)+
    petal(701,278,31,-6,'#fff6da')+petal(669,263,39,-16)+petal(659,302,22,3,'#ea7590')));
  acc.push(piece('headset','avatar.item.acc.headset',tone=>{
    const ink='#2c2640',trim=tone('#839abc','#40374e','#282034');
    return both(()=>
      path('M320 219Q249 288 294 405L317 380Q282 298 327 232Q331 217 320 219Z',trim,ink,5)+
      path('M305 250Q275 299 296 365','none','#83e2ec',5)+
      g('rotate(-12 326 406)',oval(335,403,36,67,'#48465d',ink,6)+
        oval(318,406,37,67,trim,ink,6)+oval(312,405,31,57,'#72f2ed',ink,4)+
        oval(310,405,26,48,trim,ink,3)+star(309,405,19,8,'#83e2ec','#392946')+shine(306,367,9,3,-60)));
  }));
  acc.push(piece('mic','avatar.item.acc.mic',tone=>
    path('M667 382Q694 498 560 474','none','#2a1e30',11)+
    path('M679 417Q670 478 589 475','none','#ffd582',3)+
    oval(664,398,23,37,tone('#756076','#332846'),'#2a1e30',5)+
    oval(664,398,15,23,'#eca950','#2a1e30',5)+
    oval(664,398,6,13,'#432739')+g('rotate(8 572 475)',oval(569,475,27,14,'#473950','#291f34',5)+shine(563,470,10,3,-5)+oval(585,475,3,4,'#ff6b64'))));
  acc.push(piece('bow','avatar.item.acc.bow',tone=>{
    const ink='#1c5360';
    return g('translate(315 284) rotate(-25)',
      path('M-9 7L-56 54L-32 52L-23 74L5 16L42 72L51 53L72 53L10 6Z',tone('#3e9c9f','#67ddd1'),ink,4))+
      bow(315,284,1.16,-25,'#7ee8da','#459aa4',ink)+
      oval(315,284,10,10,'#ffeda5',ink,3)+shine(312,280,4,2);
  }));
  acc.push(piece('heart','avatar.item.acc.heart',tone=>{
    const ink='#94284a',light=tone('#ff9c99','#eb345a');
    return g('translate(592 431) rotate(-16)',path('M0 -8C-12 -30 -46 -3 0 21C45 -3 15 -30 0 -8Z',light,ink,3.5)+shine(-8,-6,5,3))+
      star(615,421,9,-9,'#fff29a','#bf642c')+star(568,444,7,26,'#fff29a','#bf642c');
  }));
})();
