// PROTOTYPE - NOT FOR PRODUCTION
// Question: 실시간으로 요괴를 약하게 만들어 봉인하고, 봉인한 요괴가 옆에서 같이 싸우는 손맛이 마을→들판→레이드 한 판 동안 계속 재미있는가?
// Date: 2026-12-17
// 인물과 요괴를 크게 다시 그린다 (사람은 34×36칸). 도형으로 칸을 칠한 뒤 art.js의 build로
// 테두리와 위·왼쪽 빛 명암을 입힌다. 모두 오른쪽을 보고 그리며, 왼쪽은 뒤집어 그린다.
(() => {
  const ART = window.ART;
  const CP = {
    E: '#1a1420', e: '#ffffff', h: '#3e3648', S: '#f6cfa6', s: '#d89c74', r: '#c8504a', P: '#f2a0a8',
    W: '#f6f1e4', w: '#cdc4b0', B: '#3a5aa0', b: '#24386e', R: '#c8402f', Q: '#7e2420', Y: '#e8b84a', y: '#a8782a',
    G: '#6aa84a', g: '#3f7a32', N: '#8a5a30', n: '#5a3820', M: '#9a9aa4', m: '#626270', X: '#d0d8e0', x: '#8a94a4',
    O: '#f08a38', F: '#bff4ff', f: '#5ab4f0', V: '#2a64c0', I: '#fffbe8', D: '#e4ecf2', d: '#a4b4c8', c: '#4a98c8',
    J: '#b07a40', j: '#7a4e26', k: '#4a2c16', Z: '#5cae4a', z: '#3a7a30', T: '#f2e2a0', U: '#4a9a8a', u: '#2f6a60',
    A: '#e8e2d0', a: '#b8b0a0', C: '#c8402f', L: '#9a6ad0',
  };
  // ---- 칸 칠하기 도구 ----
  function grid(w, h) {
    const g = Array.from({ length: h }, () => Array(w).fill('.'));
    const P = {
      px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; },
      rect(x, y, ww, hh, c) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) P.px(x + i, y + j, c); },
      hline(x0, x1, y, c) { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) P.px(x, y, c); },
      vline(x, y0, y1, c) { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) P.px(x, y, c); },
      ell(cx, cy, rx, ry, c) {
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
          if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) P.px(x, y, c);
      },
      line(x0, y0, x1, y1, c, t = 1) {
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
        for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (t > 1) P.rect(Math.round(x - (t - 1) / 2), Math.round(y - (t - 1) / 2), t, t, c); else P.px(x, y, c); }
      },
      rows: () => g.map(r => r.join('')),
    };
    return P;
  }

  // ---- 사람: 큰 머리, 얼굴(눈·눈썹·볼·입), 모자, 동정 달린 옷, 띠, 손에 든 것 ----
  function head(P, c, o) {
    const hy = 11;
    if (o.hat === 'bun') { P.rect(c - 6, hy, 4, 12, 'H'); P.vline(c - 5, hy + 12, hy + 14, 'H'); P.rect(c - 6, hy + 11, 3, 2, 'R'); P.px(c - 5, hy + 13, 'R'); }
    P.ell(c + 0.5, hy - 0.5, 5.8, 5.8, 'H');
    P.ell(c + 1.6, hy + 1, 4.7, 4.9, 'S');
    P.rect(c - 4, hy - 3, 3, 6, 'H');
    P.px(c - 2, hy + 1, 's'); P.px(c - 2, hy + 2, 's'); P.px(c - 1, hy + 2, 'S');
    P.hline(c - 1, c + 5, hy - 4, 'H'); P.hline(c - 2, c + 6, hy - 3, 'H'); P.px(c + 5, hy - 2, 'H'); P.px(c + 2, hy - 2, 'H');
    P.hline(c, c + 1, hy - 1, 'H'); P.hline(c + 4, c + 5, hy - 1, 'H');
    P.vline(c + 1, hy, hy + 2, 'E'); P.vline(c + 4, hy, hy + 2, 'E'); P.px(c + 1, hy, 'e'); P.px(c + 4, hy, 'e');
    P.px(c + 6, hy + 2, 's'); P.px(c + 6, hy + 1, 'S');
    P.hline(c + 3, c + 4, hy + 4, 'r');
    P.px(c, hy + 3, 'P'); P.px(c + 5, hy + 3, 'P');
    P.rect(c + 1, hy + 5, 3, 2, 's');
    if (o.hat === 'gat') {
      P.rect(c - 2, 0, 7, 5, 'h'); P.hline(c - 2, c + 4, 0, 'H'); P.vline(c - 2, 0, 4, 'H'); P.px(c + 3, 1, 'M');
      P.hline(c - 9, c + 10, 5, 'h'); P.hline(c - 8, c + 9, 6, 'H');
      for (let y = 8; y <= 16; y += 2) P.px(c - 3 + (y > 13 ? 1 : 0), y, 'Y');
    } else if (o.hat === 'jeonrip') {
      P.ell(c + 0.5, 3.5, 4.2, 3.6, 'H'); P.hline(c - 2, c + 1, 1, 'h');
      P.hline(c - 8, c + 9, 6, 'H'); P.hline(c - 7, c + 8, 7, 'h');
      P.rect(c - 1, 0, 3, 1, 'R'); P.px(c, -1, 'R'); P.vline(c - 7, 8, 12, 'R'); P.px(c - 8, 12, 'R'); P.px(c - 6, 13, 'R');
      P.hline(c - 3, c + 4, 5, 'Y');
    } else if (o.hat === 'bun') {
      P.ell(c - 3, 3.5, 3, 2.6, 'H'); P.line(c - 8, 3, c + 1, 2, 'Y'); P.px(c + 1, 2, 'R');
      P.ell(c + 3, 5, 1.4, 1.4, 'P'); P.px(c + 3, 5, 'Y');
    } else { P.ell(c + 0.5, 3.5, 2.2, 2.2, 'H'); P.hline(c - 2, c + 3, 3, 'Y'); }
  }
  function person(o, fr) {
    const P = grid(34, 36), c = 16, act = fr === 'act', walk = fr === 'walk';
    if (o.weapon === 'spear' && !act) { // 당파(삼지창)는 몸 뒤에 세운다
      P.vline(c + 9, 3, 35, 'N'); P.vline(c + 10, 6, 35, 'n');
      P.vline(c + 9, 0, 4, 'X'); P.vline(c + 7, 0, 3, 'X'); P.vline(c + 11, 0, 3, 'X'); P.hline(c + 7, c + 11, 4, 'X'); P.rect(c + 8, 5, 3, 2, 'R');
    }
    P.ell(c - 5.6, 22, 2.3, 4.6, o.robeD); P.rect(c - 7, 26, 2, 2, 'S');
    if (o.weapon === 'fan') { P.px(c - 7, 28, 'Y'); P.px(c - 6, 29, 'Y'); P.px(c - 8, 29, 'Y'); P.px(c - 7, 30, 'y'); }
    const bot = o.skirt ? 33 : 29;
    if (!o.skirt) {
      const l1 = walk ? c - 5 : c - 3, l2 = walk ? c + 3 : c + 2;
      P.rect(l1, 29, 3, 4, o.pants || 'W'); P.rect(l2, 29, 3, 4, o.pants || 'W'); P.vline(l1 + 2, 29, 32, 'w'); P.vline(l2 + 2, 29, 32, 'w');
      P.rect(l1 - 1, 33, 4, 2, o.shoe || 'H'); P.rect(l2, 33, 4, 2, o.shoe || 'H'); P.px(l2 + 3, 33, 'n');
    } else { P.rect(walk ? c - 5 : c - 4, 34, 3, 1, 'H'); P.rect(walk ? c + 4 : c + 3, 34, 3, 1, 'H'); }
    for (let y = 17; y <= bot; y++) {
      const t = (y - 17) / (bot - 17), sp = o.skirt ? 4.6 : 3.2;
      P.hline(Math.round(c - 4 - t * sp), Math.round(c + 5 + t * sp), y, o.skirt && y > 23 ? o.skirt : o.robe);
    }
    const fold = o.skirt ? o.skirtD : o.robeD;
    P.line(c + 2, 18, c + 4, 23, o.robeD); P.line(c + 4, 24, c + 5, bot, fold); P.line(c - 2, 24, c - 4, bot, fold);
    if (o.skirt) P.line(c + 1, 25, c + 1, bot, fold);
    if (walk) P.line(c, 25, c - 1, bot, fold);
    P.hline(Math.round(c - 7 - (o.skirt ? 1 : 0)), Math.round(c + 8 + (o.skirt ? 1 : 0)), bot, fold);
    P.line(c - 1, 17, c + 2, 21, o.collar || 'W'); P.line(c + 5, 17, c + 2, 21, o.collar || 'W');
    P.hline(c - 4, c + 6, 22, o.sash); P.hline(c - 4, c + 6, 23, o.sash); P.vline(c + 3, 24, 27, o.sash); P.px(c + 4, 27, o.sash); P.px(c + 2, 27, o.sash);
    if (o.charm) { P.rect(c - 3, 24, 2, 3, 'C'); P.px(c - 3, 27, 'C'); P.px(c - 2, 23, 'Y'); }
    head(P, c, o);
    if (act) {
      P.rect(c + 4, 19, 8, 3, o.robe); P.hline(c + 4, c + 11, 21, o.robeD); P.rect(c + 12, 19, 2, 3, 'S');
      if (o.weapon === 'sword') {
        P.hline(c + 15, 33, 19, 'X'); P.hline(c + 15, 33, 20, 'x'); P.px(33, 19, 'I');
        P.vline(c + 14, 17, 22, 'Y'); P.vline(c + 13, 19, 20, 'N'); P.px(c + 12, 23, 'C'); P.px(c + 12, 24, 'C'); P.px(c + 11, 25, 'C');
      } else if (o.weapon === 'spear') {
        P.hline(c + 2, 29, 20, 'N'); P.hline(c + 2, 28, 21, 'n');
        P.hline(29, 33, 20, 'X'); P.hline(30, 33, 18, 'X'); P.hline(30, 33, 22, 'X'); P.vline(29, 18, 22, 'X'); P.rect(27, 21, 2, 2, 'R');
      } else if (o.weapon === 'fan') {
        P.ell(c + 16, 16, 5.5, 5.5, 'R'); P.ell(c + 16, 16, 3.8, 3.8, 'Y'); P.ell(c + 16, 16, 2, 2, 'G');
        P.rect(c + 10, 17, 12, 6, '.'); P.rect(c + 12, 19, 2, 3, 'S');
        for (let k = 0; k < 5; k++) P.line(c + 14, 17, c + 11 + k * 2.5, 11, 'n');
      } else {
        P.ell(c + 17, 18, 3.2, 4.8, 'W'); P.vline(c + 17, 14, 22, 'w'); P.line(c + 14, 21, c + 17, 18, 'n');
        P.px(c + 18, 16, 'E'); P.px(c + 18, 18, 'E'); P.px(c + 16, 17, 'E');
      }
    } else {
      P.ell(c + 5.2, 22, 2.3, 4.5, o.robe); P.vline(c + 6, 19, 25, o.robeD); P.rect(c + 5, 26, 2, 2, 'S');
      if (o.weapon === 'sword') {
        P.line(c + 7, 26, c + 12, 34, 'X'); P.line(c + 8, 26, c + 13, 34, 'x'); P.line(c + 5, 25, c + 8, 25, 'Y'); P.px(c + 6, 24, 'N'); P.px(c + 5, 23, 'N');
        P.px(c + 4, 28, 'C'); P.px(c + 4, 29, 'C'); P.px(c + 3, 30, 'C');
      } else if (o.weapon === 'spear') { P.rect(c + 8, 23, 2, 2, 'S'); }
      else if (o.weapon === 'fan') {
        P.ell(c + 8, 25, 3.2, 3.2, 'R'); P.ell(c + 8, 25, 2, 2, 'Y'); P.rect(c + 5, 26, 7, 3, '.'); P.rect(c + 5, 26, 2, 2, 'S'); P.line(c + 6, 26, c + 9, 23, 'n');
      } else { P.rect(c + 5, 24, 5, 4, 'b'); P.hline(c + 5, c + 9, 24, 'W'); P.rect(c + 5, 26, 2, 2, 'S'); }
    }
    return P.rows();
  }
  const HUN = { robe: 'A', robeD: 'a', sash: 'n', hat: 'gat', weapon: 'sword', charm: true };
  const POJ = { robe: 'B', robeD: 'b', sash: 'R', hat: 'jeonrip', weapon: 'spear', collar: 'R' };
  const MUD = { robe: 'G', robeD: 'g', skirt: 'R', skirtD: 'Q', sash: 'Y', hat: 'bun', weapon: 'fan' };
  const SEO = { robe: 'W', robeD: 'w', sash: 'b', hat: 'gat', weapon: 'book', collar: 'w' };

  // ---- 요괴 ----
  function wisp(fr) { // 도깨비불: 푸른 불꽃 몸, 하얀 속불, 둥근 눈
    const P = grid(26, 30), f2 = fr === 'idle2';
    const tips = f2 ? [[5, 7], [9, 2], [13, 0], [17, 3], [21, 8]] : [[4, 8], [9, 3], [13, 1], [18, 2], [22, 7]];
    for (const [tx, ty] of tips) for (let y = ty; y <= 18; y++) { const k = (y - ty) / (18 - ty); const x = tx + (13 - tx) * k * 0.55, hw = 0.4 + k * 2.6; P.hline(Math.round(x - hw), Math.round(x + hw), y, 'f'); }
    for (const [tx, ty] of tips.slice(1, 4)) for (let y = ty + 4; y <= 18; y++) { const k = (y - ty - 4) / (14 - ty); const x = tx + (13 - tx) * k * 0.6, hw = 0.2 + k * 1.4; P.hline(Math.round(x - hw), Math.round(x + hw), y, 'F'); }
    P.ell(13, 19.5, 8, 7.5, 'f'); P.ell(13, 20, 6.2, 5.8, 'F'); P.ell(13, 21, 3.8, 3.6, 'I');
    P.rect(9, 17, 2, 3, 'E'); P.rect(15, 17, 2, 3, 'E'); P.px(9, 17, 'e'); P.px(15, 17, 'e');
    P.rect(12, 22, 2, 2, 'E'); P.px(8, 21, 'P'); P.px(18, 21, 'P');
    P.px(f2 ? 6 : 7, 27, 'f'); P.px(f2 ? 19 : 18, 28, 'f'); P.px(13, 29, 'F');
    return P.rows();
  }
  function water(fr) { // 물귀신: 젖은 긴 머리, 해진 흰 옷, 앞으로 뻗은 창백한 손
    const P = grid(30, 37), act = fr === 'act', c = 13;
    P.rect(c - 7, 8, 7, 20, 'H'); for (let x = c - 7; x < c; x++) P.vline(x, 28, 28 + ((x * 7) % 4), 'H');
    P.ell(c, 9, 6.5, 6.8, 'H');
    for (let y = 16; y <= 31; y++) { const t = (y - 16) / 15; P.hline(Math.round(c - 4 - t * 3), Math.round(c + 5 + t * 3), y, 'D'); }
    for (let x = c - 7; x <= c + 8; x++) if ((x * 5) % 3) P.vline(x, 32, 32 + ((x * 3) % 3), 'D');
    P.line(c + 1, 17, c + 3, 31, 'd'); P.line(c - 2, 22, c - 4, 31, 'd'); P.line(c + 5, 24, c + 7, 31, 'd');
    P.ell(c + 2, 11, 4.2, 4.6, 'D');
    P.vline(c, 5, 18, 'H'); P.vline(c + 1, 5, 14, 'H'); P.vline(c + 3, 5, 12, 'H'); P.vline(c + 4, 6, 9, 'H');
    P.px(c + 5, 11, 'R'); P.px(c + 5, 12, 'Q'); P.rect(c + 4, 14, 2, 2, 'E');
    const reach = act ? 6 : 0;
    P.rect(c + 4, 18, 8 + reach, 3, 'D'); P.hline(c + 4, c + 11 + reach, 20, 'd');
    P.rect(c + 12 + reach, 17, 2, 3, 'd'); P.px(c + 14 + reach, 17, 'd'); P.px(c + 14 + reach, 19, 'd'); P.px(c + 15 + reach, 18, 'd');
    P.rect(c + 3, 22, 6 + (act ? 4 : 0), 2, 'D'); P.px(c + 9 + (act ? 4 : 0), 22, 'd');
    P.hline(c - 9, c + 10, 35, 'c'); P.hline(c - 7, c + 8, 36, 'f'); P.px(c - 5, 34, 'F'); P.px(c + 6, 34, 'F'); P.px(c + 2, 33, 'c');
    return P.rows();
  }
  function jang(fr) { // 장승 귀신: 나무 기둥, 검은 관모, 부릅뜬 눈, 송곳니, 새긴 글씨
    const P = grid(22, 42), act = fr === 'act';
    P.rect(4, 6, 14, 34, 'J'); for (const x of [6, 9, 13, 16]) P.vline(x, 8 + (x % 3) * 4, 38, 'j');
    P.rect(3, 0, 16, 5, 'H'); P.hline(1, 20, 5, 'H'); P.hline(2, 19, 6, 'h'); P.hline(5, 16, 1, 'h'); P.rect(9, -1, 4, 2, 'H');
    P.hline(5, 9, 8, 'k'); P.hline(12, 16, 8, 'k'); P.px(9, 9, 'k'); P.px(12, 9, 'k');
    P.ell(7.5, 11.5, 2.6, 2.6, 'W'); P.ell(14.5, 11.5, 2.6, 2.6, 'W'); P.rect(7, 11, 2, 2, act ? 'R' : 'E'); P.rect(14, 11, 2, 2, act ? 'R' : 'E');
    P.ell(11, 15.5, 2.2, 3, 'j'); P.px(10, 17, 'k'); P.px(12, 17, 'k');
    P.rect(6, 19, 10, act ? 4 : 3, 'Q'); P.hline(6, 15, 19, 'W'); P.px(7, 20 + (act ? 2 : 1), 'W'); P.px(14, 20 + (act ? 2 : 1), 'W');
    P.px(5, 15, 'R'); P.px(16, 15, 'R'); P.px(5, 16, 'R'); P.px(16, 16, 'R');
    for (let k = 0; k < 4; k++) { const y = 26 + k * 3; P.hline(9, 12, y, 'k'); P.px(9 + (k % 2) * 3, y + 1, 'k'); }
    P.rect(2, 39, 18, 3, 'm'); P.hline(2, 19, 39, 'M');
    return P.rows();
  }
  function club(fr) { // 몽둥이 도깨비: 초록 몸, 외뿔, 큰 눈, 엄니, 호랑이 가죽, 못 박힌 몽둥이
    const P = grid(36, 38), act = fr === 'act', c = 15;
    if (!act) { P.line(c + 8, 19, c + 15, 2, 'N', 3); P.line(c + 13, 7, c + 16, 0, 'n', 3); for (const [x, y] of [[c + 12, 6], [c + 15, 3], [c + 10, 11], [c + 17, 1]]) P.px(x, y, 'M'); }
    P.ell(c - 6, 21, 2.6, 4.8, 'z');
    P.rect(c - 5, 29, 4, 6, 'Z'); P.rect(c + 2, 29, 4, 6, 'Z'); P.rect(c - 6, 34, 5, 2, 'z'); P.rect(c + 2, 34, 5, 2, 'z');
    P.ell(c + 0.5, 22, 7.5, 7.5, 'Z'); P.ell(c + 2, 23, 4, 4.5, 'T');
    P.rect(c - 7, 26, 16, 5, 'Y'); for (let x = c - 6; x < c + 9; x += 3) P.vline(x, 26, 28 + (x % 2), 'E'); P.hline(c - 7, c + 8, 26, 'y');
    P.ell(c + 1, 11, 6.8, 6.4, 'Z');
    P.ell(c - 1, 6, 6, 3, 'H'); P.rect(c - 7, 5, 3, 8, 'H'); P.px(c - 8, 8, 'H'); P.px(c + 5, 5, 'H');
    P.line(c + 1, 4, c + 2, 0, 'Y', 2); P.px(c + 2, -1, 'T');
    P.ell(c + 0.5, 10, 2.4, 2.6, 'W'); P.ell(c + 5, 10, 2, 2.3, 'W'); P.rect(c + 1, 10, 2, 2, 'E'); P.px(c + 5, 10, 'E'); P.px(c + 5, 11, 'E');
    P.hline(c - 1, c + 2, 7, 'z'); P.hline(c + 4, c + 6, 7, 'z');
    P.rect(c, 14, 7, 3, 'Q'); P.hline(c, c + 6, 14, 'E'); P.px(c + 1, 13, 'W'); P.px(c + 1, 12, 'W'); P.px(c + 6, 13, 'W'); P.px(c + 6, 12, 'W');
    P.px(c - 3, 11, 'z'); P.px(c - 4, 11, 'Z');
    if (act) {
      P.rect(c + 6, 20, 6, 3, 'Z'); P.rect(c + 11, 19, 3, 4, 'z');
      P.line(c + 13, 21, c + 20, 31, 'N', 3); P.line(c + 18, 27, c + 21, 35, 'n', 3); for (const [x, y] of [[c + 17, 26], [c + 20, 30], [c + 15, 23], [c + 21, 33]]) P.px(x, y, 'M');
    } else { P.ell(c + 7, 19, 2.6, 3.2, 'Z'); P.rect(c + 7, 16, 3, 3, 'z'); }
    return P.rows();
  }
  function toad(fr) { // 두꺼비 요괴: 혹 난 청록 몸, 금빛 눈, 넓은 입, 접힌 뒷다리
    const P = grid(34, 24), jump = fr === 'act';
    const by = jump ? 10 : 13;
    if (jump) { P.line(5, by + 6, 1, 23, 'U', 3); P.line(27, by + 6, 31, 23, 'U', 3); P.hline(0, 3, 23, 'u'); P.hline(29, 33, 23, 'u'); }
    else { P.ell(5, by + 6, 4, 4, 'U'); P.ell(28, by + 6, 4, 4, 'U'); P.hline(2, 8, by + 10, 'u'); P.hline(25, 31, by + 10, 'u'); }
    P.ell(16, by, 14, 8, 'U'); P.ell(18, by + 3, 9, 4.5, 'T');
    for (const [x, y] of [[7, by - 4], [11, by - 6], [15, by - 3], [9, by], [5, by + 1], [13, by - 1], [22, by - 6]]) { P.px(x, y, 'u'); P.px(x + 1, y + 1, 'u'); }
    P.ell(19, by - 6, 3.2, 3.2, 'U'); P.ell(27, by - 5, 3, 3, 'U');
    P.ell(19.5, by - 6.5, 2, 2, 'Y'); P.ell(27.5, by - 5.5, 1.8, 1.8, 'Y'); P.rect(20, by - 7, 1, 2, 'E'); P.rect(28, by - 6, 1, 2, 'E'); P.px(19, by - 7, 'e');
    P.line(18, by + 1, 30, by - 1, 'u'); P.hline(19, 29, by + 1, 'Q'); P.px(31, by - 2, 'u');
    P.ell(13, by + 6, 2.4, 2.4, 'U'); P.ell(23, by + 6, 2.4, 2.4, 'U'); P.hline(11, 15, by + 8, 'u'); P.hline(21, 25, by + 8, 'u');
    return P.rows();
  }

  function tri(P, ax, ay, bx, by, cx, cy, col) { // 세모 칠하기 (귀)
    const x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), y0 = Math.min(ay, by, cy), y1 = Math.max(ay, by, cy);
    const s = (px, py, qx, qy, rx, ry) => (px - rx) * (qy - ry) - (qx - rx) * (py - ry);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d1 = s(x + 0.5, y + 0.5, ax, ay, bx, by), d2 = s(x + 0.5, y + 0.5, bx, by, cx, cy), d3 = s(x + 0.5, y + 0.5, cx, cy, ax, ay);
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) P.px(x, y, col);
    }
  }
  function fox() { // 구미호 몸: 흰 털, 금빛 등, 붉은 눈매 무늬, 목에 붉은 끈과 방울. 꼬리는 따로 (FOX_HIP에 붙음)
    const P = grid(78, 46);
    // 뒷다리: 굵은 허벅지에서 뒤로 꺾인 정강이
    P.ell(17, 27, 9, 9.5, 'W'); P.line(13, 34, 10, 40, 'w', 3); P.line(10, 40, 12, 43, 'Y', 3);
    P.ell(30, 25, 20, 7.5, 'W'); P.ell(31, 30, 12, 2.6, 'w'); // 몸통, 들어간 배
    P.line(20, 34, 17, 40, 'W', 3); P.line(17, 40, 19, 43, 'Y', 3); P.px(17, 37, 'w');
    P.line(47, 32, 46, 41, 'w', 3); P.line(46, 42, 48, 43, 'Y', 3);
    P.ell(48, 22, 8.5, 9.5, 'W'); // 가슴 털
    for (const [x, y] of [[43, 30], [46, 31], [49, 31], [52, 30], [42, 28]]) { P.px(x, y, 'W'); P.px(x, y + 1, 'W'); P.px(x + 1, y + 2, 'w'); }
    P.line(53, 31, 54, 41, 'W', 3); P.vline(55, 33, 40, 'w'); P.line(54, 42, 56, 43, 'Y', 3);
    P.ell(56, 14, 6, 8.5, 'W'); // 목
    P.ell(62, 9, 8, 6.6, 'W'); // 머리
    P.ell(57, 13, 3, 3, 'W'); P.px(55, 16, 'W'); P.px(54, 17, 'W'); // 볼털
    for (let x = 66; x <= 75; x++) P.vline(x, Math.round(7.5 + (x - 66) * 0.32), Math.round(14 - (x - 66) * 0.42), 'W');
    P.rect(75, 10, 2, 2, 'E'); P.hline(67, 74, 13, 'w'); P.px(73, 12, 'w');
    tri(P, 54, 6, 61, 3, 55, -1, 'W'); tri(P, 60, 3, 67, 4, 64, -1, 'W');
    tri(P, 56, 4, 59, 3, 56, 0, 'P'); tri(P, 62, 3, 65, 3, 64, 0, 'P');
    P.rect(66, 7, 3, 2, 'E'); P.px(67, 7, 'Y'); P.px(68, 6, 'E');
    P.line(64, 6, 71, 4, 'R'); P.line(68, 9, 72, 8, 'R'); P.line(60, 11, 64, 10, 'R'); P.ell(61, 3.5, 0.9, 1.6, 'R');
    P.hline(12, 42, 18, 'T'); P.hline(15, 40, 19, 'T'); P.hline(10, 24, 20, 'T'); // 금빛 등줄기
    P.line(22, 23, 27, 21, 'Y'); P.line(27, 21, 31, 23, 'Y'); P.line(33, 26, 38, 24, 'Y'); // 옆구리 불꽃 무늬
    for (const [x, y] of [[24, 27], [31, 28], [37, 27], [14, 25], [41, 25]]) P.line(x, y, x + 2, y - 1, 'w');
    P.line(52, 17, 59, 21, 'R', 2); P.ell(57, 23.5, 1.6, 1.6, 'Y'); P.px(57, 24, 'y');
    return P.rows();
  }
  function foxTail() { // 꼬리 하나: 끝은 뾰족한 흰 털, 가운데가 가장 굵고 밑동은 금빛. 아래 가운데가 몸에 붙는 곳
    const P = grid(24, 40);
    for (let y = 0; y < 40; y++) {
      const k = y / 39, cx = 12 + Math.sin(k * Math.PI * 1.1) * 4 - 2, hw = k < 0.3 ? 1 + k / 0.3 * 8 : 9 - (k - 0.3) / 0.7 * 6.5;
      P.hline(Math.round(cx - hw), Math.round(cx + hw), y, k < 0.27 ? 'W' : k < 0.66 ? 'T' : 'Y');
    }
    for (let y = 3; y < 37; y += 3) { const k = y / 39, cx = 12 + Math.sin(k * Math.PI * 1.1) * 4 - 2; P.line(cx - 2, y, cx + 1, y + 2, k < 0.27 ? 'w' : 'y'); }
    P.px(10, 0, 'W'); P.px(11, -1, 'W');
    return P.rows();
  }
  const BEAD = ['..FFF..', '.FIIIF.', 'FIIeIIF', 'FIIIIIF', 'FIIIIIF', '.FIIIF.', '..FFF..'];

  // ---- 바꿔 끼우기 ----
  const PAL2 = Object.assign({}, ART.PAL, CP);
  const mk = rows => ART.build(rows, true, PAL2);
  const set = o => ({ idle: mk(person(o, 'idle')), walk: mk(person(o, 'walk')), act: mk(person(o, 'act')) });
  ART.SPR.pojol = set(POJ); ART.SPR.mudang = set(MUD); ART.SPR.seonbi = set(SEO);
  ART.SPR.wisp = { idle: mk(wisp('idle')), idle2: mk(wisp('idle2')), float: 3 };
  ART.SPR.water = { idle: mk(water('idle')), act: mk(water('act')), float: 2 };
  ART.SPR.jang = { idle: mk(jang('idle')), act: mk(jang('act')) };
  ART.SPR.club = { idle: mk(club('idle')), act: mk(club('act')) };
  ART.SPR.toad = { idle: mk(toad('idle')), act: mk(toad('act')) };
  ART.SPR.fox = { idle: mk(fox()) };
  ART.TAIL = mk(foxTail());
  ART.BEAD = ART.build(BEAD, true, PAL2);
  ART.FOX_HIP = [11, 23]; // 몸 그림에서 꼬리가 붙는 칸
  ART.FOX_NOSE = [80, 8]; // 여우구슬이 뜨는 칸
  const HC = {};
  ART.hunter = colors => { // 장비 색으로 사냥꾼을 다시 굽는다 (색 조합마다 한 번)
    const key = JSON.stringify(colors); if (HC[key]) return HC[key];
    const pal = Object.assign({}, PAL2, colors), b = rows => ART.build(rows, true, pal);
    return HC[key] = { idle: b(person(HUN, 'idle')), walk: b(person(HUN, 'walk')), act: b(person(HUN, 'act')) };
  };
})();
