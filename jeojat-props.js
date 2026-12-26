// PROTOTYPE - NOT FOR PRODUCTION
// 저잣거리의 소품을 이름으로 꺼내는 곳 (JEOJAT-LOOK-001). 소품 그림은 jeojat-goods.js에 있고, 여기서는 법당 문만 그린다. 점 하나가 화면 2칸이고, 발밑은 맨 아랫줄 가운데다.
//   JPROP.get(이름, 종류)   그림 판. 한 번 그린 것은 다시 쓴다
window.JPROP = (() => {
  const H = TOWN_ART.H, cl = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (a, b) => ((a % b) + b) % b;
  const W = ['#2c1a12', '#4a2e1e', '#6e472c', '#94643e', '#bb8858', '#d8ac78'], ST = ['#4a4644', '#6c6762', '#8b857c', '#a8a196', '#c4bdb0', '#dcd6c8'], TILE = ['#171a26', '#262b3a', '#363d50', '#4a5369', '#657088', '#8a96ac', '#b4bfce'], RED = ['#3a100e', '#6a1c18', '#98302a', '#c04a3a', '#dc7058', '#ee9a7c'];
  const mk = (w, h, fn, line = true) => { const p = PIXART(w, h, line ? 1 : 0); fn(p.f); return p.done(line); };
  // 법당 문: 붉은 기둥, 단청, 기와 지붕. 닫혀 있으면 쇠못 박은 붉은 문짝 (부적은 게임이 붙인다)
  const temple = open => mk(106, 92, f => { const x0 = 14, x1 = 92, y = 36, door = (a, b) => { f(RED[1], a, y, b - a, 52); for (let x = a; x < b; x++) f(mod(x - a, 6) === 0 ? RED[0] : mod(x - a, 6) === 1 ? RED[3] : RED[2], x, y + 1, 1, 50); for (const k of [5, 44]) { f('#7a5a20', a, y + k, b - a, 4); f('#e0b048', a, y + k, b - a, 1); } for (const j of [14, 24, 34]) for (let x = a + 4; x < b - 3; x += 7) { f('#7a5a20', x, y + j + 1, 3, 2); f('#f0c860', x, y + j, 2, 2); } };
    f('#1c100e', x0, 28, x1 - x0, 8); if (open) { door(x0 + 4, x0 + 17); door(x1 - 17, x1 - 4); } else { door(x0 + 4, 53); door(53, x1 - 4); f('#1c100e', 52, y, 2, 52); }
    f(ST[1], x0 + 2, 88, x1 - x0 - 4, 4); f(ST[4], x0 + 2, 88, x1 - x0 - 4, 1);
    for (const x of [x0 - 3, x1 - 5]) { f(RED[1], x, 26, 8, 64); f(RED[3], x, 26, 6, 64); f(RED[4], x + 1, 26, 2, 64); f(ST[1], x - 2, 86, 12, 6); f(ST[4], x - 2, 86, 11, 2); }
    for (let x = 8; x < 98; x++) { const u = mod(x - 8, 18); f(u < 3 ? '#c8402f' : u < 5 ? '#f4ead0' : u < 7 ? '#e8a83c' : u > 14 ? '#3a62b0' : '#2f7a5e', x, 27, 1, 6); } f('#6cb08a', 8, 27, 90, 1); f('#17322a', 8, 33, 90, 1); for (let x = 9; x < 94; x += 9) { f('#2f7a5e', x, 22, 6, 5); f('#e8a83c', x + 1, 23, 4, 1); f('#c8402f', x + 2, 24, 2, 2); }
    for (let x = 0; x < 106; x++) { const d = Math.abs(x + 0.5 - 53) / 53, a = Math.round(4 - 3 * Math.min(1, d / 0.72) ** 3) + (d > 0.76 ? Math.round((d - 0.76) * 62) : 0), b = 23 - Math.round(6 * d ** 3); f('#1a1018', x, b, 1, 2); for (let y = a; y < b; y++) { const u = mod(x - 53 + 2, 6), k = (y - a) / (b - a); f(y < a + 1 ? TILE[6] : y < a + 3 ? TILE[3] : y < a + 5 ? '#e4ddcc' : y === a + 5 ? TILE[0] : y > b - 3 ? (u < 4 ? (u === 0 || u === 3 ? TILE[3] : TILE[6]) : TILE[2]) : TILE[cl(Math.floor((u < 1 ? 3 : u < 2 ? 5 : u < 3 ? 4 : u < 4 ? 2 : 0.6) - k * 0.9), 0, 6)], x, y); } } });
  const memo = {}, NAME = { jars1: '장독 작은 것', jars2: '장독 중간', jars3: '장독대', wood: '장작더미', trough: '여물통', altar: '제상', candles: '촛불', sotdae: '솟대', books: '책 말리기', bench: '평상', table: '주막 상', drum: '북', spears: '창 꽂이', bundles: '짐 보따리', crates: '나무 상자', charcoal: '숯 더미', anvil: '모루', tub: '담금질 물통', pepper: '고추 말리기', horse: '말', haystack: '건초 더미', cart: '수레', veg: '텃밭', flowers: '꽃밭', hen: '흰 닭', hen2: '갈색 닭', line: '빨랫줄', pagoda: '석탑', lantern: '석등', board: '게시판', well: '우물', rock: '바위', cave: '도깨비 굴 입구' }, STALL = ['장터 천막', '장터 천막 파란', '장터 천막 초록', '장터 천막 노란'],
    MAKE = { temple, stall: v => JGOODS[STALL[v]]() }, get = (k, v = 0) => { const key = k + ':' + v; return memo[key] || (memo[key] = NAME[k] ? JGOODS[NAME[k]]() : MAKE[k](v)); };
  return { get };
})();
