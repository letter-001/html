// =====================================================
// 바탕화면 도트 아이콘 (32x32) : 모양을 코드로 찍어요.
// 색 묶음은 [테두리, 어두운 테두리, 그림자, 바탕, 밝은 면, 반짝임] 순서예요.
// =====================================================
const PIX=(()=>{
const N=32;
const INK={
  pink:['#c2558f','#93377a','#f07fb0','#ffa9cb','#ffcde0','#fff4f8'],
  choco:['#8f5a30','#6b3f20','#b9793f','#dba062','#f0c795','#fff3e0'],
  gold:['#c47a1c','#96521f','#f2ab2e','#ffcf3f','#ffe37a','#fffbe6'],
  yel:['#cc8a3c','#a0603a','#f7b955','#ffd977','#ffeca8','#fffbe6'],
  mint:['#4ea58c','#34786f','#7fd6ab','#a9efc4','#d0fadd','#f5fff8'],
  milk:['#b08a5a','#8a6238','#f3e3c4','#fffdf8','#ffffff','#ffffff'],
};
const D='#4a2f22';
const box=(x,y,w,h,r=0)=>(a,b)=>a>=x&&b>=y&&a<x+w&&b<y+h&&!(Math.min(a-x,x+w-1-a)+Math.min(b-y,y+h-1-b)<r);
const ell=(cx,cy,rx,ry)=>(a,b)=>((a+.5-cx)/rx)**2+((b+.5-cy)/ry)**2<=1;
const poly=(p,r=0)=>(a,b)=>{
  const x=a+.5,y=b+.5;let i=false,m=1e9;
  p.forEach(([x1,y1],k)=>{const [x2,y2]=p[(k+1)%p.length];
    if(y1>y!==y2>y&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)i=!i;
    const t=Math.max(0,Math.min(1,((x-x1)*(x2-x1)+(y-y1)*(y2-y1))/((x2-x1)**2+(y2-y1)**2)));
    m=Math.min(m,Math.hypot(x-x1-t*(x2-x1),y-y1-t*(y2-y1)));});
  return i||m<=r;
};
const any=(...f)=>(a,b)=>f.some(g=>g(a,b));
const and=(f,g)=>(a,b)=>f(a,b)&&g(a,b);

function pad(){
  const g=Array.from({length:N},()=>Array(N).fill(null));
  const dot=(c,...ps)=>ps.forEach(([x,y,w=1,h=1])=>{for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)if(g[b]&&a>=0&&a<N)g[b][a]=c;});
  const fill=(m,c)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(m(x,y))g[y][x]=c;};
  // 왼쪽 위에서 빛이 오는 덩어리
  const body=(m,k,deep=2)=>{const [o,o2,s,b,l]=INK[k];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      if(m(x,y))g[y][x]=!m(x+1,y+deep)||!m(x+deep,y+1)?s:!m(x-1,y-1)||!m(x,y-1)?l:b;
      else if(m(x+1,y)||m(x,y+1))g[y][x]=o;
      else if(m(x-1,y)||m(x,y-1))g[y][x]=o2;
    }};
  const heart=(x,y,c,hi)=>{dot(c,[x+1,y,2],[x+4,y,2],[x,y+1,7,2],[x+1,y+3,5],[x+2,y+4,3],[x+3,y+5]);if(hi)dot(hi,[x+1,y+1]);};
  const spark=(x,y,c)=>{dot(c,[x,y-2,1,5],[x-2,y,5,1]);dot('#ffffff',[x,y]);};
  return {g,dot,fill,body,heart,spark};
}

