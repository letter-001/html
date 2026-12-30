// =====================================================
// 그림을 PNG / GIF 파일로 저장하는 코드
// =====================================================
const pause = () => new Promise(r => setTimeout(r));

// 파일 넘겨주기. 아이폰은 공유 창의 "이미지 저장" 으로 사진 앱에, 나머지는 바로 내려받아요
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
async function giveFile(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  if (isApple && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'done'; } catch (e) {
      if (e.name === 'AbortError') return 'cancel';
      if (e.name === 'NotAllowedError') return 'again';   // 만드는 데 오래 걸리면 한 번 더 눌러야 열려요
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return 'done';
}

// 저장 버튼 만들기. source() 는 { key, name, make(진행률) } 을 돌려줘요
function saveButton(b, label, source) {
  let busy = false, ready = null, turn = 0;
  const back = ms => { const t = ++turn; setTimeout(() => { if (t === turn && !busy) b.textContent = label; }, ms); };
  b.textContent = label;
  b.onclick = async () => {
    if (busy) return;
    busy = true; turn++;
    try {
      const s = source();
      if (ready?.key !== s.key) {
        ready = null; b.textContent = '만드는 중'; await pause();
        ready = { key: s.key, blob: await s.make(p => { b.textContent = `만드는 중 ${Math.round(p * 100)}%`; }) };
      }
      const r = await giveFile(ready.blob, s.name);
      if (r === 'again') { b.textContent = '한 번 더 눌러 저장'; return; }
      ready = null;
      b.textContent = r === 'done' ? '저장했어요' : label;
      back(2000);
    } catch { ready = null; b.textContent = '저장하지 못했어요'; back(2500); } finally { busy = false; }
  };
}

// 도트가 뭉개지지 않게 정수배로 키운 PNG. px 는 한 칸에 빨강·초록·파랑·투명도 네 개
function makePng(px, w, h, scale) {
  const small = document.createElement('canvas'), big = document.createElement('canvas');
  small.width = w; small.height = h; big.width = w * scale; big.height = h * scale;
  small.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), w, h), 0, 0);
  const x = big.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(small, 0, 0, big.width, big.height);
  return new Promise((ok, no) => big.toBlob(b => b ? ok(b) : no(new Error('png')), 'image/png'));
}

// GIF 는 한 장에 255색까지라, 넘으면 비슷한 색끼리 묶어요
function pickColors(count) {
  const all = [...count.keys()];
  if (all.length <= 255) return { colors: all, index: new Map(all.map((c, i) => [c, i + 1])) };
  const ch = [c => c >> 16, c => c >> 8 & 255, c => c & 255];
  const box = list => {
    let best = -1, axis = 0, n = 0;
    ch.forEach((f, k) => { let lo = 255, hi = 0; for (const c of list) { const v = f(c); if (v < lo) lo = v; if (v > hi) hi = v; } if (hi - lo > best) { best = hi - lo; axis = k; } });
    for (const c of list) n += count.get(c);
    return { list, axis, score: list.length < 2 ? -1 : best * best * Math.cbrt(n) };
  };
  const boxes = [box(all)];
  while (boxes.length < 255) {
    let at = 0;
    boxes.forEach((b, i) => { if (b.score > boxes[at].score) at = i; });
    const { list, axis, score } = boxes[at];
    if (score <= 0) break;
    const f = ch[axis]; list.sort((a, b) => f(a) - f(b));
    const mid = (f(list[0]) + f(list.at(-1))) / 2;
    let cut = list.findIndex(c => f(c) > mid); if (cut < 1) cut = list.length >> 1;
    boxes.splice(at, 1, box(list.slice(0, cut)), box(list.slice(cut)));
  }
  const index = new Map();
  const colors = boxes.map(({ list }, i) => {
    let n = 0; const s = [0, 0, 0];
    for (const c of list) { const k = count.get(c); n += k; ch.forEach((f, j) => { s[j] += f(c) * k; }); index.set(c, i + 1); }
    return s.reduce((a, v) => a << 8 | Math.round(v / n), 0);
  });
  return { colors, index };
}

