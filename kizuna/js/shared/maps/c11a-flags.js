






export const C11A = {
start: 'c11a_start', // くぼ地で ガンツと 話した（星の船を 見た。題の 画面を 見た。幕が 始まった）
chart: 'c11a_chart', // 灯台島の 灯台で 星図を もらった（灯台の 星座を つないだ）
launch: 'c11a_launch', // 星見の丘から 星の船で こぎ出した（星の海へ 行ける）
perch: 'c11a_perch', // とまり木の島で ヨイと 話した
light1: 'c11a_light1', // 星座の 島 1の 明かり（すきな じゅん。線に 入れない）
light2: 'c11a_light2',
light3: 'c11a_light3',
beast: 'c11a_beast', // 3つめの 明かりを ともした 島で、星座の けもの（中ボス）に 勝った
pirate: 'c11a_pirate', // 星座の門の 前で、いかり船長に 勝った（幕の ボス）
act1: 'c11_act1', // 門が 開いた（幕の クリア）
};

export const C11A_ACT0 = 'c10_act4';

export const C11A_LINE = [C11A.start, C11A.chart, C11A.launch, C11A.perch, C11A.beast, C11A.pirate, C11A.act1];

export const C11A_LIGHTS = [C11A.light1, C11A.light2, C11A.light3];

export const C11A_LENS = 'c11a_lens';


export const C11A_CON = {
con0: 'c11a_con0', // 灯台（れんしゅう）
con1a: 'c11a_con1a', con1b: 'c11a_con1b', // 島 1（きほん）
con2a: 'c11a_con2a', con2b: 'c11a_con2b', // 島 2（ながれ星の 線 … 矢じるしの 向きにしか 進めない）
con3a: 'c11a_con3a', con3b: 'c11a_con3b', // 島 3（ふたご星 … 片方に 入ると、もう 片方から 出る）
};
export const C11A_CON_IDS = Object.values(C11A_CON);

export const C11A_ISLE_CONS = { 1: [C11A_CON.con1a, C11A_CON.con1b], 2: [C11A_CON.con2a, C11A_CON.con2b], 3: [C11A_CON.con3a, C11A_CON.con3b] };

export const C11A_HELP_START = 3;
export const C11A_HELP_LINE = 6;


export const C11A_MAP = {
sea: 'c11_sea', // 星の海（章を 通して 使う 世界地図。この 幕で 行けるのは 星座の門の 手前だけ）
perch: 'c11a_perch', // とまり木の島（宿・店・いのりの いずみ）
isle1: 'c11a_isle1', // 星座の 島 1
isle2: 'c11a_isle2', // 星座の 島 2
isle3: 'c11a_isle3', // 星座の 島 3
};
export const C11A_MAP_IDS = Object.values(C11A_MAP);
export const C11A_ISLE_MAPS = [C11A_MAP.isle1, C11A_MAP.isle2, C11A_MAP.isle3];

export const C11A_PLACE = 'c11a_perch';


export const C11A_BATTLE = { beast: 'c11a_beast', pirate: 'c11a_pirate' };

export const C11A_MON_PREFIX = 'c11a_';
export const C11A_BOSS_MON = { beast: 'c11a_beast', pirate: 'c11a_captain', shark: 'c11a_shark' };

export const C11A_CAPTAIN_NAME = 'いかり船長イバリー';
export const C11A_CAPTAIN_SHORT = 'イバリー';
export const C11A_SHARK_NAME = 'チクタクザメ';
export const C11A_BEAST_NAME = '星座のけもの';

export const C11A_TABLE = { sea: 't11a_sea', isle1: 't11a_isle1', isle2: 't11a_isle2', isle3: 't11a_isle3' };

export const C11A_BG = { sea: 'c11a_deck', isle: 'c11a_isle', pirate: 'c11a_gate' };


export const C11A_CHEST_IDS = ['c11a_c1', 'c11a_c2', 'c11a_c3', 'c11a_c4', 'c11a_c5', 'c11a_c6', 'c11a_c7', 'c11a_c8'];


export const STAR_CHART = 'star_chart'; // 星図（灯台の 星座で もらう）
export const STAR_SHIP = 'star_ship'; // 星の船（星の海の 中だけの 乗り物）


export const C11A_CMD_PASS = 'c11apass'; // 時計を投げる


export const C11A_TRACKS = {
sea: 'c11a_sea', // 星の海・船
isle: 'c11a_isle', // 星座の 島（field.conStage … その 島で できた 星座の 数 0〜2）
perch: 'c11a_perch', // とまり木の島
const: 'c11a_const', // 星座が できた（短い）
launch: 'c11a_launch', // こぎ出す（短い）
beast: 'c11a_beast', // 中ボス
pirate: 'c11a_pirate', // 船長（チクタクの 音が 入る）
};
export const C11A_TRACK_IDS = Object.values(C11A_TRACKS);

export const C11A_CON_MAX = 2;


export const C11A_TILE_FIRST = 621;
export const C11A_TILE_LAST = 660;


export const C11A_LV = { sea: 118, beast: 119, pirate: 120 };


export const C11A_OPEN = 'PART3_C11A_OPEN'; // data/story-c11.js


export const C11A_B = {
act4: C11A_ACT0, start: C11A.start, chart: C11A.chart, launch: C11A.launch, perch: C11A.perch,
light1: C11A.light1, light2: C11A.light2, light3: C11A.light3, beast: C11A.beast, pirate: C11A.pirate, act1: C11A.act1,
};
export const C11A_CON_B = [...C11A_CON_IDS];
export const C11A_MAP_B = { ...C11A_MAP };
export const C11A_BATTLE_B = { ...C11A_BATTLE };
export const C11A_MON_PREFIX_B = C11A_MON_PREFIX;
export const C11A_CHEST_IDS_B = [...C11A_CHEST_IDS];
export const C11A_KEYS_B = { chart: STAR_CHART, ship: STAR_SHIP };
export const C11A_CMD_B = C11A_CMD_PASS;
export const C11A_TRACKS_B = { sea: C11A_TRACKS.sea, isle: C11A_TRACKS.isle, perch: C11A_TRACKS.perch, con: C11A_TRACKS.const, launch: C11A_TRACKS.launch, beast: C11A_TRACKS.beast, pirate: C11A_TRACKS.pirate };
export const C11A_OPEN_B = C11A_OPEN;
