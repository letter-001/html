// =========================================================
// 화면에 내리는 눈 (겨울에만 보여요. 계절은 season.js)
//   - 눈 양: 아래 SNOW 숫자를 바꾸면 돼요 (0 이면 눈이 안 내려요)
// =========================================================
(() => {
  const SNOW = 1;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = document.getElementById('desktop');

  // ---------- 화면에 내리는 눈 (도트 1칸 = 2px, 창 뒤 바탕화면에 내려요) ----------
  if (calm || !SNOW || !desk) return;
  const cv = document.createElement('canvas');
  cv.className = 'ss-snow'; cv.setAttribute('aria-hidden', 'true');
  desk.append(cv);
  const g = cv.getContext('2d');
  let w = 0, h = 0, fl = [];
  const born = top => {
    const k = Math.random();
    return { x: Math.random() * w, y: top ? -5 : Math.random() * h, k: k < .5 ? 0 : k < .84 ? 1 : 2, p: Math.random() * 6.28, v: 9 + k * 13 };
  };
  const fit = () => {
    w = cv.width = Math.ceil(desk.clientWidth / 2); h = cv.height = Math.ceil(desk.clientHeight / 2);
    fl = Array.from({ length: Math.round(Math.min(130, Math.max(42, w * h / 1300)) * SNOW) }, () => born(false));
  };
  fit(); addEventListener('resize', fit);
  let last = 0;
  const snow = now => {
    requestAnimationFrame(snow);
    if (now - last < 45) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < fl.length; i++) {
      const f = fl[i];
      f.y += f.v * dt; f.p += dt * .9;
      if (f.y > h + 5) { fl[i] = born(true); continue; }
      const x = Math.round(f.x + Math.sin(f.p) * 5), y = Math.round(f.y);
      const c = ['#b0bee2', '#b3c1e6', '#93a7d9'][f.k];
      g.fillStyle = c;
      if (f.k === 0) g.fillRect(x, y, 2, 2);                                   // 작은 눈
      else if (f.k === 1) {                                                    // 동그란 눈
        g.fillRect(x, y - 1, 2, 4); g.fillRect(x - 1, y, 4, 2);
        g.fillStyle = '#fff'; g.fillRect(x, y - 1, 1, 1); g.fillRect(x - 1, y, 2, 1);
      } else {                                                                 // 결정 모양 눈
        g.fillRect(x - 3, y, 7, 1); g.fillRect(x, y - 3, 1, 7);
        for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) g.fillRect(x + a, y + b, 1, 1);
        g.fillStyle = '#fff'; g.fillRect(x, y, 1, 1);
      }
    }
  };
  requestAnimationFrame(snow);
})();
