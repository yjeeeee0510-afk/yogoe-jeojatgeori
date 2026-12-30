// PROTOTYPE - NOT FOR PRODUCTION
// 설피마을에서만 하는 퀘스트 놀이 다섯 (MAP-REGION-001, 설피마을 2단계). 자리는 region-seolpi.js의 WORK, 조절 값은 config.js.
// index.html이 REGION.PLAY[퀘스트 종류]로 부른다. 부르는 방법은 play-sogeum.js 머리글과 같다.
(() => {
  const at = o => workAt(o), D = () => REGION.WORK, me = () => state.p, done = i => !!prog().qd[i];
  const gap = (o, r) => Math.hypot(me().x - o.x, me().y - o.y) < r;
  const left = L => L.map(at).map((o, i) => ({ ...o, i })).filter(o => !done(o.i));
  const nearest = (L, label) => { const o = L.sort((a, b) => dist(a, me()) - dist(b, me()))[0]; return o ? { ...o, label } : null; };
  const brush = (x, y) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; };
  const panel = (s, col, v) => { const x = W0 / 2 - 190; box(x, 14, 380, v === undefined ? 40 : 58); textO(s, W0 / 2, 35, 17, col, 'center', true); if (v !== undefined) bar(x + 20, 52, 340, 9, Math.max(0, Math.min(1, v)), null, col); };
  const fires = () => REGION.FIRES.map(([x, y]) => ({ x: (x + 0.5) * TS, y: (y + 0.9) * TS }));

  // ---- 체를 걸어 둔 집: 야광귀는 체의 구멍을 세느라 정신이 팔린다. 고개를 들 때 멈추고, 셀 때 다가가 붙잡는다 ----
  const sieve = {
    first: true,
    start(W) { W.i = -1; W.g = null; },
    use(W) {
      if (W.i >= 0) {
        if (!W.g || W.g.st === 'come' || !gap(W.g, 74)) return null;
        return { label: '야광귀 붙잡기', fn: () => { const i = W.i, g = W.g; W.i = -1; W.g = null; sfx.sealed(); burst(g.x, g.y - 40, '#ffd070', 24, 240); pop(g.x, g.y - 110, '잡았다!', UI.gold, 26); workDone(i, '신발을 되찾았다 · 다음 집에 체를 거세요'); } };
      }
      const o = left(D().sieve).find(o => gap(o, 70)); if (!o) return null;
      return { label: '문에 체 걸기', fn: () => { const s = o.i % 2 ? 1 : -1, H = REGION.yard.homes.find(h => h.house.x * TS < o.x && (h.house.x + h.house.w) * TS > o.x && Math.abs(h.house.y + 3.5 - o.y / TS) < 1), G0 = H.gates[0], out = [[0, 5], [3, 5], [-3, 5], [4, 3], [-4, 3], [0, 3]].map(([a, b]) => ({ x: (G0 ? (G0[0] + H.gates.length / 2) * TS : o.x) + a * TS, y: (G0 ? (G0[1] + 1.5) * TS : o.y) + b * TS })).find(q => !blocked(q.x, q.y, 16, 'p')) || o, from = out; /* 담이 있으면 문 바깥, 없으면 마당 앞에서 온다. 물러날 틈이 있게 멀찍이서 */ W.i = o.i; W.g = { ...from, path: walkRoute(from, o.x, o.y + 12),  st: 'come', t: 0, n: 0, walk: 0, face: -s }; sfx.ok(); toast('물러나서 기다리세요 · 야광귀가 구멍을 셀 때만 다가가기', '#ffd070', 4); } };
    },
    flee(W, say) { const g = W.g; burst(g.x, g.y - 30, '#ff9a6a', 14, 200); W.i = -1; W.g = null; sfx.broke(); toast(say, UI.dim, 3); },
    update(W, dt) {
      const p = me(), v = W.px === undefined ? 0 : Math.hypot(p.x - W.px, p.y - W.py) / dt; W.px = p.x; W.py = p.y; if (W.i < 0) return;
      const g = W.g, o = at(D().sieve[W.i]); g.t += dt;
      if (p.dead || !gap(o, 900)) { sieve.flee(W, '야광귀가 가 버렸다 · 다시 체를 걸어 보세요'); return; }
      if (g.st === 'come') {
        if (g.path.length > 1 && Math.hypot(g.path[0][0] - g.x, g.path[0][1] - g.y) < 4) g.path.shift(); // 문을 지나 마당으로 들어온다
        const [px, py] = g.path[0] || [o.x, o.y + 12], dx = px - g.x, dy = py - g.y, d = Math.hypot(dx, dy);
        if (g.t > 1 && gap(g, tune.sieve_scare)) { sieve.flee(W, '너무 가까워 야광귀가 달아났다 · 더 물러나 보세요'); return; }
        if (d < 8 && g.path.length < 2) { g.st = 'count'; g.t = 0; g.len = tune.sieve_count; } else { const s = Math.min(d, 110 * dt); g.x += dx / d * s; g.y += dy / d * s; g.walk += dt * 8; } return;
      }
      if (g.st === 'count') {
        if (Math.floor(g.t / 0.55) !== Math.floor((g.t - dt) / 0.55)) { g.n++; pop(g.x, g.y - 100, ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][(g.n - 1) % 10], '#ffd070', 18); sfx.ok(); }
        if (g.t >= g.len) { g.st = 'look'; g.t = 0; g.len = tune.sieve_look; g.looks = (g.looks || 0) + 1; pop(g.x, g.y - 110, '…?', UI.red, 26); sfx.warn(); } return;
      }
      if (g.t > tune.sieve_react && v > 30 && gap(g, 420)) { sieve.flee(W, '움직이는 것을 들켰다 · 다시 체를 걸어 보세요'); return; }
      if (g.t < g.len) return;
      if (g.looks >= tune.sieve_tries) { sieve.flee(W, '구멍을 다 세고 가 버렸다 · 다시 체를 걸어 보세요'); return; }
      g.st = 'count'; g.t = 0; g.len = tune.sieve_count * (0.7 + rng() * 0.6); pop(g.x, g.y - 100, '어디까지 셌더라…', '#ffd070', 16);
    },
    target(W) { return W.i >= 0 ? { x: W.g.x, y: W.g.y, label: '야광귀' } : nearest(left(D().sieve), '대문'); },
    sprites(W, L, t, near) {
      D().sieve.map(at).forEach((o, i) => { if ((done(i) || W.i === i) && near(o.x, o.y)) L.push({ y: o.y - 20, d: () => sieve.net(o.x, o.y - 78) }); });
      const g = W.g; if (!g) return;
      L.push({ y: g.y, d: () => { ctx.globalAlpha = g.st === 'come' ? Math.min(1, g.t) : 1; drawActor(g, 'yagwang', g.x, g.y, CPX); ctx.globalAlpha = 1; nameTag(g.st === 'look' ? '두리번두리번' : g.st === 'count' ? '구멍 세는 중' : '살금살금', g.x, g.y - 100, g.st === 'look' ? '#ff9a8a' : '#ffd070'); } });
    },
    net(x, y) { if (MAPART.prop('play-sieve', x, y, { mid: true })) return; const q = brush(x, y); q(INK, -21, -21, 42, 42); q('#a07848', -18, -18, 36, 36); q('#e8dcc0', -12, -12, 24, 24); for (let k = 0; k < 4; k++) { q('#8a7a60', -12 + k * 6, -12, 3, 24); q('#8a7a60', -12, -12 + k * 6, 24, 3); } },
    hud(W) { if (W.i < 0) return; const g = W.g; if (g.st === 'come') panel('야광귀가 온다 · 멀리 물러나 있으세요', '#d8ecff'); else if (g.st === 'look') panel('두리번거린다! 멈추세요', '#ff9a8a'); else panel('구멍을 세는 중 · 다가가 붙잡으세요', '#ffd070', 1 - g.t / g.len); },
  };

  // ---- 얇은 얼음 건너기: 한자리에 오래 서면 얼음이 깨진다. 황태 짐 셋을 줍는다 ----
  const thin = (x, y) => { const [a, b, rx, ry] = REGION.THIN; return Math.hypot((x / TS - a) / rx, (y / TS - b) / ry) < 1 && REGION.ice(x / TS, y / TS); };
  const thinice = {
    start(W) { W.c = {}; W.dry = null; },
    use() { return null; },
    update(W, dt) {
      const p = me(); for (const k in W.c) { const c = W.c[k]; if (c.hole > 0 && (c.hole -= dt) <= 0) delete W.c[k]; }
      if (p.dead) return;
      left(D().thinice).forEach(o => { if (gap(o, 48) && prog().qState === 'active') { burst(o.x, o.y - 20, '#ecc67c', 14, 160); workDone(o.i, '황태 짐을 찾았다 · 멈추지 말고 다음 짐으로'); } });
      if (!thin(p.x, p.y)) { W.dry = { x: p.x, y: p.y }; return; }
      const tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS), k = tx + ',' + ty, c = W.c[k] = W.c[k] || { x: tx, y: ty, t: 0, hole: 0 }, was = c.t; c.t += dt;
      if ([0.35, 0.7].some(s => was < s * tune.thin_break && c.t >= s * tune.thin_break)) { sfx.hit(); pop(p.x, p.y - 90, '쩌적…', '#cfe6f2', 18); }
      if (c.hole > 0 || c.t >= tune.thin_break) {
        c.hole = 8; c.t = 0; sfx.hurt(); state.shake = 8; state.redT = 0.35; burst(p.x, p.y, '#9cd0f0', 30, 260); p.hp = Math.max(1, p.hp - Math.round(pStats().hpMax * tune.thin_hurt)); p.sx = p.sy = 0;
        const d = W.dry || { x: 88.5 * TS, y: 82.5 * TS }; p.x = d.x; p.y = d.y; toast('얼음이 깨져 물에 빠졌다! 멈추지 말고 지나가세요', '#9cd8ff', 3);
      }
    },
    target() { return nearest(left(D().thinice), '황태 짐'); },
    ground(W) { // 얇은 얼음의 둘레와 금
      const [a, b, rx, ry] = REGION.THIN;
      for (let y = Math.floor(b - ry); y <= b + ry; y++) for (let x = Math.floor(a - rx); x <= a + rx; x++) {
        const X = x * TS, Y = y * TS; if (Math.abs(X - me().x) > 800 || !thin(X + 24, Y + 24)) continue; const h = hash(x, y + 5), s = Math.floor(h * 12) * 3; ctx.fillStyle = 'rgba(40,90,140,0.16)'; ctx.fillRect(X, Y, TS, TS);
        if (h < 0.4) { const q = brush(X, Y); q('rgba(240,250,255,0.7)', 6 + s, 12, 18, 3); q('rgba(240,250,255,0.7)', 18 + s, 15, 3, 12); }
      }
      for (const k in W.c) {
        const c = W.c[k], q = brush(c.x * TS, c.y * TS), u = c.t / tune.thin_break; if (c.hole > 0) { q('#e8f4fa', 0, 3, 48, 42); q('#1a3c74', 3, 6, 42, 36); q('#132e60', 9, 12, 30, 24); continue; }
        if (u > 0.1) { q('#f4fbff', 21, 9, 3, 30); q('#f4fbff', 9, 21, 30, 3); } if (u > 0.35) { q('#2a5a90', 12, 12, 3, 12); q('#2a5a90', 15, 24, 18, 3); q('#2a5a90', 30, 27, 3, 12); } if (u > 0.7) { q('#1a3c74', 6, 6, 9, 3); q('#1a3c74', 33, 9, 3, 15); q('#1a3c74', 9, 36, 24, 3); }
      }
    },
    sprites(W, L, t, near) { left(D().thinice).forEach(o => { if (near(o.x, o.y)) L.push({ y: o.y, d: () => { if (MAPART.prop('play-hwangtae', o.x, o.y + 3, { sh: 60 })) return; const q = brush(o.x, o.y); shadowAt(o.x, o.y, 54); q(INK, -27, -33, 54, 33); q('#c89a4e', -24, -30, 48, 27); q('#ecc67c', -24, -30, 48, 6); q('#8a6428', -24, -18, 48, 3); q('#8a6428', -24, -9, 48, 3); q('#a8342e', -3, -30, 6, 27); if (Math.floor(t * 3) % 4 === 0) q('#ffffff', 21, -42, 6, 6); } }); }); },
    hud(W) { const p = me(); if (!thin(p.x, p.y)) return; const c = W.c[Math.floor(p.x / TS) + ',' + Math.floor(p.y / TS)], u = c ? c.t / tune.thin_break : 0; panel(u > 0.5 ? '금이 간다! 움직이세요' : '얇은 얼음 · 멈추지 마세요', u > 0.5 ? '#ff9a8a' : '#cfe6f2', 1 - u); },
  };

  // ---- 눈보라 속 종소리: 화살표가 없다. 종소리가 커지는 쪽으로 걸어 길 잃은 사람을 찾는다 ----
  const bell = {
    start(W) { W.ring = 1; W.k = 0; W.up = 0; W.flash = 0; W.man = { walk: 0, face: 1 }; },
    who: () => left(D().bell)[0],
    use() { const o = bell.who(); return o && gap(o, 90) ? { label: '손 잡아 주기', fn: () => { sfx.heal(); burst(o.x, o.y - 40, '#ffe0a0', 20, 180); pop(o.x, o.y - 110, '살았다…!', '#ffe0a0', 22); workDone(o.i, '길을 일러 주었다 · 다른 종소리를 따라가세요'); } } : null; },
    update(W, dt) {
      const p = me(), o = bell.who(); W.flash = Math.max(0, W.flash - dt); if (!o || p.dead || zoneAt(p.x, p.y) !== '온천 골') { W.k = 0; return; }
      state.storm.see = Math.max(state.storm.see, stormCalm(p.x, p.y) ? 0.3 : tune.bell_haze); if ((W.ring -= dt) > 0) return;
      const k = Math.max(0.06, 1 - dist(o, p) / tune.bell_far); W.up = !W.k ? 0 : k > W.k + 0.004 ? 1 : k < W.k - 0.004 ? -1 : 0; W.k = k; W.ring = tune.bell_gap * (1.15 - k * 0.6); W.flash = 0.4; sfx.bell(k * k);
    },
    target() { return zoneAt(me().x, me().y) === '온천 골' ? false : { ...at(D().bell[0]), label: '온천 골' }; },
    sprites(W, L, t, near) {
      const o = bell.who(); if (!o || !near(o.x, o.y)) return;
      L.push({ y: o.y, d: () => { const h = drawActor(W.man, 'peddler', o.x, o.y, CPX), q = brush(o.x + 27, o.y - 54 + (W.flash > 0 ? Math.floor(t * 20) % 2 * 3 : 0)); q(INK, -9, -9, 18, 18); q('#e0b040', -6, -6, 12, 12); q('#fff0b0', -6, -6, 3, 9); q(INK, -3, 9, 6, 3); nameTag('길 잃은 사람', o.x, o.y - h - 12, '#ffe0a0'); } });
    },
    hud(W) { if (W.k > 0) panel(W.up > 0 ? '종소리가 커진다' : W.up < 0 ? '종소리가 작아진다' : '종소리에 귀를 기울이세요', W.up > 0 ? '#ffe0a0' : W.up < 0 ? '#9ab0d0' : '#d8ecff', W.k); },
  };

  // ---- 눈덩이 굴리기: 밀수록 커진다. 다 커지면 팔척귀 쪽으로 힘껏 굴린다 ----
  const snowball = {
    start(W) { snowball.fresh(W); W.men = [0, 1, 2].map(() => ({ walk: 0, face: -1 })); },
    fresh(W) { const o = at(D().ball); W.b = { x: o.x, y: o.y, r: 16, a: 0, go: 0 }; },
    aim(b) { // 얼추 겨누면 팔척귀 쪽으로 맞춰 준다
      for (const o of left(D().giants)) { const d = Math.hypot(o.x - b.x, o.y - b.y) || 1, x = (o.x - b.x) / d, y = (o.y - b.y) / d; if (x * b.vx + y * b.vy > Math.cos(tune.snow_aim)) return [x, y]; } return null; },
    big: W => W.b.r >= tune.snow_big,
    use(W) {
      const b = W.b, p = me(); if (b.go > 0 || !gap(b, b.r + 56)) return null;
      if (!snowball.big(W)) return { label: '눈덩이 새로 뭉치기', fn: () => { snowball.fresh(W); sfx.ok(); toast('처음 자리에 새 눈덩이를 뭉쳤다', UI.dim, 2); } };
      return { label: '힘껏 굴리기', fn: () => { const d = dist(b, p) || 1; b.vx = (b.x - p.x) / d; b.vy = (b.y - p.y) / d; const g = snowball.aim(b); if (g) { b.vx = g[0]; b.vy = g[1]; } b.go = tune.snow_roll; sfx.wave(); state.shake = 4; } };
    },
    update(W, dt) {
      const b = W.b, p = me();
      if (b.go > 0) {
        b.go -= dt; const s = tune.snow_speed * dt; b.x += b.vx * s; b.y += b.vy * s; b.a += s; b.r = Math.min(66, b.r + dt * 8); if (Math.floor(b.go * 12) !== Math.floor((b.go + dt) * 12)) burst(b.x, b.y, '#ffffff', 5, 140);
        for (const o of left(D().giants)) if (Math.hypot(o.x - b.x, o.y - b.y) < b.r + 46) { state.shake = 10; sfx.strong(); burst(o.x, o.y - 60, '#ffffff', 40, 360); pop(o.x, o.y - 170, '쿵! 넘어졌다', UI.gold, 26); workDone(o.i, '팔척귀가 넘어졌다 · 새 눈덩이를 굴리세요'); }
        for (const e of state.enemies) if (!e.dead && e.st !== 'seal' && Math.hypot(e.x - b.x, e.y - b.y) < b.r + 20 && !(e.stun > 0)) { e.stun = 2; e.aggro = true; pop(e.x, e.y - 80, '퍽!', '#ffffff', 20); }
        if (b.go <= 0) { burst(b.x, b.y - 20, '#ffffff', 36, 300); snowball.fresh(W); } return;
      }
      const d = dist(b, p) || 1, r = b.r + 20; if (p.dead || d >= r) return;
      const ox = b.x, oy = b.y, was = snowball.big(W); move(b, (b.x - p.x) / d * (r - d), (b.y - p.y) / d * (r - d), 10, 'p'); const m = Math.hypot(b.x - ox, b.y - oy); b.a += m; b.r = Math.min(tune.snow_big, b.r + m * tune.snow_grow);
      if (!was && snowball.big(W)) { sfx.quest(); toast(`눈덩이가 다 컸다 · 팔척귀 반대쪽에 서서 ${KEYRO()} 굴리세요`, '#ffffff', 3.5); }
    },
    target(W) { return snowball.big(W) && gap(W.b, 200) ? nearest(left(D().giants), '팔척귀') : { x: W.b.x, y: W.b.y, label: '눈덩이' }; },
    ground(W) { const b = W.b; if (!snowball.big(W) || b.go > 0 || !gap(b, b.r + 90)) return; const p = me(), d = dist(b, p) || 1, u = { x: b.x, y: b.y, vx: (b.x - p.x) / d, vy: (b.y - p.y) / d }, g = snowball.aim(u), [x, y] = g || [u.vx, u.vy]; for (let k = 1; k < 9; k++) { ctx.fillStyle = g ? `rgba(255,190,60,${1 - k * 0.07})` : `rgba(240,248,255,${0.8 - k * 0.07})`; ctx.fillRect(Math.round((b.x + x * (b.r + k * 40)) / 3) * 3 - 6, Math.round((b.y + y * (b.r + k * 40)) / 3) * 3 - 6, 12, 12); } },
    sprites(W, L, t, near) {
      const b = W.b; if (near(b.x, b.y)) L.push({ y: b.y + 6, d: () => {
        const r = Math.round(b.r / 3) * 3, X = Math.round(b.x / 3) * 3, Y = Math.round((b.y - r + 9) / 3) * 3; shadowAt(b.x, b.y + 6, r * 2); const sb = MAPART.get('play-snowball'); if (sb && MAPART.prop('play-snowball', b.x, b.y + 9, { k: r / sb.w, flip: Math.floor(b.a / 40) % 2 === 1 })) return;
        for (let y = -r; y <= r; y += 3) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)) / 3) * 3; ctx.fillStyle = INK; ctx.fillRect(X - w - 3, Y + y, w * 2 + 6, 3); if (Math.abs(y) < r - 2) { ctx.fillStyle = y > r * 0.35 ? '#9ab0d0' : y > -r * 0.3 ? '#d8e6f4' : '#ffffff'; ctx.fillRect(X - w, Y + y, w * 2, 3); } }
        for (let k = 0; k < 4; k++) { const u = ((b.a / r + k * 1.6) % 3.14) / 3.14; ctx.fillStyle = '#8ea6c8'; ctx.fillRect(X + Math.round((k * 0.28 - 0.5) * r / 3) * 3, Y + Math.round((u * 1.3 - 0.7) * r / 3) * 3, 6, 3); }
      } });
      left(D().giants).forEach(o => { if (near(o.x, o.y)) L.push({ y: o.y, d: () => { const h = drawActor(W.men[o.i], 'palcheok', o.x, o.y, CPX * 1.5); nameTag('하늘만 보는 팔척귀', o.x, o.y - h - 10, '#ffd0a0'); } }); });
    },
    hud(W) { if (W.b.go > 0) panel('굴러간다!', '#ffffff'); else if (gap(W.b, 260)) panel(snowball.big(W) ? '팔척귀 반대쪽에 서서 굴리세요' : '눈덩이를 밀어 키우세요', '#ffffff', (W.b.r - 16) / (tune.snow_big - 16)); },
  };

  // ---- 봉화 잇기: 모닥불에서 횃불에 불을 붙여, 꺼지기 전에 봉수대로 달린다 ----
  const beacon = {
    first: true,
    start(W) { W.fire = 0; W.hp = me().hp; },
    lit: () => [...fires(), ...D().beacon.map(at).filter((_, i) => done(i))],
    use(W) {
      if (W.fire > 0) { const o = left(D().beacon).find(o => gap(o, 100)); return o ? { label: '봉화 올리기', fn: () => { W.fire = tune.torch_time; sfx.fire(); state.shake = 5; burst(o.x, o.y - 170, '#ffb060', 40, 340); workDone(o.i, '봉화가 올랐다 · 다음 봉수대로 달리세요'); } } : null; }
      return beacon.lit().some(o => gap(o, 90)) ? { label: '횃불에 불 붙이기', fn: () => { W.fire = tune.torch_time; sfx.fire(); toast('횃불이 꺼지기 전에 봉수대로! 맞으면 불이 줄어든다', '#ffc080', 3.5); } } : null;
    },
    update(W, dt) {
      const p = me(), hit = p.hp < W.hp - 1; W.hp = p.hp; if (!(W.fire > 0)) return; if (beacon.lit().some(o => gap(o, 90))) W.fire = tune.torch_time;
      W.fire -= dt * (inStorm() ? tune.torch_storm : 1) + (hit ? tune.torch_hit : 0); if (p.dead || W.fire <= 0) { W.fire = 0; sfx.broke(); toast('횃불이 꺼졌다 · 모닥불에서 다시 붙이세요', UI.dim, 3); }
    },
    target(W) { return W.fire > 0 ? nearest(left(D().beacon), '봉수대') : nearest(beacon.lit(), '모닥불'); },
    towers(L, t, near, on) { D().beacon.map(at).forEach((o, i) => { if (near(o.x, o.y)) L.push({ y: o.y - 24, d: () => REGION.drawBeacon(o.x, o.y - 24, t, on(i)) }); }); },
    sprites(W, L, t, near) {
      beacon.towers(L, t, near, done); const p = me(); if (!(W.fire > 0)) return;
      L.push({ y: p.y + 1, d: () => { const q = brush(p.x + 24, p.y - 66), k = Math.floor(t * 9) % 3, s = W.fire / tune.torch_time > 0.35 ? 1 : 0; q(INK, -3, 0, 9, 33); q('#8a5a34', 0, 0, 3, 30); q('#c8482a', -6, -18 - s * 6 - k * 3, 15, 21 + s * 6 + k * 3); q('#ffe08a', 0, -9 - s * 3, 3, 9); } });
    },
    after(L, t, near) { beacon.towers(L, t, near, () => true); },
    hud(W) { if (W.fire > 0) panel(W.fire < 4 ? '횃불이 꺼져 간다!' : '봉수대로 달리세요', W.fire < 4 ? '#ff9a8a' : '#ffc080', W.fire / tune.torch_time); else panel('모닥불에서 횃불에 불을 붙이세요', '#d8ecff'); },
  };
  window.PLAY_SEOLPI = { sieve, thinice, bell, snowball, beacon };
})();
