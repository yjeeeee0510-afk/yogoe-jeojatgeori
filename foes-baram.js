// PROTOTYPE - NOT FOR PRODUCTION
// 바람섬 요괴 셋의 버릇: 외눈배기(앞만 본다), 그슨새(바람을 타고 덮친다), 도채비(불 셋으로 흩어진다).
// 수치는 config.js 「바람섬」 묶음. index.html이 요괴마다 brain(움직임)·onHit(맞을 때)·land(큰 공격이 닿을 때)·look(그리기)을 부른다. 도깨비 굴이나 다른 지역에 나와도 그대로 움직인다
(() => {
  const wallAt = (x, y) => { const c = tileAt(x, y); return c === 9 || c === 5 || c >= 18; }; // 바위와 담
  const daze = (e, sec, say) => { e.stun = sec; e.tele = null; state.tele = state.tele.filter(t => t.src !== e); pop(e.x, e.y - 120, say, UI.gold, 22); burst(e.x, e.y - 40, '#ffe9a0', 16, 200); sfx.broke(); };
  const turnTo = (a, b, s) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + Math.max(-s, Math.min(s, d)); };

  // ---- 외눈배기: 눈앞 부채꼴만 본다. 눈길에 걸리면 곧장 들이받고, 뒤에서 먼저 치면 멍해진다
  const sees = (e, f) => { const d = dist(e, f); if (d > tune.oenun_see) return false; if (d < tune.oenun_feel) return true; let a = Math.atan2(f.y - e.y, f.x - e.x) - e.gaze; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > tune.oenun_half) return false;
    for (let i = 1, n = Math.ceil(d / 16); i < n; i++) if (wallAt(e.x + (f.x - e.x) * i / n, e.y + (f.y - e.y) * i / n)) return false; return true; };
  const oenun = {
    eye: true,
    brain(e, dt) {
      if (e.gaze == null) { e.gaze = rng() * TAU; e.gazeTo = e.gaze; e.gazeT = rng() * tune.oenun_turn; }
      if (e.target || e.st === 'home') { if (e.target) e.gaze = Math.atan2(e.target.y - e.y, e.target.x - e.x); return false; }
      if (e.aggro) return false; // 한 번 맞은 뒤에는 여느 요괴처럼 둘러본다
      e.gazeT -= dt; if (e.gazeT <= 0) { e.gazeT = tune.oenun_turn * (0.8 + rng() * 0.4); e.gazeTo = e.gaze + (rng() < 0.5 ? -1 : 1) * (0.9 + rng() * 1.3); }
      e.gaze = turnTo(e.gaze, e.gazeTo, dt * 1.7); e.face = Math.cos(e.gaze) > 0 ? 1 : -1;
      const f = friends().find(f => sees(e, f)); if (!f) return true;
      e.target = f; e.aggro = true; e.heavyCd = 0; pop(e.x, e.y - 120, '번쩍!', UI.red, 24); sfx.warn(); return false;
    },
    onHit(e) { if (e.aggro || e.target || e.leader && e.stun > 0) return 1; e.gaze = Math.atan2(state.p.y - e.y, state.p.x - e.x); daze(e, tune.oenun_stun, '뒤통수!'); return tune.oenun_back; },
    look(e, t) { if (e.target || e.aggro || e.stun > 0 || e.st === 'seal' || e.gaze == null) return false; // 눈길: 옅은 부채꼴
      const g = ctx.createRadialGradient(e.x, e.y - 10, 20, e.x, e.y - 10, tune.oenun_see); g.addColorStop(0, `rgba(255,232,130,${0.36 + 0.06 * Math.sin(t * 5)})`); g.addColorStop(1, 'rgba(255,214,90,0.06)');
      ctx.save(); ctx.translate(0, e.y * 0.2 - 8); ctx.scale(1, 0.8); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.arc(e.x, e.y, tune.oenun_see, e.gaze - tune.oenun_half, e.gaze + tune.oenun_half); ctx.fill(); ctx.restore(); return false; },
  };

  // ---- 그슨새: 바람을 등지면 빨라진다. 날아 덮치는 길에 돌담이나 바위가 있으면 걸려 떨어진다
  const geuseunsae = {
    brain(e, dt) { const w = window.REGION_BARAM; if (REGION.id !== 'baram' || !e.target || e.tele) return false; const k = REGION.windAt(e.x, e.y), [dx, dy] = w.DIR[state.wind.d], d = dist(e, e.target) || 1, c = ((e.target.x - e.x) * dx + (e.target.y - e.y) * dy) / d;
      if (k && c > 0.4 && d > 90) { move(e, dx * k * tune.bird_wind * dt, dy * k * tune.bird_wind * dt, 16, 'enemy'); e.heavyCd -= dt; } return false; },
    land(e, tl) { const n = Math.ceil(Math.hypot(tl.cx - e.x, tl.cy - e.y) / 12); let x = e.x, y = e.y;
      for (let i = 1; i <= n; i++) { const X = e.x + (tl.cx - e.x) * i / n, Y = e.y + (tl.cy - e.y) * i / n; if (wallAt(X, Y)) { e.x = x; e.y = y; daze(e, tune.bird_stun, '담에 걸렸다!'); errandEvent('crash'); state.shake = 4; return true; } if (!blocked(X, Y, 16, 'enemy')) { x = X; y = Y; } }
      return false; },
  };

  // ---- 도채비: 체력이 두 번 줄어들 때마다 불 셋으로 흩어진다. 갓 쓴 불(진짜)을 사냥꾼이 치면 멍해지고, 놓치면 다시 모이며 불을 뿜는다
  const flames = (e, t = state.t) => [0, 1, 2].map(i => { const a = e.split.a + i * TAU / 3, r = tune.fire_r * Math.min(1, e.split.t * 3); return [e.split.x + Math.cos(a) * r, e.split.y + Math.sin(a) * r * 0.7]; });
  const gather = e => { e.x = e.split.x; e.y = e.split.y; if (blocked(e.x, e.y, 16, 'enemy')) { e.x = e.hx; e.y = e.hy; } e.split = null; };
  const dochaebi = {
    brain(e, dt) {
      const n = e.parted || 0;
      if (!e.split) { if (n < 2 && e.hp / e.hpMax < [0.66, 0.33][n]) { e.parted = n + 1; e.tele = null; state.tele = state.tele.filter(t => t.src !== e); e.split = { x: e.x, y: e.y, a: rng() * TAU, t: 0, v: rng() < 0.5 ? 1 : -1 }; pop(e.x, e.y - 110, '화르륵!', '#ffb060', 22); burst(e.x, e.y - 30, '#ff9a40', 22, 260); sfx.fire(); if (!state.fireSay) { state.fireSay = true; toast('도채비가 흩어졌다 · 갓 쓴 불을 치세요', '#ffc080', 3); } } else return false; }
      const S = e.split; S.t += dt; S.a += dt * S.v * tune.fire_spin; const [x, y] = flames(e)[0]; e.x = x; e.y = y; e.walk += dt * 6;
      if (S.t >= tune.fire_time) { gather(e); e.hp = Math.min(e.hpMax, e.hp + Math.round(e.hpMax * tune.fire_heal)); pop(e.x, e.y - 110, '다시 모였다', '#ffb060', 18); sfx.fire(); const a0 = rng() * TAU;
        for (let i = 0; i < 6; i++) { const a = a0 + i * TAU / 6; state.shots.push({ k: 'ember', side: 'e', x: e.x, y: e.y - 30, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, life: 1.1, r: 14, atk: e.atk * tune.enemy_atk_mult * 0.7, type: e.type }); } }
      return true;
    },
    onHit(e, att) { if (!e.split) return 1; if (att !== state.p) return 0; const { x, y } = e; e.split = null; if (blocked(x, y, 16, 'enemy')) { e.x = e.hx; e.y = e.hy; } daze(e, tune.fire_stun, '갓을 맞혔다!'); return tune.fire_back; },
    look(e, t) { if (!e.split || e.dead) return false; flames(e).forEach(([x, y], i) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; ctx.drawImage(glowSpr(255, 140, 50), x - 60, y - 90, 120, 120); ctx.restore(); const h = 1 + Math.sin(t * 7 + i * 2) * 0.06, s = A.SPR.dochaebi_fire; if (!s) return;
        spr(i ? s : A.SPR.dochaebi_hat, x, y - 6 - Math.sin(t * 6 + i * 2) * 5, 2, 1); }); bar(e.x - 24, e.y + 10, 48, 5, e.hp / e.hpMax, null, UI.ehp); return true; },
  };

  window.BARAM_YOKAI = {
    oenun: { name: '외눈배기', type: '물', hp: 330, atk: 24, speed: 92, range: 64, cd: 1.5, xp: 124, gold: 26, px: 3, basic: '주먹질', heavy: { name: '들이받기', shape: 'line', len: 330, width: 74, mult: 1.7, slide: true }, ...oenun },
    geuseunsae: { name: '그슨새', type: '나무', hp: 290, atk: 22, speed: 118, range: 60, cd: 1.3, xp: 118, gold: 25, px: 3, basic: '지푸라기 할퀴기', heavy: { name: '날아 덮치기', shape: 'leap', r: 92, mult: 1.6 }, ...geuseunsae },
    dochaebi: { name: '도채비', type: '불', hp: 360, atk: 25, speed: 98, range: 62, cd: 1.5, xp: 130, gold: 28, px: 3, basic: '불씨 뿌리기', heavy: { name: '불길 두르기', shape: 'ring', r: 118, mult: 1.5 }, ...dochaebi },
  };
  window.BARAM_EVOLVE = {
    oenun: { name: '섬지기 외눈배기', skill: '눈 부릅뜨기', shape: 'ring', r: 150, at: 'self', stun: true },
    geuseunsae: { name: '태풍 그슨새', skill: '회오리 휘감기', shape: 'pull', r: 175, at: 'self' },
    dochaebi: { name: '영감 도채비', skill: '불꽃 셋', shape: 'ring', r: 125, at: 'target', mult: 1.3 },
  };
  /** 임시 그림: 있는 요괴 그림을 물들이고 눈·도롱이·갓을 덧그린다. 새 그림이 들어오면 쓰이지 않는다 */
  window.BARAM_SPR = (SPR, dyed) => {
    const deco = (set, fn) => { const memo = new Map(), one = sp => { if (memo.has(sp)) return memo.get(sp); const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h; const g = c.getContext('2d'); g.drawImage(sp.c, 0, 0); fn((q, x, y, w, h) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), w, h); }, sp.w, sp.h, g); const o = { ...sp, c }; memo.set(sp, o); return o; };
      return Object.fromEntries(Object.entries(set).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => x && x.c ? one(x) : x) : v && v.c ? one(v) : v])); };
    const redder = (f, w, h, g) => { const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const r = d[i], b = d[i + 2]; d[i] = Math.max(r, b); d[i + 1] = Math.round(Math.min(d[i + 1], 40 + d[i + 1] * 0.62)); d[i + 2] = Math.round(Math.min(r, b) * 0.7); } g.putImageData(im, 0, 0); }; // 파란 불을 붉은 불로
    const bluer = (f, w, h, g) => { const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const r = d[i], G = d[i + 1], b = d[i + 2]; if (r > G * 1.35 && r > b) { d[i] = Math.round(b * 0.75 + G * 0.2); d[i + 1] = Math.round(G * 0.6 + r * 0.36); d[i + 2] = Math.round(r * 0.72); } } g.putImageData(im, 0, 0); }; // 붉은 살갗을 검푸르게
    const eye = (f, x, y) => { f('#140c14', x - 5, y - 5, 11, 10); f('#140c14', x - 6, y - 3, 13, 6); f('#fff6d8', x - 4, y - 4, 9, 8); f('#fff6d8', x - 5, y - 2, 11, 4); f('#e8b030', x - 1, y - 3, 5, 6); f('#140c14', x, y - 2, 3, 4); f('#ffffff', x, y - 2, 1, 1); };
    const eyed = set => { const AT = [[54, 29], [44, 28], [51, 43], [43, 30]], put = (sp, [x, y]) => Object.values(deco({ a: sp }, f => eye(f, x, y)))[0], idles = set.idles.map(q => put(q, [44, 30])), acts = set.acts.map((q, i) => put(q, AT[i])); return { ...set, idle: idles[0], idles, acts, act: acts[2], walk: put(set.walk, [44, 30]) }; };
    const hat = (f, w, h, g) => { const x = Math.round(w * 0.5), y = Math.round(h * 0.16); f('#140c14', x - 13, y + 2, 26, 4); f('#2e2a38', x - 12, y + 3, 24, 1); f('#140c14', x - 6, y - 7, 12, 10); f('#34303e', x - 5, y - 6, 3, 8); f('#c8402c', x - 5, y + 1, 10, 1); };
    if (!SPR.oenun) SPR.oenun = { ...eyed(deco(SPR.club, bluer)), placeholder: true };
    if (!SPR.geuseunsae) SPR.geuseunsae = { ...dyed(SPR.geuseun, 'rgba(206,160,72,0.55)'), float: 12, placeholder: true };
    if (!SPR.dochaebi) SPR.dochaebi = { ...deco(deco(SPR.wisp, redder), hat), float: 3, placeholder: true };
    const fire = deco({ a: SPR.wisp.idle }, redder).a; SPR.dochaebi_fire = fire; SPR.dochaebi_hat = deco({ a: fire }, hat).a;
  };
})();
