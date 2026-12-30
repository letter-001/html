// =====================================================
// 도트 데이터를 읽어 캔버스에 한 칸씩 찍는 코드
// =====================================================
const DOTS = {}, LAYERS = {};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const addScript = src => new Promise((ok, no) => {
  const s = document.createElement('script');
  s.async = false;   // 한꺼번에 받되 실행은 순서대로
  s.src = src; s.onload = ok; s.onerror = () => no(new Error(src));
  document.head.append(s);
});

// 색 여섯 글자는 빨강·초록·파랑, 여덟 글자면 끝의 둘은 투명도
const toRGB = hex => hex.match(/../g).map(h => parseInt(h, 16));

// 한 줄씩 "색 글자 + 반복 횟수" 로 적은 도트를 읽어요. "." 은 그대로
function readRows(rows, w, cur) {
  rows.forEach((line, y) => {
    let x = 0;
    for (const [, ch, n] of line.matchAll(/([^\d])(\d*)/g)) {
      const run = +n || 1;
      if (ch !== '.') cur.fill(ch === '-' ? CLEAR : ch.charCodeAt(0) - 256, y * w + x, y * w + x + run);
      x += run;
    }
  });
  return cur;
}

// dots/*.js : 갤러리 도트
function readDots(d) {
  const lines = d.rows.split('\n'), frames = [];
  d.refs.forEach((ref, f) => {
    const cur = ref < 0 ? new Uint16Array(d.w * d.h) : frames[ref].slice();
    frames.push(readRows(lines.slice(f * d.h, (f + 1) * d.h), d.w, cur));
  });
  return { w: d.w, h: d.h, delay: d.delay, frames, colors: d.colors.split(',').map(toRGB) };
}

const loaded = {};
function loadWork(work) {
  return loaded[work.id] ??= (async () => {
    for (const f of work.file) await addScript(f);
    const art = readDots(DOTS[work.id]);
    // 캔버스에 바로 넣을 수 있게 색을 미리 숫자 하나로
    art.paint = Uint32Array.from(art.colors, ([r, g, b, a = 255]) => (a << 24 | b << 16 | g << 8 | r) >>> 0);
    return art;
  })().catch(e => { delete loaded[work.id]; throw e; });
}

// 배경 / 캐릭터 / 효과로 나누기. 색 번호 65535 는 투명
const CLEAR = 65535;
const layered = {};
function loadLayers(work) {
  return layered[work.id] ??= (async () => {
    const art = await loadWork(work);
    for (let i = 1; i <= work.layer; i++) await addScript(`dots/layer-${work.id}${i > 1 ? '-' + i : ''}.js`);
    const read = part => {
      const lines = part.rows.split('\n'), ops = [];
      part.refs.forEach((ref, f) => {
        const op = ref < 0 ? new Uint16Array(art.w * art.h) : ops[ref].slice();
        lines.slice(f * art.h, (f + 1) * art.h).forEach((line, y) => {
          let p = y * art.w;
          for (const [, ch, n] of line.matchAll(/([^\d])(\d*)/g)) {
            const run = +n || 1;
            if (ch !== '.') op.fill(ch === '=' ? CLEAR - 1 : ch === '-' ? CLEAR : ch.charCodeAt(0) - 256, p, p + run);
            p += run;
          }
        });
        ops.push(op);
      });
      return ops.map((op, f) => op.map((v, i) => v === CLEAR - 1 ? art.frames[f][i] : v));
    };
    const bg = read(LAYERS[work.id].bg), char = read(LAYERS[work.id].char);
    // 효과 : 배경 + 캐릭터만으로는 원래 그림과 달라지는 도트 (떠다니는 하트, 디저트 등)
    const fx = art.frames.map((f, k) => f.map((v, i) => (char[k][i] === CLEAR ? bg[k][i] : char[k][i]) === v ? CLEAR : v));
    return { bg, char, fx };
  })().catch(e => { delete layered[work.id]; throw e; });
}

