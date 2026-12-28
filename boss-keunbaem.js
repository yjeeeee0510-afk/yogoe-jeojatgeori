// PROTOTYPE - NOT FOR PRODUCTION
// 바람섬의 보스 큰 뱀: 바람구멍을 틀어막고 똬리를 튼 늙은 뱀 (ISLE-DEV-001). 그림은 임시로 코드로 그린다.
// 머리가 나와 있을 때만 칠 수 있다. 머리가 나올 구멍에서는 눈빛이 먼저 샌다.
//   1단계 구멍 넷을 옮겨 다님 · 2단계 몸통이 굴을 반으로 나눔(비늘 벗겨진 곳을 때리면 열림) · 3단계 독안개와 바람구멍(확인으로 열면 안개가 걷히고 뱀이 약해짐)
// index.html이 BOSSX.keunbaem의 함수들을 부른다. state·tune 같은 것은 모두 index.html의 것이다.
(() => {
  const ZONE = '큰 뱀의 굴', TOP = 150, D = () => REGION.BOSS, HALF = 36;
  const at = ([x, y], i) => ({ i, x: (x + 0.5) * TS, y: (y + 0.5) * TS });
  const holes = () => REGION.LAIR_GATES.map(at), vents = () => REGION.LAIR_VENTS.map(at);
  const midX = () => (REGION.LAIR.x0 + REGION.LAIR.x1 + 1) / 2 * TS, top = () => (REGION.LAIR.y0 + 1) * TS, bottom = () => REGION.LAIR.y1 * TS;
  const brush = (x, y, flip) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + (flip ? -a - w : a), y + b, w, h); }; };
  const cd = v => v * (0.85 + rng() * 0.3), weak = R => R.weak > 0, stay = f => [tune.baem_stay1, tune.baem_stay2, tune.baem_stay3][f.phase - 1];
  const eyes = R => R.boss.under > 0 && R.boss.under < tune.baem_peek + tune.baem_glow; // 눈빛이 새는 동안

  const B = {
    zone: ZONE, music: 'raidTiger', top: TOP, sealH: 210,
    phases: ['', '큰 뱀이 몸통으로 굴을 가로막는다! 비늘이 벗겨진 곳을 때리세요', '큰 뱀이 독안개를 내뿜는다! 막힌 바람구멍을 열어 바람을 들이세요'],
    canStart: () => REGION.id === 'baram' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), h = holes()[0];
      const f = { side: 'enemy', boss: true, kind: 'keunbaem', x: h.x, y: h.y, hp: tune.baem_hp, hpMax: tune.baem_hp, ghost: tune.baem_hp, atk: tune.baem_atk, def: 12, type: D().type,
        phase: 1, face: 1, hurt: 0, act: 0, t: 0, walk: 0, bite: 1, spit: 2.5, tail: 5, tele: null, target: null, retarget: 0, under: tune.baem_peek + tune.baem_glow + 0.5, stay: 0, dead: false };
      state.raid = { boss: f, kind: 'keunbaem', bots: [tank, heal], t: 0, hole: 0, peek: false, wall: null, wallCd: 0, fog: 0, fogK: 0, fogTick: 1, weak: 0, rest: [0, 0], told: false }; // fog: 독안개 0~1, weak: 뱀이 약해져 있는 남은 초, rest: 바람구멍이 다시 막혀 있는 초
      sfx.bossIntro(); state.shake = 8; toast('굴이 울린다! 눈빛이 새는 구멍에서 머리가 나와요', UI.red, 4);
      addChat(tank.name, '머리가 나와 있을 때만 칠 수 있어요!', UI.text); addChat(heal.name, '눈빛이 새는 구멍에서는 한 걸음 물러나세요~', UI.text); events.push({ t: 'keunbaem_start' });
    },
    phase(f, n) { const R = state.raid; if (n === 2) R.wallCd = 0.5; else { R.wall = null; R.fog = tune.baem_fog_hurt * 0.6; } },
    solid(x, y) { const w = state.raid.wall; return !!w && Math.abs(x - midX()) < HALF && y > top() - TS && y < bottom() + TS && !(w.open && Math.abs(y - w.y) < 78); },
    foes: R => R.wall && !R.wall.open ? [R.wall.part] : [], // 비늘이 벗겨진 곳
    use() {
      const R = state.raid, p = state.p; if (R.boss.dead || R.boss.phase < 3) return null; const g = vents().find(g => Math.hypot(p.x - g.x, p.y - g.y) < 100); if (!g) return null;
      if (R.rest[g.i] > 0) return { label: `바람이 모이는 중 (${Math.ceil(R.rest[g.i])}초)`, fn: () => toast('다른 바람구멍으로 가 보세요', UI.dim, 1.5) };
      return { label: '바람구멍 열기', fn: () => { R.fog = 0; R.weak = tune.baem_weak_time; R.rest[g.i] = tune.baem_rest; state.shake = 8; sfx.wave(); sfx.sealed(); burst(g.x, g.y - 20, '#d8f4ff', 50, 420);
        state.fx.push({ k: 'ring', x: g.x, y: g.y - 20, r: 520, col: [200, 240, 255], t: 0, life: 0.9 }); toast('바람이 안개를 걷었다! 큰 뱀이 잠시 약해졌다', UI.gold, 3); } };
    },
    // 맞을 때: 돌려주는 값은 피해 배율. 0이면 피해 없음
    hit(e, att) {
      const R = state.raid; if (!e.part) return weak(R) ? tune.baem_weak : 1;
      const w = R.wall; if (!w || w.open || att !== state.p || state.t - w.last < 0.12) return 0;
      w.last = state.t; w.hits++; e.hurt = 0.2; sfx.strong(); burst(e.x, e.y - 30, '#ffd0a0', 14, 240); pop(e.x, e.y - 90, `${w.hits}/${tune.baem_bald_hits}`, UI.gold, 24);
      if (w.hits >= tune.baem_bald_hits) { w.open = true; w.left = tune.baem_open_time; state.shake = 10; sfx.broke(); burst(e.x, e.y - 30, '#a8d880', 40, 380); pop(e.x, e.y - 120, '길이 열렸다!', UI.gold, 28); }
      return 0;
    },
    /** 다음에 나올 구멍. 몸통이 막고 있으면 사냥꾼의 건너편에서 나온다 */
    next(R) { const p = state.p, L = holes().filter(h => h.i !== R.hole), far = R.wall && !R.wall.open ? L.filter(h => (h.x < midX()) !== (p.x < midX())) : []; const P = far.length ? far : L; return P[Math.floor(rng() * P.length)]; },
    dive(R) { const f = R.boss; f.under = [tune.baem_gap1, tune.baem_gap2, tune.baem_gap3][f.phase - 1] + tune.baem_peek + tune.baem_glow; R.peek = false; f.act = 0; burst(f.x, f.y - 20, '#8a7a5a', 20, 240); sfx.broke(); const h = B.next(R); R.hole = h.i; },
    update(R, dt) {
      const f = R.boss, p = state.p; f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      R.weak = Math.max(0, R.weak - dt); R.rest = R.rest.map(v => Math.max(0, v - dt)); R.fogK += (R.fog - R.fogK) * Math.min(1, dt * 3);
      if (R.wall) { const w = R.wall; w.t += dt; w.left -= dt; w.part.hurt = Math.max(0, w.part.hurt - dt); if (w.left <= 0) { R.wall = null; R.wallCd = cd(tune.baem_wall_cd); burst(midX(), w.y, '#8a7a5a', 24, 260); } }
      const rise = f.phase >= 3 ? weak(R) ? 0 : tune.baem_fog3 : R.wall && !R.wall.open ? tune.baem_fog2 : -0.2; R.fog = Math.max(0, Math.min(1, R.fog + rise * dt));
      if (R.fog >= tune.baem_fog_hurt) { if ((R.fogTick -= dt) <= 0) { R.fogTick = 1; for (const x of friends()) hurtFriend(x, f.atk, '나무', tune.baem_fog_mult * R.fog);
        if (!R.told && f.phase >= 3) { R.told = true; toast(`안개가 짙다! 굴 가운데 바람구멍에서 ${KEYN()}`, '#c8f0b0', 3); } } } else R.fogTick = Math.min(R.fogTick, 0.5);
      if (bossRoaring(f, dt)) return;
      if (f.under > 0) { // 굴속: 눈빛이 새다가 붉은 자리가 뜨고, 머리가 솟는다
        f.under -= dt; const h = holes()[R.hole];
        if (eyes(R)) { f.x = h.x; f.y = h.y; }
        if (!R.peek && f.under <= tune.baem_peek) { R.peek = true; f.face = p.x > h.x ? 1 : -1; bossTele(f, '머리 내밀기', 'rise', [{ shape: 'circle', cx: h.x, cy: h.y, r: 125 }], {}, tune.baem_peek); }
        if (f.tele) f.tele.t += dt; if (f.under <= 0) { f.under = 0; f.stay = stay(f); f.bite = Math.min(f.bite, 0.8); if (f.tele) B.resolve(R); } return;
      }
      if (f.tele) { f.tele.t += dt; if (f.tele.t >= f.tele.dur) B.resolve(R); return; }
      if ((f.stay -= dt) <= 0) { B.dive(R); return; }
      f.retarget -= dt; if (f.retarget <= 0 || !f.target || f.target.hp <= 0 || f.target.dead || f.target.down) { f.retarget = 2.5; const tank = R.bots[0], fr = friends().filter(x => x !== tank); f.target = !p.dead && rng() < 0.5 ? p : tank.hp > 0 && rng() < tune.tank_taunt ? tank : fr.length ? fr[Math.floor(rng() * fr.length)] : tank; }
      const tg = f.target; if (!tg) return; const d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d; f.face = dx > 0 ? 1 : -1; f.bite -= dt; f.spit -= dt; f.tail -= dt;
      if (f.phase === 2 && !R.wall && (R.wallCd -= dt) <= 0) { bossTele(f, '몸통 가로막기', 'wall', [{ shape: 'line', x: midX(), y: top(), dx: 0, dy: 1, len: bottom() - top(), w: HALF * 2 + 30 }], {}, tune.baem_wall_warn); return; }
      if (d < 230 && f.bite <= 0) { f.bite = cd(tune.baem_bite_cd); bossTele(f, '물어뜯기', 'bite', [{ shape: 'front', cx: f.x + dx * 105, cy: f.y + dy * 85, r: 135 }], {}, 0.9); return; }
      if (f.tail <= 0) { // 다른 구멍에서 꼬리가 나와 길게 쓴다
        f.tail = cd(tune.baem_tail_cd); const h = holes().filter(h => h.i !== R.hole).sort((a, b) => dist(a, tg) - dist(b, tg))[0], q = dist(h, tg) || 1, one = { shape: 'line', x: h.x, y: h.y, dx: (tg.x - h.x) / q, dy: (tg.y - h.y) / q, len: 470, w: 96 };
        bossTele(f, '꼬리 치기', 'tail', [one], {}, 1.15); return; }
      if (f.spit <= 0) { f.spit = cd(tune.baem_spit_cd); const n = f.phase, a0 = Math.atan2(dy, dx), L = []; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.55; L.push({ shape: 'line', x: f.x, y: f.y, dx: Math.cos(a), dy: Math.sin(a), len: 640, w: 74 }); } bossTele(f, '독 뿜기', 'spit', L, {}, 1.1); }
    },
    resolve(R) {
      const f = R.boss, T = f.tele, K = { rise: 1.6, bite: 1.8, tail: 1.6, spit: 1.4, wall: 1.7 }[T.kind]; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); f.act = 0.45; sfx.hit(); state.shake = Math.max(state.shake, T.kind === 'wall' ? 12 : 7); bossFx('keunbaem', T.kind, T.list);
      for (const x of friends().filter(x => T.list.some(tl => inTele(tl, x)))) hurtFriend(x, f.atk, '나무', K);
      if (T.kind === 'rise') burst(f.x, f.y - 20, '#8a7a5a', 30, 320);
      if (T.kind === 'wall') { // 몸통이 굴을 가로지른다. 밑에 있던 사람은 가까운 쪽으로 밀려난다
        const y = (16 + Math.floor(rng() * 9) + 0.5) * TS, m = midX(); R.wall = { t: 0, y, hits: 0, last: 0, open: false, left: tune.baem_wall_time, part: { side: 'enemy', boss: true, part: true, kind: 'keunbaem', x: m, y: y + 6, hp: 1, hpMax: 1, ghost: 1, def: 0, type: null, hurt: 0, phase: 3 } };
        for (const x of [...friends(), ...state.allies, ...R.bots]) if (Math.abs(x.x - m) < HALF + 22) x.x = m + (x.x < m ? -1 : 1) * (HALF + 24);
        toast('몸통이 길을 막았다! 비늘이 벗겨진 분홍 자리를 때리세요', '#ffd0a0', 3); B.dive(R); }
    },
    down() {
      const R = state.raid, f = R.boss, p = state.p, first = BTIER.first('keunbaem'); f.dead = true; f.hp = 0; f.under = 0; R.wall = null; R.fog = 0; R.fogK = 0; sfx.sealed(); sfx.victory(); state.shake = 12; burst(f.x, f.y - 60, '#d8f4a0', 80, 460);
      gainXp(Math.round(xpNeed(D().lv) * D().xpF)); p.gold += D().gold; const it = makeGear(p.lv + 2, 3); p.bag.push(it); toast(`큰 뱀이 품고 있던 ${it.name}! (${EQN()}에서 끼기)`, GEAR.rarity_col[it.r], 5); sfx.rare(); if (first) potAdd(tune.pot_t_boss, 3);
      state.bossWon.keunbaem = true; state.lastBoss = 'keunbaem'; questAuto(); save(); events.push({ t: 'keunbaem_won' }); state.raidWin = 1.6;
    },
    // ---- 그림 ----
    ground() {},
    hole(h, t, glow) { if (BROOM.dev('keunbaem-hole', glow, h.x, h.y + 30, { glow: [200, 240, 90], sh: 0 })) return; const g = brush(h.x, h.y); g('#14101a', -48, -21, 96, 42); g('#14101a', -39, -30, 78, 60); g('#4a4456', -54, -12, 6, 27); g('#4a4456', 48, -12, 6, 27); g('#5e566c', -39, 27, 78, 6); g('#06040a', -36, -18, 72, 36);
      if (glow) { const on = Math.floor(t * 7) % 5 ? 1 : 0.5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8 * on; ctx.drawImage(glowSpr(255, 200, 60), h.x - 105, h.y - 90, 210, 160); ctx.restore(); g('#ffe45a', -24, -9, 15, 12); g('#ffe45a', 9, -9, 15, 12); g('#7a1408', -18, -9, 3, 12); g('#7a1408', 15, -9, 3, 12); } },
    vent(g0, t, on) { if (BROOM.dev('keunbaem-vent', on, g0.x, g0.y + 18, { glow: [200, 240, 255], sh: 0 })) return; const g = brush(g0.x, g0.y); g('#241e2c', -33, -18, 66, 36); g('#0a0810', -27, -12, 54, 24);
      if (on) { for (let i = 0; i < 5; i++) { const k = (t * 1.6 + i / 5) % 1; ctx.globalAlpha = 1 - k; g('#e0f8ff', -24 + i * 11, -12 - Math.round(k * 30) * 3, 3, 18); } ctx.globalAlpha = 1; }
      else for (const [a, b, w, h] of [[-30, -21, 27, 21], [-3, -27, 30, 24], [-18, -3, 24, 18], [9, -3, 21, 18]]) { g(INK, a - 3, b - 3, w + 6, h + 6); g('#6e6676', a, b, w, h); g('#948c9c', a, b, w, 6); } },
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'keunbaem' ? state.raid : null;
      for (const h of holes()) if (near(h.x, h.y)) L.push({ y: h.y - 60, d: () => B.hole(h, t, !!R && !R.boss.dead && h.i === R.hole && eyes(R)) });
      for (const g of vents()) if (near(g.x, g.y)) L.push({ y: g.y - 40, d: () => B.vent(g, t, !!R && R.rest[g.i] > 0 || !!state.bossWon.keunbaem && !R) });
      if (!R) return; const f = R.boss, w = R.wall;
      if (w) { const m = midX(), grow = Math.min(1, w.t * 4), n = Math.ceil((bottom() - top()) / 30 * grow); for (let i = 0; i <= n; i++) { const y = top() + i * 30, bald = !w.open && Math.abs(y - w.y) < 40; if (w.open && Math.abs(y - w.y) < 84) continue; L.push({ y: y + 12, d: () => B.seg(m + Math.round(Math.sin(t * 2 + i * 0.5) * 2) * 3, y, i, bald, w.part.hurt > 0) }); }
        if (!w.open) L.push({ y: w.y + 50, d: () => { if (Math.floor(t * 4) % 2) textO('▼', m, w.y - 92, 22, '#ffd0a0', 'center', true); } }); }
      if (f.tele && f.tele.kind === 'tail') { const T = f.tele.list[0], k = Math.min(1, f.tele.t / f.tele.dur); L.push({ y: T.y, d: () => { const g = brush(T.x, T.y, T.dx < 0); for (let i = 0; i < 6; i++) { const w2 = 36 - i * 5, x = Math.round(Math.sin(t * 6 + i * 0.6) * i) * 3; g(INK, x - w2 / 2 - 3, -18 - i * 18 * k - 3, w2 + 6, 24); g(i % 2 ? '#4c7a3a' : '#3a6230', x - w2 / 2, -18 - i * 18 * k, w2, 18); } } }); }
      if ((!f.dead && !(f.under > 0)) || (f.dead && state.raidWin)) L.push({ y: f.y + 6, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); B.body(f.x, f.y, f.face, t, { act: f.act > 0 || (!!f.tele && f.tele.kind !== 'tail'), flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, weak: weak(R), src: f }); ctx.globalAlpha = 1; } });
    },
    seg(x, y, i, bald, hurt) { const g = brush(x, y); g(INK, -42, -45, 84, 63); g(bald ? '#d88a80' : i % 2 ? '#3a6230' : '#446e36', -39, -42, 78, 57); g(bald ? '#f0b0a0' : i % 2 ? '#5a8c44' : '#669a4c', -30, -42, 60, 18); g(bald ? '#b86a64' : '#2a4a26', -39, 3, 78, 12);
      if (!bald) for (const a of [-27, -3, 21]) { g('#8ab85c', a, -36, 9, 6); g('#2a4a26', a, -18, 9, 6); } else if (hurt) g('#ffffff', -30, -36, 60, 24); },
    body(x, y, face, t, o) { // 큰 뱀: 구멍에서 솟은 굵은 목과 넓적한 머리
      if (MOTION.boss('keunbaem', x, y, face, t, { ...o, tint: o.weak ? '#b8b8d0' : null })) return;
      const sw = Math.round(Math.sin(t * 2) * 3) * 3, m = o.act ? 15 : 3, [c0, c1, c2] = o.weak ? ['#5a5a6a', '#80809a', '#a8a8c0'] : ['#2e5028', '#4c7a3a', '#76a850'], f = brush(x, y, face < 0);
      for (let i = 0; i < 5; i++) { const a = Math.round(sw * i / 15) * 3 + i * 3, b = -18 - i * 21; f(INK, a - 33, b - 6, 66, 33); f(c0, a - 30, b - 3, 60, 27); f(c1, a - 30, b - 3, 42, 27); f('#d8d098', a + 9, b - 3, 18, 27); f('#b0a468', a + 9, b + 15, 18, 6); f(c2, a - 24, b, 12, 9); } // 목과 배 비늘
      const h = brush(x + (Math.round(sw / 3) * 3 + 15) * face, y - 120, face < 0);
      h(INK, -48, -33, 114, 57); h(INK, -36, -42, 78, 12); h(c0, -45, -30, 108, 51); h(c1, -45, -30, 108, 33); h(c2, -33, -39, 72, 12); h(c2, 30, -30, 30, 9); // 머리
      h(INK, 0, 9, 69, 9 + m); h('#8a2030', 6, 12, 60, 3 + m); for (const a of [42, 57]) { h(INK, a - 3, 9, 12, 18); h('#fff8e4', a, 9, 6, 15); } h(c0, 0, 15 + m, 60, 12); h(INK, 0, 27 + m, 60, 3); // 입과 송곳니
      if (o.act || Math.floor(t * 2) % 3 === 0) { h('#d83048', 66, 15, 24, 3); h('#d83048', 87, 9, 9, 6); h('#d83048', 87, 18, 9, 6); } // 혀
      h(INK, 9, -24, 27, 21); h('#ffe45a', 12, -21, 21, 15); h('#7a1408', 21, -21, 6, 15); h(INK, 6, -27, 30, 6); for (const a of [-42, -27]) h('#d8c060', a, -48, 9, 12); // 눈과 뿔
      if (o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45; h('#ffffff', -45, -39, 108, 66); ctx.restore(); }
    },
    over(R, t) { if (R.fogK > 0.02) { const L = REGION.LAIR; ctx.save(); for (let i = 0; i < 28; i++) { const x = L.x0 * TS + ((i * 211 + t * (14 + i % 5 * 5)) % ((L.x1 - L.x0 + 1) * TS)), y = (L.y0 + 1) * TS + (i * 137) % ((L.y1 - L.y0) * TS), r = 130 + i % 4 * 36; ctx.globalAlpha = R.fogK * (0.36 + 0.06 * Math.sin(t + i)); ctx.drawImage(glowSpr(130, 170, 70), x - r, y - r * 0.6, r * 2, r * 1.2); } ctx.restore(); }
      if (R.boss.phase >= 3 && !R.boss.dead && !weak(R)) for (const g of vents()) if (!(R.rest[g.i] > 0) && Math.floor(t * 3) % 2) textO('바람구멍', g.x, g.y - 46, 17, '#d8f4ff', 'center', true); },
    hud(R) { const f = R.boss, w = R.wall, s = weak(R) ? ` · 약해졌다! ${Math.ceil(R.weak)}초` : w && !w.open ? ` · 비늘 벗겨진 곳을 때리세요 ${w.hits}/${tune.baem_bald_hits}` : f.phase >= 3 && R.fog >= tune.baem_fog_hurt * 0.7 ? ' · 독안개! 바람구멍을 여세요' : f.under > 0 ? ' · 눈빛이 새는 구멍을 찾으세요' : ' · 머리가 나왔다! 지금 때리세요';
      textO(`큰 뱀${s}`, 516, 594, 17, weak(R) ? UI.gold : R.fog >= tune.baem_fog_hurt ? '#c8f0b0' : '#ffd0a0', 'left', true); text('약점: 불', 1048, 594, 13, TYPE_COL['불'], 'right'); },
    pose(x, y, t) { B.body(x, y + 30, -1, t, { act: Math.floor(t) % 2 }); },
    result: { title: '큰 뱀을 물리쳤다!' },
  };
  (window.BOSSX = window.BOSSX || {}).keunbaem = B;
})();
