// 第5部「名もない大地」第1章 第1幕「大きな足あと」の 曲（第150回 F班。audio.js が 前の 曲の 上に かぶせる。書き方は docs/plan-r77-audio.md の 2）
// 曲の せつめい（キー・形・はやさ・つなぐ 所）は docs/plan-part5.md の「実装メモ（第1章 第1幕 F班 … 曲）」。曲は すべて この ゲームの オリジナル
//   第5部の 音（今までの 部と はっきり ちがう 所）:
//     楽器 … 木の 笛（wood_flute）・低い 声の コーラス（choir）・大きな 太鼓（dn）と 小さな 太鼓（dk）・手びょうし・木の 音。弦と オルゴールは つかわない
//     和音 … 7ばんめの 音が 低い 音階（レ・ミ・ファ#・ソ・ラ・シ・ド）と、5度だけの ひらいた 声
//     しるしの リズム …「ドン、ドコ、ドン」（DONDOKO）
//   「大地の ふし」（LAND5_MOTIF: レ・ソ・ラ・上の レ・ド ＝ 1歩ずつ 大きく のぼって、息を つく）: 海岸・草の 海・野営地・戦い・題
//   「相棒の ふし」（BUDDY5_MOTIF: ドー・ファ・ファ・ラ ＝ よちよち 2回）: いつも 同じ ふしで、気もちだけ かわる
//
// ・c15_land … 海岸（84。intro ドン、ドコ、ドン → A 木の 笛 ひとり → B ひらける → C 島ほどの かげ〈こわい〉→ A2 みんなの 声）
// ・c15_camp … 野営地（ト長調 92・はねる。野営地が 育つと 楽器が ふえる CAMP5_LEVELS）
// ・c15_grass … 草の 海（イ短調 126。かき分けて 進む・C は 首長の 群れが 通る）
// ・c15_shell … 貝がらの どうくつ（ホ短調 88。うずを まいて 上る ふし。上の 階ほど 太鼓が 近い）
// ・c15_hermit … 大ヤドカリ（ト短調 138。貝の 着がえで 形が かわる: 石 ／ かがみ〈ふしが さかさ〉／ きゅうくつ ／ はだか）
// ・c15_buddy … 相棒（ヘ長調。だん 0 うまれた → 元気・1 元気・2 さびしい・3 背中に 乗る・4 卵の 中）
// ・c15_title … 題の 画面（くり返さない）
// ・battle5 … 第5部の ふつうの 戦い（ニ短調 160）
import { C9A_TOOLS } from './audio-c9a.js';

const { SHARP, FLAT, bassLine, comp, arp, guide, drums, rest, bars, oldView } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };
const R = (n) => Array(n).fill('r:16');

export const LAND5_MOTIF = [0, 5, 7, 12, 10];
export const BUDDY5_MOTIF = [0, 5, 5, 9];
// ドン、ドコ、ドン（1小節）
export const DONDOKO = 'dn:4! dk:2 dk:2 dn:8!';

// 5度だけの ひらいた 声（根音と 5度。下の 根音は lo から 上）
export const drone = (prog, lo, { sp = SHARP, mods = '', len = 16 } = {}) => {
  const one = bassLine(prog, len === 16 ? '1:16' : '1:8 1:8', { lo, sp }).split(' ');
  const five = bassLine(prog, len === 16 ? '5:16' : '5:8 5:8', { lo, sp }).split(' ');
  return one.map((x, i) => `[${x.split(':')[0]} ${five[i].split(':')[0]}]:${x.split(':')[1]}${mods}`).join(' ');
};

