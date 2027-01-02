// PROTOTYPE - NOT FOR PRODUCTION
// 내 기록실 (BOSS-RECORD-001, 대표님 선택: A안 + 자랑 카드, 2026-12-31).
//   모든 보스의 초급·중급·고급 최고 기록을 한 표로 보고, 보스와 난이도마다 가장 빠른 기록 다섯 개를 날짜·그때 레벨·판 번호와 함께 남긴다.
//   고른 기록을 그림 한 장(자랑 카드)으로 뽑아 이 기기에 저장하거나 기기의 '공유'로 넘긴다. 게임은 어디로도 보내지 않는다.
// 저장: 예전부터 있던 state.stats.best(가장 빠른 시간 하나)는 그대로 두고, 그 옆 state.stats.recs에 다섯 개를 적는다. stats는 통째로 저장되므로 save·load는 고치지 않았다.
//   예전 저장의 기록은 시간만 있어 날짜·레벨·판 번호 없이 보인다. 기록실을 열어 보기만 해서는 저장이 바뀌지 않는다.
// 걸린 시간 세는 법(BOSS-TIME-001), 승리 화면(BOSS-RESULT-001), 난이도(BOSS-TIER-001), 보스 문(BOSS-GATE-001)은 건드리지 않는다. bossDown이 RECORDS.add를 한 번 부를 뿐이다.
// 여는 곳: 잠시 멈춤 창의 '기록실' 단추(자판은 그 창에서 둘째 버튼 X). 닫힌 보스전의 멈춤 창에는 없다.
// 새 보스는 REGIONS[지역].BOSS에 key·name·lv가 있으면 표에 저절로 들어온다. 비친 나(mirror)는 결과 화면도 기록도 없어 뺀다.
// index.html보다 먼저 읽고, 부를 때 그쪽의 state·ctx·box·text·hot·BTIER를 쓴다. 숫자는 config.js의 rec_keep.

/** 게임 판 번호: 기록에 함께 적는다. evidence/changes.tsv의 iteration 번호와 같게, 판을 새로 낼 때마다 올린다 */
const GAME_VER = 131;

