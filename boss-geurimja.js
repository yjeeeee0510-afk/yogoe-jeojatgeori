// PROTOTYPE - NOT FOR PRODUCTION
// 저잣거리의 깊은 밤 보스 그믐 그림자: 처음에 물리친 네 요괴의 그림자가 한 몸이 되었다 (TO100-DEV-001). 그림은 네 보스의 것을 어둡게 물들여 쓴다.
// 석등에 불을 켜면 그림자가 등 반대쪽으로 길게 눕는다. 그 그림자를 밟고 서 있으면 발이 묶여 크게 멍해진다. 그러면 그 등은 꺼진다.
//   1단계 구미호 · 2단계 불가사리와 이무기를 오간다 · 3단계 산군, 나머지 셋의 그림자가 옆에서 거든다
// 형체마다 약점이 다르다. index.html이 BOSSX.geurimja의 함수들을 부른다. 수치는 config.js의 geu_ 줄들
(() => {
  const N = window.NBOSS, { cd, boss, retarget, won } = N, NAME = { fox: '구미호', bul: '불가사리', imugi: '이무기', sangun: '산군' }, TYPE = { fox: '불', bul: '나무', imugi: '물', sangun: '나무' }, WEAK = { 불: '물', 나무: '불', 물: '나무' };
  const lamps = () => REGION.LAIR_LAMPS.map(([x, y], i) => ({ i, x: x * TS, y: y * TS }));
  const TINT2 = new Map(), dark = (sp, a) => { const k = a > 0.5 ? 1 : 0; let m = TINT2.get(sp.c); if (!m) TINT2.set(sp.c, m = []); if (m[k]) return m[k]; const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h; const g = c.getContext('2d'); g.drawImage(sp.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = k ? 'rgba(22,12,44,0.84)' : 'rgba(60,40,110,0.42)'; g.fillRect(0, 0, sp.w, sp.h); return m[k] = { ...sp, c, white: sp.white || c, hi: null }; };
  /** 그 형체의 지금 그림과 배율 */
  function pic(k, t, act, walk) {
    const s = A.SPR[k]; if (k === 'fox') return s.v6 ? [s.get(act ? 'atk' : 'idle', 9, Math.floor(t * (act ? 8 : 5)) % 4), 2] : [s.idle, 3];
    if (act) return [s.acts ? s.acts[Math.floor(t * 8) % s.acts.length] : s.act || s.idle, k === 'bul' ? 3 : 2]; if (walk && s.walks) return [s.walks[Math.floor(t * 6) % s.walks.length], k === 'bul' ? 3 : 2];
    return [s.idles ? s.idles[Math.floor(t * 5) % s.idles.length] : s.idle, k === 'bul' ? 3 : 2];
  }
  /** 켜진 등 가운데 보스에게 가장 가까운 것 */
  const lit = R => lamps().filter(o => R.fire[o.i] > 0).sort((a, b) => dist(a, R.boss) - dist(b, R.boss))[0];
  /** 바닥에 누운 그림자: 방향과 길이. 등이 멀면 없다 */
  const cast = R => { const o = lit(R), f = R.boss; if (!o || f.dead || dist(o, f) > tune.geu_lamp_r) return null; const d = dist(o, f) || 1; return { o, dx: (f.x - o.x) / d, dy: (f.y - o.y) / d, len: tune.geu_shade_len }; };
  const onShade = (C, f, q) => { const x = q.x - f.x, y = q.y - f.y, a = x * C.dx + y * C.dy, b = Math.abs(x * C.dy - y * C.dx); return a > 10 && a < C.len && b < tune.geu_shade_w; };
  const drop = f => { if (f.tele) { state.tele = state.tele.filter(tl => !f.tele.list.includes(tl)); f.tele = null; } }, unecho = R => { if (R.echo) { state.tele = state.tele.filter(tl => !R.echo.list.includes(tl)); R.echo = null; } };
  const aimed = (n, r) => friends().slice(0, n).map(x => ({ shape: 'circle', cx: x.x, cy: x.y, r }));
  const B = {
    zone: '법당', music: 'raid', top: 190, sealH: 210, lamps,
    phases: ['', '그림자가 꿈틀거린다! 불가사리와 이무기로 번갈아 바뀐다', '산군의 그림자가 일어선다! 나머지 셋도 옆에서 거든다'],
    canStart: () => REGION.id === 'jeojatN' && !!prog().lair,
    start() {
      const p = state.p, [tank, heal] = raidBots(p), f = boss('geurimja', tune.geu_hp, tune.geu_atk, 20, { form: 'fox', a: 2, b: 4, c: 7, stun: 0, chain: 0, swap: 0, dash: null, type: '불' });
      state.raid = { boss: f, kind: 'geurimja', bots: [tank, heal], t: 0, fire: [0, 0, 0, 0], rest: [0, 0, 0, 0], tread: 0, echo: null, echoT: 5, told: 0, pins: 0 }; sfx.bossIntro(); state.shake = 10;
      toast('구미호가… 아니, 그림자다! 석등을 켜면 그림자가 길게 눕는다 · 밟으세요', UI.red, 5); addChat(tank.name, '칼이 헛돌아요! 등을 켜 봅시다!', UI.text); addChat(heal.name, '등을 등지고 선 놈의 그림자를 밟으면 꼼짝 못 해요~', UI.text); events.push({ t: 'geurimja_start' });
    },
    turn(f, k) { if (f.form === k) return; f.form = k; f.type = TYPE[k]; f.a = 1; f.b = 2.2; f.c = 4; burst(f.x, f.y - 70, '#6a4ab0', 40, 340); pop(f.x, f.y - 200, `${NAME[k]}의 그림자`, '#c8a8ff', 24); sfx.wave(); },
    phase(f, n) { const R = state.raid; f.stun = 0; f.dash = null; f.chain = 0; unecho(R); R.tread = 0; if (n === 2) { B.turn(f, 'bul'); f.swap = tune.geu_swap; } else { B.turn(f, 'sangun'); R.echoT = 3; } },
    use() {
      const R = state.raid, f = R.boss, p = state.p, o = lamps().find(o => Math.hypot(p.x - o.x, p.y - o.y) < 95); if (f.dead || !o || R.fire[o.i] > tune.geu_fire * 0.5) return null; if (R.rest[o.i] > 0) return { label: `심지가 식는 중 (${Math.ceil(R.rest[o.i])}초)`, fn: () => toast('다른 석등으로 가세요', UI.dim, 1.5) };
      return { label: '석등 켜기', fn: () => { R.fire[o.i] = tune.geu_fire; sfx.fire(); burst(o.x, o.y - 60, '#ffd070', 22, 200); pop(o.x, o.y - 110, '불이 켜졌다', '#ffd890', 18); } };
    },
    /** 싸우는 동안 꺼진 석등은 빛을 내지 않는다 */
    dim: (x, y) => REGION.LAIR_LAMPS.some((o, i) => o[0] === x && o[1] === y && !(state.raid.fire[i] > 0)),
    /** 자동 조작 점검용: 지금 가 있을 자리 */
    hint() {
      const R = state.raid, f = R.boss, p = state.p; if (f.stun > 0 || f.roarT > 0) return null; const C = cast(R); if (C) return { x: f.x + C.dx * 110, y: f.y + C.dy * 110, r: 34 };
      if (lit(R)) { const o = lit(R); return { x: o.x + Math.sign(f.x - o.x) * 60, y: o.y + 40, r: 60 }; } const o = lamps().filter(o => !(R.rest[o.i] > 0)).sort((a, b) => dist(a, p) - dist(b, p))[0]; return o ? { x: o.x, y: o.y + (o.y < 8 * TS ? 40 : -30), r: 45, act: true } : null;
    },
    hit(e, att) { const R = state.raid; if (e.stun > 0) return tune.geu_pinned; if (cast(R)) return 1; if (att === state.p && !(state.t - R.told < 1.4)) { R.told = state.t; pop(e.x, e.y - 190, '그림자를 벤다', '#a898c8', 18); } return tune.geu_guard; },
    update(R, dt) {
      const f = R.boss, p = state.p; f.hurt = Math.max(0, f.hurt - dt); f.act = Math.max(0, f.act - dt); f.t += dt; f.ghost = Math.max(f.hp, f.ghost - f.hpMax * dt * 0.25);
      for (let i = 0; i < 4; i++) { R.rest[i] = Math.max(0, R.rest[i] - dt); if (R.fire[i] > 0 && (R.fire[i] -= dt) <= 0) { R.fire[i] = 0; R.rest[i] = tune.geu_rest * 0.5; } }
      NIGHT.S().extra = lamps().filter(o => R.fire[o.i] > 0).map(o => ({ x: o.x, y: o.y - 40, r: 280 }));
      if (bossRoaring(f, dt)) return; if (f.stun > 0) { f.stun -= dt; return; }
      B.echoes(R, dt);
      const C = cast(R); if (C && !p.dead && onShade(C, f, p)) { R.tread += dt; if (Math.floor(R.tread * 6) !== Math.floor((R.tread - dt) * 6)) burst(p.x, p.y, '#8a6ad0', 2, 90);
        if (R.tread >= tune.geu_tread) { R.tread = 0; drop(f); f.dash = null; f.chain = 0; f.stun = tune.geu_pin; R.pins++; R.fire[C.o.i] = 0; R.rest[C.o.i] = tune.geu_rest; sfx.strong(); sfx.broke(); state.shake = 12; burst(f.x, f.y - 70, '#ffe0a0', 50, 380); pop(f.x, f.y - 215, '그림자를 밟았다!', UI.gold, 28); events.push({ t: 'tread' }); return; } }
      else R.tread = Math.max(0, R.tread - dt * 0.6);
      if (f.dash) { const Q = f.dash, s = Math.min(Q.left, 980 * dt); move(f, Q.dx * s, Q.dy * s, 24, 'geurimja'); Q.left -= s; f.walk += dt * 14; if (Q.left <= 0) f.dash = null; return; }
      if (f.tele) { f.tele.t += dt; if (f.tele.t >= f.tele.dur) B.resolve(R); return; }
      if (f.phase === 2 && (f.swap -= dt) <= 0) { f.swap = tune.geu_swap; B.turn(f, f.form === 'bul' ? 'imugi' : 'bul'); f.act = 0.6; return; }
      const tg = retarget(R, dt); if (!tg) return; const d = dist(f, tg) || 1, dx = (tg.x - f.x) / d, dy = (tg.y - f.y) / d; f.face = dx > 0 ? 1 : -1; for (const k of ['a', 'b', 'c']) f[k] -= dt;
      if (f.chain > 0 && f.act <= 0) { f.chain--; bossTele(f, '잇단 덮치기', 'pounce', [{ shape: 'circle', cx: tg.x, cy: tg.y, r: 115 }], { at: { x: tg.x, y: tg.y } }, 0.7); return; }
      if (f.c <= 0) { f.c = cd(tune.geu_c_cd); B.big(R, f, dx, dy, tg); return; }
      if (f.b <= 0) { f.b = cd(tune.geu_b_cd); B.mid(R, f, dx, dy, tg); return; }
      if (d < 190 && f.a <= 0) { f.a = cd(tune.geu_a_cd); bossTele(f, { fox: '꼬리치기', bul: '쇠 어금니', imugi: '꼬리 휘두르기', sangun: '범 발톱' }[f.form], 'near', [{ shape: 'front', cx: f.x + dx * 95, cy: f.y + dy * 75, r: 135 }], {}, 0.9); return; }
      if (d > 115) { const v = tune.geu_speed * (f.phase >= 3 ? 1.2 : 1) * dt; move(f, dx * v, dy * v, 24, 'geurimja'); f.walk += dt * 6; }
    },
    mid(R, f, dx, dy, tg) {
      const k = f.form; if (k === 'fox') bossTele(f, '그림자 여우불', 'drop', aimed(5, 80), {}, 1.1); else if (k === 'bul') bossTele(f, '쇳물 그림자', 'drop', [...aimed(4, 82), { shape: 'circle', cx: f.x, cy: f.y, r: 120 }], {}, 1.15);
      else if (k === 'imugi') { const S = aimed(3, 78), p = state.p; for (let i = 0; i < 4; i++) { const a = rng() * TAU, r = 120 + rng() * 130; S.push({ shape: 'circle', cx: p.x + Math.cos(a) * r, cy: p.y + Math.sin(a) * r * 0.75, r: 78 }); } bossTele(f, '물기둥 그림자', 'drop', S, {}, 1.1); }
      else { f.chain = 1; bossTele(f, '덮치기', 'pounce', [{ shape: 'circle', cx: tg.x, cy: tg.y, r: 125 }], { at: { x: tg.x, y: tg.y } }, 1); }
    },
    big(R, f, dx, dy, tg) {
      const k = f.form, a = Math.atan2(dy, dx), line = (o, w) => ({ shape: 'line', x: f.x, y: f.y, dx: Math.cos(a + o), dy: Math.sin(a + o), len: 620, w });
      if (k === 'fox') bossTele(f, '아홉 꼬리 불고리', 'drop', Array.from({ length: 8 }, (_, i) => ({ shape: 'circle', cx: f.x + Math.cos(i / 8 * TAU) * 185, cy: f.y + Math.sin(i / 8 * TAU) * 140, r: 72 })), {}, 1.3);
      else if (k === 'bul') bossTele(f, '들이받기', 'dash', [{ ...line(0, 110), len: 460 }], { dx, dy }, 1.05); else if (k === 'imugi') bossTele(f, '물대포', 'jet', [line(0, 125)], {}, 1.2); else bossTele(f, '포효', 'jet', [-0.5, 0, 0.5].map(o => line(o, 95)), {}, 1.25);
    },
    fx(form, kind, list) { const M = { fox: ['fox', '꼬리치기'], bul: ['bul', 'pool'], imugi: ['imugi', kind === 'jet' ? 'cannon' : kind === 'near' ? 'tail' : 'pillar'], sangun: ['sangun', kind === 'pounce' ? 'pounce' : kind === 'near' ? 'claw' : 'roar'] }[form]; if (kind === 'dash' || (form === 'sangun' && kind === 'jet')) { for (const tl of list) for (let i = 1; i < 8; i++) burst(tl.x + tl.dx * tl.len * i / 8, tl.y + tl.dy * tl.len * i / 8 - 20, '#8a6ad0', 5, 180); return; } bossFx(M[0], M[1], list); },
    resolve(R) {
      const f = R.boss, T = f.tele; drop(f); f.act = 0.45; sfx.hit(); state.shake = Math.max(state.shake, 7); B.fx(f.form, T.kind, T.list);
      for (const x of friends()) if (T.list.some(tl => inTele(tl, x))) hurtFriend(x, f.atk, f.type, { near: 1.45, drop: 1.3, pounce: 1.6, dash: 1.6, jet: 1.55 }[T.kind]);
      if (T.kind === 'dash') f.dash = { dx: T.dx, dy: T.dy, left: 400 }; if (T.kind === 'pounce' && !blocked(T.at.x, T.at.y, 24, 'geurimja')) { f.x = T.at.x; f.y = T.at.y; }
    },
    /** 3단계: 나머지 셋의 그림자가 가장자리에서 한 번씩 거든다 */
    echoes(R, dt) {
      const f = R.boss, p = state.p, E = R.echo; if (E) { E.t += dt; for (const tl of E.list) tl.t = E.t; if (E.t < E.dur) return; unecho(R); B.fx(E.form, E.kind, E.list); sfx.hit(); for (const x of friends()) if (E.list.some(tl => inTele(tl, x))) hurtFriend(x, f.atk, TYPE[E.form], 1.1); R.echoT = cd(tune.geu_echo_cd); return; }
      if (f.phase < 3 || (R.echoT -= dt) > 0) return; const form = ['fox', 'bul', 'imugi'][Math.floor(rng() * 3)], L = BROOM.room().lair, mx = (L.x0 + L.x1 + 1) / 2, side = p.x > mx * TS ? -1 : 1, x = (mx + side * 12) * TS, y = Math.max((L.y0 + 5) * TS, Math.min((L.y1 - 2) * TS, p.y)), dur = 1.4;
      const list = (form === 'fox' ? aimed(3, 78) : [{ shape: 'line', x, y, dx: -side, dy: 0, len: 620, w: form === 'bul' ? 100 : 120 }]).map(o => Object.assign(o, { fox: true, t: 0, dur })); R.echo = { form, kind: form === 'fox' ? 'drop' : form === 'bul' ? 'dash' : 'jet', x, y, face: -side, t: 0, dur, list }; state.tele.push(...list); sfx.warn(); pop(x, y - 150, `${NAME[form]}의 그림자`, '#c8a8ff', 18);
    },
    down() { const R = state.raid, f = R.boss, first = BTIER.first('geurimja'); unecho(R); burst(f.x, f.y - 60, '#c8b0ff', 90, 480); if (first) { toast('갇혀 있던 그림자들이 제 주인을 찾아 마을로 흩어졌다', '#d8c8ff', 6); giveGrowth({ ember: 1, moon: 1 }, '제자리로 돌아간 그림자'); } won(R, 'geurimja', '그믐 그림자'); },
    hard: { name: '뻗는 그림자 넷', say: '뻗을 때마다 옆으로 비키세요', busy: R => !!R.boss.dash || !!R.echo, beats: (R, f, p) => [0, 1, 2, 3].map(i => ({ at: i * 0.6, dur: 1.0, make: () => { const d = Math.hypot(p.x - f.x, p.y - f.y) || 1; return [{ shape: 'line', x: f.x, y: f.y, dx: (p.x - f.x) / d, dy: (p.y - f.y) / d, len: 820, w: 96 }]; } })) },
    // ---- 그림 ----
    body(form, x, y, face, t, o) { const [sp, px] = pic(form, t, o.act, o.walk); if (!o.flat) shadowAt(x, y, sp.w * px * 0.5); spr(dark(sp, o.bare ? 0 : 1), x, y, px, face, o.flash, o.alpha === undefined ? null : o.alpha); if (!o.bare) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 + 0.1 * Math.sin(t * 3); ctx.drawImage(glowSpr(130, 80, 230), x - 130, y - 210, 260, 230); ctx.restore(); } return sp.h * px; },
    ground(R, t) {
      const C = cast(R), f = R.boss; if (!C || f.stun > 0) return; const on = onShade(C, f, state.p), k = R.tread / tune.geu_tread, a = Math.atan2(C.dy, C.dx); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(a); ctx.globalAlpha = on ? 0.72 : 0.52 + 0.06 * Math.sin(t * 4); ctx.fillStyle = '#140a28'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(C.len - 40, -tune.geu_shade_w); ctx.quadraticCurveTo(C.len + 14, 0, C.len - 40, tune.geu_shade_w); ctx.lineTo(0, 30); ctx.fill();
      ctx.globalAlpha = 0.8; ctx.strokeStyle = on ? '#ffe08a' : '#a080f0'; ctx.lineWidth = 3; ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]); if (k > 0) { ctx.globalAlpha = 0.45; ctx.fillStyle = '#ffd870'; ctx.fillRect(12, -10, (C.len - 40) * Math.min(1, k), 20); } ctx.restore();
    },
    sprites(L, t, near) {
      const R = state.raid && state.raid.kind === 'geurimja' ? state.raid : null; for (const o of lamps()) if (near(o.x, o.y)) L.push({ y: o.y + 1, d: () => { const on = R && R.fire[o.i] > 0; if (R && !on && !R.boss.dead && A.PROPS.lantern) { ctx.save(); ctx.globalAlpha = 0.62; spr(tinted(A.PROPS.lantern, '#1c1630'), o.x, o.y, PX); ctx.restore(); } if (on) N.glow(o.x, o.y - 44, 110, 0.7); if (R && !R.boss.dead) { if (R.rest[o.i] > 0) bar(o.x - 24, o.y + 8, 48, 5, 1 - R.rest[o.i] / tune.geu_rest, null, '#8a80a8'); else if (on) bar(o.x - 24, o.y + 8, 48, 5, R.fire[o.i] / tune.geu_fire, null, '#ffc060'); } } });
      if (!R) return; const f = R.boss, E = R.echo; if (E) L.push({ y: E.y, d: () => B.body(E.form, E.x, E.y, E.face, t, { act: true, alpha: 0.6 }) });
      if (!f.dead || state.raidWin) L.push({ y: f.y + 2, d: () => { const h = B.body(f.form, f.x, f.y, f.face, t, { act: !!f.tele || f.act > 0 || !!f.dash, walk: f.walk > 0, flash: f.hurt > 0 && Math.floor(f.hurt * 24) % 2 === 1, bare: f.stun > 0, alpha: f.dead ? Math.max(0, state.raidWin / 1.6) : undefined }); if (f.stun > 0) for (let i = 0; i < 3; i++) { ctx.fillStyle = '#ffe070'; ctx.fillRect(f.x + Math.round(Math.cos(t * 4 + i * 2.1) * 20) * 3, f.y - h - 10 + Math.round(Math.sin(t * 4 + i * 2.1) * 3) * 3, 12, 12); } } });
    },
    over(R, t) { const f = R.boss; if (f.dead) return; if (!lit(R) && !(f.stun > 0)) for (const o of lamps()) if (!(R.rest[o.i] > 0)) textO(Math.floor(t * 3) % 2 ? '▼ 석등' : '석등', o.x, o.y - 104, 16, UI.gold, 'center', true); const C = cast(R); if (C && !(f.stun > 0)) textO('여기를 밟으세요', f.x + C.dx * C.len * 0.62, f.y + C.dy * C.len * 0.62 - 14, 15, onShade(C, f, state.p) ? UI.gold : '#d8c8ff', 'center', true); if (f.stun > 0) bar(f.x - 60, f.y - 250, 120, 7, f.stun / tune.geu_pin, null, UI.gold); },
    hud(R) { const f = R.boss, w = WEAK[f.type]; textO(`${NAME[f.form]}의 그림자 · ${f.stun > 0 ? `발이 묶였다! 마음껏 치세요 ${Math.ceil(f.stun)}초` : cast(R) ? `누운 그림자를 밟으세요 ${Math.round(R.tread / tune.geu_tread * 100)}%` : lit(R) ? '등 가까이 꾀어 오세요' : '석등을 켜세요'}`, 516, 594, 16, f.stun > 0 ? UI.gold : '#d0c0f0', 'left', true); text(`약점: ${w}`, 1048, 594, 13, TYPE_COL[w], 'right'); },
    pose(x, y, t) { const L = ['fox', 'bul', 'imugi', 'sangun']; B.body(L[Math.floor(t / 1.2) % 4], x, y + 10, -1, t, {}); },
    result: { title: '그믐 그림자가 흩어졌다!' },
  };
  (window.BOSSX = window.BOSSX || {}).geurimja = B;
})();
