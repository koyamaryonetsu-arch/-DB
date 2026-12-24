// 第5部「名もない大地」第1章 第3幕「ドンドコ村」の 曲（第153回 F班。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part5.md の「実装メモ: 曲（第1章 第3幕・第4幕）」。すべて この ゲームの オリジナル。楽器の 決まりは audio-c15a.js（弦と オルゴールは つかわない）
//
// ・c15c_village … 村の 昼（ハ長調 116・はねる。ふしが「ドン、ドコ、ドン」の リズムで 話す。合図を おぼえると 楽器が ふえる VILLAGE5_LEVELS）
// ・c15c_jungle … 密林と 滝（トの 音階 104。木の 音が ぴょん、ぴょん。滝の 地図では 水の 音 JUNGLE5_LEVELS）
// ・c15c_feast … 太鼓の 夜（イの 音階 132。主役は 太鼓。かけ声と 太鼓だけの 区切りが 2つ）
// ・c15c_boss … 船団（ハ短調 8分の6 160。いばって いるが、よく つまずく。だん 0・1 戦い・2 チクタク・3 入江の しのび足 CREW5_PHASES）
import { C9A_TOOLS } from './audio-c9a.js';
import { DONDOKO, drone } from './audio-c15a.js';

const { SHARP, FLAT, bassLine, comp, arp, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const F = { sp: FLAT };
const J = { sp: FLAT, bar: 12 };

// ═════════════ c15c_village: 村の 昼（ハ長調 116・はねる）═════════════
// 言葉は 太鼓。ふしも 太鼓と 同じ「長い・短い 短い・長い」で 話しかけて、答える
export const VILLAGE5_LEVELS = [0.6, 0.8, 1]; // 合図を おぼえる 前 → おぼえた → お祝いの あと
export const VILLAGE5_LAYERS = [['wood_flute', 'bass', 'pluck', 'drum'], ['marimba'], ['choir', 'claps']];
const VL = {
  intro: ['C', 'C'],
  A: ['C', 'F', 'C', 'G', 'C', 'F', 'Bb', 'C'],
  B: ['Am', 'Em', 'F', 'C', 'Am', 'Em', 'F', 'G'],
  C: ['C', 'F', 'C', 'G'],
};
const VILLAGE_A = [
  'E5:4! G5:2 A5:2 G5:8', 'A5:4 C6:2 A5:2 F5:8', 'E5:4! G5:2 A5:2 C6:8', 'D6:4 B5:2 A5:2 G5:4 r:4',
  'C6:4! E6:2 D6:2 C6:4 G5:4', 'A5:4 C6:2 D6:2 F6:8', 'F6:4 D6:4 Bb5:4 D6:4', 'C6:12 r:4',
];
const VILLAGE_B = [
  'C6:3! B5:3 A5:2 E5:8', 'G5:3 A5:3 B5:2 G5:8', 'A5:4 C6:4 F6:4 E6:4', 'E6:6 D6:2 C6:8',
  'A5:3! C6:3 E6:2 A6:8', 'G6:3 E6:3 D6:2 B5:8', 'C6:4 F6:4 A6:4 F6:4', 'G6:8 D6:4 r:4',
];
// 太鼓が 話す → 笛が まねを する
const VILLAGE_C = ['r:16', 'C6:4! A5:2 A5:2 F5:4 r:4', 'r:16', 'D6:2! D6:2 r:2 D6:2 G5:4 r:4'];
const TALK5 = [DONDOKO, 'r:16', 'dk:2! dk:2 r:2 dk:2 dn:8!', 'r:16'];
const villageSec = (prog, mel, { bass = '1:4! r:2 5:2 1:4 5:4', pluck = '0:2 r:2 1:2? 2:2? r:2 1:2? 3:2? 2:2?', log = 'r:4 1:2? 2:2? r:4 3:2? 1:2?', choir = '?', big = [DONDOKO, 'dn:4 dk:2? dk:2? dn:4 dk:4?'], claps = 'r:4 p:4 r:4 p:4', last } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 38, ...F }),
  arp(prog, pluck, { center: 62, ...F }),
  arp(prog, log, { center: 71, ...F }),
  choir === null ? rest(prog.length) : drone(prog, 48, { ...F, mods: choir }),
  drums(prog.length, big, { last }),
  drums(prog.length, claps),
];
const c15cVillage = {
  bpm: 116, bar: 16, swing: 0.12, reverb: 0.34, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.166, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.14, role: 'bass', minIntensity: 0 },
    { i: 'pluck', v: 0.105, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'marimba', v: 0.135, role: 'harmony', minIntensity: 0.75, pan: 0.24 },
    { i: 'choir', v: 0.08, role: 'harmony', minIntensity: 0.95, pan: 0 },
    { drums: true, v: 0.36, minIntensity: 0 },
    { drums: true, v: 0.44, minIntensity: 0.95 },
  ],
  sections: {
    intro: villageSec(VL.intro, ['r:16', 'r:8 G5:4 A5:4'], { bass: '1:16', pluck: 'r:16', log: 'r:16', choir: null }),
    A: villageSec(VL.A, VILLAGE_A, { last: DONDOKO }),
    B: villageSec(VL.B, VILLAGE_B, { bass: '1:4! 5:4 8:4 5:4', pluck: '0:2 1:2? 2:2? 3:2? 1:2? 2:2? 3:2? 2:2?', big: 'dn:4 dk:2? dk:2? dn:4 dk:4', last: 'dn:4! dk:2 dk:2 dn:4! r:4' }),
    C: villageSec(VL.C, VILLAGE_C, { bass: '1:4! r:12', pluck: ['r:16', '0:4? 1:4? 2:4? r:4'], log: 'r:16', choir: null, big: TALK5, claps: ['r:16', 'r:12 p:4'] }),
    A2: villageSec(VL.A, [...VILLAGE_A.slice(0, 7), 'C6:8 G5:4 r:4'], { bass: '1:4! 8:4 5:4 8:4', log: '0:2 1:1? 2:1? 3:2 2:2? r:4 3:2? 2:2?', choir: '', last: DONDOKO }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c15c_jungle: 密林と 滝（トの 音階 104）═════════════
export const JUNGLE5_LEVELS = [0.7, 1]; // 密林・滝
export const JUNGLE5_LAYERS = [['wood_flute', 'bass', 'marimba', 'drum', 'leaf'], ['bell', 'choir', 'water']];
const JG = {
  intro: ['Gm', 'Gm'],
  A: ['Gm', 'C', 'Gm', 'F', 'Gm', 'C', 'Dm', 'Gm'],
  B: ['Eb', 'F', 'Gm', 'Gm', 'Eb', 'F', 'C', 'D'],
  C: ['Gm', 'Gm', 'C', 'D'],
};
const JUNGLE_A = [
  'G5:3! Bb5:3 D6:2 C6:6 r:2', 'E6:3 D6:3 C6:2 G5:8', 'Bb5:3! D6:3 F6:2 D6:6 r:2', 'C6:3 A5:3 F5:2 A5:8',
  'G5:3! Bb5:3 D6:2 G6:6 r:2', 'E6:3 G6:3 E6:2 C6:8', 'D6:4 F6:4 E6:2 D6:2 A5:4', 'G5:12 r:4',
];
const JUNGLE_B = [
  'Eb6:6! D6:2 Bb5:8', 'C6:6 D6:2 F6:8', 'D6:4 Bb5:4 G5:8', 'A5:4 Bb5:4 D6:8',
  'G6:6! F6:2 Eb6:8', 'F6:4 C6:4 A5:8', 'E6:4 G6:4 C6:8', 'A5:4 D6:4 F#6:8',
];
// 鳥の 声（葉っぱの 上の ほうで）
const JUNGLE_C = ['r:16', 'r:8 G6:1 r:1 A6:1 r:1 G6:2 r:2', 'r:12 E6:1 r:1 G6:1 r:1', 'r:8 F#6:2 D6:2 A5:4'];
const HOP = '0:3 2:3? 1:2? 3:3 2:3? 1:2?'; // ぴょん、ぴょん
const POM = ['dn:3 r:3 dk:2? r:4 dk:2? dk:2?', 'dn:3 r:3 dk:2? dn:4? r:4'];
const jungleSec = (prog, mel, { bass = '1:3! r:3 5:2 r:4 8:4', log = HOP, fall = '4:2? 3:2? 2:2? 1:2? 2:2? 1:2? 2:2? 3:2?', big = POM, leaf = 'sh:2? r:2 sh:1? sh:1? r:2 R:2? r:2 sh:2? r:2', last } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 38, ...F }),
  arp(prog, log, { center: 69, ...F }),
  arp(prog, fall, { center: 74, ...F }),
  drone(prog, 48, { ...F, mods: '?' }),
  drums(prog.length, big, { last }),
  drums(prog.length, leaf),
  drums(prog.length, 'sh:1 sh:1? sh:1? sh:1? sh:1 sh:1? sh:1? sh:1? sh:1 sh:1? sh:1? sh:1? sh:1 sh:1? sh:1? sh:1?'),
];
const c15cJungle = {
  bpm: 104, bar: 16, reverb: 0.46, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.166, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },
    { i: 'marimba', v: 0.135, role: 'harmony', minIntensity: 0, pan: 0.22 },
    // 滝（ベルが 上から こぼれる・低い 声・水の 音）
    { i: 'bell', v: 0.055, role: 'harmony', minIntensity: 0.95, pan: -0.3 },
    { i: 'choir', v: 0.08, role: 'harmony', minIntensity: 0.95, pan: 0 },
    { drums: true, v: 0.36, minIntensity: 0 },
    { drums: true, v: 0.5, minIntensity: 0 },
    { drums: true, v: 0.24, minIntensity: 0.95 },
  ],
  sections: {
    intro: jungleSec(JG.intro, ['r:16', 'r:8 G5:3 A5:3 Bb5:2'], { bass: '1:16' }),
    A: jungleSec(JG.A, JUNGLE_A, { last: 'dn:3 r:3 dk:2 dk:2 dk:2 dk:2? dk:2?' }),
    B: jungleSec(JG.B, JUNGLE_B, { bass: '1:4! 5:4 8:4 5:4', log: '0:2 1:2? 2:2? 3:2? 1:2 2:2? 3:2? 2:2?', big: 'dn:4 r:2 dk:2? dn:4 dk:4?', last: DONDOKO }),
    // 耳を すます（おなかの 太鼓が ポン、ポン）
    C: jungleSec(JG.C, JUNGLE_C, { bass: '1:16?', log: ['0:3? r:13', 'r:16'], big: ['r:4 dn:2 dn:2 r:8', 'r:16', 'r:4 dn:2 dn:2 r:2 dk:2 r:4', 'dk:2? dk:2? dk:2 dk:2 dn:4! r:4'] }),
    A2: jungleSec(JG.A, [...JUNGLE_A.slice(0, 7), 'G5:8 D5:4 r:4'], { log: '0:2 2:1? 1:1? 3:2? 1:2? 2:2 4:1? 3:1? 2:2? 1:2?', last: 'dn:3 r:3 dk:2 dk:2 dk:2 dk:2? dk:2?' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c15c_feast: 太鼓の 夜（イの 音階 132）═════════════
const FS = {
  intro: ['Am', 'Am', 'Am', 'Am'],
  A: ['Am', 'D', 'Am', 'G', 'Am', 'D', 'C', 'Am'],
  D1: Array(8).fill('Am'),
  B: ['Am', 'Am', 'F', 'G', 'Am', 'D', 'F', 'Em'],
  D2: Array(4).fill('Am'),
};
const FEAST_A = [
  'A5:2! A5:2 C6:2 D6:2 E6:4 A5:4', 'F#6:2 E6:2 D6:4 A5:8', 'C6:2! C6:2 D6:2 E6:2 G6:4 E6:4', 'D6:4 B5:2 D6:2 G5:8',
  'A5:2! A5:2 C6:2 D6:2 E6:4 A6:4', 'F#6:4 A6:4 F#6:4 D6:4', 'E6:2 G6:2 E6:2 D6:2 C6:4 G5:4', 'A5:4! E5:2 G5:2 A5:4 r:4',
];
// みんなで 大地の ふしを 歌う
const FEAST_B = [
  'A5:4! D6:4 E6:8', 'A6:8 G6:8', 'A6:6 F6:2 C6:8', 'B5:4 D6:4 G6:8',
  'E6:4! D6:4 C6:8', 'A5:4 D6:4 F#6:8', 'A6:4 F6:4 C6:4 A5:4', 'B5:8 E6:4 r:4',
];
// 太鼓だけの 会話（大きい 太鼓が 聞く → 小さい 太鼓が 答える → いっしょに）
const DRUM_TALK = [
  'dn:2! dn:2 r:2 dn:2! dn:4 r:4', 'dk:2! dk:2 r:2 dk:2! dk:4 r:4',
  'dn:2! dk:1 dk:1 dn:2! dk:1 dk:1 dn:4! r:4', 'dk:1! dk:1 dk:1 dk:1 dk:2! dk:2 dn:4! r:4',
  'dn:3! dn:3 dn:2 dk:2! dk:2 dk:2 dk:2', 'dn:3! dn:3 dn:2 dk:1! dk:1 dk:1 dk:1 dk:2 dk:2',
  'dn:2! dk:1 dk:1 dn:2! dk:1 dk:1 dn:2! dk:1 dk:1 dn:2! dk:1 dk:1', DONDOKO,
];
const DANCE = ['dn:2! dk:1 dk:1 dk:2 dk:2 dn:2! dn:2 dk:2 dk:2', 'dn:2! dk:1 dk:1 dk:2 dk:2 dn:4! dk:1 dk:1 dk:2'];
const octDown = (x) => x.replace(/([A-G][#b]?)(\d):/g, (_, k, o) => `${k}${o - 1}:`);
const feastSec = (prog, mel, { bass = '1:4! 8:2 5:2 1:4 5:4', log = '0:2 1:1? 2:1? 3:2 2:2? 0:2 1:1? 2:1? 4:2 2:2?', choir, big = DANCE, claps = 'r:4 p:4 r:4 p:2 p:2', first, last } = {}) => [
  mel ? bars(mel) : rest(prog.length),
  bass ? bassLine(prog, bass, { lo: 38, ...S }) : rest(prog.length),
  log ? arp(prog, log, { center: 69, ...S }) : rest(prog.length),
  choir || rest(prog.length),
  drums(prog.length, big, { first, last }),
  claps ? drums(prog.length, claps) : rest(prog.length),
];
const HEY = '[A3 E4]:4! r:4';
const c15cFeast = {
  bpm: 132, bar: 16, reverb: 0.34, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.19, role: 'lead' },
    { i: 'bass', v: 0.13, role: 'bass' },
    { i: 'marimba', v: 0.09, role: 'harmony', minIntensity: 0, pan: 0.24 },
    { i: 'choir', v: 0.095, role: 'harmony', minIntensity: 0, pan: -0.1 },
    // 主役（ほかの 曲より 大きい）
    { drums: true, v: 0.5, minIntensity: 0 },
    { drums: true, v: 0.42, minIntensity: 0 },
  ],
  sections: {
    // 1つの 太鼓 → みんなの 太鼓
    intro: feastSec(FS.intro, null, { bass: null, log: null, big: [DONDOKO, DONDOKO, DANCE[0], 'dk:1 dk:1 dk:1 dk:1 dk:1 dk:1 dk:1 dk:1 dn:4! dn:4!'], claps: ['r:16', 'r:12 p:4', 'r:4 p:4 r:4 p:4', 'r:8 p:4! p:4!'] }),
    A: feastSec(FS.A, FEAST_A, { last: DONDOKO }),
    // 太鼓の 見せ場（かけ声）
    D1: feastSec(FS.D1, null, {
      bass: ['r:16', 'r:16', 'r:8 1:4! r:4', 'r:8 1:4! r:4', '1:3! 1:3 1:2 r:8', '1:3! 1:3 1:2 r:8', '1:16', '1:4! r:4 1:4! r:4'], log: null,
      choir: `r:12 [A3 E4]:2! r:2 r:12 [A3 E4]:2! r:2 r:8 ${HEY} r:8 ${HEY} r:16 r:16 [A3 E4]:16 ${HEY} ${HEY}`,
      big: DRUM_TALK, claps: ['r:12 p:4', 'r:12 p:4', 'r:8 p:4! r:4', 'r:8 p:4! r:4', 'r:16', 'r:16', 'p:4 p:4 p:4 p:4', 'r:8 p:4! r:4'],
    }),
    B: feastSec(FS.B, FEAST_B, { bass: '1:4! 8:4 5:4 8:4', choir: octDown(bars(FEAST_B)), big: 'dn:4! dk:2 dk:2 dn:4 dk:2 dk:2', claps: 'r:4 p:4 r:4 p:4', last: 'dn:4! dk:2 dk:2 dn:4! r:4' }),
    // だんだん 近づく
    D2: feastSec(FS.D2, null, { bass: '1:16?', log: null, choir: `r:16 r:16 [A3 E4]:16? [A3 E4]:8 ${HEY}`, big: ['dn:4 dk:4? dn:4 dk:4?', 'dn:4 dk:2 dk:2 dn:4 dk:2 dk:2', 'dn:2 dk:2 dn:2 dk:2 dn:2 dk:2 dn:2 dk:2', 'dn:1! dk:1 dk:1 dk:1 dn:1! dk:1 dk:1 dk:1 dn:4! r:4'], claps: ['r:16', 'r:16', 'r:4 p:4 r:4 p:4', 'r:8 p:4! r:4'] }),
    A2: feastSec(FS.A, FEAST_A, { bass: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', choir: drone(FS.A, 48, S), last: DONDOKO }),
  },
  form: ['intro', 'A', 'D1', 'B', 'D2', 'A2'],
  loopFrom: 1,
};

// ═════════════ c15c_boss: 見せ物の 船団（ハ短調 8分の6 160）═════════════
// 胸を はって いばるが、7小節めで 釣り針が 引っかかって つまずく。時計の 音が 聞こえると、あわてて にげ回る
export const CREW5_PHASES = { fight: 0, half: 1, tick: 2, sneak: 3 };
const CR = {
  intro: ['Cm', 'G'],
  A: ['Cm', 'Cm', 'G', 'Cm', 'Fm', 'Cm', 'G', 'Cm'],
  B: ['Eb', 'Bb', 'Cm', 'G', 'Ab', 'Eb', 'Fm', 'G'],
  C: ['Cm', 'Cm', 'Fm', 'G'],
  tick: ['Cm', 'G', 'Cm', 'G', 'Fm', 'Cm', 'G', 'Cm'],
  coveB: ['Fm', 'Cm', 'G', 'Cm', 'Ab', 'Eb', 'G', 'G'],
};
export const CREW5_MOTIF = [0, -5, 0, 2, 3];
const CREW_A = [
  'C6:4! G5:2 C6:4 D6:2', 'Eb6:4 D6:2 C6:6', 'B5:4 D6:2 G6:4 F6:2', 'Eb6:4 C6:2 G5:4 r:2',
  'Ab5:4! C6:2 F6:4 Eb6:2', 'Eb6:4 D6:2 C6:4 G5:2', 'G5:2! Ab5:2 A5:2 Bb5:2 B5:2 D6:2', 'C6:2! r:10',
];
const CREW_B = [
  'G5:4! Bb5:2 Eb6:6', 'F6:4 D6:2 Bb5:6', 'Eb6:4 G6:2 C6:6', 'D6:4 B5:2 G5:6',
  'C6:4! Eb6:2 Ab6:6', 'G6:4 Eb6:2 Bb5:6', 'C6:4 F6:2 Ab6:4 F6:2', 'D6:6 G6:4 r:2',
];
const CREW_C = ['C6:2! r:4 C6:2 r:4', 'r:6 G5:2 Ab5:2 B5:2', 'F6:2! r:4 F6:2 r:4', 'r:6 D6:2 B5:2 G5:2'];
// あわてて にげる（木の 笛が ちょこまか・ときどき 止まって 耳を すます）
const CREW_TICK = [
  'C6:2 D6:2 Eb6:2 G6:2 Eb6:2 D6:2', 'B5:2 D6:2 r:8', 'C6:2 D6:2 Eb6:2 G6:2 Eb6:2 C6:2', 'D6:2 B5:2 r:8',
  'F6:2 G6:2 Ab6:2 F6:2 Eb6:2 C6:2', 'G6:2 F6:2 Eb6:2 C6:2 D6:2 Eb6:2', 'D6:2 F6:2 D6:2 B5:2 D6:2 G5:2', 'C6:2! r:10',
];
// 入江（同じ ふしを、つま先で）
const COVE_A = [
  'C6:2.? r:2 G5:2.? C6:2.? r:2 D6:2.?', 'Eb6:2.? r:2 D6:2.? C6:2.? r:4', 'B5:2.? r:2 D6:2.? G6:2.? r:4', 'r:6 G5:2.? Ab5:2.? G5:2.?',
  'Ab5:2.? r:2 C6:2.? F6:2.? r:4', 'Eb6:2.? r:2 D6:2.? C6:2.? r:4', 'G5:2.? Ab5:2.? A5:2.? Bb5:2.? B5:2.? D6:2.?', 'C6:2. r:10',
];
const COVE_B = [
  'Ab5:6! C6:6', 'G5:9 r:3', 'D6:6 B5:6', 'C6:9 r:3', 'Eb6:6! C6:6', 'Bb5:9 r:3', 'D6:4 F6:2 D6:4 B5:2', 'G5:9 r:3',
];
const TIKTAK = 'G6:1! r:2 C6:1 r:2 G6:1! r:2 C6:1 r:2'; // チク、タク、チク、タク
const FARTIK = 'G6:1 r:2 G5:1 r:2 G6:1 r:2 G5:1 r:2'; // 遠くの 時計
const TIKRIM = 'R:3! R:3? R:3! R:3?';
const LURCH = 'dn:4! dk:2 dn:4 dk:2'; // 大また歩き
const crewSec = (prog, { mel, flute, bass = '1:4! 5:2 8:4 5:2', stab = 'r:4 x:2. r:4 x:2.', tick, choir, big = LURCH, air, first, last } = {}) => [
  mel ? bars(mel) : rest(prog.length, 12),
  bass ? bassLine(prog, bass, { lo: 38, ...J }) : rest(prog.length, 12),
  stab ? comp(prog, stab, { center: 62, ...J }) : rest(prog.length, 12),
  tick ? drums(prog.length, tick) : rest(prog.length, 12),
  choir || rest(prog.length, 12),
  flute ? bars(flute) : rest(prog.length, 12),
  drums(prog.length, big, { first, last }),
  air ? drums(prog.length, air) : rest(prog.length, 12),
];
const drone12 = (prog, mods) => drone(prog, 48, { ...F, mods }).replace(/:16/g, ':12');
const COVE_DRUM = ['dn:4? r:8', 'r:6 dk:2? r:4'];
const c15cBoss = {
  bpm: 160, bar: 12, reverb: 0.28, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.142, role: 'lead' },
    { i: 'bass', v: 0.155, role: 'bass' },
    { i: 'pluck', v: 0.115, role: 'harmony', minIntensity: 0, pan: 0.22 },
    // 時計
    { i: 'marimba', v: 0.075, role: 'harmony', minIntensity: 0, pan: -0.3 },
    { i: 'choir', v: 0.095, role: 'harmony', minIntensity: 0, pan: -0.1 },
    { i: 'wood_flute', v: 0.172, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.4, minIntensity: 0 },
    { drums: true, v: 0.52, minIntensity: 0 },
  ],
  sections: {
    intro: crewSec(CR.intro, { mel: ['r:12', 'r:6 G5:2 B5:2 D6:2'], bass: '1:12!', stab: null, big: 'dn:6! dk:2 dk:2 dk:2', air: 'r:6 p:6' }),
    A: crewSec(CR.A, { mel: CREW_A, air: 'r:4 R:2? r:4 R:2?', last: 'dn:2! r:4 dk:2 dn:4!' }),
    B: crewSec(CR.B, { mel: CREW_B, bass: '1:4! 8:2 5:4 8:2', choir: drone12(CR.B, '?'), air: 'r:4 p:2 r:4 p:2', last: 'dn:4! dk:2 dn:4! r:2' }),
    // たるが ごろごろ（かけ声 2つ）
    C: crewSec(CR.C, { mel: CREW_C, bass: '1:2! r:4 1:2 r:4', stab: null, choir: '[C3 G3]:2! r:4 [C3 G3]:2! r:4 r:12 [F3 C4]:2! r:4 [F3 C4]:2! r:4 r:12', big: ['dn:4! r:2 dn:4! r:2', 'dk:1 dk:1 dk:1 dk:1 dk:1 dk:1 dk:2 dk:2 dk:2'], air: ['r:2 p:4 r:2 p:4', 'r:12'] }),
    // どこかで チクタク（まだ 小さい）
    A2: crewSec(CR.A, { mel: CREW_A, bass: '1:2! 8:2 5:2 1:2 8:2 5:2', stab: 'r:4 x:2.? r:4 x:2.?', tick: FARTIK, air: TIKRIM, last: 'dn:2! r:4 dk:2 dn:4!' }),
    tick: crewSec(CR.tick, { flute: CREW_TICK, bass: '1:2.! r:4 5:2. r:4', stab: null, tick: TIKTAK, big: 'dk:2 r:4 dk:2 r:4', air: TIKRIM }),
    cove: { bpm: 112, ch: crewSec(CR.A, { flute: COVE_A, bass: '1:2. r:4 5:2.? r:4', stab: 'r:4 l:2.? r:6', big: COVE_DRUM, air: 'r:4 R:2? r:6' }) },
    coveB: { bpm: 112, ch: crewSec(CR.coveB, { flute: COVE_B, bass: '1:6 5:6?', stab: 'x:2.? r:4 x:2.? r:4', choir: drone12(CR.coveB, '?'), big: COVE_DRUM, air: 'r:4 R:2? r:4 R:2?' }) },
  },
  form: ['intro', 'A', 'B', 'C', 'A2', 'B'],
  loopFrom: 1,
  // 0 戦い ／ 1 HP 半分から（いつも どこかで 時計の 音）／ 2 チクタク ／ 3 入江（フィールド）
  phases: [
    { transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1.05, form: ['A2', 'B', 'C'], loopFrom: 0 },
    { transpose: 0, tempo: 1.1, form: ['tick'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['cove', 'coveB'], loopFrom: 0 },
  ],
  pinch: { n: 'C6:2 Db6:2 C6:2 G5:2 C6:2 Db6:2', i: 'chip_arp', v: 0.028 },
};

for (const tr of [c15cVillage, c15cJungle, c15cFeast, c15cBoss]) tr.ch = oldView(tr);
export const C15C_LINES = { villageA: VILLAGE_A, jungleA: JUNGLE_A, feastA: FEAST_A, feastB: FEAST_B, crewA: CREW_A, coveA: COVE_A };
// 曲の id は 第5部 第1章 第3幕の 約束の 名前（かえない）
export const C15C_MUSIC = { c15c_village: c15cVillage, c15c_jungle: c15cJungle, c15c_feast: c15cFeast, c15c_boss: c15cBoss };
export const C15C_MUSIC_IDS = Object.keys(C15C_MUSIC);
