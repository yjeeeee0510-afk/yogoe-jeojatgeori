// PROTOTYPE - NOT FOR PRODUCTION
// 황천나루 (TO100-DEV-001, 레벨 88~100). 땅·사람·무리와 저승꽃·나룻배. 조절 값은 config.js 「황천나루」 묶음에 있다.
// 자리는 모두 이 지역만의 칸 좌표다: 왼쪽 위가 (0, 0), 크기 146×102. 남쪽 끝의 물안개 길로 저잣거리 연못가와 이어진다.
// 갈대 여울(남) → 마을(가운데 아래) · 삼도천(가운데 물줄기) 너머 서천꽃밭(북서) → 검은 벌(북) → 저승 문턱(북동) → 명부 마당
(() => {
  const T = { GRASS: 0, PATH: 1, DIRT: 2, WATER: 3, TREE: 4, WALL: 5, HOUSE: 6, FENCE: 7, STONE: 8, ROCK: 9, BOARD: 11, WELL: 12, TENT: 13, ROPE: 14 }; // index.html의 TL과 같은 번호
  const W = 146, H = 102, OLD = { x0: 108, y0: 3, x1: 137, y1: 25 };
  // 보스 방 (BOSS-ROOM-001): 명부 마당는 지도 동쪽 끝 너머의 큰 방이다. 옛 자리(OLD)는 문 앞 마당으로 남고, 그 안의 문 바위에 난 문으로 들어간다 (boss-room.js)
  const { FW, LAIR, ROOM, mv, zoneOf: roomZone } = BROOM_PLAN.plan(W, OLD, { zone: '명부 마당', gate: '명부 마당 문', yard: '명부 마당 어귀', art: 'dongbang-door', y0: 4 });
  BROOM_PLAN.dress(ROOM, 'dongbang', ['books', 'peach', 'clock', 'staff']); ROOM.look = 'dongbang';
  const inR = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;
  const zoneOf = (x, y) => YARD.inside(x, y) ? '황천나루' : roomZone(x, y) || (y >= 54 ? '갈대 여울' : x < 50 ? '서천꽃밭' : x < 99 ? '검은 벌' : '저승 문턱');

  // 큰길: [x0, y0, x1, y1] 폭 2칸. 물 위를 지나는 칸은 다리가 된다
  const ROADS = [
    [72, 94, 73, 101], [24, 80, 55, 81], [90, 78, 122, 79],  // 저잣거리에서 오는 길, 여울 서쪽과 동쪽
    [24, 30, 25, 81], [72, 30, 73, 65], [121, 26, 122, 79],  // 다리 셋을 건너 북으로
    [24, 30, 122, 31], [40, 12, 41, 30], [84, 12, 85, 30],   // 꽃밭 → 검은 벌 → 저승 문턱
  ];
  const HOUSES = [
    { x: 58, y: 66, w: 5, h: 3, roof: 'straw', name: '사공의 집', art: { roof: 'thatch', wall: 'mud', deco: ['smoke'] } },
    { x: 82, y: 66, w: 5, h: 3, roof: 'tile', name: '대장간', kind: 'forge', art: { roof: 'tile', wall: 'plank', deco: ['open'] } },
    { x: 58, y: 84, w: 5, h: 3, roof: 'straw', name: '꽃감관의 거처', art: { roof: 'gulpi', wall: 'mud', deco: ['herbs'] } },
    { x: 82, y: 84, w: 5, h: 3, roof: 'straw', name: '역참', kind: 'post', art: { roof: 'thatch', wall: 'mud', deco: ['post'] } },
    { x: 64, y: 90, w: 5, h: 3, roof: 'tile', name: '차사 쉼터', art: { roof: 'tile', wall: 'plank', deco: ['gourd'] } },
  ];
  // 마을 터: 강가의 작은 나루 마을. 저승으로 가기 전 하룻밤 묵는 곳
  const YARD = makeTown({ box: [52, 62, 94, 95], land: 'styx', style: 1, houses: HOUSES,
    roads: [{ at: [[72.6, 97], [72.8, 90], [72.4, 80]], w: 1.2 }, { at: [[50, 81], [58, 80.6], [66, 80], [72, 80]], w: 1.2 }, { at: [[73, 60], [73, 66], [72.6, 74], [72.4, 80]], w: 1.2 }, { at: [[72, 80], [80, 79], [88, 78.8], [96, 79]], w: 1.2 }, { at: [[72, 79], [78, 74], [83, 70.6]], w: 0.9 }, { at: [[73, 80], [79, 84], [84, 88.6]], w: 0.9 }, { at: [[70, 80], [65, 85], [61, 88.6]], w: 0.9 }, { at: [[70, 78], [65, 73], [61, 70.8]], w: 0.9 }],
    dirt: [[72.5, 79, 6.6, 4.2], [60.6, 70.6, 4, 1.7], [84.6, 71, 4, 1.7], [60.6, 88.8, 4, 1.6], [84.6, 88.8, 4, 1.6], [68, 94, 4, 1.2]],
    yards: [[2, 'brush', [55, 82, 66, 90], [[62, 90], [63, 90]]]],
    open: [[0, [57, 69, 65, 73]], [1, [80, 69, 89, 73]], [3, [80, 87, 89, 90]], [4, [63, 93, 72, 95]]],
    walls: [],
    marks: [['lantern', 0, 70.4, 64.6, 0.4, 0.3], ['lantern', 0, 75.6, 64.6, 0.4, 0.3], ['lantern', 0, 77.4, 82, 0.4, 0.3], ['lantern', 0, 70, 92, 0.4, 0.3], ['cairn', 0, 55.4, 78.4, 1.6, 0.6], ['cairn', 0, 91.4, 76.4, 1.6, 0.6]],
    props: [['jars3', 57, 71, 1.6, 0.4], ['wood', 80.8, 70, 0.9, 0.3], ['jars2', 56.8, 88.6, 1.1, 0.4], ['horse', 89, 88.4, 1.5, 0.35], ['trough', 89.4, 90, 1.2, 0.3], ['bench', 66.4, 75.2, 1, 0.3]],
    grove: ['songpine', 'fir'], thick: (x, y) => x > 89 || x < 55 || y > 92 ? 0.2 : 0.04, clear: [[77, 81], [72, 76], [67, 76], [73, 82], [62, 73], [83, 73], [62, 91], [83, 91], [69, 75], [73, 94]] });
  const BOARD = [77, 81], WELL = [66, 77], START = [72.5, 90], EXIT = { at: [72.8, 99], to: '저잣거리' };
  // kind는 새 그림이 오기 전까지 세워 둘 임시 그림이다
  const NPCS = [
    { id: 'gangnim', name: '강림차사', kind: 'gangnim', at: [67.6, 80.4], face: 1 },
    { id: 'kkot', polite: true, name: '꽃감관 할락궁이', kind: 'hallakgungi', at: [61.6, 89], face: 1 },
    { id: 'baetsagong', name: '뱃사공', kind: 'hwangsagong', at: [76.2, 66.8], face: -1 },
    { id: 'smith', name: '대장장이', kind: 'smith', at: [84.4, 71], face: -1 },
    { id: 'post', name: '역참 포졸', kind: 'pojol', at: [84.6, 89], face: -1 },
  ];
  const HEALER = [67.2, 84];
  const SIGHTS = [
    { n: '짐 내려놓는 바위', x: 62, y: 98, k: 'cairn' }, { n: '이름 적힌 갈대', x: 38, y: 92, k: 'pond' }, { n: '돌아보는 언덕', x: 12, y: 74, k: 'cairn' }, { n: '흰 강아지 샘', x: 38, y: 70, k: 'pond' }, { n: '빈 배 매던 자리', x: 10, y: 92, k: 'ruin' },
    { n: '노잣돈 돌무지', x: 104, y: 88, k: 'cairn' }, { n: '물 건너는 징검돌', x: 134, y: 70, k: 'pond' }, { n: '옛 주막 터', x: 132, y: 92, k: 'ruin' }, { n: '등불 걸던 버드나무', x: 106, y: 68, k: 'cairn' },
    { n: '꽃 심던 오두막 터', x: 12, y: 22, k: 'ruin' }, { n: '아기 물 주던 샘', x: 34, y: 20, k: 'pond' }, { n: '세 갈래 꽃길 돌', x: 12, y: 42, k: 'cairn' }, { n: '울음꽃 언덕', x: 42, y: 42, k: 'cairn' },
    { n: '이름 없는 돌탑', x: 62, y: 40, k: 'cairn' }, { n: '마른 우물 터', x: 62, y: 14, k: 'ruin' }, { n: '재가 쌓인 웅덩이', x: 92, y: 22, k: 'pond' }, { n: '까마귀 앉던 바위', x: 90, y: 44, k: 'cairn' },
    { n: '열 번 묻는 문', x: 112, y: 38, k: 'ruin' }, { n: '저울 놓던 돌', x: 134, y: 32, k: 'cairn' }, { n: '거울 못', x: 136, y: 44, k: 'pond' },
  ];
  // ---- 저승꽃: 꺾으면 잠깐 힘이 된다. 한동안 지나면 다시 핀다. 종류: laugh 웃음꽃 · fight 싸움꽃 · heal 살살이꽃 ----
  const FLOWERS = [['laugh', 34, 84], ['heal', 18, 68], ['fight', 44, 76], ['laugh', 112, 74], ['fight', 128, 82], ['heal', 100, 92],
    ['laugh', 20, 36], ['fight', 32, 12], ['heal', 44, 34], ['laugh', 14, 14], ['laugh', 58, 34], ['fight', 78, 20], ['heal', 88, 36], ['laugh', 68, 22], ['fight', 116, 44], ['heal', 128, 38], ['laugh', 104, 20], ['fight', 140, 26]];
  const KIND = { laugh: { name: '웃음꽃', col: '#ffe070', deep: '#c89020' }, fight: { name: '싸움꽃', col: '#ff7a6a', deep: '#a82838' }, heal: { name: '살살이꽃', col: '#c8f0ff', deep: '#5a90d0' } };
  // ---- 나룻배: 연등을 켠 뒤 나루 사이를 배로 다닌다 ----
  const DOCKS = [{ n: '마을', at: [78, 58] }, { n: '갈대 여울 서쪽', at: [16, 58] }, { n: '갈대 여울 동쪽', at: [110, 58] }, { n: '서천꽃밭', at: [34, 49] }, { n: '검은 벌', at: [82, 49] }, { n: '저승 문턱', at: [127, 49] }];
  const river = x => 53.6 + Math.sin(x * 0.13) * 1.2, brook = y => 99 + Math.sin(y * 0.22) * 1.1; // 삼도천과 북쪽에서 흘러드는 물줄기

  const WORK = {
    lotus: [[17, 60], [111, 60], [35, 48]],                      // 꺼진 연등: 나루 바로 곁
    pairs: [[14, 34], [36, 38], [28, 16]],                       // 씨앗을 고를 꽃자리
    souls: [66, 34],                                             // 길 잃은 넋이 모인 자리
    skip: [[56, 48], [94, 48], [78, 47]],                        // 물수제비 자리 (북쪽 강가)
    scale: [118, 34],                                            // 마음의 저울
  };
  const WORK_AT = Object.values(WORK).flatMap(v => typeof v[0] === 'number' ? [v] : v);
  const BITS = [[44, 86], [98, 84], [30, 74], [116, 90], [80, 98]];               // 찢어진 적패지
  const SAMS = [[10, 66], [28, 90], [46, 94], [116, 66], [138, 80], [124, 92]];   // 나그네의 짚신
  const FEATHERS = [[8, 30], [20, 8], [46, 22], [16, 48], [44, 8], [34, 44]];     // 꽃씨 주머니

  const HEDGE = [[49, 2, 50, 51]], GAPS = [[49, 28, 50, 33], [49, 10, 50, 13], [49, 44, 50, 47]]; // 꽃밭과 검은 벌 사이의 돌담: [x0, y0, x1, y1]

  function build(G, hash) { // 칸 지도 G(W×H)를 채운다
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < FW && y < H) G[y * FW + x] = c; }, get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.TREE : G[y * FW + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x > W - 3 || y > H - 3) set(x, y, T.TREE);
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const a = Math.abs(y - river(x)), b = y < 53 ? Math.abs(x - brook(y)) : 9; if (a < 2.5 || b < 1.7) set(x, y, T.WATER); else if (a < 3.4 || b < 2.5) set(x, y, T.STONE); }
    for (const [a, b, c, d] of HEDGE) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if (get(x, y) !== T.WATER && !GAPS.some(g => x >= g[0] && x <= g[2] && y >= g[1] && y <= g[3])) set(x, y, T.ROCK);
    for (let y = 12; y <= 13; y++) for (let x = 96; x <= 102; x++) set(x, y, T.STONE); // 물줄기의 징검돌
    for (let y = OLD.y0; y <= OLD.y1; y++) for (let x = OLD.x0; x <= OLD.x1; x++) { const dx = (x - 122.5) / 14.2, dy = (y - 14) / 10.8; set(x, y, dx ** 4 + dy ** 4 < 0.95 ? T.STONE : T.ROCK); } // 명부 마당
    for (const [a, b, c, d] of ROADS) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if (!inR(OLD, x, y)) set(x, y, T.PATH);
    for (let x = 121; x <= 122; x++) { set(x, 25, T.ROPE); set(x, 24, T.STONE); }
    BROOM.carve(set, ROOM, H, T); BROOM.rock(set, ROOM, T);
    YARD.place(set);
    for (const h of HOUSES) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) set(x, y, T.HOUSE);
    set(BOARD[0], BOARD[1], T.BOARD); set(WELL[0], WELL[1], T.WELL);
    for (const S of SIGHTS) for (let y = S.y - 4; y <= S.y + 4; y++) for (let x = S.x - 4; x <= S.x + 4; x++) {
      const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy * 1.2); if ([T.PATH, T.HOUSE, T.WATER, T.TREE].includes(get(x, y)) || YARD.inside(x, y)) continue;
      if (S.k === 'cairn') { if (d >= 2.2 && d < 3 && !(dy > 0 && Math.abs(dx) <= 1)) set(x, y, T.ROCK); else if (d < 1.6) set(x, y, T.STONE); }
      else if (S.k === 'pond') { if ((dx / 2.6) ** 2 + (dy / 1.8) ** 2 < 1) set(x, y, T.WATER); }
      else if (S.k === 'ruin') { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 2) set(x, y, (Math.abs(dx) === 3 || Math.abs(dy) === 2) && hash(x, y + 9) < 0.7 && !(dy === 2 && Math.abs(dx) <= 1) ? T.ROCK : T.STONE); }
    }
    for (const D of DOCKS) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (get(D.at[0] + a, D.at[1] + b) !== T.PATH) set(D.at[0] + a, D.at[1] + b, T.STONE); // 나루터
    const clear = [...PACKS.map(p => [p[4], p[5]]), ...WORK_AT, ...BITS, ...SAMS, ...FEATHERS, ...FLOWERS.map(f => [f[1], f[2]]), ...DOCKS.map(d => d.at), ...SIGHTS.flatMap(S => [[S.x, S.y], [S.x - 3, S.y - 3], [S.x + 3, S.y - 3], [S.x - 3, S.y + 3], [S.x + 3, S.y + 3]])];
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      if (get(x, y) !== T.GRASS || YARD.inside(x, y) || inR(OLD, x, y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => [T.PATH, T.HOUSE].includes(get(x + dx, y + dy))) || clear.some(([a, b]) => Math.abs(a - x) <= 2 && Math.abs(b - y) <= 2)) continue;
      const h = hash(x + 900, y + 700), [tree, rock] = { '갈대 여울': [0.05, 0.015], '서천꽃밭': [0.035, 0.015], '검은 벌': [0.05, 0.07], '저승 문턱': [0.03, 0.08] }[zoneOf(x, y)] || [0, 0];
      if (h < tree) set(x, y, T.TREE); else if (h < tree + rock) set(x, y, T.ROCK);
    }
    return G;
  }
  function paint(f, LP, hash, at) { // 구운 바닥 위에 더 그리는 것 (지도를 만들 때 한 번)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x * LP, Y = y * LP, c = at(x, y), z = zoneOf(x, y); if (YARD.inside(x, y) || c === T.WATER) continue;
      if (c === T.PATH && (Math.abs(y - river(x)) < 2.6 || (y < 53 && Math.abs(x - brook(y)) < 1.8))) { const v = Math.abs(y - river(x)) < 2.6; f('#6e4c34', X, Y, LP, LP); for (let k = 0; k < LP; k += 5) v ? f('#a87850', X, Y + k, LP, 4) : f('#a87850', X + k, Y, 4, LP); f('#d0a070', X, Y, v ? LP : 2, v ? 1 : LP); continue; } // 널다리
      if (z === '갈대 여울' && c === T.GRASS && hash(x + 17, y + 71) < 0.3) for (let k = 0; k < 4; k++) { const a = X + 2 + k * 3, b = Y + 3 + Math.floor(hash(x + k, y) * 5); f('#4a5a58', a, b, 1, 10); f('#c8c0a8', a, b - 3, 2, 4); } // 갈대
      if (z === '서천꽃밭' && c === T.GRASS && hash(x + 41, y + 9) < 0.42) for (let k = 0; k < 3; k++) { const a = X + 1 + Math.floor(hash(x + k, y + 5) * 11), b = Y + 2 + Math.floor(hash(x, y + k * 7) * 10); f('#2e4a44', a + 1, b + 3, 1, 3); f(['#f0a0c0', '#c8b0ff', '#ffe49a', '#ffffff', '#8ad0f0'][Math.floor(hash(x + k * 3, y + 2) * 5)], a, b, 3, 3); f('#fff8d8', a + 1, b + 1, 1, 1); }
      if (z === '검은 벌' && c === T.GRASS && hash(x + 3, y + 31) < 0.16) { f('#14121c', X + 3, Y + 9, 9, 2); f('#5c5470', X + 4, Y + 7, 6, 2); }
      if (z === '저승 문턱' && c === T.GRASS && hash(x + 23, y + 7) < 0.1) { f('#e8e0f0', X + 5, Y + 8, 4, 2); f('#a898c0', X + 5, Y + 10, 4, 1); }
      if (z === '명부 마당' && c === T.STONE) { f((x + y) % 2 ? '#3a3450' : '#443c5c', X, Y, LP, LP); f('#5c5278', X, Y, LP, 1); f('#28223a', X, Y + LP - 1, LP, 1); if (hash(x, y + 5) < 0.1) f('#c8b050', X + 6, Y + 6, 4, 4); }
    }
  }

  // ---- 저승꽃과 나룻배 --------------------------------------------------------------------------------
  const px = ([x, y]) => ({ x: x * 48, y: y * 48 }), mid = ([x, y]) => ({ x: (x + 0.5) * 48, y: (y + 0.5) * 48 }), flowerAt = o => mid([o[1], o[2]]);
  const S = () => (state.petal && state.petal.of === state.p ? state.petal : (state.petal = { of: state.p, rest: {}, fight: 0 })); // 저장하지 않는다. rest: 다시 피기까지 남은 초, fight: 싸움꽃 힘이 남은 초
  const near = (o, r) => Math.hypot(state.p.x - o.x, state.p.y - o.y) < r;
  /** 뱃길이 열렸나: 꺼진 연등 셋을 켠 뒤 */
  const wayOpen = () => { const i = QUESTS.findIndex(q => q.kind === 'lotus'); return i < 0 || prog().q > i; };
  /** 꽃을 꺾는다. 웃음꽃은 둘레의 요괴를 웃게 하고, 싸움꽃은 힘을 돋우고, 살살이꽃은 상처를 아물게 한다 */
  function pick(n) {
    const s = S(), F = FLOWERS[n], K = KIND[F[0]], o = flowerAt(F), p = state.p; s.rest[n] = tune.petal_rest; sfx.heal(); burst(o.x, o.y - 24, K.col, 34, 260); state.fx.push({ k: 'ring', x: p.x, y: p.y - 30, r: F[0] === 'laugh' ? tune.laugh_r : 110, col: F[0] === 'heal' ? [200, 240, 255] : F[0] === 'fight' ? [255, 130, 110] : [255, 230, 120], t: 0, life: 0.6 });
    if (F[0] === 'laugh') { let k = 0; for (const e of state.enemies) if (!e.dead && e.st !== 'seal' && dist(e, p) < tune.laugh_r) { e.stun = Math.max(e.stun || 0, tune.laugh_t); e.laugh = tune.laugh_t; e.tele = null; state.tele = state.tele.filter(t => t.src !== e); pop(e.x, e.y - 100, '깔깔깔!', '#ffe070', 20); k++; errandEvent('laugh'); } if (!k) pop(p.x, p.y - 110, '웃을 요괴가 없다', '#e8d8a0', 18); }
    else if (F[0] === 'fight') { s.fight = tune.fight_t; pop(p.x, p.y - 110, `주는 피해 +${Math.round(tune.fight_up * 100)}%`, '#ff9a8a', 20); }
    else { p.hp = Math.min(pStats().hpMax, p.hp + Math.round(pStats().hpMax * tune.heal_up)); for (const a of state.allies) if (!a.down) a.hp = Math.min(allyStats(a.m).hpMax, a.hp + Math.round(allyStats(a.m).hpMax * tune.heal_up)); pop(p.x, p.y - 110, '상처가 아물었다', '#c8f0ff', 20); }
    errandEvent('petal'); events.push({ t: 'petal', k: F[0] }); s.told = s.told || {}; if (!s.told[F[0]]) { s.told[F[0]] = true; toast({ laugh: '웃음꽃 · 가까운 요괴가 웃느라 움직이지 못한다', fight: '싸움꽃 · 잠깐 동안 주는 피해가 커진다', heal: '살살이꽃 · 나와 동료의 상처가 아문다' }[F[0]], K.col, 4); }
  }
  let wayFrom = 0;
  function use() {
    const n = FLOWERS.findIndex((o, i) => !(S().rest[i] > 0) && near(flowerAt(o), 80)); if (n >= 0) return { label: `${KIND[FLOWERS[n][0]].name} 꺾기`, fn: () => pick(n) };
    const w = DOCKS.findIndex(o => near(mid(o.at), 84)); return w < 0 ? null : wayOpen() ? { label: '나룻배', fn: () => openWay(w) } : { label: '빈 나룻배', fn: () => toast('물안개가 짙어 배가 못 뜬다 · 꺼진 연등 셋을 켜면 다닐 수 있다', '#d8d0ff', 3) };
  }
  function openWay(from) {
    wayFrom = from; if (!A.SPR.ferryway) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); for (const [k, x, y, w, h] of [[INK, 2, 17, 28, 9], ['#8a5a38', 3, 18, 26, 6], ['#c89060', 3, 18, 26, 2], [INK, 20, 2, 3, 16], ['#f0c060', 16, 5, 6, 8], ['#fff0b0', 17, 6, 3, 5], ['#6a78b8', 0, 26, 32, 4], ['#a8b8f0', 4, 27, 10, 1]]) { g.fillStyle = k; g.fillRect(x, y, w, h); } A.SPR.ferryway = { idle: { c, w: 32, h: 32 } }; }
    openShop({ id: 'ferryway', name: '나룻배', kind: 'ferryway' });
  }
  const shops = { ferryway: { hello: '연등이 뱃길을 비춘다. 노잣돈은 받지 않는다.', rows: () => (wayOpen() ? DOCKS : []).filter((_, i) => i !== wayFrom).map(w => ({ name: `${w.n} 나루로`, desc: '안개 낀 강을 배로 건넌다', cost: travelBlock() ? null : 0, none: `${travelBlock()}.`, buy: () => { state.shop = null; state.mode = 'world'; startTravel(REGION.id, [w.at[0] + 0.5, w.at[1] + 0.5], `${w.n} 나루`, '물소리만 들린다'); } })) } };
  function tick(dt) {
    const s = S(); for (const n in s.rest) if (s.rest[n] > 0) s.rest[n] -= dt; if (s.fight > 0) s.fight -= dt; for (const e of state.enemies) if (e.laugh > 0) e.laugh -= dt;
    if (!s.say && !state.raid && FLOWERS.some(o => near(flowerAt(o), 260))) { s.say = true; toast('저승꽃이 피어 있다 · 꺾으면 잠깐 힘이 된다', '#f0d8ff', 4); }
  }
  /** 웃고 있는 요괴는 더 아프고, 싸움꽃을 꺾은 동안은 우리 편이 더 세다 */
  const hit = (e, att) => (e.laugh > 0 ? tune.laugh_weak : 1) * (S().fight > 0 && (att === state.p || (att && att.m)) ? 1 + tune.fight_up : 1);

  // ---- 그리기 ----
  const pen = (x, y) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; };
  /** 저승꽃 한 송이. up이 1이면 활짝, 0이면 새싹 */
  function flower(x, y, t, k, up) {
    const q = pen(x, y), K = KIND[k], s = Math.round(Math.sin(t * 1.6 + x) * 1.2) * 3; shadowAt(x, y, 34); q('#2e5a48', -15, -9, 12, 6); q('#4a8a68', 3, -12, 12, 6);
    if (up < 1) { q('#2e5a48', 0, -15, 3, 15); q(K.deep, -3, -21, 9, 6); return; }
    q('#2e5a48', s, -36, 3, 36); q(INK, s - 21, -63, 45, 33); q(INK, s - 12, -72, 27, 51); q(K.deep, s - 18, -60, 39, 27); q(K.deep, s - 9, -69, 21, 45); q(K.col, s - 18, -60, 15, 12); q(K.col, s + 6, -60, 15, 12); q(K.col, s - 9, -69, 21, 15); q(K.col, s - 6, -36, 15, 9); q('#fff8d8', s - 3, -51, 9, 9);
    if (Math.floor(t * 2 + x) % 4 === 0) q('#ffffff', s + 18, -75, 3, 9);
  }
  function dock(x, y, t, on) { const q = pen(x, y), b = Math.round(Math.sin(t * 1.4 + x)) * 3; q(INK, -45, -9, 90, 21); q('#6e4c34', -42, -6, 84, 15); for (let i = 0; i < 7; i++) q('#a87850', -42 + i * 12, -6, 9, 12); q(INK, 33, -84, 9, 90); q('#8a6038', 36, -81, 3, 84); q(INK, 21, -84 + b, 27, 33); q(on ? '#f0a040' : '#5c5468', 24, -81 + b, 21, 27); if (on) q('#fff0b0', 30, -75 + b, 9, 15); }
  const lit = i => wayOpen() || [1, 2, 3].indexOf(i) >= 0 && prog().qd && quest() && quest().kind === 'lotus' && prog().qd[i - 1];
  function scenery(L, t, seen) {
    FLOWERS.forEach((o, n) => { const a = flowerAt(o); if (seen(a.x, a.y)) L.push({ y: a.y, d: () => flower(a.x, a.y, t, o[0], S().rest[n] > 0 ? 0 : 1) }); });
    DOCKS.forEach((o, i) => { const a = mid(o.at); if (seen(a.x, a.y)) L.push({ y: a.y - 20, d: () => dock(a.x, a.y, t, lit(i)) }); });
  }
  function over(cx, cy, t) { // 강 위로 낮은 물안개가 흐른다
    const P = window.REGION_GUREUM.region.cloud.puff(), s = S(), p = state.p; ctx.imageSmoothingEnabled = false;
    if (!state.raid) for (let i = 0; i < 24; i++) { const X = ((i * 6.4 + t * 0.12) % 146), x = X * 48, y = river(X) * 48 + Math.sin(i * 2.3) * 60; if (Math.abs(x - cx - W0 / 2) > W0 / 2 + 180 || Math.abs(y - cy - H0 / 2) > H0 / 2 + 120) continue; ctx.globalAlpha = tune.styx_mist * Math.min(1, 0.4 + Math.hypot(x - p.x, y - p.y) / 420); ctx.drawImage(P, Math.round((x - 150) / 3) * 3, Math.round((y - 84) / 3) * 3, 300, 168); }
    ctx.globalAlpha = 1; FLOWERS.forEach((o, n) => { const a = flowerAt(o); if (near(a, 460)) nameTag(s.rest[n] > 0 ? `${Math.ceil(s.rest[n])}초 뒤 피어요` : KIND[o[0]].name, a.x, a.y - (s.rest[n] > 0 ? 40 : 88), s.rest[n] > 0 ? UI.dim : KIND[o[0]].col, 14); });
    DOCKS.forEach(o => { const a = mid(o.at); if (near(a, 520)) nameTag(`${o.n} 나루`, a.x, a.y - 100, '#d8d0ff', 14); });
    if (s.fight > 0) { const q = pen(p.x, p.y); for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; q('#ff7a6a', Math.round(Math.cos(a) * 10) * 3, -48 + Math.round(Math.sin(a) * 4) * 3, 6, 6); } bar(p.x - 24, p.y + 10, 48, 5, s.fight / tune.fight_t, null, '#ff7a6a'); }
  }
  function lights(Ls, fl) { const s = S(); FLOWERS.forEach((o, n) => { if (!(s.rest[n] > 0)) { const a = flowerAt(o); Ls.push([a.x, a.y - 40, 90 * fl(n), o[0] === 'heal' ? [170, 220, 255] : o[0] === 'fight' ? [255, 130, 110] : [255, 224, 120], 0.4]); } }); DOCKS.forEach((o, i) => { if (lit(i)) { const a = mid(o.at); Ls.push([a.x + 34, a.y - 60, 150 * fl(i), [255, 190, 100], 0.5]); } }); }

  const YOKAI = window.HWANGCHEON_YOKAI || {}, EVOLVE = window.HWANGCHEON_EVOLVE || {};
  // 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 칸 x, 칸 y]
  const G = 'gaekgwi', C = 'kkamagwi', N = 'nachal', D = 'dueok', K = 'changgwi', R = 'inmyeon';
  const PACKS = [
    ...[[[G, G], 88, 34, 88], [[G, K], 88, 14, 80], [[G, G], 88, 40, 64], [[K, G], 88, 20, 94], [[G, G], 89, 46, 70], [[G, K], 89, 8, 60], [[G, G], 89, 100, 72], [[K, G], 89, 112, 84], [[G, G], 90, 128, 74], [[G, G], 90, 114, 96, G], [[G, K], 90, 138, 86], [[K, G], 90, 134, 62], [[G, G], 90, 30, 62], [[G, K], 91, 104, 62]].map(p => ['갈대 여울', ...p]),
    ...[[[C, R], 91, 30, 36], [[C, C], 91, 18, 28], [[R, C], 91, 8, 38], [[C, C], 92, 46, 28], [[G, C], 92, 32, 26], [[C, C], 92, 10, 10], [[C, R], 92, 24, 14], [[C, C], 93, 44, 14], [[R, C], 93, 38, 48], [[C, G], 93, 8, 48], [[C, C], 93, 36, 6, C]].map(p => ['서천꽃밭', ...p]),
    ...[[[N, C], 94, 58, 26], [[N, D], 94, 66, 46], [[C, N], 94, 78, 36], [[N, N], 95, 56, 6], [[D, N], 95, 72, 8], [[N, C], 95, 80, 14], [[N, N], 95, 92, 34], [[G, N], 96, 92, 10], [[N, D], 96, 68, 18], [[N, N], 96, 54, 46], [[N, N], 96, 76, 26, N]].map(p => ['검은 벌', ...p]),
    ...[[[N, G], 97, 106, 28], [[C, N], 97, 116, 48], [[G, G], 97, 130, 28], [[N, N], 98, 106, 44], [[C, C], 98, 140, 36], [[N, C], 98, 128, 44], [[G, N], 98, 104, 8], [[N, N], 99, 141, 20], [[C, N], 99, 104, 48], [[N, G], 99, 141, 10], [[N, C], 99, 141, 48, N]].map(p => ['저승 문턱', ...p]),
  ].map(([z, mobs, lv, x, y, boss]) => [z, boss || null, mobs, lv, x, y]);
  const QUESTS = [
    { id: 'reed10', title: '갈대 속의 손님', lv: 88, text: '갈대 여울의 요괴를 10마리 물리치세요', kind: 'kill', zone: '갈대 여울', n: 10, at: [34, 82], xpF: 0.14, gold: 2600, potions: 5 },
    { id: 'lotus3', title: '꺼진 연등', lv: 89, text: '나루 세 곳의 꺼진 연등을 모두 켜세요 (켜면 배가 다녀요)', kind: 'lotus', n: 3, at: WORK.lotus[0], xpF: 0.12, gold: 2640, seals: 8 },
    { id: 'gaekgwi1', title: '길 잃은 손님', lv: 90, text: '갈대 여울에서 객귀 하나를 봉인하세요 (둘 사이의 넋줄은 축지로 끊으세요)', kind: 'seal', target: 'gaekgwi', n: 1, at: [40, 66], xpF: 0.14, gold: 2680, seals: 8 },
    { id: 'pairs3', title: '꽃씨 짝 맞추기', lv: 91, text: '서천꽃밭 꽃자리 세 곳에서 꽃씨의 짝을 맞추세요', kind: 'pairs', n: 3, at: WORK.pairs[0], xpF: 0.12, gold: 2720, potions: 5 },
    { id: 'garden10', title: '꽃밭의 까마귀', lv: 92, text: '서천꽃밭의 요괴를 10마리 물리치세요', kind: 'kill', zone: '서천꽃밭', n: 10, at: [28, 36], xpF: 0.14, gold: 2760, gear: 3 },
    { id: 'kkama1', title: '이름을 나르는 새', lv: 93, text: '저승 까마귀 하나를 봉인하세요 (이름표가 붙으면 요괴 곁으로 달려가세요)', kind: 'seal', target: 'kkamagwi', n: 1, at: [20, 26], xpF: 0.14, gold: 2800, seals: 9 },
    { id: 'souls3', title: '길 잃은 넋', lv: 94, text: '흰 강아지와 함께 길 잃은 넋을 세 번 이끄세요', kind: 'souls', n: 3, at: WORK.souls, xpF: 0.12, gold: 2850, potions: 5 },
    { id: 'black10', title: '검은 벌 건너기', lv: 95, text: '검은 벌의 요괴를 10마리 물리치세요', kind: 'kill', zone: '검은 벌', n: 10, at: [74, 34], xpF: 0.14, gold: 2900, gear: 3 },
    { id: 'nachal1', title: '창을 든 문지기', lv: 96, text: '우두나찰 하나를 봉인하세요 (창을 비키면 땅에 박혀요)', kind: 'seal', target: 'nachal', n: 1, at: [66, 42], xpF: 0.14, gold: 2950, seals: 9 },
    { id: 'skip3', title: '강 건너 전하는 돌', lv: 96, text: '검은 벌 강가 세 곳에서 물수제비로 강을 건너게 하세요', kind: 'skip', n: 3, at: WORK.skip[2], xpF: 0.12, gold: 3000, potions: 5 },
    { id: 'nachalboss', title: '문턱의 우두머리', lv: 97, text: '저승 문턱의 우두나찰 우두머리 물리치기', kind: 'boss', target: 'nachal', n: 1, at: [139, 47], xpF: 0.16, gold: 3060, gear: 3 },
    { id: 'scale3', title: '마음의 저울', lv: 98, text: '저승 문턱의 저울을 세 번 똑바로 맞추세요', kind: 'scale', n: 3, at: WORK.scale, xpF: 0.12, gold: 3120, seals: 10, ember: 1 },
    { id: 'gate12', title: '문턱 지키기', lv: 99, text: '저승 문턱의 요괴를 12마리 물리치세요', kind: 'kill', zone: '저승 문턱', n: 12, at: [120, 34], xpF: 0.16, gold: 3200, ward: true },
    { id: 'dongbang', title: '삼천갑자의 밤', lv: 100, text: '명부 마당에서 동방삭 물리치기 (사라지면 숯을 씻으세요)', kind: 'raid', boss: 'dongbang', n: 1, at: [122, 27.6], xpF: 0, gold: 0 },
  ];
  const STORY = [
    { npc: 'gangnim', title: '산 사람이 왔다', hint: '갈대 여울에서 찢어진 적패지를 주워 꽃감관에게 보이세요', goal: { kind: 'bit', n: 3 }, lines: [
      '멈춰라. …숨을 쉬는군. 산 사람이 제 발로 황천나루에 온 건 처음 본다. 나는 강림이다. 이름 적힌 이를 데려오는 게 일이지.',
      '그런데 요즘은 할 일이 없다. 명부의 이름이 하나씩 먹으로 덮이고 있어. 까마귀에게 맡긴 적패지는 찢어진 채 떨어져 있고.',
      '여울에 흩어진 적패지를 주워 꽃감관에게 보여 주게. 저승에서 글씨를 가장 잘 읽는 이다.'] },
    { npc: 'kkot', title: '지지 않는 꽃', hint: '서천꽃밭의 요괴를 물리치고 뱃사공에게 가세요', goal: { kind: 'kill', zone: '서천꽃밭', n: 8 }, reward: { potions: 6, gold: 2700, xpF: 0.12 }, lv: 92, lines: [
      '어서 오세요. 저는 할락궁이, 이 꽃밭을 돌봅니다. 꽃 한 송이가 사람 하나의 숨이지요. 그런데 며칠째 꽃이 지지 않습니다.',
      '좋은 일 같지요? 지지 않으면 새 꽃이 필 자리가 없습니다. 아기들이 태어날 차례를 기다리며 줄을 서 있어요.',
      '이 적패지, 글씨 위에 밤이 덧칠되어 있군요. 달 없는 그 밤을 갈아 만든 먹입니다. 뱃사공이 수상한 손님을 태웠다던데, 꽃밭을 지나 물어봐 주시겠어요?'] },
    { npc: 'baetsagong', title: '노잣돈 없는 손님', hint: '검은 벌의 요괴를 물리치고 강림차사에게 돌아가세요', goal: { kind: 'kill', zone: '검은 벌', n: 8 }, reward: { gear: 3, gold: 2850, xpF: 0.12 }, lv: 95, lines: [
      '태웠지. 갓 쓰고 지팡이 짚은 그림자였어. 몸도 없이 그림자만 왔더구먼. 뱃삯을 달라니까 “삼천 년 뒤에 주마” 하더라고.',
      '내가 이 나루에서 노를 저은 세월이 짧지 않은데, 그 말을 들은 게 처음이 아니야. 매번 같은 목소리였네.',
      '제 그림자를 이승에 숨겨 두고 몸만 달아나 산 놈이 있어. 이제 그림자가 돌아가니 놈도 문턱까지 와 있을 걸세. 검은 벌 끝이야.'] },
    { npc: 'gangnim', title: '삼천갑자', hint: '명부 마당에서 동방삭을 물리치세요', goal: { kind: 'boss', key: 'dongbang' }, open: 'lair', lines: [
      '동방삭. 역시 그놈이군. 삼천갑자, 십팔만 년을 달아난 자다. 제 이름을 덮을 먹이 모자라자 온 마을의 밤을 끌어다 쓴 거야.',
      '달이 사라지고, 그림자가 일어서고, 죽은 것들이 쉬지 못한 게 다 그 때문이다. 자네가 겪은 깊은 밤 말일세.',
      '놈은 얼굴을 바꿔 숨는다. 하지만 나는 한 번 잡아 봤지. 개울에서 숯을 씻고 있으면 돼. 까만 숯이 희어지라고. 그 꼴을 보면 놈은 못 참고 입을 연다.',
      '마당 가에 숯과 물을 놓아두었네. 가게. 이번에는 자네가 차사일세.'] },
    { npc: 'gangnim', title: '먼 날의 이름', hint: '', goal: null, end: true, reward: { gold: 9000, gear: 3, xpF: 0.2, ember: 1, moon: 1 }, lv: 100, lines: [
      '끝났군. 놈은 순순히 배에 올랐네. 노잣돈도 냈어. 삼천 년 치 이자까지. 뱃사공이 셈을 하느라 사흘은 걸리겠다더군.',
      '묻지도 않았는데 한마디 하더라. “오래 사니 좋더이까” 물어 주는 이가 하나도 없었다고. 그래서 내가 물었지. 대답은 안 하고 웃기만 하더군.',
      '꽃이 다시 지고, 새 꽃이 피었네. 오늘 밤 저잣거리에서도 아기가 하나 태어날 걸세.',
      '명부에서 자네 이름도 봤네. 아주 먼 날에 적혀 있더군. 그날은 내가 직접 가지. 서두르지 말고, 하던 일을 하게. 밤은 또 오니까.',
      '그때까지 요괴도 사람도, 자네가 지켜 주게. 저잣거리의 사냥꾼.'] },
  ];
  const ERRANDS = {
    gangnim: { name: '강림차사', hello: '용건이 있나.', ask: '자네라면 어찌하겠나?', steps: [
      { title: '맨발로 온 이들', lv: 89, lines: ['급히 온 이들은 대개 맨발이다. 강가 자갈이 발에 박혀.', '야광귀가 훔쳐 와서 여울에 버린 짚신이 있을 거다. 4짝만 찾아 주게.'],
        goal: { kind: 'sam', n: 4 }, hint: '갈대 여울에서 짚신 4짝', done: '짝이 안 맞는군. 괜찮아. 저승길은 누구나 조금 절뚝거리니까.', reward: { gold: 2650, xpF: 0.13, potions: 5 } },
      { title: '넋줄 끊기', lv: 90, lines: ['객귀는 둘이 손을 잡으면 서로의 상처를 메운다. 외로워서 그러는 거지만, 그대로 두면 둘 다 길을 못 떠나.', '줄 사이를 축지로 4번만 끊어 주게. 놓아야 갈 수 있다.'],
        goal: { kind: 'act', k: 'cut', n: 4 }, hint: '객귀 둘 사이의 푸른 넋줄을 축지로 지나가기 4번', done: '둘 다 배에 탔네. 나란히 앉아서.', reward: { gold: 2700, xpF: 0.13, seals: 9 } },
      { title: '박힌 창', lv: 95, lines: ['우두나찰은 본디 문지기다. 요즘은 문이 어지러워 아무나 찌르지.', '찌를 때 비켜서면 창이 땅에 박힌다. 4번만 박아 놓게. 뽑는 동안 정신이 들 거다.'],
        goal: { kind: 'act', k: 'spear', n: 4 }, hint: '우두나찰의 창을 비켜서 땅에 박히게 하기 4번', done: '문턱이 조용해졌어. 창 자국은 나중에 메우지.', reward: { gold: 2900, xpF: 0.14, potions: 6 } },
      { title: '남는 적패지 한 장', lv: 98, lines: ['이름을 적지 않은 적패지가 한 장 남았다. 규칙대로라면 태워야 하네.', '하지만 자네라면 다르게 쓸 수도 있겠지. 어찌하겠나?'],
        choice: [
          { name: '내 솜씨를 적는다', desc: '보상: 재주 한 점 더, 꺼지지 않는 불씨', reply: '이름 대신 재주라. 저승에도 남을 글씨로군.', reward: { talent: 1, ember: 1, xpF: 0.14 } },
          { name: '규칙대로 태운다', desc: '보상: 봉인부 20장, 엽전 5200, 꺼지지 않는 불씨', reply: '좋아. 재가 희군. 억울한 이름이 없었다는 뜻이지.', reward: { seals: 20, gold: 5200, ember: 1, xpF: 0.14 } }] },
    ] },
    kkot: { name: '꽃감관 할락궁이', hello: '발밑을 조심하세요. 새싹이 있습니다.', ask: '어떻게 할까요?', steps: [
      { title: '흩어진 꽃씨', lv: 92, lines: ['까마귀들이 꽃씨 주머니를 물고 다니다 여기저기 떨어뜨렸습니다.', '꽃밭에서 4개만 찾아 주시겠어요? 봄이 오기 전에 심어야 하거든요. 여기는 늘 봄이지만요.'],
        goal: { kind: 'sam', set: 'feathers', n: 4 }, hint: '서천꽃밭에서 꽃씨 주머니 4개', done: '다 살아 있네요. 귀를 대면 콩콩 소리가 납니다.', reward: { gold: 2750, xpF: 0.13, seals: 9 } },
      { title: '웃음꽃 시험', lv: 92, lines: ['웃음꽃을 꺾으면 둘레가 다 웃습니다. 요괴도요. 사나운 이일수록 크게 웃더군요.', '요괴 8마리만 웃겨 주세요. 웃어 본 이는 덜 사나워집니다.'],
        goal: { kind: 'act', k: 'laugh', n: 8 }, hint: '요괴 가까이에서 웃음꽃을 꺾어 8마리 웃기기', done: '여기까지 웃음소리가 들렸어요. 꽃들도 따라 웃었습니다.', reward: { gold: 2800, xpF: 0.13, potions: 6 } },
      { title: '이름표 돌려주기', lv: 94, lines: ['저승 까마귀가 이름표를 붙이면 잠시 뒤 불길이 떨어집니다. 요괴 곁에서 터지면 요괴가 다치지요.', '3번만 요괴들에게 돌려주세요. 까마귀가 이름을 똑바로 읽게 될 겁니다.'],
        goal: { kind: 'act', k: 'name', n: 3 }, hint: '이름표가 붙었을 때 요괴 곁에서 터뜨리기 3번', done: '이제는 두 번 읽고 나서 붙인답니다.', reward: { gold: 2880, xpF: 0.14 } },
      { title: '어머니의 꽃', lv: 99, lines: ['오래전 저는 이 꽃밭의 꽃으로 어머니를 되살렸습니다. 그때 쓰고 남은 꽃잎이 한 장 있어요.', '아껴 두었지만, 이제는 쓸 때가 된 것 같습니다. 당신에게 드릴까요, 꽃밭에 돌려줄까요?'],
        choice: [
          { name: '꽃잎을 받는다', desc: '보상: 재주 한 점 더, 달 뜬 우물물', reply: '소중히 써 주세요. 누군가를 지키려던 마음이 담긴 꽃잎입니다.', reward: { talent: 1, moon: 1, xpF: 0.14 } },
          { name: '꽃밭에 돌려준다', desc: '보상: 좋은 장비 하나, 엽전 3000, 달 뜬 우물물', reply: '내일이면 새 꽃이 피겠지요. 이름은 당신이 지어 주세요.', reward: { gear: 3, gold: 3000, moon: 1, xpF: 0.14 } }] },
    ] },
  };
  const BOSS = { key: 'dongbang', name: '동방삭', type: '나무', lv: 100, xpF: 0.2, gold: 9000, at: mv(122.5, 12) }; // 움직임은 boss-dongbang.js
  const COALS = [[112, 14], [133, 14], [122, 21]].map(([x, y]) => mv(x, y)); // 숯을 씻는 물대야
  function drawFind(k, f, t) { // 줍는 것 그림: 찢어진 적패지, 짚신, 꽃씨 주머니
    const q = pen(f.x, f.y); shadowAt(f.x, f.y, 36);
    if (k === 'sams') { q(INK, -24, -18, 48, 18); q('#c8a050', -21, -15, 42, 12); q('#8a6428', -9, -15, 24, 6); q('#f0d890', -21, -15, 42, 3); q('#a07838', 12, -21, 6, 9); }
    else if (k === 'feathers') { q(INK, -18, -33, 36, 33); q('#8a6ac0', -15, -24, 30, 21); q('#c0a8f0', -15, -24, 30, 6); q('#f0c860', -12, -30, 24, 6); q('#ffb0d0', 9, -36, 9, 9); }
    else { q(INK, -15, -39, 30, 39); q('#b83838', -12, -36, 24, 33); q('#e06a5a', -12, -36, 24, 6); q('#1c1420', -3, -27, 3, 18); q('#1c1420', 3, -24, 3, 9); q('#f8e8d0', 6, -9, 6, 6); }
    if (Math.floor(t * 3 + f.x) % 3 === 0) { q('#ffffff', 18, -42, 3, 9); q('#ffffff', 15, -39, 9, 3); }
  }
  const SMALLTALK = {
    gangnim: ['까마귀에게 심부름을 시키면 늘 이 모양이다.', '저승꽃은 꺾어도 다시 핀다. 필요하면 꺾게.'],
    kkot: ['웃음꽃, 싸움꽃, 살살이꽃. 이름대로 듣습니다.', '꽃이 지는 건 슬픈 일이 아니에요. 자리를 내주는 일이지요.'],
    baetsagong: ['강이 셋이라 삼도천이라네. 하나로 보이지? 그것도 다들 하는 말이야.', '연등이 켜졌으니 타게. 뱃삯은 산 사람한테 안 받아.'],
  };
  const withNpc = o => Object.fromEntries(Object.entries(o).filter(([, v]) => !v.npc || ERRANDS[v.npc]));
  const region = { id: 'hwangcheon', town: '황천나루', OX: 0, OY: 0, MW: FW, MH: H, ROOM, START: px(START), HOUSES, yard: YARD, BOARD, WELL, TENTS: [], HEALER: px(HEALER), NPCS: NPCS.map(n => ({ ...n, ...px(n.at) })), SIGHTS, HERB_SPOTS: [], BUL_PILES: [], PROPS: [], PACKS, bots: false, view: [73, 78],
    zoneOf, build, paint, scenery, over, lights, tick, use, hit, shops, drawFind, FEATHERS, WORK, DOCKS, FLOWERS, COALS, petal: { S, at: flowerAt, pick, wayOpen, KIND }, cave: (x, y) => x >= W, safe: new Set(['황천나루', '명부 마당', '명부 마당 어귀', '명부 마당 문']), ropes: [{ x: 122, y: 26 }], BOSS, LAIR, bossKey: 'dongbang', PLAY: window.PLAY_HWANGCHEON || {},
    lair: { zone: '명부 마당', open: '명부 마당의 금줄이 풀렸다', chat: '명부 마당의 금줄이 풀렸습니다! 저승 문턱 북쪽으로 가세요' },
    healer: { name: '꽃물 솥 · 치유', say: '따뜻한 꽃물에 기운이 돌아왔다 (동료도 회복, 약재 2개까지 채움)', draw: (x, y, t) => drawKettle(x, y, t, 0) },
    boost: { dueok: [2.4, 1.5, 205], changgwi: [2.6, 1.6, 200], inmyeon: [3.6, 2, 200] }, // 낮은 지역 요괴를 이 지역에 맞게: [체력 배율, 공격 배율, 경험치]
    finds: withNpc({ bits: { name: '찢어진 적패지', col: '#ff9a8a', done: '적패지를 다 모았다 · 꽃감관에게 보여 주세요' }, sams: { npc: 'gangnim', name: '짚신', col: '#e0b860', done: '짚신을 다 찾았다 · 강림차사에게 돌아가세요' }, feathers: { npc: 'kkot', name: '꽃씨 주머니', col: '#c0a8f0', done: '꽃씨를 다 찾았다 · 꽃감관에게 돌아가세요' } }),
    goalAt: { '갈대 여울': [34, 81, '갈대 여울'], '서천꽃밭': [26, 36, '서천꽃밭'], '검은 벌': [73, 36, '검은 벌'], '저승 문턱': [116, 31, '저승 문턱'], dongbang: [122, 27, '명부 마당'] },
    exits: [{ to: 'jeojat', hit: (x, y) => y > 100.2 && x > 69 && x < 77, south: true, at: [57.5, -8.4], how: '물안개를 등지고 이승으로 걷는다', tag: ['저잣거리 가는 길', 72.8, 99] }], dirt: new Set(['황천나루']),
    pal: { '갈대 여울': 'styxreed', '황천나루': 'styxreed', '서천꽃밭': 'styxflower', '검은 벌': 'styxblack', '저승 문턱': 'styxgate', '명부 마당': 'styxgate', '명부 마당 어귀': 'styxgate', '명부 마당 문': 'styxgate' },
    kinds: { '갈대 여울': [G, K], '서천꽃밭': [C, R, G], '검은 벌': [N, D, C], '저승 문턱': [N, C, G] }, zoneLv: { '갈대 여울': 88, '서천꽃밭': 91, '검은 벌': 94, '저승 문턱': 97 },
    box: { '황천나루': [48, 58, 99, 99], '갈대 여울': [0, 52, 146, 102], '서천꽃밭': [0, 0, 54, 56], '검은 벌': [46, 0, 103, 56], '저승 문턱': [96, 0, 146, 56], '명부 마당': ROOM.out, '명부 마당 어귀': [104, 0, 141, 29], '명부 마당 문': [104, 0, 141, 29] } };
  window.REGION_HWANGCHEON = { region, id: 'hwangcheon', name: '황천나루', lv: [88, 100], w: W, h: H, T, TOWN: YARD.box, LAIR, ROADS, HOUSES, BOARD, WELL, START, EXIT, NPCS, HEALER, SIGHTS, zoneOf, build, YOKAI, EVOLVE, QUESTS, STORY, ERRANDS, BITS, SAMS, WORK, BOSS, POSTS: [], LAIR_POSTS: [], SMALLTALK, PACKS };
})();
