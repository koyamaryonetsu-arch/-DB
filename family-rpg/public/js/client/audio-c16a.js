// 第5部「名もない大地」第2章 第1幕「熱いおとなり、寒いおとなり」の 曲（第156回。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part5.md の「実装メモ: 曲（第2章 第1幕）」。すべて この ゲームの オリジナル。楽器の 決まりは audio-c15a.js（弦と オルゴールは つかわない）
//
//   「熱い ふし」（HOT5_MOTIF: レ・ファ#・ラ・シ・ラ ＝ はずんで のぼる）と「冷たい ふし」（COLD5_MOTIF: ラ・ファ#・レ・ド# ＝ ゆっくり おりる）。
//   熱い ふしは ラッパと 手びょうし、冷たい ふしは ベルと 声。かけ合って、だんだん 近づき、さいごに 重なって 1つの 歌に なる（2つの 川が まん中で まざる）
// ・c16a_valley … 湯けむりの 谷（ニ長調 98。湯が できると 太鼓が ふえる STEAM5_LEVELS）
// ・c16a_cave … 湯気の 洞くつ（ホ短調 74。ぽたん、ぽたん。奥で 声と 太鼓が ふえる CAVE5_LEVELS）
// ・c16a_nobose … のぼせた 湯気の 竜（ホ短調 126。ふらふら。だん 0 ふつう・1 熱い・2 冷たい・3 休み NOBOSE5_PHASES）
import { C9A_TOOLS } from './audio-c9a.js';
import { drone } from './audio-c15a.js';

const { SHARP, bassLine, arp, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
export const HOT5_MOTIF = [0, 4, 7, 9, 7];
export const COLD5_MOTIF = [0, -3, -7, -8];

// ═════════════ c16a_valley: 湯けむりの 谷（ニ長調 98）═════════════
export const STEAM5_LEVELS = [0.7, 1]; // 着いた ばかり・湯が できた あと
export const STEAM5_LAYERS = [['brass', 'bass', 'bell', 'wood_flute', 'marimba', 'choir', 'claps'], ['drum']];
const VL = {
  A: ['D', 'G', 'Bm', 'A', 'Em', 'A', 'G', 'D'],
  B: ['G', 'A', 'F#m', 'Bm', 'Em', 'A', 'D', 'D'],
  C: ['D', 'G', 'Bm', 'A', 'G', 'A', 'D', 'D'],
};
const R = 'r:16';
// A: 熱い 2小節 → 冷たい 2小節（はなれて 立つ 2人）
const HOT_A = ['D5:3! F#5:3 A5:2 B5:4 A5:4', 'B5:3 A5:3 G5:2 D5:4 r:4', R, R, 'E5:3! G5:3 B5:2 D6:4 B5:4', 'C#6:3 B5:3 A5:2 E5:4 r:4', R, R];
const COLD_A = [R, R, 'A6:4 F#6:4 D6:4 C#6:4', 'E6:4 C#6:4 A5:8', R, R, 'G6:4 D6:4 B5:4 G5:4', 'A5:4 D6:4 F#6:8'];
// B: 1小節ずつ（近づいて くる）
const HOT_B = ['D6:3! B5:3 G5:2 A5:4 B5:4', R, 'C#6:3! A5:3 F#5:2 A5:4 C#6:4', R, 'G5:3! B5:3 E6:2 D6:4 B5:4', R, 'F#5:2! A5:2 D6:4 A5:4 F#5:4', R];
const COLD_B = [R, 'E6:6 C#6:2 A5:8', R, 'D6:6 B5:2 F#5:8', R, 'C#6:4 E6:4 A6:8', R, 'A6:4 F#6:4 D6:8'];
// C: 重なる（笛が 熱い ふし・ベルが 冷たい ふしを 2倍に のばして）
const HOT_C = ['D5:3! F#5:3 A5:2 B5:4 A5:4', 'B5:3 A5:3 G5:2 D6:8', 'D6:3! F#6:3 E6:2 D6:8', 'C#6:3 B5:3 A5:2 E6:8', 'G5:3! B5:3 D6:2 G6:8', 'A6:4 G6:4 E6:8', 'F#6:6 E6:2 D6:8', 'D6:12 r:4'];
const COLD_C = ['A6:8 F#6:8', 'D6:8 B5:8', 'B5:8 F#6:8', 'E6:8 C#6:8', 'D6:8 B5:8', 'C#6:8 A5:8', 'A6:8 F#6:8', 'A6:4 F#6:4 D6:8'];
const HOTCLAP = 'r:4 p:4 r:4 p:2 p:2?';
const by = (mel, on, off = 'r:16') => mel.map((x) => (x === R ? off : on)); // その ふしが 歌って いる 小節だけ
const valleySec = (prog, { hot, cold, flute, bass = '1:6! 5:2 1:4 8:4', log = '0:2 1:2? 2:2? 1:2? 3:2 2:2? 1:2? 2:2?', claps, big = 'dn:4 r:2 dk:2 dn:4 dk:4?', last } = {}) => [
  hot ? bars(hot) : rest(prog.length),
  bassLine(prog, bass, { lo: 38, ...S }),
  cold ? bars(cold) : rest(prog.length),
  flute ? bars(flute) : rest(prog.length),
  arp(prog, log, { center: 69, ...S }),
  drone(prog, 50, { mods: '?' }),
  drums(prog.length, claps),
  drums(prog.length, big, { last }),
];
const c16aValley = {
  bpm: 98, bar: 16, reverb: 0.44, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.15, role: 'lead', minIntensity: 0, pan: -0.26 }, // 熱い（左）
    { i: 'bass', v: 0.14, role: 'bass', minIntensity: 0 },
    { i: 'bell', v: 0.225, role: 'harmony', minIntensity: 0, pan: 0.3 }, // 冷たい（右）
    { i: 'wood_flute', v: 0.19, role: 'harmony', minIntensity: 0, pan: -0.06 },
    { i: 'marimba', v: 0.085, role: 'harmony', minIntensity: 0, pan: 0.12 },
    { i: 'choir', v: 0.075, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.36, minIntensity: 0 },
    { drums: true, v: 0.28, minIntensity: 0.95 },
  ],
  sections: {
    A: valleySec(VL.A, { hot: HOT_A, cold: COLD_A, claps: by(HOT_A, HOTCLAP) }),
    B: valleySec(VL.B, { hot: HOT_B, cold: COLD_B, claps: by(HOT_B, HOTCLAP), last: 'dn:4 dk:4 dn:2 dk:2 dn:2 dk:2' }),
    C: valleySec(VL.C, { flute: HOT_C, cold: COLD_C, bass: '1:4! 8:4 5:4 8:4', claps: HOTCLAP, last: 'dn:4! dk:2 dk:2 dn:8!' }),
  },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
};

