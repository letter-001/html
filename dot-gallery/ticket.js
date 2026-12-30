// =====================================================
// 티켓 한 장을 그리는 코드
// =====================================================
const W = 375, H = 125;                          // 티켓 크기(칸)
const BOX = { x: 20, y: 22, w: 89, h: 81 };      // 프로필 칸
const FINE = 4;                                  // 프로필은 티켓 한 칸을 넷으로 나눠 찍어요
const PW = BOX.w * FINE, PH = BOX.h * FINE;
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const rgb = hex => hex.replace('#', '').match(/../g).map(v => parseInt(v, 16));

// "글자 + 반복 횟수" 로 적은 도트 읽기
function readRows(rows, w) {
  const out = [];
  for (const line of rows.split('\n')) for (const [, c, n] of line.matchAll(/([^\d])(\d*)/g)) {
    const v = c === '-' ? -1 : c < 'a' ? c.charCodeAt(0) - 65 : c.charCodeAt(0) - 71;
    for (let i = 0; i < (+n || 1); i++) out.push(v);
  }
  return Int8Array.from(out);
}
const AREA = readRows(FRAME, W);                 // 0 바깥 1 본체 2 끝쪽 3 글자 4 절취선 5 프로필 6 제목 7 번호
// 8 NAME 글자, 9 DATE 글자, 10 이름 밑줄, 11 날짜 밑줄
AREA.forEach((a, i) => {
  const x = i % W, y = i / W | 0;
  if (a === 3 && x > 124 && x < 275 && y > 66) AREA[i] = (y < 90 ? 8 : 10) + (x > 200 ? 1 : 0);
});
const FACE_DOTS = readRows(FACE.rows, FACE.w), FACE_COLORS = FACE.colors.split(',').map(rgb);

