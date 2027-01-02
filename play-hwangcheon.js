// PROTOTYPE - NOT FOR PRODUCTION
// 황천나루에서만 하는 퀘스트 놀이 다섯 (TO100-DEV-001). 자리는 region-hwangcheon.js의 WORK, 조절 값은 config.js 「황천나루」 묶음.
// 연등 켜기 · 꽃씨 짝 맞추기 · 넋 이끌기 · 물수제비 · 마음의 저울. 모두 가운데 작은 판(play-baram.js의 PANEL)에서 한다. 구르기(Space)로 판을 닫는다
(() => {
  const { PW, PH, board, open, tapped, tied, busy, panel } = window.PANEL;
  const at = o => workAt(o), D = () => REGION.WORK, me = () => state.p, done = i => !!prog().qd[i];
  const gap = (o, r) => Math.hypot(me().x - o.x, me().y - o.y) < r;
  const left = L => L.map(at).map((o, i) => ({ ...o, i })).filter(o => !done(o.i));
  const nearest = (L, label) => { const o = L.sort((a, b) => dist(a, me()) - dist(b, me()))[0]; return o ? { ...o, label } : null; };
  const need = () => prog().qState === 'active', count = () => [0, 1, 2].filter(done).length, first = () => [0, 1, 2].find(i => !done(i));
  const sky = (a, b) => { const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH); };
  const frame = (x, y, w, h, c, t = 6) => { ctx.fillStyle = c; for (const [a, b, u, v] of [[0, 0, w, t], [0, h - t, w, t], [0, 0, t, h], [w - t, 0, t, h]]) ctx.fillRect(x + a, y + b, u, v); };
  const grid = (sel, k, cols, rows) => { let x = sel % cols, y = Math.floor(sel / cols); x = (x + (k === 'ArrowRight') - (k === 'ArrowLeft') + cols) % cols; y = (y + (k === 'ArrowDown') - (k === 'ArrowUp') + rows) % rows; return y * cols + x; };
  /** 자리 셋에서 한 번씩 하는 판의 시작 단추 */
  const starter = (W, L, label, fn, r = 100) => { const o = left(L).find(o => gap(o, r)); return o ? { label, fn: () => { open(W); fn(o.i); } } : null; };

  // ---- 연등 켜기: 하나를 건드리면 위아래 좌우 이웃까지 켜지고 꺼진다. 아홉 개를 모두 켜면 그 나루에 배가 다닌다 ----
  const lotus = {
    start(W) { W.on = false; },
    hitAt(L, i) { const x = i % 3, y = Math.floor(i / 3); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + a >= 0 && x + a < 3 && y + b >= 0 && y + b < 3) L[(y + b) * 3 + x + a] ^= 1; },
    set(W, i) { const n = 2 + count(), S = new Set(); W.i = i; W.L = Array(9).fill(1); while (S.size < n) S.add(Math.floor(rng() * 9)); S.forEach(k => lotus.hitAt(W.L, k)); W.sel = 4; W.win = 0; W.n = 0; }, // 다 켜진 데서 거꾸로 건드려 두면 언제나 풀린다
    use(W) { return W.on ? { label: '연등 건드리기', fn: () => { if (W.win > 0) return; lotus.hitAt(W.L, W.sel); W.n++; sfx.fire(); if (W.L.every(v => v)) { W.win = 1; sfx.strong(); } } } : starter(W, D().lotus, '연등 켜기', i => lotus.set(W, i)); },
    update(W, dt) { if (!W.on || !tied(W, dt, '연등에서 물러났다')) return; if (W.win > 0) { W.win -= dt; if (W.win <= 0) { W.on = false; workDone(W.i, `연등이 켜졌다 · ${count() + 1}/3`); if (!need()) toast('뱃길이 밝아졌다! 나루마다 나룻배를 탈 수 있다', '#ffd890', 4.5); } return; } const k = tapped(W); if (k) { W.sel = grid(W.sel, k, 3, 3); sfx.ok(); } },
    busy, target(W) { return W.on ? null : nearest(left(D().lotus), '꺼진 연등'); },
    hud(W) {
      if (!W.on) { panel(`켠 연등 ${count()}/3`, '#ffd890'); return; }
      board(`연등 켜기 · 켜진 연등 ${W.L.filter(v => v).length}/9`, `방향키 고르기 · ${KEYN()} 건드리기 · 이웃한 등도 함께 켜지고 꺼진다`, q => { if (!BOARDART.bg('bg-lantern')) sky('#1a1c3c', '#2c3c6c'); for (let i = 0; i < 22; i++) q('#4a5c94', i * 97 % PW + Math.sin(W.T + i) * 9, i * 53 % PH, 45, 3);
        W.L.forEach((v, i) => { const x = PW / 2 - 165 + (i % 3) * 114, y = 30 + Math.floor(i / 3) * 114 + Math.round(Math.sin(W.T * 1.6 + i)) * 3; q('#24305a', x + 6, y + 84, 90, 9); const NEW = MAPART.lamp('play-lotus-lamp', x + 51, y + 88, v ? null : '#48445e', { a: v ? 1 : 0.55 }); if (!NEW) { q(INK, x + 12, y + 57, 78, 27); q(v ? '#f0a0c0' : '#5c5878', x + 15, y + 60, 72, 21); q(v ? '#ffd0e0' : '#7a7698', x + 24, y + 51, 18, 24); q(v ? '#ffd0e0' : '#7a7698', x + 60, y + 51, 18, 24); q(INK, x + 33, y + 12, 36, 51); q(v ? '#ffb040' : '#48445e', x + 36, y + 15, 30, 45); } if (v) { if (!NEW) q('#fff0b0', x + 45, y + 27, 12, 24); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2; q('#ffa040', x + 6, y - 3, 90, 84); q('#ffa040', x + 18, y + 6, 66, 66); ctx.restore(); } if (i === W.sel && !(W.win > 0)) frame(x - 3, y - 3, 108, 102, UI.gold, 5); });
        if (W.win > 0) textO('뱃길이 보인다!', PW / 2, 20, 24, UI.gold, 'center', true); });
    },
  };

  // ---- 꽃씨 짝 맞추기: 엎어 둔 꽃씨 열둘을 둘씩 뒤집어 같은 꽃끼리 모은다. 처음에 잠깐 보여 준다 ----
  const PET = [['#ffe070', '#c89020'], ['#ff7a6a', '#a82838'], ['#c8f0ff', '#5a90d0'], ['#f0a0d0', '#a04890'], ['#b8e890', '#4a8a48'], ['#d0b8ff', '#6a50b0']];
  const pairs = {
    start(W) { W.on = false; },
    set(W, i) { const L = [...PET.keys(), ...PET.keys()]; for (let n = L.length - 1; n > 0; n--) { const j = Math.floor(rng() * (n + 1)); [L[n], L[j]] = [L[j], L[n]]; } Object.assign(W, { i, L, got: {}, up: [], sel: 0, wait: 0, show: tune.pairs_show, win: 0, tries: 0 }); },
    use(W) {
      return W.on ? { label: '꽃씨 뒤집기', fn: () => { if (W.show > 0 || W.wait > 0 || W.win > 0 || W.got[W.sel] || W.up.includes(W.sel)) return; W.up.push(W.sel); sfx.ok(); if (W.up.length < 2) return; W.tries++; const [a, b] = W.up; if (W.L[a] === W.L[b]) { W.got[a] = W.got[b] = true; W.up = []; sfx.loot(); if (Object.keys(W.got).length === 12) { W.win = 1; sfx.strong(); } } else W.wait = tune.pairs_wait; } } : starter(W, D().pairs, '꽃씨 짝 맞추기', i => pairs.set(W, i));
    },
    update(W, dt) { if (!W.on || !tied(W, dt, '꽃자리에서 물러났다')) return; W.show = Math.max(0, W.show - dt); if (W.wait > 0 && (W.wait -= dt) <= 0) W.up = []; if (W.win > 0) { W.win -= dt; if (W.win <= 0) { W.on = false; workDone(W.i, `꽃씨를 모두 심었다 · ${count() + 1}/3`); } return; } const k = tapped(W); if (k) { W.sel = grid(W.sel, k, 4, 3); sfx.ok(); } },
    busy, target(W) { return W.on ? null : nearest(left(D().pairs), '꽃씨 자리'); },
    seed(q, x, y, k) { if (MAPART.prop('play-flower-' + ['yellow', 'red', 'blue', 'pink', 'green', 'purple'][k], x + 51, y + 94)) return; const [c, d] = PET[k]; q('#2e5a48', x + 48, y + 60, 6, 33); q(d, x + 24, y + 21, 54, 48); for (const [a, b] of [[24, 21], [57, 21], [24, 48], [57, 48]]) q(c, x + a, y + b, 21, 21); if (k % 2) { q(c, x + 42, y + 12, 18, 21); q(c, x + 42, y + 60, 18, 15); } if (k > 3) q(c, x + 15, y + 36, 72, 15); q('#fff8d8', x + 42, y + 36, 18, 15); },
    hud(W) {
      if (!W.on) { panel(`꽃씨 자리 ${count()}/3`, '#f0c0e0'); return; }
      board(`꽃씨 짝 맞추기 · ${Object.keys(W.got).length / 2}/6쌍`, W.show > 0 ? `잘 보아 두세요 · ${Math.ceil(W.show)}초 뒤 덮입니다` : `방향키 고르기 · ${KEYN()} 뒤집기 · 같은 꽃 두 송이를 찾으세요`, q => { if (!BOARDART.bg('bg-pairs')) { sky('#3a5c54', '#5a7c60'); for (let i = 0; i < 30; i++) q('#4a6c58', i * 83 % PW, i * 47 % PH, 6, 12); }
        W.L.forEach((v, i) => { const x = PW / 2 - 246 + (i % 4) * 126, y = 18 + Math.floor(i / 4) * 126, on = W.show > 0 || W.got[i] || W.up.includes(i); q(INK, x, y, 108, 108); q(W.got[i] ? '#6a8a5c' : on ? '#e8dcc0' : '#6e4c34', x + 4, y + 4, 100, 100); if (on) pairs.seed(q, x + 3, y + 3, v); else { q('#8a6444', x + 4, y + 4, 100, 12); q('#4e3424', x + 30, y + 42, 48, 27); q('#b08858', x + 39, y + 45, 30, 12); } if (i === W.sel && !(W.win > 0)) frame(x - 3, y - 3, 114, 114, UI.gold, 5); });
        if (W.win > 0) textO('꽃이 피었다!', PW / 2, PH / 2, 32, UI.gold, 'center', true); });
    },
  };

  // ---- 넋 이끌기: 흰 강아지가 넋을 만날 때마다 뒤로 줄이 길어진다. 줄이나 가시에 부딪히면 조금 앞에서 다시 ----
  const SC = 20, SR = 11, SW = 36, DIR = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  const souls = {
    start(W) { W.on = false; },
    want: () => 6 + count() * 2,
    drop(W) { let g = 0; do W.food = [1 + Math.floor(rng() * (SC - 2)), 1 + Math.floor(rng() * (SR - 2))]; while (g++ < 200 && (W.B.some(b => b[0] === W.food[0] && b[1] === W.food[1]) || W.R.some(b => Math.abs(b[0] - W.food[0]) + Math.abs(b[1] - W.food[1]) < 2))); },
    set(W, keep = 0) { W.B = Array.from({ length: 2 + keep }, (_, i) => [Math.max(1, 4 - i), 5]); W.d = [1, 0]; W.next = null; W.got = keep; W.acc = -0.6; W.fall = 0; W.win = 0; if (!keep || !W.R) { W.R = []; for (let i = 0; i < count() * 3; i++) W.R.push([7 + Math.floor(rng() * (SC - 9)), [1, 2, 3, 8, 9][Math.floor(rng() * 5)]]); } souls.drop(W); },
    use(W) { return !W.on && gap(at(D().souls), 100) ? { label: '넋 이끌기', fn: () => { open(W); W.R = null; souls.set(W); } } : null; },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '넋들이 다시 흩어졌다')) return; if (W.win > 0) { W.win -= dt; if (W.win <= 0) { workDone(first(), `넋들이 나루를 찾았다 · ${count() + 1}/3`); if (need()) { W.R = null; souls.set(W); } else W.on = false; } return; }
      if (W.fall > 0) { W.fall -= dt; if (W.fall <= 0) souls.set(W, Math.max(0, W.got - 2)); return; }
      const k = tapped(W); if (k && !(DIR[k][0] === -W.d[0] && DIR[k][1] === -W.d[1])) W.next = DIR[k]; W.acc += dt * tune.souls_v * (1 + W.got * 0.03); if (W.acc < 1) return; W.acc = 0; if (W.next) { W.d = W.next; W.next = null; }
      const h = [W.B[0][0] + W.d[0], W.B[0][1] + W.d[1]], on = L => L.some(b => b[0] === h[0] && b[1] === h[1]); if (h[0] < 0 || h[1] < 0 || h[0] >= SC || h[1] >= SR || on(W.B.slice(0, -1)) || on(W.R)) { W.fall = 0.9; sfx.broke(); state.shake = 5; toast('줄이 흐트러졌다 · 두 넋을 다시 부르세요', '#ffb0a0', 1.8); return; }
      W.B.unshift(h); if (h[0] === W.food[0] && h[1] === W.food[1]) { W.got++; sfx.loot(); if (W.got >= souls.want()) { W.win = 1; sfx.strong(); } else souls.drop(W); } else W.B.pop();
    },
    busy, target(W) { return W.on ? null : { ...at(D().souls), label: '길 잃은 넋' }; },
    ghost(q, x, y, t, c) { const b = Math.round(Math.sin(t * 4 + x)) * 2; if (MAPART.prop('play-soul-wisp', x + 18, y + 31 + b)) return; q('#1c2440', x + 7, y + 4 + b, 22, 26); q(c, x + 9, y + 6 + b, 18, 22); q('#ffffff', x + 9, y + 6 + b, 18, 5); q('#1c2440', x + 13, y + 14 + b, 3, 5); q('#1c2440', x + 20, y + 14 + b, 3, 5); },
    hud(W) {
      if (!W.on) { panel(`이끈 넋의 줄 ${count()}/3`, '#c8e0ff'); return; }
      board(`넋 이끌기 · ${W.got}/${souls.want()}`, '방향키로 강아지를 몰기 · 넋에게 닿으면 뒤를 따른다 · 줄과 가시를 피하세요', q => { if (BOARDART.bg('bg-souls')) { ctx.fillStyle = 'rgba(150,150,210,0.07)'; for (let y = 0; y < SR; y++) for (let x = y % 2; x < SC; x += 2) ctx.fillRect(x * SW, y * SW, SW, SW); } else for (let y = 0; y < SR; y++) for (let x = 0; x < SC; x++) q((x + y) % 2 ? '#2c3050' : '#282a48', x * SW, y * SW, SW, SW + 4);
        for (const [x, y] of W.R) { if (MAPART.prop('play-thorn-bush', x * SW + SW / 2, y * SW + SW - 3)) continue; q('#14121c', x * SW + 3, y * SW + 6, 30, 27); q('#5a4a68', x * SW + 6, y * SW + 9, 24, 18); q('#a890b8', x * SW + 9, y * SW + 3, 4, 12); q('#a890b8', x * SW + 21, y * SW + 3, 4, 12); }
        if (!(W.win > 0)) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22; q('#ffb040', W.food[0] * SW - 6, W.food[1] * SW - 6, SW + 12, SW + 12); ctx.restore(); souls.ghost(q, W.food[0] * SW, W.food[1] * SW, W.T, '#ffe8a0'); }
        for (let i = W.B.length - 1; i > 0; i--) souls.ghost(q, W.B[i][0] * SW, W.B[i][1] * SW, W.T + i, i % 2 ? '#a8d0ff' : '#c8c0ff'); const [hx, hy] = W.B[0], x = hx * SW, y = hy * SW; if (!(W.fall > 0) || Math.floor(W.fall * 10) % 2) { const f = W.d[0] < 0; if (!MAPART.prop('play-white-dog', x + 18, y + 32, { flip: !f })) { q(INK, x + 3, y + 9, 30, 21); q('#ffffff', x + 6, y + 12, 24, 12); q(INK, f ? x : x + 18, y + 1, 18, 18); q('#ffffff', f ? x + 3 : x + 21, y + 4, 12, 12); q(INK, f ? x + 5 : x + 28, y + 8, 3, 3); q('#e8d0c0', f ? x + 3 : x + 21, y + 1, 4, 5); q(INK, x + 7, y + 27, 5, 6); q(INK, x + 24, y + 27, 5, 6); } }
        if (W.win > 0) textO('모두 나루를 찾았다!', PW / 2, PH / 2, 28, UI.gold, 'center', true); });
    },
  };

  // ---- 물수제비: 돌이 물에 닿는 순간마다 누른다. 때가 맞으면 다시 튀고, 다섯 번 튀면 강 건너에 닿는다 ----
  const HOPS = 5;
  const skip = {
    start(W) { W.on = false; },
    set(W, i) { Object.assign(W, { i, st: 'aim', n: 0, u: 0, dur: tune.skip_time, sink: 0, win: 0, spl: [], tap: false }); },
    /** 돌의 자리: n번째 튐의 u(0~1) */
    pos(W) { const x0 = 60 + W.n * 118, u = Math.min(1, W.u); return [x0 + u * 118, 262 - W.n * 18 - Math.sin(u * Math.PI) * (108 - W.n * 13) - u * 18]; },
    use(W) {
      return W.on ? { label: W.st === 'aim' ? '돌 던지기' : '물 차기', fn: () => { if (W.sink > 0 || W.win > 0) return; if (W.st === 'aim') { W.st = 'fly'; W.u = 0.35; sfx.ok(); return; } if (W.tap) return; W.tap = true; const off = Math.abs(1 - W.u) * W.dur; if (off > tune.skip_win) { W.bad = true; sfx.no && sfx.no(); return; } W.good = true; } } : starter(W, D().skip, '물수제비 뜨기', i => skip.set(W, i));
    },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '강가에서 물러났다')) return; for (const s of W.spl) s.t += dt; W.spl = W.spl.filter(s => s.t < 0.8);
      if (W.win > 0) { W.win -= dt; if (W.win <= 0) { W.on = false; workDone(W.i, `돌이 강을 건넜다 · ${count() + 1}/3`); } return; } if (W.sink > 0) { W.sink -= dt; if (W.sink <= 0) skip.set(W, W.i); return; } if (W.st !== 'fly') return;
      W.u += dt / W.dur; if (W.u < 1 || (!W.good && W.u < 1 + tune.skip_win / W.dur && !W.bad)) return; // 닿은 뒤에도 조금은 기다려 준다
      const [x, y] = skip.pos(W); W.spl.push({ x, y, t: 0 }); if (!W.good) { W.sink = 1; sfx.wave(); toast('돌이 가라앉았다 · 물에 닿을 때 누르세요', '#ffb0a0', 1.8); return; }
      sfx.hit(); W.n++; W.u = 0; W.tap = W.good = W.bad = false; W.dur = tune.skip_time * (1 - W.n * tune.skip_quick) * (1 - count() * 0.06); if (W.n >= HOPS) { W.win = 1; sfx.strong(); }
    },
    busy, target(W) { return W.on ? null : nearest(left(D().skip), '납작한 돌'); },
    hud(W) {
      if (!W.on) { panel(`강을 건넌 돌 ${count()}/3`, '#c8e0ff'); return; }
      board(`물수제비 · ${Math.min(HOPS, W.n)}/${HOPS}번`, W.st === 'aim' ? `${KEYN()} 돌 던지기` : `돌이 물에 닿는 순간 ${KEYN()}`, q => { const NEWBG = BOARDART.bg('bg-skip'); if (!NEWBG) { sky('#3a3c64', '#8a84a8'); q('#3c3a58', 0, 126, PW, 24); for (let i = 0; i < 9; i++) q('#4c4a68', i * 90 - 20, 114 - i % 3 * 9, 66, 21); q('#30406c', 0, 150, PW, PH - 150); } for (let i = 0; i < 40; i++) q(i % 3 ? '#425488' : '#6a7cb0', (i * 131 + W.T * 14) % (PW + 60) - 60, 156 + i * 37 % (PH - 160), 30 + i % 4 * 12, 3);
        if (!NEWBG) { q('#5c5468', 0, 300, 96, 100); q('#7a7088', 0, 300, 96, 9); } if (!MAPART.prop('play-mini-hunter-side', 42, 300)) { q(INK, 27, 228, 30, 78); q('#e8c8a0', 33, 234, 18, 15); q('#1e2438', 21, 225, 42, 6); q('#1e2438', 33, 213, 18, 15); q('#3a6ab0', 30, 252, 24, 33); } if (!NEWBG) { q('#5c5468', PW - 48, 132, 48, 60); q('#ffd890', PW - 30, 111, 12, 18); }
        for (let n = W.n; n < HOPS; n++) { const x = 60 + (n + 1) * 118, y = 262 - (n + 1) * 18, now = n === W.n && W.st === 'fly', r = now ? Math.max(0, (1 - W.u) * W.dur) * 90 : 0; ctx.strokeStyle = now ? '#ffe070' : '#8a9cd0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 6, 24, 9, 0, 0, 6.29); ctx.stroke(); if (now) { ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(x, y + 6, 24 + r, 9 + r * 0.4, 0, 0, 6.29); ctx.stroke(); ctx.globalAlpha = 1; } }
        for (const s of W.spl) for (let i = 0; i < 6; i++) { const a = -0.4 - i * 0.46; q('#dcecff', s.x + Math.cos(a) * s.t * 130, s.y + Math.sin(a) * s.t * 110 + s.t * s.t * 140, 6, 6); }
        if (!(W.sink > 0)) { const [x, y] = W.st === 'aim' ? [66, 240] : skip.pos(W); if (!MAPART.prop('play-skip-stone', x, y + 1, { mid: true })) { q(INK, x - 15, y - 6, 30, 15); q('#a8a4b8', x - 12, y - 3, 24, 9); q('#d8d4e8', x - 12, y - 3, 24, 3); } } if (W.win > 0) textO('강 건너에 닿았다!', PW / 2, 60, 28, UI.gold, 'center', true); });
    },
  };

  // ---- 마음의 저울: 오른쪽 접시에 추를 올리거나 내려 왼쪽 꽃의 무게와 똑같이 맞춘다. 저울이 기운 정도가 차이다 ----
  const scale = {
    start(W) { W.on = false; },
    sum: W => W.P.reduce((a, v, i) => a + (W.up[i] ? v : 0), 0),
    set(W) { const n = 5 + Math.min(1, count()), pool = Array.from({ length: 9 }, (_, i) => i + 1); W.P = []; while (W.P.length < n) W.P.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]); W.up = W.P.map(() => false); let g = 0; do { const pick = W.P.map(() => rng() < 0.55), s = W.P.reduce((a, v, i) => a + (pick[i] ? v : 0), 0); if (pick.filter(v => v).length >= 2 && pick.some(v => !v)) W.goal = s; } while (!W.goal || g++ < 1); W.sel = 0; W.tilt = 1; W.win = 0; W.set = 0; },
    use(W) { return W.on ? { label: '추 올리고 내리기', fn: () => { if (W.win > 0) return; W.up[W.sel] = !W.up[W.sel]; W.set = 0; sfx.hit(); } } : gap(at(D().scale), 100) ? { label: '저울 맞추기', fn: () => { open(W); W.goal = 0; scale.set(W); } } : null; },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '저울에서 물러났다')) return; const d = W.goal - scale.sum(W); W.tilt += (Math.max(-1, Math.min(1, d / 14)) - W.tilt) * Math.min(1, dt * 7);
      if (W.win > 0) { W.win -= dt; if (W.win <= 0) { workDone(first(), `저울이 똑바로 섰다 · ${count() + 1}/3`); if (need()) { W.goal = 0; scale.set(W); } else W.on = false; } return; } if (!d) { W.set += dt; if (W.set > 0.5) { W.win = 1; sfx.strong(); } return; }
      const k = tapped(W), n = W.P.length; if (k === 'ArrowLeft' || k === 'ArrowRight') { W.sel = (W.sel + (k === 'ArrowRight' ? 1 : n - 1)) % n; sfx.ok(); }
    },
    busy, target(W) { return W.on ? null : { ...at(D().scale), label: '마음의 저울' }; },
    hud(W) {
      if (!W.on) return; const S = scale.sum(W);
      board(`마음의 저울 · ${Math.min(3, count() + 1)}/3`, `← → 추 고르기 · ${KEYN()} 올리고 내리기 · 꽃의 무게 ${W.goal}와 똑같이`, q => { if (!BOARDART.bg('bg-scale')) sky('#241c38', '#4a3c5c'); const cx = PW / 2, a = -W.tilt * 0.26, L = 190, end = s => [cx + Math.cos(a) * L * s, 84 + Math.sin(a) * L * s];
        const STAND = MAPART.prop('play-scale-stand', cx, 265); if (!STAND) { q(INK, cx - 12, 72, 24, 186); q('#c8a050', cx - 9, 75, 18, 180); q('#8a6428', cx - 66, 252, 132, 15); } ctx.save(); ctx.translate(cx, 84); ctx.rotate(a); if (!MAPART.stretch('play-scale-beam', -L - 9, -10, L * 2 + 18, 20)) { ctx.fillStyle = INK; ctx.fillRect(-L - 9, -9, L * 2 + 18, 18); ctx.fillStyle = '#e8c870'; ctx.fillRect(-L - 6, -6, L * 2 + 12, 12); } ctx.restore(); if (!STAND) q('#fff0b0', cx - 9, 75, 18, 18);
        for (const s of [-1, 1]) { const [x, y] = end(s); if (!MAPART.stretch('play-scale-pan', x - 66, y, 132, 99)) { q('#d8c8a0', x - 48, y, 3, 84); q('#d8c8a0', x + 45, y, 3, 84); q(INK, x - 66, y + 84, 132, 15); q('#a87c3c', x - 63, y + 87, 126, 9); } if (s < 0) { if (!MAPART.prop('play-flower-pink', x, y + 84, { k: 0.75 })) { q('#2e5a48', x - 3, y + 48, 6, 36); q('#a04890', x - 24, y + 21, 48, 33); q('#f0a0d0', x - 24, y + 21, 48, 15); q('#fff8d8', x - 6, y + 33, 12, 12); } textO(String(W.goal), x, y + 118, 24, '#ffd0e8', 'center', true); } else { let h = 0, c = 0; W.P.forEach((v, i) => { if (!W.up[i]) return; if (!MAPART.stretch('play-weight', x - 57 + c * 39, y + 52 - h, 36, 32)) { q(INK, x - 57 + c * 39, y + 60 - h, 36, 24); q('#8a90a8', x - 54 + c * 39, y + 63 - h, 30, 18); } text(String(v), x - 39 + c * 39, y + 72 - h, 15, '#ffffff', 'center', true); if (++c > 2) { c = 0; h += 25; } }); textO(String(S), x, y + 118, 24, S === W.goal ? UI.gold : '#d8e0f8', 'center', true); } }
        const n = W.P.length, x0 = PW / 2 - n * 48; W.P.forEach((v, i) => { const x = x0 + i * 96 + 9, y = 306; q(INK, x, y, 78, 72); q(W.up[i] ? '#4a4460' : '#8a90a8', x + 4, y + 4, 70, 64); if (!W.up[i]) q('#c0c8dc', x + 4, y + 4, 70, 9); textO(W.up[i] ? '올림' : String(v), x + 39, y + 38, W.up[i] ? 17 : 28, W.up[i] ? '#b8b0d0' : '#ffffff', 'center', true); if (i === W.sel && !(W.win > 0)) frame(x - 3, y - 3, 84, 78, UI.gold, 5); });
        if (W.win > 0) textO('똑바로 섰다!', PW / 2, 36, 28, UI.gold, 'center', true); });
    },
  };

  window.PLAY_HWANGCHEON = { lotus, pairs, souls, skip, scale };
})();
