











export const C12D_MAP = {
oldroom: 'c12d_oldroom', // 城の 古い 部屋（王の 間の 北西の 階段から 下りる）
mt1: 'c12d_mt_1', // みなもとの 山 1階（かれ川の 道の 北の 山の 入口から 入る）
mt2: 'c12d_mt_2', // 2階（滝の 裏・ハンドルで 水を 止める）
mt3: 'c12d_mt_3', // 3階（中ボス）
mt4: 'c12d_mt_4', // 4階（ハンドルで 水を 止める・山の 上へ）
lake: 'c12d_lake', // みなもと湖（山の 上。ボス）
};
export const C12D_MAP_IDS = Object.values(C12D_MAP);
export const C12D_MT_MAPS = [C12D_MAP.mt1, C12D_MAP.mt2, C12D_MAP.mt3, C12D_MAP.mt4];

export const C12D_CAPITAL = 'c12c_capital';
export const C12D_FIELD = 'c12c_field';
export const C12D_VILLAGE = 'c12c_village';
export const C12D_CONTROL = 'c12c_dam_b5';


export const C12D_MARK = {
handle2: 'c12d_handle2', // 山の 2階の ハンドルを 回した（水の 流れが 止まって、石の 道が 出る）
handle4: 'c12d_handle4', // 山の 4階の ハンドルを 回した
inside: 'c12d_mt_in', // はじめて 山に 入った（2回めからは 話を 短く）
};


export const C12D_DRAGON = '水のみ竜ガブリュウ';
export const C12D_DRAGON_SHORT = 'ガブリュウ';
export const C12D_MT_NAME = 'みなもとの山';
export const C12D_LAKE_NAME = 'みなもと湖';
export const C12D_OLDROOM_NAME = '城の古い部屋';
export const C12D_CROWN = 'みなもとの王冠'; // 王の 宝（ポケット団が ねらう）
export const C12D_ROBO_NAME = 'ポケットロボ'; // ポケット団が 博士から 借りた 古い ロボ
export const C12D_MESSENGER = '早馬の兵士';


export const C12D_BOSS_MON = { pocket: 'c12d_robo', gabryu: 'c12d_gabryu' };


export const C12D_PROMISE_ITEM = 'promise_water';


export const C12D_CHEST_IDS = [
'c12d_o1', // 城の 古い 部屋
'c12d_m1', 'c12d_m2', // 山 1階
'c12d_m3', 'c12d_m4', // 2階
'c12d_m5', 'c12d_m6', // 3階
'c12d_m7', 'c12d_m8', // 4階（メダルは 4階）
'c12d_l1', // みなもと湖
];
