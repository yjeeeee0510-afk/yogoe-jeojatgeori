// PROTOTYPE - NOT FOR PRODUCTION
// 봉인부 초급·중급·고급 (SEAL-TIER-001, 대표님 선택: 효과 B안, 고급은 요괴 재료와 엽전도 든다).
// 초급은 예전부터 쓰던 state.p.seals 그대로이고, 중급·고급과 던질 단계만 state.p.sealUp에 따로 둔다. 숫자는 config.js의 seal_*, chief_mult.
const SEAL_NAME = ['', '초급', '중급', '고급'], SEAL_COL = ['', '#f0d870', '#9cc8ff', '#dca8ff'];
const sealUp = () => state.p.sealUp || (state.p.sealUp = { 2: 0, 3: 0, pick: 1 });
const sealN = t => t === 1 ? state.p.seals : sealUp()[t];
const sealAdd = (t, n) => { if (t === 1) state.p.seals += n; else sealUp()[t] += n; };
/** 지금 던질 단계. 고른 단계를 다 쓰면 초급으로 돌아간다 */
const sealPick = () => { const t = sealUp().pick; return t > 1 && sealN(t) > 0 ? t : 1; };
/** 남은 체력 비율 r에서 t단계 봉인부가 성공할 확률 */
function sealChance(r, t) {
  if (t === 3 && r <= tune.seal3_sure) return 1;
  return Math.min(0.98, tune.seal_base + tune.seal_bonus * (1 - r) * (1 - r) + (t > 1 ? tune.seal2_bonus : 0) + (scroll('seal') ? tune.scroll_seal : 0) + tune.spirit_seal * lineT('spirit') + talV('sealer'));
}
/** 던진 봉인부 한 장을 쓴다. 쓴 단계를 돌려준다 */
function spendSeal() {
  const t = sealPick(); sealAdd(t, -1);
  if (t > 1 && !sealN(t)) { sealUp().pick = 1; toast(`${SEAL_NAME[t]} 봉인부를 다 써서 다음부터 초급을 던진다`, SEAL_COL[1], 3); }
  return t;
}
/** 중급이나 고급으로 봉인한 우두머리·수배 요괴는 우두머리 동료가 된다 */
const isChief = e => (e.sealTier || 1) > 1 && !!(e.leader || e.bounty);

// ---- 만들기 ----
/** t단계 하나를 만드는 데 드는 것과 모자란 것 */
function sealCost(t) {
  const n = tune.seal_craft, need = [[`${SEAL_NAME[t - 1]} 봉인부`, sealN(t - 1), n]]; let use = null;
  if (t === 3) { use = pickMats(tune.seal3_mat); need.push(['요괴 재료', typeSum(), tune.seal3_mat], ['엽전', state.p.gold, tune.seal3_gold]); }
  return { need, use, ok: need.every(x => x[1] >= x[2]) };
}
/** t단계 봉인부 하나를 만든다. 모자라면 아무것도 쓰지 않고 false */
function craftSeal(t) {
  const C = sealCost(t); if (!C.ok) return false;
  sealAdd(t - 1, -tune.seal_craft); if (t === 3) { spendMats(C.use); state.p.gold -= tune.seal3_gold; }
  sealAdd(t, 1); sealUp().pick = sealPick(); events.push({ t: 'seal_craft', tier: t }); save(); return true;
}
/** 봉인부가 처음 열 개 모이면 한 번 알려 준다 */
function sealTell() {
  if (sealUp().told || state.p.seals < tune.seal_craft) return; sealUp().told = true;
  toast(`봉인부 ${tune.seal_craft}개로 중급 봉인부를 만들 수 있다 · ${keyN(`${K('allies')} 동료 창에서 ${K('seal')}`, '동료 창의 [봉인부]')}`, SEAL_COL[2], 6);
}
/** 저장을 읽은 뒤. 단계가 생기기 전 저장이면 가진 봉인부는 모두 초급이다 */
function loadSeals(d) { state.p.sealUp = { 2: 0, 3: 0, pick: 1, ...(d.sealUp || {}) }; sealTell(); }

// ---- 동료 창 안의 봉인부 창 ----
function sealWinOpen() { state.menu.seal = { i: sealPick() - 1, ask: 0 }; sfx.ok(); }
function sealWinUpdate() {
  const M = state.menu, S = M.seal, t = S.i + 1;
  if (['Escape', 'Tab', 'Menu1', 'Seal'].some(pressed)) { M.seal = null; sfx.ok(); return; }
  const d = (navKey('ArrowDown') ? 1 : 0) - (navKey('ArrowUp') ? 1 : 0);
  if (d) { S.i = Math.max(0, Math.min(2, S.i + d)); S.ask = 0; return; }
  if (pressed('KeyX')) { // 만들기: 같은 단계에서 두 번 눌러야 만든다
    if (t === 1) { toast('초급은 요괴가 떨구거나 퀘스트와 보부상에게서 얻는다', UI.dim, 2.5); return; }
    const C = sealCost(t);
    if (!C.ok) { S.ask = 0; toast(`${C.need.filter(x => x[1] < x[2]).map(x => `${x[0]} ${x[2] - x[1]}`).join(', ')} 모자란다`, UI.dim, 2.5); return; }
    if (S.ask !== t) { S.ask = t; sfx.ok(); return; }
    S.ask = 0; if (craftSeal(t)) { sfx.rare(); toast(`${SEAL_NAME[t]} 봉인부를 만들었다 (모두 ${sealN(t)}개)`, SEAL_COL[t], 2.5); } return;
  }
  if (pressed('Enter') || pressed('KeyZ')) {
    if (S.ask) { S.ask = 0; sfx.ok(); return; } // 되묻는 중에 다른 것을 누르면 그만둔다
    if (sealN(t) <= 0) { toast(`${SEAL_NAME[t]} 봉인부가 없다`, UI.dim, 2); return; }
    sealUp().pick = t; sfx.ok(); toast(`이제 ${SEAL_NAME[t]} 봉인부를 던진다`, SEAL_COL[t], 2); save();
  }
}
const SEAL_DESC = () => { const p = r => Math.round(r * 100); return ['', '체력을 줄일수록 잘 붙는다. 실패하면 요괴가 기운을 조금 되찾는다',
  `확률 +${p(tune.seal2_bonus)}%p · 실패해도 기운을 못 되찾는다 · 우두머리는 더 센 동료가 된다`,
  `중급의 효과에 더해, 체력 ${p(tune.seal3_sure)}% 아래의 요괴는 반드시 봉인한다`]; };
