{
// ---------- 창 제목줄용 작은 아이콘 (16x16) : 큰 아이콘은 icons.js ----------
const C={a:'#a9632c',b:'#fbdc85',t:'#c98e4e',u:'#74634f',f:'#fff1ea',e:'#5f73c4',v:'#8a63c0',q:'#e5535a',m:'#e08a25',n:'#3d2226',j:'#7fa9c4',k:'#4a2f22',w:'#ffffff',l:'#dba062',d:'#b9793f',i:'#a9d8ff',p:'#ffa9cc',h:'#ffd9e8',r:'#e77fae',y:'#ffdc7d',o:'#e8ae3c',g:'#a8e6b6',s:'#f3e3c4'};
const A={
heart:`................
................
...kkk....kkk...
..kpppk..kpppk..
.kphhppkkppppk..
.kphpppppppppk..
.kpppppppppprk..
.kpppppppppprk..
..kpppppppprk...
...kpppppprk....
....kpppprk.....
.....kpprk......
......kkk.......
................
................
................`,
star:`................
.......kk.......
......kyyk......
......kyyk......
.....kyyyyk.....
.kkkkkyyyykkkkk.
.kyyyyyyyyyyyok.
..kyyyyyyyyyok..
...kyyyyyyyok...
....kyyyyyyk....
....kyyyyyok....
...kyyyyyyyok...
...kyyykkyyok...
..kyykk..kkyok..
..kkk......kkk..
................`,
mail:`................
................
.kkkkkkkkkkkkkk.
.kkwwwwwwwwwwkk.
.kwkwwwwwwwwkwk.
.kwwkwwwwwwkwwk.
.kwwwkwwwwkwwwk.
.kwwwwkkkkwwwwk.
.kwwwwkrrkwwwwk.
.kwwwkwkkwkwwwk.
.kwwkwwwwwwkwwk.
.kwkssssssssskk.
.kkkkkkkkkkkkkk.
................
................
................`,
image:`................
.kkkkkkkkkkkkkk.
.kwwwwwwwwwwwwk.
.kwiiiiiiiiiiwk.
.kwiiiiiiyyiiik.
.kwiiiiiiyyiiwk.
.kwiiiiiiiiiiwk.
.kwiiigiiiiiiwk.
.kwiigggiigiiwk.
.kwiggggggggiwk.
.kwggggggggggwk.
.kwggggggggggwk.
.kwwwwwwwwwwwwk.
.kkkkkkkkkkkkkk.
................
................`,
game:`................
................
................
...kkk....kkk...
..koookkkkoook..
.kyyyyyyyyyyyyk.
.kyykyyyyyyryyk.
.kykkkyyyyyyypk.
.kyykyyyyyygyyk.
.kyyyykkkkyyyyk.
.kyyykk..kkyyyk.
.kyykk....kkyyk.
..kkk......kkk..
................
................
................`,
warn:`................
.......kk.......
......kppk......
......kppk......
.....kppppk.....
.....kpkkpk.....
....kppkkppk....
....kppkkppk....
...kpppkkpppk...
...kpppkkpppk...
..kppppppppppk..
..kppppkkppppk..
.kpppppkkpppprk.
.krrrrrrrrrrrrk.
.kkkkkkkkkkkkkk.
................`,};
A.guest=`................
..kkkkkkkkkkkk..
.kppppppppppppk.
kppppppppppppppk
kppppppppppppppk
kppkkppkkppkkppk
kppkkppkkppkkppk
kppppppppppppppk
kppppppppppppppk
.kppppppppppppk.
..kkkppppkkkkk..
...kpppkk.......
...kppkk........
...kkk..........
................
................`;
A.yheart=A.heart.replace(/[phr]/g,c=>({p:'y',h:'w',r:'o'})[c]);
A.paw=`................
.....kk..kk.....
....kllkkllk....
....kllkkllk....
.kk.kllkkllk.kk.
kllk.kk..kk.kllk
kllk........kllk
kllk..kkkk..kllk
.kk..kllllk..kk.
....kllllllk....
...kllllllllk...
...kllllllllk...
...kddllllddk...
....kkkkkkkk....
................
................`;
// 색이 적힌 칸(grid)을 svg 로 바꿔요
const draw=(g,vb)=>{
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox',vb);s.setAttribute('class','px');s.setAttribute('aria-hidden','true');
  const by={};
  g.forEach((r,y)=>{for(let x=0;x<r.length;){const c=r[x];let n=1;while(x+n<r.length&&r[x+n]===c)n++;if(c)by[c]=(by[c]||'')+`M${x} ${y}h${n}v1h-${n}z`;x+=n;}});
  for(const c in by){const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',by[c]);p.setAttribute('fill',c);s.append(p);}
  return s;
};
const px=(rows,vb,edge)=>draw(rows.map(r=>[...r].map(c=>c==='k'&&edge||C[c.toLowerCase()])),vb);
const icon=n=>draw(PIX.draw(n),'0 0 32 32');
const mini=n=>px(A[n].split('\n'),'0 0 16 16',PIX.edge[n]);
const glyph={min:['.....','.....','.....','.....','kkkkk'],x:['k...k','.k.k.','..k..','.k.k.','k...k'],max:['kkkkkkk','kkkkkkk','k.....k','k.....k','k.....k','k.....k','kkkkkkk'],res:['..kkkkk','..kkkkk','kkkkk.k','kkkkk.k','k...kkk','k...k..','kkkkk..']};

// ---------- 도우미 ----------
const el=(t,p={},...kids)=>{const e=document.createElement(t);for(const k in p)k in e?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...kids);return e;};
const tags=(a,cls='')=>el('ul',{className:'tags '+cls},...a.map(x=>el('li',{textContent:x})));
// 초성 버튼으로 골라 보는 목록 : ㄱㄴㄷ순으로 묶고, 이모지로 시작하는 건 맨 위에 둬요
const CHO='ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ',CHO19='ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅㅇㅈㅈㅊㅋㅌㅍㅎ';
const cho=t=>{const c=(t.match(/^[\s(['"]*(.)/u)||[])[1]||'',n=c.charCodeAt(0)-0xAC00;return n>=0&&n<11172?CHO19[Math.floor(n/588)]:/[A-Za-z0-9]/.test(c)?'A-Z':'';};
const chos=a=>{
  const by={};a.forEach(t=>(by[cho(t)]=by[cho(t)]||[]).push(t));
  const bare=t=>t.replace(/^[\s(['"]+/,'');
  const list=['',...CHO,'A-Z'].filter(k=>by[k]).map(k=>{if(k)by[k].sort((x,y)=>bare(x).localeCompare(bare(y),'ko'));const d=el('div',{className:'cg'},el('b',{textContent:k||'♥'}),tags(by[k]));d.k=k;return d;});
  const pad=el('div',{className:'cho'});
  [...CHO,'A-Z'].filter(k=>by[k]).forEach(k=>{
    const b=el('button',{textContent:k});b.setAttribute('aria-pressed',false);
    b.onclick=()=>{const on=b.getAttribute('aria-pressed')==='true'?'':k; // 한 번 더 누르면 다시 다 보여요
      [...pad.children].forEach(x=>x.setAttribute('aria-pressed',x.textContent===on));list.forEach(d=>{d.hidden=!!on&&d.k!==on;d.classList.toggle('one',!!on);});};
    pad.append(b);
  });
  return [pad,...list];
};
const copy=(text,label='복사')=>{const b=el('button',{className:'btn',textContent:label});
  b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(text);}catch(e){ok=false;}
    b.textContent=ok?'복사됨':'길게 눌러 복사';setTimeout(()=>b.textContent=label,1500);};return b;};
// 배너 : 늘 최신 그림을 보여 주고, 다른 홈페이지에 붙일 코드를 복사해요
const banners=()=>ME.banners.map(b=>{const now=b.now||b.img,code=`<a href="${ME.bannerUrl}" target="_blank"><img src="${ME.bannerUrl+b.img}" width="${b.w}" height="${b.h}" alt="${ME.name}"></a>`;
  return el('div',{className:'bn'},el('img',{src:now,width:b.w,height:b.h,alt:ME.name+' 배너 '+b.w+'x'+b.h,draggable:false}),el('div',{},el('a',{className:'btn',href:now,download:b.img.split('/').pop(),textContent:'다운로드'}),copy(code,'코드 복사')));});
// 등장 연출 : 줄무늬로 닫혔다가 열리면서 대화창이 떠요. 내용은 data.js 의 intro 에서 고쳐요
const IC={k:'#4a2f22',d:'#8a6238',w:'#ffefb8',h:'#fffdf3',p:'#ff8fa6'};
const spr=(t,cls)=>{const a=t.split('\n'),v=draw(a.map(l=>[...l].map(c=>IC[c])),`0 0 ${a[0].length} ${a.length}`);v.setAttribute('class','px '+cls);return v;};
const WHO=`........kkkk........
......kkddddkk......
.....kddddddddk.....
....kddddddddddk....
....kdddwwwwdddk....
...kdddwwddwwdddk...
...kdddddddwwdddk...
...kddddddwwddddk...
...kdddddwwdddddk...
...kdddddwwdddddk...
...kddddddddddddk...
....kddddwwddddk....
....kddddwwddddk....
.....kddddddddk.....
....kkddddddddkk....
...kddddddddddddk...
..kddddddddddddddk..
..kddddddddddddddk..
..kddddddddddddddk..
..kkkkkkkkkkkkkkkk..`;
const HEART=`.kk.kk.
kppkppk
kphpppk
kpppppk
.kpppk.
..kpk..
...k...`;
const ARROW=`kkkkkkk
.kkkkk.
..kkk..
...k...`;
const intro=(o,swap)=>{
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
  const bars=Array.from({length:10},(_,i)=>el('span',{className:'st'+(i%2?' r':''),style:`top:${i*10}%`}));
  const face=el('div',{className:'fr'},o.face?el('img',{src:o.face,alt:''}):spr(WHO,'who'));
  const txt=el('p'),say=el('div',{className:'fr tk'},txt,spr(ARROW,'ar'),el('i',{},spr(HEART,'ht')));
  const talk=el('div',{className:'talk',hidden:true},face,say),d=el('dialog',{className:'intro',tabIndex:-1},talk,...bars);
  d.setAttribute('aria-label','등장 화면');txt.setAttribute('aria-live','polite');
  let tap=()=>{},end=false;
  const close=()=>{if(!end){end=true;swap();d.close();d.remove();}};
  d.oncancel=e=>{e.preventDefault();close();};d.onclick=()=>tap();
  d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)tap();}};
  document.body.append(d);d.showModal();d.focus();
  (async()=>{
    if(!calm){await wait(40);d.classList.add('shut');await wait(520);}
    if(end)return;
    swap();talk.hidden=false;d.classList.add('dim','out');await wait(560);
    for(const line of o.lines){
      let skip=calm;tap=()=>{skip=true;};
      for(let i=1;i<=line.length&&!skip&&!end;i++){txt.textContent=line.slice(0,i);await wait(40);}
      if(end)return;
      txt.textContent=line;await new Promise(r=>{tap=r;});
    }
    close();
  })();
};
const tabbed=(id,map)=>{
  const bar=el('div',{className:'tabs'}),body=el('div',{className:'in',id:id+'-panel'});body.setAttribute('role','tabpanel');
  bar.setAttribute('role','tablist');
  Object.keys(map).forEach((name,i)=>{
    const b=el('button',{textContent:name});b.setAttribute('role','tab');b.setAttribute('aria-controls',body.id);
    const show=()=>{[...bar.children].forEach(x=>x.setAttribute('aria-selected',x===b));body.replaceChildren(...map[name]());body.scrollTop=0;b.scrollIntoView({block:'nearest',inline:'nearest'});};
    const o=id==='gallery'&&ME.intro[name];
    b.onclick=()=>o&&b.getAttribute('aria-selected')!=='true'?intro(o,show):show();
    bar.append(b);if(!i){b.setAttribute('aria-selected',true);body.append(...map[name]());}else b.setAttribute('aria-selected',false);
  });
  return [bar,body];
};
const inn=(...k)=>[el('div',{className:'in'},...k)];

// ---------- 창 목록 ----------
const viewer=document.getElementById('viewer');
// 작은 미리보기는 img/thumb/ 에서 찾고(파일 이름의 영문·숫자만 남긴 .webp), 없으면 원본을 줄여서 그려요
let busy=Promise.resolve();
const thumb=async c=>{
  const im=new Image(),o=c.dataset.src;
  try{im.src='img/thumb/'+o.slice(o.lastIndexOf('/')+1).replace(/\.\w+$/,'').replace(/[^0-9A-Za-z_-]/g,'')+'.webp';await im.decode();}
  catch(e){try{im.src=o;await im.decode();}catch(e){return;}}
  const s=Math.min(1,400/Math.min(im.naturalWidth,im.naturalHeight)),x=c.getContext('2d');
  c.width=im.naturalWidth*s;c.height=im.naturalHeight*s;x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);c.classList.add('ok');im.src='';
};
const see=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){see.unobserve(e.target);busy=busy.then(()=>e.target.isConnected&&thumb(e.target));}}),{rootMargin:'200px'});
const save=el('a',{className:'btn pk',textContent:'다운로드'});const pix=el('a',{className:'btn',target:'_blank',rel:'noopener',textContent:'픽시브에서 보기'});viewer.append(el('div',{className:'dl'},pix,save));
const pin=['.....kkkkk..','....kpppppk.','...kphhppppk','...kphhppppk','...kpppppppk','...kppppprrk','...kkppprrrk','..kskrrrrrk.','.ksk.kkkkk..','ksk.........','kk..........']; // 고정된 그림에 꽂는 핀
const shot=(g,tab,i)=>{
  const c=el('canvas',{width:1,height:1}),name=g.title||tab;c.dataset.src=g.img;c.style.objectPosition=g.pos||'50% 15%';see.observe(c);
  const b=el('button',{},el('i',{},c),...(g.title?[el('span',{textContent:g.title})]:[]),...(g.date&&!g.credit?[el('small',{textContent:g.date})]:[]));
  if(g.pin){const p=px(pin,'0 0 12 11');p.setAttribute('class','px pin');b.append(p);}
  b.setAttribute('aria-label',(g.title||tab+' '+(i+1)+'번 그림 크게 보기')+(g.pin?' (고정됨)':''));
  b.onclick=()=>{viewer.querySelector('h2').textContent=name;const im=viewer.querySelector('img');im.removeAttribute('src');im.src=g.img;im.alt=name;
    save.hidden=!!g.credit||ME.noSave.includes(tab);pix.hidden=!g.pixiv;pix.href=g.pixiv||'#';save.parentNode.hidden=save.hidden&&pix.hidden;save.href=g.img;save.download=(g.title||tab+' '+(i+1)).replace(/[\\/:*?"<>|]/g,'')+g.img.slice(g.img.lastIndexOf('.'));viewer.showModal();save.blur();fly(b.getBoundingClientRect(),viewer.getBoundingClientRect());};
  return el('li',{},b);
};
const WINS=[
 {id:'profile',name:'프로필',icon:'star',x:150,y:26,w:400,make:()=>inn(
   el('div',{className:'who'},el('img',{src:ME.photo,alt:'',draggable:false}),
     el('div',{},el('h1',{textContent:ME.name}),el('p',{className:'mut',textContent:ME.sub}),el('p',{className:'say',textContent:ME.catch}))),
   el('dl',{},...ME.profile.flatMap(([k,v])=>[el('dt',{textContent:k}),el('dd',{textContent:v})])),
   el('p',{className:'hello',textContent:ME.hello}),
   el('div',{className:'go'},el('a',{className:'btn pk',href:'#links',textContent:'링크'}),el('a',{className:'btn',href:'#gallery',textContent:'갤러리'})))},
 {id:'links',name:'링크',icon:'heart',x:584,y:58,w:360,st:ME.links.length+'개 항목',make:()=>inn(...ME.links.map(l=>
   el('a',{className:'ln',href:l.url,target:'_blank',rel:'noopener'},icon(l.icon),el('b',{textContent:l.title}),el('small',{textContent:l.note}))),...(ME.banners?.length?[el('h3',{textContent:'배너'}),...banners()]:[]))},
 {id:'gallery',name:'갤러리',icon:'image',x:250,y:44,w:640,st:Object.values(ME.gallery).flat().length+'개 항목',make:()=>tabbed('gallery',Object.fromEntries(Object.entries(ME.gallery).map(([k,a])=>
   [k,()=>[a.length?el('ul',{className:'shots'},...a.map(g=>typeof g==='string'?{img:g}:g.credit?{...g,title:'© '+g.credit}:g).sort((x,y)=>!!y.pin-!!x.pin||(y.date||'').localeCompare(x.date||'')).map((g,i)=>shot(g,k,i))):el('p',{className:'none',textContent:'아직 비어 있어요. 곧 채워질 거예요!'})]])))},
 {id:'games',name:'게임',icon:'game',x:330,y:70,w:440,make:()=>tabbed('games',{
   '친구 코드':()=>ME.codes.map(([g,c])=>el('div',{className:'code'},el('small',{textContent:g}),el('span',{textContent:c}),copy(c))),
   '하는 게임':()=>[el('p',{className:'grp',textContent:ME.gamesNote}),...chos(ME.games)]})},
 {id:'likes',name:'💛',icon:'yheart',x:290,y:52,w:500,make:()=>tabbed('likes',Object.fromEntries(Object.entries(ME.likes).map(([k,gs])=>
   [k,()=>gs.flatMap(([h,a])=>[...(h?[el('p',{className:'grp',textContent:h})]:[]),...(a.length>7?chos(a):[tags(a)])])])))},
 {id:'notice',name:'🐾',icon:'paw',x:400,y:90,w:400,make:()=>inn(...ME.notice.flatMap(([h,a])=>[el('h3',{textContent:h}),Array.isArray(a)?tags(a):el('p',{textContent:a})]))},
 {id:'guest',name:'방명록',icon:'guest',x:300,y:38,w:620,make:()=>{const c=makeChat(),w=WINS.find(w=>w.id==='guest');w.open=c.start;w.chat=c;return [el('div',{className:'chat'},c.side,c.room)];}},
 {id:'contact',name:'연락처',icon:'mail',x:360,y:80,w:420,make:()=>inn(
   el('div',{className:'mail'},el('a',{href:'mailto:'+ME.mail,textContent:ME.mail}),copy(ME.mail,'주소 복사')),
   el('p',{className:'mut',textContent:ME.mailNote}),
   el('h3',{textContent:'의뢰할 때 알려 주세요'}),el('ul',{className:'ask'},...ME.ask.map(t=>el('li',{textContent:t}))))},
];

// ---------- 윈도우 느낌 : 커서, 메뉴, 알림 상자, 켜는 화면 ----------
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const pic=(rows,col)=>{const c=el('canvas',{width:rows[0].length,height:rows.length}),x=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((k,i)=>{if(col[k]){x.fillStyle=col[k];x.fillRect(i,y,1,1);}}));return `url(${c.toDataURL()})`;};
root.style.setProperty('--cur',pic(`kk..........
kwk.........
kwwk........
kwwwk.......
kwwwwk......
kwwwwwk.....
kwwwwwwk....
kwwwwwwwk...
kwwwwwwwwk..
kwwwwwwwwwk.
kwwwwwwwwwwk
kwwwwwwkkkkk
kwwwkwwk....
kwwkkwwk....
kwk..kwwk...
kk...kwwk...
......kwwk..
......kwwk..
.......kk...`.split('\n'),{k:'#4a2f22',w:'#fffdf3'})+' 0 0,default');
root.style.setProperty('--upa',pic(['........','........','...kk...','..kkkk..','.kkkkkk.','kkkkkkkk','........','........'],{k:'#4a2f22'}));
root.style.setProperty('--dna',pic(['........','........','kkkkkkkk','.kkkkkk.','..kkkk..','...kk...','........','........'],{k:'#4a2f22'}));
const keep=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v);}catch(e){return null;}};
if(keep('winBg'))root.dataset.bg=keep('winBg');
// 켜는 화면 : 창을 닫기 전까지 한 번만 보여요
try{if(!sessionStorage.winOn&&!calm&&!location.hash&&!/[?&]code=/.test(location.search)){sessionStorage.winOn=1;const b=el('div',{className:'boot'},icon('star'),el('b',{textContent:'MY PAGE 98'}),el('i'));b.onclick=()=>b.remove();document.body.append(b);setTimeout(()=>b.remove(),650);}}catch(e){}
// 펼침 메뉴 : 항목은 [이름, 할 일, 표시], 구분선은 0
let pm=null,pmBy=null;
const shut=()=>{pm?.remove();pm=null;pmBy?.classList.remove('on');pmBy=null;};
const key=t=>{const m=t.match(/^(.*)\((\w)\)$/);return m?[m[1]+'(',el('u',{textContent:m[2]}),')']:[t];};
const popup=(items,x,y,by)=>{shut();pmBy=by||null;by?.classList.add('on');
  pm=el('div',{className:'pm'},...items.map(t=>{if(!t)return el('hr');const b=el('button',{className:t[2]?'ck':''},...key(t[0]));b.setAttribute('role',t.length>2?'menuitemcheckbox':'menuitem');if(t.length>2)b.setAttribute('aria-checked',!!t[2]);b.onclick=()=>{shut();t[1]();};return b;}));
  pm.setAttribute('role','menu');document.body.append(pm);const low=document.querySelector('.task').offsetTop;
  pm.style.left=Math.max(4,Math.min(x,innerWidth-pm.offsetWidth-8))+'px';pm.style.top=Math.max(4,y+pm.offsetHeight>(y>=low?0:low)?Math.min(y,low+4)-pm.offsetHeight:y)+'px';
  pm.onkeydown=e=>{const a=[...pm.querySelectorAll('button')],i=a.indexOf(document.activeElement),d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();a[(i+d+a.length)%a.length].focus();}else{const h=e.key.length===1&&a.find(b=>b.querySelector('u')?.textContent.toLowerCase()===e.key.toLowerCase());if(h)h.click();}};
  if(by&&!by.matches(':hover'))pm.querySelector('button').focus();};
