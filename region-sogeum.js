// PROTOTYPE - NOT FOR PRODUCTION
// 소금나루 (MAP-REGION-001, 소금나루 기획안). 땅·사람·무리는 게임이 바로 읽는다(region). 조절 값은 config.js에 있다.
// 자리는 모두 이 지역만의 칸 좌표다: 왼쪽 위가 (0, 0), 크기 146×102. 경험치는 장승골처럼 xpF로 적는다.
(() => {
  const T = { GRASS: 0, PATH: 1, DIRT: 2, WATER: 3, TREE: 4, WALL: 5, HOUSE: 6, FENCE: 7, STONE: 8, ROCK: 9, BOARD: 11, WELL: 12, TENT: 13, ROPE: 14 }; // index.html의 TL과 같은 번호
  const W = 146, H = 102, PIER = { x0: 56, y0: 79, x1: 67, y1: 92 };
  // 보스 방 (BOSS-ROOM-001, 대표님 "C안으로" 2026-12-28): 검은 바위 터는 지도 동쪽 끝 너머에 따로 떨어진 큰 방이다. 걸어서는 못 가고, 터 어귀의 문으로 들어가면 옮겨진다 (boss-room.js).
  //   LAIR는 방의 바닥과 둘레 벽 한 칸(보스 코드가 읽는다), ROOM.out은 화면에 보일 수 있는 범위, YARD_R은 옛 자리에 남은 터 어귀(문 앞 마당), ROCK_R은 문이 난 검은 바위
  const FW = 190, LAIR = { x0: 151, y0: 38, x1: 186, y1: 63 }, YARD_R = { x0: 101, y0: 71, x1: 115, y1: 77 }, ROCK_R = { x0: 101, y0: 63, x1: 115, y1: 70 }, DOOR_R = { x0: 107, y0: 71, x1: 108, y1: 71 };
  const ROOM = { zone: '검은 바위 터', gate: '검은 바위 문', landW: W, out: [148, 35, 190, 67], lair: LAIR, in: [169, 61.2], front: [108, 73.4], door: [108, 71], art: 'yeoksin-door',
    decor: [['yeoksin-shrine', 169, 39.6, 1], ['yeoksin-wall-a', 156.2, 39.4, 1], ['yeoksin-wall-b', 181.8, 39.4, 1], ['yeoksin-wall-c', 151.7, 42.6], ['yeoksin-wall-c', 186.3, 42.6],
      ['yeoksin-wall-c', 151.5, 47.4], ['yeoksin-wall-c', 186.5, 47.4], ['yeoksin-wall-c', 151.5, 52.2], ['yeoksin-wall-c', 186.5, 52.2], ['yeoksin-wall-c', 151.5, 57], ['yeoksin-wall-c', 186.5, 57], ['yeoksin-wall-c', 151.8, 61.6], ['yeoksin-wall-c', 186.2, 61.6],
      ['yeoksin-cairn', 154.4, 42.4], ['yeoksin-cairn', 183.8, 60.2], ['yeoksin-altar', 163.4, 41], ['yeoksin-jeung', 175.4, 41], ['yeoksin-pots', 184, 42.6], ['yeoksin-jeung', 154, 60.4], ['yeoksin-pots', 162.4, 62.4], ['yeoksin-altar', 176.4, 62.4]] };
  const inR = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;
  const zoneOf = (x, y) => YARD.inside(x, y) ? '소금나루' : x >= W ? '검은 바위 터' : inR(DOOR_R, x, y) ? '검은 바위 문' : inR(YARD_R, x, y) ? '검은 바위 터 어귀' : inR(PIER, x, y) ? '나루터' : y < 50 ? (x < 62 ? '염전' : '솔밭 모래') : (x < 61 ? '갯벌' : '갯바위');

  // 큰길: [x0, y0, x1, y1] 폭 2칸. 마을 문 넷에서 나와 네 땅을 고리로 잇는다
  const ROADS = [
    [61, 0, 62, 37],                          // 북문 → 저잣거리로 가는 북쪽 끝
    [61, 59, 62, 91],                         // 남문 → 나루터 (바다 위는 나무 다리)
    [20, 48, 48, 49], [20, 14, 21, 78], [20, 14, 62, 15], // 서문 → 염전 고리
    [20, 77, 61, 78],                         // 갯벌 → 나루터 (고리)
    [75, 48, 142, 49],                        // 동문 → 도깨비 장 가는 길 (아직 막힘)
    [61, 14, 126, 15], [125, 14, 126, 81],    // 솔밭 모래 고리
    [61, 80, 126, 81],                        // 갯바위 → 나루터 (고리)
    [107, 78, 108, 79],                       // 갯바위 남쪽 큰길 → 검은 바위 터 어귀의 금줄 (문이 남쪽을 보고 서 있다)
  ];
  // art: 새로 그린 집의 생김새 (towns-art.js). 바닷바람에 날리지 않게 새끼줄로 지붕을 동여맸다. 소금 곳간만 기와에 널벽이다
  const HOUSES = [
    { x: 55, y: 45, w: 6, h: 3, roof: 'tile', name: '소금 곳간', kind: 'salt', art: { roof: 'tile', wall: 'plank', tint: 'sea', deco: ['salt', 'open'] } },
    { x: 67, y: 52, w: 5, h: 3, roof: 'straw', name: '해녀 집', kind: 'sea', art: { roof: 'rope', wall: 'stone', deco: ['abalone', 'net'] } },
    { x: 72, y: 37, w: 5, h: 3, roof: 'straw', name: '무당집', kind: 'shrine', art: { roof: 'rope', wall: 'plaster', deco: ['white', 'flags'] } },
    { x: 67, y: 43, w: 5, h: 3, roof: 'tile', name: '역참', kind: 'post', art: { roof: 'rope', wall: 'mud', deco: ['post'] } },
    { x: 46, y: 46, w: 3, h: 3, roof: 'straw', name: '뱃사공 집', art: { roof: 'rope', wall: 'plank', deco: ['net'] } },
  ];
  // 마을 터 (makeTown은 towns.js). 만을 끼고 길게 늘어선 나루: 큰길이 물 위 둑길로 만을 건너고, 물가에 배와 나무 나루가 있다. 북서쪽은 소금밭이다
  const YARD = makeTown({ box: [41, 34, 80, 67], land: 'shore', style: 2, houses: HOUSES,
    water: (x, y) => (x < 60.2 ? y > 57.6 + Math.sin(x * 0.45) * 0.7 + Math.sin(x * 0.17) * 0.8 && x > 42.6 + Math.sin(y * 0.7) * 0.6 : y > 61.2 + Math.sin(x * 0.5) * 0.6 && x < 78.6 + Math.sin(y * 0.8) * 0.6) && y < 65.8 + Math.sin(x * 0.4) * 0.5 + Math.sin(x * 0.15) * 0.5,
    roads: [{ at: [[62, 32], [62.4, 37], [63.6, 42], [63.6, 49], [62.6, 56], [62, 62], [62, 69]], w: 1.2 }, { at: [[39, 49], [44, 51.4], [53, 52.6], [63.4, 51]], w: 1.2 }, { at: [[63.6, 49], [70, 49.4], [76, 49], [82, 49]], w: 1.1 },
      { at: [[62.6, 38], [68, 41], [74, 41.4]], w: 0.8 }, { at: [[62.4, 59.4], [66, 59.8], [69.6, 59.8], [69.6, 58]], w: 0.8 }],
    dirt: [[51, 54.8, 8, 1.7], [58, 49.6, 4.2, 1.7], [69.4, 56.2, 3.6, 1.5], [74.4, 41.6, 3.6, 1.7], [69.6, 47.6, 3.6, 1.5], [47.6, 50.4, 2.8, 1.6]],
    yards: [[1, 'stone', [64, 50, 75, 58], [[69, 58], [70, 58]]]],
    open: [[0, [54, 48, 62, 52]], [2, [71, 40, 78, 44]], [3, [66, 46, 74, 49]], [4, [44, 49, 51, 53]]],
    pans: [[42, 36, 6, 3], [49, 36, 6, 3], [42, 40, 6, 3], [49, 40, 6, 3]], piers: [[45, 56, 2, 7], [56, 56, 2, 8]],
    marks: [['ship', 0, 51.5, 64.2], ['rowboat', 0, 67.6, 64.2], ['rowboat', 0, 73.4, 63.6], ['beot', 0, 58.6, 41.8, 3.4, 1.4], ['saltheap', 0, 53.4, 49.6, 1.6, 0.6]],
    props: [['salt', 56, 50.8, 1.7, 0.45], ['cart', 61.2, 50.2, 1.9, 0.45], ['net', 49.4, 55.8, 2.3, 0.3], ['net', 53, 55.8, 2.3, 0.3], ['net', 77.4, 59.6, 2.3, 0.3], ['tub', 65.8, 55.6, 0.6, 0.3], ['jars2', 73.4, 54.6, 1.1, 0.4], ['tub', 73.8, 57, 0.6, 0.3], ['hull', 43.4, 54.4, 2.2, 0.5],
      ['altar', 77.6, 42.4, 0.8, 0.35], ['candles', 71.6, 42.8, 0.5, 0.25], ['horse', 73.4, 47.4, 1.5, 0.35], ['trough', 73.6, 48.6, 1.2, 0.3], ['salt', 48.4, 44.4, 1.7, 0.45], ['wood', 44.8, 48.6, 0.9, 0.3], ['wood', 61, 43, 0.9, 0.3]],
    grove: ['seapine', 'seapine', 'seapine'], thick: (x, y) => x > 64 && y < 48 ? 0.3 : x > 75 ? 0.22 : 0.05, clear: [[60, 54], [46, 55], [46, 58], [72, 65], [69, 65], [66, 40], [62, 51], [75, 47]] });
  const BOARD = [60, 54], WELL = [66, 40], START = [63, 52.6], EXIT = { at: [61.5, 3.5], to: '저잣거리' };
  // kind는 새 그림이 오기 전까지 세워 둘 임시 그림이다 (5단계에서 sogeumjang·haenyeo·sagong으로)
  const NPCS = [
    { id: 'sogeumjang', name: '소금 장수', kind: 'sogeumjang', at: [57.6, 49.6], face: 1 },
    { id: 'haenyeo', polite: true, name: '해녀', kind: 'haenyeo', at: [68.8, 56.4], face: -1 },
    { id: 'sagong', name: '뱃사공', kind: 'sagong', at: [48, 50.6], face: 1 },
    { id: 'post', name: '역참 포졸', kind: 'pojol', at: [69, 47.4], face: -1 },
  ];
  const HEALER = [74.4, 41.6];

  // 명소 여덟. 새로 그리는 것: kettle 소금 굽는 가마솥 셋 · wreck 뻘에 박힌 배
  const SIGHTS = [
    { n: '소금 굽는 벗집', x: 38, y: 31, k: 'kettle' }, { n: '무너진 소금 창고', x: 9, y: 43, k: 'ruin' },
    { n: '솔바람 샘', x: 91, y: 27, k: 'pond' }, { n: '모래 언덕 돌탑', x: 117, y: 31, k: 'cairn' },
    { n: '뻘에 박힌 배', x: 10, y: 64, k: 'wreck' }, { n: '물고기 가두던 돌살', x: 42, y: 73, k: 'cairn' },
    { n: '해신당 터', x: 92, y: 75, k: 'ruin' }, { n: '거북 바위', x: 127, y: 73, k: 'cairn' },
  ];
  const PANS = [[5, 18, 12, 7], [5, 29, 12, 7], [26, 19, 14, 6], [44, 19, 12, 7]];   // 소금판 [x, y, 너비, 높이]
  const KETTLES = [[33, 31], [38, 31], [43, 31]];
  const TIDE = { x1: 60, low: 86, high: 57 };                                          // 밀물: 갯벌에서 물이 low줄에서 high줄까지 올라온다

  function build(G, hash) { // 칸 지도 G(W×H)를 채운다
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < FW && y < H) G[y * FW + x] = c; }, get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.TREE : G[y * FW + x];
    const sea = (x, y) => y >= 84 + Math.floor(hash(x >> 1, 71) * 2.6) || (y > 53 && x >= 136 + Math.floor(hash(83, y >> 1) * 2.6));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (sea(x, y)) set(x, y, T.WATER);
      else if (x === 0 || y === 0 || x === W - 1 || y === H - 1) set(x, y, T.TREE);
      else if (y === 50 && hash(x, 50) < 0.85) set(x, y, T.ROCK);         // 북쪽 땅 | 바닷가: 돌둑. 군데군데 빈틈이 있다
      else if (x === 144 && y < 50) set(x, y, T.TREE);
    }
    BROOM.carve(set, ROOM, H, T, (x, y) => y >= LAIR.y1 && x > LAIR.x0 + 2 && x < LAIR.x1 - 2 ? T.WATER : null); // 검은 바위 터: 남쪽은 바다와 맞닿는다 (밀물이 드는 쪽)
    for (let y = ROCK_R.y0; y <= ROCK_R.y1; y++) for (let x = ROCK_R.x0; x <= ROCK_R.x1; x++) { const dx = (x - 108) / 8.2, dy = (y - 70.5) / 8.4; if (dx * dx + dy * dy < 1) set(x, y, T.ROCK); } // 문이 난 검은 바위
    for (let y = YARD_R.y0; y <= YARD_R.y1; y++) for (let x = YARD_R.x0; x <= YARD_R.x1; x++) set(x, y, x === YARD_R.x0 || x === YARD_R.x1 || y === YARD_R.y1 ? T.ROCK : T.DIRT); // 터 어귀: 바위로 둘린 문 앞 마당
    for (const [a, b, c, d] of ROADS) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) set(x, y, T.PATH);
    for (let x = 58; x <= 65; x++) for (let y = 90; y <= 91; y++) set(x, y, T.PATH); // 나루터 끝 선착장
    for (let x = 107; x <= 108; x++) set(x, YARD_R.y1, T.ROPE);
    YARD.place(set);
    for (const h of HOUSES) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) set(x, y, T.HOUSE);
    set(BOARD[0], BOARD[1], T.BOARD); set(WELL[0], WELL[1], T.WELL);
    for (const S of SIGHTS) for (let y = S.y - 4; y <= S.y + 4; y++) for (let x = S.x - 7; x <= S.x + 7; x++) {
      const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy * 1.2);
      if (S.k === 'cairn') { if (d >= 2.2 && d < 3 && !(dy > 0 && Math.abs(dx) <= 1)) set(x, y, T.ROCK); else if (d < 1.6) set(x, y, T.STONE); }
      else if (S.k === 'pond') { if ((dx / 2.6) ** 2 + (dy / 1.8) ** 2 < 1) set(x, y, T.WATER); }
      else if (S.k === 'ruin') { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 2) set(x, y, (Math.abs(dx) === 3 || Math.abs(dy) === 2) && hash(x, y + 9) < 0.7 && !(dy === 2 && Math.abs(dx) <= 1) ? T.WALL : T.STONE); }
      else if (S.k === 'kettle') { if (Math.abs(dx) <= 7 && Math.abs(dy) <= 2) set(x, y, KETTLES.some(k => k[0] === x && k[1] === y) ? T.HOUSE : T.DIRT); }
      else if (S.k === 'wreck') { if (Math.abs(dx) <= 2 && dy === 0) set(x, y, T.HOUSE); }
    }
    const inPan = (x, y) => PANS.some(([a, b, w, h]) => x >= a - 1 && y >= b - 1 && x <= a + w && y <= b + h);
    const clear = [...PACKS.map(p => [p[4], p[5]]), ...SIGHTS.flatMap(S => [[S.x, S.y], [S.x - 3, S.y - 3], [S.x + 3, S.y - 3], [S.x - 3, S.y + 3], [S.x + 3, S.y + 3]])];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (get(x, y) !== T.GRASS || inPan(x, y) || inR(PIER, x, y) || clear.some(([a, b]) => Math.abs(a - x) <= 2 && Math.abs(b - y) <= 2)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => get(x + dx, y + dy) === T.PATH)) continue;
      const z = zoneOf(x, y), h = hash(x + 900, y + 700);
      if (x > 35 && x < 86 && y > 28 && y < 74 && h < (z === '갯바위' ? 0.13 : 0.03)) continue; // 마을 둘레에는 잔돌을 두지 않는다 (마을 땅과 사냥터 땅이 섞이는 자리)
      if (z === '염전') { if (h < 0.03) set(x, y, T.ROCK); else if (h < 0.05) set(x, y, T.TREE); }
      else if (z === '솔밭 모래') { if (h < 0.12) set(x, y, T.TREE); else if (h < 0.14) set(x, y, T.ROCK); }
      else if (z === '갯벌') { if (h < 0.025) set(x, y, T.ROCK); }
      else if (z === '갯바위') { if (h < 0.13) set(x, y, T.ROCK); }
    }
    return G;
  }
  // 구운 바닥 위에 더 그리는 것 (지도를 만들 때 한 번). f(색, x, y, 너비, 높이)는 낮은 해상도 픽셀, 칸 하나가 LP
  function paint(f, LP, hash, at) {
    // 검은 바위 터의 바닥 (BOSS-ROOM-001): 젖은 검은 갯바위 너럭. 넓적한 판 사이로 틈이 지고, 바다와 닿는 남쪽은 물기가 번들거린다
    for (let y = LAIR.y0; y <= LAIR.y1; y++) for (let x = LAIR.x0; x <= LAIR.x1; x++) {
      if (at(x, y) !== T.DIRT) continue; const X = x * LP, Y = y * LP, h = hash(x * 3 + 1, y * 5 + 2), wet = Math.max(0, (y - (LAIR.y1 - 5)) / 5);
      f(['#4a4548', '#514b4e', '#57514f', '#4e4a50'][Math.floor(h * 4)], X, Y, LP, LP);
      for (let k = 0; k < 5; k++) { const a = Math.floor(hash(x * 7 + k, y * 3) * 13), b = Math.floor(hash(x, y * 7 + k * 5) * 14); f(k % 2 ? '#5f5856' : '#423d42', X + a, Y + b, 2 + k % 2, 1); }
      const bx = x >> 1, by = (y + (bx % 2)) >> 1, right = ((x + 1) >> 1) !== bx, down = ((y + 1 + (bx % 2)) >> 1) !== by; // 두 칸짜리 판의 틈
      if (right && hash(bx, by + 40) < 0.8) { f('#2e2a30', X + 15, Y, 1, LP); f('#655e5c', X + 14, Y + 1, 1, LP - 3); }
      if (down && hash(bx + 40, by) < 0.8) { f('#2e2a30', X, Y + 15, LP, 1); f('#655e5c', X + 1, Y + 14, LP - 3, 1); }
      if (h < 0.035) { f('#39414a', X + 3, Y + 7, 10, 3); f('#39414a', X + 5, Y + 6, 6, 5); f('#44525c', X + 5, Y + 8, 6, 1); f('#6e868e', X + 6, Y + 7, 2, 1); } // 고인 물
      else if (h > 0.93) for (let k = 0; k < 4; k++) f('#c8ccc0', X + 3 + Math.floor(hash(x + k, y) * 10), Y + 4 + Math.floor(hash(x, y + k) * 9), 1, 1); // 따개비
      if (wet > 0) { for (let k = 0; k < 16; k += 2) if (hash(x * 16 + k, y * 2) < wet * 0.8) f('#3d5562', X + k, Y + Math.floor(hash(x + k, y * 9) * 15), 2, 1); if (at(x, y + 1) === T.WATER) { f('#2f4a58', X, Y + 12, LP, 4); f('#9ab8c0', X + Math.floor(h * 8), Y + 12, 5, 1); if (h > 0.5) f('#3a5a3a', X + 3, Y + 9, 2, 4); } }
    }
    for (const [a, b, w, h] of PANS) { // 소금판: 흙 둑 안에 얕은 물, 가장자리와 군데군데 흰 소금
      f('#5c4e38', a * LP - 2, b * LP - 2, w * LP + 4, h * LP + 4); f('#94805c', a * LP - 1, b * LP - 1, w * LP + 2, h * LP + 2);
      for (let py = 0; py < h; py += 3) for (let pxx = 0; pxx < w; pxx += 4) {
        const ww = Math.min(4, w - pxx), hh = Math.min(3, h - py), X = (a + pxx) * LP + 1, Y = (b + py) * LP + 1, dry = hash(a + pxx, b + py) < 0.35;
        f('#5c4e38', X - 1, Y - 1, ww * LP, hh * LP); f(dry ? '#d8dcd6' : '#8fb2bc', X, Y, ww * LP - 2, hh * LP - 2); f(dry ? '#f0f2ec' : '#a8c8ce', X + 1, Y + 1, ww * LP - 4, 2);
        for (let k = 0; k < ww * hh * 5; k++) { const x = X + 1 + Math.floor(hash(X + k, Y) * (ww * LP - 7)), y = Y + 1 + Math.floor(hash(X, Y + k * 3) * (hh * LP - 5)); f(k % 3 ? '#e8f0ee' : dry ? '#b8bfb8' : '#c4dce0', x, y, k % 4 ? 2 : 4, 1); }
        if (hh > 1 && hash(a + pxx + 5, b + py) < 0.5) { const x = X + 10 + Math.floor(hash(X, 5) * 24), y = Y + 14; f('#9aa8a8', x - 5, y + 3, 13, 2); f('#dfe6e2', x - 4, y, 11, 4); f('#ffffff', x - 2, y - 3, 7, 4); f('#ffffff', x, y - 5, 3, 2); } // 소금 무더기
      }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x * LP, Y = y * LP, c = at(x, y), z = zoneOf(x, y);
      if (c === T.PATH && y >= 84 && x >= 58 && x <= 65) { // 나무 다리
        f('#4a3018', X, Y, LP, LP); for (let k = 0; k < 16; k += 4) { f(hash(x, y * 4 + k) < 0.5 ? '#a07848' : '#8e683c', X, Y + k, LP, 3); f('#b88e58', X, Y + k, LP, 1); }
        for (const side of [-1, 1]) if (at(x + side, y) === T.WATER) { f('#3a2410', X + (side < 0 ? 0 : 13), Y, 3, LP); if (y % 2) f('#c89a60', X + (side < 0 ? 0 : 13), Y - 5, 3, 8); }
        if (at(x, y + 1) === T.WATER) { f('#3a2410', X, Y + 13, LP, 5); f('#6a4a28', X + 4, Y + 16, 3, 5); }
      } else if (c === T.GRASS && z === '갯벌') { // 물결 자국과 숨구멍
        for (let k = 0; k < 3; k++) { const a = X + Math.floor(hash(x * 5 + k, y) * 9), b = Y + 2 + k * 5; f('#453c33', a, b, 7, 1); f('#8c7f6c', a + 1, b - 1, 5, 1); }
        if (hash(x + 9, y + 4) < 0.3) { const a = X + 5 + Math.floor(hash(x, y + 60) * 6), b = Y + 8; f('#2c2620', a, b, 2, 2); f('#9a8c76', a, b + 2, 2, 1); }
        if (hash(x + 21, y + 8) < 0.07) { f('#3c5a34', X + 4, Y + 9, 8, 2); f('#587c44', X + 5, Y + 8, 5, 1); }
      } else if (c === T.GRASS && z === '갯바위' && hash(x + 3, y + 40) < 0.22) { f('#dfe4e2', X + 5, Y + 9, 2, 1); f('#dfe4e2', X + 8, Y + 11, 1, 1); f('#3e5a48', X + 3, Y + 12, 5, 1); }
    }
  }

  // 새 요괴 셋. 이름과 생김새는 전해 오는 이야기에서, 싸우는 방식은 이 게임에서 지었다
  const YOKAI = {
    jangja: { name: '장자마리', type: '물', hp: 165, atk: 17, speed: 96, range: 62, cd: 1.4, xp: 36, gold: 12, px: 3, lurk: true,
      basic: '뻘 손바닥', heavy: { name: '뒹굴며 밀치기', shape: 'line', len: 240, width: 84, mult: 1.6, pull: -110 } },
    datbal: { name: '주둥이닷발꽁지닷발', type: '나무', hp: 160, atk: 19, speed: 104, range: 128, cd: 1.7, xp: 40, gold: 13, px: 3, hitrun: true,
      basic: '부리 쪼기', heavy: { name: '닷 발 부리', shape: 'line', len: 380, width: 48, mult: 2.1 } },
    ineo: { name: '인어', type: '물', hp: 180, atk: 19, speed: 84, range: 220, cd: 1.7, xp: 46, gold: 15, px: 3, ranged: true,
      basic: '물방울', heavy: { name: '홀리는 노래', shape: 'ring', r: 250, mult: 0.9, song: 170 } },
    ...window.VILLAGE_FOES.sogeum.YOKAI, // foes-villages.js
  };
  const EVOLVE = {
    jangja: { name: '너울 장자마리', skill: '뻘 뒹굴기', shape: 'leap', r: 95, at: 'target', stun: true },
    datbal: { name: '열 발 주둥이', skill: '부리 소나기', shape: 'ring', r: 105, at: 'target', mult: 1.3 },
    ineo: { name: '달빛 인어', skill: '홀리는 노래', shape: 'pull', r: 180, at: 'self' },
    ...window.VILLAGE_FOES.sogeum.EVOLVE, // foes-villages.js
  };
  // 놀이 자리. 하는 방법은 play-sogeum.js
  const WORK = { salt: KETTLES.map(([x, y]) => [x, y + 1]), clam: [[24, 56], [30, 61], [38, 64], [48, 71], [56, 71], [26, 70], [34, 67], [46, 74], [55, 69], [15, 58], [16, 69], [38, 73]],
    lure: { from: [[74, 66], [94, 60], [122, 72]], to: [61, 81] }, ferry: [64, 90], mask: HOUSES.map(h => [h.x + Math.floor(h.w / 2), h.y + 3]) };

  const QUESTS = [
    { id: 'jangja1', title: '뻘 속의 장난꾼', lv: 17, text: '갯벌에서 장자마리 한 마리를 봉인하세요', kind: 'seal', target: 'jangja', n: 1, at: [35, 60], xpF: 0.05, gold: 130, seals: 4 },
    { id: 'yeomjeon9', title: '소금밭 지키기', lv: 17, text: '염전의 요괴를 9마리 물리치세요', kind: 'kill', zone: '염전', n: 9, at: [40, 25], xpF: 0.05, gold: 140, potions: 3 },
    { id: 'salt12', title: '소금 굽기', lv: 17, text: '가마솥 셋의 거품을 넘치기 전에 걷으세요', kind: 'salt', n: 1, at: WORK.salt[1], xpF: 0.04, gold: 150, seals: 3 },
    { id: 'clam8', title: '물때 맞춰 조개 캐기', lv: 18, text: '물이 빠졌을 때 갯벌에서 조개 8개를 캐세요', kind: 'clam', n: 8, at: WORK.clam[0], xpF: 0.04, gold: 160, potions: 3 },
    { id: 'datbalboss', title: '긴 부리의 주인', lv: 18, text: '솔밭 모래의 주둥이닷발 우두머리 물리치기', kind: 'boss', target: 'datbal', n: 1, at: [109, 22], xpF: 0.06, gold: 180, gear: 2 },
    { id: 'ineo1', title: '노래하는 바위', lv: 19, text: '갯바위에서 인어 한 마리를 봉인하세요', kind: 'seal', target: 'ineo', n: 1, at: [76, 72], xpF: 0.05, gold: 170, seals: 4 },
    { id: 'lure3', title: '노래에 홀린 뱃사람', lv: 19, text: '홀린 뱃사람 셋을 깨워 나루터로 데려오세요', kind: 'lure', n: 3, at: WORK.lure.from[0], xpF: 0.05, gold: 190, potions: 3 },
    { id: 'reef10', title: '갯바위 길 트기', lv: 20, text: '갯바위의 요괴를 10마리 물리치세요', kind: 'kill', zone: '갯바위', n: 10, at: [92, 54], xpF: 0.05, gold: 200, gear: 2 },
    { id: 'ferry1', title: '약 실은 나룻배', lv: 20, text: '나루터에서 배를 타고 약을 지켜 오세요', kind: 'ferry', n: 1, at: WORK.ferry, xpF: 0.04, gold: 200, potions: 4 },
    { id: 'mask5', title: '대문마다 처용 얼굴', lv: 21, text: '마을 다섯 집 대문에 처용 얼굴을 그리세요', kind: 'mask', n: 5, at: WORK.mask[0], xpF: 0.04, gold: 210, ward: true },
    { id: 'yeoksin', title: '역신 토벌', lv: 21, text: '검은 바위 터의 역신 물리치기 (나무가 잘 들어요)', kind: 'raid', boss: 'yeoksin', n: 1, at: [108, 78], xpF: 0, gold: 0 },
  ];
  const LAIR_GATES = [[159, 44], [178, 44], [159, 56], [178, 56]];                                       // 처용의 얼굴을 펼치는 돌문
  const BOSS = { key: 'yeoksin', name: '역신', type: '물', lv: 21, xpF: 0.06, gold: 700, at: [168, 49], // 움직임은 boss-yeoksin.js
    attacks: [
      { name: '병 옮기기', from: 1, shape: 'front', r: 140, dur: 1.0, mult: 1.8, when: '대상이 210px 안' },
      { name: '부스럼 뿌리기', from: 1, shape: 'circle', r: 82, dur: 1.15, mult: 1.4, when: '사람마다 발밑에 하나' },
      { name: '검은 바람', from: 1, shape: 'line', len: 600, width: 120, dur: 1.2, mult: 1.6, when: '간격마다 대상 쪽으로' },
      { name: '터지는 병', from: 2, shape: 'circle', r: 120, dur: 0.8, mult: 1.3, when: '가짜를 쳤을 때 그 자리' },
    ] };
  const BITS = [[17, 62], [29, 59], [9, 70], [39, 76], [46, 69]];                                        // 빈 배에서 흩어진 부적 조각
  const SAMS = [[69, 71], [82, 71], [98, 55], [123, 60], [133, 64], [116, 79]];                          // 전복 (해녀 부탁)
  const SACKS = [[9, 14], [30, 27], [36, 38], [55, 30], [12, 39], [34, 5]];                              // 소금 가마니 (소금 장수 부탁)
  const STORY = [
    { npc: 'sagong', title: '빈 배', hint: '갯벌에서 부적 조각을 주워 해녀에게 보이세요', goal: { kind: 'bit', n: 3 }, lines: [
      '자네가 이무기를 잡은 사냥꾼인가. 물길이 열렸으니 배가 들어와야 하는데, 온 것은 빈 배뿐이야.',
      '노도 그대로, 짐도 그대로. 사람만 없어. 벌써 세 척째라네.',
      '배에 붙어 있던 부적이 찢겨 갯벌에 흩어졌네. 조각 세 개만 주워 해녀에게 보여 주게. 바다 일은 그이가 제일 밝아.'] },
    { npc: 'haenyeo', title: '바다를 건너온 손님', hint: '갯벌의 요괴를 물리치고 뱃사공에게 돌아가세요', goal: { kind: 'kill', zone: '갯벌', n: 8 }, reward: { potions: 3, gold: 80 }, lines: [
      '이 먹 냄새, 약 냄새예요. 병을 막으려고 붙인 부적이 안쪽에서부터 탔어요.',
      '바다를 건너온 손님이 있네요. 역신이요. 병을 옮기고 다니는 귀신이에요.',
      '손님이 오면 뻘에 사는 것들부터 날뛰어요. 갯벌을 가라앉혀 주면, 뱃사공 아저씨도 다시 배를 띄울 거예요.'] },
    { npc: 'sagong', title: '문에 걸린 얼굴', hint: '검은 바위 터의 역신을 물리치세요', goal: { kind: 'boss', key: 'yeoksin' }, open: 'lair', lines: [
      '갯벌이 잠잠해졌으니 이제 노를 저을 만하네. 저잣거리 연못가까지는 내가 태워 줌세.',
      '역신은 검은 바위 터에 있어. 옛날에 처용이라는 이가 춤 한 자락으로 역신을 물러나게 했다지.',
      '그 뒤로 역신은 처용의 얼굴이 걸린 문에는 못 들어간다네. 바위 터에도 옛사람이 세운 문이 넷 있어.',
      '금줄은 내가 풀어 두겠네. 독이 자욱하거든 문을 찾아 처용의 얼굴을 펼치게.'] },
    { npc: 'sogeumjang', title: '다시 굽는 소금', hint: '', goal: null, end: true, reward: { gold: 500, gear: 3, xpF: 0.05 }, lines: [
      '보시오, 가마솥마다 김이 오르지 않소. 빈 배의 사람들도 섬에서 다 찾았다 하오.',
      '손님이 물러가며 처용의 얼굴에 절을 하더라고, 뱃사공이 그러더이다. 귀신도 예의는 아는 모양이오.',
      '오늘 구운 첫 소금이오. 짜다고 울지는 마시오. 기뻐서 그런 거라 칩시다.'] },
  ];
  const ERRANDS = {
    haenyeo: { name: '해녀', steps: [
      { title: '숨 한 번에 하나', lv: 17, lines: ['인어가 노래를 부르는 동안은 물질을 못 해요. 귀에 물이 들어가면 끝이거든요.', '갯바위에 붙은 전복을 3개만 따다 줄래요? 반짝이는 껍데기를 찾으면 돼요.'],
        goal: { kind: 'sam', n: 3 }, hint: '갯바위에서 전복 3개', done: '알이 꽉 찼네요! 오늘 저녁은 전복죽이에요.', reward: { gold: 150, xpF: 0.04, potions: 3 } },
      { title: '발목을 잡는 손', lv: 18, lines: ['물속에서 발목을 잡는 건 물귀신이에요. 친구들이 무서워서 바다에 안 나와요.', '물귀신 5마리만 쫓아 줘요.'],
        goal: { kind: 'kind', k: 'water', n: 5 }, hint: '물귀신 5마리', done: '물이 한결 가벼워졌어요. 고마워요.', reward: { gold: 170, xpF: 0.04 } },
      { title: '바다의 것은 산 채로', lv: 19, lines: ['바다에서 난 건 함부로 죽이는 게 아니래요. 할머니가 그러셨어요.', '요괴를 4번 봉인해 줄래요? 그러면 바다도 화를 덜 낼 거예요.'],
        goal: { kind: 'seal', n: 4 }, hint: '요괴 4번 봉인', done: '오늘은 파도 소리가 순해요. 들려요?', reward: { seals: 6, xpF: 0.04 } },
      { title: '인어의 빗', lv: 20, lines: ['전복을 따다가 이런 걸 주웠어요. 인어가 쓰던 빗 같아요.', '나는 겁나서 못 가지고 있겠어요. 어떻게 할래요?'],
        choice: [
          { name: '바다에 돌려준다', desc: '보상: 재주 한 점 더', reply: '방금 물결이 웃은 것 같지 않아요? 당신한테도 좋은 일이 있을 거예요.', reward: { talent: 1, xpF: 0.04 } },
          { name: '장터에 내다 판다', desc: '보상: 엽전 700', reply: '산 사람도 머리가 고와지겠네요. 여기, 받은 돈이에요.', reward: { gold: 700, xpF: 0.04 } }] },
    ] },
    sogeumjang: { name: '소금 장수', hello: '소금 사시오! 귀신도 피해 가는 소금이오.', ask: '어찌하시겠소?', shop: ['eojuk', 'saltbag'], steps: [
      { title: '흩어진 소금 가마', lv: 17, lines: ['요괴 때문에 지고 가던 소금을 염전에 다 버리고 뛰었소. 부끄럽지만 목숨이 먼저 아니오.', '소금 가마 3개만 찾아 주시오. 비라도 오면 다 녹소.'],
        goal: { kind: 'sam', set: 'sacks', n: 3 }, hint: '염전에서 소금 가마 3개', done: '한 톨도 안 녹았소! 이 은혜는 짜게 갚지 않겠소.', reward: { gold: 160, xpF: 0.04, seals: 3 } },
      { title: '짚신 도둑', lv: 18, lines: ['장자마리라는 놈들이 내 짚신을 뻘에 묻고 웃더이다. 벌써 다섯 켤레째요.', '장자마리 5마리만 혼내 주시오.'],
        goal: { kind: 'kind', k: 'jangja', n: 5 }, hint: '장자마리 5마리', done: '속이 다 시원하오. 짚신은… 포기하겠소.', reward: { gold: 180, xpF: 0.04 } },
      { title: '지붕을 뚫는 부리', lv: 19, lines: ['주둥이가 닷 발, 꽁지가 닷 발인 새를 보셨소? 소금 곳간 지붕에 구멍을 내놓았소.', '놈들 5마리를 쫓아 주시오.'],
        goal: { kind: 'kind', k: 'datbal', n: 5 }, hint: '주둥이닷발 5마리', done: '지붕을 고쳤소. 부리 자국은 창문으로 쓰기로 했소.', reward: { gold: 200, xpF: 0.04, potions: 3 } },
      { title: '소금을 말리는 불', lv: 20, lines: ['강철이가 지나가면 가을도 봄이라 했소. 솔밭이 마르면 땔감도 끝이오.', '강철이 6마리만 물리쳐 주시오. 그러면 올 소금 농사는 됐소.'],
        goal: { kind: 'kind', k: 'gangcheol', n: 6 }, hint: '강철이 6마리', done: '이 소금은 값을 안 받겠소. 대신 이걸 받으시오. 집안에 내려오던 것이오.', reward: { gold: 300, xpF: 0.05, gear: 3 } },
    ] },
  };

  // 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 칸 x, 칸 y]
  const PACKS = [
    ['염전', null, ['toad', 'datbal'], 17, 51, 28],
    ['염전', null, ['toad', 'toad'], 17, 45, 11],
    ['염전', null, ['datbal', 'datbal'], 17, 31, 9],
    ['염전', null, ['toad', 'toad'], 17, 27, 40],
    ['염전', null, ['toad', 'datbal'], 17, 35, 43],
    ['염전', null, ['toad', 'toad'], 17, 14, 10],
    ['염전', null, ['datbal', 'toad'], 18, 4, 6],
    ['염전', null, ['toad', 'toad'], 18, 25, 30],
    ['염전', null, ['datbal', 'datbal'], 18, 17, 40],
    ['염전', 'toad', ['toad', 'datbal'], 18, 55, 6],
    ['염전', null, ['datbal', 'datbal'], 18, 3, 38],
    ['염전', null, ['datbal', 'toad'], 18, 24, 4],
    ['갯벌', null, ['jangja', 'jangja'], 18, 53, 71],
    ['갯벌', null, ['jangja', 'water'], 18, 35, 58],
    ['갯벌', null, ['jangja', 'jangja'], 18, 26, 65],
    ['갯벌', null, ['jangja', 'jangja'], 18, 48, 75],
    ['갯벌', null, ['jangja', 'jangja'], 18, 13, 55],
    ['갯벌', null, ['water', 'jangja'], 19, 5, 72],
    ['갯벌', null, ['jangja', 'jangja'], 19, 30, 72],
    ['갯벌', null, ['jangja', 'water'], 19, 14, 75],
    ['갯벌', null, ['jangja', 'jangja'], 19, 47, 81],
    ['갯벌', 'jangja', ['jangja', 'water'], 19, 32, 81],
    ['갯벌', null, ['jangja', 'water'], 19, 12, 81],
    ['갯벌', null, ['jangja', 'water'], 19, 34, 53],
    ['갯벌', null, ['jangja', 'water'], 19, 4, 58],
    ['솔밭 모래', null, ['singiru', 'datbal'], 19, 72, 28],
    ['솔밭 모래', null, ['gangcheol'], 19, 70, 8],
    ['솔밭 모래', null, ['singiru', 'singiru'], 19, 86, 40],
    ['솔밭 모래', null, ['gangcheol', 'datbal'], 19, 80, 21],
    ['솔밭 모래', null, ['singiru', 'gangcheol'], 19, 86, 8],
    ['솔밭 모래', null, ['datbal', 'datbal'], 19, 98, 38],
    ['솔밭 모래', null, ['gangcheol', 'singiru'], 19, 99, 22],
    ['솔밭 모래', null, ['singiru', 'singiru'], 19, 102, 6],
    ['솔밭 모래', null, ['gangcheol', 'gangcheol'], 19, 118, 41],
    ['솔밭 모래', 'datbal', ['datbal', 'singiru'], 19, 109, 22],
    ['솔밭 모래', null, ['gangcheol', 'singiru'], 20, 118, 8],
    ['솔밭 모래', null, ['singiru', 'gangcheol'], 20, 122, 21],
    ['솔밭 모래', null, ['gangcheol', 'singiru'], 20, 134, 10],
    ['솔밭 모래', 'gangcheol', ['gangcheol', 'singiru'], 20, 137, 25],
    ['솔밭 모래', null, ['datbal', 'gangcheol'], 20, 134, 40],
    ['솔밭 모래', 'singiru', ['gangcheol'], 20, 139, 36],
    ['솔밭 모래', null, ['datbal', 'gangcheol'], 20, 76, 3],
    ['솔밭 모래', null, ['singiru', 'gangcheol'], 20, 130, 3],
    ['갯바위', null, ['ineo', 'sondol'], 20, 71, 72],
    ['갯바위', null, ['ineo', 'ineo'], 20, 80, 71],
    ['갯바위', null, ['ineo', 'sondol'], 20, 86, 55],
    ['갯바위', null, ['ineo', 'ineo'], 20, 92, 54],
    ['갯바위', null, ['ineo', 'sondol'], 20, 84, 62],
    ['갯바위', null, ['ineo', 'ineo'], 20, 69, 75],
    ['갯바위', null, ['ineo', 'sondol'], 20, 100, 53],
    ['갯바위', null, ['ineo', 'ineo'], 21, 116, 54],
    ['갯바위', null, ['ineo', 'ineo'], 21, 122, 66],
    ['갯바위', null, ['ineo', 'ineo', 'sondol'], 21, 131, 58],
    ['갯바위', 'ineo', ['ineo', 'sondol'], 21, 131, 80],
    ['갯바위', null, ['ineo', 'sondol'], 21, 98, 82],
    ['갯바위', null, ['ineo', 'sondol'], 21, 77, 78],
  ];
  const SMALLTALK = {
    sogeumjang: ['설령에서 얼어 죽을 뻔했지 뭐요. 그래도 소금은 안 얼더이다.', '소금 한 줌이면 귀신도 돌아간다 했소.'],
    haenyeo: ['물속에서는 욕심부리면 숨이 모자라요.', '노래가 들리거든 바위 뒤로 숨어요. 고운 노래일수록요.'],
    sagong: ['물때를 모르면 배도 사람도 뻘에 앉는 게야.', '북소리가 나거든 뭍으로 올라오게.'],
  };
  function drawFind(k, f, t) { // 줍는 것 그림: 부적 조각, 전복, 소금 가마
    const x = Math.round(f.x / 3) * 3, y = Math.round(f.y / 3) * 3, q = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; shadowAt(x, y, k === 'sacks' ? 48 : 30);
    if (k === 'bits') { q(INK, -12, -24, 24, 24); q('#f0dca0', -9, -21, 18, 18); q('#c2384a', -6, -18, 3, 12); q('#c2384a', 0, -18, 6, 3); q('#c2384a', 0, -12, 3, 6); q(INK, 6, -6, 6, 6); }
    else if (k === 'sams') { q(INK, -18, -18, 36, 18); q('#5a6e74', -15, -15, 30, 12); q('#8ab0b0', -12, -15, 21, 6); q('#e0f0d8', -6, -12, 6, 3); q('#f0a8c0', 3, -12, 6, 3); }
    else { q(INK, -24, -36, 48, 36); q('#c8a868', -21, -33, 42, 30); q('#e0c888', -21, -33, 42, 6); q('#8e6e3c', -21, -21, 42, 3); q('#8e6e3c', -21, -12, 42, 3); q('#ffffff', -9, -39, 18, 6); }
    if (Math.floor(t * 3 + f.x) % 3 === 0) { q('#ffffff', 15, -36, 3, 9); q('#ffffff', 12, -33, 9, 3); }
  }
  const px = ([x, y]) => ({ x: x * 48, y: y * 48 });
  const dokOpen = () => !!(state.bossWon.yeoksin && state.bossWon.bulgae); // 도깨비 장은 앞의 두 마을을 구한 뒤에 열린다
  const fogBank = (cx, cy, t) => { if (dokOpen() || state.p.x < 118 * 48 || state.p.x > W * 48) return; ctx.save(); for (let i = 0; i < 12; i++) { ctx.globalAlpha = 0.5; ctx.drawImage(glowSpr(226, 234, 240), 6700 + (i % 3) * 70 + Math.sin(t * 0.4 + i) * 24, 1960 + i * 60, 420, 260); } ctx.restore(); }; // 막힌 길 끝의 안개
  const region = { id: 'sogeum', town: '소금나루', OX: 0, OY: 0, MW: FW, MH: H, ROOM, cave: (x, y) => x >= W, START: px(START), HOUSES, yard: YARD, BOARD, WELL, TENTS: [], HEALER: px(HEALER), NPCS: NPCS.map(n => ({ ...n, ...px(n.at) })), SIGHTS, HERB_SPOTS: [], BUL_PILES: [], PROPS: [], PACKS, bots: false, view: [61, 50], sea: true, xpCap: 21, xpKeep: true, over: fogBank,
    zoneOf, build, paint, safe: new Set(['소금나루', '검은 바위 터', '검은 바위 터 어귀', '검은 바위 문', '나루터']), ropes: [{ x: 108, y: 78 }], lair: { zone: '검은 바위 터', open: '검은 바위 터의 금줄이 풀렸다', chat: '검은 바위 터의 금줄이 풀렸습니다! 갯바위 남쪽 큰길에서 올라가세요' }, SACKS, drawFind, BOSS, LAIR, LAIR_GATES, bossKey: 'yeoksin', PLAY: window.PLAY_SOGEUM, TIDE, KETTLES,
    goalAt: { '갯벌': [36, 66, '갯벌'], yeoksin: [108, 78, '검은 바위 터'] },
    finds: { bits: { name: '부적 조각', col: '#e8c090', done: '부적 조각을 다 모았다 · 해녀에게 보여 주세요' }, sams: { npc: 'haenyeo', name: '전복', col: '#9cf0e0', done: '전복을 다 땄다 · 해녀에게 돌아가세요' }, sacks: { npc: 'sogeumjang', name: '소금 가마', col: '#ffffff', done: '소금 가마를 다 찾았다 · 소금 장수에게 돌아가세요' } },
    exits: [{ to: 'jeojat', hit: (x, y) => y < 2.2 && x > 58 && x < 66, at: [32, 86.5], how: '대숲으로 넘어간다', tag: ['저잣거리 가는 길', 62, 5] }, { to: 'dokjang', hit: (x, y) => x > (dokOpen() ? 142.8 : 141.4) && y > 45 && y < 52, stop: 141.4, east: true, at: [3.2, 49.2], how: '안개 속으로 들어간다', need: dokOpen, why: '짙은 안개가 길을 막는다. 역신과 불개를 물리치면 걷힌다', tag: ['도깨비 장 가는 길', 139, 48] }],
    dirt: new Set(['소금나루', '검은 바위 터', '검은 바위 터 어귀', '검은 바위 문', '나루터']), pal: { '염전': 'salt', '솔밭 모래': 'sand', '갯벌': 'mud', '갯바위': 'reef', '나루터': 'mud', '검은 바위 터': 'reef', '검은 바위 터 어귀': 'reef', '검은 바위 문': 'reef', '소금나루': 'sand' },
    kinds: { '염전': ['toad', 'datbal'], '갯벌': ['jangja', 'water'], '솔밭 모래': ['singiru', 'gangcheol', 'datbal'], '갯바위': ['ineo', 'sondol'] }, zoneLv: { '염전': 17, '갯벌': 18, '솔밭 모래': 19, '갯바위': 20 },
    box: { '소금나루': [38, 31, 83, 70], '염전': [0, 0, 63, 51], '솔밭 모래': [60, 0, 146, 51], '갯벌': [0, 49, 63, 92], '갯바위': [60, 49, 144, 92], '나루터': [46, 70, 78, 95], '검은 바위 터': [148, 35, 190, 67], '검은 바위 터 어귀': [93, 58, 124, 84], '검은 바위 문': [93, 58, 124, 84] } };
  window.REGION_SOGEUM = { region, id: 'sogeum', name: '소금나루', lv: [17, 21], w: W, h: H, T, TOWN: YARD.box, LAIR, PIER, ROADS, HOUSES, BOARD, WELL, START, EXIT, NPCS, HEALER, SIGHTS, PANS, KETTLES, TIDE, zoneOf, build, YOKAI, EVOLVE, QUESTS, STORY, ERRANDS, BITS, SAMS, SACKS, WORK, BOSS, POSTS: [], LAIR_POSTS: [], SMALLTALK, PACKS };
})();