// ---------- 색 ----------
function toHSL([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const a = Math.max(r, g, b), z = Math.min(r, g, b), l = (a + z) / 2, d = a - z;
  if (!d) return [0, 0, l];
  const h = a === r ? (g - b) / d % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, d / (1 - Math.abs(2 * l - 1)), l];
}
function fromHSL(h, s, l) {
  s = Math.min(1, Math.max(0, s)); l = Math.min(1, Math.max(0, l));
  const f = n => { const k = (n + h / 30 + 12) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
// 끝쪽·글자·무늬 색은 따로 고르지 않으면 티켓 색에 맞춰 정해요
function theme(t) {
  const main = rgb(t.color), [h, s, l] = toHSL(main), dark = l < .5;
  return { main, side: t.side ? rgb(t.side) : fromHSL(h, s, dark ? l - .07 : l - .075), ink: t.ink ? rgb(t.ink) : dark ? mix(main, [255, 255, 255], .86) : fromHSL(h, Math.min(.42, s * .55), .34),
    dot: t.dot ? rgb(t.dot) : mix(main, [255, 255, 255], dark ? .1 : .38) };
}
const HUES = { h: 45, r: 4, e: 250 };            // 원래 색의 색상
// 목록의 번호면 그 색, 직접 고른 색(#......)이면 원래 색과의 차이를 배수로 바꿔요
function tone(list, v) {
  if (typeof v === 'number') return list[v] ?? list[0];
  const [h, s, l] = toHSL(rgb(v)), [, s0, l0] = toHSL(rgb(list[0][1]));
  return ['', v, h, s / s0, Math.max(.3, l / l0)];
}
function faceColors(t) {
  const pick = { h: tone(HAIR, t.hair), r: tone(SCARF, t.scarf), e: tone(EYES, t.eyes) };
  return FACE_COLORS.map((c, i) => {
    const o = pick[FACE.kinds[i]];
    if (!o || o[2] === undefined) return c;
    const [h, s, l] = toHSL(c), far = ((h - HUES[FACE.kinds[i]] + 540) % 360 - 180) * .5;
    return fromHSL((o[2] + far + 360) % 360, s * o[3], l * o[4]);
  });
}

// ---------- 프로필 : 사진이나 캐릭터를 도트로 ----------
// 사진은 이 브라우저 안에서만 바꾸고 어디에도 보내지 않아요
const photos = new Map();
function loadPhoto(url) {
  if (!photos.has(url)) {
    if (photos.size > 24) photos.delete(photos.keys().next().value);
    const p = new Promise((ok, no) => { const i = new Image(); i.onload = () => { p.img = i; ok(i); }; i.onerror = no; i.src = url; });
    photos.set(url, p);
  }
  return photos.get(url);
}
const room = canvas(PW, PH), rx = room.getContext('2d', { willReadFrequently: true });
function photoArea(t, img) {
  const s = Math.max(PW / img.width, PH / img.height) * t.zoom, w = img.width * s, h = img.height * s;
  return { w, h, x: (PW - w) * t.px, y: (PH - h) * t.py };
}
function dotFace(t) {
  const c = canvas(FACE.w, BOX.h), x = c.getContext('2d'), img = x.createImageData(c.width, c.height), colors = faceColors(t);
  for (let i = 0; i < c.width * c.height; i++) if (FACE_DOTS[i] >= 0) { img.data.set(colors[FACE_DOTS[i]], i * 4); img.data[i * 4 + 3] = 255; }
  x.putImageData(img, 0, 0);
  return c;
}
// 그림(px)을 한 칸이 n 인 도트로. top 은 위에서 건너뛸 만큼
function dotify(px, n, cols, rows, top = 0) {
  const cells = new Int32Array(cols * rows), count = new Map();
  for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) {
    const x0 = cx * n | 0, y0 = top + cy * n | 0, x1 = Math.min(PW, (cx + 1) * n | 0), y1 = Math.min(PH, top + (cy + 1) * n | 0);
    let lo = 999, hi = -1, all = 0, seen = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const k = (y * PW + x) * 4; all++;
      if (px[k + 3] < 128) continue;
      const v = px[k] * .3 + px[k + 1] * .59 + px[k + 2] * .11; seen++;
      if (v < lo) lo = v; if (v > hi) hi = v;
    }
    let c = -1;
    if (seen * 2 >= all) {
      // 밝은 쪽과 어두운 쪽을 섞지 않고 한쪽만 골라야 선이 또렷해요
      const mid = hi - lo > 36 ? (hi + lo) / 2 : 999, a = [0, 0, 0, 0], b = [0, 0, 0, 0];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const k = (y * PW + x) * 4;
        if (px[k + 3] < 128) continue;
        const s = px[k] * .3 + px[k + 1] * .59 + px[k + 2] * .11 < mid ? a : b;
        s[0] += px[k]; s[1] += px[k + 1]; s[2] += px[k + 2]; s[3]++;
      }
      const s = a[3] >= seen * .4 ? a : b;
      c = Math.round(s[0] / s[3]) << 16 | Math.round(s[1] / s[3]) << 8 | Math.round(s[2] / s[3]);
      count.set(c, (count.get(c) ?? 0) + 1);
    }
    cells[cy * cols + cx] = c;
  }
  const { colors, index } = pickColors(count, 40);   // 도트 그림처럼 색 수도 줄여요
  const out = canvas(cols, rows), x = out.getContext('2d'), d = x.createImageData(cols, rows);
  cells.forEach((c, i) => { if (c < 0) return; const v = colors[index.get(c) - 1]; d.data.set([v >> 16, v >> 8 & 255, v & 255, 255], i * 4); });
  x.putImageData(d, 0, 0);
  return out;
}
// size 는 도트 한 칸의 크기. 작을수록 도트가 많아져요
function profile(t, img) {
  const face = t.kind === 'face' && dotFace(t);
  if (face && t.size === FINE) return face;
  rx.clearRect(0, 0, PW, PH);
  if (face) { rx.imageSmoothingEnabled = false; rx.drawImage(face, 0, 0, PW, PH); }
  else if (img) { const a = photoArea(t, img); rx.imageSmoothingEnabled = true; rx.imageSmoothingQuality = 'high'; rx.drawImage(img, a.x, a.y, a.w, a.h); }
  else return null;
  return dotify(rx.getImageData(0, 0, PW, PH).data, t.size, Math.ceil(PW / t.size), Math.ceil(PH / t.size));
}

