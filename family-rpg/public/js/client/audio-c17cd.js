// 第5部「名もない大地」第3章 第3幕「名前が消える朝」・第4幕「名前をよぶ」の 曲（第159回。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part5.md の「実装メモ: 曲（第3章）」。すべて この ゲームの オリジナル。オルゴールは つかわない。弦は「海岸の 波」と「2つの 山」の 音として、この 2曲だけで つかう（台本の 指定）
//
// ・c17c … 色の ない 大地（レの 音階 84）。第1章の 海岸の 曲 c15_land と 同じ 和音で、はじめは ふしが ない。遠くに 子守り歌の はじめの ふしだけ
//     名前を 1つ よぶたびに、その 土地の 楽器が 1つ もどる（パートの tag。順番は 自由。SEVEN5）。どの 2つも ぶつからない ように 書いて あるので、どの 組み合わせでも 曲に なる
//     1 歌だけが 近く なる（相棒が ねむって 浮く 所）／ 2 七つ そろって 元気に（起こしに 行く）
// ・c17_boss … 0番の 竜（138）。だん 0 番号の ように 同じ 音を 4つずつ（まちがえない・歌わない）／ 1 友だちが 来る … 会って きた 土地の ふしが 重なる（ニ長調）
//     2 音楽が 止まる（2小節の 休みを くり返す）／ 3 もどって くる。相棒の ふしが まん中（ヘ長調 127 ＝ 背中に 乗って 走る はやさ）／ 4 同じ 音 4つが、はじめて うたに なる
// ・c17_end … 名前の 一覧 → 静かに → 大地に 名前 → 題（END5_PHASES。場面の field.qs.end17 と names17 を 見て かわる）
//     0 題 … 第5部の 題の 曲 c15_title が、はじめて さいごまで 鳴り切る（とちゅうで 終わって いた ふしの 答えが 来る。そのあとは 灯台の 明かりだけ）
//     1 名前の 一覧 … 七つの 音から 始まり、進むほど 厚く（時間では なく 進みぐあいで。早送りしても 合う）／ 2 静かに … どの 小節から 来ても きれいに 着く ／ 3 名前が 決まった あとの お返事と、船が 下りる 所
import { C9A_TOOLS } from './audio-c9a.js';
import { DONDOKO, drone, BUDDY5, C15A_LINES } from './audio-c15a.js';
import { shift } from './audio-c14a.js';
import { C17AB_LINES } from './audio-c17ab.js';

