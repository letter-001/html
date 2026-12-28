// =========================================================
// 芳名錄 — 나루 데이터베이스 (컬렉션 void_guestbook)
// 읽기: 누구나 / 쓰기: 누구나 새 글만 (고치거나 지우기는 주인만,
// https://naru.pub/database 에서)
// =========================================================
import { createNaru } from 'https://sdk.naru.pub/sdk/1.2.0/naru.js';

// 내 나루 계정 이름을 적으면 방명록이 켜져요. (void_guestbook 컬렉션을 먼저 만들어 주세요)
const SITE = '';
const off = async () => { throw new Error('guestbook.js 의 SITE 에 나루 계정 이름을 적어 주세요.'); };
const gb = SITE ? createNaru({ site: SITE }).collection('void_guestbook') : { list: off, add: off };

const $ = id => document.getElementById(id);
const list = $('gb-list');
const form = $('gb-form');
const status = $('gb-status');
const more = $('gb-more');
const send = form.querySelector('button[type="submit"]');

const QUERY = { sort: [[{ metadata: 'createdAt' }, 'desc']], size: 20 };
let cursor = null;

const fmt = iso => {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

// 방문자 글은 textContent 로만 넣어요 (스크립트가 실행되지 않게)
function item(doc) {
  const li = document.createElement('li');
  const b = document.createElement('b');
  b.textContent = String(doc.data?.name ?? 'UNKNOWN').slice(0, 12);
  const time = document.createElement('time');
  time.textContent = fmt(doc.createdAt);
  const t = document.createElement('span');
  t.className = 't';
  t.textContent = String(doc.data?.message ?? '').slice(0, 200);
  li.append(b, time, t);
  return li;
}

function empty() {
  if (list.children.length) return;
  const li = document.createElement('li');
  li.className = 'gb-empty';
  li.textContent = '수신된 신호가 없습니다. 첫 신호를 남겨 주세요.';
  list.append(li);
}

async function load(next) {
  status.textContent = 'RECEIVING…';
  more.disabled = true;
  try {
    const page = await gb.list(next ? { ...QUERY, after: next } : QUERY);
    if (!next) list.innerHTML = '';
    page.documents.forEach(d => list.append(item(d)));
    cursor = page.nextCursor;
    more.hidden = !cursor;
    status.textContent = '';
    empty();
  } catch (error) {
    status.textContent = error.message || '신호를 불러오지 못했어요.';
    console.error(error);
  } finally {
    more.disabled = false;
  }
}

more.addEventListener('click', () => cursor && load(cursor));

form.addEventListener('submit', async e => {
  e.preventDefault();
  if ($('gb-site').value) return;                       // 스팸 봇 거르기
  const name = $('gb-name').value.trim().slice(0, 12);
  const message = $('gb-text').value.trim().slice(0, 150);
  if (!name || !message) return;
  send.disabled = true;
  status.textContent = 'TRANSMITTING…';
  try {
    const saved = await gb.add({ name, message });
    list.querySelector('.gb-empty')?.remove();
    list.prepend(item(saved));
    $('gb-text').value = '';
    status.textContent = '▸ 송신 완료';
  } catch (error) {
    status.textContent = error.message || '송신 실패. 잠시 뒤에 다시 해 주세요.';
    console.error(error);
  } finally {
    send.disabled = false;
  }
});

load();
