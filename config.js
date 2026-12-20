// PROTOTYPE - NOT FOR PRODUCTION
// Question: 실시간으로 요괴를 약하게 만들어 봉인하고, 봉인한 요괴가 옆에서 같이 싸우는 손맛이 마을→들판→레이드 한 판 동안 계속 재미있는가?
// Date: 2026-12-17
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  bgm_volume: { value: 0.32, min: 0, max: 1, step: 0.02 },     // 배경 음악 크기 (전체 소리 크기에 곱해짐)
  amb_volume: { value: 0.5, min: 0, max: 1, step: 0.05 },       // 지역 바탕 소리(바람·물·굴 물방울) 크기 (전체 소리 크기에 곱해짐)
  heart_cut: { value: 0.25, min: 0, max: 0.6, step: 0.05 },       // 체력이 이 비율 아래면 심장 소리

  // ---- 움직임 ----
  walk_speed: { value: 230, min: 100, max: 400, step: 10 },     // 사냥꾼 걷는 속도, 픽셀/초
  roll_speed: { value: 560, min: 300, max: 900, step: 20 },     // 구르기 속도, 픽셀/초
  roll_time: { value: 0.22, min: 0.1, max: 0.5, step: 0.02 },   // 구르기 시간(무적), 초
  roll_cd: { value: 0.7, min: 0.2, max: 2, step: 0.05 },        // 구르기 다시 쓰기까지, 초

  // ---- 사냥꾼 전투 ----
  hp_base: { value: 120, min: 50, max: 300, step: 5 },          // 레벨 1 체력
  hp_per_lv: { value: 28, min: 5, max: 60, step: 1 },           // 레벨마다 체력 (22→28, 공격 3→4, 방어 1→1.5: 뒤 지역에서 요괴가 너무 빨리 세지지 않게)
  atk_base: { value: 14, min: 5, max: 40, step: 1 },            // 레벨 1 공격력
  atk_per_lv: { value: 4, min: 1, max: 10, step: 0.5 },         // 레벨마다 공격력
  def_per_lv: { value: 1.5, min: 0, max: 5, step: 0.5 },          // 레벨마다 방어
  slash_range: { value: 78, min: 40, max: 140, step: 2 },       // Z 칼날이 닿는 거리, 픽셀
  slash_cd: { value: 0.3, min: 0.15, max: 0.8, step: 0.01 },    // Z 사이 간격, 초
  auto_aim: { value: 150, min: 60, max: 300, step: 10 },        // 이 안의 가장 가까운 적 쪽으로 돌아서 친다, 픽셀
  fire_cd: { value: 3.5, min: 1, max: 10, step: 0.25 },         // X 불꽃부 재사용, 초
  fire_mult: { value: 1.8, min: 0.5, max: 4, step: 0.1 },       // X 피해 배율
  fire_radius: { value: 80, min: 30, max: 160, step: 5 },       // X 폭발 반경, 픽셀
  wave_cd: { value: 5.5, min: 1, max: 12, step: 0.25 },         // C 물결부 재사용, 초
  wave_mult: { value: 1.3, min: 0.5, max: 4, step: 0.1 },       // C 피해 배율
  wave_range: { value: 150, min: 60, max: 260, step: 5 },       // C 부채꼴 거리, 픽셀
  knockback: { value: 260, min: 0, max: 600, step: 10 },        // C 밀쳐내는 힘, 픽셀/초
  potion_heal: { value: 0.45, min: 0.1, max: 1, step: 0.05 },   // Q 약재 한 번에 최대 체력의 몇 할
  spread: { value: 0.1, min: 0, max: 0.3, step: 0.01 },         // 피해 흔들림 ±
  crit_chance: { value: 0.08, min: 0, max: 0.5, step: 0.01 },
  crit_mult: { value: 1.6, min: 1, max: 3, step: 0.1 },
  strong_mult: { value: 1.5, min: 1, max: 3, step: 0.05 },      // 속성이 이길 때 (불>나무>물>불)
  weak_mult: { value: 0.7, min: 0.3, max: 1, step: 0.05 },      // 속성이 질 때
  def_factor: { value: 0.5, min: 0, max: 1, step: 0.05 },       // 방어가 피해를 깎는 비율

  // ---- 손맛 ----
  hitstop: { value: 0.045, min: 0, max: 0.2, step: 0.005 },      // 맞힌 순간 세계가 멈칫하는 시간, 초
  hitstop_crit: { value: 0.09, min: 0, max: 0.3, step: 0.005 },  // 치명타일 때
  hitstop_kill: { value: 0.12, min: 0, max: 0.4, step: 0.01 },   // 마무리 일격일 때
  slash_knock: { value: 150, min: 0, max: 500, step: 10 },       // Z 칼질이 밀쳐내는 힘 (3연격은 2.2배), 픽셀/초
  combo_window: { value: 0.75, min: 0.3, max: 1.5, step: 0.05 }, // 이 안에 다시 치면 연격이 이어진다, 초
  combo_mult: { value: 1.7, min: 1, max: 3, step: 0.1 },         // 3연격 큰 일격의 피해 배율

  // ---- 봉인 ----
  seal_range: { value: 300, min: 100, max: 500, step: 10 },     // E 봉인 부적이 날아가는 거리
  seal_base: { value: 0.05, min: 0, max: 0.5, step: 0.01 },     // 체력이 가득할 때 성공 확률
  seal_bonus: { value: 0.9, min: 0, max: 1, step: 0.01 },       // 체력이 바닥일 때 더해지는 확률 (줄어든 비율의 제곱에 비례)
  seal_hint: { value: 0.4, min: 0.1, max: 0.8, step: 0.05 },    // 체력이 이 비율 아래면 머리 위에 '봉' 표시
  seal_wobble: { value: 0.38, min: 0.15, max: 0.8, step: 0.01 },// 한 번 흔들리는 시간, 초 (세 번)
  seal_start: { value: 5, min: 0, max: 20, step: 1 },           // 처음 가진 봉인부 수
  seal_drop: { value: 0.18, min: 0, max: 1, step: 0.01 },       // 요괴가 봉인부를 떨굴 확률

  // ---- 동료 요괴 ----
  ally_max: { value: 2, min: 1, max: 3, step: 1 },              // 데리고 다니는 동료 수
  ally_power: { value: 0.75, min: 0.2, max: 2, step: 0.05 },    // 동료 공격력 배율 (같은 요괴의 적 대비)
  ally_hp: { value: 1.2, min: 0.3, max: 3, step: 0.05 },        // 동료 체력 배율
  ally_revive: { value: 12, min: 3, max: 60, step: 1 },         // 쓰러진 동료가 다시 일어나기까지, 초
  ally_leash: { value: 420, min: 150, max: 900, step: 10 },     // 이보다 멀어지면 사냥꾼에게 돌아온다

  // ---- 요괴 ----
  enemy_hp_mult: { value: 1, min: 0.3, max: 3, step: 0.05 },
  enemy_atk_mult: { value: 1, min: 0.3, max: 3, step: 0.05 },
  lv_scale: { value: 0.16, min: 0, max: 0.5, step: 0.01 },      // 요괴 레벨 하나당 능력치 증가
  aggro_range: { value: 230, min: 80, max: 500, step: 10 },     // 이 안에 들어오면 달려든다
  telegraph_time: { value: 0.95, min: 0.3, max: 2, step: 0.05 },// 흉 인장이 뜬 뒤 큰 공격까지, 초
  respawn_time: { value: 22, min: 5, max: 120, step: 1 },
  sight_gold: { value: 60, min: 0, max: 500, step: 10 },        // 명소를 처음 찾았을 때 엽전
  sight_xp: { value: 30, min: 0, max: 300, step: 5 },           // 명소를 처음 찾았을 때 경험치 (레벨 4마다 1배씩 늘어남)       // 무리가 다시 나타나기까지, 초 (사냥꾼이 멀 때)

  // ---- 성장과 보상 ----
  xp_base: { value: 34, min: 10, max: 100, step: 1 },           // 레벨 n→n+1 필요 경험치 = xp_base × n^1.25
  gear_drop: { value: 0.22, min: 0, max: 1, step: 0.01 },       // 졸개가 장비를 떨굴 확률 (우두머리는 항상)
  ally_gear_drop: { value: 0.05, min: 0, max: 0.5, step: 0.01 }, // 요괴가 동료 장신구를 떨굴 확률 (우두머리는 세 배)
  ally_gear_base: { value: 0.1, min: 0, max: 0.5, step: 0.01 },  // 동료 장신구가 올려 주는 비율 (낡은 것)
  ally_gear_step: { value: 0.06, min: 0, max: 0.3, step: 0.01 }, // 등급 하나마다 더 올려 주는 비율
  rare_luck: { value: 1, min: 0.2, max: 4, step: 0.1 },         // 높은 등급이 나올 운 배율
  potion_drop: { value: 0.1, min: 0, max: 1, step: 0.01 },

  // ---- 마을과 봇 ----
  bot_count: { value: 9, min: 0, max: 16, step: 1 },            // 봇 플레이어 수
  chat_gap: { value: 5, min: 1, max: 20, step: 0.5 },           // 봇 채팅 사이 평균 간격, 초
  bot_dps: { value: 6, min: 0, max: 30, step: 1 },              // 들판에서 싸우는 봇의 초당 피해

  // ---- 구미호 레이드 ----
  fox_hp: { value: 3600, min: 500, max: 10000, step: 100 },
  fox_atk: { value: 26, min: 5, max: 80, step: 1 },
  fox_volley_cd: { value: 2.4, min: 0.8, max: 6, step: 0.1 },   // 여우불 부채꼴 간격, 초
  fox_heavy_cd: { value: 5, min: 2, max: 12, step: 0.25 },      // 큰 공격 간격, 초
  fox_tail_haste: { value: 0.05, min: 0, max: 0.1, step: 0.01 },// 잃은 꼬리 하나당 예고 시간과 간격이 줄어드는 비율
  fox_rain_tails: { value: 6, min: 0, max: 9, step: 1 },        // 꼬리가 이만큼 이하면 여우비(범위 여럿)
  tank_taunt: { value: 0.45, min: 0, max: 1, step: 0.05 },      // 포졸 봇이 구미호를 끌어가는 비율
  healer_cd: { value: 3.5, min: 1, max: 10, step: 0.25 },       // 무녀 봇 치유 간격, 초
  healer_amount: { value: 0.16, min: 0, max: 0.5, step: 0.01 }, // 무녀 봇 한 번 치유, 최대 체력의 몇 할

  // ---- 길 위의 사건 (마을·법당·쇠부리터 밖에서만) ----
  event_gap: { value: 26, min: 8, max: 120, step: 1 },         // 사건이 끝나고 다음 사건까지, 초
  event_life: { value: 55, min: 15, max: 180, step: 5 },        // 손대지 않은 사건이 사라지기까지, 초
  chest_trap: { value: 0.2, min: 0, max: 1, step: 0.05 },       // 궤짝이 요괴로 변할 확률
  peddler_price: { value: 40, min: 0, max: 200, step: 5 },      // 보부상 꾸러미(봉인부 3 · 약재 1) 값, 엽전
  child_gold: { value: 60, min: 0, max: 300, step: 5 },         // 길 잃은 아이를 마을에 데려다주면 받는 엽전
  ambush_n: { value: 3, min: 1, max: 6, step: 1 },              // 매복 요괴 수

  // ---- 장산범·어둑시니 ----
  mimic_alpha: { value: 0.3, min: 0, max: 1, step: 0.05 },      // 장산범이 숨어 있을 때 보이는 정도
  blink_dist: { value: 70, min: 30, max: 200, step: 5 },        // 어둑시니가 순간이동해 나타나는, 대상 뒤 거리

  // ---- 현상수배 ----
  bounty_unlock_q: { value: 2, min: 0, max: 9, step: 1 },        // 게시판 퀘스트를 이만큼 끝내면 수배 방이 붙는다
  bounty_hp: { value: 2.2, min: 1, max: 6, step: 0.1 },          // 수배 요괴 체력 배율 (우두머리 위에 곱함)
  bounty_gold: { value: 120, min: 0, max: 800, step: 10 },       // 수배 보상 엽전 (한 바퀴 돌 때마다 1.5배씩)

  // ---- 이무기 (세 번째 보스, 동쪽 용소 계곡) ----
  imu_hp: { value: 7200, min: 800, max: 20000, step: 100 },
  imu_atk: { value: 34, min: 5, max: 100, step: 1 },
  imu_pillar_cd: { value: 5.5, min: 2, max: 15, step: 0.25 },    // 물기둥 간격, 초 (사람마다 발밑에)
  imu_tail_cd: { value: 4.5, min: 2, max: 12, step: 0.25 },      // 꼬리 휘두르기 간격, 초 (가까이 있을 때)
  imu_dive_cd: { value: 9, min: 3, max: 25, step: 0.5 },         // 잠수 간격, 초 (물에 숨었다 발밑에서 솟구친다)
  imu_dive_time: { value: 1.6, min: 0.5, max: 4, step: 0.1 },    // 물속에 숨어 있는 시간, 초 (그동안은 칠 수 없다)
  imu_cannon_cd: { value: 6, min: 2, max: 15, step: 0.25 },      // 물대포 간격, 초 (체력 50% 아래부터)
  imu_heal_cut: { value: 0.5, min: 0.1, max: 0.9, step: 0.05 },  // 물대포가 시작되는 체력 비율

  // ---- 산군 (네 번째 보스, 동쪽 설령의 범바위. 흰 범) ----
  san_hp: { value: 9800, min: 800, max: 30000, step: 100 },
  san_atk: { value: 40, min: 5, max: 120, step: 1 },
  san_pounce_cd: { value: 6.5, min: 2, max: 20, step: 0.25 },    // 덮치기 간격, 초 (대상 자리로 뛰어든다)
  san_claw_cd: { value: 3.8, min: 1.5, max: 12, step: 0.25 },    // 앞발 할퀴기 간격, 초 (가까이 있을 때)
  san_roar_cd: { value: 11, min: 4, max: 30, step: 0.5 },        // 포효 간격, 초 (둘레 모두를 밀어낸다)
  san_call_cd: { value: 12, min: 4, max: 40, step: 0.5 },        // 성난 뒤 창귀를 부르는 간격, 초
  san_call_max: { value: 4, min: 0, max: 10, step: 1 },          // 한꺼번에 곁에 둘 수 있는 창귀 수
  san_mad_cut: { value: 0.5, min: 0.1, max: 0.9, step: 0.05 },   // 창귀를 부르기 시작하는 체력 비율

  // ---- 파티 던전 '도깨비 굴' (봇 둘과 함께 방 셋을 차례로 비운다) · 주간 도전 ----
  dun_min_lv: { value: 5, min: 1, max: 30, step: 1 },            // 굴에 들어갈 수 있는 레벨
  dun_lv_add: { value: 1, min: -3, max: 10, step: 1 },           // 굴 요괴 레벨 = 사냥꾼 레벨 + 이만큼
  dun_waves: { value: 2, min: 1, max: 5, step: 1 },              // 방 하나에 몰려오는 무리 수 (마지막 방은 우두머리 무리가 하나 더)
  dun_wave_n: { value: 3, min: 1, max: 8, step: 1 },             // 무리 하나의 요괴 수 (방이 깊을수록 하나씩 더)
  dun_boss_hp: { value: 3.2, min: 1, max: 10, step: 0.1 },       // 굴 우두머리 체력 배율 (우두머리 위에 곱함)
  dun_gold: { value: 180, min: 0, max: 2000, step: 10 },         // 굴을 끝까지 비웠을 때 엽전
  week_kill_n: { value: 15, min: 1, max: 100, step: 1 },         // 주간 도전: 이번 주의 요괴를 이만큼 물리치기
  week_gold: { value: 600, min: 0, max: 5000, step: 50 },        // 주간 도전 보상 엽전

  // ---- 동료 진화 · 동료 필살기 (R) ----
  evolve_lv: { value: 8, min: 2, max: 30, step: 1 },             // 동료가 이 레벨이 되면 진화한다
  evolve_mult: { value: 1.25, min: 1, max: 2, step: 0.05 },      // 진화한 동료의 체력·공격 배율
  skill_cd: { value: 14, min: 3, max: 60, step: 1 },             // R 동료 필살기 재사용, 초
  skill_mult: { value: 2.4, min: 1, max: 6, step: 0.1 },         // 필살기 피해 배율 (진화하면 1.3배 더)
  skill_stun: { value: 1.2, min: 0, max: 4, step: 0.1 },         // 필살기로 묶이는 시간, 초

  // ---- 마을 생활: 주막 음식 · 대장간 강화 · 훈장 부적 ----
  food_time: { value: 180, min: 30, max: 600, step: 10 },        // 음식 기운이 가는 시간, 초
  gukbap_price: { value: 30, min: 0, max: 200, step: 5 },        // 국밥 값: 체력을 채우고 최대 체력이 오른다
  gukbap_hp: { value: 0.2, min: 0, max: 1, step: 0.05 },         // 국밥: 최대 체력 + 몇 할
  makgeolli_price: { value: 40, min: 0, max: 200, step: 5 },     // 막걸리 값: 공격·치명이 오른다
  makgeolli_atk: { value: 0.15, min: 0, max: 1, step: 0.05 },    // 막걸리: 공격 + 몇 할
  makgeolli_crit: { value: 0.06, min: 0, max: 0.5, step: 0.01 }, // 막걸리: 치명 확률 +
  forge_cost: { value: 50, min: 0, max: 300, step: 5 },          // 강화 값 = 이 값 × (지금 단계 + 1)
  forge_max: { value: 5, min: 1, max: 10, step: 1 },             // 강화 최대 단계
  forge_atk: { value: 2.5, min: 0, max: 10, step: 0.5 },         // 무기 한 단계: 공격 +
  forge_def: { value: 1.5, min: 0, max: 10, step: 0.5 },         // 옷 한 단계: 방어 +
  forge_hp: { value: 10, min: 0, max: 50, step: 1 },             // 옷 한 단계: 체력 +
  forge_crit: { value: 0.015, min: 0, max: 0.1, step: 0.005 },   // 노리개 한 단계: 치명 +
  forge_shard_from: { value: 3, min: 0, max: 10, step: 1 },      // 이 단계부터는 강화에 쇳조각도 든다 (+4부터)
  forge_shard: { value: 4, min: 0, max: 40, step: 1 },           // 그때 드는 쇳조각 = 이 값 × (지금 단계 − 앞 값 + 1)
  salvage_shard: { value: 1, min: 0, max: 10, step: 1 },         // 장비 하나 녹이면 얻는 쇳조각 = 이 값 × 2^등급 (낡은 1 · 단단한 2 · 푸른 4 · 보라 8)
  craft_shard: { value: 12, min: 0, max: 100, step: 1 },         // 대장간에서 푸른 장비 하나 만드는 쇳조각
  craft_gold: { value: 120, min: 0, max: 1000, step: 10 },       // 그때 드는 엽전
  craft_purple_shard: { value: 40, min: 0, max: 200, step: 1 },  // 보랏빛 장비 하나 만드는 쇳조각
  craft_purple_gold: { value: 400, min: 0, max: 3000, step: 10 },// 그때 드는 엽전
  ally_forge_cost: { value: 80, min: 0, max: 500, step: 5 },     // 동료 장신구 강화 값 = 이 값 × (지금 단계 + 1), 쇳조각은 단계 + 1
  ally_forge_step: { value: 0.03, min: 0, max: 0.2, step: 0.01 },// 동료 장신구 한 단계가 더 올려 주는 비율
  ally_forge_max: { value: 5, min: 1, max: 10, step: 1 },        // 동료 장신구 강화 최대 단계
  scroll_price: { value: 150, min: 0, max: 800, step: 10 },      // 훈장에게 부적 비법 하나 배우는 값
  scroll_cd: { value: 0.8, min: 0.3, max: 1, step: 0.05 },       // 비법을 배운 부적의 재사용 시간 배율
  scroll_area: { value: 1.3, min: 1, max: 2, step: 0.05 },       // 비법을 배운 부적의 범위 배율
  scroll_seal: { value: 0.12, min: 0, max: 0.5, step: 0.01 },    // 봉인 비법: 봉인 확률 +

  // ---- 전직 · 재주 · 합동 필살기 (V 비기, F 합동기) ----
  job1_lv: { value: 6, min: 1, max: 40, step: 1 },              // 1차 전직 레벨 (구미호도 물리쳐야 함)
  job2_lv: { value: 12, min: 1, max: 40, step: 1 },             // 2차 전직 레벨 (이무기도 물리쳐야 함)
  job3_lv: { value: 18, min: 1, max: 40, step: 1 },             // 3차 전직 레벨 (산군도 물리쳐야 함)
  job_hp: { value: 0.09, min: 0, max: 0.3, step: 0.01 },        // 전직 한 번마다 최대 체력 +
  job_atk: { value: 0.06, min: 0, max: 0.3, step: 0.01 },       // 전직 한 번마다 공격 +
  sword_mult: { value: 0.25, min: 0, max: 1, step: 0.05 },      // 칼 계열: 전직 한 번마다 칼날 피해 +
  sword_reach: { value: 8, min: 0, max: 30, step: 2 },          // 칼 계열: 전직 한 번마다 칼날 닿는 거리 +
  talis_mult: { value: 0.3, min: 0, max: 1, step: 0.05 },       // 부적 계열: 전직 한 번마다 불꽃·물결부 피해 +
  talis_cd: { value: 0.1, min: 0, max: 0.25, step: 0.01 },      // 부적 계열: 전직 한 번마다 불꽃·물결부 대기 −
  spirit_ally: { value: 0.2, min: 0, max: 1, step: 0.05 },      // 요괴 계열: 전직 한 번마다 동료 공격·체력 +
  spirit_cd: { value: 0.15, min: 0, max: 0.3, step: 0.01 },     // 요괴 계열: 전직 한 번마다 동료기(R) 대기 −
  spirit_seal: { value: 0.05, min: 0, max: 0.2, step: 0.01 },   // 요괴 계열: 전직 한 번마다 봉인 확률 +
  art_mult: { value: 2.4, min: 1, max: 8, step: 0.1 },          // 비기(V) 피해 배율 (단계가 오를수록 더 커짐)
  art_step: { value: 0.8, min: 0, max: 3, step: 0.1 },          // 비기 단계(1차→2차→3차)마다 배율 +
  art_cd: { value: 9, min: 2, max: 30, step: 0.5 },             // 비기 재사용, 초
  art_heal: { value: 0.3, min: 0, max: 1, step: 0.05 },         // 요괴 계열 비기: 동료 회복 비율 (단계마다 +0.15)
  art_buff: { value: 8, min: 1, max: 20, step: 1 },             // 요괴 계열 3차 비기: 동료 공격 1.5배가 이어지는 시간, 초
  unite_hit: { value: 4, min: 0, max: 20, step: 1 },            // 합동 게이지: 내가 한 번 맞힐 때마다
  unite_ally: { value: 1.5, min: 0, max: 10, step: 0.5 },       // 합동 게이지: 동료가 한 번 맞힐 때마다
  unite_kill: { value: 6, min: 0, max: 30, step: 1 },           // 합동 게이지: 요괴를 쓰러뜨릴 때마다
  unite_mult: { value: 3, min: 1, max: 10, step: 0.5 },         // 합동기 피해 배율 (나와 동료 공격을 더한 값에 곱함)
  unite_r: { value: 240, min: 100, max: 500, step: 10 },        // 합동기 범위, 픽셀
  tal_max: { value: 5, min: 1, max: 10, step: 1 },              // 재주 하나를 올릴 수 있는 횟수

  // ---- 불가사리 (두 번째 보스) ----
  bul_hp: { value: 5200, min: 500, max: 15000, step: 100 },
  bul_atk: { value: 30, min: 5, max: 90, step: 1 },
  bul_armor: { value: 100, min: 10, max: 400, step: 10 },       // 쇠 껍질. 불 공격이 깎고, 다 깎이면 녹아내린다
  bul_fire_strip: { value: 14, min: 1, max: 60, step: 1 },      // 불 공격 한 번이 깎는 쇠 껍질
  bul_armor_mult: { value: 0.25, min: 0.05, max: 1, step: 0.05 },// 쇠 껍질이 남아 있을 때 불 아닌 공격의 피해 배율
  bul_melt_time: { value: 7, min: 2, max: 20, step: 0.5 },      // 녹아내린 채로 있는 시간, 초
  bul_melt_mult: { value: 1.5, min: 1, max: 3, step: 0.1 },     // 녹아내렸을 때 받는 피해 배율
  bul_eat_time: { value: 2.5, min: 0.5, max: 6, step: 0.25 },   // 쇠더미를 삼켜 껍질을 되찾는 데 걸리는 시간, 초
  bul_charge_cd: { value: 6.5, min: 2, max: 15, step: 0.25 },   // 돌진 간격, 초
  bul_spray_cd: { value: 4.2, min: 1.5, max: 12, step: 0.1 },   // 쇳조각 뿌리기 간격, 초
  bul_pool_cd: { value: 7.5, min: 3, max: 20, step: 0.25 },     // 쇳물 웅덩이 간격, 초 (체력 60% 아래부터)
  bul_pool_time: { value: 5, min: 1, max: 12, step: 0.5 },      // 쇳물 웅덩이가 남는 시간, 초
};

