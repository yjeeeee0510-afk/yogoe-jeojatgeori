// PROTOTYPE - NOT FOR PRODUCTION
// 약재 초급·중급·고급 (POTION-TIER-001, 대표님 선택: 최대 체력의 10% · 25% · 50%).
// 초급은 state.p.potions 그대로이고, 중급·고급과 쓸 단계는 state.p.potUp에 따로 둔다. 숫자와 어디서 어느 단계가 나오는지는 config.js의 pot_*.
const POT_NAME = SEAL_NAME, POT_COL = ['', '#7ab050', '#5a9cf0', '#c070f0'], POT_TXT = ['', '#a8e088', '#9cc8ff', '#dca8ff'];
/** 중급·고급 개수와 먼저 쓸 단계. 처음에는 고급부터: 급할 때 약한 것이 먼저 나가지 않게 */
const potUp = () => state.p.potUp || (state.p.potUp = { 2: 0, 3: 0, pick: 3 });
const potN = t => t === 1 ? state.p.potions : potUp()[t];
const potAdd = (t, n) => { if (t === 1) state.p.potions += n; else potUp()[t] += n; };
/** 세 단계를 모두 더한 개수 */
const potAll = () => [1, 2, 3].reduce((s, t) => s + potN(t), 0);
/** 한 번에 차는 체력의 몫 */
const potHeal = t => tune['pot_heal' + t];
/** '중급 약재 3' */
const potText = (t, n) => `${POT_NAME[t]} 약재 ${n}`;
/** 지금 쓸 단계. 고른 단계가 없으면 가까운 아래 단계부터, 그것도 없으면 위 단계 */
const potPick = () => { const k = potUp().pick; return [k, k - 1, k - 2, k + 1, k + 2].find(t => t >= 1 && t <= 3 && potN(t) > 0) || k; };
/** 약재를 하나 쓴다. 가방에서 고른 단계(state.potOnce)가 있으면 이번 한 번만 그것을. 쓰지 못하면 까닭을 알린다 */
function usePotion() {
  const p = state.p, m = pStats().hpMax, t = potN(state.potOnce || 0) > 0 ? state.potOnce : potPick(); state.potOnce = 0;
  if (potN(t) <= 0 || p.hp >= m) { toast(potAll() ? '체력이 가득하다' : '약재가 없다', UI.dim, 1.5); return; }
  potAdd(t, -1); if (state.dun) state.dun.drank = true;
  const h = Math.round(m * potHeal(t)); p.hp = Math.min(m, p.hp + h); pop(p.x, p.y - 90, `+${h}`, UI.green, 24); sfx.heal(); burst(p.x, p.y - 30, UI.green, 10, 90);
  const nx = potPick(); if (nx !== t && potN(nx) > 0) toast(`${POT_NAME[t]} 약재를 다 써서 다음부터 ${POT_NAME[nx]}을 쓴다`, POT_TXT[nx], 2.5);
}
/** 치유소: 가진 약재가 모두 합쳐 pot_healer개보다 적을 때만 채운다 (만들어서 다시 받아 가지 못하게) */
function potRefill() { const n = tune.pot_healer - potAll(); if (n > 0) potAdd(tune.pot_t_healer, n); }

// ---- 끝없는 굴: 굴에서만 쓰는 약재 ----
function potCaveIn(D) { D.kept = state.p.potions; D.keptUp = { ...potUp() }; state.p.potions = 0; state.p.potUp = { 2: 0, 3: 0, pick: tune.pot_t_cave }; potAdd(tune.pot_t_cave, tune.cave_potions); }
function potCaveOut(D) { state.p.potions = D.kept; state.p.potUp = D.keptUp; }

