// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の 3回目の 4こ（J3）の 人・調べる 物・小さな ダンジョン
// maps/job-quests.js の JQ_ROOMS・JQ_NPCS に まぜる（置き方・入り口・出口の きまりは そちらと 同じ）。だいほんは data/job-quests3-scripts.js
//
// ・町は J1・J2 と かぶらない: カモメ港（第1部・風の海。カジノの 中と 地下の 楽屋）・温泉の里ユノハ（第1部・シロガネ地方）・
//   しおさいの港（第4部 第1章の 港）・風車の都ウィンデル（第4部 第2章 風の国）
// ・どの 人も 物も、その 町に 行ける ころ（q.open）から 出る
import { JOB_QUESTS, jqf } from '../data/job-quests.js';
import { grid } from './fq-kit.js';
import { KISHOU_SPOTS, KISHOU_PERCH, kishouPerch } from '../data/jq-puzzles.js';

const Q = Object.fromEntries(JOB_QUESTS.map((q) => [q.line, q]));
const F = (line, k) => jqf(Q[line], k);
const open = (line) => ({ all: [...Q[line].open] });
const on = (line) => ({ all: [F(line, 'on')] });
const until = (line, k) => ({ all: [F(line, 'on')], not: [F(line, k)] });
const notDone = (line) => ({ all: [...Q[line].open], not: [F(line, 'done')] });
const done = (line) => ({ all: [F(line, 'done')] });
// 見せ場の 物（ボスが 出る まで）・ボスの すがた（見せ場の あと・ボスに 勝つ まで）
const untilSkill = (line) => ({ all: [...Q[line].open], not: [F(line, 'skill')] });
const bossShow = (line) => ({ all: [F(line, 'skill')], not: [F(line, 'boss')] });

// ───────────── 小さな ダンジョン ─────────────
export const JQ3_ROOMS = {
  // 遊び人: カモメ港の カジノの 地下の 古い 楽屋（おくに 割れた 大鏡）
  jq_jester_backstage: {
    name: 'カジノの地下の古い楽屋', bgm: 'shrine', exit: [2, 9], arrive: [2.5, 8.4], indoor: true, roof: 'purple',
    rows: () => {
      const s = grid(16, 11, '#');
      s.rect(1, 1, 14, 9, '+');
      s.rect(6, 3, 5, 3, 'r');
      for (const x of [2, 3, 12, 13]) s.put(x, 1, 'S');
      for (const [x, y] of [[1, 4], [1, 5], [14, 6], [14, 7], [8, 8]]) s.put(x, y, 'x');
      s.put(2, 9, '<');
      return s.rows();
    },
    npcs: [
      ['jq_jester_mirror', '割れた大鏡', 'mon:trick_mirror', 'jq_jester_mirror', 8, 2, { show: open('jester') }],
    ],
    chests: [{ id: 'jq_jester_chest', x: 13, y: 8, gold: 2500 }],
  },
  // ゲーマー: ユノハの 南の 源泉の 洞窟（里へ 湯気を 送る 管）
  jq_gamer_cave: {
    name: 'ユノハの源泉の洞窟', bgm: 'cave', exit: [2, 9], arrive: [2.5, 8.4],
    rows: () => {
      const s = grid(18, 11, 'G');
      s.rect(1, 5, 6, 5, 'g').rect(5, 2, 11, 4, 'g').rect(12, 5, 4, 4, 'g');
      for (const [x, y] of [[15, 2], [1, 5], [14, 8], [9, 5]]) s.put(x, y, 'y');
      s.put(2, 9, '<');
      return s.rows();
    },
    npcs: [
      ['jq_gamer_pipe', 'こわれた湯気の管', 'mon:fq_hot_pipe', 'jq_gamer_pipe', 12, 3, { show: open('gamer') }],
    ],
    chests: [{ id: 'jq_gamer_chest', x: 14, y: 7, gold: 2500 }],
  },
  // おかん: しおさいの港の 下の 海の 洞窟（こわれた 魚の いけす）
  jq_okan_cave: {
    name: 'しおさいの港の下の洞窟', bgm: 'cave', exit: [2, 9], arrive: [2.5, 8.4],
    rows: () => {
      const s = grid(18, 11, 'G');
      s.rect(1, 5, 6, 5, 'g').rect(5, 1, 12, 5, 'g');
      s.rect(8, 6, 8, 2, 'v');
      for (const [x, y] of [[16, 1], [5, 1], [1, 5]]) s.put(x, y, 'y');
      s.put(2, 9, '<');
      return s.rows();
    },
    npcs: [
      ['jq_okan_pen', 'こわれたいけす', 'mon:fq_crab_den', 'jq_okan_pen', 12, 3, { show: open('okan') }],
    ],
    chests: [{ id: 'jq_okan_chest', x: 15, y: 2, gold: 3000 }],
  },
  // 気象予報士: ウィンデルの 大風車の 中（止まった 歯車）
  jq_kishou_mill: {
    name: '大風車の中の歯車の部屋', bgm: 'shrine', exit: [2, 8], arrive: [2.5, 7.4], indoor: true, roof: 'brown',
    rows: () => {
      const s = grid(15, 10, '#');
      s.rect(1, 1, 13, 8, '+');
      for (const [x, y] of [[1, 1], [13, 1], [1, 3], [13, 3], [4, 5], [10, 5], [13, 8]]) s.put(x, y, 'x');
      s.put(2, 8, '<');
      return s.rows();
    },
    npcs: [
      ['jq_kishou_gear', '止まった大歯車', 'mon:zen_gear', 'jq_kishou_gear', 7, 2, { show: open('kishou') }],
    ],
    chests: [{ id: 'jq_kishou_chest', x: 12, y: 7, gold: 3000 }],
  },
};