document.addEventListener('pointerdown',e=>{if(pm&&!pm.contains(e.target)&&!(pmBy&&pmBy.contains(e.target)))shut();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){shut();menu.hidden=true;start.setAttribute('aria-expanded',false);}});
addEventListener('blur',shut);addEventListener('resize',shut);
// 알림 상자
const alertBox=(title,ic,text)=>{const d=el('dialog',{className:'win box'}),ok=el('button',{className:'btn',textContent:'확인'});ok.onclick=()=>d.close();d.onclose=()=>d.remove();
  d.append(el('div',{className:'tb'},el('h2',{textContent:title}),ctl('x','닫기',()=>d.close())),el('p',{},icon(ic),el('span',{textContent:text})),el('div',{},ok));d.setAttribute('aria-label',title);document.body.append(d);d.showModal();ok.focus();};
const about=()=>alertBox('MY PAGE 98 정보','star','MY PAGE 98\n'+ME.name+'의 개인 컴퓨터\n"'+ME.catch+'"');
// 제목줄이 날아가는 효과
const fly=(a,b)=>{if(calm||!a||!b||!a.width||!b.width)return Promise.resolve();const d=el('div',{className:'zr'});document.body.append(d);const k=q=>({left:q.left+'px',top:q.top+'px',width:q.width+'px'});
  return Promise.race([d.animate([k(a),k(b)],{duration:210,easing:'steps(9,end)',fill:'both'}).finished,new Promise(r=>setTimeout(r,330))]).catch(()=>{}).then(()=>d.remove());};

