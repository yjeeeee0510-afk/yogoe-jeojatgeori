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
  shake_weak: { value: 0.4, min: 0, max: 1, step: 0.05 },       // 환경설정의 화면 흔들림 '약하게': 원래 흔들림에 곱하는 몫
  heart_cut: { value: 0.25, min: 0, max: 0.6, step: 0.05 },       // 체력이 이 비율 아래면 심장 소리

  // ---- 휴대폰 버튼 ----
  touch_fight_r: { value: 340, min: 150, max: 700, step: 10 },     // 요괴가 이만큼 가까우면 큰 버튼은 늘 베기
  touch_fight_keep: { value: 1.2, min: 0, max: 5, step: 0.1 },     // 요괴가 사라져도 이만큼은 베기로 둔다, 초
  touch_potion_at: { value: 0.7, min: 0.1, max: 1, step: 0.05 },   // 체력이 이 몫보다 적으면 약재 버튼이 보인다
  touch_hold: { value: 0.35, min: 0.15, max: 1, step: 0.05 },      // 필살을 이만큼 누르고 있으면 셋이 펼쳐진다, 초

  // ---- 조작 안내 ----
  help_hint_t: { value: 9, min: 2, max: 20, step: 1 },           // 새로 시작할 때 '이동은 방향키, 도움말은 P'가 떠 있는 시간, 초

  // ---- 창의 목록 ----
  nav_delay: { value: 0.35, min: 0.15, max: 1, step: 0.05 },    // 위아래를 누르고 있을 때 이어서 움직이기 시작할 때까지, 초
  nav_every: { value: 0.09, min: 0.03, max: 0.4, step: 0.01 },  // 이어서 움직일 때 한 칸마다, 초
  nav_page: { value: 0.4, min: 0.1, max: 1, step: 0.05 },       // 도감에서 누르고 있을 때 한 쪽마다, 초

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
  hit_top: { value: 1, min: 0, max: 1, step: 0.05 },          // 내 공격과 동료 공격이 맞는 높이: 0이면 발밑만, 1이면 머리끝까지
  slash_range: { value: 78, min: 40, max: 140, step: 2 },       // Z 칼날이 닿는 거리, 픽셀
  slash_cd: { value: 0.3, min: 0.15, max: 0.8, step: 0.01 },    // Z 사이 간격, 초
  auto_aim: { value: 150, min: 60, max: 300, step: 10 },        // 이 안의 가장 가까운 적 쪽으로 돌아서 친다, 픽셀
  fire_cd: { value: 3.5, min: 1, max: 10, step: 0.25 },         // X 불꽃부(부적의 길)와 힘껏 베기(전직 전) 재사용, 초
  fire_mult: { value: 1.8, min: 0.5, max: 4, step: 0.1 },       // X 불꽃부·힘껏 베기 피해 배율
  fire_radius: { value: 80, min: 30, max: 160, step: 5 },       // X 폭발 반경, 픽셀
  wave_cd: { value: 5.5, min: 1, max: 12, step: 0.25 },         // C 물결부(부적의 길)와 밀어 베기(전직 전) 재사용, 초
  wave_mult: { value: 1.3, min: 0.5, max: 4, step: 0.1 },       // C 물결부·밀어 베기 피해 배율
  wave_range: { value: 150, min: 60, max: 260, step: 5 },       // C 부채꼴 거리, 픽셀
  knockback: { value: 260, min: 0, max: 600, step: 10 },        // C 밀쳐내는 힘, 픽셀/초
  bag_stack: { value: 999, min: 1, max: 9999, step: 1 },        // 가방 한 칸에 보이는 소모품·재료의 수. 넘으면 다음 칸으로 (bag.js, BAG-STACK-001)
  pot_heal1: { value: 0.1, min: 0.05, max: 1, step: 0.05 },     // 초급 약재 하나에 최대 체력의 몇 할 (potions.js, POTION-TIER-001)
  pot_heal2: { value: 0.25, min: 0.05, max: 1, step: 0.05 },    // 중급
  pot_heal3: { value: 0.5, min: 0.05, max: 1, step: 0.05 },     // 고급
  pot_craft: { value: 3, min: 1, max: 30, step: 1 },            // 위 단계를 한 번 만드는 데 드는 아래 단계 약재
  pot_make: { value: 2, min: 1, max: 10, step: 1 },             // 한 번에 만들어지는 수 (1이면 만들수록 회복량이 준다: 30% → 25%)
  pot2_gold: { value: 50, min: 0, max: 5000, step: 10 },        // 중급을 한 번 만드는 엽전
  pot3_gold: { value: 200, min: 0, max: 10000, step: 10 },      // 고급을 한 번 만드는 엽전
  pot3_mat: { value: 5, min: 0, max: 100, step: 1 },            // 고급을 한 번 만드는 요괴 재료 (아무 종류나)
  pot_healer: { value: 2, min: 0, max: 10, step: 1 },           // 치유소가 채워 주는 약재 (세 단계를 합쳐 이만큼까지)
  pot_t_start: { value: 1, min: 1, max: 3, step: 1 },           // 어디서 어느 단계가 나오나: 처음 가진 것
  pot_t_drop: { value: 1, min: 1, max: 3, step: 1 },            // 요괴가 떨군 것·약초·궤짝·보부상
  pot_t_healer: { value: 2, min: 1, max: 3, step: 1 },          // 치유소
  pot_t_quest: { value: 2, min: 1, max: 3, step: 1 },           // 퀘스트·이야기·부탁·주간 도전·도깨비 굴·장 보따리
  pot_t_boss: { value: 3, min: 1, max: 3, step: 1 },            // 보스 첫 승리
  pot_t_cave: { value: 3, min: 1, max: 3, step: 1 },            // 끝없는 굴 안에서만 쓰는 것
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

  seal_craft: { value: 10, min: 2, max: 30, step: 1 },          // 위 단계 하나에 드는 아래 단계 봉인부 수 (seals.js)
  seal2_bonus: { value: 0.25, min: 0, max: 0.6, step: 0.01 },   // 중급·고급의 봉인 확률 더하기
  seal3_sure: { value: 0.4, min: 0.1, max: 1, step: 0.05 },     // 고급: 남은 체력이 이 비율 아래면 반드시 봉인
  seal3_mat: { value: 20, min: 0, max: 100, step: 1 },          // 고급 하나에 드는 요괴 재료 (아무 종류나)
  seal3_gold: { value: 1000, min: 0, max: 10000, step: 50 },    // 고급 하나에 드는 엽전
  lv_max: { value: 100, min: 1, max: 999, step: 1 },            // 사냥꾼의 최고 레벨. 그 뒤의 경험치는 덕이 된다 (after-max.js)
  deok_need: { value: 30000, min: 1000, max: 1000000, step: 1000 }, // 첫 덕에 드는 경험치
  deok_grow: { value: 0.02, min: 0, max: 0.2, step: 0.005 },    // 덕 하나마다 다음 덕에 드는 경험치가 느는 비율
  deok_stat: { value: 0.002, min: 0, max: 0.05, step: 0.001 },  // 덕 하나마다 오르는 공격과 체력
  deok_cap: { value: 50, min: 0, max: 500, step: 5 },           // 능력치는 이 덕까지만 오른다
  deok_seal: { value: 5, min: 1, max: 50, step: 1 },            // 덕이 이만큼 쌓일 때마다 중급 봉인부 하나
  week_seal2: { value: 1, min: 0, max: 5, step: 1 },            // 주간 도전 보상의 중급 봉인부
  bseal_at: { value: 0.1, min: 0.02, max: 0.5, step: 0.01 },    // 보스 봉인: 남은 체력이 이 비율 아래면 된다 (boss-seal.js)
  bseal_floor: { value: 0.03, min: 0.01, max: 0.1, step: 0.01 },// 봉인할 준비가 된 사냥꾼 앞에서 버티는 체력
  bseal_wait: { value: 5, min: 0, max: 20, step: 0.5 },         // 그렇게 버티는 시간, 초
  bseal_stamp: { value: 1.3, min: 0.3, max: 4, step: 0.1 },     // 도장 하나가 찍히는 시간, 초
  bseal_r: { value: 420, min: 100, max: 1000, step: 10 },       // 봉인할 수 있는 거리
  bseal_hp: { value: 435, min: 50, max: 3000, step: 10 },       // 보스 동료의 바탕 체력: 황천나루·구름재 요괴의 평균
  bseal_atk: { value: 28.5, min: 1, max: 300, step: 0.5 },      // 보스 동료의 바탕 공격 (1.4초에 한 번 칠 때)
  bseal_mult: { value: 1.15, min: 1, max: 2, step: 0.01 },      // 두 번 진화한 같은 레벨 동료보다 이만큼 세다
  bseal_tall: { value: 118, min: 50, max: 250, step: 2 },       // 보스 동료의 화면 키
  chief_mult: { value: 1.1, min: 1, max: 2, step: 0.01 },       // 우두머리 동료의 체력·공격 배율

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
  xp_base: { value: 55, min: 10, max: 200, step: 1 },           // 사냥꾼 레벨 n→n+1 필요 경험치 = xp_base × n^xp_pow
  xp_pow: { value: 1.65, min: 1, max: 2.5, step: 0.05 },        // 클수록 뒤 레벨이 천천히 오른다
  ally_lv_max: { value: 200, min: 1, max: 999, step: 1 },       // 동료 요괴의 최고 레벨. 이미 넘긴 동료는 그대로 둔다
  ally_xp_base: { value: 27.2, min: 5, max: 200, step: 0.1 },   // 동료 레벨 n→n+1 필요 경험치 = ally_xp_base × n^1.2 (사냥꾼 표와 따로 둠)
  orb_xp: { value: 100, min: 10, max: 1000, step: 10 },         // 기운 구슬 하나가 주는 동료 경험치 (ALLY-WIN-001)
  orb_base: { value: 0.05, min: 0, max: 1, step: 0.01 },        // 동료를 구슬로 바꿀 때, 잡은 레벨까지의 경험치에서 돌려받는 몫 (갓 잡은 것은 그 요괴 두 마리~일곱 마리 잡은 만큼)
  orb_keep: { value: 0.5, min: 0, max: 1, step: 0.05 },         // 잡은 뒤에 키운 경험치에서 돌려받는 몫
  bounty_xp: { value: 0.25, min: 0, max: 1, step: 0.05 },       // 수배 보상 경험치 = 지금 레벨에 필요한 경험치의 이만큼
  bounty_xp_low: { value: 0.12, min: 0, max: 1, step: 0.01 },   // 저잣거리와 장승골의 수배 보상 경험치 (JEOJAT-PACE-001)
  cap_field: { value: 8, min: 1, max: 100, step: 1 },           // 이 레벨부터 들판·연못가·고갯길 요괴의 경험치가 over_xp배
  cap_bamboo: { value: 11, min: 1, max: 100, step: 1 },         // 이 레벨부터 대숲 요괴의 경험치가 over_xp배
  cap_jeojat: { value: 17, min: 1, max: 100, step: 1 },         // 이 레벨부터 저잣거리의 모든 경험치가 over_xp배 (굴은 산군을 이기기 전까지만)
  dun_xp: { value: 0.3, min: 0, max: 1, step: 0.05 },           // 도깨비 굴 보상 경험치 = 지금 레벨에 필요한 경험치의 이만큼
  gear_drop: { value: 0.22, min: 0, max: 1, step: 0.01 },       // 졸개가 장비를 떨굴 확률 (우두머리는 항상)
  ally_gear_drop: { value: 0.05, min: 0, max: 0.5, step: 0.01 }, // 요괴가 동료 장신구를 떨굴 확률 (우두머리는 세 배)
  ally_gear_base: { value: 0.1, min: 0, max: 0.5, step: 0.01 },  // 동료 장신구가 올려 주는 비율 (낡은 것)
  ally_gear_step: { value: 0.06, min: 0, max: 0.3, step: 0.01 }, // 등급 하나마다 더 올려 주는 비율
  rare_luck: { value: 1, min: 0.2, max: 4, step: 0.1 },         // 높은 등급이 나올 운 배율
  potion_drop: { value: 0.1, min: 0, max: 1, step: 0.01 },

  // ---- 마을과 봇 ----
  bot_count: { value: 9, min: 0, max: 16, step: 1 },            // 봇 플레이어 수
  chat_gap: { value: 5, min: 1, max: 20, step: 0.5 },           // 봇 채팅 사이 평균 간격, 초
  npc_walk: { value: 52, min: 0, max: 200, step: 2 },           // 마을 사람이 마당을 걷는 속도, 픽셀/초
  npc_rest: { value: 4, min: 0.5, max: 20, step: 0.5 },         // 걷고 나서 쉬는 시간의 평균, 초
  npc_notice: { value: 130, min: 60, max: 400, step: 10 },      // 사냥꾼이 이만큼 다가오면 멈춰서 바라본다, 픽셀 (말 걸기 90보다 넓게)
  npc_gate: { value: 1.7, min: 0, max: 4, step: 0.1 },          // 문에서 이만큼 안에는 서지 않는다, 칸
  npc_apart: { value: 2.2, min: 0, max: 6, step: 0.1 },         // 게시판과 치유 자리에서 이만큼 안에는 서지 않는다, 칸 (F가 엇갈리지 않게)
  healer_roam: { value: 90, min: 0, max: 300, step: 10 },       // 무녀는 제자리에서 이만큼 안에서만 걷는다, 픽셀 (급할 때 찾기 쉽게)
  stuck_hop: { value: 0.7, min: 0.2, max: 5, step: 0.1 },       // 동료가 담에 이만큼 걸려 있으면 사냥꾼 곁으로 온다, 초
  bot_dps: { value: 6, min: 0, max: 30, step: 1 },              // 들판에서 싸우는 봇의 초당 피해

  // ---- 구미호 레이드 ----
  fox_hp: { value: 12000, min: 500, max: 40000, step: 100 },
  fox_atk: { value: 20, min: 5, max: 80, step: 1 },
  fox_volley_cd: { value: 2.4, min: 0.8, max: 6, step: 0.1 },   // 여우불 부채꼴 간격, 초
  fox_heavy_cd: { value: 5, min: 2, max: 12, step: 0.25 },      // 큰 공격 간격, 초
  fox_tail_haste: { value: 0.05, min: 0, max: 0.1, step: 0.01 },// 잃은 꼬리 하나당 예고 시간과 간격이 줄어드는 비율
  fox_ring_cd: { value: 6, min: 2, max: 20, step: 0.5 },        // 3단계: 사방으로 퍼지는 여우불 간격, 초
  fox_ring_n: { value: 14, min: 6, max: 30, step: 1 },          // 한 겹의 여우불 수 (두 겹이 엇갈려 퍼진다)

  // ---- 보스 단계 (네 보스 모두) ----
  phase2_cut: { value: 0.666, min: 0.1, max: 0.95, step: 0.01 },// 체력이 이 비율에 닿으면 2단계
  phase3_cut: { value: 0.333, min: 0.05, max: 0.9, step: 0.01 },// 체력이 이 비율에 닿으면 3단계
  roar_time: { value: 1.5, min: 0, max: 5, step: 0.1 },         // 단계가 바뀔 때 포효하는 시간, 초 (그동안 피해를 안 받고 공격도 안 한다)
  chain_gap: { value: 0.4, min: 0, max: 2, step: 0.05 },        // 3단계 연속 공격 사이의 틈, 초
  chain_tele: { value: 0.75, min: 0.3, max: 1.5, step: 0.05 },  // 연속 공격 두 번째부터의 예고 시간 배율
  leave_time: { value: 5, min: 0, max: 20, step: 0.5 },         // 싸움터를 벗어나도 이 안에 돌아오면 이어진다, 초
  gate_fade: { value: 0.6, min: 0.1, max: 2, step: 0.05 },      // 보스 문을 드나들 때 화면이 어두웠다 밝아지는 시간, 초 (BOSS-GATE-001)

  // ---- 들판 우두머리 ----
  leader_hp: { value: 1.5, min: 1, max: 5, step: 0.1 },         // 들판 무리 우두머리 체력 배율 (수배·도깨비 굴에는 안 씀)
  leader_heavy: { value: 0.4, min: 0, max: 5, step: 0.1 },      // 들판 우두머리가 나타난 뒤 첫 '흉'까지, 초
  tank_taunt: { value: 0.45, min: 0, max: 1, step: 0.05 },      // 포졸 봇이 구미호를 끌어가는 비율
  healer_cd: { value: 3.5, min: 1, max: 10, step: 0.25 },       // 무녀 봇 치유 간격, 초
  healer_amount: { value: 0.16, min: 0, max: 0.5, step: 0.01 }, // 무녀 봇 한 번 치유, 최대 체력의 몇 할

  // ---- 길 위의 사건 (마을·법당·쇠부리터 밖에서만) ----
  event_gap: { value: 26, min: 8, max: 120, step: 1 },         // 사건이 끝나고 다음 사건까지, 초
  event_life: { value: 55, min: 15, max: 180, step: 5 },        // 손대지 않은 사건이 사라지기까지, 초
  chest_trap: { value: 0.2, min: 0, max: 1, step: 0.05 },       // 궤짝이 요괴로 변할 확률
  horse_price: { value: 30, min: 0, max: 300, step: 5 },        // 역참 말: 가 본 마을로 한 번 타는 값, 엽전
  charm_home_price: { value: 40, min: 0, max: 300, step: 5 },   // 귀환 부적 한 장 값, 엽전
  confirm_time: { value: 2.5, min: 1, max: 6, step: 0.5 },     // 귀환 부적: 이 안에 T를 한 번 더 눌러야 쓴다, 초
  rec_keep: { value: 5, min: 1, max: 10, step: 1 },             // 기록실: 보스와 난이도마다 남기는 빠른 기록의 수 (BOSS-RECORD-001)
    geuseun_near: { value: 260, min: 80, max: 500, step: 10 },     // 이 거리 안으로 들어오면 그슨대가 커지기 시작한다, px
    geuseun_big: { value: 1.6, min: 1, max: 2.5, step: 0.1 },      // 바로 앞에서 몸 크기 배율 (그림만 커지고 맞는 범위는 그대로)
    samjok_back: { value: 0.8, min: 0, max: 2, step: 0.1 },        // 삼족구가 한 번 물고 물러나는 시간, 초
    ogong_hp: { value: 21000, min: 2000, max: 90000, step: 500 },  // 싸움이 다른 보스(약 60~80초)와 비슷하게. 28000이면 80~113초였다
    ogong_atk: { value: 32, min: 5, max: 90, step: 1 },
    ogong_bite_cd: { value: 3.2, min: 1, max: 12, step: 0.1 },     // 독니 물기 간격
    ogong_sweep_cd: { value: 6, min: 2, max: 15, step: 0.25 },     // 백 개의 발 간격
    ogong_dive_cd: { value: 9, min: 3, max: 20, step: 0.5 },       // 땅파기 간격
    ogong_dive_time: { value: 1.6, min: 0.8, max: 4, step: 0.1 },  // 땅속에 있는 시간 (솟을 자리가 보이는 시간)
    ogong_dive_n: { value: 3, min: 1, max: 5, step: 1 },           // 3단계에서 땅파기를 잇달아 하는 횟수
    ogong_pool_cd: { value: 7, min: 3, max: 20, step: 0.25 },      // 독 웅덩이 간격 (2단계부터)
    ogong_pool_time: { value: 5, min: 1, max: 12, step: 0.5 },     // 독 웅덩이가 남는 시간
    ogong_stuck_r: { value: 130, min: 40, max: 260, step: 10 },    // 솟은 자리에서 이만큼 안에 장승이 있으면 걸린다, px
    ogong_stuck_time: { value: 3.5, min: 1, max: 10, step: 0.5 },  // 장승에 걸려 못 움직이는 시간
    ogong_stuck_mult: { value: 1.5, min: 1, max: 3, step: 0.1 },   // 걸려 있을 때 받는 피해 배율
  carry_speed: { value: 0.6, min: 0.2, max: 1, step: 0.05 },    // 장승을 메고 걷는 빠르기 배율
  lamp_r: { value: 210, min: 80, max: 400, step: 10 },          // 등불 빛이 닿는 거리, px
  lamp_foes: { value: 3, min: 1, max: 6, step: 1 },             // 등불을 켜면 몰려오는 그슨대 수
  lamp_weak: { value: 1.6, min: 1, max: 4, step: 0.1 },         // 빛 안에서 그슨대가 받는 피해 배율
  lamp_dark: { value: 0.4, min: 0.1, max: 1, step: 0.05 },      // 등불을 보고 온 그슨대가 빛 밖에서 받는 피해 배율
  lamp_calm: { value: 0.6, min: 0.1, max: 1, step: 0.05 },      // 빛 안에서 그슨대가 주는 피해 배율
  kiln_time: { value: 90, min: 20, max: 240, step: 5 },         // 숯가마 불을 지키는 시간, 초
  kiln_cool: { value: 3.6, min: 0.5, max: 15, step: 0.1 },      // 불기운이 1초에 식는 양 (처음 100)
  kiln_steal: { value: 1.5, min: 0, max: 10, step: 0.1 },       // 가마 곁의 요괴 하나가 1초에 더 식히는 양
  kiln_wood: { value: 30, min: 5, max: 100, step: 5 },          // 장작 한 단에 오르는 불기운
  kiln_wave: { value: 15, min: 4, max: 60, step: 1 },           // 요괴가 몰려오는 간격, 초
  kiln_max: { value: 4, min: 1, max: 12, step: 1 },             // 한꺼번에 몰려 있는 요괴 수
  rock_hits: { value: 2, min: 1, max: 5, step: 1 },             // 바위 하나를 깨는 데 드는 내리찍기 수
  rock_call: { value: 5, min: 1, max: 30, step: 1 },            // 바위 곁에 독각귀가 없으면 하나가 다가오기까지, 초
  rock_tough: { value: 3, min: 1, max: 10, step: 0.5 },         // 바위 곁으로 다가온 독각귀의 체력 배율 (바위를 깨기 전에 쓰러지지 않게)
  rock_leap: { value: 2.6, min: 1, max: 10, step: 0.1 },        // 그 독각귀가 내리찍는 간격, 초
  follow_speed: { value: 78, min: 30, max: 200, step: 2 },      // 걸어가는 장승의 빠르기, px/초
  follow_near: { value: 130, min: 40, max: 300, step: 10 },     // 이보다 가까우면 장승이 멈춰 선다
  follow_far: { value: 460, min: 250, max: 900, step: 10 },     // 이보다 멀면 놓치기 시작한다
  follow_lost: { value: 5, min: 1, max: 20, step: 0.5 },        // 멀어진 채 이만큼 지나면 놓친다, 초
  moving_every: { value: 120, min: 20, max: 600, step: 10 },    // 움직이는 장승: 자리를 옮기는 간격, 초
  moving_gold: { value: 30, min: 0, max: 200, step: 5 },        // 자리를 옮긴 장승을 찾았을 때 엽전
  sam_price: { value: 60, min: 5, max: 300, step: 5 },          // 산삼 달인 물 값, 엽전
  sam_hp: { value: 0.2, min: 0, max: 1, step: 0.05 },           // 산삼 달인 물: 최대 체력 증가
  charm_price: { value: 60, min: 5, max: 300, step: 5 },        // 장승 부적 값, 엽전
  charm_def: { value: 0.15, min: 0, max: 0.6, step: 0.05 },     // 장승 부적: 받는 피해 줄이기
  // ---- 소금나루 ----
  tide_every: { value: 150, min: 40, max: 600, step: 10 },      // 밀물이 드는 간격, 초
  tide_time: { value: 30, min: 10, max: 120, step: 5 },         // 물이 들어와 있는 시간 (차고 빠지는 시간까지), 초
  tide_ramp: { value: 6, min: 1, max: 20, step: 1 },            // 물이 다 차거나 빠지는 데 걸리는 시간, 초
  tide_warn: { value: 10, min: 0, max: 30, step: 1 },           // 북소리가 물보다 이만큼 먼저 울린다, 초
  tide_slow: { value: 0.7, min: 0.3, max: 1, step: 0.05 },      // 밀물 속 걸음 배율
  tide_atk: { value: 1.2, min: 1, max: 2, step: 0.05 },         // 밀물 속 물 요괴의 공격 배율
  boat_price: { value: 20, min: 0, max: 200, step: 5 },         // 나룻배 한 번 타는 값, 엽전
  boat_time: { value: 20, min: 6, max: 60, step: 1 },           // 배를 타고 있는 시간, 초
  boat_walk: { value: 0.9, min: 0.3, max: 1.5, step: 0.05 },    // 배 위 걸음 배율
  boat_fish_gap: { value: 1.3, min: 0.4, max: 4, step: 0.1 },   // 물고기가 뛰어오르는 간격, 초
  boat_fish_gold: { value: 4, min: 0, max: 50, step: 1 },       // 물고기 한 마리 값, 엽전
  boat_catch: { value: 78, min: 30, max: 160, step: 2 },        // 이만큼 가까우면 물고기를 받는다, px
  boat_ghost_gap: { value: 2.6, min: 0.8, max: 8, step: 0.1 },  // 물귀신이 배에 오르는 간격, 초
  boat_ghost_hold: { value: 5, min: 1.5, max: 12, step: 0.5 },  // 이만큼 두면 물귀신이 배를 붙잡는다, 초
  boat_ghost_xp: { value: 0.004, min: 0, max: 0.05, step: 0.001 }, // 물리친 물귀신 하나의 경험치 (그 레벨 필요 경험치의 몇 배)
  boat_heavy: { value: 3, min: 0, max: 10, step: 0.5 },         // 붙잡힌 배가 느려지는 시간, 초
  boat_reach: { value: 125, min: 60, max: 240, step: 5 },       // 배 위에서 칼이 닿는 거리, px
  yeok_hp: { value: 42000, min: 5000, max: 200000, step: 1000 }, // 역신의 체력 (싸움이 약 60초)
  yeok_atk: { value: 46, min: 5, max: 140, step: 1 }, // 역신의 공격
  yeok_touch_cd: { value: 3.4, min: 1, max: 12, step: 0.1 }, // 병 옮기기 간격, 초
  yeok_boil_cd: { value: 5.5, min: 2, max: 20, step: 0.5 }, // 부스럼 뿌리기 간격, 초
  yeok_wind_cd: { value: 7, min: 2, max: 20, step: 0.5 }, // 검은 바람 간격, 초
  yeok_fog_cd: { value: 14, min: 4, max: 60, step: 1 }, // 독 안개가 다시 끼기까지, 초
  yeok_fog: { value: 9, min: 2, max: 40, step: 1 }, // 독 안개가 이어지는 시간, 초
  yeok_fog_mult: { value: 0.35, min: 0, max: 2, step: 0.05 }, // 독 안개가 1초마다 주는 피해 (공격의 배수)
  yeok_mask: { value: 8, min: 2, max: 30, step: 1 }, // 처용의 얼굴이 펼쳐진 시간, 초
  yeok_rest: { value: 20, min: 3, max: 90, step: 1 }, // 쓴 문이 쉬는 시간, 초
  yeok_weak: { value: 1.4, min: 1, max: 4, step: 0.1 }, // 얼굴 앞에서, 진짜를 찾았을 때 받는 피해 배율
  yeok_calm: { value: 0.7, min: 0.1, max: 1, step: 0.05 }, // 얼굴 앞에서 역신이 주는 피해 배율
  yeok_split: { value: 12, min: 4, max: 40, step: 1 }, // 넷으로 갈라져 있는 시간, 초
  yeok_split_cd: { value: 12, min: 3, max: 60, step: 1 }, // 다시 갈라지기까지, 초
  yeok_found: { value: 3, min: 0.5, max: 10, step: 0.5 }, // 진짜를 찾으면 멈춰 있는 시간, 초
  yeok_shot_gap: { value: 1.1, min: 0.3, max: 5, step: 0.1 }, // 갈라져 있을 때 쏘는 간격, 초
  yeok_tide_in: { value: 10, min: 2, max: 40, step: 1 }, // 3단계: 물이 들어와 있는 시간, 초
  yeok_tide_out: { value: 6, min: 1, max: 40, step: 1 }, // 3단계: 물이 빠져 있는 시간, 초
  yeok_tide_part: { value: 0.45, min: 0.1, max: 0.8, step: 0.05 }, // 3단계: 물에 잠기는 싸움터의 비율
  // ---- 바람섬 ----
  wind_on: { value: 1, min: 0, max: 1, step: 1 },               // 섬의 바람 (0이면 끈다)
  // 깊은 밤 (night.js)
  night_lamp_r: { value: 235, min: 80, max: 600, step: 5 }, // 사냥꾼 등불이 비추는 반지름, px
  night_post_r: { value: 300, min: 80, max: 700, step: 10 }, // 길가의 등이 비추는 반지름, px
  night_post_time: { value: 60, min: 5, max: 300, step: 5 }, // 길가의 등이 타는 시간, 초
  night_fade: { value: 110, min: 10, max: 300, step: 5 }, // 빛이 어둠으로 스러지는 폭, px
  night_dim_low: { value: 0.2, min: 0.05, max: 1, step: 0.01 }, // 밤 밝기 '어둡게': 먼 곳에 남는 밝기
  night_dim: { value: 0.3, min: 0.05, max: 1, step: 0.01 }, // 밤 밝기 '보통'
  night_dim_high: { value: 0.44, min: 0.05, max: 1, step: 0.01 }, // 밤 밝기 '밝게'
  night_town: { value: 0.42, min: 0, max: 1, step: 0.02 }, // 마을 안이 어두운 정도 (1이면 바깥과 같다)
  night_slow: { value: 0.75, min: 0.2, max: 1, step: 0.05 }, // 빛 안에 든 요괴의 걸음 배수
  night_dark_dmg: { value: 0.2, min: 0, max: 1, step: 0.05 }, // 어둠 속 요괴가 더 아프게 치는 정도
  night_rush_warn: { value: 0.75, min: 0.2, max: 3, step: 0.05 }, // 눈빛이 붉어진 뒤 덮치기까지, 초
  night_rush_speed: { value: 640, min: 100, max: 1500, step: 20 }, // 덮치는 빠르기, px/초
  night_rush_len: { value: 360, min: 100, max: 800, step: 10 }, // 덮치는 거리, px
  night_rush_mult: { value: 1.3, min: 0.5, max: 4, step: 0.1 }, // 덮치기 피해 배수
  night_rush_cd: { value: 6, min: 1, max: 30, step: 0.5 }, // 덮치고 나서 다시 덮치기까지, 초
  night_foe_stun: { value: 1.6, min: 0, max: 6, step: 0.1 }, // 밤 버릇을 깨뜨렸을 때 요괴가 멍한 시간, 초
  night_grow_time: { value: 9, min: 1, max: 60, step: 0.5 }, // 그슨대가 어둠에서 다 커지는 데 걸리는 시간, 초
  night_shrink_time: { value: 2.2, min: 0.2, max: 20, step: 0.1 }, // 그슨대가 빛 안에서 다 작아지는 데 걸리는 시간, 초
  night_gloom_size: { value: 0.7, min: 0, max: 2, step: 0.05 }, // 다 커진 그슨대가 더 큰 정도
  night_gloom_dmg: { value: 0.5, min: 0, max: 2, step: 0.05 }, // 다 커진 그슨대가 더 아프게 치는 정도
  night_gloom_guard: { value: 0.4, min: 0, max: 0.9, step: 0.05 }, // 다 커진 그슨대가 덜 아픈 정도
  night_dive_see: { value: 460, min: 100, max: 900, step: 10 }, // 인면조가 켜진 등을 알아보는 거리, px
  night_dive_cd: { value: 8, min: 1, max: 40, step: 0.5 }, // 인면조가 곤두박질하는 간격, 초
  night_dive_warn: { value: 1.1, min: 0.3, max: 4, step: 0.1 }, // 곤두박질 자리가 보이는 시간, 초
  night_dive_r: { value: 100, min: 30, max: 300, step: 5 }, // 곤두박질에 맞는 반지름, px
  night_dive_mult: { value: 1.7, min: 0.5, max: 5, step: 0.1 }, // 곤두박질 피해 배수
  night_dive_stun: { value: 2.4, min: 0, max: 8, step: 0.1 }, // 땅에 박힌 인면조와 부리가 박힌 주둥이닷발이 멍한 시간, 초
  night_steal_see: { value: 460, min: 100, max: 900, step: 10 }, // 삼족구가 켜진 등을 알아보는 거리, px
  night_steal_cd: { value: 9, min: 1, max: 60, step: 1 }, // 삼족구가 불을 다시 노리기까지, 초
  night_steal_time: { value: 7, min: 1, max: 30, step: 0.5 }, // 불을 물고 달아나는 시간. 지나면 삼킨다, 초
  night_steal_run: { value: 1.2, min: 0.5, max: 3, step: 0.05 }, // 불을 물고 달아나는 걸음 배수
  night_steal_heal: { value: 0.25, min: 0, max: 1, step: 0.05 }, // 불을 삼키면 낫는 체력
  night_ember_time: { value: 20, min: 0, max: 120, step: 1 }, // 불씨를 되찾으면 사냥꾼의 등불이 밝아지는 시간, 초
  night_ember_lamp: { value: 1.35, min: 1, max: 3, step: 0.05 }, // 그동안 등불 반지름 배수
  night_fake_mult: { value: 1.6, min: 1, max: 4, step: 0.1 }, // 등불인 척하는 장자마리를 먼저 쳤을 때 피해 배수
  night_beak_len: { value: 330, min: 100, max: 700, step: 10 }, // 주둥이닷발이 부리를 내지르는 거리, px
  night_beak_cd: { value: 5.5, min: 1, max: 30, step: 0.5 }, // 부리를 내지르는 간격, 초
  night_beak_warn: { value: 0.85, min: 0.2, max: 3, step: 0.05 }, // 부리 끝이 반짝이는 시간, 초
  night_beak_mult: { value: 1.4, min: 0.5, max: 5, step: 0.1 }, // 부리 피해 배수
  night_song_cd: { value: 9, min: 1, max: 40, step: 0.5 }, // 인어가 다시 노래하기까지, 초
  night_song_time: { value: 6, min: 1, max: 20, step: 0.5 }, // 노래하는 시간, 초
  night_song_lamp: { value: 0.5, min: 0.1, max: 1, step: 0.05 }, // 노래를 듣는 동안 사냥꾼 등불의 반지름 배수
  night_cave_floor: { value: 20, min: 2, max: 200, step: 1 }, // 끝없는 굴이 어두워지고 요괴가 밤 버릇을 쓰기 시작하는 층 (바람섬을 마친 뒤)
  // 깊은 밤 둘째 (night.js, night-foes2.js): 설피마을의 추위, 도깨비 장의 세 빛깔 등, 요괴 여섯
  night_fire_r: { value: 250, min: 80, max: 600, step: 10 }, // 모닥불이 비추는 반지름, px
  night_chill: { value: 0.38, min: 0, max: 0.8, step: 0.02 }, // 다 얼었을 때 등불이 작아지는 비율
  night_chill_time: { value: 45, min: 5, max: 200, step: 5 }, // 눈밭에서 다 얼기까지, 초
  night_warm_r: { value: 170, min: 40, max: 500, step: 10 }, // 모닥불과 켠 등이 몸을 녹이는 거리, px
  night_warm_time: { value: 3, min: 0.5, max: 20, step: 0.5 }, // 불 곁에서 다 녹기까지, 초
  night_hue_up: { value: 0.35, min: 0, max: 2, step: 0.05 }, // 세 빛깔 등 안의 요괴에게 같은 속성 기술이 더 센 정도
  night_cave_floor2: { value: 40, min: 2, max: 300, step: 1 }, // 끝없는 굴에서 둘째 밤의 버릇이 섞이는 층
  night_count_see: { value: 430, min: 100, max: 900, step: 10 }, // 야광귀가 켜진 등을 알아보는 거리, px
  night_count_time: { value: 5, min: 1, max: 20, step: 0.5 }, // 등의 구멍을 세는 시간, 초
  night_count_cd: { value: 9, min: 1, max: 60, step: 1 }, // 다시 세기까지, 초
  night_count_mult: { value: 1.8, min: 1, max: 5, step: 0.1 }, // 세는 야광귀를 뒤에서 쳤을 때 피해 배수
  night_twin_time: { value: 1.6, min: 0.2, max: 10, step: 0.1 }, // 달걀귀가 어둠에서 둘로 보이기까지, 초
  night_twin_guard: { value: 0.35, min: 0.05, max: 1, step: 0.05 }, // 둘로 보이는 동안 받는 피해 배수
  night_tall_time: { value: 8, min: 1, max: 60, step: 0.5 }, // 팔척귀가 어둠에서 다 자라는 시간, 초
  night_tall_down: { value: 2, min: 0.2, max: 20, step: 0.1 }, // 빛 안에서 도로 줄어드는 시간, 초
  night_tall_size: { value: 0.45, min: 0, max: 2, step: 0.05 }, // 다 자란 팔척귀가 더 큰 정도
  night_tall_reach: { value: 0.8, min: 0, max: 3, step: 0.05 }, // 다 자란 팔척귀의 팔이 더 긴 정도
  night_eat_see: { value: 440, min: 100, max: 900, step: 10 }, // 걸귀가 켜진 등을 알아보는 거리, px
  night_eat_cd: { value: 10, min: 1, max: 60, step: 1 }, // 불을 다시 먹기까지, 초
  night_full_time: { value: 7, min: 1, max: 30, step: 0.5 }, // 불을 먹고 배부른 시간, 초
  night_full_slow: { value: 0.45, min: 0.1, max: 1, step: 0.05 }, // 배부른 걸귀의 걸음 배수
  night_full_mult: { value: 1.5, min: 1, max: 4, step: 0.1 }, // 배부른 걸귀가 받는 피해 배수
  night_tug_cd: { value: 8, min: 1, max: 40, step: 0.5 }, // 몽달귀가 옷고름을 던지는 간격, 초
  night_tug_len: { value: 340, min: 100, max: 700, step: 10 }, // 옷고름의 길이, px
  night_tug_warn: { value: 0.9, min: 0.2, max: 3, step: 0.05 }, // 옷고름을 던지기까지, 초
  night_tug_time: { value: 2.6, min: 0.5, max: 10, step: 0.1 }, // 끌고 가는 시간, 초
  night_tug_pull: { value: 150, min: 20, max: 500, step: 10 }, // 끌어당기는 힘, px/초
  // 깊은 밤 놀이 (play-night.js)
  ember_time: { value: 13, min: 3, max: 90, step: 1 }, // 불씨 나르기: 불씨가 타는 시간, 초 (등을 켤 때마다 다시 찬다)
  ember_hit: { value: 2, min: 0, max: 20, step: 0.5 }, // 맞을 때마다 줄어드는 불씨, 초
  ward_hp: { value: 5, min: 1, max: 30, step: 1 }, // 장승 곁 지키기: 등 하나가 견디는 횟수
  ward_foes: { value: 4, min: 1, max: 12, step: 1 }, // 첫 물결의 요괴 수 (물결마다 하나씩 는다)
  ward_foe_hp: { value: 0.55, min: 0.1, max: 3, step: 0.05 }, // 몰려오는 요괴의 체력 배수
  ward_walk: { value: 0.75, min: 0.2, max: 2, step: 0.05 }, // 등으로 가는 걸음 배수
  ward_gnaw: { value: 1.7, min: 0.3, max: 10, step: 0.1 }, // 등을 한 번 무는 간격, 초
  net_show: { value: 0.7, min: 0.2, max: 3, step: 0.05 }, // 도깨비불 그물: 불 하나가 떠 있는 시간, 초
  net_miss: { value: 2, min: 1, max: 9, step: 1 }, // 헛그물을 이만큼 던지면 불이 흩어진다
  ford_time: { value: 26, min: 5, max: 120, step: 1 }, // 물때 건너기: 밀물이 들기까지, 초
  ford_wide: { value: 78, min: 20, max: 300, step: 2 }, // 널길에서 이만큼 벗어나면 뻘에 빠진다, px
  ford_slow: { value: 0.5, min: 0.1, max: 1, step: 0.05 }, // 뻘에 빠졌을 때 걸음 배수
  // 깊은 밤 둘째 놀이 (play-night2.js)
  signal_blink: { value: 0.5, min: 0.15, max: 2, step: 0.05 }, // 봉화 읽기: 한 번 깜빡이는 시간, 초
  signal_gap: { value: 1, min: 0.2, max: 4, step: 0.1 }, // 무리와 무리 사이의 쉼, 초
  thaw_time: { value: 14, min: 3, max: 90, step: 1 }, // 언 길 데우기: 불씨가 타는 시간, 초 (모닥불 곁에서 다시 찬다)
  mix_time: { value: 13, min: 3, max: 60, step: 0.5 }, // 등불 섞기: 손님이 기다리는 시간, 초
  mix_faster: { value: 1.5, min: 0, max: 5, step: 0.25 }, // 판마다 짧아지는 기다림, 초
  mix_miss: { value: 3, min: 1, max: 9, step: 1 }, // 이만큼 틀리면 손님이 모두 간다
  // 저잣거리의 깊은 밤 (region-night3.js, play-jeojat.js, boss-geurimja.js)
  shade_hp: { value: 0.35, min: 0.05, max: 1, step: 0.05 }, // 그림자로 일어설 때의 체력 (원래의 몇 배)
  shade_stun: { value: 0.8, min: 0, max: 5, step: 0.1 }, // 막 일어선 그림자가 멍한 시간, 초
  shade_lit: { value: 3, min: 1, max: 20, step: 0.5 }, // 빛 안의 그림자가 받는 피해 배율
  tread_r: { value: 34, min: 10, max: 120, step: 2 }, // 그림자밟기: 밟았다고 보는 거리, px
  tread_see: { value: 330, min: 80, max: 900, step: 10 }, // 그림자가 달아나기 시작하는 거리, px
  tread_run: { value: 3, min: 0.5, max: 15, step: 0.1 }, // 지치기까지 내달리는 시간, 초
  tread_rest: { value: 1.8, min: 0.2, max: 8, step: 0.1 }, // 지쳐서 느린 시간, 초
  tread_fast: { value: 1.12, min: 0.3, max: 3, step: 0.02 }, // 내달릴 때의 빠르기 (사냥꾼 걸음의 몇 배)
  tread_slow: { value: 0.35, min: 0.05, max: 2, step: 0.05 }, // 지쳤거나 등불 곁일 때의 빠르기
  tread_home: { value: 560, min: 100, max: 2000, step: 20 }, // 제자리에서 이보다 멀어지면 되돌아온다, px
  geu_hp: { value: 1250000, min: 10000, max: 5000000, step: 10000 }, // 그믐 그림자 체력
  geu_atk: { value: 540, min: 20, max: 3000, step: 5 }, // 그믐 그림자 공격
  geu_speed: { value: 92, min: 20, max: 300, step: 2 }, // 그믐 그림자가 걷는 빠르기, px/초
  geu_guard: { value: 0.5, min: 0.05, max: 1, step: 0.05 }, // 등이 꺼져 있을 때 받는 피해 배율
  geu_pinned: { value: 1.6, min: 0.5, max: 5, step: 0.05 }, // 그림자를 밟혀 묶인 동안 받는 피해 배율
  geu_pin: { value: 5, min: 0, max: 15, step: 0.1 }, // 묶여 있는 시간, 초
  geu_tread: { value: 2, min: 0.2, max: 8, step: 0.1 }, // 누운 그림자를 밟고 있어야 하는 시간, 초
  geu_shade_len: { value: 250, min: 60, max: 700, step: 10 }, // 누운 그림자의 길이, px
  geu_shade_w: { value: 58, min: 15, max: 200, step: 2 }, // 누운 그림자의 반 너비, px
  geu_lamp_r: { value: 330, min: 80, max: 900, step: 10 }, // 석등이 그림자를 눕히는 거리, px
  geu_fire: { value: 16, min: 2, max: 90, step: 1 }, // 석등이 켜져 있는 시간, 초
  geu_rest: { value: 18, min: 0, max: 90, step: 1 }, // 밟고 나서 꺼진 석등을 다시 켜기까지, 초
  geu_swap: { value: 15, min: 3, max: 90, step: 1 }, // 2단계에서 불가사리와 이무기가 바뀌는 간격, 초
  geu_a_cd: { value: 3, min: 0.5, max: 15, step: 0.1 }, // 가까운 공격 간격, 초
  geu_b_cd: { value: 6.5, min: 1, max: 40, step: 0.5 }, // 바닥 공격 간격, 초
  geu_c_cd: { value: 10, min: 2, max: 60, step: 0.5 }, // 큰 공격 간격, 초
  geu_echo_cd: { value: 7, min: 2, max: 60, step: 0.5 }, // 3단계에서 다른 그림자가 거드는 간격, 초
  // 깊은 밤 둘째의 보스 (boss-night2.js)
  bulgaeN_hp: { value: 420000, min: 10000, max: 2000000, step: 5000 }, // 그믐 불개의 체력
  bulgaeN_atk: { value: 320, min: 20, max: 1500, step: 5 }, // 그믐 불개의 공격
  bulgaeN_melt_r: { value: 215, min: 60, max: 500, step: 5 }, // 모닥불이 언 입을 녹이는 거리, px
  bulgaeN_melt: { value: 5, min: 1, max: 30, step: 0.5 }, // 입이 다 녹기까지 불 곁에 있어야 하는 시간, 초
  bulgaeN_open: { value: 9, min: 2, max: 40, step: 0.5 }, // 달을 놓치고 있는 시간, 초
  bulgaeN_stun: { value: 3.5, min: 0, max: 12, step: 0.5 }, // 달을 놓치고 멈춰 있는 시간, 초
  bulgaeN_weak: { value: 1.7, min: 1, max: 4, step: 0.05 }, // 달을 놓친 동안 받는 피해 배율
  bulgaeN_rest: { value: 7, min: 0, max: 60, step: 1 }, // 얼어붙은 모닥불을 다시 켜기까지, 초
  bulgaeN_see: { value: 270, min: 80, max: 700, step: 10 }, // 싸움터 모닥불이 비추는 거리, px
  bulgaeN_breath_cd: { value: 7, min: 2, max: 30, step: 0.5 }, // 언 숨 간격, 초
  bulgaeN_spark_cd: { value: 6.5, min: 2, max: 30, step: 0.5 }, // 서릿발 간격, 초
  bulgaeN_bite_cd: { value: 3.2, min: 1, max: 12, step: 0.1 }, // 언 이빨 간격, 초
  bulgaeN_jump_cd: { value: 8, min: 2, max: 30, step: 0.5 }, // 멀리 있는 사람을 덮치는 간격, 초
  bulgaeN_leap: { value: 1.15, min: 0.4, max: 3, step: 0.05 }, // 덮치기 예고, 초
  bulgaeN_late: { value: 0.6, min: 0.1, max: 2, step: 0.05 }, // 어둠 속에서 붉은 범위가 보이는 때 (덮치기 몇 초 전)
  bulgaeN_dark: { value: 9, min: 2, max: 40, step: 0.5 }, // 달을 삼켜 어두운 시간, 초
  bulgaeN_dark_cd: { value: 13, min: 3, max: 60, step: 1 }, // 다시 달을 삼키기까지, 초
  bulgaeN_lamp: { value: 0.7, min: 0.2, max: 1, step: 0.05 }, // 어두운 동안 등불 배율
  geumN_hp: { value: 520000, min: 10000, max: 2000000, step: 5000 }, // 그믐 금돼지의 체력
  geumN_atk: { value: 350, min: 20, max: 1500, step: 5 }, // 그믐 금돼지의 공격
  geumN_armor: { value: 0.8, min: 0.05, max: 1, step: 0.05 }, // 갑옷을 두른 동안 받는 피해 배율
  geumN_weak: { value: 1.7, min: 1, max: 4, step: 0.05 }, // 갑옷이 벗겨진 동안 받는 피해 배율
  geumN_bare: { value: 9, min: 2, max: 40, step: 0.5 }, // 갑옷이 벗겨져 있는 시간, 초
  geumN_dizzy: { value: 3.5, min: 0, max: 12, step: 0.5 }, // 등에 부딪혀 멍한 시간, 초
  geumN_turn: { value: 20, min: 4, max: 90, step: 1 }, // 갑옷 빛깔이 바뀌는 간격, 초
  geumN_fire: { value: 30, min: 4, max: 120, step: 1 }, // 싸움터의 등이 타는 시간, 초
  geumN_see: { value: 280, min: 80, max: 700, step: 10 }, // 싸움터의 등이 비추는 거리, px
  geumN_safe: { value: 150, min: 60, max: 400, step: 10 }, // 켜진 등이 끌어당김을 막아 주는 거리, px
  geumN_catch: { value: 105, min: 40, max: 300, step: 5 }, // 돌진하다 등에 걸리는 거리, px
  geumN_pull: { value: 165, min: 20, max: 500, step: 5 }, // 끌어당기는 힘, px/초
  geumN_gore_cd: { value: 3.4, min: 1, max: 12, step: 0.1 }, // 엄니 치받기 간격, 초
  geumN_rush_cd: { value: 7, min: 2, max: 30, step: 0.5 }, // 돌진 간격, 초
  geumN_chain: { value: 0.85, min: 0.4, max: 3, step: 0.05 }, // 잇단 돌진의 예고, 초
  geumN_stamp_cd: { value: 8, min: 2, max: 30, step: 0.5 }, // 금 발굽 간격, 초
  geumN_suck_cd: { value: 15, min: 4, max: 60, step: 0.5 }, // 달빛 삼키기 간격, 초
  // 깊은 밤의 보스 (boss-night.js)
  nboss_grow: { value: 0.04, min: 0, max: 0.2, step: 0.005 }, // 다시 겨룰 때 레벨 하나마다 세지는 비율
  nboss_again: { value: 0.35, min: 0, max: 1, step: 0.05 }, // 두 번째부터 받는 보상의 비율
  ogongN_hp: { value: 240000, min: 10000, max: 900000, step: 5000 }, // 그믐 괴오공의 체력
  ogongN_atk: { value: 260, min: 20, max: 900, step: 5 }, // 그믐 괴오공의 공격
  ogongN_fire: { value: 24, min: 3, max: 90, step: 1 }, // 장승의 불이 타는 시간, 초
  ogongN_see: { value: 290, min: 80, max: 700, step: 10 }, // 불빛이 닿아 솟을 자리가 보이는 거리, px
  ogongN_safe: { value: 150, min: 60, max: 400, step: 10 }, // 그믐 어둠을 막아 주는 거리, px
  ogongN_late: { value: 0.55, min: 0.1, max: 2, step: 0.05 }, // 어둠 속에서 솟을 자리가 보이는 때 (솟기 몇 초 전)
  ogongN_dive_cd: { value: 8, min: 2, max: 30, step: 0.5 }, // 땅파기 간격, 초
  ogongN_dive_time: { value: 1.6, min: 0.6, max: 5, step: 0.1 }, // 땅속에 있는 시간, 초
  ogongN_stuck: { value: 4, min: 1, max: 12, step: 0.5 }, // 장승에 걸려 있는 시간, 초
  ogongN_gloom_cd: { value: 17, min: 5, max: 60, step: 1 }, // 그믐 어둠 간격, 초
  ogongN_gloom: { value: 3.2, min: 1, max: 9, step: 0.1 }, // 그믐 어둠이 밀려오기까지, 초
  ogongN_gloom_mult: { value: 2.2, min: 0.2, max: 6, step: 0.1 }, // 그믐 어둠의 피해 배율
  yeoksinN_hp: { value: 280000, min: 10000, max: 900000, step: 5000 }, // 그믐 역신의 체력
  yeoksinN_atk: { value: 280, min: 20, max: 900, step: 5 }, // 그믐 역신의 공격
  yeoksinN_fog_cd: { value: 11, min: 3, max: 60, step: 1 }, // 안개가 다시 끼기까지, 초
  yeoksinN_fog: { value: 15, min: 3, max: 60, step: 1 }, // 안개가 이어지는 시간, 초
  yeoksinN_lamp: { value: 0.72, min: 0.2, max: 1, step: 0.02 }, // 안개 속에서 줄어드는 등불 배율
  yeoksinN_see: { value: 380, min: 80, max: 900, step: 10 }, // 처용 얼굴 앞 불빛이 닿는 거리, px
  yeoksinN_fire: { value: 14, min: 2, max: 60, step: 1 }, // 문 앞의 불이 타는 시간, 초
  yeoksinN_rest: { value: 16, min: 2, max: 90, step: 1 }, // 같은 문에 다시 불을 켜기까지, 초
  yeoksinN_found: { value: 4, min: 1, max: 12, step: 0.5 }, // 그림자가 드러나 멈춘 시간, 초
  yeoksinN_weak: { value: 1.5, min: 1, max: 4, step: 0.1 }, // 멈춘 동안 받는 피해 배율
  yeoksinN_turn: { value: 1.7, min: 0.5, max: 6, step: 0.1 }, // 안개 속에서 손을 뻗는 간격, 초
  yeoksinN_fake: { value: 0.6, min: 0, max: 2, step: 0.05 }, // 헛것의 공격 배율
  wind_every: { value: 20, min: 6, max: 120, step: 1 },         // 바람 방향이 바뀌는 간격, 초
  wind_warn: { value: 3, min: 0, max: 15, step: 0.5 },          // 바뀌기 전에 미리 알리는 시간, 초
  wind_fast: { value: 0.2, min: 0, max: 0.6, step: 0.05 },      // 등바람일 때 빨라지는 걸음의 몫
  wind_slow: { value: 0.1, min: 0, max: 0.5, step: 0.05 },      // 맞바람일 때 느려지는 걸음의 몫
  wind_lee: { value: 3, min: 0, max: 8, step: 1 },              // 돌담·집·바위가 바람을 막아 주는 거리, 칸
  glide_speed: { value: 900, min: 300, max: 2000, step: 50 },   // 바람길을 타고 가는 빠르기, 픽셀/초
  oenun_see: { value: 270, min: 80, max: 600, step: 10 },    // 외눈배기가 보는 거리, px
  oenun_half: { value: 0.6, min: 0.1, max: 3.1, step: 0.05 }, // 외눈배기 눈길 폭의 절반, 라디안
  oenun_feel: { value: 46, min: 0, max: 200, step: 2 },      // 이만큼 붙으면 뒤에서도 알아챈다, px
  oenun_turn: { value: 2.8, min: 0.5, max: 10, step: 0.1 },  // 눈길을 돌리는 간격, 초
  oenun_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },     // 뒤에서 먼저 맞고 멍한 시간, 초
  oenun_back: { value: 1.6, min: 1, max: 4, step: 0.1 },     // 뒤에서 먼저 친 한 대의 피해 배율
  bird_wind: { value: 60, min: 0, max: 300, step: 5 },       // 그슨새가 바람을 등지고 더 빨라지는 속도, px/초
  bird_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },      // 그슨새가 담에 걸려 떨어진 시간, 초
  fire_r: { value: 105, min: 30, max: 300, step: 5 },        // 도채비 불 셋이 도는 반지름, px
  fire_spin: { value: 1.5, min: 0, max: 6, step: 0.1 },      // 도는 빠르기, 라디안/초
  fire_time: { value: 4, min: 1, max: 12, step: 0.5 },       // 흩어져 있는 시간, 초
  fire_heal: { value: 0.08, min: 0, max: 0.5, step: 0.01 },  // 놓치고 다시 모일 때 낫는 체력 비율
  fire_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },      // 갓 쓴 불을 맞힌 뒤 멍한 시간, 초
  fire_back: { value: 1.5, min: 1, max: 4, step: 0.1 },      // 갓 쓴 불을 친 한 대의 피해 배율
  // ---- 새 요괴 (foes-villages.js) ----
  foe_open: { value: 1.4, min: 1, max: 4, step: 0.1 },       // 새 요괴가 빈틈을 드러낸 동안 받는 피해 배율
  yong_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },      // 용갈이 머리가 얼음에 걸린 시간, 초
  bead_out: { value: 430, min: 100, max: 1200, step: 10 },   // 매구가 던진 구슬의 빠르기, px/초
  bead_back: { value: 250, min: 60, max: 1000, step: 10 },   // 돌아오는 구슬의 빠르기, px/초
  bead_hang: { value: 0.35, min: 0, max: 2, step: 0.05 },    // 구슬이 끝에서 멈춘 시간, 초
  bead_r: { value: 24, min: 8, max: 80, step: 2 },           // 구슬의 맞는 반지름, px
  bead_reach: { value: 105, min: 40, max: 240, step: 5 },    // 칼이나 재주로 돌아오는 구슬에 닿는 거리, px
  bead_back_mult: { value: 0.6, min: 0, max: 3, step: 0.1 }, // 돌아오는 구슬의 피해 (던질 때의 몇 배)
  bead_heal: { value: 0.06, min: 0, max: 0.5, step: 0.01 },  // 구슬을 도로 삼키면 낫는 체력 비율
  bead_stun: { value: 2.8, min: 0, max: 8, step: 0.1 },      // 구슬을 놓치고 힘을 잃은 시간, 초
  pair_near: { value: 170, min: 60, max: 500, step: 10 },    // 손각시가 몽달귀와 홍실로 이어지는 거리, px
  pair_cut: { value: 210, min: 80, max: 700, step: 10 },     // 이만큼 떨어지면 홍실이 끊긴다, px
  pair_atk: { value: 1.25, min: 1, max: 3, step: 0.05 },     // 이어진 둘의 공격 배율
  pair_guard: { value: 0.6, min: 0.1, max: 1, step: 0.05 },  // 이어진 둘이 받는 피해 배율
  pair_stun: { value: 2.2, min: 0, max: 8, step: 0.1 },      // 홍실이 끊긴 손각시가 멍한 시간, 초
  pair_lone: { value: 6, min: 0, max: 30, step: 0.5 },       // 끊긴 뒤 다시 이어지기까지, 초
  broom_tired: { value: 2, min: 1, max: 6, step: 1 },        // 빗자루 도깨비가 숨기 전에 쓰는 횟수
  broom_push: { value: 90, min: 0, max: 400, step: 10 },    // 크게 쓸 때 밀려나는 거리, px
  broom_r: { value: 120, min: 40, max: 300, step: 5 },       // 숨은 빗자루 셋이 놓이는 반지름, px
  broom_hide: { value: 5, min: 1, max: 20, step: 0.5 },      // 숨어 있는 시간, 초
  broom_twitch: { value: 1, min: 0.4, max: 4, step: 0.1 },   // 진짜가 움찔거리는 간격, 초
  broom_heal: { value: 0.1, min: 0, max: 0.6, step: 0.01 },  // 들키지 않으면 낫는 체력 비율
  broom_stun: { value: 2.6, min: 0, max: 8, step: 0.1 },     // 들킨 뒤 멍한 시간, 초
  birds_dodge: { value: 0.45, min: 0, max: 1, step: 0.05 },  // 흩어진 새 떼가 받는 피해 배율
  birds_land: { value: 1.4, min: 0, max: 5, step: 0.1 },     // 덮친 뒤 모여 있는 시간, 초
  birds_every: { value: 3, min: 1, max: 12, step: 0.5 },     // 다시 모여 덮치기까지, 초
  heads_gap: { value: 0.15, min: 0, max: 2, step: 0.05 },    // 삼두구미의 머리와 머리 사이, 초
  heads_fast: { value: 0.75, min: 0.3, max: 2, step: 0.05 }, // 둘째와 셋째 머리의 예고 시간 배율
  heads_stun: { value: 1.6, min: 0, max: 8, step: 0.1 },     // 셋이 다 문 뒤 숨을 고르는 시간, 초
  root_run: { value: 1.7, min: 1, max: 4, step: 0.1 },       // 달아나는 동자삼의 빠르기 배율
  root_time: { value: 0.9, min: 0.2, max: 4, step: 0.1 },    // 달아나는 시간, 초
  root_hide: { value: 3.5, min: 1, max: 12, step: 0.5 },     // 땅에 숨어 있는 시간, 초
  root_every: { value: 7, min: 1, max: 30, step: 0.5 },      // 다시 숨기까지, 초
  root_heal: { value: 0.1, min: 0, max: 0.6, step: 0.01 },   // 뽑히지 않으면 낫는 체력 비율
  root_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },      // 뽑힌 뒤 멍한 시간, 초
  knock_gap: { value: 0.12, min: 0, max: 2, step: 0.02 },    // 두두리의 방망이와 방망이 사이, 초
  knock_fast: { value: 0.7, min: 0.3, max: 2, step: 0.05 },  // 두 번째 방망이의 예고 시간 배율
  knock_reach: { value: 190, min: 60, max: 400, step: 10 },  // 한 번에 따라가 두드리는 거리, px
  knock_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },     // 방망이가 박힌 시간, 초
  gale_push: { value: 130, min: 0, max: 400, step: 10 },     // 손돌바람에 밀려나는 거리, px
  gale_stun: { value: 2, min: 0, max: 8, step: 0.1 },        // 헛바람을 분 뒤 숨이 찬 시간, 초
  clam_jets: { value: 1, min: 1, max: 6, step: 1 },          // 신기루를 만들기 전에 물줄기를 쏘는 횟수
  clam_time: { value: 8, min: 2, max: 20, step: 0.5 },       // 신기루가 남는 시간, 초
  clam_every: { value: 2.2, min: 0.8, max: 8, step: 0.1 },   // 입을 벌리는 간격, 초
  clam_open: { value: 1, min: 0.2, max: 4, step: 0.1 },      // 입을 벌리고 있는 시간, 초
  clam_shot: { value: 1.6, min: 0.4, max: 8, step: 0.1 },    // 거품을 쏘는 간격, 초
  clam_shut: { value: 0.5, min: 0.05, max: 1, step: 0.05 },  // 껍데기를 닫았을 때 받는 피해 배율
  clam_stun: { value: 2.6, min: 0, max: 8, step: 0.1 },      // 진주를 놓친 뒤 멍한 시간, 초
  glide_pad: { value: 0.8, min: 0.3, max: 3, step: 0.1 },       // 바람길 어귀의 넓이, 칸
  wind_end: { value: 0.4, min: 0, max: 1, step: 0.1 },       // 이야기가 끝난 뒤 맞바람이 남는 몫
  // ---- 황천나루 ----
  hwang_lv: { value: 88, min: 1, max: 100, step: 1 },         // 황천나루로 가는 길이 열리는 레벨 (그믐 그림자도 물리쳐야 한다)
  petal_rest: { value: 40, min: 5, max: 300, step: 5 },       // 꺾은 저승꽃이 다시 피는 시간, 초
  laugh_r: { value: 300, min: 60, max: 800, step: 10 },       // 웃음꽃이 닿는 거리, px
  laugh_t: { value: 4, min: 0.5, max: 12, step: 0.5 },        // 요괴가 웃느라 멈추는 시간, 초
  laugh_weak: { value: 1.25, min: 1, max: 3, step: 0.05 },    // 웃는 동안 받는 피해 배율
  fight_t: { value: 15, min: 2, max: 60, step: 1 },           // 싸움꽃의 힘이 남는 시간, 초
  fight_up: { value: 0.3, min: 0, max: 2, step: 0.05 },       // 싸움꽃: 주는 피해 +
  heal_up: { value: 0.35, min: 0, max: 1, step: 0.05 },       // 살살이꽃: 차는 체력의 비율
  styx_mist: { value: 0.34, min: 0, max: 1, step: 0.02 },     // 강 위 물안개의 짙기
  gaek_link: { value: 300, min: 80, max: 800, step: 10 },     // 객귀의 넋줄이 이어지는 거리, px
  gaek_guard: { value: 0.6, min: 0.1, max: 1, step: 0.05 },   // 이어진 객귀가 받는 피해 배율
  gaek_heal: { value: 0.012, min: 0, max: 0.2, step: 0.002 }, // 이어진 객귀가 1초에 낫는 비율
  gaek_stun: { value: 2.6, min: 0, max: 8, step: 0.1 },       // 줄이 끊긴 객귀가 멍한 시간, 초
  gaek_rest: { value: 8, min: 0, max: 40, step: 0.5 },        // 줄을 다시 잇기까지, 초
  kka_time: { value: 3, min: 0.8, max: 10, step: 0.1 },       // 이름표가 터지기까지, 초
  kka_r: { value: 150, min: 40, max: 400, step: 5 },          // 이름표 불길이 닿는 거리, px
  kka_mult: { value: 1.5, min: 0, max: 5, step: 0.05 },       // 이름표가 터질 때 다치는 배율 (요괴와 나누면 0.4배)
  kka_back: { value: 0.3, min: 0, max: 1, step: 0.02 },       // 곁의 요괴가 잃는 체력의 비율
  kka_stun: { value: 1.8, min: 0, max: 8, step: 0.1 },        // 그때 요괴가 멍한 시간, 초
  na_stun: { value: 2.6, min: 0, max: 8, step: 0.1 },         // 창이 박힌 우두나찰이 멍한 시간, 초
  na_quick: { value: 0.78, min: 0.3, max: 1, step: 0.02 },    // 맞힌 뒤 잇달아 찌를 때 빨라지는 배율
  pairs_show: { value: 3.5, min: 0, max: 15, step: 0.5 },     // 꽃씨를 처음에 보여 주는 시간, 초
  pairs_wait: { value: 0.8, min: 0.2, max: 3, step: 0.1 },    // 짝이 아닌 꽃씨를 보여 주는 시간, 초
  souls_v: { value: 5, min: 1, max: 20, step: 0.5 },          // 넋 이끌기: 강아지의 빠르기, 칸/초
  skip_time: { value: 1.15, min: 0.3, max: 4, step: 0.05 },   // 물수제비: 한 번 튀는 시간, 초
  skip_quick: { value: 0.09, min: 0, max: 0.18, step: 0.01 }, // 튈 때마다 빨라지는 비율
  skip_win: { value: 0.17, min: 0.03, max: 0.6, step: 0.01 }, // 때가 맞았다고 쳐 주는 앞뒤 시간, 초
  dong_hp: { value: 1200000, min: 10000, max: 9000000, step: 10000 }, // 동방삭 체력
  dong_atk: { value: 580, min: 20, max: 3000, step: 5 },      // 동방삭 공격
  dong_speed: { value: 96, min: 20, max: 300, step: 2 },      // 동방삭이 걷는 빠르기, px/초
  dong_guard: { value: 0.85, min: 0.05, max: 1, step: 0.05 }, // 여느 때 받는 피해 배율
  dong_weak: { value: 1.6, min: 0.5, max: 5, step: 0.05 },    // 웃음이 터진 동안 받는 피해 배율
  dong_laugh: { value: 6, min: 0, max: 15, step: 0.1 },       // 웃음이 터져 멍한 시간, 초
  dong_hide_first: { value: 9, min: 1, max: 60, step: 0.5 },  // 처음 숨기까지, 초
  dong_hide_cd: { value: 17, min: 3, max: 90, step: 0.5 },    // 숨기 간격, 초
  dong_hide_time: { value: 14, min: 4, max: 60, step: 1 },    // 숨어 있는 시간, 초. 지나면 스스로 나온다
  dong_wash: { value: 2.2, min: 0.4, max: 10, step: 0.1 },    // 숯을 씻는 시간, 초
  dong_rest: { value: 22, min: 1, max: 90, step: 1 },         // 한 번 씻은 물대야가 쉬는 시간, 초
  dong_back: { value: 0.03, min: 0, max: 0.3, step: 0.01 },   // 스스로 나올 때 되돌리는 체력의 비율
  dong_seed_cd: { value: 2.8, min: 0.5, max: 15, step: 0.1 }, // 숨은 얼굴 하나가 씨를 던지는 간격, 초
  dong_staff_cd: { value: 3, min: 0.5, max: 15, step: 0.1 },  // 지팡이 간격, 초
  dong_peach_cd: { value: 6.5, min: 1, max: 40, step: 0.5 },  // 복숭아 간격, 초
  dong_page_cd: { value: 8, min: 2, max: 40, step: 0.5 },     // 명부 넘기기 간격, 초
  dong_ring_cd: { value: 9, min: 2, max: 40, step: 0.5 },     // 갑자 고리 간격, 초
  dong_echo: { value: 1.2, min: 0.4, max: 5, step: 0.05 },    // 지나간 공격이 다시 오기까지, 초
  set_styx2: { value: 0.06, min: 0, max: 0.5, step: 0.01 },      // 명부 둘: 주는 피해 +
  set_styx3: { value: 0.3, min: 0, max: 1, step: 0.05 },         // 명부 셋: 쓰러질 때 버티고 남는 체력의 비율
  set_styx3_cd: { value: 90, min: 5, max: 600, step: 5 },        // 다시 버틸 수 있기까지, 초
  // ---- 구름재 ----
  gureum_lv: { value: 70, min: 1, max: 100, step: 1 },        // 구름재로 가는 길이 열리는 레벨 (그믐 금돼지도 물리쳐야 한다)
  bell_r: { value: 620, min: 200, max: 1200, step: 20 },      // 구름종 소리가 닿는 거리, px
  bell_time: { value: 26, min: 5, max: 120, step: 1 },        // 종소리에 구름이 걷혀 있는 시간, 초
  bell_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },       // 구름이 걷혀 눈부신 요괴가 멍한 시간, 초
  cloud_guard: { value: 0.65, min: 0.1, max: 1, step: 0.05 }, // 구름 속 요괴가 받는 피해 배율
  cloud_open: { value: 1.4, min: 1, max: 3, step: 0.1 },      // 눈부셔 멍한 동안 받는 피해 배율
  cloud_show: { value: 0.42, min: 0.1, max: 1, step: 0.02 },  // 구름이 짙게 보이는 정도
  mang_drag: { value: 2.4, min: 0.5, max: 8, step: 0.1 },     // 망태에 잡혀 끌려가는 시간, 초
  mang_speed: { value: 150, min: 40, max: 400, step: 5 },     // 망태 영감이 끌고 가는 빠르기, px/초
  mang_nip: { value: 0.35, min: 0, max: 2, step: 0.05 },      // 끌려가는 동안 한 번에 다치는 배율
  mang_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },       // 놓치거나 헛던진 망태 영감이 멍한 시간, 초
  san_hop: { value: 2.1, min: 0.5, max: 10, step: 0.1 },      // 산매가 구름 속에서 옮겨 다니는 간격, 초
  san_tired: { value: 2, min: 0, max: 8, step: 0.1 },         // 세 번 옮긴 산매가 숨을 고르는 시간, 초
  mae_quick: { value: 0.72, min: 0.3, max: 1, step: 0.02 },   // 삼두매의 둘째, 셋째 덮치기가 빨라지는 배율
  mae_stun: { value: 2.8, min: 0, max: 8, step: 0.1 },        // 세 번 덮친 삼두매가 내려앉아 있는 시간, 초
  cairn_v: { value: 1.5, min: 0.3, max: 6, step: 0.05 },      // 돌탑 쌓기: 돌이 좌우로 움직이는 빠르기
  cairn_slack: { value: 12, min: 0, max: 60, step: 1 },       // 딱 맞았다고 쳐 주는 어긋남, 판 px
  climb_v: { value: 1.7, min: 0.3, max: 8, step: 0.1 },       // 돌계단: 돌이 구르는 빠르기, 칸/초
  rope_time: { value: 15, min: 4, max: 60, step: 1 },         // 줄 하나를 건너는 시간, 초
  rope_tip: { value: 2.6, min: 0, max: 12, step: 0.1 },       // 기운 쪽으로 더 기우는 힘
  rope_push: { value: 4.6, min: 0.5, max: 20, step: 0.1 },    // 누를 때 바로 서는 힘
  rope_gust: { value: 2.6, min: 0, max: 12, step: 0.1 },      // 돌풍의 힘
  rope_warn: { value: 0.9, min: 0.1, max: 4, step: 0.05 },    // 깃발이 돌풍을 미리 알려 주는 시간, 초
  geo_hp: { value: 800000, min: 10000, max: 5000000, step: 10000 }, // 거구귀 체력
  geo_atk: { value: 430, min: 20, max: 3000, step: 5 },       // 거구귀 공격
  geo_speed: { value: 84, min: 20, max: 300, step: 2 },       // 거구귀가 걷는 빠르기, px/초
  geo_guard: { value: 0.55, min: 0.05, max: 1, step: 0.05 },  // 입을 다물었을 때 받는 피해 배율
  geo_open: { value: 1.2, min: 0.5, max: 4, step: 0.05 },     // 들이마실 때 받는 피해 배율
  geo_choked: { value: 1.6, min: 0.5, max: 5, step: 0.05 },   // 사레가 들린 동안 받는 피해 배율
  geo_choke: { value: 5, min: 0, max: 15, step: 0.1 },        // 사레가 들려 멍한 시간, 초
  geo_rest: { value: 14, min: 1, max: 60, step: 1 },          // 한 번 친 종이 쉬는 시간, 초
  geo_suck: { value: 3, min: 0.8, max: 8, step: 0.1 },        // 들이마시는 시간, 초
  geo_suck_cd: { value: 11, min: 2, max: 40, step: 0.5 },     // 들이마시기 간격, 초
  geo_pull: { value: 150, min: 0, max: 400, step: 5 },        // 들이마실 때 끌리는 빠르기, px/초 (걸으면 벗어날 수 있다)
  geo_bite_cd: { value: 3, min: 0.5, max: 15, step: 0.1 },    // 물기 간격, 초
  geo_lips_cd: { value: 10, min: 2, max: 40, step: 0.5 },     // 입술 내리찍기 간격, 초
  geo_lips_t: { value: 1.7, min: 0.6, max: 5, step: 0.05 },   // 입술이 닿기까지, 초
  geo_spit_cd: { value: 8, min: 2, max: 40, step: 0.5 },      // 매운 구름 간격, 초
  geo_fog_time: { value: 7, min: 1, max: 30, step: 0.5 },     // 매운 구름이 남는 시간, 초
  geo_fog_mult: { value: 0.35, min: 0, max: 2, step: 0.05 },  // 매운 구름 안에서 다치는 배율
  geo_moon_cd: { value: 7, min: 2, max: 40, step: 0.5 },      // 달 조각 간격, 초
  // ---- 우물골 ----
  palace_lv: { value: 50, min: 1, max: 100, step: 1 },        // 폐궁 우물골로 가는 길이 열리는 레벨 (큰 뱀도 물리쳐야 한다)
  jar_max: { value: 3, min: 1, max: 9, step: 1 },             // 물동이로 물을 끼얹는 횟수
  jar_r: { value: 130, min: 50, max: 300, step: 5 },          // 물이 닿는 반지름, px
  fire_out: { value: 45, min: 5, max: 300, step: 5 },         // 불길이 꺼져 있는 시간, 초
  fire_tick: { value: 0.6, min: 0.2, max: 3, step: 0.1 },     // 불길 위에서 다치는 간격, 초
  fire_hurt: { value: 0.04, min: 0, max: 0.3, step: 0.01 },   // 한 번에 다치는 최대 체력의 몫
  blaze_guard: { value: 0.65, min: 0.1, max: 1, step: 0.05 }, // 불붙은 요괴가 받는 피해 배율
  blaze_soaked: { value: 1.4, min: 1, max: 3, step: 0.1 },    // 물에 젖어 멍한 동안 받는 피해 배율
  blaze_stun: { value: 2.6, min: 0, max: 8, step: 0.1 },      // 물에 젖어 멍한 시간, 초
  blaze_back: { value: 14, min: 3, max: 60, step: 1 },        // 꺼진 요괴에 다시 불이 붙기까지, 초
  mul_see: { value: 300, min: 80, max: 700, step: 10 },       // 숨은 물괴가 사람을 알아채는 거리, px
  mul_wait: { value: 1.7, min: 0.3, max: 6, step: 0.1 },      // 비린내가 다 짙어져 덮치기까지, 초
  mul_stun: { value: 2.2, min: 0, max: 8, step: 0.1 },        // 헛물을 켜거나 들켰을 때 멍한 시간, 초
  mul_far: { value: 210, min: 80, max: 500, step: 10 },       // 다시 숨을 때 떨어지는 거리, px
  eo_gap: { value: 58, min: 30, max: 140, step: 2 },          // 어처구니가 줄을 서는 간격, px
  eo_guard: { value: 0.3, min: 0.05, max: 1, step: 0.05 },    // 줄에 선 어처구니가 받는 피해 배율
  eo_throw: { value: 3, min: 0.8, max: 10, step: 0.1 },       // 줄에서 기왓장을 던지는 간격, 초
  eo_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },         // 대장을 잃고 멍한 시간, 초
  eo_loose: { value: 7, min: 1, max: 30, step: 0.5 },         // 흩어진 뒤 다시 줄을 서기까지, 초
  myo_in: { value: 2.2, min: 0.3, max: 10, step: 0.1 },       // 묘두사가 바위틈에 숨어 있는 시간, 초
  myo_out: { value: 3.4, min: 0.5, max: 12, step: 0.1 },      // 머리를 내밀고 있는 시간, 초
  myo_guard: { value: 0.3, min: 0.05, max: 1, step: 0.05 },   // 바위틈에 있을 때 받는 피해 배율
  myo_r: { value: 260, min: 80, max: 600, step: 10 },         // 푸른 연기가 닿는 거리, px
  myo_heal: { value: 0.03, min: 0, max: 0.2, step: 0.005 },   // 연기가 1초에 고치는 체력의 몫
  myo_flush: { value: 12, min: 2, max: 60, step: 1 },         // 물에 밀려 밖에 나와 있는 시간, 초
  myo_cave: { value: 220, min: 80, max: 600, step: 10 },      // 끝없는 굴에서 새 틈을 파고 다가오는 거리, px
  myo_stun: { value: 2.4, min: 0, max: 8, step: 0.1 },        // 물벼락에 멍한 시간, 초
  unclog_slack: { value: 1.5, min: 0, max: 12, step: 0.5 },   // 우물 뚫기: 가장 덜 기우는 순서보다 더 기울어도 되는 정도
  haul_speed: { value: 0.85, min: 0.4, max: 1, step: 0.05 },  // 물동이 나르기: 걷는 빠르기 배율
  haul_rate: { value: 0.3, min: 0, max: 2, step: 0.02 },      // 걷는 동안 1초에 느는 출렁임
  haul_turn: { value: 0.14, min: 0, max: 1, step: 0.01 },     // 확 꺾거나 멈출 때 느는 출렁임
  haul_calm: { value: 1.1, min: 0.1, max: 5, step: 0.1 },     // 서 있을 때 1초에 가라앉는 출렁임
  haul_spill: { value: 16, min: 0, max: 80, step: 1 },        // 넘칠 때 1초에 흘리는 물
  haul_min: { value: 50, min: 0, max: 100, step: 5 },         // 드므에 부으려면 남아야 하는 물
  dip_swing: { value: 1.15, min: 0.2, max: 4, step: 0.05 },   // 두레박이 흔들리는 빠르기
  dip_fall: { value: 420, min: 100, max: 1200, step: 10 },    // 두레박이 내려가는 빠르기, 판 px/초
  dip_r: { value: 36, min: 8, max: 120, step: 2 },            // 건졌다고 치는 거리, 판 px
  break_step: { value: 1.9, min: 0.4, max: 6, step: 0.1 },    // 불길 끊기: 불이 옆 칸으로 번지는 간격, 초
  break_burn: { value: 7, min: 1, max: 30, step: 0.5 },       // 한 칸이 타는 시간, 초
  jig_hp: { value: 450000, min: 1000, max: 1500000, step: 5000 }, // 지귀 체력
  jig_atk: { value: 330, min: 5, max: 1000, step: 5 },        // 지귀 공격
  jig_speed: { value: 92, min: 20, max: 300, step: 2 },       // 지귀가 걷는 빠르기, px/초
  jig_guard: { value: 0.5, min: 0.05, max: 1, step: 0.05 },   // 불옷을 둘렀을 때 받는 피해 배율
  jig_open: { value: 1.15, min: 0.5, max: 4, step: 0.05 },    // 불옷이 벗겨졌을 때 받는 피해 배율
  jig_soaked: { value: 1.5, min: 0.5, max: 5, step: 0.05 },   // 물벼락에 멍한 동안 받는 피해 배율
  jig_bare: { value: 8,  min: 1, max: 60, step: 0.5 },        // 불옷이 벗겨져 있는 시간, 초
  jig_flare: { value: 5, min: 0, max: 30, step: 0.5 },        // 불옷이 다시 붙은 뒤 불길이 거세 물이 안 듣는 시간, 초
  jig_stun: { value: 1.8, min: 0, max: 8, step: 0.1 },        // 불옷이 벗겨질 때 멍한 시간, 초
  jig_claw_cd: { value: 3, min: 0.8, max: 12, step: 0.1 },    // 불손 간격, 초
  jig_ball_cd: { value: 6, min: 1, max: 20, step: 0.25 },     // 불덩이 간격, 초
  jig_dash_cd: { value: 8.5, min: 2, max: 30, step: 0.5 },    // 불길 달리기 간격, 초
  jig_ring_cd: { value: 9, min: 2, max: 40, step: 0.5 },      // 탑돌이 불 고리 간격, 초
  jig_ring_v: { value: 170, min: 40, max: 600, step: 10 },    // 불 고리가 퍼지는 빠르기, px/초
  jig_ring_mult: { value: 1.3, min: 0, max: 5, step: 0.05 },  // 불 고리 피해 배율
  jig_gap: { value: 0.5, min: 0.1, max: 1.5, step: 0.05 },    // 불 고리의 끊긴 곳 반쪽 너비, 라디안
  jig_pulse_cd: { value: 7, min: 2, max: 30, step: 0.5 },     // 타는 가슴 간격, 초
  jig_fire_time: { value: 7, min: 1, max: 30, step: 0.5 },    // 땅에 남은 불이 타는 시간, 초
  jig_fire_mult: { value: 0.35, min: 0, max: 3, step: 0.05 }, // 땅에 남은 불을 밟을 때 피해 배율
  jig_dry: { value: 12, min: 2, max: 90, step: 1 },           // 3단계에서 우물이 마르는 간격, 초
  // ---- 50레벨 뒤의 자람 (growth.js, boss-mirror.js) ----
  mir_hp: { value: 310, min: 5, max: 2000, step: 5 },         // 비친 '나'의 체력 = 내 공격 × 이 값
  mir_sword: { value: 1, min: 0.1, max: 5, step: 0.05 },      // 칼의 길일 때 체력 배율
  mir_talis: { value: 1.25, min: 0.1, max: 5, step: 0.05 },      // 부적의 길일 때 체력 배율
  mir_spirit: { value: 1, min: 0.1, max: 5, step: 0.05 },     // 요괴의 길일 때 체력 배율
  mir_atk: { value: 0.11, min: 0.01, max: 1, step: 0.01 },    // 비친 '나'의 공격 = 내 최대 체력 × 이 값
  mir_speed: { value: 120, min: 20, max: 400, step: 5 },      // 걷는 빠르기, px/초
  mir_dash: { value: 1200, min: 200, max: 3000, step: 50 },   // 돌진 빠르기, px/초
  mir_a_cd: { value: 2.2, min: 0.5, max: 12, step: 0.1 },     // 첫째 기술 간격, 초
  mir_b_cd: { value: 5, min: 1, max: 20, step: 0.25 },        // 둘째 기술 간격, 초
  mir_c_cd: { value: 7.5, min: 1, max: 30, step: 0.5 },       // 비기 간격, 초
  mir_heal: { value: 0.06, min: 0, max: 0.5, step: 0.01 },    // 비친 굿을 못 끊으면 되찾는 체력 비율
  mir_break: { value: 5, min: 1, max: 40, step: 1 },          // 비친 굿을 끊는 데 필요한 타격 수
  keen_gap: { value: 0.5, min: 0, max: 5, step: 0.1 },        // 맑은 칼끝: 치명타가 다시 대기를 줄이기까지, 초
  hold_cd: { value: 40, min: 5, max: 300, step: 5 },          // 질긴 인연: 같은 동료가 다시 버티기까지, 초
  gild_ember: { value: 3, min: 1, max: 20, step: 1 },         // 금빛으로 올릴 때 드는 꺼지지 않는 불씨
  gild_shard: { value: 60, min: 0, max: 500, step: 5 },       // 그때 드는 쇳조각
  gild_gold: { value: 1500, min: 0, max: 20000, step: 50 },   // 그때 드는 엽전
  evolve2_lv: { value: 50, min: 2, max: 100, step: 1 },       // 달 뜬 우물물을 마실 수 있는 동료 레벨
  evolve2_mult: { value: 1.2, min: 1, max: 3, step: 0.05 },   // 두 번째 진화의 체력·공격 배율 (첫 진화에 더 곱한다)
  evolve2_skill: { value: 1.25, min: 1, max: 3, step: 0.05 }, // 두 번째 진화의 필살기 배율 (첫 진화에 더 곱한다)
  // ---- 바람섬 놀이 ----
  dive_breath: { value: 14, min: 5, max: 60, step: 1 },      // 물질할 때 숨, 초
  dive_speed: { value: 190, min: 60, max: 500, step: 10 },   // 헤엄치는 빠르기, px/초
  dive_sting: { value: 3, min: 0, max: 10, step: 0.5 },      // 해파리에 닿으면 줄어드는 숨, 초
  raft_every: { value: 6, min: 2, max: 20, step: 0.5 },      // 태우 놀이에서 바람이 바뀌는 간격, 초
  raft_row: { value: 45, min: 10, max: 200, step: 5 },       // 노를 저어 가는 빠르기, px/초
  raft_wind: { value: 95, min: 20, max: 400, step: 10 },    // 돛에 바람을 받은 빠르기, px/초
  run_time: { value: 38, min: 8, max: 120, step: 1 },        // 바람길 달리기의 시간, 초
  stack_time: { value: 10, min: 3, max: 40, step: 1 },       // 돌 하나를 고르는 시간, 초
  stack_miss: { value: 2, min: 0, max: 10, step: 0.5 },      // 안 맞는 돌을 끼우면 줄어드는 시간, 초
  pony_near: { value: 150, min: 60, max: 400, step: 10 },    // 조랑말이 놀라는 거리, px
  pony_speed: { value: 260, min: 80, max: 600, step: 10 },   // 놀란 조랑말의 빠르기, px/초
  pony_pen: { value: 125, min: 50, max: 300, step: 5 },      // 우리의 넓이(반지름), px
  dance_show: { value: 0.6, min: 0.2, max: 2, step: 0.05 },  // 도채비가 춤 한 동작을 보여 주는 시간, 초
  dance_time: { value: 4, min: 1, max: 12, step: 0.5 },      // 한 동작을 따라 추는 시간, 초
  // ---- 설피마을 ----
  storm_every: { value: 150, min: 40, max: 600, step: 10 },     // 눈보라가 부는 간격, 초
  storm_time: { value: 25, min: 5, max: 120, step: 5 },         // 눈보라가 부는 시간, 초
  storm_ramp: { value: 3, min: 0.5, max: 10, step: 0.5 },       // 눈보라가 다 거세지거나 잦아드는 데 걸리는 시간, 초
  storm_warn: { value: 10, min: 0, max: 30, step: 1 },          // 바람 소리가 눈보라보다 이만큼 먼저 들린다, 초
  storm_slow: { value: 0.8, min: 0.3, max: 1, step: 0.05 },     // 눈보라 속 걸음 배율
  storm_view: { value: 250, min: 100, max: 600, step: 10 },     // 눈보라 속에서 또렷이 보이는 거리, px
  storm_haze: { value: 0.82, min: 0, max: 1, step: 0.02 },      // 그 너머가 가려지는 정도
  storm_calm: { value: 230, min: 60, max: 600, step: 10 },      // 모닥불이 눈보라를 막아 주는 거리, px
  ice_grip: { value: 3.2, min: 0.5, max: 20, step: 0.1 },       // 얼음 위에서 걸음이 바뀌는 빠르기 (클수록 덜 미끄럽다)
  spring_heal: { value: 0.04, min: 0, max: 0.3, step: 0.01 },   // 온천에서 1초에 차는 체력의 몫
  fog_thick: { value: 0.3, min: 0, max: 1, step: 0.05 }, // 안개 벌의 안개 짙기
  mart_time: { value: 900, min: 60, max: 3600, step: 30 }, // 도깨비 상회의 물건이 바뀌는 간격, 초
  hood_time: { value: 180, min: 20, max: 900, step: 10 }, // 도깨비 감투가 이어지는 시간, 초
  hood_price: { value: 260, min: 10, max: 2000, step: 10 }, // 도깨비 감투 값, 엽전
  mart_gear_price: { value: 1100, min: 100, max: 5000, step: 50 }, // 도깨비 상회의 푸른 장비 값, 엽전
  mart_pack_price: { value: 240, min: 20, max: 2000, step: 10 }, // 사냥꾼 보따리 값, 엽전
  mart_food: { value: 1.2, min: 0.5, max: 3, step: 0.05 }, // 다른 마을 음식 값 배율
  bapsang_price: { value: 180, min: 5, max: 900, step: 5 }, // 우렁각시 밥상 값, 엽전
  bapsang_regen: { value: 0.005, min: 0, max: 0.05, step: 0.001 }, // 밥상: 1초마다 차는 체력 (최대 체력의 몇 배)
  bapsang_atk: { value: 0.1, min: 0, max: 0.6, step: 0.01 }, // 밥상: 공격 더하기
  guise_stun: { value: 2.2, min: 0.2, max: 8, step: 0.1 }, // 둔갑한 쥐를 먼저 쳤을 때 멍해지는 시간, 초
  bind_time: { value: 2.5, min: 0.3, max: 8, step: 0.1 }, // 몽달귀 옷고름에 묶이는 시간, 초
  bind_slow: { value: 0.12, min: 0, max: 1, step: 0.02 }, // 묶였을 때 걸음 배율
  glut_max: { value: 12, min: 0, max: 60, step: 1 }, // 걸귀 하나가 삼키는 엽전 수
  glut_r: { value: 220, min: 40, max: 600, step: 10 }, // 걸귀가 엽전을 알아보는 거리, px
  feast_time: { value: 90, min: 10, max: 300, step: 5 }, // 잔치가 이어지는 시간, 초
  cat_every: { value: 1.1, min: 0.4, max: 4, step: 0.1 }, // 가짜 장꾼이 몸을 떠는 간격, 초
  cat_shake: { value: 0.4, min: 0.1, max: 2, step: 0.05 }, // 한 번 떠는 시간, 초
  wrestle_push: { value: 0.5, min: 0.1, max: 2, step: 0.05 }, // 씨름: 1초에 미는 힘
  wrestle_hold: { value: 0.4, min: 0, max: 2, step: 0.05 }, // 씨름: 도깨비가 버티는 힘
  wrestle_surge: { value: 0.95, min: 0.1, max: 3, step: 0.05 }, // 씨름: 도깨비가 힘껏 미는 힘
  wrestle_tired: { value: 1.1, min: 0.3, max: 4, step: 0.1 }, // 씨름: 도깨비가 지쳐 있는 시간, 초
  wrestle_slip: { value: 0.25, min: 0, max: 1, step: 0.05 }, // 씨름: 때를 놓쳤을 때 밀리는 만큼
  jelly_slow: { value: 0.85, min: 0.3, max: 1, step: 0.05 }, // 묵 소반을 들었을 때 걸음 배율
  jelly_wave: { value: 9, min: 3, max: 40, step: 1 }, // 새 걸귀가 쫓아오는 간격, 초
  jelly_safe: { value: 1.2, min: 0.2, max: 5, step: 0.1 }, // 묵을 떨어뜨린 뒤 봐주는 시간, 초
  goldrun_time: { value: 65, min: 15, max: 180, step: 5 }, // 황금 굴이 무너지기까지, 초
  goldrun_heavy: { value: 0.07, min: 0, max: 0.18, step: 0.01 }, // 보물 하나가 늦추는 걸음
  goldrun_gap: { value: 1.1, min: 0.3, max: 5, step: 0.1 }, // 돌이 떨어지는 간격, 초
  goldrun_fall: { value: 0.95, min: 0.3, max: 3, step: 0.05 }, // 그림자가 보이고 돌이 떨어지기까지, 초
  geum_hp: { value: 60000, min: 1000, max: 200000, step: 500 }, // 금돼지 체력
  geum_atk: { value: 62, min: 5, max: 200, step: 1 }, // 금돼지 공격
  geum_armor: { value: 0.45, min: 0.05, max: 1, step: 0.05 }, // 갑옷이 가장 두꺼울 때 받는 피해 배율
  geum_weak: { value: 1.45, min: 1, max: 4, step: 0.05 }, // 갑옷이 벗겨졌을 때 받는 피해 배율
  geum_bare: { value: 12, min: 2, max: 40, step: 0.5 }, // 갑옷이 벗겨져 있는 시간, 초
  geum_dizzy: { value: 4.5, min: 1, max: 12, step: 0.5 }, // 금 무더기에 부딪혀 멍한 시간, 초
  geum_strap: { value: 2.5, min: 0, max: 10, step: 0.5 }, // 가죽 끈을 댄 뒤 멍한 시간, 초
  geum_thin: { value: 0.08, min: 0, max: 0.5, step: 0.01 }, // 엽전 하나가 얇게 하는 갑옷
  geum_coin_time: { value: 6, min: 1, max: 20, step: 0.5 }, // 금돼지가 엽전을 도로 빨아들이기까지, 초
  geum_coin_gold: { value: 4, min: 0, max: 50, step: 1 }, // 주운 엽전 하나의 값
  geum_coin_max: { value: 100, min: 0, max: 1000, step: 10 }, // 한 싸움에서 엽전으로 얻는 돈의 끝
  geum_gore_cd: { value: 3.4, min: 1, max: 12, step: 0.1 }, // 엄니 치받기 간격, 초
  geum_rush_cd: { value: 7, min: 2, max: 20, step: 0.25 }, // 돌진 간격, 초
  geum_toss_cd: { value: 11, min: 3, max: 40, step: 0.5 }, // 엽전 뿌리기 간격, 초
  geum_suck_cd: { value: 15, min: 4, max: 60, step: 0.5 }, // 보물 삼키기 간격, 초
  geum_pull: { value: 150, min: 20, max: 500, step: 10 }, // 보물 삼키기가 끌어당기는 빠르기, 1초에 px
  baem_hp: { value: 190000, min: 1000, max: 600000, step: 1000 }, // 큰 뱀 체력
  baem_atk: { value: 190, min: 5, max: 500, step: 1 }, // 큰 뱀 공격
  baem_stay1: { value: 5, min: 1, max: 20, step: 0.5 }, // 1단계에서 머리가 나와 있는 시간, 초 (예고 시간은 빼고)
  baem_stay2: { value: 4.5, min: 1, max: 20, step: 0.5 }, // 2단계에서 머리가 나와 있는 시간, 초
  baem_stay3: { value: 3.5, min: 1, max: 20, step: 0.5 }, // 3단계에서 머리가 나와 있는 시간, 초
  baem_gap1: { value: 1, min: 0, max: 10, step: 0.1 }, // 1단계에서 눈빛이 새기 전까지 숨어 있는 시간, 초
  baem_gap2: { value: 0.8, min: 0, max: 10, step: 0.1 }, // 2단계에서 숨어 있는 시간, 초
  baem_gap3: { value: 0.2, min: 0, max: 10, step: 0.1 }, // 3단계에서 숨어 있는 시간, 초
  baem_glow: { value: 0.6, min: 0, max: 4, step: 0.1 }, // 붉은 자리가 뜨기 전에 눈빛만 새는 시간, 초
  baem_peek: { value: 1.1, min: 0.3, max: 4, step: 0.1 }, // 머리가 솟기 전 붉은 자리가 뜨는 시간, 초
  baem_bite_cd: { value: 3, min: 1, max: 12, step: 0.1 }, // 물어뜯기 간격, 초
  baem_spit_cd: { value: 5.5, min: 1, max: 20, step: 0.25 }, // 독 뿜기 간격, 초
  baem_tail_cd: { value: 8, min: 2, max: 30, step: 0.5 }, // 꼬리 치기 간격, 초
  baem_wall_cd: { value: 7, min: 2, max: 60, step: 0.5 }, // 몸통으로 막는 간격, 초
  baem_wall_warn: { value: 1.5, min: 0.5, max: 5, step: 0.1 }, // 몸통이 가로막기 전 알리는 시간, 초
  baem_wall_time: { value: 18, min: 4, max: 60, step: 1 }, // 때리지 않아도 몸통이 물러가는 시간, 초
  baem_open_time: { value: 6, min: 1, max: 30, step: 0.5 }, // 길이 열린 뒤 몸통이 남아 있는 시간, 초
  baem_bald_hits: { value: 5, min: 1, max: 30, step: 1 }, // 길을 열려면 비늘 벗겨진 곳을 때리는 횟수
  baem_fog2: { value: 0.07, min: 0, max: 1, step: 0.01 }, // 몸통이 막은 동안 독안개가 차는 빠르기, 1초에
  baem_fog3: { value: 0.05, min: 0, max: 1, step: 0.01 }, // 3단계에서 독안개가 차는 빠르기, 1초에
  baem_fog_hurt: { value: 0.5, min: 0.1, max: 1, step: 0.05 }, // 독안개가 이만큼 짙으면 아프다
  baem_fog_mult: { value: 0.5, min: 0, max: 3, step: 0.05 }, // 독안개가 1초마다 주는 피해 배율 (짙을수록 크다)
  baem_weak: { value: 1.5, min: 1, max: 4, step: 0.05 }, // 바람을 들인 뒤 큰 뱀이 받는 피해 배율
  baem_weak_time: { value: 7, min: 1, max: 30, step: 0.5 }, // 큰 뱀이 약해져 있는 시간, 초
  baem_rest: { value: 16, min: 1, max: 60, step: 1 }, // 바람구멍을 다시 열 수 있기까지, 초
  dawn: { value: 0.5, min: 0, max: 1, step: 0.05 }, // 설피마을의 새벽빛 짙기 (불개를 이기면 사라진다)
  thief_gold: { value: 50, min: 0, max: 500, step: 5 }, // 야광귀가 채 가는 엽전, 많아야
  thief_speed: { value: 196, min: 60, max: 400, step: 2 }, // 엽전을 채 간 야광귀의 빠르기, px/초
  thief_time: { value: 9, min: 2, max: 40, step: 1 }, // 이만큼 지나면 야광귀를 놓친다, 초
  egg_stun: { value: 2.6, min: 0, max: 10, step: 0.2 }, // 달걀귀가 바위에 부딪혀 멍한 시간, 초
  hwangtae_price: { value: 140, min: 5, max: 800, step: 5 }, // 황태국 값, 엽전
  hwangtae_hp: { value: 0.18, min: 0, max: 1, step: 0.02 }, // 황태국: 최대 체력 증가
  shoes_price: { value: 900, min: 10, max: 5000, step: 10 }, // 설피 값, 엽전
  sieve_scare: { value: 170, min: 60, max: 500, step: 10 }, // 체로 오는 야광귀가 놀라 달아나는 거리, px
  sieve_count: { value: 2, min: 0.5, max: 8, step: 0.1 }, // 야광귀가 구멍을 세는 시간, 초
  cast_pose: { value: 0.4, min: 0.4, max: 1, step: 0.02 }, // 부적·요괴의 길이 기술을 쓰는 몸짓이 보이는 시간, 초 (그림만, 피해와 때는 그대로)
  sieve_look: { value: 1.1, min: 0.3, max: 5, step: 0.1 }, // 야광귀가 두리번거리는 시간, 초
  sieve_react: { value: 0.55, min: 0, max: 2, step: 0.05 }, // 두리번거릴 때 이만큼은 움직여도 봐준다, 초
  sieve_tries: { value: 5, min: 1, max: 20, step: 1 }, // 이만큼 두리번거린 뒤에는 가 버린다
  thin_break: { value: 1.1, min: 0.3, max: 5, step: 0.1 }, // 얇은 얼음 한 칸이 버티는 시간, 초
  thin_hurt: { value: 0.12, min: 0, max: 0.9, step: 0.02 }, // 물에 빠졌을 때 잃는 체력의 몫
  bell_far: { value: 1900, min: 400, max: 6000, step: 100 }, // 종소리가 거의 안 들리는 거리, px
  bell_gap: { value: 1.5, min: 0.4, max: 6, step: 0.1 }, // 종소리 간격, 초
  bell_haze: { value: 0.85, min: 0, max: 1, step: 0.05 }, // 종소리를 찾는 동안 눈보라가 가리는 정도
  snow_big: { value: 42, min: 24, max: 64, step: 2 }, // 다 큰 눈덩이의 반지름, px
  snow_grow: { value: 0.05, min: 0.005, max: 0.5, step: 0.005 }, // 1px 굴릴 때 커지는 반지름, px
  snow_aim: { value: 0.35, min: 0, max: 1.5, step: 0.05 }, // 이만큼 비껴 겨눠도 팔척귀 쪽으로 맞춰 준다, 라디안
  snow_speed: { value: 560, min: 200, max: 1200, step: 20 }, // 굴린 눈덩이의 빠르기, px/초
  snow_roll: { value: 1.6, min: 0.4, max: 5, step: 0.1 }, // 굴러가는 시간, 초
  torch_time: { value: 14, min: 3, max: 60, step: 1 }, // 횃불이 타는 시간, 초
  torch_hit: { value: 1.5, min: 0, max: 10, step: 0.5 }, // 맞았을 때 줄어드는 횃불, 초
  torch_storm: { value: 1.4, min: 1, max: 5, step: 0.1 }, // 눈보라 속에서 횃불이 빨리 타는 배율
  bul2_hp: { value: 44000, min: 5000, max: 400000, step: 1000 }, // 불개의 체력 (싸움이 약 60초)
  bul2_atk: { value: 58, min: 5, max: 200, step: 1 }, // 불개의 공격
  bul2_bite_cd: { value: 3.2, min: 1, max: 12, step: 0.1 }, // 물어뜯기 간격, 초
  bul2_spark_cd: { value: 6.5, min: 2, max: 20, step: 0.5 }, // 불똥 털기 간격, 초
  bul2_fire_cd: { value: 5.5, min: 2, max: 20, step: 0.5 }, // 불 뿜기 간격, 초
  bul2_freeze: { value: 22, min: 4, max: 90, step: 1 }, // 녹은 기둥이 다시 얼기까지, 초
  bul2_puddle: { value: 14, min: 3, max: 60, step: 1 }, // 웅덩이가 남아 있는 시간, 초
  bul2_cold: { value: 7, min: 1, max: 30, step: 0.5 }, // 불이 꺼져 있는 시간, 초
  bul2_stun: { value: 2, min: 0, max: 8, step: 0.5 }, // 불이 꺼질 때 멈춰 있는 시간, 초
  bul2_weak: { value: 1.45, min: 1, max: 4, step: 0.05 }, // 불이 꺼졌을 때 받는 피해 배율
  bul2_calm: { value: 0.7, min: 0.1, max: 1, step: 0.05 }, // 불이 꺼졌을 때 주는 피해 배율
  bul2_sun: { value: 12, min: 4, max: 40, step: 1 }, // 해를 물고 있는 시간, 초
  bul2_sun_part: { value: 0.07, min: 0.01, max: 0.4, step: 0.01 }, // 해를 뱉게 하는 피해 (최대 체력의 몫)
  bul2_sun_cd: { value: 9, min: 2, max: 60, step: 1 }, // 다시 해를 물기까지, 초
  bul2_spit: { value: 2.5, min: 0, max: 10, step: 0.5 }, // 해를 뱉고 멈춰 있는 시간, 초
  bul2_dark: { value: 0.8, min: 0, max: 1, step: 0.05 }, // 해를 물었을 때 어두운 정도
  bul2_rush_cd: { value: 9, min: 2, max: 40, step: 0.5 }, // 날뛰기 간격, 초
  yeok_fast: { value: 1.3, min: 1, max: 3, step: 0.05 }, // 3단계: 빨라지는 배율
  over_xp: { value: 0.25, min: 0, max: 1, step: 0.05 },         // 지역이나 사냥터의 천장 레벨부터 받는 경험치 배율
  jangja_near: { value: 0.6, min: 0.2, max: 1, step: 0.05 },    // 뻘에 숨은 장자마리가 알아채는 거리 배율
  salt_n: { value: 12, min: 3, max: 40, step: 1 },              // 소금 굽기: 걷어야 하는 거품 수
  salt_fast: { value: 4.5, min: 1.5, max: 15, step: 0.5 },      // 거품이 가장 빨리 넘치는 시간, 초
  salt_slow: { value: 8, min: 2, max: 30, step: 0.5 },          // 거품이 가장 늦게 넘치는 시간, 초
  salt_ready: { value: 0.45, min: 0.1, max: 0.9, step: 0.05 },  // 거품이 이만큼 올라야 걷을 수 있다
  salt_spill: { value: 4, min: 1, max: 12, step: 1 },           // 이만큼 넘치면 처음부터
  clam_dig: { value: 1.2, min: 0.2, max: 5, step: 0.1 },        // 조개 하나를 캐는 시간, 초
  clam_foe: { value: 0.3, min: 0, max: 1, step: 0.05 },         // 캔 자리에서 장자마리가 튀어나올 확률
  lure_song: { value: 7, min: 2, max: 30, step: 0.5 },          // 노래가 들려오는 간격, 초
  lure_sing: { value: 3, min: 0.5, max: 10, step: 0.5 },        // 노래가 이어지는 시간, 초
  lure_hold: { value: 130, min: 40, max: 300, step: 10 },       // 이만큼 가까이 있으면 뱃사람이 버틴다, px
  lure_lost: { value: 560, min: 250, max: 1200, step: 10 },     // 이보다 멀어지면 바다로 돌아가 버린다, px
  ferry_time: { value: 26, min: 8, max: 90, step: 1 },          // 약 실은 나룻배를 타고 있는 시간, 초
  ferry_lives: { value: 3, min: 1, max: 10, step: 1 },          // 물귀신을 이만큼 놓치면 다시 해야 한다
  mask_speed: { value: 0.75, min: 0.2, max: 3, step: 0.05 },    // 붓끝이 움직이는 빠르기 (1초에 막대의 몇 배)
  mask_w: { value: 0.1, min: 0.03, max: 0.4, step: 0.01 },      // 붉은 칸 너비의 절반
  eojuk_price: { value: 90, min: 5, max: 500, step: 5 },        // 어죽 값, 엽전
  eojuk_regen: { value: 0.006, min: 0, max: 0.05, step: 0.001 }, // 어죽: 1초마다 차는 체력 (최대 체력의 몇 배)
  salt_price: { value: 50, min: 5, max: 500, step: 5 },         // 귀신 쫓는 소금 한 봉지 값, 엽전
  salt_at: { value: 0.35, min: 0.05, max: 0.9, step: 0.05 },    // 체력이 이 비율 아래면 소금이 저절로 뿌려진다
  salt_stun: { value: 3, min: 0.5, max: 10, step: 0.5 },        // 소금에 요괴가 굳는 시간, 초
  salt_r: { value: 240, min: 80, max: 600, step: 10 },          // 소금이 닿는 거리, px
  travel_fade: { value: 0.45, min: 0.1, max: 1.5, step: 0.05 }, // 지역을 옮길 때 어두워지고 밝아지는 시간(각각), 초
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
  imu_hp: { value: 32000, min: 800, max: 80000, step: 100 },
  imu_atk: { value: 34, min: 5, max: 100, step: 1 },
  imu_pillar_cd: { value: 5.5, min: 2, max: 15, step: 0.25 },    // 물기둥 간격, 초 (사람마다 발밑에)
  imu_tail_cd: { value: 4.5, min: 2, max: 12, step: 0.25 },      // 꼬리 휘두르기 간격, 초 (가까이 있을 때)
  imu_dive_cd: { value: 9, min: 3, max: 25, step: 0.5 },         // 잠수 간격, 초 (물에 숨었다 발밑에서 솟구친다)
  imu_dive_time: { value: 1.6, min: 0.5, max: 4, step: 0.1 },    // 물속에 숨어 있는 시간, 초 (그동안은 칠 수 없다)
  imu_cannon_cd: { value: 6, min: 2, max: 15, step: 0.25 },      // 물대포 간격, 초 (2단계부터)
  imu_dive_n: { value: 2, min: 1, max: 5, step: 1 },             // 3단계에서 잠수를 잇달아 하는 횟수

  // ---- 산군 (네 번째 보스, 동쪽 설령의 범바위. 흰 범) ----
  san_hp: { value: 49000, min: 800, max: 120000, step: 100 },
  san_atk: { value: 40, min: 5, max: 120, step: 1 },
  san_pounce_cd: { value: 6.5, min: 2, max: 20, step: 0.25 },    // 덮치기 간격, 초 (대상 자리로 뛰어든다)
  san_claw_cd: { value: 3.8, min: 1.5, max: 12, step: 0.25 },    // 앞발 할퀴기 간격, 초 (가까이 있을 때)
  san_roar_cd: { value: 11, min: 4, max: 30, step: 0.5 },        // 포효 간격, 초 (둘레 모두를 밀어낸다)
  san_call_cd: { value: 12, min: 4, max: 40, step: 0.5 },        // 성난 뒤 창귀를 부르는 간격, 초
  san_call_max: { value: 4, min: 0, max: 10, step: 1 },          // 한꺼번에 곁에 둘 수 있는 창귀 수
  san_pounce_n: { value: 3, min: 1, max: 6, step: 1 },           // 3단계에서 덮치기를 잇달아 하는 횟수

  // ---- 파티 던전 '도깨비 굴' (봇 둘과 함께 방 셋을 차례로 비운다) · 주간 도전 ----
  dun_min_lv: { value: 5, min: 1, max: 30, step: 1 },            // 굴에 들어갈 수 있는 레벨
  dun_lv_add: { value: 1, min: -3, max: 10, step: 1 },           // 굴 요괴 레벨 = 사냥꾼 레벨 + 이만큼
  dun_waves: { value: 2, min: 1, max: 5, step: 1 },              // 방 하나에 몰려오는 무리 수 (마지막 방은 우두머리 무리가 하나 더)
  dun_wave_n: { value: 3, min: 1, max: 8, step: 1 },             // 무리 하나의 요괴 수 (방이 깊을수록 하나씩 더)
  dun_boss_hp: { value: 3.2, min: 1, max: 10, step: 0.1 },       // 굴 우두머리 체력 배율 (우두머리 위에 곱함)
  dun_gold: { value: 180, min: 0, max: 2000, step: 10 },         // 굴을 끝까지 비웠을 때 엽전
  week_kill_n: { value: 15, min: 1, max: 100, step: 1 },         // 주간 도전: 이번 주의 요괴를 이만큼 물리치기
  week_gold: { value: 600, min: 0, max: 5000, step: 50 },        // 주간 도전 보상 엽전
  week_bonus_gold: { value: 300, min: 0, max: 3000, step: 50 },  // 주간 도전의 덤을 해냈을 때 엽전
  week_bonus_seals: { value: 2, min: 0, max: 20, step: 1 },      // 그때 봉인부

  // ---- 끝없는 도깨비 굴 (REPEAT-CONTENT-001) ----
  cave_hp: { value: 0.08, min: 0, max: 0.3, step: 0.01 },        // 한 층마다 요괴 체력이 곱으로 느는 비율
  cave_atk: { value: 0.05, min: 0, max: 0.3, step: 0.01 },       // 한 층마다 요괴 공격이 곱으로 느는 비율
  cave_n: { value: 3, min: 1, max: 8, step: 1 },                 // 1층의 요괴 수 (다섯 층마다 하나씩 더)
  cave_n_max: { value: 6, min: 1, max: 12, step: 1 },            // 한 층의 요괴 수 끝
  cave_boss_every: { value: 5, min: 2, max: 20, step: 1 },       // 이만큼마다 우두머리 층
  cave_boss_hp: { value: 2.2, min: 1, max: 10, step: 0.1 },      // 우두머리 체력 배율 (우두머리 위에 곱함)
  cave_rest: { value: 0.2, min: 0, max: 1, step: 0.05 },         // 층을 비우면 되찾는 체력
  cave_ally_rest: { value: 0.3, min: 0, max: 1, step: 0.05 },    // 그때 동료가 되찾는 체력
  cave_potions: { value: 5, min: 0, max: 20, step: 1 },          // 굴에서 주는 약재
  cave_boss_potions: { value: 2, min: 0, max: 10, step: 1 },     // 우두머리 층을 비우면 채워 주는 약재
  cave_gold: { value: 6, min: 0, max: 200, step: 1 },            // 층마다 엽전
  cave_xp: { value: 0.01, min: 0, max: 0.2, step: 0.005 },       // 층마다 경험치 = 지금 레벨에 필요한 경험치의 이만큼
  cave_xp_floors: { value: 30, min: 1, max: 200, step: 1 },      // 경험치는 한 판에 이 층까지만
  cave_bless_max: { value: 5, min: 1, max: 20, step: 1 },        // 같은 복을 쌓을 수 있는 수
  cave_art_min: { value: 2, min: 0.5, max: 9, step: 0.5 },       // 비기 대기는 이보다 짧아지지 않는다, 초
  cave_b_atk: { value: 0.1, min: 0, max: 1, step: 0.01 },        // 복 하나: 공격
  cave_b_hp: { value: 0.1, min: 0, max: 1, step: 0.01 },         // 체력
  cave_b_ally: { value: 0.12, min: 0, max: 1, step: 0.01 },      // 동료 체력·공격
  cave_b_crit: { value: 0.04, min: 0, max: 0.5, step: 0.01 },    // 치명타
  cave_b_roll: { value: 0.08, min: 0, max: 0.19, step: 0.01 },   // 구르기 대기
  cave_b_art: { value: 0.5, min: 0, max: 2, step: 0.1 },         // 비기 대기, 초
  cave_b_unite: { value: 0.12, min: 0, max: 1, step: 0.01 },     // 합동 게이지
  cave_b_eat: { value: 0.02, min: 0, max: 0.2, step: 0.005 },    // 요괴를 쓰러뜨릴 때 되찾는 체력
  cave_b_potion: { value: 2, min: 0, max: 10, step: 1 },         // 약초 주머니의 약재

  // ---- 동료 진화 · 동료 필살기 (S) ----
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
  forge_rate_1: { value: 0.9, min: 0, max: 1, step: 0.05 },      // +1로 올릴 때 성공 확률 (장비와 동료 장신구가 같이 쓴다). 실패하면 낸 엽전과 쇳조각은 사라진다
  forge_rate_2: { value: 0.8, min: 0, max: 1, step: 0.05 },      // +2로 올릴 때
  forge_rate_3: { value: 0.65, min: 0, max: 1, step: 0.05 },     // +3으로 올릴 때
  forge_rate_4: { value: 0.5, min: 0, max: 1, step: 0.05 },      // +4로 올릴 때
  forge_rate_5: { value: 0.3, min: 0, max: 1, step: 0.05 },      // +5로 올릴 때 (최대 단계를 늘리면 그 위도 이 값)
  forge_fall_from: { value: 3, min: 1, max: 10, step: 1 },       // 지금 단계가 이 값 이상이면 실패했을 때 한 단계 떨어진다 (+4 도전부터). 10이면 안 떨어진다
  salvage_shard: { value: 1, min: 0, max: 10, step: 1 },         // 장비 하나 녹이면 얻는 쇳조각 = 이 값 × 2^등급 (낡은 1 · 단단한 2 · 푸른 4 · 보라 8)
  // ---- 요괴 재료와 제작 (craft.js) ----
  mat_drop: { value: 0.3, min: 0, max: 1, step: 0.01 },          // 졸개가 요괴 재료를 떨굴 확률
  mat_rare: { value: 0.45, min: 0, max: 1, step: 0.01 },         // 들판에 적게 나오는 요괴 넷의 확률
  mat_lead: { value: 2, min: 0, max: 20, step: 1 },              // 우두머리가 떨구는 재료 수
  mat_bounty: { value: 5, min: 0, max: 40, step: 1 },            // 수배 요괴가 떨구는 재료 수
  mat_cave: { value: 3, min: 0, max: 40, step: 1 },              // 끝없는 굴 다섯 층마다 주는 재료 수
  mat_boss_first: { value: 3, min: 0, max: 20, step: 1 },        // 보스를 처음 이기면 주는 보스 재료
  tier2_mat: { value: 4, min: 0, max: 30, step: 1 },             // 중급 보스를 이기면 주는 보스 재료 (첫 승리에는 초급처럼 하나 더)
  tier3_mat: { value: 7, min: 0, max: 40, step: 1 },             // 고급
  tier2_hp: { value: 1.4, min: 0.5, max: 5, step: 0.05 },        // 중급 체력 배율 (내 레벨에 맞춘 위에 곱함)
  tier2_atk: { value: 1.15, min: 0.5, max: 4, step: 0.05 },      // 중급 공격 배율
  tier3_hp: { value: 2, min: 0.5, max: 8, step: 0.05 },          // 고급 체력 배율
  tier3_atk: { value: 1.3, min: 0.5, max: 4, step: 0.05 },       // 고급 공격 배율
  tier3_lv: { value: 3, min: 0, max: 20, step: 1 },              // 고급 보스 레벨 = 내 레벨 + 이만큼
  tier_fita_imugi: { value: 0.85, min: 0.3, max: 3, step: 0.05 }, // 중급·고급 공격을 보스마다 맞추는 배율. 이무기는 여러 번 맞기 쉬워 줄임
  tier_fit_imugi: { value: 0.75, min: 0.3, max: 3, step: 0.05 }, // 중급·고급 체력을 보스마다 맞추는 배율. 이무기: 물속에 숨는 동안이 길어 줄임 (tier-boss.js로 잼)
  tier_fit_sangun: { value: 1.15, min: 0.3, max: 3, step: 0.05 }, // 중급·고급 체력을 보스마다 맞추는 배율. 산군: 내내 때릴 수 있어 늘림 (tier-boss.js로 잼)
  tier_fit_yeoksin: { value: 1.3, min: 0.3, max: 3, step: 0.05 }, // 중급·고급 체력을 보스마다 맞추는 배율. 역신 (tier-boss.js로 잼)
  tier_fit_bulgae: { value: 0.9, min: 0.3, max: 3, step: 0.05 }, // 중급·고급 체력을 보스마다 맞추는 배율. 불개 (tier-boss.js로 잼)
  tier_fit_geumdwaeji: { value: 1.3, min: 0.3, max: 3, step: 0.05 }, // 중급·고급 체력을 보스마다 맞추는 배율. 금돼지 (tier-boss.js로 잼)
  tier_fit_geogu: { value: 0.85, min: 0.3, max: 3, step: 0.05 }, // 중급·고급 체력을 보스마다 맞추는 배율. 거구귀: 초급부터 길어 줄임 (tier-boss.js로 잼)
  tier_fit_geurimja: { value: 0.85, min: 0.3, max: 3, step: 0.05 }, // 중급·고급 체력을 보스마다 맞추는 배율. 그믐 그림자: 초급부터 길어 줄임 (tier-boss.js로 잼)
  tier_fit_dongbang: { value: 0.9, min: 0.3, max: 3, step: 0.05 }, // 중급·고급 체력을 보스마다 맞추는 배율. 동방삭: 초급부터 길어 줄임 (tier-boss.js로 잼)
  tier_hard_first: { value: 7, min: 0, max: 60, step: 1 },       // 고급의 새 공격이 처음 나오기까지, 초
  tier_hard_cd: { value: 15, min: 4, max: 90, step: 1 },         // 그다음 간격, 초
  tier_hard_mult: { value: 1.6, min: 0.2, max: 5, step: 0.1 },   // 새 공격의 피해 배율
  mat_boss_again: { value: 2, min: 0, max: 20, step: 1 },        // 다시 이기면 주는 보스 재료
  craft_mat: { value: 6, min: 0, max: 60, step: 1 },             // 푸른 장비 하나에 드는 요괴 재료 (종류 상관없이)
  craft_purple_mat: { value: 20, min: 0, max: 99, step: 1 },     // 보랏빛 장비 하나에 드는 같은 속성 재료
  set_mat: { value: 8, min: 0, max: 60, step: 1 },               // 세트 장비 하나에 드는 요괴 재료 (두 종류를 이만큼씩)
  set_boss: { value: 3, min: 0, max: 20, step: 1 },              // 세트 장비 하나에 드는 보스 재료
  set_shard: { value: 40, min: 0, max: 200, step: 1 },           // 세트 장비 하나에 드는 쇳조각
  set_gold: { value: 25000, min: 0, max: 200000, step: 500 },   // 세트 장비 하나에 드는 엽전. 모든 세트가 같고 레벨과 상관없다 (SET-GOLD-001)
  set_charm_wins: { value: 3, min: 1, max: 20, step: 1 },        // 세트 노리개 제작법을 얻는 승리 횟수
  set_fox2: { value: 0.03, min: 0, max: 0.3, step: 0.01 },       // 여우불 둘: 치명 +
  set_fox3: { value: 0.15, min: 0, max: 1, step: 0.01 },         // 여우불 셋: 구른 뒤 주는 피해 +
  set_fox3_t: { value: 2, min: 0, max: 10, step: 0.5 },          // 그 시간, 초
  set_bul2: { value: 0.08, min: 0, max: 0.5, step: 0.01 },       // 쇠껍질 둘: 방어 +
  set_bul3: { value: 0.1, min: 0, max: 0.5, step: 0.01 },        // 쇠껍질 셋: 받는 피해 −
  set_imu2: { value: 0.06, min: 0, max: 0.5, step: 0.01 },       // 용비늘 둘: 체력 +
  set_imu3: { value: 0.1, min: 0, max: 0.5, step: 0.01 },        // 용비늘 셋: X·C 대기 −
  set_san2: { value: 0.04, min: 0, max: 0.5, step: 0.01 },       // 흰 범 둘: 공격 +
  set_san3: { value: 0.15, min: 0, max: 1, step: 0.01 },         // 흰 범 셋: 체력이 절반 아래인 적에게 주는 피해 +
  set_bulgae2: { value: 0.06, min: 0, max: 0.5, step: 0.01 },    // 해 삼킨 개 둘: 약점을 찌를 때 주는 피해 +
  set_bulgae3: { value: 0.15, min: 0, max: 1, step: 0.01 },      // 해 삼킨 개 셋: 멈춘 적에게 주는 피해 +
  set_goldpig2: { value: 0.05, min: 0, max: 0.5, step: 0.01 },   // 황금 둘: 받는 피해 −
  set_geogu2: { value: 0.06, min: 0, max: 0.5, step: 0.01 },     // 큰 입 둘: X·C 기술 대기 −
  set_geogu3: { value: 0.1, min: 0, max: 1, step: 0.01 },        // 큰 입 셋: 보스에게 주는 피해 +
  set_shadow2: { value: 0.12, min: 0, max: 0.5, step: 0.01 },    // 그림자 둘: 구른 뒤 받는 피해 −
  set_shadow2_t: { value: 2, min: 0, max: 10, step: 0.5 },       // 그 시간, 초
  set_shadow3: { value: 0.1, min: 0, max: 1, step: 0.01 },       // 그림자 셋: 체력이 절반 넘은 적에게 주는 피해 +
  set_goldpig3: { value: 0.1, min: 0, max: 1, step: 0.01 },      // 황금 셋: 내 체력이 절반 넘게 있으면 주는 피해 +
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
  job1_lv: { value: 10, min: 1, max: 100, step: 1 },            // 1차 전직 레벨 (구미호도 물리쳐야 함)
  job2_lv: { value: 25, min: 1, max: 100, step: 1 },            // 2차 전직 레벨 (이무기도 물리쳐야 함)
  job3_lv: { value: 50, min: 1, max: 100, step: 1 },            // 3차 전직 레벨 (산군도 물리쳐야 함)
  job_hp: { value: 0.09, min: 0, max: 0.3, step: 0.01 },        // 전직 한 번마다 최대 체력 +
  job_atk: { value: 0.06, min: 0, max: 0.3, step: 0.01 },       // 전직 한 번마다 공격 +
  sword_mult: { value: 0.25, min: 0, max: 1, step: 0.05 },      // 칼 계열: 전직 한 번마다 칼날 피해 +
  sword_reach: { value: 8, min: 0, max: 30, step: 2 },          // 칼 계열: 전직 한 번마다 칼날 닿는 거리 +
  talis_mult: { value: 0.3, min: 0, max: 1, step: 0.05 },       // 부적 계열: 전직 한 번마다 불꽃·물결부 피해 +
  talis_cd: { value: 0.1, min: 0, max: 0.25, step: 0.01 },      // 부적 계열: 전직 한 번마다 불꽃·물결부 대기 −
  spirit_ally: { value: 0.2, min: 0, max: 1, step: 0.05 },      // 요괴 계열: 전직 한 번마다 동료 공격·체력 +
  spirit_cd: { value: 0.15, min: 0, max: 0.3, step: 0.01 },     // 요괴 계열: 전직 한 번마다 동료기(S) 대기 −
  spirit_seal: { value: 0.05, min: 0, max: 0.2, step: 0.01 },   // 요괴 계열: 전직 한 번마다 봉인 확률 +
  // 전직 전과 칼·요괴의 길의 X·C (부적의 길은 위의 fire_·wave_ 값)
  hard_range: { value: 120, min: 60, max: 240, step: 5 },       // 전직 전 X 힘껏 베기가 닿는 거리, 픽셀
  push_range: { value: 110, min: 60, max: 240, step: 5 },       // 전직 전 C 밀어 베기가 닿는 거리, 픽셀
  lunge: { value: 40, min: 0, max: 120, step: 5 },              // 힘껏 베기·불칼: 멀면 이만큼 내디디며 벤다, 픽셀
  fblade_cd: { value: 3.5, min: 1, max: 12, step: 0.25 },       // 칼의 길 X 불칼 재사용, 초
  fblade_mult: { value: 2.2, min: 0.5, max: 5, step: 0.1 },     // 불칼 피해 배율
  fblade_range: { value: 120, min: 60, max: 260, step: 5 },     // 불칼이 닿는 거리 (앞쪽 넓게), 픽셀. 단계마다 sword_reach가 더해진다
  wblade_cd: { value: 5.5, min: 1, max: 15, step: 0.25 },       // 칼의 길 C 물결 베기 재사용, 초
  wblade_mult: { value: 1.6, min: 0.5, max: 5, step: 0.1 },     // 물결 베기 피해 배율
  wblade_range: { value: 130, min: 60, max: 260, step: 5 },     // 물결 베기가 닿는 거리 (둘레 모두), 픽셀
  blade_grow: { value: 0.15, min: 0, max: 1, step: 0.05 },      // 불칼·물결 베기: 2차부터 단계마다 피해 +
  wisp_cd: { value: 7, min: 2, max: 20, step: 0.5 },            // 요괴의 길 X 도깨비불 부르기 재사용, 초
  wisp_life: { value: 6, min: 1, max: 15, step: 0.5 },          // 부른 도깨비불이 남는 시간, 초
  wisp_gap: { value: 1, min: 0.3, max: 4, step: 0.1 },          // 부른 도깨비불의 공격 간격, 초
  wisp_mult: { value: 1, min: 0.1, max: 4, step: 0.05 },        // 부른 도깨비불의 한 번 피해 (내 공격의 몇 배)
  wisp_r: { value: 60, min: 20, max: 160, step: 5 },            // 부른 도깨비불의 불이 번지는 범위, 픽셀
  ghost_cd: { value: 11, min: 2, max: 30, step: 0.5 },          // 요괴의 길 C 물귀신 부르기 재사용, 초
  ghost_life: { value: 6, min: 1, max: 15, step: 0.5 },         // 부른 물귀신이 남는 시간, 초
  ghost_gap: { value: 1.5, min: 0.3, max: 4, step: 0.1 },       // 부른 물귀신의 공격 간격, 초
  ghost_mult: { value: 1.1, min: 0.1, max: 4, step: 0.05 },     // 부른 물귀신의 한 번 피해 (내 공격의 몇 배)
  ghost_r: { value: 100, min: 20, max: 200, step: 5 },          // 부른 물귀신이 휩쓰는 범위, 픽셀
  call_grow: { value: 0.3, min: 0, max: 1, step: 0.05 },        // 부른 요괴: 2차부터 단계마다 피해 +
  call_strip: { value: 0.4, min: 0.1, max: 1, step: 0.05 },     // 부른 도깨비불이 불가사리 쇠 껍질을 깎는 정도 (불꽃부 한 번의 몇 배)
  call_speed: { value: 240, min: 60, max: 500, step: 10 },      // 부른 요괴가 움직이는 속도, 픽셀/초
  art_mult: { value: 2.4, min: 1, max: 8, step: 0.1 },          // 비기(D) 피해 배율 (단계가 오를수록 더 커짐)
  art_step: { value: 0.8, min: 0, max: 3, step: 0.1 },          // 비기 단계(1차→2차→3차)마다 배율 +
  art_cd: { value: 9, min: 2, max: 30, step: 0.5 },             // 비기 재사용, 초
  art_heal: { value: 0.3, min: 0, max: 1, step: 0.05 },         // 요괴 계열 비기: 동료 회복 비율 (단계마다 +0.15)
  art_buff: { value: 8, min: 1, max: 20, step: 1 },             // 요괴 계열 3차 비기: 동료 공격 1.5배가 이어지는 시간, 초
  unite_hit: { value: 4, min: 0, max: 20, step: 1 },            // 합동 게이지: 내가 한 번 맞힐 때마다
  unite_ally: { value: 1.5, min: 0, max: 10, step: 0.5 },       // 합동 게이지: 동료가 한 번 맞힐 때마다
  unite_kill: { value: 6, min: 0, max: 30, step: 1 },           // 합동 게이지: 요괴를 쓰러뜨릴 때마다
  unite_mult: { value: 3, min: 1, max: 10, step: 0.5 },         // 합동기 피해 배율 (나와 동료 공격을 더한 값에 곱함)
  unite_r: { value: 240, min: 100, max: 500, step: 10 },        // 합동기 범위, 픽셀
  boon1_lv: { value: 15, min: 1, max: 100, step: 1 },           // 1차 전직 뒤 작은 보상 하나: 비기를 다시 쓰는 시간이 줄어든다 (LEVEL-BOON-001)
  boon1_cd: { value: 1, min: 0, max: 5, step: 0.5 },            // 그때 줄어드는 시간, 초
  boon2_lv: { value: 20, min: 1, max: 100, step: 1 },           // 작은 보상 둘: X·C 기술 피해가 는다 (부른 요괴도)
  boon2_mult: { value: 0.1, min: 0, max: 1, step: 0.05 },       // 그때 느는 비율
  boon3_lv: { value: 23, min: 1, max: 100, step: 1 },           // 작은 보상 셋: 합동 게이지가 빨리 찬다
  boon3_gain: { value: 0.1, min: 0, max: 1, step: 0.05 },       // 그때 느는 비율
  boon4_lv: { value: 35, min: 1, max: 100, step: 1 },           // 바람섬의 작은 보상 하나: X·C 기술 피해가 더 는다 (ISLE-DEV-001)
  boon4_mult: { value: 0.1, min: 0, max: 1, step: 0.05 },       // 그때 더 느는 비율
  boon5_lv: { value: 42, min: 1, max: 100, step: 1 },           // 바람섬의 작은 보상 둘: 합동 게이지가 더 빨리 찬다
  boon5_gain: { value: 0.1, min: 0, max: 1, step: 0.05 },       // 그때 더 느는 비율
  tal_max: { value: 5, min: 1, max: 10, step: 1 },              // 재주 하나를 올릴 수 있는 횟수
  tal_deep_max: { value: 10, min: 5, max: 15, step: 1 },        // 깊은 재주: 3차 전직 뒤 모두의 재주를 올릴 수 있는 횟수 (TREE-002)
  tal_deep: { value: 0.5, min: 0, max: 1, step: 0.1 },          // 깊은 재주: tal_max를 넘긴 점수는 한 점의 효과가 이만큼
  tal_reset_gold: { value: 20, min: 0, max: 200, step: 5 },     // 다시 찍기 값: 레벨 × 이만큼 엽전 (첫 번은 무료, TREE-001)
  stance_t: { value: 2, min: 0.5, max: 10, step: 0.5 },         // 굳은 자세: 칼을 맞힌 뒤 이어지는 시간, 초
  stride_t: { value: 1, min: 0.5, max: 10, step: 0.5 },         // 부적 걸음: 던진 뒤 이어지는 시간, 초
  perk_ember: { value: 0.2, min: 0, max: 1, step: 0.05 },       // 남는 불씨: 불칼 피해의 이만큼을 나눠서 더 준다
  perk_ember_n: { value: 3, min: 1, max: 10, step: 1 },         // 1초마다 한 번씩, 모두 몇 번
  perk_shield: { value: 0.2, min: 0, max: 0.8, step: 0.05 },    // 물결 방패: 받는 피해가 줄어드는 비율
  perk_shield_t: { value: 1.5, min: 0.5, max: 10, step: 0.5 },  // 그 시간, 초
  perk_twin: { value: 0.3, min: 0, max: 1, step: 0.05 },        // 두 번 도는 회오리: 둘째 회오리의 힘
  perk_pull_r: { value: 80, min: 0, max: 300, step: 10 },       // 끌어당기는 회오리: 베는 범위보다 이만큼 멀리서도 끌어온다
  perk_spark: { value: 0.3, min: 0, max: 1, step: 0.05 },       // 튀는 불꽃: 튄 불꽃의 힘
  perk_spark_r: { value: 180, min: 50, max: 500, step: 10 },    // 튀는 거리, 픽셀
  perk_wet: { value: 0.4, min: 0, max: 0.9, step: 0.05 },       // 젖은 부적: 걸음이 느려지는 비율
  perk_wet_t: { value: 2, min: 0.5, max: 10, step: 0.5 },       // 그 시간, 초
  perk_echo: { value: 0.4, min: 0, max: 1, step: 0.05 },        // 되돌이 벼락: 둘째 벼락의 힘
  perk_again: { value: 0.35, min: 0.1, max: 2, step: 0.05 },    // 둘째 회오리와 둘째 벼락이 나오기까지, 초
  perk_ward: { value: 0.25, min: 0, max: 0.8, step: 0.05 },     // 부적 결계: 받는 피해가 줄어드는 비율
  perk_ward_t: { value: 2, min: 0.5, max: 10, step: 0.5 },      // 그 시간, 초
  perk_blast: { value: 1.5, min: 0, max: 5, step: 0.1 },        // 터지는 도깨비불: 도깨비불 한 번 쏘기의 몇 배
  perk_blast_r: { value: 120, min: 50, max: 300, step: 10 },    // 터지는 범위, 픽셀
  perk_shade: { value: 0.15, min: 0, max: 0.8, step: 0.05 },    // 물귀신 그늘: 받는 피해가 줄어드는 비율
  perk_shade_r: { value: 200, min: 50, max: 500, step: 10 },    // 곁으로 치는 거리, 픽셀
  perk_repay: { value: 0.25, min: 0, max: 1, step: 0.05 },      // 되갚는 넋: 일어난 동료 공격이 느는 비율
  perk_repay_t: { value: 5, min: 1, max: 20, step: 1 },         // 그 시간, 초
  perk_share: { value: 0.1, min: 0, max: 1, step: 0.05 },       // 나누는 넋: 내가 채우는 체력 비율
  perk_finish: { value: 0.8, min: 0, max: 3, step: 0.1 },       // 마무리 천검: 체력이 적은 요괴에게 더하는 천검 피해 비율 (TREE-002)
  perk_finish_hp: { value: 0.4, min: 0, max: 1, step: 0.05 },   // 체력이 이 비율 아래면 적은 것으로 친다
  perk_dusk: { value: 0.25, min: 0, max: 0.8, step: 0.05 },     // 천검의 그늘: 받는 피해가 줄어드는 비율
  perk_dusk_t: { value: 3, min: 0.5, max: 10, step: 0.5 },      // 그 시간, 초
  perk_mark: { value: 0.1, min: 0, max: 1, step: 0.05 },        // 구천 표식: 표식이 붙은 요괴가 X·C에 더 다치는 비율
  perk_mark_t: { value: 5, min: 1, max: 20, step: 1 },          // 그 시간, 초
  perk_knot: { value: 0.1, min: 0, max: 0.8, step: 0.05 },      // 긴 매듭: 벼락 뒤 나와 동료가 받는 피해가 줄어드는 비율
  perk_knot_t: { value: 4, min: 0.5, max: 20, step: 0.5 },      // 그 시간, 초
  perk_knot_stun: { value: 1, min: 0, max: 5, step: 0.1 },      // 긴 매듭: 벼락이 묶는 시간이 느는 만큼, 초
  perk_zeal: { value: 0.3, min: 0, max: 2, step: 0.05 },        // 신명: 만신굿 동안 부른 요괴 피해가 느는 비율
  perk_fence: { value: 0.2, min: 0, max: 0.8, step: 0.05 },     // 큰 울타리: 만신굿 동안 나와 동료가 받는 피해가 줄어드는 비율

  // ---- 불가사리 (두 번째 보스) ----
  bul_hp: { value: 24000, min: 500, max: 60000, step: 100 },
  bul_atk: { value: 30, min: 5, max: 90, step: 1 },
  bul_armor: { value: 100, min: 10, max: 400, step: 10 },       // 쇠 껍질. 불 공격이 깎고, 다 깎이면 녹아내린다
  bul_fire_strip: { value: 14, min: 1, max: 60, step: 1 },      // 불 공격 한 번이 깎는 쇠 껍질
  bul_armor_mult: { value: 0.25, min: 0.05, max: 1, step: 0.05 },// 쇠 껍질이 남아 있을 때 불 아닌 공격의 피해 배율
  bul_melt_time: { value: 5, min: 2, max: 20, step: 0.5 },      // 녹아내린 채로 있는 시간, 초
  bul_melt_mult: { value: 1.5, min: 1, max: 3, step: 0.1 },     // 녹아내렸을 때 받는 피해 배율
  bul_eat_time: { value: 2.5, min: 0.5, max: 6, step: 0.25 },   // 쇠더미를 삼켜 껍질을 되찾는 데 걸리는 시간, 초
  bul_charge_cd: { value: 6.5, min: 2, max: 15, step: 0.25 },   // 돌진 간격, 초
  bul_charge_n: { value: 2, min: 1, max: 5, step: 1 },          // 3단계에서 돌진을 잇달아 하는 횟수
  bul_spray_cd: { value: 4.2, min: 1.5, max: 12, step: 0.1 },   // 쇳조각 뿌리기 간격, 초
  bul_pool_cd: { value: 7.5, min: 3, max: 20, step: 0.25 },     // 쇳물 웅덩이 간격, 초 (2단계부터)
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
// 진화한 이름과 필살기: 동료가 evolve_lv에 닿으면 이름이 바뀌고 몸에 기운이 돈다. 필살기는 S로 파티 모두가 함께 쓴다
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
  { title: '외다리 성터굴', kinds: ['dokgak', 'jangsan', 'club'], boss: 'dokgak' },
  { title: '가뭄 든 용굴', kinds: ['gangcheol', 'yeongno', 'wisp'], boss: 'gangcheol' },
] };
window.STARTERS = ['wisp', 'water', 'jang'];

