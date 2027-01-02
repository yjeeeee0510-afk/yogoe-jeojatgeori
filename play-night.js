// PROTOTYPE - NOT FOR PRODUCTION
// 깊은 밤에만 하는 퀘스트 놀이 넷 (DEEP-DEV-001): 불씨 나르기·장승 곁 지키기(장승골), 도깨비불 그물·물때 건너기(소금나루).
// 자리는 region-night.js의 WORK, 조절 값은 config.js 「깊은 밤 놀이」. 부르는 방법은 play-sogeum.js 머리글과 같다. lamps(W)는 night.js가 빛 자리를 물을 때 부른다
window.PLAY_NIGHT = (() => {
  const P = window.PANEL, at = o => workAt(o), D = () => REGION.WORK, me = () => state.p, gap = (o, r) => Math.hypot(me().x - o.x, me().y - o.y) < r;
  const flame = (x, y, t, k = 1) => { if (BOARDART.flame(x, y, t, 0.7 * k, x)) return; const q = P.brush(x, y), j = Math.floor(t * 9) % 3; q('#e8622a', -12 * k, -24 * k - j * 3, 24 * k, 24 * k + j * 3); q('#ffb040', -9 * k, -18 * k, 18 * k, 18 * k); q('#fff0b0', -3, -9 * k, 6, 9 * k); };

  // ---- 불씨 나르기: 당산 등에서 불씨를 담아, 꺼지기 전에 장승 다섯의 등을 차례로 켠다 ----
  const ember = {
    step: () => prog().qd.filter(Boolean).length,
    source() { const k = ember.step(); return k ? NIGHT.lampAt(REGION.LAMPS[D().ember[k - 1]]) : workAt(D().emberFrom); }, // 마지막에 켠 등에서 다시 담는다
    start(W) { W.on = false; },
    use(W) {
      if (!W.on) return gap(ember.source(), 95) ? { label: '불씨 옮겨 담기', fn: () => { W.on = true; W.left = tune.ember_time; W.hp = me().hp; sfx.fire(); burst(me().x, me().y - 60, '#ffb060', 16, 160); toast('불씨가 꺼지기 전에 장승의 등으로 · 맞으면 불씨가 흔들린다', '#ffd890', 3); } } : null;
      const k = ember.step(), i = D().ember[k], o = NIGHT.lampAt(REGION.LAMPS[i]); if (!gap(o, 95)) return null;
      return { label: '불씨 옮기기', fn: () => { NIGHT.light(i); W.left = tune.ember_time; workDone(k, '장승의 등이 켜졌다 · 다음 장승으로 가세요'); if (prog().qState !== 'active') W.on = false; } };
    },
    update(W, dt) {
      if (!W.on) return; const p = me(); if (p.hp < W.hp - 1) { W.left -= tune.ember_hit; pop(p.x, p.y - 130, '불씨가 흔들린다!', '#ffb0a0', 18); } W.hp = p.hp; W.left -= dt;
      if (p.dead || W.left <= 0) { W.on = false; sfx.broke(); burst(p.x, p.y - 80, '#8a8a9a', 14, 120); toast(ember.step() ? '불씨가 꺼졌다 · 마지막에 켠 등에서 다시 담으세요' : '불씨가 꺼졌다 · 당산 등에서 다시 담으세요', '#ffb0a0', 3); }
    },
    target(W) { if (!W.on) return { ...ember.source(), label: '불씨' }; return { ...NIGHT.lampAt(REGION.LAMPS[D().ember[ember.step()]]), label: `장승 ${ember.step() + 1}` }; },
    sprites(W, L, t) { if (W.on) { const p = me(); L.push({ y: p.y + 1, d: () => { const q = P.brush(p.x + p.face * 27, p.y - 48); if (!MAPART.prop('play-ember-bowl', p.x + p.face * 27, p.y - 38)) { q(INK, -12, -3, 24, 15); q('#8a5a3c', -9, 0, 18, 9); } flame(p.x + p.face * 27, p.y - 48, t, 0.5 + 0.7 * Math.max(0, W.left / tune.ember_time)); } }); } },
    lamps(W) { return W.on ? [[me().x, me().y - 40, tune.night_lamp_r * (0.7 + 0.6 * Math.max(0, W.left / tune.ember_time))]] : []; },
    hud(W) { if (W.on) P.panel(`불씨 · 장승 ${ember.step()}/${D().ember.length}`, W.left < 5 ? '#ff9a8a' : '#ffd890', W.left / tune.ember_time); },
  };

  // ---- 장승 곁 지키기: 요괴가 세 번 몰려와 등 셋을 노린다. 치면 사냥꾼에게 돌아선다. 꺼진 등은 다시 켤 수 있고, 셋이 다 꺼지면 그 물결부터 다시 ----
  const ward = {
    spots: () => D().ward.map(at),
    start(W) { W.on = false; W.hp = [tune.ward_hp, tune.ward_hp, tune.ward_hp]; W.foes = []; W.rest = 0; W.hurt = [0, 0, 0]; },
    call(W) { const k = prog().qd.filter(Boolean).length, c = at(D().wardAt), K = ['samjok', 'club', 'geuseun']; W.foes = []; for (let n = 0; n < tune.ward_foes + k; n++) { const a = (n / (tune.ward_foes + k)) * TAU + k, e = workFoe(K[(n + k) % 3], 45, c.x + Math.cos(a) * 330, c.y + Math.sin(a) * 260); if (e) { e.prey = true; e.aggro = false; e.target = null; e.hp = e.hpMax = e.ghost = Math.round(e.hpMax * tune.ward_foe_hp); W.foes.push(e); } } sfx.drum(); toast(`${k + 1}번째 물결 · 등으로 가는 요괴를 치면 돌아선다`, '#ffb0a0', 2.5); },
    use(W) {
      if (!W.on) return gap(at(D().wardAt), 110) ? { label: '등 셋 켜고 지키기', fn: () => { workClear(); ward.start(W); W.on = true; W.rest = 2; sfx.fire(); for (const o of ward.spots()) burst(o.x, o.y - 70, '#ffd070', 14, 160); } } : null;
      const i = ward.spots().findIndex((o, i) => !W.hp[i] && gap(o, 85)); return i < 0 ? null : { label: '등 다시 켜기', fn: () => { W.hp[i] = Math.ceil(tune.ward_hp / 2); const o = ward.spots()[i]; sfx.fire(); burst(o.x, o.y - 70, '#ffd070', 14, 160); } };
    },
    /** 등을 노리는 요괴 한 걸음. 맞으면 여느 요괴로 돌아간다 */
    prey(e, dt) {
      const W = state.work; if (!W || W.kind !== 'ward' || !W.on || e.aggro) { e.prey = false; e.aggro = true; e.target = state.p; return false; }
      const L = ward.spots().map((o, i) => ({ ...o, i })).filter(o => W.hp[o.i] > 0).sort((a, b) => dist(a, e) - dist(b, e)), o = L[0]; if (!o) return true; const d = Math.hypot(o.x - e.x, o.y + 16 - e.y) || 1; e.face = o.x > e.x ? 1 : -1;
      if (d > 56) { const s = NIGHT.stat(e).speed * tune.ward_walk * dt, x = e.x, y = e.y; move(e, (o.x - e.x) / d * s, (o.y + 16 - e.y) / d * s, 16, 'enemy'); if (Math.hypot(e.x - x, e.y - y) < s * 0.3) move(e, (o.y - e.y) / d * s, -(o.x - e.x) / d * s, 16, 'enemy'); e.walk += dt * 8; return true; }
      e.gnaw = (e.gnaw || 0) + dt; if (e.gnaw < tune.ward_gnaw) return true; e.gnaw = 0; e.act = 0.3; W.hp[o.i]--; W.hurt[o.i] = 0.4; sfx.hit(); pop(o.x, o.y - 130, W.hp[o.i] ? '등이 흔들린다!' : '등이 꺼졌다!', '#ffb0a0', 20); return true;
    },
    update(W, dt) {
      W.hurt = W.hurt.map(h => Math.max(0, h - dt)); if (!W.on) return; const over = me().dead || W.hp.every(h => !h) || !gap(at(D().wardAt), 1100);
      if (over) { workClear(); W.on = false; sfx.broke(); toast('등이 모두 꺼졌다 · 장승 앞에서 다시 켜 보세요', '#ffb0a0', 3); return; }
      if (W.rest > 0) { W.rest -= dt; if (W.rest <= 0) ward.call(W); return; }
      if (W.foes.every(e => e.dead || e.st === 'seal' || !state.enemies.includes(e))) { const k = prog().qd.filter(Boolean).length; W.rest = 3; W.hp = W.hp.map(h => h ? Math.min(tune.ward_hp, h + 1) : 0); workDone(k, '물결을 막아 냈다 · 숨을 고르세요'); if (prog().qState !== 'active') W.on = false; }
    },
    target(W) { if (!W.on) return { ...at(D().wardAt), label: '장승 곁' }; const e = W.foes.filter(e => !e.dead && e.st !== 'seal').sort((a, b) => dist(a, me()) - dist(b, me()))[0]; return e ? { x: e.x, y: e.y, label: '몰려오는 요괴' } : null; },
    draw(L, t, near, hp, hurt) { ward.spots().forEach((o, i) => { if (near(o.x, o.y)) L.push({ y: o.y, d: () => { NIGHT.drawLamp(o.x - 21 + (hurt && hurt[i] ? Math.sin(t * 60) * 4 : 0), o.y, hp ? hp(i) : 0, t, true); if (hurt) bar(o.x - 24, o.y + 8, 48, 6, hp(i) / 999, null, '#ffc060'); } }); }); },
    sprites(W, L, t, near) { ward.draw(L, t, near, i => W.on ? W.hp[i] / tune.ward_hp * 999 : 0, W.hurt); },
    after(L, t, near) { ward.draw(L, t, near, () => 999); },
    lamps(W) { return W.on ? ward.spots().filter((_, i) => W.hp[i] > 0).map(o => [o.x, o.y - 30, 230]) : []; },
    hud(W) { if (W.on) P.panel(`물결 ${Math.min(3, prog().qd.filter(Boolean).length + 1)}/3 · 켜진 등 ${W.hp.filter(h => h > 0).length}/3`, W.hp.some(h => !h) ? '#ff9a8a' : '#ffd890', W.hp.reduce((a, b) => a + b, 0) / (3 * tune.ward_hp)); },
  };

  // ---- 도깨비불 그물: 바다 위에 불이 뜬 자리를 외워 그물을 놓는다. 세 판, 불은 셋·넷·다섯 ----
  const COLS = 5, ROWS = 3, spot = i => [96 + (i % COLS) * 132, 108 + Math.floor(i / COLS) * 108];
  const net = {
    start(W) { W.on = false; },
    deal(W) { const n = 3 + prog().qd.filter(Boolean).length, S = new Set(); while (S.size < n) S.add(Math.floor(rng() * COLS * ROWS)); W.fires = [...S]; W.st = 'show'; W.n = 0; W.miss = 0; W.got = []; W.bad = []; W.cur = 7; },
    use(W) {
      if (!W.on) return gap(at(D().net), 95) ? { label: '도깨비불 그물 놓기', fn: () => { P.open(W); net.deal(W); sfx.wave(); } } : null;
      return { label: '그물 던지기', fn: () => {
        if (W.st !== 'cast' || W.got.includes(W.cur) || W.bad.includes(W.cur)) return;
        if (W.fires.includes(W.cur)) { W.got.push(W.cur); sfx.loot(); if (W.got.length === W.fires.length) { W.st = 'won'; W.n = 0; } } else { W.bad.push(W.cur); W.miss++; sfx.broke(); state.shake = 3; if (W.miss >= tune.net_miss) { W.st = 'lost'; W.n = 0; } } } };
    },
    update(W, dt) {
      if (!W.on || !P.tied(W, dt, '그물을 거두었다')) return; W.n += dt;
      if (W.st === 'show') { if (W.n > 0.6 + W.fires.length * tune.net_show + 0.3) { W.st = 'cast'; W.n = 0; sfx.ok(); } return; }
      if (W.st === 'won') { if (W.n < 0.9) return; const k = prog().qd.filter(Boolean).length; workDone(k, '도깨비불을 그물에 담았다 · 다음은 하나가 더 뜬다'); if (prog().qState === 'active') net.deal(W); else W.on = false; return; }
      if (W.st === 'lost') { if (W.n > 1.4) { toast('불이 흩어졌다 · 자리를 다시 잘 보세요', '#ffb0a0', 2); net.deal(W); } return; }
      const k = P.tapped(W); if (!k) return; const x = W.cur % COLS, y = Math.floor(W.cur / COLS), nx = (x + (k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? COLS - 1 : 0)) % COLS, ny = (y + (k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? ROWS - 1 : 0)) % ROWS; W.cur = ny * COLS + nx; sfx.ok();
    },
    busy: P.busy,
    target(W) { return W.on ? null : { ...at(D().net), label: '그물 놓는 자리' }; },
    sprites(W, L, t, near) { const o = at(D().net); if (near(o.x, o.y)) L.push({ y: o.y - 20, d: () => { if (MAPART.prop('play-net-rack', o.x, o.y - 20, { sh: 66 })) return; const q = P.brush(o.x, o.y - 20); shadowAt(o.x, o.y - 20, 66); q(INK, -33, -48, 6, 48); q(INK, 27, -48, 6, 48); q(INK, -33, -48, 66, 6); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) q((i + j) % 2 ? '#b8a878' : '#8a7a50', -27 + i * 9, -42 + j * 9, 6, 6); } }); },
    after(L, t, near) { net.sprites(null, L, t, near); },
    fire(q, x, y, t, a, got) { ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr(80, 170, 255), x - 60, y - 66, 120, 120); ctx.restore(); if (a < 0.4) return; const j = Math.floor(t * 9 + x) % 3 * 3; if (!BOARDART.wisp(x, y - 26, t, a)) { q('#2a7aff', x - 15, y - 21 - j, 30, 36 + j); q('#7ad0ff', x - 9, y - 12, 18, 24); q('#f0fcff', x - 3, y - 3, 6, 12); } if (got) for (let i = -2; i < 3; i++) { q('#d8c890', x + i * 12, y - 30, 3, 57); q('#d8c890', x - 27, y + i * 12, 54, 3); } },
    hud(W) {
      if (!W.on) return; const t = W.T, tip = W.st === 'show' ? '불이 뜨는 자리를 잘 보세요' : W.st === 'cast' ? `방향키 옮기기 · ${KEYN()} 그물 던지기 · 헛그물 ${W.miss}/${tune.net_miss}` : W.st === 'won' ? '모두 담았다!' : '여기였다…';
      P.board(`도깨비불 그물 · 불 ${W.got.length}/${W.fires.length}`, tip, q => {
        const NEWBG = BOARDART.bg('bg-net'); if (!NEWBG) { const g = ctx.createLinearGradient(0, 0, 0, P.PH); g.addColorStop(0, '#0a1430'); g.addColorStop(1, '#0e2c4c'); ctx.fillStyle = g; ctx.fillRect(0, 0, P.PW, P.PH); } for (let i = 0; i < 46; i++) q(i % 3 ? '#1c3e66' : '#345e8a', (hash(i, 5) * P.PW + Math.sin(t + i) * 9 + P.PW) % P.PW, 60 + hash(i, 9) * 330, 27, 3); if (!NEWBG) { q('#c8d4f0', 636, 12, 30, 30); q('#0a1430', 627, 9, 21, 27); }
        for (let i = 0; i < COLS * ROWS; i++) { const [x, y] = spot(i), k = W.fires.indexOf(i), T = W.n - 0.6 - k * tune.net_show; q('#24466c', x - 21, y + 21, 42, 3);
          if (W.st === 'show' && k >= 0 && T > 0 && T < tune.net_show * 1.25) net.fire(q, x, y, t, Math.min(1, T * 8, (tune.net_show * 1.25 - T) * 8));
          if (W.st !== 'show' && (W.got.includes(i) || W.st === 'lost' && k >= 0)) net.fire(q, x, y, t, 1, W.got.includes(i)); if (W.bad.includes(i)) { q('#8a4a4a', x - 15, y - 3, 30, 6); q('#8a4a4a', x - 3, y - 15, 6, 30); } }
        if (W.st === 'cast') { const [x, y] = spot(W.cur), s = 39 + Math.floor(t * 5) % 2 * 3; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { q('#ffe08a', x + a * s - (a > 0 ? 15 : 0), y + b * s, 18, 6); q('#ffe08a', x + a * s, y + b * s - (b > 0 ? 12 : 0), 6, 18); } }
      });
    },
  };

  // ---- 물때 건너기: 갯벌 끝에서 뭍까지. 등을 켜야 다음 널길이 보이고, 널길을 벗어나면 뻘에 빠져 느려진다. 뒤에서 진짜 밀물이 쫓아온다 ----
  const seg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k); };
  const ford = {
    pts: () => D().ford.map(at),
    start(W) { W.on = false; W.k = 0; },
    use(W) {
      const L = ford.pts(); if (!W.on) return gap(L[0], 95) ? { label: '물때 건너기', fn: () => { W.on = true; W.k = 0; W.t0 = 0; state.tide.t = tune.tide_every - tune.tide_time - tune.ford_time; sfx.drum(); toast('밀물이 오기 전에 뭍으로! 등을 켜면 다음 널길이 보인다', '#9cd8ff', 3.5); } } : null;
      const o = L[W.k + 1]; return W.k + 1 < L.length - 1 && gap(o, 90) ? { label: '등 켜기', fn: () => { W.k++; sfx.fire(); burst(o.x, o.y - 50, '#ffd070', 16, 160); pop(o.x, o.y - 110, `${W.k}/${L.length - 2}`, '#ffd890', 22); } } : null;
    },
    off(W) { const L = ford.pts(), p = me(); for (let i = 0; i <= Math.min(W.k, L.length - 2); i++) if (seg(p, L[i], L[i + 1]) < tune.ford_wide) return false; return zoneAt(p.x, p.y) === '갯벌'; },
    slow: W => W && W.on && ford.off(W) ? tune.ford_slow : 1,
    update(W, dt) {
      if (!W.on) return; const L = ford.pts(), p = me(), end = L[L.length - 1]; W.t0 += dt; W.mud = (W.mud || 0) - dt; if (ford.off(W) && W.mud <= 0) { W.mud = 1.6; pop(p.x, p.y - 90, '뻘에 빠진다', '#c8b898', 16); }
      if (p.dead || inTide(p.x, p.y)) { W.on = false; W.k = 0; state.tide.t = 0; state.tide.k = 0; sfx.surf(); if (!p.dead) { p.x = L[0].x; p.y = L[0].y; state.allies.forEach((a, i) => { a.x = p.x - 40 - i * 30; a.y = p.y; }); } toast('물에 쓸려 처음 자리로 왔다 · 물이 빠졌으니 다시 건너 보세요', '#ffb0a0', 3.5); return; }
      if (W.k === L.length - 2 && gap(end, 100)) { W.on = false; workDone(0); }
    },
    target(W) { const L = ford.pts(); return W.on ? { ...L[W.k + 1], label: W.k === L.length - 2 ? '뭍' : `등 ${W.k + 1}` } : { ...L[0], label: '물때 건너기' }; },
    planks(upto) { const L = ford.pts(); for (let i = 0; i < upto && i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], d = dist(a, b), n = Math.floor(d / 30); for (let j = 0; j <= n; j++) { const q = P.brush(a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n), s = (j % 3 - 1) * 3; if (MAPART.prop('play-plank', a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n + 2 + s, { mid: true })) continue; q('#241c16', -24, -9 + s, 48, 21); q(j % 2 ? '#8a6a44' : '#9c7a50', -21, -6 + s, 42, 15); q('#b89468', -21, -6 + s, 30, 3); } } },
    ground(W) { ford.planks(W.on ? W.k + 1 : 1); },
    sprites(W, L, t, near) { ford.pts().slice(1, -1).forEach((o, i) => { if (near(o.x, o.y)) L.push({ y: o.y - 24, d: () => NIGHT.drawFire(o.x + 48, o.y - 24, W.on && i < W.k ? 999 : 0, t, false, true) }); }); const a = ford.pts()[0]; if (!W.on && near(a.x, a.y)) L.push({ y: a.y - 30, d: () => { if (MAPART.prop('play-flag-blue', a.x + 12, a.y - 30, { sh: 24 })) return; const q = P.brush(a.x, a.y - 30); shadowAt(a.x, a.y - 30, 24); q(INK, -3, -75, 9, 75); q('#8a6a3c', 0, -72, 3, 72); q(INK, 6, -75, 33, 24); q('#5ab0f0', 9, -72, 27, 18); } }); },
    lamps(W) { return W.on ? ford.pts().slice(1, W.k + 1).map(o => [o.x + 48, o.y - 40, 270]) : []; },
    hud(W) { if (!W.on) return; const left = Math.max(0, tune.ford_time + tune.tide_ramp - W.t0); P.panel(W.t0 < tune.ford_time ? `밀물까지 ${Math.ceil(tune.ford_time - W.t0)}초` : '밀물이 쫓아온다!', W.t0 < tune.ford_time - 6 ? '#9cd8ff' : '#ff9a8a', left / (tune.ford_time + tune.tide_ramp)); },
  };
  return { ember, ward, net, ford };
})();