// ---------- 창 열고 닫기 ----------
const main=document.querySelector('main'),open=document.getElementById('open'),start=document.getElementById('start'),menu=document.getElementById('menu');
const wide=matchMedia('(min-width:820px)');
let z=1,live=false,hit=null; // hit : 방금 누른 아이콘 (창이 여기서 나와요)
document.addEventListener('click',e=>{hit=e.target.closest('a[href^="#"]');if(hit?.closest('.menu'))hit=start;},true);
const tops=()=>WINS.filter(w=>!w.el.hidden).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex)[0];
const mark=()=>{const t=tops();WINS.forEach(w=>{w.el.classList.toggle('act',w===t);w.task.hidden=!w.on||(!wide.matches&&w.id==='profile');w.task.classList.toggle('on',w===t);});if(t&&t.open)t.open();};
const show=w=>{
  const was=w.el.hidden;
  if(!wide.matches)WINS.forEach(o=>{if(o!==w&&o.id!=='profile'){o.el.hidden=true;}});
  if(!wide.matches&&w.el.hidden){w.at=null;w.el.style.transform='';} // 폰에서 다시 열면 제자리로
  w.on=true;w.el.hidden=false;w.el.style.zIndex=wide.matches||w.id!=='profile'?50+z++:'';
  if(wide.matches){const m=main.clientWidth;if(!w.sized)w.el.style.width=Math.min(w.w,m-130)+'px';if(!w.moved)w.el.style.left=Math.max(110,Math.min(w.x,m-w.w-14))+'px',w.el.style.top=w.y+'px',w.sized||(w.el.style.maxHeight=`calc(100dvh - var(--bar) - ${w.y+8}px)`);}
  mark();
  if(was&&live){const a=w.min?w.task:hit;hit=null;w.min=false;const t=w.fly=(w.fly||0)+1;if(a?.isConnected){w.el.style.visibility='hidden';fly(a.getBoundingClientRect(),w.el.getBoundingClientRect()).then(()=>{if(t===w.fly)w.el.style.visibility='';});}}
};
// 최대화와 되돌리기
const full=w=>{const a=w.el.getBoundingClientRect(),on=w.el.classList.toggle('max');w.mx.replaceChildren(px(glyph[on?'res':'max'],'0 0 7 7'));w.mx.setAttribute('aria-label',w.name+(on?' 이전 크기로':' 최대화'));w.el.style.visibility='hidden';const t=w.fly=(w.fly||0)+1;fly(a,w.el.getBoundingClientRect()).then(()=>{if(t===w.fly)w.el.style.visibility='';});};
const sysm=w=>[[w.el.classList.contains('max')?'이전 크기로(R)':'최대화(X)',()=>{if(w.el.hidden)show(w);full(w);}],['최소화(N)',()=>{if(!w.el.hidden)hide(w);}],0,['닫기(C)',()=>hide(w,true)]];
// 메뉴 줄
const bar=w=>{const m={'파일(F)':()=>[['최소화(N)',()=>hide(w)],0,['닫기(C)',()=>hide(w,true)]],
  '보기(V)':()=>[...({links:[['큰 아이콘(G)',()=>w.el.classList.add('big'),w.el.classList.contains('big')],['자세히(D)',()=>w.el.classList.remove('big'),!w.el.classList.contains('big')],0],gallery:[['큰 그림(G)',()=>w.el.classList.remove('sml'),!w.el.classList.contains('sml')],['작은 그림(M)',()=>w.el.classList.add('sml'),w.el.classList.contains('sml')],0]}[w.id]||[]),[w.el.classList.contains('max')?'이전 크기로(R)':'최대화(X)',()=>full(w)]],
  '도움말(H)':()=>[['MY PAGE 98 정보(A)',about]]};
  return el('div',{className:'mb'},...Object.keys(m).map(k=>{const b=el('button',{},...key(k)),go=()=>{const q=b.getBoundingClientRect();popup(m[k](),q.left,q.bottom,b);};b.setAttribute('aria-haspopup','menu');
    b.onclick=()=>pmBy===b?shut():go();b.onpointerenter=e=>{if(e.pointerType==='mouse'&&pmBy&&pmBy!==b&&b.parentNode.contains(pmBy))go();};return b;}));};
