// PROTOTYPE - NOT FOR PRODUCTION
// 요괴 재료와 장비 제작 (CRAFT-001): 재료 41종, 푸른·보랏빛 제작, 저잣거리 보스 넷의 세트. 숫자는 config.js의 mat_*, craft_*, set_*
// index.html이 부를 때 그쪽의 state·tune을 쓴다. 모은 것은 모두 p.mk 하나에 담아 저장한다.
/** 요괴마다 떨어뜨리는 재료 이름. 속성은 그 요괴의 속성을 따른다 */
window.MATS = {
  wisp: '푸른 심지', toad: '두꺼비 기름', water: '젖은 머리카락', club: '방망이 옹이', jang: '묵은 장승 껍질', jangsan: '흉내 내는 목소리 구슬', eoduk: '그림자 조각', dokgak: '외짝 짚신', yeongno: '붉은 부리', dueok: '돌 같은 손톱', gangcheol: '바싹 마른 비늘', changgwi: '홀리는 방울', sammokgu: '셋째 눈',
  inmyeon: '사람 얼굴 깃털', geuseun: '검은 옷자락', samjok: '세 발 개의 발톱', dongja: '산삼 잔뿌리', duduri: '달군 망치 조각',
  datbal: '긴 부리 조각', jangja: '해초 타래', singiru: '신기루 진주', ineo: '인어 비늘', sondol: '얼어붙은 바람 한 줌',
  yagwang: '빛나는 신발 끈', dalgyal: '빈 달걀 껍데기', yonggari: '얼음 쟁기 날', maegu: '여우 구슬', palcheok: '여덟 자 옷고름',
  dungap: '주워 먹은 손톱', bitjaru: '몽당 싸리비', geolgwi: '빈 밥그릇', mongdal: '낡은 사주단자', songaksi: '붉은 댕기',
  oenun: '외눈 수정', geuseunsae: '비 젖은 띠풀', saette: '검은 깃털 한 줌', dochaebi: '그을린 갓끈', samdu: '무덤 흙 묻은 발톱',
  mulgoe: '물괴의 갈기', eocheo: '지붕 기와 조각', myodusa: '고양이 수염',
  gaekgwi: '풀린 넋줄', kkamagwi: '먹물 밴 깃', nachal: '부러진 창끝',
  mangtae: '질긴 망태 끈', sanmae: '병에 담긴 구름', sammae: '세 갈래 발톱',
};
/** 들판에 적게 나와서 더 잘 떨어지는 요괴 */
const MAT_RARE = ['samdu', 'sondol', 'saette', 'songaksi'];
/** 보스 세트. mat 보스 재료, ks 함께 드는 요괴 재료 둘, won 이겼는지 적힌 자리 (key가 있으면 state.bossWon 안) */
window.SETS = {
  fox: { name: '여우불', boss: '구미호', mat: '구미호 꼬리털', ks: ['wisp', 'toad'], won: 'won', two: () => `치명 +${pct(tune.set_fox2)}`, three: () => `축지 뒤 ${tune.set_fox3_t}초 동안 주는 피해 +${pct(tune.set_fox3)}` },
  bul: { name: '쇠껍질', boss: '불가사리', mat: '녹지 않는 쇠 껍질', ks: ['jangsan', 'eoduk'], won: 'won2', two: () => `방어 +${pct(tune.set_bul2)}`, three: () => `받는 피해 -${pct(tune.set_bul3)}` },
  imugi: { name: '용비늘', boss: '이무기', mat: '용이 못 된 비늘', ks: ['yeongno', 'dueok'], won: 'won3', two: () => `체력 +${pct(tune.set_imu2)}`, three: () => `${KXC()} 기술 대기 -${pct(tune.set_imu3)}` },
  sangun: { name: '흰 범', boss: '산군', mat: '흰 범의 수염', ks: ['changgwi', 'sammokgu'], won: 'won4', two: () => `공격 +${pct(tune.set_san2)}`, three: () => `체력이 절반 아래인 적에게 주는 피해 +${pct(tune.set_san3)}` },
  bulgae: { name: '해 삼킨 개', boss: '그믐 불개', mat: '불개의 식은 송곳니', ks: ['yagwang', 'palcheok'], won: 'bulgaeN', key: true, two: () => `약점을 찌를 때 주는 피해 +${pct(tune.set_bulgae2)}`, three: () => `멈춘 적에게 주는 피해 +${pct(tune.set_bulgae3)}` },
  geogu: { name: '큰 입', boss: '거구귀', mat: '거구귀의 앞니', ks: ['mangtae', 'sanmae'], won: 'geogu', key: true, two: () => `X·C 기술 대기 -${pct(tune.set_geogu2)}`, three: () => `보스에게 주는 피해 +${pct(tune.set_geogu3)}` },
  styx: { name: '명부', boss: '동방삭', mat: '삼천갑자의 갓끈', ks: ['kkamagwi', 'nachal'], won: 'dongbang', key: true, two: () => `주는 피해 +${pct(tune.set_styx2)}`, three: () => `쓰러질 때 체력 ${pct(tune.set_styx3)}로 한 번 버틴다 (${tune.set_styx3_cd}초마다)` },
  shadow: { name: '그림자', boss: '그믐 그림자', mat: '접힌 그림자', ks: ['dokgak', 'gangcheol'], won: 'geurimja', key: true, two: () => `축지 뒤 ${tune.set_shadow2_t}초 동안 받는 피해 -${pct(tune.set_shadow2)}`, three: () => `체력이 절반 넘은 적에게 주는 피해 +${pct(tune.set_shadow3)}` },
  goldpig: { name: '황금', boss: '그믐 금돼지', mat: '금빛 엄니 조각', ks: ['geolgwi', 'dungap'], won: 'geumdwaejiN', key: true, two: () => `받는 피해 -${pct(tune.set_goldpig2)}`, three: () => `내 체력이 절반 넘게 있으면 주는 피해 +${pct(tune.set_goldpig3)}` },
};
const pct = v => `${Math.round(v * 100)}%`;
const CRAFT_SLOTS = ['weapon', 'armor', 'charm'];
/** 제작법을 모은 장수마다 주는 보상 */
const RECIPE_REWARDS = [[10, '봉인부 10개 · 칭호 「손재주꾼」', p => { p.seals += 10; state.title = '손재주꾼'; }]];
/** 모은 재료와 제작법: m 요괴 재료, b 보스 재료, got 얻어 본 재료, n 보스를 이긴 횟수, rec 제작법, rew 받은 보상 */
function mk() { const p = state.p; if (!p.mk || !p.mk.rew) p.mk = Object.assign({ m: {}, b: {}, got: {}, n: {}, rec: {}, rew: [] }, p.mk); return p.mk; }
const matN = k => mk().m[k] || 0;

