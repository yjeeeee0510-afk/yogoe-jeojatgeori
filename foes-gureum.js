// PROTOTYPE - NOT FOR PRODUCTION
// 구름재 요괴 셋의 버릇: 망태 영감(망태를 씌워 끌고 간다. 구르면 빠져나온다), 산매(구름 속으로 옮겨 다닌다), 삼두매(세 번 잇달아 덮치고 내려앉는다).
// 수치는 config.js 「구름재」 묶음. foes-palace.js와 같은 자리에서 불린다: brain(움직임)·onHit(맞을 때)·land(큰 공격이 닿을 때)·look(그리기).
// 구름이 없는 도깨비 굴이나 끝없는 굴에서도 그대로 움직인다. 그림은 임시(GUREUM_SPR)
(() => {
  const dropTele = e => { e.tele = null; state.tele = state.tele.filter(t => t.src !== e); };
  const daze = (e, sec, say) => { e.stun = sec; e.open = true; dropTele(e); pop(e.x, e.y - 120, say, UI.gold, 22); burst(e.x, e.y - 40, '#ffe9a0', 16, 200); sfx.broke(); };
  const weak = e => e.open && e.stun > 0 ? tune.foe_open : 1; // 빈틈을 드러낸 동안 더 아프다
  const tell = (k, say, col) => { state.foeSay = state.foeSay || {}; if (state.foeSay[k]) return; state.foeSay[k] = true; toast(say, col, 3.5); };
  const px3 = v => Math.round(v / 3) * 3, pen = (x, y) => (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(px3(x) + a, px3(y) + b, w, h); };
  /** 구름 속에 있나. 구름이 없는 굴에서는 늘 그렇다고 본다 */
  const foggy = e => REGION.cloud ? REGION.cloud.at(e.x, e.y) : !!e.cave;
  const puff = (x, y) => { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; state.fx.push({ k: 'puff', x: x + Math.cos(a) * 16, y: y - 30, vx: Math.cos(a) * 80, vy: -26 + Math.sin(a) * 30, r: 13, t: 0, life: 0.55 }); } };

  // ---- 망태 영감: 망태를 던져 씌운다. 걸리면 끌려가며 조금씩 다친다. 구르면 빠져나오고, 놓친 영감은 멍해진다. 헛던져도 멍해진다
  const free = (e, say, act) => { e.bag = 0; daze(e, tune.mang_stun, say); if (act) errandEvent('slip'); };
  const mangtae = {
    brain(e, dt) {
      if (!(e.stun > 0)) e.open = false; if (!(e.bag > 0)) return false;
      const p = state.p; e.bag -= dt; if (p.dead || state.travel) { e.bag = 0; return false; } if (p.roll > 0) { free(e, '빠져나왔다!', true); return true; }
      const s = tune.mang_speed * dt; move(e, Math.cos(e.bagA) * s, Math.sin(e.bagA) * s * 0.8, 16, 'enemy'); e.walk += dt * 10; e.face = Math.cos(e.bagA) > 0 ? 1 : -1;
      const d = dist(e, p) || 1; if (d > 46) { const k = Math.min(d - 46, s * 2.4); move(p, (e.x - p.x) / d * k, (e.y - p.y) / d * k, 14, 'p'); }
      e.nip = (e.nip || 0) - dt; if (e.nip <= 0) { e.nip = 0.55; hurtFriend(p, e.atk * tune.enemy_atk_mult, e.type, tune.mang_nip); }
      if (e.bag <= 0) { e.bag = 0; pop(p.x, p.y - 100, '망태에서 떨어졌다', '#d8c8a0', 18); e.heavyCd = Math.max(e.heavyCd, 3); } return true;
    },
    onHit(e) { if (e.stun > 0) e.bag = 0; return weak(e); },
    land(e, tl) {
      const L = friends().filter(f => inTele(tl, f)), p = state.p; if (!L.length) { daze(e, tune.mang_stun, '헛던졌다!'); if (dist(e, p) < 420) errandEvent('slip'); return true; }
      state.shake = 5; sfx.hit(); const caught = L.includes(p) && !(p.roll > 0) && !(p.inv > 0) && !p.dead && !state.enemies.some(o => o.bag > 0);
      for (const f of L) hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, tl.mult);
      if (caught && !p.dead) { e.bag = tune.mang_drag; e.nip = 0.5; e.bagA = Math.atan2(e.y - p.y, e.x - p.x) + (rng() - 0.5); pop(p.x, p.y - 110, '망태에 잡혔다!', UI.red, 22); tell('mangtae', '망태에 잡혀 끌려간다 · 축지로 빠져나옵니다', '#e8d098'); } return true;
    },
    look(e, t) { if (!(e.bag > 0) || e.dead) return false; const p = state.p, q = pen(p.x, p.y), n = 8; for (let i = 1; i < n; i++) { const c = pen(e.x + (p.x - e.x) * i / n, e.y - 40 + (p.y - e.y) * i / n + Math.sin(i / n * Math.PI) * 14); c(INK, -4, -4, 9, 9); c('#c8a460', -3, -3, 6, 6); }
      ctx.globalAlpha = 0.8; for (let i = 0; i < 4; i++) { q('#8a6a38', -30 + i * 18, -66, 3, 60); q('#d8b878', -30, -63 + i * 18, 60, 3); } ctx.globalAlpha = 1; return false; }, // 망태 그물
  };

  // ---- 산매: 구름 속에서는 연기처럼 옮겨 다니며 바람을 분다. 세 번 옮기면 숨이 차 멈추고, 구름이 걷히면 아예 옮기지 못한다
  const sanmae = {
    brain(e, dt) {
      if (!(e.stun > 0)) e.open = false; const f = e.target; if (!f || e.st === 'home') return false;
      if (!foggy(e)) { e.hop = 0; return false; } tell('sanmae', '산매는 구름 속으로 옮겨 다닌다 · 구름종을 치면 못 옮겨요', '#b8d8f0');
      e.hopT = (e.hopT === undefined ? 0.6 + rng() : e.hopT) - dt; if (e.hopT > 0 || e.tele) return false;
      if ((e.hop || 0) >= 3) { e.hop = 0; e.hopT = tune.san_hop * 1.5; daze(e, tune.san_tired, '숨이 찼다!'); return true; }
      for (let i = 0; i < 8; i++) { const a = rng() * Math.PI * 2, r = 120 + rng() * 70, x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r * 0.75; if (blocked(x, y, 16, 'enemy') || (REGION.cloud && !REGION.cloud.at(x, y))) continue; puff(e.x, e.y); puff(x, y); e.x = x; e.y = y; break; }
      e.hop = (e.hop || 0) + 1; e.hopT = tune.san_hop * (0.85 + rng() * 0.3); e.face = f.x > e.x ? 1 : -1; if (e.hop % 2) startHeavy(e, f); return true;
    },
    onHit: weak,
    land(e, tl) { sfx.wave(); for (const f of friends()) if (inTele(tl, f)) { hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, tl.mult); if (!f.dead) move(f, tl.dx * 60, tl.dy * 60, 14, f === state.p ? 'p' : 'ally'); } return true; },
    look(e, t) { if (e.dead || e.st === 'seal' || !foggy(e)) return false; ctx.globalAlpha = 0.5; const q = pen(e.x, e.y); for (let i = 0; i < 4; i++) { const a = t * 1.3 + i * 1.57; q('#e8f2fa', px3(Math.cos(a) * 30) - 12, px3(Math.sin(a) * 9) - 9, 24, 9); q('#b8cce0', px3(Math.cos(a) * 30) - 12, px3(Math.sin(a) * 9), 24, 3); } ctx.globalAlpha = 1; return false; },
  };

  // ---- 삼두매: 머리 셋이 차례로 한 번씩, 세 번 잇달아 덮친다. 세 번째가 끝나면 땅에 내려앉아 멍하다. 바위 위에 내리꽂히면 바로 멍해진다
  const sammae = {
    brain(e) { if (!(e.stun > 0)) e.open = false; if (e.dive && !e.tele && e.target) { startHeavy(e, e.target); if (e.tele) e.tele.dur *= tune.mae_quick; return true; } return false; },
    onHit: weak,
    land(e, tl) {
      const n = e.dive = (e.dive || 0) + 1, wall = blocked(tl.cx, tl.cy, 16, 'enemy'); state.shake = 5; sfx.hit(); burst(tl.cx, tl.cy - 10, '#c89a60', 14, 200);
      for (const f of friends()) if (inTele(tl, f)) hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, tl.mult * (n === 3 ? 1.25 : 1)); if (!wall) { e.x = tl.cx; e.y = tl.cy; }
      tell('sammae', '삼두매는 머리마다 한 번씩, 세 번 덮친다 · 다 피하면 내려앉아요', '#ffc890');
      if (n >= 3 || wall) { e.dive = 0; daze(e, tune.mae_stun, wall ? '바위에 부딪혔다!' : '내려앉았다!'); errandEvent('perch'); } return true;
    },
    look(e, t) { if (e.dead || e.st === 'seal' || !e.dive) return false; const q = pen(e.x, e.y - A.SPR.sammae.idle.h * (e.leader ? 3 : CPX) - 18); for (let i = 0; i < 3; i++) { q(INK, -24 + i * 18, 0, 12, 12); q(i < e.dive ? '#584a4a' : '#ffb040', -21 + i * 18, 3, 6, 6); } return false; }, // 남은 덮치기
  };

  window.GUREUM_YOKAI = {
    mangtae: { name: '망태 영감', type: '나무', hp: 480, atk: 29, speed: 104, range: 66, cd: 1.5, xp: 172, gold: 42, px: 3, basic: '지팡이질', heavy: { name: '망태 씌우기', shape: 'leap', r: 92, mult: 1.3 }, ...mangtae },
    sanmae: { name: '산매', type: '물', hp: 430, atk: 30, speed: 96, range: 64, cd: 1.4, xp: 168, gold: 40, px: 3, basic: '찬 손', heavy: { name: '산바람', shape: 'line', len: 330, width: 80, mult: 1.6 }, ...sanmae },
    sammae: { name: '삼두매', type: '불', hp: 500, atk: 31, speed: 126, range: 68, cd: 1.3, xp: 186, gold: 45, px: 3, basic: '쪼기', heavy: { name: '내리꽂기', shape: 'leap', r: 88, mult: 1.35 }, ...sammae },
  };
  window.GUREUM_EVOLVE = {
    mangtae: { name: '큰 망태 영감', skill: '망태 후리기', shape: 'pull', r: 180, at: 'self' },
    sanmae: { name: '고개 너머 산매', skill: '구름 감기', shape: 'ring', r: 150, at: 'target', stun: true },
    sammae: { name: '부적 속의 삼두매', skill: '세 번 덮치기', shape: 'leap', r: 100, at: 'target', mult: 1.4 },
  };
  /** 임시 그림: 있는 요괴 그림을 물들이고 망태·구름·매 머리를 덧그린다. 새 그림이 들어오면 쓰이지 않는다 */
  window.GUREUM_SPR = (SPR, dyed) => {
    const deco = (set, fn) => { const memo = new Map(), one = sp => { if (memo.has(sp)) return memo.get(sp); const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h; const g = c.getContext('2d'); g.drawImage(sp.c, 0, 0); fn((q, x, y, w, h) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), w, h); }, sp.w, sp.h, g); const o = { ...sp, c }; memo.set(sp, o); return o; };
      return Object.fromEntries(Object.entries(set).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => x && x.c ? one(x) : x) : v && v.c ? one(v) : v])); };
    const top = (g, w, h) => { const d = g.getImageData(0, 0, w, h).data; for (let y = 0; y < h; y++) { let a = w, b = -1; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 120) { a = Math.min(a, x); b = Math.max(b, x); } if (b - a >= 5) return [(a + b) >> 1, y, b - a]; } return [w >> 1, 0, 8]; };
    const bag = (f, w, h) => { const x = Math.max(1, w * 0.06), y = h * 0.42, W2 = Math.round(w * 0.36), H2 = Math.round(h * 0.34); f('#140c14', x - 1, y - 1, W2 + 2, H2 + 2); f('#a07c42', x, y, W2, H2); for (let i = 2; i < W2; i += 4) f('#6e5228', x + i, y, 1, H2); for (let i = 2; i < H2; i += 4) f('#d8b878', x, y + i, W2, 1); }; // 등에 멘 망태
    const misty = (f, w, h, g) => { const d = g.getImageData(0, 0, w, h).data; for (let y = Math.round(h * 0.72); y < h; y += 2) for (let x = (y >> 1) % 3; x < w; x += 3) if (d[(y * w + x) * 4 + 3] > 120) f('#eaf4fc', x, y, 2, 1); };
    const hawk = (f, w, h, g) => { const [x, y] = top(g, w, h); for (const s of [-11, 11]) { const a = x + s, b = y + 5; f('#140c14', a - 4, b - 1, 9, 10); f('#a8642c', a - 3, b, 7, 8); f('#e0a050', a - 3, b, 7, 2); f('#140c14', a, b + 3, 2, 2); f('#ffd050', a + (s > 0 ? 4 : -5), b + 4, 3, 2); } };
    const old = SPR.dokgak || SPR.jang, ghost = SPR.eoduk, bird = SPR.inmyeon || SPR.datbal || SPR.jangsan;
    if (!SPR.mangtae) SPR.mangtae = { ...deco(dyed(old, 'rgba(120,104,72,0.6)'), bag), placeholder: true };
    if (!SPR.sanmae) SPR.sanmae = { ...deco(dyed(ghost, 'rgba(150,190,220,0.6)'), misty), placeholder: true };
    if (!SPR.sammae) SPR.sammae = { ...deco(dyed(bird, 'rgba(170,96,40,0.6)'), hawk), placeholder: true };
  };
})();
