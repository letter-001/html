// =====================================================
// 도트 편집 페이지
// 고친 내용은 이 브라우저에만 저장돼요. 갤러리 그림은 바뀌지 않아요.
// =====================================================
{
const $ = id => document.getElementById(id);
const cv = $('cv'), pad = $('pad'), sheet = $('sheet'), ctx = cv.getContext('2d');
const TOOLS = { pen: '연필', erase: '지우개', drop: '스포이트', fill: '채우기', move: '이동' };
const KEEP = 'dot-edit-';               // 저장 이름 앞부분

let doc = null, id = '', layer = 0, frame = 0, zoom = 3, tool = 'pen', color = 0;
let undo = [], redo = [], stroke = null, playing = 0, saving = 0, dirty = false, swapFrom = -1;
const say = t => { $('msg').textContent = t; };
const press = (box, value) => { for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.v === String(value)); };
const button = (box, v, text, fn) => { const b = document.createElement('button'); b.textContent = text; b.dataset.v = v; b.onclick = fn; box.append(b); return b; };

// ---------- 그림 목록과 불러오기 ----------
const apart = tag => WORKS.filter(w => w.apart && !w.ticket && w.tag === tag);
for (const [name, list] of [['갤러리', WORKS.filter(w => !w.apart)], ...[...new Set(WORKS.filter(w => w.apart && !w.ticket).map(w => w.tag))].map(t => [t, apart(t)]), ['티켓', TICKETS]]) {
  const g = document.createElement('optgroup'); g.label = name;
  for (const w of list) g.append(new Option(w.title, w.id));
  $('work').append(g);
}
async function original(key) {
  const t = TICKETS.find(x => x.id === key), w = t ?? WORKS.find(x => x.id === key);
  const art = t ? await loadTicket(t) : await loadWork(w);
  const L = w.layer ? await loadLayers(w) : null;
  const layers = !L ? [{ name: t ? '티켓' : '도트', show: true, frames: art.frames }] : PARTS.map(([k, name]) => ({ name, show: true, frames: L[k] }));
  return { title: w.title, w: art.w, h: art.h, delay: art.delay, colors: art.colors.map(c => [...c]), layers: layers.map(l => ({ ...l, frames: l.frames.map(f => f.slice()) })) };
}
async function choose(key, fresh = false) {
  flush();
  stop(); id = key; doc = null; $('work').value = key; say('불러오는 중');
  let saved = null;
  try { saved = fresh ? null : localStorage.getItem(KEEP + key); } catch {}
  try {
    const d = saved ? parseCode(saved) : await original(key);
    if (id !== key) return;
    start(d);
    say(saved ? '전에 고치던 그림을 이어서 열었어요.' : '');
  } catch { if (id === key) say('불러오지 못했어요. 새로고침해 주세요.'); }
}
function start(d) {
  doc = d; undo = []; redo = []; frame = 0; swapFrom = -1; dirty = false;
  layer = Math.max(0, d.layers.findIndex(l => l.name === '캐릭터'));
  cv.width = d.w; cv.height = d.h;
  $('layers').textContent = '';
  d.layers.forEach((l, i) => button($('layers'), i, l.name, () => { layer = i; press($('layers'), i); refresh(); }));
  press($('layers'), layer);
  $('otherbox').hidden = d.layers.length < 2;
  $('framebox').hidden = d.layers[0].frames.length < 2;
  zoom = Math.max(1, Math.floor((pad.clientWidth - 4) / d.w));
  setZoom(zoom); setColor(palette()[0]?.[0] ?? 0); refresh();
}

// ---------- 그리기 ----------
function draw() {
  if (!doc) return;
  const img = ctx.createImageData(doc.w, doc.h), all = $('others').checked;
  doc.layers.forEach((l, n) => {
    if (n !== layer && !all) return;
    const f = l.frames[frame];
    for (let i = 0; i < f.length; i++) if (f[i] !== CLEAR) {
      const c = doc.colors[f[i]], k = i * 4;
      img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = c[3] ?? 255;
    }
  });
  ctx.putImageData(img, 0, 0);
  $('count').textContent = `${frame + 1} / ${doc.layers[0].frames.length}`;
}
function setZoom(z) {
  const cx = (pad.scrollLeft + pad.clientWidth / 2) / zoom, cy = (pad.scrollTop + pad.clientHeight / 2) / zoom;
  zoom = Math.min(24, Math.max(1, z));
  sheet.style.width = doc.w * zoom + 'px'; sheet.style.height = doc.h * zoom + 'px';
  $('grid-lines').style.backgroundSize = `${zoom}px ${zoom}px`;
  $('grid-lines').hidden = zoom < 8;
  pad.scrollLeft = cx * zoom - pad.clientWidth / 2; pad.scrollTop = cy * zoom - pad.clientHeight / 2;
  $('zoom').textContent = zoom + '배';
}

