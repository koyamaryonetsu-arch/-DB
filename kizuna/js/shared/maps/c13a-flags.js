










export const PART4_C13A_OPEN = true;


export const C13A_ACT0 = 'c12_act4';


export const C13A = {
start: 'c13a_start', // 実りの国 ハーベスタに 着いた（題の 画面を 見た。場面 0）
festa: 'c13a_festa', // 収穫まつりの 料理くらべで 優勝した（場面 1）
king: 'c13a_king', // 城で ハーベスタ王の 話を 聞いた（大食料庫が 開く。場面 2）
snack: 'c13a_snack', // 大食料庫の 中ボスに 勝った（森の 洞窟が 開く。場面 3）
grincho: 'c13a_grincho', // 森の 洞窟の ボスに 勝った（場面 4）
act1: 'c13_act1', // わけあう ごちそう（場面 5・第1幕 クリア ＝ 食べ物の国 クリア）
};
export const C13A_LINE = [C13A.start, C13A.festa, C13A.king, C13A.snack, C13A.grincho, C13A.act1];


export const C13_CHAPTER_TITLE = '四つの王国';
export const C13A_ACT_TITLE = '食べ物の国';
export const C13A_KINGDOM = '食べ物の国'; // 目標の「残り：…」に 出す 国の 名前


export const C13A_REGION = 7; // 第4部の 魔物（第1章と 同じ 地方）
export const C13A_MON_PREFIX = 'c13a_';


export const C13A_BATTLE = { snack: 'c13a_snack', grincho: 'c13a_grincho' };

export const C13A_TABLE = { road: 't13a_road', store: 't13a_store', cave: 't13a_cave' };

export const C13A_BOSS_ART = 'c13a_grincho';


export const C13A_LV = { road: 137, store: 138, snack: 138, cave: 139, grincho: 139 };


export const C13A_SHOP_RANK = 17;




export const C13A_TRACKS = {
open: 'c13_title', // 題の 画面（第2章　四つの王国。くり返さない）
road: 'c12_dryriver', // 実りの道（今 ある かれ川の道の 曲。大陸の 旅の 曲）
town: 'c13_harvest', // 実りの国 ハーベスタ（収穫まつり）・ワラビ村
contest: 'c13_harvest', // 料理比べ（まつりの 曲の まま）
store: 'c13_store', // 大食料庫（c13a_store_b1〜b3 で 深さ。b1 が 入り口）
cave: 'forest', // 森の 洞窟（今 ある ささやきの森の 曲）
snack: 'c13_nibble', // 中ボス（つまみ食い3兄弟）
grincho: 'c13_grincho', // ボス
share: 'c13_feast', // わけあう ごちそう（場面 5。くり返さない）
};
export const C13A_TRACK_IDS = [...new Set(Object.values(C13A_TRACKS))];


export const C13A_BATTLE_B = { snack: C13A_BATTLE.snack, grincho: C13A_BATTLE.grincho };
export const C13A_TABLE_B = { road: C13A_TABLE.road, store: C13A_TABLE.store, cave: C13A_TABLE.cave };

export const C13A_TRACKS_B = { snack: C13A_TRACKS.snack, grincho: C13A_TRACKS.grincho };

export const C13A_BG_B = { road: 'c13a_road', store: 'c13a_store', cave: 'c13a_cave' };
export const C13A_LV_B = { ...C13A_LV };

export const C13A_SHOWMON_B = { grincho: 'c13a_grincho', sit: 'c13a_grincho_sit', snack: ['c13a_pack', 'c13a_mog', 'c13a_pero'] };