// ---- 만들기 ----
/** t단계를 한 번 만드는 데 드는 것과 모자란 것 */
function potCost(t) {
  const need = [[`${POT_NAME[t - 1]} 약재`, potN(t - 1), tune.pot_craft]]; let use = null;
  if (t === 3) { use = pickMats(tune.pot3_mat); need.push(['요괴 재료', typeSum(), tune.pot3_mat]); }
  need.push(['엽전', state.p.gold, tune[`pot${t}_gold`]]); return { need, use, ok: need.every(x => x[1] >= x[2]) };
}
/** t단계 약재를 한 번(pot_make개) 만든다. 모자라면 아무것도 쓰지 않고 false */
function craftPot(t) {
  const C = potCost(t); if (!C.ok) return false;
  potAdd(t - 1, -tune.pot_craft); state.p.gold -= tune[`pot${t}_gold`]; if (t === 3) spendMats(C.use);
  potAdd(t, tune.pot_make); events.push({ t: 'pot_craft', tier: t }); save(); return true;
}
/** 초급이 처음 만들 만큼 모이면 한 번 알려 준다 */
function potTell() {
  if (potUp().told || state.p.potions < tune.pot_craft || inEndless()) return; potUp().told = true;
  toast(`초급 약재 ${tune.pot_craft}개로 중급 약재를 만들 수 있다 · ${keyN(`${K('gear')} 장비 창에서 ${K('seal')}`, '장비 창의 [약재]')}`, POT_TXT[2], 6);
}
/** 저장을 읽은 뒤. 단계가 생기기 전 저장이면 가진 약재는 모두 고급이 된다 (예전 45% → 50%) */
function loadPots(d) {
  if (d.potUp) { state.p.potUp = { 2: 0, 3: 0, pick: 3, ...d.potUp }; return; }
  const n = state.p.potions || 0; state.p.potions = 0; state.p.potUp = { 2: 0, 3: n, pick: 3 };
  if (n && d.lv > 1) toast(`새 소식: 약재가 세 단계가 됐어요 · 갖고 있던 ${n}개는 모두 고급(체력 ${Math.round(tune.pot_heal3 * 100)}%)`, POT_TXT[3], 6);
}

