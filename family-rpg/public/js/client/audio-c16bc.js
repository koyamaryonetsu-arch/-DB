// 第5部「名もない大地」第2章 第2幕「火の山」・第3幕「氷の山」の 曲（第158回。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part5.md の「実装メモ: 曲（第2章 第2〜4幕）」。すべて この ゲームの オリジナル。楽器の 決まりは audio-c15a.js（弦と オルゴールは つかわない）
//
//   2つの 山は、同じ 速さ（98）・同じ 調・同じ 和音の ならび MOUNTAIN5 で できて いる。家族が 分かれて、2つを 同時に 鳴らしても 合う（谷 c16a_valley とも 同じ 速さと 調）
//   火の 山は 低くて 長い 音で どっしり、氷の 山は 高くて 細かい 音で するすると。片方が のばす 所で、もう片方が うごく
// ・c16b_volcano … 火の 山。まん中の 笛が、寒がる 竜の 小さな 火の ふし（＝ 谷の 熱い ふし HOT5_MOTIF が 小さく なった 物）。火が 大きく なると 太鼓と ベルも（VOLCANO5_LEVELS）
// ・c16c_ice … 氷の 山。すべって、ぽんと はねる。坂の 灯りが 1つ つくたびに 楽器が 1つ ふえる（ICE5_LEVELS）
// ・c16b_dorodon … よう岩ガメの 主（ロ短調 84）。はじめは 重くて おそい。こうらが われる たびに 軽く 速く（だん 0・1・2）。3 は うれしい 足ぶみ
// ・c16c_mofu … 大きな 毛の 竜（ト長調 3拍子 112）。のっし、のっし、ぺこり（柱に おじぎ）。1 ぶるぶる・2 目が 合った
import { C9A_TOOLS } from './audio-c9a.js';
import { drone } from './audio-c15a.js';

const { SHARP, bassLine, arp, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const S12 = { sp: SHARP, bar: 12 };
const R = 'r:16';
const drone12 = (prog, lo, mods = '') => { // drone の 3拍子
  const one = bassLine(prog, '1:12', { lo, ...S12 }).split(' '), five = bassLine(prog, '5:12', { lo, ...S12 }).split(' ');
  return one.map((x, i) => `[${x.split(':')[0]} ${five[i].split(':')[0]}]:12${mods}`).join(' ');
};

// ═════════════ 2つの 山（ニ長調・ロ短調 98）═════════════
export const MOUNTAIN5 = {
  A: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'A'],
  B: ['G', 'D', 'Em', 'Bm', 'G', 'D', 'A', 'A'],
  C: ['Bm', 'G', 'D', 'A', 'G', 'A', 'Bm', 'D'],
};
const MT = MOUNTAIN5;
const MT_FORM = { bpm: 98, bar: 16, fill: 0, night: {}, form: ['A', 'B', 'C'], loopFrom: 0 };

