// PROTOTYPE - NOT FOR PRODUCTION
// 구름재에서만 하는 퀘스트 놀이 다섯 (TO100-DEV-001). 자리는 region-gureum.js의 WORK, 조절 값은 config.js 「구름재」 묶음.
// 구름종은 땅에서, 돌탑·돌계단·줄타기·달 그림자는 가운데 작은 판(play-baram.js의 PANEL)에서 한다. 구르기(Space)로 판을 닫는다
(() => {
  const { PW, PH, board, open, hold, tapped, tied, busy, panel, brush } = window.PANEL;
  const at = o => workAt(o), D = () => REGION.WORK, me = () => state.p, done = i => !!prog().qd[i];
  const gap = (o, r) => Math.hypot(me().x - o.x, me().y - o.y) < r;
  const left = L => L.map(at).map((o, i) => ({ ...o, i })).filter(o => !done(o.i));
  const nearest = (L, label) => { const o = L.sort((a, b) => dist(a, me()) - dist(b, me()))[0]; return o ? { ...o, label } : null; };
  const bump = part => { const p = me(); if (p.dead) return; const d = Math.round(pStats().hpMax * part); p.hp = Math.max(1, p.hp - d); p.hurt = 0.3; state.redT = 0.35; state.shake = 6; sfx.hurt(); };
  const need = () => prog().qState === 'active', count = () => [0, 1, 2].filter(done).length;
  const sky = (q, a, b) => { const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH); };
  const cloud = (q, x, y, k = 1) => { q('#c8d8ea', x, y, 90 * k, 18); q('#eaf2fa', x + 12 * k, y - 12, 57 * k, 24); q('#ffffff', x + 21 * k, y - 18, 30 * k, 12); };

  // ---- 구름종 울리기: 잠긴 종 셋을 찾아가 친다. 종지기가 가르쳐 주는 첫 일이라 규칙이 그대로 사냥터의 규칙이다 ----
  const bells = {
    start() {},
    use() { const o = left(D().bells).find(o => gap(o, 96)); return o ? { label: '구름종 울리기', fn: () => { REGION.cloud.ring(D().bellNo[o.i]); workDone(o.i, `종소리에 구름이 물러났다 · ${count() + 1}/3`); if (!need()) toast('구름종이 모두 깨어났다! 마을 종 곁에서 구름길로 다닐 수 있다', '#d8ecff', 4.5); } } : null; },
    update() {}, target: () => nearest(left(D().bells), '잠든 구름종'),
    hud() { panel(`울린 구름종 ${count()}/3`, '#d8ecff'); },
  };

  // ---- 돌탑 쌓기: 좌우로 움직이는 돌을 때맞춰 내려놓는다. 겹친 만큼만 남아 점점 좁아진다 ----
  const FLOORS = 7, SH = 36;
  const cairn = {
    start(W) { W.on = false; },
    set(W, i) { W.i = i; W.L = [{ x: PW / 2 - 105, w: 210 }]; cairn.next(W); },
    next(W) { const b = W.L[W.L.length - 1]; W.c = { w: b.w, u: rng() * 6.28 }; W.drop = null; },
    cx(W) { return PW / 2 + Math.sin(W.c.u) * 230 - W.c.w / 2; },
    use(W) {
      if (W.on) return { label: '돌 내려놓기', fn: () => { if (W.drop || W.win > 0 || W.fall > 0) return; W.drop = { x: cairn.cx(W), t: 0 }; sfx.ok(); } };
      const o = left(D().cairn).find(o => gap(o, 96)); return o ? { label: '돌탑 쌓기', fn: () => { open(W); W.win = W.fall = 0; cairn.set(W, o.i); } } : null;
    },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '돌탑에서 물러났다')) return;
      if (W.win > 0) { W.win -= dt; if (W.win <= 0) { W.on = false; workDone(W.i, '돌탑 하나를 쌓았다 · 다음 자리로 가세요'); } return; }
      if (W.fall > 0) { W.fall -= dt; if (W.fall <= 0) cairn.set(W, W.i); return; }
      if (!W.drop) { W.c.u += dt * tune.cairn_v * (1 + W.L.length * 0.07); return; }
      W.drop.t += dt; if (W.drop.t < 0.16) return; const b = W.L[W.L.length - 1], x0 = Math.max(b.x, W.drop.x), x1 = Math.min(b.x + b.w, W.drop.x + W.c.w), w = x1 - x0;
      if (w < 24) { W.fall = 0.9; W.drop = null; state.shake = 7; sfx.broke(); toast('돌이 굴러떨어졌다 · 처음부터 다시', '#ffb0a0', 2); return; }
      const good = w > W.c.w - tune.cairn_slack; W.L.push({ x: good ? b.x : x0, w: good ? b.w : w }); sfx[good ? 'strong' : 'hit'](); if (good) W.nice = 0.6; if (W.L.length > FLOORS) { W.win = 0.9; sfx.loot(); } else cairn.next(W);
    },
    busy, target(W) { return W.on ? null : nearest(left(D().cairn), '무너진 돌탑'); },
    stone(q, x, y, w, k) { if (MAPART.stretch('play-cairn-slab', x, y, w, SH)) return; q(INK, x, y, w, SH); q(['#8e94a4', '#a09a90', '#7e8a92'][k % 3], x + 3, y + 3, w - 6, SH - 6); q('#ccd2dc', x + 3, y + 3, w - 6, 6); q('#545a68', x + 3, y + SH - 9, w - 6, 6); },
    hud(W) {
      if (!W.on) { panel(`쌓은 돌탑 ${count()}/3`, '#d8ecff'); return; } W.nice = Math.max(0, (W.nice || 0) - 1 / 60);
      board(`돌탑 쌓기 · ${Math.min(FLOORS, W.L.length - 1)}/${FLOORS}층`, `${KEYN()} 돌 내려놓기 · 아랫돌과 겹친 만큼만 남는다`, q => { const NEWBG = BOARDART.bg('bg-cairn'); if (!NEWBG) sky(q, '#3a5a94', '#a8c8e4'); for (let i = 0; i < 5; i++) cloud(q, (i * 190 + W.T * 9) % 860 - 100, 60 + i % 3 * 90); if (!NEWBG) { q('#4a5a48', 0, PH - 24, PW, 24); q('#7a9268', 0, PH - 24, PW, 6); }
        W.L.forEach((b, i) => cairn.stone(q, b.x + (W.fall > 0 ? Math.sin(i * 9) * (0.9 - W.fall) * 200 : 0), PH - 24 - (i + 1) * SH + (W.fall > 0 ? (0.9 - W.fall) * 260 : 0), b.w, i)); if (W.win > 0) textO('반듯하다!', PW / 2, 60, 26, UI.gold, 'center', true); else if (W.nice > 0) textO('딱 맞았다', PW / 2, 60, 20, '#fff0b0', 'center', true);
        if (W.fall <= 0 && W.win <= 0) { const y = PH - 24 - (W.L.length + 1) * SH; cairn.stone(q, W.drop ? W.drop.x : cairn.cx(W), W.drop ? y : y - 27, W.c.w, W.L.length); } });
    },
  };

  // ---- 돌계단 오르기: 옆으로 구르는 돌 사이를 한 칸씩 건너 꼭대기까지. 부딪히면 두 칸 밀려 내려온다 ----
  const COLS = 12, ROWS = 9, CW = 60, RH = 40;
  const climb = {
    start(W) { W.on = false; },
    set(W) { const n = count(); W.x = 5; W.y = 0; W.hit = 0; W.L = []; for (let r = 1; r < ROWS - 1; r++) if (r !== 4 || n > 1) W.L.push({ r, v: (r % 2 ? 1 : -1) * tune.climb_v * (0.8 + rng() * 0.5) * (1 + n * 0.12), gap: 5.6 - n * 0.4 + rng(), o: rng() * 6 }); },
    rocks(W, l) { const L = [], span = COLS + 2; for (let i = 0; i * l.gap < span; i++) { const x = ((l.o + i * l.gap + l.v * W.T) % span + span) % span - 1; L.push(x); } return L; },
    use(W) { return !W.on && gap(at(D().climb), 100) ? { label: '돌계단 오르기', fn: () => { open(W); climb.set(W); } } : null; },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '계단에서 물러섰다')) return; W.hit = Math.max(0, W.hit - dt); const k = tapped(W);
      if (k && !(W.hit > 0.6)) { W.x = Math.max(0, Math.min(COLS - 1, W.x + (k === 'ArrowRight') - (k === 'ArrowLeft'))); W.y = Math.max(0, W.y + (k === 'ArrowUp') - (k === 'ArrowDown')); sfx.ok(); }
      if (W.y >= ROWS - 1) { const i = [0, 1, 2].find(i => !done(i)); workDone(i, `계단 하나를 올랐다 · ${i + 1}/3`); if (need()) climb.set(W); else W.on = false; return; }
      const l = W.L.find(l => l.r === W.y); if (l && !(W.hit > 0) && climb.rocks(W, l).some(x => Math.abs(x - W.x) < 0.72)) { W.hit = 1; W.y = Math.max(0, W.y - 2); bump(0.04); }
    },
    busy, target(W) { return W.on ? null : { ...at(D().climb), label: '구르는 돌계단' }; },
    hud(W) {
      if (!W.on) return; board(`돌계단 오르기 · ${Math.min(3, count() + 1)}번째 계단`, '방향키로 한 칸씩 · 구르는 돌 사이로 맨 위까지', q => {
        for (let r = 0; r < ROWS; r++) { const y = PH - (r + 1) * RH - 18, safe = !W.L.some(l => l.r === r); q(safe ? '#7c8a78' : r % 2 ? '#7a7e8c' : '#6c7080', 0, y, PW, RH); q(safe ? '#a4b498' : '#a4a8b4', 0, y, PW, 5); q('#474a58', 0, y + RH - 5, PW, 5); } q('#474a58', 0, PH - 18, PW, 18); q('#dfeaf6', 0, 0, PW, 24); cloud(q, 60, 18); cloud(q, 430, 21, 1.4);
        for (const l of W.L) for (const x of climb.rocks(W, l)) { const X = x * CW + 6, Yy = PH - (l.r + 1) * RH - 21, s = Math.floor(W.T * 5 + x) % 2; if (MAPART.prop('play-roll-rock', X + 24, Yy + 37, { flip: !!s })) continue; q(INK, X, Yy, 48, 39); q('#a08c74', X + 3, Yy + 3, 42, 33); q('#cdb898', X + 6, Yy + 3, 24, 9); q('#5e5044', s ? X + 12 : X + 27, s ? Yy + 21 : Yy + 15, 9, 6); }
        if (Math.floor(W.hit * 10) % 2 === 0) { const X = W.x * CW + 15, Yy = PH - (W.y + 1) * RH - 30; if (!MAPART.prop('play-mini-hunter-back', X + 15, Yy + 46, { k: 0.7 })) { q(INK, X, Yy, 30, 48); q('#e8c8a0', X + 6, Yy + 9, 18, 12); q('#1e2438', X - 6, Yy + 3, 42, 6); q('#1e2438', X + 6, Yy - 6, 18, 12); q('#3a6ab0', X + 3, Yy + 21, 24, 21); q('#6a9ae0', X + 3, Yy + 21, 9, 21); } } });
    },
  };

  // ---- 벼랑 줄타기: 부채를 든 채 저절로 나아간다. 기우는 쪽의 반대로 누르고 있으면 바로 선다. 돌풍은 깃발이 먼저 알려 준다 ----
  const rope = {
    start(W) { W.on = false; },
    set(W, i) { Object.assign(W, { i, a: 0, v: 0, x: 0, wind: 0, warn: 0, next: 2.2, fall: 0 }); },
    use(W) { if (W.on) return null; const o = left(D().rope).find(o => gap(o, 96)); return o ? { label: '줄타기', fn: () => { open(W); rope.set(W, o.i); } } : null; },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '줄에서 내려왔다')) return; if (W.fall > 0) { W.fall -= dt; if (W.fall <= 0) { const x = Math.max(0, W.x - 0.25); rope.set(W, W.i); W.x = x; } return; }
      W.next -= dt; if (W.warn > 0) { W.warn -= dt; if (W.warn <= 0) { W.wind = W.dir * 0.7; sfx.wave(); } } else if (W.next <= 0) { W.next = 2.6 + rng() * 1.4; W.dir = rng() < 0.5 ? -1 : 1; W.warn = tune.rope_warn; } W.wind *= Math.exp(-dt * 1.6);
      W.v += (W.a * tune.rope_tip + W.wind * tune.rope_gust + hold()[0] * tune.rope_push - W.v * 1.6) * dt; W.a += W.v * dt; W.x += dt / tune.rope_time * (Math.abs(W.a) < 0.5 ? 1 : 0.6);
      if (Math.abs(W.a) > 1) { W.fall = 0.9; bump(0.05); toast('줄에서 떨어졌다 · 조금 뒤에서 다시', '#ffb0a0', 2); return; } if (W.x >= 1) { W.on = false; workDone(W.i, '벼랑을 건넜다 · 다음 줄로 가세요'); }
    },
    busy, target(W) { return W.on ? null : nearest(left(D().rope), '벼랑에 걸린 줄'); },
    hud(W) {
      if (!W.on) { panel(`건넌 줄 ${count()}/3`, '#d8ecff'); return; }
      board('벼랑 줄타기', '← → 기우는 반대쪽을 누르기 · 깃발이 서면 그쪽으로 바람이 분다', q => { const NEWBG = BOARDART.bg('bg-rope', PW, PH, { dy: 10 }); if (!NEWBG) sky(q, '#4a78b8', '#dcebf8'); for (let i = 0; i < 6; i++) cloud(q, ((i * 170 - W.T * 26) % 900 + 900) % 900 - 100, 300 + i % 3 * 30, 1.3);
        if (!NEWBG) for (const s of [0, 1]) { const x = s ? PW - 84 : 0; q(INK, x, 210, 84, 190); q('#7e7468', x + (s ? 3 : 0), 213, 81, 187); q('#8aa868', x, 210, 84, 12); q('#5c5248', x + 24, 270, 24, 90); } q('#5a4430', 72, 222, PW - 144, 6); q('#c8a878', 72, 219, PW - 144, 3);
        const x = 84 + W.x * (PW - 168), y = 219 + (W.fall > 0 ? (0.9 - W.fall) * 300 : 0); ctx.save(); ctx.translate(x, y); ctx.rotate(W.a * 0.7); const r = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); }; if (!MAPART.prop('play-mini-hunter-side', 0, -2)) { r(INK, -15, -78, 30, 78); r('#e8c8a0', -9, -69, 18, 15); r('#1e2438', -24, -75, 48, 6); r('#1e2438', -9, -90, 18, 18); r('#3a6ab0', -12, -54, 24, 33); r('#d8dce8', -12, -21, 9, 21); r('#d8dce8', 3, -21, 9, 21); } r('#8a5a30', -78, -45, 156, 5); r('#e86a5a', -90, -54, 18, 18); r('#f0c050', 72, -54, 18, 18); ctx.restore();
        const f = W.warn > 0 ? W.dir : Math.abs(W.wind) > 0.12 ? Math.sign(W.wind) : 0; q(INK, PW / 2 - 2, 30, 5, 75); if (f) { q(W.warn > 0 ? '#ffd050' : '#ff7a5a', f > 0 ? PW / 2 + 3 : PW / 2 - 72, 33, 69, 30); textO(f > 0 ? '바람 ▶' : '◀ 바람', PW / 2 + f * 38, 48, 15, '#ffffff', 'center', true); } else q('#a8b8cc', PW / 2 + 3, 33, 12, 42);
        q(INK, PW / 2 - 153, 366, 306, 18); q('#2e6a48', PW / 2 - 75, 369, 150, 12); q(Math.abs(W.a) > 0.7 ? '#ff7060' : '#ffffff', PW / 2 + W.a * 150 - 4, 360, 9, 30); });
    },
  };

  // ---- 하늘못의 달 그림자: 물결에 흩어진 달 조각을 돌려 둥근 달로 맞춘다 ----
  const moon = {
    start(W) { W.on = false; },
    size: () => [2, 3, 3][count()] || 3,
    set(W) { const n = W.n = moon.size(); do W.R = Array.from({ length: n * n }, () => Math.floor(rng() * 4)); while (W.R.filter(r => r).length < n * n - 2); W.sel = 0; W.win = 0; W.spin = 0; },
    use(W) { if (W.on) return { label: '조각 돌리기', fn: () => { if (W.win > 0) return; W.R[W.sel] = (W.R[W.sel] + 1) % 4; W.spin = 0.12; sfx.ok(); if (W.R.every(r => !r)) { W.win = 1; sfx.strong(); } } }; return gap(at(D().moon), 100) ? { label: '물에 비친 달 맞추기', fn: () => { open(W); moon.set(W); } } : null; },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '못가에서 물러났다')) return; W.spin = Math.max(0, W.spin - dt); if (W.win > 0) { W.win -= dt; if (W.win <= 0) { const i = [0, 1, 2].find(i => !done(i)); workDone(i, `물에 비친 달이 둥글어졌다 · ${i + 1}/3`); if (need()) moon.set(W); else W.on = false; } return; }
      const k = tapped(W), n = W.n; if (!k) return; let x = W.sel % n, y = Math.floor(W.sel / n); x = (x + (k === 'ArrowRight') - (k === 'ArrowLeft') + n) % n; y = (y + (k === 'ArrowDown') - (k === 'ArrowUp') + n) % n; W.sel = y * n + x; sfx.ok();
    },
    busy, target(W) { return W.on ? null : { ...at(D().moon), label: '하늘못 물가' }; },
    pic(no) { const P = moon.P = moon.P || {}; if (P[no]) return P[no]; const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d'), f = (q, x, y, w, h) => { g.fillStyle = q; g.fillRect(x, y, w, h); }; const M = !window.PLAY_PROPS_OFF && !window.MAP_PARTS_OFF && MAPART.get('play-full-moon'); if (M) { g.imageSmoothingEnabled = false; g.drawImage(M.c, 0, 0, 300, 300); return P[no] = c; } // 달과 토끼. 네 귀퉁이가 서로 달라 돌린 것이 보인다
      f('#16305e', 0, 0, 300, 300); for (let y = 0; y < 300; y += 6) for (let x = 0; x < 300; x += 6) { const d = Math.hypot(x - 147, y - 147); if (d < 126) f(d < 108 ? (x + y) % 36 < 6 ? '#ffeeb0' : '#ffe49a' : '#e8c46a', x, y, 6, 6); } const R = no === 1 ? '#b88a4a' : '#c89a58';
      for (const [x, y, w, h] of [[96, 66, 18, 66], [126, 60, 18, 72], [84, 120, 78, 54], [102, 168, 90, 72], [186, 198, 24, 24]]) f(R, x, y, w, h); f('#5a3a20', 102, 138, 12, 12); f('#5a3a20', 210, 84, 9, 90); f('#5a3a20', 192, 78, 45, 18); f('#8a5a30', 198, 174, 48, 48); if (no) { f('#ffffff', 30, 24, 9, 9); f('#ffffff', 252, 36, 6, 6); f('#ffffff', 24, 246, 6, 6); f('#ffffff', 264, 258, 9, 9); f('#8ac0f0', 0, 282, 90, 6); f('#8ac0f0', 210, 12, 84, 6); } if (no === 2) { f('#f0a0b0', 60, 210, 30, 12); f('#f0a0b0', 210, 54, 24, 12); } return P[no] = c; },
    hud(W) {
      if (!W.on) return; const n = W.n, S = 330 / n, u = 300 / n, x0 = PW / 2 - 165, y0 = 36, no = count(), pic = moon.pic(no);
      board(`물에 비친 달 · ${Math.min(3, no + 1)}/3`, `방향키 고르기 · ${KEYN()} 오른쪽으로 돌리기 · 둥근 달이 되게`, q => { if (!BOARDART.bg('bg-moon')) sky(q, '#0e2044', '#1c4a7a'); for (let i = 0; i < 20; i++) q('#3a7ab0', i * 97 % PW + Math.sin(W.T + i) * 9, i * 41 % PH, 42, 3);
        W.R.forEach((r, i) => { const x = x0 + (i % n) * S, y = y0 + Math.floor(i / n) * S; ctx.save(); ctx.translate(x + S / 2, y + S / 2); ctx.rotate((r - (i === W.sel ? W.spin / 0.12 : 0)) * Math.PI / 2); ctx.drawImage(pic, (i % n) * u, Math.floor(i / n) * u, u, u, -S / 2 + 2, -S / 2 + 2, S - 4, S - 4); ctx.restore(); });
        if (!(W.win > 0)) { const x = x0 + (W.sel % n) * S, y = y0 + Math.floor(W.sel / n) * S; for (const [a, b, w, h] of [[0, 0, S, 6], [0, S - 6, S, 6], [0, 0, 6, S], [S - 6, 0, 6, S]]) { ctx.fillStyle = UI.gold; ctx.fillRect(x + a, y + b, w, h); } } else textO('둥근 달!', PW / 2, 20, 22, UI.gold, 'center', true); });
    },
  };

  window.PLAY_GUREUM = { bells, cairn, climb, rope, moon };
})();