// 들판의 무리: [영역, 우두머리 or null, 졸개 목록, 레벨, 타일 x, 타일 y]
window.PACKS = [ // 용소 계곡과 설령은 장승골(8~14)을 다녀온 뒤의 레벨이다 (JEOJAT-PACE-001)
  ['들판', null, ['wisp'], 1, 35, 20],
  ['들판', null, ['wisp', 'wisp'], 1, 25, 19],
  ['들판', null, ['wisp'], 1, 40, 19],
  ['들판', null, ['toad'], 2, 46, 19],
  ['들판', 'club', ['wisp', 'wisp'], 3, 28, 16],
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
  ['고갯길', null, ['jang'], 4, -10, 32],
  ['고갯길', null, ['jang', 'wisp'], 4, 4, 19],
  ['고갯길', 'jang', ['club', 'jang'], 5, 9, 15],
  ['고갯길', null, ['jang', 'club'], 4, 16, 18],
  ['고갯길', null, ['club', 'club'], 5, -6, 40],
  ['고갯길', null, ['jang', 'wisp'], 5, -8, 22],
  ['고갯길', 'club', ['jang', 'jang'], 6, -5, 5],
  ['고갯길', null, ['jang', 'club'], 5, 4, -5],
  ['고갯길', null, ['jang'], 6, 14, -8],
  ['대숲', null, ['jangsan'], 6, 16, 63],
  ['대숲', null, ['eoduk', 'eoduk'], 6, 19, 58],
  ['대숲', null, ['jangsan', 'eoduk'], 7, 46, 58],
  ['대숲', 'jangsan', ['eoduk', 'jangsan'], 8, 54, 50],
  ['대숲', null, ['eoduk', 'jangsan'], 7, 7, 60],
  ['대숲', null, ['eoduk', 'jangsan'], 7, -6, 52],
  ['대숲', null, ['jangsan', 'eoduk'], 7, 4, 74],
  ['대숲', 'eoduk', ['jangsan', 'eoduk'], 9, 22, 76],
  ['대숲', null, ['eoduk'], 8, 40, 76],
  ['대숲', null, ['jangsan', 'jangsan'], 8, 56, 72],
  ['용소 계곡', null, ['yeongno', 'dueok'], 13, 68, 35],
  ['용소 계곡', null, ['dueok'], 13, 74, 43],
  ['용소 계곡', null, ['yeongno', 'yeongno'], 14, 82, 36],
  ['용소 계곡', null, ['dueok', 'yeongno'], 14, 68, 50],
  ['용소 계곡', 'dueok', ['yeongno', 'dueok'], 15, 82, 56],
  ['용소 계곡', null, ['dueok', 'water'], 14, 70, 61],
  ['용소 계곡', null, ['yeongno', 'water'], 15, 82, 68],
  ['용소 계곡', null, ['dueok', 'yeongno'], 15, 70, 72],
  ['용소 계곡', 'yeongno', ['dueok', 'water'], 16, 73, 85],
  ['용소 계곡', null, ['yeongno', 'dueok'], 16, 83, 86],
  ['용소 계곡', null, ['dueok', 'yeongno'], 15, 81, 44],
  ['설령', null, ['changgwi'], 15, 90, 32],
  ['설령', null, ['sammokgu'], 15, 103, 34],
  ['설령', null, ['changgwi', 'changgwi'], 16, 104, 46],
  ['설령', null, ['sammokgu', 'changgwi'], 16, 88, 50],
  ['설령', 'sammokgu', ['changgwi', 'sammokgu'], 17, 100, 61],
  ['설령', null, ['sammokgu', 'sammokgu'], 16, 108, 25],
  ['설령', null, ['changgwi', 'sammokgu'], 17, 116, 10],
  ['설령', null, ['changgwi'], 17, 126, 32],
  ['설령', 'changgwi', ['sammokgu', 'changgwi'], 18, 114, 58],
  ['설령', null, ['sammokgu'], 17, 96, 76],
  ['설령', null, ['changgwi', 'sammokgu'], 18, 112, 86],
  // 넓힌 땅의 새 요괴: 독각귀는 대숲 남쪽 옛 성터 둘레, 강철이는 용소 계곡 남쪽
  ['대숲', 'dokgak', ['dokgak'], 10, -4, 74], ['대숲', null, ['dokgak', 'dokgak'], 9, 4, 80], ['대숲', null, ['dokgak', 'dokgak'], 9, -9, 82], ['대숲', null, ['dokgak', 'dokgak'], 10, 8, 88], ['대숲', null, ['dokgak', 'dokgak'], 10, 2, 70],
  ['용소 계곡', 'gangcheol', ['gangcheol'], 17, 77, 76], ['용소 계곡', null, ['gangcheol', 'gangcheol'], 16, 66, 64], ['용소 계곡', null, ['gangcheol', 'gangcheol'], 16, 81, 82], ['용소 계곡', null, ['gangcheol', 'gangcheol'], 17, 69, 84], ['용소 계곡', null, ['gangcheol', 'gangcheol'], 16, 68, 68],
  // 넓은 대숲·설령이 한산하지 않게 다섯 무리씩 더
  ['대숲', null, ['jangsan', 'eoduk'], 8, -8, 66], ['대숲', null, ['eoduk', 'jangsan'], 9, -6, 87], ['대숲', null, ['jangsan', 'eoduk'], 8, 28, 72], ['대숲', null, ['eoduk', 'jangsan'], 9, 52, 87], ['대숲', null, ['jangsan', 'eoduk'], 8, 60, 60],
  ['설령', null, ['changgwi', 'sammokgu'], 17, 127, 50], ['설령', null, ['sammokgu', 'changgwi'], 18, 126, 70], ['설령', null, ['changgwi', 'sammokgu'], 17, 106, 72], ['설령', null, ['sammokgu', 'changgwi'], 16, 90, 66], ['설령', null, ['changgwi', 'sammokgu'], 17, 127, 6],
];