// ───── c16b_volcano: 火の 山 ─────
export const VOLCANO5_LEVELS = [0.7, 1]; // 火が 小さい・子どもの 竜の 火が 大きく なった あと
export const VOLCANO5_LAYERS = [['brass', 'bass', 'wood_flute', 'marimba', 'choir', 'drum'], ['bell', 'taiko']];
const VOL_A = ['B4:8! D5:4 F#5:4', 'G5:8 D5:8', 'F#5:8 D5:4 A4:4', 'C#5:12 r:4', 'B4:8! D5:4 F#5:4', 'B5:8 G5:8', 'G5:4 F#5:4 E5:8', 'E5:12 r:4'];
const VOL_C = ['B4:8! D5:4 F#5:4', 'G5:8 B5:8', 'A5:8 F#5:4 D5:4', 'E5:12 r:4', 'G5:8! A5:4 B5:4', 'C#6:8 A5:8', 'B5:8 D6:4 F#5:4', 'D5:12! r:4'];
// 小さな 火（ちょん。ちょん。…ぽっ）
const FIRE_A = [R, R, R, 'r:8 A5:2 C#6:2 E6:4', R, R, R, 'r:8 A5:2 C#6:2 E6:4'];
const FIRE_B = ['G5:2! B5:2 D6:4 E6:4 D6:4', 'A5:4 D6:4 F#5:4 r:4', 'E5:2! G5:2 B5:4 D6:4 B5:4', 'F#5:12 r:4', 'G5:2! B5:2 D6:4 E6:4 D6:4', 'F#6:4 E6:4 D6:4 A5:4', 'C#6:4 E6:4 A5:8', 'r:8 A5:2 C#6:2 E6:4'];
const FIRE_C = [R, 'r:8 B5:2 D6:2 G6:4', R, 'r:8 C#6:2 E6:2 A6:4', R, 'r:8 C#6:2 E6:2 A6:4', R, 'r:8 A5:2 D6:2 F#6:4'];
const volSec = (prog, { brass, fire, bass = '1:6! 1:2 5:8', bub = 'r:6 0:2? r:4 1:2? r:2', big = 'dn:8! dn:4 dk:4?', last } = {}) => [
  brass ? bars(brass) : rest(prog.length),
  bassLine(prog, bass, { lo: 35, ...S }),
  bars(fire),
  arp(prog, bub, { center: 62, ...S }), // よう岩が ぼこっ
  drone(prog, 47, { mods: '?' }),
  drums(prog.length, big, { last }),
  bars(fire), // 火が 大きく なった あと（ベルも いっしょに）
  drums(prog.length, 'r:4 dk:2 dk:2? r:4 dk:2 dk:2?'),
];
const c16bVolcano = {
  ...MT_FORM, reverb: 0.42,
  parts: [
    { i: 'brass', v: 0.155, role: 'lead', minIntensity: 0, pan: -0.1 },
    { i: 'bass', v: 0.155, role: 'bass', minIntensity: 0 },
    { i: 'wood_flute', v: 0.19, role: 'harmony', minIntensity: 0, pan: 0.14 },
    { i: 'marimba', v: 0.13, role: 'harmony', minIntensity: 0, pan: -0.3 },
    { i: 'choir', v: 0.105, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.36, minIntensity: 0 },
    { i: 'bell', v: 0.12, role: 'harmony', minIntensity: 0.95, pan: 0.2 },
    { drums: true, v: 0.24, minIntensity: 0.95 },
  ],
  sections: {
    A: volSec(MT.A, { brass: VOL_A, fire: FIRE_A, last: 'dn:4! dk:4 dn:4 dk:4' }),
    B: volSec(MT.B, { fire: FIRE_B, bass: '1:8 5:8', big: ['dn:8? r:8', 'dn:8? r:4 dk:4?'], last: 'dn:4 dn:4 dn:4! dn:4!' }),
    C: volSec(MT.C, { brass: VOL_C, fire: FIRE_C, bass: '1:4! 1:4 8:4 5:4', last: 'dn:8! dn:8!' }),
  },
};

