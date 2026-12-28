// PROTOTYPE - NOT FOR PRODUCTION
// 장승골 (MAP-REGION-001, JANGSEUNG-DEV-001). 땅·사람·무리는 게임이 바로 읽고(region), 퀘스트·이야기·부탁·가게도 읽는다(3단계). 새 요괴 셋과 괴오공의 이름·수치도 여기 있다(4단계). 조절 값은 config.js에 있다.
// 자리는 모두 이 지역만의 칸 좌표다: 왼쪽 위가 (0, 0), 크기 146×102.
// 경험치는 xpF로 적는다: 그 레벨(lv)에서 다음 레벨까지 필요한 경험치의 몇 배인가. 경험치 표가 바뀌어도 그대로 맞는다.
(() => {
  const T = { GRASS: 0, PATH: 1, DIRT: 2, WATER: 3, TREE: 4, WALL: 5, HOUSE: 6, FENCE: 7, STONE: 8, ROCK: 9, BOARD: 11, WELL: 12, TENT: 13, ROPE: 14 }; // index.html의 TL과 같은 번호
  const W = 146, H = 102, OLD = { x0: 100, y0: 27, x1: 124, y1: 47 }; // 옛 지네 굴 자리(울타리와 바위 벽까지): 이제는 문 앞 마당이다
  // 보스 방 (BOSS-ROOM-001): 지네 굴은 지도 동쪽 끝 너머의 큰 방이다. 옛 자리 가운데의 문 바위를 돌아 남쪽 문으로 들어간다 (boss-room.js)
  const { FW, LAIR, ROOM, mv, zoneOf: roomZone } = BROOM_PLAN.plan(W, OLD, { zone: '지네 굴', gate: '지네 굴 문', yard: '지네 굴 어귀', art: 'ogong-door', y0: 24, north: true });
  BROOM_PLAN.dress(ROOM, 'ogong', ['husk', 'bones', 'tools', 'fallen']); ROOM.look = 'ogong';
  const inR = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;

  const zoneOf = (x, y) => YARD.inside(x, y) ? '장승골' : roomZone(x, y) || (y < 50 ? (x < 76 ? '솔숲' : '옛 광산') : (x < 60 ? '숯가마 골' : '장승 고개'));

  // 큰길: [x0, y0, x1, y1] 폭 2칸. 마을 문 넷에서 나와 네 땅을 고리로 잇는다 (막다른 길로 되돌아오지 않게)
  const ROADS = [
    [60, 58, 61, 80], [60, 79, 145, 80],     // 남문 → 장승 고개 → 저잣거리로 가는 동쪽 끝
    [60, 19, 61, 37], [60, 19, 135, 20],     // 북문 → 옛 광산
    [134, 19, 135, 80],                      // 광산 동쪽 → 장승 고개 (고리)
    [111, 21, 112, 27],                      // 광산 큰길 → 지네 굴 금줄
    [19, 48, 47, 49], [19, 19, 20, 80], [19, 19, 61, 20], // 서문 → 솔숲 고리
    [19, 79, 61, 80],                        // 숯가마 골 → 장승 고개 (고리)
    [73, 48, 92, 49], [91, 48, 92, 80],      // 동문 → 고개 가운데로 가는 지름길
  ];
  // art: 새로 그린 집의 생김새 (towns-art.js). 산에서 나는 나무로 지은 귀틀집에 굴피를 얹었다. 역참만 초가다
  const HOUSES = [
    { x: 44, y: 37, w: 5, h: 3, roof: 'straw', name: '심마니 집', kind: 'herb', art: { roof: 'gulpi', wall: 'log', deco: ['herbs', 'smoke'] } },
    { x: 68, y: 34, w: 6, h: 3, roof: 'tile', name: '장승 공방', kind: 'carver', art: { roof: 'gulpi', wall: 'plank', deco: ['open'] } },
    { x: 44, y: 54, w: 5, h: 3, roof: 'straw', name: '무당집', kind: 'shrine', art: { roof: 'gulpi', wall: 'mud', deco: ['white', 'flags'] } },
    { x: 71, y: 54, w: 5, h: 3, roof: 'tile', name: '역참', kind: 'post', art: { roof: 'thatch', wall: 'mud', deco: ['post'] } },
    { x: 54, y: 33, w: 3, h: 3, roof: 'straw', name: '착호갑사 집', art: { roof: 'gulpi', wall: 'log', deco: ['hide'] } },
  ];
  // 마을 터 (makeTown은 towns.js). 비탈 숲길을 따라 층층이 앉은 마을: 길목마다 큰 장승과 솟대가 서고, 가운데 당산나무가 있다
  const YARD = makeTown({ box: [40, 31, 80, 68], land: 'forest', style: 0, houses: HOUSES,
    roads: [{ at: [[61, 70], [61, 65], [65, 59.4], [66, 53], [61.4, 48], [54, 45], [52, 41], [56, 38.4], [61, 35], [61, 29]], w: 1.15 }, { at: [[38, 49], [46, 48.4], [54, 45]], w: 1.1 }, { at: [[66, 53], [72, 50], [77, 49], [82, 49]], w: 1.1 },
      { at: [[61, 35], [65, 39.4], [70, 40.4]], w: 0.8 }, { at: [[50.6, 47], [50.4, 53], [49.6, 58]], w: 0.8 }, { at: [[48, 45], [48, 48.4]], w: 0.9 }, { at: [[62.6, 62.4], [68, 64.2], [73, 64], [73, 61.4]], w: 0.9 }],
    dirt: [[46.6, 42, 4, 2], [71, 39.4, 5.4, 2.6], [46.8, 58.6, 4.4, 2.2], [73.4, 58.8, 4, 1.9], [55.6, 37.2, 2.8, 1.5], [57.4, 59.6, 3.4, 1.6]],
    yards: [[0, 'brush', [41, 35, 51, 45], [[47, 45], [48, 45]]], [3, 'brush', [69, 52, 78, 61], [[72, 61], [73, 61]]]],
    open: [[1, [66, 37, 76, 42]], [2, [42, 57, 51, 61]], [4, [53, 36, 58, 38]]], walls: [['stone', 43, 51, 49, 51], ['stone', 65, 44, 79, 44]],
    marks: [['dangsan', 0, 57, 59.4, 2.8, 1], ['cairn', 0, 53.4, 61.6, 2, 0.8], ['jangseung', 0, 58.6, 65.6, 1.3, 0.6], ['jangseung', 1, 63.4, 65.6, 1.3, 0.6], ['jangseung', 1, 58.8, 34.8, 1.3, 0.6], ['jangseung', 0, 63.2, 34.8, 1.3, 0.6], ['jangseung', 0, 41.2, 51.4, 1.3, 0.6], ['jangseung', 1, 78.4, 47.2, 1.3, 0.6],
      ['sotdae', 0, 57, 67, 0.4, 0.3], ['sotdae', 0, 65, 67, 0.4, 0.3], ['sotdae', 0, 43, 60.8, 0.4, 0.3], ['cairn', 0, 76.6, 47, 2, 0.8], ['jars', 0, 43, 42.6, 1.7, 0.5]],
    props: [['herbs', 48.6, 42.4], ['wood', 49.4, 41, 1, 0.3], ['totem', 74.6, 39.4, 0.5, 0.3], ['totem', 75.6, 39.8, 0.5, 0.3], ['totem', 76.6, 40.2, 0.5, 0.3], ['logs', 75.6, 42.4, 1.9, 0.5], ['logs', 67.4, 42.6, 1.9, 0.5], ['wood', 66.6, 37.6, 1, 0.3], ['altar', 48.6, 59.8, 0.8, 0.35], ['candles', 45.4, 60.8, 0.5, 0.25],
      ['horse', 75.8, 58.8, 1.5, 0.35], ['trough', 76, 60, 1.2, 0.3], ['haystack', 71.2, 59.8, 1.3, 0.4], ['spears', 58, 36.8, 1, 0.3], ['wood', 53, 37.4, 0.9, 0.3], ['hen', 46, 44]],
    grove: ['songpine', 'songpine', 'oak'], thick: (x, y) => { const e = Math.min(x - 39, 81 - x, y - 30, 69 - y); return e < 5 ? 0.42 : 0.24; }, clear: [[66, 47], [53, 50], [62, 50], [71, 41], [73, 42], [69, 42], [47, 50], [45, 50]] });
  const BOARD = [66, 47], WELL = [53, 50], START = [63, 50.6], EXIT = { at: [144.5, 79.5], to: '저잣거리' };
  // kind는 그림 이름이다 (심마니·장승장이·착호갑사는 npc13.js, 역참 포졸은 저잣거리 포졸과 같은 그림)
  const NPCS = [
    { id: 'simmani', name: '심마니', kind: 'simmani', at: [46.6, 43], face: 1 },
    { id: 'jangin', name: '장승장이', kind: 'jangin', at: [70.4, 39.8], face: -1 },
    { id: 'gapsa', name: '착호갑사', kind: 'gapsa', at: [55.8, 37.4], face: 1 },
    { id: 'post', name: '역참 포졸', kind: 'pojol', at: [73.6, 58.8], face: -1 },
  ];
  const HEALER = [46.6, 58.6];

  // 명소 여덟. k: cairn 돌무더기 · pond 못 · ruin 무너진 담 (저잣거리와 같은 그리기) · kiln 숯가마 · posts 장승 무리 (새로 그림)
  const SIGHTS = [
    { n: '벙거지 장승 무리', x: 76, y: 74, k: 'posts' }, { n: '고개 돌무더기', x: 118, y: 86, k: 'cairn' },
    { n: '늙은 소나무 샘', x: 34, y: 13, k: 'pond' }, { n: '산신각 터', x: 9, y: 34, k: 'ruin' },
    { n: '큰 숯가마', x: 26, y: 64, k: 'kiln' }, { n: '숯막 자리', x: 42, y: 90, k: 'ruin' },
    { n: '무너진 갱도', x: 88, y: 12, k: 'ruin' }, { n: '녹물 웅덩이', x: 128, y: 42, k: 'pond' },
  ];
  // 큰길가에 선 장승. 이야기가 끝나기 전에는 moving_every 초마다 하나가 다음 자리로 옮겨 선다 (지역 사건 '움직이는 장승')
  const POSTS = [[57, 71], [70, 77], [98, 77], [112, 82], [132, 68], [94, 60], [84, 46], [132, 32], [124, 17], [100, 17], [78, 22], [63, 28], [46, 17], [22, 30], [22, 46], [17, 58], [22, 72], [34, 77], [52, 77]];
  const BITS = [[84, 72], [104, 90], [122, 74]];                       // 이야기 1: 갉아 먹힌 장승 조각 (장승 고개)
  const SAMS = [[12, 14], [30, 32], [42, 8], [66, 10], [8, 44]];       // 심마니 부탁 1: 산삼 (솔숲). 셋만 찾으면 된다
  const LAIR_POSTS = [[105.5, 32.5], [118.5, 32.5], [105.5, 41.5], [118.5, 41.5]].map(([x, y]) => mv(x, y)); // 지네 굴 안의 장승 넷

  // 장승골에서만 하는 놀이 다섯(kind: raise·lamp·kiln·rock·follow)이 쓰는 자리. 진행은 index.html의 workUpdate
  const WORK = {
    raise: { from: [[84, 67], [113, 91], [129, 60]], to: [[70, 72], [98, 87], [117, 72]] },   // 쓰러진 장승 → 빈 구덩이
    lamp: [[34, 30], [48, 24], [40, 12], [13, 26]],                                           // 솔숲 길목의 등불
    kiln: { at: [26, 66.4], wood: [[20.5, 66], [31.5, 67]] },                                 // 큰 숯가마 아궁이와 장작더미
    rock: [[86, 24], [98, 27], [121, 14]],                                                    // 갱도를 막은 바위
    follow: { from: [70, 77], to: [112, 25] },                                                // 걸어가는 장승: 고개 → 지네 굴 앞
  };
  const WORK_AT = [...WORK.raise.from, ...WORK.raise.to, ...WORK.lamp, ...WORK.kiln.wood, ...WORK.rock, WORK.follow.to].map(p => p.map(Math.floor));

  function build(G, hash) { // 칸 지도 G(W×H)를 채운다. hash(x, y)는 게임의 것을 그대로 받는다
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < FW && y < H) G[y * FW + x] = c; }, get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.TREE : G[y * FW + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) set(x, y, T.TREE);
      else if (y < 50 && x === 76) set(x, y, T.ROCK);                    // 솔숲 | 옛 광산
      else if (y === 50) set(x, y, x < 76 ? T.TREE : T.ROCK);            // 북쪽 땅 | 남쪽 땅
      else if (y > 50 && x === 59) set(x, y, T.TREE);                    // 숯가마 골 | 장승 고개
    }
    for (let y = OLD.y0; y <= OLD.y1; y++) for (let x = OLD.x0; x <= OLD.x1; x++) { // 지네 굴 어귀: 모서리가 둥근 바위 마당
      const dx = (x - 112) / 11.6, dy = (y - 37) / 9.6; set(x, y, dx ** 4 + dy ** 4 < 1 ? T.DIRT : T.ROCK); }
    for (const [a, b, c, d] of ROADS) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) set(x, y, T.PATH);
    for (let x = 111; x <= 112; x++) set(x, 27, T.ROPE);
    BROOM.carve(set, ROOM, H, T); BROOM.rock(set, ROOM, T);
    YARD.place(set);
    for (const h of HOUSES) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) set(x, y, T.HOUSE);
    set(BOARD[0], BOARD[1], T.BOARD); set(WELL[0], WELL[1], T.WELL);
    for (const S of SIGHTS) for (let y = S.y - 4; y <= S.y + 4; y++) for (let x = S.x - 4; x <= S.x + 4; x++) {
      const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy * 1.2);
      if (S.k === 'cairn') { if (d >= 2.2 && d < 3 && !(dy > 0 && Math.abs(dx) <= 1)) set(x, y, T.ROCK); else if (d < 1.6) set(x, y, T.STONE); }
      else if (S.k === 'pond') { if ((dx / 2.6) ** 2 + (dy / 1.8) ** 2 < 1) set(x, y, T.WATER); }
      else if (S.k === 'ruin') { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 2) set(x, y, (Math.abs(dx) === 3 || Math.abs(dy) === 2) && hash(x, y + 9) < 0.7 && !(dy === 2 && Math.abs(dx) <= 1) ? T.WALL : T.STONE); }
      else if (S.k === 'kiln') { if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) set(x, y, T.HOUSE); else if (Math.abs(dx) <= 3 && Math.abs(dy) <= 2) set(x, y, T.DIRT); }
      else if (S.k === 'posts') { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 1) set(x, y, dy === 0 && Math.abs(dx) !== 1 && Math.abs(dx) !== 3 ? T.HOUSE : T.DIRT); } // 장승 셋이 선 칸은 막힌다
    }
    const clear = [...PACKS.map(p => [p[4], p[5]]), ...POSTS, ...BITS, ...SAMS, ...WORK_AT, ...SIGHTS.flatMap(S => [[S.x, S.y], [S.x - 3, S.y - 3], [S.x + 3, S.y - 3], [S.x - 3, S.y + 3], [S.x + 3, S.y + 3]])];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (get(x, y) !== T.GRASS || clear.some(([a, b]) => Math.abs(a - x) <= 2 && Math.abs(b - y) <= 2)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => get(x + dx, y + dy) === T.PATH)) continue;
      const z = zoneOf(x, y), h = hash(x + 500, y + 300);
      if (x > 34 && x < 86 && y > 25 && y < 75 && h < 0.04) continue; // 마을 둘레에는 잔돌을 두지 않는다 (마을 땅과 사냥터 땅이 섞이는 자리)
      if (z === '솔숲') { if (h < 0.17) set(x, y, T.TREE); }
      else if (z === '옛 광산') { if (h < 0.12) set(x, y, T.ROCK); else if (h < 0.14) set(x, y, T.TREE); }
      else if (z === '숯가마 골') { if (h < 0.05) set(x, y, T.ROCK); else if (h < 0.11) set(x, y, T.TREE); }
      else if (z === '장승 고개') { if (h < 0.04) set(x, y, T.ROCK); else if (h < 0.10) set(x, y, T.TREE); }
    }
    return G;
  }

  // 새 요괴 셋. 형식은 config.js의 YOKAI와 같다. 수치는 비슷한 레벨의 장산범·독각귀·영노에 맞춘 시작 값
  const YOKAI = {
    geuseun: { name: '그슨대', type: '나무', hp: 165, atk: 17, speed: 78, range: 64, cd: 1.6, xp: 37, gold: 12, px: 3, grow: true,
      basic: '그림자 손', heavy: { name: '그림자 짓누르기', shape: 'leap', r: 100, mult: 2.1 } },
    inmyeon: { name: '인면조', type: '나무', hp: 140, atk: 16, speed: 100, range: 240, cd: 1.6, xp: 36, gold: 12, px: 3, ranged: true, fly: true,
      basic: '깃털 쏘기', heavy: { name: '깃털 바람', shape: 'line', len: 300, width: 80, mult: 1.8 } },
    samjok: { name: '삼족구', type: '불', hp: 175, atk: 18, speed: 140, range: 60, cd: 1.3, xp: 40, gold: 13, px: 3, hitrun: true,
      basic: '불 물기', heavy: { name: '세 발 덮치기', shape: 'leap', r: 88, mult: 2.0 } },
    ...window.VILLAGE_FOES.jangseung.YOKAI, // foes-villages.js
  };
  const EVOLVE = {
    geuseun: { name: '하늘 닿은 그슨대', skill: '그림자 짓누르기', shape: 'ring', r: 130, at: 'target', stun: true },
    inmyeon: { name: '천추 인면조', skill: '깃털비', shape: 'ring', r: 125, at: 'target' }, // 천추: 고구려 덕흥리 무덤 벽화에 적힌 사람 얼굴 새의 이름
    samjok: { name: '불갈기 삼족구', skill: '세 발 덮치기', shape: 'leap', r: 95, at: 'target', mult: 1.3 },
    ...window.VILLAGE_FOES.jangseung.EVOLVE, // foes-villages.js
  };
  const BOSS = { key: 'ogong', name: '괴오공', type: '나무', lv: 12, xpF: 0.24, gold: 500, at: mv(112, 34),
    phases: ['', '괴오공이 독을 뿜는다! 웅덩이를 밟지 마세요', '괴오공이 땅속을 헤집는다! 장승 옆으로 꾀어내세요'],
    // from: 몇 단계부터. 모양은 지금 보스들이 쓰는 예고 모양만 쓴다 (front·line·circle)
    attacks: [
      { name: '독니 물기', from: 1, shape: 'front', r: 150, dur: 1.1, mult: 1.9, when: '대상이 230px 안' },
      { name: '백 개의 발', from: 1, shape: 'line', len: 620, width: 110, dur: 1.25, mult: 1.7, when: '간격마다. 줄 끝까지 몸통이 훑고 지나간다' },
      { name: '땅파기', from: 1, shape: 'circle', r: 115, dur: 'ogong_dive_time', mult: 2.0, when: '대상 발밑. 장승 옆에서 솟으면 나무에 걸려 멈춘다' },
      { name: '독 웅덩이', from: 2, shape: 'circle', r: 80, dur: 1.2, mult: 0.5, when: '사람마다 발밑에 하나. 남아 있는 동안 밟으면 0.5초마다 피해' },
      { name: '잇달아 땅파기', from: 3, shape: 'circle', r: 115, dur: 'chain_tele', mult: 2.0, when: 'ogong_dive_n번. 한 번이라도 장승에 걸리면 끊긴다' },
    ] };

  // 게시판 퀘스트 열하나. 저잣거리 퀘스트와 따로 차례로 진행된다
  const QUESTS = [
    { id: 'inmyeon1', title: '사람 얼굴을 한 새', lv: 8, text: '장승 고개에서 인면조 한 마리를 봉인하세요', kind: 'seal', target: 'inmyeon', n: 1, at: [98, 70], xpF: 0.15, gold: 80, seals: 3 },
    { id: 'jpass9', title: '고갯마루 지키기', lv: 8, text: '장승 고개의 요괴를 9마리 물리치세요', kind: 'kill', zone: '장승 고개', n: 9, at: [100, 80], xpF: 0.15, gold: 90, potions: 3 },
    { id: 'raise3', title: '장승 다시 세우기', lv: 9, text: '쓰러진 장승 셋을 메어다 빈 구덩이에 세우세요', kind: 'raise', n: 3, at: WORK.raise.from[0], xpF: 0.10, gold: 100, ward: true },
    { id: 'geuseun1', title: '올려다보면 커지는 것', lv: 9, text: '솔숲에서 그슨대 한 마리를 봉인하세요', kind: 'seal', target: 'geuseun', n: 1, at: [34, 20], xpF: 0.16, gold: 100, gear: 2 },
    { id: 'lamp4', title: '솔숲에 등불 켜기', lv: 9, text: '등불 넷을 켜고, 몰려온 그슨대를 불빛 안에서 물리치세요', kind: 'lamp', n: 4, at: WORK.lamp[0], xpF: 0.11, gold: 110, seals: 3 },
    { id: 'kiln90', title: '숯가마 불 지키기', lv: 10, text: '장작을 넣으며 큰 숯가마의 불을 끝까지 지키세요', kind: 'kiln', n: 1, at: WORK.kiln.at, xpF: 0.11, gold: 130, potions: 3 },
    { id: 'samjokboss', title: '꺼지지 않는 숯가마', lv: 10, text: '숯가마 골의 삼족구 우두머리 물리치기', kind: 'boss', target: 'samjok', n: 1, at: [7, 70], xpF: 0.17, gold: 120, seals: 3 },
    { id: 'mine10', title: '외다리 광부들', lv: 12, text: '옛 광산의 요괴를 10마리 물리치세요', kind: 'kill', zone: '옛 광산', n: 10, at: [110, 20], xpF: 0.18, gold: 150, gear: 2 },
    { id: 'rock3', title: '막힌 갱도 뚫기', lv: 12, text: '독각귀가 바위 셋을 내리찍게 꾀어내세요', kind: 'rock', n: 3, at: WORK.rock[0], xpF: 0.12, gold: 150, gear: 2 },
    { id: 'follow1', title: '걸어가는 장승 뒤따르기', lv: 12, text: '밤길을 걷는 장승을 들키지 않게 뒤따르세요', kind: 'follow', n: 1, at: WORK.follow.from, xpF: 0.12, gold: 150, potions: 3 },
    { id: 'ogong', title: '괴오공 토벌', lv: 12, text: '지네 굴의 괴오공 물리치기 (불이 잘 들어요)', kind: 'raid', boss: 'ogong', n: 1, at: [111.5, 26], xpF: 0, gold: 0 },
  ];

  // 이야기 네 마디. goal.kind 'bit'는 장승 조각 줍기 (저잣거리의 쇳조각과 같은 방식)
  const STORY = [
    { npc: 'jangin', title: '사라지는 장승', hint: '장승 고개에서 장승 조각을 주워 심마니에게 보이세요', goal: { kind: 'bit', n: 3 }, lines: [
      '저잣거리에서 온 사냥꾼이지요? 마침 잘 왔어요. 나는 이 마을에서 장승을 깎아요.',
      '밤마다 장승이 하나씩 없어져요. 아침에 가 보면 선 자리에 구덩이만 남아 있고요.',
      '고개에 부러진 조각이 흩어져 있대요. 세 개만 주워서 심마니 영감님께 보여 주세요. 산에서 나는 건 다 아시는 분이니까요.'] },
    { npc: 'simmani', title: '검게 탄 나무', hint: '옛 광산의 요괴를 물리치고 장승장이에게 돌아가세요', goal: { kind: 'kill', zone: '옛 광산', n: 8 }, reward: { potions: 3, gold: 60 }, lines: [
      '어디 보세. 허, 갉아 먹은 자리가 숯처럼 까맣구먼. 불에 탄 게 아니라 독에 삭은 게야.',
      '이만한 독을 품은 놈은 하나뿐일세. 백 년을 묵은 지네, 괴오공이지.',
      '지네는 어둡고 축축한 데를 좋아해. 문 닫은 광산이 딱 그런 데야. 자네가 한번 살펴보고 오게.'] },
    { npc: 'jangin', title: '걸어간 장승', hint: '지네 굴의 괴오공을 장승 옆으로 꾀어내 물리치세요', goal: { kind: 'boss', key: 'ogong' }, open: 'lair', lines: [
      '광산에서 장승을 봤다고요? 그럼 도둑맞은 게 아니었네요.',
      '제 발로 걸어간 거예요. 마을을 지키라고 깎았더니, 정말로 지키러 간 거예요.',
      '굴 앞의 금줄은 내가 풀어 줄게요. 넷은 아직 굴 안에 버티고 서 있을 거예요.',
      '지네가 땅에서 솟을 때 장승 옆에 서 있어 봐요. 나무에 이빨이 박히면 한동안 못 움직일 테니까요.'] },
    { npc: 'jangin', title: '다시 선 장승', hint: '', goal: null, end: true, reward: { gold: 400, gear: 3, xpF: 0.15 }, lines: [
      '오늘 아침에 고개에 나가 봤어요. 장승이 전부 제자리에 서 있더라고요. 흙 묻은 채로요.',
      '이가 나간 데는 내가 새로 깎아 줄 거예요. 이번엔 웃는 얼굴로요.',
      '이건 마을에서 드리는 거예요. 고개를 넘을 때 장승이 고개를 끄덕이거든, 인사 한번 해 주세요.'] },
  ];

  // 부탁 여덟. goal.kind 'sam'은 솔숲의 산삼 찾기
  const ERRANDS = {
    simmani: { name: '심마니', hello: '산에서 난 것은 거짓말을 안 해. 뭘 줄까?', ask: '어떻게 할 텐가?', shop: ['sam', 'charm'], steps: [
      { title: '심 봤다', lv: 8, lines: ['젊은이, 눈 좋은가? 나는 이제 산삼 잎이 가물가물해.', '솔숲에서 붉은 열매가 반짝이는 산삼을 3뿌리만 찾아 주게. 뿌리 안 다치게 살살.'],
        goal: { kind: 'sam', n: 3 }, hint: '솔숲에서 산삼 3뿌리', done: '심 봤다! 허허, 이 소리를 얼마 만에 해 보는지.', reward: { gold: 100, xpF: 0.12, potions: 2 } },
      { title: '키 크는 그림자', lv: 9, lines: ['솔숲에서 시커먼 것이 앞을 막거든 올려다보지 말게. 볼수록 커지는 그슨대야.', '놈들 때문에 약초꾼들이 산에를 못 가. 그슨대 5마리만 쫓아 주게.'],
        goal: { kind: 'kind', k: 'geuseun', n: 5 }, hint: '그슨대 5마리', done: '산길이 훤해졌어. 고개 들고 다녀도 되겠구먼.', reward: { gold: 120, xpF: 0.12 } },
      { title: '다리 셋 달린 개', lv: 10, lines: ['숯가마 골의 붉은 개를 봤나? 다리가 셋이라고 얕보면 안 되네. 한 번 물고 저만치 달아나거든.', '자네한테 여우 냄새가 배어서 더 사납게 굴 게야. 삼족구 5마리만 부탁하네.'],
        goal: { kind: 'kind', k: 'samjok', n: 5 }, hint: '삼족구 5마리', done: '이제 숯장수들이 다시 불을 때겠구먼. 겨울나기는 됐네.', reward: { gold: 140, xpF: 0.12, seals: 4 } },
      { title: '백 년 묵은 산삼', lv: 11, lines: ['자네 덕에 산에 다니다가 귀한 걸 캤네. 백 년은 묵은 산삼이야.', '반은 자네 몫일세. 어떻게 할 텐가?'],
        choice: [
          { name: '그 자리에서 달여 마신다', desc: '보상: 재주 한 점 더', reply: '쓰지? 쓴 게 몸에 좋은 게야. 허허.', reward: { talent: 1, xpF: 0.12 } },
          { name: '저잣거리에 내다 판다', desc: '보상: 엽전 500', reply: '값은 내가 잘 받아 뒀네. 자, 세어 보게.', reward: { gold: 500, xpF: 0.12 } }] },
    ] },
    gapsa: { name: '착호갑사', steps: [
      { title: '고갯길 순찰', lv: 8, lines: ['착호갑사요. 본래 범을 잡으러 왔는데 요괴만 실컷 보고 있소.', '고개가 뚫려야 군량이 들어오오. 장승 고개의 요괴를 10마리 물리쳐 주시오.'],
        goal: { kind: 'kill', zone: '장승 고개', n: 10 }, hint: '장승 고개에서 요괴 10마리', done: '솜씨가 좋소. 갑사 시험을 봐도 되겠소.', reward: { gold: 110, xpF: 0.12 } },
      { title: '화살이 닿지 않는 새', lv: 9, lines: ['사람 얼굴을 한 새가 내 화살을 부리로 받아 도로 던졌소. 이런 망신이 없소.', '인면조 5마리를 떨어뜨려 주시오. 소문은 내지 말고.'],
        goal: { kind: 'kind', k: 'inmyeon', n: 5 }, hint: '인면조 5마리', done: '고맙소. 떨어진 깃털로 화살 깃을 새로 달았소.', reward: { gold: 130, xpF: 0.12, potions: 2 } },
      { title: '산 채로 묶는 법', lv: 10, lines: ['갑사는 활로 잡고, 그대는 부적으로 묶는다 들었소. 한번 보고 싶소.', '요괴를 4번 봉인해 보여 주시오.'],
        goal: { kind: 'seal', n: 4 }, hint: '요괴 4번 봉인', done: '활보다 조용하군. 나도 하나 배워 두어야겠소.', reward: { seals: 6, xpF: 0.12 } },
      { title: '광산의 외다리', lv: 12, lines: ['광산에서 쿵, 쿵 외발로 뛰는 소리가 밤새 나오. 독각귀가 떼로 들어앉았소.', '독각귀 6마리를 물리쳐 주시오. 이것만 끝나면 나도 발 뻗고 자겠소.'],
        goal: { kind: 'kind', k: 'dokgak', n: 6 }, hint: '독각귀 6마리', done: '오랜만에 단잠을 잤소. 이건 내 활과 함께 받은 상이오. 그대가 가지시오.', reward: { gold: 220, xpF: 0.18, gear: 3 } },
    ] },
  };
  const SMALLTALK = {
    simmani: ['산에서는 욕심내면 길을 잃는 법이야.', '붉은 열매가 보이거든 걸음을 멈추게.'],
    jangin: ['장승은 무섭게 깎아야 해요. 그래야 덜 외롭거든요.', '소나무는 결이 고와서 웃는 얼굴이 잘 나와요.'],
    gapsa: ['범은 등 뒤에서 오오. 요괴는 앞에서 오니 차라리 낫소.', '활시위는 비 오는 날 풀어 두시오.'],
    post: ['말은 튼튼합니다. 다녀오신 마을이면 어디든 모셔다 드립죠.', '귀환 부적은 넉넉히 챙기십시오.'],
  };

  // 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 칸 x, 칸 y]
  const PACKS = [
    ['장승 고개', null, ['inmyeon', 'inmyeon'], 8, 138, 86],
    ['장승 고개', null, ['jang'], 8, 131, 70],
    ['장승 고개', null, ['inmyeon', 'jang'], 8, 142, 61],
    ['장승 고개', null, ['jang', 'inmyeon'], 8, 126, 95],
    ['장승 고개', null, ['inmyeon', 'inmyeon'], 9, 84, 65],
    ['장승 고개', null, ['jang', 'jang'], 9, 115, 76],
    ['장승 고개', null, ['inmyeon', 'jang'], 9, 70, 83],
    ['장승 고개', null, ['jang', 'inmyeon', 'inmyeon'], 9, 122, 54],
    ['장승 고개', null, ['inmyeon', 'jang'], 9, 88, 59],
    ['장승 고개', 'jang', ['jang', 'inmyeon'], 10, 106, 96],
    ['장승 고개', null, ['jang', 'inmyeon'], 10, 63, 94],
    ['장승 고개', null, ['jang', 'jang'], 10, 101, 83],
    ['장승 고개', null, ['inmyeon', 'inmyeon'], 10, 107, 55],
    ['장승 고개', null, ['jang', 'inmyeon'], 10, 97, 70],
    ['장승 고개', 'inmyeon', ['inmyeon', 'jang'], 11, 88, 96],
    ['솔숲', null, ['geuseun', 'geuseun'], 9, 68, 26],
    ['솔숲', null, ['dongja'], 9, 37, 36],
    ['솔숲', null, ['geuseun', 'dongja'], 9, 46, 26],
    ['솔숲', null, ['dongja', 'geuseun'], 9, 57, 16],
    ['솔숲', null, ['geuseun', 'geuseun'], 10, 70, 14],
    ['솔숲', null, ['dongja', 'dongja'], 10, 28, 25],
    ['솔숲', null, ['dongja', 'geuseun'], 10, 57, 3],
    ['솔숲', null, ['geuseun', 'dongja'], 10, 15, 44],
    ['솔숲', null, ['dongja', 'geuseun'], 10, 44, 4],
    ['솔숲', null, ['dongja', 'dongja'], 10, 15, 30],
    ['솔숲', 'geuseun', ['geuseun', 'dongja'], 11, 19, 16],
    ['솔숲', 'dongja', ['dongja', 'geuseun'], 11, 3, 40],
    ['솔숲', null, ['geuseun', 'dongja'], 11, 5, 20],
    ['솔숲', null, ['dongja', 'geuseun'], 11, 4, 4],
    ['숯가마 골', null, ['samjok', 'samjok'], 10, 54, 73],
    ['숯가마 골', null, ['duduri'], 10, 35, 60],
    ['숯가마 골', null, ['samjok', 'duduri'], 10, 50, 75],
    ['숯가마 골', null, ['duduri', 'samjok'], 10, 38, 70],
    ['숯가마 골', null, ['samjok', 'samjok'], 10, 27, 53],
    ['숯가마 골', null, ['samjok', 'samjok'], 11, 48, 88],
    ['숯가마 골', null, ['duduri', 'duduri'], 11, 36, 84],
    ['숯가마 골', null, ['duduri', 'samjok'], 11, 26, 75],
    ['숯가마 골', null, ['samjok', 'duduri'], 11, 15, 58],
    ['숯가마 골', null, ['samjok', 'duduri'], 11, 40, 97],
    ['숯가마 골', null, ['samjok', 'samjok'], 11, 17, 83],
    ['숯가마 골', null, ['samjok', 'duduri'], 11, 4, 57],
    ['숯가마 골', null, ['duduri', 'samjok'], 11, 28, 95],
    ['숯가마 골', 'samjok', ['samjok', 'duduri'], 12, 7, 70],
    ['숯가마 골', 'duduri', ['duduri', 'samjok'], 12, 5, 83],
    ['숯가마 골', null, ['duduri', 'samjok'], 12, 13, 95],
    ['숯가마 골', null, ['samjok', 'duduri'], 12, 3, 93],
    ['옛 광산', null, ['dokgak'], 12, 86, 43],
    ['옛 광산', null, ['dokgak', 'geuseun'], 12, 82, 29],
    ['옛 광산', null, ['dokgak', 'dokgak'], 12, 93, 38],
    ['옛 광산', null, ['dokgak', 'inmyeon'], 12, 97, 13],
    ['옛 광산', null, ['dokgak', 'geuseun', 'geuseun'], 13, 88, 3],
    ['옛 광산', null, ['dokgak', 'dokgak'], 13, 107, 23],
    ['옛 광산', null, ['inmyeon', 'dokgak'], 13, 118, 10],
    ['옛 광산', null, ['dokgak', 'geuseun', 'geuseun'], 13, 127, 25],
    ['옛 광산', null, ['dokgak', 'inmyeon'], 13, 138, 46],
    ['옛 광산', 'dokgak', ['dokgak', 'geuseun'], 14, 141, 32],
    ['옛 광산', null, ['dokgak', 'dokgak'], 14, 137, 7],
  ];
  // 지역 틀(index.html의 REGIONS)이 바로 쓰는 모양. 사람 자리는 픽셀로 바꾼다
  const px = ([x, y]) => ({ x: x * 48, y: y * 48 });
  const region = { id: 'jangseung', town: '장승골', OX: 0, OY: 0, MW: FW, MH: H, ROOM, cave: (x, y) => x >= W, START: px(START), HOUSES, yard: YARD, BOARD, WELL, TENTS: [], HEALER: px(HEALER), NPCS: NPCS.map(n => ({ ...n, ...px(n.at) })), SIGHTS, HERB_SPOTS: [], BUL_PILES: [], PROPS: [], PACKS, bots: false, view: [60, 47], xpCap: 14,
    zoneOf, build, goalAt: { ogong: [112, 28, '지네 굴'], '옛 광산': [111, 20, '옛 광산'] }, safe: new Set(['장승골', '지네 굴', '지네 굴 어귀', '지네 굴 문']), ropes: [{ x: 112, y: 28 }],
    exits: [{ to: 'jeojat', hit: (x, y) => x >= 143.6 && y > 77 && y < 83, at: [-1.5, -8.5], tag: ['저잣거리 가는 길', 142, 77.2] }], dirt: new Set(['장승골', '지네 굴', '지네 굴 어귀', '지네 굴 문']),
    kinds: { '장승 고개': ['inmyeon', 'jang'], '솔숲': ['geuseun', 'dongja'], '숯가마 골': ['samjok', 'duduri'], '옛 광산': ['dokgak', 'geuseun'] }, zoneLv: { '장승 고개': 8, '솔숲': 9, '숯가마 골': 10, '옛 광산': 12 },
    box: { '장승골': [38, 29, 83, 71], '솔숲': [0, 0, 77, 51], '옛 광산': [75, 0, 146, 51], '지네 굴': ROOM.out, '지네 굴 어귀': [97, 24, 128, 50], '지네 굴 문': [97, 24, 128, 50], '숯가마 골': [0, 49, 61, 102], '장승 고개': [58, 49, 146, 102] } };
  window.REGION_JANGSEUNG = { region, id: 'jangseung', name: '장승골', lv: [8, 14], needs: 'won', w: W, h: H, T, TOWN: YARD.box, LAIR, ROADS, HOUSES, BOARD, WELL, START, EXIT, NPCS, HEALER, SIGHTS, POSTS, BITS, SAMS, LAIR_POSTS, WORK, zoneOf, build, YOKAI, EVOLVE, BOSS, QUESTS, STORY, ERRANDS, SMALLTALK, PACKS };
})();