// 요괴 도감. type: 불·물·나무 (불>나무>물>불). heavy: 흉 인장으로 예고하는 큰 공격.
window.YOKAI = {
  wisp:  { name: '도깨비불', type: '불', hp: 46, atk: 7, speed: 95, range: 260, cd: 1.6, xp: 9, gold: 3, ranged: true, px: 3,
           basic: '불씨', heavy: null },
  water: { name: '물귀신', type: '물', hp: 70, atk: 10, speed: 80, range: 54, cd: 1.3, xp: 14, gold: 5, px: 3,
           basic: '할퀴기', heavy: { name: '끌어들이기', shape: 'line', len: 240, width: 60, mult: 1.6, pull: 170 } },
  jang:  { name: '장승 귀신', type: '나무', hp: 120, atk: 13, speed: 55, range: 60, cd: 1.8, xp: 22, gold: 7, px: 3,
           basic: '머리박기', heavy: { name: '땅울림', shape: 'ring', r: 150, mult: 1.5 } },
  club:  { name: '몽둥이 도깨비', type: '나무', hp: 110, atk: 15, speed: 85, range: 66, cd: 1.5, xp: 24, gold: 9, px: 3,
           basic: '몽둥이질', heavy: { name: '내려치기', shape: 'front', r: 110, mult: 2.2 } },
  toad:  { name: '두꺼비 요괴', type: '물', hp: 80, atk: 12, speed: 70, range: 58, cd: 1.4, xp: 16, gold: 6, px: 3,
           basic: '혀치기', heavy: { name: '덮치기', shape: 'leap', r: 78, mult: 1.9 } },
  // 대숲: 장산범은 사람 목소리를 흉내 내며 숨어 있다가 덮치고, 어둑시니는 그림자 구슬을 쏘다 대상 뒤로 순간이동한다
  jangsan: { name: '장산범', type: '나무', hp: 150, atk: 17, speed: 125, range: 62, cd: 1.2, xp: 34, gold: 11, px: 3, mimic: true,
           basic: '할퀴기', heavy: { name: '덮치기', shape: 'leap', r: 92, mult: 2.0 } },
  eoduk: { name: '어둑시니', type: '물', hp: 130, atk: 15, speed: 70, range: 230, cd: 1.7, xp: 30, gold: 10, px: 3, ranged: true,
           basic: '그림자 구슬', heavy: { name: '그림자 덮치기', shape: 'ring', r: 130, mult: 1.8, blink: true } },
  // 용소 계곡: 영노는 불을 뿜는 날짐승 요괴(봉산탈춤의 그 영노), 두억시니는 사람을 짓누르는 커다란 나무 귀신
  yeongno: { name: '영노', type: '불', hp: 160, atk: 19, speed: 105, range: 240, cd: 1.5, xp: 44, gold: 14, px: 3, ranged: true,
           basic: '불침', heavy: { name: '불길 내뿜기', shape: 'line', len: 300, width: 80, mult: 1.9 } },
  dueok: { name: '두억시니', type: '나무', hp: 260, atk: 24, speed: 60, range: 70, cd: 2.0, xp: 52, gold: 16, px: 3,
           basic: '주먹질', heavy: { name: '짓누르기', shape: 'leap', r: 100, mult: 2.3 } },
  // 설령: 창귀는 범에게 잡아먹혀 범의 종이 된 넋(사람을 홀려 범에게 데려간다), 삼목구는 눈이 셋 달린 불 개
  changgwi: { name: '창귀', type: '물', hp: 230, atk: 21, speed: 92, range: 60, cd: 1.4, xp: 62, gold: 18, px: 3,
           basic: '할퀴기', heavy: { name: '홀리는 울음', shape: 'line', len: 260, width: 70, mult: 1.7, pull: 180 } },
  sammokgu: { name: '삼목구', type: '불', hp: 250, atk: 22, speed: 135, range: 62, cd: 1.3, xp: 66, gold: 20, px: 3,
           basic: '물어뜯기', heavy: { name: '불 짖기', shape: 'line', len: 280, width: 80, mult: 2.0 } },
  // 넓힌 땅: 강철이는 용이 되지 못하고 가뭄을 부르는 불 짐승(용소 계곡 남쪽), 독각귀는 다리 하나로 뛰는 도깨비(대숲 남쪽 옛 성터)
  gangcheol: { name: '강철이', type: '불', hp: 240, atk: 24, speed: 80, range: 66, cd: 1.6, xp: 58, gold: 18, px: 3,
           basic: '할퀴기', heavy: { name: '가뭄 불길', shape: 'line', len: 260, width: 90, mult: 2.0 } },
  dokgak: { name: '독각귀', type: '나무', hp: 200, atk: 20, speed: 115, range: 60, cd: 1.4, xp: 44, gold: 15, px: 3,
           basic: '주먹질', heavy: { name: '외다리 내리찍기', shape: 'leap', r: 95, mult: 2.1 } },
};
// 진화한 이름과 필살기: 동료가 evolve_lv에 닿으면 이름이 바뀌고 몸에 기운이 돈다. 필살기는 R로 파티 모두가 함께 쓴다
window.EVOLVE = {
  wisp: { name: '푸른 귀화', skill: '불기둥', shape: 'ring', r: 95, at: 'target' },
  water: { name: '수살귀', skill: '물살 끌어당기기', shape: 'pull', r: 170, at: 'self' },
  jang: { name: '천하대장군', skill: '땅울림', shape: 'ring', r: 150, at: 'self', stun: true },
  club: { name: '도깨비 대장', skill: '방망이 내려치기', shape: 'ring', r: 80, at: 'target', mult: 1.4 },
  toad: { name: '금두꺼비', skill: '독 혀', shape: 'ring', r: 70, at: 'target', stun: true },
  jangsan: { name: '백호 장산범', skill: '그림자 덮치기', shape: 'leap', r: 90, at: 'target', mult: 1.3 },
  eoduk: { name: '그믐 어둑시니', skill: '어둠 장막', shape: 'ring', r: 140, at: 'target', stun: true },
  yeongno: { name: '불 영노', skill: '불비', shape: 'ring', r: 120, at: 'target' },
  dueok: { name: '큰 두억시니', skill: '짓누르기', shape: 'ring', r: 75, at: 'target', stun: true, mult: 1.3 },
  changgwi: { name: '호귀', skill: '홀리기', shape: 'pull', r: 170, at: 'self' },
  sammokgu: { name: '불눈 삼목구', skill: '불 짖기', shape: 'ring', r: 110, at: 'target', mult: 1.3 },
  gangcheol: { name: '불가뭄 강철이', skill: '가뭄 불비', shape: 'ring', r: 125, at: 'target', mult: 1.2 },
  dokgak: { name: '외뿔 독각대왕', skill: '외다리 땅울림', shape: 'ring', r: 120, at: 'self', stun: true },
};
window.FOX = { name: '구미호', type: '불', xp: 300, gold: 200 };
window.BUL = { name: '불가사리', type: '나무', xp: 600, gold: 400 };
window.IMUGI = { name: '이무기', type: '물', xp: 900, gold: 600 }; // 용이 되지 못한 큰 뱀. 물 속성이라 나무 공격이 잘 든다 // 쇠를 먹는 괴물. 불(火)로만 잡을 수 있다
window.SANGUN = { name: '산군', type: '나무', xp: 1300, gold: 800 }; // 설령의 주인 흰 범. 나무 속성이라 불 공격이 잘 든다
// 파티 던전 '도깨비 굴': 주마다 굴 안의 요괴 무리가 바뀐다 (그 주의 번호로 고른다)
window.DUNGEON = { name: '도깨비 굴', sets: [
  { title: '도깨비 소굴', kinds: ['club', 'wisp', 'toad'], boss: 'club' },
  { title: '물귀신 늪굴', kinds: ['water', 'toad', 'eoduk'], boss: 'water' },
  { title: '장승 무덤', kinds: ['jang', 'jangsan', 'dueok'], boss: 'dueok' },
  { title: '불씨 동굴', kinds: ['wisp', 'yeongno', 'sammokgu'], boss: 'yeongno' },
  { title: '창귀 얼음굴', kinds: ['changgwi', 'eoduk', 'water'], boss: 'changgwi' },
] };
window.STARTERS = ['wisp', 'water', 'jang'];

