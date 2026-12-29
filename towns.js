// PROTOTYPE - NOT FOR PRODUCTION
// 네 마을(장승골 · 설피마을 · 소금나루 · 도깨비 장)의 땅과 자리. 그림은 towns-art.js.
//   makeTown(계획)  마을 하나의 길·마당·담·집·상징물 자리를 칸 표로 만든다. 계획은 각 마을 파일에 있다. 돌려주는 모양은 yards.js의 makeYard와 같다
//   town.bake(…)    마을 땅을 한 번 굽는다. 둘레로 갈수록 사냥터의 땅 빛과 섞어 경계가 보이지 않게 한다
// 게임 상태는 읽지 않는다.
(() => {
  const { U, H, LOG } = window.TOWN_ART, TAU = Math.PI * 2, PAD = 5; // PAD: 마을 밖으로 몇 칸까지 땅 빛을 섞나
  const RT = new Float32Array(65536); for (let i = 0; i < 65536; i++) RT[i] = H(i & 255, i >> 8); // 결을 만드는 난수표 (칸마다 셈하면 느리다)
  const vn = (x, y, s) => { x /= s; y /= s; const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), r0 = (b & 255) << 8, r1 = (b + 1 & 255) << 8, a0 = a & 255, a1 = a + 1 & 255, n = RT[r0 | a0], m = RT[r1 | a0]; return (n + (RT[r0 | a1] - n) * p) * (1 - q) + (m + (RT[r1 | a1] - m) * p) * q; };
  const fbm = (x, y) => vn(x, y, 90) * 0.5 + vn(x + 77, y + 31, 38) * 0.3 + vn(x + 9, y + 200, 15) * 0.2;
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), at = (R, t) => R[Math.max(0, Math.min(R.length - 1, Math.floor(t * R.length)))];

  // ---- 땅 -----------------------------------------------------------------------------------
  // 마을마다 바닥 빛 G(어두운 것부터), 길 빛 P. mid: 바닥의 가운데 밝기 · bump: 높낮이가 드러나는 정도 · rim: 길과 맞닿은 테
  const LAND = {
    snow: { G: ['#8fa9cb', '#a7bedb', '#bfd2e8', '#d3e2f1', '#e4eef8', '#f2f8fd', '#ffffff'], P: ['#5c4a40', '#75604f', '#8e7862', '#a59078', '#bba991', '#d3c8b8'], mid: 0.69, bump: 0.34, rim: '#a7bedb' },
    forest: { G: ['#1f4a2c', '#2b5c32', '#3a7038', '#4c8540', '#649a4a', '#82b058', '#a6c86c'], P: ['#4e3a28', '#664c34', '#806244', '#9a7a56', '#b0926a', '#c8ae86'], mid: 0.5, bump: 0.22, rim: '#234c2c' },
    shore: { G: ['#8e7850', '#a48c60', '#b89f70', '#cab282', '#d9c494', '#e6d5aa', '#f2e6c4'], P: ['#6e5a40', '#84704e', '#9a855e', '#ae9870', '#c0ac84', '#d2c09a'], mid: 0.54, bump: 0.24, rim: '#96805a' },
    isle: { G: ['#2e5228', '#3c6430', '#4c7a38', '#609042', '#78a650', '#94ba62', '#b6d080'], P: ['#2a2a30', '#383840', '#484850', '#5a5a62', '#6e6e74', '#86868a', '#a2a2a2'], mid: 0.52, bump: 0.22, rim: '#2c4a28' }, // 바람섬: 볕 좋은 풀밭에 검은 돌가루 길
    styx: { G: ['#3e4856', '#4a5662', '#586670', '#687880', '#7a8a8e', '#94a2a2', '#b4bebc'], P: ['#58506a', '#6a627c', '#7e7690', '#928aa4', '#a8a0b6', '#c4bcce'], mid: 0.53, bump: 0.26, rim: '#465260' }, // 황천나루: 물안개 낀 강가와 보랏빛 돌길
    sky: { G: ['#3a6654', '#4a7860', '#5c8c6c', '#74a27c', '#8eb68e', '#aacaa4', '#c8dfc0'], P: ['#5c6070', '#707688', '#868c9e', '#9ca2b2', '#b2b8c6', '#ccd0da'], mid: 0.53, bump: 0.26, rim: '#446c5a' }, // 구름재: 고개 위 풀밭과 푸른 돌길
    court: { G: ['#4a5234', '#59623e', '#697248', '#7b8454', '#909866', '#a8ae7c', '#c4c698'], P: ['#5e574e', '#746c60', '#8a8172', '#9f9686', '#b4ab9a', '#c8c0b0'], mid: 0.5, bump: 0.2, rim: '#56603c' }, // 우물골: 마른 풀 사이로 궁궐 박석이 드러난 터
    dusk: { G: ['#24403c', '#2f5046', '#3d6250', '#4e745a', '#628666', '#7c9a76', '#9eb48e'], P: ['#4a3a3a', '#604c46', '#786052', '#907862', '#a89074', '#c2ac8c'], mid: 0.5, bump: 0.2, rim: '#2a463e' },
  };
  for (const k in LAND) { LAND[k].G = LAND[k].G.map(hex); LAND[k].P = LAND[k].P.map(hex); LAND[k].rim = hex(LAND[k].rim); }
  const ICE = ['#2c6494', '#3f7cab', '#5a97c0', '#7cb3d3', '#a3cfe4', '#c9e6f1', '#eaf7fb'].map(hex), SEA = ['#132e60', '#1a3c74', '#224c88', '#2c5e9c', '#3a74b0', '#5290c2', '#74aed2', '#9cc8de'].map(hex);
  const CODE = { PATH: 1, DIRT: 2, WATER: 3, ROCK: 9, STONE: 19 };

  function bake(T, { src, LP, OX = 0, OY = 0, tile, clear }) { // clear: 밑의 사냥터 땅과 섞지 않고 비치게 둔다 (사냥터 땅을 따로 새로 굽는 지역) // src: 낮은 해상도로 구운 사냥터 땅, LP: 그 한 칸의 점
    const Pn = T.plan, plan = Pn, C = LAND[Pn.land], [bx, by, ex, ey] = Pn.box, X0 = bx - PAD, Y0 = by - PAD, tw = ex - bx + 1 + PAD * 2, th = ey - by + 1 + PAD * 2, W = tw * U, Ht = th * U, N = W * Ht, snow = Pn.land === 'snow';
    const c = document.createElement('canvas'); c.width = W; c.height = Ht; const g = c.getContext('2d'), I = g.createImageData(W, Ht), D = I.data;
    const B = src.getContext('2d').getImageData((X0 + OX) * LP, (Y0 + OY) * LP, tw * LP, th * LP), bd = B.data, bw = B.width;
    const pd = new Float32Array(N), wt = new Float32Array(N), hm = new Float32Array(N), dark = new Float32Array(N), el = Pn.ice ? new Float32Array(N) : null, wd = Pn.water ? new Uint8Array(N) : null;
    const code = new Uint8Array(tw * th); for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) code[y * tw + x] = tile(X0 + x, Y0 + y);
    const near = (X, Y, test, r) => { let m = 9; const a = Math.floor(X - X0), b = Math.floor(Y - Y0); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const u = a + i, v = b + j; if (u < 0 || v < 0 || u >= tw || v >= th || !test(code[v * tw + u], u, v)) continue; m = Math.min(m, Math.hypot(Math.max(u + X0 - X, 0, X - u - X0 - 1), Math.max(v + Y0 - Y, 0, Y - v - Y0 - 1))); } return m; }; // 그런 칸까지의 거리
    // 길·돌·얼음까지의 거리는 네 점마다 재고 사이는 잇는다 (점마다 재면 몇 초가 걸린다). 마을 안 길은 계획의 굽은 선을, 바깥 길은 칸을 따라 잰다
    const Q = 4, cw = W / Q + 2, ch = Ht / Q + 2, net = fn => { const A = new Float32Array(cw * ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) A[y * cw + x] = fn(X0 + x * Q / U, Y0 + y * Q / U); return (x, y) => { const a = x >> 2, b = y >> 2, u = (x & 3) / Q, v = (y & 3) / Q, k = b * cw + a, n = A[k], m = A[k + cw]; return (n + (A[k + 1] - n) * u) * (1 - v) + (m + (A[k + cw + 1] - m) * u) * v; }; };
    const inOf = (X, Y) => Math.min(X - bx, ex + 1 - X, Y - by, ey + 1 - Y), road = net((X, Y) => Math.min(T.roadAt(X, Y), T.dirtDist(X, Y))), rock = net((X, Y) => inOf(X, Y) > 3 ? 9 : near(X, Y, (q, u, v) => (q === CODE.ROCK || q === CODE.WATER) && !T.inside(u + X0, v + Y0), 3)), iced = el && net((X, Y) => Math.min(2, T.iceAt(X, Y)));
    const lane = net((X, Y) => { if (inOf(X, Y) > 1.2) return 9; const o = near(X, Y, q => q === CODE.PATH, 2); return o > 0 ? o - 0.12 : -Math.min(1, near(X, Y, q => q !== CODE.PATH, 2)) - 0.12; });
    // 길까지의 거리 pd(칸), 새 땅이 드러나는 정도 wt
    for (let y = 0; y < Ht; y++) for (let x = 0; x < W; x++) { const X = X0 + x / U, Y = Y0 + y / U, i = y * W + x, inn = inOf(X, Y), wob = (fbm(x * 2.2 + 300, y * 2.2) - 0.5) * 1.1;
      let k = Math.max(0, Math.min(1, (inn + 3.6) / 5 + wob * 0.5)); k = k * k * (3 - 2 * k); if (inn < 2.4 && k > 0) k *= Math.max(Math.min(1, Math.max(0, inn + 0.2) / 2.4), Math.min(1, Math.max(0, rock(x, y) - 0.6) / 2)); wt[i] = k; if (k <= 0) { pd[i] = 2; continue; }
      let d = road(x, y); if (inn < 0.6) d = inn < 0 ? lane(x, y) : Math.min(d, lane(x, y)); pd[i] = d + wob; if (el) el[i] = iced(x, y) + (vn(x, y, 9) - 0.5) * 0.018; if (wd) wd[i] = plan.water(X + wob * 0.5, Y + wob * 0.4) && road(x, y) > 0.2 ? 40 : 0; }
    if (wd) { // 물가까지 몇 점인가
      for (let y = 1; y < Ht; y++) for (let x = 1; x < W; x++) { const i = y * W + x; if (wd[i]) wd[i] = Math.min(wd[i], wd[i - 1] + 1, wd[i - W] + 1); }
      for (let y = Ht - 2; y >= 0; y--) for (let x = W - 2; x >= 0; x--) { const i = y * W + x; if (wd[i]) wd[i] = Math.min(wd[i], wd[i + 1] + 1, wd[i + W] + 1); }
      const edge = (ex + 1 - X0) * U, low = (ey + 1 - Y0) * U; for (let y = 0; y < Ht; y++) for (let x = 0; x < W; x++) { const i = y * W + x, n = Math.min(Math.abs(edge - x), Math.abs(low - y)); if (wd[i] && n < 40) wd[i] = Math.max(wd[i], Math.min(30, 40 - n)); } } // 바깥 바다와 이어지는 쪽에는 물가를 만들지 않는다
    for (let y = 0; y < Ht; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = pd[i]; hm[i] = snow ? fbm(x * 1.1, y * 1.7) * 9 + Math.max(0, 1 - Math.abs(d - 0.32) / 0.34) * 2.2 + (d < 0.05 ? -1.6 : 0) : fbm(x * 1.6, y * 1.8) * 7 + vn(x, y, 5) * 1.4 + (d < 0 ? -0.8 : 0); }
    const hat = (x, y) => hm[Math.max(0, Math.min(Ht - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
    for (const [x0, y0, w, h] of T.strips) for (let y = Math.max(0, Math.round((y0 - Y0) * U)); y < Math.min(Ht, (y0 + h - Y0) * U); y++) for (let x = Math.max(0, Math.round((x0 - X0) * U)); x < Math.min(W, (x0 + w - X0) * U); x++) dark[y * W + x] = Math.max(dark[y * W + x], 0.85 * Math.min(1, (x0 + w - X0 - x / U) * 3, (y0 + h - Y0 - y / U) * 4));
    for (const [cx, cy, rx, ry, k] of T.shade) { const a = (cx - X0) * U, b = (cy - Y0) * U, p = rx * U, q = ry * U; for (let y = Math.max(0, Math.floor(b - q)); y < Math.min(Ht, b + q); y++) for (let x = Math.max(0, Math.floor(a - p)); x < Math.min(W, a + p); x++) { const e = ((x - a) / p) ** 2 + ((y - b) / q) ** 2; if (e < 1) dark[y * W + x] = Math.max(dark[y * W + x], k * Math.min(1, (1 - e) * 2.4)); } }
    // 밑에 비치는 사냥터 땅. 마을 칸은 흙빛으로 구워져 있어 경계에 금이 가므로, 안쪽은 가까운 경계 너머를 거울처럼 되비춰 쓴다
    const under = (x, y) => { const l = x - PAD * U, r = W - PAD * U - 1 - x, u = y - PAD * U, d = Ht - PAD * U - 1 - y, m = Math.min(l, r, u, d), ox = x, oy = y; if (m >= 0 && m < PAD * U - 1) { if (m === l) x -= 2 * m + 1; else if (m === r) x += 2 * m + 1; else if (m === u) y -= 2 * m + 1; else y += 2 * m + 1; const q = code[Math.floor(y / U) * tw + Math.floor(x / U)]; if (q === CODE.ROCK || q === CODE.WATER || q === 4) { x = ox; y = oy; } } return (Math.floor(y / U * LP) * bw + Math.floor(x / U * LP)) * 4; };
    for (let y = 0; y < Ht; y++) for (let x = 0; x < W; x++) { const i = y * W + x, k = wt[i]; if (k <= 0) continue; const d = pd[i], dt = bay(x, y), j = under(x, y); let q;
      if (wd && wd[i]) { const e = wd[i]; q = e < 3 ? (vn(x, y, 5) > 0.4 ? [226, 242, 244] : SEA[7]) : SEA[Math.max(0, Math.min(7, Math.floor(7.4 - Math.min(e, 30) / 30 * 6.6 + (vn(x, y * 2, 14) - 0.5) * 1.4 + dt)))]; }
      else if (el && el[i] < 1) { const e = el[i], s = vn(x + 500, y * 1.8, 46) * 0.8 + vn(x, y * 2, 11) * 0.2; let t = 0.12 + e * 0.5 + vn(x * 1.4 + y * 0.7, y * 2.6, 34) * 0.32; if (e > 0.9) t += (e - 0.9) * 6; if (s > 0.66 && e > 0.2) t = 0.62 + (s - 0.66) * 3; q = at(ICE, t + dt * 0.09); }
      else if (el && el[i] < 1.02) q = [71, 116, 156]; else if (el && el[i] < 1.06) q = C.G[6];
      else if (d < 0) q = at(C.P, 0.56 + (vn(x, y, 7) - 0.5) * 0.5 + (vn(x + 40, y, 28) - 0.5) * 0.5 + (d > -0.14 ? (snow ? 0.22 : -0.2) : 0) + dt * 0.16 - (hat(x - 2, y - 2) - hat(x + 1, y + 1)) * 0.1);
      else if (d < 0.1) q = C.rim;
      else { const s = hat(x + 1, y + 1) - hat(x - 2, y - 2); q = at(C.G, C.mid + (snow ? s * C.bump : -s * C.bump * 0.55 + (vn(x + 20, y, 26) - 0.5) * 0.3) + (vn(x, y * 2, 120) - 0.5) * 0.28 + dt * (snow ? 0.07 : 0.14)); }
      let [r, gg, b] = q; if (dark[i] > (dt + 0.5) * 0.9) { if (snow) { r *= 0.66; gg *= 0.72; b = b * 0.86 + 8; } else { r *= 0.58; gg *= 0.64; b = b * 0.74 + 12; } }
      if (clear) { D[i * 4] = r; D[i * 4 + 1] = gg; D[i * 4 + 2] = b; D[i * 4 + 3] = Math.round(255 * k); continue; }
      D[i * 4] = bd[j] + (r - bd[j]) * k; D[i * 4 + 1] = bd[j + 1] + (gg - bd[j + 1]) * k; D[i * 4 + 2] = bd[j + 2] + (b - bd[j + 2]) * k; D[i * 4 + 3] = 255; }
    g.putImageData(I, 0, 0);
    // 그 위에 얹는 잔 그림: 풀포기, 자갈, 꽃, 낙엽, 얼음 금, 소금밭, 나루
    const f = (q, x, y, w = 1, h = 1) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, px = x => (x - X0) * U, py = y => (y - Y0) * U;
    const kind = (x, y) => { const i = (y | 0) * W + (x | 0); return x < 0 || y < 0 || x >= W || y >= Ht || wt[i] < 0.8 ? '' : wd && wd[i] ? 'sea' : el && el[i] < 1.07 ? (el[i] < 0.93 ? 'ice' : '') : pd[i] < 0 ? 'path' : pd[i] > 0.25 ? 'land' : ''; };
    DETAIL[Pn.land](f, W, Ht, kind, px, py, Pn);
    for (const [a, b, w, h] of Pn.pans || []) { const x = px(a), y = py(b); f('#54483a', x, y, w * U, h * U); f('#7a6a54', x + 1, y + 1, w * U - 2, h * U - 2); for (let j = 0; j < h * U - 8; j++) for (let i = 0; i < w * U - 8; i++) { const n = H((x + i) >> 1, y + j), m = j % 8, s = fbm((x + i) * 1.6, (y + j) * 2.6) + (m < 2 ? 0.07 : 0) + bay(i, j) * 0.1; f(s > 0.6 ? '#f8f8f4' : s > 0.54 ? '#ddd8c8' : m === 7 ? '#6e624e' : m < 2 ? '#b0a288' : n < 0.4 ? '#9c8e76' : '#94866e', x + 4 + i, y + 4 + j); } } // 소금밭: 써레질한 갯벌에 소금기가 허옇게 앉았다
    for (const [a, b, w, h] of Pn.piers || []) for (let y = 0; y < h * U; y += 6) { const x = px(a), Y = py(b) + y; f(H(a, y) < 0.5 ? LOG[3] : '#a88058', x, Y, w * U, 5); f('#c89e6c', x, Y, w * U, 1); f(LOG[0], x, Y + 5, w * U, 1); f(LOG[1], x + 3, Y + 2, 2, 1); f(LOG[1], x + w * U - 5, Y + 2, 2, 1); if (y % 36 === 0) for (const k of [-3, w * U - 3]) { f(LOG[0], x + k, Y - 4, 6, 14); f(LOG[3], x + k + 1, Y - 4, 3, 12); } }
    return { c, x: X0, y: Y0, w: tw, h: th };
  }
  const tuft = (f, x, y, P) => { f(P[0], x - 3, y, 7, 1); for (let k = -3; k < 4; k++) { const h = 3 + Math.floor(H(x + k, y) * 4) - Math.abs(k) * 0.6; f(P[k < 0 ? 2 : 1], x + k, y - h, 1, h); f(P[3], x + k, y - h, 1, 1); } };
  const pebble = (f, x, y, a, b, c) => { const w = 3 + Math.floor(H(x, y) * 4); f(a, x, y + 1, w, 3); f(b, x, y, w, 2); f(c, x, y, w - 2, 1); };
  const DETAIL = {
    snow(f, W, Ht, kind, px, py, P) {
      const crack = (x, y, a, n) => { for (let k = 0; k < n; k++) { if (kind(x, y) !== 'ice') return; f('#e8f8fc', x, y, 2, 1); f('#2f6a98', x, y + 1, 2, 1); x += Math.cos(a) * 1.6; y += Math.sin(a) * 1.1; a += (H(x, y) - 0.5) * 0.7; if (H(y, x) < 0.035 && n > 14) crack(x, y, a + (H(x, k) < 0.5 ? 1 : -1), n * 0.45); } };
      if (P.ice) { const [a, b] = P.ice; for (const [u, v, r] of [[-7, -2, 0.3], [2, -4, 2.2], [-1, 4, -0.5], [6, 1, 2.8], [-4, 2, 1.2]]) crack(px(a + u), py(b + v), r, 70);
        for (let k = 0; k < 60; k++) { let x = px(a - 12 + H(k, 5) * 24), y = py(b - 8 + H(k, 9) * 16); for (let j = 0; j < 8 + H(k, 3) * 22; j++) { if (kind(x, y) === 'ice') f('#dff3fa', x, y, 2, 1); x += 2; y -= 1; } }
        for (const [u, v] of P.holes || []) { const x = px(u), y = py(v); f('#6f9fc0', x - 15, y - 8, 30, 18); f('#ffffff', x - 14, y - 9, 28, 16); f('#cfe4f0', x - 14, y + 5, 28, 3); f('#0e2a50', x - 9, y - 5, 18, 10); f('#1c4a7c', x - 9, y + 1, 18, 4); f('#5a97c0', x - 6, y + 2, 7, 1); } }
      for (let k = 0; k < 1300; k++) { const x = H(k, 1) * W | 0, y = H(k, 2) * Ht | 0, q = kind(x, y); if (q === 'land') { if (k % 3 === 0) { const n = 5 + H(k, 7) * 10; f('#ffffff', x, y, n, 1); f('#b4c9e2', x + 1, y + 1, n, 1); } else f('#ffffff', x, y); } else if (q === 'path' && k % 2) { f('#6b5648', x, y, 3, 4); f('#cbbda9', x, y + 4, 3, 1); } } },
    forest(f, W, Ht, kind) {
      for (let k = 0; k < 5200; k++) { const x = H(k, 1) * W | 0, y = H(k, 2) * Ht | 0, q = kind(x, y); if (q === 'land') tuft(f, x, y, H(k, 4) < 0.5 ? ['#234c2c', '#3a7038', '#4f8a42', '#8cba5c'] : ['#1f4a2c', '#33683a', '#46803e', '#74a650']); else if (q === 'path' && k % 5 === 0) pebble(f, x, y, '#4e3a28', '#a08a6c', '#c8b698'); }
      for (let k = 0; k < 420; k++) { const x = H(k, 11) * W | 0, y = H(k, 12) * Ht | 0; if (kind(x, y) !== 'land') continue; if (k % 5 === 0) { f('#e8dcc4', x + 2, y + 2, 2, 4); f('#b8442c', x, y - 1, 6, 3); f('#e8806a', x + 1, y - 1, 2, 1); } else for (let j = 0; j < 4; j++) { const u = x + H(k, j + 20) * 18, v = y + H(k, j + 30) * 14; f('#2b5c32', u + 1, v + 2, 1, 3); f(['#fff2c0', '#f0b8d0', '#ffffff', '#c8a8f0'][k % 4], u, v, 3, 2); f('#f0c040', u + 1, v, 1, 1); } } },
    styx(f, W, Ht, kind) { // 갈대와 작은 흰 꽃
      for (let k = 0; k < 4000; k++) { const x = H(k, 1) * W | 0, y = H(k, 2) * Ht | 0, q = kind(x, y); if (q === 'land') tuft(f, x, y, H(k, 4) < 0.5 ? ['#343c4a', '#4e5a66', '#6a7a80', '#b8b4a0'] : ['#3a4450', '#586670', '#788890', '#c8c4b0']); else if (q === 'path' && k % 4 === 0) pebble(f, x, y, '#58506a', '#9a92ac', '#ccc4d8'); }
      for (let k = 0; k < 300; k++) { const x = H(k, 11) * W | 0, y = H(k, 12) * Ht | 0; if (kind(x, y) !== 'land') continue; for (let j = 0; j < 3; j++) { const u = x + H(k, j + 20) * 14, v = y + H(k, j + 30) * 10; f('#343c4a', u + 1, v + 2, 1, 3); f(['#ffffff', '#d8c8ff', '#f0b0c8'][k % 3], u, v, 3, 2); } } },
    sky(f, W, Ht, kind) { // 들꽃과 낮게 깔린 엷은 구름
      for (let k = 0; k < 4000; k++) { const x = H(k, 1) * W | 0, y = H(k, 2) * Ht | 0, q = kind(x, y); if (q === 'land') tuft(f, x, y, H(k, 4) < 0.5 ? ['#2e5648', '#4a7860', '#64946e', '#b0d0a4'] : ['#345c50', '#507e68', '#70a07c', '#c0dab4']); else if (q === 'path' && k % 4 === 0) pebble(f, x, y, '#5c6070', '#a4aaba', '#d4d8e2'); }
      for (let k = 0; k < 360; k++) { const x = H(k, 11) * W | 0, y = H(k, 12) * Ht | 0; if (kind(x, y) !== 'land') continue; if (k % 4 === 0) { const w = 14 + H(k, 13) * 22; f('#c8dce4', x, y + 1, w, 2); f('#eaf4f8', x + 3, y, w - 7, 1); } else for (let j = 0; j < 3; j++) { const u = x + H(k, j + 20) * 14, v = y + H(k, j + 30) * 10; f('#2e5648', u + 1, v + 2, 1, 3); f(['#f4f0ff', '#c0a8f0', '#ffe080'][k % 3], u, v, 3, 2); } } },
    court(f, W, Ht, kind) { // 마른 풀 사이로 드러난 박석과 깨진 기와
      for (let k = 0; k < 560; k++) { const x = H(k, 31) * W | 0, y = H(k, 32) * Ht | 0, w = 10 + Math.floor(H(k, 33) * 12), h = 6 + Math.floor(H(k, 34) * 5); if (kind(x, y) === 'land' ? k % 3 : kind(x, y) !== 'path') continue; f('#5a5448', x, y, w, h + 1); f(['#958d7e', '#a49c8c', '#b0a898'][k % 3], x + 1, y, w - 2, h - 1); f('#c8c0b0', x + 1, y, w - 3, 1); }
      for (let k = 0; k < 3600; k++) { const x = H(k, 1) * W | 0, y = H(k, 2) * Ht | 0, q = kind(x, y); if (q === 'land') tuft(f, x, y, H(k, 4) < 0.5 ? ['#4a5232', '#6c7446', '#868e58', '#b4b878'] : ['#565a34', '#7c8048', '#9c9c5c', '#c8c284']); else if (q === 'path' && k % 5 === 0) pebble(f, x, y, '#5e574e', '#a49c8e', '#ccc4b6'); }
      for (let k = 0; k < 130; k++) { const x = H(k, 21) * W | 0, y = H(k, 22) * Ht | 0; if (kind(x, y) !== 'land') continue; f('#262a3a', x, y, 8, 4); f('#4a5268', x + 1, y, 6, 2); f('#6c7690', x + 1, y, 5, 1); } },
    shore(f, W, Ht, kind) {
      for (let k = 0; k < 2600; k++) { const x = H(k, 1) * W | 0, y = H(k, 2) * Ht | 0, q = kind(x, y), m = k % 9; if (q === 'land') { if (m === 0) tuft(f, x, y, ['#7c7046', '#6e7c46', '#869454', '#b4bc78']); else if (m < 4) { const n = 6 + H(k, 7) * 16; f('#f2e6c4', x, y, n, 1); f('#a48c60', x + 2, y + 1, n, 1); } else if (m === 5) { f('#8e7850', x, y + 2, 4, 1); f('#fbf4ea', x, y, 4, 2); f('#e8b8a8', x + 1, y, 1, 2); } else f('#f8eed2', x, y); } else if (q === 'path') { if (k % 3 === 0) pebble(f, x, y, '#6e5a40', '#a8987c', '#d8caac'); else f('#c8b48c', x, y, 5, 1); } else if (q === 'sea' && k % 3 === 0) f('#5290c2', x, y, 6 + H(k, 6) * 8, 1); } },
    isle(f, W, Ht, kind) {
      for (let k = 0; k < 3600; k++) { const x = H(k, 1) * W | 0, y = H(k, 2) * Ht | 0, q = kind(x, y); if (q === 'land') tuft(f, x, y, H(k, 4) < 0.5 ? ['#2e5228', '#4c7a38', '#609042', '#a8cc74'] : ['#2e5228', '#40702f', '#578a3e', '#90ba5c']); else if (q === 'path' && k % 5 === 0) pebble(f, x, y, '#1c1c22', '#5e5e66', '#8e8e94'); }
      for (let k = 0; k < 520; k++) { const x = H(k, 11) * W | 0, y = H(k, 12) * Ht | 0; if (kind(x, y) !== 'land' || H((x / 90) | 0, (y / 70) | 0) > 0.45) continue; for (let j = 0; j < 5; j++) { const u = x + H(k, j + 20) * 20, v = y + H(k, j + 30) * 15; f('#3e7a34', u + 1, v + 2, 1, 4); f('#f6d23c', u, v, 3, 2); f('#fff0a0', u + 1, v, 1, 1); } } }, // 유채꽃
    dusk(f, W, Ht, kind, px, py, P) {
      for (let k = 0; k < 4200; k++) { const x = H(k, 1) * W | 0, y = H(k, 2) * Ht | 0, q = kind(x, y); if (q === 'land') tuft(f, x, y, H(k, 4) < 0.5 ? ['#24403c', '#3a5e50', '#4e745a', '#8aa67e'] : ['#24403c', '#345648', '#466a54', '#6e9070']); else if (q === 'path' && k % 6 === 0) pebble(f, x, y, '#4a3a3a', '#94826e', '#c0ae92'); }
      for (const { ring } of P.roads.filter(r => r.ring)) for (let s = 0; s < 3; s++) { const [a, b, rx, ry] = ring, n = 74 + s * 10; for (let k = 0; k < n; k++) { const q = (k + s * 0.5) / n * TAU, e = 0.9 + s * 0.1, x = px(a + Math.cos(q) * rx * e), y = py(b + Math.sin(q) * ry * e), w = 13 + Math.floor(H(k, s + 5) * 6), h = 9 + Math.floor(H(k, s + 8) * 3); if (H(k, s) < 0.12) continue; f('#3e3434', x - w / 2, y - h / 2 + 1, w + 1, h + 1); f(['#7c7270', '#8e8480', '#6c6466', '#9a9088'][Math.floor(H(k, s + 3) * 4)], x - w / 2, y - h / 2, w, h); f('#b8aea4', x - w / 2 + 1, y - h / 2, w - 3, 1); f('#5a5254', x - w / 2, y + h / 2 - 1, w, 1); } } // 큰 나무를 도는 박석 길
      for (let k = 0; k < 1500; k++) { const x = H(k, 21) * W | 0, y = H(k, 22) * Ht | 0, q = kind(x, y); if (!q || (q === 'path' && k % 4)) continue; f(['#8a3418', '#a86418', '#743018'][k % 3], x, y + 1, 4, 2); f(['#e07a34', '#f0b848', '#c84c2c'][k % 3], x, y, 4, 2); } },
  };

  // ---- 터잡기 ---------------------------------------------------------------------------------
  const key = (x, y) => x + ',' + y;
  const seg = (L, x, y) => { let m = 1e9; for (let i = 0; i + 1 < L.length; i++) { const [a, b] = L[i], [c, d] = L[i + 1], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); m = Math.min(m, Math.hypot(a + (c - a) * t - x, b + (d - b) * t - y)); } return m; };
  const bend = (P, n = 8) => { if (P.length < 3) return P; const R = []; for (let i = 0; i + 1 < P.length; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; R.push([0, 1].map(j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t))); } } R.push(P[P.length - 1]); return R; };

  // 계획: box 마을 [x0, y0, x1, y1] · land 땅 빛 · houses(집마다 art) · roads [{ at: [점…], w 반폭 } 또는 { ring: [x, y, rx, ry], w }] · dirt 흙마당 [x, y, rx, ry]
  //       yards 담 두른 마당 [집 번호, 담, [x0, y0, x1, y1], [문 칸…], 문 모양] · open 담 없는 마당 [집 번호, [x0, y0, x1, y1]] · walls 축대 [담, x0, y0, x1, y1]
  //       ice 언 못 [x, y, rx, ry] · lake(x, y) 이어진 바깥 얼음(1보다 작으면 안) · holes 낚시 구멍 · water(x, y) · pans 소금밭 · piers 나루 [x, y, 너비, 길이] · props 살림(yards.js의 그림) [그림, x, y, 막는 너비, 막는 깊이]
  //       marks 상징물 [그림, 모양, x, y, 막는 너비, 막는 깊이] · grove 나무 [종류…] · thick(x, y) 그 자리에 나무가 설 확률 · clear 나무를 심지 않을 칸
  window.makeTown = plan => {
    const { box: B, houses, dirt = [], yards = [], open = [], walls = [], props = [], marks = [], pans = [], piers = [], clear = [] } = plan, R = plan.roads.map(r => r.ring ? r : { ...r, at: bend(r.at) });
    const inside = (x, y) => x >= B[0] && x <= B[2] && y >= B[1] && y <= B[3];
    const T = { plan, art: true, box: B, inside, gates: new Map(), stones: [], homes: [], props, marks, trees: [], doors: [], walls: [], shade: [], strips: [] };
    T.roadAt = (x, y) => { let m = 1e9; for (const r of R) m = Math.min(m, r.ring ? Math.abs(Math.hypot((x - r.ring[0]) / r.ring[2], (y - r.ring[1]) / r.ring[3]) - 1) * Math.min(r.ring[2], r.ring[3]) - r.w : seg(r.at, x, y) - r.w); return m; };
    T.dirtDist = (x, y) => { let m = 9; for (const [a, b, rx, ry] of dirt) m = Math.min(m, (Math.hypot((x - a) / rx, (y - b) / ry) - 1) * Math.min(rx, ry)); return m; };
    T.iceAt = (x, y) => Math.min(pond(x, y), plan.lake ? plan.lake(x, y) : 9); // 마을 못과, 이어진 바깥 호수
    const pond = (x, y) => { if (!plan.ice) return 9; const [cx, cy, rx, ry] = plan.ice, a = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / rx, (y - cy) / ry) / (1 + Math.sin(a * 3 + 1) * 0.07 + Math.sin(a * 7) * 0.03); };
    T.waterAt = (x, y) => !!plan.water && plan.water(x, y) && T.roadAt(x, y) > 0.2;
    const onPier = (x, y) => piers.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
    // 담: 마당 둘레 칸에서 문을 뺀 자리
    const wall = new Map(), roof = (h, x, y) => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h, floorOf = ([a, b, c, d], h, pad) => { const L = []; for (let y = b + pad; y <= d - pad; y++) for (let x = a + pad; x <= c - pad; x++) if (!roof(h, x, y)) L.push([x, y]); return L; };
    for (const [i, mat, r, gs, gk = 'twig'] of yards) { const [a, b, c, d] = r, rim = []; for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if (x === a || x === c || y === b || y === d) rim.push([x, y]);
      for (const [x, y] of rim) if (!gs.some(g => g[0] === x && g[1] === y)) wall.set(key(x, y), mat);
      T.homes.push({ house: houses[i], gates: gs, rim, box: r, floor: floorOf(r, houses[i], 1) }); T.doors.push({ n: gs.length, kind: gk, x: gs[0][0] + gs.length / 2, y: gs[0][1] + 0.98 }); }
    for (const [i, r] of open) T.homes.push({ house: houses[i], gates: [], rim: [], box: r, floor: floorOf(r, houses[i], 0) });
    for (const [mat, x0, y0, x1, y1] of walls) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (T.roadAt(x + 0.5, y + 0.5) > 0.5) wall.set(key(x, y), mat);
    const W = (x, y) => wall.has(key(x, y)); for (const [k, mat] of wall) { const [x, y] = k.split(',').map(Number); T.walls.push({ mat, x, y, l: W(x - 1, y), r: W(x + 1, y), u: W(x, y - 1), d: W(x, y + 1) }); if (!W(x + 1, y)) T.strips.push([x + 0.75, y + (W(x, y - 1) ? 0 : 0.3), 0.72, 1.05]); if (!W(x, y + 1)) T.strips.push([x + 0.1, y + 0.95, W(x + 1, y) ? 1 : 1.3, 0.42]); } // 그림자는 오른쪽 아래로 진다
    // 칸 표: 집과 길과 물 말고는 모두 흙 칸이다 (사냥터의 나무와 바위가 끼어들지 않게)
    T.dirtAt = inside; T.grassAt = (x, y) => T.dirtDist(x + 0.5, y + 0.5) >= 0;
    T.place = set => { for (let y = B[1]; y <= B[3]; y++) for (let x = B[0]; x <= B[2]; x++) set(x, y, W(x, y) ? CODE.STONE : onPier(x, y) ? CODE.PATH : T.waterAt(x + 0.5, y + 0.5) ? CODE.WATER : T.roadAt(x + 0.5, y + 0.5) < 0 ? CODE.PATH : CODE.DIRT); };
    // 나무: 집과 길, 물건 앞을 비우고 심는다. 앞에 선 나무가 뒤의 것을 가리지 않게 남쪽은 더 비운다
    const keep = [...props.map(p => [p[1], p[2], 1.5, 3.2]), ...marks.map(m => [m[2], m[3], Math.max(1.6, (m[4] || 0) / 2 + 1.2), 3.8]), ...clear.map(p => [p[0] + 0.5, p[1] + 0.9, 2, 3.4]), ...pans.map(([a, b, w, h]) => [a + w / 2, b + h, w / 2 + 1, 3.4])];
    const free = (X, Y) => T.roadAt(X, Y) > 0.7 && T.dirtDist(X, Y) > 0.5 && T.iceAt(X, Y) > 1.12 && ![[0, 0], [0, 0.9], [0.9, 0], [-0.9, 0]].some(([a, b]) => T.waterAt(X + a, Y + b)) && !W(Math.floor(X), Math.floor(Y))
      && !houses.some(h => X > h.x - 1.4 && X < h.x + h.w + 1.4 && Y > h.y - 0.4 && Y < h.y + h.h + 4.4) && !yards.some(([, , r]) => X > r[0] - 0.8 && X < r[2] + 1.8 && Y > r[1] - 0.2 && Y < r[3] + 4)
      && !keep.some(([a, b, r, s]) => Math.abs(X - a) < r && Y > b - 2.2 && Y < b + s) && !pans.some(([a, b, w, h]) => X > a - 1 && X < a + w + 1 && Y > b - 0.5 && Y < b + h + 1);
    if (plan.grove) for (let y = B[1]; y <= B[3]; y++) for (let x = B[0]; x <= B[2]; x++) if (H(x * 1.7, y * 2.3) < plan.thick(x, y) && free(x + 0.5, y + 0.9)) T.trees.push([plan.grove[Math.floor(H(x, y * 3) * plan.grove.length)], Math.floor(H(y, x) * 3), x + 0.5 + (H(x, y) - 0.5) * 0.4, y + 0.9]);
    // 막는 자리(칸 단위 [왼쪽, 위, 오른쪽, 아래])와 땅에 지는 그림자 [x, y, 반지름 x, y, 짙기]
    T.boxes = [...props.filter(p => p[3]).map(([, x, y, w, d]) => [x - w / 2, y - d, x + w / 2, y]), ...marks.filter(m => m[4]).map(([, , x, y, w, d]) => [x - w / 2, y - d, x + w / 2, y]), ...T.trees.map(([, , x, y]) => [x - 0.22, y - 0.35, x + 0.22, y])];
    T.hits = (x0, y0, x1, y1) => x1 > B[0] && x0 < B[2] + 1 && y1 > B[1] && y0 < B[3] + 1 && T.boxes.some(b => x1 > b[0] && x0 < b[2] && y1 > b[1] && y0 < b[3]);
    for (const h of houses) T.shade.push([h.x + h.w / 2 + 0.35, h.y + h.h + 0.1, h.w / 2 + 0.75, 0.75, 0.9]);
    for (const [k, , x, y, w = 1] of marks) if (k !== 'ship' && k !== 'rowboat') T.shade.push([x + 0.25, y, w / 2 + 0.6, 0.45, 0.85]);
    for (const [, , x, y] of T.trees) T.shade.push([x + 0.3, y, 0.95, 0.36, 0.85]); for (const [, x, y] of props) T.shade.push([x + 0.1, y, 0.7, 0.25, 0.7]);
    // 연기가 오르는 굴뚝과 벗집 [x, y], 불빛 [x, y, 반지름, 색, 세기]
    T.smoke = [...houses.filter(h => h.art && h.art.deco && h.art.deco.includes('smoke')).map(h => [h.x + h.w - 0.87, h.y - 2.1]), ...marks.filter(m => m[0] === 'beot').map(m => [m[2], m[3] - 4.4])];
    T.lamps = marks.flatMap(([k, v, x, y]) => k === 'lantern' ? [[x + 0.15, y - 2.3, 110, [[255, 170, 80], [255, 130, 90], [110, 200, 255]][v], 0.5]] : k === 'tent' ? [[x - 1.4, y - 1.9, 80, [255, 180, 90], 0.4], [x + 1.4, y - 1.9, 80, [255, 180, 90], 0.4]] : k === 'lanterntree' ? [[x, y - 5.5, 330, [255, 170, 90], 0.42]] : k === 'beot' ? [[x, y - 0.4, 120, [255, 140, 60], 0.5]] : []);
    T.bake = o => bake(T, o); return T;
  };
})();
