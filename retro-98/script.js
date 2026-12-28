// =========================================================
// Retro 98 — pink edition
// =========================================================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const desktop = $('#desktop');
const wins = $$('.win:not(.vwin)');
let zTop = 10;

// ---------------- 말풍선 알림 ----------------
// 알림은 메모.txt 창에 타자 치듯 떠요
const say = (() => {
  let typing;
  return text => {
    const p = $('#say-text');
    clearInterval(typing);
    openWin('win-say');
    p.textContent = '';
    let i = 0;
    typing = setInterval(() => {
      p.textContent = text.slice(0, ++i);
      if (i >= text.length) clearInterval(typing);
    }, 45);
  };
})();

// 그 밖의 알림은 오른쪽 아래 작은 알림창에 잠깐 떴다 사라져요
const notify = (() => {
  const box = document.createElement('div');
  box.className = 'toast';
  box.hidden = true;
  box.innerHTML = '<div class="win-title"><h2>알림</h2></div><p></p>';
  document.body.append(box);
  let t;
  return text => {
    box.querySelector('p').textContent = text;
    box.hidden = false;
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
    clearTimeout(t);
    t = setTimeout(() => (box.hidden = true), 2600);
  };
})();

// ---------------- 창 관리 ----------------
function clamp(w) {
  if (w.hidden || w.classList.contains('maxed')) return;
  const dw = desktop.clientWidth, dh = desktop.clientHeight;
  let x = w.offsetLeft, y = w.offsetTop;
  if (x + w.offsetWidth > dw) x = Math.max(6, dw - w.offsetWidth - 6);
  if (y + w.offsetHeight > dh) y = Math.max(6, dh - w.offsetHeight - 6);
  w.style.left = Math.max(0, x) + 'px';
  w.style.top = Math.max(0, y) + 'px';
}

function focusWin(w) {
  wins.forEach(x => x.classList.remove('active'));
  w.classList.add('active');
  w.style.zIndex = ++zTop;
  renderTasks();
}

function openWin(id, tab) {
  const w = document.getElementById(id);
  if (!w) return;
  const wasClosed = w.hidden;
  w.hidden = false;
  w.classList.remove('min');
  clamp(w);
  focusWin(w);
  if (wasClosed) w.dispatchEvent(new Event('winopen'));
  if (tab) w.dispatchEvent(new CustomEvent('wintab', { detail: tab }));
}

function closeWin(w) {
  w.hidden = true;
  w.classList.remove('active', 'maxed', 'min');
  w.dispatchEvent(new Event('winclose'));
  renderTasks();
}

function minWin(w) {
  w.classList.add('min');
  w.classList.remove('active');
  renderTasks();
}

function toggleMax(w) {
  w.classList.toggle('maxed');
  focusWin(w);
  w.dispatchEvent(new Event('winresize'));
}

function renderTasks() {
  const bar = $('#tasks');
  bar.innerHTML = '';
  wins.filter(w => !w.hidden).forEach(w => {
    const b = document.createElement('button');
    const on = w.classList.contains('active') && !w.classList.contains('min');
    b.className = 'task' + (on ? ' on' : '');
    b.textContent = w.dataset.title;
    b.onclick = () => {
      if (w.classList.contains('min')) { w.classList.remove('min'); focusWin(w); }
      else if (on) minWin(w);
      else focusWin(w);
    };
    bar.append(b);
  });
}

