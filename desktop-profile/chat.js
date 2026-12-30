// =====================================================
// 방명록 (예시) : 글이 보는 사람의 브라우저에만 저장돼요.
// 방문자끼리 글을 나누려면 아래 local 의 subscribe / mutate 를 내 서버나 데이터베이스로 바꿔 주세요.
// 비밀글은 서버가 볼 수 없는 사람에게 { id, at, hidden: true } 만 보내야 진짜로 가려져요.
// =====================================================
const CHAT_FACES=['🐱','🐶','🐰','🦊','🐻','🐹','🐥','🐸'];
const CHAT_TINT=['#ffe2a8','#e9d3bd','#ffd9e4','#ffcfae','#e3c9ae','#ffe6c9','#fff0a0','#cdeeb5'];
// 서버 대신 쓰는 저장소
const local=(()=>{
  const K='macChatLog',old=Date.now()-36e5;let on=null,a;try{a=JSON.parse(localStorage[K]);}catch{}
  if(!Array.isArray(a))a=[{id:1,name:'방문자',face:2,text:'안녕하세요!',at:old,owner:false,mine:false,secret:false,to:null},{id:2,name:ME.name,face:0,text:'방문해 주셔서 감사합니다.',at:old+6e4,owner:true,mine:false,secret:false,to:1},{id:3,at:old+9e5,hidden:true}];
  const push=()=>{try{localStorage[K]=JSON.stringify(a);}catch{}if(on)on({items:a.map(m=>({...m})),more:false});};
  return {
    subscribe(_n,_a,f){on=f;push();return {close(){on=null;}};},
    async mutate(n,p){
      if(n==='remove'){a=a.filter(m=>m.id!==p.id);push();return null;}
      const id=Math.max(0,...a.map(m=>m.id))+1,up=a.find(m=>m.id===p.to);a.push({id,name:p.name.trim(),face:p.face,text:p.text,at:Date.now(),owner:false,mine:true,secret:!!(p.secret||up?.secret),to:p.to});push();return id;}};
})();
// skin : 화면의 움직임. swap 은 대화를 바꿀 때, after 는 목록을 그린 뒤에 불러요
function makeChat(id='guest',skin={}){
  const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c.filter(x=>x!=null));return e;};
  let me;try{me=JSON.parse(localStorage.macChat);}catch{}
  me=me&&me.key?me:{key:[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join(''),name:'',face:Math.random()*8|0};
  const keep=()=>{try{localStorage.macChat=JSON.stringify(me);}catch{}};keep();
  const touch=matchMedia('(pointer:coarse)').matches;
  let naru,admin=null,live,data={items:[],more:false},limit=200,who=null,reply=null,picked=null,secret=false,turn=0,ready=false,sending=false;

  const face=m=>{const s=el('span',{className:'fc'+(m.owner?' own':'')});s.setAttribute('aria-hidden','true');
    if(m.owner)s.append(el('img',{src:ME.photo,alt:'',width:34,height:34,draggable:false}));else{s.textContent=CHAT_FACES[m.face];s.style.background=CHAT_TINT[m.face];}return s;};
  const day=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?'오늘':d.toLocaleDateString('ko',{year:d.getFullYear()===n.getFullYear()?undefined:'numeric',month:'long',day:'numeric'});};
  const hour=t=>new Date(t).toLocaleTimeString('ko',{hour:'numeric',minute:'2-digit'});
  const short=t=>{const d=day(t);return d==='오늘'?hour(t):new Date(t).toLocaleDateString('ko',{month:'numeric',day:'numeric'});};

  const side=el('div',{className:'side ppl'});side.setAttribute('aria-label','대화 목록');
  const log=el('ol',{className:'log'}),box=el('div',{className:'logs',tabIndex:-1},log);
  const err=el('p',{className:'err',hidden:true});err.setAttribute('role','alert');
  const say=t=>{err.textContent=t||'';err.hidden=!t;};
  const re=el('div',{className:'re',hidden:true},el('span'),el('button',{type:'button',textContent:'취소',onclick(){setReply(null);}}));
  const setReply=m=>{reply=m;re.hidden=!m;mode();if(m){re.firstChild.textContent=m.name+'님께 답장 : '+m.text.replace(/\s+/g,' ');text.focus();}};

  // 쓰는 칸
  const pick=el('button',{type:'button',className:'pick',onclick(){faces.hidden=!faces.hidden;pick.setAttribute('aria-expanded',!faces.hidden);}});
  const faces=el('div',{className:'faces',hidden:true},...CHAT_FACES.map((f,i)=>{const b=el('button',{type:'button',onclick(){me.face=i;keep();faces.hidden=true;pick.setAttribute('aria-expanded',false);self();pick.focus();}},face({face:i}));b.setAttribute('aria-label','얼굴 '+f);return b;}));
  const name=el('input',{className:'nm',maxLength:24,placeholder:'이름',value:me.name,autocomplete:'nickname',oninput(){me.name=name.value;keep();}});name.setAttribute('aria-label','이름');
  const as=el('b',{className:'as',textContent:ME.name});
  // 비밀글 : 관리자와 글쓴이만 볼 수 있어요. 비밀글에 다는 답장은 늘 비밀이에요
  const goal=()=>reply||(admin&&who?data.items.findLast(m=>!m.owner&&m.name===who):null)||null;
  const lock=el('button',{type:'button',className:'lock',textContent:'🔒 비밀',onclick(){secret=!secret;mode();text.focus();}});
  const mode=()=>{const g=goal(),must=!!(g&&g.secret),on=must||secret;lock.disabled=must;lock.setAttribute('aria-pressed',on);
    text.placeholder=on?(admin?(g?g.name+'님만 보는 답장':'비밀 답장'):'관리자만 보는 메시지'):admin&&who?who+'님께 답장':'메시지';};
  const text=el('textarea',{rows:1,placeholder:'메시지',maxLength:600,oninput(){grow();say('');},onkeydown(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!touch){e.preventDefault();form.requestSubmit();}}});text.setAttribute('aria-label','메시지');
  const grow=()=>{text.style.height='auto';text.style.height=Math.min(110,text.scrollHeight+text.offsetHeight-text.clientHeight)+'px';send.disabled=sending||!text.value.trim();};
  const send=el('button',{className:'send',disabled:true},'보내기');
  const form=el('form',{className:'cmp',noValidate:true,async onsubmit(e){
    e.preventDefault();if(sending)return;const t=text.value.trim();if(!t)return;
    if(!naru)return say('아직 연결하는 중이에요. 잠시 뒤에 보내 주세요.');
    if(!admin&&!name.value.trim()){say('이름을 적어 주세요.');name.focus();return;}
    // 관리자가 한 사람의 대화에서 쓰면 그 사람의 마지막 말에 답장으로 달려요
    const to=(goal()||{}).id;
    sending=true;grow();
    try{const id=await (admin||naru).mutate('write',{name:name.value,face:me.face,text:t,to:to||null,key:me.key,secret});
      text.value='';setReply(null);say('');if(who&&!(admin||who===name.value.trim()))who=null;jump=id;draw();if(!live)listen();
    }catch(x){say(x.message);}
    sending=false;grow();text.focus();}},
    re,faces,el('div',{className:'idr'},pick,name,as,lock),el('div',{className:'txr'},text,send),err);
  const self=()=>{pick.replaceChildren(face(admin?{owner:true}:me));pick.disabled=!!admin;pick.setAttribute('aria-label','얼굴 고르기');name.hidden=!!admin;as.hidden=!admin;};

  // 말풍선
  let stick=true,jump=null,known=null;const born=new Map();
  box.addEventListener('scroll',()=>{stick=box.scrollHeight-box.scrollTop-box.clientHeight<60;});
  const thread=m=>{const by=new Map(data.items.map(x=>[x.id,x]));let n=0;while(m&&m.owner&&m.to&&n++<20)m=by.get(m.to);return m&&!m.owner?m.name:null;};
  // 말풍선 누르기 : 다시 그리지 않고 표시만 바꿔서, 시간과 버튼이 부드럽게 펼쳐질 수 있어요
  const pickMs=id=>{const was=picked;picked=id;for(const i of [was,id]){const li=i&&log.querySelector('#say'+i);if(!li)continue;const on=i===id;li.classList.toggle('on',on);li.querySelector('.bub').setAttribute('aria-expanded',on);
      const d=li.querySelector('.del');if(d&&!on){d.sure=false;d.textContent='지우기';}
      if(on)setTimeout(()=>{if(picked===id&&!stick)li.scrollIntoView({block:'nearest',behavior:'smooth'});},340);}};
  // 답장은 답장한 말 바로 아래에 모아요
  const nest=list=>{const has=new Set(list.map(m=>m.id)),kids=new Map(),top=[];
    list.forEach(m=>{if(m.to&&has.has(m.to))kids.set(m.to,[...(kids.get(m.to)||[]),m]);else top.push(m);});
    const out=[],put=(m,root)=>{out.push({m,root});(kids.get(m.id)||[]).forEach(k=>put(k,root));};top.forEach(m=>put(m,m));return out;};
  const drawLog=()=>{
    if(ready){if(known)data.items.forEach(m=>{if(!known.has(m.id))born.set(m.id,Date.now());});known=new Set(data.items.map(m=>m.id));}
    mode();
    const by=new Map(data.items.map(m=>[m.id,m])),rows=nest(who?data.items.filter(m=>m.owner?thread(m)===who:m.name===who):data.items),items=rows.map(r=>r.m);
    const out=[];if(data.more)out.push(el('li',{className:'dy'},el('button',{type:'button',className:'old',textContent:'이전 인사 더 보기',onclick(){limit=Math.min(1000,limit+200);stick=false;listen();}})));
    items.forEach((m,i)=>{
      const p=items[i-1],n=items[i+1],root=rows[i].root,late=day(m.at)!==day(root.at),same=(a,b)=>a&&b&&(a.to||0)===(b.to||0)&&a.secret===b.secret&&!a.hidden&&!b.hidden&&a.name===b.name&&a.owner===b.owner&&a.mine===b.mine&&Math.abs(a.at-b.at)<6e5&&day(a.at)===day(b.at);
      if(m===root&&(!p||day(rows[i-1].root.at)!==day(m.at)))out.push(el('li',{className:'dy',textContent:day(m.at)}));
      const head=!same(p,m),tail=!same(m,n),to=m.to&&by.get(m.to);
      if(m.hidden){out.push(el('li',{className:'ms tail shut'},el('span',{className:'bub',textContent:'🔒 비밀글이에요'}),el('time',{textContent:hour(m.at)})));return;}
      const bub=el('button',{type:'button',className:'bub',onclick(){pickMs(picked===m.id?null:m.id);}},m.text);bub.setAttribute('aria-expanded',picked===m.id);
      const del=m.mine||admin?el('button',{type:'button',className:'del',textContent:'지우기',async onclick(){if(!del.sure){del.sure=true;del.textContent='정말 지우기';return;}try{await (admin||naru).mutate('remove',{id:m.id,key:me.key});picked=null;}catch(x){say(x.message);}}}):null;
      const act=el('div',{className:'opt'},el('div',{},el('button',{type:'button',textContent:'답장',onclick(){pickMs(null);setReply(m);}}),del));
      out.push(el('li',{className:'ms'+(m.mine?' mine':'')+(m.owner?' host':'')+(tail?' tail':'')+(picked===m.id?' on':'')+(Date.now()-born.get(m.id)<600?' new':''),id:'say'+m.id},
        m.mine?null:tail?face(m):el('span',{className:'fc no'}),
        el('div',{className:'mc'},head&&!m.mine?el('small',{className:'by'},m.name):null,
          m.to&&!(p&&(p.id===m.to||p.to===m.to))?el('small',{className:'qt',textContent:to?to.name+' : '+to.text.replace(/\s+/g,' '):'지워진 말에 답장'}):null,el('div',{className:'bl'},bub,m.secret?el('span',{className:'lk',textContent:'🔒'}):null,el('time',{textContent:(late?day(m.at)+'\n':'')+hour(m.at)})),act)));
    });
    if(!items.length)out.push(el('li',{className:'none',textContent:ready?'아직 아무도 없어요. 첫 인사를 남겨 주세요!':'불러오는 중이에요…'}));
    // 막 도착한 말 : 다시 그려도 튀어나오는 움직임이 이어져요 (맥 버전에서만 움직여요)
    out.forEach(li=>{if(li.classList.contains('new'))li.querySelector('.bub').style.animationDelay=born.get(+li.id.slice(3))-Date.now()+'ms';});
    const top=box.scrollTop;log.replaceChildren(...out);box.scrollTop=stick?box.scrollHeight:top;
    const at=jump&&log.querySelector('#say'+jump);if(at){jump=null;const a=at.getBoundingClientRect(),b=box.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)box.scrollTop+=a.bottom-b.bottom+14;if(at.nextSibling)stick=false;}
  };
  // 다른 사람의 대화로 바꾸기 : 목록은 그대로 두고 고른 표시와 대화만 바꿔요
  const turnTo=(k,b)=>{if(who===k)return;const L=[...side.querySelectorAll('button')],dir=L.indexOf(b)>L.findIndex(x=>x.who===who)?1:-1;
    who=k;picked=null;stick=true;L.forEach(x=>x.setAttribute('aria-pressed',x===b));skin.after?.(side,who,true);(skin.swap||((d,f)=>f()))(dir,drawLog,log);};
  const draw=()=>{
    drawLog();
    // 대화 목록 : 다 같이 보기, 그 아래로 다녀간 사람 (최근 순)
    const seen=new Map();[...data.items].reverse().forEach(m=>{if(m.hidden)return;const k=m.owner?thread(m):m.name;if(!k)return;const o=seen.get(k)||{last:m};if(!m.owner&&!o.f)o.f=m;seen.set(k,o);});
    const row=(k,f,t,last)=>{const b=el('button',{type:'button',onclick(){turnTo(k,b);}},f,el('span',{className:'pt'},el('b',{textContent:t}),last?el('i',{textContent:last.text.replace(/\s+/g,' ')}):null),last?el('small',{textContent:short(last.at)}):null);b.setAttribute('aria-pressed',who===k);b.who=k;return b;};
    const st=side.scrollLeft,sy=side.scrollTop;
    side.replaceChildren(row(null,face({owner:true}),'모두',data.items.findLast(m=>!m.hidden)),...[...seen].filter(([,o])=>o.f).map(([k,o])=>row(k,face(o.f),k,o.last)));side.scrollLeft=st;side.scrollTop=sy;skin.after?.(side,who,false);
  };
  const listen=()=>{if(live)live.close();live=naru.subscribe('list',{key:me.key,limit},async d=>{
    // 관리자는 새 글이 있을 때마다 비밀글까지 다시 읽어요
    const t=++turn;if(admin)try{d=await admin.query('list',{limit});}catch(e){if(e.code==='AUTH_REQUIRED'){admin=null;self();}say(e.message);if(t!==turn)return;}
    if(t!==turn)return;const f=!ready;ready=true;data=d;if(who&&!d.items.some(m=>!m.owner&&m.name===who))who=null;if(f)stick=true;draw();count();},{onError:e=>say(e.message)});};
  const follow=new ResizeObserver(()=>{if(stick)box.scrollTop=box.scrollHeight;});follow.observe(box);follow.observe(log);
  const room=el('div',{className:'room'},box,form);
  let begun=false,badge=()=>{},looking=()=>false;
  // 새 글 수 : 이 브라우저에서 마지막으로 본 뒤에 남이 쓴 글이에요. 처음 온 손님은 0부터 세요
  const count=()=>{if(!ready)return;const last=data.items.reduce((n,m)=>Math.max(n,m.id),0);if(me.seen==null||(looking()&&!document.hidden&&me.seen<last)){me.seen=last;keep();}
    badge(data.items.filter(m=>m.id>me.seen&&!m.mine&&!m.hidden).length);};
  document.addEventListener('visibilitychange',count);
  addEventListener('storage',e=>{if(e.key==='macChat')try{const s=JSON.parse(e.newValue).seen;if(s>me.seen){me.seen=s;count();}}catch{}});
  // 창을 처음 열 때 연결해요
  const start=async()=>{requestAnimationFrame(()=>{if(stick)box.scrollTop=box.scrollHeight;grow();});count();if(begun)return;begun=true;
    naru=local;self();listen();};
  self();draw();
  // watch(새 글 수를 받을 함수, 방명록을 보고 있는지 알려 줄 함수) : 창을 열지 않아도 새 글을 세요
  return {side,room,start,mount(){skin.after?.(side,who,false);},watch(b,l){badge=b;looking=l;start();}};
}
