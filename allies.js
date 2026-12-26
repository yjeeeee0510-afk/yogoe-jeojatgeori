// PROTOTYPE - NOT FOR PRODUCTION
// 동료 창 고치기 (ALLY-WIN-001): 장신구 골라 끼우기·떼기·모두 거두기, 정렬과 잠금, 안 쓰는 동료를 '기운 구슬'로 바꾸고 다른 동료에게 주기.
// 구슬은 가방에 쌓이는 물건이고 수는 state.p.orbs 하나다. 가방 창에서는 feedOpen()을 부르고, 칸 그림은 orbPic, 설명은 ORB_DESC를 쓴다. 숫자는 config.js의 orb_*.
const ORB_NAME = '기운 구슬', ORB_COL = '#8ce8d8';
const orbN = () => state.p.orbs || 0;
const ORB_DESC = () => `안 쓰는 동료를 바꾸면 얻는다. 동료에게 주면 하나에 경험치 ${tune.orb_xp}만큼 자란다`;

// ---- 셈 ----
/** 1레벨부터 lv레벨까지 자라는 데 든 동료 경험치 */
function allyCum(lv) { let s = 0; for (let i = 1; i < lv; i++) s += allyNeed(i); return s; }
/** 이 동료를 바꾸면 나오는 구슬 수: 잡을 때 레벨의 몫은 조금(orb_base), 데리고 다니며 키운 몫은 많이(orb_keep) */
function orbsFor(m) {
  const wild = allyCum(Math.min(m.lv0 || m.lv, m.lv)), grown = allyCum(m.lv) - wild + m.xp;
  return Math.max(1, Math.floor((wild * tune.orb_base + grown * tune.orb_keep) / tune.orb_xp));
}
/** m을 n레벨 올리는 데 드는 구슬 수 */
const orbCost = (m, n) => Math.ceil((allyCum(m.lv + n) - allyCum(m.lv) - m.xp) / tune.orb_xp);
/** 지금 가진 구슬로 올릴 수 있는 레벨 수. 최고 레벨은 넘지 않는다 */
function orbLevels(m) { let n = 0, need = -m.xp; const have = orbN() * tune.orb_xp; while (m.lv + n < tune.ally_lv_max && need + allyNeed(m.lv + n) <= have) { need += allyNeed(m.lv + n); n++; } return n; }
/** 왜 못 바꾸나. 바꿀 수 있으면 '' */
const orbWhy = m => state.party.includes(m) ? '데리고 다니는 동료는 바꿀 수 없다. 먼저 보관함으로 보내세요' : m.lock ? `잠근 동료는 바꿀 수 없다. ${keyN(KJ('ally', '으로/로'), '[잠금 풀기]로')} 풀 수 있어요` : !state.box.includes(m) ? '보관함에 없는 동료' : '';

// ---- 하는 일 ----
/** 장신구를 끼운다. it이 null이면 떼기만 한다. 끼고 있던 것은 가방으로 돌아온다 */
function eqPut(m, it) { const p = state.p; if (it && !p.bag.includes(it)) return false; if (it) p.bag = p.bag.filter(x => x !== it); if (m.eq) p.bag.push(m.eq); m.eq = it; syncAllies(); return true; }
/** 보관함 동료의 장신구를 모두 가방으로. 거둔 수를 돌려준다 */
function eqGather() { const L = state.box.filter(m => m.eq); L.forEach(m => eqPut(m, null)); return L.length; }
/** 보관함의 동료를 구슬로 바꾼다. 못 바꾸면 0 */
function toOrbs(m) {
  if (orbWhy(m)) return 0; const n = orbsFor(m); if (m.eq) eqPut(m, null);
  state.box = state.box.filter(x => x !== m); state.p.orbs = orbN() + n; events.push({ t: 'orb_make', kind: m.kind, lv: m.lv, n }); save(); return n;
}
/** 구슬 n개를 동료에게 준다. 준 뒤 저장한다 */
function giveOrbs(m, n) {
  if (n < 1 || n > orbN() || m.lv >= tune.ally_lv_max) return false; const pops = state.pops.length;
  state.p.orbs = orbN() - n; allyXp(m, n * tune.orb_xp); state.pops.length = pops; events.push({ t: 'orb_give', kind: m.kind, lv: m.lv, n }); save(); return true; // 오른 레벨 글자가 수십 개 겹치지 않게 지운다
}
/** 저장을 읽은 뒤. 잡은 레벨을 적기 전의 동료는, 한 번도 싸우지 않았으면(경험치 0) 잡은 그대로, 싸웠으면 처음부터 키운 것으로 본다 */
function loadAllies(d) { state.p.orbs = d.orbs || 0; state.allySort = ALLY_SORT[d.allySort] ? d.allySort : 0; for (const m of [...state.party, ...state.box]) if (!m.lv0) m.lv0 = m.xp ? 1 : m.lv; }

