









export const PART4_C13B_OPEN = true;


export const C13B_ACT0 = 'c12_act4';


export const C13B = {
start: 'c13b_start', // 灯りの都 ランプールに 着いた（題の 画面を 見た。場面 0〜1）
queen: 'c13b_queen', // 城で ルミエラ女王の 話を 聞いた（場面 2）
village: 'c13b_village', // よいやみ村で 子どもたちと おばあさんの 話を 聞いた（森の 門が 開く。朝日のかけらの うわさ。場面 3）
franken: 'c13b_franken', // 伯爵の 城の 中ボスに 勝った（場面 4）
dracul: 'c13b_dracul', // 城の 塔の 上の ボスに 勝った（場面 5）
act2: 'c13_act2', // 夜を わけあう（場面 6・第2幕 クリア ＝ 明かりの国 クリア）
};
export const C13B_LINE = [C13B.start, C13B.queen, C13B.village, C13B.franken, C13B.dracul, C13B.act2];


export const C13B_ACT_TITLE = '明かりの国';
export const C13B_KINGDOM = '明かりの国'; // 目標の「残り：…」に 出す 国の 名前


export const C13B_REGION = 7; // 第4部の 魔物（第1章・第2章 第1幕と 同じ 地方）
export const C13B_MON_PREFIX = 'c13b_';


export const C13B_BATTLE = { franken: 'c13b_franken', dracul: 'c13b_dracul' };


export const C13B_TABLE = { road: 't13b_road', village: 't13b_village', castle: 't13b_castle' };

export const C13B_BOSS_ART = { franken: 'c13b_franken', dracul: 'c13b_dracul' };




export const C13B_DAWN_ITEM = 'c13b_dawn';


export const C13B_LV = { road: 139, village: 140, castle: 140, franken: 140, tower: 141, dracul: 141 };


export const C13B_SHOP_RANK = 17;




export const C13B_TRACKS = {
open: 'c13_title', // 題の 画面（第2章　四つの王国。くり返さない）
road: 'c13_dusk', // 北の 暗い 道
town: 'c13_lamp', // 灯りの都 ランプール（城の 中も）
village: 'c9b_village', // よいやみ村（今 ある ヒカリゴケの里の 曲）
cliff: 'c13_dusk', // 東の 崖（北の 道と 同じ）
castle: 'c13_castle', // 伯爵の 城（c13b_castle_1〜4・塔の 上 c13b_castle_top で 深さ）
franken: 'c13_franken', // 中ボス（城の門番）
dracul: 'c13_dracul', // ボス（真夜中の 舞踏会）
stars: 'c13_stars', // 星見の 時間（場面 6。くり返さない）
};
export const C13B_TRACK_IDS = [...new Set(Object.values(C13B_TRACKS))];


export const C13B_BATTLE_B = { franken: C13B_BATTLE.franken, dracul: C13B_BATTLE.dracul };
export const C13B_TABLE_B = { road: C13B_TABLE.road, village: C13B_TABLE.village, castle: C13B_TABLE.castle };

export const C13B_TRACKS_B = { franken: C13B_TRACKS.franken, dracul: C13B_TRACKS.dracul };

export const C13B_BG_B = { road: 'c13b_road', castle: 'c13b_castle', tower: 'c13b_tower' };
export const C13B_LV_B = { ...C13B_LV };

export const C13B_SHOWMON_B = { franken: 'c13b_franken', dracul: 'c13b_dracul', hide: 'c13b_dracul_hide' };

export const C13B_DAWN_B = C13B_DAWN_ITEM;
