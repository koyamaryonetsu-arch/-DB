// より道 2.0「攻めの クエスト」（docs/plan-quests-v2.md）の 人・しらべる 所・手配書の 板
//
// ・今の 町に 人と 物を 足す だけ（物語の マップ・台本は かえない）。だいほんは data/quests-v2-scripts.js
// ・出会いの 人は、出会った あと（q<id>m）から 町に 立つ。「あとで」の 間は 頭の 上に「！」（bang。client/field.js）
// ・しらべる 所は 受けて いる 間（q<id>s）だけ 出る（やめると 消える）
// ・手配書の 板: ルミナの町（南門の 内がわ。お仕事いらい板は 広場の 北東）・しおさいの港（大陸。手配書の 係の 人）
import { npc } from './npc.js';
import { PART4_C14B_OPEN } from './c14b-flags.js';
import { PART4_C14C_OPEN } from './c14c-flags.js';
import { A11 } from '../data/quests-v2-c14c.js';
import { PART5_C15A_OPEN } from './c15a-flags.js';
import { C15A_QV_NPCS } from './c15a-quests.js';
import { openSpot } from './labyrinth.js';
import { QV_MEET, qvFlag } from '../data/quests-v2.js';
import { QB_EXTRA } from '../data/quests-b.js'; // 第142回 Q: おわった あとの 町と 洞窟

// 第140回 A班: wait の ある 出会いは、その フラグから「！」で 待って いる（出会う 前でも）
//   第142回 Q: rect・calm の ある 新しい 物で 夜だけの 物（流れ星）は、その 人も 夜だけ 立つ（昼に「！」を 出さない）
const here = (q) => (q.wait ? { all: q.calm && q.night ? [q.wait, '@night'] : [q.wait], ...(q.until ? { not: [q.until] } : {}) } : met(q.id)); // until … この 印が ついたら いなくなる（第159回）
const waiting = (q) => (q.wait ? { all: [q.wait], not: [qvFlag.on(q.id), qvFlag.done(q.id), ...(q.until ? [q.until] : [])] } : bang(q.id));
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
  // A6. 谷の 村の お皿の 持ち主（四つの 国の お年より。受けて いる 間。ヒカリと フウは おわった あと ランプールで いっしょに いる）
  ['c12c_capital', 'qv_a6_nami', '編み物のナミばあさん', 'onsen_granny', 'qv_a6_nami', 9, 25, { show: on('a6') }],
  ['c13a_town', 'qv_a6_mugi', 'ひなたのムギじいさん', 'oldman', 'qv_a6_mugi', 16, 28, { show: on('a6') }],
  ['c13b_town', 'qv_a6_hikari', '窓辺のヒカリばあさん', 'onsen_granny', 'qv_a6_hikari', 30, 25, { show: on('a6') }],
  ['c13c_town', 'qv_a6_fuu', '元パン屋のフウじいさん', 'oldman', 'qv_a6_fuu', 24, 25, { show: on('a6') }],
  ['c13b_town', 'qv_a6_hikari2', 'ヒカリばあさん', 'onsen_granny', 'qv_a6_pair', 31, 26, { show: { all: [qvFlag.done('a6')] } }],
  ['c13b_town', 'qv_a6_fuu2', 'フウじいさん', 'oldman', 'qv_a6_pair', 32, 26, { show: { all: [qvFlag.done('a6')] } }],
  // A7. ウィンデル: 飛んだ お弁当 3つ（木の 上・花の 中・カラス）
  ['c13c_town', 'qv_a7_box1', '木にひっかかったお弁当', 'mon:c9ad_glint', 'qv_a7_box1', 2, 24, { show: on('a7'), solid: false }],
  ['c13c_town', 'qv_a7_box2', '草の中のお弁当', 'mon:c9ad_glint', 'qv_a7_box2', 36, 15, { show: on('a7'), solid: false }],
  ['c13c_town', 'qv_a7_box3', 'お弁当をつかんだカラス', 'mon:c13c_crow', 'qv_a7_box3', 22, 29, { show: on('a7') }],
  // A8. ランプール: 幻灯機・空気の 筒・けむり出し
  ['c13b_town', 'qv_a8_spot1', '熱い幻灯機', 'mon:c9ad_glint', 'qv_a8_spot1', 27, 24, { show: on('a8'), solid: false }],
  ['c13b_town', 'qv_a8_spot2', '空気の筒の口', 'mon:c9ad_glint', 'qv_a8_spot2', 22, 27, { show: on('a8'), solid: false }],
  ['c13b_town', 'qv_a8_spot3', '劇場のうらのけむり出し', 'mon:c9ad_glint', 'qv_a8_spot3', 31, 28, { show: on('a8'), solid: false }],
  // A9. 忘れ物の 持ち主（今。受けて いる 間。第146回 A班）
  ...(PART4_C14B_OPEN ? [
    ['c12c_capital', 'qv_a9_nami', '編み物のナミばあさん', 'onsen_granny', 'qv_a9_nami', 9, 25, { show: on('a9') }],
    ['c13a_town', 'qv_a9_mugi', 'ひなたのムギじいさん', 'oldman', 'qv_a9_mugi', 16, 28, { show: on('a9') }],
  ] : []),
  // A11. 返しに 来た 4人と、待って いる 人（第147回 A役）
  ...(PART4_C14C_OPEN ? A11.flatMap((e) => [
    [e.map, e.id, e.name, e.art, e.id, ...e.at, { show: on('a11') }],
    [e.map, `${e.id}_to`, e.who, e.sprite, `${e.id}_to`, ...e.to, { show: on('a11') }],
  ]) : []),
  ...(PART5_C15A_OPEN ? C15A_QV_NPCS : []), // 第150回: 第5部 第1章 第1幕（a14〜a16）
  // B. 手配書の 板（ルミナの町の 南門の 内がわ・西の 草の 上 ／ しおさいの港）
  //   x の 0.4 … 絵の はば（28）が 西の 家の かべに かからない ように、少し 道の ほうへ（ふさぐ マスは 53 だけ）
  ['overworld', 'qv_board', '手配書の板', 'mon:qv_board', 'qv_board', 53.4, 52, { show: { all: ['c5_clear'] }, fixed: true }],
  ['c12b_town', 'qv_board2', '手配書の係ハリガミ', 'peddler', 'qv_board2', 15, 10, { show: { all: ['c12_act3'] }, fixed: true }],
];