/** 그 세트의 보스를 이겼나 */
const setWon = S => S.key ? !!(state.bossWon || {})[S.won] : !!state[S.won];
/** 보스 이름표(state.bossWon의 이름)로 세트를 찾는다. 없으면 undefined */
const setOfBoss = key => Object.keys(window.SETS).find(id => window.SETS[id].key && window.SETS[id].won === key);

// ---- 세트 효과 ----
/** 지금 낀 장비 가운데 그 세트가 몇 개인가 */
const setN = id => { const g = state.p.gear; return CRAFT_SLOTS.reduce((n, sl) => n + (g[sl] && g[sl].set === id ? 1 : 0), 0); };
/** 능력치 배율 (두 개 효과) */
const setMul = k => k === 'atk' ? (setN('sangun') >= 2 ? 1 + tune.set_san2 : 1) : k === 'def' ? (setN('bul') >= 2 ? 1 + tune.set_bul2 : 1) : setN('imugi') >= 2 ? 1 + tune.set_imu2 : 1;
const setCrit = () => setN('fox') >= 2 ? tune.set_fox2 : 0;
/** X·C 대기 배율 (용비늘 셋) */
const setCd = () => (setN('imugi') >= 3 ? 1 - tune.set_imu3 : 1) * (setN('geogu') >= 2 ? 1 - tune.set_geogu2 : 1);
/** 내가 받는 피해 배율 (쇠껍질 셋) */
const setGuard = () => (setN('bul') >= 3 ? 1 - tune.set_bul3 : 1) * (setN('goldpig') >= 2 ? 1 - tune.set_goldpig2 : 1) * (setN('shadow') >= 2 && state.t < (state.p.shadeT || 0) ? 1 - tune.set_shadow2 : 1);
/** 보스나 요괴가 멈추거나 멍한가 */
const halted = e => e.stun > 0 || e.stuck > 0 || e.dizzy > 0;
/** 내가 요괴 e에게 aType 속성으로 주는 피해 배율 */
const setHit = (e, aType) => (setN('styx') >= 2 ? 1 + tune.set_styx2 : 1) * (setN('bulgae') >= 2 && typeMult(aType, e.type || null) > 1 ? 1 + tune.set_bulgae2 : 1) * (setN('geogu') >= 3 && e.boss ? 1 + tune.set_geogu3 : 1) * (setN('bulgae') >= 3 && halted(e) ? 1 + tune.set_bulgae3 : 1) * (setN('shadow') >= 3 && e.hp > e.hpMax * 0.5 ? 1 + tune.set_shadow3 : 1) * (setN('goldpig') >= 3 && state.p.hp > pStats().hpMax * 0.5 ? 1 + tune.set_goldpig3 : 1) * (setN('fox') >= 3 && state.t < (state.p.foxT || 0) ? 1 + tune.set_fox3 : 1) * (setN('sangun') >= 3 && e.hp < e.hpMax * 0.5 ? 1 + tune.set_san3 : 1);
/** 구르기를 시작했다 */
function setRoll() { if (setN('shadow') >= 2) state.p.shadeT = state.t + tune.roll_time + tune.set_shadow2_t; if (setN('fox') >= 3) state.p.foxT = state.t + tune.roll_time + tune.set_fox3_t; }

