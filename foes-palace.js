// PROTOTYPE - NOT FOR PRODUCTION
// 우물골 요괴 셋의 버릇: 물괴(어둠에 숨어 비린내를 풍기다 덮친다), 어처구니(대장 뒤에 줄을 선다), 묘두사(바위틈에서 머리만 내밀고 다른 요괴를 고친다).
// 수치는 config.js 「우물골」 묶음. foes-baram.js와 같은 자리에서 불린다: brain(움직임)·onHit(맞을 때)·land(큰 공격이 닿을 때)·look(그리기). wet/wettable은 물을 끼얹었을 때(region-palace.js).
// 우물과 바위가 없는 도깨비 굴이나 끝없는 굴에 나와도 그대로 움직인다. 그림은 임시(PALACE_SPR)
(() => {
  const dropTele = e => { e.tele = null; state.tele = state.tele.filter(t => t.src !== e); };
  const daze = (e, sec, say) => { e.stun = sec; e.open = true; dropTele(e); pop(e.x, e.y - 120, say, UI.gold, 22); burst(e.x, e.y - 40, '#ffe9a0', 16, 200); sfx.broke(); };
  const weak = e => e.open && e.stun > 0 ? tune.foe_open : 1; // 빈틈을 드러낸 동안 더 아프다
  const tell = (k, say, col) => { state.foeSay = state.foeSay || {}; if (state.foeSay[k]) return; state.foeSay[k] = true; toast(say, col, 3.5); }; // 처음 만났을 때 한 번만 알려 준다
  const px3 = v => Math.round(v / 3) * 3, pen = (x, y) => (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(px3(x) + a, px3(y) + b, w, h); };
  const label = e => { bar(e.x - 34, e.y + 8, 68, 7, e.hp / e.hpMax, e.ghost / e.hpMax, UI.ehp); nameTag(e.bounty ? `수배 ${e.bounty} Lv${e.lv}` : `${e.leader ? '우두머리 ' : ''}${Y[e.kind].name} Lv${e.lv}`, e.x, e.y + 29, e.leader ? '#ffb0a0' : UI.text, 12); };

  // ---- 물괴: 숨어 있다가 사람이 다가오면 비린내가 짙어지고, 다 짙어지면 덮친다. 비켜서면 헛물을 켜고 멍해진다. 반쯤 다치면 한 번 더 숨는다
  const hide = e => { // 사냥꾼의 반대쪽으로 돌아가 다시 숨는다
    const p = e.target || state.p, a0 = Math.atan2(p.y - e.y, p.x - e.x); dropTele(e);
    for (const o of [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, Math.PI]) { const x = p.x + Math.cos(a0 + o) * tune.mul_far, y = p.y + Math.sin(a0 + o) * tune.mul_far * 0.75; if (!blocked(x, y, 16, 'enemy') && Math.hypot(x - e.hx, y - e.hy) < 520) { e.x = x; e.y = y; break; } }
    Object.assign(e, { sneak: true, smell: 0, target: null, aggro: false }); };
  const mulgoe = {
    eye: true,
    brain(e, dt) {
      if (!(e.stun > 0)) e.open = false;
      if (e.sneak === undefined) Object.assign(e, { sneak: true, smell: 0 });
      if (e.sneak && (e.aggro || e.st === 'home')) { if (e.aggro) e.sneak = false; return false; }
      if (!e.sneak) { if (!e.twice && e.target && e.hp < e.hpMax * 0.5 && !e.leader) { e.twice = true; pop(e.x, e.y - 100, '스르르…', '#9ac8b0', 20); burst(e.x, e.y - 30, '#2a4a44', 18, 160); hide(e); return true; } if (!e.target && e.t > 4 && !e.aggro) { e.sneak = true; e.smell = 0; } return false; }
      const f = friends().filter(f => dist(e, f) < tune.mul_see && !(f === state.p && state.p.hood > 0)).sort((a, b) => dist(e, a) - dist(e, b))[0];
      if (!f) { e.smell = Math.max(0, e.smell - dt); return true; }
      if (!e.smell) { tell('mulgoe', '비린내가 난다 · 짙은 쪽에서 물러섰다가 헛물을 켤 때 치세요', '#9ae0c0'); }
      e.face = f.x > e.x ? 1 : -1; e.smell += dt; if (e.smell < tune.mul_wait) return true;
      e.sneak = false; e.smell = 0; e.target = f; e.aggro = true; pop(e.x, e.y - 100, '컹!', UI.red, 26); startHeavy(e, f); return true;
    },
    onHit(e) { if (!e.sneak) return weak(e); e.sneak = false; e.aggro = true; daze(e, tune.mul_stun, '들켰다!'); return tune.foe_open; },
    land(e, tl) { if (friends().some(f => inTele(tl, f))) return false; e.x = tl.cx; e.y = tl.cy; if (blocked(e.x, e.y, 16, 'enemy')) { e.x = tl.x; e.y = tl.y; } daze(e, tune.mul_stun, '헛물을 켰다!'); errandEvent('dodge'); return true; },
    look(e, t) { if (!e.sneak || e.st === 'seal' || e.dead) return false;
      const k = Math.min(1, (e.smell || 0) / tune.mul_wait), n = 3 + Math.round(k * 7), q = pen(e.x, e.y); // 비린내: 짙을수록 많고 크다
      for (let i = 0; i < n; i++) { const u = (t * 0.35 + i / n) % 1, x = Math.sin(i * 2.4 + t) * (24 + i * 5), y = -u * 84, s = 6 + Math.round((1 - u) * (1 + k * 3)) * 3; ctx.globalAlpha = (0.45 + k * 0.5) * (1 - u * 0.8); q('#2e6a58', px3(x) - 3, px3(y) - 3, s * 2 + 6, s + 6); q('#7ac8a0', px3(x), px3(y), s * 2, s); q('#c8f0d0', px3(x), px3(y), s, 3); }
      ctx.globalAlpha = 0.25 + k * 0.35; q('#0e1c1c', -30, -6, 60, 12); q('#0e1c1c', -21, -33, 42, 30); ctx.globalAlpha = 1;
      if (k > 0.15 && Math.floor(t * 3 + e.hx) % 6) { q('#f0f8a0', -12, -27, 6, 6); q('#f0f8a0', 6, -27, 6, 6); q('#20302c', -9, -27, 3, 6); q('#20302c', 9, -27, 3, 6); }
      return true; },
  };

  // ---- 어처구니: 한 무리가 대장 뒤로 줄을 선다. 줄에 선 것은 단단하고 기왓장을 던진다. 대장이 쓰러지면 줄이 흩어져 모두 멍해진다
  const team = e => state.enemies.filter(o => o.kind === 'eocheo' && !o.dead && o.st !== 'seal' && (o === e || (e.pack !== undefined ? o.pack === e.pack : o.pack === undefined && dist(o, e) < 420)));
  const captain = e => { const L = team(e); return L.find(o => o.cap) || L.find(o => o.leader) || L[0]; };
  const slotOf = (e, c) => { const L = team(e).filter(o => o !== c), i = L.indexOf(e) + 1, tg = c.target || state.p, a = Math.atan2(c.y - tg.y, c.x - tg.x); return [c.x + Math.cos(a) * i * tune.eo_gap, c.y + Math.sin(a) * i * tune.eo_gap * 0.8]; };
  const formed = e => { const c = captain(e); if (!c || c === e || !c.target || e.loose > 0) return false; const [x, y] = slotOf(e, c); return Math.hypot(e.x - x, e.y - y) < 80; };
  const eocheo = {
    brain(e, dt) {
      if (!(e.stun > 0)) e.open = false; if (e.loose > 0) { e.loose -= dt; return false; }
      const c = captain(e); if (!c || e.st === 'home') return false;
      if (e.led && e.led !== c && (e.led.dead || e.led.st === 'seal')) { e.led = null; e.loose = tune.eo_loose; daze(e, tune.eo_stun, '줄이 흩어졌다!'); if (!state.lineT || state.t - state.lineT > 1) { state.lineT = state.t; errandEvent('unline'); } return true; } // 대장을 잃었다
      if (c === e) { e.cap = true; return false; }
      if (e.target && !c.target) c.target = e.target; if (!c.target) return false; // 하나가 알아채면 대장이 나선다
      e.led = c; e.target = c.target; tell('eocheo', '어처구니가 줄을 섰다 · 맨 앞의 대장부터 쓰러뜨리세요', '#c8d0e8');
      const [x, y] = slotOf(e, c), d = Math.hypot(x - e.x, y - e.y), s = Y.eocheo.speed * 1.5 * dt; e.face = e.target.x > e.x ? 1 : -1;
      if (d > 14) { move(e, (x - e.x) / d * Math.min(d, s), (y - e.y) / d * Math.min(d, s), 16, 'enemy'); e.walk += dt * 9; }
      e.tile = (e.tile === undefined ? 1 + rng() * tune.eo_throw : e.tile) - dt; const f = e.target, D = dist(e, f) || 1;
      if (e.tile <= 0 && D < 440) { e.tile = tune.eo_throw * (0.8 + rng() * 0.4); e.act = 0.3; state.shots.push({ k: 'shard', side: 'e', x: e.x, y: e.y - 36, vx: (f.x - e.x) / D * 300, vy: (f.y - e.y) / D * 300, life: 1.5, r: 14, atk: e.atk * tune.enemy_atk_mult * 0.8, type: e.type }); }
      return true;
    },
    onHit(e) { if (!formed(e)) return weak(e); if (!(state.t - e.hardSay < 0.7)) { e.hardSay = state.t; pop(e.x, e.y - 90, '단단!', '#c8d0e8', 16); } return tune.eo_guard; },
    look(e, t) { if (e.dead || e.st === 'seal' || !e.cap || team(e).length < 2) return false; const q = pen(e.x, e.y - A.SPR.eocheo.idle.h * (e.leader ? 3 : CPX) - 24 - (Math.floor(t * 3) % 2) * 3); q(INK, -3, -3, 6, 27); q('#c8a040', 0, 0, 3, 24); q(INK, 3, -3, 24, 18); q('#d8443a', 3, 0, 21, 12); q('#ff9a6a', 3, 0, 21, 3); return false; }, // 대장 깃발
  };

  // ---- 묘두사: 바위틈에 몸을 두고 머리만 내민다. 내민 동안 푸른 연기로 둘레의 요괴를 고친다. 틈에 물을 부으면 밖으로 나온다
  const den = (e, t, front) => { const q = pen(e.x, e.y); if (!front) { q(INK, -42, -27, 84, 33); q('#5a6468', -39, -24, 78, 27); q('#7a868a', -39, -24, 60, 6); q('#0c1014', -24, -21, 48, 21); } else { q(INK, -45, -9, 90, 18); q('#66727a', -42, -6, 84, 12); q('#8c98a0', -42, -6, 57, 3); q('#4a545a', 12, 0, 27, 6); } };
  /** 끝없는 굴에는 끼얹을 물이 없으니, 멀리 있으면 사냥꾼 가까이에 새 틈을 파고 나온다 */
  const creep = e => { const p = state.p, d = dist(e, p); if (d <= tune.myo_cave) return; const x = p.x + (e.x - p.x) / d * tune.myo_cave, y = p.y + (e.y - p.y) / d * tune.myo_cave; if (blocked(x, y, 24, 'enemy')) return; burst(e.x, e.y - 20, '#8a969c', 8, 90); e.x = e.hx = x; e.y = e.hy = y; };
  const myodusa = {
    brain(e, dt) {
      if (!(e.stun > 0)) e.open = false; if (e.flush > 0) { e.flush -= dt; if (e.flush <= 0) { e.inn = true; e.denT = tune.myo_in; e.hx = e.x; e.hy = e.y; pop(e.x, e.y - 80, '스르륵', '#9ab0c0', 18); } return false; } // 밖에 나와 있는 동안은 여느 요괴처럼 쫓아온다. 끝나면 그 자리에 새로 틈을 판다
      if (e.denT === undefined) { e.inn = true; e.denT = rng() * tune.myo_in; }
      e.st = 'idle'; e.denT -= dt; if (e.denT <= 0) { if (e.cave && e.inn) creep(e); e.inn = !e.inn; e.denT = e.inn ? tune.myo_in : tune.myo_out; if (!e.inn) { e.heavyCd = Math.min(e.heavyCd, 0.6); burst(e.x, e.y - 20, '#8a969c', 6, 90); } }
      let f = null, bd = tune.aggro_range * 1.2; for (const o of friends()) { const d = dist(e, o); if (d < bd) { bd = d; f = o; } } e.target = f || (e.aggro && dist(e, state.p) < 520 ? state.p : null); if (!e.target) return true;
      e.face = e.target.x > e.x ? 1 : -1; if (e.inn) return true;
      let n = 0; for (const o of state.enemies) if (o !== e && !o.dead && o.st !== 'seal' && o.kind !== 'myodusa' && o.hp < o.hpMax && dist(o, e) < tune.myo_r) { o.hp = Math.min(o.hpMax, o.hp + o.hpMax * tune.myo_heal * dt); n++; }
      if (n && !(state.t - e.healSay < 1.2)) { e.healSay = state.t; for (const o of state.enemies) if (o !== e && !o.dead && o.kind !== 'myodusa' && o.hp < o.hpMax && dist(o, e) < tune.myo_r) pop(o.x, o.y - 80, '치유', '#8ad0ff', 14); tell('myodusa', '묘두사의 푸른 연기가 요괴를 고친다 · 머리를 내밀 때 치거나 틈에 물을 부으세요', '#8ad0ff'); }
      if (e.heavyCd <= 0 && dist(e, e.target) < Y.myodusa.heavy.len * 0.85) startHeavy(e, e.target); return true;
    },
    onHit(e) { if (e.inn && !(e.flush > 0)) { if (!(state.t - e.hardSay < 0.7)) { e.hardSay = state.t; pop(e.x, e.y - 60, '바위틈', '#9ab0c0', 16); } return tune.myo_guard; } return weak(e); },
    land(e, tl) { state.shake = 4; sfx.hit(); for (const f of friends()) if (inTele(tl, f)) hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, tl.mult); return true; },
    wettable: e => !(e.flush > 0), wet(e) { e.flush = tune.myo_flush; e.inn = false; e.aggro = true; daze(e, tune.myo_stun, '물벼락!'); errandEvent('flush'); },
    look(e, t) { if (e.dead || e.st === 'seal' || e.flush > 0 || e.denT === undefined) return false; den(e, t);
      if (e.inn) { if (Math.floor(t * 2 + e.hx) % 5) { const q = pen(e.x, e.y); q('#ffe070', -12, -15, 6, 6); q('#ffe070', 6, -15, 6, 6); q('#101418', -9, -15, 3, 6); q('#101418', 9, -15, 3, 6); } den(e, t, true); if (e.hp < e.hpMax) label(e); return true; }
      for (let i = 0; i < 7; i++) { const u = (t * 0.3 + i / 7) % 1, a = i * 2.1 + t * 0.4, r = u * tune.myo_r; ctx.globalAlpha = 0.45 * (1 - u); const q = pen(e.x + Math.cos(a) * r, e.y - 40 * (1 - u) + Math.sin(a) * r * 0.7), s = 9 + Math.round(u * 5) * 3; q('#5a9ae0', -s, -s / 3 | 0, s * 2, 12); q('#b8e0ff', -s, -s / 3 | 0, s, 3); } ctx.globalAlpha = 1;
      return false; },
  };

  window.PALACE_YOKAI = {
    mulgoe: { name: '물괴', type: '물', hp: 400, atk: 27, speed: 128, range: 64, cd: 1.3, xp: 150, gold: 36, px: 3, basic: '물어뜯기', heavy: { name: '어둠에서 덮치기', shape: 'leap', r: 100, mult: 1.7 }, ...mulgoe },
    eocheo: { name: '어처구니', type: '불', hp: 330, atk: 25, speed: 96, range: 62, cd: 1.5, xp: 128, gold: 32, px: 3, basic: '기와 박치기', heavy: { name: '기왓장 쏟기', shape: 'line', len: 320, width: 76, mult: 1.6 }, ...eocheo },
    myodusa: { name: '묘두사', type: '나무', hp: 430, atk: 28, speed: 90, range: 70, cd: 1.5, xp: 165, gold: 40, px: 3, basic: '독니', heavy: { name: '목 뻗어 물기', shape: 'line', len: 340, width: 70, mult: 1.6 }, ...myodusa },
  };
  window.PALACE_EVOLVE = {
    mulgoe: { name: '궐 안의 물괴', skill: '비린 안개', shape: 'pull', r: 175, at: 'self' },
    eocheo: { name: '용마루 어처구니', skill: '기와 쏟아붓기', shape: 'ring', r: 140, at: 'target', mult: 1.3 },
    myodusa: { name: '푸른 연기 묘두사', skill: '연기 감기', shape: 'ring', r: 150, at: 'self', stun: true },
  };
  /** 임시 그림: 있는 요괴 그림을 물들이고 털·기와·고양이 귀를 덧그린다. 새 그림이 들어오면 쓰이지 않는다 */
  window.PALACE_SPR = (SPR, dyed) => {
    const deco = (set, fn) => { const memo = new Map(), one = sp => { if (memo.has(sp)) return memo.get(sp); const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h; const g = c.getContext('2d'); g.drawImage(sp.c, 0, 0); fn((q, x, y, w, h) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), w, h); }, sp.w, sp.h, g); const o = { ...sp, c }; memo.set(sp, o); return o; };
      return Object.fromEntries(Object.entries(set).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => x && x.c ? one(x) : x) : v && v.c ? one(v) : v])); };
    const top = (g, w, h) => { const d = g.getImageData(0, 0, w, h).data; for (let y = 0; y < h; y++) { let a = w, b = -1; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 120) { a = Math.min(a, x); b = Math.max(b, x); } if (b - a >= 5) return [(a + b) >> 1, y, b - a]; } return [w >> 1, 0, 8]; }; // 머리 꼭대기
    const shaggy = (f, w, h, g) => { const d = g.getImageData(0, 0, w, h).data; for (let x = 1; x < w; x += 3) for (let y = h - 2; y > 0; y--) if (d[(y * w + x) * 4 + 3] > 120) { f('#16302e', x, y - 4, 1, 6); f('#6aa898', x + 1, y - 6, 1, 4); break; } };
    const tiled = (f, w, h, g) => { const [x, y] = top(g, w, h); f('#140c14', x - 13, y, 27, 7); f('#343a4e', x - 12, y + 1, 25, 5); for (let k = 0; k < 6; k++) f(k % 2 ? '#586078' : '#434a60', x - 11 + k * 4, y + 1, 3, 4); f('#7c88a4', x - 12, y + 1, 25, 1); f('#140c14', x - 3, Math.max(0, y - 4), 7, 5); f('#586078', x - 2, Math.max(0, y - 3), 5, 4); };
    const eared = (f, w, h, g) => { const [x, y] = top(g, w, h), Y0 = Math.max(0, y - 5); for (const s of [-1, 1]) { const a = x + s * 7; f('#140c14', a - 3, Y0, 7, 8); f('#d8b070', a - 2, Y0 + 2, 5, 6); f('#140c14', a - 3, Y0, s > 0 ? 2 : 0, 2); f('#f0909a', a - 1, Y0 + 4, 2, 3); } };
    const wood = SPR.palcheok || SPR.jang, snake = SPR.yeongno;
    if (!SPR.mulgoe) SPR.mulgoe = { ...deco(dyed(SPR.sammokgu, 'rgba(38,92,88,0.62)'), shaggy), placeholder: true };
    if (!SPR.eocheo) SPR.eocheo = { ...deco(dyed(wood, 'rgba(82,78,98,0.74)'), tiled), placeholder: true };
    if (!SPR.myodusa) SPR.myodusa = { ...deco(dyed(snake, 'rgba(70,130,120,0.4)'), eared), placeholder: true };
  };
})();
