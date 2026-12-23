// PROTOTYPE - NOT FOR PRODUCTION
// 깊은 밤 요괴 여섯의 밤 버릇 (DEEP-DEV-001). 새 그림 없이 색·눈빛·이펙트로만 보인다. 수치는 config.js 「깊은 밤」의 night_* 값.
// 버릇마다 brain(움직임, true면 여느 행동을 건너뛴다)·onHit(맞을 때 피해 배수)·tick(늘)·calm(true면 덮치지 않는다)을 둔다. night.js가 부른다
(() => {
  const H = NIGHT.HABIT, clear = e => { if (e.tele) { state.tele = state.tele.filter(t => t !== e.tele); e.tele = null; } };
  const daze = (e, sec, say) => { clear(e); e.stun = Math.max(e.stun || 0, sec); e.prowl = 0; e.rush = null; pop(e.x, e.y - 120, say, UI.gold, 22); burst(e.x, e.y - 40, '#ffe9a0', 16, 200); sfx.broke(); };
  const warn = (e, tl) => { const T = { src: e, t: 0, mult: 1, x: e.x, y: e.y, dx: 1, dy: 0, ...tl }; e.tele = T; state.tele.push(T); sfx.warn(); };
  const hitIn = (e, tl, mult) => { let n = 0; for (const f of friends()) if (inTele(tl, f)) { if (f === state.p && f.roll > 0) continue; hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, mult * NIGHT.hurtMult(e)); if (f === state.p) n++; } return n; };

  // ---- 그슨대: 어둠 속에서 계속 커진다. 빛 안에 들이면 작아지고, 다 작아지면 멍해진다
  H.geuseun = {
    tick(e, dt) { const lit = NIGHT.show(e) > 0.5, g = e.gloom || 0; e.gloom = Math.max(0, Math.min(1, g + (lit ? -dt / tune.night_shrink_time : e.target || e.aggro ? dt / tune.night_grow_time : dt / tune.night_grow_time / 3)));
      if (e.gloom > 0.6) e.loomed = true; if (e.loomed && e.gloom <= 0.02) { e.loomed = false; if (e.target) daze(e, tune.night_foe_stun, '작아졌다!'); } },
    onHit: e => 1 - tune.night_gloom_guard * (e.gloom || 0),
  };

  // ---- 인면조: 켜진 등을 보면 곤두박질한다. 자리를 비키면 땅에 박혀 멍해진다
  H.inmyeon = {
    calm: true,
    brain(e, dt) {
      e.plunge = (e.plunge === undefined ? 1 + rng() * 3 : e.plunge) - dt; if (e.plunge > 0 || !e.target) return false;
      const N = NIGHT.S(); let b = -1, bd = tune.night_dive_see; NIGHT.posts().forEach((o, i) => { if (!(N.lit[i] > 0)) return; const a = NIGHT.lampAt(o), d = Math.hypot(a.x - e.x, a.y - e.y); if (d < bd && Math.hypot(a.x - state.p.x, a.y - state.p.y) < 420) { bd = d; b = i; } });
      if (b < 0) return false; const a = NIGHT.lampAt(NIGHT.posts()[b]); e.plunge = tune.night_dive_cd * (0.8 + rng() * 0.5); pop(e.x, e.y - 120, '끼이익!', UI.red, 22);
      warn(e, { shape: 'leap', cx: a.x, cy: a.y + 12, r: tune.night_dive_r, dur: tune.night_dive_warn, name: '곤두박질', done(q, tl) {
        burst(q.x, q.y - 50, '#6a5a7a', 10, 160); q.x = tl.cx; q.y = tl.cy; state.shake = 6; burst(q.x, q.y - 10, '#c8a878', 22, 260); sfx.hit();
        if (hitIn(q, tl, tune.night_dive_mult)) { if (N.lit[b] > 0) { N.lit[b] = 0.01; } } else daze(q, tune.night_dive_stun, '땅에 박혔다!'); return true; } });
      return true;
    },
  };

  // ---- 삼족구: 등의 불을 물고 달아난다. 쫓아가 치면 불씨를 떨어뜨려 등이 다시 켜지고, 사냥꾼의 등불도 한동안 밝아진다
  H.samjok = {
    brain(e, dt) {
      const N = NIGHT.S(), p = state.p, sp = Y.samjok.speed;
      if (e.fire > 0) { e.fire -= dt; if (e.fire <= 0) { e.fire = 0; e.lamp = null; e.hp = Math.min(e.hpMax, e.hp + Math.round(e.hpMax * tune.night_steal_heal)); pop(e.x, e.y - 100, '불을 삼켰다', '#ffb060', 18); return false; }
        const a = Math.atan2(e.y - p.y, e.x - p.x), s = sp * tune.night_steal_run * dt; e.walk += dt * 11;
        for (const o of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9]) { const x = Math.cos(a + o) * s, y = Math.sin(a + o) * s; if (!blocked(e.x + x * 6, e.y + y * 6, 16, 'enemy')) { e.x += x; e.y += y; e.face = x > 0 ? 1 : -1; break; } } return true; }
      if (e.lamp != null) { if (!(N.lit[e.lamp] > 0)) { e.lamp = null; return false; } const a = NIGHT.lampAt(NIGHT.posts()[e.lamp]), d = Math.hypot(a.x - e.x, a.y + 10 - e.y) || 1; e.reach = (e.reach || 0) + dt; if (e.reach > 5) { e.lamp = null; e.stealCd = 6; return false; }
        if (d > 34) { const s = sp * 1.35 * dt; move(e, (a.x - e.x) / d * s, (a.y + 10 - e.y) / d * s, 16, 'enemy'); e.walk += dt * 10; e.face = a.x > e.x ? 1 : -1; return true; }
        N.lit[e.lamp] = 0; e.fire = tune.night_steal_time; e.stealCd = tune.night_steal_cd; burst(a.x, a.y - 60, '#ffb060', 14, 200); sfx.fire(); pop(e.x, e.y - 100, '불을 물었다!', '#ffb060', 22); if (!state.stealSay) { state.stealSay = true; toast('삼족구가 등의 불을 물고 달아난다 · 쫓아가 치면 불씨를 떨어뜨린다', '#ffc080', 4); } return true; }
      e.stealCd = (e.stealCd === undefined ? 1 + rng() * 2 : e.stealCd) - dt; if (e.stealCd > 0 || e.prowl > 0 || e.rush || e.st === 'home' || !e.target) return false;
      NIGHT.posts().forEach((o, i) => { if (e.lamp != null || !(N.lit[i] > 0) || state.enemies.some(q => q !== e && q.lamp === i && !q.dead)) return; const a = NIGHT.lampAt(o); if (Math.hypot(a.x - e.x, a.y - e.y) < tune.night_steal_see) { e.lamp = i; e.reach = 0; } }); return e.lamp != null;
    },
    onHit(e, att) { if (!(e.fire > 0) || att !== state.p) return 1; const N = NIGHT.S(); if (e.lamp != null) N.lit[e.lamp] = tune.night_post_time; e.fire = 0; e.lamp = null; N.boost = tune.night_ember_time; daze(e, tune.night_foe_stun, '불씨를 떨어뜨렸다!'); sfx.fire(); errandEvent('ember'); return 1; },
  };

  // ---- 장자마리: 등불인 척 서 있다. 가짜 불은 파랗게 깜빡인다. 먼저 치면 놀라서 멍해진다
  H.jangja = { onHit(e) { if (!e.hidden) return 1; e.hidden = false; daze(e, tune.night_foe_stun + 0.6, '들켰다!'); errandEvent('fake'); return tune.night_fake_mult; } };
  NIGHT.blue = (e, t) => (t + (e.hx * 7 + e.hy * 3) % 5) % 2.4 < 0.42; // 가짜 불이 파랗게 깜빡이는 때

  // ---- 주둥이닷발꽁지닷발: 몸은 어둠에 두고 긴 부리만 내지른다. 빗나가면 부리가 박혀 몸이 드러난다
  H.datbal = {
    calm: true,
    tick(e, dt) { if (e.bared > 0) e.bared -= dt; },
    brain(e, dt) {
      e.poke = (e.poke === undefined ? rng() * 1.5 : e.poke) - dt; const tg = e.target; if (!tg || e.poke > 0 || NIGHT.show(e) > 0.5) return false; const d = dist(e, tg) || 1; if (d < 100 || d > tune.night_beak_len) return false;
      e.poke = tune.night_beak_cd * (0.8 + rng() * 0.5); e.face = tg.x > e.x ? 1 : -1;
      warn(e, { shape: 'line', len: tune.night_beak_len + 30, w: 46, dx: (tg.x - e.x) / d, dy: (tg.y - e.y) / d, dur: tune.night_beak_warn, name: '긴 부리', beak: true, done(q, tl) {
        sfx.slash(); q.act = 0.3; q.beakAt = [tl.x + tl.dx * tl.len * 0.92, tl.y + tl.dy * tl.len * 0.92]; if (!hitIn(q, tl, tune.night_beak_mult)) { q.bared = tune.night_dive_stun; daze(q, tune.night_dive_stun, '부리가 박혔다!'); } else if (AFX) fxAdd(AFX.heavy('datbal', tl)); return true; } });
      return true;
    },
  };

  // ---- 인어: 노래로 사냥꾼의 등불을 작게 만든다. 한 번 맞히면 끊긴다
  H.ineo = {
    calm: true,
    brain(e, dt) {
      if (e.sing > 0) { e.sing -= dt; e.note = (e.note || 0) - dt; if (e.note <= 0) { e.note = 0.45; pop(e.x + (rng() - 0.5) * 50, e.y - 90, rng() < 0.5 ? '♪' : '♬', '#9cf0e0', 22); } if (e.sing <= 0) e.songCd = tune.night_song_cd * (0.8 + rng() * 0.4); return true; }
      e.songCd = (e.songCd === undefined ? 0.5 + rng() * 3 : e.songCd) - dt; if (!e.target || e.songCd > 0 || dist(e, state.p) > 420 || state.enemies.some(q => q !== e && q.sing > 0 && !q.dead)) return false;
      e.sing = tune.night_song_time; clear(e); if (!state.songSay) { state.songSay = true; toast('인어의 노래에 등불이 작아진다 · 한 번 맞히면 노래가 끊긴다', '#9cf0e0', 4); } sfx.warn(); return true;
    },
    onHit(e) { if (!(e.sing > 0)) return 1; e.sing = 0; e.songCd = tune.night_song_cd; daze(e, tune.night_foe_stun, '노래가 끊겼다!'); errandEvent('song'); return 1; },
  };
})();
