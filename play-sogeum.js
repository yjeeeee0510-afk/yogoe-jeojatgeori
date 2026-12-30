// PROTOTYPE - NOT FOR PRODUCTION
// 소금나루에서만 하는 퀘스트 놀이 다섯 (MAP-REGION-001, 소금나루 3단계). 자리는 region-sogeum.js의 WORK, 조절 값은 config.js.
// index.html이 REGION.PLAY[퀘스트 종류]로 부른다. 안의 state·tune·sfx 같은 것은 모두 index.html의 것이고, 부를 때에만 쓴다.
//   start(W) 시작 상태 · update(W, dt) 한 걸음 · use(W) F로 할 일 · target(W) 화살표 · ground(W, t) 바닥 그림
//   sprites(W, L, t, near) 세워 그리는 것 · after(L, t, near) 보고까지 마친 뒤에도 남는 그림 · hud(W) 안내 창 · first 사람보다 먼저 누르기
(() => {
  const at = o => workAt(o), D = () => REGION.WORK, me = () => state.p;
  const gap = (o, r) => Math.hypot(me().x - o.x, me().y - o.y) < r;
  const left = L => L.map(at).map((o, i) => ({ ...o, i })).filter(o => !prog().qd[o.i]);
  const nearest = (L, label) => { const o = L.sort((a, b) => dist(a, me()) - dist(b, me()))[0]; return o ? { ...o, label } : null; };
  const brush = (x, y) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; };
  const panel = (s, col, v) => { const x = W0 / 2 - 190; box(x, 14, 380, v === undefined ? 40 : 58); textO(s, W0 / 2, 35, 17, col, 'center', true); if (v !== undefined) bar(x + 20, 52, 340, 9, Math.max(0, Math.min(1, v)), null, col); };

  // ---- 소금 굽기: 가마솥 셋의 거품을 넘치기 전에 걷는다 ----
  const salt = {
    start(W) { W.on = false; W.foam = [0, 0, 0]; W.rate = [0, 0, 0]; W.n = 0; W.spill = 0; },
    rate() { return 1 / (tune.salt_fast + rng() * (tune.salt_slow - tune.salt_fast)); },
    use(W) {
      const i = D().salt.findIndex(o => gap(at(o), 82)); if (i < 0) return null;
      if (!W.on) return { label: '소금 굽기 시작', fn: () => { salt.start(W); W.on = true; W.rate = W.rate.map(salt.rate); sfx.fire(); toast('거품이 솥 위로 올라오면 걷으세요 · 넘치면 안 된다', '#e8f4f4', 3.5); } };
      return { label: '거품 걷기', fn: () => { const o = at(D().salt[i]);
        if (W.foam[i] < tune.salt_ready) { pop(o.x, o.y - 120, '아직 이르다', UI.dim, 16); sfx.ok(); return; }
        W.foam[i] = 0; W.rate[i] = salt.rate(); W.n++; sfx.loot(); burst(o.x, o.y - 70, '#ffffff', 14, 150); pop(o.x, o.y - 120, `소금 ${W.n}/${tune.salt_n}`, '#ffffff', 20);
        if (W.n >= tune.salt_n) { W.on = false; workDone(0); } } };
    },
    update(W, dt) {
      if (!W.on) return; if (me().dead || !gap(at(D().salt[1]), 900)) { salt.start(W); toast('솥의 불이 꺼졌다 · 다시 시작해 보세요', UI.dim, 3); return; }
      W.foam.forEach((f, i) => { W.foam[i] = f + W.rate[i] * dt; if (W.foam[i] < 1) return;
        const o = at(D().salt[i]); W.foam[i] = 0; W.rate[i] = salt.rate(); W.spill++; sfx.hurt(); state.shake = 4; burst(o.x, o.y - 60, '#dfe8e8', 20, 220); pop(o.x, o.y - 120, '넘쳤다!', UI.red, 22); });
      if (W.spill >= tune.salt_spill) { salt.start(W); toast('거품이 자꾸 넘쳐 불이 꺼졌다 · 다시 시작해 보세요', UI.dim, 3.5); }
    },
    target(W) { if (!W.on) return { ...at(D().salt[1]), label: '가마솥' }; const i = W.foam.indexOf(Math.max(...W.foam)); return { ...at(D().salt[i]), label: '거품' }; },
    hud(W) { if (W.on) panel(`소금 ${W.n}/${tune.salt_n} · 넘친 수 ${W.spill}/${tune.salt_spill}`, W.spill ? '#ffd0a0' : '#ffffff', W.n / tune.salt_n); },
  };

  // ---- 물때 맞춰 조개 캐기: 물이 빠진 뻘의 숨구멍을 판다. 물속에서는 못 캔다 ----
  const clam = {
    start(W) { W.dig = -1; W.d = 0; },
    use(W) {
      if (W.dig >= 0) return null; const o = left(D().clam).find(o => gap(o, 62)); if (!o) return null;
      if (inTide(o.x, o.y)) return { label: '물이 빠지면 캘 수 있다', fn: () => toast('밀물이 들었다 · 물이 빠지기를 기다리세요', '#9cd8ff', 2.5) };
      return { label: '조개 캐기', fn: () => { W.dig = o.i; W.d = 0; W.x = me().x; W.y = me().y; sfx.ok(); } };
    },
    update(W, dt) {
      if (W.dig < 0) return; const o = at(D().clam[W.dig]);
      if (me().dead || me().roll > 0 || Math.hypot(me().x - W.x, me().y - W.y) > 26) { W.dig = -1; pop(o.x, o.y - 50, '멈췄다', UI.dim, 16); return; }
      W.d += dt; if (Math.floor(W.d * 6) !== Math.floor((W.d - dt) * 6)) burst(o.x, o.y - 6, '#6e6352', 4, 90);
      if (W.d < tune.clam_dig) return;
      const i = W.dig; W.dig = -1; burst(o.x, o.y - 10, '#e8dcc8', 12, 140); workDone(i);
      if (prog().qState === 'active' && rng() < tune.clam_foe) { const e = workFoe('jangja', 15, o.x, o.y); if (e) toast('뻘 속에서 장자마리가 튀어나왔다!', UI.red, 2.5); }
    },
    target(W) { return nearest(left(D().clam).filter(o => !inTide(o.x, o.y)), '조개 숨구멍') || { ...at(D().clam[0]), label: '갯벌 (물이 빠지면)' }; },
    ground(W, t) { for (const o of left(D().clam)) { if (Math.abs(o.x - me().x) > 900 || inTide(o.x, o.y)) continue; const q = brush(o.x, o.y), b = Math.floor(t * 3 + o.i) % 4;
      if (!MAPART.prop('play-clam-hole', o.x, o.y, { mid: true })) { q('#2c2620', -18, -9, 36, 18); q('#4a4138', -15, -6, 30, 12); q('#1c1814', -9, -3, 6, 6); q('#1c1814', 6, 0, 6, 6); q('#e8dcc8', -3, -6, 9, 6); q('#a89878', -3, -3, 9, 3); } if (b < 3) q('#d8ecf0', -9 + b * 6, -15 - b * 3, 6, 6); } },
    hud(W) { if (W.dig >= 0) panel('조개를 캐는 중 · 움직이지 마세요', '#e8dcc8', W.d / tune.clam_dig); else if (state.tide.k > 0.02) panel('밀물이 들었다 · 물이 빠지기를 기다리세요', '#9cd8ff'); },
  };

  // ---- 노래에 홀린 뱃사람 셋: 깨워서 나루터로 데려온다. 노래가 들리면 곁에 붙어 있어야 바다로 가지 않는다 ----
  const lure = {
    start(W) { W.men = D().lure.from.map(o => ({ ...at(o), on: false, walk: 0, face: 1 })); W.song = tune.lure_song; W.sing = 0; W.trail = []; },
    use(W) { const i = W.men.findIndex((m, i) => !prog().qd[i] && !m.on && gap(m, 80)); if (i < 0) return null;
      return { label: '흔들어 깨우기', fn: () => { const m = W.men[i]; m.on = true; W.song = Math.min(W.song, 4); sfx.heal(); pop(m.x, m.y - 90, '으, 으응…?', '#d8f0ff', 18); toast('나루터로 데려가세요 · 노래가 들리면 곁에 붙어 있기', '#d8f0ff', 3.5); workFoe('ineo', 16, m.x, m.y); } }; },
    update(W, dt) {
      const p = me(), T = W.trail, last = T[T.length - 1]; if (!last || dist(last, p) > 18) { T.push({ x: p.x, y: p.y }); if (T.length > 40) T.shift(); }
      const led = W.men.filter((m, i) => m.on && !prog().qd[i]); if (!led.length) { W.sing = 0; return; }
      if (W.sing > 0) { W.sing -= dt; if (W.sing <= 0) W.song = tune.lure_song * (0.8 + rng() * 0.4); }
      else if ((W.song -= dt) <= 0) { W.sing = tune.lure_sing; sfx.warn(); pop(p.x, p.y - 130, '♪ 노랫소리가 들린다', '#9cf0e0', 20); }
      let k = 0; W.men.forEach((m, i) => { if (!m.on || prog().qd[i]) return; k++;
        const d = dist(m, p), pull = W.sing > 0 && d > tune.lure_hold; let gx, gy, v;
        if (pull) { gx = m.x + 20; gy = m.y + 60; v = 95; } else { const g = T[Math.max(0, T.length - 1 - k * 3)] || p; gx = g.x; gy = g.y; v = d > 90 ? 320 : 230; }
        const dx = gx - m.x, dy = gy - m.y, n = Math.hypot(dx, dy); m.pull = pull; if (n > 6 && (pull || d > 55)) { const s = Math.min(n, v * dt); m.x += dx / n * s; m.y += dy / n * s; m.walk += dt * 9; m.face = dx > 0 ? 1 : -1; }
        if (d > tune.lure_lost || p.dead) { Object.assign(m, at(D().lure.from[i]), { on: false }); toast('뱃사람이 노래에 이끌려 돌아가 버렸다', UI.dim, 3); return; }
        const to = at(D().lure.to); if (Math.hypot(m.x - to.x, m.y - to.y) < 190) { m.on = false; workDone(i, '뱃사람이 정신을 차렸다 · 다음 사람을 찾으세요'); } });
    },
    target(W) { const led = W.men.some((m, i) => m.on && !prog().qd[i]); return led ? { ...at(D().lure.to), label: '나루터' } : nearest(W.men.filter((m, i) => !prog().qd[i]).map(m => ({ x: m.x, y: m.y })), '홀린 뱃사람'); },
    sprites(W, L, t, near) { W.men.forEach((m, i) => { if (prog().qd[i] || !near(m.x, m.y)) return; L.push({ y: m.y, d: () => { const sway = m.on ? 0 : Math.round(Math.sin(t * 2 + i) * 2) * 3; drawActor(m, 'pojol', m.x + sway, m.y, CPX); nameTag(m.pull ? '♪ 바다로 간다!' : m.on ? '뱃사람' : '♪ 홀린 뱃사람', m.x, m.y - 96, m.pull ? '#ff9a8a' : '#9cf0e0'); } }); }); },
    hud(W) { const n = W.men.filter((m, i) => m.on && !prog().qd[i]).length; if (n) panel(W.sing > 0 ? '노래가 들린다! 곁에 붙어 있으세요' : `뱃사람 ${n}명과 나루터로`, W.sing > 0 ? '#ff9a8a' : '#d8f0ff'); },
  };

  // ---- 약 실은 나룻배: 배에 오르는 물귀신을 밀어낸다 (배 위의 일은 index.html의 나룻배를 쓴다) ----
  const ferry = {
    start() {},
    use() { if (!gap(at(D().ferry), 120)) return null; return { label: '약을 실으러 배 타기', fn: () => { const no = travelBlock(); if (no) { toast(no, UI.dim, 2); return; }
      startBoat('sogeum', DOCKS.jeojat[0].at, { kind: 'ghost', time: tune.ferry_time, lives: tune.ferry_lives, done: won => { if (won) workDone(0); else toast('약 상자가 물에 빠졌다 · 다시 실어 오자', UI.dim, 3.5); } }); } }; },
    update() {}, target() { return { ...at(D().ferry), label: '나룻배' }; },
  };

  // ---- 대문마다 처용 얼굴: 움직이는 붓끝이 붉은 칸에 왔을 때 누른다. 세 번이면 얼굴 하나 ----
  const mask = {
    first: true,
    start(W) { W.i = -1; W.n = 0; W.pos = 0; W.dir = 1; W.c = 0.5; W.miss = 0; },
    use(W) {
      const o = left(D().mask).find(o => gap(o, 74)); if (!o) return null;
      if (W.i !== o.i) return { label: '처용 얼굴 그리기', fn: () => { mask.start(W); W.i = o.i; W.c = 0.25 + rng() * 0.5; sfx.ok(); toast('붓끝이 붉은 칸에 올 때 누르세요 (세 번)', '#ff9a8a', 3); } };
      return { label: `붓질 ${W.n + 1}/3`, fn: () => { const h = at(D().mask[W.i]);
        if (Math.abs(W.pos - W.c) > tune.mask_w) { W.miss = 0.4; sfx.ok(); pop(h.x, h.y - 130, '빗나갔다', UI.dim, 16); return; }
        W.n++; W.c = 0.15 + rng() * 0.7; sfx.loot(); burst(h.x, h.y - 80, '#c2384a', 10, 120); if (W.n >= 3) { const i = W.i; W.i = -1; workDone(i, '처용 얼굴을 걸었다 · 다음 대문으로 가세요'); } } };
    },
    update(W, dt) { if (W.i < 0) return; if (me().dead || !gap(at(D().mask[W.i]), 110)) { W.i = -1; return; }
      W.miss = Math.max(0, W.miss - dt); W.pos += W.dir * tune.mask_speed * (1 + W.n * 0.2) * dt; if (W.pos > 1) { W.pos = 1; W.dir = -1; } if (W.pos < 0) { W.pos = 0; W.dir = 1; } },
    target() { return nearest(left(D().mask), '대문'); },
    sprites(W, L, t, near) { D().mask.map(at).forEach((o, i) => { if (!near(o.x, o.y)) return; const n = prog().qd[i] ? 3 : W.i === i ? W.n : 0; L.push({ y: o.y - 20, d: () => mask.face(o.x, o.y - 84, n, 0.6) }); }); },
    after(L, t, near) { (D() ? D().mask : []).map(at).forEach(o => { if (near(o.x, o.y)) L.push({ y: o.y - 20, d: () => mask.face(o.x, o.y - 84, 3, 0.6) }); }); },
    face(x, y, n, k = 1) { // 처용 얼굴: 붉은 얼굴에 검은 사모, 복숭아 가지와 모란. n은 그린 만큼
      if (n > 2 && MAPART.prop('play-cheoyong-face', x, y, { mid: true })) return; // 다 그린 얼굴은 새 그림
      ctx.save(); ctx.translate(Math.round(x / 3) * 3, Math.round(y / 3) * 3); ctx.scale(k, k); const q = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
      q(INK, -36, -42, 72, 84); q('#e8dcc0', -33, -39, 66, 78); q('#cfc0a0', -33, 33, 66, 6);
      if (n > 0) { q('#8e2430', -21, -18, 42, 48); q('#c2384a', -18, -18, 36, 42); q('#d85a5a', -18, -18, 36, 9); }
      if (n > 1) { q(INK, -27, -30, 54, 15); q('#2c2e38', -24, -27, 48, 9); q(INK, -12, -39, 24, 12); q('#f0a0b0', 12, -36, 12, 9); q('#6e9a4a', 21, -39, 9, 6); q('#f0c0c8', -24, -36, 9, 9); }
      if (n > 2) { q('#fff8e8', -12, -9, 9, 6); q('#fff8e8', 3, -9, 9, 6); q(INK, -9, -9, 3, 6); q(INK, 6, -9, 3, 6); q('#8e2430', -3, -3, 6, 12); q('#fff8e8', -9, 12, 18, 6); q(INK, -12, 9, 3, 6); q(INK, 9, 9, 3, 6); q(INK, -12, 24, 24, 3); q(INK, -3, 24, 6, 12); }
      ctx.restore(); },
    hud(W) { if (W.i < 0) return; const x = W0 / 2 - 190; box(x, 14, 380, 62); textO(`처용 얼굴 · 붓질 ${W.n}/3`, W0 / 2, 34, 17, W.miss ? UI.dim : '#ff9a8a', 'center', true);
      ctx.fillStyle = INK; ctx.fillRect(x + 20, 52, 340, 15); ctx.fillStyle = '#3a4a78'; ctx.fillRect(x + 23, 55, 334, 9); const X = v => x + 23 + Math.max(0, Math.min(1, v)) * 334; ctx.fillStyle = '#e05050'; ctx.fillRect(X(W.c - tune.mask_w), 55, X(W.c + tune.mask_w) - X(W.c - tune.mask_w), 9); ctx.fillStyle = '#ffffff'; ctx.fillRect(X(W.pos) - 3, 49, 6, 21); },
  };
  window.PLAY_SOGEUM = { salt, clam, lure, ferry, mask };
})();
