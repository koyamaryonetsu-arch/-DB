











export const C13B_MAP = {
field: 'c13b_field', // 北の 暗い 道（水の 都の 北。フィールド。夕方〜夜の 色）
town: 'c13b_town', // 灯りの都 ランプール
village: 'c13b_village', // よいやみ村（都の かべの 外）
cliff: 'c13b_cliff', // 東の 崖（朝日のかけら）
castle1: 'c13b_castle_1', // 伯爵の 城 1階（入り口の 広間）
castle2: 'c13b_castle_2', // 2階（肖像画の 長い ろうか。中ボス）
castle3: 'c13b_castle_3', // 3階（古い 書庫）
castle4: 'c13b_castle_4', // 4階（塔への 階段）
tower: 'c13b_castle_top', // 城の 塔の 上（ボス。F班の 深さの しくみで いちばん 上の 階の 次）
};
export const C13B_MAP_IDS = Object.values(C13B_MAP);
export const C13B_CASTLE_MAPS = [C13B_MAP.castle1, C13B_MAP.castle2, C13B_MAP.castle3, C13B_MAP.castle4];

export const C13B_CAPITAL = 'c12c_capital';


export const C13B_MARK = {
inside: 'c13b_castle_in', // はじめて 伯爵の 城に 入った（2回めからは 話を 短く）
candle1: 'c13b_candle1', // 1階の 燭台に 火を つけた（奥の とびらが 開く）
candle3: 'c13b_candle3', // 3階の 燭台
candle4: 'c13b_candle4', // 4階の 燭台（塔への とびら）
dawn: 'c13b_dawn_got', // 東の 崖の 上で 朝日のかけらを 見つけた（先回りクエスト。うわさは 場面 3 … C13B.village）
};
export const C13B_CANDLES = [C13B_MARK.candle1, C13B_MARK.candle3, C13B_MARK.candle4];


export const C13B_TOWN_NAME = 'ランプール';
export const C13B_TOWN_FULL = '灯りの都ランプール';
export const C13B_QUEEN = 'ルミエラ女王';
export const C13B_FIELD_NAME = '北の暗い道';
export const C13B_VILLAGE_NAME = 'よいやみ村';
export const C13B_CLIFF_NAME = '東の崖';
export const C13B_FOREST_NAME = '暗闇の森';
export const C13B_CASTLE_NAME = '伯爵の城';
export const C13B_TOWER_NAME = '伯爵の城　塔の上';
export const C13B_BOSS = '夜の伯爵ドラキュロン';
export const C13B_BOSS_SHORT = 'ドラキュロン';
export const C13B_GATEKEEPER = '城の門番フランケボルト';
export const C13B_GATEKEEPER_SHORT = 'フランケボルト';
export const C13B_GRANNY = 'ともしびばあさん';
export const C13B_DAWN_NAME = '朝日のかけら';


export const C13B_BOSS_MON = { franken: 'c13b_franken', dracul: 'c13b_dracul', hide: 'c13b_dracul_hide' };


export const C13B_PROMISE_ITEM = 'promise_light';


export const C13B_CHEST_IDS = [
'c13b_f1', 'c13b_f2', // 北の 暗い 道
'c13b_v1', // よいやみ村
'c13b_e1', // 東の 崖
'c13b_k1', 'c13b_k2', // 伯爵の 城 1階
'c13b_k3', // 2階
'c13b_k4', 'c13b_k5', // 3階
'c13b_k6', // 4階
'c13b_t1', // 塔の 上（メダルは 塔の 上）
];
