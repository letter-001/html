// =====================================================
// 방명록 (예시) : 글이 보는 사람의 브라우저에만 저장돼요.
// 방문자끼리 글을 나누려면 아래 local 의 subscribe / mutate 를 내 서버나 데이터베이스로 바꿔 주세요.
// =====================================================
const CHAT_FACES=['🐱','🐶','🐰','🦊','🐻','🐹','🐥','🐸'];
const CHAT_TINT=['#ffe2a8','#e9d3bd','#ffd9e4','#ffcfae','#e3c9ae','#ffe6c9','#fff0a0','#cdeeb5'];
// 서버 대신 쓰는 저장소
const local=(()=>{
  const K='pageChatLog',old=Date.now()-36e5;let on=null,a;try{a=JSON.parse(localStorage[K]);}catch{}
  if(!Array.isArray(a))a=[{id:1,name:'방문자',face:2,text:'안녕하세요!',at:old,owner:false,mine:false,to:null},{id:2,name:ME.name,face:0,text:'방문해 주셔서 감사합니다.',at:old+6e4,owner:true,mine:false,to:1}];
  const push=()=>{try{localStorage[K]=JSON.stringify(a);}catch{}if(on)on({items:a.map(m=>({...m})),more:false});};
  return {
    subscribe(_n,_a,f){on=f;push();return {close(){on=null;}};},
    async mutate(n,p){
      if(n==='remove'){a=a.filter(m=>m.id!==p.id);push();return null;}
      const id=Math.max(0,...a.map(m=>m.id))+1;a.push({id,name:p.name.trim(),face:p.face,text:p.text,at:Date.now(),owner:false,mine:true,to:p.to});push();return id;}};
})();
function makeChat(id='guest'){
  const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c.filter(x=>x!=null));return e;};
  let me;try{me=JSON.parse(localStorage.pageChat);}catch{}
  me=me&&me.key?me:{key:[...crypto.getRandomValues(new Uint8Array(24))].map(b=>b.toString(16).padStart(2,'0')).join(''),name:'',face:Math.random()*8|0};
  const keep=()=>{try{localStorage.pageChat=JSON.stringify(me);}catch{}};keep();
  const touch=matchMedia('(pointer:coarse)').matches;
  let naru,admin=null,live,data={items:[],more:false},limit=200,who=null,reply=null,picked=null,ready=false,sending=false;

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
  const setReply=m=>{reply=m;re.hidden=!m;if(m){re.firstChild.textContent=m.name+'님께 답장 : '+m.text.replace(/\s+/g,' ');text.focus();}};

  // 쓰는 칸
  const pick=el('button',{type:'button',className:'pick',onclick(){faces.hidden=!faces.hidden;pick.setAttribute('aria-expanded',!faces.hidden);}});
  const faces=el('div',{className:'faces',hidden:true},...CHAT_FACES.map((f,i)=>{const b=el('button',{type:'button',onclick(){me.face=i;keep();faces.hidden=true;pick.setAttribute('aria-expanded',false);self();pick.focus();}},face({face:i}));b.setAttribute('aria-label','얼굴 '+f);return b;}));
  const name=el('input',{className:'nm',maxLength:24,placeholder:'이름',value:me.name,autocomplete:'nickname',oninput(){me.name=name.value;keep();}});name.setAttribute('aria-label','이름');
  const as=el('b',{className:'as',textContent:ME.name});
  const text=el('textarea',{rows:1,placeholder:'메시지',maxLength:600,oninput(){grow();say('');},onkeydown(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!touch){e.preventDefault();form.requestSubmit();}}});text.setAttribute('aria-label','메시지');
  const grow=()=>{text.style.height='auto';text.style.height=Math.min(110,text.scrollHeight+text.offsetHeight-text.clientHeight)+'px';send.disabled=sending||!text.value.trim();};
  const send=el('button',{className:'send',disabled:true},'보내기');
  const form=el('form',{className:'cmp',noValidate:true,async onsubmit(e){
    e.preventDefault();if(sending)return;const t=text.value.trim();if(!t)return;
    if(!naru)return say('아직 연결하는 중이에요. 잠시 뒤에 보내 주세요.');
    if(!admin&&!name.value.trim()){say('이름을 적어 주세요.');name.focus();return;}
    // 관리자가 한 사람의 대화에서 쓰면 그 사람의 마지막 말에 답장으로 달려요
    const to=reply?reply.id:admin&&who?(data.items.findLast(m=>!m.owner&&m.name===who)||{}).id:null;
    sending=true;grow();
    try{const id=await (admin||naru).mutate('write',{name:name.value,face:me.face,text:t,to:to||null,key:me.key});
      text.value='';setReply(null);say('');if(who&&!(admin||who===name.value.trim()))who=null;jump=id;draw();if(!live)listen();
    }catch(x){say(x.message);}
    sending=false;grow();text.focus();}},
    re,faces,el('div',{className:'idr'},pick,name,as),el('div',{className:'txr'},text,send),err);
  const self=()=>{pick.replaceChildren(face(admin?{owner:true}:me));pick.disabled=!!admin;pick.setAttribute('aria-label','얼굴 고르기');name.hidden=!!admin;as.hidden=!admin;};

  // 말풍선
  let stick=true,jump=null;
  box.addEventListener('scroll',()=>{stick=box.scrollHeight-box.scrollTop-box.clientHeight<60;});
  const thread=m=>{const by=new Map(data.items.map(x=>[x.id,x]));let n=0;while(m&&m.owner&&m.to&&n++<20)m=by.get(m.to);return m&&!m.owner?m.name:null;};
  // 답장은 답장한 말 바로 아래에 모아요
  const nest=list=>{const has=new Set(list.map(m=>m.id)),kids=new Map(),top=[];
    list.forEach(m=>{if(m.to&&has.has(m.to))kids.set(m.to,[...(kids.get(m.to)||[]),m]);else top.push(m);});
    const out=[],put=(m,root)=>{out.push({m,root});(kids.get(m.id)||[]).forEach(k=>put(k,root));};top.forEach(m=>put(m,m));return out;};
  const draw=()=>{
    text.placeholder=admin&&who?who+'님께 답장':'메시지';
    const by=new Map(data.items.map(m=>[m.id,m])),rows=nest(who?data.items.filter(m=>m.owner?thread(m)===who:m.name===who):data.items),items=rows.map(r=>r.m);
    const out=[];if(data.more)out.push(el('li',{className:'dy'},el('button',{type:'button',className:'old',textContent:'이전 인사 더 보기',onclick(){limit=Math.min(1000,limit+200);stick=false;listen();}})));
    items.forEach((m,i)=>{
      const p=items[i-1],n=items[i+1],root=rows[i].root,late=day(m.at)!==day(root.at),same=(a,b)=>a&&b&&(a.to||0)===(b.to||0)&&a.name===b.name&&a.owner===b.owner&&a.mine===b.mine&&Math.abs(a.at-b.at)<6e5&&day(a.at)===day(b.at);
      if(m===root&&(!p||day(rows[i-1].root.at)!==day(m.at)))out.push(el('li',{className:'dy',textContent:day(m.at)}));
      const head=!same(p,m),tail=!same(m,n),to=m.to&&by.get(m.to);
      const bub=el('button',{type:'button',className:'bub',onclick(){picked=picked===m.id?null:m.id;draw();}},m.text);bub.setAttribute('aria-expanded',picked===m.id);
      let act=null;if(picked===m.id){const del=el('button',{type:'button',textContent:'지우기',async onclick(){if(!del.sure){del.sure=true;del.textContent='정말 지우기';return;}try{await (admin||naru).mutate('remove',{id:m.id,key:me.key});picked=null;}catch(x){say(x.message);}}});
        act=el('div',{className:'opt'},el('button',{type:'button',textContent:'답장',onclick(){picked=null;draw();setReply(m);}}),m.mine||admin?del:null);}
      out.push(el('li',{className:'ms'+(m.mine?' mine':'')+(m.owner?' host':'')+(tail?' tail':''),id:'say'+m.id},
        m.mine?null:tail?face(m):el('span',{className:'fc no'}),
        el('div',{className:'mc'},head&&!m.mine?el('small',{className:'by'},m.name,m.owner?el('em',{textContent:'주인장'}):null):null,
          m.to&&!(p&&(p.id===m.to||p.to===m.to))?el('small',{className:'qt',textContent:to?to.name+' : '+to.text.replace(/\s+/g,' '):'지워진 말에 답장'}):null,bub,act,tail?el('time',{textContent:(late?day(m.at)+' ':'')+hour(m.at)}):null)));
    });
    if(!items.length)out.push(el('li',{className:'none',textContent:ready?'아직 아무도 없어요. 첫 인사를 남겨 주세요!':'불러오는 중이에요…'}));
    const top=box.scrollTop;log.replaceChildren(...out);box.scrollTop=stick?box.scrollHeight:top;
    const at=jump&&log.querySelector('#say'+jump);if(at){jump=null;const a=at.getBoundingClientRect(),b=box.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)box.scrollTop+=a.bottom-b.bottom+14;if(at.nextSibling)stick=false;}
    // 대화 목록 : 다 같이 보기, 그 아래로 다녀간 사람 (최근 순)
    const seen=new Map();[...data.items].reverse().forEach(m=>{const k=m.owner?thread(m):m.name;if(!k)return;const o=seen.get(k)||{last:m};if(!m.owner&&!o.f)o.f=m;seen.set(k,o);});
    const row=(k,f,t,last)=>{const b=el('button',{type:'button',onclick(){who=k;stick=true;draw();}},f,el('span',{className:'pt'},el('b',{textContent:t}),last?el('i',{textContent:last.text.replace(/\s+/g,' ')}):null),last?el('small',{textContent:short(last.at)}):null);b.setAttribute('aria-pressed',who===k);return b;};
    const st=side.scrollLeft,sy=side.scrollTop;
    side.replaceChildren(row(null,face({owner:true}),'모두',data.items.at(-1)),...[...seen].filter(([,o])=>o.f).map(([k,o])=>row(k,face(o.f),k,o.last)));side.scrollLeft=st;side.scrollTop=sy;
  };
  const listen=()=>{if(live)live.close();live=naru.subscribe('list',{key:me.key,limit},d=>{const f=!ready;ready=true;if(admin)d.items.forEach(m=>{m.mine=m.owner;});data=d;if(who&&!d.items.some(m=>!m.owner&&m.name===who))who=null;say('');if(f)stick=true;draw();},{onError:e=>say(e.message)});};
  new ResizeObserver(()=>{if(stick)box.scrollTop=box.scrollHeight;}).observe(box);
  const room=el('div',{className:'room'},box,form);
  let begun=false;
  // 창을 처음 열 때 연결해요
  const start=async()=>{requestAnimationFrame(()=>{if(stick)box.scrollTop=box.scrollHeight;grow();});if(begun)return;begun=true;
    naru=local;self();listen();};
  self();draw();
  return {side,room,start};
}
