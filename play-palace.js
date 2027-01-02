// PROTOTYPE - NOT FOR PRODUCTION
// 우물골에서만 하는 퀘스트 놀이 다섯 (WELL-DEV-001). 자리는 region-palace.js의 WORK, 조절 값은 config.js 「우물골」 묶음.
// index.html이 REGION.PLAY[퀘스트 종류]로 부른다. 부르는 방법은 play-sogeum.js, slow·busy는 play-dokjang.js 머리글과 같고, 가운데 작은 판은 play-baram.js의 PANEL을 쓴다.
// 우물 뚫기·두레박·지붕은 판에서, 물동이 나르기와 불길 끊기는 땅에서 한다. 구르기(Space)로 판을 닫는다
(() => {
  const { PW, PH, board, open, tapped, tied, busy, panel, brush } = window.PANEL;
  const at = o => workAt(o), D = () => REGION.WORK, me = () => state.p, done = i => !!prog().qd[i];
  const gap = (o, r) => Math.hypot(me().x - o.x, me().y - o.y) < r;
  const left = L => L.map(at).map((o, i) => ({ ...o, i })).filter(o => !done(o.i));
  const nearest = (L, label) => { const o = L.sort((a, b) => dist(a, me()) - dist(b, me()))[0]; return o ? { ...o, label } : null; };
  const bump = part => { const p = me(); if (p.dead) return; const d = Math.round(pStats().hpMax * part); p.hp = Math.max(1, p.hp - d); p.hurt = 0.3; state.redT = 0.35; state.shake = 6; sfx.hurt(); };
  const jar = () => { REGION.water.S().n = tune.jar_max; }; // 우물가에서 시작하는 놀이는 물동이도 채워 준다
  const need = () => prog().qState === 'active';

  // ---- 막힌 우물 뚫기: 위에 얹힌 것이 없는 돌만 뺄 수 있고, 한쪽으로 너무 기울면 무너진다. 고른 돌을 뺐을 때의 기울기가 미리 보인다 ----
  const CW = 10; // 우물 안 너비, 돌 단위
  const lean = L => L.reduce((s, b) => s + b.w * (b.x + b.w / 2 - CW / 2), 0);
  const free = L => L.filter(b => !L.some(o => o.r === b.r - 1 && o.x < b.x + b.w && b.x < o.x + o.w)).sort((a, b) => a.x - b.x || a.r - b.r);
  const unclog = {
    start(W) { W.on = false; },
    /** 다 뺄 수 있는 순서 가운데 가장 덜 기우는 정도 */
    limit(L) {
      const n = L.length, full = (1 << n) - 1, best = new Array(full + 1).fill(Infinity), of = m => L.filter((_, i) => m >> i & 1), tilt = m => Math.abs(lean(of(m))); best[full] = tilt(full);
      for (let m = full; m > 0; m--) { if (best[m] === Infinity) continue; for (const b of free(of(m))) { const k = m & ~(1 << L.indexOf(b)); best[k] = Math.min(best[k], Math.max(best[m], tilt(k))); } } return best[0];
    },
    pile() {
      for (;;) { const L = []; for (let r = 0; r < 3; r++) for (let x = 0; x < CW;) { const w = Math.min(CW - x, 2 + Math.floor(rng() * 3)); if (CW - x - w === 1) { L.push({ r, x, w: w + 1 }); break; } L.push({ r, x, w }); x += w; }
        if (L.length > 11) continue; const lim = unclog.limit(L) + tune.unclog_slack; if (lim < 13) return { L, lim }; }
    },
    next(W) { const P = unclog.pile(); W.all = P.L; W.L = [...P.L]; W.lim = P.lim; W.sel = free(W.L)[0]; W.fall = 0; W.lift = null; },
    use(W) {
      if (W.on) return { label: '이 돌 빼기', fn: () => { if (W.fall > 0 || W.lift) return; W.L = W.L.filter(b => b !== W.sel); W.lift = { b: W.sel, t: 0 };
        if (Math.abs(lean(W.L)) > W.lim + 1e-6) { W.fall = 1.1; W.lift = null; W.lim += tune.unclog_slack; /* 무너질 때마다 조금 너그러워진다 */ state.shake = 10; sfx.broke(); bump(0.05); toast('한쪽으로 기울어 와르르 무너졌다 · 처음부터 다시', '#ffb0a0', 2.5); return; } sfx.strong(); } };
      const o = at(D().unclog); return gap(o, 100) ? { label: '막힌 우물 뚫기', fn: () => { open(W); jar(); unclog.next(W); toast('가운데에서 너무 기울지 않게 돌을 하나씩 빼세요', '#9ce0ff', 3); } } : null;
    },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '우물에서 물러났다')) return;
      if (W.fall > 0) { W.fall -= dt; if (W.fall <= 0) { W.L = [...W.all]; W.sel = free(W.L)[0]; } return; }
      if (W.lift) { W.lift.t += dt; if (W.lift.t < 0.28) return; const x = W.lift.b.x; W.lift = null;
        if (!W.L.length) { sfx.wave(); const i = [0, 1, 2].find(i => !done(i)); workDone(i, `물소리가 가까워졌다 · ${3 - i - 1}층 남았다`); if (need()) unclog.next(W); else { W.on = false; toast('우물이 뚫렸다! 물길을 따라 다른 우물로 다닐 수 있다', '#9ce0ff', 4); } return; }
        W.sel = free(W.L).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; }
      const k = tapped(W), F = free(W.L), i = F.indexOf(W.sel), s = k === 'ArrowLeft' || k === 'ArrowUp' ? -1 : k ? 1 : 0; if (s) { W.sel = F[(i + s + F.length) % F.length]; sfx.ok(); }
    },
    busy,
    target(W) { return W.on ? null : { ...at(D().unclog), label: '막힌 큰 우물' }; },
    hud(W) {
      if (!W.on) return; const U = 36, ox = PW / 2 - CW * U / 2, oy = 150, n = [0, 1, 2].filter(done).length, v = lean(W.L), w = !W.fall && !W.lift && W.sel ? lean(W.L.filter(b => b !== W.sel)) : v;
      board(`막힌 우물 뚫기 · ${Math.min(3, n + 1)}층 / 3층`, `← → 돌 고르기 · ${KEYN()} 빼기 · 흰 바늘이 붉은 데로 가면 무너진다`, q => {
        q('#0a0e18', 0, 0, PW, PH); for (let r = 0; r < 9; r++) for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const x = s ? ox + CW * U + 9 + i * 57 - (r % 2) * 24 : ox - 60 - i * 57 + (r % 2) * 24; q('#1c2230', x, r * 45, 54, 42); q('#2c3448', x, r * 45, 54, 6); }
        q('#123a5c', ox, oy + 3 * 54 + 30, CW * U, 90); for (let i = 0; i < 7; i++) q('#5ab0e8', ox + 12 + i * 51 + Math.sin(W.T * 2 + i) * 9, oy + 3 * 54 + 36 + i % 3 * 12, 27, 3); // 돌 밑의 물
        const tip = W.fall > 0 ? (1.1 - W.fall) * 260 : 0, F = free(W.L);
        const stone = (b, dx, dy, on, up) => { const x = ox + b.x * U + dx, y = oy + b.r * 54 + dy, ww = b.w * U; ctx.filter = on ? 'sepia(1) saturate(2.2) brightness(1.25)' : up ? 'brightness(1.2)' : 'brightness(0.7)'; const NEW = MAPART.stretch('play-well-stone', x, y, ww, 54); ctx.filter = 'none'; if (NEW) return; q(INK, x, y, ww, 54); q(on ? '#c8b078' : up ? '#7c8296' : '#50566a', x + 3, y + 3, ww - 6, 48); q(on ? '#fff0c0' : up ? '#a8b0c4' : '#6a7188', x + 3, y + 3, ww - 6, 9); q(on ? '#8a7040' : '#343a4c', x + 3, y + 42, ww - 6, 9); };
        for (const b of W.L) stone(b, tip ? Math.sin(b.x * 3 + b.r) * tip * 0.3 : 0, tip * (0.6 + b.x % 3 * 0.3), b === W.sel && !W.lift && !tip, F.includes(b)); if (W.lift) stone(W.lift.b, 0, -W.lift.t * 700, true, true);
        const X = 160, Wd = 400, mx = PW / 2, sc = Wd / 2 / (W.lim * 1.5), cl = z => Math.max(-Wd / 2, Math.min(Wd / 2, z * sc)), bad = Math.abs(w) > W.lim + 1e-6; q(INK, X - 3, 45, Wd + 6, 24); q('#8a2a2a', X, 48, Wd, 18); q('#2e6a48', mx - W.lim * sc, 48, W.lim * sc * 2, 18); q('#e8e0c8', mx - 1, 42, 3, 30); // 기울기 자
        q('#ffd070', mx + cl(v) - 4, 39, 9, 36); q(bad ? '#ff7060' : '#ffffff', mx + cl(w) - 3, 33, 6, 48); text(W.fall > 0 ? '무너졌다!' : bad ? '빼면 무너진다' : '빼도 괜찮다', mx, 104, 16, bad ? '#ff9a80' : '#b0f0c8', 'center', true); text('노란 바늘은 지금 기울기', mx, 22, 13, UI.dim, 'center'); });
    },
  };

  // ---- 물동이 나르기: 물동이를 이고 드므 셋에 붓는다. 오래 걷거나 확 꺾으면 출렁이다 흘린다. 잠깐 서면 가라앉는다 ----
  const carry = {
    start(W) { W.on = false; W.sl = 0; W.water = 0; },
    slow: W => W.on ? tune.haul_speed : 1,
    use(W) {
      const w = at(D().haulFrom); if (!W.on) return gap(w, 95) ? { label: '물동이 이기', fn: () => { const p = me(); jar(); Object.assign(W, { on: true, water: 100, sl: 0, x: p.x, y: p.y, vx: 0, vy: 0, hp: p.hp }); sfx.wave(); toast('출렁이면 잠깐 멈춰 서세요 · 절반은 남겨야 드므에 부을 수 있다', '#9ce0ff', 3.5); } } : null;
      const o = left(D().haul).find(o => gap(o, 92)); if (!o) return gap(w, 95) && W.water < 95 ? { label: '물 다시 채우기', fn: () => { W.water = 100; W.sl = 0; sfx.wave(); } } : null;
      return { label: '드므에 붓기', fn: () => { if (W.water < tune.haul_min) { pop(me().x, me().y - 110, '물이 모자라다', '#ffb0a0', 18); toast('물이 절반도 안 남았다 · 우물에서 다시 채우세요', UI.dim, 2.5); return; } W.on = false; sfx.wave(); REGION.water.splash(o.x, o.y); workDone(o.i, '드므가 찼다 · 다시 물을 길어 다음 드므로 가세요'); } };
    },
    update(W, dt) {
      if (!W.on || dt <= 0) return; const p = me(), v = tune.walk_speed, vx = (p.x - W.x) / dt / v, vy = (p.y - W.y) / dt / v, sp = Math.min(1.5, Math.hypot(vx, vy)), turn = Math.min(1.6, Math.hypot(vx - W.vx, vy - W.vy)); W.x = p.x; W.y = p.y; W.vx = vx; W.vy = vy;
      if (p.dead) { W.on = false; toast('물동이를 엎질렀다 · 우물에서 다시 이세요', UI.dim, 3); return; }
      W.sl += turn * tune.haul_turn + (sp > 0.1 ? sp * tune.haul_rate * dt : -tune.haul_calm * dt); if (p.roll > 0) W.sl += dt * 2.4; if (p.hp < W.hp - 1) { W.sl += 0.35; W.water -= 6; } W.hp = p.hp; W.sl = Math.max(0, Math.min(1.5, W.sl));
      if (W.sl > 1) { W.water -= tune.haul_spill * W.sl * dt; if (rng() < dt * 12) state.fx.push({ k: 'pt', x: p.x + (rng() - 0.5) * 40, y: p.y - 110, vx: (rng() - 0.5) * 120, vy: -60, col: '#6ac0f8', r: 5, t: 0, life: 0.5 }); if (!(W.say > state.t)) { W.say = state.t + 2.5; pop(p.x, p.y - 140, '출렁!', '#9ce0ff', 20); } }
      if (W.water <= 0) { W.on = false; toast('물을 다 흘렸다 · 우물에서 다시 이세요', UI.dim, 3); }
    },
    target(W) { return !W.on || W.water < tune.haul_min ? { ...at(D().haulFrom), label: '물 긷는 자리' } : nearest(left(D().haul), '빈 드므'); },
    pot(x, y, full, t) { if (MAPART.prop(full ? 'play-deumeu-full' : 'play-deumeu', x, y + 3, { sh: 84 })) return; shadowAt(x, y, 84); const q = brush(x, y); for (const [c, g] of [[INK, 3], ['#4a5260', 0]]) { q(c, -36 - g, -39 - g, 72 + g * 2, 27 + g * 2); q(c, -27 - g, -15 - g, 54 + g * 2, 12 + g * 2); } q('#76808e', -36, -39, 12, 24); q('#2c323e', 24, -39, 12, 24); q(INK, -30, -39, 60, 12); q(full ? '#3a94e0' : '#161a22', -27, -36, 54, 9); if (full) q('#d8f0ff', -18 + Math.round(Math.sin(t * 2) * 2) * 3, -33, 18, 3); q('#8e98a6', -45, -30, 6, 9); q('#8e98a6', 39, -30, 6, 9); },
    pots(L, t, near, on) { D().haul.map(at).forEach((o, i) => { if (near(o.x, o.y)) L.push({ y: o.y, d: () => carry.pot(o.x, o.y, on(i), t) }); }); },
    sprites(W, L, t, near) { carry.pots(L, t, near, done); if (!W.on) return; const p = me(); // 머리에 인 물동이
      L.push({ y: p.y + 0.5, d: () => { if (MAPART.prop('play-water-jar', p.x + Math.round(Math.sin(t * 9) * W.sl * 3) * 3, p.y - 106)) return; const s = Math.round(Math.sin(t * 9) * W.sl * 3) * 3, q = brush(p.x + s, p.y - 108); q(INK, -24, -39, 48, 39); q('#a8683c', -21, -36, 42, 33); q('#d8986a', -21, -36, 12, 30); q('#5a3420', -21, -9, 42, 6); q(INK, -18, -42, 36, 6); q('#5ab0f0', -15, -42, 30, 3); if (W.sl > 0.7) { q('#9ce0ff', -30, -45 - s, 6, 9); q('#9ce0ff', 24, -45 + s, 6, 9); } } }); },
    after(L, t, near) { carry.pots(L, t, near, () => true); },
    hud(W) {
      if (!W.on) { panel(`드므 채우기 ${D().haul.filter((_, i) => done(i)).length}/${D().haul.length} · 우물에서 물동이를 이세요`, '#9ce0ff'); return; }
      const x = W0 / 2 - 190, s = Math.min(1, W.sl); box(x, 14, 380, 82); textO(`남은 물 ${Math.round(W.water)} · 절반 넘게`, W0 / 2, 34, 17, W.water < tune.haul_min ? '#ffb0a0' : '#9ce0ff', 'center', true); bar(x + 20, 48, 340, 9, W.water / 100, null, '#5ab0f0'); text('출렁임', x + 46, 76, 13, UI.dim, 'center'); bar(x + 80, 70, 280, 9, s, null, s > 0.95 ? UI.red : s > 0.65 ? '#ffc060' : '#8ad0a0');
    },
  };

  // ---- 두레박 건지기: 흔들리는 두레박을 때맞춰 내려 물속에서 반짝이는 금팔찌 조각을 건진다. 물괴의 앞발은 피한다 ----
  const BED = 330, bucketX = T => PW / 2 + Math.sin(T * tune.dip_swing) * 250;
  const dip = {
    start(W) { W.on = false; },
    piece(W) { const n = [0, 1, 2].filter(done).length; return PW / 2 + Math.sin(W.T * (0.5 + n * 0.22) + 1.7 + n * 2) * (150 + n * 45); },
    paw(W) { return PW / 2 + Math.cos(W.T * 0.7 + 0.6) * 235; },
    use(W) {
      if (W.on) return { label: '두레박 내리기', fn: () => { if (W.st) return; W.st = 'down'; W.bx = bucketX(W.sw); W.by = 70; sfx.ok(); } };
      return gap(at(D().dip), 100) ? { label: '두레박 내려 보기', fn: () => { open(W); jar(); Object.assign(W, { st: null, sw: 0, by: 70, got: null }); } } : null;
    },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '두레박을 내려놓았다')) return; if (!W.st) { W.sw += dt; return; }
      if (W.st === 'down') { W.by += tune.dip_fall * dt; if (W.by < BED) return; W.by = BED; W.st = 'up'; sfx.wave();
        if (Math.abs(W.bx - dip.piece(W)) < tune.dip_r) { W.got = 'gold'; sfx.loot(); } else if (Math.abs(W.bx - dip.paw(W)) < 40) { W.got = 'paw'; bump(0.06); toast('물괴의 앞발이 두레박을 할퀴었다', '#ffb0a0', 2); } else W.got = 'mud'; return; }
      W.by -= tune.dip_fall * 0.85 * dt; if (W.by > 70) return; W.by = 70; W.st = null; const g = W.got; W.got = null; if (g !== 'gold') return;
      const i = [0, 1, 2].find(i => !done(i)); workDone(i, `금팔찌 조각을 건졌다 · ${i + 1}/3`); if (!need()) W.on = false;
    },
    busy,
    target(W) { return W.on ? null : { ...at(D().dip), label: '금팔찌를 던진 우물' }; },
    hud(W) {
      if (!W.on) return; const n = [0, 1, 2].filter(done).length, x = W.st ? W.bx : bucketX(W.sw);
      board(`두레박 건지기 · 금팔찌 조각 ${n}/3`, `${KEYN()} 두레박 내리기 · 반짝이는 것이 지나갈 자리를 보고 내리세요`, q => {
        const NEWBG = BOARDART.bg('bg-dip'); if (!NEWBG) q('#10141e', 0, 0, PW, PH); if (!NEWBG) for (let r = 0; r < 5; r++) for (let i = -1; i < 11; i++) { q('#222a3a', i * 72 + (r % 2) * 36, r * 48, 69, 45); q('#323c52', i * 72 + (r % 2) * 36, r * 48, 69, 6); }
        if (!NEWBG) { const g = ctx.createLinearGradient(0, 210, 0, PH); g.addColorStop(0, '#2a7ab0'); g.addColorStop(1, '#0a2440'); ctx.fillStyle = g; ctx.fillRect(0, 210, PW, PH - 210); } for (let i = 0; i < 14; i++) q('#a8e0f8', i * 54 + Math.sin(W.T * 2 + i) * 9, 210, 30, 3); if (!NEWBG) { q('#0a121c', 0, PH - 30, PW, 30); for (let i = 0; i < 18; i++) q('#24323e', i * 42, PH - 36 - i % 3 * 6, 33, 18); }
        if (W.got !== 'gold') { const a = dip.piece(W), k = Math.floor(W.T * 5) % 3; if (!MAPART.prop('play-gold-piece', a, BED + 13)) { q('#7a5a18', a - 18, BED + 3, 36, 12); q('#ffd860', a - 15, BED, 30, 9); q('#fff8d0', a - 15, BED, 12, 3); q('#0a2440', a - 6, BED + 6, 12, 6); } q('#ffffff', a + 15, BED - 12 - k * 3, 3, 9); q('#ffffff', a + 12, BED - 9 - k * 3, 9, 3); }
        const b = dip.paw(W); if (!MAPART.prop('play-water-paw', b, BED + 31)) { q('#12302c', b - 21, BED - 3, 42, 36); q('#2e6a5c', b - 18, BED, 36, 30); for (const s of [-15, -3, 9]) q('#e8f0d0', b + s, BED - 12, 6, 12); }
        q('#8a6438', 0, 21, PW, 12); q('#c89858', 0, 21, PW, 3); q('#d8c8a0', x - 1, 33, 3, W.by - 33); const c = (k, u, v, w, h) => q(k, x + u, W.by + v, w, h); if (!MAPART.prop('play-bucket', x, W.by + 37)) { c(INK, -24, 0, 48, 39); c('#8a5a30', -21, 3, 42, 33); c('#c08450', -21, 3, 12, 33); c('#4a4e5c', -21, 9, 42, 3); c('#4a4e5c', -21, 27, 42, 3); } if (W.got === 'gold') { c('#ffd860', -12, -9, 24, 9); c('#fff8d0', -12, -9, 9, 3); } if (W.got === 'mud') c('#4a3a28', -15, -3, 30, 6);
      });
    },
  };

  // ---- 지붕 줄 세우기: 옛 순서대로 잡상을 줄 세운다. 쪽지의 단서가 순서를 알려 준다 ----
  const FIG = [['대당사부', '#d8b070', 'hat'], ['손행자', '#c87a4a', 'ape'], ['저팔계', '#d89aa0', 'pig'], ['사화상', '#7ab0a8', 'beard'], ['마화상', '#b89a78', 'mane'], ['삼살보살', '#e0d8c0', 'crown'], ['이구룡', '#6a9ad0', 'horn2'], ['천산갑', '#9a8a5a', 'scale'], ['이귀박', '#b078c0', 'horn1'], ['나토두', '#6a7080', 'fang']];
  const ROOFS = [[0, 1, 2], [2, 3, 4, 5], [5, 6, 7, 8, 9]]; // 지붕마다 서는 잡상: 앞에서부터
  const roof = {
    start(W) { W.on = false; },
    set(W, i) { const S = ROOFS[i]; W.i = i; W.sel = 0; W.held = false; W.miss = -1; do W.row = S.map(k => [rng(), k]).sort((a, b) => a[0] - b[0]).map(o => o[1]); while (W.row.every((k, n) => k === S[n]));
      const L = S.slice(1).map((k, n) => `${FIG[S[n]][0]} 바로 뒤에 ${FIG[k][0]}`); W.clue = L.map(s => [rng(), s]).sort((a, b) => a[0] - b[0]).map(o => o[1]); W.win = 0; },
    use(W) {
      if (W.on) return { label: W.held ? '여기에 세우기' : '잡상 들기', fn: () => { if (W.win > 0) return; W.held = !W.held; sfx.ok(); if (W.held) return; const S = ROOFS[W.i], n = W.row.filter((k, j) => k === S[j]).length; W.miss = n; if (n === S.length) { W.win = 0.8; sfx.strong(); } } };
      const o = left(D().roof).find(o => gap(o, 105)); return o ? { label: '지붕에 올라가기', fn: () => { open(W); roof.set(W, o.i); } } : null;
    },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '지붕에서 내려왔다')) return; if (W.win > 0) { W.win -= dt; if (W.win <= 0) { W.on = false; workDone(W.i, '줄이 바로 섰다 · 다음 지붕으로 가세요'); } return; }
      const k = tapped(W), s = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0, j = W.sel + s; if (!s || j < 0 || j >= W.row.length) return; if (W.held) [W.row[W.sel], W.row[j]] = [W.row[j], W.row[W.sel]]; W.sel = j; sfx.ok();
    },
    busy,
    target(W) { return W.on ? null : nearest(left(D().roof), '잡상이 흐트러진 지붕'); },
    doll(q, x, y, k, lit) { const [, c, h] = FIG[k], r = (a, u, v, w, z) => q(a, x + u, y + v, w, z), d = lit ? '#5a4a30' : '#343a48'; ctx.filter = 'brightness(1.7)'; const NEW = MAPART.prop('play-japsang-' + h, x, y - 1); ctx.filter = 'none'; if (NEW) return; /* 어두운 밤하늘 앞이라 밝게 그린다 */ // 앉은 잡상. (x, y)는 발밑 가운데
      r(INK, -27, -42, 54, 45); r('#6a7284', -24, -39, 48, 39); r('#8e98ac', -24, -39, 15, 36); r(d, -24, -6, 48, 6); r(INK, -21, -78, 42, 39); r(c, -18, -75, 36, 33); r(INK, -9, -63, 6, 6); r(INK, 6, -63, 6, 6);
      if (h === 'hat') { r(INK, -33, -84, 66, 9); r('#c8a058', -30, -84, 60, 6); r(INK, -12, -96, 24, 12); r('#e0c080', -9, -93, 18, 9); } if (h === 'ape') { r(INK, -30, -69, 9, 15); r(INK, 21, -69, 9, 15); r('#f0c8a0', -12, -57, 24, 12); r('#e8c040', -21, -81, 42, 6); } if (h === 'pig') { r(INK, -9, -57, 24, 15); r('#f0b8bc', -6, -54, 18, 9); r(INK, -3, -51, 3, 3); r(INK, 6, -51, 3, 3); r(c, -24, -84, 12, 12); r(c, 12, -84, 12, 12); }
      if (h === 'beard') { r('#e8f0e8', -15, -51, 30, 21); r(INK, -6, -48, 12, 3); r(INK, -18, -84, 36, 9); } if (h === 'mane') { r('#5a3a28', -24, -84, 48, 12); r('#5a3a28', -27, -78, 9, 36); r('#5a3a28', 18, -78, 9, 36); } if (h === 'crown') { r('#e8c040', -18, -90, 36, 12); for (const u of [-18, -3, 12]) r('#fff0a0', u, -99, 6, 12); r('#d84a4a', -3, -72, 6, 6); }
      if (h === 'horn2') { r('#e8e0c8', -21, -96, 6, 21); r('#e8e0c8', 15, -96, 6, 21); r('#b0d0f0', -9, -51, 18, 6); } if (h === 'scale') { for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) r('#5a5030', -15 + a * 12, -75 + b * 9 - 3, 9, 3); r('#d8c890', -6, -51, 27, 9); } if (h === 'horn1') { r('#f0e0a0', -3, -102, 9, 27); r('#ffffff', -9, -48, 6, 6); r('#ffffff', 6, -48, 6, 6); } if (h === 'fang') { r('#ffffff', -12, -48, 6, 12); r('#ffffff', 9, -48, 6, 12); r('#d84a4a', -9, -66, 6, 6); r('#d84a4a', 6, -66, 6, 6); } },
    hud(W) {
      if (!W.on) return; const n = W.row.length, st = 120, x0 = PW / 2 - (n - 1) * st / 2, S = ROOFS[W.i];
      board(`지붕 줄 세우기 · ${W.i + 1}번째 지붕`, `← → 고르기 · ${KEYN()} 들고 놓기 · 든 채로 움직이면 자리가 바뀐다`, q => {
        const NEWBG = BOARDART.bg('bg-roof'); if (!NEWBG) { q('#1a2238', 0, 0, PW, PH); for (let i = 0; i < 26; i++) q('#5a6a94', i * 137 % PW, i * 53 % 180, 3, 3); }
        if (!NEWBG) { q(INK, 0, 294, PW, 106); q('#343c54', 0, 297, PW, 103); q('#5c6888', 0, 297, PW, 9); for (let i = 0; i < 21; i++) { q('#20263a', i * 36, 312, 6, 90); q('#48536f', i * 36 + 9, 312, 12, 90); } }
        W.clue.forEach((s, i) => text(s, PW / 2 + (i % 2 ? 165 : -165) * (W.clue.length > 1 ? 1 : 0), 30 + Math.floor(i / 2) * 28, 17, '#ffe8b0', 'center')); text('앞', 24, 276, 16, UI.gold, 'center', true); text('뒤', PW - 24, 276, 16, UI.dim, 'center', true);
        W.row.forEach((k, i) => { const x = x0 + i * st, on = i === W.sel, y = 291 - (on && W.held ? 27 : 0); if (on) { q(W.held ? '#8a6a28' : '#3a4a78', x - 54, 168, 108, 156); } roof.doll(q, x, y, k, on); textO(FIG[k][0], x, 345, 16, W.win > 0 ? UI.gold : on ? '#ffffff' : '#c8d0e8', 'center', true); });
        if (W.win > 0) textO('옛 순서 그대로다!', PW / 2, 128, 22, UI.gold, 'center', true); else if (W.miss >= 0 && !W.held) text(`제자리에 선 잡상 ${W.miss}/${S.length}`, PW / 2, 378, 15, '#b0f0c8', 'center', true); });
    },
  };

  // ---- 불길 끊기: 마른풀을 타고 번지는 불이 향나무에 닿기 전에 앞에 물을 뿌려 길을 끊는다 ----
  const key = (x, y) => x + ',' + y, cell = (x, y) => ({ x: (x + 0.5) * TS, y: (y + 0.6) * TS });
  const fire = {
    start(W) { W.on = false; W.C = {}; },
    wave(W) { const R = D().field, n = [0, 1, 2].filter(done).length; W.C = {}; W.rest = 0; for (let y = R[1]; y <= R[3]; y++) for (let x = R[0]; x <= R[2]; x++) if (!solidAt((x + 0.5) * TS, (y + 0.5) * TS, 'p')) W.C[key(x, y)] = { x, y, st: 'dry', t: 0, go: rng() };
      const E = Object.values(W.C).filter(c => c.x >= R[2] - 1).map(c => [rng(), c]).sort((a, b) => a[0] - b[0]).map(o => o[1]).slice(0, 2 + n); for (const c of E) { c.st = 'burn'; c.go = 1.2 + rng(); } W.step = tune.break_step * [1, 0.88, 0.76][n]; toast(['동쪽에서 불이 번진다 · 불 앞의 풀을 적셔 길을 끊으세요', '바람이 세졌다 · 불이 더 빨리 번진다', '마지막 불길이다'][n], '#ffb070', 3); sfx.fire(); },
    pour(W) { const p = me(); let n = 0; for (const k in W.C) { const c = W.C[k], o = cell(c.x, c.y); if (Math.hypot(o.x - p.x, o.y - p.y) > tune.jar_r + 12) continue; if (c.st === 'burn') { c.st = 'ash'; n++; burst(o.x, o.y - 16, '#d8e8f4', 5, 90); } else if (c.st === 'dry') c.st = 'wet'; } if (n) pop(p.x, p.y - 110, '치이익', '#d8f0ff', 20); },
    use(W) {
      const s = REGION.water.S(), o = at(D().tree); if (!W.on) return gap(o, 100) ? { label: '불길 막기 시작', fn: () => { jar(); W.on = true; fire.wave(W); } } : null;
      if (s.n < tune.jar_max && gap(at(D().breakWell), 95)) return { label: '물 긷기', fn: REGION.water.fill };
      return s.n > 0 ? { label: '물 끼얹기', fn: () => { REGION.water.pour(); fire.pour(W); } } : null;
    },
    update(W, dt) {
      if (!W.on) return; const p = me(), L = Object.values(W.C), B = L.filter(c => c.st === 'burn'), T = D().tree; if (p.dead) { fire.start(W); return; }
      if (W.rest > 0) { W.rest -= dt; if (W.rest <= 0) fire.wave(W); return; }
      for (const c of B) { c.t += dt; c.go -= dt; if (c.t > tune.break_burn) { c.st = 'ash'; continue; } if (c.go > 0) continue; c.go = W.step * (0.8 + rng() * 0.4);
        const N = [[-1, 0, 3], [0, -1, 1.4], [0, 1, 1.4], [1, 0, 0.6], [-1, -1, 0.8], [-1, 1, 0.8]].map(([a, b, w]) => [W.C[key(c.x + a, c.y + b)], w]).filter(([o]) => o && o.st === 'dry'); if (!N.length) continue; let r = rng() * N.reduce((s, n) => s + n[1], 0); const o = (N.find(n => (r -= n[1]) <= 0) || N[0])[0]; o.st = 'burn'; o.t = 0; o.go = W.step * (0.8 + rng() * 0.4); }
      const s = REGION.water.S(); if (!(p.roll > 0) && !(p.inv > 0) && s.burn <= 0 && B.some(c => { const o = cell(c.x, c.y); return Math.abs(p.x - o.x) < 26 && Math.abs(p.y - o.y) < 22; })) { s.burn = tune.fire_tick; const d = Math.min(p.hp - 1, Math.round(pStats().hpMax * tune.fire_hurt)); if (d > 0) { p.hp -= d; p.hurt = 0.25; pop(p.x, p.y - 80, String(d), '#ff9a50', 20); } }
      if (B.some(c => c.st === 'burn' && Math.hypot(c.x - T[0], c.y - T[1]) < 2.3)) { fire.start(W); state.shake = 8; sfx.hurt(); toast('불이 향나무에 옮겨붙을 뻔했다 · 다시 막아 보세요', '#ffb0a0', 3.5); return; }
      if (!L.some(c => c.st === 'burn')) { const i = [0, 1, 2].find(i => !done(i)); workDone(i, `불길 하나를 끊었다 · ${i + 1}/3`); if (need()) W.rest = 3; else W.on = false; }
    },
    target(W) { return W.on ? (REGION.water.S().n < 1 ? { ...at(D().breakWell), label: '물 긷는 우물' } : null) : { ...at(D().tree), label: '불을 견딘 향나무' }; },
    ground(W, t) { for (const k in W.C) { const c = W.C[k], x = c.x * TS, y = c.y * TS; if (x < state.cam.x - TS || y < state.cam.y - TS || x > state.cam.x + W0 + TS || y > state.cam.y + H0 + TS) continue; const q = brush(x, y);
      if (c.st === 'dry') { ctx.globalAlpha = 0.8; for (let i = 0; i < 4; i++) { const a = 3 + (c.x * 7 + i * 13) % 36, b = 9 + (c.y * 5 + i * 11) % 30; q('#b89a50', a, b, 3, 12); q('#e0c878', a + 3, b + 3, 3, 9); } } if (c.st === 'wet') { ctx.globalAlpha = 0.5; q('#2a6aa0', 0, 3, 48, 42); q('#8ad0ff', 9 + (Math.floor(t * 2 + c.x) % 3) * 6, 15, 15, 3); } if (c.st === 'ash') { ctx.globalAlpha = 0.6; q('#0e0c10', 0, 3, 48, 42); q('#4a4446', 12, 18, 12, 3); } ctx.globalAlpha = 1; } },
    tree(x, y) { if (MAPART.prop('tree-juniper-old-a', x, y + 3, { sh: 110 })) return; shadowAt(x, y, 110); const q = brush(x, y); q(INK, -15, -75, 33, 78); q('#5a3c30', -12, -75, 27, 75); q('#8a6048', -12, -75, 9, 72); q('#2a1a18', 3, -54, 9, 39); for (const [a, b, w, h] of [[-54, -117, 63, 42], [-15, -156, 63, 57], [0, -105, 57, 33], [-39, -144, 45, 36]]) { q(INK, a - 3, b - 3, w + 6, h + 6); q('#2e5a44', a, b, w, h); q('#4a8460', a, b, w, 9); q('#78b088', a + 6, b + 3, w - 30, 3); } q('#d8c8a0', -15, -42, 33, 6); for (const a of [-12, 0, 12]) q('#ffffff', a, -36, 6, 12); },
    show(L, near) { const o = at(D().tree); if (near(o.x, o.y)) L.push({ y: o.y, d: () => fire.tree(o.x, o.y) }); },
    sprites(W, L, t, near) { fire.show(L, near); for (const k in W.C) { const c = W.C[k]; if (c.st !== 'burn') continue; const o = cell(c.x, c.y); if (near(o.x, o.y)) L.push({ y: o.y, d: () => REGION.water.flame(o.x, o.y, t, 0.55, c.x * 3 + c.y) }); } },
    after(L, t, near) { fire.show(L, near); },
    hud(W) { const n = [0, 1, 2].filter(done).length; if (!W.on) panel(`끊은 불길 ${n}/3 · 향나무 곁에서 시작`, '#ffb070'); else { const L = Object.values(W.C).filter(c => c.st === 'burn'), R = D().field; panel(W.rest > 0 ? '숨 돌릴 틈 · 물동이를 채우세요' : `불길 ${n + 1}/3 · 불이 향나무에 닿지 않게`, '#ffb070', L.length ? (Math.min(...L.map(c => c.x)) - R[0]) / (R[2] - R[0]) : 1); } },
  };

  window.PLAY_PALACE = { unclog, haul: carry, dip, roof, firebreak: fire };
})();
