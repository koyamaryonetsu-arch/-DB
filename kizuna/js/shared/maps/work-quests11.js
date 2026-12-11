// お仕事いらい板の たのまれごと 44〜46（第120回 A班。docs/plan-part4.md の 6-2）の 人・しらべる 所
//
// ・第4部 第1章 第1幕「流れついた手紙」の より道。カモメ港（風の海 sea）の 工房の さん橋・港の 砂はま・オルカじいさんの 工房に 人を 足すだけ
//   （港の 形・人・宝箱・とびらは かえない。工房の 古い ポンプは maps/c12a.js が 置く）
// ・だいほんは data/sidequests-work11.js（人の 絵は render/c12a-npc-art.js の c12a_chef・c12a_kid と 今の 絵）
// ・44. 船のコックの、うでだめし（料理人の 流れ。料理人 → パティシエ → 三ツ星シェフ → 五つ星シェフ）
//   45. 工房の、古いポンプ（設備屋の 流れ。設備屋 → ryonetsu → 天才しせつ管理者）
//   46. 港の子どもと、うずのなぞなぞ（先生の 流れ。小学校の先生 → ぬ〜べ〜 → じごく先生）
// ・どれも オルカじいさんに 材料を たのまれた あと（c12a_orca）から。はり紙も その時から（open）
//
// フラグは いらい 1つに 2こだけ（受けた・すんだ。引っこしコードを のばさない）
import { npc } from './npc.js?v=bd2ce6914a77';
import { C12A } from './c12a-flags.js?v=bd2ce6914a77';
import { C12A_MAP, C12A_SEA } from './c12a-names.js?v=bd2ce6914a77';

// ───────────── フラグ（セーブに のこるので かえない）─────────────
export const WQ11_OPEN = C12A.orca;
export const WQ11 = {
  galleyStart: 'fq_galley_start', galleyDone: 'fq_galley_done', // 44. 船の コック
  pumpStart: 'fq_pump_start', pumpDone: 'fq_pump_done', // 45. 古い ポンプ
  uzuStart: 'fq_uzu_start', uzuDone: 'fq_uzu_done', // 46. うずの なぞなぞ
};

const shown = { all: [WQ11_OPEN] };
// [マップ, id, 名前, 絵, だいほん, x, y, opts]
const WORK11_NPCS = [
  // 44. 工房の さん橋: 港の コック長・2人
  [C12A_SEA, 'fq_galley_host', '港のコック長ブイヤ', 'c12a_chef', 'fq_galley_host', 50, 36, { dir: 'left' }],
  [C12A_SEA, 'fq_galley_v1', 'もと船のコックのシオじい', 'old_sailor', 'fq_galley_v1', 44, 33, { dir: 'down' }],
  [C12A_SEA, 'fq_galley_v2', '見習い船乗りのカッパ', 'sailor', 'fq_galley_v2', 50, 39, { dir: 'left' }],
  // 45. 工房の 中: 見習いの ピコ（ポンプの 部屋）・工房の 前の おばあさん
  [C12A_MAP.house, 'fq_pump_host', '見習い大工のピコ', 'c12a_kid', 'fq_pump_host', 12, 1, { dir: 'down' }],
  [C12A_MAP.house, 'fq_pump_v1', '井戸ほりのおばさんドボン', 'woman', 'fq_pump_v1', 12, 7, { dir: 'down' }],
  // 46. 港の 南の 砂はま（東の はし）: 子どもたち
  [C12A_SEA, 'fq_uzu_host', '港の子どものリク', 'c12a_kid', 'fq_uzu_host', 36, 47, { dir: 'down' }],
  [C12A_SEA, 'fq_uzu_v1', '港の子どものルル', 'girl', 'fq_uzu_v1', 38, 47, { dir: 'down' }],
  [C12A_SEA, 'fq_uzu_v2', '漁師のおかみさん', 'woman', 'fq_uzu_v2', 34, 47, { dir: 'down' }],
];
export const WORK11_NPC_IDS = WORK11_NPCS.map((r) => r[1]);

// maps/c12a.js の attachC12a の あと（工房が できた あと）
export function attachWorkQuests11(maps) {
  for (const [mapId, id, name, sprite, script, x, y, opts] of WORK11_NPCS) {
    const m = maps[mapId];
    if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: shown }));
  }
  // 古い ポンプは maps/c12a.js が 工房に 置いて いる（fq_pump_spot）
  return maps;
}
