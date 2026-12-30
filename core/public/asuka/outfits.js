/* Native Asuka SVG wardrobe. Origin at neckline. Table overlaps from y=620. */
(() => {

  'use strict';
  const art = window.AsukaArt = window.AsukaArt || {};
  const ink = '#462632';
  const p = (d, fill, stroke, w=2.6) => `<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${w}"`:''}/>`;
  const line = (d, stroke, w=2.6) => p(d,'none',stroke,w);
  const e = (x,y,a,b,f,s,w=2.6) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}"`:''}/>`;
  const c = (x,y,r,...a) => e(x,y,r,r,...a);
  const at = (x,y,d,r=0,k=1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${d}</g>`;
  const pair = d => d+`<g transform="scale(-1 1)">${d}</g>`;
  const gloss = (d,w=2) => line(d,'#ffffffb8',w);
  const stitch = (d,color,w=2) => `<g stroke-dasharray="5 5">${line(d,color,w)}</g>`;
  const spark = (x,y,size,col) => at(x,y,p('M0 -12Q1.5 -1.6 9 0Q1.5 1.6 0 12Q-1.5 1.6 -9 0Q-1.5 -1.6 0 -12Z',col),0,size/12);
  const pearl = (x,y,r) => c(x,y,r,'#ffbe51','#653343',2)+c(x-r*.24,y-r*.26,r*.46,'#fff5b1');
  const heart = (x,y,k,f,s,w=2.2) => at(x,y,p('M0 -6C-10 -20 -23 -6 -9 5L0 12L9 5C23 -6 10 -20 0 -6Z',f,s,w),0,k);
  const flower = (x,y,k,f,s) => at(x,y,p('M-6 -8C-5 -21 6 -21 6 -8C18 -12 22 -1 10 3C18 13 7 20 0 9C-7 20 -18 13 -10 3C-22 -1 -18 -12 -6 -8Z',f,s,1.9)+c(0,0,4.7,'#ffc143',s,1.5),0,k);
  function item(id,label,paint,place='translate(499.5 500)',kind='cloth'){
    return {id,get label(){return window.MagiI18n.t(label)},svg(uid){
      const defs=[];
      const g=(...stops)=>{
        const name=`${uid}_${kind}_${id}_${defs.length}`;
        defs.push(`<linearGradient id="${name}" x1="0" y1="0" x2=".25" y2="1">${stops.map((col,j)=>`<stop offset="${j/(stops.length-1)}" stop-color="${col}"/>`).join('')}</linearGradient>`);
        return `url(#${name})`;
      };
      const drawing=paint(g);
      return `<g transform="${place}" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.join('')}</defs>${drawing}</g>`;
    }};
  }
  const blank = label => ({id:'none',get label(){return window.MagiI18n.t(label)},svg:()=>''});
  const base = (f,s=ink) =>
    pair(p('M-65 14Q-50 -2 -23 7Q-32 10 -29 22L-47 39Z',f,s,2))
    +p('M-165 162L-159 89Q-151 48 -126 33Q-111 26 -96 23Q-67 15 -44 3Q-16 31 0 32Q16 31 44 3Q67 15 96 23Q111 26 126 33Q151 48 159 89L165 162Z',f,s,3.2);
  const dart = color => pair(p('M96 147L103 54L127 147ZM74 149L92 102L89 149Z',color));
  const under = (f,s=ink) => p('M-46 6Q-21 28 0 27Q21 28 46 6L63 62L40 145H-40L-63 62Z',f,s);
  const outfits=[blank('avatar.item.uniform')];

  outfits.push(item('mint','avatar.item.outfit.mint',g=>{
    const cloth=g('#a7f9d5','#5ed7ba','#2a9c98'),rim=g('#edfff3','#afe8d1'),sh='#1c5658';
    return base(cloth,sh)+dart('#1c71615e')+under('#f5fff3',sh)
      +pair(p('M-20 91C-74 84 -118 55 -119 35L-66 26L0 81L0 151L-28 151Z','#21797759')
        +p('M-3 87Q-65 66 -109 42Q-129 24 -106 11Q-98 6 -69 7Q-43 6 -28 26L-2 69Z',cloth,sh,3)
        +p('M-6 77Q-54 18 -82 28Q-84 15 -63 8Q-39 4 -30 25Z','#268985',sh,2)
        +p('M-91 23Q-62 15 -32 45L0 78L-5 86Q-41 54 -80 39Q-98 34 -91 23Z',rim,sh,2)
        +gloss('M-109 22Q-102 12 -87 11M-139 60Q-132 48 -117 45',3)
        +c(-50,72,6.5,'#f6d97d',sh,2)
        +line('M-50 72Q-55 83 -52 114',sh,8)
        +line('M-50 72Q-55 83 -52 114','#fffee6',4.5)
        +line('M-52 109L-52 115','#fbc25f',5))
      +line('M0 88V143',sh,4)+line('M4 89V143','#b8f9df',2.6)
      +p('M-13 78L-13 64L-5 69Q0 67 5 69L13 64L13 79Q13 89 0 89Q-13 89 -13 78Z','#fff7dc',sh,2)
      +line('M-5 78V79M5 78V79',sh,2.5);
  }));

  outfits.push(item('sailor','avatar.item.outfit.sailor',g=>{
    const navy=g('#394674','#1d2850'),gold=g('#ffe993','#f9aa2c','#e47421');
    return base(g('#fffdf5','#dce7ff'))+dart('#8ba4d75d')
      +pair(p('M-128 35L-39 4Q-26 28 0 78L0 106Q-76 85 -128 35Z',navy,ink,2.7)
        +line('M-115 35Q-75 69 -17 92M-104 32Q-74 59 -17 84','#f9f4e5',3.4)
        +gloss('M-43 10L-26 43',2)
        +p('M-14 79Q-32 103 -40 145L-3 133L0 93Z',gold,ink)
        +p('M-3 80Q-42 59 -74 66Q-85 76 -77 104Q-47 117 -4 95Z',gold,ink,2.8)
        +p('M-12 82Q-42 72 -55 77Q-29 81 -20 91L-61 99Q-32 103 -11 92Z','#d66b20')
        +gloss('M-71 72Q-59 70 -42 74',3))
      +p('M-15 79Q0 72 15 79L11 99Q3 106 -12 99Z',gold,ink,2.8)+gloss('M-9 81L3 80',3);
  }));


  outfits.push(item('plaid','avatar.item.outfit.plaid',g=>{
    const wool=g('#fffce7','#e1bb9a'),red=g('#ff7670','#cf3049','#a71b42'),thread='#ffd18f';
    return base(wool)+dart('#a8706757')
      +pair(p('M-63 52L-91 76L-49 137H-10L-36 70Z','#ffeccb','#84504c',2.5)
        +stitch('M-68 64L-82 76L-52 118','#c08b7d',2.3))
      +p('M-20 87Q40 80 60 42Q84 64 104 139H25Z','#76505355')
      +p('M6 61Q43 113 48 145H94Q100 110 53 52Z',red,ink,3)
      +line('M29 88L74 73M41 111L88 95','#6722469c',9)
      +line('M34 95L78 80M46 118L91 102M49 79Q60 95 74 129',thread,2.8)
      +p('M-96 37Q-107 12 -76 6Q-72 5 -51 6Q20 18 63 6Q90 4 94 21Q110 28 99 47L93 60Q53 91 -43 71Q-114 71 -96 37Z',red,ink,3)
      +line('M-72 14L-79 62M-32 17L-43 65M21 18L11 71M65 13L61 67','#761c4189',13)
      +line('M-93 28Q-25 72 91 29','#74214377',10)
      +line('M-80 9L-86 53M-44 12L-53 64M9 21L-1 71M54 12L51 67M-89 20Q-22 59 90 21',thread,2.7)
      +line('M-96 37Q-67 52 -44 52M93 43Q29 71 -39 56','#711b3e',2.6)
      +gloss('M-94 25Q-90 14 -78 11M-32 20L-16 24',3)
      +pearl(0,106,10);
  }));

  outfits.push(item('tweed','avatar.item.outfit.tweed',g=>{
    const ochre=g('#fdd385','#e3a355','#aa613a'),seam='#713b32';
    return base(ochre)+dart('#7c342c44')+under('#fffbef')
      +pair(p('M-38 4L0 32L-25 60L-63 23Z','#fffbea',ink,2)
        +p('M-112 29L-134 56L-85 73L-74 48Z','#fed995',seam)
        +p('M-50 4L-93 23L-67 53L-91 62L-5 142L-31 30Z',ochre,seam,3)
        +line('M-67 53L-51 46L-30 90',seam,2.2)
        +stitch('M-51 10L-84 25L-58 55L-80 64L-34 109','#ffedb5')
        +c(-69,98,9.5,'#673d35',ink,2)+c(-71,95,4,'#cc9363'))
      +p('M-8 40H8L16 95L0 128L-16 95Z','#493350',ink)
      +line('M-11 88L10 69M-11 99L12 79','#e9a956',4.2)
      +p('M-14 32L0 28L14 32L8 49H-8Z','#5b3455',ink)
      +pearl(65,53,13)+p('M58 52L65 44L72 52L65 62Z','#fff1b5',seam,1.8);
  }));

  outfits.push(item('rose','avatar.item.outfit.rose',g=>{
    const pink=g('#ffb3cb','#eb6699','#bc3568'),milk=g('#fffdf4','#fce2df'),s='#782e4d';
    return base(pink,s)
      +pair(p('M-68 27Q-128 12 -150 63Q-171 98 -131 119L-88 129Q-99 72 -68 27Z',pink,s,2.7)
        +gloss('M-136 56Q-121 33 -94 36',4)
        +p('M-109 32Q-92 67 -106 140L-90 152L-64 48Z','#a52e5f65')
        +p('M-44 4Q-68 20 -96 25Q-118 31 -104 49Q-114 70 -89 74Q-81 97 -62 88Q-41 106 -24 81Q-3 81 0 52Z',milk,s)
        +p('M-44 4L-97 32Q-90 67 -50 75Q-15 78 0 48Z','#fff7f3',s,2.2)
        +stitch('M-50 13L-88 34Q-72 79 -17 64','#e88aa0',2.3)
        +p('M-29 64L-64 131L-33 125L-17 142L-1 73Z','#bf2b57',s)
        +p('M-4 57Q-45 27 -59 53Q-77 96 -21 77L-2 74Z',pink,s)
        +p('M-13 60Q-28 50 -43 57Q-21 59 -18 70Z','#b73362'))
      +heart(0,65,1.45,'#ffcb5d',s)+heart(0,64,.96,'#e32b55','#a13753')+e(-5,59,3.6,2.4,'#fff6ca');
  }));
  
  outfits.push(item('luna','avatar.item.outfit.luna',g=>{
    const purple=g('#8563bf','#573484','#372357'),gold=g('#fffab4','#ffbf4e'),s='#3f244d';
    return base(purple,s)+under('#d09ff5',s)
      +pair(p('M-96 18Q-108 2 -81 6Q-20 31 0 53V64Q-28 116 -141 142L-151 49Q-132 28 -96 18Z',purple,s,3.1)
        +line('M-96 9Q-26 38 -7 64Q-46 108 -122 127','#ffce73',5)
        +p('M-81 21Q-41 52 -23 57L-72 44L-48 53L-113 40Z','#cbb6ff5c')
        +p('M-96 52L-104 95L-87 64L-90 76L-51 57Z','#2e174884')
        +spark(-66,76,15,'#ffe59b')+spark(-93,60,6,'#fff2c2')+c(-40,70,2.5,'#fff4dd'))
      +p('M-30 141L0 80L30 141Z','#ffd691',s)
      +c(0,65,29,gold,s,3)+c(0,65,24,'#4c387b',s,1.5)
      +p('M-2 46C-16 56 -6 79 14 69C9 86 -18 84 -18 64Q-15 48 -2 46Z','#ffe39c')
      +spark(8,56,9,'#ffdf7b');
  }));

  outfits.push(item('varsity','avatar.item.outfit.varsity',g=>{
    const blue=g('#759aff','#386ad3','#294581'),s='#2c3056',trim='#ffcf60';
    return base(blue,s)+under('#fff6db',s)
      +pair(p('M-162 108Q-155 43 -110 30Q-79 71 -88 139L-158 156Z','#fff8df',s)
        +line('M-137 58L-95 63M-147 71L-91 77','#4b72d5',6)
        +p('M-38 2Q-35 27 -12 35L-22 151H-103Q-76 99 -111 28L-67 13Z',blue,s)
        +p('M-47 -4L-66 13Q-42 58 -16 56L-9 34Q-36 17 -47 -4Z','#ffeac3',s)
        +line('M-55 10Q-40 34 -16 45','#4568c9',4)
        +line('M-22 56L-30 140','#fff2c7',3))
      +p('M34 102L49 54H66L81 102H67L64 93H50L47 102ZM54 81H61L57 66Z',trim,s,3)
      +p('M54 81H61L57 66Z','#4561ab',s,1.4)
      +pearl(-36,66,5)+pearl(-40,98,5);
  }));


  outfits.push(item('plum','avatar.item.outfit.plum',g=>{
    const red=g('#ff715e','#dd2a39','#9c1b39'),s='#781c32',gold='#ffd886';
    const knot=y=>at(0,y,pair(p('M0 0Q-21 -15 -28 -5Q-33 8 -14 3Z',gold,s,1.9))+pearl(0,0,6));
    return base(red,s)+dart('#79162d62')
      +pair(p('M-3 12Q-44 10 -56 5L-73 13Q-51 50 0 41Z',red,s)
        +line('M-66 8Q-41 40 -5 34',gold,3.7))
      +line('M0 40V140',gold,4)+knot(57)+knot(95)
      +line('M115 47Q71 60 49 125M62 101L62 67M77 81L99 77','#803130',4)
      +flower(82,60,.96,'#ffe3be','#932539')+flower(56,84,.60,'#ffd08f','#932539')
      +pair(spark(-40,48,6,gold)+spark(-65,85,10,gold));
  }));

  outfits.push(item('daisy','avatar.item.outfit.daisy',g=>{
    const yellow=g('#fffdb5','#ffce5f','#e98e34'),s='#2c423c',teal=g('#358d8e','#1a6166');
    return base(yellow,s)+dart('#b7733166')
      +line('M-114 54Q-4 80 114 54M-71 31Q-6 49 71 31','#fff6ce',9)
      +p('M-55 6Q0 31 55 6L71 18Q0 65 -71 18Z','#fffbe0',s)
      +p('M-115 141L-98 68Q0 57 98 68L115 141Z',teal,s)
      +pair(p('M-108 27L-75 15L-50 87Q-72 96 -86 88Z',teal,s)
        +stitch('M-100 29L-81 84L-57 83L-79 23','#e4efb5')
        +pearl(-70,72,9))
      +stitch('M-41 72H41','#c1eed7')
      +flower(0,98,1.17,'#ffffdf','#244444');
  }));

  outfits.push(item('track','avatar.item.outfit.track',g=>{
    const red=g('#ff6557','#ed2634','#9f1031'),s='#2f1c2c',navy=g('#3e4963','#182039');
    return base(red,s)+dart('#981b3966')+under(navy,s)
      +pair(p('M-6 66L-72 19L-57 5L-6 19Z',red,s)
        +p('M-127 30L-8 76L-9 134L-50 94L-135 63Z',navy,s)
        +p('M-116 42L-12 82L-12 104L-54 79L-123 56Z','#92df52',s,1.7)
        +p('M-91 22Q-126 16 -148 52L-106 61L-83 37Z',red,s)
        +c(-119,39,12,'#3d4655',s)+c(-119,39,8,'#aab4c7',s,1.8)
        +line('M-124 44L-114 34',s,3)+gloss('M-139 42L-127 30M-74 26L-53 37',3))
      +line('M0 19V130',s,11)+line('M0 19V130','#697493',2.2)
      +p('M-7 22H7L5 42L-5 42Z','#ffde62',s,2);
  }));

  const props=[blank('avatar.item.none')];
  const prop=(id,label,draw,place='translate(98 589) rotate(3)')=>props.push(item(id,label,draw,place,'prop'));
  const shadow=e(2,0,73,8,'#782b423e');
  const eyes=(inkColor=ink)=>pair(e(-21,-43,5,7,inkColor)+c(-22,-45,1.7,'#fff')+e(-31,-31,7,3.3,'#ff9896'));
  const smile=line('M-9 -33Q-4 -26 0 -33Q4 -26 9 -33',ink,3.2);
  const paws=pair(e(-27,-5,14,9,'#fffcf1',ink,3)+line('M-31 -6V-1M-24 -6V-1','#bf9276',1.7));
  
  prop('cat','avatar.item.prop.cat',g=>{
    const sand=g('#ffc56e','#e77a36');
    return shadow+p('M-48 -53L-51 -88Q-49 -99 -40 -94L-18 -79Q0 -84 18 -79L40 -94Q49 -99 51 -88L48 -53Q71 -6 1 0Q-71 -6 -48 -53Z',sand,ink,3.8)
      +pair(p('M-43 -63L-44 -87L-28 -75Z','#fd9397',ink,1.9)+line('M-43 -36L-61 -41M-43 -30L-59 -27',ink))
      +p('M-50 -30Q-26 -22 -13 -48Q0 -73 13 -48Q26 -22 50 -30Q48 -2 0 -2Q-48 -2 -50 -30Z','#fff5e2')
      +line('M-12 -76L-8 -68M0 -77V-64M12 -76L8 -68','#b95330',4.5)
      +eyes()+smile+paws;
  });

  prop('plant','avatar.item.prop.plant',g=>{
    const green=g('#c3ed7a','#58b879','#198563'),s='#245544';
    return shadow
      +p('M0 -42Q-57 -52 -64 -95Q-18 -100 -7 -71Q-26 -111 6 -129Q31 -104 15 -69Q29 -100 68 -95Q60 -56 0 -42Z',green,s,3.6)
      +line('M-40 -80L0 -44L41 -79M5 -107L0 -44',s,3)
      +p('M-39 -49L-31 -4Q-2 3 31 -4L39 -49Z',g('#fffce6','#efa77f'),ink,3.2)
      +p('M-44 -55Q-49 -55 -46 -38Q-44 -32 0 -33Q44 -32 46 -38Q49 -55 44 -55Z','#fff9e5',ink,3.3)
      +heart(0,-17,.88,'#ed6c6d','#a43b4a');
  });

  prop('duck','avatar.item.prop.duck',g=>{
    const yellow=g('#fff599','#ffcb32','#ed8619'),s='#77382c';
    return shadow+p('M-39 -52C-56 -78 -29 -104 1 -96Q23 -90 24 -61Q37 -44 59 -63Q72 -1 12 0Q-60 6 -48 -40Z',yellow,s,3.6)
      +p('M-44 -67Q-48 -64 -60 -65Q-70 -62 -63 -54Q-54 -41 -30 -49Q-19 -61 -44 -67Z','#fe8642',s,3)
      +c(-18,-72,6,ink)+c(-19,-74,2,'#fff')+e(-14,-59,9,4.5,'#ff9f70')
      +p('M4 -39Q12 -43 35 -35Q31 -16 12 -18Q-3 -19 4 -39Z','#fff19a','#df852a',2.6)
      +gloss('M-32 -83Q-22 -93 -6 -89',4);
  });

  prop('rabbit','avatar.item.prop.rabbit',g=>{
    const pink=g('#fffcf9','#f9b4c7');
    return shadow+pair(p('M-32 -59C-67 -132 -15 -164 -9 -64Z',pink,ink,3.7)+e(-25,-90,6,20,'#f48799'))
      +e(0,-40,51,40,pink,ink,3.8)+eyes()+e(0,-32,5,4,ink)+line('M0 -31V-25M-6 -23Q0 -21 0 -26Q2 -21 7 -23',ink,2.2)+paws+flower(32,-72,1,'#ff6481','#78223d');
  });

  prop('pencils','avatar.item.prop.pencils',g=>{
    const cyan=g('#d6f3ff','#5ec4d4');
    const pen=(x,r,f)=>at(x,-28,p('M-8 0V-79L0 -95L8 -79V0Z',f,ink,3)+p('M-7 -79L0 -93L7 -79Q0 -76 -7 -79Z','#ffe7bf')+p('M-4 -86L0 -93L4 -86Z',f)+gloss('M-3 -73V-23',2.8),r);
    return shadow+pen(-15,-19,'#ed6860')+pen(-4,-6,'#ffe16c')+pen(1,9,'#56bc87')+pen(17,21,'#ae80ea')
      +p('M-46 -68Q-51 -57 -34 -2Q0 3 34 -2Q51 -57 46 -68Z',cyan,ink,3.5)
      +line('M-43 -57H43M-36 -12H36','#fcf8d5',4)+spark(0,-34,19,'#fffce2');
  });

  prop('bear','avatar.item.prop.bear',g=>{
    const brown=g('#fbc573','#cd8252');
    return shadow+pair(c(36,-69,19,brown,ink,3.4)+c(36,-69,10,'#ffd8a7'))
      +e(0,-40,51,42,brown,ink,3.4)+eyes()+e(0,-30,16,13,'#fff0cc')+e(0,-36,6.5,4,ink)+smile+paws;
  },'translate(860 586) rotate(2.5) scale(.91)');

  art.outfits=outfits;
  art.props=props;

})();