const hide=(w,close)=>{const a=w.el.getBoundingClientRect();w.fly=(w.fly||0)+1;w.el.style.visibility='';w.el.hidden=true;w.min=!close;if(close){w.on=false;if(w.el.classList.contains('max'))w.el.classList.remove('max'),w.mx.replaceChildren(px(glyph.max,'0 0 7 7')),w.mx.setAttribute('aria-label',w.name+' 최대화');}else fly(a,w.task.getBoundingClientRect());if(location.hash==='#'+w.id)history.replaceState(null,'',location.pathname);mark();};
const go=()=>{
  const w=WINS.find(w=>'#'+w.id===location.hash);
  if(w)show(w);
  else if(!wide.matches){WINS.forEach(o=>{if(o.id!=='profile'&&!o.el.hidden)o.min=true;o.el.hidden=o.id!=='profile';});mark();}
};
const ctl=(g,label,fn)=>{const b=el('button',{className:'ctl'},px(glyph[g],g==='max'?'0 0 7 7':'0 0 5 5'));b.setAttribute('aria-label',label);b.onclick=fn;return b;};

WINS.forEach(w=>{
  const ctls=el('span',{className:'ctls'},ctl('min',w.name+' 최소화',()=>hide(w)),w.mx=ctl('max',w.name+' 최대화',()=>full(w)),ctl('x',w.name+' 닫기',()=>hide(w,true)));
  const tb=el('div',{className:'tb'},mini(w.icon),el('h2',{textContent:w.name}),ctls),si=tb.firstChild;
  si.onclick=()=>{const b=si.getBoundingClientRect();popup(sysm(w),b.left-6,b.bottom+7);};si.ondblclick=()=>{shut();hide(w,true);};
  tb.ondblclick=e=>{if(!e.target.closest('button,svg')&&(wide.matches||w.id!=='profile'))full(w);};
  tb.oncontextmenu=e=>{e.preventDefault();if(wide.matches||w.id!=='profile')popup(sysm(w),e.clientX,e.clientY);};
  w.el=el('section',{className:'win'+(w.id==='profile'?'':' pop'),id:w.id,hidden:true},tb,...(w.id==='profile'?[]:[bar(w)]),...(/links|gallery/.test(w.id)?[el('div',{className:'ad'},'주소',el('span',{},mini(w.icon),'C:\\'+ME.name+'\\'+w.name))]:[]),...w.make());
  w.el.setAttribute('aria-label',w.name);
  if(w.st)w.el.append(el('div',{className:'st'},el('span',{textContent:w.st}),el('span',{textContent:'내 컴퓨터'})));
  w.el.addEventListener('pointerdown',()=>{if(wide.matches&&w!==tops()){w.el.style.zIndex=50+z++;mark();}});
  tb.onpointerdown=e=>{
    if(e.target.closest('button,svg')||!e.isPrimary||e.button||w.el.classList.contains('max'))return;
    if(!wide.matches){ // 폰 : 제목줄이 화면 밖으로 다 나가지 않는 만큼만 옮겨요
      const b=w.el.getBoundingClientRect(),[ox,oy]=w.at||[0,0],sx=e.clientX,sy=e.clientY,low=document.querySelector('.task').offsetTop-36;
      tb.setPointerCapture(e.pointerId);
      tb.onpointermove=m=>{
        const l=Math.max(90-b.width,Math.min(b.left+m.clientX-sx,innerWidth-90)),t=Math.max(0,Math.min(b.top+m.clientY-sy,low));
        w.at=[Math.round(ox+l-b.left),Math.round(oy+t-b.top)];w.el.style.transform=`translate(${w.at[0]}px,${w.at[1]}px)`;
      };
      tb.onpointerup=tb.onpointercancel=()=>{tb.onpointermove=null;};
      return;
    }
    // 컴퓨터 : 옛날 윈도우처럼 테두리만 먼저 움직이고, 놓으면 창이 옮겨져요
    const b=w.el.getBoundingClientRect(),dx=e.clientX-b.left,dy=e.clientY-b.top,q=el('div',{className:'rub'});let at=null;tb.setPointerCapture(e.pointerId);q.style.cssText=`width:${b.width}px;height:${b.height}px`;
    tb.onpointermove=m=>{if(!at&&Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<4)return;if(!at)document.body.append(q);at=[Math.max(60-b.width,Math.min(m.clientX-dx,innerWidth-60)),Math.max(0,Math.min(m.clientY-dy,innerHeight-80))];q.style.left=at[0]+'px';q.style.top=at[1]+'px';};
    tb.onpointerup=tb.onpointercancel=m=>{tb.onpointermove=tb.onpointerup=tb.onpointercancel=null;q.remove();if(at&&m.type==='pointerup'){w.moved=true;w.el.style.left=at[0]+'px';w.el.style.top=at[1]+'px';}};
  };
  // 오른쪽, 아래쪽, 모서리를 끌면 크기가 바뀌어요
  ['e','s','c'].forEach(k=>{const g=el('div',{className:'gr '+k});w.el.append(g);g.onpointerdown=e=>{if(e.button)return;const b=w.el.getBoundingClientRect(),q=el('div',{className:'rub'});let W=b.width,H=b.height;q.style.cssText=`left:${b.left}px;top:${b.top}px;width:${W}px;height:${H}px`;document.body.append(q);g.setPointerCapture(e.pointerId);
    g.onpointermove=m=>{if(k!=='s')W=Math.max(300,b.width+m.clientX-e.clientX);if(k!=='e')H=Math.max(200,Math.min(b.height+m.clientY-e.clientY,innerHeight-48-b.top));q.style.width=W+'px';q.style.height=H+'px';};
    g.onpointerup=g.onpointercancel=m=>{g.onpointermove=g.onpointerup=g.onpointercancel=null;q.remove();if(m.type!=='pointerup')return;w.sized=w.moved=true;if(k!=='s')w.el.style.width=W+'px';if(k!=='e'){w.el.style.height=H+'px';w.el.style.maxHeight='none';}};};});
  w.task=el('button',{hidden:true,title:w.name},mini(w.icon),el('span',{textContent:w.name}));w.task.oncontextmenu=e=>{e.preventDefault();popup(sysm(w),e.clientX,e.clientY);};
  w.task.onclick=()=>w===tops()?hide(w):show(w);
  open.append(w.task);main.append(w.el);
  const item=()=>{const a=el('a',{href:'#'+w.id},icon(w.icon),el('span',{textContent:w.name}));a.addEventListener('click',()=>{if(location.hash==='#'+w.id)show(w);});return a;};
  document.querySelector('.icons').append(item());
  menu.querySelector('div').append(item());
});
// data.js 의 링크 중 desk 가 있는 것은 바탕화면과 시작 메뉴에도 보여요 (새 탭으로 열림)
ME.links.filter(l=>l.desk).forEach(l=>[document.querySelector('.icons'),menu.querySelector('div')].forEach(box=>
  box.append(el('a',{href:l.url,target:'_blank',rel:'noopener'},icon(l.icon),el('span',{textContent:l.desk})))));