wins.forEach(w => {
  const title = $('.win-title', w);

  w.addEventListener('pointerdown', () => { if (!w.classList.contains('active')) focusWin(w); });

  $$('.ctrl', w).forEach(btn => btn.addEventListener('click', () => {
    const act = btn.dataset.act;
    if (act === 'close') closeWin(w);
    if (act === 'min') minWin(w);
    if (act === 'max') toggleMax(w);
  }));

  title.addEventListener('dblclick', e => { if (!e.target.closest('.ctrl')) toggleMax(w); });

  // 드래그
  title.addEventListener('pointerdown', e => {
    if (e.target.closest('.ctrl') || w.classList.contains('maxed') || e.button !== 0) return;
    const dx = e.clientX - w.offsetLeft;
    const dy = e.clientY - w.offsetTop;
    title.setPointerCapture(e.pointerId);
    title.classList.add('dragging');
    const move = ev => {
      const maxX = desktop.clientWidth - 80;
      const maxY = desktop.clientHeight - 40;
      w.style.left = Math.min(Math.max(ev.clientX - dx, 80 - w.offsetWidth), maxX) + 'px';
      w.style.top = Math.min(Math.max(ev.clientY - dy, 0), maxY) + 'px';
    };
    const up = () => {
      title.classList.remove('dragging');
      title.removeEventListener('pointermove', move);
      title.removeEventListener('pointerup', up);
    };
    title.addEventListener('pointermove', move);
    title.addEventListener('pointerup', up);
  });
});

window.addEventListener('resize', () => wins.forEach(clamp));

// ---------------- 바탕화면 아이콘 ----------------
const coarse = matchMedia('(pointer: coarse)').matches;
$$('.icon').forEach(icon => {
  icon.addEventListener('click', e => {
    $$('.icon').forEach(i => i.classList.remove('sel'));
    icon.classList.add('sel');
    // 키보드(Enter) 또는 터치에서는 한 번에 열기
    if (e.detail === 0 || coarse) openWin(icon.dataset.open, icon.dataset.tab);
  });
  icon.addEventListener('dblclick', () => openWin(icon.dataset.open, icon.dataset.tab));
});
desktop.addEventListener('pointerdown', e => {
  if (!e.target.closest('.icon')) $$('.icon').forEach(i => i.classList.remove('sel'));
});

