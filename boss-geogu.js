// PROTOTYPE - NOT FOR PRODUCTION
// 구름재의 보스 거구귀: 윗입술은 하늘에, 아랫입술은 땅에 닿는 큰 입 (TO100-DEV-001). 그림은 임시로 코드로 그린다.
// 입을 다물면 칼이 잘 들지 않는다. 들이마시려고 입을 벌렸을 때가 약하고, 그때 빈터의 구름종을 치면 사레가 들려 크게 멍해진다.
//   1단계 물기와 들이마시기 · 2단계 두 입술 내리찍기(안전한 띠 하나)와 구름 뱉기 · 3단계 삼킨 달을 뱉어 낸다, 잇달아 문다
// 종은 한 번 치면 한동안 쉰다. 종을 안 쳐도 이길 수는 있다. index.html이 BOSSX.geogu의 함수들을 부른다. 수치는 config.js의 geo_ 줄들
(() => {
  const N = window.NBOSS, { cd, boss, retarget, won } = N, bells = () => REGION.LAIR_BELLS.map(([x, y], i) => ({ i, x: (x + 0.5) * TS, y: (y + 1) * TS }));
  const brush = (x, y) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; };
  const nearBell = r => bells().find(g => Math.hypot(state.p.x - g.x, state.p.y - g.y) < r), sucking = f => !!f.tele && f.tele.kind === 'suck';
  const clampIn = f => { const L = REGION.LAIR; f.x = Math.max((L.x0 + 4) * TS, Math.min((L.x1 - 3) * TS, f.x)); f.y = Math.max((L.y0 + 5) * TS, Math.min((L.y1 - 4) * TS, f.y)); };
  const B = {
    zone: '구름 위 빈터', music: 'raidTiger', top: 190, sealH: 190, bells,
    phases: ['', '거구귀의 두 입술이 하늘과 땅을 친다! 비어 있는 띠로 피하세요', '거구귀가 삼킨 달을 뱉는다! 들이마실 때를 놓치지 마세요'],
    canStart: () => REGION.id === 'gureum' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), f = boss('geogu', tune.geo_hp, tune.geo_atk, 18, { bite: 2, suck: 5, lips: 3, spit: 4, moon: 2, stun: 0, jaw: 0, combo: 0 });
      state.raid = { boss: f, kind: 'geogu', bots: [tank, heal], t: 0, rest: [0, 0, 0], ringT: [0, 0, 0], fogs: [], fogT: 0, told: 0, choke: 0 }; sfx.bossIntro(); state.shake = 10;
      toast('하늘만 한 입이 다물려 있다! 들이마시려고 벌릴 때 구름종을 치세요', UI.red, 5); addChat(tank.name, '입을 다물면 바위 같아요! 벌릴 때까지 버팁시다!', UI.text); addChat(heal.name, '들이마실 때 종을 치면 사레가 들려요~', UI.text); events.push({ t: 'geogu_start' });
    },
    phase(f, n) { f.stun = 0; f.combo = 0; if (n === 2) f.lips = 0.8; else { f.moon = 0.8; f.suck = 4; } },
    use() {
      const R = state.raid, f = R.boss, g = nearBell(100); if (f.dead || !g) return null; if (R.rest[g.i] > 0) return { label: `종이 아직 떤다 (${Math.ceil(R.rest[g.i])}초)`, fn: () => toast('다른 종으로 가세요', UI.dim, 1.5) };
      return { label: sucking(f) ? '구름종 치기!' : '구름종 치기', fn: () => B.ring(R, g) };
    },
    ring(R, g) {
      const f = R.boss; R.rest[g.i] = tune.geo_rest; R.ringT[g.i] = 1.6; sfx.sealed(); state.fx.push({ k: 'ring', x: g.x, y: g.y - 50, r: 300, col: [220, 236, 255], t: 0, life: 0.7 }); const was = R.fogs.length; R.fogs = R.fogs.filter(o => Math.hypot(o.x - g.x, o.y - g.y) > 330);
      if (!sucking(f)) { pop(g.x, g.y - 130, was > R.fogs.length ? '구름이 걷혔다' : '입을 벌릴 때 치세요', '#d8ecff', 18); return; }
      B.drop(f); f.stun = tune.geo_choke; R.choke++; state.shake = 14; sfx.strong(); sfx.broke(); burst(f.x, f.y - 90, '#fff0b0', 60, 420); pop(f.x, f.y - 210, '켁! 사레가 들렸다!', UI.gold, 28); events.push({ t: 'choke' });
    },
    /** 자동 조작 점검용: 지금 가 있을 자리 */
    hint(react) { const R = state.raid, f = R.boss, T = f.tele, on = T && T.kind === 'suck' && T.t > react, p = state.p; if (f.stun > 0 || !(on || (f.suck < 2 && !T))) return null; const g = bells().filter(g => !(R.rest[g.i] > 0)).sort((a, b) => dist(a, p) - dist(b, p))[0]; return g ? { x: g.x, y: g.y + 28, r: 40, act: on } : null; },
    drop(f) { if (f.tele) { state.tele = state.tele.filter(tl => !f.tele.list.includes(tl)); f.tele = null; } },
    hit(e, att) { const R = state.raid, m = e.stun > 0 ? tune.geo_choked : sucking(e) ? tune.geo_open : tune.geo_guard; if (m === tune.geo_guard && att === state.p && !(state.t - R.told < 1.2)) { R.told = state.t; pop(e.x, e.y - 190, '다문 입', '#c8d0d8', 18); } return m; },
    update(R, dt) {
      const f = R.boss, p = state.p, L = REGION.LAIR; f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      for (let i = 0; i < 3; i++) { R.rest[i] = Math.max(0, R.rest[i] - dt); R.ringT[i] = Math.max(0, R.ringT[i] - dt); }
      f.jaw += ((sucking(f) || f.stun > 0 ? 1 : f.act > 0 ? 0.6 : f.tele ? 0.3 : 0) - f.jaw) * Math.min(1, dt * 8);
      for (const o of R.fogs) o.t += dt; R.fogs = R.fogs.filter(o => o.t < tune.geo_fog_time); if ((R.fogT -= dt) <= 0) { R.fogT = 0.7; for (const x of friends()) if (R.fogs.some(o => Math.hypot(o.x - x.x, (o.y - x.y) * 1.25) < 80)) hurtFriend(x, f.atk, '나무', tune.geo_fog_mult); } // 뱉어 놓은 매운 구름
      if (bossRoaring(f, dt)) return; if (f.stun > 0) { f.stun -= dt; return; }
      if (f.tele) { const T = f.tele; T.t += dt;
        if (T.kind === 'suck') for (const x of friends()) { if (x === p && (p.roll > 0 || p.dead)) continue; const d = dist(f, x) || 1; if (d < 70) continue; const v = tune.geo_pull * (0.5 + 0.5 * T.t / T.dur) * (x === p ? 1 : 0.6) * dt; move(x, (f.x - x.x) / d * v, (f.y + 30 - x.y) / d * v, 14, x === p ? 'p' : 'ally'); }
        if (T.t >= T.dur) B.resolve(R); return; }
      const tg = retarget(R, dt); if (!tg) return; const d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d; f.face = dx > 0 ? 1 : -1; for (const k of ['bite', 'suck', 'lips', 'spit', 'moon']) f[k] -= dt;
      if (f.combo > 0 && f.act <= 0) { f.combo--; bossTele(f, '잇달아 물기', 'bite', [{ shape: 'front', cx: f.x + dx * 105, cy: f.y + dy * 85, r: 135 }], { dx, dy }, 0.62); return; }
      if (f.suck <= 0) { f.suck = cd(tune.geo_suck_cd); bossTele(f, '들이마시기', 'suck', [{ shape: 'circle', cx: f.x, cy: f.y + 20, r: 165 }], {}, tune.geo_suck); if (!R.sayS) { R.sayS = true; toast('입을 벌렸다! 지금 치거나 구름종을 치세요', UI.gold, 3); } return; }
      if (f.phase >= 2 && f.lips <= 0) { // 위아래 입술: 가로 띠 넷 가운데 하나만 비워 둔다
        f.lips = cd(tune.geo_lips_cd); const y0 = (L.y0 + 2) * TS, hgt = (L.y1 - L.y0 - 3) * TS / 4, now = Math.max(0, Math.min(3, Math.floor((p.y - y0) / hgt))), safe = Math.max(0, Math.min(3, now + (rng() < 0.5 ? -1 : 1))), x = (L.x0 + 1) * TS, len = (L.x1 - L.x0 - 1) * TS;
        bossTele(f, '하늘 입술 땅 입술', 'lips', [0, 1, 2, 3].filter(i => i !== safe).map(i => ({ shape: 'line', x, y: y0 + (i + 0.5) * hgt, dx: 1, dy: 0, len, w: hgt - 34 })), {}, tune.geo_lips_t); return; }
      if (f.phase >= 3 && f.moon <= 0) { f.moon = cd(tune.geo_moon_cd); const fr = friends(), S = [{ shape: 'circle', cx: p.x, cy: p.y, r: 85 }]; for (let i = 0; i < 5; i++) { const o = fr[i % fr.length], a = rng() * 6.28, r = 130 + rng() * 150; S.push({ shape: 'circle', cx: o.x + Math.cos(a) * r, cy: o.y + Math.sin(a) * r * 0.75, r: 85 }); } bossTele(f, '달 조각 뱉기', 'moon', S, {}, 1.15); return; }
      if (f.phase >= 2 && f.spit <= 0) { f.spit = cd(tune.geo_spit_cd); bossTele(f, '매운 구름', 'spit', friends().slice(0, 3).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 80 })), {}, 1.05); return; }
      if (d < 175 && f.bite <= 0) { f.bite = cd(tune.geo_bite_cd); if (f.phase >= 3) f.combo = 2; bossTele(f, '덥석 물기', 'bite', [{ shape: 'front', cx: f.x + dx * 105, cy: f.y + dy * 85, r: 135 }], { dx, dy }, 0.9); return; }
      if (d > 110) { const v = tune.geo_speed * (f.phase >= 3 ? 1.2 : 1) * dt; f.x += dx * v; f.y += dy * v; clampIn(f); f.walk += dt * 5; }
    },
    resolve(R) {
      const f = R.boss, T = f.tele; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); f.act = T.kind === 'bite' && f.combo > 0 ? 0.3 : 0.5; sfx.hit(); state.shake = Math.max(state.shake, T.kind === 'lips' ? 13 : 7); bossFx('geogu', T.kind, T.list);
      for (const x of friends().filter(x => T.list.some(tl => inTele(tl, x)))) hurtFriend(x, f.atk, '나무', { bite: 1.45, suck: 2.1, lips: 1.6, spit: 1.2, moon: 1.4 }[T.kind]);
      if (T.kind === 'bite') { f.x += T.dx * 50; f.y += T.dy * 40; clampIn(f); }
      if (T.kind === 'spit') for (const tl of T.list) { if (R.fogs.length >= 9) R.fogs.shift(); R.fogs.push({ x: tl.cx, y: tl.cy, t: 0 }); }
      if (T.kind === 'moon') for (const tl of T.list) burst(tl.cx, tl.cy - 20, '#ffe49a', 12, 220);
    },
    down() { const R = state.raid, first = BTIER.first('geogu'); R.fogs = []; burst(R.boss.x, R.boss.y - 60, '#ffeeb0', 80, 460); if (first) { toast('푸른 옷의 아이가 달 조각을 안고 걸어 나왔다', '#9ce0ff', 6); giveGrowth({ ember: 1, moon: 1 }, '하늘을 문 입'); } won(R, 'geogu', '거구귀'); },
    hard: { name: '닫히는 턱', say: '먼저 닫힌 쪽으로 넘어가세요', busy: R => R.fogs.length > 3, beats: (R, f, p) => { const x = p.x, y = p.y, s = rng() < 0.5 ? 1 : -1; return [s, -s].map((o, i) => ({ at: i * 1.0, dur: 1.25, make: () => [{ shape: 'line', x: x - 560, y: y + o * 88, dx: 1, dy: 0, len: 1120, w: 168 }] })); } },
    // ---- 그림 ----
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'geogu' ? state.raid : null; for (const g of bells()) if (near(g.x, g.y)) L.push({ y: g.y, d: () => { const on = !!R && R.ringT[g.i] > 0; if (!BROOM.dev('geogu-bell', on, g.x + (on ? Math.round(Math.sin(t * 40)) * 3 : 0), g.y + 6)) REGION.cloud.bell(g.x, g.y, t, on); if (R && R.rest[g.i] > 0) bar(g.x - 30, g.y + 8, 60, 6, 1 - R.rest[g.i] / tune.geo_rest, null, '#9ab8d8'); } }); if (!R) return; const f = R.boss;
      for (const o of R.fogs) L.push({ y: o.y + 30, d: () => { ctx.globalAlpha = 0.75 * Math.min(1, (tune.geo_fog_time - o.t) * 1.5); ctx.imageSmoothingEnabled = false; ctx.drawImage(REGION.cloud.puff(), Math.round((o.x - 100) / 3) * 3 + Math.round(Math.sin(t * 2 + o.x)) * 3, Math.round((o.y - 80) / 3) * 3, 200, 112); ctx.globalAlpha = 0.5; const q = brush(o.x, o.y); q('#c86ab0', -36, -12, 72, 6); q('#8a4a90', -24, 0, 48, 6); ctx.globalAlpha = 1; } });
      if (!f.dead || state.raidWin) L.push({ y: f.y + 4, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); B.body(f.x, f.y, f.face, t, { jaw: f.jaw, suck: sucking(f), stun: f.stun > 0, walk: f.walk, moon: f.phase >= 3, flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, src: f }); ctx.globalAlpha = 1; } });
    },
    body(x, y, face, t, o) { // 큰 머리 하나: 위아래로 벌어지는 입, 작은 눈, 짧은 다리. 입안에 푸른 옷의 아이가 보인다
      if (MOTION.has('geogu')) { B.pic(x, y, face, t, o); return; }
      shadowAt(x, y, 210); const j = Math.round((o.jaw || 0) * 28) * 3, b = Math.round(Math.sin(t * 2)) * 3, q0 = brush(x, y), q = (c, a, v, w, h) => q0(c, face < 0 ? -a - w : a, v, w, h), s = Math.round(Math.sin(o.walk || 0) * 2) * 3;
      for (const [a, k] of [[-54, s], [24, -s]]) { q(INK, a, -24 - Math.max(0, k), 36, 27); q('#4c4438', a + 3, -21 - Math.max(0, k), 30, 21); }
      const up = -66 - j + b; q(INK, -93, -60, 186, 45); q('#6a7a5a', -90, -57, 180, 39); q('#8ca078', -90, -57, 180, 6); q('#46523c', -90, -30, 180, 12); // 아랫입술
      if (j > 6) { q('#3a1420', -84, up + 6, 168, j + 9); q('#6a2434', -72, -66, 144, 9); q('#d86a7a', -42, -69, 84, 12); q('#f09aa4', -42, -69, 60, 3); if (j > 45) { const c = Math.round(Math.sin(t * 5)) * 3; q('#1e4a8a', -9, -87, 21, 24); q('#4a8ae0', -9, -87, 9, 24); q('#f0d0b0', -6, -102, 15, 15); q('#20202c', -6, -105, 15, 6); q('#f0d0b0', 12, -93 + c, 9, 6); if (o.moon) { q('#ffe49a', -54, -87, 21, 21); q('#fff8d8', -51, -84, 9, 9); } } }
      for (let i = 0; i < 7; i++) { q('#f0ead8', -78 + i * 24, -69, 12, 12); if (j > 6) q('#f0ead8', -78 + i * 24, up + 6, 12, 15); }
      q(INK, -99, up - 78, 198, 87); q('#6a7a5a', -96, up - 75, 192, 81); q('#8ca078', -96, up - 75, 192, 12); q('#a8bc90', -84, up - 75, 90, 6); q('#46523c', -96, up - 9, 192, 15); q('#b05a5a', -96, up, 192, 6); // 윗입술과 머리
      for (let i = 0; i < 6; i++) q('#58664a', -84 + i * 31, up - 48 + i % 2 * 15, 12, 6); q(INK, -39, up - 57, 24, 21); q(INK, 33, up - 57, 24, 21); q(o.stun ? '#8a8a8a' : '#ffd050', -36, up - 54, 18, 15); q(o.stun ? '#8a8a8a' : '#ffd050', 36, up - 54, 18, 15); q(INK, -27, up - 51, 6, 9); q(INK, 45, up - 51, 6, 9); q('#d8e0c8', 0, up - 36, 21, 12); q(INK, 3, up - 30, 6, 6); q(INK, 12, up - 30, 6, 6);
      for (let i = 0; i < 9; i++) q('#2c3428', -87 + i * 21, up - 90 - (i * 5 % 3) * 6, 9, 21); if (o.suck) for (let i = 0; i < 10; i++) { const u = 1 - (t * 1.4 + i / 10) % 1, a = i * 2.3; q0(i % 2 ? '#eaf4fc' : '#b8d0e8', Math.round(Math.cos(a) * u * 250 / 3) * 3, Math.round((Math.sin(a) * u * 150 - 60) / 3) * 3, 24, 6); }
      if (o.stun) for (let i = 0; i < 3; i++) q0('#ffe070', Math.round(Math.cos(t * 4 + i * 2.1) * 26) * 3, up - 105 + Math.round(Math.sin(t * 4 + i * 2.1) * 3) * 3, 12, 12);
      if (o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; q('#ffffff', -96, up - 75, 192, 81); ctx.restore(); }
    },
    /** 새 그림: 입을 벌린 정도(jaw)가 곧 약점이라, 걸을 때도 다문 입으로 들썩이며 걷고 걷기 그림은 입을 벌리고 들이마실 때 쓴다 */
    pic(x, y, face, t, o) {
      const S = MOTION.set('geogu'), f = o.src, j = o.jaw || 0, wide = j > 0.62, sp = wide ? S.walks[Math.floor(t * 6) % 4] : j > 0.22 ? S.acts[3] : f && f.act > 0 ? S.acts[2] : S.idles[Math.floor(t * 3) % 4], hop = f && walking(f) && !wide ? -Math.abs(Math.round(Math.sin((o.walk || 0) * 1.6) * 3)) * 2 : 0, q = brush(x, y);
      MOTION.boss('geogu', x, y, face, t, { sp, dy: hop, flash: o.flash });
      if (o.moon && j > 0.22) { const r = 60 + Math.round(Math.sin(t * 5) * 4) * 3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.75; ctx.drawImage(glowSpr(255, 232, 150), x - r, y - 84 - r, r * 2, r * 2); ctx.restore(); } // 삼킨 달이 목 안에서 빛난다
      if (o.suck) for (let i = 0; i < 10; i++) { const u = 1 - (t * 1.4 + i / 10) % 1, a = i * 2.3; q(i % 2 ? '#eaf4fc' : '#b8d0e8', Math.round(Math.cos(a) * u * 250 / 3) * 3, Math.round((Math.sin(a) * u * 150 - 60) / 3) * 3, 24, 6); }
      if (o.stun) for (let i = 0; i < 3; i++) q('#ffe070', Math.round(Math.cos(t * 4 + i * 2.1) * 26) * 3, -240 + Math.round(Math.sin(t * 4 + i * 2.1) * 3) * 3, 12, 12);
    },
    over(R, t) { const f = R.boss; if (f.dead) return; const on = sucking(f); for (const g of bells()) if (!(R.rest[g.i] > 0)) { if (on && Math.floor(t * 4) % 2) textO('▼ 종', g.x, g.y - 124, 22, UI.gold, 'center', true); else if (dist(g, state.p) < 420) textO('구름종', g.x, g.y - 124, 15, '#d8ecff', 'center', true); } if (f.stun > 0) bar(f.x - 60, f.y - (MOTION.has('geogu') ? 268 : 240), 120, 7, f.stun / tune.geo_choke, null, UI.gold); },
    hud(R) { const f = R.boss, n = R.rest.filter(v => !(v > 0)).length; textO(`거구귀 · ${f.stun > 0 ? `사레가 들렸다! 마음껏 치세요 ${Math.ceil(f.stun)}초` : sucking(f) ? (n ? '입을 벌렸다! 종을 치세요' : '입을 벌렸다! 지금 치세요') : '다문 입은 단단하다 · 벌릴 때를 노리세요'} · 종 ${n}/3`, 516, 594, 16, f.stun > 0 || sucking(f) ? UI.gold : '#c8d8c0', 'left', true); text('약점: 불', 1048, 594, 13, TYPE_COL['불'], 'right'); },
    pose(x, y, t) { B.body(x, y + 40, -1, t, { jaw: 0.5 + 0.5 * Math.sin(t * 1.5), moon: true }); },
    result: { title: '거구귀가 입을 다물었다!' },
  };
  (window.BOSSX = window.BOSSX || {}).geogu = B;
})();
