// =====================================================
// 만들기 화면과 갤러리
// 만든 티켓은 이 브라우저에만 저장돼요
// =====================================================
{
const $ = id => document.getElementById(id), all = s => [...document.querySelectorAll(s)];
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
const KEEP = 'dot-tickets', EVERY = 50, STEP = 4;
const clock = { on: !matchMedia('(prefers-reduced-motion:reduce)').matches, shift: 0 };
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('.'); };
const fresh = () => ({ id: '', kind: 'face', size: FINE, photo: '', px: .5, py: .5, zoom: 1, hair: 0, scarf: 0, eyes: 0, back: BACK[2], color: COLORS[0], pattern: 'none', title: 'TICKET', no: '01', nameLabel: 'NAME', dateLabel: 'DATE', name: '', date: today(), stickers: [] });
const full = t => ({ ...fresh(), ...t, stickers: (t.stickers ?? []).map(s => ({ ...s })) });
const say = t => { $('msg').textContent = t; };
const photoOf = async t => t.kind === 'photo' && t.photo ? loadPhoto(t.photo).catch(() => null) : null;

// ---------- 저장 (이 브라우저에만) ----------
let tickets;
try { tickets = JSON.parse(localStorage.getItem(KEEP)); } catch {}
if (!Array.isArray(tickets)) tickets = SAMPLES;
const store = list => { try { localStorage.setItem(KEEP, JSON.stringify(list)); tickets = list; return true; } catch { return false; } };

// ---------- 만들기 ----------
let now = fresh(), img = null, picked = -1, tab = '프로필', base = canvas(W * FINE, H * FINE), waiting = false;
const board = $('board');
function draw() {                                // 여러 번 불려도 한 화면에 한 번만 그려요
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => { waiting = false; render(now, img, FINE, base); show(); });
}
function show() {
  shine(board, base, clock.shift);
  const s = tab === '스티커' && now.stickers[picked];
  if (!s) return;
  const a = ART[s.t], x = board.getContext('2d');
  x.globalCompositeOperation = 'source-over'; x.setLineDash([12, 8]); x.lineWidth = 4; x.strokeStyle = '#c94b7a';
  x.strokeRect((s.x - 2) * FINE, (s.y - 2) * FINE, (a.w + 4) * FINE, (a.h + 4) * FINE);
}
function sync() {                                // 고른 것을 화면의 버튼과 칸에 맞춰요
  for (const b of all('#kinds button')) b.setAttribute('aria-pressed', b.dataset.kind === now.kind);
  for (const d of all('.only')) d.hidden = !d.classList.contains(now.kind);
  for (const k of ['hair', 'scarf', 'eyes', 'back', 'color', 'pattern']) for (const b of $(k).querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === String(now[k]));
  $('own').value = now.color; $('own').parentNode.setAttribute('aria-pressed', !COLORS.includes(now.color));
  $('dots').value = 24 - now.size; $('ndots').textContent = Math.ceil(PW / now.size) + '칸';
  $('zoom').value = now.zoom; $('nzoom').textContent = Math.round(now.zoom * 100) + '%';
  for (const k in TEXTS) if ($('t-' + k).value !== now[k]) $('t-' + k).value = now[k];
  $('drop').disabled = !now.stickers[picked];
  document.body.classList.toggle('drag', tab === '스티커' || (tab === '프로필' && now.kind === 'photo'));
  const c = $('kface').getContext('2d'); c.fillStyle = now.back; c.fillRect(0, 0, 89, 81); c.drawImage(dotFace(now), 0, 0);
  draw();
}
const set = o => { Object.assign(now, o); say(''); sync(); };