// ---- 장비 창 안의 약재 창 (봉인부 창과 같은 손놀림) ----
function potWinOpen() { state.menu.pot = { i: potPick() - 1, ask: 0 }; sfx.ok(); }
function potWinUpdate() {
  const M = state.menu, S = M.pot, t = S.i + 1;
  if (['Escape', 'Tab', 'Menu2', 'Seal'].some(pressed)) { M.pot = null; sfx.ok(); return; }
  const d = (navKey('ArrowDown') ? 1 : 0) - (navKey('ArrowUp') ? 1 : 0);
  if (d) { S.i = Math.max(0, Math.min(2, S.i + d)); S.ask = 0; return; }
  if (pressed('KeyX')) { // 만들기: 같은 단계에서 두 번 눌러야 만든다
    if (t === 1) { toast('초급은 요괴가 떨구거나 약초와 보부상에게서 얻는다', UI.dim, 2.5); return; }
    const C = potCost(t);
    if (!C.ok) { S.ask = 0; toast(`${C.need.filter(x => x[1] < x[2]).map(x => `${x[0]} ${x[2] - x[1]}`).join(', ')} 모자란다`, UI.dim, 2.5); return; }
    if (S.ask !== t) { S.ask = t; sfx.ok(); return; }
    S.ask = 0; if (craftPot(t)) { sfx.rare(); toast(`${POT_NAME[t]} 약재 ${tune.pot_make}개를 만들었다 (모두 ${potN(t)}개)`, POT_TXT[t], 2.5); } return;
  }
  if (pressed('Enter') || pressed('KeyZ')) {
    if (S.ask) { S.ask = 0; sfx.ok(); return; } // 되묻는 중에 다른 것을 누르면 그만둔다
    if (potN(t) <= 0) { toast(`${POT_NAME[t]} 약재가 없다`, UI.dim, 2); return; }
    potUp().pick = t; sfx.ok(); toast(`이제 ${POT_NAME[t]} 약재부터 쓴다`, POT_TXT[t], 2); save();
  }
}
const POT_FROM = ['', '요괴가 떨어뜨리고, 약초와 보부상에게서도 얻는다', '퀘스트와 부탁의 보상으로도 얻는다', '보스를 처음 이겼을 때도 얻는다'];
function drawPotWin() {
  const S = state.menu.pot, tch = isTouchUI(), RH = 122, x0 = 210, w = 860, y0 = 120, h = 74 + RH * 3 + 40, m = pStats().hpMax;
  hotClear(); ctx.fillStyle = 'rgba(11,12,22,0.6)'; ctx.fillRect(160, 70, 960, 580); box(x0, y0, w, h, true);
  textO('약재', x0 + 34, y0 + 38, 22, UI.gold, 'left', true); text(`엽전 ${state.p.gold} · 요괴 재료 ${typeSum()}개`, x0 + w - 60, y0 + 38, 15, UI.dim, 'right');
  [1, 2, 3].forEach((t, i) => {
    const y = y0 + 66 + i * RH, on = i === S.i, C = t > 1 && potCost(t), ask = S.ask === t;
    hotRow(x0 + 14, y, w - 28, RH - 4, i, () => S.i, v => { S.i = v; S.ask = 0; });
    if (on) { ctx.fillStyle = UI.bg2; ctx.fillRect(x0 + 26, y + 2, w - 44, RH - 8); ctx.fillStyle = UI.gold; ctx.fillRect(x0 + 14, y + RH / 2 - 8, 8, 12); }
    potionIcon(x0 + 60, y + 48, 4, POT_COL[t]);
    textO(`${POT_NAME[t]} 약재 ${potN(t)}개`, x0 + 96, y + 24, 20, POT_TXT[t], 'left', true);
    if (potPick() === t && potN(t) > 0) textO('지금 쓰는 것', x0 + 300, y + 24, 15, UI.green, 'left', true);
    else if (on && potN(t) > 0) text(`${tch ? '한 번 더 누르면' : 'F:'} 이것부터 쓰기`, x0 + 300, y + 24, 14, UI.dim, 'left');
    text(`최대 체력의 ${Math.round(potHeal(t) * 100)}% 회복 (지금 +${Math.round(m * potHeal(t))})`, x0 + 96, y + 52, 15, UI.text, 'left');
    text(POT_FROM[t], x0 + w - 34, y + 24, 14, UI.dim, 'right'); if (!C) return;
    let x = x0 + 96; C.need.forEach(([n, have, need], j) => { const s = `${j ? '· ' : ''}${n} ${have}/${need}`; text(s, x, ask ? y + 76 : y + 84, 15, have >= need ? UI.green : UI.dim, 'left'); ctx.font = `15px ${FONT}`; x += ctx.measureText(s).width + 8; });
    text(`→ ${POT_NAME[t]} ${tune.pot_make}개`, x, ask ? y + 76 : y + 84, 15, POT_TXT[t], 'left');
    if (ask) text(C.use ? `정말 만들까요? 쓸 재료: ${useLine(C.use)}` : `정말 만들까요? 만들면 ${POT_NAME[t - 1]}으로 되돌릴 수 없다`, x0 + 96, y + 99, 14, UI.gold, 'left');
    winBtn(ask ? '정말 만들기' : tch ? '만들기' : K('x') + ' 만들기', x0 + w - 176, y + 62, 142, 48, () => { S.i = i; if (S.ask !== t) S.ask = 0; hit.add('KeyX'); }, C.ok ? UI.gold : UI.dim);
  });
  winClose(x0 + w, y0);
  text(tch ? '줄을 누르고, 한 번 더 누르면 먼저 쓸 약재로 고르기' : `↑ ↓ 고르기 · ${K('act')} 먼저 쓸 약재로 · ${K('x')} 만들기 · ${K('c')} 돌아가기`, W / 2, y0 + h - 24, 15, UI.gold, 'center');
}
