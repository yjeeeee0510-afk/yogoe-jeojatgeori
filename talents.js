// PROTOTYPE - NOT FOR PRODUCTION
// 재주 나무 (TREE-001, 대표님 선택: B안 첫 번째 분): 길마다 다른 재주, 전직마다 둘 가운데 하나를 고르는 특기, 다시 찍기, 재주 나무 창.
// 재주와 특기의 이름·설명은 config.js의 TALENTS·PERKS, 숫자는 TALENTS의 값과 tune의 perk_*. index.html이 부를 때 그쪽의 state·tune을 쓴다.
// 3차의 새 재주·특기와 깊은 재주(모두의 재주를 10점까지)는 TREE-002.
// 저장: p.tal 찍은 점수, p.perk 전직 단계마다 고른 특기, p.talN 다시 찍은 횟수.
const PERKS = window.PERKS;
let TAL_X = false;    // 지금 베는 것이 X 기술(불칼)인가
let TAL_ECHO = false; // 불씨가 태우는 중인가: 화면을 멈추지 않고, 다른 재주를 또 부르지 않는다

// ---- 열렸나, 찍었나 ----
/** 여는 조건을 { line, tier }로 푼다. 모두가 쓰는 재주면 line이 없다 */
const talNeed = n => typeof n === 'string' ? { line: n.slice(0, -1), tier: +n.slice(-1) } : { line: null, tier: n ? 1 : 0 };
/** 지금 찍을 수 있는 재주인가. 날붙이는 견습도 배운다 */
function talLearn(k) { if (k === 'blade' && !jobT()) return true; const { line, tier } = talNeed(TALENTS[k][3]); return line ? lineT(line) >= tier : jobT() >= tier; }
/** 재주로 얻는 값. 아직 열리지 않은 재주는 0 */
const talOn = k => tal(k) && talLearn(k) ? talV(k) : 0;
/** 그 특기를 골랐고, 지금 길에서 쓸 수 있나 */
function perkOn(k) { const { line, tier } = talNeed(PERKS[k][2]); return lineT(line) >= tier && (state.p.perk || {})[tier] === k; }
/** 그 재주에 지금 찍을 수 있는 가장 많은 점수. 모두의 재주는 3차 전직 뒤에 더 깊어진다 (깊은 재주) */
const talCap = k => jobT() >= 3 && !talNeed(TALENTS[k][3]).line ? tune.tal_deep_max : tune.tal_max;
/** 고를 특기가 남은 전직 단계 (없으면 0) */
function perkOpen() { for (let t = 1; t <= Math.min(3, jobT()); t++) if (!(state.p.perk || {})[t]) return t; return 0; }
/** 견습 때 찍은 날붙이를 1차 전직한 길의 첫 재주로 옮긴다 */
function talMove() {
  const p = state.p, to = { talis: 'ink', spirit: 'call' }[p.job.line], n = tal('blade'); if (!to || !n) return;
  delete p.tal.blade; p.tal[to] = Math.min(tune.tal_max, tal(to) + n); toast(`날붙이 ${n}점이 ${josa(TALENTS[to][0], '으로/로')} 옮겨 갔다`, '#9cf0d0', 5);
}