// 현상수배: 게시판에 차례로 붙는다. 한 바퀴 돌면 더 센 놈으로 다시. [이름 붙은 강한 요괴, 영역, 타일 위치, 최소 레벨]
window.BOUNTIES = [
  { kind: 'wisp', name: '푸른 도깨비불 대장', zone: '들판', at: [36, 16], lv: 3 },
  { kind: 'toad', name: '천 년 묵은 두꺼비', zone: '연못가', at: [56, 26], lv: 4 },
  { kind: 'jang', name: '외눈박이 장승', zone: '고갯길', at: [-6, 28], lv: 5 },
  { kind: 'club', name: '쇠방망이 도깨비', zone: '들판', at: [42, 16], lv: 5 },
  { kind: 'water', name: '연못 바닥 물귀신', zone: '연못가', at: [58, 37], lv: 6 },
  { kind: 'eoduk', name: '그믐밤 어둑시니', zone: '대숲', at: [2, 58], lv: 7 },
  { kind: 'jangsan', name: '흰 그림자 장산범', zone: '대숲', at: [56, 64], lv: 8 },
  { kind: 'yeongno', name: '붉은 부리 영노', zone: '용소 계곡', at: [80, 40], lv: 10 },
  { kind: 'dueok', name: '바위 같은 두억시니', zone: '용소 계곡', at: [74, 58], lv: 11 },
  { kind: 'changgwi', name: '이름을 부르는 창귀', zone: '설령', at: [95, 45], lv: 14 },
  { kind: 'sammokgu', name: '세 눈이 타는 삼목구', zone: '설령', at: [106, 56], lv: 15 },
  { kind: 'dokgak', name: '성터의 독각귀', zone: '대숲', at: [0, 77], lv: 11 },
  { kind: 'gangcheol', name: '가뭄 든 강철이', zone: '용소 계곡', at: [74, 79], lv: 14 },
];

