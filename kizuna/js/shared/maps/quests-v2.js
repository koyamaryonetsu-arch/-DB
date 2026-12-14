// より道 2.0「攻めの クエスト」（docs/plan-quests-v2.md）の 人・しらべる 所・手配書の 板
//
// ・今の 町に 人と 物を 足す だけ（物語の マップ・台本は かえない）。だいほんは data/quests-v2-scripts.js
// ・出会いの 人は、出会った あと（q<id>m）から 町に 立つ。「あとで」の 間は 頭の 上に「！」（bang。client/field.js）
// ・しらべる 所は 受けて いる 間（q<id>s）だけ 出る（やめると 消える）
// ・手配書の 板: ルミナの町（お仕事いらい板の となり）・しおさいの港（大陸。手配書の 係の 人）
import { npc } from './npc.js?v=ef8d300b704d';
import { openSpot } from './labyrinth.js?v=ef8d300b704d';
import { QV_MEET, qvFlag } from '../data/quests-v2.js?v=ef8d300b704d';

const met = (id) => ({ all: [qvFlag.met(id)] });
const on = (id) => ({ all: [qvFlag.on(id)] });
// 「！」… 出会って まだ 受けて いない（あとで・やめた）
const bang = (id) => ({ all: [qvFlag.met(id)], not: [qvFlag.on(id), qvFlag.done(id)] });

// [マップ, id, 名前, 絵, だいほん, x, y, opts]（fixed … その いちに 置く。ほかは 近くの あいた ゆかを さがす）
export const QV_NPCS = [
  // A1. カモメ港（港の 広場）と 灯台島
  ['sea', 'qv_a1_gen', '灯台の発電機', 'mon:fq_unit', 'qv_a1_gen', 59, 13, { show: on('a1'), fixed: true }],
  ['sea', 'qv_a1_panel', '灯台の配電盤', 'mon:fq_panel', 'qv_a1_panel', 71, 16, { show: on('a1'), fixed: true }],
  // A2. 白雪の里（千年前）: 雪の つもった 所 3つ
  ['c7i_snow', 'qv_a2_snow1', 'ふわふわの雪', 'mon:qv_snow_pile', 'qv_a2_snow1', 53, 60, { show: on('a2'), solid: false }],
  ['c7i_snow', 'qv_a2_snow2', 'さらさらの雪', 'mon:qv_snow_pile', 'qv_a2_snow2', 66, 61, { show: on('a2'), solid: false }],
  ['c7i_snow', 'qv_a2_snow3', 'きらきらの雪', 'mon:qv_snow_pile', 'qv_a2_snow3', 74, 53, { show: on('a2'), solid: false }],
  // A3. 止まり木の島: 材料 3つ
  ['c11a_perch', 'qv_a3_item1', '星の木の実', 'mon:c9ad_glint', 'qv_a3_item1', 3, 13, { show: on('a3'), solid: false }],
  ['c11a_perch', 'qv_a3_item2', '雲のわた', 'mon:c9ad_glint', 'qv_a3_item2', 22, 9, { show: on('a3'), solid: false }],
  ['c11a_perch', 'qv_a3_item3', '光る水', 'mon:c9ad_glint', 'qv_a3_item3', 14, 15, { show: on('a3'), solid: false }],
  // A4. 水の都アクアリア: 大会の 司会・水おけを 運ぶ 人 3人（第4部の 町は 人の 絵だけ … test/c12c-a.test.js の きまり）
  ['c12c_capital', 'qv_a4_mc', '大会の司会ナガシマ', 'merchant', 'qv_a4_mc', 16, 18, { show: met('a4') }],
  ['c12c_capital', 'qv_a4_pail1', '水おけを運ぶ船頭', 'sailor', 'qv_a4_pail1', 6, 26, { show: on('a4') }],
  ['c12c_capital', 'qv_a4_pail2', '水おけを運ぶメイド', 'maid', 'qv_a4_pail2', 33, 26, { show: on('a4') }],
  ['c12c_capital', 'qv_a4_pail3', '水おけを運ぶ農家の人', 'farmer', 'qv_a4_pail3', 20, 12, { show: on('a4') }],
  // A5. ハーベスタ: 子ども会議に 集める 子ども 3人（第127回 A班。第4部の 町は 人の 絵だけ）
  ['c13a_town', 'qv_a5_kid1', 'かくれんぼの子', 'boy', 'qv_a5_kid1', 6, 14, { show: on('a5') }],
  ['c13a_town', 'qv_a5_kid2', 'おままごとの子', 'girl', 'qv_a5_kid2', 32, 16, { show: on('a5') }],
  ['c13a_town', 'qv_a5_kid3', '虫とりの子', 'boy', 'qv_a5_kid3', 14, 27, { show: on('a5') }],
  // B. 手配書の 板（ルミナの町の 広場・お仕事いらい板の となり ／ しおさいの港）
  ['overworld', 'qv_board', '手配書の板', 'mon:qv_board', 'qv_board', 57, 40, { show: { all: ['c5_clear'] }, fixed: true }],
  ['c12b_town', 'qv_board2', '手配書の係ハリガミ', 'peddler', 'qv_board2', 15, 10, { show: { all: ['c12_act3'] }, fixed: true }],
];

// maps/index.js の buildMaps から（ほかの マップが そろった あと・finishMap の 前）
export function attachQuestsV2(maps) {
  // 出会いの 人（出会った あとから 町に 立つ。「あとで」の 間は「！」）
  for (const q of QV_MEET) {
    const m = maps[q.map];
    if (!m) continue;
    const [x, y] = openSpot(m, q.spot[0], q.spot[1]);
    const n = npc(q.npc, q.who, [x, y], q.sprite, q.npc, { dir: 'down', show: met(q.id) });
    n.bang = bang(q.id);
    m.npcs.push(n);
  }
  for (const [mid, id, name, sprite, script, dx, dy, o] of QV_NPCS) {
    const m = maps[mid];
    if (!m) continue;
    const { fixed, ...opts } = o;
    const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
    m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
  }
  return maps;
}
export const QV_NPC_IDS = [...QV_MEET.map((q) => q.npc), ...QV_NPCS.map((r) => r[1])];
