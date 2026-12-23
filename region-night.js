// PROTOTYPE - NOT FOR PRODUCTION
// 깊은 밤의 장승골(42~46)과 소금나루(46~50) (DEEP-DEV-001): 등 자리, 레벨, 퀘스트, 이야기, 부탁, 사람들 말. 땅은 낮 지역 것을 night.js가 물려받는다
// 이야기 네 마디: 꺼진 당산 등 → 그을린 발자국 → 바다로 간 불 → 새벽. xpF는 그 레벨에서 다음 레벨까지의 몇 배인가
(() => {
  const J = window.REGION_JANGSEUNG, S = window.REGION_SOGEUM;

  // ---- 장승골의 밤 ----
  const JW = { emberFrom: [58.6, 61], ember: [19, 20, 3, 21, 2], wardAt: [22, 75], ward: [[17, 75], [27, 75], [22, 80]] };
  const JQ = [
    { id: 'n_ember5', title: '불씨 나르기', lv: 42, text: '당산 등의 불씨가 꺼지기 전에 장승 다섯의 등을 켜세요', kind: 'ember', n: 5, at: JW.emberFrom, xpF: 0.09, gold: 600, seals: 5 },
    { id: 'n_geuseun8', title: '커지는 그림자', lv: 43, text: '어둠에서 커지는 그슨대를 8마리 물리치세요 (등불 안에서는 작아져요)', kind: 'hunt', target: 'geuseun', n: 8, at: [34, 20], xpF: 0.1, gold: 620, potions: 4 },
    { id: 'n_samjokboss', title: '불 훔치는 개', lv: 44, text: '숯가마 골의 삼족구 우두머리 물리치기', kind: 'boss', target: 'samjok', n: 1, at: [7, 70], xpF: 0.1, gold: 640, gear: 3 },
    { id: 'n_ward3', title: '장승 곁 지키기', lv: 45, text: '세 번 몰려오는 요괴에게서 등 셋을 지키세요', kind: 'ward', n: 3, at: JW.wardAt, xpF: 0.09, gold: 660, ward: true },
    { id: 'n_mine10', title: '갱도의 발소리', lv: 45, text: '옛 광산의 요괴를 10마리 물리치세요', kind: 'kill', zone: '옛 광산', n: 10, at: [110, 20], xpF: 0.11, gold: 680, seals: 6 },
    { id: 'n_ogong', title: '그믐의 지네', lv: 46, text: '지네 굴의 그믐 괴오공 물리치기 (불이 잘 들어요)', kind: 'raid', boss: 'ogongN', n: 1, at: [111.5, 26], xpF: 0, gold: 0 },
  ];
  const JS = [
    { npc: 'janginN', title: '꺼진 당산 등', lv: 42, hint: '장승 고개의 요괴를 물리치고 심마니에게 가 보세요', goal: { kind: 'kill', zone: '장승 고개', n: 6 }, lines: [
      '와 줬군요. 당산제 자정에 등불이 꺼졌어요. 바람 한 점 없었는데요.',
      '등이 꺼지니까 밤이 안 끝나요. 장승들도 깜깜한 데서 눈만 부릅뜨고 있고요.',
      '당산 등에 불씨를 살려 뒀어요. 고개의 장승들에게 옮겨 줘요. 불이 있으면 장승도 덜 무서울 거예요.',
      '고개의 요괴부터 쫓아 주면, 심마니 영감님이 밤에 본 걸 말해 주실 거예요.'] },
    { npc: 'simmaniN', title: '그을린 발자국', lv: 45, hint: '지네 굴의 그믐 괴오공을 물리치세요', goal: { kind: 'boss', key: 'ogongN' }, open: 'lair', reward: { potions: 4, gold: 400 }, lines: [
      '밤눈은 어두워도 이건 보이더구먼. 불에 그을린 발자국이야. 사람 발인데, 밟은 데마다 풀이 탔어.',
      '당산 등을 한 바퀴 돌고, 지네 굴로 갔다가, 바다 쪽으로 내려갔네.',
      '발자국이 지나간 뒤로 죽은 줄 알았던 지네가 다시 울어. 그믐이라 껍질이 더 검네.',
      '굴 안의 장승 넷에 불을 켜 보게. 불빛이 있어야 놈이 솟을 자리가 보일 게야.'] },
    { npc: 'janginN', title: '바다로 간 불', lv: 46, hint: '', goal: null, end: true, reward: { gold: 1200, gear: 3, xpF: 0.1 }, lines: [
      '지네 우는 소리가 그쳤어요. 장승들이 다시 하품을 하더라고요. 정말이에요.',
      '그런데 등은 아직 제 불이 아니에요. 가운데가 비어 있어요. 누가 불의 심지를 가져갔어요.',
      '발자국은 소금나루로 갔대요. 거기 당산 등도 오늘 밤 꺼졌다고, 뱃사공 아저씨가 기별을 보냈어요.'] },
  ];
  const JE = {
    simmaniN: { name: '심마니', hello: '밤에 난 것은 더 말이 없지. 뭘 줄까?', ask: '어떻게 할 텐가?', shop: ['sam', 'charm'], steps: [
      { title: '불씨 도둑', lv: 43, lines: ['등을 켜 두면 다리 셋 달린 놈이 와서 불을 물고 가네. 불씨가 아까워 죽겠어.', '켠 등 곁에서 기다렸다가, 불을 문 삼족구를 쫓아가 쳐 보게. 불씨 2번만 되찾아 주게.'],
        goal: { kind: 'act', k: 'ember', n: 2 }, hint: '불을 문 삼족구를 쳐서 불씨 2번 되찾기', done: '허허, 불씨가 제집을 찾아왔구먼. 오늘 밤은 따습겠어.', reward: { gold: 700, xpF: 0.09, potions: 4 } },
      { title: '하늘에서 꽂히는 것', lv: 44, lines: ['불을 보면 곤두박질치는 새가 있네. 사람 얼굴을 하고서 하는 짓은 나방이야.', '인면조 6마리만 쫓아 주게. 등 곁에서 슬쩍 비키면 제풀에 땅에 박힐 게야.'],
        goal: { kind: 'kind', k: 'inmyeon', n: 6 }, hint: '인면조 6마리', done: '깃털이 한 짐이로구먼. 베개나 하나 만들까.', reward: { gold: 740, xpF: 0.09 } },
      { title: '밤에만 피는 삼', lv: 45, lines: ['자네 등불 덕에 귀한 걸 캤네. 그믐에만 꽃이 피는 삼이야.', '꽃은 하룻밤이면 지네. 어떻게 할 텐가?'],
        choice: [
          { name: '꽃을 달여 마신다', desc: '보상: 재주 한 점 더', reply: '향이 좋지? 밤을 삼키는 맛이라네.', reward: { talent: 1, xpF: 0.09 } },
          { name: '뿌리를 내다 판다', desc: '보상: 엽전 1500', reply: '값을 두둑이 받아 두었네. 세어 보게.', reward: { gold: 1500, xpF: 0.09 } }] },
    ] },
    gapsaN: { name: '착호갑사', steps: [
      { title: '한밤의 순찰', lv: 42, lines: ['밤 순찰은 처음이오. 활은 안 보이면 못 쏘니, 오늘은 그대만 믿겠소.', '솔숲의 요괴를 8마리 물리쳐 주시오. 눈빛이 붉어지면 옆으로 구르시오.'],
        goal: { kind: 'kill', zone: '솔숲', n: 8 }, hint: '솔숲에서 요괴 8마리', done: '눈빛만 보고 피하더군. 범 잡는 데도 그만한 이가 없소.', reward: { gold: 700, xpF: 0.09 } },
      { title: '어둠 속의 부적', lv: 44, lines: ['어둠에서는 활보다 부적이 낫겠소. 붙으면 빛이 나지 않소.', '요괴를 4번 봉인해 보여 주시오.'],
        goal: { kind: 'seal', n: 4 }, hint: '요괴 4번 봉인', done: '부적 네 장이 별 넷 같았소. 잘 보았소.', reward: { gold: 740, xpF: 0.09, seals: 6 } },
      { title: '갑사의 등불', lv: 46, lines: ['날이 새면 나는 한양으로 돌아가오. 짐을 싸다 보니 줄 것이 둘 나왔소.', '하나는 범의 이빨, 하나는 녹봉이오. 하나만 고르시오. 둘 다는 나도 아깝소.'],
        choice: [
          { name: '범의 이빨을 받는다', desc: '보상: 보랏빛일 수 있는 노리개', reply: '범을 만나거든 보여 주시오. 알아볼 거요.', reward: { gear: 3, xpF: 0.09 } },
          { name: '녹봉을 받는다', desc: '보상: 엽전 1600', reply: '정직하군. 그대라면 그럴 줄 알았소.', reward: { gold: 1600, xpF: 0.09 } }] },
    ] },
  };

  // ---- 소금나루의 밤 ----
  const SW = { net: [60, 82], ford: [[12, 82], [25, 77], [13, 73], [31, 65], [17, 63], [34, 53], [43, 53]] };
  const SQ = [
    { id: 'n_jangja6', title: '뻘 속의 가짜 불', lv: 46, text: '등불인 척하는 장자마리를 6마리 물리치세요 (가짜 불은 파랗게 깜빡여요)', kind: 'hunt', target: 'jangja', n: 6, at: [35, 60], xpF: 0.13, gold: 700, seals: 6 },
    { id: 'n_net3', title: '도깨비불 그물', lv: 47, text: '바다 위에 불이 뜬 자리를 외워 그물을 놓으세요', kind: 'net', n: 3, at: SW.net, xpF: 0.12, gold: 720, potions: 4 },
    { id: 'n_ineoboss', title: '흔들리는 노래', lv: 48, text: '갯바위의 인어 우두머리 물리치기 (맞히면 노래가 끊겨요)', kind: 'boss', target: 'ineo', n: 1, at: [131, 80], xpF: 0.14, gold: 740, gear: 3 },
    { id: 'n_ford', title: '물때 건너기', lv: 48, text: '밀물이 오기 전에 등을 켜며 뻘길을 건너세요', kind: 'ford', n: 1, at: SW.ford[0], xpF: 0.12, gold: 760, ward: true },
    { id: 'n_salt10', title: '염전의 긴 부리', lv: 49, text: '염전의 요괴를 10마리 물리치세요', kind: 'kill', zone: '염전', n: 10, at: [40, 25], xpF: 0.14, gold: 780, seals: 6 },
    { id: 'n_yeoksin', title: '그믐의 손님', lv: 50, text: '검은 바위 터의 그믐 역신 물리치기 (나무가 잘 들어요)', kind: 'raid', boss: 'yeoksinN', n: 1, at: [108, 57], xpF: 0, gold: 0 },
  ];
  const SS = [
    { npc: 'sagongN', title: '물 위의 불', lv: 46, hint: '갯벌의 요괴를 물리치고 해녀에게 가 보세요', goal: { kind: 'kill', zone: '갯벌', n: 6 }, lines: [
      '왔는가. 밤바다에 불이 둥둥 떠다녀. 배인 줄 알고 노를 저어 가면 뻘일세.',
      '아까 웬 사람이 물 위를 걸어갔네. 발 디딘 데마다 물이 끓더구먼. 따라가던 불이 여기 다 남았어.',
      '갯벌이 제일 어지러워. 거기부터 가라앉혀 주게. 해녀가 물밑에서 뭘 들었다더군.'] },
    { npc: 'haenyeoN', title: '안개를 삼킨 손님', lv: 48, hint: '검은 바위 터의 그믐 역신을 물리치세요', goal: { kind: 'boss', key: 'yeoksinN' }, open: 'lair', reward: { potions: 4, gold: 450 }, lines: [
      '물밑에서 기침 소리가 났어요. 쫓아낸 손님이 다시 온 거예요.',
      '이번엔 안개가 등불을 삼켜요. 등불이 없으면 손님이 여럿으로 보여요. 다 진짜 같아요.',
      '그런데 그림자는 거짓말을 못 해요. 처용 얼굴 앞에 불을 켜면, 그림자 있는 쪽이 진짜예요.'] },
    { npc: 'sagongN', title: '새벽', lv: 50, hint: '', goal: null, end: true, reward: { gold: 1500, gear: 3, xpF: 0.15 }, lines: [
      '보게, 동쪽이 밝네. 이 나이에 해 뜨는 게 이리 반가울 줄은 몰랐어.',
      '그을린 발자국을 따라가 봤네. 바닷가를 돌아 버려진 궁궐로 들어가더니, 우물 앞에서 끊겼어.',
      '한 사람만 바라보다 불이 되어 버린 이가 있었다지. 이름이 지귀라던가.',
      '우물은 아직 막혀 있네. 열리거든 내 기별하지. 그때까지는 불 끄고 푹 자게.'] },
  ];
  const SE = {
    haenyeoN: { name: '해녀', steps: [
      { title: '노래를 끊는 법', lv: 46, lines: ['밤에는 인어 노래가 더 멀리 가요. 등불이 자꾸 오그라들어요.', '노래할 때 한 번만 맞히면 끊겨요. 3번만 끊어 줄래요?'],
        goal: { kind: 'act', k: 'song', n: 3 }, hint: '노래하는 인어를 맞혀 노래 3번 끊기', done: '조용하니까 내 숨소리가 다 들려요. 고마워요.', reward: { gold: 800, xpF: 0.12, potions: 4 } },
      { title: '밤물의 손', lv: 47, lines: ['물귀신은 밤에 손이 길어져요. 갯바위 쪽이 제일 심해요.', '갯바위의 요괴를 8마리만 쫓아 줘요.'],
        goal: { kind: 'kill', zone: '갯바위', n: 8 }, hint: '갯바위에서 요괴 8마리', done: '내일은 물질하러 갈 수 있겠어요!', reward: { gold: 840, xpF: 0.12, seals: 6 } },
      { title: '밤에 여는 조개', lv: 48, lines: ['그믐에만 입을 여는 조개를 봤어요. 안에 달 조각 같은 게 들었어요.', '하나뿐이에요. 어떻게 할래요?'],
        choice: [
          { name: '조개에게 두고 온다', desc: '보상: 재주 한 점 더', reply: '방금 바다가 한 번 반짝했어요. 봤죠?', reward: { talent: 1, xpF: 0.12 } },
          { name: '꺼내 와서 판다', desc: '보상: 엽전 1700', reply: '뱃사공 아저씨가 후하게 쳐 줬어요. 여기요.', reward: { gold: 1700, xpF: 0.12 } }] },
    ] },
    sogeumjangN: { name: '소금 장수', hello: '밤에도 소금은 짜오. 사시오!', ask: '어찌하시겠소?', shop: ['eojuk', 'saltbag'], steps: [
      { title: '내 등이 아니었소', lv: 46, lines: ['등불인 줄 알고 곁불을 쬐었더니, 등이 나를 보고 씩 웃더이다. 십 년은 감수했소.', '파랗게 깜빡이는 등을 먼저 치시오. 가짜 등 3개만 혼내 주시오.'],
        goal: { kind: 'act', k: 'fake', n: 3 }, hint: '등불인 척하는 장자마리를 3번 먼저 치기', done: '하하! 이번엔 등이 놀랐겠소. 속이 시원하오.', reward: { gold: 800, xpF: 0.12, seals: 6 } },
      { title: '어둠에서 나온 부리', lv: 48, lines: ['몸은 안 보이는데 부리만 쑥 나와 내 갓을 꿰어 갔소. 새로 산 갓이오.', '주둥이닷발 6마리만 쫓아 주시오. 부리 끝이 반짝이면 옆으로 비키시오.'],
        goal: { kind: 'kind', k: 'datbal', n: 6 }, hint: '주둥이닷발 6마리', done: '갓은 구멍이 났지만, 바람이 통해 시원하오.', reward: { gold: 860, xpF: 0.12, potions: 4 } },
      { title: '마지막 가마니', lv: 49, lines: ['해가 뜨면 이 소금이 첫 장에 나가오. 그대 몫으로 한 가마니를 빼 두었소.', '그대로 가져가시겠소, 팔아서 돈으로 드리리까?'],
        choice: [
          { name: '소금으로 받는다', desc: '보상: 봉인부 12, 약재 8', reply: '귀신도 돌아가는 소금이오. 아끼지 말고 뿌리시오.', reward: { seals: 12, potions: 8, xpF: 0.12 } },
          { name: '돈으로 받는다', desc: '보상: 엽전 1800', reply: '값은 제대로 쳤소. 소금 장수가 싱거우면 되겠소.', reward: { gold: 1800, xpF: 0.12 } }] },
    ] },
  };

  window.REGION_JANGSEUNG_NIGHT = NIGHT.make(J, { lv: [42, 46], altar: [59.3, 60.3], xpCap: 50, open: () => !!state.bossWon.keunbaem, lamps: [...J.POSTS, ...J.WORK.raise.to], WORK: JW, PLAY: window.PLAY_NIGHT, QUESTS: JQ, STORY: JS, ERRANDS: JE, bossKey: 'ogongN', BOSS: { key: 'ogongN', name: '그믐 괴오공', type: '나무', lv: 46, xpF: 0.3, gold: 1500, at: [112, 34], time: 'timeOgongN' }, lair: { zone: '지네 굴', open: '지네 굴의 금줄이 풀렸다', chat: '지네 굴의 금줄이 풀렸습니다! 옛 광산 가운데로 가세요' }, goalAt: { '장승 고개': [100, 80, '장승 고개'], ogongN: [111.5, 26, '지네 굴'] },
    levels: { 8: 42, 9: 43, 10: 44, 11: 44, 12: 45, 13: 46, 14: 46 }, zoneLv: { '장승 고개': 42, '솔숲': 43, '숯가마 골': 44, '옛 광산': 45 },
    boost: { geuseun: [1.95, 1.4, 120], inmyeon: [2.2, 1.5, 118], samjok: [1.9, 1.4, 126], jang: [2.7, 1.8, 120], club: [2.9, 1.6, 120], dokgak: [1.7, 1.2, 124], jangsan: [2, 1.4, 120] },
    SMALLTALK: { simmaniN: ['밤 산은 귀로 걷는 게야.', '눈빛이 노라면 두고, 붉으면 피하게.'], janginN: ['장승도 밤에는 옆에 누가 있는 게 좋대요.', '등을 켜 주면 표정이 달라져요. 잘 봐요.'], gapsaN: ['활은 쉬고 있소. 눈은 안 쉬오.', '어둠에 등을 보이지 마시오.'] } });
  window.REGION_SOGEUM_NIGHT = NIGHT.make(S, { lv: [46, 50], altar: [62.5, 47.5], xpCap: 50, fireLamp: true, open: () => !!state.bossWon.ogongN, WORK: SW, PLAY: window.PLAY_NIGHT, QUESTS: SQ, STORY: SS, ERRANDS: SE, bossKey: 'yeoksinN', BOSS: { key: 'yeoksinN', name: '그믐 역신', type: '물', lv: 50, xpF: 0.3, gold: 1800, at: [107, 67], time: 'timeYeoksinN' }, lair: { zone: '검은 바위 터', open: '검은 바위 터의 금줄이 풀렸다', chat: '검은 바위 터의 금줄이 풀렸습니다! 갯바위 가운데로 가세요' }, goalAt: { yeoksinN: [108, 57, '검은 바위 터'] },
    lamps: [[38, 34], [25, 16], [50, 12], [12, 32], [85, 13], [105, 30], [122, 20], [74, 33], [28, 62], [18, 72], [38, 78], [81, 64], [93, 61], [113, 78], [126, 62], [84, 80]],
    levels: { 14: 46, 15: 47, 16: 47, 17: 48, 18: 49, 19: 50 }, zoneLv: { '염전': 46, '갯벌': 47, '솔밭 모래': 47, '갯바위': 48 },
    boost: { jangja: [2, 1.45, 122], datbal: [2, 1.3, 126], ineo: [1.8, 1.3, 130], toad: [4, 2, 118], water: [4.4, 2.3, 118], gangcheol: [1.4, 1.05, 128], yeongno: [2, 1.3, 124] },
    SMALLTALK: { sogeumjangN: ['밤에 파는 소금은 덤이 없소. 어두워서 못 세오.', '등불인지 아닌지는 색을 보시오.'], haenyeoN: ['밤바다는 숨이 더 짧아요.', '노래가 들리면 귀 말고 손을 써요.'], sagongN: ['그믐에는 물이 제일 높고 제일 낮네.', '불이 뜬 자리는 외워 두게. 다시 뜨거든.'] } });
})();
