// PROTOTYPE - NOT FOR PRODUCTION
// 둘째 밤의 설피마을(62~66)과 도깨비 장(66~70) (TO100-DEV-001): 등 자리, 레벨, 퀘스트, 이야기, 부탁, 사람들 말. 땅은 낮 지역 것을 night.js가 물려받는다
// 이야기 네 마디: 달 없는 밤 → 언 입의 개 → 외상으로 산 달 → 달 값. 마지막 조각이 구름 위 고개로 굴러가 구름재로 이어진다
(() => {
  const S = window.REGION_SEOLPI, D = window.REGION_DOKJANG;

  // ---- 설피마을의 밤: 추위가 등불을 줄인다 ----
  const SW = { signal: [55, 24], thaw: [[68, 27], [78, 30], [90, 36]], home: [61.6, 33.5] };
  const SQ = [
    { id: 'n_yagwang8', title: '덕장의 밤손님', lv: 62, text: '야광귀를 8마리 물리치세요 (켜진 등의 구멍을 셀 때 등 뒤에서)', kind: 'hunt', target: 'yagwang', n: 8, at: [37, 64], xpF: 0.11, gold: 1500, seals: 8 },
    { id: 'n_signal3', title: '봉화 읽기', lv: 63, text: '건너편 봉우리에서 깜빡이는 불의 수를 외워 똑같이 답하세요', kind: 'signal', n: 3, at: SW.signal, xpF: 0.1, gold: 1550, potions: 5 },
    { id: 'n_dalgyalboss', title: '얼굴이 둘', lv: 64, text: '얼음 호수의 달걀귀 우두머리 물리치기 (빛 안에 들이면 하나가 돼요)', kind: 'boss', target: 'dalgyal', n: 1, at: [106, 73], xpF: 0.11, gold: 1600, gear: 3 },
    { id: 'n_thaw3', title: '언 길 데우기', lv: 65, text: '모닥불의 불씨로 언 사람 셋을 녹여 마을까지 데려오세요', kind: 'thaw', n: 3, at: SW.thaw[0], xpF: 0.1, gold: 1650, ward: true },
    { id: 'n_peak10', title: '봉우리의 긴 그림자', lv: 65, text: '눈보라 봉우리의 요괴를 10마리 물리치세요', kind: 'kill', zone: '눈보라 봉우리', n: 10, at: [54, 12], xpF: 0.12, gold: 1700, seals: 8 },
    { id: 'n_bulgae', title: '달을 문 개', lv: 66, text: '해 삼킨 터의 그믐 불개 물리치기 (나무가 잘 들어요)', kind: 'raid', boss: 'bulgaeN', n: 1, at: [33, 29], xpF: 0, gold: 0 },
  ];
  const SS = [
    { npc: 'bongsuN', title: '달 없는 밤', lv: 62, hint: '황태 덕장의 요괴를 물리치고 덕장 할멈에게 가 보세요', goal: { kind: 'kill', zone: '황태 덕장', n: 6 }, lines: [
      '또 와 주었구려. 해를 찾아 준 이가 이번에는 달 때문에 오다니, 묘한 일이오.',
      '그믐이 지났는데 달이 돋지 않소. 하늘에 이빨 자국만 남았더이다.',
      '달이 없으니 눈밭이 두 배로 춥소. 등불도 오그라들 게요. 추우면 모닥불 곁에 서시오.',
      '덕장부터 조용히 시켜 주시오. 할멈이 간밤에 짖는 소리를 들었다 하오.'] },
    { npc: 'halmeomN', title: '언 입의 개', lv: 64, hint: '해 삼킨 터의 그믐 불개를 물리치세요', goal: { kind: 'boss', key: 'bulgaeN' }, open: 'lair', reward: { potions: 5, gold: 900 }, lines: [
      '짖는 소리가 아니라 이 부딪는 소리였다우. 딱, 딱, 딱.',
      '불개가 달을 물었어요. 해는 뜨거워서 뱉었는데, 달은 차가워서 입이 얼어붙은 게지.',
      '제 불도 꺼져서 숨에서 얼음이 나온다우. 그 숨이 닿으면 모닥불도 꺼져요.',
      '입을 녹여 줘야 달을 놓을 게요. 불 곁으로 꾀어 봐요. 미운 놈이지만 춥긴 추울 거야.'] },
    { npc: 'bongsuN', title: '굴러간 조각', lv: 66, hint: '', goal: null, end: true, reward: { gold: 2600, gear: 3, xpF: 0.12 }, lines: [
      '보았소? 달이 돌아왔소. 그런데 한 입 베어 문 떡 같구려.',
      '떨어지면서 깨진 조각 하나가 고개 너머로 굴러갔소. 도깨비 장 쪽이오.',
      '반짝이는 건 뭐든 사고파는 곳 아니오. 벌써 값이 붙었을까 걱정이오.',
      '도깨비 장의 당산 등도 꺼졌다 하오. 봉화로 그대가 간다고 일러 두겠소.'] },
  ];
  const SE = {
    halmeomN: { name: '덕장 할멈', hello: '밤바람이 차요. 이거라도 들고 가요.', ask: '어떻게 할래요?', steps: [
      { title: '신발 도둑의 버릇', lv: 62, lines: ['그 신발 도둑은 말이우, 구멍만 보면 세지 않고는 못 배겨요.', '등을 켜 두면 등살 구멍을 세느라 정신이 없다우. 그때 뒤통수를 3번만 때려 줘요.'],
        goal: { kind: 'act', k: 'count', n: 3 }, hint: '등을 켜 두고, 구멍을 세는 야광귀를 등 뒤에서 3번 치기', done: '아이고 시원해라. 내 짚신 값은 했구려.', reward: { gold: 1700, xpF: 0.1, potions: 5 } },
      { title: '얼음 위의 손님', lv: 63, lines: ['얼음 호수에 황태 씻는 구멍을 내야 하는데, 달걀 같은 것들이 자꾸 미끄러져 와요.', '얼음 호수의 요괴를 8마리만 쫓아 줘요.'],
        goal: { kind: 'kill', zone: '얼음 호수', n: 8 }, hint: '얼음 호수에서 요괴 8마리', done: '이제 물소리만 나네. 고마워요.', reward: { gold: 1800, xpF: 0.1, seals: 8 } },
      { title: '달빛에 말린 황태', lv: 65, lines: ['달이 뜨던 마지막 밤에 말린 황태가 딱 한 마리 있다우. 살이 은빛이에요.', '먹으면 몸에 좋고, 팔면 값이 좋지. 어떻게 할래요?'],
        choice: [
          { name: '국을 끓여 먹는다', desc: '보상: 재주 한 점 더', reply: '국물까지 다 마셔요. 달을 마시는 거라우.', reward: { talent: 1, xpF: 0.1 } },
          { name: '장에 내다 판다', desc: '보상: 엽전 3400', reply: '값을 잘 받아 뒀어요. 세어 봐요.', reward: { gold: 3400, xpF: 0.1 } }] },
    ] },
    seolpiN: { name: '설피장이', steps: [
      { title: '하나로 만드는 빛', lv: 62, lines: ['호수에서 똑같은 놈 둘이 나란히 걸어오는데, 어느 쪽 발자국이 진짜인지 모르겠더이다.', '등불을 들고 다가가면 하나가 사라진다 하오. 3번만 해 보여 주시오.'],
        goal: { kind: 'act', k: 'twin', n: 3 }, hint: '어둠에서 둘로 보이는 달걀귀를 빛 안에 3번 들이기', done: '발자국은 하나였구려. 내 눈이 멀쩡해서 다행이오.', reward: { gold: 1700, xpF: 0.1, seals: 8 } },
      { title: '줄어드는 거인', lv: 64, lines: ['거인 발에 맞는 설피를 떴는데, 불가에 오니 발이 줄어서 헐렁하다지 뭐요.', '정말인지 봐야겠소. 팔척귀를 모닥불이나 켠 등 곁으로 꾀어 3번 줄여 보여 주시오.'],
        goal: { kind: 'act', k: 'shrink', n: 3 }, hint: '커진 팔척귀를 불 곁으로 꾀어 3번 줄이기', done: '정말이군! 그럼 설피는 두 벌을 떠야겠소.', reward: { gold: 1800, xpF: 0.1, potions: 5 } },
      { title: '마지막 한 켤레', lv: 66, lines: ['거인 주려던 큰 설피가 남았소. 풀어서 새로 뜨면 쓸 만한 것이 나올 게요.', '그대 것을 떠 드리리까, 아니면 판 값을 나누리까?'],
        choice: [
          { name: '내 것을 떠 달라고 한다', desc: '보상: 보랏빛일 수 있는 장비', reply: '눈밭이든 구름이든 안 빠질 게요.', reward: { gear: 3, xpF: 0.1 } },
          { name: '판 값을 나눈다', desc: '보상: 엽전 3600', reply: '반씩이오. 짚 값은 내가 냈소.', reward: { gold: 3600, xpF: 0.1 } }] },
    ] },
  };

  // ---- 도깨비 장의 밤: 등이 세 빛깔로 켜진다 ----
  const DW = { mix: [57, 47], auction: [65.6, 46.6] };
  const DQ = [
    { id: 'n_dungap8', title: '등 도둑', lv: 66, text: '등으로 둔갑한 둔갑쥐를 8마리 물리치세요 (장대 밑에 꼬리가 보여요)', kind: 'hunt', target: 'dungap', n: 8, at: [37, 52], xpF: 0.13, gold: 1800, seals: 8 },
    { id: 'n_mix4', title: '등불 섞기', lv: 67, text: '세 빛깔 등불을 섞어 손님이 말한 빛깔을 만드세요', kind: 'mix', n: 4, at: DW.mix, xpF: 0.12, gold: 1850, potions: 5 },
    { id: 'n_geolgwiboss', title: '배부른 걸귀', lv: 68, text: '메밀밭의 걸귀 우두머리 물리치기 (등불을 먹고 배부를 때 몰아치세요)', kind: 'boss', target: 'geolgwi', n: 1, at: [108, 79], xpF: 0.13, gold: 1900, gear: 3 },
    { id: 'n_auction3', title: '한밤의 경매', lv: 69, text: '세 도깨비의 말을 듣고 거짓말쟁이를 찾으세요', kind: 'auction', n: 3, at: DW.auction, xpF: 0.12, gold: 1950, ward: true },
    { id: 'n_temple10', title: '절 마당의 혼례', lv: 69, text: '버려진 절의 요괴를 10마리 물리치세요', kind: 'kill', zone: '버려진 절', n: 10, at: [34, 30], xpF: 0.14, gold: 2000, seals: 8 },
    { id: 'n_geumdwaeji', title: '달 값', lv: 70, text: '금돼지 터의 그믐 금돼지 물리치기 (불이 잘 들어요)', kind: 'raid', boss: 'geumdwaejiN', n: 1, at: [114, 29], xpF: 0, gold: 0 },
  ];
  const DS = [
    { npc: 'sanginN', title: '외상으로 산 달', lv: 66, hint: '안개 벌의 요괴를 물리치고 저승 차사에게 가 보세요', goal: { kind: 'kill', zone: '안개 벌', n: 6 }, lines: [
      '아이고, 하필 자네가 왔나. 달 조각? 그거… 팔렸네. 어제 판 셋이 열렸거든.',
      '산 놈이 누군지는 말 못 해. 장사꾼의 의리야. 게다가 외상이라 아직 돈도 못 받았고.',
      '달이 팔리니까 장터 등불이 제멋대로 빛깔을 바꿔. 불, 물, 나무. 손님들이 어지럽대.',
      '안개 벌부터 좀 치워 주게. 차사 나리라면 장부를 볼 줄 아니까, 나 말고 그 양반한테 묻고.'] },
    { npc: 'chasaN', title: '명부에 없는 이름', lv: 68, hint: '금돼지 터의 그믐 금돼지를 물리치세요', goal: { kind: 'boss', key: 'geumdwaejiN' }, open: 'lair', reward: { potions: 5, gold: 1000 }, lines: [
      '외상 장부를 보았소. 산 이의 이름 자리에 발굽이 찍혀 있더이다.',
      '금돼지요. 달을 통째로 삼키면 다시는 배가 고프지 않을 줄 아는 모양이오.',
      '달을 삼킨 뒤로 금 갑옷이 세 빛깔로 바뀐다 하오. 같은 빛깔의 등 앞에서는 힘을 못 쓸 것이오.',
      '명부에 그자의 날은 아직 없소. 그러니 죽이지는 못하오. 뱉게만 하시오.'] },
    { npc: 'sanginN', title: '달 값', lv: 70, hint: '', goal: null, end: true, reward: { gold: 3000, gear: 3, xpF: 0.14 }, lines: [
      '달을 도로 걸었다며? 내 외상값은 날아갔지만, 등불 값이 굳었으니 비긴 셈 치지.',
      '그런데 하나가 모자라. 손톱만 한 조각이 통통 튀더니, 위로 굴러갔어. 아래가 아니라 위로.',
      '큰 산 꼭대기에 구름 위로 난 고개가 있네. 구름재라고, 거기 사람들은 구름을 밟고 다닌다지.',
      '길이 열리면 거기부터 가 보게. 달 조각은 외상으로 안 판다고 전해 주고.'] },
  ];
  const DE = {
    ureongN: { name: '우렁각시', hello: '늦게까지 고생하세요. 앉으세요.', ask: '어떻게 할까요?', steps: [
      { title: '불을 먹는 손님', lv: 66, lines: ['밥을 세 솥이나 드시고도 배가 고프대요. 그러더니 처마 등불까지 드셨어요.', '불을 먹으면 잠깐은 배가 부른가 봐요. 배부른 걸귀를 3번만 혼내 주세요.'],
        goal: { kind: 'act', k: 'full', n: 3 }, hint: '켜진 등의 불을 먹고 배부른 걸귀를 3번 치기', done: '이제 솥이 남아요. 제 밥부터 먹어야겠어요.', reward: { gold: 2000, xpF: 0.12, potions: 5 } },
      { title: '메밀밭의 발소리', lv: 67, lines: ['메밀묵을 쑤려면 메밀을 베어야 하는데, 밤마다 누가 밭을 밟고 다녀요.', '메밀밭의 요괴를 8마리만 쫓아 주세요.'],
        goal: { kind: 'kill', zone: '메밀밭', n: 8 }, hint: '메밀밭에서 요괴 8마리', done: '꽃이 하나도 안 눌렸어요. 조심히 싸우셨네요.', reward: { gold: 2100, xpF: 0.12, seals: 8 } },
      { title: '달이 담긴 껍데기', lv: 68, lines: ['껍데기를 닦다가 봤어요. 안쪽에 달빛이 고여 있어요. 조각이 지나갔나 봐요.', '오늘 밤이 지나면 마를 거예요. 어떻게 할까요?'],
        choice: [
          { name: '국물에 타 마신다', desc: '보상: 재주 한 점 더', reply: '천천히 드세요. 달은 급하게 먹으면 체해요.', reward: { talent: 1, xpF: 0.12 } },
          { name: '도깨비 상인에게 판다', desc: '보상: 엽전 3800', reply: '이번엔 외상 안 된다고 했어요. 다 받았어요.', reward: { gold: 3800, xpF: 0.12 } }] },
    ] },
    chasaN: { name: '저승 차사', steps: [
      { title: '꼬리 달린 등', lv: 66, lines: ['길가의 등 수가 장부와 맞지 않소. 밤마다 셋이 늘었다가 줄어든다오.', '장대 밑에 꼬리가 보이거든 먼저 치시오. 가짜 등 3개만 잡아 주시오.'],
        goal: { kind: 'act', k: 'tail', n: 3 }, hint: '등으로 둔갑한 둔갑쥐를 3번 먼저 치기', done: '수가 맞소. 나는 수가 맞는 밤이 좋소.', reward: { gold: 2000, xpF: 0.12, seals: 8 } },
      { title: '끊어야 할 인연', lv: 68, lines: ['몽달귀가 붉은 옷고름으로 산 사람을 끌고 가오. 명부에 없는 걸음이라 곤란하오.', '감기거든 켜진 등 곁으로 가시오. 불빛이 매듭을 푸오. 3번만 끊어 주시오.'],
        goal: { kind: 'act', k: 'ribbon', n: 3 }, hint: '옷고름에 감긴 채 켜진 등 곁으로 가서 3번 끊기', done: '잘 끊었소. 산 사람은 산 사람 길로 가야 하오.', reward: { gold: 2100, xpF: 0.12, potions: 5 } },
      { title: '명부의 빈칸', lv: 69, lines: ['명부를 옮겨 적다 보니 빈칸이 하나 남았소. 상을 적는 칸이오.', '무엇을 적어 드리리까? 한 줄뿐이오.'],
        choice: [
          { name: '귀한 물건이라고 적는다', desc: '보상: 보랏빛일 수 있는 장비', reply: '적힌 대로 되었소. 명부는 거짓말을 하지 않소.', reward: { gear: 3, xpF: 0.12 } },
          { name: '노잣돈이라고 적는다', desc: '보상: 엽전 4000', reply: '산 사람의 노잣돈은 처음이오. 오래 쓰시오.', reward: { gold: 4000, xpF: 0.12 } }] },
    ] },
  };

  window.REGION_SEOLPI_NIGHT = NIGHT.make(S, { lv: [62, 66], altar: [52, 51.6], xpCap: 66, cold: true, dawn: false, open: () => !!state.bossWon.jigwi, WORK: SW, PLAY: window.PLAY_NIGHT2, QUESTS: SQ, STORY: SS, ERRANDS: SE, bossKey: 'bulgaeN', BOSS: { key: 'bulgaeN', name: '그믐 불개', type: '물', lv: 66, xpF: 0.3, gold: 3200, at: [32.5, 15] }, lair: { zone: '해 삼킨 터', open: '해 삼킨 터의 금줄이 풀렸다', chat: '해 삼킨 터의 금줄이 풀렸습니다! 눈보라 봉우리 가운데로 가세요' }, goalAt: { '황태 덕장': [36, 52, '황태 덕장'], bulgaeN: [33, 29, '해 삼킨 터'] },
    lamps: [[60, 76], [63, 92], [30, 47], [19, 58], [22, 74], [30, 84], [48, 87], [90, 47], [110, 50], [124, 70], [112, 84], [92, 87], [74, 84], [74, 13], [108, 16], [124, 34], [60, 20], [47, 12], [22, 40], [43, 30]],
    levels: { 19: 62, 20: 63, 21: 64, 22: 65, 23: 66, 24: 66 }, zoneLv: { '황태 덕장': 62, '얼음 호수': 63, '온천 골': 64, '눈보라 봉우리': 66 },
    boost: { yagwang: [1.55, 1.2, 140], dalgyal: [1.5, 1.15, 140], palcheok: [1.3, 1, 150], sammokgu: [1.5, 1.15, 140], dueok: [1.4, 1, 145], yonggari: [1.4, 1.1, 145], maegu: [1.4, 1.1, 145] },
    SMALLTALK: { halmeomN: ['추우면 추운 대로 불가에 앉아요. 서두르다 얼어요.', '달이 없으니 황태도 심심해 보이네.'], seolpiN: ['눈밭에서는 발보다 등불이 먼저 어는 법이오.', '모닥불 자리를 외워 두시오. 밤에는 그게 지도요.'], bongsuN: ['봉화는 살아 있소. 추운 건 우리뿐이오.', '건너편 봉우리에서 누가 불로 말을 거는구려.'] } });
  window.REGION_DOKJANG_NIGHT = NIGHT.make(D, { lv: [66, 70], altar: [57.4, 57.4], xpCap: 70, hues: true, open: () => !!state.bossWon.bulgaeN, WORK: DW, PLAY: window.PLAY_NIGHT2, QUESTS: DQ, STORY: DS, ERRANDS: DE, bossKey: 'geumdwaejiN', BOSS: { key: 'geumdwaejiN', name: '그믐 금돼지', type: '나무', lv: 70, xpF: 0.3, gold: 3800, at: [113.5, 15] }, lair: { zone: '금돼지 터', open: '금돼지 터의 금줄이 풀렸다', chat: '금돼지 터의 금줄이 풀렸습니다! 황금 굴 안쪽으로 가세요' }, goalAt: { '안개 벌': [34, 52, '안개 벌'], geumdwaejiN: [114, 29, '금돼지 터'] }, use: () => null,
    lamps: [...D.LAMPS, [79, 33], [97, 35], [117, 41], [133, 35], [133, 17], [94, 18], [79, 17]], lights: (Ls, fl) => { for (const [a, b, rx] of D.HALLS) Ls.push([(a + 0.5) * 48, (b + 0.5) * 48, rx * 44 * fl(a), [255, 190, 80], 0.14]); },
    levels: { 24: 66, 25: 67, 26: 68, 27: 68, 28: 69, 29: 70, 30: 70 }, zoneLv: { '안개 벌': 66, '메밀밭': 67, '버려진 절': 68, '황금 굴': 70 },
    boost: { wisp: [8, 3, 140], eoduk: [3, 1.9, 140], club: [4.4, 2, 145], dokgak: [2.4, 1.6, 145], dungap: [1.4, 1.25, 145], mongdal: [1.25, 1.15, 150], geolgwi: [1.3, 1.2, 150], songaksi: [1.3, 1.15, 150], bitjaru: [1.4, 1.2, 145] },
    SMALLTALK: { sanginN: ['밤 장은 외상이 없네. 어제까지는 있었는데.', '등불 빛깔이 마음에 안 들면 한 번 더 켜. 돌고 돌아.'], ureongN: ['밤참 드실래요? 국이 아직 따뜻해요.', '등불이 파라면 물기가, 붉으면 온기가 돈대요.'], chasaN: ['밤은 내 근무 시간이오. 염려 말고 다니시오.', '등을 셀 때는 꼬리도 함께 세시오.'] } });
})();
