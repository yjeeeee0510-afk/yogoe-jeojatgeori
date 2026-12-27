// PROTOTYPE - NOT FOR PRODUCTION
// 도깨비 장의 보스 금돼지: 보물을 삼키고 금빛 갑옷을 두른 늙은 돼지 (MAP-REGION-001, 도깨비 장 3단계). 그림은 임시로 코드로 그린다.
// 갑옷이 두꺼우면 칼이 잘 안 든다. 금 무더기 뒤에 서서 돌진을 꾀면 부딪혀 멍해지고, 그때 등 뒤에서 사슴 가죽 끈을 대면 갑옷이 벗겨진다.
//   1단계 엄니·돌진·엽전 뿌리기 · 2단계 보물 삼키기(끌어당김, 금 무더기 뒤는 안전) · 3단계 잇단 돌진
// index.html이 BOSSX.geumdwaeji의 함수들을 부른다. state·tune 같은 것은 모두 index.html의 것이다.
(() => {
  const ZONE = '금돼지 터', TOP = 140, D = () => REGION.BOSS;
  const hoards = () => REGION.LAIR_GATES.map(([x, y], i) => ({ i, x: (x + 0.5) * TS, y: (y + 0.5) * TS }));
  const brush = (x, y, flip) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + (flip ? -a - w : a), y + b, w, h); }; };
  const bare = R => R.bare > 0, dizzy = f => f.dizzy > 0;
  const shelter = (f, o) => hoards().some(g => { // f와 o 사이에 금 무더기가 있나
    const dx = o.x - f.x, dy = o.y - f.y, L = dx * dx + dy * dy || 1, k = ((g.x - f.x) * dx + (g.y - f.y) * dy) / L; return k > 0.1 && k < 1 && Math.hypot(f.x + dx * k - g.x, f.y + dy * k - g.y) < 62; });

  const B = {
    zone: ZONE, music: 'raidIron', top: TOP, sealH: 200,
    phases: ['', '금돼지가 보물을 삼키려 한다! 끌려가면 금 무더기 뒤로 숨으세요', '금돼지가 성났다! 잇달아 돌진한다 · 금 무더기로 꾀세요'],
    canStart: () => REGION.id === 'dokjang' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), at = D().at, x = (at[0] + 0.5) * TS, y = (at[1] + 0.5) * TS;
      const f = { side: 'enemy', boss: true, kind: 'geumdwaeji', x, y, hp: tune.geum_hp, hpMax: tune.geum_hp, ghost: tune.geum_hp, atk: tune.geum_atk, def: 12, type: D().type,
        phase: 1, face: -1, hurt: 0, act: 0, t: 0, walk: 0, gore: 2.5, rush: 4, toss: 7, tele: null, target: null, retarget: 0, dizzy: 0, stun: 0, dead: false };
      state.raid = { boss: f, kind: 'geumdwaeji', bots: [tank, heal], t: 0, thick: 1, bare: 0, coins: [], paid: 0, suckCd: 0, chain: 0 }; // thick: 갑옷 두께 0~1, bare: 갑옷이 벗겨져 있는 남은 초
      sfx.bossIntro(); state.shake = 8; toast('금돼지가 콧김을 뿜는다! 금 무더기 뒤에서 돌진을 꾀세요', UI.red, 4);
      addChat(tank.name, '갑옷이 두꺼워요! 금 무더기에 부딪히게 만들어요!', UI.text); addChat(heal.name, '멍해지면 등 뒤에서 가죽 끈이에요~', UI.text); events.push({ t: 'geumdwaeji_start' });
    },
    phase(f, n) { const R = state.raid; f.dizzy = 0; f.stun = 0; if (n === 2) R.suckCd = 1; else R.chain = 0; },
    solid(x, y) { return hoards().some(g => Math.abs(x - g.x) < 48 && y > g.y - 24 && y < g.y + 18); },
    behind(f) { const p = state.p; return (p.x - f.x) * f.face < 12; },
    use() {
      const R = state.raid, f = R.boss, p = state.p; if (f.dead || !dizzy(f) || bare(R) || Math.hypot(f.x - p.x, f.y - p.y) > 170 || !B.behind(f)) return null;
      return { label: '사슴 가죽 끈 대기', fn: () => { R.bare = tune.geum_bare; R.thick = 0.6; f.dizzy = Math.max(f.dizzy, tune.geum_strap); sfx.sealed(); sfx.strong(); state.shake = 14; burst(f.x, f.y - 60, '#ffe08a', 60, 420); state.fx.push({ k: 'ring', x: f.x, y: f.y - 50, r: 320, col: [255, 220, 120], t: 0, life: 0.7 }); pop(f.x, f.y - TOP - 40, '갑옷이 벗겨졌다!', UI.gold, 32); toast('금빛 갑옷이 벗겨졌다! 지금 때리세요', UI.gold, 3); } };
    },
    hit() { const R = state.raid; return bare(R) ? tune.geum_weak : 1 - (1 - tune.geum_armor) * R.thick; },
    crash(R, g) { const f = R.boss; f.dizzy = tune.geum_dizzy; R.chain = 0; sfx.strong(); state.shake = 14; burst(g.x, g.y - 40, '#ffd860', 50, 380); if (AFX) fxAdd(AFX.make('b_crash', g.x, g.y)); pop(f.x, f.y - TOP - 40, '쿵! 멍해졌다', UI.gold, 28); if (!bare(R)) toast(`금돼지가 멍해졌다! 등 뒤로 가서 ${KEYN()}`, UI.gold, 3); },
    update(R, dt) {
      const f = R.boss, p = state.p; f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      if (R.bare > 0) { R.bare -= dt; if (R.bare <= 0) { R.bare = 0; pop(f.x, f.y - TOP - 30, '갑옷을 다시 둘렀다', '#ffe08a', 20); sfx.broke(); } }
      for (const c of R.coins) { // 엽전: 사람이 먼저 주우면 갑옷이 얇아지고, 놓치면 금돼지가 도로 삼킨다
        c.t += dt; if (c.t < 0.5) continue; if (!p.dead && Math.hypot(c.x - p.x, c.y - p.y) < 46) { c.end = true; sfx.coin(); if (R.paid < tune.geum_coin_max) { const n = Math.min(tune.geum_coin_gold, tune.geum_coin_max - R.paid); R.paid += n; p.gold += n; } if (!bare(R)) R.thick = Math.max(0, R.thick - tune.geum_thin); continue; }
        if (c.t > tune.geum_coin_time) { const d = dist(c, f) || 1; if (d < 50) { c.end = true; R.thick = Math.min(1, R.thick + tune.geum_thin * 0.6); } else { c.x += (f.x - c.x) / d * 420 * dt; c.y += (f.y - c.y) / d * 420 * dt; } } }
      R.coins = R.coins.filter(c => !c.end);
      if (bossRoaring(f, dt)) return;
      if (dizzy(f)) { f.dizzy -= dt; return; }
      if (f.tele) { f.tele.t += dt; if (f.tele.kind === 'suck') B.pull(f, dt); if (f.tele.t >= f.tele.dur) B.resolve(R); return; }
      if (f.stun > 0) { f.stun -= dt; return; }
      const cd = v => v * (0.85 + rng() * 0.3);
      if (R.chain > 0) { R.chain--; B.charge(R, 0.8); return; }
      f.retarget -= dt; if (f.retarget <= 0 || !f.target || f.target.hp <= 0 || f.target.dead || f.target.down) { f.retarget = 3; const tank = R.bots[0], fr = friends().filter(x => x !== tank); f.target = tank.hp > 0 && rng() < tune.tank_taunt ? tank : fr.length ? fr[Math.floor(rng() * fr.length)] : tank; }
      const tg = f.target; if (!tg) return; const d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d; f.face = dx > 0 ? 1 : -1;
      if (d > 120) { const sp = 105 * dt; move(f, dx * sp, dy * sp, 24, 'geumdwaeji'); f.walk += dt * 7; }
      f.gore -= dt; f.rush -= dt; f.toss -= dt;
      if (f.phase >= 2 && (R.suckCd -= dt) <= 0) { R.suckCd = cd(tune.geum_suck_cd); bossTele(f, '보물 삼키기', 'suck', [{ shape: 'circle', cx: f.x, cy: f.y, r: 165 }], {}, 3); toast('끌려간다! 금 무더기 뒤로 숨으세요', UI.red, 2.5); return; }
      if (f.rush <= 0) { f.rush = cd(tune.geum_rush_cd); if (f.phase >= 3) R.chain = 2; B.charge(R, f.phase >= 3 ? 0.9 : 1.2); return; }
      if (f.toss <= 0 && !bare(R)) { f.toss = cd(tune.geum_toss_cd); f.act = 0.8; sfx.loot(); pop(f.x, f.y - TOP - 20, '엽전 뿌리기', '#ffe08a', 20); for (let i = 0; i < 9; i++) { let x = f.x, y = f.y; for (let n = 0; n < 8; n++) { const a = rng() * TAU, r = 150 + rng() * 230; x = f.x + Math.cos(a) * r; y = f.y + Math.sin(a) * r * 0.75; if (!blocked(x, y, 16, 'p')) break; x = f.x; y = f.y + 60; } R.coins.push({ x, y, t: 0 }); } if (!R.told) { R.told = true; toast('엽전을 먼저 주우면 갑옷이 얇아진다', '#ffe08a', 3); } return; }
      if (d < 210 && f.gore <= 0) { f.gore = cd(tune.geum_gore_cd); bossTele(f, '엄니 치받기', 'gore', [{ shape: 'front', cx: f.x + dx * 95, cy: f.y + dy * 75, r: 150 }], {}, 0.95); }
    },
    charge(R, dur) { const f = R.boss, L = friends(), t = state.p.dead || rng() < 0.25 ? L[Math.floor(rng() * L.length)] : state.p; if (!t) return; const d = dist(f, t) || 1, dx = (t.x - f.x) / d, dy = (t.y - f.y) / d; f.face = dx > 0 ? 1 : -1; bossTele(f, '돌진', 'rush', [{ shape: 'line', x: f.x, y: f.y, dx, dy, len: 680, w: 120 }], { dx, dy, chained: dur < 1 }, dur); },
    pull(f, dt) { for (const x of friends()) { const d = dist(f, x) || 1; if (d < 60 || d > 640 || shelter(f, x) || (x === state.p && x.roll > 0)) continue; const s = tune.geum_pull * dt; move(x, (f.x - x.x) / d * s, (f.y - x.y) / d * s, 14, 'p'); } },
    resolve(R) {
      const f = R.boss, T = f.tele; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); f.act = 0.45; sfx.hit(); state.shake = Math.max(state.shake, 7); bossFx('geumdwaeji', T.kind, T.list);
      if (T.kind === 'rush') { // 곧게 달린다. 금 무더기에 부딪히면 거기서 멈추고, 그 뒤에 선 사람은 다치지 않는다
        const tl = T.list[0], all = friends().filter(x => inTele(tl, x)), got = new Set(); let g = null, n = 0;
        for (; n < tl.len; n += 14) { g = hoards().find(h => Math.hypot(h.x - (f.x + T.dx * 14), (h.y - (f.y + T.dy * 14)) * 1.15) < 82); if (g || blocked(f.x + T.dx * 14, f.y + T.dy * 14, 24, 'geumdwaeji')) break; f.x += T.dx * 14; f.y += T.dy * 14; if (n % 56 === 0) burst(f.x, f.y - 10, '#c8a060', 6, 160); trailFx(f, 'e_dust');
          for (const x of all) if (!got.has(x) && Math.hypot(x.x - f.x, x.y - f.y) < 90) { got.add(x); hurtFriend(x, f.atk, '불', T.chained ? 1.5 : 1.9); } }
        if (g) B.crash(R, g); else f.stun = R.chain > 0 ? 0.25 : 0.8; return;
      }
      const hit = friends().filter(x => T.list.some(tl => inTele(tl, x)) && !(T.kind === 'suck' && shelter(f, x))); for (const x of hit) hurtFriend(x, f.atk, '불', T.kind === 'suck' ? 2.4 : 1.8);
      for (const tl of T.list) burst(tl.cx, tl.cy - 10, '#ffd860', T.kind === 'suck' ? 40 : 14, T.kind === 'suck' ? 400 : 220); if (T.kind === 'suck') f.stun = 1.2;
    },
    down() {
      const R = state.raid, f = R.boss, p = state.p, first = BTIER.first('geumdwaeji'); f.dead = true; f.hp = 0; R.coins = []; sfx.sealed(); sfx.victory(); state.shake = 12; burst(f.x, f.y - 60, '#ffe08a', 80, 460);
      gainXp(Math.round(xpNeed(D().lv) * D().xpF)); p.gold += D().gold; const it = makeGear(p.lv + 2, 3); p.bag.push(it); toast(`금돼지가 삼켰던 ${it.name}! (${EQN()}에서 끼기)`, GEAR.rarity_col[it.r], 5); sfx.rare(); if (first) potAdd(tune.pot_t_boss, 3);
      state.bossWon.geumdwaeji = true; state.lastBoss = 'geumdwaeji'; questAuto(); save(); events.push({ t: 'geumdwaeji_won' }); state.raidWin = 1.6;
    },
    // ---- 그림 ----
    ground(R, t) {
      const f = R.boss; if (f.tele && f.tele.kind === 'suck') { ctx.save(); ctx.strokeStyle = 'rgba(255,224,130,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const r = 620 * (1 - ((t * 0.7 + i / 4) % 1)) + 60; ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * 0.72, 0, 0, TAU); ctx.stroke(); } ctx.restore(); }
      for (const c of R.coins) { const q = brush(c.x, c.y - Math.max(0, Math.sin(Math.min(1, c.t * 2) * Math.PI)) * 60), w = Math.floor(t * 6 + c.x) % 2 * 3; shadowAt(c.x, c.y, 24); q(INK, -12, -21, 24, 21); q('#e8b840', -9, -18, 18, 15); q('#fff0a0', -9 + w, -18, 6, 6); q(INK, -3, -12, 6, 6); }
    },
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'geumdwaeji' ? state.raid : null; for (const g of hoards()) if (near(g.x, g.y)) L.push({ y: g.y + 15, d: () => REGION.drawHoard(g.x, g.y + 15, t, 1) });
      if (!R) return; const f = R.boss; if (!f.dead || state.raidWin) L.push({ y: f.y, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); B.body(f.x, f.y, f.face, t, { act: f.act > 0 || !!f.tele, flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, bare: bare(R), thick: R.thick, dizzy: dizzy(f), walk: f.walk, src: f }); ctx.globalAlpha = 1; } });
    },
    /** 새 그림: 금빛 털이 갑옷이다. 두꺼울수록 금빛이 많이 반짝이고, 벗겨지면 맨살이 된다. o.hue: 그믐 금돼지의 갑옷 빛깔 (NIGHT.HUE) */
    pic(x, y, face, t, o) {
      const f = o.src, q = brush(x, y, face < 0), N = MOTION.set(o.bare ? 'geumdwaeji_bare' : 'geumdwaeji_dizzy').idles, mv = f && walking(f); let sp, dy = 0;
      if (o.bare) { sp = f && f.act > 0 ? N[3] : f && f.tele ? N[2] : o.dizzy ? N[Math.floor(t * 1.5) % 2] : mv ? N[3] : N[Math.floor(t * 1.5) % 4]; if (mv && !(f.act > 0)) dy = -Math.abs(Math.round(Math.sin((o.walk || 0) * 1.6) * 3)) * 2; } // 벗겨진 채 걷는 그림은 없어서 들썩인다
      else sp = o.dizzy ? N[Math.floor(t * 3) % 4] : MOTION.pose('geumdwaeji', f, t, o.act);
      if (o.hue && !o.bare) sp = MOTION.dyed(sp, o.hue.n, o.hue.c);
      MOTION.boss('geumdwaeji', x, y, face, t, { sp, dy, flash: o.flash });
      if (!o.bare && !o.hue) { const n = Math.round(2 + (o.thick || 0) * 6); for (let i = 0; i < n; i++) { const u = (t * 0.8 + i * 0.37) % 1; if (u > 0.45) continue; const a = -84 + i * 53 % 132, b = -60 - i * 37 % 105, r = u < 0.15 || u > 0.3 ? 3 : 6; q('#fff6c8', a - r, b, r * 2 + 3, 3); q('#fff6c8', a, b - r, 3, r * 2 + 3); } }
      if (o.dizzy) for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; q('#ffe48a', 48 + Math.round(Math.cos(a) * 14) * 3, -222 + Math.round(Math.sin(a) * 4) * 3, 9, 9); }
    },
    body(x, y, face, t, o) { // 금돼지: 집채만 한 멧돼지. 갑옷이 두꺼울수록 금판이 많다
      if (MOTION.has('geumdwaeji')) { B.pic(x, y, face, t, o); return; }
      const run = o.walk ? Math.floor(o.walk) % 2 * 6 : 0, by = o.dizzy ? 6 : Math.round(Math.sin(t * 2.6) * 1.4) * 3; shadowAt(x, y, 210); const f = brush(x, y, face < 0), g = brush(x, y + by, face < 0), [c0, c1, c2] = o.bare ? ['#7a4a40', '#a86a58', '#cc907a'] : ['#6a4a1c', '#94682a', '#bc8c3c'];
      for (const [a, s] of [[-75, run], [-45, 6 - run], [30, 6 - run], [60, run]]) { f(INK, a - 3, -45 + s / 2, 30, 45 - s); f(c0, a, -42 + s / 2, 24, 36 - s); f('#2a1c14', a, -9 - s, 24, 6); } // 다리와 발굽
      g(INK, -111, -90, 21, 9); g(c1, -108, -87, 15, 3); g(INK, -117, -105, 9, 21); // 꼬리
      g(INK, -96, -123, 171, 93); g(c0, -93, -120, 165, 87); g(c1, -93, -120, 165, 54); g(c2, -84, -120, 141, 15); // 몸통
      for (let i = 0; i < 9; i++) g(INK, -78 + i * 15, -132 - i % 2 * 6, 9, 15); // 등의 털
      if (!o.bare) { const n = Math.round(2 + o.thick * 6); for (let i = 0; i < n; i++) { const a = -87 + (i % 4) * 39, b = -111 + Math.floor(i / 4) * 36; g(INK, a, b, 39, 33); g('#d8a030', a + 3, b + 3, 33, 27); g('#ffe48a', a + 3, b + 3, 33, 6); g('#fffbe0', a + 6, b + 6, 9, 3); } }
      const m = o.act ? 9 : 0; g(INK, 51, -129, 84, 84); g(c1, 54, -126, 78, 78); g(c2, 54, -126, 78, 12); g(INK, 57, -153, 24, 30); g(c1, 60, -150, 18, 27); g('#e0a090', 66, -144, 6, 15); g(INK, 96, -150, 24, 27); g(c1, 99, -147, 18, 24); // 머리와 귀
      g(INK, 117, -102, 39, 42); g('#d89a80', 120, -99, 33, 36); g(INK, 126, -87, 6, 12); g(INK, 141, -87, 6, 12); g(INK, 84, -57 + m, 54, 12); g('#5a2420', 87, -57 + m, 48, 6); // 코와 입
      for (const a of [90, 126]) { g(INK, a - 3, -84, 15, 33); g('#fff8e4', a, -81, 9, 27); g('#fff8e4', a + 3, -90, 6, 12); } // 엄니
      if (o.dizzy) { g(INK, 87, -105, 15, 3); g(INK, 93, -111, 3, 15); for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; g('#ffe48a', 84 + Math.round(Math.cos(a) * 14) * 3, -174 + Math.round(Math.sin(a) * 4) * 3, 9, 9); } } else { g('#ffe08a', 84, -108, 18, 9); g('#c8281a', 93, -108, 6, 9); }
      if (o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45; g('#ffffff', -93, -126, 228, 90); ctx.restore(); }
    },
    hud(R) { const f = R.boss, s = bare(R) ? ` · 갑옷이 벗겨졌다! ${Math.ceil(R.bare)}초` : dizzy(f) ? B.behind(f) ? ` · 멍하다! 다가가 ${KEYN()}` : ' · 멍하다! 등 뒤로 가세요' : ` · 갑옷 ${Math.round(R.thick * 100)}%${R.coins.length ? ' · 엽전을 먼저 주우세요' : ' · 금 무더기로 꾀세요'}`;
      textO(`금돼지${s}`, 516, 594, 17, bare(R) || dizzy(f) ? UI.gold : '#ffd0a0', 'left', true); text('약점: 물', 1048, 594, 13, TYPE_COL['물'], 'right'); },
    pose(x, y, t) { B.body(x, y, -1, t, { act: Math.floor(t) % 2, thick: 1 }); },
    result: { title: '금돼지를 물리쳤다!' },
  };
  (window.BOSSX = window.BOSSX || {}).geumdwaeji = B;
})();
