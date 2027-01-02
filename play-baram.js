// PROTOTYPE - NOT FOR PRODUCTION
// 바람섬에서만 하는 퀘스트 놀이 여섯 (ISLE-DEV-001). 자리는 region-baram.js의 WORK, 조절 값은 config.js 「바람섬 놀이」.
// index.html이 REGION.PLAY[퀘스트 종류]로 부른다. 부르는 방법은 play-sogeum.js, slow·busy는 play-dokjang.js 머리글과 같다.
// 물질·태우·돌담·춤은 화면 가운데 작은 판에서 하고, 판이 열린 동안 사냥꾼은 제자리에 선다. 구르기(Space)로 언제든 그만둔다
(() => {
  const at = o => workAt(o), D = () => REGION.WORK, me = () => state.p, done = i => !!prog().qd[i];
  const gap = (o, r) => Math.hypot(me().x - o.x, me().y - o.y) < r;
  const left = L => L.map(at).map((o, i) => ({ ...o, i })).filter(o => !done(o.i));
  const nearest = (L, label) => { const o = L.sort((a, b) => dist(a, me()) - dist(b, me()))[0]; return o ? { ...o, label } : null; };
  const brush = (x, y, flip) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + (flip ? -a - w : a), y + b, w, h); }; };
  const panel = (s, col, v) => { const x = W0 / 2 - 190; box(x, 14, 380, v === undefined ? 40 : 58); textO(s, W0 / 2, 35, 17, col, 'center', true); if (v !== undefined) bar(x + 20, 52, 340, 9, Math.max(0, Math.min(1, v)), null, col); };
  const bump = part => { const p = me(); if (p.dead) return; const d = Math.round(pStats().hpMax * part); p.hp = Math.max(1, p.hp - d); p.hurt = 0.3; state.redT = 0.35; state.shake = 6; sfx.hurt(); };

  // ---- 판: 왼쪽 위 (PX, PY), 크기 PW×PH. 판 안의 자리는 모두 판 좌표로 적는다 ----
  const PW = 720, PH = 400, PX = (1280 - PW) / 2, PY = 188;
  const dot = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x / 3) * 3, Math.round(y / 3) * 3, w, h); };
  const FLAG_POLE = 8; // 새 깃발 그림에서 장대가 왼쪽 끝에서 떨어진 거리 (화면 픽셀)
  function board(title, tip, fn) {
    box(PX - 12, PY - 46, PW + 24, PH + 88); textO(title, W0 / 2, PY - 23, 19, UI.gold, 'center', true); text(tip, W0 / 2, PY + PH + 21, 15, UI.text, 'center');
    ctx.save(); ctx.beginPath(); ctx.rect(PX, PY, PW, PH); ctx.clip(); ctx.translate(PX, PY); fn(dot); ctx.restore();
  }
  const open = W => { const p = me(); W.on = true; W.px = p.x; W.py = p.y; W.T = 0; W.tm = [0, 0]; };
  const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  /** 누르고 있는 방향 (방향키나 휴대폰 이동 판) */
  function hold() {
    let x = 0, y = 0; for (const k in DIRS) if (down.has(k)) { x += DIRS[k][0]; y += DIRS[k][1]; }
    if (Math.hypot(touchMove.x, touchMove.y) > 0.3) { x = touchMove.x; y = touchMove.y; } const l = Math.max(1, Math.hypot(x, y)); return [x / l, y / l];
  }
  /** 이번에 새로 누른 방향 하나 (없으면 null) */
  function tapped(W) {
    for (const k in DIRS) if (pressed(k)) return k;
    const x = touchMove.x, y = touchMove.y, m = Math.abs(x) > Math.abs(y) ? [Math.abs(x) > 0.5 ? Math.sign(x) : 0, 0] : [0, Math.abs(y) > 0.5 ? Math.sign(y) : 0], was = W.tm; W.tm = m;
    return (m[0] || m[1]) && (m[0] !== was[0] || m[1] !== was[1]) ? Object.keys(DIRS).find(k => DIRS[k][0] === m[0] && DIRS[k][1] === m[1]) : null;
  }
  /** 판이 열린 동안 사냥꾼을 제자리에 묶는다. 구르거나 쓰러지면 판을 닫고 거짓을 준다 */
  function tied(W, dt, bye) {
    const p = me(); W.T += dt; if (p.dead || (p.roll > 0 && W.T > 0.3)) { W.on = false; p.roll = 0; toast(bye, UI.dim, 2.5); return false; }
    p.roll = 0; p.x = W.px; p.y = W.py; p.inv = Math.max(p.inv || 0, 0.3); return true;
  }
  const busy = W => W.on ? `축지(${K('roll')})로 그만둘 수 있다` : null;

  // ---- 숨 참고 물질: 숨이 다하기 전에 따서 떠오른다. 떠올라야 망사리에 담긴다 ----
  const SHELLS = [[90, 340], [214, 366], [322, 300], [436, 362], [556, 322], [650, 368]];
  const dive = {
    start(W) { W.on = false; },
    use(W) { return !W.on && gap(at(D().dive), 90) ? { label: '물질하기', fn: () => { open(W); Object.assign(W, { x: 360, y: 40, air: tune.dive_breath, bag: [], sting: 0, face: 1 }); sfx.wave(); } } : null; },
    jelly: t => [0, 1, 2].map(i => [130 + i * 230 + Math.sin(t * (0.7 + i * 0.2) + i * 2) * 95, 175 + i * 28 + Math.cos(t * 0.9 + i) * 50]),
    update(W, dt) {
      if (!W.on || !tied(W, dt, '물 밖으로 나왔다')) return; const [mx, my] = hold(), s = tune.dive_speed * (1 - 0.1 * W.bag.length) * dt; if (mx) W.face = mx > 0 ? 1 : -1;
      W.x = Math.max(24, Math.min(PW - 24, W.x + mx * s)); W.y = Math.max(36, Math.min(PH - 22, W.y + my * s)); W.sting = Math.max(0, W.sting - dt);
      if (W.y < 62) { // 물 위: 숨을 고르고 딴 것을 담는다
        W.air = Math.min(tune.dive_breath, W.air + dt * 12); if (!W.bag.length) return; const L = W.bag; W.bag = []; sfx.heal();
        for (const i of L) if (prog().qState === 'active') workDone(i, `호오이! 숨비소리와 함께 ${L.length}개를 담았다`); if (prog().qState !== 'active') W.on = false; return;
      }
      W.air -= dt; SHELLS.forEach(([x, y], i) => { if (!done(i) && !W.bag.includes(i) && Math.hypot(W.x - x, W.y - y) < 30) { W.bag.push(i); sfx.loot(); } });
      if (!W.sting) for (const [x, y] of dive.jelly(W.T)) if (Math.hypot(W.x - x, W.y - y) < 34) { W.sting = 1.2; W.air -= tune.dive_sting; state.shake = 4; sfx.hurt(); break; }
      if (W.air <= 0) { W.bag = []; W.x = 360; W.y = 40; W.air = 1; bump(0.05); toast('숨이 모자라 딴 것을 놓쳤다 · 조금씩 나눠 따세요', '#ffb0a0', 3); }
    },
    busy,
    target(W) { return W.on ? null : { ...at(D().dive), label: '물질하는 웅덩이' }; },
    float(x, y, t) { if (MAPART.prop('play-tewak', x, y + 6 + Math.round(Math.sin(t * 2) * 1.5) * 2)) return; const q = brush(x, y + Math.sin(t * 2) * 3); q(INK, -18, -18, 36, 21); q('#e8783a', -15, -15, 30, 15); q('#ffb070', -15, -15, 15, 6); q(INK, -3, -33, 6, 15); q('#fff6d8', 3, -33, 12, 9); }, // 테왁
    sprites(W, L, t, near) { const [x, y] = D().float, o = at([x, y]); if (near(o.x, o.y)) L.push({ y: o.y, d: () => dive.float(o.x, o.y, t) }); },
    after(L, t, near) { const o = at(D().float); if (near(o.x, o.y)) L.push({ y: o.y, d: () => dive.float(o.x, o.y, t) }); },
    hud(W) {
      if (!W.on) return; const t = W.T;
      board('숨 참고 물질', '방향키 헤엄 · 물 위로 올라오면 담긴다 · 해파리는 피하세요', q => {
        const NEWBG = BOARDART.bg('bg-dive'); if (!NEWBG) { const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#5fb8d8'); g.addColorStop(0.16, '#2c86b4'); g.addColorStop(1, '#0c2c50'); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH); } // 새 그림 바닷속 (BOARD-ART-001), 없으면 옛 그림
        if (!NEWBG) q('#d8f0f8', 0, 0, PW, 27); for (let i = 0; i < 24; i++) q('#ffffff', i * 30 + Math.sin(t * 2 + i) * 6, 27, 18, 3);
        for (let i = 0; i < 24; i++) { const x = i * 31, y = PH - 24 - (i * 7 % 5) * 6; if (!NEWBG) { q('#141c28', x, y, 33, 60); q('#28384a', x, y, 33, 3); } if (i % 3 === 0 && !BOARDART.weed(x + 15, PH - 18 - (i % 2) * 6, t, i)) for (let j = 0; j < 9; j++) q(j % 2 ? '#2e6a48' : '#4a9060', x + 12 + Math.sin(t * 1.6 + j * 0.6 + i) * j, PH - 40 - j * 9, 6, 9); }
        SHELLS.forEach(([x, y], i) => {
          if (done(i) || W.bag.includes(i)) return; const old = !MAPART.prop(i % 2 ? 'play-conch' : 'play-abalone', x, y, { mid: true }); if (old) q(INK, x - 18, y - 12, 36, 24);
          if (!old) { /* 새 그림 */ } else if (i % 2) { q('#c88a5a', x - 15, y - 9, 30, 18); q('#f0c890', x - 9, y - 9, 12, 6); q('#7a4a30', x + 3, y - 3, 9, 9); } else { q('#5a7a78', x - 15, y - 9, 30, 18); q('#a8e0d0', x - 9, y - 6, 18, 9); q('#ffffff', x - 6, y - 6, 6, 3); }
          if (Math.floor(t * 3 + i) % 4 === 0) q('#ffffff', x + 15, y - 18, 3, 9);
        });
        for (const [x, y] of dive.jelly(t)) { if (MAPART.prop('play-jellyfish', x, y + 3, { mid: true, a: 0.9 })) continue; ctx.globalAlpha = 0.85; q('#e8a0d0', x - 18, y - 15, 36, 18); q('#ffd8f0', x - 12, y - 15, 15, 6); for (let j = 0; j < 4; j++) q('#c878b0', x - 15 + j * 9, y + 3, 3, 15 + Math.round(Math.sin(t * 5 + j) * 2) * 3); ctx.globalAlpha = 1; }
        const f = W.face, k = Math.floor(t * 6) % 2 * 3, r = (c, a, b, w, h) => q(c, W.x + (f > 0 ? a : -a - w), W.y + b, w, h);
        if (!(W.sting && Math.floor(t * 16) % 2)) { if (!MAPART.prop('play-haenyeo-swim', W.x, W.y + k - 1, { mid: true, flip: f < 0 })) { r(INK, -30, -9, 60, 21); r('#e8e4e0', -24, -6, 30, 15); r('#2a2a34', -36, -3 + k, 15, 6); r('#2a2a34', -36, 6 - k, 15, 6); r('#e8b890', 6, -9, 21, 18); r('#2a2a34', 6, -15, 21, 9); r('#8ad0f0', 15, -6, 12, 9); r('#e8b890', 21, 6, 15, 6); } }
        W.bag.forEach((_, i) => q('#ffd070', W.x - 12 + i * 12, W.y - 30, 9, 9)); if (W.y > 62) for (let i = 0; i < 3; i++) q('#d8f0ff', W.x + f * 24 + i * 6, W.y - 18 - ((t * 60 + i * 20) % 60), 6, 6);
        bar(PW / 2 - 150, 9, 300, 12, Math.max(0, W.air / tune.dive_breath), null, W.air < 4 ? UI.red : '#5ab0f0');
      });
    },
  };

  // ---- 태우 띄우기: 바람을 읽어 돛을 올리고 내린다. 돛을 내려야 섬바위에 댄다 ----
  const ISLETS = [[596, 74], [628, 320], [330, 206]], REEFS = [[214, 118], [452, 116], [474, 300], [196, 296], [330, 338]], WIND = [[1, 0, '서풍'], [0, 1, '북풍'], [-1, 0, '동풍'], [0, -1, '남풍']];
  const raft = {
    start(W) { W.on = false; },
    use(W) {
      if (W.on) return { label: W.sail ? '돛 내리기' : '돛 올리기', fn: () => { W.sail = !W.sail; sfx[W.sail ? 'wave' : 'ok'](); } };
      return gap(at(D().raft), 95) ? { label: '태우 띄우기', fn: () => { open(W); Object.assign(W, { x: 64, y: 206, vx: 0, vy: 0, d: 0, n: 0, left: tune.raft_every, sail: false, hit: 0 }); sfx.wave(); } } : null;
    },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '태우를 묶어 두었다')) return; const [mx, my] = hold(), w = WIND[W.d], a = Math.min(1, dt * 2.6); W.hit = Math.max(0, W.hit - dt);
      W.left -= dt; if (W.left < 1.6 && W.n === W.d) W.n = (W.d + 1 + Math.floor(rng() * 3)) % 4; if (W.left <= 0) { W.d = W.n; W.left = tune.raft_every; sfx.wave(); }
      W.vx += (mx * tune.raft_row + (W.sail ? w[0] * tune.raft_wind : 0) - W.vx) * a; W.vy += (my * tune.raft_row + (W.sail ? w[1] * tune.raft_wind : 0) - W.vy) * a; W.x += W.vx * dt; W.y += W.vy * dt;
      if (W.x < 30 || W.x > PW - 30) { W.x = Math.max(30, Math.min(PW - 30, W.x)); W.vx = 0; } if (W.y < 36 || W.y > PH - 24) { W.y = Math.max(36, Math.min(PH - 24, W.y)); W.vy = 0; }
      for (const [x, y] of REEFS) { const d = Math.hypot(W.x - x, W.y - y) || 1; if (d >= 42) continue; const u = (W.x - x) / d, v = (W.y - y) / d; W.x = x + u * 43; W.y = y + v * 43; W.vx = u * 70; W.vy = v * 70; if (!W.hit) { W.hit = 1; W.sail = false; state.shake = 6; sfx.hit(); toast('바위에 부딪혀 돛이 내려갔다', '#ffb0a0', 1.6); } }
      ISLETS.forEach(([x, y], i) => { if (!W.on || done(i) || Math.hypot(W.x - x, W.y - y) > 54) return; if (W.sail) { if (!(W.say > W.T)) { W.say = W.T + 3; toast('돛을 내려야 댈 수 있다', UI.gold, 2); } return; } workDone(i, '섬바위에 태우를 댔다 · 다음 섬바위로 가세요'); if (prog().qState !== 'active') W.on = false; });
    },
    busy,
    target(W) { return W.on ? null : { ...at(D().raft), label: '태우' }; },
    boat(q, x, y, sail, w) {
      if (MAPART.lamp('play-taewoo-top', x, y + 18, sail ? null : '#000000', { pick: 'sail' })) { if (!sail) { q(INK, x - 15, y - 21, 30, 9); q('#d8c8a0', x - 12, y - 18, 24, 3); } return; } // 돛을 내리면 돛만 지운 그림에 말아 둔 돛을 그린다
      q(INK, x - 27, y - 15, 54, 33); for (let i = 0; i < 4; i++) q(i % 2 ? '#a8783c' : '#c8965a', x - 24, y - 12 + i * 7, 48, 6); q(INK, x - 3, y - 39, 6, 36);
      if (sail) { const o = w[0] * 9; q(INK, x - 18 + o, y - 45, 36, 30); q('#f4ead0', x - 15 + o, y - 42, 30, 24); q('#d8c8a0', x - 15 + o, y - 30, 30, 3); } else { q(INK, x - 15, y - 21, 30, 9); q('#d8c8a0', x - 12, y - 18, 24, 3); }
    },
    moor(L, t, near) { const o = at(D().raftAt); if (near(o.x, o.y)) L.push({ y: o.y, d: () => MAPART.prop('play-taewoo', o.x, o.y + 18 + Math.round(Math.sin(t * 2) * 1.5) * 2) || raft.boat(dot, o.x, o.y + Math.sin(t * 2) * 3, false, [0, 0]) }); },
    sprites(W, L, t, near) { if (!W.on) raft.moor(L, t, near); }, after(L, t, near) { raft.moor(L, t, near); },
    hud(W) {
      if (!W.on) return; const t = W.T, w = WIND[W.d], soon = W.n !== W.d;
      board('태우 띄우기', `가려는 쪽으로 바람이 불 때 돛 · ${KEYN()} 돛 ${W.sail ? '내리기' : '올리기'} · 돛을 내려야 섬바위에 댄다`, q => {
        if (!BOARDART.bg('bg-raft')) { ctx.fillStyle = '#1e5a8c'; ctx.fillRect(0, 0, PW, PH); } for (let i = 0; i < 60; i++) { const u = hash(i, 5) * PW + w[0] * t * 60, v = hash(i, 9) * PH + w[1] * t * 60; q(i % 3 ? '#3a7cb0' : '#8cc8e8', ((u % PW) + PW) % PW, ((v % PH) + PH) % PH, w[0] ? 24 : 6, w[0] ? 3 : 15); }
        for (const [x, y] of REEFS) { if (MAPART.prop('play-sea-rock', x, y + 14)) continue; q('#8cc8e8', x - 30, y - 12, 60, 30); q(INK, x - 24, y - 18, 48, 33); q('#3a3a46', x - 21, y - 15, 42, 27); q('#5c5c6a', x - 21, y - 15, 24, 9); }
        ISLETS.forEach(([x, y], i) => { if (MAPART.lamp('play-isle-rock', x, y + 22, done(i) ? '#7ad08a' : null, { pick: 'orange' })) return; q('#a8dcf0', x - 45, y - 18, 90, 42); q(INK, x - 39, y - 30, 78, 48); q('#54545e', x - 36, y - 27, 72, 42); q('#6e8a4a', x - 36, y - 27, 72, 12); q('#8cac5c', x - 30, y - 27, 30, 6); q(INK, x, y - 63, 6, 36); q(done(i) ? '#7ad08a' : '#ff8a5a', x + 6, y - 63, 27, 18); });
        raft.boat(q, W.x, W.y, W.sail, w); const a = WIND[W.n], col = soon ? '#ffd070' : '#d8f4ff'; box(12, 9, 138, 48); text((soon ? '곧 ' : '') + a[2], 98, 33, 16, col, 'center', true);
        ctx.save(); ctx.translate(40, 33); ctx.rotate(Math.atan2(a[1], a[0])); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(0, -12); ctx.lineTo(0, -5); ctx.lineTo(-15, -5); ctx.lineTo(-15, 5); ctx.lineTo(0, 5); ctx.lineTo(0, 12); ctx.fill(); ctx.restore();
      });
    },
  };

  // ---- 바람길 달리기: 시작 깃발에서 뛰어 다섯 깃발을 차례로 지난다 ----
  const windrun = {
    start(W) { W.on = false; W.k = 0; },
    use(W) { return !W.on && gap(at(D().runFrom), 90) ? { label: `달리기 시작 (${tune.run_time}초)`, fn: () => { W.on = true; W.k = 0; W.left = tune.run_time; sfx.quest(); burst(me().x, me().y - 30, '#ffffff', 20, 220); toast('바람길을 갈아타며 깃발을 차례로 지나세요', '#d8f0ff', 3); } } : null; },
    update(W, dt) {
      if (!W.on) return; const F = D().flags; W.left -= dt; if (me().dead || W.left <= 0) { W.on = false; toast('바람보다 늦었다 · 시작 깃발에서 다시 뛰어 보세요', '#ffb0a0', 3); sfx.broke(); return; }
      const o = at(F[W.k]); if (!gap(o, 90)) return; W.k++; sfx.loot(); burst(o.x, o.y - 50, '#ffe08a', 18, 220); pop(o.x, o.y - 110, `${W.k}/${F.length}`, UI.gold, 26);
      if (W.k >= F.length) { const s = W.left; W.on = false; F.forEach((_, i) => { if (prog().qState === 'active') workDone(i, ''); }); toast(`바람보다 빨랐다! ${s.toFixed(1)}초를 남겼다`, UI.gold, 3); }
    },
    target(W) { return W.on ? { ...at(D().flags[W.k]), label: `깃발 ${W.k + 1}` } : { ...at(D().runFrom), label: '달리기 시작' }; },
    flag(x, y, t, col, n) {
      const q = brush(x, y), d = window.REGION_BARAM.DIR[state.wind ? state.wind.d : 0][0] < 0 ? -1 : 1; shadowAt(x, y, 24); const F = MAPART.get('play-flag-grey'); if (F && MAPART.prop(col === '#4ab07a' ? 'play-flag-green' : col === '#ff8a4a' ? 'play-flag-orange' : 'play-flag-grey', x + d * (F.w - FLAG_POLE), y + 3, { flip: d < 0 })) { if (n) textO(n, x + d * 30, y - F.h * 2 - 6, 18, '#ffffff', 'center', true); return; } q(INK, -3, -99, 9, 99); q('#8a6a3c', 0, -96, 3, 96);
      for (let i = 0; i < 5; i++) { const s = Math.round(Math.sin(t * 7 - i) * 1.4) * 3, X = d > 0 ? 6 + i * 9 : -12 - i * 9; q(INK, X, -99 + s, 12, 36); q(col, X, -96 + s, 9, 30); } if (n) textO(n, x + d * 27, y - 80, 18, '#ffffff', 'center', true);
    },
    sprites(W, L, t, near) {
      const s = at(D().runFrom); if (!W.on && near(s.x, s.y)) L.push({ y: s.y, d: () => windrun.flag(s.x, s.y, t, '#4ab07a', '') });
      D().flags.map(at).forEach((o, i) => { if (near(o.x, o.y) && !(W.on && i < W.k)) L.push({ y: o.y, d: () => windrun.flag(o.x, o.y, t, W.on && i === W.k ? '#ff8a4a' : '#6a7a9a', String(i + 1)) }); });
    },
    hud(W) { if (W.on) panel(`깃발 ${W.k}/${D().flags.length} · ${Math.ceil(W.left)}초`, W.left < 7 ? '#ff9a8a' : '#d8f0ff', W.left / tune.run_time); else panel('초록 깃발에서 시작하세요', '#a8f0c0'); },
  };

  // ---- 돌담 쌓기: 빈틈에 꼭 맞는 돌을 고른다. 담마다 빈틈 셋. 돌 모양은 3×3칸을 비트로 적는다 ----
  const cells = m => [...Array(9).keys()].filter(i => m >> i & 1), RIM = [0, 1, 2, 3, 5, 6, 7, 8], flip = () => 1 << RIM[Math.floor(rng() * 8)];
  function shape() {
    const n = 4 + Math.floor(rng() * 3); let m = 1 << 4;
    while (cells(m).length < n) { const c = Math.floor(rng() * 9), x = c % 3, y = Math.floor(c / 3); if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => x + a >= 0 && x + a < 3 && y + b >= 0 && y + b < 3 && m >> ((y + b) * 3 + x + a) & 1)) m |= 1 << c; } return m;
  }
  const stack = {
    start(W) { W.on = false; },
    next(W) { const m = shape(), L = new Set([m]); while (L.size < 4) { const q = m ^ flip() ^ (rng() < 0.5 ? flip() : 0); if (cells(q).length > 2) L.add(q); } W.hole = m; W.pick = [...L].map(q => [rng(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]); W.sel = 0; W.left = tune.stack_time; },
    use(W) {
      if (W.on) return { label: '이 돌 끼우기', fn: () => { if (W.fly > 0) return; if (W.pick[W.sel] === W.hole) { W.fly = 0.35; W.k++; sfx.strong(); state.shake = 4; } else { sfx.broke(); W.left -= tune.stack_miss; W.bad = 0.4; } } };
      const o = left(D().stones).find(o => gap(o, 100)); return o ? { label: '돌담 메우기', fn: () => { open(W); W.i = o.i; W.k = 0; W.fly = W.bad = 0; stack.next(W); } } : null;
    },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '돌을 내려놓았다')) return; W.bad = Math.max(0, W.bad - dt);
      if (W.fly > 0) { W.fly -= dt; if (W.fly > 0) return; if (W.k < 3) { stack.next(W); return; } W.on = false; const o = at(D().stones[W.i]); burst(o.x, o.y - 20, '#9a96a0', 24, 220); workDone(W.i, '담이 섰다 · 다음 담으로 가세요');
        for (const x of [me(), ...state.allies, ...state.enemies]) if (Math.abs(x.x - o.x) < 90 && x.y > o.y - 80 && x.y < o.y - 14) x.y = x.y < o.y - 47 ? o.y - 84 : o.y - 12; // 새 담에 끼지 않게 가까운 쪽으로 비킨다
        return; }
      const k = tapped(W); if (k === 'ArrowLeft') { W.sel = (W.sel + 3) % 4; sfx.ok(); } if (k === 'ArrowRight') { W.sel = (W.sel + 1) % 4; sfx.ok(); }
      W.left -= dt; if (W.left <= 0) { W.k = Math.max(0, W.k - 1); state.shake = 5; sfx.hit(); toast('바람에 돌 하나가 굴러떨어졌다', '#ffb0a0', 2); stack.next(W); }
    },
    busy,
    target(W) { return W.on ? null : nearest(left(D().stones), '무너진 돌담'); },
    pile(x, y, full) { if (MAPART.prop(full ? 'play-wall-whole' : 'play-wall-gap', x, y + 3, { sh: 135 })) return; const q = brush(x, y), R = full ? [[-69, -30], [-33, -30], [3, -30], [39, -30], [-51, -57], [-15, -57], [21, -57]] : [[-69, -30], [39, -30], [-24, -18], [9, -15], [-51, -57]]; shadowAt(x, y, 135); for (const [a, b] of R) { q(INK, a - 3, b - 3, 36, 30); q('#4c4a54', a, b, 30, 24); q('#706e7a', a, b, 21, 6); q('#34323c', a + 18, b + 12, 9, 9); } },
    walls(L, near, on) { D().stones.map(at).forEach((o, i) => { if (near(o.x, o.y)) L.push({ y: o.y - 30, d: () => stack.pile(o.x, o.y - 30, on(i)) }); }); },
    sprites(W, L, t, near) { stack.walls(L, near, done); }, after(L, t, near) { stack.walls(L, near, () => true); },
    hud(W) {
      if (!W.on) return; const S = 36, stone = (m, x, y, a, b) => { for (const c of cells(m)) { const X = x + c % 3 * S, Y = y + Math.floor(c / 3) * S; if (MAPART.stretch('play-basalt-block', X, Y, S, S)) { ctx.save(); ctx.globalAlpha *= 0.3; ctx.fillStyle = a; ctx.fillRect(X, Y, S, S); ctx.restore(); continue; } ctx.fillStyle = a; ctx.fillRect(X, Y, S, S); ctx.fillStyle = b; ctx.fillRect(X + 3, Y + 3, S - 6, 6); } };
      board(`돌담 쌓기 · 빈틈 ${Math.min(3, W.k + (W.fly > 0 ? 0 : 1))}/3`, `← → 돌 고르기 · ${KEYN()} 끼우기 · 늦으면 돌이 굴러떨어진다`, () => {
        ctx.fillStyle = '#26302a'; ctx.fillRect(0, 0, PW, PH);
        const hx = PW / 2 - 54, hy = 60, NEW = !!MAPART.stretch('play-basalt-block', 0, 24, S, S); // 새 그림: 담도 고르는 돌과 같은 돌로 쌓고, 틈은 같은 칸 크기로 파인 자리로 그린다 (대표님 "틈과 돌 모양이 너무 다르다", 2026-12-30)
        if (NEW) { for (let r = 0; r < 5; r++) for (let i = 0; i < 21; i++) MAPART.stretch('play-basalt-block', hx % S - S + i * S, 24 + r * S, S, S); /* 담의 칸을 틈의 칸에 맞춘다 (반 칸 어긋나지 않게) */ ctx.fillStyle = 'rgba(10,12,18,0.42)'; ctx.fillRect(0, 24, PW, 180);
          const H = cells(W.hole);
          ctx.fillStyle = '#9cd8c0'; for (const n of H) ctx.fillRect(hx + (n % 3) * S - 3, hy + Math.floor(n / 3) * S - 3, S + 6, S + 6); // 틈의 바깥 둘레 줄: 먼저 칸보다 3px 크게 칠하고 그 위에 칸을 덮어, 꺾이는 모서리에서 삐져나오지 않게 한다
          for (const n of H) { const X = hx + (n % 3) * S, Y = hy + Math.floor(n / 3) * S; ctx.fillStyle = '#07090c'; ctx.fillRect(X, Y, S, S); ctx.fillStyle = '#141a20'; ctx.fillRect(X + 3, Y + 3, S - 6, S - 6); } }
        else for (let r = 0; r < 5; r++) for (let i = -1; i < 11; i++) { const X = i * 72 + (r % 2) * 36, Y = 24 + r * 36; ctx.fillStyle = '#14141a'; ctx.fillRect(X, Y, 72, 36); ctx.fillStyle = (i * 5 + r * 3) % 4 ? '#4c4a54' : '#5a5862'; ctx.fillRect(X + 3, Y + 3, 66, 30); ctx.fillStyle = '#6a6874'; ctx.fillRect(X + 3, Y + 3, 48, 6); }
        if (!NEW) for (const [c, g] of [['#0a1c18', 4], ['#9cd8c0', 0]]) for (const n of cells(W.hole)) { ctx.fillStyle = c; ctx.fillRect(hx + n % 3 * S - g, hy + Math.floor(n / 3) * S - g, S + g * 2, S + g * 2); } if (W.fly > 0) stone(W.hole, hx, hy, '#7a7884', '#a8a6b4');
        W.pick.forEach((m, i) => { const x = 66 + i * 160, y = 256, on = i === W.sel; ctx.fillStyle = on ? (W.bad ? '#6a2a2a' : '#4a5a3a') : '#1c2420'; ctx.fillRect(x - 12, y - 12, 132, 132); if (on) { ctx.strokeStyle = W.bad ? UI.red : UI.gold; ctx.lineWidth = 4; ctx.strokeRect(x - 12, y - 12, 132, 132); } stone(m, x, y, '#6a6874', '#9a98a6'); });
        bar(PW / 2 - 150, 6, 300, 12, Math.max(0, W.left / tune.stack_time), null, W.left < 2 ? UI.red : '#c8b890');
      });
    },
  };

  // ---- 조랑말 몰기: 다가가면 달아난다. 뒤로 돌아가 우리 쪽으로 몬다 ----
  const herd = {
    start(W) { W.L = D().ponies.map((o, i) => ({ ...at(o), i, hx: at(o).x, hy: at(o).y, face: i % 2 ? 1 : -1, walk: 0, t: i, run: 0 })); },
    use: () => null,
    go(o, a, s) { for (const f of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3]) { const x = Math.cos(a + f), y = Math.sin(a + f); if (blocked(o.x + x * 20, o.y + y * 20, 15, 'enemy') || blocked(o.x + x * s, o.y + y * s, 15, 'enemy')) continue; o.x += x * s; o.y += y * s; if (Math.abs(x) > 0.2) o.face = x > 0 ? 1 : -1; return true; } return false; },
    update(W, dt) {
      const p = me(), pen = at(D().pen);
      for (const o of W.L) {
        if (done(o.i)) continue; const d = dist(o, p); o.t += dt;
        if (Math.hypot(pen.x - o.x, pen.y - o.y) < tune.pony_pen) { burst(o.x, o.y - 40, '#ffe0a0', 14, 160); pop(o.x, o.y - 100, '히힝!', UI.gold, 22); workDone(o.i, '우리에 들어갔다 · 다음 조랑말을 몰아 오세요'); continue; }
        if (d < tune.pony_near && !p.dead) { // 우리 쪽으로 몰면 스스로 길을 잡는다
          if (!o.run) sfx.ok(); o.run = 0.5; let a = Math.atan2(o.y - p.y, o.x - p.x); if (!o.way || o.t > o.seek) { o.way = walkPath(o, pen); o.seek = o.t + 0.6; } const g = o.way[Math.min(3, o.way.length - 1)] || pen, b = Math.atan2(g.y - o.y, g.x - o.x), c = Math.atan2(Math.sin(b - a), Math.cos(b - a)); if (Math.abs(c) < 1.3) a += c * 0.85; o.a = a; }
        if (o.run > 0) { o.run = Math.max(0, o.run - dt); herd.go(o, o.a, tune.pony_speed * (d < tune.pony_near ? 1 : 0.5) * dt); o.walk += dt * 11; continue; }
        if (o.t > 2.5) { o.t = rng(); o.way = null; o.a = Math.hypot(o.x - o.hx, o.y - o.hy) > 560 ? Math.atan2(o.hy - o.y, o.hx - o.x) : rng() * TAU; if (Math.hypot(pen.x - o.x, pen.y - o.y) < 700) o.a = Math.atan2(pen.y - o.y, pen.x - o.x); } // 우리 가까이서는 돌아가지 않는다
        if (o.t < 1.1 && o.a !== undefined) { herd.go(o, o.a, 40 * dt); o.walk += dt * 4; }
      }
    },
    target(W) { const L = W.L.filter(o => !done(o.i)), n = L.find(o => dist(o, me()) < 320); return n ? { ...at(D().pen), label: '우리' } : nearest(L.map(o => ({ x: o.x, y: o.y, i: o.i })), '조랑말'); },
    COAT: [['#8a5a34', '#b88454', '#2e1c14'], ['#c89a5c', '#e4c08a', '#6a4424'], ['#5a4a48', '#84706c', '#1c1620'], ['#b87848', '#d89c6c', '#4a2818'], ['#e0d4c0', '#fff6e4', '#9a8470']],
    pony(x, y, o) {
      if (MAPART.prop('play-pony-' + ['brown', 'black', 'dun', 'grey', 'spot'][o.i % 5], x, y + 3 - (o.walk ? Math.floor(o.walk) % 2 * 4 : 0), { sh: 84, flip: o.face < 0 })) return; // 새 그림은 한 자세라 걸을 때 위아래로 들썩인다
      const r = brush(x, y, o.face < 0), w = Math.floor(o.walk) % 2, [C, H, M] = herd.COAT[o.i % 5]; shadowAt(x, y, 84);
      for (const [a, b] of [[-33, 0], [-18, 1], [12, 1], [24, 0]]) { const u = b === w && o.walk ? 6 : 0; r(INK, a - 3, -30, 15, 30 - u); r(M, a, -27, 9, 24 - u); }
      r(INK, -57, -57, 18, 39); r(M, -54, -54, 12, 33); r(INK, -42, -60, 81, 39); r(C, -39, -57, 75, 33); r(H, -36, -57, 60, 9); r(INK, 21, -90, 30, 48); r(C, 24, -87, 24, 45); r(INK, 30, -93, 42, 27); r(C, 33, -90, 36, 21); r(H, 33, -90, 27, 6); r(INK, 57, -84, 6, 6); r(INK, 33, -105, 12, 15); r(C, 36, -102, 6, 12); r(M, 15, -96, 15, 45);
    },
    fence(x, y) { if (MAPART.prop('play-pony-fence', x, y + 3)) return; const q = brush(x, y); for (const a of [-120, -60, 0, 60, 111]) { q(INK, a - 3, -60, 15, 60); q('#8a6438', a, -57, 9, 54); } for (const b of [-48, -27]) { q(INK, -123, b - 3, 249, 12); q('#a87c48', -120, b, 243, 6); } },
    home(L, near, on) { const pen = at(D().pen); if (!near(pen.x, pen.y)) return; L.push({ y: pen.y - 80, d: () => herd.fence(pen.x, pen.y - 80) }); for (let i = 0; i < 5; i++) if (on(i)) { const x = pen.x - 84 + i * 42, y = pen.y - 40 + (i % 2) * 48; L.push({ y, d: () => herd.pony(x, y, { face: i % 2 ? 1 : -1, walk: 0, i }) }); } },
    ground() { const pen = at(D().pen); ctx.fillStyle = 'rgba(214,180,110,0.35)'; ctx.beginPath(); ctx.ellipse(pen.x, pen.y, tune.pony_pen, tune.pony_pen * 0.7, 0, 0, TAU); ctx.fill(); },
    sprites(W, L, t, near) { herd.home(L, near, done); for (const o of W.L) if (!done(o.i) && near(o.x, o.y)) L.push({ y: o.y, d: () => herd.pony(o.x, o.y, o) }); }, after(L, t, near) { herd.home(L, near, () => true); },
    hud(W) { panel(`우리에 넣은 조랑말 ${W.L.filter(o => done(o.i)).length}/${W.L.length} · 뒤에서 몰아 주세요`, '#ffe0b0'); },
  };

  // ---- 도채비 대접하기: 수수범벅 상을 차리고, 도채비의 곰방대 춤을 그대로 따라 춘다 ----
  const ARROW = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' }, KEYS = Object.keys(ARROW), HUE = { ArrowLeft: '#6ab8ff', ArrowRight: '#ff8a6a', ArrowUp: '#ffe07a', ArrowDown: '#8ae08a' };
  const feast = {
    start(W) { W.on = false; W.got = {}; },
    round: () => [0, 1, 2].find(i => !done(i)),
    ready: W => done(0) || D().sorghum.every((_, i) => W.got[i]),
    ask(W) { const n = 3 + (feast.round() || 0); W.seq = []; while (W.seq.length < n) { const k = KEYS[Math.floor(rng() * 4)], i = W.seq.length; if (!(i > 1 && k === W.seq[i - 1] && k === W.seq[i - 2])) W.seq.push(k); } W.show = 0.7; W.st = 'show'; W.i = -1; W.pose = null; },
    use(W) {
      if (W.on) return null; const o = at(D().table);
      if (feast.ready(W)) return gap(o, 105) ? { label: done(0) ? '다시 춤추기' : '수수범벅 차리기', fn: () => { open(W); feast.ask(W); sfx.fire(); toast('도채비의 춤을 잘 보고 그대로 따라 추세요', '#ffc890', 4); } } : null;
      const i = D().sorghum.findIndex((s, i) => !W.got[i] && gap(at(s), 80)); if (i < 0) return null;
      return { label: '수수 거두기', fn: () => { const s = at(D().sorghum[i]); W.got[i] = true; sfx.loot(); burst(s.x, s.y - 30, '#c86a3a', 14, 160); const n = D().sorghum.length - Object.keys(W.got).length; toast(n ? `수수를 거두었다 · ${n}단 더` : '수수가 모였다 · 돌상에 범벅을 차리세요', '#ffc890', 2.5); } };
    },
    update(W, dt) {
      if (!W.on || !tied(W, dt, '춤판에서 물러났다')) return; W.show -= dt; const k = tapped(W);
      if (W.st === 'show') { if (W.show > 0) return; W.i++; if (W.i >= W.seq.length) { W.st = 'copy'; W.i = 0; W.pose = null; W.left = tune.dance_time; pop(me().x, me().y - 110, '따라 추세요!', UI.gold, 20); return; } W.pose = W.seq[W.i]; W.show = tune.dance_show; sfx.ok(); return; }
      if (W.st === 'rest') { if (W.show <= 0) feast.ask(W); return; }
      W.left -= dt; if ((k && k !== W.seq[W.i]) || W.left <= 0) { sfx.broke(); state.shake = 4; toast('박자를 놓쳤다 · 도채비가 새 춤을 보여 준다', '#ffb0a0', 2); W.st = 'rest'; W.show = 1; return; }
      if (!k) return; sfx.loot(); W.i++; W.left = tune.dance_time; if (W.i < W.seq.length) return;
      const r = feast.round(); burst(W.px, W.py - 60, '#ffb060', 24, 240); workDone(r, ['얼쑤! 도채비가 신이 났다 · 더 긴 춤을 춘다', '절쑤! 마지막 춤이다', ''][r]); W.st = 'rest'; W.show = 1.2; if (prog().qState !== 'active') W.on = false;
    },
    busy,
    target(W) { return W.on ? null : feast.ready(W) ? { ...at(D().table), label: '돌상' } : nearest(D().sorghum.map(at).filter((_, i) => !W.got[i]), '수수'); },
    crop(x, y, t) { if (MAPART.prop('play-sorghum', x, y + 3, { sh: 48 })) return; const q = brush(x, y); shadowAt(x, y, 48); for (const a of [-15, 0, 15]) { const s = Math.round(Math.sin(t * 2 + a)) * 3; q(INK, a - 3, -66, 9, 66); q('#6a8a3a', a, -63, 3, 63); q(INK, a - 6 + s, -90, 15, 30); q('#a8482a', a - 3 + s, -87, 9, 24); q('#e08050', a - 3 + s, -87, 3, 12); } },
    desk(x, y, full, t) {
      if (MAPART.prop(full ? 'play-dolsang-full' : 'play-dolsang', x, y + 3, { sh: 120 })) return;
      const q = brush(x, y); shadowAt(x, y, 120); q(INK, -54, -30, 108, 15); q('#74727e', -51, -27, 102, 9); q('#9a98a6', -51, -27, 72, 3); q(INK, -42, -15, 24, 15); q(INK, 18, -15, 24, 15); if (!full) return;
      q(INK, -24, -48, 48, 21); q('#5a3a2a', -21, -36, 42, 9); q('#c86a4a', -18, -45, 36, 9); q('#f0a880', -12, -45, 15, 3); for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; ctx.globalAlpha = 0.6 * (1 - u); q('#ffffff', -9 + i * 12, -57 - Math.round(u * 10) * 3, 6, 9); ctx.globalAlpha = 1; }
    },
    sprites(W, L, t, near) {
      D().sorghum.map(at).forEach((o, i) => { if (!W.got[i] && !done(0) && near(o.x, o.y)) L.push({ y: o.y, d: () => feast.crop(o.x, o.y, t) }); });
      const o = at(D().table); if (!near(o.x, o.y)) return; const on = W.on || done(0); L.push({ y: o.y - 20, d: () => feast.desk(o.x, o.y - 20, on, t) }); if (!on) return;
      for (const a of [-1, 0, 1]) { const y = o.y - 60 - (a ? 0 : 24), v = W.on && W.pose && W.st === 'show' ? DIRS[W.pose] : [0, 0]; L.push({ y, d: () => feast.dancer(o.x + a * 110 + v[0] * 21, y + v[1] * 21 - Math.round(Math.abs(Math.sin(t * 5 + a)) * 2) * 3, a < 0 ? 1 : -1) }); }
    },
    after(L, t, near) { const o = at(D().table); if (near(o.x, o.y)) L.push({ y: o.y - 20, d: () => feast.desk(o.x, o.y - 20, true, t) }); },
    dancer(x, y, face) { shadowAt(x, y, 54); spr(A.SPR.dochaebi_hat, x, y - 9, CPX, face); },
    hud(W) {
      if (!W.on) { panel(feast.ready(W) ? '돌상에 수수범벅을 차리세요' : `수수 거두기 ${Object.keys(W.got).length}/${D().sorghum.length}`, '#ffc890'); return; }
      const n = W.seq.length, x0 = W0 / 2 - n * 41, show = W.st === 'show'; box(W0 / 2 - 260, 454, 520, 150); textO(show ? '도채비의 춤을 보세요' : W.st === 'copy' ? '방향키로 따라 추세요' : '…', W0 / 2, 478, 19, show ? '#ffc890' : UI.gold, 'center', true);
      W.seq.forEach((k, i) => { const lit = show ? i === W.i : W.st === 'copy' && i < W.i, x = x0 + i * 82 + 8; box(x, 500, 66, 66); textO(lit ? ARROW[k] : '·', x + 33, 534, lit ? 42 : 26, lit ? HUE[k] : UI.dim, 'center', true); }); if (W.st === 'copy') bar(W0 / 2 - 200, 580, 400, 9, Math.max(0, W.left / tune.dance_time), null, UI.gold);
    },
  };
  window.PANEL = { PW, PH, board, open, hold, tapped, tied, busy, panel, brush }; // 화면 가운데 작은 판: 깊은 밤 놀이도 함께 쓴다 (play-night.js)
  window.PLAY_BARAM = { dive, raft, windrun, stack, herd, feast };
})();