// 들판의 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 타일 x, 타일 y]
window.PACKS = [
  ['들판', null, ['wisp'], 1, 31, 22],
  ['들판', null, ['wisp', 'wisp'], 1, 24, 20],
  ['들판', null, ['wisp'], 1, 38, 21],
  ['들판', null, ['toad'], 2, 44, 21],
  ['들판', 'club', ['wisp', 'wisp'], 3, 31, 18],
  ['들판', null, ['toad', 'club'], 2, 45, 8],
  ['들판', null, ['club', 'toad'], 3, 34, -4],
  ['들판', null, ['wisp', 'toad'], 2, 26, -7],
  ['들판', 'club', ['wisp'], 3, 44, -6],
  ['연못가', null, ['water'], 3, 54, 34],
  ['연못가', null, ['toad', 'toad'], 3, 59, 40],
  ['연못가', 'water', ['toad', 'water'], 4, 57, 18],
  ['연못가', null, ['water', 'toad'], 4, 55, 8],
  ['연못가', null, ['water', 'water'], 4, 59, -3],
  ['연못가', null, ['toad', 'water'], 5, 54, -8],
  ['연못가', null, ['toad'], 3, 60, 44],
  ['고갯길', null, ['jang'], 4, 10, 36],
  ['고갯길', null, ['jang', 'wisp'], 4, 6, 26],
  ['고갯길', 'jang', ['club', 'jang'], 5, 9, 15],
  ['고갯길', null, ['jang', 'club'], 4, 16, 20],
  ['고갯길', null, ['club', 'club'], 5, -6, 40],
  ['고갯길', null, ['jang', 'wisp'], 5, -8, 22],
  ['고갯길', 'club', ['jang', 'jang'], 6, -5, 5],
  ['고갯길', null, ['jang', 'club'], 5, 4, -5],
  ['고갯길', null, ['jang'], 6, 14, -8],
  ['대숲', null, ['jangsan'], 6, 12, 50],
  ['대숲', null, ['eoduk', 'eoduk'], 6, 19, 58],
  ['대숲', null, ['jangsan', 'eoduk'], 7, 46, 58],
  ['대숲', 'jangsan', ['eoduk', 'jangsan'], 8, 54, 50],
  ['대숲', null, ['eoduk', 'jangsan'], 7, 7, 60],
  ['대숲', null, ['eoduk', 'jangsan'], 7, -6, 52],
  ['대숲', null, ['jangsan', 'eoduk'], 7, 4, 74],
  ['대숲', 'eoduk', ['jangsan', 'eoduk'], 9, 22, 76],
  ['대숲', null, ['eoduk'], 8, 40, 76],
  ['대숲', null, ['jangsan', 'jangsan'], 8, 56, 72],
  ['용소 계곡', null, ['yeongno', 'dueok'], 9, 68, 35],
  ['용소 계곡', null, ['dueok'], 9, 74, 43],
  ['용소 계곡', null, ['yeongno', 'yeongno'], 10, 82, 36],
  ['용소 계곡', null, ['dueok', 'yeongno'], 10, 68, 50],
  ['용소 계곡', 'dueok', ['yeongno', 'dueok'], 11, 82, 56],
  ['용소 계곡', null, ['dueok', 'water'], 10, 70, 61],
  ['용소 계곡', null, ['yeongno', 'water'], 11, 82, 68],
  ['용소 계곡', null, ['dueok', 'yeongno'], 11, 70, 72],
  ['용소 계곡', 'yeongno', ['dueok', 'water'], 12, 73, 85],
  ['용소 계곡', null, ['yeongno', 'dueok'], 12, 83, 86],
  ['용소 계곡', null, ['dueok', 'yeongno'], 11, 81, 44],
  ['설령', null, ['changgwi'], 13, 90, 32],
  ['설령', null, ['sammokgu'], 13, 103, 34],
  ['설령', null, ['changgwi', 'changgwi'], 14, 104, 46],
  ['설령', null, ['sammokgu', 'changgwi'], 14, 88, 50],
  ['설령', 'sammokgu', ['changgwi', 'sammokgu'], 15, 100, 61],
  ['설령', null, ['sammokgu', 'sammokgu'], 14, 108, 25],
  ['설령', null, ['changgwi', 'sammokgu'], 15, 116, 10],
  ['설령', null, ['changgwi'], 15, 126, 32],
  ['설령', 'changgwi', ['sammokgu', 'changgwi'], 16, 114, 58],
  ['설령', null, ['sammokgu'], 15, 96, 76],
  ['설령', null, ['changgwi', 'sammokgu'], 16, 112, 86],
  // 넓힌 땅의 새 요괴: 독각귀는 대숲 남쪽 옛 성터 둘레, 강철이는 용소 계곡 남쪽
  ['대숲', 'dokgak', ['dokgak'], 10, -4, 74], ['대숲', null, ['dokgak', 'dokgak'], 9, 4, 80], ['대숲', null, ['dokgak', 'dokgak'], 9, -9, 82], ['대숲', null, ['dokgak', 'dokgak'], 10, 8, 88], ['대숲', null, ['dokgak', 'dokgak'], 10, 2, 70],
  ['용소 계곡', 'gangcheol', ['gangcheol'], 13, 77, 76], ['용소 계곡', null, ['gangcheol', 'gangcheol'], 12, 66, 64], ['용소 계곡', null, ['gangcheol', 'gangcheol'], 12, 81, 82], ['용소 계곡', null, ['gangcheol', 'gangcheol'], 13, 69, 84], ['용소 계곡', null, ['gangcheol', 'gangcheol'], 12, 68, 68],
  // 넓은 대숲·설령이 한산하지 않게 다섯 무리씩 더
  ['대숲', null, ['jangsan', 'eoduk'], 8, -8, 66], ['대숲', null, ['eoduk', 'jangsan'], 9, -6, 87], ['대숲', null, ['jangsan', 'eoduk'], 8, 28, 72], ['대숲', null, ['eoduk', 'jangsan'], 9, 52, 87], ['대숲', null, ['jangsan', 'eoduk'], 8, 60, 60],
  ['설령', null, ['changgwi', 'sammokgu'], 15, 127, 50], ['설령', null, ['sammokgu', 'changgwi'], 16, 126, 70], ['설령', null, ['changgwi', 'sammokgu'], 15, 106, 72], ['설령', null, ['sammokgu', 'changgwi'], 14, 90, 66], ['설령', null, ['changgwi', 'sammokgu'], 15, 127, 6],
];

