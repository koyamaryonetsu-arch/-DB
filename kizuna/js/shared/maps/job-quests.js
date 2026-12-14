// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の 人・調べる 物・小さな ダンジョン
//
// ・今の 町と フィールドに 人と 物を 足す だけ（物語の マップの マスは かえない）。だいほんは data/job-quests-scripts.js
// ・小さな ダンジョンは べつの 小さな マップ（fq-kit.js の room）。入り口は 町や フィールドの「入り口の 物」に 話して 入る（teleport）。
//   出口は 下の 階だん（入り口の 物の となりに もどる）。宝箱は お金（種は 物語の 宝箱で へらした ので 入れない … test/seeds-r50）
// ・maps/index.js の buildMaps から（ほかの マップが そろった あと）。第1部 クリア（c5_clear）の あとに 出る
import { npc } from './npc.js?v=979fc85421d7';
import { openSpot } from './labyrinth.js?v=979fc85421d7';
import { TILE_INFO } from '../tiles.js?v=979fc85421d7';
import { room, grid } from './fq-kit.js?v=979fc85421d7';
import { JOB_QUESTS, JQ_OPEN, jqf } from '../data/job-quests.js?v=979fc85421d7';
// 2回目の 6こ（J2）・3回目の 4こ（J3）の 人・物・小さな ダンジョン
import { JQ2_ROOMS, JQ2_NPCS, JQ2_SAME_SPOT } from './job-quests2.js?v=979fc85421d7';
import { JQ3_ROOMS, JQ3_NPCS, JQ3_SAME_SPOT } from './job-quests3.js?v=979fc85421d7';

const Q = Object.fromEntries(JOB_QUESTS.map((q) => [q.line, q]));
const F = (line, k) => jqf(Q[line], k);
const OPEN = { all: [JQ_OPEN] };
const on = (line) => ({ all: [F(line, 'on')] });
// 受けて、まだ その 段が すんで いない（道を ふさぐ 魔物・光って いる 所）
const until = (line, k) => ({ all: [F(line, 'on')], not: [F(line, k)] });
const notDone = (line) => ({ all: [JQ_OPEN], not: [F(line, 'done')] });
const done = (line) => ({ all: [F(line, 'done')] });
// ボスの すがた（見せ場の あと・ボスに 勝つ まで）
const bossShow = (line) => ({ all: [F(line, 'skill')], not: [F(line, 'boss')] });

