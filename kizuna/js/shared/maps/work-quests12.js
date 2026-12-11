// お仕事いらい板の たのまれごと 47〜49（第121回 A班。docs/plan-part4.md の 7-2）の 人・しらべる 所
//
// ・第4部 第1章 第2幕「大うずの帯」の より道。人魚の 岩場・灯台の 小島・しおさいの 港に 人を 足すだけ
// ・だいほんは data/sidequests-work12.js（人の 絵は render/c12b-npc-art.js と 今の 絵）
// ・47. 人魚の子どもと、新しい歌（歌の 流れ。アイドル → スーパースター → 星の歌姫 など）… 声が もどった あと（c12b_voice）から
//   48. しずんだ海賊船の、宝の地図（海賊の 流れ。海賊 → 海賊王 など）… 灯台もりに 話を 聞いた あと（c12b_keeper）から
//   49. 港の荷物の、帳面（会社員の 流れ。会社員 → 設備屋・社畜・部長 など）… しおさいの 港に 着いた あと（c12_act2）から
//
// フラグは いらい 1つに 2こだけ（受けた・すんだ。引っこしコードを のばさない）
import { npc } from './npc.js?v=8f5a51317fe5';
import { C12B } from './c12b-flags.js?v=8f5a51317fe5';
import { C12B_MAP } from './c12b-names.js?v=8f5a51317fe5';
import { REEF_POS12B, LIGHT_POS12B, TOWN_POS12B } from './c12b-rows.js?v=8f5a51317fe5';

// ───────────── フラグ（セーブに のこるので かえない）─────────────
export const WQ12_OPEN = { song: C12B.voice, pirate: C12B.keeper, ledger: C12B.act2 };
export const WQ12 = {
  songStart: 'fq_song_start', songDone: 'fq_song_done', // 47. 人魚の 歌
  pirateStart: 'fq_pirate_start', pirateDone: 'fq_pirate_done', // 48. 海賊の 宝の 地図
  ledgerStart: 'fq_ledger_start', ledgerDone: 'fq_ledger_done', // 49. 港の 荷物の 帳面
};

const K = REEF_POS12B.kids, L = LIGHT_POS12B, Tw = TOWN_POS12B;
// [マップ, id, 名前, 絵, だいほん, x, y, opts, 出る フラグ]
const WORK12_NPCS = [
  // 47. 人魚の 岩場: 人魚の 子ども 2人
  [C12B_MAP.reef, 'fq_song_host', '人魚の子どもミルル', 'c12b_merkid', 'fq_song_host', K[0].x, K[0].y, { dir: 'down' }, WQ12_OPEN.song],
  [C12B_MAP.reef, 'fq_song_v1', '人魚の子どもポポ', 'c12b_merkid2', 'fq_song_v1', K[1].x, K[1].y, { dir: 'left' }, WQ12_OPEN.song],
  // 48. 灯台の 小島: 灯台もりの 孫・つり人
  [C12B_MAP.light, 'fq_pirate_host', '灯台守の孫ナギ', 'boy', 'fq_pirate_host', L.nagi.x, L.nagi.y, { dir: 'down' }, WQ12_OPEN.pirate],
  [C12B_MAP.light, 'fq_pirate_v1', 'つり好きのモリじい', 'fisher', 'fq_pirate_v1', 5, 11, { dir: 'right' }, WQ12_OPEN.pirate],
  // 49. しおさいの 港: 荷物係・荷物はこび
  [C12B_MAP.town, 'fq_ledger_host', '港の荷物係ソロバ', 'banker', 'fq_ledger_host', Tw.clerk.x, Tw.clerk.y, { dir: 'down' }, WQ12_OPEN.ledger],
  [C12B_MAP.town, 'fq_ledger_v1', '荷物運びのガッツ', 'sailor', 'fq_ledger_v1', 7, 18, { dir: 'up' }, WQ12_OPEN.ledger],
];
export const WORK12_NPC_IDS = WORK12_NPCS.map((r) => r[1]);

// maps/c12b.js の attachC12b の あと
export function attachWorkQuests12(maps) {
  for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK12_NPCS) {
    const m = maps[mapId];
    if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
  }
  return maps;
}
