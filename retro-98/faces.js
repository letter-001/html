// =========================================================
// 메신저 · 검색 화면에 쓰는 동그란 얼굴 두 개
// 내 그림을 쓰려면 PX_FACE 에 ['photos/a.png', 'photos/b.png'] 처럼 적어 주세요.
// =========================================================
(() => {
  const P = (window.LOVE || {}).people || [];
  const face = (c, clear) => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="27" height="27" viewBox="0 0 27 27" shape-rendering="crispEdges">${clear ? '' : '<rect width="27" height="27" fill="#fff"/>'}<path fill="${c}" d="M8 5h11v2h2v11H6V7h2zM4 22h19v5H4z"/><path fill="#fff" d="M10 10h2v3h-2zM15 10h2v3h-2z"/></svg>`);
  window.PX_FACE = [0, 1].map(i => face((P[i] && P[i].color) || '#888'));
  window.PX_FACE_GAME = [0, 1].map(i => face((P[i] && P[i].color) || '#888', true));   // 당고 받기에 나오는 배경 없는 얼굴
})();
