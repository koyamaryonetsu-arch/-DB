






export const C11B = {
start: 'c11b_start', // 星座の門の むこうへ（きりが 晴れた。題の 画面を 見た。幕が 始まった）
plaza: 'c11b_plaza', // 月の都の おもての 町・名前の 広場を 見た
back: 'c11b_back', // 月かげの 戸で うらの 町に 入った
rule: 'c11b_rule', // うらの 町で トモシビに きまりを 聞いた
tower: 'c11b_tower', // 名前の 塔に 入った
keeper: 'c11b_keeper', // 塔の 上で、ランプの 番人（中ボス）に 勝った
lamp: 'c11b_lamp', // スピカの ランプに 火が もどった
oboro: 'c11b_oboro', // テラスで、月の むかえ オボロ（幕の ボス）に 勝った
act2: 'c11_act2', // 幕の クリア
};

export const C11B_ACT0 = 'c11_act1';

export const C11B_LINE = [C11B.start, C11B.plaza, C11B.back, C11B.rule, C11B.tower, C11B.keeper, C11B.lamp, C11B.oboro, C11B.act2];





export const C11B_MARKS = ['c11b_d1', 'c11b_d2', 'c11b_d3', 'c11b_d4', 'c11b_d5', 'c11b_d6', 'c11b_d7'];
export const C11B_MARK_MAX = 12;

export const C11B_FLOORS = { t1: ['c11b_d1', 'c11b_d2', 'c11b_d3'], t3: ['c11b_d6'] };
export const C11B_LAMPS = { t2: ['c11b_d4', 'c11b_d5'], t3: ['c11b_d7'] };


export const C11B_MAP = {
front: 'c11b_front', // 月の都・おもて（宿・店 2つ・回復・名前の 広場・はかりの門）
back: 'c11b_back', // 月の都・うら（小さな 店・回復・トモシビ）
tower1: 'c11b_tower1', // 名前の 塔 1階・おもて
tower2: 'c11b_tower2',
tower3: 'c11b_tower3', // 3階・おもて（上に 番人・ランプの たな・テラス）
towerb1: 'c11b_towerb1', // 名前の 塔 1階・うら
towerb2: 'c11b_towerb2',
towerb3: 'c11b_towerb3',
};
export const C11B_MAP_IDS = Object.values(C11B_MAP);

export const C11B_PAIRS = [
[C11B_MAP.front, C11B_MAP.back],
[C11B_MAP.tower1, C11B_MAP.towerb1],
[C11B_MAP.tower2, C11B_MAP.towerb2],
[C11B_MAP.tower3, C11B_MAP.towerb3],
];
export const C11B_TOWER_MAPS = [C11B_MAP.tower1, C11B_MAP.tower2, C11B_MAP.tower3, C11B_MAP.towerb1, C11B_MAP.towerb2, C11B_MAP.towerb3];

export const C11B_SIDE = { front: 0, back: 1 };

export const C11B_PLACE = 'c11b_city';


export const C11B_BATTLE = { keeper: 'c11b_keeper', oboro: 'c11b_oboro' };

export const C11B_MON_PREFIX = 'c11b_';
export const C11B_BOSS_MON = { keeper: 'c11b_keeper', oboro: 'c11b_oboro', tennin: 'c11b_tennin' };

export const C11B_OBORO_NAME = '月の迎えオボロ'; // 幕の ボス（18-4。メインが 決めた）
export const C11B_OBORO_SHORT = 'オボロ';
export const C11B_KEEPER_NAME = 'ランプの番人カンテラ'; // 中ボス（B班が 決めた）


export const C11B_TABLE = { back: 't11b_alley', towerFront: 't11b_tower', towerBack: 't11b_towerb' };

export const C11B_BG = { back: 'c11b_alley', tower: 'c11b_tower', towerBack: 'c11b_towerb' };


export const C11B_CHEST_IDS = ['c11b_c1', 'c11b_c2', 'c11b_c3', 'c11b_c4', 'c11b_c5', 'c11b_c6', 'c11b_c7', 'c11b_c8'];


export const NAME_LAMP = 'name_lamp'; // スピカの 名前の ランプ


export const C11B_CMD_CALL = 'c11bcall'; // よびかける


export const C11B_TRACKS = {
front: 'c11b_front', // 月の都・おもて
back: 'c11b_back', // うら（おもてと 同じ ふしを うら返した 形）
tower: 'c11b_tower', // 名前の 塔（画面の 状態 sideStage … 0 おもて・1 うら で 楽器が かわる）
plaza: 'c11b_plaza', // 名前の 広場（短い）
call: 'c11b_call', // よびかける（とても 短い）
keeper: 'c11b_keeper', // 中ボス
oboro: 'c11b_oboro', // ボス
};
export const C11B_TRACK_IDS = Object.values(C11B_TRACKS);

export const C11B_SIDE_MAX = 1;


export const C11B_TILE_FIRST = 661;
export const C11B_TILE_LAST = 700;


export const C11B_HELP_STEPS = 80;


export const C11B_LV = { back: 120, tower: 121, keeper: 121, oboro: 122 };


export const C11B_OPEN = 'PART3_C11B_OPEN'; // data/story-c11.js


export const C11B_B = {
act1: C11B_ACT0, start: C11B.start, plaza: C11B.plaza, back: C11B.back, rule: C11B.rule, tower: C11B.tower,
keeper: C11B.keeper, lamp: C11B.lamp, oboro: C11B.oboro, act2: C11B.act2,
};

export const C11B_DOORS_B = Array.from({ length: C11B_MARK_MAX }, (_, i) => `c11b_d${i + 1}`);
export const C11B_MAP_B = { sea: 'c11_sea', ...C11B_MAP };
export const C11B_BATTLE_B = { ...C11B_BATTLE };
export const C11B_MON_PREFIX_B = C11B_MON_PREFIX;
export const C11B_CHEST_IDS_B = [...C11B_CHEST_IDS];
export const C11B_KEYS_B = { lamp: NAME_LAMP };
export const C11B_CMD_B = C11B_CMD_CALL;
export const C11B_TRACKS_B = { ...C11B_TRACKS };
export const C11B_OPEN_B = C11B_OPEN;
