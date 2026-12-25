// PROTOTYPE - NOT FOR PRODUCTION
// 끝없는 도깨비 굴 (REPEAT-CONTENT-001): 도깨비 굴의 가장 안쪽 방에서 층을 내려가며 싸운다. 층마다 요괴가 세지고,
// 비울 때마다 복을 하나 고른다. 쓰러져도 그때까지 받은 것은 그대로다. 숫자는 모두 config.js의 cave_*.
// index.html보다 먼저 읽고, 부를 때 그쪽의 state·pStats·makeEnemy·box·text를 쓴다.
const CAVE_ROOM = { x0: 137.5, x1: 154.5, y0: 6, y1: 21, cx: 145.5, cy: 14 };
const cavePct = v => `${Math.round(v * 100)}%`;
const BLESS = {
  atk: { name: '날 선 칼', short: '공격', say: () => `공격 +${cavePct(tune.cave_b_atk)}` },
  hp: { name: '두꺼운 살갗', short: '체력', say: () => `최대 체력 +${cavePct(tune.cave_b_hp)}` },
  ally: { name: '벗의 기운', short: '동료', say: () => `동료 체력·공격 +${cavePct(tune.cave_b_ally)}` },
  crit: { name: '매의 눈', short: '치명', say: () => `치명타 +${cavePct(tune.cave_b_crit)}` },
  roll: { name: '가벼운 발', short: '구르기', say: () => `구르기 대기 −${cavePct(tune.cave_b_roll)}` },
  art: { name: '이어지는 비기', short: '비기', need: () => jobT() > 0, say: () => `비기 대기 −${tune.cave_b_art}초` },
  unite: { name: '한마음', short: '합동', need: () => jobT() > 0, say: () => `합동 게이지 +${cavePct(tune.cave_b_unite)}` },
  eat: { name: '도깨비 먹성', short: '먹성', say: () => `요괴를 쓰러뜨릴 때 체력 ${cavePct(tune.cave_b_eat)} 되찾기` },
  potion: { name: '약초 주머니', short: '약재', once: true, say: () => `${POT_NAME[tune.pot_t_cave]} 약재 ${tune.cave_b_potion}개를 바로 받기` },
};
const CAVE_GIFTS = { // 처음 닿은 층에 한 번씩
  5: ['봉인부 5개', p => { p.seals += 5; }],
  10: ['푸른 기운의 노리개 · 칭호 「굴을 엿본 자」', p => { p.bag.push(makeCharm(p.lv + 1, 2)); state.title = '굴을 엿본 자'; }],
  15: ['쇳조각 30', p => { p.shards = (p.shards || 0) + 30; }],
  20: ['보랏빛 장비 · 칭호 「도깨비의 손님」', p => { p.bag.push(makeGear(p.lv + 2, 3)); state.title = '도깨비의 손님'; }],
  25: ['보랏빛 동료 장신구', p => { p.bag.push(makeAllyGear(p.lv, 3)); }],
  30: ['보랏빛 노리개 · 칭호 「굴의 주인」', p => { p.bag.push(makeCharm(p.lv + 2, 3)); state.title = '굴의 주인'; }],
};
const CAVE_FAR = ['엽전 500 · 쇳조각 30 · 불씨 1 · 달 뜬 우물물 1', p => { p.gold += 500; p.shards = (p.shards || 0) + 30; giveGrowth({ ember: 1, moon: 1 }, '깊은 굴'); }]; // 40층부터 10층마다
const CAVE_LINES = { sword: '칼의 길', talis: '부적의 길', spirit: '요괴의 길', none: '견습' };

/** 지금 끝없는 굴 안인가 */
function inEndless() { return !!(state && state.dun && state.dun.endless); }
/** 끝없는 굴은 도깨비 굴을 한 번 비우면 열린다 */
function caveOpen() { return state.stats.dunBest > 0; }
/** 지금 쌓인 복 k의 효과. 굴 밖에서는 늘 0 */
function blessV(k) { return inEndless() ? (state.dun.bless[k] || 0) * tune['cave_b_' + k] : 0; }
/** 기록: { best, by: {길: 층}, w, wbest, got: [받은 층] } */
function caveRec() { return state.cave = Object.assign({ best: 0, by: {}, w: 0, wbest: 0, got: [] }, state.cave); }
/** 이번 주에 가장 깊이 비운 층 */
function caveWeek() { const R = caveRec(); return R.w === weekNo() ? R.wbest : 0; }
const caveGift = f => CAVE_GIFTS[f] || (f >= 40 && f % 10 === 0 ? CAVE_FAR : null);
const caveBoss = f => f % tune.cave_boss_every === 0;
const nextGift = () => { const R = caveRec(); for (let f = 5; ; f += 5) if (caveGift(f) && !R.got.includes(f)) return f; };

