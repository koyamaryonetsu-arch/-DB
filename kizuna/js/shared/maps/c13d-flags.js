










export const PART4_C13D_OPEN = true;



export const C13D_NEED = ['c13_act1', 'c13_act2', 'c13_act3'];
export const C13D_ACT0 = 'c12_act4';


export const C13D = {
start: 'c13d_start', // 水の 都の 王の 間で 4つの 国の 使いの 話を 聞いた（題の 画面を 見た。場面 0。南の 門が 開く）
island: 'c13d_island', // 話し合いの 島で 4人の 王が 集まった（場面 1）
pocket: 'c13d_pocket', // 四つ角の 塔の とちゅうの 中ボスに 勝った（場面 2）
shadow: 'c13d_shadow', // 塔の 上の ボスに 勝った（場面 3〜4）
act4: 'c13_act4', // からっぽの 谷（場面 5・第4幕 クリア ＝ 第2章 クリア）
};
export const C13D_LINE = [C13D.start, C13D.island, C13D.pocket, C13D.shadow, C13D.act4];


export const C13D_ACT_TITLE = '四つの王の約束';
export const C13_END_TITLE = '第2章　四つの王国　完';




export const C13D_GO_OBJ = '水の都の、ミズハ王に会いに行こう';
export const C13D_END_OBJ = '空っぽの谷へ（続きはアップデートで！）';


export const C13D_REGION = 7; // 第4部の 魔物（第1章・第2章 第1〜3幕と 同じ 地方）
export const C13D_MON_PREFIX = 'c13d_';


export const C13D_BATTLE = { pocket: 'c13d_pocket', shadow: 'c13d_shadow' };


export const C13D_TABLE = { lake: 't13d_lake', tower: 't13d_tower' };

export const C13D_BOSS_ART = { shadow: 'c13d_shadow' };


export const C13D_BRACELET = 'c13d_bracelet';


export const C13D_LV = { lake: 144, tower: 145, pocket: 145, top: 146, shadow: 146 };


export const C13D_SHOP_RANK = 17;



export const C13D_TRACKS = {
open: 'c13_title', // 題の 画面（第2章　四つの王国。くり返さない）
lake: 'c13_lake', // まんなかの 湖（岸・島）
tower: 'c13_crossroad', // 四つ角の 塔（c13d_tower_1〜3・塔の 上 c13d_tower_top）
pocket: 'c12_pocket', // 中ボス（ポケット団。今 ある 曲）
council: 'c13_council', // 王たちの 話し合い（場面 0・3・5）
shadow: 'c13_shadow', // ボス（ほしがりの 影）
end: 'c13_ch2_end', // 第2章 完の 題（くり返さない）
};
export const C13D_TRACK_IDS = [...new Set(Object.values(C13D_TRACKS))];


export const C13D_BATTLE_B = { pocket: C13D_BATTLE.pocket, shadow: C13D_BATTLE.shadow };
export const C13D_TABLE_B = { lake: C13D_TABLE.lake, tower: C13D_TABLE.tower };

export const C13D_TRACKS_B = { pocket: C13D_TRACKS.pocket, shadow: C13D_TRACKS.shadow };

export const C13D_BG_B = { lake: 'c13d_lake', tower: 'c13d_tower', top: 'c13d_top' };
export const C13D_LV_B = { ...C13D_LV };

export const C13D_SHOWMON_B = { pocket: 'c13d_pocket', shadow: 'c13d_shadow', flee: 'c13d_shadow_flee', musa: 'c13d_musa', koji: 'c13d_koji', nyanji: 'c13d_nyanji' };

export const C13D_BRACELET_B = C13D_BRACELET;