// ---------------- 시계 ----------------
function tick() {
  const d = new Date();
  const h = d.getHours();
  $('#clock').textContent = `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
}
tick();
setInterval(tick, 10000);

// ---------------- 시작 메뉴 / 종료 ----------------
const startBtn = $('#start-btn');
const startMenu = $('#start-menu');
function toggleStart(force) {
  const show = force ?? startMenu.hidden;
  startMenu.hidden = !show;
  startBtn.classList.toggle('on', show);
}
startBtn.addEventListener('click', e => { e.stopPropagation(); toggleStart(); });
document.addEventListener('pointerdown', e => {
  if (!startMenu.hidden && !e.target.closest('#start-menu, #start-btn')) toggleStart(false);
});
$$('[data-open]', startMenu).forEach(b => b.addEventListener('click', () => { openWin(b.dataset.open, b.dataset.tab); toggleStart(false); }));

$('#shutdown-btn').addEventListener('click', () => {
  toggleStart(false);
  stopMusic();
  $('#shutdown').hidden = false;
});
$('#shutdown').addEventListener('click', e => {
  e.currentTarget.hidden = true;
  openWin('win-loading');
});

// ---------------- 로딩 창 ----------------
(() => {
  const w = $('#win-loading');
  const bar = $('#progress');
  const label = $('#load-label');
  let timer;
  function start() {
    clearInterval(timer);
    bar.innerHTML = '';
    const total = Math.max(5, Math.floor((bar.clientWidth - 10) / 21));
    let n = 0;
    timer = setInterval(() => {
      bar.append(document.createElement('i'));
      n++;
      label.textContent = `불러오는 중... ${Math.round((n / total) * 100)}%`;
      if (n >= total) {
        clearInterval(timer);
        label.textContent = '어서 오세요! ♥';
        say((window.LOVE && LOVE.welcome) || '어서 오세요');
        setTimeout(() => closeWin(w), 1200);
      }
    }, 140);
  }
  $('#load-cancel').addEventListener('click', () => closeWin(w));
  w.addEventListener('winopen', start);
  w.addEventListener('winclose', () => clearInterval(timer));
  requestAnimationFrame(start);
})();

// ---------------- windows 메뉴 다이얼로그 ----------------
$('#menu-form').addEventListener('submit', e => {
  e.preventDefault();
  const sel = $('input[name="go"]:checked', e.target);
  openWin(sel.value, sel.dataset.tab);
  notify(`'${sel.nextElementSibling.textContent}' 창을 열었어요!`);
});
$('#menu-no').addEventListener('click', () => closeWin($('#win-menu')));
$('#menu-help').addEventListener('click', () => notify('가고 싶은 메뉴를 고르고 Yes 를 눌러 주세요 ♪'));

// ---------------- 방명록 → guestbook.js (나루 데이터베이스) ----------------

// ---------------- 휴지통 ----------------
(() => {
  // 내용은 love-data.js 의 trash 에서 고쳐요
  let items = ((window.LOVE && LOVE.trash) || []).map(x => ({ ...x }));
  const list = $('#trash-list');

  // 복원 → 바탕화면에 파일 아이콘 만들기
  const iconFor = n =>
    /\.txt$/i.test(n) ? 'i-paper' :
    /\.(png|jpe?g|gif|webp)$/i.test(n) ? 'i-photo' :
    /\.clip$/i.test(n) ? 'i-pencil' :
    /\.(mp3|wav|m4a)$/i.test(n) ? 'i-note' :
    !/\.[a-z0-9]+$/i.test(n) ? 'i-folder' : 'i-paper';

  function openFile(it) {
    const w = $('#win-file');
    const ic = iconFor(it.name);
    w.dataset.title = it.name;
    $('#file-ti').setAttribute('href', '#' + ic);
    $('#file-wtitle').textContent = it.name;
    $('#file-name').textContent = it.name;
    const img = $('#file-img');
    img.hidden = !it.image;
    img.style.backgroundImage = it.image ? `url("${encodeURI(it.image)}")` : '';
    const empty = ic === 'i-folder' ? '비어 있는 폴더예요.' : '아직 아무것도 적혀 있지 않아요.';
    const t = $('#file-text');
    t.textContent = (it.text || '').replace(/^\n+|\s+$/g, '') || (it.image ? '' : empty);   // 첫 줄 들여쓰기는 남기기
    t.classList.toggle('empty', !(it.text || '').trim());
    if (!w.hidden) closeWin(w);              // 다른 파일을 보고 있었다면 새로 열기
    openWin('win-file');
  }

  function toDesktop(it) {
    const li = document.createElement('li');
    li.className = 'restored';
    const btn = document.createElement('button');
    btn.className = 'icon';
    btn.innerHTML = '<svg><use/></svg><span></span>';
    btn.querySelector('use').setAttribute('href', '#' + iconFor(it.name));
    btn.querySelector('span').textContent = it.name;
    btn.addEventListener('click', e => {
      $$('.icon').forEach(i => i.classList.remove('sel'));
      btn.classList.add('sel');
      if (e.detail === 0 || coarse) openFile(it);
    });
    btn.addEventListener('dblclick', () => openFile(it));
    li.append(btn);
    $('.icons').append(li);
    $$('.icon').forEach(i => i.classList.remove('sel'));
    btn.classList.add('sel');
  }

  function render() {
    list.innerHTML = '';
    if (!items.length) {
      list.innerHTML = '<li class="empty">휴지통이 비어 있어요 ✿</li>';
    }
    items.forEach((it, i) => {
      const li = document.createElement('li');
      li.innerHTML = '<span></span><span></span>';
      li.children[0].textContent = it.name;
      li.children[1].textContent = it.orig;
      li.title = '더블클릭하면 복원돼요';
      li.addEventListener('click', () => {
        $$('li', list).forEach(x => x.classList.remove('sel'));
        li.classList.add('sel');
      });
      li.addEventListener('dblclick', () => {
        items.splice(i, 1);
        render();
        toDesktop(it);
        notify(`'${it.name}' 복원 완료!`);
      });
      list.append(li);
    });
    $('#trash-count').textContent = `${items.length} object(s)`;
    $('#trash-size').textContent = `${items.reduce((a, b) => a + b.size, 0).toLocaleString()} bytes`;
  }
  $('#trash-empty').addEventListener('click', () => {
    if (!items.length) return notify('이미 텅 비었어요!');
    items = [];
    render();
    notify('휴지통을 비웠어요 🗑');
  });
  render();
})();

// ---------------- 그림판 ----------------
(() => {
  const w = $('#win-paint');
  const canvas = $('#canvas');
  const ctx = canvas.getContext('2d');
  const colors = ['#000000', '#7f7f7f', '#6e0015', '#e0354d', '#ff8a96', '#ffc4cb', '#ff9a3c',
                  '#ffffff', '#c3c3c3', '#fff15a', '#3fd67e', '#35e8c8', '#4a5cf0', '#b46cff'];
  let color = '#000000', tool = 'pencil', drawing = false, last = null;

  // 팔레트
  const pal = $('#palette');
  colors.forEach((c, i) => {
    const b = document.createElement('button');
    b.style.background = c;
    b.setAttribute('aria-label', c);
    if (i === 0) b.classList.add('on');
    b.onclick = () => {
      color = c;
      $('#cur-color').style.background = c;
      $$('button', pal).forEach(x => x.classList.remove('on'));
      b.classList.add('on');
    };
    pal.append(b);
  });

  // 도구
  $$('.tool').forEach(t => t.addEventListener('click', () => {
    tool = t.dataset.tool;
    $$('.tool').forEach(x => x.classList.remove('on'));
    t.classList.add('on');
  }));

  // 캔버스 크기 맞추기 (내용 유지)
  function fit() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = window.devicePixelRatio || 1;
    const snap = document.createElement('canvas');
    snap.width = canvas.width; snap.height = canvas.height;
    if (canvas.width) snap.getContext('2d').drawImage(canvas, 0, 0);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (snap.width) ctx.drawImage(snap, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = ctx.lineJoin = 'round';
  }
  w.addEventListener('winopen', () => requestAnimationFrame(fit));
  w.addEventListener('winresize', () => requestAnimationFrame(fit));
  window.addEventListener('resize', () => { if (!w.hidden) fit(); });

  const pos = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  function stroke(a, b) {
    if (tool === 'spray') {
      ctx.fillStyle = color;
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2, rad = Math.random() * 12;
        ctx.fillRect(b.x + Math.cos(ang) * rad, b.y + Math.sin(ang) * rad, 1.5, 1.5);
      }
      return;
    }
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = { pencil: 2, brush: 7, eraser: 18 }[tool];
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  canvas.addEventListener('pointerdown', e => {
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    last = pos(e);
    stroke(last, { x: last.x + .1, y: last.y + .1 });
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const p = pos(e);
    stroke(last, p);
    last = p;
  });
  ['pointerup', 'pointercancel'].forEach(ev => canvas.addEventListener(ev, () => (drawing = false)));

  $('#paint-clear').addEventListener('click', () => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  });
  $('#paint-save').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'untitled.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });
})();

// ---------------- 뮤직 플레이어 (8bit 멜로디) ----------------
let stopMusic = () => {};
(() => {
  const player = $('#player');
  if (!player) return;
  const N = n => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Hz
  // 0 = 쉼표
  const melody = [72, 76, 79, 76, 77, 81, 84, 81, 79, 76, 72, 0, 74, 77, 76, 72,
                  72, 76, 79, 84, 83, 79, 76, 0, 77, 76, 74, 71, 72, 0, 72, 0];
  const STEP = 0.2; // 초
  let ac, timer, step = 0, playing = false;

  function beep(freq) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.045, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + STEP * 0.9);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + STEP);
  }

  function update() {
    const pct = (step / melody.length) * 100;
    $('#fill').style.width = pct + '%';
    $('#knob').style.left = pct + '%';
    const sec = step * STEP;
    $('#time').textContent = `${Math.floor(sec / 60)}.${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  }

  function play() {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    playing = true;
    player.classList.add('on');
    timer = setInterval(() => {
      const n = melody[step];
      if (n) beep(N(n));
      step = (step + 1) % melody.length;
      update();
    }, STEP * 1000);
  }

  stopMusic = () => {
    playing = false;
    clearInterval(timer);
    player.classList.remove('on');
  };

  $('#play').addEventListener('click', () => (playing ? stopMusic() : play()));
  update();
})();

// ---------------- 시작 ----------------
['win-letter', 'win-main', 'win-loading'].forEach(id => {
  const w = document.getElementById(id);
  clamp(w);
  focusWin(w);
});