// ---- 정렬 ----
const byLv = (a, b) => b.lv - a.lv || b.xp - a.xp;
const ALLY_SORT = [['잡은 순서', null], ['레벨', byLv], ['속성', (a, b) => Object.keys(TYPE_COL).indexOf(Y[a.kind].type) - Object.keys(TYPE_COL).indexOf(Y[b.kind].type) || byLv(a, b)], ['우두머리', (a, b) => !!b.chief - !!a.chief || byLv(a, b)]];
/** 보관함을 고른 순서대로 (저장된 순서는 바꾸지 않는다) */
function boxSorted() { const f = ALLY_SORT[state.allySort || 0][1]; return f ? state.box.slice().sort(f) : state.box; }
/** 목록에서 m을 고른 채로 둔다 */
function allyKeep(m) { const i = menuRows().findIndex(r => r.m === m); state.menu.i = i < 0 ? Math.max(0, Math.min(state.menu.i, menuRows().length - 1)) : i; }

// ---- 창 셋: eqw 장신구, conv 구슬로 바꾸기, feed 구슬 주기 ----
const allyWin = () => { const M = state.menu; return M.eqw ? 'eqw' : M.conv ? 'conv' : M.feed ? 'feed' : null; };
function allyWinClose() { const M = state.menu; M.eqw = M.conv = M.feed = null; }
const eqRows = m => [...(m.eq ? [null] : []), ...state.p.bag.filter(x => x.slot === 'ally').sort((a, b) => allyScore(b) - allyScore(a))];
const boxEq = () => state.box.filter(m => m.eq).length;
const feedL = () => [...state.party, ...boxSorted()];
/** 구슬 주기 창을 연다. 동료 창과 가방 창 어디서나 부를 수 있고, 닫으면 그 탭으로 돌아간다 */
function feedOpen(m) {
  if (!orbN()) { toast(`${ORB_NAME}이 없다 · ${keyN(`${K('allies')} 동료 창에서 ${KJ('art', '으로/로')}`, '동료 창의 [구슬로 바꾸기]로')} 안 쓰는 동료를 바꾸면 얻는다`, UI.dim, 3); return false; }
  allyWinClose(); state.menu.feed = { i: Math.max(0, feedL().indexOf(m)), n: 1, top: 0 }; sfx.ok(); return true;
}
/** 지금 고른 동료에게 줄 것: 레벨 수 lv, 구슬 수 n. 한 레벨도 못 올리면 가진 것을 모두 */
function feedPlan() { const F = state.menu.feed, m = feedL()[F.i], max = orbLevels(m), lv = Math.max(1, Math.min(F.n, max)); return { m, max, full: m.lv >= tune.ally_lv_max, lv: max ? lv : 0, n: max ? Math.max(1, orbCost(m, lv)) : orbN() }; }
const feedStep = d => { const F = state.menu.feed, P = feedPlan(); F.n = Math.max(1, Math.min(Math.max(1, P.max), (P.lv || 1) + d)); };
/** 동료 창 위에 뜬 창의 자판. 창이 자판을 받았으면 true */
function allyWinUpdate() {
  const M = state.menu, w = allyWin(); if (!w) return false;
  const k = [0, 1, 2, 3, 4].find(i => pressed('Menu' + i)); if (k !== undefined && k !== M.tab) { allyWinClose(); return false; }
  if (k !== undefined || pressed('Escape') || pressed('Tab')) { allyWinClose(); sfx.ok(); return true; }
  const go = pressed('Enter') || pressed('KeyZ'), d = (navKey('ArrowDown') ? 1 : 0) - (navKey('ArrowUp') ? 1 : 0);
  if (w === 'eqw') {
    const S = M.eqw, L = eqRows(S.m);
    if (pressed('Sort')) {
      const n = boxEq(); if (!n) toast('보관함에는 장신구를 낀 동료가 없다', UI.dim, 2);
      else if (!S.ask) { S.ask = true; sfx.ok(); } else { eqGather(); S.ask = false; S.i = 0; save(); sfx.loot(); toast(`보관함에서 장신구 ${n}개를 거두었다`, UI.gold, 2.5); }
      return true;
    }
    if (d) { S.i = Math.max(0, Math.min(L.length - 1, S.i + d)); S.ask = false; }
    if (go && S.ask) { S.ask = false; sfx.ok(); return true; } // 되묻는 중에 다른 것을 누르면 그만둔다
    if (go && L.length) { const it = L[S.i], old = S.m.eq; eqPut(S.m, it); M.eqw = null; save(); sfx.loot(); if (it) toast(`${mName(S.m)}에게 ${it.name}`, GEAR.rarity_col[it.r], 2); else toast(`${mName(S.m)}의 ${josa(old.name, '을/를')} 떼어 가방에 넣었다`, UI.text, 2); }
  } else if (w === 'conv') {
    if (go) { const m = M.conv.m, name = mName(m), n = toOrbs(m); allyWinClose(); allyKeep(null); if (n) { sfx.rare(); toast(`${name} → ${ORB_NAME} ${n}개 (모두 ${orbN()}개)`, ORB_COL, 3); } }
  } else {
    const F = M.feed, L = feedL();
    if (d) { const i = Math.max(0, Math.min(L.length - 1, F.i + d)); if (i !== F.i) { F.i = i; F.n = 1; } }
    if (navKey('ArrowRight')) feedStep(1); if (navKey('ArrowLeft')) feedStep(-1); if (pressed('KeyX')) { F.n = Math.max(1, feedPlan().max); sfx.ok(); }
    if (go) {
      const P = feedPlan(); if (P.full) { toast(`${josa(mName(P.m), '은/는')} 이미 최고 레벨이다`, UI.dim, 2); return true; }
      giveOrbs(P.m, P.n); F.n = 1; sfx.level(); toast(`${mName(P.m)} Lv${P.m.lv} · ${ORB_NAME} ${P.n}개를 주었다`, ORB_COL, 2.5); if (!orbN()) allyWinClose();
    }
  }
  return true;
}
/** 동료 목록에서 고른 동료에게 하는 일. 자판을 받았으면 true */
function allyKeys(r) {
  const M = state.menu;
  if (pressed('Sort')) { state.allySort = ((state.allySort || 0) + 1) % ALLY_SORT.length; if (r) allyKeep(r.m); sfx.ok(); return true; }
  if (pressed('Feed')) { feedOpen(r && r.m); return true; }
  if (!r) return false;
  if (pressed('KeyX') || pressed('KeyE')) { M.eqw = { m: r.m, i: 0, top: 0, ask: false }; sfx.ok(); return true; }
  if (pressed('Lock')) { if (r.m.lock) delete r.m.lock; else r.m.lock = true; sfx.ok(); toast(`${josa(mName(r.m), '을/를')} ${r.m.lock ? '잠갔다. 구슬로 바꿀 수 없다' : '풀었다'}`, UI.text, 1.8); return true; }
  if (pressed('ToOrb')) { const why = orbWhy(r.m); if (why) toast(why, UI.dim, 2.5); else { M.conv = { m: r.m }; sfx.ok(); } return true; }
  return false;
}