// ───── c16c_ice: 氷の 山 ─────
export const ICE5_LEVELS = [0.4, 0.5, 0.6, 0.7, 0.8, 1]; // ともった 灯りの 数 0〜5
export const ICE5_LAYERS = [['bell', 'bass'], ['marimba'], ['sticks'], ['wood_flute'], ['choir'], ['drum']];
const ICE_A = ['F#6:2! E6:1 D6:1 C#6:2 B5:2 D6:4 F#6:4', 'G6:2! F#6:1 E6:1 D6:2 B5:2 D6:4 r:4', 'A6:2! G6:1 F#6:1 E6:2 D6:2 F#6:4 A6:4', 'E6:6 C#6:2 A5:4 r:4', 'F#6:2! E6:1 D6:1 C#6:2 B5:2 D6:4 F#6:4', 'G6:2! A6:1 G6:1 F#6:2 G6:2 D6:4 B5:4', 'E6:2! D6:1 C#6:1 B5:2 G5:2 B5:4 E6:4', 'C#6:6 E6:2 A6:4 r:4'];
const ICE_B = ['D6:6! B5:2 G6:8', 'F#6:6 D6:2 A5:8', 'G6:6 E6:2 B5:8', 'D6:4 C#6:4 B5:8', 'D6:6! G6:2 B5:8', 'A6:6 F#6:2 D6:8', 'E6:4 F#6:2 E6:2 C#6:8', 'A5:2 B5:2 C#6:2 D6:2 E6:2 F#6:2 G6:2 A6:2']; // さいごは もう一度 坂の 上へ
const ICE_C = ['F#6:2! E6:1 D6:1 C#6:2 B5:2 D6:4 F#6:4', 'B5:2! D6:2 G6:4 D6:4 B5:4', 'A6:2! G6:1 F#6:1 E6:2 D6:2 F#6:4 A5:4', 'C#6:2 E6:2 A6:4 E6:4 r:4', 'G6:2! F#6:1 E6:1 D6:2 B5:2 D6:4 G6:4', 'A6:2! G6:1 F#6:1 E6:2 C#6:2 E6:8', 'D6:4 F#6:4 D6:4 B5:4', 'A6:2! G6:1 F#6:1 E6:2 D6:6 r:4'];
// 3つめの 灯りから: 笛が 長く うたう
const ICEF_A = ['F#5:8 B5:8', 'B5:8 D6:8', 'D6:8 A5:8', 'C#6:12 r:4', 'F#5:8 B5:8', 'D6:8 G6:8', 'G6:8 E6:8', 'E6:12 r:4'];
const ICEF_B = [R, 'r:8 F#6:2 D6:2 A5:4', R, 'r:8 F#6:2 D6:2 B5:4', R, 'r:8 A6:2 F#6:2 D6:4', R, R];
const ICEF_C = ['B5:8 F#6:8', 'G6:8 D6:8', 'F#6:8 A6:8', 'E6:12 r:4', 'B5:8 D6:8', 'C#6:8 E6:8', 'F#6:8 D6:8', 'D6:12 r:4'];
const iceSec = (prog, mel, flute, { bass = '1:4! 8:2 5:2 1:4 8:4', log = '0:2 2:2? 1:2 2:2? 3:2 2:2? 1:2 2:2?', tik = 'h:2 h:1? h:1? s:2? h:2 h:2 h:1? h:1? s:2 h:2?', big = 'dn:4 r:2 dk:2 dn:2 dn:2? dk:4', last } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 38, ...S }),
  arp(prog, log, { center: 72, ...S }),
  drums(prog.length, tik),
  bars(flute),
  drone(prog, 50, { mods: '?' }),
  drums(prog.length, big, { last }),
];
const c16cIce = {
  ...MT_FORM, reverb: 0.48,
  parts: [
    { i: 'bell', v: 0.255, role: 'lead', minIntensity: 0, pan: 0.1 },
    { i: 'bass', v: 0.135, role: 'bass', minIntensity: 0 },
    { i: 'marimba', v: 0.095, role: 'harmony', minIntensity: 0.45, pan: -0.26 },
    { drums: true, v: 0.26, minIntensity: 0.55 },
    { i: 'wood_flute', v: 0.12, role: 'harmony', minIntensity: 0.65, pan: -0.08 },
    { i: 'choir', v: 0.085, role: 'harmony', minIntensity: 0.75, pan: 0 },
    { drums: true, v: 0.32, minIntensity: 0.95 },
  ],
  sections: {
    A: iceSec(MT.A, ICE_A, ICEF_A),
    B: iceSec(MT.B, ICE_B, ICEF_B, { bass: '1:8 5:8', big: 'dn:8 r:4 dk:4?', last: 'dn:2 dk:2 dn:2 dk:2 dn:2 dk:2 dn:2! dk:2!' }),
    C: iceSec(MT.C, ICE_C, ICEF_C, { last: 'dn:4! dk:4 dn:8!' }),
  },
};

