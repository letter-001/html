// =========================================================
// 당고 받기 · 오늘의 운세 · 함께한 시간 · 기념일 축하
//   문구는 아래 목록에서 마음대로 고쳐도 돼요
// =========================================================
(() => {
  const L = window.LOVE || {};
  const $id = id => document.getElementById(id);
  const DAY = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const ymd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const START = ymd(L.start || '2024-01-01');
  const dayN = (d = new Date()) => Math.round((midnight(d) - START) / DAY) + 1;     // 사귄 날 = 1일째
  const NAMES = (L.people || []).map(p => p.name);
  const nm = i => NAMES[i] || ['A', 'B'][i];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장이 막혀 있어도 괜찮아요 */ } }
  };
  const open = id => (typeof openWin === 'function' ? openWin(id) : ($id(id).hidden = false));
  const visible = w => w && !w.hidden && !w.classList.contains('min');
  const faceImg = i => { const im = new Image(); im.src = (window.PX_FACE_GAME || window.PX_FACE || [])[i] || ''; return im; };

  // 날짜로 정해지는 난수 (같은 날에는 늘 같은 결과)
  const seeded = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  // =========================================================
  // 1. 당고 받기
  // =========================================================
  (() => {
    const win = $id('win-dango'), cv = $id('dg-cv');
    if (!win || !cv) return;
    const g = cv.getContext('2d');
    const W = 160, H = 140, FLOOR = 128;
    const menu = $id('dg-menu');
    const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const draw = (rows, pal, x, y) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') px(x + i, y + j, pal[c]); }));

    // 떨어지는 것들 (도트)
    const DANGO = ['...b...', '.KKKKK.', 'KPPPPpK', 'KPPPPPK', '.KKKKK.', 'KWWWWwK', 'KWWWWWK', '.KKKKK.', 'KGGGGgK', 'KGGGGGK', '.KKKKK.', '...b...', '...b...'];
    const ITEMS = {
      dango: { rows: DANGO, pal: { K: '#3a2a2a', b: '#b07a3c', P: '#f4a6b8', p: '#fde3ea', W: '#fff7ef', w: '#fff', G: '#8cc56b', g: '#c7e8a8' }, pts: 1 },
      gold: { rows: DANGO, pal: { K: '#7a5200', b: '#b07a3c', P: '#ffd84a', p: '#fff4b8', W: '#ffe680', w: '#fffbe0', G: '#f2b81e', g: '#ffe680' }, pts: 5, say: '황금 당고! +5' },
      burnt: { rows: DANGO, pal: { K: '#111', b: '#5a3b1c', P: '#3b2f2f', p: '#5a4a4a', W: '#2a2222', w: '#4a3a3a', G: '#2f3324', g: '#4a5038' }, hurt: true },
      wallet: { rows: ['.KKKKKKK.', 'KbbbbbbbK', 'KbBBBBBbK', 'KbBbbYbbK', 'KbBBBBBbK', 'KbbbbbbbK', '.KKKKKKK.'], pal: { K: '#3a2416', b: '#8a5a3c', B: '#6e4430', Y: '#f2d36b' }, pts: 3, say: '지갑 발견! +3' },
      heart: { rows: ['.KK.KK.', 'KrrKrrK', 'KrwrrrK', 'KrrrrrK', '.KrrrK.', '..KrK..', '...K...'], pal: { K: '#6e0015', r: '#ff6b81', w: '#fff' }, life: 1, say: '목숨 +1' }
    };
    const PLATE = ['KKKKKKKKKKKKKKKKKKKKKK', 'KwwwwwwwwwwwwwwwwwwwwK', '.KssssssssssssssssssK.', '..KKKKKKKKKKKKKKKKKK..'];
    const PPAL = { K: '#5a4a46', w: '#fff', s: '#d9cfca' };

    let who = 0, face = null, state = 'menu';
    let px0 = W / 2, target = W / 2, keys = { l: 0, r: 0 };
    let things = [], pops = [], score = 0, life = 3, best = +(store.get('dango-best') || 0), clock = 0, spawnIn = 0, shake = 0;
    const hud = () => {
      $id('dg-score').textContent = score;
      $id('dg-best').textContent = best;
      $id('dg-life').textContent = '♥'.repeat(Math.max(0, life)) + '♡'.repeat(Math.max(0, 3 - life));
    };
    hud();

    function start(i) {
      who = i; face = faceImg(i);
      things = []; pops = []; score = 0; life = 3; clock = 0; spawnIn = .6; shake = 0;
      px0 = target = W / 2;
      state = 'play'; menu.hidden = true; hud();
      document.dispatchEvent(new CustomEvent('dango-start'));
      cv.dataset.nocursor = '';
      cv.focus({ preventScroll: true });
    }
    function over() {
      state = 'over';
      delete cv.dataset.nocursor;
      const isBest = score > best;
      if (isBest) { best = score; store.set('dango-best', String(best)); }
      hud();
      $id('dg-head').textContent = isBest ? '최고 기록! 🎉' : '게임 끝!';
      $id('dg-msg').innerHTML = `이번 점수 <b>${score}</b>점<br>최고 기록 ${best}점`;
      menu.querySelectorAll('[data-who]').forEach(b => (b.textContent = `${nm(+b.dataset.who)} 다시`));
      menu.hidden = false;
      document.dispatchEvent(new CustomEvent('dango-over', { detail: { score, who } }));   // 랭킹(dango-rank.js)
    }
    menu.querySelectorAll('[data-who]').forEach(b => (b.textContent = `${nm(+b.dataset.who)} 시작`));
    menu.querySelectorAll('[data-who]').forEach(b => b.addEventListener('click', () => start(+b.dataset.who)));

    function spawn() {
      const lv = Math.min(1, clock / 90);                           // 90초에 걸쳐 점점 어려워져요
      const r = Math.random();
      const burnt = .14 + lv * .2;
      const kind = r < burnt ? 'burnt' : r < burnt + .05 ? 'gold' : r < burnt + .09 ? 'wallet' : (r < burnt + .12 && life < 3) ? 'heart' : 'dango';
      const it = ITEMS[kind];
      things.push({ kind, x: 6 + Math.random() * (W - 18), y: -14, v: 34 + lv * 70 + Math.random() * 14, w: it.rows[0].length, h: it.rows.length });
      spawnIn = .95 - lv * .55 + Math.random() * .25;
    }

    // 조작
    addEventListener('keydown', e => {
      if (!visible(win) || state !== 'play') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.l = 1; e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.r = 1; e.preventDefault(); }
    });
    addEventListener('keyup', e => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.l = 0;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.r = 0;
    });
    const aim = e => {
      const r = cv.getBoundingClientRect();
      target = Math.max(11, Math.min(W - 11, (e.clientX - r.left) / r.width * W));
    };
    cv.addEventListener('pointermove', aim);
    cv.addEventListener('pointerdown', e => { aim(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
    cv.style.touchAction = 'none';
    cv.tabIndex = 0;

    // 그리기
    const BG = (() => {                                             // 배경은 한 번만 그려 둬요
      const b = document.createElement('canvas'); b.width = W; b.height = H;
      const c = b.getContext('2d');
      const band = ['#fde9ee', '#fbe4ea', '#f8dfe6', '#f5dbe2'];
      band.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * 32, W, 32); });
      const r = seeded(7);
      c.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) c.fillRect(Math.floor(r() * W), Math.floor(r() * 118), 1, 1);
      c.fillStyle = '#e3c9c0'; c.fillRect(0, FLOOR, W, H - FLOOR);
      c.fillStyle = '#d2b3a8'; c.fillRect(0, FLOOR, W, 1);
      c.fillStyle = '#c9a99c'; for (let x = 3; x < W; x += 9) c.fillRect(x, FLOOR + 4 + (x % 3), 2, 1);
      return b;
    })();
    function frame() {
      g.save();
      if (shake > 0) g.translate(Math.round(Math.random() * 2 - 1), 0);
      g.drawImage(BG, 0, 0);
      things.forEach(t => draw(ITEMS[t.kind].rows, ITEMS[t.kind].pal, t.x, t.y));
      // 쟁반을 머리에 인 캐릭터
      const x = Math.round(px0);
      if (state !== 'menu') {
        if (face && face.complete) g.drawImage(face, x - 13, FLOOR - 27);
        draw(PLATE, PPAL, x - 11, FLOOR - 31);
      }
      pops.forEach(p => {
        g.globalAlpha = Math.max(0, 1 - p.t / .9);
        g.font = '8px Galmuri9, Galmuri11, monospace'; g.textAlign = 'center';
        g.fillStyle = '#fff'; g.fillText(p.s, p.x + 1, p.y + 1);
        g.fillStyle = p.c; g.fillText(p.s, p.x, p.y);
        g.globalAlpha = 1;
      });
      g.restore();
    }

    let last = 0;
    function loop(now) {
      requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      if (!visible(win) || window.dangoPaused) return;              // 창이 닫히거나 내려가 있거나 랭킹 창이 열려 있으면 멈춤
      if (state === 'play') {
        clock += dt;
        if (keys.l || keys.r) target = Math.max(11, Math.min(W - 11, target + (keys.r - keys.l) * 120 * dt));
        px0 += (target - px0) * Math.min(1, dt * 14);
        if ((spawnIn -= dt) <= 0) spawn();
        const plateY = FLOOR - 31, half = 11;
        things = things.filter(t => {
          t.y += t.v * dt;
          const bottom = t.y + t.h, cx = t.x + t.w / 2;
          if (bottom >= plateY && bottom <= plateY + 6 && Math.abs(cx - px0) <= half + t.w / 2 - 1) {
            const it = ITEMS[t.kind];
            if (it.hurt) { life--; shake = .25; pops.push({ s: '앗 탄 당고!', x: cx, y: plateY - 4, c: '#6e0015', t: 0 }); }
            else {
              score += it.pts || 0;
              if (it.life) life = Math.min(3, life + 1);
              pops.push({ s: it.say || '+' + it.pts, x: cx, y: plateY - 4, c: it.pts >= 3 ? '#c99a2e' : '#d1495b', t: 0 });
            }
            hud();
            if (life <= 0) over();
            return false;
          }
          return t.y < H;
        });
        shake = Math.max(0, shake - dt);
      }
      pops = pops.filter(p => { p.t += dt; p.y -= 14 * dt; return p.t < .9; });
      frame();
    }
    requestAnimationFrame(loop);
  })();

  // =========================================================
  // 2. 오늘의 운세 — 날짜마다 정해져서 하루 종일 같아요
  // =========================================================
  //   people 은 [첫 번째 사람, 두 번째 사람] 에게 보여 줄 문구예요
  const FORTUNE = {
    people: [
      ['운세 문구를 적어 주세요.', '작은 행운이 찾아오는 날이에요.', '따뜻한 차 한 잔이 행운을 불러요.', '참았던 말이 있다면 오늘 꺼내도 괜찮아요.', '익숙한 길에서 작은 선물을 발견해요.'],
      ['운세 문구를 적어 주세요.', '솔직하게 말하면 의외로 잘 풀려요.', '먼저 웃어 주면 하루가 반짝여요.', '오늘 고른 메뉴는 다 맛있어요.', '늦잠 주의! 꿈이 달콤할지도 몰라요.']
    ],
    items: ['손난로', '편지지', '사진 한 장', '작은 우산', '리본', '딸기 우유'],
    colors: [['벚꽃 분홍', '#f4b3c6'], ['와인 레드', '#9C321F'], ['밤하늘 남색', '#252f62'], ['연두', '#a8d68a'], ['노을 주황', '#f0a676'], ['달빛 노랑', '#fff3c2'], ['라벤더', '#c5b3ee']],
    missions: ['손 잡고 10분 산책하기', '같은 노래 같이 듣기', '사진 한 장 같이 찍기', '"고마워" 한 번 더 말하기', '작은 쪽지 남기기']
  };
  (() => {
    const win = $id('win-fortune');
    if (!win) return;
    const WEEK = '일월화수목금토';
    $id('ft-name-a').textContent = nm(0); $id('ft-name-b').textContent = nm(1);
    function fill() {
      const d = new Date();
      $id('ft-date').textContent = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`;
      const r = seeded(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate());
      const special = todayEvents().length > 0;
      const score = special ? 100 : 76 + Math.floor(r() * 25);
      $id('ft-score').textContent = special ? '∞ %' : score + '%';
      $id('ft-bar').style.width = Math.min(100, score) + '%';
      $id('ft-a').textContent = pick(r, FORTUNE.people[0]);
      $id('ft-b').textContent = pick(r, FORTUNE.people[1]);
      $id('ft-item').textContent = pick(r, FORTUNE.items);
      const [cn, cc] = pick(r, FORTUNE.colors);
      $id('ft-color').textContent = cn; $id('ft-sw').style.background = cc;
      $id('ft-mission').textContent = special ? '오늘은 기념일! 마음껏 축하하기 🎉' : pick(r, FORTUNE.missions);
    }
    $id('ft-go').addEventListener('click', () => {
      const ball = $id('ft-ball');
      ball.classList.remove('shake'); void ball.offsetWidth; ball.classList.add('shake');
      $id('ft-go').disabled = true;
      setTimeout(() => { fill(); $id('ft-intro').hidden = true; $id('ft-res').hidden = false; $id('ft-go').disabled = false; }, 900);
    });
    win.addEventListener('winopen', () => {                         // 새로 열 때마다 처음 화면부터
      $id('ft-intro').hidden = false; $id('ft-res').hidden = true;
      const d = new Date();
      $id('ft-date').textContent = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`;
    });
    const d = new Date();
    $id('ft-date').textContent = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`;
  })();

  // =========================================================
  // 3. 함께한 시간 — 작업표시줄 시계를 누르면 열려요
  // =========================================================
  (() => {
    const win = $id('win-time'), clockEl = $id('clock');
    if (!win) return;
    if (clockEl) {
      clockEl.title = '함께한 시간';
      clockEl.style.cursor = 'pointer';
      clockEl.addEventListener('click', () => open('win-time'));
    }
    const fmt = n => n.toLocaleString('ko-KR');
    $id('tm-since').textContent = `${START.getFullYear()}.${pad(START.getMonth() + 1)}.${pad(START.getDate())} 0시부터`;
    function christmases(now) {
      let n = 0;
      for (let y = START.getFullYear(); y <= now.getFullYear(); y++) { const c = new Date(y, 11, 25); if (c >= START && c <= now) n++; }
      return n;
    }
    function update() {
      const now = new Date();
      // 년·개월·일 (달력 기준)
      let y = now.getFullYear() - START.getFullYear(), m = now.getMonth() - START.getMonth(), d = now.getDate() - START.getDate();
      if (d < 0) { m--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
      if (m < 0) { y--; m += 12; }
      const secAll = Math.floor((now - START) / 1000);
      const n = dayN(now);
      $id('tm-days').textContent = fmt(n);
      $id('tm-clock').textContent = `${y}년 ${m}개월 ${d}일 ${now.getHours()}시간 ${pad(now.getMinutes())}분 ${pad(now.getSeconds())}초`;
      $id('tm-sec').textContent = fmt(secAll);
      const months = y * 12 + m;
      const stats = [
        ['함께 맞은 아침', fmt(n) + '번'],
        ['함께 본 보름달', '약 ' + fmt(Math.floor((now - START) / DAY / 29.53)) + '번'],
        ['함께 지나온 계절', fmt(Math.floor(months / 3)) + '번'],
        ['함께 보낸 크리스마스', fmt(christmases(now)) + '번'],
        ['두근거림', '약 ' + fmt(Math.floor(secAll * 75 / 60)) + '번']
      ];
      const ul = $id('tm-stats');
      if (ul.children.length !== stats.length) ul.innerHTML = stats.map(() => '<li><span></span><b></b></li>').join('');
      stats.forEach(([a, b], i) => { ul.children[i].firstChild.textContent = a; ul.children[i].lastChild.textContent = b; });
      const next = Math.ceil((n + 1) / 100) * 100;
      $id('tm-next').textContent = next - n === 0 ? `오늘이 ${fmt(n)}일째 기념일!` : `${fmt(next)}일까지 D-${next - n}`;
    }
    update();
    setInterval(() => { if (visible(win)) update(); }, 1000);
    win.addEventListener('winopen', update);
  })();

  // =========================================================
  // 4. 기념일 축하 — 기념일 당일 처음 들어오면 색종이와 함께 떠요
  // =========================================================
  function todayEvents(d = new Date()) {
    const md = `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const out = [];
    const st = `${pad(START.getMonth() + 1)}-${pad(START.getDate())}`;
    const years = d.getFullYear() - START.getFullYear();
    if (md === st && years > 0) out.push({ title: `${years}주년`, text: `${START.getFullYear()}년 ${START.getMonth() + 1}월 ${START.getDate()}일, 그날부터 벌써 ${years}년.\n앞으로도 오래오래 함께해요 ♥` });
    (L.people || []).forEach((p, i) => {
      if (p.birthday === md) out.push({ title: `${nm(i)} 생일 축하해요!`, text: `오늘은 ${nm(i)}의 생일이에요 🎂` });
    });
    const n = dayN(d);
    if (n > 0 && n % 100 === 0) out.push({ title: `함께한 지 ${n.toLocaleString('ko-KR')}일`, text: `오늘로 ${n.toLocaleString('ko-KR')}일째예요.\n100일, 또 100일… 계속 세어 가요 ♥` });
    return out;
  }
  window.todayEvents = todayEvents;

  function confetti(sec = 7) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.createElement('canvas');
    cv.className = 'pt-confetti'; cv.setAttribute('aria-hidden', 'true');
    document.body.append(cv);
    const g = cv.getContext('2d');
    const w = cv.width = Math.ceil(innerWidth / 3), h = cv.height = Math.ceil(innerHeight / 3);
    const COL = ['#ff8a96', '#ffd36b', '#8fd3ff', '#a8d68a', '#c5a3ff', '#e2465a', '#fff'];
    const bits = Array.from({ length: Math.min(160, w / 2) }, () => ({ x: Math.random() * w, y: -Math.random() * h, v: 18 + Math.random() * 30, p: Math.random() * 6.28, c: COL[Math.floor(Math.random() * COL.length)] }));
    const t0 = performance.now(); let last = t0;
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const age = (now - t0) / 1000;
      g.clearRect(0, 0, w, h);
      g.globalAlpha = age > sec - 1 ? Math.max(0, sec - age) : 1;
      bits.forEach(b => {
        b.y += b.v * dt; b.p += dt * 4; b.x += Math.sin(b.p) * 10 * dt;
        if (b.y > h && age < sec - 2) b.y = -4;
        g.fillStyle = b.c;
        const flat = Math.sin(b.p) > 0;
        g.fillRect(Math.round(b.x), Math.round(b.y), flat ? 3 : 1, flat ? 1 : 3);
      });
      if (age < sec) requestAnimationFrame(step); else cv.remove();
    };
    requestAnimationFrame(step);
  }

  (() => {
    const win = $id('win-party'), cake = $id('pt-cake');
    if (!win) return;
    // 케이크 도트 (촛불이 흔들려요)
    const g = cake.getContext('2d');
    const CAKE = [
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '................................................',
      '...............w.......w.......w................',
      '...............c.......c.......c................',
      '...............c.......c.......c................',
      '...............c.......c.......c................',
      '..........KKKKKKKKKKKKKKKKKKKKKKKKKKK...........',
      '.........KwwwwwwwwwwwwwwwwwwwwwwwwwwwK..........',
      '.........KwSwwwwSwwwwwSwwwwwSwwwwwSwwK..........',
      '.........KpwpppwpppwpppwpppwpppwpppwpK..........',
      '.........KpppppppppppppppppppppppppppK..........',
      '.........KpppppppppppppppppppppppppppK..........',
      '.........KPPPPPPPPPPPPPPPPPPPPPPPPPPPK..........',
      '......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......',
      '.....KwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwK.....',
      '.....KwwRRwwwwwRRwwwwwRRwwwwwRRwwwwwRRwwwwK.....',
      '.....KpwRRpppwpRRppwppRRpppwpRRppwppRRpwppK.....',
      '.....KpppppppppppppppppppppppppppppppppppppK.....',
      '.....KpppppppppppppppppppppppppppppppppppppK.....',
      '.....KpppppppppppppppppppppppppppppppppppppK.....',
      '.....KPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPK.....',
      '.....KPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPK.....',
      '...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...',
      '..KddddddddddddddddddddddddddddddddddddddddddK..',
      '...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...'
    ];
    const PAL = { K: '#6e0015', w: '#fffaf6', S: '#f4a6b8', p: '#ffc4cb', P: '#ff8a96', R: '#e2465a', c: '#8fd3ff', d: '#d9cfca' };
    let f = 0, timer = 0;
    function drawCake() {
      g.clearRect(0, 0, 48, 44);
      CAKE.forEach((r, y) => [...r].forEach((c, x) => {
        if (c === '.') return;
        if (c === 'w' && y === 7) {                                 // 촛불
          g.fillStyle = '#ffd36b'; g.fillRect(x + (f % 2 ? 0 : (x % 2 ? 1 : -1)), y + 8, 1, 2);
          g.fillStyle = '#ff8a3a'; g.fillRect(x, y + 10, 1, 1);
          return;
        }
        g.fillStyle = PAL[c]; g.fillRect(x, y + 10, 1, 1);
      }));
      f++;
    }
    function show(ev) {
      $id('pt-title').textContent = ev.title;
      $id('pt-text').textContent = ev.text;
      open('win-party');
      confetti();
      clearInterval(timer); drawCake(); timer = setInterval(() => { if (visible(win)) drawCake(); }, 260);
    }
    $id('pt-ok').addEventListener('click', () => { win.querySelector('[data-act="close"]').click(); });
    win.addEventListener('winclose', () => clearInterval(timer));
    window.showParty = (preview) => {
      const ev = todayEvents();
      if (ev.length) return show({ title: ev.map(e => e.title).join(' · '), text: ev.map(e => e.text).join('\n\n') }), ev.length;
      if (preview) show({ title: '미리 보는 축하 화면', text: '기념일(사귄 날 · 생일 · 100일마다)이 되면\n이렇게 축하해 줄게요 ♥' });
      return 0;
    };
    // 기념일 당일, 이 기기에서 처음 들어올 때 한 번
    const ev = todayEvents();
    const key = 'party-' + midnight(new Date()).toDateString();
    if (ev.length && !store.get(key)) {
      store.set(key, '1');
      setTimeout(() => window.showParty(false), 1200);
    }
  })();
})();