// 현상수배: 게시판에 차례로 붙는다. 한 바퀴 돌면 더 센 놈으로 다시. [이름 붙은 강한 요괴, 영역, 타일 위치, 최소 레벨]
window.BOUNTIES = [
  { kind: 'wisp', name: '푸른 도깨비불 대장', zone: '들판', at: [24, 23], lv: 3 },
  { kind: 'toad', name: '천 년 묵은 두꺼비', zone: '연못가', at: [56, 26], lv: 4 },
  { kind: 'jang', name: '외눈박이 장승', zone: '고갯길', at: [8, 31], lv: 5 },
  { kind: 'club', name: '쇠방망이 도깨비', zone: '들판', at: [40, 19], lv: 5 },
  { kind: 'water', name: '연못 바닥 물귀신', zone: '연못가', at: [58, 37], lv: 6 },
  { kind: 'eoduk', name: '그믐밤 어둑시니', zone: '대숲', at: [9, 54], lv: 7 },
  { kind: 'jangsan', name: '흰 그림자 장산범', zone: '대숲', at: [30, 51], lv: 8 },
  { kind: 'yeongno', name: '붉은 부리 영노', zone: '용소 계곡', at: [80, 40], lv: 10 },
  { kind: 'dueok', name: '바위 같은 두억시니', zone: '용소 계곡', at: [74, 58], lv: 11 },
  { kind: 'changgwi', name: '이름을 부르는 창귀', zone: '설령', at: [95, 45], lv: 14 },
  { kind: 'sammokgu', name: '세 눈이 타는 삼목구', zone: '설령', at: [106, 56], lv: 15 },
];

