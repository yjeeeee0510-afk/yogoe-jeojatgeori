// PROTOTYPE - NOT FOR PRODUCTION
// 저잣거리의 깊은 밤에만 하는 놀이 둘 (TO100-DEV-001): 그림자밟기(들판에서 달아난 그림자 셋을 밟는다), 그림자 맞추기(벽의 그림자를 보고 임자를 찾는다).
// 자리는 region-jeojat-night.js의 WORK, 조절 값은 config.js 「저잣거리의 깊은 밤」. 부르는 방법은 play-night.js와 같다
window.PLAY_JEOJAT = (() => {
  const P = window.PANEL, at = o => workAt(o), me = () => state.p, count = () => prog().qd.filter(Boolean).length, going = () => prog().qState === 'active';
  const inLamp = o => NIGHT.posts().some((q, i) => { if (!(NIGHT.S().lit[i] > 0)) return false; const a = NIGHT.lampAt(q); return Math.hypot(a.x - o.x, a.y - o.y) < tune.night_post_r; });
  const WHO = [['jumo', '아낙'], ['seonbi', '선비'], ['peddler', '장꾼']];

  // ---- 그림자밟기: 그림자는 내달리다 지치면 잠깐 느려진다. 켜진 등 곁에서는 발이 무겁다 ----
  const tread = {
    start(W) { W.S = REGION.WORK.tread.map((o, i) => { const a = at(o); return { x: a.x, y: a.y, hx: a.x, hy: a.y, i, face: 1, walk: 0, run: tune.tread_run, rest: 0, on: false, tired: 0 }; }); },
    left: W => W.S.filter(o => !prog().qd[o.i]),
    use: () => null,
    update(W, dt) {
      const p = me(); if (p.dead) return;
      for (const o of tread.left(W)) { const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || 1, lamp = inLamp(o); if (d < tune.tread_r) { sfx.quest(); burst(o.x, o.y, '#a080f0', 26, 220); pop(o.x, o.y - 60, '밟았다!', UI.gold, 26); workDone(o.i, `${WHO[o.i][1]}의 그림자를 돌려보냈다`); continue; }
        if (d < tune.tread_see) { if (!o.on) { o.on = true; if (!W.told) { W.told = true; toast('그림자가 달아난다! 지쳐서 느려질 때 밟으세요 · 켜진 등 곁에서도 느려진다', '#d8c8ff', 4); } } if (o.rest > 0) { o.rest -= dt; if (o.rest <= 0) o.run = tune.tread_run; } else if ((o.run -= dt * (1 + o.tired)) <= 0) { o.tired += 0.25; o.rest = tune.tread_rest * (1 + o.tired * 0.5); /* 쫓길수록 빨리 지치고 오래 쉰다 */ pop(o.x, o.y - 60, '헉헉', '#c8b8f0', 18); }
          let ax = dx / d, ay = dy / d; const hx = o.hx - o.x, hy = o.hy - o.y, h = Math.hypot(hx, hy); if (h > tune.tread_home) { ax = ax * 0.45 + hx / h * 0.9; ay = ay * 0.45 + hy / h * 0.9; const n = Math.hypot(ax, ay) || 1; ax /= n; ay /= n; }
          const s = tune.walk_speed * (o.rest > 0 || lamp ? tune.tread_slow : tune.tread_fast) * dt, x = o.x, y = o.y; move(o, ax * s, ay * s, 12, 'p'); if (Math.hypot(o.x - x, o.y - y) < s * 0.4) move(o, -ay * s, ax * s, 12, 'p'); o.walk += dt * 10; o.face = ax > 0 ? 1 : -1; }
        else { o.on = false; o.rest = 0; o.run = tune.tread_run; } }
    },
    target(W) { const p = me(), o = tread.left(W).sort((a, b) => dist(a, p) - dist(b, p))[0]; return o ? { x: o.x, y: o.y, label: '달아난 그림자' } : null; },
    sprites(W, L, t, near) { for (const o of tread.left(W)) if (near(o.x, o.y)) L.push({ y: o.y - 20, d: () => { const s = A.SPR[WHO[o.i][0]], sp = s && s.idle; ctx.save(); ctx.globalAlpha = 0.72; ctx.translate(o.x, o.y); ctx.transform(1, 0, -0.55 * o.face, 0.62, 0, 0); if (sp && sp.c) { ctx.imageSmoothingEnabled = false; ctx.drawImage(ink(sp), -sp.w * 1.5, -sp.h * 3 + Math.round(Math.sin(o.walk)) * 3, sp.w * 3, sp.h * 3); } ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(glowSpr(130, 90, 240), o.x - 60, o.y - 50, 120, 80); ctx.restore(); nameTag(o.rest > 0 ? '지친 그림자' : '달아난 그림자', o.x, o.y - 92, o.rest > 0 ? UI.gold : '#c8b0ff'); } }); },
    lamps: W => tread.left(W).map(o => [o.x, o.y, 120]),
    hud() { P.panel(`그림자밟기 · ${count()}/3 · 지쳤을 때 밟으세요`, '#d8c8ff'); },
  };
  const INK2 = new Map(), ink = sp => { if (INK2.has(sp.c)) return INK2.get(sp.c); const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h; const g = c.getContext('2d'); g.drawImage(sp.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1a0e34'; g.fillRect(0, 0, sp.w, sp.h); INK2.set(sp.c, c); return c; };

  // ---- 그림자 맞추기: 벽에 비친 그림자는 기울고 뒤집혀 있다. 넷 가운데 임자를 고른다. 네 판, 갈수록 닮은 것끼리 나온다 ----
  const SETS = [['toad', 'wisp', 'jang', 'club'], ['hunjang', 'jumo', 'pojol', 'peddler'], ['jangsan', 'sammokgu', 'maegu', 'samjok'], ['water', 'changgwi', 'songaksi', 'eoduk']], NAME = { hunjang: '훈장 어른', jumo: '주모', pojol: '포졸', peddler: '보부상' };
  const okPic = k => A.SPR[k] && A.SPR[k].idle && A.SPR[k].idle.c, nm = k => NAME[k] || Y[k].name;
  const match = {
    start(W) { W.on = false; },
    deal(W) { const L = SETS[count() % SETS.length].filter(okPic); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } W.L = L; W.ans = Math.floor(rng() * L.length); W.sel = 0; W.flip = rng() < 0.5 ? -1 : 1; W.skew = (0.25 + rng() * 0.3) * (rng() < 0.5 ? -1 : 1); W.sy = 0.75 + rng() * 0.5; W.st = 'ask'; W.n = 0; },
    use(W) {
      if (!W.on) { const a = at(REGION.WORK.match); return Math.hypot(me().x - a.x, me().y - a.y) < 95 ? { label: '그림자 맞추기', fn: () => { P.open(W); match.deal(W); sfx.ok(); } } : null; }
      return { label: '이 사람이다', fn: () => { if (W.st !== 'ask') return; W.st = W.sel === W.ans ? 'won' : 'lost'; W.n = 0; W.st === 'won' ? sfx.quest() : sfx.broke(); } };
    },
    update(W, dt) {
      if (!W.on || !P.tied(W, dt, '등불 앞을 떠났다')) return; W.n += dt;
      if (W.st === 'won') { if (W.n < 1) return; workDone(count(), '그림자가 제 임자에게 붙었다'); if (going()) match.deal(W); else W.on = false; return; }
      if (W.st === 'lost') { if (W.n > 1.8) { toast('임자가 아니다 · 그림자가 자리를 바꿨다', '#ffb0a0', 2); match.deal(W); } return; }
      const k = P.tapped(W), n = W.L.length; if (k) { W.sel = (W.sel + (k === 'ArrowRight' || k === 'ArrowDown' ? 1 : n - 1)) % n; sfx.ok(); }
    },
    busy: P.busy,
    sprites(W, L, t, near) { const a = at(REGION.WORK.match); if (near(a.x, a.y)) L.push({ y: a.y, d: () => NIGHT.drawLamp(a.x, a.y, 999, t, true) }); },
    lamps: () => { const a = at(REGION.WORK.match); return [[a.x, a.y - 60, 200]]; },
    target(W) { return W.on ? null : { ...at(REGION.WORK.match), label: '그림자 맞추는 등불' }; },
    hud(W) {
      if (!W.on) return; const t = W.T || state.t; P.board(`그림자 맞추기 · ${count() + 1}/4`, W.st === 'ask' ? `누구의 그림자일까요? 좌우로 고르고 ${KEYN()}` : W.st === 'won' ? '맞다! 그림자가 제자리로 간다' : `아니다 · ${nm(W.L[W.ans])}의 그림자였다`, q => {
        if (!BOARDART.bg('bg-match')) { const g = ctx.createRadialGradient(360, 100, 20, 360, 110, 340); g.addColorStop(0, '#ffdf98'); g.addColorStop(0.5, '#c88a48'); g.addColorStop(1, '#4a2c24'); ctx.fillStyle = g; ctx.fillRect(0, 0, P.PW, 222); q('#3a241c', 0, 219, P.PW, 6); q('#241a2c', 0, 225, P.PW, P.PH - 225); } // 새 그림 창호 (BOARD-ART-001)
        const s = A.SPR[W.L[W.ans]].idle, z = Math.min(170 / s.h, 230 / s.w); ctx.save(); ctx.globalAlpha = 0.86 + 0.06 * Math.sin(t * 9); ctx.translate(360, 212); ctx.transform(W.flip, 0, W.skew, W.sy, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(ink(s), -s.w * z / 2, -s.h * z, s.w * z, s.h * z); ctx.restore();
        W.L.forEach((k, i) => { const x = 105 + i * 170, sp = A.SPR[k].idle, u = Math.min(96 / sp.h, 130 / sp.w), on = i === W.sel; q(on ? '#ffe08a' : '#4a3c58', x - 75, 237, 150, 150); q('#17101f', x - 69, 243, 138, 138); ctx.imageSmoothingEnabled = false; ctx.drawImage(sp.c, x - sp.w * u / 2, 352 - sp.h * u, sp.w * u, sp.h * u); text(nm(k), x, 368, 14, on ? UI.gold : UI.text, 'center', on); if (W.st !== 'ask' && i === W.ans) textO('○', x + 52, 260, 26, UI.green, 'center', true); });
      });
    },
  };
  return { tread, match };
})();