// ═════════════ c16b_dorodon: よう岩ガメの 主（ロ短調 84 → 118 → 151 ／ ニ長調）═════════════
export const DORODON5_PHASES = { heavy: 0, crack1: 1, crack2: 2, calm: 3 };
const DD = {
  A: ['Bm', 'Bm', 'G', 'A', 'Bm', 'Em', 'F#', 'F#'],
  B: ['G', 'D', 'Em', 'Bm', 'G', 'A', 'F#', 'F#'],
  joy: ['D', 'D', 'G', 'A', 'D', 'G', 'A', 'D'],
  joyB: ['G', 'A', 'F#m', 'Bm', 'G', 'A', 'D', 'D'],
  calm: ['D', 'G', 'D', 'A', 'D', 'G', 'A', 'D'],
};
// ため息の ふし（重い）→ 同じ ふしが はずむ → 長調で 走る
const DOR_A = ['F#5:6! E5:2 D5:8', 'C#5:4 D5:4 B4:8', 'D5:6 C#5:2 B4:8', 'A4:4 B4:4 C#5:8', 'F#5:6! G5:2 F#5:8', 'E5:4 F#5:4 G5:8', 'F#5:6 E5:2 C#5:8', 'A#4:12 r:4'];
const DOR_B = ['B5:6 A5:2 G5:8', 'F#5:4 A5:4 D5:8', 'G5:6 F#5:2 E5:8', 'D5:4 F#5:4 B5:8', 'B5:6! C#6:2 D6:8', 'C#6:4 B5:4 A5:8', 'A#5:6 C#6:2 F#6:8', 'E6:4 C#6:4 A#5:4 r:4'];
const DOR_1 = ['F#5:3! F#5:3 E5:2 D5:4 r:4', 'C#5:3 D5:3 E5:2 B4:4 r:4', 'D5:3! D5:3 C#5:2 B4:4 D5:4', 'A4:3 B4:3 C#5:2 E5:4 r:4', 'F#5:3! F#5:3 G5:2 F#5:4 D5:4', 'E5:3 F#5:3 G5:2 B5:4 r:4', 'A#5:3! G5:3 F#5:2 E5:4 C#5:4', 'F#5:4 C#5:4 A#4:4 r:4'];
const DOR_2 = ['A5:2! A5:2 F#5:2 A5:2 D6:4 A5:4', 'B5:2 A5:2 G5:2 F#5:2 A5:4 r:4', 'B5:2! B5:2 G5:2 B5:2 D6:4 B5:4', 'C#6:2 B5:2 A5:2 G5:2 E5:4 r:4', 'A5:2! A5:2 F#5:2 A5:2 F#6:4 D6:4', 'G6:2 F#6:2 E6:2 D6:2 B5:4 r:4', 'C#6:2! D6:2 E6:2 C#6:2 A5:4 E6:4', 'D6:4 A5:2 A5:2 D6:4 r:4'];
const DOR_2B = ['B5:6! D6:2 G6:8', 'E6:4 C#6:4 A5:8', 'A5:6 C#6:2 F#6:8', 'D6:4 C#6:4 B5:8', 'B5:3! D6:3 G6:2 E6:4 D6:4', 'E6:3 C#6:3 A5:2 C#6:4 E6:4', 'F#6:4 D6:4 A6:8', 'D6:12 r:4'];
// どん、どん。…どどどど、どん（うれしい 足ぶみ）
const DOR_C = ['A5:4! A5:4 D6:8', 'B5:4 D6:4 G6:8', 'F#6:4! F#6:4 D6:8', 'E6:4 C#6:4 A5:4 r:4', 'A5:4! A5:4 D6:8', 'B5:4 D6:4 G6:4 D6:4', 'E6:4! E6:4 C#6:8', 'D6:12 r:4'];
const dorSec = (prog, { brass, flute, bass = '1:8! 1:8', log, choir = true, big = 'dn:8! r:4 dn:4?', air, last } = {}) => [
  brass ? bars(brass) : rest(prog.length),
  bassLine(prog, bass, { lo: 35, ...S }),
  flute ? bars(flute) : rest(prog.length),
  log ? arp(prog, log, { center: 66, ...S }) : rest(prog.length),
  choir ? drone(prog, 47, { mods: '?' }) : rest(prog.length),
  drums(prog.length, big, { last }),
  air ? drums(prog.length, air) : rest(prog.length),
];
const c16bDorodon = {
  bpm: 84, bar: 16, reverb: 0.38, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.17, role: 'lead' },
    { i: 'bass', v: 0.16, role: 'bass' },
    { i: 'wood_flute', v: 0.19, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'marimba', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.24 },
    { i: 'choir', v: 0.12, role: 'harmony', minIntensity: 0, pan: -0.12 },
    { drums: true, v: 0.4, minIntensity: 0 },
    { drums: true, v: 0.32, minIntensity: 0 },
  ],
  sections: {
    A: dorSec(DD.A, { brass: DOR_A, last: 'dn:8! dn:4! dn:4!' }),
    B: dorSec(DD.B, { flute: DOR_B, bass: '1:8 5:8', log: 'r:8 1:4? r:4', last: 'dn:8! dk:4 dk:4' }),
    crack1: dorSec(DD.A, { brass: DOR_1, bass: '1:3! 1:3 5:2 1:4 5:4', log: '0:3 1:3? 2:2? 3:3 2:3? 1:2?', big: 'dn:3! dk:3 dk:2 dn:4 dk:4', air: 'r:4 R:2? r:6 R:2? r:2', last: 'dn:4! dk:2 dk:2 dn:4! dn:4!' }),
    crack1B: dorSec(DD.B, { flute: DOR_B, bass: '1:3! 1:3 5:2 1:4 5:4', log: '0:3 1:3? 2:2? 3:3 2:3? 1:2?', big: 'dn:3! dk:3 dk:2 dn:4 dk:4', last: 'dn:2! dk:2 dk:2 dk:2 dn:2! dk:2 dk:2 dk:2' }),
    crack2: dorSec(DD.joy, { brass: DOR_2, bass: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', choir: false, big: 'dn:2! dk:2 dn:2 dk:2 dn:2 dk:2 dn:2 dk:2', air: 'r:4 p:4 r:4 p:4', last: 'dn:4! dk:2 dk:2 dn:4! r:4' }),
    crack2B: dorSec(DD.joyB, { flute: DOR_2B, bass: '1:4! 8:4 5:4 8:4', log: '0:2 1:2? 2:2 1:2? 3:2 2:2? 1:2 2:2?', big: 'dn:2! dk:2 dn:2 dk:2 dn:2 dk:2 dn:2 dk:2', air: 'r:4 p:4 r:4 p:4', last: 'dn:2! dk:2 dk:2 dk:2 dn:2! dk:2 dk:2 dk:2' }),
    calm: dorSec(DD.calm, { flute: DOR_C, bass: '1:4! r:4 5:4 r:4', log: 'r:4 1:2? 2:2? r:4 1:2? 2:2?', big: ['dn:4! dn:4! r:8', 'dn:2 dn:2 dn:2 dn:2 dn:4! r:4'], air: 'r:8 r:4 p:4?' }),
  },
  form: ['A', 'B'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1.4, form: ['crack1', 'crack1B'], loopFrom: 0 }, { transpose: 0, tempo: 1.8, form: ['crack2', 'crack2B'], loopFrom: 0 }, { transpose: 0, tempo: 1.25, form: ['calm'], loopFrom: 0 }],
  pinch: { n: 'F#6:2 G6:2 F#6:2 C#6:2 F#6:2 G6:2 F#6:2 C#6:2', i: 'chip_arp', v: 0.026 },
};

