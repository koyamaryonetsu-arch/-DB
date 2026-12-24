// 第5部「名もない大地」第1章 第2幕「草の海」の 曲（第151回 F班。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part5.md の「実装メモ: 曲（第1章 第2幕）」。すべて この ゲームの オリジナル。楽器の 決まりは audio-c15a.js（弦と オルゴールは つかわない）
//
// ・c15b_sea … 草の 海（ホの 音階 112。歩いて 太鼓に 近づくほど、太鼓が 大きく・楽器が ふえる SEA5_LEVELS）
// ・c15b_back … 首長の 背中の 上（3拍子 76。同じ ふしが 夕方 → 星 → 朝 で かわる。だん 0・1・2）
// ・c15b_boss … 草山の ドスン（イ短調 132。ねむそうで 重い。丸まって 転がる 間〈だん 2〉は ぐるぐる・目が 回って いる 間〈だん 3〉は ふらふら）
import { C9A_TOOLS } from './audio-c9a.js';
import { DONDOKO, drone } from './audio-c15a.js';
import { shift } from './audio-c14a.js';

const { SHARP, bassLine, comp, arp, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const W = { sp: SHARP, bar: 12 };

// ═════════════ c15b_sea: 草の 海（ホの 音階 112）═════════════
export const SEA5_LEVELS = [0.4, 0.6, 0.8, 1]; // 太鼓まで 遠い → 近い
export const SEA5_LAYERS = [['wood_flute', 'bass', 'rustle'], ['far'], ['near', 'marimba'], ['choir', 'claps']];
const SE = {
  intro: ['Em', 'Em'],
  A: ['Em', 'D', 'A', 'Em', 'Em', 'D', 'C', 'Em'],
  B: ['G', 'G', 'Em', 'C', 'G', 'D', 'Am', 'Bm'],
  C: ['Em', 'Em', 'C', 'D'],
};
const SEA_A = [
  'E5:6! G5:2 B5:8', 'A5:4 F#5:4 D5:8', 'E5:4! A5:4 C#6:6 E6:2', 'B5:12 r:4',
  'E6:6! D6:2 B5:4 G5:4', 'A5:4 D6:4 F#6:8', 'E6:4 D6:4 C6:4 G5:4', 'E5:12 r:4',
];
const SEA_B = [
  // 大地の ふし
  'G5:4! C6:4 D6:8', 'G6:8 F6:8', 'E6:6 D6:2 B5:8', 'C6:4 D6:4 E6:8',
  'D6:6! B5:2 G5:4 B5:4', 'A5:4 D6:4 F#6:4 A6:4', 'G6:4 E6:4 C6:8', 'D6:4 B5:4 F#5:8',
];
const SEA_C = ['r:16', 'r:8 B5:8', 'r:16', 'r:8 A5:4 D6:4']; // 耳を すます
const CALL = [DONDOKO, 'r:16'];
const WAVE = 'sh:2? sh:1? sh:1? sh:2 sh:2? r:2 sh:1? sh:1? sh:2 r:2';
const seaSec = (prog, mel, { bass = '1:6! 5:2 8:4 5:4', log = '0:2 1:2? 2:2? 1:2? 3:2 2:2? 1:2? 2:2?', call = CALL, near = CALL, air = WAVE, claps = 'r:4 p:4 r:4 p:4', last } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 40, ...S }),
  arp(prog, log, { center: 70, ...S }),
  drone(prog, 48, { mods: '?' }),
  drums(prog.length, air),
  drums(prog.length, call, { last }),
  drums(prog.length, near, { last }),
  drums(prog.length, claps),
];
const c15bSea = {
  bpm: 112, bar: 16, reverb: 0.42, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.165, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.14, role: 'bass', minIntensity: 0 },
    { i: 'marimba', v: 0.13, role: 'harmony', minIntensity: 0.75, pan: 0.22 },
    { i: 'choir', v: 0.1, role: 'harmony', minIntensity: 0.95, pan: -0.15 },
    { drums: true, v: 0.5, minIntensity: 0 },
    // 遠い 太鼓・近い 太鼓（同じ たたき方）
    { drums: true, v: 0.24, minIntensity: 0.55, send: 1.2 },
    { drums: true, v: 0.28, minIntensity: 0.75 },
    { drums: true, v: 0.7, minIntensity: 0.95 },
  ],
  sections: {
    intro: seaSec(SE.intro, ['r:16', 'r:8 B4:4 D5:4'], { bass: '1:16', log: 'r:8 2:4? r:4' }),
    A: seaSec(SE.A, SEA_A),
    B: seaSec(SE.B, SEA_B, { bass: '1:4! 5:4 8:4 5:4', near: [DONDOKO, 'dn:4 r:4 dk:4 r:4'] }),
    C: seaSec(SE.C, SEA_C, { bass: '1:16?', log: 'r:16', claps: 'r:16' }),
    A2: seaSec(SE.A, [...SEA_A.slice(0, 7), 'E5:8! B4:4 r:4'], { bass: '1:4! 8:4 5:4 8:4', near: DONDOKO, log: '0:2 1:1? 2:1? 3:2 2:2? 0:2 1:1? 2:1? 4:2 3:2?' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c15b_back: 首長の 背中の 上（3拍子 76）═════════════
// 野原が ゆらりと 歩く。1小節に 2つ、ゆれる。足音は 2小節に 1歩
export const BACK5_TIMES = ['eve', 'star', 'morn'];
const BK = {
  eve: ['C', 'G', 'F', 'C', 'Am', 'Em', 'F', 'G', 'F', 'C', 'Dm', 'G', 'F', 'C', 'Dm G', 'C'],
  star: ['Am', 'Em', 'F', 'C', 'Dm', 'Em', 'F', 'G', 'F', 'C', 'Dm', 'G', 'F', 'Am', 'Dm G', 'Am'],
  morn: ['D', 'A', 'G', 'D', 'Bm', 'F#m', 'G', 'A', 'G', 'D', 'Em', 'A', 'G', 'D', 'Em A', 'D'],
};
export const BACK5 = [
  'E5:6 G5:4 A5:2', 'G5:8 D5:4', 'C6:6 A5:4 F5:2', 'G5:12', 'C6:6 E6:4 D6:2', 'B5:6 G5:6', 'A5:4 C6:2 A5:4 F5:2', 'G5:8 r:4',
  'A5:6 C6:4 D6:2', 'E6:8 C6:4', 'D6:6 F6:4 E6:2', 'D6:12', 'C6:6 A5:6', 'G5:6 E6:6', 'D6:6 B5:6', 'C6:8 r:4',
];
const backSec = (prog, { flute, bell, bass, plk, log, choir, step, air } = {}) => [
  flute ? bars(flute) : rest(16, 12),
  bass ? bassLine(prog, bass, { lo: 38, ...W }) : rest(16, 12),
  bell ? bars(bell) : rest(16, 12),
  plk ? arp(prog, plk, { center: 62, ...W }) : rest(16, 12),
  log ? arp(prog, log, { center: 71, ...W }) : rest(16, 12),
  choir ? drone(prog.map((x) => x.split(' ')[0]), 48, { mods: choir }).replace(/:16/g, ':12') : rest(16, 12),
  step ? drums(16, step) : rest(16, 12),
  air ? drums(16, air) : rest(16, 12),
];
const c15bBack = {
  bpm: 76, bar: 12, reverb: 0.5, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.16, role: 'lead' },
    { i: 'bass', v: 0.12, role: 'bass' },
    { i: 'bell', v: 0.17, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'pluck', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'marimba', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.22 },
    { i: 'choir', v: 0.085, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.34, minIntensity: 0 },
    { drums: true, v: 0.4, minIntensity: 0 },
  ],
  sections: {
    // 夕方（木の 笛・はじく 音・あたたかい）
    eve: backSec(BK.eve, { flute: BACK5, bass: '1:6 5:6', plk: '0:2 2:2? 3:2? 1:2 2:2? 3:2?', step: ['dn:12?', 'r:12'] }),
    // 星（ベルが ひとつずつ ともる・声が とても 低く・虫の 音）
    star: backSec(BK.star, { bell: BACK5, bass: '1:12?', choir: '?', plk: ['0:6? r:6', 'r:12'], air: ['r:4 sh:1? sh:1? r:6', 'r:8 sh:1? sh:1? r:2'] }),
    // 朝（1つ 高い キー・木の 音が 走る・手びょうし）
    morn: backSec(BK.morn, { flute: shift(BACK5, 2), bass: '1:6! 5:6', plk: '0:2 2:2? 3:2? 1:2 2:2? 3:2?', log: '0:2? 1:2? 2:2? 3:2? 2:2? 1:2?', choir: '', step: ['dn:6 dk:4? dk:2?', 'dn:6? r:6'], air: 'r:6 p:4 r:2' }),
  },
  form: ['eve'],
  loopFrom: 0,
  phases: BACK5_TIMES.map((t) => ({ transpose: 0, tempo: 1, form: [t], loopFrom: 0 })),
};

// ═════════════ c15b_boss: 草山の ドスン（イ短調 132）═════════════
const DS = {
  intro: ['Am', 'E'],
  A: ['Am', 'Am', 'F', 'E', 'Am', 'G', 'F E', 'Am'],
  B: ['Dm', 'Am', 'E', 'Am', 'Dm', 'Am', 'B', 'E'],
  C: ['F', 'F', 'E', 'E'],
  roll: ['Am', 'G', 'F', 'E'],
  dizzy: ['Am', 'F', 'Am', 'E'],
};
export const DOSUN5_MOTIF = [0, -5, 0, 3];
const DOSUN_A = [
  'A5:4! E5:4 A5:4 C6:4', 'D6:4 C6:4 A5:8', 'C6:6! A5:2 F5:4 A5:4', 'G#5:4 B5:4 E6:8',
  'A5:4! E5:4 A5:4 C6:4', 'D6:4 B5:4 G5:8', 'A5:4! C6:4 B5:4 G#5:4', 'A5:12! r:4',
];
const DOSUN_B = [
  'D6:6! F6:2 E6:4 D6:4', 'C6:4 E6:4 A5:8', 'B5:4 E6:4 G#6:8', 'A6:8 E6:8',
  'F6:6! E6:2 D6:4 F6:4', 'E6:4 C6:4 A5:8', 'D#6:4 F#6:4 B5:8', 'E6:8 B5:4 G#5:4',
];
const DOSUN_C = ['C6:8 A5:8', 'A5:8 F5:8', 'B5:8 G#5:8', 'E5:12 r:4']; // ふわぁ…（あくび）
// ぐるぐる（同じ 所を 回りながら 下って くる）
const DOSUN_ROLL = [
  'A5:2! B5:2 C6:2 B5:2 A5:2 B5:2 C6:2 E6:2', 'G5:2! A5:2 B5:2 A5:2 G5:2 A5:2 B5:2 D6:2',
  'F5:2! G5:2 A5:2 G5:2 F5:2 G5:2 A5:2 C6:2', 'E5:2! G#5:2 B5:2 G#5:2 E5:2 G#5:2 B5:2 E6:2',
];
// ふらふら
const DOSUN_DIZZY = ['E6:3 D#6:3 E6:6 C6:4', 'C6:3 B5:3 C6:6 A5:4', 'E6:3 D#6:3 E6:6 C6:4', 'B5:3 A#5:3 B5:6 G#5:4'];
const dosunSec = (prog, { mel, flute, bass = '1:4! r:4 5:4 r:4', stab = 'r:4 x:2. r:2 r:4 x:2. r:2', choir, big = 'dn:4! r:2 dk:2 dn:4! dk:4', air, first, last } = {}) => [
  mel ? bars(mel) : rest(prog.length),
  bass ? bassLine(prog, bass, { lo: 38, ...S }) : rest(prog.length),
  stab ? comp(prog, stab, { center: 64, ...S }) : rest(prog.length),
  choir ? drone(prog.map((x) => x.split(' ')[0]), 48, { mods: choir === true ? '' : choir }) : rest(prog.length),
  flute ? bars(flute) : rest(prog.length),
  drums(prog.length, big, { first, last }),
  air ? drums(prog.length, air) : rest(prog.length),
];
const c15bBoss = {
  bpm: 132, bar: 16, reverb: 0.34, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.145, role: 'lead' },
    { i: 'bass', v: 0.16, role: 'bass' },
    { i: 'marimba', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'choir', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { i: 'wood_flute', v: 0.165, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.4, minIntensity: 0 },
    { drums: true, v: 0.6, minIntensity: 0 },
  ],
  sections: {
    // いびき（ぐぅ… ドスン）
    intro: dosunSec(DS.intro, { mel: ['r:16', 'r:8 E5:4 G#5:4'], bass: '1:16!', stab: null, choir: true, big: 'dn:16!', last: 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2' }),
    A: dosunSec(DS.A, { mel: DOSUN_A, last: DONDOKO }),
    B: dosunSec(DS.B, { mel: DOSUN_B, bass: '1:4! 8:4 5:4 8:4', choir: '?', big: 'dn:4! dk:2 dk:2 dn:4! dk:2 dk:2', air: 'r:4 p:4 r:4 p:4', last: 'dn:4! dk:2 dk:2 dn:4! r:4' }),
    C: dosunSec(DS.C, { mel: DOSUN_C, bass: '1:16', stab: null, choir: true, big: 'dn:16', last: 'dn:4! dk:2 dk:2 dk:2 dk:2 dk:2 dk:2' }),
    A2: dosunSec(DS.A, { mel: DOSUN_A, bass: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', air: 'r:4 p:4 r:4 p:4', last: DONDOKO }),
    roll: dosunSec(DS.roll, { mel: DOSUN_ROLL, bass: '1:2! 1:2 1:2 1:2 1:2 1:2 1:2 1:2', stab: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', big: 'dn:2! dk:1 dk:1 dk:2 dk:1 dk:1 dn:2! dk:1 dk:1 dk:2 dk:1 dk:1', air: 'r:4 p:4 r:4 p:4' }),
    dizzy: { bpm: 96, ch: dosunSec(DS.dizzy, { flute: DOSUN_DIZZY, bass: '1:8? 5:8?', stab: 'r:8 x:4? r:4', big: 'dn:4? r:12', air: 'r:8 p:4? r:4' }) },
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  // 0・1 ふつう（HP 半分から 1）／ 2 丸まって 転がる ／ 3 目が 回って いる（チャンス）
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1.05 }, { transpose: 0, tempo: 1.12, form: ['roll'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['dizzy'], loopFrom: 0 }],
  pinch: { n: 'A6:2 A#6:2 A6:2 E6:2 A6:2 A#6:2 A6:2 E6:2', i: 'chip_arp', v: 0.028 },
};

for (const tr of [c15bSea, c15bBack, c15bBoss]) tr.ch = oldView(tr);
export const C15B_LINES = { seaA: SEA_A, seaB: SEA_B, dosunA: DOSUN_A, dosunRoll: DOSUN_ROLL };
// 曲の id は 第5部 第1章 第2幕の 約束の 名前（かえない）
export const C15B_MUSIC = { c15b_sea: c15bSea, c15b_back: c15bBack, c15b_boss: c15bBoss };
export const C15B_MUSIC_IDS = Object.keys(C15B_MUSIC);