// ---------- 글자와 스티커 ----------
const ink = canvas(W, H), ix = ink.getContext('2d', { willReadFrequently: true });
const TEXTS = {                                  // 쓸 자리와, 길면 차례로 줄여 볼 글꼴
  title: { x: 128, y: 50, w: 146, fonts: ['bold 24px Galmuri11', 'bold 12px Galmuri11', '10px Galmuri9', '8px Galmuri7'] },
  nameLabel: { x: 128, y: 81, w: 72, fonts: ['bold 12px Galmuri11', '10px Galmuri9', '8px Galmuri7'] },
  dateLabel: { x: 208, y: 81, w: 64, fonts: ['bold 12px Galmuri11', '10px Galmuri9', '8px Galmuri7'] },
  name: { x: 129, y: 97, w: 64, fonts: ['12px Galmuri11', '10px Galmuri9', '8px Galmuri7'] },
  date: { x: 209, y: 97, w: 61, fonts: ['12px Galmuri11', '10px Galmuri9', '8px Galmuri7'] },
  no: { x: 307, y: 74, w: 50, fonts: ['bold 24px Galmuri11', 'bold 12px Galmuri11', '8px Galmuri7'] },
};
const BAKED = { title: 'TICKET', no: '01', nameLabel: 'NAME', dateLabel: 'DATE' };     // 이 글자일 때는 티켓 틀에 그려 둔 도트를 써요
const loadFonts = text => Promise.all([...new Set(Object.values(TEXTS).flatMap(t => t.fonts))].map(f => document.fonts.load(f, text || 'A').catch(() => {})));
function drawTexts(t) {
  ix.clearRect(0, 0, W, H); ix.fillStyle = '#000';
  for (const k in TEXTS) {
    if (!t[k] || t[k] === BAKED[k]) continue;
    const a = TEXTS[k];
    ix.font = a.fonts.find(f => { ix.font = f; return ix.measureText(t[k]).width <= a.w; }) ?? a.fonts.at(-1);
    ix.save(); ix.beginPath(); ix.rect(a.x, 0, a.w, H); ix.clip(); ix.fillText(t[k], a.x, a.y); ix.restore();
  }
  return ix.getImageData(0, 0, W, H).data;
}
const ART = {};
for (const k in STICKERS) {
  const rows = STICKERS[k][1].trim().split('\n'), dots = [];
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (INKS[c]) dots.push([x, y, rgb(INKS[c])]); }));
  ART[k] = { w: Math.max(...rows.map(r => r.length)), h: rows.length, dots };
}

// ---------- 티켓 한 장 ----------
const flat = canvas(W, H), fx = flat.getContext('2d');
function render(t, img, scale = FINE, to = canvas(W * scale, H * scale)) {
  const c = theme(t), on = (PATTERNS[t.pattern] ?? PATTERNS.none)[1], text = drawTexts(t), d = fx.createImageData(W, H), sideDot = t.dot ? c.dot : mix(c.side, c.dot, .5);
  // 틀에 그려 둔 글자와 밑줄을 보일지. 문구와 내용을 둘 다 비우면 밑줄도 사라져요
  const keep = { 3: true, 6: t.title === BAKED.title, 7: t.no === BAKED.no, 8: t.nameLabel === BAKED.nameLabel, 9: t.dateLabel === BAKED.dateLabel, 10: !!(t.nameLabel || t.name), 11: !!(t.dateLabel || t.date) };
  const set = (i, v) => { d.data[i * 4] = v[0]; d.data[i * 4 + 1] = v[1]; d.data[i * 4 + 2] = v[2]; d.data[i * 4 + 3] = 255; };
  for (let i = 0; i < AREA.length; i++) {
    const a = AREA[i];
    if (!a || a === 5) continue;
    if (a === 4) set(i, [255, 255, 255]);
    else if (keep[a] || text[i * 4 + 3] > 127) set(i, c.ink);
    else { const side = a === 2 || a === 7, dot = on(i % W, i / W | 0); set(i, side ? dot ? sideDot : c.side : dot ? c.dot : c.main); }
  }
  for (const s of t.stickers) for (const [x, y, v] of ART[s.t]?.dots ?? []) {
    const px = s.x + x, py = s.y + y;
    if (px >= 0 && px < W && py >= 0 && py < H && AREA[py * W + px]) set(py * W + px, v);
  }
  fx.putImageData(d, 0, 0);
  if (to.width !== W * scale) { to.width = W * scale; to.height = H * scale; }
  const x = to.getContext('2d'), p = profile(t, img), u = scale / FINE, cell = p && p.width === FACE.w ? FINE : t.size;
  x.imageSmoothingEnabled = false; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, to.width, to.height);
  x.save(); x.beginPath(); x.rect(BOX.x * scale, BOX.y * scale, BOX.w * scale, BOX.h * scale); x.clip();
  x.fillStyle = t.back; x.fillRect(BOX.x * scale, BOX.y * scale, BOX.w * scale, BOX.h * scale);
  if (p) x.drawImage(p, BOX.x * scale, BOX.y * scale, p.width * cell * u, p.height * cell * u);
  x.restore();
  x.drawImage(flat, 0, 0, to.width, to.height);
  return to;
}

