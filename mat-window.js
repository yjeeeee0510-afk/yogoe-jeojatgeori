// PROTOTYPE - NOT FOR PRODUCTION
// '가방' 창 (BAG-001, 예전 '재료' 창 CRAFT-002). B로 열고 방향키로 칸을 옮기고 X로 장비·소모품·재료·재료 도감·제작법을 바꾼다. 가진 것의 목록과 쓰기는 bag.js, 만드는 것은 대장간에서.
// 재료·세트 표와 모은 수는 craft.js, 그림은 mat-icons.js에서 읽는다. index.html의 메뉴가 matUpdate와 drawMats를 부른다.
const MAT_TAB = 4;
/** 아직 세트가 없는 보스: [아이콘, 보스, 세트 이름]. window.SETS에 들어가면 여기서는 저절로 빠진다 */
const SET_LATER = [['goeogong', '괴오공', '천 개의 발'], ['yeoksin', '역신', '처용'], ['bulgae', '불개', '해 삼킨 개'], ['goldpig', '금돼지', '황금'], ['snake', '큰 뱀', '허물'], ['jigwi', '지귀', '불옷']];
const setsLater = () => SET_LATER.filter(([k]) => !window.SETS[k]);
/** 칸 크기와 배치. 휴대폰은 손가락에 맞춰 크게, 넘치면 굴린다 */
const matLay = () => isTouchUI() ? { cols: 7, w: 84, step: 88, z: 75, top: 206, vis: 4, num: 20 } : { cols: 11, w: 54, step: 57, z: 54, top: 203, vis: 99, num: 16 };
/** 창의 상태: sub 지금 보는 쪽. 가진 것 셋(장비·소모품·재료)은 b0·b1·b2, 도감은 i, 제작법은 r에 고른 칸을, bt0~2·top에 맨 위에 보이는 줄을 둔다 */
const MAT_SUBS = ['장비', '소모품', '재료', '재료 도감', '제작법'], MAT_DEX = 3, MAT_REC = 4;
const matWin = () => (state.menu.mats = state.menu.mats || { sub: 0, b0: 0, b1: 0, b2: 0, bt0: 0, bt1: 0, bt2: 0, i: 0, r: 0, top: 0 });
/** 재료 칸 전부: 보스 재료 먼저, 그다음 요괴 재료 */
const matCells = () => [...Object.keys(window.SETS), ...setsLater().map(l => l[0])].map(k => ({ k, boss: true })).concat(Object.keys(window.MATS).map(k => ({ k })));
/** 줄마다 들어가는 칸 번호. 보스와 요괴는 줄을 나눈다 */
function matGrid(cols) {
  const L = matCells(), b = L.filter(c => c.boss).length, rows = [];
  for (let i = 0; i < L.length;) { const end = Math.min(i + cols, i < b ? b : L.length); rows.push(Array.from({ length: end - i }, (_, j) => i + j)); i = end; } return rows;
}
/** 제작법 칸: 세트마다 무기·옷·노리개. 한 줄에 세트 둘 */
const recCells = () => Object.keys(window.SETS).flatMap(id => CRAFT_SLOTS.map(sl => ({ id, sl })));
const recGrid = () => { const n = recCells().length, w = CRAFT_SLOTS.length * 2; return Array.from({ length: Math.ceil(n / w) }, (_, r) => Array.from({ length: Math.min(w, n - r * w) }, (_, j) => r * w + j)); };
/** 그 요괴가 사는 마을 */
function matTown(k) { if (WEEK_KINDS.includes(k)) return REGIONS.jeojat.town; const id = Object.keys(window.REGION_BOUNTIES).find(r => !r.endsWith('N') && window.REGION_BOUNTIES[r].some(B => B.kind === k)); return id ? REGIONS[id].town : ''; }
/** 세트 장비에 드는 것: [아이콘, 가진 수, 필요한 수]와 쇳조각·엽전. ok면 지금 대장간에서 만들 수 있다 */
function recNeed(id, sl) {
  const M = mk(), p = state.p, S = window.SETS[id], mats = [[id, M.b[id] || 0, tune.set_boss], ...S.ks.map(k => [k, matN(k), tune.set_mat])], know = !!M.rec[`${id}.${sl}`], gold = setGold(), shards = p.shards || 0;
  return { mats, know, gold, shards, ok: know && mats.every(x => x[1] >= x[2]) && shards >= tune.set_shard && p.gold >= gold };
}
/** 지금 보는 쪽의 칸 줄(G), 고른 칸과 맨 윗줄의 이름, 한 번에 보이는 줄 수 */
const matPage = () => { const s = matWin().sub; return s < MAT_DEX ? { G: bagGrid(), key: 'b' + s, top: 'bt' + s, vis: bagLay().vis } : s === MAT_DEX ? { G: matGrid(matLay().cols), key: 'i', top: 'top', vis: matLay().vis } : { G: recGrid(), key: 'r', top: 'rtop', vis: 99 }; };
/** 장비 → 소모품 → 재료 → 재료 도감 → 제작법 */
function matFlip(sub) { const w = matWin(); if (w.sub === sub) return; w.sub = sub; sfx.ok(); }
/** 고른 칸을 옮긴다. 휴대폰에서는 고른 줄이 보이게 굴린다 */
function matPick(n) { const w = matWin(), { key } = matPage(); if (w[key] === n) return; w[key] = n; sfx.ok(); }
/** 굴리기: 고른 칸도 보이는 줄로 따라온다 */
function matRoll(d) {
  const w = matWin(), { G, key, top: tk, vis } = matPage(), top = Math.max(0, Math.min(Math.max(0, G.length - vis), (w[tk] || 0) + d)); if (top === (w[tk] || 0)) return; w[tk] = top;
  const r = Math.max(0, G.findIndex(x => x.includes(w[key]))), to = Math.max(top, Math.min(top + vis - 1, r)); if (to !== r) w[key] = G[to][Math.min(G[r].indexOf(w[key]), G[to].length - 1)];
}
/** '가방' 창의 자판. 왼쪽·오른쪽 끝에서 한 번 더 누르면 옆 탭으로 간다 */
function matUpdate() {
  const w = matWin(), M = state.menu; if (pressed('KeyX')) { matFlip((w.sub + 1) % MAT_SUBS.length); return; }
  if (w.sub < MAT_DEX && (pressed('Enter') || pressed('KeyZ'))) { bagUse(); return; }
  const { G, key, top, vis } = matPage(), n = w[key], r = Math.max(0, G.findIndex(x => x.includes(n))), c = Math.max(0, G[r].indexOf(n)), side = d => { M.tab = (M.tab + TABS.length + d) % TABS.length; M.i = 0; sfx.ok(); };
  if (c === 0 && pressed('ArrowLeft')) return side(-1);
  if (c === G[r].length - 1 && pressed('ArrowRight')) return side(1);
  if (c > 0 && navKey('ArrowLeft')) matPick(G[r][c - 1]);
  else if (c < G[r].length - 1 && navKey('ArrowRight')) matPick(G[r][c + 1]);
  else for (const [k, d] of [['ArrowUp', -1], ['ArrowDown', 1]]) if (G[r + d] && navKey(k)) matPick(G[r + d][Math.min(c, G[r + d].length - 1)]);
  const at = Math.max(0, G.findIndex(x => x.includes(w[key]))); w[top] = Math.max(0, Math.min(w[top] || 0, at)); if (at >= w[top] + vis) w[top] = at - vis + 1;
}