// ---- 싸울 때 ----
/** 내 공격이 요괴 e에게 d만큼 들어갔다 */
function talHit(e, att, d) {
  if (TAL_ECHO || att !== state.p || !lineT('sword')) return;
  if (tal('stance')) att.stanceT = state.t + tune.stance_t;
  if (TAL_X && perkOn('ember')) e.burn = { n: tune.perk_ember_n, t: 1, d: d * tune.perk_ember / tune.perk_ember_n };
}
/** 구천 표식이 붙은 요괴가 X·C에 더 다치는 배율 */
const talMark = (e, aType) => e.markT > state.t && !UNITE_NOW && (aType === '불' || aType === '물') && perkOn('mark') ? 1 + tune.perk_mark : 1;
/** 마무리 천검: 체력이 적은 요괴에게 천검이 더 아픈 배율 */
const talFinish = e => perkOn('finish') && e.hp < e.hpMax * tune.perk_finish_hp ? 1 + tune.perk_finish : 1;
/** 신명: 만신굿 동안 부른 요괴의 피해 배율 */
const talZeal = () => state.allyBuff > 0 && perkOn('zeal') ? 1 + tune.perk_zeal : 1;
/** 나와 동료가 함께 덜 다치는 배율: 큰 울타리, 긴 매듭 */
const talShelter = () => (state.allyBuff > 0 && perkOn('fence') ? 1 - tune.perk_fence : 1) * (state.t < (state.p.knotT || 0) ? 1 - tune.perk_knot : 1);
/** 내가 받는 피해 배율: 굳은 자세, 물결 방패, 부적 결계, 물귀신 그늘, 천검의 그늘, 큰 울타리, 긴 매듭 */
function talGuard() {
  const p = state.p, t = state.t; let m = talShelter();
  if (t < (p.duskT || 0)) m *= 1 - tune.perk_dusk;
  if (t < (p.stanceT || 0)) m *= 1 - talOn('stance');
  if (t < (p.shieldT || 0)) m *= 1 - tune.perk_shield;
  if (t < (p.wardT || 0)) m *= 1 - tune.perk_ward;
  if (perkOn('shade') && state.calls.some(c => c.kind === 'water' && dist(c, p) < tune.perk_shade_r)) m *= 1 - tune.perk_shade;
  return m;
}
/** 구르는 동안 공격이 지나갔다 (한 번 구를 때 한 번만 센다) */
function talDodge() {
  const p = state.p, v = talOn('flow'); if (!v || p.dodged) return; p.dodged = true;
  for (const k of ['fire', 'wave']) p.cd[k] = Math.max(0, p.cd[k] - v); pop(p.x, p.y - 100, '흘렸다!', '#9ce0ff', 18);
}
/** 걷는 속도 배율 (부적 걸음) */
const talPace = () => state.t < (state.p.strideT || 0) ? 1 + talOn('stride') : 1;
/** 부적을 던졌다. 돌려주는 것은 한 번에 던진 불꽃들이 나눠 갖는 표 */
function talThrow() { state.p.strideT = state.t + tune.stride_t; return {}; }
const talRing = (r, col, life = 0.45) => state.fx.push({ k: 'ring', x: state.p.x, y: state.p.y - 10, r, col, t: 0, life });
/** 전직 전·칼의 길에서 C를 썼다 */
function talWave() { if (perkOn('shield')) { state.p.shieldT = state.t + tune.perk_shield_t; talRing(48, [150, 215, 255], 0.6); } }
const talLater = (t, fn) => (state.talQ = state.talQ || []).push({ t, fn });
/** 회오리 베기·천검을 쓴 바로 뒤 */
function talWhirl(R, mult) {
  const p = state.p, end = jobT() >= 3;
  if (end && perkOn('dusk')) { p.duskT = state.t + tune.perk_dusk_t; talRing(60, [150, 170, 255], 0.8); }
  if (perkOn('pull')) for (const e of foes()) { const d = dist(p, e); if (e.boss || d > R + tune.perk_pull_r) continue; const v = Math.max(0, d - 50) / 0.2; e.kbx = (p.x - e.x) / (d || 1) * v; e.kby = (p.y - e.y) / (d || 1) * v; e.kbt = 0.2; }
  if (perkOn('twin')) talLater(tune.perk_again, () => {
    if (p.dead) return; const atk = pStats().atk;
    for (const e of foes()) { const pad = e.boss ? 60 : 0; if (bodyDist(e, p.x, p.y, pad) <= R + pad) hurtFoe(e, p, atk, null, mult * tune.perk_twin * (end ? talFinish(e) : 1), true); }
    const art = window.SWORD_FX && SWORD_FX.make('whirl', p.x, p.y, R, 0); if (art) state.fx.push(art); else talRing(R, [160, 210, 255]); sfx.slash();
  });
}
/** 벼락 비기를 쓰기 바로 앞: e는 첫 요괴 */
function talBolt(e, mult) {
  const p = state.p;
  if (perkOn('ward')) { p.wardT = state.t + tune.perk_ward_t; talRing(54, [255, 214, 120], 0.7); }
  if (perkOn('echo')) talLater(tune.perk_again, () => {
    if (p.dead || e.dead || e.hp <= 0 || !foes().includes(e)) return;
    hurtFoe(e, p, pStats().atk, '나무', mult * tune.perk_echo, true);
    fxAdd(AFX && AFX.make('tbolt_1', e.x, e.y), { k: 'bolt', x: e.x, y: e.y - 260, x2: e.x, y2: e.y - 30, t: 0, life: 0.3, seed: rng() * 1000 }); sfx.boom();
  });
}
/** 벼락 비기에 요괴 e가 맞았다: 구천 표식, 긴 매듭 */
function talKnot(e) {
  if (perkOn('mark')) { e.markT = state.t + tune.perk_mark_t; pop(e.x, e.y - foeTop(e) - 34, '표식', '#ffd860', 18); }
  if (perkOn('knot')) { const p = state.p; if (!(p.knotT > state.t + tune.perk_knot_t - 0.01)) talRing(66, [255, 214, 120], 0.8); p.knotT = state.t + tune.perk_knot_t; }
}
/** 불꽃부가 터졌다: 한 번 던질 때 한 번만, 터진 자리 바로 옆의 요괴에게 튄다 */
function talSpark(s) {
  if (!s.cast || s.cast.done || !perkOn('spark')) return;
  const pad = e => e.boss ? 50 : 0, far = e => bodyDist(e, s.x, s.y, pad(e), 30) - pad(e), all = foes(); if (!all.some(e => far(e) < fireR())) return; // 맞은 요괴가 있어야 튄다
  const near = all.filter(e => far(e) >= fireR() && far(e) < fireR() + tune.perk_spark_r && !unseen(e)).sort((a, b) => far(a) - far(b))[0]; if (!near) return;
  s.cast.done = true; for (let i = 1; i < 6; i++) burst(s.x + (near.x - s.x) * i / 6, s.y + (near.y - 30 - s.y) * i / 6, '#ffb040', 2, 40);
  hurtFoe(near, state.p, s.atk * tune.perk_spark, '불', 1, true);
}
/** 물결부에 맞았다 */
function talWet(e) { if (perkOn('wet') && !e.boss) { e.wetT = state.t + tune.perk_wet_t; burst(e.x, e.y - 10, '#7cc4ff', 6, 60); } }
/** 젖은 요괴는 걸음만 느려진다. b는 그 요괴의 능력치 */
const talSlow = (e, b) => e.wetT > state.t ? Object.create(b, { speed: { value: b.speed * (1 - tune.perk_wet) } }) : b;
/** 요괴 c를 불러냈다 */
function talCall(c) {
  if (c.kind !== 'wisp' || !perkOn('blast')) return; const r = tune.perk_blast_r, grow = (1 + tune.call_grow * Math.max(0, jobT() - 1)) * (1 + talV('bond')) * xcBoon() * talZeal();
  fxAdd(AFX && AFX.sized('sfire', r, tune.wisp_r, c.x, c.y), { k: 'boom', x: c.x, y: c.y - 10, r, t: 0, life: 0.3 }); STRIP = tune.call_strip;
  for (const f of foes()) { const pad = f.boss ? 60 : 0; if (bodyDist(f, c.x, c.y, pad) < r + pad) hurtFoe(f, c, pStats().atk, c.type, tune.wisp_mult * tune.perk_blast * grow, true); }
  STRIP = 1;
}
/** 비기로 동료 a가 일어난다. 더 채워 줄 체력을 돌려준다 */
function talRise(a, hpMax) { if (perkOn('repay')) a.rageT = state.t + tune.perk_repay_t; return hpMax * talOn('link'); }
/** 되갚는 넋: 일어난 동료의 공격 배율 */
function talRage(m) { const a = state.allies.find(x => x.m === m); return a && a.rageT > state.t && perkOn('repay') ? 1 + tune.perk_repay : 1; }
/** 나누는 넋: 요괴의 길 비기를 썼다 */
function talShare() { if (!perkOn('share')) return; const p = state.p, mx = pStats().hpMax, h = Math.min(mx - p.hp, Math.round(mx * tune.perk_share)); if (h > 0) { p.hp += h; pop(p.x, p.y - 90, `+${Math.round(h)}`, UI.green, 22); } }
/** 한 걸음마다: 타는 불씨, 조금 뒤에 나오는 둘째 회오리·벼락 */
function talTick(dt) {
  for (const e of foes()) { const B = e.burn; if (!B) continue; B.t -= dt; if (B.t > 0 || e.roarT > 0) continue;
    B.t += 1; if (--B.n <= 0) e.burn = null; burst(e.x, e.y - 40, '#ff9a40', 8, 90);
    TAL_ECHO = true; try { hurtFoe(e, state.p, B.d + (e.def || 0) * tune.def_factor, null, 1, true); } finally { TAL_ECHO = false; } } // 방어력은 불칼이 맞을 때 이미 뺐다
  if (!state.talQ || !state.talQ.length) return;
  const now = []; state.talQ = state.talQ.filter(q => (q.t -= dt) > 0 || !now.push(q)); now.forEach(q => q.fn());
}

