// PROTOTYPE - NOT FOR PRODUCTION
// 우물골의 보스 지귀: 탑 앞에서 잠들었다가 가슴에서 불이 난 사람 (WELL-DEV-001). 그림은 임시로 코드로 그린다.
// 불옷을 두르고 있으면 칼이 잘 들지 않는다. 탑 터의 우물에서 물을 길어 끼얹으면 불옷이 벗겨지고 잠시 더 아프다.
//   1단계 불옷 · 2단계 탑돌이 불 고리(끊긴 곳으로 지나가거나 구른다) · 3단계 타는 가슴(우물이 하나씩 마른다)
// 불옷이 다시 붙은 직후에는 불길이 거세 물이 김으로 날아간다: 피하다가 잦아들 때 끼얹는다. 물이 없어도 이길 수는 있다. index.html이 BOSSX.jigwi의 함수들을 부른다. 수치는 config.js의 jig_ 줄들
(() => {
  const ZONE = '불탄 탑 터', D = () => REGION.BOSS, INNER = 70;
  const at = o => ({ x: (o[0] + 0.5) * TS, y: (o[1] + 1) * TS }), wells = () => REGION.LAIR_WELLS.map((o, i) => ({ i, ...at(o) })), mid = () => ({ x: D().at[0] * TS, y: D().at[1] * TS });
  const brush = (x, y, flip) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + (flip ? -a - w : a), y + b, w, h); }; };
  const cd = v => v * (0.85 + rng() * 0.3), robed = R => !(R.bare > 0), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
  const clampIn = f => { const L = REGION.LAIR; f.x = Math.max((L.x0 + 2) * TS, Math.min((L.x1 - 1) * TS, f.x)); f.y = Math.max((L.y0 + 2.6) * TS, Math.min((L.y1 - 1) * TS, f.y)); };

  const B = {
    zone: ZONE, music: 'raidTiger', top: 150, sealH: 180,
    phases: ['', '지귀가 탑을 돈다! 불 고리의 끊긴 곳으로 지나가세요', '지귀의 가슴이 타오른다! 우물이 하나씩 마른다'],
    canStart: () => REGION.id === 'palace' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), m = mid();
      const f = { side: 'enemy', boss: true, kind: 'jigwi', x: m.x, y: m.y, hp: tune.jig_hp, hpMax: tune.jig_hp, ghost: tune.jig_hp, atk: tune.jig_atk, def: 16, type: D().type,
        phase: 1, face: 1, hurt: 0, act: 0, t: 0, walk: 0, claw: 1.6, ball: 3, dash: 6, ring: 1.5, pulse: 3, tele: null, target: null, retarget: 0, stun: 0, dead: false };
      state.raid = { boss: f, kind: 'jigwi', bots: [tank, heal], t: 0, bare: 0, flare: 0, rings: [], fires: [], dry: [false, false, false], dryT: tune.jig_dry, fireT: 0, told: 0 }; // bare: 불옷이 벗겨져 있는 남은 초, flare: 불길이 거세 물이 안 듣는 남은 초
      REGION.water.S().n = tune.jar_max; sfx.bossIntro(); state.shake = 8; toast(`지귀가 깨어났다! 불옷에는 칼이 안 든다 · 곁에서 ${KEYRO()} 물을 끼얹으세요`, UI.red, 4.5);
      addChat(tank.name, '탑 터 우물 셋에서 물을 길을 수 있어요!', UI.text); addChat(heal.name, '물을 맞으면 불옷이 벗겨져요~', UI.text); events.push({ t: 'jigwi_start' });
    },
    phase(f, n) { const R = state.raid; if (n === 2) f.ring = 1; else { f.ring = 4; f.pulse = 1.5; R.dryT = tune.jig_dry; } },
    use() {
      const R = state.raid, p = state.p, s = REGION.water.S(), f = R.boss; if (f.dead) return null; const g = wells().find(g => Math.hypot(p.x - g.x, p.y - g.y) < 92);
      if (g && s.n < tune.jar_max) return R.dry[g.i] ? { label: '마른 우물', fn: () => toast('이 우물은 말랐다 · 다른 우물로 가세요', UI.dim, 1.5) } : { label: '물 긷기', fn: REGION.water.fill };
      if (s.n > 0 && ((dist(f, p) < tune.jar_r + 50 && !(R.flare > 0) && robed(R)) || R.fires.some(o => dist(o, p) < tune.jar_r))) return { label: '물 끼얹기', fn: () => B.pour(R) };
      return null;
    },
    pour(R) {
      const p = state.p, f = R.boss; REGION.water.pour(); R.fires = R.fires.filter(o => { const near = dist(o, p) < tune.jar_r + 20; if (near) burst(o.x, o.y - 16, '#d8e8f4', 6, 90); return !near; });
      if (dist(f, p) > tune.jar_r + 60 || !robed(R)) return;
      if (R.flare > 0) { pop(f.x, f.y - 160, '물이 김으로 날아갔다', '#c8d0d8', 18); return; }
      R.bare = tune.jig_bare; burst(f.x, f.y - 60, '#d8f0ff', 40, 320); state.fx.push({ k: 'ring', x: f.x, y: f.y - 30, r: 170, col: [190, 230, 255], t: 0, life: 0.6 });
      if (f.roarT > 0) return; f.stun = tune.jig_stun; f.tele = null; state.tele = state.tele.filter(t => !t.fox); state.shake = 9; sfx.broke(); pop(f.x, f.y - 160, '불옷이 벗겨졌다!', '#9ce0ff', 26);
    },
    hit(e, att) { const R = state.raid, r = robed(R); if (r && att === state.p && !(state.t - R.told < 1.2)) { R.told = state.t; pop(e.x, e.y - 150, '불옷', '#ff9a60', 18); } return r ? tune.jig_guard : e.stun > 0 ? tune.jig_soaked : tune.jig_open; },
    drop(R, x, y) { if (R.fires.length >= 10) R.fires.shift(); R.fires.push({ x, y, t: 0 }); },
    update(R, dt) {
      const f = R.boss, p = state.p, m = mid(); f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      if (R.bare > 0 && (R.bare -= dt) <= 0) { R.bare = 0; R.flare = tune.jig_flare; sfx.fire(); burst(f.x, f.y - 60, '#ff9a40', 30, 260); pop(f.x, f.y - 160, '불옷이 다시 붙었다', '#ff9a60', 20); }
      R.flare = Math.max(0, R.flare - dt);
      for (const o of R.fires) o.t += dt; R.fires = R.fires.filter(o => o.t < tune.jig_fire_time); if ((R.fireT -= dt) <= 0) { R.fireT = 0.6; for (const x of friends()) if (R.fires.some(o => Math.abs(o.x - x.x) < 34 && Math.abs(o.y - x.y) < 26)) hurtFriend(x, f.atk, '불', tune.jig_fire_mult); }
      for (const g of R.rings) { const r0 = g.r; g.r += tune.jig_ring_v * dt; g.a = turn(g.a + g.v * dt); // 불 고리: 지나가는 순간 끊긴 곳에 있지 않으면 덴다
        for (const x of friends()) { const d = Math.hypot(x.x - m.x, (x.y - m.y) * 1.25); if (d < r0 - 14 || d > g.r + 14 || g.hit.has(x)) continue; if (Math.abs(turn(Math.atan2((x.y - m.y) * 1.25, x.x - m.x) - g.a)) < g.gap) continue; if (x === p && (p.roll > 0 || p.inv > 0)) continue; g.hit.add(x); hurtFriend(x, f.atk, '불', tune.jig_ring_mult); } }
      R.rings = R.rings.filter(g => g.r < 760);
      if (f.phase >= 3 && R.dry.filter(v => !v).length > 0 && (R.dryT -= dt) <= 0) { R.dryT = tune.jig_dry; const L = wells().filter(w => !R.dry[w.i]).sort((a, b) => dist(b, p) - dist(a, p)), w = L[0]; R.dry[w.i] = true; sfx.broke(); burst(w.x, w.y - 40, '#c8d0d8', 30, 240); toast(L.length > 1 ? `우물 하나가 말랐다 · 남은 우물 ${L.length - 1}` : '마지막 우물까지 말랐다!', '#ffb070', 3); }
      if (bossRoaring(f, dt)) return;
      if (f.stun > 0) { f.stun -= dt; return; }
      if (f.run) { const q = f.run; q.t += dt; const k = Math.min(1, q.t / 0.42), x0 = f.x, y0 = f.y; f.x = q.x + (q.x2 - q.x) * k; f.y = q.y + (q.y2 - q.y) * k; q.gone += Math.hypot(f.x - x0, f.y - y0); if (q.gone > 95) { q.gone = 0; B.drop(R, f.x, f.y); } if (k >= 1) f.run = null; return; }
      if (f.tele) { f.tele.t += dt; if (f.tele.t >= f.tele.dur) B.resolve(R); return; }
      f.retarget -= dt; if (f.retarget <= 0 || !f.target || f.target.hp <= 0 || f.target.dead || f.target.down) { f.retarget = 2.5; const tank = R.bots[0], fr = friends().filter(x => x !== tank); f.target = !p.dead && rng() < 0.5 ? p : tank.hp > 0 && rng() < tune.tank_taunt ? tank : fr.length ? fr[Math.floor(rng() * fr.length)] : tank; }
      const tg = f.target; if (!tg) return; const d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d; f.face = dx > 0 ? 1 : -1; f.claw -= dt; f.ball -= dt; f.dash -= dt; f.ring -= dt; f.pulse -= dt;
      if (f.phase >= 2 && f.ring <= 0) { f.ring = cd(f.phase >= 3 ? tune.jig_ring_cd * 1.4 : tune.jig_ring_cd); bossTele(f, '탑돌이 불 고리', 'ring', [{ shape: 'circle', cx: m.x, cy: m.y, r: INNER }], {}, 1.2); return; }
      if (f.phase >= 3 && f.pulse <= 0) { f.pulse = cd(tune.jig_pulse_cd); bossTele(f, '타는 가슴', 'heart', [{ shape: 'circle', cx: f.x, cy: f.y, r: 215 }], {}, 1.35); return; }
      if (d < 150 && f.claw <= 0) { f.claw = cd(tune.jig_claw_cd); bossTele(f, '불손', 'claw', [{ shape: 'front', cx: f.x + dx * 85, cy: f.y + dy * 70, r: 115 }], {}, 0.85); return; }
      if (f.dash <= 0) { f.dash = cd(tune.jig_dash_cd); bossTele(f, '불길 달리기', 'dash', [{ shape: 'line', x: f.x, y: f.y, dx, dy, len: 460, w: 92 }], {}, 1); return; }
      if (f.ball <= 0) { f.ball = cd(tune.jig_ball_cd); const fr = friends(), L = [tg, ...fr.filter(x => x !== tg)].slice(0, f.phase + 1).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 78 })); bossTele(f, '그리움의 불덩이', 'ball', L, {}, 1.1); return; }
      if (d > 85) { const v = tune.jig_speed * (f.phase >= 3 ? 1.2 : 1) * (robed(R) ? 1 : 0.7) * dt; f.x += dx * v; f.y += dy * v; clampIn(f); f.walk += dt * 8; }
    },
    resolve(R) {
      const f = R.boss, T = f.tele; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); f.act = 0.45; sfx.hit(); state.shake = Math.max(state.shake, T.kind === 'heart' ? 11 : 6); bossFx('jigwi', T.kind, T.list);
      if (T.kind === 'ring') { sfx.fire(); const p = state.p, m = mid(), a = Math.atan2((p.y - m.y) * 1.25, p.x - m.x), s = rng() < 0.5 ? -1 : 1; for (let i = 0; i < (f.phase >= 3 ? 1 : 2); i++) R.rings.push({ r: INNER - 40 - i * tune.jig_ring_v * 1.5, a: turn(a + s * (0.7 + rng() * 0.8 + i * 0.9)), v: s * 0.12, gap: tune.jig_gap, hit: new Set() }); return; } // 끊긴 곳은 사냥꾼 옆쪽에 난다
      for (const x of friends().filter(x => T.list.some(tl => inTele(tl, x)))) hurtFriend(x, f.atk, '불', { claw: 1.5, ball: 1.35, dash: 1.7, heart: 1.8 }[T.kind]);
      if (T.kind === 'ball') for (const tl of T.list) B.drop(R, tl.cx, tl.cy);
      if (T.kind === 'dash') { const l = T.list[0], e = { x: l.x + l.dx * l.len, y: l.y + l.dy * l.len }; clampIn(e); f.run = { x: f.x, y: f.y, x2: e.x, y2: e.y, t: 0, gone: 0 }; }
    },
    down() {
      const R = state.raid, f = R.boss, p = state.p, first = BTIER.first('jigwi'); f.dead = true; f.hp = 0; f.run = null; R.rings = []; R.fires = []; sfx.sealed(); sfx.victory(); state.shake = 12; burst(f.x, f.y - 60, '#ffe0a0', 80, 460);
      gainXp(Math.round(xpNeed(D().lv) * D().xpF)); p.gold += D().gold; const it = makeGear(p.lv + 2, 3); p.bag.push(it); toast(`${!state.bossWon.jigwi ? '금팔찌를 돌려주자 지귀가 웃었다' : '지귀가 다시 잠들었다'} · 재 속에서 ${it.name}! (${EQN()}에서 끼기)`, GEAR.rarity_col[it.r], 5.5); sfx.rare(); if (first) { potAdd(tune.pot_t_boss, 3); giveGrowth({ ember: 1 }, '불이 된 사람'); }
      state.bossWon.jigwi = true; state.lastBoss = 'jigwi'; questAuto(); save(); events.push({ t: 'jigwi_won' }); state.raidWin = 1.6;
    },
    // ---- 그림 ----
    ground(R, t) { if (!R || !R.rings) return; const m = mid(); for (const g of R.rings) if (g.r > 20) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ff7a30'; ctx.lineWidth = 26; ctx.beginPath(); ctx.ellipse(m.x, m.y, g.r, g.r / 1.25, 0, g.a + g.gap, g.a + Math.PI * 2 - g.gap); ctx.stroke(); ctx.restore(); } },
    well(w, t, dry) { if (!dry) return; const q = brush(w.x, w.y); q('#2a2422', -21, -27, 42, 9); for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = 0.5 * (1 - k); q('#c8c0b8', -12 + i * 9, -30 - Math.round(k * 18) * 3, 9, 9); } ctx.globalAlpha = 1; },
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'jigwi' ? state.raid : null; if (BROOM.spr('jigwi-well-off') && zoneAt(state.p.x, state.p.y) === ZONE) for (const w of wells()) if (near(w.x, w.y)) L.push({ y: w.y + 1, d: () => BROOM.dev('jigwi-well', !!R && !!R.dry[w.i], w.x, w.y + 6, { glow: false }) }); // 우물 새 그림 (BOSS-ROOM-001)
      if (!R) return; const f = R.boss, m = mid();
      for (const w of wells()) if (R.dry[w.i] && near(w.x, w.y)) L.push({ y: w.y + 2, d: () => B.well(w, t, true) });
      for (const o of R.fires) L.push({ y: o.y, d: () => REGIONS.palace.water.flame(o.x, o.y, t, tune.jig_fire_time - o.t < 1.2 ? 0.3 : 0.5, o.x) });
      for (const g of R.rings) if (g.r > 20) { const n = Math.ceil(g.r * 5.6 / 46); for (let i = 0; i < n; i++) { const a = g.a + g.gap + (i + 0.5) / n * (Math.PI * 2 - g.gap * 2), x = m.x + Math.cos(a) * g.r, y = m.y + Math.sin(a) * g.r / 1.25; if (near(x, y) && zoneAt(x, y) === ZONE) L.push({ y, d: () => REGIONS.palace.water.flame(x, y, t, 0.62, i) }); } }
      if (!f.dead || state.raidWin) L.push({ y: f.y + 4, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); B.body(f.x, f.y, f.face, t, { robe: robed(R) && !f.dead, flare: R.flare > 0, act: f.act > 0 || !!f.tele, walk: f.walk, flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, heart: f.phase >= 3 && !f.dead, stun: f.stun > 0, calm: f.dead, src: f }); ctx.globalAlpha = 1; } });
    },
    body(x, y, face, t, o) { // 지귀: 봉두난발의 여윈 사내. 불옷이 벗겨지면 그을린 베옷과 빛나는 가슴이 드러난다
      const nk = o.robe ? 'jigwi_robe' : 'jigwi_bare';
      if (MOTION.has(nk)) { const N = MOTION.set(nk), flame = REGIONS.palace.water.flame; if (o.robe && o.flare) { flame(x - 45, y - 6, t, 1.9, 1); flame(x + 45, y - 6, t, 1.8, 4); }
        MOTION.boss(nk, x, y, face, t, { ...o, sp: o.calm ? N.acts[1] : o.stun ? N.acts[0] : null });
        if (o.heart) { const r = 54 + Math.round(Math.sin(t * 9) * 4) * 3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.7; ctx.drawImage(glowSpr(255, 180, 70), x + (face < 0 ? -1 : 1) * 12 - r, y - 126 - r, r * 2, r * 2); ctx.restore(); } return; }
      shadowAt(x, y, 84); const s = Math.round(Math.sin((o.walk || 0)) * 2) * 3, b = o.stun ? 9 : Math.round(Math.sin(t * 2.4)) * 3, q = brush(x, y + 3, face < 0), arm = o.act ? -24 : 0;
      if (o.robe) { const flame = REGIONS.palace.water.flame; flame(x - 24, y - 6, t, o.flare ? 1.9 : 1.25, 1); flame(x + 24, y - 6, t, o.flare ? 1.8 : 1.2, 4); }
      for (const [a, k] of [[-18, s], [6, -s]]) { q(INK, a - 3, -36, 18, 39); q('#3a2c2c', a, -36, 12, 33 - Math.max(0, k)); q('#7a5444', a, -6 - Math.max(0, k), 15, 6); }
      q(INK, -30, -99 + b, 60, 69); q(o.robe ? '#a83a1c' : '#5a4a48', -27, -96 + b, 54, 63); q(o.robe ? '#e8662a' : '#7a6864', -27, -96 + b, 36, 63); q(o.robe ? '#ffb648' : '#9a8880', -27, -96 + b, 9, 57); q(INK, -27, -57 + b, 54, 6); q('#2a2020', -21, -39 + b, 12, 9); q('#2a2020', 6, -42 + b, 15, 12);
      const h = Math.floor(t * (o.heart ? 6 : 2.4)) % 2; q(o.calm ? '#ffe9a0' : '#7a1808', -9, -87 + b, 21, 21); q(o.calm ? '#fff8d8' : h ? '#ffd060' : '#ff7a30', -6, -84 + b, 15, 15); if (o.heart) q('#fff6c8', -3, -81 + b, 9, 9); // 타는 가슴
      q(INK, 24, -93 + b + arm, 21, 54); q('#b8806a', 27, -90 + b + arm, 15, 48); q('#8a5a4a', 36, -90 + b + arm, 6, 48); q(INK, -45, -90 + b, 18, 51); q('#8a5a4a', -42, -87 + b, 12, 45); if (o.act) { q('#ff8a30', 24, -57 + b + arm, 24, 18); q('#ffe070', 30, -54 + b + arm, 12, 9); }
      q(INK, -24, -144 + b, 54, 51); q('#c8947c', -21, -141 + b, 48, 45); q('#a06c5a', -21, -141 + b, 12, 45); q(INK, 0, -123 + b, 9, 9); q(INK, 18, -123 + b, 9, 9); if (!o.stun && !o.calm) { q('#ffe45a', 3, -120 + b, 3, 6); q('#ffe45a', 21, -120 + b, 3, 6); } q('#9ce0ff', 3, -114 + b, 3, o.calm ? 0 : 9 + h * 3); q(INK, 9, -105 + b, 12, 3); // 얼굴과 눈물
      q(INK, -36, -159 + b, 69, 24); q(o.robe ? '#6a2414' : '#241c22', -33, -156 + b, 63, 18); q(INK, -39, -147 + b, 21, 60); q(o.robe ? '#6a2414' : '#241c22', -36, -147 + b, 15, 54); for (let i = 0; i < 5; i++) q(o.robe ? '#ff9a40' : '#4a3c46', -30 + i * 12, -162 + b - (i + Math.floor(t * 8)) % 3 * (o.robe ? 6 : 0), 6, 9); // 머리
      if (o.robe) { ctx.globalAlpha = 0.75; REGIONS.palace.water.flame(x, y + 3, t + 0.3, 0.9, 2); ctx.globalAlpha = 1; } if (o.calm) { q('#ffd860', 21, -48, 21, 6); q('#fff0a0', 21, -48, 9, 3); }
      if (o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45; q('#ffffff', -27, -141, 54, 105); ctx.restore(); }
    },
    over(R, t) { const s = REGION.water.S(); if (R.boss.dead) return; for (const w of wells()) if (!R.dry[w.i]) { const on = s.n < 1 && Math.floor(t * 3) % 2; if (on || dist(w, state.p) < 420) textO(on ? '▼ 물' : '우물', w.x, w.y - 92, on ? 20 : 15, '#9ce0ff', 'center', true); } const f = R.boss; if (!robed(R)) bar(f.x - 45, f.y - (MOTION.has('jigwi_bare') ? 218 : 182), 90, 7, R.bare / tune.jig_bare, null, '#6ac0f8'); },
    hud(R) { const f = R.boss, s = REGION.water.S(), n = R.dry.filter(v => !v).length, jar = `물동이 ${s.n}/${tune.jar_max}`; textO(`지귀 · ${!robed(R) ? `불옷이 벗겨졌다! ${Math.ceil(R.bare)}초` : R.flare > 0 ? `불길이 거세다! 피하세요 ${Math.ceil(R.flare)}초` : s.n ? '곁에서 물을 끼얹으세요' : n ? '우물에서 물을 길으세요' : '물이 없다 · 버티며 치세요'} · ${jar}`, 516, 594, 17, !robed(R) ? UI.gold : '#ffc890', 'left', true); text('약점: 물', 1048, 594, 13, TYPE_COL['물'], 'right'); },
    pose(x, y, t) { B.body(x, y + 30, -1, t, { robe: Math.floor(t / 2) % 2 === 0, act: Math.floor(t) % 2 }); },
    result: { title: '지귀를 잠재웠다!' },
  };
  (window.BOSSX = window.BOSSX || {}).jigwi = B;
})();
