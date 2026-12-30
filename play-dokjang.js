// PROTOTYPE - NOT FOR PRODUCTION
// 도깨비 장에서만 하는 퀘스트 놀이 다섯 (MAP-REGION-001, 도깨비 장 2단계). 자리는 region-dokjang.js의 WORK, 조절 값은 config.js.
// index.html이 REGION.PLAY[퀘스트 종류]로 부른다. 부르는 방법은 play-sogeum.js 머리글과 같고, 여기서 더하는 것은 둘이다.
//   slow(W) 걸음 배율 · busy(W) 손이 묶였을 때 보여 줄 말 (공격 단추를 막는다)
(() => {
  const at = o => workAt(o), D = () => REGION.WORK, me = () => state.p, done = i => !!prog().qd[i];
  const gap = (o, r) => Math.hypot(me().x - o.x, me().y - o.y) < r;
  const left = L => L.map(at).map((o, i) => ({ ...o, i })).filter(o => !done(o.i));
  const nearest = (L, label) => { const o = L.sort((a, b) => dist(a, me()) - dist(b, me()))[0]; return o ? { ...o, label } : null; };
  const brush = (x, y, flip) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + (flip ? -a - w : a), y + b, w, h); }; };
  const panel = (s, col, v) => { const x = W0 / 2 - 190; box(x, 14, 380, v === undefined ? 40 : 58); textO(s, W0 / 2, 35, 17, col, 'center', true); if (v !== undefined) bar(x + 20, 52, 340, 9, Math.max(0, Math.min(1, v)), null, col); };
  const shuffled = n => { const L = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const keep = (k, make) => { const P = prog(); if (!(P.qh && P.qh[k])) P.qh = { ...P.qh, [k]: make() }; return P.qh[k]; }; // 이어 해도 답이 바뀌지 않게 저장되는 곳에 둔다
  const bump = part => { const p = me(); if (p.dead || p.roll > 0 || p.inv > 0) return; const d = Math.round(pStats().hpMax * part); p.hp = Math.max(1, p.hp - d); p.inv = 0.5; p.hurt = 0.3; state.redT = 0.35; state.shake = 8; sfx.hurt(); pop(p.x, p.y - 80, String(d), UI.red, 24); };

  // ---- 진짜 장꾼 찾기: 고양이를 안고 다가가면 둔갑한 쥐만 몸을 떤다 ----
  const cat = {
    first: true,
    fakes: () => keep('fakes', () => shuffled(D().men.length).slice(0, 4)),
    start(W) { W.held = false; W.see = {}; W.real = {}; W.o = []; cat.fakes(); },
    man(W, r) { return left(D().men).filter(o => !W.real[o.i] && gap(o, r)).sort((a, b) => dist(a, me()) - dist(b, me()))[0]; },
    use(W) {
      if (!W.held) return gap(at(D().cat), 80) ? { label: '고양이 안기', fn: () => { W.held = true; sfx.ok(); pop(me().x, me().y - 110, '야옹', '#ffe0b0', 20); toast('장꾼 곁에 가만히 서 보세요 · 몸을 떠는 쪽이 가짜예요', '#ffe0b0', 4); } } : null;
      const m = cat.man(W, 74); if (!m) return null;
      return { label: '정체 밝히기', fn: () => {
        if (cat.fakes().includes(m.i)) { sfx.sealed(); burst(m.x, m.y - 40, '#b0a090', 26, 260); pop(m.x, m.y - 110, '찍찍!', UI.gold, 26); workDone(m.i, '둔갑한 쥐가 달아났다 · 다음 장꾼을 살펴보세요'); return; }
        W.real[m.i] = true; W.held = false; sfx.broke(); pop(m.x, m.y - 110, '나는 진짜요!', UI.red, 22); toast('진짜 장꾼이었다 · 놀란 고양이가 돌아갔다', UI.dim, 3);
      } };
    },
    update(W, dt) { if (me().dead) W.held = false; for (const o of left(D().men)) W.see[o.i] = W.held && gap(o, 120) ? (W.see[o.i] || 0) + dt : 0; },
    target(W) { return W.held ? false : { ...at(D().cat), label: '고양이' }; },
    shaking: (W, i) => cat.fakes().includes(i) && (W.see[i] || 0) > 0.5 && W.see[i] % tune.cat_every < tune.cat_shake,
    sprites(W, L, t, near) {
      for (const o of left(D().men)) if (near(o.x, o.y)) L.push({ y: o.y, d: () => { const s = cat.shaking(W, o.i), a = W.o[o.i] = W.o[o.i] || { walk: 0, face: o.i % 2 ? 1 : -1 }, h = drawActor(a, 'peddler', o.x + (s ? (Math.floor(t * 30) % 2 ? 3 : -3) : 0), o.y, CPX);
        if (s) { const q = brush(o.x, o.y, a.face < 0); q(INK, -45, -15, 27, 9); q('#b89078', -42, -12, 24, 3); q(INK, -48, -24, 9, 12); q('#b89078', -45, -21, 3, 9); }
        nameTag(W.real[o.i] ? '진짜 장꾼' : '장꾼', o.x, o.y - h - 12, W.real[o.i] ? '#9ce0a0' : '#d8d0c0'); } });
      const p = me(), c = W.held ? { x: p.x + p.face * 21, y: p.y - 33 } : at(D().cat); if (near(c.x, c.y)) L.push({ y: (W.held ? p.y : c.y) + 1, d: () => cat.draw(c.x, c.y, t, W.held) });
    },
    draw(x, y, t, held) { if (MAPART.prop('play-cat', x, y + 3, { sh: held ? 0 : 39 })) return; const q = brush(x, y), w = Math.floor(t * 2) % 2 * 3; if (!held) shadowAt(x, y, 39); q(INK, -15, -24, 30, 24); q('#e8a050', -12, -21, 24, 18); q('#fff0d8', -6, -12, 12, 9); q(INK, 3, -42, 27, 24); q('#e8a050', 6, -39, 21, 18); q(INK, 3, -48, 9, 9); q(INK, 21, -48, 9, 9); q('#e8a050', 6, -45, 3, 6); q('#e8a050', 24, -45, 3, 6); q('#241c10', 9, -33, 3, 3); q('#241c10', 21, -33, 3, 3); q('#c86a5a', 15, -27, 3, 3); q(INK, -24, -33 + w, 12, 21); q('#c87c38', -21, -30 + w, 6, 18); },
    hud(W) { panel(W.held ? '몸을 떠는 장꾼을 찾으세요' : '장터의 고양이를 안아 오세요', '#ffe0b0'); },
  };

  // ---- 도깨비 씨름: 오른쪽으로 밀며 버티다가, 도깨비가 지쳐 헐떡일 때 넘긴다 ----
  const wrestle = {
    first: true,
    start(W) { W.on = W.next = false; W.pos = 0; W.st = 'push'; W.n = 0; W.len = 1.6; W.rest = 0; },
    round: () => D().wrestle && [0, 1, 2].find(i => !done(i)),
    use(W) {
      const o = at(D().wrestle);
      if (!W.on) return W.rest > 0 || !gap(o, 110) ? null : { label: `씨름 ${wrestle.round() + 1}판 시작`, fn: () => { W.on = true; W.pos = 0; W.st = 'push'; W.n = 0; W.len = 1.6; sfx.strong(); toast(`→ 쪽으로 밀며 버티다가, 힘이 빠지면 ${KEYRO()} 넘기세요`, '#ffd0a0', 4); } };
      return { label: W.st === 'tired' ? '넘기기!' : '버티는 중', fn: () => {
        if (W.st !== 'tired') { W.pos -= tune.wrestle_slip; sfx.broke(); pop(o.x, o.y - 130, '아직 힘이 세다', UI.red, 18); return; }
        const i = wrestle.round(); W.on = false; W.rest = 1.6; W.next = true; state.shake = 12; sfx.strong(); sfx.quest(); burst(o.x + 60, o.y, '#d8c090', 34, 280); pop(o.x + 40, o.y - 130, '한판!', UI.gold, 32); workDone(i, ['도깨비가 넘어갔다 · 삼세판이라며 바로 다시 붙는다', '또 넘어갔다 · 마지막 한 판!', ''][i]);
      } };
    },
    update(W, dt) {
      const p = me(), o = at(D().wrestle);
      if (W.rest > 0) { W.rest = Math.max(0, W.rest - dt); p.x = o.x - 60; p.y = o.y; p.face = 1; p.inv = Math.max(p.inv || 0, 0.2); if (!W.rest && W.next) Object.assign(W, { on: true, next: false, pos: 0, st: 'push', n: 0, len: 1.6 }); } // 이기면 삼세판이 바로 이어진다. 쉬는 동안에도 씨름판을 벗어나지 않는다
      if (!W.on) return; const lv = 1 + 0.15 * (wrestle.round() || 0);
      if (p.dead) { W.on = false; return; }
      const push = down.has('ArrowRight') || touchMove.x > 0.3; W.n += dt;
      W.pos = Math.min(1, W.pos + ((push ? tune.wrestle_push : 0) - (W.st === 'push' ? tune.wrestle_hold * lv : W.st === 'surge' ? tune.wrestle_surge * lv : 0)) * dt);
      if (W.n >= W.len) { W.n = 0; W.st = { push: 'surge', surge: 'tired', tired: 'push' }[W.st]; W.len = W.st === 'push' ? 1.2 + rng() * 1.2 : W.st === 'surge' ? 0.9 : tune.wrestle_tired; if (W.st === 'surge') { sfx.warn(); pop(o.x + 50, o.y - 140, '으랏차!', UI.red, 22); } if (W.st === 'tired') { sfx.ok(); pop(o.x + 50, o.y - 140, '헉헉…', UI.gold, 24); } }
      if (W.pos <= -1) { W.on = false; W.rest = 1; bump(0.08); state.shake = 10; pop(p.x, p.y - 120, '넘어졌다!', UI.red, 26); toast('도깨비에게 넘어갔다 · 다시 붙어 보세요', UI.dim, 3); return; }
      p.x = o.x - 36 + W.pos * 48; p.y = o.y; p.roll = 0; p.face = 1; p.inv = Math.max(p.inv || 0, 0.2);
    },
    busy(W) { return W.on ? `씨름 중이다 · ${KEYRO()} 넘기기` : null; },
    target(W) { return { ...at(D().wrestle), label: '씨름판' }; },
    dok(o, x, t, pose) { const a = wrestle.o = wrestle.o || { walk: 0, face: -1 }; a.face = -1; const h = drawActor(a, 'club', x, o.y, CPX); nameTag(pose === 'tired' ? '헉헉…' : pose === 'surge' ? '으랏차!' : '씨름꾼 도깨비', x, o.y - h - 12, pose === 'tired' ? UI.gold : pose === 'surge' ? '#ff9a8a' : '#ffc0a0'); },
    ground() { const o = at(D().wrestle); ctx.fillStyle = 'rgba(236,214,164,0.5)'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 6, 190, 92, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(o.x, o.y + 6, 190, 92, 0, 0, TAU); ctx.stroke(); },
    sprites(W, L, t, near) { const o = at(D().wrestle); if (near(o.x, o.y)) L.push({ y: o.y + 1, d: () => wrestle.dok(o, o.x + 40 + (W.on ? W.pos * 48 : 0) + (W.st === 'surge' && W.on ? (Math.floor(t * 30) % 2 ? 3 : -3) : 0), t, W.on ? W.st : '') }); },
    hud(W) { if (!W.on) return; panel(W.st === 'tired' ? `힘이 빠졌다! ${KEYRO()} 넘기세요` : W.st === 'surge' ? '힘껏 민다! → 쪽으로 버티세요' : '→ 쪽으로 밀며 버티세요', W.st === 'tired' ? UI.gold : W.st === 'surge' ? '#ff9a8a' : '#ffd0a0', (W.pos + 1) / 2); },
  };

  // ---- 메밀묵 나르기: 소반을 들면 느려지고 칼을 못 쓴다. 맞을 때마다 묵이 하나씩 떨어진다 ----
  const jelly = {
    start(W) { W.on = false; W.n = 0; W.wave = 0; W.hp = me().hp; },
    drop(W, say) { W.on = false; state.enemies = state.enemies.filter(e => !e.work); if (say) { sfx.broke(); toast(say, UI.dim, 3); } },
    use(W) {
      if (!W.on) return gap(at(D().kettle), 95) ? { label: '묵 소반 들기', fn: () => { Object.assign(W, { on: true, n: 3, wave: tune.jelly_wave, hp: me().hp }); sfx.loot(); for (let i = 0; i < 2; i++) workFoe('geolgwi', 25, me().x, me().y); toast('걸귀가 냄새를 맡았다! 축지로 피하며 탁자로 가세요', '#ffe0b0', 3.5); } } : null;
      const o = left(D().tables).find(o => gap(o, 95)); return o ? { label: '묵 소반 내려놓기', fn: () => { jelly.drop(W); burst(o.x, o.y - 40, '#e8e0d0', 18, 180); workDone(o.i, '묵을 내려놓았다 · 가마로 돌아가 다음 소반을 드세요'); } } : null;
    },
    update(W, dt) {
      const p = me(), hit = p.hp < W.hp - 1; W.hp = p.hp; if (!W.on) return; if (p.dead) { jelly.drop(W, '소반을 엎었다 · 가마에서 다시 드세요'); return; }
      if (hit && !(W.safe > state.t)) { W.n--; W.safe = state.t + tune.jelly_safe; pop(p.x, p.y - 120, '묵이 떨어졌다!', '#ffb0a0', 20); burst(p.x + p.face * 24, p.y - 30, '#8a7a78', 12, 160); if (W.n <= 0) { jelly.drop(W, '묵을 다 떨어뜨렸다 · 가마에서 다시 드세요'); return; } }
      W.wave -= dt; if (W.wave <= 0) { W.wave = tune.jelly_wave; if (state.enemies.filter(e => e.work && !e.dead).length < 3) workFoe('geolgwi', 25, p.x, p.y); }
    },
    slow: W => W.on ? tune.jelly_slow : 1,
    busy: W => W.on ? '소반을 들고 있다 · 축지로 피하세요' : null,
    target(W) { return W.on ? nearest(left(D().tables), '탁자') : { ...at(D().kettle), label: '묵 가마' }; },
    table(x, y, full) { if (MAPART.prop(full ? 'play-jelly-table-full' : 'play-jelly-table', x, y + 3, { sh: 105 })) return; const q = brush(x, y); shadowAt(x, y, 105); q(INK, -48, -36, 96, 15); q('#a0703c', -45, -33, 90, 9); q('#c8945a', -45, -33, 90, 3); for (const a of [-42, 33]) { q(INK, a - 3, -24, 15, 24); q('#7a5228', a, -21, 9, 18); } if (full) jelly.tray(x, y - 36, 3); },
    tray(x, y, n) { const T = MAPART.get('play-soban'); if (T && MAPART.prop('play-soban', x, y + 3)) { for (let i = 0; i < n; i++) MAPART.prop('play-jelly-block', x - 20 + i * 20, y + 3 - T.h * 2 + 14); return; } const q = brush(x, y); q(INK, -33, -12, 66, 12); q('#8a3a2a', -30, -9, 60, 6); for (let i = 0; i < n; i++) { q(INK, -27 + i * 18, -27, 18, 18); q('#9a8c88', -24 + i * 18, -24, 12, 12); q('#c0b4ae', -24 + i * 18, -24, 12, 3); } },
    kettle(x, y, t) { const C = MAPART.get('play-big-cauldron'); if (C && MAPART.prop('play-big-cauldron', x, y + 3, { sh: 120 })) { const f = brush(x, y + 3 - C.h * 2); for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = 0.6 * (1 - u); f('#ffffff', -24 + i * 18, 6 - Math.round(u * 14) * 3, 9, 9); ctx.globalAlpha = 1; } return; } const q = brush(x, y), k = Math.floor(t * 8) % 3 * 3; shadowAt(x, y, 120); q(INK, -54, -42, 108, 42); q('#8a5a40', -51, -39, 102, 36); q('#b07a58', -51, -39, 102, 9); q(INK, -18, -27, 36, 27); q('#e86a2a', -12, -18 - k, 24, 18 + k); q('#ffd070', -6, -9, 12, 9); q(INK, -42, -66, 84, 27); q('#3a3a42', -39, -63, 78, 21); q('#8c7e7c', -33, -66, 66, 9); for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = 0.6 * (1 - u); q('#ffffff', -24 + i * 18, -78 - Math.round(u * 14) * 3, 9, 9); ctx.globalAlpha = 1; } },
    sprites(W, L, t, near) {
      const k = at(D().kettle); if (near(k.x, k.y)) L.push({ y: k.y - 12, d: () => jelly.kettle(k.x, k.y - 12, t) });
      D().tables.map(at).forEach((o, i) => { if (near(o.x, o.y)) L.push({ y: o.y - 12, d: () => jelly.table(o.x, o.y - 12, done(i)) }); });
      if (W.on) L.push({ y: me().y + 1, d: () => jelly.tray(me().x + me().face * 9, me().y - 48, W.n) });
    },
    after(L, t, near) { const k = at(D().kettle); if (near(k.x, k.y)) L.push({ y: k.y - 12, d: () => jelly.kettle(k.x, k.y - 12, t) }); D().tables.map(at).forEach(o => { if (near(o.x, o.y)) L.push({ y: o.y - 12, d: () => jelly.table(o.x, o.y - 12, true) }); }); },
    hud(W) { if (W.on) panel(`남은 묵 ${W.n}개 · 탁자로 나르세요`, W.n > 1 ? '#ffe0b0' : '#ff9a8a', W.n / 3); else panel('가마에서 묵 소반을 드세요', '#ffe0b0'); },
  };

  // ---- 명부 맞추기: 갓·옷·든 것이 모두 맞는 혼령을 부른다. 틀리면 어둑시니가 온다 ----
  const HATS = ['갓', '맨상투', '족두리'], COATS = ['흰 옷', '붉은 옷', '푸른 옷'], HOLDS = ['등불', '부채', '보따리'], CLOTH = [['#c8ccd4', '#f0f2f6'], ['#a83a38', '#d86050'], ['#38589a', '#5a82c8']];
  const ledger = {
    first: true,
    book: () => keep('book', () => { const s = shuffled(9); return { who: s, want: shuffled(9).slice(0, 3) }; }), // who[자리] = 생김새 번호, want = 불러야 할 자리
    looks: i => { const k = ledger.book().who[i], hat = Math.floor(k / 3), coat = k % 3; return [hat, coat, (hat + coat) % 3]; },
    now: () => ledger.book().want.find(i => !done(i)),
    start(W) { W.gone = {}; ledger.book(); },
    use(W) {
      const o = left(D().ghosts).filter(o => !(W.gone[o.i] > 0) && gap(o, 78)).sort((a, b) => dist(a, me()) - dist(b, me()))[0]; if (!o) return null;
      return { label: '이름 부르기', fn: () => {
        if (o.i === ledger.now()) { sfx.sealed(); burst(o.x, o.y - 50, '#d8ecff', 28, 240); pop(o.x, o.y - 120, '예, 갑니다', '#d8ecff', 22); workDone(o.i, '이름이 맞았다 · 명부의 다음 이름을 읽으세요'); return; }
        W.gone[o.i] = 8; sfx.broke(); burst(o.x, o.y - 50, '#6a5a9a', 20, 220); pop(o.x, o.y - 120, '내 이름이 아니오!', UI.red, 20); toast('이름이 틀렸다 · 어둑시니가 화를 낸다', UI.dim, 3); workFoe('eoduk', 27, o.x, o.y);
      } };
    },
    update(W, dt) { for (const k in W.gone) W.gone[k] = Math.max(0, W.gone[k] - dt); },
    target() { return false; },
    ghost(x, y, t, [hat, coat, hold], a) {
      const b = Math.round(Math.sin(t * 2 + x) * 2) * 3, q = brush(x, y - 9 + b), [c, hi] = CLOTH[coat]; shadowAt(x, y, 36); ctx.save(); ctx.globalAlpha = a;
      q(INK, -21, -63, 42, 54); q(c, -18, -60, 36, 48); q(hi, -18, -60, 12, 48); q(INK, -3, -60, 3, 48); for (let i = 0; i < 3; i++) { q(INK, -21 + i * 15, -12, 12, 9); q(c, -18 + i * 15, -12, 6, 6); }
      q(INK, -15, -90, 30, 30); q('#d8e4ea', -12, -87, 24, 24); q('#2a3040', -6, -78, 3, 6); q('#2a3040', 6, -78, 3, 6);
      if (hat === 0) { q(INK, -30, -93, 60, 6); q(INK, -15, -111, 30, 21); q('#2c2c38', -12, -108, 24, 15); } else if (hat === 1) { q(INK, -12, -96, 24, 9); q(INK, -6, -108, 12, 15); q('#4a3a34', -3, -105, 6, 9); } else { q(INK, -12, -108, 24, 21); q('#1e2a5a', -9, -105, 18, 15); q('#e84a5a', -3, -102, 6, 6); q('#ffd860', -9, -96, 3, 3); q('#ffd860', 6, -96, 3, 3); }
      if (hold === 0) { q(INK, 21, -54, 24, 33); q('#ffb850', 24, -51, 18, 27); q('#fff0b0', 27, -45, 9, 15); } else if (hold === 1) { q(INK, 21, -60, 30, 24); q('#f4ead0', 24, -57, 24, 18); q('#c84a3a', 30, -51, 9, 6); q(INK, 33, -36, 6, 15); } else { q(INK, 18, -51, 33, 30); q('#5a9a5a', 21, -48, 27, 24); q('#8ac88a', 21, -48, 27, 6); q(INK, 30, -60, 9, 12); }
      ctx.restore();
    },
    sprites(W, L, t, near) { for (const o of left(D().ghosts)) if (near(o.x, o.y) && !(W.gone[o.i] > 0)) L.push({ y: o.y, d: () => ledger.ghost(o.x, o.y, t, ledger.looks(o.i), 0.82) }); },
    hud() { const i = ledger.now(); if (i === undefined) return; const [h, c, k] = ledger.looks(i), x = W0 / 2 - 190; box(x, 14, 380, 58); textO('명부에 적힌 혼령', W0 / 2, 32, 14, '#d8ecff', 'center', true); textO(`${HATS[h]} · ${COATS[c]} · ${HOLDS[k]}`, W0 / 2, 55, 19, UI.gold, 'center', true); },
  };

  // ---- 무너지는 황금 굴: 보물을 하나 집는 순간부터 굴이 무너진다. 무거울수록 느리다 ----
  const goldrun = {
    start(W) { W.on = false; W.bag = []; W.left = 0; W.rocks = []; W.next = 0; },
    use(W) {
      const o = left(D().gold).find(o => !W.bag.includes(o.i) && gap(o, 85)); if (!o) return null;
      return { label: '보물 지기', fn: () => { W.bag.push(o.i); sfx.loot(); burst(o.x, o.y - 30, '#ffe08a', 18, 200); pop(o.x, o.y - 90, `보물 ${W.bag.length}개`, UI.gold, 22); if (!W.on) { W.on = true; W.left = tune.goldrun_time; W.next = 1.5; state.shake = 14; sfx.bossIntro(); toast('굴이 무너진다! 남은 보물을 지고 남쪽 입구로 나오세요', '#ffb070', 4); } } };
    },
    update(W, dt) {
      const p = me(); if (!W.on) return;
      if (p.dead) { goldrun.start(W); toast('보물을 놓쳤다 · 다시 지고 나와 보세요', UI.dim, 3); return; }
      if (gap(at(D().mouth), 110)) { const L = W.bag; goldrun.start(W); state.shake = 10; burst(p.x, p.y - 40, '#ffe08a', 40, 320); for (const i of L) if (prog().qState === 'active') workDone(i, '보물을 지고 나왔다 · 남은 보물도 찾아오세요'); return; }
      W.left -= dt; if (W.left <= 0) { goldrun.start(W); bump(0.3); burst(p.x, p.y - 30, '#8a7a70', 50, 360); state.shake = 16; toast('돌더미에 묻혀 보물을 놓쳤다 · 조금씩 나눠 날라도 돼요', '#ffb0a0', 4); return; }
      W.next -= dt; if (W.next <= 0) { const fast = 1 - 0.45 * (1 - W.left / tune.goldrun_time), a = rng() * TAU, r = rng() < 0.55 ? 0 : 60 + rng() * 150; W.next = tune.goldrun_gap * fast; W.rocks.push({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.7, t: 0 }); }
      for (const k of W.rocks) { k.t += dt; if (k.t >= tune.goldrun_fall && !k.hit) { k.hit = true; state.shake = Math.max(state.shake, 5); sfx.hit(); burst(k.x, k.y - 10, '#8a7a70', 12, 200); if (Math.hypot(p.x - k.x, (p.y - k.y) * 1.25) < 58) bump(0.07); } }
      W.rocks = W.rocks.filter(k => k.t < tune.goldrun_fall + 1.2);
    },
    slow: W => 1 - tune.goldrun_heavy * W.bag.length,
    target(W) { const more = left(D().gold).filter(o => !W.bag.includes(o.i)); return W.on && (!more.length || W.left < tune.goldrun_time * 0.4) ? { ...at(D().mouth), label: '굴 입구' } : nearest(more, '보물'); },
    ground(W, t) { for (const k of W.rocks) if (!k.hit) { const u = Math.min(1, k.t / tune.goldrun_fall); ctx.fillStyle = `rgba(20,10,8,${0.25 + 0.35 * u})`; ctx.beginPath(); ctx.ellipse(k.x, k.y, 58 * u, 43 * u, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ff7a4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(k.x, k.y, 58, 43, 0, 0, TAU); ctx.stroke(); } },
    sprites(W, L, t, near) {
      for (const o of left(D().gold)) if (!W.bag.includes(o.i) && near(o.x, o.y)) L.push({ y: o.y, d: () => goldrun.chest(o.x, o.y, t, 1) });
      for (const k of W.rocks) L.push({ y: k.y, d: () => { const u0 = Math.min(1, k.t / tune.goldrun_fall); if (MAPART.prop('play-fall-rock', k.x, k.y - (1 - u0 * u0) * 420)) return; const u = Math.min(1, k.t / tune.goldrun_fall), q = brush(k.x, k.y - (1 - u * u) * 420); q(INK, -33, -45, 66, 45); q('#5a4c48', -30, -42, 60, 39); q('#86746c', -30, -42, 36, 12); q('#3e3230', 9, -24, 18, 18); } });
      if (W.bag.length) L.push({ y: me().y - 1, d: () => { for (let i = 0; i < W.bag.length; i++) goldrun.chest(me().x - me().face * 12, me().y - 39 - i * 21, t, 0); } });
    },
    chest(x, y, t, big) { if (MAPART.prop(big ? 'gold-chest' : 'play-treasure', x, y + 3, { sh: big ? 66 : 0 })) return; const q = brush(x, y); if (big) shadowAt(x, y, 66); q(INK, -27, -30, 54, 30); q('#8a4a24', -24, -27, 48, 24); q('#ffd860', -24, -27, 48, 6); q('#b8862a', -3, -21, 9, 12); if (big) { q(INK, -21, -39, 42, 12); q('#ffe48a', -18, -36, 36, 9); q('#ffffff', -9 + Math.floor(t * 2) % 3 * 9, -36, 3, 3); } },
    hud(W) { if (W.on) panel(`보물 ${W.bag.length}개 · 무너지기까지 ${Math.ceil(W.left)}초`, W.left < 12 ? '#ff9a8a' : '#ffd070', W.left / tune.goldrun_time); else panel('보물을 집으면 굴이 무너지기 시작해요', '#ffd070'); },
  };
  window.PLAY_DOKJANG = { cat, wrestle, jelly, ledger, goldrun };
})();
