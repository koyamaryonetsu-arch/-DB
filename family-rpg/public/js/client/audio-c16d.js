// 第5部「名もない大地」第2章 第4幕「燃える氷」の 曲（第158回。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part5.md の「実装メモ: 曲（第2章 第2〜4幕）」。すべて この ゲームの オリジナル。楽器の 決まりは audio-c15a.js（弦と オルゴールは つかわない）
// ・c16d_forest … 光る 森（ロの 音階 72）。左・右・左・右と 足音が あるき、すこし おくれて 足あとが ぽっと 光る。奥では 山の 心ぞうが ドン…ドン（FOREST5_LEVELS）
// ・c16d_hiemoe … 熱い ふしと 冷たい ふしの 戦い（138）。ぶつかる（0）・熱い（1）・冷たい（2）・湯気で 少し 重なる（3）
//     4 … 谷 c16a_valley では 左右に 分かれて いた 2つの ふしが、はじめて 1本の うたに なる（笛が 熱い ふしで のぼり、そのまま 冷たい ふしで おりる。ベルも 同じ 足なみ）
import { C9A_TOOLS } from './audio-c9a.js';
import { drone } from './audio-c15a.js';

const { SHARP, bassLine, arp, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const R = 'r:16';

// ═════════════ c16d_forest: 光る 森（ロの 音階 72）═════════════
export const FOREST5_LEVELS = { c16d_1: 0.6, c16d_2: 0.8, c16d_3: 1, c16d_4: 0.6 }; // 根の 道・光る 森・山の 心ぞう・とびらの 前
export const FOREST5_LAYERS = [['wood_flute', 'bass', 'marimba', 'marimba', 'bell'], ['choir'], ['drum']];
const FO = {
  A: ['Bm', 'Bm', 'E', 'E', 'G', 'D', 'A', 'Bm'],
  B: ['G', 'D', 'Em', 'Bm', 'G', 'A', 'D', 'D'],
};
const FOR_A = ['F#5:8 B5:8', 'D6:6 C#6:2 B5:8', 'G#5:8 B5:8', 'E6:12 r:4', 'D6:8 B5:8', 'A5:8 F#5:8', 'E5:4 A5:4 C#6:8', 'B5:12 r:4'];
const FOR_B = ['D6:6 B5:2 G5:8', 'F#5:4 A5:4 D6:8', 'E6:6 D6:2 B5:8', 'F#5:12 r:4', 'G5:4 B5:4 D6:8', 'E6:4 C#6:4 A5:8', 'F#6:8 D6:8', 'A5:12 r:4'];
const forSec = (prog, mel, { glow = 'r:6 2:4? r:6' } = {}) => [
  bars(mel),
  bassLine(prog, '1:16?', { lo: 35, ...S }),
  arp(prog, '0:2 r:6 1:2? r:6', { center: 59, ...S }), // 左の 足
  arp(prog, 'r:4 1:2? r:6 2:2? r:2', { center: 59, ...S }), // 右の 足
  arp(prog, glow, { center: 80, ...S }), // 足あとが 光る
  drone(prog, 47, { mods: '?' }),
  drums(prog.length, 'dn:3? dn:5? r:8'), // 山の 心ぞう
];
const c16dForest = {
  bpm: 72, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.165, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.13, role: 'bass', minIntensity: 0 },
    { i: 'marimba', v: 0.17, role: 'harmony', minIntensity: 0, pan: -0.3 },
    { i: 'marimba', v: 0.15, role: 'harmony', minIntensity: 0, pan: 0.3 },
    { i: 'bell', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.1 },
    { i: 'choir', v: 0.085, role: 'harmony', minIntensity: 0.75, pan: 0 },
    { drums: true, v: 0.42, minIntensity: 0.95 },
  ],
  sections: { A: forSec(FO.A, FOR_A), B: forSec(FO.B, FOR_B, { glow: ['r:6 2:4? r:6', 'r:10 1:4? r:2'] }) },
  form: ['A', 'B'],
  loopFrom: 0,
};