// GIF 압축(LZW)
function lzw(px, bits, out) {
  const clear = 1 << bits, end = clear + 1;
  let size = bits + 1, next = end + 1, buf = 0, n = 0, block = [];
  const table = new Int16Array(4096 * 256), used = [];
  const byte = v => { block.push(v); if (block.length === 255) { out.push(255, ...block); block = []; } };
  const put = c => { buf |= c << n; n += size; while (n >= 8) { byte(buf & 255); buf >>>= 8; n -= 8; } };
  put(clear);
  let cur = px[0];
  for (let i = 1; i < px.length; i++) {
    const key = cur << 8 | px[i], hit = table[key];
    if (hit) { cur = hit; continue; }
    put(cur);
    if (next < 4096) { table[key] = next; used.push(key); if (next === 1 << size) size++; next++; }
    else { put(clear); for (const k of used) table[k] = 0; used.length = 0; size = bits + 1; next = end + 1; }
    cur = px[i];
  }
  put(cur); put(end);
  if (n > 0) byte(buf & 255);
  if (block.length) out.push(block.length, ...block);
  out.push(0);
}

// frame(i) 가 돌려주는 도트들을 움직이는 GIF 로. 앞 장에서 바뀐 곳만 담아 용량을 줄여요
async function makeGif({ w, h, delay, count, scale, frame, say }) {
  const chunks = [], two = v => [v & 255, v >> 8];
  const flat = i => { const p = frame(i), a = new Int32Array(w * h); for (let k = 0; k < a.length; k++) a[k] = p[k * 4 + 3] < 128 ? -1 : p[k * 4] << 16 | p[k * 4 + 1] << 8 | p[k * 4 + 2]; return a; };
  let see = false;                       // 보이던 곳이 투명해지는 그림이면 매 장을 통째로 담아요
  const first = flat(0);
  if (first.includes(-1)) for (let i = 1, a = first; i < count && !see; i++) {
    const b = flat(i); see = b.some((v, k) => v < 0 && a[k] >= 0); a = b;
    if (i % 8 === 7) await pause();
  }
  if (!see && first.includes(-1)) { const b = flat(count - 1); see = first.some((v, k) => v < 0 && b[k] >= 0); }
  chunks.push(Uint8Array.from([71, 73, 70, 56, 57, 97, ...two(w * scale), ...two(h * scale), 0, 0, 0,
    33, 255, 11, ...[...'NETSCAPE2.0'].map(c => c.charCodeAt(0)), 3, 1, 0, 0, 0]));
  let old = null;
  for (let i = 0; i < count; i++) {
    const now = flat(i), diff = now.slice();
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    const n = new Map();
    for (let k = 0; k < now.length; k++) {
      if (!see && old && now[k] === old[k]) { diff[k] = -1; continue; }
      if (now[k] < 0) continue;
      n.set(now[k], (n.get(now[k]) ?? 0) + 1);
      const x = k % w, y = k / w | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) { x0 = y0 = x1 = y1 = 0; }
    const { colors, index } = pickColors(n), W = x1 - x0 + 1, H = y1 - y0 + 1;
    let bits = 2; while (1 << bits < colors.length + 1) bits++;
    const dots = new Uint8Array(W * H * scale * scale);
    for (let y = 0, q = 0; y < H * scale; y++) for (let x = 0; x < W; x++) {
      const c = diff[(y0 + (y / scale | 0)) * w + x0 + x], v = c < 0 ? 0 : index.get(c);
      for (let s = 0; s < scale; s++) dots[q++] = v;
    }
    const table = new Uint8Array(3 << bits);
    colors.forEach((c, k) => { table[k * 3 + 3] = c >> 16; table[k * 3 + 4] = c >> 8 & 255; table[k * 3 + 5] = c & 255; });
    // 시간은 100분의 1초 단위라, 나머지를 다음 장으로 넘겨 전체 길이를 맞춰요
    const t = Math.round((i + 1) * delay / 10) - Math.round(i * delay / 10), out = [];
    lzw(dots, bits, out);
    chunks.push(Uint8Array.from([33, 249, 4, (see ? 2 : 1) << 2 | 1, ...two(t), 0, 0,
      44, ...two(x0 * scale), ...two(y0 * scale), ...two(W * scale), ...two(H * scale), 128 | bits - 1]), table, Uint8Array.of(bits), Uint8Array.from(out));
    old = now;
    say?.((i + 1) / count); await pause();
  }
  chunks.push(Uint8Array.of(59));
  return new Blob(chunks, { type: 'image/gif' });
}

// 색 번호로 된 프레임을 네 개짜리 색으로
function framePixels(art, i) {
  const a = new Uint32Array(art.w * art.h), f = art.frames[i];
  for (let k = 0; k < f.length; k++) a[k] = art.paint[f[k]] ?? 0;
  return new Uint8Array(a.buffer);
}