addEventListener('hashchange',go);
// 컴퓨터에서는 목록을 마우스로 끌어서 옆으로 넘겨요 (폰은 손가락으로 밀면 돼요)
document.addEventListener('pointerdown',e=>{
  const t=e.pointerType==='mouse'&&e.target.closest('.cg .tags');if(!t)return;
  const x=e.clientX+t.scrollLeft,mv=m=>{t.scrollLeft=x-m.clientX;};
  addEventListener('pointermove',mv);addEventListener('pointerup',()=>removeEventListener('pointermove',mv),{once:true});
});
wide.addEventListener('change',()=>location.reload());
document.addEventListener('contextmenu',e=>{if(/^(IMG|CANVAS)$/.test(e.target.tagName))e.preventDefault();});

start.prepend(mini('star'));
start.onclick=()=>{menu.hidden=!menu.hidden;start.setAttribute('aria-expanded',!menu.hidden);};
document.addEventListener('click',e=>{if(!e.target.closest('#start')){menu.hidden=true;start.setAttribute('aria-expanded',false);}});
viewer.querySelector('.tb').append(ctl('x','닫기',()=>viewer.close()));
viewer.onclick=e=>{if(e.target===viewer)viewer.close();};

// 바탕화면 : 오른쪽 클릭(폰은 길게 누르기) 메뉴, 끌어서 고르기, 바탕화면 보기 단추
const icons=document.querySelector('.icons'),blank=t=>t===document.body||t===root||t===main||t===icons,less=()=>WINS.forEach(w=>{if(!w.el.hidden&&(wide.matches||w.id!=='profile'))hide(w);}),pick=a=>[...icons.children].forEach(x=>x.classList.toggle('sel',!!a&&a.includes(x)));
const bgs=[['노랑',''],['체크무늬','check'],['분홍 물방울','dot'],['민트','mint']];
document.addEventListener('contextmenu',e=>{const a=e.target.closest('.icons a');
  if(a){e.preventDefault();pick([a]);popup([['열기(O)',()=>a.click()],0,['등록 정보(R)',()=>{const w=WINS.find(w=>a.getAttribute('href')==='#'+w.id);alertBox(a.textContent+' 등록 정보',w?w.icon:'paint',w?`이름: ${w.name}\n위치: C:\\${ME.name}\n${w.st||'응용 프로그램'}`:`이름: ${a.querySelector('span').textContent}\n종류: 인터넷 바로 가기`);}]],e.clientX,e.clientY);}
  else if(blank(e.target)){e.preventDefault();popup([['새로 고침(E)',()=>{icons.classList.add('re');setTimeout(()=>icons.classList.remove('re'),110);}],['모든 창 최소화(M)',less],0,...bgs.map(([n,v])=>['배경: '+n,()=>{root.dataset.bg=v;keep('winBg',v);},(root.dataset.bg||'')===v]),0,['MY PAGE 98 정보(A)',about]],e.clientX,e.clientY);}});
