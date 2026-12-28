// =========================================================
// 메신저 — 두 사람의 대화 보기 (내용은 love-data.js 의 chat)
// =========================================================
(() => {
  const L = window.LOVE || {};
  const C = L.chat || {};
  const P = L.people || [];
  const $ = id => document.getElementById(id);
  const w = $('win-chat');
  if (!w) return;

  const title = C.title || '메신저';
  w.dataset.title = title;
  $('chat-wtitle').textContent = title;

  const name = i => (P[i] && P[i].name) || ['A', 'B'][i];
  const face = i => (window.PX_FACE || [])[i] || '';
  const left = C.left === 1 ? 1 : 0;
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const img = i => {
    const im = el('img', 'px-face');
    im.src = face(i); im.alt = name(i); im.draggable = false;
    return im;
  };

  // 위쪽 — 두 사람 얼굴과 이름
  $('chat-faces').append(img(left), img(1 - left));
  $('chat-names').textContent = `${name(left)} ♥ ${name(1 - left)}`;

  // 날짜 → '2024. 1. 1. 월요일'
  const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
  const dayText = s => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return s || '';
    const d = new Date(+m[1], m[2] - 1, +m[3]);
    return `${m[1]}. ${+m[2]}. ${+m[3]}. ${DAYS[d.getDay()]}요일`;
  };

  const body = $('chat-body');
  let prev = null;
  let n = 0;

  // 말풍선 하나 그리기 (전송 버튼으로 새로 보낼 때도 같이 써요)
  function addMsg(m) {
    const who = m.who === 1 ? 1 : 0;
    const first = prev !== who;
    prev = who;
    n++;

    const row = el('div', 'msg' + (who === left ? '' : ' r') + (first ? ' first' : ''));
    const ava = el('span', 'ava');
    if (first) ava.append(img(who));
    const col = el('div', 'col');
    if (first) col.append(el('span', 'nm', name(who)));
    const line = el('div', 'bub-line');
    const text = (m.text || '').trim();
    const bub = el('p', 'bub' + (text ? '' : ' empty'), text || '· · ·');
    line.append(bub);
    if (m.time) line.append(el('span', 'time', m.time));
    col.append(line);
    row.append(ava, col);
    body.append(row);
    return row;
  }

  (C.messages || []).forEach(m => {
    if (!m) return;
    if (m.who === undefined) {              // 날짜 구분선
      body.append(el('div', 'chat-day', dayText(m.date)));
      prev = null;
      return;
    }
    addMsg(m);
  });
  const none = n ? null : el('p', 'chat-none', '아직 나눈 대화가 없어요.');
  if (none) body.append(none);

  const toEnd = () => { body.scrollTop = body.scrollHeight; };
  w.addEventListener('winopen', () => requestAnimationFrame(toEnd));
  toEnd();

  // 입력창에 쓰다 만 글 (chat.draft) — 전송을 누르면 오른쪽 사람 말풍선으로 올라가요
  const field = w.querySelector('.chat-field');
  const send = $('chat-send');
  const EMPTY = field.textContent;
  let draft = (C.draft || '').trim();
  function showField() {
    field.classList.toggle('typed', !!draft);
    field.textContent = draft || EMPTY;
    if (draft) field.append(el('span', 'caret'));
    // 보낼 글이 있을 땐 눌러지는 버튼, 없을 땐 금지(⊘) 커서
    if (draft) { send.removeAttribute('aria-disabled'); field.removeAttribute('aria-disabled'); }
    else { send.setAttribute('aria-disabled', 'true'); field.setAttribute('aria-disabled', 'true'); }
  }
  showField();

  send.addEventListener('click', () => {
    if (!draft) return;
    if (none) none.remove();
    const row = addMsg({ who: 1 - left, text: draft });
    row.classList.add('new');
    draft = '';
    showField();
    requestAnimationFrame(toEnd);
  });
})();