// 퀘스트 게시판: 하나 끝내면 다음이 붙는다.
window.QUESTS = [
  { title: '들판의 도깨비불', text: '도깨비불 한 마리를 봉인해 오세요', kind: 'seal', target: 'wisp', n: 1, at: [31, 27], xp: 30, gold: 20, seals: 3 },
  { title: '들판 정리', text: '들판의 요괴를 6마리 물리치세요', kind: 'kill', zone: '들판', n: 6, at: [30, 22], xp: 60, gold: 30, gear: 1 },
  { title: '연못가 약초', text: '연못가에서 반짝이는 약초 4개를 모으세요', kind: 'herb', n: 4, at: [55, 30], xp: 70, gold: 30, potions: 3 },
  { title: '몽둥이 도깨비 우두머리', text: '들판 안쪽 몽둥이 도깨비 우두머리를 물리치세요', kind: 'boss', target: 'club', n: 1, at: [31, 18], xp: 110, gold: 50, gear: 2 },
  { title: '고갯길의 장승', lv: 6, text: '고갯길 장승 귀신 우두머리를 물리치면 법당 봉인이 풀립니다', kind: 'boss', target: 'jang', n: 1, at: [9, 15], xp: 160, gold: 80, unlock: true },
  { title: '구미호 레이드', text: '봇 파티와 법당의 구미호를 물리치세요 (레벨 6 권장)', kind: 'raid', n: 1, at: [32, 7], xp: 0, gold: 0 },
  { title: '대숲의 장산범', text: '마을 남쪽 대숲에서 장산범 한 마리를 봉인하세요', kind: 'seal', target: 'jangsan', n: 1, at: [12, 50], xp: 220, gold: 80, seals: 3 },
  { title: '어둑시니 쫓기', text: '대숲의 요괴를 8마리 물리치세요', kind: 'kill', zone: '대숲', n: 8, at: [19, 56], xp: 260, gold: 90, gear: 2 },
  { title: '불가사리 토벌', text: '쇠부리터의 불가사리를 물리치세요 (훈장 어른의 이야기를 따라가면 금줄이 풀려요 · 레벨 9 권장)', kind: 'raid2', n: 1, at: [32, 58], xp: 0, gold: 0 },
  { title: '용소 계곡의 영노', text: '연못가 동쪽 길 너머 용소 계곡에서 영노 한 마리를 봉인하세요', kind: 'seal', target: 'yeongno', n: 1, at: [68, 35], xp: 320, gold: 110, seals: 3 },
  { title: '두억시니 몰아내기', text: '용소 계곡의 요괴를 8마리 물리치세요', kind: 'kill', zone: '용소 계곡', n: 8, at: [74, 45], xp: 380, gold: 130, gear: 2 },
  { title: '이무기 토벌', text: '용소의 이무기를 물리치세요 (훈장 어른의 이야기를 따라가면 금줄이 풀려요 · 나무 공격이 잘 들어요 · 레벨 12 권장)', kind: 'raid3', n: 1, at: [71.5, 24], xp: 0, gold: 0 },
  { title: '설령의 창귀', text: '용소 계곡 동쪽 길 너머 눈 덮인 설령에서 창귀 한 마리를 봉인하세요', kind: 'seal', target: 'changgwi', n: 1, at: [90, 32], xp: 460, gold: 150, seals: 3 },
  { title: '삼목구 몰아내기', text: '설령의 요괴를 8마리 물리치세요', kind: 'kill', zone: '설령', n: 8, at: [100, 45], xp: 520, gold: 170, gear: 2 },
  { title: '산군 토벌', text: '범바위의 산군을 물리치세요 (훈장 어른의 이야기를 따라가면 금줄이 풀려요 · 불 공격이 잘 들어요 · 레벨 15 권장)', kind: 'raid4', n: 1, at: [97.5, 16], xp: 0, gold: 0 },
];

