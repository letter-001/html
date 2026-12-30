// =========================================================
// 사계절 — 날짜(월)에 따라 계절이 바뀌어요
//   봄(3~5월) 벚꽃잎 · 여름(6~8월) 반딧불 · 가을(9~11월) 낙엽 · 겨울(12~2월) 눈
//   - 바탕화면에 날리는 것: 겨울은 winter.js 의 눈, 나머지 계절은 아래에서 그려요
//   - 인터넷 창에서 봄 / 여름 / 가을 / 겨울 을 검색하면 그 계절을 미리 볼 수 있어요 (새로고침하면 원래대로)
//   - 날리는 양: 아래 AMOUNT 숫자 (0 이면 바탕화면에는 안 날려요)
// =========================================================
(() => {
  const AMOUNT = 1;
  const desk = document.getElementById('desktop');
  if (!desk) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byMonth = m => (m >= 3 && m <= 5) ? 'spring' : (m >= 6 && m <= 8) ? 'summer' : (m >= 9 && m <= 11) ? 'autumn' : 'winter';
  let season = byMonth(new Date().getMonth() + 1);
  const NAME = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };

  // ---------- 바탕화면에 날리는 것 (도트 1칸 = 2px) ----------
  const fx = document.createElement('canvas');
  fx.className = 'ss-snow ss-fx';
  fx.setAttribute('aria-hidden', 'true');
  desk.append(fx);
  const f = fx.getContext('2d');
  let w = 0, h = 0, bits = [];
  const born = top => ({ x: Math.random() * w, y: top ? -6 : Math.random() * h, p: Math.random() * 6.28, k: Math.floor(Math.random() * 3), v: 7 + Math.random() * 10 });
  const fit = () => {
    w = fx.width = Math.ceil(desk.clientWidth / 2); h = fx.height = Math.ceil(desk.clientHeight / 2);
    const n = season === 'summer' ? 26 : Math.min(80, Math.max(26, w * h / 2200));
    bits = Array.from({ length: Math.round(n * AMOUNT) }, () => born(false));
  };
  const PET = ['#f2a7bb', '#f7c4d2', '#e88aa3'];
  const LEAF = ['#d9622b', '#c23b22', '#e8a33d'];
  function draw(dt) {
    f.clearRect(0, 0, w, h);
    if (!AMOUNT || season === 'winter') return;
    bits.forEach((b, i) => {
      b.p += dt;
      if (season === 'summer') {                                   // 반딧불: 둥둥 떠다니며 깜빡
        b.x += Math.sin(b.p * .7 + i) * 6 * dt; b.y += Math.cos(b.p * .5 + i * 2) * 5 * dt;
        if (b.x < -4 || b.x > w + 4 || b.y < -4 || b.y > h + 4) Object.assign(b, born(false));
        if (Math.sin(b.p * 1.6 + i) < -.1) return;
        const x = Math.round(b.x), y = Math.round(b.y);
        f.fillStyle = 'rgba(240, 210, 60, .45)';
        f.fillRect(x - 1, y, 3, 1); f.fillRect(x, y - 1, 1, 3);
        f.fillStyle = '#e0a800'; f.fillRect(x, y, 1, 1);
        return;
      }
      b.y += b.v * dt * (season === 'autumn' ? 1.2 : .8);
      b.x += Math.sin(b.p * 1.3) * 8 * dt + (season === 'autumn' ? 4 * dt : 2 * dt);
      if (b.y > h + 6) { bits[i] = born(true); return; }
      const x = Math.round(b.x) % (w + 6), y = Math.round(b.y), flip = Math.sin(b.p * 2.2) > 0;
      if (season === 'spring') {                                    // 벚꽃잎
        f.fillStyle = PET[b.k];
        if (flip) { f.fillRect(x, y, 2, 1); f.fillRect(x + 1, y + 1, 2, 1); }
        else { f.fillRect(x, y, 1, 2); f.fillRect(x + 1, y + 1, 1, 2); }
        f.fillStyle = '#fff'; f.fillRect(x, y, 1, 1);
      } else {                                                      // 낙엽
        f.fillStyle = LEAF[b.k];
        if (flip) { f.fillRect(x, y + 1, 3, 1); f.fillRect(x + 1, y, 1, 3); }
        else { f.fillRect(x, y, 2, 2); f.fillRect(x + 1, y + 1, 2, 2); }
        f.fillStyle = '#7a3b16'; f.fillRect(x + 1, y + 1, 1, 1);
      }
    });
  }

  // ---------- 계절 적용 ----------
  function apply(s) {
    season = s;
    desk.dataset.season = s;
    fit();
    draw(0);
  }
  window.SEASON = () => season;
  window.setSeason = s => { if (NAME[s]) apply(s); return NAME[s]; };
  addEventListener('resize', fit);
  apply(season);

  if (calm) return;
  let last = 0;
  const loop = now => {
    requestAnimationFrame(loop);
    if (now - last < 45) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    draw(dt);
  };
  requestAnimationFrame(loop);
})();
