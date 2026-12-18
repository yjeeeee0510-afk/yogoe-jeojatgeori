// PROTOTYPE - NOT FOR PRODUCTION
// Question: 실시간으로 요괴를 약하게 만들어 봉인하고, 봉인한 요괴가 옆에서 같이 싸우는 손맛이 마을→들판→레이드 한 판 동안 계속 재미있는가?
// Date: 2026-12-17
// 도트 그림: 글자 한 칸이 픽셀 하나. '.'은 빈칸. 테두리(K)는 그릴 때 자동으로 둘러진다.
// 인물과 요괴는 모두 오른쪽을 보고 그리며, 왼쪽을 볼 때는 좌우로 뒤집는다.
window.ART = (() => {
  const PAL = {
    K: '#1a1420', H: '#17121c', k: '#4a4456', W: '#f6f1e4', w: '#c9c2b2', S: '#f2c9a0', s: '#c99a72',
    B: '#3d62a8', b: '#26407a', R: '#c8402f', r: '#7e2420', Y: '#e8b84a', y: '#a8782a', G: '#79b04c', g: '#4a7a32',
    N: '#8a5a30', n: '#5a3820', P: '#fff4dc', p: '#dcc49a', C: '#b8f0f0', c: '#4a98c8', O: '#f08a38', L: '#a890e0',
    M: '#9a9aa4', m: '#626270', T: '#6f9a5a', t: '#3f6a3a', E: '#4f7cb0', e: '#8fb8e0',
    A: '#e8e2d0', a: '#b8b0a0', X: '#c8d0d8', U: '#4a9a8a', u: '#2f6a60',
  };

  // ---- 포졸 ----
  const POJOL = [
    '.............w..',
    '............wKw.',
    '............wKw.',
    '.............w..',
    '......R.....RRR.',
    '.....RRR.....N..',
    '....HHHHH....N..',
    '..HHHHHHHHH..N..',
    '....SSSSSs...N..',
    '....SSSHSs...N..',
    '....SSSSSs...N..',
    '.....sSSs....N..',
    '....BBWBBB..SN..',
    '...BBBWBBBBBSN..',
    '...BBBWBBB...N..',
    '...BbBWBbB...N..',
    '...YYYYYYY...N..',
    '...BBBWBBB...N..',
    '...BBb.bBB...N..',
    '....WW.WW....N..',
    '....WW.WW....N..',
    '....ww.ww....N..',
    '....ww.ww....N..',
    '...HHH.HHH...N..',
  ];
  const POJOL_LEGS = ['...WW...WW...N..', '...WW...WW...N..', '..ww.....ww..N..', '..ww.....ww..N..', '.HHH.....HHH.N..'];
  const pojolAct = POJOL.map((r, i) => {
    const body = r.slice(0, 12);
    const shaft = 'SNNNNNNNNNRwww';
    if (i === 13) return body + shaft + 'w';
    if (i === 12 || i === 14) return body.padEnd(12 + shaft.length - 1, '.') + 'w';
    if (i >= 19) return POJOL_LEGS[i - 19].slice(0, 12);
    return body;
  });

  // ---- 무녀 ----
  const MUDANG = [
    '..HH............',
    '.HHHH...........',
    '..HHHHH.........',
    '.YHHHHHH........',
    '..HSSSSS........',
    '..HSSSHS........',
    '..HSSSSs........',
    '...sSSS.........',
    '...GGGGG..YY....',
    'Y.GGGWGGGYYYY...',
    'YGGGGWGGGGYYYY..',
    'Y.GGGWGGG..YY...',
    '..YYYYYYY.......',
    '..WWWWWWW.......',
    '.WWWWWWWWW......',
    '.WWWWwWWWW......',
    'WWWWWwWWWWW.....',
    'WWWWWwWWWWW.....',
    'GGGGGGGGGGG.....',
    'YYYYYYYYYYY.....',
    '.HH.....HH......',
  ];
  const mudangAct = [
    '..HH............',
    '.HHHH......YY...',
    '..HHHHH...YYYY..',
    '.YHHHHHH.YYYYY..',
    '..HSSSSS..YYY...',
    '..HSSSHS..G.....',
    '..HSSSSs.GG.....',
    '...sSSS.GG......',
    '...GGGGGGG......',
    'Y.GGGWGGG.......',
    'YGGGGWGGG.......',
    'Y.GGGWGGG.......',
    ...MUDANG.slice(12),
  ];
  const mudangWalk = [...MUDANG.slice(0, 20), '..HH...HH.......'];

  // ---- 선비 ----
  const SEONBI = [
    '.....HHH........',
    '.....HHH........',
    '.....HHH........',
    '..kkkkkkkkk.....',
    '....SSSSS.......',
    '....SSSHS.......',
    '....SSSSs.......',
    '....ksSS......YY',
    '...WWWWWW.....Yr',
    '..WWWWwWWWWWW.YY',
    '..WWWWwWWWWWWSYr',
    '..WWWWwWW.....YY',
    '..BBBBBBBB......',
    '..WWWWwWW.B.....',
    '..WWWWwWW.B.....',
    '..WWWWwWWW......',
    '.WWWWWwWWW......',
    '.WWWWWwWWW......',
    '.WWWWWwWWW......',
    '.WWWWWWWWW......',
    '..HH...HH.......',
  ];
  const seonbiAct = [
    ...SEONBI.slice(0, 4),
    '....SSSSS.....YY',
    '....SSSHS....WYr',
    '....SSSSs...WWYY',
    '....ksSS...WWWYr',
    '...WWWWWWWWWW...',
    '..WWWWwWWWW.....',
    '..WWWWwWW.......',
    '..WWWWwWW.......',
    ...SEONBI.slice(12),
  ];
  const seonbiWalk = [...SEONBI.slice(0, 20), '.HH.....HH......'];

  // ---- 도깨비불 ----
  const WISP = [
    '.......C........',
    '......CC........',
    '......CCC.......',
    '.....CCcC.......',
    '.....CcccC......',
    '....CccWccC.....',
    '...CccWWWccC....',
    '...CcWWWWWcC....',
    '..CccWWWWWccC...',
    '..CcWHWWWHWcC...',
    '..CcWHWWWHWcC...',
    '..CccWWWWWccC...',
    '..CccWWHWWccC...',
    '...CccWWWccC....',
    '....CcccccC.....',
    '.....CCCCC......',
  ];
  const WISP2 = [
    '........C.......',
    '.......CC.......',
    '......CCC.......',
    '......CcCC......',
    '.....CcccC......',
    ...WISP.slice(5),
  ];

  // ---- 몽둥이 도깨비 ----
  const CLUB = [
    '...................NN...',
    '..................NNNN..',
    '..................NKNN..',
    '.................NNNN...',
    '.................NKNN...',
    '................NNNN....',
    '................NNN.....',
    '......w........NNN......',
    '......ww......NN........',
    '....HHGGGH...NN.........',
    '...HHGGGGGG.NN..........',
    '...HGGGGWWG.NN..........',
    '...HGGGGWKG.GGG.........',
    '....GGGGGGG.GGG.........',
    '....GGrrrrG.GG..........',
    '....GGWrWrGGGG..........',
    '...GGGGGGGGGGG..........',
    '..GGGGGGGGGGG...........',
    '.GGGgGGGGGGGG...........',
    '.GG.gGGGGGGGG...........',
    '.GG.GGGGGGGG............',
    '.GG.GGGGgGGG............',
    '....YYKYYKYY............',
    '....YKYYKYYK............',
    '....GGG..GGG............',
    '....GGG..GGG............',
    '....GgG..GgG............',
    '...GGGG..GGGG...........',
  ];
  const clubAct = CLUB.map((r, i) => {
    let b = i <= 12 ? r.slice(0, 11) : r;
    if (i === 12) b = r.slice(0, 11);
    if (i === 14) b = r.slice(0, 11) + 'GGGNNNNNNNNNN';
    if (i === 15) b = r.slice(0, 14) + 'NKNNKNNKNN';
    if (i === 13) b = r.slice(0, 11) + 'GG';
    return b;
  });

  // ---- 물귀신 ----
  const WATER = [
    '....HHHHHH..........',
    '...HHHHHHHH.........',
    '..HHHHHHHHHH........',
    '..HHHHHHHHwS........',
    '..HHHHHHHHWH........',
    '..HHHHHHHHHS........',
    '..HHHHHHHHHH........',
    '..HHHHWWWWWW........',
    '..HHHWWWWWWWwwwww...',
    '..HHHWWWWWWWwwwwww..',
    '..HHHWWWWWWW....w...',
    '..HHHWWwWWWW........',
    '..HH.WWwWWWWW.......',
    '..HH.WWwWWWWW.......',
    '..H.WWWwWWWWWW......',
    '....WWWwWWWWWW......',
    '...WWWWwWWWWWW......',
    '...WWW.WWW.WWW......',
    '...cC.cCc.CcC.......',
    '..cCcCcCcCcCcc......',
    '...cc.cc.cc.cc......',
  ];
  const waterAct = WATER.map((r, i) => (i === 8 ? r.slice(0, 12) + 'wwwwwwww' : i === 9 ? r.slice(0, 12) + 'wwwwwwwww' : i === 10 ? r.slice(0, 12) + '......w.w' : r));

  // ---- 장승 귀신 ----
  const JANG = [
    '..HHHHHHHHHH..',
    '...HHHHHHHH...',
    '...HHHHHHHH...',
    '..YYYYYYYYYY..',
    '..NNNNNNNNNN..',
    '..NHHNNNNHHN..',
    '..NWWNNNNWWN..',
    '..WHWNNNNWHW..',
    '..NWWNNNNWWN..',
    '..NNNNnnNNNN..',
    '..NNNnNNnNNN..',
    '..NNNNnnNNNN..',
    '..NrWrWWrWrN..',
    '..NNrrrrrrNN..',
    '..NNNNNNNNNN..',
    '..NNNKKKNNNN..',
    '..NNNNKNNNNN..',
    '..NNNKKKNNNN..',
    '..NNNNNNNNNN..',
    '..NNNKNKNNNN..',
    '..NNNNKNNNNN..',
    '..NNNKKKNNNN..',
    '..NNNNNNNNNN..',
    '..NNNnNNNNNN..',
    '..NNNNNNnNNN..',
    '..NNNNNNNNNN..',
    '.nnnnnnnnnnnn.',
  ];

  // ---- 구미호 (몸, 꼬리 하나, 여우구슬) ----
  const FOX = [
    '......................P...P...',
    '.....................PYP.PYP..',
    '.....................PPPPPPP..',
    '....................PPPPPPPPP.',
    '....................PPPPHPPPPP',
    '....................PPPPPPPPPK',
    '.....................PPPPPPp..',
    '.......PPPPPPPPPPPPPPPPPPP....',
    '.....PPPPPPPPPPPPPPPPPPPP.....',
    '....PPPPPPPPPPPPPPPPPPPPP.....',
    '....PPPPPPPPPPPPPPPPPPPP......',
    '....pPPPPPPPPPPPPPPPPPPp......',
    '.....pPPPPPPPPPPPPPPPPp.......',
    '.....PP.PP.......PP.PP........',
    '.....PP.PP.......PP.PP........',
    '.....PP.PP.......PP.PP........',
    '.....pp.pp.......pp.pp........',
  ];
  const FOX_TAIL = [
    '...PP...',
    '..PWWP..',
    '.PWWWWP.',
    '.PWWWWP.',
    '.PPPPPP.',
    '.PPPPPP.',
    '..PPPPp.',
    '..PPPPp.',
    '..pPPPp.',
    '...pPPp.',
    '...pPp..',
    '....Pp..',
    '....pp..',
  ];
  const BEAD = ['.e.', 'eWe', '.e.'];

  // ---- 소품 ----
  const PINE = [
    '.......gGGg.......',
    '.....gGGGGGGg.....',
    '...gGGGGgGGGGGg...',
    '..gGGgGGGGGGgGGg..',
    '...ggGGGGgGGGgg...',
    '.......gNg........',
    '..gGGg..N...gGGg..',
    '.gGGGGGgNgGGGGGGg.',
    'gGGgGGGGNGGGgGGGGg',
    '.ggGGGgNNNgGGGgg..',
    '....gg.NNN..gg....',
    '.......NnN........',
    '......NNnN........',
    '......NnNN........',
    '.......NnN........',
    '.......NNn........',
    '......nNNNn.......',
  ].map(r => r.replace(/G/g, 'T').replace(/g/g, 't'));
  const LANTERN = [
    '....M....',
    '...MMM...',
    '.MMMMMMM.',
    '..MmmmM..',
    '..MYYYM..',
    '..MYYYM..',
    '..MMMMM..',
    '...MMM...',
    '...MmM...',
    '...MmM...',
    '...MmM...',
    '..MMMMM..',
    '.MMMMMMM.',
  ];
  const PAGODA = [
    '........M........',
    '........M........',
    '.......MMM.......',
    '...MMMMMMMMMMM...',
    '.....MMMMMMM.....',
    '.....MmMMMmM.....',
    '..MMMMMMMMMMMMM..',
    '....MMMMMMMMM....',
    '....MMmMMMmMM....',
    '....MMMMMMMMM....',
    '.MMMMMMMMMMMMMMM.',
    '...MMMMMMMMMMM...',
    '...MMmMMMMMmMM...',
    '...MMMMMMMMMMM...',
    '...MMMMMMMMMMM...',
    'MMMMMMMMMMMMMMMMM',
    'mmmmmmmmmmmmmmmmm',
  ];
  const ROCK = ['...MMMM...', '..MMMMMM..', '.MMMwMMMM.', 'MMMMMMMmMM', 'MmMMMMmmMM', '.mmmmmmmm.'];


  // ---- 요괴 사냥꾼 (플레이어): A 옷, a 옷 그늘, H 갓, X 칼날, C 노리개 ----
  const HUNTER = [
    '.....HHHH.......',
    '.....HHHH.......',
    '...HHHHHHHH.....',
    '.....SSSS.......',
    '.....SSHS.......',
    '.....SSSs.......',
    '......sS......X.',
    '....AAAAAA...X..',
    '...AAAaAAAA.X...',
    '...AAAaAAAASN...',
    '...AAAaAAA......',
    '...YYYYYYY......',
    '...AAAaAAA......',
    '...AAAaAACA.....',
    '...AAAaAACA.....',
    '....AA.AA.C.....',
    '....AA.AA.......',
    '....WW.WW.......',
    '....WW.WW.......',
    '...kkk.kkk......',
  ];
  const HUNTER_WALK = [...HUNTER.slice(0, 15), '...AA...AA.C....', '...AA...AA......', '...WW...WW......', '..WW.....WW.....', '..kkk....kkk....'];
  const HUNTER_ACT = [...HUNTER.slice(0, 6), '......sS.........', '....AAAAAA.......', '...AAAaAAAAA.....', '...AAAaAAAASNXXXXX', ...HUNTER.slice(10)];

  // ---- 두꺼비 요괴 (물) ----
  const TOAD = [
    '...uuu.....uuu....',
    '..uYKu.....uYKu...',
    '..uuuuuuuuuuuuuu..',
    '.uUUUUUUUUUUUUUUu.',
    'uUUUuUUUUUUUuUUUUu',
    'uUUUUUUUUUUUUUUUUu',
    'uUrrrrrrrrrrrrrrUu',
    'uUUUUUUUUUUUUUUUUu',
    '.uUUppppppppppUUu.',
    '.uUUppppppppppUUu.',
    'UUu.uUu....uUu.uUU',
    'UU..UU......UU..UU',
  ];
  const TOAD_JUMP = ['..................', ...TOAD.slice(0, 10), '.UU.UU......UU.UU.', '.U...U......U...U.'];

  // ---- 스프라이트 굽기: 위·왼쪽에서 빛이 오는 명암, 색을 따라가는 테두리, 흰 번쩍임 판 ----
  const rgbOf = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hexOf = ([r, g, b]) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  function shade(hex, k) { // k>0 밝게(따뜻한 쪽으로), k<0 어둡게(푸른 보라 쪽으로)
    const [r, g, b] = rgbOf(hex);
    if (k > 0) return hexOf([r + (255 - r) * k, g + (245 - g) * k, b + (215 - b) * k * 0.8]);
    const d = 1 + k; return hexOf([r * d * 0.96, g * d * 0.94, b * d + (60 - b * d) * -k * 0.25]);
  }
  function build(rows, outline = true, pal = PAL, flat = false) {
    const h = rows.length, w = Math.max(...rows.map(r => r.length));
    const c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2;
    const g = c.getContext('2d');
    const op = (x, y) => y >= 0 && y < h && x >= 0 && x < rows[y].length && rows[y][x] !== '.';
    const col = (x, y) => pal[rows[y][x]] || PAL[rows[y][x]] || '#ff00ff';
    if (outline) {
      for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
        if (op(x, y)) continue;
        const below = op(x, y + 1), side = op(x - 1, y) || op(x + 1, y), above = op(x, y - 1);
        if (!(below || side || above)) continue;
        // 위쪽 테두리는 안쪽 색을 어둡게 한 색, 아래와 옆은 먹색: 빛이 위에서 오는 느낌
        g.fillStyle = below && !above ? shade(col(x, y + 1), -0.62) : PAL.K;
        g.fillRect(x + 1, y + 1, 1, 1);
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < rows[y].length; x++) {
      const ch = rows[y][x]; if (ch === '.') continue;
      let k = 0;
      if (!flat && ch !== 'K' && ch !== 'H') {
        if (!op(x, y - 1)) k += 0.24; else if (!op(x, y - 2)) k += 0.08;
        if (!op(x - 1, y)) k += 0.1;
        if (!op(x, y + 1)) k -= 0.26;
        if (!op(x + 1, y)) k -= 0.12;
        if (y > h * 0.72) k -= 0.07;
      }
      g.fillStyle = k ? shade(col(x, y), Math.max(-0.4, Math.min(0.35, k))) : col(x, y); g.fillRect(x + 1, y + 1, 1, 1);
    }
    const wc = document.createElement('canvas'); wc.width = c.width; wc.height = c.height;
    const wg = wc.getContext('2d'); wg.drawImage(c, 0, 0); wg.globalCompositeOperation = 'source-in';
    wg.fillStyle = '#ffffff'; wg.fillRect(0, 0, wc.width, wc.height);
    return { c, white: wc, w: c.width, h: c.height };
  }
  const SPR = {
    pojol: { idle: build(POJOL), walk: build([...POJOL.slice(0, 19), ...POJOL_LEGS]), act: build(pojolAct) },
    mudang: { idle: build(MUDANG), walk: build(mudangWalk), act: build(mudangAct) },
    seonbi: { idle: build(SEONBI), walk: build(seonbiWalk), act: build(seonbiAct) },
    wisp: { idle: build(WISP), idle2: build(WISP2), float: 3 },
    club: { idle: build(CLUB), act: build(clubAct) },
    water: { idle: build(WATER), act: build(waterAct), float: 2 },
    jang: { idle: build(JANG) },
    fox: { idle: build(FOX) },
    toad: { idle: build(TOAD), act: build(TOAD_JUMP) },
  };
  const PROPS = { pine: build(PINE), lantern: build(LANTERN), pagoda: build(PAGODA), rock: build(ROCK) };
  const HUNTER_CACHE = {};
  function hunter(colors) { // 장비 색으로 사냥꾼을 다시 굽는다 (색 조합마다 한 번)
    const key = JSON.stringify(colors); if (HUNTER_CACHE[key]) return HUNTER_CACHE[key];
    const pal = Object.assign({}, PAL, colors);
    return HUNTER_CACHE[key] = { idle: build(HUNTER, true, pal), walk: build(HUNTER_WALK, true, pal), act: build(HUNTER_ACT, true, pal) };
  }
  return { PAL, SPR, PROPS, TAIL: build(FOX_TAIL), BEAD: build(BEAD, false), hunter, build, shade, rgbOf, hexOf };
})();
