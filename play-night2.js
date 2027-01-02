// PROTOTYPE - NOT FOR PRODUCTION
// 둘째 밤에만 하는 퀘스트 놀이 넷 (TO100-DEV-001): 봉화 읽기·언 길 데우기(설피마을), 등불 섞기·한밤의 경매(도깨비 장).
// 자리는 region-night2.js의 WORK, 조절 값은 config.js 「깊은 밤 둘째 놀이」. 부르는 방법은 play-night.js와 같다
window.PLAY_NIGHT2 = (() => {
  const P = window.PANEL, at = o => workAt(o), D = () => REGION.WORK, me = () => state.p, gap = (o, r) => Math.hypot(me().x - o.x, me().y - o.y) < r;
  const count = () => prog().qd.filter(Boolean).length, going = () => prog().qState === 'active';
  const flame = (q, x, y, t, k = 1) => { if (BOARDART.flame(x, y, t, 0.7 * k, x)) return; const j = Math.floor(t * 9 + x) % 3 * 3; q('#e8622a', x - 12 * k, y - 27 * k - j, 24 * k, 27 * k + j); q('#ffb040', x - 9 * k, y - 18 * k, 18 * k, 18 * k); q('#fff0b0', x - 3, y - 9 * k, 6, 9 * k); };
  const glowAt = (x, y, r, c, a = 1) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(glowSpr(...c), x - r, y - r, r * 2, r * 2); ctx.restore(); };

  // ---- 봉화 읽기: 건너편 불이 무리 지어 깜빡인다. 무리마다 몇 번이었는지 위아래로 맞춰 답한다. 세 판, 무리는 둘·셋·넷 ----
  const signal = {
    start(W) { W.on = false; },
    deal(W) { W.code = Array.from({ length: 2 + count() }, () => 1 + Math.floor(rng() * 4)); W.ans = []; W.cur = 1; W.st = 'show'; W.n = 0; },
    /** 지금 불이 켜져 있나: [무리 번호, 켜짐] */
    beat(W) { let T = W.n - 0.7; for (let g = 0; g < W.code.length; g++) { const len = W.code[g] * tune.signal_blink + tune.signal_gap; if (T < len) return [g, T >= 0 && T < W.code[g] * tune.signal_blink && T % tune.signal_blink < tune.signal_blink * 0.55]; T -= len; } return [-1, false]; },
    use(W) {
      if (!W.on) return gap(at(D().signal), 95) ? { label: '봉화 읽기', fn: () => { P.open(W); signal.deal(W); sfx.fire(); } } : null;
      return { label: '답하기', fn: () => { if (W.st !== 'ask') return; W.ans.push(W.cur); W.cur = 1; sfx.fire(); if (W.ans.length < W.code.length) return; W.st = W.ans.every((v, i) => v === W.code[i]) ? 'won' : 'lost'; W.n = 0; W.st === 'won' ? sfx.quest() : sfx.broke(); } };
    },
    update(W, dt) {
      if (!W.on || !P.tied(W, dt, '봉수대에서 내려왔다')) return; W.n += dt;
      if (W.st === 'show') { if (signal.beat(W)[0] < 0) { W.st = 'ask'; W.n = 0; sfx.ok(); } return; }
      if (W.st === 'won') { if (W.n < 1) return; workDone(count(), '건너편에서 알았다는 불이 올랐다 · 다음은 한 무리가 더 깜빡인다'); if (going()) signal.deal(W); else W.on = false; return; }
      if (W.st === 'lost') { if (W.n > 2.2) { toast('불을 잘못 읽었다 · 다시 깜빡인다', '#ffb0a0', 2); signal.deal(W); } return; }
      const k = P.tapped(W); if (k === 'ArrowUp' || k === 'ArrowRight') W.cur = W.cur % 4 + 1; else if (k) W.cur = (W.cur + 2) % 4 + 1; if (k) sfx.ok();
    },
    busy: P.busy,
    target(W) { return W.on ? null : { ...at(D().signal), label: '봉화 읽는 자리' }; },
    hud(W) {
      if (!W.on) return; const t = W.T, [g, lit] = W.st === 'show' ? signal.beat(W) : [-1, W.st === 'won'], n = W.code.length;
      P.board(`봉화 읽기 · ${count() + 1}/3`, W.st === 'show' ? (g < 0 ? '건너편 봉우리를 보세요' : `${g + 1}번째 무리 · 몇 번 깜빡이나요?`) : W.st === 'ask' ? `${W.ans.length + 1}번째 무리는 몇 번? 위아래로 바꾸고 ${KEYN()}` : W.st === 'won' ? '똑같다! 건너편이 답했다' : `아니다 · 답은 ${W.code.join(', ')}`, q => {
        const NEWBG = BOARDART.bg('bg-signal'); if (!NEWBG) { const s = ctx.createLinearGradient(0, 0, 0, P.PH); s.addColorStop(0, '#080c22'); s.addColorStop(1, '#24304e'); ctx.fillStyle = s; ctx.fillRect(0, 0, P.PW, P.PH); for (let i = 0; i < 40; i++) q('#7a8ab8', hash(i, 3) * P.PW, hash(i, 7) * 170, 3, 3); }
        if (!NEWBG) for (let x = 0; x < P.PW; x += 6) { const h = 150 + Math.max(0, 110 - Math.abs(x - 360) * 0.5) + Math.sin(x * 0.03) * 12; q('#141a34', x, P.PH - h, 6, h); if (Math.abs(x - 360) < 130) q('#c8d8ee', x, P.PH - h, 6, 9); }
        if (!MAPART.prop('play-beacon', 360, 152, { k: 0.42 })) { q(INK, 336, 102, 48, 48); q('#5a5c68', 339, 105, 42, 42); q('#7c7e8a', 339, 105, 42, 6); } if (lit) { glowAt(360, 90, 130, [255, 150, 60]); flame(q, 360, 105, t, 1.8); }
        for (let i = 0; i < n; i++) { const x = 360 + (i - (n - 1) / 2) * 108, on = W.st === 'show' ? i === g : W.st === 'ask' && i === W.ans.length, v = W.ans[i] !== undefined ? W.ans[i] : on && W.st === 'ask' ? W.cur : 0; q(on ? '#ffe08a' : '#4a5478', x - 45, 285, 90, 84); q('#10142a', x - 39, 291, 78, 72);
          if (v) { textO(String(v), x, 318, 36, W.st === 'lost' && W.ans[i] !== W.code[i] ? '#ff9a8a' : UI.gold, 'center', true); for (let j = 0; j < v; j++) q('#ffb040', x - v * 7.5 + j * 15 + 3, 345, 9, 9); } else textO('?', x, 327, 30, '#6a76a0', 'center', true); }
      });
    },
  };

  // ---- 언 길 데우기: 모닥불의 불씨로 언 사람을 녹이면 따라온다. 불씨가 꺼지면 그 자리에 멈춘다. 모닥불 곁에서 불씨가 다시 찬다 ----
  const FOLK = [['peddler', '장꾼'], ['seonbi', '선비'], ['jumo', '아낙']];
  const thaw = {
    start(W) { W.on = false; W.left = 0; W.folk = D().thaw.map((o, i) => { const a = at(o); return { x: a.x, y: a.y, i, follow: false, walk: 0, face: 1 }; }); },
    left: W => W.folk.filter(o => !prog().qd[o.i]),
    use(W) {
      const p = me(), o = thaw.left(W).find(o => !o.follow && gap(o, 95));
      if (o && W.on) return { label: '언 사람 녹이기', fn: () => { o.follow = true; sfx.heal(); burst(o.x, o.y - 50, '#ffd070', 20, 170); pop(o.x, o.y - 120, '따뜻하다…', '#ffd890', 20); if (!W.told) { W.told = true; toast('따라온다 · 불씨가 꺼지기 전에 마을 북쪽 어귀로', '#ffd890', 3.5); } } };
      if (!W.on && NIGHT.fires().some(f => Math.hypot(f.x - p.x, f.y - p.y) < 110)) return { label: '불씨 담기', fn: () => { W.on = true; W.left = tune.thaw_time; W.hp = p.hp; sfx.fire(); burst(p.x, p.y - 60, '#ffb060', 16, 160); } };
      return null;
    },
    update(W, dt) {
      const p = me(), home = at(D().home);
      if (W.on) { const fire = NIGHT.fires().some(f => Math.hypot(f.x - p.x, f.y - p.y) < 130); if (fire) W.left = tune.thaw_time; else W.left -= dt; if (p.hp < W.hp - 1) { W.left -= tune.ember_hit; pop(p.x, p.y - 130, '불씨가 흔들린다!', '#ffb0a0', 18); } W.hp = p.hp;
        if (p.dead || W.left <= 0) { W.on = false; sfx.broke(); burst(p.x, p.y - 80, '#8a8a9a', 14, 120); toast('불씨가 꺼졌다 · 가까운 모닥불에서 다시 담으세요', '#ffb0a0', 3); for (const o of thaw.left(W)) o.follow = false; } }
      thaw.left(W).filter(o => o.follow).forEach((o, n) => { const d = Math.hypot(p.x - o.x, p.y - o.y), want = 60 + n * 40; if (d > 700) { o.x = p.x - 40; o.y = p.y + 20; } else if (d > want) { const s = Math.min(d - want, tune.walk_speed * 1.05 * dt); move(o, (p.x - o.x) / d * s, (p.y - o.y) / d * s, 12, 'p'); o.walk += dt * 9; o.face = p.x > o.x ? 1 : -1; }
        if (Math.hypot(o.x - home.x, o.y - home.y) < 150) { sfx.quest(); burst(o.x, o.y - 50, '#ffe0a0', 20, 180); workDone(o.i, `${FOLK[o.i][1]}을(를) 마을까지 데려왔다`.replace('선비을(를)', '선비를').replace('장꾼을(를)', '장꾼을').replace('아낙을(를)', '아낙을')); } });
    },
    target(W) { const L = thaw.left(W), p = me(); if (!W.on) { const f = NIGHT.fires().sort((a, b) => dist(a, p) - dist(b, p))[0]; return f ? { ...f, label: '모닥불' } : null; } if (L.some(o => o.follow)) return { ...at(D().home), label: '마을 어귀' }; const o = L.sort((a, b) => dist(a, p) - dist(b, p))[0]; return o ? { x: o.x, y: o.y, label: '언 사람' } : null; },
    sprites(W, L, t, near) {
      for (const o of thaw.left(W)) if (near(o.x, o.y)) L.push({ y: o.y, d: () => { const s = o.follow ? 0 : Math.round(Math.sin(t * 40)) * 1.5, h = drawActor(o, FOLK[o.i][0], o.x + s, o.y, CPX); if (!o.follow) { ctx.save(); ctx.globalAlpha = 0.4; const q = P.brush(o.x, o.y); q('#a8d8f8', -27, -h - 3, 54, h + 3); q('#f0faff', -24, -h, 9, h - 12); ctx.restore(); } nameTag(o.follow ? FOLK[o.i][1] : '언 사람', o.x, o.y - h - 12, o.follow ? '#ffe0a0' : '#bfe4ff'); } });
      if (W.on) { const p = me(); L.push({ y: p.y + 1, d: () => { const x = p.x + p.face * 27, q = P.brush(x, p.y - 48); if (!MAPART.prop('play-ember-bowl', x, p.y - 38)) { q(INK, -12, -3, 24, 15); q('#8a5a3c', -9, 0, 18, 9); } flame(q, 0, 0, t, 0.5 + 0.7 * Math.max(0, W.left / tune.thaw_time)); } }); }
    },
    lamps(W) { return W.on ? [[me().x, me().y - 40, tune.night_lamp_r * (0.8 + 0.5 * Math.max(0, W.left / tune.thaw_time))]] : []; },
    hud(W) { P.panel(W.on ? `불씨 · 데려온 사람 ${count()}/3` : `모닥불에서 불씨를 담으세요 · ${count()}/3`, W.on && W.left < 4 ? '#ff9a8a' : '#ffd890', W.on ? W.left / tune.thaw_time : undefined); },
  };

  // ---- 등불 섞기: 불(왼쪽)·물(위)·나무(오른쪽) 등을 켜고 꺼서 손님이 말한 빛깔을 만든다. 네 판, 셋째 판부터는 빛깔을 돌려 말한다 ----
  const MIX = [null, ['빨강', [255, 90, 70], '앵두 빛깔'], ['파랑', [80, 130, 255], '깊은 바다 빛깔'], ['보라', [190, 100, 255], '잘 익은 가지 빛깔'], ['초록', [90, 220, 100], '솔잎 빛깔'], ['노랑', [255, 220, 70], '은행잎 빛깔'], ['하늘', [110, 230, 255], '맑은 하늘 빛깔'], ['하양', [255, 255, 255], '메밀꽃 빛깔']]; // 번호 = 불 1 + 물 2 + 나무 4
  const mix = {
    start(W) { W.on = false; },
    ask(W) { let v; do v = 1 + Math.floor(rng() * 7); while (v === W.want); W.want = v; W.mask = 0; W.time = tune.mix_time - count() * tune.mix_faster; W.st = 'ask'; },
    deal(W) { W.sold = 0; W.miss = 0; W.want = 0; mix.ask(W); },
    use(W) {
      if (!W.on) return gap(at(D().mix), 95) ? { label: '등불 섞기', fn: () => { P.open(W); mix.deal(W); sfx.ok(); } } : null;
      return { label: '등 내걸기', fn: () => { if (W.st !== 'ask' || !W.mask) return; mix.judge(W, W.mask === W.want); } };
    },
    judge(W, ok) { W.st = ok ? 'yes' : 'no'; W.n = 0; if (ok) { W.sold++; sfx.coin(); } else { W.miss++; sfx.broke(); state.shake = 3; } },
    update(W, dt) {
      if (!W.on || !P.tied(W, dt, '등 가게를 나왔다')) return;
      if (W.st !== 'ask') { W.n += dt; if (W.n < (W.st === 'no' ? 1.5 : 0.7)) return; if (W.miss >= tune.mix_miss) { toast('손님이 다 가 버렸다 · 처음 손님부터 다시', '#ffb0a0', 2.5); mix.deal(W); } else if (W.sold >= 3) { workDone(count(), count() === 1 ? '등이 다 팔렸다 · 다음 손님은 빛깔을 돌려 말한다' : '등이 다 팔렸다 · 다음 손님들이 온다'); if (going()) mix.deal(W); else W.on = false; } else mix.ask(W); return; }
      W.time -= dt; if (W.time <= 0) { mix.judge(W, false); return; } const k = { ArrowLeft: 1, ArrowUp: 2, ArrowRight: 4 }[P.tapped(W)]; if (k) { W.mask ^= k; sfx.fire(); }
    },
    busy: P.busy,
    target(W) { return W.on ? null : { ...at(D().mix), label: '등 가게' }; },
    stand(L, t, near) { const o = at(D().mix); if (near(o.x, o.y)) L.push({ y: o.y - 20, d: () => { if (MAPART.prop('play-lantern-stall', o.x, o.y - 20, { sh: 96 })) return; const q = P.brush(o.x, o.y - 20); shadowAt(o.x, o.y - 20, 96); q(INK, -54, -30, 108, 30); q('#8a5a34', -51, -27, 102, 24); q('#b8824c', -51, -27, 102, 6); for (let i = 0; i < 3; i++) { const c = NIGHT.HUE[i].c; q(INK, -45 + i * 33, -63, 24, 33); q(c[0], -42 + i * 33, -60, 18, 27); q(c[1], -36 + i * 33, -54, 6, 15); } } }); },
    sprites(W, L, t, near) { mix.stand(L, t, near); }, after(L, t, near) { mix.stand(L, t, near); },
    hud(W) {
      if (!W.on) return; const t = W.T, M = MIX[W.want], hard = count() >= 2, got = MIX[W.mask];
      P.board(`등불 섞기 · ${count() + 1}/4 · 손님 ${W.sold}/3`, W.st === 'ask' ? `왼쪽 불 · 위 물 · 오른쪽 나무를 켜고 끄기 · ${KEYN()} 내걸기 · 실수 ${W.miss}/${tune.mix_miss}` : W.st === 'yes' ? '마음에 든다며 값을 치렀다!' : `${M[0]} 등은 ${['불', '물', '나무'].filter((_, i) => W.want >> i & 1).join('+')}이었다`, q => {
        if (!BOARDART.bg('bg-mix', P.PW, P.PH, { dy: -14 })) { q('#1c1426', 0, 0, P.PW, P.PH); for (let i = 0; i < 12; i++) q('#281c34', i * 60, 0, 30, P.PH); q('#5a3c28', 0, 330, P.PW, 70); q('#8a5e3a', 0, 330, P.PW, 6); }
        const sp = A.SPR.peddler && A.SPR.peddler.idle; if (sp) { ctx.imageSmoothingEnabled = false; ctx.drawImage(sp.c, 60, 330 - sp.h * 5, sp.w * 5, sp.h * 5); } q(INK, 36, 24, 288, 66); q('#f4ead4', 39, 27, 282, 60); text(`${hard ? M[2] : M[0]} 등 하나 주시오`, 180, 58, 20, '#2a1c14', 'center', true);
        q('#0e0a14', 36, 102, 288, 12); q(W.time < 3 ? '#ff7a5a' : '#ffd070', 36, 102, 288 * Math.max(0, W.time / tune.mix_time), 12);
        for (let i = 0; i < 3; i++) { const x = 420 + i * 108, on = W.mask >> i & 1, h = NIGHT.HUE[i]; if (on) glowAt(x, 270, 78, h.g, 0.8); if (!MAPART.lamp('play-paper-lantern', x, 309, on ? h.c[0] : '#3a3448', { k: 1.4 })) { q(INK, x - 30, 225, 60, 84); q(on ? h.c[0] : '#3a3448', x - 27, 228, 54, 78); if (on) q(h.c[1], x - 12, 243, 24, 48); } textO(`${['←', '↑', '→'][i]} ${h.n}`, x, 324, 18, on ? h.c[0] : '#8a84a0', 'center', true); }
        if (MAPART.lamp('play-paper-lantern', 528, 180, got ? '#' + String(got[1]).split(',').map(v => (+v).toString(16).padStart(2, '0')).join('') : '#3a3448', { k: 1.9 })) { if (got) glowAt(528, 120, 130, got[1], 0.9); } else if (got) { glowAt(528, 120, 130, got[1], 0.9); q(INK, 480, 60, 96, 120); q(`rgb(${got[1]})`, 486, 66, 84, 108); q('#ffffff', 516, 87, 24, 60); } else { q(INK, 480, 60, 96, 120); q('#3a3448', 486, 66, 84, 108); } textO(got ? got[0] : '꺼짐', 528, 198, 18, UI.text, 'center', true);
      });
    },
  };

  // ---- 한밤의 경매: 셋 가운데 하나만 거짓말을 한다. 말을 견주어 거짓말쟁이를 고른다. 세 판 ----
  const NAMES = ['왼뿔이', '외눈이', '털보'];
  const SAYS = i => [0, 1, 2].flatMap(k => [ // 도깨비 i가 할 수 있는 말: [글, 참인가(상자 b, 거짓말쟁이 j)]
    [k === i ? '달 조각은 내 상자에 있지!' : `달 조각은 ${NAMES[k]} 상자에 있어.`, b => b === k], [k === i ? '내 상자는 비었어.' : `${NAMES[k]} 상자는 비었어.`, b => b !== k],
    ...(k === i ? [] : [[`${NAMES[k]}가 거짓말쟁이야!`, (b, j) => j === k], [`${NAMES[k]}는 참말만 해.`, (b, j) => j !== k]])]);
  const worlds = L => { const out = []; for (let b = 0; b < 3; b++) for (let j = 0; j < 3; j++) if (L.every((s, i) => !!s[1](b, j) === (i !== j))) out.push(j); return out; };
  const auction = {
    worlds, SAYS,
    start(W) { W.on = false; },
    deal(W) { for (;;) { const L = [0, 1, 2].map(i => { const S = SAYS(i); return S[Math.floor(rng() * S.length)]; }), w = worlds(L); if (w.length && w.every(j => j === w[0])) { W.says = L.map(s => s[0]); W.liar = w[0]; break; } } W.cur = 1; W.st = 'ask'; W.n = 0; },
    use(W) {
      if (!W.on) return gap(at(D().auction), 95) ? { label: '경매에 끼어들기', fn: () => { P.open(W); auction.deal(W); sfx.drum(); } } : null;
      return { label: '거짓말쟁이로 찍기', fn: () => { if (W.st !== 'ask') return; W.st = W.cur === W.liar ? 'won' : 'lost'; W.n = 0; W.st === 'won' ? sfx.quest() : sfx.broke(); } };
    },
    update(W, dt) {
      if (!W.on || !P.tied(W, dt, '경매 자리를 떴다')) return; W.n += dt;
      if (W.st === 'won') { if (W.n < 1.3) return; workDone(count(), '거짓말쟁이를 찾았다 · 다음 물건이 나온다'); if (going()) auction.deal(W); else W.on = false; return; }
      if (W.st === 'lost') { if (W.n > 2.4) auction.deal(W); return; }
      const k = P.tapped(W); if (k === 'ArrowLeft') W.cur = (W.cur + 2) % 3; else if (k === 'ArrowRight') W.cur = (W.cur + 1) % 3; if (k) sfx.ok();
    },
    busy: P.busy,
    target(W) { return W.on ? null : { ...at(D().auction), label: '경매 자리' }; },
    stand(L, t, near) { const o = at(D().auction); if (near(o.x, o.y)) L.push({ y: o.y - 20, d: () => { if (MAPART.prop('play-auction-lots', o.x, o.y - 20, { sh: 108 })) return; const q = P.brush(o.x, o.y - 20); shadowAt(o.x, o.y - 20, 108); for (let i = 0; i < 3; i++) { const a = -57 + i * 39; q(INK, a, -33, 36, 33); q('#8a5a34', a + 3, -30, 30, 27); q('#c89058', a + 3, -30, 30, 6); q('#e8c050', a + 15, -21, 6, 9); } } }); },
    sprites(W, L, t, near) { auction.stand(L, t, near); }, after(L, t, near) { auction.stand(L, t, near); },
    hud(W) {
      if (!W.on) return; const t = W.T;
      P.board(`한밤의 경매 · ${count() + 1}/3`, W.st === 'ask' ? `셋 가운데 하나만 거짓말을 한다 · 좌우로 고르고 ${KEYN()}` : W.st === 'won' ? `들켰다! ${NAMES[W.liar]}의 말이 거짓이었다` : `${NAMES[W.liar]}가 거짓말쟁이였다 · 새 판을 벌인다`, q => {
        if (!BOARDART.bg('bg-auction', P.PW, P.PH, { dy: -12 })) { q('#1a1420', 0, 0, P.PW, P.PH); q('#6a4428', 0, 318, P.PW, 82); q('#96643a', 0, 318, P.PW, 6); } glowAt(360, 160, 330, [255, 170, 80], 0.25);
        const sp = A.SPR.club && A.SPR.club.idle; for (let i = 0; i < 3; i++) { const x = 126 + i * 234, on = i === W.cur, bad = W.st !== 'ask' && i === W.liar, hop = on && W.st === 'ask' ? Math.round(Math.abs(Math.sin(t * 5)) * 3) * 3 : 0;
          if (on) glowAt(x, 230, 120, [255, 210, 110], 0.5); if (sp) { ctx.imageSmoothingEnabled = false; const k = Math.min(4, 132 / sp.h); ctx.drawImage(sp.c, x - sp.w * k / 2, 306 - hop - sp.h * k, sp.w * k, sp.h * k); }
          if (i === 0) q('#e8e0c0', x - 30, 165 - hop, 9, 18); if (i === 1) { q(INK, x - 12, 195 - hop, 27, 12); } if (i === 2) q('#6a4a2c', x - 18, 216 - hop, 36, 18);
          q(INK, x - 111, 24, 222, 102); q(bad ? '#ffd0c0' : '#f4ead4', x - 108, 27, 216, 96); const s = W.says[i], c = s.indexOf(' ', 7), two = s.length > 11 && c > 0; text(two ? s.slice(0, c) : s, x, two ? 60 : 75, 18, '#2a1c14', 'center', true); if (two) text(s.slice(c + 1), x, 90, 18, '#2a1c14', 'center', true);
          q(INK, x - 27, 312, 54, 39); q('#a87040', x - 24, 315, 48, 33); q('#e8c050', x - 3, 324, 6, 12); textO(NAMES[i], x, 372, 18, on ? UI.gold : UI.text, 'center', true); if (on) q('#ffe08a', x - 30, 387, 60, 6); }
      });
    },
  };
  return { signal, thaw, mix, auction };
})();