// ---------- 색 ----------
function palette() {
  const n = new Map();
  for (const v of doc.layers[layer].frames[frame]) if (v !== CLEAR) n.set(v, (n.get(v) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]);
}
const hex6 = i => '#' + toHex(doc.colors[i].slice(0, 3));
function setColor(i) {
  color = i; $('color').value = hex6(i); $('hex').textContent = hex6(i);
  press($('colors'), i);
}
function colorIndex(hex) {
  const c = toRGB(hex.slice(1)), i = doc.colors.findIndex(k => k[0] === c[0] && k[1] === c[1] && k[2] === c[2] && (k[3] ?? 255) === 255);
  return i >= 0 ? i : doc.colors.push(c) - 1;
}
function showColors() {
  $('colors').textContent = '';
  for (const [i] of palette().slice(0, 160)) {
    const b = button($('colors'), i, '', () => setColor(i));
    b.style.background = hex6(i); b.title = hex6(i); b.setAttribute('aria-label', '색 ' + hex6(i));
  }
  press($('colors'), color);
}
const refresh = () => { draw(); showColors(); $('undo').disabled = !undo.length; $('redo').disabled = !redo.length; };

// ---------- 고치기와 되돌리기 ----------
// 바뀐 도트를 [프레임, 자리, 전 색, 새 색] 순서로 적어 둬요
function change(i, value) {
  const fs = doc.layers[layer].frames, was = fs[frame][i];
  const put = f => { if (fs[f][i] !== value) { stroke.list.push(f, i, fs[f][i], value); fs[f][i] = value; } };
  // 다른 프레임은 지금 프레임과 같은 색이던 자리만 칠해요. 눈 깜빡임 같은 움직임은 그대로 남아요.
  if ($('every').checked) for (let f = 0; f < fs.length; f++) { if (f !== frame && fs[f][i] === was) put(f); }
  put(frame);
}
const begin = () => { stroke = { layer, list: [] }; };
function end() {
  if (stroke?.list.length) { undo.push(stroke); if (undo.length > 60) undo.shift(); redo = []; dirty = true; save(); }
  stroke = null; refresh();
}
function replay(from, to, back) {
  const s = from.pop(); if (!s) return;
  const fs = doc.layers[s.layer].frames, l = s.list;
  if (back) for (let k = l.length - 4; k >= 0; k -= 4) fs[l[k]][l[k + 1]] = l[k + 2];
  else for (let k = 0; k < l.length; k += 4) fs[l[k]][l[k + 1]] = l[k + 3];
  to.push(s); layer = s.layer; press($('layers'), layer); dirty = true; save(); refresh();
}
function fill(x, y, value) {
  const f = doc.layers[layer].frames[frame], w = doc.w, from = f[y * w + x];
  if (from === value) return;
  const todo = [y * w + x], seen = new Uint8Array(f.length), spots = [];
  seen[todo[0]] = 1;
  while (todo.length) {
    const i = todo.pop(), px = i % w; spots.push(i);
    for (const j of [px > 0 ? i - 1 : -1, px < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < f.length && !seen[j] && f[j] === from) { seen[j] = 1; todo.push(j); }
  }
  for (const i of spots) change(i, value);
}

// ---------- 저장 (이 브라우저에만) ----------
const code = () => buildCode({ ...doc });
function store() {
  if (!doc || !dirty) return;
  try { localStorage.setItem(KEEP + id, code()); dirty = false; } catch { say('자동 저장 공간이 부족해요. 코드 복사로 따로 저장해 주세요.'); }
}
function save() { clearTimeout(saving); saving = setTimeout(store, 1200); }
function flush() { clearTimeout(saving); store(); }
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

// ---------- 손가락, 마우스, 펜 ----------
let lastXY = null;
const at = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * doc.w), Math.floor((e.clientY - r.top) / r.height * doc.h)]; };
const inside = (x, y) => x >= 0 && y >= 0 && x < doc.w && y < doc.h;
function line([x0, y0], [x1, y1]) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), value = tool === 'erase' ? CLEAR : color;
  for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); if (inside(x, y)) change(y * doc.w + x, value); }
}
function dropAt(x, y) {
  if (!inside(x, y)) return;
  const i = y * doc.w + x, order = [layer, ...($('others').checked ? doc.layers.map((_, n) => n).reverse() : [])];
  for (const n of order) { const v = doc.layers[n].frames[frame][i]; if (v !== CLEAR) { setColor(v); return; } }
}
cv.addEventListener('pointerdown', e => {
  if (!doc || tool === 'move' || e.button > 0 || !e.isPrimary) return;
  e.preventDefault(); stop();
  const p = at(e);
  if (tool === 'drop') { dropAt(...p); lastXY = p; cv.setPointerCapture(e.pointerId); return; }
  begin();
  if (tool === 'fill') { if (inside(...p)) fill(...p, color); end(); return; }
  cv.setPointerCapture(e.pointerId); lastXY = p; line(p, p); draw();
});
cv.addEventListener('pointermove', e => {
  if (!lastXY || !e.isPrimary) return;
  const p = at(e);
  if (tool === 'drop') dropAt(...p); else if (stroke) { line(lastXY, p); draw(); }
  lastXY = p;
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { lastXY = null; if (stroke) end(); });

// ---------- 버튼 ----------
for (const t in TOOLS) button($('tools'), t, TOOLS[t], () => setTool(t));
function setTool(t) { tool = t; press($('tools'), t); cv.style.touchAction = t === 'move' ? 'auto' : 'none'; cv.style.cursor = t === 'move' ? 'grab' : 'crosshair'; }
setTool('pen');
// 마우스로도 이동 도구로 끌어서 옮기기
let drag = null;
pad.addEventListener('pointerdown', e => { if (tool === 'move' && e.pointerType === 'mouse') { drag = [e.clientX + pad.scrollLeft, e.clientY + pad.scrollTop]; pad.setPointerCapture(e.pointerId); } });
pad.addEventListener('pointermove', e => { if (drag) { pad.scrollLeft = drag[0] - e.clientX; pad.scrollTop = drag[1] - e.clientY; } });
pad.addEventListener('pointerup', () => { drag = null; });

$('more').onclick = () => doc && setZoom(zoom + (zoom < 6 ? 1 : 2));
$('less').onclick = () => doc && setZoom(zoom - (zoom <= 6 ? 1 : 2));
$('undo').onclick = () => replay(undo, redo, true);
$('redo').onclick = () => replay(redo, undo, false);
$('others').onchange = draw;
const step = d => { if (!doc) return; const n = doc.layers[0].frames.length; frame = (frame + d + n) % n; };
$('prev').onclick = () => { stop(); step(-1); refresh(); };
$('next').onclick = () => { stop(); step(1); refresh(); };
function stop() { if (!playing) return; clearInterval(playing); playing = 0; $('go').textContent = '재생'; if (doc) refresh(); }
$('go').onclick = () => {
  if (playing) return stop();
  if (!doc) return;
  playing = setInterval(() => { step(1); draw(); }, doc.delay); $('go').textContent = '정지';
};
$('color').oninput = e => { if (doc && swapFrom < 0) setColor(colorIndex(e.target.value)); };
$('swap').onclick = () => {
  if (!doc) return;
  if (swapFrom < 0) {
    swapFrom = color; $('swap').textContent = '바꾸기 적용';
    say('왼쪽 네모에서 새 색을 고른 뒤 "바꾸기 적용"을 눌러 주세요.');
    return;
  }
  const to = colorIndex($('color').value), from = swapFrom, fs = doc.layers[layer].frames;
  swapFrom = -1; $('swap').textContent = '이 색 통째로 바꾸기'; say('');
  if (to !== from) {
    begin();
    fs.forEach((f, n) => f.forEach((v, i) => { if (v === from) { stroke.list.push(n, i, v, to); f[i] = to; } }));
    end();
  }
  setColor(to); showColors();
};
$('work').onchange = e => choose(e.target.value);
$('load').onclick = () => { $('loader').hidden = !$('loader').hidden; if (!$('loader').hidden) $('paste').focus(); };
$('open').onclick = () => {
  try {
    const d = parseCode($('paste').value);
    flush(); stop(); id = 'pasted'; $('work').value = ''; start(d); dirty = true; save();
    $('paste').value = ''; $('loader').hidden = true; say('코드를 열었어요.');
  } catch (e) { say(e.message); }
};
// 긴 코드는 칸에 그대로 넣으면 느려서, 붙여 넣는 순간 바로 읽어요
$('paste').addEventListener('paste', e => { e.preventDefault(); $('paste').value = e.clipboardData.getData('text'); $('open').click(); });
$('copy').onclick = () => {
  if (!doc) return;
  const b = $('copy'); copyText(code, t => { b.textContent = t; if (t !== '만드는 중') setTimeout(() => { b.textContent = '코드 복사'; }, 2000); });
};
$('png').onclick = () => {
  if (!doc) return;
  cv.toBlob(b => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${id}-${frame + 1}.png`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
};
// 실수로 지우지 않게 두 번 눌러야 처음으로 돌아가요
let sure = 0;
$('reset').onclick = () => {
  const b = $('reset');
  if (id === 'pasted') return say('불러온 코드는 처음 상태가 따로 없어요. 되돌리기를 써 주세요.');
  if (!sure) { b.textContent = '한 번 더 누르면 지워져요'; sure = setTimeout(() => { sure = 0; b.textContent = '처음으로'; }, 3000); return; }
  clearTimeout(sure); sure = 0; b.textContent = '처음으로';
  dirty = false; try { localStorage.removeItem(KEEP + id); } catch {}
  choose(id, true);
};
addEventListener('keydown', e => {
  if (/TEXTAREA|SELECT/.test(e.target.tagName) || !doc) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? $('redo').click() : $('undo').click(); }
  else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); $('redo').click(); }
  else if (!e.ctrlKey && !e.metaKey && !e.altKey) { const t = { b: 'pen', e: 'erase', i: 'drop', g: 'fill', h: 'move' }[k]; if (t) setTool(t); }
});
const want = location.hash.slice(1);
choose([...WORKS, ...TICKETS].some(w => w.id === want) ? want : WORKS[0].id);
}
