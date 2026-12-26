// PROTOTYPE - NOT FOR PRODUCTION
// 가방 (BAG-001): 가진 것을 모두 칸으로 본다. 약재·봉인부·쇳조각 같은 것, 요괴 재료, 안 낀 장비, 동료 장신구.
// 창과 자판은 mat-window.js(장비 · 소모품 · 재료 · 재료 도감 · 제작법)가 맡고, 여기서는 무엇을 담고 어떻게 설명하고 쓰는지를 정한다.
// 새 아이템은 BAG_ITEMS에 한 줄 더하면 된다: k 그림 이름(mat-icons.js) 또는 pic(x,y,z), name, col 칸 빛깔, n() 가진 수, info(T) 설명, act() 버튼.
//   한 칸에 tune.bag_stack개까지 보이고 넘으면 다음 칸으로 나뉜다. 나뉘는 것은 보이는 칸뿐이고, 저장·쓰기·만들기는 늘 n()의 합계로 한다.
//   분류는 cat: 0 장비, 1 소모품(안 적으면), 2 재료.
//   act()는 { t: 버튼 글, fn: 누르면 } (휴대폰 둥근 버튼에 쓸 짧은 글은 s) 또는 { off: 지금 못 쓰는 까닭 }. 없으면 버튼이 없다. n()이 0이면 칸이 안 보인다.
/** 가방을 닫고 월드의 자판 하나를 누른 것처럼 한다. 쓰는 규칙은 월드 쪽 하나만 두려고 */
const bagKey = code => () => { state.mode = 'world'; state.bagKey = code; };
const bagSeal = t => ({ k: 'seal' + t, name: `${SEAL_NAME[t]} 봉인부`, col: SEAL_COL[t], n: () => sealN(t),
  info(T) { T(SEAL_DESC()[t], 13, UI.text); if (sealPick() === t) T('지금 이 봉인부를 던진다', 13, UI.gold, true); },
  act: () => sealPick() === t ? { t: '봉인부 만들기', s: '만들기', fn: () => { state.menu.tab = 1; state.menu.i = 0; sealWinOpen(); } } : { t: '이걸로 던지기', s: '고르기', fn: () => { sealUp().pick = t; sfx.ok(); toast(`이제 ${SEAL_NAME[t]} 봉인부를 던진다`, SEAL_COL[t], 2); save(); } } });
/** t단계 약재: 다쳤으면 고른 단계를 마시고, 체력이 가득하면 약재 창을 연다 (potions.js) */
const bagPot = t => ({ k: 'potion' + t, name: `${POT_NAME[t]} 약재`, col: POT_TXT[t], n: () => potN(t),
  info(T) { T(`마시면 최대 체력의 ${Math.round(potHeal(t) * 100)}%를 되찾는다`, 14, UI.text); if (potPick() === t) T(keyN(`밖에서 ${KJ('potion', '을/를')} 누르면 이것부터 쓴다`, '밖의 [약재] 버튼은 이것부터 쓴다'), 13, UI.gold, true); },
  act: () => state.p.hp < pStats().hpMax ? { t: '마시기', fn: () => { bagKey('KeyQ')(); state.potOnce = t; } } : { t: '약재 만들기·고르기', s: '만들기', fn: () => { state.menu.tab = 2; state.menu.i = 0; potWinOpen(); state.menu.pot.i = t - 1; } } });