function openCave() { state.caveWin = { page: 'door', i: 0, t: 0 }; state.mode = 'cave'; down.clear(); sfx.ok(); }
function startEndless() {
  const p = state.p; if (p.lv < tune.dun_min_lv) { toast(`도깨비 굴은 레벨 ${tune.dun_min_lv}부터 들어갈 수 있어요`, UI.dim, 2.5); return; }
  state.dun = { endless: true, floor: 1, cleared: 0, lv: p.lv, room: 2, t: 0, gap: 1.5, spawned: false, bots: [], bless: {}, picks: [], gold: 0, xp: 0, gifts: [], best0: caveRec().best, done: false };
  potCaveIn(state.dun); p.x = CAVE_ROOM.cx * TS; p.y = 19 * TS; p.hp = pStats().hpMax;
  state.shots = []; state.tele = []; state.allies.forEach((a, i) => { a.down = 0; a.hp = allyStats(a.m).hpMax; a.x = p.x - 50 + i * 100; a.y = p.y + 40; });
  sfx.warn(); toast('끝없는 도깨비 굴 · 1층', '#9cf0d0', 3); events.push({ t: 'cave_start' });
}
/** 한 층의 요괴를 낸다. 레벨은 들어올 때의 사냥꾼 레벨, 체력과 공격은 층마다 곱으로 는다 */
function caveSpawn(D) {
  const f = D.floor, boss = caveBoss(f), n = boss ? 3 : Math.min(tune.cave_n_max, tune.cave_n + Math.floor(f / 5)), ks = knownKinds(), p = state.p, C = CAVE_ROOM;
  for (let i = 0; i < n; i++) {
    let x = C.cx * TS, y = C.cy * TS;
    for (let q = 0; q < 40; q++) { x = (C.x0 + rng() * (C.x1 - C.x0)) * TS; y = (C.y0 + rng() * (C.y1 - C.y0)) * TS; if (!blocked(x, y, 24, 'enemy') && Math.hypot(x - p.x, y - p.y) > 220) break; }
    const lead = boss && !i, e = makeEnemy(ks[Math.floor(rng() * ks.length)], D.lv, x, y, lead);
    e.hp = e.hpMax = e.ghost = Math.round(e.hpMax * Math.pow(1 + tune.cave_hp, f - 1) * (lead ? tune.cave_boss_hp : 1)); e.atk *= Math.pow(1 + tune.cave_atk, f - 1);
    Object.assign(e, { dun: true, cave: true, pack: -1, zone: '도깨비 굴', aggro: true, target: p, hx: C.cx * TS, hy: C.cy * TS }); state.enemies.push(e); burst(x, y - 30, '#9cf0d0', 12, 180);
    if (lead) toast(`${f}층 우두머리 · ${Y[e.kind].name}`, UI.red, 3);
  }
  if (boss) sfx.warn();
  if (f === tune.night_cave_floor && NIGHT.on()) toast('횃불이 꺼졌다 · 여기부터는 요괴가 밤 버릇을 쓴다', '#ffd890', 4);
}
const caveLeft = () => state.enemies.filter(e => e.dun && !e.dead);
/** 도깨비 먹성: 요괴를 쓰러뜨리면 체력을 되찾는다 */
function caveKill() {
  const v = blessV('eat'), p = state.p; if (!v || p.dead) return;
  const m = pStats().hpMax, h = Math.round(m * v); if (p.hp < m) { p.hp = Math.min(m, p.hp + h); pop(p.x, p.y - 90, `+${h}`, UI.green, 18); }
}
function caveUpdate(dt) {
  const D = state.dun, p = state.p; if (p.dead) return; D.t += dt; if (NIGHT.on()) NIGHT.tick(dt);
  if (!D.spawned) { D.gap -= dt; if (D.gap <= 0) { caveSpawn(D); D.spawned = true; } return; }
  for (const e of caveLeft()) if (!e.target && e.st !== 'seal') { e.st = 'idle'; e.target = p; e.aggro = true; } // 좁은 방이라 놓치지 않는다
  if (!caveLeft().length) caveClear(D);
}
/** 층을 비웠다: 보상과 기록을 그 자리에서 저장하고 복을 고르게 한다 */
function caveClear(D) {
  const p = state.p, f = D.floor, R = caveRec(), line = jobT() ? p.job.line : 'none', w = weekNo();
  D.cleared = f; R.best = Math.max(R.best, f); R.by[line] = Math.max(R.by[line] || 0, f); if (R.w !== w) { R.w = w; R.wbest = 0; } R.wbest = Math.max(R.wbest, f);
  p.gold += tune.cave_gold; D.gold += tune.cave_gold;
  if (f <= tune.cave_xp_floors) { const x = Math.round(xpNeed(p.lv) * tune.cave_xp); D.xp += x; gainXp(x); }
  const m = pStats().hpMax; p.hp = Math.min(m, p.hp + m * tune.cave_rest);
  if (caveBoss(f)) potAdd(tune.pot_t_cave, Math.max(0, Math.min(tune.cave_boss_potions, tune.cave_potions - potAll())));
  state.allies.forEach(a => { const am = allyStats(a.m).hpMax; a.down = 0; a.hp = Math.min(am, Math.max(0, a.hp) + am * tune.cave_ally_rest); });
  const G = caveGift(f); let gift = null;
  if (G && !R.got.includes(f)) { R.got.push(f); G[1](p); D.gifts.push(`${f}층: ${G[0]}`); gift = `${f}층에 처음 닿았다 · ${G[0]}`; addChat(null, gift, '#ffd870'); sfx.rare(); }
  caveMats(f); weekBonus('cave', f, true); state.shots = []; state.tele = []; state.enemies = state.enemies.filter(e => !e.dun); sfx.quest(); events.push({ t: 'cave_floor', floor: f }); save();
  const can = Object.keys(BLESS).filter(k => (BLESS[k].once || (D.bless[k] || 0) < tune.cave_bless_max) && (!BLESS[k].need || BLESS[k].need())), out = [];
  while (out.length < 3 && can.length) out.push(can.splice(Math.floor(rng() * can.length), 1)[0]);
  state.caveWin = { page: 'pick', i: 0, t: 0, ks: out, gift }; state.mode = 'cave'; down.clear();
}
/** 복 k를 받고 다음 층으로 내려간다 */
function cavePick(k) {
  const D = state.dun, p = state.p, B = BLESS[k]; D.picks.push(k);
  if (B.once) potAdd(tune.pot_t_cave, tune.cave_b_potion); else { const r = p.hp / pStats().hpMax; D.bless[k] = (D.bless[k] || 0) + 1; p.hp = pStats().hpMax * r; }
  D.floor++; D.spawned = false; D.gap = 1.2; state.caveWin = null; state.mode = 'world'; sfx.ok(); toast(`${D.floor}층`, '#9cf0d0', 1.6);
}
/** 굴을 끝낸다. fell: 쓰러져서 나왔다 (이때는 이미 치유소 앞에 서 있다) */
function caveEnd(fell) {
  const D = state.dun, p = state.p; potCaveOut(D); state.enemies = state.enemies.filter(e => !e.dun); state.shots = []; state.tele = []; state.dun = null;
  if (!fell) { p.x = DUN_DOOR.x; p.y = DUN_DOOR.y + 50; } p.hp = pStats().hpMax;
  state.allies.forEach(a => { a.down = 0; a.hp = allyStats(a.m).hpMax; a.x = p.x - 40; a.y = p.y + 30; });
  state.caveWin = { page: 'end', i: 0, t: 0, D, fell, fresh: D.cleared > D.best0 }; state.mode = 'cave'; down.clear(); events.push({ t: 'cave_end', floor: D.cleared }); save();
}
function caveRows() {
  const w = state.caveWin, close = () => { state.caveWin = null; state.mode = 'world'; };
  if (w.page === 'door') return [
    { name: `이번 주 굴 · ${weekInfo(weekNo()).set.title}`, desc: '봇 둘과 함께 방 셋을 비운다', go: () => { close(); startDungeon(); } },
    { name: '끝없는 굴', desc: '동료와 함께 갈 수 있는 데까지 내려간다', go: () => { close(); startEndless(); } },
    { name: '그만두기', go: close }];
  if (w.page === 'pick') return [...w.ks.map(k => ({ k, name: BLESS[k].name, desc: BLESS[k].say(), go: () => cavePick(k) })), { name: '여기서 나가기', desc: '받은 보상은 모두 가지고 나간다', go: () => caveEnd(false) }];
  return [{ name: '확인', go: close }];
}
function caveWinUpdate(dt) {
  const w = state.caveWin, rows = caveRows(), n = rows.length; w.t += dt; if (w.page !== 'door' && w.t < 0.7) return; // 싸우며 누르던 키로 바로 골라지지 않게
  if (navKey('ArrowUp') && (w.i > 0 || pressed('ArrowUp'))) { w.i = (w.i + n - 1) % n; sfx.ok(); }
  if (navKey('ArrowDown') && (w.i < n - 1 || pressed('ArrowDown'))) { w.i = (w.i + 1) % n; sfx.ok(); }
  if (w.page !== 'pick' && (pressed('Escape') || pressed('Tab'))) { state.caveWin = null; state.mode = 'world'; return; }
  if (['Enter', 'Space', 'KeyZ'].some(pressed)) { sfx.ok(); rows[w.i].go(); }
}
const blessLine = D => {
  const L = Object.keys(D.bless).map(k => `${BLESS[k].short} ${D.bless[k]}`), n = D.picks.filter(k => k === 'potion').length; if (n) L.push(`약재 ${n}`); return L.join(' · ');
};
function drawCaveHud() {
  const D = state.dun, L = blessLine(D).split(' · ').filter(Boolean), rows = [L.slice(0, 5), L.slice(5)].filter(r => r.length); box(416, 10, 444, 42 + rows.length * 20);
  textO(`끝없는 굴 ${D.floor}층`, 434, 32, 18, UI.gold, 'left', true); text(D.spawned ? `남은 요괴 ${caveLeft().length}` : '내려가는 중', 842, 32, 15, UI.text, 'right');
  rows.forEach((r, i) => text(r.join(' · '), 638, 56 + i * 20, 13, '#9cf0d0', 'center'));
}
function drawCaveWin() {
  const w = state.caveWin; if (!w) return; hotClear(); const rows = caveRows(), R = caveRec(), D = state.dun || w.D, x = 330, wd = 620, y = 130, mid = x + wd / 2, h = { door: 386, pick: 420, end: 430 }[w.page]; let y0;
  ctx.fillStyle = 'rgba(11,12,22,0.55)'; ctx.fillRect(0, 0, W, H); box(x, y, wd, h); if (w.page !== 'pick') winClose(x + wd, y);
  const line = (s, yy, c = UI.text, sz = 16) => text(s, mid, yy, sz, c, 'center');
  if (w.page === 'door') {
    const by = Object.keys(CAVE_LINES).filter(k => R.by[k]).map(k => `${CAVE_LINES[k]} ${R.by[k]}층`).join(' · '), f = nextGift();
    textO('도깨비 굴', mid, y + 38, 26, UI.gold, 'center', true); y0 = y + 72;
    line(R.best ? `끝없는 굴 기록 · 가장 깊이 ${R.best}층 · 이번 주 ${caveWeek()}층` : '끝없는 굴에는 아직 들어가 본 적이 없다', y + h - 88, '#9cf0d0', 15); if (by) line(by, y + h - 60, UI.dim, 14);
    line(`${f}층에 처음 닿으면: ${caveGift(f)[0]}`, y + h - 32, '#ffd870', 14);
  } else if (w.page === 'pick') {
    textO(`${D.floor}층을 비웠다`, mid, y + 38, 26, UI.gold, 'center', true); y0 = y + 104;
    line(w.gift || `복을 하나 고르면 ${D.floor + 1}층으로 내려간다${caveBoss(D.floor + 1) ? ' · 다음은 우두머리' : ''}`, y + 74, w.gift ? '#ffd870' : UI.text, 15);
    line(blessLine(D) || '아직 고른 복이 없다', y + h - 34, '#9cf0d0', 13);
  } else {
    textO(w.fell ? `${D.cleared + 1}층에서 쓰러졌다` : '굴에서 나왔다', mid, y + 38, 24, w.fell ? '#ff9a8a' : UI.gold, 'center', true);
    textO(`${D.cleared}층`, mid, y + 96, 48, UI.gold, 'center', true); line(w.fresh ? '새 기록!' : `가장 깊은 기록 ${R.best}층`, y + 142, w.fresh ? '#9cf0d0' : UI.dim);
    line(`엽전 +${D.gold} · 경험치 +${D.xp} · ${Math.floor(D.t / 60)}분 ${Math.floor(D.t % 60)}초`, y + 178); line(`고른 복: ${blessLine(D) || '없음'}`, y + 210, '#9cf0d0', 13);
    D.gifts.slice(-4).forEach((g, i) => line(g, y + 242 + i * 24, '#ffd870', 14)); line('얻은 것은 모두 그대로 가진다', y + 346, UI.dim, 14); y0 = y + 366;
  }
  for (const [i, r] of rows.entries()) {
    const on = i === w.i, rh = r.desc ? 56 : 40; ctx.fillStyle = on ? 'rgba(255,214,120,0.18)' : 'rgba(255,255,255,0.04)'; ctx.fillRect(x + 24, y0, wd - 48, rh); hotRow(x + 24, y0, wd - 48, rh + 4, i, () => w.i, v => { w.i = v; });
    const have = r.k && D.bless[r.k] ? ` (지금 ${D.bless[r.k]}번)` : '';
    textO((on ? '▶ ' : '') + r.name + have, r.desc ? x + 44 : mid, y0 + 20, 18, on ? UI.gold : UI.text, r.desc ? 'left' : 'center', true);
    if (r.desc) text(r.desc, x + 44, y0 + 42, 14, on ? '#c8d8ff' : UI.dim, 'left'); y0 += rh + 6;
  }
}
