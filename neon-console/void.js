// =========================================================
// VOID.exe — 화면 동작 (내용은 void-data.js 에서 고쳐요)
// =========================================================
(() => {
  const D = window.VOID || {};
  const P = D.people || [];
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const fmt = d => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  const CA = P[0]?.color || '#ff3d9a', CB = P[1]?.color || '#7fd7ff';
  const color = w => w === 0 ? CA : w === 1 ? CB : '#9ec9ff';
  const nameOf = w => (w === 0 || w === 1) ? (P[w]?.name || '') : 'BOTH';
  const start = parse(D.start || '2024-01-01');
  const dnum = Math.floor((today() - start) / DAY) + 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  document.title = D.tabTitle || 'VOID.exe';
  document.documentElement.style.setProperty('--a', CA);
  document.documentElement.style.setProperty('--b', CB);

  const sil = c => `<svg viewBox="0 0 120 160" class="sil" preserveAspectRatio="xMidYMid slice"><rect width="120" height="160" fill="#150e22"/><g fill="none" stroke="${c}" stroke-width="2"><circle cx="60" cy="58" r="22"/><path d="M16 160c0-40 20-60 44-60s44 20 44 60"/></g><text x="60" y="64" text-anchor="middle" font-family="monospace" font-size="16" fill="${c}">?</text></svg>`;
  // 그림: 'img/a.png' 처럼 문자열이면 칸에 꽉 차게, { src, fx, fy, fw } 면 일부분만 확대해서
  // ar = 칸의 가로/세로 비율 (정사각형 1, 세로 3:4 는 .75)
  window.VOIDCROP = el => {
    const k = 1 / (+el.dataset.fw || 1), fx = +el.dataset.fx, fy = +el.dataset.fy, ar = +el.dataset.ar || 1;
    const r = el.naturalHeight / el.naturalWidth;
    el.style.width = k * 100 + '%';
    el.style.left = (0.5 - fx * k) * 100 + '%';
    el.style.top = (0.5 - fy * k * r * ar) * 100 + '%';
  };
  const pic = (src, c, alt = '', ar = 1) => {
    if (!src) return sil(c);
    if (typeof src === 'string') return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
    return `<span class="crop"><img src="${esc(src.src)}" alt="${esc(alt)}" data-fx="${+src.fx || .5}" data-fy="${+src.fy || .5}" data-fw="${+src.fw || 1}" data-ar="${ar}" onload="VOIDCROP(this)" onerror="this.parentNode.outerHTML=''"></span>`;
  };
  const srcOf = v => typeof v === 'string' ? v : v?.src || '';
  const faceOf = p => p?.icon || p?.img || '';

  // ================= 부팅 =================
  const boot = $('boot');
  const enter = () => {
    if ($('boot-tap').hidden) return;
    boot.classList.add('out');
    try { sessionStorage.setItem('void-in', '1'); } catch (e) {}
    const a = $('audio'); if (a.src) { a.volume = .6; a.play().catch(() => {}); }   // 접속할 때 노래 시작
  };
  let seen = false; try { seen = sessionStorage.getItem('void-in') === '1'; } catch (e) {}
  if (seen || reduce) boot.classList.add('out');
  else {
    const L = [
      ['VOID BIOS v2.0.77', ''],
      ['Copyright (C) 2026 NEON CITY NETWORK', ''],
      ['', ''],
      ['Detecting rain sensors ..........', 'OK'],
      ['Loading neon drivers ............', 'OK'],
      [`Locating ${P[0]?.code || 'VD-001'} .................`, 'FOUND'],
      [`Locating ${P[1]?.code || 'VD-002'} .................`, 'FOUND'],
      ['Syncing two signals .............', 'OK'],
      ['Mounting /dev/heart .............', 'OK'],
      ['', ''],
      ['SYSTEM READY.', '']
    ];
    const log = $('boot-log'); let i = 0;
    const next = () => {
      if (i >= L.length) { $('boot-tap').hidden = false; return; }
      const [t, ok] = L[i++];
      log.insertAdjacentHTML('beforeend', `${esc(t)} ${ok ? `<span class="ok">${ok}</span>` : ''}\n`);
      setTimeout(next, 110 + Math.random() * 120);
    };
    next();
    boot.addEventListener('click', enter);
    ['contextmenu', 'selectstart', 'dragstart'].forEach(t => boot.addEventListener(t, e => e.preventDefault()));
    boot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') enter(); });
  }

  // ================= GLOW · GRAIN · 깜빡임 =================
  let glow = +(store.get('void-glow') ?? 4);
  const setGlow = v => { glow = Math.max(0, Math.min(8, v)); document.documentElement.style.setProperty('--g', glow / 4); $('glow-v').textContent = pad(glow); store.set('void-glow', glow); };
  setGlow(glow);
  $('glow-dn').onclick = () => setGlow(glow - 1);
  $('glow-up').onclick = () => setGlow(glow + 1);
  const setGrain = g => { $('grain').className = 'grain g' + g; document.querySelectorAll('[data-grain]').forEach(b => b.classList.toggle('on', b.dataset.grain === String(g))); store.set('void-grain', g); };
  setGrain(store.get('void-grain') ?? 1);
  document.querySelectorAll('[data-grain]').forEach(b => b.onclick = () => setGrain(b.dataset.grain));
  if (store.get('void-still') === '1') document.body.classList.add('still');
  $('theme-btn').onclick = () => { document.body.classList.toggle('still'); store.set('void-still', document.body.classList.contains('still') ? '1' : '0'); };

  // ================= 시계 · 기본 글자 =================
  const tick = () => {
    const n = new Date();
    $('date-now').textContent = `${String(n.getFullYear()).slice(2)}. ${pad(n.getMonth() + 1)}. ${pad(n.getDate())}. ${pad(n.getHours())}:${pad(n.getMinutes())}`;
  };
  tick(); setInterval(tick, 10000);
  $('visit').textContent = dnum > 0 ? `D+${String(dnum).padStart(4, '0')}` : `D${dnum - 1}`;
  $('title').textContent = (D.title || 'VOID') + '.exe';
  $('sub').textContent = D.tagline || 'two signals in the neon rain...';
  $('banner-txt').textContent = (D.ticker || []).join('   ◆   ');

  // ================= 메인 그림 =================
  const M = D.main || {};
  if (M.src) {
    const mi = $('main-img');
    mi.alt = M.alt || '';
    mi.onload = () => { mi.hidden = false; $('stage').classList.add('has-img'); if (M.caption) { $('stage-tag').textContent = M.caption; $('stage-tag').hidden = false; } };
    mi.onerror = () => { mi.hidden = true; };
    mi.src = M.src;
    mi.onclick = () => openViewer([{ src: M.src, cap: M.caption || '' }], 0);
  }

  // ================= 공지 =================
  const notes = (D.notices && D.notices.length) ? D.notices : [{ date: '', text: D.subtitle || '' }];
  let ni = 0;
  const showNote = () => {
    const n = notes[ni];
    $('nt-n').textContent = `${ni + 1}/${notes.length}`;
    $('nt-date').textContent = n.date ? fmt(parse(n.date)) + '.' : '';
    $('nt-text').textContent = n.text || '';
  };
  $('nt-prev').onclick = () => { ni = (ni - 1 + notes.length) % notes.length; showNote(); };
  $('nt-next').onclick = () => { ni = (ni + 1) % notes.length; showNote(); };
  showNote();

  // ================= 기념일 =================
  function events() {
    const t = today(), list = [];
    for (let n = 100; n <= 10000; n += 100) list.push({ d: new Date(start.getTime() + (n - 1) * DAY), name: `${n.toLocaleString()}일` });
    for (let y = 1; y <= 30; y++) { const d = new Date(start); d.setFullYear(start.getFullYear() + y); list.push({ d, name: `${y}주년` }); }
    (D.days || []).forEach(x => {
      const b = parse(x.date);
      if (x.repeat) for (let y = Math.min(b.getFullYear(), t.getFullYear() - 1); y <= t.getFullYear() + 1; y++) list.push({ d: new Date(y, b.getMonth(), b.getDate()), name: x.name });
      else list.push({ d: b, name: x.name });
    });
    return list.sort((a, b) => a.d - b.d).map(e => ({ ...e, left: Math.round((e.d - t) / DAY) }));
  }
  const evs = events();
  const upIdx = evs.findIndex(e => e.left >= 0);
  const nextEv = evs[upIdx], prevEv = evs[upIdx - 1];
  if (nextEv) {
    const from = prevEv ? prevEv.d : start;
    const pct = Math.max(2, Math.min(100, (today() - from) / (nextEv.d - from) * 100));
    setTimeout(() => { $('nb-fill').style.width = pct + '%'; }, 600);
    $('nb-txt').textContent = `NEXT ${nextEv.name} // ${nextEv.left ? 'D-' + nextEv.left : 'TODAY'}`;
  }
  const evRow = e => `<li class="${e.left < 0 ? 'past' : e.left === 0 ? 'today' : ''}"><b>${fmt(e.d)}</b><span>${esc(e.name)}</span><em>${e.left === 0 ? 'TODAY' : e.left > 0 ? 'D-' + e.left : 'D+' + -e.left}</em></li>`;
  $('anniv-all').innerHTML = evs.slice(Math.max(0, upIdx - 5), upIdx + 16).map(evRow).join('');

  // ================= 달력 =================
  let cm = new Date(today().getFullYear(), today().getMonth(), 1);
  const evKey = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const evMap = {}; evs.forEach(e => { (evMap[evKey(e.d)] ||= []).push(e.name); });
  const defNote = nextEv ? `NEXT · ${nextEv.name} (D-${nextEv.left})` : '—';
  function drawCal() {
    $('cal-title').textContent = `${cm.getFullYear()}.${pad(cm.getMonth() + 1)}`;
    const first = cm.getDay(), days = new Date(cm.getFullYear(), cm.getMonth() + 1, 0).getDate();
    const t = today(); let html = '<tr>';
    for (let i = 0; i < first; i++) html += '<td></td>';
    for (let d = 1; d <= days; d++) {
      const dt = new Date(cm.getFullYear(), cm.getMonth(), d);
      const ev = evMap[evKey(dt)];
      const cls = [+dt === +t ? 'today' : '', ev ? 'ev' : ''].join(' ').trim();
      html += `<td class="${cls}"${ev ? ` data-ev="${esc(ev.join(' · '))}" tabindex="0"` : ''}>${d}</td>`;
      if ((first + d) % 7 === 0 && d < days) html += '</tr><tr>';
    }
    $('cal-body').innerHTML = html + '</tr>';
    $('cal-note').textContent = defNote;
  }
  drawCal();
  $('cal-prev').onclick = () => { cm.setMonth(cm.getMonth() - 1); drawCal(); };
  $('cal-next').onclick = () => { cm.setMonth(cm.getMonth() + 1); drawCal(); };
  $('cal-body').addEventListener('click', e => { const td = e.target.closest('td[data-ev]'); $('cal-note').textContent = td ? `${$('cal-title').textContent}.${pad(td.textContent)} · ${td.dataset.ev}` : defNote; });

  // 작은 표시등
  const chips = $('chips-row');
  chips.innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i % 3 === 2 ? 'on' : 'x'}"></i>`).join('');
  if (!reduce) setInterval(() => { const c = chips.children[Math.floor(Math.random() * 6)]; c.className = c.className === 'on' ? 'x' : 'on'; }, 1400);

  // REG 격자 (함께한 날 수를 2진수로)
  const reg = $('reg');
  reg.innerHTML = '<i></i>'.repeat(64);
  const regCells = [...reg.children];
  const bits = Math.max(0, dnum).toString(2).padStart(16, '0').slice(-16);
  const drawReg = () => regCells.forEach((c, i) => { c.className = i < 16 ? (bits[i] === '1' ? 'hot' : '') : (Math.random() < .28 ? 'on' : ''); });
  drawReg(); if (!reduce) setInterval(drawReg, 1800);

  // ================= 음악 =================
  const tracks = (D.music || []).filter(Boolean);
  const audio = $('audio'), pod = document.querySelector('.w-player');
  let ti = 0;
  const loadTrack = i => {
    ti = (i + tracks.length) % (tracks.length || 1);
    const t = tracks[ti] || {};
    $('pod-title').textContent = [t.title || 'NO SIGNAL', t.artist].filter(Boolean).join(' - ');
    if (t.src) audio.src = t.src; else audio.removeAttribute('src');
  };
  loadTrack(0);
  const mmss = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
  audio.addEventListener('play', () => pod.classList.add('playing'));
  audio.addEventListener('pause', () => pod.classList.remove('playing'));
  audio.addEventListener('timeupdate', () => { $('pod-time').textContent = `${audio.paused ? '❚❚' : '▶'} ${mmss(audio.currentTime || 0)}`; if (audio.duration) $('pod-fill').style.width = audio.currentTime / audio.duration * 100 + '%'; });
  audio.addEventListener('ended', () => { loadTrack(ti + 1); audio.play().catch(() => {}); });
  $('pod-play').onclick = () => { if (!audio.src) return say('음원이 아직 없어요. void-data.js 의 music 에 넣어 주세요.'); audio.paused ? audio.play().catch(() => {}) : audio.pause(); };
  $('pod-prev').onclick = () => { const was = !audio.paused; loadTrack(ti - 1); if (was) audio.play().catch(() => {}); };
  $('pod-next').onclick = () => { const was = !audio.paused; loadTrack(ti + 1); if (was) audio.play().catch(() => {}); };
  $('pod-menu').onclick = () => { const t = tracks[ti] || {}; say(t.src ? `♪ ${t.title || ''} — ${t.artist || ''}` : 'NO SIGNAL · 음원을 넣어 주세요'); };

  // ================= 마스코트 =================
  const lines = [...P.map(p => p.quote).filter(Boolean), ...(D.moods || []).map(m => `[${m[0]}] ${m[1]}`), `함께한 지 ${dnum.toLocaleString()}일째예요.`];
  let bT;
  function say(t) {
    const b = $('bubble'); if (!b) return; b.textContent = t; b.hidden = false;
    clearTimeout(bT); bT = setTimeout(() => { b.hidden = true; }, 4200);
  }
  if ($('mascot')) $('mascot').onclick = () => say(lines[Math.floor(Math.random() * lines.length)] || '...');

  // ================= 계기판 그림 =================
  const ctx = id => { const c = $(id); return [c, c.getContext('2d')]; };
  const [cMap, xMap] = ctx('cv-map'), [cFft, xFft] = ctx('cv-fft'), [cArt, xArt] = ctx('cv-art');
  const [cRad, xRad] = ctx('cv-radar'), [cEcg, xEcg] = ctx('cv-ecg'), [cWav, xWav] = ctx('cv-wave');
  const PINK = '#3fc1ff', PINKB = '#9fe1ff', CYAN = '#d4f4ff', LAV = '#e8f7ff', LINE = '#234766', MUTED = '#7fa6c6', DEEP = '#03070d';
  const gl = (x, c, b) => { x.shadowColor = c; x.shadowBlur = b * (glow / 4); };

  // 지도 (등고선)
  function drawMap(t) {
    const w = cMap.width, h = cMap.height; xMap.clearRect(0, 0, w, h);
    xMap.strokeStyle = LINE; xMap.lineWidth = 1;
    for (let x = 0; x < w; x += 20) { xMap.beginPath(); xMap.moveTo(x + .5, 0); xMap.lineTo(x + .5, h); xMap.stroke(); }
    for (let y = 0; y < h; y += 20) { xMap.beginPath(); xMap.moveTo(0, y + .5); xMap.lineTo(w, y + .5); xMap.stroke(); }
    const cx = w * .55, cy = h * .5;
    for (let r = 1; r <= 9; r++) {
      xMap.beginPath();
      for (let a = 0; a <= Math.PI * 2 + .01; a += .12) {
        const n = 1 + .18 * Math.sin(a * 3 + r * .7 + t * .0004) + .1 * Math.sin(a * 5 - r);
        const x = cx + Math.cos(a) * r * 9.5 * n * 1.25, y = cy + Math.sin(a) * r * 5.6 * n;
        a ? xMap.lineTo(x, y) : xMap.moveTo(x, y);
      }
      xMap.strokeStyle = r === 3 ? PINKB : r % 2 ? 'rgba(232,247,255,.55)' : 'rgba(212,244,255,.35)';
      xMap.stroke();
    }
    gl(xMap, PINK, 8); xMap.fillStyle = (t / 500 | 0) % 2 ? PINK : PINKB;
    xMap.fillRect(cx + 10, cy - 4, 5, 5); xMap.shadowBlur = 0;
    xMap.fillStyle = LAV; xMap.font = '8px monospace';
    xMap.fillText('×', 26, 30); xMap.fillText('×', w - 40, h - 26);
  }

  // FFT
  const fb = Array(24).fill(.3);
  function drawFft() {
    const w = cFft.width, h = cFft.height; xFft.clearRect(0, 0, w, h);
    const amp = audio.paused ? .45 : 1;
    const bw = w / 24;
    for (let i = 0; i < 24; i++) {
      fb[i] += (Math.random() * amp * (1 - i / 40) - fb[i]) * .25;
      const bh = Math.max(2, fb[i] * h * .92);
      xFft.fillStyle = i % 2 ? 'rgba(232,247,255,.75)' : PINKB;
      xFft.fillRect(i * bw + 1, h - bh, bw - 2, bh);
    }
  }

  // 가운데 도트 그림: 네온 도시 + 하트
  const STEP = 5, AW = cArt.width, AH = cArt.height, cols = AW / STEP | 0, rows = AH / STEP | 0;
  let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const grid = [];   // 0 빈칸, 1 건물, 2 창문, 3 하트
  const skyline = []; { let x = 0; while (x < cols) { const bw = 3 + (rnd() * 6 | 0), bh = 8 + (rnd() * (rows * .5) | 0); for (let i = 0; i < bw && x + i < cols; i++) skyline[x + i] = bh; x += bw + (rnd() < .3 ? 1 : 0); } }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let v = 0;
    if (rows - y <= (skyline[x] || 0)) v = (x % 2 && y % 2 && rnd() < .35) ? 2 : 1;
    const hx = (x - cols / 2) / 9, hy = -(y - rows * .3) / 9;
    if ((hx * hx + hy * hy - 1) ** 3 - hx * hx * hy ** 3 <= 0) v = 3;
    grid.push(v);
  }
  const drops = Array.from({ length: 26 }, () => ({ x: rnd() * cols | 0, y: rnd() * rows, v: .25 + rnd() * .35 }));
  function drawArt(t) {
    xArt.clearRect(0, 0, AW, AH);
    const beat = 1 + .5 * Math.max(0, Math.sin(t / 260)) ** 8;
    for (let i = 0; i < grid.length; i++) {
      const v = grid[i]; if (!v) continue;
      const x = (i % cols) * STEP + 2, y = (i / cols | 0) * STEP + 2;
      if (v === 1) { xArt.fillStyle = 'rgba(80,140,210,.32)'; xArt.fillRect(x, y, 2, 2); }
      else if (v === 2) { const f = Math.sin(i * 12.9898 + (t / 900 | 0)) > .2; xArt.fillStyle = f ? (i % 3 ? PINKB : CYAN) : 'rgba(80,140,210,.32)'; xArt.fillRect(x, y, 3, 3); }
      else { gl(xArt, PINK, 6); xArt.fillStyle = PINK; const z = 3 * beat; xArt.fillRect(x + 1.5 - z / 2, y + 1.5 - z / 2, z, z); xArt.shadowBlur = 0; }
    }
    xArt.fillStyle = 'rgba(212,244,255,.7)';
    for (const d of drops) { d.y += d.v; if (d.y > rows) { d.y = 0; d.x = Math.random() * cols | 0; } xArt.fillRect(d.x * STEP + 2, (d.y | 0) * STEP + 2, 1, 4); }
  }

  // 레이더 — 두 신호가 서로를 찾아 돌아요
  function drawRadar(t) {
    const w = cRad.width, h = cRad.height, cx = w / 2, cy = h / 2, R = h * .44;
    xRad.clearRect(0, 0, w, h);
    xRad.strokeStyle = LINE; xRad.lineWidth = 1;
    for (let r = 1; r <= 4; r++) { xRad.beginPath(); xRad.arc(cx, cy, R * r / 4, 0, Math.PI * 2); xRad.stroke(); }
    xRad.beginPath(); xRad.moveTo(cx - R, cy); xRad.lineTo(cx + R, cy); xRad.moveTo(cx, cy - R); xRad.lineTo(cx, cy + R); xRad.stroke();
    xRad.strokeStyle = 'rgba(232,247,255,.4)';
    for (let a = 0; a < 360; a += 10) { const r1 = a % 30 ? R - 3 : R - 7, rad = a * Math.PI / 180; xRad.beginPath(); xRad.moveTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1); xRad.lineTo(cx + Math.cos(rad) * R, cy + Math.sin(rad) * R); xRad.stroke(); }
    const sw = t / 1400 % (Math.PI * 2);
    const g = xRad.createConicGradient ? xRad.createConicGradient(sw - .9, cx, cy) : null;
    if (g) { g.addColorStop(0, 'rgba(63,193,255,0)'); g.addColorStop(.143, 'rgba(63,193,255,.35)'); g.addColorStop(.144, 'rgba(63,193,255,0)'); xRad.fillStyle = g; xRad.beginPath(); xRad.arc(cx, cy, R, 0, Math.PI * 2); xRad.fill(); }
    xRad.strokeStyle = PINKB; xRad.beginPath(); xRad.moveTo(cx, cy); xRad.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); xRad.stroke();
    const dist = .35 + .25 * Math.sin(t / 5200);
    const ang = t / 9000;
    const A = [cx + Math.cos(ang) * R * dist, cy + Math.sin(ang) * R * dist], B = [cx - Math.cos(ang) * R * dist, cy - Math.sin(ang) * R * dist];
    xRad.setLineDash([2, 3]); xRad.strokeStyle = 'rgba(232,247,255,.35)'; xRad.beginPath(); xRad.moveTo(...A); xRad.lineTo(...B); xRad.stroke(); xRad.setLineDash([]);
    [[A, CA], [B, CB]].forEach(([p, c]) => { gl(xRad, c, 10); xRad.fillStyle = c; xRad.fillRect(p[0] - 3, p[1] - 3, 6, 6); xRad.shadowBlur = 0; });
    if ((t / 120 | 0) % 8 === 0) {
      const deg = a => ((Math.atan2(a[1] - cy, a[0] - cx) * 180 / Math.PI + 450) % 360 | 0).toString().padStart(3, '0');
      $('rd-a').textContent = `${P[0]?.code || 'A'} ${deg(A)}°`;
      $('rd-b').textContent = `${P[1]?.code || 'B'} ${deg(B)}°`;
      $('rd-d').textContent = `DIST ${(dist * 2 * 4).toFixed(1)}km`;
    }
  }

  // 심전도
  const ecg = []; let ecgX = 0, bpm = 72;
  const ecgShape = p => p < .1 ? 0 : p < .13 ? -.15 : p < .16 ? .9 : p < .19 ? -.35 : p < .22 ? 0 : p < .38 ? .12 * Math.sin((p - .22) / .16 * Math.PI) : 0;
  function drawEcg(t) {
    const w = cEcg.width, h = cEcg.height;
    const p = (t / (60000 / bpm)) % 1;
    ecg[ecgX] = h * .58 - ecgShape(p) * h * .5;
    ecgX = (ecgX + 1) % w;
    xEcg.clearRect(0, 0, w, h);
    xEcg.strokeStyle = LINE; for (let y = 15; y < h; y += 15) { xEcg.beginPath(); xEcg.moveTo(0, y + .5); xEcg.lineTo(w, y + .5); xEcg.stroke(); }
    gl(xEcg, PINK, 6); xEcg.strokeStyle = PINKB; xEcg.lineWidth = 1.5; xEcg.beginPath();
    for (let i = 0; i < w; i++) { const y = ecg[i]; if (y == null) continue; if (i === ecgX) { xEcg.moveTo(i, y); continue; } i ? xEcg.lineTo(i, y) : xEcg.moveTo(i, y); }
    xEcg.stroke(); xEcg.shadowBlur = 0; xEcg.lineWidth = 1;
    xEcg.fillStyle = DEEP; xEcg.fillRect(ecgX, 0, 8, h);
  }
  if (!reduce) setInterval(() => { bpm = 68 + Math.round(Math.random() * 14); $('bpm').textContent = bpm; }, 3000);

  // 정상파 (두 사람의 파동)
  function drawWave(t) {
    const w = cWav.width, h = cWav.height, mid = h / 2;
    xWav.clearRect(0, 0, w, h);
    xWav.strokeStyle = LINE; for (let x = 0; x < w; x += 25) { xWav.beginPath(); xWav.moveTo(x + .5, 0); xWav.lineTo(x + .5, h); xWav.stroke(); }
    const ph = t / 700;
    const wave = (f, c, lw) => { xWav.strokeStyle = c; xWav.lineWidth = lw; xWav.beginPath(); for (let x = 0; x <= w; x += 2) { const y = mid - f(x / w * Math.PI * 2) * h * .36; x ? xWav.lineTo(x, y) : xWav.moveTo(x, y); } xWav.stroke(); };
    wave(a => Math.sin(a * 2 - ph) * .7, CA + 'aa', 1);
    wave(a => Math.sin(a * 2 + ph) * .7, CB + 'aa', 1);
    gl(xWav, PINK, 6); wave(a => Math.sin(a * 2) * Math.cos(ph) * .7 * 1.3, LAV, 1.5); xWav.shadowBlur = 0; xWav.lineWidth = 1;
    xWav.fillStyle = PINK; [.125, .375, .625, .875].forEach(k => xWav.fillRect(k * w - 2, mid - 2, 4, 4));
  }
  const sv = Math.round(((P[0]?.stats?.SYNC ?? 90) + (P[1]?.stats?.SYNC ?? 90)) / 2);
  $('sync-v').textContent = `SYNC ${sv}%`;

  // 한 번에 그리기 (보이는 동안만, 초당 약 30번)
  let last = 0, visible = true;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
  function loop(t) {
    if (visible && t - last > 33) {
      last = t;
      drawMap(t); drawFft(); drawArt(t); drawRadar(t); drawEcg(t); drawWave(t);
    }
    if (!reduce) requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ================= 창 =================
  const WIN = {
    profile: ['PROFILE', 'C:\\VOID\\SUBJECT\\', () => `${P.length} SUBJECTS`],
    log: ['LOG', 'C:\\VOID\\LOG\\', () => `${(D.playlog || []).filter(l => !l.divider).length} LOGS · ${(D.records || []).length} RECORDS`],
    archive: ['ARCHIVE', 'C:\\VOID\\IMG\\', () => `${(D.album || []).length} FILES`],
    signal: ['SIGNAL // CH.07', 'C:\\VOID\\SIGNAL.ENC', () => `${(D.chat || []).filter(m => !m.date).length} PACKETS`],
    letter: [(D.letter?.title || 'LETTER'), 'C:\\VOID\\MSG\\', () => 'ENCRYPTED'],
    term: ['TERMINAL', 'C:\\VOID\\BIN\\', () => 'READY'],
    dates: ['DATES', 'C:\\VOID\\CAL\\', () => `D+${dnum}`],
    guest: ['GUESTBOOK', 'C:\\VOID\\GUEST\\', () => 'OPEN']
  };
  const win = $('win'), dim = $('dim');
  let opener = null;
  function openWin(k, push = true) {
    const W = WIN[k]; if (!W) return;
    opener = document.activeElement;
    $('win-title').textContent = W[0]; $('win-path').textContent = W[1]; $('win-count').textContent = W[2]();
    document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.dataset.pane === k));
    win.hidden = dim.hidden = false; win.classList.remove('shown');
    $('win-body').scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => win.classList.add('shown')));
    document.body.style.overflow = 'hidden';
    if (push && location.hash !== '#' + k) history.pushState(null, '', '#' + k);
    if (k === 'signal') { const c = $('win-body'); setTimeout(() => { c.scrollTop = c.scrollHeight; }, 50); }
    if (k === 'term' && matchMedia('(min-width: 821px)').matches) setTimeout(() => $('term-cmd').focus(), 80);
    $('win-x').focus({ preventScroll: true });
  }
  function closeWin(pop = true) {
    if (win.hidden) return;
    win.hidden = dim.hidden = true; document.body.style.overflow = '';
    if (pop && location.hash) history.pushState(null, '', location.pathname + location.search);
    opener?.focus?.({ preventScroll: true });
  }
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => openWin(b.dataset.open)));
  $('win-x').onclick = () => closeWin();
  dim.onclick = () => closeWin();
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('viewer').hidden) closeWin(); });
  addEventListener('popstate', () => { const k = location.hash.slice(1); if (WIN[k]) openWin(k, false); else closeWin(false); });
  if (WIN[location.hash.slice(1)]) openWin(location.hash.slice(1), false);

  // ---------- 프로필 ----------
  const card = (p, i) => `
    <article class="card" style="--c:${color(i)}">
      <div class="card-top"><span>${esc(p.code || '')}</span><span>● ONLINE</span></div>
      <div class="portrait" data-src="${esc(srcOf(p.img))}" data-cap="${esc(p.name)}">${pic(p.img, color(i), p.name, .75)}</div>
      <div class="card-in">
        ${p.type ? `<span class="type">${esc(String(p.type).toUpperCase())}</span>` : ''}<h3>${esc(p.name)}</h3><span class="en">${esc(p.en || '')}</span>
        <dl>
          ${p.role ? `<dt>ROLE</dt><dd>${esc(p.role)}</dd>` : ''}
          ${p.age ? `<dt>AGE</dt><dd>${esc(p.age)}</dd>` : ''}
          ${p.height ? `<dt>HEIGHT</dt><dd>${esc(p.height)}</dd>` : ''}
          ${p.birthday ? `<dt>BIRTH</dt><dd>${esc(p.birthday)}</dd>` : ''}
        </dl>
        <ul class="kw">${(p.keywords || []).map(k => `<li>#${esc(k)}</li>`).join('')}</ul>
        <div class="bars">${Object.entries(p.stats || {}).map(([k, v]) => `<div class="bar">${esc(k)}<i style="--v:${Math.max(0, Math.min(100, +v))}%"></i><span>${+v}</span></div>`).join('')}</div>
      </div>
      <p class="desc">${esc(p.desc || '')}</p>
      ${p.quote ? `<p class="quote">「 ${esc(p.quote)} 」</p>` : ''}
    </article>`;
  $('dossier').innerHTML = (P[0] ? card(P[0], 0) : '') +
    `<div class="sync"><span class="heart">♥</span><span class="line"></span><b>${sv}%</b><span>SIGNAL SYNC</span></div>` +
    (P[1] ? card(P[1], 1) : '');
  document.querySelectorAll('.portrait').forEach(el => el.addEventListener('click', () => { if (el.dataset.src) openViewer([{ src: el.dataset.src, cap: el.dataset.cap }], 0); }));

  // ---------- 기록 ----------
  const recs = [...(D.records || [])].sort((a, b) => parse(b.date) - parse(a.date));
  $('timeline').innerHTML = recs.length ? recs.map(r => `
    <li style="--c:${color(r.who)}"><time>${esc(fmt(parse(r.date)))}<small>${esc(nameOf(r.who))}</small></time>
    <h4>${esc(r.title)}</h4><p>${esc(r.text || '')}</p></li>`).join('') : '<li><p>아직 기록이 없어요.</p></li>';

  // ---------- 플레이 로그 ----------
  $('plog').innerHTML = (D.playlog || []).map(l => {
    if (l.divider) return '<li class="sep" aria-hidden="true"></li>';
    const inner = `${l.tag ? `<span class="tag">${esc(l.tag)}</span>` : '<span></span>'}
      <span><b>${esc(l.title)}${l.lock ? '<i class="lk">LOCKED</i>' : ''}</b>${l.sub ? `<small>${esc(l.sub)}</small>` : ''}</span>`;
    return l.href
      ? `<li><a href="${esc(l.href)}">${inner}<span class="go" aria-hidden="true">→</span></a></li>`
      : `<li><div class="off">${inner}<span class="go">준비중</span></div></li>`;
  }).join('');

  // ---------- 아카이브 ----------
  const album = (D.album || []).slice().reverse();
  let tagOn = 'ALL', shown = [];
  $('chips').innerHTML = ['ALL', ...(D.tags || [])].map(t => `<button data-t="${esc(t)}" class="${t === 'ALL' ? 'on' : ''}">${esc(t)}</button>`).join('');
  $('chips').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tagOn = b.dataset.t; $('chips').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); drawGallery();
  });
  const shotsHTML = list => list.map((a, k) => `
      <figure class="shot" data-k="${k}">
        <img src="${esc(a.images?.[0] || '')}" alt="${esc(a.text || '')}" loading="lazy">
        ${a.images?.length > 1 ? `<span class="cnt">+${a.images.length - 1}</span>` : ''}
        <figcaption><span>${esc(a.text || '')}</span><b>${esc(a.source || (a.date ? fmt(parse(a.date)) : ''))}</b></figcaption>
      </figure>`).join('');
  function drawGallery() {
    shown = album.filter(a => tagOn === 'ALL' || (a.tags || []).includes(tagOn));
    $('gallery').innerHTML = shown.length ? shotsHTML(shown) : '<div class="empty"><b>NO DATA</b>아직 저장된 그림이 없어요</div>';
  }
  drawGallery();
  const viewShots = (list, f) => {
    const flat = [];
    list.forEach((a, k) => (a.images || []).forEach(src => flat.push({ src, k, cap: [a.text, a.source].filter(Boolean).join(' · ') })));
    openViewer(flat, Math.max(0, flat.findIndex(x => x.k === +f.dataset.k)));
  };
  $('gallery').addEventListener('click', e => { const f = e.target.closest('.shot'); if (f) viewShots(shown, f); });

  // AU (그림 모음, 아카이브와 같은 모양)
  const au = (D.au || []).slice().reverse();
  $('au').innerHTML = au.length ? shotsHTML(au) : '<div class="empty"><b>NO DATA</b>아직 AU 자료가 없어요</div>';
  $('au').addEventListener('click', e => { const f = e.target.closest('.shot'); if (f) viewShots(au, f); });

  // 체크리스트
  const CK = D.checklist || [];
  const items = CK.filter(c => !c.group), done = items.filter(c => c.done).length;
  $('check').innerHTML = items.length ? `
    <div class="check-head"><span>COMPLETE</span><span class="bar"><i style="width:${Math.round(done / items.length * 100)}%"></i></span><span>${done} / ${items.length}</span></div>
    <ul class="check-list">${CK.map(c => c.group
      ? `<li class="g">${esc(c.group)}</li>`
      : `<li class="${c.done ? 'done' : ''}"><span class="box">${c.done ? '✓' : ''}</span><span class="t">${esc(c.text)}</span></li>`).join('')}</ul>`
    : '<div class="empty"><b>NO DATA</b>아직 체크리스트가 없어요</div>';

  // 위 칸 오른쪽 드롭다운: PICTURE / CHECKLIST / AU
  const archBtn = $('arch-btn'), archList = $('arch-list');
  const archMenu = open => { archList.hidden = !open; archBtn.setAttribute('aria-expanded', open); };
  archBtn.addEventListener('click', e => { e.stopPropagation(); archMenu(archList.hidden); });
  archList.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const v = b.dataset.v;
    archList.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    $('arch-cur').textContent = b.textContent;
    $('chips').hidden = v !== 'picture';
    $('gallery').hidden = v !== 'picture';
    $('check').hidden = v !== 'checklist';
    $('au').hidden = v !== 'au';
    archMenu(false); archBtn.focus();
  });
  document.addEventListener('click', e => { if (!archList.hidden && !e.target.closest('#arch-menu')) archMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !archList.hidden) { e.stopPropagation(); archMenu(false); archBtn.focus(); } }, true);

  // ---------- 그림 보기 ----------
  let vList = [], vi = 0;
  const viewer = $('viewer');
  const vShow = () => { const v = vList[vi]; $('v-img').src = v.src; $('v-cap').textContent = `${v.cap || ''}  [${vi + 1}/${vList.length}]`; $('v-prev').hidden = $('v-next').hidden = vList.length < 2; };
  function openViewer(list, i) { vList = list; vi = i; vShow(); viewer.hidden = false; }
  const vClose = () => { viewer.hidden = true; $('v-img').removeAttribute('src'); };
  $('v-close').onclick = vClose;
  viewer.addEventListener('click', e => { if (e.target === viewer) vClose(); });
  $('v-prev').onclick = () => { vi = (vi - 1 + vList.length) % vList.length; vShow(); };
  $('v-next').onclick = () => { vi = (vi + 1) % vList.length; vShow(); };
  let tx = null;
  viewer.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50 && vList.length > 1) (dx < 0 ? $('v-next') : $('v-prev')).click(); tx = null; });
  addEventListener('keydown', e => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') vClose();
    if (e.key === 'ArrowLeft') $('v-prev').click();
    if (e.key === 'ArrowRight') $('v-next').click();
  });

  // ---------- 채팅 ----------
  $('chat-head').innerHTML = `<span>CH.07</span><b>${esc(P[0]?.name)} ⟷ ${esc(P[1]?.name)}</b><span class="lock">■ LOCKED</span>`;
  let lw = null;
  $('chat').innerHTML = (D.chat || []).map(m => {
    if (m.date) { lw = null; return `<div class="day">${esc(fmt(parse(m.date)))}</div>`; }
    const cont = lw === m.who; lw = m.who;
    const p = P[m.who] || {};
    return `<div class="msg ${m.who === 1 ? 'r' : ''} ${cont ? 'cont' : ''}" style="--c:${color(m.who)}">
      <span class="av">${pic(faceOf(p), color(m.who), p.name)}</span>
      <div><span class="who">${esc(p.name)}</span><p>${esc(m.text)}</p>${m.time ? `<time>${esc(m.time)}</time>` : ''}</div></div>`;
  }).join('');

  // ---------- 암호 편지 ----------
  const LT = D.letter || {};
  const lt = LT.text || '';
  const letter = $('letter');
  const GLY = '▓▒░█▄▀■□◆◇01アイウエオカキクケコ虛空愛信號#$%&*';
  const scram = s => [...s].map(c => c === '\n' || c === ' ' ? c : GLY[Math.random() * GLY.length | 0]).join('');
  letter.textContent = scram(lt);
  const scrT = setInterval(() => { if (!letter.classList.contains('open') && !win.hidden) letter.textContent = scram(lt); }, 180);
  const decrypt = () => {
    if (letter.classList.contains('open')) return;
    letter.classList.add('open'); clearInterval(scrT);
    const ch = [...lt]; let k = 0;
    const run = () => { k += Math.max(1, Math.ceil(ch.length / 40)); letter.textContent = ch.slice(0, k).join('') + scram(ch.slice(k).join('')); if (k < ch.length) setTimeout(run, 35); else letter.textContent = lt; };
    run();
    const from = P[LT.from ?? 0];
    $('letter-hint').textContent = from ? `▶ FROM. ${from.name}` : '▶ DECRYPTED';
  };
  letter.addEventListener('click', decrypt);
  letter.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); decrypt(); } });

  // ---------- 터미널 ----------
  const out = $('term-out');
  const echo = (t, cls) => { const s = document.createElement('span'); if (cls) s.className = cls; s.textContent = t + '\n'; out.append(s); out.scrollTop = out.scrollHeight; };
  echo('VOID TERMINAL ─ "help" 를 입력해 보세요.');
  const S = D.secret || {};
  const CMD = {
    help: () => echo('명령어: help · whoami · status · sync · date · ls · cat letter · hint · clear'),
    pw: () => {
      const H = D.pwHints || [];
      if (!H.length) return echo('등록된 힌트가 없어요.');
      echo('[BACKUP LOG // PASSWORD HINT]');
      H.forEach(([k, v]) => echo(`  ▸ ${k} ─ ${v}`));
    },
    whoami: () => echo('guest@void ─ 허가되지 않은 방문자. 조용히 구경만 하세요.'),
    status: () => P.forEach((p, i) => echo(`[${p.code || 'VD-00' + (i + 1)}] ${p.name} ── ONLINE`)),
    sync: () => echo(`두 신호 동기화율: ${sv}%`),
    date: () => echo(`연결된 지 ${dnum.toLocaleString()}일째. (${fmt(start)} ~)`),
    ls: () => echo('profile.dat  log.txt  archive/  signal.enc  letter.dat'),
    'cat letter': () => { echo(lt || '(비어 있음)'); },
    hint: () => echo(S.hint ? `HINT: ${S.hint}` : '힌트 없음.'),
    clear: () => { out.textContent = ''; }
  };
  $('term-form').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('term-cmd'), v = inp.value.trim(); inp.value = '';
    if (!v) return;
    echo('@user ' + v, 'e');
    if (S.word && v.toLowerCase() === String(S.word).toLowerCase()) return echo(S.text || 'ACCESS GRANTED');
    if (v === '비밀번호') return CMD.pw();
    (CMD[v.toLowerCase()] || (() => echo(`command not found: ${v}`)))();
  });

  // ================= 태블릿: 콘솔을 화면에 맞게 줄이기 =================
  const fit = () => {
    const c = $('console'), w = innerWidth;
    c.style.zoom = (w > 820 && w < 1120) ? (w - 20) / 1100 : '';
  };
  fit(); addEventListener('resize', fit);

  // ================= 그림 저장 막기 =================
  // 우클릭 · 끌어서 저장 · 폰에서 길게 눌러 저장을 막아요
  const guarded = t => t.closest && t.closest('img, canvas, .crop, .shot, .portrait, .stage, .viewer, .av, .face');
  document.addEventListener('contextmenu', e => { if (guarded(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (guarded(e.target)) e.preventDefault(); });
})();
