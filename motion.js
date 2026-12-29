// PROTOTYPE - NOT FOR PRODUCTION
// 새 요괴 22종과 보스 다섯(큰 뱀, 거구귀, 지귀, 동방삭)의 걷기·공격 그림 (iteration 116, YOKAI-MOTION-001). 몽달귀와 보스 불개·금돼지는 iteration 117 (yo16.js, yo16s.js). 물귀신·달걀귀·팔척귀·둔갑쥐·걸귀와 보스 역신은 iteration 122 (yo17.js, yo17s.js). 걷기만 더한 22종은 iteration 124 (yo18.js, yo18s.js).
// 그림은 yo15s.js(절반 크기)와 yo15.js(촘촘한 그림), 만드는 법은 samples/yokai-motion-01/export.py.
// 임시 그림을 새 그림으로 바꾸기만 한다: 맞는 높이(hitH)와 떠 있는 높이(float)는 임시 그림의 값을 그대로 물려받는다. 그림을 못 풀면 임시 그림이 남는다.
window.MOTION = (() => {
  const BOSS = {}, GLIDE = new Set('water dalgyal geolgwi mongdal sondol singiru yonggari songaksi saette geuseunsae dochaebi myodusa sanmae sammae gaekgwi kkamagwi keunbaem jigwi_robe'.split(' ')); // 발로 걷지 않는 것: 간 거리 대신 시간으로 넘긴다
  const PERCH = new Set(['sammae', 'kkamagwi']); // 서 있을 때는 땅에 내려앉는다
  /** 판 하나를 장마다 나눈다 */
  async function cut(k, Y = window.YO15S) {
    const B = Y[k], im = new Image(); im.src = 'data:image/webp;base64,' + B.d; await im.decode(); const out = {};
    B.f.forEach((f, i) => {
      const mk = () => { const c = document.createElement('canvas'); c.width = B.w; c.height = B.h; return [c, c.getContext('2d')]; }, [c, g] = mk(), [w, q] = mk();
      g.drawImage(im, i % 4 * B.w, Math.floor(i / 4) * B.h, B.w, B.h, 0, 0, B.w, B.h); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffffff'; q.fillRect(0, 0, B.w, B.h);
      out[f] = { c, white: w, w: B.w, h: B.h, by: B.by, hi: DENSE.on ? { k, f, by: B.by } : undefined };
    });
    return out;
  }
  async function build(k) {
    const a = await cut(k), b = window.YO15S[k + '_a'] ? await cut(k + '_a') : {}, pick = (o, n) => Object.keys(o).filter(f => f.startsWith(n)).map(f => o[f]), own0 = pick(a, 'walk'), walks = own0.length ? own0 : pick(a, 'idle'), acts = pick(b, 'atk'), own = pick(a, 'idle'), idles = own.length ? own : walks.slice(0, 4), M = window.YO15S[k];
    return { mot: true, idle: idles[0], idles, walk: walks[0], walks, act: acts[2], acts, foot: M.foot, tall: M.tall, glide: GLIDE.has(k), perch: PERCH.has(k) };
  }
  // 서 있는 그림이 yo14.js에 있는 요괴 19종과 이무기, 산군, 괴오공의 걷기 (iteration 124, YOKAI-WALK-001, yo18.js). 떠다니거나 기는 것은 시간에 맞춰, 나머지는 간 거리에 맞춰 넘긴다
  const DRIFT = new Set('wisp eoduk yeongno changgwi ineo imugi ogong'.split(' ')), PACE = { toad: 3, jang: 1.8, dokgak: 1.8, samjok: 2.4, jangja: 1.8, geuseun: 2, jangsan: 1.3, sammokgu: 1.2, gangcheol: 1.4, sangun: 1.3 }; // PACE: 한 장에 가는 거리(키의 0.1배)를 몇 배로. 네 장으로 뛰거나 몸이 긴 것은 멀리 간다
  async function gaits(SPR) {
    await Promise.all(Object.keys(window.YO18S || {}).map(async n => {
      const k = n.slice(0, -2), s = SPR[k]; if (!s || s.placeholder) return;
      try { const o = await cut(n, window.YO18S), walks = Object.values(o); s.walks = walks; s.gait = { walks, tall: window.YO18S[n].tall * (PACE[k] || 1), glide: DRIFT.has(k) }; } catch (e) { console.warn('걷기 그림을 못 풀어 서 있는 그림으로 걷습니다', k, e); }
    }));
  }
  /** 걷는 장: 발로 걷는 요괴는 실제로 나아간 만큼 넘겨서 발이 미끄러지지 않게 한다 */
  function stride(o, set, moving, x, y, px) {
    if (o._mt !== state.t) {
      const dt = o._mt === undefined ? 0 : Math.max(0, Math.min(0.1, state.t - o._mt)), d = o._mx === undefined ? 0 : Math.hypot(x - o._mx, y - o._my);
      if (moving) o._mw = (o._mw || 0) + (set.glide || d < 0.01 || d > 60 ? dt * (set.glide ? 7 : 8) : Math.min(d / (set.tall * px * 0.1), dt * 16));
      if (set.perch) o._ml = (o._ml || 0) + ((moving ? 1 : 0) - (o._ml || 0)) * Math.min(1, dt * 9);
      o._mt = state.t; o._mx = x; o._my = y;
    }
    return set.walks[Math.floor(o._mw || 0) % set.walks.length];
  }
  /** 공격 장: 예고하는 동안 움츠리기 → 치켜들기, 닿는 순간 내지르기 → 돌아오기. 공격 중이 아니면 null */
  function strike(o, set) { const T = o.tele ? !o.tele.by || o.tele.by === o ? o.tele : null : o._tele; // 헛것이 손을 뻗을 때(by) 진짜는 움츠리지 않는다 (그믐 역신, 헛것은 _tele)
    if ((o.act || 0) > (o._ma || 0)) o._mm = o.act; o._ma = o.act || 0;
    if (o.act > 0) return set.acts[o.act > (o._mm || o.act) * 0.45 ? 2 : 3];
    return T ? set.acts[(T.t || 0) / (T.dur || 1) < 0.45 ? 0 : 1] : null;
  }
  const DYED = new Map(); /** 불꽃이나 금빛 털을 다른 빛깔로 바꾼 장 (그믐 보스). name은 색 셋의 이름 */
  const dyed = (sp, name, cols) => { DENSE.RAMP[name] = cols; let by = DYED.get(sp); if (!by) DYED.set(sp, by = {}); return by[name] = by[name] || { ...sp, c: DENSE.ramp(sp.c, cols), hi: sp.hi && { ...sp.hi, col: name } }; };
  const ice = sp => dyed(sp, 'ice', ['#5ab0f4', '#e4f8ff', '#2c5cb0']);
  const breath = (set, x) => set.idles[(Math.floor(state.t * (set.idles[0] === set.walks[0] ? 4.5 : 3) + x * 0.013) % set.idles.length + set.idles.length) % set.idles.length];
  return {
    /** 임시 그림을 새 그림으로 바꾼다. sprites4.js가 임시 그림을 다 만든 뒤에 부른다 */
    async install(SPR) {
      const keys = Object.keys(window.YO15S || {}).filter(k => !k.endsWith('_a')); if (window.YO15S && window.YO15S.water && SPR.water) SPR.water.placeholder = true; // 물귀신은 옛 도트를 새 그림으로 바꾼다
      await Promise.all(keys.map(async k => {
        try { const s = await build(k), old = SPR[k]; if (!old) { BOSS[k] = s; return; } if (!old.placeholder) return;
          s.hitH = old.hitH || old.idle.h; if (old.float) s.float = old.float; SPR[k] = s; } catch (e) { console.warn('새 요괴 그림을 못 풀어 임시 그림을 씁니다', k, e); }
      }));
      await gaits(SPR);
    },
    /** 여느 요괴와 동료의 지금 장과 떠오른 정도 (drawActor) */
    actor(o, set, x, y, px, moving) { const w = stride(o, set, moving, x, y, px), a = strike(o, set); return { sp: a || (moving ? w : breath(set, x)), lift: set.perch ? (a ? 0 : o._ml || 0) : 1 }; },
    /** 걷기만 따로 있는 요괴(gait)의 걷는 장. 서 있으면 null. 넘긴 장 수를 세려고 서 있을 때도 부른다 */
    gait(o, set, x, y, px, moving) { const w = set.gait && stride(o, set.gait, moving, x, y, px); return moving && w || null; },
    has: k => !!BOSS[k], set: k => BOSS[k], ice, dyed,
    /** 보스 자신(예고와 걸음)을 보고 고른 장. o.act만 있으면 공격 자세를 차례로 */
    pose(k, f, t, act) { const S = BOSS[k], mv = f && walking(f), w = f && stride(f, S, mv, f.x, f.y, 2); return f && strike(f, S) || (mv ? w : act && !f ? S.acts[Math.floor(t * 4) % 4] : breath(S, 0)); },
    /** 보스를 그린다. 새 그림이 없으면 false (부른 쪽이 코드로 그린 옛 그림을 그린다).
     *  o.src 보스 자신(예고와 걸음을 본다), o.sp 장을 정해 줄 때, o.act 예고 없이 공격 자세, o.flash 맞은 순간, o.tint 덧입힐 색 */
    boss(k, x, y, face, t, o) {
      const S = BOSS[k]; if (!S) return false; const f = o.src; let sp = o.sp;
      if (!sp && f) { const mv = walking(f), w = stride(f, S, mv, f.x, f.y, 2); sp = strike(f, S) || (mv ? w : null); }
      if (!sp) sp = o.act ? S.acts[Math.floor(t * 4) % 4] : breath(S, 0);
      if (!o.bareFoot) shadowAt(x, y, S.foot * 1.7);
      spr(sp, x + (o.dx || 0), y + (o.dy || 0), 2, face < 0 ? -1 : 1);
      if (o.tint) spr(tinted(sp, o.tint), x + (o.dx || 0), y + (o.dy || 0), 2, face < 0 ? -1 : 1, false, 0.38);
      if (o.flash) spr(sp, x + (o.dx || 0), y + (o.dy || 0), 2, face < 0 ? -1 : 1, true, 0.5);
      return true;
    },
  };
})();
