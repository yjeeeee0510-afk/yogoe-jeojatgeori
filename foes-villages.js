// PROTOTYPE - NOT FOR PRODUCTION
// 마을마다 어울리는 새 요괴의 버릇 (NEW-YOKAI-001). 설피마을: 용갈이(얼음 밑을 달려 금을 낸다), 매구(여우 구슬을 던졌다 받는다). 도깨비 장: 손각시(몽달귀와 홍실로 이어지면 함께 세진다), 빗자루 도깨비(쓸어 내고 빗자루로 숨는다).
// 바람섬: 새 떼(흩어졌다 모여 덮친다), 삼두구미(머리 셋이 차례로 문다). 장승골: 동자삼(달아나 땅에 숨는다), 두두리(세 번 두드린다). 소금나루: 손돌바람(찬바람으로 밀어낸다), 신기루 조개(가짜를 둘 만든다).
// 수치는 config.js 「새 요괴」 묶음. foes-baram.js와 같은 자리에서 불린다: brain(움직임)·onHit(맞을 때)·land(큰 공격이 닿을 때)·look(그리기).
// 땅의 도움 없이도 통하게 만들어 도깨비 굴과 끝없는 굴에 나와도 그대로 움직인다. 그림은 임시(VILLAGE_SPR)
(() => {
  const daze = (e, sec, say) => { e.stun = sec; e.open = true; e.tele = null; state.tele = state.tele.filter(t => t.src !== e); pop(e.x, e.y - 120, say, UI.gold, 22); burst(e.x, e.y - 40, '#ffe9a0', 16, 200); sfx.broke(); };
  const weak = e => e.open && e.stun > 0 ? tune.foe_open : 1; // 빈틈을 드러낸 동안 더 아프다
  const tell = (k, say, col) => { state.foeSay = state.foeSay || {}; if (state.foeSay[k]) return; state.foeSay[k] = true; toast(say, col, 3.5); }; // 처음 만났을 때 한 번만 알려 준다
  const px3 = v => Math.round(v / 3) * 3, dot = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(px3(x), px3(y), w, h); };
  const hurt = (e, f, mult) => { const h = f.hp; hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, mult); return f.hp < h; };
  const label = e => { bar(e.x - 34, e.y + 8, 68, 7, e.hp / e.hpMax, e.ghost / e.hpMax, UI.ehp); nameTag(e.bounty ? `수배 ${e.bounty} Lv${e.lv}` : `${e.leader ? '우두머리 ' : ''}${Y[e.kind].name} Lv${e.lv}`, e.x, e.y + 29, e.leader ? '#ffb0a0' : UI.text, 12); };

  // ---- 용갈이: 얼음 밑으로 들어가 곧게 금을 긋고, 금이 간 줄이 한꺼번에 솟는다. 사냥꾼이 비키면 제 머리가 얼음에 걸린다
  const yonggari = {
    brain(e) { e.open = false; return false; },
    onHit(e) { if (e.tele) { if (!(state.t - e.underSay < 0.7)) { e.underSay = state.t; pop(e.x, e.y - 60, '얼음 밑', '#b8d8f0', 16); } return 0; } return weak(e); },
    land(e, tl) {
      for (let i = 0; i < tl.len; i += 12) { if (blocked(e.x + tl.dx * 12, e.y + tl.dy * 12, 16, 'enemy')) break; e.x += tl.dx * 12; e.y += tl.dy * 12; }
      state.shake = 6; sfx.hit(); for (let i = 40; i < tl.len; i += 70) burst(tl.x + tl.dx * i, tl.y + tl.dy * i - 10, '#dff2ff', 7, 220);
      let got = false; for (const f of friends()) if (inTele(tl, f) && hurt(e, f, tl.mult) && f === state.p) got = true;
      if (!got) daze(e, tune.yong_stun, '머리가 걸렸다!'); return true;
    },
    look(e, t) {
      if (e.st === 'seal') return false;
      if (e.open && e.stun > 0) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; dot('#5f82a4', e.x + Math.cos(a) * 42 - 9, e.y + Math.sin(a) * 15 - 6, 21, 12); dot('#eef8ff', e.x + Math.cos(a) * 42 - 6, e.y + Math.sin(a) * 15 - 6, 15, 6); } return false; } // 깨진 얼음에 낀 목
      const tl = e.tele; if (!tl) return false; tell('yong', '얼음 밑에서 금이 간다 · 금이 뻗는 줄에서 옆으로 비키세요', '#bfe4ff');
      const k = Math.min(1, tl.t / tl.dur * 1.25), ice = !!REGION.ice && !state.dun && REGION.ice(e.x / TS, e.y / TS), [lo, hi] = ice ? ['#3f6f9c', '#f4fbff'] : ['#3a2c24', '#c8b498'];
      for (let d = 0, i = 0; d < tl.len * k; d += 9, i++) { const o = ((i * 7) % 5 - 2) * 4, x = tl.x + tl.dx * d - tl.dy * o, y = tl.y + tl.dy * d + tl.dx * o; dot(lo, x - 4, y - 3, 9, 9); dot(hi, x - 4, y - 6, 9, 3); if (i % 4 === 1) { const s = i % 8 < 4 ? 1 : -1; for (let j = 1; j < 4; j++) dot(lo, x - tl.dy * j * 9 * s, y + tl.dx * j * 9 * s, 6, 3); } }
      const x = tl.x + tl.dx * tl.len * k, y = tl.y + tl.dy * tl.len * k, b = Math.floor(t * 12) % 2 * 3; dot(lo, x - 33, y - 12, 66, 21); dot(hi, x - 27, y - 18 - b, 54, 9); dot('#8cc4e4', x - 21, y - 12 - b, 42, 9); dot('#ffe28a', x - 12, y - 12 - b, 6, 6); dot('#ffe28a', x + 9, y - 12 - b, 6, 6);
      label(e); return true;
    },
  };

  // ---- 매구: 여우 구슬을 곧게 던지고, 구슬은 되돌아온다. 돌아오는 구슬을 사냥꾼이 치면 떨어지고 매구는 힘을 잃는다
  const mouth = e => A.SPR.maegu.mot ? [e.x + (e.face || 1) * 58, e.y - 72] : [e.x + (e.face || 1) * 44, e.y - 58];
  const maegu = {
    brain(e, dt) {
      e.open = false; const B = e.bead; if (!B) return false; const p = state.p; B.t += dt; e.face = B.x > e.x ? 1 : -1;
      if (B.k === 'out') { B.x += B.dx * tune.bead_out * dt; B.y += B.dy * tune.bead_out * dt; if (B.t * tune.bead_out >= B.len || !walk0(B.x, B.y)) { B.k = 'hang'; B.t = 0; } }
      else if (B.k === 'hang') { if (B.t > tune.bead_hang) { B.k = 'back'; B.t = 0; B.hit = []; sfx.warn(); } }
      else {
        const d = Math.hypot(e.x - B.x, e.y - B.y) || 1, s = Math.min(d, tune.bead_back * dt); B.x += (e.x - B.x) / d * s; B.y += (e.y - B.y) / d * s;
        const shot = state.shots.find(q => q.side === 'p' && q.k !== 'seal' && q.life > 0 && Math.hypot(q.x - B.x, q.y - (B.y - 34)) < q.r + tune.bead_r);
        if (!p.dead && (shot || p.act > 0 && dist(p, B) < tune.bead_reach)) { if (shot) shot.life = 0; e.bead = null; burst(B.x, B.y - 34, '#9ad0ff', 24, 260); state.hitstop = Math.max(state.hitstop || 0, tune.hitstop_crit); daze(e, tune.bead_stun, '구슬을 놓쳤다!'); return true; }
        if (d < 24) { e.bead = null; e.act = 0.25; e.hp = Math.min(e.hpMax, e.hp + Math.round(e.hpMax * tune.bead_heal)); pop(e.x, e.y - 110, '꿀꺽', '#9ad0ff', 18); sfx.ok(); return true; }
      }
      if (B.k !== 'hang') for (const f of friends()) if (!B.hit.includes(f) && Math.hypot(f.x - B.x, (f.y - B.y) * 1.25) < tune.bead_r + 12) { B.hit.push(f); hurt(e, f, B.k === 'out' ? B.mult : B.mult * tune.bead_back_mult); }
      return true;
    },
    onHit: weak,
    land(e, tl) { e.bead = { k: 'out', x: e.x + tl.dx * 30, y: e.y + tl.dy * 30, dx: tl.dx, dy: tl.dy, len: tl.len - 30, mult: tl.mult, t: 0, hit: [] }; sfx.fire(); tell('maegu', '매구가 여우 구슬을 던졌다 · 돌아오는 구슬을 쳐서 떨어뜨리세요', '#bfe0ff'); return true; },
    look(e, t) {
      if (e.st === 'seal') { e.bead = null; return false; }
      const B = e.bead, [mx, my] = mouth(e);
      if (!B) { if (e.open && e.stun > 0) orb(e.x + (e.face || 1) * 62, e.y + 6, t, 0.7, false); else if (e.tele) orb(mx, my, t, 0.8 + e.tele.t / e.tele.dur * 0.7, false); return false; }
      shadowAt(B.x, B.y, 30); orb(B.x, B.y - 34, t, 1.25, B.k === 'back'); return false;
    },
  };
  const walk0 = (x, y) => { const c = tileAt(x, y); return !(c === 9 || c === 5 || c === 6 || c >= 18); }; // 바위와 벽에 닿으면 구슬이 멈춘다
  const orb = (x, y, t, s, hot) => { // 여우 구슬. hot: 지금 치면 떨어진다는 금빛 테
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; const g = 90 * s; ctx.drawImage(glowSpr(90, 170, 255), x - g / 2, y - g / 2, g, g); ctx.restore();
    const r = Math.round(12 * s / 3) * 3, X = px3(x), Y0 = px3(y), disc = (c, q) => { ctx.fillStyle = c; for (let j = -q; j < q; j += 3) { const w = Math.round(Math.sqrt(q * q - (j + 1.5) * (j + 1.5)) / 3) * 3; ctx.fillRect(X - w, Y0 + j, w * 2, 3); } };
    if (hot && Math.floor(t * 10) % 3) disc('#ffd860', r + 9); disc(INK, r + 3); disc('#3f7ce0', r); disc('#8cc8ff', Math.max(3, r - 3)); ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 6, Y0 - 6, 6, 6);
  };

  // ---- 손각시: 몽달귀 곁에 있으면 홍실로 이어져 둘 다 세진다. 뛰어서 꾀거나 밀쳐 떼어 놓으면 실이 끊기고 멍해진다
  const tie = (e, on) => { if (!!e.pair === on) return; e.pair = on; e.atk *= on ? tune.pair_atk : 1 / tune.pair_atk; };
  const mates = (e, k) => state.enemies.filter(o => o !== e && o.kind === k && !o.dead && o.st !== 'seal' && !(o.stun > 0 && k === 'songaksi'));
  const songaksi = {
    brain(e, dt) {
      e.open = false; e.lone = Math.max(0, (e.lone || 0) - dt); const m = e.mate;
      if (m && (m.dead || m.st === 'seal')) { e.mate = null; tie(e, false); pop(e.x, e.y - 120, '흑…', '#ffb0b8', 18); }
      else if (m && dist(e, m) > tune.pair_cut) { e.mate = null; tie(e, false); e.lone = tune.pair_lone; daze(e, tune.pair_stun, '홍실이 끊겼다!'); return true; }
      else if (!m && !e.lone && e.target) { const o = mates(e, 'mongdal').find(o => dist(e, o) < tune.pair_near && !mates(o, 'songaksi').some(s => s !== e && s.mate === o)); if (o) { e.mate = o; tie(e, true); if (!o.target) o.target = e.target; pop((e.x + o.x) / 2, e.y - 130, '홍실', '#ff8a9a', 20); sfx.warn(); tell('pair', '손각시와 몽달귀가 홍실로 이어져 세졌다 · 뛰어서 둘을 떼어 놓으세요', '#ffb0b8'); } }
      return false;
    },
    onHit: e => e.pair ? tune.pair_guard : weak(e),
    look(e, t) { const m = e.mate; if (!m || m.dead) return false; const n = Math.max(4, Math.round(dist(e, m) / 9)); for (let i = 0; i <= n; i++) { const k = i / n, x = e.x + (m.x - e.x) * k, y = e.y + (m.y - e.y) * k - 44 + Math.sin(k * Math.PI) * 20 + Math.sin(t * 6 + i) * 2; dot(INK, x - 4, y - 3, 9, 9); dot(i % 3 ? '#e8384a' : '#ff9aa4', x - 1, y, 6, 3); } return false; },
  };
  const mongdal = { brain(e) { tie(e, mates(e, 'songaksi').some(s => s.mate === e)); return false; }, onHit: e => e.pair ? tune.pair_guard : 1 }; // region-dokjang.js의 몽달귀에 붙인다

  // ---- 빗자루 도깨비: 크게 쓸어 밀쳐 낸다. 두 번 쓸면 지쳐서 헌 빗자루 셋 사이에 숨는다. 혼자 움찔거리는 것이 진짜다
  const broom = (x, y, tilt) => { const X = px3(x), y0 = px3(y); shadowAt(x, y, 36); const f = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(X + a + Math.round(tilt * (b + h) / -30) * 3, y0 + b, w, h); }; for (let i = 0; i < 6; i++) f(INK, -6, -87 + i * 9, 12, 9); for (let i = 0; i < 6; i++) f('#a87840', -3, -87 + i * 9, 6, 9); f(INK, -15, -39, 30, 12); f('#c8402c', -12, -36, 24, 6); f(INK, -24, -30, 48, 33); f('#d8a850', -21, -27, 42, 27); for (let i = 0; i < 5; i++) f(i % 2 ? '#a87830' : '#f0cc78', -18 + i * 9, -24, 3, 24); };
  const bitjaru = {
    brain(e, dt) {
      e.open = false; const S = e.split;
      if (!S) { if ((e.sweeps || 0) < tune.broom_tired || !e.target) return false; e.sweeps = 0; const a = rng() * TAU, at = []; // 셋이 놓일 빈자리
        for (let i = 0; i < 12 && at.length < 3; i++) { const q = a + i * TAU / 3 + Math.floor(i / 3) * 0.5, r = tune.broom_r * (1 - Math.floor(i / 3) * 0.2), x = e.x + Math.cos(q) * r, y = e.y + Math.sin(q) * r * 0.75; if (!blocked(x, y, 16, 'enemy') && !at.some(o => Math.hypot(o[0] - x, o[1] - y) < 70)) at.push([x, y]); }
        if (!at.length) at.push([e.x, e.y]); e.split = { t: 0, at, gone: [] }; [e.x, e.y] = at[0]; for (const [x, y] of at) burst(x, y - 30, '#e8d8b0', 12, 180); pop(e.x, e.y - 110, '펑!', '#f0cc78', 22); sfx.broke(); tell('broom', '빗자루 도깨비가 숨었다 · 혼자 움찔거리는 빗자루를 치세요', '#f0cc78'); return true; }
      S.t += dt; const p = state.p; for (let i = 1; i < S.at.length; i++) if (!S.gone.includes(i) && p.act > 0 && Math.hypot(p.x - S.at[i][0], p.y - S.at[i][1]) < 70 && !(dist(p, e) < 80)) { S.gone.push(i); burst(S.at[i][0], S.at[i][1] - 30, '#c8a860', 16, 200); pop(S.at[i][0], S.at[i][1] - 90, '헌 빗자루', UI.dim, 18); }
      if (S.t >= tune.broom_hide) { e.split = null; e.hp = Math.min(e.hpMax, e.hp + Math.round(e.hpMax * tune.broom_heal)); e.heavyCd = 0; pop(e.x, e.y - 110, '히히, 못 찾겠지!', '#f0cc78', 20); burst(e.x, e.y - 30, '#e8d8b0', 14, 200); }
      return true;
    },
    onHit(e, att) { if (!e.split) return weak(e); if (att !== state.p) return 0; e.split = null; daze(e, tune.broom_stun, '들켰다!'); return tune.foe_open; },
    land(e, tl) { e.sweeps = (e.sweeps || 0) + 1; for (let i = 0; i < 14; i++) burst(tl.cx + (rng() - 0.5) * tl.r * 1.5, tl.cy + (rng() - 0.5) * tl.r, '#d8c8a0', 1, 200);
      state.shake = 5; sfx.wave(); for (const f of friends()) if (inTele(tl, f)) { if (f !== state.p || f.roll <= 0) { const d = dist(e, f) || 1; for (let s = 0; s < tune.broom_push; s += 12) move(f, (f.x - e.x) / d * 12, (f.y - e.y) / d * 12, 14, 'p'); } hurt(e, f, tl.mult); } return true; },
    look(e, t) { const S = e.split; if (!S || e.st === 'seal') return false; S.at.forEach(([x, y], i) => { if (S.gone.includes(i)) return; const w = !i && S.t % tune.broom_twitch < 0.35 ? (Math.floor(t * 22) % 2 ? 1 : -1) : 0; broom(x + w * 3, y, w); }); return true; },
  };

  // ---- 새 떼: 흩어져 있으면 거의 맞지 않는다. 한 덩어리로 모여 덮치는 동안과 내려앉은 잠깐이 칠 때다
  const BIRD = [ // 날개 위, 가운데, 아래. o 테두리 · b 몸 · w 날개 · y 부리 · r 눈
    ['..oo.......', '.owwo......', '.owwwo..oo.', 'oo.owwoobro', 'obooowbbbyy', '.obbbbbbo..', '..oooooo...'],
    ['...........', '...........', 'oo......oo.', 'obo.oooobro', '.obbbbbbbyy', '..owwwwbo..', '...ooooo...'],
    ['...........', '...........', 'oo......oo.', 'obooooobbro', '.obbbbbbbyy', '..oowwboo..', '...owwwo...', '...owwo....', '....oo.....']];
  const bird = (g, x, y, s, up, face, col = '#453652', hi = '#8c6a94') => { const C = { o: '#120c16', b: col, w: hi, y: '#f0b83c', r: '#ff5a3a' }; BIRD[up].forEach((r, j) => { for (let i = 0; i < 11; i++) if (C[r[i]]) { g.fillStyle = C[r[i]]; g.fillRect(x + (face > 0 ? i - 5 : 5 - i) * s, y + (j - 4) * s, s, s); } }); };
  const saette = {
    brain(e, dt) { e.open = false; e.gather = Math.max(0, (e.gather || 0) - dt); if (e.target) tell('birds', '흩어진 새 떼는 잘 맞지 않는다 · 모여서 덮칠 때 치세요', '#ffc0a0'); return e.gather > 0; },
    onHit(e) { if (e.tele || e.gather > 0 || e.stun > 0) return tune.foe_open; if (!e.aggro && !e.target) return 1; if (!(state.t - e.missSay < 0.8)) { e.missSay = state.t; pop(e.x, e.y - 100, '흩어졌다', UI.dim, 16); } return tune.birds_dodge; },
    land(e, tl) { e.gather = tune.birds_land; e.heavyCd = tune.birds_every; return false; },
    look(e, t) {
      if (e.st === 'seal') return false; const T = e.tele, k = T ? Math.min(1, T.t / T.dur * 1.6) : e.gather > 0 ? 1 : 0; e.tight = (e.tight || 0) + ((k || (e.stun > 0 ? 1 : 0)) - (e.tight || 0)) * 0.14; const R = 86 - e.tight * 62, n = e.leader ? 15 : 10, w = e.hurt > 0 && Math.floor(e.hurt * 24) % 2; shadowAt(e.x, e.y, 60 + R * 0.7);
      if (e.tight > 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; ctx.drawImage(glowSpr(255, 90, 60), e.x - 80, e.y - 120, 160, 130); ctx.restore(); }
      const N = A.SPR.saette; if (N.mot) { const loose = 1 - e.tight, m = e.leader ? 3 : 2, P = N.walks; // 새 그림: 흩어지면 두세 무리로 갈라져 돌고, 모이면 한 덩어리
        const one = (x, y, sp, face) => spr(sp, x, y, CPX * (e.leader && loose < 0.4 ? 1.5 : 1), face, w);
        if (loose < 0.4) one(e.x, e.y - 14 - Math.round(Math.sin(t * 4)) * 2, e.act > 0 ? N.acts[2] : T ? N.acts[T.t / T.dur < 0.5 ? 0 : 1] : N.acts[3], e.face || 1);
        else for (let i = 0; i < m; i++) { const a = i / m * TAU + t * 1.5; one(e.x + Math.cos(a) * R * 0.8, e.y - 14 + Math.sin(a) * R * 0.3, P[Math.floor(t * 9 + i * 2) % 4], -Math.sin(a) >= 0 ? 1 : -1); } }
      else for (let i = 0; i < n; i++) { const a = i * 2.4 + t * (1.5 + (i % 3) * 0.5), r = R * (0.45 + (i * 7 % 10) / 18), x = px3(e.x + Math.cos(a) * r), y = px3(e.y - 52 + Math.sin(a) * r * 0.55 - (i % 4) * 5); bird(ctx, x, y, 3, Math.floor(t * 11 + i) % 3, -Math.sin(a) >= 0 ? 1 : -1, w ? '#ffffff' : i % 3 ? '#453652' : '#6a3444', w ? '#ffffff' : i % 3 ? '#8c6a94' : '#b8606a'); }
      if (e.hp < e.hpMax || e.target || e.leader) label(e); if (e.hp / e.hpMax <= tune.seal_hint && !e.tele) seal(e.x, e.y - 150, 27, '봉', '#c89a20'); return true;
    },
  };

  // ---- 삼두구미: 머리 셋이 세 방향을 차례로 문다. 이미 물고 쉬는 머리 쪽은 비어 있다
  const HEADS = ['첫째 머리', '둘째 머리', '셋째 머리'];
  const samdu = {
    brain(e, dt) {
      e.open = false; const C = e.chain; if (!C) return false; C.t += dt; if (C.t < tune.heads_gap) return true;
      const a = C.a + C.n * C.v * TAU / 3, h = Y.samdu.heavy, dx = Math.cos(a), dy = Math.sin(a), tl = { src: e, shape: 'front', name: HEADS[C.n], t: 0, dur: tune.telegraph_time * tune.heads_fast, mult: h.mult, x: e.x, y: e.y, dx, dy, cx: e.x + dx * h.r * 0.55, cy: e.y + dy * h.r * 0.55, r: h.r * 0.7 };
      e.face = dx > 0 ? 1 : -1; e.tele = tl; state.tele.push(tl); sfx.warn(); return true;
    },
    land(e, tl) { if (!e.chain) { e.chain = { a: Math.atan2(tl.dy, tl.dx), n: 0, v: rng() < 0.5 ? 1 : -1, t: 0 }; tell('heads', '머리 셋이 차례로 문다 · 이미 문 머리 쪽으로 돌아가 치세요', '#c8f0a0'); } const C = e.chain; C.n++; C.t = 0; if (C.n >= 3) { e.chain = null; daze(e, tune.heads_stun, '헉헉…'); } return false; },
    onHit(e, att) { const C = e.chain; if (!C || !att) return weak(e); const b = Math.atan2(att.y - e.y, att.x - e.x); for (let i = 0; i < C.n; i++) { const d = b - (C.a + i * C.v * TAU / 3); if (Math.cos(d) > 0.5) { if (att === state.p && !(state.t - e.restSay < 0.8)) { e.restSay = state.t; pop(e.x, e.y - 130, '빈틈!', UI.gold, 20); } return tune.foe_open; } } return 1; },
    look(e, t) { const C = e.chain; if (!C || e.st === 'seal') return false; for (let i = 0; i < 3; i++) { const a = C.a + i * C.v * TAU / 3, x = e.x + Math.cos(a) * 78, y = e.y + Math.sin(a) * 58, done = i < C.n; dot(INK, x - 18, y - 9, 36, 21); dot(done ? '#4a5a4a' : '#d83a2a', x - 15, y - 6, 30, 15); for (let j = 0; j < 3; j++) dot(done ? '#7a8a7a' : '#fff4e0', x - 12 + j * 9, y - 6 + (done ? 6 : 0), 6, done ? 3 : 9); } return false; },
  };

  // ---- 동자삼: 다치면 달아나 땅에 숨고 잎만 내민다. 흔들리는 잎을 치면 쑥 뽑혀 나온다
  const dongja = {
    brain(e, dt) {
      e.open = false; const R = e.root, p = state.p; e.rootCd = Math.max(0, (e.rootCd || 0) - dt);
      if (!R) { if (!e.target || e.rootCd > 0 || e.hp >= e.hpMax || dist(e, p) > 260) return false; e.root = { k: 'run', t: 0 }; pop(e.x, e.y - 90, '으앙!', '#c8f0a0', 20); return true; }
      R.t += dt; if (R.k === 'run') { const a = Math.atan2(e.y - p.y, e.x - p.x), s = Y.dongja.speed * tune.root_run * dt; e.walk += dt * 12;
        for (const o of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9]) { const x = Math.cos(a + o) * s, y = Math.sin(a + o) * s; if (!blocked(e.x + x * 5, e.y + y * 5, 16, 'enemy')) { e.x += x; e.y += y; e.face = x > 0 ? 1 : -1; break; } }
        if (R.t >= tune.root_time) { R.k = 'hide'; R.t = 0; burst(e.x, e.y - 6, '#8a6a44', 16, 200); sfx.wave(); tell('root', '동자삼이 땅에 숨었다 · 흔들리는 잎을 쳐서 뽑으세요', '#c8f0a0'); } return true; }
      if (R.t >= tune.root_hide) { e.root = null; e.rootCd = tune.root_every; e.hp = Math.min(e.hpMax, e.hp + Math.round(e.hpMax * tune.root_heal)); e.heavyCd = 0; burst(e.x, e.y - 10, '#8a6a44', 16, 220); pop(e.x, e.y - 90, '쑥!', '#c8f0a0', 20); }
      return true;
    },
    onHit(e, att) { const R = e.root; if (!R) return weak(e); if (R.k === 'run') return 1; if (att !== state.p) return 0; e.root = null; e.rootCd = tune.root_every; burst(e.x, e.y - 10, '#8a6a44', 20, 240); daze(e, tune.root_stun, '뽑혔다!'); return tune.foe_open; },
    look(e, t) { const R = e.root; if (!R || R.k !== 'hide' || e.st === 'seal') return false; const w = Math.round(Math.sin(t * 14) * (Math.sin(t * 3) > 0 ? 1.4 : 0.2)) * 3, x = e.x, y = e.y; shadowAt(x, y, 34);
      dot(INK, x - 27, y - 9, 54, 15); dot('#7a5a38', x - 24, y - 9, 48, 12); dot('#a88050', x - 15, y - 12, 30, 6); dot(INK, x - 3, y - 33, 9, 24); dot('#6a9a3a', x, y - 33, 3, 24);
      for (const [a, b, c] of [[-21, -42, 21], [3, -42, 21], [-9, -54, 21]]) { dot(INK, x + a - 3 + w, y + b - 3, c + 6, 15); dot('#5aa03c', x + a + w, y + b, c, 9); dot('#a4dc64', x + a + 3 + w, y + b, c - 9, 3); } dot('#e8402c', x + w, y - 36, 6, 6); return true; },
  };

  // ---- 두두리: 방망이로 세 번 두드린다. 마지막 큰 한 방을 비키면 방망이가 땅에 박힌다
  const KNOCK = ['첫 번째 방망이', '두 번째 방망이', '마지막 방망이'];
  const duduri = {
    brain(e, dt) {
      e.open = false; const K = e.knock; if (!K) return false; K.t += dt; if (K.t < tune.knock_gap) return true; const tg = e.target || state.p, h = Y.duduri.heavy, last = K.n === 2, d = dist(e, tg) || 1, k = Math.min(1, tune.knock_reach / d), tl = { src: e, shape: 'leap', name: KNOCK[K.n], t: 0, dur: tune.telegraph_time * (last ? 1.1 : tune.knock_fast), mult: h.mult * (last ? 1.5 : 1), x: e.x, y: e.y, dx: 1, dy: 0, cx: e.x + (tg.x - e.x) * k, cy: e.y + (tg.y - e.y) * k, r: h.r * (last ? 1.5 : 1) };
      e.face = tg.x > e.x ? 1 : -1; e.tele = tl; state.tele.push(tl); sfx.warn(); return true;
    },
    onHit: weak,
    land(e, tl) {
      const K = e.knock = e.knock || { n: 0, t: 0 }; tell('knock', '두두리가 세 번 두드린다 · 마지막 큰 방망이를 비키세요', '#ffc080'); K.n++; K.t = 0; state.shake = K.n > 2 ? 9 : 5; sfx.hit(); burst(tl.cx, tl.cy - 6, '#ffb060', K.n > 2 ? 26 : 12, 240); let got = false; for (const f of friends()) if (inTele(tl, f) && hurt(e, f, tl.mult) && f === state.p) got = true;
      const d = Math.hypot(tl.cx - e.x, tl.cy - e.y) || 1; for (let i = 0; i < d - 70; i += 12) move(e, (tl.cx - e.x) / d * 12, (tl.cy - e.y) / d * 12, 16, 'enemy');
      if (K.n > 2) { e.knock = null; e.heavyCd = 5 + rng() * 2; if (!got) { e.stick = { x: tl.cx, y: tl.cy }; daze(e, tune.knock_stun, '방망이가 박혔다!'); } } return true;
    },
    look(e, t) { if (!(e.open && e.stun > 0) || !e.stick || e.st === 'seal') return false; const { x, y } = e.stick; dot(INK, x - 30, y - 6, 60, 15); dot('#5a4028', x - 27, y - 6, 54, 9); dot(INK, x - 12, y - 45, 27, 42); dot('#8a4a24', x - 9, y - 42, 21, 39); dot('#d88a40', x - 6, y - 39, 6, 33); dot('#ffd070', x + 3, y - 30, 6, 6); return false; },
  };

  // ---- 손돌바람: 찬바람을 넓게 불어 사냥꾼을 밀어낸다. 바위 뒤에 서거나 비키면 헛바람을 불고 숨이 찬다
  const sondol = {
    brain(e) { e.open = false; return false; },
    onHit: weak,
    land(e, tl) {
      state.shake = 4; sfx.wave(); let got = false; for (const f of friends()) if (inTele(tl, f)) { if (behindRock(e, f)) { pop(f.x, f.y - 90, '바위가 바람을 막았다', '#bfe8e0', 16); continue; } if (f === state.p && f.roll > 0) continue;
        if (f === state.p) got = true; for (let s = 0; s < tune.gale_push; s += 12) move(f, tl.dx * 12, tl.dy * 12, 14, 'p'); hurt(e, f, tl.mult); }
      for (let i = 30; i < tl.len; i += 40) burst(tl.x + tl.dx * i, tl.y + tl.dy * i - 20, '#d8f4ee', 4, 260); if (!got) daze(e, tune.gale_stun, '숨이 찼다!'); return true;
    },
    look(e, t) { const tl = e.tele; if (!tl || e.st === 'seal') return false; tell('gale', '손돌바람이 숨을 들이쉰다 · 옆으로 비키거나 바위 뒤에 서세요', '#bfe8e0'); const k = tl.t / tl.dur; for (let i = 0; i < 16; i++) { const d = tl.len * (1 - (t * 1.6 + i * 0.37) % 1), o = ((i * 7) % 11 - 5) / 5 * tl.w * 0.42, x = tl.x + tl.dx * d - tl.dy * o, y = tl.y + tl.dy * d + tl.dx * o - 14, l = 12 + k * 24; for (let j = 0; j < l; j += 6) dot(j ? '#bfe8e0' : '#ffffff', x + tl.dx * j, y + tl.dy * j, 6, 3); } return false; }, // 빨려 드는 바람
  };

  // ---- 신기루 조개: 껍데기를 닫으면 덜 아프다. 두 번 쏘면 가짜 둘을 만든다. 거품이 나는 것이 진짜고, 입을 벌릴 때 치면 힘을 잃는다
  const gape = e => !!e.tele || (e.mirage ? e.mirage.t % tune.clam_every > tune.clam_every - tune.clam_open : false);
  const clam = (x, y, open, g, s = 3) => {
    const f = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a * s, y + b * s, w * s, h * s); }, K = '#120c16', UP = [4, 8, 11, 13, 14, 15, 16, 17, 17, 18, 18, 17], LO = [17, 17, 16, 14, 11, 7], o = open ? 7 : 0; // 부채 모양 위 껍데기, 얕은 아래 껍데기
    const half = (W, y0) => { W.forEach((w, r) => f(K, -w - 1, y0 + r - 1, w * 2 + 2, 3)); W.forEach((w, r) => { for (let q = -w; q < w; q++) { const k = Math.abs(Math.round((q + 0.5) / w * 5 * 2)) % 2, top = W === UP; f(k ? '#5f70a8' : r < 3 && top ? '#eef4ff' : top ? r > 9 ? '#8494c8' : '#a9bae6' : '#c8b4dc', q, y0 + r, 1, 1); } }); };
    half(LO, -7); if (open) { f(K, -16, -16, 32, 10); f('#7a3a5a', -15, -15, 30, 8); f('#e890a8', -13, -10, 26, 4); f('#fff0c0', -4, -14, 9, 6); f('#ffffff', -3, -15, 7, 8); f('#ffe0a0', 1, -10, 3, 2); } half(UP, -19 - o); for (const q of [-9, 6]) { f(K, q - 1, -12 - o, 5, 4); f('#ff5a4a', q, -11 - o, 3, 2); }
  };
  const singiru = {
    brain(e, dt) {
      e.open = false; const M = e.mirage;
      if (!M) { if ((e.jets || 0) < tune.clam_jets || !e.target) return false; e.jets = 0; const at = [[e.x, e.y]], a = rng() * TAU; for (let i = 0; i < 12 && at.length < 3; i++) { const q = a + i * 2.1, r = 150 - i * 5, x = e.x + Math.cos(q) * r, y = e.y + Math.sin(q) * r * 0.7; if (!blocked(x, y, 20, 'enemy') && !at.some(o => Math.hypot(o[0] - x, o[1] - y) < 95)) at.push([x, y]); }
        const i = Math.floor(rng() * at.length); [at[0], at[i]] = [at[i], at[0]]; [e.x, e.y] = at[0]; e.mirage = { t: 0, at, gone: [], cd: 1 }; for (const [x, y] of at) burst(x, y - 24, '#d8e8ff', 14, 180); pop(e.x, e.y - 100, '신기루', '#d8e8ff', 20); tell('clam', '신기루 조개가 가짜를 만들었다 · 거품 나는 조개가 입을 벌릴 때 치세요', '#d8e8ff'); return true; }
      M.t += dt; M.cd -= dt; const p = state.p; for (let i = 1; i < M.at.length; i++) if (!M.gone.includes(i) && p.act > 0 && Math.hypot(p.x - M.at[i][0], p.y - M.at[i][1]) < 74 && !(dist(p, e) < 80)) { M.gone.push(i); burst(M.at[i][0], M.at[i][1] - 24, '#d8e8ff', 18, 200); pop(M.at[i][0], M.at[i][1] - 80, '신기루였다', UI.dim, 18); }
      if (M.cd <= 0) { M.cd = tune.clam_shot; M.at.forEach(([x, y], i) => { if (M.gone.includes(i)) return; const d = Math.hypot(p.x - x, p.y - y) || 1; if (d < 420) state.shots.push({ k: 'bubble', side: 'e', x, y: y - 24, vx: (p.x - x) / d * 210, vy: (p.y - y) / d * 210, life: 1.8, r: 14, atk: i ? 1 : e.atk * tune.enemy_atk_mult * 0.7, type: e.type }); }); }
      if (M.t >= tune.clam_time) { e.mirage = null; e.heavyCd = 0; for (const [x, y] of M.at) burst(x, y - 24, '#d8e8ff', 10, 160); } return true;
    },
    onHit(e, att) { if (e.stun > 0) return weak(e); if (!gape(e)) { if (!(state.t - e.shutSay < 0.8)) { e.shutSay = state.t; pop(e.x, e.y - 90, '껍데기', UI.dim, 16); } return tune.clam_shut; } if (e.mirage && att === state.p) { const M = e.mirage; e.mirage = null; for (const [x, y] of M.at.slice(1)) burst(x, y - 24, '#d8e8ff', 10, 160); daze(e, tune.clam_stun, '진주를 놓쳤다!'); } return tune.foe_open; },
    land(e) { e.jets = (e.jets || 0) + 1; return false; },
    look(e, t) { if (e.st === 'seal') return false; const N = A.SPR.singiru, M = e.mirage, w = e.hurt > 0 && Math.floor(e.hurt * 24) % 2, one = (x, y, open, a) => { if (N.mot) { const o = i0 => { ctx.save(); ctx.globalAlpha *= a; shadowAt(x, y, N.foot * 1.7); spr(i0, x, y, e.leader ? 3 : CPX, e.face || 1, w); ctx.restore(); }; o(e.act > 0 && !M ? N.acts[2] : open ? N.acts[1] : walking(e) && !M ? N.walks[Math.floor(t * 6) % 4] : N.idles[Math.floor(t * 3) % 4]); return; } ctx.save(); ctx.globalAlpha *= a; shadowAt(x, y, 60); clam(px3(x), px3(y), open, ctx); ctx.restore(); };
      if (M) { M.at.forEach(([x, y], i) => { if (M.gone.includes(i)) return; one(x, y, gape(e), i ? 0.86 : 1); if (!i) for (let j = 0; j < 4; j++) { const q = (t * 0.8 + j / 4) % 1, bx = x + Math.sin(q * 9 + j * 2) * 12 + (j - 1.5) * 9, by = y - 50 - q * 60; dot('#e8f6ff', bx - 4, by - 4, 9, 9); dot('#8cc0e8', bx - 1, by - 1, 3, 3); } }); return true; }
      one(e.x, e.y + (w ? -3 : 0), gape(e) || e.stun > 0, 1); if (e.hp < e.hpMax || e.target || e.leader) label(e); if (e.hp / e.hpMax <= tune.seal_hint && !e.tele) seal(e.x, e.y - 110, 27, '봉', '#c89a20'); return true; },
  };

  window.VILLAGE_FOES = {
    jangseung: {
      YOKAI: {
        dongja: { name: '동자삼', type: '나무', hp: 135, atk: 14, speed: 112, range: 56, cd: 1.3, xp: 34, gold: 11, px: 3, basic: '뿌리 치기', heavy: { name: '뿌리 솟구치기', shape: 'ring', r: 110, mult: 1.5 }, ...dongja },
        duduri: { name: '두두리', type: '불', hp: 125, atk: 14, speed: 82, range: 66, cd: 1.6, xp: 24, gold: 9, px: 3, basic: '방망이질', heavy: { name: '첫 번째 방망이', shape: 'leap', r: 72, mult: 1.2 }, ...duduri },
      },
      EVOLVE: {
        dongja: { name: '천 년 동자삼', skill: '뿌리 묶기', shape: 'ring', r: 110, at: 'target', stun: true },
        duduri: { name: '대장간 두두리', skill: '세 번 두드리기', shape: 'ring', r: 95, at: 'target', mult: 1.35 },
      },
    },
    sogeum: {
      YOKAI: {
        sondol: { name: '손돌바람', type: '나무', hp: 90, atk: 12, speed: 92, range: 60, cd: 1.4, xp: 14, gold: 6, px: 3, basic: '찬 손', heavy: { name: '손돌이추위', shape: 'line', len: 330, width: 120, mult: 1.2 }, ...sondol },
        singiru: { name: '신기루 조개', type: '물', hp: 150, atk: 18, speed: 46, range: 74, cd: 1.7, xp: 44, gold: 14, px: 3, basic: '껍데기 물기', heavy: { name: '진주 물줄기', shape: 'line', len: 300, width: 64, mult: 1.6 }, ...singiru },
      },
      EVOLVE: {
        sondol: { name: '사공 손돌', skill: '시월 찬바람', shape: 'ring', r: 140, at: 'self', stun: true },
        singiru: { name: '용궁 신기루 조개', skill: '신기루 물결', shape: 'pull', r: 170, at: 'self' },
      },
    },
    seolpi: {
      YOKAI: {
        yonggari: { name: '용갈이', type: '물', hp: 200, atk: 21, speed: 84, range: 62, cd: 1.6, xp: 47, gold: 16, px: 3, basic: '들이받기', heavy: { name: '얼음 가르기', shape: 'line', len: 380, width: 72, mult: 1.8 }, ...yonggari },
        maegu: { name: '매구', type: '불', hp: 195, atk: 21, speed: 108, range: 60, cd: 1.4, xp: 45, gold: 16, px: 3, basic: '물어뜯기', heavy: { name: '여우 구슬', shape: 'line', len: 330, width: 60, mult: 1.5 }, ...maegu },
      },
      EVOLVE: {
        yonggari: { name: '너른 못 용갈이', skill: '얼음 솟구치기', shape: 'ring', r: 130, at: 'target', stun: true },
        maegu: { name: '천 년 매구', skill: '구슬 부르기', shape: 'pull', r: 170, at: 'self' },
      },
    },
    dokjang: {
      mongdal,
      YOKAI: {
        songaksi: { name: '손각시', type: '물', hp: 285, atk: 21, speed: 116, range: 62, cd: 1.5, xp: 90, gold: 22, px: 3, basic: '긴 손톱', heavy: { name: '서글픈 울음', shape: 'ring', r: 125, mult: 1.5 }, ...songaksi },
        bitjaru: { name: '빗자루 도깨비', type: '나무', hp: 310, atk: 22, speed: 100, range: 66, cd: 1.5, xp: 94, gold: 23, px: 3, basic: '비질', heavy: { name: '크게 쓸기', shape: 'front', r: 165, mult: 1.5 }, ...bitjaru },
      },
      EVOLVE: {
        songaksi: { name: '새색시 손각시', skill: '홍실 묶기', shape: 'pull', r: 175, at: 'self' },
        bitjaru: { name: '대청 빗자루 도깨비', skill: '싹쓸이', shape: 'ring', r: 150, at: 'self', stun: true },
      },
    },
    baram: {
      YOKAI: {
        saette: { name: '새 떼', type: '불', hp: 300, atk: 24, speed: 122, range: 70, cd: 1.2, xp: 112, gold: 24, px: 3, basic: '쪼기', heavy: { name: '모여 덮치기', shape: 'leap', r: 98, mult: 1.6 }, ...saette },
        samdu: { name: '삼두구미', type: '나무', hp: 350, atk: 25, speed: 88, range: 70, cd: 1.7, xp: 112, gold: 26, px: 3, basic: '할퀴기', heavy: { name: '첫째 머리', shape: 'front', r: 175, mult: 1.35 }, ...samdu },
      },
      EVOLVE: {
        saette: { name: '까만 하늘 새 떼', skill: '한꺼번에 쪼기', shape: 'ring', r: 140, at: 'target', mult: 1.3 },
        samdu: { name: '아홉 꼬리 삼두구미', skill: '세 번 물기', shape: 'ring', r: 125, at: 'target', mult: 1.35 },
      },
    },
  };
  /** 임시 그림: 있는 요괴 그림을 자르고 물들인다. 새 그림이 ART.SPR에 먼저 들어와 있으면 쓰이지 않는다 */
  window.VILLAGE_SPR = SPR => {
    const each = (set, fn) => { const memo = new Map(), one = s => { if (!memo.has(s)) memo.set(s, fn(s)); return memo.get(s); }; return Object.fromEntries(['idle', 'idles', 'act', 'acts', 'walk'].filter(k => set[k]).map(k => [k, Array.isArray(set[k]) ? set[k].map(v => v && v.c ? one(v) : v) : one(set[k])])); };
    const paint = (s, w, h, put, tint, soft) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = !!soft; g.imageSmoothingQuality = 'high'; put(g, s); if (tint) { const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 128) d[i + 3] = 0; else { d[i + 3] = 255; const q = tint(d[i], d[i + 1], d[i + 2]); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } g.putImageData(im, 0, 0); } return { ...s, c, w, h }; };
    const lum = (r, g, b) => (r * 3 + g * 5 + b * 2) / 10, ramp = cols => v => { const k = Math.max(0, Math.min(1, v)) * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(k)), u = k - i; return cols[i].map((a, j) => Math.round(a + (cols[i + 1][j] - a) * u)); };
    if (!SPR.yonggari && SPR.imugi) { const ice = ramp([[14, 16, 38], [30, 62, 122], [58, 128, 190], [138, 206, 234], [240, 252, 255]]); // 이무기의 머리와 목만, 얼음빛으로
      SPR.yonggari = { ...each(SPR.imugi, s => { const w = Math.round(s.w * 0.8), H = Math.round(s.h * 0.8), h = Math.round(H * 0.82); return paint(s, w, h, (g, o) => g.drawImage(o.c, 0, 0, o.w, o.h, 0, 0, w, H), (r, g, b) => r > 170 && r > b * 1.25 ? [r, g, b] : ice(lum(r, g, b) / 215), true); }), placeholder: true }; }
    if (!SPR.maegu && SPR.sammokgu) { const fur = ramp([[24, 12, 18], [150, 62, 26], [232, 132, 52], [255, 214, 150], [255, 246, 226]]); // 삼목구를 여우 빛깔로, 꼬리 불은 푸르게
      SPR.maegu = { ...each(SPR.sammokgu, s => paint(s, s.w, s.h, (g, o) => g.drawImage(o.c, 0, 0), (r, g, b) => r > 190 && g > 70 && b < 110 ? [Math.round(b * 0.8 + 40), Math.min(255, g + 20), 255] : ice0(r, g, b) ? [r, g, b] : fur(lum(r, g, b) / 130))), placeholder: true }; }
    const some = fn => (r, g, b) => ice0(r, g, b) ? [r, g, b] : fn(r, g, b);
    if (!SPR.songaksi && SPR.water) { const red = ramp([[52, 10, 26], [150, 26, 48], [226, 70, 74], [255, 190, 170]]); // 물귀신의 물빛 옷을 다홍치마로, 발밑의 물은 지운다
      SPR.songaksi = { ...each(SPR.water, s => { const h = Math.round(s.h * 0.86); return paint(s, s.w, h, (g, o) => g.drawImage(o.c, 0, 0), some((r, g, b) => b > r * 1.18 && b > 60 ? red(lum(r, g, b) / 170) : [Math.min(255, r + 14), g, b])); }), float: 5, placeholder: true }; }
    if (!SPR.bitjaru && SPR.dokgak) { const straw = ramp([[58, 32, 18], [150, 98, 40], [220, 172, 82], [255, 232, 160]]); // 독각귀를 짚빛으로, 머리에 비 다발
      SPR.bitjaru = { ...each(SPR.dokgak, s => { const up = 16, o = paint(s, s.w, s.h + up, (g, q) => g.drawImage(q.c, 0, up), some((r, g, b) => g > r * 0.98 && g > b * 1.25 ? straw(lum(r, g, b) / 170) : [r, g, b])), g = o.c.getContext('2d'), x = Math.round(s.w * 0.48);
        for (let i = -4; i <= 4; i++) { const h = 24 - Math.abs(i) * 2, q = x + i * 4 + Math.round(i * 1.2); g.fillStyle = '#140c14'; g.fillRect(q - 2, up + 20 - h, 6, h); g.fillStyle = i % 2 ? '#d8a850' : '#f4d488'; g.fillRect(q - 1, up + 21 - h, 4, h - 2); } g.fillStyle = '#140c14'; g.fillRect(x - 15, up + 15, 32, 7); g.fillStyle = '#c8402c'; g.fillRect(x - 14, up + 16, 30, 5); return o; }), placeholder: true }; }
    if (!SPR.saette) { const flock = (n, R) => { const c = document.createElement('canvas'), w = 88, h = 70; c.width = w; c.height = h; const g = c.getContext('2d'); [[44, 22], [22, 34], [66, 36], [36, 48], [58, 54], [16, 56]].forEach(([x, y], i) => bird(g, Math.round(44 + (x - 44) * R), Math.round(38 + (y - 38) * R), 2, (i + n) % 3, 1, i % 3 ? '#453652' : '#6a3444', i % 3 ? '#8c6a94' : '#b8606a')); return { c, w, h }; }; // 검은 새 여섯
      const L = [0, 1, 2, 1].map(n => flock(n, 1)), D = [0, 1, 2, 0].map(n => flock(n, 0.6)); SPR.saette = { idle: L[0], idles: L, acts: D, act: D[1], walk: L[2], float: 6, placeholder: true }; }
    if (!SPR.samdu && SPR.jangsan) { const moss = ramp([[22, 26, 24], [54, 78, 52], [116, 142, 84], [206, 214, 150], [250, 246, 214]]); // 장산범을 이끼 빛깔로, 머리를 둘 더
      SPR.samdu = { ...each(SPR.jangsan, s => { const up = 24, d = s.c.getContext('2d').getImageData(0, 0, s.w, s.h).data; let ex = 0, ey = 0, n = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 99 && d[k] > 190 && d[k + 1] < 125 && d[k + 2] < 80) { ex += k / 4 % s.w; ey += Math.floor(k / 4 / s.w); n++; } ex = n ? Math.round(ex / n) : s.w * 0.7 | 0; ey = n ? Math.round(ey / n) : s.h * 0.45 | 0; // 붉은 눈으로 얼굴 자리를 찾는다
        return paint(s, s.w, s.h + up, (g, o) => { g.drawImage(o.c, 0, up); for (const [dx, dy] of [[-39, 3], [-19, -19]]) { const cx = ex + dx, cy = ey + up + dy, oval = r => { g.beginPath(); for (let y = -20 - r; y <= 18 + r; y++) { const w = Math.round((19 + r) * Math.sqrt(Math.max(0, 1 - (y / (20 + r)) ** 2))); g.rect(cx - w, cy + y, w * 2, 1); } }; g.fillStyle = '#120c16'; oval(1); g.fill(); g.save(); oval(0); g.clip(); g.fillStyle = '#8a92a0'; g.fillRect(0, 0, s.w, s.h + up); g.drawImage(o.c, dx, up + dy); g.restore(); } }, some((r, g, b) => r > 170 && r > b * 1.4 ? [r, g, b] : moss(lum(r, g, b) / 235))); }), placeholder: true }; }
    if (!SPR.duduri && SPR.club) { const iron = ramp([[28, 20, 28], [84, 66, 78], [150, 124, 126], [226, 200, 182]]); // 몽둥이 도깨비를 숯검정 빛깔로, 방망이는 달군 쇠빛으로
      SPR.duduri = { ...each(SPR.club, s => paint(s, s.w, s.h, (g, o) => g.drawImage(o.c, 0, 0), some((r, g, b) => r > g * 1.75 && r > b * 1.6 ? iron(lum(r, g, b) / 140) : r > b * 1.5 && g > b ? [Math.min(255, r * 1.3 + 30), Math.round(g * 0.95), Math.round(b * 0.5)] : [r, g, b]))), placeholder: true }; }
    if (!SPR.sondol && SPR.changgwi) { const gale = ramp([[16, 38, 48], [52, 116, 120], [140, 206, 190], [240, 255, 246]]); // 창귀를 찬바람 빛깔로
      SPR.sondol = { ...each(SPR.changgwi, s => paint(s, s.w, s.h, (g, o) => g.drawImage(o.c, 0, 0), some((r, g, b) => gale(lum(r, g, b) / 225)))), float: SPR.changgwi.float || 5, placeholder: true }; }
    if (!SPR.dongja) { const ROOT = ['......gg...gg.......', '.....gGGg.gGGg......', '..ggg.gGGgGGg.ggg...', '.gGGGgggGGGgggGGGg..', '..gggGGGgggGGGggg...', '......ggrRrgg.......', '........RrR.........', '.......oogoo........', '.....oobbbbboo......', '....obBBbbbbbbo.....', '...obBbbbbbbbbbo....', '...obbkkbbbkkbbo....', '...obbkwbbbkwbbo....', '...opbbbbkbbbbpo....', '....obbbkkkbbbo.....', '..oo.oobbbbboo.oo...', '.obbo.obBBbbo.obbo..', '..obbobbBbbbbobbo...', '...obbbbbdbbbbbo....', '....oobbdddbboo.....', '.....obbbdbbbo......', '.....obbbbbbbo......', '....obbbooobbbo.....', '...obbbo...obbbo....', '..obdbo.....obdbo...', '..obo.o.....o.obo...', '...o...........o....'], C = { g: '#1c3a1a', G: '#6cb444', r: '#8a1c1c', R: '#f04a34', o: '#1c1016', b: '#e8c088', B: '#fbe6b8', k: '#1c1016', w: '#ffffff', p: '#f09080', d: '#b88850' }; // 잎과 열매를 인 아이 뿌리
      const kid = (step, lift) => { const c = document.createElement('canvas'), z = 3; c.width = 20 * z + 6; c.height = 28 * z; const g = c.getContext('2d'); ROOT.forEach((r, j) => { for (let i = 0; i < 20; i++) if (C[r[i]]) { g.fillStyle = C[r[i]]; const dx = j < 7 ? step : 0, dy = j < 22 ? (step ? 1 : 0) - 0 : 0; let y = j + dy; if (lift && j > 14 && j < 19 && (i < 4 || i > 14)) y -= 4; g.fillRect((i + dx) * z + 1, y * z, z, z); } }); return { c, w: c.width, h: c.height }; }, L = [kid(0), kid(1), kid(0), kid(1)], D = [kid(0, 1), kid(1, 1), kid(1, 1), kid(0)]; SPR.dongja = { idle: L[0], idles: L, walk: L[1], act: D[1], acts: D, placeholder: true }; }
    if (!SPR.singiru) { const one = open => { const c = document.createElement('canvas'); c.width = 72; c.height = 58; clam(36, 56, open, c.getContext('2d'), 2); return { c, w: 72, h: 58 }; }, a = one(false), b = one(true); SPR.singiru = { idle: a, idles: [a, a, a, a], walk: a, act: b, acts: [b, b, b, a], placeholder: true }; }
    const done = new Set(), flash = s => { if (!s || !s.c || done.has(s)) return; done.add(s); const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; const g = c.getContext('2d'); g.drawImage(s.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); s.white = c; }; // 맞을 때 번쩍이는 흰 그림
    for (const V of Object.values(window.VILLAGE_FOES)) for (const k of Object.keys(V.YOKAI)) if (SPR[k] && SPR[k].placeholder) for (const v of Object.values(SPR[k])) (Array.isArray(v) ? v : [v]).forEach(flash);
  };
  const ice0 = (r, g, b) => r < 26 && g < 26 && b < 34; // 외곽선은 그대로
})();
