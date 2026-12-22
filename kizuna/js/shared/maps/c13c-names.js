











export const C13C_MAP = {
field: 'c13c_field', // 西の 山道（水の 都の 南西。フィールド。風の ない 高原）
town: 'c13c_town', // 風車の都 ウィンデル（都の 中だけ 風が ふく）
village: 'c13c_village', // 粉ひき村（場面 6 で 風車が 回る）
peak: 'c13c_peak', // 山の 上の ほこら（金のくつ）
tower1: 'c13c_tower_1', // たつまきの 塔 1階
tower2: 'c13c_tower_2', // 2階（中ボス）
tower3: 'c13c_tower_3', // 3階
tower4: 'c13c_tower_4', // 4階
top: 'c13c_tower_top', // 塔の 上（ボス。F班の 深さの しくみで いちばん 上の 階の 次）
};
export const C13C_MAP_IDS = Object.values(C13C_MAP);
export const C13C_TOWER_MAPS = [C13C_MAP.tower1, C13C_MAP.tower2, C13C_MAP.tower3, C13C_MAP.tower4];

export const C13C_CAPITAL = 'c12c_capital';


export const C13C_MARK = {
inside: 'c13c_tower_in', // はじめて たつまきの 塔に 入った（2回めからは 話を 短く）
lever1: 'c13c_lever1', // 1階の レバーを 引いた（足場の 風が 止まる）
lever3: 'c13c_lever3', // 3階の レバー
lever4: 'c13c_lever4', // 4階の レバー（塔の 上への 足場）
boots: 'c13c_boots_got', // 山の 上の ほこらで 金のくつを 見つけた（先回りクエスト。うわさは 場面 3 … C13C.village）
};
export const C13C_LEVERS = [C13C_MARK.lever1, C13C_MARK.lever3, C13C_MARK.lever4];


export const C13C_TOWN_NAME = 'ウィンデル';
export const C13C_TOWN_FULL = '風車の都ウィンデル';
export const C13C_KING = 'ゼフィル王';
export const C13C_FIELD_NAME = '西の山道';
export const C13C_VILLAGE_NAME = '粉ひき村';
export const C13C_PEAK_NAME = '山の上のほこら';
export const C13C_WILDS_NAME = '西の荒れ野';
export const C13C_TOWER_NAME = 'たつまきの塔';
export const C13C_TOP_NAME = 'たつまきの塔　てっぺん';
export const C13C_BOSS = '西の魔女ウエスティア';
export const C13C_BOSS_SHORT = 'ウエスティア';
export const C13C_MONKEYS = '空飛ぶ猿の兵たち';
export const C13C_MONKEYS_SHORT = '空飛ぶ猿';
export const C13C_ELDER = '風見じいさん';
export const C13C_BOOTS_NAME = '金のくつ';


export const C13C_BOSS_MON = { monkeys: 'c13c_monkey', witch: 'c13c_witch', fall: 'c13c_witch_fall' };


export const C13C_PROMISE_ITEM = 'promise_wind';


export const C13C_CHEST_IDS = [
'c13c_f1', 'c13c_f2', // 西の 山道
'c13c_v1', // 粉ひき村
'c13c_p1', // 山の 上の ほこらへの 山道
'c13c_k1', 'c13c_k2', // たつまきの 塔 1階
'c13c_k3', // 2階
'c13c_k4', 'c13c_k5', // 3階
'c13c_k6', // 4階
'c13c_t1', // 塔の 上（メダルは 塔の 上）
];
