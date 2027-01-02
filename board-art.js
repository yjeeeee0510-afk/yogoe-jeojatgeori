// PROTOTYPE - NOT FOR PRODUCTION
// 놀이 창 배경과 미역·도깨비불·불길의 새 그림 (BOARD-ART-001). 그림만 맡고, 놀이의 자리·판정·rng()는 건드리지 않는다.
// 그림은 board-art-data.js (samples/last-art-01/pixel.py가 만든다). 끄려면 window.BOARD_ART_OFF = true.
// play-*.js가 부르는 것: BOARDART.bg(이름) 놀이 창 배경 · weed 미역 · wisp 도깨비불 · flame 불길. 그림이 없으면 false를 돌려주어 옛 그림을 그리게 한다
window.BOARDART = (() => {
  const D = window.BOARD_ART_DATA || { bg: {}, spr: {} }, C = {}, ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const on = () => !window.BOARD_ART_OFF && !!window.BOARD_ART_DATA;
  /** 자료 [폭, 빛깔들, 글] → 그림 판. rle가 참이면 글은 '빛깔 글자 + 이어지는 수' */
  function bake(d, rle) {
    const P = d[1].split(' ').map(h => [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]); let s = d[2];
    if (rle) s = s.replace(/(.)(\d+)/g, (m, ch, n) => ch.repeat(+n));
    const w = d[0], h = s.length / w, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h), a = I.data;
    for (let i = 0; i < s.length; i++) { if (s[i] === '.') continue; const p = P[ABC.indexOf(s[i])]; a[i * 4] = p[0]; a[i * 4 + 1] = p[1]; a[i * 4 + 2] = p[2]; a[i * 4 + 3] = 255; }
    g.putImageData(I, 0, 0); return { c, w, h };
  }
  function get(n) { if (C[n] !== undefined) return C[n]; const b = D.bg[n], s = D.spr[n]; return C[n] = b ? bake(b, true) : s ? bake(s, false) : null; }
  /** 놀이 창 배경: 판 (0, 0)부터 w×h를 채운다. o.y0·o.y1을 주면 그림의 그 세로 범위(0~1)만 늘려 쓰고, o.dy만큼 내려 그린다 */
  function bg(n, w = 720, h = 400, o = {}) { if (!on()) return false; const s = get(n); if (!s) return false; ctx.imageSmoothingEnabled = false;
    const a = Math.round((o.y0 || 0) * s.h), b = Math.round((o.y1 === undefined ? 1 : o.y1) * s.h); const dy = o.dy || 0; if (dy > 0) ctx.drawImage(s.c, 0, a, s.w, 1, 0, 0, w, dy); if (dy < 0) ctx.drawImage(s.c, 0, b - 1, s.w, 1, 0, h + dy, w, -dy); ctx.drawImage(s.c, 0, a, s.w, b - a, 0, dy, w, h); return true; } // dy: 그림을 그만큼 내려(음수면 올려) 그리고 빈 데는 끝 줄로 채운다
  /** 물건 하나: 발밑 가운데가 (x, y). o.k 크기(도트 하나가 화면 2픽셀의 몇 배), o.flip, o.a 투명도, o.mid면 가운데가 (x, y) */
  function spr(n, x, y, o = {}) { if (!on()) return false; const s = get(n); if (!s) return false; const k = 2 * (o.k || 1), w = Math.round(s.w * k), h = Math.round(s.h * k);
    ctx.save(); ctx.imageSmoothingEnabled = false; if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.translate(Math.round(x), Math.round(o.mid ? y + h / 2 : y)); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(s.c, -Math.round(w / 2), -h, w, h); ctx.restore(); return true; }
  /** 미역: 뿌리는 그대로 두고 위로 갈수록 물결에 흔들린다 (줄마다 옆으로 민다) */
  function weed(x, y, t, i = 0, k = 1) { if (!on()) return false; const s = get('play-seaweed'); if (!s) return false; const z = 2 * k, w = s.w * z, X = Math.round(x - w / 2), Y = Math.round(y - s.h * z); ctx.imageSmoothingEnabled = false;
    for (let r = 0; r < s.h; r++) { const up = 1 - r / s.h, dx = Math.round(Math.sin(t * 1.6 + up * 3 + i) * up * up * 5) * 2; ctx.drawImage(s.c, 0, r, s.w, 1, X + dx, Y + r * z, w, z); } return true; }
  /** 도깨비불: 위아래로 떠 있고 좌우로 뒤집히며 일렁인다. 빛은 부른 쪽이 그린다 */
  function wisp(x, y, t, a = 1, k = 1) { const j = Math.floor(t * 6 + x) % 2; return spr('play-wisp', x, y + Math.round(Math.sin(t * 3 + x) * 2) * 2, { k, a, flip: !!j, mid: true }); }
  /** 불길: 두 그림을 번갈아 보이고 뒤집어 네 모습으로 일렁인다. (x, y)는 불의 밑동 */
  function flame(x, y, t, k = 1, seed = 0) { const j = Math.floor(t * 9 + seed) % 4; return spr(j % 2 ? 'play-fire-b' : 'play-fire-a', x, y, { k, flip: j > 1 }); }
  return { on, get, bg, spr, weed, wisp, flame };
})();
