// =========================================================
// 우리.exe — 연애 기록장 (love-data.js 를 읽어서 그려요)
// =========================================================
(() => {
  const L = window.LOVE;
  const win = document.getElementById('win-main');
  if (!L || !win) return;

  const DAY = 864e5;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = (a, b) => Math.round((b - a) / DAY);
  const pad = n => String(n).padStart(2, '0');
  const fmt = d => !d ? '날짜 미정' : `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  const dLabel = d => { const n = diff(today, d); return n > 0 ? `D-${n}` : n === 0 ? 'D-DAY ♥' : `D+${-n}`; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const $id = id => document.getElementById(id);

  const start = parse(L.start);
  const dayN = diff(start, today) + 1;
  const P = L.people;
  const whoName = w => (w === 'both' ? '' : P[w]?.name ?? '?');
  const whoColor = w => (w === 'both' ? '#2b2b30' : P[w]?.color ?? '#2b2b30');

  document.title = L.tabTitle || `♥ ${P[0].name} & ${P[1].name} ♥`;
  win.querySelector('.win-title h2').textContent = L.title;
  win.dataset.title = L.title;

  // =========================================================
  // 사진 보호 : 우클릭 · 드래그 · 길게 누르기 · Ctrl+S 막기
  // (화면 캡처까지 막을 수는 없어요)
  // =========================================================
  document.addEventListener('contextmenu', e => { if (e.target.closest('.prot')) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (e.target.closest('.prot') || e.target.tagName === 'IMG') e.preventDefault(); });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') e.preventDefault(); });

  // 사진 칸 만들기 (img 대신 배경 이미지 + 투명 덮개)
  // pic 은 '경로' 또는 { src, fx, fy, fw } (box = [칸 너비, 칸 높이] 가 있을 때 부분 확대)
  function photo(pic, cls = '', label = '', box) {
    const o = pic && typeof pic === 'object' ? pic : { src: pic };
    const src = o.src;
    const d = el('div', `prot ph ${cls}`);
    if (src) {
      d.style.backgroundImage = `url("${src}")`;
      const test = new Image();
      test.onerror = () => { d.classList.add('missing'); d.dataset.label = label || src; };
      test.onload = () => {
        if (!o.fw || !box) return;
        const W = test.naturalWidth, H = test.naturalHeight;
        const s = box[0] / (o.fw * W);
        d.style.backgroundSize = `${W * s}px ${H * s}px`;
        d.style.backgroundPosition = `${box[0] / 2 - (o.fx ?? 0.5) * W * s}px ${box[1] / 2 - (o.fy ?? 0.5) * H * s}px`;
      };
      test.src = src;
    } else {
      d.classList.add('missing');
      d.dataset.label = label;
    }
    return d;
  }

  // =========================================================
  // 탭
  // =========================================================
  const TABS = { home: '홈', diary: '기록', album: '앨범', anniv: '기념일', guest: '방명록' };
  const addr = $id('addr');
  function setTab(name) {
    if (name === 'us') { openWin('win-profile'); return; }
    if (!TABS[name]) name = 'home';
    win.querySelectorAll('.tab').forEach(t => (t.hidden = t.dataset.tab !== name));
    win.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === name));
    addr.textContent = `C:\\${P[0].name}${P[1].name}\\${TABS[name]}\\`;
    win.querySelector('.win-body').scrollTop = 0;
  }
  win.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.go)));
  win.addEventListener('wintab', e => setTab(e.detail));

  const keys = { h: 'home', d: 'diary', p: 'album', a: 'anniv', w: 'us', g: 'guest' };
  document.addEventListener('keydown', e => {
    if (!win.classList.contains('active') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea') || !viewer.hidden) return;
    const t = keys[e.key.toLowerCase()];
    if (t) setTab(t);
  });

  // =========================================================
  // 기념일 계산
  // =========================================================
  function nextYearly(mmdd) {
    const [m, d] = mmdd.split('-').slice(-2).map(Number);
    let dt = new Date(today.getFullYear(), m - 1, d);
    if (dt < today) dt = new Date(today.getFullYear() + 1, m - 1, d);
    return dt;
  }
  const anniv = [];
  const lastN = Math.max(1000, Math.ceil((dayN + 400) / 100) * 100);
  for (let n = 100; n <= lastN; n += 100) anniv.push({ date: new Date(start.getTime() + (n - 1) * DAY), name: `${n}일`, kind: 'day' });
  for (let y = 1; y <= Math.max(10, Math.ceil(dayN / 365) + 1); y++) {
    anniv.push({ date: new Date(start.getFullYear() + y, start.getMonth(), start.getDate()), name: `${y}주년`, kind: 'year' });
  }
  P.forEach(p => p.birthday && anniv.push({ date: nextYearly(p.birthday), name: `${p.name} 생일`, kind: 'bday', color: p.color }));
  (L.days || []).forEach(x => anniv.push({ date: x.repeat ? nextYearly(x.date) : parse(x.date), name: x.name, kind: 'custom' }));
  anniv.sort((a, b) => a.date - b.date);
  const upcoming = anniv.filter(a => a.date >= today);
  const passed = anniv.filter(a => a.date < today && a.date >= start).slice(-6);

  // =========================================================
  // 홈
  // =========================================================
  const names = $id('names');
  names.append(el('span', null, P[0].name), el('b', 'heart', '♥'), el('span', null, P[1].name));
  names.children[0].style.color = P[0].color;
  names.children[2].style.color = P[1].color;
  $id('dday-num').textContent = dayN > 0 ? dayN.toLocaleString() : `D-${1 - dayN}`;
  $id('since').textContent = `since ${fmt(start)}`;
  const next = upcoming[0];
  $id('next-anniv').textContent = next ? `다음 기념일 · ${next.name} (${dLabel(next.date)})` : '';

  // =========================================================
  // 기록
  // =========================================================
  const recs = (L.records || []).map((r, i) => ({ ...r, id: 'rec-' + i, d: parse(r.date) })).sort((a, b) => b.d - a.d);
  const list = $id('rec-list');

  function renderRecords() {
    list.innerHTML = '';
    let month = '';
    const shown = recs;
    if (!shown.length) list.append(el('li', 'empty', '아직 기록이 없어요 ✿'));
    shown.forEach(r => {
      const m = `${r.d.getFullYear()}.${pad(r.d.getMonth() + 1)}`;
      if (m !== month) { month = m; list.append(el('li', 'month', m)); }
      const li = el('li', 'rec');
      li.id = r.id;
      const stamp = el('div', 'stamp');
      stamp.append(el('b', null, pad(r.d.getDate())), el('small', null, `${diff(start, r.d) + 1}일째`));
      const body = el('div', 'rec-body');
      const head = el('div', 'rec-head');
      const who = el('span', 'who', whoName(r.who));
      who.style.background = whoColor(r.who);
      head.append(el('span', 'mood', r.mood || '♥'), el('h4', null, r.title || ''), who);
      body.append(head, el('p', null, r.text || ''));
      li.append(stamp, body);
      list.append(li);
    });
  }
  renderRecords();

  const recent = $id('recent');
  recs.slice(0, 5).forEach(r => {
    const b = el('button');
    b.append(el('span', 'r-date', fmt(r.d)), el('span', 'r-title', r.title));
    const w = el('span', 'who', whoName(r.who));
    w.style.background = whoColor(r.who);
    b.append(w);
    b.onclick = () => {
      setTab('diary');
      const target = $id(r.id);
      target.scrollIntoView({ block: 'center' });
      target.classList.remove('flash'); void target.offsetWidth; target.classList.add('flash');
    };
    const li = el('li'); li.append(b); recent.append(li);
  });
  if (!recs.length) recent.append(el('li', 'empty', '첫 기록을 남겨 주세요 ✿'));

  // MEMO — 핀 문구와 할 일 (love-data.js 의 memo)
  const memo = L.memo || {};
  if (memo.pin) $id('memo-pin-text').textContent = memo.pin;
  const todo = $id('memo-todo');
  (memo.todo || []).forEach(t => {
    const li = el('li', t.done ? 'done' : null);
    li.append(el('span', 'cb', t.done ? '✓' : ''), el('span', 'td', t.text || ''));
    todo.append(li);
  });
  todo.hidden = !todo.children.length;

  // =========================================================
  // 앨범 (모아보기 / 로그)
  // =========================================================
  // 출처: '©' 로 시작하면 적은 그대로, 아니면 앞에 '출처 · ' 를 붙여요
  const srcText = s => !s ? '' : /^\s*(©|\(c\))/i.test(s) ? s.trim() : `출처 · ${s}`;
  const posts = (L.album || [])
    .map(p => ({ ...p, d: p.date ? parse(p.date) : null, images: p.images || [] }))
    .map((p, i) => ({ ...p, no: i + 1 }))
    .reverse();
  let albumView = 'grid', albumTag = null;
  const albumBox = $id('album-box');
  const tagBar = $id('album-tags');

  const allTags = L.albumTags || [...new Set(posts.flatMap(p => p.tags || []))];
  function renderTags() {
    tagBar.innerHTML = '';
    const mk = (t, label) => {
      const b = el('button', 'chip' + (albumTag === t ? ' on' : ''), label);
      b.onclick = () => { albumTag = t; renderTags(); renderAlbum(); };
      tagBar.append(b);
    };
    mk(null, '전체');
    allTags.forEach(t => mk(t, '#' + t));
  }

  function renderAlbum() {
    albumBox.innerHTML = '';
    albumBox.className = 'album ' + albumView;
    const shown = posts.filter(p => !albumTag || (p.tags || []).includes(albumTag));
    if (!shown.length) { albumBox.append(el('p', 'empty', '아직 사진이 없어요 ✿')); return; }

    if (albumView === 'grid') {
      shown.forEach(p => p.images.forEach((src, i) => {
        const cell = el('button', 'cell');
        cell.append(photo(src, '', src));
        if (i === 0 && p.images.length > 1) cell.append(el('span', 'multi', `❐ ${p.images.length}`));
        cell.title = `${p.no}번째 로그 · ${fmt(p.d)}`;
        cell.onclick = () => openViewer(p, i);
        albumBox.append(cell);
      }));
      return;
    }

    shown.forEach(p => {
      const card = el('article', 'log');
      const head = el('header', 'log-head');
      const who = el('span', 'who', whoName(p.who));
      who.style.background = whoColor(p.who);
      head.append(el('b', null, `${p.no}번째 로그`), who, el('time', null, p.d ? `${fmt(p.d)} · ${diff(start, p.d) + 1}일째` : '날짜 미정'));
      const slides = el('div', 'slides');
      p.images.forEach((src, i) => {
        const s = photo(src, 'slide', src);
        s.onclick = () => openViewer(p, i);
        slides.append(s);
      });
      const count = el('span', 'count', p.images.length > 1 ? `1 / ${p.images.length}` : '');
      slides.addEventListener('scroll', () => {
        const i = Math.round(slides.scrollLeft / slides.clientWidth);
        count.textContent = `${i + 1} / ${p.images.length}`;
      });
      const media = el('div', 'media'); media.append(slides);
      if (p.images.length > 1) media.append(count);
      const text = el('p', 'log-text', p.text || '');
      const src = el('p', 'log-src', srcText(p.source));
      const tags = el('div', 'log-tags');
      (p.tags || []).forEach(t => {
        const b = el('button', null, '#' + t);
        b.onclick = () => { albumTag = t; renderTags(); renderAlbum(); };
        tags.append(b);
      });
      card.append(head, media, text, src, tags);
      albumBox.append(card);
    });
  }
  document.querySelectorAll('#album-view button').forEach(b => b.addEventListener('click', () => {
    albumView = b.dataset.view;
    document.querySelectorAll('#album-view button').forEach(x => x.classList.toggle('on', x === b));
    renderAlbum();
  }));
  renderTags();
  renderAlbum();

  // ---------- 사진 보기 창 ----------
  const viewer = $id('viewer');
  let vPost = null, vIdx = 0;
  function showViewer() {
    const src = vPost.images[vIdx];
    const stage = $id('v-stage');
    stage.innerHTML = '';
    stage.append(photo(src, 'v-img', src));
    $id('v-title').textContent = `${vPost.title || vPost.no + '번째 로그'} (${vIdx + 1}/${vPost.images.length})`;
    $id('v-cap').textContent = [vPost.d ? fmt(vPost.d) : '', vPost.who != null ? whoName(vPost.who) : '', vPost.text, srcText(vPost.source)].filter(Boolean).join(' · ');
    $id('v-prev').disabled = vIdx === 0;
    $id('v-next').disabled = vIdx === vPost.images.length - 1;
  }
  function openViewer(p, i) { vPost = p; vIdx = i; viewer.hidden = false; showViewer(); }
  const closeViewer = () => (viewer.hidden = true);
  $id('v-prev').onclick = () => { if (vIdx > 0) { vIdx--; showViewer(); } };
  $id('v-next').onclick = () => { if (vIdx < vPost.images.length - 1) { vIdx++; showViewer(); } };
  $id('v-close').onclick = closeViewer;
  viewer.addEventListener('click', e => { if (e.target === viewer) closeViewer(); });
  document.addEventListener('keydown', e => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'ArrowLeft') $id('v-prev').click();
    if (e.key === 'ArrowRight') $id('v-next').click();
  });

  // =========================================================
  // 기념일 탭
  // =========================================================
  const annivList = $id('anniv-list');
  function annivRow(a, isNext) {
    const li = el('li', `anniv ${a.kind}${a.date < today ? ' done' : ''}${isNext ? ' next' : ''}`);
    const name = el('span', 'a-name', a.name);
    if (a.color) name.style.color = a.color;
    li.append(el('span', 'a-ico', a.date < today ? '✓' : a.kind === 'bday' ? '🎂' : '♥'), name, el('span', 'a-date', fmt(a.date)), el('span', 'a-d', dLabel(a.date)));
    return li;
  }
  // 다가올 날을 먼저, 지나온 날은 아래에 (최근 것부터)
  annivList.append(el('li', 'month', '다가올 날'));
  upcoming.slice(0, 10).forEach((a, i) => annivList.append(annivRow(a, i === 0)));
  if (passed.length) annivList.append(el('li', 'month', '지나온 날'));
  passed.slice().reverse().forEach(a => annivList.append(annivRow(a)));

  // =========================================================
  // 프로필 창 (jeanneret-gris 스타일 캔버스)
  // =========================================================
  const pw = $id('win-profile');
  const canvas = $id('pf-canvas');
  const CW = 1180, CH = 900;

  const at = (node, x, y, w, h) => {
    node.style.left = x + 'px'; node.style.top = y + 'px';
    if (w) node.style.width = w + 'px';
    if (h) node.style.height = h + 'px';
    canvas.append(node);
    return node;
  };
  const srcOf = pic => (pic && typeof pic === 'object' ? pic.src : pic);
  // 그림 칸을 누르면 원본 전체 보기
  const zoomable = (node, pic, title) => {
    if (!srcOf(pic)) return node;
    node.classList.add('zoomable');
    node.onclick = () => openViewer({ title, images: [srcOf(pic)] }, 0);
    return node;
  };
  const frame = (pic, label, color, extra, x, y, w, h) => {
    const f = el('div', 'pf-frame ' + (extra || ''));
    f.style.setProperty('--jk', color);
    f.append(photo(pic, extra && extra.includes('whole') ? 'contain' : '', label, [w, h]));
    ['a', 'b', 'c', 'd'].forEach(c => f.append(el('i', 'corner ' + c)));
    zoomable(f, pic, label);
    return at(f, x, y, w, h);
  };
  const fullBody = (p, x, y, h) => {
    if (!p.full) return;
    const w = Math.round(h * 0.53);
    const f = el('div', 'pf-full');
    f.append(photo(p.full, 'contain bottom', `${p.name} 전신`));
    zoomable(f, p.full, `${p.name} 전신`);
    at(f, x, y, w, h);
  };
  const ctl = () => el('span', 'pf-ctl', '—  ▢  ✕');
  function orderCard(p) {
    const c = el('div', 'pf-card');
    c.style.setProperty('--jk', p.color);
    const h = el('h4'); h.append(el('u'), el('span', null, 'ORDER'), ctl());
    const sl = el('div', 'pf-scroll');
    const rows = [
      ['GENDER', p.gender],
      ['AGE', p.age],
      ['HEIGHT', p.height],
      ['BIRTH', p.birthday ? p.birthday.split('-').map(Number).join('월 ') + '일' : ''],
      ['PERSONA', (p.keywords || []).map(k => '#' + k).join(' ') + (p.desc ? '\n' + p.desc : '')]
    ];
    rows.forEach(([k, v]) => {
      if (!v) return;
      const s = el('div', 'pf-sec');
      s.append(el('div', 'pf-k', k), el('div', 'pf-v', v));
      sl.append(s);
    });
    c.append(h, sl);
    return c;
  }
  function checkCard(p) {
    const c = el('div', 'pf-card pf-check');
    c.style.setProperty('--jk', p.color);
    const h = el('h4'); h.append(el('span', null, 'SYMBOL'), ctl());
    const sl = el('div', 'pf-scroll');
    (p.symbols || []).forEach(s => {
      const r = el('div', 'pf-row');
      r.append(el('span', 'pf-cb', '✓'), el('span', null, s));
      sl.append(r);
    });
    c.append(h, sl);
    return c;
  }
  function sdWin(pic, label, x, y, w, h) {
    const box = el('div', 'pf-sd');
    const t = el('div', 'pf-sdt'); t.append(el('span', null, '▣ SD'), el('span', null, '—  ▢  ✕'));
    const b = el('div', 'pf-sdc'); b.append(photo(pic, 'contain', label, [w - 16, h - 44]));
    zoomable(b, pic, label);
    box.append(t, b);
    // 제목줄을 잡고 끌어서 옮기기
    t.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      const scale = canvas.getBoundingClientRect().width / CW;
      const sx = e.clientX, sy = e.clientY, x0 = box.offsetLeft, y0 = box.offsetTop;
      box.style.zIndex = ++sdZ;
      t.setPointerCapture(e.pointerId);
      t.classList.add('dragging');
      const move = ev => {
        box.style.left = Math.min(Math.max(x0 + (ev.clientX - sx) / scale, -w / 2), CW - w / 2) + 'px';
        box.style.top = Math.min(Math.max(y0 + (ev.clientY - sy) / scale, 0), CH - 40) + 'px';
      };
      const up = () => {
        t.classList.remove('dragging');
        t.removeEventListener('pointermove', move);
        t.removeEventListener('pointerup', up);
        t.removeEventListener('pointercancel', up);
      };
      t.addEventListener('pointermove', move);
      t.addEventListener('pointerup', up);
      t.addEventListener('pointercancel', up);
    });
    return at(box, x, y, w, h);
  }
  let sdZ = 10;
  function nameplate(p) {
    const n = el('div', 'pf-name', p.name);
    n.style.setProperty('--jk', p.color);
    return n;
  }
  function tag(p, text) {
    const t = el('div', 'pf-tag', text);
    t.style.setProperty('--jk', p.color);
    return t;
  }

  // 배경 가이드 선
  [['v', 440, 0, CH, 'dash'], ['v', 590, 0, CH, 'solid'], ['v', 760, 0, CH, 'dash'], ['h', 380, 300, 400, 'solid'], ['v', 820, 0, CH, 'solid']]
    .forEach(([o, a, b, len, s]) => {
      const g = el('i', `guide ${o} ${s}`);
      if (o === 'v') at(g, a, b, null, len); else at(g, b, a, len, null);
    });
  at(el('div', 'pf-box'), 300, 290, 260, 420);

  // 가운데 타이틀
  const ttl = el('div', 'pf-title');
  ttl.append(el('span', 'ko', `${P[0].name} · ${P[1].name}`));
  at(ttl, 360, 14, 460);

  const A = P[0], B = P[1];
  // 가운데 전신 (마지막 숫자 = 그림 높이)
  fullBody(A, 330, 170, 710);
  fullBody(B, 490, 210, 672);
  if (L.centerSmall) frame(L.centerSmall, '그림', '#2b2b30', 'whole', 525, 52, 130, 130);
  const dtag = el('div', 'pf-tag dark', `${fmt(start)} ~  ♥ ${dayN.toLocaleString()}일째`);
  at(dtag, 470, 842);

  // 왼쪽 (0번)
  frame(A.face, `${A.name} 얼굴`, A.color, 'round', 30, 30, 240, 250);
  if (A.art) frame(A.art, `${A.name} 그림`, A.color, '', 280, 120, 160, 160);
  at(nameplate(A), 30, 300);
  at(tag(A, `${A.height.toUpperCase()} / ${A.age}`), 190, 304);
  at(orderCard(A), 26, 370, 280, 330);
  at(checkCard(A), 26, 724, 230, 156);
  sdWin(A.sd, `${A.name} SD`, 200, 640, 210, 230);

  // 오른쪽 (1번)
  frame(B.face, `${B.name} 얼굴`, B.color, '', 910, 30, 240, 250);
  if (B.art) frame(B.art, `${B.name} 그림`, B.color, '', 740, 120, 160, 160);
  at(nameplate(B), 830, 300);
  at(tag(B, `${B.height.toUpperCase()} / ${B.age}`), 990, 318);
  at(orderCard(B), 830, 376, 300, 330);
  at(checkCard(B), 830, 724, 230, 156);
  sdWin(B.sd, `${B.name} SD`, 940, 640, 220, 230);

  // 창 크기에 맞춰 확대/축소
  const wrap = $id('pf-wrap'), size = $id('pf-size');
  function fitCanvas() {
    if (pw.hidden || !wrap.clientWidth) return;
    // 넓은 화면은 너비에 맞추고, 폰처럼 좁으면 높이에 맞춰 옆으로 밀어 보게 해요
    const sw = (wrap.clientWidth - 2) / CW, sh = (wrap.clientHeight - 2) / CH;
    const s = sw >= 0.5 ? Math.min(1.25, sw) : Math.max(sw, Math.min(1, sh));
    canvas.style.transform = `scale(${s})`;
    size.style.width = CW * s + 'px';
    size.style.height = CH * s + 'px';
  }
  new ResizeObserver(fitCanvas).observe(wrap);
  let swipeHint = false;
  pw.addEventListener('winopen', () => requestAnimationFrame(() => {
    fitCanvas();
    if (!swipeHint && wrap.scrollWidth > wrap.clientWidth + 20 && typeof notify === 'function') {
      swipeHint = true;
      notify('옆으로 밀면 둘 다 볼 수 있어요 →');
    }
  }));

  // =========================================================
  // 메모.txt · 편지.txt
  // =========================================================
  const noteName = L.noteTitle || '메모.txt';
  document.querySelectorAll('#win-say .txt-name').forEach(n => (n.textContent = noteName));
  $id('win-say').dataset.title = noteName;
  if (L.letter) {
    document.querySelectorAll('.letter-name').forEach(n => (n.textContent = L.letter.title));
    $id('win-letter').dataset.title = L.letter.title;
    $id('letter-text').textContent = L.letter.text;
  }

  // =========================================================
  // 음악 (유튜브 플레이어)
  // =========================================================
  const tracks = L.music || [];
  let ti = 0, seeking = false, wantPlay = false;
  const mm = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const screen = $id('mp-screen');
  // 음원 파일(src)이 있으면 그 파일로, 없으면 유튜브(id)로 재생해요
  const audio = new Audio();
  audio.preload = 'metadata';
  let yt = null, ytReady = false, ytLoading = false;
  const isAudio = () => !!(tracks[ti] && tracks[ti].src);
  const pl = {
    play() { if (isAudio()) audio.play(); else if (ytReady) yt.playVideo(); else wantPlay = true; },
    pause() { if (isAudio()) audio.pause(); else if (ytReady) yt.pauseVideo(); },
    playing() { return isAudio() ? !audio.paused : ytReady && yt.getPlayerState() === 1; },
    cur() { return isAudio() ? audio.currentTime : ytReady ? yt.getCurrentTime() : 0; },
    dur() { return isAudio() ? (audio.duration || 0) : ytReady ? yt.getDuration() : 0; },
    seek(t) { if (isAudio()) audio.currentTime = t; else if (ytReady) yt.seekTo(t, true); }
  };
  function syncBtns() {
    const p = pl.playing();
    [$id('mp-play'), $id('tb-play')].forEach(b => { b.textContent = p ? '❚❚' : '▶'; b.setAttribute('aria-label', p ? '일시정지' : '재생'); });
  }
  function showTrack() {
    const t = tracks[ti];
    if (!t) return;
    $id('mp-title').textContent = t.title;
    $id('mp-artist').textContent = t.artist || '';
    $id('tb-title').textContent = t.title;
    $id('tb-artist').textContent = t.artist || '';
    const thumb = t.cover ? encodeURI(t.cover) : t.id ? `https://i.ytimg.com/vi/${t.id}/mqdefault.jpg` : '';
    $id('tb-thumb').style.backgroundImage = thumb ? `url("${thumb}")` : '';
    $id('mp-cover').style.backgroundImage = t.cover ? `url("${encodeURI(t.cover)}")` : '';
    screen.classList.toggle('audio', !!t.src);
  }
  function ensureYT() {
    if (ytLoading) return;
    ytLoading = true;
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player('yt', {
        width: '100%', height: '200', videoId: tracks.find(t => t.id).id,
        host: 'https://www.youtube-nocookie.com',
        playerVars: { rel: 0, playsinline: 1, modestbranding: 1, controls: 0, disablekb: 1, iv_load_policy: 3 },
        events: {
          onReady: () => {
            ytReady = true;
            if (!isAudio()) { yt.cueVideoById(tracks[ti].id); if (wantPlay) yt.playVideo(); }
          },
          onStateChange: e => { if (e.data === 0) nextTrack(); syncBtns(); }
        }
      });
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.append(s);
  }
  function loadTrack(i, play) {
    pl.pause();
    ti = (i + tracks.length) % tracks.length;
    showTrack();
    const t = tracks[ti];
    if (t.src) { audio.src = encodeURI(t.src); if (play) audio.play(); }
    else if (ytReady) play ? yt.loadVideoById(t.id) : yt.cueVideoById(t.id);
    else { wantPlay = play; ensureYT(); }
    syncBtns();
  }
  function togglePlay() {
    if (!tracks.length) return;
    pl.playing() ? pl.pause() : pl.play();
    setTimeout(syncBtns, 60);
  }
  function prevTrack() {
    if (tracks.length === 1 || pl.cur() > 3) { pl.seek(0); pl.play(); }
    else loadTrack(ti - 1, true);
  }
  function nextTrack() {
    if (tracks.length === 1) { pl.seek(0); pl.play(); }
    else loadTrack(ti + 1, true);
  }
  ['play', 'pause'].forEach(ev => audio.addEventListener(ev, syncBtns));
  audio.addEventListener('ended', nextTrack);
  if (tracks.length) loadTrack(0, false);
  else $id('tb-music').hidden = true;

  $id('mp-play').onclick = $id('tb-play').onclick = togglePlay;
  $id('mp-prev').onclick = $id('tb-prev').onclick = prevTrack;
  $id('mp-next').onclick = $id('tb-next').onclick = nextTrack;
  $id('tb-thumb').onclick = () => openWin('win-music');
  const seek = $id('mp-seek');
  seek.addEventListener('input', () => {
    seeking = true;
    $id('mp-cur').textContent = mm(seek.value / 1000 * pl.dur());
  });
  seek.addEventListener('change', () => {
    seeking = false;
    pl.seek(seek.value / 1000 * pl.dur());
  });
  setInterval(() => {
    if (seeking) return;
    const cur = pl.cur() || 0, dur = pl.dur() || 0;
    $id('mp-cur').textContent = mm(cur);
    $id('mp-dur').textContent = mm(dur);
    seek.value = dur ? Math.round(cur / dur * 1000) : 0;
    seek.style.setProperty('--p', (seek.value / 10) + '%');
  }, 500);
  // 시스템 종료 때 음악도 멈춰요
  stopMusic = () => pl.pause();

  // =========================================================
  // 사진첩 (모든 사진 넘겨보기)
  // =========================================================
  const gw = $id('win-gallery');
  const gStage = $id('g-stage');
  const gList = posts.slice().reverse().flatMap(p => p.images.map((src, i) => ({ src, p, i })));
  let gi = 0, gAuto = null, gPhoto = null;
  function gShow(n) {
    if (!gList.length) return;
    gi = (n + gList.length) % gList.length;
    const { src, p, i } = gList[gi];
    const name = p.text ? p.text.split(' · ')[0] : `${p.no}번째 로그`;
    if (gPhoto) gPhoto.remove();
    gPhoto = photo(src, 'contain g-photo', src);
    gStage.prepend(gPhoto);
    $id('g-name').textContent = name;
    $id('g-wtitle').textContent = `${name} - 사진`;
    $id('g-count').textContent = `${gi + 1} / ${gList.length}`;
    $id('g-fill').style.width = ((gi + 1) / gList.length * 100) + '%';
    $id('g-cap').textContent = `${p.no}번째 로그${p.images.length > 1 ? ` (${i + 1}/${p.images.length})` : ''} · ${fmt(p.d)}${p.source ? ' · ' + srcText(p.source) : ''}`;
    $id('g-tags').textContent = (p.tags || []).map(t => '#' + t).join(' ');
  }
  $id('g-prev').onclick = () => gShow(gi - 1);
  $id('g-next').onclick = () => gShow(gi + 1);
  $id('g-auto').onclick = () => {
    if (gAuto) { clearInterval(gAuto); gAuto = null; }
    else gAuto = setInterval(() => gShow(gi + 1), 3000);
    $id('g-auto').textContent = gAuto ? '❚❚' : '▶';
    $id('g-auto').classList.toggle('on', !!gAuto);
  };
  gw.addEventListener('winclose', () => { if (gAuto) $id('g-auto').click(); });
  // 옆으로 밀어서 넘기기
  let gx = null;
  gStage.addEventListener('pointerdown', e => { if (!e.target.closest('.g-nav')) gx = e.clientX; });
  gStage.addEventListener('pointerup', e => {
    if (gx === null) return;
    const dx = e.clientX - gx; gx = null;
    if (Math.abs(dx) > 40) gShow(gi + (dx < 0 ? 1 : -1));
  });
  document.addEventListener('keydown', e => {
    if (!gw.classList.contains('active') || gw.hidden || !viewer.hidden) return;
    if (e.key === 'ArrowLeft') gShow(gi - 1);
    if (e.key === 'ArrowRight') gShow(gi + 1);
  });
  gShow(0);

  // ---------- 창 처음 위치 ----------
  const dw = $id('desktop').clientWidth, dh = $id('desktop').clientHeight;
  const place = (id, x, y) => { const w = $id(id); w.style.left = Math.max(6, x) + 'px'; w.style.top = Math.max(6, y) + 'px'; };
  place('win-letter', dw - 360, 16);
  place('win-music', dw - 330, dh - 470);
  place('win-say', 110, dh - 220);
  place('win-gallery', (dw - 480) / 2, 20);

  // =========================================================
  // 상태표시줄 / 배치
  // =========================================================
  const last = [...recs.map(r => r.d), ...posts.map(p => p.d)].filter(Boolean).sort((a, b) => b - a)[0];
  $id('last-up').textContent = `Last Updated ${last ? fmt(last) : '-'}`;
  $id('status-dday').textContent = `함께한 지 ${dayN}일째 ♥`;
  $id('rec-count').textContent = `${recs.length + posts.length} object(s)`;

  const desk = $id('desktop');
  win.style.left = Math.max(6, (desk.clientWidth - win.offsetWidth) / 2) + 'px';
  win.style.top = Math.max(6, Math.min(30, (desk.clientHeight - win.offsetHeight) / 2)) + 'px';

  setTab(location.hash.slice(1) || 'home');
})();