for (const s of all('section')) {
  const b = el('button', { textContent: s.dataset.tab, onclick() { tab = s.dataset.tab; tabs(); sync(); } });
  b.setAttribute('role', 'tab'); $('tabs').append(b);
}
function tabs() {
  for (const s of all('section')) s.hidden = s.dataset.tab !== tab;
  for (const b of $('tabs').children) b.setAttribute('aria-selected', b.textContent === tab);
}
function swatches(key, list) {
  list.forEach((o, i) => {
    const [name, color] = Array.isArray(o) ? o : [o, o], b = el('button', { title: name, onclick: () => set({ [key]: Array.isArray(o) ? i : o }) });
    b.dataset.v = Array.isArray(o) ? i : o; b.style.background = color; b.setAttribute('aria-label', name); $(key).append(b);
  });
}
swatches('hair', HAIR); swatches('scarf', SCARF); swatches('eyes', EYES); swatches('back', BACK); swatches('color', COLORS);
$('color').append(el('label', { title: '직접 고르기' }, el('input', { type: 'color', id: 'own', ariaLabel: '티켓 색 직접 고르기', oninput() { set({ color: this.value }); } })));
for (const k in PATTERNS) {
  const c = canvas(56, 32), x = c.getContext('2d');
  x.fillStyle = '#ffd9e3'; x.fillRect(0, 0, 56, 32); x.fillStyle = '#ff9dbb';
  for (let i = 0; i < 56 * 32; i++) if (PATTERNS[k][1](i % 56, i / 56 | 0)) x.fillRect(i % 56, i / 56 | 0, 1, 1);
  const b = el('button', { onclick: () => set({ pattern: k }) }, c, PATTERNS[k][0]); b.dataset.v = k; $('pattern').append(b);
}
for (const k in STICKERS) {
  const a = ART[k], c = canvas(a.w, a.h), x = c.getContext('2d');
  for (const [px, py, v] of a.dots) { x.fillStyle = `rgb(${v})`; x.fillRect(px, py, 1, 1); }
  c.style.width = a.w * 2 + 'px';
  $('stickers').append(el('button', { onclick() {
    if (now.stickers.length >= 20) return say('스티커는 20개까지 붙일 수 있어요.');
    const n = now.stickers.length;
    now.stickers.push({ t: k, x: 190 + n * 23 % 90, y: 58 + n * 11 % 30 }); picked = n; set({});
  } }, c, STICKERS[k][0]));
}
$('drop').onclick = () => { now.stickers.splice(picked, 1); picked = -1; set({}); };

// 사진 : 고르는 즉시 작게 줄여서 도트로 바꿔요
async function takePhoto(file) {
  if (!file) return;
  say('사진을 여는 중이에요');
  try {
    let src;
    try { src = await createImageBitmap(file); } catch { src = new Image(); src.src = URL.createObjectURL(file); await src.decode(); }
    const s = Math.min(1, 640 / Math.min(src.width, src.height), 1400 / Math.max(src.width, src.height)), c = canvas(Math.max(1, Math.round(src.width * s)), Math.max(1, Math.round(src.height * s))), x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height);
    img = c;                                     // 저장용 파일로 바꾸기 전에 먼저 보여 줘요
    set({ kind: 'photo', photo: '', px: .5, py: .5, zoom: 1, size: now.kind === 'photo' ? now.size : 7 });
    photoIcon();
    const d = x.getImageData(0, 0, c.width, c.height).data; let clear = false;
    for (let i = 3; i < d.length && !clear; i += 4) clear = d[i] < 250;
    c.url = clear ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .86);
    if (img === c) now.photo = c.url;
  } catch { say('이 파일은 열지 못했어요. 다른 사진을 골라 주세요.'); }
}
function photoIcon() {
  const x = $('kphoto').getContext('2d'); x.clearRect(0, 0, 89, 81);
  if (img) { const s = Math.max(89 / img.width, 81 / img.height); x.drawImage(img, (89 - img.width * s) / 2, (81 - img.height * s) / 2, img.width * s, img.height * s); }
  else { x.fillStyle = '#c9a3b0'; x.fillRect(42, 28, 5, 25); x.fillRect(32, 38, 25, 5); }
  $('kphoto').nextElementSibling.textContent = img ? '사진' : '사진 올리기';
}
$('file').onchange = e => { takePhoto(e.target.files[0]); e.target.value = ''; };
$('again').onclick = () => $('file').click();
for (const b of all('#kinds button')) b.onclick = () => {
  if (b.dataset.kind === 'face') set({ kind: 'face', size: now.kind === 'face' ? now.size : FINE });
  else if (img) set({ kind: 'photo', size: now.kind === 'photo' ? now.size : 7 });
  else $('file').click();
};
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); if (!$('make').hidden && e.dataTransfer.files[0]) takePhoto(e.dataTransfer.files[0]); });
$('dots').oninput = e => set({ size: 24 - e.target.value });
$('zoom').oninput = e => set({ zoom: +e.target.value });
for (const k in TEXTS) $('t-' + k).oninput = e => { set({ [k]: e.target.value }); loadFonts(e.target.value).then(draw); };

