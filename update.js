// PROTOTYPE - NOT FOR PRODUCTION
// 새 판으로 저절로 바뀌기: 공개 주소에 새 판이 올라가면 열려 있는 게임이 스스로 알아채고, 저장한 뒤 다시 열어 하던 자리에서 잇는다.
// 새 판인지는 서버가 알려 주는 index.html의 고친 시각으로 안다. 올릴 때 따로 적을 것은 없다.
// 공개 주소에서만 돈다. 다른 곳에서 해 보려면 주소에 ?update=1. index.html의 save·load·scene·state를 쓴다.
(() => {
  const q = new URLSearchParams(location.search), num = (k, d) => (q.has('update') && Number(q.get(k))) || d; // 시험할 때만 주소로 줄인다
  if (!/^https?:$/.test(location.protocol) || q.get('manual') === '1' || !(q.get('update') === '1' || /\.github\.io$/.test(location.hostname))) return;
  const EVERY = num('every', 60),     // 몇 초마다 물어보나
    COUNT = num('count', 10),         // 바뀌기 전에 알리는 초
    SOFT = num('soft', 180),          // 수배·돌발 일·열린 창·싸움을 기다려 주는 초
    HARD = num('hard', 1200),         // 보스전과 도깨비 굴을 기다려 주는 초. 지나면 그래도 바꾼다
    TOLD = 6,                         // 기다리는 동안의 알림은 싸움을 가리지 않게 이만큼만 보인다
    AGAIN = 600,                      // 바꿨는데도 옛 판이 열리면 이만큼 뒤에 다시
    SLACK = num('slack', 60) * 1000;  // 서버마다 시각이 몇 초씩 다를 수 있어 이보다 가까우면 같은 판으로 본다
  const KEY = 'yogoe-jeojatgeori-update', mine = Date.parse(document.lastModified);
  const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const write = v => { try { sessionStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { return false; } };

  // ---- 알림 줄 ----
  const css = document.createElement('style');
  css.textContent = `#upd{position:fixed;left:50%;top:19%;transform:translateX(-50%);z-index:80;display:none;pointer-events:none;width:max-content;max-width:86vw;word-break:keep-all;box-sizing:border-box;padding:10px 20px;background:rgba(27,24,38,.94);border:3px solid #c89a58;color:#ffe0b8;font:17px/1.45 sans-serif;text-align:center}`;
  const bar = document.createElement('div'); bar.id = 'upd'; bar.setAttribute('role', 'status');
  document.head.appendChild(css); document.body.appendChild(bar);
  const say = s => { if (bar.textContent !== s) bar.textContent = s; bar.style.display = s ? 'block' : 'none'; };

  // ---- 지금 바꿔도 되나 ----
  const inGame = () => scene === 'play' || scene === 'pause';
  /** 끊으면 처음부터 다시 해야 하는 때: 보스전, 도깨비 굴, 배, 지역을 넘는 사이, 쓰러진 동안, 이긴 화면 */
  const hard = () => scene === 'results' || (inGame() && !!(state.raid || state.raidWin > 0 || state.dun || state.travel || state.boat || state.p.dead));
  /** 끊으면 조금 아까운 때: 창이 열렸거나 싸우는 중, 수배, 돌발 일, 바닥의 전리품 */
  const soft = () => SETTINGS.on || RECORDS.on || (inGame() ? state.mode !== 'starter' && (state.mode !== 'world' || !!state.ev || !!(state.bounty && !state.bounty.done) || state.loot.length > 0 || state.enemies.some(e => !e.dead && (e.target || e.st === 'seal')))
    : scene === 'title' && (document.getElementById('svw') || { style: {} }).style.display === 'flex');

  // ---- 새 판 알아채고 미리 받기 ----
  let found = 0, since = 0, due = 0, asked = 0, busy = false, leaving = false;
  const stamp = r => r.ok ? Date.parse(r.headers.get('last-modified')) || 0 : 0;
  /** 새 판의 파일을 모두 받아 둔다. 하나라도 옛것이면 false: 새것과 옛것이 섞여 열리지 않게 */
  async function fetchAll() {
    const r = await fetch(location.pathname, { cache: 'reload' }), at = stamp(r); if (at <= mine + SLACK) return 0;
    const html = await r.text();
    for (const m of html.matchAll(/<script src="([^"]+)"/g)) { const s = await fetch(m[1], { cache: 'reload' }); await s.arrayBuffer(); if (stamp(s) < at - SLACK) return 0; }
    return at;
  }
  async function ask() {
    if (busy || found || !mine) return; busy = true; asked = Date.now();
    try {
      const at = stamp(await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' })), T = read();
      if (at > mine + SLACK && !(T.tried >= at && Date.now() - T.when < AGAIN * 1000)) { found = await fetchAll(); if (found) since = Date.now(); }
    } catch (e) { /* 끊겼으면 다음에 다시 묻는다 */ }
    busy = false;
  }

  // ---- 저장하고 바꾸기 ----
  function go() {
    const p = state.p, was = scene, cut = hard(), T = { tried: found, when: Date.now() };
    if (was !== 'title' && state.mode !== 'starter') {
      scene = 'play'; save(); // 멈춤 화면에서는 저장이 안 되므로 잠깐 되돌린다
      if (!hasSave()) { scene = was; found = 0; return false; } // 저장을 못 하는 브라우저: 하던 것을 잃게 하지 않는다
      T.back = { region: state.region, x: cut ? null : p.x, y: cut ? null : p.y, full: !!(document.fullscreenElement || document.webkitFullscreenElement) };
    }
    if (!write(T)) { scene = was; found = 0; return false; }
    leaving = true; say('새 판으로 바꾸는 중…'); location.reload(); return true;
  }
  function tick() {
    if (leaving) return; const now = Date.now();
    if (!found) { if (now - asked >= EVERY * 1000) ask(); return; }
    const w = (now - since) / 1000, h = hard() && w < HARD, s = !h && !due && soft() && w < SOFT;
    if (h || s) { due = 0; say(w < TOLD ? '새 판이 나왔어요. 하던 일이 끝나면 저장하고 저절로 바뀌어요.' : ''); return; }
    if (!due) due = now + (inGame() && state.mode !== 'starter' ? COUNT : 1) * 1000;
    const left = Math.ceil((due - now) / 1000); if (left > 0) { say(`새 판이 나왔어요. ${left}초 뒤에 저장하고 저절로 바뀌어요.`); return; }
    due = 0; if (!go()) say('');
  }

  // ---- 바꾼 뒤 하던 자리에서 잇기 ----
  function back(B) {
    if (scene !== 'title') return; // 기다리는 사이에 스스로 시작했다
    reset(); if (!(hasSave() && load())) { state.mode = 'starter'; scene = 'play'; return; }
    const p = state.p;
    if (B.x !== null && B.region === state.region && !blocked(B.x, B.y, 14, 'p')) { p.x = B.x; p.y = B.y; state.allies.forEach((a, i) => { a.x = p.x - 40 + i * 30; a.y = p.y + 20; }); }
    p.inv = Math.max(p.inv || 0, 2); scene = 'pause'; // 손을 놓은 사이에 맞지 않게 멈춘 채로 둔다
    say(`새 판으로 바뀌었어요. ${isTouchUI() ? '화면을 누르면' : '아무 키나 누르면'} 이어서 합니다.`);
    const wake = e => {
      if (e.type === 'keydown' && (e.ctrlKey || e.altKey || e.metaKey)) return;
      for (const t of ['keydown', 'pointerdown']) removeEventListener(t, wake, true);
      e.preventDefault(); e.stopImmediatePropagation(); startAudio(); window.focus(); say(''); if (scene === 'pause') scene = 'play';
      if (B.full) addEventListener(e.type === 'keydown' ? 'keyup' : 'pointerup', () => { const el = document.documentElement; try { const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); if (r && r.then) r.then(() => screen.orientation.lock('landscape')).catch(() => {}); } catch (err) { /* 막힌 브라우저에서는 그대로 둔다 */ } }, { once: true, capture: true });
    };
    for (const t of ['keydown', 'pointerdown']) addEventListener(t, wake, true);
  }
  const T0 = read();
  if (T0.back) { const B = T0.back; delete T0.back; write(T0); const id = setInterval(() => { if (!A.READY) return; clearInterval(id); back(B); }, 50); }
  setInterval(tick, 500);
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { asked = 0; tick(); } });
})();
