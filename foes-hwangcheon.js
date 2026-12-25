// PROTOTYPE - NOT FOR PRODUCTION
// 황천나루 요괴 셋의 버릇: 객귀(둘이 넋줄로 이어져 상처를 나눈다. 줄 사이를 굴러 끊는다), 저승 까마귀(이름표를 붙인다. 요괴 곁에서 터지면 요괴가 다친다), 우두나찰(창을 찌른다. 비키면 땅에 박힌다).
// 수치는 config.js 「황천나루」 묶음. foes-gureum.js와 같은 자리에서 불린다: brain(움직임)·onHit(맞을 때)·land(큰 공격이 닿을 때)·look(그리기).
// 도깨비 굴이나 끝없는 굴에서도 그대로 움직인다. 그림은 임시(HWANGCHEON_SPR)
(() => {
  const dropTele = e => { e.tele = null; state.tele = state.tele.filter(t => t.src !== e); };
  const daze = (e, sec, say) => { e.stun = sec; e.open = true; dropTele(e); pop(e.x, e.y - 120, say, UI.gold, 22); burst(e.x, e.y - 40, '#ffe9a0', 16, 200); sfx.broke(); };
  const weak = e => e.open && e.stun > 0 ? tune.foe_open : 1; // 빈틈을 드러낸 동안 더 아프다
  const tell = (k, say, col) => { state.foeSay = state.foeSay || {}; if (state.foeSay[k]) return; state.foeSay[k] = true; toast(say, col, 3.5); };
  const px3 = v => Math.round(v / 3) * 3, pen = (x, y) => (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(px3(x) + a, px3(y) + b, w, h); };

  // ---- 객귀: 가까운 객귀와 손을 잡아 푸른 넋줄을 만든다. 이어진 동안 서로 낫고 덜 다친다. 사이를 굴러 지나가면 끊어지고 둘 다 멍해진다
  const alive = e => e && !e.dead && e.st !== 'seal' && e.hp > 0;
  const partner = e => { const o = e.pair; return alive(e) && alive(o) && o.pair === e && dist(e, o) < tune.gaek_link ? o : null; };
  /** 점 p에서 두 요괴를 잇는 줄까지의 거리 */
  const off = (p, a, b) => { const x = b.x - a.x, y = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1))); return Math.hypot(a.x + x * t - p.x, a.y + y * t - p.y); };
  const gaekgwi = {
    brain(e, dt) {
      if (!(e.stun > 0)) e.open = false; e.cutT = Math.max(0, (e.cutT || 0) - dt); if (!alive(e)) return false;
      if (e.pair && !partner(e)) { if (e.pair.pair === e) e.pair.pair = null; e.pair = null; }
      if (!e.pair && !(e.cutT > 0) && e.target) { const o = state.enemies.find(o => o !== e && o.kind === 'gaekgwi' && alive(o) && !o.pair && !(o.cutT > 0) && dist(o, e) < tune.gaek_link * 0.8); if (o) { e.pair = o; o.pair = e; } }
      const o = partner(e), p = state.p; if (!o) return false; tell('gaekgwi', '객귀 둘이 넋줄로 이어졌다 · 줄 사이를 축지로 지나가면 끊어집니다', '#a8d8ff');
      e.hp = Math.min(e.hpMax, e.hp + e.hpMax * tune.gaek_heal * dt);
      if (p.roll > 0 && !p.dead && dist(e, o) > 40 && off(p, e, o) < 30) { e.pair = o.pair = null; e.cutT = o.cutT = tune.gaek_rest; daze(e, tune.gaek_stun, '줄이 끊겼다!'); daze(o, tune.gaek_stun, '손을 놓쳤다'); errandEvent('cut'); return true; }
      return false;
    },
    onHit: e => partner(e) ? tune.gaek_guard : weak(e),
    look(e, t) { const o = partner(e); if (!o || e.x > o.x || (e.x === o.x && e.y > o.y)) return false; const n = Math.max(4, Math.round(dist(e, o) / 16)); for (let i = 1; i < n; i++) { const u = i / n, q = pen(e.x + (o.x - e.x) * u, e.y - 46 + (o.y - e.y) * u + Math.sin(u * Math.PI) * 16 + Math.sin(t * 5 + i) * 3); q('#2a4a8a', -6, -6, 12, 12); q(i % 2 ? '#a8d8ff' : '#e8f6ff', -3, -3, 6, 6); } return false; },
  };

  // ---- 저승 까마귀: 큰 공격으로 이름표를 붙인다. 잠시 뒤 이름표에 불이 떨어진다. 둘레의 요괴도 함께 다치니 요괴 곁에서 터뜨리면 된다
  const tick = (e, dt) => {
    const m = e.mark; if (!m) return; const f = m.f; if (!f || f.down || (f === state.p && f.dead) || state.travel) { e.mark = null; return; } m.x = f.x; m.y = f.y; if ((m.t -= dt) > 0) return; e.mark = null; sfx.fire(); state.shake = 6; burst(m.x, m.y - 20, '#ff9050', 40, 320);
    const L = state.enemies.filter(o => alive(o) && Math.hypot(o.x - m.x, o.y - m.y) < tune.kka_r); if (!(f === state.p && f.roll > 0)) hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, L.length ? tune.kka_mult * 0.4 : tune.kka_mult);
    for (const o of L) { o.hp -= Math.max(1, Math.min(o.hp - 1, Math.round(o.hpMax * tune.kka_back))); o.hurt = 0.3; daze(o, tune.kka_stun, o === e ? '제 이름이었다!' : '앗 뜨거!'); } if (f === state.p && L.length) errandEvent('name'); // 이름표만으로는 쓰러지지 않는다 (체력 1은 남는다)
  };
  const kkamagwi = {
    brain(e, dt) { if (!(e.stun > 0)) e.open = false; tick(e, dt); return false; },
    onHit: weak,
    land(e, tl) {
      const L = friends().filter(f => inTele(tl, f)); sfx.wave(); for (const f of L) hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, tl.mult); const f = L.includes(state.p) ? state.p : L[0];
      if (f && !(f === state.p && (f.dead || f.roll > 0)) && !e.mark) { e.mark = { f, t: tune.kka_time, x: f.x, y: f.y }; pop(f.x, f.y - 120, '이름표가 붙었다!', '#ffb070', 20); if (f === state.p) tell('kkamagwi', '이름표에 곧 불이 떨어진다 · 요괴 곁에서 터뜨리면 요괴가 다칩니다', '#ffc890'); } return true;
    },
    look(e, t) { const m = e.mark; if (!m || e.dead) return false; const q = pen(m.x, m.y - 126), on = m.t < 1 && Math.floor(t * 10) % 2; q(INK, -15, -9, 30, 42); q(on ? '#ffe070' : '#c83c38', -12, -6, 24, 36); q('#1c1420', -3, 0, 3, 21); q('#1c1420', 3, 6, 3, 9); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ff9050'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(m.x, m.y, tune.kka_r, tune.kka_r * 0.8, 0, 0, 6.29); ctx.stroke(); ctx.globalAlpha = 1; return false; },
  };

  // ---- 우두나찰: 긴 창을 찌른다. 아무도 못 맞히면 창이 땅에 박혀 뽑느라 크게 멍해진다. 맞히면 곧바로 한 번 더 휘두른다
  const nachal = {
    brain(e) { if (!(e.stun > 0)) { e.open = false; e.stuckAt = null; } if (e.again && !e.tele && e.target && !(e.stun > 0)) { e.again = false; startHeavy(e, e.target); if (e.tele) e.tele.dur *= tune.na_quick; return true; } return false; },
    onHit: weak,
    land(e, tl) {
      const L = friends().filter(f => inTele(tl, f) && !(f === state.p && f.roll > 0)); state.shake = 6; sfx.hit(); tell('nachal', '우두나찰의 창을 비켜서면 창이 땅에 박힙니다', '#d8c8a0');
      if (!L.length) { e.again = false; e.stuckAt = [tl.dx, tl.dy]; daze(e, tune.na_stun, '창이 박혔다!'); if (dist(e, state.p) < 460) errandEvent('spear'); return true; }
      for (const f of L) { hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, tl.mult); if (!f.dead) move(f, tl.dx * 46, tl.dy * 46, 14, f === state.p ? 'p' : 'ally'); } e.again = !e.twice; e.twice = !e.twice; return true;
    },
    look(e) { const s = e.stuckAt; if (!s || e.dead || !(e.stun > 0)) return false; for (let i = 1; i < 9; i++) { const q = pen(e.x + s[0] * i * 18, e.y - 40 + s[1] * i * 18 + i * 4.5); q(INK, -6, -6, 12, 12); q(i < 7 ? '#9a6a40' : '#d8dce8', -3, -3, 9, 6); } return false; }, // 땅에 박힌 창
  };

  window.HWANGCHEON_YOKAI = {
    gaekgwi: { name: '객귀', type: '물', hp: 470, atk: 30, speed: 100, range: 64, cd: 1.4, xp: 192, gold: 46, px: 3, basic: '매달리기', heavy: { name: '한숨', shape: 'ring', r: 125, mult: 1.45 }, ...gaekgwi },
    kkamagwi: { name: '저승 까마귀', type: '불', hp: 450, atk: 31, speed: 132, range: 66, cd: 1.3, xp: 196, gold: 47, px: 3, basic: '쪼기', heavy: { name: '이름표 붙이기', shape: 'line', len: 320, width: 74, mult: 0.9 }, ...kkamagwi },
    nachal: { name: '우두나찰', type: '나무', hp: 560, atk: 32, speed: 104, range: 72, cd: 1.6, xp: 210, gold: 52, px: 3, basic: '들이받기', heavy: { name: '창 찌르기', shape: 'line', len: 300, width: 78, mult: 1.6 }, ...nachal },
  };
  window.HWANGCHEON_EVOLVE = {
    gaekgwi: { name: '길 찾은 객귀', skill: '넋줄 감기', shape: 'pull', r: 190, at: 'self' },
    kkamagwi: { name: '적패지 문 까마귀', skill: '이름 부르기', shape: 'ring', r: 150, at: 'target', stun: true },
    nachal: { name: '문을 지키는 나찰', skill: '두 번 찌르기', shape: 'leap', r: 105, at: 'target', mult: 1.45 },
  };
  /** 임시 그림: 있는 요괴 그림을 물들이고 등불·부리·쇠뿔을 덧그린다. 새 그림이 들어오면 쓰이지 않는다 */
  window.HWANGCHEON_SPR = (SPR, dyed) => {
    const deco = (set, fn) => { const memo = new Map(), one = sp => { if (memo.has(sp)) return memo.get(sp); const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h; const g = c.getContext('2d'); g.drawImage(sp.c, 0, 0); fn((q, x, y, w, h) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), w, h); }, sp.w, sp.h, g); const o = { ...sp, c }; memo.set(sp, o); return o; };
      return Object.fromEntries(Object.entries(set).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => x && x.c ? one(x) : x) : v && v.c ? one(v) : v])); };
    const top = (g, w, h) => { const d = g.getImageData(0, 0, w, h).data; for (let y = 0; y < h; y++) { let a = w, b = -1; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 120) { a = Math.min(a, x); b = Math.max(b, x); } if (b - a >= 5) return [(a + b) >> 1, y, b - a]; } return [w >> 1, 0, 8]; };
    const hood = (f, w, h, g) => { const [x, y] = top(g, w, h); f('#140c14', x - 7, y - 1, 15, 3); f('#e8e0d0', x - 6, y, 13, 2); f('#b8b0a0', x - 6, y + 2, 13, 1); f('#a8d8ff', x - 1, y + 4, 2, 2); }; // 흰 머리띠
    const tag = (f, w, h, g) => { const [x, y] = top(g, w, h); f('#140c14', x + 2, y + 9, 7, 10); f('#c83c38', x + 3, y + 10, 5, 8); f('#1c1420', x + 5, y + 11, 1, 5); f('#ffd050', x - 3, y + 4, 2, 2); }; // 부리에 문 적패지
    const horn = (f, w, h, g) => { const [x, y] = top(g, w, h); for (const s of [-1, 1]) { f('#140c14', x + s * 7 - 2, y - 2, 5, 7); f('#e8dcc0', x + s * 7 - 1, y - 1, 3, 5); f('#140c14', x + s * 10 - 2, y - 6, 5, 6); f('#fff6dc', x + s * 10 - 1, y - 5, 3, 4); } f('#e0b040', x - 2, y + 9, 4, 1); }; // 쇠뿔과 코뚜레
    const ghost = SPR.mongdal || SPR.changgwi || SPR.eoduk, bird = SPR.inmyeon || SPR.jangsan, brute = SPR.dueok || SPR.dokgak;
    if (!SPR.gaekgwi) SPR.gaekgwi = { ...deco(dyed(ghost, 'rgba(110,130,170,0.55)'), hood), placeholder: true };
    if (!SPR.kkamagwi) SPR.kkamagwi = { ...deco(dyed(bird, 'rgba(24,18,40,0.72)'), tag), placeholder: true };
    if (!SPR.nachal) SPR.nachal = { ...deco(dyed(brute, 'rgba(120,60,50,0.5)'), horn), placeholder: true };
  };
})();