// 프레임들을 "색 글자 + 반복 횟수" 글자로 적기. "-" 는 투명
function writeRows(frames, w, h) {
  const refs = [], out = [];
  frames.forEach((f, k) => {
    let best = -1, least = Infinity;
    for (let j = 0; j < k; j++) {
      let n = 0;
      for (let i = 0; i < f.length && n < least; i++) if (f[i] !== frames[j][i]) n++;
      if (n < least) { least = n; best = j; }
    }
    refs.push(best);
    for (let y = 0; y < h; y++) {
      let s = '', x = 0, changed = false;
      const at = x => { const i = y * w + x; return best >= 0 && f[i] === frames[best][i] ? '.' : f[i] === CLEAR ? '-' : String.fromCharCode(256 + f[i]); };
      while (x < w) {
        const c = at(x); let n = 1;
        while (x + n < w && at(x + n) === c) n++;
        if (c !== '.') changed = true;
        s += n > 1 ? c + n : c; x += n;
      }
      out.push(changed ? s : '');
    }
  });
  return `{ refs: ${JSON.stringify(refs)}, rows: \`${out.join('\n')}\` }`;
}

// 티켓 파일은 서로 이어져 있어서 앞에서부터 순서대로 읽어요
const ticketFiles = [];
async function loadTicket(t) {
  const last = Math.max(...t.file);
  while (ticketFiles.length < last) {
    const p = addScript(`dots/tickets-${ticketFiles.length + 1}.js`);
    p.catch(() => {}); ticketFiles.push(p);
  }
  await Promise.all(ticketFiles.slice(0, last));
  return loadWork({ ...t, file: [] });
}