// 네 마을의 수배: 그 마을에서 처음 나오는 요괴 셋씩. 주간 도전과 끝없는 굴도 가 본 마을의 요괴를 여기서 읽는다
window.REGION_BOUNTIES = {
  jangseung: [
    { kind: 'inmyeon', name: '울음 많은 인면조', zone: '장승 고개', at: [107, 55], lv: 10 },
    { kind: 'geuseun', name: '해를 가린 그슨대', zone: '솔숲', at: [46, 26], lv: 11 },
    { kind: 'samjok', name: '숯불 문 삼족구', zone: '숯가마 골', at: [48, 88], lv: 12 },
    { kind: 'dongja', name: '백 년 묵은 동자삼', zone: '솔숲', at: [28, 25], lv: 11 },
    { kind: 'duduri', name: '가마 두드리는 두두리', zone: '숯가마 골', at: [36, 84], lv: 12 },
  ],
  sogeum: [
    { kind: 'datbal', name: '소금밭 닷발 괴조', zone: '염전', at: [31, 9], lv: 18 },
    { kind: 'jangja', name: '뻘 속의 큰 장자마리', zone: '갯벌', at: [30, 72], lv: 20 },
    { kind: 'ineo', name: '배를 부르는 인어', zone: '갯바위', at: [80, 71], lv: 21 },
    { kind: 'sondol', name: '섣달 스무날 손돌바람', zone: '갯바위', at: [98, 82], lv: 21 },
    { kind: 'singiru', name: '없는 섬 보이는 신기루 조개', zone: '솔밭 모래', at: [102, 6], lv: 20 },
  ],
  seolpi: [
    { kind: 'yagwang', name: '짚신 백 켤레 야광귀', zone: '황태 덕장', at: [54, 80], lv: 20 },
    { kind: 'dalgyal', name: '얼굴 없는 달걀귀', zone: '얼음 호수', at: [104, 64], lv: 21 },
    { kind: 'palcheok', name: '눈보라 속 팔척귀', zone: '눈보라 봉우리', at: [30, 41], lv: 23 },
    { kind: 'yonggari', name: '못 바닥을 가는 용갈이', zone: '얼음 호수', at: [104, 64], lv: 22 },
    { kind: 'maegu', name: '구슬 천 번 던진 매구', zone: '온천 골', at: [69, 26], lv: 22 },
  ],
  dokjang: [
    { kind: 'dungap', name: '장터 돌던 둔갑쥐', zone: '안개 벌', at: [26, 52], lv: 25 },
    { kind: 'mongdal', name: '혼례 못 치른 몽달귀', zone: '버려진 절', at: [34, 30], lv: 27 },
    { kind: 'geolgwi', name: '솥째 삼킨 걸귀', zone: '황금 굴', at: [91, 36], lv: 28 },
    { kind: 'songaksi', name: '홍실 감는 손각시', zone: '버려진 절', at: [41, 32], lv: 28 },
    { kind: 'bitjaru', name: '장터 쓸던 빗자루 도깨비', zone: '메밀밭', at: [98, 64], lv: 26 },
  ],
  baram: [
    { kind: 'oenun', name: '전복 터는 외눈배기', zone: '검은 바당', at: [40, 70], lv: 32 },
    { kind: 'geuseunsae', name: '비옷 열 벌 그슨새', zone: '억새 오름', at: [34, 30], lv: 35 },
    { kind: 'dochaebi', name: '섬을 떠돌던 도채비', zone: '곶자왈', at: [104, 36], lv: 39 },
    { kind: 'saette', name: '밭을 덮은 새 떼', zone: '돌담밭', at: [112, 67], lv: 37 },
    { kind: 'samdu', name: '무덤 파는 삼두구미', zone: '곶자왈', at: [101, 28], lv: 40 },
  ],
  hwangcheon: [ // 우물골처럼 꺼지지 않는 불씨와 달 뜬 우물물을 더 준다
    { kind: 'gaekgwi', name: '백 년째 기다리는 객귀', zone: '갈대 여울', at: [130, 88], lv: 91 },
    { kind: 'kkamagwi', name: '이름을 삼킨 까마귀', zone: '서천꽃밭', at: [18, 12], lv: 94 },
    { kind: 'nachal', name: '문을 잃은 우두나찰', zone: '검은 벌', at: [60, 22], lv: 97 },
  ],
  gureum: [ // 우물골처럼 꺼지지 않는 불씨와 달 뜬 우물물을 더 준다
    { kind: 'mangtae', name: '아이 셋 업은 망태 영감', zone: '돌계단 비탈', at: [34, 38], lv: 73 },
    { kind: 'sanmae', name: '길 바꿔 놓는 산매', zone: '구름바다', at: [72, 20], lv: 76 },
    { kind: 'sammae', name: '부적에서 나온 삼두매', zone: '솔바위 벼랑', at: [124, 84], lv: 80 },
  ],
  palace: [ // 우물골 수배는 한 건마다 꺼지지 않는 불씨 하나, 한 바퀴마다 달 뜬 우물물 하나를 더 준다
    { kind: 'mulgoe', name: '숙직청 덮친 물괴', zone: '무너진 궐문', at: [36, 27], lv: 53 },
    { kind: 'eocheo', name: '줄을 버린 어처구니', zone: '빈 전각', at: [76, 74], lv: 57 },
    { kind: 'myodusa', name: '연기 자욱한 묘두사', zone: '바위 뜰', at: [118, 87], lv: 60 },
  ],
  jangseungN: [
    { kind: 'geuseun', name: '달을 삼킨 그슨대', zone: '솔숲', at: [34, 20], lv: 44 },
    { kind: 'samjok', name: '당산 불 노리는 삼족구', zone: '숯가마 골', at: [26, 75], lv: 45 },
    { kind: 'inmyeon', name: '등불에 미친 인면조', zone: '장승 고개', at: [107, 55], lv: 46 },
  ],
  sogeumN: [
    { kind: 'jangja', name: '등대 흉내 장자마리', zone: '갯벌', at: [30, 72], lv: 48 },
    { kind: 'datbal', name: '갓 꿰어 간 닷발 괴조', zone: '염전', at: [31, 9], lv: 49 },
    { kind: 'ineo', name: '그믐에 우는 인어', zone: '갯바위', at: [80, 71], lv: 50 },
  ],
  seolpiN: [ // 우물골처럼 꺼지지 않는 불씨와 달 뜬 우물물을 더 준다
    { kind: 'yagwang', name: '등 구멍 다 센 야광귀', zone: '황태 덕장', at: [54, 80], lv: 63 },
    { kind: 'dalgyal', name: '그믐에 셋으로 보인 달걀귀', zone: '얼음 호수', at: [104, 64], lv: 65 },
    { kind: 'palcheok', name: '봉우리보다 긴 팔척귀', zone: '눈보라 봉우리', at: [30, 41], lv: 66 },
  ],
  jeojatN: [ // 우물골처럼 꺼지지 않는 불씨와 달 뜬 우물물을 더 준다
    { kind: 'jangsan', name: '제 이름을 부르는 장산범', zone: '대숲', at: [46, 58], lv: 85 },
    { kind: 'gangcheol', name: '재만 남은 강철이', zone: '용소 계곡', at: [82, 68], lv: 87 },
    { kind: 'changgwi', name: '그림자 없는 창귀', zone: '설령', at: [112, 86], lv: 88 },
  ],
  dokjangN: [
    { kind: 'dungap', name: '당산 등 흉내 낸 둔갑쥐', zone: '안개 벌', at: [26, 52], lv: 67 },
    { kind: 'mongdal', name: '밤마다 장가드는 몽달귀', zone: '버려진 절', at: [34, 30], lv: 69 },
    { kind: 'geolgwi', name: '등불 백 개 먹은 걸귀', zone: '황금 굴', at: [91, 36], lv: 70 },
  ],
};
window.DEX_LANTERNS = [[27, 38.4], [31, 38.4], [39, 38.4], [43, 38.4]]; // 도감을 다 모으면 청사초롱이 걸리는 자리 (칸)