// ───────────── 今の 町・フィールドに 足す 人と 物 ─────────────
export const JQ3_NPCS = [
  // ── 遊び人: カモメ港（sea。カジノの 入り口の 前・さん橋の 先）・カジノの 中（トランプの 箱・舞台・地下への 階段）──
  ['sea', 'jq_jester_host', 'カジノのショー係ルーレ', 'woman', 'jq_jester_host', 22, 36, { show: open('jester') }],
  ['sea', 'jq_jester_gulls', 'トランプを持ったカモメの魔物', 'mon:wild_gull', 'jq_jester_gulls', 14, 51, { show: until('jester', 'c2') }],
  ['casino', 'jq_jester_box', '古いトランプの箱', 'mon:fq_closet', 'jq_jester_box', 8, 9, { show: notDone('jester') }],
  ['casino', 'jq_jester_stage', 'カジノの舞台', 'mon:fq_magic_stage', 'jq_jester_stage', 13, 8, { show: untilSkill('jester') }],
  ['casino', 'jq_jester_bossmon', 'いたずらジョーカー', 'mon:jq_b_joker', 'jq_jester_boss', 13, 8, { show: bossShow('jester') }],
  ['casino', 'jq_jester_friend', '舞台のジョーカー', 'mon:jq_b_joker', 'jq_jester_friend', 13, 8, { show: { all: [F('jester', 'boss')] } }],
  ['casino', 'jq_jester_card0', 'トランプの兵', 'mon:jq_m_card', 'jq_jester_friend', 12, 7, { show: done('jester'), deco: true }],
  ['casino', 'jq_jester_card1', 'トランプの兵', 'mon:jq_m_card', 'jq_jester_friend', 14, 7, { show: done('jester'), deco: true }],
  ['casino', 'jq_jester_stairs', 'カジノの地下への階段', 'mon:c9ad_ladder', 'jq_jester_stairs', 24, 4, { show: on('jester'), entry: 'jq_jester_backstage' }],
  ['casino', 'jq_jester_fan1', 'ショーを見に来たお客さん', 'girl', 'jq_jester_fans', 11, 10, { show: done('jester'), dir: 'up' }],
  ['casino', 'jq_jester_fan2', 'ショーを見に来たお客さん', 'boy', 'jq_jester_fans', 15, 10, { show: done('jester'), dir: 'up' }],
  // ── ゲーマー: 温泉の里ユノハ（north。温泉宿の 前の ゲームコーナー・足湯の そば・里の 南の 雪の 道と 源泉の 洞窟）──
  ['north', 'jq_gamer_host', '宿のゲーム係ピコタ', 'boy', 'jq_gamer_host', 103, 81, { show: open('gamer') }],
  ['north', 'jq_gamer_machine', 'からくりゲーム「光のパネル」', 'mon:fq_game_machine', 'jq_gamer_machine', 106, 81, { show: { all: [...Q.gamer.open], not: [F('gamer', 'skill')] } }],
  ['north', 'jq_gamer_bossmon', 'ピコピコ大魔王', 'mon:jq_b_pico', 'jq_gamer_boss', 106, 81, { show: bossShow('gamer') }],
  ['north', 'jq_gamer_machine2', 'からくりゲーム「光のパネル」', 'mon:fq_game_machine', 'jq_gamer_machine', 106, 81, { show: { all: [F('gamer', 'boss')] } }],
  ...[0, 1, 2, 3].map((i) => ['north', `jq_gamer_lamp${i}`, '光るランプ', 'mon:jq_lamp_1', 'jq_gamer_machine', 104.5 + i, 81, { show: done('gamer'), deco: true, lift: 1.9 }]),
  ['north', 'jq_gamer_book', '足湯のそばのベンチ', 'mon:fq_note', 'jq_gamer_book', 95, 83, { show: notDone('gamer'), solid: false }],
  ['north', 'jq_gamer_bats', 'ボタンを持ったつららコウモリ', 'mon:ice_bat', 'jq_gamer_bats', 97, 99, { show: until('gamer', 'c2') }],
  ['north', 'jq_gamer_cave_in', '源泉の洞窟', 'mon:fq_dig_hole', 'jq_gamer_cave_in', 90, 100, { show: on('gamer'), entry: 'jq_gamer_cave' }],
  ['north', 'jq_gamer_kid1', 'ゲームをする子ども', 'boy', 'jq_gamer_kids', 105, 82, { show: done('gamer') }],
  ['north', 'jq_gamer_kid2', 'ゲームをする子ども', 'girl', 'jq_gamer_kids', 107, 82, { show: done('gamer') }],
  // ── おかん: しおさいの港（c12b_town。真ん中の 広場・東の 物干し場・南の さん橋・南の 岸の 岩の すき間）──
  ['c12b_town', 'jq_okan_host', '港の食堂のおかみシオネ', 'woman', 'jq_okan_host', 14, 9, { show: open('okan') }],
  ['c12b_town', 'jq_okan_chores', '港の当番の黒板', 'mon:fq_board', 'jq_okan_chores', 17, 11, { show: notDone('okan') }],
  ['c12b_town', 'jq_okan_laundry', 'すみだらけの洗たく物', 'mon:jq_wash_0', 'jq_okan_laundry', 25, 8, { show: notDone('okan'), solid: false }],
  ['c12b_town', 'jq_okan_laundry2', 'きれいな洗たく物', 'mon:jq_wash_1', 'jq_okan_laundry2', 25, 8, { show: done('okan') }],
  ['c12b_town', 'jq_okan_pot2', 'まつりの大なべ', 'mon:jq_pot_lit', 'jq_okan_pot2', 11, 12, { show: done('okan') }],
  ['c12b_town', 'jq_okan_flag0', 'まつりの旗', 'mon:jq_bunting', 'jq_okan_feast', 9, 9, { show: done('okan'), deco: true, lift: 1.6 }],
  ['c12b_town', 'jq_okan_flag1', 'まつりの旗', 'mon:jq_bunting', 'jq_okan_feast', 12, 9, { show: done('okan'), deco: true, lift: 1.6 }],
  ['c12b_town', 'jq_okan_merman', '大なべを持った渦潮魚人', 'mon:c12b_merman', 'jq_okan_merman', 20, 19, { show: until('okan', 'c2') }],
  ['c12b_town', 'jq_okan_cave_in', '南の岸の岩のすき間', 'mon:fq_dig_hole', 'jq_okan_cave_in', 27, 19, { show: on('okan'), entry: 'jq_okan_cave' }],
  ['c12b_town', 'jq_okan_bossmon', 'すみはきの大イカ', 'mon:jq_b_squid', 'jq_okan_boss', 16, 19, { show: bossShow('okan') }],
  ['c12b_town', 'jq_okan_feast1', 'ごちそうを食べる漁師', 'fisher', 'jq_okan_feast', 12, 11, { show: done('okan') }],
  ['c12b_town', 'jq_okan_kid1', '港のちびっこ', 'girl', 'jq_okan_kids', 9, 11, { show: done('okan'), wander: 1 }],
  // ── 気象予報士: 風車の都ウィンデル（c13c_town。広場の 東・北西の しげみと 大風車・北東の 観測台。外の 西の 山道に かざみガラス）──
  ['c13c_town', 'jq_kishou_host', '風まつりの係のソヨカ', 'girl', 'jq_kishou_host', 30, 14, { show: open('kishou') }],
  ['c13c_town', 'jq_kishou_chart', 'しげみにひっかかった紙', 'mon:fq_note', 'jq_kishou_chart', 3, 3, { show: notDone('kishou'), solid: false }],
  ['c13c_town', 'jq_kishou_door', '大風車の戸', 'mon:fq_closet', 'jq_kishou_door', 4, 10, { show: on('kishou'), entry: 'jq_kishou_mill' }],
  ['c13c_town', 'jq_kishou_hill', '観測台', 'mon:fq_meter', 'jq_kishou_hill', 35, 8, { show: open('kishou') }],
  ['c13c_town', 'jq_kishou_bossmon', '嵐雲の大入道', 'mon:jq_b_cloud', 'jq_kishou_boss', 21, 15, { show: bossShow('kishou'), fixed: true }],
  ['c13c_town', 'jq_kishou_kid1', '凧を持った子ども', 'boy', 'jq_kishou_kids', 32, 7, { show: done('kishou'), wander: 1 }],
  ['c13c_town', 'jq_kishou_kid2', '凧を持った子ども', 'girl', 'jq_kishou_kids', 37, 11, { show: done('kishou') }],
  // 大凧を 上げる 所 4つ（風ぐるまの 回り方が ちがう。そばの 旗を 調べて 台を 置く）
  ...KISHOU_SPOTS.map((s) => ['c13c_town', `jq_kishou_s_${s.k}`, s.name, `mon:jq_pin_${s.wind}`, `jq_kishou_s_${s.k}`, s.at[0], s.at[1], { show: { all: [F('kishou', 'on')] }, fixed: true }]),
  ['c13c_town', 'jq_kishou_stand', '大凧の台', 'mon:jq_stand', 'jq_kishou_stand', 33, 9, { show: { all: ['c1', 'c2', 'c3'].map((k) => F('kishou', k)), not: [F('kishou', 'skill'), 'jq_kishou_hold'] }, fixed: true }],
  // 風まつりの あと: 空に 凧が 上がった ままに なる
  ...[['kite_big', 21, 18, 2.4], ['kite_r', 16, 18, 2.2], ['kite_b', 25, 18, 2.6], ['kite_y', 27, 16, 2.2], ['kite_g', 12, 18, 2.4], ['kite_r', 32, 17, 2.4], ['kite_y', 9, 16, 2.2], ['kite_b', 34, 13, 2]].map(([a, x, y, lift], i) => ['c13c_town', `jq_kishou_kite${i}`, '凧', `mon:jq_${a}`, 'jq_kishou_kids', x, y, { show: done('kishou'), deco: true, lift }]),
  // かざみガラス（風下へ とんで いく。はじめの 所から 3回 追いかける）
  ...KISHOU_PERCH.map(([x, y], i) => ['c13c_field', i ? `jq_kishou_crow${i}` : 'jq_kishou_crows', '雨量計を持ったかざみガラス', 'mon:c13c_crow', i < KISHOU_PERCH.length - 1 ? `jq_kishou_crow${i}` : 'jq_kishou_crows', x, y, { show: { all: [F('kishou', 'on'), ...(i ? [kishouPerch(i)] : [])], not: [F('kishou', 'c2'), ...(i < KISHOU_PERCH.length - 1 ? [kishouPerch(i + 1)] : [])] }, fixed: true }]),
];
// 同じ いちに かさねて 置く 物（見た目の 入れかえ）
export const JQ3_SAME_SPOT = {
  jq_jester_bossmon: 'jq_jester_stage', jq_jester_friend: 'jq_jester_stage',
  jq_okan_laundry2: 'jq_okan_laundry', jq_gamer_bossmon: 'jq_gamer_machine', jq_gamer_machine2: 'jq_gamer_machine',
};