const BAG_ITEMS = [
  bagPot(1), bagPot(2), bagPot(3),
  bagSeal(1), bagSeal(2), bagSeal(3),
  { k: 'orb', name: '기운 구슬', col: '#9cc8ff', on: () => typeof feedOpen === 'function', pic: (x, y, z) => orbPic(x, y, z), n: () => state.p.orbs || 0, info(T) { T(ORB_DESC(), 14, UI.text); }, act: () => ({ t: '동료에게 주기', s: '주기', fn: () => feedOpen() }) }, // allies.js
  { k: 'charm', name: '귀환 부적', col: '#f0a850', n: () => state.p.charms || 0, info(T) { T(`한 장을 태우면 ${josa(REGIONS[state.lastTown].town, '으로/로')} 돌아간다`, 14, UI.text); T('역참에서 살 수 있다', 13, UI.dim); },
    act: () => { const no = travelBlock() || (zoneAt(state.p.x, state.p.y) === REGION.town ? '이미 마을 안이다' : ''); return no ? { off: no } : { t: '마을로 돌아가기', s: '돌아가기', fn: bagKey('KeyB') }; } },
  { k: 'salt', name: '귀신 쫓는 소금', col: '#e8f4f4', n: () => state.p.salts || 0, info(T) { T(`체력이 ${Math.round(tune.salt_at * 100)}% 아래로 떨어지면 저절로 뿌려져 둘레 요괴가 ${tune.salt_stun}초 굳는다`, 14, UI.text); } },
  { k: 'shoes', cat: 0, name: '설피', col: '#c89858', n: () => state.p.shoes ? 1 : 0, info(T) { T('신고 있다. 얼음 위에서 미끄러지지 않는다', 14, UI.text); } },
  { k: 'shard', cat: 2, name: '쇳조각', col: '#a8b4c8', n: () => state.p.shards || 0, info(T) { T('대장간에서 장비를 만들고 강화할 때 쓴다', 14, UI.text); T('안 쓰는 장비를 대장간에서 녹이면 얻는다', 13, UI.dim); } },
  { k: 'ember', cat: 2, name: '꺼지지 않는 불씨', col: '#ff8a38', n: () => state.p.embers || 0, info(T) { T(`${tune.gild_ember}개로 대장간에서 보랏빛 장비를 금빛으로 올린다`, 14, UI.text); T('폐궁 우물골에서 얻는다', 13, UI.dim); } },
  { k: 'moon', cat: 2, name: '달 뜬 우물물', col: '#7ab8ff', n: () => state.p.moons || 0, info(T) { T(`우물골 우물가에서 레벨 ${tune.evolve2_lv} 동료에게 먹이면 한 번 더 진화한다`, 14, UI.text); } },
];
const ALLY_ICON = { '방울': 'ally.bell', '구슬 목걸이': 'ally.bead', '오색 매듭': 'ally.knot' };
/** 장비 하나의 그림: 세트는 세트 그림, 나머지는 등급 빛깔 */
const gearIcon = it => it.slot === 'ally' ? ALLY_ICON[it.base] || 'ally.bell' : it.set ? `${it.set}.${it.slot}` : `r${it.r}.${it.slot}`;
/** 장비를 바꿔 끼고, 끼던 것은 가방으로 */
function wearGear(it) {
  const p = state.p, old = p.gear[it.slot]; p.gear[it.slot] = it; p.bag = p.bag.filter(x => x !== it); if (old) p.bag.push(old);
  p.hp = Math.min(p.hp, pStats().hpMax); sfx.loot(); toast(`${josa(it.name, '을/를')} 꼈다`, GEAR.rarity_col[it.r], 2);
}
const bagGear = it => ({ k: gearIcon(it), it, name: it.name, col: GEAR.rarity_col[it.r], info: T => bagGearInfo(it, T),
  act: () => it.slot === 'ally' ? { t: '동료 창에서 달기', s: '달기', fn: () => { state.menu.tab = 1; state.menu.i = 0; sfx.ok(); } } : { t: '끼기', fn: () => { wearGear(it); save(); } } });
/** 재료 칸에서 제작법으로: 그 재료가 드는 세트의 무기 칸을 고른 채로 연다 */
const bagRecipe = k => () => { const id = window.SETS[k] ? k : Object.keys(window.SETS).find(s => window.SETS[s].ks.includes(k)); return id ? { t: '제작법 보기', s: '제작법', fn: () => { const w = matWin(); w.r = recCells().findIndex(c => c.id === id); matFlip(MAT_REC); } } : null; };
/** 소모품·재료 한 가지를 칸으로 나눈다. part: 그 칸에 보이는 수 (1,500개면 999와 501) */
function bagSplit(c) { const n = c.n(), max = Math.max(1, tune.bag_stack); return Array.from({ length: Math.ceil(n / max) }, (_, i) => ({ ...c, part: Math.min(max, n - i * max) })); }
/** 한 분류의 칸 전부 (가진 것만). 장비: 무기·옷·노리개·동료 장신구, 재료: 쇳조각 같은 것 → 보스 재료 → 요괴 재료 */
function bagCells(cat = matWin().sub) {
  const M = mk(), own = BAG_ITEMS.filter(c => (c.cat === undefined ? 1 : c.cat) === cat && (!c.on || c.on()) && c.n() > 0); if (cat === 1) return own.flatMap(bagSplit); if (cat === 0) return [...bagSorted().map(bagGear), ...own];
  const mats = matCells().filter(c => (c.boss ? M.b[c.k] || 0 : matN(c.k)) > 0).map(c => ({ ...c, mat: true, col: matCol(c), n: () => c.boss ? M.b[c.k] : matN(c.k), info: () => c.boss ? bossMatInfo(c.k) : yokaiMatInfo(c.k), act: bagRecipe(c.k) }));
  return [...own, ...mats].flatMap(bagSplit);
}
/** 칸 배치. 줄 수는 화면에 보이는 만큼은 빈칸으로라도 채운다 */
const bagLay = () => isTouchUI() ? { cols: 7, w: 84, step: 90, z: 75, top: 188, vis: 5, num: 20 } : { cols: 10, w: 60, step: 63, z: 60, top: 190, vis: 7, num: 16 };
function bagGrid() { const n = bagCells().length, c = bagLay().cols; return Array.from({ length: Math.max(1, Math.ceil(n / c)) }, (_, r) => Array.from({ length: Math.min(c, n - r * c) }, (_, j) => r * c + j)); }
/** 지금 분류에서 고른 칸 */
const bagSel = () => { const w = matWin(); return bagCells()[w['b' + w.sub]]; };
/** 고른 것 쓰기 (F·클릭) */
function bagUse() { const c = bagSel(), a = c && c.act && c.act(); if (!a) return; if (a.off) { toast(a.off, UI.dim, 2); return; } a.fn(); }
/** 휴대폰 버튼에 쓸 글 */
const bagActName = () => { const c = bagSel(), a = c && c.act && c.act(); return a && !a.off ? a.s || a.t : ''; };

