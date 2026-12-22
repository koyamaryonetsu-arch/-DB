





export const C9C = {
raftGo: 'c9_raft_go', // 船着き場で いかだに 乗った（幕が 始まった。題の 画面を 見た）
river: 'c9_river', // 川の 終わり（ピラミッドの 岸）に 着いた（いかだ乗り場が 使える）
p2: 'c9_p2', // さかさのピラミッド 2階に 着いた
riddle: 'c9_riddle', // なぞの番人 ナゾカケに 勝った（中ボス）
p3: 'c9_p3', // 3階に 着いた
p4: 'c9_p4', // 4階（さかさの 大広間）に 着いた
song: 'c9_song', // さかさの 歌で おくの とびらが 開いた
trio2: 'c9_trio2', // 3人組（ヒックリカエール2号）に 勝った（幕の ボス）
note1: 'c9_note1', // 1つめの 星の音（黄・ミ）を 手に 入れた
act3: 'c9_act3', // 第3幕 クリア
};

export const C9C_ACT2 = 'c9_act2';

export const C9C_LINE = ['raftGo', 'river', 'p2', 'riddle', 'p3', 'p4', 'song', 'trio2', 'note1', 'act3'].map((k) => C9C[k]);


export const C9C_MAP = {
river: 'c9c_river', // 地下の川（いかだの 川下り）
p1: 'c9c_p1', // さかさのピラミッド 1階（いちばん 下。17×17）
p2: 'c9c_p2', // 2階（23×23。おくに なぞの番人）
p3: 'c9c_p3', // 3階（27×27。流れる 砂）
p4: 'c9c_p4', // 4階 さかさの 大広間（31×27。おくに 音の 間）
};
export const C9C_MAP_IDS = Object.values(C9C_MAP);
export const C9C_PYR_MAPS = [C9C_MAP.p1, C9C_MAP.p2, C9C_MAP.p3, C9C_MAP.p4]; // 下から 上へ


export const C9C_BATTLE = { riddle: 'c9c_riddle', trio2: 'c9c_trio2' };

export const C9C_MON_PREFIX = 'c9c_';
export const C9C_BOSS_MON = { riddle: 'c9c_nazokake', trio2: 'c9c_hikkuri' };
export const C9C_RIDDLE_NAME = 'ナゾカケ'; // なぞの番人
export const C9C_MECHA_NAME = 'ヒックリカエール2号'; // 3人組の 2つめの メカ


export const C9C_TABLE = { river: 't9c_river', pyr: 't9c_pyr', pyr2: 't9c_pyr2' }; // pyr … 1〜2階・pyr2 … 3〜4階


export const C9C_CHEST_IDS = {
river: ['c9c_r1', 'c9c_r2', 'c9c_r3'], // 川の わき道の 小さな 岸
pyr: ['c9c_q1', 'c9c_q2', 'c9c_q3', 'c9c_q4', 'c9c_q5', 'c9c_q6', 'c9c_q7', 'c9c_q8'], // さかさのピラミッド
};
export const C9C_CHEST_ALL = [...C9C_CHEST_IDS.river, ...C9C_CHEST_IDS.pyr];


export const NOTE_MI = 'note_mi'; // 星の音・ミ（黄。1つめの 星の音）


export const ALGOL = 'algol'; // 人の id・絵の id
export const ALGOL_NAME = 'アルゴル';


export const C9C_TRACKS = {
river: 'c9c_river', // 地下の川
pyramid: 'c9c_pyramid', // さかさのピラミッド
riddle: 'c9c_riddle', // なぞの番人
trio2: 'c9c_trio2', // ヒックリカエール2号
algol: 'c9c_algol', // 少年
note: 'c9c_note', // 星の音を 手に 入れた
};
export const C9C_TRACK_IDS = Object.values(C9C_TRACKS);


export const C9C_TILE_FIRST = 447;
export const C9C_TILE_LAST = 470;


export const C9C_SPICA_LIGHT = 4; // 地下の川は 暗い（スピカの 光 4マス）
export const C9C_FLIP_STATES = ['up', 'down']; // 向き（up … ふつう〈ゆかを 歩く〉/ down … さかさ〈天じょうを 歩く〉）

export const C9C_SONG = ['sun', 'sand', 'moon', 'star'];
export const C9C_SONG_REVERSED = [...C9C_SONG].reverse();