// 티켓 위에서 끌기 : 스티커 탭은 스티커, 프로필 탭은 사진
let hold = null;
const at = e => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
board.onpointerdown = e => {
  if (!e.isPrimary || !document.body.classList.contains('drag')) return;
  const [x, y] = at(e);
  if (tab === '스티커') {
    picked = now.stickers.findLastIndex(s => x >= s.x - 6 && x <= s.x + ART[s.t].w + 6 && y >= s.y - 6 && y <= s.y + ART[s.t].h + 6);
    const s = now.stickers[picked]; if (s) hold = [x - s.x, y - s.y];
    sync();
  } else hold = [x, y];
  if (hold) board.setPointerCapture(e.pointerId);
};
const keepIn = s => { const a = ART[s.t]; s.x = Math.round(Math.min(W - 6 - a.w / 2, Math.max(6 - a.w / 2, s.x))); s.y = Math.round(Math.min(H - 6 - a.h / 2, Math.max(6 - a.h / 2, s.y))); };
board.onpointermove = e => {
  if (!hold) return;
  const [x, y] = at(e);
  if (tab === '스티커') { const s = now.stickers[picked]; s.x = x - hold[0]; s.y = y - hold[1]; keepIn(s); }
  else if (img) {
    const a = photoArea(now, img), move = (v, d, over) => over < -.5 ? Math.min(1, Math.max(0, v + d * FINE / over)) : v;
    now.px = move(now.px, x - hold[0], PW - a.w); now.py = move(now.py, y - hold[1], PH - a.h); hold = [x, y];
  }
  draw();
};
board.onpointerup = board.onpointercancel = () => { hold = null; };
board.onkeydown = e => {
  const s = tab === '스티커' && now.stickers[picked], d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!s) return;
  if (d) { e.preventDefault(); s.x += d[0]; s.y += d[1]; keepIn(s); draw(); }
  if (e.key === 'Delete' || e.key === 'Backspace') $('drop').click();
};

const any = a => a[Math.random() * a.length | 0], num = a => Math.random() * a.length | 0;
$('random').onclick = () => {
  const kinds = Object.keys(STICKERS);
  picked = -1;
  set({ hair: num(HAIR), scarf: num(SCARF), eyes: num(EYES), back: any(BACK.slice(0, -1)), color: any(COLORS), pattern: any(Object.keys(PATTERNS)),
    stickers: [[112, 14], [276, 14], [254, 60], [102, 94], [334, 20]].filter(() => Math.random() < .55).map(([x, y]) => ({ t: any(kinds), x, y })) });
};
function begin(t) { now = t; picked = -1; tab = '프로필'; tabs(); say(''); sync(); }
$('reset').onclick = () => begin({ ...fresh(), id: now.id });
$('save').onclick = () => {
  if (now.kind === 'photo' && !now.photo) { if (img?.url) now.photo = img.url; else return say('사진을 준비하는 중이에요. 잠시 뒤에 다시 눌러 주세요.'); }
  const t = { ...now, id: now.id || 't' + Date.now().toString(36) }, i = tickets.findIndex(x => x.id === t.id);
  if (t.kind !== 'photo') t.photo = '';
  if (!store(i < 0 ? [t, ...tickets] : tickets.with(i, t))) return say('저장 공간이 부족해요. 갤러리에서 티켓을 지운 뒤 다시 저장해 주세요.');
  justSaved = t.id; img = null; photoIcon(); begin(fresh());
  location.hash = 'gallery';
};

