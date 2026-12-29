// PROTOTYPE - NOT FOR PRODUCTION
// 코덱스로 받은 맵 요소(나무·바위·풀·명소·길가)를 지역에 놓는다 (MAP-PARTS-001). 첫 지역은 장승골.
// 그림 자료는 map-parts-data.js (samples/map-parts-01/pixel.py가 만든다). 점 하나가 화면 2칸이고, 발밑은 맨 아랫줄 가운데다.
// 칸 지도(막힌 자리)·사람·요괴·퀘스트 자리는 건드리지 않는다. 그림만 바꿔 놓고, 자리의 무작위는 모두 칸 좌표의 해시라 언제나 같다.
//   MAPART.on()                      지금 땅에 새 요소를 놓는가 (밤 지역도 낮과 같은 땅이다)
//   MAPART.treeKind(구역, tx, ty)    그 칸의 나무 이름 (없으면 null → 예전 나무)
//   MAPART.isTree(kind) · tree(kind, v)
//   MAPART.rock(구역, tx, ty) · plant(구역, tx, ty)   그 칸에 세울 것 { k: 'mpart', ... } 또는 null
//   MAPART.post(x, y, v) · kiln(x, y, t) · draw(이름, x, y, a)   그렸으면 true (아니면 예전 그림을 그린다)
//   MAPART.sights(L, near)           명소 그림을 그리기 목록 L에 더한다 · MAPART.has(명소 이름)
window.MAPART = (() => {
  const D = window.MAP_PARTS_DATA || {}, S = 2, C = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', made = {}, V = ['a', 'b', 'c'];
  // 지역마다: 구역의 나무 [이름, 몫], 바위, 풀이 돋는 정도, 명소 이름 → [그림, 옆으로, 아래로 옮길 칸, 바닥에 깔리나]
  const LANDS = {
    jangseung: {
      trees: { '솔숲': [['tree-pine-straight', 0.55], ['tree-pine-bent', 0.45]], '옛 광산': [['tree-dead', 0.7], ['tree-pine-bent', 0.3]],
        '숯가마 골': [['tree-oak', 0.5], ['tree-stump', 0.3], ['tree-pine-straight', 0.2]], '장승 고개': [['tree-pine-bent', 0.5], ['tree-oak', 0.25], ['tree-pine-straight', 0.25]] },
      low: new Set(['tree-stump']), walls: (x, y) => x <= 0 || y <= 0 || x >= 145 || y >= 101 || y === 50 || x === 59 || x === 76, // 구역을 가르는 줄에는 낮은 그루터기를 세우지 않는다
      rocks: { '옛 광산': ['rock-ore', 'rock-moss'], '*': ['rock-moss'] }, keepRock: [97, 24, 128, 50], // 지네 굴의 바위 방은 예전 그대로
      plants: { '솔숲': 0.05, '옛 광산': 0.02, '숯가마 골': 0.04, '장승 고개': 0.04 }, skip: ['장승골', '지네 굴'],
      sights: { '고개 돌무더기': ['sight-cairn', 0, -2.0], '늙은 소나무 샘': ['sight-pine-spring', -2.8, -0.7], '산신각 터': ['sight-sansingak', 0, 2.0], '숯막 자리': ['sight-hut', 0, 2.0], '무너진 갱도': ['sight-mine', 0, 2.0], '녹물 웅덩이': ['sight-rust-pool', 0, 2.1, true] },
      extra: { '큰 숯가마': [['charcoal-heap', 3.1, 1.2]], '무너진 갱도': [['minecart', 4.6, 2.2]] },
      posts: ['post-jangseung-a', 'post-jangseung-b', 'post-jangseung-c'], kiln: true, work: true,
    },
    sogeum: {
      trees: { '솔밭 모래': [['tree-seapine', 0.6], ['tree-seapine-wind', 0.4]], '염전': [['tree-driftwood', 0.6], ['tree-seapine-wind', 0.4]], '갯바위': [['tree-seapine-wind', 1]], '갯벌': [['tree-driftwood', 1]] },
      low: new Set(), walls: () => false,
      rocks: { '갯바위': ['rock-shore'], '갯벌': ['rock-mud'], '솔밭 모래': ['rock-sand'], '염전': ['rock-sand'] }, keepRock: [93, 55, 124, 80], // 검은 바위 터 어귀의 바위는 예전 그대로
      plants: { '염전': 0.03, '솔밭 모래': 0.05, '갯벌': 0.035, '갯바위': 0.02 },
      plantKinds: { '염전': ['plant-saltwort', 'plant-reed'], '솔밭 모래': ['plant-beachgrass'], '갯벌': ['plant-saltwort', 'plant-reed'], '갯바위': ['plant-beachgrass'] },
      noPlant: (x, y) => (window.REGION_SOGEUM.PANS || []).some(([a, b, w, h]) => x >= a - 1 && y >= b - 1 && x <= a + w && y <= b + h), // 소금판에는 풀이 없다
      sights: { '소금 굽는 벗집': ['sight-salt-hut', 0, 0.3], '무너진 소금 창고': ['sight-salt-shed', 0, 2.0], '솔바람 샘': ['sight-pine-well', -2.9, -0.6], '모래 언덕 돌탑': ['sight-dune-pagoda', 0, -2.0],
        '뻘에 박힌 배': ['sight-wreck', 0, 0.9], '물고기 가두던 돌살': ['sight-fish-weir', 0, -2.0], '해신당 터': ['sight-haesindang', 0, 2.0], '거북 바위': ['sight-turtle-rock', 0, -2.0] },
      extra: { '소금 굽는 벗집': [['salt-heap', -8.2, 1.4], ['salt-sacks', 8.2, 1.4]], '무너진 소금 창고': [['salt-sacks', 4.6, 2.2]], '뻘에 박힌 배': [['anchor-rope', 3.6, 1.2]], '물고기 가두던 돌살': [['clam-baskets', 3.6, 0.6]], '해신당 터': [['net-poles', -5.0, 2.2], ['fish-rack', 5.2, 2.2]], '거북 바위': [['jars-jeotgal', -3.8, 0.4]] },
      posts: [],
    },
    seolpi: { // 눈 고장: 황태 덕장 · 얼음 호수 · 온천 골 · 눈보라 봉우리
      trees: { '황태 덕장': [['tree-snowpine', 0.6], ['tree-birch-winter', 0.4]], '얼음 호수': [['tree-birch-winter', 0.6], ['tree-snowfir', 0.4]], '온천 골': [['tree-birch-winter', 0.5], ['tree-snowfir', 0.5]], '눈보라 봉우리': [['tree-snowfir', 0.5], ['tree-snowpine', 0.25], ['tree-snow-dead', 0.25]], '설피마을': [['tree-snowfir', 0.55], ['tree-snowpine', 0.45]], '해 삼킨 터': [['tree-snowfir', 0.6], ['tree-snow-dead', 0.4]] },
      grove: true, // 마을 둘레에 섞이던 층층 전나무(towns-art.js) 대신 눈 덮인 나무를 쓴다
      low: new Set(), walls: () => false,
      rocks: { '얼음 호수': (x, y) => window.REGION_SEOLPI.region.ice(x + 0.5, y + 0.5) ? ['rock-ice'] : ['rock-snow'], '온천 골': (x, y) => window.REGION_SEOLPI.region.spring(x + 0.5, y + 0.5, 4) ? ['rock-steam'] : ['rock-snow'], '*': ['rock-snow'] }, keepRock: [20, 7, 46, 28], // 해 삼킨 터는 예전 그대로
      plants: { '황태 덕장': 0.04, '얼음 호수': 0.035, '온천 골': 0.04, '눈보라 봉우리': 0.035 },
      plantKinds: { '황태 덕장': ['plant-snowbush', 'plant-wintergrass'], '얼음 호수': ['plant-wintergrass', 'plant-snowbush'], '온천 골': ['plant-wintergrass', 'plant-snowbush'], '눈보라 봉우리': ['plant-snowbush', 'plant-wintergrass'] },
      noPlant: (x, y) => { const R = window.REGION_SEOLPI.region; return R.ice(x + 0.5, y + 0.5) || R.spring(x + 0.5, y + 0.5, 1.4); }, // 얼음과 온천에는 풀이 없다
      sights: { '바람막이 돌담': ['sight-windwall', 0, 2.0], '덕장 서낭 돌탑': ['sight-rack-cairn', 0, -2.0], '얼음에 갇힌 배': ['sight-ice-boat', 0, 0.9], '김 서린 돌탑': ['sight-steam-cairn', 0, -2.0], '얼어붙은 산막 터': ['sight-sanmak', 0, 2.0] },
      extra: { '얼음 낚시터': [['sight-ice-fishing', -3.4, 0.6], ['ice-saw', 3.4, 1.0]], '너럭바위 온천': [['sight-hotspring-set', -6.2, 1.0], ['snow-jars', 6.0, 1.6]], '바람막이 돌담': [['hwangtae-bundles', 4.8, 2.2]], '덕장 서낭 돌탑': [['sled-wood', 3.6, 0.8]], '얼어붙은 산막 터': [['snowshoe-rack', 4.6, 2.2]] },
      posts: [],
    },
    dokjang: { // 해 질 녘 도깨비 장터: 안개 벌 · 메밀밭 · 버려진 절 · 황금 굴
      trees: { '안개 벌': [['tree-willow-mist', 0.6], ['tree-marsh-snag', 0.4]], '메밀밭': [['tree-persimmon', 0.55], ['tree-maple-red', 0.45]], '버려진 절': [['tree-ginkgo-old', 0.4], ['tree-maple-red', 0.3], ['tree-pine-bent', 0.3]], '황금 굴': [['tree-dead', 1]] },
      low: new Set(), walls: () => false,
      rocks: { '안개 벌': ['rock-marsh'], '메밀밭': ['rock-field'], '버려진 절': ['rock-temple'], '황금 굴': ['rock-gold'] }, keepRock: [101, 7, 127, 28], // 금돼지 터 어귀는 예전 그대로
      plants: { '안개 벌': 0.02, '메밀밭': 0.03, '버려진 절': 0.04 },
      plantKinds: { '안개 벌': ['plant-reed'], '메밀밭': ['plant-buckwheat'], '버려진 절': ['plant-fern', 'plant-goblin-mushroom'], '황금 굴': ['plant-goblin-mushroom'] },
      sights: { '메밀 연자방아': ['sight-stone-mill', 0, 0.4], '무너진 메밀 곳간': ['sight-buck-barn', 0, 2.0], '무너진 탑': ['sight-broken-pagoda', 0.3, 0.4], '이끼 낀 돌부처': ['sight-moss-buddha', 0, 0.4], '금빛 우물': ['sight-gold-well', 0, 0.4], '보물 무덤': ['sight-treasure-mound', 0, 0.4] },
      extra: { '안개 못': [['pond-stakes', -4.4, 1.2]], '메밀 연자방아': [['buck-sheaves', 3.6, 0.9], ['scarecrow', -4.2, 1.0]], '무너진 메밀 곳간': [['buck-sheaves', 4.8, 2.2]], '무너진 탑': [['stone-lantern', -3.2, 0.9]], '이끼 낀 돌부처': [['stone-lantern', 2.6, 0.8]], '금빛 우물': [['gold-chest', -3.2, 0.8]], '보물 무덤': [['gold-chest', 3.6, 0.8]] },
      posts: [],
    },
  };
  const land = () => (window.MAP_PARTS_OFF ? null : LANDS[landId()]) || null, on = () => !!land();
  function get(n) { // 이름 → { c 그림 판, w, h, px }
    if (n in made) return made[n]; const d = D[n]; if (!d) return made[n] = null;
    const [w, pal, s] = d, h = s.length / w, P = pal.split(' ').map(c => [1, 3, 5].map(i => parseInt(c.substr(i - 1, 2), 16))), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), I = g.createImageData(w, h); for (let i = 0; i < s.length; i++) { const k = C.indexOf(s[i]); if (k < 0) continue; I.data.set([P[k][0], P[k][1], P[k][2], 255], i * 4); }
    g.putImageData(I, 0, 0); return made[n] = { c, w, h, px: S, still: /stump|dead|driftwood|birch-winter|snag/.test(n) };
  }
  const pick = (list, r) => { let a = 0; for (const [n, p] of list) { a += p; if (r < a) return n; } return list[list.length - 1][0]; };
  function treeKind(z, tx, ty) { const M = land(), L = M && M.trees[z]; if (!L) return null; let n = pick(L, hash(tx * 7 + 3, ty * 11 + 5)); if (M.low.has(n) && M.walls(tx, ty)) n = L[0][0]; return get(n + '-a') ? n : null; }
  const grove = () => { const M = land(); return !!(M && M.grove); };
  const isTree = k => typeof k === 'string' && k.startsWith('tree-') && !!get(k + '-a'), tree = (k, v) => get(k + '-' + V[v % 3]) || get(k + '-a');
  const inBox = (B, x, y) => B && x >= B[0] && x <= B[2] && y >= B[1] && y <= B[3];
  function rock(z, tx, ty) { const M = land(); if (!M || inBox(M.keepRock, tx, ty) || (REGION.ROOM && tx >= REGION.ROOM.landW)) return null; /* 보스 방 둘레는 굴 벽으로 그린다 (BOSS-ROOM-001) */ let L = M.rocks[z] || M.rocks['*']; if (typeof L === 'function') L = L(tx, ty); if (!L) return null; const b = L[Math.floor(hash(tx + 31, ty + 77) * L.length)], n = b + '-' + V[Math.floor(hash(tx * 3 + 9, ty + 4) * 3)], s = get(n) || get(b + '-a'); if (!s) return null;
    return { k: 'mpart', spr: s, x: (tx + 0.5 + (hash(tx, ty + 8) - 0.5) * 0.16) * TS, y: (ty + 0.96) * TS, sh: s.w * 1.7 }; }
  let keep = null, keepFor = null; // 퀘스트 물건·놀이 자리 둘레에는 풀을 두지 않는다
  function plant(z, tx, ty) { const M = land(), p = M && M.plants[z]; if (!p || hash(tx * 5 + 2, ty * 3 + 71) >= p || (M.noPlant && M.noPlant(tx, ty))) return null;
    if (keepFor !== REGION) { keepFor = REGION; const W = REGION.WORK || {}; keep = [...(REGION.SAMS || []), ...(REGION.BITS || []), ...(REGION.POSTS || []), ...(W.lamp || []), ...(W.rock || []), ...((W.raise || {}).from || []), ...((W.raise || {}).to || []), ...((W.kiln || {}).wood || []), ...(REGION.SIGHTS || []).map(q => [q.x, q.y])]; }
    if (keep.some(([a, b]) => Math.abs(a - tx) <= 3 && Math.abs(b - ty) <= 3)) return null;
    const K = M.plantKinds && M.plantKinds[z], fern = !K && hash(tx + 17, ty * 9) < 0.55, n = (K ? K[Math.floor(hash(tx + 17, ty * 9) * K.length)] + '-' : fern ? 'plant-fern-' : 'plant-bush-') + V[Math.floor(hash(tx, ty * 2 + 1) * 2)], s = get(n); if (!s) return null;
    return { k: 'mpart', spr: s, x: (tx + 0.5 + (hash(tx + 5, ty) - 0.5) * 0.5) * TS, y: (ty + 0.5 + hash(tx, ty + 5) * 0.4) * TS, flat: fern, sh: fern ? 0 : s.w * 1.5 }; }
  function put(s, x, y, a, sh) { if (sh) shadowAt(x, y, sh); ctx.imageSmoothingEnabled = false; if (a != null) ctx.globalAlpha = a; ctx.drawImage(s.c, Math.round(x) - Math.round(s.w / 2) * S, Math.round(y) - s.h * S + S, s.w * S, s.h * S); if (a != null) ctx.globalAlpha = 1; }
  function draw(n, x, y, a, sh) { const s = on() && land().work && get(n); if (!s) return false; put(s, x, y, a, sh == null ? s.w * 1.6 : sh); return true; }
  function post(x, y, v) { const M = land(), s = M && M.posts.length && get(M.posts[v % M.posts.length]); if (!s) return false; shadowAt(x, y, 48); const a = ctx.globalAlpha; put(s, x, y); ctx.globalAlpha = a; return true; } // 부르는 쪽이 정한 비침을 그대로 쓴다
  function kiln(x, y, t) { const s = on() && land().kiln && get('sight-kiln'); if (!s) return false; put(s, x, y, null, 170); const mx = x - s.w * 0.52, my = y - s.h * 0.42, g = 0.75 + 0.25 * Math.sin(t * 6); // 아궁이의 불빛과 굴뚝 연기는 예전처럼 움직인다
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; light(mx, my, 80, [255, 130, 50], 0.42 * g); ctx.restore(); ctx.globalAlpha = 1;
    for (let k = 0; k < 4; k++) { const u = (t * 0.25 + k / 4) % 1, r = 8 + Math.round(u * 5) * 2; ctx.fillStyle = `rgba(190,184,180,${0.4 * (1 - u)})`; ctx.fillRect(x - r / 2 + Math.round(Math.sin(u * 5 + k) * 4) * 2, y - s.h * S - Math.round(u * 34) * 2, r, r); } return true; }
  function sights(L, near) { const M = land(); if (!M) return;
    for (const Q of REGION.SIGHTS || []) { const list = [...(M.sights[Q.n] ? [M.sights[Q.n]] : []), ...(M.extra[Q.n] || [])];
      for (const [n, dx, dy, flat] of list) { const s = get(n), x = (Q.x + 0.5 + dx) * TS, y = (Q.y + 0.5 + dy) * TS; if (!s || !near(x, y - (flat ? s.h * S : 0))) continue;
        L.push({ y: flat ? -1e6 : y, box: flat ? null : [x - s.w * S * 0.4, x + s.w * S * 0.4, y - s.h * S, y - 14], d: a => put(s, x, y, flat ? null : a, flat ? 0 : s.w * 1.7) }); } } }
  let hid = null, hidFor = null; // 새 그림을 놓은 명소(터·돌무더기)의 옛 돌바닥과 무너진 담 자리. 그림만 감추고 막힌 자리는 그대로다
  function hide(tx, ty) { const M = land(); if (!M) return false;
    if (hidFor !== REGION) { hidFor = REGION; hid = new Set(); for (const Q of REGION.SIGHTS || []) if (has(Q.n) && (Q.k === 'ruin' || Q.k === 'cairn')) for (let y = Q.y - 3; y <= Q.y + 3; y++) for (let x = Q.x - 3; x <= Q.x + 3; x++) { const dx = x - Q.x, dy = y - Q.y; if (Q.k === 'ruin' ? Math.abs(dy) <= 2 : Math.hypot(dx, dy * 1.2) < 1.6) hid.add(x + ',' + y); } }
    return hid.has(tx + ',' + ty); }
  const has = n => { const M = land(); return !!(M && M.sights[n] && get(M.sights[n][0])); }; // 그 명소를 새 그림으로 그리는가
  return { S, on, get, has, hide, grove, treeKind, isTree, tree, rock, plant, put, draw, post, kiln, sights, LANDS };
})();