function drawSealWin() {
  const S = state.menu.seal, tch = isTouchUI(), RH = 122, x0 = 210, w = 860, y0 = 120, h = 74 + RH * 3 + 40, D = SEAL_DESC();
  hotClear(); ctx.fillStyle = 'rgba(11,12,22,0.6)'; ctx.fillRect(160, 70, 960, 580); box(x0, y0, w, h, true);
  textO('봉인부', x0 + 34, y0 + 38, 22, UI.gold, 'left', true); text(`엽전 ${state.p.gold} · 요괴 재료 ${typeSum()}개`, x0 + w - 60, y0 + 38, 15, UI.dim, 'right');
  [1, 2, 3].forEach((t, i) => {
    const y = y0 + 66 + i * RH, on = i === S.i, C = t > 1 && sealCost(t), ask = S.ask === t;
    hotRow(x0 + 14, y, w - 28, RH - 4, i, () => S.i, v => { S.i = v; S.ask = 0; });
    if (on) { ctx.fillStyle = UI.bg2; ctx.fillRect(x0 + 26, y + 2, w - 44, RH - 8); ctx.fillStyle = UI.gold; ctx.fillRect(x0 + 14, y + RH / 2 - 8, 8, 12); }
    talisman(x0 + 60, y + 46, 3, SEAL_COL[t]);
    textO(`${SEAL_NAME[t]} 봉인부 ${sealN(t)}개`, x0 + 96, y + 24, 20, SEAL_COL[t], 'left', true);
    if (sealPick() === t) textO('지금 던지는 것', x0 + 300, y + 24, 15, UI.green, 'left', true);
    else if (on && sealN(t) > 0) text(`${tch ? '한 번 더 누르면' : 'F:'} 이걸로 던지기`, x0 + 300, y + 24, 14, UI.dim, 'left');
    text(`남은 체력 40%에서 ${Math.round(sealChance(0.4, t) * 100)}%, 20%에서 ${Math.round(sealChance(0.2, t) * 100)}% 성공`, x0 + w - 34, y + 24, 14, UI.text, 'right');
    text(D[t], x0 + 96, y + 52, 15, UI.text, 'left');
    if (!C) { text('요괴가 떨어뜨리고, 퀘스트와 보부상에게서도 얻는다', x0 + 96, y + 84, 14, UI.dim, 'left'); return; }
    let x = x0 + 96; C.need.forEach(([n, have, need], j) => { const s = `${j ? '· ' : ''}${n} ${have}/${need}`; text(s, x, ask ? y + 76 : y + 84, 15, have >= need ? UI.green : UI.dim, 'left'); ctx.font = `15px ${FONT}`; x += ctx.measureText(s).width + 8; });
    if (ask) text(C.use ? `정말 만들까요? 쓸 재료: ${useLine(C.use)}` : '정말 만들까요? 만들면 초급으로 되돌릴 수 없다', x0 + 96, y + 99, 14, UI.gold, 'left');
    winBtn(ask ? '정말 만들기' : tch ? '만들기' : K('x') + ' 만들기', x0 + w - 176, y + 62, 142, 48, () => { S.i = i; if (S.ask !== t) S.ask = 0; hit.add('KeyX'); }, C.ok ? UI.gold : UI.dim);
  });
  winClose(x0 + w, y0);
  text(tch ? '줄을 누르고, 한 번 더 누르면 던질 봉인부로 고르기' : `↑ ↓ 고르기 · ${K('act')} 던질 봉인부로 · ${K('x')} 만들기 · ${K('c')} 돌아가기`, W / 2, y0 + h - 24, 15, UI.gold, 'center');
}
/** 우두머리 동료 표시: 작은 금빛 관 */
function chiefMark(x, y) {
  x = Math.round(x); y = Math.round(y); ctx.fillStyle = UI.edge; ctx.fillRect(x - 9, y - 7, 18, 13);
  ctx.fillStyle = '#ffd24a'; ctx.fillRect(x - 7, y, 14, 4); ctx.fillRect(x - 7, y - 5, 3, 5); ctx.fillRect(x - 1.5, y - 5, 3, 5); ctx.fillRect(x + 4, y - 5, 3, 5);
}
