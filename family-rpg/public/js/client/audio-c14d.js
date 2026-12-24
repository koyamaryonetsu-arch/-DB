// 第4部 第3章 第4幕「わけあう日」の 曲（F班。第147回に 先に 作った。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part4.md の「実装メモ（第3章 第3幕・第4幕 F班 … 曲）」。すべて この ゲームの オリジナル
//
// ・c14d_letter … 招待状を 配る 道（ハ長調 120。戸を トントン。よんだ 人が ふえると 楽器が ふえる〈LETTER_LEVELS〉）
// ・c14d_deep … 谷の いちばん 下（ホ短調 → ト長調 66。1階〈だん 0〉は 暗く しずか・2階〈だん 1〉は 少しずつ 明るく）
// ・c14d_big … 大きな ほしがり戦（ホ短調 132。「わける」〈戦いの pub shareStep 1〜4。だん 4〜7〉で わけあう日の うたに かわる）
// ・c14d_party … わけあう日の 食卓（ト長調 112。だん 1 は、場面で 歌の さいごの 1行だけを 1回 歌う 形）
// ・c14d_roll … わけあう日の うたの 完全な 形（約5分。スタッフロール。おわると 2小節 休んで、1番から くり返す）
//   さいごの 1行（LAST_LINE）は、第2幕で 谷の子の 声の 高さの まま 残って いた レ5 から はじまり、いちばん 高い ソで おわる
import { C9A_TOOLS } from './audio-c9a.js';
import { C14A_LINES, shift } from './audio-c14a.js';
import { C14B_LINES, splitClaps } from './audio-c14b.js';
import { CHILD, LANDS, landBar } from './audio-c14c.js';