// ---- 다시 찍기 (훈장 어른의 전직 창) ----
const talSpent = () => Object.values(state.p.tal || {}).reduce((a, b) => a + b, 0);
/** 훈장 어른의 전직 창에 붙는 줄 */
function talRows() {
  const p = state.p, S = state.shop, n = talSpent(), any = n || Object.keys(p.perk || {}).length, cost = p.talN ? p.lv * tune.tal_reset_gold : 0, at = jobRows().length;
  if (S.i !== at) S.sure = false;
  return [{ name: `${S.sure ? '정말 ' : ''}재주 다시 찍기 (${cost ? cost + '엽전' : '첫 번은 무료'})`, desc: `찍은 재주 ${n}점과 고른 특기를 모두 되돌린다. 처음부터 다시 고를 수 있다`, cost: !any ? null : S.sure ? cost : 0, none: '되돌릴 재주가 없구나. 먼저 찍어 보고 오너라.',
    buy: () => {
      if (!S.sure) { S.sure = true; S.msg = `재주 ${n}점과 특기를 모두 내려놓겠느냐? ${cost ? `${cost}엽전이 든다. ` : '이번 한 번은 그냥 해 주마. '}한 번 더 고르면 되돌린다.`; return; }
      S.sure = false; p.tal = {}; p.perk = {}; p.talN = (p.talN || 0) + 1; p.hp = Math.min(p.hp, pStats().hpMax); syncAllies(); for (const a of state.allies) a.hp = Math.min(a.hp, allyStats(a.m).hpMax);
      S.msg = `다 내려놓았다. 남은 재주 ${talPts()}점, 천천히 다시 골라 보거라.`; sfx.quest();
    } }];
}