const { SHARP, FLAT, bassLine, arp, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const F = { sp: FLAT };
const R = 'r:16';
const octDown = (x) => x.replace(/([A-G][#b]?)(\d):/g, (_, k, o) => `${k}${o - 1}:`);
const soft = (list) => list.map((b) => b.replace(/([A-G][#b]?\d:\d+)!?/g, '$1?')); // その 小節の 音を ぜんぶ 弱く
const LAND_A = C15A_LINES.landA;
const LAND_B = [...C15A_LINES.landB.slice(0, 7), 'C6:4 D6:4 E6:4 D6:4'];
const LAND_A2 = [...LAND_A.slice(0, 7), 'D6:16'];

// ═════════════ 七つの 音 ═════════════
// 野営地 木の 音・海岸 波の ような 弦・川 笛・東の 丘 角笛・巻き貝 貝の 笛・谷 小さな 太鼓・2つの 山 鐘と 低い 弦
export const SEVEN5 = { camp: ['marimba'], beach: ['strings'], river: ['wood_flute'], hill1: ['brass'], cave: ['soft_lead'], valley1: ['drum'], mt: ['bell', 'strings'] };
export const NAME5_PHASES = { call: 0, song: 1, go: 2 };
const NA = {
  A: ['Dsus4', 'D', 'G', 'D', 'Dsus4', 'C', 'Am', 'D'], // ふしが ソで 止まる 小節は、木の 音も ソを 鳴らす
  B: ['G', 'D', 'C', 'G', 'G', 'D', 'Em', 'C'],
};
const HORN_A = [R, 'r:8 A4:4 D5:4', 'B4:8! G4:8', 'F#4:4 A4:4 D5:8', R, 'G4:8 E4:8', 'A4:8 C5:8', 'D5:4! A4:4 D5:8'];
const HORN_B = ['G4:4! B4:4 D5:8', 'A4:12 r:4', 'G4:4 C5:4 E5:8', 'D5:12 r:4', 'G4:4! B4:4 D5:8', 'F#5:8 D5:8', 'B4:8 G4:8', 'C5:8 E5:8'];
const HORN_GO = ['D4:4! G4:4 A4:8', 'D5:8 C5:8', 'B4:4! D5:4 G4:8', 'A4:4 D5:4 F#4:8', 'D4:4! G4:4 A4:8', 'C5:4 G4:4 E4:8', 'A4:4 C5:4 E5:4 D5:4', 'D5:4! A4:4 D5:8'];
const CONCH_A = ['D4:4! A4:12', R, 'D4:4! G4:12', R, 'D4:4! A4:12', R, 'E4:4! A4:12', 'D4:12 r:4']; // ぼおお
const CONCH_B = ['D4:4! G4:12', R, 'E4:4! G4:12', R, 'D4:4! G4:12', R, 'E4:4! B4:12', 'G4:12 r:4'];
// 遠くの うた（子守り歌の はじめ・つづき）
const FAR_A = [R, R, 'G5:4? D5:2? G5:4? A5:2? B5:4?', 'A5:2? G5:2? r:12', R, R, R, R];
const FAR_B = [R, R, 'E5:4? G5:2? C6:10?', 'B5:4? A5:2? G5:4? D5:2? r:4', R, R, R, R];
// 七つの 音の 型。c17_end の 名前の ならぶ 所も 同じ 物を つかう
export const sevenParts = (prog, flute, horn, conch, { log = '0:4 0:4? 2:2 1:2? 2:4?', wave = '0:4? 1:4 2:4! 1:4?', tap = ['dk:4! dk:2? dk:2? dk:8', 'r:12 dk:2? dk:2?'], peal = ['2:8 3:8?', R], low = '1:16', last } = {}) => [
  arp(prog, log, { center: 71, ...S }),
  arp(prog, wave, { center: 62, ...S }),
  bars(flute),
  bars(horn),
  Array.isArray(conch) ? bars(conch) : bassLine(prog, conch, { lo: 50, ...S }),
  drums(prog.length, tap, { last }),
  arp(prog, peal, { center: 77, ...S }),
  bassLine(prog, low, { lo: 38, ...S }),
];
const nameSec = (prog, far, seven, choir = '?') => [bars(far), drone(prog, 50, { mods: choir }), ...seven];
const RUNLOG = '0:2 1:2? 2:2? 1:2? 3:2 2:2? 1:2? 2:2?';
// 子守り歌（12歩で 1小節の ふし 8つ ＝ 16歩の 小節 6つ）
const SONG = bars(C17AB_LINES.lullA).replace(/!/g, '').replace(/([A-G]#?\d:\d+)/g, '$1!');
const c17c = {
  bpm: 84, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'bell', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.12, send: 1.6 }, // 遠くの うた
    { i: 'choir', v: 0.065, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'marimba', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.25, tag: 'camp' },
    { i: 'strings', v: 0.062, role: 'harmony', minIntensity: 0, pan: -0.32, tag: 'beach' },
    { i: 'wood_flute', v: 0.2, role: 'lead', minIntensity: 0, tag: 'river' },
    { i: 'brass', v: 0.054, role: 'harmony', minIntensity: 0, pan: 0.36, tag: 'hill1' },
    { i: 'soft_lead', v: 0.06, role: 'harmony', minIntensity: 0, pan: -0.2, tag: 'cave' },
    { drums: true, v: 0.44, minIntensity: 0, tag: 'valley1' },
    { i: 'bell', v: 0.135, role: 'harmony', minIntensity: 0, pan: 0.05, tag: 'mt' },
    { i: 'strings', v: 0.055, role: 'bass', minIntensity: 0, pan: 0, tag: 'mt' },
  ],
  sections: {
    A: nameSec(NA.A, FAR_A, sevenParts(NA.A, LAND_A, HORN_A, CONCH_A)),
    B: nameSec(NA.B, FAR_B, sevenParts(NA.B, LAND_B, HORN_B, CONCH_B, { log: RUNLOG, peal: '2:8 3:8?', low: '1:8 5:8' })),
    A2: nameSec(NA.A, FAR_A, sevenParts(NA.A, LAND_A2, HORN_A, CONCH_A, { log: RUNLOG, tap: ['dk:4! dk:2 dk:2 dk:8', 'dk:4? r:4 dk:2? dk:2? dk:4'], low: '1:8 5:8' })),
    song: [SONG, octDown(SONG), ...Array(8).fill(rest(6))],
    go: nameSec(NA.A, Array(8).fill(R), sevenParts(NA.A, LAND_A2, soft(HORN_GO), '1:4. r:4 5:4.? r:4', { log: '0:2? 1:1? 2:1? 3:2? 2:2? 0:2? 1:1? 2:1? 3:2? 2:2?', wave: '0:2. 2:2.? 1:2. 2:2.? 0:2. 2:2.? 1:2. 2:2.?', tap: 'dn:4! dk:2 dk:2 dn:4 dk:2? dk:2', peal: '3:4 2:4? 4:4 2:4?', low: '1:4 8:2? 5:2? 1:4 5:4?', last: 'dn:4! dk:2 dk:2 dn:8!' })),
    goB: nameSec(NA.B, Array(8).fill(R), sevenParts(NA.B, LAND_B, soft(HORN_B), '1:4. r:4 5:4.? r:4', { log: '0:2? 1:1? 2:1? 3:2? 2:2? 0:2? 1:1? 2:1? 3:2? 2:2?', wave: '0:2. 2:2.? 1:2. 2:2.? 0:2. 2:2.? 1:2. 2:2.?', tap: 'dn:3! dk:3 dk:2 dn:3 dk:3 dk:2', peal: '3:4 2:4? 4:4 2:4?', low: '1:4 8:2? 5:2? 1:4 5:4?', last: 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2' })),
  },
  form: ['A', 'B', 'A2'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 0.86, form: ['song'], loopFrom: 0 }, { transpose: 0, tempo: 1.32, form: ['go', 'goB'], loopFrom: 0 }],
};

// ═════════════ c17_boss: 0番の 竜（138）═════════════
export const ZERO5_PHASES = { number: 0, friends: 1, stop: 2, name: 3, calm: 4 };
const ZR = {
  num: ['Dm', 'Dm', 'Bb', 'Bb', 'Gm', 'Gm', 'A', 'A'],
  numB: ['Dm', 'Dm', 'C', 'C', 'Bb', 'Bb', 'A', 'A'],
  f1: ['D', 'D', 'G', 'D', 'D', 'C', 'Am', 'D'],
  f2: ['D', 'G', 'Bm', 'F#m', 'Em', 'C', 'A', 'A'],
  f3: ['Dm', 'Dm', 'A', 'D', 'G', 'A', 'Bb', 'C'],
  pal: ['F', 'C', 'F', 'Bb', 'F', 'Gm', 'F C', 'F'],
  palB: ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'F', 'F'],
  calm: ['F', 'F', 'Bb', 'C', 'F', 'Dm', 'Gm C', 'F'],
};
const four = (n, last = n) => `${n}:4!. ${n}:4. ${n}:4. ${last}:4.`;
const NUM_A = [four('D6'), four('D6', 'F6'), four('F6'), four('F6', 'D6'), four('Bb5'), four('Bb5', 'D6'), four('C#6'), 'C#6:4!. C#6:4. A5:4. r:4'];
const step4 = (...n) => [...n, ...n].map((x, i) => `${x}:2${i ? '.' : '!.'}`).join(' ');
const NUM_B = [step4('D5', 'F5', 'A5', 'D6'), 'F6:4! D6:4 A5:8', step4('C5', 'E5', 'G5', 'C6'), 'E6:4! C6:4 G5:8', step4('D5', 'F5', 'Bb5', 'D6'), 'D6:4! Bb5:4 F5:8', step4('C#5', 'E5', 'A5', 'C#6'), 'E6:4! C#6:4 A5:4 r:4'];
// 友だち: f1 笛 海岸・ラッパ 谷の 熱い ふし・ベル 冷たい ふし ／ f2 笛 太鼓の 村・ラッパ 大あごの 王・ベル 巻き貝 ／ f3 ラッパ 船団・笛と ベル おじぎ
const HOT_D = 'D5:3! F#5:3 A5:2 B5:4 A5:4', COLD_D = 'A6:4 F#6:4 D6:4 C#6:4';
const FR1 = { flute: LAND_A, brass: [R, R, 'G5:3! B5:3 D6:2 E6:4 D6:4', HOT_D, R, R, R, HOT_D], bell: [R, R, R, COLD_D, R, 'G6:4 E6:4 C6:8', R, COLD_D] };
const FR2 = {
  flute: ['F#5:4! A5:2 B5:2 A5:8', 'B5:4 D6:2 B5:2 G5:8', 'r:8 F#6:4 E6:4', 'C#6:8 A5:4 r:4', 'G5:8 B5:8', 'C6:8 E6:8', 'A5:4 C#6:4 E6:4 C#6:4', 'E6:12 r:4'],
  brass: [R, R, 'B5:6! D6:2 C#6:8', 'F#5:12 r:4', R, R, 'A5:3! C#6:3 E6:2 F#6:4 E6:4', 'C#6:4 E6:4 A5:4 r:4'],
  bell: ['D6:4 G6:4 A6:8', 'D6:8 B5:8', R, R, 'E5:2! F#5:2 G5:2 B5:2 E6:8', 'E6:4 D6:4 C6:4 G5:4', R, COLD_D],
};
const FR3 = {
  flute: [R, 'r:8 F6:4 E6:4', R, R, 'B5:8 D6:8', 'C#6:4 E6:4 A6:8', 'F6:8 D6:8', 'E6:8 C6:4 r:4'],
  brass: ['D6:4! A5:2 D6:4 E6:2 F6:4', 'E6:2 D6:6 r:8', 'C#6:4! E6:2 A6:4 G6:2 E6:4', 'F#6:4 D6:4 A5:8', R, R, 'D6:4! F6:4 Bb5:8', 'C6:4 E6:4 G6:4 r:4'],
  bell: [R, R, R, 'r:8 F#6:4 E6:4', 'G6:4 D6:2 B5:2 G5:8', R, R, R],
};
// 相棒の ふしが まん中（笛）。ラッパは 大地の ふし（レ・ソ・ラ）を 下で ささえる
const PAL = {
  flute: BUDDY5,
  brass: soft(['F5:4! Bb5:4 C6:8', 'E5:8 G5:8', 'F5:4! Bb5:4 C6:8', 'F6:8 D6:8', 'A5:8 F5:8', 'D5:8 Bb4:8', 'C5:8 C5:8', 'A4:4 C5:4 F5:8']),
  bell: soft([R, 'r:8 E6:4 G6:4', R, 'r:8 D6:4 F6:4', 'F6:8 C6:8', 'D6:8 G6:8', 'C6:4 F6:4 E6:4 G6:4', 'F6:4 C6:4 A5:4 r:4']),
};
const PALB = {
  flute: ['Bb5:4! D6:4 F6:8', 'G6:6 E6:2 C6:8', 'E6:4 C6:4 A5:8', 'F6:6 D6:2 A5:8', 'D6:4! F6:4 Bb5:8', 'E6:4 G6:4 C6:8', 'C5:2! F5:6 F5:2 A5:6', 'C6:4 A5:4 F5:4 r:4'],
  brass: soft(['D5:8 F5:8', 'E5:8 G5:8', 'C5:8 E5:8', 'D5:8 F5:8', 'Bb4:8 D5:8', 'C5:8 E5:8', R, 'F5:4! A5:4 C6:4 r:4']),
  bell: soft(['F6:4 D6:4 Bb5:8', 'C6:4 E6:4 G6:8', R, R, R, 'r:8 G6:4 E6:4', 'A6:8 F6:8', 'r:8 F6:4 A6:4']),
};
// 同じ 音 4つ（番号）が、うたに なる
const ZERO_CALM = ['C6:4! C6:4 C6:4 C6:4', 'C6:4 C6:4 F6:8', 'D6:4! D6:4 D6:4 D6:4', 'D6:4 C6:4 E6:8', 'F6:4! F6:4 F6:4 F6:4', 'F6:4 E6:4 D6:4 A5:4', 'Bb5:4 D6:4 C6:4 G5:4', 'A5:12 r:4'];
const zeroSec = (prog, { brass, flute, bell, bass = '1:3 8:3? 5:2? 1:3 8:3? 5:2?', log = '0:2? 2:2? 3:2? 2:2? 0:2? 2:2? 3:2? 2:2?', choir = '?', big = 'dn:3! dk:3 dk:2 dn:4 dk:4', air, last } = {}) => [
  brass ? bars(brass) : rest(prog.length),
  bassLine(prog, bass, { lo: 38, ...F }),
  log ? arp(prog, log, { center: 66, ...F }) : rest(prog.length),
  flute ? bars(flute) : rest(prog.length),
  Array.isArray(bell) ? bars(bell) : bell ? arp(prog, bell, { center: 76, ...F }) : rest(prog.length),
  choir === null ? rest(prog.length) : drone(prog, 48, { ...F, mods: choir }),
  drums(prog.length, big, { last }),
  air ? drums(prog.length, air) : rest(prog.length),
];
const EVEN = 'dn:2! dk:2 dk:2 dk:2 dn:2 dk:2 dk:2 dk:2', ONES = '1:2! 1:2 1:2 1:2 1:2! 1:2 1:2 1:2', TICK = '0:2. 2:2.? 0:2. 2:2.? 0:2. 2:2.? 0:2. 2:2.?';
const c17Boss = {
  bpm: 138, bar: 16, reverb: 0.4, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.18, role: 'lead', pan: -0.12 },
    { i: 'bass', v: 0.155, role: 'bass' },
    { i: 'marimba', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.26 },
    { i: 'wood_flute', v: 0.215, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'bell', v: 0.15, role: 'harmony', minIntensity: 0, pan: 0.2 },
    { i: 'choir', v: 0.1, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.35, minIntensity: 0 },
    { drums: true, v: 0.34, minIntensity: 0 },
  ],
  sections: {
    num: zeroSec(ZR.num, { brass: NUM_A, bell: '2:16?', bass: ONES, log: TICK, choir: null, big: EVEN }),
    numB: zeroSec(ZR.numB, { brass: NUM_B, bell: '2:16?', bass: ONES, log: TICK, big: EVEN }),
    f1: zeroSec(ZR.f1, { ...FR1, air: 'r:4 p:4? r:4 p:4?', last: 'dn:4! dk:2 dk:2 dn:8!' }),
    f2: zeroSec(ZR.f2, { ...FR2, bass: '1:4 8:4? 5:4 8:4?', air: 'r:4 p:4? r:4 p:4?', last: 'dn:4! dk:2 dk:2 dn:8!' }),
    f3: zeroSec(ZR.f3, { ...FR3, air: 'r:4 p:4? r:4 p:4?', last: 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2' }),
    stop: Array(8).fill(rest(2)),
    pal: zeroSec(ZR.pal, { ...PAL, bass: '1:4 8:4? 5:4 8:4?', big: 'dn:3 dk:3? dk:2? dn:3 dk:3? dk:2?', air: 'r:4 p:4? r:4 p:4?', last: 'dn:4! dk:2 dk:2 dn:8!' }),
    palB: zeroSec(ZR.palB, { ...PALB, big: 'dn:3 dk:3? dk:2? dn:3 dk:3? dk:2?', air: 'r:4 p:4? r:4 p:4?', last: 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2' }),
    calm: zeroSec(ZR.calm, { flute: ZERO_CALM, bell: 'r:8 2:8?', bass: '1:8 5:8', log: '0:4? 2:4? 3:4? 2:4?', big: ['dn:4? r:12', R] }),
  },
  form: ['num', 'numB'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1, form: ['f1', 'f2', 'f3'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['stop'], loopFrom: 0 }, { transpose: 0, tempo: 0.92, form: ['pal', 'palB'], loopFrom: 0 }, { transpose: 0, tempo: 0.6, form: ['calm'], loopFrom: 0 }],
  pinch: { n: 'D6:2 D#6:2 D6:2 A5:2 D6:2 D#6:2 D6:2 A5:2', i: 'chip_arp', v: 0.026 },
};

// ═════════════ c17_end: 名前と 題（レの 音階 84 → 72）═════════════
export const END5_PHASES = { title: 0, names: 1, hush: 2, dawn: 3 };
export const END5_STEPS = [0.2, 0.35, 0.5, 0.65, 0.8]; // 名前が ふえるほど: 七つの 音 → 低い 声 → 手びょうし → 大きな 太鼓 → みんなの 声
const EN = {
  hush: ['D', 'D', 'G', 'D', 'D', 'C', 'G', 'D'],
  reply: ['D', 'D', 'D', 'D'],
  pal: ['G', 'D', 'G', 'C', 'G', 'Am', 'G D', 'G'],
  A: ['Dsus4', 'D', 'G', 'C', 'Dsus4', 'C', 'G A', 'D'],
  end: ['Bb', 'C', 'D', 'Bm', 'Bb', 'C', 'D', 'D', 'D', 'D'],
  lamp: ['D', 'D', 'G', 'D'],
};
// 題の ふし（前の 4小節は c15_title と 同じ）→ 続き → 終わりも、もう1度 のぼって さいごの レまで
const TITLE_A = [...C15A_LINES.titleA, 'D5:4! G5:4 A5:8', 'C6:4 E6:4 G6:8', 'G6:4 D6:4 C#6:4 E6:4', 'D6:12 r:4'];
const TITLE_END = ['F6:8! D6:4 F6:4', 'G6:8 E6:4 G6:4', 'F#6:8 E6:4 D6:4', 'F#6:12 r:4', 'F6:8! D6:4 F6:4', 'G6:8 E6:4 G6:4', 'A6:16!', 'D6:16~', 'D6:16', R];
const HORN_T = ['D4:4! G4:4 A4:8', 'D5:8 C5:8', 'B4:4 D5:4 G4:8', 'E4:8 G4:8', 'D4:4! G4:4 A4:8', 'C5:8 E5:8', 'D5:8 A4:8', 'F#4:4 A4:4 D5:8'];
const HORN_E = ['Bb4:8! F4:8', 'C5:8 G4:8', 'A4:8 F#4:8', 'B4:8 F#4:8', 'Bb4:8! F4:8', 'C5:8 G4:8', 'D4:4! G4:4 A4:8', 'D5:16', 'r:8 A4:4? D5:4?', R];
const PALG = bars(shift(BUDDY5, 2)); // 相棒の ふし（ト長調）
const HORN_P = [R, 'r:8 F#4:4 A4:4', R, 'r:8 E4:4 G4:4', 'D5:8 B4:8', 'A4:8 C5:8', 'B4:8 A4:8', 'G4:4 B4:4 D5:8'];
const HUSH_BELL = ['A5:8 D6:8', R, 'r:8 B5:8', R, 'A5:8 D6:8', R, 'r:8 G5:8', 'F#5:16'];
const HUSH_LOG = [R, R, R, R, 'r:12 A4:2 D5:2', R, 'r:12 B4:2 G4:2', R]; // こつん
const none = (n) => rest(n);
const endSec = (seven, prog, { low = '?', high, claps, big, last } = {}) => [
  ...seven,
  low === null ? none(prog.length) : drone(prog, 50, { mods: low }),
  high ? octDown(high).replace(/!/g, '') : none(prog.length),
  claps ? drums(prog.length, claps) : none(prog.length),
  big ? drums(prog.length, big, { last }) : none(prog.length),
];
const quietSeven = (n, { log, flute, conch, horn, bell, low, prog, tap }) => [log ? bars(log) : none(n), none(n), flute ? bars(flute) : none(n), horn ? bars(horn) : none(n), conch ? bars(conch) : none(n), tap || none(n), bell ? bars(bell) : none(n), bassLine(prog, low, { lo: 38, ...S })];
const c17End = {
  bpm: 84, bar: 16, reverb: 0.55, fill: 0, night: {},
  parts: [
    // 七つの 音（SEVEN5 と 同じ ならび）
    { i: 'marimba', v: 0.095, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'strings', v: 0.056, role: 'harmony', minIntensity: 0, pan: -0.32 },
    { i: 'wood_flute', v: 0.205, role: 'lead', minIntensity: 0 },
    { i: 'brass', v: 0.046, role: 'harmony', minIntensity: 0, pan: 0.34 },
    { i: 'soft_lead', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { drums: true, v: 0.4, minIntensity: 0 },
    { i: 'bell', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { i: 'strings', v: 0.052, role: 'bass', minIntensity: 0, pan: 0 },
    // 名前が ふえると
    { i: 'choir', v: 0.065, role: 'harmony', minIntensity: 0.3, pan: -0.1 },
    { i: 'choir', v: 0.065, role: 'harmony', minIntensity: 0.75, pan: 0.12 },
    { drums: true, v: 0.4, minIntensity: 0.45 },
    { drums: true, v: 0.36, minIntensity: 0.6 },
  ],
  sections: {
    title: endSec(sevenParts(EN.A, TITLE_A, HORN_T, '1:12 r:4', { log: RUNLOG, peal: '2:8 3:8?', low: '1:8 5:8', tap: ['r:16', 'r:8 dk:2? dk:2? dk:4?'] }), EN.A, { low: '', high: bars(TITLE_A), claps: ['r:16', 'r:8 p:4? r:4'], big: 'dn:8! dk:4 r:4', last: 'dn:4! dk:2 dk:2 dn:4 dk:2 dk:2' }),
    end: { bpm: 72, ch: endSec(sevenParts(EN.end, TITLE_END, HORN_E, ['D4:16', 'E4:16', 'D4:16', 'D4:16', 'D4:16', 'E4:16', 'D4:16', 'D4:16', 'D4:8? r:8', R], { log: [...Array(7).fill(RUNLOG), '0:4 2:4? 3:4? 2:4?', '0:4? r:12', R], wave: [...Array(8).fill('0:4? 1:4 2:4! 1:4?'), '1:16?', '0:12? r:4'], peal: [...Array(8).fill('2:8 3:8?'), '3:16?', '4:16?'], low: [...Array(7).fill('1:8! 5:8'), '1:16!', '1:16', '1:12? r:4'], tap: [...Array(7).fill('r:8 dk:2? dk:2? dk:4?'), R, R, R] }), EN.end, { low: '', high: bars(TITLE_END), claps: [...Array(6).fill('r:8 p:4? r:4'), R, R, R, R], big: ['dn:8! dn:8', 'dn:8! dk:2 dk:2 dk:2 dk:2', 'dn:16!', 'dn:8? dk:4? dk:4?', 'dn:8! dn:8', 'dn:8! dk:2 dk:2 dk:2 dk:2', 'dn:16!', DONDOKO, 'dn:16?', R] }) },
    // 灯台の 明かりが、ゆっくり 回る
    lamp: { bpm: 72, ch: endSec(quietSeven(4, { prog: EN.lamp, bell: ['D6:16?', 'A5:16?', 'B5:16?', 'A5:16?'], low: '1:16?' }), EN.lamp) },
    names: endSec(sevenParts(NA.A, LAND_A2, soft(HORN_A), CONCH_A, { log: RUNLOG, peal: '2:8 3:8?', low: '1:8 5:8' }), NA.A, { low: '?', high: bars(LAND_A2), claps: 'r:4 p:4? r:4 p:4?', big: ['dn:8! r:8', 'dn:8 dk:4 dk:4'], last: 'dn:4! dk:2 dk:2 dn:8!' }),
    namesB: endSec(sevenParts(NA.B, LAND_B, soft(HORN_B), CONCH_B, { log: RUNLOG, peal: '3:4 2:4? 4:4? 2:4?', low: '1:8 5:8' }), NA.B, { low: '?', high: bars(LAND_B), claps: 'r:4 p:4? r:4 p:4?', big: ['dn:4! r:4 dn:4 dk:4', 'dn:4! dk:2 dk:2 dn:4 dk:4'], last: 'dn:4! dk:2 dk:2 dn:8!' }),
    hush: endSec(quietSeven(8, { prog: EN.hush, log: HUSH_LOG, bell: HUSH_BELL, low: '1:16' }), EN.hush, { low: '' }),
    // ドン、ドコ、ドン … 貝の 笛 … 角笛 … ぽふん、ぽふん
    reply: endSec(quietSeven(4, { prog: EN.reply, conch: [R, 'D4:4! A4:12', R, R], horn: [R, R, 'D4:4! G4:4 A4:8', R], log: [R, R, R, 'D4:4 D4:4 r:8'], flute: [R, R, R, 'r:12 D5:2 F#5:2'], low: '1:16?' }), EN.reply, { big: [DONDOKO, 'dn:16?', 'dn:16?', 'dk:4 dk:4 dn:8?'] }),
    pal: endSec(sevenParts(EN.pal, [PALG], HORN_P, '1:12? r:4', { log: 'r:4 2:2? 3:2? r:4 3:2? 2:2?', peal: [R, 'r:8 3:8?'], low: '1:8 5:8', tap: 'dk:4? r:4 dk:4? r:4' }), EN.pal, { claps: 'r:4 p:4? r:4 p:4?', big: ['dn:8! r:8', 'dn:8 r:8'] }),
    land: endSec(sevenParts(NA.B, LAND_B, HORN_B, CONCH_B, { log: RUNLOG, peal: '2:8 3:8?', low: '1:8 5:8' }), NA.B, { low: '', high: bars(LAND_B), claps: 'r:4 p:4? r:4 p:4?', big: 'dn:8! dk:4 r:4' }),
  },
  form: ['title', 'end', 'lamp'],
  loopFrom: 2,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1, form: ['names', 'namesB'], loopFrom: 0 }, { transpose: 0, tempo: 0.86, form: ['hush'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['reply', 'pal', 'land'], loopFrom: 1 }],
};

for (const tr of [c17c, c17Boss, c17End]) tr.ch = oldView(tr);
export const C17CD_LINES = { song: SONG, num: NUM_A, calm: ZERO_CALM, friends: [FR1, FR2, FR3], pal: PAL, title: TITLE_A, titleEnd: TITLE_END };
// 曲の id は 第5部 第3章の 約束の 名前（かえない）
export const C17C_MUSIC = { c17c };
export const C17D_MUSIC = { c17_boss: c17Boss, c17_end: c17End };
export const C17CD_MUSIC_IDS = [...Object.keys(C17C_MUSIC), ...Object.keys(C17D_MUSIC)];
