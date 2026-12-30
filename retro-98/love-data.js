// =========================================================
// ♥ 두 사람 기록 데이터 (예시) ♥
// 이 파일만 고치면 사이트 내용이 바뀌어요.
// - 날짜는 꼭 'YYYY-MM-DD' 형식으로 써 주세요.
// - who : 0 = 첫 번째 사람, 1 = 두 번째 사람, 'both' = 같이
// - 항목을 추가할 때는 { ... } 뒤에 쉼표(,)를 잊지 마세요!
// - 그림은 photos/ 폴더에 올리고 'photos/파일이름.png' 로 적어요.
// =========================================================
window.LOVE = {
  title: '우리.exe',          // 메인 창 이름
  tabTitle: 'Retro 98',       // 브라우저 탭 제목
  welcome: '어서 오세요',     // 처음 들어올 때 타자 치듯 뜨는 문구
  noteTitle: '메모.txt',      // 그 문구가 뜨는 창 이름

  // 음악 — 여러 곡을 넣으면 ◀◀ ▶▶ 로 넘겨요
  // { src: 'sound/노래.mp3', cover: 'sound/cover.png', title: '', artist: '' }
  // src 대신 id 에 유튜브 영상 id (v= 뒤 11글자) 를 적어도 돼요.
  music: [],

  letter: { title: '편지.txt', text: '편지 내용을 적어 주세요.' },
  start: '2024-01-01',        // 사귄 날 (이 날이 1일)
  centerSmall: 'photos/sample-1.svg',   // 프로필 창 가운데 위쪽 작은 액자

  // 그림 칸 적는 법
  // - 'photos/파일.webp' 라고 쓰면 칸에 꽉 차게 보여요.
  // - { src, fx, fy, fw } 로 쓰면 일부분만 확대해서 보여요.
  //   fx, fy = 보여 줄 중심 위치 (0~1, 왼쪽/위가 0)
  //   fw     = 칸 너비에 담을 그림 너비 비율 (작을수록 확대)
  people: [
    {
      name: '이름 A', en: 'NAME A', color: '#8a6516',
      gender: '성별', age: '나이', height: '000cm', birthday: '01-01',
      keywords: ['키워드1', '키워드2', '키워드3'],
      desc: '소개 글을 적어 주세요.',
      symbols: ['상징 1', '상징 2', '상징 3'],
      full: 'photos/person-a.svg',
      face: { src: 'photos/person-a.svg', fx: 0.5, fy: 0.17, fw: 0.7 },
      art: 'photos/sample-2.svg',
      sd: 'photos/person-a.svg'
    },
    {
      name: '이름 B', en: 'NAME B', color: '#9C321F',
      gender: '성별', age: '나이', height: '000cm', birthday: '07-01',
      keywords: ['키워드1', '키워드2', '키워드3'],
      desc: '소개 글을 적어 주세요.',
      symbols: ['상징 1', '상징 2', '상징 3'],
      full: 'photos/person-b.svg',
      face: { src: 'photos/person-b.svg', fx: 0.5, fy: 0.17, fw: 0.7 },
      art: 'photos/sample-3.svg',
      sd: 'photos/person-b.svg'
    }
  ],

  // 직접 챙기고 싶은 날 (매년 반복하려면 repeat: true)
  // 예: { date: '2024-02-14', name: '첫 여행' },
  days: [],

  // 홈 탭 MEMO — pin: 핀 옆 문구 / todo: 할 일 (done: true → 체크 표시)
  memo: {
    pin: '핀 옆에 적을 문구',
    todo: [{ text: '끝낸 일', done: true }, { text: '할 일', done: false }]
  },

  // 기록 (타임라인)
  records: [
    { date: '2024-01-01', who: 'both', title: '1일 ♥', mood: '♥', text: '기록을 적어 주세요.' }
  ],

  // 앨범 — images 에 여러 장 가능 · source = 그림 출처
  albumTags: ['A', 'B', '기념일'],
  album: [
    { date: '', who: 'both', images: ['photos/sample-1.svg'], text: '', source: '', tags: ['A'] },
    { date: '', who: 'both', images: ['photos/sample-2.svg', 'photos/sample-3.svg'], text: '', source: '', tags: ['B'] },
    { date: '2024-01-01', who: 'both', images: ['photos/sample-3.svg'], text: '', source: '', tags: ['A', 'B', '기념일'] }
  ],

  // 휴지통 — 더블클릭해서 복원하면 바탕화면에 파일로 생겨요
  // 아이콘은 이름 끝으로 정해져요: .txt 종이 · .png/.jpg 사진 · .clip 연필 · .mp3 음표 · 확장자 없음 폴더
  trash: [
    { name: '일기.txt', orig: 'C:\\내 문서', size: 1024, text: '파일을 열면 보일 글' },
    { name: '그림.png', orig: 'C:\\그림', size: 20480, text: '', image: 'photos/sample-1.svg' },
    { name: '새 폴더', orig: 'C:\\바탕화면', size: 0, text: '' }
  ],

  // 메신저 — left : 왼쪽 말풍선에 올 사람 (0 또는 1)
  chat: {
    title: '메신저',
    left: 1,
    draft: '쓰다 만 글 (전송을 누르면 올라가요)',
    messages: [
      { date: '2024-01-01' },
      { who: 1, text: '안녕', time: '오후 1:00' },
      { who: 0, text: '안녕!', time: '오후 1:01' }
    ]
  },

  // 인터넷 창에서 'version' 을 검색하면 보이는 기록 (위에 있을수록 최신)
  versions: [
    { v: '1.0', date: '2024-01-01', title: '첫 공개', items: ['바뀐 점을 적어 주세요'] }
  ],

  // 숨겨진 검색어 — 'help' 를 검색하면 목록이 나와요
  // type : 'text'(기본) · 'person' · 'day' · 'birthday' · 'hearts' · 'faces' · 'secret' · 'blocked'
  //        'season'(계절 미리보기) · 'party'(축하 화면) · 'open'(창 열기)
  searchWords: [
    { keys: ['A'], type: 'person', who: 0 },
    { keys: ['B'], type: 'person', who: 1 },
    { keys: ['기념일'], type: 'day', title: '기념일' },
    { keys: ['생일'], type: 'birthday', who: 0, text: '생일 축하해요! 🎂' },
    { keys: ['사전'], title: '검색 결과 제목', url: '사전', text: '검색 결과 내용' },
    { keys: ['사랑해'], type: 'hearts', text: '마음이 검색되었어요 ♥' },
    { keys: ['얼굴'], type: 'faces' },
    { keys: ['비밀'], type: 'secret', text: '검색 결과가 없어요…', note: '잠시 뒤에 나타나는 쪽지' },
    { keys: ['차단'], type: 'blocked', text: '차단된 이유' },
    { keys: ['봄'], type: 'season', season: 'spring' },
    { keys: ['여름'], type: 'season', season: 'summer' },
    { keys: ['가을'], type: 'season', season: 'autumn' },
    { keys: ['겨울'], type: 'season', season: 'winter' },
    { keys: ['축하'], type: 'party' },
    { keys: ['당고', '게임'], type: 'open', win: 'win-dango', title: '당고 받기.exe 실행 중…' },
    { keys: ['운세'], type: 'open', win: 'win-fortune', title: '오늘의 운세 여는 중…' },
    { keys: ['시간'], type: 'open', win: 'win-time', title: '함께한 시간 여는 중…' }
  ]
};