// ---- 그리기 ----
function bagGearInfo(it, T) {
  const cur = it.slot === 'ally' ? null : state.p.gear[it.slot]; T(`${it.slot === 'ally' ? '동료 장신구' : GEAR.slots[it.slot]}${it.lvl ? ` · Lv${it.lvl}` : ''}${it.up ? ` · 강화 +${it.up}` : ''}`, 13, UI.dim);
  if (it.slot === 'ally') T(gearLine(it), 14, UI.text);
  else for (const [k, nm] of [['atk', '공격'], ['def', '방어'], ['hp', '체력'], ['crit', '치명']]) {
    const f = g => g ? (g[k] || 0) + (g.up || 0) * upBonus(g.slot, k) : 0, v = f(it), d = v - f(cur), s = x => k === 'crit' ? `${Math.round(x * 100)}%` : String(Math.round(x * 10) / 10); if (!v && !d) continue;
    T.pair(`${nm} ${s(v)}`, Math.abs(d) < 0.001 ? '=' : (d > 0 ? '+' : '') + s(d), d > 0.001 ? UI.green : d < -0.001 ? UI.red : UI.dim);
  }
  if (it.slot !== 'ally') { T.gap(4); T('지금 낀 것', 13, UI.dim); T(cur ? cur.name : '(없음)', 14, cur ? GEAR.rarity_col[cur.r] : UI.dim, true); }
  if (it.set) { T.gap(2); setLines(it).forEach((l, i) => T(l, 13, i ? UI.text : GEAR.rarity_col[it.r], !i)); }
  T.gap(2); T(`대장간에서 녹이면 쇳조각 ${salvageGain(it)}`, 13, '#c8b89a');
}
function drawBag(w, tch) {
  const C = bagCells(), L = bagLay(), rows = Math.max(1, Math.ceil(C.length / L.cols)), x0 = 196, key = 'b' + w.sub, tk = 'bt' + w.sub, sel = w[key] = Math.max(0, Math.min(w[key], C.length - 1)), top = w[tk] = Math.max(0, Math.min(w[tk] || 0, rows - L.vis));
  rolls(160, 184, 670, 460, L.step, matRoll);
  for (let r = 0; r < L.vis; r++) for (let j = 0; j < L.cols; j++) {
    const n = (top + r) * L.cols + j, c = C[n], x = x0 + j * L.step, y = L.top + r * L.step; matCell(x, y, L.w, c ? c.col : UI.dim, !!c, !!c && n === sel); if (!c) continue;
    if (c.pic) c.pic(x + L.w / 2, y + L.w / 2 + 1, L.z); else matPic(c.k, x + L.w / 2, y + L.w / 2 + 1, L.z);
    if (c.it) { const s = c.it.slot === 'ally' ? '' : compare(c.it); if (c.it.lvl) textO(`Lv${c.it.lvl}`, x + 5, y + L.w - 10, L.num - 3, '#fff', 'left', true); if (c.it.up) textO(`+${c.it.up}`, x + 5, y + 13, L.num - 3, UI.gold, 'left', true); if (s === '▲') textO(s, x + L.w - 5, y + 13, L.num - 3, UI.green, 'right', true); }
    else textO(String(c.part || c.n()), x + 5, y + L.w - 11, L.num, '#fff', 'left', true);
    hot(x, y, L.step, L.step, () => matPick(n));
  }
  scrollBar(829, L.top, L.vis * L.step - 4, top, L.vis, rows);
  const c = C[sel]; if (!c) { text(['안 낀 장비가 없다', '소모품이 없다', '모은 재료가 없다'][w.sub], 960, 380, 15, UI.dim, 'center'); return; }
  if (c.mat) c.info(); else { matCell(856, 200, 96, c.col, true); if (c.pic) c.pic(904, 249, 90); else matPic(c.k, 904, 249, 90); const T = matLines(318); T(c.name, 17, c.col, true); if (!c.it) T(`가진 것 ${c.n()}개`, 14, UI.text); T.gap(4); c.info(T); }
  const a = c.act && c.act(); if (!a) return; if (a.off) text(a.off, 960, 612, 14, UI.dim, 'center'); else winBtn(keyN(K('act') + ' ', '') + a.t, 852, 592, 216, 38, 'Enter');
}