// ---- 재료 얻기 ----
/** 쓰러뜨린 요괴가 재료를 떨어뜨린다 */
function dropMats(e) {
  if (!window.MATS[e.kind] || e.minion) return;
  const n = e.bounty ? tune.mat_bounty : e.leader ? tune.mat_lead : rng() < (MAT_RARE.includes(e.kind) ? tune.mat_rare : tune.mat_drop) ? 1 : 0;
  for (let i = 0; i < n; i++) addLoot(e.x, e.y, 'mat', { kind: e.kind });
}
/** 요괴 재료를 n개 얻는다 */
function addMat(kind, n = 1) {
  const M = mk(), first = !Object.keys(M.got).length; M.m[kind] = (M.m[kind] || 0) + n; M.got[kind] = 1;
  if (first) { toast(`요괴 재료 ${window.MATS[kind]} · 대장간 '장비 만들기'에서 쓰고, ${keyN(K('mats') + ' 가방', '메뉴의 가방')}에서 본다`, UI.gold, 5); addChat(null, '요괴가 떨어뜨린 재료로 대장간에서 장비를 만들 수 있습니다', UI.gold); }
  for (const id in window.SETS) if (window.SETS[id].ks.every(k => M.got[k])) learnRecipe(id, 'armor');
}
/** 제작법 한 장을 익힌다. 이미 있으면 아무 일도 없다 */
function learnRecipe(id, sl) {
  const M = mk(), key = `${id}.${sl}`, S = window.SETS[id]; if (M.rec[key]) return; M.rec[key] = 1;
  const n = Object.keys(M.rec).length, s = `${S.name} ${GEAR.slots[sl]} 제작법`; toast(`${s}을 익혔다 (${n}장째)`, '#ffd870', 4); addChat(null, `${s}을 익혔습니다`, '#ffd870'); sfx.quest();
  for (const [need, what, give] of RECIPE_REWARDS) if (n >= need && !M.rew.includes(need)) { M.rew.push(need); give(state.p); toast(`제작법 ${need}장 달성! 보상: ${what}`, '#ffd870', 4.5); addChat(null, `제작법 ${need}장 달성 · ${what}`, '#ffd870'); }
}
/** 보스를 이겼다. 이긴 표시(won…)를 적기 전에 부른다 */
function bossMats(id) {
  const M = mk(), S = window.SETS[id], n = state.raid ? BTIER.matN(BTIER.now(), BTIER.first(state.raid.kind)) : setWon(S) ? tune.mat_boss_again : tune.mat_boss_first; M.b[id] = (M.b[id] || 0) + n; M.n[id] = (M.n[id] || 0) + 1;
  toast(`${S.mat} ${n}개를 얻었다 (모두 ${M.b[id]}개)`, '#ffd870', 4.5); learnRecipe(id, 'weapon'); if (M.n[id] >= tune.set_charm_wins) learnRecipe(id, 'charm');
}
/** 끝없는 굴: 다섯 층마다 가 본 마을의 요괴 재료 */
function caveMats(f) {
  if (f % 5) return; const ks = knownKinds().filter(k => window.MATS[k]), got = {};
  for (let i = 0; i < tune.mat_cave; i++) { const k = ks[Math.floor(rng() * ks.length)]; addMat(k); got[k] = (got[k] || 0) + 1; }
  addChat(null, `${f}층 · ${Object.keys(got).map(k => `${window.MATS[k]} ${got[k]}`).join(', ')}`, '#ffd870');
}
/** 저장을 읽은 뒤. 재료가 생기기 전 저장이면 이미 이긴 보스의 무기 제작법을 준다 */
function loadCraft(d) {
  state.p.mk = d.mk || null; const M = mk(), old = !d.mk;
  for (const id in window.SETS) if (setWon(window.SETS[id]) && !M.rec[`${id}.weapon`]) M.rec[`${id}.weapon`] = 1;
  if (old && d.lv > 1) toast(`새 소식: 요괴가 재료를 떨어뜨려요 · 대장간 '장비 만들기'에서 쓰세요`, UI.gold, 6);
}