// ---------- 갤러리 ----------
let justSaved = '', items = [];
const near = new IntersectionObserver(es => { for (const e of es) { const o = e.target.item; o.seen = e.isIntersecting; if (o.seen) paint(o); else o.base = null; } }, { rootMargin: '200px' });
async function paint(o) {
  const p = await photoOf(o.t); await loadFonts(Object.keys(TEXTS).map(k => o.t[k]).join(''));
  if (!o.seen) return;
  o.base = render(o.t, p); shine(o.still, o.base, 0); shine(o.move, o.base, clock.shift);
}
function flash(b, text) { const was = b.dataset.label ??= b.textContent; b.textContent = text; clearTimeout(b.timer); b.timer = setTimeout(() => { b.textContent = was; }, 2000); }
function gallery() {
  near.disconnect(); $('list').textContent = ''; $('empty').hidden = tickets.length > 0;
  items = tickets.map(raw => {
    const t = full(raw), o = { t, still: canvas(W, H), move: canvas(W, H) }, label = [t.title, t.name].filter(Boolean).join(' ') || '티켓';
    for (const c of [o.still, o.move]) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); }
    const big = async () => render(t, await photoOf(t));
    const png = el('button'), gif = el('button'), file = 'ticket_' + (t.no.replace(/[^0-9A-Za-z가-힣]+/g, '') || '1');
    saveButton(png, '이미지로 저장', () => ({ key: 'png', name: file + '.png', make: async () => makePng(shine(canvas(1, 1), await big(), 0)) }));
    saveButton(gif, 'GIF로 저장', () => ({ key: 'gif', name: file + '.gif', make: async say => {
      const b = render(t, await photoOf(t), 2), c = canvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true });
      return makeGif({ w: c.width, h: c.height, delay: EVERY, count: LOOP / STEP, scale: 1, say, frame: i => { shine(c, b, i * STEP); return x.getImageData(0, 0, c.width, c.height).data; } });
    } }));
    const copy = (text, make) => el('button', { textContent: text, async onclick() { flash(this, await copyText(async () => make(await big())).catch(() => false) ? '복사했어요' : '한 번 더 눌러 주세요'); } });
    const li = el('li', {},
      el('div', { className: 'pair' },
        el('div', {}, o.still, el('div', {}, png, copy('코드 복사', b => stillCode(shine(canvas(1, 1), b, 0))))),
        el('div', {}, o.move, el('div', {}, gif, copy('움직이는 코드 복사', moveCode)))),
      el('div', { className: 'act' },
        el('button', { className: 'edit', textContent: '수정', async onclick() { img = await photoOf(t); if (img) img.url = t.photo; photoIcon(); begin(full(t)); location.hash = 'make'; loadFonts(Object.keys(TEXTS).map(k => t[k]).join('')).then(draw); } }),
        el('button', { textContent: '삭제', onclick() {
          if (this.sure && Date.now() - this.sure < 3000) { store(tickets.filter(x => x.id !== t.id)); if (now.id === t.id) now.id = ''; gallery(); return; }
          this.sure = Date.now(); flash(this, '한 번 더 눌러 삭제');
        } })));
    li.item = o; if (t.id === justSaved) li.className = 'new';
    $('list').append(li); near.observe(li);
    return o;
  });
  const n = document.querySelector('.new'); if (n?.previousSibling) n.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
  justSaved = '';
}

// ---------- 화면 바꾸기와 움직임 ----------
function route() {
  const g = location.hash === '#gallery';
  $('make').hidden = g; $('gallery').hidden = !g;
  for (const a of all('.top a')) a.toggleAttribute('aria-current', (a.hash === '#gallery') === g);
  if (g) gallery(); else { scrollTo(0, 0); sync(); }
}
addEventListener('hashchange', route);
const label = () => { $('play').textContent = clock.on ? '정지' : '재생'; };
$('play').onclick = () => { clock.on = !clock.on; label(); };
let last = 0;
requestAnimationFrame(function tick(t) {
  if (clock.on && t - last >= EVERY) {
    last = t; clock.shift = (clock.shift + STEP) % LOOP;
    if (!$('make').hidden) show(); else for (const o of items) if (o.base) shine(o.move, o.base, clock.shift);
  }
  requestAnimationFrame(tick);
});
label(); photoIcon(); tabs(); route();
loadFonts('0123456789.TICKET').then(draw);
}