// ----- 티켓 반사광 -----
// 티켓에 칠해 둔 흰빛의 자리와 진하기예요. 1 이면 빛 없음, 작을수록 하얘져요.
const LIGHT_LOOP = 560;                 // 빛 무늬가 한 바퀴 도는 길이(칸)
function lightAt(x, y) {
  if (x - y < -186) x += 560;
  const u = x - y, v = x + y;           // 빛 띠는 45도 사선이라 u 가 띠의 위치예요
  let t = 1;
  if (u < -124) t = 0.26 + (u + 186) / 62 * 0.533;
  else if (u <= -35) t = u <= -71 ? 0.793 : u >= -42 ? 0.31 : 0.793 - (u + 71) / 29 * 0.483;
  else if (u >= 84 && u <= 114) t = Math.max(0.4925, 0.4925 + (v - 255) * 0.0037);
  else if (u >= 228 && u <= 289) t = 1.41934787 - 0.00315529574 * u - 0.000296012746 * v;
  else if (u >= 295 && u <= 298) t = 1.45203241 - 0.00327850579 * u - 0.000285147393 * v;
  else if (u >= 326) t = 0.446701774 - 0.000492553261 * u - 0.0000381442532 * v;
  return Math.min(1, Math.max(0.2, t));
}
function frameMask(text, w) {
  const m = [];
  for (const line of text.split('\n')) for (const [, c, n] of line.matchAll(/([#.])(\d+)/g)) for (let i = 0; i < +n; i++) m.push(c === '#');
  return m;
}
// 빛을 걷어낸 티켓 : 색마다 "흰색에서 얼마나 어두운지" 를 원래 진하기로 되돌려요
function removeLight(pixels, frame, w) {
  return Float32Array.from({ length: pixels.length * 3 }, (_, k) => {
    const i = k / 3 | 0;
    return (255 - pixels[i][k % 3]) / (frame[i] ? 1 : lightAt(i % w, i / w | 0));
  });
}

// 다른 페이지에 그대로 붙여 넣을 수 있는 코드 만들기
const toHex = c => c.map(v => v.toString(16).padStart(2, '0')).join('');
function buildCode({ title, w, h, delay, colors, layers, shine, frame }) {
  return `<!-- ${title} (${layers.map(l => l.name).join(' + ')}${shine ? ', 움직이는 반사광' : ''}) -->
<canvas class="dot-art" width="${w}" height="${h}" style="width:${w}px;image-rendering:pixelated"></canvas>
<script>
{
// 도트 ${w} x ${h}칸, ${layers[0].frames.length}프레임
const W = ${w}, H = ${h}, DELAY = ${delay};
// 색 목록. 여기 색을 바꾸면 그 색이 쓰인 도트가 모두 바뀌어요.
const COLORS = '${colors.map(toHex).join(',')}'.split(',');
// 층은 아래에서 위로 쌓여요. show 를 false 로 바꾸면 그 층이 사라져요.
// rows 는 한 줄이 도트 한 줄: 색 글자 + 반복 횟수, "-" 는 투명, "." 은 refs 의 프레임과 같음
const LAYERS = [
${layers.map(l => `// ===== ${l.name} =====\n{ name: '${l.name}', show: ${l.show ?? true}, ...${writeRows(l.frames, w, h)} },`).join('\n')}
];
for (const l of LAYERS) {
  const lines = l.rows.split('\\n');
  l.frames = [];
  l.refs.forEach((ref, f) => {
    const cur = ref < 0 ? new Uint16Array(W * H) : l.frames[ref].slice();
    for (let y = 0; y < H; y++) {
      let p = y * W;
      for (const [, ch, n] of lines[f * H + y].matchAll(/([^\\d])(\\d*)/g)) {
        const run = +n || 1;
        if (ch !== '.') cur.fill(ch === '-' ? 65535 : ch.charCodeAt(0) - 256, p, p + run);
        p += run;
      }
    }
    l.frames.push(cur);
  });
}
const rgb = COLORS.map(c => (c + 'ff').slice(0, 8).match(/../g).map(h => parseInt(h, 16)));
const ctx = document.currentScript.previousElementSibling.getContext('2d');
${shine ? `// ===== 움직이는 반사광 =====
// SPEED 는 한 번에 움직이는 칸 수, EVERY 는 움직이는 간격(1000분의 1초)이에요.
const SPEED = 4, EVERY = 50;
const FRAME = \`${frame}\`;
${lightAt}
${frameMask}
${removeLight}
const pixels = Array.from(LAYERS[0].frames[0], v => rgb[v]), frame = frameMask(FRAME, W), ink = removeLight(pixels, frame, W);
const img = ctx.createImageData(W, H);
let s = 0;
const draw = () => {
  for (let i = 0; i < pixels.length; i++) {
    const t = frame[i] ? 1 : lightAt(i % W - s, i / W | 0);
    for (let k = 0; k < 3; k++) img.data[i * 4 + k] = 255 - ink[i * 3 + k] * t;
    img.data[i * 4 + 3] = pixels[i][3];
  }
  ctx.putImageData(img, 0, 0);
  s = (s + SPEED) % ${LIGHT_LOOP};
};
draw();
setInterval(draw, EVERY);` : `let f = 0;
const draw = () => {
  const img = ctx.createImageData(W, H);
  for (const l of LAYERS) if (l.show) l.frames[f].forEach((v, i) => { if (v !== 65535) img.data.set(rgb[v], i * 4); });
  ctx.putImageData(img, 0, 0);
  f = (f + 1) % LAYERS[0].frames.length;
};
draw();
if (LAYERS[0].frames.length > 1) setInterval(draw, DELAY);`}
}
<\/script>
`;
}

// buildCode 로 만든 코드를 다시 도트로 읽어요 (편집 페이지의 불러오기)
function parseCode(text) {
  const size = text.match(/const W = (\d+), H = (\d+), DELAY = (\d+)/), colors = text.match(/const COLORS = '([0-9a-f,]+)'/);
  if (!size || !colors) throw new Error('이 사이트에서 복사한 도트 코드가 아니에요');
  const [w, h, delay] = size.slice(1).map(Number), layers = [];
  for (const [, name, show, refs, rows] of text.matchAll(/\{ name: '([^']*)', show: (true|false), \.\.\.\{ refs: (\[[-\d,]+\]), rows: `([^`]*)` \}/g)) {
    const lines = rows.split('\n'), frames = [];
    JSON.parse(refs).forEach((ref, f) => {
      const cur = ref < 0 ? new Uint16Array(w * h) : frames[ref].slice();
      for (let y = 0; y < h; y++) {
        let p = y * w;
        for (const [, ch, n] of (lines[f * h + y] ?? '').matchAll(/([^\d])(\d*)/g)) {
          const run = +n || 1;
          if (ch !== '.') cur.fill(ch === '-' ? CLEAR : ch.charCodeAt(0) - 256, p, p + run);
          p += run;
        }
      }
      frames.push(cur);
    });
    layers.push({ name, show: show === 'true', frames });
  }
  if (!layers.length) throw new Error('코드에서 도트를 찾지 못했어요');
  const title = text.match(/^\s*<!-- (.*?) \(/)?.[1] ?? '불러온 도트';
  return { title, w, h, delay, colors: colors[1].split(',').map(toRGB), layers };
}

// view: all, char, bg, fx. 티켓은 all 이나 shine(움직이는 반사광)
const PARTS = [['bg', '배경'], ['char', '캐릭터'], ['fx', '효과']];
async function makeCode(work, view = 'all') {
  const art = await loadWork(work), L = work.layer ? await loadLayers(work) : { one: art.frames };
  const parts = work.layer ? PARTS.filter(([k]) => view === 'all' || view === k) : [['one', work.id.startsWith('ticket') ? '티켓' : '도트']];
  return buildCode({ title: work.title, w: art.w, h: art.h, delay: art.delay, colors: art.colors,
    layers: parts.map(([k, name]) => ({ name, frames: L[k] })), shine: view === 'shine', frame: view === 'shine' ? TICKET_FRAME : '' });
}

// 화면에 보이는 도트만 움직이는 재생기
const players = new Set();
const clock = { on: !calm, frame: null };
class Player {
  constructor(canvas) {
    this.canvas = canvas; this.i = 0; this.last = 0; this.seen = true;
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; }).observe(canvas);
    players.add(this);
  }
  // view 를 주면 그 층만 보여요: char, bg, fx
  async show(work, view = 'all') {
    const key = this.key = work.id + view;
    this.work = work; this.art = null;
    this.canvas.width = work.w; this.canvas.height = work.h;
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', work.alt);
    let art = await loadWork(work);
    if (view !== 'all') art = { ...art, frames: (await loadLayers(work))[view] };
    if (this.key !== key) return;        // 그사이 다른 그림을 골랐을 때
    this.art = art; this.i %= art.frames.length;
    this.ctx = this.canvas.getContext('2d');
    this.img = this.ctx.createImageData(art.w, art.h);
    this.buf = new Uint32Array(this.img.data.buffer);
    this.draw();
  }
  draw() {
    const { frames, paint } = this.art, f = frames[this.i];
    for (let k = 0; k < f.length; k++) this.buf[k] = paint[f[k]] ?? 0;
    this.ctx.putImageData(this.img, 0, 0);
    this.onframe?.(this.i + 1, frames.length);
  }
  step(d) {
    if (!this.art) return;
    const n = this.art.frames.length;
    this.i = (this.i + d + n) % n;
    this.draw();
  }
}
requestAnimationFrame(function tick(t) {
  if (clock.on) for (const p of players) {
    if (!p.art || !p.seen || p.hold) continue;
    if (t - p.last >= p.art.delay) { p.last = t - p.last > 500 ? t : p.last + p.art.delay; p.step(1); }
  }
  requestAnimationFrame(tick);
});

