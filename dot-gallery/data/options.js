// =====================================================
// 고를 수 있는 것들. 줄을 더하거나 빼면 화면의 선택지도 바뀌어요
// =====================================================

// 머리·스카프·눈 색 : [이름, 보여 줄 색, 색상(0~360), 진하기 배수, 밝기 배수]. 색상이 없으면 원래 색
const HAIR = [['노랑', '#fadd88'], ['주황', '#ffb48a', 18, 1, .97], ['분홍', '#ffb3cc', 340, 1, 1.02], ['빨강', '#e0605a', 2, .85, .8], ['보라', '#c3a6ee', 265, .8, .98], ['하늘', '#9ccdf5', 206, 1, .98], ['민트', '#97dcc0', 158, .65, .96], ['갈색', '#a9775a', 22, .45, .66], ['검정', '#55505f', 260, .12, .46], ['은색', '#dcdde6', 235, .2, 1.03]];
const SCARF = [['빨강', '#da5247'], ['분홍', '#f08bb0', 338, 1, 1.28], ['노랑', '#f0be4a', 42, 1.1, 1.08], ['초록', '#5fb37c', 142, .5, .9], ['파랑', '#5b8fe0', 216, 1, 1.12], ['보라', '#9a72d8', 264, .85, 1.1], ['검정', '#4a4650', 260, .1, .55]];
const EYES = [['회색', '#8c88a8'], ['파랑', '#6da0e8', 214, 5, 1.05], ['초록', '#6cbf8c', 145, 3, .98], ['분홍', '#e88bb0', 336, 5, 1.12], ['주황', '#e8a052', 30, 5, 1], ['보라', '#a884e0', 264, 4.5, 1.08]];
const BACK = ['#ffffff', '#ffe3ea', '#ffd3dc', '#fff0c2', '#dff3d8', '#cfeaf8', '#dcd8f8', '#e9e4e0', '#4b4657'];

// 티켓 색. 끝쪽과 글자 색은 여기에 맞춰 저절로 정해져요
const COLORS = ['#ffc2d1', '#ffcdb2', '#ffe08f', '#cdeaa8', '#b0e6d2', '#b8e2f8', '#bccbfa', '#d8c5f8', '#e6ddd4', '#d5d8e0', '#8a4b5c', '#3d4a6b', '#3a3640'];

// 티켓 무늬 : (가로, 세로) 자리에 무늬가 있으면 true
const icon = (rows, w, h) => (x, y) => { const r = y / h | 0, c = (x + (r % 2) * (w >> 1)) % w; return rows[y % h]?.[c] === '#'; };
const PATTERNS = {
  none: ['민무늬', () => false],
  dot: ['땡땡이', icon(['', '', '.##', '####', '####', '.##'], 14, 9)],
  check: ['체크', (x, y) => (x >> 3) + (y >> 3) & 1],
  stripe: ['줄무늬', (x, y) => (x + y) % 14 < 6],
  grid: ['모눈', (x, y) => x % 10 === 0 || y % 10 === 3],
  heart: ['하트', icon(['', '', '.##.##', '#######', '#######', '.#####', '..###', '...#'], 20, 12)],
  star: ['별', icon(['', '...#', '...#', '.#####', '..###', '..#.#'], 18, 11)],
  flower: ['꽃', icon(['', '..##', '.#..#', '#.##.#', '#.##.#', '.#..#', '..##'], 20, 12)],
};

