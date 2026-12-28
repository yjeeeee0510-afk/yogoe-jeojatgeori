// PROTOTYPE - NOT FOR PRODUCTION
// 둘째 밤의 보스 둘 (TO100-DEV-001): 설피마을의 그믐 불개(66), 도깨비 장의 그믐 금돼지(70). 그림은 낮의 것을 물려받고 움직임이 새롭다.
//   그믐 불개: 달을 물고 입이 얼었다. 언 숨이 모닥불을 끈다. 켜진 모닥불 곁에 붙잡아 두면 입이 녹아 달을 떨어뜨리고 크게 다친다. 3단계에는 달을 삼켜 어두워지고, 눈이 붉어진 뒤 덮친다.
//   그믐 금돼지: 갑옷이 불·물·나무 빛깔로 바뀐다. 같은 빛깔 등을 켜고 그 앞으로 돌진을 꾀면 갑옷이 벗겨진다. 켜진 등 곁은 끌어당김을 막아 준다. 3단계에는 등을 모두 삼키고 잇달아 돌진한다.
// index.html이 BOSSX.bulgaeN·BOSSX.geumdwaejiN의 함수들을 부른다 (boss-night.js와 같은 꼴)
(() => {
  const { cd, glow, boss, retarget, won } = window.NBOSS, dayDog = window.BOSSX.bulgae, dayPig = window.BOSSX.geumdwaeji;
  const gates = () => REGION.LAIR_GATES.map(([x, y], i) => ({ i, x: (x + 0.5) * TS, y: (y + 0.5) * TS }));
  const brush = (x, y, flip) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + (flip ? -a - w : a), y + b, w, h); }; };
  const base = (f, dt) => { f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25); };
  const toward = (f, t) => { const d = dist(f, t) || 1, dx = (t.x - f.x) / d, dy = (t.y - f.y) / d; f.face = dx > 0 ? 1 : -1; return [d, dx, dy]; };
  const quarry = () => { const L = friends(); return state.p.dead || rng() < 0.25 ? L[Math.floor(rng() * L.length)] : state.p; };
  /** 예고를 거두고 맞은 사람을 돌려준다 */
  const land = f => { const T = f.tele; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); f.act = 0.45; sfx.hit(); state.shake = Math.max(state.shake, 6); return [T, friends().filter(x => T.list.some(tl => inTele(tl, x)))]; };
  const nearGate = r => { const p = state.p; return gates().filter(g => Math.hypot(p.x - g.x, p.y - g.y) < r).sort((a, b) => dist(a, p) - dist(b, p))[0]; };
  /** 곧게 달린다. step이 참을 돌려주면 멈춘다 */
  const run = (f, T, len, kind, step) => { for (let n = 0; n < len; n += 14) { if (blocked(f.x + T.dx * 14, f.y + T.dy * 14, 24, kind)) return; f.x += T.dx * 14; f.y += T.dy * 14; if (n % 56 === 0) burst(f.x, f.y - 10, '#c8d8e8', 5, 160); trailFx(f, 'e_dust'); if (step && step()) return; } };

  // ---- 그믐 불개 ----
  const lit = (R, o, r) => gates().find(g => R.fire[g.i] && Math.hypot(g.x - o.x, g.y - o.y) < r);
  const G = {
    zone: '해 삼킨 터', music: 'raidTiger', top: dayDog.top, sealH: 180, gates,
    phases: ['', '그믐 불개의 숨이 거세진다! 모닥불을 노리고 끈다', '그믐 불개가 달을 삼켰다! 붉은 눈빛을 보고 피하세요'],
    canStart: () => REGION.id === 'seolpiN' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), f = boss('bulgaeN', tune.bulgaeN_hp, tune.bulgaeN_atk, 16, { bite: 2.5, breath: 4, spark: 6, stun: 0 });
      state.raid = { boss: f, kind: 'bulgaeN', bots: [tank, heal], t: 0, fire: [1, 1, 1, 1], rest: [0, 0, 0, 0], melt: 0, open: 0, dark: 0, darkT: 0, darkCd: 2, rush: 0 };
      sfx.bossIntro(); state.shake = 8; toast('입이 얼어붙은 불개다! 켜진 모닥불 곁으로 꾀어 녹이세요', UI.red, 5);
      addChat(tank.name, '숨이 닿으면 모닥불이 꺼져요! 꺼진 불은 다시 켜 주세요!', UI.text); addChat(heal.name, '불 곁에 오래 붙잡아 두면 달을 떨어뜨려요~', UI.text); events.push({ t: 'bulgaeN_start' });
    },
    phase(f, n) { const R = state.raid; f.stun = 0; if (n === 2) f.breath = 1; else { R.open = 0; R.melt = 0; R.darkCd = 1; } },
    use() {
      const R = state.raid; if (R.boss.dead) return null; const g = nearGate(100); if (!g || R.fire[g.i]) return null;
      if (R.rest[g.i] > 0) return { label: `불씨가 모이는 중 (${Math.ceil(R.rest[g.i])}초)`, fn: () => toast('다른 모닥불로 가 보세요', UI.dim, 1.5) };
      return { label: '모닥불 켜기', fn: () => { R.fire[g.i] = 1; sfx.fire(); burst(g.x, g.y - 40, '#ffb060', 26, 240); pop(g.x, g.y - 100, '불이 붙었다', '#ffd890', 20); } };
    },
    out(R, g) { if (!R.fire[g.i]) return; R.fire[g.i] = 0; R.rest[g.i] = tune.bulgaeN_rest; burst(g.x, g.y - 40, '#c8e4f8', 20, 180); pop(g.x, g.y - 100, '모닥불이 얼었다', '#bfe4ff', 20); sfx.broke(); },
    hit: () => state.raid.open > 0 ? tune.bulgaeN_weak : 1,
    drop(R) { const f = R.boss; if (f.tele) { state.tele = state.tele.filter(tl => !f.tele.list.includes(tl)); f.tele = null; } R.melt = 0; R.open = tune.bulgaeN_open; R.darkT = 0; R.rush = 0; f.stun = tune.bulgaeN_stun; R.moon = { x: f.x + f.face * 120, y: f.y + 20 }; sfx.sealed(); sfx.strong(); state.shake = 14; burst(R.moon.x, R.moon.y - 30, '#f4f0d0', 50, 380); fxAdd(null, { k: 'ring', x: f.x, y: f.y - 50, r: 320, col: [230, 230, 190], t: 0, life: 0.7 }); pop(f.x, f.y - G.top - 40, '달을 떨어뜨렸다!', UI.gold, 32); toast('입이 녹아 달을 놓쳤다! 지금 때리세요', UI.gold, 3); },
    leap(R) { const f = R.boss, t = quarry(); if (!t) return; const [, dx, dy] = toward(f, t); bossTele(f, '어둠 덮치기', 'rush', [{ shape: 'line', x: f.x, y: f.y, dx, dy, len: 560, w: 115 }], { dx, dy }, tune.bulgaeN_leap); if (R.dark > 0.3 && !lit(R, f, tune.bulgaeN_see)) { f.tele.dark = true; state.tele = state.tele.filter(tl => !f.tele.list.includes(tl)); } },
    update(R, dt) {
      const f = R.boss; base(f, dt); R.rest = R.rest.map(v => Math.max(0, v - dt)); R.dark += ((R.darkT > 0 ? 1 : 0) - R.dark) * Math.min(1, dt * 2.5); R.lamp = R.darkT > 0 ? tune.bulgaeN_lamp : 1;
      NIGHT.S().extra = gates().filter(g => R.fire[g.i]).map(g => ({ x: g.x, y: g.y - 30, r: tune.bulgaeN_see }));
      if (bossRoaring(f, dt)) return;
      if (R.open > 0) { R.open -= dt; if (R.open <= 0) { R.moon = null; pop(f.x, f.y - G.top - 30, '달을 다시 물었다', '#bfe4ff', 20); sfx.wave(); } }
      else { const hot = lit(R, f, tune.bulgaeN_melt_r); R.melt = Math.max(0, Math.min(1, R.melt + (hot ? dt / tune.bulgaeN_melt : -dt / 12))); R.hot = !!hot; if (R.melt >= 1) { G.drop(R); return; } }
      if (R.darkT > 0) R.darkT -= dt;
      if (f.stun > 0) { f.stun -= dt; return; }
      if (f.tele) { const T = f.tele; T.t += dt; for (const tl of T.list) tl.t = T.t; if (T.dark && T.dur - T.t < tune.bulgaeN_late) { T.dark = false; state.tele.push(...T.list); sfx.warn(); } if (T.t >= T.dur) G.resolve(R); return; }
      if (R.rush > 0) { R.rush--; G.leap(R); return; }
      if (f.phase >= 3 && !(R.open > 0) && !(R.darkT > 0) && (R.darkCd -= dt) <= 0) { R.darkCd = cd(tune.bulgaeN_dark_cd); R.darkT = tune.bulgaeN_dark; R.rush = 3; sfx.bossIntro(); toast('달을 삼켰다! 어둠 속 붉은 눈빛을 보고 피하세요', '#c8c0ff', 2.6); G.leap(R); return; }
      const tg = retarget(R, dt); if (!tg) return; const [d, dx, dy] = toward(f, tg); if (d > 115) { move(f, dx * 125 * dt, dy * 125 * dt, 24, 'bulgaeN'); f.walk += dt * 8; }
      f.bite -= dt; f.breath -= dt; f.spark -= dt;
      if (f.breath <= 0 && !(R.open > 0)) { f.breath = cd(tune.bulgaeN_breath_cd); const L = gates().filter(g => R.fire[g.i]), t = f.phase >= 2 && L.length && rng() < 0.6 ? L.sort((a, b) => dist(a, f) - dist(b, f))[0] : quarry(); if (!t) return; const [, a, b] = toward(f, t); bossTele(f, '언 숨', 'breath', [{ shape: 'line', x: f.x, y: f.y, dx: a, dy: b, len: 640, w: 130 }], { dx: a, dy: b }, 1.35); return; }
      if (f.spark <= 0) { f.spark = cd(tune.bulgaeN_spark_cd); bossTele(f, '서릿발', 'spark', friends().slice(0, 5).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 86 })), {}, 1.15); return; }
      if (f.phase >= 2 && d > 260 && (f.jump = (f.jump === undefined ? 6 : f.jump) - dt) <= 0) { f.jump = cd(tune.bulgaeN_jump_cd); G.leap(R); return; }
      if (d < 210 && f.bite <= 0) { f.bite = cd(tune.bulgaeN_bite_cd); bossTele(f, '언 이빨', 'bite', [{ shape: 'front', cx: f.x + dx * 95, cy: f.y + dy * 75, r: 150 }], {}, 0.95); }
    },
    resolve(R) {
      const f = R.boss, [T, hit] = land(f), m = { bite: 1.8, breath: 1.7, spark: 1.4, rush: 1.7 }[T.kind]; for (const x of hit) hurtFriend(x, f.atk, '물', m);
      if (T.kind === 'breath') { const tl = T.list[0]; for (const g of gates()) if (inTele(tl, g)) G.out(R, g); sfx.wave(); for (let i = 1; i < 11; i++) burst(tl.x + tl.dx * i * 60, tl.y + tl.dy * i * 60 - 20, i % 2 ? '#bfe4ff' : '#ffffff', 7, 180); return; }
      if (T.kind === 'rush') { bossFx('bulgae', 'rush', T.list); run(f, T, 560, 'bulgaeN'); f.stun = R.rush > 0 ? 0.2 : 0.7; return; }
      for (const tl of T.list) burst(tl.cx, tl.cy - 10, '#d8f0ff', 14, 200); if (T.kind === 'bite') bossFx('bulgae', 'bite', T.list);
    },
    down() { const R = state.raid; R.darkT = 0; R.dark = 0; R.moon = null; won(R, 'bulgaeN', '그믐 불개'); },
    ground(R, t) { if (R.moon) { const m = R.moon; glow(m.x, m.y - 24, 130, 0.7 + 0.1 * Math.sin(t * 4), [230, 230, 190]); } },
    moon(x, y, s = 1) { const q = brush(x, y), disc = (c, r) => { for (let j = -r; j < r; j += 3) { const w = Math.round(Math.sqrt(r * r - (j + 1.5) ** 2) / 3) * 3; q(c, -w * s, (-21 + j) * s, w * 2 * s, 3); } }; disc(INK, 27); disc('#f4ecc0', 24); q('#fffbe4', -15 * s, -36 * s, 18 * s, 15 * s); q('#c8bc88', 3 * s, -21 * s, 9 * s, 9 * s); q('#c8bc88', -12 * s, -15 * s, 6 * s, 6 * s); },
    dog(f, t, o, R) {
      if (MOTION.has('bulgae')) { // 새 그림: 얼음빛 불꽃. 문 달은 입을 따라간다
        const s = f.face < 0 ? -1 : 1, [a, b] = dayDog.mouth(dayDog.body(f.x, f.y, f.face, t, { ...o, cold: true, ice: true, src: f.boss ? f : null })), k = R ? R.melt : 0, q = brush(f.x, f.y, f.face < 0); if (R && (R.moon || R.dark >= 0.4)) return;
        glow(f.x + s * a, f.y + b, 90, 0.6, [210, 225, 255]); G.moon(f.x + s * a, f.y + b + 21); for (let i = 0; i < 5; i++) if (i / 5 >= k) q('#d8f2ff', a - 24 + i * 9, b - 15, 6, 12 + i % 2 * 9); return;
      }
      dayDog.body(f.x, f.y, f.face, t, { ...o, cold: true }); if (!R || !R.moon) { const s = f.face < 0 ? -1 : 1, by = Math.round(Math.sin(t * 3) * 1.4) * 3; if (!R || R.dark < 0.4) { glow(f.x + s * 126, f.y + by - 90, 90, 0.6, [210, 225, 255]); G.moon(f.x + s * 129, f.y + by - 66); const q = brush(f.x, f.y + by, f.face < 0), k = R ? R.melt : 0; for (let i = 0; i < 5; i++) if (i / 5 >= k) q('#d8f2ff', 96 + i * 9, -108, 6, 12 + i % 2 * 9); } } },
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'bulgaeN' ? state.raid : null; for (const g of gates()) if (near(g.x, g.y)) L.push({ y: g.y + 14, d: () => NIGHT.drawFire(g.x, g.y + 14, !R || R.fire[g.i] ? 999 : 0, t, false, true) });
      if (!R) return; const f = R.boss; if (R.moon) L.push({ y: R.moon.y, d: () => G.moon(R.moon.x, R.moon.y) }); if (!f.dead || state.raidWin) L.push({ y: f.y, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); else if (R.dark > 0.05 && !lit(R, f, tune.bulgaeN_see)) ctx.globalAlpha = 1 - 0.85 * R.dark; G.dog(f, t, { act: f.act > 0 || !!f.tele, flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, walk: f.walk }, R); ctx.globalAlpha = 1; } });
    },
    over(R, t) { // 달을 삼키면 두 눈만 보인다. 붉어지면 덮친다
      const f = R.boss; if (R.open <= 0 && R.hot && !f.dead) { bar(f.x - 60, f.y - (MOTION.has('bulgae') ? 212 : G.top) - 18, 120, 9, R.melt, null, '#ffb060'); }
      if (R.dark < 0.05 || f.dead) return; const red = f.tele && f.tele.kind === 'rush', s = f.face < 0 ? -1 : 1, q = brush(f.x, f.y, f.face < 0); ctx.save(); ctx.globalAlpha = R.dark; const [ex, ey] = MOTION.has('bulgae') ? (m => [m[0] - 21, m[1] - 27])(dayDog.mouth(MOTION.pose('bulgae', f, t))) : [72, -117]; glow(f.x + s * (ex + 12), f.y + ey + 6, red ? 95 : 55, red ? 0.8 + 0.2 * Math.sin(t * 22) : 0.5, red ? [255, 40, 30] : [200, 220, 255]); q(red ? '#ff3a24' : '#dcecff', ex, ey, 24, 12); q('#ffffff', ex + 9, ey + 3, 6, 6); ctx.restore();
    },
    hud(R) {
      const f = R.boss, n = R.fire.filter(Boolean).length, s = R.open > 0 ? ` · 달을 놓쳤다! 지금 때리세요 ${Math.ceil(R.open)}초` : R.darkT > 0 ? ' · 붉은 눈빛을 보고 피하세요' : R.melt > 0.02 ? ` · 입이 녹는다 ${Math.round(R.melt * 100)}%` : n ? ` · 켜진 모닥불 ${n}/4 곁으로 꾀세요` : ' · 모닥불을 다시 켜세요';
      textO(`그믐 불개${s}`, 516, 594, 17, R.open > 0 ? UI.gold : n ? '#cfe8ff' : '#ffb0a0', 'left', true); text('약점: 나무', 1048, 594, 13, TYPE_COL['나무'], 'right');
    },
    pose(x, y, t) { glow(x, y - 80, 190, 0.35, [120, 160, 230]); G.dog({ x, y, face: -1 }, t, { act: Math.floor(t) % 2 }); },
    result: { title: '그믐 불개를 물리쳤다!' },
  };

  // ---- 그믐 금돼지 ----
  const HUE = NIGHT.HUE, safe = (R, o) => gates().some(g => R.fire[g.i] > 0 && Math.hypot(g.x - o.x, g.y - o.y) < tune.geumN_safe);
  const K = {
    zone: '금돼지 터', music: 'raidIron', top: dayPig.top, sealH: 200, gates,
    phases: ['', '그믐 금돼지가 달빛을 빨아들인다! 켜진 등 곁으로 가세요', '그믐 금돼지가 등을 모두 삼켰다! 잇달아 돌진한다'],
    canStart: () => REGION.id === 'dokjangN' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), f = boss('geumdwaejiN', tune.geumN_hp, tune.geumN_atk, 16, { gore: 2.5, rush: 4.5, stamp: 7, suck: 5, dizzy: 0, stun: 0 });
      state.raid = { boss: f, kind: 'geumdwaejiN', bots: [tank, heal], t: 0, fire: [0, 0, 0, 0], hue: [0, 1, 2, 0], arm: Math.floor(rng() * 3), turn: tune.geumN_turn, bare: 0, chain: 0 };
      sfx.bossIntro(); state.shake = 8; toast(`갑옷과 같은 빛깔 등을 켜고, 그 등으로 돌진을 꾀세요 · 등 곁에서 ${KEYN()}`, UI.red, 5);
      addChat(tank.name, '갑옷 빛깔을 보세요! 머리 위에 글자가 떠요!', UI.text); addChat(heal.name, '같은 빛깔 등에 부딪히면 갑옷이 벗겨져요~', UI.text); events.push({ t: 'geumdwaejiN_start' });
    },
    phase(f, n) { const R = state.raid; f.dizzy = 0; f.stun = 0; if (n === 2) f.suck = 1; else K.gulp(R); },
    /** 등을 모두 삼킨다 */
    gulp(R) { for (const g of gates()) if (R.fire[g.i] > 0) { R.fire[g.i] = 0; burst(g.x, g.y - 70, HUE[R.hue[g.i]].c[0], 20, 260); } sfx.broke(); },
    use() {
      const R = state.raid; if (R.boss.dead) return null; const g = nearGate(100); if (!g) return null; const on = R.fire[g.i] > 0, h = on ? (R.hue[g.i] + 1) % 3 : R.hue[g.i];
      return { label: on ? `${HUE[h].n} 등불로 바꾸기` : `${HUE[h].n} 등불 켜기`, fn: () => { R.hue[g.i] = h; R.fire[g.i] = tune.geumN_fire; sfx.fire(); burst(g.x, g.y - 70, HUE[h].c[0], 18, 180); pop(g.x, g.y - 140, h === R.arm ? '갑옷과 같은 빛깔!' : `${HUE[h].n} 등불`, h === R.arm ? UI.gold : HUE[h].c[0], 20); } };
    },
    hit: () => state.raid.bare > 0 ? tune.geumN_weak : tune.geumN_armor,
    shift(R) { R.arm = (R.arm + 1 + Math.floor(rng() * 2)) % 3; R.turn = tune.geumN_turn; const f = R.boss; pop(f.x, f.y - K.top - 50, `${HUE[R.arm].n} 갑옷`, HUE[R.arm].c[0], 24); fxAdd(null, { k: 'ring', x: f.x, y: f.y - 50, r: 200, col: HUE[R.arm].g, t: 0, life: 0.6 }); sfx.wave(); },
    update(R, dt) {
      const f = R.boss; base(f, dt); R.fire = R.fire.map(v => Math.max(0, v - dt)); NIGHT.S().extra = gates().filter(g => R.fire[g.i] > 0).map(g => ({ x: g.x, y: g.y - 40, r: tune.geumN_see, hue: R.hue[g.i] }));
      if (R.bare > 0 && (R.bare -= dt) <= 0) { R.bare = 0; K.shift(R); }
      if (bossRoaring(f, dt)) return;
      if (f.dizzy > 0) { f.dizzy -= dt; return; }
      if (f.tele) { f.tele.t += dt; if (f.tele.kind === 'suck') K.pull(R, dt); if (f.tele.t >= f.tele.dur) K.resolve(R); return; }
      if (f.stun > 0) { f.stun -= dt; return; }
      if (!(R.bare > 0) && !R.chain && (R.turn -= dt) <= 0) K.shift(R);
      if (R.chain > 0) { R.chain--; K.charge(R, tune.geumN_chain); return; }
      const tg = retarget(R, dt); if (!tg) return; const [d, dx, dy] = toward(f, tg); if (d > 120) { move(f, dx * 108 * dt, dy * 108 * dt, 24, 'geumdwaejiN'); f.walk += dt * 7; }
      f.gore -= dt; f.rush -= dt; f.stamp -= dt; f.suck -= dt;
      if (f.phase >= 2 && f.suck <= 0) { f.suck = cd(tune.geumN_suck_cd); bossTele(f, '달빛 삼키기', 'suck', [{ shape: 'circle', cx: f.x, cy: f.y, r: 175 }], {}, 3); toast('끌려간다! 켜진 등 곁으로', UI.red, 2.5); return; }
      if (f.rush <= 0) { f.rush = cd(tune.geumN_rush_cd); if (f.phase >= 3) R.chain = 2; K.charge(R, f.phase >= 3 ? 1.05 : 1.3); return; }
      if (f.stamp <= 0) { f.stamp = cd(tune.geumN_stamp_cd); bossTele(f, '금 발굽', 'stamp', friends().slice(0, 5).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 86 })), {}, 1.15); return; }
      if (d < 210 && f.gore <= 0) { f.gore = cd(tune.geumN_gore_cd); bossTele(f, '엄니 치받기', 'gore', [{ shape: 'front', cx: f.x + dx * 95, cy: f.y + dy * 75, r: 150 }], {}, 0.95); }
    },
    charge(R, dur) { const f = R.boss, t = quarry(); if (!t) return; const [, dx, dy] = toward(f, t); bossTele(f, '돌진', 'rush', [{ shape: 'line', x: f.x, y: f.y, dx, dy, len: 700, w: 120 }], { dx, dy }, dur); },
    pull(R, dt) { const f = R.boss; for (const x of friends()) { const d = dist(f, x) || 1; if (d < 60 || d > 2400 /* 방 어디서나 끌려간다 (BOSS-ROOM-001: 방이 커져 900에서 늘림) */ || safe(R, x) || x === state.p && x.roll > 0) continue; const s = tune.geumN_pull * dt; move(x, (f.x - x.x) / d * s, (f.y - x.y) / d * s, 14, 'p'); } },
    resolve(R) {
      const f = R.boss, [T, hit] = land(f);
      if (T.kind === 'rush') {
        bossFx('geumdwaeji', 'rush', T.list); const got = new Set(), past = new Set(); let struck = null;
        run(f, T, 700, 'geumdwaejiN', () => { for (const x of hit) if (!got.has(x) && Math.hypot(x.x - f.x, x.y - f.y) < 90) { got.add(x); hurtFriend(x, f.atk, '나무', 1.8); }
          const g = gates().find(g => R.fire[g.i] > 0 && !past.has(g.i) && Math.hypot(g.x - f.x, g.y - f.y) < tune.geumN_catch); if (!g) return false; past.add(g.i); if (R.bare > 0) return false; R.fire[g.i] = 0; if (R.hue[g.i] !== R.arm) { burst(g.x, g.y - 60, '#8a8a9a', 16, 200); pop(g.x, g.y - 130, '빛깔이 달라 등만 꺼졌다', UI.dim, 18); return false; } struck = g; return true; });
        if (struck) { R.bare = tune.geumN_bare; R.chain = 0; f.dizzy = tune.geumN_dizzy; sfx.sealed(); sfx.strong(); state.shake = 14; burst(struck.x, struck.y - 50, HUE[R.arm].c[0], 60, 420); if (AFX) fxAdd(AFX.make('b_crash', struck.x, struck.y)); pop(f.x, f.y - K.top - 40, '갑옷이 벗겨졌다!', UI.gold, 32); toast('갑옷이 벗겨졌다! 지금 때리세요', UI.gold, 3); } else f.stun = R.chain > 0 ? 0.25 : 0.8; return;
      }
      for (const x of hit) if (T.kind !== 'suck' || !safe(R, x)) hurtFriend(x, f.atk, '나무', { suck: 2.3, gore: 1.8, stamp: 1.4 }[T.kind]); if (T.kind !== 'stamp') bossFx('geumdwaeji', T.kind, T.list);
      for (const tl of T.list) burst(tl.cx, tl.cy - 10, '#ffd860', T.kind === 'suck' ? 40 : 14, T.kind === 'suck' ? 400 : 220); if (T.kind === 'suck') { f.stun = 1.2; if (f.phase >= 3) K.gulp(R); }
    },
    down() { won(state.raid, 'geumdwaejiN', '그믐 금돼지'); },
    ground(R, t) { const f = R.boss; if (f.tele && f.tele.kind === 'suck') { ctx.save(); ctx.strokeStyle = 'rgba(230,230,190,0.55)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const r = 620 * (1 - ((t * 0.7 + i / 4) % 1)) + 60; ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * 0.72, 0, 0, TAU); ctx.stroke(); } ctx.restore(); } },
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'geumdwaejiN' ? state.raid : null; for (const g of gates()) if (near(g.x, g.y)) L.push({ y: g.y + 1, d: () => NIGHT.drawLamp(g.x, g.y, R ? R.fire[g.i] : 0, t, true, HUE[R ? R.hue[g.i] : g.i % 3]) });
      if (!R) return; const f = R.boss; if (f.dead && !state.raidWin) return; L.push({ y: f.y, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); K.pig(f, t, { act: f.act > 0 || !!f.tele, flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, bare: R.bare > 0, dizzy: f.dizzy > 0, walk: f.walk }, R.arm); ctx.globalAlpha = 1; } });
    },
    pig(f, t, o, arm) {
      if (MOTION.has('geumdwaeji')) { dayPig.body(f.x, f.y, f.face, t, { ...o, hue: HUE[arm], src: f.boss ? f : null }); if (!o.bare) glow(f.x, f.y - 90, 190, 0.35 + 0.08 * Math.sin(t * 3), HUE[arm].g); return; }
      dayPig.body(f.x, f.y, f.face, t, { ...o, thick: 1 }); if (o.bare) return; const h = HUE[arm], q = brush(f.x, f.y + (o.dizzy ? 6 : Math.round(Math.sin(t * 2.6) * 1.4) * 3), f.face < 0); for (let i = 0; i < 8; i++) { const a = -87 + i % 4 * 39, b = -111 + Math.floor(i / 4) * 36; q(h.c[2], a + 3, b + 3, 33, 27); q(h.c[0], a + 3, b + 3, 33, 9); q(h.c[1], a + 6, b + 6, 9, 3); } glow(f.x, f.y - 70, 180, 0.35 + 0.08 * Math.sin(t * 3), h.g); },
    over(R, t) { const f = R.boss; if (f.dead) return; if (!(R.bare > 0)) textO(HUE[R.arm].n, f.x, f.y - (MOTION.has('geumdwaeji') ? 216 : K.top) - 24, 26, HUE[R.arm].c[0], 'center', true); if (f.tele && f.tele.kind === 'suck') { ctx.save(); ctx.lineWidth = 5; for (const g of gates()) if (R.fire[g.i] > 0) { ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 12); ctx.strokeStyle = '#ffd070'; ctx.beginPath(); ctx.arc(g.x, g.y, tune.geumN_safe, 0, TAU); ctx.stroke(); } ctx.restore(); } },
    hud(R) {
      const h = HUE[R.arm], same = gates().some(g => R.fire[g.i] > 0 && R.hue[g.i] === R.arm), s = R.bare > 0 ? ` · 갑옷이 벗겨졌다! ${Math.ceil(R.bare)}초` : same ? ` · ${h.n} 등 앞으로 돌진을 꾀세요` : ` · ${h.n} 갑옷 · ${h.n} 등불을 켜세요`;
      textO(`그믐 금돼지${s}`, 516, 594, 17, R.bare > 0 ? UI.gold : h.c[0], 'left', true); text('약점: 불', 1048, 594, 13, TYPE_COL['불'], 'right');
    },
    pose(x, y, t) { K.pig({ x, y, face: -1 }, t, { act: Math.floor(t) % 2 }, Math.floor(t * 0.7) % 3); },
    result: { title: '그믐 금돼지를 물리쳤다!' },
  };
  Object.assign(window.BOSSX, { bulgaeN: G, geumdwaejiN: K });
})();