// ---- 그리기 ----
let orbCv = null;
/** 기운 구슬 그림. x·y는 가운데, z는 크기 */
function orbPic(x, y, z) {
  if (ITEM.draw('orb', x, y, z)) return;
  if (!orbCv) { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const r = Math.hypot(i - 7.5, j - 7.5); if (r > 7) continue; const l = Math.hypot(i - 5.5, j - 5); g.fillStyle = r > 5.9 ? '#0b0c16' : l < 1.3 ? '#ffffff' : l < 3 ? '#c8fff4' : l < 5.4 ? ORB_COL : l < 7 ? '#48a8b0' : '#2c6a8c'; g.fillRect(i, j, 1, 1); }
    g.fillStyle = '#f0d870'; [[9, 8], [10, 9], [9, 10], [8, 10], [7, 9]].forEach(([i, j]) => g.fillRect(i, j, 1, 1)); orbCv = c; }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(orbCv, Math.round(x - z / 2), Math.round(y - z / 2), z, z); ctx.restore();
}
/** 잠근 동료 표시: 작은 자물쇠 */
function lockMark(x, y) { x = Math.round(x); y = Math.round(y); ctx.fillStyle = INK; ctx.fillRect(x - 7, y - 9, 14, 17); ctx.fillStyle = '#d8d8e8'; ctx.fillRect(x - 4, y - 7, 8, 2); ctx.fillRect(x - 4, y - 7, 2, 6); ctx.fillRect(x + 2, y - 7, 2, 6); ctx.fillStyle = '#e8b84a'; ctx.fillRect(x - 5, y - 1, 10, 7); ctx.fillStyle = INK; ctx.fillRect(x - 1, y + 1, 2, 3); }
/** 동료 목록 아래의 버튼 넷 */
function allyBtns(r) {
  const tch = isTouchUI(), y = tch ? 588 : 594, h = tch ? 54 : 36, z = tch ? 20 : 16, k = id => tch ? '' : K(id) + ' ', no = r && orbWhy(r.m);
  [['Sort', `${k('potion')}정렬: ${ALLY_SORT[state.allySort || 0][0]}`, UI.gold], ['Lock', `${k('ally')}${r && r.m.lock ? '잠금 풀기' : '잠그기'}`, UI.gold], ['ToOrb', `${k('art')}구슬로 바꾸기`, no ? UI.dim : UI.gold], ['Feed', `${k('unite')}구슬 주기 (${orbN()})`, orbN() ? ORB_COL : UI.dim]].forEach(([c, s, col], i) => winBtn(s, 196 + i * 222, y, 212, h, c, col, z));
}
function allyWinBox(x, y, w, h, name) { hotClear(); ctx.fillStyle = 'rgba(11,12,22,0.6)'; ctx.fillRect(160, 70, 960, 580); box(x, y, w, h, true); textO(name, x + 34, y + 38, 22, UI.gold, 'left', true); winClose(x + w, y); }
function allyWinDraw() { const w = allyWin(); if (w === 'eqw') drawEqw(); else if (w === 'conv') drawConv(); else if (w === 'feed') drawFeed(); }
function drawEqw() {
  const S = state.menu.eqw, m = S.m, L = eqRows(m), tch = isTouchUI(), RH = tch ? 60 : 44, VIS = tch ? 5 : 7, x0 = 280, w = 720, y0 = 104, h = 512, n = boxEq();
  allyWinBox(x0, y0, w, h, '장신구'); allyLine(m, y0 + 78, false);
  ctx.fillStyle = UI.frame; ctx.fillRect(x0 + 30, y0 + 106, w - 60, 2); S.i = Math.max(0, Math.min(S.i, L.length - 1)); S.top = listTop(S.i, S.top, L.length, VIS);
  if (!L.length) { text('가방에 동료 장신구가 없어요', W / 2, y0 + 200, 18, UI.text, 'center'); text('요괴와 도깨비 굴, 도감 보상에서 얻어요', W / 2, y0 + 230, 15, UI.dim, 'center'); }
  rolls(x0, y0 + 110, w, VIS * RH, RH, d => rollList(S, 'i', 'top', eqRows(m).length, VIS, d));
  L.slice(S.top, S.top + VIS).forEach((it, j) => {
    const i = S.top + j, y = y0 + 116 + (j + 0.5) * RH, on = i === S.i; hotRow(x0 + 24, y - RH / 2, w - 56, RH, i, () => S.i, v => { S.i = v; S.ask = false; });
    if (on) { ctx.fillStyle = UI.bg2; ctx.fillRect(x0 + 36, y - RH / 2 + 2, w - 72, RH - 4); ctx.fillStyle = UI.gold; ctx.fillRect(x0 + 24, y - 6, 8, 12); }
    if (!it) { textO('떼기', x0 + 50, y, 18, UI.red, 'left', true); text(`${josa(m.eq.name, '을/를')} 가방으로`, x0 + 110, y, 15, UI.dim, 'left'); return; }
    const s = m.eq ? allyScore(it) - allyScore(m.eq) : 1; textFit(`◆ ${it.name}`, x0 + 50, y, 17, 280, GEAR.rarity_col[it.r]); text(gearLine(it), x0 + 350, y, 15, UI.text, 'left');
    textO(s > 0.001 ? '▲' : s < -0.001 ? '▼' : '=', x0 + w - 52, y, 18, s > 0.001 ? UI.green : s < -0.001 ? UI.red : UI.dim, 'center', true);
  });
  scrollBar(x0 + w - 26, y0 + 116, VIS * RH, S.top, VIS, L.length);
  winBtn(S.ask ? `정말 ${n}개를 모두 거두기` : `${tch ? '' : K('potion') + ' '}보관함 장신구 모두 거두기 (${n})`, x0 + 150, y0 + h - 82, w - 300, tch ? 46 : 36, 'Sort', S.ask ? UI.red : n ? UI.gold : UI.dim, tch ? 19 : 16);
  text(tch ? '눌러서 고르고, 한 번 더 누르면 끼우기' : `↑ ↓ 고르기 · ${K('act')} 끼우기·떼기 · ${K('c')} 돌아가기`, W / 2, y0 + h - 20, 14, UI.gold, 'center');
}
function drawConv() {
  const m = state.menu.conv.m, tch = isTouchUI(), x0 = 280, w = 720, y0 = 190, h = 330, n = orbsFor(m), T = [];
  allyWinBox(x0, y0, w, h, '구슬로 바꾸기'); allyLine(m, y0 + 80, false); ctx.fillStyle = UI.frame; ctx.fillRect(x0 + 30, y0 + 108, w - 60, 2);
  orbPic(x0 + 66, y0 + 148, 48); textO(`${ORB_NAME} ${n}개`, x0 + 104, y0 + 138, 22, ORB_COL, 'left', true); text(`동료 경험치 ${n * tune.orb_xp} · 지금 가진 구슬 ${orbN()}개`, x0 + 104, y0 + 164, 15, UI.dim, 'left');
  if (m.eq) T.push([`${josa(m.eq.name, '은/는')} 가방으로 돌아온다`, UI.text]); if (m.chief || m.evo2) T.push([`${m.chief ? '우두머리' : '두 번 진화한'} 동료예요. 다시 얻기 어려워요`, UI.red]); T.push(['바꾸면 이 동료는 사라지고 되돌릴 수 없어요', UI.gold]);
  T.forEach(([s, c], i) => text(s, x0 + 40, y0 + 200 + i * 24, 15, c, 'left'));
  winBtn(tch ? '바꾸기' : K('act') + ' 바꾸기', x0 + 130, y0 + h - 56, 220, tch ? 46 : 38, 'Enter', UI.red, 18); winBtn(tch ? '그만두기' : K('c') + ' 그만두기', x0 + 370, y0 + h - 56, 220, tch ? 46 : 38, 'Escape', UI.text, 18);
}
function drawFeed() {
  const F = state.menu.feed, L = feedL(), tch = isTouchUI(), RH = tch ? 58 : 46, VIS = tch ? 5 : 6, x0 = 280, w = 720, y0 = 90, h = 540; F.i = Math.min(F.i, L.length - 1); F.top = listTop(F.i, F.top, L.length, VIS);
  allyWinBox(x0, y0, w, h, `${ORB_NAME} 주기`); orbPic(x0 + w - 190, y0 + 38, 32); textO(`${orbN()}개`, x0 + w - 168, y0 + 39, 20, ORB_COL, 'left', true);
  rolls(x0, y0 + 60, w, VIS * RH, RH, d => { const i = F.i; rollList(F, 'i', 'top', feedL().length, VIS, d); if (F.i !== i) F.n = 1; });
  L.slice(F.top, F.top + VIS).forEach((m, j) => { const i = F.top + j, y = y0 + 64 + (j + 0.5) * RH; allyLine(m, y, i === F.i); if (m.lock) lockMark(366, y + 10); hot(x0 + 24, y - RH / 2, w - 56, RH, () => { if (F.i !== i) { F.i = i; F.n = 1; sfx.ok(); } }); });
  scrollBar(x0 + w - 26, y0 + 64, VIS * RH, F.top, VIS, L.length);
  const P = feedPlan(), m = P.m, y = y0 + 372; ctx.fillStyle = UI.frame; ctx.fillRect(x0 + 30, y - 6, w - 60, 2);
  if (P.full) textO(`${mName(m)} Lv${m.lv} · 최고 레벨이라 더 자라지 않는다`, W / 2, y + 40, 18, UI.dim, 'center', true);
  else {
    textO(P.lv ? `Lv${m.lv} → Lv${m.lv + P.lv}` : `Lv${m.lv} · 다음 레벨까지 구슬 ${orbCost(m, 1)}개`, W / 2, y + 22, 24, UI.text, 'center', true);
    text(P.lv ? `구슬 ${P.n}개를 쓴다 · 주고 나면 ${orbN() - P.n}개` : `모자라지만 가진 ${P.n}개를 모두 줄 수 있다`, W / 2, y + 52, 15, ORB_COL, 'center');
    winBtn('−', x0 + 60, y + 4, 70, 52, () => feedStep(-1), P.lv > 1 ? UI.gold : UI.dim, 28); winBtn('+', x0 + w - 130, y + 4, 70, 52, () => feedStep(1), P.lv < P.max ? UI.gold : UI.dim, 28);
  }
  winBtn(tch ? '최대' : K('x') + ' 최대로', x0 + 130, y + 74, 220, 44, 'KeyX', P.max > 1 ? UI.gold : UI.dim, 18); winBtn(tch ? '주기' : K('act') + ' 주기', x0 + 370, y + 74, 220, 44, 'Enter', P.full ? UI.dim : ORB_COL, 18);
  text(tch ? '동료를 누르고, − + 로 올릴 레벨 고르기' : `↑ ↓ 동료 · ← → 올릴 레벨 · ${K('c')} 돌아가기`, W / 2, y0 + h - 20, 14, UI.gold, 'center');
}
