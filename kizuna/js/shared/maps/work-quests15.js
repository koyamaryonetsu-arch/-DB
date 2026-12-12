// お仕事いらい板の たのまれごと 56〜58（第124回 A班。docs/plan-part4.md の 11-2）の 人・しらべる 所
//
// ・第4部 第2章 第1幕「食べ物の国」の より道。ワラビ村・ハーベスタに 人を 足すだけ
// ・だいほんは data/sidequests-work15.js（人の 絵は 今の 絵）
// ・56. ワラビ村の、よみがえる畑（気象予報士の 流れ。空と 畑の 天気。気象予報士 → お天気キャスター など）… 場面 0 の あと（c13a_start）から
//   57. 大食料庫の、合わない帳面（会社員の 流れ。たるの 数を 数える）… 場面 2 の あと（c13a_king）から
//   58. 収穫まつりの、大かまど（魔法使いの 流れ。酒場の 仲間〈魔法使い〉でも できる）… 場面 0 の あと から
//
// フラグは いらい 1つに 2こだけ（受けた・すんだ。引っこしコードを のばさない）
import { npc } from './npc.js?v=9d84e321cc0a';
import { C13A } from './c13a-flags.js?v=9d84e321cc0a';
import { C13A_MAP } from './c13a-names.js?v=9d84e321cc0a';

// ───────────── フラグ（セーブに のこるので かえない）─────────────
export const WQ15_OPEN = { wfield: C13A.start, tally: C13A.king, oven: C13A.start };
export const WQ15 = {
  wfieldStart: 'fq_wfield_start', wfieldDone: 'fq_wfield_done', // 56. よみがえる 畑
  tallyStart: 'fq_tally_start', tallyDone: 'fq_tally_done', // 57. 合わない 帳面
  ovenStart: 'fq_oven_start', ovenDone: 'fq_oven_done', // 58. 大がま
};

// [マップ, id, 名前, 絵, だいほん, x, y, opts, 出る フラグ]
const WORK15_NPCS = [
  // 56. ワラビ村: 畑の 人・空を 見る おばあさん（ヒント）
  [C13A_MAP.village, 'fq_wfield_host', '畑のおじさんムギオ', 'farmer', 'fq_wfield_host', 13, 14, { dir: 'down' }, WQ15_OPEN.wfield],
  [C13A_MAP.village, 'fq_wfield_v1', '空見のおばあさんクモネ', 'onsen_granny', 'fq_wfield_v1', 22, 12, { dir: 'down' }, WQ15_OPEN.wfield],
  // 57. ハーベスタ: 食料庫の 帳面係・パン屋の むすめ（ヒント）
  [C13A_MAP.town, 'fq_tally_host', '帳面係のカゾエ', 'sage', 'fq_tally_host', 37, 12, { dir: 'down' }, WQ15_OPEN.tally],
  [C13A_MAP.town, 'fq_tally_v1', 'たる運びのゴロン', 'carpenter', 'fq_tally_v1', 29, 12, { dir: 'down' }, WQ15_OPEN.tally],
  // 58. ハーベスタ: かまど番・まつりの 料理長（ヒント）
  [C13A_MAP.town, 'fq_oven_host', 'かま番のホムラ', 'smith', 'fq_oven_host', 8, 14, { dir: 'down' }, WQ15_OPEN.oven],
  [C13A_MAP.town, 'fq_oven_v1', 'まつりの料理長', 'cook', 'fq_oven_v1', 28, 22, { dir: 'down' }, WQ15_OPEN.oven],
];
export const WORK15_NPC_IDS = WORK15_NPCS.map((r) => r[1]);

// maps/c13a.js の attachC13a の あと
export function attachWorkQuests15(maps) {
  for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK15_NPCS) {
    const m = maps[mapId];
    if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
  }
  return maps;
}