// ───────────── 小さな ダンジョン（入る 所 … arrive・出口の 階だん … exit）─────────────
export const JQ_ROOMS = {
  // 戦士: 竜守りの村の 西の 雪の ほら穴（いちばん 奥に 暴れ大将の ねどこ）
  jq_war_cave: {
    name: '雪のほら穴', bgm: 'cave', exit: [2, 10], arrive: [2.5, 9.4],
    rows: () => {
      const s = grid(20, 12, 'G');
      s.rect(1, 6, 8, 5, 'g').rect(4, 2, 3, 5, 'g').rect(4, 1, 14, 3, 'g').rect(13, 1, 6, 9, 'g');
      for (const [x, y] of [[1, 6], [8, 10], [18, 9], [17, 1], [10, 3]]) s.put(x, y, 'y');
      s.put(2, 10, '<');
      return s.rows();
    },
    npcs: [
      ['jq_war_nest', '大きなねどこ', 'mon:qv_snow_pile', 'jq_war_nest', 16, 4, { show: OPEN, solid: false }],
      ['jq_war_bossmon', '雪山の暴れ大将', 'mon:jq_b_yeti', 'jq_war_boss', 15, 7, { show: bossShow('war') }],
    ],
    chests: [{ id: 'jq_war_chest', x: 18, y: 2, gold: 2500 }],
  },
  // 魔法使い: 星読みの里の 書庫の 地下（手前の 本だなの 間を 火こぞうが ふさぐ・おくに こわれた 封印の 台）
  //   （星読みの里・クモイ地方の 人は 人の 絵だけ … test/ch5-step34・ch5-step5 の きまり。魔物の すがたは この 小さな ダンジョンの 中だけ）
  jq_mag_vault: {
    name: '星読みの書庫の地下', bgm: 'shrine', exit: [2, 9], arrive: [2.5, 8.4], indoor: true, roof: 'purple',
    rows: () => {
      const s = grid(16, 11, '#');
      s.rect(1, 1, 14, 9, '+');
      for (let x = 1; x <= 14; x++) if (x !== 7) s.put(x, 5, 'k');
      for (let x = 4; x <= 12; x += 2) s.put(x, 1, 'k');
      s.put(1, 1, 'k').put(14, 1, 'k');
      s.rect(6, 2, 4, 2, 'r');
      s.put(2, 9, '<');
      return s.rows();
    },
    npcs: [
      ['jq_mag_imps', 'ページを持った火こぞう', 'mon:fire_imp', 'jq_mag_imps', 7, 5, { show: until('mag', 'c2') }],
      ['jq_mag_seal', 'こわれた封印の台', 'mon:fq_star_board', 'jq_mag_seal', 8, 2, { show: OPEN }],
      ['jq_mag_bossmon', '魔導書の炎おばけ', 'mon:jq_b_candle', 'jq_mag_boss', 10, 3, { show: bossShow('mag') }],
    ],
    chests: [{ id: 'jq_mag_chest', x: 13, y: 2, gold: 2500 }],
  },
  // 僧侶: ルミナの町の 西の 古い お墓の 地下墓地（3人の ゆうれい・消えた 燭台・おくに がいこつ王）
  jq_pri_crypt: {
    name: 'ルミナの地下墓地', bgm: 'cave', exit: [2, 11], arrive: [2.5, 10.4], indoor: true, roof: 'white',
    rows: () => {
      const s = grid(18, 13, '#');
      s.rect(1, 6, 16, 6, '+').rect(6, 1, 6, 6, '+');
      for (const x of [3, 7, 11, 15]) s.put(x, 7, 'p');
      s.put(7, 2, 'p').put(10, 2, 'p');
      s.put(2, 11, '<');
      return s.rows();
    },
    npcs: [
      ['jq_pri_altar', '消えた燭台', 'mon:fq_frozen_fire', 'jq_pri_altar', 8, 9, { show: { all: [JQ_OPEN], not: [F('pri', 'skill')] } }],
      ['jq_pri_altar2', 'ともった燭台', 'mon:fq_lit_fire', 'jq_pri_altar', 8, 9, { show: { all: [F('pri', 'skill')] } }],
      // 3人の ゆうれい（燭台を 調べた あと、見せ場が すむ まで）
      ['jq_pri_g1', '赤い花を持ったゆうれい', 'mon:lantern_ghost', 'jq_pri_g1', 5, 9, { show: { all: [F('pri', 'c3')], not: [F('pri', 'skill')] }, solid: false }],
      ['jq_pri_g2', '花を持たないゆうれい', 'mon:lantern_ghost', 'jq_pri_g2', 11, 9, { show: { all: [F('pri', 'c3')], not: [F('pri', 'skill')] }, solid: false }],
      ['jq_pri_g3', '白い花を持ったゆうれい', 'mon:lantern_ghost', 'jq_pri_g3', 14, 9, { show: { all: [F('pri', 'c3')], not: [F('pri', 'skill')] }, solid: false }],
      ['jq_pri_bossmon', 'ねむれぬ墓のがいこつ王', 'mon:jq_b_bone', 'jq_pri_boss', 9, 3, { show: bossShow('pri') }],
      ['jq_pri_rila', 'ゆうれいのリラ', 'mon:lantern_ghost', 'jq_pri_rila', 14, 9, { show: { all: [F('pri', 'skill')], not: [F('pri', 'done')] }, solid: false }],
    ],
    chests: [{ id: 'jq_pri_chest', x: 16, y: 7, gold: 2500 }],
  },
  // 武闘家: カナトコの 古い 第二坑道（せまい 道を 3つの 大岩が ふさぐ。おくに 鉱夫と 大ゴーレム）
  jq_mon_mine: {
    name: 'カナトコの古い第二坑道', bgm: 'mine', exit: [2, 10], arrive: [2.5, 9.4], dark: true,
    rows: () => {
      const s = grid(24, 12, 'G');
      s.rect(1, 7, 6, 4, 'g').rect(6, 8, 12, 1, 'g').rect(17, 2, 6, 9, 'g');
      for (const x of [3, 9, 15]) s.put(x, 6, 'i');
      s.put(20, 1, 'i').put(22, 10, 'x').put(18, 10, 'x');
      s.put(2, 10, '<');
      return s.rows();
    },
    npcs: [
      ['jq_mon_wall', 'くずれた岩', 'mon:fq_road_rock', 'jq_mon_wall', 5, 7, { show: OPEN }],
      ['jq_mon_rock1', '大岩（ひびのある岩）', 'mon:fq_boulder', 'jq_mon_rock1', 8, 8, { show: { all: [JQ_OPEN], not: ['jq_mon_r1'] } }],
      ['jq_mon_rock2', '大岩（とがった岩）', 'mon:fq_boulder', 'jq_mon_rock2', 12, 8, { show: { all: [JQ_OPEN], not: ['jq_mon_r2'] } }],
      ['jq_mon_rock3', '大岩（丸い岩）', 'mon:fq_boulder', 'jq_mon_rock3', 16, 8, { show: { all: [JQ_OPEN], not: ['jq_mon_r3'] } }],
      ['jq_mon_bossmon', '岩くい大ゴーレム', 'mon:jq_b_golem', 'jq_mon_boss', 20, 5, { show: bossShow('mon') }],
      ['jq_mon_miners', '取り残された鉱夫たち', 'oldman', 'jq_mon_miners', 21, 3, { show: { all: [JQ_OPEN], not: [F('mon', 'boss')] } }],
    ],
    chests: [{ id: 'jq_mon_chest', x: 22, y: 9, gold: 2500 }],
  },
  // 旅芸人: ハミルの 東の 砂の ほら穴（人形の 山・金の あやつり糸）
  jq_per_cave: {
    name: '砂のほら穴', bgm: 'cave', exit: [2, 9], arrive: [2.5, 8.4],
    rows: () => {
      const s = grid(16, 11, 'q');
      s.rect(1, 5, 6, 5, '0').rect(5, 2, 10, 4, '0');
      s.put(14, 2, '5').put(1, 5, '5');
      s.put(2, 9, '<');
      return s.rows();
    },
    npcs: [
      ['jq_per_pile', '人形の山', 'mon:lonely_doll', 'jq_per_pile', 12, 3, { show: { all: [JQ_OPEN], not: [F('per', 'c3')] } }],
    ],
    chests: [{ id: 'jq_per_chest', x: 14, y: 4, gold: 2500 }],
  },
  // 会社員: ドゥナの すなかぜ便の 倉庫の 地下（散らばった 伝票）
  jq_biz_cellar: {
    name: 'すなかぜ便の倉庫の地下', bgm: 'cave', exit: [2, 8], arrive: [2.5, 7.4], indoor: true, roof: 'brown',
    rows: () => {
      const s = grid(15, 10, '#');
      s.rect(1, 1, 13, 8, '+');
      for (const [x, y] of [[1, 1], [2, 1], [5, 1], [6, 1], [12, 1], [13, 1], [13, 4], [13, 5], [8, 5], [9, 5]]) s.put(x, y, 'x');
      s.put(2, 8, '<');
      return s.rows();
    },
    npcs: [
      ['jq_biz_slips', '散らばった伝票', 'mon:fq_note', 'jq_biz_slips', 10, 3, { show: { all: [JQ_OPEN], not: [F('biz', 'c3')] }, solid: false }],
    ],
    chests: [{ id: 'jq_biz_chest', x: 12, y: 7, gold: 3000 }],
  },
};