// ═════════════ c16d_hiemoe: 燃える 氷（138）═════════════
export const HIEMOE5_PHASES = { clash: 0, red: 1, blue: 2, steam: 3, calm: 4 };
const HI = {
  A: ['D', 'F', 'D', 'F', 'Bm', 'A#', 'A', 'A'],
  B: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'A'],
  red: ['D', 'D', 'F', 'F', 'G', 'G', 'A', 'A'],
  blue: ['D', 'Bm', 'C', 'A', 'D', 'A#', 'Gm', 'A'],
  steam: ['G', 'D', 'Em', 'A', 'G', 'D', 'Em', 'A'],
  calm: ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'Em', 'A', 'G', 'A', 'F#m', 'Bm', 'G', 'A', 'D', 'D'],
};
// ぶつかる: 熱い ふしは ニ長調・冷たい ふしは ヘ長調（たがいに ゆずらない）。5小節めからは 同時に
const HI_HOT = ['D5:3! F#5:3 A5:2 B5:4 A5:4', R, 'D5:3! F#5:3 A5:2 D6:4 B5:4', R, 'B5:3! A5:3 F#5:2 B5:4 D6:4', 'A#5:3! D6:3 F6:2 D6:4 A#5:4', 'A5:3! C#6:3 E6:2 C#6:4 A5:4', 'C#6:4! E6:4 A5:4 r:4'];
const HI_COLD = [R, 'C6:4! A5:4 F5:4 E5:4', R, 'F6:4! D6:4 A#5:4 A5:4', 'r:2 F#6:2 r:2 D6:2 r:2 F#6:2 r:2 D6:2', 'r:2 F6:2 r:2 D6:2 r:2 F6:2 r:2 D6:2', 'r:2 E6:2 r:2 C#6:2 r:2 E6:2 r:2 C#6:2', 'A6:4! G6:4 E6:4 C#6:4'];
const HI_B = ['F#6:6! E6:2 D6:8', 'B5:4 D6:4 G6:8', 'F#6:6 E6:2 D6:8', 'C#6:12 r:4', 'F#6:6! E6:2 D6:8', 'B5:4 D6:4 G6:8', 'G6:4 F#6:4 E6:8', 'E6:4 C#6:4 A5:4 r:4'];
const HI_RED = ['D5:3! F#5:3 A5:2 B5:4 A5:4', 'D5:3 F#5:3 A5:2 D6:4 r:4', 'F5:3! A5:3 C6:2 D6:4 C6:4', 'F5:3 A5:3 C6:2 F6:4 r:4', 'G5:3! B5:3 D6:2 E6:4 D6:4', 'G5:3 B5:3 D6:2 G6:4 r:4', 'A5:3! C#6:3 E6:2 F#6:4 E6:4', 'A5:2 C#6:2 E6:2 C#6:2 A5:4 r:4'];
const HI_BLUE = ['A6:4 F#6:4 D6:4 C#6:4', 'F#6:4 D6:4 B5:8', 'G6:4 E6:4 C6:4 B5:4', 'E6:4 C#6:4 A5:8', 'A6:4 F#6:4 D6:4 C#6:4', 'F6:4 D6:4 A#5:8', 'D6:4 A#5:4 G5:8', 'A5:4 C#6:4 E6:4 r:4'];
// 湯気: 熱い ふしが のこって いる 間に、冷たい ふしが 入って くる（少しだけ 重なる）
const HI_STEAM_F = ['G5:3 B5:3 D6:2 E6:4 D6:4', 'A5:12 r:4', 'E5:3 G5:3 B5:2 D6:4 B5:4', 'A5:12 r:4', 'G5:3 B5:3 D6:2 E6:4 D6:4', 'F#6:12 r:4', 'G6:4 F#6:4 E6:8', 'C#6:12 r:4'];
const HI_STEAM_B = [R, 'r:4 F#6:4 D6:4 C#6:4', R, 'r:4 E6:4 C#6:4 A5:4', R, 'r:4 D6:4 A5:4 F#5:4', R, 'r:4 A6:4 E6:4 C#6:4'];
// 1つの うた: 熱い ふし（1小節め）→ そのまま 冷たい ふし（2小節め）
const HI_ONE = ['D5:3! F#5:3 A5:2 B5:4 A5:4', 'A6:4 F#6:4 D6:4 C#6:4', 'B5:3 D6:3 G6:2 D6:8', 'C#6:3 B5:3 A5:2 E5:4 r:4', 'D5:3! F#5:3 A5:2 D6:4 F#6:4', 'A6:4 F#6:4 D6:4 C#6:4', 'B5:4 E6:4 G6:8', 'E6:12 r:4', 'G5:3! B5:3 D6:2 E6:4 D6:4', 'G6:4 E6:4 C#6:8', 'F#5:3 A5:3 C#6:2 E6:4 C#6:4', 'F#6:4 D6:4 B5:8', 'B5:3! D6:3 G6:2 E6:4 D6:4', 'E6:4 C#6:4 E6:4 A6:4', 'F#6:6 E6:2 D6:8', 'D6:12 r:4'];
const HI_WITH = ['F#5:3 A5:3 D6:2 D6:4 F#6:4', 'F#6:4 D6:4 B5:4 A5:4', 'G5:3 B5:3 D6:2 B5:8', 'A5:3 G5:3 E5:2 C#5:4 r:4', 'F#5:3 A5:3 D6:2 A5:4 D6:4', 'F#6:4 D6:4 B5:4 A5:4', 'G5:4 B5:4 E6:8', 'C#6:12 r:4', 'B5:3 D6:3 G6:2 G6:4 B5:4', 'E6:4 C#6:4 A5:8', 'A5:3 C#6:3 F#6:2 A5:4 A5:4', 'D6:4 B5:4 F#5:8', 'G5:3 B5:3 D6:2 B5:4 B5:4', 'C#6:4 A5:4 C#6:4 E6:4', 'D6:6 C#6:2 A5:8', 'F#6:12 r:4'];
const hieSec = (prog, { brass, bell, flute, bass = '1:3! 5:3 8:2 1:4 5:4', log = '0:2 1:2? 2:2 1:2? 3:2 2:2? 1:2 2:2?', choir = true, big = 'dn:3! dk:3 dk:2 dn:4 dk:4', air, last } = {}) => [
  brass ? bars(brass) : rest(prog.length),
  bassLine(prog, bass, { lo: 35, ...S }),
  bell ? bars(bell) : rest(prog.length),
  flute ? bars(flute) : rest(prog.length),
  log ? arp(prog, log, { center: 66, ...S }) : rest(prog.length),
  choir ? drone(prog, 47, { mods: '?' }) : rest(prog.length),
  big ? drums(prog.length, big, { last }) : rest(prog.length),
  air ? drums(prog.length, air) : rest(prog.length),
];
const ROLL = 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2';
const CLAP = 'r:4 p:4 r:4 p:2 p:2?'; // 谷の 手びょうし
const c16dHiemoe = {
  bpm: 138, bar: 16, reverb: 0.4, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.165, role: 'lead', pan: -0.24 }, // 熱い（谷と おなじ 左）
    { i: 'bass', v: 0.155, role: 'bass' },
    { i: 'bell', v: 0.235, role: 'harmony', minIntensity: 0, pan: 0.26 }, // 冷たい（右）
    { i: 'wood_flute', v: 0.195, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'marimba', v: 0.075, role: 'harmony', minIntensity: 0, pan: 0.1 },
    { i: 'choir', v: 0.08, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.36, minIntensity: 0 },
    { drums: true, v: 0.32, minIntensity: 0 },
  ],
  sections: {
    A: hieSec(HI.A, { brass: HI_HOT, bell: HI_COLD, last: ROLL }),
    B: hieSec(HI.B, { flute: HI_B, bass: '1:4! 8:4 5:4 8:4', air: 'r:4 p:4? r:4 p:4?', last: ROLL }),
    red: hieSec(HI.red, { brass: HI_RED, bass: '1:2! 1:2 8:2 1:2 1:2 1:2 8:2 1:2', log: null, big: 'dn:2! dk:2 dk:2 dk:2 dn:2! dk:2 dk:2 dk:2', air: 'r:4 p:4 r:4 p:4' }),
    blue: hieSec(HI.blue, { bell: HI_BLUE, bass: '1:8! 5:8', log: 'r:4 2:4? r:4 1:4?', big: 'dn:4 r:4 dk:4? r:4', air: 'h:2? r:2 h:2? r:2 h:2? r:2 h:2? r:2' }),
    steam: hieSec(HI.steam, { flute: HI_STEAM_F, bell: HI_STEAM_B, bass: '1:16?', log: '0:4? 1:4? 2:4? 1:4?', big: 'dn:8? r:8' }),
    one: hieSec(HI.calm, { flute: HI_ONE, bell: HI_WITH, bass: '1:8 5:8', big: ['dn:4 r:2 dk:2 dn:4 dk:4?', 'dn:4 r:2 dk:2 dn:4 r:4'], air: CLAP }),
  },
  form: ['A', 'B'],
  loopFrom: 0,
  // 0 ぶつかる ／ 1 赤い 時 ／ 2 青い 時 ／ 3 湯気 ／ 4 1つの うた（谷と おなじ 速さ 98）
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1.06, form: ['red'], loopFrom: 0 }, { transpose: 0, tempo: 0.92, form: ['blue'], loopFrom: 0 }, { transpose: 0, tempo: 0.75, form: ['steam'], loopFrom: 0 }, { transpose: 0, tempo: 0.71, form: ['one'], loopFrom: 0 }],
  pinch: { n: 'A5:2 A#5:2 A5:2 E5:2 A5:2 A#5:2 A5:2 E5:2', i: 'chip_arp', v: 0.028 },
};

for (const tr of [c16dForest, c16dHiemoe]) tr.ch = oldView(tr);
export const C16D_LINES = { forestA: FOR_A, hot: HI_HOT, cold: HI_COLD, red: HI_RED, blue: HI_BLUE, one: HI_ONE, with: HI_WITH };
// 曲の id は 第5部 第2章 第4幕の 約束の 名前（かえない）
export const C16D_MUSIC = { c16d_forest: c16dForest, c16d_hiemoe: c16dHiemoe };
export const C16D_MUSIC_IDS = Object.keys(C16D_MUSIC);
