// PROTOTYPE - NOT FOR PRODUCTION
// 만렙 뒤 (TO100-DEV-001, 100레벨 기획안 B안): 레벨은 100에서 멈추고 그 뒤의 경험치는 '덕'이 된다. 훈장에게서 다른 길도 배워 세 길을 모두 걸을 수 있다.
// 저장: p.deok { n 덕, x 다음 덕까지 쌓은 것, look 고른 겉모습 }, p.ways { done 익힌 길, keep 길마다 찍어 둔 재주 }. 숫자는 config.js의 lv_max, deok_*, ways_*.
// index.html보다 먼저 읽고, 부를 때 그쪽의 state·tune·ctx를 쓴다.
window.JOBS.trial[4] = { zone: '황천나루', region: 'hwangcheon', duelAt: 'palace', n: 30, duel: true };
/** 덕이 이만큼 쌓이면 한 번씩: [덕, 칭호, 겉모습 이름] */
const DEOK_GIFTS = [[10, '덕 있는 이', '반딧불'], [30, '마을의 은인', '청사초롱'], [50, '살아 있는 장승', '꽃비'], [100, '하늘이 아는 이', '달무리']];
const ORBIT = 66, WAYS_LOOK = '세 길의 빛', WAYS_TITLE = '세 길의 사냥꾼';
const DEOK = (() => {
  const S = () => state.p.deok || (state.p.deok = { n: 0, x: 0, look: null }), WY = () => state.p.ways || (state.p.ways = { done: [], keep: {} });
  const nth = () => S().n, stat = () => Math.min(nth(), tune.deok_cap) * tune.deok_stat, lineName = k => JOBS.lines[k].name;
  const allWays = () => WY().done.length >= Object.keys(JOBS.lines).length;
  /** 지금 고를 수 있는 겉모습 */
  const looks = () => [...DEOK_GIFTS.filter(g => nth() >= g[0]).map(g => g[2]), ...(allWays() ? [WAYS_LOOK] : [])];
  const look = () => { const L = looks(), v = S().look; return v === '' ? null : L.includes(v) ? v : L[L.length - 1] || null; };
  const glow = (x, y, r, a, c) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(glowSpr(...c), x - r, y - r, r * 2, r * 2); ctx.restore(); };
  const dot = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x / 3) * 3, Math.round(y / 3) * 3, w, h); };
  /** 사냥꾼 둘레를 도는 것들. front면 앞을 지나는 것만 */
  function orbit(p, t, n, sp, f, front) { for (let i = 0; i < n; i++) { const a = t * sp + i / n * TAU; if ((Math.sin(a) > 0) === front) f(p.x + Math.cos(a) * ORBIT, p.y - 45 + Math.sin(a) * 21, i, a); } }
  const D = {
    on: () => state.p.lv >= tune.lv_max, S, look, looks, allWays,
    need: () => Math.round(tune.deok_need * (1 + tune.deok_grow * nth())),
    /** 공격과 체력에 곱하는 배율. deok_cap에서 멈춘다 */
    mul: () => 1 + (state.p.deok ? stat() : 0),
    /** 만렙 뒤에 얻은 경험치를 덕으로 쌓는다 */
    gain(n) {
      const d = S(), p = state.p; d.x += n; let up = 0;
      while (d.x >= D.need()) {
        d.x -= D.need(); d.n++; up++;
        if (d.n % tune.deok_seal === 0) { sealAdd(2, 1); toast(`덕 ${d.n} · 중급 봉인부 1개`, SEAL_COL[2], 4); }
        const g = DEOK_GIFTS.find(g => g[0] === d.n); if (g) { state.title = g[1]; d.look = null; toast(`덕 ${d.n} · 칭호 「${g[1]}」 · 새 겉모습 「${g[2]}」`, '#ffd870', 6); addChat(null, `덕 ${d.n} · 칭호 「${g[1]}」을 얻었습니다`, '#ffd870'); }
      }
      if (!up) return; p.glow = 1; sfx.quest(); pop(p.x, p.y - 120, `덕 ${d.n}`, '#ffe9a0', 28); events.push({ t: 'deok', n: d.n }); save();
      if (d.n <= tune.deok_cap) toast(`덕 ${d.n} · 공격과 체력 +${(stat() * 100).toFixed(1)}%`, '#ffe9a0', 3);
    },
    /** 처음 만렙이 되었다 */
    reached() { toast(`레벨 ${tune.lv_max}! 끝까지 올랐다`, UI.gold, 5); toast('이제 얻는 경험치는 덕으로 쌓인다 · 훈장 어른께 다른 길도 배울 수 있다', '#ffe9a0', 8); addChat(null, `레벨 ${tune.lv_max}이 되었습니다. 이제 경험치는 덕으로 쌓입니다`, UI.gold); },
    // ---- 세 길 ----
    /** 다른 길로 옮긴다. 지금 길에서 찍은 재주는 남겨 두고, 옮길 길에서 찍었던 재주를 되살린다. 처음이면 모두에게 열린 재주만 들고 간다 */
    walk(line) {
      const p = state.p, W = WY(), J = p.job; W.keep[J.line] = { tal: { ...p.tal }, perk: { ...p.perk } };
      const K = W.keep[line]; p.tal = K ? { ...K.tal } : Object.fromEntries(Object.entries(p.tal || {}).filter(([k]) => TALENTS[k] && !talNeed(TALENTS[k][3]).line)); p.perk = K ? { ...K.perk } : {};
      J.line = line; state.calls = []; p.hp = Math.min(p.hp, pStats().hpMax); p.cd.fire = p.cd.wave = p.cd.art = 0; for (const a of state.allies) a.hp = Math.min(a.hp, allyStats(a.m).hpMax);
    },
    learn(line) {
      const J = state.p.job, W = WY(), L = JOBS.lines[line], T = JOBS.trial[4]; if (!W.done.includes(J.line)) W.done.push(J.line); const from = J.line; D.walk(line); J.trial = { line, tier: 4, prog: 0, zone: T.zone, from };
      state.shop.i = 0; state.shop.msg = `${L.lines[0]} 이제 ${josa(jobName(), '으로/로')} 황천나루에 가서 ${L.how} 요괴 ${T.n}마리를 쓰러뜨리고, 우물골의 큰 우물을 들여다보거라.`; toast(`${lineName(line)} 배우기 · 황천나루에서 ${L.how} 요괴 ${T.n}마리`, L.col, 5); sfx.quest(); save();
    },
    /** 우물에서 이겨 다른 길을 익혔다 (promote가 부른다) */
    learned() {
      const p = state.p, J = p.job, W = WY(), L = JOBS.lines[J.line]; J.trial = null; if (!W.done.includes(J.line)) W.done.push(J.line);
      p.hp = pStats().hpMax; p.glow = 2; sfx.level(); sfx.victory(); state.shake = 6; burst(p.x, p.y - 40, L.col, 30, 260); toast(`${L.name}도 익혔다 (${W.done.length}/3) · 훈장 어른께 가면 언제든 길을 바꿀 수 있다`, UI.gold, 6); addChat(null, `${josa(L.name, '을/를')} 익혔습니다`, UI.gold);
      if (allWays()) { state.title = WAYS_TITLE; sealAdd(3, 1); S().look = null; toast(`세 길을 모두 걸었다! 칭호 「${WAYS_TITLE}」 · 겉모습 「${WAYS_LOOK}」 · 고급 봉인부 1개`, '#ffd870', 8); }
      events.push({ t: 'way', line: J.line, n: W.done.length }); save();
    },
    /** 훈장의 전직 창에서 만렙 뒤에 보이는 줄들 */
    rows() {
      const p = state.p, J = p.job, W = WY(), out = [], tr = J.trial;
      if (tr) { const L = JOBS.lines[tr.line], T = trialOf(tr), full = tr.prog >= T.n;
        out.push({ name: `${L.name} 배우는 중 (${Math.min(tr.prog, T.n)}/${T.n})`, desc: full ? '우물골 마을 큰 우물에서 비친 나와 겨루기' : `황천나루에서 ${L.how} 요괴를 ${T.n}마리 쓰러뜨리기`, cost: null, none: full ? '이제 우물골의 큰 우물을 들여다보거라. 거기 네가 있을 게다.' : '서두르지 말거라. 새 길은 몸이 먼저 익혀야 하느니라.' });
        out.push({ name: `그만두고 ${josa(lineName(tr.from), '으로/로')} 돌아가기`, desc: '찍어 둔 재주도 그대로 돌아온다', cost: 0, buy: () => { J.trial = null; D.walk(tr.from); state.shop.i = 0; state.shop.msg = '그래, 익은 길이 편할 때도 있지.'; save(); } }); return out; }
      if (!D.on()) return [{ name: `${jobName()} · 끝까지 올랐다`, desc: `레벨 ${tune.lv_max}이 되면 다른 길도 배울 수 있다`, cost: null, none: `레벨 ${tune.lv_max}이 되면 다시 오너라. 다른 길도 보여 주마.` }];
      for (const k in JOBS.lines) if (k !== J.line) { const L = JOBS.lines[k], got = W.done.includes(k);
        out.push(got ? { name: `${josa(L.name, '으로/로')} 바꾸기 (${L.names[2]})`, desc: '익힌 길 · 찍어 둔 재주도 함께 바뀐다', cost: 0, buy: () => { D.walk(k); state.shop.i = 0; state.shop.msg = `그래, 오늘은 ${josa(JOBS.lines[k].names[2], '이로구나/로구나')}.`; toast(`이제 ${jobName()} · 재주와 특기를 확인하세요`, L.col, 4); sfx.level(); save(); } }
          : { name: `${L.name} 배우기 → ${L.names[2]}`, desc: `${L.desc} · 언제든 돌아올 수 있다`, cost: 0, buy: () => D.learn(k) }); }
      if (looks().length) out.push({ name: `겉모습: ${look() || '없음'}`, desc: `덕 ${nth()} · 고를 수 있는 것 ${looks().length}가지, 누를 때마다 바뀐다`, cost: 0, buy: () => { const L = [...looks(), ''], i = L.indexOf(look() || ''); S().look = L[(i + 1) % L.length]; state.shop.msg = look() ? `「${look()}」. 보기 좋구나.` : '꾸밈없는 것도 좋지.'; save(); } });
      return out;
    },
    // ---- 겉모습 (모두 코드로 그린다) ----
    draw(p, t, front) {
      const k = p.dead ? null : look(); if (!k) return;
      if (k === '반딧불') orbit(p, t, 9, 0.8, (x, y, i) => { const b = 0.55 + 0.45 * Math.sin(t * 3 + i * 2); y += 26 * Math.sin(t * 1.3 + i * 1.7); glow(x, y, 30, b, [190, 255, 120]); dot(x - 3, y - 3, 6, 6, '#e8ffb0'); }, front);
      else if (k === '청사초롱') orbit(p, t, 2, 0.7, (x, y) => { glow(x, y, 70, 0.8, [255, 210, 120]); dot(x - 3, y - 27, 6, 6, '#6a4a2a'); dot(x - 12, y - 21, 24, 18, '#d8384a'); dot(x - 12, y - 3, 24, 18, '#3a6ad0'); dot(x - 6, y - 12, 12, 18, '#fff0b0'); dot(x - 9, y + 15, 18, 3, '#f0c060'); dot(x - 3, y + 18, 6, 9, '#f0c060'); }, front);
      else if (k === '꽃비') for (let i = 0; i < 16; i++) { if ((i % 2 === 0) !== front) continue; const q = (t * 0.3 + i * 0.37) % 1; ctx.globalAlpha = Math.min(1, q * 5, (1 - q) * 5); dot(p.x + Math.sin(i * 2.4 + t * 1.2) * 66, p.y - 132 + q * 138, 9, 6, i % 3 ? '#ff9cc0' : '#fff0f4'); dot(p.x + Math.sin(i * 2.4 + t * 1.2) * 66 + 3, p.y - 135 + q * 138, 3, 3, '#ffd8e6'); ctx.globalAlpha = 1; }
      else if (k === '달무리' && !front) { const y = p.y - 84, r = 60 + Math.sin(t * 2) * 3; glow(p.x, y, 130, 0.9, [255, 236, 170]); ctx.save(); ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, y, r, 0, TAU); ctx.stroke(); ctx.restore(); for (let i = 0; i < 8; i++) { const a = t * 0.4 + i / 8 * TAU; dot(p.x + Math.cos(a) * (r + 15) - 3, y + Math.sin(a) * (r + 15) - 3, 6, 6, '#fff6cc'); } }
      else if (k === WAYS_LOOK) { const C = [[110, 180, 255], [255, 160, 70], [130, 230, 120]], H = ['#c8e4ff', '#ffe0a0', '#d0ffc0']; orbit(p, t, 3, 1.8, (x, y, i, a) => { for (let j = 5; j >= 0; j--) { const b = a - j * 0.15; glow(p.x + Math.cos(b) * ORBIT, p.y - 45 + Math.sin(b) * 21, 44 - j * 6, 0.95 - j * 0.14, C[i]); } dot(x - 6, y - 6, 12, 12, H[i]); }, front); }
    },
    save: () => ({ deok: state.p.deok || null, ways: state.p.ways || null }),
    load(d) { state.p.deok = d.deok ? { n: 0, x: 0, look: null, ...d.deok } : null; state.p.ways = d.ways ? { done: [], keep: {}, ...d.ways } : null; if (D.on() && state.p.xp > 0) { const x = state.p.xp; state.p.xp = 0; S().x += x; } },
  };
  return D;
})();
