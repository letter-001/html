// =========================================================
// 인터넷 — 검색 화면 (숨겨진 버전 기록 · 검색어는 love-data.js 의 versions · searchWords)
// =========================================================
(() => {
  const L = window.LOVE || {};
  const V = L.versions || [];
  const $ = id => document.getElementById(id);
  const home = $('web-home'), res = $('web-res'), addr = $('web-addr');
  if (!home || !res) return;
  const HOME = 'http://www.example.com/';
  const KEYS = ['version', 'versions', 'ver', '버전'];
  const HELP = ['help', 'hlep', '도움말'];   // version 을 뺀 검색어 안내
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  function goHome() {
    res.hidden = true; res.innerHTML = '';
    res.parentElement.querySelectorAll('.wr-heart').forEach(h => h.remove());
    home.hidden = false;
    addr.textContent = HOME;
    $('web-q').value = '';
  }

  // 결과 화면 위쪽: 작은 로고 + 검색창
  function topBar(q) {
    const top = el('div', 'wr-top');
    const logo = $('web-logo').cloneNode(true);
    logo.removeAttribute('id');
    logo.addEventListener('click', goHome);
    const f = el('form', 'web-form');
    f.autocomplete = 'off';
    const inp = el('input'); inp.type = 'text'; inp.value = q; inp.setAttribute('aria-label', '검색어');
    const btn = el('button', '', '검색'); btn.type = 'submit';
    f.append(inp, btn);
    f.addEventListener('submit', e => { e.preventDefault(); search(inp.value); });
    top.append(logo, f);
    return top;
  }

  const W = L.searchWords || [];
  const P = L.people || [];
  const norm = q => q.toLowerCase().replace(/[\s.\-\/]/g, '');
  const pname = i => (P[i] && P[i].name) || ['A', 'B'][i];
  const dayMs = 864e5;
  const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const ymd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

  // 결과 한 개 (제목 · 주소 · 본문)
  function item(title, url, text) {
    const box = el('div', 'wr-item');
    box.append(el('div', 'wr-title', title));
    if (url) box.append(el('div', 'wr-url', url));
    if (text) box.append(el('p', 'wr-text', text));
    return box;
  }

  function hearts() {
    const page = res.parentElement;
    const h = page.clientHeight + 40;
    for (let i = 0; i < 22; i++) {
      const s = el('span', 'wr-heart', '♥');
      s.style.left = Math.random() * 94 + '%';
      s.style.fontSize = 12 + Math.random() * 16 + 'px';
      s.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
      s.style.animationDelay = Math.random() * .8 + 's';
      s.style.setProperty('--fall', h + 'px');
      s.style.setProperty('--rot', (Math.random() * 80 - 40) + 'deg');
      page.append(s);
      setTimeout(() => s.remove(), 4000);
    }
  }

  // 숨겨진 검색어 결과
  function special(w, q) {
    const out = [];
    const t = w.type || 'text';
    if (t === 'person') {
      const p = P[w.who] || {};
      const card = el('div', 'wr-card');
      const im = el('img'); im.src = (window.PX_FACE || [])[w.who] || ''; im.alt = pname(w.who); im.draggable = false;
      const info = el('div');
      info.append(el('div', 'wr-title', `${pname(w.who)} (${p.en || ''}) - 인물 정보`));
      const b = (p.birthday || '').split('-').map(Number);
      info.append(el('div', 'wr-url', [p.height, b.length === 2 ? `생일 ${b[0]}월 ${b[1]}일` : ''].filter(Boolean).join(' · ')));
      if (p.desc) info.append(el('p', 'wr-text', p.desc));
      const tags = el('div', 'wr-tags');
      (p.keywords || []).forEach(k => tags.append(el('span', '', '#' + k)));
      info.append(tags);
      card.append(im, info);
      out.push(card);
    } else if (t === 'day') {
      const st = ymd(L.start || '2024-01-01');
      const n = Math.round((midnight(new Date()) - st) / dayMs) + 1;
      const box = item(w.title || '기념일', `${st.getFullYear()}.${st.getMonth() + 1}.${st.getDate()}`);
      box.append(el('div', 'wr-big', `오늘은 함께한 지 ${n.toLocaleString()}일째 ♥`));
      out.push(box);
    } else if (t === 'birthday') {
      const [m, d] = ((P[w.who] || {}).birthday || '01-01').split('-').map(Number);
      const today = midnight(new Date());
      let next = new Date(today.getFullYear(), m - 1, d);
      if (next < today) next = new Date(today.getFullYear() + 1, m - 1, d);
      const left = Math.round((next - today) / dayMs);
      const box = item(`${m}월 ${d}일 · ${pname(w.who)}의 생일`, '오늘의 주인공');
      box.append(el('div', 'wr-big', left === 0 ? '바로 오늘이에요! 🎉' : `생일까지 D-${left}`));
      if (w.text) box.append(el('p', 'wr-text', w.text));
      out.push(box);
    } else if (t === 'hearts') {
      const n = el('div', 'wr-none');
      n.append(el('div', 'wr-big', '♥'), document.createTextNode(w.text || ''));
      out.push(n);
      hearts();
    } else if (t === 'faces') {
      const f = el('div', 'wr-faces');
      [[0, ''], [1, '']].forEach(([i, lab]) => {
        const c = el('div');
        const im = el('img'); im.src = (window.PX_FACE || [])[i] || ''; im.alt = pname(i); im.draggable = false;
        c.append(im, document.createTextNode(lab + pname(i)));
        f.append(c);
      });
      out.push(el('p', 'wr-count', `'${q}' 이미지 검색 결과 2건`), f);
    } else if (t === 'secret') {
      const n = el('div', 'wr-none', w.text || '');
      n.style.whiteSpace = 'pre-line';
      out.push(n);
      if (w.note) setTimeout(() => { if (!res.hidden && res.contains(n)) res.append(el('div', 'wr-note', w.note)); }, 1400);
    } else if (t === 'season') {
      const name = window.setSeason ? window.setSeason(w.season) : '';
      const n = el('div', 'wr-none');
      const icon = { spring: '🌸', summer: '🎆', autumn: '🍁', winter: '❄' }[w.season] || '';
      n.append(el('div', 'wr-big', name ? `${name} ${icon}` : ''),
        document.createTextNode(name ? `바탕화면이 ${name} 풍경으로 바뀌었어요.` : '계절을 바꿀 수 없어요.'), el('br'),
        document.createTextNode('새로고침하면 원래 계절로 돌아와요.'));
      out.push(n);
    } else if (t === 'party') {
      const n = el('div', 'wr-none');
      const k = window.showParty ? window.showParty(true) : 0;
      n.append(document.createTextNode(k ? '오늘은 기념일이에요! 🎉' : '축하 화면을 미리 띄웠어요 🎉'));
      out.push(n);
    } else if (t === 'open') {
      const n = el('div', 'wr-none', w.title || '');
      out.push(n);
      if (typeof openWin === 'function') setTimeout(() => openWin(w.win), 350);
    } else if (t === 'blocked') {
      const box = el('div', 'wr-warn');
      box.append(el('b', '', '⚠ 이 검색어는 차단되었습니다'), document.createTextNode(w.text || ''));
      box.style.whiteSpace = 'pre-line';
      out.push(box);
    } else {
      out.push(el('p', 'wr-count', `'${q}' 검색 결과 1건`), item(w.title || q, w.url ? `www.example.com · ${w.url}` : '', w.text || ''));
    }
    return out;
  }

  function search(raw) {
    const q = (raw || '').trim();
    if (!q) return;
    home.hidden = true; res.hidden = false; res.innerHTML = '';
    res.parentElement.querySelectorAll('.wr-heart').forEach(h => h.remove());
    addr.textContent = HOME + 'search?q=' + encodeURIComponent(q);
    res.append(topBar(q));
    const k = norm(q);
    const hit = W.find(w => (w.keys || []).some(x => norm(String(x)) === k));
    if (KEYS.includes(k) && V.length) {
      res.append(el('p', 'wr-count', `'${q}' 검색 결과 ${V.length}건`));
      V.forEach(it => {
        const box = el('div', 'wr-item');
        box.append(el('div', 'wr-title', `v${it.v} · ${it.title}`));
        box.append(el('div', 'wr-url', `www.example.com/version/${it.v}` + (it.date ? ` · ${it.date.replace(/-/g, '.')}` : '')));
        const ul = el('ul', 'wr-desc');
        (it.items || []).forEach(t => ul.append(el('li', '', t)));
        box.append(ul);
        res.append(box);
      });
    } else if (HELP.includes(k)) {
      res.append(el('p', 'wr-count', '검색할 수 있는 단어'));
      const tags = el('div', 'wr-tags wr-help');
      W.forEach(w => {
        const b = el('button', '', (w.keys || [])[0] || '');
        b.type = 'button';
        b.addEventListener('click', () => search(b.textContent));
        tags.append(b);
      });
      res.append(tags);
    } else if (hit) {
      res.append(...special(hit, q));
    } else {
      const n = el('div', 'wr-none');
      n.append(el('b', '', `'${q}'`), document.createTextNode('에 대한 검색 결과가 없어요.'),
        el('br'), document.createTextNode('다른 검색어를 입력해 보세요.'));
      res.append(n);
    }
    res.parentElement.scrollTop = 0;
  }

  $('web-form').addEventListener('submit', e => { e.preventDefault(); search($('web-q').value); });
  $('web-logo').addEventListener('click', goHome);
  // 인터넷 창을 새로 열면 첫 화면부터
  const win = $('win-links');
  new MutationObserver(() => { if (!win.hidden && !res.hidden && win.dataset.was === 'closed') goHome(); win.dataset.was = win.hidden ? 'closed' : 'open'; })
    .observe(win, { attributes: true, attributeFilter: ['hidden'] });
  win.dataset.was = 'closed';
})();
