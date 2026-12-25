// PROTOTYPE - NOT FOR PRODUCTION
// 조작 안내 (HELP-001): 잠시 멈춤 창 아래에 조작 키를 적고, 새로 시작할 때 한 번 알린다.
// index.html보다 먼저 읽고, 부를 때 그쪽의 box·text·textFit·toast·tune을 쓴다.
const HELP = (() => {
  /** 단축키 표(keys.js의 K)가 있으면 바꾼 키를 그대로 따르고, 없으면 처음 자리를 적는다 */
  const FIRST = { roll: 'Space', act: 'F', slash: 'Z', x: 'X', c: 'C', seal: 'V', potion: 'A', ally: 'S', art: 'D', unite: 'G', home: 'T', quest: '1', map: 'Tab', pause: 'P', sound: 'O' };
  const key = id => typeof K === 'function' ? K(id) : FIRST[id];
  /** 멈춤 창을 이만큼 위로 올려 안내 자리를 낸다 */
  const UP = 108;

  /** 자판: [키, 하는 일, 아직 못 쓰면 true] 네 칸씩 */
  const pcItems = () => { const no = !jobT(), late = s => s + (no ? ' (전직 뒤)' : ''); return [
    ['방향키', '이동'], [key('roll'), '구르기'], [key('act'), '말 걸기'], [key('quest'), '할 일'],
    [key('slash'), '공격'], [key('x'), xName()], [key('c'), cName()], [key('seal'), '봉인 부적'],
    [key('ally'), '동료기'], [key('art'), late('비기'), no], [key('unite'), late('합동기'), no], [key('potion'), '약재'],
    [key('home'), '귀환 부적'], [key('map'), '지도'], [key('pause'), '멈춤'], [key('sound'), '소리'],
  ]; };
  /** 휴대폰: 버튼 이름으로 두 칸씩 */
  const touchItems = () => [
    ['왼쪽 끌기', '이동'], ['베기', '누르고 있으면 계속 공격'],
    ['구르기', '피하기'], ['봉인', '약해진 요괴 옆에서 나타나요'],
    [jobT() ? '필살' : '동료기', jobT() ? '길게 누르면 골라 쓰기' : '동료의 큰 기술'], ['약재', '체력이 줄면 나타나요'],
  ];

  function draw() {
    const tch = isTouchUI(), L = tch ? touchItems() : pcItems(), cols = tch ? 2 : 4, x0 = 286, y0 = 490, w = 708, h = 216, cw = (w - 40) / cols, rh = tch ? 38 : 29, size = tch ? 18 : 15;
    box(x0, y0, w, h); textO('조작 안내', W / 2, y0 + 24, 20, UI.gold, 'center', true);
    L.forEach(([k, s, no], i) => {
      const x = x0 + 20 + (i % cols) * cw, y = y0 + (tch ? 62 : 58) + Math.floor(i / cols) * rh;
      text(k, x, y, size, no ? UI.dim : UI.gold, 'left', true); ctx.font = `bold ${size}px ${FONT}`; const kw = ctx.measureText(k).width + 8;
      textFit(s, x + kw, y, size, cw - kw - 8, no ? UI.dim : UI.text);
    });
    const note = tch ? ['진행은 이 브라우저에 저절로 저장돼요'] : [`${key('slash')} 키는 누르고 있으면 계속 공격해요 · 요괴는 체력이 적을수록 잘 봉인돼요`, '진행은 이 브라우저에 저절로 저장돼요'];
    note.forEach((s, i) => text(s, W / 2, y0 + h - 18 - (note.length - 1 - i) * 24, tch ? 17 : 15, UI.dim));
  }
  /** 새로 시작해 첫 동료를 고른 뒤 한 번 */
  const hint = () => toast(keyN(`이동은 방향키, 도움말은 ${key('pause')}`, '왼쪽 화면을 끌어 이동, 도움말은 메뉴 버튼'), UI.text, tune.help_hint_t);
  return { UP, draw, hint };
})();
