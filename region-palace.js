// PROTOTYPE - NOT FOR PRODUCTION
// 폐궁 우물골 (WELL-DEV-001, 폐궁 우물골 계획). 땅·사람·무리와 물동이·불길·우물 길. 조절 값은 config.js 「우물골」 묶음에 있다.
// 자리는 모두 이 지역만의 칸 좌표다: 왼쪽 위가 (0, 0), 크기 146×102. 서쪽 끝의 옛길로 저잣거리 동쪽 설령과 이어진다.
// 마을(남서) → 무너진 궐문(북서) → 연못 뜰 → 빈 전각(남) → 바위 뜰(남동) → 그을린 뒤뜰(북동) → 불탄 탑 터
(() => {
  const T = { GRASS: 0, PATH: 1, DIRT: 2, WATER: 3, TREE: 4, WALL: 5, HOUSE: 6, FENCE: 7, STONE: 8, ROCK: 9, BOARD: 11, WELL: 12, TENT: 13, ROPE: 14, DAM: 19 }; // index.html의 TL과 같은 번호. DAM: 궁궐 담
  const W = 146, H = 102, OLD = { x0: 108, y0: 3, x1: 137, y1: 26 }, POND = [76, 24, 13, 7.6];
  // 보스 방 (BOSS-ROOM-001): 불탄 탑 터는 지도 동쪽 끝 너머의 큰 방이다. 옛 자리(OLD)는 문 앞 마당으로 남고, 그 안의 문 바위에 난 문으로 들어간다 (boss-room.js)
  const { FW, LAIR, ROOM, mv, zoneOf: roomZone } = BROOM_PLAN.plan(W, OLD, { zone: '불탄 탑 터', gate: '불탄 탑 터 문', yard: '불탄 탑 터 어귀', art: 'jigwi-door', y0: 4 });
  BROOM_PLAN.dress(ROOM, 'jigwi', ['tiles', 'beams', 'lantern', 'bangle']); ROOM.look = 'jigwi';
  const inR = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;
  const zoneOf = (x, y) => YARD.inside(x, y) ? '우물골' : roomZone(x, y) || (x < 52 && y < 58 ? '무너진 궐문' : x < 48 ? '옛 궁길' : x < 99 ? (y < 51 ? '연못 뜰' : '빈 전각') : y < 59 ? '그을린 뒤뜰' : '바위 뜰');

  // 큰길: [x0, y0, x1, y1] 폭 2칸
  const ROADS = [
    [0, 76, 8, 77], [26, 19, 27, 62], [26, 19, 61, 20],                                          // 옛길 → 마을 북문 → 궐문 → 연못 뜰
    [60, 19, 61, 40], [60, 39, 92, 40], [91, 20, 92, 40], [75, 40, 76, 58],                      // 연못을 도는 길 → 남쪽 문
    [58, 58, 93, 59], [58, 58, 59, 80], [92, 58, 93, 80], [58, 79, 122, 80],                     // 큰 전각을 두른 길 → 바위 뜰
    [121, 27, 122, 80], [104, 44, 138, 45],                                                      // 바위 뜰 → 뒤뜰 → 탑 터 금줄
  ];
  const palace = (o = {}) => ({ roof: 'tile', wall: 'plaster', red: true, glow: ['#2a2430', '#3a3242', '#1c1822'], ...o });
  const HOUSES = [
    { x: 11, y: 64, w: 5, h: 3, roof: 'straw', name: '우물지기 집', art: { roof: 'thatch', wall: 'mud', deco: ['gourd', 'smoke'] } },
    { x: 34, y: 64, w: 5, h: 3, roof: 'tile', name: '대장간', kind: 'forge', art: { roof: 'tile', wall: 'plank', deco: ['open'] } },
    { x: 11, y: 82, w: 5, h: 3, roof: 'straw', name: '상궁의 거처', art: { roof: 'thatch', wall: 'mud', deco: ['herbs'] } },
    { x: 34, y: 82, w: 5, h: 3, roof: 'straw', name: '역참', kind: 'post', art: { roof: 'thatch', wall: 'mud', deco: ['post'] } },
    { x: 20, y: 87, w: 4, h: 3, roof: 'straw', name: '빈 초소', art: { roof: 'gulpi', wall: 'log', deco: [] } },
    { x: 70, y: 62, w: 12, h: 5, roof: 'tile', name: '빈 전각', art: palace({ rh: 84 }) },
    { x: 62, y: 70, w: 5, h: 3, roof: 'tile', art: palace() }, { x: 85, y: 70, w: 5, h: 3, roof: 'tile', art: palace() }, { x: 70, y: 85, w: 10, h: 3, roof: 'tile', art: palace({ tint: 'plum' }) },
    { x: 73, y: 21, w: 5, h: 3, roof: 'tile', name: '연못 정자', art: palace({ rh: 50, deco: ['open'] }) },
  ];
  // 마을 터: 궁궐에서 가져온 돌과 기와로 고쳐 지은 작은 마을. 한가운데 큰 우물이 있다
  const YARD = makeTown({ box: [6, 60, 46, 93], land: 'court', style: 2, houses: HOUSES.slice(0, 5),
    roads: [{ at: [[4, 77], [12, 76.6], [20, 76], [25, 76]], w: 1.2 }, { at: [[27, 58], [27, 64], [26.6, 70], [26.4, 76]], w: 1.2 }, { at: [[26, 76], [31, 74], [35, 70.6]], w: 0.9 }, { at: [[27, 77], [31, 82], [36, 86.6]], w: 0.9 }, { at: [[24, 78], [19, 84], [14, 86.6]], w: 0.9 }, { at: [[24, 74], [19, 70], [14, 68.8]], w: 0.9 }],
    dirt: [[26.5, 76, 6.4, 4.2], [13.6, 68.6, 4, 1.6], [36.6, 69, 4, 1.7], [13.6, 86.8, 4, 1.6], [36.6, 86.8, 4, 1.6], [22, 91, 3, 1.2]],
    yards: [[0, 'stone', [8, 62, 19, 70], [[15, 70], [16, 70]]], [2, 'stone', [8, 80, 19, 88], [[15, 88], [16, 88]]]],
    open: [[1, [32, 67, 41, 71]], [3, [32, 85, 41, 88]], [4, [19, 90, 25, 92]]],
    walls: [],
    marks: [['cairn', 0, 42.6, 77.4, 1.6, 0.6], ['lantern', 0, 23.4, 79.6, 0.4, 0.3], ['lantern', 0, 30.4, 79.2, 0.4, 0.3], ['lantern', 0, 24.4, 62.6, 0.4, 0.3], ['lantern', 0, 29.6, 62.6, 0.4, 0.3]],
    props: [['jars3', 10, 69, 1.6, 0.4], ['tub', 18, 68.6, 0.6, 0.3], ['wood', 32.8, 68, 0.9, 0.3], ['jars2', 9.8, 86.6, 1.1, 0.4], ['horse', 41, 86.4, 1.5, 0.35], ['trough', 41.4, 88, 1.2, 0.3], ['strawbale', 32.8, 86.6, 1, 0.3], ['cart', 41, 73.4, 1.9, 0.45], ['bench', 20.4, 73.2, 1, 0.3]],
    grove: ['songpine', 'maple', 'oak'], thick: (x, y) => x > 41 || x < 9 || y > 89 ? 0.24 : 0.05, clear: [[31, 77], [27, 73], [22, 76], [27, 79], [15, 71], [36, 71], [15, 89], [36, 89], [26, 74]] });
  const BOARD = [31, 77], WELL = [26, 74], START = [26.5, 78], EXIT = { at: [2, 76.6], to: '저잣거리' };
  // kind는 새 그림이 오기 전까지 세워 둘 임시 그림이다
  const NPCS = [
    { id: 'umulji', name: '우물지기 할아버지', kind: 'umulji', at: [23.4, 75.4], face: 1 },
    { id: 'sanggung', polite: true, name: '늙은 상궁', kind: 'sanggung', at: [14.6, 87], face: 1 },
    { id: 'napal', polite: true, name: '나팔수 총각', kind: 'napal', at: [30, 64.4], face: -1 },
    { id: 'smith', name: '대장장이', kind: 'smith', at: [36.4, 69], face: -1 },
    { id: 'post', name: '역참 포졸', kind: 'pojol', at: [36.6, 87], face: -1 },
  ];
  const HEALER = [21.2, 79];
  const SIGHTS = [
    { n: '부러진 깃대 자리', x: 12, y: 46, k: 'cairn' }, { n: '내려앉은 문루', x: 42, y: 28, k: 'ruin' }, { n: '말에서 내리던 돌', x: 38, y: 50, k: 'cairn' }, { n: '군졸 숙직방 터', x: 10, y: 13, k: 'ruin' },
    { n: '연꽃 보던 돌난간', x: 86, y: 45, k: 'cairn' }, { n: '빨래하던 물확', x: 57, y: 9, k: 'pond' }, { n: '배 대던 돌계단', x: 93, y: 12, k: 'cairn' },
    { n: '기와 무덤', x: 53, y: 67, k: 'cairn' }, { n: '버려진 가마 터', x: 94, y: 92, k: 'cairn' }, { n: '텅 빈 수라간', x: 56, y: 92, k: 'ruin' },
    { n: '범 닮은 바위', x: 138, y: 70, k: 'cairn' }, { n: '돌 틈의 찬 샘', x: 105, y: 70, k: 'pond' }, { n: '굴뚝만 남은 집', x: 136, y: 92, k: 'ruin' },
    { n: '재가 된 담장', x: 103, y: 34, k: 'ruin' }, { n: '녹아내린 종', x: 140, y: 51, k: 'cairn' },
  ];
  // ---- 물과 불의 자리 ----
  const WELLS = [[31, 43], [65, 43], [56, 84], [112, 83], [116, 47]];                 // 사냥터의 우물. 마을 우물은 WELL
  const LAIR_WELLS = [[112, 11], [133, 11], [122, 22]].map(([x, y]) => mv(x, y));                               // 탑 터의 우물 셋
  const WARPS = [{ n: '마을', at: WELL }, { n: '연못 뜰', at: WELLS[1] }, { n: '그을린 뒤뜰', at: WELLS[4] }]; // 우물 길: 막힌 우물을 뚫으면 서로 이어진다
  const FIRES = [ // 꺼지지 않는 불길. 담이 무너진 자리는 불이 막고 있다
    [136, 58], [137, 58], [138, 58], [136, 60], [138, 60], [103, 48], [104, 55], [109, 52], [110, 33], [113, 38], [115, 37], [126, 34], [128, 35], [131, 40], [134, 33], [135, 38], [128, 50], [132, 53], [141, 42], [141, 30], [105, 20], [104, 12], [106, 27], [140, 18], [140, 9], [117, 55], [126, 56], [102, 41], [54, 76], [89, 86],
  ];

  // ---- 할 일: 놀이의 자리 (움직임은 play-palace.js), 줍는 것 ----
  const WORK = {
    unclog: [26, 75],                                                                  // 막힌 우물 뚫기: 마을 큰 우물
    haulFrom: [66, 45], haul: [[57, 13], [93, 42], [66, 9]],                           // 물동이 나르기: 물 긷는 자리, 드므 셋
    dip: [31, 44],                                                                     // 두레박 건지기: 궐문 우물
    roof: [[76, 68], [64, 74], [87, 74]],                                              // 지붕 줄 세우기: 전각 셋 앞
    tree: [123, 47], field: [125, 43, 135, 51], breakWell: [116, 48],                  // 불길 끊기: 향나무, 마른풀 밭 [x0, y0, x1, y1], 물 긷는 우물
  };
  const WORK_AT = Object.entries(WORK).flatMap(([k, v]) => k === 'field' ? Array.from({ length: 99 }, (_, i) => [v[0] + i % 11, v[1] + Math.floor(i / 11)]) : typeof v[0] === 'number' ? [v] : v);
  const BITS = [[20, 52], [44, 42], [14, 30], [34, 12], [46, 13]];                    // 그을린 비단 조각
  const SAMS = [[67, 11], [86, 8], [56, 30], [95, 28], [70, 46]];                     // 떠내려간 두레박
  const HAIRPINS = [[52, 58], [64, 90], [88, 82], [84, 94], [96, 72]];               // 은비녀

  const DAMS = [[2, 34, 51, 34], [51, 2, 51, 57], [52, 51, 98, 51], [98, 2, 98, 99], [99, 58, 143, 58], [47, 58, 47, 99], [47, 58, 51, 58]]; // 궁궐 담: [x0, y0, x1, y1]
  const GAPS = [[24, 34, 29, 34], [9, 34, 12, 34], [42, 34, 44, 34], [51, 17, 51, 22], [51, 44, 51, 46], [73, 51, 78, 51], [88, 51, 90, 51], [98, 77, 98, 82], [98, 64, 98, 66], [119, 58, 124, 58], [136, 58, 138, 58]]; // 문과 무너진 자리

  function build(G, hash) { // 칸 지도 G(W×H)를 채운다
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < FW && y < H) G[y * FW + x] = c; }, get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.TREE : G[y * FW + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x > W - 3 || y > H - 3) set(x, y, T.TREE);
    for (let y = 60; y <= 78; y++) for (let x = 60; x <= 91; x++) set(x, y, T.STONE);              // 큰 전각 앞 박석 마당
    for (let y = 26; y <= 41; y++) for (let x = 22; x <= 31; x++) set(x, y, T.STONE);              // 궐문 안팎
    for (let y = 82; y <= 90; y++) for (let x = 68; x <= 82; x++) set(x, y, T.STONE);
    for (let y = POND[1] - 9; y <= POND[1] + 9; y++) for (let x = POND[0] - 15; x <= POND[0] + 15; x++) { const d = ((x - POND[0]) / POND[2]) ** 4 + ((y - POND[1]) / POND[3]) ** 4; if (d < 1) set(x, y, T.WATER); else if (d < 1.9) set(x, y, T.STONE); }
    for (let y = 20; y <= 25; y++) for (let x = 71; x <= 80; x++) set(x, y, T.STONE);              // 연못 가운데 섬
    for (let y = OLD.y0; y <= OLD.y1; y++) for (let x = OLD.x0; x <= OLD.x1; x++) set(x, y, x === OLD.x0 || x === OLD.x1 || y === OLD.y0 || y === OLD.y1 ? T.DAM : T.DIRT);
    for (const [a, b, c, d] of DAMS) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if (!GAPS.some(g => x >= g[0] && x <= g[2] && y >= g[1] && y <= g[3])) set(x, y, T.DAM);
    for (const [a, b, c, d] of ROADS) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if (!inR(OLD, x, y)) set(x, y, T.PATH);
    for (let x = 121; x <= 122; x++) { set(x, 26, T.ROPE); set(x, 25, T.DIRT); }
    BROOM.carve(set, ROOM, H, T); BROOM.rock(set, ROOM, T);
    YARD.place(set);
    for (const h of HOUSES) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) set(x, y, T.HOUSE);
    set(BOARD[0], BOARD[1], T.BOARD); for (const [x, y] of [WELL, ...WELLS, ...LAIR_WELLS]) set(x, y, T.WELL);
    for (const S of SIGHTS) for (let y = S.y - 4; y <= S.y + 4; y++) for (let x = S.x - 4; x <= S.x + 4; x++) {
      const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy * 1.2); if ([T.DAM, T.PATH, T.HOUSE].includes(get(x, y))) continue;
      if (S.k === 'cairn') { if (d >= 2.2 && d < 3 && !(dy > 0 && Math.abs(dx) <= 1)) set(x, y, T.ROCK); else if (d < 1.6) set(x, y, T.STONE); }
      else if (S.k === 'pond') { if ((dx / 2.6) ** 2 + (dy / 1.8) ** 2 < 1) set(x, y, T.WATER); }
      else if (S.k === 'ruin') { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 2) set(x, y, (Math.abs(dx) === 3 || Math.abs(dy) === 2) && hash(x, y + 9) < 0.7 && !(dy === 2 && Math.abs(dx) <= 1) ? T.DAM : T.STONE); }
    }
    const clear = [...PACKS.map(p => [p[4], p[5]]), ...WORK_AT, ...BITS, ...SAMS, ...HAIRPINS, ...FIRES, ...WELLS.map(([x, y]) => [x, y + 1]), ...SIGHTS.flatMap(S => [[S.x, S.y], [S.x - 3, S.y - 3], [S.x + 3, S.y - 3], [S.x - 3, S.y + 3], [S.x + 3, S.y + 3]])];
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      if (get(x, y) !== T.GRASS || YARD.inside(x, y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => [T.PATH, T.DAM, T.HOUSE].includes(get(x + dx, y + dy))) || clear.some(([a, b]) => Math.abs(a - x) <= 2 && Math.abs(b - y) <= 2)) continue;
      const z = zoneOf(x, y), h = hash(x + 300, y + 500), [tree, rock] = { '무너진 궐문': [0.05, 0.02], '연못 뜰': [0.06, 0], '빈 전각': [0.022, 0.023], '바위 뜰': [0.02, 0.13], '그을린 뒤뜰': [0, 0.035], '옛 궁길': [0.3, 0] }[z] || [0, 0];
      if (h < tree) set(x, y, T.TREE); else if (h < tree + rock) set(x, y, T.ROCK);
    }
    const L = [], dam = (x, y) => get(x, y) === T.DAM; // 궁궐 담도 세워서 그린다
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (dam(x, y) && !YARD.inside(x, y)) L.push({ mat: 'palace', x, y, l: dam(x - 1, y), r: dam(x + 1, y), u: dam(x, y - 1), d: dam(x, y + 1) });
    YARD.own = YARD.own || YARD.walls; YARD.walls = [...YARD.own, ...L];
    return G;
  }
  function paint(f, LP, hash, at) { // 구운 바닥 위에 더 그리는 것 (지도를 만들 때 한 번)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x * LP, Y = y * LP, c = at(x, y), z = zoneOf(x, y); if (YARD.inside(x, y) || c === T.WATER) continue;
      if (z === '그을린 뒤뜰' || z === '불탄 탑 터') { // 재와 불씨가 박힌 땅
        for (let k = 0; k < 3; k++) if (hash(x * 3 + k, y + 40) < 0.4) f(k % 2 ? '#141014' : '#5a524e', X + Math.floor(hash(x * 5 + k, y) * 13), Y + Math.floor(hash(x, y * 5 + k) * 14), 2 + k, 1);
        if (hash(x + 7, y + 31) < 0.12) { const a = X + 4 + Math.floor(hash(x, y) * 7), b = Y + 7; f('#7a2c14', a - 1, b, 4, 1); f('#e8722a', a, b, 2, 1); }
      } else if (c === T.STONE && hash(x + 13, y + 77) < 0.14) { f('#4a6a3a', X + 3, Y + 7, 6, 1); f('#6e9048', X + 4, Y + 6, 3, 1); } // 돌 틈의 풀
      if (z === '빈 전각' && c === T.GRASS && hash(x + 91, y + 3) < 0.16) { const a = X + 3, b = Y + 6; f('#20222e', a, b, 8, 4); f('#3e4660', a + 1, b, 6, 2); f('#5c6684', a + 1, b, 6, 1); } // 떨어진 기와
      if (z === '무너진 궐문' && c === T.GRASS && hash(x + 21, y + 63) < 0.05) { f('#4a2a20', X + 1, Y + 7, 13, 3); f('#8e3a2c', X + 1, Y + 7, 13, 1); } // 부러진 기둥
    }
    const px = 122.5 * LP, py = 13 * LP; // 팔각 탑 자리
    for (let r = 7; r > 0; r--) for (let y = -r * 6; y <= r * 6; y++) for (let x = -r * 8; x <= r * 8; x++) { const a = Math.abs(x) / 8, b = Math.abs(y) / 6; if (Math.max(a, b, (a + b) * 0.71) <= r && Math.max(a, b, (a + b) * 0.71) > r - 1) f(r % 2 ? '#3c3638' : '#544c4c', Math.round(px + x), Math.round(py + y), 1, 1); }
  }

  // ---- 물동이와 불길 ------------------------------------------------------------------------------
  const px = ([x, y]) => ({ x: x * 48, y: y * 48 }), mid = ([x, y]) => ({ x: (x + 0.5) * 48, y: (y + 0.6) * 48 });
  const S = () => (state.water && state.water.of === state.p ? state.water : (state.water = { of: state.p, n: 0, out: {}, burn: 0 })); // 저장하지 않는다
  const FIRE_AT = FIRES.map(mid), wellAt = o => ({ x: (o[0] + 0.5) * 48, y: (o[1] + 1) * 48 });
  const lit = i => !(S().out[i] > 0);
  const near = (o, r) => Math.hypot(state.p.x - o.x, state.p.y - o.y) < r;
  const allWells = () => [WELL, ...WELLS];
  /** 막힌 우물을 뚫어 우물 길이 열렸는가 */
  const wayOpen = () => { const i = QUESTS.findIndex(q => q.kind === 'unclog'); return i < 0 || prog().q > i; };
  /** 불붙은 요괴인가 */
  const blazing = e => !!e.blaze && !e.dead && !(e.wet > 0);
  /** 물을 끼얹으면 무언가 달라질 요괴 */
  const wettable = e => !e.dead && e.st !== 'seal' && (blazing(e) || !!(YOKAI[e.kind] && YOKAI[e.kind].wet && YOKAI[e.kind].wettable(e)));
  function fill() {
    const s = S(); s.n = tune.jar_max; sfx.wave(); burst(state.p.x, state.p.y - 40, '#9ce0ff', 14, 150); pop(state.p.x, state.p.y - 100, '물동이를 채웠다', '#9ce0ff', 18); events.push({ t: 'fill' });
    if (!s.told) { s.told = true; toast(`불길과 불붙은 요괴 곁에서 ${keyN(KJ('act', '을/를'), '금빛 버튼을')} 누르면 물을 끼얹는다`, '#9ce0ff', 4); }
  }
  function splash(x, y) { for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, v = 150 + rng() * 130; state.fx.push({ k: 'pt', x, y: y - 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 130, col: i % 3 ? '#6ac0f8' : '#e4f6ff', r: 5, t: 0, life: 0.5 }); } }
  /** 둘레에 물을 끼얹는다. 꺼진 불의 수를 돌려준다 */
  function pour() {
    const s = S(), p = state.p; if (s.n <= 0) return 0; s.n--; p.act = 0.25; sfx.wave(); splash(p.x, p.y); let k = 0;
    FIRE_AT.forEach((o, i) => { if (lit(i) && near(o, tune.jar_r)) { s.out[i] = tune.fire_out; k++; burst(o.x, o.y - 20, '#d8e8f4', 8, 90); errandEvent('douse'); } });
    if (k) pop(p.x, p.y - 110, '치이익', '#d8f0ff', 20);
    for (const e of state.enemies) if (wettable(e) && near(e, tune.jar_r + 20)) {
      if (blazing(e)) { e.wet = tune.blaze_back; e.stun = tune.blaze_stun; e.tele = null; state.tele = state.tele.filter(t => t.src !== e); pop(e.x, e.y - 110, '불이 꺼졌다!', '#9ce0ff', 22); errandEvent('soak'); } else YOKAI[e.kind].wet(e);
      e.aggro = true; }
    events.push({ t: 'pour', n: k }); return k;
  }
  function use() {
    const s = S(), w = allWells().find(o => near(wellAt(o), 84));
    if (w === WELL && window.BOSSX.mirror.ready()) return { label: '우물 들여다보기 · 비친 나와 겨루기', fn: () => window.BOSSX.mirror.start() };
    if (w) { if (s.n < tune.jar_max) return { label: '물 긷기', fn: fill }; const from = WARPS.findIndex(o => o.at === w); if (from >= 0 && wayOpen()) return { label: '우물 길', fn: () => openWay(from) }; if (w === WELL && state.p.moons > 0) return { label: '달 뜬 우물물', fn: () => openWay(0) }; }
    if (s.n > 0 && (FIRE_AT.some((o, i) => lit(i) && near(o, tune.jar_r)) || state.enemies.some(e => wettable(e) && near(e, tune.jar_r)))) return { label: '물 끼얹기', fn: pour };
    return null;
  }
  let wayFrom = 0;
  function openWay(from) {
    wayFrom = from; if (!A.SPR.wellway) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); for (const [k, x, y, w, h] of [[INK, 4, 10, 24, 20], ['#8e8a84', 5, 11, 22, 18], ['#b4b0a8', 5, 11, 22, 4], ['#0e1c3a', 8, 13, 16, 7], ['#3a7cc0', 9, 15, 14, 4], ['#d8f0ff', 12, 15, 5, 2], [INK, 5, 1, 3, 12], [INK, 24, 1, 3, 12], ['#a87040', 3, 0, 26, 3]]) { g.fillStyle = k; g.fillRect(x, y, w, h); } A.SPR.wellway = { idle: { c, w: 32, h: 32 } }; }
    openShop({ id: 'wellway', name: '우물 길', kind: 'wellway' });
  }
  const shops = { wellway: { hello: '우물 바닥에서 물 흐르는 소리가 난다. 뚫린 물길을 따라 다른 우물로 나갈 수 있다.', rows: () => state.shop.page === 'moon' ? moonRows() : [...(wayFrom === 0 && state.p.moons > 0 ? [{ name: `달 뜬 우물물 먹이기 ▶ (${state.p.moons})`, desc: `레벨 ${tune.evolve2_lv}이 된 동료를 한 번 더 진화시킨다`, page: 'moon' }] : []), ...(wayOpen() ? WARPS : []).filter((_, i) => i !== wayFrom).map(w => ({ name: `${w.n}의 우물로`, desc: '물길을 따라 내려가 그 우물로 올라온다', cost: travelBlock() ? null : 0, none: `${travelBlock()}.`, buy: () => { state.shop = null; state.mode = 'world'; startTravel(REGION.id, [w.at[0] + 0.5, w.at[1] + 1.9], `${w.n}의 우물`, '차가운 물길을 따라간다'); } }))] } };
  function tick(dt) {
    const s = S(), p = state.p; for (const i in s.out) if (s.out[i] > 0) s.out[i] -= dt;
    s.burn = Math.max(0, s.burn - dt); const Fe = state.feast; if (Fe) { Fe.t -= dt; Fe.sail += dt; if (Fe.t <= 0 || Fe.sail > 30) state.feast = null; }
    if (!p.dead && !(p.roll > 0) && !(p.inv > 0) && !state.travel && s.burn <= 0 && FIRE_AT.some((o, i) => lit(i) && Math.abs(p.x - o.x) < 34 && Math.abs(p.y - o.y) < 26)) { // 불길을 밟으면 조금씩 다친다. 이걸로 쓰러지지는 않는다
      s.burn = tune.fire_tick; const d = Math.min(p.hp - 1, Math.round(pStats().hpMax * tune.fire_hurt)); if (d > 0) { p.hp -= d; p.hurt = 0.25; pop(p.x, p.y - 80, String(d), '#ff9a50', 20); }
      if (!s.say) { s.say = true; toast('꺼지지 않는 불길이다 · 우물에서 물을 길어 끼얹으세요', '#ffb070', 4); } }
    for (const e of state.enemies) { if (e.dead) continue; if (e.blaze === undefined) e.blaze = e.zone === '그을린 뒤뜰' && !e.work; if (e.wet > 0) e.wet -= dt; }
  }
  /** 불붙은 요괴는 칼이 덜 들고, 물에 젖어 멍한 동안은 더 아프다 */
  const hit = e => !e.blaze ? 1 : e.wet > 0 ? (e.stun > 0 ? tune.blaze_soaked : 1) : tune.blaze_guard;

  // ---- 그리기 ----
  const pen = (x, y) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; };
  /** 불길 하나. k 0~1 크기 */
  function flame(x, y, t, k = 1, seed = 0) { if (window.BOARDART && BOARDART.flame(x, y + 3, t, 1.5 * k, seed)) return; // 새 그림 불길 (BOARD-ART-001)
    const q = pen(x, y), r3 = v => Math.round(v / 3) * 3;
    for (let i = -2; i <= 2; i++) { const s = Math.sin(t * 9 + i * 1.9 + seed) * 0.5 + Math.sin(t * 5.3 + i * 3.1 + seed) * 0.5, h = Math.max(9, r3((30 + (2 - Math.abs(i)) * 13 + s * 13) * k)), X = r3(i * 12 * Math.max(0.6, k)) - 6, sw = Math.round(s) * 3;
      q('#b8331a', X - 3, -h + 6, 18, h - 6); q('#f0702a', X, -h + 3, 12, h - 3); q('#e8541e', X + 3 + sw, -h - 6, 6, 12); if (h > 24) { q('#ffb648', X + 3, -r3(h * 0.6), 6, r3(h * 0.55)); if (Math.abs(i) < 2) q('#fff2b0', X + 3, -r3(h * 0.3), 6, r3(h * 0.25)); } }
  }
  function scenery(L, t, seen) {
    const s = S();
    FIRE_AT.forEach((o, i) => { if (!seen(o.x, o.y)) return; const left = s.out[i] > 0 ? s.out[i] : 0; L.push({ y: o.y, d: () => { const q = pen(o.x, o.y); q('#1a1416', -30, -6, 60, 9); if (!left) return flame(o.x, o.y, t, 1, i * 1.7); q('#3a3032', -21, -9, 36, 6); if (left < 5) flame(o.x, o.y, t, 0.35, i); else if (Math.floor(t * 2 + i) % 3 === 0) q('#8a8488', -6, -24 - (Math.floor(t * 8) % 4) * 3, 9, 6); } }); });
    for (const e of state.enemies) if (blazing(e) && e.st !== 'seal' && seen(e.x, e.y)) L.push({ y: e.y + 1, d: () => { ctx.globalAlpha = 0.85; flame(e.x - 18, e.y + 3, t, 0.5, e.hx); flame(e.x + 21, e.y + 6, t + 0.4, 0.42, e.hy); ctx.globalAlpha = 1; } });
    lanterns(L, t); if (window.PALACE_SCENE) window.PALACE_SCENE(L, t, seen);
  }
  function over(cx, cy, t) { for (const o of allWells()) { const w = wellAt(o); if (near(w, 620)) nameTag(o === WELL && window.BOSSX.mirror.ready() ? '우물 · 물속에서 누가 본다' : wayOpen() && WARPS.some(k => k.at === o) ? '우물 · 우물 길' : '우물', w.x, w.y - 84, '#9ce0ff', 14); } } // 우물 이름표
  function lights(Ls, fl) { FIRE_AT.forEach((o, i) => { if (lit(i)) Ls.push([o.x, o.y - 24, 120 * fl(i), [255, 130, 50], 0.6]); }); for (const e of state.enemies) if (blazing(e)) Ls.push([e.x, e.y - 30, 90 * fl(e.hx), [255, 140, 60], 0.5]); }
  function hud() { // 물동이: 남은 물방울
    const s = S(), x = 452, y = ['haul', 'firebreak'].includes(workKind()) ? 136 : 44; box(x - 34, y - 34, 68, 68);
    for (let i = 0; i < tune.jar_max; i++) { const X = Math.round(x + (i - (tune.jar_max - 1) / 2) * 19), on = i < s.n, q = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(X + a, y - 20 + b, w, h); };
      q(INK, -3, -3, 6, 6); q(INK, -6, 3, 12, 6); q(INK, -9, 9, 18, 12); q(INK, -6, 21, 12, 3); q(on ? '#6ac0f8' : '#38406a', -3, 3, 6, 6); q(on ? '#3a94e0' : '#2e3458', -6, 9, 12, 12); if (on) q('#e4f6ff', -6, 9, 3, 6); }
    text(s.n ? '물동이' : '비었다', x, y + 20, 12, s.n ? '#9ce0ff' : UI.dim, 'center', true);
  }

  // 요괴 셋의 버릇과 수치는 foes-palace.js
  const YOKAI = window.PALACE_YOKAI || {}, EVOLVE = window.PALACE_EVOLVE || {};
  // 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 칸 x, 칸 y]
  const M = 'mulgoe', C = 'eocheo', D = 'myodusa', N = 'eoduk', R = 'water', F = 'wisp';
  const PACKS = [
    ...[[[M, N], 50, 20, 48], [[M, M], 50, 37, 42], [[N, M], 50, 15, 39], [[M, M], 50, 45, 52], [[M, N], 51, 18, 28], [[M, M], 51, 35, 27], [[N, M], 51, 9, 22], [[M, M], 51, 20, 10], [[M, N], 52, 32, 14], [[M, M], 52, 45, 10], [[M, N], 52, 40, 14, M], [[N, M], 50, 6, 53]].map(p => ['무너진 궐문', ...p]),
    ...[[[R, M], 53, 57, 26], [[M, M], 53, 56, 36], [[R, R], 53, 70, 36], [[M, R], 53, 82, 36], [[R, M], 54, 66, 14], [[M, M], 54, 78, 11], [[R, M], 54, 86, 13], [[R, R], 54, 70, 6], [[M, R], 55, 94, 22], [[M, M], 55, 95, 34], [[M, R], 55, 84, 6, M], [[R, M], 53, 57, 47]].map(p => ['연못 뜰', ...p]),
    ...[[[C, C, C], 56, 65, 63], [[C, C], 56, 87, 63], [[C, N], 56, 54, 56], [[C, C, C], 56, 76, 74], [[N, C], 56, 53, 80], [[C, C], 57, 64, 84], [[C, C, C], 57, 87, 90], [[C, N], 57, 64, 95], [[C, C, C], 57, 75, 93], [[C, C], 57, 86, 76, C], [[C, C], 57, 95, 85]].map(p => ['빈 전각', ...p]),
    ...[[[D, C], 58, 105, 86], [[D, M], 58, 104, 63], [[C, C, D], 58, 114, 72], [[D, M], 58, 118, 87], [[D, C], 59, 128, 66], [[M, D], 59, 127, 76], [[D, D], 59, 129, 88], [[C, D], 59, 111, 94], [[D, M], 59, 137, 81, D], [[M, D], 59, 124, 95], [[D, C], 58, 114, 63]].map(p => ['바위 뜰', ...p]),
    ...[[[C, F], 60, 115, 52], [[F, F], 60, 127, 53], [[D, C], 60, 107, 40], [[C, C], 60, 128, 41], [[F, D], 60, 137, 48], [[C, F], 61, 115, 32], [[D, F], 61, 130, 30], [[C, C], 61, 138, 36], [[F, C], 61, 104, 26], [[F, C], 61, 141, 24, C], [[F, F], 61, 103, 7], [[D, C], 61, 141, 12]].map(p => ['그을린 뒤뜰', ...p]),
  ].map(([z, mobs, lv, x, y, boss]) => [z, boss || null, mobs, lv, x, y]);
  const QUESTS = [
    { id: 'gate10', title: '궐문 앞의 비린내', lv: 50, text: '무너진 궐문의 요괴를 10마리 물리치세요', kind: 'kill', zone: '무너진 궐문', n: 10, at: [27, 42], xpF: 0.14, gold: 820, potions: 4 },
    { id: 'unclog3', title: '막힌 우물 뚫기', lv: 51, text: '마을 큰 우물에 쌓인 돌을 무너지지 않는 순서로 빼세요', kind: 'unclog', n: 3, at: WORK.unclog, xpF: 0.12, gold: 840, seals: 5 },
    { id: 'mulgoe1', title: '나팔수가 본 것', lv: 52, text: '무너진 궐문에서 물괴 한 마리를 봉인하세요 (비린내가 짙어지면 비켜서세요)', kind: 'seal', target: 'mulgoe', n: 1, at: [37, 42], xpF: 0.14, gold: 860, seals: 6 },
    { id: 'haul3', title: '물동이 나르기', lv: 53, text: '물을 흘리지 않게 날라 연못 뜰의 드므 셋을 채우세요', kind: 'haul', n: 3, at: WORK.haulFrom, xpF: 0.12, gold: 880, potions: 4 },
    { id: 'pond10', title: '연못 뜰 지키기', lv: 54, text: '연못 뜰의 요괴를 10마리 물리치세요', kind: 'kill', zone: '연못 뜰', n: 10, at: [61, 30], xpF: 0.14, gold: 900, gear: 3 },
    { id: 'dip3', title: '두레박 건지기', lv: 55, text: '궐문 우물에서 두레박으로 금팔찌 조각 셋을 건지세요', kind: 'dip', n: 3, at: WORK.dip, xpF: 0.12, gold: 920, seals: 6 },
    { id: 'eocheo1', title: '지붕에서 내려온 인형', lv: 56, text: '빈 전각에서 어처구니 한 마리를 봉인하세요 (맨 앞 대장이 쓰러지면 줄이 흩어져요)', kind: 'seal', target: 'eocheo', n: 1, at: [76, 74], xpF: 0.14, gold: 940, seals: 6 },
    { id: 'roof3', title: '지붕 줄 세우기', lv: 57, text: '흐트러진 잡상을 옛 순서대로 지붕 셋에 줄 세우세요', kind: 'roof', n: 3, at: WORK.roof[0], xpF: 0.12, gold: 960, potions: 4 },
    { id: 'myodusa1', title: '고양이 머리', lv: 58, text: '바위 뜰에서 묘두사 한 마리를 봉인하세요 (바위틈에 물을 부으면 밖으로 나와요)', kind: 'seal', target: 'myodusa', n: 1, at: [114, 72], xpF: 0.14, gold: 980, seals: 6 },
    { id: 'eocheoboss', title: '어처구니 대장', lv: 59, text: '빈 전각의 어처구니 우두머리 물리치기', kind: 'boss', target: 'eocheo', n: 1, at: [86, 76], xpF: 0.16, gold: 1000, gear: 3 },
    { id: 'break3', title: '불길 끊기', lv: 60, text: '번지는 불 앞에 물을 끼얹어 향나무를 세 번 지키세요', kind: 'firebreak', n: 3, at: WORK.tree, xpF: 0.12, gold: 1020, potions: 5, ember: 1 },
    { id: 'scorch12', title: '그을린 뒤뜰', lv: 61, text: '그을린 뒤뜰의 요괴를 12마리 물리치세요 (불붙은 요괴는 물을 끼얹으세요)', kind: 'kill', zone: '그을린 뒤뜰', n: 12, at: [121, 48], xpF: 0.16, gold: 1050, ward: true },
    { id: 'jigwi', title: '불이 된 사람', lv: 62, text: '불탄 탑 터에서 지귀 물리치기 (물이 잘 들어요)', kind: 'raid', boss: 'jigwi', n: 1, at: [122.5, 28], xpF: 0, gold: 0 },
  ];
  const STORY = [
    { npc: 'umulji', title: '우는 탑', hint: '그을린 비단 조각을 주워 늙은 상궁에게 보이세요', goal: { kind: 'bit', n: 3 }, lines: [
      '자네, 그 옛길로 왔나? 여긴 궁이 불타고 버려진 자리야. 우물이 마르지 않아 우리 몇이 눌러앉았지.',
      '요즘 밤마다 북쪽 탑 터에서 누가 우네. 그 소리가 날 때마다 꺼졌던 불이 도로 붙어. 물을 부어도 다음 날이면 또 타.',
      '바람에 그을린 비단이 날려 오더군. 몇 조각 주워서 상궁마마께 보여 드리게. 궁의 물건은 그분이 다 아시네.'] },
    { npc: 'sanggung', title: '그을린 비단', hint: '연못 뜰의 요괴를 물리치고 나팔수 총각에게 가세요', goal: { kind: 'kill', zone: '연못 뜰', n: 8 }, reward: { potions: 4, gold: 760, xpF: 0.12 }, lv: 53, lines: [
      '이 무늬는 임금님의 옷자락입니다. 그날 탑돌이를 나가실 때 입으셨지요.',
      '임금님을 멀리서 한 번 뵙고 마음에 병이 든 사내가 있었습니다. 지귀라는 역졸이었지요. 임금님은 나무라지 않으시고, 탑 앞으로 부르셨어요.',
      '그런데 기다리다 그만 잠이 들었지 뭡니까. 그날 밤 궐문을 지킨 나팔수가 뒷일을 봤다는데, 연못 쪽 요괴 때문에 말을 들으러 갈 수가 없어요.'] },
    { npc: 'napal', title: '나팔이 울리지 않은 밤', hint: '빈 전각의 요괴를 물리치고 늙은 상궁에게 돌아가세요', goal: { kind: 'kill', zone: '빈 전각', n: 8 }, reward: { gear: 3, gold: 820, xpF: 0.12 }, lv: 56, lines: [
      '제 할아버지가 그날 밤의 나팔수였습니다. 임금님은 잠든 사내를 깨우지 않으셨대요. 금팔찌를 벗어 가슴에 얹어 주고 돌아가셨답니다.',
      '깨어난 사내는 팔찌를 안고 울었고, 가슴에서 불이 났습니다. 할아버지는 놀라 나팔을 못 불었어요. 그래서 다들 늦게 깼지요.',
      '팔찌는 누가 주워 궐문 우물에 던졌답니다. 전각의 어처구니들이 길을 막고 있는데, 거기만 지나면 상궁마마의 옛 방에 팔찌를 이을 연장이 있을 거예요.'] },
    { npc: 'sanggung', title: '금팔찌 한 짝', hint: '불탄 탑 터에서 지귀를 물리치세요', goal: { kind: 'boss', key: 'jigwi' }, open: 'lair', lines: [
      '세 조각을 다 이었습니다. 그을음만 닦으니 그날 그대로네요.',
      '그이는 임금님을 원망하는 게 아닙니다. 잠든 자기를 원망하는 거예요. 그 불이 제 몸을 태우고도 꺼지지 않아 궁까지 태웠지요.',
      '불옷을 입고 있을 때는 칼이 들지 않습니다. 탑 곁의 우물에서 물을 길어 끼얹으세요. 가슴의 불이 가라앉으면 이 팔찌를 돌려주세요.',
      '탑 터의 금줄은 제가 풀겠습니다. 매듭을 지은 것도 저였으니까요.'] },
    { npc: 'sanggung', title: '재가 식은 자리', hint: '', goal: null, end: true, feast: true, reward: { gold: 3200, gear: 3, xpF: 0.16, ember: 1 }, lv: 62, lines: [
      '팔찌를 쥐고 웃더라고요? 그럼 됐습니다. 이제 잠에서 깬 거예요.',
      '오늘 밤은 우물가에 등을 띄웁니다. 그이 몫도 하나 접어 두었어요.'] },
  ];
  const ERRANDS = {
    umulji: { name: '우물지기 할아버지', hello: '물맛은 어떤가.', ask: '자네라면 어찌하겠나?', steps: [
      { title: '떠내려간 두레박', lv: 52, lines: ['두레박이 자꾸 없어져. 물괴가 물고 가서 연못 뜰에 버리는 게야.', '4개만 찾아 주게. 줄은 내가 새로 꼬아 두겠네.'],
        goal: { kind: 'sam', n: 4 }, hint: '연못 뜰에서 두레박 4개', done: '이빨 자국이 났구먼. 그래도 물은 안 새. 고맙네.', reward: { gold: 860, xpF: 0.13, potions: 4 } },
      { title: '비린내 나는 손님', lv: 53, lines: ['물괴는 덮칠 때 곧장 뛰어. 비린내가 확 짙어지면 옆으로 비키게.', '3번만 헛물을 켜게 해 보게. 그러면 우물 근처에는 얼씬도 안 할 걸세.'],
        goal: { kind: 'act', k: 'dodge', n: 3 }, hint: '덮치는 물괴를 비켜 3번 헛물 켜게 하기', done: '하하, 여기까지 헐떡이는 소리가 들렸네.', reward: { gold: 880, xpF: 0.13, seals: 5 } },
      { title: '꺼지지 않는 불', lv: 57, lines: ['불은 이겨서 끄는 게 아니라 식혀서 끄는 게야.', '불길을 6군데만 꺼 주게. 다시 붙어도 괜찮아. 그동안 땅이 숨을 쉬니까.'],
        goal: { kind: 'act', k: 'douse', n: 6 }, hint: '물을 끼얹어 불길 6군데 끄기', done: '김이 오르는 걸 봤네. 풀씨가 살아 있으면 좋겠구먼.', reward: { gold: 940, xpF: 0.13 } },
      { title: '우물 바닥의 거울', lv: 60, lines: ['우물을 치다가 청동 거울이 나왔어. 물속에 오래 있어서 그런지 비친 얼굴이 조금 늦게 웃네.', '두고 보기도 그렇고 버리기도 그래. 자네라면 어찌하겠나?'],
        choice: [
          { name: '우물에 도로 넣어 둔다', desc: '보상: 재주 한 점 더, 달 뜬 우물물', reply: '그래, 우물의 것은 우물에. 물맛이 한결 깊어지겠구먼.', reward: { talent: 1, moon: 1, xpF: 0.14 } },
          { name: '녹여서 연장을 만든다', desc: '보상: 좋은 장비 하나, 달 뜬 우물물', reply: '대장장이가 좋아하겠네. 웃는 소리가 나거든 모른 척하게.', reward: { gear: 3, moon: 1, xpF: 0.14 } }] },
    ] },
    sanggung: { name: '늙은 상궁', hello: '발소리가 곧으시네요.', ask: '어떻게 할까요?', steps: [
      { title: '흩어진 은비녀', lv: 56, lines: ['불이 나던 밤에 나인들이 비녀를 떨어뜨리고 달아났어요. 다들 살아서 나갔는지 저는 아직도 모릅니다.', '빈 전각 둘레에서 은비녀 4개만 찾아 주시겠어요?'],
        goal: { kind: 'sam', set: 'hairpins', n: 4 }, hint: '빈 전각에서 은비녀 4개', done: '이건 막내의 것이고, 이건 수라간의 것이네요. 이름을 하나씩 불러 보겠습니다.', reward: { gold: 920, xpF: 0.13, seals: 5 } },
      { title: '줄을 선 인형들', lv: 57, lines: ['어처구니는 지붕에서 불귀신을 쫓던 아이들입니다. 지붕이 무너지니 갈 데가 없어 줄만 서고 있어요.', '줄을 3번만 흩어 주세요. 그래야 제자리를 떠올릴 겁니다.'],
        goal: { kind: 'act', k: 'unline', n: 3 }, hint: '대장을 쓰러뜨려 어처구니 줄을 3번 흩기', done: '몇은 스스로 지붕에 올라갔더군요. 기특하기도 하지.', reward: { gold: 950, xpF: 0.13, potions: 4 } },
      { title: '푸른 연기', lv: 59, lines: ['묘두사의 연기는 본디 사람의 병도 낫게 했답니다. 그래서 궁에서 몰래 밥을 주던 나인도 있었지요.', '지금은 요괴만 고치니 4마리만 바위틈에서 씻어 내 주세요. 물을 부으면 됩니다.'],
        goal: { kind: 'act', k: 'flush', n: 4 }, hint: '바위틈에 물을 부어 묘두사 4번 몰아내기', done: '젖은 고양이처럼 울었다고요? 그 버릇은 그대로네요.', reward: { gold: 980, xpF: 0.14 } },
      { title: '돌려주지 못한 편지', lv: 61, lines: ['그이가 임금님께 올린 편지가 제게 있습니다. 전하지 못했어요. 글씨가 너무 커서 웃다가, 울다가 그만 때를 놓쳤지요.', '이제 이 편지를 어떻게 하면 좋을까요?'],
        choice: [
          { name: '탑 터에서 소리 내어 읽는다', desc: '보상: 재주 한 점 더, 달 뜬 우물물', reply: '그이도 듣고, 임금님도 들으시겠네요. 목이 메면 좀 도와주세요.', reward: { talent: 1, moon: 1, xpF: 0.14 } },
          { name: '등에 접어 띄워 보낸다', desc: '보상: 봉인부 14장, 엽전 1800, 달 뜬 우물물', reply: '글씨가 커서 하늘에서도 보이겠어요. 등을 접을 종이는 넉넉합니다.', reward: { seals: 14, gold: 1800, moon: 1, xpF: 0.14 } }] },
    ] },
  };
  const BOSS = { key: 'jigwi', name: '지귀', type: '불', lv: 62, xpF: 0.18, gold: 4600, at: mv(122.5, 13) }; // 움직임은 boss-jigwi.js
  function drawFind(k, f, t) { // 줍는 것 그림: 그을린 비단, 두레박, 은비녀
    const q = pen(f.x, f.y); shadowAt(f.x, f.y, 36);
    if (k === 'sams') { q(INK, -18, -30, 36, 30); q('#8a5a30', -15, -27, 30, 24); q('#b87a44', -15, -27, 12, 24); q('#4a4e5c', -15, -21, 30, 3); q('#4a4e5c', -15, -9, 30, 3); q(INK, -12, -42, 24, 3); q(INK, -15, -39, 3, 12); q(INK, 12, -39, 3, 12); q('#5a9ad0', -12, -27, 24, 3); }
    else if (k === 'hairpins') { q(INK, -24, -15, 48, 12); q('#b8c4d4', -21, -12, 42, 6); q('#f0f6ff', -21, -12, 42, 3); q(INK, -30, -21, 15, 21); q('#4ab8a0', -27, -18, 9, 15); q('#b0f0e0', -27, -18, 3, 6); }
    else { q(INK, -24, -18, 48, 18); q('#a83a52', -21, -15, 42, 12); q('#e07a8c', -21, -15, 42, 3); q('#2a1a1c', 9, -15, 12, 12); q('#e8722a', 6, -12, 3, 6); q('#f0c060', -12, -9, 12, 3); }
    if (Math.floor(t * 3 + f.x) % 3 === 0) { q('#ffffff', 18, -36, 3, 9); q('#ffffff', 15, -33, 9, 3); }
  }
  // ---- 등 띄우는 밤: 이야기가 끝나면 우물가에서 등을 하늘로 띄운다 ----
  const GUESTS = [
    [{ name: '우물지기 할아버지', kind: 'umulji' }, ['우는 소리가 그쳤어. 물 떨어지는 소리가 이렇게 큰 줄 몰랐구먼.']],
    [{ name: '나팔수 총각', kind: 'napal' }, ['할아버지가 못 분 나팔, 오늘은 제가 불겠습니다. 놀라지 마세요. 크게 붑니다.']],
    [{ name: '늙은 상궁', kind: 'sanggung' }, ['이름을 하나씩 적었습니다. 나인들 이름, 그이 이름, 그리고 이 등에는 사냥꾼님 이름을 적었어요.', '자, 놓으세요. 손을 펴야 올라갑니다.']],
  ];
  function feast() {
    const p = state.p; state.feast = { t: tune.feast_time, sail: 0 }; p.x = 27.4 * 48; p.y = 77.6 * 48; p.face = 1; for (const a of state.allies) { a.x = p.x - 50; a.y = p.y + 16; } sfx.victory();
    const say = i => { if (GUESTS[i]) startTalk(GUESTS[i][0], GUESTS[i][1], () => say(i + 1)); else toast('등이 하나씩 탑 위로 올라간다 · 우는 소리는 다시 나지 않았다', '#ffe080', 5); }; say(0);
  }
  function lanterns(L, t) { // 떠오르는 등
    const F = state.feast; if (!F) return; for (let i = 0; i < 16; i++) { const u = F.sail * 0.09 - i * 0.05; if (u <= 0 || u > 1.6) continue; const x = (22 + i * 137 % 11) * 48 + Math.sin(t * 0.8 + i) * 24, y = (75 + i * 53 % 5) * 48 - u * 620;
      L.push({ y: 99999, d: () => { const q = pen(x, y); q(INK, -18, -45, 36, 42); q('#f0a040', -15, -42, 30, 36); q('#ffe8a0', -9, -36, 18, 27); q('#c8602a', -15, -42, 30, 3); q('#fff8d8', -3, -15, 6, 9); } }); } }

  const SMALLTALK = {
    umulji: ['이 우물은 궁에 불이 났을 때도 마르지 않았어.', '물동이는 세 번 쓰면 바닥이 나. 우물마다 들러서 채우게.'],
    sanggung: ['밤이면 탑 쪽에서 누가 웁니다. 울 때마다 불이 번져요.', '금팔찌 한 짝이 사람 하나를 다 태울 줄은 몰랐지요.'],
    napal: ['나팔은 부는 것보다 참는 게 더 어렵습니다.', '비린내가 나면 뒤를 보세요. 저는 못 봐서 기절했습니다.'],
  };
  const withNpc = o => Object.fromEntries(Object.entries(o).filter(([, v]) => !v.npc || ERRANDS[v.npc])); // 부탁이 있는 사람의 것만 줍는다
  const region = { id: 'palace', town: '우물골', OX: 0, OY: 0, MW: FW, MH: H, ROOM, START: px(START), HOUSES, yard: YARD, BOARD, WELL, TENTS: [], HEALER: px(HEALER), NPCS: NPCS.map(n => ({ ...n, ...px(n.at) })), SIGHTS, HERB_SPOTS: [], BUL_PILES: [], PROPS: [], PACKS, bots: false, view: [27, 74], tallWalls: true, xpCap: 63,
    zoneOf, build, paint, scenery, over, lights, hud, tick, use, hit, feast, shops, drawFind, HAIRPINS, WORK, WELLS, LAIR_WELLS, WARPS, FIRES, water: { S, fill, pour, splash, flame, wayOpen }, cave: (x, y) => x >= W, safe: new Set(['우물골', '옛 궁길', '불탄 탑 터', '불탄 탑 터 어귀', '불탄 탑 터 문']), ropes: [{ x: 122, y: 27 }], BOSS, LAIR, bossKey: 'jigwi', PLAY: window.PLAY_PALACE || {},
    lair: { zone: '불탄 탑 터', open: '불탄 탑 터의 금줄이 풀렸다', chat: '불탄 탑 터의 금줄이 풀렸습니다! 그을린 뒤뜰 북쪽으로 가세요' },
    healer: { name: '쑥탕 솥 · 치유', say: '쑥 달인 물에 몸이 개운해졌다 (동료도 회복, 중급 약재 2개까지 채움)', draw: (x, y, t) => drawKettle(x, y, t, 0) },
    boost: { water: [4, 1.7, 110], eoduk: [2.6, 1.7, 112], wisp: [5, 1.9, 120] }, // 낮은 지역 요괴를 이 지역에 맞게: [체력 배율, 공격 배율, 경험치]
    finds: withNpc({ bits: { name: '그을린 비단 조각', col: '#e07a8c', done: '비단 조각을 다 모았다 · 늙은 상궁에게 보여 주세요' }, sams: { npc: 'umulji', name: '두레박', col: '#e0b070', done: '두레박을 다 찾았다 · 우물지기 할아버지에게 돌아가세요' }, hairpins: { npc: 'sanggung', name: '은비녀', col: '#d8e4f4', done: '은비녀를 다 찾았다 · 늙은 상궁에게 돌아가세요' } }),
    goalAt: { '무너진 궐문': [27, 42, '무너진 궐문'], '연못 뜰': [61, 30, '연못 뜰'], '빈 전각': [76, 59, '빈 전각'], '바위 뜰': [112, 79, '바위 뜰'], '그을린 뒤뜰': [121, 48, '그을린 뒤뜰'], jigwi: [122, 28, '불탄 탑 터'] },
    exits: [{ to: 'jeojat', hit: (x, y) => x < 1.6 && y > 73 && y < 81, at: [127, 80], how: '눈 쌓인 옛길로 나간다', tag: ['저잣거리 가는 길', 3.4, 76] }], dirt: new Set(['우물골']),
    pal: { '무너진 궐문': 'court', '옛 궁길': 'court', '우물골': 'court', '연못 뜰': 'pond', '빈 전각': 'hall', '바위 뜰': 'rockyard', '그을린 뒤뜰': 'scorch', '불탄 탑 터': 'scorch', '불탄 탑 터 어귀': 'scorch', '불탄 탑 터 문': 'scorch' },
    kinds: { '무너진 궐문': [M, N], '연못 뜰': [M, R], '빈 전각': [C, N], '바위 뜰': [D, C, M], '그을린 뒤뜰': [C, F, D] }, zoneLv: { '무너진 궐문': 50, '연못 뜰': 53, '빈 전각': 56, '바위 뜰': 58, '그을린 뒤뜰': 60 },
    box: { '우물골': [2, 56, 50, 97], '옛 궁길': [0, 56, 50, 102], '무너진 궐문': [0, 0, 54, 60], '연못 뜰': [49, 0, 101, 53], '빈 전각': [45, 49, 101, 102], '바위 뜰': [96, 57, 146, 102], '그을린 뒤뜰': [96, 0, 146, 60], '불탄 탑 터': ROOM.out, '불탄 탑 터 어귀': [104, 0, 141, 30], '불탄 탑 터 문': [104, 0, 141, 30] } };
  window.REGION_PALACE = { region, id: 'palace', name: '우물골', lv: [50, 62], w: W, h: H, T, TOWN: YARD.box, LAIR, ROADS, HOUSES, BOARD, WELL, START, EXIT, NPCS, HEALER, SIGHTS, zoneOf, build, YOKAI, EVOLVE, QUESTS, STORY, ERRANDS, BITS, SAMS, WORK, BOSS, POSTS: [], LAIR_POSTS: [], SMALLTALK, PACKS };
})();
