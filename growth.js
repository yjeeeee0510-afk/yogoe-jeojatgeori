// PROTOTYPE - NOT FOR PRODUCTION
// 50레벨 뒤의 자람 (WELL-DEV-001): 금빛 장비(꺼지지 않는 불씨)와 동료 두 번째 진화(달 뜬 우물물). 숫자는 config.js의 gild_*, evolve2_*
// index.html이 부를 때 그쪽의 state·tune을 쓴다. 불씨는 p.embers, 우물물은 p.moons에 센다.
/** 두 번째 진화의 이름. 필살기 이름은 첫 진화 그대로이고 더 세다 */
window.EVOLVE2 = {
  wisp: '하늘 귀화', water: '용궁 수살귀', jang: '지하여장군', club: '도깨비 대왕', toad: '달두꺼비', jangsan: '산울림 장산범', eoduk: '한밤 어둑시니', yeongno: '백 양반 삼킨 영노',
  dueok: '하늘 누르는 두억시니', changgwi: '산군의 창귀', sammokgu: '저승 삼목구', gangcheol: '큰 불가뭄 강철이', dokgak: '달 밟는 독각대왕', geuseun: '해 삼킨 그슨대', inmyeon: '만세 인면조', samjok: '해 속의 삼족구',
  dongja: '산신의 동자삼', duduri: '하늘 대장 두두리', jangja: '한바다 장자마리', datbal: '스무 발 주둥이', ineo: '용왕의 인어', sondol: '섣달 바람 손돌', singiru: '없는 섬 신기루 조개', yagwang: '설날 밤 야광귀',
  dalgyal: '금 간 하늘 달걀귀', palcheok: '구름 닿은 팔척귀', yonggari: '얼음 밑 용갈이', maegu: '구슬 머금은 매구', dungap: '정승 둔갑쥐', mongdal: '백년해로 몽달귀', geolgwi: '곳간 지킨 걸귀', songaksi: '꽃가마 손각시',
  bitjaru: '달마당 빗자루 도깨비', oenun: '먼바다 외눈배기', geuseunsae: '비바람 그슨새', dochaebi: '일곱 형제 도채비', saette: '해 가린 새 떼', samdu: '천 년 삼두구미', mulgoe: '궁궐 지킨 물괴', eocheo: '하늘 용마루 어처구니', myodusa: '비구름 묘두사',
  gaekgwi: '집에 돌아온 객귀', kkamagwi: '이름을 돌려준 까마귀', nachal: '저승문의 우두나찰',
  mangtae: '산 하나 멘 망태 영감', sanmae: '흰 고개 산매', sammae: '삼재 쫓는 삼두매',
};
/** 보랏빛 장비 하나를 금빛으로 올린다. 강화한 단계는 그대로 */
function gildGear(it) {
  if (!it || it.slot === 'ally' || it.r !== 3) return false; const k = (1 + 0.55 * 4) / (1 + 0.55 * 3);
  for (const s of ['atk', 'def', 'hp']) if (it[s]) it[s] = Math.round(it[s] * k); if (it.crit) it.crit = Math.round((it.crit + 0.015) * 1000) / 1000;
  const nm = s => !s ? s : s.includes(GEAR.rarity[3]) ? s.replace(GEAR.rarity[3], GEAR.rarity[4]) : `금빛 ${s}`; it.r = 4; it.name = nm(it.name); if (it.name0) it.name0 = nm(it.name0); return true;
}
/** 대장간 '금빛 올리기' 창의 줄 */
function gildRows() {
  const p = state.p; return ['weapon', 'armor', 'charm'].map(sl => {
    const it = p.gear[sl], ok = it && it.r === 3;
    return { name: `${GEAR.slots[sl]}: ${it ? it.name + (ok ? ' → 금빛' : it.r > 3 ? ' (이미 금빛)' : '') : '(낀 것이 없음)'}`, cost: ok ? tune.gild_gold : null, shard: ok ? tune.gild_shard : 0, ember: ok ? tune.gild_ember : 0,
      desc: ok ? `능력이 21%쯤 오르고 강화 단계는 그대로 · 불씨 ${tune.gild_ember} · 쇳조각 ${tune.gild_shard} · 엽전 ${tune.gild_gold}` : it && it.r > 3 ? gearLine(it) : '보랏빛 장비를 끼고 오면 금빛으로 올릴 수 있다',
      none: it && it.r > 3 ? '이보다 더 고운 빛은 나도 못 내네.' : '이 불씨는 보랏빛 쇠만 견딘다네. 보랏빛을 끼고 오게.', buy: () => { gildGear(it); sfx.rare(); sfx.victory(); state.shake = 5; burst(p.x, p.y - 40, GEAR.rarity_col[4], 40, 260); state.shop.msg = `불씨가 쇠 속으로 들어갔네! ${it.name}일세.`; toast(`${it.name} 완성`, GEAR.rarity_col[4], 4); events.push({ t: 'gild', slot: sl }); } }; });
}
/** 우물가 '달 뜬 우물물 먹이기' 창의 줄 */
function moonRows() {
  const p = state.p, L = [...state.party, ...state.box].filter(m => m.evo && !m.evo2 && m.lv >= tune.evolve2_lv && window.EVOLVE2[m.kind]);
  if (!L.length) return [{ name: '(먹일 동료가 없음)', desc: `레벨 ${tune.evolve2_lv}이 된 동료에게 먹일 수 있다`, cost: null, none: '아직 이 물을 마실 동료가 없다.' }];
  return L.map(m => ({ name: `${mName(m)} Lv${m.lv} → ${window.EVOLVE2[m.kind]}${state.party.includes(m) ? '' : ' (보관함)'}`, desc: `체력과 공격 ${tune.evolve2_mult}배, 필살기도 더 세진다 · 달 뜬 우물물 1`, cost: 0, moon: 1, buy: () => { moonEvolve(m); state.shop.msg = `${mName(m)}의 눈에 달이 떴다.`; state.shop.i = 0; } }));
}
/** 두 번째 진화 */
function moonEvolve(m) {
  if (!m.evo || m.evo2) return; const old = mName(m); m.evo2 = true; const a = state.allies.find(x => x.m === m);
  if (a) { a.hp = allyStats(m).hpMax; a.down = 0; burst(a.x, a.y - 30, '#e8f4ff', 40, 260); pop(a.x, a.y - 100, `진화! ${mName(m)}`, '#fff0b0', 24); state.shake = 5; }
  sfx.rare(); sfx.level(); const s = `${josa(old, '이/가')} ${josa(mName(m), '으로/로')} 진화했다!`; toast(s, UI.gold, 4); addChat(null, s, UI.gold); events.push({ t: 'evolve2', kind: m.kind });
}
/** 불씨와 우물물을 준다 */
function giveGrowth(r, why) {
  if (!r || !(r.ember || r.moon)) return; const p = state.p, got = []; if (r.ember) { p.embers = (p.embers || 0) + r.ember; got.push(`꺼지지 않는 불씨 ${r.ember}`); } if (r.moon) { p.moons = (p.moons || 0) + r.moon; got.push(`달 뜬 우물물 ${r.moon}`); }
  toast(`${why} · ${got.join(', ')}`, '#ffd24a', 4.5); addChat(null, `${why} · ${got.join(', ')}`, '#ffd24a');
  if (r.ember && !p.emberTold) { p.emberTold = true; addChat(null, '꺼지지 않는 불씨 셋이면 대장간에서 보랏빛 장비를 금빛으로 올릴 수 있습니다', '#ffd24a'); }
  if (r.moon && !p.moonTold) { p.moonTold = true; addChat(null, `달 뜬 우물물은 우물골 우물가에서 레벨 ${tune.evolve2_lv} 동료에게 먹입니다`, '#ffd24a'); }
}
