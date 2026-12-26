// PROTOTYPE - NOT FOR PRODUCTION
// 물건 아이콘 (ICONS-001). 그림은 item-icons-data.js에 있다. 가방 칸은 45칸·30칸, 바닥과 화면 위의 작은 그림은 그 크기로 따로 줄인 것을 쓴다.
// 화면의 점으로 몇 점이 되는지 보고 꼭 배수로 떨어지는 그림을 고른다. 아직 안 풀렸거나 없는 그림이면 false를 돌려주고, 부른 쪽이 예전 그림을 그린다.
window.ITEM = (() => {
  const on = !new URLSearchParams(location.search).has('olditems'); // ?olditems: 예전 그림과 견줄 때
  const board = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const PIC = {}, big = new Map(); // 이름 → { 칸 수: 그림 }, 그리기용으로 키운 그림
  for (const [N, D] of on ? Object.entries(window.ITEM_DATA || {}) : []) {
    const im = new Image(), n = +N;
    im.onload = () => D.k.forEach((k, i) => { const [c, g] = board(n, n); g.drawImage(im, i % D.c * n, Math.floor(i / D.c) * n, n, n, 0, 0, n, n); (PIC[k] = PIC[k] || {})[n] = c; });
    im.src = 'data:image/webp;base64,' + D.d;
  }
  /** 가방의 이름('fox.weapon')을 그림 이름('fox-weapon')으로 */
  const nameOf = k => k.replace('.', '-');
  /** P점에 그릴 때 쓸 [칸 수, 배수]. slack: 배수에 맞추려고 크기를 바꿔도 되는 만큼 */
  function choose(L, P, slack) {
    let best = null;
    for (const n of L) { const m = Math.round(P / n), d = m * n / P - 1; if (m >= 1 && d <= slack + 0.001 && d >= -Math.max(slack, 0.03) && (!best || n > best[0])) best = [n, m]; }
    if (best) return best;
    return [L.filter(n => P / n >= 1.5).pop() || L.filter(n => n <= P).pop() || L[0], 0];
  }
  /** 물들이기. flat: 한 가지 색, cool: 푸른 천만 */
  function dye(c, how, col) {
    const [t, g] = board(c.width, c.height); g.drawImage(c, 0, 0);
    if (how === 'flat') { g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, t.width, t.height); return t; }
    const D = g.getImageData(0, 0, t.width, t.height), d = D.data, q = A.rgbOf(col);
    for (let i = 0; i < d.length; i += 4) { const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255; if (l < 0.07 || (how === 'cool' && d[i + 2] < d[i])) continue;
      const v = Math.min(1.7, l * (how === 'cool' ? 2.4 : 1.9)); for (let j = 0; j < 3; j++) d[i + j] = v <= 1 ? q[j] * v : q[j] + (255 - q[j]) * (v - 1); }
    g.putImageData(D, 0, 0); return t;
  }
  /** x, y를 가운데로 한 변 z에 그린다. o: { how, col 물들이기, slack 크기를 바꿔도 되는 만큼, faint 흐리게, foot y가 발밑, cell 칸 안에 넣는 그림(둘레가 빈 45칸·30칸)만 } */
  function draw(k, x, y, z, o = {}) {
    k = nameOf(k); const S = PIC[k]; if (!S) return false;
    const T = ctx.getTransform(), r = Math.hypot(T.a, T.b), P = z * r, L = Object.keys(S).map(Number).filter(n => !o.cell || n === 30 || n === 45), [n, m] = choose(L, P, o.slack || 0);
    const up = m || Math.max(1, Math.ceil(P / n)), id = `${k}/${n}/${up}/${o.how || ''}${o.col || ''}`; let c = big.get(id);
    if (!c) { const s = o.how ? dye(S[n], o.how, o.col) : S[n], [t, g] = board(n * up, n * up); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, t.width, t.height); big.set(id, c = t); }
    const w = m ? n * m : Math.round(P); ctx.save(); ctx.imageSmoothingEnabled = !m; if (o.faint) ctx.globalAlpha *= o.faint;
    if (T.b || T.c) ctx.drawImage(c, x - w / r / 2, y - w / r / 2, w / r, w / r);
    else { const X = Math.round(x * T.a + T.e - w / 2), Y = Math.round(o.foot ? y * T.d + T.f - w : y * T.d + T.f - w / 2); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, X, Y, w, w); }
    ctx.restore(); return true;
  }
  const FIND = { hwangcheon: 'hwang' };
  return {
    draw, PIC, choose,
    /** 부탁받고 줍는 물건. 발밑이 f.y */
    find(R, k, f, t) {
      const id = R.day || R.id, x = Math.round(f.x), y = Math.round(f.y), nm = `find-${FIND[id] || id}-${k}`; if (!PIC[nm]) return false;
      shadowAt(x, y, 36); draw(nm, x, y + 2, 48, { slack: 0.12, foot: true });
      if (Math.floor(t * 3 + f.x) % 3 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 18, y - 42, 3, 9); ctx.fillRect(x + 15, y - 39, 9, 3); }
      return true;
    },
    /** 바닥에 놓인 것. 발밑이 y */
    drop: (k, x, y, z, how, col) => draw(k, x, y, z, { slack: 0.12, foot: true, how, col }),
    /** 큰 인장의 바탕. 가운데는 글자가 보이게 비워 둔다 */
    stamp(x, y, s, col) {
      if (s < 40 || !draw('ui-stamp', x, y, s * 1.28, col === '#d8382a' ? {} : { how: 'all', col })) return false;
      const w = s * 0.66; ctx.fillStyle = col; ctx.fillRect(x - w / 2, y - w / 2, w, w); return true;
    },
  };
})();
