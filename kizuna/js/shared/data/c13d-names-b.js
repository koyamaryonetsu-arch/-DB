// 第4部 第2章 第4幕「四つの王の約束」B班（戦いと 品）の 名前の かりの 置き場（docs/plan-part4.md の 14-3・14-4）
// ※ ネタバレ注意。A班の maps/c13d-flags.js が できたら、A班が ここの 名前を flags に うつして、この ファイルを 消して よい
//   （第3幕と おなじ … B の ファイルは import の 行だけ かえる）
// 名前は A班の maps/c13d-flags.js と 同じ（そこから 読む。flags は ほかの ファイルを 読まない ので どこからでも 読める）
import { C13D_BATTLE, C13D_TABLE, C13D_TRACKS, C13D_LV, C13D_BRACELET } from '../maps/c13d-flags.js?v=1d3f4cc24102';
import { C13D_BOSS_MON } from '../maps/c13d-names.js?v=1d3f4cc24102';

// 決まった 戦いの id（A班の 台本は ['battle', id]）
//   pocket … 中ボス「ポケット団」さいごの 挑戦（四つ角の 塔の とちゅう。Lv145。3人。たおさない … みんな 目を 回すと 降参）
//   shadow … ボス「ほしがりの影」（塔の 上の 円い 部屋。Lv146。たおさない … HP 1 で 湖へ にげる）
export const C13D_BATTLE_B = { pocket: C13D_BATTLE.pocket, shadow: C13D_BATTLE.shadow };
// 魔物の 出る 表（A班の マップが 使う。ない 間は 'safe:wait'）
//   lake … まんなかの湖（船・岸・島の まわり）/ tower … 四つ角の塔（1〜3階）
export const C13D_TABLE_B = { lake: C13D_TABLE.lake, tower: C13D_TABLE.tower };
// 戦いの 曲（F班の id）… 中ボスは 第1章の ポケット団の 曲・ボスは 新しい 曲（しるしを うばった 数 … 戦いの pub の stolenSeals 0〜4）
export const C13D_TRACKS_B = { pocket: C13D_TRACKS.pocket, shadow: C13D_TRACKS.shadow };
// 戦いの 背景（client/render/c13d-bg.js）… 湖・塔の 中・塔の 上の 円い 部屋
export const C13D_BG_B = { lake: 'c13d_lake', tower: 'c13d_tower', top: 'c13d_top' };
// すすめ Lv（14-0。めやす 144〜146）
export const C13D_LV_B = { ...C13D_LV };
// フィールドの 絵（A班の 台本の showMon … maps/c13d-names.js の C13D_BOSS_MON）… 3人 そろった ポケット団・ほしがりの影・湖へ にげる 影・3人 1人ずつ（第1章の え）
export const C13D_SHOWMON_B = { pocket: C13D_BOSS_MON.pocket, shadow: C13D_BOSS_MON.shadow, flee: 'c13d_shadow_flee', musa: 'c13d_musa', koji: 'c13d_koji', nyanji: 'c13d_nyanji' };
// 第2章の 大事な 装備（物語の さいごに 4人の 王が 1人 1つ わたす。data/items-c13d.js）
export const C13D_BRACELET_B = C13D_BRACELET;