// ═════════════ c16a_cave: 湯気の 洞くつ（ホ短調 74）═════════════
export const CAVE5_LEVELS = [0.6, 1]; // 洞くつ 1・2
export const CAVE5_LAYERS = [['wood_flute', 'bass', 'bell', 'marimba'], ['choir', 'drum']];
const CV = {
  A: ['Em', 'Em', 'A', 'A', 'Em', 'Em', 'C', 'D'],
  B: ['C', 'G', 'D', 'Em', 'C', 'G', 'Am', 'B'],
  C: ['Em', 'A', 'Em', 'B'],
};
const CAVE_A = ['E5:6 G5:2 B5:8', 'D6:4 B5:4 G5:4 r:4', 'C#6:6 B5:2 A5:8', 'E5:12 r:4', 'E5:6 G5:2 B5:8', 'E6:4 D6:4 B5:8', 'C6:6 B5:2 G5:8', 'A5:4 D6:4 F#5:4 r:4'];
const CAVE_B = ['E6:6! D6:2 C6:8', 'B5:4 D6:4 G5:8', 'F#5:4 A5:4 D6:8', 'B5:12 r:4', 'G6:6 E6:2 C6:8', 'D6:4 B5:4 G5:8', 'C6:6 B5:2 A5:8', 'B5:4 D#6:4 F#5:8'];
const CAVE_C = [R, 'r:8 E6:8', R, 'r:8 D#6:4 B5:4']; // 湯気の むこうに だれか いる
const caveSec = (prog, mel, { bass = '1:8 5:4? 1:4?', drip = ['r:6 3:2? r:8', 'r:16', 'r:12 2:2? r:2', 'r:16'], big = ['dn:8? r:8', 'r:12 dk:4?'] } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 35, ...S }),
  arp(prog, drip, { center: 84, ...S }),
  arp(prog, ['0:3? r:3 2:2? r:8', 'r:4 1:3? r:9'], { center: 66, ...S }),
  drone(prog, 47, { mods: '?' }),
  drums(prog.length, big),
];
const c16aCave = {
  bpm: 74, bar: 16, reverb: 0.62, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.17, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },
    { i: 'bell', v: 0.175, role: 'harmony', minIntensity: 0, pan: 0.36 }, // しずくが 高い 所から
    { i: 'marimba', v: 0.16, role: 'harmony', minIntensity: 0, pan: -0.3 }, // 湯だまりへ ぽこん
    { i: 'choir', v: 0.095, role: 'harmony', minIntensity: 0.9, pan: 0 },
    { drums: true, v: 0.34, minIntensity: 0.9 },
  ],
  sections: { A: caveSec(CV.A, CAVE_A), B: caveSec(CV.B, CAVE_B, { bass: '1:8 5:8' }), C: caveSec(CV.C, CAVE_C, { bass: '1:16?' }) },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
};

