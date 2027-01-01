// PROTOTYPE - NOT FOR PRODUCTION
// 마우스와 손가락으로 창 쓰기, 그리고 휴대폰 버튼 (PHONE-BTN-001, 대표님 선택: B안).
// 그림을 그리는 쪽이 누를 자리(hot)와 굴릴 자리(rolls)를 그때그때 적어 두면, 여기서 누름·끌기·휠을 찾아 준다.
// index.html보다 먼저 읽고, 부를 때 그쪽의 hit·down·state·scene·canvas를 쓴다. 숫자는 config.js의 touch_*.
const HOT = [], ROLLS = [];
/** 새로 그리기 전에, 또는 위에 창이 덮일 때 아래의 누를 자리를 비운다 */
function hotClear() { HOT.length = 0; ROLLS.length = 0; }
function onScreen(x, y, w, h) { const m = ctx.getTransform(), r = canvas.width / W; return { x: (m.a * x + m.e) / r, y: (m.d * y + m.f) / r, w: w * m.a / r, h: h * m.d / r }; } // 지도 위에 그린 것도 화면 자리로 바꾼다
/** 누를 자리: 누르면 fn */
function hot(x, y, w, h, fn) { HOT.push({ ...onScreen(x, y, w, h), fn }); }
/** 굴릴 자리: 끌면 step만큼마다, 휠은 wheel만큼마다 by(±1) */
function rolls(x, y, w, h, step, by, wheel = 34) { ROLLS.push({ ...onScreen(x, y, w, h), step, by, wheel }); }
const tapKey = code => () => { hit.add(code); };
/** 목록의 한 줄: 처음 누르면 고르고, 고른 줄을 다시 누르면 결정. now()는 지금 고른 줄, once면 한 번에 결정 */
function hotRow(x, y, w, h, i, now, pick, once) { hot(x, y, w, h, () => { if (i === now() || once) { pick(i); hit.add('Enter'); } else { pick(i); sfx.ok(); } }); }
/** 긴 목록 굴리기: 보이는 자리를 옮기고, 고른 줄은 보이는 데로 따라온다 */
function rollList(o, key, topKey, n, vis, by) {
  const top = Math.max(0, Math.min(Math.max(0, n - vis), (o[topKey] || 0) + by)); if (top === (o[topKey] || 0)) return;
  o[topKey] = top; o[key] = Math.max(top, Math.min(top + vis - 1, o[key]));
}
/** 창 안에 그리는 버튼 */
function winBtn(label, x, y, w, h, act, col = UI.gold, size = 16) { box(x, y, w, h); textO(label, x + w / 2, y + h / 2 + 1, size, col, 'center', true); hot(x, y, w, h, typeof act === 'string' ? tapKey(act) : act); }
/** 창 모서리의 닫기 */
function winClose(x, y, act = 'Escape') {
  if (window.UISKIN && UISKIN.close(x, y)) { hot(x - 44, y - 4, 52, 52, tapKey(act)); return; } // 새 창 틀: 닫기 단추를 창 안쪽 모서리에 작게 (대표님 "너무 튄다, 칸 안으로", 2026-12-30)
  box(x - 21, y - 21, 42, 42); textO('×', x, y + 1, 30, UI.text, 'center', true); hot(x - 32, y - 32, 64, 64, tapKey(act)); }

const fsOK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); // 아이폰 사파리 등은 막혀 있다
function toggleFull() {
  const d = document, el = d.documentElement;
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); if (r && r.then) r.then(() => screen.orientation.lock('landscape')).catch(() => { /* 방향 잠금은 안 돼도 괜찮다 */ }); }
  } catch (e) { /* 막힌 브라우저에서는 아무 일도 없다 */ }
}

const pointAt = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
const findAt = (list, q) => { for (let i = list.length - 1; i >= 0; i--) { const z = list[i]; if (q.x >= z.x && q.y >= z.y && q.x <= z.x + z.w && q.y <= z.y + z.h) return z; } return null; };
const viewKey = () => scene + '/' + (state && state.mode);

