// =========================================================
// ▓▓ 네온 콘솔 데이터 (예시) ▓▓
// 이 파일만 고치면 사이트 내용이 바뀌어요.
// - 날짜는 꼭 'YYYY-MM-DD' 형식으로 써 주세요.
// - who : 0 = 첫 번째 사람, 1 = 두 번째 사람, 'both' = 같이
// - 그림은 picture/ 폴더에 올리고 'picture/파일이름.png' 로 적어요.
//
// 그림 칸 적는 법
// - 'picture/파일.png'       → 칸에 꽉 차게
// - { src, fx, fy, fw }      → 일부분만 확대해서
//     fx, fy = 보여 줄 중심 위치 (0~1, 왼쪽/위가 0)
//     fw     = 칸 너비에 담을 그림 너비 비율 (작을수록 확대)
// - 비워 두면 네온 실루엣이 대신 보여요.
// =========================================================
window.VOID = {
  title: 'CONSOLE',                    // 큰 로고 글자
  subtitle: 'A × B',
  tabTitle: 'CONSOLE.exe',             // 브라우저 탭 제목
  tagline: 'two signals in the neon rain',
  start: '2024-01-01',                 // 시작일 (이 날이 1일)

  // 가운데 메인 그림 (배경이 투명한 PNG 추천, 비우면 도트 그림이 보여요)
  main: { src: '', caption: '', alt: '' },

  notices: [
    { date: '2024-01-01', text: '공지 내용을 적어 주세요.' },
    { date: '2024-01-01', text: '◀ ▶ 로 넘길 수 있어요.' }
  ],
  ticker: ['A × B', 'SIGNAL STABLE', '흐르는 문구를 적어 주세요'],

  // color = 네온색 / stats = 프로필 막대 (0~100)
  people: [
    { name: '이름 A', en: 'NAME A', code: 'NO-001', type: 'TYPE', color: '#ff3d9a',
      role: '', age: '', height: '', birthday: '01.01',
      keywords: ['키워드1', '키워드2'], desc: '소개 글을 적어 주세요.', quote: '',
      stats: { SYNC: 90, SKILL: 80, TRUST: 70, HEAT: 60 }, img: '', icon: '' },
    { name: '이름 B', en: 'NAME B', code: 'NO-002', type: 'TYPE', color: '#7fd7ff',
      role: '', age: '', height: '', birthday: '07.01',
      keywords: ['키워드1', '키워드2'], desc: '소개 글을 적어 주세요.', quote: '',
      stats: { SYNC: 90, SKILL: 70, TRUST: 80, HEAT: 50 }, img: '', icon: '' }
  ],

  moods: [['안정', '상태 문구']],

  // 편지 (누르면 암호가 풀려요) — from: 보낸 사람 (0 또는 1)
  letter: { title: 'ENCRYPTED_MSG.dat', from: 1, text: '편지 내용을 적어 주세요.' },

  // 터미널에 word 를 입력하면 text 가 나와요
  // ※ 이 파일은 누구나 볼 수 있으니 진짜 비밀번호는 적지 마세요.
  secret: { hint: '힌트를 적어 주세요', word: 'secret', text: '[ACCESS GRANTED]\n숨은 문구' },
  pwHints: [],   // [['로그 이름', '힌트']]

  // { src: 'picture/sound/노래.mp3', title: '', artist: '' }
  music: [],

  // 100일 단위·1주년 단위는 자동 계산. repeat: true 면 매년 반복
  days: [
    { date: '2024-01-01', name: 'A 생일', repeat: true },
    { date: '2024-07-01', name: 'B 생일', repeat: true }
  ],

  // href 를 비우면 '준비중' · lock: true 면 잠금 표시 · { divider: true } 는 가름선
  playlog: [
    { tag: 'TAG', title: '로그 제목', sub: '', href: '', lock: true },
    { divider: true },
    { tag: 'TAG', title: '로그 제목 2', sub: '', href: '' }
  ],

  records: [{ date: '2024-01-01', who: 'both', title: '1일 ♥', text: '기록을 적어 주세요.' }],

  // 아래에 적을수록 앨범에서 앞에 보여요
  tags: ['A', 'B'],
  album: [
    { date: '', images: ['picture/sample-1.svg'], text: '', source: '', tags: ['A'] },
    { date: '', images: ['picture/sample-2.svg'], text: '', source: '', tags: ['B'] },
    { date: '', images: ['picture/sample-3.svg'], text: '', source: '', tags: ['A', 'B'] }
  ],
  checklist: [{ group: '소제목' }, { text: '끝낸 일', done: true }, { text: '할 일', done: false }],
  au: [],   // 적는 법은 위 album 과 같아요

  chat: [
    { date: '2024-01-01' },
    { who: 0, text: '안녕', time: '01:00' },
    { who: 1, text: '안녕!', time: '01:01' }
  ],
  patch: [{ date: '2024-01-01', text: '첫 공개' }]
};