// ═════════════ c15_land: はじまりの 海岸（レの 音階 84）═════════════
const LA = {
  intro: ['D', 'D', 'D', 'D'],
  A: ['D', 'D', 'G', 'D', 'D', 'C', 'Am', 'D'],
  B: ['G', 'D', 'C', 'G', 'G', 'D', 'Em', 'C'],
  C: ['Dm', 'C', 'Bb', 'C'],
  A2: ['D', 'D', 'G', 'D', 'D', 'C', 'Am', 'D'],
};
const LAND_A = [
  'D5:4! G5:4 A5:8', 'D6:8 C6:8', 'B5:6 A5:2 G5:4 D5:4', 'A5:12 r:4',
  'D5:4! G5:4 A5:8', 'D6:4 E6:4 C6:8', 'A5:4 C6:4 E6:4 D6:4', 'D6:12 r:4',
];
const LAND_B = [
  'D6:6! B5:2 G5:8', 'F#6:6 E6:2 D6:8', 'E6:4 G6:4 E6:4 C6:4', 'D6:12 r:4',
  'D6:6! E6:2 G6:8', 'A6:8 F#6:4 D6:4', 'G6:4 E6:4 B5:8', 'C6:4 D6:4 E6:4 G6:4',
];
// 島ほどの かげが 通る（笛は 息を ひそめる）
const LAND_C = ['r:16', 'r:8 G5:8', 'r:16', 'r:8 E5:4 G5:4'];
const LAND_A2 = [...LAND_A.slice(0, 7), 'D6:16'];
const STEPS = 'dn:8! r:8'; // 大きな 1歩
const landSec = (prog, mel, { bass = '1:16', choir, high, log, big, claps, first, last } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 38, ...S }),
  choir || rest(prog.length),
  high || rest(prog.length),
  log ? arp(prog, log, { center: 71, ...S }) : rest(prog.length),
  drums(prog.length, big || 'r:16', { first, last }),
  claps ? drums(prog.length, claps) : rest(prog.length),
];
const c15Land = {
  bpm: 84, bar: 16, reverb: 0.55, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.163, role: 'lead' },
    { i: 'bass', v: 0.12, role: 'bass' },
    // 低い 声
    { i: 'choir', v: 0.085, role: 'harmony', minIntensity: 0, pan: -0.15 },
    // 高い 声（ふしの 1オクターブ 下を いっしょに）
    { i: 'choir', v: 0.075, role: 'harmony', minIntensity: 0, pan: 0.18 },
    { i: 'marimba', v: 0.07, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { drums: true, v: 0.42, minIntensity: 0 },
    { drums: true, v: 0.5, minIntensity: 0 },
  ],
  sections: {
    // ドン、ドコ、ドン … しーん … ドン、ドコ、ドン
    intro: landSec(LA.intro, R(4), { choir: [rest(1), drone(LA.intro.slice(1), 50, { mods: '?' })].join(' '), big: [DONDOKO, 'r:16'] }),
    // 木の 笛が ひとり（声は 遠く・太鼓は 2小節に 1歩）
    A: landSec(LA.A, LAND_A, { choir: drone(LA.A, 50, { mods: '?' }), big: [STEPS, 'r:16'], last: 'r:8 dk:2? dk:2? dn:4' }),
    // ひらける（声が 前へ・木の 音が 走る）
    B: landSec(LA.B, LAND_B, { bass: '1:8! 5:8', choir: drone(LA.B, 50), high: guide(LA.B, 'x:8 x:8', { center: 62, ...S }), log: '0:2? 1:2? 2:2? 1:2? 3:2? 2:2? 1:2? 2:2?', big: 'dn:4! r:4 dk:4 r:4', claps: 'r:4 p:4 r:4 p:4', last: 'dn:4! dk:2 dk:2 dn:4 r:4' }),
    // かげが 通る（足音だけ・声が 半音 近づく）
    C: landSec(LA.C, LAND_C, { bass: '1:16!', choir: drone(LA.C, 48, { ...F, mods: '!' }), big: 'dn:8! r:8', last: 'dn:8! dk:2 dk:2 dk:2 dk:2' }),
    // みんなの 声（ふしを 声と いっしょに・ドン、ドコ、ドン）
    A2: landSec(LA.A2, LAND_A2, { bass: '1:8! 5:8', choir: drone(LA.A2, 50), high: bars(LAND_A2).replace(/([A-G]#?)(\d):/g, (_, k, o) => `${k}${o - 1}:`), log: '0:2? 1:2? 2:2? 1:2? 3:2? 2:2? 1:2? 2:2?', big: DONDOKO, claps: 'r:8 p:4 r:4', last: 'dn:4! dk:2 dk:2 dn:4! r:4' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c15_camp: 野営地（ト長調 92・はねる）═════════════
// 野営地が 育つ たびに 楽器が 1つずつ ふえる: 火が ついた 0.2（木の 笛・はじく 音）→ 相棒 0.4（＋ 低音）→ 草の 海 0.6（＋ 木の 音）→ 大ガニ 0.8（＋ 手びょうし・さらさら）→ 太鼓の 返事 1（＋ 声と 太鼓）
export const CAMP5_LEVELS = [0.2, 0.4, 0.6, 0.8, 1];
export const CAMP5_LAYERS = [['wood_flute', 'pluck'], ['bass'], ['marimba'], ['claps'], ['choir', 'drum']];
const CP = {
  intro: ['G', 'D'],
  A: ['G', 'Em', 'C', 'D', 'G', 'Em', 'C D', 'G'],
  B: ['C', 'G', 'Am', 'Em', 'C', 'G', 'Am', 'D'],
  C: ['G', 'G', 'C', 'D'],
};
const CAMP_A = [
  'G5:4! B5:2 D6:2 E6:4 D6:4', 'B5:4 G5:4 E5:8', 'G5:2! A5:2 C6:4 E6:4 D6:4', 'A5:12 r:4',
  'G5:4! B5:2 D6:2 E6:4 D6:4', 'B5:4 D6:4 G6:8', 'E6:4 C6:4 A5:4 F#5:4', 'G5:12 r:4',
];
const CAMP_B = [
  'E6:6! D6:2 C6:4 G5:4', 'D6:4 B5:4 G5:8', 'C6:4 A5:4 E5:4 A5:4', 'G5:12 r:4',
  'E6:6! D6:2 C6:4 E6:4', 'D6:4 G6:4 D6:8', 'C6:4 E6:4 A5:4 C6:4', 'D6:8 A5:8',
];
const CAMP_C = ['G5:4! C6:4 D6:8', 'G6:8 F6:8', 'E6:6 D6:2 C6:8', 'D6:12 r:4'];
const campSec = (prog, mel, { pluck = '0:4 2:2? 3:2? 1:4? 2:2? 3:2?', bass = '1:4! r:4 5:4 r:4', log = 'r:4 1:2? 2:2? r:4 3:2? 2:2?', choir = '?', big = 'dn:4 r:4 dk:4? r:4', claps = 'sh:2? sh:2? p:4 sh:2? sh:2? p:4', last } = {}) => [
  bars(mel),
  arp(prog, pluck, { center: 62, ...S }),
  bassLine(prog, bass, { lo: 38, ...S }),
  arp(prog, log, { center: 71, ...S }),
  drums(prog.length, claps),
  drone(prog, 48, { mods: choir }),
  drums(prog.length, big, { last }),
];
const c15Camp = {
  bpm: 92, bar: 16, swing: 0.16, reverb: 0.4, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.163, role: 'lead', minIntensity: 0 },
    { i: 'pluck', v: 0.12, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'bass', v: 0.14, role: 'bass', minIntensity: 0.35 },
    { i: 'marimba', v: 0.17, role: 'harmony', minIntensity: 0.55, pan: 0.25 },
    { drums: true, v: 1, minIntensity: 0.75 },
    { i: 'choir', v: 0.08, role: 'harmony', minIntensity: 0.95, pan: 0 },
    { drums: true, v: 0.34, minIntensity: 0.95 },
  ],
  sections: {
    intro: campSec(CP.intro, ['r:16', 'r:8 D5:4 F#5:4'], { last: 'dn:4 dk:2 dk:2 dn:8' }),
    A: campSec(CP.A, CAMP_A, { last: 'dn:4 dk:2 dk:2 dn:8' }),
    B: campSec(CP.B, CAMP_B, { pluck: '0:2 1:2? 2:2? 3:2? 1:2? 2:2? 3:2? 2:2?', bass: '1:4! 5:4 8:4 5:4', last: 'dn:4 dk:2 dk:2 dn:8' }),
    // 遠くの 大地を 見る（大地の ふし）
    C: campSec(CP.C, CAMP_C, { pluck: '0:4? r:4 2:4? r:4', bass: '1:16', log: 'r:8 2:4? r:4', choir: '', big: DONDOKO, claps: 'r:8 p:4? r:4' }),
    A2: campSec(CP.A, [...CAMP_A.slice(0, 7), 'G5:8 D5:4 r:4'], { bass: '1:4! 5:4 1:4 5:4', log: '0:2? 1:1? 2:1? 3:2? 2:2? r:4 3:2? 2:2?', big: 'dn:4 dk:2? dk:2? dn:4 dk:4?', last: 'dn:4 dk:2 dk:2 dn:8' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c15_grass: 草の 海（イ短調 126）═════════════
const GS = {
  intro: ['Am', 'Am'],
  A: ['Am', 'G', 'Am', 'C', 'Am', 'G', 'Em', 'Am'],
  B: ['F', 'G', 'Am', 'Am', 'F', 'G', 'C', 'Em'],
  C: ['Am', 'Am', 'Dm', 'Am', 'F', 'G', 'Am', 'Em'],
};
const GRASS_A = [
  'A5:3! C6:3 D6:2 E6:4 D6:4', 'D6:3 B5:3 G5:2 B5:8', 'C6:3! D6:3 E6:2 A6:4 G6:4', 'E6:6 D6:2 C6:8',
  'A5:3! C6:3 D6:2 E6:4 D6:4', 'D6:3 E6:3 G6:2 D6:8', 'B5:4 D6:4 E6:4 G5:4', 'A5:12! r:4',
];
const GRASS_B = [
  'A5:4! C6:4 F6:6 E6:2', 'D6:4 B5:4 G5:8', 'C6:4 E6:4 A6:6 G6:2', 'E6:12 r:4',
  'A5:4! C6:4 F6:6 G6:2', 'G6:4 D6:4 B5:8', 'C6:4 E6:4 G6:4 E6:4', 'B5:4 E6:4 B5:4 G5:4',
];
// 首長の 群れが 通る（大地の ふし。足音は 1小節に 1歩）
const GRASS_C = [
  'A5:4! D6:4 E6:8', 'A6:8 G6:8', 'F6:6 E6:2 D6:8', 'E6:12 r:4',
  'C6:8 A5:8', 'B5:8 D6:8', 'C6:4 B5:4 A5:8', 'B5:12 r:4',
];
const RUSTLE = 'sh:1 sh:1? sh:2? sh:1 sh:1? p:2 sh:1 sh:1? sh:2? sh:1 sh:1? p:2';
const grassSec = (prog, mel, { bass = '1:3! 8:3 5:2 1:3 8:3 5:2', log = '0:2 2:1? 1:1? 3:2 2:2? 0:2 2:1? 1:1? 4:2 2:2?', choir, big = 'dn:3! dk:3 dk:2 dn:3 dk:3 dk:2', air = RUSTLE, first, last } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 40, ...S }),
  arp(prog, log, { center: 69, ...S }),
  choir || rest(prog.length),
  drums(prog.length, big, { first, last }),
  drums(prog.length, air),
];
const c15Grass = {
  bpm: 126, bar: 16, reverb: 0.32, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.169, role: 'lead' },
    { i: 'bass', v: 0.14, role: 'bass' },
    { i: 'marimba', v: 0.1, role: 'harmony', minIntensity: 0, pan: 0.2 },
    { i: 'choir', v: 0.09, role: 'harmony', minIntensity: 0, pan: -0.1 },
    { drums: true, v: 0.32, minIntensity: 0 },
    { drums: true, v: 0.5, minIntensity: 0 },
  ],
  sections: {
    intro: grassSec(GS.intro, ['r:16', 'r:8 E5:3 G5:3 A5:2'], { bass: '1:16', last: 'dn:4! dk:2 dk:2 dk:2 dk:2 dk:2 dk:2' }),
    A: grassSec(GS.A, GRASS_A, { last: DONDOKO }),
    B: grassSec(GS.B, GRASS_B, { bass: '1:4! 8:4 5:4 8:4', choir: drone(GS.B, 48, { mods: '?' }), big: 'dn:4! dk:2 dk:2 dn:4 dk:4', last: 'dn:4! dk:2 dk:2 dn:4! r:4' }),
    C: grassSec(GS.C, GRASS_C, { bass: '1:16!', log: 'r:8 2:4? r:4', choir: drone(GS.C, 48), big: 'dn:16!', air: 'r:8 sh:4? r:4', last: 'dn:8! dk:2 dk:2 dk:2 dk:2' }),
    A2: grassSec(GS.A, [...GRASS_A.slice(0, 7), 'A5:4! E5:4 A5:4 r:4'], { choir: [rest(4), drone(GS.A.slice(4), 48, { mods: '?' })].join(' '), last: DONDOKO }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c15_shell: 貝がらの どうくつ（ホ短調 88）═════════════
// 大きな 巻き貝の 中を、うずを まいて 上る。声が 壁に こだまする。上の 階ほど、だれかの 太鼓が 近い
export const SHELL5_LAYERS = [
  { floor: 1, intensity: 0.4, add: ['wood_flute', 'bass', 'marimba', 'echo'] },
  { floor: 2, intensity: 0.7, add: ['drum'] },
  { floor: 3, intensity: 1, add: ['choir', 'claps'] },
];
const SL = {
  intro: ['Em', 'Em'],
  A: ['Em', 'A', 'Em', 'D', 'Em', 'C', 'D', 'Em'],
  B: ['C', 'D', 'Em', 'Bm', 'C', 'D', 'A', 'B'],
  C: ['Em', 'D', 'C', 'B'],
};
const SHELL_A = [
  'E5:2! F#5:2 G5:2 B5:2 E6:8', 'C#6:4 B5:4 A5:8', 'G5:2! A5:2 B5:2 E6:2 G6:8', 'F#6:4 E6:2 D6:2 A5:8',
  'E5:2! F#5:2 G5:2 B5:2 E6:8', 'E6:4 D6:4 C6:4 G5:4', 'A5:4 D6:4 F#6:4 D6:4', 'E6:12 r:4',
];
const SHELL_B = [
  'G6:6! E6:2 C6:8', 'F#6:6 D6:2 A5:8', 'G6:4 F#6:4 E6:4 B5:4', 'D6:4 B5:4 F#5:8',
  'E6:4 G6:4 C6:8', 'D6:4 F#6:4 A6:8', 'E6:4 C#6:4 A5:4 C#6:4', 'D#6:8 B5:8',
];
const SHELL_C = ['r:16', 'r:8 A5:4 D6:4', 'r:16', 'r:8 F#5:4 B5:4'];
// こだま（ふしを 半小節 おくれて、小さく）
const echo = (mel) => `r:8 ${bars(mel)}`.split(' ').reduce((o, t) => {
  const len = Number(/:(\d+)/.exec(t)[1]);
  const room = mel.length * 16 - o.n;
  if (room <= 0) return o;
  o.n += Math.min(len, room);
  o.out.push(`${t.split(':')[0]}:${Math.min(len, room)}?`.replace('r:', 'r:').replace(/^(r:\d+)\?$/, '$1'));
  return o;
}, { n: 0, out: [] }).out.join(' ');
const shellSec = (prog, mel, { bass = '1:8! 5:8', drip = ['r:6 3:2? r:8', 'r:12 2:4?'], choir = '?', big, claps = 'r:12 p:4?', last } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 38, ...S }),
  arp(prog, drip, { center: 76, ...S }),
  drums(prog.length, big || ['r:16', 'dn:4? dk:2? dk:2? dn:8?'], { last }),
  drone(prog, 48, { mods: choir }),
  drums(prog.length, claps),
];
const c15Shell = {
  bpm: 88, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.156, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.14, role: 'bass', minIntensity: 0 },
    { i: 'marimba', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.3 },
    { drums: true, v: 0.5, minIntensity: 0.55 },
    { i: 'choir', v: 0.08, role: 'harmony', minIntensity: 0.95, pan: -0.15 },
    { drums: true, v: 0.5, minIntensity: 0.95 },
    // こだま
    { i: 'wood_flute', v: 0.069, role: 'harmony', minIntensity: 0, pan: -0.35, send: 1.6 },
  ],
  sections: {
    intro: [...shellSec(SL.intro, ['r:16', 'r:8 B4:4 D5:4'], { bass: '1:16' }), rest(2)],
    A: [...shellSec(SL.A, SHELL_A), echo(['r:16', SHELL_A[1], 'r:16', SHELL_A[3], 'r:16', 'r:16', 'r:16', 'r:16'])],
    B: [...shellSec(SL.B, SHELL_B, { bass: '1:4! 5:4 8:4 5:4', choir: '', drip: '0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?' }), rest(8)],
    // 上から、太鼓（だれか いる）
    C: [...shellSec(SL.C, SHELL_C, { bass: '1:16?', big: [DONDOKO, 'r:16'], claps: 'r:16' }), rest(4)],
    A2: [...shellSec(SL.A, [...SHELL_A.slice(0, 7), 'E6:8! B5:4 r:4'], { drip: '0:2? 2:2? 3:2? 2:2? r:8', big: ['dn:4 r:12', 'dn:4? dk:2? dk:2? dn:8?'] }), rest(8)],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c15_hermit: 大ヤドカリ（ト短調 138）═════════════
// 重い 貝を せおって、ガチャ、ガチャ、と 横歩き。貝を 着がえると 曲の 形が かわる（戦いの pub: shell15・tight15・naked15。audio-scene.js の shellPhase）:
//   石の 貝 … intro → A → B → C（声の かけ声）→ A2 ／ かがみの 貝 … mirror（ベルで、ふしが さかさ）／ きゅうくつ … 半音 上・はやく ／ はだか … bare（あわてる。低い 音が 消える）
const HM = {
  intro: ['Gm', 'D'],
  A: ['Gm', 'Gm', 'Cm', 'D', 'Gm', 'Eb', 'Cm D', 'Gm'],
  B: ['Eb', 'F', 'Gm', 'Gm', 'Eb', 'F', 'D', 'D'],
  C: ['Gm', 'Gm', 'Cm', 'D'],
  bare: ['Gm', 'D', 'Gm', 'D'],
};
export const HERMIT5_MOTIF = [0, 0, 3, 2, 0, -5];
const HERMIT_A = [
  'G5:3! G5:1 Bb5:2 A5:2 G5:4 D5:4', 'G5:3 G5:1 Bb5:2 C6:2 D6:8', 'Eb6:3! Eb6:1 D6:2 C6:2 G5:4 C6:4', 'A5:4 D6:4 F#6:8',
  'G5:3! G5:1 Bb5:2 A5:2 G5:4 D5:4', 'G5:4 Bb5:4 Eb6:8', 'G6:4! Eb6:4 D6:4 A5:4', 'G5:12! r:4',
];
const HERMIT_B = [
  'G5:4! Bb5:4 Eb6:6 D6:2', 'C6:4 A5:4 F5:8', 'D6:4 G6:4 Bb5:8', 'A5:4 G5:4 D5:8',
  'G5:4! Bb5:4 Eb6:6 F6:2', 'F6:4 C6:4 A5:8', 'F#5:4 A5:4 D6:4 F#6:4', 'A6:6 F#6:2 D6:8',
];
// かがみに うつった ふし（上がる 所は 下がり、下がる 所は 上がる）
const HERMIT_M = [
  'D6:3! D6:1 Bb5:2 C6:2 D6:4 G6:4', 'D6:3 D6:1 Bb5:2 A5:2 G5:8', 'C6:3! C6:1 D6:2 Eb6:2 G6:4 C6:4', 'F#6:4 D6:4 A5:8',
  'D6:3! D6:1 Bb5:2 C6:2 D6:4 G6:4', 'Eb6:4 Bb5:4 G5:8', 'C6:4! Eb6:4 F#6:4 D6:4', 'D6:12! r:4',
];
// はだか（ちょこまか）
const HERMIT_N = [
  'G5:2. Bb5:2. D6:2. Bb5:2. G5:2. Bb5:2. D6:2. G6:2.', 'F#6:2. D6:2. A5:2. D6:2. F#5:2. A5:2. D6:2. A5:2.',
  'G5:2. Bb5:2. D6:2. Bb5:2. G6:2. D6:2. Bb5:2. D6:2.', 'F#6:2. r:2 F#6:2. r:2 D6:2. r:2 A5:2. r:2',
];
const CLACK = 'dn:3! R:1 dk:2 R:2 dn:4 dk:2 R:2'; // ガチャ、ガチャ
const hermitSec = (prog, { mel, mirror, bare, bass = '1:3! 1:1 5:2 1:2 1:4 5:4', stab = 'r:4 x:2. r:2 r:4 x:2. r:2', choir, big = CLACK, air, first, last } = {}) => [
  mel ? bars(mel) : rest(prog.length),
  bass ? bassLine(prog, bass, { lo: 38, ...F }) : rest(prog.length),
  stab ? comp(prog, stab, { center: 64, ...F }) : rest(prog.length),
  choir || rest(prog.length),
  mirror ? bars(mirror) : rest(prog.length),
  bare ? bars(bare) : rest(prog.length),
  drums(prog.length, big, { first, last }),
  air ? drums(prog.length, air) : rest(prog.length),
];
const c15Hermit = {
  bpm: 138, bar: 16, reverb: 0.32, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.12, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'marimba', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'choir', v: 0.095, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { i: 'bell', v: 0.19, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'wood_flute', v: 0.163, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.36, minIntensity: 0 },
    { drums: true, v: 0.55, minIntensity: 0 },
  ],
  sections: {
    intro: hermitSec(HM.intro, { mel: ['r:16', 'r:8 D5:4 F#5:4'], bass: '1:16!', stab: null, big: 'dn:4! R:2 R:2 dn:4! R:2 R:2', last: 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2' }),
    A: hermitSec(HM.A, { mel: HERMIT_A, last: DONDOKO }),
    B: hermitSec(HM.B, { mel: HERMIT_B, bass: '1:4! 8:4 5:4 8:4', choir: drone(HM.B, 48, { ...F, mods: '?' }), big: 'dn:4! dk:2 dk:2 dn:4 dk:4', air: 'r:4 p:4 r:4 p:4', last: 'dn:4! dk:2 dk:2 dn:4! r:4' }),
    // かけ声（ドン、ドコ、ドン！ ＋ 声）
    C: hermitSec(HM.C, { bass: '1:4! r:4 1:8', stab: 'r:4 x:2. x:2. r:8', choir: drone(HM.C, 48, { ...F, len: 8, mods: '!' }), big: DONDOKO, air: 'r:8 p:4! p:4' }),
    A2: hermitSec(HM.A, { mel: HERMIT_A, bass: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', air: 'r:4 p:4 r:4 p:2 p:2', last: DONDOKO }),
    mirror: hermitSec(HM.A, { mirror: HERMIT_M, stab: 'r:2 x:2.? r:2 x:2.? r:2 x:2.? r:2 x:2.?', choir: drone(HM.A, 48, { ...F, mods: '?' }), big: 'dn:4! r:4 dk:4 r:4', air: 'sh:2 sh:2? sh:2 sh:2? sh:2 sh:2? sh:2 sh:2?' }),
    bare: hermitSec(HM.bare, { bare: HERMIT_N, bass: null, stab: 'r:2 x:2.? r:2 x:2.? r:2 x:2.? r:2 x:2.?', big: 'dk:2 dk:2? dk:2 dk:2? dk:2 dk:2? dk:2 dk:2?', air: 'r:4 p:4 r:4 p:4' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  // 0・1 石の 貝（HP 半分から 1）／ 2・3 かがみの 貝 ／ 4 きゅうくつ ／ 5 はだか
  phases: [
    { transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1.05 },
    { transpose: 0, tempo: 1, form: ['mirror'], loopFrom: 0 }, { transpose: 0, tempo: 1.05, form: ['mirror'], loopFrom: 0 },
    { transpose: 1, tempo: 1.1, form: ['A2'], loopFrom: 0 }, { transpose: 0, tempo: 1.12, form: ['bare'], loopFrom: 0 },
  ],
  pinch: { n: 'G6:2 G#6:2 G6:2 D6:2 G6:2 G#6:2 G6:2 D6:2', i: 'chip_arp', v: 0.028 },
};

// ═════════════ c15_buddy: 相棒の ふし（ヘ長調）═════════════
const BD = {
  F: ['F', 'C', 'F', 'Bb', 'F', 'Gm', 'F C', 'F'],
  // さびしい: ふしは 同じ、和音だけ かげる
  D: ['Dm', 'Am', 'Dm', 'Gm', 'Dm', 'Gm', 'Am', 'Dm'],
};
export const BUDDY5 = [
  'C5:2! F5:6 F5:2 A5:6', 'G5:4 A5:2 G5:2 C5:8', 'C5:2! F5:6 A5:2 C6:6', 'Bb5:4 A5:2 G5:2 F5:8',
  'D6:6! C6:2 A5:8', 'Bb5:6 A5:2 G5:8', 'A5:4 F5:4 G5:4 E5:4', 'F5:12 r:4',
];
const buddySec = (bpm, prog, who, { bass, log, plk, choir, big, claps, last } = {}) => ({ bpm, ch: [
  who === 'flute' ? bars(BUDDY5) : rest(8),
  bass ? bassLine(prog, bass, { lo: 40, ...F }) : rest(8),
  who === 'log' ? bars(BUDDY5) : log ? arp(prog, log, { center: 71, ...F }) : rest(8),
  plk ? arp(prog, plk, { center: 62, ...F }) : rest(8),
  choir || rest(8),
  big ? drums(8, big, { last }) : rest(8),
  claps ? drums(8, claps) : rest(8),
] });
export const BUDDY5_MOODS = { born: 0, genki: 1, sabishii: 2, ride: 3, egg: 4 };
const c15Buddy = {
  bpm: 112, bar: 16, reverb: 0.42, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.163, role: 'lead' },
    { i: 'bass', v: 0.13, role: 'bass' },
    { i: 'marimba', v: 0.15, role: 'harmony', minIntensity: 0, pan: 0.1 },
    { i: 'pluck', v: 0.085, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'choir', v: 0.085, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.34, minIntensity: 0 },
    { drums: true, v: 0.5, minIntensity: 0 },
  ],
  sections: {
    // 卵の 中（木の 音が、こつん、こつん。心ぞうの 音）
    egg: buddySec(66, BD.F, 'log', { choir: drone(BD.F.map((x) => x.split(' ')[0]), 53, { ...F, mods: '?' }), big: 'dk:2? dk:2? r:12' }),
    // 元気（よちよち 歩く）
    genki: buddySec(112, BD.F, 'flute', { bass: '1:2.! r:2 5:2. r:2 1:2. r:2 5:2. r:2', log: 'r:4 2:2? 3:2? r:4 3:2? 2:2?', plk: '0:2? 2:2? 1:2? 2:2? 0:2? 2:2? 1:2? 2:2?', big: 'dn:4 dk:2? dk:2? dn:4 dk:4?', claps: 'r:4 p:4? r:4 p:4?', last: DONDOKO }),
    // さびしい（ゆっくり・和音が かげる・足音は ない）
    sabi: buddySec(70, BD.D, 'flute', { bass: '1:16?', plk: '0:4? 2:4? 1:4? 2:4?', choir: [rest(4), drone(BD.D.slice(4), 48, { ...F, mods: '?' })].join(' ') }),
    // 背中に 乗って 走る（声も いっしょに 歌う）
    ride: buddySec(126, BD.F, 'flute', { bass: '1:3! 8:3 5:2 1:3 8:3 5:2', log: '0:2? 1:1? 2:1? 3:2? 2:2? 0:2? 1:1? 2:1? 3:2? 2:2?', plk: 'r:4 1:2? 2:2? r:4 2:2? 3:2?', choir: drone(BD.F.map((x) => x.split(' ')[0]), 48, F), big: 'dn:3! dk:3 dk:2 dn:3 dk:3 dk:2', claps: 'r:4 p:4 r:4 p:4', last: DONDOKO }),
  },
  form: ['egg', 'genki'],
  loopFrom: 1,
  phases: [
    { transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1, form: ['genki'] }, { transpose: 0, tempo: 1, form: ['sabi'] }, { transpose: 0, tempo: 1, form: ['ride'] }, { transpose: 0, tempo: 1, form: ['egg'] },
  ],
};

// ═════════════ c15_title: 第5部の 題（84 → 72。くり返さない）═════════════
//   intro（ドン、ドコ、ドン … 遠くで もう 1回）→ A（大地の ふし）→ end（声が のぼって、さいごは レ と ドン）
const TT = { intro: ['D', 'D'], A: ['D', 'D', 'G', 'C'], end: ['Bb', 'C', 'D', 'D'] };
const TITLE5_A = ['D5:4! G5:4 A5:8', 'D6:8 C6:8', 'B5:4 D6:4 G6:8', 'E6:8 C6:4 D6:4'];
const TITLE5_END = ['F6:8! D6:4 F6:4', 'G6:8 E6:4 G6:4', 'A6:16!', 'D6:12 r:4'];
export const TITLE5_BPM = { intro: 84, A: 84, end: 72 };
const c15Title = {
  bpm: 84, bar: 16, once: true, reverb: 0.55, night: {},
  parts: [
    { i: 'wood_flute', v: 0.15, role: 'lead' },
    { i: 'bass', v: 0.13, role: 'bass' },
    { i: 'choir', v: 0.09, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { i: 'choir', v: 0.08, role: 'harmony', minIntensity: 0, pan: 0.15 },
    { i: 'brass', v: 0.05, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.44, minIntensity: 0 },
  ],
  sections: {
    intro: { bpm: TITLE5_BPM.intro, ch: ['r:16 r:16', bassLine(TT.intro, ['r:16', '1:16?'], { lo: 38, ...S }), `r:16 ${drone(['D'], 50, { mods: '?' })}`, rest(2), rest(2), `${DONDOKO} dn:4? dk:2? dk:2? dn:8?`] },
    A: { bpm: TITLE5_BPM.A, ch: [bars(TITLE5_A), bassLine(TT.A, '1:8! 5:8', { lo: 38, ...S }), drone(TT.A, 50), guide(TT.A, 'x:16?', { center: 64, ...S }), rest(4), drums(4, 'dn:8! dk:4 r:4', { last: 'dn:4! dk:2 dk:2 dn:4 dk:2 dk:2' })] },
    end: { bpm: TITLE5_BPM.end, ch: [bars(TITLE5_END), bassLine(TT.end, ['1:8! 5:8', '1:8! 5:8', '1:16!', '1:16'], { lo: 38, ...F }), drone(TT.end, 48, F), guide(TT.end, 'x:16', { center: 64, ...F }), guide(TT.end, ['x:16', 'x:16', 'x:16', 'x:16?'], { center: 69, ...F }), `dn:8! dn:8 dn:8! dk:2 dk:2 dk:2 dk:2 dn:16! ${DONDOKO}`] },
  },
  form: ['intro', 'A', 'end'],
};

// ═════════════ battle5: 第5部の ふつうの 戦い（ニ短調 160）═════════════
const BT = {
  intro: ['Dm', 'A'],
  A: ['Dm', 'Dm', 'C', 'Dm', 'Bb', 'C', 'Dm', 'A'],
  B: ['D', 'D', 'G', 'D', 'C', 'G', 'Dm', 'A'],
  C: ['Dm', 'Dm', 'Dm', 'A'],
};
const BATTLE5_A = [
  'D5:3! F5:3 G5:2 A5:4 D6:4', 'C6:3 A5:3 G5:2 A5:8', 'G5:3! A5:3 C6:2 E6:4 D6:4', 'A5:4 F5:4 D5:8',
  'F5:3! G5:3 A5:2 D6:8', 'E6:3 D6:3 C6:2 G5:8', 'A5:4 D6:4 F6:4 E6:2 D6:2', 'E6:4 C#6:4 A5:8',
];
// 大地の ふし
const BATTLE5_B = [
  'D5:4! G5:4 A5:8', 'D6:8 C6:8', 'B5:4 D6:4 G6:8', 'F#6:4 E6:4 D6:8',
  'E6:4! C6:4 G5:4 C6:4', 'D6:4 B5:4 G5:8', 'F6:4 E6:4 D6:4 A5:4', 'C#6:4 E6:4 A5:8',
];
const BATTLE5_C = ['D6:2! D6:2 r:12', 'r:16', 'C6:2! C6:2 r:4 D6:8', 'r:8 A5:2 C#6:2 E6:2 C#6:2'];
const battleSec = (prog, mel, { bass = '1:3! 8:3 5:2 1:3 8:3 5:2', log = '0:2 1:1? 2:1? 3:2 2:2? 0:2 1:1? 2:1? 3:2 2:2?', choir, big = 'dn:3! dk:3 dk:2 dn:3 dk:3 dk:2', air = 'sh:2? sh:2? p:4 sh:2? sh:2? p:4', first, last } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 38, ...S }),
  arp(prog, log, { center: 69, ...S }),
  choir || rest(prog.length),
  drums(prog.length, big, { first, last }),
  drums(prog.length, air),
];
const battle5 = {
  bpm: 160, bar: 16, reverb: 0.22, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.155, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'marimba', v: 0.09, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'choir', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { drums: true, v: 0.36, minIntensity: 0 },
    { drums: true, v: 0.55, minIntensity: 0 },
  ],
  sections: {
    intro: battleSec(BT.intro, ['r:16', 'r:8 A5:2 C#6:2 E6:2 C#6:2'], { bass: '1:4! r:4 1:8!', log: 'r:16', big: DONDOKO, air: 'r:8 p:4! r:4' }),
    A: battleSec(BT.A, BATTLE5_A, { last: 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2' }),
    B: battleSec(BT.B, BATTLE5_B, { bass: '1:4! 8:4 5:4 8:4', choir: drone(BT.B, 48), big: 'dn:4! dk:2 dk:2 dn:4 dk:2 dk:2', last: 'dn:4! dk:2 dk:2 dn:4! r:4' }),
    // かけ合い（ドン、ドコ、ドン！ オー！）
    C: battleSec(BT.C, BATTLE5_C, { bass: '1:4! r:4 1:8!', log: 'r:16', choir: 'r:8 [D3 A3]:8! r:8 [D3 A3]:8! r:16 [A3 E4]:16', big: DONDOKO, air: 'r:8 p:4! p:4' }),
    A2: battleSec(BT.A, [...BATTLE5_A.slice(0, 7), 'E6:4 C#6:4 A5:4 r:4'], { bass: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', choir: drone(BT.A, 48, { mods: '?' }), last: 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

for (const tr of [c15Land, c15Camp, c15Grass, c15Shell, c15Hermit, c15Buddy, c15Title, battle5]) tr.ch = oldView(tr);

export const C15A_LINES = {
  landA: LAND_A, landB: LAND_B, campA: CAMP_A, campC: CAMP_C, grassA: GRASS_A, grassC: GRASS_C, shellA: SHELL_A, hermitA: HERMIT_A, hermitM: HERMIT_M,
  titleA: TITLE5_A, battleA: BATTLE5_A, battleB: BATTLE5_B,
};
// 曲の id は 第5部 第1章 第1幕の 約束の 名前（かえない）。battle5 は audio-scene.js の PART5_BATTLE
export const C15A_MUSIC = {
  c15_title: c15Title, c15_land: c15Land, c15_camp: c15Camp, c15_grass: c15Grass, c15_shell: c15Shell, c15_hermit: c15Hermit, c15_buddy: c15Buddy, battle5,
};
export const C15A_MUSIC_IDS = Object.keys(C15A_MUSIC);
