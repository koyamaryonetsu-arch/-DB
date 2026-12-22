










export const PART4_C12D_OPEN = true;


export const C12D_ACT0 = 'c12_act3';


export const C12D = {
start: 'c12d_start', // 都の 城で おこった 王と 早馬の 知らせ（題の 画面を 見た。場面 0）
secret: 'c12d_secret', // 城の 古い 部屋で 王の 昔の 話を 聞いた（山の 入口が 開く。場面 1）
pocket: 'c12d_pocket', // みなもとの 山の とちゅうの 中ボスに 勝った（場面 2）
gabryu: 'c12d_gabryu', // みなもと湖の ボスに 勝った（竜は ねむそう。場面 3）
share: 'c12d_share', // 湖の 水を わけあった（村の 人と 王が 来た。場面 4）
act4: 'c12_act4', // 都の 広場で 約束（場面 5・第4幕 クリア・第1章 クリア）
};
export const C12D_LINE = [C12D.start, C12D.secret, C12D.pocket, C12D.gabryu, C12D.share, C12D.act4];


export const C12D_ACT_TITLE = 'みなもとの約束';
export const C12_END_TITLE = '第1章　海の向こうへ　完';


export const C12D_REGION = 7; // 第4部の 魔物（第1〜3幕と 同じ 地方）
export const C12D_MON_PREFIX = 'c12d_';


export const C12D_BATTLE = { pocket: 'c12d_pocket', gabryu: 'c12d_gabryu' };

export const C12D_TABLE = { mt: 't12d_mt', lake: 't12d_lake' };


export const C12D_NECKLACE = 'c12d_necklace';



export const C12D_TRACKS = {
open: 'c12_aqua', // 題の 画面（都の 城の 中。今 ある 曲）
capital: 'c12_aqua', // 水の 都・城・古い 部屋
mt: 'c12_mt', // みなもとの 山（洞窟。c12d_mt_1〜4 で 深さ … 上の 階ほど 明るく 広がる。F班）
lake: 'c12_mt', // みなもと湖（山の 上。階の 名前で ない ので 強さ 1 … F班）
pocket: 'c12_pocket', // 中ボス（ポケット団。今 ある 曲）
gabryu: 'c12_gabryu', // ボス（竜が 目を さます 所から）
promise: 'c12_promise', // 分け合う 場面（場面 4・5。くり返さない）
end: 'c12_ch1_end', // 題「第1章　海の向こうへ　完」（くり返さない）
};
export const C12D_TRACK_IDS = [...new Set(Object.values(C12D_TRACKS))];


export const C12D_BATTLE_B = { pocket: C12D_BATTLE.pocket, gabryu: C12D_BATTLE.gabryu };
export const C12D_TABLE_B = { mt: C12D_TABLE.mt, lake: C12D_TABLE.lake };

export const C12D_TRACKS_B = { pocket: C12D_TRACKS.pocket, gabryu: C12D_TRACKS.gabryu };

export const C12D_BG_B = { mt: 'c12d_cave', lake: 'c12d_lake' };


export const C12D_LV = { mt: 133, pocket: 134, gabryu: 135 };
export const C12D_LV_B = { ...C12D_LV };
export const C12D_NECKLACE_B = C12D_NECKLACE;
