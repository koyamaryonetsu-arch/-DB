// お仕事いらい板の たのまれごと 53〜55（第123回 A班。docs/plan-part4.md の 9-2）の 人・しらべる 所
//
// ・第4部 第1章 第4幕「みなもとの約束」の より道。水の 都・かれ川の 村に 人を 足すだけ
// ・だいほんは data/sidequests-work14.js（人の 絵は 今の 絵）
// ・53. 都の子どもと、水のめぐり（先生の 流れ。小学校の先生 → ぬ〜べ〜 → 地獄先生 など）… 場面 0 の あと（c12d_start）から
//   54. かれ川の村の、水を分ける畑（カッパの 流れ。水と 畑に くわしい。カッパ → はなかっぱ など）… 場面 0 の あと から
//   55. かれ川の村の、重たい水がめ（戦士の 流れ。酒場の 仲間〈戦士〉でも できる）… 場面 0 の あと から
//
// フラグは いらい 1つに 2こだけ（受けた・すんだ。引っこしコードを のばさない）
import { npc } from './npc.js?v=8ca426d403f1';
import { C12D } from './c12d-flags.js?v=8ca426d403f1';
import { C12D_CAPITAL, C12D_VILLAGE } from './c12d-names.js?v=8ca426d403f1';

// ───────────── フラグ（セーブに のこるので かえない）─────────────
export const WQ14_OPEN = { cycle: C12D.start, kfield: C12D.start, jar: C12D.start };
export const WQ14 = {
  cycleStart: 'fq_cycle_start', cycleDone: 'fq_cycle_done', // 53. 水の めぐり
  kfieldStart: 'fq_kfield_start', kfieldDone: 'fq_kfield_done', // 54. 水を 分ける 畑
  jarStart: 'fq_jar_start', jarDone: 'fq_jar_done', // 55. 重たい 水がめ
};

// [マップ, id, 名前, 絵, だいほん, x, y, opts, 出る フラグ]
const WORK14_NPCS = [
  // 53. 水の 都: 学びやの 校長・雲を 見る おじいさん（ヒント）
  [C12D_CAPITAL, 'fq_cycle_host', '学びやの校長ナガレ', 'sage', 'fq_cycle_host', 23, 13, { dir: 'down' }, WQ14_OPEN.cycle],
  [C12D_CAPITAL, 'fq_cycle_v1', '雲見のおじいさんソラミ', 'oldman', 'fq_cycle_v1', 35, 28, { dir: 'down' }, WQ14_OPEN.cycle],
  // 54. かれ川の 村: 畑の 水番・キュウリ作りの おばさん（ヒント）
  [C12D_VILLAGE, 'fq_kfield_host', '畑の水番カブタ', 'farmer', 'fq_kfield_host', 15, 14, { dir: 'down' }, WQ14_OPEN.kfield],
  [C12D_VILLAGE, 'fq_kfield_v1', 'キュウリ作りのウリコ', 'woman', 'fq_kfield_v1', 12, 11, { dir: 'down' }, WQ14_OPEN.kfield],
  // 55. かれ川の 村: 水がめ運びの おばあさん・力自慢の 若者（ヒント）
  [C12D_VILLAGE, 'fq_jar_host', '水がめ運びのマツ', 'onsen_granny', 'fq_jar_host', 16, 7, { dir: 'down' }, WQ14_OPEN.jar],
  [C12D_VILLAGE, 'fq_jar_v1', '力自慢のタロ', 'carpenter', 'fq_jar_v1', 27, 13, { dir: 'down' }, WQ14_OPEN.jar],
];
export const WORK14_NPC_IDS = WORK14_NPCS.map((r) => r[1]);

// maps/c12d.js の attachC12d の あと
export function attachWorkQuests14(maps) {
  for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK14_NPCS) {
    const m = maps[mapId];
    if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
  }
  return maps;
}
