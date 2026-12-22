










export const C12A_MAP = {
house: 'c12a_house', // オルカじいさんの 工房（中。おくに 古い ポンプ）
forest: 'c12a_forest', // ミドリナの 森の おく（3a 竜骨の 大木）
wreck1: 'c12a_ship_b1', // 砂に うもれた 大昔の 船 1階（上の 甲板。3b。名前の さいごの 数で 曲の 深さ … F班）
wreck2: 'c12a_ship_b2', // 2階（船室）
wreck3: 'c12a_ship_b3', // 3階（荷物の 部屋）
wreck4: 'c12a_ship_b4', // 4階（いちばん 下の 船倉。中ボス）
isle: 'c12a_isle', // 月の わたの 島（月の都の 外。3c）
};
export const C12A_MAP_IDS = Object.values(C12A_MAP);
export const C12A_WRECK_MAPS = [C12A_MAP.wreck1, C12A_MAP.wreck2, C12A_MAP.wreck3, C12A_MAP.wreck4];

export const C12A_SEA = 'sea'; // カモメ港（風の海）… 港の 東に 工房の さん橋
export const C12A_HILL = 'overworld'; // 星見の丘（場面 0）・ささやきの森の 北の はし（3a の 入口）
export const C12A_DESERT = 'south'; // コガネ地方の 砂ばく（王都サファラの 東。3b の 入口）
export const C12A_CITY = 'c11b_front'; // 月の都・おもて（機織りの 人・島への 小舟）


export const C12A_MARK = {
weave: 'c12a_weave', // 月の都の 機織りに 帆を たのんだ（月の わたの 島へ 行ける）
w1: 'c12a_w1', w2: 'c12a_w2', w3: 'c12a_w3', // 月の わた 3つ（帆が できたら 消す）
bar1: 'c12a_bar1', bar2: 'c12a_bar2', // 砂の 船の おもい たるを おした（2階・3階）
};
export const C12A_COTTON = [C12A_MARK.w1, C12A_MARK.w2, C12A_MARK.w3];


export const C12A_BATTLE = {
elder: 'c12a_elder', // 森の 長老（ちから くらべ。たおさない）
pocket: 'c12a_pocket', // 中ボス ポケット団（砂の 船の 船倉。にげて いく）
octo: 'c12a_octopus', // ボス ポケット団と 大ダコ（進水式。B班の id）
};

export const C12A_BOSS_MON = { elder: 'c12a_elder', pocket: 'c12a_nyanji', octo: 'c12a_octopus' };

export const C12A_GANG = 'ポケット団';
export const C12A_GANG_NAMES = { boss: 'ムーサ', mate: 'コージ', cat: 'ニャンジ' };
export const C12A_OCTO_NAME = '大ダコ';
export const C12A_ORCA_NAME = 'オルカじいさん';
export const C12A_GAMON_NAME = '港長ガモン';
export const C12A_ELDER_NAME = '森の長老';



export const C12A_TABLE = { forest: 't12a_forest', wreck: 't12a_ship1', wreck3: 't12a_ship2', isle: 't12a_isle' };


export const C12A_CHEST_IDS = ['c12a_f1', 'c12a_f2', 'c12a_s1', 'c12a_s2', 'c12a_s3', 'c12a_s4', 'c12a_s5', 'c12a_s6', 'c12a_s7', 'c12a_i1', 'c12a_i2'];


export const SHIP_NAME_KEY = 'shipName';
export const SHIP_NAME_DEFAULT = 'きずな号';
export const SHIP_NAME_MAX = 8;


export const C12A_LV = { field: 127, elder: 127, pocket: 128, octo: 129 };
