// PROTOTYPE - NOT FOR PRODUCTION
// 보스 방 (BOSS-ROOM-001, 대표님 "C안으로" 2026-12-28): 보스 터를 지도 끝 너머의 따로 떨어진 큰 방으로 옮긴다. 첫 방은 역신의 검은 바위 터(소금나루).
// 옛 자리에는 문이 난 바위와 문 앞 마당(터 어귀)만 남는다. 문 앞에 서면 들어갈지와 난이도를 고르는 창이 뜨고(boss-tier.js), 고르면 방 안으로 옮겨진다.
// 이기거나 포기하면 문 앞, 쓰러지면 마을에서 깨어나는 것은 BOSS-GATE-001 그대로다. 보스 수치는 건드리지 않는다.
// 지역이 적는 것 (region.ROOM):
//   zone 방의 구역 이름(BOSSX[보스].zone과 같다) · gate 문 바로 앞 칸의 구역 이름 · landW 걸어 다니는 땅의 폭(그 너머가 방)
//   out [x0, y0, x1, y1] 방에서 화면에 보일 수 있는 범위 · lair 바닥과 둘레 벽 한 칸(REGION.LAIR) · in 들어서는 자리 · front 문 앞 자리 · door 문 그림의 발밑 · art 문 그림 이름(-closed, -open)
//   decor [[그림, 칸x, 칸y, 뒤가 비치지 않나]] 방 안의 꾸밈. 그림은 boss-room-data.js (samples/boss-rooms-01/pixel.py가 만든다), 꺼내는 것은 MAPART.get
// index.html이 부르는 것: BROOM.carve(지역의 build) · bossZone · x1 · view · eject · off · sprites, boss-tier.js가 부르는 것: BROOM.into
window.BROOM = (() => {
  Object.assign(window.MAP_PARTS_DATA = window.MAP_PARTS_DATA || {}, window.BOSS_ROOM_DATA || {});
  // 방이 여럿인 지역(저잣거리)은 REGION.ROOMS에 모두 적는다. 방들은 모두 같은 landW 너머에 서로 화면이 겹치지 않게 놓인다
  const rooms = () => REGION.ROOMS || (REGION.ROOM ? [REGION.ROOM] : []), room = () => rooms()[0] || null, spr = n => window.MAPART && MAPART.get(n);
  const inOut = (M, tx, ty) => tx >= M.out[0] && tx <= M.out[2] + 1 && ty >= M.out[1] && ty <= M.out[3] + 1;
  /** 그 자리(픽셀)의 방. 방 밖이면 null */
  const here = (x, y) => { const L = rooms(); if (!L.length || x < L[0].landW * TS) return null; return L.find(M => inOut(M, x / TS, y / TS)) || L[0]; };
  const byZone = z => rooms().find(M => M.zone === z) || null;
  /** 칸 지도에 방을 판다: 땅 너머는 모두 바위, 바닥은 모서리가 둥근 네모. edge(x, y)가 돌려주는 칸이 있으면 벽 대신 그것을 놓는다 */
  function carve(set, M, H, T, edge) {
    const L = M.lair, cx = (L.x0 + L.x1) / 2, cy = (L.y0 + L.y1) / 2, hw = (L.x1 - L.x0) / 2 - 0.4, hh = (L.y1 - L.y0) / 2 - 0.4;
    if (!M.multi) for (let y = 0; y < H; y++) for (let x = M.landW; x < M.out[2] + 1; x++) set(x, y, T.ROCK); // 방이 여럿이면 지역이 먼저 한 번에 채운다
    for (let y = M.out[1]; y <= M.out[3]; y++) for (let x = M.out[0]; x <= M.out[2]; x++) {
      const dx = (x - cx) / hw, dy = (y - cy) / hh, e = edge && edge(x, y); if (dx ** 8 + dy ** 8 < 1) set(x, y, M.floor == null ? T.DIRT : M.floor); else if (e != null) set(x, y, e);
    }
  }
  /** 그 자리(픽셀)가 방 안인가 */
  const inside = (x, y) => { const M = room(); return !!M && x >= M.landW * TS; };
  /** 문 앞 칸의 구역 이름인가 (지도에 이름을 따로 적지 않는다) */
  const isGate = z => rooms().some(M => M.gate === z);
  /** 걸어 다니는 땅의 동쪽 끝 칸: 방이 화면에 걸리지 않게 한다 */
  const x1 = () => { const M = room(); return M ? M.landW - 1 : X1; };
  /** 방 안에 있으면 화면이 벗어나지 못할 범위 [x0, y0, x1, y1] (픽셀) */
  const view = p => { const M = here(p.x, p.y); return M ? [M.out[0] * TS, M.out[1] * TS, M.out[2] * TS, M.out[3] * TS] : null; };
  /** 문 앞 칸에 서면 방의 보스를 만난 것으로 친다. 방 안에 서 있는 것만으로는 싸움이 열리지 않는다 */
  const bossZone = z => { for (const M of rooms()) { if (z === M.gate) return M.zone; if (z === M.zone) return null; } return z; };
  /** 지도에서 따로 보이는 구역인가 (바깥과 이어지지 않는다) */
  const off = z => !!byZone(z);
  const place = (p, at) => { p.x = at[0] * TS; p.y = at[1] * TS; state.allies.forEach((a, i) => { a.x = p.x - 40 + i * 30; a.y = p.y + 20; a.target = null; }); };
  /** 싸움이 시작되기 바로 전: 그 보스의 방으로 옮긴다 */
  function into(zone) { const M = byZone(zone), p = state.p; if (!M || inside(p.x, p.y)) return; place(p, M.in); state.gateFade = tune.gate_fade; }
  /** 싸움이 없는데 방 안에 서 있으면 문 앞으로 내보낸다 (문으로 들어가지 않은 싸움이 끝났을 때) */
  function eject() { const p = state.p, M = here(p.x, p.y); if (!M || state.raid || p.dead) return false; place(p, M.front); state.gateFade = tune.gate_fade; return true; }
  // 방 바닥의 결 (ROOM.look에 이름을 적은 방만 칠한다. 지역의 paint가 바닥을 이미 칠하는 방은 적지 않는다)
  //   c 바탕 네 색 · hi 밝은 점 · lo 어두운 점 · kind: slab 넓적한 돌판 · cave 굴 바닥 · snow 눈 · cloud 구름 · earth 다진 흙 · ring 가운데 둥근 띠의 색(없으면 안 그림) · bit 드문드문 놓이는 것의 색
  const LOOK = {
    ogong: { kind: 'cave', c: ['#6a5a48', '#705f4b', '#65553f', '#6e5c4e'], hi: '#84725a', lo: '#4e4234', ring: '#57493a', bit: '#b8a888' },
    bulgae: { kind: 'snow', c: ['#dfe6ee', '#d6dee8', '#e6ecf2', '#d0d9e4'], hi: '#f6f9fc', lo: '#b4c2d2', ring: '#8a8088', bit: '#5a4a48' },
    geumdwaeji: { kind: 'cave', c: ['#5c4a38', '#63503a', '#574634', '#5f4c3e'], hi: '#7a6648', lo: '#40342a', ring: '#8a6a2c', bit: '#e8c050' },
    keunbaem: { kind: 'cave', c: ['#3a3a40', '#40404a', '#35363c', '#3c3c46'], hi: '#55565e', lo: '#26262c', ring: '#2c3a30', bit: '#5a8a4a' },
    jigwi: { kind: 'slab', c: ['#6e675f', '#756d63', '#69625c', '#716a66'], hi: '#8a8278', lo: '#3c3632', ring: '#3a3230', bit: '#d8703a' },
    geogu: { kind: 'cloud', c: ['#e4e9f2', '#dce3ee', '#eaeef6', '#d6deeb'], hi: '#ffffff', lo: '#b8c6dc', ring: '#a8b8d6', bit: '#f4e8a8' },
    dongbang: { kind: 'slab', c: ['#4c4854', '#524e5a', '#48444e', '#4e4a58'], hi: '#666272', lo: '#2a2830', ring: '#6a3038', bit: '#c83a44' },
    fox: { kind: 'slab', c: ['#7c7868', '#84806e', '#767262', '#807a6c'], hi: '#989482', lo: '#4a4840', ring: '#5a6a58', bit: '#6a8a4a' },
    bul: { kind: 'earth', c: ['#6a5644', '#705a46', '#64503e', '#6c5848'], hi: '#84705a', lo: '#3e3028', ring: '#3a2e2a', bit: '#2a2422' },
    imugi: { kind: 'cave', c: ['#566260', '#5c6866', '#505c5a', '#58645e'], hi: '#74827e', lo: '#36403e', ring: '#3e5a66', bit: '#4a7a4a' },
    sangun: { kind: 'snow', c: ['#e2e8ee', '#d9e0e8', '#e8edf2', '#d2dae4'], hi: '#f8fafc', lo: '#b6c2d0', ring: '#98a2ae', bit: '#6a6258' },
  };
  /** 방 바닥을 칠한다 (index.html이 지역의 paint 다음에 부른다). f(색, x, y, w, h)는 낮은 해상도 바닥에 네모를 그린다 */
  function paint(f, LP, hash, at) {
    for (const M of rooms()) paint1(M, f, LP, hash, at); }
  function paint1(M, f, LP, hash, at) {
    const K = LOOK[M.look]; if (!K) return; const L = M.lair, cx = (L.x0 + L.x1 + 1) / 2, cy = (L.y0 + L.y1 + 1) / 2;
    for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
      if (at(x + OX, y + OY) !== 2) continue; const X = (x + OX) * LP, Y = (y + OY) * LP, h = hash(x * 3 + 1, y * 5 + 2), d = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.25);
      const i0 = Math.floor(hash((x + (y >> 2)) >> 1, (y + (x >> 3)) >> 1) * 4); f(K.c[i0], X, Y, LP, LP); // 두 칸쯤씩 뭉친 얼룩, 가장자리는 이웃 색이 번진다
      for (let k = 0; k < 3; k++) f(K.c[(i0 + 1 + k) % 4], X + Math.floor(hash(x * 5 + k, y) * 11), Y + Math.floor(hash(x, y * 5 + k) * 12), 4 + k * 2, 3);
      for (let k = 0; k < 5; k++) { const a = Math.floor(hash(x * 7 + k, y * 3) * 13), b = Math.floor(hash(x, y * 7 + k * 5) * 14); f(k % 2 ? K.hi : K.lo, X + a, Y + b, 2 + k % 2, 1); }
      if (K.kind === 'slab') { const bx = x >> 1, by = (y + (bx % 2)) >> 1, right = ((x + 1) >> 1) !== bx, down = ((y + 1 + (bx % 2)) >> 1) !== by;
        if (right && hash(bx, by + 40) < 0.85) { f(K.lo, X + 15, Y, 1, LP); f(K.hi, X + 14, Y + 1, 1, LP - 3); } if (down && hash(bx + 40, by) < 0.85) { f(K.lo, X, Y + 15, LP, 1); f(K.hi, X + 1, Y + 14, LP - 3, 1); }
        if (h < 0.05) { f(K.lo, X + 3, Y + 4, 1, 6); f(K.lo, X + 4, Y + 9, 4, 1); f(K.lo, X + 8, Y + 10, 1, 4); } }                                   // 금 간 판
      else if (K.kind === 'cave') { if (h < 0.16) { f(K.lo, X + 2, Y + 6, 9, 1); f(K.lo, X + 10, Y + 7, 4, 1); f(K.hi, X + 3, Y + 7, 6, 1); }          // 바닥의 금
        else if (h > 0.8) { f(K.lo, X + 5, Y + 9, 5, 3); f(K.hi, X + 5, Y + 8, 4, 2); f(K.hi, X + 11, Y + 4, 2, 1); } }                                // 자갈
      else if (K.kind === 'snow') { if (h < 0.14) { f(K.lo, X + 2, Y + 9, 12, 2); f(K.hi, X + 3, Y + 7, 9, 2); }                                         // 눈 둔덕
        else if (h > 0.9) { f('#a8c4dc', X + 3, Y + 5, 9, 5); f('#c8dcec', X + 4, Y + 6, 6, 1); f('#8eb0cc', X + 5, Y + 9, 6, 1); } }                    // 언 자리
      else if (K.kind === 'cloud') { if (h < 0.3) { f(K.hi, X + 2, Y + 3, 10, 4); f(K.hi, X + 4, Y + 2, 6, 1); f(K.lo, X + 3, Y + 7, 9, 1); } else if (h > 0.8) { f(K.lo, X + 1, Y + 10, 13, 2); f(K.hi, X + 2, Y + 9, 8, 1); } }
      else if (K.kind === 'earth') { if (h < 0.12) { f(K.lo, X + 3, Y + 5, 9, 6); f('#201a18', X + 5, Y + 7, 5, 2); } else if (h > 0.85) { f(K.hi, X + 2, Y + 11, 11, 1); f(K.lo, X + 2, Y + 12, 11, 1); } } // 쇠똥, 수레 자국
      if (h > 0.965) { f(K.bit, X + 6, Y + 6, 3, 2); f(K.bit, X + 7, Y + 5, 1, 1); }
      if (K.ring) { // 가운데: 오래 밟아 닳은 둥근 띠와 그 안의 한 겹
        if (Math.abs(d - 7.2) < 1.1 || Math.abs(d - 3.4) < 1.1) { for (let b = 0; b < LP; b += 2) for (let a = 0; a < LP; a += 2) { const dd = Math.hypot(x + a / LP - cx, (y + b / LP - cy) * 1.25), k = hash(x * LP + a, y * LP + b);
          if (Math.abs(dd - 7.2) < 0.2 && k < 0.86) f(k < 0.2 ? K.lo : K.ring, X + a, Y + b, 2, 2); else if (Math.abs(dd - 3.4) < 0.11 && k < 0.7) f(K.ring, X + a, Y + b, 2, 2); } }
        else if (d < 7.2 && d > 3.7 && hash(x * 5, y * 11) < 0.1) { f(K.ring, X + 4, Y + 3, 8, 1); f(K.ring, X + 7, Y + 4, 1, 8); }
      }
    }
  }
  /** 문과 방 안의 꾸밈을 그리기 목록에 더한다 */
  function sprites(L, t, near) {
    const p = state.p, In = here(p.x, p.y);
    if (!In) { // 터 어귀의 문들: 그 보스를 만날 수 있게 되면 열린다
      for (const M of rooms()) { const x = M.door[0] * TS, y = M.door[1] * TS; if (!near(x, y)) continue; const open = !!bossHere(M.gate), s = spr(M.art + (open ? '-open' : '-closed')) || spr(M.art + '-closed'), G = M.glow || [120, 200, 150];
        L.push({ y: y + 4, d: () => { if (s) MAPART.put(s, x, y, null, s.w * 1.9); else { ctx.fillStyle = INK; ctx.fillRect(x - 54, y - 114, 108, 114); ctx.fillStyle = open ? '#16303a' : '#4a3a2c'; ctx.fillRect(x - 48, y - 108, 96, 108); }
          if (open) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28 + 0.08 * Math.sin(t * 2.2); ctx.drawImage(glowSpr(G[0], G[1], G[2]), x - 110, y - 150, 220, 190); ctx.restore(); } } }); }
      return;
    }
    for (const [n, tx, ty, solid] of In.decor || []) { const s = spr(n), x = tx * TS, y = ty * TS; if (!s || !near(x, y)) continue; const w = s.w * MAPART.S, h = s.h * MAPART.S;
      L.push({ y, box: solid || h < 60 ? null : [x - w * 0.4, x + w * 0.4, y - h, y - 10], d: a => MAPART.put(s, x, y, solid ? null : a, s.w * 1.6) }); }
  }
  // 싸움을 시작하는 함수를 바로 부른 때(점검, 문 없이 여는 싸움)에도 방 안에서 싸운다
  for (const k in window.BOSSX || {}) { const B = window.BOSSX[k], go = B.start; if (go) B.start = function () { into(B.zone); return go.apply(this, arguments); }; }
  /** 보스 장치를 새 그림으로 그린다 (그림만 바꾼다, 자리와 작동은 그대로). on이면 '-on', 아니면 '-off' 그림. 켜진 그림이 아직 없으면 꺼진 그림에 빛을 얹는다. 그림이 없으면 false를 돌려주어 옛 그림을 그리게 한다 */
  function dev(name, on, x, y, o = {}) { const want = spr(name + (on ? '-on' : '-off')), s = want || spr(name + '-off'); if (!s) return false;
    MAPART.put(s, x, y, o.a == null ? null : o.a, o.sh === 0 ? 0 : s.w * 1.6);
    if (on && !want && o.glow !== false && typeof glowSpr === 'function') { const G = o.glow || [255, 220, 140], r = s.w * MAPART.S; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(glowSpr(G[0], G[1], G[2]), x - r, y - s.h * MAPART.S * 0.6 - r, r * 2, r * 2); ctx.restore(); }
    return true; }
  return { ...window.BROOM_PLAN, room, rooms, here, isGate, carve, inside, x1, view, bossZone, off, into, eject, sprites, spr, dev, paint };
})();
