// PROTOTYPE - NOT FOR PRODUCTION
// 저장 옮기기: 이 브라우저의 저장을 글자로 꺼내고, 다른 기기에서 꺼낸 글자를 넣는다. 서버는 쓰지 않는다.
// 첫 화면에서만 연다 (버튼 또는 T). index.html의 SAVE_KEY와 scene을 쓴다.
(() => {
  const TAG = '요괴저장1:', KEEP = SAVE_KEY + '-before-paste';
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const pipe = async (u, T, how) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new T(how))).arrayBuffer());
  const sum = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };

  /** 저장 글(JSON)을 옮길 글자로 바꾼다. 줄이기를 못 하는 브라우저에서는 줄이지 않고 담는다. */
  async function pack(json) {
    const raw = new TextEncoder().encode(json), z = typeof CompressionStream === 'function';
    const body = (z ? 'z' : 'r') + b64(z ? await pipe(raw, CompressionStream, 'deflate') : raw);
    return `${TAG}${body}.${sum(body)}`;
  }
  /** 옮긴 글자를 저장 글(JSON)로 되돌린다. 잘렸거나 저장이 아니면 까닭을 담아 던진다. */
  async function unpack(text) {
    const s = String(text).replace(/\s+/g, ''), m = /^요괴저장1:([zr][A-Za-z0-9+/=]+)\.([a-z0-9]+)$/.exec(s.normalize('NFC'));
    if (!m || sum(m[1]) !== m[2]) throw new Error('글자가 빠졌거나 저장 글자가 아니에요. 처음부터 끝까지 다시 복사해 주세요.');
    if (m[1][0] === 'z' && typeof DecompressionStream !== 'function') throw new Error('이 브라우저가 오래되어 읽을 수 없어요. 브라우저를 새로 고쳐 깔아 주세요.');
    const u = un64(m[1].slice(1)), json = new TextDecoder().decode(m[1][0] === 'z' ? await pipe(u, DecompressionStream, 'deflate') : u), d = JSON.parse(json);
    if (!d || !Number.isFinite(d.lv) || d.lv < 1 || !Number.isFinite(d.xp) || !Array.isArray(d.party) || !d.gear) throw new Error('이 게임의 저장이 아니에요.');
    return json;
  }
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const about = json => { try { const d = JSON.parse(json); return `레벨 ${d.lv}, 엽전 ${d.gold}, 동료 ${(d.party || []).length + (d.box || []).length}마리`; } catch (e) { return '읽을 수 없는 저장'; } };

  const css = document.createElement('style');
  css.textContent = `#svb{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:14px;z-index:60;display:none}
#svw{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(8,8,18,.72);padding:10px;box-sizing:border-box}
#svw>div{background:#1b1826;border:3px solid #c89a58;color:#f2e8d8;width:min(620px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:16px 20px}
#svw h2{margin:0 0 6px;font-size:22px;color:#ffd078}#svw p{margin:6px 0;font-size:15px;line-height:1.45}
#svw textarea{width:100%;height:64px;box-sizing:border-box;font-size:16px;background:#0f0d18;color:#f2e8d8;border:1px solid #7a6a58;resize:none;user-select:text;-webkit-user-select:text}
#svb,#svw button{font:inherit;font-size:16px;min-height:44px;padding:0 16px;margin-right:8px;background:#33283a;color:#ffe0b8;border:2px solid #c89a58;cursor:pointer;touch-action:manipulation}
#svw button:focus-visible,#svb:focus-visible,#svw textarea:focus-visible{outline:3px solid #ffd078}#svw button:disabled{opacity:.45}#svw #svm{min-height:22px;color:#9ce0ff}`;
  document.head.appendChild(css);
  const btn = document.createElement('button'); btn.id = 'svb'; btn.textContent = '저장 옮기기 (T)';
  const win = document.createElement('div'); win.id = 'svw'; win.setAttribute('role', 'dialog'); win.setAttribute('aria-label', '저장 옮기기');
  win.innerHTML = `<div><h2>저장 옮기기</h2><p id="svi"></p><button id="svc">저장 글자 복사</button>
<p>다른 기기에서 복사한 글자를 여기에 붙여 넣으세요.</p><textarea id="svt" spellcheck="false" autocomplete="off" aria-label="저장 글자"></textarea>
<p id="svm" role="status"></p><button id="svp">이 저장 넣기</button><button id="svu">넣기 전으로</button><button id="svx">닫기 (Esc)</button></div>`;
  document.body.append(btn, win);
  const $ = id => document.getElementById(id), say = s => { $('svm').textContent = s; };
  let sure = null; // 지금 저장을 덮기 전에 한 번 더 누르게 한다
  const calm = () => { sure = null; $('svp').textContent = '이 저장 넣기'; };
  const look = () => { const s = read(SAVE_KEY); $('svi').textContent = s ? `이 기기의 저장: ${about(s)}` : '이 기기에는 아직 저장이 없어요.'; $('svc').disabled = !s; $('svu').style.display = read(KEEP) ? '' : 'none'; };
  const open = () => { look(); say(''); calm(); $('svt').value = ''; win.style.display = 'flex'; ($('svc').disabled ? $('svt') : $('svc')).focus(); };
  const close = () => { win.style.display = 'none'; btn.blur(); };
  btn.onclick = open; $('svx').onclick = close; $('svt').oninput = calm;
  $('svc').onclick = async () => {
    const s = await pack(read(SAVE_KEY)); $('svt').value = s; calm();
    try { await navigator.clipboard.writeText(s); say(`복사했어요 (${s.length}자). 메모나 나에게 보내는 메시지에 붙여 두세요.`); }
    catch (e) { $('svt').focus(); $('svt').select(); say('아래 글자를 모두 골라 두었어요. 직접 복사해 주세요.'); }
  };
  $('svp').onclick = async () => {
    try {
      const json = await unpack($('svt').value), now = read(SAVE_KEY);
      if (now && sure !== json) { sure = json; $('svp').textContent = '네, 바꿀게요'; say(`넣을 저장: ${about(json)}. 이 기기의 저장(${about(now)})과 바뀌어요. 한 번 더 누르면 넣습니다.`); return; }
      if (now) localStorage.setItem(KEEP, now); // 지금 저장은 한 벌 남긴다
      localStorage.setItem(SAVE_KEY, json); calm(); $('svt').value = ''; look(); say('넣었어요. 닫고 이어하기를 누르세요.');
    } catch (e) { calm(); say(e instanceof SyntaxError || e instanceof TypeError ? '저장 글자를 읽지 못했어요. 다시 복사해 주세요.' : e.message); }
  };
  $('svu').onclick = () => { try { const old = read(KEEP), now = read(SAVE_KEY); localStorage.setItem(SAVE_KEY, old); if (now) localStorage.setItem(KEEP, now); calm(); look(); say('넣기 전 저장으로 되돌렸어요.'); } catch (e) { say('되돌리지 못했어요.'); } };
  // 첫 화면은 아무 데나 누르면 시작하므로, 이 창과 버튼에서 난 누름은 게임으로 보내지 않는다
  for (const el of [btn, win]) for (const t of ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchend', 'click', 'keyup']) el.addEventListener(t, e => e.stopPropagation());
  for (const el of [btn, win]) el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } });
  addEventListener('keydown', e => { if (scene === 'title' && !SETTINGS.on && e.code === 'KeyT' && win.style.display !== 'flex' && !e.repeat && !e.ctrlKey && !e.metaKey) { e.preventDefault(); e.stopImmediatePropagation(); open(); } }, true);
  (function vis() { const on = scene === 'title' && !SETTINGS.on ? 'block' : 'none'; if (btn.style.display !== on) { btn.style.display = on; const tch = isTouchUI(); btn.textContent = tch ? '저장 옮기기' : '저장 옮기기 (T)'; $('svx').textContent = tch ? '닫기' : '닫기 (Esc)'; if (on === 'none') close(); } requestAnimationFrame(vis); })();
  window.SAVE_CODE = { pack, unpack };
})();
