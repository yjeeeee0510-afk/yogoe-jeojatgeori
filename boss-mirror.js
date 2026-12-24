// PROTOTYPE - NOT FOR PRODUCTION
// 3차 전직 시험의 마지막: 우물에 비친 '나' (WELL-DEV-001). 사냥꾼 그림을 물빛으로 칠해 쓰고, 나와 같은 길의 기술을 쓴다.
// 체력과 공격은 지금의 내 공격과 체력에 맞춘다(mir_*). 져도 잃는 것 없이 다시 들여다보면 된다.
// 마을 큰 우물가에서 싸우고 레이드 봇은 없다. 이기면 그 자리에서 전직한다 (index.html의 promote).
(() => {
  const cd = v => v * (0.85 + rng() * 0.3), well = () => ({ x: (REGION.WELL[0] + 0.5) * TS, y: (REGION.WELL[1] + 1) * TS });
  const LOOK = { sword: ['불칼', '물결 베기', '돌진 베기'], talis: ['비친 불꽃부', '비친 물결부', '비친 뇌전부'], spirit: ['비친 도깨비불', '비친 물귀신', '비친 굿'] };
  const B = {
    zone: '우물골', music: 'raidWater', top: 104, sealH: 130,
    phases: ['', '비친 내가 웃는다! 기술이 더 잦아진다', '물낯이 끓는다! 비친 내가 마지막 힘을 낸다'],
    canStart: () => false, use: () => null, // 겨루는 동안에는 게시판·치유·말 걸기를 쓰지 않는다
    /** 12마리를 채워 우물을 들여다볼 수 있는가 */
    ready: () => { const tr = state.p.job && state.p.job.trial; return !!tr && !state.raid && REGION.id === 'palace' && !!trialOf(tr).duel && tr.prog >= trialOf(tr).n; },
    start() {
      const p = state.p, w = well(), st = pStats(), line = p.job.trial.line, hp = Math.round(st.atk * tune.mir_hp * tune['mir_' + line]);
      let x = w.x + 150, y = w.y + 60; for (const [a, b] of [[150, 60], [170, 110], [-150, 60], [-170, 110], [0, 130]]) if (!blocked(w.x + a, w.y + b, 16, 'p')) { x = w.x + a; y = w.y + b; break; }
      const f = { side: 'enemy', boss: true, kind: 'mirror', x, y, hp, hpMax: hp, ghost: hp, atk: st.hpMax * tune.mir_atk + st.def * tune.def_factor * 0.7, def: 0, type: null, line,
        phase: 1, face: x > p.x ? -1 : 1, hurt: 0, act: 0, t: 0, walk: 0, a: 1.5, b: 3.5, c: 6, tele: null, target: p, retarget: 0, dead: false };
      state.raid = { boss: f, kind: 'mirror', bots: [], t: 0, cast: 0, broke: 0 };
      state.enemies = state.enemies.filter(e => dist(e, w) > 700); sfx.bossIntro(); state.shake = 5; burst(w.x, w.y - 30, '#9ce0ff', 40, 300); burst(x, y - 40, '#d8f4ff', 30, 240);
      state.fx.push({ k: 'ring', x: w.x, y: w.y - 10, r: 180, col: [160, 220, 255], t: 0, life: 0.8 }); toast('물에 비친 내가 우물 밖으로 올라왔다', '#9ce0ff', 3.5); events.push({ t: 'mirror_start', line });
    },
    phase(f) { f.a = 0.6; state.raid.cast = 0; },
    hit(e, att) { const R = state.raid; if (R.cast > 0 && att) { R.broke++; if (R.broke >= tune.mir_break) { R.cast = 0; e.stun = 1.6; sfx.broke(); pop(e.x, e.y - 130, '굿이 끊겼다!', UI.gold, 22); } } return e.stun > 0 ? 1.35 : 1; },
    shot(f, n, v, spread) { const p = f.target, a0 = Math.atan2(p.y - 30 - (f.y - 40), p.x - f.x); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * spread; state.shots.push({ k: 'foxfire', side: 'e', x: f.x, y: f.y - 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 2, r: 14, atk: f.atk * 0.85, type: null }); } sfx.fire(); f.act = 0.3; },
    update(R, dt) {
      const f = R.boss, p = state.p; f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      if (bossRoaring(f, dt)) return; if (f.stun > 0) { f.stun -= dt; return; }
      if (f.run) { const q = f.run; q.t += dt; for (let i = 0; i < 4; i++) move(f, q.dx * tune.mir_dash * dt / 4, q.dy * tune.mir_dash * dt / 4, 12, 'mirror'); f.walk += dt * 14; if (q.t > 0.26) f.run = null; return; }
      if (R.cast > 0) { R.cast -= dt; f.act = 0.2; if (R.cast <= 0) { const h = Math.round(f.hpMax * tune.mir_heal); f.hp = Math.min(f.hpMax * (f.phase === 1 ? 1 : f.phase === 2 ? tune.phase2_cut : tune.phase3_cut), f.hp + h); pop(f.x, f.y - 130, `+${h}`, UI.green, 22); burst(f.x, f.y - 40, UI.green, 18, 160); sfx.heal(); } return; }
      if (f.tele) { f.tele.t += dt; if (f.tele.t >= f.tele.dur) B.resolve(R); return; }
      f.retarget -= dt; if (f.retarget <= 0 || !f.target || f.target.hp <= 0 || f.target.dead || f.target.down) { f.retarget = 2.5; const fr = friends().filter(x => x !== p); f.target = !fr.length || rng() < 0.65 ? p : fr[Math.floor(rng() * fr.length)]; }
      const tg = f.target; if (!tg || tg.dead) return; const d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d, n = f.phase, N = LOOK[f.line]; f.face = dx > 0 ? 1 : -1; f.a -= dt * (0.9 + n * 0.1); f.b -= dt * (0.9 + n * 0.1); f.c -= dt;
      const keep = { sword: 78, talis: 270, spirit: 210 }[f.line];
      if (f.line === 'sword') {
        if (f.c <= 0 && d < 340) { f.c = cd(tune.mir_c_cd); bossTele(f, N[2], 'dash', [{ shape: 'line', x: f.x, y: f.y, dx, dy, len: 330, w: 70 }], {}, 0.8); return; }
        if (f.b <= 0 && d < 130) { f.b = cd(tune.mir_b_cd); bossTele(f, N[1], 'spin', [{ shape: 'circle', cx: f.x, cy: f.y, r: 125 }], {}, 0.8); return; }
        if (f.a <= 0 && d < 125) { f.a = cd(tune.mir_a_cd); bossTele(f, N[0], 'cut', [{ shape: 'front', cx: f.x + dx * 72, cy: f.y + dy * 60, r: 86 }], {}, 0.65); return; }
      } else if (f.line === 'talis') {
        if (f.c <= 0) { f.c = cd(tune.mir_c_cd); bossTele(f, N[2], 'bolt', friends().slice(0, n + 1).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 62 })), {}, 0.9); return; }
        if (f.b <= 0) { f.b = cd(tune.mir_b_cd); bossTele(f, N[1], 'wave', [{ shape: 'line', x: f.x, y: f.y, dx, dy, len: 420, w: 100 }], {}, 0.9); return; }
        if (f.a <= 0 && d < 460) { f.a = cd(tune.mir_a_cd); B.shot(f, n + 1, 330, 0.24); }
      } else {
        if (f.c <= 0 && f.hp < f.hpMax * 0.95) { f.c = cd(tune.mir_c_cd * 1.6); R.cast = 2.4; R.broke = 0; sfx.warn(); pop(f.x, f.y - 130, `${N[2]}! 때려서 끊으세요`, '#c8f0b0', 20); return; }
        if (f.b <= 0) { f.b = cd(tune.mir_b_cd); bossTele(f, N[1], 'grab', friends().slice(0, n).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 88 })), {}, 1); return; }
        if (f.a <= 0 && d < 460) { f.a = cd(tune.mir_a_cd); B.shot(f, n + 1, 240, 0.5); }
      }
      const go = d > keep + 14 ? 1 : f.line !== 'sword' && d < keep - 60 ? -0.8 : 0; if (go) { const v = tune.mir_speed * go * dt; move(f, dx * v, dy * v, 12, 'mirror'); f.walk += dt * 9; }
    },
    resolve(R) {
      const f = R.boss, T = f.tele; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); f.act = 0.3; sfx.combo(); state.shake = Math.max(state.shake, 4);
      const l = T.list[0], S = window.SWORD_FX;
      if (T.kind === 'cut' || T.kind === 'spin') { const a = Math.atan2(l.cy - f.y, l.cx - f.x), art = S && S.make('water', f.x, f.y, l.r, a); state.fx.push(art || { k: 'ring', x: f.x, y: f.y - 10, r: l.r, col: [150, 215, 255], t: 0, life: 0.4 }); } else bossFx('mirror', T.kind, T.list);
      for (const x of friends().filter(x => T.list.some(tl => inTele(tl, x)))) { hurtFriend(x, f.atk, null, { cut: 1.1, spin: 1.2, dash: 1.4, bolt: 1.25, wave: 1.2, grab: 1.2 }[T.kind]); if (T.kind === 'grab' && x.side === undefined) { x.kbx = 0; } }
      for (const tl of T.list) burst(tl.cx === undefined ? tl.x + tl.dx * 160 : tl.cx, (tl.cy === undefined ? tl.y + tl.dy * 160 : tl.cy) - 20, '#9ce0ff', 14, 220);
      if (T.kind === 'dash') f.run = { dx: l.dx, dy: l.dy, t: 0 };
    },
    down() {
      const R = state.raid, f = R.boss, p = state.p; f.dead = true; f.hp = 0; burst(f.x, f.y - 40, '#d8f4ff', 60, 420); state.fx.push({ k: 'ring', x: f.x, y: f.y - 10, r: 240, col: [170, 225, 255], t: 0, life: 0.9 });
      const sec = Math.round(R.t); state.shots = state.shots.filter(s => s.side !== 'e'); endRaid(true); p.moons = (p.moons || 0) + 1; promote();
      addChat(null, `우물 속의 내가 웃으며 가라앉았습니다 (${sec}초) · 달 뜬 우물물 +1`, '#9ce0ff'); events.push({ t: 'mirror_won', sec }); save();
    },
    // ---- 그림: 사냥꾼을 물빛으로 ----
    sprites(L, t) { const R = state.raid && state.raid.kind === 'mirror' ? state.raid : null; if (!R || R.boss.dead) return; const f = R.boss; L.push({ y: f.y, d: () => B.body(f, t, R) }); },
    body(f, t, R) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4 + 0.1 * Math.sin(t * 3); ctx.drawImage(glowSpr(110, 200, 255), f.x - 80, f.y - 125, 160, 160); ctx.restore();
      for (let i = 0; i < 2; i++) { const k = (t * 0.7 + i / 2) % 1; ctx.save(); ctx.globalAlpha = 0.6 * (1 - k); ctx.strokeStyle = '#9ce0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(f.x, f.y + 3, 22 + k * 46, 8 + k * 17, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.filter = f.hurt > 0 && Math.floor(f.hurt * 24) % 2 ? 'brightness(2.2) saturate(0.2)' : 'grayscale(0.75) sepia(1) hue-rotate(165deg) saturate(2.6) brightness(1.15)'; drawActor(f, 'hunter', f.x, f.y, CPX, { ...hunterColors(state.p), A: '#4a90d0', a: '#1a3a6a', X: '#c8f0ff', C: '#6ac0f8' }, { alpha: 0.86, noShadow: true }); ctx.restore();
      if (R && R.cast > 0) bar(f.x - 40, f.y - 124, 80, 7, 1 - R.cast / 2.4, null, '#9ce090');
    },
    ground() {},
    hud(R) { const f = R.boss; textO(`물에 비친 ${jobName()}${f.stun > 0 ? ' · 멍해졌다! 지금 때리세요' : R.cast > 0 ? ' · 굿을 한다! 때려서 끊으세요' : f.phase >= 2 ? ' · 물낯이 인다' : ''}`, 516, 594, 17, f.stun > 0 ? UI.gold : '#9ce0ff', 'left', true); text('져도 잃는 것은 없다', 1048, 594, 13, UI.dim, 'right'); },
    pose(x, y, t) { drawActor({ x, y, face: -1, walk: 0, act: 0 }, 'hunter', x, y, CPX, hunterColors(state.p)); },
    result: { title: '비친 나를 이겼다!', time: 'timeMirror', say: '' },
  };
  (window.BOSSX = window.BOSSX || {}).mirror = B;
})();