// 이야기: 마을 사람에게 말을 걸면 이어진다. 한 마디가 끝나면 goal을 채워야 다음 사람이 말을 건다.
// goal: null(바로 다음) · iron(대숲 쇳조각 n개) · fox(구미호 물리치기) · bul(불가사리 물리치기)
window.STORY = [
  { npc: 'jumo', title: '쇠 긁는 소리', hint: '대장간의 대장장이에게 물어보세요', goal: null, lines: [
    '어서 와요, 사냥꾼 양반. 요즘 밤마다 마을 남쪽 대숲에서 끼익, 끼익… 쇠 긁는 소리가 나요.',
    '부엌칼이며 솥이며 쇠붙이가 하나둘 없어지고요. 대장간 영감님이 뭘 아실지도 몰라요.'] },
  { npc: 'smith', title: '사라지는 쇠붙이', hint: '대숲에서 반짝이는 쇳조각 3개를 주워 오세요', goal: { kind: 'iron', n: 3 }, lines: [
    '자네도 그 소리 들었나? 내 모루 옆에 둔 쇠까지 감쪽같이 사라졌어.',
    '대숲 길목에 쇳조각이 흩어져 있다더군. 세 개만 주워다 주게. 뭔 짓인지 봐야겠어.'] },
  { npc: 'smith', title: '이빨 자국', hint: '우물가의 훈장 어른께 쇳조각을 보여 드리세요', goal: null, reward: { potions: 2, gold: 40 }, lines: [
    '…이건 망치 자국이 아니야. 이빨 자국이다. 무언가가 쇠를 씹어 먹고 뱉은 게야.',
    '이런 건 책을 읽은 사람이 알지. 우물가의 훈장 어른께 가 보게. 약재 몇 개 챙겨 주지.'] },
  { npc: 'hunjang', title: '불가사리', hint: '법당의 구미호를 물리치세요 (게시판 퀘스트를 따라가면 돼요)', goal: { kind: 'fox' }, lines: [
    '이 이빨 자국… 옛 책에 나오는 불가사리로구나. 쇠를 먹을수록 커지는 괴물이지.',
    '이름 그대로 불(火)로만 죽일 수 있다(可殺)고 했다. 쇠 껍질을 불로 녹여야 칼이 들어간다.',
    '법당에 구미호가 들어앉은 것도 그놈을 피해 도망쳐 온 게야. 구미호를 물리치고 여우구슬을 가져오너라. 대숲 쇠부리터의 금줄을 풀 수 있을 게다.'] },
  { npc: 'hunjang', title: '쇠부리터로', hint: '대숲 깊은 곳 쇠부리터의 불가사리를 물리치세요 (불꽃부 X로 쇠 껍질을 녹이세요)', goal: { kind: 'bul' }, open: true, lines: [
    '여우구슬이 빛나는구나! 이 빛이면 쇠부리터의 금줄이 풀린다.',
    '명심하거라. 껍질이 남아 있으면 칼은 거의 먹히지 않는다. 불꽃부와 불 요괴로 껍질을 녹이고, 녹아내린 틈에 몰아쳐라.',
    '녹은 놈은 쇠더미를 삼켜 껍질을 되찾으려 할 게다. 쇠더미가 다 없어지면 껍질도 반밖에 못 돋지.'] },
  { npc: 'jumo', title: '조용한 밤', hint: '훈장 어른이 찾으신대요', goal: null, reward: { gold: 300, gear: 3, xp: 300 }, lines: [
    '세상에, 소리가 뚝 그쳤어요! 사냥꾼 양반이 해냈군요.',
    '오늘 국밥은 공짜예요. 마을 사람들이 모은 거니 이것도 받아 가요. 보랏빛이 도는 게 귀한 물건 같아요.',
    '참, 훈장 어른이 사냥꾼 양반을 찾으시던데요. 얼굴빛이 어두우셨어요.'] },
  { npc: 'hunjang', title: '용소의 울음', hint: '연못가 동쪽 용소 계곡에서 요괴를 6마리 물리치고 돌아오세요', goal: { kind: 'kill', zone: '용소 계곡', n: 6 }, lines: [
    '불가사리가 사라지자 이번엔 동쪽 계곡에서 밤마다 우는 소리가 들리는구나.',
    '연못가 동쪽 길을 따라가면 용소 계곡이다. 깊은 소(沼)에 천 년을 묵은 이무기가 산다고 했지.',
    '용이 되지 못한 놈은 한을 품는 법. 계곡의 영노와 두억시니가 들끓는 것도 그 때문일 게다. 먼저 계곡을 살펴보고 오너라.'] },
  { npc: 'hunjang', title: '용소로', hint: '용소 계곡 북쪽 용소의 이무기를 물리치세요 (나무 공격이 잘 들어요)', goal: { kind: 'imugi' }, open2: true, lines: [
    '역시 그랬구나. 이 부적을 가져가거라. 용소 앞의 금줄이 풀릴 게다.',
    '이무기는 물 기운이라 나무에 약하다. 장승 귀신이나 두억시니 같은 나무 요괴를 데려가거라.',
    '발밑에 물이 고이면 물기둥이 솟는다. 놈이 물에 숨으면 발밑을 조심하고, 꼬리 앞에는 서지 마라.'] },
  { npc: 'jumo', title: '맑은 계곡', hint: '훈장 어른이 다시 찾으신대요', goal: null, reward: { gold: 500, gear: 3, xp: 500 }, lines: [
    '계곡물이 맑아졌대요! 빨래하러 간 아낙들이 다 그 얘기예요.',
    '이건 마을에서 드리는 거예요. 사냥꾼 양반 덕분에 저잣거리가 다시 북적이네요.',
    '그런데… 동쪽 고개 너머에 벌써 눈이 내렸대요. 훈장 어른이 또 걱정을 하시더라고요.'] },
  { npc: 'hunjang', title: '이름을 부르는 소리', hint: '용소 계곡 동쪽 길 너머 설령에서 요괴를 6마리 물리치고 돌아오세요', goal: { kind: 'kill', zone: '설령', n: 6 }, lines: [
    '왔느냐. 동쪽 설령을 넘던 소금 장수가 돌아오지 않았다.',
    '눈길에서 누가 제 이름을 부르기에 따라갔다는 사람도 있다. 창귀(倀鬼)의 짓이다.',
    '범에게 잡아먹힌 넋은 범의 종이 되어, 다음 사람을 범에게 데려간다고 했지. 설령을 살펴보고 오너라.'] },
  { npc: 'hunjang', title: '범바위로', hint: '설령 북쪽 범바위의 산군을 물리치세요 (불 공격이 잘 들어요)', goal: { kind: 'sangun' }, open3: true, lines: [
    '창귀가 들끓는다면 그 위에 범이 있다. 설령의 주인, 산군(山君)이라 부르는 흰 범이다.',
    '이 부적이면 범바위 앞의 금줄이 풀린다. 산군은 나무 기운이니 불로 맞서거라. 도깨비불이나 삼목구가 좋겠지.',
    '놈이 웅크리면 덮쳐 올 자리를 피하고, 크게 숨을 들이켜면 멀리 물러나라. 성이 나면 창귀를 부를 게다.'] },
  { npc: 'jumo', title: '봄눈 녹듯', hint: '', goal: null, end: true, reward: { gold: 800, gear: 3, xp: 800 }, lines: [
    '소금 장수 아저씨가 돌아왔어요! 눈길에서 헤매다 범바위 쪽 불빛을 보고 내려왔대요.',
    '설령 너머 장도 다시 선대요. 사냥꾼 양반, 이건 마을 사람들 마음이에요. 이제 산군 잡은 사냥꾼이라고 소문 다 났어요.'] },
];

