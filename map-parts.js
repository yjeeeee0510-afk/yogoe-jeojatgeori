// PROTOTYPE - NOT FOR PRODUCTION
// 코덱스로 받은 맵 요소(나무·바위·풀·명소·길가)를 지역에 놓는다 (MAP-PARTS-001). 첫 지역은 장승골.
// 그림 자료는 map-parts-data.js (samples/map-parts-01/pixel.py가 만든다). 점 하나가 화면 2칸이고, 발밑은 맨 아랫줄 가운데다.
// 칸 지도(막힌 자리)·사람·요괴·퀘스트 자리는 건드리지 않는다. 그림만 바꿔 놓고, 자리의 무작위는 모두 칸 좌표의 해시라 언제나 같다.
//   MAPART.on()                      지금 땅에 새 요소를 놓는가 (밤 지역도 낮과 같은 땅이다)
//   MAPART.treeKind(구역, tx, ty)    그 칸의 나무 이름 (없으면 null → 예전 나무)
//   MAPART.isTree(kind) · tree(kind, v)
//   MAPART.rock(구역, tx, ty) · plant(구역, tx, ty)   그 칸에 세울 것 { k: 'mpart', ... } 또는 null
//   MAPART.post(x, y, v) · kiln(x, y, t) · draw(이름, x, y, a)   그렸으면 true (아니면 예전 그림을 그린다)
//   MAPART.sights(L, near)           명소 그림을 그리기 목록 L에 더한다 · MAPART.has(명소 이름)
window.MAPART = (() => {
  const D = window.MAP_PARTS_DATA || {}, S = 2, C = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', made = {}, V = ['a', 'b', 'c'];
  // 지역마다: 구역의 나무 [이름, 몫], 바위, 풀이 돋는 정도, 명소 이름 → [그림, 옆으로, 아래로 옮길 칸, 바닥에 깔리나]
  const LANDS = {
    jangseung: {
      trees: { '솔숲': [['tree-pine-straight', 0.55], ['tree-pine-bent', 0.45]], '옛 광산': [['tree-dead', 0.7], ['tree-pine-bent', 0.3]],
        '숯가마 골': [['tree-oak', 0.5], ['tree-stump', 0.3], ['tree-pine-straight', 0.2]], '장승 고개': [['tree-pine-bent', 0.5], ['tree-oak', 0.25], ['tree-pine-straight', 0.25]] },
      low: new Set(['tree-stump']), walls: (x, y) => x <= 0 || y <= 0 || x >= 145 || y >= 101 || y === 50 || x === 59 || x === 76, // 구역을 가르는 줄에는 낮은 그루터기를 세우지 않는다
      rocks: { '옛 광산': ['rock-ore', 'rock-moss'], '*': ['rock-moss'] }, keepRock: [97, 24, 128, 50], // 지네 굴의 바위 방은 예전 그대로
      plants: { '솔숲': 0.05, '옛 광산': 0.02, '숯가마 골': 0.04, '장승 고개': 0.04 }, skip: ['장승골', '지네 굴'],
      sights: { '고개 돌무더기': ['sight-cairn', 0, -2.0], '늙은 소나무 샘': ['sight-pine-spring', -2.8, -0.7], '산신각 터': ['sight-sansingak', 0, 2.0], '숯막 자리': ['sight-hut', 0, 2.0], '무너진 갱도': ['sight-mine', 0, 2.0], '녹물 웅덩이': ['sight-rust-pool', 0, 2.1, true] },
      extra: { '큰 숯가마': [['charcoal-heap', 3.1, 1.2]], '무너진 갱도': [['minecart', 4.6, 2.2]] },
      posts: ['post-jangseung-a', 'post-jangseung-b', 'post-jangseung-c'], kiln: true, work: true,
    },
    sogeum: {
      trees: { '솔밭 모래': [['tree-seapine', 0.6], ['tree-seapine-wind', 0.4]], '염전': [['tree-driftwood', 0.6], ['tree-seapine-wind', 0.4]], '갯바위': [['tree-seapine-wind', 1]], '갯벌': [['tree-driftwood', 1]] },
      low: new Set(), walls: () => false,
      rocks: { '갯바위': ['rock-shore'], '갯벌': ['rock-mud'], '솔밭 모래': ['rock-sand'], '염전': ['rock-sand'] }, keepRock: [93, 55, 124, 80], // 검은 바위 터 어귀의 바위는 예전 그대로
      plants: { '염전': 0.03, '솔밭 모래': 0.05, '갯벌': 0.035, '갯바위': 0.02 },
      plantKinds: { '염전': ['plant-saltwort', 'plant-reed'], '솔밭 모래': ['plant-beachgrass'], '갯벌': ['plant-saltwort', 'plant-reed'], '갯바위': ['plant-beachgrass'] },
      noPlant: (x, y) => (window.REGION_SOGEUM.PANS || []).some(([a, b, w, h]) => x >= a - 1 && y >= b - 1 && x <= a + w && y <= b + h), // 소금판에는 풀이 없다
      sights: { '소금 굽는 벗집': ['sight-salt-hut', 0, 0.3], '무너진 소금 창고': ['sight-salt-shed', 0, 2.0], '솔바람 샘': ['sight-pine-well', -2.9, -0.6], '모래 언덕 돌탑': ['sight-dune-pagoda', 0, -2.0],
        '뻘에 박힌 배': ['sight-wreck', 0, 0.9], '물고기 가두던 돌살': ['sight-fish-weir', 0, -2.0], '해신당 터': ['sight-haesindang', 0, 2.0], '거북 바위': ['sight-turtle-rock', 0, -2.0] },
      extra: { '소금 굽는 벗집': [['salt-heap', -8.2, 1.4], ['salt-sacks', 8.2, 1.4]], '무너진 소금 창고': [['salt-sacks', 4.6, 2.2]], '뻘에 박힌 배': [['anchor-rope', 3.6, 1.2]], '물고기 가두던 돌살': [['clam-baskets', 3.6, 0.6]], '해신당 터': [['net-poles', -5.0, 2.2], ['fish-rack', 5.2, 2.2]], '거북 바위': [['jars-jeotgal', -3.8, 0.4]] },
      posts: [],
    },
    seolpi: { // 눈 고장: 황태 덕장 · 얼음 호수 · 온천 골 · 눈보라 봉우리
      trees: { '황태 덕장': [['tree-snowpine', 0.6], ['tree-birch-winter', 0.4]], '얼음 호수': [['tree-birch-winter', 0.6], ['tree-snowfir', 0.4]], '온천 골': [['tree-birch-winter', 0.5], ['tree-snowfir', 0.5]], '눈보라 봉우리': [['tree-snowfir', 0.5], ['tree-snowpine', 0.25], ['tree-snow-dead', 0.25]], '설피마을': [['tree-snowfir', 0.55], ['tree-snowpine', 0.45]], '해 삼킨 터': [['tree-snowfir', 0.6], ['tree-snow-dead', 0.4]] },
      grove: true, // 마을 둘레에 섞이던 층층 전나무(towns-art.js) 대신 눈 덮인 나무를 쓴다
      low: new Set(), walls: () => false,
      rocks: { '얼음 호수': (x, y) => window.REGION_SEOLPI.region.ice(x + 0.5, y + 0.5) ? ['rock-ice'] : ['rock-snow'], '온천 골': (x, y) => window.REGION_SEOLPI.region.spring(x + 0.5, y + 0.5, 4) ? ['rock-steam'] : ['rock-snow'], '*': ['rock-snow'] }, keepRock: [20, 7, 46, 28], // 해 삼킨 터는 예전 그대로
      plants: { '황태 덕장': 0.04, '얼음 호수': 0.035, '온천 골': 0.04, '눈보라 봉우리': 0.035 },
      plantKinds: { '황태 덕장': ['plant-snowbush', 'plant-wintergrass'], '얼음 호수': ['plant-wintergrass', 'plant-snowbush'], '온천 골': ['plant-wintergrass', 'plant-snowbush'], '눈보라 봉우리': ['plant-snowbush', 'plant-wintergrass'] },
      noPlant: (x, y) => { const R = window.REGION_SEOLPI.region; return R.ice(x + 0.5, y + 0.5) || R.spring(x + 0.5, y + 0.5, 1.4); }, // 얼음과 온천에는 풀이 없다
      sights: { '바람막이 돌담': ['sight-windwall', 0, 2.0], '덕장 서낭 돌탑': ['sight-rack-cairn', 0, -2.0], '얼음에 갇힌 배': ['sight-ice-boat', 0, 0.9], '김 서린 돌탑': ['sight-steam-cairn', 0, -2.0], '얼어붙은 산막 터': ['sight-sanmak', 0, 2.0] },
      extra: { '얼음 낚시터': [['sight-ice-fishing', -3.4, 0.6], ['ice-saw', 3.4, 1.0]], '너럭바위 온천': [['sight-hotspring-set', -6.2, 1.0], ['snow-jars', 6.0, 1.6]], '바람막이 돌담': [['hwangtae-bundles', 4.8, 2.2]], '덕장 서낭 돌탑': [['sled-wood', 3.6, 0.8]], '얼어붙은 산막 터': [['snowshoe-rack', 4.6, 2.2]] },
      posts: [],
    },
    dokjang: { // 해 질 녘 도깨비 장터: 안개 벌 · 메밀밭 · 버려진 절 · 황금 굴
      trees: { '안개 벌': [['tree-willow-mist', 0.6], ['tree-marsh-snag', 0.4]], '메밀밭': [['tree-persimmon', 0.55], ['tree-maple-red', 0.45]], '버려진 절': [['tree-ginkgo-old', 0.4], ['tree-maple-red', 0.3], ['tree-pine-bent', 0.3]], '황금 굴': [['tree-dead', 1]] },
      low: new Set(), walls: () => false,
      rocks: { '안개 벌': ['rock-marsh'], '메밀밭': ['rock-field'], '버려진 절': ['rock-temple'], '황금 굴': ['rock-gold'] }, keepRock: [101, 7, 127, 28], // 금돼지 터 어귀는 예전 그대로
      plants: { '안개 벌': 0.02, '메밀밭': 0.03, '버려진 절': 0.04 },
      plantKinds: { '안개 벌': ['plant-reed'], '메밀밭': ['plant-buckwheat'], '버려진 절': ['plant-fern', 'plant-goblin-mushroom'], '황금 굴': ['plant-goblin-mushroom'] },
      sights: { '메밀 연자방아': ['sight-stone-mill', 0, 0.4], '무너진 메밀 곳간': ['sight-buck-barn', 0, 2.0], '무너진 탑': ['sight-broken-pagoda', 0.3, 0.4], '이끼 낀 돌부처': ['sight-moss-buddha', 0, 0.4], '금빛 우물': ['sight-gold-well', 0, 0.4], '보물 무덤': ['sight-treasure-mound', 0, 0.4] },
      extra: { '안개 못': [['pond-stakes', -4.4, 1.2]], '메밀 연자방아': [['buck-sheaves', 3.6, 0.9], ['scarecrow', -4.2, 1.0]], '무너진 메밀 곳간': [['buck-sheaves', 4.8, 2.2]], '무너진 탑': [['stone-lantern', -3.2, 0.9]], '이끼 낀 돌부처': [['stone-lantern', 2.6, 0.8]], '금빛 우물': [['gold-chest', -3.2, 0.8]], '보물 무덤': [['gold-chest', 3.6, 0.8]] },
      posts: [],
    },
    baram: { // 바람 센 화산섬: 검은 바당 · 억새 오름 · 돌담밭 · 곶자왈
      trees: { '억새 오름': [['tree-wind-hackberry', 1]], '돌담밭': [['tree-tangerine', 0.6], ['tree-camellia', 0.4]], '곶자왈': [['tree-gotjawal', 0.65], ['tree-camellia', 0.35]] },
      low: new Set(), walls: () => false,
      rocks: { '곶자왈': ['rock-basalt-moss'], '*': ['rock-basalt'] }, keepRock: [103, 9, 128, 31], // 큰 뱀의 굴 어귀는 예전 그대로
      plants: { '돌담밭': 0.03, '검은 바당': 0.02, '억새 오름': 0.012, '곶자왈': 0.04 },
      plantKinds: { '돌담밭': ['plant-canola'], '검은 바당': ['plant-sea-aster'], '억새 오름': ['plant-sea-aster'], '곶자왈': ['plant-fern'] },
      sights: { '용머리 바위': ['sight-dragon-rock', 0, 1.0], '바닷가 돌그물': ['sight-stone-weir', 0, 1.2], '갈림길 돌탑': ['sight-bangsatap-a', 0, 0.9], '오름 꼭대기 돌탑': ['sight-bangsatap-b', 0, 0.9], '억새밭 들머리 돌탑': ['sight-bangsatap-a', 0, 0.9], '바람 우는 바위': ['sight-wind-rock', 0, 0.9],
        '밭 가운데 돌탑': ['sight-bangsatap-b', 0, 0.9], '연자매 터': ['sight-basalt-mill', 0, 1.0], '이끼 낀 돌탑': ['sight-bangsatap-moss', 0, 0.9], '돌담 두른 옛 무덤': ['tomb-mound', 0, 1.4], '버려진 돌집': ['stone-house-ruin', 0, 1.4], '덩굴에 덮인 돌집': ['stone-house-vine', 0, 1.4] },
      extra: { '물 고인 바위 웅덩이': [['haenyeo-gear', -3.8, 1.0]], '갈림길 돌탑': [['dol-guardian-a', 3.6, 1.0]], '밭 가운데 돌탑': [['dol-guardian-b', -3.6, 1.0]], '연자매 터': [['jeongnang', 4.2, 1.2]], '버려진 돌집': [['water-jar-basket', 4.8, 2.4]] },
      posts: [],
    },
    palace: { // 불타고 버려진 옛 궁궐 (우물골): 무너진 궐문 · 옛 궁길 · 연못 뜰 · 빈 전각 · 바위 뜰 · 그을린 뒤뜰
      trees: { '무너진 궐문': [['tree-palace-pine', 0.6], ['tree-zelkova', 0.4]], '옛 궁길': [['tree-palace-pine', 0.8], ['tree-zelkova', 0.2]], '연못 뜰': [['tree-plum-old', 0.5], ['tree-willow-mist', 0.5]], '빈 전각': [['tree-zelkova', 0.7], ['tree-plum-old', 0.3]], '바위 뜰': [['tree-burnt', 0.5], ['tree-palace-pine', 0.5]], '그을린 뒤뜰': [['tree-burnt', 1]] },
      clearPlay: true, low: new Set(), walls: () => false,
      rocks: { '바위 뜰': ['rock-garden', 'rock-palace-stone'], '그을린 뒤뜰': ['rock-charred'], '*': ['rock-palace-stone'] }, keepRock: [107, 2, 138, 27], // 불탄 탑 터 어귀는 예전 그대로
      plants: { '무너진 궐문': 0.03, '옛 궁길': 0.02, '연못 뜰': 0.03, '빈 전각': 0.03, '바위 뜰': 0.02 },
      plantKinds: { '무너진 궐문': ['plant-ruin-weed'], '옛 궁길': ['plant-fern'], '연못 뜰': ['plant-white-wildflower'], '빈 전각': ['plant-ruin-weed', 'plant-white-wildflower'], '바위 뜰': ['plant-ruin-weed'] },
      sights: { '부러진 깃대 자리': ['sight-broken-flagpole', 0, 0.9], '내려앉은 문루': ['sight-gate-pavilion', 0, 1.5], '말에서 내리던 돌': ['sight-hama-stone', 0, 0.9], '군졸 숙직방 터': ['sight-guard-room', 0, 1.5], '연꽃 보던 돌난간': ['sight-stone-railing', 0, 0.9], '배 대던 돌계단': ['sight-boat-steps', 0, 1.0],
        '기와 무덤': ['sight-tile-heap', 0, 0.9], '버려진 가마 터': ['sight-palanquin', 0, 0.9], '텅 빈 수라간': ['sight-royal-kitchen', 0, 1.4], '범 닮은 바위': ['sight-tiger-rock', 0, 1.0], '굴뚝만 남은 집': ['sight-chimney-only', 0, 1.4], '재가 된 담장': ['sight-ash-wall', 0, 1.4], '녹아내린 종': ['sight-melted-bell', 0, 0.9] },
      extra: { '빨래하던 물확': [['laundry-stone', -3.8, 1.0]], '돌 틈의 찬 샘': [['spring-gourd', 3.6, 0.8]] },
      posts: [],
    },
    gureum: { // 구름 위 높은 고개 (구름재): 구름 옛길 · 돌계단 비탈 · 구름바다 · 솔바위 벼랑 · 하늘못
      trees: { '구름 옛길': [['tree-cliff-pine', 0.45], ['tree-azalea', 0.3], ['tree-ridge-oak', 0.25]], '돌계단 비탈': [['tree-ridge-oak', 0.6], ['tree-cliff-pine', 0.4]], '구름바다': [['tree-juniper-old', 0.5], ['tree-ridge-oak', 0.5]], '솔바위 벼랑': [['tree-cliff-pine', 1]], '하늘못': [['tree-azalea', 0.6], ['tree-juniper-old', 0.4]], '구름재': [['tree-cliff-pine', 0.6], ['tree-azalea', 0.4]] },
      grove: true, // 마을 둘레에 섞이던 층층 전나무(towns-art.js) 대신 새 나무를 쓴다
      clearPlay: true, low: new Set(), walls: () => false,
      rocks: { '구름바다': ['rock-mist'], '하늘못': ['rock-mist', 'rock-granite'], '*': ['rock-granite'] }, keepRock: [107, 2, 138, 26], // 구름 위 빈터 어귀는 예전 그대로
      plants: { '구름 옛길': 0.03, '돌계단 비탈': 0.03, '솔바위 벼랑': 0.03, '하늘못': 0.03 },
      plantKinds: { '구름 옛길': ['plant-alpine-grass', 'plant-edelweiss'], '돌계단 비탈': ['plant-alpine-grass'], '솔바위 벼랑': ['plant-edelweiss'], '하늘못': ['plant-edelweiss', 'plant-alpine-grass'] },
      sights: { '세 번 쉬는 바위': ['sight-rest-rock', 0, 0.9], '짚신 갈아 신던 자리': ['sight-straw-shoes', 0, 0.9], '옛 산신당 터': ['sight-sansindang', 0, 1.4], '천 개째 계단': ['sight-thousand-step', 0, 0.9], '무너진 산문': ['sight-mountain-gate', 0, 1.4], '장사가 던진 바위': ['sight-thrown-boulder', 0, 1.0],
        '배 매던 구름 나루': ['sight-cloud-dock', 0, 1.0], '하늘 사다리 터': ['sight-sky-ladder', 0, 1.4], '구름 짜던 베틀 돌': ['sight-loom-stone', 0, 0.9], '범이 앉던 솔바위': ['sight-pine-rock', 0, 1.0], '매 둥지 아래': ['sight-hawk-nest', 0, 0.9], '약초꾼 움막 터': ['sight-herb-hut', 0, 1.4],
        '날개옷 걸던 바위': ['sight-robe-rock', 0, 0.9], '물 마시러 온 용의 발자국': ['sight-dragon-footprint', 0, 1.0], '못가의 빈 정자': ['sight-empty-pavilion', 0, 1.5] },
      extra: { '나그네 샘': [['gourd-dipper-spring', -3.8, 1.0]], '바위 틈 옹달샘': [['gourd-dipper-spring', 3.8, 1.0]] },
      posts: [],
    },
    hwangcheon: { // 저승 가는 나루 (황천나루): 갈대 여울 · 서천꽃밭 · 검은 벌 · 저승 문턱
      trees: { '갈대 여울': [['tree-pale-willow', 0.65], ['tree-ash-pine', 0.35]], '서천꽃밭': [['tree-spirit-blossom', 1]], '검은 벌': [['tree-black-dead', 1]], '저승 문턱': [['tree-black-dead', 0.6], ['tree-ash-pine', 0.4]], '황천나루': [['tree-pale-willow', 0.6], ['tree-ash-pine', 0.4]] },
      grove: true, // 마을 둘레에 섞이던 층층 전나무(towns-art.js) 대신 새 나무를 쓴다
      low: new Set(), walls: () => false,
      rocks: { '검은 벌': ['rock-black-shard'], '저승 문턱': ['rock-gate-block', 'rock-black-shard'], '*': ['rock-river-grey'] }, keepRock: [107, 2, 138, 26], // 명부 마당 어귀는 예전 그대로
      plants: { '갈대 여울': 0.03, '서천꽃밭': 0.04, '검은 벌': 0.015, '저승 문턱': 0.02 },
      plantKinds: { '갈대 여울': ['plant-reed', 'plant-spider-lily'], '서천꽃밭': ['plant-pale-flower', 'plant-spider-lily'], '검은 벌': ['plant-spider-lily'], '저승 문턱': ['plant-spider-lily'] },
      sights: { '짐 내려놓는 바위': ['sight-bundle-rock', 0, 0.9], '돌아보는 언덕': ['sight-lookback-stone', 0, 0.9], '빈 배 매던 자리': ['sight-empty-ferry', 0, 1.4], '노잣돈 돌무지': ['sight-coin-cairn', 0, 0.9], '옛 주막 터': ['sight-jumak-ruin', 0, 1.5], '등불 걸던 버드나무': ['sight-lantern-willow', 0, 1.0],
        '꽃 심던 오두막 터': ['sight-flower-hut', 0, 1.4], '세 갈래 꽃길 돌': ['sight-three-way-stone', 0, 0.9], '울음꽃 언덕': ['sight-weeping-flowers', 0, 0.9], '이름 없는 돌탑': ['sight-nameless-cairn', 0, 0.9], '마른 우물 터': ['sight-dry-well', 0, 1.3], '까마귀 앉던 바위': ['sight-crow-rock', 0, 0.9],
        '열 번 묻는 문': ['sight-question-gate', 0, 1.5], '저울 놓던 돌': ['sight-scale-stone', 0, 0.9] },
      extra: { '이름 적힌 갈대': [['reed-ribbons', -3.8, 1.0]], '흰 강아지 샘': [['white-dog-stone', 3.8, 1.0]], '아기 물 주던 샘': [['baby-water-jar', -3.8, 1.0]], '거울 못': [['bronze-mirror-stand', -3.8, 1.0]] },
      posts: [],
    },
    jeojat: { // 저잣거리 둘레 들판: 고갯길 · 연못가 · 대숲 · 용소 계곡 · 설령 (마을 안과 들판 나무·바위는 저잣거리 새 배경 그대로)
      trees: {}, // 나무는 저잣거리 새 배경 그대로 (towns-art.js · jeojat-art.js)
      low: new Set(), walls: () => false,
      rocks: {}, // 바위는 저잣거리 땅에 함께 구워져 있다 (jeojat-art.js)
      plants: {},
      sights: { '서낭당 고개': ['sight-seonangdang', 0, 1.0], '옛 성터': ['sight-fortress-ruin', 0, 1.5], '돌탑 무리': ['sight-cairn-group', 0, 1.0], '범 발자국 바위': ['sight-tiger-print-rock', 0, 1.0] },
      extra: { '버들 못': [['pond-stakes', -4.0, 1.0]] },
      posts: [],
    },
  };
  const land = () => (window.MAP_PARTS_OFF ? null : LANDS[landId()]) || null, on = () => !!land();
  function get(n) { // 이름 → { c 그림 판, w, h, px }
    if (n in made) return made[n]; const d = D[n]; if (!d) return made[n] = null;
    const [w, pal, s] = d, h = s.length / w, P = pal.split(' ').map(c => [1, 3, 5].map(i => parseInt(c.substr(i - 1, 2), 16))), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), I = g.createImageData(w, h); for (let i = 0; i < s.length; i++) { const k = C.indexOf(s[i]); if (k < 0) continue; I.data.set([P[k][0], P[k][1], P[k][2], 255], i * 4); }
    g.putImageData(I, 0, 0); return made[n] = { c, w, h, px: S, still: /stump|dead|driftwood|birch-winter|snag/.test(n) };
  }
  const pick = (list, r) => { let a = 0; for (const [n, p] of list) { a += p; if (r < a) return n; } return list[list.length - 1][0]; };
  // 놀이 자리(WORK)와 구름종 앞을 키 큰 나무가 가리면 그 나무만 낮은 그루터기로 바꾼다 (MINIGAME-PROPS-001)
  let spotFor = null, spots = [];
  function covers(n, tx, ty) { if (spotFor !== REGION) { spotFor = REGION; spots = [...Object.entries(REGION.WORK || {}).filter(([k, v]) => Array.isArray(v) && k !== 'bellNo' && k !== 'field').flatMap(([, v]) => typeof v[0] === 'number' ? [v] : v.filter(p => Array.isArray(p))), ...(REGION.BELLS || [])]; }
    const s = get(n + '-a'); if (!s || !spots.length) return false; const hw = s.w * S / TS * 0.4, h = s.h * S / TS, x = tx + 0.5, y = ty + 1;
    return spots.some(([sx, sy]) => x + hw > sx - 0.5 && x - hw < sx + 1.5 && y > sy + 0.8 && y - h < sy + 0.6); }
  function treeKind(z, tx, ty) { const M = land(), L = M && M.trees[z]; if (!L) return null; let n = pick(L, hash(tx * 7 + 3, ty * 11 + 5)); if (M.low.has(n) && M.walls(tx, ty)) n = L[0][0]; if (!get(n + '-a')) return null; return M.clearPlay && get('tree-stump-a') && covers(n, tx, ty) ? 'tree-stump' : n; }
  const grove = () => { const M = land(); return !!(M && M.grove); };
  const isTree = k => typeof k === 'string' && k.startsWith('tree-') && !!get(k + '-a'), tree = (k, v) => get(k + '-' + V[v % 3]) || get(k + '-a');
  const inBox = (B, x, y) => B && x >= B[0] && x <= B[2] && y >= B[1] && y <= B[3];
  function rock(z, tx, ty) { const M = land(); if (!M || inBox(M.keepRock, tx, ty) || (REGION.ROOM && tx >= REGION.ROOM.landW)) return null; /* 보스 방 둘레는 굴 벽으로 그린다 (BOSS-ROOM-001) */ let L = M.rocks[z] || M.rocks['*']; if (typeof L === 'function') L = L(tx, ty); if (!L) return null; const b = L[Math.floor(hash(tx + 31, ty + 77) * L.length)], n = b + '-' + V[Math.floor(hash(tx * 3 + 9, ty + 4) * 3)], s = get(n) || get(b + '-a'); if (!s) return null;
    return { k: 'mpart', spr: s, x: (tx + 0.5 + (hash(tx, ty + 8) - 0.5) * 0.16) * TS, y: (ty + 0.96) * TS, sh: s.w * 1.7 }; }
  let keep = null, keepFor = null; // 퀘스트 물건·놀이 자리 둘레에는 풀을 두지 않는다
  function plant(z, tx, ty) { const M = land(), p = M && M.plants[z]; if (!p || hash(tx * 5 + 2, ty * 3 + 71) >= p || (M.noPlant && M.noPlant(tx, ty))) return null;
    if (keepFor !== REGION) { keepFor = REGION; const W = REGION.WORK || {}; keep = [...(REGION.SAMS || []), ...(REGION.BITS || []), ...(REGION.POSTS || []), ...(W.lamp || []), ...(W.rock || []), ...((W.raise || {}).from || []), ...((W.raise || {}).to || []), ...((W.kiln || {}).wood || []), ...(REGION.SIGHTS || []).map(q => [q.x, q.y])]; }
    if (keep.some(([a, b]) => Math.abs(a - tx) <= 3 && Math.abs(b - ty) <= 3)) return null;
    const K = M.plantKinds && M.plantKinds[z], fern = !K && hash(tx + 17, ty * 9) < 0.55, n = (K ? K[Math.floor(hash(tx + 17, ty * 9) * K.length)] + '-' : fern ? 'plant-fern-' : 'plant-bush-') + V[Math.floor(hash(tx, ty * 2 + 1) * 2)], s = get(n); if (!s) return null;
    return { k: 'mpart', spr: s, x: (tx + 0.5 + (hash(tx + 5, ty) - 0.5) * 0.5) * TS, y: (ty + 0.5 + hash(tx, ty + 5) * 0.4) * TS, flat: fern, sh: fern ? 0 : s.w * 1.5 }; }
  function put(s, x, y, a, sh) { if (sh) shadowAt(x, y, sh); ctx.imageSmoothingEnabled = false; if (a != null) ctx.globalAlpha = a; ctx.drawImage(s.c, Math.round(x) - Math.round(s.w / 2) * S, Math.round(y) - s.h * S + S, s.w * S, s.h * S); if (a != null) ctx.globalAlpha = 1; }
  function draw(n, x, y, a, sh) { const s = on() && land().work && get(n); if (!s) return false; put(s, x, y, a, sh == null ? s.w * 1.6 : sh); return true; }
  function post(x, y, v) { const M = land(), s = M && M.posts.length && get(M.posts[v % M.posts.length]); if (!s) return false; shadowAt(x, y, 48); const a = ctx.globalAlpha; put(s, x, y); ctx.globalAlpha = a; return true; } // 부르는 쪽이 정한 비침을 그대로 쓴다
  function kiln(x, y, t) { const s = on() && land().kiln && get('sight-kiln'); if (!s) return false; put(s, x, y, null, 170); const mx = x - s.w * 0.52, my = y - s.h * 0.42, g = 0.75 + 0.25 * Math.sin(t * 6); // 아궁이의 불빛과 굴뚝 연기는 예전처럼 움직인다
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; light(mx, my, 80, [255, 130, 50], 0.42 * g); ctx.restore(); ctx.globalAlpha = 1;
    for (let k = 0; k < 4; k++) { const u = (t * 0.25 + k / 4) % 1, r = 8 + Math.round(u * 5) * 2; ctx.fillStyle = `rgba(190,184,180,${0.4 * (1 - u)})`; ctx.fillRect(x - r / 2 + Math.round(Math.sin(u * 5 + k) * 4) * 2, y - s.h * S - Math.round(u * 34) * 2, r, r); } return true; }
  function sights(L, near) { const M = land(); if (!M) return;
    for (const Q of REGION.SIGHTS || []) { const list = [...(M.sights[Q.n] ? [M.sights[Q.n]] : []), ...(M.extra[Q.n] || [])];
      for (const [n, dx, dy, flat] of list) { const s = get(n), x = (Q.x + 0.5 + dx) * TS, y = (Q.y + 0.5 + dy) * TS; if (!s || !near(x, y - (flat ? s.h * S : 0))) continue;
        L.push({ y: flat ? -1e6 : y, box: flat ? null : [x - s.w * S * 0.4, x + s.w * S * 0.4, y - s.h * S, y - 14], d: a => put(s, x, y, flat ? null : a, flat ? 0 : s.w * 1.7) }); } } }
  let hid = null, hidFor = null; // 새 그림을 놓은 명소(터·돌무더기)의 옛 돌바닥과 무너진 담 자리. 그림만 감추고 막힌 자리는 그대로다
  function hide(tx, ty) { const M = land(); if (!M) return false;
    if (hidFor !== REGION) { hidFor = REGION; hid = new Set(); for (const Q of REGION.SIGHTS || []) if (has(Q.n) && (Q.k === 'ruin' || Q.k === 'cairn')) for (let y = Q.y - 3; y <= Q.y + 3; y++) for (let x = Q.x - 3; x <= Q.x + 3; x++) { const dx = x - Q.x, dy = y - Q.y; if (Q.k === 'ruin' ? Math.abs(dy) <= 2 : Math.hypot(dx, dy * 1.2) < 1.6) hid.add(x + ',' + y); } }
    return hid.has(tx + ',' + ty); }
  const has = n => { const M = land(); return !!(M && M.sights[n] && get(M.sights[n][0])); }; // 그 명소를 새 그림으로 그리는가
  // 놀이 물건(play-*)처럼 따로 놓는 그림. 지역 표가 없는 굴속·깊은 밤에서도 그린다. o: sh 그림자 폭 · flip 좌우 뒤집기 · a 비침 · k 크기 배수 · mid (x, y)가 그림 한가운데 (MINIGAME-PROPS-001)
  function prop(n, x, y, o = {}) { if (window.MAP_PARTS_OFF || window.PLAY_PROPS_OFF) return false; const s = o.spr || get(n); if (!s) return false; const k = (o.k || 1) * S, w = Math.round(s.w * k), h = Math.round(s.h * k); if (o.sh) shadowAt(x, y, o.sh);
    ctx.save(); ctx.imageSmoothingEnabled = false; if (o.a != null) ctx.globalAlpha *= o.a; ctx.translate(Math.round(x), Math.round(y) + (o.mid ? Math.round(h / 2) : S)); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(s.c, -Math.round(w / 2), -h, w, h); ctx.restore(); return true; }
  // 등 그림의 노란 불빛만 다른 빛깔로 바꾼 그림 (꺼진 등 · 빛깔 등). col: '#rrggbb', 없으면 그대로 (MINIGAME-PROPS-001)
  const tints = {};
  function glow(n, col, pick) { const s = get(n); if (!s || !col) return s; const key = n + col; if (tints[key]) return tints[key]; const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; const g = c.getContext('2d'); g.drawImage(s.c, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data, C = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16));
    for (let i = 0; i < a.length; i += 4) if (a[i + 3] && (pick === 'orange' ? a[i] > 190 && a[i + 1] > 70 && a[i + 1] < 180 && a[i + 2] < 140 && a[i] - a[i + 1] > 45 : a[i] > 200 && a[i + 1] > 170 && a[i] - a[i + 2] > 50)) { const k = 0.75 + 0.25 * (a[i + 1] - 170) / 85; for (let j = 0; j < 3; j++) a[i + j] = C[j] * k; }
    if (pick === 'sail') { g.drawImage(s.c, 0, 0); const e = g.getImageData(0, 0, c.width, c.height), b = e.data; for (let i = 0; i < b.length; i += 4) if (b[i] > 185 && b[i + 1] > 140 && b[i] - b[i + 2] > 50) b[i + 3] = 0; g.clearRect(0, 0, c.width, c.height); g.putImageData(e, 0, 0); return tints[key] = { ...s, c }; } // 돛(밝은 누런 천)만 지운 그림
    g.putImageData(d, 0, 0); return tints[key] = { ...s, c }; }
  const lamp = (n, x, y, col, o = {}) => !!get(n) && prop(n, x, y, { ...o, spr: glow(n, col, o.pick) }); // o.pick 'orange': 주황 깃발을 바꾼다
  /** 그림을 (x, y)에서 w×h로 늘려 그린다 (돌탑 돌처럼 길이가 바뀌는 것) */
  function stretch(n, x, y, w, h) { if (window.MAP_PARTS_OFF || window.PLAY_PROPS_OFF) return false; const s = get(n); if (!s) return false; ctx.imageSmoothingEnabled = false; ctx.drawImage(s.c, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return true; }
  return { S, on, get, has, hide, grove, treeKind, isTree, tree, rock, plant, put, draw, post, kiln, sights, prop, lamp, stretch, LANDS };
})();