// ───────────── 今の 町・フィールドに 足す 人と 物 ─────────────
// [マップ, id, 名前, 絵, だいほん, x, y, opts]（x, y の 近くの あいた ゆか。entry … 小さな ダンジョンの 入り口）
export const JQ_NPCS = [
  // ── 戦士: 竜守りの村（north）──
  ['north', 'jq_war_host', '村の老戦士ガンロク', 'oldman', 'jq_war_host', 58, 52, { show: OPEN }],
  ['north', 'jq_war_fence', 'こわれた柵', 'mon:fq_oasis_fence', 'jq_war_fence', 60, 64, { show: notDone('war') }],
  ['north', 'jq_war_forge', '村の鍛冶場の炉', 'mon:fq_fire_pile', 'jq_war_forge', 70, 56, { show: OPEN }],
  ['north', 'jq_war_wolves', '道をふさぐこおりオオカミ', 'mon:frost_wolf', 'jq_war_wolves', 45, 56, { show: until('war', 'c2') }],
  ['north', 'jq_war_cave_in', '雪のほら穴', 'mon:fq_dig_hole', 'jq_war_cave_in', 45, 64, { show: on('war'), entry: 'jq_war_cave' }],
  ['north', 'jq_war_kid1', '村の男の子', 'boy', 'jq_war_kid', 62, 60, { show: done('war'), wander: 1 }],
  ['north', 'jq_war_kid2', '村の女の子', 'girl', 'jq_war_kid', 56, 60, { show: done('war'), wander: 1 }],
  ['north', 'jq_war_youth', '見張りの若者', 'guard', 'jq_war_youth', 64, 65, { show: done('war') }],
  // ── 魔法使い: 星読みの里（hoshiyomi。人の 絵だけ）・書庫の 地下 ──
  ['hoshiyomi', 'jq_mag_host', '書庫番のマドカ', 'woman', 'jq_mag_host', 20, 11, { show: OPEN }],
  ['hoshiyomi', 'jq_mag_p1', '木の下の里の子ども', 'boy', 'jq_mag_p1', 35, 16, { show: notDone('mag') }],
  ['hoshiyomi', 'jq_mag_door', '書庫の地下の番人', 'elder', 'jq_mag_door', 24, 11, { show: OPEN, entry: 'jq_mag_vault' }],
  ['hoshiyomi', 'jq_mag_kid1', '本を読む子ども', 'boy', 'jq_mag_kid', 18, 13, { show: done('mag') }],
  ['hoshiyomi', 'jq_mag_kid2', '呪文を練習する子ども', 'girl', 'jq_mag_kid2', 23, 13, { show: done('mag') }],
  // ── 僧侶: ルミナの町（overworld）・町の 西の 古い お墓 ──
  ['overworld', 'jq_pri_host', '墓守のじいさんトマス', 'oldman', 'jq_pri_host', 33, 52, { show: OPEN }],
  ['overworld', 'jq_pri_box', '教会の古い木の箱', 'mon:fq_closet', 'jq_pri_box', 37, 52, { show: OPEN }],
  ['overworld', 'jq_pri_skel', 'さまようがいこつ剣士', 'mon:skeleton', 'jq_pri_skel', 24, 52, { show: until('pri', 'c2') }],
  ['overworld', 'jq_pri_crack', '古いお墓の地下への入り口', 'mon:fq_ghost_crack', 'jq_pri_crack', 22, 48, { show: on('pri'), entry: 'jq_pri_crypt' }],
  ['overworld', 'jq_pri_girl', '白い花を持った女の子', 'girl', 'jq_pri_girl', 26, 50, { show: done('pri') }],
  // ── 武闘家: 鉱山の町カナトコ（north）──
  ['north', 'jq_mon_host', '鉱夫のおかみさんイワ', 'woman', 'jq_mon_host', 124, 45, { show: OPEN }],
  ['north', 'jq_mon_beam', 'こわれたつっかえ棒', 'mon:fq_rail_broken', 'jq_mon_beam', 114, 33, { show: notDone('mon') }],
  ['north', 'jq_mon_moles', '地図をかかえた岩もぐら', 'mon:rock_mole', 'jq_mon_moles', 96, 46, { show: until('mon', 'c2') }],
  ['north', 'jq_mon_shaft', '古い第二坑道の入り口', 'mon:fq_dig_hole', 'jq_mon_shaft', 123, 34, { show: on('mon'), entry: 'jq_mon_mine' }],
  ['north', 'jq_mon_dad', '鉱夫のゴロ', 'merchant', 'jq_mon_dad', 122, 46, { show: done('mon') }],
  ['north', 'jq_mon_son', '鉱夫の息子コロ', 'boy', 'jq_mon_son', 126, 46, { show: done('mon') }],
  // ── 旅芸人: オアシスの村ハミル（south）──
  ['south', 'jq_per_host', '人形劇の座長ポポロ', 'bard', 'jq_per_host', 30, 28, { show: OPEN }],
  ['south', 'jq_per_stage', '人形劇の舞台', 'mon:fq_magic_stage', 'jq_per_stage', 34, 29, { show: OPEN }],
  ['south', 'jq_per_crabs', '人形をかかえた砂ガニ', 'mon:sand_crab', 'jq_per_crabs', 28, 49, { show: until('per', 'c2') }],
  ['south', 'jq_per_cave_in', '砂のほら穴', 'mon:fq_dig_hole', 'jq_per_cave_in', 49, 40, { show: on('per'), entry: 'jq_per_cave' }],
  ['south', 'jq_per_bossmon', '操り人形ピエロット', 'mon:jq_b_doll', 'jq_per_boss', 36, 31, { show: bossShow('per') }],
  ['south', 'jq_per_fan1', '人形劇のお客さん', 'boy', 'jq_per_fan', 33, 32, { show: done('per'), dir: 'up' }],
  ['south', 'jq_per_fan2', '人形劇のお客さん', 'girl', 'jq_per_fan', 36, 33, { show: done('per'), dir: 'up' }],
  // ── 会社員: 砂の港ドゥナ（duna）──
  ['duna', 'jq_biz_host', 'すなかぜ便の社長カルム', 'merchant', 'jq_biz_host', 41, 31, { show: OPEN }],
  ['duna', 'jq_biz_machine', '仕分けからくり', 'mon:fq_game_machine', 'jq_biz_machine', 37, 33, { show: { all: [JQ_OPEN], not: [F('biz', 'skill')] } }],
  ['duna', 'jq_biz_machine2', '仕分けからくり', 'mon:fq_game_machine', 'jq_biz_machine', 37, 33, { show: { all: [F('biz', 'boss')] } }],
  ['duna', 'jq_biz_bossmon', '暴走仕分けからくり', 'mon:jq_b_karakuri', 'jq_biz_boss', 37, 33, { show: bossShow('biz') }],
  ['duna', 'jq_biz_gobs', '歯車を持ったいたずらゴブリン', 'mon:goblin', 'jq_biz_gobs', 31, 39, { show: until('biz', 'c2'), solid: false }],
  ['duna', 'jq_biz_cellar_in', '倉庫の地下へのはしご', 'mon:c9ad_ladder', 'jq_biz_cellar_in', 48, 31, { show: on('biz'), entry: 'jq_biz_cellar' }],
  ['duna', 'jq_biz_worker1', '荷物を運ぶ社員', 'sailor', 'jq_biz_worker', 33, 32, { show: done('biz'), wander: 1 }],
  ['duna', 'jq_biz_worker2', '荷物を受け取った人', 'woman', 'jq_biz_worker2', 45, 33, { show: done('biz') }],
];
// 同じ いちに かさねて 置く 物（見た目の 入れかえ … もとの 物と 同じ 所）
const SAME_SPOT = { jq_biz_machine2: 'jq_biz_machine', jq_biz_bossmon: 'jq_biz_machine', ...JQ2_SAME_SPOT, ...JQ3_SAME_SPOT };
// J2・J3: 2回目の 6こ・3回目の 4こを まぜる（maps/job-quests2.js・maps/job-quests3.js）
Object.assign(JQ_ROOMS, JQ2_ROOMS, JQ3_ROOMS);
JQ_NPCS.push(...JQ2_NPCS, ...JQ3_NPCS);

