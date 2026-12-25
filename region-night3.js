// PROTOTYPE - NOT FOR PRODUCTION
// 저잣거리의 깊은 밤(82~88) (TO100-DEV-001): 등 자리, 레벨, 퀘스트, 이야기, 부탁, 사람들 말. 땅과 요괴 무리는 낮의 저잣거리 것을 index.html이 넘겨준다.
// 규칙: 쓰러뜨린 요괴는 그림자로 한 번 더 일어선다. 켜 둔 길가의 등 곁에서 쓰러뜨리면 그대로 끝나고, 일어선 그림자도 그 빛 안에서는 금방 스러진다 (사냥꾼의 등불로는 모자란다). 수치는 config.js 「저잣거리의 깊은 밤」
// 이야기 네 마디: 그림자를 잃은 마을 → 밤을 붙든 자리 → 네 임자 → 임자 없는 그림자. 마지막 그림자가 물가로 걸어가 황천나루로 이어진다
window.JEOJAT_NIGHT = J => {
  const WORK = { tread: [[42, 10], [28, -6], [45, -5]], match: [35, 33] };
  const QUESTS = [
    { id: 'n_field10', title: '두 번 쓰러뜨리기', lv: 82, text: '들판의 요괴를 10마리 물리치세요 (그림자로 다시 일어서요. 켜 둔 등 곁에서는 한 번에 끝나요)', kind: 'kill', zone: '들판', n: 10, at: [33, 18], xpF: 0.18, gold: 2500, seals: 10 },
    { id: 'n_tread3', title: '그림자밟기', lv: 83, text: '달아난 마을 사람들의 그림자 셋을 밟아 돌려보내세요', kind: 'tread', n: 3, at: WORK.tread[0], xpF: 0.17, gold: 2550, potions: 6 },
    { id: 'n_bambooboss', title: '이름을 부르는 대숲', lv: 84, text: '대숲의 어둑시니 우두머리 물리치기 (등을 켜고 싸우면 한 번에 끝나요)', kind: 'boss', target: 'eoduk', n: 1, at: [22, 76], xpF: 0.18, gold: 2600, gear: 3 },
    { id: 'n_match4', title: '그림자 맞추기', lv: 85, text: '등불에 비친 그림자를 보고 임자를 찾아 주세요', kind: 'match', n: 4, at: WORK.match, xpF: 0.17, gold: 2650, ward: true },
    { id: 'n_valley10', title: '용소의 검은 물', lv: 86, text: '용소 계곡의 요괴를 10마리 물리치세요', kind: 'kill', zone: '용소 계곡', n: 10, at: [74, 43], xpF: 0.18, gold: 2700, seals: 10 },
    { id: 'n_geurimja', title: '네 그림자', lv: 88, text: '법당의 그믐 그림자 물리치기 (약점이 모습마다 바뀌어요)', kind: 'raid', boss: 'geurimja', n: 1, at: [32.5, 15], xpF: 0, gold: 0 },
  ];
  const STORY = [
    { npc: 'hunjangN', title: '그림자를 잃은 마을', lv: 82, hint: '들판의 요괴를 물리치고 선비에게 가 보세요', goal: { kind: 'kill', zone: '들판', n: 6 }, lines: [
      '돌아왔구먼. 자네가 처음 칼을 받아 간 자리가 바로 여기였지. 그런데 발밑을 좀 보게나.',
      '등불을 켜도 우리에게는 그림자가 없네. 사흘 전에 모두 일어나 걸어 나갔어.',
      '그림자가 떠나니 밤이 가질 않네. 닭도 울다 말고 고개를 갸웃한다네.',
      '들판의 요괴부터 살펴 주게. 쓰러뜨려도 그림자가 다시 일어선다더군. 등을 켜고 싸우는 게 좋을 걸세.'] },
    { npc: 'seonbiN', title: '밤을 붙든 자리', lv: 84, hint: '대숲의 요괴를 물리치고 포졸에게 가 보세요', goal: { kind: 'kill', zone: '대숲', n: 8 }, reward: { potions: 6, gold: 1500 }, lines: [
      '제 그림자는 시를 읊으며 나갔습니다. 저보다 운을 잘 맞추더군요. 그게 더 분합니다.',
      '그림자들이 모두 한쪽으로 갔습니다. 대숲을 돌아 법당 쪽입니다.',
      '거기서 무언가가 그림자를 이불처럼 덮고 있습니다. 그래서 해가 못 올라오는 게지요.',
      '대숲에 남은 것들을 치워 주십시오. 길이 트이면 포졸 나리가 법당 문을 열어 줄 겁니다.'] },
    { npc: 'pojolN', title: '네 임자', lv: 86, hint: '법당의 그믐 그림자를 물리치세요', goal: { kind: 'boss', key: 'geurimja' }, open: 'lair', lines: [
      '법당 안을 들여다보고 왔소. 꼬리 아홉 개가 보이더니, 쇠 껍질이 보이고, 뿔이 보이고, 줄무늬가 보였소.',
      '맞소. 그대가 이 동네에서 이긴 넷이오. 몸은 졌는데 그림자가 진 줄을 모르는 게요.',
      '그림자는 칼로 베이지 않소. 석등을 켜면 길게 누울 테니, 그때 밟으시오. 어릴 때 하던 그 놀이처럼.',
      '문을 열어 두었소. 나는… 문을 지키겠소. 안이 아니라 밖에서.'] },
    { npc: 'hunjangN', title: '임자 없는 그림자', lv: 88, hint: '', goal: null, end: true, reward: { gold: 4200, gear: 3, xpF: 0.2 }, lines: [
      '보게, 내 그림자가 돌아왔네. 조금 살이 쪘어. 어디서 뭘 먹고 다녔는지.',
      '다들 제 것을 찾았는데 하나가 남았네. 갓을 쓰고 지팡이를 짚은 그림자야. 이 마을 사람이 아니지.',
      '그것이 누구도 돌아보지 않고 물가로 걸어갔네. 강 건너에서 누가 이름을 부르는 것처럼.',
      '물안개 너머에 나루가 하나 있다네. 산 사람은 가지 않는 나루. 황천나루라고들 하지. 서두르지는 말게. 거기는 다들 언젠가 가는 곳이니.'] },
  ];
  const ERRANDS = {
    hunjangN: { name: '훈장', hello: '밤이 기네. 옛이야기라도 하나 하고 가게나.', ask: '어떻게 하겠나?', steps: [
      { title: '빛 안에서 끝내기', lv: 82, lines: ['아이들이 묻더구먼. 어두운 데서 쓰러진 것은 왜 다시 일어나느냐고.', '손에 든 등불은 작아서 안 되고, 길가의 등이라야 그림자가 숨을 데가 없네. 켜 둔 등 곁에서 요괴 6마리만 쓰러뜨려 보여 주겠나.'],
        goal: { kind: 'act', k: 'bright', n: 6 }, hint: '길가의 등을 켜고 그 곁에서 요괴 6마리 쓰러뜨리기', done: '옳거니! 오늘 글공부는 이걸로 하세.', reward: { gold: 2300, xpF: 0.15, seals: 10 } },
      { title: '연못가의 물소리', lv: 83, lines: ['연못가에서 빨래 방망이 소리가 나는데 빨래하는 사람이 없네.', '연못가의 요괴를 8마리만 물리쳐 주게.'],
        goal: { kind: 'kill', zone: '연못가', n: 8 }, hint: '연못가에서 요괴 8마리', done: '방망이 소리가 그쳤네. 빨래는 그대로더군.', reward: { gold: 2400, xpF: 0.15, potions: 6 } },
      { title: '붓이 남긴 먹', lv: 86, lines: ['그림자를 갈면 먹이 된다는 옛말이 있네. 떨어진 조각을 갈아 보았더니 참말이더군.', '딱 한 번 쓸 만큼이야. 무엇을 써 주면 좋겠나?'],
        choice: [
          { name: '익힐 재주를 적는다', desc: '보상: 재주 한 점 더, 꺼지지 않는 불씨', reply: '글씨가 마르기 전에 외우게. 그림자 먹은 새벽이면 날아간다네.', reward: { talent: 1, ember: 1, xpF: 0.15 } },
          { name: '받을 값을 적는다', desc: '보상: 엽전 4800, 꺼지지 않는 불씨', reply: '허허, 솔직해서 좋구먼. 적힌 대로 주지.', reward: { gold: 4800, ember: 1, xpF: 0.15 } }] },
    ] },
    seonbiN: { name: '선비', hello: '밤공기에 시가 잘 붙습니다. 앉으시지요.', ask: '어느 쪽이 좋겠습니까?', steps: [
      { title: '일어선 그림자 지우기', lv: 83, lines: ['일어선 그림자를 등불 가까이 데려가면 눈처럼 녹습니다. 아름답기까지 하더군요.', '등이 없으면 두 번 베는 수밖에요. 시로 옮기려 하니 6번만 보여 주십시오.'],
        goal: { kind: 'act', k: 'fade', n: 6 }, hint: '그림자로 일어선 요괴를 6번 물리치기 (등이 꺼진 곳에서 일어서요)', done: '“등불 앞에 눈 한 줌.” 여섯 번째에야 나왔습니다.', reward: { gold: 2350, xpF: 0.15, potions: 6 } },
      { title: '설령의 흰 그림자', lv: 86, lines: ['눈 위의 그림자는 푸르다고 합니다. 확인하러 갔다가 창귀에게 쫓겨 왔습니다.', '설령의 요괴를 10마리만 물리쳐 주십시오. 다시 가 보겠습니다. 이번에는 뛰어서요.'],
        goal: { kind: 'kill', zone: '설령', n: 10 }, hint: '설령에서 요괴 10마리', done: '푸르더군요. 정말로요. 고맙습니다.', reward: { gold: 2600, xpF: 0.15, seals: 10 } },
      { title: '시 한 수 값', lv: 87, lines: ['제 그림자가 돌아와서 시를 한 수 두고 갔습니다. 저보다 나아서 팔기로 했습니다.', '도와주신 분께 먼저 여쭙니다. 값을 나눌까요, 원본을 드릴까요?'],
        choice: [
          { name: '원본을 받는다', desc: '보상: 보랏빛일 수 있는 장비, 달 뜬 우물물', reply: '족자 뒤에 숨긴 것이 있더군요. 그림자가 드리는 선물인가 봅니다.', reward: { gear: 3, moon: 1, xpF: 0.15 } },
          { name: '값을 나눈다', desc: '보상: 엽전 5000, 달 뜬 우물물', reply: '반은 그대 몫, 반의반은 제 몫, 나머지는 그림자 몫입니다.', reward: { gold: 5000, moon: 1, xpF: 0.15 } }] },
    ] },
  };
  const MORE = [['들판', null, ['club', 'wisp', 'toad'], 2, 23, 3], ['들판', null, ['toad', 'toad', 'club'], 2, 23, 14], ['들판', null, ['club', 'club', 'wisp'], 3, 48, 20], ['들판', null, ['toad', 'wisp', 'club'], 2, 23, 21], ['연못가', null, ['water', 'toad', 'water'], 4, 54, 33], ['연못가', null, ['water', 'water', 'toad'], 4, 57, 3]]; // 낮에는 처음 오는 이를 위해 성긴 두 곳을 밤에는 더 채운다
  const D = { id: 'jeojat', region: Object.fromEntries(Object.keys(J).filter(k => k !== 'xpCap' && k !== 'zoneCap').map(k => [k, J[k]])), PACKS: [...J.PACKS, ...MORE], POSTS: [], LAIR_POSTS: [], name: '저잣거리' }; // xpCap은 읽을 때 계산하는 값이라 옮기지 않는다
  const lvOf = v => v <= 2 ? 82 : v <= 5 ? 83 : v <= 7 ? 84 : v <= 10 ? 85 : v <= 14 ? 86 : v <= 16 ? 87 : 88;
  const N = NIGHT.make(D, { lv: [82, 88], altar: [37.4, 38], xpCap: 89, open: () => !!state.bossWon.geogu, WORK, PLAY: window.PLAY_JEOJAT, QUESTS, STORY, ERRANDS, bossKey: 'geurimja', BOSS: { key: 'geurimja', name: '그믐 그림자', type: '불', lv: 88, xpF: 0.3, gold: 7000, at: [32.5, 8] }, lair: { zone: '법당', open: '법당 문이 열렸다', chat: '법당 문이 열렸습니다! 마을 북쪽 법당으로 가세요' },
    goalAt: { '들판': [33, 18, '들판'], '대숲': [20, 60, '대숲'], '연못가': [57, 30, '연못가'], '용소 계곡': [74, 43, '용소 계곡'], '설령': [96, 40, '설령'], geurimja: [32.5, 15, '법당'] },
    lamps: window.JEOJAT_LAMPS, levels: Object.fromEntries(Array.from({ length: 20 }, (_, i) => [i, lvOf(i)])), zoneLv: { '들판': 82, '연못가': 83, '고갯길': 83, '대숲': 85, '용소 계곡': 86, '설령': 87 },
    boost: { wisp: [11, 4.4, 180], water: [7.5, 3.2, 180], jang: [4.5, 2.5, 185], club: [4.8, 2.1, 185], toad: [6.6, 2.6, 180], jangsan: [3.6, 1.9, 190], eoduk: [4.1, 2.1, 190], dokgak: [2.7, 1.6, 190], yeongno: [3.4, 1.7, 195], dueok: [2.2, 1.4, 195], gangcheol: [2.3, 1.35, 195], changgwi: [2.4, 1.5, 195], sammokgu: [2.2, 1.45, 195] },
    SMALLTALK: { hunjangN: ['그림자는 게으른 줄 알았더니 걸음이 빠르더구먼.', '등을 켜고 싸우게. 두 번 싸울 걸 한 번에 끝낸다네.'], seonbiN: ['밤이 길면 시도 길어집니다. 그건 좀 걱정입니다.', '그림자가 없으니 몸이 가볍군요. 허전한 쪽으로요.'], pojolN: ['순찰 중이오. 그림자도 없이 순찰하니 영 폼이 안 나오.', '일어선 그림자는 길가의 등에 약하오. 명심하시오.'] } });
  N.LAIR_LAMPS = [[26.6, 5.8], [38.4, 5.8], [30, 12.3], [35, 12.3]]; // 법당 마당에 늘 서 있던 석등 넷
  /** lit: 켜 둔 길가의 등 곁인가. rise: 그 밖에서 쓰러졌으면 그림자로 한 번 일으킨다. 일으켰으면 true */
  const lit = e => NIGHT.posts().some((o, i) => { if (!(NIGHT.S().lit[i] > 0)) return false; const a = NIGHT.lampAt(o); return Math.hypot(a.x - e.x, (a.y - e.y) * 1.1) < tune.night_post_r; });
  const rise = e => {
    const on = lit(e); if (e.shade || on) { errandEvent(e.shade ? 'fade' : 'bright'); return false; }
    e.shade = true; e.hp = Math.max(1, Math.round(e.hpMax * tune.shade_hp)); e.ghost = e.hp; e.stun = Math.max(e.stun || 0, tune.shade_stun); e.tele = null; e.rush = null; e.prowl = 0; burst(e.x, e.y - 30, '#8a60e0', 26, 220); pop(e.x, e.y - 110, '그림자가 일어섰다', '#c8a8ff', 18); sfx.wave();
    if (!state.shadeHint) { state.shadeHint = true; toast('쓰러진 요괴가 그림자로 다시 일어섰다 · 길가의 등을 켜고 그 곁에서 쓰러뜨리면 한 번에 끝난다', '#d8c8ff', 7); } return true;
  };
  /** 빛 안의 그림자는 금방 스러진다 */
  const hit = e => e.shade && lit(e) ? tune.shade_lit : 1;
  Object.assign(N.region, { rise, hit, bots: false, LAIR_LAMPS: N.LAIR_LAMPS, NPCS: N.region.NPCS.map(n => ['jumoN', 'smithN', 'peddlerN'].includes(n.id) ? { ...n, id: n.id.slice(0, -1) } : n) }); // 주막·대장간·보따리 장수는 밤에도 연다
  return N;
};
window.JEOJAT_LAMPS = [[31, 19], [40, 16], [48, 13], [31, -4], [48, -6], [57, 38], [57, 14], [56, -3], [-8, 35], [5, 16], [13, 18], [-11, 26], [-2, 5], [4, -8], [13, 61], [49, 54], [-9, 57], [1, 73], [22, 79], [46, 76], [59, 72], [65, 40], [73, 39], [82, 39], [68, 55], [79, 65], [70, 67], [73, 81], [81, 81], [92, 29], [100, 34], [107, 44], [88, 55], [100, 58], [116, 7], [126, 29], [114, 61], [93, 76], [115, 86], [-6, 82], [8, 85], [28, 69], [52, 84], [57, 60], [124, 50], [123, 70], [90, 63], [128, 3]]; // 길가의 등: 무리마다 하나쯤, 여덟 칸 넘게 띄웠다
