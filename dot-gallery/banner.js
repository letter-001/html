// =====================================================
// 개인 홈페이지 배너 : 티켓의 색, 무늬, 프로필을 그대로 써서 작게 그려요
// =====================================================
const SMALL_DOTS = readRows(FACE_SMALL.rows, FACE_SMALL.w);
// face 프로필 자리, text 글자 자리, cut 절취선 자리
const BANNERS = {
  '88x31': { w: 88, h: 31, face: [2, 2, 38, 27], text: [42, 28], cut: 71 },
  '200x40': { w: 200, h: 40, face: [2, 2, 70, 36], text: [78, 78], cut: 160 },
};
const FONT_SIZE = f => +f.match(/(\d+)px/)[1];
const loadBannerFonts = text => Promise.all(['15px Galmuri14', 'bold 12px Galmuri11', '10px Galmuri9', '8px Galmuri7'].map(f => document.fonts.load(f, text || 'A').catch(() => {})));

// 배너 모양 : 0 바깥, 1 테두리, 2 본체, 3 끝쪽. 모서리는 둥글고 오른쪽 끝은 톱니예요
function bannerShape({ w, h, cut }) {
  const inside = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    if (x + y < 2 || x + (h - 1 - y) < 2) return false;
    if (x >= w - 2) { const k = y % 4; if (x === w - 1 ? k !== 1 && k !== 2 : false) return false; }
    const d = Math.abs(x - cut); return Math.min(y, h - 1 - y) >= 3 - d;
  };
  return Uint8Array.from({ length: w * h }, (_, i) => {
    const x = i % w, y = i / w | 0;
    if (!inside(x, y)) return 0;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => inside(x + a, y + b))) return 1;
    return x < cut ? 2 : 3;
  });
}
// 칸 폭에 맞게 줄을 나눠요. 띄어쓰기에서 먼저 나누고, 그래도 길면 글자에서 나눠요
function wrapText(x, text, w) {
  const lines = []; let line = '';
  for (const word of text.trim().split(/\s+/)) {
    if (line && x.measureText(line + ' ' + word).width <= w + 2) { line += ' ' + word; continue; }
    if (line) lines.push(line);
    line = '';
    for (const c of word) { if (line && x.measureText(line + c).width > w + 2) { lines.push(line); line = ''; } line += c; }
  }
  if (line) lines.push(line);
  if (lines.length === 2 && !/\s/.test(text.trim())) { const s = text.trim(), n = Math.ceil(s.length / 2); return [s.slice(0, n), s.slice(n)]; }   // 한 낱말은 반으로
  return lines;
}
const plate = canvas(200, 40), px2 = plate.getContext('2d', { willReadFrequently: true });
// 프로필을 배너 칸 크기로
function bannerFace(t, img, [, , w, h]) {
  if (t.kind === 'face') {
    const c = canvas(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), colors = faceColors(t), small = w === FACE_SMALL.w;
    for (let i = 0; i < w * h; i++) {
      const v = small ? SMALL_DOTS[i] : FACE_DOTS[((i / w | 0) + 29) * FACE.w + i % w + 3];
      if (v >= 0) d.data.set([...colors[v], 255], i * 4);
    }
    x.putImageData(d, 0, 0);
    return c;
  }
  if (!img) return null;
  const a = photoArea(t, img), n = PW / w;
  rx.clearRect(0, 0, PW, PH); rx.imageSmoothingEnabled = true; rx.imageSmoothingQuality = 'high'; rx.drawImage(img, a.x, a.y, a.w, a.h);
  return dotify(rx.getImageData(0, 0, PW, PH).data, n, w, h, (PH - h * n) * (t.by ?? .35));
}
function drawBanner(t, img, size) {
  const b = BANNERS[size], { w, h, cut } = b, small = w < 100, c = theme(t), ink = t.ink || toHSL(c.main)[2] < .5 ? c.ink : mix(c.ink, [40, 24, 28], .5), out = canvas(w, h), x = out.getContext('2d'), d = x.createImageData(w, h), shape = bannerShape(b);
  const white = [255, 255, 255], dark = toHSL(c.main)[2] < .5, line = mix(c.side, c.ink, dark ? .35 : .5), stripe = mix(c.side, white, dark ? .12 : .6), halo = dark ? mix(c.main, [0, 0, 0], .45) : mix(c.main, white, .8);
  const on = (PATTERNS[t.pattern] ?? PATTERNS.none)[1], set = (x, y, v) => { if (shape[y * w + x]) d.data.set([...v, 255], (y * w + x) * 4); };
  shape.forEach((a, i) => { const x = i % w, y = i / w | 0; if (a) set(x, y, a === 1 ? line : a === 3 ? (y >> 2) % 2 ? c.side : stripe : on(x, y) ? c.dot : c.main); });
  for (let y = 3; y < h - 3; y += 3) set(cut, y, line);                    // 절취선
  const [fx0, fy0, fw, fh] = b.face;
  for (let y = 1; y < h - 1; y++) set(fx0 + fw, y, line);

  // 글자 : 먼저 둘레를 옅게 칠하고 그 위에 써요
  const write = (text, font, x0, y0, color, glow = true) => {
    px2.clearRect(0, 0, 200, 40); px2.font = font; px2.fillStyle = '#000'; px2.fillText(text, x0, y0);
    if (font.includes('Galmuri14')) px2.fillText(text, x0 + 1, y0);      // 큰 글자는 획을 두껍게
    const p = px2.getImageData(0, 0, 200, 40).data, at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && p[(y * 200 + x) * 4 + 3] > 127;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (at(x, y)) set(x, y, color);
      else if (glow && shape[y * w + x] > 1 && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) set(x, y, halo);
    }
  };
  const [tx, tw] = b.text, name = (t.bname ?? '').trim() || 'MY HOME';
  if (small) {
    let font, lines;
    for (const [f, max] of [['bold 12px Galmuri11', 2], ['10px Galmuri9', 2], ['8px Galmuri7', 3]]) { px2.font = font = f; lines = wrapText(px2, name, tw); if (lines.length <= max) break; }
    lines = lines.slice(0, 3); px2.font = font;
    const gap = FONT_SIZE(font) + (lines.length > 2 ? 0 : 1), tall = gap * lines.length, up = FONT_SIZE(font) * .84;
    lines.forEach((s, i) => write(s, font, Math.round(tx + (tw - px2.measureText(s).width) / 2), Math.round((h - tall) / 2 + up + i * gap), ink));
  } else {
    const fits = (text, fonts) => fonts.find(f => { px2.font = f; return px2.measureText(text).width <= tw; }) ?? fonts.at(-1);
    const cut2 = (text, f) => { px2.font = f; while (text && px2.measureText(text).width > tw + 1) text = text.slice(0, -1); return text; };
    const f = fits(name, ['15px Galmuri14', 'bold 12px Galmuri11', '10px Galmuri9', '8px Galmuri7']), sub = (t.bsub ?? '').trim();
    write(cut2(name, f), f, tx, sub ? 19 : 25, ink);
    if (sub) { const g = fits(sub, ['10px Galmuri9', '8px Galmuri7']); write(cut2(sub, g), g, tx, 33, mix(ink, c.main, .2)); }
  }
  // 끝쪽 : 작은 하트와 바코드
  const heart = ['.#.#.', '#####', '#####', '.###.', '..#..'], pin = dark ? ink : fromHSL(toHSL(c.side)[0], .75, .62), art = (rows, x0, y0, v) => rows.forEach((r, y) => [...r].forEach((k, x) => { if (k === '#') set(x0 + x, y0 + y, v); }));
  const bars = [0, 1, 3, 5, 6, 8, 10, 11, 13, 14, 16, 18, 19, 21, 23];
  if (small) { art(heart, 77, 5, pin); for (const k of bars) if (k < 13) for (let i = 0; i < 9; i++) set(75 + i, 13 + k, ink); }
  else {
    const label = (t.bend ?? 'PASS').trim(); px2.font = '8px Galmuri7';
    if (label) write(label, '8px Galmuri7', Math.round(179 - px2.measureText(label).width / 2), 12, ink);
    art(heart, 177, 16, pin); for (const k of bars) for (let i = 0; i < 9; i++) set(167 + k, 25 + i, ink);
  }
  x.putImageData(d, 0, 0);
  const p = bannerFace(t, img, b.face), lay = canvas(fw, fh), lx = lay.getContext('2d');
  lx.fillStyle = t.back; lx.fillRect(0, 0, fw, fh); if (p) lx.drawImage(p, 0, 0);
  x.globalCompositeOperation = 'source-atop'; x.drawImage(lay, fx0, fy0); x.globalCompositeOperation = 'source-over';
  // 모서리 테두리가 프로필에 덮이지 않게 다시 그려요
  const img2 = x.getImageData(0, 0, w, h);
  shape.forEach((a, i) => { if (a === 1) img2.data.set([...line, 255], i * 4); });
  x.putImageData(img2, 0, 0);
  return out;
}

