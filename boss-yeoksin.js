// PROTOTYPE - NOT FOR PRODUCTION
// 소금나루의 보스 역신: 바다를 건너온 병 귀신 (MAP-REGION-001, 소금나루 4단계). 그림은 yo17.js(iteration 122), 못 풀면 코드로 그린 옛 그림.
// 처용 설화: 처용이 춤으로 역신을 물러나게 한 뒤, 역신은 처용의 얼굴이 걸린 문에 들지 못한다.
// 싸움터의 문 넷에서 '확인'을 누르면 처용의 얼굴이 펼쳐져 독 안개가 걷히고 역신이 약해진다.
//   1단계 독 안개 · 2단계 가짜 셋(얼굴을 피하는 것이 진짜) · 3단계 밀물(싸움터가 좁아지고 빨라진다)
// index.html이 BOSSX.yeoksin의 start·update·hit·down과 그림 함수들을 부른다. state·tune 같은 것은 모두 index.html의 것이다.
(() => {
  const ZONE = '검은 바위 터', TOP0 = 144, TOP = () => MOTION.has('yeoksin') ? MOTION.set('yeoksin').tall * 2 : TOP0, D = () => REGION.BOSS, LAIR = () => REGION.LAIR;
  const gates = () => REGION.LAIR_GATES.map(([x, y], i) => ({ i, x: (x + 0.5) * TS, y: (y + 0.5) * TS }));
  const open = R => R && R.mask > 0;
  const waterY = R => { const L = LAIR(); return (L.y1 + 1 - (L.y1 + 1 - L.y0) * tune.yeok_tide_part * R.water) * TS; };
  const brush = (x, y, flip) => { x = Math.round(x / 3) * 3; y = Math.round(y / 3) * 3; return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + (flip ? -a - w : a), y + b, w, h); }; };

  const B = {
    zone: ZONE, music: 'raidWater', top: TOP0, get headTop() { return TOP(); }, sealH: 190,
    phases: ['', '역신이 넷으로 갈라진다! 문에서 처용의 얼굴을 펼쳐 진짜를 찾으세요', '바닷물이 밀려든다! 역신이 빨라진다'],
    canStart: () => REGION.id === 'sogeum' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), at = D().at, x = (at[0] + 0.5) * TS, y = (at[1] + 0.5) * TS;
      const f = { side: 'enemy', boss: true, kind: 'yeoksin', x, y, hp: tune.yeok_hp, hpMax: tune.yeok_hp, ghost: tune.yeok_hp, atk: tune.yeok_atk, def: 8, type: D().type,
        phase: 1, face: -1, hurt: 0, act: 0, t: 0, walk: 0, touch: 2.5, boil: 4, wind: 6, tele: null, target: null, retarget: 0, stun: 0, dead: false };
      state.raid = { boss: f, kind: 'yeoksin', bots: [tank, heal], t: 0, fog: 0, fogK: 0, fogCd: tune.yeok_fog_cd * 0.5, fogTick: 1, mask: 0, maskAt: -1, rest: [0, 0, 0, 0], fakes: [], split: 0, splitCd: 0, shotT: 0, water: 0, tideT: 0 };
      sfx.bossIntro(); state.shake = 8; toast('역신이 문을 두드린다! 나무 공격이 잘 들어요', UI.red, 4);
      addChat(tank.name, '독이 자욱하면 문으로 가서 처용 얼굴을 펼치세요!', UI.text); addChat(heal.name, '문은 한 번 쓰면 한참 쉬어요~', UI.text);
      events.push({ t: 'yeoksin_start' });
    },
    foes: R => R.fakes, // 가짜도 칠 수 있다
    phase(f, n) { const R = state.raid; if (n === 2) R.splitCd = 0; else { B.unsplit(R); R.tideT = 0; } },
    // 문에서 확인: 처용의 얼굴
    use() {
      const R = state.raid, p = state.p; if (!R || R.kind !== 'yeoksin' || R.boss.dead) return null; const g = gates().find(g => Math.hypot(p.x - g.x, p.y - g.y) < 95); if (!g) return null;
      if (R.rest[g.i] > 0) return { label: `문이 쉬는 중 (${Math.ceil(R.rest[g.i])}초)`, fn: () => toast('다른 문으로 가 보세요', UI.dim, 1.5) };
      return { label: '처용의 얼굴 펼치기', fn: () => { R.mask = tune.yeok_mask; R.maskAt = g.i; R.rest[g.i] = tune.yeok_rest; R.fog = 0; R.fogCd = tune.yeok_fog_cd; state.shake = 6; sfx.sealed(); burst(g.x, g.y - 90, '#ff8a7a', 34, 320);
        state.fx.push({ k: 'ring', x: g.x, y: g.y - 60, r: 420, col: [255, 150, 120], t: 0, life: 0.8 });
        toast(R.split > 0 ? '얼굴을 피해 돌아서는 것이 진짜 역신이다!' : '처용의 얼굴이다! 독이 걷히고 역신이 약해졌다', '#ffb0a0', 3); } };
    },
    // 맞을 때: 돌려주는 값은 피해 배율. 0이면 피해 없음
    hit(e, att) {
      const R = state.raid, f = R.boss;
      if (R.split > 0) { if (att !== state.p) return 0; if (e.fake) { B.pop(R, e); return 0; }
        B.unsplit(R); f.stun = tune.yeok_found; f.act = 0.5; sfx.strong(); state.shake = 10; pop(f.x, f.y - TOP() - 40, '진짜를 찾았다!', UI.gold, 28); }
      return (R.mask > 0 ? tune.yeok_weak : 1) * (f.stun > 0 ? tune.yeok_weak : 1);
    },
    pop(R, k) { k.hp = 0; k.dead = true; R.fakes = R.fakes.filter(x => x !== k); sfx.hit(); burst(k.x, k.y - 60, '#9ad08a', 24, 260); pop(k.x, k.y - TOP() - 20, '가짜!', UI.dim, 22);
      bossTele(R.boss, '터지는 병', 'burst', [{ shape: 'circle', cx: k.x, cy: k.y, r: 120 }], {}, 0.8); },
    unsplit(R) { for (const k of R.fakes) burst(k.x, k.y - 60, '#9ad08a', 10, 160); R.fakes = []; R.split = 0; R.splitCd = tune.yeok_split_cd; },
    split(R) {
      const f = R.boss, G = gates().map(g => ({ x: g.x, y: g.y + 78 })); for (let i = 3; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [G[i], G[j]] = [G[j], G[i]]; }
      burst(f.x, f.y - 60, '#9ad08a', 30, 320); sfx.wave(); f.x = G[0].x; f.y = G[0].y; f.stun = 0; R.split = tune.yeok_split; R.shotT = 1.5;
      R.fakes = G.slice(1).map(g => ({ side: 'enemy', boss: true, fake: true, kind: 'yeoksin', x: g.x, y: g.y, hp: 1, hpMax: 1, ghost: 1, atk: f.atk, def: 0, type: f.type, face: 1, hurt: 0, act: 0, t: rng() * 3, st: 'raid', dead: false }));
      for (const g of G) burst(g.x, g.y - 60, '#9ad08a', 14, 200); toast('역신이 넷! 처용의 얼굴을 피하는 것이 진짜다', '#c8f0b0', 3);
    },
    update(R, dt) {
      const f = R.boss, p = state.p, dec = k => { f[k] = Math.max(0, f[k] - dt); }; dec('hurt'); dec('act'); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      R.rest = R.rest.map(v => Math.max(0, v - dt)); if (R.mask > 0 && (R.mask -= dt) <= 0) { R.mask = 0; toast('처용의 얼굴이 접혔다', UI.dim, 1.5); }
      R.fogK += ((R.fog > 0 ? 1 : 0) - R.fogK) * Math.min(1, dt * 2.5);
      // 밀물: 3단계에서 물이 들었다 나갔다 한다
      if (f.phase >= 3) R.tideT += dt; const u = R.tideT % (tune.yeok_tide_in + tune.yeok_tide_out); R.water += ((f.phase >= 3 && u < tune.yeok_tide_in ? 1 : 0) - R.water) * Math.min(1, dt * 0.8);
      if (bossRoaring(f, dt)) return;
      // 독 안개: 문의 얼굴로 걷기 전에는 조금씩 아프다
      if (R.fog > 0) { R.fog -= dt; R.fogTick -= dt; if (R.fogTick <= 0) { R.fogTick = 1; for (const x of friends()) hurtFriend(x, f.atk, '물', tune.yeok_fog_mult); } }
      else if (!open(R) && !(R.split > 0) && (R.fogCd -= dt) <= 0) { R.fog = tune.yeok_fog; R.fogTick = 1; R.fogCd = tune.yeok_fog_cd; sfx.wave(); toast(`독 안개가 자욱하다! 문에서 ${KEYN()} ${keyN('키를', '버튼을')} 눌러 처용의 얼굴을 펼치세요`, '#c8f0b0', 3); }
      if (f.tele) { f.tele.t += dt; if (f.tele.t >= f.tele.dur) B.resolve(R); if (!(R.split > 0)) return; }
      if (R.split > 0) { B.splitUpdate(R, dt); return; }
      if (f.stun > 0) { f.stun -= dt; return; }
      if (f.phase === 2 && (R.splitCd -= dt) <= 0) { B.split(R); return; }
      f.retarget -= dt; if (f.retarget <= 0 || !f.target || f.target.hp <= 0 || f.target.dead || f.target.down) { f.retarget = 3; const tank = R.bots[0], fr = friends().filter(x => x !== tank); f.target = tank.hp > 0 && rng() < tune.tank_taunt ? tank : fr.length ? fr[Math.floor(rng() * fr.length)] : tank; }
      const tg = f.target; if (!tg) return; const fast = f.phase >= 3 ? tune.yeok_fast : 1, d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d; f.face = dx > 0 ? 1 : -1;
      if (d > 120) { const sp = 105 * fast * (open(R) ? 0.6 : 1) * dt; move(f, dx * sp, dy * sp, 24, 'yeoksin'); f.walk += dt * 6; }
      f.touch -= dt * fast; f.boil -= dt * fast; f.wind -= dt * fast; const cd = v => v * (0.85 + rng() * 0.3);
      if (f.wind <= 0) { f.wind = cd(tune.yeok_wind_cd); bossTele(f, '검은 바람', 'wind', [{ shape: 'line', x: f.x, y: f.y, dx, dy, len: 600, w: 120 }], { dx, dy }, 1.2); return; }
      if (f.boil <= 0) { f.boil = cd(tune.yeok_boil_cd); bossTele(f, '부스럼 뿌리기', 'boil', friends().slice(0, 5).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r: 82 })), {}, 1.15); return; }
      if (d < 210 && f.touch <= 0) { f.touch = cd(tune.yeok_touch_cd); bossTele(f, '병 옮기기', 'touch', [{ shape: 'front', cx: f.x + dx * 90, cy: f.y + dy * 70, r: 140 }], {}, 1.0); }
    },
    splitUpdate(R, dt) {
      const f = R.boss, p = state.p, all = [f, ...R.fakes], g = gates()[R.maskAt]; R.split -= dt; f.shy = open(R);
      for (const k of all) { k.t += k === f ? 0 : dt; k.hurt = Math.max(0, k.hurt - dt); const look = open(R) && g ? g : p; k.face = (look.x > k.x ? 1 : -1) * (k === f && open(R) ? -1 : 1); }
      R.shotT -= dt; if (R.shotT <= 0) { R.shotT = tune.yeok_shot_gap; const k = all[Math.floor(rng() * all.length)], d = dist(k, p) || 1; state.shots.push({ k: 'shade', side: 'e', x: k.x, y: k.y - 60, vx: (p.x - k.x) / d * 260, vy: (p.y - k.y) / d * 260, life: 2.6, r: 14, atk: f.atk * 0.6, type: '물' }); }
      if (R.split <= 0) { B.unsplit(R); toast('역신이 다시 하나로 모였다', UI.dim, 1.5); }
    },
    resolve(R) {
      const f = R.boss, T = f.tele, weak = open(R) ? tune.yeok_calm : 1; f.tele = null; state.tele = state.tele.filter(tl => !T.list.includes(tl)); f.act = 0.45; sfx.hit(); state.shake = Math.max(state.shake, 6); bossFx('yeoksin', T.kind, T.list);
      const mult = { touch: 1.8, boil: 1.4, wind: 1.6, burst: 1.3 }[T.kind] * weak; for (const x of friends()) if (T.list.some(tl => inTele(tl, x))) hurtFriend(x, f.atk, '물', mult);
      for (const tl of T.list) if (tl.shape === 'line') for (let i = 1; i < 8; i++) burst(tl.x + tl.dx * i * 75, tl.y + tl.dy * i * 75 - 20, '#6a7a8a', 5, 160); else burst(tl.cx, tl.cy - 10, '#9ad08a', 12, 200);
    },
    wet: (x, y) => { const R = state.raid; return R.water > 0.05 && zoneAt(x, y) === ZONE && y > waterY(R); },
    down() {
      const R = state.raid, f = R.boss, p = state.p, first = BTIER.first('yeoksin'); f.dead = true; f.hp = 0; R.fakes = []; R.split = 0; R.fog = 0; R.water = 0; sfx.sealed(); sfx.victory(); state.shake = 12;
      gainXp(Math.round(xpNeed(D().lv) * D().xpF)); p.gold += D().gold; const it = makeGear(p.lv + 2, 3); p.bag.push(it); toast(`역신이 두고 간 ${it.name}! (${EQN()}에서 끼기)`, GEAR.rarity_col[it.r], 5); sfx.rare(); if (first) potAdd(tune.pot_t_boss, 3);
      state.bossWon.yeoksin = true; state.lastBoss = 'yeoksin'; questAuto(); save(); events.push({ t: 'yeoksin_won' }); state.raidWin = 1.6;
    },
    // ---- 그림 ----
    ground(R, t) { // 바닥의 물
      if (R.water < 0.03) return; const L = LAIR(), y0 = waterY(R), x0 = L.x0 * TS, x1 = (L.x1 + 1) * TS, y1 = (L.y1 + 1) * TS; ctx.save(); ctx.globalAlpha = 0.5;
      for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) { if (tileAt((x + 0.5) * TS, (y + 0.5) * TS) === TL.ROCK || (y + 1) * TS < y0 - 12) continue; const a = Math.max(y * TS, y0 + Math.round(Math.sin(t * 1.6 + x * 0.7) * 3) * 3); ctx.fillStyle = '#2a5a90'; ctx.fillRect(x * TS, a, TS, (y + 1) * TS - a); if (a > y * TS || y * TS === y0) { ctx.fillStyle = '#cfe8f4'; ctx.fillRect(x * TS, a, TS, 6); } }
      ctx.restore();
    },
    sprites(L, t, near) { const R = state.raid && state.raid.kind === 'yeoksin' ? state.raid : null; for (const g of gates()) if (near(g.x, g.y)) L.push({ y: g.y, d: () => B.gate(g, t, R) });
      if (!R) return; for (const k of R.fakes) L.push({ y: k.y, d: () => B.body(k.x, k.y, k.face, t + k.t, { act: false }) });
      const f = R.boss; if (!f.dead || state.raidWin) L.push({ y: f.y, d: () => { if (f.dead) ctx.globalAlpha = Math.max(0, state.raidWin / 1.6); const shy = R.split > 0 && open(R); B.body(f.x + (shy ? Math.floor(t * 14) % 2 * 3 : 0), f.y, f.face, t, { act: !(R.split > 0) && (f.act > 0 || !!f.tele), flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2, weak: open(R) || f.stun > 0, shy, stunned: f.stun > 0 && !(R.split > 0), src: R.split > 0 ? null : f }); ctx.globalAlpha = 1; } }); },
    gate(g, t, R) { // 옛사람이 세운 돌문. 얼굴이 펼쳐지면 붉게 빛난다
      const on = R && R.mask > 0 && R.maskAt === g.i, rest = R && R.rest[g.i] > 0 && !on, f = brush(g.x, g.y), art = BROOM.spr(on ? 'yeoksin-gate-on' : 'yeoksin-gate-off');
      if (art) { // 코덱스 그림에서 온 돌문 (BOSS-ROOM-001): 접힌 붉은 천이 펼쳐지면 처용의 얼굴이 드러난다
        if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 8); ctx.drawImage(glowSpr(255, 110, 80), g.x - 170, g.y - 230, 340, 290); ctx.restore(); }
        MAPART.put(art, g.x, g.y + 6, rest ? 0.55 : null, 120); if (rest) textO(`${Math.ceil(R.rest[g.i])}`, g.x, g.y - 72, 18, UI.dim, 'center', true); return; }
      shadowAt(g.x, g.y, 120);
      for (const s of [-54, 33]) { f(INK, s - 3, -120, 27, 123); f('#5a5e6a', s, -117, 21, 117); f('#7e8492', s, -117, 6, 117); f('#3c404c', s + 15, -117, 6, 117); }
      f(INK, -72, -141, 144, 30); f('#6a6e7c', -69, -138, 138, 24); f('#949aa8', -69, -138, 138, 6); f('#3c404c', -69, -120, 138, 6);
      if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.15 * Math.sin(t * 8); ctx.drawImage(glowSpr(255, 110, 80), g.x - 150, g.y - 210, 300, 260); ctx.restore(); }
      ctx.save(); if (rest) ctx.globalAlpha = 0.35; PLAY_SOGEUM.mask.face(g.x, g.y - 72, on ? 3 : 1, on ? 1 : 0.7); ctx.restore();
      if (rest) textO(`${Math.ceil(R.rest[g.i])}`, g.x, g.y - 72, 18, UI.dim, 'center', true); },
    pic(x, y, face, t, o) { // 새 그림 (yo17.js). 얼굴을 피할 때는 소매로 가린다. o.src가 없으면(넷으로 갈라졌을 때) 진짜와 가짜가 똑같이 서 있다
      const S = MOTION.set('yeoksin_shy').idles, sp = o.shy ? S[2 + Math.floor(t * 5) % 2] : o.stunned ? S[Math.floor(t * 2) % 2] : MOTION.pose('yeoksin', o.src, t, o.act);
      MOTION.boss('yeoksin', x, y, face, t, { sp, flash: o.flash, bareFoot: o.bare });
      if (o.weak) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22 + 0.1 * Math.sin(t * 9); ctx.drawImage(glowSpr(255, 110, 90), x - 120, y - 210, 240, 230); ctx.restore(); }
    },
    body(x, y, face, t, o) { if (MOTION.has('yeoksin')) { B.pic(x, y, face, t, o); return; } // 역신: 병을 싼 보따리를 진 키 큰 나그네. 너덜너덜한 옷자락 아래 발이 없다
      const by = Math.round(Math.sin(t * 2.4) * 2) * 3, sw = i => Math.round(Math.sin(t * 3 + i) * 1.5) * 3; if (!o.bare) shadowAt(x, y, 90); /* 헛것은 그림자가 없다 (boss-night.js) */ y += by - 9; const f = brush(x, y, face < 0);
      for (let i = 0; i < 5; i++) { f(INK, -33 + i * 13 + sw(i), -24, 15, 24 + (i % 2) * 6); f(i % 2 ? '#3a4a4e' : '#4a5c5e', -30 + i * 13 + sw(i), -24, 9, 21 + (i % 2) * 6); }
      f(INK, -36, -93, 72, 75); f('#55696a', -33, -90, 66, 69); f('#6e8684', -33, -90, 18, 69); f('#3a4a4e', 18, -90, 15, 69); f('#2c383c', -33, -51, 66, 9); f('#8a5a3a', -33, -48, 66, 3);
      f(INK, -57, -99, 30, 48); f('#7a6248', -54, -96, 24, 42); f('#9a8060', -54, -96, 24, 9); f(INK, -48, -105, 12, 9); // 등에 진 보따리
      const a = o.act ? -30 : 0; f(INK, 24, -84 + a / 2, 33, 18); f('#55696a', 27, -81 + a / 2, 18, 12); f('#b8c8a0', 45, -81 + a, 15, 15); f(INK, 57, -78 + a, 9, 3); f(INK, 57, -69 + a, 9, 3); // 뻗은 손
      f(INK, -21, -123, 45, 36); f(o.shy ? '#8a9a80' : '#b8c8a0', -18, -120, 39, 30); f('#96a884', -18, -99, 39, 9); // 얼굴
      if (o.shy) { f(INK, -18, -111, 39, 6); } else { f(INK, -3, -114, 9, 9); f(INK, 12, -114, 9, 9); f('#ffd84a', 0, -111, 3, 3); f('#ffd84a', 15, -111, 3, 3); f(INK, 0, -99, 18, 6); f('#c2505a', -12, -108, 6, 6); f('#c2505a', -6, -96, 3, 3); f('#c2505a', 15, -96, 6, 3); }
      f(INK, -48, -132, 96, 12); f('#2c2e38', -45, -129, 90, 6); f(INK, -21, -153, 45, 24); f('#2c2e38', -18, -150, 39, 21); f('#4a4e5c', -18, -150, 9, 21); // 해진 갓
      if (o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45; f('#ffffff', -33, -120, 66, 99); ctx.restore(); }
      if (o.weak) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22 + 0.1 * Math.sin(t * 9); ctx.drawImage(glowSpr(255, 110, 90), x - 90, y - 150, 180, 170); ctx.restore(); } },
    over(R, t) { // 독 안개와 표시 (빛 위에)
      if (R.fogK > 0.02) { const L = LAIR(); ctx.save(); for (let i = 0; i < 26; i++) { const x = L.x0 * TS + ((i * 211 + t * (14 + i % 5 * 5)) % ((L.x1 - L.x0 + 1) * TS)), y = (L.y0 + 1) * TS + (i * 137) % ((L.y1 - L.y0) * TS), r = 130 + i % 4 * 36; ctx.globalAlpha = R.fogK * (0.42 + 0.06 * Math.sin(t + i)); ctx.drawImage(glowSpr(96, 150, 80), x - r, y - r * 0.6, r * 2, r * 1.2); } ctx.restore(); }
      if (R.split > 0 && open(R)) textO('얼굴을 피한다!', R.boss.x, R.boss.y - TOP() - 36, 20, UI.gold, 'center', true); },
    hud(R) { const f = R.boss, s = f.stun > 0 ? ' · 진짜를 찾았다! 지금 때리세요' : R.split > 0 ? (open(R) ? ' · 돌아선 것이 진짜다!' : ' · 넷 가운데 하나가 진짜') : R.mask > 0 ? ` · 약해졌다 ${Math.ceil(R.mask)}초` : R.fog > 0 ? ' · 독 안개! 문으로 가세요' : R.water > 0.4 ? ' · 밀물! 북쪽으로' : f.phase >= 2 ? ' · 성났다' : '';
      textO(`역신${s}`, 516, 594, 17, f.stun > 0 || R.mask > 0 ? UI.gold : R.fog > 0 ? '#c8f0b0' : '#ffb0a0', 'left', true); text('약점: 나무', 1048, 594, 13, TYPE_COL['나무'], 'right'); },
    pose(x, y, t) { B.body(x, y, -1, t, { act: Math.floor(t) % 2 }); },
    result: { title: '역신을 물리쳤다!' },
  };
  (window.BOSSX = window.BOSSX || {}).yeoksin = B;
})();
