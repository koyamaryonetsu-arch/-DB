










export const C13D_MAP = {
lake: 'c13d_lake', // まんなかの 湖（大陸の まんなか。水の 都の 南。岸・話し合いの 島・からっぽの 谷が 見える 南の 岸）
tower1: 'c13d_tower_1', // 四つ角の 塔 1階（水の 思い出の 間）
tower2: 'c13d_tower_2', // 2階（実りの 思い出の 間。中ボス）
tower3: 'c13d_tower_3', // 3階（明かりと 風の 思い出の 間）
top: 'c13d_tower_top', // 塔の 上の 円い 部屋（話し合い・ボス。F班の 深さの しくみで いちばん 上の 階の 次）
};
export const C13D_MAP_IDS = Object.values(C13D_MAP);
export const C13D_TOWER_MAPS = [C13D_MAP.tower1, C13D_MAP.tower2, C13D_MAP.tower3];

export const C13D_CAPITAL = 'c12c_capital';



export const C13D_MARK = {
water: 'c13d_sign_water', // 1階 水の 台（→ 2階への 階段）
food: 'c13d_sign_food', // 2階 実りの 台（→ 3階への 階段）
light: 'c13d_sign_light', // 3階 明かりの 台（→ 風の 間への とびら）
wind: 'c13d_sign_wind', // 3階 風の 台（→ 塔の 上への 階段）
};
export const C13D_SIGNS = [C13D_MARK.water, C13D_MARK.food, C13D_MARK.light, C13D_MARK.wind];


export const C13D_LAKE_NAME = 'まんなかの湖';
export const C13D_ISLAND_NAME = '話し合いの島';
export const C13D_SHORE_NAME = '湖の南の岸';
export const C13D_TOWER_NAME = '四つ角の塔';
export const C13D_TOP_NAME = '四つ角の塔　円い部屋';
export const C13D_VALLEY_NAME = '空っぽの谷';
export const C13D_BOSS = 'ほしがりの影';
export const C13D_BOSS_SHORT = '影';
export const C13D_BRACELET_NAME = '四つの約束の腕輪';
export const C13D_FERRY = '渡し守のオール';


export const C13D_KINGS = {
water: ['ミズハ王', 'c12c_king'],
food: ['ハーベスタ王', 'c13a_king'],
light: ['ルミエラ女王', 'c13b_queen'],
wind: ['ゼフィル王', 'c13c_king'],
};

export const C13D_GANG = 'ポケット団';
export const C13D_GANG_NAMES = { boss: 'ムーサ', mate: 'コージ', cat: 'ニャンジ' };
export const C13D_GANG_ART = { boss: 'c12a_musa', mate: 'c12a_koji', cat: 'c12a_nyanji' };


export const C13D_BOSS_MON = { pocket: 'c13d_pocket', shadow: 'c13d_shadow', flee: 'c13d_shadow_flee' }; // 3人 そろった ポケット団・影・湖へ にげる 影


export const C13D_SIGN_ITEMS = { water: 'promise_water', food: 'promise_food', light: 'promise_light', wind: 'promise_wind' };


export const C13D_CHEST_IDS = [
'c13d_f1', 'c13d_f2', // まんなかの 湖の 岸
'c13d_i1', // 話し合いの 島
'c13d_k1', 'c13d_k2', // 四つ角の 塔 1階
'c13d_k3', // 2階
'c13d_k4', 'c13d_k5', // 3階
'c13d_t1', // 塔の 上（メダルは 塔の 上）
];
