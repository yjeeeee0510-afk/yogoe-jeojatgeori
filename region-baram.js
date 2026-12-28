// PROTOTYPE - NOT FOR PRODUCTION
// 바람섬 (ISLE-DEV-001, 바람섬 계획). 땅·사람·무리와 섬의 바람. 조절 값은 config.js의 wind_*, glide_*에 있다.
// 자리는 모두 이 지역만의 칸 좌표다: 왼쪽 위가 (0, 0), 크기 146×102. 둘레는 모두 바다이고, 소금나루에서 배로만 온다.
(() => {
  const T = { GRASS: 0, PATH: 1, DIRT: 2, WATER: 3, TREE: 4, WALL: 5, HOUSE: 6, FENCE: 7, STONE: 8, ROCK: 9, BOARD: 11, WELL: 12, TENT: 13, ROPE: 14, DAM: 19 }; // index.html의 TL과 같은 번호. DAM: 돌담 (yards.js)
  const W = 146, H = 102, OLD = { x0: 104, y0: 10, x1: 127, y1: 30 }, PIER = { x0: 18, y0: 88, x1: 32, y1: 98 };
  // 보스 방 (BOSS-ROOM-001): 큰 뱀의 굴는 지도 동쪽 끝 너머의 큰 방이다. 옛 자리(OLD)는 문 앞 마당으로 남고, 그 안의 문 바위에 난 문으로 들어간다 (boss-room.js)
  const { FW, LAIR, ROOM, mv, zoneOf: roomZone } = BROOM_PLAN.plan(W, OLD, { sx: 1.1, sy: 1.05, /* 장치 사이 거리는 예전과 비슷하게 (넓히면 싸움이 길어진다) */ zone: '큰 뱀의 굴', gate: '큰 뱀의 굴 문', yard: '큰 뱀의 굴 어귀', art: 'keunbaem-door', y0: 7 });
  BROOM_PLAN.dress(ROOM, 'keunbaem', ['skin', 'altar', 'skin', 'altar']); ROOM.look = 'keunbaem';
  const inR = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;
  const zoneOf = (x, y) => YARD.inside(x, y) ? '바람섬' : roomZone(x, y) || (inR(PIER, x, y) ? '섬 나루터' : y < 53 + Math.sin(x * 0.33) * 1.3 + Math.sin(x * 0.81) * 0.7 ? (x < 75.5 + Math.sin(y * 0.42) * 1.5 ? '억새 오름' : '곶자왈') : (x < 62 + Math.sin(y * 0.36) * 2.4 + Math.sin(y * 0.9) ? '검은 바당' : '돌담밭'));

  // 큰길: [x0, y0, x1, y1] 폭 2칸. 마을 문 넷에서 나와 네 땅을 고리로 잇는다
  const ROADS = [
    [24, 50, 25, 96], [24, 50, 56, 51],                     // 나루터 → 검은 바당 → 서문
    [24, 16, 25, 50], [24, 16, 74, 17], [73, 16, 74, 38],   // 서쪽 큰길 → 억새 오름 → 북문
    [90, 50, 126, 51], [125, 50, 126, 82], [73, 81, 126, 82], [73, 64, 74, 82], // 동문 → 돌담밭 고리 → 남문
    [74, 24, 97, 25], [96, 24, 97, 51], [96, 38, 116, 39], [115, 30, 116, 51],  // 곶자왈 고리와 큰 뱀의 굴 금줄
  ];
  // 집: 새끼줄로 동여맨 지붕에 검은 돌벽. 바람에 날리지 않게 낮고 납작하다
  const HOUSES = [
    { x: 59, y: 43, w: 5, h: 3, roof: 'straw', name: '해녀 집', kind: 'sea', art: { roof: 'rope', wall: 'stone', deco: ['abalone', 'net'] } },
    { x: 82, y: 42, w: 5, h: 3, roof: 'straw', name: '돌챙이 집', art: { roof: 'rope', wall: 'stone', deco: ['smoke'] } },
    { x: 59, y: 57, w: 5, h: 3, roof: 'straw', name: '빈집', art: { roof: 'rope', wall: 'stone' } },
    { x: 80, y: 56, w: 5, h: 3, roof: 'straw', name: '역참', kind: 'post', art: { roof: 'rope', wall: 'stone', deco: ['post'] } },
    { x: 66, y: 38, w: 4, h: 3, roof: 'straw', name: '본향당', kind: 'shrine', art: { roof: 'rope', wall: 'stone', deco: ['white', 'flags'] } },
  ];
  // 마을 터 (makeTown은 towns.js): 둘레를 검은 돌담으로 두르고 문 넷마다 돌하르방이 선다. 돌담 안에는 바람이 없다
  const YARD = makeTown({ box: [54, 35, 92, 67], land: 'isle', style: 2, houses: HOUSES,
    roads: [{ at: [[74, 33], [74.2, 40], [73, 46], [73, 53], [74, 60], [74, 69]], w: 1.2 }, { at: [[52, 51], [58, 51.8], [66, 52.4], [73, 51.6]], w: 1.2 }, { at: [[73, 51.6], [80, 50.8], [87, 51], [94, 51]], w: 1.2 },
      { at: [[73.6, 42], [70.6, 42.6], [68, 42.4]], w: 0.8 }, { at: [[73.6, 58.6], [68, 61.6], [62, 61.4]], w: 0.8 }],
    dirt: [[73, 52, 5.4, 3.2], [62, 47.4, 4, 1.4], [84.6, 46.2, 4, 1.5], [82.6, 60.4, 4, 1.6], [61.6, 61.2, 3.4, 1.4], [68, 42.4, 2.8, 1.3]],
    yards: [[0, 'basalt', [56, 41, 67, 49], [[61, 49], [62, 49]]], [1, 'basalt', [79, 40, 90, 48], [[83, 48], [84, 48]]]],
    open: [[2, [57, 60, 66, 63]], [3, [79, 59, 87, 62]], [4, [65, 41, 71, 43]]],
    walls: [['basalt', 54, 35, 92, 35], ['basalt', 54, 67, 92, 67], ['basalt', 54, 36, 54, 66], ['basalt', 92, 36, 92, 66]],
    marks: [['harubang', 0, 71.4, 37.6, 1, 0.5], ['harubang', 1, 76.8, 37.6, 1, 0.5], ['harubang', 0, 56.8, 54.6, 1, 0.5], ['harubang', 1, 90.2, 53.8, 1, 0.5], ['harubang', 0, 71, 66.2, 1, 0.5], ['harubang', 1, 77, 66.2, 1, 0.5], ['cairn', 0, 88.6, 64.6, 1.6, 0.6], ['cairn', 0, 57.4, 65.4, 1.6, 0.6]],
    props: [['net', 65.2, 45.6, 2.3, 0.3], ['tub', 58.2, 48, 0.6, 0.3], ['jars2', 57.8, 46.4, 1.1, 0.4], ['jars3', 88, 45.8, 1.6, 0.4], ['wood', 80.8, 46.6, 0.9, 0.3], ['altar', 69.8, 42.4, 0.8, 0.35], ['candles', 65.6, 42.4, 0.5, 0.25], ['horse', 86.8, 60.2, 1.5, 0.35], ['trough', 87, 61.6, 1.2, 0.3], ['strawbale', 78.6, 59.2, 1, 0.3], ['cart', 66.8, 55.2, 1.9, 0.45], ['bench', 79.4, 53.6, 1, 0.3]],
    grove: ['oak', 'seapine', 'oak'], thick: (x, y) => x > 86 || x < 58 ? 0.22 : 0.07, clear: [[76, 54], [70, 48], [74, 53], [62, 51], [84, 50], [63, 62], [83, 60], [77, 48]] });
  const BOARD = [77, 54], WELL = [69, 48], START = [74, 54.6], EXIT = { at: [25, 95], to: '소금나루' };
  // kind는 새 그림이 오기 전까지 세워 둘 임시 그림이다 (해녀 삼춘·돌챙이·낯선 할머니·섬 뱃사공)
  const NPCS = [
    { id: 'samchun', polite: true, name: '해녀 삼춘', kind: 'samchun', at: [62.6, 47.6], face: 1 },
    { id: 'dolchaengi', name: '돌챙이 할아버지', kind: 'dolchaengi', at: [84.2, 46.6], face: -1 },
    { id: 'halmang', name: '낯선 할머니', kind: 'halmang', at: [62, 61], face: 1 },
    { id: 'seomsagong', name: '섬 뱃사공', kind: 'seomsagong', at: [21.8, 95.4], face: 1 },
    { id: 'post', name: '역참 포졸', kind: 'pojol', at: [82.6, 60.2], face: -1 },
  ];
  const HEALER = [77.4, 49.2];
  const SIGHTS = [
    { n: '용머리 바위', x: 11, y: 58, k: 'cairn' }, { n: '바닷가 돌그물', x: 45, y: 88, k: 'cairn' }, { n: '물 고인 바위 웅덩이', x: 37, y: 71, k: 'pond' }, { n: '갈림길 돌탑', x: 38, y: 55, k: 'cairn' },
    { n: '오름 꼭대기 돌탑', x: 44, y: 27, k: 'cairn' }, { n: '돌담 두른 옛 무덤', x: 14, y: 33, k: 'ruin' }, { n: '억새밭 들머리 돌탑', x: 28, y: 20, k: 'cairn' }, { n: '바람 우는 바위', x: 61, y: 27, k: 'cairn' },
    { n: '밭 가운데 돌탑', x: 109, y: 74, k: 'cairn' }, { n: '버려진 돌집', x: 134, y: 60, k: 'ruin' }, { n: '연자매 터', x: 87, y: 88, k: 'cairn' },
    { n: '찬 숨이 나오는 구멍', x: 86, y: 14, k: 'pond' }, { n: '덩굴에 덮인 돌집', x: 133, y: 42, k: 'ruin' }, { n: '이끼 낀 돌탑', x: 105, y: 45, k: 'cairn' },
  ];
  const POOLS = [[15, 77, 3.4, 2], [48, 80, 3.6, 2.2], [35, 61, 2.6, 1.6], [56, 92, 3, 1.6]]; // 검은 바당의 물웅덩이 [x, y, 반지름 x, y]
  const FIELD = { x0: 78, y0: 55, w: 10, h: 8, nx: 7, ny: 5 };                                // 돌담밭: 밭 하나가 10×8칸, 담마다 트인 자리가 있다
  const HILL = { x: 44, y: 27, rx: 21, ry: 12 };                                              // 오름: 완만한 언덕 (걷는 데는 막힘이 없다)

  // ---- 할 일: 놀이의 자리 (움직임은 play-baram.js), 줍는 것 ----
  const WORK = {
    dive: [48, 83], float: [48, 80], raft: [24, 91], raftAt: [27, 92],
    runFrom: [29, 40], flags: [[47, 32], [62, 32], [68, 13], [44, 9], [25, 14]],
    stones: [[104, 67], [113, 60], [121, 76]],
    pen: [77, 87], ponies: [[67, 75], [76, 72], [66, 90], [96, 91], [94, 84]],
    table: [101, 47], sorghum: [[99, 35], [109, 47], [102, 41]],
  };
  const WORK_AT = Object.entries(WORK).filter(([k]) => k !== 'float' && k !== 'raftAt').flatMap(([, v]) => typeof v[0] === 'number' ? [v] : v);
  const BITS = [[29, 58], [40, 65], [20, 73], [34, 76], [55, 77]];                         // 빈 보말 껍데기
  const SAMS = [[10, 74], [22, 68], [40, 84], [56, 86], [51, 70]];                         // 떠내려간 테왁
  const TOOLS = [[31, 19], [58, 20], [38, 12], [20, 38]];                                  // 돌챙이의 정
  const BOMAL = [[13, 60], [31, 72], [44, 78], [36, 84], [58, 82], [19, 79]];              // 살찐 보말

  // ---- 바람길: 끝에 올라서면 다른 끝까지 미끄러진다. 두 끝 어디서든 탈 수 있다 ------------------------
  const WAYS = [
    { at: [[17, 71], [14, 62], [16, 50], [17, 40]], ends: ['검은 바당', '억새 오름'] },
    { at: [[47, 40], [47, 54], [50, 68], [62, 74], [84, 72]], ends: ['억새 오름', '돌담밭'] },
    { at: [[31, 11], [44, 8], [58, 9], [68, 12]], ends: ['오름 서쪽', '오름 동쪽'] },
    { at: [[32, 38], [38, 34], [50, 31], [62, 32]], ends: ['오름 아랫길', '마을 북쪽'] },
    { at: [[132, 76], [135, 66], [130, 56], [131, 46]], ends: ['돌담밭', '곶자왈'] },
    { at: [[101, 12], [92, 9], [82, 19], [76, 12]], ends: ['굴 어귀', '숲 서쪽'] },
    { at: [[34, 87], [46, 84], [58, 87], [70, 89]], ends: ['나루터 옆', '돌담밭 남쪽'] },
  ];
  for (const w of WAYS) { // 점들을 부드럽게 잇고, 반 칸마다 하나씩 찍어 둔다: P [x, y, 시작에서의 거리(칸)]
    const A = w.at, P = w.P = []; let len = 0;
    for (let i = 0; i + 1 < A.length; i++) { const a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(A.length - 1, i + 2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 2);
      for (let k = 0; k < n + (i + 2 === A.length ? 1 : 0); k++) { const t = k / n, q = [0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)), l = P[P.length - 1]; if (l) len += Math.hypot(q[0] - l[0], q[1] - l[1]); P.push([q[0], q[1], len]); } }
    w.len = len;
  }
  const wayAt = (w, s) => { const P = w.P; let i = 1; while (i < P.length - 1 && P[i][2] < s) i++; const a = P[i - 1], b = P[i], t = Math.max(0, Math.min(1, (s - a[2]) / (b[2] - a[2] || 1))); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, b[0] - a[0], b[1] - a[1]]; };
  const onWay = (x, y, r) => WAYS.some(w => w.P.some(([a, b]) => Math.abs(a - x) < r && Math.abs(b - y) < r));

  let REEDS = []; // 억새: 줄마다 [칸 x, 어긋남 x, y, 모양]
  function build(G, hash) { // 칸 지도 G(W×H)를 채운다
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < FW && y < H) G[y * FW + x] = c; }, get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.WATER : G[y * FW + x];
    const sea = (x, y) => (y > 91 && x > 25 && x < 41) || x < 3 || y < 3 || x > W - 4 || y > H - 4 || ((x - 72.5) / 67) ** 4 + ((y - 50.5) / 44) ** 4 + 0.09 * Math.sin(x * 0.31 + 1) + 0.08 * Math.sin(y * 0.37 + 2) + 0.05 * Math.sin((x - y) * 0.62) > 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (sea(x, y)) set(x, y, T.WATER);
    for (const [a, b, rx, ry] of POOLS) for (let y = b - 3; y <= b + 3; y++) for (let x = a - 4; x <= a + 4; x++) if (((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 < 1) set(x, y, T.WATER);
    for (let y = OLD.y0; y <= OLD.y1; y++) for (let x = OLD.x0; x <= OLD.x1; x++) { const dx = (x - 115.5) / 11.2, dy = (y - 19.6) / 9.4; set(x, y, dx ** 4 + dy ** 4 < 1 ? T.DIRT : T.ROCK); } // 큰 뱀의 굴: 바위로 둘린 방
    { // 돌담밭: 밭마다 오른쪽이나 아래쪽 담 하나는 꼭 트여 있어 어디든 이어진다
      const { x0, y0, w, h, nx, ny } = FIELD, wall = (x, y) => { if (get(x, y) === T.GRASS && zoneOf(x, y) === '돌담밭' && !(x > 50 && x < 96 && y < 71)) set(x, y, T.DAM); };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = x0 + i * w, Y = y0 + j * h, r = hash(i + 5, j + 50) < 0.5, gapR = r || hash(i + 9, j + 70) < 0.45, gapB = !r || hash(i + 13, j + 90) < 0.45, gy = Y + 2 + Math.floor(hash(i, j + 7) * 3), gx = X + 2 + Math.floor(hash(i + 3, j) * 5);
        if (i + 1 < nx) for (let y = Y; y <= Y + h; y++) if (!(gapR && y >= gy && y < gy + 3)) wall(X + w, y);
        if (j + 1 < ny) for (let x = X; x <= X + w; x++) if (!(gapB && x >= gx && x < gx + 3)) wall(x, Y + h); }
    }
    for (const [a, b, c, d] of ROADS) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) set(x, y, T.PATH);
    for (let y = 94; y <= 96; y++) for (let x = 20; x <= 29; x++) set(x, y, T.PATH);  // 나루터 끝 선착장
    for (let x = 115; x <= 116; x++) { set(x, 30, T.ROPE); set(x, 29, T.DIRT); set(x, 28, T.DIRT); }
    BROOM.carve(set, ROOM, H, T); BROOM.rock(set, ROOM, T);
    YARD.place(set);
    for (const h of HOUSES) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) set(x, y, T.HOUSE);
    set(BOARD[0], BOARD[1], T.BOARD); set(WELL[0], WELL[1], T.WELL);
    for (const S of SIGHTS) for (let y = S.y - 4; y <= S.y + 4; y++) for (let x = S.x - 4; x <= S.x + 4; x++) {
      const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy * 1.2);
      if (d < 4 && get(x, y) === T.DAM) set(x, y, T.GRASS);
      if (S.k === 'cairn') { if (d >= 2.2 && d < 3 && !(dy > 0 && Math.abs(dx) <= 1)) set(x, y, T.ROCK); else if (d < 1.6) set(x, y, T.STONE); }
      else if (S.k === 'pond') { if ((dx / 2.6) ** 2 + (dy / 1.8) ** 2 < 1) set(x, y, T.WATER); }
      else if (S.k === 'ruin') { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 2) set(x, y, (Math.abs(dx) === 3 || Math.abs(dy) === 2) && hash(x, y + 9) < 0.7 && !(dy === 2 && Math.abs(dx) <= 1) ? T.DAM : T.STONE); }
    }
    { const [a, b] = WORK.pen; for (let y = b - 5; y <= b + 4; y++) for (let x = a - 4; x <= a + 4; x++) if (get(x, y) === T.DAM) set(x, y, T.GRASS); } // 조랑말 우리 자리
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (get(x, y) !== T.GRASS && get(x, y) !== T.PATH && !YARD.inside(x, y) && !inR(OLD, x, y) && onWay(x + 0.5, y + 0.5, 1.6)) set(x, y, T.GRASS); // 바람길은 막히지 않는다
    const clear = [...PACKS.map(p => [p[4], p[5]]), ...WORK_AT, ...BITS, ...SAMS, ...TOOLS, ...BOMAL, ...SIGHTS.flatMap(S => [[S.x, S.y], [S.x - 3, S.y - 3], [S.x + 3, S.y - 3], [S.x - 3, S.y + 3], [S.x + 3, S.y + 3]])];
    REEDS = Array.from({ length: H }, () => []);
    for (const [x, y, n, down] of [[37, 19, 4], [56, 18, 4], [21, 27, 3, 1], [46, 41, 4], [13, 41, 3, 1], [61, 11, 3, 1], [39, 15, 4], [21, 48, 4], [57, 33, 3, 1], [30, 26, 4], [82, 25, 4], [99, 22, 3, 1], [111, 39, 4], [127, 40, 3, 1], [137, 30, 3, 1], [91, 31, 3], [118, 48, 4]]) for (let i = 0; i < n; i++) { const X = x + (down ? 0 : i), Y = y + (down ? i : 0); if (get(X, Y) === T.GRASS && !onWay(X + 0.5, Y + 0.5, 2.2)) set(X, Y, T.DAM); } // 바람막이 돌담: 그슨새를 꾀어 떨어뜨리는 곳
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (get(x, y) !== T.GRASS || YARD.inside(x, y) || onWay(x + 0.5, y + 0.5, 2.2)) continue;
      const z = zoneOf(x, y), h = hash(x + 900, y + 700), side = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => get(x + dx, y + dy) === T.PATH);
      if (z === '억새 오름' && !side && hash(x + 40, y + 11) < (hash(x >> 2, y >> 2) < 0.6 ? 0.62 : 0.16)) REEDS[y].push([x, hash(x, y + 3) * 0.6 + 0.2, hash(x + 3, y) * 0.5 + 0.5, Math.floor(hash(x + 8, y + 8) * 3)]);
      if (side || inR(PIER, x, y) || clear.some(([a, b]) => Math.abs(a - x) <= 2 && Math.abs(b - y) <= 2)) continue;
      if (x > 49 && x < 97 && y > 30 && y < 72 && h < (z === '곶자왈' ? 0.16 : 0.04)) continue; // 마을 둘레에는 나무와 돌을 덜 둔다
      if (z === '검은 바당') { if (h < 0.06) set(x, y, T.ROCK); }
      else if (z === '억새 오름') { if (h < 0.012) set(x, y, T.ROCK); else if (h < 0.022) set(x, y, T.TREE); }
      else if (z === '돌담밭') { if (h < 0.018) set(x, y, T.TREE); }
      else if (z === '곶자왈') { if (h < 0.2) set(x, y, T.TREE); else if (h < 0.26) set(x, y, T.ROCK); }
    }
    const L = [], dam = (x, y) => get(x, y) === T.DAM; // 마을 밖의 돌담도 세워서 그린다 (마을 담과 같은 그림)
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (dam(x, y) && !YARD.inside(x, y)) L.push({ mat: 'basalt', x, y, l: dam(x - 1, y), r: dam(x + 1, y), u: dam(x, y - 1), d: dam(x, y + 1) });
    if (!YARD.own) YARD.own = YARD.walls; YARD.walls = [...YARD.own, ...L];
    return G;
  }
  // 구운 바닥 위에 더 그리는 것 (지도를 만들 때 한 번). f(색, x, y, 너비, 높이)는 낮은 해상도 픽셀, 칸 하나가 LP
  function paint(f, LP, hash, at) {
    for (const w of WAYS) for (let s = 0; s < w.len; s += 0.05) { const [x, y, dx, dy] = wayAt(w, s), l = Math.hypot(dx, dy) || 1; for (let k = 0; k < 3; k++) { const o = (hash(Math.floor(s * 20), k + 60) - 0.5) * 1.7, q = Math.abs(o) / 0.85, X = (x - dy / l * o) * LP, Y = (y + dx / l * o) * LP; if (hash(k + 5, Math.floor(s * 20)) > q * 0.7) f(`rgba(236,246,250,${0.2 - q * 0.1})`, Math.round(X), Math.round(Y), 2, 1); } } // 바람길: 바람에 쓸려 옅어진 땅
    const crop = (x, y) => { const i = Math.floor((x - FIELD.x0) / FIELD.w), j = Math.floor((y - FIELD.y0) / FIELD.h), n = hash(i + 31, j + 17); return n < 0.34 ? 1 : n < 0.62 ? 2 : 0; }; // 밭마다: 1 유채꽃, 2 보리, 0 묵은 밭
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x * LP, Y = y * LP, c = at(x, y), z = zoneOf(x, y); if (YARD.inside(x, y)) continue;
      if (c === T.PATH && inR(PIER, x, y) && (y >= 94 || at(x - 1, y) === T.WATER || at(x + 1, y) === T.WATER || at(x - 2, y) === T.WATER)) { // 나무 다리
        f('#4a3018', X, Y, LP, LP); for (let k = 0; k < 16; k += 4) { f(hash(x, y * 4 + k) < 0.5 ? '#a07848' : '#8e683c', X, Y + k, LP, 3); f('#b88e58', X, Y + k, LP, 1); }
        for (const s of [-1, 1]) if (at(x + s, y) === T.WATER) { f('#3a2410', X + (s < 0 ? 0 : 13), Y, 3, LP); if (y % 2) f('#c89a60', X + (s < 0 ? 0 : 13), Y - 5, 3, 8); }
        if (at(x, y + 1) === T.WATER) { f('#3a2410', X, Y + 13, LP, 5); f('#6a4a28', X + 4, Y + 16, 3, 5); }
      } else if (c === T.GRASS && z === '검은 바당') { // 구멍 숭숭한 검은 바위
        for (let k = 0; k < 4; k++) { const a = X + Math.floor(hash(x * 5 + k, y) * 14), b = Y + Math.floor(hash(x, y * 5 + k) * 14); f('#17171d', a, b, 2, 1); f('#5c5e6a', a, b + 1, 2, 1); }
        if (hash(x + 9, y + 4) < 0.16) { const a = X + 3 + Math.floor(hash(x, y + 60) * 7), b = Y + 6; f('#2c4a34', a, b, 6, 2); f('#4c7848', a + 1, b - 1, 4, 1); }
        if (hash(x + 21, y + 8) < 0.06) { const a = X + 6, b = Y + 10; f('#e8dcc8', a, b, 3, 2); f('#b89878', a + 1, b + 1, 1, 1); }
      } else if (c === T.GRASS && z === '돌담밭' && x > FIELD.x0 && y > FIELD.y0 && !(x < 97 && y < 72) && (x - FIELD.x0) % FIELD.w && (y - FIELD.y0) % FIELD.h) { // 밭이랑
        const k = crop(x, y); if (!k) continue; f('rgba(52,38,26,0.55)', X, Y + 2, LP, 3); f('rgba(52,38,26,0.55)', X, Y + 10, LP, 3);
        for (const r of [0, 8]) for (let i = 0; i < 5; i++) { const a = X + i * 3 + Math.floor(hash(x * 3 + i, y + r) * 2), b = Y + r + 1 + Math.floor(hash(x + i, y * 3 + r) * 2); if (k === 1) { f('#3e7a34', a, b, 1, 4); f('#f6d23c', a - 1, b - 2, 3, 2); f('#fff0a0', a, b - 2, 1, 1); } else { f('#5a8a34', a, b - 1, 1, 5); f('#b8c468', a, b - 3, 1, 3); } }
      }
    }
    for (let r = 3; r >= 1; r--) for (let k = 0; k < 420; k++) { const a = k / 420 * Math.PI * 2, e = r / 3, x = Math.round((HILL.x + Math.cos(a) * HILL.rx * e) * LP), y = Math.round((HILL.y + Math.sin(a) * HILL.ry * e) * LP), low = Math.sin(a) > -0.2; if (at(Math.floor(x / LP), Math.floor(y / LP)) !== T.GRASS) continue; f(low ? 'rgba(58,50,26,0.5)' : 'rgba(255,248,206,0.45)', x, y, 3, low ? 3 : 2); } // 오름의 층진 비탈
  }

  // ---- 바람 ------------------------------------------------------------------------------------
  // 불어 가는 쪽 넷. 마을과 굴 안, 돌담·집·바위 바로 뒤에는 바람이 닿지 않는다
  const DIR = [[1, 0, '서풍'], [0, 1, '북풍'], [-1, 0, '동풍'], [0, -1, '남풍']], CALM = new Set(['바람섬', '큰 뱀의 굴']), BLOCK = new Set([T.DAM, T.WALL, T.HOUSE, T.ROCK]);
  const wind = () => state.wind || (state.wind = { d: 0, n: 1, t: 0, k: 1 });
  const windOn = () => tune.wind_on > 0;
  const lee = (x, y) => { const [dx, dy] = DIR[wind().d]; for (let i = 1; i <= tune.wind_lee; i++) if (BLOCK.has(tileAt(x - dx * i * TS, y - dy * i * TS))) return true; return false; };
  const windAt = (x, y) => !windOn() || CALM.has(zoneAt(x, y)) || lee(x, y) ? 0 : wind().k; // 0 없음 ~ 1 다 분다
  function pace(mx, my) { // 걸음 배율: 등바람이면 빨라지고 맞바람이면 조금 느려진다. 밀려나지는 않는다
    const k = windAt(state.p.x, state.p.y), [dx, dy] = DIR[wind().d], c = mx * dx + my * dy; wind().help = k * c;
    return 1 + k * (c > 0 ? c * tune.wind_fast : c * tune.wind_slow * (calmDown() ? tune.wind_end : 1));
  }
  function windTick(dt) {
    const Q = wind(); if (!windOn()) return; Q.t += dt; const left = tune.wind_every - Q.t, out = !CALM.has(zoneAt(state.p.x, state.p.y));
    if (left <= tune.wind_warn && !Q.warn) { Q.warn = true; Q.n = (Q.d + 1 + Math.floor(rng() * 3)) % 4; if (out) sfx.gale(0.25); }
    if (left <= 0) { Q.d = Q.n; Q.t = 0; Q.warn = false; }
    Q.k = Math.max(0, Math.min(1, Q.t / 0.8, left / 0.8));
    if (out && !Q.told) { Q.told = true; toast('섬에는 늘 바람이 분다 · 등바람이면 빨라지고, 돌담 뒤는 잔잔하다', '#d8f0ff', 5); }
  }
  // 바람길 타기. 타고 있으면 참 (사냥꾼의 걷기와 기술은 쉰다). 구르면 내린다
  const padXY = (w, e) => e ? w.P[w.P.length - 1] : w.P[0];
  function ride(p, dt) {
    if (state.raid || state.travel) { state.glide = null; return false; }
    const R = state.glide;
    if (!R) { let near = null;
      for (const w of WAYS) for (const e of [0, 1]) { const [x, y] = padXY(w, e); if (Math.hypot(p.x / TS - x, p.y / TS - y) < tune.glide_pad) near = [w, e]; }
      if (!near) { state.glideOff = false; return false; } if (state.glideOff || p.roll > 0) return false;
      state.glide = { w: near[0], e: near[1], s: near[1] ? near[0].len : 0, v: 0, t: 0 }; sfx.gale(0.5); burst(p.x, p.y, '#ffffff', 14, 180); toast(`바람길을 탄다 · ${josa(near[0].ends[1 - near[1]], '으로/로')}`, '#d8f0ff', 2); return true; }
    const top = tune.glide_speed / TS, w = R.w; R.t += dt; R.v = Math.min(top, R.v + top * 3 * dt); R.s += (R.e ? -1 : 1) * R.v * dt; const [x, y, dx] = wayAt(w, R.s), sx = (R.e ? -dx : dx);
    p.x = x * TS; p.y = y * TS; if (Math.abs(sx) > 0.05) p.face = sx > 0 ? 1 : -1; p.inv = Math.max(p.inv || 0, 0.4);
    const off = pressed('Space') && R.t > 0.3 && !blocked(p.x, p.y, 14, 'p'), end = R.e ? R.s <= 0 : R.s >= w.len;
    if (end) errandEvent('glide'); if (off || end) { state.glide = null; state.glideOff = true; burst(p.x, p.y, '#ffffff', 14, 160); state.allies.forEach((a, i) => { a.x = p.x - 40 + i * 30; a.y = p.y + 20; }); }
    for (const k of ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyE']) if (pressed(k)) hit.delete(k);
    return true;
  }
  // ---- 그리기: 흔들리는 억새, 바람길, 바람 줄기, 바람 화살표 ------------------------------------------
  const RS = {}; // 억새 그림: 기운 정도 -2~2, 모양 셋
  const reed = (v, lean) => { const k = v + ':' + lean; if (RS[k]) return RS[k]; const c = document.createElement('canvas'); c.width = 30; c.height = 26; const g = c.getContext('2d'), f = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), w, h); };
    for (let i = 0; i < 5; i++) { const x0 = 9 + i * 3 + (v * 2 + i * i) % 2, ht = 17 + ((i * 5 + v * 4) % 8), sp = (i - 2) * 0.9, at = y => { const q = y / ht; return Math.round(x0 + sp * q * 1.6 + lean * q * q * 3.6); };
      for (let y = 0; y < ht; y++) { const x = at(y), q = y / ht; f(q < 0.35 ? '#4a4a22' : '#7a7a38', x, 25 - y, 1, 1); if (y === 5 || y === 9) f('#6a6e30', x + (y === 5 ? 1 : -2), 24 - y, 2, 1); if (q > 0.55) { const w = q > 0.93 ? 1 : 2; f('#8a7448', x + w, 25 - y, 1, 1); f((y + i) % 3 ? '#f2e8cc' : '#d6c69c', x, 25 - y, w, 1); } } }
    f('#4a4a24', 9, 25, 14, 1); return RS[k] = c; };
  function scenery(L, t, near) {
    const cx = state.cam.x, cy = state.cam.y, Q = wind(), [wx, wy] = DIR[Q.d], nx = Q.warn ? DIR[Q.n][0] : 0, x0 = Math.floor(cx / TS) - 1, x1 = x0 + Math.ceil(1280 / TS) + 2, y1 = Math.floor((cy + 720) / TS) + 1;
    for (let y = Math.max(0, Math.floor(cy / TS) - 1); y <= Math.min(H - 1, y1); y++) for (const [x, ox, oy, v] of REEDS[y] || []) { if (x < x0 || x > x1) continue;
      const X = (x + ox) * TS, Y = (y + oy) * TS + 6, wave = Math.sin(t * 3.2 - (x * (wx || 0.4) + y * (wy || 0.3)) * 0.55), k = windOn() ? Q.k : 0;
      const lean = Math.max(-2, Math.min(2, Math.round(wx * k * (1.3 + wave * 0.8) + (1 - k) * nx * 0.9 + (wx ? 0 : wave * (0.5 + k * 0.6)))));
      L.push({ y: Y, d: () => { ctx.imageSmoothingEnabled = false; ctx.drawImage(reed(v, lean), Math.round((X - 45) / 3) * 3, Math.round((Y - 75) / 3) * 3 + (wy && k && wave > 0.4 ? 3 : 0), 90, 78); } }); }
    for (const w of WAYS) for (const e of [0, 1]) { const [x, y] = padXY(w, e), X = x * TS, Y = y * TS; if (!near(X, Y)) continue; // 바람길 어귀: 도는 바람과 이름표
      L.push({ y: -1e6 + 1, d: () => { for (let r = 0; r < 3; r++) { ctx.strokeStyle = `rgba(255,255,255,${0.75 - r * 0.18})`; ctx.lineWidth = 3; const a = t * (3 - r * 0.6) + r * 2.1; for (const s of [0, Math.PI]) { ctx.beginPath(); ctx.ellipse(X, Y, 20 + r * 13, (20 + r * 13) * 0.6, 0, a + s, a + s + 1.9); ctx.stroke(); } } } });
      L.push({ y: Y + 400, d: () => { if (!state.glide) nameTag(`바람길 · ${w.ends[1 - e]}`, X, Y - 54, '#d8f4ff', 14); } }); }
    spring(L, t, near); L.push({ y: -1e6, d: () => drawWays(t, cx, cy) });
  }
  const lean = () => { const Q = wind(), d = DIR[Q.d]; return windOn() ? d[0] * Q.k : 0; }; // 나무가 눕는 쪽
  function drawWays(t, cx, cy) { // 땅 위를 흐르는 흰 줄. 가까운 끝에서 먼 끝으로 흐른다
    const p = state.p; for (const w of WAYS) { const [ax, ay] = w.P[0], [bx, by] = w.P[w.P.length - 1], back = state.glide && state.glide.w === w ? state.glide.e : Math.hypot(p.x / TS - ax, p.y / TS - ay) > Math.hypot(p.x / TS - bx, p.y / TS - by), n = Math.ceil(w.len / 1.1);
      for (let i = 0; i < n; i++) for (const o of [-1, 0, 1]) { let s = (i * 1.1 + o * 0.37 + t * 4.2 + hash(i, o + 9) * 0.5) % w.len; if (back) s = w.len - s; const [x, y, dx, dy] = wayAt(w, s), X = x * TS, Y = y * TS; if (X < cx - 60 || X > cx + 1340 || Y < cy - 60 || Y > cy + 780) continue;
        const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, side = o * 15 + Math.sin(s * 1.3 + o) * 5, len = 13 + hash(i, o + 3) * 14, k = Math.min(1, s / 1.5, (w.len - s) / 1.5); ctx.strokeStyle = `rgba(${o ? '232,246,255' : '255,255,255'},${(o ? 0.6 : 0.9) * Math.max(0, k)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - uy * side - ux * len, Y + ux * side - uy * len); ctx.lineTo(X - uy * side + ux * len, Y + ux * side + uy * len); ctx.stroke(); } }
  }
  function over(cx, cy, t) { // 바람 줄기: 불어 가는 쪽으로 흐르는 옅은 흰 줄
    if (!windOn()) return; const Q = wind(), [dx, dy] = DIR[Q.d], S = 1400; Q.far = (Q.far || 0) + (t - (Q.last || t)) * 620; Q.last = t;
    for (let i = 0; i < 34; i++) { const a = hash(i, 3), b = hash(i, 8), v = Q.far * (0.7 + a * 0.6), u = (((a * 5000 + v) * (dx + dy) - (dx ? cx : cy)) % S + S) % S - 60, q = ((b * 5000 - (dx ? cy : cx)) % (dx ? 840 : 1400) + 1400) % (dx ? 840 : 1400) - 60, len = 60 + b * 90;
      const X = cx + (dx ? u : q), Y = cy + (dx ? q : u); if (CALM.has(zoneAt(X, Y))) continue; const sway = Math.round(Math.sin(t * 2 + i) * 2) * 3; ctx.globalAlpha = (0.16 + 0.24 * a) * Q.k; ctx.fillStyle = '#ffffff';
      const x = Math.round(X / 3) * 3, y = Math.round(Y / 3) * 3; if (dx) { ctx.fillRect(x, y + sway, len, 3); ctx.fillRect(x + (dx > 0 ? len : -30), y + sway - 3, 30, 3); } else { ctx.fillRect(x + sway, y, 3, len); ctx.fillRect(x + sway + 3, y + (dy > 0 ? len : -30), 3, 30); } }
    const p = state.p, h = Q.help || 0; if (state.glide || h > 0.5 && p.walk !== Q.w0) for (let i = 0; i < 4; i++) { const g = state.glide, ux = g ? -(p.face) : -dx, uy = g ? 0 : -dy, o = i * 17 - 26, f = (t * 5 + i * 0.3) % 1; ctx.globalAlpha = 0.7 * (1 - f); ctx.fillStyle = '#ffffff'; const x = p.x + ux * (24 + f * 60) - (uy ? o : 0), y = p.y - 36 + uy * (24 + f * 60) + (ux ? o : 0); ctx.fillRect(Math.round(x / 3) * 3, Math.round(y / 3) * 3, ux ? 24 : 3, ux ? 3 : 24); } // 등바람을 탄 자국
    Q.w0 = p.walk; ctx.globalAlpha = 1;
  }
  function hud(t) { // 바람 화살표: 지금 바람과, 바뀌기 전에는 다음 바람
    if (!windOn()) return; const Q = wind(), z = zoneAt(state.p.x, state.p.y), x = 452, y = 44, calm = CALM.has(z), shut = !calm && lee(state.p.x, state.p.y), blink = Q.warn && Math.floor(t * 5) % 2;
    box(x - 34, y - 34, 68, 68); const arrow = (d, c, r) => { const [dx, dy] = DIR[d]; ctx.save(); ctx.translate(x, y - 8); ctx.rotate(Math.atan2(dy, dx)); for (const [q, o] of [[INK, 3], [c, 0]]) { ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(r + o, 0); ctx.lineTo(0, -r * 0.7 - o); ctx.lineTo(0, -r * 0.28 - o); ctx.lineTo(-r - o, -r * 0.28 - o); ctx.lineTo(-r - o, r * 0.28 + o); ctx.lineTo(0, r * 0.28 + o); ctx.lineTo(0, r * 0.7 + o); ctx.fill(); } ctx.restore(); };
    if (calm || shut) { ctx.globalAlpha = 0.35; arrow(Q.d, '#a8b0c8', 15); ctx.globalAlpha = 1; } else arrow(blink ? Q.n : Q.d, blink ? '#ffd070' : '#d8f4ff', 15);
    text(calm ? '잔잔함' : shut ? '바람막이' : Q.warn ? '바뀐다' : DIR[Q.d][2], x, y + 21, 12, Q.warn && !calm ? '#ffd070' : UI.text, 'center', true);
  }

  // 요괴 셋의 버릇과 수치는 foes-baram.js
  const YOKAI = { ...window.BARAM_YOKAI, ...window.VILLAGE_FOES.baram.YOKAI }, EVOLVE = { ...window.BARAM_EVOLVE, ...window.VILLAGE_FOES.baram.EVOLVE }; // foes-villages.js
  // 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 칸 x, 칸 y]
  const PACKS = [
    ['검은 바당', null, ['oenun', 'water'], 30, 34, 66], ['검은 바당', null, ['water', 'water'], 30, 33, 81], ['검은 바당', null, ['oenun', 'oenun'], 30, 43, 74], ['검은 바당', null, ['oenun', 'water'], 30, 11, 70], ['검은 바당', null, ['water', 'oenun'], 31, 44, 60],
    ['검은 바당', null, ['oenun', 'oenun'], 31, 18, 83], ['검은 바당', null, ['oenun', 'water'], 31, 54, 80], ['검은 바당', null, ['water', 'water'], 31, 12, 64], ['검은 바당', null, ['oenun', 'oenun'], 31, 43, 90], ['검은 바당', null, ['oenun', 'water'], 32, 57, 73], ['검은 바당', 'oenun', ['oenun', 'water'], 32, 52, 88],
    ['억새 오름', null, ['geuseunsae', 'geuseunsae'], 33, 32, 45], ['억새 오름', null, ['geuseunsae', 'saette'], 33, 42, 45], ['억새 오름', null, ['geuseunsae', 'geuseunsae'], 33, 11, 46], ['억새 오름', null, ['saette', 'geuseunsae'], 33, 34, 22], ['억새 오름', null, ['geuseunsae', 'geuseunsae'], 34, 52, 24], ['억새 오름', null, ['geuseunsae', 'saette'], 34, 15, 20],
    ['억새 오름', null, ['geuseunsae', 'geuseunsae'], 34, 34, 30], ['억새 오름', null, ['saette', 'saette'], 34, 50, 13], ['억새 오름', null, ['geuseunsae', 'geuseunsae'], 34, 66, 21], ['억새 오름', null, ['geuseunsae', 'saette'], 35, 28, 13], ['억새 오름', null, ['geuseunsae', 'geuseunsae'], 35, 63, 31], ['억새 오름', 'geuseunsae', ['geuseunsae', 'saette'], 35, 53, 29],
    ['돌담밭', null, ['oenun', 'dochaebi'], 36, 102, 57], ['돌담밭', null, ['dochaebi', 'saette'], 36, 112, 58], ['돌담밭', null, ['oenun', 'oenun'], 36, 120, 60], ['돌담밭', null, ['dochaebi', 'dochaebi'], 36, 102, 67], ['돌담밭', null, ['oenun', 'saette'], 36, 112, 67], ['돌담밭', null, ['oenun', 'dochaebi'], 37, 93, 76],
    ['돌담밭', null, ['dochaebi', 'oenun'], 37, 103, 77], ['돌담밭', null, ['saette', 'saette'], 37, 119, 76], ['돌담밭', null, ['oenun', 'dochaebi'], 37, 130, 67], ['돌담밭', null, ['dochaebi', 'dochaebi'], 38, 97, 86], ['돌담밭', null, ['oenun', 'dochaebi'], 38, 113, 85], ['돌담밭', null, ['oenun', 'oenun'], 38, 78, 78], ['돌담밭', 'dochaebi', ['dochaebi', 'oenun'], 38, 121, 68],
    ['곶자왈', null, ['geuseunsae', 'samdu'], 39, 84, 32], ['곶자왈', null, ['dochaebi', 'geuseunsae'], 39, 104, 34], ['곶자왈', null, ['dochaebi', 'dochaebi'], 39, 122, 45], ['곶자왈', null, ['geuseunsae', 'geuseunsae'], 39, 109, 43], ['곶자왈', null, ['samdu', 'dochaebi'], 39, 87, 20], ['곶자왈', null, ['geuseunsae', 'dochaebi'], 40, 94, 17],
    ['곶자왈', null, ['dochaebi', 'samdu'], 40, 123, 36], ['곶자왈', null, ['geuseunsae', 'geuseunsae'], 40, 133, 34], ['곶자왈', null, ['dochaebi', 'geuseunsae'], 40, 80, 29], ['곶자왈', null, ['samdu', 'samdu'], 40, 101, 28], ['곶자왈', 'geuseunsae', ['dochaebi', 'geuseunsae'], 40, 134, 26],
  ];
  const QUESTS = [
    { id: 'oenun1', title: '눈이 하나인 손님', lv: 30, text: '검은 바당에서 외눈배기 한 마리를 봉인하세요 (뒤에서 먼저 치면 멍해져요)', kind: 'seal', target: 'oenun', n: 1, at: [34, 66], xpF: 0.14, gold: 480, seals: 5 },
    { id: 'black10', title: '갯가 길 트기', lv: 30, text: '검은 바당의 요괴를 10마리 물리치세요', kind: 'kill', zone: '검은 바당', n: 10, at: [40, 70], xpF: 0.14, gold: 500, potions: 3 },
    { id: 'dive6', title: '숨 참고 물질', lv: 31, text: '숨이 다하기 전에 전복과 소라 여섯을 따서 떠오르세요', kind: 'dive', n: 6, at: WORK.dive, xpF: 0.12, gold: 510, potions: 3 },
    { id: 'raft3', title: '태우 띄우기', lv: 32, text: '바람을 읽어 돛을 올리고 내리며 뗏목을 섬바위 셋에 대세요', kind: 'raft', n: 3, at: WORK.raft, xpF: 0.12, gold: 530, seals: 4 },
    { id: 'geuseunsae1', title: '날아다니는 비옷', lv: 33, text: '억새 오름에서 그슨새 한 마리를 봉인하세요 (돌담 뒤로 꾀면 부딪혀 떨어져요)', kind: 'seal', target: 'geuseunsae', n: 1, at: [34, 30], xpF: 0.14, gold: 550, seals: 5 },
    { id: 'windrun5', title: '바람길 달리기', lv: 34, text: '바람길을 갈아타며 깃발 다섯을 시간 안에 지나세요', kind: 'windrun', n: 5, at: WORK.runFrom, xpF: 0.12, gold: 560, potions: 3 },
    { id: 'reed10', title: '오름 지키기', lv: 35, text: '억새 오름의 요괴를 10마리 물리치세요', kind: 'kill', zone: '억새 오름', n: 10, at: [44, 31], xpF: 0.14, gold: 580, gear: 2 },
    { id: 'stack3', title: '돌담 쌓기', lv: 36, text: '빈틈에 꼭 맞는 돌을 골라 무너진 담 셋을 메우세요', kind: 'stack', n: 3, at: WORK.stones[0], xpF: 0.12, gold: 600, seals: 4 },
    { id: 'herd5', title: '조랑말 몰기', lv: 36, text: '흩어진 조랑말 다섯을 뒤에서 몰아 우리에 넣으세요', kind: 'herd', n: 5, at: WORK.pen, xpF: 0.12, gold: 610, potions: 3 },
    { id: 'dochaeboss', title: '돌담밭의 주인', lv: 37, text: '돌담밭의 도채비 우두머리 물리치기', kind: 'boss', target: 'dochaebi', n: 1, at: [121, 68], xpF: 0.16, gold: 640, gear: 2 },
    { id: 'dochaebi1', title: '갓 쓴 불', lv: 38, text: '도채비 한 마리를 봉인하세요 (흩어지면 갓을 쓴 불을 치세요)', kind: 'seal', target: 'dochaebi', n: 1, at: [102, 67], xpF: 0.14, gold: 650, seals: 5 },
    { id: 'feast3', title: '도채비 대접하기', lv: 39, text: '수수범벅 상을 차리고 도채비의 춤을 세 번 따라 추세요', kind: 'feast', n: 3, at: WORK.table, xpF: 0.12, gold: 670, seals: 5 },
    { id: 'wood12', title: '곶자왈 헤치기', lv: 40, text: '곶자왈의 요괴를 12마리 물리치세요', kind: 'kill', zone: '곶자왈', n: 12, at: [104, 36], xpF: 0.16, gold: 700, ward: true },
    { id: 'keunbaem', title: '굴의 큰 뱀', lv: 41, text: '큰 뱀의 굴에서 큰 뱀 물리치기 (불이 잘 들어요)', kind: 'raid', boss: 'keunbaem', n: 1, at: [115.5, 31], xpF: 0, gold: 0 },
  ];
  const LAIR_VENTS = [[115.5, 12.5], [115.5, 26.5]].map(([x, y]) => mv(x, y));                     // 막힌 바람구멍 둘
  const LAIR_GATES = [[107, 16], [123, 16], [107, 24], [123, 24]].map(([x, y]) => mv(x, y));     // 뱀이 드나드는 구멍 넷
  const BOSS = { key: 'keunbaem', name: '큰 뱀', type: '나무', lv: 41, xpF: 0.18, gold: 2600, at: mv(115.5, 17) }; // 움직임은 boss-keunbaem.js
  const STORY = [
    { npc: 'samchun', title: '바람에 갇힌 섬', hint: '검은 바당에서 빈 보말 껍데기를 주워 돌챙이 할아버지에게 보이세요', goal: { kind: 'bit', n: 3 }, lines: [
      '이 바람에 어떻게 오셨어요? 벌써 보름째 한 번도 멎지를 않아요. 바다에 못 나가니 다들 갇힌 셈이죠.',
      '이상한 일이 또 있어요. 갯가의 보말이 껍데기만 남고 속이 텅 비었어요. 누가 까먹은 것처럼요.',
      '껍데기 세 개만 주워 돌챙이 할아버지께 보여 드리세요. 섬 옛일은 그분이 제일 잘 아세요.'] },
    { npc: 'dolchaengi', title: '속이 빈 보말', hint: '억새 오름의 요괴를 물리치고 돌챙이 할아버지에게 돌아가세요', goal: { kind: 'kill', zone: '억새 오름', n: 8 }, reward: { potions: 3, gold: 420, xpF: 0.12 }, lv: 33, lines: [
      '허, 속이 비었구먼. 이건 바람의 신이 다녀간 자리야. 영등할망이 오면 보말 속부터 까먹거든.',
      '그런데 할망은 열닷새를 놀다 바람을 거두어 떠나는 분이야. 아직도 분다면 못 떠나는 까닭이 있는 게지.',
      '오름에 올라 바람이 어디서 막히나 봐야겠는데, 비옷 쓴 놈들이 날아다녀 오를 수가 있나. 길을 좀 터 주게.'] },
    { npc: 'dolchaengi', title: '무너진 바람막이', hint: '돌담밭의 요괴를 물리치고 낯선 할머니에게 가세요', goal: { kind: 'kill', zone: '돌담밭', n: 8 }, reward: { gear: 2, gold: 460, xpF: 0.12 }, lv: 36, lines: [
      '오름에서 보니 알겠네. 바람이 곶자왈 쪽에서 꺾여 되돌아와. 그 통에 돌담밭 바람막이가 다 무너졌고.',
      '곶자왈 굴에는 바람이 드나드는 구멍이 있었어. 큰 뱀이 똬리를 틀고 그 구멍을 막은 게야. 해마다 곡식과 전복을 채 가던 그놈이지.',
      '우선 밭의 요괴부터 치워 주게. 그리고 빈집 앞의 그 할머니 말일세. 보말을 참 잘 까먹더라고. 한번 가 보게.'] },
    { npc: 'halmang', title: '할머니의 부채', hint: '큰 뱀의 굴에서 큰 뱀을 물리치세요', goal: { kind: 'boss', key: 'keunbaem' }, open: 'lair', lines: [
      '들켰구나. 그래, 내가 바람을 데리고 다니는 할망이란다. 보말이 하도 맛있어서 껍데기 치우는 걸 잊었지 뭐냐.',
      '나도 떠나고 싶단다. 그런데 바람이 나갈 구멍을 그 뱀이 막고 앉았어. 바람이 갇혀 섬을 뱅뱅 도는 게지.',
      '이 부채를 가져가렴. 막힌 바람구멍에 대고 부치면 돌이 날아갈 게다. 바람이 들면 독안개가 걷히고 뱀도 힘을 못 써.',
      '머리가 나올 구멍에서는 눈빛이 먼저 샌단다. 굴의 금줄은 내가 풀어 두마.'] },
    { npc: 'halmang', title: '바람 보내는 날', hint: '', goal: null, end: true, feast: true, reward: { gold: 2000, gear: 3, xpF: 0.16 }, lv: 41, lines: [
      '바람이 길을 찾았구나. 이제야 가슴이 시원하다.',
      '갯가에서 다들 짚으로 배를 엮어 놓았단다. 바람을 배웅하러 가자꾸나.'] },
  ];
  const ERRANDS = {
    samchun: { name: '해녀 삼춘', hello: '숨 좀 돌리고 가세요.', ask: '어떻게 할까요?', steps: [
      { title: '떠내려간 테왁', lv: 30, lines: ['테왁이라고 아세요? 물질할 때 붙잡고 쉬는 둥근 박이에요. 그게 바람에 다 떠내려갔어요.', '검은 바당 어딘가에 걸려 있을 거예요. 4개만 찾아 주시겠어요?'],
        goal: { kind: 'sam', n: 4 }, hint: '검은 바당에서 테왁 4개', done: '어머, 금 간 데 하나 없네요. 이제 바람만 자면 바로 나갈 수 있겠어요.', reward: { gold: 500, xpF: 0.13, potions: 3 } },
      { title: '뒤를 못 보는 손님', lv: 31, lines: ['외눈배기가 불턱까지 와서 불을 다 밟아 놔요. 옷 말릴 데가 없어요.', '5마리만 쫓아 주세요. 앞만 보니까 뒤로 돌아가면 돼요. 저희도 그렇게 피해 다녀요.'],
        goal: { kind: 'kind', k: 'oenun', n: 5 }, hint: '외눈배기 5마리', done: '덕분에 불을 다시 피웠어요. 와서 손 좀 녹이세요.', reward: { gold: 520, xpF: 0.13 } },
      { title: '물 밑의 손', lv: 32, lines: ['물질하다 보면 누가 발목을 잡아요. 미역인 줄 알았는데 손가락이 있더라고요.', '물귀신 5마리만 물리쳐 주세요.'],
        goal: { kind: 'kind', k: 'water', n: 5 }, hint: '물귀신 5마리', done: '이제 마음 놓고 숨을 참겠어요. 이거, 물에 젖어도 안 번지는 부적이래요.', reward: { gold: 540, xpF: 0.13, seals: 5 } },
      { title: '첫 물질의 전복', lv: 34, lines: ['오랜만에 물에 들었더니 손바닥보다 큰 전복이 나왔어요. 첫 물질 것은 혼자 먹지 않는 법이에요.', '사냥꾼님이 정해 주세요. 어떻게 할까요?'],
        choice: [
          { name: '온 마을이 죽을 끓여 먹는다', desc: '보상: 재주 한 점 더', reply: '그럼 솥을 제일 큰 걸로 걸어야겠네요. 기운이 펄펄 날 거예요!', reward: { talent: 1, xpF: 0.13 } },
          { name: '말려서 뭍에 판다', desc: '보상: 엽전 1900', reply: '소금나루에서 값을 잘 쳐준대요. 받은 돈은 반씩 나눠요.', reward: { gold: 1900, xpF: 0.13 } }] },
    ] },
    dolchaengi: { name: '돌챙이 할아버지', hello: '돌은 거짓말을 안 해.', ask: '자네라면 어찌하겠나?', steps: [
      { title: '바람이 가져간 정', lv: 33, lines: ['돌 깨는 정을 마당에 두었더니 바람이 물어 갔어. 쇠붙이를 물어 가는 바람은 나도 처음 봤네.', '오름 쪽으로 날아가는 걸 봤어. 3자루만 찾아 주게.'],
        goal: { kind: 'sam', set: 'tools', n: 3 }, hint: '억새 오름에서 정 3자루', done: '이거야, 이거. 우리 아버지가 쓰시던 게 여기 있구먼.', reward: { gold: 550, xpF: 0.13, seals: 4 } },
      { title: '담의 쓸모', lv: 34, lines: ['돌담은 막는 게 아니라 거르는 게야. 바람 타고 날아드는 놈들이 담 앞에서는 꼼짝 못 하지.', '그슨새를 담에 두 번만 걸리게 해 보게. 담 뒤에 서 있기만 하면 돼.'],
        goal: { kind: 'act', k: 'crash', n: 2 }, hint: '담 뒤에 서서 그슨새를 돌담에 2번 걸리게 하기', done: '하하, 여기까지 쿵 소리가 들렸네. 담은 멀쩡하지?', reward: { gold: 570, xpF: 0.13, potions: 4 } },
      { title: '씨름을 거는 불', lv: 36, lines: ['밤마다 도채비가 와서 담을 허물어. 이유를 물으니 심심하다더군.', '도채비 6마리만 혼내 주게. 갓 쓴 놈이 진짜야.'],
        goal: { kind: 'kind', k: 'dochaebi', n: 6 }, hint: '도채비 6마리', done: '오늘은 조용하구먼. 막상 안 오니 조금 심심하네.', reward: { gold: 600, xpF: 0.14 } },
      { title: '돌하르방의 얼굴', lv: 37, lines: ['문 앞에 돌하르방을 하나 더 세우려고 돌을 골라 놨어. 이제 얼굴만 새기면 되는데.', '무서운 얼굴이 좋겠나, 웃는 얼굴이 좋겠나?'],
        choice: [
          { name: '무섭게 부릅뜬 얼굴', desc: '보상: 좋은 장비 하나', reply: '그래, 요괴가 보고 돌아설 만해야지. 돌 속에서 나온 물건인데, 자네가 쓰게.', reward: { gear: 3, xpF: 0.14 } },
          { name: '빙그레 웃는 얼굴', desc: '보상: 재주 한 점 더', reply: '웃는 낯이 오래 가지. 깎다 보니 자네를 닮았어. 허허.', reward: { talent: 1, xpF: 0.14 } }] },
    ] },
    halmang: { name: '낯선 할머니', hello: '바람 맞으며 왔구나.', ask: '너라면 어쩌겠니?', steps: [
      { title: '살찐 보말', lv: 35, lines: ['입이 심심하구나. 이 동네 보말이 참 달아.', '빈 껍데기 말고 속이 꽉 찬 걸로 5개만 주워다 주렴. 검은 바당 웅덩이 가에 많단다.'],
        goal: { kind: 'sam', set: 'bomal', n: 5 }, hint: '검은 바당에서 살찐 보말 5개', done: '아이고, 실하기도 하지. 껍데기는 이번엔 내가 치우마.', reward: { gold: 580, xpF: 0.13, potions: 4 } },
      { title: '바람 타는 법', lv: 36, lines: ['젊은 다리로 걷기만 하면 아깝지. 땅에 흰 줄이 흐르는 데가 바람길이란다.', '바람길을 3번만 타 보렴. 끝까지 가야 탄 거다.'],
        goal: { kind: 'act', k: 'glide', n: 3 }, hint: '바람길을 끝까지 3번 타기', done: '어떠냐, 시원하지? 바람이 네 냄새를 기억하겠구나.', reward: { gold: 600, xpF: 0.13, seals: 5 } },
      { title: '비옷 쓴 아이들', lv: 38, lines: ['비옷 쓴 것들이 내 바람을 허락도 없이 타고 다녀. 버릇을 좀 고쳐야겠다.', '6마리만 땅으로 내려 주렴.'],
        goal: { kind: 'kind', k: 'geuseunsae', n: 6 }, hint: '그슨새 6마리', done: '하늘이 한결 조용하구나. 남은 녀석들은 얌전히 타기로 했단다.', reward: { gold: 640, xpF: 0.14 } },
      { title: '남은 바람 한 줌', lv: 40, lines: ['주머니를 털었더니 바람이 한 줌 남았구나. 가져가 봐야 짐이다.', '두고 갈까 하는데, 어디에 쓰면 좋겠니?'],
        choice: [
          { name: '섬의 씨앗을 날려 보낸다', desc: '보상: 재주 한 점 더', reply: '그래, 봄이 되면 섬이 온통 노랗겠구나. 그건 네가 심은 거다.', reward: { talent: 1, xpF: 0.14 } },
          { name: '부적에 담아 간다', desc: '보상: 봉인부 12장, 엽전 1200', reply: '바람 든 부적은 멀리 날지. 문 닫고 쓰렴, 날아간다.', reward: { seals: 12, gold: 1200, xpF: 0.14 } }] },
    ] },
  };
  function drawFind(k, f, t) { // 줍는 것 그림: 빈 보말 껍데기, 테왁, 정, 살찐 보말
    const q = pen(f.x, f.y); shadowAt(f.x, f.y, 36);
    if (k === 'sams') { q(INK, -21, -27, 42, 27); q('#e8783a', -18, -24, 36, 21); q('#ffb070', -18, -24, 18, 6); q('#7a3a1c', -3, -24, 3, 21); q('#7a3a1c', -18, -15, 36, 3); }
    else if (k === 'tools') { q(INK, -24, -18, 48, 15); q('#8a94a4', -21, -15, 30, 9); q('#d8e0ec', -21, -15, 30, 3); q('#8a6438', 9, -15, 12, 9); }
    else { const full = k === 'bomal'; q(INK, -18, -24, 36, 24); q(full ? '#4a5a4a' : '#a89c88', -15, -12, 30, 9); q(full ? '#6a806a' : '#d8ccb4', -12, -18, 24, 6); q(full ? '#8aa088' : '#f4ecd8', -6, -21, 12, 3); q(full ? '#e8b878' : '#241c18', -3, -9, 15, 6); }
    if (Math.floor(t * 3 + f.x) % 3 === 0) { q('#ffffff', 18, -36, 3, 9); q('#ffffff', 15, -33, 9, 3); }
  }
  const pen = (x, y) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; };
  /** 메운 돌담은 정말로 막힌다 (돌담 쌓기 놀이) */
  const solid = (x, y) => { const P = prog(), i = QUESTS.findIndex(q => q.kind === 'stack'); return WORK.stones.some(([a, b], k) => (P.q > i || (P.q === i && P.qd[k])) && Math.abs(x - (a + 0.5) * TS) < 69 && y > (b + 0.5) * TS - 66 && y < (b + 0.5) * TS - 28); };

  // ---- 바람 보내는 날: 짚배가 바다로 나가고, 그 뒤로 섬에 유채꽃이 핀다 ----
  const calmDown = () => prog().st >= STORY.length;
  const GUESTS = [
    [{ name: '해녀 삼춘', kind: 'samchun' }, ['배에 쌀이랑 전복을 조금 실었어요. 가는 길에 드시라고요.']],
    [{ name: '돌챙이 할아버지', kind: 'dolchaengi' }, ['내년에도 오시라고 전해 주게. 보말은 남겨 두겠다고.']],
    [{ name: '영등할망', kind: 'halmang' }, ['센 바람은 배에 실어 보낸단다. 순한 바람은 두고 가마, 빨래는 말라야지.', '나? 나는 보말을 조금만 더 까먹고 따라가려고. 자, 보거라. 섬이 노랗게 피는구나.']],
  ];
  function feast() {
    const p = state.p; state.feast = { t: tune.feast_time, sail: 0 }; p.x = 27.5 * 48; p.y = 94.7 * 48; p.face = 1; for (const a of state.allies) { a.x = p.x - 50; a.y = p.y + 16; } sfx.victory();
    const say = i => { if (GUESTS[i]) startTalk(GUESTS[i][0], GUESTS[i][1], () => say(i + 1)); else toast('짚배가 바람을 싣고 떠난다 · 섬에 유채꽃이 피었다', '#ffe080', 5); }; say(0);
  }
  function tick(dt) { windTick(dt); const F = state.feast; if (!F) return; F.t -= dt; F.sail += dt; if (F.t <= 0 || F.sail > 30) state.feast = null; }
  const FLOWERS = []; for (let i = 0; i < 520; i++) { const h = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }, r = ROADS[Math.floor(h(i, 1) * 4)], flat = r[2] - r[0] > r[3] - r[1], u = h(i, 2), o = (h(i, 3) < 0.5 ? -1 : 1) * (1.6 + h(i, 4) * 2.4) + (h(i, 3) < 0.5 ? 0 : 1); FLOWERS.push(flat ? [r[0] + u * (r[2] - r[0]), r[1] + o, i % 3] : [r[0] + o, r[1] + u * (r[3] - r[1]), i % 3]); }
  function spring(L, t, near) {
    if (calmDown()) for (const [x, y, v] of FLOWERS) { const X = x * 48, Y = y * 48; if (!near(X, Y) || tileAt(X, Y) !== 0) continue; L.push({ y: Y, d: () => { const q = pen(X, Y), s = Math.round(Math.sin(t * 2.4 + x) * 1) * 3; for (let i = -1; i < 2; i++) { q('#3e7a34', i * 12, -21 - v * 3, 3, 21 + v * 3); q('#f6d23c', i * 12 - 3 + s, -30 - v * 3 - (i ? 0 : 6), 9, 9); q('#fff0a0', i * 12 + s, -30 - v * 3 - (i ? 0 : 6), 3, 3); } } }); }
    const F = state.feast; if (F) { const X = (28.6 + F.sail * 0.42) * 48, Y = (93.4 - Math.min(1.2, F.sail * 0.06)) * 48 + Math.sin(t * 2) * 3; L.push({ y: Y, d: () => { const q = pen(X, Y); q(INK, -48, -18, 96, 21); q('#c8a050', -45, -15, 90, 15); q('#f0d080', -45, -15, 90, 3); q(INK, -57, -30, 15, 21); q('#c8a050', -54, -27, 9, 15); q(INK, 42, -30, 15, 21); q('#c8a050', 45, -27, 9, 15); q(INK, -3, -84, 6, 69); q(INK, 3, -84, 39, 48); q('#ffffff', 6, -81, 33, 42); q('#e84a5a', 6, -69, 33, 6); q('#4a8ae8', 6, -57, 33, 6); } }); }
  }
  const SMALLTALK = {
    samchun: ['물속에서는 바람 소리가 안 들려서 좋아요.', '숨이 남았을 때 올라와야 해요. 욕심내면 안 돼요.'],
    dolchaengi: ['돌담에 구멍이 숭숭한 건 바람더러 지나가라고 그런 게야.', '맞바람이 싫거든 담 뒤로 걷게.'],
    halmang: ['바람도 갈 데가 있어서 부는 거란다.', '흰 줄이 흐르는 데를 밟아 보렴. 바람이 태워 줄 게야.'],
    seomsagong: ['소금나루까지는 금방이오. 바람만 도와주면 말이오.', '이 섬에서는 배보다 바람길이 빠르다오.'],
  };
  const drawPot = (x, y, t) => drawKettle(x, y, t, 0); // 치유: 전복죽 솥
  const px = ([x, y]) => ({ x: x * 48, y: y * 48 });
  const region = { id: 'baram', town: '바람섬', OX: 0, OY: 0, MW: FW, MH: H, ROOM, START: px(START), HOUSES, yard: YARD, BOARD, WELL, TENTS: [], HEALER: px(HEALER), NPCS: NPCS.map(n => ({ ...n, ...px(n.at) })), SIGHTS, HERB_SPOTS: [], BUL_PILES: [], PROPS: [], PACKS, bots: false, view: [73, 52], sea: true, grassy: true, tallWalls: true, xpCap: 42,
    zoneOf, build, paint, scenery, over, hud, pace, lean, ride, tick, feast, solid, TOOLS, BOMAL, drawFind, windAt, DIR, WAYS, WORK, cave: (x, y) => x >= W, safe: new Set(['바람섬', '큰 뱀의 굴', '섬 나루터', '큰 뱀의 굴 어귀', '큰 뱀의 굴 문']), ropes: [{ x: 116, y: 31 }], BOSS, LAIR, LAIR_GATES, LAIR_VENTS, bossKey: 'keunbaem', PLAY: window.PLAY_BARAM,
    lair: { zone: '큰 뱀의 굴', open: '큰 뱀의 굴 금줄이 풀렸다', chat: '큰 뱀의 굴 금줄이 풀렸습니다! 곶자왈 안쪽으로 가세요' },
    healer: { name: '전복죽 솥 · 치유', say: '따끈한 전복죽에 기운이 돌아왔다 (동료도 회복, 중급 약재 2개까지 채움)', draw: drawPot },
    boost: { water: [4, 1.7, 110], eoduk: [2.6, 1.7, 112] }, // 저잣거리 요괴를 이 지역에 맞게: [체력 배율, 공격 배율, 경험치]
    finds: { bits: { name: '빈 보말 껍데기', col: '#e8dcc8', done: '빈 껍데기를 다 모았다 · 돌챙이 할아버지에게 보여 주세요' }, sams: { npc: 'samchun', name: '테왁', col: '#ffb070', done: '테왁을 다 찾았다 · 해녀 삼춘에게 돌아가세요' }, tools: { npc: 'dolchaengi', name: '정', col: '#d8e0ec', done: '정을 다 찾았다 · 돌챙이 할아버지에게 돌아가세요' }, bomal: { npc: 'halmang', name: '살찐 보말', col: '#b8d0a8', done: '보말을 다 주웠다 · 할머니에게 돌아가세요' } },
    goalAt: { '억새 오름': [44, 32, '억새 오름'], '돌담밭': [105, 61, '돌담밭'], keunbaem: [116, 32, '큰 뱀의 굴'] },
    exits: [], dirt: new Set(['바람섬', '큰 뱀의 굴', '큰 뱀의 굴 어귀', '큰 뱀의 굴 문']), pal: { '검은 바당': 'black', '억새 오름': 'reed', '돌담밭': 'batdam', '곶자왈': 'gotjawal', '섬 나루터': 'black', '큰 뱀의 굴': 'black', '큰 뱀의 굴 어귀': 'black', '큰 뱀의 굴 문': 'black', '바람섬': 'batdam' },
    kinds: { '검은 바당': ['oenun', 'water'], '억새 오름': ['geuseunsae', 'saette'], '돌담밭': ['oenun', 'dochaebi', 'saette'], '곶자왈': ['dochaebi', 'geuseunsae', 'samdu'] }, zoneLv: { '검은 바당': 30, '억새 오름': 33, '돌담밭': 36, '곶자왈': 39 },
    box: { '바람섬': [50, 31, 96, 71], '검은 바당': [0, 50, 64, 102], '섬 나루터': [6, 78, 46, 102], '억새 오름': [0, 0, 76, 54], '돌담밭': [60, 50, 146, 102], '곶자왈': [72, 0, 146, 54], '큰 뱀의 굴': ROOM.out, '큰 뱀의 굴 어귀': [100, 6, 131, 34], '큰 뱀의 굴 문': [100, 6, 131, 34] } };
  window.REGION_BARAM = { region, DIR, id: 'baram', name: '바람섬', lv: [30, 42], w: W, h: H, T, TOWN: YARD.box, LAIR, ROADS, HOUSES, BOARD, WELL, START, EXIT, NPCS, HEALER, SIGHTS, WAYS, zoneOf, build, YOKAI, EVOLVE, QUESTS, STORY, ERRANDS, BITS, SAMS, WORK, BOSS, POSTS: [], LAIR_POSTS: [], SMALLTALK, PACKS };
})();
