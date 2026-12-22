









export const PART4_C13C_OPEN = true;


export const C13C_ACT0 = 'c12_act4';


export const C13C = {
start: 'c13c_start', // 風車の都 ウィンデルに 着いた（題の 画面を 見た。場面 0〜1）
king: 'c13c_king', // 城で ゼフィル王の 話を 聞いた（場面 2）
village: 'c13c_village', // 粉ひき村で 村の 人と 子の 話を 聞いた（荒れ野の さくが 開く。金のくつの うわさ。場面 3）
monkeys: 'c13c_monkeys', // たつまきの 塔の 中ボスに 勝った（場面 4）
witch: 'c13c_witch', // 塔の 上の ボスに 勝った（場面 5）
act3: 'c13_act3', // 風を わけあう（場面 6・第3幕 クリア ＝ 風の国 クリア）
};
export const C13C_LINE = [C13C.start, C13C.king, C13C.village, C13C.monkeys, C13C.witch, C13C.act3];


export const C13C_ACT_TITLE = '風の国';
export const C13C_KINGDOM = '風の国'; // 目標の「残り：…」に 出す 国の 名前


export const C13C_REGION = 7; // 第4部の 魔物（第1章・第2章 第1幕・第2幕と 同じ 地方）
export const C13C_MON_PREFIX = 'c13c_';


export const C13C_BATTLE = { monkeys: 'c13c_monkeys', witch: 'c13c_witch' };


export const C13C_TABLE = { road: 't13c_road', village: 't13c_village', tower: 't13c_tower' };

export const C13C_BOSS_ART = { monkeys: 'c13c_monkey', witch: 'c13c_witch' };




export const C13C_BOOTS_ITEM = 'c13c_boots';

export const C13C_PREP = 'c2';


export const C13C_LV = { road: 141, village: 142, tower: 142, monkeys: 142, top: 143, witch: 143 };


export const C13C_SHOP_RANK = 17;




export const C13C_TRACKS = {
open: 'c13_title', // 題の 画面（第2章　四つの王国。くり返さない）
road: 'c13_highland', // 西の 山道（風の ない 高原）
town: 'c13_windel', // 風車の都 ウィンデル（城の 中も）
village: 'c13_highland', // 粉ひき村（高原と 同じ。F班が かえて よい）
peak: 'c13_highland', // 山の 上の ほこら（高原と 同じ）
tower: 'c13_tower', // たつまきの 塔（c13c_tower_1〜4・塔の 上 c13c_tower_top で 深さ）
monkeys: 'c13_monkeys', // 中ボス（空とぶ 猿の 兵たち。短い 曲）
witch: 'c13_witch', // ボス（西の 魔女）
back: 'c13_wind_back', // 風が もどる 場面（場面 6。くり返さない）
};
export const C13C_TRACK_IDS = [...new Set(Object.values(C13C_TRACKS))];


export const C13C_BATTLE_B = { monkeys: C13C_BATTLE.monkeys, witch: C13C_BATTLE.witch };
export const C13C_TABLE_B = { road: C13C_TABLE.road, village: C13C_TABLE.village, tower: C13C_TABLE.tower };

export const C13C_TRACKS_B = { monkeys: C13C_TRACKS.monkeys, witch: C13C_TRACKS.witch };

export const C13C_BG_B = { road: 'c13c_road', tower: 'c13c_tower', top: 'c13c_top' };
export const C13C_LV_B = { ...C13C_LV };

export const C13C_SHOWMON_B = { monkey: 'c13c_monkey', witch: 'c13c_witch', fall: 'c13c_witch_fall' };

export const C13C_BOOTS_B = C13C_BOOTS_ITEM;
