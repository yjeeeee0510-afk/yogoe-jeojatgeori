// PROTOTYPE - NOT FOR PRODUCTION
// 보스 봉인 (TO100-DEV-001, 봉인부 계획: 보스 재료 A안, 동료 A안). 레벨 100에 고급 봉인부 하나와 그 보스의 재료 하나를 갖고 싸우면, 보스 체력이 바닥일 때 봉인(E) 자리가 '보스 봉인'이 된다.
//   누르면 도장 셋이 차례로 찍히고, 그동안 쓰러지지 않으면 반드시 성공한다. 쓰러지면 봉인부와 재료는 그대로다. 봉인한 보스는 다시 나오고 이긴 보상도 받는다.
//   보스마다 한 마리만 가질 수 있고, 한 번에 한 마리만 데리고 다닌다. 밤의 보스는 낮의 보스와 같은 보스로 친다. 숫자는 config.js의 bseal_*.
// 동료가 된 보스는 kind가 'b_이름'이다. window.YOKAI와 EVOLVE에는 눈에 안 띄게(세지 않게) 넣어 도감·주간 도전에 섞이지 않는다.
window.BSEAL = (() => {
  // 이름, 속성, 재료 이름표, [체력, 공격] 치우침, 때리는 사이(초), 거리, 필살기 [이름, 모양, 자리, 반지름, 배율, 멈춤], 그림 높이, 그리기
  const KB = {
    fox: { name: '구미호', type: '불', mat: 'fox', r: [0.9, 1.1], cd: 1.4, far: true, sk: ['아홉 꼬리 불길', 'ring', 'target', 130, 1.5], h: 270, draw: (f, t) => drawFox(0, 0, foxPx(), f.face, t, 9, f.act > 0, false, f) },
    bul: { name: '불가사리', type: '나무', mat: 'bul', r: [1.2, 0.85], cd: 1.7, sk: ['쇠 발굽', 'ring', 'self', 170, 1.3, true], h: 252, draw: (f, t) => drawBul(Object.assign(f, { armor: 1, melt: 0 }), t) },
    imugi: { name: '이무기', type: '물', mat: 'imugi', r: [1, 1], cd: 1.5, sk: ['용소 소용돌이', 'pull', 'self', 200, 1.4], h: 236, draw: (f, t) => drawImugi(f, t) },
    sangun: { name: '산군', type: '나무', mat: 'sangun', r: [0.95, 1.05], cd: 1.3, sk: ['산울림 덮치기', 'leap', 'target', 120, 1.6], h: 172, draw: (f, t) => drawSangun(f, t) },
    ogong: { name: '괴오공', type: '나무', mat: 'goeogong', r: [1.05, 0.95], cd: 1.4, sk: ['발밑 땅파기', 'leap', 'target', 115, 1.5, true], h: 300, draw: (f, t) => drawOgong(f, t) },
    yeoksin: { name: '역신', type: '물', mat: 'yeoksin', r: [0.95, 1.05], cd: 1.5, far: true, sk: ['역병 안개', 'ring', 'self', 190, 1.4], o: f => ({ act: f.act > 0 }) },
    bulgae: { name: '불개', type: '불', mat: 'bulgae', r: [0.9, 1.1], cd: 1.2, sk: ['해 뱉기', 'ring', 'target', 125, 1.6], o: f => ({ act: f.act > 0, walk: f.walk }) },
    geumdwaeji: { name: '금돼지', type: '나무', mat: 'goldpig', r: [1.2, 0.85], cd: 1.6, sk: ['황금 들이받기', 'leap', 'target', 110, 1.4, true], o: f => ({ act: f.act > 0, thick: 1, walk: f.walk }) },
    keunbaem: { name: '큰 뱀', type: '물', mat: 'snake', r: [1.1, 0.92], cd: 1.5, sk: ['굴바람 꼬리', 'ring', 'self', 180, 1.4], o: f => ({ act: f.act > 0 }) },
    jigwi: { name: '지귀', type: '불', mat: 'jigwi', r: [0.85, 1.15], cd: 1.3, far: true, sk: ['불 발자국', 'ring', 'target', 130, 1.6], o: f => ({ robe: true, act: f.act > 0, walk: f.walk }) },
    geogu: { name: '거구귀', type: '물', mat: 'geogu', r: [1.15, 0.9], cd: 1.6, sk: ['들이마시기', 'pull', 'self', 210, 1.4], o: f => ({ jaw: f.act > 0 ? 1 : 0.15, walk: f.walk }) },
    geurimja: { name: '그림자', type: '물', mat: 'shadow', r: [0.9, 1.1], cd: 1.3, sk: ['그림자 덮기', 'leap', 'target', 125, 1.6], h: 236, draw: (f, t) => window.BOSSX.geurimja.body('sangun', 0, 0, f.face, t, { act: f.act > 0, walk: f.walk > 0 }) },
    dongbang: { name: '동방삭', type: '나무', mat: 'styx', r: [1, 1], cd: 1.4, far: true, sk: ['삼천 년 웃음', 'ring', 'self', 190, 1.4, true], o: f => ({ age: 1, act: f.act > 0, walk: f.walk }) },
  };
  const id = k => 'b_' + k, of = kind => typeof kind === 'string' && kind.startsWith('b_') ? KB[kind.slice(2)] : null, hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true });
  const C = n => window.CONFIG[n].value, day = k => k.replace(/N$/, '');
  for (const k in KB) { const o = KB[k], [skill, shape, at, r, mult, stun] = o.sk, m = C('bseal_mult');
    hide(window.YOKAI, id(k), { name: o.name, type: o.type, hp: Math.round(C('bseal_hp') * o.r[0] * m), atk: C('bseal_atk') * o.r[1] * m * o.cd / 1.4, speed: 120, range: o.far ? 240 : 70, cd: o.cd, xp: 0, gold: 0, ranged: !!o.far, bossAlly: true });
    hide(window.EVOLVE, id(k), { name: o.name, skill, shape, at, r, mult, stun }); }
  const matId = k => (KB[day(k)] || {}).mat, matName = i => bossMatName(i), live = () => state.raid && state.raid.boss && !state.raid.boss.dead && KB[day(state.raid.kind)] ? state.raid : null;
  const open = R => !(R.boss.under > 0) && !R.men && foes().includes(R.boss); // 숨거나 나뉜 보스는 다시 나올 때까지 기다린다
  const owned = k => [...state.party, ...state.box].some(m => m.kind === id(day(k)));
  const PIC = { yeoksin: 'yeoksin', bulgae: 'bulgae', geumdwaeji: 'geumdwaeji', keunbaem: 'keunbaem', jigwi: 'jigwi_robe', geogu: 'geogu', dongbang: 'dong1' };
  const D = {
    KB, is: m => !!of(m.kind), kind: k => !!of(k), owned,
    /** 그 보스를 봉인하는 데 모자란 것들 */
    lack(k) { const out = [], p = state.p, i = matId(k); if (owned(k)) return ['이미 봉인한 보스']; if (p.lv < tune.lv_max) out.push(`레벨 ${tune.lv_max}`); if (sealN(3) < 1) out.push('고급 봉인부 1개'); if (!((mk().b[i] || 0) >= 1)) out.push(`${matName(i)} 1개`); return out; },
    /** 지금 봉인을 시작할 수 있나 */
    ready() { const R = live(), f = R && R.boss; return !!R && !R.bs && !(R.away > 0) && !state.p.dead && f.hp <= f.hpMax * tune.bseal_at && open(R) && dist(state.p, f) < tune.bseal_r && !D.lack(R.kind).length; },
    /** 봉인을 눌렀다. 보스 봉인으로 다루었으면 true */
    press() {
      const R = live(); if (!R) return false; if (R.bs) return true; const p = state.p, f = R.boss;
      if (D.ready()) { R.bs = { t: 0, n: 0 }; p.cd.seal = 0.5; p.act = 0.2; p.pose = tune.cast_pose; sfx.throwSeal(); toast('도장 셋이 찍힐 때까지 쓰러지지 마세요!', SEAL_COL[3], 3); events.push({ t: 'bseal_try', kind: R.kind }); return true; }
      if (state.enemies.some(e => !e.dead && e.st !== 'seal' && dist(p, e) <= tune.seal_range)) return false; // 보스가 부른 요괴는 여느 때처럼 봉인한다
      if (p.lv < tune.lv_max) return false; const L = D.lack(R.kind); p.cd.seal = 0.5;
      toast(L.length ? (owned(R.kind) ? '이미 봉인한 보스다' : `보스를 봉인하려면 ${L.join(', ')}가 더 있어야 한다`.replace(/개가 더/, '개가 더').replace(/(\d)가 더/, '$1이 더')) : f.hp > f.hpMax * tune.bseal_at ? `체력을 ${Math.round(tune.bseal_at * 100)}% 아래로 줄이면 봉인할 수 있다` : '조금 더 가까이, 보스가 나와 있을 때 누르세요', UI.dim, 2.5); return true;
    },
    /** 보스가 맞은 바로 뒤 (hurtFoe). 봉인할 준비가 된 사냥꾼 앞에서는 바닥난 체력으로 잠시 버틴다. 도장이 찍히는 동안에는 쓰러지지 않는다 */
    hold(f) {
      const R = live(); if (!R || f !== R.boss) return; if (R.bs) { f.hp = Math.max(1, f.hp); return; }
      if (f.hp > f.hpMax * tune.bseal_at || D.lack(R.kind).length) return;
      if (R.bh === undefined) { R.bh = tune.bseal_wait; toast(`${KB[day(R.kind)].name}의 기운이 다했다! ${keyN(KJ('seal', '을/를'), '[보스 봉인]을')} 누르면 봉인한다`, SEAL_COL[3], 4); sfx.quest(); }
      if (R.bh > 0) f.hp = Math.max(f.hp, Math.max(1, Math.round(f.hpMax * tune.bseal_floor)));
    },
    /** 보스전이 흐르는 동안 (raidUpdate) */
    tick(dt) {
      const R = live(); if (!R) return; if (!R.bs) { if (R.bh > 0 && open(R)) R.bh -= dt; return; } const f = R.boss, S = R.bs; if (state.p.dead) { R.bs = null; return; }
      S.t += dt; if (S.t < tune.bseal_stamp * (S.n + 1)) return; S.n++; state.fx.push({ k: 'stamp', x: f.x, y: f.y - 60, t: 0, life: 1 }); sfx.wobble(); state.shake = 5; pop(f.x, f.y - 160, ['', '하나!', '둘!', '셋!'][S.n], SEAL_COL[3], 30);
      if (S.n >= 3) D.done(R);
    },
    done(R) {
      const k = day(R.kind), f = R.boss, i = matId(k), m = Object.assign(newMon(id(k), tune.lv_max), { evo: true, evo2: true }); sealAdd(3, -1); if (!sealN(3) && sealUp().pick === 3) sealUp().pick = 1; mk().b[i]--; state.stats.seals++; R.bs = null;
      const room = state.party.length < tune.ally_max && !state.party.some(D.is); if (room) { state.party.push(m); syncAllies(); } else state.box.push(m);
      sfx.sealed(); sfx.rare(); burst(f.x, f.y - 60, SEAL_COL[3], 60, 420); pop(f.x, f.y - 190, `${KB[k].name} 봉인!`, UI.gold, 32); addChat(null, `${josa(KB[k].name, '을/를')} 봉인했습니다`, UI.gold);
      toast(room ? `${josa(KB[k].name, '이/가')} 동료가 되었다!` : `${josa(KB[k].name, '은/는')} 보관함으로 (${keyN(K('allies') + ' 동료', '동료')} 창에서 바꾸기)`, UI.gold, 5); events.push({ t: 'bsealed', kind: k });
      f.hp = 0; bossDown(); save(); // 봉인해도 이긴 것이다: 보상과 기록은 그대로
    },
    /** 보스는 한 번에 한 마리만 (syncAllies가 부른다). 새로 데려온 쪽이 남는다 */
    one() {
      const L = state.party.filter(D.is); if (L.length < 2) return; const old = L.find(m => state.allies.some(a => a.m === m)) || L[0]; state.party = state.party.filter(m => m !== old); state.box.push(old);
      toast(`보스는 한 번에 한 마리만 데리고 다닌다 · ${josa(KB[old.kind.slice(2)].name, '은/는')} 보관함으로`, UI.dim, 3.5);
    },
    // ---- 그림: 보스의 그림을 작게 줄여 쓴다 (임시, TEMP-ART.md) ----
    tall: k => KB[k].h || (MOTION.has(PIC[k]) ? MOTION.set(PIC[k]).tall * 2 : window.BOSSX[k].top || 150), // 새 그림(motion.js)은 그 그림의 키로
    body(k, f, t) { const o = KB[k]; if (o.draw) o.draw(f, t); else window.BOSSX[k].body(0, 0, f.face, t, { ...o.o(f), src: f }); },
    at(k, x, y, s, f, t) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(s, s); D.body(k, f, t); ctx.restore(); },
    draw(a, t) {
      const k = a.kind.slice(2), h = tune.bseal_tall, f = a.bf || (a.bf = { x: 0, y: 0, phase: 1, hurt: 0, walk: 0, tele: null, trail: Array.from({ length: 100 }, (_, i) => ({ x: i * 1.5, y: -i * 1.2 })) }); f.face = a.face; f.act = a.act; f.walk = a.walk; f.hurt = a.hurt;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.1 * Math.sin(t * 2.4); ctx.drawImage(glowSpr(220, 168, 255), a.x - 80, a.y - 110, 160, 150); ctx.restore();
      D.at(k, a.x, a.y, h / D.tall(k), f, t); chiefMark(a.x, a.y - h - 14); bar(a.x - 30, a.y + 8, 60, 5, a.hp / allyStats(a.m).hpMax, null, UI.hp);
    },
    portrait(kind, cx, cy, size, dim) {
      const k = kind.slice(2), x = Math.round(cx - size / 2), y = Math.round(cy - size / 2), col = TYPE_COL[KB[k].type], s = size * 1.25 / D.tall(k); ctx.save(); ctx.fillStyle = INK; ctx.fillRect(x - 3, y - 3, size + 6, size + 6); ctx.fillStyle = A.shade(col, -0.45); ctx.fillRect(x, y, size, size);
      ctx.beginPath(); ctx.rect(x, y, size, size); ctx.clip(); if (dim) ctx.globalAlpha *= 0.45; D.at(k, cx, y + size * 1.12, s, { x: 0, y: 0, face: 1, act: 0, walk: 0, hurt: 0, phase: 1, tele: null, trail: [] }, 0); ctx.restore();
    },
    /** 보스 머리 위의 안내와 도장 셋 */
    over(t) {
      const R = live(); if (!R) return; const f = R.boss, y = f.y - D.tall(day(R.kind)) - 46;
      if (R.bs) { const w = 132, q = Math.min(1, R.bs.t / (tune.bseal_stamp * 3)); for (let i = 0; i < 3; i++) { if (i < R.bs.n) seal(f.x - 48 + i * 48, y - 26, 40, '봉'); else { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = SEAL_COL[3]; ctx.lineWidth = 3; ctx.strokeRect(f.x - 66 + i * 48, y - 44, 36, 36); ctx.restore(); } } bar(f.x - w / 2, y + 6, w, 8, q, null, SEAL_COL[3]); }
      else if (D.ready()) textO(`${keyN(K('seal') + ' ', '')}보스 봉인!`, f.x, f.y + 44 - (Math.floor(t * 3) % 2) * 6, 26, SEAL_COL[3], 'center', true);
    },
  };
  return D;
})();
