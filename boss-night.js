// PROTOTYPE - NOT FOR PRODUCTION
// 깊은 밤의 보스 둘 (DEEP-DEV-001): 장승골의 그믐 괴오공(46), 소금나루의 그믐 역신(50). 그림은 낮의 것을 물려받고 움직임이 새롭다. 두 번째부터는 사냥꾼 레벨에 맞춰 세지고 가장 빠른 기록을 남긴다.
//   그믐 괴오공: 불 켜진 장승 곁에서만 솟을 자리가 미리 보이고, 불 켜진 장승에만 걸린다(걸리면 그 불은 꺼진다). 2단계부터 어둠을 뿜으면 불 켜진 장승 곁이 안전하다. 기어가며 불을 끈다.
//   그믐 역신: 안개가 등불을 삼키면 헛것이 섞인다. 헛것은 그림자가 없다. 처용 얼굴 앞에 불을 켜면 헛것이 사라지고 진짜가 멈춘다. 3단계에는 밀물.
// index.html이 BOSSX.ogongN·BOSSX.yeoksinN의 함수들을 부른다 (boss-yeoksin.js와 같은 꼴). state·tune 같은 것은 모두 index.html의 것이다.
(() => {
  const D = () => REGION.BOSS, cd = v => v * (0.85 + rng() * 0.3), base = window.BOSSX.yeoksin;
  const grow = key => state.bossWon[key] ? 1 + Math.max(0, state.p.lv - D().lv) * tune.nboss_grow : 1; // 다시 겨룰 때
  const glow = (x, y, r, a, c = [255, 170, 80]) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(glowSpr(...c), x - r, y - r, r * 2, r * 2); ctx.restore(); };
  /** 새 싸움의 보스 하나 */
  const boss = (kind, hp, atk, def, more) => { const at = D().at, k = grow(kind), h = Math.round(hp * k); return { side: 'enemy', boss: true, kind, x: (at[0] + 0.5) * TS, y: (at[1] + 0.5) * TS, hp: h, hpMax: h, ghost: h, atk: atk * k, def, type: D().type, phase: 1, face: -1, hurt: 0, act: 0, t: 0, walk: 0, tele: null, target: null, retarget: 0, dead: false, ...more }; };
  const retarget = (R, dt) => { const f = R.boss; f.retarget -= dt; if (f.retarget <= 0 || !f.target || f.target.hp <= 0 || f.target.dead || f.target.down) { f.retarget = 3; const tank = R.bots[0], fr = friends().filter(x => x !== tank); f.target = tank.hp > 0 && rng() < tune.tank_taunt ? tank : fr.length ? fr[Math.floor(rng() * fr.length)] : tank; } return f.target; };
  const best = key => (state.stats.best || {})[key], clock = s => `${Math.floor(s / 60)}분 ${Math.floor(s % 60)}초`;
  /** 이겼다: 처음에는 큰 보상, 다음부터는 작은 보상과 기록 */
  function won(R, key, name) {
    const f = R.boss, p = state.p, first = !state.bossWon[key], old = best(key), B = D(); f.dead = true; f.hp = 0; f.under = 0; f.stuck = 0; R.fakes = []; R.pools = []; R.fog = 0; R.water = 0; if (state.night) state.night.extra = []; sfx.sealed(); sfx.victory(); state.shake = 12;
    gainXp(Math.round(xpNeed(Math.min(p.lv, B.lv)) * B.xpF * (first ? 1 : tune.nboss_again))); p.gold += Math.round(B.gold * (first ? 1 : tune.nboss_again)); const it = makeGear(p.lv + 1, first ? 3 : 2); p.bag.push(it); if (first) p.potions += 4;
    (state.stats.best = state.stats.best || {})[key] = old ? Math.min(old, R.sec) : R.sec; toast(old && R.sec < old ? `새 기록! ${clock(R.sec)} (예전 ${clock(old)})` : `${name}에게서 얻은 ${it.name} (${EQN()}에서 끼기)`, GEAR.rarity_col[it.r], 5); sfx.rare();
    state.bossWon[key] = true; state.stats[B.time] = R.sec; state.lastBoss = key; questAuto(); save(); events.push({ t: key + '_won' }); state.raidWin = 1.6;
  }

  // ---- 그믐 괴오공 ----
  const posts = () => REGION.LAIR_POSTS.map(([x, y], i) => ({ i, x: x * TS, y: y * TS }));
  const O = {
    zone: '지네 굴', music: 'raidIron', get top() { return foeTop({ kind: 'ogong' }); }, sealH: 170, posts,
    phases: ['', '그믐 괴오공이 어둠을 뿜는다! 불 켜진 장승 곁으로 가세요', '굴 안의 불이 모두 꺼졌다! 땅파기가 잇달아 온다'],
    canStart: () => REGION.id === 'jangseungN' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), f = boss('ogongN', tune.ogongN_hp, tune.ogongN_atk, 12, { bite: 2.5, sweep: 4, dive: 3, pool: 4, gloom: 5, under: 0, rise: 0, stuck: 0, post: -1, run: null, trail: [] });
      for (let i = 0; i <= OGONG_SEG * OGONG_GAP / 4; i++) f.trail.push({ x: f.x + i * 1.5, y: f.y - i * 3.6 });
      state.raid = { boss: f, kind: 'ogongN', bots: [tank, heal], t: 0, sec: 0, pools: [], fire: [0, 0, 0, 0] };
      sfx.bossIntro(); state.shake = 8; toast(`장승에 불을 켜야 솟을 자리가 보인다 · 장승 곁에서 ${KEYN()}`, UI.red, 5);
      addChat(tank.name, '깜깜해서 어디서 솟는지 안 보여요! 장승에 불을 켜 주세요!', UI.text); addChat(heal.name, '불 켜진 장승 옆으로 꾀면 이빨이 걸려요~', UI.text); events.push({ t: 'ogongN_start' });
    },
    phase(f, n) { const R = state.raid; if (n === 2) f.gloom = 1.5; else { R.fire = [0, 0, 0, 0]; f.dive = 1.5; sfx.broke(); } },
    lit: (R, o, r) => posts().find(q => R.fire[q.i] > 0 && Math.hypot(q.x - o.x, q.y - o.y) < r),
    use() {
      const R = state.raid, p = state.p; if (R.boss.dead) return null; const o = posts().filter(o => Math.hypot(p.x - o.x, p.y - o.y) < 95).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (!o || R.fire[o.i] > tune.ogongN_fire * 0.5) return null;
      return { label: '장승에 불 켜기', fn: () => { R.fire[o.i] = tune.ogongN_fire; sfx.fire(); burst(o.x, o.y - 80, '#ffd070', 22, 200); pop(o.x, o.y - 140, '불이 켜졌다', '#ffd890', 20); const T = R.boss.tele; if (T && T.dark && O.lit(R, T.at, tune.ogongN_see)) O.reveal(T); } };
    },
    out(R, i) { if (!(R.fire[i] > 0)) return; R.fire[i] = 0; const o = posts()[i]; burst(o.x, o.y - 80, '#8a8a9a', 14, 140); pop(o.x, o.y - 140, '불이 꺼졌다', UI.dim, 18); sfx.broke(); },
    reveal(T) { T.dark = false; for (const tl of T.list) state.tele.push(tl); sfx.warn(); },
    dive(R, k) { // 어둠 속에서 땅을 파면 솟을 자리가 마지막 순간에야 보인다
      const f = R.boss, p = state.p, tg = !p.dead ? p : f.target || f, at = { x: tg.x, y: tg.y }; f.under = tune.ogongN_dive_time * k; f.run = null; burst(f.x, f.y - 10, '#6a5a7a', 24, 260); if (AFX) fxAdd(AFX.make('b_dig', f.x, f.y)); sfx.wave(); state.shake = 5;
      bossTele(f, '그믐 땅파기', 'dive', [{ shape: 'circle', cx: at.x, cy: at.y, r: 115 }], { at }, f.under); if (!O.lit(R, at, tune.ogongN_see)) { f.tele.dark = true; state.tele = state.tele.filter(tl => !f.tele.list.includes(tl)); }
    },
    rise(R) {
      const f = R.boss, T = f.tele; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); f.act = 0.45; f.under = 0; f.rise = 0.5; sfx.hit(); state.shake = Math.max(state.shake, 7); bossFx('ogong', 'dive', T.list);
      const ox = f.x, oy = f.y; f.x = T.at.x; f.y = T.at.y; if (blocked(f.x, f.y, 30, 'ogongN')) { f.x = ox; f.y = oy; } f.trail = []; for (let i = 0; i <= OGONG_SEG * OGONG_GAP / 4; i++) f.trail.push({ x: f.x + Math.cos(i / 26) * i * 0.9, y: f.y + Math.sin(i / 26) * i * 0.6 });
      burst(f.x, f.y - 20, '#a88ac8', 30, 340); for (const x of friends()) if (inTele(T.list[0], x)) hurtFriend(x, f.atk, '나무', 2);
      const o = O.lit(R, f, tune.ogong_stuck_r); f.post = o ? o.i : -1;
      if (o) { f.stuck = tune.ogongN_stuck; f.chain = 0; f.wait = 0; O.out(R, o.i); sfx.strong(); state.shake = 12; pop(f.x, f.y - 130, '장승에 걸렸다!', UI.gold, 26); } else if (f.chain > 0) f.wait = tune.chain_gap;
    },
    hit: () => 1, // 걸렸을 때의 배율은 index.html의 stuck이 곱한다
    update(R, dt) {
      const f = R.boss; R.sec += dt; f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.rise = Math.max(0, f.rise - dt); f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      R.fire = R.fire.map(v => Math.max(0, v - dt)); NIGHT.S().extra = posts().filter(o => R.fire[o.i] > 0).map(o => ({ x: o.x, y: o.y - 60, r: tune.ogongN_see }));
      for (const pl of R.pools) { pl.t += dt; pl.tick -= dt; if (pl.tick <= 0) { pl.tick = 0.5; for (const x of friends()) if (Math.hypot(x.x - pl.x, (x.y - pl.y) * 1.3) < pl.r) hurtFriend(x, f.atk, '나무', 0.4); } } R.pools = R.pools.filter(pl => pl.t < tune.ogong_pool_time);
      if (f.under > 0) { f.under -= dt; const T = f.tele; if (T) { T.t += dt; for (const tl of T.list) tl.t = T.t; if (T.dark && f.under < tune.ogongN_late) O.reveal(T); if (f.under <= 0) O.rise(R); } return; }
      if (bossRoaring(f, dt)) return;
      if (f.stuck > 0) { f.stuck -= dt; if (rng() < dt * 3) burst(f.x, f.y - 30, '#c89058', 2, 100); if (f.stuck <= 0) f.stuck = 0; return; }
      if (f.run) { const Q = f.run, s = Math.min(Q.left, 1150 * dt), ox = f.x, oy = f.y; move(f, Q.dx * s, Q.dy * s, 30, 'ogongN'); Q.left -= s; ogongTrail(f); trailFx(f, 'e_dust'); f.walk += dt * 20; for (const o of posts()) if (Math.hypot(o.x - f.x, o.y - f.y) < 85) O.out(R, o.i); if (Q.left <= 0 || Math.hypot(f.x - ox, f.y - oy) < s * 0.2) f.run = null; return; }
      if (f.tele) { f.tele.t += dt; if (f.tele.t >= f.tele.dur) f.tele.kind === 'gloom' ? O.gloom(R) : ogongResolve(R); return; }
      if (chainWait(f, dt, () => O.dive(R, tune.chain_tele))) return;
      const tg = retarget(R, dt); if (!tg) return; const d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d; f.face = dx > 0 ? 1 : -1;
      if (d > 130) { const w = Math.sin(f.t * 3) * 0.6, sp = 125 * dt; move(f, (dx - dy * w) * sp, (dy + dx * w) * sp, 30, 'ogongN'); f.walk += dt * 8; ogongTrail(f); }
      f.bite -= dt; f.sweep -= dt; f.dive -= dt; f.pool -= dt; f.gloom -= dt;
      if (f.phase >= 2 && f.gloom <= 0) { f.gloom = cd(tune.ogongN_gloom_cd); bossTele(f, '그믐 어둠', 'gloom', [], {}, tune.ogongN_gloom); sfx.drum(); toast('어둠이 밀려온다! 불 켜진 장승 곁으로', '#d0a8ff', 2.4); return; }
      if (f.dive <= 0) { f.dive = cd(tune.ogongN_dive_cd); f.chain = chainFor(f, tune.ogong_dive_n); O.dive(R, 1); return; }
      if (f.phase >= 2 && f.pool <= 0) { f.pool = cd(tune.ogong_pool_cd); bossTele(f, '독 웅덩이', 'pool', friends().slice(0, 5).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 80 })), {}, 1.1); return; }
      if (d < 230 && f.bite <= 0) { f.bite = cd(tune.ogong_bite_cd); bossTele(f, '독니 물기', 'bite', [{ shape: 'front', cx: f.x + dx * 95, cy: f.y + dy * 75, r: 150 }], {}, 1); return; }
      if (f.sweep <= 0) { f.sweep = cd(tune.ogong_sweep_cd); bossTele(f, '백 개의 발', 'sweep', [{ shape: 'line', x: f.x, y: f.y, dx, dy, len: 620, w: 110 }], { dx, dy }, 1.15); }
    },
    gloom(R) { const f = R.boss; f.tele = null; f.act = 0.5; sfx.wave(); state.shake = 12; fxAdd(null, { k: 'ring', x: f.x, y: f.y - 40, r: 720, col: [150, 100, 220], t: 0, life: 0.8 }); for (const x of friends()) if (!O.lit(R, x, tune.ogongN_safe)) hurtFriend(x, f.atk, '나무', x === state.p ? tune.ogongN_gloom_mult : 0.5); else if (x === state.p) pop(x.x, x.y - 120, '불이 막아 주었다', '#ffd890', 20); },
    down() { won(state.raid, 'ogongN', '그믐 괴오공'); },
    ground(R, t) {
      for (const pl of R.pools) if (!(AFX && AFX.pool(ctx, 'p_venom', pl.x, pl.y, t + pl.x, Math.min(1, (tune.ogong_pool_time - pl.t) * 2)))) { ctx.fillStyle = 'rgba(150,200,60,0.5)'; ctx.beginPath(); ctx.ellipse(pl.x, pl.y, pl.r, pl.r / 1.3, 0, 0, TAU); ctx.fill(); }
    },
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'ogongN' ? state.raid : null;
      for (const o of posts()) if (near(o.x, o.y)) L.push({ y: o.y + 1, d: () => NIGHT.drawLamp(o.x, o.y, R && R.fire[o.i] > 0 ? 999 : 0, t, true) });
      if (!R) return; const f = R.boss; if (f.dead && !state.raidWin || f.tele && f.tele.dark) return; L.push({ y: f.y, d: () => { drawOgong(f, t); if (!(f.under > 0) && !f.dead) glow(f.x, f.y - 60, 170, 0.22 + 0.08 * Math.sin(t * 3), [130, 70, 220]); } });
    },
    over(R, t) {
      const T = R.boss.tele; if (!T || T.kind !== 'gloom') return; const k = T.t / T.dur; ctx.save(); ctx.lineWidth = 6;
      for (const o of posts()) { const on = R.fire[o.i] > 0; ctx.globalAlpha = on ? 0.7 + 0.3 * Math.sin(t * 12) : 0.35; ctx.strokeStyle = on ? '#ffd070' : '#8a7aa8'; ctx.beginPath(); ctx.ellipse(o.x, o.y, tune.ogongN_safe, tune.ogongN_safe, 0, 0, TAU); ctx.stroke(); textO(on ? '여기가 안전하다' : '불을 켜세요', o.x, o.y - 150, 18, on ? UI.gold : '#d0c0f0', 'center', true); }
      ctx.globalAlpha = 0.5; ctx.strokeStyle = '#a070e8'; ctx.beginPath(); ctx.arc(R.boss.x, R.boss.y - 40, 40 + 620 * k, 0, TAU); ctx.stroke(); ctx.restore();
    },
    hud(R) {
      const f = R.boss, n = R.fire.filter(v => v > 0).length, s = f.stuck > 0 ? ' · 장승에 걸렸다! 지금 때리세요' : f.under > 0 ? (f.tele && f.tele.dark ? ' · 어둠 속으로 사라졌다' : ' · 솟을 자리가 보인다') : ` · 켜진 장승 ${n}/4`;
      textO(`그믐 괴오공${s}`, 516, 594, 17, f.stuck > 0 ? UI.gold : n ? '#ffd8a0' : '#ffb0a0', 'left', true); text('약점: 불', 1048, 594, 13, TYPE_COL['불'], 'right');
    },
    pose(x, y, t) { ogongPose(x, y + 25, t); glow(x, y - 65, 190, 0.3, [130, 70, 220]); textO(O.result.title, x, 110, 64, UI.gold, 'center', true); } /* 키가 커서 제목을 그림 위에 한 번 더 */,
    result: { title: '그믐 괴오공을 물리쳤다!', time: 'timeOgongN', say: '[봇] 포졸 막걸리왕: 장승 넷이 켜지니 대낮 같았어요! 장승장이에게 알려 드려요' },
  };

  // ---- 그믐 역신 ----
  const gates = () => REGION.LAIR_GATES.map(([x, y], i) => ({ i, x: (x + 0.5) * TS, y: (y + 0.5) * TS }));
  const Y2 = {
    zone: '검은 바위 터', music: 'raidWater', top: base.top, sealH: 190, gates,
    phases: ['', '안개가 짙어진다! 헛것이 셋으로 는다', '바닷물이 밀려든다! 역신이 빨라진다'],
    canStart: () => REGION.id === 'sogeumN' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), f = boss('yeoksinN', tune.yeoksinN_hp, tune.yeoksinN_atk, 14, { touch: 2.5, boil: 4, wind: 6, stun: 0 });
      state.raid = { boss: f, kind: 'yeoksinN', bots: [tank, heal], t: 0, sec: 0, fog: 0, fogK: 0, fogCd: 7, fakes: [], fire: [0, 0, 0, 0], rest: [0, 0, 0, 0], turn: 0, water: 0, tideT: 0 };
      sfx.bossIntro(); state.shake = 8; toast('손님이 다시 문을 두드린다! 나무 공격이 잘 들어요', UI.red, 4); addChat(tank.name, '안개 속에서는 그림자를 보세요! 헛것은 그림자가 없어요!', UI.text); addChat(heal.name, '처용 얼굴 앞에 불을 켜면 헛것이 사라져요~', UI.text); events.push({ t: 'yeoksinN_start' });
    },
    foes: R => R.fakes,
    phase(f, n) { const R = state.raid; Y2.clear(R); R.fogCd = n === 2 ? 1 : 4; if (n === 3) R.tideT = 0; },
    clear(R) { for (const k of R.fakes) burst(k.x, k.y - 60, '#9ad08a', 12, 180); R.fakes = []; R.fog = 0; R.fogCd = cd(tune.yeoksinN_fog_cd); },
    use() {
      const R = state.raid, p = state.p; if (R.boss.dead) return null; const g = gates().find(g => Math.hypot(p.x - g.x, p.y - g.y) < 95); if (!g) return null;
      if (R.rest[g.i] > 0) return { label: `불씨가 모이는 중 (${Math.ceil(R.rest[g.i])}초)`, fn: () => toast('다른 문으로 가 보세요', UI.dim, 1.5) };
      return { label: '처용 얼굴 앞에 불 켜기', fn: () => {
        const f = R.boss, near = k => Math.hypot(k.x - g.x, k.y - g.y) < tune.yeoksinN_see; R.fire[g.i] = tune.yeoksinN_fire; R.rest[g.i] = tune.yeoksinN_rest; sfx.fire(); state.shake = 6; burst(g.x, g.y - 90, '#ffb060', 34, 320); state.fx.push({ k: 'ring', x: g.x, y: g.y - 40, r: tune.yeoksinN_see, col: [255, 180, 100], t: 0, life: 0.8 });
        if (!(R.fog > 0)) { toast('불이 켜졌다 · 안개가 끼면 꺼진다', '#ffd890', 2); return; }
        const gone = R.fakes.filter(near); for (const k of gone) { burst(k.x, k.y - 60, '#9ad08a', 24, 260); pop(k.x, k.y - base.top - 20, '헛것이었다!', UI.dim, 22); } R.fakes = R.fakes.filter(k => !gone.includes(k));
        if (near(f)) { if (f.tele) { state.tele = state.tele.filter(tl => !f.tele.list.includes(tl)); f.tele = null; } f.stun = tune.yeoksinN_found; sfx.strong(); pop(f.x, f.y - base.top - 40, '그림자가 드러났다!', UI.gold, 28); Y2.clear(R); } else toast(R.fakes.length ? '불빛이 닿지 않은 것이 남았다 · 가까이 꾀어 보세요' : '남은 하나가 진짜다!', '#ffd890', 2.5);
      } };
    },
    hit(e, att) { const R = state.raid; if (e.fake) { if (att === state.p && !(e.say > state.t)) { e.say = state.t + 0.8; pop(e.x, e.y - base.top, '그림자가 없다', UI.dim, 18); } return 0; } return R.boss.stun > 0 ? tune.yeoksinN_weak : 1; },
    veil(R) { // 안개가 등불을 삼키고, 헛것이 섞인다
      const f = R.boss, p = state.p, n = f.phase === 1 ? 2 : 3, a0 = rng() * TAU, spots = []; R.fire = [0, 0, 0, 0]; R.fog = tune.yeoksinN_fog; R.turn = 1.6;
      for (let i = 0; i <= n; i++) { let x = p.x, y = p.y; for (let r = 250; r > 40; r -= 30) { x = p.x + Math.cos(a0 + i / (n + 1) * TAU) * r; y = p.y + Math.sin(a0 + i / (n + 1) * TAU) * r * 0.8; if (!blocked(x, y, 24, 'yeoksinN')) break; } spots.push([x, y]); }
      const real = Math.floor(rng() * (n + 1)); burst(f.x, f.y - 60, '#9ad08a', 30, 320); sfx.wave(); f.tele = null; R.fakes = []; spots.forEach(([x, y], i) => { burst(x, y - 60, '#9ad08a', 14, 200); if (i === real) { f.x = x; f.y = y; } else R.fakes.push({ side: 'enemy', boss: true, fake: true, kind: 'yeoksinN', x, y, hp: 1, hpMax: 1, ghost: 1, atk: f.atk, def: 0, type: f.type, face: 1, hurt: 0, act: 0, t: rng() * 3, st: 'raid', dead: false }); });
      toast('안개가 등불을 삼켰다! 그림자가 있는 것이 진짜다', '#c8f0b0', 3);
    },
    update(R, dt) {
      const f = R.boss, p = state.p; R.sec += dt; f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      R.rest = R.rest.map(v => Math.max(0, v - dt)); R.fire = R.fire.map(v => Math.max(0, v - dt)); R.fogK += ((R.fog > 0 ? 1 : 0) - R.fogK) * Math.min(1, dt * 2.5); R.lamp = R.fog > 0 ? tune.yeoksinN_lamp : 1;
      NIGHT.S().extra = gates().filter(g => R.fire[g.i] > 0).map(g => ({ x: g.x, y: g.y - 40, r: 300 }));
      if (f.phase >= 3) R.tideT += dt; const u = R.tideT % (tune.yeok_tide_in + tune.yeok_tide_out); R.water += ((f.phase >= 3 && u < tune.yeok_tide_in ? 1 : 0) - R.water) * Math.min(1, dt * 0.8);
      if (bossRoaring(f, dt)) return;
      if (f.stun > 0) { f.stun -= dt; return; }
      const fast = f.phase >= 3 ? tune.yeok_fast : 1;
      if (f.tele) { f.tele.t += dt; if (f.tele.t >= f.tele.dur) Y2.resolve(R); }
      if (R.fog > 0) { // 진짜와 헛것이 함께 다가와 번갈아 손을 뻗는다
        R.fog -= dt; const all = [f, ...R.fakes], src = f.tele && f.tele.by; for (const k of all) { const d = dist(k, p) || 1; if (k !== f) k.t += dt; k.face = p.x > k.x ? 1 : -1; if (k !== src && d > 110) { move(k, (p.x - k.x) / d * 88 * fast * dt, (p.y - k.y) / d * 88 * fast * dt, 24, 'yeoksinN'); k.walk = (k.walk || 0) + dt * 6; } }
        R.turn -= dt; if (!f.tele && R.turn <= 0) { const L = all.filter(k => dist(k, p) < 240), k = L[Math.floor(rng() * L.length)]; if (k) { R.turn = tune.yeoksinN_turn / fast; const d = dist(k, p) || 1; bossTele(f, '병 옮기기', 'touch', [{ shape: 'front', cx: k.x + (p.x - k.x) / d * 90, cy: k.y + (p.y - k.y) / d * 70, r: 135 }], { by: k }, 1); } }
        if (R.fog <= 0) { Y2.clear(R); toast('안개가 걷혔다', UI.dim, 1.5); } return;
      }
      if (f.tele) return;
      if ((R.fogCd -= dt) <= 0) { Y2.veil(R); return; }
      const tg = retarget(R, dt); if (!tg) return; const d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d; f.face = dx > 0 ? 1 : -1; if (d > 120) { move(f, dx * 112 * fast * dt, dy * 112 * fast * dt, 24, 'yeoksinN'); f.walk += dt * 6; }
      f.touch -= dt * fast; f.boil -= dt * fast; f.wind -= dt * fast;
      if (f.wind <= 0) { f.wind = cd(tune.yeok_wind_cd); const a = Math.atan2(dy, dx), n = f.phase >= 2 ? 1 : 0; bossTele(f, '그믐 바람', 'wind', (n ? [-0.42, 0, 0.42] : [0]).map(o => ({ shape: 'line', x: f.x, y: f.y, dx: Math.cos(a + o), dy: Math.sin(a + o), len: 600, w: 105 })), {}, 1.2); return; }
      if (f.boil <= 0) { f.boil = cd(tune.yeok_boil_cd); bossTele(f, '부스럼 뿌리기', 'boil', friends().slice(0, 5).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 82 })), {}, 1.1); return; }
      if (d < 210 && f.touch <= 0) { f.touch = cd(tune.yeok_touch_cd); bossTele(f, '병 옮기기', 'touch', [{ shape: 'front', cx: f.x + dx * 90, cy: f.y + dy * 70, r: 140 }], { by: f }, 1); }
    },
    resolve(R) {
      const f = R.boss, T = f.tele, fake = T.by && T.by.fake; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); (T.by || f).act = 0.45; sfx.hit(); state.shake = Math.max(state.shake, 6); bossFx('yeoksin', T.kind, T.list);
      const mult = { touch: 1.8, boil: 1.4, wind: 1.6 }[T.kind] * (fake ? tune.yeoksinN_fake : 1); for (const x of friends()) if (T.list.some(tl => inTele(tl, x))) hurtFriend(x, f.atk, '물', mult);
      for (const tl of T.list) if (tl.shape === 'line') for (let i = 1; i < 8; i++) burst(tl.x + tl.dx * i * 75, tl.y + tl.dy * i * 75 - 20, '#5a6a8a', 4, 160); else burst(tl.cx, tl.cy - 10, '#9ad08a', 12, 200);
    },
    wet: (x, y) => base.wet(x, y),
    down() { won(state.raid, 'yeoksinN', '그믐 역신'); },
    ground: (R, t) => base.ground(R, t),
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'yeoksinN' ? state.raid : null;
      for (const g of gates()) if (near(g.x, g.y)) L.push({ y: g.y, d: () => { const on = R && R.fire[g.i] > 0; base.gate(g, t, R && { mask: on ? 1 : 0, maskAt: g.i, rest: R.rest }); NIGHT.drawFire(g.x, g.y + 14, on ? 999 : 0, t, false, true); } });
      if (!R) return; for (const k of R.fakes) L.push({ y: k.y, d: () => base.body(k.x, k.y, k.face, t + k.t, { act: k.act > 0 || !!R.boss.tele && R.boss.tele.by === k, bare: true }) });
      const f = R.boss; if (!f.dead || state.raidWin) L.push({ y: f.y, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); if (R.fog > 0) { ctx.fillStyle = 'rgba(6,6,16,0.6)'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 4, 62, 22, 0, 0, TAU); ctx.fill(); } base.body(f.x, f.y, f.face, t, { act: R.fog > 0 ? f.act > 0 || !!f.tele && f.tele.by === f : f.act > 0 || !!f.tele, flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, weak: f.stun > 0 }); ctx.globalAlpha = 1; } });
    },
    over(R, t) { if (R.fogK < 0.02) return; const A2 = REGION.LAIR; ctx.save(); for (let i = 0; i < 20; i++) { const x = A2.x0 * TS + ((i * 211 + t * (14 + i % 5 * 5)) % ((A2.x1 - A2.x0 + 1) * TS)), y = (A2.y0 + 1) * TS + (i * 137) % ((A2.y1 - A2.y0) * TS), r = 120 + i % 4 * 34; ctx.globalAlpha = R.fogK * 0.2; ctx.drawImage(glowSpr(110, 140, 130), x - r, y - r * 0.6, r * 2, r * 1.2); } ctx.restore(); },
    hud(R) {
      const f = R.boss, s = f.stun > 0 ? ' · 그림자가 드러났다! 지금 때리세요' : R.fog > 0 ? ' · 문으로 가서 불을 켜세요' : R.water > 0.4 ? ' · 밀물! 북쪽으로' : f.phase >= 2 ? ' · 성났다' : '';
      textO(`그믐 역신${s}`, 516, 594, 17, f.stun > 0 ? UI.gold : R.fog > 0 ? '#c8f0b0' : '#ffb0a0', 'left', true); text('약점: 나무', 1048, 594, 13, TYPE_COL['나무'], 'right');
    },
    pose(x, y, t) { glow(x, y - 80, 180, 0.35, [90, 120, 200]); base.pose(x, y, t); },
    result: { title: '그믐 역신을 물리쳤다!', time: 'timeYeoksinN', say: '[봇] 포졸 막걸리왕: 그림자가 이렇게 반가울 줄이야! 뱃사공에게 알려 드려요' },
  };
  Object.assign(window.BOSSX, { ogongN: O, yeoksinN: Y2 });
})();