// maps/index.js の buildMaps から（ほかの マップが そろった あと・finishMap の 前）
export function attachQuestsV2(maps) {
  // 出会いの 人（出会った あとから 町に 立つ。「あとで」の 間は「！」）
  for (const q of QV_MEET) {
    const m = maps[q.map];
    if (!m) continue;
    const [x, y] = openSpot(m, q.spot[0], q.spot[1], null, true);
    const n = npc(q.npc, q.who, [x, y], q.sprite, q.npc, { dir: 'down', show: here(q) });
    n.bang = waiting(q);
    if (q.scale) { n.scale = q.scale; n.big = true; } // 大きい 人（ガリガン。第146回）
    m.npcs.push(n);
  }
  for (const [mid, id, name, sprite, script, dx, dy, o] of QV_NPCS) {
    const m = maps[mid];
    if (!m) continue;
    const { fixed, ...opts } = o;
    const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
    m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
  }
  // 返しに 行って いる 間、いつもの 所の 本人は 立たない（同じ人が 2人 いない ように）
  if (PART4_C14C_OPEN) for (const e of A11) for (const n of maps[e.map]?.npcs || []) if (n.sprite === e.art && !n.id.startsWith('qv_')) n.show = { ...(n.show || {}), not: [...(n.show?.not || []), qvFlag.on('a11')] };
  for (const e of QB_EXTRA) {
    const m = maps[e.map];
    if (!m) continue;
    m.npcs.push(npc(e.id, e.name, openSpot(m, e.x, e.y), e.sprite, e.id, { dir: 'down', show: e.show, ...(e.soft ? { solid: false } : {}) }));
  }
  return maps;
}
export const QV_NPC_IDS = [...QV_MEET.map((q) => q.npc), ...QV_NPCS.map((r) => r[1]), ...QB_EXTRA.map((e) => e.id)];