/** 화면(canvas)에서 누르기·끌기·휠. index.html이 한 번 부른다 */
function pointerSetup() {
  let g = null, wheel = 0, wheelAt = 0;
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return; const q = pointAt(e), z = findAt(HOT, q);
    if (roaming()) { if (z) { z.fn(); e.preventDefault(); } return; }
    if (g) return; g = { id: e.pointerId, q, z, s: findAt(ROLLS, q), y: q.y, moved: false, view: viewKey() }; try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 잡지 못해도 누름은 들어간다 */ }
  });
  canvas.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) { if (e.pointerType === 'mouse') canvas.style.cursor = findAt(HOT, pointAt(e)) ? 'pointer' : ''; return; }
    const q = pointAt(e); if (Math.hypot(q.x - g.q.x, q.y - g.q.y) > 14) g.moved = true;
    if (!g.moved || !g.s || g.view !== viewKey()) return;
    while (Math.abs(q.y - g.y) >= g.s.step) { const d = q.y > g.y ? 1 : -1; g.y += d * g.s.step; g.s.by(-d); }
  });
  canvas.addEventListener('pointerup', e => {
    if (!g || e.pointerId !== g.id) return; const { z, moved, view } = g; g = null;
    if (z && !moved && view === viewKey()) z.fn();
  });
  const drop = e => { if (g && e.pointerId === g.id) g = null; };
  canvas.addEventListener('pointercancel', drop); canvas.addEventListener('lostpointercapture', drop);
  canvas.addEventListener('wheel', e => {
    e.preventDefault(); if (roaming()) return; const s = findAt(ROLLS, pointAt(e)) || ROLLS[ROLLS.length - 1]; if (!s) return;
    const now = performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? 300 : 1); if (now - wheelAt > 300 || d * wheel < 0) wheel = 0; wheelAt = now; wheel += d;
    while (Math.abs(wheel) >= s.wheel) { const k = wheel > 0 ? 1 : -1; wheel -= k * s.wheel; s.by(k); }
  }, { passive: false });
}

