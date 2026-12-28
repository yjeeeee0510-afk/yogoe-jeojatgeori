// PROTOTYPE - NOT FOR PRODUCTION
// 보스 난이도 초급·중급·고급 (BOSS-TIER-001, 대표님 선택: C안). 초급은 예전 그대로이고, 한 번 이긴 보스의 싸움터에 들어서면 난이도를 고른다.
//   중급은 내 레벨, 고급은 내 레벨 +3에 맞춰 세지고 재료를 더 준다. 고급에서는 보스마다 새 공격 하나를 더 쓴다. 숫자는 config.js의 tier_* 줄들.
// 들어가는 방식 (BOSS-GATE-001, 대표님 "만들어보자"·"이기면 문앞에 있고 쓰러지면 마을로 가는걸로하자" 2026-12-28): 싸움터에 들어서면 처음 만난 보스라도 창이 뜬다. 고르면 문이 닫혀 싸움터 밖으로 나가지 못하고,
//   바깥 요괴는 싸움이 끝날 때까지 치워 둔다. 들어가지 않으면 문 앞(들어서기 바로 전 자리)으로 돌아가고, 이기거나 멈춤 창에서 포기해도 문 앞에 선다. 쓰러지면 예전처럼 마을 치유소 앞에서 깨어난다.
//   시작 함수를 바로 부른 싸움(점검, 비친 나)은 문이 닫히지 않고 예전의 leave_time 규칙을 따른다.
// 새 보스는 BOSSX에 넣고 REGION.BOSS에 lv를 적으면 저절로 난이도가 붙는다. 더 적을 수 있는 것: BOSSX[이름].mat(보스 재료 이름), BOSSX[이름].hard(고급 공격, 아래 HARD와 같은 꼴).
// 첫 승리인지는 state.bossWon 대신 BTIER.first(이름)로 묻는다. index.html이 부를 때 그쪽의 state·tune을 쓴다.
/** 세트가 아직 없는 보스 재료 */
window.BOSS_MATS = { goeogong: { boss: '괴오공', mat: '지네의 독 맺힌 꼬리' }, yeoksin: { boss: '역신', mat: '역신의 역병 주머니' }, snake: { boss: '큰 뱀', mat: '큰 뱀의 허물' }, jigwi: { boss: '지귀', mat: '지귀의 식지 않는 재' } };
/** 보스 재료의 이름 */
const bossMatName = id => (window.SETS[id] || window.BOSS_MATS[id]).mat;
const BTIER = (() => {
  const NAME = ['', '초급', '중급', '고급'], COL = ['', '#9ce090', '#7cc8ff', '#ff9a6a'], TAU = Math.PI * 2;
  const OLD = { fox: ['won', 8, '구미호'], bul: ['won2', 10, '불가사리'], imugi: ['won3', 14, '이무기'], sangun: ['won4', 17, '산군'] }; // 저잣거리 보스: 이긴 표시, 레벨, 이름
  const MAT = { ogong: 'goeogong', ogongN: 'goeogong', yeoksin: 'yeoksin', yeoksinN: 'yeoksin', bulgae: 'bulgae', geumdwaeji: 'goldpig', keunbaem: 'snake', jigwi: 'jigwi' }; // 보스가 스스로 재료를 주지 않는 보스
  // 이제까지 맞춰 둔 보스들의 [레벨, 체력, 공격]. 다른 레벨로 옮길 때 이 줄을 따라 는다
  const REF = [[8, 12000, 20], [12, 21000, 32], [17, 45000, 42], [23, 50000, 56], [29, 70000, 72], [41, 190000, 190], [50, 290000, 275], [62, 450000, 330], [70, 560000, 370]];
  let going = 1; // 지금 시작하는 싸움의 난이도
  const OLD_GATE = new URLSearchParams(location.search).get('gate') === '0'; // 점검만 쓴다: 처음 만난 보스는 창 없이 바로 싸운다 (문이 생기기 전에 쓴 점검들의 흐름). 플레이어는 볼 수 없다
  /** 레벨 lv의 기준 체력(1)·공격(2). 사이는 비율로 잇고, 끝 너머는 마지막 두 점의 기울기로 */
  const ref = (lv, i) => { let k = REF.findIndex(r => r[0] >= lv); if (k < 0) k = REF.length - 1; k = Math.max(1, k); const a = REF[k - 1], b = REF[k]; return a[i] * Math.pow(b[i] / a[i], Math.log(lv / a[0]) / Math.log(b[0] / a[0])); };
  const tiers = () => (state.stats.tiers = state.stats.tiers || {}); // 보스마다 이긴 가장 높은 난이도 (중급부터 적는다)
  const baseLv = k => OLD[k] ? OLD[k][1] : k === 'ogong' ? window.REGION_JANGSEUNG.BOSS.lv : REGION.BOSS.lv;
  const T = {
    NAME, COL,
    /** 그 보스를 그 난이도로 이긴 적이 있나. 초급은 예전 저장의 이긴 표시를 그대로 쓴다 */
    won: (k, t) => t === 1 ? !!(OLD[k] ? state[OLD[k][0]] : state.bossWon[k]) : (tiers()[k] || 0) >= t,
    /** 지금 싸우는 난이도 */
    now: () => state.raid && state.raid.tier || going,
    /** 지금 난이도로 처음 이기는 것인가. 이긴 표시를 적기 전에 묻는다 */
    first: k => !T.won(k, T.now()),
    level: (k, t) => t === 1 ? baseLv(k) : Math.max(state.p.lv, baseLv(k)) + (t === 3 ? tune.tier3_lv : 0),
    /** 기록을 적는 이름: 초급은 예전 그대로 */
    key: (k, t) => t > 1 ? `${k}#${t}` : k,
    /** 이기면 받는 보스 재료 수 */
    matN: (t, first) => [0, tune.mat_boss_again, tune.tier2_mat, tune.tier3_mat][t] + (first ? tune.mat_boss_first - tune.mat_boss_again : 0),
    /** 보스를 이긴 순간 (bossDown이 보상보다 먼저 부른다): 제 재료를 스스로 주지 않는 보스의 재료 */
    mats(k) {
      const id = MAT[k] || (BOSSX[k] || {}).mat; if (!id || (window.SETS[id] && window.SETS[id].won === k)) return;
      const M = mk(), n = T.matN(T.now(), T.first(k)); M.b[id] = (M.b[id] || 0) + n; toast(`${bossMatName(id)} ${n}개를 얻었다 (모두 ${M.b[id]}개)`, '#ffd870', 4.5);
    },
    /** 이긴 뒤: 이긴 난이도를 적고 새로 열린 난이도를 알린다 */
    cleared(k) {
      const t = T.now(), had = t === 1 ? state.raid.had : T.won(k, t); if (t > 1) tiers()[k] = Math.max(tiers()[k] || 0, t);
      if (!had && t < 3) toast(`${NAME[t + 1]}이 열렸다! 싸움터에 다시 들어서면 고를 수 있다`, COL[t + 1], 5);
    },
    /** 싸움터에 들어섰다. 처음 만난 보스라도 들어갈지와 난이도를 고른다 */
    enter(k, go) { if (OLD_GATE && !T.won(k, 1)) return T.start(k, go, 1); if (state.tierNo === state.zone) return; T.open(k, go); },
    // ---- 문 ----
    /** 싸움터 밖에 서 있는 동안 그 자리를 적는다: 문 앞 */
    mark(p) { const d = state.door || (state.door = {}); d.x = p.x; d.y = p.y; d.reg = REGION.id; },
    /** 문 앞으로 내보낸다. R을 주면 그 싸움이 문으로 들어간 것일 때만. 문 앞을 모르면 false */
    out(R) {
      const d = R ? R.lock && R.door : state.door, p = state.p; if (!d || d.reg !== REGION.id) return false;
      p.x = d.x; p.y = d.y; state.allies.forEach(a => { a.x = p.x - 40; a.y = p.y + 20; a.target = null; }); state.gateFade = tune.gate_fade; return true;
    },
    /** 문이 닫힌 보스전이 흐르는 중인가 */
    shut: () => !!(state.raid && state.raid.lock && !state.raid.boss.dead),
    /** 문을 닫는다: 그때 들판에 있던 요괴(old)를 치워 두고 날아오던 것도 지운다 */
    close(R, old) {
      const d = state.door; R.lock = true; R.door = d && d.reg === REGION.id ? { x: d.x, y: d.y, reg: d.reg } : null; R.stash = old.filter(e => !e.dead && !e.minion);
      for (const e of R.stash) { e.tele = null; e.target = null; } const S = new Set(R.stash); state.enemies = state.enemies.filter(e => !S.has(e)); state.shots = state.shots.filter(s => s.side !== 'e'); state.gateFade = tune.gate_fade;
      const p = state.p; if (zoneAt(p.x, p.y) === RAID_ZONE[R.kind]) { R.inX = p.x; R.inY = p.y; } // 들어선 그 걸음에 도로 나가지 못하게
    },
    /** 싸움이 끝났다 (endRaid): 치워 둔 요괴를 제자리에 돌려놓는다 */
    back(R) { if (R && R.stash) { state.enemies.push(...R.stash.filter(e => !state.enemies.includes(e))); R.stash = null; } },
    /** 문이 닫힌 싸움터: 안에 있으면 그 자리를 적고, 밖으로 나가면 도로 들여놓는다. 문으로 들어간 싸움이 아니면 false */
    held(R, z) {
      const p = state.p; if (!R.lock) return false; if (z === RAID_ZONE[R.kind]) { R.inX = p.x; R.inY = p.y; return true; }
      if (R.inX == null) return false; p.x = R.inX; p.y = R.inY; return true;
    },
    /** 멈춤 창의 '보스전 포기': 두 번 눌러야 문 앞으로 나간다 */
    quitAsk() {
      if (!state.askQuit) { state.askQuit = true; sfx.ok(); return; } const R = state.raid; state.askQuit = false; scene = 'play'; if (!T.out(R)) wakeAt(50); endRaid(false);
      toast(R.door ? '싸움을 그만두고 문 앞으로 나왔다' : '싸움을 그만두고 마을로 돌아왔다', UI.dim, 3); sfx.broke();
    },
    /** 문을 드나들 때 화면이 어두웠다 밝아진다 */
    veil() { const a = state.gateFade / tune.gate_fade; if (a > 0) { ctx.fillStyle = `rgba(6,6,12,${Math.min(1, a)})`; ctx.fillRect(0, 0, W, H); } },
    open(k, go) { let i = 0; for (let t = 2; t <= 3; t++) if (T.won(k, t - 1) && T.won(k, t)) i = t - 1; state.tierWin = { k, go, i, t: 0 }; state.mode = 'tier'; down.clear(); hit.clear(); sfx.ok(); },
    /** 창을 닫은 채 싸움터에 서 있으면 다시 열 수 있다 */
    use() { const h = !state.raid && state.tierNo && state.tierNo === state.zone && bossHere(state.zone); return h ? { label: '보스와 다시 겨루기', fn: () => T.open(h[0], h[1]) } : null; },
    start(k, go, t, lock) {
      const had = T.won(k, 1), old = state.enemies.slice(); going = t; BROOM.into(RAID_ZONE[k]); // 보스 방이 있으면 그 안으로 (BOSS-ROOM-001)
      try { go(); } finally { going = 1; } const R = state.raid, f = R && R.boss; if (!f) return; if (lock) T.close(R, old); R.tier = t; R.had = had; R.lv = T.level(k, t); if (t === 1) return;
      const b = baseLv(k), fit = n => window.CONFIG[n + k] ? tune[n + k] : 1, h = ref(R.lv, 1) / ref(b, 1) * tune[`tier${t}_hp`] * fit('tier_fit_'), a = ref(R.lv, 2) / ref(b, 2) * tune[`tier${t}_atk`] * fit('tier_fita_');
      f.hp = f.hpMax = f.ghost = Math.round(f.hpMax * h); f.atk *= a; R.hardCd = tune.tier_hard_first; toast(`${NAME[t]} · 레벨 ${R.lv}`, COL[t], 3);
    },
    // ---- 고르는 창 ----
    pick(i) { const w = state.tierWin, t = i + 1; if (t > 1 && !T.won(w.k, t - 1)) { toast(`${NAME[t - 1]}을 먼저 이겨야 열린다`, UI.dim, 2); sfx.broke(); return; } state.tierWin = null; state.mode = 'world'; down.clear(); T.start(w.k, w.go, t, true); },
    update(dt) {
      const w = state.tierWin; w.t += dt; if (pressed('Escape') || pressed('Tab')) { if (!T.out()) state.tierNo = state.zone; state.tierWin = null; state.mode = 'world'; sfx.ok(); return; }
      if (navKey('ArrowUp')) { w.i = (w.i + 2) % 3; sfx.ok(); } if (navKey('ArrowDown')) { w.i = (w.i + 1) % 3; sfx.ok(); }
      if (w.t > 0.5 && ['Enter', 'Space', 'KeyZ'].some(pressed)) T.pick(w.i); // 걸어 들어오며 누르던 키로 바로 골라지지 않게
    },
    draw() {
      const w = state.tierWin, k = w.k, x = 310, y = 118, wd = 660, name = OLD[k] ? OLD[k][2] : k === 'ogong' ? '괴오공' : REGION.BOSS.name, id = MAT[k] || (BOSSX[k] || {}).mat || (OLD[k] ? k : setOfBoss(k)), B = state.stats.best || {}, H3 = T.hard(k);
      hotClear(); ctx.fillStyle = 'rgba(11,12,22,0.6)'; ctx.fillRect(0, 0, W, H); box(x, y, wd, 484); winClose(x + wd, y); textO(name, x + wd / 2, y + 40, 28, UI.gold, 'center', true); text('들어가면 싸움이 끝날 때까지 문이 닫힌다 · 난이도를 고르세요', x + wd / 2, y + 72, 15, UI.dim, 'center');
      for (let t = 1; t <= 3; t++) {
        const i = t - 1, ry = y + 94 + i * 118, on = w.i === i, open = t === 1 || T.won(k, t - 1), rec = B[T.key(k, t)], first = !T.won(k, t), L = open ? COL[t] : UI.dim; box(x + 24, ry, wd - 48, 108, on);
        textO(NAME[t], x + 48, ry + 32, 24, L, 'left', true); text(`보스 레벨 ${T.level(k, t)}`, x + 116, ry + 33, 16, open ? UI.text : UI.dim, 'left', true);
        text(!open ? `${NAME[t - 1]}을 이기면 열린다` : rec ? `최고 기록 ${clockText(rec)}` : T.won(k, t) ? '이긴 적 있음' : '아직 이기지 못했다', x + 48, ry + 60, 15, open && rec ? UI.gold : UI.dim, 'left');
        text(t === 1 ? '처음 만났을 때의 세기' : t === 2 ? '내 레벨에 맞춰 더 단단하고 더 아프다' : H3 ? `훨씬 세다 · 새 공격 「${H3.name}」` : '훨씬 세다', x + 48, ry + 84, 14, open ? UI.text : UI.dim, 'left');
        if (id) { ctx.save(); if (!open) ctx.globalAlpha = 0.4; matPic(id, x + wd - 148, ry + 40, 60); ctx.restore(); textO(`${T.matN(t, first)}개`, x + wd - 108, ry + 42, 22, open ? UI.text : UI.dim, 'left', true); if (first && open) text('첫 승리', x + wd - 48, ry + 84, 14, UI.gold, 'right', true); }
        hotRow(x + 24, ry, wd - 48, 108, i, () => w.i, n => { w.i = n; });
      }
      text(isTouchUI() ? '고른 칸을 한 번 더 누르면 들어간다' : `위아래로 고르고 ${KJ('act', '으로/로')} 들어가기 · ${KJ('c', '으로/로')} 들어가지 않기`, x + wd / 2, y + 462, 14, UI.dim, 'center');
    },
    /** 싸우는 동안 체력 창 위의 작은 글 */
    hud(R) { if (R.tier > 1) textO(`${NAME[R.tier]} · 레벨 ${R.lv}`, 500, 558, 16, COL[R.tier], 'left', true); },
    // ---- 고급의 새 공격 ----
    /** 그 보스의 고급 공격. 밤의 보스에 제 것이 없으면 낮의 것을 쓴다 */
    hard: k => (BOSSX[k] || {}).hard || HARD[k] || HARD[k.replace(/N$/, '')] || null,
    /** 보스가 제 일을 마친 뒤 부른다. 공격하는 동안 보스는 예고를 띄운 것으로 여기고 멈춰 선다(다른 것은 그대로 흐른다) */
    tick(R, dt) {
      const f = R.boss, C = R.hard; if (!(R.tier >= 3) || f.dead || state.raid !== R) return; const Q = T.hard(R.kind); if (!Q) return;
      const dazed = f.roarT > 0 || f.under > 0 || f.stun > 0 || f.stuck > 0 || f.dizzy > 0 || f.melt > 0;
      if (C) {
        if (dazed || f.tele !== C.tele) { state.tele = state.tele.filter(tl => !C.tele.list.includes(tl)); if (f.tele === C.tele) f.tele = null; R.hard = null; R.hardCd = tune.tier_hard_cd * 0.6; return; } // 멍해지거나 단계가 바뀌면 끊긴다
        C.t += dt; let left = 0;
        for (const b of C.beats) {
          if (b.done) continue; left++; if (C.t < b.at) continue;
          if (!b.list) { b.list = b.make().map(o => Object.assign(o, { fox: true, t: 0, dur: b.dur })); C.tele.list.push(...b.list); state.tele.push(...b.list); sfx.warn(); }
          const s = C.t - b.at; for (const tl of b.list) { tl.t = s; if (b.follow && s < b.follow && !state.p.dead) { tl.cx = state.p.x; tl.cy = state.p.y; } }
          if (s >= b.dur) { b.done = true; left--; T.land(R, C, b); }
        }
        if (!left) { f.tele = null; R.hard = null; R.hardCd = tune.tier_hard_cd * (0.85 + rng() * 0.3); f.act = 0.4; } return;
      }
      if ((R.hardCd -= dt) > 0 || dazed || f.tele || f.leap || f.run || f.pile || f.chain > 0 || f.wait > 0 || R.chain > 0 || R.rush > 0 || R.split > 0 || R.sun > 0 || R.darkT > 0 || (Q.busy && Q.busy(R))) return;
      const tele = f.tele = { fox: true, name: Q.name, kind: 'hard', t: 0, dur: 1e9, list: [], dx: 0, dy: 1 }; R.hard = { t: 0, tele, safe: Q.safe, beats: Q.beats(R, f, state.p) }; if (!R.hardTold) { R.hardTold = true; toast(`${Q.name}! ${Q.say}`, COL[3], 3.5); }
    },
    land(R, C, b) {
      const f = R.boss, got = new Set(); state.tele = state.tele.filter(tl => !b.list.includes(tl)); C.tele.list = C.tele.list.filter(tl => !b.list.includes(tl)); f.act = 0.35; sfx.hit(); state.shake = Math.max(state.shake, 6); const c = TYPE_COL[f.type] || '#ffb070';
      for (const tl of b.list) {
        if (tl.shape === 'line') for (let i = 0; i < tl.len; i += 70) burst(tl.x + tl.dx * i, tl.y + tl.dy * i - 16, c, 4, 170); else { burst(tl.cx, tl.cy - 12, c, 14, 230); fxAdd(null, { k: 'ring', x: tl.cx, y: tl.cy, r: tl.r, col: [255, 170, 110], t: 0, life: 0.35 }); }
        for (const x of friends()) if (!got.has(x) && inTele(tl, x) && !(C.safe && C.safe(R, x))) { got.add(x); hurtFriend(x, f.atk, f.type, tune.tier_hard_mult); }
      }
    },
  };
  // 예고 모양
  const line = (x, y, a, len, w) => ({ shape: 'line', x, y, dx: Math.cos(a), dy: Math.sin(a), len, w }), through = (p, a, len, w) => line(p.x - Math.cos(a) * len / 2, p.y - Math.sin(a) * len / 2, a, len, w), circle = (x, y, r) => ({ shape: 'circle', cx: x, cy: y, r });
  const gatesOf = R => REGION.LAIR_GATES.map(([x, y], i) => ({ i, x: (x + 0.5) * TS, y: (y + 0.5) * TS })), spin = (f, n, len, w, a0) => Array.from({ length: n }, (_, i) => line(f.x, f.y, a0 + i / n * TAU, len, w));
  /** 보스마다 하나씩. beats는 박자의 목록: at 시작하는 때, dur 예고하는 시간, make 그때 만드는 모양, follow 그동안 사냥꾼을 따라간다. busy면 미루고, safe인 사람은 다치지 않는다 */
  const HARD = {
    fox: { name: '아홉 꼬리 불길', say: '줄기 사이에 서세요', beats: (R, f) => { const a = rng() * TAU; return [{ at: 0, dur: 1.5, make: () => spin(f, 9, 760, 58, a) }]; } },
    bul: { name: '쇳조각 비', say: '먼저 떨어진 자리로 옮기세요', beats: (R, f, p) => { const x = p.x, y = p.y, half = o => () => { const L = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if ((i + j + 4) % 2 === o) L.push(circle(x + i * 128, y + j * 104, 80)); return L; }; return [{ at: 0, dur: 1.25, make: half(1) }, { at: 0.95, dur: 1.25, make: half(0) }]; } },
    imugi: { name: '밀려오는 물결', say: '물결이 지나간 줄로 옮기세요', beats: (R, f, p) => { const x = p.x, y = p.y, s = rng() < 0.5 ? 1 : -1; return [-1, 0, 1].map((o, i) => ({ at: i * 0.7, dur: 1.2, make: () => [line(x - 520, y + o * s * 124, 0, 1040, 112)] })); } },
    ogong: { name: '독알 고리', say: '안에서 기다렸다가 밖으로 나가세요', beats: (R, f, p) => { const x = p.x, y = p.y; return [{ at: 0, dur: 1.2, make: () => Array.from({ length: 10 }, (_, i) => circle(x + Math.cos(i / 10 * TAU) * 190, y + Math.sin(i / 10 * TAU) * 150, 72)) }, { at: 0.95, dur: 1.2, make: () => [circle(x, y, 118)] }]; } },
    sangun: { name: '엇갈린 발톱', say: '비스듬한 틈으로 빠지세요', beats: (R, f, p) => { const a = rng() * TAU, X = o => () => [through(p, a + o, 860, 84), through(p, a + o + Math.PI / 2, 860, 84)]; return [{ at: 0, dur: 1.1, make: X(0) }, { at: 1.15, dur: 1.1, make: X(Math.PI / 4) }]; } },
    yeoksin: { name: '따라오는 역병', say: '멈추는 순간 벗어나세요', busy: R => R.fog > 0, beats: (R, f, p) => [0, 2].map(at => ({ at, dur: 1.9, follow: 1.15, make: () => [circle(p.x, p.y, 105)] })) },
    bulgae: { name: '불꼬리 십자', say: '한 칸씩 돌아가세요', beats: (R, f) => { const a = rng() * TAU; return [{ at: 0, dur: 1.25, make: () => spin(f, 4, 700, 116, a) }, { at: 1.0, dur: 1.2, make: () => spin(f, 4, 700, 116, a + Math.PI / 4) }]; } },
    geumdwaeji: { name: '금 무더기 터뜨리기', say: '무더기에서 떨어지세요', beats: R => [{ at: 0, dur: 1.6, make: () => gatesOf(R).map(g => circle(g.x, g.y, 185)) }] },
    keunbaem: { name: '꼬리 셋', say: '줄이 겹치지 않는 곳으로 가세요', busy: R => !!R.wall, beats: (R, f, p) => [{ at: 0, dur: 1.4, make: () => gatesOf(R).filter(g => g.i !== R.hole).map(g => line(g.x, g.y, Math.atan2(p.y - g.y, p.x - g.x), 640, 88)) }] },
    ogongN: { name: '어둠 속 발소리', say: '한 줄씩 옆으로 비키세요', beats: (R, f, p) => { const a = rng() * TAU; return [0, 1, 2].map(i => ({ at: i * 0.75, dur: 1.15, make: () => [through(p, a + i * TAU / 6, 1000, 104)] })); } },
    yeoksinN: { name: '문마다 부는 바람', say: '불을 켠 문 앞은 안전하다', busy: R => R.fog > 0, safe: (R, x) => gatesOf(R).some(g => R.fire[g.i] > 0 && Math.hypot(g.x - x.x, g.y - x.y) < 170), beats: (R, f, p) => [{ at: 0, dur: 1.8, make: () => gatesOf(R).filter(g => !(R.fire[g.i] > 0)).map(g => line(g.x, g.y, Math.atan2(p.y - g.y, p.x - g.x), 700, 104)) }] },
    jigwi: { name: '불 발자국', say: '멈추지 말고 달리세요', beats: (R, f, p) => [0, 1, 2, 3, 4, 5].map(i => ({ at: i * 0.4, dur: 0.95, make: () => [circle(p.x, p.y, 84)] })) },
  };
  return T;
})();
