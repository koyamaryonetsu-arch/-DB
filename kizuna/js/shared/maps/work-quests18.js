// お仕事いらい板の たのまれごと 65〜67（第127回 A班。docs/plan-part4.md の 14-2）の 人・しらべる 所
//
// ・第4部 第2章 第4幕「四つの王の約束」の より道。話し合いの 島・水の 都・湖の 北の 岸・4つの 国の 町に 人を 足すだけ
// ・だいほんは data/sidequests-work18.js（人の 絵は 今の 絵）
// ・65. 話し合いの島の、王さまの席（小学校の先生の 流れ。席の ならび・話す じゅん・聞き方）… 場面 1 の あと（c13d_island）から
//   66. 四つの国の、話し合いの下準備（会社員の 流れ。4つの 国の 町の 人に 話を 聞く。船・ルーラで）… 場面 0 の あと（c13d_start）から
//   67. まんなかの湖の、渡し守（僧侶の 流れ。酒場の 仲間でも できる。いたむ 所の 手当て）… 場面 0 の あと から
//
// フラグは いらい 1つに 2こだけ（受けた・すんだ。引っこしコードを のばさない）
import { npc } from './npc.js?v=5d184df73fa2';
import { openSpot } from './labyrinth.js?v=5d184df73fa2';
import { C13D } from './c13d-flags.js?v=5d184df73fa2';
import { C13D_MAP, C13D_CAPITAL } from './c13d-names.js?v=5d184df73fa2';
import { LAKE_POS13D } from './c13d-rows.js?v=5d184df73fa2';

// ───────────── フラグ（セーブに のこるので かえない）─────────────
export const WQ18_OPEN = { dseat: C13D.island, dprep: C13D.start, dferry: C13D.start };
export const WQ18 = {
  dseatStart: 'fq_dseat_start', dseatDone: 'fq_dseat_done', // 65. 王さまの 席
  dprepStart: 'fq_dprep_start', dprepDone: 'fq_dprep_done', // 66. 話し合いの 下準備
  dferryStart: 'fq_dferry_start', dferryDone: 'fq_dferry_done', // 67. 渡し守
};

// [マップ, id, 名前, 絵, だいほん, x, y, opts, 出る フラグ]（fixed … その いちに 置く。ほかは 近くの あいた ゆかを さがす）
const WORK18_NPCS = [
  // 65. 話し合いの 島: 島の 世話係（島の 西）・水の 都の 先生（ヒント）
  [C13D_MAP.lake, 'fq_dseat_host', '島の世話係トモエ', 'woman', 'fq_dseat_host', 22, 26, { dir: 'right', fixed: true }, WQ18_OPEN.dseat],
  [C13D_CAPITAL, 'fq_dseat_v1', '都の先生カナデ', 'sage', 'fq_dseat_v1', 13, 13, { dir: 'down' }, WQ18_OPEN.dseat],
  // 66. 水の 都: 王の 書記官（たのむ 人）・ハーベスタ・ランプール・ウィンデルの 人（ヒント 1つずつ）
  [C13D_CAPITAL, 'fq_dprep_host', '王の書記官フミ', 'maid', 'fq_dprep_host', 27, 13, { dir: 'down' }, WQ18_OPEN.dprep],
  ['c13a_town', 'fq_dprep_v1', 'ハーベスタの帳場係', 'merchant', 'fq_dprep_v1', 20, 22, { dir: 'down' }, WQ18_OPEN.dprep],
  ['c13b_town', 'fq_dprep_v2', 'ランプールの時計番', 'oldman', 'fq_dprep_v2', 20, 22, { dir: 'down' }, WQ18_OPEN.dprep],
  ['c13c_town', 'fq_dprep_v3', 'ウィンデルの記録係', 'sage', 'fq_dprep_v3', 18, 22, { dir: 'down' }, WQ18_OPEN.dprep],
  // 67. 湖の 北の 岸: 渡し守・水の 都の 薬師（ヒント）
  [C13D_MAP.lake, 'fq_dferry_host', '渡し守のじいさんロウ', 'oldman', 'fq_dferry_host', LAKE_POS13D.ferry.x, LAKE_POS13D.ferry.y, { dir: 'down', fixed: true }, WQ18_OPEN.dferry],
  [C13D_CAPITAL, 'fq_dferry_v1', '都の薬師シズエ', 'priestess', 'fq_dferry_v1', 34, 27, { dir: 'down' }, WQ18_OPEN.dferry],
];
export const WORK18_NPC_IDS = WORK18_NPCS.map((r) => r[1]);

// maps/c13d.js の attachC13d の あと
export function attachWorkQuests18(maps) {
  for (const [mapId, id, name, sprite, script, x0, y0, o, open] of WORK18_NPCS) {
    const m = maps[mapId];
    if (!m) continue;
    const { fixed, ...opts } = o;
    const [x, y] = fixed ? [x0, y0] : openSpot(m, x0, y0);
    m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
  }
  return maps;
}