// 入り口の 物の となりの 立てる 所（出口の 階だんから もどる 所）
function besideOf(m, x, y) {
  for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1], [1, 1], [-1, 1]]) {
    const tx = x + dx, ty = y + dy;
    const solid = TILE_INFO[m.tiles[ty * m.w + tx]]?.solid ?? true;
    if (!solid && !m.npcs.some((n) => Math.floor(n.x) === tx && Math.floor(n.y) === ty)) return { x: tx + 0.5, y: ty + 0.5 };
  }
  return { x: x + 0.5, y: y + 1.5 };
}

// 入り口 → 小さな ダンジョンの 着く 所（だいほんの teleport。attachJobQuests で うめる）
export const JQ_ENTRIES = {};

// maps/index.js の buildMaps から（ほかの マップが そろった あと・finishMap の 前）
export function attachJobQuests(maps) {
  const placed = {};
  for (const [mid, id, name, sprite, script, dx, dy, o] of JQ_NPCS) {
    const m = maps[mid];
    if (!m) continue;
    const { entry, fixed, ...opts } = o;
    const same = SAME_SPOT[id] && placed[SAME_SPOT[id]];
    // fixed … ずらさない（J2 の なぞなぞの かくし場所。目じるしの となり）
    const [x, y] = same ? [same.x, same.y] : fixed ? [dx, dy] : openSpot(m, dx, dy);
    placed[id] = { map: mid, x, y };
    m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
    if (entry) {
      const r = JQ_ROOMS[entry];
      const back = besideOf(m, x, y);
      JQ_ENTRIES[id] = { room: entry, x: r.arrive[0], y: r.arrive[1], back: { map: mid, ...back } };
    }
  }
  for (const [rid, r] of Object.entries(JQ_ROOMS)) {
    const ent = Object.values(JQ_ENTRIES).find((e) => e.room === rid);
    const back = ent?.back || { map: 'overworld', x: 56.5, y: 40.5 };
    maps[rid] = room(rid, r.name, r.rows(), {
      bgm: r.bgm, dark: !!r.dark, indoor: !!r.indoor, roof: r.roof,
      chests: r.chests || [],
      warps: [{ x: r.exit[0], y: r.exit[1], to: { map: back.map, x: back.x, y: back.y, dir: 'down' } }],
    });
    maps[rid].npcs = r.npcs.map(([id, name, sprite, script, x, y, o]) => npc(id, name, [x, y], sprite, script, { dir: 'down', ...o }));
  }
  return maps;
}
export const JQ_NPC_IDS = [...JQ_NPCS.map((r) => r[1]), ...Object.values(JQ_ROOMS).flatMap((r) => r.npcs.map((n) => n[0]))];