// 스티커 도트. 글자마다 색이 정해져 있고 "." 은 빈칸
const INKS = { k: '#5a3a46', w: '#ffffff', p: '#ff9dbb', d: '#e5638d', l: '#ffd3e0', y: '#ffd45e', o: '#f3a13c', c: '#fff3c4', b: '#8cc8f5', n: '#4f8fd6', s: '#dff2ff', g: '#86c97a', e: '#4f9a58', r: '#e8505b', m: '#a5744f', v: '#b79af0' };
const STICKERS = {
  heart: ['하트', `
..kkkk...kkkk..
.kppppk.kppppk.
kplwpppkppppppk
kpwwpppppppppdk
kplppppppppppdk
kppppppppppppdk
.kpppppppppddk.
..kpppppppddk..
...kpppppddk...
....kpppddk....
.....kpddk.....
......kdk......
.......k.......`],
  star: ['별', `
.......k.......
......kyk......
......kyk......
.....kyyyk.....
kkkkkkyyykkkkkk
kycyyyyyyyyyyok
.kycyyyyyyyyok.
..kyyyyyyyyok..
...kyyyyyyok...
...kyyyyyyok...
..kyyyyoyyyok..
..kyyookkooyk..
.kyookk..kkook.
.kkk........kk.`],
  spark: ['반짝이', `
......w......
.....wyw.....
.....wyw.....
....wyyyw....
...wyyyyyw...
.wwyyycyyyww.
wyyyyccyyyyyw
.wwyyycyyyww.
...wyyyyyw...
....wyyyw....
.....wyw.....
.....wyw.....
......w......`],
  bow: ['리본', `
.kkk.........kkk.
kpppkk.....kkpppk
kplpppkkkkkppplpk
kpplpppkpdkpplppk
kpppppdkpdkdppppk
kpppppdkpdkdppppk
kppppdkkkkkkdpppk
kpppkkpdkdpkkpppk
.kkkkppdkdppkkkk.
...kppdk.kdppk...
...kppk...kppk...
....kk.....kk....`],
  crown: ['왕관', `
.......k.......
......kyk......
.k...kycyk...k.
kyk..kyyyk..kyk
kyyk.kyyyk.kyyk
kycyykyyykyyyok
kyyyyyyyyyyyyok
kyypyyybyyypyok
kyyyyyyyyyyyyok
kooooooooooooook
.kkkkkkkkkkkkk.`],
  flower: ['꽃', `
....kkk.kkk....
...klllklllk...
...kllllpllk...
.kkkllppllkkk..
klllklpyplklllk
kllllyyyyyllllk
klllppyoyppllkk
.kkllyyyyyllkk.
.klllllpllllk..
.klllkklkklllk.
..kkkkllkkkkk..
.....klllk.....
......kkk......`],
  paw: ['발바닥', `
....kk...kk....
...kwwk.kwwk...
...kwwk.kwwk...
.kkkwwk.kwwkkk.
kwwkkk...kkkwwk
kwwk.kkkkk.kwwk
.kk.kpppppk.kk.
...kpppppppk...
..kppppppppdk..
..kpppppppddk..
..kpppkkkpddk..
...kkk...kkk...`],
  cherry: ['체리', `
.........eee...
.......eegggee.
......eegggggee
.....ek.eegggee
....ek.k..eee..
...ek..ek......
..kek..kekk....
.krrrkkrrrrk...
krwrrkrwrrrrk..
krrrrkrrrrrrk..
krrrrkrrrrrrk..
.krrkkrrrrrrk..
..kk..krrrrk...
.......kkkk....`],
  cat: ['고양이', `
.kk.......kk.
kyyk.....kyyk
kypykkkkkypyk
kyyyyoyoyyyyk
kyyyyyyyyyyyk
kyykyyyyykyyk
kyykyyyyykyyk
kypyykykyypyk
kyyyyykyyyyyk
.kyyyyyyyyyk.
..kkkkkkkkk..`],
  cloud: ['구름', `
......kkkk......
.....kwwwwk.....
..kkkwwwwwwkk...
.kwwwwwwwwwwwk..
kwwwwwwwwwwwwwk.
kwwwwwwwwwwwwwwk
kswwwwwwwwwwwwsk
.kssssssssssssk.
..kkkkkkkkkkkk..`],
  moon: ['달', `
....kkkkk...
..kkyyykk...
.kyyyokk....
.kycyok.....
kyycyk......
kyyyyk......
kyyyyk.....k
kyyyyyk...kk
.kyyyyykkkyk
.kyyyyyyyyok
..kkyyyyook.
....kkkkkk..`],
  note: ['음표', `
.....kkkkkkk
.....kvvvvvk
.....kvvvvvk
.....kvkkkvk
.....kvk.kvk
.....kvk.kvk
.....kvk.kvk
..kkkkvkkkvk
.kvvvvkvvvvk
kvwvvvkwvvvk
kvvvvkvvvvk.
.kkkk.kkkk..`],
  cake: ['케이크', `
.......r.......
......krk......
.....krrrk.....
....kkrrrkk....
..kkwwwwwwwkk..
.kwwwwwwwwwwwk.
.kwpwwpwwwpwwk.
.kppppppppppdk.
.kccccccccccok.
.kppppppppppdk.
.kccccccccccok.
.kkkkkkkkkkkkk.`],
  clover: ['클로버', `
...kkk.kkk...
..kgggkgggk..
.kgggggggggk.
.kggggggeggk.
..kggggegggk.
.kkgggeggkk..
kggggeeggggk.
kgggegkeggggk
kgggggkkggggk
.kgggk.kgggk.
..kkkekkkkk..
.....eek.....
......eek....`],
};