// ---- 예전 저장 ----
/** 재주 나무가 생기기 전 저장이면 한 벌 따로 남기고, 못 쓰게 된 날붙이 점수를 돌려준다. d는 읽은 저장 */
function loadTalents(d) {
  if ((d.skills || 1) >= 4) return; const tree = (d.skills || 1) === 3; // 재주 나무는 있고 3차 특기가 없던 저장
  const KEY = SAVE_KEY + (tree ? '-before-tier3' : '-before-tree'); try { if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, localStorage.getItem(SAVE_KEY)); } catch (e) { /* 자리가 없으면 따로 남기지 못한다 */ }
  if (tree) { if (jobT() >= 3) toast(`3차 특기와 깊은 재주가 열렸어요 · ${keyN(K('hunter') + ' 사냥꾼 창', '메뉴의 사냥꾼')}에서 골라 보세요`, '#9cf0d0', 8); return; }
  const p = state.p, n = jobT() && !lineT('sword') ? tal('blade') : 0; if (n) delete p.tal.blade;
  toast(`재주 나무가 생겼어요 · ${keyN(K('hunter') + ' 사냥꾼 창', '메뉴의 사냥꾼')}${perkOpen() ? '에서 특기를 골라 보세요' : ''}${n ? ` (날붙이 ${n}점은 돌려드렸어요)` : ''}`, '#9cf0d0', 8);
}

