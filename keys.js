// PROTOTYPE - NOT FOR PRODUCTION
// 단축키 표 (SETTINGS-001). 자판의 자리와 화면에 적는 키 이름은 모두 여기서 나온다. config.js보다 먼저 읽는다.
//
// 새 키를 더할 때: 아래 KEY_LIST에 한 줄을 넣는다. 그러면 동작·환경설정 창·저장이 함께 따라온다.
//   id    안내 글에서 부르는 이름
//   key   처음 자리 (event.code). 다른 줄과 겹치면 안 된다
//   roam  돌아다닐 때의 동작, win 창이 열렸을 때의 동작 (없으면 null). 게임 안에서 pressed('…')로 받는 이름이다
//   name  환경설정 창에 보이는 이름, sub 창에서 하는 일
// 안내 글에는 글자를 바로 적지 말고 K('x') → X, KJ('x', '을/를') → X를, KJ('x', '으로/로') → X로 를 쓴다.
const KEY_LIST = [
  { id: 'slash', key: 'KeyZ', roam: 'KeyZ', win: 'KeyZ', name: '공격', sub: '결정' },
  { id: 'x', key: 'KeyX', roam: 'KeyX', win: 'KeyX', name: '기술 1', sub: '둘째 버튼' },
  { id: 'c', key: 'KeyC', roam: 'KeyC', win: 'Escape', name: '기술 2', sub: '닫기' },
  { id: 'seal', key: 'KeyV', roam: 'KeyE', win: 'Seal', name: '봉인 부적', sub: '봉인부·약재 고르기' },
  { id: 'roll', key: 'Space', roam: 'Space', win: 'Space', name: '구르기', sub: '결정' },
  { id: 'potion', key: 'KeyA', roam: 'KeyQ', win: 'Sort', name: '약재 먹기', sub: '동료 정렬' },
  { id: 'ally', key: 'KeyS', roam: 'KeyR', win: 'Lock', name: '동료기', sub: '동료 잠그기' },
  { id: 'art', key: 'KeyD', roam: 'KeyV', win: 'ToOrb', name: '비기', sub: '구슬로 바꾸기' },
  { id: 'unite', key: 'KeyG', roam: 'KeyF', win: 'Feed', name: '합동기', sub: '구슬 주기' },
  { id: 'act', key: 'KeyF', roam: 'Enter', win: 'Enter', name: '말 걸기', sub: '결정' },
  { id: 'home', key: 'KeyT', roam: 'KeyT', win: null, name: '귀환 부적 (두 번)' },
  { id: 'dex', key: 'KeyQ', roam: 'Menu0', win: 'Menu0', name: '도감 창' },
  { id: 'allies', key: 'KeyW', roam: 'Menu1', win: 'Menu1', name: '동료 창' },
  { id: 'gear', key: 'KeyE', roam: 'Menu2', win: 'Menu2', name: '장비 창' },
  { id: 'hunter', key: 'KeyR', roam: 'Menu3', win: 'Menu3', name: '사냥꾼 창' },
  { id: 'mats', key: 'KeyB', roam: 'Menu4', win: 'Menu4', name: '가방' },
  { id: 'quest', key: 'Digit1', roam: 'Quest', win: 'Quest', name: '할 일 창' },
  { id: 'map', key: 'Tab', roam: 'Map', win: 'Tab', name: '지도', sub: '닫기' },
  { id: 'pause', key: 'KeyP', roam: 'KeyP', win: 'KeyP', name: '잠시 멈춤' },
  { id: 'sound', key: 'KeyO', roam: 'KeyM', win: 'KeyM', name: '소리 켜기/끄기' },
];
/** 도감·동료·장비·사냥꾼·가방 창(TABS)의 순서대로 */
const TAB_KEY_IDS = ['dex', 'allies', 'gear', 'hunter', 'mats'];
/** 늘 그대로인 자판: 바꿀 수 없다. 무엇을 바꿔도 이것으로 움직이고 고르고 닫을 수 있다 */
const KEYS_FIXED = { ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', Enter: 'Enter', NumpadEnter: 'Enter', Escape: 'Escape' };
/** 덤으로 듣는 자판: 다른 단축키로 골라 쓰면 그쪽이 먼저다 */
const KEYS_SPARE = { KeyM: ['Map', '지도'], Numpad1: ['Quest', '할 일 창'] };
/** 첫 화면에서만 쓰는 자판 (바꿀 수 없다). T는 save-code.js가 받는다 */
const KEYS_TITLE = { KeyN: 'KeyN', KeyS: 'Set', KeyT: null };

/** 환경설정: 저장과 따로 이 기기에 남는다. 바꾼 것만 적는다 */
const PREF_KEY = 'yogoe-jeojatgeori-settings';
const PREF = (() => {
  let d = null; try { d = JSON.parse(localStorage.getItem(PREF_KEY)); } catch (e) { /* 읽지 못하면 처음 설정 */ }
  d = d && typeof d === 'object' ? d : {}; const pct = v => Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v / 10) * 10)) : 100;
  return { keys: d.keys && typeof d.keys === 'object' ? d.keys : {}, vol: pct(d.vol), bgm: pct(d.bgm), shake: [0, 1, 2].includes(d.shake) ? d.shake : 0, muted: d.muted === true };
})();
function prefSave() { try { localStorage.setItem(PREF_KEY, JSON.stringify(PREF)); } catch (e) { /* 저장을 못 하는 브라우저면 이번만 */ } }

