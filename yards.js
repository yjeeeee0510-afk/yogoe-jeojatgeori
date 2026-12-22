// PROTOTYPE - NOT FOR PRODUCTION
// 마을 울타리와 집집의 담·마당. 저잣거리와 네 마을이 함께 쓴다.
//   makeYard(계획)  마을 하나의 울타리·담·문·살림살이 자리를 칸 표로 만든다. 계획은 각 마을 파일에 있다.
//   YARD_KIT        담과 문을 그리는 붓(pen), 살림살이 그림(ART)
// 이 파일은 땅 그림과 자리만 안다. 게임 상태는 읽지 않는다.
(() => {
  // 담의 칸 번호 (index.html의 TL과 같다). 5는 전부터 있던 기와 담
  const PATH = 1, DIRT = 2, TILE = 5, GATE = 10, BRUSH = 18, STONE = 19, MUD = 20, HEDGE = 21;
  const fam = v => v === TILE || (v >= BRUSH && v <= HEDGE); // 담으로 이어지는 칸인가

  // 직사각형 여럿을 합친 모양의 둘레 칸(rim)과 안쪽 칸(floor). 직사각형은 [x0, y0, x1, y1]
  const key = (x, y) => x + ',' + y, inRect = (x, y) => ([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d;
  function shape(rects) {
    const inside = (x, y) => rects.some(inRect(x, y)), x0 = Math.min(...rects.map(r => r[0])), y0 = Math.min(...rects.map(r => r[1])), x1 = Math.max(...rects.map(r => r[2])), y1 = Math.max(...rects.map(r => r[3])), rim = [], floor = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!inside(x, y)) continue;
      let edge = false; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!inside(x + a, y + b)) edge = true;
      (edge ? rim : floor).push([x, y]); }
    return { inside, rim, floor, box: [x0, y0, x1, y1] };
  }
  // 문에서 집까지 놓는 디딤돌. 문이 마당 아래쪽이면 곧장, 위쪽이면 집 옆으로 돌아 내려온다
  const steps = (A, B, n) => Array.from({ length: n }, (_, i) => { const q = n < 2 ? 0 : i / (n - 1); return [+(A[0] + (B[0] - A[0]) * q + (i % 2 ? 0.22 : -0.18)).toFixed(2), +(A[1] + (B[1] - A[1]) * q).toFixed(2)]; });
  function stonesOf(h, S, gates) {
    const gx = gates[0][0] + gates.length / 2, foot = h.y + h.h, door = h.x + h.w / 2, [, top, , bottom] = S.box;
    if (gates[0][1] > foot) return steps([door, foot + 0.5], [gx, bottom - 0.3], Math.max(3, Math.round((bottom - foot) * 0.95)));
    return [...steps([gx, top + 1.4], [gx, foot - 0.4], 4), ...steps([gx + (gx < door ? 0.6 : -0.6), foot + 0.5], [door, foot + 0.7], 3)];
  }

  // 계획: houses 집 목록 · outer 마을 울타리 [직사각형…] · roads 마을 안 길 [직사각형…] · bare 풀을 심지 않을 자리
  //       yards [집 번호, 담 종류, [직사각형…], [문 칸…]] · props [그림, x, y, 막는 너비, 막는 깊이] · trees [나무, 모양, x, y]
  window.makeYard = ({ houses, outer, roads, bare = [], yards, props = [], trees = [], hedge = HEDGE }) => {
    const O = shape(outer), town = new Set([...O.rim, ...O.floor].map(c => key(...c))), cells = new Map(), gates = new Map(), grass = new Set(), stones = [], homes = [];
    const road = (x, y) => roads.some(inRect(x, y));
    for (const [x, y] of O.floor) cells.set(key(x, y), road(x, y) ? PATH : DIRT);
    for (const [x, y] of O.rim) cells.set(key(x, y), road(x, y) ? PATH : hedge);
    const inYard = new Set();
    for (const [i, mat, rects, gs] of yards) {
      const S = shape(rects), h = houses[i], isGate = (x, y) => gs.some(g => g[0] === x && g[1] === y), roof = (x, y) => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h;
      for (const [x, y] of S.rim) { inYard.add(key(x, y)); if (!isGate(x, y)) cells.set(key(x, y), mat); }
      for (const [x, y] of S.floor) inYard.add(key(x, y));
      gs.forEach(([x, y], k) => gates.set(key(x, y), [mat, k === 0, k === gs.length - 1]));
      stones.push(...stonesOf(h, S, gs));
      homes.push({ house: h, gates: gs, rim: S.rim, box: S.box, floor: S.floor.filter(([x, y]) => !roof(x, y)) });
    }
    // 풀: 마을 빈터는 듬성듬성, 마당은 담 밑과 집 뒤에만
    for (const [x, y] of O.floor) if (!inYard.has(key(x, y)) && !bare.some(inRect(x, y)) && (x * 13 + y * 29 + (x * y) % 7) % 10 < 8) grass.add(key(x, y));
    for (const H of homes) { const rim = new Set(H.rim.map(c => key(...c))), [a, b, c] = H.box, nearGate = (x, y) => homes.some(o => o.gates.some(g => Math.abs(g[0] - x) < 2 && Math.abs(g[1] - y) < 4)) || stones.some(s => Math.hypot(s[0] - x - 0.5, s[1] - y - 0.5) < 1.1);
      for (const [x, y] of H.floor) { const foot = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => rim.has(key(x + u, y + v)));
        if (((x === a + 1 || x === c - 1) && (y === b + 1 || y === b + 2)) || (!nearGate(x, y) && (foot ? (x * 7 + y * 11 + (x * y) % 5) % 10 < 6 : (x * 7 + y * 11) % 10 < 1))) grass.add(key(x, y)); } }
    // 막는 자리: 살림살이의 발밑과 나무 밑동 (칸 단위 [왼쪽, 위, 오른쪽, 아래])
    const boxes = [...props.filter(p => p[3]).map(([, x, y, w, d]) => [x - w / 2, y - d, x + w / 2, y]), ...trees.map(([, , x, y]) => [x - 0.22, y - 0.35, x + 0.22, y])], B = O.box;
    return { box: B, gates, stones, homes, props, trees, boxes,
      inside: (x, y) => town.has(key(x, y)), grassAt: (x, y) => grass.has(key(x, y)), dirtAt: (x, y) => cells.has(key(x, y)), // 담 밑은 흙이다
      place: set => { for (const [k, c] of cells) { const [x, y] = k.split(',').map(Number); set(x, y, c); } }, // 땅에 울타리·길·담을 놓는다. 집은 그다음에
      hits: (x0, y0, x1, y1) => x1 > B[0] && x0 < B[2] + 1 && y1 > B[1] && y0 < B[3] + 1 && boxes.some(b => x1 > b[0] && x0 < b[2] && y1 > b[1] && y0 < b[3]) }; // 칸 단위 네모가 살림살이에 닿나
  };

  // 담과 문 그리기. f(색, x, y, 너비, 높이)는 낮은 해상도 점 하나 단위, tile(x, y)는 칸 번호, isGate(x, y)는 마당 문인가 (모두 지도 배열의 칸)
  const pen = ({ f, hash, tile, isGate, LP }) => {
    // 담 이음새: 칸마다 왼·오른·위·아래가 이어졌는지 보고, 지붕(윗면)을 하나로 합쳐 그린다
    const joinOf = (tx, ty) => { const c = tile(tx, ty), at = (a, b) => tile(tx + a, ty + b), g = (a, b) => at(a, b) === GATE || isGate(tx + a, ty + b), one = (a, b, side) => { const v = at(a, b); return fam(v) ? (v === c ? 2 : 1) : side && g(a, b) ? 1 : 0; }; // 2 같은 담으로 이어짐 · 1 맞닿지만 끝을 막음 · 0 없음
      return { c, l: one(-1, 0, true), r: one(1, 0, true), u: one(0, -1), d: one(0, 1), gl: g(-1, 0), gr: g(1, 0) }; };
    const drawWall = (tx, ty) => { const X = tx * LP, Y = ty * LP, J = joinOf(tx, ty), { c, l, r, u, d } = J, R = (a, b) => hash(a * 3 + 11, b * 5 + 7), hz = l || r, a = l ? 0 : 3, b = r ? 16 : 13;
      const S = { 5: { t: -2, e: 5, edge: '#20222e' }, 20: { t: -6, e: 2, edge: '#3a2e22' }, 19: { t: 0, e: 6, edge: '#2e2b2a' }, 21: { t: -4, e: 5, edge: '#14301c' }, 18: { t: -4, e: 2, edge: '#2a1a0c' } }[c], pick = (L, x, y) => L[Math.floor(R(x, y) * L.length)];
      // 앞면: 가로로 뻗은 쪽과, 세로 담의 아래 끝
      const face = (x0, x1) => { if (x1 <= x0) return; const w = x1 - x0, x = X + x0;
        if (c === 5) { f('#a88a62', x, Y + 5, w, 7); f('#c4a67a', x, Y + 7, w, 1); for (let k = x0; k < x1 - 2; k += 5) { const y = Y + 8 + (Math.floor((X + k) / 5) % 2) * 2; f('#8c8a82', X + k, y, 3, 2); f('#b0ada4', X + k, y, 2, 1); } f('#5e5a52', x, Y + 12, w, 4); for (let k = x0; k < x1; k += 4) { f('#8a8478', X + k, Y + 12, Math.min(3, x1 - k), 2); f('#a29c8e', X + k, Y + 12, Math.min(3, x1 - k), 1); } f('rgba(20,14,24,0.35)', x, Y + 5, w, 2); }
        else if (c === 20) { f('#b08856', x, Y + 2, w, 13); f('#c89e6a', x, Y + 5, w, 1); for (const q of [6, 11]) for (let k = x0 + (q === 11 ? 2 : 0); k < x1 - 2; k += 5) { f('#8d8172', X + k, Y + q, 3, 2); f('#b0a592', X + k, Y + q, 3, 1); } f('#6e4c2a', x, Y + 15, w, 1); f('rgba(40,24,10,0.35)', x, Y + 2, w, 2); }
        else if (c === 19) { f(S.edge, x, Y + 5, w, 11); for (let q = 0; q < 3; q++) for (let k = x0 - (q % 2) * 2; k < x1;) { const sw = 4 + Math.floor(R(X + k, Y + q) * 3), p = Math.max(k, x0), e = Math.min(k + sw - 1, x1); if (e > p) { f(pick(['#7f7a71', '#8f887b', '#6d6962', '#877b69'], X + k, Y + q + 40), X + p, Y + 6 + q * 3, e - p, 2); if (R(X + k, Y + q + 80) < 0.15) f('#62793f', X + p, Y + 6 + q * 3, Math.min(2, e - p), 1); } k += sw; } }
        else if (c === 21) { f(S.edge, x, Y + 4, w, 12); for (let n = 0; n < w * 5; n++) f(pick(['#2f6234', '#3c7a3c', '#24502c'], X + n + x0, Y + 33), x + Math.floor(R(X + n, Y + 1 + x0) * (w - 1)), Y + 4 + Math.floor(R(X + n, Y + 77) * 10), 2, 2); if (R(X, Y + 55) < 0.5) f('#f0b03a', x + Math.floor(R(X, Y + 21) * (w - 2)), Y + 6 + Math.floor(R(X, Y + 22) * 6), 2, 2); }
        else { f(S.edge, x, Y - 1, w, 17); for (let k = x0; k < x1; k++) { const t = Math.floor(R(X + k, Y) * 4); f(pick(['#8a6638', '#a57f4a', '#b8945a', '#7a5830', '#c8a468'], X + k, Y + 9), X + k, Y - 5 + t, 1, 20 - t); f('#e0c890', X + k, Y - 5 + t, 1, 1); } for (const q of [1, 9]) { f('#3a2412', x, Y + q, w, 3); f('#9a7444', x, Y + q, w, 1); for (let k = x0 + (5 - (X + x0) % 5) % 5; k < x1; k += 5) f('#e0c890', X + k, Y + q, 1, 3); } f(S.edge, x, Y + 15, w, 1); } };
      if (c === 18) { // 싸리: 엮은 가지. 세로는 다발을 겹쳐 세우고, 꺾이거나 끝나는 곳엔 말뚝을 박는다
        const tuft = (y0, y1) => { for (let y = y0; y < y1; y += 5) { f(S.edge, X + 4, Y + y, 8, 6); for (let k = 0; k < 8; k++) { const t = Math.floor(R(X + k, Y + y) * 3); f(pick(['#8a6638', '#a57f4a', '#b8945a', '#7a5830', '#c8a468'], X + k, Y + y + 9), X + 4 + k, Y + y - 3 + t, 1, 8 - t); f('#e0c890', X + 4 + k, Y + y - 3 + t, 1, 1); } f('#4a3018', X + 4, Y + y + 3, 8, 1); } };
        if (hz || !d) { face(a, b); if (d) tuft(5, 15); } else tuft(0, 15);
        if ((hz && (u || d)) || (!!l + !!r + !!u + !!d < 2 && !J.gl && !J.gr)) { const x = J.gr && !d && !u ? X + 11 : J.gl && !d && !u ? X + 1 : X + 6; f('#24160a', x - 1, Y - 8, 6, 24); f('#6e4a28', x, Y - 7, 4, 22); f('#a47a48', x, Y - 7, 1, 22); f('#c89c62', x, Y - 7, 4, 1); }
        return; }
      if (d) { face(a, 3); face(13, b); } else face(a, b);
      // 윗면: 어두운 테두리를 모두 깔고, 그 위에 속을 채워 하나로 잇는다
      const H = hz || !d ? [a, b] : null, V = [u ? S.t : S.t, d ? 16 : S.e], vert = u || d, dark = [], fill = [];
      if (H) { dark.push([H[0], S.t, H[1], S.e]); fill.push([H[0] + (l === 2 ? 0 : 1), S.t + 1, H[1] - (r === 2 ? 0 : 1), S.e - 1]); }
      if (vert) { dark.push([3, u && !H ? 0 : V[0], 13, V[1]]); fill.push([4, u ? (u === 2 ? (H ? S.t : 0) : S.t + 1) : S.t + 1, 12, d === 2 ? 16 : d ? 15 : S.e - 1]); }
      for (const [p, q, s, e] of dark) f(S.edge, X + p, Y + q, s - p, e - q);
      const tex = (x, y, w, h, v) => { // v: 세로로 뻗은 담
        if (c === 5) { f('#3a4054', x, y, w, h); if (v) for (let k = 0; k < h; k++) { if ((y + k) % 3 === 0) f('#2a2e3e', x, y + k, w, 1); } else for (let k = 0; k < w; k++) if ((x + k) % 3 === 0) f('#2a2e3e', x + k, y, 1, h); }
        else if (c === 20) { f('#a08a5c', x, y, w, h); if (v) for (let k = 0; k < h; k++) { if ((y + k) % 2) { f('#7c6846', x, y + k, 2 + Math.floor(R(x, y + k) * 2), 1); f('#7c6846', x + w - 2 - Math.floor(R(x + 4, y + k) * 2), y + k, 3, 1); } } else for (let k = 0; k < w; k++) if ((x + k) % 2) { f('#7c6846', x + k, y + h - 2 - Math.floor(R(x + k, y) * 2), 1, 3); } }
        else if (c === 19) { f('#4a4642', x, y, w, h); if (v) for (let k = 0; k < h; k += 4) { const s = 2 + Math.floor(R(x, y + k) * 3), hh = Math.min(3, h - k); f(pick(['#a8a296', '#bab3a3', '#969289', '#aea18b'], x, y + k), x, y + k, s, hh); f(pick(['#a8a296', '#bab3a3', '#969289', '#aea18b'], x + 3, y + k), x + s + 1, y + k, w - s - 1, hh); f('#cfc8b8', x, y + k, s, 1); f('#cfc8b8', x + s + 1, y + k, w - s - 1, 1); } else for (let k = 0; k < w;) { const s = Math.min(w - k, 3 + Math.floor(R(x + k, y) * 3)); f(pick(['#a8a296', '#bab3a3', '#969289', '#aea18b'], x + k, y + 4), x + k, y, Math.max(1, s - (k + s < w ? 1 : 0)), h); f('#cfc8b8', x + k, y, Math.max(1, s - 1), 1); k += s; } }
        else { f('#3a7238', x, y, w, h); for (let n = 0; n < w * h / 2; n++) f(pick(['#5c9a48', '#78b458', '#4a8640', '#2f6234'], x + n, y + 3), x + Math.floor(R(x + n, y) * (w - 1)), y + Math.floor(R(x + n, y + 9) * (h - 1)), 2, 2); } };
      fill.forEach(([p, q, s, e], i) => tex(X + p, Y + q, s - p, e - q, !(H && i === 0)));
      if (c === 5 || c === 20) { // 용마루: 가로와 세로가 한 줄로 만난다
        const [hi, lo] = c === 5 ? ['#7a849c', '#566078'] : ['#c0ac7e', '#a89262'], m = c === 5 ? 0 : -3;
        if (vert) { const y0 = u ? (H ? S.t : 0) : m, y1 = d ? 16 : m + 2; f(lo, X + 7, Y + y0, 2, y1 - y0); f(hi, X + 7, Y + y0, 1, y1 - y0); }
        if (H) { const p = l === 2 ? 0 : l ? 1 : vert ? 7 : 4, q = r === 2 ? 16 : r ? 15 : vert ? 9 : 12; f(lo, X + p, Y + m, q - p, 2); f(hi, X + p, Y + m, q - p, 1); }
        if (H && vert) { f(S.edge, X + 6, Y + m - 1, 4, 4); f(hi, X + 7, Y + m, 2, 2); } }
      for (const [on, x] of [[J.gl, 0], [J.gr, 10]]) if (on && c === 5 && tile(tx + (x ? 1 : -1), ty) !== GATE) { // 기와 담의 문기둥: 담보다 조금 높은 돌기둥에 기와를 얹는다
        f('#2e2a28', X + x, Y - 2, 6, 18); f('#8f877a', X + x + 1, Y - 1, 4, 16); f('#b4ac9c', X + x + 1, Y - 1, 1, 16); for (const q of [4, 9, 13]) f('#5e5a52', X + x + 1, Y + q, 4, 1); f('#20222e', X + x - 1, Y - 6, 8, 5); f('#3a4054', X + x, Y - 5, 6, 3); f('#7a849c', X + x, Y - 5, 6, 1); }
    };
    // 문: 담 끝에 바로 붙은 기둥과, 안쪽으로 열어 둔 문짝
    const drawGate = (m, first, last, X, Y) => {
      const post = x => { if (m === 5) return; const [o, b, hi] = ['#24160a', '#6e4a28', '#a47a48']; f(o, X + x, Y - 9, 5, 25); f(b, X + x + 1, Y - 8, 3, 23); f(hi, X + x + 1, Y - 8, 1, 23); f('#c89c62', X + x + 1, Y - 8, 3, 1); };
      const leaf = (x, w) => { const top = m === 5 ? -1 : -5, h = 15 - top;
        if (m === 18 || m === 19) { f('#2a1a0c', X + x, Y + top, w, h); for (let k = 0; k < w - 1; k++) { const t = Math.floor(hash(X + k, Y) * 3); f(['#a57f4a', '#b8945a', '#8a6638', '#c8a468'][Math.floor(hash(X + k, Y + 5) * 4)], X + x + k, Y + top - 1 + t, 1, h - t); } for (const q of [2, 8, 14]) { f('#3a2412', X + x, Y + top + q, w, 2); f('#e0c890', X + x + 1, Y + top + q, 1, 2); f('#e0c890', X + x + w - 3, Y + top + q, 1, 2); } f('#3a2412', X + x + w - 1, Y + top, 1, h); }
        else { f('#24160a', X + x, Y + top, w, h); f('#7a5230', X + x + 1, Y + top + 1, w - 2, h - 2); for (let k = 2; k < w - 1; k += 3) f('#54361c', X + x + k, Y + top + 1, 1, h - 2); for (const q of [3, 12]) f('#4a2e18', X + x + 1, Y + top + q, w - 2, 2); f('#d8b048', X + x + w - 3, Y + top + 8, 1, 2); } };
      if (first) { leaf(m === 5 ? 0 : 5, first && last ? 5 : 8); post(0); } if (last) { if (!first && (m === 5 || m === 20)) leaf(m === 5 ? 8 : 3, 8); post(11); } };
    const drawStone = (sx, sy, r) => { const a = Math.round(sx * LP) - 4, b = Math.round(sy * LP) - 2, w = 8 + Math.floor(r * 3); f('#4e4038', a, b + 1, w, 5); f('#4e4038', a + 1, b, w - 2, 7); f('#8f877a', a + 1, b + 1, w - 2, 4); f('#b0a898', a + 2, b + 1, w - 5, 1); };
    return { wall: drawWall, gate: drawGate, stone: drawStone };
  };
  // 담 그림자. rect(x, y, 너비, 높이, 짙기)
  const wallShade = (rect, tile, tx, ty, LP) => { const c = tile(tx, ty), side = a => fam(tile(tx + a, ty)) || tile(tx + a, ty) === GATE, l = side(-1), r = side(1), d = fam(tile(tx, ty + 1)), k = c === TILE ? 0.85 : 0.75;
    if (!d || l || r) rect(tx * LP + (l ? 0 : 5), ty * LP + 16, (r ? 16 : 15) - (l ? 0 : 5), 4, k); if (d) rect(tx * LP + 13, ty * LP + (r ? 16 : 2), 4, r ? 4 : 16, k); };

  // 마당 살림살이 그림 (낮은 해상도, 발밑 가운데 기준)
  const ART = (() => { const mk = (w, h, fn, line = true) => { const a = document.createElement('canvas'); a.width = w + 2; a.height = h + 2; const g = a.getContext('2d'); g.translate(1, 1); fn((c, x, y, W = 1, H = 1) => { g.fillStyle = c; g.fillRect(x, y, W, H); }, g); if (!line) return a;
      const I = g.getImageData(0, 0, w + 2, h + 2), D = I.data, on = (x, y) => x >= 0 && y >= 0 && x < w + 2 && y < h + 2 && D[(y * (w + 2) + x) * 4 + 3] > 120, put = []; for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) put.push([x, y]); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1e1620'; for (const [x, y] of put) g.fillRect(x, y, 1, 1); return a; };
    const jar = (f, x, y, w, h, c = 0) => { const [d, m, l] = [['#4a2a1c', '#6e4028', '#a06a42'], ['#3e2a26', '#5c4038', '#8c6a58']][c]; for (let i = 0; i < h; i++) { const t = i / (h - 1), k = Math.round((1 - Math.sin(Math.PI * (0.22 + t * 0.62))) * w * 0.45), W = w - k * 2; f(m, x + k, y + i, W, 1); f(d, x + k + W - Math.ceil(W * 0.3), y + i, Math.ceil(W * 0.3), 1); if (i > 1 && i < h - 2) f(l, x + k + 1, y + i, 1, 1); } f(d, x + 1, y - 1, w - 2, 1); f(l, x + 1, y - 2, w - 2, 1); f(m, x + 2, y - 3, w - 4, 1); f('#1e1620', x + 1, y, w - 2, 1); };
    const slab = (f, w, y) => { f('#6d6962', 0, y, w, 4); f('#a8a296', 0, y, w, 1); for (let k = 3; k < w; k += 6) f('#4a4642', k, y + 1, 1, 3); };
    const log = (f, x, y, r = 5) => { f('#6e4526', x, y, r, r); f('#d8a868', x + 1, y + 1, r - 2, r - 2); f('#a87442', x + 2, y + 2, 1, 1); };
    const straw = (f, x, y, w, h) => { f('#a98c54', x, y, w, h); for (let k = 0; k < w; k++) { if ((k * 7 + y) % 3 === 0) f('#86693a', x + k, y + 1, 1, h - 1); if ((k * 5 + y) % 4 === 0) f('#cdb27a', x + k, y, 1, h - 2); } };
    return {
      jars1: mk(13, 14, f => { slab(f, 13, 10); jar(f, 0, 4, 6, 7, 1); jar(f, 6, 2, 7, 10); }),
      jars2: mk(20, 17, f => { slab(f, 20, 13); jar(f, 1, 4, 8, 10); jar(f, 10, 6, 6, 8, 1); jar(f, 14, 9, 5, 6); }),
      jars3: mk(32, 21, f => { slab(f, 32, 17); jar(f, 1, 4, 9, 10, 1); jar(f, 11, 3, 9, 11); jar(f, 21, 4, 9, 10, 1); jar(f, 4, 11, 7, 8); jar(f, 13, 12, 6, 7, 1); jar(f, 21, 11, 7, 8); }),
      wood: mk(20, 15, f => { for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - (r === 2 ? 1 : 0); k++) log(f, k * 5 + (r === 2 ? 2 : 0), 10 - r * 5); }),
      trough: mk(24, 15, f => { f('#54361c', 1, 0, 3, 15); f('#8a6038', 1, 0, 1, 15); f('#54361c', 20, 0, 3, 15); f('#8a6038', 20, 0, 1, 15); f('#7a5230', 0, 2, 24, 2); f('#a47a48', 0, 2, 24, 1); f('#6e4a28', 3, 8, 18, 6); f('#8a6038', 3, 8, 18, 1); straw(f, 5, 6, 14, 3); }),
      strawbale: mk(18, 13, f => { straw(f, 0, 6, 9, 7); straw(f, 9, 6, 9, 7); straw(f, 4, 0, 10, 7); f('#6e5128', 0, 9, 18, 1); f('#6e5128', 4, 3, 10, 1); }),
      altar: mk(14, 19, f => { f('#8b867b', 1, 11, 12, 8); f('#b8b1a2', 0, 9, 14, 3); f('#6d6962', 1, 15, 12, 1); f('#6d6962', 6, 12, 1, 3); f('#d8d0bc', 3, 5, 3, 4); f('#f2ead8', 3, 5, 3, 1); f('#e8e0c8', 9, 4, 2, 5); f('#ffb040', 9, 1, 2, 3); f('#fff0a0', 9, 2, 1, 1); }),
      candles: mk(9, 9, f => { f('#8b867b', 0, 6, 9, 3); f('#b8b1a2', 0, 6, 9, 1); for (const x of [1, 6]) { f('#e8e0c8', x, 3, 2, 3); f('#ffb040', x, 0, 1, 3); } }),
      sotdae: mk(17, 40, f => { f('#6e4a28', 8, 6, 2, 34); f('#a47a48', 8, 6, 1, 34); f('#7a5a38', 2, 3, 11, 4); f('#a4825a', 2, 3, 11, 1); f('#7a5a38', 13, 1, 2, 3); f('#c89c62', 15, 2, 2, 1); f('#7a5a38', 0, 2, 3, 2); f('#c84040', 5, 12, 3, 9); f('#f2ead8', 10, 11, 3, 10); f('#4a72b8', 5, 21, 2, 5); }),
      books: mk(30, 13, f => { f('#b39a66', 0, 0, 30, 13); for (let k = 0; k < 30; k += 2) f('#96804f', k, 1, 1, 11); f('#7a6438', 0, 0, 30, 1); f('#7a6438', 0, 12, 30, 1); for (const [x, y, c] of [[3, 3, '#3c5a8c'], [11, 2, '#8c3c3c'], [19, 3, '#4c7a50'], [7, 8, '#8c3c3c'], [22, 8, '#3c5a8c']]) { f('#f2ead8', x, y, 6, 4); f(c, x, y, 6, 1); f(c, x, y, 1, 4); f('#a8a088', x + 2, y + 2, 3, 1); } }, false),
      bench: mk(20, 10, f => { f('#7a5230', 0, 0, 20, 6); f('#a47a48', 0, 0, 20, 1); f('#c09a62', 1, 1, 18, 1); for (let k = 4; k < 20; k += 5) f('#5c3c20', k, 1, 1, 4); f('#54361c', 1, 6, 2, 4); f('#54361c', 17, 6, 2, 4); }),
      table: mk(34, 20, f => { f('#7a5230', 0, 4, 34, 11); f('#b08650', 0, 4, 34, 2); for (let k = 4; k < 34; k += 6) f('#5c3c20', k, 6, 1, 8); f('#54361c', 0, 14, 34, 2); for (const x of [1, 30]) f('#54361c', x, 16, 3, 4); f('#6a2c24', 10, 4, 13, 5); f('#94463a', 10, 3, 13, 2); f('#e8e0c8', 12, 2, 3, 2); f('#c8bda0', 17, 1, 3, 3); f('#e8e0c8', 20, 3, 2, 1); jar(f, 27, 3, 5, 5); }),
      drum: mk(19, 24, (f, g) => { f('#54361c', 1, 3, 2, 21); f('#54361c', 16, 3, 2, 21); f('#a03a30', 0, 1, 19, 3); f('#d06a50', 0, 1, 19, 1); for (let y = 0; y < 13; y++) { const k = Math.round(6.5 - Math.sqrt(42.25 - (y - 6) ** 2)); f('#8c2c28', 3 + k, 5 + y, 13 - k * 2, 1); } for (let y = 0; y < 9; y++) { const k = Math.round(4.5 - Math.sqrt(Math.max(0, 20.2 - (y - 4) ** 2))); f('#e8d8b0', 5 + k, 7 + y, 9 - k * 2, 1); } f('#c84040', 8, 10, 2, 3); f('#3c5a8c', 10, 10, 1, 3); }),
      spears: mk(20, 30, f => { for (const x of [3, 8, 13, 17]) { f('#7a5230', x, 5, 1, 25); f('#c8ccd8', x, 0, 1, 5); f('#8a92a8', x + 1, 2, 1, 3); f('#c83c34', x - 1, 6, 3, 2); } f('#54361c', 0, 15, 20, 2); f('#54361c', 0, 25, 20, 2); f('#54361c', 0, 14, 2, 16); f('#54361c', 18, 14, 2, 16); }),
      bundles: mk(20, 17, f => { f('#8c4a3c', 0, 7, 10, 10); f('#b06a54', 1, 7, 8, 2); f('#6a3228', 4, 5, 3, 3); f('#4c5c84', 10, 9, 10, 8); f('#7484ac', 11, 9, 8, 2); f('#36446a', 14, 7, 3, 3); f('#b8a478', 5, 1, 10, 7); f('#d8c89c', 6, 1, 8, 2); f('#8c7848', 5, 4, 10, 1); }),
      crates: mk(19, 18, f => { for (const [x, y, w, h] of [[0, 8, 11, 10], [11, 10, 8, 8], [2, 0, 9, 8]]) { f('#8a6038', x, y, w, h); f('#b08650', x, y, w, 2); f('#54361c', x, y + h - 1, w, 1); f('#54361c', x + w - 1, y, 1, h); f('#54361c', x + Math.floor(w / 2), y + 2, 1, h - 3); } }),
      charcoal: mk(18, 11, f => { for (let y = 0; y < 11; y++) { const w = 6 + y; f(y % 2 ? '#2c2a34' : '#3a3844', 9 - Math.floor(w / 2), y, w, 1); } for (const [x, y] of [[8, 2], [5, 5], [11, 6], [3, 9], [13, 9], [8, 8]]) { f('#5e5c6c', x, y, 2, 1); } f('#e0703a', 7, 6, 1, 1); f('#e0703a', 12, 8, 1, 1); }),
      anvil: mk(13, 14, f => { f('#6e4a28', 2, 7, 9, 7); f('#8a6038', 2, 7, 2, 7); f('#c89c62', 2, 7, 9, 1); f('#5a5e70', 1, 2, 11, 3); f('#9aa0b4', 0, 1, 12, 2); f('#4a4e5e', 4, 5, 5, 2); f('#ff9a40', 6, 0, 4, 1); }),
      tub: mk(12, 10, f => { f('#7a5230', 0, 2, 12, 8); f('#a47a48', 1, 2, 2, 8); f('#54361c', 9, 2, 3, 8); f('#3a2412', 0, 5, 12, 1); f('#4a86b0', 1, 1, 10, 2); f('#9ad0e8', 3, 1, 3, 1); }),
      pepper: mk(26, 12, f => { f('#b39a66', 0, 0, 26, 12); for (let k = 0; k < 26; k += 2) f('#96804f', k, 1, 1, 10); f('#7a6438', 0, 0, 26, 1); f('#7a6438', 0, 11, 26, 1); for (let k = 0; k < 62; k++) { const x = 2 + (k * 7) % 22, y = 2 + Math.floor((k * 5) / 11) % 8; f(['#c8322a', '#e0523a', '#9c2420'][k % 3], x, y, 2, 1); } }, false),
      horse: mk(34, 27, f => { const b = '#a87448', d = '#7a5030', l = '#cc9a68', k = '#3a2620'; f(b, 7, 9, 19, 8); f(l, 8, 9, 17, 2); f(d, 8, 15, 17, 2); for (const x of [8, 12, 20, 24]) { f(x === 12 || x === 20 ? d : b, x, 16, 3, 9); f(k, x, 25, 3, 2); } f(b, 23, 4, 5, 8); f(b, 26, 1, 5, 5); f(b, 29, 3, 5, 4); f(l, 27, 1, 3, 1); f(d, 32, 5, 2, 2); f(b, 26, -1, 2, 2); f('#f2ead8', 30, 3, 1, 1); f(k, 22, 2, 3, 8); f(k, 25, 0, 2, 3); f(k, 4, 9, 3, 11); f(k, 5, 8, 3, 2); f('#3c5a8c', 12, 7, 8, 6); f('#6c8abc', 12, 7, 8, 1); f('#c8a048', 12, 12, 8, 1); f('#8a3028', 14, 5, 5, 3); }),
      haystack: mk(26, 27, f => { for (let y = 0; y < 27; y++) { const w = Math.min(26, 4 + Math.round(y * 1.05)), x = 13 - Math.floor(w / 2); f('#a98c54', x, y, w, 1); for (let k = 0; k < w; k++) { const q = (k * 13 + y * 7 + k * y) % 9; if (q < 2) f('#86693a', x + k, y, 1, 1); else if (q === 4) f('#cdb27a', x + k, y, 1, 1); } f('#7c6034', x + w - Math.ceil(w * 0.2), y, Math.ceil(w * 0.2), 1); } f('#6e5128', 6, 13, 14, 1); f('#6e4a28', 12, -1, 2, 3); }),
      cart: mk(38, 21, f => { f('#8a6038', 6, 5, 25, 6); f('#b08650', 6, 5, 25, 1); for (let k = 10; k < 31; k += 5) f('#54361c', k, 6, 1, 5); f('#6e4a28', 0, 9, 8, 2); f('#b8a478', 9, -1, 9, 6); f('#d8c89c', 10, -1, 7, 1); f('#8c7848', 9, 2, 9, 1); f('#8c4a3c', 19, 0, 9, 5); f('#b06a54', 20, 0, 7, 1); for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const r = Math.hypot(x - 6, y - 6); if (r < 6.5 && (r > 4.6 || x === 6 || y === 6)) f(r > 4.6 ? '#54361c' : '#8a6038', 16 + x, 8 + y, 1, 1); } }),
      veg: mk(40, 24, f => { for (let r = 0; r < 3; r++) { f('#4e3526', 0, r * 8 + 2, 40, 6); f('#6b4a34', 0, r * 8 + 2, 40, 2); for (let k = 2; k < 38; k += 6) { const y = r * 8; f('#2f6234', k, y + 1, 4, 3); f('#5c9a48', k + 1, y, 3, 2); f('#8cc060', k + 1, y, 1, 1); if (r === 1) f('#d8584a', k + 1, y + 2, 1, 1); } } }, false),
      flowers: mk(26, 13, f => { for (let k = 0; k < 26; k++) f(['#3a7238', '#4a8640', '#2f6234'][(k * 5) % 3], k, 4 + (k * 3) % 3, 1, 8 - (k * 3) % 3); for (let k = 0; k < 13; k++) { const x = (k * 9) % 24, y = 2 + (k * 5) % 7; f(['#e88aa8', '#f0d060', '#f2ead8', '#c86ab0'][k % 4], x, y, 2, 2); } for (let k = 0; k < 26; k += 5) { f('#8f877a', k, 11, 4, 2); f('#b0a898', k, 11, 3, 1); } }, false),
      hen: mk(10, 9, f => { f('#e8e0d0', 1, 3, 6, 4); f('#e8e0d0', 6, 1, 2, 4); f('#bdb4a4', 1, 5, 5, 1); f('#c83c34', 6, 0, 2, 1); f('#e8a040', 8, 2, 1, 1); f('#e8e0d0', 0, 1, 2, 3); f('#e8a040', 3, 7, 1, 2); f('#e8a040', 5, 7, 1, 2); }),
      hen2: mk(10, 9, f => { f('#a8582c', 3, 3, 6, 4); f('#c87840', 2, 1, 2, 4); f('#7a3c20', 4, 5, 5, 1); f('#c83c34', 2, 0, 2, 1); f('#e8a040', 1, 2, 1, 1); f('#2c4a44', 8, 0, 2, 4); f('#e8a040', 4, 7, 1, 2); f('#e8a040', 6, 7, 1, 2); }),
      // 네 마을의 살림: 약초 멍석 · 깎다 만 장승 · 통나무 · 황태 덕 · 설피 걸이 · 썰매 · 그물 · 소금 가마니 · 엎어 둔 배 · 도깨비 물건
      herbs: mk(28, 13, f => { f('#b39a66', 0, 0, 28, 13); for (let k = 0; k < 28; k += 2) f('#96804f', k, 1, 1, 11); f('#7a6438', 0, 0, 28, 1); f('#7a6438', 0, 12, 28, 1); for (let k = 0; k < 8; k++) { const x = 2 + (k % 4) * 6, y = 2 + Math.floor(k / 4) * 5; f('#e0c08a', x, y + 1, 4, 1); f('#c49a5c', x + 1, y + 2, 1, 2); f('#c49a5c', x + 3, y + 2, 1, 1); f('#4c8040', x, y, 2, 1); } }),
      totem: mk(13, 36, f => { f('#7a4e2c', 2, 2, 9, 34); f('#a87442', 2, 2, 3, 34); f('#5a3820', 9, 2, 2, 34); f('#54361c', 1, 0, 11, 4); f('#7a5230', 1, 0, 11, 1); f('#f2ead8', 3, 9, 3, 3); f('#f2ead8', 8, 9, 3, 3); f('#1c1420', 4, 10, 1, 1); f('#1c1420', 9, 10, 1, 1); f('#c89c62', 6, 11, 2, 5); f('#8c2c28', 4, 18, 6, 2); f('#f2ead8', 5, 18, 1, 1); f('#f2ead8', 8, 18, 1, 1); f('#d8a868', 0, 34, 4, 2); f('#d8a868', 10, 33, 3, 2); }),
      logs: mk(34, 14, f => { for (const [x, y] of [[0, 7], [4, 0]]) { f('#6e4526', x, y, 28, 7); f('#8c5c34', x, y, 28, 2); f('#54361c', x, y + 6, 28, 1); for (let k = 5; k < 24; k += 7) f('#54361c', x + k, y + 3, 3, 1); f('#d8a868', x + 25, y, 4, 7); f('#a87442', x + 26, y + 2, 2, 3); } }),
      fishrack: mk(40, 28, f => { for (const x of [0, 37]) { f('#54361c', x, 0, 3, 28); f('#8a6038', x, 0, 1, 28); } for (const y of [3, 13]) { f('#8a6038', 0, y, 40, 2); f('#54361c', 0, y + 1, 40, 1); for (let k = 4; k < 36; k += 4) { f('#c8a25c', k, y + 2, 2, 7); f('#ecd49a', k, y + 2, 1, 5); f('#8c6c3c', k, y + 8, 2, 1); } } }),
      shoes: mk(26, 24, f => { f('#54361c', 0, 2, 2, 22); f('#54361c', 24, 2, 2, 22); f('#8a6038', 0, 2, 26, 2); for (const x of [3, 10, 17]) { f('#a47a48', x + 1, 5, 4, 1); f('#a47a48', x, 6, 1, 8); f('#a47a48', x + 5, 6, 1, 8); f('#a47a48', x + 1, 14, 4, 1); for (let y = 7; y < 14; y += 2) f('#d8c89c', x + 1, y, 4, 1); f('#d8c89c', x + 2, 6, 1, 8); } }),
      sled: mk(32, 13, f => { f('#8a6038', 2, 2, 27, 4); f('#b08650', 2, 2, 27, 1); for (let k = 6; k < 28; k += 6) f('#54361c', k, 3, 1, 3); f('#54361c', 5, 6, 2, 4); f('#54361c', 23, 6, 2, 4); f('#6e4a28', 0, 10, 30, 2); f('#a47a48', 0, 10, 30, 1); f('#6e4a28', 29, 7, 2, 4); f('#c8b890', 30, 3, 2, 1); }),
      net: mk(44, 26, f => { for (const x of [0, 21, 42]) { f('#54361c', x, 0, 2, 26); f('#8a6038', x, 0, 1, 26); } f('#c8b890', 0, 2, 44, 1); for (let y = 3; y < 19; y++) for (let x = 2; x < 42; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) f(y > 15 ? '#4a6474' : '#7c98a4', x, y); for (let k = 4; k < 42; k += 6) f('#d88a3c', k, 18, 2, 2); }),
      salt: mk(30, 19, f => { for (const [x, y] of [[0, 9], [10, 9], [5, 1]]) { straw(f, x, y, 11, 10); f('#6e5128', x, y + 3, 11, 1); f('#6e5128', x, y + 7, 11, 1); f('#f4f4f0', x + 3, y, 5, 2); } for (let y = 0; y < 8; y++) f(y % 2 ? '#e4e8ec' : '#fafcfc', 25 - y / 2 - 1 | 0, 11 + y, 3 + y, 1); }),
      hull: mk(40, 15, f => { for (let y = 0; y < 13; y++) { const w = Math.min(40, 22 + y * 2), x = 20 - Math.floor(w / 2); f(y % 4 === 3 ? '#4a3220' : '#7a5a3a', x, y, w, 1); } f('#a4825a', 9, 0, 22, 1); f('#a4825a', 5, 4, 30, 1); f('#54361c', 6, 13, 4, 2); f('#54361c', 30, 13, 4, 2); }),
      goods: mk(34, 21, f => { f('#7a5230', 0, 8, 34, 9); f('#b08650', 0, 8, 34, 2); f('#8c2c48', 0, 10, 34, 3); f('#c8506c', 0, 10, 34, 1); f('#54361c', 1, 17, 3, 4); f('#54361c', 30, 17, 3, 4); f('#e0b040', 2, 3, 6, 5); f('#fff0a0', 3, 3, 2, 1); f('#5cb8a8', 11, 1, 4, 7); f('#a8e8d8', 11, 1, 1, 7); f('#e0b040', 18, 5, 5, 3); f('#e0b040', 19, 3, 3, 2); f('#6c5cb0', 26, 2, 5, 6); f('#a898e8', 27, 2, 1, 6); }),
      line: mk(44, 26, f => { f('#54361c', 0, 0, 2, 26); f('#8a6038', 0, 0, 1, 26); f('#54361c', 42, 0, 2, 26); f('#8a6038', 42, 0, 1, 26); f('#c8b890', 2, 2, 40, 1); for (const [x, w, h, c, d] of [[4, 9, 15, '#e8e0d0', '#bdb4a4'], [15, 8, 12, '#8aa4c4', '#64809f'], [25, 6, 16, '#e8e0d0', '#bdb4a4'], [33, 7, 11, '#d89a9a', '#b07272']]) { f(c, x, 2, w, h); f(d, x + w - 2, 3, 2, h - 1); f(d, x + 2, 6, 1, h - 5); } }) }; })();
  const FLAT = new Set(['herbs', 'books', 'flowers', 'pepper', 'veg']); // 바닥에 깔린 것: 사람이 늘 위에 선다
  window.YARD_KIT = { fam, pen, wallShade, ART, FLAT, WALLS: { TILE, BRUSH, STONE, MUD, HEDGE } };
})();