const { SHARP, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const SA = C14A_LINES.shareA;
const SB = C14A_LINES.shareB;
const R = (n) => Array(n).fill('r:16');

// ═════════════ 歌の さいごの 1行（ト長調。4小節）═════════════
export const LAST_LINE = ['D5:4! D5:4 E5:4 D5:4', 'E5:4 D5:4 F#5:8', 'G5:16!', 'G5:8 r:8'];
const LAST_SUNG = ['D5:4! D5:4 E5:4 D5:4', 'E5:4 D5:4 F#5:8', 'G5:16!~', 'G5:8 r:8']; // さいごの ソは 6拍 のばす（1音）
const LAST_CH = ['G', 'C D', 'G', 'G'];
// 歌詞（メインが 決めた）。8音 ＝ ふしの 音の 数
export const LAST_LYRIC = { text: 'あなたの席だよ', kana: 'あなたのせきだよ' };

// ═════════════ c14d_letter: 招待状を 配る 道（ハ長調 120）═════════════
export const LETTER_LEVELS = [0.4, 0.6, 0.8, 1]; // よんだ 人 0〜2 ／ 3〜4 ／ 5〜8 ／ 9〜12（A班が ['bgm', id, { level }] で 送る。送らなければ ぜんぶ）
const LT = {
  intro: ['C', 'G'],
  A: ['C', 'F', 'C', 'G', 'C', 'Am', 'F G', 'C'],
  B: ['F', 'C', 'Dm', 'G', 'Em', 'Am', 'Dm G', 'C'],
  C: ['C', 'F', 'Dm', 'G', 'C', 'Am', 'F G', 'C'],
};
const LETTER_A = [
  'G5:2! G5:2 r:2 E5:2 G5:4 C6:4', 'A5:4 C6:4 F6:4 E6:2 D6:2', 'E6:4 C6:4 G5:8', 'D6:4 B5:4 D6:4 G5:4',
  'G5:2! G5:2 r:2 E5:2 G5:4 C6:4', 'E6:4 C6:4 A5:4 C6:4', 'A5:4 F6:4 D6:4 B5:4', 'C6:12! r:4',
];
const LETTER_B = [
  'C6:6! A5:2 F5:4 A5:4', 'G5:4 C6:4 E6:8', 'F6:6 E6:2 D6:4 A5:4', 'B5:4 D6:4 G6:8',
  'G6:4 E6:4 B5:4 E6:4', 'C6:4 E6:4 A6:8', 'F6:4 D6:4 B5:4 D6:4', 'C6:8! G5:4 r:4',
];
const LETTER_C = shift(SB, 5); // サビ（ド〜ド）
const LETTER_A2 = [...LETTER_A.slice(0, 7), 'C6:4! G5:4 C6:4 r:4'];
const LT_DR = 'k:4! h:2 h:2 s:4 k:2 h:2';
const letterSec = (prog, mel, { bassPat = '1:4! 5:4 1:4 5:4', comps = 'r:4 x:2. r:2 r:4 x:2. r:2', hop = '0:2? 1:1? 2:1? 3:2? 2:2? 0:2? 1:1? 2:1? 3:2? 2:2?', fl, dr = LT_DR, first, last } = {}) => [
  bars(mel),
  bassLine(prog, bassPat, { lo: 36, ...S }),
  comp(prog, comps, { center: 64, ...S }),
  arp(prog, hop, { center: 71, ...S }),
  fl ? guide(prog, fl, { center: 79, ...S }) : rest(prog.length),
  drums(prog.length, dr, { first, last }),
];
const c14dLetter = {
  bpm: 120, bar: 16, reverb: 0.3, fill: 0, night: {},
  parts: [
    { i: 'soft_lead', v: 0.125, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.14, role: 'bass', minIntensity: 0 },
    { i: 'pluck', v: 0.09, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'marimba', v: 0.085, role: 'harmony', minIntensity: 0.55, pan: 0.25 },
    { i: 'flute', v: 0.06, role: 'harmony', minIntensity: 0.95, pan: 0.05 },
    { drums: true, v: 0.25, minIntensity: 0.75 },
  ],
  sections: {
    intro: letterSec(LT.intro, ['r:16', 'r:8 G4:2 A4:2 B4:2 D5:2'], { first: 'R:2! R:2 r:4 R:2! R:2 r:4', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    // 戸を トントン（2拍めは ふしが 休む）
    A: letterSec(LT.A, LETTER_A, { fl: ['r:16', 'r:8 x:8'], first: 'R:2! R:2 h:2 h:2 s:4 k:2 h:2', last: 'k:4! h:2 h:2 s:4 s:2 s:2' }),
    B: letterSec(LT.B, LETTER_B, { bassPat: '1:4! 8:4 5:4 8:4', fl: 'r:8 x:8', first: 'c:4! h:2 h:2 s:4 k:2 h:2', last: 'k:4! r:4 s:4 r:4' }),
    // 歌の サビを 口ずさみながら
    C: letterSec(LT.C, LETTER_C, { bassPat: '1:8 5:8', comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', hop: 'r:4 2:2? 3:2? r:4 3:2? 2:2?', fl: 'x:8 x:8', dr: 'k:4 sh:2? sh:2? R:4 sh:2? sh:2?', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    A2: letterSec(LT.A, LETTER_A2, { bassPat: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', fl: 'x:8 x:8', first: 'c:4! h:2 h:2 s:4 k:2 h:2', last: 'k:4! h:2 h:2 s:4 r:4' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c14d_deep: 谷の いちばん 下（ホ短調 → ト長調 66）═════════════
const DP = {
  intro: ['Em', 'Em'],
  A: ['Em', 'Em', 'Am', 'B', 'Em', 'C', 'Am', 'B'],
  B: ['G', 'D', 'G', 'C', 'Em', 'Bm', 'C', 'D'],
  C: ['G', 'D', 'G', 'C', 'Em', 'D', 'C', 'D'],
};
const DEEP_A = [
  'B5:6 G5:2 B5:4 r:4', 'r:16', 'r:8 C6:4 A5:4', 'B5:8 F#5:8',
  'B5:6 G5:2 B5:4 E6:4', 'D6:4 C6:4 G5:8', 'A5:4 C6:4 E6:4 C6:4', 'D#6:8 B5:4 r:4',
];
// 子どもの ふし（1オクターブ 上）→ 少し ひらける
const DEEP_B = [...shift(CHILD.slice(0, 3), 12), 'E6:4 D6:4 C6:8', 'B5:4 E6:4 G6:8', 'F#6:6 E6:2 D6:8', 'E6:4 G6:4 E6:4 C6:4', 'D6:8 A5:4 F#5:4'];
const DEEP_FAR = ['r:16', 'E6:4? B6:6? A#6:6?', 'A6:12? r:4', ...R(5)];
const deepSec = (prog, mel, { bassPat = '1:16?', sway, padM = '?', padC = 60, far, warm, dr, last } = {}) => [
  bars(mel),
  bassLine(prog, bassPat, { lo: 38, ...S }),
  sway ? arp(prog, sway, { center: 64, ...S }) : rest(prog.length),
  pad(prog, { center: padC, mods: padM, ...S }),
  far ? bars(far) : rest(prog.length),
  warm ? guide(prog, warm, { center: 69, ...S }) : rest(prog.length),
  dr ? drums(prog.length, dr, { last }) : rest(prog.length),
];
export const DEEP_DARK = ['intro', 'A', 'B0'];
export const DEEP_LIGHT = ['B', 'C'];
const c14dDeep = {
  bpm: 66, bar: 16, reverb: 0.56, fill: 0, night: {},
  parts: [
    { i: 'soft_lead', v: 0.182, role: 'lead' },
    { i: 'bass', v: 0.182, role: 'bass' },
    { i: 'pluck', v: 0.098, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'pad', v: 0.07, role: 'harmony', minIntensity: 0, pan: 0.2 },
    { i: 'bell', v: 0.077, role: 'harmony', minIntensity: 0, pan: 0.1 },
    { i: 'strings', v: 0.056, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.224, minIntensity: 0 },
  ],
  sections: {
    intro: deepSec(DP.intro, ['r:16', 'r:8 E5:4 F#5:4'], {}),
    A: deepSec(DP.A, DEEP_A, { far: DEEP_FAR }),
    // 1階の 終わりの ほう: 子どもの ふしが とぎれ とぎれ
    B0: deepSec(DP.B, [DEEP_B[0], 'r:16', DEEP_B[2], 'r:16', DEEP_B[4], DEEP_B[5], DEEP_B[6], DEEP_B[7]], { far: ['r:16', 'r:8 A6:8?', 'r:16', 'r:8 G6:8?', ...R(4)] }),
    // 2階: はじく 音が 光の ように
    B: deepSec(DP.B, DEEP_B, { bassPat: '1:8 5:8', sway: '0:4? 2:4? 1:4? 2:4?', padC: 62 }),
    // 歌が もどって くる
    C: deepSec(DP.C, [...SA.slice(0, 7), 'D5:4 F#5:4 A5:8'], { bassPat: '1:8 5:8', sway: '0:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2? 2:2?', padC: 62, padM: '', warm: 'r:8 x:8', dr: 'k:4? r:4 sh:4? r:4', last: 'k:4? r:4 sh:4? sh:4?' }),
  },
  form: DEEP_DARK,
  loopFrom: 1,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1, form: DEEP_LIGHT, loopFrom: 0 }],
};

// ═════════════ c14d_big: 大きな ほしがり戦（ホ短調 132 → ト長調 100）═════════════
//   intro → A（空っぽの ふし ミ・シ・シb・ラ。大きく）→ B → C（4つの 国の ふしが 1つずつ こたえる ＝ 四つの 言葉）→ D（手を のばす）
//   「わける」: 1人め s1（笛だけ・1番）→ 2人め s2（サビ・きざみが 入る）→ 3人め s3（1番・弦と 低音）→ 4人め（さいごの 人）s4（みんなで サビ）
const OH = {
  intro: ['Em', 'Em'],
  A: ['Em', 'C', 'Am', 'B', 'Em', 'C', 'Am B', 'Em'],
  B: ['Am', 'Em', 'C', 'B', 'Am', 'Em', 'F', 'B'],
  C: ['Em', 'G', 'Em', 'G', 'Em', 'G', 'Em', 'G'],
  D: ['C', 'D', 'Em', 'Em', 'C', 'D', 'B', 'B'],
  sA: ['G', 'D', 'G', 'C', 'Em', 'D', 'C', 'D'],
  sB: ['G', 'C', 'Am', 'D', 'G', 'Em', 'C D', 'G'],
};
const GRAB = 'E5:4! B5:8 A#5:2 A5:2';
const OHOSHI_A = [
  GRAB, 'G5:4 C6:4 E6:8', 'A5:4! E6:8 D#6:2 D6:2', 'D#6:8 B5:4 F#5:4',
  GRAB, 'G5:4 C6:4 G6:8', 'E6:4 C6:4 D#6:4 F#6:4', 'E6:12! r:4',
];
const OHOSHI_B = [
  'C6:4! E6:4 A6:6 G6:2', 'G6:4 E6:4 B5:8', 'C6:4 E6:4 G6:6 E6:2', 'F#6:4 D#6:4 B5:8',
  'C6:4! E6:4 A6:6 G6:2', 'G6:4 B5:4 E6:8', 'F6:4 C6:4 A5:4 C6:4', 'D#6:4 F#6:4 B5:8',
];
const OHOSHI_C = [GRAB, 'r:16', GRAB, 'r:16', GRAB, 'r:16', 'E5:4! B5:8 D6:4', 'r:16'];
const OHOSHI_D = [
  'G5:4! G6:6 E6:2 C6:4', 'A5:4 F#6:6 D6:2 A5:4', 'B5:4 G6:6 E6:2 B5:4', 'E6:4 D6:4 B5:8',
  'G5:4! G6:6 E6:2 C6:4', 'A5:4 F#6:6 D6:2 A5:4', 'D#6:4 F#6:4 A6:4 F#6:4', 'D#6:8 B5:4 r:4',
];
const OH_DR = 'k:4! h:2 k:2 s:4! k:2 tl:2';
export const OHOSHI_SONG_BPM = 100;
const ohSec = (prog, mel, { bassPat = '1:2! 8:2 1:2 r:2 5:2 8:2 1:2 r:2', brass = '1:4! r:4 5:4 r:4', padM = '', lands = false, song, comps, dr = OH_DR, first, last } = {}) => [
  bars(mel),
  bassPat ? bassLine(prog, bassPat, { lo: 38, ...S }) : rest(prog.length),
  brass ? bassLine(prog, brass, { lo: 48, ...S }) : rest(prog.length),
  padM === null ? rest(prog.length) : pad(prog, { center: 60, mods: padM, ...S }),
  comps ? comp(prog, comps, { center: 64, ...S }) : rest(prog.length),
  // 四つの 言葉（国の 楽器で 1小節ずつ）
  ...LANDS.map((k, i) => (lands ? bars(Array.from({ length: 8 }, (_, b) => (b === i * 2 + 1 ? landBar(k, 79) : 'r:16'))) : rest(prog.length))),
  song ? bars(song) : rest(prog.length),
  ...(dr ? splitClaps(drums(prog.length, dr, { first, last })) : [rest(prog.length), rest(prog.length)]),
];
const songStage = (prog, song, o) => ({ bpm: OHOSHI_SONG_BPM, ch: ohSec(prog, R(8), { bassPat: null, brass: null, padM: null, dr: null, ...o, song }) });
const c14dBig = {
  bpm: 132, bar: 16, reverb: 0.4, fill: 0, night: {},
  parts: [
    { i: 'organ', v: 0.13, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'brass', v: 0.07, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: 0.2 },
    { i: 'pluck', v: 0.07, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'pluck', v: 0.17, role: 'harmony', minIntensity: 0, pan: -0.1 },
    { i: 'marimba', v: 0.17, role: 'harmony', minIntensity: 0, pan: 0.1 },
    { i: 'musicbox', v: 0.16, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { i: 'flute', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.05 },
    // わけあう日の うた（笛）
    { i: 'flute', v: 0.13, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.27, minIntensity: 0 },
    { drums: true, v: 0.7, minIntensity: 0 },
  ],
  sections: {
    intro: ohSec(OH.intro, ['r:16', 'r:8 B4:4 D#5:4'], { bassPat: '1:16!', brass: '1:8! r:8', padM: '?', dr: 'tl:4! r:12', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    A: ohSec(OH.A, OHOSHI_A, { first: 'c:4! h:2 k:2 s:4! k:2 tl:2', last: 'k:4! s:4 tl:2 tl:2 t:2 th:2' }),
    B: ohSec(OH.B, OHOSHI_B, { bassPat: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', comps: 'x:2. r:2 r:2 x:2. r:2 x:2. r:4', first: 'c:4! h:2 k:2 s:4! k:2 tl:2', last: 'k:4! r:4 tl:4 r:4' }),
    // 四つの 言葉（ほしがりの 1小節 → 国の 1小節）
    C: ohSec(OH.C, OHOSHI_C, { bassPat: ['1:4! r:4 1:4 r:4', '1:16'], brass: ['1:4! r:4 5:4 r:4', 'r:16'], lands: true, padM: '?', dr: ['k:4! r:4 tl:4 r:4', 'k:4? r:12'], last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    D: ohSec(OH.D, OHOSHI_D, { bassPat: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', first: 'c:4! h:2 k:2 s:4! k:2 tl:2', last: 'k:4! s:4 s:2 s:2 t:2 th:2' }),
    s1: songStage(OH.sA, SA, { padM: '?' }),
    s2: songStage(OH.sB, SB, { padM: '?', comps: 'x:4? r:4 x:4? r:4', bassPat: '1:16?', dr: 'k:4? r:4 sh:4? r:4' }),
    s3: songStage(OH.sA, SA, { padM: '', comps: 'r:4 x:2. r:2 r:4 x:2. r:2', bassPat: '1:8! 5:8', brass: '1:8? 5:8?', dr: 'k:4! sh:2? sh:2? R:4 sh:2? sh:2?', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    s4: songStage(OH.sB, SB, { padM: '', comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', bassPat: '1:4! 5:4 8:4 5:4', brass: '1:8 5:8', dr: 'k:4! p:4 k:2 k:2 p:4', first: 'c:4! p:4 k:2 k:2 p:4' }),
  },
  form: ['intro', 'A', 'B', 'C', 'D'],
  loopFrom: 1,
  phases: [
    { transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1.04 }, { transpose: 0, tempo: 1.07 }, { transpose: 0, tempo: 1.1 },
    ...['s1', 's2', 's3', 's4'].map((s) => ({ transpose: 0, tempo: 1, form: [s], loopFrom: 0 })),
  ],
  pinch: { n: 'E6:2 F6:2 E6:2 B5:2 E6:2 F6:2 E6:2 B5:2', i: 'chip_arp', v: 0.03 },
};

// ═════════════ 歌の 完全な 形（約5分）と さいごの 1行 ═════════════
// パート: 笛（歌）・低音・はじく 音・弦・オルゴール・ブラス・マリンバ・太鼓・手びょうし。いちどに 鳴るのは 6つまで
const SONG_PARTS = [
  { i: 'flute', v: 0.125, role: 'lead' },
  { i: 'bass', v: 0.14, role: 'bass' },
  { i: 'pluck', v: 0.08, role: 'harmony', minIntensity: 0, pan: -0.25 },
  { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: 0.22 },
  { i: 'musicbox', v: 0.14, role: 'harmony', minIntensity: 0, pan: 0.05 },
  { i: 'brass', v: 0.075, role: 'harmony', minIntensity: 0, pan: 0.1 },
  { i: 'marimba', v: 0.085, role: 'harmony', minIntensity: 0, pan: 0.25 },
  { drums: true, v: 0.25, minIntensity: 0 },
  { drums: true, v: 0.7, minIntensity: 0 },
];
const SWAY = '0:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2? 2:2?';
const HOP = '0:2? 1:1? 2:1? 3:2? 2:2? 0:2? 1:1? 2:1? 3:2? 2:2?';
const full = (bpm, prog, { mel, bass, plk, comps, str, strC = 62, box, brs, hop, dr, first, last } = {}) => {
  const n = prog.length;
  return { bpm, ch: [
    mel ? bars(mel) : rest(n),
    bass ? bassLine(prog, bass, { lo: 38, ...S }) : rest(n),
    comps ? comp(prog, comps, { center: 64, ...S }) : plk ? arp(prog, plk, { center: 62, ...S }) : rest(n),
    str === undefined ? rest(n) : pad(prog, { center: strC, mods: str, ...S }),
    box ? (Array.isArray(box) ? bars(box) : arp(prog, box, { center: 76, ...S })) : rest(n),
    brs ? bars(brs) : rest(n),
    hop ? arp(prog, hop, { center: 71, ...S }) : rest(n),
    ...(dr ? splitClaps(drums(n, dr, { first, last })) : [rest(n), rest(n)]),
  ] };
};
// 弦の パートを、のばした 音に さしかえる
const sustain = (sec, line) => ({ ...sec, ch: sec.ch.map((x, i) => (i === 3 ? line : x)) });
const GA = ['G', 'D', 'G', 'C', 'Em', 'D', 'C', 'D'];
const GB = ['G', 'C', 'Am', 'D', 'G', 'Em', 'C D', 'G'];
const AA = ['A', 'E', 'A', 'D', 'F#m', 'E', 'D', 'E'];
const AB = ['A', 'D', 'Bm', 'E', 'A', 'F#m', 'D E', 'A'];
const EA = ['Em', 'Bm', 'Em', 'Am', 'Em', 'Bm', 'C', 'D'];
// 旅の 思い出（4つの 国 → 海の 向こう）
const TRIP_1 = [
  landBar('water', 72), landBar('bread', 74), landBar('lamp', 79), 'E6:8 B5:8',
  landBar('wind', 84), 'D6:4 F#6:4 A6:8', 'G6:4 E6:4 B5:4 E6:4', 'D6:8 A5:4 r:4',
];
const TRIP_2 = [
  'C5:4! G5:4 A5:8', 'B5:4 A5:4 G5:8', 'A5:4! E6:4 F#6:8', 'D6:12 r:4',
  'E6:6 D6:2 C6:4 G5:4', 'B5:4 D6:4 F#6:8', 'E6:4 C6:4 A5:4 C6:4', 'A5:4 F#5:4 D5:8',
];
const ANSWER = ['r:16', 'r:8 A5:2? D6:2? F#6:4?', 'r:16', 'r:8 G5:2? C6:2? E6:4?', 'r:16', 'r:8 D6:2? A5:2? F#6:4?', 'r:16', 'r:4 D5:2? E5:2? F#5:2? A5:2? D6:4?'];
const HOLD_NOTE = ['D5:12! r:4', 'r:16'];
const LINK = ['G5:4 B5:4 E6:8', 'F#6:4 D6:4 A5:8', 'B5:4 D6:4 F#6:8', 'G#6:4 E6:4 B5:4 G#5:4'];
const CODA_BOX = ['E5:4 C#5:4 E5:6 F#5:2', 'E5:12 r:4', 'F#5:8 A5:8', 'C6:8 A5:4 F#5:4'];
const CLAP = 'k:4! p:2 h:2 k:2 k:2 p:2 h:2';
const TAIKO = ['k:3! k:1 p:4 k:2 k:2 p:4', 'k:4! p:2 R:2 k:2 R:2 p:4'];
// どの 区切りで さいごの 1行を 歌うか（ト長調・イ長調・さいごは オルゴール）
export const SONG_LAST_AT = ['last', 'lastA', 'end'];
export const SONG_FORM = ['dawn', 'v1', 'c1', 'v2', 'c2', 'trip1', 'trip2', 'lonely', 'hold', 'c3', 'last', 'link', 'fv', 'fc', 'dance', 'fc2', 'lastA', 'coda', 'end', 'breath'];
const c14dRoll = {
  bpm: 92, bar: 16, reverb: 0.42, fill: 0, night: {},
  parts: SONG_PARTS,
  sections: {
    // 夜明け前（オルゴールが 子どもの ふしを ひとつ）
    dawn: full(72, ['G', 'G', 'C', 'D'], { box: ['D5:4 B4:4 D5:6 E5:2', 'D5:12 r:4', 'E5:4 D5:4 C5:8', 'D5:12 r:4'], str: '?' }),
    v1: full(84, GA, { mel: SA, box: '0:4? r:4 2:4? r:4' }),
    c1: full(88, GB, { mel: SB, bass: '1:8 5:8', plk: SWAY, str: '?' }),
    v2: full(92, GA, { mel: SA, bass: '1:8! 5:8', plk: SWAY, str: '?', box: ANSWER, dr: 'k:4? sh:2? sh:2? R:4? sh:2? sh:2?' }),
    c2: full(92, GB, { mel: SB, bass: '1:4! 5:4 8:4 5:4', plk: '0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?', str: '', strC: 64, box: 'r:4 2:2? 3:2? r:4 4:2? 3:2?', dr: 'k:4! sh:2? sh:2? R:4 sh:2? k:2?', first: 'c:4? sh:2? sh:2? R:4 sh:2? k:2?', last: 'k:4! r:4 R:2 R:2 t:2 th:2' }),
    trip1: full(100, ['C', 'D', 'G', 'Em', 'C', 'D', 'Em', 'D'], { mel: TRIP_1, bass: '1:4! 1:2 5:2 1:4 5:4', plk: SWAY, str: '?', hop: 'r:4 1:2? 2:2? r:4 3:2? 2:2?', dr: 'k:4! h:2 h:2 s:4 k:2 h:2', first: 'c:4! h:2 h:2 s:4 k:2 h:2', last: 'k:4! r:4 s:4 r:4' }),
    // 海の 向こうの ふし（ブラスが 低く ささえる）
    trip2: full(100, ['C', 'G', 'Am', 'D', 'C', 'Bm', 'Am', 'D'], { mel: TRIP_2, bass: '1:8! 5:8', plk: '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?', str: '', brs: [...R(4), guide(['C', 'Bm', 'Am', 'D'], 'x:16?', { center: 67, ...S })], dr: 'k:4! r:4 R:4? r:4', last: 'k:4? r:12' }),
    // だれも 来なかった 日々（笛 ひとり。和音が かげる）
    lonely: full(80, EA, { mel: SA, plk: ['0:4? 2:4? 1:4? 2:4?', '0:4? 2:4? r:8', '0:4? r:12', 'r:16', 'r:16', 'r:16', 'r:16', 'r:16'], str: '?' }),
    // 言いかけた 1音
    // （音は 止めない: 弦が 同じ レを とても 小さく のばし、オルゴールが 1回 こだまする ＝ こわれたと 思われない ように）
    hold: sustain(full(80, ['G', 'G'], { mel: HOLD_NOTE, box: ['r:16', 'D5:8? r:8'] }), 'D5:32!'),
    // …来た（みんなで サビ）
    c3: full(96, GB, { mel: shift(SB, 12), bass: '1:4! 5:4 8:4 5:4', comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', str: '', strC: 64, brs: SB, dr: TAIKO, first: 'c:3! k:1 p:4 k:2 k:2 p:4', last: 'k:4! p:4 R:2 R:2 t:2 th:2' }),
    // さいごの 1行（はじめて）
    last: full(88, LAST_CH, { mel: shift(LAST_SUNG, 12), bass: '1:8! 5:8', comps: 'x:4 x:4 x:4 x:4', str: '', strC: 64, brs: LAST_SUNG, box: 'r:4 2:2 3:2 r:4 4:2 3:2', dr: 'k:4! r:4 k:4 r:4', first: 'c:4! r:4 k:4 r:4', last: 'c:4! r:4 R:2 R:2 p:4' }),
    link: full(108, ['Em', 'D', 'Bm', 'E'], { mel: LINK, bass: '1:4! 5:4 1:4 5:4', comps: 'r:4 x:2. r:2 r:4 x:2. r:2', str: '?', dr: 'k:4! p:4 k:4 p:4', last: 'k:2! k:2 tl:2 tl:2 t:2 t:2 th:2 p:2' }),
    // まつり（イ長調）
    fv: full(120, AA, { mel: shift(SA, 2), bass: '1:4! 5:4 1:4 5:4', comps: 'r:4 x:2. r:2 r:4 x:2. r:2', hop: HOP, dr: CLAP, first: 'c:4! p:2 h:2 k:2 k:2 p:2 h:2', last: 'k:4! p:2 h:2 k:2 p:2 p:2 p:2' }),
    fc: full(120, AB, { mel: shift(SB, 2), bass: '1:4! 5:4 8:4 5:4', comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', hop: HOP, brs: [guide(AB, 'r:8 x:8', { center: 64, ...S })], dr: TAIKO, first: 'c:3! k:1 p:4 k:2 k:2 p:4', last: 'k:4! p:4 s:2 s:2 tl:2 th:2' }),
    dance: full(120, ['A', 'D', 'E', 'A', 'F#m', 'D', 'Bm E', 'A'], { mel: shift(C14A_LINES.festaD, 0), bass: '1:3! 8:3 5:2 1:3 8:3 5:2', comps: 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', hop: 'r:2 0:1? 1:1? 2:2? r:2 r:2 0:1? 1:1? 2:2? 3:2?', dr: 'k:3! h:3 p:2 k:3 h:1 p:2 p:2', last: 'k:4! p:2 p:2 s:2 s:2 p:2 p:2' }),
    fc2: full(120, AB, { mel: shift(SB, 14), bass: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', str: '', strC: 64, brs: shift(SB, 2), hop: HOP, dr: TAIKO, first: 'c:3! k:1 p:4 k:2 k:2 p:4', last: 'k:4! p:4 R:2 R:2 p:4' }),
    lastA: full(108, ['A', 'D E', 'A', 'A'], { mel: shift(LAST_SUNG, 14), bass: ['1:8! 5:8', '1:8! 1:8', '1:8! 5:8', '1:16!'], comps: 'x:4 x:4 x:4 x:4', str: '', strC: 64, brs: shift(LAST_SUNG, 2), box: 'r:4 2:2 3:2 r:4 4:2 3:2', dr: 'k:4! p:4 k:2 k:2 p:4', first: 'c:4! p:4 k:2 k:2 p:4', last: 'c:4! r:12' }),
    // 夜。灯りが 1つずつ 消える（イ長調 → ト長調へ）
    coda: full(76, ['A', 'F#m', 'D', 'D7'], { box: CODA_BOX, str: '?' }),
    end: full(66, [...GB.slice(4), ...LAST_CH], { box: [...SB.slice(4), ...LAST_SUNG], mel: [...R(6), 'r:8 D5:8?', 'G5:12? r:4'], str: '?', plk: [...Array(7).fill('0:4? r:4 2:4? r:4'), 'r:16', ...Array(4).fill('r:16')] }),
    breath: sustain(full(84, ['G', 'G'], {}), '[G4 D5]:32!'),
  },
  form: SONG_FORM,
  loopFrom: 1,
};
// ═════════════ c14d_party: わけあう日の 食卓（ト長調 112）═════════════
//   だん 0 … 食卓の まつり（1番 → サビ → さいごの 1行 → おどり → サビ → さいごの 1行）。歌が さいごまで そろった 形。クリアの あとの 村でも
//   だん 1 … 場面で みんなが さいごの 1行を 歌う 所: 息つぎ 1小節（レ5 を 1つ）→ さいごの 1行 4小節 → 音が ない（1回だけ）
export const PARTY_FORM = ['p1', 'p2', 'pl', 'pd', 'p2', 'pl'];
export const PARTY_LAST_FORM = ['call', 'line', 'hush'];
const c14dParty = {
  bpm: 112, bar: 16, reverb: 0.34, fill: 0, night: {},
  parts: SONG_PARTS,
  sections: {
    p1: full(112, GA, { mel: SA, bass: '1:4! 5:4 1:4 5:4', comps: 'r:4 x:2. r:2 r:4 x:2. r:2', hop: HOP, dr: CLAP, first: 'c:4! p:2 h:2 k:2 k:2 p:2 h:2', last: 'k:4! p:2 h:2 k:2 p:2 p:2 p:2' }),
    p2: full(112, GB, { mel: shift(SB, 12), bass: '1:4! 5:4 8:4 5:4', comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', str: '', strC: 64, brs: SB, hop: HOP, dr: TAIKO, first: 'c:3! k:1 p:4 k:2 k:2 p:4', last: 'k:4! p:4 R:2 R:2 t:2 th:2' }),
    pl: full(104, LAST_CH, { mel: LAST_SUNG, bass: ['1:8! 5:8', '1:8! 1:8', '1:8! 5:8', '1:8! 5:8'], comps: 'x:4 x:4 x:4 x:4', str: '', strC: 64, box: shift(LAST_SUNG, 12), dr: 'k:4! p:4 k:2 k:2 p:4', first: 'c:4! p:4 k:2 k:2 p:4', last: 'c:4! p:4 R:2 R:2 p:4' }),
    pd: full(112, ['G', 'C', 'D', 'G', 'Em', 'C', 'Am D', 'G'], { mel: shift(C14A_LINES.festaD, -2), bass: '1:3! 8:3 5:2 1:3 8:3 5:2', comps: 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', hop: 'r:2 0:1? 1:1? 2:2? r:2 r:2 0:1? 1:1? 2:2? 3:2?', dr: 'k:3! h:3 p:2 k:3 h:1 p:2 p:2', last: 'k:4! p:2 p:2 s:2 s:2 p:2 p:2' }),
    call: full(80, ['G'], { box: ['r:8 D5:8?'], str: '?' }),
    line: full(80, LAST_CH, { mel: shift(LAST_SUNG, 12), bass: ['1:8! 5:8', '1:8! 1:8', '1:16!', '1:16'], comps: ['x:8 x:8', 'x:8 x:8', 'x:16', 'r:16'], str: '', strC: 64, brs: LAST_SUNG, box: ['r:16', 'r:16', 'r:4 G5:2 B5:2 D6:2 G6:2 B6:4', 'r:16'], dr: 'k:4 r:4 k:4 r:4', last: 'c:4? r:12' }),
    hush: full(80, ['G'], {}),
  },
  form: PARTY_FORM,
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1, form: PARTY_LAST_FORM, loopFrom: 2 }],
};

for (const tr of [c14dLetter, c14dDeep, c14dBig, c14dParty, c14dRoll]) tr.ch = oldView(tr);

export const C14D_LINES = {
  letterA: LETTER_A, letterB: LETTER_B, letterC: LETTER_C, deepA: DEEP_A, deepB: DEEP_B, ohoshiA: OHOSHI_A, ohoshiB: OHOSHI_B, ohoshiC: OHOSHI_C, ohoshiD: OHOSHI_D,
  vowSong: C14B_LINES.vowSong, trip1: TRIP_1, trip2: TRIP_2,
};
// 曲の id は 第3章 第4幕の 約束の 名前（deep・big・party・roll。かえない）。letter は F班が 足した 物（招待状を 配る 道）
export const C14D_TRACKS = { c14d_letter: c14dLetter, c14d_deep: c14dDeep, c14d_big: c14dBig, c14d_party: c14dParty, c14d_roll: c14dRoll };
export const C14D_IDS = Object.keys(C14D_TRACKS);