document.addEventListener('pointerdown',e=>{if(!blank(e.target)||e.button)return;pick();if(e.pointerType!=='mouse')return;const q=el('div',{className:'mq'});document.body.append(q);
  const mv=m=>{const l=Math.min(e.clientX,m.clientX),t=Math.min(e.clientY,m.clientY),r=Math.max(e.clientX,m.clientX),b=Math.max(e.clientY,m.clientY);q.style.cssText=`left:${l}px;top:${t}px;width:${r-l}px;height:${b-t}px`;pick([...icons.children].filter(a=>{const k=a.getBoundingClientRect();return k.left<r&&k.right>l&&k.top<b&&k.bottom>t;}));},
    up=()=>{q.remove();removeEventListener('pointermove',mv);['pointerup','pointercancel','blur'].forEach(n=>removeEventListener(n,up));};addEventListener('pointermove',mv);['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,up));});
icons.addEventListener('click',e=>{const a=e.target.closest('a');if(a)pick([a]);});
{const b=el('button',{className:'qk',title:'바탕 화면 보기'},mini('image'));b.setAttribute('aria-label','바탕 화면 보기');let last=[];b.onclick=()=>{const v=WINS.filter(w=>!w.el.hidden).sort((a,b)=>a.el.style.zIndex-b.el.style.zIndex);if(v.length){last=v;less();}else last.forEach(show);};start.after(b);}
document.title=ME.name;
show(WINS[0]);
if(wide.matches){show(WINS[1]);show(WINS[0]);}
go();
setTimeout(()=>{live=true;});
// 방명록 새 글 수 : 바탕화면 아이콘과 시작 메뉴에 빨간 숫자로 보여요
{const g=WINS.find(w=>w.id==='guest'),as=[...document.querySelectorAll('.icons a[href="#guest"],.menu a[href="#guest"]')];
 const tr=el('button',{hidden:true},mini('guest'));tr.onclick=()=>show(g);document.querySelector('.tray').prepend(tr);
 g.chat.watch(n=>{tr.hidden=!n;tr.title=`방명록 새 글 ${n}개`;tr.setAttribute('aria-label',tr.title);as.forEach(a=>{a.querySelector('.bdg')?.remove();if(n)a.append(el('span',{className:'bdg',textContent:n>99?'99+':n}));a.setAttribute('aria-label',n?`방명록, 새 글 ${n}개`:'방명록');});},()=>!g.el.hidden&&tops()===g);}
const tick=()=>{const c=document.getElementById('clock');c.title=new Date().toLocaleDateString('ko-KR',{dateStyle:'full'});c.textContent=new Date().toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'});};
tick();setInterval(tick,5000);
}
