// PROTOTYPE - NOT FOR PRODUCTION
// 설피마을 (MAP-REGION-001, 설피마을 기획안). 땅·사람·무리는 게임이 바로 읽는다(region). 조절 값은 config.js에 있다.
// 자리는 모두 이 지역만의 칸 좌표다: 왼쪽 위가 (0, 0), 크기 146×102. 놀이는 play-seolpi.js, 보스 불개는 boss-bulgae.js.
(() => {
  const T = { GRASS: 0, PATH: 1, DIRT: 2, WATER: 3, TREE: 4, WALL: 5, HOUSE: 6, FENCE: 7, STONE: 8, ROCK: 9, BOARD: 11, WELL: 12, TENT: 13, ROPE: 14 }; // index.html의 TL과 같은 번호
  const W = 146, H = 102, OLD = { x0: 21, y0: 8, x1: 45, y1: 27 }, SPLIT = 46; // SPLIT: 북쪽 땅과 남쪽 땅을 가르는 바위 줄
  // 보스 방 (BOSS-ROOM-001): 해 삼킨 터는 지도 동쪽 끝 너머의 큰 방이다. 옛 자리(OLD)는 문 앞 마당으로 남고, 그 안의 문 바위에 난 문으로 들어간다 (boss-room.js)
  const { FW, LAIR, ROOM, mv, zoneOf: roomZone } = BROOM_PLAN.plan(W, OLD, { zone: '해 삼킨 터', gate: '해 삼킨 터 문', yard: '해 삼킨 터 어귀', art: 'bulgae-door', y0: 5 });
  BROOM_PLAN.dress(ROOM, 'bulgae', ['stump', 'bones', 'lantern', 'drum']); ROOM.look = 'bulgae';
  const inR = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;
  const zoneOf = (x, y) => YARD.inside(x, y) ? '설피마을' : roomZone(x, y) || (y <= SPLIT ? (x < 62 ? '눈보라 봉우리' : '온천 골') : (x < 62 ? '황태 덕장' : '얼음 호수'));

  // 큰길: [x0, y0, x1, y1] 폭 2칸. 남쪽 끝에서 들어와 마을 문 넷에서 네 땅으로 나간다
  const ROADS = [
    [61, 59, 62, 101],                                            // 남문 → 저잣거리로 가는 남쪽 끝
    [20, 48, 48, 49], [20, 48, 21, 86], [20, 85, 61, 86],         // 서문 → 황태 덕장 고리
    [75, 48, 126, 49], [125, 48, 126, 86], [62, 85, 126, 86],     // 동문 → 얼음 호수 고리
    [61, 6, 62, 30], [61, 14, 126, 15], [125, 14, 126, 48],       // 북문 → 온천 골 고리
    [20, 32, 37, 33], [36, 28, 37, 33], [36, 28, 61, 29], [20, 32, 21, 48], [48, 6, 49, 29], [48, 6, 61, 7], // 눈보라 봉우리 고리
    [32, 28, 33, 33],                                             // 봉우리 길 → 해 삼킨 터 금줄
  ];
  const LAKE = { x: 96, y: 67.5, rx: 24.5, ry: 13.5 }, POND = [68.5, 55, 11, 8.4]; // 얼음 호수와 마을 앞 언 못: 걸을 수 있고 미끄럽다. 못은 호수와 이어져 있다
  // 물가가 구불구불한 얼음판. 칸 좌표(소수도 된다)
  const wob = a => 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2.4) + 0.03 * Math.sin(a * 9);
  const inEll = (x, y, cx, cy, rx, ry) => { const dx = (x - cx) / rx, dy = (y - cy) / ry; return Math.hypot(dx, dy) / wob(Math.atan2(dy, dx)); }; // 1보다 작으면 안쪽
  // art: 새로 그린 집의 생김새 (towns-art.js). 너와를 얹은 귀틀집이고, 무당집만 새로 엮은 투막집이다
  const HOUSES = [
    { x: 43, y: 38, w: 6, h: 3, roof: 'straw', name: '황태 곳간', kind: 'store', art: { roof: 'neowa', wall: 'log', snow: true, s: 1, deco: ['fish', 'smoke'] } },
    { x: 63, y: 34, w: 5, h: 3, roof: 'straw', name: '설피장이 집', kind: 'craft', art: { roof: 'neowa', wall: 'log', snow: true, s: 2, deco: ['shoes'] } },
    { x: 42, y: 54, w: 4, h: 3, roof: 'straw', name: '무당집', kind: 'shrine', art: 'tumak' },
    { x: 71, y: 35, w: 5, h: 3, roof: 'tile', name: '역참', kind: 'post', art: { roof: 'neowa', wall: 'plank', snow: true, s: 3, deco: ['post', 'smoke'] } },
    { x: 50, y: 62, w: 3, h: 3, roof: 'straw', name: '봉수꾼 집', art: { roof: 'neowa', wall: 'log', snow: true, s: 4, deco: [] } },
  ];
  // 마을 터 (makeTown은 towns.js). 언 못을 안고 둥글게 모인 마을: 울타리로 두르지 않고, 황태를 지키는 곳간과 말을 매는 역참에만 돌담을 쌓았다
  const YARD = makeTown({ box: [40, 31, 80, 68], land: 'snow', style: 1, houses: HOUSES, ice: POND, lake: (x, y) => inEll(x, y, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry), holes: [[64.5, 52.4], [66.6, 53.6]],
    roads: [{ at: [[62, 29], [61.6, 35], [57, 41], [54, 48], [54, 56], [56.4, 62], [61, 66], [62, 70]], w: 1.15 }, { at: [[38, 49], [46, 49.5], [54, 50]], w: 1.1 }, { at: [[57, 41], [64, 42], [72, 43], [77.5, 46], [82, 49]], w: 1.1 },
      { at: [[65.5, 38], [65.5, 42]], w: 0.8 }, { at: [[74, 41], [74, 43.6]], w: 0.9 }, { at: [[47, 44], [50, 46], [54, 48]], w: 0.9 }, { at: [[44, 58], [49, 57.4], [54, 56]], w: 0.8 }, { at: [[52, 65.6], [54, 63], [55.4, 60]], w: 0.8 }],
    dirt: [[46.5, 42.5, 4, 1.7], [65.6, 38.4, 3.2, 1.5], [45.2, 58.5, 3.6, 1.8], [73.8, 39.6, 3.4, 1.6], [51.6, 66.2, 2.6, 1.3]],
    yards: [[0, 'snow', [41, 36, 51, 45], [[46, 45], [47, 45]], 'roof'], [3, 'snow', [69, 33, 78, 42], [[73, 42], [74, 42]], 'roof']],
    open: [[1, [61, 37, 69, 40]], [2, [41, 57, 49, 61]], [4, [48, 65, 55, 67]]],
    marks: [['rack', 9, 49.5, 34.4, 9, 0.5], ['rack', 9, 67.5, 66.9, 9, 0.5], ['cairn', 1, 57.6, 46.8, 2, 0.8], ['cairn', 1, 59.6, 62.4, 2, 0.8], ['sotdae', 0, 61.6, 47, 0.4, 0.3], ['beacon', 0, 55.4, 38.2, 3.2, 1.4], ['jars', 1, 43, 42.4, 1.7, 0.5], ['jars', 1, 53.8, 65.6, 1.7, 0.5]],
    props: [['shoes', 62.2, 39.2, 1.4, 0.3], ['sled', 68.6, 39.6, 1.7, 0.4], ['wood', 62, 36.8, 1, 0.3], ['altar', 47.8, 58.8, 0.8, 0.35], ['candles', 43, 60.4, 0.5, 0.25], ['horse', 76.2, 40.2, 1.5, 0.35], ['haystack', 70.8, 40.8, 1.3, 0.4], ['wood', 49.4, 66.4, 1, 0.3], ['bench', 57.4, 52.6, 1.1, 0.4], ['sled', 60.2, 58.2, 1.7, 0.4], ['crates', 49.5, 42, 1, 0.4]],
    grove: ['fir'], thick: (x, y) => { const e = Math.min(x - 39, 81 - x, y - 30, 69 - y); return e < 3 ? 0.24 : 0.07; }, clear: [[56, 43], [60, 44], [57, 59], [61, 43]] });
  const BEACON = [55.4, 38.2]; // 마을 봉수대. 불개를 물리치면 다시 타오른다
  const BOARD = [56, 43], WELL = [60, 44], START = [54.5, 50.5], EXIT = { at: [61.5, 97.5], to: '저잣거리' };
  // kind는 새 그림이 오기 전까지 세워 둘 임시 그림이다
  const NPCS = [
    { id: 'halmeom', polite: true, name: '덕장 할멈', kind: 'halmeom', at: [44.6, 42.6], face: 1 },
    { id: 'seolpi', name: '설피장이', kind: 'seolpi', at: [66.6, 38.8], face: -1 },
    { id: 'bongsu', name: '봉수꾼', kind: 'bongsu', at: [52.2, 66.4], face: 1 },
    { id: 'post', name: '역참 포졸', kind: 'pojol', at: [72.4, 39.8], face: -1 },
  ];
  const HEALER = [45, 58.8];

  // 명소 여덟. 새로 그리는 것: spring 온천 · beacon 봉수대 · hole 얼음 낚시 구멍
  const SIGHTS = [
    { n: '바람막이 돌담', x: 9, y: 65, k: 'ruin' }, { n: '덕장 서낭 돌탑', x: 38, y: 79, k: 'cairn' },
    { n: '얼음 낚시터', x: 96, y: 68, k: 'hole' }, { n: '얼음에 갇힌 배', x: 76, y: 63, k: 'wreck' },
    { n: '너럭바위 온천', x: 93, y: 31, k: 'spring' }, { n: '김 서린 돌탑', x: 113, y: 34, k: 'cairn' },
    { n: '꺼진 봉수대', x: 55, y: 22, k: 'beacon' }, { n: '얼어붙은 산막 터', x: 9, y: 26, k: 'ruin' },
  ];
  // 놀이 자리. 하는 방법은 play-seolpi.js
  const WORK = { sieve: [0, 1, 2, 4].map(i => [HOUSES[i].x + Math.floor(HOUSES[i].w / 2), HOUSES[i].y + 3]), thinice: [[92, 70], [98, 65], [101, 70]], bell: [[84, 36], [98, 18], [120, 34]], ball: [33, 38], giants: [[26, 37], [37, 44], [30, 43]], beacon: [[52, 28], [52, 10], [37, 5], [18, 12]] };
  const THIN = [97, 68, 8, 5];                                         // 얇은 얼음 [가운데 x, y, 반지름 x, y]
  const WORK_AT = Object.values(WORK).flatMap(v => typeof v[0] === 'number' ? [v] : v);
  const BITS = [[36, 58], [25, 70], [54, 71], [12, 68], [39, 90]];     // 그을린 털
  const SAMS = [[16, 53], [38, 70], [55, 76], [10, 80], [33, 90], [26, 64]]; // 바람에 날린 황태 (덕장 할멈 부탁)
  const SHOES = [[68, 27], [78, 30], [90, 36], [99, 12], [112, 12]];   // 야광귀가 숨긴 신발 (설피장이 부탁)
  const SPRINGS = [[93, 31, 4.6, 2.8], [80, 24, 3.2, 2.2], [108, 23, 3.2, 2], [83, 41, 3.4, 2], [104, 41, 3, 1.8], [136, 30, 3.2, 2.6]]; // 온천 [가운데 x, y, 반지름 x, y]
  const FIRES = [[59, 72], [18, 62], [36, 83], [35, 51], [23, 41], [57, 25], [58, 10], [65, 26], [83, 51], [123, 60], [100, 83], [123, 28], [92, 12], [128, 84], [80, 83], [17, 23], [57, 59], [64, 45]]; // 모닥불: 눈보라를 막아 준다
  const RACKS = [[4, 54, 9], [28, 55, 9], [25, 79, 9], [28, 61, 9], [42, 79, 9], [28, 67, 9], [4, 74, 10], [28, 73, 9], [44, 74, 9]]; // 황태 덕 [x, y, 길이]

  const ice = (x, y) => inEll(x, y, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry) < 1 || (YARD.inside(Math.floor(x), Math.floor(y)) && YARD.iceAt(x, y) < 1);
  const spring = (x, y, pad = 0) => SPRINGS.some(([a, b, rx, ry]) => inEll(x, y, a + 0.5, b + 0.5, rx + pad, ry + pad) < 1);

  function build(G, hash) { // 칸 지도 G(W×H)를 채운다
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < FW && y < H) G[y * FW + x] = c; }, get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.TREE : G[y * FW + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) set(x, y, T.TREE);
      else if (y === SPLIT && hash(x, SPLIT) < 0.85) set(x, y, T.ROCK);
    }
    for (let y = OLD.y0; y <= OLD.y1; y++) for (let x = OLD.x0; x <= OLD.x1; x++) { // 해 삼킨 터: 모서리가 둥근 바위 방
      const dx = (x - 33) / 11.6, dy = (y - 17.5) / 9.1; set(x, y, dx ** 4 + dy ** 4 < 1 ? T.GRASS : T.ROCK); }
    for (const [a, b, c, d] of ROADS) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) set(x, y, T.PATH);
    for (let x = 32; x <= 33; x++) set(x, OLD.y1, T.ROPE);
    BROOM.carve(set, ROOM, H, T); BROOM.rock(set, ROOM, T);
    YARD.place(set);
    for (const h of HOUSES) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) set(x, y, T.HOUSE);
    set(BOARD[0], BOARD[1], T.BOARD); set(WELL[0], WELL[1], T.WELL);
    for (const S of SIGHTS) for (let y = S.y - 4; y <= S.y + 4; y++) for (let x = S.x - 7; x <= S.x + 7; x++) {
      const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy * 1.2);
      if (S.k === 'cairn') { if (d >= 2.2 && d < 3 && !(dy > 0 && Math.abs(dx) <= 1)) set(x, y, T.ROCK); else if (d < 1.6) set(x, y, T.STONE); }
      else if (S.k === 'ruin') { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 2) set(x, y, (Math.abs(dx) === 3 || Math.abs(dy) === 2) && hash(x, y + 9) < 0.7 && !(dy === 2 && Math.abs(dx) <= 1) ? T.WALL : T.STONE); }
      else if (S.k === 'beacon') { if (Math.abs(dx) <= 1 && dy <= 0 && dy >= -1) set(x, y, T.HOUSE); }
      else if (S.k === 'wreck') { if (Math.abs(dx) <= 2 && dy === 0) set(x, y, T.HOUSE); }
    }
    for (const [x, y] of WORK.beacon) for (let dx = -1; dx <= 1; dx++) for (let dy = -2; dy <= -1; dy++) set(x + dx, y + dy, T.HOUSE);
    for (const [x, y, n] of RACKS) for (let k = 0; k < n; k++) set(x + k, y, T.HOUSE); // 덕은 지나갈 수 없다
    const clear = [...PACKS.map(p => [p[4], p[5]]), ...WORK_AT, ...BITS, ...SAMS, ...SHOES, ...FIRES, ...SIGHTS.flatMap(S => [[S.x, S.y], [S.x - 3, S.y - 3], [S.x + 3, S.y - 3], [S.x - 3, S.y + 3], [S.x + 3, S.y + 3]])];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (get(x, y) !== T.GRASS || spring(x + 0.5, y + 0.5, 1.4) || clear.some(([a, b]) => Math.abs(a - x) <= 2 && Math.abs(b - y) <= 2)) continue;
      if (x > 24 && x < 48 && y > 34 && y < 46) continue; // 눈덩이를 굴리는 너른 눈밭
      if (RACKS.some(([a, b, n]) => x >= a - 2 && x <= a + n + 1 && Math.abs(y - b) <= 2)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => get(x + dx, y + dy) === T.PATH)) continue;
      const z = zoneOf(x, y), h = hash(x + 300, y + 1100);
      if (z === '황태 덕장') { if (h < 0.02) set(x, y, T.ROCK); else if (h < 0.08) set(x, y, T.TREE); }
      else if (z === '얼음 호수') { const e = inEll(x + 0.5, y + 0.5, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry); if (e < 1.06) { if (h < 0.018) set(x, y, T.ROCK); } else if (h < 0.03) set(x, y, T.ROCK); else if (h < 0.13) set(x, y, T.TREE); } // 얼음 위에는 바위만 드문드문
      else if (z === '온천 골') { if (h < 0.05) set(x, y, T.ROCK); else if (h < 0.11) set(x, y, T.TREE); }
      else if (z === '눈보라 봉우리') { if (h < 0.09) set(x, y, T.ROCK); else if (h < 0.15) set(x, y, T.TREE); }
    }
    return G;
  }
  // 구운 바닥 위에 더 그리는 것 (지도를 만들 때 한 번). f(색, x, y, 너비, 높이)는 낮은 해상도 픽셀, 칸 하나가 LP
  function paint(f, LP, hash, at) {
    const rock = (px, py) => at(Math.floor(px / LP), Math.floor(py / LP)) === T.ROCK, S = 2;
    const x0 = Math.floor((LAKE.x - LAKE.rx * 1.16) * LP / S) * S, y0 = Math.floor((LAKE.y - LAKE.ry * 1.16) * LP / S) * S, x1 = (LAKE.x + LAKE.rx * 1.16) * LP, y1 = (LAKE.y + LAKE.ry * 1.16) * LP;
    for (let y = y0; y < y1; y += S) for (let x = x0; x < x1; x += S) { // 얼음: 가장자리는 희고 가운데로 갈수록 깊은 푸른빛
      const e = inEll(x / LP, y / LP, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry); if (e >= 1 || rock(x, y)) continue;
      const n = hash(x >> 1, y >> 1), m = Math.sin(x * 0.045 + Math.sin(y * 0.06) * 2) + Math.sin(y * 0.09 - x * 0.02), d = e + (n - 0.5) * 0.06 + m * 0.04;
      f(e > 0.985 ? '#5f82a4' : d > 0.955 ? '#f0f8fc' : d > 0.88 ? '#cfe6f2' : d > 0.7 ? '#b0d3e8' : d > 0.42 ? '#98c3de' : '#84b4d4', x, y, S, S);
    }
    const onIce = (x, y) => inEll(x / LP, y / LP, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry) < 0.95 && !rock(x, y);
    for (let k = 0; k < 230; k++) { // 비스듬한 윤기와 금
      let x = Math.floor(x0 + hash(k, 5) * (x1 - x0)), y = Math.floor(y0 + hash(k, 9) * (y1 - y0)); const crack = k % 5 === 0, n = crack ? 14 + Math.floor(hash(k, 3) * 22) : 5 + Math.floor(hash(k, 3) * 9);
      let dy = hash(k, 21) < 0.5 ? 1 : -1; for (let j = 0; j < n; j++) { if (onIce(x, y)) { f(crack ? '#e8f4fa' : '#d6ebf6', x, y, 2, 1); if (crack) f('#6e9cc0', x, y + 1, 2, 1); } x += 2; if (crack ? hash(x, y + k) < 0.45 : true) y += crack ? dy : -1; if (crack && hash(x + k, y) < 0.12) dy = -dy; }
    }
    { const X = 96 * LP + 8, Y = 68 * LP + 8; for (const [a, b] of [[0, 0], [-34, 14], [30, 20]]) { f('#e8f4fa', X + a - 9, Y + b - 5, 18, 11); f('#f8fcff', X + a - 7, Y + b - 6, 14, 1); f('#1a3c74', X + a - 7, Y + b - 3, 14, 7); f('#132e60', X + a - 5, Y + b - 2, 10, 5); f('#74aed2', X + a - 5, Y + b + 2, 6, 1); } } // 낚시 구멍 셋
    for (const [a, b, rx, ry] of SPRINGS) { // 온천: 돌 테두리 안의 뽀얀 옥빛 물
      const cx = a + 0.5, cy = b + 0.5;
      for (let y = Math.floor((cy - ry * 1.5) * LP / 2) * 2; y < (cy + ry * 1.5) * LP; y += 2) for (let x = Math.floor((cx - rx * 1.4) * LP / 2) * 2; x < (cx + rx * 1.4) * LP; x += 2) {
        const e = inEll(x / LP, y / LP, cx, cy, rx, ry), n = hash(x, y); if (e >= 1.28) continue;
        if (e >= 1.14) { if (n < 0.6) f(n < 0.3 ? '#6e6a58' : '#807a64', x, y, 2, 2); } // 눈이 녹아 젖은 흙
        else if (e >= 1) f(Math.floor(x / 8 + y / 6) % 2 ? '#8a8a88' : '#6c6c70', x, y, 2, 2);
        else f(e > 0.93 ? '#3c7a80' : e > 0.7 ? (n < 0.5 ? '#6cc0b8' : '#62b4b0') : n < 0.12 ? '#c8f0e8' : '#84d2c6', x, y, 2, 2);
      }
      for (let k = 0; k < 26; k++) { const q = k / 26 * 6.283, e = 1.07 * wob(q), X = Math.round((cx + Math.cos(q) * rx * e) * LP), Y = Math.round((cy + Math.sin(q) * ry * e) * LP), w = 7 + Math.floor(hash(k, a) * 5); f('#23242c', X - w / 2 - 1, Y - 4, w + 2, 8); f('#7c7c80', X - w / 2, Y - 3, w, 6); f('#b4b6b8', X - w / 2, Y - 3, w, 2); if (hash(k, b) < 0.5) f('#f4f8fc', X - w / 2, Y - 4, w - 2, 2); }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // 눈밭의 결과 발자국
      if (at(x, y) !== T.GRASS || ice(x + 0.5, y + 0.5) || spring(x + 0.5, y + 0.5, 1.2)) continue; const z = zoneOf(x, y), X = x * LP, Y = y * LP;
      if (z === '눈보라 봉우리' && hash(x, y + 31) < 0.4) { const a = X + Math.floor(hash(x + 4, y) * 6); f('#eef4fb', a, Y + 5, 9, 1); f('#f8fbff', a + 2, Y + 4, 6, 1); f('#7d90b0', a + 1, Y + 6, 9, 1); }
      else if (z === '황태 덕장' && hash(x + 12, y) < 0.1) { f('#8ea2c0', X + 4, Y + 5, 2, 3); f('#8ea2c0', X + 9, Y + 9, 2, 3); f('#f6f9fd', X + 4, Y + 8, 2, 1); }
      else if (z === '해 삼킨 터' && hash(x + 7, y + 3) < 0.25) { f('#14161e', X + 3, Y + 6, 8, 3); f('#4a3230', X + 5, Y + 7, 4, 1); } // 그을린 자국
    }
  }

  // 세워 그리는 것: 덕, 모닥불, 봉수대, 온천 김. L에 { y, d }를 넣는다
  const fireAt = ([x, y]) => [(x + 0.5) * 48, (y + 0.9) * 48];
  const pen = (x, y) => { const X = Math.round(x / 3) * 3, Y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(X + a, Y + b, w, h); }; };
  function drawRack(x, y, n) { // 황태 덕: 기둥과 가로대 두 줄에 황태가 매달려 바람에 흔들린다
    const w = n * 48, q = pen(x, y), t = state.t, blow = Math.sin(t * 1.7) * (1 + 2 * state.storm.k); for (let k = 0; k <= n; k += 3) shadowAt(x + Math.min(w - 9, k * 48 + 6), y, 24);
    for (let k = 0; k <= n; k += 3) { const a = Math.min(w - 15, k * 48); q(INK, a, -117, 15, 117); q('#6a4a2c', a + 3, -114, 9, 111); q('#96703f', a + 3, -114, 3, 111); }
    for (const b of [-108, -63]) { q(INK, -9, b - 3, w + 18, 12); q('#7e5a34', -6, b, w + 12, 6); q('#b08a54', -6, b, w + 12, 3); q('#f4f8fc', -3, b - 6, w * 0.6, 3);
      for (let k = 0; k < n * 2; k++) { const s = Math.round(Math.sin(t * 2 + k * 0.8 + b) * 0.8 + blow * 0.5) * 3, a = 15 + k * 24; q(INK, a - 3 + s, b + 9, 15, 33); q('#c89a4e', a + s, b + 9, 9, 27); q('#ecc67c', a + s, b + 9, 3, 24); q('#8a6428', a + 6 + s, b + 27, 3, 6); } }
  }
  const FIRE_UP = 12, BEACON_UP = 36; // 새 그림에서 불꽃이 앉는 높이 (화면 픽셀)
  function drawFire(x, y, t) {
    if (MAPART.prop('play-campfire', x, y + 6, { sh: 54 })) { const q = pen(x, y - FIRE_UP), k = Math.floor(t * 8) % 3; q('#c8482a', -12, -30 - k * 3, 24, 21 + k * 3); q('#ff9a40', -9, -36 + (k === 1 ? 6 : 0), 15, 24); q('#ffe08a', -3, -24 - k * 3, 9, 15); return; } // 새 장작 그림 위에 불꽃만 움직인다
    const q = pen(x, y), k = Math.floor(t * 8) % 3; shadowAt(x, y, 48); for (const [a, b] of [[-27, -6], [-15, 0], [0, 3], [12, 0], [21, -6]]) { q(INK, a - 3, b - 9, 18, 15); q('#7c7c80', a, b - 6, 12, 9); q('#b4b6b8', a, b - 6, 9, 3); }
    q(INK, -21, -15, 42, 9); q('#6a4a2c', -18, -12, 36, 3); q('#c8482a', -12, -30 - k * 3, 24, 21 + k * 3); q('#ff9a40', -9, -36 + (k === 1 ? 6 : 0), 15, 24); q('#ffe08a', -3, -24 - k * 3, 9, 15);
  }
  function drawBeacon(x, y, t, lit) { // 봉수대: 돌로 쌓은 굴뚝
    const B = MAPART.get('play-beacon'); if (B && MAPART.prop('play-beacon', x, y + 6, { sh: 130 })) { if (lit) { const q = pen(x, y + 6 - B.h * 2 + BEACON_UP), k = Math.floor(t * 8) % 3; q('#c8482a', -21, -33 - k * 3, 42, 36 + k * 3); q('#ff9a40', -12, -39 + k * 3, 27, 36); q('#ffe08a', -6, -21, 12, 21); } return; }
    const q = pen(x, y); shadowAt(x, y, 120); q(INK, -66, -96, 132, 96); q('#6a6c76', -63, -93, 126, 90); for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { q('#868a94', -60 + c * 21 + (r % 2) * 6, -90 + r * 18, 15, 12); q('#a4a8b0', -60 + c * 21 + (r % 2) * 6, -90 + r * 18, 15, 3); }
    q(INK, -36, -150, 72, 57); q('#6a6c76', -33, -147, 66, 54); q('#a4a8b0', -33, -147, 66, 3); q('#f4f8fc', -36, -153, 48, 6); q('#f4f8fc', -66, -99, 54, 6); q('#16161c', -15, -30, 30, 27);
    if (lit) { const k = Math.floor(t * 8) % 3; q('#c8482a', -21, -183 - k * 3, 42, 36 + k * 3); q('#ff9a40', -12, -189 + k * 3, 27, 36); q('#ffe08a', -6, -171, 12, 21); }
  }
  function scenery(L, t, near) {
    for (const [x, y, n] of RACKS) if (near((x + n / 2) * 48, (y + 0.9) * 48) || near(x * 48, y * 48) || near((x + n) * 48, y * 48)) L.push({ y: (y + 0.9) * 48, d: () => drawRack(x * 48, (y + 0.9) * 48, n) });
    for (const F of FIRES) { const [x, y] = fireAt(F); if (near(x, y)) L.push({ y, d: () => drawFire(x, y, t) }); }
    for (const S of SIGHTS) if (S.k === 'beacon' && near((S.x + 0.5) * 48, (S.y + 1) * 48)) L.push({ y: (S.y + 1) * 48, d: () => drawBeacon((S.x + 0.5) * 48, (S.y + 1) * 48, t, !!state.bossWon.bulgae) });
    if (state.bossWon.bulgae) { const x = BEACON[0] * 48, y = BEACON[1] * 48; if (near(x, y)) L.push({ y: y + 1, d: () => { const q = pen(x, y - 172), k = Math.floor(t * 8) % 3; q('#c8482a', -30, -30 - k * 3, 60, 33 + k * 3); q('#ff9a40', -18, -42 + k * 3, 39, 42); q('#ffe08a', -9, -21, 18, 21); } }); }
    for (const [a, b, rx, ry] of SPRINGS) { const x = (a + 0.5) * 48, y = (b + 0.5) * 48; if (!near(x, y)) continue; // 김: 물 앞쪽에서 피어오른다
      L.push({ y: y + ry * 48, d: () => { for (let k = 0; k < 9; k++) { const p = (t * 0.22 + k / 9) % 1, X = x + Math.sin(k * 2.4) * rx * 34 + Math.sin(t * 0.8 + k) * 12, Y = y + Math.cos(k * 1.7) * ry * 26 - p * 90, s = 24 + p * 36; ctx.globalAlpha = 0.26 * Math.sin(p * Math.PI); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round((X - s / 2) / 3) * 3, Math.round(Y / 3) * 3, Math.round(s / 3) * 3, 15); ctx.fillRect(Math.round((X - s / 3) / 3) * 3, Math.round(Y / 3) * 3 - 9, Math.round(s / 4.5) * 3, 9); } ctx.globalAlpha = 1; } }); }
  }
  const lights = (Ls, fl) => FIRES.forEach((F, i) => { const [x, y] = fireAt(F); Ls.push([x, y - 24, 170 * fl(i), [255, 160, 80], 0.55]); });

  // 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 칸 x, 칸 y]. yagwang 야광귀 · dalgyal 달걀귀 · palcheok 팔척귀
  const yg = 'yagwang', dg = 'dalgyal', pc = 'palcheok', sm = 'sammokgu', du = 'dueok', yo = 'yonggari', mg = 'maegu';
  const PACKS = [
    ['황태 덕장', null, [yg, sm], 19, 54, 80], ['황태 덕장', null, [yg, yg], 19, 54, 92], ['황태 덕장', null, [yg, sm], 19, 36, 52], ['황태 덕장', null, [sm, sm], 19, 27, 58],
    ['황태 덕장', null, [yg, yg], 19, 37, 64], ['황태 덕장', null, [yg, sm], 20, 14, 57], ['황태 덕장', null, [sm, sm], 20, 5, 82], ['황태 덕장', yg, [yg, sm], 20, 25, 92],
    ['황태 덕장', null, [yg, yg], 20, 40, 93], ['황태 덕장', null, [yg, sm], 20, 10, 93],
    ['얼음 호수', null, [dg, yo], 20, 72, 72], ['얼음 호수', null, [dg, dg], 20, 84, 58], ['얼음 호수', null, [dg, yo], 20, 70, 79], ['얼음 호수', null, [dg, dg], 20, 86, 73],
    ['얼음 호수', null, [dg, yo], 20, 98, 56], ['얼음 호수', null, [dg, dg], 20, 104, 64], ['얼음 호수', null, [yo, yo], 20, 82, 91], ['얼음 호수', dg, [dg, dg], 21, 106, 73],
    ['얼음 호수', null, [dg, dg], 21, 113, 68], ['얼음 호수', null, [yo, yo], 21, 105, 92], ['얼음 호수', null, [yo, yo], 21, 135, 56], ['얼음 호수', null, [dg, dg], 21, 95, 77],
    ['얼음 호수', null, [yo, yo], 21, 136, 72], ['얼음 호수', null, [dg, yo], 21, 117, 54], ['얼음 호수', null, [dg, yo], 21, 120, 78], ['얼음 호수', null, [yo, yo], 21, 133, 90], ['얼음 호수', null, [dg, dg], 20, 90, 65],
    ['온천 골', null, [yg, mg], 21, 69, 26], ['온천 골', null, [yg, yg], 21, 72, 21], ['온천 골', null, [mg, mg], 21, 72, 8], ['온천 골', null, [du, mg], 21, 88, 21], ['온천 골', null, [yg, du], 21, 82, 34],
    ['온천 골', null, [mg, mg], 21, 97, 39], ['온천 골', null, [yg, yg], 21, 101, 28], ['온천 골', null, [du, mg], 22, 87, 7], ['온천 골', null, [du, mg], 22, 104, 7], ['온천 골', du, [mg], 22, 118, 22],
    ['온천 골', null, [mg, mg], 22, 119, 8], ['온천 골', null, [yg, mg], 22, 115, 41], ['온천 골', null, [du, mg], 22, 135, 9], ['온천 골', null, [yg, mg], 22, 136, 23], ['온천 골', null, [du, mg], 22, 134, 39],
    ['눈보라 봉우리', null, [pc, sm], 22, 23, 43], ['눈보라 봉우리', null, [pc, pc], 22, 30, 41], ['눈보라 봉우리', null, [pc, du], 22, 11, 44], ['눈보라 봉우리', null, [pc, pc], 22, 13, 36],
    ['눈보라 봉우리', null, [du, sm], 22, 57, 23], ['눈보라 봉우리', null, [pc, du], 23, 54, 12], ['눈보라 봉우리', null, [pc, sm], 23, 55, 3], ['눈보라 봉우리', pc, [pc, du], 23, 40, 4],
    ['눈보라 봉우리', null, [pc, pc], 23, 27, 4], ['눈보라 봉우리', null, [du, pc], 23, 14, 5], ['눈보라 봉우리', null, [pc, sm], 23, 6, 14], ['눈보라 봉우리', null, [pc, pc], 23, 15, 19],
    ['눈보라 봉우리', null, [du, sm], 23, 16, 29], ['눈보라 봉우리', null, [pc, du], 22, 33, 30], ['눈보라 봉우리', null, [pc, pc], 23, 4, 34], ['눈보라 봉우리', null, [du, sm], 22, 26, 30], ['눈보라 봉우리', null, [pc], 23, 5, 4],
  ];
  const SMALLTALK = {
    halmeom: ['황태는 얼었다 녹았다 해야 맛이 들지. 사람도 그렇다우.', '바람 소리가 커지거든 불 곁으로 붙어요.'],
    seolpi: ['설피 없이 호수에 나가면 엉덩이가 고생이오.', '신발을 문밖에 두지 마시오. 밤손님이 있소.'],
    bongsu: ['봉화가 꺼진 지 며칠째인지 모르겠소.', '눈보라가 불면 모닥불을 찾으시오. 그것만 지키면 살 수 있소.'],
  };
  const YOKAI = {
    yagwang: { name: '야광귀', type: '불', hp: 230, atk: 21, speed: 126, range: 60, cd: 1.3, xp: 58, gold: 18, px: 3, thief: true,
      basic: '낚아채기', heavy: { name: '짚신 던지기', shape: 'line', len: 320, width: 56, mult: 1.6 } },
    dalgyal: { name: '달걀귀', type: '물', hp: 255, atk: 23, speed: 88, range: 60, cd: 1.5, xp: 64, gold: 18, px: 3,
      basic: '박치기', heavy: { name: '미끄러져 부딪치기', shape: 'line', len: 400, width: 64, mult: 1.9, slide: true } },
    palcheok: { name: '팔척귀', type: '나무', hp: 340, atk: 28, speed: 58, range: 84, cd: 2.1, xp: 78, gold: 22, px: 3, big: 1.35,
      basic: '긴 팔', heavy: { name: '넓게 내려치기', shape: 'front', r: 175, mult: 2.1 } },
    ...window.VILLAGE_FOES.seolpi.YOKAI, // 용갈이와 매구 (foes-villages.js)
  };
  const EVOLVE = {
    yagwang: { name: '큰 야광귀', skill: '번쩍 눈빛', shape: 'ring', r: 115, at: 'target', stun: true },
    dalgyal: { name: '서리 달걀귀', skill: '얼음 구르기', shape: 'leap', r: 100, at: 'target', stun: true },
    palcheok: { name: '구척귀', skill: '하늘 손바닥', shape: 'ring', r: 125, at: 'target', mult: 1.35 },
    ...window.VILLAGE_FOES.seolpi.EVOLVE,
  };
  const QUESTS = [
    { id: 'yagwang1', title: '빛나는 맨발', lv: 19, text: '황태 덕장에서 야광귀 한 마리를 봉인하세요', kind: 'seal', target: 'yagwang', n: 1, at: [37, 64], xpF: 0.05, gold: 220, seals: 4 },
    { id: 'deokjang9', title: '덕장 지키기', lv: 19, text: '황태 덕장의 요괴를 9마리 물리치세요', kind: 'kill', zone: '황태 덕장', n: 9, at: [27, 58], xpF: 0.05, gold: 230, potions: 3 },
    { id: 'sieve4', title: '체를 걸어 둔 집', lv: 19, text: '집 넷에 체를 걸고 구멍을 세는 야광귀를 잡으세요', kind: 'sieve', n: 4, at: WORK.sieve[0], xpF: 0.04, gold: 240, seals: 3 },
    { id: 'thin3', title: '얇은 얼음 건너기', lv: 20, text: '깨지기 쉬운 얼음 위에서 황태 짐 셋을 찾으세요', kind: 'thinice', n: 3, at: WORK.thinice[0], xpF: 0.04, gold: 250, potions: 3 },
    { id: 'dalgyalboss', title: '얼굴 없는 손님', lv: 20, text: '얼음 호수의 달걀귀 우두머리 물리치기', kind: 'boss', target: 'dalgyal', n: 1, at: [106, 73], xpF: 0.06, gold: 270, gear: 2 },
    { id: 'bell3', title: '눈보라 속 종소리', lv: 21, text: '종소리가 커지는 쪽으로 걸어 길 잃은 셋을 찾으세요', kind: 'bell', n: 3, at: WORK.bell[0], xpF: 0.05, gold: 280, potions: 3 },
    { id: 'palcheok1', title: '고개 숙인 거인', lv: 21, text: '눈보라 봉우리에서 팔척귀 한 마리를 봉인하세요', kind: 'seal', target: 'palcheok', n: 1, at: [30, 41], xpF: 0.05, gold: 280, seals: 4 },
    { id: 'snow3', title: '눈덩이 굴리기', lv: 22, text: '눈덩이를 키워 팔척귀 셋을 넘어뜨리세요', kind: 'snowball', n: 3, at: WORK.ball, xpF: 0.04, gold: 290, seals: 4 },
    { id: 'peak10', title: '봉우리 길 트기', lv: 22, text: '눈보라 봉우리의 요괴를 10마리 물리치세요', kind: 'kill', zone: '눈보라 봉우리', n: 10, at: [54, 12], xpF: 0.05, gold: 300, gear: 2 },
    { id: 'beacon4', title: '봉화 잇기', lv: 23, text: '횃불이 꺼지기 전에 봉수대 넷에 불을 옮기세요', kind: 'beacon', n: 4, at: WORK.beacon[0], xpF: 0.05, gold: 320, ward: true },
    { id: 'bulgae', title: '불개 토벌', lv: 23, text: '해 삼킨 터의 불개 물리치기 (물이 잘 들어요)', kind: 'raid', boss: 'bulgae', n: 1, at: [33, 29], xpF: 0, gold: 0 },
  ];
  const LAIR_GATES = [[27, 13], [38, 13], [27, 22], [38, 22]].map(([x, y]) => mv(x, y));         // 얼음 기둥 넷
  const BOSS = { key: 'bulgae', name: '불개', type: '불', lv: 23, xpF: 0.06, gold: 1000, at: mv(32.5, 15), // 움직임은 boss-bulgae.js
    attacks: [
      { name: '물어뜯기', from: 1, shape: 'front', r: 150, dur: 0.95, mult: 1.8, when: '대상이 210px 안' },
      { name: '불 뿜기', from: 1, shape: 'line', len: 640, width: 130, dur: 1.35, mult: 1.7, when: '간격마다 대상 쪽으로. 얼음 기둥이 맞으면 녹는다' },
      { name: '불똥 털기', from: 1, shape: 'circle', r: 84, dur: 1.15, mult: 1.3, when: '사람마다 발밑에 하나' },
      { name: '해를 삼킨 숨', from: 2, shape: 'circle', r: 420, dur: 2.0, mult: 2.4, when: '문 해를 제때 뱉게 하지 못했을 때' },
      { name: '날뛰기', from: 3, shape: 'line', len: 560, width: 110, dur: 0.75, mult: 1.6, when: '잇달아 네 번. 웅덩이를 밟으면 멈춘다' },
    ] };
  const STORY = [
    { npc: 'bongsu', title: '오지 않는 아침', hint: '덕장에서 그을린 털을 주워 덕장 할멈에게 보이세요', goal: { kind: 'bit', n: 3 }, lines: [
      '고개를 넘어온 사람은 오랜만이오. 시각으로는 진작 한낮인데, 보시오. 하늘이 아직 새벽이오.',
      '해가 뜨다 말고 사라졌소. 그날 밤부터 봉화도 저절로 꺼졌고.',
      '덕장에 그을린 털이 떨어져 있다 하오. 세 가닥만 주워 할멈에게 보여 주시오. 옛일은 그분이 제일 잘 아시오.'] },
    { npc: 'halmeom', title: '까막나라의 개', hint: '눈보라 봉우리의 요괴를 물리치고 봉수꾼에게 돌아가세요', goal: { kind: 'kill', zone: '눈보라 봉우리', n: 8 }, reward: { potions: 3, gold: 150 }, lines: [
      '아이고, 뜨거워라. 이건 불개 털이구먼. 까막나라에서 온 개라우.',
      '그 나라 임금이 어두운 게 싫어서, 해를 물어 오라고 불개를 보냈지. 그런데 해는 뜨겁지 않수. 물었다 뱉었다, 물었다 뱉었다.',
      '이번에는 뱉지를 않으니 큰일이우. 봉우리부터 조용하게 해 줘요. 그래야 봉수꾼이 길을 열지.'] },
    { npc: 'bongsu', title: '꺼진 봉화', hint: '해 삼킨 터의 불개를 물리치세요', goal: { kind: 'boss', key: 'bulgae' }, open: 'lair', lines: [
      '봉우리 바람이 달라졌소. 이제 올라갈 만하오.',
      '불개는 해 삼킨 터에 있소. 온몸이 불이라 칼이 잘 안 듣는다오. 하지만 거기에는 녹지 않은 얼음 기둥이 넷 있소.',
      '놈이 불을 뿜을 때 기둥을 등지고 서시오. 기둥이 녹아 웅덩이가 되면, 그리로 꾀어내는 거요.',
      '금줄은 내가 풀어 두겠소. 해를 물거든 쉬지 말고 때리시오. 뜨거워서라도 뱉을 거요.'] },
    { npc: 'halmeom', title: '첫 해돋이', hint: '', goal: null, end: true, reward: { gold: 700, gear: 3, xpF: 0.05 }, lines: [
      '봤수? 해가 떴어. 여든 번을 넘게 봤는데 오늘 것이 제일 곱네.',
      '불개도 불쌍한 짐승이라우. 시키는 일을 하다 입만 데었으니. 이제 까막나라로 돌아갔겠지.',
      '황태가 다시 마르기 시작했수. 첫 두름은 사냥꾼 몫이우. 사양하면 서운해.'] },
  ];
  const ERRANDS = {
    halmeom: { name: '덕장 할멈', hello: '황태국 한 그릇 하고 가우. 속이 얼면 못 써요.', ask: '어쩔라우?', shop: ['hwangtae'], steps: [
      { title: '바람에 날린 황태', lv: 19, lines: ['간밤 바람에 황태가 다 날아갔지 뭐유. 석 달을 말린 건데.', '눈밭에 떨어진 것 4마리만 주워다 줘요. 눈 묻은 건 털면 돼.'],
        goal: { kind: 'sam', n: 4 }, hint: '덕장에서 날린 황태 4마리', done: '아이고 고마워라. 눈을 맞아 더 맛나겠네.', reward: { gold: 230, xpF: 0.04, potions: 3 } },
      { title: '눈이 셋 달린 손님', lv: 20, lines: ['덕장 밑에 눈 셋 달린 개가 어슬렁거려요. 황태를 노리는 건지 나를 노리는 건지.', '삼목구 5마리만 쫓아 줘요.'],
        goal: { kind: 'kind', k: 'sammokgu', n: 5 }, hint: '삼목구 5마리', done: '이제 두 다리 뻗고 자겠네. 그놈들은 눈을 감아도 하나는 뜨고 있더라고.', reward: { gold: 250, xpF: 0.04 } },
      { title: '얼굴 없는 아이', lv: 21, lines: ['호수에서 웬 아이가 놀자고 손짓을 합디다. 돌아보는데 얼굴이 매끈해.', '달걀귀 5마리만 물리쳐 줘요. 진짜 아이들이 썰매를 못 타요.'],
        goal: { kind: 'kind', k: 'dalgyal', n: 5 }, hint: '달걀귀 5마리', done: '저 소리 들리우? 애들이 벌써 썰매를 꺼냈네.', reward: { gold: 270, xpF: 0.04, seals: 4 } },
      { title: '남은 황태', lv: 22, lines: ['올해는 황태가 한 덕이 남았수. 사냥꾼 덕이지.', '이걸 어쩌면 좋을지, 사냥꾼이 골라 봐요.'],
        choice: [
          { name: '이웃과 나눈다', desc: '보상: 재주 한 점 더', reply: '그래, 겨울은 나눠 먹어야 짧아지지. 복은 사냥꾼한테 갈 거유.', reward: { talent: 1, xpF: 0.04 } },
          { name: '장터에 판다', desc: '보상: 엽전 900', reply: '값을 잘 쳐줬네! 반은 사냥꾼 몫이우. 받아요.', reward: { gold: 900, xpF: 0.04 } }] },
    ] },
    seolpi: { name: '설피장이', hello: '눈길에는 설피, 얼음에는 더더욱 설피요.', ask: '무엇이 필요하오?', shop: ['snowshoes'], steps: [
      { title: '한 짝씩 없어진 신발', lv: 19, lines: ['문밖에 말려 둔 신발이 한 짝씩만 없어졌소. 차라리 두 짝을 가져가지.', '온천 골 쪽에 버려져 있다 하니, 3짝만 찾아 주시오.'],
        goal: { kind: 'sam', set: 'shoes', n: 3 }, hint: '온천 골에서 신발 3짝', done: '왼짝, 왼짝, 왼짝… 뭐, 없는 것보다는 낫소.', reward: { gold: 230, xpF: 0.04, seals: 3 } },
      { title: '신발 도둑의 발', lv: 20, lines: ['야광귀는 제 발에 맞는 신을 찾을 때까지 온다 하오. 그 발에 맞는 신은 내가 안 만드오.', '야광귀 5마리만 혼내 주시오. 엽전을 채 가거든 놓치지 말고 잡으시오.'],
        goal: { kind: 'kind', k: 'yagwang', n: 5 }, hint: '야광귀 5마리', done: '오늘 밤은 신발을 밖에 둬 보겠소. …역시 안에 두겠소.', reward: { gold: 260, xpF: 0.04 } },
      { title: '묶어 두는 매듭', lv: 21, lines: ['설피 매듭과 봉인부 매듭이 닮았다는 것을 아시오? 푸는 법을 모르면 안 풀리오.', '요괴를 4번 봉인해 주시오. 매듭을 좀 배우고 싶소.'],
        goal: { kind: 'seal', n: 4 }, hint: '요괴 4번 봉인', done: '그렇게 묶는 거였구려! 이제 내 설피는 귀신도 못 푸오.', reward: { seals: 6, xpF: 0.04 } },
      { title: '큰 신발 주문', lv: 22, lines: ['팔척귀가 내 집 지붕을 들여다봅디다. 신발을 맞추러 온 줄 알고 자를 꺼냈지 뭐요.', '팔척귀 5마리만 물리쳐 주시오. 그 크기는 가죽이 모자라오.'],
        goal: { kind: 'kind', k: 'palcheok', n: 5 }, hint: '팔척귀 5마리', done: '이건 원래 팔척귀에게 주려던 가죽이오. 당신에게 더 어울리겠소.', reward: { gold: 380, xpF: 0.05, gear: 3 } },
    ] },
  };
  function drawFind(k, f, t) { // 줍는 것 그림: 그을린 털, 황태, 신발 한 짝
    const x = Math.round(f.x / 3) * 3, y = Math.round(f.y / 3) * 3, q = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; shadowAt(x, y, 33);
    if (k === 'bits') { q(INK, -15, -18, 30, 18); q('#2c2430', -12, -15, 24, 12); q('#c8482a', -9, -15, 3, 9); q('#ff9a40', 0, -18, 3, 9); q('#c8482a', 6, -12, 3, 9); }
    else if (k === 'sams') { q(INK, -24, -15, 48, 15); q('#c89a4e', -21, -12, 36, 9); q('#ecc67c', -21, -12, 33, 3); q('#8a6428', 12, -15, 9, 15); q(INK, -18, -9, 3, 3); }
    else { q(INK, -21, -18, 42, 18); q('#c8a868', -18, -9, 36, 6); q('#e0c888', -18, -15, 15, 9); q('#8e6e3c', -9, -12, 6, 3); q('#c2384a', 0, -9, 6, 3); }
    if (Math.floor(t * 3 + f.x) % 3 === 0) { q('#ffffff', 18, -33, 3, 9); q('#ffffff', 15, -30, 9, 3); }
  }
  const px = ([x, y]) => ({ x: x * 48, y: y * 48 });
  const region = { id: 'seolpi', town: '설피마을', OX: 0, OY: 0, MW: FW, MH: H, ROOM, cave: (x, y) => x >= W, START: px(START), HOUSES, yard: YARD, BOARD, WELL, TENTS: [], HEALER: px(HEALER), NPCS: NPCS.map(n => ({ ...n, ...px(n.at) })), SIGHTS, HERB_SPOTS: [], BUL_PILES: [], PROPS: [], PACKS, bots: false, view: [58, 47], snow: true, dawn: true, xpCap: 24, xpKeep: true, drawFind, drawBeacon, SHOES, THIN, BOSS, LAIR, LAIR_GATES, bossKey: 'bulgae', PLAY: window.PLAY_SEOLPI,
    lair: { zone: '해 삼킨 터', open: '해 삼킨 터의 금줄이 풀렸다', chat: '해 삼킨 터의 금줄이 풀렸습니다! 눈보라 봉우리 가운데로 가세요' }, goalAt: { '눈보라 봉우리': [49, 20, '눈보라 봉우리'], bulgae: [33, 29, '해 삼킨 터'] },
    finds: { bits: { name: '그을린 털', col: '#ffb080', done: '그을린 털을 다 모았다 · 덕장 할멈에게 보여 주세요' }, sams: { npc: 'halmeom', name: '황태', col: '#ecc67c', done: '황태를 다 주웠다 · 덕장 할멈에게 돌아가세요' }, shoes: { npc: 'seolpi', name: '신발 한 짝', col: '#e0c888', done: '신발을 다 찾았다 · 설피장이에게 돌아가세요' } },
    zoneOf, build, paint, scenery, lights, ice, spring, FIRES, safe: new Set(['설피마을', '해 삼킨 터', '해 삼킨 터 어귀', '해 삼킨 터 문']), calm: new Set(['설피마을', '해 삼킨 터', '해 삼킨 터 어귀', '해 삼킨 터 문']), ropes: [{ x: 33, y: 28 }],
    exits: [{ to: 'jeojat', hit: (x, y) => y > 99.6 && x > 58 && x < 66, at: [116.5, -7], how: '설령으로 넘어간다', tag: ['저잣거리 가는 길', 62, 98] }],
    dirt: new Set(['설피마을']), pal: { '황태 덕장': 'snow', '얼음 호수': 'snow', '온천 골': 'spa', '눈보라 봉우리': 'peak', '해 삼킨 터': 'crag', '해 삼킨 터 어귀': 'crag', '해 삼킨 터 문': 'crag', '설피마을': 'snow' },
    kinds: { '황태 덕장': [yg, sm], '얼음 호수': [dg, yo], '온천 골': [yg, mg, du], '눈보라 봉우리': [pc, sm, du] }, zoneLv: { '황태 덕장': 19, '얼음 호수': 20, '온천 골': 21, '눈보라 봉우리': 23 },
    box: { '설피마을': [38, 29, 83, 71], '황태 덕장': [0, 45, 63, 102], '얼음 호수': [60, 45, 146, 102], '온천 골': [60, 0, 146, 48], '눈보라 봉우리': [0, 0, 63, 48], '해 삼킨 터': ROOM.out, '해 삼킨 터 어귀': [18, 5, 48, 30], '해 삼킨 터 문': [18, 5, 48, 30] } };
  window.REGION_SEOLPI = { region, id: 'seolpi', name: '설피마을', lv: [19, 24], w: W, h: H, T, TOWN: YARD.box, LAIR, ROADS, HOUSES, BOARD, WELL, START, EXIT, NPCS, HEALER, SIGHTS, FIRES, RACKS, SPRINGS, zoneOf, build, YOKAI, EVOLVE, QUESTS, STORY, ERRANDS, BITS, SAMS, SHOES, WORK, BOSS, LAIR_GATES, POSTS: [], LAIR_POSTS: [], SMALLTALK, PACKS };
})();
