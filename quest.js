// PROTOTYPE - NOT FOR PRODUCTION
// 할 일 (QUEST-WIN-001, 대표님 선택: C안): 오른쪽 위 작은 칸, 숫자 1이나 누르기로 여는 '할 일' 창, 작은 지도와 전체 지도의 퀘스트 자리.
// 무엇을 어떤 차례로 하는지는 여기에 적지 않는다. 퀘스트·이야기·부탁·전직·수배·주간 도전의 자료와 지금 상태에서 그때그때 읽는다.
// index.html보다 먼저 읽고, 부를 때 그쪽의 state·REGION·prog 등을 쓴다.
/**
 * 할 일 하나:
 * id 저장에 남기는 이름, k 갈래(색과 이름표), t 제목, s 무엇을, sub 덧붙임, first 먼저 할 일, reg 지역, zone 사냥터,
 * p·n 진행, gift 보상 글, done 보고만 남음, fresh 새로 받을 수 있음, live() 지금 가야 할 자리 {x, y, label} 또는 null
 */
const QUEST = (() => {
  const COL = { 메인: '#ff9ad0', 퀘스트: '#f0c060', 이야기: '#d0b4ff', 전직: '#ff9a8a', 부탁: '#9ce0ff', 수배: '#ffb060', 주간: '#9cf0d0', 마을: '#c8e08a' }, WARN = '#ff9a8a';
  const VIS = 8, ROW = 62, SPAN = 0.25; // 창에 보이는 줄 수, 줄 높이, 목록을 다시 읽는 틈(초)
  // 손으로 하는 부탁(goal.kind 'act')을 어디서 하는가: 그 요괴가 나오는 곳이거나 사냥터 이름
  const ACT = { crash: { k: 'geuseunsae' }, glide: { zone: '억새 오름' }, dodge: { k: 'mulgoe' }, douse: { zone: '그을린 뒤뜰' }, unline: { k: 'eocheo' }, flush: { k: 'myodusa' }, ember: { k: 'samjok' }, song: { k: 'ineo' }, fake: { k: 'jangja' }, count: { k: 'yagwang' }, twin: { k: 'dalgyal' }, shrink: { k: 'palcheok' }, tail: { k: 'dungap' }, full: { k: 'geolgwi' }, cut: { k: 'gaekgwi' }, name: { k: 'kkamagwi' }, spear: { k: 'nachal' }, laugh: { zone: '서천꽃밭' }, petal: { zone: '서천꽃밭' }, slip: { k: 'mangtae' }, unfog: { k: 'sanmae' }, perch: { k: 'sammae' }, ring: { zone: '구름바다' }, ribbon: { k: 'mongdal' }, bright: { zone: '들판' }, fade: { zone: '들판' } };
  const day = id => REGIONS[id].day || id, townOf = id => REGIONS[id].town + (REGIONS[id].night ? '의 밤' : '');
  /** 다른 지역의 표를 잠깐 끼우고 읽는다 (땅은 굽지 않는다) */
  function inRegion(id, fn) { if (id === REGION.id) return fn(); const back = REGION.id; useRegion(id); try { return fn(); } finally { useRegion(back); } }
  const board = () => ({ x: (BOARD[0] + 0.5) * TS, y: BOARD[1] * TS, label: '게시판' });
  const npcAt = (reg, id) => { const n = REGIONS[reg].NPCS.find(m => m.id === id); return n ? { x: n.x, y: n.y, label: n.name, npc: true } : null; };
  const near = L => L.sort((a, b) => Math.hypot(a.x - state.p.x, a.y - state.p.y) - Math.hypot(b.x - state.p.x, b.y - state.p.y))[0] || null;
  /** 그 지역에서 조건에 맞는 가장 가까운 무리 자리. f(사냥터, 우두머리, 작은 요괴들) */
  const pack = (reg, f) => near(REGIONS[reg].PACKS.filter(([z, a, b]) => f(z, a, b)).map(([z, , , , x, y]) => ({ x: (x + 0.5) * TS, y: (y + 0.5) * TS, label: z, zone: z })));
  const kindAt = (reg, k) => pack(reg, (z, a, b) => a === k || b.includes(k));
  const homeOf = z => Object.keys(REGIONS).find(id => !REGIONS[id].night && REGIONS[id].box[z]);
  /** 보상 글 */
  function gift(r) {
    if (!r) return ''; const L = []; if (r.gold) L.push(`엽전 ${r.gold}`); if (r.xp) L.push(`경험치 ${xpOf(r.xp, 'quest')}`); if (r.seals) L.push(`봉인부 ${r.seals}`); if (r.potions) L.push(potText(tune.pot_t_quest, r.potions)); if (r.gear) L.push('장비'); if (r.ward) L.push('장승 부적');
    if (r.talent) L.push(`재주 ${r.talent}점`); if (r.ember) L.push(`꺼지지 않는 불씨 ${r.ember}`); if (r.moon) L.push(`달 뜬 우물물 ${r.moon}`); return L.join(' · ');
  }
  const split = s => { const i = s.indexOf(' ('); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 2).replace(/\)$/, '')]; }; // 괄호 안 도움말은 따로 적는다

  /** 지금 지역의 보스 퀘스트가 이야기나 전직에 막혀 있나 */
  function blocked() {
    if (prog().q >= quests().length || prog().qState !== 'active' || !storyTarget()) return false; const q = quest();
    if (q.boss) return q.kind === 'raid' && !atHome() && !lairOpen(); /* 저잣거리의 '장승골의 부름'은 길이 늘 열려 있다 */ return q.kind === 'raid2' ? !bulReady() : q.kind === 'raid3' ? !state.imuOpen : q.kind === 'raid4' ? !state.sanOpen : false;
  }
  function firstOf() { // 막혔을 때 먼저 할 일
    const sl = storyLine(); if (jobFirst()) return state.p.lv < tune.job1_lv ? `레벨 ${tune.job1_lv}까지 올리기` : `${npcName('hunjang')}께 1차 전직`; return `이야기 '${sl.title}'`;
  }
  function boardTask(here) {
    const P = prog(), reg = REGION.id; if (P.q >= quests().length) return null; const q = quest(), id = 'q:' + reg, o = { id, k: '퀘스트', t: q.title, reg, gift: gift(q) }, [s, sub] = split(q.text);
    if (P.qState === 'none') return { ...o, s: '게시판에서 받으세요', sub: s, fresh: true, at: board() };
    if (P.qState === 'done') return { ...o, s: '다 했어요! 게시판에 보고하세요', done: true, p: q.n, n: q.n, at: board() };
    if (blocked()) return { ...o, s, sub, first: firstOf(), p: P.qProg, n: q.n, at: storyTarget(), live: storyTarget };
    const spot = { x: (q.at[0] + 0.5) * TS, y: (q.at[1] + 0.5) * TS, label: q.title };
    return { ...o, s, sub, p: P.qProg, n: q.n, zone: q.zone || zoneAt(spot.x, spot.y), at: here ? questTarget() : spot, live: questTarget };
  }
  function storyTask() {
    const P = prog(), S = story(), reg = REGION.id; if (P.st >= S.length) return null; const cur = P.st > 0 ? S[P.st - 1] : null, sl = storyLine(), g = storyGoal(), o = { id: 's:' + reg, k: '이야기', reg, at: storyTarget(), live: storyTarget };
    if (!cur) return { ...o, t: S[0].title, s: `${npcName(S[0].npc)}에게 말을 거세요`, fresh: true };
    const [s, sub] = split(sl.text.replace(/ \(\d+\/\d+\)$/, '')), cnt = !sl.ready && g && g.n ? { p: P.stProg, n: g.n } : {};
    return { ...o, t: sl.title, s, sub, ...cnt, ...(jobFirst() ? { first: firstOf() } : {}), done: sl.ready, gift: sl.ready ? gift(S[P.st].reward) : '', npc: sl.ready };
  }
  function jobTask() {
    const J = state.p.job, tr = J && J.trial, nth = n => ['1차', '2차', '3차'][n - 1], hj = homeOfNpc('hunjang'); if (!hj) return null;
    if (!tr) return jobCanTry() ? { id: 'j', k: '전직', t: `${nth(jobT() + 1)} 전직`, s: `${npcAt(hj, 'hunjang').label}께 말을 걸면 시험을 받아요`, reg: hj, fresh: true, at: npcAt(hj, 'hunjang'), gift: jobT() ? '새 비기' : '새 기술 둘과 비기, 합동기' } : null;
    const T = trialOf(tr), L = JOBS.lines[tr.line], full = tr.prog >= T.n, o = { id: 'j', k: '전직', t: tr.tier > 3 ? `${L.name} 배우기` : `${nth(tr.tier)} 전직 시험`, p: Math.min(tr.prog, T.n), n: T.n, gift: tr.tier > 3 ? `${L.name}도 익힌 길이 된다` : `${josa(L.names[tr.tier - 1], '으로/로')} 전직 · 비기 ${L.art[tr.tier - 1]}` }, reg = T.region || homeOf(T.zone) || hj;
    if (full && T.duel) { const at = T.duelAt || reg, w = REGIONS[at].WELL; return { ...o, s: `${T.duelAt ? '우물골 ' : ''}마을 큰 우물을 들여다보고 비친 나와 겨루세요`, done: true, reg: at, at: { x: (w[0] + 0.5) * TS, y: (w[1] + 0.5) * TS, label: '큰 우물' } }; }
    if (full) return { ...o, s: `${npcAt(hj, 'hunjang').label}께 보고하세요`, done: true, reg: hj, at: npcAt(hj, 'hunjang') };
    return { ...o, s: `${T.zone}에서 요괴 ${T.n}마리 쓰러뜨리기`, sub: `${L.how} 쓰러뜨려야 셉니다`, reg, zone: T.zone, at: pack(reg, z => z === T.zone) || (T.region ? pack(reg, () => true) : null) }; // '궁궐 안'처럼 그 지역 어디나 되는 시험은 가까운 무리로
  }
  const homeOfNpc = id => NPCS.some(n => n.id === id) ? REGION.id : Object.keys(REGIONS).find(r => REGIONS[r].NPCS.some(n => n.id === id));
  function errandTask(id) {
    const E = ERRANDS[id], S = errS(id), st = errStep(id), reg = homeOfNpc(id); if (!st || !reg) return null; const o = { id: 'e:' + id, k: '부탁', t: `${E.name}의 부탁`, reg, gift: gift(st.reward) };
    if (!S.active) return errMark(id) ? { ...o, s: `${E.name}에게 말을 거세요`, sub: st.title, fresh: true, at: npcAt(reg, id) } : null;
    const g = st.goal; if (errDone(id)) return { ...o, s: `다 했어요! ${E.name}에게 돌아가세요`, sub: st.title, done: true, p: g.n, n: g.n, at: npcAt(reg, id) };
    const a = g.kind === 'act' ? ACT[g.k] || {} : g, set = g.set || 'sams';
    const at = g.kind === 'seal' ? null : g.kind === 'sam' ? near(finds(set).map(f => ({ ...f, label: FINDS()[set].name }))) : g.kind === 'lead' ? pack(reg, (z, l) => l === g.k) : a.zone ? pack(reg, z => z === a.zone) : kindAt(reg, a.k);
    return { ...o, s: st.hint + ({ kill: ' 물리치기', kind: ' 물리치기', lead: ' 물리치기', sam: ' 찾기', seal: '하기' }[g.kind] || ''), sub: st.title, p: S.prog, n: g.n, any: g.kind === 'seal', zone: at && at.zone, at };
  }
  function bountyTask() {
    const B = state.bounty; if (B) return { id: 'b', k: '수배', t: B.e.bounty, reg: REGION.id, p: B.done ? 1 : 0, n: 1, gift: `엽전 ${Math.round(tune.bounty_gold * (1 + B.tier * 0.5))} · 봉인부 2 · 장비`, ...(B.done ? { s: '다 했어요! 게시판에 보고하세요', done: true, at: board() } : { s: `${josa(Y[B.e.kind].name, '을/를')} 물리치세요 (이름 붙은 강한 요괴)`, sub: '다른 지역으로 가면 놓쳐요', zone: B.zone, at: { x: B.e.x, y: B.e.y, label: B.e.bounty }, live: () => ({ x: B.e.x, y: B.e.y - 40, label: B.e.bounty }) }) };
    return bountyOpen() ? { id: 'b', k: '수배', t: '새 수배', s: '게시판에 수배 방이 붙어 있어요', reg: REGION.id, fresh: true, at: board() } : null;
  }
  function weekTask() {
    const S = weekState(), I = weekInfo(S.w), B = WEEK_BONUS[S.bonus]; if (S.claimed) return null;
    const o = { id: 'w', k: '주간', t: '이번 주 도전', gift: `엽전 ${tune.week_gold} · 봉인부 3 · 중급 ${tune.week_seal2} · ${potText(tune.pot_t_quest, 3)} · 장비`, sub: S.bonusGot ? '덤은 받았어요' : `덤: ${B.text(S)} (${Math.min(S.bn, B.n)}/${B.n})` };
    if (weekDone()) return { ...o, s: '다 했어요! 게시판에서 보상을 받으세요', done: true, p: I.n + 1, n: I.n + 1, reg: REGION.id, at: board() };
    const hunt = S.kills < I.n, k = Math.min(S.kills, I.n), d = Math.min(1, S.dun); o.p = k + d; o.n = I.n + 1; o.s = `${Y[I.kind].name} 쓰러뜨리기 ${k}/${I.n}, 도깨비 굴 비우기 ${d}/1`;
    const reg = hunt ? [REGION.id, ...Object.keys(REGIONS).filter(id => !REGIONS[id].night)].find(id => kindAt(id, I.kind)) : 'jeojat'; if (!reg) return { ...o, reg: 'jeojat', at: null };
    const at = hunt ? kindAt(reg, I.kind) : { ...DUN_DOOR, label: '도깨비 굴' }; return { ...o, reg, zone: hunt ? at.zone : '도깨비 굴', at };
  }

  // ---- 다른 지역으로 가는 길: 걷는 길(exits)·뱃길(DOCKS)·당산 등을 이어 첫걸음을 찾는다 ----
  function ways(id, shut) { // shut이면 막힌 길도 까닭(why)과 함께 넣는다
    const d = day(id), L = (REGIONS[d].exits || []).map(E => ({ to: E.to, x: E.tag[1] * TS, y: E.tag[2] * TS, label: E.tag[0], why: !E.need || E.need() ? '' : E.why })).filter(w => shut || !w.why), n = NIGHT.pairOf(d);
    for (const D of DOCKS[d] || []) if (D.open() || shut) L.push({ to: D.to, x: D.x * TS, y: D.y * TS, label: '나룻배', why: D.open() ? '' : '나룻배가 아직 뜨지 않는다' });
    if (n && NIGHT.opened(n)) L.push({ to: id === n ? d : n, x: NIGHT.SPEC[n].altar[0] * TS, y: NIGHT.SPEC[n].altar[1] * TS, label: '당산 등' }); return L;
  }
  function path(from, to) { // from에서 to까지 지나는 길목들. 열린 길이 없으면 null
    const seen = new Set([from]), q = [[from, []]];
    for (let i = 0; i < q.length; i++) for (const w of ways(q[i][0])) { if (seen.has(w.to)) continue; const L = [...q[i][1], w]; if (w.to === to) return L; seen.add(w.to); q.push([w.to, L]); }
    return null;
  }
  function route(to) { const L = path(REGION.id, to); return L && L.length ? { x: L[0].x, y: L[0].y, label: L[0].label, way: true } : null; } // 지금 지역에서 to로 가는 첫 길목
  /** 가는 길이 막혀 있을 때 그 까닭 */
  function whyShut(to) {
    const seen = new Set([REGION.id]), q = [[REGION.id, '']];
    for (let i = 0; i < q.length; i++) for (const w of ways(q[i][0], true)) { if (seen.has(w.to)) continue; const y = q[i][1] || w.why; if (w.to === to) return y; seen.add(w.to); q.push([w.to, y]); }
    return '';
  }
  /** 지금 지역에서 가야 할 자리 */
  const goal = o => o.reg !== REGION.id ? o.way === undefined ? (o.way = route(o.reg)) : o.way : o.live ? o.live() : o.at;

  // ---- 메인 (MAIN-GUIDE-001): 한 지역의 보스를 이기면 다음 지역까지 이어 준다. 차례는 지역의 레벨에서, 열렸는지는 길의 조건에서 읽는다 ----
  const levels = id => NIGHT.SPEC[id] ? NIGHT.SPEC[id].lv : (LANDS.find(D => D.id === id) || {}).lv || [0, 0];
  const chapters = () => Object.keys(REGIONS).sort((a, b) => levels(a)[0] - levels(b)[0]); // 저잣거리는 레벨 표가 없어 맨 앞
  const beaten = id => id === 'jeojat' ? !!state.won4 : !!state.bossWon[REGIONS[id].bossKey] || (id === 'jangseung' && !!state.jangSkip);
  /** 다음 지역까지 할 일을 차례로. 가 본 마을이 두 지역 넘게 떨어져 있으면 역참 말을 먼저 */
  function trip(to) {
    let L = path(REGION.id, to); if (!L) return null; const d = day(to), i = L.findIndex(w => w.to === d), P = REGION.NPCS.find(n => n.id === 'post');
    if (i > 0 && P && state.towns[d] && state.p.gold >= tune.horse_price) L = [{ to: d, x: P.x, y: P.y, label: '역참', post: true }, ...L.slice(i + 1)];
    return L.map(w => { const t = REGIONS[w.to].town; return { ...w, say: w.post ? `역참에서 말을 타고 ${josa(t, '으로/로')} 가세요` : w.label === '당산 등' ? `${t} 당산 등에서 ${REGIONS[w.to].night ? '깊은 밤으로 들어가세요' : '낮으로 돌아가세요'}` : w.label === '나룻배' ? `나룻배를 타고 ${josa(t, '으로/로')} 가세요` : `'${w.label}'로 걸어가세요` }; });
  }
  function mainTask() {
    const to = chapters().find(id => !beaten(id)); if (!to || to === REGION.id) return null;
    const R = REGIONS[to], lv = levels(to), L = trip(to), n = L && L.length, home = to === 'jeojat';
    const o = { id: 'm', k: '메인', t: home ? `${josa(R.town, '으로/로')} 돌아가기` : R.night ? `깊은 밤: ${R.town}` : `다음 마을: ${R.town}`, reg: to, at: null, way: n ? { x: L[0].x, y: L[0].y, label: L[0].label, way: true } : null, sub: home ? '남은 이야기가 기다리고 있어요' : `레벨 ${lv[0]}~${lv[1]}의 요괴가 나와요` };
    if (!n) return { ...o, s: whyShut(to) || '지금은 가는 길이 막혀 있어요', first: { palace: tune.palace_lv, gureum: tune.gureum_lv, hwangcheon: tune.hwang_lv }[to] > state.p.lv ? `레벨 ${{ palace: tune.palace_lv, gureum: tune.gureum_lv, hwangcheon: tune.hwang_lv }[to]}까지 올리기` : '' };
    if (R.night) o.sub += ` · 당산나무 아래 당산 등에 다가가 ${keyN(KJ('act', '을/를'), '금빛 버튼을')} 누르세요`;
    return { ...o, s: L[0].say, list: n > 1 ? L.slice(1).map(w => `그다음: ${w.say}`) : null };
  }
  /** 다음에 갈 곳이 바뀌면 한 번 알린다 */
  function news() {
    if (state.raid || state.travel || state.dun || state.toasts.length || !memo && !state.t) return; const o = lists().all.find(o => o.id === 'm'); if (!o || !beaten(REGION.id) || !o.way || state.mainTo === o.reg) return;
    state.mainTo = o.reg; toast(`${o.t} · ${o.s}`, COL.메인, 6); addChat(null, `메인 퀘스트 · ${o.t}. ${keyN(KJ('quest', '을/를'), '오른쪽 위 칸을')} 누르면 가는 길이 보입니다`, COL.메인); save();
  }
  /** 일곱 마을 지도에서 다음에 갈 마을. 없으면 null */
  const nextTown = () => { const o = lists().all.find(o => o.id === 'm'); return o ? day(o.reg) : null; };

  // ---- 목록 ----
  let memo = null;
  function read() {
    const here = REGION.id, T = [], F = [], add = o => { if (o) (o.fresh ? F : T).push(o); }; add(mainTask()); add(boardTask(true)); add(storyTask()); add(jobTask());
    const E = Object.keys(ERRANDS).map(id => [id, homeOfNpc(id)]).filter(e => e[1]); for (const [id, r] of E) if (r === here) add(errandTask(id)); add(bountyTask());
    for (const r in REGIONS) { if (r === here || !(REGIONS[r].night ? state.nightSeen && NIGHT.opened(r) : state.towns[r])) continue;
      const L = inRegion(r, () => [boardTask(false), storyTask(), ...E.filter(e => e[1] === r).map(e => errandTask(e[0]))]).filter(Boolean), news = L.filter(o => o.fresh); L.filter(o => !o.fresh).forEach(add);
      if (news.length) add({ id: 't:' + r, k: '마을', t: `${townOf(r)}에 새 일 ${news.length}개`, s: '가면 받을 수 있어요', list: news.map(o => `${o.k} · ${o.t}`), reg: r, fresh: true, at: null }); }
    add(weekTask()); return { T, F, all: [...T, ...F] };
  }
  /** 하고 있는 일(T)과 새로 받을 수 있는 일(F) */
  function lists(now) {
    if (now || !memo || memo.st !== state || memo.reg !== REGION.id || Math.abs(state.t - memo.at) > SPAN) memo = { ...read(), st: state, reg: REGION.id, at: state.t };
    return memo;
  }
  const picked = () => state.track ? lists().all.find(o => o.id === state.track) || null : null;
  /** 작은 칸에 보일 일: 따라가기로 고른 것. 이 지역 보스를 이겼으면 남은 보고와 이야기 → 메인. 그 밖에는 이 지역의 퀘스트 → 이야기 → 하던 다른 일 → 새 일 → 주간 도전 */
  function main() {
    const L = lists(), by = id => L.all.find(o => o.id === id), q = by('q:' + REGION.id), s = by('s:' + REGION.id), m = by('m');
    return picked() || (m && m.way && beaten(REGION.id) ? q && q.done ? q : s || m : null) || q || s || m || L.T.find(o => o.k !== '주간') || L.F.find(o => o.k !== '마을') || L.T[0] || L.F[0] || null;
  }

  // ---- 그리기 도움 ----
  const wide = (s, z, b) => { ctx.font = `${b ? 'bold ' : ''}${z}px ${FONT}`; return ctx.measureText(s).width; };
  const cut = (s, z, m, b) => { if (wide(s, z, b) <= m) return s; while (s.length > 1 && wide(s + '…', z, b) > m) s = s.slice(0, -1); return s.trimEnd() + '…'; };
  const badge = (k, x, y) => { ctx.fillStyle = UI.edge; ctx.fillRect(x - 1, y - 10, 48, 20); ctx.fillStyle = COL[k]; ctx.fillRect(x + 1, y - 8, 44, 16); text(k, x + 23, y + 1, 12, INK, 'center', true); };
  const far = g => g ? Math.round(Math.hypot(g.x - state.p.x, g.y - state.p.y) / TS) : null;
  /** 곳: [마을] ▸ [사냥터나 사람]을 따로 상자에 담는다 */
  function place(o, x, y, z) {
    const chip = (s, bg, c) => { const w = wide(s, z, true) + 14; ctx.fillStyle = UI.edge; ctx.fillRect(x, y - 13, w, 26); ctx.fillStyle = bg; ctx.fillRect(x + 1.5, y - 11.5, w - 3, 23); text(s, x + w / 2, y + 1, z, c, 'center', true); x += w; };
    const spot = o.any ? '어디서나' : o.first || !o.zone || o.zone === REGIONS[o.reg].town ? o.at && o.at.label : o.zone; chip(townOf(o.reg), '#3c4270', '#dfe4ff');
    if (spot && !o.at?.way) { ctx.fillStyle = UI.gold; ctx.beginPath(); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x + 12, y); ctx.lineTo(x + 5, y + 5); ctx.fill(); x += 17; chip(spot, '#2f5a48', '#d8ffe4'); }
    const g = o.reg === REGION.id && goal(o); if (g) text(`${far(g)}칸`, x + 10, y + 1, z, UI.dim, 'left');
  }

  /** 오른쪽 위 작은 칸 */
  function drawHudBox() {
    const x = 870, L = lists(), o = main(); box(x, 10, 400, 92); hot(x, 10, 400, 92, tapKey('Quest'));
    if (!o) { textO('할 일을 모두 마쳤어요', x + 20, 34, 17, UI.gold, 'left', true); text(`${josa(REGION.town, '을/를')} 자유롭게 다녀 보세요`, x + 20, 58, 14, UI.text, 'left'); }
    else { const n = o.n > 1 ? `${o.p}/${o.n}` : '', room = 308 - (n ? wide(n, 15) + 10 : 0); badge(o.k, x + 18, 34); textO(cut((o.fresh && ['퀘스트', '이야기'].includes(o.k) ? `새 ${o.k}: ` : '') + o.t, 17, room, true), x + 74, 34, 17, UI.gold, 'left', true); if (n) text(n, x + 382, 34, 15, UI.text, 'right');
      const s = o.first ? `먼저 할 일: ${o.first}` : o.s, c = o.first ? WARN : o.done ? UI.green : UI.text; if (wide(s, 14) <= 362) text(s, x + 20, 58, 14, c, 'left'); else wrapText(s, 362, 13).slice(0, 2).forEach((l, i) => text(l, x + 20, 54 + i * 16, 13, c, 'left')); }
    text([L.T.length ? `할 일 ${L.T.length}개` : '', L.F.length ? `새 일 ${L.F.length}개` : ''].filter(Boolean).join(' · '), x + 20, 87, 13, UI.dim, 'left'); textO(keyN(K('quest') + '  할 일 창', '눌러서 보기'), x + 382, 87, 13, UI.gold, 'right', true);
  }

  // ---- 할 일 창 ----
  function open() { const L = lists(true).all, m = main(); state.quest = { i: Math.max(0, L.indexOf(m)), top: 0 }; state.mode = 'quest'; sfx.ok(); }
  function follow(o) { // 고른 일을 따라가거나, 따라가던 일이면 그만둔다
    const off = state.track === o.id; state.track = off ? null : o.id; state.mode = 'world'; sfx.ok(); toast(off ? '따라가기를 그만둔다' : `따라가기: ${o.t}`, off ? UI.dim : UI.gold, 2.5); save();
  }
  function update() {
    const M = state.quest, L = lists().all; if (['Quest', 'Escape', 'Tab'].some(pressed)) { state.mode = 'world'; sfx.ok(); return; } if (!L.length) return;
    if (navKey('ArrowUp')) { M.i = (M.i + L.length - 1) % L.length; sfx.ok(); } if (navKey('ArrowDown')) { M.i = (M.i + 1) % L.length; sfx.ok(); }
    M.i = Math.min(M.i, L.length - 1); M.top = listTop(M.i, M.top, L.length, VIS); if (pressed('Enter') || pressed('KeyZ')) follow(L[M.i]);
  }
  function draw() {
    const M = state.quest, G = lists(), L = G.all, tch = isTouchUI(); hotClear(); ctx.fillStyle = 'rgba(11,12,22,.6)'; ctx.fillRect(0, 0, W, H); box(140, 60, 1000, 600);
    textO('할 일', 168, 96, 24, UI.gold, 'left', true); text(`하고 있는 일 ${G.T.length} · 새로 할 수 있는 일 ${G.F.length}`, 248, 97, 15, UI.text, 'left'); text(tch ? '눌러서 고르기 · 끌어서 더 보기' : `↑↓ 고르기 · ${K('act')} 따라가기 · ${K('c')} 닫기`, 1072, 97, 14, UI.dim, 'right'); winClose(1112, 92);
    if (!L.length) { text('지금은 할 일이 없어요. 마을 사람들과 게시판을 둘러보세요', W / 2, 340, 18, UI.dim); return; }
    M.i = Math.min(M.i, L.length - 1); M.top = listTop(M.i, M.top, L.length, VIS); rolls(160, 126, 404, VIS * ROW, ROW, d => rollList(M, 'i', 'top', L.length, VIS, d), 60); scrollBar(560, 130, VIS * ROW - 6, M.top, VIS, L.length);
    L.slice(M.top, M.top + VIS).forEach((o, j) => { const i = M.top + j, y = 130 + j * ROW, on = i === M.i, r = o.done ? '보고' : o.fresh ? '새 일' : o.n > 1 ? `${o.p}/${o.n}` : ''; hotRow(166, y, 388, 56, i, () => M.i, v => { M.i = v; });
      ctx.fillStyle = UI.edge; ctx.fillRect(166, y, 388, 56); ctx.fillStyle = on ? UI.gold : '#4a5088'; ctx.fillRect(168, y + 2, 384, 52); ctx.fillStyle = on ? '#33386a' : '#262b52'; ctx.fillRect(170, y + 4, 380, 48);
      const rw = r ? wide(r, 14, true) + 12 : 0, two = state.track === o.id || o.reg !== REGION.id && !['마을', '메인'].includes(o.k); badge(o.k, 182, y + 28); textO(cut(o.t, 16, 294 - rw, true), 240, y + (two ? 20 : 28), 16, on ? UI.gold : UI.text, 'left', true); if (r) text(r, 540, y + 28, 14, o.done ? UI.green : o.fresh ? '#9ce0ff' : UI.text, 'right', !!(o.done || o.fresh));
      if (two) text(state.track === o.id ? '따라가는 중' : townOf(o.reg), 240, y + 41, 12, state.track === o.id ? UI.gold : UI.dim, 'left'); });
    detail(L[M.i], tch);
  }
  function detail(o, tch) { // 고른 일의 상세
    const x = 590, w = 520, para = (s, z, c, b) => { for (const l of wrapText(s, w - (b ? 20 : 0), z)) { text(l, x, y, z, c, 'left', b); y += z + 9; } }, head = s => { y += 12; textO(s, x, y, 15, UI.gold, 'left', true); y += 30; }; let y = 154;
    badge(o.k, x, y); { let z = 22; while (z > 16 && wide(o.t, z, true) > w - 60) z--; textO(cut(o.t, z, w - 60, true), x + 58, y, z, UI.gold, 'left', true); } y += 40; para(o.s, 17, o.done ? UI.green : UI.text); if (o.sub) para(o.sub, 15, UI.dim); if (o.first) para(`먼저 할 일: ${o.first}`, 16, WARN, true);
    if (o.list) { const n = 6; for (const s of o.list.slice(0, n)) { text(cut(s, 15, w), x, y, 15, UI.text, 'left'); y += 24; } if (o.list.length > n) { text(`그 밖에 ${o.list.length - n}개`, x, y, 15, UI.dim, 'left'); y += 24; } }
    head('어디'); place(o, x, y, 16); y += 32;
    if (o.reg !== REGION.id) { const g = goal(o); para(g ? `가는 길: ${g.label} (${far(g)}칸)` : whyShut(o.reg) || '지금은 가는 길이 막혀 있어요', 15, g ? UI.text : WARN); }
    if (o.n) { head('얼마나'); bar(x, y - 6, 400, 10, o.p / o.n, null, UI.gold); text(`${o.p}/${o.n}`, x + 480, y, 16, UI.text, 'right'); y += 18; }
    if (o.gift) { head('보상'); para(o.gift, 16, UI.text); }
    winBtn(state.track === o.id ? keyN(K('act') + ' ', '') + '그만 따라가기' : keyN(K('act') + ' ', '') + '따라가기', 880, 596, 230, 44, 'Enter');
  }

  // ---- 자리 표시 ----
  /** 화살표: 따라가기로 고른 일이 있으면 그것만, 없으면 퀘스트·이야기·수배. 화면 안에 보이는 자리는 언제나 표시한다 */
  function markers(t) {
    const L = lists().all, pick = picked(), base = [...(main() || {}).id === 'm' ? ['m'] : [], 'q:' + REGION.id, 's:' + REGION.id, 'b'].map(id => L.find(o => o.id === id)).filter(o => o && !(o.id === 'b' && o.fresh)), S = pick ? [pick, ...base.filter(o => o !== pick)] : base, seen = [], cx = state.cam.x, cy = state.cam.y;
    S.forEach((o, i) => { const g = goal(o); if (!g || seen.some(q => Math.hypot(q.x - g.x, q.y - g.y) < TS)) return; const on = g.x > cx + 40 && g.x < cx + W - 40 && g.y > cy + 60 && g.y < cy + H - 60;
      if (pick && o !== pick && !on) return; if (REGION.NPCS.some(n => Math.hypot(n.x - g.x, n.y - g.y) < 4) && (o.fresh || o.done) && Math.hypot(g.x - state.p.x, g.y - state.p.y) < 500) return; // 가까운 사람은 머리 위 표시로 보인다
      seen.push(g); drawPointer(g, o.k === '이야기' ? '#d8b8ff' : o.k === '퀘스트' ? UI.gold : COL[o.k], t, i); });
  }
  /** 이 지역 지도에 놓을 표시: [{ x, y, o, main }]. 다른 지역의 일은 그쪽 길목에 놓는다. 같은 자리는 먼저 것 하나만 */
  function marks() {
    if (state.dun || mapCave()) return []; const L = lists(), m = main(), out = [];
    for (const o of [m, ...L.T, ...L.F]) { if (!o || (o === m && out.some(q => q.o === m))) continue; const g = goal(o); if (!g || out.some(q => Math.hypot(q.x - g.x, q.y - g.y) < TS * 1.5)) continue; out.push({ x: g.x, y: g.y, o, main: o === m }); } return out;
  }
  /** 작은 지도: 새 일은 '!', 보고할 일은 '?', 하고 있는 일은 네모. 지도 밖이면 가장자리에 세모로 쪽을 알려 준다. put(x, y)는 지도 위의 자리 */
  function drawMini(put, X0, Y0, w, h) {
    const E = [], blink = Math.floor(state.t * 3) % 2;
    for (const q of marks().reverse()) { const [a, b] = put(q.x, q.y), c = COL[q.o.k], px = Math.max(X0 + 6, Math.min(X0 + w - 6, a)), py = Math.max(Y0 + 7, Math.min(Y0 + h - 7, b)), out = a < X0 || a > X0 + w || b < Y0 || b > Y0 + h, col = q.main && blink ? '#ffffff' : c;
      if (out) { E.push([px, py, Math.atan2(b - (Y0 + h / 2), a - (X0 + w / 2)), col, q.main]); continue; }
      const x = Math.round(px), y = Math.round(py); if (q.o.fresh || q.o.done) { ctx.fillStyle = UI.edge; ctx.fillRect(x - 5, y - 7, 11, 14); ctx.fillStyle = col; ctx.fillRect(x - 4, y - 6, 9, 12); text(q.o.fresh ? '!' : '?', x + 0.5, y + 1, 11, INK, 'center', true); }
      else { ctx.fillStyle = UI.edge; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.fillStyle = col; ctx.fillRect(x - 3.5, y - 3.5, 7, 7); } }
    E.forEach(([x, y, r, c, m], i) => { if (!m && E.some((e, j) => j > i && Math.hypot(e[0] - x, e[1] - y) < 9)) return; // 겹치면 앞선 일 하나만
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); for (const [k, col] of [[7, UI.edge], [4.5, c]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(-k * 0.8, -k); ctx.lineTo(-k * 0.8, k); ctx.fill(); } ctx.restore(); });
  }
  /** 전체 지도에 더할 표시: [갈래, 칸 x, 칸 y]. 퀘스트·이야기·수배 요괴와 길목은 지도가 이미 그린다 */
  function mapMarks() { return marks().filter(q => q.o.id === 'm' || q.o.reg === REGION.id && !(['q:' + REGION.id, 's:' + REGION.id].includes(q.o.id)) && !(q.o.id === 'b' && !q.o.fresh && !q.o.done)).map(q => [q.o.id === 'm' ? 'main' : q.o.fresh ? 'offer' : 'todo', q.x / TS, q.y / TS]); }
  return { COL, lists, main, goal, route, blocked, open, follow, news, nextTown, trip, chapters, beaten, update, draw, drawHudBox, markers, marks, drawMini, mapMarks };
})();