// ---------- 움직임 : 빛 한 줄이 지나가고, 쉬는 동안 반짝이가 깜빡여요 ----------
const B_EVERY = 70, B_STEP = 7, B_REST = 24;
const bannerFrames = w => Math.ceil((w + 60) / B_STEP) + B_REST;
function glint(to, base, i) {
  const { width: w, height: h } = base, x = to.getContext('2d'), run = Math.ceil((w + 60) / B_STEP);
  x.globalCompositeOperation = 'copy'; x.drawImage(base, 0, 0);
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.6)';
  if (i < run) for (let y = 0; y < h; y++) { const p = i * B_STEP - y; x.fillRect(p, y, 9, 1); x.fillRect(p + 12, y, 3, 1); }
  else {
    const k = (i - run) / 6 | 0, spots = w < 100 ? [[45, 4], [66, 26]] : [[74, 7], [154, 9], [151, 26]];
    x.fillStyle = '#fff';
    spots.forEach(([sx, sy], n) => { const s = (k + n) % 3; if (s < 2) { x.fillRect(sx - s, sy, 1 + s * 2, 1); x.fillRect(sx, sy - s, 1, 1 + s * 2); } });
  }
  x.globalCompositeOperation = 'source-over';
  return to;
}
const safe = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function bannerCode(t, size) {
  const { w, h } = BANNERS[size], folder = (t.bimg ?? '').trim(), file = `banner-${size}.gif`, link = (t.burl ?? '').trim() || 'https://내 홈페이지 주소';
  return `<a href="${safe(link)}" target="_blank"><img src="${safe(folder ? folder.replace(/\/*$/, '/') + file : file)}" width="${w}" height="${h}" alt="${safe((t.bname ?? '').trim() || 'MY HOME')}"></a>`;
}