// ---- 대장간 '장비 만들기' ----
/** 칸·레벨·등급을 정해 장비 하나 */
function slotGear(sl, lvl, r) {
  if (sl === 'ally') return makeAllyGear(state.p.lv, r);
  let it; for (let i = 0; i < 200; i++) { it = makeGear(lvl, r); if (it.slot === sl) return it; } return it;
}
/** need개를 고른다: 세트에 안 드는 재료, 그 가운데 많이 가진 것부터. type을 주면 그 속성만. 모자라면 null */
const setMat = k => Object.values(window.SETS).some(S => S.ks.includes(k)) ? 1 : 0;
function pickMats(need, type) {
  const M = mk().m, L = Object.keys(M).filter(k => M[k] > 0 && window.MATS[k] && (!type || Y[k].type === type)).sort((a, b) => setMat(a) - setMat(b) || M[b] - M[a]), use = {}; let left = need;
  for (const k of L) { const n = Math.min(left, M[k]); if (n) use[k] = n; left -= n; } return left > 0 ? null : use;
}
const typeSum = t => { const M = mk().m; return Object.keys(M).reduce((s, k) => s + (window.MATS[k] && (!t || Y[k].type === t) ? M[k] : 0), 0); };
function spendMats(use) { const M = mk().m; for (const k in use) { M[k] -= use[k]; if (M[k] <= 0) delete M[k]; } }
const useLine = use => { const L = Object.keys(use), s = L.slice(0, 3).map(k => `${window.MATS[k]} ${use[k]}`).join(' · '); return L.length > 3 ? `${s} 외 ${L.length - 3}종` : s; };
/** 만든 장비를 가방에 넣고 알린다 */
function madeGear(it) {
  const p = state.p; p.bag.push(it); sfx.rare(); state.shake = 3; burst(p.x, p.y - 30, GEAR.rarity_col[it.r], 16, 140);
  state.shop.msg = `깡! 깡! 깡! …자, ${it.name}. ${gearLine(it)}. ${it.slot === 'ally' ? keyN(K('allies') + ' 동료 창', '도감 창 동료 탭') : EQN()}에서 ${it.slot === 'ally' ? '달아 주게' : '끼게'}.`; toast(`${it.name} 만듦`, GEAR.rarity_col[it.r], 3); events.push({ t: 'craft', slot: it.slot, r: it.r, set: it.set || null });
}
/** 만들 때 나오는 레벨: 보랏빛 장비와 같이 내 레벨 +2. 세트마다 두던 최고 레벨은 없앴다 (SET-LV-001, A안) */
const setLv = () => state.p.lv + 2, setGold = () => tune.set_gold;
/** 세트 장비 하나를 만든다 */
function craftSet(id, sl) {
  const S = window.SETS[id], M = mk(), it = slotGear(sl, setLv(), 3); M.b[id] -= tune.set_boss; spendMats({ [S.ks[0]]: tune.set_mat, [S.ks[1]]: tune.set_mat });
  it.set = id; it.name = `${S.name} ${it.base}`; madeGear(it);
}
const RECIPE_HOW = { weapon: S => `${josa(S.boss, '을/를')} 이기면`, armor: S => `${window.MATS[S.ks[0]]}, ${josa(window.MATS[S.ks[1]], '을/를')} 하나씩 얻으면`, charm: S => `${josa(S.boss, '을/를')} ${tune.set_charm_wins}번 이기면` };
/** 창 이름 'craft…'의 줄. craft 첫 창, craft:blue 푸른, craft:purple 보랏빛, craft:mats 모은 재료, craft:<세트> */
function craftRows(page) {
  const p = state.p, M = mk(), id = page.split(':')[1];
  if (!id) return [
    { name: '푸른 장비 ▶', desc: `요괴 재료 아무것이나 ${tune.craft_mat}개로 원하는 칸을 만든다`, page: 'craft:blue' },
    { name: '보랏빛 장비 ▶', desc: `같은 속성의 요괴 재료 ${tune.craft_purple_mat}개로 원하는 칸을 만든다`, page: 'craft:purple' },
    ...Object.entries(window.SETS).map(([k, S]) => ({ name: `${S.name} 세트 (${S.boss}) ▶`, desc: `제작법 ${CRAFT_SLOTS.filter(sl => M.rec[`${k}.${sl}`]).length}/3장 · ${S.mat} ${M.b[k] || 0}개`, page: `craft:${k}` })),
    { name: '모은 재료 보기 ▶', desc: `요괴 재료 ${typeSum()}개`, page: 'craft:mats' }];
  if (id === 'mats') {
    const L = [...Object.keys(window.SETS).filter(k => M.b[k] > 0).map(k => ({ name: `${window.SETS[k].mat} ${M.b[k]}개`, desc: `${window.SETS[k].boss} · ${window.SETS[k].name} 세트에 쓴다`, look: true })),
      ...Object.keys(window.MATS).filter(k => M.m[k] > 0).map(k => { const S = Object.values(window.SETS).find(s => s.ks.includes(k)); return { name: `${window.MATS[k]} ${M.m[k]}개`, desc: `${Y[k].type} 속성 · ${Y[k].name}${S ? ` · ${S.name} 세트에 쓴다` : ''}`, look: true }; })];
    return L.length ? L : [{ name: '(아직 모은 재료가 없음)', desc: '요괴를 쓰러뜨리면 재료가 떨어진다', cost: null, none: '들판에 나가 요괴부터 잡아 오게.' }];
  }
  if (id === 'blue') return [...CRAFT_SLOTS, 'ally'].map(sl => { const n = tune.craft_mat, use = pickMats(n), have = Math.min(n, typeSum());
    return { name: `푸른 기운의 ${GEAR.slots[sl]} 만들기`, cost: tune.craft_gold, shard: tune.craft_shard, mat: [have, n], lack: use ? null : `요괴 재료가 모자라네. (${n - have}개 더 필요)`,
      desc: `Lv${p.lv + (sl === 'ally' ? 0 : 1)} 푸른 등급 · ${use ? `쓸 재료: ${useLine(use)}` : '요괴 재료가 더 필요하다'}`, buy: () => { spendMats(use); madeGear(slotGear(sl, p.lv + 1, 2)); } }; });
  if (id === 'purple') { const n = tune.craft_purple_mat, best = Object.keys(TYPE_COL).sort((a, b) => typeSum(b) - typeSum(a))[0], use = pickMats(n, best), have = Math.min(n, typeSum(best)); // 가장 많이 모은 속성을 쓴다
    return CRAFT_SLOTS.map(sl => ({ name: `보랏빛 전설의 ${GEAR.slots[sl]} 만들기`, cost: tune.craft_purple_gold, shard: tune.craft_purple_shard, mat: [have, n], lack: use ? null : `같은 속성 재료가 모자라네. (${best} 재료 ${n - have}개 더 필요)`,
      desc: `Lv${p.lv + 2} 보랏빛 등급 · ${use ? `쓸 재료: ${useLine(use)}` : `가장 많은 속성은 ${best} ${have}개`}`, buy: () => { spendMats(use); madeGear(slotGear(sl, p.lv + 2, 3)); } })); }
  const S = window.SETS[id], b = M.b[id] || 0, need = [[S.mat, b, tune.set_boss], ...S.ks.map(k => [window.MATS[k], matN(k), tune.set_mat])], miss = need.filter(x => x[1] < x[2]);
  return CRAFT_SLOTS.map(sl => M.rec[`${id}.${sl}`]
    ? { name: `${S.name} ${GEAR.slots[sl]} 만들기`, cost: setGold(), shard: tune.set_shard, mat: [need.reduce((t, x) => t + Math.min(x[1], x[2]), 0), need.reduce((t, x) => t + x[2], 0)], lack: miss.length ? `${miss.map(x => `${x[0]} ${x[2] - x[1]}개`).join(', ')}만 더 구해 오게.` : null,
      desc: `Lv${setLv()} 보랏빛 · ${need.map(x => `${x[0]} ${x[1]}/${x[2]}`).join(' · ')}`, buy: () => craftSet(id, sl) }
    : { name: `${S.name} ${GEAR.slots[sl]} (제작법 없음)`, cost: null, desc: `${RECIPE_HOW[sl](S)} 제작법을 얻는다`, none: '만드는 법을 모르는 물건일세. 제작법부터 구해 오게.' });
}
/** 창을 열 때 대장장이가 하는 말 */
function craftHello(page) {
  if (page === 'melt') return '안 쓰는 건 녹여서 다시 쓰는 게 대장간 법이야.';
  const S = window.SETS[page.split(':')[1]]; if (S) return `${S.name} 세트 · 두 개: ${S.two()} · 세 개: ${S.three()}`;
  return page === 'craft:mats' ? '어디, 뭘 모아 왔나 보세.' : '재료만 넉넉하면 뭐든 만들어 주지.';
}
/** 뒤로 가면 나올 창 */
const craftUp = page => page && page.includes(':') ? page.split(':')[0] : null;
/** 장비 창에 적는 세트 설명 두 줄 */
const setLines = it => { const S = window.SETS[it.set]; return S ? [`${S.name} 세트 (지금 ${setN(it.set)}/3)`, `두 개: ${S.two()}`, `세 개: ${S.three()}`] : []; };
/** 바닥에 떨어진 재료: 속성 빛깔의 작은 꾸러미 */
function matIcon(x, y, kind) {
  if (ITEM.drop('drop-mat', Math.round(x), Math.round(y) + 9, 22, 'cool', TYPE_COL[Y[kind].type])) return;
  x = Math.round(x); y = Math.round(y); ctx.fillStyle = UI.edge; ctx.fillRect(x - 8, y - 5, 16, 13); ctx.fillRect(x - 5, y - 9, 10, 5);
  ctx.fillStyle = TYPE_COL[Y[kind].type]; ctx.fillRect(x - 6, y - 3, 12, 9); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(x - 3, y - 7, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x - 4, y - 1, 3, 3);
}