// ---------- 반사광 ----------
const LOOP = 560;                                // 빛 무늬가 한 바퀴 도는 길이(칸)
// 1 이면 빛 없음, 작을수록 하얘져요
function lightAt(x, y) {
  if (x - y < -186) x += 560;
  const u = x - y, v = x + y;                    // 빛 띠는 45도 사선이라 u 가 띠의 위치예요
  let t = 1;
  if (u < -124) t = 0.26 + (u + 186) / 62 * 0.533;
  else if (u <= -35) t = u <= -71 ? 0.793 : u >= -42 ? 0.31 : 0.793 - (u + 71) / 29 * 0.483;
  else if (u >= 84 && u <= 114) t = Math.max(0.4925, 0.4925 + (v - 255) * 0.0037);
  else if (u >= 228 && u <= 289) t = 1.41934787 - 0.00315529574 * u - 0.000296012746 * v;
  else if (u >= 295 && u <= 298) t = 1.45203241 - 0.00327850579 * u - 0.000285147393 * v;
  else if (u >= 326) t = 0.446701774 - 0.000492553261 * u - 0.0000381442532 * v;
  return Math.min(1, Math.max(0.2, t));
}
// 흰빛을 길게 한 번 그려 두고, 움직일 때는 위치만 옮겨요
function makeLight() {
  const c = canvas(LOOP + W, H), x = c.getContext('2d'), d = x.createImageData(c.width, H);
  for (let i = 0; i < c.width * H; i++) { d.data.fill(255, i * 4, i * 4 + 3); d.data[i * 4 + 3] = Math.round((1 - lightAt(i % c.width - LOOP, i / c.width | 0)) * 255); }
  x.putImageData(d, 0, 0);
  return c;
}
const light = makeLight();
function shine(to, base, shift) {
  const x = to.getContext('2d'), s = base.width / W;
  if (to.width !== base.width) { to.width = base.width; to.height = base.height; }
  x.imageSmoothingEnabled = false; x.globalCompositeOperation = 'copy'; x.drawImage(base, 0, 0);
  x.globalCompositeOperation = 'source-atop'; x.drawImage(light, (shift - LOOP) * s, 0, light.width * s, H * s);
  return to;
}

// 다른 페이지에 붙여 넣을 수 있는 코드
const stillCode = c => `<!-- 도트 티켓 -->\n<img src="${c.toDataURL()}" width="${W}" height="${H}" alt="티켓" style="max-width:100%;height:auto">\n`;
const moveCode = c => `<!-- 도트 티켓 (움직이는 반사광) -->
<canvas width="${c.width}" height="${c.height}" role="img" aria-label="티켓" style="width:${W}px;max-width:100%"></canvas>
<script>
{
// SPEED 는 한 번에 움직이는 칸 수, EVERY 는 움직이는 간격(1000분의 1초)이에요.
const SPEED = 4, EVERY = 50, W = ${W}, H = ${H}, LOOP = ${LOOP};
const board = document.currentScript.previousElementSibling, base = new Image();
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
${lightAt}
${makeLight}
${shine}
const light = makeLight();
let s = 0;
base.onload = () => { shine(board, base, 0); setInterval(() => shine(board, base, s = (s + SPEED) % LOOP), EVERY); };
base.src = '${c.toDataURL()}';
}
<\/script>
`;