const RECORDS = (() => {
  const S = { on: false, i: 0, t: 0, top: 0, msg: '', card: null }, VIS = 10, RH = 52;
  const OLD = [['fox', '구미호'], ['bul', '불가사리'], ['imugi', '이무기'], ['sangun', '산군']]; // 저잣거리의 보스는 지역 표에 없다
  /** 그 난이도를 이긴 적이 있나. BTIER.won과 같지만 저장에 빈 칸(stats.tiers)을 만들지 않는다: 보기만 해서는 저장이 바뀌지 않게 */
  const won = (k, t) => t === 1 ? BTIER.won(k, 1) : ((state.stats.tiers || {})[k] || 0) >= t;
  const pad = n => String(n).padStart(2, '0'), day = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const T = {
    view: S,
    get on() { return S.on; },
    /** 오늘 날짜를 주는 시계. 점검이 바꿔 끼운다 */
    clock: () => new Date(),
    /** 보스와 난이도 하나의 기록들, 빠른 것부터. 예전 저장의 최고 기록(stats.best)은 시간만 있는 줄로 끼워 보인다. 저장은 건드리지 않는다 */
    list(key) {
      const L = ((state.stats.recs || {})[key] || []).filter(r => r && r.t > 0).map(r => ({ ...r })), b = (state.stats.best || {})[key];
      if (b > 0 && !L.some(r => Math.abs(r.t - b) < 0.005) && (!L.length || b < L[0].t)) L.push({ t: b }); // 날짜를 적기 전의 기록, 또는 예전 판으로 세운 더 빠른 기록
      return L.sort((a, c) => a.t - c.t).slice(0, tune.rec_keep);
    },
    /** 보스를 이겼다 (bossDown이 stats.best를 고치기 바로 전에 부른다): 걸린 시간 t와 싸울 때의 레벨 lv를 적는다. 몇 번째로 빠른지(0부터), 다섯 안에 못 들면 -1 */
    add(key, t, lv) {
      if (!(t > 0)) return -1; const L = T.list(key), r = { t, d: day(T.clock()), lv, v: GAME_VER };
      L.push(r); L.sort((a, c) => a.t - c.t); const out = L.slice(0, tune.rec_keep); (state.stats.recs = state.stats.recs || {})[key] = out; return out.indexOf(r); // 같은 시간이면 먼저 세운 것이 위
    },
    /** 표의 줄: 보스마다 { k 이름표, name, lv 초급 레벨, reg 지역 }, 레벨이 낮은 것부터 */
    bosses() {
      const L = OLD.map(([k, name]) => ({ k, name, lv: BTIER.level(k, 1), reg: 'jeojat' }));
      L.push({ k: 'ogong', name: window.REGION_JANGSEUNG.BOSS.name, lv: BTIER.level('ogong', 1), reg: 'jangseung' }); // 장승골의 괴오공도 지역 표 밖에 있다
      for (const id in REGIONS) { const B = REGIONS[id].BOSS; if (B && B.key && B.name && B.key !== 'mirror' && !L.some(o => o.k === B.key)) L.push({ k: B.key, name: B.name, lv: B.lv, reg: id }); }
      return L.sort((a, b) => a.lv - b.lv);
    },
    /** 이름을 보여도 되는 보스인가: 이겼거나, 기록이 있거나, 그 지역에 가 봤다 */
    known: o => o.reg === 'jeojat' || !!state.towns[o.reg] || [1, 2, 3].some(t => won(o.k, t) || T.list(BTIER.key(o.k, t)).length > 0),
    open() { S.on = true; S.msg = ''; S.card = null; const n = T.bosses().length; S.i = Math.min(S.i, n - 1); fit(n); hit.clear(); sfx.ok(); },
    close() { drop(); S.on = false; hit.clear(); sfx.ok(); },
    update() {
      const ok = pressed('Enter') || pressed('KeyZ') || pressed('Space'), back = pressed('Escape') || pressed('KeyP') || pressed('Tab');
      if (S.card) { if (back) { drop(); sfx.ok(); } else if (ok) keep(); else if (pressed('KeyX')) send(); return; }
      if (back) { T.close(); return; } const L = T.bosses(), n = L.length;
      if (navKey('ArrowUp')) { S.i = (S.i + n - 1) % n; move(n); } else if (navKey('ArrowDown')) { S.i = (S.i + 1) % n; move(n); }
      else if (navKey('ArrowLeft')) { S.t = (S.t + 2) % 3; move(n); } else if (navKey('ArrowRight')) { S.t = (S.t + 1) % 3; move(n); }
      else if (ok) card(L[S.i]);
    },
    draw() {
      hotClear(); ctx.fillStyle = S.card ? 'rgba(11,12,22,0.9)' : 'rgba(11,12,22,0.8)'; ctx.fillRect(0, 0, W, H); if (S.card) { drawCard(); return; }
      const tch = isTouchUI(), L = T.bosses(), n = L.length, x0 = 140, y0 = 138, cw = 110, cx = t => x0 + 250 + t * cw; fit(n);
      box(110, 36, 1060, 648); winClose(1170, 36); textO('내 기록실', 146, 80, 26, UI.gold, 'left', true);
      let filled = 0; for (const o of L) for (let t = 1; t <= 3; t++) if (T.list(BTIER.key(o.k, t)).length) filled++;
      text(`기록을 세운 칸 ${filled} / ${n * 3}`, 290, 82, 15, UI.dim, 'left');
      text(tch ? '칸을 눌러 고르기 · 고른 칸을 한 번 더 누르면 자랑 카드' : `방향키 고르기 · ${K('act')} 자랑 카드 · ${K('c')} 닫기`, 1120, 82, 14, UI.dim, 'right');
      // ---- 왼쪽: 모든 보스의 표 ----
      text('보스', x0 + 16, y0 - 16, 14, UI.dim, 'left'); for (let t = 0; t < 3; t++) text(BTIER.NAME[t + 1], cx(t) + cw / 2, y0 - 16, 15, BTIER.COL[t + 1], 'center', true);
      for (let r = 0; r < VIS && S.top + r < n; r++) {
        const i = S.top + r, o = L[i], y = y0 + r * RH, on = i === S.i, see = T.known(o);
        ctx.fillStyle = on ? UI.bg2 : r % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.14)'; ctx.fillRect(x0, y, 580, RH - 4); if (on) { ctx.fillStyle = UI.gold; ctx.fillRect(x0, y, 5, RH - 4); }
        textO(see ? o.name : '???', x0 + 16, y + 17, 18, see ? UI.text : UI.dim, 'left', true); text(see ? `초급 레벨 ${o.lv}` : '아직 만나지 못한 보스', x0 + 16, y + 36, 13, UI.dim, 'left');
        for (let t = 0; t < 3; t++) {
          const rec = T.list(BTIER.key(o.k, t + 1))[0], sel = on && S.t === t, x = cx(t);
          if (sel) { ctx.strokeStyle = UI.gold; ctx.lineWidth = 2; ctx.strokeRect(x + 3, y + 3, cw - 6, RH - 10); }
          if (rec) text(clockText(rec.t), x + cw / 2, y + 24, 16, sel ? UI.gold : UI.text, 'center', true); else if (won(o.k, t + 1)) text('이김', x + cw / 2, y + 24, 14, UI.dim, 'center'); // 못 이긴 칸은 비운다
          hot(x, y, cw, RH - 4, () => { if (S.i === i && S.t === t) hit.add('Enter'); else { S.i = i; S.t = t; S.msg = ''; sfx.ok(); } });
        }
        hot(x0, y, 250, RH - 4, () => { S.i = i; S.msg = ''; sfx.ok(); });
      }
      rolls(x0, y0, 580, VIS * RH, RH, by => { rollList(S, 'i', 'top', n, VIS, by); S.msg = ''; });
      if (n > VIS) { const h = VIS * RH - 4, bh = Math.max(30, h * VIS / n); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x0 + 584, y0, 6, h); ctx.fillStyle = UI.gold; ctx.fillRect(x0 + 584, y0 + (h - bh) * S.top / (n - VIS), 6, bh); }
      // ---- 오른쪽: 고른 칸의 빠른 기록 다섯 ----
      const o = L[S.i], t = S.t + 1, R = T.list(BTIER.key(o.k, t)), px = 742, pw = 404, see = T.known(o); box(px, 108, pw, 548);
      textO(see ? o.name : '???', px + pw / 2, 146, 24, UI.gold, 'center', true); textO(BTIER.NAME[t], px + pw / 2, 178, 18, BTIER.COL[t], 'center', true);
      ctx.fillStyle = 'rgba(242,220,154,0.35)'; ctx.fillRect(px + 30, 198, pw - 60, 1); text(`가장 빠른 기록 ${tune.rec_keep}개`, px + pw / 2, 216, 14, UI.dim);
      if (!R.length) text(won(o.k, t) ? '이긴 적은 있지만 시간 기록은 없어요' : t > 1 && !won(o.k, t - 1) ? `${BTIER.NAME[t - 1]}을 이기면 열려요` : '아직 이기지 못했어요', px + pw / 2, 300, 16, UI.dim);
      R.forEach((r, j) => {
        const y = 236 + j * 62; ctx.fillStyle = j ? 'rgba(0,0,0,0.14)' : 'rgba(255,216,112,0.1)'; ctx.fillRect(px + 22, y, pw - 44, 56);
        textO(String(j + 1), px + 46, y + 28, 22, j ? UI.dim : UI.gold, 'center', true); textO(clockText(r.t), px + 76, y + 19, 20, j ? UI.text : UI.gold, 'left', true);
        text(stamp(r), px + 76, y + 42, 13, UI.dim, 'left');
      });
      if (R.length) winBtn(keyN(K('act') + ' ', '') + '자랑 카드 만들기', px + 24, 566, pw - 48, 66, 'Enter', UI.gold, 20);
      if (S.msg) text(S.msg, px + pw / 2, 546, 14, UI.gold);
    },
    /** 고른 기록의 자랑 카드 그림 (canvas). 점검과 저장이 함께 쓴다 */
    paint: (o, t, r, pic) => paint(o, t, r, pic),
  };
  /** 기록 한 줄의 아랫글: 날짜 · 그때 레벨 · 판 번호. 예전 기록은 남은 것이 없다 */
  const stamp = r => r.d ? `${r.d} · 레벨 ${r.lv} · ${r.v}판` : '예전 기록 · 날짜와 레벨은 남아 있지 않아요';
  const fit = n => { S.i = Math.max(0, Math.min(n - 1, S.i)); S.top = Math.max(0, Math.min(Math.max(0, n - VIS), S.i < S.top ? S.i : S.i >= S.top + VIS ? S.i - VIS + 1 : S.top)); };
  const move = n => { fit(n); S.msg = ''; sfx.ok(); };

  // ---- 자랑 카드 ----
  const CW = 1080, CH = 1350, PW = 520, PH = 380;
  /** 보스의 선 모습을 따로 떠 온다. 보스 그림은 모두 게임 화면(ctx)에 그리게 되어 있어, 화면 한쪽에 잠깐 그렸다가 옮겨 담는다. 다음 그리기가 화면을 도로 덮는다 */
  function bossPic(k) {
    const c = document.createElement('canvas'); c.width = PW; c.height = PH;
    try {
      const s = Math.min(1, canvas.width / PW, canvas.height / PH), x = PW / 2, y = 1000; // 발밑이 y. 화면 위쪽에 글을 적는 보스 자세가 있어 그 글이 닿지 않는 먼 아래를 떠 온다
      ctx.save(); ctx.setTransform(s, 0, 0, s, 0, -s * (y - PH + 44)); ctx.beginPath(); ctx.rect(0, y - PH + 44, PW, PH); ctx.clip(); ctx.clearRect(0, y - PH + 44, PW, PH); ctx.globalAlpha = 1;
      try {
        if (k === 'fox') drawFox(x, y - 15, foxPx(), -1, 0, 1, false, false); else if (k === 'bul') spr(A.SPR.bul.idle, x, y - 15, 3, -1); else if (k === 'imugi' || k === 'sangun') spr(A.SPR[k].idle, x, y - 5, 2, -1);
        else if (k === 'ogong') ogongPose(x, y - 15, 0); else BOSSX[k].pose(x, y, 0);
      } finally { ctx.restore(); }
      const g = c.getContext('2d'); g.imageSmoothingEnabled = s < 1; g.drawImage(canvas, 0, 0, Math.round(PW * s), Math.round(PH * s), 0, 0, PW, PH);
    } catch (e) { /* 그림을 뜨지 못하면 글만 있는 카드 */ }
    return c;
  }
  /** 카드 한 장을 그린다: 보스 그림, 이름과 난이도, 걸린 시간, 그때 레벨·날짜·판 번호 */
  function paint(o, t, r, pic) {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'), mid = CW / 2;
    const say = (s, y, size, col, bold = true, line = 0) => { g.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (line) { g.lineJoin = 'round'; g.strokeStyle = UI.edge; g.lineWidth = line; g.strokeText(s, mid, y); } g.fillStyle = col; g.fillText(s, mid, y); };
    const bg = g.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#262b5c'); bg.addColorStop(0.55, '#1a1d42'); bg.addColorStop(1, '#0f1026'); g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
    const lamp = g.createRadialGradient(mid, 560, 40, mid, 560, 560); lamp.addColorStop(0, 'rgba(255,216,112,0.22)'); lamp.addColorStop(1, 'rgba(255,216,112,0)'); g.fillStyle = lamp; g.fillRect(0, 0, CW, CH);
    // 테: 게임 창과 같은 검은 선 → 금빛 테 → 검은 선, 모서리 매듭
    g.fillStyle = UI.edge; g.fillRect(0, 0, CW, 34); g.fillRect(0, CH - 34, CW, 34); g.fillRect(0, 0, 34, CH); g.fillRect(CW - 34, 0, 34, CH);
    g.fillStyle = '#d8b468'; g.fillRect(12, 12, CW - 24, 12); g.fillRect(12, CH - 24, CW - 24, 12); g.fillRect(12, 12, 12, CH - 24); g.fillRect(CW - 24, 12, 12, CH - 24);
    g.fillStyle = '#f2dc9a'; g.fillRect(24, 12, CW - 48, 2);
    for (const [x, y] of [[4, 4], [CW - 36, 4], [4, CH - 36], [CW - 36, CH - 36]]) { g.fillStyle = UI.edge; g.fillRect(x, y, 32, 32); g.fillStyle = '#d8463a'; g.fillRect(x + 8, y + 8, 16, 16); g.fillStyle = '#ffe08a'; g.fillRect(x + 12, y + 12, 8, 8); }
    say(TITLE, 104, 60, UI.gold, true, 10); say('보스 기록', 162, 28, UI.dim, false);
    if (pic) { g.imageSmoothingEnabled = false; g.drawImage(pic, 0, 0, PW, PH, mid - PW, 176, PW * 2, PH * 2); g.imageSmoothingEnabled = true; }
    // 인장
    g.save(); g.translate(880, 300); g.rotate(-0.14); g.globalAlpha = 0.92; g.fillStyle = '#d8382a'; g.fillRect(-66, -66, 132, 132); g.fillStyle = bgAt(); g.fillRect(-54, -54, 108, 108); g.fillStyle = '#d8382a'; g.font = `bold 64px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('봉!', 0, 4); g.restore();
    g.fillStyle = 'rgba(242,220,154,0.4)'; g.fillRect(140, 952, CW - 280, 2);
    say(o.name, 1010, 72, UI.gold, true, 12); say(BTIER.NAME[t], 1082, 40, BTIER.COL[t], true, 8);
    say(clockText(r.t), 1180, 104, UI.text, true, 14);
    say(r.d ? `레벨 ${r.lv} · ${r.d} · ${r.v}판` : '예전에 세운 기록', 1272, 30, UI.dim, false);
    return c;
    function bgAt() { return '#22264f'; }
  }
  /** 고른 칸의 가장 빠른 기록으로 카드를 만든다. 저장·공유에 쓸 파일도 미리 만들어 둔다(누른 그 순간에 넘겨야 휴대폰이 받아 준다) */
  function card(o) {
    const t = S.t + 1, r = T.list(BTIER.key(o.k, t))[0]; if (!r) { S.msg = '이 칸에는 아직 기록이 없어요'; sfx.broke(); return; }
    const pic = bossPic(o.k), c = paint(o, t, r, pic), C = S.card = { c, pic, name: `yogoe-record-${o.k}-${t}.png`, url: '', file: null, share: false, msg: '' }; sfx.quest(); down.clear();
    c.toBlob(b => { if (!b || S.card !== C) return; C.url = URL.createObjectURL(b); try { C.file = new File([b], C.name, { type: 'image/png' }); C.share = !!(navigator.canShare && navigator.canShare({ files: [C.file] })); } catch (e) { C.share = false; } }, 'image/png');
  }
  function drop() { const C = S.card; if (C && C.url) URL.revokeObjectURL(C.url); S.card = null; }
  /** 이 기기에 그림 파일로 저장 */
  function keep() { const C = S.card; if (!C || !C.url) return; const a = document.createElement('a'); a.href = C.url; a.download = C.name; document.body.appendChild(a); a.click(); a.remove(); C.msg = '그림을 저장했어요 · 내려받은 파일에서 꺼내 보내세요'; sfx.ok(); }
  /** 기기의 공유 창으로 넘긴다 (메신저 고르기). 게임이 직접 보내는 곳은 없다 */
  function send() { const C = S.card; if (!C || !C.share) return; navigator.share({ files: [C.file], title: TITLE }).then(() => { C.msg = '공유 창으로 넘겼어요'; }, () => { C.msg = '보내지 않았어요'; }); }
  function drawCard() {
    const C = S.card, h = 560, w = h * CW / CH, x = (W - w) / 2, y = 24, tch = isTouchUI(); ctx.fillStyle = 'rgba(4,4,12,0.5)'; ctx.fillRect(x + 6, y + 8, w, h); ctx.imageSmoothingEnabled = true; ctx.drawImage(C.c, x, y, w, h);
    const B = [[keyN(K('act') + ' ', '') + (C.url ? '그림 저장' : '만드는 중'), keep, UI.gold]]; if (C.share) B.push([keyN(K('x') + ' ', '') + '보내기', send, UI.gold]); B.push([keyN(K('c') + ' ', '') + '뒤로', 'Escape', UI.text]);
    const bw = 200, gap = 16, bx = (W - (B.length * bw + (B.length - 1) * gap)) / 2; B.forEach(([s, act, col], i) => winBtn(s, bx + i * (bw + gap), 600, bw, 66, act, col, 20)); // 누른 그 손길에서 바로 저장·공유한다
    text(C.msg || (tch ? '그림은 이 기기에만 만들어져요' : '그림은 이 기기에만 만들어져요. 게임이 어디로 보내지는 않아요'), W / 2, 690, 14, C.msg ? UI.gold : UI.dim);
  }
  return T;
})();
