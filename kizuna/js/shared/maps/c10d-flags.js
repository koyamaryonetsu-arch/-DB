






export const C10D = {
start: 'c10d_start', // くぼ地で 音さを 鳴らした（6つの 台の 光が 星の塔の てっぺんを 指す。幕が 始まった。題の 画面を 見た）
top: 'c10d_top', // 星の塔の てっぺんで 音さを 鳴らした（光の 階段が 出た）
gate1: 'c10d_gate1', // 1つめの 門の 番人に 勝った（門が 開いた。開いた まま）
gate2: 'c10d_gate2',
gate3: 'c10d_gate3',
gate4: 'c10d_gate4',
mirror: 'c10d_mirror', // 鏡に 勝った（幕の ボス）
note: 'c10_note_do', // 金の 音（ド）
bridge: 'c10d_bridge', // 星見の丘で 星の橋の 場面を 見た
act4: 'c10_act4', // くぼ地の 8つめの 台（幕と 第2章の クリア）
};

export const C10D_ACT3 = 'c10_act3';
export const C10D_LINE = [C10D.start, C10D.top, C10D.gate1, C10D.gate2, C10D.gate3, C10D.gate4, C10D.mirror, C10D.note, C10D.bridge, C10D.act4];

export const C10D_GATES = [C10D.gate1, C10D.gate2, C10D.gate3, C10D.gate4];



export const C10D_WELL = { w1: 'c10d_well1', w2: 'c10d_well2', w3: 'c10d_well3', w4: 'c10d_well4' };
export const C10D_WELLS = [C10D_WELL.w1, C10D_WELL.w2, C10D_WELL.w3, C10D_WELL.w4];

export const C10D_BLESS = { heal: 'heal', mind: 'mind', power: 'power' };
export const C10D_BLESS_IDS = [C10D_BLESS.heal, C10D_BLESS.mind, C10D_BLESS.power];
export const C10D_BLESS_NAMES = { heal: 'いやしの水', mind: 'ちえの水', power: '力の水' };

export const C10D_POWER_MULT = 1.2;

export const C10D_POWER_KEY = 'c10dPower';

export const C10D_REFILL_LOSSES = 3;

export const C10D_PED = { do: 'c10_ped_do' };


export const C10D_MAP = {
stair1: 'c10d_stair1', // 星の 階段 1（門 1・いずみ 1）
stair2: 'c10d_stair2', // 星の 階段 2（門 2・3・いずみ 2・3）
stair3: 'c10d_stair3', // 星の 階段 3（門 4・いずみ 4）
summit: 'c10d_summit', // いただき（幕の ボス）
};
export const C10D_MAP_IDS = Object.values(C10D_MAP);
export const C10D_STAIR_MAPS = [C10D_MAP.stair1, C10D_MAP.stair2, C10D_MAP.stair3];


export const C10D_BATTLE = { gate1: 'c10d_gate1', gate2: 'c10d_gate2', gate3: 'c10d_gate3', gate4: 'c10d_gate4', mirror: 'c10d_mirror' };
export const C10D_GATE_BATTLES = [C10D_BATTLE.gate1, C10D_BATTLE.gate2, C10D_BATTLE.gate3, C10D_BATTLE.gate4];

export const C10D_MON_PREFIX = 'c10d_';
export const C10D_MON = { shard: 'c10d_shard', shardS: 'c10d_shard_s', mirare: 'c10d_mirare', copy: 'c10d_copy' };
export const C10D_BOSS_MON = { mirror: 'c10d_mirare' };
export const C10D_MIRROR_NAME = '光をはかる鏡　ミラーレ';
export const C10D_MIRROR_SHORT = 'ミラーレ';


export const C10D_CHEST_IDS = ['c10d_c1', 'c10d_c2', 'c10d_c3', 'c10d_c4', 'c10d_c5', 'c10d_c6'];


export const NOTE_DO = 'note_do'; // 星の音・ド（金）


export const C10D_TRACKS = {
stairs: 'c10d_stairs', // 星の 階段（field.gateStage 0〜4）
gate: 'c10d_gate', // 門の 番人
mirror: 'c10d_mirror', // 鏡
bridge: 'c10d_bridge', // 星の橋（止まる 所で 曲も 止まりきらない）
seven: 'c10d_seven', // 7つの 音（短い）
};
export const C10D_TRACK_IDS = Object.values(C10D_TRACKS);

export const C10D_GATE_MAX = 4;


export const C10D_TILE_FIRST = 591;
export const C10D_TILE_LAST = 620;


export const C10D_RING_NOTES = { note_re: 'red', note_mi: 'yellow', note_fa: 'green', note_so: 'blue', note_la: 'white', note_si: 'purple' };
export const C10D_RING_COLORS = ['red', 'yellow', 'green', 'blue', 'white', 'purple'];


export const C10D_LV = { gate1: 115, gate2: 116, gate3: 116, gate4: 117, mirror: 118 };


export const C10D_OPEN = 'PART3_C10D_OPEN'; // data/story-c10.js


export const C10D_B = {
act3: C10D_ACT3, start: C10D.start, top: C10D.top, gate1: C10D.gate1, gate2: C10D.gate2, gate3: C10D.gate3, gate4: C10D.gate4,
mirror: C10D.mirror, noteDo: C10D.note, bridge: C10D.bridge, act4: C10D.act4,
};
export const C10D_WELL_B = C10D_WELLS;
export const C10D_PED_B = C10D_PED;


export const C10D_POWER_B = 'c10d_power';
export const C10D_MAP_B = { s1: C10D_MAP.stair1, s2: C10D_MAP.stair2, s3: C10D_MAP.stair3, top: C10D_MAP.summit };
export const C10D_BATTLE_B = C10D_BATTLE;
export const C10D_GATES_B = C10D_GATE_BATTLES;
export const C10D_MON_PREFIX_B = C10D_MON_PREFIX;
export const C10D_BOSS_MON_B = { mirror: C10D_MON.mirare, copy: C10D_MON.copy };
export const C10D_CHEST_IDS_B = C10D_CHEST_IDS;
export const C10D_NOTES_B = { do: NOTE_DO };
export const C10D_TRACKS_B = C10D_TRACKS;
export const C10D_OPEN_B = C10D_OPEN;