// 도트가 뭉개지지 않게 화면 픽셀의 정수배로만 확대
function fit(canvas, room, tall = Infinity) {
  const r = devicePixelRatio || 1, w = canvas.width, h = canvas.height;
  const n = Math.floor(Math.min(room * r / w, tall * r / h));
  canvas.style.width = (n >= 1 ? n * w / r : room) + 'px';
}

// 코드 복사 버튼. 아이폰에서도 되도록 누른 순간에 복사를 시작하고, 내용은 만들어지는 대로 넣어요
async function copyCode(work, view, say, holder = document.body) {
  return copyText(() => makeCode(work, view), say, holder);
}
async function copyText(make, say, holder = document.body) {
  say('만드는 중');
  const code = (async () => make())().then(t => new Blob([t], { type: 'text/plain' }));
  try {
    if (window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': code })]);
    else await navigator.clipboard.writeText(await (await code).text());
    say('복사했어요');
  } catch {
    try {
      const t = document.createElement('textarea');
      t.value = await (await code).text(); t.style.cssText = 'position:fixed;opacity:0';
      holder.append(t); t.select();
      const ok = document.execCommand('copy'); t.remove();
      say(ok ? '복사했어요' : '한 번 더 눌러 주세요');
    } catch { say('한 번 더 눌러 주세요'); }
  }
}

// 모두 멈추기 / 움직이기
{
  const b = document.getElementById('play');
  const label = () => { b.textContent = clock.on ? '정지' : '재생'; };
  if (b) b.onclick = () => { clock.on = !clock.on; label(); };
  if (b) label();
}