// ---- 그리기 ----
const matShade = {};
/** 아이콘 하나. mode: 'no' 그림자만, 'zero' 흐리게 */
function matPic(k, x, y, z, mode) {
  if (ITEM.draw(k, x, y, z, mode === 'no' ? { cell: true, how: 'flat', col: '#3a4178' } : { cell: true, faint: mode === 'zero' && 0.35 })) return;
  let c = MAT_ICON(k);
  if (mode === 'no') { if (!matShade[k]) { const t = matShade[k] = document.createElement('canvas'); t.width = c.width; t.height = c.height; const g = t.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3a4178'; g.fillRect(0, 0, t.width, t.height); } c = matShade[k]; }
  ctx.save(); ctx.imageSmoothingEnabled = false; if (mode === 'zero') ctx.globalAlpha *= 0.35; ctx.drawImage(c, x - z / 2, y - z / 2, z, z); ctx.restore();
}
/** 칸 하나: 얻은 것은 col 바탕, 고른 것은 금테 */
function matCell(x, y, w, col, lit, on) {
  if (window.UISKIN && UISKIN.cell(x, y, w, col, lit, on)) return; // 새 가방 칸 (UI-SKIN-001)
  ctx.fillStyle = INK; ctx.fillRect(x, y, w, w); ctx.fillStyle = lit ? A.shade(col, -0.62) : '#191d42'; ctx.fillRect(x + 2, y + 2, w - 4, w - 4);
  if (lit) { ctx.fillStyle = col; ctx.fillRect(x + 2, y + 2, w - 4, 3); }
  if (on) { ctx.fillStyle = UI.gold; ctx.fillRect(x - 2, y - 2, w + 4, 3); ctx.fillRect(x - 2, y + w - 1, w + 4, 3); ctx.fillRect(x - 2, y - 2, 3, w + 4); ctx.fillRect(x + w - 1, y - 2, 3, w + 4); }
}
const matUnknown = (x, y, size) => textO('?', x, y, size, '#8088c0', 'center', true);
const matCol = c => c.boss ? UI.gold : TYPE_COL[Y[c.k].type];
function drawMats() {
  const w = matWin(), M = mk(), tch = isTouchUI(), nR = Object.keys(M.rec).length;
  MAT_SUBS.forEach((s, i) => { const x = 196 + i * 124, on = w.sub === i; box(x, 142, 116, 34, on); textO((tch || i !== (w.sub + 1) % MAT_SUBS.length ? '' : K('x') + ' ') + s, x + 58, 160, 15, on ? UI.gold : UI.dim, 'center', true); hot(x - 4, 138, 124, 46, () => matFlip(i)); });
  text(w.sub < MAT_DEX ? `엽전 ${state.p.gold}` : `제작법 ${nR}/${recCells().length}장 · 쇳조각 ${state.p.shards || 0}`, 1074, 159, 14, '#c8b89a', 'right');
  box(840, 184, 240, 452); (w.sub < MAT_DEX ? drawBag : w.sub === MAT_DEX ? drawMatGrid : drawRecipes)(w, tch);
}
/** 오른쪽 설명을 위에서부터 채운다 */
function matLines(y) { const T = (s, z, c, bold) => { for (const l of wrapText(s, 212, z)) { text(l, 856, y, z, c, 'left', bold); y += z + 8; } }; T.gap = n => { y += n; }; T.pair = (a, b, c) => { text(a, 856, y, 14, UI.text, 'left'); text(b, 1068, y, 14, c, 'right'); y += 22; }; return T; }
function drawMatGrid(w, tch) {
  const M = mk(), L = matLay(), G = matGrid(L.cols), C = matCells(); let y = L.top, part = '';
  if (tch) rolls(160, 184, 670, 460, L.step, matRoll);
  G.slice(w.top, w.top + L.vis).forEach(row => {
    const name = C[row[0]].boss ? '보스 재료' : '요괴 재료';
    if (name !== part) { if (part) y += tch ? 18 : 17; text(name, 198, y - 10, 13, C[row[0]].boss ? UI.gold : UI.text, 'left', true);
      if (!C[row[0]].boss) Object.keys(TYPE_COL).forEach((t, i) => { ctx.fillStyle = TYPE_COL[t]; ctx.fillRect(280 + i * 52, y - 15, 9, 9); text(t, 293 + i * 52, y - 10, 13, UI.dim, 'left'); }); part = name; }
    row.forEach((n, j) => { const c = C[n], x = 196 + j * L.step + (tch ? j * 2 : 0), got = c.boss ? M.b[c.k] !== undefined : !!M.got[c.k], have = c.boss ? M.b[c.k] || 0 : matN(c.k);
      matCell(x, y, L.w, matCol(c), got, n === w.i); matPic(c.k, x + L.w / 2, y + L.w / 2 + 1, L.z, !got ? 'no' : have ? '' : 'zero');
      if (got) textO(have > 999 ? '999+' : String(have), x + 5, y + L.w - 11, L.num, have ? '#fff' : UI.dim, 'left', true); else matUnknown(x + L.w / 2, y + L.w / 2, tch ? 24 : 18);
      hot(x, y, L.step, L.step, () => matPick(n)); });
    y += L.step;
  });
  if (tch) scrollBar(826, 206, 430, w.top, L.vis, G.length);
  const c = C[w.i] || C[0]; if (c.boss) bossMatInfo(c.k); else yokaiMatInfo(c.k);
}
function yokaiMatInfo(k) {
  const got = !!mk().got[k], know = got || state.seen[k] || state.dex[k], col = TYPE_COL[Y[k].type], T = matLines(318), S = Object.values(window.SETS).find(s => s.ks.includes(k));
  matCell(856, 200, 96, col, got); matPic(k, 904, 249, 90, got ? '' : 'no'); if (!got) matUnknown(904, 248, 30);
  if (know) { const sp = A.SPR[k].idle; spr(sp, 1014, 294, Math.min(1.5, 90 / sp.h, 100 / sp.w), 1); }
  T(know ? window.MATS[k] : '아직 모르는 재료', 17, know ? UI.gold : UI.dim, true); T(got ? `가진 것 ${matN(k)}개` : '아직 얻지 못했다', 14, got ? UI.text : UI.red); T(`${Y[k].type} 속성`, 14, col, true);
  T.gap(6); T('얻는 곳', 13, UI.dim);
  if (know) { T(`${Y[k].name} · ${matTown(k)}`, 15, UI.text, true); T(`보통 ${pct(MAT_RARE.includes(k) ? tune.mat_rare : tune.mat_drop)} · 우두머리 ${tune.mat_lead}개 · 수배 ${tune.mat_bounty}개`, 13, UI.text); } else T(`${matTown(k)}의 요괴를 만나면 알 수 있다`, 14, UI.text);
  T.gap(6); T('쓰는 곳 (대장간)', 13, UI.dim); T('푸른·보랏빛 장비', 14, UI.text); if (S) T(`${S.name} 세트 · 하나에 ${tune.set_mat}개`, 14, GEAR.rarity_col[3], true);
}
function bossMatInfo(k) {
  const S = window.SETS[k], M = mk(), got = M.b[k] !== undefined, T = matLines(318);
  matCell(856, 200, 96, UI.gold, got); matPic(k, 904, 249, 90, got ? '' : 'no'); if (!got) matUnknown(904, 248, 30);
  const O = S || window.BOSS_MATS[k]; T(got || S ? O.mat : '아직 모르는 재료', 17, got || S ? UI.gold : UI.dim, true); T(got ? `가진 것 ${M.b[k]}개` : '아직 얻지 못했다', 14, got ? UI.text : UI.red);
  T.gap(6); T('얻는 곳', 13, UI.dim); T(`${josa(O.boss, '을/를')} 이기면`, 15, UI.text, true); if (S && S.key) T(`낮의 ${josa(S.boss.replace('그믐 ', ''), '도/도')} 준다`, 13, UI.text); else if (!S && BOSSX[{ goeogong: 'ogongN', yeoksin: 'yeoksinN' }[k]]) T(`그믐 ${josa(O.boss, '도/도')} 준다`, 13, UI.text);
  T(`초급 ${BTIER.matN(1)}개 · 중급 ${BTIER.matN(2)}개 · 고급 ${BTIER.matN(3)}개`, 13, UI.text); T('난이도마다 첫 승리는 하나 더', 13, UI.text);
  T.gap(6); T('쓰는 곳 (대장간)', 13, UI.dim); if (S) T(`${S.name} 세트 · 하나에 ${tune.set_boss}개`, 14, GEAR.rarity_col[3], true); else T('세트는 준비 중 · 모아 두세요', 14, UI.text);
}
/** 제작법 창의 칸 크기: 세트가 늘면 줄여서 한 화면에 담는다. h 세트 한 줄, h2 준비 중 한 줄, z 그림 칸 */
function recLay(tch) { const n = Math.ceil(Object.keys(window.SETS).length / 2), h = Math.min(tch ? 98 : 85, Math.floor(336 / n)); return { h, h2: Math.min(54, Math.floor((432 - n * h) / Math.max(1, Math.ceil(setsLater().length / 2)))), z: Math.min(tch ? 74 : 60, h - 18) }; }
function drawRecipes(w, tch) {
  const C = recCells(), col = GEAR.rarity_col[3], card = (i, y, h) => { const x = 196 + (i % 2) * 318; ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x, y, 308, h - 7); return x; }, { h, h2, z } = recLay(tch);
  text('세트마다 무기, 옷, 노리개 하나씩', 198, 196, 13, UI.dim, 'left');
  const ids = Object.keys(window.SETS), y1 = 212 + Math.ceil(ids.length / 2) * h;
  ids.forEach((id, i) => { const S = window.SETS[id], y = 212 + Math.floor(i / 2) * h, x = card(i, y, h); text(S.name, x + 10, y + h / 2 - 16, 16, UI.text, 'left', true); text(S.boss, x + 10, y + h / 2 + 8, 13, UI.dim, 'left');
    CRAFT_SLOTS.forEach((sl, j) => { const n = i * CRAFT_SLOTS.length + j, N = recNeed(id, sl), cx = x + 308 - (CRAFT_SLOTS.length - j) * (z + 4), cy = y + (h - 7 - z) / 2, key = `${id}.${sl}`;
      matCell(cx, cy, z, col, N.know, n === w.r); matPic(key, cx + z / 2, cy + z / 2 + 1, Math.min(60, z), N.know ? '' : 'no'); if (!N.know) matUnknown(cx + z / 2, cy + z / 2, 18);
      if (N.ok) { ctx.fillStyle = UI.green; ctx.fillRect(cx + z - 22, cy + z - 17, 20, 15); textO('!', cx + z - 12, cy + z - 9, 14, '#fff', 'center', true); } hot(cx, cy, z + 4, z + 4, () => matPick(n)); }); });
  setsLater().forEach(([, boss, name], i) => { const y = y1 + Math.floor(i / 2) * h2, x = card(i, y, h2), m = y + (h2 - 7) / 2; text(name, x + 10, m, 15, UI.dim, 'left', true); text(boss, x + 120, m, 13, UI.dim, 'left'); text('준비 중', x + 294, m, 14, UI.dim, 'right'); });
  const c = C[w.r] || C[0]; recipeInfo(c.id, c.sl);
}
function recipeInfo(id, sl) {
  const S = window.SETS[id], N = recNeed(id, sl), M = mk(), col = GEAR.rarity_col[3], T = matLines(408);
  matCell(856, 200, 66, col, N.know); matPic(`${id}.${sl}`, 889, 234, 60, N.know ? '' : 'no'); if (!N.know) matUnknown(889, 233, 22);
  textO(`${S.name} ${GEAR.slots[sl]}`, 934, 214, 17, col, 'left', true); text(`Lv${setLv()} 보랏빛`, 934, 236, 13, UI.text, 'left'); text(N.ok ? '지금 만들 수 있음' : N.know ? '재료 모으는 중' : '제작법 없음', 934, 257, 13, N.ok ? UI.green : N.know ? UI.gold : UI.red, 'left', true);
  text('필요한 재료', 856, 290, 13, UI.dim, 'left');
  N.mats.forEach(([k, a, n], i) => { const x = 856 + i * 70; matCell(x, 304, 62, i ? TYPE_COL[Y[k].type] : UI.gold, true); matPic(k, x + 31, 336, 60); text(`${a}/${n}`, x + 31, 380, 14, a >= n ? UI.green : UI.red, 'center', true); });
  T(`쇳조각 ${N.shards}/${tune.set_shard}`, 13, N.shards >= tune.set_shard ? UI.green : UI.red); T(`엽전 ${N.gold}`, 13, state.p.gold >= N.gold ? UI.green : UI.red);
  if (!N.know) { T.gap(4); T('제작법 얻는 법', 13, UI.dim); T(RECIPE_HOW[sl](S), 13, UI.text); if (sl === 'charm') T(`지금 ${M.n[id] || 0}/${tune.set_charm_wins}번`, 13, UI.gold); }
  T.gap(4); T('세트 효과', 13, UI.dim); T(`두 개: ${S.two()}`, 13, UI.text); T(`세 개: ${S.three()}`, 13, UI.text); T.gap(4); T('만들기는 대장간에서', 13, UI.gold);
}