// ---- 휴대폰 버튼 --------------------------------------------------------------------------
let FIGHT_T = -9; // 마지막으로 요괴가 가까웠던 때
/** 싸우는 중인가: 보스전이거나 보이는 요괴가 가까이 있다 (숨은 요괴는 버튼으로 들키지 않게 뺀다) */
function touchFight() {
  const p = state.p, now = performance.now() / 1000;
  if ((state.raid && !state.raid.boss.dead) || state.enemies.some(e => !e.dead && !e.hidden && !unseen(e) && e.st !== 'seal' && NIGHT.show(e) > 0.4 && dist(p, e) < tune.touch_fight_r)) FIGHT_T = now;
  return now - FIGHT_T < tune.touch_fight_keep;
}
const useLabel = s => /말 걸기$/.test(s) ? '말걸기' : s.split(/ · | \(|: /)[0];
/** 필살 셋: [동작, 이름, 준비됐나, 남은 몫] 센 것부터 */
function ultList() {
  const p = state.p, L = [];
  if (jobT()) { L.push(['KeyF', '합동기', (p.unite || 0) >= 100, 1 - (p.unite || 0) / 100]); L.push(['KeyV', '비기', !(p.cd.art > 0), Math.max(0, p.cd.art || 0) / artCd()]); }
  L.push(['KeyR', '동료기', !(p.cd.skill > 0), Math.max(0, p.cd.skill || 0) / skillCd()]); return L;
}
/** 지금 화면에 보일 버튼: 이름 → { t: 글, c: 동작, k: 색, f: 기다리는 몫 } */
function touchPlan() {
  const B = {}, act = (t, c = 'Enter') => { B.act = { t, c, k: 'gold' }; }, two = (t, c) => { B.two = { t, c }; }, left = (t, c = 'Escape') => { B.left = { t, c }; };
  if (SETTINGS.on) { if (!SETTINGS.view.wait && !SETTINGS.view.clash) left('닫기'); return B; }
  if (RECORDS.on) { left(RECORDS.view.card ? '뒤로' : '닫기'); return B; } // 내 기록실: 나머지는 창 안의 단추로
  if (scene === 'title') { B.set = { t: '설정', c: 'Set' }; B.sound = { t: '소리', c: 'KeyM' }; if (fsOK) B.full = { t: '전체화면', c: 'FS' }; if (hasSave() && !state.askNew) B.fresh = { t: '처음부터', c: 'KeyN' }; return B; }
  if (scene === 'pause') { left('계속'); return B; }
  if (scene === 'results') { act('돌아가기'); return B; }
  if (scene !== 'play') return B;
  const M = state.mode, m = state.menu;
  if (M === 'starter') act('결정');
  else if (M === 'talk') act('다음');
  else if (M === 'keys') act('알겠어요');
  else if (M === 'shop') { act('고르기'); left(state.shop.page ? '뒤로' : '닫기'); }
  else if (M === 'cave') { act('고르기'); if (state.caveWin && state.caveWin.page !== 'pick') left('닫기'); }
  else if (M === 'tier') { act('겨루기'); left('닫기'); }
  else if (M === 'quest') { const o = QUEST.lists().all[state.quest.i]; if (o) act(state.track === o.id ? '그만' : '따라가기'); left('닫기'); }
  else if (M === 'map') { left('닫기'); if (!mapCave()) { act(state.map.world ? '돌아가기' : state.map.near ? '전체' : '크게', 'KeyZ'); if (!state.map.world) two('일곱 마을', 'KeyX'); } }
  else if (M === 'menu') {
    left(m.swap ? '그만' : m.tree || m.seal || m.pot || allyWin() ? '뒤로' : '닫기'); const r = m.tab && menuRows()[m.i];
    if (m.eqw) { const L = eqRows(m.eqw.m); if (L.length) act(L[m.eqw.i] ? '끼우기' : '떼기'); } else if (m.conv) act('바꾸기'); else if (m.feed) { act('주기'); two('최대', 'KeyX'); }
    else if (m.swap) act('바꾸기');
    else if (m.seal) { act('고르기'); if (m.seal.i) two(m.seal.ask ? '정말 만들기' : '만들기', 'KeyX'); }
    else if (m.pot) { act('고르기'); if (m.pot.i) two(m.pot.ask ? '정말 만들기' : '만들기', 'KeyX'); }
    else if (m.tab === MAT_TAB) { const w = matWin(), t = w.sub < MAT_DEX ? bagActName() : ''; if (t) act(t); two(MAT_SUBS[(w.sub + 1) % MAT_SUBS.length], 'KeyX'); }
    else if (r && m.tab === 1) { act(r.inParty ? '보관함으로' : state.party.length >= tune.ally_max ? '바꾸기' : '데려가기'); two('장신구', 'KeyX'); }
    else if (r && m.tab === 2) { if (r.it.slot !== 'ally') act('끼기'); }
    else if (m.tree) act(treeAct());
    else if (r && m.tab === 3) act('열기');
  } else if (M === 'boat') { const b = state.boat; if (b.kind === 'ghost') B.act = { t: '베기', c: 'KeyZ' }; if (!b.job) { if (B.act) B.use = { t: '바로 가기', c: 'Enter', k: 'gold' }; else act('바로 가기'); } }
  else if (M === 'world') {
    left('메뉴', 'KeyP'); if (state.travel || state.p.dead) return B;
    const p = state.p, fight = touchFight(), it = !state.raid || bossX() ? interactTarget() : null, C = window.HUD_CD || {}, cd = c => C[c] && C[c][1] ? Math.min(1, Math.max(0, C[c][0] / C[c][1])) : 0, sk = c => ({ t: C[c] ? C[c][2] : '', c, f: cd(c) });
    if (it && !fight) act(useLabel(it.label)); else { B.act = { t: '베기', c: 'KeyZ' }; if (it) B.use = { t: useLabel(it.label), c: 'Enter', k: 'gold' }; }
    B.roll = { t: '축지', c: 'Space', f: cd('Space') };
    if (fight || zoneAt(p.x, p.y) !== REGION.town) {
      B.x = sk('KeyX'); B.c = sk('KeyC');
      const U = ultList(), go = U.find(u => u[2]); B.ult = { t: U.length > 1 ? '필살' : '동료기', s: U.length > 1 && go ? go[1] : '', c: 'ULT', f: go ? 0 : Math.min(...U.map(u => u[3])) };
    }
    if (state.enemies.some(e => !e.dead && !e.boss && !e.hidden && !unseen(e) && e.st !== 'seal' && e.hp / e.hpMax <= tune.seal_hint && dist(p, e) <= tune.seal_range)) B.seal = { t: `봉인 ${sealN(sealPick())}`, s: sealPick() > 1 ? SEAL_NAME[sealPick()] : '', c: 'KeyE', k: ['', 'seal', 'seal2', 'seal3'][sealPick()] };
    if (BSEAL.ready()) B.seal = { t: '보스 봉인', s: SEAL_NAME[3], c: 'KeyE', k: 'seal3' };
    if (potAll() > 0 && p.hp / pStats().hpMax < tune.touch_potion_at) B.heal = { t: `약재 ${potN(potPick())}`, s: POT_NAME[potPick()], c: 'KeyQ', k: 'heal' };
  }
  return B;
}

const touchMove = { x: 0, y: 0 };
/** 이동 막대와 버튼을 만든다. 터치 화면에서만 돈다 */
function touchSetup() {
  if (!(/[?&]touch=1/.test(location.search) || 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0 || (window.matchMedia && matchMedia('(pointer: coarse)').matches))) return;
  document.body.classList.add('touch');
  const tc = document.getElementById('tc'), zone = tc.querySelector('.zone'), stick = tc.querySelector('.stick'), knob = tc.querySelector('.knob'), R = 42;
  let sid = null, ox = 0, oy = 0, lastDir = '', k = 1;
  const moving = () => scene === 'play' && (state.mode === 'world' || state.mode === 'boat');
  // 돌아다닐 때만 왼쪽 절반이 이동 막대가 된다. 창에서는 손가락이 바로 창에 닿는다
  zone.addEventListener('pointerdown', e => {
    startAudio(); e.preventDefault(); e.stopPropagation(); const z = roaming() && findAt(HOT, pointAt(e)); if (z) { z.fn(); return; } if (sid !== null) return;
    sid = e.pointerId; ox = e.clientX; oy = e.clientY; try { zone.setPointerCapture(sid); } catch (err) { /* 잡지 못해도 움직임은 따라간다 */ }
    stick.style.left = ox + 'px'; stick.style.top = oy + 'px'; stick.style.display = 'block'; knob.style.transform = '';
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== sid) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy), RR = R * k; if (d > RR) { dx *= RR / d; dy *= RR / d; }
    knob.style.transform = `translate(${dx / k}px, ${dy / k}px)`; if (d < 12 * k) { touchMove.x = touchMove.y = 0; lastDir = ''; return; }
    touchMove.x = dx / RR; touchMove.y = dy / RR;
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : (dy > 0 ? 'ArrowDown' : 'ArrowUp');
    if (dir !== lastDir && d > RR * 0.6) { if (moving()) hit.add(dir); lastDir = dir; } // 마을 놀이는 화살표를 한 번씩 받는다
  });
  const end = e => { if (e && e.pointerId !== sid) return; sid = null; touchMove.x = touchMove.y = 0; lastDir = ''; stick.style.display = 'none'; };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(t, end);
  // 자리: [오른쪽에서, 아래에서, 지름] (화면 높이 390 기준). 왼쪽 것은 ['L', 위에서 몇 번째]
  const AT = { act: [14, 16, 76], x: [100, 12, 54], c: [96, 76, 54], roll: [30, 104, 54], ult: [164, 12, 54], seal: [92, 140, 54], heal: [20, 168, 50], use: [156, 88, 58], two: [14, 104, 60],
    u0: [226, 12, 54], u1: [226, 74, 54], u2: [226, 136, 54], left: ['L', 0], sound: ['L', 0], full: ['L', 1], set: ['L', 2], fresh: ['L', 0] };
  const els = {}; let pickT = 0, holdT = 0, PLAN = {};
  const choose = on => { pickT = on ? performance.now() + 3000 : 0; };
  for (const id in AT) {
    const el = document.createElement('div'); el.className = 'btn' + (AT[id][0] === 'L' ? ' top' : ''); el.dataset.id = id; el.style.display = 'none'; el.innerHTML = '<span></span><b></b>'; els[id] = el; tc.appendChild(el);
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation(); startAudio(); const b = PLAN[id]; if (!b) return; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (err) { /* 잡지 못해도 누름은 들어간다 */ }
      if (b.c === 'FS') { el._fs = true; return; } // 전체화면은 손을 뗄 때만 허락된다
      if (b.c === 'ULT') { if (ultList().length === 1) hit.add('KeyR'); else { clearTimeout(holdT); holdT = setTimeout(() => { holdT = 0; choose(true); }, tune.touch_hold * 1000); el._ult = true; } return; }
      hit.add(b.c); if (roaming()) { down.add(b.c); el._down = b.c; } if (/^u\d$/.test(id)) choose(false);
    });
    const up = ok => () => {
      el.classList.remove('on'); if (el._down) { down.delete(el._down); el._down = null; }
      if (el._fs) { el._fs = false; if (ok) toggleFull(); }
      if (el._ult) { el._ult = false; if (holdT) { clearTimeout(holdT); holdT = 0; if (ok && roaming()) { const U = ultList(); hit.add((U.find(u => u[2]) || U[U.length - 1])[0]); choose(false); } } }
    };
    el.addEventListener('pointerup', up(true)); el.addEventListener('pointercancel', up(false)); el.addEventListener('lostpointercapture', up(false));
  }
  function layout() { // 크기는 화면 높이에 맞춘다: 가로 휴대폰(높이 390)을 1로
    k = Math.max(0.5, Math.min(1.25, innerHeight / 390)); const q = v => Math.round(v * k) + 'px', s = Math.min(innerWidth / W, innerHeight / H), side = (innerWidth - W * s) / 2, low = side < 70 * k ? (innerHeight - H * s) / 2 + 330 * s : 10 * k; // 옆에 빈자리가 없으면 동료 칸 아래로
    for (const id in els) { const el = els[id], [r, b, d] = AT[id];
      if (r === 'L') { el.style.left = `calc(${q(7)} + env(safe-area-inset-left))`; el.style.top = Math.round(id === 'fresh' ? (innerHeight - H * s) / 2 + 490 * s : (id === 'left' ? low : 10 * k) + b * 52 * k) + 'px'; el.style.width = q(60); el.style.height = q(44); }
      else { el.style.right = `calc(${q(r)} + env(safe-area-inset-right))`; el.style.bottom = `calc(${q(b)} + env(safe-area-inset-bottom))`; el.style.width = el.style.height = q(d); } }
    stick.style.transform = `scale(${k})`;
  }
  addEventListener('resize', layout); layout();
  addEventListener('blur', () => { for (const id in els) els[id]._down = null; });
  requestAnimationFrame(function vis() { // 첫 그림 뒤에 돈다 (scene이 정해진 다음)
    PLAN = touchPlan(); zone.style.pointerEvents = moving() ? 'auto' : 'none'; if (!moving() && sid !== null) end();
    if (pickT && (performance.now() > pickT || !PLAN.ult)) pickT = 0;
    if (pickT) ultList().forEach(([c, t, ok, f], i) => { PLAN['u' + i] = { t, c, k: ok ? 'gold' : '', f }; });
    for (const id in els) {
      const el = els[id], b = PLAN[id], show = b ? 'flex' : 'none'; if (el.style.display !== show) el.style.display = show; if (!b) continue;
      const key = b.t + '|' + (b.s || '') + '|' + (b.k || ''); if (el._key !== key) { el._key = key; el.firstChild.textContent = b.t; el.lastChild.textContent = b.s || ''; for (const c of ['gold', 'seal', 'seal2', 'seal3', 'heal']) el.classList.toggle(c, b.k === c); }
      const n = Math.max(...b.t.split(' ').map(w => w.length)), fs = Math.round((id === 'act' ? (n > 5 ? 11 : n > 3 ? 14 : 17) : n > 4 ? 10 : n > 3 ? 12 : 13) * k) + 'px'; if (el.style.fontSize !== fs) el.style.fontSize = fs;
      const bg = b.f > 0 ? `conic-gradient(rgba(8,8,18,.72) ${Math.round(b.f * 360)}deg, transparent 0deg)` : ''; if (el._bg !== bg) { el.style.backgroundImage = bg; el._bg = bg; } // 기다리는 시간: 시계 방향으로 걷히는 그늘
    }
    requestAnimationFrame(vis);
  });
  addEventListener('contextmenu', e => e.preventDefault());
}
