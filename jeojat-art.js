// PROTOTYPE - NOT FOR PRODUCTION
// 저잣거리 지역의 새 배경 (JEOJAT-LOOK-001): 땅을 촘촘하게 다시 굽고, 담·울타리·천막을 세워 그리고, 새 나무와 집을 건넨다.
// 땅은 8×8칸 덩이로 나눠 다른 일꾼(Worker)이 굽는다. 아직 안 구운 곳은 index.html이 구운 예전 땅(MAP)이 밑에 보인다. 굴속(x 132칸부터)은 예전 그대로다.
// 충돌·자리·밸런스는 건드리지 않는다. 그림의 무작위는 모두 자리로 정해지는 해시라 언제나 같은 그림이 나온다.
//   JLOOK.on()                 지금 땅이 저잣거리인가 (밤도 같은 땅이다)
//   JLOOK.build()              지도를 구운 뒤 한 번: 칸 표를 뽑는다
//   JLOOK.ground(cx, cy)       땅을 그린다 (ctx는 화면 왼쪽 위가 0)
//   JLOOK.covered(cx, cy)      화면이 새 땅으로 다 덮이는가 (그러면 예전 땅은 그리지 않는다)
//   JLOOK.warm(x, y)           그 자리 둘레를 미리 구워 둔다
//   JLOOK.stand(L, cx, cy)     담·문·살림살이처럼 서 있는 것을 L에 더한다
//   JLOOK.tree(kind, v) · house(h) · gate(열림) · smoke(o, t, a) · behind(L)
window.JLOOK = (() => {
  const U = 24, S = 2, N = 8, KEEP = 140, FAR = 132; // 칸당 점, 점 크기, 덩이 한 변의 칸, 들고 있을 덩이 수, 굴이 시작되는 칸
  const LOOK = { // A안의 색 (대표님이 고르신 방향)
    path: ['#6a5036', '#836748', '#9a7d59', '#ad9069', '#bea27a', '#d0b790'], moss: '#4c5a46', foam: '#deeef0',
    bump: 0.12, dith: 0.13, flowers: 0.1, petals: ['#fff2c0', '#f0b8d0', '#ffffff', '#f6d060'], pistil: '#f0c040', leaf: ['#c8702a', '#a84a22', '#d8963a'],
    hedge: ['#1e4428', '#2f6434', '#4a8640', '#6ea850', '#96c464'], hedgeFlower: '#f0b0c8' };

  // ---- 땅 덩이 하나를 굽는 함수. 일꾼에게 글자로 건네므로 바깥 것을 쓰지 않는다 ----
  // T: { x0, y0, w, h, ground, pal, code, shade, stones, C, P } · (cx, cy)는 덩이 번호 → 192×192점의 색
  function bakeChunk(T, cx, cy) {
    const U = 24, N = 8, GRASS = 0, PATH = 1, WATER = 3, STONE = 4, FORGE = 5, TREE = 4, ROCK = 9, C = T.C;
    const RT = bakeChunk.RT || (bakeChunk.RT = Float32Array.from({ length: 65536 }, (_, i) => { const s = Math.sin((i & 255) * 127.1 + (i >> 8) * 311.7) * 43758.5453; return s - Math.floor(s); }));
    const H = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, cl = (v, a, b) => v < a ? a : v > b ? b : v, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const vn = (x, y, s) => { x /= s; y /= s; const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), r0 = (b & 255) << 8, r1 = (b + 1 & 255) << 8, a0 = a & 255, a1 = a + 1 & 255; return (RT[r0 | a0] + (RT[r0 | a1] - RT[r0 | a0]) * p) * (1 - q) + (RT[r1 | a0] + (RT[r1 | a1] - RT[r1 | a0]) * p) * q; };
    const idx = (x, y) => cl(y - T.y0, 0, T.h - 1) * T.w + cl(x - T.x0, 0, T.w - 1), ground = (x, y) => T.ground[idx(x, y)], pal = (x, y) => T.P[T.pal[idx(x, y)]];
    const ax = cx * N, ay = cy * N; let wet = false; for (let y = ay - 3; y < ay + N + 3 && !wet; y++) for (let x = ax - 3; x < ax + N + 3; x++) if (ground(x, y) === WATER) { wet = true; break; }
    // M: 옆 덩이와 이어지게 더 넓게 따지는 테두리. 물은 물가에서 36점까지 깊어지므로 넉넉히
    const M = wet ? 48 : 16, Q = N * U, W = Q + M * 2, bx = ax * U - M, by = ay * U - M, gt = new Uint8Array(W * W), ds = new Uint8Array(W * W).fill(60);
    for (let y = 0, i = 0; y < W; y++) for (let x = 0; x < W; x++, i++) { const X = x + bx, Y = y + by; let k = ground(Math.floor(X / U), Math.floor(Y / U)); if (k !== STONE) { const q = ground(Math.floor((X + (vn(X + 900, Y + 900, 34) - 0.5) * 26 + (vn(X + 900, Y + 300, 9) - 0.5) * 6) / U), Math.floor((Y + (vn(X + 300, Y + 900, 34) - 0.5) * 26 + (vn(X, Y + 700, 9) - 0.5) * 6) / U)); if (q !== STONE) k = q; } gt[i] = k; }
    const dry = k => k >= FORGE ? PATH : k; // 길과 쇠부리터 흙은 한 땅으로 이어진다
    for (let y = 0, i = 0; y < W; y++) for (let x = 0; x < W; x++, i++) { const g = dry(gt[i]); if ((x && dry(gt[i - 1]) !== g) || (y && dry(gt[i - W]) !== g) || (x < W - 1 && dry(gt[i + 1]) !== g) || (y < W - 1 && dry(gt[i + W]) !== g)) ds[i] = 0; else { if (x) ds[i] = Math.min(ds[i], ds[i - 1] + 1); if (y) ds[i] = Math.min(ds[i], ds[i - W] + 1); } }
    for (let y = W - 2; y >= 0; y--) for (let x = W - 2; x >= 0; x--) { const i = y * W + x; ds[i] = Math.min(ds[i], ds[i + 1] + 1, ds[i + W] + 1); }
    // 높낮이: 빛 받는 쪽과 그늘진 쪽. (Q+3)² 만 쓴다
    const E = Q + 3, hm = new Float32Array(E * E); for (let y = 0; y < E; y++) for (let x = 0; x < E; x++) { const X = x - 2 + ax * U, Y = y - 2 + ay * U, u = X * 1.6 + 5000, v = Y * 1.8 + 5000; hm[y * E + x] = (vn(u, v, 90) * 0.5 + vn(u + 77, v + 31, 38) * 0.3 + vn(u + 9, v + 200, 15) * 0.2) * 7 + vn(X + 5000, Y + 5000, 5) * 1.1; }
    // 그림자 [종류 0 둥근 것 · 1 네모, x, y, 너비, 높이, 진하기] (칸 단위)
    const dark = new Float32Array(Q * Q); for (let n = 0; n < T.shade.length; n += 6) { const round = !T.shade[n], x = (T.shade[n + 1] - ax) * U, y = (T.shade[n + 2] - ay) * U, w = T.shade[n + 3] * U, h = T.shade[n + 4] * U, k = T.shade[n + 5], x0 = round ? x - w : x, y0 = round ? y - h : y; if (x0 > Q || y0 > Q || x + w < 0 || y + h < 0) continue;
      for (let j = Math.max(0, Math.round(y0)); j < Math.min(Q, y + h); j++) for (let i = Math.max(0, Math.round(x0)); i < Math.min(Q, x + w); i++) { let v = k; if (round) { const e = ((i - x) / w) ** 2 + ((j - y) / h) ** 2; if (e >= 1) continue; v = k * Math.min(1, (1 - e) * 2.6); } if (v > dark[j * Q + i]) dark[j * Q + i] = v; } }
    const D = new Uint8ClampedArray(Q * Q * 4), at = (P, t) => P[cl(Math.floor(t * P.length), 0, P.length - 1)];
    for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) { const i = (y + M) * W + x + M, X = x + ax * U, Y = y + ay * U, k = gt[i], e = ds[i], b4 = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5, s = hm[Math.min(E - 1, y + 3) * E + Math.min(E - 1, x + 3)] - hm[y * E + x]; let q;
      if (k === GRASS) { const P = pal(Math.floor((X + (vn(X + 3000, Y + 3000, 40) - 0.5) * 60 + b4 * 14) / U), Math.floor(Y / U)); q = e < 1 ? P[0] : e < 2 ? P[5] : at(P, 0.45 - s * C.bump + (vn(X + 2000, Y * 2 + 2000, 120) - 0.5) * 0.34 + (vn(X + 20, Y + 4000, 26) - 0.5) * 0.24 + b4 * C.dith); }
      else if (k === PATH || k >= FORGE) { const P = k >= FORGE ? (T.D ? T.D[k - FORGE] : C.forge) : C.path; q = e < 3 ? at(P, 0.2 + b4 * 0.12) : at(P, 0.6 + (vn(X + 4000, Y + 4000, 60) - 0.5) * 0.42 + (vn(X + 40, Y * 1.6 + 1000, 20) - 0.5) * 0.24 - s * 0.05 + b4 * C.dith); }
      else if (k === STONE) { const row = Math.floor(Y / 12), off = (row & 1) * 9, sx = ((X + off) % 18 + 18) % 18, sy = (Y % 12 + 12) % 12, n = H(Math.floor((X + off) / 18), row), P = C.stone; q = !sx || !sy ? (vn(X, Y + 900, 20) > 0.6 ? C.moss : P[0]) : P[cl(Math.floor(2.6 + n * 1.8 + (sx === 1 || sy === 1 ? 1 : 0) - (sx === 17 || sy === 11 ? 1 : 0) + (vn(X, Y + 50, 5) - 0.5) * 0.9), 1, 6)]; }
      else { const P = C.water; q = e < 2 ? C.foam : e < 4 ? P[7] : at(P, 0.94 - Math.min(e, 36) / 36 * 0.8 + (vn(X + 700, Y * 2.4 + 700, 22) - 0.5) * 0.24 + b4 * 0.08); }
      const o = (y * Q + x) * 4, sh = dark[y * Q + x] > (b4 + 0.5) * 0.8; D[o] = sh ? q[0] * 0.6 : q[0]; D[o + 1] = sh ? q[1] * 0.65 : q[1]; D[o + 2] = sh ? q[2] * 0.76 + 12 : q[2]; D[o + 3] = 255; }
    // 잔 그림: 풀포기, 자갈, 꽃, 낙엽, 연잎, 갈대. 뭉쳐서 두고 빈 곳을 남긴다
    const f = (q, x, y, w = 1, h = 1) => { x = Math.round(x); y = Math.round(y); const x1 = Math.min(Q, x + Math.round(w)), y1 = Math.min(Q, y + Math.round(h)); for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) { const o = (j * Q + i) * 4; D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; } };
    const raw = (x, y) => { x = Math.round(x) + M; y = Math.round(y) + M; return x < 0 || y < 0 || x >= W || y >= W ? -1 : y * W + x; }, kind = (x, y) => { const i = raw(x, y); return i < 0 || ds[i] < 5 ? -1 : dry(gt[i]); };
    for (let ty = ay - 2; ty <= ay + N; ty++) for (let tx = ax - 2; tx <= ax + N; tx++) { const c = T.code[idx(tx, ty)], h = (a, b = 0) => H(tx * 7 + a, ty * 11 + b), pi = T.pal[idx(tx, ty)], P = T.P[pi], lush = vn(tx + 60, ty + 90, 3.2), X0 = (tx - ax) * U, Y0 = (ty - ay) * U;
      for (let k = 0; k < (T.thin && T.thin.includes(pi) && h(9) < 0.8 ? 0 : lush > 0.52 ? 6 : 2); k++) { const x = X0 + h(k, 1) * U, y = Y0 + h(k, 2) * U; if (kind(x, y) !== GRASS) continue; const big = h(k, 3) < 0.4; f(P[1], x - 3, y, 7, 1); for (let j = -3; j < 4; j++) { if (!big && Math.abs(j) > 2) continue; const n = 2 + H(tx * 31 + k * 7 + j, ty) * (big ? 5 : 3) - Math.abs(j) * 0.5; f(P[j < 0 ? 3 : 2], x + j, y - n, 1, n); f(P[5], x + j, y - n); } }
      if (T.bare.includes(pi)) { if (pi === T.fall && h(70) < 0.3) for (let k = 0; k < 4; k++) { const x = X0 + h(k, 71) * U, y = Y0 + h(k, 72) * U; if (kind(x, y) === GRASS) f(C.leaf[k % 3], x, y, 3, 2); } }
      else if (h(40) < C.flowers && c !== TREE) { const q = C.petals[Math.floor(h(41) * C.petals.length)]; for (let k = 0; k < 4 + h(42) * 4; k++) { const x = X0 + h(k, 43) * 1.2 * U, y = Y0 + h(k, 44) * U; if (kind(x, y) !== GRASS) continue; f(P[1], x + 1, y + 2, 1, 3); f(q, x, y, 3, 2); f(q, x + 1, y - 1, 1, 4); f(C.pistil, x + 1, y); } }
      if (h(50) < 0.5) { const x = X0 + h(51) * U, y = Y0 + h(52) * U; if (kind(x, y) === PATH) { const w = 2 + h(53) * 4, p = C.path; f(p[0], x, y + 1, w, 2); f(p[4], x, y, w, 2); f(p[5], x, y, w - 1, 1); } }
      if (wet && !T.cold.includes(pi)) { if (h(60) < 0.2) { const x = X0 + h(61) * U, y = Y0 + h(62) * U, i = raw(x, y); if (i >= 0 && gt[i] === WATER && ds[i] > 9) { f([28, 74, 42], x - 5, y - 2, 11, 6); f([62, 138, 68], x - 4, y - 3, 9, 6); f([96, 172, 88], x - 3, y - 3, 5, 2); f(C.water[4], x + 1, y - 3, 1, 3); if (h(63) < 0.45) { f([244, 144, 184], x - 1, y - 6, 5, 3); f([255, 226, 238], x, y - 7, 3, 3); f([248, 208, 64], x + 1, y - 5); } } }
        for (let k = 0; k < 5; k++) { const x = X0 + h(k, 65) * U, y = Y0 + h(k, 66) * U, i = raw(x, y); if (i < 0 || gt[i] !== GRASS || ds[i] < 1 || ds[i] > 4) continue; const j = raw(x, y + 8), l = raw(x, y - 8), r = raw(x + 8, y), q = raw(x - 8, y); if (![j, l, r, q].some(v => v >= 0 && gt[v] === WATER)) continue; const n = 8 + h(k, 67) * 8; f([31, 74, 38], x, y - n, 1, n); f([74, 138, 62], x + 1, y - n + 3, 1, n - 3); f([42, 90, 46], x + 3, y - n * 0.7, 1, n * 0.7); f([110, 164, 82], x, y - n, 1, 2); if (h(k, 68) < 0.4) { f([90, 52, 24], x, y - n - 4, 2, 5); f([140, 90, 48], x, y - n - 4, 1, 4); } } }
      if (c === ROCK) { const R = T.rock, x0 = X0 + 12 - (R.w >> 1), y0 = Y0 + 25 - R.h; for (let y = 0, o = 0; y < R.h; y++) for (let x = 0; x < R.w; x++, o += 4) if (R.d[o + 3]) f([R.d[o], R.d[o + 1], R.d[o + 2]], x0 + x, y0 + y); } }
    for (const [x, y] of T.stones) { const X = (x - ax) * U, Y = (y - ay) * U, w = 13 + Math.floor(H(x, y) * 5), p = C.stone; if (X < -20 || Y < -20 || X > Q + 20 || Y > Q + 20) continue; f(C.path[0], X - w / 2, Y - 3, w, 10); f(C.path[0], X - w / 2 + 1, Y - 4, w - 2, 12); f(p[4], X - w / 2 + 1, Y - 3, w - 2, 8); f(p[6], X - w / 2 + 2, Y - 3, w - 4, 1); f(p[3], X - w / 2 + 1, Y + 4, w - 2, 2); f(p[3], X - w / 2 + 4, Y, 4, 1); }
    return D;
  }

  // ---- 칸 표와 서 있는 것 ----
  let T = null, STAND = [], gen = 0; const chunks = new Map(), busy = new Set(), memo = {}, once = (k, fn) => memo[k] || (memo[k] = fn()), key = (a, b) => a + ',' + b;
  const on = () => landId() === 'jeojat', tileOf = (x, y) => inMap(x, y) ? G[gI(x, y)] : TL.TREE, fam = c => YARD_KIT.fam(c);
  // ---- 다른 지역의 땅 (MAP-PARTS-001): 저잣거리와 같은 붓으로 땅만 다시 굽는다. 굴속과 보스 방은 예전 땅이 그대로 보이게 비워 두고,
  //      지역마다 덧그린 잔 그림(메밀꽃·밭이랑·얼음 따위)과 담·바위는 예전 땅에서 달라진 점만 뽑아(lay) 새 땅 위에 얹는다 ----
  const WIDE = ['jangseung', 'sogeum', 'seolpi', 'dokjang', 'baram', 'palace', 'gureum', 'hwangcheon'];
  const wide = () => !window.LAND_GROUND_OFF && WIDE.includes(landId());
  let OVER = null;
  // o: 붓(f)으로 그린 것만 따로 받아 둔 투명한 판. 반투명 그림자는 그대로 반투명으로 남는다. 붓을 거치지 않고 바뀐 점은 구운 땅에서 옮겨 온다
  function lay(c, base, o) { OVER = null; if (!wide() || !o) return; const D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, g = o.getContext('2d'), I = g.getImageData(0, 0, c.width, c.height), E = I.data; let miss = 0;
    for (let i = 0; i < D.length; i += 4) if (!E[i + 3] && (D[i] !== base[i] || D[i + 1] !== base[i + 1] || D[i + 2] !== base[i + 2])) { E[i] = D[i]; E[i + 1] = D[i + 1]; E[i + 2] = D[i + 2]; E[i + 3] = 255; miss++; }
    if (miss) g.putImageData(I, 0, 0); lay.miss = miss; OVER = o; }
  function buildWide() {
    const hex = L => L.map(rgb), x0 = X0 - 4, y0 = Y0 - 4, w = X1 - X0 + 9, h = Y1 - Y0 + 9, P = [], ground = new Uint8Array(w * h), pal = new Uint8Array(w * h), code = new Uint8Array(w * h), hole = new Uint8Array(w * h), shade = [], num = p => { let i = P.indexOf(p); if (i < 0) i = P.push(p) - 1; return i; };
    const all = REGION.snow || (REGION.sea && !REGION.grassy), BARE = new Set(['고갯길', '장승 고개', '대숲', '쇠부리터', '설령', '범바위', '검은 바당', '섬 나루터', '곶자왈', '그을린 뒤뜰', '불탄 탑 터']), bare = new Set(), thin = new Set(), D = [PALS.dirt, PALS.forge, PALS.cave];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const tx = x + x0, ty = y + y0, g = groundOf(tx, ty), z = inMap(tx, ty) ? zoneOfTile(tx, ty) : '', zz = zb(z);
      ground[i] = g === GT.DIRT ? 5 + (zz === '쇠부리터' ? 1 : z === '도깨비 굴' ? 2 : 0) : g; pal[i] = num(grassPal(tx, ty)); code[i] = tileOf(tx, ty) === TL.TREE ? TL.TREE : 0; hole[i] = !inMap(tx, ty) || tx >= 146 || inCave(tx, ty) ? 1 : 0;
      if (all || REGION.plain || BARE.has(zz)) bare.add(pal[i]); if (all || z === '검은 바당') thin.add(pal[i]); }
    const ell = (x, y, a, b, k) => shade.push(0, x, y, a, b, k), rct = (x, y, a, b, k) => shade.push(1, x, y, a, b, k);
    for (const o of OBJ) { const x = o.x / TS, y = o.y / TS; if (o.k === 'tree') ell(x + 0.3, y, 1.05, 0.4, 0.9); if (o.k === 'house') rct(o.h.x + 0.2, o.h.y + o.h.h, o.h.w + 0.5, 0.4, 0.9); if (o.k === 'gate') rct(x - 1.7, y, 3.6, 0.3, 0.9); }
    T = { rock: { w: 0, h: 0, d: [] }, x0, y0, w, h, P, ground, pal, code, hole, D, shade: Float32Array.from(shade), stones: [], fall: P.indexOf(PALS.pass), bare: [...bare], thin: [...thin], cold: all || REGION.sea ? P.map((_, i) => i) : [],
      C: { ...LOOK, path: hex(LOOK.path), moss: rgb(LOOK.moss), foam: rgb(LOOK.foam), petals: hex(LOOK.petals), leaf: hex(LOOK.leaf), pistil: rgb(LOOK.pistil), stone: PALS.stone, water: PALS.water, forge: PALS.forge } };
    hire(); if (crew) crew.forEach(c => c.w.postMessage({ T, gen }));
  }
  function build() {
    chunks.clear(); busy.clear(); queue = []; gen++; T = null; STAND = []; if (wide()) return buildWide(); OVER = null; if (!on()) return;
    JTREE.mix(OBJ.filter(o => o.k === 'tree' && (o.kind === 'snow' || o.kind === 'bamboo')));
    const hex = L => L.map(rgb), x0 = X0 - 4, y0 = Y0 - 4, w = X1 - X0 + 9, h = Y1 - Y0 + 9, P = [], ground = new Uint8Array(w * h), pal = new Uint8Array(w * h), code = new Uint8Array(w * h), shade = [], Y = REGION.yard, num = p => { let i = P.indexOf(p); if (i < 0) i = P.push(p) - 1; return i; };
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const tx = x + x0, ty = y + y0, g = groundOf(tx, ty); ground[i] = g === GT.DIRT ? (zb(zoneOfTile(tx, ty)) === '쇠부리터' ? 5 : GT.PATH) : g; pal[i] = num(grassPal(tx, ty)); code[i] = tileOf(tx, ty); }
    const ell = (x, y, a, b, k) => shade.push(0, x, y, a, b, k), rct = (x, y, a, b, k) => shade.push(1, x, y, a, b, k), put = (x, y, spr, more) => STAND.push({ x, y, spr, ...more });
    for (const o of OBJ) { const x = o.x / TS, y = o.y / TS; if (o.k === 'tree') ell(x + 0.3, y, 1.05, 0.4, 0.9); if (o.k === 'house') rct(o.h.x + 0.2, o.h.y + o.h.h, o.h.w + 0.5, 0.4, 0.9); if (o.k === 'gate') rct(x - 1.7, y, 3.6, 0.3, 0.9); }
    const ruin = (x, y) => SIGHTS.some(s => s.k === 'ruin' && Math.abs(s.x - x) < 5 && Math.abs(s.y - y) < 5), door = (x, y) => tileOf(x, y) === TL.GATE || !!(Y && Y.gates.get(key(x, y)));
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x < Math.min(FAR, X1 + 1); x++) { const q = tileOf(x, y), X = (x + 0.5) * TS, V = (y + 1) * TS, side = t => [t(x - 1, y), t(x + 1, y), t(x, y - 1), t(x, y + 1)].map(v => v ? 1 : 0);
      if (fam(q)) { const s = side((a, b) => fam(tileOf(a, b))), m = ruin(x, y) ? 'stone' : { 5: 'tile', 18: 'brush', 19: 'stone', 20: 'mud' }[q]; if (!s[1]) rct(x + 0.8, y + 0.3, 0.6, 1, 0.85); if (!s[3]) rct(x + 0.1, y + 1, 1.25, 0.36, 0.85); put(X, V, () => once('w' + key(x, y), () => m ? WALLKIT.wall(m, ...s, x, y, door(x - 1, y), door(x + 1, y)) : hedge(...s, x, y)), { wall: true }); }
      else if (q === TL.FENCE) { const s = side((a, b) => tileOf(a, b) === TL.FENCE); rct(x, y + 0.95, 1, 0.16, 0.7); put(X, V, () => once('f' + s, () => fence(...s)), { wall: true }); }
      else if (q === TL.TENT) { ell(x + 0.6, y + 0.98, 0.95, 0.3, 0.85); put(X, V + 2, () => JPROP.get('stall', x % 4)); }
      else if (q === TL.BOARD || q === TL.WELL) { ell(x + 0.6, y + 1, 1, 0.28, 0.85); put(X, V, () => JPROP.get(q === TL.WELL ? 'well' : 'board')); }
      else if (q === TL.ROCK) ell(x + 0.6, y + 0.9, 0.7, 0.26, 0.85); }
    if (Y) { for (const h of Y.homes) if (h.gates.length) { const [gx, gy] = h.gates[0], n = h.gates.length, m = { 5: 'tile', 18: 'brush', 19: 'stone', 20: 'mud' }[tileOf(gx - 1, gy)] || 'brush'; put((gx + n / 2) * TS, (gy + 1) * TS + 2, () => once('g' + n + m, () => WALLKIT.gate(n, m)), { fade: true }); }
      for (const [k, x, y] of Y.props) { const flat = YARD_KIT.FLAT.has(k); if (!flat) ell(x + 0.1, y, 0.65, 0.22, 0.7); put(x * TS, y * TS + 3, () => JPROP.get(k), { flat }); } }
    for (const [k, x, y] of PROPS) { ell(x + 0.15, y, k === 'pagoda' ? 1 : 0.5, 0.2, 0.8); put(x * TS, y * TS + 3, () => JPROP.get(k === 'pagoda' ? 'pagoda' : 'lantern'), { fade: k === 'pagoda' }); }
    STAND = join(STAND);
    const has = L => L.map(p => P.indexOf(p)).filter(i => i >= 0);
    const R = JPROP.get('rock'), rock = { w: R.width, h: R.height, d: R.getContext('2d').getImageData(0, 0, R.width, R.height).data }; // 바위는 땅과 함께 굽는다
    T = { rock, x0, y0, w, h, P, ground, pal, code, shade: Float32Array.from(shade), stones: Y ? Y.stones : [], fall: P.indexOf(PALS.pass), bare: has([PALS.pass, PALS.bamboo, PALS.snow, PALS.crag]), cold: has([PALS.snow, PALS.crag]),
      C: { ...LOOK, path: hex(LOOK.path), moss: rgb(LOOK.moss), foam: rgb(LOOK.foam), petals: hex(LOOK.petals), leaf: hex(LOOK.leaf), pistil: rgb(LOOK.pistil), stone: PALS.stone, water: PALS.water, forge: PALS.forge } };
    hire(); if (crew) crew.forEach(c => c.w.postMessage({ T, gen }));
  }

  // ---- 땅 덩이: 일꾼 둘에게 맡긴다. 일꾼을 못 쓰는 브라우저에서는 한 번에 하나씩 여기서 굽는다 ----
  let crew = null, tried = false, queue = [], idle = 0;
  function hire() {
    if (tried) return; tried = true;
    try { const src = `${bakeChunk.toString()}\nlet T, gen; onmessage = e => { const m = e.data; if (m.T) { T = m.T; gen = m.gen; return; } if (m.gen !== gen) return; const D = bakeChunk(T, m.x, m.y); postMessage({ x: m.x, y: m.y, gen, D }, [D.buffer]); };`, url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      crew = [0, 1].map(() => { const c = { w: new Worker(url), job: null }; c.w.onmessage = e => { c.job = null; if (e.data.gen === gen) keep(e.data.x, e.data.y, e.data.D); hand(); }; c.w.onerror = () => { crew = null; busy.clear(); }; return c; });
    } catch (e) { crew = null; }
  }
  function keep(x, y, D) { const c = document.createElement('canvas'); c.width = c.height = N * U; const g = c.getContext('2d'); g.putImageData(new ImageData(D, N * U, N * U), 0, 0); if (T && T.hole) { for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) { const tx = x * N + a, ty = y * N + b; if (tx < T.x0 || ty < T.y0 || tx >= T.x0 + T.w || ty >= T.y0 + T.h || T.hole[(ty - T.y0) * T.w + tx - T.x0]) g.clearRect(a * U, b * U, U, U); } } else if ((x + 1) * N > FAR) g.clearRect((FAR - x * N) * U, 0, N * U, N * U); if (y * N < Y0) g.clearRect(0, 0, N * U, (Y0 - y * N) * U); busy.delete(key(x, y)); chunks.set(key(x, y), c); if (chunks.size > KEEP) chunks.delete(chunks.keys().next().value); }
  function hand() { if (!crew) return; for (const c of crew) if (!c.job && queue.length) { const q = c.job = queue.shift(); c.w.postMessage({ x: q[0], y: q[1], gen }); } }
  function want(x0, y0, x1, y1) { // 이 칸들을 덮는 덩이 중 없는 것을 가운데에서 가까운 순서로 줄 세운다
    if (!T) return; const mx = (x0 + x1) / 2 / N, my = (y0 + y1) / 2 / N, L = []; for (let y = Math.floor(y0 / N); y <= Math.floor(y1 / N); y++) for (let x = Math.floor(x0 / N); x <= Math.floor(x1 / N); x++) { const k = key(x, y); if ((x * N < FAR || T.hole) && !chunks.has(k) && !(crew && crew.some(c => c.job && c.job[0] === x && c.job[1] === y))) L.push([x, y, Math.hypot(x + 0.5 - mx, (y + 0.5 - my) * 1.4)]); }
    queue = L.sort((a, b) => a[2] - b[2]); if (crew) hand(); else if (queue.length && ++idle % 3 === 0) { const [x, y] = queue.shift(); keep(x, y, bakeChunk(T, x, y)); } }
  function ground(cx, cy) {
    const x0 = cx / TS, y0 = cy / TS, x1 = (cx + W) / TS, y1 = (cy + H) / TS; want(x0 - 6, y0 - 6, x1 + 6, y1 + 6); ctx.imageSmoothingEnabled = false;
    for (let y = Math.floor(y0 / N); y <= Math.floor(y1 / N); y++) for (let x = Math.floor(x0 / N); x <= Math.floor(x1 / N); x++) { const k = key(x, y), c = chunks.get(k); if (!c) continue; chunks.delete(k); chunks.set(k, c); ctx.drawImage(c, x * N * TS - cx, y * N * TS - cy, N * TS, N * TS); }
  }
  const covered = (cx, cy) => { const x1 = (cx + W) / TS; if (x1 > FAR || !on()) return false; for (let y = Math.floor(cy / TS / N); y <= Math.floor((cy + H) / TS / N); y++) for (let x = Math.floor(cx / TS / N); x <= Math.floor(x1 / N); x++) if (!chunks.has(key(x, y))) return false; return true; };
  const warm = (x, y) => want(x / TS - 20, y / TS - 14, x / TS + 20, y / TS + 14);

  // ---- 세워 그리는 작은 것들 ----
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), R = TOWN_ART.H, mk = (w, h, line, fn) => { const p = PIXART(w, h, line ? 1 : 0); fn(p.f); return p.done(line); };
  const hedge = (l, r, u, d, tx, ty) => mk(U, 34, false, f => { for (let y = 0; y < 34; y++) for (let x = 0; x < U; x++) { const X = tx * U + x, Y = ty * U + y; if ((!l && x < 2 + R(Y >> 1, 1) * 3) || (!r && x > 21 - R(Y >> 1, 2) * 3) || (!u && y < R(X >> 1, 3) * 4)) continue; const cx = ((X + (Math.floor(Y / 8) % 2) * 6) % 12 + 12) % 12 - 6, cy = ((Y % 8) + 8) % 8 - 4; let q = 2.2 - cx * 0.14 - cy * 0.24 + (R(X >> 1, Y >> 1) - 0.5) * 1.8 - (y > 20 && !d ? (y - 18) * 0.13 : 0); if (!u && y < 6) q += 0.8; f(y > 31 && !d ? '#1e1622' : LOOK.hedge[cl(Math.floor(q), 0, 4)], x, y); } if (R(tx, ty) < 0.35) f(LOOK.hedgeFlower, 6 + R(ty, tx) * 10, 8 + R(tx, 9) * 10, 2, 2); });
  const fence = (l, r, u, d) => mk(U, 30, false, f => { const bar = y => { f('#3a2412', 0, y, U, 4); f('#8a5a30', 0, y, U, 3); f('#b88450', 0, y, U, 1); }; if (l || r || !(u || d)) { bar(8); bar(18); } else { f('#3a2412', 9, 0, 5, 30); f('#8a5a30', 9, 0, 4, 30); f('#b88450', 9, 0, 1, 30); } for (const x of [2, 14]) if (l || r || x === 2) { f('#2a1808', x, 1, 6, 29); f('#7a4a26', x + 1, 2, 4, 27); f('#b07a44', x + 1, 2, 1, 27); f('#d09a60', x + 1, 1, 4, 1); } });
  // 같은 줄에 이어진 담·울타리는 한 장으로 붙여 한 번에 그린다 (여덟 칸까지, 화면에 처음 나올 때 붙인다). 겹치는 차례가 같아 그림은 그대로다
  function join(L) {
    const out = []; let run = [];
    const flush = () => { const A = run; run = []; if (A.length < 2) { out.push(...A); return; } let c = null;
      out.push({ x: (A[0].x + A[A.length - 1].x) / 2, y: A[0].y, spr: () => { if (c) return c; const P = A.map(o => o.spr()), h = Math.max(...P.map(p => p.height)); c = document.createElement('canvas'); c.width = U * A.length; c.height = h; const g = c.getContext('2d'); P.forEach((p, k) => g.drawImage(p, k * U, h - p.height)); return c; } }); };
    for (const o of L) { const e = run[run.length - 1]; if (e && (!o.wall || e.y !== o.y || o.x - e.x !== TS || run.length >= 8)) flush(); if (o.wall) run.push(o); else out.push(o); }
    flush(); return out;
  }
  // 세로로 선 담 조각(24×40까지)은 한 판(10×6칸)에 모아 둔다. 같은 그림판에서 이어 그리면 그래픽 장치가 한 번에 처리한다
  let page = null, used = 60;
  const pack = c => { if (c.width !== U || c.height > 40) return { c, x: 0, y: 0, w: c.width, h: c.height }; if (used >= 60) { page = document.createElement('canvas'); page.width = page.height = 240; used = 0; } const x = used % 10 * U, y = Math.floor(used / 10) * 40; used++; page.getContext('2d').drawImage(c, x, y); return { c: page, x, y, w: U, h: c.height }; };
  function stand(L, cx, cy) {
    for (const o of STAND) { if (o.x < cx - 230 || o.x > cx + W + 230 || o.y < cy || o.y > cy + H + 170) continue; const s = o.c || (o.c = pack(o.spr())), ww = s.w * S, hh = s.h * S, x0 = Math.round(o.x - ww / 2), y0 = Math.round(o.y - hh); if (x0 > cx + W || x0 + ww < cx || y0 > cy + H) continue;
      L.push({ y: o.flat ? -1e6 : o.y, box: o.fade ? [x0, x0 + ww, y0, o.y - 20] : null, d: (a = 1) => { ctx.globalAlpha = a; ctx.imageSmoothingEnabled = false; ctx.drawImage(s.c, s.x, s.y, s.w, s.h, x0, y0, ww, hh); ctx.globalAlpha = 1; } }); }
  }
  // 집이 높아져 뒤가 많이 가리므로, 요괴나 마을 사람이 뒤에 있어도 비치게 한다
  function behind(L) { const X = state.cam.x, Y = state.cam.y, who = [...state.enemies, ...state.bots, ...NPCS].filter(o => !o.dead && o.x > X - 300 && o.x < X + W + 300 && o.y > Y - 300 && o.y < Y + H + 400); for (const e of L) if (e.box) { const B = e.box, d = e.d; if (who.some(o => o.y < e.y && o.x > B[0] && o.x < B[1] && o.y - 20 > B[2] && o.y - 60 < B[3])) e.d = (a = 1) => d(Math.min(a, 0.45)); } }

  // ---- 나무와 집 ----
  const KIND = { pine: ['songpine'], round: ['oak'], autumn: ['maple', 'ginkgo'] }, PINK = [[132, 62, 92], [178, 92, 124], [222, 134, 160], [244, 178, 194], [255, 224, 228]];
  const pink = c => { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const g = d.getContext('2d'); g.drawImage(c, 0, 0); const I = g.getImageData(0, 0, d.width, d.height), D = I.data; for (let i = 0; i < D.length; i += 4) if (D[i + 3] && D[i + 1] > D[i] + 8 && D[i + 1] > D[i + 2]) { const q = PINK[cl(Math.floor((D[i + 1] - 60) / 32), 0, 4)]; D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; } g.putImageData(I, 0, 0); return d; };
  const tree = (kind, v) => once('t' + kind + v, () => { if (kind === 'bamboo' || kind === 'snow') { const c = JTREE.get(kind, v); return { c, w: c.width, h: c.height, px: S }; } if (kind === 'blossom') { const t = TOWN_ART.tree('oak', v); return { ...t, c: pink(t.c) }; } const L = KIND[kind]; return L ? TOWN_ART.tree(L[v % L.length], v) : null; });
  const house = h => once('h' + h.w + h.name, () => drawHanok(h.w, HANOK[h.name] || HANOK['']));
  const smoke = (o, t, a) => { if (o.h.name !== '대장간') return; const sx = o.x + (o.h.w * U / 2 + 12) * S, sy = o.y - (o.spr.height - 24) * S; // 굴뚝 꼭대기
    for (let i = 0; i < 7; i++) { const ph = (t * 0.32 + i / 7) % 1, r = 14 + ph * 26; ctx.globalAlpha = (1 - ph) * 0.62 * a; ctx.fillStyle = ph < 0.12 ? '#9a94a4' : '#dcd8e2'; ctx.fillRect(Math.round((sx + Math.sin(ph * 5 + i) * 8 + ph * 30 - r / 2) / 2) * 2, Math.round((sy - ph * 100 - r / 2) / 2) * 2, Math.round(r / 2) * 2, Math.round(r * 0.42) * 2); } ctx.globalAlpha = 1; };
  return { wide, lay, over: () => OVER, S, on, build, ground, covered, warm, stand, behind, tree, house, smoke, gate: open => JPROP.get('temple', open ? 1 : 0), bakeChunk, info: () => ({ 덩이: chunks.size, 줄: queue.length, 일꾼: crew ? crew.length : 0, 서있는것: STAND.length }), get table() { return T; } };
})();