// 전직: 견습 사냥꾼 → 1차 → 2차 → 3차. 길은 셋 가운데 하나를 1차 때 고른다.
// 조건: 레벨(tune.job1_lv 등) + 그 지역 보스를 물리침 + 훈장 어른의 시험(그 길의 방식으로 요괴를 쓰러뜨리기).
// 비기(V)는 길마다 다르고, 전직할 때마다 더 세지거나 모양이 바뀐다. Z·X·C의 이름도 길과 단계에 따라 바뀐다.
window.JOBS = {
  start: '견습 사냥꾼',
  boss: [null, { flag: 'won', name: '구미호' }, { flag: 'won3', name: '이무기' }, { flag: 'won4', name: '산군' }],
  trial: [null, { zone: '대숲', n: 12 }, { zone: '용소 계곡', n: 14 }, { zone: '설령', n: 16 }],
  lines: {
    sword: { name: '칼의 길', tag: 'slash', how: '칼날(Z)이나 비기로', col: '#9cd0ff',
      names: ['환도객', '별운검', '검선'],
      desc: '칼날이 세지고 더 멀리 닿는다. 앞으로 뛰어들며 베는 비기',
      z: ['칼날', '환도 베기', '별운 베기', '검선 베기'],
      art: ['돌진 베기', '회오리 베기', '천검'],
      artDesc: ['앞으로 뛰어들며 길 위의 요괴를 벤다', '제자리에서 돌며 둘레를 모두 벤다', '하늘에서 칼 여덟 자루가 떨어져 둘레를 베고 잠시 묶는다'],
      lines: ['칼을 고른 게냐. 칼은 마음이 흔들리면 같이 흔들린다.', '대숲에 가서 네 칼로 요괴를 쓰러뜨려 보아라. 부적에 기대지 말고.'],
      done: ['칼끝이 곧아졌구나. 이제 너를 {name} 부르마.'],
      unite: '칼바람 진' },
    talis: { name: '부적의 길', tag: 'talis', how: '불꽃부·물결부(X·C)나 비기로', col: '#ffb070',
      names: ['부적사', '도사', '진인'],
      desc: '불꽃부·물결부가 세지고 더 자주 쓴다. 벼락을 내리는 비기',
      x: ['불꽃부', '불꽃부', '세 갈래 불꽃', '다섯 갈래 불꽃'], c: ['물결부', '물결부', '큰 물결부', '바다 물결'],
      art: ['뇌전부', '쇠사슬 뇌전부', '구천 뇌전부'],
      artDesc: ['가장 가까운 요괴에게 벼락을 내린다 (나무 기운)', '벼락이 요괴 셋을 차례로 건너뛴다', '벼락이 요괴 여섯을 건너뛰고 잠시 묶는다'],
      lines: ['부적을 고른 게냐. 글씨 한 획에도 뜻이 실려야 한다.', '대숲에 가서 부적으로 요괴를 쓰러뜨려 보아라. 칼에 기대지 말고.'],
      done: ['획에 힘이 붙었구나. 이제 너를 {name} 부르마.'],
      unite: '오방 부적진' },
    spirit: { name: '요괴의 길', tag: 'ally', how: '동료 요괴가', col: '#9ce090',
      names: ['요괴지기', '박수무당', '만신'],
      desc: '동료 요괴가 세지고 동료기(R)를 더 자주 쓴다. 봉인이 잘 붙는다. 동료를 살리는 비기',
      art: ['신장 부르기', '넋 부르기', '만신굿'],
      artDesc: ['동료의 체력을 채운다', '동료의 체력을 더 채우고 쓰러진 동료를 일으킨다', '동료를 일으키고 잠시 동료 공격이 1.5배가 된다'],
      lines: ['요괴와 함께 가는 길을 고른 게냐. 봉인한 넋도 벗이 될 수 있지.', '대숲에 가서 동료 요괴가 요괴를 쓰러뜨리게 해 보아라. 너는 뒤에서 거들기만 하고.'],
      done: ['요괴들이 너를 믿는구나. 이제 너를 {name} 부르마.'],
      unite: '큰굿' },
  },
  // 2차·3차 시험을 받을 때 훈장 어른이 하는 말
  next: [null, null,
    ['한 고비를 넘었구나. 이번엔 용소 계곡이다.', '계곡의 요괴를 네 길의 방식으로 쓰러뜨리고 오너라.'],
    ['이제 마지막 고비다. 설령의 눈보라 속에서 네 길을 증명하거라.', '거기서 돌아오면 더 가르칠 것이 없다.']],
};

// 재주: 레벨이 하나 오를 때마다 재주 한 점. 도감 창(Tab)의 '사냥꾼' 탭에서 고른다. [이름, 설명, 한 번에 오르는 값, 1차 전직이 필요한가]
window.TALENTS = {
  body: ['단련', '최대 체력 +5%', 0.05],
  blade: ['날붙이', '칼날과 칼 비기 피해 +6%', 0.06],
  ink: ['부적 글씨', '불꽃부·물결부와 부적 비기 피해 +6%', 0.06],
  swift: ['날랜 몸', '구르기 대기 −8%, 걷는 속도 +3%', 0.08],
  bond: ['벗 부름', '동료 공격·체력 +6%', 0.06],
  sealer: ['봉인 손', '봉인 확률 +2%', 0.02],
  art: ['비기 단련', '비기 피해·회복 +10%, 대기 −5%', 0.1, true],
  unite: ['합동 수련', '합동 게이지가 15% 빨리 차고 합동기 피해 +10%', 0.1, true],
};

