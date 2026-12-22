






export const C10C = {
start: 'c10c_start', // くぼ地で 音さを 鳴らした（紫の 光が 空へ。幕が 始まった。題の 画面を 見た）
isles2: 'c10c_isles2', // 空の 小島の 2まいめに 着いた
colonel: 'c10c_colonel', // たいさに 勝った（中ボス）
stolen: 'c10c_stolen', // 紫の 音を 少年に うばわれた
trio: 'c10c_trio', // くぼ地で 3人組の 話を 聞いた（うら口が 開く）
fortIn: 'c10c_fort_in', // とりでに 入った
fort2: 'c10c_fort2', // とりでの 2まいめに 着いた
algol: 'c10c_algol', // 少年に 勝った（幕の ボス）
note: 'c10_note_si', // 紫の 音（シ）
act3: 'c10_act3', // 紫の 音を 台に 置いた（幕の クリア）
};

export const C10C_ACT2 = 'c10_act2';
export const C10C_LINE = [C10C.start, C10C.isles2, C10C.colonel, C10C.stolen, C10C.trio, C10C.fortIn, C10C.fort2, C10C.algol, C10C.note, C10C.act3];


export const C10C_LEVER = { red: 'c10c_lv_red', blue: 'c10c_lv_blue' };
export const C10C_LEVER_COLORS = ['red', 'blue'];

export const C10C_PED = { si: 'c10_ped_si' };


export const C10C_MAP = {
isles1: 'c10c_isles1', // 空の 小島 1（音の 橋の れんしゅう）
isles2: 'c10c_isles2', // 空の 小島 2（遠回りの 小島に 宝箱・風の 小島）
isles3: 'c10c_isles3', // うかぶ いせき（中ボス）
fort1: 'c10c_fort1', // 少年の とりで 1（ベルトの 工場）
fort2: 'c10c_fort2', // 少年の とりで 2（ベルトの 工場）
fort3: 'c10c_fort3', // 少年の 間（幕の ボス）
};
export const C10C_MAP_IDS = Object.values(C10C_MAP);
export const C10C_ISLE_MAPS = [C10C_MAP.isles1, C10C_MAP.isles2, C10C_MAP.isles3];
export const C10C_FORT_MAPS = [C10C_MAP.fort1, C10C_MAP.fort2, C10C_MAP.fort3];

export const C10C_BRIDGE_MAPS = [C10C_MAP.isles1, C10C_MAP.isles2];

export const C10C_BELT_MAPS = [C10C_MAP.fort1, C10C_MAP.fort2];


export const C10C_BATTLE = { colonel: 'c10c_colonel', algol: 'c10c_algol' };

export const C10C_MON_PREFIX = 'c10c_';
export const C10C_BOSS_MON = { colonel: 'c10c_muscari', algol: 'c10c_algol' };
export const C10C_COLONEL_NAME = 'たいさ　ムスカリ'; // むらさきの 軍服の たいさ（もとの 作品の 名前・せりふは 使わない）
export const C10C_COLONEL_SHORT = 'ムスカリ';
export const C10C_ALGOL_NAME = '星くいの少年　アルゴル';
export const C10C_ALGOL_SHORT = 'アルゴル';


export const C10C_TABLE = { isles: 't10c_isles', fort: 't10c_fort' };


export const C10C_CHEST_IDS = {
isles: ['c10c_ic1', 'c10c_ic2', 'c10c_ic3', 'c10c_ic4', 'c10c_ic5', 'c10c_ic6'],
fort: ['c10c_fc1', 'c10c_fc2', 'c10c_fc3', 'c10c_fc4', 'c10c_fc5', 'c10c_fc6'],
};
export const C10C_CHEST_ALL = [...C10C_CHEST_IDS.isles, ...C10C_CHEST_IDS.fort];


export const NOTE_SI = 'note_si'; // 星の音・シ（紫）


export const C10C_TRACKS = {
isles: 'c10c_isles', // 空の 小島（bridgeStage 0〜5）
colonel: 'c10c_colonel', // たいさ
stolen: 'c10c_stolen', // うばわれた（短い 場面）
fort: 'c10c_fort', // ベルトの 工場
rival: 'c10c_rival', // 少年との 戦い
six: 'c10c_six', // 6つの 音（短い）
};
export const C10C_TRACK_IDS = Object.values(C10C_TRACKS);


export const C10C_TILE_FIRST = 551;
export const C10C_TILE_LAST = 590;



export const C10C_BRIDGE_NOTES = { note_re: 'red', note_mi: 'yellow', note_fa: 'green', note_so: 'blue', note_la: 'white' };
export const C10C_BRIDGE_COLORS = ['red', 'yellow', 'green', 'blue', 'white'];
export const C10C_BRIDGE_COLOR_NAMES = { red: '赤', yellow: '黄', green: '緑', blue: '青', white: '白' };

export const C10C_BRIDGE_MAX = 5;


export const C10C_LV = { isles: 113, fort: 114, colonel: 114, algol: 116 };


export const C10C_OPEN = 'PART3_C10C_OPEN'; // data/story-c10.js


export const C10C_B = {
act2: C10C_ACT2, start: C10C.start, isles2: C10C.isles2, colonel: C10C.colonel, stolen: C10C.stolen, trio: C10C.trio,
fortIn: C10C.fortIn, fort2: C10C.fort2, algol: C10C.algol, noteSi: C10C.note, act3: C10C.act3,
};
export const C10C_LEVER_B = C10C_LEVER;
export const C10C_PED_B = C10C_PED;
export const C10C_MAP_B = { i1: C10C_MAP.isles1, i2: C10C_MAP.isles2, i3: C10C_MAP.isles3, f1: C10C_MAP.fort1, f2: C10C_MAP.fort2, f3: C10C_MAP.fort3 };
export const C10C_BATTLE_B = C10C_BATTLE;
export const C10C_MON_PREFIX_B = C10C_MON_PREFIX;
export const C10C_BOSS_MON_B = C10C_BOSS_MON;
export const C10C_TABLE_B = C10C_TABLE;
export const C10C_CHEST_IDS_B = C10C_CHEST_IDS;
export const C10C_NOTES_B = { si: NOTE_SI };
export const C10C_TRACKS_B = C10C_TRACKS;
export const C10C_OPEN_B = C10C_OPEN;
