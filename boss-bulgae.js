// PROTOTYPE - NOT FOR PRODUCTION
// 설피마을의 보스 불개: 까막나라에서 해를 물러 온 개 (MAP-REGION-001, 설피마을 3단계). 그림은 임시로 코드로 그린다.
// 싸움터의 얼음 기둥 넷은 불개가 뿜는 불에 맞으면 녹아 웅덩이가 된다. 불개가 웅덩이를 밟으면 불이 꺼져 멈추고 약해진다.
//   1단계 불 뿜기 · 2단계 해 물기(어두워지고 눈만 빛난다. 계속 때리면 뱉는다) · 3단계 날뛰기(잇달아 달려든다)
// index.html이 BOSSX.bulgae의 함수들을 부른다. state·tune 같은 것은 모두 index.html의 것이다.
(() => {
  const ZONE = '해 삼킨 터', TOP = 130, D = () => REGION.BOSS;
  const posts = () => REGION.LAIR_GATES.map(([x, y], i) => ({ i, x: (x + 0.5) * TS, y: (y + 0.5) * TS }));
  const brush = (x, y, flip) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + (flip ? -a - w : a), y + b, w, h); }; };
  const cold = f => f.cold > 0;

  const B = {
    zone: ZONE, music: 'raidTiger', top: TOP, sealH: 190,
    phases: ['', '불개가 해를 문다! 어두워지면 빛나는 눈을 쉬지 말고 때리세요', '불개가 날뛴다! 남은 웅덩이로 꾀어 멈추세요'],
    canStart: () => REGION.id === 'seolpi' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), at = D().at, x = (at[0] + 0.5) * TS, y = (at[1] + 0.5) * TS;
      const f = { side: 'enemy', boss: true, kind: 'bulgae', x, y, hp: tune.bul2_hp, hpMax: tune.bul2_hp, ghost: tune.bul2_hp, atk: tune.bul2_atk, def: 10, type: D().type,
        phase: 1, face: -1, hurt: 0, act: 0, t: 0, walk: 0, bite: 2.5, spark: 5, fire: 4, tele: null, target: null, retarget: 0, stun: 0, cold: 0, dead: false };
      state.raid = { boss: f, kind: 'bulgae', bots: [tank, heal], t: 0, ice: [0, 0, 0, 0], puddles: [], sun: 0, sunHp: 0, sunCd: 0, dark: 0, rush: 0, rushCd: 0 }; // ice: 0이면 서 있고, 아니면 다시 얼 때까지 남은 초
      sfx.bossIntro(); state.shake = 8; toast('불개가 이글거린다! 물 공격이 잘 들어요', UI.red, 4);
      addChat(tank.name, '얼음 기둥을 등지고 서면 불에 녹아 웅덩이가 돼요!', UI.text); addChat(heal.name, '불개를 웅덩이로 꾀어 주세요~', UI.text); events.push({ t: 'bulgae_start' });
    },
    phase(f, n) { const R = state.raid; if (n === 2) R.sunCd = 0.5; else { B.spit(R, false); R.rushCd = 0.5; } },
    solid(x, y) { const R = state.raid; return posts().some(g => !(R.ice[g.i] > 0) && Math.abs(x - g.x) < 30 && y > g.y - 24 && y < g.y + 15); },
    hit() { const f = state.raid.boss; return cold(f) ? tune.bul2_weak : 1; },
    melt(R, g) { R.ice[g.i] = tune.bul2_freeze; R.puddles.push({ x: g.x, y: g.y, r: 78, t: tune.bul2_puddle }); sfx.wave(); burst(g.x, g.y - 60, '#cfeaff', 40, 340); pop(g.x, g.y - 150, '기둥이 녹았다!', '#9cd8ff', 24); if (!R.told) { R.told = true; toast('웅덩이가 생겼다! 불개를 웅덩이로 꾀어내세요', '#9cd8ff', 3.5); } },
    douse(R) { // 웅덩이를 밟았다: 불이 꺼진다
      const f = R.boss, w = R.puddles.find(w => Math.hypot(w.x - f.x, w.y - f.y) < w.r + 12); if (!w || cold(f)) return false;
      R.puddles = R.puddles.filter(q => q !== w); f.cold = tune.bul2_cold; f.stun = tune.bul2_stun; R.rush = 0; if (f.tele) { const T = f.tele; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); }
      sfx.strong(); state.shake = 12; burst(f.x, f.y - 40, '#ffffff', 50, 380); if (AFX) fxAdd(AFX.make('b_burst', f.x, f.y)); pop(f.x, f.y - TOP - 40, '치이익! 불이 꺼졌다', '#9cd8ff', 28); toast('불개의 불이 꺼졌다! 지금 때리세요', UI.gold, 2.5); if (R.sun > 0) B.spit(R, true); return true;
    },
    spit(R, say) { if (!(R.sun > 0)) return; const f = R.boss; R.sun = 0; R.sunCd = tune.bul2_sun_cd; f.stun = Math.max(f.stun, tune.bul2_spit); if (say) { sfx.victory && sfx.quest(); state.shake = 10; burst(f.x + f.face * 60, f.y - 80, '#ffe08a', 50, 420); state.fx.push({ k: 'ring', x: f.x, y: f.y - 60, r: 460, col: [255, 220, 120], t: 0, life: 0.8 }); pop(f.x, f.y - TOP - 40, '해를 뱉었다!', UI.gold, 30); } },
    update(R, dt) {
      const f = R.boss; f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.cold = Math.max(0, f.cold - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      R.dark += ((R.sun > 0 ? 1 : 0) - R.dark) * Math.min(1, dt * 2.5);
      R.puddles = R.puddles.filter(w => (w.t -= dt) > 0);
      for (const g of posts()) if (R.ice[g.i] > 0) { const n = R.ice[g.i] - dt; R.ice[g.i] = n <= 0 && [state.p, ...R.bots, ...state.allies].some(o => Math.hypot(o.x - g.x, o.y - g.y) < 80) ? 0.5 : Math.max(0, n); } // 누가 서 있으면 기다렸다가 언다
      if (bossRoaring(f, dt)) return;
      if (B.douse(R)) return;
      if (R.sun > 0) { R.sun -= dt; if (R.sunHp - f.hp >= f.hpMax * tune.bul2_sun_part) { B.spit(R, true); return; } if (R.sun <= 0) { R.sun = 0; R.sunCd = tune.bul2_sun_cd; bossTele(f, '해를 삼킨 숨', 'breath', [{ shape: 'circle', cx: f.x, cy: f.y, r: 420 }], {}, 2.0); return; } }
      if (f.tele) { f.tele.t += dt; if (f.tele.t >= f.tele.dur) B.resolve(R); return; }
      if (f.stun > 0) { f.stun -= dt; return; }
      const cd = v => v * (0.85 + rng() * 0.3), aim = () => { f.retarget -= dt; if (f.retarget <= 0 || !f.target || f.target.hp <= 0 || f.target.dead || f.target.down) { f.retarget = 3; const tank = R.bots[0], fr = friends().filter(x => x !== tank); f.target = tank.hp > 0 && rng() < tune.tank_taunt ? tank : fr.length ? fr[Math.floor(rng() * fr.length)] : tank; } return f.target; };
      if (f.phase === 2 && !(R.sun > 0) && (R.sunCd -= dt) <= 0) { R.sun = tune.bul2_sun; R.sunHp = f.hp; sfx.bossIntro(); state.shake = 8; toast('불개가 해를 물었다! 빛나는 눈을 때려 뱉게 하세요', '#ffd070', 3); }
      if (f.phase >= 3) { if (R.rush > 0) { R.rush--; B.rush(R); return; } if ((R.rushCd -= dt) <= 0 && !cold(f)) { R.rushCd = cd(tune.bul2_rush_cd); R.rush = 3; toast('날뛴다! 웅덩이나 옆으로 피하세요', UI.red, 2); B.rush(R); return; } }
      const tg = aim(); if (!tg) return; const slow = cold(f) ? 0.5 : 1, d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d; f.face = dx > 0 ? 1 : -1;
      if (d > 115) { const sp = 125 * slow * dt; move(f, dx * sp, dy * sp, 24, 'bulgae'); f.walk += dt * 8; }
      f.bite -= dt * slow; f.spark -= dt * slow; f.fire -= dt;
      if (f.fire <= 0 && !cold(f)) { f.fire = cd(tune.bul2_fire_cd); const t = rng() < 0.65 && !state.p.dead ? state.p : tg, e = dist(f, t) || 1, a = (t.x - f.x) / e, b = (t.y - f.y) / e; f.face = a > 0 ? 1 : -1; bossTele(f, '불 뿜기', 'fire', [{ shape: 'line', x: f.x, y: f.y, dx: a, dy: b, len: 640, w: 130 }], { dx: a, dy: b }, 1.35); return; }
      if (f.spark <= 0 && !cold(f)) { f.spark = cd(tune.bul2_spark_cd); bossTele(f, '불똥 털기', 'spark', friends().slice(0, 5).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 84 })), {}, 1.15); return; }
      if (d < 210 && f.bite <= 0) { f.bite = cd(tune.bul2_bite_cd); bossTele(f, '물어뜯기', 'bite', [{ shape: 'front', cx: f.x + dx * 95, cy: f.y + dy * 75, r: 150 }], {}, 0.95); }
    },
    rush(R) { const f = R.boss, L = friends(), t = state.p.dead || rng() < 0.35 ? L[Math.floor(rng() * L.length)] : state.p; if (!t) return; const d = dist(f, t) || 1, dx = (t.x - f.x) / d, dy = (t.y - f.y) / d; f.face = dx > 0 ? 1 : -1; bossTele(f, '날뛰기', 'rush', [{ shape: 'line', x: f.x, y: f.y, dx, dy, len: 560, w: 110 }], { dx, dy }, 0.75); },
    resolve(R) {
      const f = R.boss, T = f.tele; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); f.act = 0.45; sfx.hit(); state.shake = Math.max(state.shake, 6); if (T.kind !== 'fire') bossFx('bulgae', T.kind, T.list);
      const mult = { bite: 1.8, fire: 1.7, spark: 1.3, breath: 2.4, rush: 1.6 }[T.kind] * (cold(f) ? tune.bul2_calm : 1), hit = friends().filter(x => T.list.some(tl => inTele(tl, x)));
      if (T.kind === 'fire') { // 기둥이 막아 준다: 불길에 든 기둥은 녹고, 그 뒤에 선 사람은 괜찮다
        const tl = T.list[0], on = posts().filter(g => !(R.ice[g.i] > 0) && inTele(tl, g)), far = o => (o.x - tl.x) * tl.dx + (o.y - tl.y) * tl.dy, first = Math.min(1e9, ...on.map(far)); sfx.fire();
        for (const x of hit) if (far(x) < first + 20) hurtFriend(x, f.atk, '불', mult); else pop(x.x, x.y - 90, '기둥이 막아 주었다', '#9cd8ff', 16);
        for (const g of on) if (far(g) <= first + 1) B.melt(R, g);
        bossFx('bulgae', 'fire', [{ ...tl, len: Math.min(tl.len, first + 30) }]); // 불길은 기둥 앞에서 끊긴다
        for (let i = 1; i < 11; i++) if (i * 60 < first + 30) burst(tl.x + tl.dx * i * 60, tl.y + tl.dy * i * 60 - 20, i % 2 ? '#ff9a40' : '#ffe08a', 7, 180); return;
      }
      for (const x of hit) hurtFriend(x, f.atk, '불', mult);
      if (T.kind === 'rush') { for (let i = 0; i < 560; i += 14) { if (blocked(f.x + T.dx * 14, f.y + T.dy * 14, 24, 'bulgae')) break; f.x += T.dx * 14; f.y += T.dy * 14; if (i % 56 === 0) burst(f.x, f.y - 20, '#ff9a40', 6, 160); trailFx(f, 'e_flame'); if (B.douse(R)) return; } return; }
      for (const tl of T.list) burst(tl.cx, tl.cy - 10, '#ff9a40', T.kind === 'breath' ? 60 : 12, T.kind === 'breath' ? 500 : 200);
    },
    down() {
      const R = state.raid, f = R.boss, p = state.p, first = BTIER.first('bulgae'); f.dead = true; f.hp = 0; R.sun = 0; R.dark = 0; R.puddles = []; sfx.sealed(); sfx.victory(); state.shake = 12;
      gainXp(Math.round(xpNeed(D().lv) * D().xpF)); p.gold += D().gold; const it = makeGear(p.lv + 2, 3); p.bag.push(it); toast(`불개가 두고 간 ${it.name}! (${EQN()}에서 끼기)`, GEAR.rarity_col[it.r], 5); sfx.rare(); if (first) potAdd(tune.pot_t_boss, 3);
      state.bossWon.bulgae = true; state.lastBoss = 'bulgae'; questAuto(); save(); events.push({ t: 'bulgae_won' }); state.raidWin = 1.6;
    },
    // ---- 그림 ----
    ground(R, t) { for (const w of R.puddles) { const k = Math.min(1, w.t / 2), q = brush(w.x, w.y); ctx.save(); ctx.globalAlpha = k; for (let y = -30; y <= 30; y += 6) { const s = Math.round(Math.sqrt(1 - (y / 36) ** 2) * w.r / 6) * 6; q('#cfe8f4', -s - 6, y, s * 2 + 12, 6); } for (let y = -27; y <= 27; y += 6) { const s = Math.round(Math.sqrt(1 - (y / 33) ** 2) * (w.r - 6) / 6) * 6; q(y < 0 ? '#4a8ac0' : '#3a74b0', -s, y, s * 2, 6); } q('#e2f4f8', -36 + Math.round(Math.sin(t * 2) * 3) * 3, -15, 30, 3); q('#e2f4f8', 9 - Math.round(Math.sin(t * 2) * 3) * 3, 9, 24, 3); ctx.restore(); } },
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'bulgae' ? state.raid : null; for (const g of posts()) if (near(g.x, g.y)) L.push({ y: g.y + 12, d: () => B.pillar(g, R ? R.ice[g.i] : 0) });
      if (!R) return; const f = R.boss; if (!f.dead || state.raidWin) L.push({ y: f.y, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); B.body(f.x, f.y, f.face, t, { act: f.act > 0 || !!f.tele, flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, cold: cold(f) || f.dead, sun: R.sun > 0, walk: f.walk, src: f }); ctx.globalAlpha = 1; } });
    },
    pillar(g, ice) { if (BROOM.dev('bulgae-ice', ice > 0, g.x, g.y + 12, { glow: false, sh: ice > 0 ? 0 : null })) { if (ice > 0 && ice < 4) BROOM.dev('bulgae-ice', false, g.x, g.y + 12, { a: (4 - ice) / 4 * 0.8, sh: 0 }); return; } // 새 그림 (BOSS-ROOM-001). 아래는 옛 그림: 얼음 기둥. 녹았으면 밑동만 남고, 다시 얼 무렵 조금씩 자란다
      const q = brush(g.x, g.y + 12), h = ice > 0 ? (ice < 4 ? Math.round((4 - ice) * 7) * 3 : 0) + 15 : 144; shadowAt(g.x, g.y + 12, 78); q(INK, -33, -h - 3, 66, h + 3); q('#7ab4dc', -30, -h, 60, h); q('#b8e0f4', -30, -h, 18, h); q('#5688b4', 15, -h, 15, h);
      if (h > 100) { q(INK, -18, -h - 27, 36, 27); q('#cfeaf8', -15, -h - 24, 27, 24); q('#f4fcff', -15, -h - 24, 9, 21); q('#f4fcff', -24, -h + 12, 6, 54); q('#e2f4fc', 0, -h + 30, 3, 60); q('#e2f4fc', -9, -h + 78, 6, 33); q('#3a6490', 21, -60, 3, 36); } q('#f8fcff', -36, -9, 72, 9); },
    /** 새 그림에서 입이 있는 자리 [가로, 세로]. 문 해와 달, 어둠 속의 눈이 장마다 따라간다 */
    mouth(sp) { const i = MOTION.set('bulgae').acts.findIndex(a => a === sp || MOTION.ice(a) === sp); return i < 0 ? [84, -126] : [[98, -38], [56, -142], [66, -108], [82, -94]][i]; },
    /** 새 그림. o.ice: 그믐 불개(얼음빛 불꽃). 그린 장을 돌려준다 */
    pic(x, y, face, t, o) {
      const s = face < 0 ? -1 : 1, wet = o.cold && !o.ice; let sp = wet ? MOTION.set('bulgae_cold').idles[Math.floor(t * 3) % 4] : MOTION.pose('bulgae', o.src, t, o.act); if (o.ice) sp = MOTION.ice(sp);
      MOTION.boss('bulgae', x, y, face, t, { sp, flash: o.flash });
      if (o.sun) { const [a, b] = B.mouth(sp), q = brush(x, y, face < 0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr(255, 200, 90), x + s * a - 75, y + b - 75, 150, 150); ctx.restore(); q('#ffb040', a - 18, b - 12, 36, 24); q('#ffb040', a - 12, b - 18, 24, 36); q('#fff0b0', a - 9, b - 12, 21, 21); }
      if (wet) { const q = brush(x, y, face < 0); for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1; ctx.save(); ctx.globalAlpha *= 0.5 * (1 - u); q('#ffffff', -60 + i * 27, -150 - Math.round(u * 24) * 3, 18, 9); ctx.restore(); } }
      return sp;
    },
    body(x, y, face, t, o) { // 불개: 숯처럼 검은 큰 개. 갈기와 꼬리가 불이고, 꺼지면 김만 오른다
      if (MOTION.has('bulgae')) return B.pic(x, y, face, t, o);
      const run = o.walk ? Math.floor(o.walk) % 2 * 6 : 0, by = Math.round(Math.sin(t * 3) * 1.4) * 3, k = i => Math.floor(t * 9 + i * 1.7) % 3 * 6; shadowAt(x, y, 180); const f = brush(x, y, face < 0), g = brush(x, y + by, face < 0);
      const hot = o.cold ? ['#5a6270', '#7c8694', '#a8b2be'] : ['#c8482a', '#ff9a40', '#ffe08a'];
      for (const [a, s] of [[-66, run], [-42, 6 - run], [30, 6 - run], [54, run]]) { f(INK, a - 3, -45 + s / 2, 24, 45 - s); f('#2a2430', a, -42 + s / 2, 18, 39 - s); f(hot[0], a, -9 - s, 18, 6); } // 다리
      if (!o.cold) for (let i = 0; i < 4; i++) { g(hot[0], -120 + i * 12, -96 - k(i) + i * 6, 18, 30); g(hot[1], -114 + i * 12, -87 - k(i) + i * 6, 12, 18); } else g('#3a3844', -108, -78, 36, 12); // 꼬리
      g(INK, -78, -96, 150, 60); g('#2a2430', -75, -93, 144, 54); g('#3e3646', -75, -93, 144, 12); g('#1c1822', -75, -51, 144, 12); for (let i = 0; i < 5; i++) g(hot[0], -57 + i * 24, -66 + i % 2 * 9, 12, 3); // 몸통과 이글거리는 금
      for (let i = 0; i < 8; i++) { const h = o.cold ? 6 : 15 + k(i); g(hot[0], -63 + i * 15, -96 - h, 15, h + 3); if (!o.cold) { g(hot[1], -60 + i * 15, -93 - h / 2, 9, h / 2 + 3); g(hot[2], -57 + i * 15, -93, 3, 6); } } // 등의 갈기
      const m = o.act ? 12 : 0; g(INK, 45, -132, 66, 60); g('#2a2430', 48, -129, 60, 54); g('#3e3646', 48, -129, 60, 9); g(INK, 51, -156, 18, 30); g('#2a2430', 54, -153, 12, 27); g(INK, 84, -153, 18, 27); g('#2a2430', 87, -150, 12, 24); // 머리와 귀
      g(INK, 99, -108, 42, 30); g('#3e3646', 99, -105, 39, 15); g(INK, 129, -108, 12, 9); g(INK, 96, -84 + m, 42, 12); g('#4a2a30', 99, -84 + m, 33, 6); for (let i = 0; i < 4; i++) g('#fff8e8', 102 + i * 9, -90, 6, 6); // 주둥이와 이빨
      g(o.cold ? '#9cd8ff' : '#ffe08a', 78, -114, 15, 9); g(INK, 87, -114, 3, 9);
      if (o.sun) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr(255, 200, 90), x + (face < 0 ? -126 : 126) - 75, y + by - 153, 150, 150); ctx.restore(); g('#ffb040', 108, -99, 39, 33); g('#fff0b0', 114, -93, 27, 21); }
      if (o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45; g('#ffffff', -75, -129, 183, 90); ctx.restore(); }
      if (o.cold) for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1; ctx.globalAlpha = 0.5 * (1 - u); g('#ffffff', -60 + i * 30, -100 - Math.round(u * 24) * 3, 18, 9); ctx.globalAlpha = 1; } },
    over(R, t) { // 해를 물면 어두워진다. 눈과 물린 해만 보인다
      if (R.dark < 0.02) return; const f = R.boss, p = state.p, s = f.face < 0 ? -1 : 1, cx = state.cam.x, cy = state.cam.y; ctx.save(); const g = ctx.createRadialGradient(p.x, p.y - 40, 90, p.x, p.y - 40, 330); g.addColorStop(0, `rgba(6,6,20,${0.35 * R.dark})`); g.addColorStop(1, `rgba(6,6,20,${tune.bul2_dark * R.dark})`); ctx.fillStyle = g; ctx.fillRect(cx - 20, cy - 20, W + 40, H + 40);
      for (const g2 of posts()) if (R.puddles.length === 0 && !(R.ice[g2.i] > 0)) { ctx.globalAlpha = 0.25 * R.dark; ctx.fillStyle = '#9cd8ff'; ctx.fillRect(g2.x - 27, g2.y - 126, 6, 120); }
      ctx.globalAlpha = R.dark; const q = brush(f.x, f.y, f.face < 0), [mx, my] = MOTION.has('bulgae') ? B.mouth(MOTION.pose('bulgae', f, t)) : [126, -83], ex = MOTION.has('bulgae') ? mx - 21 : 75, ey = MOTION.has('bulgae') ? my - 27 : -117; q('#ffe08a', ex, ey, 21, 12); q('#ffffff', ex + 6, ey + 3, 6, 6); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr(255, 170, 60), f.x + s * (ex + 11) - 60, f.y + ey - 53, 120, 120); ctx.drawImage(glowSpr(255, 200, 90), f.x + s * mx - 60, f.y + my - 60, 120, 120); ctx.restore(); },
    hud(R) { const f = R.boss, need = R.sun > 0 ? Math.max(0, Math.ceil((1 - (R.sunHp - f.hp) / (f.hpMax * tune.bul2_sun_part)) * 100)) : 0, s = R.sun > 0 ? ` · 해를 물었다! 뱉을 때까지 ${need}% (${Math.ceil(R.sun)}초)` : cold(f) ? ` · 불이 꺼졌다! 지금 때리세요 ${Math.ceil(f.cold)}초` : R.puddles.length ? ' · 웅덩이로 꾀어내세요' : f.phase >= 2 ? ' · 성났다' : '';
      textO(`불개${s}`, 516, 594, 17, cold(f) ? UI.gold : R.sun > 0 ? '#ffd070' : R.puddles.length ? '#9cd8ff' : '#ffb0a0', 'left', true); text('약점: 물', 1048, 594, 13, TYPE_COL['물'], 'right'); },
    pose(x, y, t) { B.body(x, y, -1, t, { act: Math.floor(t) % 2 }); },
    result: { title: '불개를 물리쳤다!' },
  };
  (window.BOSSX = window.BOSSX || {}).bulgae = B;
})();