// 마을 사람 부탁: 사람마다 차례로 이어지는 이야기. 단계마다 필요한 레벨(lv), 할 일(goal)과 보상. choice가 있으면 둘 중 하나를 고른다.
// goal.kind: 'kill' 그 지역 요괴 n마리 · 'kind' 그 요괴 n마리 · 'seal' 아무 요괴 n번 봉인 · 'gold' 엽전 내기
window.ERRANDS = {
  pojol: { name: '포졸', steps: [
    { title: '들판 순찰', lv: 2, lines: ['자네가 그 요괴 사냥꾼인가? 나 혼자 순찰을 돌기엔 들판이 너무 넓어.', '들판의 요괴를 8마리만 줄여 주게. 장꾼들이 마음 놓고 다니게.'],
      goal: { kind: 'kill', zone: '들판', n: 8 }, hint: '들판에서 요괴 8마리', done: '고맙네. 덕분에 오늘은 순찰이 수월하겠어.', reward: { gold: 60, xp: 80 } },
    { title: '쇠방망이 소동', lv: 4, lines: ['큰일이야. 몽둥이 도깨비들이 장꾼 수레를 뒤집고 다닌다네.', '몽둥이 도깨비 4마리를 혼내 주게. 놈들이 씨름을 좋아하니 조심하고.'],
      goal: { kind: 'kind', k: 'club', n: 4 }, hint: '몽둥이 도깨비 4마리', done: '놈들 방망이를 몇 개 주워 왔네. 이건 자네 몫일세.', reward: { gold: 120, xp: 200, seals: 3 } },
    { title: '엽전 꾸러미', lv: 4, lines: ['도깨비가 떨군 엽전 꾸러미가 나왔는데, 주막 장부를 보니 보부상 것 같아.', '자네가 찾은 거니 자네가 정하게. 어떻게 할 텐가?'],
      choice: [
        { name: '보부상에게 돌려준다', desc: '보상: 보부상의 감사 (봉인부 6, 약재 3)', reply: '역시 자네는 바른 사람이군. 보부상이 꼭 갚겠다더군.', reward: { seals: 6, potions: 3, xp: 150 }, flag: 'honest' },
        { name: '나라에 바친다', desc: '보상: 관아 포상금 (엽전 300)', reply: '관아에 넣겠네. 포상금은 자네 몫이야.', reward: { gold: 300, xp: 150 } }] },
    { title: '고갯길의 장승', lines: ['고갯길 장승이 밤마다 자리를 옮긴다는 소문이 있어. 장꾼들이 길을 잃는다네.', '장승 귀신 5마리를 잡아 주게. 그러면 길이 다시 곧아질 게야.'],
      goal: { kind: 'kind', k: 'jang', n: 5 }, hint: '장승 귀신 5마리', done: '길이 곧아졌다고 장꾼들이 난리야! 이건 관아에서 내린 칼이네.', reward: { gold: 200, xp: 400, gear: 2 } },
  ] },
  seonbi: { name: '선비', steps: [
    { title: '잃어버린 시', lv: 3, lines: ['허허, 과거를 보러 한양 가는 길인데 시를 적은 종이를 연못가에서 잃었소.', '두꺼비 요괴가 물고 갔다오. 두꺼비 요괴 3마리를 잡아 주시겠소?'],
      goal: { kind: 'kind', k: 'toad', n: 3 }, hint: '두꺼비 요괴 3마리', done: '찾았소! 조금 젖었지만 글씨는 그대로구려.', reward: { gold: 80, xp: 120 } },
    { title: '먹을 갈 물', lv: 5, lines: ['시를 다시 옮겨 적으려는데 먹을 갈 맑은 물이 없소.', '연못 물귀신이 물을 흐려 놓는다 하오. 물귀신 4마리를 물리쳐 주시오.'],
      goal: { kind: 'kind', k: 'water', n: 4 }, hint: '물귀신 4마리', done: '물이 맑아졌소. 이 먹으로 쓴 부적은 잘 붙을 게요.', reward: { seals: 4, xp: 250 } },
    { title: '시제(詩題)', lv: 5, lines: ['과거 시제가 "요괴를 다스리는 법"이라 하오. 실제로 본 사람의 이야기를 듣고 싶소.', '요괴를 3번 봉인해 보이시오. 그걸 보고 시를 짓겠소.'],
      goal: { kind: 'seal', n: 3 }, hint: '요괴 3번 봉인', done: '눈으로 보니 붓이 저절로 움직이오!', reward: { gold: 150, xp: 350 } },
    { title: '두 갈래 길', lv: 6, lines: ['시가 완성되었소. 그런데… 과거를 보러 갈지, 이 마을에 남아 아이들을 가르칠지 모르겠소.', '사냥꾼께서 한마디 해 주시오.'],
      choice: [
        { name: '한양으로 가라고 한다', desc: '보상: 선비가 남긴 노리개 (보랏빛일 수도)', reply: '그렇지요, 가 보겠소! 이건 정표로 드리리다.', reward: { gear: 3, xp: 300 } },
        { name: '마을에 남으라고 한다', desc: '보상: 선비의 가르침 (재주 한 점 더)', reply: '그럼 남겠소. 내가 아는 것을 사냥꾼께도 나눠 드리리다.', reward: { talent: 1, xp: 300 }, flag: 'stay' }] },
  ] },
  peddler: { name: '보부상', steps: [
    { title: '도둑맞은 짐', lv: 7, lines: ['아이고, 사냥꾼 나리! 대숲 길에서 짐을 몽땅 털렸소.', '어둑시니가 그림자 속으로 끌고 갔다오. 어둑시니 3마리만 잡아 주시오.'],
      goal: { kind: 'kind', k: 'eoduk', n: 3 }, hint: '어둑시니 3마리', done: '보따리가 돌아왔소! 이건 고마움의 표시요.', reward: { gold: 120, potions: 2, xp: 300 } },
    { title: '장사 밑천', lv: 7, lines: ['짐은 찾았는데 장사 밑천이 모자라오. 엽전 150닢만 빌려주시면 곱절로 갚으리다.'],
      choice: [
        { name: '엽전 150닢을 빌려준다', desc: '다음 부탁을 마치면 곱절로 돌려받는다', cost: 150, reply: '은혜는 잊지 않겠소! 계곡 장에서 크게 남겨 오리다.', flag: 'lent' },
        { name: '거절한다', desc: '아무 일도 없다', reply: '하긴, 떠돌이 장꾼을 어찌 믿겠소. 허허.' }] },
    { title: '계곡 장', lv: 10, lines: ['용소 계곡 너머에서 장이 선다오. 그런데 영노가 하늘에서 불을 뿜어 갈 수가 없소.', '영노 4마리를 쫓아 주시오.'],
      goal: { kind: 'kind', k: 'yeongno', n: 4 }, hint: '영노 4마리', done: '장사가 아주 잘 되었소!', reward: { gold: 200, xp: 600 }, ifFlag: { lent: { gold: 300, msg: '빌려주신 150닢, 곱절로 갚소!' } } },
    { title: '설령의 소금', lv: 14, lines: ['설령 너머로 소금을 지고 가야 하는데, 세 눈 개가 길을 막고 있다오.', '삼목구 4마리를 물리쳐 주시오. 이게 마지막 부탁이오.'],
      goal: { kind: 'kind', k: 'sammokgu', n: 4 }, hint: '삼목구 4마리', done: '이제 팔도 어디든 갈 수 있겠소. 이건 제가 가진 가장 귀한 물건이오.', reward: { gold: 300, xp: 900, gear: 3 } },
  ] },
};

// 장비: 등급 0 흰 · 1 초록 · 2 파랑 · 3 보라
window.GEAR = {
  slots: { weapon: '무기', armor: '옷', charm: '노리개', ally: '동료 장신구' },
  // 동료 장신구: 동료 하나에 하나씩 단다. [이름, 무엇을 올리나] — hp 체력, atk 공격, both 둘 다 조금씩
  ally_bases: [['방울', 'hp'], ['구슬 목걸이', 'atk'], ['오색 매듭', 'both']],
  bases: {
    weapon: ['부적 칼', '환도', '삼지창 부적검'],
    armor: ['무명 도포', '철릭', '쾌자'],
    charm: ['나무 노리개', '옥 노리개', '호박 노리개'],
  },
  rarity: ['낡은', '단단한', '푸른 기운의', '보랏빛 전설의'],
  rarity_col: ['#e8e2d0', '#7ce070', '#5ca8ff', '#c27cff'],
  rarity_weight: [60, 28, 10, 2],
  armor_col: ['#e8e2d0', '#6fae62', '#4a6fc0', '#7a4aa8'],
  weapon_col: ['#b8c0c8', '#9ce090', '#9cd0ff', '#e0b0ff'],
};

// 봇 플레이어 (모두 봇이라고 표시된다)
window.BOTS = {
  names: ['막걸리왕', '한양불주먹', '부적장인', '갓쓴고양이', '도깨비사냥꾼', '물귀신무서워', '장승지기', '엽전부자', '달밤산책', '초보무녀', '구미호잡자', '저잣거리단골', '삼지창', '호박엿'],
  chat: [
    '들판 우두머리 같이 잡을 분?', '봉인부 하나만 빌려주실 분 ㅠ', '도깨비불 불속성이라 물결부 잘 들어요', '연못가 두꺼비 덮치기 아프다',
    '대장간 앞 자리 좋네', '오늘 보라색 노리개 떴다!!', '구미호 꼬리 줄면 빨라지는 거 실화?', '장승은 불부적으로 지져야 함', '흉 뜨면 구르세요 여러분',
    '치유소 무녀님 친절하시네', '고갯길 무서워서 못 가겠음', '레벨 6 되면 법당 가요', '엽전 다 썼다..', '물귀신 끌어당기기 옆으로 피하면 됨',
    '대숲에서 누가 부르면 대답하지 마요 장산범임', '어둑시니 순간이동 너무 얄미움', '불가사리는 불로만 녹는대', '길에서 보부상 만나면 봉인부 사 두세요', '궤짝 열었는데 요괴 튀어나옴 ㅋㅋ',
  ],
  cheer_lv: ['렙업 ㅊㅊ', '오 레벨업 축하!', '빠르시네요 ㄷㄷ', '가즈아'],
  cheer_seal: ['봉인 성공 ㅊㅊ', '오 그거 잡으셨네', '도감 하나 더!'],
};
