







export const C10B = {
start: 'c10b_start', // 青と 白（くぼ地で 音さを 鳴らした・幕が 始まった。題の 画面を 見た）
act2: 'c10_act2', // 青と 白の 音を 台に 置いた（幕の クリア）
};

export const C10B_ACT1 = 'c10_act1';
export const C10B_LINE = [C10B.start, C10B.act2];


export const C10B_BLUE = {
in: 'c10b_blue_in', // 水鏡の うらに 着いた
key: 'c10b_blue_key', // かぎの 石（湖の 底。おくへの とびらが 開く）
boss: 'c10b_blue_boss', // ゲッコーに 勝った（中ボス）
note: 'c10_note_so', // 青の 音（ソ）
};

export const C10B_WHITE = {
in: 'c10b_white_in', // 氷の 下に 入った
two: 'c10b_white2', // 2まいめに 着いた
boss: 'c10b_white_boss', // シロフクロウに 勝った（中ボス）
note: 'c10_note_la', // 白の 音（ラ）
};
export const C10B_BLUE_LINE = [C10B_BLUE.in, C10B_BLUE.key, C10B_BLUE.boss, C10B_BLUE.note];
export const C10B_WHITE_LINE = [C10B_WHITE.in, C10B_WHITE.two, C10B_WHITE.boss, C10B_WHITE.note];



export const C10B_BONUS = {
blue: 'c10b_bonus_b', // 青の 階の、白の 音で こおる 水面 → 氷の 橋（こおった）
white: 'c10b_bonus_w', // 白の 道の、青の 音で とける 氷の かべ（とけた）
};

export const C10B_PED = { so: 'c10_ped_so', la: 'c10_ped_la' };


export const C10B_MAP = {
blue1: 'c10b_blue1', // 水鏡の うら（1まいの 大きな 階。水の 高さ）
blue2: 'c10b_blue2', // かれた 間（おく。中ボス）
white1: 'c10b_white1', // 氷の 下の 道 1（こっそり）
white2: 'c10b_white2', // 氷の 下の 道 2（こっそり）
white3: 'c10b_white3', // 月の 間（中ボス）
};
export const C10B_MAP_IDS = Object.values(C10B_MAP);
export const C10B_BLUE_MAPS = [C10B_MAP.blue1, C10B_MAP.blue2];
export const C10B_WHITE_MAPS = [C10B_MAP.white1, C10B_MAP.white2, C10B_MAP.white3];

export const C10B_SNEAK_MAPS = [C10B_MAP.white1, C10B_MAP.white2];


export const C10B_BATTLE = {
blue: 'c10b_gecko',
white: 'c10b_owl',
watch: ['c10b_watch1', 'c10b_watch2', 'c10b_watch3'], // 見はりに 見つかった 時
};

export const C10B_MON_PREFIX = 'c10b_';
export const C10B_BOSS_MON = { blue: 'c10b_gecko', white: 'c10b_owl', fake: 'c10b_owl_fake' };
export const C10B_BLUE_BOSS_NAME = 'サー・ゲッコー'; // 砂の しんし
export const C10B_WHITE_BOSS_NAME = 'かいとう　シロフクロウ'; // 白い マントの かいとう（「盗」は 漢字の きまりで 使えない）
export const C10B_WHITE_SHORT = 'シロフクロウ';


export const C10B_TABLE = { wet: 't10b_blue_wet', dry: 't10b_blue_dry' };


export const C10B_CHEST_IDS = {
blue: ['c10b_bc1', 'c10b_bc2', 'c10b_bc3', 'c10b_bc4', 'c10b_bc5', 'c10b_bc6'],
white: ['c10b_wc1', 'c10b_wc2', 'c10b_wc3', 'c10b_wc4', 'c10b_wc5', 'c10b_wc6'],
bonus: { blue: 'c10b_bbonus', white: 'c10b_wbonus' },
};
export const C10B_CHEST_ALL = [...C10B_CHEST_IDS.blue, ...C10B_CHEST_IDS.white, C10B_CHEST_IDS.bonus.blue, C10B_CHEST_IDS.bonus.white];


export const NOTE_SO = 'note_so'; // 星の音・ソ（青）
export const NOTE_LA = 'note_la'; // 星の音・ラ（白）


export const C10B_TRACKS = {
blue: 'c10b_blue', // 水鏡の うら（waterStage 0〜2）
gecko: 'c10b_gecko', // 砂の しんし
night: 'c10b_night', // 夜の 湖（短い 場面）
white: 'c10b_white', // こっそり（alertStage 0〜2）
owl: 'c10b_owl', // かい盗
five: 'c10b_five', // 5つの 音（短い）
};
export const C10B_TRACK_IDS = Object.values(C10B_TRACKS);


export const C10B_TILE_FIRST = 521;
export const C10B_TILE_LAST = 550;



export const C10B_WATER = { low: 0, mid: 1, high: 2 };
export const C10B_WATER_START = 1;
export const C10B_WATER_NAMES = ['下', '中', '上'];

export const C10B_BELL_NOTES = { note_re: 0, note_mi: 1, note_fa: 2 };

export const C10B_OWL_TURN_STEPS = 4; // 自分が この 歩数 歩く たびに 見はりが 向きを かえる
export const C10B_OWL_RANGE = 3; // 前の 3マス（扇の 形）
export const C10B_NOISE_MAX = 3; // うすい 氷の もの音 3回で けものが 目を さます
export const C10B_CAUGHT_EASE = 3; // 3回 見つかる（か 起こす）と 見はりが 1ぴき へる

export const C10B_ALERT_NEAR = 4; // 見はりの 見て いる マスまで この マス いないなら「近い」


export const C10B_LV = { blue: 109, white: 111 };


export const C10B_OPEN = 'PART3_C10B_OPEN'; // data/story-c10.js


export const C10B_B = {
start: C10B.start, blueIn: C10B_BLUE.in, blueKey: C10B_BLUE.key, blueBoss: C10B_BLUE.boss, noteSo: C10B_BLUE.note,
whiteIn: C10B_WHITE.in, white2: C10B_WHITE.two, whiteBoss: C10B_WHITE.boss, noteLa: C10B_WHITE.note, act2: C10B.act2,
};
export const C10B_BONUS_B = { b: C10B_BONUS.blue, w: C10B_BONUS.white };
export const C10B_PED_B = { so: C10B_PED.so, la: C10B_PED.la };
export const C10B_MAP_B = { b1: C10B_MAP.blue1, b2: C10B_MAP.blue2, w1: C10B_MAP.white1, w2: C10B_MAP.white2, w3: C10B_MAP.white3 };
export const C10B_BATTLE_B = C10B_BATTLE;
export const C10B_MON_PREFIX_B = C10B_MON_PREFIX;
export const C10B_BOSS_MON_B = C10B_BOSS_MON;
export const C10B_TABLE_B = C10B_TABLE;
export const C10B_CHEST_IDS_B = { blue: C10B_CHEST_IDS.blue, white: C10B_CHEST_IDS.white, bonus: [C10B_CHEST_IDS.bonus.blue, C10B_CHEST_IDS.bonus.white] };
export const C10B_NOTES_B = { so: NOTE_SO, la: NOTE_LA };
export const C10B_TRACKS_B = C10B_TRACKS;
export const C10B_OPEN_B = C10B_OPEN;
