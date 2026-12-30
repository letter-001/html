// =====================================================
// 내 페이지 내용 (예시) : 여기만 고치면 화면이 바뀌어요.
// - 따옴표 안의 글자만 바꾸세요. 줄 끝의 쉼표는 지우지 마세요.
// - 그림은 img/ 폴더에 올리고 'img/파일이름.png' 처럼 적어요.
// =====================================================
const ME = {
  name: '내 페이지',
  sub: '닉네임 / 별명',
  catch: '한마디를 적어 주세요',
  photo: 'img/profile.svg',
  profile: [
    ['나이', '00'],
    ['관심사', '관심사 1 · 관심사 2 · 관심사 3'],
  ],
  // \n 은 줄바꿈이에요
  hello: '인사말을 적어 주세요.\n여러 줄로 적을 수 있어요.',

  // desk 에 짧은 이름을 적으면 바탕화면에도 아이콘이 생겨요
  // icon : paint heart star mail image game folder warn chat note doc link
  links: [
    { icon: 'paint', title: '커미션', note: '설명', desk: '커미션', url: 'https://example.com/' },
    { icon: 'chat', title: '익명 질문', note: '설명', url: 'https://example.com/' },
    { icon: 'star', title: 'SNS', note: '@아이디', url: 'https://example.com/' },
    { icon: 'note', title: '플레이리스트', note: '설명', url: 'https://example.com/' },
    { icon: 'doc', title: '블로그', note: '설명', url: 'https://example.com/' },
    { icon: 'link', title: '홈페이지', note: '설명', url: 'https://example.com/' },
  ],

  // 갤러리 : 탭 이름마다 그림 목록이에요. 파일 이름만 적어도 되고, 제목을 달려면 { img, title, date } 로 적어요
  // 날짜 최신순으로 자동 정렬돼요. pin: true 를 적으면 맨 앞에 고정돼요
  // 받은 그림은 credit: '아이디' 를 적으면 © 아이디 로 표기되고 날짜와 다운로드 버튼이 숨겨져요 (date 는 정렬에만 써요)
  // 다른 곳에도 올린 그림은 pixiv: '그림 주소' 를 적으면 크게 보기에 픽시브 버튼이 생겨요
  // pos 는 미리보기에서 보여줄 쪽 (right = 오른쪽)
  noSave: [],                      // 다운로드 버튼을 숨길 탭 이름
  gallery: {
    '그림': [
      { pin: true, title: '고정한 그림', date: '2024.01', img: 'img/sample-1.svg' },
      { title: '그림 제목', date: '2024.03', img: 'img/sample-2.svg', pixiv: 'https://example.com/' },
      { date: '2024.02', img: 'img/sample-3.svg' },
    ],
    '받은 그림': [
      { credit: '아이디', date: '2024.02', img: 'img/sample-3.svg' },
    ],
  },

  // 갤러리 탭을 열 때 나오는 등장 화면 : 탭 이름마다 적어요. 필요 없으면 줄을 지우면 돼요
  // face 에 얼굴 그림 주소를 적으면 물음표 대신 나와요 (정사각형)
  intro: {
    '받은 그림': { face: '', lines: ['등장 화면 예시입니다.\n누르면 다음으로 넘어갑니다.', '두 번째 대사입니다.'] },
  },

  // 배너 : 링크 창에 나와요. 다른 홈페이지에 붙일 코드도 복사할 수 있어요. 안 쓰면 [] 로 비워 주세요
  // img 는 배너 그림, w 와 h 는 크기. 그림을 새로 올렸는데 예전 그림이 보이면 now 에 새 파일 이름을 적어 주세요
  banners: [
    { img: 'img/banner-200x40.svg', w: 200, h: 40 },
    { img: 'img/banner-88x31.svg', w: 88, h: 31 },
  ],
  bannerUrl: 'https://example.com/',   // 내 홈페이지 주소. 끝에 / 를 붙여 주세요

  mail: 'hello@example.com',
  mailNote: '답장까지 걸리는 시간을 적어 주세요.',
  ask: [
    '원하는 작업 종류',
    '사용 목적과 범위',
    '희망 일정과 예산',
    '참고할 자료나 이미지',
  ],

  codes: [
    ['게임 이름', '친구 코드'],
    ['게임 이름 2', '친구 코드 2'],
  ],
  gamesNote: '게임에 대한 한마디',
  // 8개부터는 초성 버튼으로 골라 볼 수 있어요
  games: ['가나다', '나비', '다람쥐', '라디오', '마을', '바다', '사과', '아침', 'ABC'],

  // 좋아하는 것 : 탭 이름마다 [작은 제목, 목록]
  likes: {
    '캐릭터': [['', ['캐릭터 1', '캐릭터 2', '캐릭터 3']]],
    '작품': [['소설', ['작품 1', '작품 2']], ['만화', ['작품 3', '작품 4']]],
    '음악': [['', ['가수 1', '가수 2']]],
  },

  // 주의
  notice: [
    ['취향', ['취향 1', '취향 2']],
    ['블락', ['항목 1', '항목 2']],
    ['안내', '한 문장으로 적어도 됩니다'],
  ],
};
