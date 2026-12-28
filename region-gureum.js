// PROTOTYPE - NOT FOR PRODUCTION
// 구름재 (TO100-DEV-001, 레벨 70~82). 땅·사람·무리와 구름·구름종·구름길. 조절 값은 config.js 「구름재」 묶음에 있다.
// 자리는 모두 이 지역만의 칸 좌표다: 왼쪽 위가 (0, 0), 크기 146×102. 서쪽 끝의 오르막으로 도깨비 장 메밀밭과 이어진다.
// 구름 옛길(남서) → 마을(가운데 아래) · 돌계단 비탈(북서) → 구름바다(북) → 하늘못(북동) → 구름 위 빈터, 솔바위 벼랑(동)
(() => {
  const T = { GRASS: 0, PATH: 1, DIRT: 2, WATER: 3, TREE: 4, WALL: 5, HOUSE: 6, FENCE: 7, STONE: 8, ROCK: 9, BOARD: 11, WELL: 12, TENT: 13, ROPE: 14 }; // index.html의 TL과 같은 번호
  const W = 146, H = 102, OLD = { x0: 108, y0: 3, x1: 137, y1: 25 };
  // 보스 방 (BOSS-ROOM-001): 구름 위 빈터는 지도 동쪽 끝 너머의 큰 방이다. 옛 자리(OLD)는 문 앞 마당으로 남고, 그 안의 문 바위에 난 문으로 들어간다 (boss-room.js)
  const { FW, LAIR, ROOM, mv, zoneOf: roomZone } = BROOM_PLAN.plan(W, OLD, { zone: '구름 위 빈터', gate: '구름 위 빈터 문', yard: '구름 위 빈터 어귀', art: 'geogu-door', y0: 4 });
  BROOM_PLAN.dress(ROOM, 'geogu', ['stele', 'chime', 'nest', 'broken']); ROOM.look = 'geogu';
  const inR = (R, x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1;
  const zoneOf = (x, y) => YARD.inside(x, y) ? '구름재' : roomZone(x, y) || (y >= 58 && x < 99 ? '구름 옛길' : x < 52 ? '돌계단 비탈' : x < 99 ? '구름바다' : y >= 52 ? '솔바위 벼랑' : '하늘못');

  // 큰길: [x0, y0, x1, y1] 폭 2칸
  const ROADS = [
    [0, 80, 55, 81], [24, 30, 25, 81],                       // 옛길 → 마을 서문, 비탈로 오르는 길
    [24, 30, 122, 31], [72, 30, 73, 65], [40, 12, 41, 30],   // 비탈 → 구름바다 → 하늘못, 마을 북문
    [84, 12, 85, 30], [121, 26, 122, 79], [90, 78, 122, 79], // 구름바다 안쪽, 하늘못 → 벼랑 → 마을 동문
  ];
  const HOUSES = [
    { x: 58, y: 66, w: 5, h: 3, roof: 'straw', name: '종지기 집', art: { roof: 'gulpi', wall: 'log', deco: ['smoke'] } },
    { x: 82, y: 66, w: 5, h: 3, roof: 'tile', name: '대장간', kind: 'forge', art: { roof: 'tile', wall: 'plank', deco: ['open'] } },
    { x: 58, y: 84, w: 5, h: 3, roof: 'straw', name: '할미의 오두막', art: { roof: 'gulpi', wall: 'mud', deco: ['herbs'] } },
    { x: 82, y: 84, w: 5, h: 3, roof: 'straw', name: '역참', kind: 'post', art: { roof: 'thatch', wall: 'mud', deco: ['post'] } },
    { x: 70, y: 89, w: 5, h: 3, roof: 'straw', name: '나무꾼의 집', art: { roof: 'gulpi', wall: 'log', deco: ['gourd'] } },
  ];
  // 마을 터: 구름 위로 솟은 너른 바위 언덕. 가운데 큰 구름종이 있다
  const YARD = makeTown({ box: [52, 62, 94, 95], land: 'sky', style: 1, houses: HOUSES,
    roads: [{ at: [[50, 81], [58, 80.6], [66, 80], [72, 80]], w: 1.2 }, { at: [[73, 60], [73, 66], [72.6, 74], [72.4, 80]], w: 1.2 }, { at: [[72, 80], [80, 79], [88, 78.8], [96, 79]], w: 1.2 }, { at: [[72, 79], [78, 74], [83, 70.6]], w: 0.9 }, { at: [[73, 80], [79, 84], [84, 88.6]], w: 0.9 }, { at: [[70, 80], [65, 85], [61, 88.6]], w: 0.9 }, { at: [[70, 78], [65, 73], [61, 70.8]], w: 0.9 }],
    dirt: [[72.5, 79, 6.6, 4.2], [60.6, 70.6, 4, 1.7], [84.6, 71, 4, 1.7], [60.6, 88.8, 4, 1.6], [84.6, 88.8, 4, 1.6], [72.5, 93, 3, 1.2]],
    yards: [[0, 'stone', [55, 64, 66, 72], [[62, 72], [63, 72]]], [2, 'brush', [55, 82, 66, 90], [[62, 90], [63, 90]]]],
    open: [[1, [80, 69, 89, 73]], [3, [80, 87, 89, 90]], [4, [69, 92, 76, 94]]],
    walls: [],
    marks: [['cairn', 0, 55.4, 78.4, 1.6, 0.6], ['cairn', 0, 91.4, 76.4, 1.6, 0.6], ['lantern', 0, 70.4, 64.6, 0.4, 0.3], ['lantern', 0, 75.6, 64.6, 0.4, 0.3], ['lantern', 0, 77.4, 82, 0.4, 0.3]],
    props: [['jars3', 57, 71, 1.6, 0.4], ['wood', 80.8, 70, 0.9, 0.3], ['jars2', 56.8, 88.6, 1.1, 0.4], ['horse', 89, 88.4, 1.5, 0.35], ['trough', 89.4, 90, 1.2, 0.3], ['wood', 77, 92, 0.9, 0.3], ['bench', 66.4, 75.2, 1, 0.3]],
    grove: ['fir', 'songpine'], thick: (x, y) => x > 89 || x < 55 || y > 91 ? 0.22 : 0.05, clear: [[77, 81], [72, 76], [67, 76], [73, 82], [62, 73], [83, 73], [62, 91], [83, 91], [69, 75]] });
  const BOARD = [77, 81], WELL = [66, 77], START = [72.5, 83], EXIT = { at: [2, 80.6], to: '도깨비 장' };
  // kind는 새 그림이 오기 전까지 세워 둘 임시 그림이다
  const NPCS = [
    { id: 'jongjigi', name: '종지기 할아버지', kind: 'jongjigi', at: [66.2, 80.2], face: 1 },
    { id: 'mago', name: '마고할미', kind: 'mago', at: [61.6, 89], face: 1 },
    { id: 'namu', polite: true, name: '나무꾼', kind: 'namukkun', at: [76.2, 66.8], face: -1 },
    { id: 'smith', name: '대장장이', kind: 'smith', at: [84.4, 71], face: -1 },
    { id: 'post', name: '역참 포졸', kind: 'pojol', at: [84.6, 89], face: -1 },
  ];
  const HEALER = [67.2, 84];
  const SIGHTS = [
    { n: '세 번 쉬는 바위', x: 12, y: 70, k: 'cairn' }, { n: '짚신 갈아 신던 자리', x: 38, y: 74, k: 'cairn' }, { n: '옛 산신당 터', x: 12, y: 90, k: 'ruin' }, { n: '나그네 샘', x: 38, y: 91, k: 'pond' },
    { n: '천 개째 계단', x: 18, y: 40, k: 'cairn' }, { n: '무너진 산문', x: 34, y: 22, k: 'ruin' }, { n: '구름 고인 웅덩이', x: 9, y: 20, k: 'pond' }, { n: '장사가 던진 바위', x: 47, y: 42, k: 'cairn' },
    { n: '배 매던 구름 나루', x: 62, y: 38, k: 'cairn' }, { n: '하늘 사다리 터', x: 91, y: 8, k: 'ruin' }, { n: '구름 짜던 베틀 돌', x: 66, y: 10, k: 'cairn' }, { n: '무지개 샘', x: 90, y: 46, k: 'pond' },
    { n: '범이 앉던 솔바위', x: 128, y: 66, k: 'cairn' }, { n: '매 둥지 아래', x: 106, y: 68, k: 'cairn' }, { n: '약초꾼 움막 터', x: 136, y: 92, k: 'ruin' }, { n: '바위 틈 옹달샘', x: 108, y: 90, k: 'pond' },
    { n: '날개옷 걸던 바위', x: 137, y: 32, k: 'cairn' }, { n: '물 마시러 온 용의 발자국', x: 106, y: 44, k: 'cairn' }, { n: '못가의 빈 정자', x: 113, y: 36, k: 'ruin' },
  ];
  // ---- 구름종: 치면 둘레의 구름이 물러난다. TOWNBELL은 마을의 큰 종으로, 구름길만 잇는다 ----
  const BELLS = [[29, 42], [14, 30], [45, 16], [58, 25], [80, 22], [84, 46], [126, 60], [112, 84], [116, 40], [140, 24]], TOWNBELL = [69, 75];
  const WARPS = [{ n: '마을', at: TOWNBELL }, { n: '돌계단 비탈', at: BELLS[0] }, { n: '구름바다', at: BELLS[4] }, { n: '솔바위 벼랑', at: BELLS[6] }, { n: '하늘못', at: BELLS[8] }];
  const LAKE = [132, 42, 7.4, 4.6];

  const WORK = {
    bells: [[29, 43], [45, 17], [58, 26]], bellNo: [0, 2, 3],   // 잠든 구름종: 종 바로 앞
    cairn: [[16, 48], [30, 14], [46, 50]],                       // 돌탑 자리
    climb: [22, 34],                                             // 구르는 돌계단
    rope: [[104, 60], [138, 74], [116, 94]],                     // 벼랑의 줄
    moon: [132, 49],                                             // 하늘못 물가
  };
  const WORK_AT = Object.entries(WORK).filter(([k]) => k !== 'bellNo').flatMap(([, v]) => typeof v[0] === 'number' ? [v] : v);
  const BITS = [[14, 62], [30, 66], [36, 86], [20, 92], [46, 68]];              // 달 부스러기
  const SAMS = [[8, 48], [36, 40], [20, 12], [48, 24], [10, 10], [32, 52]];     // 짚으로 꼰 종줄
  const FEATHERS = [[104, 76], [130, 86], [140, 62], [112, 62], [126, 94], [140, 84]]; // 매 깃털

  const CLIFFS = [[2, 56, 51, 57], [51, 2, 52, 55], [53, 57, 98, 58], [98, 2, 99, 99], [100, 51, 143, 52]]; // 벼랑 끝의 바위 줄: [x0, y0, x1, y1]
  const GAPS = [[22, 56, 27, 57], [8, 56, 11, 57], [44, 56, 47, 57], [51, 28, 52, 33], [51, 9, 52, 12], [51, 45, 52, 48], [70, 57, 75, 58], [90, 57, 93, 58], [98, 28, 99, 33], [98, 76, 99, 81], [98, 44, 99, 47], [98, 64, 99, 67], [119, 51, 124, 52], [104, 51, 107, 52], [138, 51, 141, 52]];

  function build(G, hash) { // 칸 지도 G(W×H)를 채운다
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < FW && y < H) G[y * FW + x] = c; }, get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.TREE : G[y * FW + x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x > W - 3 || y > H - 3) set(x, y, T.TREE);
    for (let y = 32; y < 56; y++) for (let x = 22; x <= 27; x++) if (y % 3) set(x, y, T.STONE);               // 돌계단
    for (let y = LAKE[1] - 7; y <= LAKE[1] + 7; y++) for (let x = LAKE[0] - 11; x <= LAKE[0] + 11; x++) { const d = Math.hypot((x - LAKE[0]) / LAKE[2], (y - LAKE[1]) / LAKE[3]) + (hash(x, y) - 0.5) * 0.14; if (d < 1) set(x, y, T.WATER); else if (d < 1.22) set(x, y, T.STONE); }
    for (const [a, b, c, d] of CLIFFS) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if (!GAPS.some(g => x >= g[0] && x <= g[2] && y >= g[1] && y <= g[3])) set(x, y, T.ROCK);
    for (let y = OLD.y0; y <= OLD.y1; y++) for (let x = OLD.x0; x <= OLD.x1; x++) { const dx = (x - 122.5) / 14.2, dy = (y - 14) / 10.8; set(x, y, dx ** 4 + dy ** 4 < 0.95 ? T.GRASS : T.ROCK); } // 구름 위 빈터
    for (const [a, b, c, d] of ROADS) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if (!inR(OLD, x, y)) set(x, y, T.PATH);
    for (let x = 121; x <= 122; x++) { set(x, 25, T.ROPE); set(x, 24, T.GRASS); }
    BROOM.carve(set, ROOM, H, T); BROOM.rock(set, ROOM, T);
    YARD.place(set);
    for (const h of HOUSES) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) set(x, y, T.HOUSE);
    set(BOARD[0], BOARD[1], T.BOARD); set(WELL[0], WELL[1], T.WELL);
    for (const S of SIGHTS) for (let y = S.y - 4; y <= S.y + 4; y++) for (let x = S.x - 4; x <= S.x + 4; x++) {
      const dx = x - S.x, dy = y - S.y, d = Math.hypot(dx, dy * 1.2); if ([T.PATH, T.HOUSE].includes(get(x, y))) continue;
      if (S.k === 'cairn') { if (d >= 2.2 && d < 3 && !(dy > 0 && Math.abs(dx) <= 1)) set(x, y, T.ROCK); else if (d < 1.6) set(x, y, T.STONE); }
      else if (S.k === 'pond') { if ((dx / 2.6) ** 2 + (dy / 1.8) ** 2 < 1) set(x, y, T.WATER); }
      else if (S.k === 'ruin') { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 2) set(x, y, (Math.abs(dx) === 3 || Math.abs(dy) === 2) && hash(x, y + 9) < 0.7 && !(dy === 2 && Math.abs(dx) <= 1) ? T.ROCK : T.STONE); }
    }
    for (const [x, y] of [...BELLS, ...REGION_BELLS, TOWNBELL]) { for (let b = -1; b <= 2; b++) for (let a = -1; a <= 1; a++) if (get(x + a, y + b) !== T.PATH && !YARD.inside(x + a, y + b)) set(x + a, y + b, T.STONE); set(x, y, T.HOUSE); } // 종 자리
    const clear = [...PACKS.map(p => [p[4], p[5]]), ...WORK_AT, ...BITS, ...SAMS, ...FEATHERS, ...BELLS, ...SIGHTS.flatMap(S => [[S.x, S.y], [S.x - 3, S.y - 3], [S.x + 3, S.y - 3], [S.x - 3, S.y + 3], [S.x + 3, S.y + 3]])];
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      if (get(x, y) !== T.GRASS || YARD.inside(x, y) || inR(OLD, x, y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => [T.PATH, T.HOUSE].includes(get(x + dx, y + dy))) || clear.some(([a, b]) => Math.abs(a - x) <= 2 && Math.abs(b - y) <= 2)) continue;
      const h = hash(x + 900, y + 700), [tree, rock] = { '구름 옛길': [0.16, 0.02], '돌계단 비탈': [0.05, 0.06], '구름바다': [0.035, 0.015], '솔바위 벼랑': [0.07, 0.08], '하늘못': [0.04, 0.03] }[zoneOf(x, y)] || [0, 0];
      if (h < tree) set(x, y, T.TREE); else if (h < tree + rock) set(x, y, T.ROCK);
    }
    return G;
  }
  function paint(f, LP, hash, at) { // 구운 바닥 위에 더 그리는 것 (지도를 만들 때 한 번)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x * LP, Y = y * LP, c = at(x, y), z = zoneOf(x, y); if (YARD.inside(x, y) || c === T.WATER) continue;
      if (c === T.STONE && z === '돌계단 비탈' && x >= 22 && x <= 27) { f('#c4c8d0', X, Y, LP, 3); f('#565c6a', X, Y + LP - 3, LP, 3); }
      if (c === T.GRASS && hash(x + 41, y + 9) < 0.07) { const k = Math.floor(hash(x, y + 3) * 3); f('#3a5a3a', X + 6, Y + 8, 1, 4); f(['#f4f0ff', '#c8b0f0', '#ffe080'][k], X + 5, Y + 6, 3, 3); } // 높은 산의 들꽃
      if (z === '구름바다' && c === T.GRASS && hash(x + 17, y + 71) < 0.2) { f('#dfeaf2', X + Math.floor(hash(x, y) * 6), Y + 5, 9, 1); f('#f4f9fd', X + 2 + Math.floor(hash(x, y) * 6), Y + 4, 5, 1); } // 이슬과 엷은 안개
      if (z === '구름 위 빈터') { f(hash(x, y + 5) < 0.5 ? '#dce8f4' : '#c4d6e8', X + Math.floor(hash(x, y) * 5), Y + Math.floor(hash(y, x) * 12), 10, 2); if (hash(x + 5, y) < 0.3) f('#ffffff', X + 3, Y + 6, 8, 2); }
    }
  }

  // ---- 구름과 구름종 --------------------------------------------------------------------------------
  const px = ([x, y]) => ({ x: x * 48, y: y * 48 }), bellAt = o => ({ x: (o[0] + 0.5) * 48, y: (o[1] + 1) * 48 });
  const S = () => (state.cloud && state.cloud.of === state.p ? state.cloud : (state.cloud = { of: state.p, on: {}, k: {}, t: 0 })); // 저장하지 않는다. on: 울리는 종의 남은 초
  let BLOBS = null; // 구름 덩이: 무리 셋 가운데 둘은 구름 속에 있다
  const blobs = () => BLOBS || (BLOBS = PACKS.filter((_, i) => i % 3 !== 2).map((p, i) => { const x = (p[4] + 0.5) * 48, y = (p[5] + 0.5) * 48, r = (4.6 + i * 7 % 5 * 0.45) * 48; return { x, y, r, bells: BELLS.map((_, n) => n).filter(n => { const b = bellAt(BELLS[n]); return Math.hypot(b.x - x, b.y - y) < tune.bell_r; }) }; }).filter(b => b.bells.length)); // 종소리가 안 닿는 곳에는 구름을 두지 않는다
  const cleared = b => b.bells.some(n => S().on[n] > 0);
  /** 그 자리가 구름 속인가 (종소리에 걷힌 곳은 아니다) */
  const cloudy = (x, y) => blobs().some(b => Math.abs(x - b.x) < b.r && Math.hypot(x - b.x, (y - b.y) * 1.25) < b.r && !cleared(b));
  const near = (o, r) => Math.hypot(state.p.x - o.x, state.p.y - o.y) < r;
  /** 구름길이 열렸나: 잠든 종 셋을 깨운 뒤 */
  const wayOpen = () => { const i = QUESTS.findIndex(q => q.kind === 'bells'); return i < 0 || prog().q > i; };
  /** 종을 친다. 둘레 구름이 걷히고, 구름 속에 있던 요괴는 눈이 부셔 멍해진다 */
  function ring(n) {
    const s = S(), o = bellAt(BELLS[n]), L = state.enemies.filter(e => !e.dead && e.st !== 'seal' && Math.hypot(e.x - o.x, e.y - o.y) < tune.bell_r + 200 && cloudy(e.x, e.y)); s.on[n] = tune.bell_time; s.hit = { n, t: state.t };
    sfx.sealed(); state.shake = 4; for (const r of [180, 340, 520]) state.fx.push({ k: 'ring', x: o.x, y: o.y - 50, r, col: [220, 236, 255], t: -r / 1400, life: 0.7 });
    let k = 0; for (const e of L) if (!cloudy(e.x, e.y)) { e.stun = Math.max(e.stun || 0, tune.bell_stun); e.dazzle = tune.bell_stun; e.tele = null; state.tele = state.tele.filter(t => t.src !== e); pop(e.x, e.y - 100, '눈부셔!', '#fff0b0', 18); k++; if (e.kind === 'sanmae') errandEvent('unfog'); }
    errandEvent('ring'); events.push({ t: 'bell', n: k }); if (!s.told) { s.told = true; toast('종소리에 구름이 걷혔다 · 멍해진 요괴를 지금 치세요', '#d8ecff', 4); }
  }
  let wayFrom = 0;
  function use() {
    if (near(bellAt(TOWNBELL), 90)) return wayOpen() ? { label: '구름길', fn: () => openWay(0) } : { label: '큰 구름종', fn: () => toast('마을의 큰 종이다 · 잠든 종 셋을 깨우면 구름길이 이어진다', '#d8ecff', 3) };
    const n = BELLS.findIndex(o => near(bellAt(o), 90)); if (n < 0) return null; if (!(S().on[n] > 0)) return { label: '구름종 치기', fn: () => ring(n) };
    const w = WARPS.findIndex(o => o.at === BELLS[n]); return w >= 0 && wayOpen() ? { label: '구름길', fn: () => openWay(w) } : null;
  }
  function openWay(from) {
    wayFrom = from; if (!A.SPR.cloudway) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); for (const [k, x, y, w, h] of [[INK, 9, 3, 14, 22], [INK, 6, 21, 20, 5], ['#7a8a5a', 10, 4, 12, 18], ['#b8c488', 10, 4, 4, 18], ['#7a8a5a', 7, 21, 18, 3], ['#e8c860', 14, 11, 4, 4], [INK, 14, 0, 4, 4], ['#eaf4fc', 1, 27, 30, 4], ['#ffffff', 5, 25, 14, 3]]) { g.fillStyle = k; g.fillRect(x, y, w, h); } A.SPR.cloudway = { idle: { c, w: 32, h: 32 } }; }
    openShop({ id: 'cloudway', name: '구름길', kind: 'cloudway' });
  }
  const shops = { cloudway: { hello: '종소리가 구름 위로 길을 낸다. 다른 구름종까지 걸어갈 수 있다.', rows: () => (wayOpen() ? WARPS : []).filter((_, i) => i !== wayFrom).map(w => ({ name: `${w.n}의 구름종으로`, desc: '구름을 밟고 그 종 앞에 내려선다', cost: travelBlock() ? null : 0, none: `${travelBlock()}.`, buy: () => { state.shop = null; state.mode = 'world'; startTravel(REGION.id, [w.at[0] + 0.5, w.at[1] + 2], `${w.n}의 구름종`, '발밑의 구름이 폭신하다'); } })) } };
  function tick(dt) {
    const s = S(); s.t += dt; for (const n in s.on) if (s.on[n] > 0) s.on[n] -= dt; for (const e of state.enemies) if (e.dazzle > 0) e.dazzle -= dt;
    blobs().forEach((b, i) => { const to = cleared(b) ? 0 : 1, k = s.k[i] === undefined ? 1 : s.k[i]; s.k[i] = k + Math.max(-dt * 1.6, Math.min(dt * 0.5, to - k)); });
    if (!s.say && !state.raid && cloudy(state.p.x, state.p.y)) { s.say = true; toast('구름 속 요괴는 단단하다 · 가까운 구름종을 치면 구름이 걷힌다', '#d8ecff', 4); }
  }
  /** 구름 속 요괴는 칼이 덜 들고, 종소리에 멍해진 동안은 더 아프다 */
  const hit = e => e.boss ? 1 : e.dazzle > 0 && e.stun > 0 ? tune.cloud_open : cloudy(e.x, e.y) ? tune.cloud_guard : 1;

  // ---- 그리기 ----
  const pen = (x, y) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; };
  let PUFF = null; const puffSpr = () => { if (PUFF) return PUFF; const c = PUFF = document.createElement('canvas'); c.width = 100; c.height = 56; const g = c.getContext('2d'); // 구름 한 덩이. 3배로 그려 도트가 보인다
    for (const [col, L] of [['#b4c8de', [[50, 34, 46, 15], [26, 28, 20, 13], [72, 27, 23, 14], [48, 20, 24, 16]]], ['#dce8f4', [[50, 30, 43, 13], [27, 25, 17, 11], [71, 24, 20, 12], [48, 17, 21, 14]]], ['#f8fcff', [[45, 13, 15, 8], [70, 20, 13, 6], [26, 21, 11, 5]]]]) for (const [x, y, a, b] of L) { g.fillStyle = col; for (let v = -b; v <= b; v++) { const w = Math.floor(a * Math.sqrt(1 - v * v / b / b)); g.fillRect(x - w, y + v, w * 2, 1); } } return c; };
  /** 구름종 하나. on이면 흔들리고 빛난다 */
  function bell(x, y, t, on, big) {
    shadowAt(x, y, big ? 120 : 84); const q = pen(x, y), k = big ? 1 : 0, w = 39 + k * 15, h = 84 + k * 24, s = on ? Math.round(Math.sin(t * 7) * 3) * 3 : 0;
    for (const a of [-w - 3, w - 6]) { q(INK, a - 3, -h - 6, 15, h + 9); q('#8a5a38', a, -h - 3, 9, h + 3); q('#b8825a', a, -h - 3, 3, h); } q(INK, -w - 15, -h - 18, w * 2 + 30, 15); q('#a03c30', -w - 12, -h - 15, w * 2 + 24, 9); q('#d8705a', -w - 12, -h - 15, w * 2 + 24, 3);
    const bw = 24 + k * 9, bh = 45 + k * 15, by = -h; q(INK, -4, by - 6, 9, 12); q(INK, s - bw - 3, by + 3, bw * 2 + 6, bh + 6); q(on ? '#c8b45a' : '#6a7a58', s - bw, by + 6, bw * 2, bh); q(on ? '#fff0a8' : '#9aac80', s - bw, by + 6, 9, bh); q('#46523c', s + bw - 9, by + 6, 9, bh); q(on ? '#fff8d8' : '#c8d0a0', s - bw, by + 18, bw * 2, 3); q(INK, s - bw - 6, by + bh, bw * 2 + 12, 9); q(on ? '#e8d070' : '#7e8e68', s - bw - 3, by + bh, bw * 2 + 6, 6); q('#e8c860', s - 6, by + 27, 12, 12);
  }
  function scenery(L, t, seen) {
    const s = S(), o0 = bellAt(TOWNBELL); if (seen(o0.x, o0.y)) L.push({ y: o0.y, d: () => bell(o0.x, o0.y, t, false, true) });
    BELLS.forEach((b, n) => { const o = bellAt(b); if (seen(o.x, o.y)) L.push({ y: o.y, d: () => bell(o.x, o.y, t, s.on[n] > 0) }); });
  }
  function over(cx, cy, t) { // 구름은 땅과 요괴 위에 엷게 덮는다. 사냥꾼 둘레는 비쳐 보인다
    const s = S(), P = puffSpr(), p = state.p; ctx.imageSmoothingEnabled = false;
    if (!state.raid) blobs().forEach((b, i) => { const k = s.k[i] === undefined ? 1 : s.k[i]; if (k < 0.02 || Math.abs(b.x - cx - W0 / 2) > W0 / 2 + b.r + 150 || Math.abs(b.y - cy - H0 / 2) > H0 / 2 + b.r + 100) return;
      for (let j = 0; j < 7; j++) { const a = j * 2.4 + i, r = b.r * (j ? 0.62 : 0), x = b.x + Math.cos(a) * r + Math.sin(t * 0.25 + j + i) * 30, y = b.y + Math.sin(a) * r * 0.7 + Math.cos(t * 0.2 + j) * 9, d = Math.hypot(x - p.x, y - p.y); ctx.globalAlpha = k * tune.cloud_show * Math.min(1, 0.35 + d / 420); ctx.drawImage(P, Math.round((x - 150) / 3) * 3, Math.round((y - 84 - (1 - k) * 60) / 3) * 3, 300, 168); } });
    ctx.globalAlpha = 1; for (const o of [TOWNBELL, ...BELLS]) { const w = bellAt(o), n = BELLS.indexOf(o); if (near(w, 620)) nameTag(n < 0 ? (wayOpen() ? '큰 구름종 · 구름길' : '큰 구름종') : s.on[n] > 0 ? `구름종 ${Math.ceil(s.on[n])}초` : '구름종', w.x, w.y - (n < 0 ? 140 : 116), '#d8ecff', 14); }
  }
  function lights(Ls, fl) { const s = S(); BELLS.forEach((b, n) => { if (s.on[n] > 0) { const o = bellAt(b); Ls.push([o.x, o.y - 50, 170 * fl(n), [255, 236, 160], 0.55]); } }); }

  const YOKAI = window.GUREUM_YOKAI || {}, EVOLVE = window.GUREUM_EVOLVE || {};
  // 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 칸 x, 칸 y]
  const M = 'mangtae', C = 'sanmae', D = 'sammae', N = 'jangsan', R = 'inmyeon', F = 'samjok';
  const PACKS = [
    ...[[[M, N], 70, 20, 50], [[M, M], 70, 32, 46], [[N, M], 70, 10, 44], [[M, M], 70, 42, 36], [[M, N], 71, 14, 36], [[M, M], 71, 38, 52], [[N, M], 71, 8, 28], [[M, M], 71, 20, 22], [[M, N], 72, 32, 32], [[M, M], 72, 47, 20], [[M, N], 72, 24, 8, M], [[N, M], 72, 36, 8]].map(p => ['돌계단 비탈', ...p]),
    ...[[[C, R], 73, 58, 32], [[C, C], 73, 66, 24], [[R, C], 73, 60, 48], [[C, C], 73, 80, 36], [[C, R], 74, 90, 26], [[C, C], 74, 74, 14], [[R, C], 74, 58, 14], [[C, C], 74, 92, 38], [[C, R], 75, 80, 8], [[C, C], 75, 94, 16], [[C, R], 75, 66, 6, C], [[R, C], 73, 82, 52]].map(p => ['구름바다', ...p]),
    ...[[[D, M], 76, 106, 82], [[D, N], 76, 104, 56], [[M, D], 76, 114, 74], [[D, D], 77, 118, 88], [[D, M], 77, 130, 60], [[N, D], 77, 128, 76], [[D, D], 77, 130, 92], [[M, D], 78, 112, 96], [[D, N], 78, 138, 80, D], [[D, D], 78, 124, 96], [[D, M], 76, 114, 58]].map(p => ['솔바위 벼랑', ...p]),
    ...[[[C, F], 79, 112, 48], [[D, C], 79, 128, 34], [[F, D], 79, 104, 36], [[C, C], 79, 117, 32], [[F, C], 80, 139, 48], [[D, F], 80, 140, 38], [[C, D], 80, 126, 48], [[D, D], 80, 104, 24], [[F, C], 81, 104, 14], [[D, C], 81, 141, 28, D], [[F, F], 81, 104, 6], [[C, D], 81, 141, 14]].map(p => ['하늘못', ...p]),
  ].map(([z, mobs, lv, x, y, boss]) => [z, boss || null, mobs, lv, x, y]);
  const QUESTS = [
    { id: 'slope10', title: '돌계단의 발소리', lv: 70, text: '돌계단 비탈의 요괴를 10마리 물리치세요', kind: 'kill', zone: '돌계단 비탈', n: 10, at: [25, 44], xpF: 0.14, gold: 1240, potions: 5 },
    { id: 'bells3', title: '잠든 구름종', lv: 71, text: '비탈과 구름바다의 잠든 구름종 셋을 울리세요 (구름 속 요괴는 단단해요)', kind: 'bells', n: 3, at: WORK.bells[0], xpF: 0.12, gold: 1260, seals: 6 },
    { id: 'mangtae1', title: '망태 멘 그림자', lv: 72, text: '돌계단 비탈에서 망태 영감 하나를 봉인하세요 (잡혀 끌려가면 축지하세요)', kind: 'seal', target: 'mangtae', n: 1, at: [32, 46], xpF: 0.14, gold: 1280, seals: 6 },
    { id: 'cairn3', title: '돌탑 쌓기', lv: 72, text: '비탈의 무너진 돌탑 셋을 다시 쌓으세요', kind: 'cairn', n: 3, at: WORK.cairn[0], xpF: 0.12, gold: 1300, potions: 5 },
    { id: 'sea10', title: '구름바다 건너기', lv: 73, text: '구름바다의 요괴를 10마리 물리치세요', kind: 'kill', zone: '구름바다', n: 10, at: [73, 36], xpF: 0.14, gold: 1330, gear: 3 },
    { id: 'climb3', title: '구르는 돌계단', lv: 74, text: '구르는 돌을 피해 돌계단을 세 번 오르세요', kind: 'climb', n: 3, at: WORK.climb, xpF: 0.12, gold: 1350, seals: 6 },
    { id: 'sanmae1', title: '구름 속의 손', lv: 75, text: '구름바다에서 산매 하나를 봉인하세요 (종을 치면 못 옮겨 다녀요)', kind: 'seal', target: 'sanmae', n: 1, at: [66, 24], xpF: 0.14, gold: 1370, seals: 7 },
    { id: 'rope3', title: '벼랑의 줄', lv: 76, text: '솔바위 벼랑에 걸린 줄 셋을 건너세요', kind: 'rope', n: 3, at: WORK.rope[0], xpF: 0.12, gold: 1390, potions: 5 },
    { id: 'sammae1', title: '머리 셋 달린 매', lv: 77, text: '솔바위 벼랑에서 삼두매 하나를 봉인하세요 (세 번 덮치면 내려앉아요)', kind: 'seal', target: 'sammae', n: 1, at: [118, 86], xpF: 0.14, gold: 1420, seals: 7 },
    { id: 'sammaeboss', title: '벼랑의 우두머리', lv: 78, text: '솔바위 벼랑의 삼두매 우두머리 물리치기', kind: 'boss', target: 'sammae', n: 1, at: [138, 80], xpF: 0.16, gold: 1450, gear: 3 },
    { id: 'moon3', title: '물에 비친 달', lv: 80, text: '하늘못 물가에서 흩어진 달 그림자를 세 번 맞추세요', kind: 'moon', n: 3, at: WORK.moon, xpF: 0.12, gold: 1480, potions: 5, ember: 1 },
    { id: 'lake12', title: '하늘못 지키기', lv: 81, text: '하늘못의 요괴를 12마리 물리치세요', kind: 'kill', zone: '하늘못', n: 12, at: [118, 42], xpF: 0.16, gold: 1520, ward: true },
    { id: 'geogu', title: '하늘을 문 입', lv: 82, text: '구름 위 빈터에서 거구귀 물리치기 (들이마실 때 종을 치세요)', kind: 'raid', boss: 'geogu', n: 1, at: [122, 27.6], xpF: 0, gold: 0 },
  ];
  const STORY = [
    { npc: 'jongjigi', title: '위로 구른 달', hint: '옛길에 떨어진 달 부스러기를 주워 마고할미에게 보이세요', goal: { kind: 'bit', n: 3 }, lines: [
      '올라오느라 애썼네. 요 며칠 밤마다 반짝이는 게 통통 튀며 고개를 올라가더군. 아래로 구르는 돌은 봤어도 위로 구르는 건 처음 봤어.',
      '그걸 따라 구름이 부쩍 짙어졌네. 종을 쳐도 금세 다시 덮여. 구름 속에서 뭔가가 크게 숨을 쉬는 것 같단 말이지.',
      '지나간 자리에 부스러기가 떨어져 있을 걸세. 주워서 마고할미께 보여 드리게. 이 산을 쌓은 분이니 모르는 게 없어.'] },
    { npc: 'mago', title: '치마폭의 흙', hint: '구름바다의 요괴를 물리치고 나무꾼에게 가세요', goal: { kind: 'kill', zone: '구름바다', n: 8 }, reward: { potions: 5, gold: 1150, xpF: 0.12 }, lv: 74, lines: [
      '어디 보자. 달이 맞구나. 내가 치마에 흙을 담아 이 산을 쌓을 적에도 달은 늘 저만치 있었는데, 이렇게 부서진 건 처음 본다.',
      '달을 문 놈이 있어. 윗입술은 하늘에 닿고 아랫입술은 땅에 닿는 귀신이지. 거구귀라고 한다. 입만 커서 제가 무얼 삼키는지도 몰라.',
      '나무꾼이 그 입을 봤다더구나. 구름바다를 지나야 만날 게다. 가다가 구름이 답답하거든 종을 치거라.'] },
    { npc: 'namu', title: '하늘로 간 두레박', hint: '솔바위 벼랑의 요괴를 물리치고 마고할미에게 돌아가세요', goal: { kind: 'kill', zone: '솔바위 벼랑', n: 8 }, reward: { gear: 3, gold: 1220, xpF: 0.12 }, lv: 77, lines: [
      '제 아내는 하늘 사람입니다. 날개옷을 찾아 돌아간 뒤로, 하늘에서 두레박이 내려오기만 기다렸지요.',
      '얼마 전에 정말 내려왔습니다. 그런데 커다란 입이 구름 위로 올라오더니 두레박째 삼켜 버렸어요.',
      '입안에서 푸른 옷을 입은 아이가 손을 흔들었습니다. 무서워하지도 않고요. 벼랑을 돌아가면 빈터로 오르는 길이 있는데, 삼두매가 지키고 있습니다.'] },
    { npc: 'mago', title: '입안의 아이', hint: '구름 위 빈터에서 거구귀를 물리치세요', goal: { kind: 'boss', key: 'geogu' }, open: 'lair', lines: [
      '푸른 옷의 아이라. 그 아이는 사람 될 이를 지키는 동자다. 겁 없는 사람이 입안으로 걸어 들어오면 그제야 나와서 벗이 되지.',
      '그러니 물러서지 마라. 입을 다물면 바위보다 단단하지만, 들이마실 때는 목구멍이 훤히 드러난다. 그때 종을 쳐서 사레가 들리게 하거라.',
      '빈터의 금줄은 내가 걷어 두마. 치마폭에 흙을 담던 손이라 매듭쯤은 금방이야.'] },
    { npc: 'jongjigi', title: '제자리로 가는 달', hint: '', goal: null, end: true, reward: { gold: 4200, gear: 3, xpF: 0.16, ember: 1 }, lv: 82, lines: [
      '봤네. 달이 이가 다 맞아서 올라가더군. 구름도 발밑으로 내려갔어. 이제야 종소리가 멀리 가는구먼.',
      '그런데 말일세. 달이 환해지니까 아랫동네가 보이는데, 저잣거리에만 불빛이 하나도 없어.',
      '동자도 그러더군. 달을 깨뜨린 건 거구귀가 아니라고. 누가 아래에서 밤을 붙들고 있다고 말이야.',
      '자네가 처음 온 곳이 거기라고 했지. 돌아가 보게. 종은 내가 밤새 치고 있겠네.'] },
  ];
  const ERRANDS = {
    jongjigi: { name: '종지기 할아버지', hello: '귀는 괜찮은가.', ask: '자네라면 어찌하겠나?', steps: [
      { title: '끊어진 종줄', lv: 71, lines: ['종은 멀쩡한데 줄이 없어. 장산범이 물고 가서 비탈 여기저기 버렸네.', '짚으로 꼰 줄을 4개만 찾아 주게.'],
        goal: { kind: 'sam', n: 4 }, hint: '돌계단 비탈에서 종줄 4개', done: '침이 다 묻었구먼. 빨아서 말리면 새것이지.', reward: { gold: 1260, xpF: 0.13, potions: 5 } },
      { title: '망태에서 나오는 법', lv: 72, lines: ['망태가 날아오면 비켜서고, 잡혔을 때는 버티지 말고 단숨에 축지하게.', '4번만 헛손질하게 해 보게. 그러면 그 영감도 자네는 포기할 걸세.'],
        goal: { kind: 'act', k: 'slip', n: 4 }, hint: '망태를 비켜서거나 축지로 빠져나오기 4번', done: '망태에 구멍이 났다고 투덜대며 지나가더군.', reward: { gold: 1280, xpF: 0.13, seals: 6 } },
      { title: '종소리가 닿는 곳', lv: 75, lines: ['종은 자주 쳐야 녹이 안 슬어. 내 무릎으로는 고개를 다 못 돌아.', '구름종을 6번만 쳐 주게. 어느 종이든 좋네.'],
        goal: { kind: 'act', k: 'ring', n: 6 }, hint: '사냥터의 구름종 6번 치기', done: '다 들었네. 셋째 번은 좀 급하게 쳤더구먼.', reward: { gold: 1360, xpF: 0.13 } },
      { title: '금이 간 작은 종', lv: 79, lines: ['젊을 때 처음 만든 종이야. 금이 가서 소리가 갈라지는데, 듣다 보면 그 소리도 정이 들어.', '녹여서 새로 부을까, 이대로 둘까. 자네라면 어찌하겠나?'],
        choice: [
          { name: '그대로 처마에 단다', desc: '보상: 재주 한 점 더, 달 뜬 우물물', reply: '그래, 바람 부는 날에만 울게 두지. 첫 소리는 하나뿐이니까.', reward: { talent: 1, moon: 1, xpF: 0.14 } },
          { name: '녹여서 새로 붓는다', desc: '보상: 좋은 장비 하나, 달 뜬 우물물', reply: '쇠는 기억한다더군. 새 종에도 옛 소리가 조금은 남겠지.', reward: { gear: 3, moon: 1, xpF: 0.14 } }] },
    ] },
    mago: { name: '마고할미', hello: '숨 좀 고르거라.', ask: '어찌하면 좋겠느냐?', steps: [
      { title: '이불에 넣을 깃털', lv: 76, lines: ['산꼭대기는 여름에도 춥다. 이불을 하나 꿰매려는데 속이 모자라.', '벼랑에서 매 깃털을 4개만 주워 오너라. 크니까 넷이면 된다.'],
        goal: { kind: 'sam', set: 'feathers', n: 4 }, hint: '솔바위 벼랑에서 매 깃털 4개', done: '포근하구나. 산 하나를 덮고도 남겠다.', reward: { gold: 1400, xpF: 0.13, seals: 6 } },
      { title: '매를 앉히는 법', lv: 77, lines: ['삼두매는 머리가 셋이라 성도 세 번 난다. 셋 다 비켜 주면 제풀에 내려앉지.', '4번만 땅에 앉혀 보거라.'],
        goal: { kind: 'act', k: 'perch', n: 4 }, hint: '삼두매의 세 번 덮치기를 받아 내려앉히기 4번', done: '앉은 모습은 병아리 같지 않더냐.', reward: { gold: 1430, xpF: 0.13, potions: 5 } },
      { title: '산매의 숨바꼭질', lv: 79, lines: ['산매는 본디 고개를 넘는 사람 등을 밀어 주던 바람이었다. 구름이 짙어지니 사람을 헤매게 하는구나.', '종소리로 3번만 구름 밖에 꺼내 놓아라. 그러면 제가 바람인 걸 떠올릴 게다.'],
        goal: { kind: 'act', k: 'unfog', n: 3 }, hint: '구름 속 산매가 가까이 있을 때 종을 쳐 3번 드러내기', done: '오늘은 고개가 시원하더구나. 잘했다.', reward: { gold: 1480, xpF: 0.14 } },
      { title: '남은 흙 한 줌', lv: 81, lines: ['산을 다 쌓고 치마에 흙이 한 줌 남았다. 오래도록 어디에 쓸지 정하지 못했어.', '작은 언덕이라도 하나 더 쌓을까, 네 고향 밭에라도 뿌려 줄까. 어찌하면 좋겠느냐?'],
        choice: [
          { name: '마을 앞에 작은 언덕을 쌓는다', desc: '보상: 재주 한 점 더, 달 뜬 우물물', reply: '아이들이 미끄럼 타기 좋겠구나. 산은 원래 그렇게 쓰는 것이지.', reward: { talent: 1, moon: 1, xpF: 0.14 } },
          { name: '저잣거리 밭에 뿌린다', desc: '보상: 봉인부 16장, 엽전 2600, 달 뜬 우물물', reply: '무가 산만 하게 자라도 놀라지 마라. 내 흙은 욕심이 많거든.', reward: { seals: 16, gold: 2600, moon: 1, xpF: 0.14 } }] },
    ] },
  };
  const BOSS = { key: 'geogu', name: '거구귀', type: '나무', lv: 82, xpF: 0.18, gold: 6000, at: mv(122.5, 12) }; // 움직임은 boss-geogu.js
  const LAIR_BELLS = [[112, 13], [133, 13], [122, 21]].map(([x, y]) => mv(x, y)), REGION_BELLS = LAIR_BELLS;
  function drawFind(k, f, t) { // 줍는 것 그림: 달 부스러기, 종줄, 매 깃털
    const q = pen(f.x, f.y); shadowAt(f.x, f.y, 36);
    if (k === 'sams') { q(INK, -24, -24, 48, 24); q('#c8a050', -21, -21, 42, 18); for (let i = 0; i < 5; i++) q('#8a6428', -18 + i * 9, -21, 3, 18); q('#f0d890', -21, -21, 42, 3); q(INK, 18, -39, 9, 21); q('#e0b860', 21, -36, 3, 18); }
    else if (k === 'feathers') { q(INK, -27, -15, 57, 15); q('#a8642c', -24, -12, 45, 9); q('#e0a050', -24, -12, 45, 3); q('#f4e4c0', 21, -9, 12, 3); for (let i = 0; i < 4; i++) q('#5a3014', -18 + i * 10, -9, 3, 6); }
    else { q(INK, -15, -30, 30, 30); q('#e8c46a', -12, -27, 24, 24); q('#ffeeb0', -12, -27, 15, 12); q('#ffffff', -9, -24, 6, 3); }
    if (Math.floor(t * 3 + f.x) % 3 === 0) { q('#ffffff', 18, -42, 3, 9); q('#ffffff', 15, -39, 9, 3); }
  }
  const SMALLTALK = {
    jongjigi: ['구름종을 치면 구름이 물러나네. 한참 뒤엔 도로 덮이니 그 전에 볼일을 보게.', '종소리는 구름 위로 길을 낸다네. 헛디디지만 말게.'],
    mago: ['산이 왜 비뚤어졌냐고 묻지 마라. 치마가 좀 기울었을 뿐이다.', '구름 속 요괴는 단단하단다. 급하게 굴지 말고 종부터 치거라.'],
    namu: ['오늘도 두레박은 안 내려왔습니다. 내일은 모르지요.', '도끼는 연못에 빠뜨려도 괜찮습니다. 정직하게만 말하면요.'],
  };
  const withNpc = o => Object.fromEntries(Object.entries(o).filter(([, v]) => !v.npc || ERRANDS[v.npc]));
  const region = { id: 'gureum', town: '구름재', OX: 0, OY: 0, MW: FW, MH: H, ROOM, START: px(START), HOUSES, yard: YARD, BOARD, WELL, TENTS: [], HEALER: px(HEALER), NPCS: NPCS.map(n => ({ ...n, ...px(n.at) })), SIGHTS, HERB_SPOTS: [], BUL_PILES: [], PROPS: [], PACKS, bots: false, view: [73, 78], xpCap: 83,
    zoneOf, build, paint, scenery, over, lights, tick, use, hit, shops, drawFind, FEATHERS, WORK, BELLS, LAIR_BELLS, WARPS, cloud: { S, at: cloudy, ring, wayOpen, bell, puff: puffSpr, blobs }, cave: (x, y) => x >= W, safe: new Set(['구름재', '구름 옛길', '구름 위 빈터', '구름 위 빈터 어귀', '구름 위 빈터 문']), ropes: [{ x: 122, y: 26 }], BOSS, LAIR, bossKey: 'geogu', PLAY: window.PLAY_GUREUM || {},
    lair: { zone: '구름 위 빈터', open: '구름 위 빈터의 금줄이 풀렸다', chat: '구름 위 빈터의 금줄이 풀렸습니다! 하늘못 북쪽으로 가세요' },
    healer: { name: '솔잎차 솥 · 치유', say: '솔잎차에 숨이 트였다 (동료도 회복, 약재 2개까지 채움)', draw: (x, y, t) => drawKettle(x, y, t, 0) },
    boost: { jangsan: [3.1, 1.75, 155], inmyeon: [3.2, 1.8, 155], samjok: [2.7, 1.7, 160] }, // 낮은 지역 요괴를 이 지역에 맞게: [체력 배율, 공격 배율, 경험치]
    finds: withNpc({ bits: { name: '달 부스러기', col: '#ffe49a', done: '달 부스러기를 다 모았다 · 마고할미에게 보여 주세요' }, sams: { npc: 'jongjigi', name: '종줄', col: '#e0b860', done: '종줄을 다 찾았다 · 종지기 할아버지에게 돌아가세요' }, feathers: { npc: 'mago', name: '매 깃털', col: '#e0a050', done: '매 깃털을 다 찾았다 · 마고할미에게 돌아가세요' } }),
    goalAt: { '돌계단 비탈': [25, 44, '돌계단 비탈'], '구름바다': [73, 36, '구름바다'], '솔바위 벼랑': [116, 79, '솔바위 벼랑'], '하늘못': [118, 42, '하늘못'], geogu: [122, 27, '구름 위 빈터'] },
    exits: [{ to: 'dokjang', hit: (x, y) => x < 1.6 && y > 77 && y < 85, at: [141, 86], how: '구름을 등지고 비탈을 내려간다', tag: ['도깨비 장 가는 길', 3.4, 80] }], dirt: new Set(['구름재']),
    pal: { '구름 옛길': 'skygrass', '구름재': 'skygrass', '돌계단 비탈': 'skyslope', '구름바다': 'cloudsea', '솔바위 벼랑': 'skycliff', '하늘못': 'skylake', '구름 위 빈터': 'cloudtop', '구름 위 빈터 어귀': 'cloudtop', '구름 위 빈터 문': 'cloudtop' },
    kinds: { '돌계단 비탈': [M, N], '구름바다': [C, R], '솔바위 벼랑': [D, M, N], '하늘못': [C, D, F] }, zoneLv: { '돌계단 비탈': 70, '구름바다': 73, '솔바위 벼랑': 76, '하늘못': 79 },
    box: { '구름재': [48, 58, 99, 99], '구름 옛길': [0, 56, 101, 102], '돌계단 비탈': [0, 0, 54, 60], '구름바다': [49, 0, 101, 60], '솔바위 벼랑': [96, 49, 146, 102], '하늘못': [96, 0, 146, 54], '구름 위 빈터': ROOM.out, '구름 위 빈터 어귀': [104, 0, 141, 29], '구름 위 빈터 문': [104, 0, 141, 29] } };
  window.REGION_GUREUM = { region, id: 'gureum', name: '구름재', lv: [70, 82], w: W, h: H, T, TOWN: YARD.box, LAIR, ROADS, HOUSES, BOARD, WELL, START, EXIT, NPCS, HEALER, SIGHTS, zoneOf, build, YOKAI, EVOLVE, QUESTS, STORY, ERRANDS, BITS, SAMS, WORK, BOSS, POSTS: [], LAIR_POSTS: [], SMALLTALK, PACKS };
})();