// ---- 자판 이름: [화면 이름, 좁은 칸의 이름, 받침 (0 없음, 1 있음, 2 ㄹ)] --------------------------------
const KEY_NAME = { Space: ['Space', 'Spc', 0], Tab: ['Tab', 'Tab', 1], ShiftLeft: ['왼쪽 Shift', 'Sft', 0], ShiftRight: ['오른쪽 Shift', 'Sft', 0], Minus: ['-', '-', 0], Equal: ['=', '=', 2], BracketLeft: ['[', '[', 0], BracketRight: [']', ']', 0], Backslash: ['\\', '\\', 0],
  Semicolon: [';', ';', 1], Quote: ["'", "'", 0], Comma: [',', ',', 0], Period: ['.', '.', 0], Slash: ['/', '/', 0], Backquote: ['`', '`', 1] };
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') KEY_NAME['Key' + c] = [c, c, 'LR'.includes(c) ? 2 : 'MN'.includes(c) ? 1 : 0];
[1, 2, 0, 1, 0, 0, 1, 2, 2, 0].forEach((b, n) => { KEY_NAME['Digit' + n] = [String(n), String(n), b]; KEY_NAME['Numpad' + n] = ['숫자판 ' + n, 'N' + n, b]; });
/** 단축키로 고를 수 있는 자판인가 */
const keyUsable = code => Object.prototype.hasOwnProperty.call(KEY_NAME, code);

// ---- 지금의 자리 ---------------------------------------------------------------------------
let KEY_OF = {}, KEY_BY = {}; // id → 자판, 자판 → 그 줄
/** 바꾼 것을 먼저 앉히고 나머지는 처음 자리에. 새로 생긴 키의 자리를 이미 쓰고 있으면 빈 자판을 준다 */
function keysBuild() {
  KEY_OF = {}; KEY_BY = {}; const put = (b, code) => { KEY_OF[b.id] = code; KEY_BY[code] = b; };
  for (const b of KEY_LIST) { const c = PREF.keys[b.id]; if (keyUsable(c) && !KEY_BY[c]) put(b, c); }
  for (const b of KEY_LIST) if (!KEY_OF[b.id] && !KEY_BY[b.key]) put(b, b.key);
  for (const b of KEY_LIST) if (!KEY_OF[b.id]) put(b, [...KEY_LIST.map(o => o.key), ...Object.keys(KEY_NAME).filter(c => /^(Key|Digit)/.test(c) && !KEYS_SPARE[c])].find(c => !KEY_BY[c]));
}
keysBuild();
function keysStore() { PREF.keys = Object.fromEntries(KEY_LIST.filter(b => KEY_OF[b.id] !== b.key).map(b => [b.id, KEY_OF[b.id]])); prefSave(); }
/** 자리를 바꾼다. 다른 단축키가 쓰던 자판이면 둘이 서로 바꾼다 */
function keySet(id, code) {
  const was = KEY_OF[id], other = KEY_BY[code]; if (!keyUsable(code) || was === code) return;
  KEY_OF[id] = code; if (other) KEY_OF[other.id] = was; keysStore(); keysBuild();
}
function keysReset() { PREF.keys = {}; prefSave(); keysBuild(); }
/** 누른 자판이 하는 일. where: 'title' | 'roam' | 'boat' | 'win' */
function keyAction(code, where) {
  if (KEYS_FIXED[code]) return KEYS_FIXED[code]; if (code === 'Backspace') return where === 'roam' ? undefined : 'Escape';
  if (where === 'title' && code in KEYS_TITLE) return KEYS_TITLE[code] || undefined;
  const b = KEY_BY[code]; if (!b) return KEYS_SPARE[code] && KEYS_SPARE[code][0];
  if (where === 'boat' && b.win === 'Escape') return undefined; // 배에서는 C를 잘못 눌러 건너뛰지 않게
  return (where === 'roam' ? b.roam : b.win) || undefined;
}

// ---- 안내 글 ------------------------------------------------------------------------------
/** 지금 키의 이름 */
const K = id => KEY_NAME[KEY_OF[id]][0];
/** 좁은 칸에 적는 이름 */
const KS = id => KEY_NAME[KEY_OF[id]][1];
function keyJosa(code, pair) { const [n, , b] = KEY_NAME[code], [has, no] = pair.split('/'); return (/^Digit/.test(code) ? '숫자 ' : '') + n + (b === 1 || (b === 2 && has !== '으로') ? has : no); }
/** 조사를 붙인 이름: KJ('act', '을/를') → F를 */
const KJ = (id, pair) => keyJosa(KEY_OF[id], pair);
/** 기술 둘을 함께: X·C */
const KXC = () => `${K('x')}·${K('c')}`;
/** 첫 화면의 시작 키: 첫 화면이 따로 쓰는 자판과 겹치면 Enter로 알린다 */
const KSTART = () => KEY_OF.act in KEYS_TITLE ? 'Enter' : K('act');
