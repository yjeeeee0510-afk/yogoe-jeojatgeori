// PROTOTYPE - NOT FOR PRODUCTION
// 두 배 촘촘한 요괴 그림 (iteration 110, DENSE-YOKAI-001). 그림은 yo14.js에 있고 게임이 열린 뒤에 따로 받는다.
// 판의 크기(w, h)와 발밑은 원래 그림 그대로라 맞는 높이, 이름표, 그림자, 범위 표시는 바뀌지 않는다. 그릴 때만 촘촘한 그림을 대신 쓴다.
// 촘촘한 그림이 아직 없거나, 화면이 작아 그림 한 칸이 화면 한 점보다 작아지면 원래 그림을 그린다 (칸이 빠져 거칠어 보이지 않게).
window.DENSE = (() => {
  const LIST = 'idles acts walks roars dives'.split(' '), NAME = { idles: 'idle', acts: 'atk', walks: 'walk', roars: 'roar', dives: 'dive' };
  const SHEETS = new Map(); // '요괴 몇 번째 촘촘함' → { c: 그림 판, by: 색 → 한 가지 색 판 }
  const on = !new URLSearchParams(location.search).has('coarse'); // ?coarse: 원래 그림과 견줄 때
  let ok = true; // 무손실 WebP를 못 읽는 브라우저면 원래 그림으로
  const board = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  /** 요괴 k의 i번째 판. 처음 부를 때 풀기 시작하고, 다 풀릴 때까지는 null */
  function sheet(k, i) {
    const key = k + i, S = SHEETS.get(key); if (S) return S.c ? S : null;
    const N = {}; SHEETS.set(key, N); const im = new Image(); im.onerror = () => { ok = false; };
    im.onload = () => { const [c, g] = board(im.width, im.height); g.drawImage(im, 0, 0); N.by = {}; N.c = c; };
    im.src = 'data:image/webp;base64,' + (window.YO14 && window.YO14[k] || window.YO15[k]).d[i]; return null;
  }
  /** 모양 그대로 한 가지 색으로 칠한 판 (맞을 때 흰빛, 보스가 달아오를 때) */
  function dye(S, col) {
    if (S.by[col]) return S.by[col]; const [c, g] = board(S.c.width, S.c.height);
    g.drawImage(S.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return S.by[col] = c;
  }
  return {
    /** 요괴 그림들에 촘촘한 그림의 이름을 달아 둔다. 다른 요괴를 물들여 만드는 임시 그림이 다 만들어진 뒤에 부른다 */
    attach(SPR, kinds) {
      if (!on) return;
      for (const k of kinds) { const s = SPR[k]; if (!s || s.placeholder) continue;
        for (const n of LIST) (s[n] || []).forEach((sp, i) => { if (!sp.hi) sp.hi = { k, f: (k === 'bul' && n === 'roars' ? 'atk' : NAME[n]) + i }; }); }
    },
    /** 촘촘한 그림으로 그린다. 그리지 못하면 false (부른 쪽이 원래 그림을 그린다). 자리는 화면의 점에 맞춘다: 걸을 때 칸이 어른거리지 않게 */
    draw(ctx, sp, x, y, px, face, white, alpha) {
      const Y = ok && (window.YO14 && window.YO14[sp.hi.k] || window.YO15 && window.YO15[sp.hi.k]); if (!Y) return false;
      const m = ctx.getTransform(), r = Math.hypot(m.a, m.b), at = Y.n.findIndex(n => px * r / n > 0.99); if (at < 0) return false;
      const S = sheet(sp.hi.k, at), j = Y.f.indexOf(sp.hi.f); if (!S || j < 0) return false;
      const cw = S.c.width / 4, ch = S.c.height / Math.ceil(Y.f.length / 4), w = sp.w * px, h = sp.h * px, col = white ? '#ffffff' : sp.hi.col;
      x = Math.round(x); y = Math.round(y);
      ctx.save();
      if (!m.b && !m.c) { x = (Math.round(x * m.a + m.e) - m.e) / m.a; y = (Math.round(y * m.d + m.f) - m.f) / m.d; }
      ctx.translate(x, y); if (face < 0) ctx.scale(-1, 1);
      if (alpha != null) ctx.globalAlpha *= alpha;
      ctx.imageSmoothingEnabled = false; ctx.drawImage(col ? dye(S, col) : S.c, j % 4 * cw, Math.floor(j / 4) * ch, cw, ch, -Math.round(w / 2), -h + (sp.hi.by || 0) * px, w, h); ctx.restore(); // by: 발바닥 아래로 나온 줄 수 (motion.js)
      return true;
    },
    SHEETS, on,
  };
})();