// 통통한 하트 : 하이라이트와 옆의 반짝이가 같은 + 모양이에요
const PUFF=[[6,11],[4,13],[3,14],[3],[2],[2],[2],[2],[2],[2],[3],[3],[4],[5],[6],[7],[8],[9],[10],[11],[13]]; // 왼쪽 반의 줄별 시작·끝 칸
const puff=(p,ink,hi,sp)=>{
  p.body((a,b)=>{const r=PUFF[b-6];a=a<16?a:31-a;return !!r&&a>=r[0]&&a<=(r[1]||15);},ink,3);
  p.dot(hi,[10,9,1,5],[8,11,5,1]);p.spark(28,4,sp);
};
const DRAW={
  heart(p){puff(p,'pink','#ffffff','#ffd977');},
  yheart(p){puff(p,'gold','#ffffff','#ffa9cb');},
  paw(p){
    const paw=(x,y)=>any(ell(x,y+3.2,4.6,3.7),ell(x-5,y-1.6,1.7,2.3),ell(x-1.9,y-4.4,1.8,2.5),ell(x+1.9,y-4.4,1.8,2.5),ell(x+5,y-1.6,1.7,2.3));
    p.body(paw(9.5,20.5),'choco',1);p.body(paw(22.5,10.5),'choco',1);
    p.dot('#fff3e0',[7,22,2],[20,12,2]);
  },
  star(p){
    const s=[];for(let i=0;i<10;i++){const r=i%2?6.4:12.4,a=-Math.PI/2+i*Math.PI/5;s.push([16+r*Math.cos(a),17+r*Math.sin(a)]);}
    p.body(poly(s,1.7),'yel');
    p.dot('#fffbe6',[15,5,1,4],[14,8,1,3],[5,13,4]);
    p.dot(D,[12,15,2,3],[18,15,2,3]);p.dot('#ffffff',[12,15],[18,15]);
    p.dot('#ff9fa8',[9,18,2],[21,18,2]);p.dot('#a0603a',[15,18],[16,18]);
  },
  image(p){
    p.body(box(3,5,26,23,1),'milk');
    p.fill(box(6,8,20,15),'#a9d8ff');p.fill(box(6,8,20,4),'#8fcbfa');p.fill(box(6,12,20,3),'#cbe9ff');p.fill(box(6,17,20,2),'#ffd9e8');
    p.fill(ell(21,13,2.6,2.6),'#ffe58f');p.dot('#fffbe6',[20,11,2]);
    p.dot('#ffffff',[8,12,5],[9,11,3],[16,10,3]);
    const f=box(6,8,20,15);p.fill(and(f,ell(20,25,9,6.5)),'#a9efc4');p.fill(and(f,ell(10,25,8,7.5)),'#7fd6ab');p.dot('#d0fadd',[8,18,4],[18,19,4]);
    p.dot('#b08a5a',[5,7,22],[5,7,1,17]);p.dot('#ffffff',[26,8,1,16],[6,23,21]);
    p.heart(20,24,'#f07fb0');
    p.fill(poly([[11,3],[21,2],[21,6],[11,7]]),'#ffb9d6');p.dot('#ffdcea',[12,4,3],[17,3,3]);
  },
  game(p){
    p.body(any(poly([[8,11],[24,11],[27,22],[24,24],[20,20],[12,20],[8,24],[5,22]],2.2)),'gold');
    p.dot('#fffbe6',[8,10,5],[7,11]);
    p.fill(any(box(7,14,6,2),box(9,12,2,6)),D);p.dot('#96521f',[9,12,2],[7,14,2]);
    [[22,11,'#ff8f5a'],[20,13,'#a9efc4'],[24,13,'#ffa9cb'],[22,15,'#9fd6ff']].forEach(([x,y,c])=>{p.dot(c,[x,y,2,2]);p.dot('#ffffff',[x,y]);});
    p.dot('#6b3f20',[15,13,2],[15,15,2]);
    p.dot('#6b3f20',[15,6,2,3],[13,5,2],[11,4,2]);
  },
  warn(p){
    p.body(poly([[16,6],[27,25],[5,25]],2.6),'pink');
    p.dot('#fff4f8',[14,5,1,3],[13,8,1,2],[12,10,1,2]);
    p.fill(box(14,11,4,8,1),D);p.fill(box(15,19,2,1),D);p.fill(box(14,22,4,3,1),D);p.dot('#b08a5a',[14,12,1,3],[15,11]);
  },
  mail(p){
    const e=box(3,7,26,19,1);p.body(e,'milk');
    for(let i=0;i<10;i++){p.dot('#f3e3c4',[4+i,24-i],[27-i,24-i]);}
    p.fill(and(e,poly([[3,7],[29,7],[16,19]],.8)),'#fff1d2');
    p.dot('#ffffff',[5,7,22]);
    for(let i=0;i<12;i++)p.dot('#b08a5a',[4+i,8+i-(i>5?1:0)],[27-i,8+i-(i>5?1:0)]);
    p.fill(poly([[16,22.5],[11.5,17.5],[11.5,15.5],[13.5,14.5],[16,16.2],[18.5,14.5],[20.5,15.5],[20.5,17.5]],.8),'#f07fb0');
    p.dot('#ffcde0',[12,15,2],[12,16]);p.dot('#c2558f',[16,22],[17,21],[18,20],[19,19]);
  },
  chat(p){
    p.body(any(box(3,5,26,17,2),poly([[8,21],[15,21],[8,27]])),'mint');
    p.dot('#f5fff8',[6,6,7],[4,8,1,3]);
    [9,15,21].forEach(x=>{p.dot('#34786f',[x,12,3,3]);p.dot('#4ea58c',[x,12]);});
  },
  guest(p){ // 방명록 : 분홍 말풍선
    p.body(any(box(3,5,26,17,2),poly([[8,21],[15,21],[8,27]])),'pink');
    p.dot('#fff4f8',[6,6,7],[4,8,1,3]);
    [9,15,21].forEach(x=>{p.dot('#93377a',[x,12,3,3]);p.dot('#c2558f',[x,12]);});
  },
  note(p){
    p.body(any(ell(9,24,5,3.9),ell(23,21.5,5,3.9),box(11,8,3,16),box(25,5,3,16),poly([[11,8],[28,4],[28,9],[11,13]])),'pink');
    p.dot('#fff4f8',[6,22,2],[20,19,2],[13,8,3],[18,7,3]);
    p.spark(5,9,'#ffd977');
  },
  doc(p){
    p.body(poly([[6,3],[19,3],[26,10],[26,28],[6,28]]),'milk');
    p.fill(poly([[19,3],[26,10],[19,10]]),'#ffd368');p.dot('#b08a5a',[18,3,1,8],[18,10,8]);p.dot('#ffefb8',[19,5],[20,6]);
    p.dot('#ffa9cb',[9,8,6,2]);p.dot('#e0cba6',[9,13,14],[9,16,14],[9,19,11],[9,22,7]);
    p.heart(18,21,'#f07fb0');
  },
  folder(p){
    p.body(any(box(3,6,12,6,2),box(3,9,26,16,1)),'choco');
    p.fill(box(3,9,26,8),'#b9793f');p.fill(box(6,10,20,8),'#fffdf8');p.dot('#f3e3c4',[8,12,14]);
    p.body(box(3,14,26,12,1),'choco');p.dot('#fff3e0',[5,14,9]);
    p.heart(13,17,'#fff4f8');
  },
  paint(p){
    const hole=ell(20.5,21.5,2.6,2.2),m=any(ell(14.5,17.5,11.8,9.8));
    p.body((a,b)=>m(a,b)&&!hole(a,b),'yel');
    p.dot('#fffbe6',[8,10,4],[6,12,2]);
    [[8,14,'#f07fb0','#ffcde0'],[13,11,'#f0823c','#ffc79a'],[6,19,'#7fd6ab','#d0fadd'],[11,22,'#8cc8f5','#d6efff']].forEach(([x,y,c,h])=>{p.dot(c,[x,y+1,4,2],[x+1,y,2,4]);p.dot(h,[x+1,y+1]);});
    p.body(poly([[28,3],[30,5],[19,17],[17,15]],.3),'choco',1);
    p.body(poly([[17,14.5],[19.5,17],[14,20]],.3),'pink',1);
  },
  link(p){
    p.body(box(3,5,26,22,1),'milk');
    p.fill(box(3,5,26,5),'#ffd368');p.dot('#ffefb8',[4,5,24]);p.dot('#8f5a30',[3,10,26]);
    p.dot('#ffa9cb',[20,7,2,2]);p.dot('#ffd977',[23,7,2,2]);p.dot('#a9efc4',[26,7,2,2]);
    p.fill(poly([[16,23.5],[11.5,18.5],[11.5,16.5],[13.5,15.5],[16,17.2],[18.5,15.5],[20.5,16.5],[20.5,18.5]],.8),'#f07fb0');p.dot('#ffcde0',[12,16,2],[12,17]);p.dot('#c2558f',[16,23],[17,22],[18,21],[19,20]);
  },
};
return {draw(n){const p=pad();DRAW[n](p);return p.g;},edge:{guest:'#93377a',heart:'#93377a',star:'#a0603a',image:'#8a6238',game:'#96521f',warn:'#93377a',yheart:'#96521f',paw:'#6b3f20',mail:'#8a6238'}};
})();
