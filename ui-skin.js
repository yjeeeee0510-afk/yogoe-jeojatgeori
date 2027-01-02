// PROTOTYPE - NOT FOR PRODUCTION
// 창과 단추, 기술 단추의 새 그림 (UI-SKIN-001). box()로 그리는 모든 창과 단추, 가방 칸, 화면 아래 기술 단추에 입힌다.
// 처음에는 가방 창에만 입힌 시안이었고, 대표님이 보시고 모든 창으로 넓히기로 했다 (2026-12-30). 글자와 자리, 누르는 범위는 건드리지 않는다.
// 그림은 ui-skin-data.js (samples/ui-skin-01/pixel.py가 만든다). 끄려면 window.UI_SKIN_OFF = true.
// index.html이 부르는 것: UISKIN.box(창 틀·단추) · slot(기술 단추 칸) · skill(기술 그림) · wrap(창 하나를 그리는 동안만 켠다), mat-window.js가 부르는 것: UISKIN.cell(가방 칸)
window.UISKIN = (() => {
  const D = window.UI_SKIN_DATA || {}, C = {}; let scope = 1; // 대표님 '추천대로'(2026-12-30): 모든 창에 입힌다. scope를 0으로 두면 wrap으로 감싼 창에만 입힌다
  Object.assign(window.MAP_PARTS_DATA = window.MAP_PARTS_DATA || {}, D);
  const on = () => !window.UI_SKIN_OFF && !!window.UI_SKIN_DATA;
  /** 이름 → { c 그림 판, w, h } (도트 하나가 화면 2픽셀). 자료는 맵 그림과 같은 꼴이라 MAPART.get으로 꺼낸다 */
  function get(n) { return C[n] !== undefined ? C[n] : C[n] = (window.MAPART && D[n] && MAPART.get(n)) || null; }
  /** 아홉 조각으로 늘려 그린다. b: 그림에서 테두리 두께(도트), B: 화면에서 테두리 두께 */
  function nine(n, x, y, w, h, b, B) { const s = get(n); if (!s) return false; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); B = Math.min(B, w >> 1, h >> 1);
    const sx = [0, b, s.w - b], sw = [b, s.w - 2 * b, b], sy = [0, b, s.h - b], sh = [b, s.h - 2 * b, b], dx = [x, x + B, x + w - B], dw = [B, w - 2 * B, B], dy = [y, y + B, y + h - B], dh = [B, h - 2 * B, B];
    ctx.imageSmoothingEnabled = false; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (dw[i] > 0 && dh[j] > 0) ctx.drawImage(s.c, sx[i], sy[j], sw[i], sh[j], dx[i], dy[j], dw[i], dh[j]); return true; }
  const K = { panel: [7, 14], button: [4, 8], slot: [6, 12], cell: [3, 6] }; // [그림 테두리, 화면 테두리]
  /** 창 틀이나 단추. 켜져 있지 않거나 그림이 없으면 false를 돌려주어 옛 그림을 그리게 한다 */
  function box(x, y, w, h, hi, glass) { if (!scope || !on()) return false; const btn = h <= 56, n = btn ? (hi ? 'ui-button-on' : 'ui-button') : 'ui-panel', k = btn ? K.button : w < 160 ? [K.panel[0], 10] : K.panel; if (!get(n)) return false; // 도감 카드처럼 좁은 창은 테를 얇게 해서 안의 그림을 가리지 않게 한다
    ctx.fillStyle = 'rgba(4,4,12,0.45)'; ctx.fillRect(Math.round(x) + 5, Math.round(y) + 7, Math.round(w) - 4, Math.round(h) - 4);
    if (glass) { ctx.save(); ctx.globalAlpha *= 0.9; nine(n, x, y, w, h, k[0], k[1]); ctx.restore(); } else nine(n, x, y, w, h, k[0], k[1]);
    if (!btn) { ctx.fillStyle = 'rgba(40,44,84,0.62)'; ctx.fillRect(Math.round(x) + k[1], Math.round(y) + k[1], Math.round(w) - 2 * k[1], Math.round(h) - 2 * k[1]); } // 받은 그림의 안쪽이 너무 새파래서 옛 창의 남색에 가깝게 누른다
    if (!btn && hi) { ctx.fillStyle = 'rgba(255,216,112,0.16)'; ctx.fillRect(x + k[1], y + k[1], w - 2 * k[1], h - 2 * k[1]); } return true; }
  /** 닫기 단추: 창의 오른쪽 위 모서리(x, y) 안쪽에 작게, 테와 같은 빛깔로 눈에 덜 띄게 그린다 */
  function close(x, y) { if (!scope || !on() || !get('ui-button')) return false; const X = Math.round(x) - 37, Y = Math.round(y) + 15; nine('ui-button', X, Y, 22, 22, K.button[0], 6);
    ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 2; ctx.lineCap = 'square'; ctx.beginPath(); ctx.moveTo(X + 8, Y + 8); ctx.lineTo(X + 14, Y + 14); ctx.moveTo(X + 14, Y + 8); ctx.lineTo(X + 8, Y + 14); ctx.stroke(); return true; }
  /** 이름표: 사람·집·요괴 머리 위의 작은 팻말 (UI-SKIN-003). 글자는 부른 쪽이 그린다 */
  function tag(x, y, w, h) { if (!on() || !get('ui-button')) return false; ctx.save(); ctx.globalAlpha *= 0.9; const ok = nine('ui-button', x - 3, y - 1, w + 6, h + 2, K.button[0], 4); ctx.restore(); return ok; }
  /** 작은 지도의 안쪽 테: 지도 그림 둘레에 가방 칸과 같은 테를 두른다 (UI-SKIN-003) */
  function frame(x, y, w, h) { const s = on() && get('ui-cell'); if (!s) return false; const b = K.cell[0], B = 4; x -= B; y -= B; w += 2 * B; h += 2 * B; ctx.imageSmoothingEnabled = false;
    const sx = [0, b, s.w - b], sw = [b, s.w - 2 * b, b], dx = [x, x + B, x + w - B], dw = [B, w - 2 * B, B], dy = [y, y + B, y + h - B], dh = [B, h - 2 * B, B];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (i !== 1 || j !== 1) ctx.drawImage(s.c, sx[i], sx[j], sw[i], sw[j], dx[i], dy[j], dw[i], dh[j]); return true; }
  /** 화면 아래 기술 단추의 칸 */
  function slot(x, y, w, h) { return on() && nine('ui-slot', x, y, w, h, K.slot[0], K.slot[1]); }
  /** 가방 칸: 얻은 것은 col 빛이 돌고, 고른 것은 금테 */
  function cell(x, y, w, col, lit, sel) { if (!scope || !on() || !nine('ui-cell', x, y, w, w, K.cell[0], K.cell[1])) return false;
    if (lit) { ctx.save(); ctx.globalAlpha *= 0.22; ctx.fillStyle = col; ctx.fillRect(x + 4, y + 4, w - 8, w - 8); ctx.restore(); ctx.fillStyle = col; ctx.fillRect(x + 4, y + 4, w - 8, 3); }
    else { ctx.fillStyle = 'rgba(8,8,20,0.45)'; ctx.fillRect(x + 4, y + 4, w - 8, w - 8); }
    if (sel) { ctx.fillStyle = '#f0c060'; ctx.fillRect(x - 2, y - 2, w + 4, 3); ctx.fillRect(x - 2, y + w - 1, w + 4, 3); ctx.fillRect(x - 2, y - 2, 3, w + 4); ctx.fillRect(x + w - 1, y - 2, 3, w + 4); } return true; }
  // 기술 그림: 단추의 종류(cd)와 지금 걷는 길로 고른다. 봉인부와 약재(cd가 null)는 단계의 빛깔(col)을 입힌다
  const X = { talis: 'ic-fire-talisman', spirit: 'ic-wisp', sword: 'ic-fire-sword' }, CW = { talis: 'ic-wave-talisman', spirit: 'ic-water-ghost', sword: 'ic-wave-sword' }, ART = { talis: 'ic-art-talisman', spirit: 'ic-art-spirit', sword: 'ic-art-sword' };
  // 단계마다 빛깔이 다른 그림: 봉인부는 누런 종이를, 약재는 초록 병 몸통을 그 단계의 빛깔로 바꾼 그림을 만들어 둔다 (밝기는 그대로 살린다)
  const TINT = {};
  function tint(n, col, pick) { const key = n + col; if (TINT[key] !== undefined) return TINT[key]; const s = get(n); if (!s) return TINT[key] = null;
    const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const g = c.getContext('2d'); g.drawImage(s.c, 0, 0); const I = g.getImageData(0, 0, s.w, s.h), a = I.data, T = [1, 3, 5].map(i => parseInt(col.substr(i, 2), 16)); let top = 1;
    const hit = i => pick === 'green' ? a[i + 1] > a[i] + 12 && a[i + 1] > a[i + 2] + 12 : a[i] > 150 && a[i + 1] > 110 && a[i + 2] < a[i + 1] - 40 && a[i] - a[i + 1] < 90;
    for (let i = 0; i < a.length; i += 4) if (a[i + 3] && hit(i)) top = Math.max(top, a[i], a[i + 1]);
    for (let i = 0; i < a.length; i += 4) if (a[i + 3] && hit(i)) { const k = Math.max(a[i], a[i + 1]) / top; for (let j = 0; j < 3; j++) a[i + j] = Math.round(T[j] * k); }
    g.putImageData(I, 0, 0); return TINT[key] = { c, w: s.w, h: s.h }; }
  function skill(cd, wayNow, line, cx, cy, dim, col) { if (!on()) return false; cy += 2;
    if (cd === 'seal' || cd === null) { const s = tint(cd === null ? 'ic-potion' : 'ic-seal', col || (cd === null ? '#7ab050' : '#f0d870'), cd === null ? 'green' : 'yellow'); if (!s) return false; ctx.imageSmoothingEnabled = false; ctx.drawImage(s.c, Math.round(cx - s.w), Math.round(cy - s.h), s.w * 2, s.h * 2); return true; }
    const n = cd === 'slash' ? 'ic-slash' : cd === 'fire' ? X[wayNow] || 'ic-power' : cd === 'wave' ? CW[wayNow] || 'ic-push' : cd === 'seal' ? 'ic-seal' : cd === 'roll' ? 'ic-dash' : cd === 'skill' ? 'ic-ally' : cd === 'art' ? ART[line] || 'ic-art-sword' : cd === 'unite' ? 'ic-unite' : null, s = n && get(n); if (!s) return false;
    ctx.save(); ctx.imageSmoothingEnabled = false; if (dim) { ctx.globalAlpha *= 0.4; ctx.filter = 'grayscale(1)'; } ctx.drawImage(s.c, Math.round(cx - s.w), Math.round(cy - s.h), s.w * 2, s.h * 2); ctx.restore(); return true; }
  /** fn을 그리는 동안만(when()이 참일 때) 창 틀을 새 그림으로 바꾼 함수를 돌려준다 */
  function wrap(fn, when) { return function () { const k = when(); if (k) scope++; try { return fn.apply(this, arguments); } finally { if (k) scope--; } }; }
  /** 휴대폰의 둥근 단추와 이동 막대도 새 창과 같은 빛깔로: 남색 바탕, 붉은 나무 테, 안쪽 금빛 줄. 자리와 크기, 누르는 범위는 그대로 (대표님 "시작하자", 2026-12-30) */
  if (on() && typeof document !== 'undefined') { const st = document.createElement('style'); st.id = 'ui-skin-touch'; st.textContent = '#tc .btn { background-color: rgba(26,30,78,.8); border: 3px solid #8e3f2c; box-shadow: 0 0 0 2px #1a0e12, inset 0 0 0 2px #d8a848, inset 0 0 0 4px rgba(10,12,34,.55), inset 0 -7px 10px rgba(8,10,30,.4); color: #f6ecd0; text-shadow: 0 1px 0 #0a0c1e, 0 0 3px #0a0c1e; font-weight: 700; }\n#tc .btn b { color: #f0d080; font-weight: 400; }\n#tc .btn.gold { background-color: rgba(128,86,20,.9); border-color: #8e3f2c; box-shadow: 0 0 0 2px #1a0e12, inset 0 0 0 2px #ffe08a, inset 0 0 0 4px rgba(60,36,6,.5); }\n#tc .btn.seal { background-color: rgba(96,50,132,.9); border-color: #8e3f2c; }\n#tc .btn.seal2 { background-color: rgba(30,74,146,.9); border-color: #8e3f2c; }\n#tc .btn.seal3 { background-color: rgba(150,40,116,.9); border-color: #8e3f2c; }\n#tc .btn.heal { background-color: rgba(34,96,56,.9); border-color: #8e3f2c; }\n#tc .btn.on { background-color: rgba(98,62,150,.92); box-shadow: 0 0 0 2px #1a0e12, inset 0 0 0 2px #ffe08a, inset 0 0 0 4px rgba(10,12,34,.4); }\n#tc .btn.top { border-radius: 4px; }\n#tc .stick { border: 3px solid rgba(142,63,44,.85); background: rgba(26,30,78,.4); box-shadow: 0 0 0 2px rgba(26,14,18,.7), inset 0 0 0 2px rgba(216,168,72,.7); }\n#tc .knob { background: rgba(216,168,72,.75); border: 2px solid #8e3f2c; box-shadow: 0 0 0 2px rgba(26,14,18,.7); }'; document.head.appendChild(st); }
  return { on, get, nine, box, close, tag, frame, slot, cell, skill, wrap };
})();
