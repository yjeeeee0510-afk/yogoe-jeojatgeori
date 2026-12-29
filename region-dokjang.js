// PROTOTYPE - NOT FOR PRODUCTION
// 도깨비 장 (MAP-REGION-001, 도깨비 장 기획안). 땅·사람·무리는 게임이 바로 읽는다(region). 조절 값은 config.js에 있다.
// 자리는 모두 이 지역만의 칸 좌표다: 왼쪽 위가 (0, 0), 크기 146×102. 놀이는 play-dokjang.js, 보스 금돼지는 boss-geumdwaeji.js.
(() => {
  const T = { GRASS: 0, PATH: 1, DIRT: 2, WATER: 3, TREE: 4, WALL: 5, HOUSE: 6, FENCE: 7, STONE: 8, ROCK: 9, BOARD: 11, WELL: 12, TENT: 13, ROPE: 14 }; // index.html의 TL과 같은 번호
  const W = 146, H = 102, OLD = { x0: 102, y0: 8, x1: 126, y1: 27 }, SPLIT = 46, CAVE = 66; // CAVE: 여기부터 동쪽 위는 바위 속 굴
  // 보스 방 (BOSS-ROOM-001): 금돼지 터는 지도 동쪽 끝 너머의 큰 방이다. 옛 자리(OLD)는 문 앞 마당으로 남고, 그 안의 문 바위에 난 문으로 들어간다 (boss-room.js)
  const { FW, LAIR, ROOM, mv, zoneOf: roomZone } = BROOM_PLAN.plan(W, OLD, { zone: '금돼지 터', gate: '금돼지 터 문', yard: '금돼지 터 어귀', art: 'geumdwaeji-door', y0: 4 });
  BROOM_PLAN.dress(ROOM, 'geumdwaeji', ['chest', 'jars', 'shoes', 'straps']); ROOM.look = 'geumdwaeji';
  const inR = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;
  const zoneOf = (x, y) => YARD.inside(x, y) ? '도깨비 장' : roomZone(x, y) || (y > SPLIT ? (x < 62 ? '안개 벌' : '메밀밭') : (x < 62 ? '버려진 절' : '황금 굴'));

  // 큰길: [x0, y0, x1, y1] 폭 2칸. 서쪽 끝에서 들어와 마을 문 넷에서 네 땅으로 나간다
  const ROADS = [
    [0, 48, 48, 49],                                               // 서문 → 소금나루로 가는 서쪽 끝
    [20, 48, 21, 86], [20, 85, 61, 86], [61, 59, 62, 86],          // 안개 벌 고리 (남문)
    [75, 48, 126, 49], [125, 48, 126, 86], [62, 85, 145, 86],      // 메밀밭 고리 (동문), 동쪽 끝은 구름재 오르막
    [61, 15, 62, 37], [20, 14, 61, 15], [20, 14, 21, 48], [39, 15, 40, 21], // 버려진 절 고리 (북문)
  ];
  const TUNNELS = [ // 굴속 길. 길 양옆으로 한 칸씩 더 파여 있다
    [63, 30, 94, 31], [93, 31, 94, 38], [93, 37, 131, 38], [113, 28, 114, 37], [130, 14, 131, 38], [113, 38, 114, 47],
    [76, 14, 77, 30], [76, 14, 94, 15], [93, 14, 94, 30],
  ];
  const HALLS = [[77, 31, 8, 5], [94, 34, 8, 6], [114, 38, 10, 4.6], [131, 33, 9, 7], [132, 14, 8, 8], [92, 15, 8, 6.5], [76, 14, 7, 6]]; // 굴속의 너른 방 [가운데 x, y, 반지름 x, y]
  // art: 새로 그린 집의 생김새 (towns-art.js). 도깨비 상회는 두 층 누각이고, 집마다 처마에 도깨비불이 어린다
  const HOUSES = [
    { x: 43, y: 40, w: 6, h: 3, roof: 'tile', name: '도깨비 상회', kind: 'store', art: 'pavilion' },
    { x: 75, y: 40, w: 5, h: 3, roof: 'straw', name: '우렁각시 집', kind: 'sea', art: { roof: 'thatch', wall: 'mud', tint: 'plum', deco: ['gourd', 'smoke'] } },
    { x: 43, y: 60, w: 5, h: 3, roof: 'tile', name: '차사 쉼터', art: { roof: 'tile', wall: 'plank', tint: 'ink', glow: '#8ad8ff', deco: ['white'] } },
    { x: 75, y: 60, w: 5, h: 3, roof: 'tile', name: '역참', kind: 'post', art: { roof: 'tile', wall: 'plaster', tint: 'dusk', deco: ['post'] } },
    { x: 37, y: 22, w: 7, h: 3, roof: 'tile', name: '빈 법당' },
  ];
  // 마을 터 (makeTown은 towns.js). 등불이 주렁주렁 달린 큰 나무를 박석 길이 둥글게 돌고, 길 바깥으로 천막이 둘러선다. 담은 없다. 빈 법당은 마을 밖 폐사지라 예전 그림 그대로 둔다
  const RING = [61.5, 51, 9.2, 7.6];
  const YARD = makeTown({ box: [41, 36, 81, 69], land: 'dusk', style: 3, houses: HOUSES.slice(0, 4),
    roads: [{ ring: RING, w: 1.7 }, { at: [[62, 34], [61.6, 38], [61.5, 43]], w: 1.15 }, { at: [[61.5, 59], [61.6, 65], [62, 71]], w: 1.15 }, { at: [[39, 49], [45, 49.4], [52, 50.4]], w: 1.15 }, { at: [[71, 50.4], [77, 49.4], [83, 49]], w: 1.15 },
      { at: [[46, 44.6], [50.6, 47.4], [54, 48]], w: 0.9 }, { at: [[77, 44.4], [73, 47.6], [69, 48]], w: 0.9 }, { at: [[46, 64], [51.4, 59.6], [55, 56]], w: 0.9 }, { at: [[77, 64], [72, 60], [68, 56]], w: 0.9 }],
    dirt: [[46.4, 44.6, 4.4, 1.9], [77.2, 44.8, 4, 1.9], [45.8, 64.8, 4, 1.9], [77.4, 64.8, 4, 1.9], [54.6, 41.8, 3.4, 1.5], [68.4, 41.8, 3.4, 1.5], [54, 64.8, 3.4, 1.5], [69, 64.8, 3.4, 1.5]],
    walls: [['stone', 81, 36, 81, 46]],
    open: [[0, [42, 43, 50, 47]], [1, [73, 43, 80, 47]], [2, [42, 63, 49, 67]], [3, [74, 63, 80, 67]]],
    marks: [['lanterntree', 0, 61.5, 53.6, 3, 1.1], ['tent', 0, 55, 41.6, 4.4, 0.9], ['tent', 1, 68, 41.6, 4.4, 0.9], ['tent', 3, 49.6, 54.6, 4.4, 0.9], ['tent', 2, 73.6, 54.6, 4.4, 0.9], ['tent', 4, 54.2, 64.8, 4.4, 0.9], ['tent', 0, 69, 64.8, 4.4, 0.9],
      ['lantern', 0, 59.6, 38, 0.4, 0.3], ['lantern', 1, 63.6, 38, 0.4, 0.3], ['lantern', 2, 42.6, 47.6, 0.4, 0.3], ['lantern', 0, 42.6, 52, 0.4, 0.3], ['lantern', 1, 80.4, 47.4, 0.4, 0.3], ['lantern', 2, 80.4, 51.8, 0.4, 0.3], ['lantern', 0, 59.6, 67.8, 0.4, 0.3], ['lantern', 2, 63.6, 67.8, 0.4, 0.3],
      ['lantern', 0, 56.6, 51.6, 0.4, 0.3], ['lantern', 1, 66.2, 51.6, 0.4, 0.3], ['lantern', 2, 57.6, 54.6, 0.4, 0.3], ['lantern', 0, 65.4, 54.6, 0.4, 0.3]],
    props: [['goods', 50, 44, 1.9, 0.45], ['goods', 58.4, 42.2, 1.9, 0.45], ['bundles', 51.8, 42.4, 1, 0.4], ['crates', 71, 42.6, 1, 0.4], ['jars3', 74.4, 45.8, 1.7, 0.45], ['tub', 80.6, 44.4, 0.6, 0.3],
      ['books', 43.4, 65.6], ['candles', 48.6, 65, 0.5, 0.25], ['flowers', 48, 67], ['goods', 46.2, 55.2, 1.9, 0.45], ['bundles', 76.8, 55.2, 1, 0.4], ['horse', 80, 66.8, 1.5, 0.35], ['haystack', 74.4, 66.6, 1.3, 0.4], ['bench', 58.6, 53.8, 1.1, 0.4], ['bench', 64.4, 53.8, 1.1, 0.4]],
    grove: ['duskpine', 'maple', 'ginkgo'], thick: (x, y) => { const d = Math.hypot((x - 61.5) / 1.15, y - 52); return d > 15 ? 0.4 : d > 12.6 ? 0.1 : 0; }, clear: [[59, 41], [65, 65], [79, 46]] });
  const STALLS = []; // 천막은 이제 마을 그림(YARD.marks)이 세운다
  const BOARD = [59, 40], WELL = [65, 65], START = [61.5, 57.6], EXIT = { at: [2.5, 49], to: '소금나루' };
  // kind는 새 그림이 오기 전까지 세워 둘 임시 그림이다
  const NPCS = [
    { id: 'sangin', name: '도깨비 상인', kind: 'sangin', at: [46.4, 44.8], face: 1 },
    { id: 'ureong', polite: true, name: '우렁각시', kind: 'ureong', at: [76.6, 44.8], face: -1 },
    { id: 'chasa', name: '저승 차사', kind: 'chasa', at: [45.6, 64.8], face: 1 },
    { id: 'post', name: '역참 포졸', kind: 'pojol', at: [77.4, 64.8], face: -1 },
  ];
  const HEALER = [79, 46.2]; // 우렁각시의 밥상 마루

  // 명소 여덟. 새로 그리는 것: lamps 등불 무리 · tower 무너진 탑 · buddha 돌부처 · gold 금빛 우물과 보물 무덤 · mill 연자방아
  const SIGHTS = [
    { n: '도깨비 등불 무리', x: 9, y: 66, k: 'lamps' }, { n: '안개 못', x: 35, y: 66, k: 'pond' },
    { n: '메밀 연자방아', x: 105, y: 56, k: 'mill' }, { n: '무너진 메밀 곳간', x: 136, y: 72, k: 'ruin' },
    { n: '무너진 탑', x: 47, y: 30, k: 'tower' }, { n: '이끼 낀 돌부처', x: 9, y: 28, k: 'buddha' },
    { n: '금빛 우물', x: 90, y: 11, k: 'gold' }, { n: '보물 무덤', x: 133, y: 9, k: 'gold' },
  ];
  // 놀이 자리. 하는 방법은 play-dokjang.js
  const WORK = {
    cat: [62, 61], men: [[53, 47], [54, 55], [58, 59], [66, 58], [69, 54], [69, 47], [65, 44], [57, 44]],
    wrestle: [88, 58], kettle: [111, 68], tables: [[86, 70], [119, 54], [96, 81]],
    ghosts: [[27, 21], [33, 19], [49, 19], [54, 24], [53, 33], [43, 33], [33, 33], [27, 31], [38, 28]],
    gold: [[134, 36], [127, 30], [134, 28], [119, 40], [109, 36]], mouth: [113, 46],
  };
  const WORK_AT = Object.values(WORK).flatMap(v => typeof v[0] === 'number' ? [v] : v);
  const BITS = [[12, 53], [30, 60], [14, 77], [38, 60], [50, 79]];                 // 금빛 털
  const SAMS = [[36, 71], [46, 73], [30, 80], [9, 87], [56, 72], [28, 54]];         // 우렁이 껍데기 (우렁각시 부탁)
  const PAGES = [[26, 25], [33, 38], [55, 30], [11, 19], [38, 43]];                 // 흩어진 명부 쪽 (차사 부탁)
  const PONDS = [[35, 66, 4.2, 2.6], [11, 82, 4, 2.4], [33, 77, 3.4, 2], [51, 73, 3, 2.2], [26, 67, 2.2, 1.8], [8, 57, 2.8, 1.8]];
  const FIELDS = [[78, 52, 20, 12], [100, 60, 20, 6], [78, 72, 22, 10], [103, 72, 18, 10], [130, 52, 12, 14], [66, 90, 34, 8], [104, 90, 34, 8]]; // 메밀꽃이 핀 밭 [x, y, 너비, 높이]
  const TRAVELERS = [ // 길에서 만나는 진짜 장꾼 (꼬리가 없다)
    { at: [30, 50.4], face: 1, say: ['장에 가는 길이오? 안개가 걷히기 전에 서두르시오.', '아, 장꾼이라고 다 장꾼은 아니오. 옷자락 밑을 잘 보시오.'] },
    { at: [90, 50.4], face: -1, say: ['메밀밭 도깨비가 씨름을 하자고 조릅디다. 나는 허리가 안 좋아서 그만.'] },
    { at: [63.4, 72], face: -1, say: ['꼬리가 보이는 놈은 말을 걸지 말고 먼저 치시오. 놀라서 한참을 멍하니 있다오.'] },
    { at: [63.4, 26], face: -1, say: ['절에서 신랑 옷을 입은 귀신을 봤소. 옷고름에 묶이거든 냅다 축지하시오.'] },
  ];
  // 도깨비 등불: 큰길을 따라 열두 칸마다. 장터 문 앞에도 하나씩
  const LAMPS = []; for (const [a, b, c, d] of ROADS.slice(0, 10)) { const flat = c - a > d - b; for (let k = 5; k < (flat ? c - a : d - b); k += 12) { const x = flat ? a + k : a - 1, y = flat ? b - 1 : b + k; if (!YARD.inside(x, y)) LAMPS.push([x, y]); } }

  const wob = a => 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2.4);
  const inEll = (x, y, cx, cy, rx, ry) => { const dx = (x - cx) / rx, dy = (y - cy) / ry; return Math.hypot(dx, dy) / wob(Math.atan2(dy, dx)); }; // 1보다 작으면 안쪽
  const cave = (x, y) => x >= W || (x >= CAVE && y <= SPLIT && !YARD.inside(x, y));

  function build(G, hash) { // 칸 지도 G(W×H)를 채운다
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < FW && y < H) G[y * FW + x] = c; }, get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.TREE : G[y * FW + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (cave(x, y) || (y === SPLIT + 1 && x >= CAVE + 9)) set(x, y, T.ROCK);
      else if (x === 0 || y === 0 || x === W - 1 || y === H - 1) set(x, y, T.TREE);
      else if (y === SPLIT && hash(x, SPLIT) < 0.8) set(x, y, hash(x, 9) < 0.5 ? T.ROCK : T.TREE);
    }
    for (const [a, b, rx, ry] of HALLS) for (let y = Math.floor(b - ry * 1.3); y <= b + ry * 1.3; y++) for (let x = Math.floor(a - rx * 1.3); x <= a + rx * 1.3; x++) if (cave(x, y) && x < W - 1 && y > 0 && inEll(x + 0.5, y + 0.5, a + 0.5, b + 0.5, rx, ry) < 1) set(x, y, T.GRASS);
    for (const [a, b, c, d] of TUNNELS) for (let y = b - 1; y <= d + 1; y++) for (let x = a - 1; x <= c + 1; x++) if (get(x, y) === T.ROCK) set(x, y, T.GRASS);
    for (const [a, b, rx, ry] of PONDS) for (let y = Math.floor(b - ry * 1.3); y <= b + ry * 1.3; y++) for (let x = Math.floor(a - rx * 1.3); x <= a + rx * 1.3; x++) if (inEll(x + 0.5, y + 0.5, a + 0.5, b + 0.5, rx, ry) < 1) set(x, y, T.WATER);
    for (let y = OLD.y0; y <= OLD.y1; y++) for (let x = OLD.x0; x <= OLD.x1; x++) { // 금돼지 터: 모서리가 둥근 바위 방
      const dx = (x - 114) / 11.6, dy = (y - 17.5) / 9.1; set(x, y, dx ** 4 + dy ** 4 < 1 ? T.GRASS : T.ROCK); }
    for (const [a, b, c, d] of [...ROADS, ...TUNNELS]) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) set(x, y, T.PATH);
    for (let x = 112; x <= 115; x++) set(x, OLD.y1, x === 113 || x === 114 ? T.ROPE : T.ROCK);
    for (let y = 18; y <= 35; y++) for (let x = 30; x <= 51; x++) { // 버려진 절: 돌 깐 마당과 군데군데 무너진 담
      const edge = x === 30 || x === 51 || y === 18 || y === 35, gate = (y === 18 && x >= 38 && x <= 41) || (y === 35 && x >= 38 && x <= 42) || ((x === 30 || x === 51) && y >= 25 && y <= 28);
      set(x, y, edge ? (!gate && hash(x + 3, y + 40) < 0.72 ? T.WALL : T.GRASS) : hash(x, y + 60) < 0.86 ? T.STONE : T.GRASS); }
    BROOM.carve(set, ROOM, H, T); BROOM.rock(set, ROOM, T);
    YARD.place(set);
    for (const h of HOUSES) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) set(x, y, T.HOUSE);
    for (const [x, y] of STALLS) set(x, y, T.TENT);
    set(BOARD[0], BOARD[1], T.BOARD); set(WELL[0], WELL[1], T.WELL);
    for (const S of SIGHTS) for (let y = S.y - 4; y <= S.y + 4; y++) for (let x = S.x - 4; x <= S.x + 4; x++) {
      const dx = x - S.x, dy = y - S.y;
      if (S.k === 'ruin') { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 2) set(x, y, (Math.abs(dx) === 3 || Math.abs(dy) === 2) && hash(x, y + 9) < 0.7 && !(dy === 2 && Math.abs(dx) <= 1) ? T.WALL : T.STONE); }
      else if (S.k === 'tower' || S.k === 'buddha' || S.k === 'mill') { if (Math.abs(dx) <= 1 && dy === 0) set(x, y, T.HOUSE); }
      else if (S.k === 'gold') { if (Math.abs(dx) <= 1 && dy === 0) set(x, y, T.HOUSE); }
    }
    { const [a, b] = WORK.wrestle; for (let y = b - 4; y <= b + 4; y++) for (let x = a - 6; x <= a + 6; x++) if (get(x, y) === T.GRASS && Math.hypot((x - a) / 5.6, (y - b) / 3.6) < 1) set(x, y, T.DIRT); } // 씨름판 모래
    const clear = [...PACKS.map(p => [p[4], p[5]]), ...WORK_AT, ...BITS, ...SAMS, ...PAGES, ...LAMPS, ...TRAVELERS.map(t => t.at), ...SIGHTS.flatMap(S => [[S.x, S.y], [S.x - 3, S.y - 3], [S.x + 3, S.y - 3], [S.x - 3, S.y + 3], [S.x + 3, S.y + 3]])];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (get(x, y) !== T.GRASS || clear.some(([a, b]) => Math.abs(a - x) <= 2 && Math.abs(b - y) <= 2)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => get(x + dx, y + dy) === T.PATH)) continue;
      const z = zoneOf(x, y), h = hash(x + 700, y + 1500), field = FIELDS.some(([a, b, w, d]) => x >= a && y >= b && x < a + w && y < b + d);
      if (z === '안개 벌') { if (h < 0.02) set(x, y, T.ROCK); else if (h < 0.075) set(x, y, T.TREE); }
      else if (z === '메밀밭') { if (field) { if (h < 0.006) set(x, y, T.ROCK); } else if (h < 0.09) set(x, y, T.TREE); }
      else if (z === '버려진 절') { if (h < 0.03) set(x, y, T.ROCK); else if (h < 0.12) set(x, y, T.TREE); }
      else if (z === '황금 굴' && x >= CAVE) { if (h < 0.035) set(x, y, T.ROCK); }
    }
    return G;
  }
  // 구운 바닥 위에 더 그리는 것 (지도를 만들 때 한 번). f(색, x, y, 너비, 높이)는 낮은 해상도 픽셀, 칸 하나가 LP
  function paint(f, LP, hash, at) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = at(x, y), z = zoneOf(x, y), X = x * LP, Y = y * LP; if (c !== T.GRASS && c !== T.PATH) continue;
      if (c === T.GRASS && z === '메밀밭' && FIELDS.some(([a, b, w, d]) => x >= a && y >= b && x < a + w && y < b + d)) { // 메밀: 붉은 줄기 위에 흰 꽃
        for (let k = 0; k < 4; k++) f(k % 2 ? '#4c5a30' : '#5a6a38', X, Y + k * 4 + 3, LP, 1);
        for (let k = 0; k < 11; k++) { const a = X + Math.floor(hash(x * 5 + k, y) * 14), b = Y + (k % 4) * 4 + Math.floor(hash(x, y * 5 + k) * 2); f('#a04a48', a, b + 2, 1, 2); f(k % 4 === 0 ? '#e2d8d4' : '#fbf6f0', a, b, 2, 2); if (k % 3 === 0) f('#ffffff', a + 1, b - 1, 1, 1); }
      } else if (c === T.GRASS && z === '안개 벌' && hash(x + 9, y + 2) < 0.34) { // 갈대 포기
        for (let k = 0; k < 6; k++) { const a = X + 2 + Math.floor(hash(x * 7 + k, y) * 11), h = 6 + Math.floor(hash(x, y * 7 + k) * 7), b = Y + 14; f('#4c5038', a, b - h, 1, h); f('#8a8658', a, b - h, 1, 3); if (k % 2) f('#c8bc92', a - 1, b - h - 2, 2, 3); }
      } else if (z === '황금 굴' || z === '금돼지 터') { // 금가루와 흩어진 엽전
        if (x < CAVE) continue; const h = hash(x + 40, y + 4);
        if (h < 0.5) for (let k = 0; k < 3; k++) { const a = X + Math.floor(hash(x * 3 + k, y) * 15), b = Y + Math.floor(hash(x, y * 3 + k) * 15); f(k ? '#8a6a24' : '#e8c050', a, b, 1, 1); }
        if (h > 0.9) { const a = X + 4, b = Y + 6; f('#3a2408', a - 1, b - 1, 7, 5); f('#d8a030', a, b, 5, 3); f('#ffe48a', a, b, 3, 1); f('#3a2408', a + 2, b + 1, 1, 1); }
      } else if (z === '버려진 절' && c === T.GRASS && hash(x + 21, y) < 0.16) { f('#6c5a3a', X + 5, Y + 6, 3, 2); f('#8a7044', X + 9, Y + 10, 3, 2); } // 마른 잎
    }
  }

  // 세워 그리는 것. L에 { y, d }를 넣는다
  const pen = (x, y) => { const X = Math.round(x / 3) * 3, Y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(X + a, Y + b, w, h); }; };
  const lampAt = ([x, y]) => [(x + 0.5) * 48, (y + 0.8) * 48];
  function drawLamp(x, y, t, i) { // 도깨비 등불: 굽은 장대 끝에 푸른 불
    const q = pen(x, y), s = Math.round(Math.sin(t * 1.6 + i) * 1.4) * 3, k = Math.floor(t * 7 + i) % 3; shadowAt(x, y, 30); q(INK, -6, -96, 12, 96); q('#5a4030', -3, -93, 6, 90); q(INK, -6, -102, 33, 12); q('#5a4030', -3, -99, 27, 6);
    q(INK, 12 + s, -90, 27, 36); q('#d8e8f0', 15 + s, -87, 21, 30); q('#5ab0d8', 18 + s, -78, 15, 18); q('#c8f4ff', 21 + s, -75 + k, 9, 12 - k); q(INK, 18 + s, -96, 15, 6);
  }
  function drawTower(x, y) { // 무너진 석탑: 두 층만 남고 지붕돌이 떨어져 있다
    const q = pen(x, y); shadowAt(x, y, 150); q(INK, -57, -30, 114, 30); q('#6e6a66', -54, -27, 108, 24); q('#989288', -54, -27, 108, 6); q(INK, -39, -84, 78, 57); q('#86827a', -36, -81, 72, 51); q('#aeaa9e', -36, -81, 21, 51); q('#3a3630', -9, -66, 18, 30);
    q(INK, -54, -102, 108, 21); q('#726e66', -51, -99, 102, 15); q('#b2aea2', -51, -99, 102, 3); q('#4e6a3a', -45, -102, 27, 6); q(INK, -27, -138, 45, 39); q('#86827a', -24, -135, 39, 33); q('#aeaa9e', -24, -135, 12, 33); q(INK, 60, -21, 63, 21); q('#726e66', 63, -18, 57, 15); q('#b2aea2', 63, -18, 30, 3); q('#4e6a3a', 84, -21, 21, 6);
  }
  function drawBuddha(x, y) { // 이끼 낀 돌부처
    const q = pen(x, y); shadowAt(x, y, 126); q(INK, -60, -27, 120, 27); q('#6a665e', -57, -24, 114, 21); q(INK, -48, -81, 96, 57); q('#8a867c', -45, -78, 90, 51); q('#a8a498', -45, -78, 33, 51); q('#6a665e', -30, -54, 60, 6); q('#6a665e', -24, -42, 48, 6);
    q(INK, -27, -135, 54, 57); q('#9a968a', -24, -132, 48, 51); q('#b8b4a6', -24, -132, 18, 51); q(INK, -12, -147, 24, 15); q('#7a766c', -9, -144, 18, 12); q('#2a2620', -15, -108, 12, 3); q('#2a2620', 6, -108, 12, 3); q('#2a2620', -6, -93, 12, 3); q('#4e6a3a', 9, -132, 15, 9); q('#4e6a3a', -45, -78, 30, 9); q('#4e6a3a', 21, -51, 24, 9);
  }
  function drawMill(x, y) { // 연자방아
    const q = pen(x, y); shadowAt(x, y, 150); q(INK, -66, -36, 132, 36); q('#6e6a66', -63, -33, 126, 30); q('#a09a8e', -63, -33, 126, 9); q(INK, -6, -96, 12, 66); q('#7a5630', -3, -93, 6, 60); q(INK, 9, -87, 54, 57); q('#8a867c', 12, -84, 48, 51); q('#b2aea2', 12, -84, 15, 51); q('#4a4640', 30, -66, 12, 15); q(INK, -78, -69, 90, 12); q('#8e683c', -75, -66, 84, 6); for (let k = 0; k < 5; k++) q('#f4eee6', -54 + k * 21, -39, 12, 3);
  }
  function drawHoard(x, y, t, s = 1) { // 금 무더기
    const q = pen(x, y); shadowAt(x, y, 130 * s); for (const [a, b, w, h] of [[-60, -24, 120, 24], [-45, -45, 90, 24], [-27, -63, 54, 21]]) { q(INK, (a - 3) * s, (b - 3) * s, (w + 6) * s, (h + 3) * s); q('#b07a1c', a * s, b * s, w * s, h * s); q('#e8b840', a * s, b * s, w * s, h * s * 0.4); q('#fff0a0', (a + 6) * s, b * s, w * s * 0.35, 3); }
    for (let k = 0; k < 9; k++) q(k % 2 ? '#ffe48a' : '#8a5a10', (-51 + k * 12) * s, (-18 + (k % 3) * 5) * s, 6, 3); q(INK, 15 * s, -75 * s, 15 * s, 24 * s); q('#e8506a', 18 * s, -72 * s, 9 * s, 9 * s); if (Math.floor(t * 3 + x) % 4 === 0) { q('#ffffff', -24 * s, -60 * s, 3, 12); q('#ffffff', -24 * s - 6, -60 * s + 3, 15, 3); }
  }
  function drawMaru(x, y, t) { // 우렁각시의 밥상 마루: 여기 서면 치유받는다
    const q = pen(x, y); shadowAt(x, y, 120); q(INK, -54, -36, 108, 36); q('#8e683c', -51, -33, 102, 21); q('#b88e58', -51, -33, 102, 6); q('#5a3c1e', -51, -12, 102, 9); q(INK, -27, -57, 54, 27); q('#a8342e', -24, -54, 48, 9); q('#7a241e', -24, -45, 48, 6);
    q('#f4eee6', -18, -63, 15, 9); q('#f4eee6', 3, -63, 15, 9); q('#6aa050', 6, -66, 9, 3); for (let k = 0; k < 2; k++) { const u = (t * 0.6 + k * 0.5) % 1; ctx.globalAlpha = 0.6 * (1 - u); q('#ffffff', -15 + k * 6, -72 - Math.round(u * 9) * 3, 6, 6); ctx.globalAlpha = 1; }
  }
  const FEAST = [['jumo', 55, 57.4, '주모'], ['smith', 57, 58.8, '대장장이'], ['hunjang', 58.4, 60.4, '훈장 어른'], ['smith', 59.2, 58, '장승 장인'], ['hunjang', 64.2, 58, '심마니'], ['hunjang', 66, 58.8, '뱃사공'], ['jumo', 67.8, 57.4, '해녀'], ['peddler', 56.6, 61.2, '소금 장수'], ['jumo', 60, 61.6, '덕장 할멈'], ['smith', 63.2, 61.6, '봉수꾼'], ['child', 66, 61, '아이']];
  const partying = () => !!state.feast && state.feast.t > 0;
  function scenery(L, t, near) {
    if (!REGION.night) LAMPS.forEach((P, i) => { const [x, y] = lampAt(P); if (near(x, y)) L.push({ y, d: () => drawLamp(x, y, t, i) }); });
    for (const S of SIGHTS) { const x = (S.x + 0.5) * 48, y = (S.y + 0.9) * 48; if (!near(x, y)) continue;
      const d = { tower: drawTower, buddha: drawBuddha, mill: drawMill, gold: drawHoard }[S.k]; if (d && !MAPART.has(S.n)) L.push({ y, d: () => d(x, y, t) }); // 새 그림을 놓은 명소는 옛 그림을 그리지 않는다 (map-parts.js)
      if (S.k === 'lamps') [[0, 0], [-2, -1], [2, -1], [-1, 1.4], [1.4, 1.2]].forEach(([a, b], i) => L.push({ y: y + b * 48, d: () => drawLamp(x + a * 48, y + b * 48, t, i + 40) })); }
    if (!REGION.night) for (const V of TRAVELERS) { const x = V.at[0] * 48, y = V.at[1] * 48; if (near(x, y)) L.push({ y, d: () => { const h = drawActor(V.o = V.o || { walk: 0, face: V.face }, 'peddler', x, y, CPX); nameTag('장꾼', x, y - h - 12, '#d8d0c0'); } }); }
    if (state.bossWon.geumdwaeji && near(61.5 * 48, 54 * 48)) for (const [a, b] of [[54.4, 52.8], [68.6, 52.8], [58, 61.6], [65, 61.6]]) L.push({ y: b * 48, d: () => drawLamp(a * 48, b * 48, t, a) }); // 다시 선 장에는 등불이 더 걸린다
    if (partying()) FEAST.forEach(([k, a, b, n], i) => { const o = FEAST[i].o = FEAST[i].o || { walk: 0, face: a < 61.5 ? 1 : -1 }, x = a * 48, y = b * 48, hop = Math.max(0, Math.sin(t * 5 + i * 1.3)) * 12; L.push({ y, d: () => { const h = drawActor(o, k, x, y - Math.round(hop / 3) * 3, CPX); nameTag(n, x, y - h - 14, '#ffe0a0'); } }); });
  }
  const lights = (Ls, fl) => { LAMPS.forEach((P, i) => { const [x, y] = lampAt(P); Ls.push([x + 25, y - 72, 130 * fl(i), [110, 200, 255], 0.5]); });
    for (const [a, b, rx] of HALLS) Ls.push([(a + 0.5) * 48, (b + 0.5) * 48, rx * 44 * fl(a), [255, 190, 80], 0.28]); Ls.push([114 * 48, 17 * 48, 560, [255, 180, 70], 0.3]);
    for (const [x, y] of STALLS) Ls.push([(x + 0.5) * 48, y * 48, 90 * fl(x), [255, 180, 90], 0.4]); };

  // 안개: 안개 벌에서만 옅게 깔린다
  let fog = 0;
  function over(cx, cy, t) {
    const p = state.p, want = zoneOf(Math.floor(p.x / 48), Math.floor(p.y / 48)) === '안개 벌' ? 1 : 0; fog += (want - fog) * 0.03; if (fog < 0.02) return;
    ctx.save(); ctx.fillStyle = `rgba(206,218,226,${tune.fog_thick * 0.45 * fog})`; ctx.fillRect(cx, cy, 1280, 720);
    for (let i = 0; i < 16; i++) { const v = 14 + (i % 5) * 7, w = 460 + (i % 4) * 130, x = cx + ((i * 337 + t * v) % 1900) - 460, y = cy + ((i * 211 + Math.sin(t * 0.2 + i) * 30) % 820) - 110, d = Math.hypot(x + w / 2 - p.x, y + 90 - p.y); ctx.globalAlpha = tune.fog_thick * fog * Math.min(1, Math.max(0.15, (d - 90) / 260)); ctx.drawImage(glowSpr(226, 234, 240), x, y, w, 190); } // 사냥꾼 둘레는 옅다
    ctx.restore();
  }

  // 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 칸 x, 칸 y]. dungap 둔갑쥐 · mongdal 몽달귀 · geolgwi 걸귀 · songaksi 손각시 · bitjaru 빗자루 도깨비
  const dr = 'dungap', md = 'mongdal', gg = 'geolgwi', ws = 'wisp', cl = 'club', dk = 'dokgak', ed = 'eoduk', sg = 'songaksi', bj = 'bitjaru';
  const PACKS = [
    ['안개 벌', null, [dr, ws], 24, 37, 52], ['안개 벌', null, [dr, ed], 24, 26, 52], ['안개 벌', null, [ws, ed], 24, 34, 61], ['안개 벌', null, [dr, ws], 24, 56, 76], ['안개 벌', null, [dr, ed], 24, 16, 60],
    ['안개 벌', null, [ws, ed], 24, 45, 80], ['안개 벌', null, [dr, ws], 24, 11, 74], ['안개 벌', null, [dr, dr], 24, 5, 52], ['안개 벌', null, [ws, ed], 25, 28, 73], ['안개 벌', dr, [ed, ws], 25, 27, 92], ['안개 벌', null, [dr, ws], 25, 44, 93],
    ['안개 벌', null, [ed, ed], 25, 13, 93], ['안개 벌', null, [ws, ed], 24, 43, 74], ['안개 벌', null, [dr, dr, ed], 24, 56, 94],
    ['메밀밭', null, [dr, bj], 25, 87, 55], ['메밀밭', null, [gg, bj], 25, 76, 74], ['메밀밭', null, [dr, dr], 25, 100, 52], ['메밀밭', null, [gg, bj], 25, 98, 64], ['메밀밭', null, [bj, bj], 25, 80, 78], ['메밀밭', gg, [gg, bj], 25, 108, 79],
    ['메밀밭', null, [gg, dr], 25, 120, 62], ['메밀밭', null, [gg, bj], 26, 134, 56], ['메밀밭', null, [bj, dr], 25, 88, 74], ['메밀밭', null, [gg, bj], 26, 134, 84], ['메밀밭', null, [dr, bj], 26, 116, 74],
    ['메밀밭', null, [gg, gg], 26, 72, 92], ['메밀밭', null, [dr, bj], 26, 90, 93], ['메밀밭', null, [bj, gg], 26, 108, 94], ['메밀밭', null, [dr, dr, bj], 26, 126, 94], ['메밀밭', null, [bj, bj], 25, 69, 76], ['메밀밭', null, [bj, bj], 26, 132, 65],
    ['버려진 절', null, [md, sg], 26, 35, 43], ['버려진 절', null, [md, md], 26, 34, 30], ['버려진 절', null, [md, sg], 27, 46, 24], ['버려진 절', md, [md, sg], 27, 41, 32], ['버려진 절', null, [md, sg], 27, 26, 38], ['버려진 절', null, [md, md], 27, 54, 18],
    ['버려진 절', null, [md, sg], 27, 12, 38], ['버려진 절', null, [md, sg], 27, 14, 23], ['버려진 절', null, [md, md], 27, 28, 9], ['버려진 절', null, [md, sg], 28, 42, 8], ['버려진 절', null, [md, sg], 28, 12, 10], ['버려진 절', null, [md, md], 28, 56, 8], ['버려진 절', null, [md, sg], 27, 28, 44], ['버려진 절', null, [sg, sg], 27, 8, 44], ['버려진 절', null, [md, md], 27, 57, 24],
    ['황금 굴', null, [gg, cl], 28, 79, 30], ['황금 굴', null, [gg, dk], 28, 91, 36], ['황금 굴', null, [cl, dk], 28, 97, 32], ['황금 굴', null, [gg, dk], 28, 108, 40], ['황금 굴', cl, [gg], 29, 120, 37], ['황금 굴', null, [gg, cl], 29, 128, 35], ['황금 굴', null, [gg, dk], 29, 135, 31],
    ['황금 굴', null, [gg, dk], 29, 130, 18], ['황금 굴', null, [gg, cl], 29, 136, 14], ['황금 굴', null, [dk, gg], 28, 88, 17], ['황금 굴', null, [gg, cl], 28, 96, 12], ['황금 굴', null, [dk], 28, 76, 14],
  ];
  const SMALLTALK = {
    sangin: ['도깨비는 빚은 꼭 갚지. 갚은 걸 잊고 또 갚아서 탈이지만.', '씨름 한 판 하고 가게. 메밀밭 녀석들이 심심해서 몸살이 났어.'],
    ureong: ['밥은 드셨어요? 안 드셨으면 앉으세요.', '껍데기 속에 있을 때가 편하긴 했어요. 그래도 밥 해 드리는 게 좋아요.'],
    chasa: ['걱정 마시오. 그대 이름은 아직 한참 뒤에 있소.', '명부는 거짓말을 하지 않소. 찢어지기는 하지만.'],
  };
  const YOKAI = {
    dungap: { name: '둔갑쥐', type: '물', hp: 270, atk: 21, speed: 132, range: 58, cd: 1.2, xp: 96, gold: 22, px: 3, guise: true,
      basic: '손톱 할퀴기', heavy: { name: '손톱 훑기', shape: 'front', r: 120, mult: 1.8 } },
    mongdal: { name: '몽달귀', type: '나무', hp: 330, atk: 23, speed: 74, range: 66, cd: 1.7, xp: 108, gold: 24, px: 3,
      basic: '차가운 손', heavy: { name: '옷고름 던지기', shape: 'line', len: 320, width: 64, mult: 1.3, bind: true }, ...window.VILLAGE_FOES.dokjang.mongdal },
    geolgwi: { name: '걸귀', type: '불', hp: 300, atk: 22, speed: 104, range: 60, cd: 1.4, xp: 104, gold: 24, px: 3, glut: true,
      basic: '깨물기', heavy: { name: '한입에 삼키기', shape: 'front', r: 125, mult: 2 } },
    ...window.VILLAGE_FOES.dokjang.YOKAI, // foes-villages.js
  };
  const EVOLVE = {
    dungap: { name: '천년 둔갑쥐', skill: '열 개의 손톱', shape: 'front', r: 130, mult: 1.3 },
    mongdal: { name: '새신랑 몽달귀', skill: '붉은 옷고름', shape: 'ring', r: 120, at: 'target', stun: true },
    geolgwi: { name: '배부른 걸귀', skill: '통째로 꿀꺽', shape: 'leap', r: 110, at: 'target', mult: 1.3 },
    ...window.VILLAGE_FOES.dokjang.EVOLVE, // foes-villages.js
  };
  const QUESTS = [
    { id: 'dungap1', title: '꼬리 달린 장꾼', lv: 24, text: '안개 벌에서 둔갑쥐 한 마리를 봉인하세요 (꼬리 달린 장꾼을 먼저 치면 멍해져요)', kind: 'seal', target: 'dungap', n: 1, at: [37, 52], xpF: 0.06, gold: 320, seals: 4 },
    { id: 'fog9', title: '장 가는 길 열기', lv: 24, text: '안개 벌의 요괴를 9마리 물리치세요', kind: 'kill', zone: '안개 벌', n: 9, at: [34, 61], xpF: 0.06, gold: 330, potions: 3 },
    { id: 'cat4', title: '진짜 장꾼 찾기', lv: 24, text: '고양이를 안고 다가가, 움찔하는 가짜 장꾼 넷을 찾으세요', kind: 'cat', n: 4, at: WORK.cat, xpF: 0.05, gold: 340, seals: 3 },
    { id: 'wrestle3', title: '도깨비 씨름', lv: 25, text: '밀고 버티다가 도깨비의 힘이 빠질 때 넘기세요', kind: 'wrestle', n: 3, at: WORK.wrestle, xpF: 0.05, gold: 350, potions: 3 },
    { id: 'geolgwiboss', title: '배고픈 귀신', lv: 25, text: '메밀밭의 걸귀 우두머리 물리치기', kind: 'boss', target: 'geolgwi', n: 1, at: [108, 79], xpF: 0.07, gold: 370, gear: 2 },
    { id: 'jelly3', title: '메밀묵 나르기', lv: 26, text: '냄새를 맡고 쫓아오는 걸귀를 피해 묵 소반 셋을 나르세요', kind: 'jelly', n: 3, at: WORK.kettle, xpF: 0.05, gold: 380, potions: 3 },
    { id: 'mongdal1', title: '장가 못 간 신랑', lv: 26, text: '버려진 절에서 몽달귀 한 마리를 봉인하세요', kind: 'seal', target: 'mongdal', n: 1, at: [34, 30], xpF: 0.06, gold: 380, seals: 4 },
    { id: 'ledger3', title: '명부 맞추기', lv: 27, text: '명부에 적힌 생김새를 읽고 절의 혼령 가운데 맞는 셋을 부르세요', kind: 'ledger', n: 3, at: [40, 34], xpF: 0.05, gold: 390, seals: 4 },
    { id: 'temple10', title: '절 마당 쓸기', lv: 28, text: '버려진 절의 요괴를 10마리 물리치세요', kind: 'kill', zone: '버려진 절', n: 10, at: [41, 32], xpF: 0.06, gold: 400, gear: 2 },
    { id: 'goldrun5', title: '무너지는 황금 굴', lv: 29, text: '보물 다섯을 지고 굴이 무너지기 전에 나오세요 (많이 들수록 느려져요)', kind: 'goldrun', n: 5, at: WORK.gold[0], xpF: 0.06, gold: 420, ward: true },
    { id: 'geumdwaeji', title: '금돼지 토벌', lv: 29, text: '금돼지 터의 금돼지 물리치기 (물이 잘 들어요)', kind: 'raid', boss: 'geumdwaeji', n: 1, at: [114, 29], xpF: 0, gold: 0 },
  ];
  const LAIR_GATES = [[108, 13], [119, 13], [108, 22], [119, 22]].map(([x, y]) => mv(x, y));     // 금 무더기 넷
  const BOSS = { key: 'geumdwaeji', name: '금돼지', type: '불', lv: 29, xpF: 0.08, gold: 1500, at: mv(113.5, 15), // 움직임은 boss-geumdwaeji.js
    attacks: [
      { name: '엄니 치받기', from: 1, shape: 'front', r: 150, dur: 0.95, mult: 1.8, when: '대상이 210px 안' },
      { name: '돌진', from: 1, shape: 'line', len: 680, width: 120, dur: 1.2, mult: 1.9, when: '간격마다 대상 쪽으로. 금 무더기에 부딪히면 멍해진다' },
      { name: '엽전 뿌리기', from: 1, shape: 'none', dur: 0.8, mult: 0, when: '흩뿌린 엽전을 못 줍게 하면 갑옷이 두꺼워진다' },
      { name: '보물 삼키기', from: 2, shape: 'circle', r: 150, dur: 3.0, mult: 2.4, when: '끌어당긴 뒤 문다. 금 무더기 뒤는 안전하다' },
      { name: '돌진', from: 3, shape: 'line', len: 680, width: 120, dur: 0.8, mult: 1.6, when: '잇달아 세 번' },
    ] };
  const STORY = [
    { npc: 'sangin', title: '사라진 보물', hint: '안개 벌에서 금빛 털을 주워 저승 차사에게 보이세요', goal: { kind: 'bit', n: 3 }, lines: [
      '어서 오게! …라고 하고 싶은데, 팔 것이 없네. 장터의 보물이 하룻밤 사이에 몽땅 사라졌어.',
      '도깨비가 물건을 잃어버리는 일이야 흔하지. 그런데 이번에는 정말로 누가 가져갔단 말일세.',
      '안개 벌에 번쩍이는 털이 떨어져 있다더군. 세 가닥만 주워 저 검은 도포 입은 양반에게 보여 주게. 그이는 모르는 이름이 없거든.'] },
    { npc: 'chasa', title: '명부에 없는 이름', hint: '버려진 절의 요괴를 물리치고 우렁각시에게 가세요', goal: { kind: 'kill', zone: '버려진 절', n: 8 }, reward: { potions: 3, gold: 220 }, lv: 26, lines: [
      '금빛 털이라. 이것은 금돼지의 것이오. 수백 년을 산 짐승이지.',
      '그런데 이상하오. 내 명부에 그 이름이 없소. 그 쪽만 찢겨 나갔소. 누가 절에 숨겨 둔 모양이오.',
      '절에 있는 것들을 물리치고 찢긴 쪽을 찾아 주시오. 찾거든 우렁각시에게 보이시오. 옛일은 그이가 밝소.'] },
    { npc: 'ureong', title: '사슴 가죽 끈', hint: '황금 굴 안쪽의 금돼지를 물리치세요', goal: { kind: 'boss', key: 'geumdwaeji' }, open: 'lair', lines: [
      '찢긴 쪽에 적혀 있네요. 금돼지는 칼도 불도 무서워하지 않지만, 사슴 가죽만은 무서워한대요.',
      '마침 제 옷고름이 사슴 가죽이에요. 이 끈을 가져가세요.',
      '금돼지가 달려들거든 금 무더기 뒤에 서세요. 제 힘에 못 이겨 부딪히고 멍해질 거예요. 그때 등 뒤로 돌아가 끈을 대세요.',
      '황금 굴의 금줄은 제가 풀어 둘게요. 밥은 해 놓고 기다릴 테니, 꼭 돌아오세요.'] },
    { npc: 'sangin', title: '다시 서는 장', hint: '', goal: null, end: true, feast: true, reward: { gold: 1200, gear: 3, xpF: 0.06 }, lv: 29, lines: [
      '돌아왔네, 다 돌아왔어! 내 요강까지 돌아왔구먼!',
      '장이 다시 섰으니 잔치를 해야지. 자네가 다녀온 마을마다 기별을 넣었네.',
      '벌써들 왔구먼. 저기 보게!'] },
  ];
  const ERRANDS = {
    ureong: { name: '우렁각시', hello: '따뜻할 때 드세요. 밥은 넉넉해요.', ask: '어떻게 할까요?', shop: ['bapsang'], steps: [
      { title: '두고 온 껍데기', lv: 24, lines: ['저, 부끄러운 부탁인데요. 예전에 살던 껍데기를 안개 벌에 두고 왔어요.', '못가에 흩어진 우렁이 껍데기 4개만 주워다 주시겠어요?'],
        goal: { kind: 'sam', n: 4 }, hint: '안개 벌에서 우렁이 껍데기 4개', done: '어머, 이건 제가 아이 때 살던 거예요. 이렇게 작았네요.', reward: { gold: 340, xpF: 0.05, potions: 3 } },
      { title: '밥을 훔치는 손', lv: 25, lines: ['밥을 지어 놓으면 솥이 텅 비어요. 배가 볼록한 귀신이 다녀간 거예요.', '걸귀 5마리만 물리쳐 주세요. 그런데 그이들, 정말로 배가 고픈 걸까요?'],
        goal: { kind: 'kind', k: 'geolgwi', n: 5 }, hint: '걸귀 5마리', done: '고마워요. 그이들 몫으로 한 그릇은 밖에 내놓을게요.', reward: { gold: 360, xpF: 0.05 } },
      { title: '그림자가 긴 밤', lv: 26, lines: ['밤에 물을 길러 가면 그림자가 자꾸 커져요. 올려다볼수록 커지더라고요.', '어둑시니 5마리만 물리쳐 주세요. 물동이를 두 번이나 엎었어요.'],
        goal: { kind: 'kind', k: 'eoduk', n: 5 }, hint: '어둑시니 5마리', done: '이제 발밑만 보고 걸어도 되겠어요. 물동이도 무사해요.', reward: { gold: 380, xpF: 0.05, seals: 4 } },
      { title: '남은 밥상', lv: 28, lines: ['오늘은 밥을 너무 많이 했어요. 스무 상이나 남았지 뭐예요.', '이걸 어떻게 하면 좋을까요?'],
        choice: [
          { name: '배고픈 이와 나눈다', desc: '보상: 재주 한 점 더', reply: '그럴 줄 알았어요. 벌써 문밖에 줄을 섰네요. 귀신이 반이지만요.', reward: { talent: 1, xpF: 0.05 } },
          { name: '장터에 판다', desc: '보상: 엽전 1300', reply: '도깨비들이 값을 두 번씩 치렀어요. 잊어버리고 또 내더라고요. 반은 받으세요.', reward: { gold: 1300, xpF: 0.05 } }] },
    ] },
    chasa: { name: '저승 차사', hello: '그대는 아직 올 때가 아니오.', steps: [
      { title: '흩어진 명부', lv: 24, lines: ['바람에 명부 몇 쪽이 날아갔소. 이런 일은 삼백 년 만이오. 소문은 내지 말아 주시오.', '절 둘레에서 3장만 찾아 주시오.'],
        goal: { kind: 'sam', set: 'pages', n: 3 }, hint: '버려진 절에서 명부 쪽 3장', done: '틀림없소. 이 쪽에 그대 이름이 있는데, 못 본 것으로 하시오. 아주 먼 날이오.', reward: { gold: 350, xpF: 0.05, seals: 3 } },
      { title: '혼례를 기다리는 이', lv: 26, lines: ['장가를 못 간 것이 억울하여 저승길에 오르지 않는 이들이 있소.', '몽달귀 5마리를 물리쳐 주시오. 혼례는 저승에서 치러 주기로 했소.'],
        goal: { kind: 'kind', k: 'mongdal', n: 5 }, hint: '몽달귀 5마리', done: '고맙소. 다들 줄을 서서 갔소. 신랑 옷은 다려 입혔소.', reward: { gold: 380, xpF: 0.05 } },
      { title: '이름을 적는 법', lv: 27, lines: ['봉인부와 명부는 닮았소. 이름을 바로 적어야 묶이는 것이오.', '요괴를 4번 봉인해 보이시오. 그대의 글씨를 보고 싶소.'],
        goal: { kind: 'seal', n: 4 }, hint: '요괴 4번 봉인', done: '획이 곧소. 저승에서 일해 볼 생각은 없소? …농담이오.', reward: { seals: 8, xpF: 0.05 } },
      { title: '천 년 묵은 쥐', lv: 28, lines: ['명부를 갉은 자를 찾았소. 안개 벌 남쪽의 둔갑쥐 우두머리요.', '남의 이름을 갉아 먹고 그 사람 행세를 하였소. 물리쳐 주시오.'],
        goal: { kind: 'lead', k: 'dungap', n: 1 }, hint: '안개 벌 남쪽의 둔갑쥐 우두머리', done: '이것으로 명부가 다 맞소. 이 도포 끈은 내가 아끼던 것이오. 받으시오.', reward: { gold: 520, xpF: 0.07, gear: 3 } },
    ] },
  };
  function drawFind(k, f, t) { // 줍는 것 그림: 금빛 털, 우렁이 껍데기, 명부 쪽
    const q = pen(f.x, f.y); shadowAt(f.x, f.y, 33);
    if (k === 'bits') { q(INK, -18, -21, 36, 21); q('#b07a1c', -15, -12, 30, 6); q('#ffd860', -15, -18, 27, 3); q('#ffd860', -9, -12, 24, 3); q('#fff6c0', -3, -18, 9, 3); }
    else if (k === 'sams') { q(INK, -21, -24, 42, 24); q('#6a7a4a', -18, -21, 36, 18); q('#98a868', -18, -21, 27, 6); q('#3e4a2c', -6, -15, 12, 9); q('#c8d49a', -3, -12, 6, 3); }
    else { q(INK, -18, -27, 36, 27); q('#efe6cc', -15, -24, 30, 21); for (let j = 0; j < 4; j++) q('#4a3a30', -12 + j * 7, -21, 3, 12 + (j % 2) * 3); q('#c2384a', 6, -12, 6, 6); }
    if (Math.floor(t * 3 + f.x) % 3 === 0) { q('#ffffff', 18, -33, 3, 9); q('#ffffff', 15, -30, 9, 3); }
  }
  function use() { // 길의 장꾼에게 말 걸기. 둔갑쥐면 덤벼든다
    const p = state.p, e = state.enemies.find(e => e.hidden && !e.dead && e.kind === 'dungap' && Math.hypot(e.x - p.x, e.y - p.y) < 90);
    if (e) return { label: '장꾼에게 말 걸기', fn: () => { e.aggro = true; e.told = true; e.target = p; e.cd = 0.4; sfx.warn(); pop(e.x, e.y - 110, '찍! 들켰다!', '#ff9a8a', 24); toast('둔갑쥐였다! 옷자락 밑의 꼬리를 보고 먼저 치면 멍해져요', '#ffb0a0', 3); } };
    const V = TRAVELERS.find(v => Math.hypot(v.at[0] * 48 - p.x, v.at[1] * 48 - p.y) < 90); return V ? { label: '장꾼에게 말 걸기', fn: () => startTalk({ name: '장꾼', kind: 'peddler' }, V.say, null) } : null;
  }
  const px = ([x, y]) => ({ x: x * 48, y: y * 48 });
  function drawGuise(e, t) { // 장꾼으로 둔갑한 쥐: 옷자락 밑에서 꼬리가 살랑거린다
    const q = pen(e.x, e.y), f = e.face || 1, s = Math.round(Math.sin(t * 5 + e.hx) * 1.5) * 3, r = (c, a, b, w, h) => q(c, f > 0 ? -a - w : a, b, w, h), h = drawActor(e, 'peddler', e.x, e.y, CPX);
    r(INK, 12, -15, 27, 9); r('#c08a80', 12, -12, 24, 3); r(INK, 33, -24 + s, 12, 15); r('#c08a80', 36, -21 + s, 6, 9); r(INK, 42, -30 + s, 9, 12); r('#c08a80', 42, -27 + s, 6, 6); nameTag('장꾼', e.x, e.y - h - 12, '#d8d0c0');
  }
  // ---- 도깨비 상회: 게임 속 mart_time마다 물건이 바뀐다. 네 가지 가운데 셋을 내놓는다 ----
  const EATS = { gukbap: 'gukbap_price', makgeolli: 'makgeolli_price', sam: 'sam_price', eojuk: 'eojuk_price', hwangtae: 'hwangtae_price' };
  function stock() {
    const lv = state.p.lv, out = Math.floor(rng() * 4), n = state.mart ? state.mart.n + 1 : 1, foods = Object.keys(EATS);
    const goods = ['hood', 'gear', 'pack', 'food'].filter((_, i) => i !== out).map(k => k === 'gear' ? { k, it: rng() < 0.6 ? makeGear(lv + 1, 2) : makeAllyGear(lv, 2) } : k === 'food' ? { k, f: foods[Math.floor(rng() * foods.length)] } : { k });
    state.mart = { t: tune.mart_time, n, goods }; if (n > 1) toast('도깨비 상회에 새 물건이 들어왔다', '#c8b0ff', 3);
  }
  const left = () => { const s = Math.ceil(state.mart ? state.mart.t : 0); return s >= 60 ? `${Math.ceil(s / 60)}분` : `${s}초`; };
  const sold = (g, msg) => { g.sold = true; state.shop.msg = msg; sfx.loot(); save(); };
  function martRow(g) {
    const p = state.p; if (g.sold) return { name: '(팔린 자리)', desc: `${left()} 뒤에 새 물건이 들어온다`, cost: null, none: '그건 자네가 벌써 사 갔지. …내가 돈을 받았던가?' };
    if (g.k === 'hood') return { name: `도깨비 감투 (${tune.hood_price}엽전)`, desc: `${Math.round(tune.hood_time / 60)}분 동안 먼저 치지 않은 요괴는 덤비지 않는다`, cost: tune.hood_price, buy: () => { p.hood = tune.hood_time; sold(g, '쓰면 안 보인다네. 외상값 받으러 갈 때 좋지.'); burst(p.x, p.y - 30, '#c8b0ff', 16, 140); } };
    if (g.k === 'pack') return { name: `사냥꾼 보따리 (${tune.mart_pack_price}엽전)`, desc: '봉인부 5장, 중급 약재 3개, 귀환 부적 1장', cost: tune.mart_pack_price, buy: () => { p.seals += 5; potAdd(tune.pot_t_quest, 3); p.charms = (p.charms || 0) + 1; sold(g, '보따리째 가져가게. 끈은 덤이야.'); } };
    if (g.k === 'gear') return { name: `${g.it.name} (${tune.mart_gear_price}엽전)`, desc: `${gearLine(g.it)}${g.it.slot === 'ally' ? ' · 동료 장신구' : ''}`, cost: tune.mart_gear_price, buy: () => { p.bag.push(g.it); sfx.rare(); sold(g, `${g.it.name}, 좋은 물건이지. 주인이 누구였는지는 잊었네.`); } };
    const c = Math.round(tune[EATS[g.f]] * tune.mart_food), src = goodsFor(g.f); return { name: `${FOOD[g.f]} (${c}엽전)`, desc: src, cost: c, buy: () => { eat(g.f); sold(g, '다른 마을 솥에서 막 떠 온 걸세. 식기 전에 비우게.'); } };
  }
  const goodsFor = f => f === 'gukbap' ? SHOPS.jumo.rows()[0].desc : f === 'makgeolli' ? SHOPS.jumo.rows()[1].desc : goodsRow(f).desc;
  const shops = { sangin: { get hello() { return `어서 오게! 물건은 ${left()} 뒤에 바뀐다네. 마음에 들면 지금 사게.`; }, rows: () => state.mart ? state.mart.goods.map(martRow) : [] } };
  // ---- 다시 선 장의 잔치 ----
  const GUESTS = [
    [{ name: '주모', kind: 'jumo' }, ['여기까지 국밥 솥을 지고 왔어요. 식기 전에 한 그릇 해요!']],
    [{ name: '장승 장인', kind: 'jangin' }, ['장터 문 앞에 장승을 하나 세워 드리지요. 이번에는 웃는 얼굴로요.']],
    [{ name: '뱃사공', kind: 'sagong' }, ['안개 속으로 배 대신 걸어왔소. 다리가 아직 물 위인 줄 아오.']],
    [{ name: '덕장 할멈', kind: 'halmeom' }, ['황태를 스무 마리나 가져왔지. 해장은 걱정 말게.']],
    [{ name: '도깨비 상인', kind: 'sangin' }, ['다섯 마을이 한자리에 모인 건 삼백 년 만일세.', '자, 오늘 물건값은 모두… 아니, 그건 안 되지. 대신 실컷 놀다 가게!']],
  ];
  function feast() { const p = state.p; state.feast = { t: tune.feast_time, next: 0 }; p.x = 61.5 * 48; p.y = 59.4 * 48; for (const a of state.allies) { a.x = p.x - 40; a.y = p.y + 20; } sfx.victory(); const say = i => { if (GUESTS[i]) startTalk(GUESTS[i][0], GUESTS[i][1], () => say(i + 1)); }; say(0); }
  function tick(dt) {
    if (!state.mart || state.mart.t <= 0) stock();
    const F = state.feast; if (!F) return; F.t -= dt; F.next -= dt; if (F.t <= 0) { state.feast = null; toast('손님들이 저마다 마을로 돌아갔다', '#ffe0a0', 3); return; }
    if (F.next <= 0) { F.next = 0.5 + rng() * 0.6; burst((56 + rng() * 12) * 48, (43 + rng() * 5) * 48, ['#ff7a6a', '#ffe08a', '#8ad8ff', '#b0ffa0', '#e0a0ff'][Math.floor(rng() * 5)], 26, 260); }
  }
  const region = { id: 'dokjang', town: '도깨비 장', OX: 0, OY: 0, MW: FW, MH: H, ROOM, START: px(START), HOUSES, yard: YARD, BOARD, WELL, TENTS: STALLS, HEALER: px(HEALER), NPCS: NPCS.map(n => ({ ...n, ...px(n.at) })), SIGHTS, HERB_SPOTS: [], BUL_PILES: [], PROPS: [], PACKS, bots: false, view: [61, 52], plain: true, xpCap: 30, drawFind, drawHoard, PAGES, BOSS, LAIR, LAIR_GATES, bossKey: 'geumdwaeji', PLAY: window.PLAY_DOKJANG, shops, tick, feast, drawGuise,
    healer: { name: '밥상 마루 · 치유', say: '우렁각시의 따뜻한 밥에 기운이 돌아왔다 (동료도 회복, 중급 약재 2개까지 채움)', draw: drawMaru },
    boost: { wisp: [4.4, 2.6, 88], eoduk: [2, 1.4, 92], club: [2.6, 1.4, 92], dokgak: [1.6, 1.1, 96] }, // 저잣거리 요괴를 이 지역에 맞게: [체력 배율, 공격 배율, 경험치]
    lair: { zone: '금돼지 터', open: '금돼지 터의 금줄이 풀렸다', chat: '금돼지 터의 금줄이 풀렸습니다! 황금 굴 안쪽으로 가세요' }, goalAt: { '버려진 절': [40, 31, '버려진 절'], geumdwaeji: [114, 29, '금돼지 터'] },
    finds: { bits: { name: '금빛 털', col: '#ffe080', done: '금빛 털을 다 모았다 · 저승 차사에게 보여 주세요' }, sams: { npc: 'ureong', name: '우렁이 껍데기', col: '#c8d49a', done: '껍데기를 다 주웠다 · 우렁각시에게 돌아가세요' }, pages: { npc: 'chasa', name: '명부 쪽', col: '#efe6cc', done: '명부 쪽을 다 찾았다 · 저승 차사에게 돌아가세요' } },
    zoneOf, build, paint, scenery, lights, over, use, cave, safe: new Set(['도깨비 장', '금돼지 터', '금돼지 터 어귀', '금돼지 터 문']), ropes: [{ x: 114, y: 28 }],
    exits: [{ to: 'sogeum', hit: (x, y) => x < 1.6 && y > 45 && y < 52, at: [139.5, 49.2], how: '안개를 헤치고 나간다', tag: ['소금나루 가는 길', 5, 48.6] },
      { to: 'gureum', hit: (x, y) => x > (skyOpen() ? 144.4 : 142.6) && y > 82 && y < 90, stop: 142.6, east: true, at: [4, 81], how: '구름 속으로 난 고개를 오른다', need: () => skyOpen(), why: '고개가 구름에 묻혀 길이 안 보인다. 깊은 밤의 그믐 금돼지를 물리치고 레벨 70이 되면 오를 수 있다', tag: ['구름재 가는 길', 141.6, 84.6] }],
    dirt: new Set(['도깨비 장']), pal: { '안개 벌': 'marsh', '메밀밭': 'buck', '버려진 절': 'moss', '황금 굴': 'gold', '금돼지 터': 'gold', '금돼지 터 어귀': 'gold', '금돼지 터 문': 'gold', '도깨비 장': 'marsh' },
    kinds: { '안개 벌': [dr, ws, ed], '메밀밭': [gg, dr, bj], '버려진 절': [md, sg], '황금 굴': [gg, cl, dk] }, zoneLv: { '안개 벌': 24, '메밀밭': 25, '버려진 절': 27, '황금 굴': 29 },
    box: { '도깨비 장': [38, 33, 84, 72], '안개 벌': [0, 45, 63, 102], '메밀밭': [60, 45, 146, 102], '황금 굴': [60, 0, 146, 48], '버려진 절': [0, 0, 63, 48], '금돼지 터': ROOM.out, '금돼지 터 어귀': [99, 5, 129, 30], '금돼지 터 문': [99, 5, 129, 30] } };
  window.REGION_DOKJANG = { LAMPS, HALLS, region, id: 'dokjang', name: '도깨비 장', lv: [24, 30], w: W, h: H, T, TOWN: YARD.box, LAIR, ROADS: [...ROADS, ...TUNNELS], HOUSES, BOARD, WELL, START, EXIT, NPCS, HEALER, SIGHTS, FIRES: [...LAMPS, ...HALLS.map(h => [h[0], h[1]])], zoneOf, build, YOKAI, EVOLVE, QUESTS, STORY, ERRANDS, BITS, SAMS, PAGES, WORK, BOSS, LAIR_GATES, POSTS: [], LAIR_POSTS: [], SMALLTALK, PACKS };
})();
