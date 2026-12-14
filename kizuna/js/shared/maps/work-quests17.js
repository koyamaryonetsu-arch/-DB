// お仕事いらい板の たのまれごと 62〜64（第126回 A班。docs/plan-part4.md の 13-2）の 人・しらべる 所
//
// ・第4部 第2章 第3幕「風の国」の より道。粉ひき村・ウィンデルに 人を 足すだけ
// ・だいほんは data/sidequests-work17.js（人の 絵は 今の 絵）
// ・62. 粉ひき村の、丘の小さな風車（気象予報士の 流れ。風の 向きを よむ）… 場面 0 の あと（c13c_start）から。とけると 丘の 小さな 風車が 回る
//   63. 粉ひき村の、焼きたてパン（料理人の 流れ。粉が ひけたら パンを 焼く）… 国の クリア（c13_act3。村の 風車が 回った あと）から
//   64. ウィンデルの、重い石うす（武闘家の 流れ。酒場の 仲間でも できる）… 場面 0 の あと から
//
// フラグは いらい 1つに 2こだけ（受けた・すんだ。引っこしコードを のばさない）
import { npc } from './npc.js?v=ef8d300b704d';
import { C13C } from './c13c-flags.js?v=ef8d300b704d';
import { C13C_MAP } from './c13c-names.js?v=ef8d300b704d';

// ───────────── フラグ（セーブに のこるので かえない）─────────────
export const WQ17_OPEN = { wvane: C13C.start, wbread: C13C.act3, wstone: C13C.start };
export const WQ17 = {
  wvaneStart: 'fq_wvane_start', wvaneDone: 'fq_wvane_done', // 62. 丘の 小さな 風車
  wbreadStart: 'fq_wbread_start', wbreadDone: 'fq_wbread_done', // 63. 焼きたて パン
  wstoneStart: 'fq_wstone_start', wstoneDone: 'fq_wstone_done', // 64. 重い 石うす
};

// [マップ, id, 名前, 絵, だいほん, x, y, opts, 出る フラグ]
const WORK17_NPCS = [
  // 62. 粉ひき村: 風車番の 娘・都の 空見（ヒント。ウィンデル）
  [C13C_MAP.village, 'fq_wvane_host', '風車番の娘フウカ', 'girl', 'fq_wvane_host', 4, 13, { dir: 'down' }, WQ17_OPEN.wvane],
  [C13C_MAP.town, 'fq_wvane_v1', '都の空見のハレマ', 'sage', 'fq_wvane_v1', 10, 6, { dir: 'down' }, WQ17_OPEN.wvane],
  // 63. 粉ひき村: パン焼きばあちゃん・都の パン職人（ヒント。ウィンデル）
  [C13C_MAP.village, 'fq_wbread_host', 'パン焼きばあちゃんコムギ', 'onsen_granny', 'fq_wbread_host', 21, 14, { dir: 'down' }, WQ17_OPEN.wbread],
  [C13C_MAP.town, 'fq_wbread_v1', '都のパン職人ムギオ', 'cook', 'fq_wbread_v1', 9, 30, { dir: 'down' }, WQ17_OPEN.wbread],
  // 64. ウィンデル: 石うす小屋の あるじ・力じまんの 若者（ヒント）
  [C13C_MAP.town, 'fq_wstone_host', '石うす小屋のガンジ', 'miner', 'fq_wstone_host', 34, 27, { dir: 'down' }, WQ17_OPEN.wstone],
  [C13C_MAP.town, 'fq_wstone_v1', '力自慢のリキ', 'boy', 'fq_wstone_v1', 27, 22, { dir: 'down' }, WQ17_OPEN.wstone],
];
export const WORK17_NPC_IDS = WORK17_NPCS.map((r) => r[1]);

// maps/c13c.js の attachC13c の あと
export function attachWorkQuests17(maps) {
  for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK17_NPCS) {
    const m = maps[mapId];
    if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
  }
  return maps;
}
