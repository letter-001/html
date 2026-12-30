// =========================================================
// 당고 받기 랭킹 (예시) : 기록이 보는 사람의 브라우저에만 저장돼요
//   - 방문자끼리 겨루려면 아래 SITE 에 내 나루 계정 이름을 적어 주세요. (dango_rank 컬렉션을 먼저 만들어 주세요)
//   - 게임이 끝나면 닉네임을 써서 기록하고, TOP 5 를 보여 줘요
//   - 이름 앞 네모는 어느 캐릭터로 했는지예요. 색은 love-data.js 의 people 색을 따라가요
// =========================================================
const SITE = '';
const local = {
  read() { try { return JSON.parse(localStorage.getItem('dango-rank')) || []; } catch (e) { return []; } },
  async list() { return { documents: this.read().sort((a, b) => b.score - a.score).slice(0, 5).map(data => ({ data })) }; },
  async add(d) { localStorage.setItem('dango-rank', JSON.stringify([...this.read(), d].sort((a, b) => b.score - a.score).slice(0, 50))); }
};
const rank = SITE ? (await import('https://sdk.naru.pub/sdk/1.2.0/naru.js')).createNaru({ site: SITE }).collection('dango_rank') : local;

const $ = id => document.getElementById(id);
const top = $('dg-top'), form = $('dg-save'), nick = $('dg-nick'), status = $('dg-rank-status');
const menu = $('dg-menu'), btn = $('dg-rank-btn'), view = $('dg-rankview'), board = $('dg-top2');
const showRank = on => { menu.classList.toggle('show-rank', on); if (on) load(); };   // 게임 끝 화면 안의 TOP 5
// 랭킹 창 — 열려 있는 동안은 게임이 멈춰요
function openView(on) {
  view.hidden = !on;
  window.dangoPaused = on;
  if (on) { load(); $('dg-back').focus({ preventScroll: true }); }
}
const P = (window.LOVE || {}).people || [];
const EYE = [0, 1].map(i => P[i]?.color || ['#8a6516', '#9C321F'][i]);
const WHO = [0, 1].map(i => P[i]?.name || ['A', 'B'][i]);
document.querySelectorAll('.dg-who').forEach(box => WHO.forEach((n, i) => {
  const eye = document.createElement('i'); eye.className = 'dg-eye'; eye.style.background = EYE[i];
  box.append(eye, n + ' ');
}));
const MAX = 3000;                                   // 이보다 높은 점수는 받지 않아요 (장난 기록 막기)
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 괜찮아요 */ } }
};
let pending = null;                                 // { score, who } — 기록할 점수

// 방문자 닉네임은 textContent 로만 넣어요 (스크립트가 실행되지 않게)
function row(doc, i) {
  const li = document.createElement('li');
  const n = document.createElement('span'); n.className = 'dg-no'; n.textContent = i + 1;
  const who = doc.data?.who === 1 ? 1 : 0;
  const eye = document.createElement('i'); eye.className = 'dg-eye'; eye.style.background = EYE[who]; eye.title = WHO[who];
  const name = document.createElement('span'); name.className = 'dg-name'; name.textContent = String(doc.data?.name ?? '익명').slice(0, 10);
  const sc = document.createElement('b'); sc.textContent = Number(doc.data?.score) || 0;
  li.append(n, eye, name, sc);
  return li;
}

async function load() {
  try {
    const page = await rank.list({ sort: [['score', 'desc'], [{ metadata: 'createdAt' }, 'asc']], size: 5 });
    [top, board].forEach(list => {
      list.innerHTML = '';
      page.documents.forEach((d, i) => list.append(row(d, i)));
      if (!page.documents.length) {
        const li = document.createElement('li'); li.className = 'dg-empty'; li.textContent = '아직 기록이 없어요. 첫 번째 주인공이 되어 주세요!';
        list.append(li);
      }
    });
  } catch (error) {
    [top, board].forEach(list => (list.innerHTML = '<li class="dg-empty">랭킹을 불러오지 못했어요.</li>'));
    console.error(error);
  }
}

// 게임이 끝나면 (extras.js 가 알려 줘요)
document.addEventListener('dango-over', e => {
  const { score, who } = e.detail || {};
  pending = score > 0 ? { score: Math.floor(score), who: who === 1 ? 1 : 0 } : null;
  form.hidden = !pending;
  status.textContent = '';
  showRank(true);                                   // 게임이 끝나면 랭킹을 보여 줘요
  if (pending) { nick.value = store.get('dango-nick') || ''; setTimeout(() => nick.focus({ preventScroll: true }), 50); }
});
document.addEventListener('dango-start', () => { form.hidden = true; pending = null; status.textContent = ''; showRank(false); });

// 오른쪽 위 ılı 랭킹보기 → 랭킹 창 · 돌아가기 / Esc 로 닫아요
btn.addEventListener('click', () => openView(view.hidden));
$('dg-back').addEventListener('click', () => openView(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && !view.hidden) openView(false); });
$('win-dango').addEventListener('winclose', () => openView(false));

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!pending) return;
  const name = nick.value.trim().slice(0, 10);
  if (!name) { status.textContent = '닉네임을 써 주세요.'; nick.focus(); return; }
  if (pending.score > MAX) { status.textContent = '기록할 수 없는 점수예요.'; return; }
  const btn = form.querySelector('button');
  btn.disabled = true; status.textContent = '기록하는 중…';
  try {
    await rank.add({ name, score: pending.score, who: pending.who });
    store.set('dango-nick', name);
    pending = null; form.hidden = true;
    status.textContent = '기록했어요! 🍡';
    await load();
  } catch (error) {
    status.textContent = error.message || '기록하지 못했어요. 잠시 뒤에 다시 해 주세요.';
    console.error(error);
  } finally {
    btn.disabled = false;
  }
});

// 창을 새로 열면 시작 화면에서는 랭킹을 숨겨요
$('win-dango').addEventListener('winopen', () => { openView(false); if (!form.hidden) return; showRank(false); });