// ---- 재주 나무 창 ----
const PERK_COL = '#9cf0d0', treeTal = (line, tier) => Object.keys(TALENTS).filter(k => TALENTS[k][3] === line + tier), treePerk = (line, tier) => Object.keys(PERKS).filter(k => PERKS[k][2] === line + tier);
/** 창에 놓이는 칸들: { k 재주 } 또는 { perk 특기 }와 자리 */
function treeNodes() {
  const L = jobL() && state.p.job.line, common = Object.keys(TALENTS).filter(k => !talNeed(TALENTS[k][3]).line).concat(L ? [] : ['blade']);
  const out = common.map((k, i) => ({ k, x: 180, y: 166 + i * 52, w: 240, h: 48 }));
  if (L) for (let t = 1; t <= 3; t++) [...treeTal(L, t).map(k => ({ k })), ...treePerk(L, t).map(perk => ({ perk, tier: t }))].forEach((n, i) => out.push({ ...n, x: 440 + i * 166, y: 166 + (t - 1) * 124, w: 160, h: 86 }));
  return out;
}
/** 재주 나무 창을 연다. 고를 특기가 있으면 그 칸부터 */
function treeOpen() { const t = perkOpen(); state.menu.tree = { i: t ? Math.max(0, treeNodes().findIndex(n => n.tier === t)) : 0, armed: false }; sfx.ok(); }
const treeSel = () => { const T = state.menu.tree, N = treeNodes(); return N[T.i = Math.min(T.i, N.length - 1)]; };
/** 고른 칸에서 결정을 누르면 할 일의 이름 */
const treeAct = () => treeSel().perk ? '고르기' : '찍기';
/** 고른 칸의 지금 사정: [글, 할 수 있나] */
function treeState(n) {
  const p = state.p, need = talNeed(n.perk ? PERKS[n.perk][2] : TALENTS[n.k][3]), nth = `${need.tier}차 전직 뒤에 열린다`;
  if (n.perk) { const got = (p.perk || {})[n.tier]; return got === n.perk ? ['지금 쓰는 특기', false] : got ? ['다른 특기를 골랐다 · 바꾸려면 훈장 어른께 다시 찍기', false] : jobT() < n.tier ? [nth, false] : ['둘 중 하나만 고를 수 있다 · 점수는 들지 않는다', true]; }
  const cap = talCap(n.k), deep = !need.line && cap === tune.tal_max;
  return tal(n.k) >= cap ? [deep ? `끝까지 올렸다 · 3차 전직 뒤에는 ${tune.tal_deep_max}점까지` : '끝까지 올렸다', false] : !talLearn(n.k) ? [nth, false] : talPts() <= 0 ? ['재주 점수가 없다 · 레벨이 오를 때마다 한 점', false] : [tal(n.k) >= tune.tal_max ? '한 점을 쓴다 · 깊은 재주는 한 점의 효과가 절반이다' : '한 점을 쓴다', true];
}
/** 고른 칸에 점수를 쓰거나 특기를 정한다 */
function treePick() {
  const n = treeSel(), p = state.p, [why, ok] = treeState(n); if (!ok) { toast(why, UI.dim, 2); return; }
  if (n.perk) { p.perk = { ...p.perk, [n.tier]: n.perk }; sfx.rare(); toast(`특기 「${PERKS[n.perk][0]}」`, UI.gold, 2); }
  else { p.tal[n.k] = tal(n.k) + 1; sfx.loot(); toast(`${TALENTS[n.k][0]} ${tal(n.k)}단계`, PERK_COL, 1.5); }
  save();
}
/** 열려 있는 동안의 조작: 방향키로 가장 가까운 칸, F로 결정, Esc로 뒤로 */
function treeUpdate() {
  const M = state.menu, T = M.tree; if (pressed('Escape')) { M.tree = null; sfx.ok(); return; }
  for (const [key, dx, dy] of [['ArrowUp', 0, -1], ['ArrowDown', 0, 1], ['ArrowLeft', -1, 0], ['ArrowRight', 1, 0]]) if (navKey(key)) {
    const N = treeNodes(), a = treeSel(), c = n => [n.x + n.w / 2, n.y + n.h / 2], [ax, ay] = c(a); let best = -1, bd = 1e9;
    N.forEach((n, i) => { const [x, y] = c(n), go = (x - ax) * dx + (y - ay) * dy, off = Math.abs((x - ax) * dy) + Math.abs((y - ay) * dx); if (go < 20) return; const d = go + off * 3; if (d < bd) { bd = d; best = i; } });
    if (best >= 0) { T.i = best; T.armed = true; sfx.ok(); }
  }
  if (pressed('Enter') || pressed('KeyZ')) treePick();
}
const treePips = (k, x, y, on) => { const n = talCap(k), s = tune.tal_max * 21 / n; for (let j = 0; j < n; j++) { ctx.fillStyle = j < tal(k) ? (!on ? '#5c7a78' : j < tune.tal_max ? PERK_COL : UI.gold) : '#141830'; ctx.fillRect(x + j * s, y, s - (n > tune.tal_max ? 2.5 : 4), 10); } }; // 깊은 재주는 금빛
/** 재주 나무 창을 그린다 */
function drawTalTree() {
  const M = state.menu, T = M.tree, L = jobL(), sel = treeSel(), N = treeNodes(), tch = isTouchUI(), pts = talPts();
  hotClear(); box(160, 70, 960, 580); winClose(1120, 70);
  textO(`재주 나무 · ${L ? L.name : JOBS.start}`, 186, 108, 24, UI.gold, 'left', true); textO(`남은 점수 ${pts}`, 1076, 108, 18, pts > 0 ? PERK_COL : UI.dim, 'right', true);
  textO('모두의 재주', 184, 148, 15, UI.text, 'left', true);
  if (L) for (let t = 1; t <= 3; t++) {
    const y = 166 + (t - 1) * 124, on = jobT() >= t; ctx.fillStyle = on ? L.col : '#3a4070'; if (t < 3) ctx.fillRect(768, y + 86, 4, 30); ctx.fillRect(440, y - 8, 658, 2);
    textO(`${t}차 · ${L.names[t - 1]}`, 442, y - 19, 15, on ? L.col : UI.dim, 'left', true); text(on && !(state.p.perk || {})[t] ? '특기 둘 중 하나를 고르세요' : '특기 · 둘 중 하나', 1096, y - 19, 13, on && !(state.p.perk || {})[t] ? UI.gold : UI.dim, 'right');
  } else {
    text('1차 전직(훈장 어른) 때 고르는 길마다 다른 재주와 특기가 열립니다', 442, 148, 14, UI.dim, 'left');
    Object.entries(JOBS.lines).forEach(([k, W], i) => { const x = 440 + i * 222; box(x, 166, 214, 358); textO(W.name, x + 107, 194, 18, W.col, 'center', true);
      [1, 2].forEach((t, j) => { const y = 226 + j * 150; textO(`${t}차 재주`, x + 18, y, 13, UI.gold, 'left', true); treeTal(k, t).forEach((q, n) => text(TALENTS[q][0], x + 26, y + 22 + n * 20, 14, UI.text, 'left'));
        textO(`${t}차 특기 (둘 중 하나)`, x + 18, y + 68, 13, UI.gold, 'left', true); treePerk(k, t).forEach((q, n) => text(PERKS[q][0], x + 26, y + 90 + n * 20, 14, UI.text, 'left')); }); });
  }
  N.forEach((n, i) => {
    const on = i === T.i, D = n.perk ? PERKS[n.perk] : TALENTS[n.k], got = n.perk && (state.p.perk || {})[n.tier], mine = got && got === n.perk, open = n.perk ? jobT() >= n.tier && (!got || mine) : talLearn(n.k);
    box(n.x, n.y, n.w, n.h, on); if (mine) { ctx.fillStyle = 'rgba(240,192,96,0.22)'; ctx.fillRect(n.x + 8, n.y + 8, n.w - 16, n.h - 16); }
    const col = !open ? UI.dim : mine ? UI.gold : UI.text;
    if (n.w > 200) { textO(D[0], n.x + 18, n.y + 25, 16, col, 'left', true); treePips(n.k, n.x + 120, n.y + 19, open); }
    else { textO(D[0], n.x + 80, n.y + 32, 15, col, 'center', true); if (n.perk) text(mine ? '✔ 고른 특기' : open ? '고를 수 있다' : got ? '—' : `${n.tier}차 뒤`, n.x + 80, n.y + 60, 13, mine ? UI.gold : open ? PERK_COL : UI.dim); else treePips(n.k, n.x + 29, n.y + 55, open); }
    hot(n.x, n.y - 2, n.w, n.h + 4, () => { if (T.i === i && T.armed) hit.add('Enter'); else { T.i = i; T.armed = true; sfx.ok(); } });
  });
  // 고른 칸의 설명
  const D = sel.perk ? PERKS[sel.perk] : TALENTS[sel.k], [why, ok] = treeState(sel); box(176, 540, 928, 96);
  textO(D[0], 198, 567, 19, UI.gold, 'left', true); ctx.font = `bold 19px ${FONT}`; text(sel.perk ? '특기' : `${tal(sel.k)}/${talCap(sel.k)}단계 · 한 점마다`, 212 + ctx.measureText(D[0]).width, 568, 13, UI.dim, 'left');
  text(D[1], 198, 592, 15, UI.text, 'left'); text(why, 198, 615, 13, ok ? PERK_COL : UI.dim, 'left');
  if (ok) winBtn(keyN(K('act') + ' ', '') + (sel.perk ? '이 특기 고르기' : '한 점 찍기'), 906, 562, 176, 52, 'Enter');
  else if (!tch) text('방향키: 고르기 · Esc: 뒤로', 1084, 588, 13, UI.dim, 'right');
}
/** 사냥꾼 창 오른쪽: 지금까지 찍은 재주와 특기, 재주 나무를 여는 버튼 */
function drawTreeCard() {
  const x = 720, L = jobL(), got = Object.keys(TALENTS).filter(tal), pts = talPts(), open = perkOpen(), two = got.length > 9, rows = two ? Math.ceil(got.length / 2) : got.length;
  box(x, 148, 376, 488); hot(x, 148, 376, 488, () => treeOpen()); textO('재주와 특기', x + 20, 180, 20, UI.gold, 'left', true); textO(`남은 점수 ${pts}`, x + 356, 180, 16, pts > 0 ? PERK_COL : UI.dim, 'right', true);
  if (!got.length) text('아직 찍은 재주가 없다', x + 20, 220, 14, UI.dim, 'left');
  got.forEach((k, i) => { const cx = x + 20 + (two && i >= rows ? 176 : 0), y = 214 + (two ? i % rows : i) * 25; text(TALENTS[k][0], cx, y, 15, UI.text, 'left'); textO(`${tal(k)}/${talCap(k)}`, two ? cx + 160 : x + 356, y, 14, tal(k) >= talCap(k) ? UI.gold : PERK_COL, 'right', true); });
  ctx.fillStyle = UI.frame; ctx.fillRect(x + 16, 436, 344, 1); textO('특기', x + 20, 459, 16, UI.gold, 'left', true);
  if (!L) text('1차 전직 뒤에 고른다', x + 356, 459, 14, UI.dim, 'right');
  else [1, 2, 3].forEach((t, i) => { const k = (state.p.perk || {})[t]; text(`${t}차`, x + 20, 485 + i * 26, 14, UI.dim, 'left'); text(k ? PERKS[k][0] : jobT() >= t ? '고를 수 있다!' : `${t}차 전직 뒤`, x + 60, 485 + i * 26, 15, k ? UI.text : jobT() >= t ? UI.gold : UI.dim, 'left'); });
  winBtn(keyN(K('act') + ' ', '') + '재주 나무' + (open ? ' · 특기 고르기' : pts > 0 ? ` · ${pts}점 남음` : ''), x + 20, 562, 336, 54, () => treeOpen(), open || pts > 0 ? UI.gold : UI.text, 18);
}
