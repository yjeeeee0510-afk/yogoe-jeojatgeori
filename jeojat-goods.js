// PROTOTYPE - NOT FOR PRODUCTION
// 저잣거리의 소품 서른일곱 개 (JEOJAT-LOOK-001). 옛 그림을 보지 않고 처음부터 새로 그렸고, 그중 열일곱 개(dots로 적은 것)는 대표님이 고르신 SDXL 원본을 도트로 바꿨다 ("소품들은 이전 시안 주지말고 완전히 새로 그리게 해보자", 2026-12-26).
// 점 하나가 화면 2칸이고, 발밑은 맨 아랫줄 가운데다. 꺼내 쓰는 곳은 jeojat-props.js의 JPROP.get
//   JGOODS['장독대']()   그림 판을 새로 그려 준다 (색표와 모양은 아래)
window.JGOODS = (() => {
  // ── 색표: 어두운 쪽은 차갑게, 밝은 쪽은 따뜻하게 ──
  const WOOD = ['#2e1c26', '#4a2e2a', '#6e472c', '#94643e', '#bb8858', '#deb27a'];
  const STONE = ['#3a3844', '#5a5660', '#7d7774', '#a09889', '#c2b9a6', '#e2dac6'];
  const RED = ['#3c1228', '#6a1a2e', '#9c2630', '#c83a30', '#e2603e', '#f29a68'];
  const STRAW = ['#4a3430', '#6e532e', '#94723e', '#b8924e', '#d4b26c', '#eed69c'];
  const WHITE = ['#5c5e80', '#8e90ac', '#bcbcc8', '#e2dcd0', '#fbf4e2'];
  const BLUE = ['#1c2244', '#2a3866', '#3a5488', '#5478a8', '#7ea2c0'];
  const CLAY = ['#2a1626', '#46242a', '#6a3830', '#92543c', '#b87850', '#e2b088'];   // 붉은 옹기
  const DARK = ['#1e1a2a', '#342c38', '#4e4246', '#6e5e58', '#948070', '#c8b49c'];   // 검은 옹기

  // ── 도구 ──
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function board(w, h) {
    const g = new Array(w * h).fill(null);
    const B = {
      w, h, get: (x, y) => x < 0 || y < 0 || x >= w || y >= h ? null : g[y * w + x],
      set: (q, x, y) => { if (q && x >= 0 && y >= 0 && x < w && y < h) g[y * w + x] = q; },
      cut: (x, y) => { if (x >= 0 && y >= 0 && x < w && y < h) g[y * w + x] = null; },
      box: (q, x, y, a = 1, b = 1) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) B.set(q, x + i, y + j); },
      // 점 지도: 글자마다 색
      map: (rows, key, x, y) => rows.forEach((r, j) => [...r].forEach((c, i) => B.set(key[c], x + i, y + j))),
      // 다각형 안을 q(색 또는 함수(x,y))로 채움
      poly: (pts, q) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let inn = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if ((ay > y + .01) !== (by > y + .01) && x < (bx - ax) * (y + .01 - ay) / (by - ay) + ax) inn = !inn; } if (inn) B.set(typeof q === 'function' ? q(x, y) : q, x, y); } },
      line: (q, x0, y0, x1, y1, t = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) B.box(q, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, 1); },
      // 둘레 여덟 점에 같은 색이 하나도 없는 외톨이 점을 가장 흔한 이웃 색으로 바꿈
      tidy: () => { const s = g.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = s[y * w + x]; if (!q) continue; const m = {}; let same = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { if (!i && !j || x + i < 0 || y + j < 0 || x + i >= w || y + j >= h) continue; const v = s[(y + j) * w + x + i]; if (v === q) same++; else if (v) m[v] = (m[v] || 0) + 1; } if (!same) { const e = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; if (e) g[y * w + x] = e[0]; } } },
      out: () => { const P = PIXART(w, h, 1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y * w + x]) P.f(g[y * w + x], x, y); return P.done(true); }
    };
    return B;
  }

  // 점을 글자로 적은 그림: w는 폭, pal은 색들(a, b, … z, A, …), s는 왼쪽 위부터 한 점에 한 글자, '.'은 빈 점
  function dots(w, pal, s) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), P = pal.split(' '), code = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    c.width = w; c.height = s.length / w;
    for (let i = 0; i < s.length; i++) if (s[i] !== '.') { x.fillStyle = '#' + P[code.indexOf(s[i])]; x.fillRect(i % w, i / w | 0, 1, 1); }
    return c;
  }

  // ── 1. 장독대 ──
  // 항아리: hs는 줄마다의 반너비(가운데 cx), 뚜껑은 항아리 맨 위에 얹음
  function jar(B, cx, base, hs, C, lid) {
    const top = base - hs.length + 1, n = hs.length;
    hs.forEach((h, j) => { const y = top + j; [cx - h - 1, cx + h + 1].forEach(x => { if (B.get(x, y)) B.set(C[0], x, y); });   // 다른 것과 겹치는 곳만 구분선
      for (let x = -h; x <= h; x++) { const u = (x + h) / (2 * h); let s = u < .1 ? 2 : u < .46 ? 3 : u < .7 ? 2 : 1; if (u >= .16 && u < .34) s = 4; if (j > n * .72) s = Math.max(1, s - 1); if (j < 2) s = Math.max(1, s - 1); B.set(C[s], cx + x, y); } });
    const m = Math.max(...hs), hx = cx - Math.round(m * .5);   // 배에 맺힌 반짝임
    B.box(C[5], hx, top + Math.round(n * .2), m > 5 ? 2 : 1, Math.max(2, Math.round(n * .16)));
    // 뚜껑: 납작한 접시를 엎은 꼴에 작은 꼭지
    const a = lid, y = top - 2;
    B.box(C[3], cx - 1, y - 1, 2, 1); B.box(C[2], cx + 1, y - 1, 1, 1);
    [[a - 2, 0], [a, 1]].forEach(([h, j]) => { for (let x = -h; x <= h; x++) { const u = (x + h) / (2 * h); B.set(C[u < .12 ? 3 : u < .45 ? 4 : u < .75 ? 3 : 2], cx + x, y + j); } });
    for (let x = -a; x <= a; x++) B.set(C[x < 0 ? 2 : 1], cx + x, y + 2);
    B.box(C[0], cx - a + 1, y + 3, a * 2 - 1, 1);
  }
  function jangdok() {
    const B = board(49, 33), S = STONE;
    // 돌단: 윗면과 앞면
    B.box(S[3], 1, 21, 47, 8); B.box(S[4], 1, 22, 26, 6); B.box(S[2], 38, 21, 10, 8);
    B.box(S[5], 0, 28, 30, 1); B.box(S[4], 30, 28, 19, 1);
    [[0, 11], [11, 9], [20, 13], [33, 8], [41, 8]].forEach(([x, w], i) => { const d = x > 30 ? 1 : 0; B.box(S[3 - d], x, 29, w, 4); B.box(S[4 - d], x, 29, w - 1, 1); B.box(S[2 - d], x, 32, w, 1); B.box(S[1 - d], x + w - 1, 29, 1, 4); });
    // 뒷줄 큰 독
    jar(B, 9, 25, [6, 7, 8, 8, 9, 9, 9, 9, 9, 9, 8, 8, 8, 7, 7, 6, 6, 5], CLAY, 7);
    jar(B, 40, 25, [5, 6, 7, 8, 8, 8, 8, 8, 7, 7, 7, 6, 6, 5], CLAY, 6);
    jar(B, 25, 25, [4, 5, 6, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 4], DARK, 6);
    // 금줄: 새끼줄에 붉은 고추를 끼워 장맛을 지킴
    for (let x = 1; x <= 17; x++) { const y = 12 + Math.round(2.2 * (1 - ((x - 9) / 8) ** 2)); B.set(STRAW[4], x, y); B.set(CLAY[1], x, y + 1); }
    [[5, 15], [9, 15], [13, 15]].forEach(([x, y]) => { B.box(RED[4], x, y, 1, 3); B.box(RED[2], x + 1, y, 1, 2); });
    // 앞줄 작은 단지
    jar(B, 17, 29, [3, 4, 5, 5, 5, 4, 4, 3], DARK, 5);
    jar(B, 33, 29, [3, 4, 4, 4, 4, 3, 3], CLAY, 4);
    B.tidy(); return B.out();
  }

  // ── 2. 수레 ──
  function sack(B, x, y, w, h, d = 0) {   // 짚으로 짠 가마니
    const T = STRAW; for (let j = 0; j < h; j++) { const e = j === 0 || j === h - 1 ? 1 : 0; for (let i = e; i < w - e; i++) { let s = j < 2 ? 5 : j < h - 3 ? 4 : j < h - 1 ? 3 : 2; if (i > w * .7) s--; if ((i + (j >> 1) * 2) % 4 === 0 && j > 1) s--; B.set(T[clamp(s - d, 1, 5)], x + i, y + j); } }
    [Math.round(w * .25), Math.round(w * .72)].forEach(i => { B.box(T[1], x + i, y, 1, h); B.box(T[5 - d], x + i - 1, y + 1, 1, h - 3); });
  }
  function cart() {
    const B = board(49, 33), W = WOOD;
    sack(B, 24, 0, 17, 7); B.box(STRAW[0], 16, 7, 32, 1);
    sack(B, 15, 7, 16, 7); sack(B, 32, 7, 16, 7, 1); B.box(STRAW[0], 31, 8, 1, 6);
    // 끌채: 왼쪽으로 완만하게 내려가 받침목에 괴임
    for (let x = 0; x < 15; x++) { const y = 19 - Math.floor(x / 5); B.box(W[5], x, y, 1, 1); B.box(W[4], x, y + 1, 1, 1); B.box(W[2], x, y + 2, 1, 1); }
    B.box(W[4], 1, 16, 2, 8); B.box(W[2], 3, 16, 1, 8); B.box(W[5], 1, 16, 2, 1);   // 멍에 거는 가로목
    B.box(W[3], 8, 21, 2, 12); B.box(W[1], 10, 21, 1, 12);                          // 받침목
    // 바닥 틀
    B.box(W[5], 13, 14, 36, 1); B.box(W[4], 13, 15, 36, 1); B.box(W[3], 13, 16, 36, 2); B.box(W[1], 13, 18, 36, 1);
    [17, 44].forEach(x => { B.box(W[4], x, 13, 2, 6); B.box(W[1], x + 2, 14, 1, 5); });
    B.box(W[0], 17, 19, 28, 2);
    // 바퀴: 굵은 테, 여덟 살, 바퀴통
    const cx = 32, cy = 22; for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) { const r = x * x + y * y; if (r > 114) continue;
      const l = -x - y; let q = W[0]; if (x === 0 || y === 0 || Math.abs(x) === Math.abs(y)) q = l >= 0 ? W[4] : W[3];
      if (r > 62) q = l > 6 ? W[5] : l > -5 ? W[4] : W[3];
      if (r < 10) q = l > 1 ? W[5] : l > -2 ? W[4] : W[3]; if (r < 2) q = W[1]; B.set(q, cx + x, cy + y); }
    B.tidy(); return B.out();
  }

  // ── 3. 장터 천막 ──
  function persimmon(B) {
    // 광주리에 담은 감, 가운데는 푸성귀, 오른쪽은 겹친 사발
    const K = { r: RED[3], o: '#f0a03c', y: RED[5], d: RED[2], s: STRAW[3], t: STRAW[1], u: STRAW[0], g: '#5a9444', h: '#2c5a3a', l: '#a8c060', w: WHITE[4], v: WHITE[3], m: WHITE[2], n: WHITE[1] };
    B.map(['...oorr...', '..oyorrd..', '.oorooorr.', '.yorroyrd.', 'ssssssttuu', '.sstssttu.', '..sttttu..'], K, 4, 27);
    B.map(['.ll..gl..', 'lgglgggh.', '.gghlggh.', 'lghggghh.', '.vwhvwmh.', '.vwmvwmn.', '..vm.vm..'], K, 15, 27);
    B.map(['wwwvm', '.wvm.', 'wwwvm', '.wvm.', 'wwwvm', 'wwvvn', '.wvm.'], K, 24, 27);
  }
  function stall(R = RED, goods = persimmon) {
    const B = board(34, 46), W = WOOD;
    B.box(R[0], 4, 14, 26, 21);                                       // 안쪽 그늘
    [8, 15, 22].forEach(x => B.box(R[1], x, 20, 3, 14));              // 뒤 가림천 주름
    // 기둥
    [[2, 0], [29, 1]].forEach(([x, d]) => { B.box(W[4 - d], x, 4, 1, 42); B.box(W[3 - d], x + 1, 4, 1, 42); B.box(W[1], x + 2, 14, 1, 32); });
    // 지붕 천 윗면: 네 귀가 기둥에 묶여 가운데가 처짐. 줄마다 왼끝·오른끝을 직접 잡음
    const L = [4, 4, 3, 3, 2, 2, 2, 1, 1, 1, 0, 0, 0], top = x => 3 + Math.round(3 * (1 - ((x - 16.5) / 12.5) ** 2)), low = x => 13 + Math.round(3 * (1 - ((x - 16.5) / 16.5) ** 2));
    for (let x = 0; x < 34; x++) for (let y = 3; y <= low(x); y++) { const e = L[Math.min(12, y - 3)]; if (x < e || x > 33 - e || (x >= 4 && x <= 29 && y < top(x))) continue;
      const t = (y - 3) / 13, d = (x - 16.5) / 16.5; let s = 4;
      // 처진 골: 왼 비탈은 그늘, 오른 비탈은 볕
      const m = .16 - t * .34; if (d < m && d > -.62 + t * .3) s = 3; if (d > .62) s = 3; if (d > .84) s = 2;
      // 귀에서 가운데로 뻗은 굵은 주름
      const g1 = Math.abs((x - 4) * .62 - (y - 4)), g2 = Math.abs((29 - x) * .62 - (y - 4)); if (g1 < .8 && x > 5 && x < 14) s = 2; if (g2 < .8 && x > 19 && x < 28) s = 2; if (d < -.7 && y < 11) s = 5;
      if (x >= 4 && x <= 29 && y === top(x)) s = 5; B.set(R[s], x, y); }
    // 앞자락: 큰 주름이 여섯 점마다 한 번, 끝단은 물결
    for (let x = 0; x < 34; x++) { const b = low(x), p = (x + 1) % 7, len = [4, 5, 5, 5, 5, 4, 4][p]; B.set(R[x > 28 ? 4 : 5], x, b); for (let y = 1; y <= len; y++) { let s = p < 1 ? 1 : p < 4 ? 3 : p < 6 ? 2 : 1; if (x > 28) s = Math.max(1, s - 1); if (y === len) s = Math.max(1, s - 1); B.set(R[s], x, b + y); } }
    B.box(W[4], 3, 0, 2, 5); B.box(W[3], 29, 0, 2, 5);                // 천을 뚫고 나온 기둥 끝
    B.box(STRAW[5], 3, 4, 2, 1); B.box(STRAW[4], 29, 4, 2, 1);        // 묶은 새끼줄
    // 좌판
    B.box(W[4], 0, 34, 34, 3); B.box(W[5], 0, 34, 34, 1); B.box(W[2], 0, 37, 34, 2);
    B.box(W[1], 1, 39, 32, 7); for (let x = 1; x < 33; x += 8) { B.box(W[3], x, 39, 7, 7); B.box(W[2], x + 5, 39, 2, 7); }
    goods(B);
    B.tidy(); return B.out();
  }

  // ── 4. 평상 ──
  const bench = () => dots(33, '211622 a87c54 6e4a36 8a6446 c89a5c eab068 6b94a8 48a8d8 24345c 7e5838 50352c 3f2824 2c1a12',   // SDXL 원본을 도트로 바꾼 것
    '....aaaaaaaaaaaaaaaaaaaaaaaaa.......abbbcccccccccccccccccccbdda......abebbeeeeeeeeeeeeeeeeebbeda......abebfegggggefffffffffffbeea.....abebefghhhhhifffffffffffeeeea....aeebfeiiiiiiiffffffffffffbeea...abeejffeeeeeefffffffffffffbeeda..abeejjjjjddddjjjjjjjjjjjjjjbeda.accbdddddddddddddddddddddddccbdkaacccjjddddddddddddddddddddcccckkaallkkkkkkkkkkkkkkkkkkkkklllllllla.aammmmaaaaaaaaaaaaaaaaaaammmmaa...akkcla.................amccma....akccla.................alccka....akccla.................alccka....akccla.................alccka....akkla...................akkka.....aaa.....................aaa...');

  // ── 5. 석등 ──
  function lantern() {
    const B = board(20, 46), S = STONE;
    // 층마다 윗줄 y와 줄별 반너비. 너비는 모두 짝수(가운데가 두 점 사이)
    const layer = (y, hs, o = 0) => hs.forEach((h, j) => { for (let i = 0; i < h * 2; i++) { const u = (i + .5) / (h * 2), s = u < .5 ? 4 : u < .75 ? 3 : 2; B.set(S[clamp(s + o, 0, 5)], 10 - h + i, y + j); } });
    const lip = (y, h) => { for (let i = 0; i < h * 2; i++) B.set(S[i < h * 1.2 ? 5 : 3], 10 - h + i, y); };
    // 보주
    layer(0, [1, 2, 2, 1]); B.set(S[5], 8, 1); layer(4, [3], 0); layer(5, [2], -1);
    // 여덟모 지붕돌: 귀가 살짝 들림
    lip(6, 3); layer(7, [4, 5, 7, 9]); layer(11, [10], 0); layer(12, [9], -2); layer(13, [7], -3);
    B.box(S[5], 0, 9, 1, 2); B.set(S[5], 0, 10); B.set(S[5], 1, 10); B.box(S[3], 19, 9, 1, 2); B.set(S[3], 18, 10); B.box(S[2], 14, 7, 1, 1);
    for (let j = 0; j < 5; j++) { B.set(S[5], 7 - j, 7 + j); B.set(S[2], 12 + j, 7 + j); }   // 내림마루
    // 불집과 불빛
    layer(14, [6, 6, 6, 6, 6, 6, 6, 6, 6]); B.box(S[1], 6, 15, 8, 8); B.box('#d8702c', 7, 16, 6, 7); B.box('#f4ae48', 7, 17, 6, 6); B.box('#ffe89c', 8, 18, 4, 4); B.box(S[1], 9, 15, 2, 1);
    // 연꽃 윗받침
    lip(23, 8); layer(24, [8, 7, 5], -1); [4, 8, 11, 15].forEach(x => B.box(S[1], x, 24, 1, 2));
    // 기둥
    layer(27, [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]); B.box(S[1], 7, 27, 6, 1); B.box(S[5], 8, 29, 1, 7);
    // 엎은 연꽃 아랫받침과 땅에 닿는 바닥돌
    lip(38, 5); layer(39, [7, 8, 8], 0); [4, 8, 11, 15].forEach(x => B.box(S[1], x, 40, 1, 2));
    lip(42, 10); layer(43, [10, 10, 10], -1);
    // 이끼
    [[0, 44, 4], [0, 45, 6], [13, 45, 4]].forEach(([x, y, n]) => B.box('#6a7a4a', x, y, n, 1)); B.box('#8c9a58', 0, 43, 3, 1);
    B.tidy(); return B.out();
  }

  // ── 6. 빨랫줄 (SDXL 원본을 도트로 바꾼 것) ──
  const laundry = () => dots(68, '211622 bd9a7b 9b6c4d 744330 4e392e 5d5650 312722 4d729b f7f1e6 d9c6b6 8cbadb 6b96bd b1ddf5 d85b4f 364b68 f18a7a a43d35',
    '..aaa..........................................................aaa...abcca........................................................accca.abbcdea......................................................abbceea.acddeeaaaaa..........................................aaaaaaadbceeea.aceeddceeeeaaaaaa.aaaa......................aaaaaaaaaffeeecddegggeaabbeegggeeeeecccddadggeaaaaaaaaaaaaaaaaaaaaaaeegeeffhhhhheeggggegeeaacbbeeaageccciiijdddbbeeeeeeeeeeeeeeddeeeeeggegeefkkklmllfeaaaddddeaacbbdea.aciiiiiijnnbiiiiieeggggggeeeeeffffeeeeelkkmmmlmlkkfa.abbcdeaacbbdea.aiiiiiiijnniiiiiibffffffffbbbbbbbbbeeaalkkmmklmhkloa.abbcdeaacbbdeaaiiiiiiiijnniiiiiijbfaaaafiiiiiiiiiiba.alkkmmklmhmloa.abbcdeaacbbdeaaiiiiijiijnniiiiiijjfa..aeiijjiijjbbba.alkmmmklmhmkoa.abbcdeaacbcdeffiiiiijiipnniijiiiijja..aeppnnppqqnqqa.alkmmmkhmhmkoa.abbcdeaacbcdefiiiiijiiipqniijiiiijjja.aepppnppnppnqa.almmkmlhmhmkoeaabbcdeaacbcdffiiiiibiiinqniiijiiiijja.acpppnppnppnqfaalmmkmlhmhkkoeaabbcdeaadbcdfiiiiiibiiinqniiijiiiiijfaacpppnppqppnqfaalmkkmhhmhkkheaabbcdeaadbcffiiiiibbijijqqiiijbiiiijfafppppnppqnpnqfaakmlkmhhmhkkheaabbcdeaadbcfiiiiijcjijiijqiiijbjiiijjffpppppppqnpnqfafkmlkmhhmhkkheaabbcdeaadbcfiiiijcejijiiijiiijjeiiiijffpppppppqnpnqfffkklkmohmhlkheaabbcdeaadbcfiijjjebjijiiiiiiijbeiiiijffpppppppqnpnnfffkklkkohkhllheaabbcdeaadbcfejjjcebjjbiijjiiijbeeiijjjfpnpcpppqnpnneffkllkkookhhlheaabbcdeaadbcfeeeceebibbijjiiiijbeeiijffdpnpcpppqnpnneffkllkkookhhlhegfcbcdeaadbcdeaaaaebjbbijjjiiibbeeefaaadpnpcpppqnpqndffkhlkkookhhlhegfcbcdeaadccdea...abjbbijjjiijbbaaaa..adpnpdpppqnpqndfflhlllookhhlheaaccddgaadccdea...agjbbjjjjiijbba.....anpnpdpppqnpqndfflhlllookhhlheaaccdegaadccdea...aggbbbbjjjjbbba....afnnnpdpppqnpqnqfflhlllookhhlhegfccdegaadccdea....aaaaaaaaaaaaa.....afnnppdpppqnpnnqfflhllloolholhegfccdeeaadcddea......................afnnppdpppqnnnnqeflhhlloolholheaaccdeeaadcddea......................adnnppdppnqnnnqqefhhhlhoolhohhegfccdeeaadcddea......................adnnpqqpnnqqnnqqefhhhlhoohhohhogfccdegaaeddeea......................adnnpqqpnnqqnnqqeohhhlooohhhhhogfccdegaaeddeea......................adnnndqnnnqqnnqqeohhhlooohhhhhogfccdegaaeddeea......................aqnnndqnnnqqnnqqdehhhlooohhhhhoagcddegaaeddeea......................aqnnndqnnnqqnnqqddoohhgaaooooggaadddegaaeddega......................aqnnqdnnnnqqnnqqddaggga..aaaaaa.adddegaaeedega.....................aeqnnqdnnnnqqnnqqdeaaaa..........adddegaaeeeega.....................aeqnnddnnnnqqnnqqqea.............adddegaaeeeega.....................aennndqnnnnqqnnnqqea.............adddegaaeeeega.....................aeendedqnnqqqqqqddea.............adddegaaeeeega......................agggeeggggggggggga..............addeegaaeeegga.......................aaaaaaaaaaaaaaaa...............addeegaaeeegga......................................................addeggaageegga.....................................................aeeegggaageggga......................................................aggggga.agggga......................................................agggga...aaaa........................................................aaaa..');

  // ── 7. 장작더미 ──
  function wood() {
    const B = board(32, 24), W = WOOD;
    const A = { a: W[5], b: W[4], c: W[3], d: W[1], e: W[2] }, P = { a: '#f0d09c', b: '#d8a874', c: '#b07850', d: W[1], e: W[2] };
    const T = {   // 자른 면: 통나무(나이테), 반으로 쪼갠 것, 넷으로 쪼갠 것 둘
      o: ['..eedd..', '.eaaaad.', 'eaaccabd', 'eacaacbd', 'eacabcbd', 'eabccbbd', '.dbbbbd.', '..dddd..'],
      n: ['..eedd..', '.eaaabd.', 'eaaccabd', 'eacaacbd', 'eacaacbd', 'dddddddd'],
      l: ['ee......', 'eaee....', 'eabaee..', 'eaabaae.', 'eaabaabd', 'eaaabbbd', 'eaaaabcd', 'dddddddd'],
      r: ['......ee', '....eebd', '..eeaabd', '.eaabbcd', 'eaabbbcd', 'eaaabbcd', 'eaaaabcd', 'dddddddd'] };
    const put = (t, x, y, p) => B.map(T[t], p ? P : A, x, y);
    B.box(W[0], 2, 12, 28, 11); B.box(W[0], 7, 6, 18, 8);               // 틈새 그늘
    put('o', 8, 1, 0); put('l', 16, 1, 1);
    put('r', 0, 8, 1); put('n', 8, 10, 1); put('o', 16, 8, 0); put('l', 24, 8, 0);
    put('o', 0, 16, 0); put('l', 8, 16, 0); put('o', 16, 16, 1); put('o', 24, 16, 0);
    // 쪼갠 장작에 박아 둔 도끼
    B.line(W[4], 22, 6, 30, 0, 2); B.line(W[2], 23, 7, 31, 1, 1);
    B.map(['.dd.....', 'dzzdd...', 'dzzyyddd', 'dzzyyyxd', 'dzzyxxxd', 'dzzxddd.', '.ddd....'], { z: '#c8ccd0', y: '#8a8e9c', x: '#50546a', d: W[0] }, 17, 3);
    return B.out();
  }

  // ── 8. 말 ──
  const COAT = ['#2c1826', '#4c2a2c', '#74402e', '#9c5c38', '#c0804c', '#dea870'];
  const HAIR = ['#1e1626', '#32242e', '#4a3638'];
  function horse() {
    const B = board(48, 42), C = COAT, H = HAIR, R = RED, FAR = (x, y) => y < 29 ? C[0] : C[1];
    // 먼 쪽 다리
    B.poly([[25, 24], [30, 24], [29, 31], [28, 34], [28, 39], [25, 39], [25, 31]], FAR);
    B.poly([[33, 23], [38, 23], [36, 28], [35.5, 31], [36, 39], [33, 39], [32.5, 31]], FAR);
    B.box(H[1], 24, 39, 4, 3); B.box(H[1], 32, 39, 4, 3);
    // 꼬리
    B.poly([[42, 14], [45, 15], [47, 18], [48, 25], [48, 32], [47, 36], [45.5, 34], [46, 28], [45, 21], [42, 18]], (x, y) => x - y * .15 < 42.6 && y > 15 ? H[2] : H[1]);
    // 몸통
    B.poly([[18, 18], [22, 13], [26, 12], [31, 14], [36, 13], [40, 13], [43, 15], [44, 19], [43, 24], [38, 26], [33, 27], [26, 27], [20, 25], [18, 22]], (x, y) => { const v = (y - 13) / 14; return C[v < .14 ? 4 : v < .52 ? 3 : 2]; });
    // 엉덩이 살과 어깨
    B.poly([[36, 14], [41, 14], [43, 17], [41, 20], [37, 19]], C[4]);
    // 목
    B.poly([[14, 4], [19, 4], [23, 8], [27, 13], [25, 20], [22, 23], [18, 22], [17, 18], [15, 13], [13, 10]], (x, y) => C[x - y * .5 < 11.5 ? 4 : x - y * .5 < 14.5 ? 3 : 2]);
    // 가까운 다리: 무릎과 뒷무릎 마디를 두고 아래로 가늘어짐
    B.poly([[19, 20], [25, 20], [24, 28], [23, 31], [24, 33], [22.5, 36], [23, 39], [20, 39], [20, 34], [19, 32], [20, 28]], x => C[x < 22 ? 3 : 2]);
    B.poly([[36, 17], [44, 17], [44, 23], [42.6, 26], [44, 28], [44, 31], [43, 34], [43, 39], [40, 39], [40, 33], [39, 29], [36, 26], [35, 21]], (x, y) => C[y < 27 ? (x < 40 ? 3 : 2) : x < 42 ? 3 : 2]);
    B.box(H[1], 19, 39, 4, 3); B.box(H[2], 19, 39, 2, 2); B.box(H[1], 39, 39, 4, 3); B.box(H[2], 39, 39, 2, 2); B.line(C[1], 35, 22, 38, 28); B.line(C[1], 25, 22, 24, 27);   // 넓적다리와 어깨 뒤 구분선
    // 머리: 넓은 볼, 좁아지는 콧등, 뭉툭한 주둥이
    B.poly([[13, 3], [17, 3], [18, 7], [18, 11], [15, 13], [12, 14], [10, 17], [8, 19], [5, 18], [4, 15], [7, 10], [10, 5]], (x, y) => C[x + y < 19 ? 4 : x + y < 25 ? 3 : 2]);
    
    // 귀, 갈기, 앞머리
    B.map(['.a..', 'ab..', 'abd.', 'abd.'], { a: C[4], b: C[3], d: C[1] }, 14, 0);
    B.poly([[17, 2], [20, 3], [24, 7], [27, 11], [27, 14], [24, 13], [23, 16], [21, 13], [21, 11], [19, 11], [19, 8], [17, 6]], (x, y) => x - y > 14 ? H[2] : H[1]);
    B.box(H[1], 13, 2, 2, 2); B.box(H[1], 12, 3, 2, 3);
    // 굴레와 고삐
    B.line(R[2], 7, 12, 10, 15); B.line(R[2], 10, 13, 15, 6); 
    // 안장: 붉은 언치 위에 나무 안장
    B.poly([[27, 13], [37, 13], [37, 22], [36, 23], [28, 23], [27, 22]], (x, y) => y > 20 || x < 28 || x > 35 ? STRAW[4] : R[x < 30 ? 4 : x < 34 ? 3 : 2]);
    B.map(['ab......ab', 'abb....abb', '.aabbbbbc.', '.bbbbccc..'], { a: WOOD[4], b: WOOD[2], c: WOOD[1] }, 27, 9);
    // 말뚝과 매어 둔 줄
    B.box(WOOD[4], 0, 22, 1, 20); B.box(WOOD[3], 1, 22, 1, 20); B.box(WOOD[1], 2, 23, 1, 19); B.box(STRAW[4], 0, 25, 3, 2);
    [[9, 17], [9, 18], [9, 19], [8, 20], [8, 21], [7, 22], [7, 23], [6, 24], [5, 25], [4, 25], [3, 25]].forEach(([x, y]) => B.set(STRAW[4], x, y));
    B.tidy();
    B.box(C[3], 19, 30, 1, 2);
    // 작아도 남아야 하는 점: 눈, 콧구멍, 입 (다리와 꼬리 사이 빈틈 하나는 메움)
    B.set(H[1], 44, 26);
    B.box(H[0], 11, 7, 2, 2); B.set(C[5], 11, 7); B.box(H[0], 5, 14, 1, 2); B.box(C[1], 6, 17, 3, 1); return B.out();
  }

  // ── 9. 장독 작은 것, 중간 것 (장독대와 한 식구) ──
  function dais(B, y, w, seams) {   // 낮은 돌단: 윗면 다섯 줄, 앞면 네 줄
    const S = STONE, m = Math.round(w * .62);
    B.box(S[4], 1, y, m, 5); B.box(S[3], m, y, w - 1 - m, 5); B.box(S[5], 0, y + 5, m, 1); B.box(S[4], m, y + 5, w - m, 1);
    seams.forEach((x, i) => { const e = i < seams.length - 1 ? seams[i + 1] : w, d = x >= m ? 1 : 0; B.box(S[3 - d], x, y + 6, e - x, 3); B.box(S[2 - d], x, y + 8, e - x, 1); B.box(S[1 - d], e - 1, y + 6, 1, 3); });
  }
  function jarsSmall() {
    const B = board(21, 22); dais(B, 13, 21, [0, 9, 15]);
    jar(B, 14, 16, [4, 5, 6, 6, 6, 6, 5, 5, 5, 4], CLAY, 5);
    jar(B, 6, 18, [3, 4, 5, 5, 6, 6, 6, 5, 5, 5, 4, 4], DARK, 5);
    B.tidy(); return B.out();
  }
  function jarsMid() {
    const B = board(31, 25); dais(B, 16, 31, [0, 8, 19, 25]);
    jar(B, 22, 20, [5, 6, 7, 7, 8, 8, 8, 8, 8, 7, 7, 7, 6, 6, 5], CLAY, 6);
    jar(B, 7, 19, [4, 5, 6, 6, 6, 6, 6, 5, 5, 5, 4], DARK, 5);
    jar(B, 14, 21, [2, 3, 4, 4, 4, 4, 3, 3], CLAY, 4);
    // 뚜껑 위에 엎어 둔 흰 사발
    B.map(['.wwv.', 'wwvvm'], { w: WHITE[4], v: WHITE[3], m: WHITE[2] }, 20, 0);
    B.tidy(); return B.out();
  }

  // ── 10. 다른 색 천막 셋 ──
  const GREEN = ['#16242c', '#1e3c38', '#2c5a3e', '#4a8044', '#74a450', '#a8c86c'];
  const GOLD = ['#3a2028', '#6a3c2c', '#a0682e', '#d09a3a', '#ecc258', '#fae69a'];
  const AZURE = ['#181c3c', '#26305c', '#345088', '#4a78b0', '#6c9ec8', '#a4cadc'];
  // 옷감 가게: 두루마리로 만 필을 쌓고, 뒤에 한 폭을 늘어뜨림
  function fabrics(B) {
    const roll = (x, y, w, a, b, c) => { B.box(b, x, y, w, 4); B.box(a, x, y, w - 2, 2); B.box(c, x, y + 3, w, 1); B.box(a, x + w - 3, y, 3, 4); B.box(c, x + w - 2, y + 1, 1, 2); B.box(c, x + w, y + 1, 1, 3); };
    B.box(GOLD[4], 20, 21, 3, 9); B.box(GOLD[3], 23, 21, 2, 9); B.box(GOLD[1], 25, 21, 1, 9);
    roll(5, 30, 10, GOLD[4], GOLD[3], GOLD[1]); roll(16, 30, 11, RED[4], RED[3], RED[1]); roll(9, 26, 11, '#fbf4e2', '#e2dcd0', '#8e90ac');
  }
  // 약재 가게: 서랍 달린 약장, 봉지에 싼 약, 뿌리 약재
  function herbs(B) {
    const W = WOOD; B.box(W[4], 5, 24, 11, 10); B.box(W[5], 5, 23, 11, 1);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { B.box(W[3], 5 + i * 5, 24 + j * 3, 4, 3); B.box(W[1], 5 + i * 5, 26 + j * 3, 5, 1); B.box(W[0], 6 + i * 5, 25 + j * 3, 2, 1); } B.box(W[1], 9, 24, 1, 10); B.box(W[1], 15, 24, 1, 10);
    // 끈으로 묶은 약봉지 둘
    B.map(['.wsv.', 'wwsvm', 'sssss', 'wwsvm', '.wsv.', 'wwsvm', 'sssss', 'wwsvm'], { w: WHITE[4], v: WHITE[3], m: WHITE[2], s: RED[3] }, 16, 26);
    // 잎 달린 인삼
    B.map(['.g..g.', 'ggghgg', '.gghh.', '..rq..', '.rrrq.', '.rrqq.', '.rrrq.', '.rqrq.', 'r.r.qq', 'r.q..q'], { g: GREEN[4], h: GREEN[3], r: '#f0dcb0', q: '#c09464' }, 22, 24);
  }
  // 짚신과 소쿠리 가게
  function strawgoods(B) {
    const K = { a: STRAW[5], b: STRAW[4], c: STRAW[3], d: STRAW[1], k: GOLD[0] };
    B.box(STRAW[3], 10, 19, 1, 2);   // 못에 건 둥근 체반
    B.map(['..aabb..', '.abbbbc.', 'abdbdbdc', 'abbbbbbc', 'abdbdbdc', 'bbbbbbcd', '.bcbccd.', '..cccd..'], K, 6, 20);
    [17, 17].forEach((x, i) => B.map(['aaaabbbbccd', 'ddddddddddd', '.abbbcbccd.', '.bcbcbcbcd.', '..bbccccd..'], K, x, 24 + i * 5));   // 겹쳐 둔 소쿠리
    B.map(['..aabbbc..', '.aabddbcc.', 'abbkkkkbcd', '.abcbbccd.', '..dcdcdd..'], K, 5, 29);   // 새끼줄 타래
  }

  // ── 11. 여물통 ──
  function trough() {
    const B = board(37, 23), W = WOOD, T = STRAW;
    // 여물: 끝이 삐죽한 짚 덩어리
    const topY = [9, 8, 7, 7, 5, 5, 4, 3, 4, 2, 2, 3, 1, 2, 1, 0, 1, 1, 2, 1, 2, 3, 2, 4, 3, 5, 5, 6, 7, 8, 9];
    topY.forEach((y0, i) => { for (let y = y0; y < 13; y++) { const g = (i * 2 + y) % 7, u = i / 30; let s = u < .45 ? 4 : u < .75 ? 3 : 2; if (y < y0 + 2) s++; if (g < 1) s -= 2; else if (g < 3) s--; if (y > 9) s--; B.set(T[clamp(s, 1, 5)], i + 3, y); } });
    // 통나무를 파낸 구유
    B.box(W[5], 0, 10, 37, 1); B.box(W[1], 3, 9, 1, 1); for (let x = 0; x < 37; x++) for (let y = 11; y < 20; y++) { const e = y > 17 ? 2 : y > 14 ? 1 : 0; if (x < e || x > 36 - e) continue; let s = y < 13 ? 4 : y < 16 ? 3 : y < 18 ? 2 : 1; if (x > 28 && s > 1) s--; B.set(W[s], x, y); }
    [[3, 14, 9], [16, 16, 11], [9, 17, 8], [27, 13, 6]].forEach(([x, y, n]) => B.box(W[y > 15 ? 1 : 2], x, y, n, 1));   // 나뭇결
    [[1, 0], [33, 1]].forEach(([x, d]) => { B.box(W[4 - d], x, 10, 1, 9); B.box(W[3 - d], x + 1, 10, 1, 9); B.box(W[1], x + 2, 11, 1, 8); });
    [[4, 0], [28, 1]].forEach(([x, d]) => { B.box(W[3 - d], x, 19, 4, 4); B.box(W[1], x + 4, 19, 1, 4); }); B.box(W[0], 9, 20, 19, 1);
    B.tidy(); return B.out();
  }

  // ── 12. 건초 더미 ──
  const hay = () => dots(43, '211622 4a2e2a eab068 9a7048 ffc050 74402e 7e5838 b87850 f8d878 f0a03c cc8040 9c5c38 92543c 6a3830 3c2018 4c2a2c c89a5c bb8858',   // SDXL 원본을 도트로 바꾼 것
    '.....................a....................................a....aba...aa.............................acaaaadefaaagca............................aceeehiecccecga............................acceeeieccecha..............................aceccceccjka................................aecjjkkjhfa................................ahhlhhlmnfa................................ahlhhlmnna.................................allhhllnnna................................agoooonppa...............................aaadikqfclnnaaa......................aaa..ahrhiiciieclnadra..aaa...............aqqeaarichiiececchlniedaacqqa..............aqeeeeiirciieecjkkhneecceecla...............aeeeeeigccceccjjllfmcceejla.................aeeeeegkkccccjjlmmfccjjha..................aeejjkmmfffaaafffffchhhfa...................alllklmfna...alllhlmmfa...................alllkklfnna...allhhlffna...................ahlkkkllnnna.alllhhllfnna..................apppnnnnppa...appppnnpppa..................apccllnqmpa...aiihknclnpa..................aciciieejmpa.aciiiiceclna.................agiiiieejjlma.aiiieeecclna................addiiieeccjklnakiiieecjjllna.........aaaa.addciieicccjkknariieiccjjllnna..aaaa.aqqqcaaidjhehcccchmmmnkjjjcccjllmlncaacllla.aqeeceelllhhqqhhhnnnnlllkkkkklmmnnccceela...aeeeeccllhhlmhhhddeellddknblllggcceejja....aeecccccccemaeeeeeeeeeeeckaeeeeeeccjjha.....acchjjkkhha.aeeeeccceeema.aeejjjkkkka......alllhkllnna..aeekjjkkkma..ahllhhmmnna......alllhlmnnna..ahhlkhhhmma..ahllhlfnnna......allhhhlmnna..alllllffppa..allhhhlfnna......annoooppppa.alllkkllffpa..annooofpppa......anikkkhjmpa..annnnnnpppa..anihhhhhffa......aiiiiiiclma..ademlnhhfpa..aiieeeeehfa.....aiiiiiecchlmaagieeeeeehfa.adiieeecchffa....aiiiececcjhlaaiiieeejchhfaagiieccjcchna...aliieeecjjhhmffiiiccecjhhnaliieicjjckhlna..alehehcccjhmmfhiiiicjjjhmmnmkkcccjcckllfa..alllhhhhhhmfffhhjjjjccjhmmnnlmhhhhhhlfffa...aaaaaaaaaaaaagglllmmmmffnnaaaaaaaaaaaaa.................aaaaaaaaaaaaa...............');

  // ── 13. 제상 ──
  const altar = () => dots(25, '211622 948070 fff0c4 a89c84 5478a8 e4cc9c f0a03c fd7d2b cc8040 ffd45c 6c6a70 34323e e0482e a8322a 6c3e2a f0ffff a86c48 c83a30',   // SDXL 원본을 도트로 바꾼 것
    '....aaaaaaaaaaaaaaaaa.......abbbbbbbbbbbbbbbbba......accccccccccccccccca......accdddddddddddddcda......acceeeeeeeeeeeebcda......affeeeeeghgeeeebcda......affeeeehhggheeebcda......affeeehhhghhieebcda......affeeehhgjghieebfda......affkeehhgjghieebfda......affkeehhhgghieebfda......afhkeeehggggeeebgda.....alfhkeeeehheeeeeigda.....aldhheeeehjheeeeiida......adffkkkkmhnokkkccda.....abdpfbbbnmnnobbbppka....abddpfbboonnnqobbppkba...abcdpbfbqnnqnqodbppbfba..accdfdffoqqqqqodbddbcfa.abccfdfccfooooofccddcccbaabbbbdddddbbbbbddddddbbba.annrmmrrrrmmmmmmrrmrnna..arrmmmmmmmmmmmmmmmmrrna..arrmmmmmmmmmmmmmmmmrrra..arrmmmmmmmmmmmmmmmmmrra..arrmmmmmmmmmmmmmmmmrrna..armmmmmmmmmmmmmmmmmmrna..arrmmmmmmmmmmmmmmmmrrna..ammmmmmmhhmmmmmmmmmmrra..ajjjjjjjjjjjjjjjjjjjjja..aiiiiiiiiiiiiiiiiiiiiia...aaaaaaaaaaaaaaaaaaaaa..');

  // ── 14. 촛불 ──
  function candles() {
    const B = board(15, 15), S = STONE, C = WHITE;
    B.box(S[4], 1, 12, 13, 1); B.box(S[3], 0, 13, 9, 1); B.box(S[2], 9, 13, 6, 1); B.box(S[2], 1, 14, 13, 1);
    const F = { o: '#e8702c', y: '#ffc24a', w: '#fff4c0' };
    const one = (x, y, h) => { B.map(['.o..', '.oo.', 'oyyo', 'oywo', '.ww.'], F, x, y); for (let j = 0; j < h; j++) { B.box(C[j ? 4 : 3], x, y + 5 + j, 2, 1); B.box(C[3], x + 2, y + 5 + j, 1, 1); B.box(C[1], x + 3, y + 5 + j, 1, 1); } B.set(C[3], x, y + 6); };
    one(0, 5, 3); one(11, 3, 5); one(5, 0, 8);
    return B.out();
  }

  // ── 15. 솟대 ──
  function sotdae() {
    const B = board(27, 61), W = WOOD, S = STONE;
    const pole = (x, y, w) => { for (let j = y; j < 58; j++) { B.box(W[4], x, j, 1, 1); B.box(W[3], x + 1, j, w - 2, 1); B.box(W[1], x + w - 1, j, 1, 1); } };
    pole(8, 9, 3); pole(20, 29, 3);
    [[8, 24], [8, 41], [20, 44]].forEach(([x, y]) => { B.box(W[2], x, y, 2, 2); });   // 옹이
    const K = { a: W[5], b: W[4], c: W[3], d: W[2], e: W[0] };
    B.map(['...aab..........', '..aabbc.........', '..aebbc.......cc', 'ddabbbc.....cccd', '...abbc.aaabbcd.', '...aabbaabbbccd.', '...aabbbbbbcccd.', '....bbbbbbcccd..', '.....cccccddd...', '........dd......'], K, 0, 0);
    B.map(['..aab.......', '.aebbc.....c', 'dabbbc...ccd', '..abbabbbcd.', '..aabbbbccd.', '...bbbbccd..', '....cccdd...'], K, 14, 23);
    // 금줄과 흰 종이, 오색 천
    B.box(STRAW[5], 7, 32, 5, 1); B.box(STRAW[3], 7, 33, 5, 1); B.box(WHITE[4], 6, 34, 2, 6); B.box(WHITE[2], 8, 34, 1, 5); B.box(RED[3], 10, 34, 2, 8); B.box(RED[1], 12, 34, 1, 7); B.box('#3a5488', 9, 34, 1, 5);
    // 밑을 다진 돌무지
    const st = (x, y, w, h, d) => { B.box(S[4 - d], x, y, w, h); B.box(S[5 - d], x + 1, y - 1, w - 2, 1); B.box(S[2 - d], x + 1, y + h - 1, w - 1, 1); B.box(S[2 - d], x + w - 1, y, 1, h); };
    st(7, 54, 6, 3, 1); st(17, 55, 6, 3, 2); st(12, 55, 6, 4, 1); st(2, 57, 7, 4, 0); st(9, 58, 7, 3, 0); st(16, 57, 5, 4, 1); st(20, 58, 6, 3, 1);
    B.tidy(); return B.out();
  }

  // ── 16. 멍석과 책, 고추 말리기 ──
  const books = () => dots(46, '211622 6e4a36 8c6242 a87c54 50352c dea870 c09464 c8b49c dcd6c8 f4ecd4 aca598 3a3844 7d7774 948070 7c6953 6c6a70 74402e 4e4c58 3f2824',   // SDXL 원본을 도트로 바꾼 것
    '.....aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.........abccccccccccccccccccccccddccccccccccca.......aefffffffffffffffffffffffffffffffffffca.......abfffffffffffffffffffffffffgggfffffffba.......acgggffffffffffffffffffggfffgdfffffffgba......achijiifffffiiifddfffffffffffdffffffggba......ackjijjjkbhjjjjdddfffllmmggffdfghifddhhha.....acnjijjjkbhhjijodddfflmmmmppmmgnhinnohhha....accniijiikbkhihjoggdfflmmmmmmmmnlhinnohhha....accnjhiiikbkhihjodfdfllmmmmmmmmnlhinkohkka....agcnjhiiikbnhihjodfcdlmmmmmmmmmmlhinkqhhka....agdnjhiiikrnhihjodfdclmmmmmmmmmlmhhhkqhkka...acgdnjhiiikrnihhjogfdllmmmmmmmmnlmiihkqhhka...acgdnjjjjikrhjjjjngfglmmmmmmppmnlciihoehhkba..acgdnjjjjikrhjjjjnnfgsssmmmmppmnlcccooegbbba..agfgbbbbbbeeeeeeesfffebssssllppmlcffggegggba..agffgggggggggggggffffffgggggcccseffffggfggda.abgfffffffffffffffffffffffffffffggfffffgffgdsaabfgffffffggfffffggffffffffgggfgggffffgggggdsaaeeeesssssssssssssseeeeeeesssssssssssssssssssa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.');
  const peppers = () => dots(40, '211622 c09464 dea870 9a7048 5c6e34 6e532e 2c5a30 a05434 94643e 74402e 3e281c bb4a33 711413 9c2630 fc3434 b8321e 283c18 de1f21 542216',   // SDXL 원본을 도트로 바꾼 것
    '.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.abbbccbccdeeccbbbbbbbfgbcccccbbchgicbbdaabbccbeehjekhccbbbglffembcccbgghhgkiccdaabcbnneeofekmiclpggfheemmbcnpggheekmicdaabcnoeemoeeemmcplgqnneemmbboeekoeekmiciaabbooeemoopmmhholqqnormmmcoonkkooonmbciaabbooommooopmbhooomroormicooonnooonmbciaablooommooopmbooonsroormiiooonmooonmbciaabpoormmooommmooonjroormiooormmooonmbciaabooormmoooommooonjpooomfooormdrooombciaabpoormbpooormooonjcpooojpoormchroommciaabloormbcpoormooonjcdpoonmoormccprormcdaabboormcccprormoondccdporsrormcccpromcdaadcrormcccchrpdoopicccbprphronccccprncdaadccrrnccccchncdppdccccbphcprnbcccclncdaabccbnncccccccccppccccbcbcccppcbccccccdaabcccbccccccccccccccccccccccccccccccccdaadddbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbda.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.');

  // ── 17. 꽃밭 ──
  const flowers = () => dots(40, '211622 6c3430 50352c a86c48 7e5838 af4251 f4ae48 ffd45c df4753 3f2824 4f4e35 d4936b 7a7a44 fc7173 1e3c38 ce7597 f593c6 f5c2a3',   // SDXL 원본을 도트로 바꾼 것
    '.............aaaaaaaaaaaaaa.......................aaabccdecccccccffaaaa................aaadbbbgghggeceffiiffjbba.............aaeeddeehhhgghheeiiiiiifjkkaaa.........allellleeehhhghhkmiiiniijkkkeeeaa......alddnnneeemkhhghckmkiniijokkpeeecca....allnnnnnnnemkkjjkiikkkcoookppqppeeka...adddinihinnkeeeeinffiibkckkqqqlpqpkkka.adldmminninckeddeinfhnibkeemqqqlqqkkkejaadlddmkkccckkldeebinnniokeemkqqpppokkejaaddlddkkkkkddllpekbibbooegekkkkoookeejja.adllrrdleddppqpppkkookgggggkkekkeeleja..abddrdlleedqqllqqpeekghggghekeedleecja...abdddldemmppqpqpedkmmhhhhhkekdllecja.....aadddldmmmqpppkkdkmmmhkhkkkeldjjaa........aajjddmmeooookddemkkookkeejjja............aajjjeeedddddddeeeeeejjjaaa...............aaaajjjcccccccccccaaaa......................aaaaaaaaaaaaaa.............');

  // ── 18. 북 (SDXL 원본을 도트로 바꾼 것) ──
  const drum = () => dots(33, '211622 c83a30 9c2630 f06a50 74402e 2a1410 4a2e2a 6a1a2e c4a47c a05434 fbf6d4 6e5e58 e4cc9c 4a78b0 5088b4',
    '...aaaaaaaaaaaaaaaaaaaaaaaaaaa.....abbbbbbbbbbbbbbccccccccccccca...adddddbdbbbbbbbbbbbbbbbccccccca.addddddddddddbbbbbbbbbbbbbbcccceaabbbbbbbbbbbbbbbbbbbcccccccccceea.affffffffffffffffffffffffffffga...afhfgaaaafggggggffffaaaafffga....addhga..adijdjjjjjjja..afffga....addcga.aiddjjjbjjjdjja.ahccga....addcgaaiijjkkkkkkkedjjaacccga....addeeaiddikkkkkkkkklbbaacccea....addcgaddikkkkkkkkkkkgbbacbcea....addcgidbkkkkkkkkkkkkggjeebcea....addcgdbkkkmmmkkkkkkkmgjeeccea....addcedbkkmmmmdddkkkkmgjjgbcea....abdcedbkmmkmdddddkkmmlgjgbcea....abdcedjkkkmdnodddmkmmlgggecea....abdcejjkkkkmnooddkkmmlgggeeea....abdhebjkmmkknooookkmmlfjgccea....abdhgbbkkmkkmnnnmkkkmlfjgccea....addhgjbkkkkkmmmmkkkklggegccea....abdggjjlkkmkkmmkkkkiggeegccea....abdcgabblimimmmkkkilgeeagccea....addcgajbeliiiimmiilggeeahccea....abdcgaajjeelliilllgeeeaahccea....abbgga.aecccfffffgheea.ahccea....abbbga..aeeceeccjhjja..ahccea....abbhgaaaaaaggeegggaaaaaagccea....abbhhbccccccceccccccccccghhga....aeefbbbbbbbdddbbbbbbbbcccfgga....abbffhhhhhhhhhhhhhhhhffeffgga...acbbbccggaaaaaaaaaaaaafgeeeccha..accbbcccga...........agccccccha..abbbbbccga...........agccbbbcha..acchhhhga............aghhhhhhha...aaaaaaa..............aaaaaaaa..');

  // ── 19. 창 꽂이 ──
  const spears = () => dots(33, '211622 807469 a8a196 fbf4e2 cfc6b2 5e4840 5e1a17 8c6242 74402e f85851 ef3130 c8322a 8a1e1c 50352c 3c2018 c89a5c b07850 2c1a12 bb4d45',   // SDXL 원본을 도트로 바꾼 것
    '........a.......a.......a...............aba.....aca.....aba..............aca.....aca.....aba..............adea...acdca...aeea.............addea...addea...addba............addea...addca...adeba............addefa..addea..acdeba............aeeefa.aeddeca.acdeba............aeebfa..aeeea..abeega............abhfa...afifa...ahgga............ajjka...ajjla...akkla............akkkma.akkkla..akklma............akkmma..aklma..akklma............akmma...almga...alma.............ammna...aggoa...aiia.............affna...ahhoa...aiia.............afpna...ahqoa...aqia..............aqna...ahqoa...aqia..............aira...affra...aioa.........aaa.afira...affra...aioa..aaa...ahhfaafqna...aqqoa...ahia.abfna..ahngaafqnaaaaaqqoaaaaahiaabfnna.aqmgggqqqqqqqqqqqqqhhhhhhhhmgggnaaqmpogppppppppppppppppqqqqhmqngnaaqmmogqpppqppppppppppppqqqqminonaaqmmggqqqqqhhhhhhhhhhhhhhhiimgooaannkoooooooooonnnnnooooooooomgroa.ankoaaaooaaaaanonaaaaaooaaommra..ankna.aqna...afqa....aqha.ajmra..afnna.aqna...afqra...aqha.afrra..affna.aqna...ahhra...ahha.affra..afffa.aqra...ahira...ahoa.affra..affna.aqra...aiira...anraabffra..affna.aqra...aqqa....aqnaabffra..affna.aqra...afqra...aqiaafffra..affnaaaqoaaaaafqraaaaaqiaafnnra..agggihhqqqqqqqqqqqqhhqqqhhhggga.aqgqgiqqqpppppppppppqqqqhhhmiggnaaqgqggqhqqqqqqqqqqqqqqqhhhhmiignaaqgggnhhhhhhhhhhhhhhhhhhhhhmggonaaooloonnnnnnnnnnnooooooonnoogmroa.aoooaaarraaaaaoooaaaaarraaogmra..afkga.anra...anhoa...aiiaabslra..afkna.aqna...anha....aiiaabsloa..afnoa.ana.....ana.....aia.annoa..afnoa..a.......a.......a.affnna..afnoa.....................anna....aaa.......................aa...');

  // ── 20. 텃밭 ──
  const garden = () => dots(61, '211622 3a2c2a 5a4226 8c6242 a86c48 c09464 6e4a36 4a2e1e 5a3a24 dcf876 bfdf60 74a450 2c5a3a a8c86c 4a7a4a 8c9a58 5a9444 5c6e34 2e1c1e',   // SDXL 원본을 도트로 바꾼 것
    '.......aaaaaaaaaaaaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa..............abcdddeedffffeafffeddddddddddddeeeedccccddddgggaa...........aeeeffedddffffefffecdeeeddeeedggdeeeddedhdddddddgga..........afffeichhhdffeegggfcccceeddiicdcchhdeeedhhhhhhgdgga.........afffccjjkklmheiiijjjknlccdiiikjjjnmmhgeggdjjknlhggga.........aiiicjjjkknlmhiijjjjkknlciihkjjkkknlmhgggjjjkknlhggga........aeecjjjjkknlohhkjjjjknnlohhpjjjjnkllobggjkkknnllmhgga........aeeckjkknnnoobhkjkkknnnqobhlnkknnnloobggkkkknnlombgga........aeeckkknlloombhrkkknnlqombimnknnlloomsggkkklloombbdga........addiirlllommshhhmlnlloomhhdimllllommssgggllqqombsidga........agggiirrommsheedgrlmmomhhdddimmoommssdddgcmmmmbsiddia.......ageeeeeihhhhgeegddgihhhhhedeeegihhhhgeeeeedhhhhbieedca.......affffffiihhgeddgdddgihhhefffeddgihhgeeeeddgghhhhdddddga......afffffiikkkhhddggiigkkklhheediiikknlhggdggggnnndhhdggga......aeeeiiijjjkkdhiiigkjjjkklhhdiikjjjknlhigggjjjjknlhgddga......aeegikkjkknlllhgikkjkknllnhiikkjkknlllhignjjjknlllhccsa......aeegcjkjknllqlhgcjkjknllqliiijkjkkllqqiinjjkknllqlhccba......ardcckkkkllqqlhickkkknlqqlhiikkkkklqqqhiikkknnlqqqhddda.....arrdiinnnlqqqrhhiipnnnlqqrhhiiplkllqqrhhiinnnllqqrhhddda.....arrqdinnlrrrrhhidipnnrrrrhhidipklrrrrhhhgignqrrrrhhhddda.....agrqqgiirririhiidiiirhrhhhhgdgiirrirhhhiigiirrcchhhddddba....afffgdeiiiiiieeeddggghhhhhdgggiiihhiieedddggghhhhhddddgha....afffffffdddeeeeefffdgggggdeedeggggeeeeeeddgggggdddeeddgga....adfffediihhhhheeeedhhghhhhdeedgihhhhhggdddgghhhhhhgdgggga...ahddddgiijjkllhhggghhjjnnlchggiihjjklhhhiiihgjjknlhhgdggga...abhhhgijjjjkkllhhhhkjjjkknlchiijjjjjkllhhihkjjjkknlhhiigga...abgggiljjjjknnlohhkjjjjkkllohiijjjjkknlohirjjjjkknlobgggga...aggddilkjjknlloosgkjjjknnlooiipjjjknnloohhmkjkknnloobigggga..aggddilkkknlloomsgkkknnlloomsipkkknlloomsirkknnlloombigggga..adddgihollqlommshghrllllommsiihrllllommbsgimqqqlommbsiihhha.abgddggghrqooomhhggghmlllomssigghrlooombhgdgiiqooombsigggiha.abgggggddggsshiidddeehssbbbbdddddhssssbhddddiiissbbbgggiicca.agggggggggggghiiiisddddggggddgggddggiiiddggdigggiiiggiiihbbbaasssssgbgiiggssisssssssbggdggggggggggiihhbbbiiiiiiiiihhhssbba.assssssbsssssssasabbbbsbssssbbbbasssssbbssassaaaassssssssssa..aaaaaaaaaaaaaa.a.aaaaaaaaaaaaaa.aaaaaaaaa.aa....aaaaaaaaaa.');

  // ── 21. 닭 두 마리 ──
  function hen() {
    const B = board(14, 13), C = WHITE;
    B.map(['..rr..........', '..rrr.........', '..www.......ww', '.wewww.....wwv', 'oowwww....wwvm', '.rrwwwww.wwwvm', '..rwwwwwwwwvm.', '..wwwvvvvvwvm.', '..wwwwvvvmvmm.', '...wwwwwvvmm..', '....wvvvmmm...', '.....y..y.....', '....yy.yy.....'], { w: C[4], v: C[3], m: C[1], r: RED[3], o: GOLD[4], e: '#1e1622', y: GOLD[3] }, 0, 0);
    return B.out();
  }
  function rooster() {
    const B = board(14, 13), C = COAT;
    B.map(['.kkk.....rrr..', 'kjjkk....rrr..', 'kjkkkk...aaa..', 'kk.kkkj.aaeaa.', 'kk..kkk.aabaoo', '.k.bkkbaabbrr.', '...bbbbabbbcr.', '...bcccbbbbc..', '...cbbccbbcc..', '....ccbbbcd...', '.....ddccd....', '.....y..y.....', '.....yy.yy....'], { a: C[5], b: C[4], c: C[3], d: C[2], k: '#26404c', j: '#4c7c78', r: RED[3], o: GOLD[4], e: '#1e1622', y: GOLD[3] }, 0, 0);
    return B.out();
  }

  // ── 22. 객주 앞 짐 ──
  function bundle(B, cx, base, hs, C) {   // 보자기로 싼 짐: 주름이 매듭으로 모임
    const n = hs.length, top = base - n + 1;
    hs.forEach((h, j) => { const y = top + j; [cx - h - 1, cx + h + 1].forEach(x => { if (B.get(x, y)) B.set(C[0], x, y); }); for (let x = -h; x <= h; x++) { const u = (x + h) / (2 * h || 1), a = x / (j + 2.5); let s = u < .42 ? 3 : u < .72 ? 2 : 1; if (j < n * .45 && u > .1 && u < .5) s = 4; if (j > n * .8) s = Math.max(1, s - 1); if (j < n * .7 && [-1.5, -.6, .35, 1.2].some(f => Math.abs(a - f) < .6 / (j + 2.5) + .02)) s = Math.max(0, s - 2); B.set(C[s], cx + x, y); } });
    B.map(['ab...bc.', 'aabbbbcc', '.bbabcd.', '..dbbd..'], { a: C[4], b: C[3], c: C[2], d: C[0] }, cx - 4, top - 3);
  }
  const OCHRE = ['#3c1e2a', '#6c3430', '#a05434', '#cc8040', '#eab068'];
  function luggage() {
    const B = board(32, 25);
    sack(B, 13, 3, 18, 9); B.box(STRAW[0], 13, 12, 18, 2);
    bundle(B, 9, 24, [2, 4, 6, 7, 8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8, 8, 7], BLUE);
    bundle(B, 24, 24, [2, 4, 5, 6, 7, 7, 7, 7, 7, 7, 6, 6], OCHRE);
    B.tidy(); return B.out();
  }

  // ── 23. 궤짝 ──
  function crates() {
    const B = board(30, 28), W = WOOD, I = ['#2a2a3a', '#545a6c', '#969caa'];
    const chest = (x, y, w, h, d) => {   // 윗면 석 줄, 앞면 널, 무쇠 귀싸개와 앞바탕
      B.box(W[5 - d], x, y, w, 1); B.box(W[4 - d], x, y + 1, w, 2); B.box(W[1], x, y + 3, w, 1);
      B.box(W[3 - d], x, y + 4, w, h - 4); B.box(W[2 - d], x + Math.round(w * .68), y + 4, w - Math.round(w * .68), h - 4); B.box(W[1 - (d > 1)], x + 1, y + 4 + Math.round((h - 4) / 2), w - 2, 1); B.box(W[1], x, y + h - 1, w, 1);
      [x, x + w - 2].forEach(i => { B.box(I[1], i, y + 4, 2, 2); B.box(I[1], i, y + h - 3, 2, 2); B.set(I[2], i, y + 4); B.set(I[2], i, y + h - 3); });
      const m = x + (w >> 1) - 2; B.box(I[1], m, y + 3, 4, 5); B.box(I[2], m, y + 3, 3, 1); B.box(I[2], m, y + 4, 1, 3); B.box(I[0], m + 1, y + 5, 2, 2);
    };
    chest(18, 14, 12, 14, 1); chest(0, 13, 18, 15, 0); B.box(W[0], 17, 14, 1, 14); B.box(W[1], 4, 13, 16, 1); chest(4, 1, 16, 12, 0);
    B.tidy(); return B.out();
  }

  // ── 24. 대장간: 숯, 모루, 물통 ──
  const COAL = ['#17131e', '#282634', '#3e3e50', '#5e6478', '#949cac'];
  const charcoal = () => dots(31, '211622 5a5660 6c6a70 3a3844 282634 4a4644 7d7774 4e4c58 171a26 34323e 3c3a48 342c38 1c1e2e 17141c',   // SDXL 원본을 도트로 바꾼 것
    '...........aaaaa.........................abbbbba........................abccbba.......................abbbbcbda......................abbbcbdda....................aaaaeeddddaaa.................abcffeeedbbbbeaaaaa...........abggcbhaabbbbdeebbhha..........ahccchbijbbbbdedbbbhja........ahhkkhbbijhbbdeedbhhdjea.......ahkkkbblijjhdfdeffhddjea......aaamkkkmmaajdhfdnelfdjmaa.....abbbkiaammbeaaannllljeembja...ahbbbbeaabbbbeeahbccjjjebbbja..ahhbbbeebccbbiejhbbbjjekbbfja.ahhhhbbbibbbbdiejfhhjjjekhhfjjaajjjebeilblbddeejflfffjeeddjja..ajeeeeiallbbdeeelllfllaeeeeea...aaaaaa.allldeaaeeeiia.aaaaa............aaaaa..aaaaa.........');
  const anvil = () => dots(22, '211622 7a5230 5a3a24 94643e 4a2e1e 5a5660 a4a8b4 9c98a0 6c6a70 17141c 6e472c 3c2018 bcbcc8 4e4c58 282634 8c8884 3a2c2a b07850',   // SDXL 원본을 도트로 바꾼 것
    '...................aa..................aabca......aaaaaaaa.aadbbea...aaafghhhiijaddbbaa...aiiiiiiiiifjkclaa....aimmgfiiiffnjjoa......ammmgiiooooonpppa....aimmmggghhppphhhpa....aiiiiiiiiffffnnnqa....aiiiiiiiiiffffnnqa.....aiifiiiiifnnnnqqa.....afifffiffffnnnna......aqfifiiiffnnnnqa......aqqqqqqqqqqqqqeca....aedkkkkkbdqqbqeeca....aeddrrrrrrdddbbcka....aeddrrrrrrdddbkkca....aeddrrdddddddbkkea....aeddddddddbbbkkkea....acddddddddbbkkkkca....acbbbdbbbkbbkkkkca....ackkkbbkkkkkbkkkca....acckeeeeccceeellla.....aaaaaaaaaaaaaaaa.....');
  const quench = () => dots(22, '211622 94643e 6e4a36 5a3a24 b07850 bb8858 dea870 335565 65828a 6c6762 46859a 78aac4 77bdce 5a5660 7a5230 eab068',   // SDXL 원본을 도트로 바꾼 것
    '.................aa...................abca..................abda......aaaaaaaaaaaaeca......aeeefffffffbecca.....aghhhiiiiiijbckjga...aghkkllmmmllnckkkjfa.abbffffgggggggffgfffoaabgggpppppppgppgggggbaabbggggffgggggggfffbba.abbbbeefffffffeebbbba.affgggppppppppppggfa..afggggppppppggggggfa..abfgggppppppggggggca..abfffffggfffffffggda..abbbbbbfbbbbbbboooca...affffffffffggggfea....aoooooooocccccccoa.....aaaaaaaaaaaaaaaa...');

  // ── 25. 주막 상 ──
  const tavernTable = () => dots(54, '211622 92543c 74402e cc8040 a86c48 6a3830 3c2018 dea870 ffc050 f8d878 f9f69c bd5d1d a54210 5c6e34 8c9a58 f0ffff cede76 f0a03c',   // SDXL 원본을 도트로 바꾼 것
    '................................aaaaa................................................abbccba.......a..........................a......aaaaaabbddbcbaa.aaaaba.............aaaaaaaaaaaaeaaaaaaffccbbffcccccggaeddbbba...........affeeeeeeeeeeeeeeeeddddeeeeecffcecfeddccbhba..........afdddhhddddddhhdddhhhhhbbeddeeeeeeeefgchhhha.........acddddecfcddeeeeedhhhhhbcbeeeeeeeebffghhhhhhda........afddcfeijkiijjiiebbdhhhcccbebbebbbbggfihhhhhha.......agddcfejijjiijjiiiibbdhhcccbbbbbbbccffbihhhhhhca......abhdfcljiijkjjjjiiicbchhhggccccccccgggcbbbccccca.....afehhfcfmiiikjjjjiifccchhhhgggggggggggfcccnonnncca....achhhdffffffmmmmfffffchhhhhgggggggggffcccokkppqnca...afdhhhhdffgggggggfffhhhhhhhhhebffffffhhhhhgcccccchga..afdddhhhhrhhddeeedhhhhhhhhhhhhhhhhhhhhhhhhcgggggcrga.affbeeeeeeeeddddddeeeeeeeeeeeedddeeeeeeeeeeeggggggcggaaebbbeeeeeeeeeeedddhhhhhhhhhhhhhhhhhhhhhhhhhhhhhddddeaageddddddddddddddddddddddddhhhhhdddddddddddddddddddegaagceeeeeeeeedddddddddddddddddddddddddddddddddddeeeeegaagfbbbbccccccccbbbbbbbbbbbbbbbbbbbbbcccccbbbbbccccccga.aaaaagggggggaaaaaaaaaaaaaaaaaaaaaaaaaaaaaggggggaaaaa.......aggggga............................agggggga...........abeeeca............................aeeeeega...........abeeeca............................aceeeega...........abeeeca............................aceeeega...........abeeeca............................afeeeega...........abbbefa............................afeeeega...........abbebfa............................afeeebga...........abbebfa............................afbbbbga...........acbbbga............................agbbbcga...........agcccga............................agcccgga...........agggga.............................agggggga............aaaa...............................aaaaaa......');

  // ── 26. 바위 ──
  const boulder = () => dots(30, '211622 9c98a0 8c8884 dcd6c8 6c6a70 c0b8b4 363d50 aca598 5a5660 e0e4e4 7d7774 444a60 f0ffff 3a2c2a 4a4644 282634',   // SDXL 원본을 도트로 바꾼 것
    '...............aa.........................aaabcaa.....................aabbbdbcea..................aaffffddccceaa...............afffffffdcccceea.............affffbffdfecccceea............affffbdfdfecccccega..........abbhfffddfccbbbciiga.........abffhffdddfccbbcciigga........ahjjdfdddfhchhbbciiigga......ahjjjdddddhfehhhbbiiiiga......addjffjjjdbeehcccbkiiila.....ackddffjjjbbehhcccckliiila...akfmdfffjjbceihhbbbckilieia...afmmmdcfffciiebbbbbbeiieeela..ahffhccfffeiifhbbbcbeiieeela..ahhhccchffeihffhbcckbbeieilga.ahfccchfhfeehffbcckbbbiliilgaakhfcchchbhebhckkkccfbbelillgaakffcbfhcbckbcckbbbbfbeeliilgaakhbbhfhcckbcbhhfhkkkeeeliiggaakhchhhhcckcchffhfkcckeiliiigaakhckhffhcecchffhheeeeeiliiigaakcckkccccekkkccciieeeeiliiigaannoooonnnnnnppnnnpppppppggppa.aaaaaaaaaaaaaaaaaaaaaaaaaaaa.');

  // ── 27. 게시판 ──
  const TILE = ['#1c1e2e', '#2e3246', '#444a60', '#626a82', '#8a92a6'];
  function notice() {
    const B = board(48, 58), W = WOOD, T = TILE, C = WHITE;
    // 두 기둥과 주춧돌
    [[6, 0], [39, 1]].forEach(([x, d]) => { B.box(W[4 - d], x, 12, 1, 43); B.box(W[3 - d], x + 1, 12, 1, 43); B.box(W[2], x + 2, 12, 1, 43); B.box(W[1], x + 3 - d, 12, 1, 43); B.box(STONE[4 - d], x - 2, 53, 7, 2); B.box(STONE[3 - d], x - 3, 55, 9, 3); B.box(STONE[1], x + 5, 55, 1, 3); });
    // 널판
    B.box(W[1], 5, 18, 38, 27); B.box(W[3], 7, 20, 34, 23);
    [26, 32, 38].forEach(y => { B.box(W[2], 7, y, 34, 1); }); [[15, 20], [30, 27], [22, 33], [11, 39]].forEach(([x, y]) => B.box(W[2], x, y, 1, 5)); B.box(W[1], 7, 20, 34, 2); B.box(W[1], 7, 20, 1, 23);
    B.box(W[5], 3, 43, 42, 1); B.box(W[4], 3, 44, 42, 1); B.box(W[2], 3, 45, 42, 2);
    // 방: 글자 대신 먹줄, 붉은 도장. 가운데는 얼굴 그림
    const paper = (x, y, w, h, q) => { B.box(W[1], x + 1, y + 1, w, h); B.box(q || C[4], x, y, w, h); B.box(C[3], x + w - 2, y, 2, h); B.box(C[2], x, y + h - 1, w, 1); B.set(RED[3], x + (w >> 1), y); };
    paper(9, 22, 9, 15); [[11, 24, 9], [13, 24, 7], [15, 24, 9]].forEach(([x, y, n]) => B.box(C[0], x, y, 1, n)); B.box(RED[3], 11, 34, 2, 2);
    paper(20, 23, 10, 13); B.map(['..kkkk..', '.kkkkkk.', '.kssssk.', '.ssssss.', '.ssssss.', '.skkkks.', '..skks..', '.bbssbb.', 'bbbbbbbb'], { k: C[0], s: '#e4b48c', b: BLUE[2] }, 21, 25);
    paper(32, 22, 7, 11, '#f0dcb0'); [[34, 24, 6], [36, 24, 5]].forEach(([x, y, n]) => B.box(C[0], x, y, 1, n));
    paper(31, 35, 9, 6); [[33, 36, 3], [35, 36, 3], [37, 36, 2]].forEach(([x, y, n]) => B.box(C[0], x, y, 1, n));
    paper(17, 38, 11, 4); B.box(C[0], 19, 39, 1, 2); B.box(C[0], 21, 39, 1, 2); B.box(C[0], 23, 39, 1, 1); B.box(RED[3], 25, 39, 1, 2);
    // 맞배 기와지붕: 골마다 볕 한 줄, 처마 끝 막새
    B.box(W[0], 4, 15, 40, 3); for (let x = 5; x < 43; x += 5) { B.box(W[4], x, 15, 3, 2); B.box(W[2], x + 2, 15, 1, 2); }
    for (let y = 3; y < 15; y++) { const e = Math.round((14 - y) * .5); for (let x = e; x < 48 - e; x++) { const p = (x + 1) % 5, l = x < 30 ? 0 : 1; let s = p === 0 ? 0 : p === 1 ? 1 : p === 2 ? 3 : p === 3 ? 2 : 1; if (l && s > 1) s--; if (y % 4 === 2 && p > 1) s = Math.max(0, s - 1); if (y > 12) s = p > 0 && p < 4 ? (p === 3 ? 2 : 3 - l) : 0; B.set(T[s], x, y); } }
    B.box(T[4], 5, 0, 24, 1); B.box(T[3], 29, 0, 14, 1); B.box(T[3], 4, 1, 26, 1); B.box(T[2], 30, 1, 14, 1); B.box(T[1], 4, 2, 40, 1); B.box(T[0], 5, 3, 38, 1);
    [[3, 0], [42, 1]].forEach(([x, d]) => { B.box(T[4 - d], x, 0, 3, 1); B.box(T[3 - d], x, 1, 3, 3); B.box(T[1], x + 2, 1, 1, 3); });
    B.tidy(); B.box(C[0], 23, 28, 1, 1); B.box(C[0], 26, 28, 1, 1);   // 얼굴 그림의 눈
    return B.out();
  }

  // ── 28. 우물 ──
  function well() {
    const B = board(44, 54), W = WOOD, S = STONE, T = STRAW, Q = BLUE;
    // 기둥과 도르래 틀
    [[5, 0], [36, 1]].forEach(([x, d]) => { B.box(W[4 - d], x, 13, 1, 30); B.box(W[3 - d], x + 1, 13, 1, 30); B.box(W[1], x + 2, 13, 1, 30); });
    B.box(W[4], 8, 17, 28, 1); B.box(W[3], 8, 18, 28, 1); B.box(W[1], 8, 19, 28, 1);
    // 돌벽: 세 줄로 둥글게 쌓음. 가운데 돌이 넓고 가장자리로 갈수록 좁음
    const bot = x => Math.round(4 * Math.sqrt(Math.max(0, 1 - ((x - 21.5) / 21) ** 2)));
    for (let x = 1; x < 43; x++) for (let y = 37; y <= 49 + bot(x); y++) { const v = y - 37 - bot(x), c = Math.floor(v / 4.4), ang = Math.asin(clamp((x - 21.5) / 21, -1, 1)) / Math.PI * 9 + 20 + (c & 1 ? .5 : 0), k = Math.floor(ang), a2 = Math.floor(Math.asin(clamp((x + 1 - 21.5) / 21, -1, 1)) / Math.PI * 9 + 20 + (c & 1 ? .5 : 0)), u = x / 43; let s = u < .45 ? 3 : u < .75 ? 2 : 1; const vv = v - c * 4.4; if (vv < 1) s++; if ((k * 5 + c * 3) % 4 === 0) s = Math.max(1, s - 1); if (vv >= 3.4 || k !== a2) s = 0; if (v < 0) s = 3; B.set(S[s], x, y); }
    // 아가리: 돌 테, 어두운 속, 물빛
    const ell = (cx, cy, a, b, q) => { for (let y = -b; y <= b; y++) { const h = Math.round(a * Math.sqrt(1 - (y / (b + .5)) ** 2)); for (let x = -h; x < h; x++) B.set(typeof q === 'function' ? q(x, y) : q, cx + x, cy + y); } };
    ell(22, 38, 22, 6, (x, y) => S[x < 4 ? 5 : x < 13 ? 4 : 3]); ell(22, 38, 17, 4, S[1]); ell(22, 39, 16, 3, S[0]); ell(22, 40, 14, 2, Q[1]); B.box(Q[3], 12, 40, 8, 1); B.box(Q[3], 13, 41, 4, 1); B.box(Q[2], 24, 41, 7, 1);
    [[9, 34], [18, 33], [28, 33], [36, 35]].forEach(([x, y]) => B.box(S[2], x, y - 1, 1, 2)); [[5, 41], [14, 43], [23, 43], [32, 42]].forEach(([x, y]) => B.box(S[2], x, y, 1, 2));
    // 도르래, 두레박줄, 두레박
    B.map(['.cddc.', 'cbccde', 'cbabde', 'cbbdde', '.cdde.'], { a: S[4], b: W[5], c: W[4], d: W[2], e: W[1] }, 19, 18);
    B.box(T[4], 21, 23, 1, 5); B.box(T[2], 25, 20, 1, 20);
    B.map(['..aaaa...', '.a....a..', 'aabbbbccd', 'eeeeeeffg', 'abdbbcdcd', 'abdbbcdcd', 'eeeeeeffg', '.bdbcdcd.', '.bbbccdd.'], { a: W[5], b: W[4], c: W[3], d: W[1], e: COAL[4], f: COAL[3], g: COAL[1] }, 17, 27);
    // 초가지붕
    B.box(W[0], 4, 12, 36, 3); for (let x = 5; x < 39; x += 6) { B.box(W[3], x, 12, 3, 2); }
    for (let y = 0; y < 13; y++) { const h = [9, 12, 14, 16, 17, 18, 19, 20, 21, 21, 22, 22, 22][y]; for (let x = -h; x < h; x++) { const u = x / h, k = Math.floor((u + 1) * 20); let s = u < -.45 ? 4 : u < .2 ? 3 : u < .65 ? 2 : 1; if (y < 3) s++; if (k % 3 === 0 && y > 2) s--; if (y === 6 || y > 11) s--; B.set(T[clamp(s, 0, 5)], 22 + x, y); } }
    for (let x = 0; x < 44; x++) { const n = [1, 2, 2, 1, 0, 1, 2, 1][x % 8]; for (let j = 0; j < n; j++) if (B.get(x, 12)) B.set(T[x < 16 ? 3 : x < 30 ? 2 : 1], x, 13 + j); }
    for (let x = 13; x < 31; x++) { B.set(T[x % 4 < 2 ? 5 : 3], x, 0); B.set(T[x % 4 < 2 ? 3 : 5], x, 1); B.set(T[1], x, 2); }   // 용마름
    [[10, 3, 6, 12], [22, 3, 18, 12], [22, 3, 26, 12], [33, 3, 38, 12]].forEach(a => B.line(T[5], ...a));
    B.tidy(); return B.out();
  }

  // ── 29. 석탑 (석등과 같은 돌) ──
  const pagoda = () => dots(48, '211622 5e4840 807469 d2c4a4 c8b49c 6e5e58 a89c84 e6dabe 948070 6e5546 978a7f 4a4644 4a3430 fbf6d4 f4e4c0 3a2c2a 2e1c1e 291a1d',   // SDXL 원본을 도트로 바꾼 것
    '.......................aa.............................................abba...........................................abccba..........................................acddca.........................................aceeeefa........................................aeegggfa.......................................ageeegggfa......................................aehddeeeia.....................................ajhhdeeeekja....................................abhhedeeeeja...........................aaaaaaaaaljdhedeeeejaaaaaaaaaa.................afjbbbbbbbljjdddeeefjmmmmmmlljja................acnnnnnnnoojjggggkiffllmmddddeja................apccnnnnnoolllllmmmlllldddddcmpa................apcbbkgnnnnohddddddddhhdddfmmfpa................apcegffbbjjjccccccccjjjllffddca..................apcjggfjjppqqqqqqqqqqjjccffppa...................apppqqqpppppppppppppqrrrrrpa.....................aammiiiiggggkkkiiiikkcpraa.......................ammeggggggggggkggkkgglpa.........................aeeggggggggggkcccikglpa.........................aeegeegggggggkiicikklpa.........................aggggggggggggkkiiiiima..........................akggggggggggkkiiiiiima...................a......akkgggggigggkkiiiiiima.....aa...........aiaaaaaaccciigggikkiiiiicccbmmaaaaacia.........aiiiikicccccccccccffffffjjjbblllfckgkika........aminnnnnnnnnnooohhhhhooooooooooohhohkppa.........ammknnnnnnnnnnnnnoooooooohhhhohhhcpppa..........apklbliigggeegggggkkiiiiiiggfffmmmigpa..........apkggeifffpppppppppppppqqrpjjffigegqa............apllfffbbppppppppqqqpppqprpmmpppqqqa.............aaaarbbbbjeeeeeecccgggggglllmraaaa.................arddhhdeddddeeeeggggggggkkra....................arhddddddddeeeggekgggggkkira....................aehdhddhheeeeegggikgggkkkipa....................aehdhdddgggeeeegggiikgkiicpa....................aeeeeddgdegeeeegggggikkiicpa....................ageeeggeeegggeggggggiiiiiipa....................aegeeeggeggggegggggggiiiccpa............aaaaaaaaaegeeegeggggggggggggggiiccpaaaaaaaaa...ajffffffffffffffffjjjjjjjjjjjjjjjjfffffffjfjba.abhndddeeeeeeeeeeeeeeggggggggiiiiiikkgggggeedjjaabbddnnnnnnnnnnnnnnnoohhooohoohdddeedddddddemma..abbbjinooonnooonohhhhhhhhhonoohdddddddeeejmmpa..amiiijffdddhhhhhnohhhhooonnoonnhdddddeefjjgipa...amikkfffffffffjjjjjffjjbbbbbjjjjffjjjffkkipa....ammmmmmpppprrrrrrrrrrrrrrrrrrrrrrrrppppppppa.....aaaaappbbbbbbbbjjjpmmmppmjjjlllmmmmpraaaaa...........ajdddhhhhhhdjppppppmeddeggggggbra...............afhddhhhhhhkjlllbmmmgeegggggggbra..............ajihdhhhhhhekjbbbbbbbgeegggggkkbba..............acghddhhhhdekjbbbbbbbgeegggggkkjma..............aighdddhhddeijbbblbbbbgiikkiiikjla..............acedddddedddijbblbbbbbeggkgkkiclla...............aeeggdeedddijbbbbbbbiegggkkicclla..............aggeegeeedddkbbblbbbliegggkiiicfla..............afgeegeeeeeekbbblbbbliegggkiiccfla...........aaaafgeggeeeeeekbbbbbbbleeggggkcccflaaaa.......appppffcggggggggjbbbbbblleeggggkccfflppppa.....aggggfbbgcbbbbbbjjjjjbjjbbjfbbbbbbbllpllfffa...agghhhhggggccccccccfffffffffjjjbbbbbbbffffkkia..aghhhhhooohhhhhhhhhhhhhhhhhhddddddddddddeekkia..acciiicciikkkkgggcciiiiiiikkkkggggiiiiccccfffa..aciiicccccccccccccccfccccffffffffffffcccffffffaageddeeddddhhhhdcccccfffffffffffeddddeeegggggfmaaggeeeedddhdhdddjjbbbbbbbbbbbbbbgeeeeeggggggkimaageeeeeddddgdddibmmbggggggggbpbbgeeeeeeggggkkimaaceeeeeddddgeekbbmjgeeggggggipbbgeeeeeegggikkimaaceeeeeeeeeedddibpfgggggggggibbbbgeeeeggggkiiimaakeeeeeeeeeeeeekmpgggggggggkkgfbgeeeeeggggggillaakkeeeeeegeeeeggmmkggggggkkkkgflieeeeeggggggclla.akgiikkeeggiiggmfkkggkkkkkkkkclceeeegggggkkclla.aiggggeeeeggeegmfiikkkkkkkkkkclfeggggggggkkklla.aigggggggggkggkmfiiiiiikkkkkkflfgggigggkggkilla.aikkkggggggkkgkmfiiicciikkkiifmkgkkickkkkkkifa..akkkkkggfkkgkkkmfccccccccciccfmkkkkkckkikkkifa..accccccffkkffffffiiiiiiiikkkkcjfkkkcckiiiicclla.allbbbbfbbbffffffffffffffjjjjjjfffflbfffbbllla...aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa..');

  // ── 30. 도깨비 굴 입구 ──
  const cave = () => dots(118, '211622 50613d 36432c 6a7a4a 74a450 94a9a5 262b3a 6c6762 7d7774 4a4644 36649a 342c38 171a26 3bd3f6 2c4a78 1f87bc 41f4fd 48a8d8',   // SDXL 원본을 도트로 바꾼 것
    '.......................................................aaaaaaaaaaa.......................................................................................................aaaabbbbbbcccccaaaa.................................................................................................aaddddddbbbbcccccccccaaaa.........................................................................................aaaaddddddddbbbbcbbccccccccccaa....................................................................................aaadddddddddddeddddcccbcccccccccccaaa...............................................................................aafedddddeedddddeeedbbbccccccccccccccccaaa...........................................................................affeddddddeddddeedeedbbbbcccccccccccccccccca........................................................................aaffeedddddddddbdbbddbbddbcccccccccccccccccccca.....................................................................aaffffeeeddddddddbbddbbdddbccbbcccccccccccccccccca...................................................................aeffffeeeeddbbbbbbbbbbddbdbccdddbcccccccccccccccccca..............................................................aaaafeeeeeedddbbbbdddddbddcccbcccbdbbbbccccccccccccggcccaaa.........................................................aahhhfeeeedddbbbbbbdbdddddbbbbbbddddbbbbbcccccccccccccgcccgggaa.....................................................aaiihheeeeddddddbbbdddddddddbbddddddbbbbbbbbbcccbcccccccgccccgggga.................................................aaaiiiihheeedbbbbbbbbdddddddddbbbbbbbccccccbbbbbbbbcccccccccccgccggggaaaaa..........................................aaiiiiiiiddeeddddeedddddiffddddcccbiiiiiiiiiiccccbccccccccccccccgcccggggjjjjaa.......................................afffiiiiihdeeeeeeeeeeddddiiffddccciiiiiiiiiiiiiccccccccccccccccccccccggggjjjjjja.....................................affffiiiiiheeeeeeeeeddddbbbeeddcdfffffffffiiiiiiiiccccccccccccccccccccggjjjjjjjjja...................................affffffiihieeeeeeeeeedddbbcbddddfffffffffffffiiiiiiiicccccccccccccgcggcgggjjjjjjhhka.................................afffffffffhlccddeedeeddddddcccdffffffffffffffffffiiiiiihcmmcccccclccggmmmgghhhhhhhhkka..............................aannfffffihllllcccdfddddddddbccffffffffffffffffffffiffffiihlmcccccllggggmmmggjjjjhhhkkkka............................annfffiihhhiiiilllifdddfdddddbccfffffffffffffffffffffffffijjlcccccllllggmgmgjjjjjjjjjkhkkka..........................anffffffffffffffilmiffffffdbbcccccfffffffffffffffffffffffilllcccccllllglgmggjjhhhhhhhhhhhkkka........................affffffffffffffffijmhffififfbcccbcccffiffffffffffffffjjjjjllllmmmmlllgggggmgljhhhhhhhhhhhhhkkoa......................afffffffffffffffiiijmmhiiiiiiibcljbccffiiffffffhhhhhjjjjjjjllllmmmmllmggggmmljjhhhhhhhhhhhhhhoooa....................afffffffffffffffiiiihjmlhiihihijjljcccifiiiijjjjjjhhjjjjjjjjllllmmmllmmggggmljjjhhhhhhhhhhhhhhhhkka...................affffffffffffffffiiihhlmlhhhjhijjjjjbbiiihhhjjljjhhjjjjjjjjjllllmmmllmgggggmljjjhhhhhhhiiiiiiihhhoa..................afffffffffffffffffiiiihhllhhhjjjjjjjjbiiiihhhjjlljjjjjjjjjjjlllllmmmlmmggggmljjjhhhhiiiiiiiiiiiihhoga.................afffffffffffffffffiiihjjjllhhjjjjhhjlifiiihhhjlllljjjjjjjjllllllmmmgmmggggmllljjhhhhiiiiiiiiiiiihojga................afffffffffffffffffihhhhhjjlllhhjjjhilliifiihijllllllljjjjjlllllllmmmgggggmmmlljjjjjhiiiiiiiiiiiihhjgja................affffffffffffffffiljhhhjjjllmmjjjjjilljjjiihilllllllllljlllllllmmmmmgggmmmlllljjjjlljiiiiiiiiiiihhogja................afffffffffffffffillljjjlljiiiillljjilljjjiihhlllllllllllllllllmmmmmmgmmmjjjjllljjlllljiiiiiiiiihhhogja................affffffffffffiihhlljjjhhhiiiiiijjlljllljjjjjlllllllllllllllllmmgmmmmmjjjhhhhhjjlllllljjjjiiiiiihhjggja................aiififfffffihhhhiiijjiihiiiiifiiiiijmmlljjlllmllllllllllllllmmgmmmmiihhhhhhhhhjjjlllhjjjjjjjhhhhjgggga................aiiihiifhhhiiiiiiiiiijhfffffffffffffimmllllmlmmmmmlllllllmmmmlgmmhiiiiiiiiiiiiijjjhhhhhhhhhjjhjgggggga.................ahihhhjiffffiiiiffffijffffffffffffilmlmllllmliiiffiiijmmmmmllmmmlhiiiiiiiiiifijjhhhhhhhhhhiijggggggga.................ahihhjiiffffffffffffffjjffffffffhlgglllmlllmliifiifijlmmmggmllljjllhiiiiiiihlljiiiiihhhhhiihlgggggga...................aiihjiiifffffffffffffffjjffffillhhhhjjlmmlllhhhhhjjlllmmmmlliiiiihlmhhhijllhiiiiiiihhhhiihjlgmgggga...................aiihjiiiiffffffffffffffffjjjjlifffffffhlmmmljhhhjjjlllmmmmiiiiiiiifhmllljiiiiiiiiiiiiihhjjllgmggga.....................ajjjiiiiifffffffffffffffffjlmhffffffffhmmmmjhjjjjllllmmmlfffiiihhllmmlffiiiiiiihhiiiihjjllggmgmga.....................aljjiihiihifffffffffffffffflmhffijjjjlmmmmmjjjjjlgllgmmmliiihhlllllmlffiiiiiiiiihiiihllllgggmmma......................alllhhhhiihjjfffffffffffffllmhffijjjjjlmmmmjjjjllgllgmmmliiihilllllmljiiiiiiiiiiiilmljllggggmmma.....................aiilljjhhhhifjjfffffffffgggllmgifilljjljmmmmjjjlllglgmmmmmiihihllllgmjlllliffiihhhlmljjgggggmmmggaa.................aaiiillljhhhjjhhjjjjjjjjjlgglllmgiihjlljggmmmmmjjllgglkmmmmjihhhjllllgljjllllijllllllllllgggggmmgggggaa..............affffihllljhhjjhhhjjjjjjjlllllllgmhihjlllllmmmmmjjllgggkmmmmjhhhjjllllmljjlllljllllllllllgggggmmmggjjoooa............afffffhlllmljhhjjhhjjjjjjjllllllllmlhhjllllgmmmmmmjlggmkgmmmmmhhjjjlllmmljjlllljlllllllllllgggmmmgggookkkga..........aiiiiijjjjjlmmjhhjjjjjjjjljllllllllmmlhjlllgmmmmmgmggmmmgmmmmmmjjjjlllmmmllllllljllllllllllllmmmlllllljlllga..........aihhjffiiiihhjlljjjjjjjjjllllllllllmmmljllgmmmmmggmmmmgggmmmgmmmljjllmmmmljllllllllllllglgllmmjjjjhhhhijmggga........aihjjhfffffiiiiijmllllljjjllllllllllgmmmllggmmmgmggmmmmgggggmggmmmllmmmmmlljjllllllllllmmgmmmljjhhhhhiiijmmggpa......afhhjjjhffffffiiijmmmmllllllmgllllgggmmmmmmmmmmmgggggmgggggggmgggmmmmmmmmmmggllllllmllmmmmmmmmjhhiiihhhhjgggggka......afiiiiihiiiiiiiiimmmllmmmmmmglllggmmmmmmmmmmmmgmggogggoooggggggogmmmmmmmmmmmmmmllllmmmmmmgggmmmiihhihhjjjjhhhhkka....aqffiiiihhhjjllllljjjllllmmmmllggmmmmmmmmmmmmmmggggogoooooooogggoggmmmmmmmmmmmmmmmlllmmmmlllllljjjjllljjjhhhhhkmka....aqhhiiiiiiiiiiihhhhhjllllgmmmmmmmmmmmmmmmmmmmmggggoogoookoooogggoogmmmmmmmmmmmmmmmmmmmmmglllllhhhhhhhiiihhiihhmmkka...afijhiiiiiiiiiiiihhhhjllllgmmmmmmmmmmmmmmmmmmmggggogooookkopoooggkgmmmmmmmmmmmmmmmmmmmgglllllhhhhhhhiiiiiiihhhmmoka..affijjiiiiiiiiiiiiihhhhhlllmllllmmmmmmmmmmmmmmgmgggogoopkkkopoooggkoggmmmmmmmmmmmmmgllgllllliiiiiiiiiiiiiiihhhjmmooa..aiihjjiiiiiiiifffiiihhhhhhhjjjjllmmmmmmmmmmmmmggggpoooopkpkoroooggokggmmmmmmmmmmmmmgljjjjjiiiiiiiiiiffiiiihhhjgmmogga.aihjjjhihiiiiifffihhhhhhhhhjjjlllmmmmmmmmmmmmmmgggoggookpkkprooggggkoggmmmmmmmmmmmmglljhhiiiiiiiiiiffiiiiihhhjggggjgaaiijjhjhihiiiiiiiiiihhhhhhhhjjllllmmmmmmmmmmggggggooggooopkprkkogggmooggggmmmmmmmmmmmllljjhiiiiiiifiiiiiiihhhhjglggojaaiihhhjhhhhiiiiiiffffiiihhhjjjlllmmmmmmmmmmmggggooggggokkkkppkkooggmmogogggmmmmmmmmmmljjjjhiiifffffffiiiiihhhhjljlgogaaihhhhjhhhiiiihiffffifiihhhjjiljlmmmmmmmmmmgggggommggooppprrrppooggmmmoggggmmmmmmmmmmljjjhjhiiiiffffffihiihhhhlljjgggaaihhhhhhhhhiihmmmmgggiihhhhjjjljlmmmmmmmmmggmgggmmmmgokprrpprrpoogmmmmmggmmgmmmmmmmmmljjhjjhiiiifhgggmmmhihhhhjjjjlgga.ahjhhhhhhhgjjmmmmmgfiihhhhjjjjllmmmmmmmmmgmmggmmmmmookpkmppppppogmmmmmmggmggmmmmmmmmlljjjhhiiiiffhmmmggjjghhhjjjjlgga.ajjhhhhhhhhgggggggggfihhhhjjjjllmmmmmmmmgmmggmmmmmmgkkkmpnnnppppgmmmmmmgggmggmmmmmmmljjjhhhiiiifhgggggggghhhhjjjjlmga.aljhhhhhhhhgggggggggiihhhhjjjjllgmmmmmmggmmgmmmmmmmgkkoonnrnqpppkmmmmmmmggmmggmmmmmmjjjjhhhiiiffggggggggghhjjjjjjlma..aljhhhhhhhhggggooooggihhhjgjjlllgmmmmmmgmmmmmmmmmmgpkoonnnnrqpppkgmmmmmmmmmmgggmmmmmlljjjjjhiiiiggooogggghhjjjjjjmma...aljhhhhhhgoggoooooggihhhjgllllgmmmmmmgmmmgmmmmmmmmkoornnnqnnnokggmmmmmmmgmmmggmmmmmlljjjljhiifgggoooooopghhjjjjjmma...allhhhhhhggoorppkkgghihhjlccclgmmmmmmgmggoommmmmmmooornqqqqqqoomgmmmmmmgkggmgggmmmmglcccclhiiigggorppookghhjjjjmma.....allhjhhhggopqrqkkgggihhjlcbcccmmmmmmmgggopmmmmmmmoogrnqqqqqroomgmmmmmmkkgggmgggmmgccddccghiiiggooqrqokgoghjjjjmma.....allhjjhgoopqqqqkrogghhjgccbddbcmmmmmmgggoommmmmmmggokrnqqqrkommmmmmmmmoogmgmmggmmceedddcgghiggoppqqqrroogjjjjmma.......aljjhjgrpqqqqqrroomhhggccdddbcggcmmgggggommmmmmmmmmokkkkkkommmmmmmmmmoommggmmmcccbddddgggghgoorrqqqqqppggjjjma........alljhggrrqqqnqrnkpmmggcccbdbccccmmmmggggommgggggggogmmmmmmooogggggmmmogmggmmmmcccbdddccccggmkkrrqnnqqppgmjjgma.........algjggprqnnnnrnkpmmbbdbbcgbcccccmmmmggggmmggooooogookpkkoooooooogmmmggggmmmmccccbblgcdeedmmkkrnnnrnqqpgmggmma.........aggjbbprqnnnnnrkkmbddbbbcmgccmmmmmmmggggmggggggggokkpppppoggggggmggmgggmmmmmmmccccmccbdddbmkkrrnrrnqppbbbmgma........accgjbbbpnnnnnrppmbddbbccmmmmmmmmmmlljjgggggoooooooooookoooooooooogggmgjjjjgmmmmmmmmmccbbbbbgkprnnrnqkkbbbggca.........accccbbiprrrrpkobbdbbcciiiiiijjjmmljjjjjjgggooooookkkkkkkkkoooooggmmhjjjjllgjjhhiiifcccbbbbcgpkpnnpppdbbcccca........accbbbdddipppkkobbbbbiifffffijjjjmmlljllggggggggooooooooooooooggggmmmmlllllllljjjhffffffibbbcckkpppppdddbbbccca.......accjbcbbbbbhhbdddbbbbiifiiijjlljjjjjjhhjjjjjjjjjjjjjjhhhhhhhhjjjjjjjjjjhhjjjccljjjjjffffibbbbbiiiibbbdbbbbbcca.........acjjccccbbbbbbhhbbcbjjhhjjllllccjjjjjjjjjjjhhhhhhhhhhhhhhhhhhhhhhhhhhhjjjjjccclllljjjjmmcccbbbbbbbbbccccccca...........acjjcbccccccbbbbcccmmllllllljjjjjjcccjjjjjhhhhhhhhhhhhhhhhhhhhhhhhjjccccjjjjjcccclllmmmcccbbbbjjcccccjjcca.............acbbddcciiiicccaacmaaaaaajjjjjjjccchhjjjjjjjhhhhhhhhhhhhhhhhhhhhhhhhhjjjhhhhhjjaaaaaaaccaccbbhhhhhhhhbbca..............aaaaaaaaaaaaaa..aa......aajjjacchhhhhhhhhhhhhjhhhhihhhhhhhhhhhhhhhhhhjaaajjjaa.......aa.aaaaaaaaaaaaaaa.........................................aaa.aaaaaaaahjjjjjjjhhiiiihhhjjhhhhjjhhhaaaa...aaa................................................................................aaaaammjhhhhhhhhhhaaaaaaaaaa...............................................................................................aaaaaaaaaaaaa......................................................');

  return { '장독대': jangdok, '수레': cart, '장터 천막': stall, '평상': bench, '석등': lantern, '빨랫줄': laundry, '장작더미': wood, '말': horse,
    '장독 작은 것': jarsSmall, '장독 중간': jarsMid, '장터 천막 파란': () => stall(AZURE, fabrics), '장터 천막 초록': () => stall(GREEN, herbs), '장터 천막 노란': () => stall(GOLD, strawgoods), '여물통': trough, '건초 더미': hay, '제상': altar, '촛불': candles, '솟대': sotdae,
    '책 말리기': books, '꽃밭': flowers, '북': drum, '창 꽂이': spears, '텃밭': garden, '흰 닭': hen, '갈색 닭': rooster, '고추 말리기': peppers,
    '짐 보따리': luggage, '나무 상자': crates, '숯 더미': charcoal, '모루': anvil, '담금질 물통': quench, '주막 상': tavernTable, '바위': boulder,
    '게시판': notice, '우물': well, '석탑': pagoda, '도깨비 굴 입구': cave };
})();