// ═════════════ c16c_mofu: 大きな 毛の 竜（ト長調 3拍子 112）═════════════
export const MOFU5_PHASES = { waltz: 0, quake: 1, calm: 2 };
const MF = {
  A: ['G', 'G', 'C', 'C', 'Am', 'D', 'G', 'D'],
  B: ['Em', 'Bm', 'C', 'G', 'Am', 'Em', 'D', 'D'],
  quake: ['Em', 'F', 'F#', 'B', 'Em', 'F', 'F#', 'B'],
  calm: ['G', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'D', 'C', 'G', 'Am', 'Em', 'C', 'D', 'G', 'G'],
};
const MOF_A = ['D5:8! G5:4', 'B5:8 A5:4', 'G5:8 E5:4', 'C5:8 r:4', 'E5:8! A5:4', 'C6:8 B5:4', 'A5:4 G5:4 F#5:4', 'D5:4 r:8']; // 8小節めは「ごつん」
const BOW = ['r:12', 'r:12', 'r:12', 'r:12', 'r:12', 'r:12', 'r:12', 'r:4 D6:2 A5:2 F#5:4']; // ぺこり
const MOF_B = ['G5:8 B5:4', 'D6:8 B5:4', 'E6:8 D6:4', 'B5:12', 'C6:8 E6:4', 'B5:8 G5:4', 'A5:4 C6:4 F#6:4', 'D6:8 r:4'];
const MOF_Q = ['B5:2! B5:2 B5:2 B5:2 B5:4', 'C6:2! C6:2 C6:2 C6:2 C6:4', 'C#6:2! C#6:2 C#6:2 C#6:2 C#6:4', 'D#6:4! F#6:4 r:4', 'E6:2! E6:2 E6:2 E6:2 E6:4', 'F6:2! F6:2 F6:2 F6:2 F6:4', 'F#6:2! F#6:2 F#6:2 F#6:2 F#6:4', 'D#6:4! B5:4 r:4'];
const MOF_C = ['B5:8 D6:4', 'G6:8 E6:4', 'E6:4 D6:4 C6:4', 'A5:8 r:4', 'B5:8 D6:4', 'G6:8 B5:4', 'C6:4 B5:4 A5:4', 'D6:8 r:4', 'E6:8 G6:4', 'D6:8 B5:4', 'C6:8 E6:4', 'B5:8 G5:4', 'E6:4 D6:4 C6:4', 'A5:4 D6:4 F#6:4', 'G6:12', 'D6:8 r:4'];
const BLINK = ['r:12', 'r:12', 'r:12', 'r:8 F#6:2 F#6:2', 'r:12', 'r:12', 'r:12', 'r:8 A5:2 A5:2', 'r:12', 'r:12', 'r:12', 'r:12', 'r:12', 'r:12', 'r:12', 'r:8 G6:2 G6:2']; // ぱちぱち（目が 合った）
const mofSec = (prog, { brass, flute, bell, bass = '1:4! r:8', oom = 'r:4 1:4? 2:4?', choir, big = 'dn:4! r:8', air, last } = {}) => [
  brass ? bars(brass) : rest(prog.length, 12),
  bassLine(prog, bass, { lo: 35, ...S12 }),
  flute ? bars(flute) : rest(prog.length, 12),
  bell ? bars(bell) : rest(prog.length, 12),
  oom ? arp(prog, oom, { center: 66, ...S12 }) : rest(prog.length, 12),
  choir ? drone12(prog, 47, '?') : rest(prog.length, 12),
  drums(prog.length, big, { last }),
  air ? drums(prog.length, 'r:12', { last: air }) : rest(prog.length, 12),
];
const TREMBLE = Array.from({ length: 12 }, () => 'dk:1').join(' ');
const c16cMofu = {
  bpm: 112, bar: 12, reverb: 0.4, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.16, role: 'lead' },
    { i: 'bass', v: 0.17, role: 'bass' },
    { i: 'wood_flute', v: 0.19, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'bell', v: 0.17, role: 'harmony', minIntensity: 0, pan: 0.24 },
    { i: 'marimba', v: 0.135, role: 'harmony', minIntensity: 0, pan: -0.24 },
    { i: 'choir', v: 0.115, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.4, minIntensity: 0 },
    { drums: true, v: 0.5, minIntensity: 0 },
  ],
  sections: {
    A: mofSec(MF.A, { brass: MOF_A, bell: BOW, big: ['dn:4! r:8', 'dn:4 r:4 dk:4?'], last: 'dn:4! r:8', air: 'r:4 R:2! r:6' }),
    B: mofSec(MF.B, { flute: MOF_B, bass: '1:8 5:4', choir: true, big: ['dn:4 r:8', 'dn:4 r:4 dk:4?'], last: 'dn:4! dk:4 dk:4' }),
    A2: mofSec(MF.A, { brass: MOF_A, bell: BOW, choir: true, bass: '1:4! 5:4 8:4', big: 'dn:4! dk:4? dk:4', last: 'dn:4! r:8', air: 'r:4 R:2! r:2 R:2 r:2' }),
    quake: mofSec(MF.quake, { brass: MOF_Q, bass: '1:2! 1:2 1:2 1:2 1:2 1:2', oom: null, choir: true, big: TREMBLE, last: 'dn:2! dk:2 dn:2! dk:2 dn:4!' }),
    calm: mofSec(MF.calm, { flute: MOF_C, bell: BLINK, bass: '1:12', oom: '0:4? 1:4? 2:4?', choir: true, big: ['dn:4? r:8', 'r:12'] }),
  },
  form: ['A', 'B', 'A2'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1.1, form: ['quake'], loopFrom: 0 }, { transpose: 0, tempo: 0.8, form: ['calm'], loopFrom: 0 }],
  pinch: { n: 'D6:2 D#6:2 D6:2 A5:2 D6:2 D#6:2', i: 'chip_arp', v: 0.026 },
};

export const C16B_LINES = { volcanoA: VOL_A, fireB: FIRE_B, heavy: DOR_A, crack1: DOR_1, crack2: DOR_2, calm: DOR_C };
export const C16C_LINES = { iceA: ICE_A, waltz: MOF_A, quake: MOF_Q, calm: MOF_C };
for (const tr of [c16bVolcano, c16cIce, c16bDorodon, c16cMofu]) tr.ch = oldView(tr);
// 曲の id は 第5部 第2章の 約束の 名前（かえない）
export const C16B_MUSIC = { c16b_volcano: c16bVolcano, c16b_dorodon: c16bDorodon };
export const C16C_MUSIC = { c16c_ice: c16cIce, c16c_mofu: c16cMofu };
export const C16BC_MUSIC_IDS = [...Object.keys(C16B_MUSIC), ...Object.keys(C16C_MUSIC)];
