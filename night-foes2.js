// PROTOTYPE - NOT FOR PRODUCTION
// 둘째 밤(설피마을·도깨비 장) 요괴 여섯의 밤 버릇 (TO100-DEV-001). 새 그림 없이 색·눈빛·이펙트로만 보인다. 수치는 config.js 「깊은 밤 둘째」.
// 꼴은 night-foes.js와 같다. deep: 끝없는 굴에서는 night_cave_floor2층부터 쓴다
(() => {
  const H = NIGHT.HABIT, clear = e => { if (e.tele) { state.tele = state.tele.filter(t => t !== e.tele); e.tele = null; } };
  const daze = (e, sec, say) => { clear(e); e.stun = Math.max(e.stun || 0, sec); e.prowl = 0; e.rush = null; pop(e.x, e.y - 120, say, UI.gold, 22); burst(e.x, e.y - 40, '#ffe9a0', 16, 200); sfx.broke(); };
  const warn = (e, tl) => { const T = { src: e, t: 0, mult: 1, x: e.x, y: e.y, dx: 1, dy: 0, ...tl }; e.tele = T; state.tele.push(T); sfx.warn(); };
  const once = (k, s, c) => { if (state[k]) return; state[k] = true; toast(s, c, 5); };
  const free = e => !!e.target && e.st !== 'home' && !e.tele;
  /** 켜진 길가의 등과 모닥불: { x, y, i }. i가 없으면 모닥불 */
  const spots = () => { const N = NIGHT.S(); return [...NIGHT.posts().map((o, i) => ({ ...NIGHT.lampAt(o), i })).filter(o => N.lit[o.i] > 0), ...NIGHT.fires()]; };
  const nearest = (L, e, r) => L.reduce((b, o) => { const d = Math.hypot(o.x - e.x, o.y - e.y); return d < (b ? b.d : r) ? { ...o, d } : b; }, null);
  const near = (o, r) => spots().some(s => Math.hypot(s.x - o.x, s.y - o.y) < r);
  /** o 쪽으로 한 걸음. 다 왔으면 true */
  const step = (e, o, sp, dt, r) => { const dx = o.x - e.x, dy = o.y + 14 - e.y, d = Math.hypot(dx, dy) || 1; e.face = dx > 0 ? 1 : -1; if (d < r) return true; const x = e.x, y = e.y, s = sp * dt; move(e, dx / d * s, dy / d * s, 16, 'enemy'); if (Math.hypot(e.x - x, e.y - y) < s * 0.3) move(e, dy / d * s, -dx / d * s, 16, 'enemy'); e.walk += dt * 9; return false; };

  // ---- 야광귀: 켜진 등을 보면 구멍을 세느라 멈춘다. 등 뒤에서 치면 크게 다친다
  H.yagwang = {
    deep: true,
    brain(e, dt) {
      if (e.count > 0) { e.count -= dt; const n = Math.floor(e.count); if (n !== e.countN) { e.countN = n; pop(e.x, e.y - 100, ['하나…', '둘…', '셋…', '어디까지 셌더라…'][Math.floor(rng() * 4)], '#ffe0a0', 17); } if (e.count <= 0) e.countCd = tune.night_count_cd; return true; }
      if (e.countTo) { e.reach = (e.reach || 0) + dt; if (e.reach > 5 || !near(e.countTo, 5)) { e.countTo = null; e.countCd = 3; return false; }
        if (step(e, e.countTo, Y.yagwang.speed * 1.2, dt, 62)) { e.countTo = null; e.count = tune.night_count_time; once('countSay', '야광귀가 등의 구멍을 센다 · 등 뒤로 돌아가 치면 크게 다친다', '#ffe0a0'); } return true; }
      e.countCd = (e.countCd === undefined ? rng() * 3 : e.countCd) - dt; if (e.countCd > 0 || !free(e) || e.loot > 0) return false;
      const o = nearest(spots(), e, tune.night_count_see); if (!o) return false; e.countTo = o; e.reach = 0; return true;
    },
    onHit(e, att) { if (!(e.count > 0)) return 1; const back = (att.x - e.x) * e.face < 12; e.count = 0; e.countCd = tune.night_count_cd; if (!back) { pop(e.x, e.y - 120, '들켰다', UI.dim, 18); return 1; } daze(e, tune.night_foe_stun, '뒤통수!'); errandEvent('count'); return tune.night_count_mult; },
  };

  // ---- 달걀귀: 어둠에 오래 있으면 둘로 보인다. 빛 안에 들이면 가짜가 사라지고 멍해진다
  H.dalgyal = {
    deep: true,
    tick(e, dt) { const lit = NIGHT.show(e) > 0.5; if (lit) { if (e.twin >= 1 && e.target) { burst(state.p.x * 2 - e.x, state.p.y * 2 - e.y - 40, '#c8dcff', 14, 160); daze(e, tune.night_foe_stun * 0.7, '하나로 돌아왔다!'); errandEvent('twin'); } e.twin = 0; } else if (e.target || e.aggro) { e.twin = Math.min(1, (e.twin || 0) + dt / tune.night_twin_time); if (e.twin >= 1) once('twinSay', '어둠 속 달걀귀는 둘로 보인다 · 하나는 가짜다. 등불을 들고 다가가세요', '#c8dcff'); } },
    onHit(e) { if (!(e.twin >= 1)) return 1; if (!(e.say > state.t)) { e.say = state.t + 0.8; pop(e.x, e.y - 130, '흐릿하다', UI.dim, 17); } return tune.night_twin_guard; },
  };

  // ---- 팔척귀: 어두울수록 커지고 팔이 길어진다. 모닥불이나 켠 등 곁에서는 도로 줄어든다
  H.palcheok = {
    deep: true,
    tick(e, dt) {
      const hot = near(e, tune.night_fire_r), v = e.tall || 0; e.tall = Math.max(0, Math.min(1, v + (hot ? -dt / tune.night_tall_down : NIGHT.show(e) < 0.5 ? dt / tune.night_tall_time : 0)));
      if (e.tall > 0.4) { if (!e.towered && e.target) once('tallSay', '팔척귀는 어둠에서 자란다 · 모닥불이나 켠 등 곁으로 꾀면 줄어든다', '#d0c8f0'); e.towered = true; } if (e.towered && e.tall <= 0.1) { e.towered = false; if (e.target) { daze(e, tune.night_foe_stun, '줄어들었다!'); errandEvent('shrink'); } }
    },
    onHit: e => 1 - tune.night_gloom_guard * (e.tall || 0),
  };

  // ---- 둔갑쥐: 길가의 등으로 둔갑해 서 있다. 꼬리 달린 등을 먼저 치면 놀라 멍해진다 (모습은 night.js의 fakeLamp)
  H.dungap = { deep: true, onHit(e) { if (!e.hidden) return 1; clear(e); errandEvent('tail'); return tune.night_fake_mult; } };

  // ---- 걸귀: 켜진 등의 불을 먹고 배가 불러 느려진다. 그때가 몰아칠 때다
  H.geolgwi = {
    deep: true,
    tick(e, dt) { if (e.full > 0 && (e.full -= dt) <= 0) { e.full = 0; e.eatCd = tune.night_eat_cd; pop(e.x, e.y - 100, '또 배고프다…', '#ffb080', 17); } },
    brain(e, dt) {
      if (e.eatTo) { e.reach = (e.reach || 0) + dt; if (e.reach > 5 || !near(e.eatTo, 5)) { e.eatTo = null; e.eatCd = 3; return false; }
        if (step(e, e.eatTo, Y.geolgwi.speed * 1.3, dt, 46)) { const N = NIGHT.S(), o = e.eatTo; e.eatTo = null; if (o.i === undefined) N.out = tune.night_eat_cd; else N.lit[o.i] = 0; e.full = tune.night_full_time; clear(e); burst(o.x, o.y - 60, '#ffb060', 18, 200); sfx.fire(); pop(e.x, e.y - 120, '꿀꺽! 배부르다', '#ffd070', 22); once('eatSay', '걸귀가 등의 불을 먹었다 · 배가 부르면 느리고 약하다. 지금 몰아치세요', '#ffd070'); } return true; }
      e.eatCd = (e.eatCd === undefined ? 1 + rng() * 3 : e.eatCd) - dt; if (e.eatCd > 0 || e.full > 0 || !free(e)) return false;
      const o = nearest(spots().filter(s => s.i !== undefined || inEndless()), e, tune.night_eat_see); if (!o || state.enemies.some(q => q !== e && !q.dead && q.eatTo && Math.hypot(q.eatTo.x - o.x, q.eatTo.y - o.y) < 5)) return false; e.eatTo = o; e.reach = 0; return true;
    },
    onHit(e, att) { if (!(e.full > 0)) return 1; if (att === state.p && !e.fullHit) { e.fullHit = true; errandEvent('full'); } return tune.night_full_mult; },
  };

  // ---- 몽달귀: 붉은 옷고름으로 감아 어둠으로 끌고 간다. 등 곁이거나 구르면 끊어진다
  H.mongdal = {
    deep: true, calm: true,
    brain(e, dt) {
      const p = state.p; e.heavyCd = Math.max(e.heavyCd, 1); // 밤에는 낮의 옷고름 대신 이것을 쓴다
      if (e.tug > 0) {
        e.tug -= dt; const d = dist(e, p) || 1, cut = near(p, tune.night_warm_r);
        if (p.dead || d > tune.night_tug_len * 1.6) { e.tug = 0; return false; }
        if (cut || p.roll > 0) { e.tug = 0; daze(e, tune.night_foe_stun, '옷고름이 끊어졌다!'); if (cut) errandEvent('ribbon'); return true; }
        const s = tune.night_tug_pull * dt; if (d > 64) move(p, (e.x - p.x) / d * s, (e.y - p.y) / d * s, 14, 'p'); move(e, (e.x - p.x) / d * s * 0.8, (e.y - p.y) / d * s * 0.8, 16, 'enemy'); e.face = p.x > e.x ? 1 : -1; e.walk += dt * 7;
        if (e.tug <= 0) { hurtFriend(p, e.atk * tune.enemy_atk_mult, e.type, 1.4 * NIGHT.hurtMult(e)); pop(p.x, p.y - 120, '어둠으로 끌려왔다', '#ff9a9a', 18); } return true; }
      e.tugCd = (e.tugCd === undefined ? 1 + rng() * 3 : e.tugCd) - dt; if (e.tugCd > 0 || !free(e) || e.target !== p) return false; const d = dist(e, p) || 1; if (d < 90 || d > tune.night_tug_len || state.enemies.some(q => q.tug > 0 && !q.dead)) return false;
      e.tugCd = tune.night_tug_cd * (0.8 + rng() * 0.4); e.face = p.x > e.x ? 1 : -1;
      warn(e, { shape: 'line', len: tune.night_tug_len + 20, w: 54, dx: (p.x - e.x) / d, dy: (p.y - e.y) / d, dur: tune.night_tug_warn, name: '붉은 옷고름', done(q, tl) { sfx.slash(); q.act = 0.3; if (inTele(tl, p) && !(p.roll > 0) && !p.dead) { q.tug = tune.night_tug_time; pop(p.x, p.y - 120, '감겼다!', '#ff9a9a', 22); once('tugSay', '몽달귀가 어둠으로 끌고 간다 · 켜진 등 곁으로 가거나 축지하면 끊어진다', '#ffb0a0'); } return true; } });
      return true;
    },
    onHit(e) { if (e.tug > 0) e.tug = Math.max(0.01, e.tug - 0.35); return 1; },
  };
})();
