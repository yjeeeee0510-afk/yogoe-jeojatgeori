// PROTOTYPE - NOT FOR PRODUCTION
// 황천나루의 마지막 보스 삼천갑자 동방삭: 십팔만 년을 달아난 사람 (TO100-DEV-001). 그림은 임시로 코드로 그린다.
// 가끔 사라져 똑같은 얼굴 넷으로 숨는다. 그때는 누구를 쳐도 소용없다. 마당 가의 물대야에서 숯을 씻으면 참지 못하고 입을 열어 크게 멍해진다.
//   1단계 노인: 지팡이와 복숭아 · 2단계 젊은이: 명부 장 넘기기 · 3단계 아이: 지나간 공격이 한 번 더 온다(되감기)
// 숯을 씻지 않으면 한참 뒤 스스로 나오면서 상처를 조금 되돌린다. index.html이 BOSSX.dongbang의 함수들을 부른다. 수치는 config.js의 dong_ 줄들
(() => {
  const N = window.NBOSS, { cd, boss, retarget, won } = N, TAU = Math.PI * 2, coals = () => REGION.COALS.map(([x, y], i) => ({ i, x: (x + 0.5) * TS, y: (y + 0.5) * TS }));
  const brush = (x, y) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; };
  const clampIn = o => { const L = REGION.LAIR; o.x = Math.max((L.x0 + 4) * TS, Math.min((L.x1 - 3) * TS, o.x)); o.y = Math.max((L.y0 + 4) * TS, Math.min((L.y1 - 4) * TS, o.y)); return o; };
  const drop = f => { if (f.tele) { state.tele = state.tele.filter(tl => !f.tele.list.includes(tl)); f.tele = null; } }, unecho = R => { if (R.echo) { state.tele = state.tele.filter(tl => !R.echo.list.includes(tl)); R.echo = null; } };
  const MULT = { staff: 1.45, peach: 1.35, page: 1.5, ring: 1.4 };
  const B = {
    zone: '명부 마당', music: 'raidTiger', top: 180, sealH: 170, coals,
    phases: ['', '동방삭이 젊어졌다! 명부를 넘겨 이름을 지운다', '동방삭이 아이가 되었다! 지나간 공격이 한 번 더 온다'],
    canStart: () => REGION.id === 'hwangcheon' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), f = boss('dongbang', tune.dong_hp, tune.dong_atk, 20, { staff: 2, peach: 4, page: 3, ring: 6, hide: tune.dong_hide_first, stun: 0 });
      state.raid = { boss: f, kind: 'dongbang', bots: [tank, heal], t: 0, rest: [0, 0, 0], wash: 0, washAt: -1, men: null, hideT: 0, echo: null, told: 0, laughs: 0 }; sfx.bossIntro(); state.shake = 10;
      toast('삼천갑자 동방삭! 사라지면 물대야에서 숯을 씻으세요', UI.red, 5); addChat(tank.name, '저 할아버지가 십팔만 살이라고요?', UI.text); addChat(heal.name, '숨으면 찾지 말고 숯을 씻어요~ 궁금해서 못 참는대요', UI.text); events.push({ t: 'dongbang_start' });
    },
    phase(f, n) { const R = state.raid; unecho(R); drop(f); R.men = null; R.wash = 0; f.stun = 0; f.hide = Math.max(f.hide, 5); burst(f.x, f.y - 60, '#ffe0a0', 60, 420); if (n === 2) f.page = 1; else f.ring = 1.5; },
    /** 숨는다: 진짜와 똑같은 얼굴 셋이 함께 선다 */
    vanish(R) {
      const f = R.boss, L = REGION.LAIR, cx = (L.x0 + L.x1 + 1) / 2 * TS, cy = ((L.y0 + L.y1 + 1) / 2 - 1.5) * TS, a0 = rng() * TAU; drop(f); unecho(R); const S = [0, 1, 2, 3].map(i => clampIn({ x: cx + Math.cos(a0 + i * TAU / 4) * 300, y: cy + Math.sin(a0 + i * TAU / 4) * 170, t: 1 + i * 0.7 }));
      for (const o of [f, ...S]) burst(o.x, o.y - 60, '#c8c0e8', 22, 240); R.men = S; R.real = Math.floor(rng() * 4); f.x = S[R.real].x; f.y = S[R.real].y; R.hideT = tune.dong_hide_time; R.wash = 0; sfx.wave(); events.push({ t: 'hide' });
      if (!R.sayH) { R.sayH = true; toast('똑같은 얼굴이 넷! 물대야로 가서 숯을 씻으세요', UI.gold, 4); }
    },
    reveal(R, laugh) {
      const f = R.boss; for (const [i, o] of R.men.entries()) if (i !== R.real) burst(o.x, o.y - 60, '#c8c0e8', 24, 260); R.men = null; R.wash = 0; R.washAt = -1; f.hide = cd(tune.dong_hide_cd);
      if (laugh) { f.stun = tune.dong_laugh; R.laughs++; state.shake = 14; sfx.strong(); sfx.broke(); burst(f.x, f.y - 80, '#ffe0a0', 60, 420); pop(f.x, f.y - 215, ['숯을 씻는다고? 처음 본다!', '삼천갑자에 이런 바보는!', '하하하! 또 씻는가!'][Math.min(2, R.laughs - 1)], UI.gold, 26); events.push({ t: 'laugh' }); }
      else { f.hp = Math.min(f.hpMax, f.hp + f.hpMax * tune.dong_back); f.staff = 0; pop(f.x, f.y - 205, '세월을 되감았다', '#c8a8ff', 24); sfx.heal(); toast('동방삭이 상처를 조금 되돌렸다 · 숨으면 숯을 씻으세요', '#d8c8ff', 3); }
    },
    use() {
      const R = state.raid, f = R.boss, p = state.p, o = coals().find(o => Math.hypot(p.x - o.x, p.y - o.y) < 88); if (f.dead || !o) return null; if (R.rest[o.i] > 0) return { label: `숯이 다 풀렸다 (${Math.ceil(R.rest[o.i])}초)`, fn: () => toast('다른 물대야로 가세요', UI.dim, 1.5) };
      if (R.washAt === o.i) return null; return { label: R.men ? '숯 씻기!' : '숯 씻기', fn: () => { if (!R.men) { toast('동방삭이 숨었을 때 씻으세요', UI.dim, 2); return; } R.washAt = o.i; R.wash = 0; sfx.wave(); } };
    },
    /** 자동 조작 점검용: 지금 가 있을 자리 */
    hint() { const R = state.raid, f = R.boss, p = state.p; if (!R.men || f.dead) return null; const o = R.washAt >= 0 ? coals()[R.washAt] : coals().filter(o => !(R.rest[o.i] > 0)).sort((a, b) => dist(a, p) - dist(b, p))[0]; return o ? { x: o.x, y: o.y + 30, r: 40, act: R.washAt < 0 } : null; },
    hit(e, att) { const R = state.raid; if (R.men) { if (att === state.p && !(state.t - R.told < 1)) { R.told = state.t; pop(state.p.x, state.p.y - 120, '이 얼굴이 아니다', '#c8c0e8', 18); } return 0; } return e.stun > 0 ? tune.dong_weak : tune.dong_guard; },
    update(R, dt) {
      const f = R.boss, p = state.p; f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25); for (let i = 0; i < 3; i++) R.rest[i] = Math.max(0, R.rest[i] - dt);
      if (bossRoaring(f, dt)) return; if (f.stun > 0) { f.stun -= dt; return; }
      if (R.men) { // 숨어 있는 동안: 가짜들이 복숭아씨를 던지고, 숯을 다 씻으면 웃음을 터뜨린다
        if (R.washAt >= 0) { const o = coals()[R.washAt]; if (p.dead || p.roll > 0 || Math.hypot(p.x - o.x, p.y - o.y) > 100) { R.washAt = -1; R.wash = 0; pop(p.x, p.y - 100, '물대야에서 멀어졌다', '#ffb0a0', 16); } else { R.wash += dt; if (Math.floor(R.wash * 5) !== Math.floor((R.wash - dt) * 5)) burst(o.x, o.y - 24, '#8ab0e0', 5, 130); if (R.wash >= tune.dong_wash) { R.rest[o.i] = tune.dong_rest; B.reveal(R, true); return; } } }
        for (const o of R.men) if ((o.t -= dt) <= 0) { o.t = cd(tune.dong_seed_cd); const tg = friends()[Math.floor(rng() * friends().length)]; if (tg) { o.face = tg.x > o.x ? 1 : -1; const tl = { shape: 'circle', cx: tg.x, cy: tg.y, r: 62, fox: true, t: 0, dur: 1 }; state.tele.push(tl); (R.seeds = R.seeds || []).push(tl); } }
        B.seeds(R, dt); if ((R.hideT -= dt) <= 0) B.reveal(R, false); return;
      }
      B.seeds(R, dt); B.echoes(R, dt); if (f.tele) { f.tele.t += dt; if (f.tele.t >= f.tele.dur) B.resolve(R); return; }
      const tg = retarget(R, dt); if (!tg) return; const d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d, a = Math.atan2(dy, dx); f.face = dx > 0 ? 1 : -1; for (const k of ['staff', 'peach', 'page', 'ring', 'hide']) f[k] -= dt;
      if (f.hide <= 0 && !R.echo) { B.vanish(R); return; }
      if (f.phase >= 2 && f.page <= 0) { f.page = cd(tune.dong_page_cd); const n = f.phase >= 3 ? 5 : 3; bossTele(f, '명부 넘기기', 'page', Array.from({ length: n }, (_, i) => ({ shape: 'line', x: f.x, y: f.y, dx: Math.cos(a + (i - (n - 1) / 2) * 0.46), dy: Math.sin(a + (i - (n - 1) / 2) * 0.46), len: 640, w: 74 })), {}, 1.2); return; }
      if (f.phase >= 3 && f.ring <= 0) { f.ring = cd(tune.dong_ring_cd); const k = f.flip = !f.flip; bossTele(f, k ? '한 갑자' : '두 갑자', 'ring', Array.from({ length: k ? 6 : 10 }, (_, i) => ({ shape: 'circle', cx: f.x + Math.cos(i / (k ? 6 : 10) * TAU) * (k ? 120 : 260), cy: f.y + Math.sin(i / (k ? 6 : 10) * TAU) * (k ? 95 : 200), r: k ? 84 : 86 })), {}, 1.2); return; }
      if (f.peach <= 0) { f.peach = cd(tune.dong_peach_cd); const S = friends().slice(0, 3).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 82 })); for (let i = 0; i < 1 + f.phase; i++) { const b = rng() * TAU, r = 120 + rng() * 120; S.push({ shape: 'circle', cx: p.x + Math.cos(b) * r, cy: p.y + Math.sin(b) * r * 0.75, r: 82 }); } bossTele(f, '천도복숭아 던지기', 'peach', S, {}, 1.1); return; }
      if (d < 175 && f.staff <= 0) { f.staff = cd(tune.dong_staff_cd); bossTele(f, '지팡이 휘두르기', 'staff', [{ shape: 'front', cx: f.x + dx * 90, cy: f.y + dy * 72, r: 130 }], {}, 0.85); return; }
      if (d > 105) { const v = tune.dong_speed * (1 + (f.phase - 1) * 0.15) * dt; f.x += dx * v; f.y += dy * v; clampIn(f); f.walk += dt * 7; }
    },
    seeds(R, dt) { for (const tl of R.seeds || []) { tl.t += dt; if (tl.t >= tl.dur) { burst(tl.cx, tl.cy - 10, '#ffb0a0', 12, 200); for (const x of friends()) if (inTele(tl, x)) hurtFriend(x, R.boss.atk, '나무', 0.8); } } if (R.seeds) { state.tele = state.tele.filter(tl => !(R.seeds.includes(tl) && tl.t >= tl.dur)); R.seeds = R.seeds.filter(tl => tl.t < tl.dur); } },
    /** 되감기: 3단계에서는 방금 지나간 공격이 같은 자리에 한 번 더 온다 */
    echoes(R, dt) { const E = R.echo; if (!E) return; E.t += dt; for (const tl of E.list) tl.t = E.t; if (E.t < E.dur) return; unecho(R); bossFx('dongbang', E.kind, E.list); sfx.hit(); for (const x of friends()) if (E.list.some(tl => inTele(tl, x))) hurtFriend(x, R.boss.atk, '나무', MULT[E.kind] * 0.75); },
    resolve(R) {
      const f = R.boss, T = f.tele; drop(f); f.act = 0.45; sfx.hit(); state.shake = Math.max(state.shake, 7); bossFx('dongbang', T.kind, T.list); for (const x of friends()) if (T.list.some(tl => inTele(tl, x))) hurtFriend(x, f.atk, '나무', MULT[T.kind]);
      if (f.phase >= 3 && !R.echo) { const dur = tune.dong_echo; R.echo = { kind: T.kind, t: 0, dur, list: T.list.map(o => ({ ...o, fox: true, t: 0, dur })) }; state.tele.push(...R.echo.list); if (!R.sayE) { R.sayE = true; toast('같은 자리에 한 번 더 온다! 돌아오지 마세요', UI.red, 3); } }
    },
    down() { const R = state.raid, f = R.boss, first = BTIER.first('dongbang'); unecho(R); for (const tl of R.seeds || []) state.tele = state.tele.filter(o => o !== tl); R.seeds = []; R.men = null; burst(f.x, f.y - 60, '#ffe8b0', 90, 480); if (first) { toast('“오래도 달아났구나. 이제 이름을 불러 주게.”', '#ffe0a0', 7); giveGrowth({ ember: 2, moon: 2 }, '돌려받은 세월'); } won(R, 'dongbang', '동방삭'); },
    hard: { name: '삼천 년 발자국', say: '안쪽이 터지면 안으로 들어가세요', busy: R => !!R.men, beats: (R, f) => { const x = f.x, y = f.y, ring = (n, r, z) => () => Array.from({ length: n }, (_, i) => ({ shape: 'circle', cx: x + Math.cos(i / n * Math.PI * 2) * r, cy: y + Math.sin(i / n * Math.PI * 2) * r * 0.8, r: z })); return [{ at: 0, dur: 1.2, make: () => [{ shape: 'circle', cx: x, cy: y, r: 140 }] }, { at: 0.8, dur: 1.2, make: ring(10, 240, 86) }, { at: 1.6, dur: 1.2, make: ring(14, 390, 92) }]; } },
    // ---- 그림 ----
    basin(o, t, R) { if (BROOM.dev('dongbang-tub', !!R && R.washAt === o.i, o.x, o.y + 9, { glow: [150, 190, 255] })) return; const q = brush(o.x, o.y), on = R && R.washAt === o.i, rest = R && R.rest[o.i] > 0; shadowAt(o.x, o.y, 90); q(INK, -42, -27, 84, 33); q('#8a5a38', -39, -24, 78, 27); q('#c08a58', -39, -24, 78, 6); q(rest ? '#242030' : '#5a80c0', -33, -21, 66, 12); if (!rest) q('#a8c8f0', -24 + Math.round(Math.sin(t * 2) * 3) * 3, -18, 21, 3); q(INK, 45, -21, 33, 24); q('#2c2834', 48, -18, 12, 12); q('#4a4454', 60, -12, 15, 12); q('#1c1a24', 51, -9, 12, 9); if (on) { q('#2c2834', -9 + Math.round(Math.sin(t * 14) * 3) * 3, -33, 21, 15); q('#e8f4ff', -21, -30, 6, 6); q('#e8f4ff', 21, -33, 6, 6); } if (rest) bar(o.x - 30, o.y + 12, 60, 5, 1 - R.rest[o.i] / tune.dong_rest, null, '#8a90b8'); else if (on) bar(o.x - 36, o.y - 54, 72, 8, R.wash / tune.dong_wash, null, UI.gold); },
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'dongbang' ? state.raid : null; for (const o of coals()) if (near(o.x, o.y)) L.push({ y: o.y, d: () => B.basin(o, t, R) }); if (!R) return; const f = R.boss, age = f.phase - 1;
      if (R.men) { for (const o of R.men) L.push({ y: o.y, d: () => B.body(o.x, o.y, o.face || (state.p.x > o.x ? 1 : -1), t + o.x, { age, act: o.t < 0.3 }) }); return; }
      if (!f.dead || state.raidWin) L.push({ y: f.y + 4, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); B.body(f.x, f.y, f.face, t, { age, act: !!f.tele || f.act > 0, laugh: f.stun > 0, walk: f.walk, flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, src: f }); ctx.globalAlpha = 1; } });
    },
    body(x, y, face, t, o) { // 흰 도포의 사람 하나. age 0 노인 · 1 젊은이 · 2 아이
      const nk = 'dong' + o.age; if (MOTION.has(nk)) { const N = MOTION.set(nk), T = -N.tall * 2, q = brush(x, y);
        MOTION.boss(nk, x, y, face, t, { ...o, sp: o.laugh ? N.acts[Math.floor(t * 5) % 2 ? 1 : 3] : null, dy: o.laugh ? -Math.abs(Math.round(Math.sin(t * 16) * 2)) * 2 : 0 });
        if (o.laugh) for (let i = 0; i < 3; i++) q('#ffe070', Math.round(Math.cos(t * 4 + i * 2.1) * 18) * 3, T - 18 + Math.round(Math.sin(t * 4 + i * 2.1) * 3) * 3, 12, 12); return; }
      const k = o.age === 2 ? 30 : 0, h = [0, 9, 0][o.age], b = Math.round(Math.sin(t * (o.laugh ? 16 : 2.4)) * (o.laugh ? 2 : 1)) * 3, q0 = brush(x, y), q = (c, a, v, w, g) => q0(c, face < 0 ? -a - w : a, v, w, g), s = Math.round(Math.sin(o.walk || 0) * 2) * 3, hair = o.age ? '#241c2c' : '#e8e4f0', T = -105 + k - h + b;
      shadowAt(x, y, 84); for (const [a, v] of [[-24, s], [6, -s]]) { q(INK, a, -15 - Math.max(0, v), 21, 18); q('#f0ece0', a + 3, -12 - Math.max(0, v), 15, 9); }
      q(INK, -39, T + 24, 78, 81 - k); q('#d8d0e8', -36, T + 27, 72, 72 - k); q('#f4f0fa', -36, T + 27, 24, 72 - k); q('#a89cc0', 21, T + 27, 15, 72 - k); q('#7a4ab0', -36, T + 57 - k / 3, 72, 9); q('#c8a0f0', -9, T + 57 - k / 3, 9, 27); q('#e8c860', 9, T + 33, 9, 9); // 도포와 띠
      const up = o.act ? -18 : 0; q(INK, 30, T + 33 + up, 24, 21); q('#d8d0e8', 33, T + 36 + up, 18, 15); q('#f0d0b0', 45, T + 36 + up, 12, 12); // 팔
      if (o.age === 0) { q(INK, 51, T - 12 + up, 9, 117 - k); q('#a87848', 54, T - 9 + up, 3, 108 - k); q('#a87848', 42, T - 15 + up, 15, 6); } else if (o.age === 1) { q(INK, 48, T + 15 + up, 36, 30); q('#e8dcc0', 51, T + 18 + up, 30, 24); q('#1c1420', 57, T + 21 + up, 3, 18); q('#1c1420', 66, T + 21 + up, 3, 12); } else { q(INK, 48, T + 21 + up, 24, 24); q('#ff9a8a', 51, T + 24 + up, 18, 18); q('#ffd0b8', 51, T + 24 + up, 9, 6); q('#4a8a48', 57, T + 18 + up, 9, 6); }
      q(INK, -30, T - 33, 60, 60); q('#f4d8b8', -27, T - 30, 54, 54); q('#ffe8cc', -27, T - 30, 18, 24); q(hair, -30, T - 36, 60, 18); q(hair, -30, T - 24, 12, 24); if (o.age === 2) { q(hair, -9, T - 51, 18, 18); q('#e05a6a', -9, T - 39, 18, 6); } else { q(INK, -57, T - 33, 114, 9); q('#1c1828', -54, T - 33, 108, 6); q(INK, -24, T - 63, 48, 33); q('#2c2640', -21, T - 60, 42, 30); q('#e8c860', -21, T - 39, 42, 3); } // 머리와 갓
      const eye = o.laugh; q(INK, 0, T - (eye ? 3 : 6), eye ? 12 : 6, eye ? 3 : 9); q(INK, 18, T - (eye ? 3 : 6), eye ? 9 : 6, eye ? 3 : 9); q('#f0a8a0', -6, T + 6, 9, 6); q('#f0a8a0', 21, T + 6, 6, 6); if (eye) { q(INK, 3, T + 9, 18, 12); q('#d84a5a', 6, T + 15, 12, 6); } else q(INK, 6, T + 12, 12, 3); if (o.age === 0) { q('#e8e4f0', -3, T + 18, 30, 33); q('#c0b8d0', 3, T + 24, 3, 24); q('#c0b8d0', 15, T + 24, 3, 24); q('#ffffff', -3, T - 15, 15, 6); q('#ffffff', 18, T - 15, 12, 6); } else if (o.age === 1) q(hair, 6, T + 21, 12, 9);
      if (o.laugh) for (let i = 0; i < 3; i++) q0('#ffe070', Math.round(Math.cos(t * 4 + i * 2.1) * 18) * 3, T - 78 + Math.round(Math.sin(t * 4 + i * 2.1) * 3) * 3, 12, 12); if (o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; q('#ffffff', -39, T - 33, 78, 135 - k); ctx.restore(); }
    },
    over(R, t) { const f = R.boss; if (f.dead) return; if (R.men) { for (const o of coals()) if (!(R.rest[o.i] > 0) && R.washAt < 0) textO(Math.floor(t * 4) % 2 ? '▼ 숯 씻기' : '숯 씻기', o.x, o.y - 66, 18, UI.gold, 'center', true); for (const o of R.men) textO('동방삭', o.x, o.y - (MOTION.has('dong1') ? 216 : 178), 15, '#d8d0f0', 'center', true); } if (f.stun > 0) bar(f.x - 60, f.y - (MOTION.has('dong1') ? 238 : 205), 120, 7, f.stun / tune.dong_laugh, null, UI.gold); },
    hud(R) { const f = R.boss; textO(`${['노인', '젊은이', '아이'][f.phase - 1]} 동방삭 · ${f.stun > 0 ? `웃음이 터졌다! 마음껏 치세요 ${Math.ceil(f.stun)}초` : R.men ? (R.washAt >= 0 ? `숯을 씻는 중 ${Math.round(R.wash / tune.dong_wash * 100)}%` : `숨었다! 숯을 씻으세요 ${Math.ceil(R.hideT)}초`) : f.phase >= 3 ? '지나간 공격이 한 번 더 온다' : '숨으면 물대야로 가세요'}`, 516, 594, 16, f.stun > 0 || R.men ? UI.gold : '#e0d8f8', 'left', true); text('약점: 불', 1048, 594, 13, TYPE_COL['불'], 'right'); },
    pose(x, y, t) { B.body(x, y + 30, -1, t, { age: Math.floor(t / 1.4) % 3, laugh: true }); },
    result: { title: '동방삭이 이름을 내려놓았다!' },
  };
  (window.BOSSX = window.BOSSX || {}).dongbang = B;
})();
