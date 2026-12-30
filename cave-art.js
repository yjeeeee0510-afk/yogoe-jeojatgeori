// PROTOTYPE - NOT FOR PRODUCTION
// 도깨비 굴 새 그림 (CAVE-ART-001): 이번 주 굴과 끝없는 굴이 함께 쓰는 방 셋에 뒷벽·옆 벽·소품을 놓고, 바닥에 금·자갈·물웅덩이를 더한다.
// 그림만 더한다. 방의 모양, 요괴가 나오는 자리, 부딪힘은 건드리지 않는다 (소품은 모두 지나다닐 수 있다).
// 그림은 cave-art-data.js (samples/cave-art-01/pixel.py가 만든다), 꺼내는 것은 MAPART.get. 끄려면 window.CAVE_ART_OFF = true.
// index.html이 부르는 것: CAVEART.paint(바닥을 구울 때) · CAVEART.sprites(그리기 목록을 모을 때)
window.CAVEART = (() => {
  Object.assign(window.MAP_PARTS_DATA = window.MAP_PARTS_DATA || {}, window.CAVE_ART_DATA || {});
  const on = () => !window.CAVE_ART_OFF && !window.MAP_PARTS_OFF && !!window.CAVE_ART_DATA;
  const CX = 146; // 방의 가운데 (칸)
  // [그림, 칸x, 칸y, 뒤가 비치지 않나(벽), 빛 [r, g, b, 높이 비율]]. 방은 아래(0)에서 위(2)로. 가운데는 싸우는 자리라 비워 둔다
  const BLUE = [70, 170, 255];
  const DECOR = [
    // 가장 안쪽 방 (끝없는 굴이 쓰는 방): 뒷벽에 아래로 내려가는 도깨비 얼굴
    ['cave-back-c', CX, 7.7, 1, BLUE], ['cave-brazier', 139.6, 10.6, 0, BLUE], ['cave-brazier', 152.4, 10.6, 0, BLUE],
    ['cave-stalagmites', 138.2, 13.2], ['cave-crystal', 153.9, 13.6, 0, BLUE], ['cave-clubs', 137.9, 16.4], ['cave-chest', 154.0, 16.8],
    ['cave-mushrooms', 139.4, 19.6, 0, BLUE], ['cave-bones', 152.6, 19.9], ['cave-rubble', 141.9, 21.9], ['cave-stalagmites', 150.3, 22.1],
    // 둘째 방: 도깨비 잔치 자리
    ['cave-back-b', 140.1, 30.6, 1, BLUE], ['cave-wall-b', 151.4, 30.2, 1, BLUE],
    ['cave-drum', 138.2, 34.2], ['cave-jars', 153.9, 34.0], ['cave-cauldron', 137.9, 37.4], ['cave-mask', 154.1, 37.6],
    ['cave-mushrooms', 140.2, 40.6, 0, BLUE], ['cave-stalagmites', 151.8, 40.8], ['cave-bones', 142.6, 42.6],
    // 첫 방: 방망이와 술독을 쌓아 둔 어귀
    ['cave-wall-a', 140.6, 50.4, 1, BLUE], ['cave-back-a', 151.9, 50.8, 1, BLUE],
    ['cave-mask', 138.1, 54.4], ['cave-clubs', 153.9, 54.2], ['cave-broom', 138.0, 57.6], ['cave-crystal', 154.0, 57.8, 0, BLUE],
    ['cave-stalagmites', 140.3, 60.7], ['cave-jars', 151.7, 60.8], ['cave-rubble', 149.6, 62.7],
  ];
  /** 굴 바닥에 금·자갈·물웅덩이를 더한다 (index.html이 바닥을 구울 때 부른다). f(색, x, y, w, h)는 낮은 해상도 바닥에 네모를 그린다 */
  function paint(f, LP, hash, at) {
    if (!on() || typeof REGIONS === 'undefined' || REGION !== REGIONS.jeojat) return;
    for (let y = 3; y <= 64; y++) for (let x = 136; x <= 155; x++) {
      if (at(x + OX, y + OY) !== 2) continue; const X = (x + OX) * LP, Y = (y + OY) * LP, h = hash(x * 3 + 7, y * 5 + 3);
      if (h < 0.13) { f('#1c1820', X + 2, Y + 6, 9, 1); f('#1c1820', X + 10, Y + 7, 4, 1); f('#5c525e', X + 3, Y + 7, 6, 1); }                                   // 바닥의 금
      else if (h > 0.84 && h < 0.93) { f('#241e28', X + 5, Y + 9, 5, 3); f('#5c525e', X + 5, Y + 8, 4, 2); f('#4e4450', X + 11, Y + 4, 2, 1); }                 // 자갈
      else if (h > 0.982) { f('#1a2236', X + 2, Y + 6, 12, 5); f('#1a2236', X + 4, Y + 5, 8, 7); f('#2c3c5c', X + 4, Y + 7, 7, 2); f('#6a8ab8', X + 5, Y + 7, 3, 1); } // 고인 물
    }
  }
  /** 방 안의 꾸밈을 그리기 목록에 더한다 */
  function sprites(L, t, near) {
    if (!on()) return;
    DECOR.forEach(([n, tx, ty, solid, glow], i) => { const s = MAPART.get(n), x = tx * TS, y = ty * TS; if (!s || !near(x, y)) return; const w = s.w * MAPART.S, h = s.h * MAPART.S;
      L.push({ y, box: solid || h < 60 ? null : [x - w * 0.4, x + w * 0.4, y - h, y - 10], d: a => { MAPART.put(s, x, y, solid ? null : a, solid ? 0 : s.w * 1.6);
        if (glow && typeof glowSpr === 'function') { const r = Math.min(150, Math.max(46, w * 0.5)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (solid ? 0.2 : 0.32) + 0.07 * Math.sin(t * 5 + i); ctx.drawImage(glowSpr(glow[0], glow[1], glow[2]), x - r, y - h * 0.55 - r, r * 2, r * 2); ctx.restore(); } } }); });
  }
  return { on, paint, sprites, DECOR };
})();