// 저장을 순번으로만 적던 때(iteration 22까지)의 퀘스트 순서. 예전 저장을 id로 옮길 때만 쓴다. 고치지 말 것
window.OLD_QUEST_IDS = ['wisp1', 'field9', 'herb', 'club', 'jang', 'fox', 'jangsan1', 'bamboo12', 'bul', 'yeongno1', 'valley12', 'imugi', 'changgwi1', 'snow12', 'sangun', 'dokgak1', 'gangcheol'];
// 퀘스트 게시판: 하나 끝내면 다음이 붙는다. 저장은 id로 기억하니 사이에 끼워 넣어도 되지만, 있는 id는 바꾸지 말 것.
window.QUESTS = [
  { id: 'wisp1', title: '들판의 도깨비불', text: '도깨비불 한 마리를 봉인해 오세요', kind: 'seal', target: 'wisp', n: 1, at: [35, 20], xp: 30, gold: 20, seals: 3 },
  { id: 'field9', title: '들판 정리', text: '들판의 요괴를 9마리 물리치세요', kind: 'kill', zone: '들판', n: 9, at: [32, 19], xp: 60, gold: 30, gear: 1 },
  { id: 'herb', title: '연못가 약초', text: '연못가에서 반짝이는 약초 4개를 모으세요', kind: 'herb', n: 4, at: [55, 30], xp: 70, gold: 30, potions: 3 },
  { id: 'club', title: '몽둥이 도깨비 우두머리', text: '들판 안쪽 몽둥이 도깨비 우두머리를 물리치세요', kind: 'boss', target: 'club', n: 1, at: [28, 16], xp: 110, gold: 50, gear: 2 },
  { id: 'waterboss', title: '물귀신이 끄는 밤', text: '사람을 끌어당기는 연못가 물귀신 우두머리 물리치기', kind: 'boss', target: 'water', n: 1, at: [57, 18], xp: 150, gold: 60, potions: 2 },
  { id: 'pass10', title: '막힌 고갯길', text: '장꾼들이 넘도록 고갯길의 요괴 10마리 물리치기', kind: 'kill', zone: '고갯길', n: 10, at: [4, 19], xp: 170, gold: 70, seals: 3 },
  { id: 'jang', title: '고갯길의 장승', lv: 6, text: '고갯길 장승 귀신 우두머리를 물리치면 법당 봉인이 풀립니다', kind: 'boss', target: 'jang', n: 1, at: [9, 15], xp: 160, gold: 80, unlock: true },
  { id: 'fox', title: '구미호 레이드', text: '봇 파티와 법당의 구미호를 물리치세요 (레벨 6 권장)', kind: 'raid', n: 1, at: [32, 7], xp: 0, gold: 0 },
  { id: 'jangsan1', title: '대숲의 장산범', text: '마을 남쪽 대숲에서 장산범 한 마리를 봉인하세요', kind: 'seal', target: 'jangsan', n: 1, at: [16, 63], xp: 220, gold: 80, seals: 3 },
  { id: 'bamboo12', title: '어둑시니 쫓기', text: '대숲의 요괴를 12마리 물리치세요', kind: 'kill', zone: '대숲', n: 12, at: [19, 56], xp: 260, gold: 90, gear: 2 },
  { id: 'jangsanboss', title: '목소리를 훔친 범', text: '사람 목소리를 흉내 내는 장산범 우두머리 물리치기', kind: 'boss', target: 'jangsan', n: 1, at: [54, 50], xp: 280, gold: 100, potions: 2 },
  { id: 'eodukboss', title: '그림자가 자라는 숲', text: '대숲 남쪽에서 커져 가는 어둑시니 우두머리 물리치기', kind: 'boss', target: 'eoduk', n: 1, at: [22, 76], xp: 300, gold: 110, gear: 2 },
  { id: 'bul', title: '불가사리 토벌', text: '쇠부리터의 불가사리를 물리치세요 (훈장 어른의 이야기를 따라가면 금줄이 풀려요 · 레벨 10에 1차 전직을 해야 열려요)', kind: 'raid2', n: 1, at: [32, 58], xp: 0, gold: 0 },
  { id: 'jangseung', title: '장승골의 부름', text: '고갯길 북쪽 길 너머 장승골을 도와 괴오공을 물리치세요 (장승골 게시판과 장승장이의 이야기를 따라가면 돼요)', kind: 'raid', boss: 'ogong', n: 1, at: [-2, -8], xp: 0, gold: 0 },
  { id: 'yeongno1', title: '용소 계곡의 영노', text: '연못가 동쪽 길 너머 용소 계곡에서 영노 한 마리를 봉인하세요', kind: 'seal', target: 'yeongno', n: 1, at: [68, 35], xp: 320, gold: 110, seals: 3 },
  { id: 'valley12', title: '두억시니 몰아내기', text: '용소 계곡의 요괴를 12마리 물리치세요', kind: 'kill', zone: '용소 계곡', n: 12, at: [74, 45], xp: 380, gold: 130, gear: 2 },
  { id: 'dueokboss', title: '다리를 부순 주먹', text: '용소 계곡 다리를 부순 두억시니 우두머리 물리치기', kind: 'boss', target: 'dueok', n: 1, at: [82, 56], xp: 400, gold: 140, potions: 2 },
  { id: 'yeongnoboss', title: '하늘을 태우는 부리', text: '용소 계곡 남쪽, 불을 뿜는 영노 우두머리 물리치기', kind: 'boss', target: 'yeongno', n: 1, at: [73, 85], xp: 420, gold: 150, gear: 2 },
  { id: 'imugi', title: '이무기 토벌', text: '용소의 이무기를 물리치세요 (훈장 어른의 이야기를 따라가면 금줄이 풀려요 · 나무 공격이 잘 들어요 · 레벨 15 권장)', kind: 'raid3', n: 1, at: [71.5, 24], xp: 0, gold: 0 },
  { id: 'changgwi1', title: '설령의 창귀', text: '용소 계곡 동쪽 길 너머 눈 덮인 설령에서 창귀 한 마리를 봉인하세요', kind: 'seal', target: 'changgwi', n: 1, at: [90, 32], xp: 460, gold: 150, seals: 3 },
  { id: 'snow12', title: '삼목구 몰아내기', text: '설령의 요괴를 12마리 물리치세요', kind: 'kill', zone: '설령', n: 12, at: [100, 45], xp: 520, gold: 170, gear: 2 },
  { id: 'sammokboss', title: '눈밭의 세 눈', text: '설령에서 봇짐을 물어 가는 삼목구 우두머리 물리치기', kind: 'boss', target: 'sammokgu', n: 1, at: [100, 61], xp: 560, gold: 190, potions: 3 },
  { id: 'changgwiboss', title: '범의 길잡이', text: '사람을 산군에게 데려가는 창귀 우두머리 물리치기', kind: 'boss', target: 'changgwi', n: 1, at: [114, 58], xp: 600, gold: 200, gear: 2 },
  { id: 'sangun', title: '산군 토벌', text: '범바위의 산군을 물리치세요 (훈장 어른의 이야기를 따라가면 금줄이 풀려요 · 불 공격이 잘 들어요 · 레벨 17 권장)', kind: 'raid4', n: 1, at: [97.5, 16], xp: 0, gold: 0 },
  { id: 'dokgak1', title: '옛 성터의 독각귀', text: '대숲 남쪽 옛 성터에서 독각귀 한 마리를 봉인하세요', kind: 'seal', target: 'dokgak', n: 1, at: [4, 80], xp: 560, gold: 190, seals: 3 },
  { id: 'gangcheol', title: '가뭄을 부르는 강철이', text: '용소 계곡 남쪽의 강철이 우두머리를 물리치세요', kind: 'boss', target: 'gangcheol', n: 1, at: [77, 76], xp: 640, gold: 220, gear: 3 },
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
  { npc: 'smith', title: '이빨 자국', hint: '서당의 훈장 어른께 쇳조각을 보여 드리세요', goal: null, reward: { potions: 2, gold: 40 }, lines: [
    '…이건 망치 자국이 아니야. 이빨 자국이다. 무언가가 쇠를 씹어 먹고 뱉은 게야.',
    '이런 건 책을 읽은 사람이 알지. 서당의 훈장 어른께 가 보게. 약재 몇 개 챙겨 주지.'] },
  { npc: 'hunjang', title: '불가사리', hint: '법당의 구미호를 물리치세요 (게시판 퀘스트를 따라가면 돼요)', goal: { kind: 'fox' }, lines: [
    '이 이빨 자국… 옛 책에 나오는 불가사리로구나. 쇠를 먹을수록 커지는 괴물이지.',
    '이름 그대로 불(火)로만 죽일 수 있다(可殺)고 했다. 쇠 껍질을 불로 녹여야 칼이 들어간다.',
    '법당에 구미호가 들어앉은 것도 그놈을 피해 도망쳐 온 게야. 구미호를 물리치고 여우구슬을 가져오너라. 대숲 쇠부리터의 금줄을 풀 수 있을 게다.'] },
  { npc: 'hunjang', title: '쇠부리터로', get hint() { return `대숲 깊은 곳 쇠부리터의 불가사리를 물리치세요 (불 기술 ${KJ('x', '으로/로')} 쇠 껍질을 녹이세요)`; }, goal: { kind: 'bul' }, open: true, lines: [
    '여우구슬이 빛나는구나! 이 빛이면 쇠부리터의 금줄이 풀린다.',
    '명심하거라. 껍질이 남아 있으면 칼은 거의 먹히지 않는다. 네 불 기술과 불 요괴로 껍질을 녹이고, 녹아내린 틈에 몰아쳐라.',
    '녹은 놈은 쇠더미를 삼켜 껍질을 되찾으려 할 게다. 쇠더미가 다 없어지면 껍질도 반밖에 못 돋지.'] },
  { npc: 'jumo', title: '조용한 밤', hint: '고갯길 북쪽 길 너머 장승골을 도와 괴오공을 물리치세요', goal: { kind: 'boss', key: 'ogong' }, reward: { gold: 300, gear: 3, xp: 300 }, lines: [
    '세상에, 소리가 뚝 그쳤어요! 사냥꾼 양반이 해냈군요.',
    '오늘 국밥은 공짜예요. 마을 사람들이 모은 거니 이것도 받아 가요. 보랏빛이 도는 게 귀한 물건 같아요.',
    '참, 고갯길 북쪽 장승골에서 사람이 왔어요. 밤마다 장승이 하나씩 없어진대요. 가서 좀 도와주세요.',
    '다녀오시면 훈장 어른도 찾아가 보시고요. 요즘 얼굴빛이 어두우세요.'] },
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
// 비기(D)는 길마다 다르고, 전직할 때마다 더 세지거나 모양이 바뀐다. Z·X·C의 이름도 길과 단계에 따라 바뀐다.
window.JOBS = {
  start: '견습 사냥꾼',
  // 전직 전의 X·C: 속성 없는 칼 기술. xd·cd는 사냥꾼 창에 보이는 설명
  first: { x: '힘껏 베기', c: '밀어 베기', xd: '한 발 내디디며 크게 벤다', cd: '앞을 베며 멀리 밀어낸다' },
  boss: [null, { flag: 'won', name: '구미호' }, { flag: 'won3', name: '이무기' }, { flag: 'won4', name: '산군' }],
  // 시험: land는 다른 지역일 때만 적는다. region이 있으면 그 지역 어디서나 센다. duel: 마릿수를 채운 뒤 마을 큰 우물에서 비친 '나'와 겨룬다 (boss-mirror.js)
  trial: [null, { zone: '대숲', n: 12 }, { zone: '안개 벌', land: '도깨비 장', n: 14 }, { zone: '궁궐 안', land: '폐궁 우물골', region: 'palace', n: 12, duel: true }],
  oldZone: [null, '대숲', '용소 계곡', '설령'], // 6·12·18레벨 때 받은 시험(저장에 zone이 없다)은 받은 곳에서 그대로 끝낸다
  lines: {
    sword: { name: '칼의 길', tag: 'slash', get how() { return `칼 기술(${K('slash')}·${KXC()})이나 비기로`; }, col: '#9cd0ff',
      names: ['환도객', '별운검', '검선'],
      get desc() { return `칼날이 세지고 ${K('x')}·${KJ('c', '으로/로')} 가까이서 넓게 벤다. 뛰어들며 베는 비기`; },
      x: ['', '불칼', '불칼', '불칼'], c: ['', '물결 베기', '물결 베기', '물결 베기'], xd: '불붙은 칼로 앞을 넓게 벤다 (불 기운)', cd: '한 바퀴 돌며 둘레를 베고 밀어낸다 (물 기운)',
      z: ['칼날', '환도 베기', '별운 베기', '검선 베기'],
      art: ['돌진 베기', '회오리 베기', '천검'],
      artDesc: ['앞으로 뛰어들며 길 위의 요괴를 벤다', '제자리에서 돌며 둘레를 모두 벤다', '하늘에서 칼 여덟 자루가 떨어져 둘레를 베고 잠시 묶는다'],
      lines: ['칼을 고른 게냐. 칼은 마음이 흔들리면 같이 흔들린다.', '대숲에 가서 네 칼로 요괴를 쓰러뜨려 보아라. 부적에 기대지 말고.'],
      done: ['칼끝이 곧아졌구나. 이제 너를 {name} 부르마.'],
      unite: '칼바람 진' },
    talis: { name: '부적의 길', tag: 'talis', get how() { return `불꽃부·물결부(${KXC()})나 비기로`; }, col: '#ffb070',
      names: ['부적사', '도사', '진인'],
      get desc() { return `부적을 멀리 던진다. ${K('x')} 불꽃부, ${K('c')} 물결부. 벼락을 내리는 비기`; },
      xd: '불 기운 부적을 멀리 던진다', cd: '물 기운 물결을 앞으로 보낸다',
      x: ['불꽃부', '불꽃부', '세 갈래 불꽃', '다섯 갈래 불꽃'], c: ['물결부', '물결부', '큰 물결부', '바다 물결'],
      art: ['뇌전부', '쇠사슬 뇌전부', '구천 뇌전부'],
      artDesc: ['가장 가까운 요괴에게 벼락을 내린다 (나무 기운)', '벼락이 요괴 셋을 차례로 건너뛴다', '벼락이 요괴 여섯을 건너뛰고 잠시 묶는다'],
      lines: ['부적을 고른 게냐. 글씨 한 획에도 뜻이 실려야 한다.', '대숲에 가서 부적으로 요괴를 쓰러뜨려 보아라. 칼에 기대지 말고.'],
      done: ['획에 힘이 붙었구나. 이제 너를 {name} 부르마.'],
      unite: '오방 부적진' },
    spirit: { name: '요괴의 길', tag: 'ally', how: '동료나 부른 요괴가', col: '#9ce090',
      names: ['요괴지기', '박수무당', '만신'],
      get desc() { return `동료가 세지고 ${K('x')}·${KJ('c', '으로/로')} 요괴를 불러 대신 싸우게 한다. 동료를 살리는 비기`; },
      x: ['', '도깨비불', '도깨비불', '도깨비불'], c: ['', '물귀신', '물귀신', '물귀신'], xd: '도깨비불을 불러 잠시 불을 쏘게 한다 (불 기운)', cd: '물귀신을 불러 잠시 둘레를 휩쓸게 한다 (물 기운)',
      art: ['신장 부르기', '넋 부르기', '만신굿'],
      artDesc: ['동료의 체력을 채운다', '동료의 체력을 더 채우고 쓰러진 동료를 일으킨다', '동료를 일으키고 잠시 동료 공격이 1.5배가 된다'],
      lines: ['요괴와 함께 가는 길을 고른 게냐. 봉인한 넋도 벗이 될 수 있지.', '대숲에 가서 동료 요괴가 요괴를 쓰러뜨리게 해 보아라. 너는 뒤에서 거들기만 하고.'],
      done: ['요괴들이 너를 믿는구나. 이제 너를 {name} 부르마.'],
      unite: '큰굿' },
  },
  // 2차·3차 시험을 받을 때 훈장 어른이 하는 말
  next: [null, null,
    ['바다와 눈밭을 다 돌고 왔구나. 이번엔 도깨비 장 둘레의 안개 벌이다.', '안개 속에서는 눈이 너를 속인다. 네 길의 방식으로 요괴를 쓰러뜨리고 오너라.'],
    ['마지막 고비다. 폐궁 우물골로 가거라. 요괴를 쓰러뜨리고 큰 우물을 들여다보아라.', '거기 비친 너를 이겨야 한다.']],
};

// 재주: 레벨이 하나 오를 때마다 재주 한 점. 사냥꾼 창(R)의 재주 나무에서 고른다.
// [이름, 설명, 한 번에 오르는 값, 언제 열리나(없으면 처음부터, true면 1차 전직, '길+단계'면 그 길의 그 전직부터)]
window.TALENTS = {
  body: ['단련', '최대 체력 +5%', 0.05],
  swift: ['날랜 몸', '축지 대기 −8%, 걷는 속도 +3%', 0.08],
  sealer: ['봉인 손', '봉인 확률 +2%', 0.02],
  bond: ['벗 부름', '동료 공격·체력, 부른 요괴 피해 +6%', 0.06],
  art: ['비기 단련', '비기 피해·회복 +10%, 대기 −5%', 0.1, true],
  unite: ['합동 수련', '합동 게이지가 15% 빨리 차고 합동기 피해 +10%', 0.1, true],
  // 칼의 길 (날붙이는 견습도 배운다. 다른 길로 전직하면 그 길의 첫 재주로 옮겨 간다)
  blade: ['날붙이', '칼 기술과 칼 비기 피해 +6%', 0.06, 'sword1'],
  stance: ['굳은 자세', '칼을 맞힌 뒤 2초 동안 받는 피해 −2%', 0.02, 'sword1'],
  heavy: ['큰 일격', '3연격 마지막 일격 피해 +3%', 0.03, 'sword2'],
  get flow() { return ['흘려 축지', `축지로 공격을 피하면 ${KXC()} 대기 −0.2초`, 0.2, 'sword2']; },
  get keen() { return ['맑은 칼끝', `칼로 치명타를 내면 ${KXC()}·비기 대기 −0.1초`, 0.1, 'sword3']; },
  reach: ['칼 기운', '칼과 칼 기술, 칼 비기가 닿는 거리 +2%', 0.02, 'sword3'],
  // 부적의 길
  ink: ['부적 글씨', '불꽃부·물결부와 부적 비기 피해 +6%', 0.06, 'talis1'],
  get thrift() { return ['먹 아끼기', `${K('x')}·${KJ('c', '을/를')} 다시 쓰는 시간 −1%`, 0.01, 'talis1']; },
  bolt: ['벼락 글씨', '벼락 비기 피해 +4%', 0.04, 'talis2'],
  stride: ['부적 걸음', '부적을 던진 뒤 1초 동안 걷는 속도 +3%', 0.03, 'talis2'],
  bind: ['매듭 글씨', '묶이거나 멍한 요괴에게 부적 피해 +6%', 0.06, 'talis3'],
  wide: ['너른 글씨', '불꽃부와 물결부가 닿는 범위 +2%', 0.02, 'talis3'],
  // 요괴의 길
  call: ['부름 다지기', '부른 요괴가 머무는 시간 +3%', 0.03, 'spirit1'],
  care: ['보살핌', '동료가 받는 피해 −2%', 0.02, 'spirit1'],
  get cheer() { return ['신바람', `동료기(${K('ally')})를 다시 쓰는 시간 −2%`, 0.02, 'spirit2']; },
  link: ['넋 잇기', '비기로 일어난 동료의 체력 +4%', 0.04, 'spirit2'],
  hold: ['질긴 인연', '동료가 쓰러질 때 체력 8%로 한 번 버틴다', 0.08, 'spirit3'],
  gut: ['굿 장단', '만신굿이 이어지는 시간 +0.3초', 0.3, 'spirit3'],
};

// 특기: 전직할 때마다 둘 가운데 하나를 고른다. 점수를 쓰지 않고 저절로 나온다. [이름, 설명, 열리는 전직]  수치는 위 tune의 perk_*
window.PERKS = {
  ember: ['남는 불씨', '불칼에 맞은 요괴가 3초 동안 탄다 (불칼 피해의 20%)', 'sword1'],
  shield: ['물결 방패', '물결 베기 뒤 1.5초 동안 받는 피해 −20%', 'sword1'],
  twin: ['두 번 도는 회오리', '회오리 베기가 30% 힘으로 한 번 더 돈다', 'sword2'],
  pull: ['끌어당기는 회오리', '회오리 베기가 둘레 요괴를 끌어모은다 (보스 제외)', 'sword2'],
  finish: ['마무리 천검', '체력이 40% 아래인 요괴에게 천검이 80% 더 아프다', 'sword3'],
  dusk: ['천검의 그늘', '천검을 쓴 뒤 3초 동안 받는 피해 −25%', 'sword3'],
  spark: ['튀는 불꽃', '불꽃부가 터지면 옆 요괴 하나에게 30% 힘으로 튄다', 'talis1'],
  wet: ['젖은 부적', '물결부에 맞은 요괴가 2초 동안 느려진다 (보스 제외)', 'talis1'],
  echo: ['되돌이 벼락', '첫 요괴에게 벼락이 40% 힘으로 한 번 더 내린다', 'talis2'],
  ward: ['부적 결계', '비기를 쓴 뒤 2초 동안 받는 피해 −25%', 'talis2'],
  mark: ['구천 표식', '벼락 비기에 맞은 요괴가 5초 동안 불꽃부·물결부에 10% 더 다친다', 'talis3'],
  knot: ['긴 매듭', '벼락이 묶는 시간 +1초, 비기 뒤 4초 동안 나와 동료가 받는 피해 −10%', 'talis3'],
  blast: ['터지는 도깨비불', '도깨비불이 나타날 때 둘레에서 한 번 터진다', 'spirit1'],
  shade: ['물귀신 그늘', '부른 물귀신 곁에 있는 동안 받는 피해 −15%', 'spirit1'],
  repay: ['되갚는 넋', '비기로 일어난 동료의 공격이 5초 동안 +25%', 'spirit2'],
  share: ['나누는 넋', '비기를 쓰면 나도 체력 10%를 채운다', 'spirit2'],
  zeal: ['신명', '만신굿이 이어지는 동안 부른 요괴의 피해 +30%', 'spirit3'],
  fence: ['큰 울타리', '만신굿이 이어지는 동안 나와 동료가 받는 피해 −20%', 'spirit3'],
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
        { name: '보부상에게 돌려준다', desc: '보상: 보부상의 감사 (봉인부 6, 중급 약재 3)', reply: '역시 자네는 바른 사람이군. 보부상이 꼭 갚겠다더군.', reward: { seals: 6, potions: 3, xp: 150 }, flag: 'honest' },
        { name: '나라에 바친다', desc: '보상: 관아 포상금 (엽전 300)', reply: '관아에 넣겠네. 포상금은 자네 몫이야.', reward: { gold: 300, xp: 150 } }] },
    { title: '고갯길의 장승', lv: 6, lines: ['고갯길 장승이 밤마다 자리를 옮긴다는 소문이 있어. 장꾼들이 길을 잃는다네.', '장승 귀신 5마리를 잡아 주게. 그러면 길이 다시 곧아질 게야.'],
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

// 장비: 등급 0 흰 · 1 초록 · 2 파랑 · 3 보라 · 4 금빛(떨어지지 않고 대장간에서 보라를 올려서만 얻는다)
window.GEAR = {
  slots: { weapon: '무기', armor: '옷', charm: '노리개', ally: '동료 장신구' },
  // 동료 장신구: 동료 하나에 하나씩 단다. [이름, 무엇을 올리나] — hp 체력, atk 공격, both 둘 다 조금씩
  ally_bases: [['방울', 'hp'], ['구슬 목걸이', 'atk'], ['오색 매듭', 'both']],
  bases: {
    weapon: ['부적 칼', '환도', '삼지창 부적검'],
    armor: ['무명 도포', '철릭', '쾌자'],
    charm: ['나무 노리개', '옥 노리개', '호박 노리개'],
  },
  rarity: ['낡은', '단단한', '푸른 기운의', '보랏빛 전설의', '금빛 전설의'],
  rarity_col: ['#e8e2d0', '#7ce070', '#5ca8ff', '#c27cff', '#ffd24a'],
  rarity_weight: [60, 28, 10, 2, 0],
  armor_col: ['#e8e2d0', '#6fae62', '#4a6fc0', '#7a4aa8', '#d8a030'],
  weapon_col: ['#b8c0c8', '#9ce090', '#9cd0ff', '#e0b0ff', '#ffe28a'],
};

// 봇 플레이어 (모두 봇이라고 표시된다)
window.BOTS = {
  names: ['막걸리왕', '한양불주먹', '부적장인', '갓쓴고양이', '도깨비사냥꾼', '물귀신무서워', '장승지기', '엽전부자', '달밤산책', '초보무녀', '구미호잡자', '저잣거리단골', '삼지창', '호박엿'],
  chat: [
    '들판 우두머리 같이 잡을 분?', '봉인부 하나만 빌려주실 분 ㅠ', '도깨비불 불속성이라 물 요괴 데려가면 편해요', '연못가 두꺼비 덮치기 아프다',
    '대장간 앞 자리 좋네', '오늘 보라색 노리개 떴다!!', '구미호 꼬리 줄면 빨라지는 거 실화?', '장승은 불 기술로 지져야 함', '흉 뜨면 축지하세요 여러분',
    '치유소 무녀님 친절하시네', '고갯길 무서워서 못 가겠음', '레벨 6 되면 법당 가요', '엽전 다 썼다..', '물귀신 끌어당기기 옆으로 피하면 됨',
    '대숲에서 누가 부르면 대답하지 마요 장산범임', '어둑시니 순간이동 너무 얄미움', '불가사리는 불로만 녹는대', '길에서 보부상 만나면 봉인부 사 두세요', '궤짝 열었는데 요괴 튀어나옴 ㅋㅋ',
  ],
  cheer_lv: ['렙업 ㅊㅊ', '오 레벨업 축하!', '빠르시네요 ㄷㄷ', '가즈아'],
  cheer_seal: ['봉인 성공 ㅊㅊ', '오 그거 잡으셨네', '도감 하나 더!'],
};
