// PROTOTYPE - NOT FOR PRODUCTION
// 깊은 밤 (DEEP-DEV-001): 이미 있는 마을의 밤. 땅·집·사람은 낮 지역 것을 그대로 쓰고 요괴 레벨·퀘스트·이야기·부탁만 제 것을 가진다.
// 밤 지역의 이름표는 낮 id 뒤에 N을 붙인다 (jangseung → jangseungN). 진행은 state.rp[밤 id]에 따로 남아 낮의 진행은 그대로다.
// 마을마다 더하는 규칙 (TO100-DEV-001): cold 설피마을의 추위(눈밭에 오래 있으면 등불이 작아지고 모닥불·켠 등 곁에서 커진다), hues 도깨비 장의 세 빛깔 등(켤 때마다 불·물·나무로 바뀌고, 그 빛 안의 요괴에게 같은 속성 기술이 더 세다).
// 규칙: 사냥꾼의 등불 둘레는 늘 환하고, 길가의 등을 '확인'으로 켜면 night_post_time초 동안 둘레가 환하다. 빛 안의 요괴는 모습이 드러나고 느려진다.
//       어둠 속 요괴는 눈빛만 보이고, 눈빛이 붉어진 뒤 덮친다. 붉은 범위 표시와 글자는 어둠에 가리지 않는다. 수치는 config.js 「깊은 밤」.
const NIGHT = (() => {
  const HABIT = {}; // 요괴 종류 → 밤 버릇 (night-foes.js)
  const SPEC = {}; // 밤 id → { day, altar, lamps, open }
  const clamp = v => Math.max(0, Math.min(1, v));
  /** 세 빛깔 등: 속성 글자, 등빛, 빛무리 */
  const HUE = [{ n: '불', c: ['#ff8a5a', '#ffe0c0', '#c23a24'], g: [255, 110, 70] }, { n: '물', c: ['#6ab8ff', '#e0f4ff', '#2a5ab8'], g: [90, 160, 255] }, { n: '나무', c: ['#8ae07a', '#eaffdc', '#3a8a34'], g: [110, 230, 110] }];
  /** 지금 지역의 모닥불 자리 (추운 밤에만), px */
  const fires = () => cave() ? state.dun.floor >= tune.night_cave_floor2 && !(S().out > 0) ? [{ x: CAVE_ROOM.cx * TS, y: CAVE_ROOM.cy * TS }] : [] : REGION.cold ? REGION.FIRES.map(([x, y]) => ({ x: (x + 0.5) * TS, y: (y + 0.9) * TS })) : []; // 끝없는 굴 깊은 층에는 한가운데 화로가 하나 있다
  /** 요괴 종류의 밤 버릇. deep이면 끝없는 굴에서는 night_cave_floor2층부터 */
  const habitOf = k => { const h = HABIT[k]; return h && !(h.deep && cave() && state.dun.floor < tune.night_cave_floor2) ? h : null; };
  /** 지금 밤 지역인가 */
  const cave = () => inEndless() && state.dun.floor >= tune.night_cave_floor && !!state.bossWon.keunbaem; // 끝없는 굴 깊은 층: 불이 꺼져 있고 요괴가 밤 버릇을 쓴다
  const on = () => !!REGION.night || cave();
  const posts = () => cave() ? [] : REGION.LAMPS || []; // 켤 수 있는 등
  /** 지금 지역의 밤 상태. 지역을 옮기면 새로 만든다 (저장하지 않는다) */
  const S = () => (state.night && state.night.id === (cave() ? 'cave' : REGION.id) ? state.night : (state.night = { id: cave() ? 'cave' : REGION.id, lit: {}, hue: {}, chill: 0, k: null, lamp: 1, extra: [] }));
  const inTown = () => zoneAt(state.p.x, state.p.y) === REGION.town;

  // ---- 빛 ----
  /** 사냥꾼 등불의 반지름, px */
  const lampR = () => tune.night_lamp_r * S().lamp;
  /** 길가의 등 하나의 자리, px */
  const lampAt = ([x, y]) => ({ x: (x + 0.5) * TS + 33, y: (y + 0.8) * TS });
  const fall = (d, r) => clamp((r - d) / tune.night_fade + 0.5);
  /** 지금 켜진 빛 모두: [x, y, 반지름] */
  function lights() {
    const N = S(), p = state.p, L = [[p.x, p.y - 20, lampR()]];
    posts().forEach((o, i) => { const s = N.lit[i]; if (s > 0) { const a = lampAt(o); L.push([a.x, a.y - 30, tune.night_post_r * Math.min(1, 0.55 + s / 8)]); } });
    for (const e of state.enemies) if (e.fire > 0 && !e.dead) L.push([e.x, e.y - 20, 130]); // 불을 물고 달아나는 삼족구
    const X = on() && state.work && REGION.PLAY[state.work.kind]; if (X && X.lamps) for (const q of X.lamps(state.work)) L.push(q); // 놀이가 켠 불 (play-night.js)
    for (const o of N.extra) L.push([o.x, o.y, o.r]);
    for (const o of fires()) L.push([o.x, o.y - 20, tune.night_fire_r]);
    return L;
  }
  /** 그 자리가 얼마나 밝은가 0(어둠)~1(빛) */
  function lightAt(x, y, L = lights()) {
    let v = zoneAt(x, y) === REGION.town ? 1 : 0; for (const [a, b, r] of L) { v = Math.max(v, fall(Math.hypot(x - a, (y - b) * 1.1), r)); if (v >= 1) break; } return v;
  }
  /** 요괴가 얼마나 드러났나 0~1. 밤이 아니면 1 */
  const show = e => !on() || e.st === 'seal' ? 1 : e.lit === undefined ? (e.lit = lightAt(e.x, e.y)) : e.lit;
  /** 어둠 속 요괴가 더 아프게 치는 배수 */
  const hurtMult = e => on() ? (1 + tune.night_dark_dmg * (1 - show(e))) * (1 + tune.night_gloom_dmg * (e.gloom || 0)) : 1;
  /** 사냥꾼이나 동료가 요괴를 칠 때 밤 버릇이 주는 피해 배수 */
  function hit(e, att, aType) { const h = habitOf(e.kind); let m = h && h.onHit && !e.dead ? h.onHit(e, att) : 1; if (att === state.p && aType && REGION.hues && hueAt(e.x, e.y).includes(aType)) { m *= 1 + tune.night_hue_up; if (!(e.hueSay > state.t)) { e.hueSay = state.t + 1.2; pop(e.x + 30, e.y - 130, `${aType} 등불!`, TYPE_COL[aType], 18); } } return m; }
  /** 그 자리를 비추는 세 빛깔 등의 속성들 */
  function hueAt(x, y) { const N = S(), out = []; posts().forEach((o, i) => { if (!(N.lit[i] > 0)) return; const a = lampAt(o); if (Math.hypot(a.x - x, (a.y - y) * 1.1) < tune.night_post_r) out.push(HUE[N.hue[i] || 0].n); }); for (const o of N.extra) if (o.hue !== undefined && Math.hypot(o.x - x, (o.y - y) * 1.1) < o.r) out.push(HUE[o.hue].n); return out; }
  /** 어둠에서 커진 그슨대의 몸 크기 배수 */
  const grow = e => 1 + tune.night_gloom_size * (e.gloom || 0) + tune.night_tall_size * (e.tall || 0) + (e.full > 0 ? 0.25 : 0);
  const slowed = {};
  /** 빛 안에서 느려진 요괴 자료. 밤이 아니거나 어둠 속이면 그대로 */
  function stat(e) { const b = Y[e.kind]; if (!on()) return b; if (e.tall > 0.05) return Object.create(b, { range: { value: b.range * (1 + tune.night_tall_reach * e.tall) }, speed: { value: b.speed * (show(e) < 0.5 ? 1 : tune.night_slow) } }); if (e.full > 0) return Object.create(b, { speed: { value: b.speed * tune.night_full_slow } }); if (show(e) < 0.5) return b; const v = b.speed * tune.night_slow, c = slowed[e.kind]; return c && c.speed === v ? c : slowed[e.kind] = Object.create(b, { speed: { value: v } }); }

  // ---- 어둠 속 요괴: 눈빛이 붉어진 뒤 곧게 덮친다 ----
  function brain(e, dt) {
    if (e.kind === 'dungap' && e.hidden && REGION.night && !e.target && !e.aggro) return true; // 등으로 둔갑한 쥐는 꼼짝하지 않는다
    if (e.prey && REGION.PLAY.ward.prey(e, dt)) return true; // 등을 노리는 요괴
    const lit = show(e), tg = e.target, habit = habitOf(e.kind);
    if (habit && habit.brain && !e.hidden && !e.work && !e.prowl && !e.rush && habit.brain(e, dt, lit)) return true;
    if (e.rush) { const R = e.rush, s = Math.min(R.left, tune.night_rush_speed * dt), x = e.x, y = e.y; move(e, R.dx * s, R.dy * s, 16, 'enemy'); R.left -= s; e.walk += dt * 14;
      for (const f of friends()) if (!R.hit.includes(f) && dist(e, f) < 44) { R.hit.push(f); hurtFriend(f, e.atk * tune.enemy_atk_mult, e.type, tune.night_rush_mult); }
      if (R.left <= 0 || Math.hypot(e.x - x, e.y - y) < s * 0.3) { e.rush = null; e.prowlCd = tune.night_rush_cd * (0.8 + rng() * 0.5); e.cd = Math.max(e.cd, 0.5); } return true; }
    if (e.prowl > 0) { if (lit > 0.7 || !tg) { e.prowl = 0; e.prowlCd = tune.night_rush_cd * 0.5; if (tg) pop(e.x, e.y - 90, '움찔', '#ffe9a0', 18); return false; }
      e.prowl -= dt; e.face = tg.x > e.x ? 1 : -1; if (e.prowl > 0) return true;
      const d = dist(e, tg) || 1; e.rush = { dx: (tg.x - e.x) / d, dy: (tg.y - e.y) / d, left: Math.min(d + 70, tune.night_rush_len), hit: [] }; e.act = 0.3; sfx.slash(); return true; }
    e.prowlCd = (e.prowlCd === undefined ? 0.4 + rng() * 1.5 : e.prowlCd) - dt;
    if (!tg || e.tele || e.hidden || e.prowlCd > 0 || lit > 0.4 || Y[e.kind].ranged || habit && habit.calm || e.st === 'home') return false;
    const d = dist(e, tg); if (d < 110 || d > tune.night_rush_len) return false;
    e.prowl = tune.night_rush_warn; if (tg === state.p) sfx.warn(); return true;
  }

  /** 한 걸음: 등이 타들어 가고, 요괴마다 밝기가 바뀐다 */
  function tick(dt) {
    const N = S(), want = inTown() ? tune.night_town : 1; N.k = N.k === null ? want : N.k + Math.max(-dt, Math.min(dt, want - N.k));
    for (const i in N.lit) if (N.lit[i] > 0 && (N.lit[i] -= dt) <= 0) { N.lit[i] = 0; const a = lampAt(posts()[i]); if (Math.hypot(a.x - state.p.x, a.y - state.p.y) < 500) pop(a.x, a.y - 110, '등이 꺼졌다', UI.dim, 16); }
    if (!state.raid && N.extra.length) N.extra = []; if (N.out > 0) N.out -= dt;
    if (REGION.cold) chillTick(dt, N);
    const L = lights(); N.boost = Math.max(0, (N.boost || 0) - dt); const sung = state.enemies.some(e => e.sing > 0 && !e.dead && dist(e, state.p) < 520), lampTo = state.raid && state.raid.lamp ? state.raid.lamp : sung ? tune.night_song_lamp : (N.boost > 0 ? tune.night_ember_lamp : 1) * (1 - tune.night_chill * N.chill); N.lamp += Math.max(-dt * 0.8, Math.min(dt * 0.8, lampTo - N.lamp));
    for (const e of state.enemies) { if (e.dead) continue; const h = habitOf(e.kind); if (h && h.tick) h.tick(e, dt); const v = e.bared > 0 ? 1 : lightAt(e.x, e.y, L); e.lit = e.lit === undefined ? v : e.lit + Math.max(-dt * 4, Math.min(dt * 4, v - e.lit)); }
    if (!N.told && !inTown()) { N.told = true; if (!state.nightHint) { state.nightHint = true; toast(`불빛 밖에서는 요괴의 눈빛만 보인다 · 길가의 등은 ${KEYRO()} 켠다`, '#ffd890', 6); }
      else if (REGION.hues && !state.hueHint) { state.hueHint = true; toast(`길가의 등은 ${KEYRO()} 켤 때마다 불·물·나무로 바뀐다 · 그 빛 안의 요괴에게 같은 속성 기술이 더 세다`, '#c8f0c0', 7); } }
  }
  /** 추위: 눈밭에 오래 있으면 등불이 작아진다. 체력은 깎지 않는다 */
  function chillTick(dt, N) {
    const p = state.p, warm = inTown() || !!state.raid || fires().some(o => Math.hypot(o.x - p.x, o.y - p.y) < tune.night_warm_r) || posts().some((o, i) => { if (!(N.lit[i] > 0)) return false; const a = lampAt(o); return Math.hypot(a.x - p.x, a.y - p.y) < tune.night_warm_r; }), was = N.chill;
    N.warm = warm; N.chill = clamp(N.chill + (warm ? -dt / tune.night_warm_time : dt / tune.night_chill_time));
    if (was < 0.5 && N.chill >= 0.5) { pop(p.x, p.y - 120, '으슬으슬…', '#bfe4ff', 20); if (!state.coldHint) { state.coldHint = true; toast('추워서 등불이 작아진다 · 모닥불이나 켠 등 곁에 서면 도로 커진다', '#bfe4ff', 6); } }
    if (was > 0.02 && N.chill <= 0.02 && warm) pop(p.x, p.y - 120, '몸이 녹았다', '#ffd890', 18);
  }
  /** 등을 켠다 */
  function light(i, hue) { const a = lampAt(posts()[i]), N = S(); if (REGION.hues) { N.hue[i] = hue !== undefined ? hue : N.lit[i] > 0 ? ((N.hue[i] || 0) + 1) % 3 : N.hue[i] || 0; const h = HUE[N.hue[i]]; N.lit[i] = tune.night_post_time; sfx.fire(); burst(a.x, a.y - 70, h.c[0], 18, 170); pop(a.x, a.y - 135, `${h.n} 등불`, h.c[0], 20); events.push({ t: 'lamp', i }); return; } N.lit[i] = tune.night_post_time; sfx.fire(); burst(a.x, a.y - 70, '#ffd070', 18, 170); pop(a.x, a.y - 120, '등을 켰다', '#ffd890', 18); events.push({ t: 'lamp', i }); }
  /** 사냥꾼 곁의 켤 수 있는 등 번호, 없으면 -1 */
  const lampNear = r => { let b = -1, bd = r; posts().forEach((o, i) => { const a = lampAt(o), d = Math.hypot(a.x - state.p.x, a.y - state.p.y); if (d < bd && (REGION.hues || !(S().lit[i] > tune.night_post_time * 0.5))) { bd = d; b = i; } }); return b; };

  // ---- 당산 등: 마을에서 낮과 밤을 고른다 ----
  const pairOf = id => Object.keys(SPEC).find(n => n === id || SPEC[n].day === id);
  const altarAt = () => { const n = pairOf(REGION.id); return n ? { n, x: SPEC[n].altar[0] * TS, y: SPEC[n].altar[1] * TS } : null; };
  const opened = n => SPEC[n].open();
  function use() {
    const a = altarAt(), p = state.p; if (a && opened(a.n) && Math.hypot(a.x - p.x, a.y - p.y) < 95) return { label: '당산 등', fn: openAltar };
    if (!on()) return null; const i = lampNear(85); return i < 0 ? null : { label: REGION.hues && S().lit[i] > 0 ? `${HUE[((S().hue[i] || 0) + 1) % 3].n} 등불로 바꾸기` : S().lit[i] > 0 ? '등불 돋우기' : '등 켜기', fn: () => light(i) };
  }
  const LEVEL = ['어둡게', '보통', '밝게'], KEY = 'yogoe-jeojatgeori-night';
  let level = (() => { try { const v = parseInt(localStorage.getItem(KEY), 10); return v >= 0 && v < 3 ? v : 1; } catch (e) { return 1; } })();
  /** 밤 밝기를 한 칸 옮긴다 */
  function setLevel(d) { level = (level + d + 3) % 3; try { localStorage.setItem(KEY, level); } catch (e) { /* 저장을 못 하면 이번만 */ } sfx.ok(); }
  function openAltar() {
    const n = altarAt().n, night = on(), town = REGION.town;
    if (!A.SPR.dangsan) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const f = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
      f(INK, 6, 3, 20, 26); f('#8a3a2c', 7, 4, 18, 4); f('#8a3a2c', 7, 25, 18, 3); f('#ffd870', 8, 8, 16, 17); f('#fff6d0', 12, 11, 8, 10); f('#c8803a', 11, 8, 1, 17); f('#c8803a', 20, 8, 1, 17); f(INK, 14, 0, 4, 3); A.SPR.dangsan = { idle: { c, w: 32, h: 32 } }; }
    SHOPS.dangsan = { hello: night ? '당산나무 아래 큰 등이 어둠 속에서 타고 있다. 등을 끄면 날이 밝는다.' : '당산제 날 밤에 꺼진 등이다. 불을 붙이면 마을이 깊은 밤으로 든다.', rows: () => [
      { name: night ? '낮으로 돌아가기' : '깊은 밤으로 들어가기', desc: night ? `${town}의 낮. 요괴와 퀘스트가 낮의 것으로 돌아온다` : `${town}의 밤. 레벨 ${SPEC[n].lv[0]}~${SPEC[n].lv[1]}의 요괴가 나온다. 언제든 이 등으로 돌아올 수 있다`, cost: 0, buy: () => { const no = travelBlock(); if (no) { state.shop.msg = no; return; }
        state.shop = null; state.mode = 'world'; const p = state.p; state.nightSeen = true; startTravel(night ? SPEC[n].day : n, [p.x / TS, p.y / TS], night ? `${town}의 낮` : `${town}의 깊은 밤`, night ? '등을 끄자 날이 밝아 온다' : '등에 불을 붙이자 해가 숨는다'); } },
      { name: `밤 밝기: ${LEVEL[level]}`, desc: '밤의 먼 곳이 얼마나 어두운지 바꾼다. 잠시 멈춤의 환경설정에서도 바꿀 수 있다', cost: 0, buy: () => { setLevel(1); state.shop.msg = `밤 밝기를 '${LEVEL[level]}'로 바꿨다.`; } }] };
    openShop({ id: 'dangsan', name: '당산 등', kind: 'dangsan' });
  }
  /** 밤이 처음 열렸을 때 마을에서 한 번 알린다 */
  function news() {
    for (const [n, s] of [['seolpiN', '설피마을'], ['dokjangN', '도깨비 장'], ['jeojatN', '저잣거리']]) if (SPEC[n] && opened(n) && !(state.nightTold || {})[n] && zoneAt(state.p.x, state.p.y) === REGION.town && !state.raid && !state.travel) { state.nightTold = { ...state.nightTold, [n]: true }; if (state.region !== n) { toast(`${s}의 당산 등이 꺼졌다는 소식이 왔다 · 역참에서 ${s}로 가 보세요`, '#ffd890', 7); addChat(null, `${s}의 당산 등에서 깊은 밤으로 들어갈 수 있습니다`, '#ffd890'); } return; }
    if (state.nightNews || state.nightSeen || !opened('jangseungN') || zoneAt(state.p.x, state.p.y) !== REGION.town || state.raid || state.travel) return;
    state.nightNews = true; toast('장승골의 당산 등이 꺼졌다는 소식이 왔다 · 장승골 당산나무로 가 보세요', '#ffd890', 7); addChat(null, '장승골 당산나무 아래에서 깊은 밤으로 들어갈 수 있습니다', '#ffd890');
  }

  // ---- 그리기 ----
  const px3 = v => Math.round(v / 3) * 3;
  const brush = (x, y) => { x = px3(x); y = px3(y); return (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); }; };
  function drawFire(x, y, s, t, blue, plain) { // 소금나루: 돌 화로에 피운 불. s: 남은 시간(초), 0이면 꺼짐
    const f = brush(x, y), lit = s > 0 && !(s < 6 && Math.floor(t * 9) % 4 === 0), k = Math.floor(t * 8 + x) % 3; if (!MAPART.prop('play-stone-brazier', x, y, { sh: 42 })) { shadowAt(x, y, 42); f(INK, -21, -30, 42, 30); f('#6e6a72', -18, -27, 36, 24); f('#928e98', -18, -27, 36, 6); f('#4a4650', -18, -9, 36, 6); f(INK, -27, -39, 54, 12); f('#5a4a44', -24, -36, 48, 6); f(INK, -15, -45, 9, 9); f(INK, 3, -45, 12, 9); f('#6a4428', -12, -45, 24, 6); }
    if (lit) { const c = blue ? ['#2a6aff', '#6ac0ff', '#e0f8ff'] : ['#e8622a', '#ffb040', '#fff0b0']; f(c[0], -18, -63 - k * 3, 36, 24 + k * 3); f(c[0], -9 + k * 3, -78 - k * 3, 12, 18); f(c[1], -12, -60, 24, 18); f(c[1], -3, -69 - k * 3, 9, 12); f(c[2], -6, -54, 12, 12); }
    if (s > 0 && !plain) bar(x - 21, y + 6, 42, 5, s / tune.night_post_time, null, '#ffc060');
  }
  /** 등불인 척하는 장자마리를 그린다. 그렸으면 true */
  function disguise(e, t) { if (!on() || !e.hidden || e.st === 'seal') return false; if (e.kind === 'dungap' && REGION.night) { fakeLamp(e, t); return true; } if (e.kind !== 'jangja') return false; const b = NIGHT.blue(e, t); drawFire(e.x, e.y, tune.night_post_time * 0.8, t, b); return true; }
  function fakeLamp(e, t) { // 등으로 둔갑한 쥐: 켜진 등처럼 서 있지만 장대 밑에서 꼬리가 살랑거린다
    const h = HUE[(e.hx * 7 + e.hy) % 3 | 0], q = brush(e.x + 21, e.y), s = Math.round(Math.sin(t * 5 + e.hx) * 1.5) * 3; drawLamp(e.x, e.y, 999, t, true, h); q(INK, -12, -12, 27, 9); q('#c08a80', -12, -9, 24, 3); q(INK, 9, -21 + s, 12, 15); q('#c08a80', 12, -18 + s, 6, 9); q(INK, 18, -27 + s, 9, 12); q('#c08a80', 18, -24 + s, 6, 6);
  }
  const LAMP_DX = 26; // 새 등 그림은 장대가 왼쪽 끝에 있어 그만큼 오른쪽으로 놓는다 (MINIGAME-PROPS-001)
  function drawLamp(x, y, s, t, plain, hue) { // 장대에 매단 등. s: 남은 시간(초), 0이면 꺼짐
    const f = brush(x, y), lit = s > 0 && !(s < 6 && Math.floor(t * 9) % 4 === 0), sw = Math.round(Math.sin(t * 1.7 + x)) * 3; shadowAt(x, y, 24);
    if (MAPART.lamp('play-lamp-post', x + LAMP_DX, y, lit ? hue ? hue.c[0] : null : '#3a3448')) { if (lit && hue) textO(hue.n, px3(x) + 22, px3(y) - 128, 18, hue.c[0], 'center', true); if (s > 0 && !plain) bar(x - 21, y + 6, 42, 5, s / tune.night_post_time, null, '#ffc060'); return; }
    f(INK, -6, -114, 12, 114); f('#6a4428', -3, -111, 6, 108); f('#8e5e38', -3, -111, 3, 108); f(INK, -6, -117, 36, 9); f('#6a4428', -3, -114, 30, 3); f(INK, 21 + sw / 3, -108, 3, 9);
    const q = (c, a, b, w, h) => f(c, a + sw, b, w, h); q(INK, 9, -99, 27, 42); q('#8a3a2c', 12, -96, 21, 6); q('#8a3a2c', 12, -66, 21, 6); q(lit ? hue ? hue.c[0] : '#ffd870' : '#3a3448', 12, -90, 21, 24); if (lit) q(hue ? hue.c[1] : '#fff6d0', 18, -87, 9, 15); q(lit ? hue ? hue.c[2] : '#c8803a' : '#241f30', 18, -90, 3, 24); q(INK, 18, -57, 9, 6); if (lit && hue) textO(hue.n, px3(x) + 22, px3(y) - 128, 18, hue.c[0], 'center', true);
    if (s > 0 && !plain) bar(x - 21, y + 6, 42, 5, s / tune.night_post_time, null, '#ffc060');
  }
  function drawAltar(x, y, lit, t) { // 당산 등: 돌 받침 위의 큰 등
    if (MAPART.lamp('play-stone-lantern', x, y, lit ? null : '#2a2430', { sh: 54 })) return;
    const f = brush(x, y); shadowAt(x, y, 54); f(INK, -27, -24, 54, 24); f('#7a7680', -24, -21, 48, 18); f('#9a96a2', -24, -21, 48, 6); f(INK, -15, -54, 30, 33); f('#6e6a72', -12, -51, 24, 30); f('#928e98', -12, -51, 9, 30);
    f(INK, -33, -108, 66, 57); f('#5e5a64', -30, -105, 60, 51); f(lit ? '#ffd870' : '#2a2430', -21, -99, 42, 39); if (lit) { f('#fff6d0', -12, -93 + (Math.floor(t * 6) % 2) * 3, 24, 27); } f('#5e5a64', -3, -99, 6, 39); f(INK, -42, -126, 84, 21); f('#7a7680', -39, -123, 78, 12); f('#9a96a2', -39, -123, 78, 3); f(INK, -12, -141, 24, 18); f('#928e98', -9, -138, 18, 12);
  }
  /** 마을에 선 당산 등과 길가의 등을 세운다 */
  function scenery(L, t, near) {
    if (cave()) for (const o of fires()) L.push({ y: o.y, d: () => drawFire(o.x, o.y, 999, t, false, true) });
    const a = altarAt(); if (a && opened(a.n) && near(a.x, a.y)) L.push({ y: a.y, d: () => { drawAltar(a.x, a.y, on(), t); nameTag('당산 등', a.x, a.y - 156, '#ffd890'); if (!on() && !state.nightSeen) seal(a.x, a.y - 192 - (Math.floor(t * 4) % 2) * 4, 34, '!', '#c89a20'); } });
    if (on()) posts().forEach((o, i) => { const q = lampAt(o); if (near(q.x, q.y)) L.push({ y: q.y, d: () => (REGION.fireLamp ? drawFire : drawLamp)(q.x, q.y, S().lit[i] || 0, t, false, REGION.hues ? HUE[S().hue[i] || 0] : null) }); });
  }
  let DARK = null, HOLE = null;
  function hole() { // 가운데는 환하고 가장자리로 스러지는 둥근 빛
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,240,214,1)'); r.addColorStop(0.55, 'rgba(255,232,196,0.92)'); r.addColorStop(0.8, 'rgba(255,206,150,0.4)'); r.addColorStop(1, 'rgba(255,190,130,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c;
  }
  /** 어둠을 덮는다. drawLights가 빛무리를 얹기 전에 부른다 */
  function veil(cx, cy, t, list) {
    if (!on()) return; const K = 4, N = S(); if (!DARK) { DARK = document.createElement('canvas'); DARK.width = W / K + 12; DARK.height = H / K + 12; HOLE = hole(); }
    const g = DARK.getContext('2d'), k = N.k === null ? 1 : N.k, base = [tune.night_dim_low, tune.night_dim, tune.night_dim_high][level], m = v => Math.round(255 * (1 - k * (1 - Math.min(1, base * v))));
    g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgb(${m(0.72)},${m(0.86)},${m(1.5)})`; g.fillRect(0, 0, DARK.width, DARK.height); g.globalCompositeOperation = 'lighter';
    const put = (x, y, r, a = 1) => { const X = (x - cx + 24) / K, Yy = (y - cy + 24) / K, R = r / K; if (X < -R || Yy < -R || X > DARK.width + R || Yy > DARK.height + R) return; g.globalAlpha = a; g.drawImage(HOLE, X - R, Yy - R * 0.9, R * 2, R * 1.8); };
    lights().forEach(([x, y, r], i) => put(x, y, (r + tune.night_fade * 0.6) * (1 + Math.sin(t * 7 + i * 2) * 0.012)));
    for (const [x, y, r, , a] of list) if (a >= 0.35) put(x, y, r * 1.4, Math.min(1, a * 1.3)); // 집의 불빛과 날아가는 불도 어둠을 걷는다
    for (const tl of state.tele) if (tl.shape === 'line') for (let i = 0; i <= tl.len; i += 70) put(tl.x + tl.dx * i, tl.y + tl.dy * i, tl.w * 1.1); else put(tl.cx, tl.cy, tl.r * 1.5); // 붉은 범위 표시는 어둠에 가리지 않는다
    if (state.raid && !state.raid.boss.dead) put(state.raid.boss.x, state.raid.boss.y - 60, 260, 0.9);
    g.globalAlpha = 1; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(DARK, cx - 24, cy - 24, DARK.width * K, DARK.height * K); ctx.restore();
  }
  // 눈빛 자리: [키의 몇 배 높이, 앞으로 나온 칸, 두 눈 사이] (px). 그림마다 얼굴 자리가 달라서 따로 적는다
  const EYES = { def: [0.72, 6, 15] };
  function eyes(e, t) {
    const v = 1 - show(e); if (e.dead || v < 0.08 || e.hidden) return; const sp = A.SPR[e.kind] && A.SPR[e.kind].idle; if (!sp) return;
    const [hy, fx, gap] = EYES[e.kind] || EYES.def, q = (e.leader ? 3 : CPX) * (Y[e.kind].big || 1) * grow(e), h = (sp.h * hy + (A.SPR[e.kind].float || 0)) * q, x = px3(e.x + (e.face || 1) * fx), y = px3(e.y - h), red = e.prowl > 0 || e.rush || e.tele, wink = !red && (t + hash(Math.round(e.hx), Math.round(e.hy)) * 9) % 3.7 < 0.14;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = v * (red ? 0.75 + 0.25 * Math.sin(t * 22) : 0.55); const r = red ? 46 : 27; ctx.drawImage(red ? glowSpr(255, 50, 30) : glowSpr(255, 210, 110), x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = v;
    if (e.twin > 0.3 && state.p) { const o = twinAt(e), X = px3(o.x), Yt = px3(o.y - h); ctx.globalAlpha = v * 0.9; for (const s of [-1, 1]) { ctx.fillStyle = red ? '#ff3a24' : '#ffd868'; ctx.fillRect(X + px3(s * gap / 2) - 3, Yt - 3, 6, 6); } }
    if (!wink) for (const s of [-1, 1]) { const a = x + px3(s * gap / 2) - 3, w = e.leader ? 9 : 6; ctx.fillStyle = red ? '#ff3a24' : '#ffd868'; ctx.fillRect(a, y - 3, w, red ? 9 : 6); ctx.fillStyle = red ? '#ffd0b0' : '#fffbe0'; ctx.fillRect(a, y - 3, 3, 3); }
    ctx.globalAlpha = 1;
  }
  /** 달걀귀의 가짜가 선 자리: 사냥꾼을 사이에 두고 마주 본다 */
  const twinAt = e => ({ x: state.p.x * 2 - e.x, y: state.p.y * 2 - e.y });
  /** 어둠과 빛 위에 또렷하게 그릴 것: 눈빛 */
  function over(cx, cy, t) { for (const e of state.enemies) if (e.x > cx - 60 && e.x < cx + W + 60 && e.y > cy - 20 && e.y < cy + H + 160) { eyes(e, t); const T = e.tele && e.tele.beak && e.tele;
    if (T && !e.dead) { const k = Math.min(1, T.t / T.dur), L = 50 + k * 60, x = px3(e.x + T.dx * L), y = px3(e.y - 60 + T.dy * L); beak(e.x, e.y - 60, x, y); const r = 26 + 10 * Math.sin(t * 26); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(glowSpr(255, 240, 190), x - r, y - r, r * 2, r * 2); ctx.restore(); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, y - 12, 6, 24); ctx.fillRect(x - 12, y - 3, 24, 6); }
    else if (e.tug > 0 && !e.dead) ribbon(e.x, e.y - 60, state.p.x, state.p.y - 40, t);
    else if (e.bared > 0 && !e.dead && e.beakAt) beak(e.x, e.y - 60, ...e.beakAt); } }
  function ribbon(x0, y0, x1, y1, t) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (const [c, w] of [[INK, 15], ['#c8283a', 9], ['#ff8a8a', 3]]) { ctx.fillStyle = c; for (let i = 0; i <= n; i++) ctx.fillRect(px3(x0 + (x1 - x0) * i / n), px3(y0 + (y1 - y0) * i / n + Math.sin(i * 0.5 + t * 9) * 5) - w / 2, 9, w); } } // 몽달귀의 옷고름
  function beak(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (const [c, w] of [[INK, 12], ['#d8a040', 6]]) { ctx.fillStyle = c; for (let i = 0; i <= n; i++) { const w2 = Math.max(3, px3(w * (1.3 - 0.8 * i / n))); ctx.fillRect(px3(x0 + (x1 - x0) * i / n) - w2 / 2, px3(y0 + (y1 - y0) * i / n) - w2 / 2, w2, w2); } } }
  function glows(Ls, fl) { // 등불의 따뜻한 빛무리
    const p = state.p, N = S(); Ls.push([p.x, p.y - 30, lampR() * 0.8 * fl(1), [255, 170, 80], 0.2]); posts().forEach((o, i) => { if (N.lit[i] > 0) { const a = lampAt(o); Ls.push([a.x + (REGION.fireLamp ? 0 : 21), a.y - (REGION.fireLamp ? 54 : 78), (REGION.hues ? 210 : 150) * fl(i), REGION.hues ? HUE[N.hue[i] || 0].g : [255, 170, 80], 0.65]); } }); for (const o of N.extra) if (o.hue !== undefined) Ls.push([o.x, o.y - 30, 210 * fl(o.x), HUE[o.hue].g, 0.6]);
    for (const e of state.enemies) if (!e.dead) { if (e.fire > 0) Ls.push([e.x + (e.face || 1) * 24, e.y - 48, 120 * fl(2), [255, 160, 60], 0.8]); if (e.hidden && e.kind === 'dungap' && REGION.night) Ls.push([e.x + 21, e.y - 78, 170 * fl(3), HUE[(e.hx * 7 + e.hy) % 3 | 0].g, 0.6]); if (e.hidden && e.kind === 'jangja') Ls.push([e.x, e.y - 54, 150 * fl(4), NIGHT.blue(e, state.t) ? [80, 150, 255] : [255, 170, 80], 0.65]); }
    const a = altarAt(); if (a) Ls.push([a.x, a.y - 80, 230 * fl(3), [255, 180, 90], 0.6]);
  }

  // ---- 낮 지역에서 밤 지역을 만든다 ----
  /**
   * @param {object} D 낮 지역 자료 (window.REGION_*)
   * @param {object} o { lv, altar, lamps, open, levels: { 낮 레벨: 밤 레벨 }, boost, zoneLv, xpCap, QUESTS, STORY, ERRANDS, WORK, PLAY, SMALLTALK, finds, goalAt }
   */
  function make(D, o) {
    const id = D.id + 'N', R = D.region, both = (a, b) => (...x) => { if (a) a(...x); return b(...x); };
    SPEC[id] = { day: D.id, altar: o.altar, open: o.open, lv: o.lv };
    const region = { ...R, id, night: true, day: D.id, NPCS: R.NPCS.map(n => n.id === 'post' ? n : { ...n, id: n.id + 'N', polite: n.polite || n.id === 'jangin' }), LAMPS: o.lamps, xpCap: o.xpCap, xpKeep: false, cold: !!o.cold, hues: !!o.hues, dawn: o.dawn === undefined ? R.dawn : o.dawn, boost: o.boost, zoneLv: o.zoneLv, fireLamp: o.fireLamp, PLAY: o.PLAY || {}, finds: o.finds || {}, drawFind: o.drawFind || (() => {}), goalAt: { ...R.goalAt, ...o.goalAt },
      tick: both(R.tick, tick), over: both(R.over, over), lights: o.lights ? both(o.lights, glows) : both(R.lights, glows), use: o.use || (() => R.use && R.use()), bossKey: o.bossKey, BOSS: o.BOSS, lair: o.lair };
    return { ...D, id, region, lv: o.lv, BOSS: o.BOSS, YOKAI: {}, EVOLVE: {}, POSTS: D.POSTS, QUESTS: o.QUESTS || [], STORY: o.STORY || [], ERRANDS: o.ERRANDS || {}, SMALLTALK: o.SMALLTALK || {}, BITS: o.BITS || [], SAMS: o.SAMS || [], WORK: o.WORK || {}, PACKS: D.PACKS.map(([z, a, b, lv, x, y]) => [z, a, b, o.levels[lv], x, y]) };
  }
  return { HUE, hueAt, twinAt, fires, habitOf, on, cave, posts, glows, S, SPEC, HABIT, hit, grow, disguise, drawLamp, drawFire, make, tick, light, lights, lightAt, lampAt, lampR, show, stat, brain, hurtMult, use, news, scenery, veil, over, EYES, setLevel, levelName: () => LEVEL[level], opened, pairOf };
})();
