










export const PART4_C12C_OPEN = true;


export const C12C_ACT0 = 'c12_act2';


export const C12C = {
start: 'c12c_start', // しおさいの 港の 東の さくから かれ川の 道へ 出た（題の 画面を 見た。場面 0）
village: 'c12c_village', // かれ川の 村に 着いた（からっぽの 井戸。場面 0）
mio: 'c12c_mio', // 水の 都で 手紙の 子に 会った（場面 1）
king: 'c12c_king', // 都の 城で 王の 話を 聞いた（ダムの 戸が 開く。場面 2）
bubble: 'c12c_bubble', // 大ダムの とちゅうの 中ボスに 勝った（場面 3）
waidam: 'c12c_waidam', // 制御室の ボスに 勝った（場面 4）
flow: 'c12c_flow', // 水門を 半分だけ 開けた（川に 水が もどる。場面 5 の 前）
act3: 'c12_act3', // かれ川の 村の 井戸が あふれた（場面 5・第3幕 クリア）
};
export const C12C_LINE = [C12C.start, C12C.village, C12C.mio, C12C.king, C12C.bubble, C12C.waidam, C12C.flow, C12C.act3];


export const C12C_ACT_TITLE = '水をためる国';


export const C12C_REGION = 7; // 第4部の 魔物（第1幕・第2幕と 同じ 地方）
export const C12C_MON_PREFIX = 'c12c_';


export const C12C_BATTLE = { bubble: 'c12c_bubble', waidam: 'c12c_waidam' };

export const C12C_TABLE = { field: 't12c_field', dam: 't12c_dam' };


export const C12C_SHOP_OPEN = C12C.mio;
export const C12C_SHOP = { arms: 'c12c_city_arms', tools: 'c12c_city_tools' };



export const C12C_TRACKS = {
open: 'c12_dryriver', // 題の 画面・かれ川の 道（フィールド）
field: 'c12_dryriver', // かれ川の 道
village: 'c12_shiosai', // かれ川の 村（水が もどる 前も あとも。同じ 地方の 町は 同じ 曲 … F班）
capital: 'c12_aqua', // 水の 都 アクアリア（店・宿・城の 中も）
dam: 'c12_dam', // 大ダム（機械の 通路。c12c_dam_b1〜b5 で 深さの しくみ … F班）
bubble: 'c12_bubble', // 中ボス（F班「ぷくぷくあわロボ」）
waidam: 'c12_waidam', // ボス
flow: 'c12_flow', // 水が 流れる 場面（場面 5）
};
export const C12C_TRACK_IDS = [...new Set(Object.values(C12C_TRACKS))];


export const C12C_BATTLE_B = { bubble: C12C_BATTLE.bubble, waidam: C12C_BATTLE.waidam };
export const C12C_TABLE_B = { field: C12C_TABLE.field, dam: C12C_TABLE.dam };

export const C12C_TRACKS_B = { bubble: C12C_TRACKS.bubble, waidam: C12C_TRACKS.waidam };

export const C12C_BG_B = { field: 'c12c_valley', dam: 'c12c_dam', control: 'c12c_control' };


export const C12C_LV = { field: 131, bubble: 132, waidam: 133 };