// ═════════════ c16a_nobose: のぼせた 湯気の 竜（ホ短調 126）═════════════
export const NOBOSE5_PHASES = { dizzy: 0, hot: 1, cold: 2, rest: 3 };
const NB = {
  A: ['Em', 'Em', 'Am', 'B', 'Em', 'C', 'Am', 'B'],
  B: ['C', 'G', 'Am', 'Em', 'C', 'G', 'F#', 'B'],
  hot: ['Em', 'Em', 'F', 'F', 'G', 'G', 'B', 'B'],
  cold: ['Em', 'C', 'Am', 'B', 'Em', 'C', 'Am', 'B'],
  rest: ['G', 'C', 'G', 'D', 'Em', 'C', 'D', 'G'],
};
// 目が まわる（半音の よりみち）
const NOB_A = ['E5:3! G5:3 A#5:2 B5:4 G5:4', 'B5:3! A#5:3 A5:2 G5:4 E5:4', 'A5:3! C6:3 D#6:2 E6:4 C6:4', 'D#6:3 C6:3 B5:2 F#5:4 r:4', 'E5:3! G5:3 A#5:2 B5:4 E6:4', 'G6:3! E6:3 D#6:2 C6:4 G5:4', 'A5:3 C6:3 B5:2 A5:4 E5:4', 'F#5:4 B5:4 D#6:4 r:4'];
const NOB_B = ['E6:6! D#6:2 E6:8', 'D6:6 C#6:2 D6:8', 'C6:6 B5:2 C6:4 E6:4', 'B5:12 r:4', 'G6:6! F#6:2 G6:8', 'D6:4 B5:4 G5:8', 'A#5:4 C#6:4 F#6:8', 'D#6:4 B5:4 F#5:4 r:4'];
// 熱い！（1だんずつ 上へ。ぐつぐつ）
const NOB_HOT = ['B5:2! B5:2 r:4 E6:2! E6:2 r:4', 'B5:2 C6:2 B5:2 A#5:2 B5:4 r:4', 'C6:2! C6:2 r:4 F6:2! F6:2 r:4', 'C6:2 D6:2 C6:2 B5:2 C6:4 r:4', 'D6:2! D6:2 r:4 G6:2! G6:2 r:4', 'D6:2 E6:2 D6:2 C#6:2 D6:4 r:4', 'D#6:2! D#6:2 r:4 F#6:2! F#6:2 r:4', 'D#6:2 E6:2 D#6:2 C#6:2 B5:4 r:4'];
// 冷たい（こちこち・ぶるぶる）
const NOB_COLD = ['G6:4 r:4 E6:4 r:4', 'E6:4 r:4 G6:4 r:4', 'E6:4 r:4 C6:4 r:4', 'D#6:2 D#6:2 D#6:2 D#6:2 B5:4 r:4', 'E6:4 r:4 B5:4 r:4', 'C6:4 r:4 E6:4 r:4', 'A5:4 r:4 C6:4 r:4', 'F#6:2 F#6:2 F#6:2 F#6:2 D#6:4 r:4'];
// いい湯だな（熱い ふしの 子もり歌）
const NOB_REST = ['G5:6 B5:2 D6:8', 'E6:4 D6:4 C6:4 E6:4', 'D6:6 B5:2 G5:8', 'A5:12 r:4', 'B5:6 D6:2 G6:8', 'E6:6 D6:2 C6:8', 'A5:4 C6:4 F#5:8', 'G5:12 r:4'];
const nobSec = (prog, { brass, flute, bell, bass = '1:3! 5:3 8:2 1:4 5:4', log = '0:3 1:3? 2:2? 3:3 2:3? 1:2?', choir, big = 'dn:3! dk:3 dk:2 dn:4 dk:4', air, last } = {}) => [
  brass ? bars(brass) : rest(prog.length),
  bassLine(prog, bass, { lo: 35, ...S }),
  flute ? bars(flute) : rest(prog.length),
  bell ? bars(bell) : rest(prog.length),
  log ? arp(prog, log, { center: 66, ...S }) : rest(prog.length),
  choir || rest(prog.length),
  drums(prog.length, big, { last }),
  air ? drums(prog.length, air) : rest(prog.length),
];
const ROLL = 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2';
const c16aNobose = {
  bpm: 126, bar: 16, reverb: 0.38, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.17, role: 'lead' },
    { i: 'bass', v: 0.155, role: 'bass' },
    { i: 'wood_flute', v: 0.19, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'bell', v: 0.2, role: 'harmony', minIntensity: 0, pan: 0.2 },
    { i: 'marimba', v: 0.08, role: 'harmony', minIntensity: 0, pan: 0.24 },
    { i: 'choir', v: 0.08, role: 'harmony', minIntensity: 0, pan: -0.12 },
    { drums: true, v: 0.36, minIntensity: 0 },
    { drums: true, v: 0.34, minIntensity: 0 },
  ],
  sections: {
    A: nobSec(NB.A, { brass: NOB_A, last: ROLL }),
    B: nobSec(NB.B, { flute: NOB_B, bass: '1:4! 8:4 5:4 8:4', choir: drone(NB.B, 47, { mods: '?' }), big: 'dn:4! r:4 dk:4 r:4', air: 'r:4 p:4? r:4 p:4?', last: ROLL }),
    A2: nobSec(NB.A, { brass: NOB_A, choir: drone(NB.A, 47, { mods: '?' }), air: 'r:4 p:4 r:4 p:4', last: ROLL }),
    hot: nobSec(NB.hot, { brass: NOB_HOT, bass: '1:2! 1:2 8:2 1:2 1:2 1:2 8:2 1:2', log: null, choir: drone(NB.hot, 47), big: 'dn:2! dk:2 dk:2 dk:2 dn:2! dk:2 dk:2 dk:2', air: 'r:4 p:4 r:4 p:4' }),
    cold: nobSec(NB.cold, { bell: NOB_COLD, bass: '1:4 r:4 1:4 r:4', log: 'r:4 2:4? r:4 1:4?', choir: drone(NB.cold, 50, { mods: '?' }), big: 'dn:4 r:4 dk:4? r:4' }),
    rest: nobSec(NB.rest, { flute: NOB_REST, bass: '1:8 5:8', log: '0:4? 1:4? 2:4? 1:4?', choir: drone(NB.rest, 50), big: ['dn:8? r:8', 'dn:8? r:4 dk:4?'] }),
  },
  form: ['A', 'B', 'A2'],
  loopFrom: 0,
  // 0 ふらふら ／ 1 熱い 湯気を ためて いる ／ 2 冷たい 湯気を ためて いる ／ 3 気持ちよくて 休む（たおれた あとも）
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1.08, form: ['hot'], loopFrom: 0 }, { transpose: 0, tempo: 0.86, form: ['cold'], loopFrom: 0 }, { transpose: 0, tempo: 0.7, form: ['rest'], loopFrom: 0 }],
  pinch: { n: 'E6:2 F6:2 E6:2 B5:2 E6:2 F6:2 E6:2 B5:2', i: 'chip_arp', v: 0.026 },
};

for (const tr of [c16aValley, c16aCave, c16aNobose]) tr.ch = oldView(tr);
export const C16A_LINES = { hotA: HOT_A, coldA: COLD_A, hotC: HOT_C, coldC: COLD_C, cave: CAVE_A, dizzy: NOB_A, hot: NOB_HOT, cold: NOB_COLD, rest: NOB_REST };
// 曲の id は 第5部 第2章 第1幕の 約束の 名前（かえない）
export const C16A_MUSIC = { c16a_valley: c16aValley, c16a_cave: c16aCave, c16a_nobose: c16aNobose };
export const C16A_MUSIC_IDS = Object.keys(C16A_MUSIC);
