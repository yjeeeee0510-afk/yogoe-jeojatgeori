// PROTOTYPE - NOT FOR PRODUCTION
// 환경설정 창 (SETTINGS-001): 소리·화면, 단축키 바꾸기. 첫 화면과 잠시 멈춤 위에 덮어 띄운다.
// 단축키 표와 남겨 두는 값(PREF)은 keys.js. index.html보다 먼저 읽고, 부를 때 그쪽의 hit·pressed·box·text를 쓴다.
const SHAKE_LEVEL = ['켜기', '약하게', '끄기'];
const volNow = () => muted ? 0 : tune.volume * PREF.vol / 100, bgmNow = () => tune.bgm_volume * PREF.bgm / 100, shakeNow = () => [1, tune.shake_weak, 0][PREF.shake];
const SETTINGS = (() => {
  const S = { on: false, page: 0, i: [0, 0], wait: null, clash: null, sure: 0, msg: '' }, now = () => performance.now() / 1000;
  const calm = () => { S.wait = S.clash = null; S.sure = 0; };
  function open() { S.on = true; S.page = 0; S.i = [0, 0]; S.msg = ''; calm(); hit.clear(); sfx.ok(); }
  function close() { calm(); S.on = false; prefSave(); hit.clear(); sfx.ok(); }
  const flip = p => { if (p === S.page) return; S.page = p; S.msg = ''; calm(); sfx.ok(); };

  // ---- 소리·화면 ----
  const vol = (k, d, wrap) => { let v = PREF[k] + d * 10; if (wrap && v > 100) v = 0; PREF[k] = Math.max(0, Math.min(100, v)); prefSave(); volumeApply(); sfx.ok(); };
  const rows = () => [
    { n: '소리', s: `게임 중에는 ${K('sound')} 키로도 켜고 끈다`, v: muted ? '끔' : '켬', by: () => { setMuted(!muted); sfx.ok(); } },
    { n: '전체 소리 크기', s: '음악과 효과음을 함께', v: PREF.vol + '%', by: (d, w) => vol('vol', d, w), bar: PREF.vol },
    { n: '배경 음악 크기', s: '음악만 따로', v: PREF.bgm + '%', by: (d, w) => vol('bgm', d, w), bar: PREF.bgm },
    { n: '화면 흔들림', s: '크게 맞거나 큰 기술을 쓸 때', v: SHAKE_LEVEL[PREF.shake], by: d => { PREF.shake = (PREF.shake + d + 3) % 3; prefSave(); sfx.ok(); } },
    { n: '밤 밝기', s: '밤의 먼 곳이 얼마나 어두운지', v: NIGHT.levelName(), by: d => NIGHT.setLevel(d) },
    ...(fsOK ? [{ n: '전체화면', s: '', v: document.fullscreenElement || document.webkitFullscreenElement ? '켬' : '끔', by: () => toggleFull() }] : []),
  ];

  // ---- 단축키 ----
  const N = KEY_LIST.length, PER = Math.ceil(N / 2); // 두 줄로 나눈다. 마지막(N)은 되돌리기
  const pick = i => { S.i[1] = i; if (i === N) reset(); else { calm(); S.wait = KEY_LIST[i]; S.msg = ''; sfx.ok(); } };
  function reset() {
    if (now() > S.sure) { S.sure = now() + tune.confirm_time; S.msg = '한 번 더 누르면 단축키가 모두 처음 자리로 돌아가요'; sfx.ok(); return; }
    S.sure = 0; keysReset(); S.msg = '단축키를 모두 처음 자리로 되돌렸어요'; sfx.quest();
  }
  function put(b, code) {
    const other = KEY_BY[code], spare = !other && KEYS_SPARE[code]; keySet(b.id, code); calm(); sfx.quest();
    S.msg = other ? `서로 바꿨어요 · ${b.name}: ${K(b.id)}, ${other.name}: ${K(other.id)}` : `${b.name}: ${keyJosa(code, '으로/로')} 바꿨어요${spare && spare[0] !== b.roam ? ` (${spare[1]}에 덤으로 쓰던 키라, 이제 그쪽은 ${K(spare[0] === 'Map' ? 'map' : 'quest')} 키로만 열려요)` : ''}`;
  }
  /** 새 자판을 기다리는 동안에는 누른 것을 여기서 받는다. 받았으면 true */
  function grab(e) {
    if (!S.on || !S.wait) return false; if (/^F\d+$/.test(e.code) || e.ctrlKey || e.altKey || e.metaKey) return true; e.preventDefault(); if (e.repeat) return true;
    const b = S.wait, code = e.code;
    if (code === 'Escape') { calm(); S.msg = '바꾸지 않았어요'; sfx.ok(); }
    else if (!keyUsable(code)) { S.msg = code in KEYS_FIXED || code === 'Backspace' ? '방향키, Enter, Esc, Backspace는 늘 같은 일을 해서 고를 수 없어요' : '이 키는 쓸 수 없어요. 글자, 숫자, Space, Tab, Shift 가운데에서 골라 주세요'; sfx.ok(); }
    else if (KEY_OF[b.id] === code) { calm(); S.msg = `${b.name}: 이미 ${K(b.id)} 키예요`; sfx.ok(); }
    else if (KEY_BY[code]) { S.wait = null; S.clash = { b, code, other: KEY_BY[code] }; S.msg = ''; sfx.warn(); }
    else put(b, code);
    return true;
  }

  function update() {
    if (S.wait) return; const ok = pressed('Enter') || pressed('KeyZ') || pressed('Space'), back = pressed('Escape') || pressed('KeyP') || pressed('Tab');
    if (S.clash) { if (ok) put(S.clash.b, S.clash.code); else if (back) { calm(); S.msg = '바꾸지 않았어요'; sfx.ok(); } return; }
    if (back) { close(); return; } if (pressed('KeyX')) { flip(1 - S.page); return; }
    const up = navKey('ArrowUp'), dn = navKey('ArrowDown'), lf = navKey('ArrowLeft'), rt = navKey('ArrowRight'), i = S.i[S.page];
    if (S.page === 0) {
      const R = rows(); if (up || dn) S.i[0] = Math.max(0, Math.min(R.length - 1, i + (dn ? 1 : -1)));
      else if (lf || rt) R[i].by(rt ? 1 : -1); else if (ok) R[i].by(1, true); return;
    }
    if (up) S.i[1] = i === N ? N - 1 : i % PER ? i - 1 : i; else if (dn) S.i[1] = i === N ? N : i % PER === PER - 1 || i === N - 1 ? N : i + 1;
    else if (lf && i >= PER && i < N) S.i[1] = i - PER; else if (rt && i < PER) S.i[1] = Math.min(N - 1, i + PER); else if (ok) pick(i);
  }

  function draw() {
    const tch = isTouchUI(); hotClear(); ctx.fillStyle = 'rgba(11,12,22,0.72)'; ctx.fillRect(0, 0, W, H); box(160, 44, 960, 632); winClose(1120, 44);
    textO('환경설정', 196, 88, 26, UI.gold, 'left', true);
    ['소리·화면', '단축키'].forEach((s, p) => { const x = 340 + p * 170, on = p === S.page; box(x, 64, 158, 48, on); textO((tch || on ? '' : K('x') + ' ') + s, x + 79, 89, 17, on ? UI.gold : UI.dim, 'center', true); hot(x - 4, 58, 166, 60, () => flip(p)); });
    text(tch ? '눌러서 바꾸기' : S.page ? `방향키 고르기 · ${K('act')} 바꾸기 · ${K('c')} 닫기` : `↑ ↓ 고르기 · ← → 바꾸기 · ${K('c')} 닫기`, 1080, 89, 14, UI.dim, 'right');
    if (S.page === 0) rows().forEach((r, i) => {
      const y = 134 + i * 84, on = i === S.i[0]; if (on) { ctx.fillStyle = UI.bg2; ctx.fillRect(190, y, 900, 76); ctx.fillStyle = UI.gold; ctx.fillRect(190, y, 5, 76); }
      hot(190, y, 900, 76, () => { S.i[0] = i; sfx.ok(); }); textO(r.n, 214, y + (r.s ? 28 : 39), 20, UI.text, 'left', true); if (r.s) text(r.s, 214, y + 55, 14, UI.dim, 'left');
      const go = d => () => { S.i[0] = i; r.by(d); };
      winBtn('◀', 640, y + 8, 90, 60, go(-1), UI.gold, 20); winBtn('▶', 980, y + 8, 90, 60, go(1), UI.gold, 20); textO(r.v, 855, y + (r.bar === undefined ? 39 : 28), 20, UI.gold, 'center', true);
      if (r.bar !== undefined) { ctx.fillStyle = UI.edge; ctx.fillRect(755, y + 48, 200, 12); ctx.fillStyle = UI.gold; ctx.fillRect(757, y + 50, 196 * r.bar / 100, 8); }
    });
    else {
      const RH = Math.min(45, 450 / PER);
      KEY_LIST.forEach((b, i) => {
        const x = 186 + (i >= PER ? 460 : 0), y = 128 + (i % PER) * RH, on = i === S.i[1], w = S.wait === b, moved = KEY_OF[b.id] !== b.key;
        if (on) { ctx.fillStyle = UI.bg2; ctx.fillRect(x, y, 448, RH - 3); ctx.fillStyle = UI.gold; ctx.fillRect(x, y, 5, RH - 3); }
        textO(b.name, x + 18, y + RH / 2, 17, UI.text, 'left', true); if (b.sub) text(`창에서는 ${b.sub}`, x + 300, y + RH / 2, 13, UI.dim, 'right');
        ctx.fillStyle = UI.edge; ctx.fillRect(x + 314, y + 3, 126, RH - 9); ctx.fillStyle = w ? UI.gold : UI.bg; ctx.fillRect(x + 316, y + 5, 122, RH - 13);
        text(w ? '새 키는?' : K(b.id), x + 377, y + RH / 2, 17, w ? UI.edge : moved ? UI.green : UI.gold, 'center', true); hot(x, y, 448, RH, () => pick(i));
      });
      const on = S.i[1] === N; if (on) { ctx.fillStyle = UI.gold; ctx.fillRect(186, 594, 5, 56); }
      winBtn(now() < S.sure ? '한 번 더: 되돌리기' : '단축키 처음으로', 198, 594, 220, 56, () => pick(N), now() < S.sure ? UI.red : on ? UI.gold : UI.text, 17);
      const two = (a, b, c) => { textFit(a, 440, 612, 16, 640, c); if (b) text(b, 440, 638, 13, UI.dim, 'left'); };
      if (!S.wait && !S.clash) two(S.msg || '바꿀 것을 고르고 새 키를 누르세요', '이동은 방향키, 결정은 Enter, 닫기는 Esc로 언제나 됩니다', S.msg ? '#9ce0ff' : UI.text);
    }
    if (S.wait) { // 새 자판을 기다린다: 다른 데를 누르면 그만둔다
      const stop = () => { calm(); S.msg = '바꾸지 않았어요'; sfx.ok(); }; hotClear(); hot(0, 0, W, H, stop); ctx.fillStyle = 'rgba(11,12,22,0.6)'; ctx.fillRect(0, 0, W, H); box(340, 230, 600, 250, true);
      textO(`'${S.wait.name}'에 쓸 키를 누르세요`, W / 2, 284, 26, UI.gold, 'center', true); text(`지금은 ${K(S.wait.id)}`, W / 2, 326, 17, UI.text);
      ctx.font = `15px ${FONT}`; text(S.msg || (tch ? '자판이 이어진 기기에서 바꿀 수 있어요' : ''), W / 2, 362, 15, '#ffb0a0'); winBtn((tch ? '' : 'Esc ') + '그만두기', 520, 392, 240, 64, stop, UI.text, 18);
    }
    if (S.clash) {
      const { b, code, other } = S.clash; hotClear(); ctx.fillStyle = 'rgba(11,12,22,0.6)'; ctx.fillRect(0, 0, W, H); box(310, 220, 660, 270, true);
      textO(`${keyJosa(code, '은/는')} '${other.name}'에서 쓰고 있어요`, W / 2, 272, 24, UI.gold, 'center', true);
      text(`서로 바꾸면 ${b.name}: ${KEY_NAME[code][0]}, ${other.name}: ${K(b.id)}`, W / 2, 322, 18, UI.text);
      winBtn(keyN(K('c') + ' ', '') + '그만두기', 350, 376, 270, 76, 'Escape', UI.text, 19); winBtn(keyN(K('act') + ' ', '') + '서로 바꾸기', 660, 376, 270, 76, 'Enter', UI.gold, 19);
    }
  }
  return { get on() { return S.on; }, get view() { return S; }, open, close, grab, update, draw };
})();
