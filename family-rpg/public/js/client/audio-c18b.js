// 第6部 第1章 第2幕の 曲（audio.js が 前の 曲の 上に かぶせる。すべて この ゲームの オリジナル）※ ネタバレ注意（docs/part6/plan-c18b.md）
// 曲の せつめいは docs/part6/music-c18b.md。音の 決まりは 第1幕（audio-c18a.js）と 同じ
//   しるし「帰って 来ない ふし」（AWAY6_MOTIF ＝ 題の 曲 c18_title の 出だし）は、どの 曲にも 1か所だけ
//   元の 音へ 帰るのは c18b_call の 1回だけ（しるしを さいごの 音から 逆に たどって、元の 音に 着く）
//
// ・c18b_rope … 宙づりの 船（ロ短調 8分の6 72）。低い 弦を はじく。きしみが 拍（1小節に 2つ。右と 左）
// ・c18b_kuga … 家（ヘ 72）。ピアノ 1本。区切りごとに おそく なって、止まる 前に また 歩き出す。「ラ」が 1つも 出て 来ない（台本の、鳴らない かぎ盤 ＝ 長調か 短調かも 分からない）
// ・c18b_call … 8秒だけ（60。くり返さない）。長い 音が 下がって 来て、4.5秒で レに 着く。着いた 所で、呼ぶ 鐘（レ）が 1つ
// ・c18b_bottle … 山（嬰ヘ短調 60）。ガラスの 音 ＋ 上るほど 別々の ふしが 重なる（BOTTLE6_LEVELS）
// ・c18b_boss … 声を 集める 物（ハ短調 132）。びんに 入った 声（atk・heal・def）の ふしが 1つずつ 重なる（tag）。だん 0 戦い ／ 1 響き合い ／ 2 終わった あと
// ・c18b_shelf … たな（ニ 60）。44の ふしの 切れ端。だん 0 切れ端だけ ／ 1 休み（合図が 来るまで 何も 鳴らない）／ 2 44の あとに 17拍の 休み（場面の あと。自動）
import { C9A_TOOLS } from './audio-c9a.js';

const { SHARP, FLAT, bassLine, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const F = { sp: FLAT };
const R = 'r:16';
const each = (n, map, blank = R) => Array.from({ length: n }, (_, i) => map[i] || blank); // 決めた 小節だけ 書く（0 から）

// ═════════════ c18b_rope: 宙づりの 船（ロ短調 8分の6 72）═════════════
const R12 = 'r:12';
const B12 = { bar: 12 };
const RP = {
  A: ['Bm', 'Bm', 'G', 'A', 'Bm', 'F#m', 'G', 'Em'],
  B: ['D', 'A', 'Em', 'Bm', 'G', 'D', 'Em', 'F#m'],
  C: ['Bm', 'A', 'G', 'D', 'Em', 'Bm', 'G', 'F#m'],
};
const ROPE_A = ['F#4:4! B4:2 A4:4 F#4:2', 'D4:6 r:6', 'G4:4 B4:2 D5:4 B4:2', 'C#5:6 r:6', 'D5:4! F#5:2 E5:4 D5:2', 'C#5:6 A4:6', 'B4:4 D5:2 G4:4 B4:2', 'E4:6 G4:4 r:2'];
const ROPE_CELLO = ['A3:6 D4:6', 'E4:9 C#4:3', 'B3:6 E4:6', 'F#4:12', 'D4:6 G4:6', 'F#4:9 A4:3', 'G4:6 E4:6', 'C#4:12'];
// しるし（1か所だけ）
const ROPE_C = ['B3:4 F#4:2 E4:3 F#4:3', 'A4:4 C#5:8', R12, R12, 'G4:6 B4:6', 'D5:12', 'B4:6 G4:6', 'A4:6 C#5:6'];
const ROPE_LOW = '1:4! 5:2. 8:4 5:2.?'; // 低い 弦を はじく
const SWAY = [['B1:3 r:9', 'E2:3? r:9'], ['r:6 D2:4 r:2', 'r:6 F#2:3? r:3']]; // きしみ（左・右）
const sway = (n, k) => bars(Array.from({ length: n }, (_, i) => SWAY[k][i % 2]));
const ropeSec = (prog, { mel, sing, low = ROPE_LOW, inner, piano = {} }) => {
  const n = prog.length;
  return [
    mel ? bars(mel) : arp(prog, 'r:2 0:2.? 2:2.? r:2 1:2.? 2:2.?', { center: 66, ...S, ...B12 }),
    sing ? bars(sing) : rest(n, 12),
    bassLine(prog, low, { lo: 40, ...S, ...B12 }),
    inner ? pad(prog, { center: 62, ...S, ...B12, mods: '?' }) : rest(n, 12),
    bars(each(n, piano, R12)),
    sway(n, 0), sway(n, 1),
    drums(n, ['tl:12?', R12, R12, R12]),
  ];
};
const c18bRope = {
  bpm: 72, bar: 12, reverb: 0.5, fill: 0, night: {},
  parts: [
    { i: 'pizz', v: 0.19, role: 'lead', minIntensity: 0, pan: 0.08 },
    { i: 'cello', v: 0.13, role: 'harmony', minIntensity: 0, pan: -0.12 },
    { i: 'pizz', v: 0.16, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'strings', v: 0.035, role: 'harmony', minIntensity: 0, pan: 0.3 },
    { i: 'piano', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.32, send: 1.5 },
    { i: 'creak', v: 0.06, role: 'harmony', minIntensity: 0, pan: -0.45 },
    { i: 'creak', v: 0.05, role: 'harmony', minIntensity: 0, pan: 0.45 },
    { drums: true, v: 0.3, minIntensity: 0 },
  ],
  sections: {
    A: ropeSec(RP.A, { mel: ROPE_A, piano: { 1: 'r:6 F#5:6?', 3: 'r:6 E5:6?' } }),
    B: ropeSec(RP.B, { sing: ROPE_CELLO, inner: 1 }),
    A2: ropeSec(RP.A, { mel: ROPE_A, inner: 1, piano: { 1: 'r:6 F#5:3? D5:3?', 3: 'r:6 A5:6?', 5: 'r:9 F#5:3?' } }),
    C: ropeSec(RP.C, { sing: ROPE_C, inner: 1, piano: { 2: 'r:4 D5:2? G5:6?', 3: 'r:4 F#5:2? A5:6?' } }),
  },
  form: ['A', 'B', 'A2', 'C'],
  loopFrom: 0,
};

// ═════════════ c18b_kuga: 家（ヘ 72。ピアノ 1本）═════════════
// 1つの 区切り ＝ 2小節（72）→ 1小節（おそく）→ 1小節（もっと おそく。左手が 1つ 残って、つぎへ わたす）。[右手, 左手, 中の 声]。「ラ」は 書かない
const KUGA = {
  A1: [72, 'C5:4 D5:2 F5:2 G5:4 F5:4', 'D5:6 C5:2 Bb4:8', 'F2:4 C3:4 G3:4 C3:4 Bb2:4 F3:4 D3:4 F3:4'],
  A2: [64, 'C5:4 E5:4 G5:8', 'C3:4 G3:4 E3:4 G3:4'],
  A3: [54, 'D5:8? r:8', 'Bb2:4 F3:4? r:4 C3:4?'],
  B1: [72, 'Bb4:4 D5:4 G5:6 F5:2', 'Eb5:6 D5:2 C5:8', 'G2:4 D3:4 Bb3:4 D3:4 C3:4 G3:4 Eb3:4 G3:4'],
  B2: [63, 'D5:4 F5:4 Bb5:8', 'Bb2:4 F3:4 D3:4 F3:4'],
  B3: [50, 'G5:8? r:4 E5:4?', 'C3:4 G3:4? r:4 G2:4?'],
  // しるし（1か所だけ）
  C1: [72, 'F4:6 C5:2 Bb4:4 C5:4', 'Eb5:4 G5:12', 'F2:4 C3:4 F3:4 C3:4 Eb2:4 Bb2:4 G3:4 Bb2:4'],
  C2: [60, 'F5:4 D5:4 Bb4:8', 'Bb2:4 F3:4 G2:4 D3:4'],
  C3: [46, 'C5:8? r:8', 'C3:8? r:4 G2:4?'],
  D1: [72, 'G5:2 F5:2 D5:4 F5:4 C5:4', 'Bb4:4 Eb5:4 G5:8', 'Bb2:4 F3:4 Bb3:4 F3:4 Eb3:4 Bb3:4 G3:4 Bb3:4'],
  D2: [62, 'F5:6 D5:2 C5:8', 'G2:4 D3:4 Bb3:4 D3:4'],
  D3: [44, 'G4:8? r:8', 'C3:4? G3:4? r:4 C3:4?'],
};
const KUGA_INNER = { A1: 'r:8 C4:8? r:8 F4:8?', B1: `${R} r:8 G4:8?`, B2: 'r:8 F4:8?', C1: `${R} r:8 Bb4:8?`, D1: 'r:8 D4:8? r:8 Bb4:8?' };
const c18bKuga = {
  bpm: 72, bar: 16, reverb: 0.4, fill: 0, night: {},
  parts: [
    { i: 'piano', v: 0.2, role: 'lead', minIntensity: 0, pan: 0.08, send: 1.2 },
    { i: 'piano', v: 0.12, role: 'bass', minIntensity: 0, pan: -0.08 },
    { i: 'piano', v: 0.075, role: 'harmony', minIntensity: 0, pan: 0 },
  ],
  sections: Object.fromEntries(Object.entries(KUGA).map(([k, [bpm, ...l]]) => [k, { bpm, ch: [bars(l.slice(0, -1)), l.at(-1), KUGA_INNER[k] || rest(l.length - 1)] }])),
  form: ['A', 'B', 'A', 'D', 'C', 'D'].flatMap((k) => [1, 2, 3].map((n) => `${k}${n}`)),
  loopFrom: 0,
};

// ═════════════ c18b_call: 着く（60。8秒。くり返さない）═════════════
// しるしを 逆に: 上の ミ → ド → ラ → ソ → ラ → レ。3ばんめの 音（ファ・ファ#）は どこにも ない
export const CALL6 = 'E5:6 C5:4 A4:3 G4:2 A4:3 D4:14';
const c18bCall = {
  bpm: 60, bar: 16, reverb: 0.6, fill: 0, night: {}, once: true,
  parts: [
    { i: 'cello', v: 0.17, role: 'lead', minIntensity: 0, pan: 0 },
    { i: 'strings', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'cello', v: 0.08, role: 'bass', minIntensity: 0, pan: 0.05 },
    { i: 'piano', v: 0.13, role: 'harmony', minIntensity: 0, pan: 0.2, send: 1.4 },
    { i: 'toll', v: 0.18, role: 'harmony', minIntensity: 0, pan: -0.25, send: 1.8 },
  ],
  sections: { A: [CALL6, '[C4 G4]:10? [D4 G4]:8? [D3 A3]:14?', 'C3:10? G2:8? D2:14', 'r:18 [D3 A3]:14?', 'r:18 D4:14?'] },
  form: ['A'],
};

// ═════════════ c18b_bottle: 山（嬰ヘ短調 60）═════════════
// 1 ガラスと 低い 弦 ／ 2 ＋ チェロの ふしと ピアノ ／ 3 ＋ 弦の ふしと 高い ガラス。それぞれ 自分だけの ふし
export const BOTTLE6_LEVELS = [0.4, 0.7, 1];
export const BOTTLE6_LAYERS = [['glass', 'cello'], ['cello', 'piano'], ['strings', 'glass']];
const BO = {
  A: ['F#m', 'E', 'D', 'A', 'Bm', 'F#m', 'D', 'E'],
  B: ['D', 'E', 'C#m', 'F#m', 'Bm', 'A', 'D', 'E'],
};
const GLASS_A = ['C#6:6 A5:2 G#5:8', 'r:8 B5:4 G#5:4', 'A5:12 E5:4', 'r:8 E6:8', 'D6:6 B5:2 C#6:8', 'r:8 C#6:4 A5:4', 'F#5:8 A5:8', 'B5:12 r:4'];
const GLASS_B = ['r:4 F#5:4 A5:4 D6:4', 'E6:12 B5:4', 'r:4 G#5:4 C#6:4 E6:4', 'C#6:12 A5:4', 'r:4 B5:4 D6:4 F#6:4', 'E6:12 C#6:4', 'D6:8 A5:8', 'G#5:8 B5:8'];
// しるし（はじめの 2小節。1か所だけ）
const BOTTLE_CELLO_A = ['F#3:6 C#4:2 B3:4 C#4:4', 'E4:4 G#4:12', 'F#4:8 D4:8', 'E4:12 C#4:4', 'D4:8 F#4:8', 'C#4:12 r:4', 'A3:8 D4:8', 'E4:8 G#4:8'];
const BOTTLE_CELLO_B = ['A3:8 D4:4 F#4:4', 'G#4:12 E4:4', 'G#3:8 C#4:8', 'A3:4 C#4:4 A4:8', 'F#4:12 D4:4', 'E4:8 C#4:8', 'F#4:8 A4:8', 'G#4:16'];
const BOTTLE_STR_A = ['r:4 A4:4 C#5:8', 'B4:8 E5:8', 'D5:12 F#5:4', 'E5:16', 'r:4 D5:4 F#5:8', 'A5:12 F#5:4', 'D5:8 F#5:8', 'E5:16'];
const BOTTLE_STR_B = ['F#5:12 A5:4', 'G#5:16', 'E5:12 G#5:4', 'A5:16', 'D5:8 F#5:8', 'E5:16', 'A5:8 F#5:8', 'B5:8 G#5:8'];
const bottleSec = (prog, glass, cello, str, talk) => [
  bars(glass), bassLine(prog, '1:16?', { lo: 38, ...S }), bars(cello),
  arp(prog, talk, { center: 66, ...S }), bars(str), arp(prog, ['r:6 1:2? r:8', 'r:10 2:2? 1:4?'], { center: 86, ...S }),
];
const c18bBottle = {
  bpm: 60, bar: 16, reverb: 0.62, fill: 0, night: {},
  parts: [
    { i: 'glass', v: 0.17, role: 'lead', minIntensity: 0, pan: 0.1, send: 1.4 },
    { i: 'cello', v: 0.07, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'cello', v: 0.12, role: 'harmony', minIntensity: 0.55, pan: -0.2 },
    { i: 'piano', v: 0.085, role: 'harmony', minIntensity: 0.55, pan: 0.32, send: 1.3 },
    { i: 'strings', v: 0.075, role: 'harmony', minIntensity: 0.95, pan: 0.18 },
    { i: 'glass', v: 0.05, role: 'harmony', minIntensity: 0.95, pan: -0.4, send: 1.6 },
  ],
  sections: {
    // ピアノは、だれかが 読み上げて いる ような、短い 言葉
    A: bottleSec(BO.A, GLASS_A, BOTTLE_CELLO_A, BOTTLE_STR_A, ['r:10 0:2? 1:2? 1:2?', 'r:2 2:2? 1:2? 0:6? r:4']),
    B: bottleSec(BO.B, GLASS_B, BOTTLE_CELLO_B, BOTTLE_STR_B, ['0:2? 1:2? r:12', 'r:8 2:2? 2:2? 1:4?']),
  },
  form: ['A', 'B'],
  loopFrom: 0,
};

// ═════════════ c18b_boss: 声を 集める 物（ハ短調 132）═════════════
export const KOE6_PHASES = { fight: 0, chord: 1, after: 2 };
export const KOE6_TAGS = ['atk', 'heal', 'def']; // 戦いの jars18 の 名前と 同じ
const KO = {
  A: ['Cm', 'Cm', 'Ab', 'Bb', 'Cm', 'Eb', 'Fm', 'G'],
  B: ['Ab', 'Bb', 'Gm', 'Cm', 'Fm', 'Ab', 'G', 'G'],
  C: ['Cm', 'Bb', 'Ab', 'G'],
  chord: ['Eb', 'Bb', 'Cm', 'Ab', 'Eb', 'Bb', 'Fm', 'G'],
  after: ['Ab', 'Bb', 'Fm', 'G'],
};
const KOE_A = ['C5:3! Eb5:3 G5:6 F5:4', 'Eb5:4 C5:4 G5:8', 'C5:3! Eb5:3 Ab5:6 G5:4', 'F5:4 D5:4 Bb4:8', 'G5:3! C6:3 Eb6:6 C6:4', 'Bb5:8 G5:8', 'Ab5:4 C6:4 F5:8', 'G5:4 B5:4 D6:8'];
const KOE_B = ['Eb5:6! C5:2 Ab5:8', 'F5:6 D5:2 Bb5:8', 'G5:6! D5:2 Bb5:4 G5:4', 'Eb5:12 G5:4', 'Ab5:6! F5:2 C6:8', 'Eb6:6 C6:2 Ab5:8', 'B5:4! D6:4 G5:8', 'F5:4 G5:4 B5:4 r:4'];
// しるし（1か所だけ。チェロが ひとりで 読む）
const KOE_LOW = ['C4:6! G4:2 F4:4 G4:4', 'Bb4:4 D5:12', 'r:8 Eb4:4 Ab4:4', 'G4:4 B4:8 r:4'];
const KOE_CHORD = ['G5:8! Bb5:8', 'F5:12 Bb5:4', 'Eb5:8 G5:8', 'C6:16', 'Bb5:8! G5:8', 'F5:8 D6:8', 'C6:12 Ab5:4', 'B5:12 r:4'];
const koeSec = (prog, mel, { low, bass = '1:2! 1:2. r:2 5:2 1:2. 8:2 r:2 5:2.', clink = '0:2 r:2 2:2? 1:2? r:2 2:2? 1:2? r:2', big, last, atk = 'x:3! x:3 x:2 x:4 x:4', heal = 'x:12? x:4?', def = '0:4. r:2 1:2.? 2:4. r:4' } = {}) => {
  const n = prog.length;
  return [
    mel ? bars(mel) : rest(n), bassLine(prog, bass, { lo: 36, ...F }), low ? bars(low) : rest(n), arp(prog, clink, { center: 84, ...F }),
    atk ? guide(prog, atk, { center: 53, ...F }) : rest(n), heal ? guide(prog, heal, { center: 86, ...F }) : rest(n), def ? arp(prog, def, { center: 62, ...F }) : rest(n),
    big ? drums(n, big, { last }) : rest(n),
  ];
};
const KOE_BEAT = ['k:4! R:2 tl:2 s:4 tl:2 k:2', 'k:4 tl:4 s:4! R:2 R:2'];
const c18bBoss = {
  bpm: 132, bar: 16, reverb: 0.36, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.19, role: 'lead', pan: 0.05 },
    { i: 'cello', v: 0.13, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'cello', v: 0.15, role: 'harmony', minIntensity: 0, pan: -0.1 },
    { i: 'glass', v: 0.055, role: 'harmony', minIntensity: 0, pan: 0.35 },
    { i: 'cello', v: 0.09, role: 'harmony', minIntensity: 0, pan: -0.32, tag: 'atk' },
    { i: 'strings', v: 0.055, role: 'harmony', minIntensity: 0, pan: 0.25, tag: 'heal' },
    { i: 'piano', v: 0.11, role: 'harmony', minIntensity: 0, pan: -0.2, tag: 'def' },
    { drums: true, v: 0.42, minIntensity: 0 },
  ],
  sections: {
    A: koeSec(KO.A, KOE_A, { big: KOE_BEAT, last: 'k:4! tl:2 tl:2 t:2 t:2 s:2 s:2' }),
    B: koeSec(KO.B, KOE_B, { big: KOE_BEAT, last: 'k:4! tl:4 t:2 t:2 th:2 th:2' }),
    C: koeSec(KO.C, null, { low: KOE_LOW, bass: '1:16', atk: null, big: ['k:8? R:4? R:4?'], last: 'k:4! tl:2 tl:2 t:2 t:2 s:2 s:2' }),
    // 響き合い: 三つの 声が いっしょに 長く のびる。きざみが 消える
    chord: koeSec(KO.chord, KOE_CHORD, { bass: '1:12 5:4', clink: '0:2 1:2 2:2 1:2 3:2 2:2 1:2 2:2', atk: 'x:8 x:8', heal: 'x:16', def: '0:4 1:4 2:4 1:4', big: ['k:8! sh:4 sh:4', 'k:8 sh:4 sh:4'] }),
    after: koeSec(KO.after, null, { low: ['Eb4:12? C4:4?', 'D4:12? r:4', 'C4:8? Ab4:8?', 'D4:12? r:4'], bass: '1:16?', clink: 'r:4 0:4? r:4 2:4?', atk: null, heal: null, def: 'r:8 1:8?' }),
  },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 0.86, form: ['chord'], loopFrom: 0 }, { transpose: 0, tempo: 0.5, form: ['after'], loopFrom: 0 }],
};

// ═════════════ c18b_shelf: たな（ニ 60）═════════════
// 1つの 切れ端 ＝ 2拍。p ピアノ・c チェロ・s 弦・g ガラス（びんごとに 書いた 人が ちがう）。おなじ 物は 1つも ない。下の のばしは 4つごと
//   bar 4（1拍）… 合図（だん 1）が 来たら、次の 1拍（1秒 いない）で 止まる。鳴って いる 音は 切らずに 消える
export const SHELF6_PHASES = { pieces: 0, blank: 1, whole: 2 };
export const SHELF6_REST = 17; // 休みの 拍（帳面の 丸の 無い 行）
const SHELF = [
  ['[D3 A3]', 'p A4:2 C5:4 r:2', 'g E6:3 A5:5', 'c A3:3 C4:1 D4:2 E4:2', 'p C5:2 A4:2 G4:4'],
  ['[C3 G3]', 's G5:4 E5:4', 'p E5:1 D5:1 C5:2 G4:4', 'g G5:2 C6:2 E6:4', 'c E4:4 D4:2 C4:2'],
  ['[A2 E3]', 'p C5:2 E5:2 A5:4', 's B4:3 C5:1 E5:4', 'c A3:2 B3:2 C4:4', 'g A5:6 E6:2'],
  ['[G2 D3]', 'p B4:2 D5:1 E5:1 G5:4', 'c D4:2 G4:4 r:2', 's D5:4 B4:4', 'g B5:2 D6:2 G5:4'],
  ['[F2 C3]', 'p A4:1 C5:1 F5:6', 's A4:4 C5:2 A4:2', 'g C6:3 D6:1 C6:4', 'c F3:2 A3:2 C4:4'],
  ['[C3 G3]', 'p G4:2 E5:6', 'c G3:3 E4:5', 'g E6:1 D6:1 C6:2 r:4', 's C5:2 D5:2 G5:4'],
  // しるし（25ばんめ。1か所だけ）
  ['[D3 A3]', 'c D4:2 A4:1 G4:1 A4:1 C5:1 E5:2', 'p F5:2 E5:2 C5:4', 'g A5:2 r:2 A5:4', 's A4:2 B4:2 C5:4'],
  ['[E3 B3]', 'p B4:2 E5:2 G5:4', 'c G3:4 B3:4', 'g B5:4 G5:4', 's E5:3 D5:1 B4:4'],
  ['[G2 D3]', 'p G5:1 D5:1 B4:6', 'g D6:6 B5:2', 'c B3:2 D4:2 E4:4', 's G4:4 A4:4'],
  ['[A2 E3]', 'p E5:3 C5:3 A4:2', 'c C4:4 B3:2 A3:2', 'g E6:4 C6:4', 's C5:4 E5:4'],
  ['[C3 G3]', 'p D5:2 E5:1 G5:1 E5:4', 'c E4:2 G4:6', 'g G5:8', 'p D5:2? G4:6?'],
];
export const SHELF6_PIECES = SHELF.flatMap(([, ...l]) => l); // 44
const shelfVoice = (k) => SHELF6_PIECES.map((x) => (x[0] === k ? x.slice(2) : 'r:8')).join(' ');
const c18bShelf = {
  bpm: 60, bar: 4, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'piano', v: 0.17, role: 'lead', minIntensity: 0, pan: 0.15, send: 1.3 },
    { i: 'cello', v: 0.12, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'strings', v: 0.09, role: 'harmony', minIntensity: 0, pan: 0.35 },
    { i: 'glass', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.4, send: 1.5 },
    { i: 'strings', v: 0.022, role: 'harmony', minIntensity: 0, pan: 0 },
  ],
  sections: {
    pieces: [...['p', 'c', 's', 'g'].map(shelfVoice), SHELF.map(([d]) => `${d}:32?`).join(' ')],
    blank: Array(5).fill(rest(SHELF6_REST, 4)),
  },
  form: ['pieces'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1, form: ['pieces'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['blank'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['pieces', 'blank'], loopFrom: 0 }],
};

for (const tr of [c18bRope, c18bKuga, c18bCall, c18bBottle, c18bBoss, c18bShelf]) tr.ch = oldView(tr);
// 曲の id は maps/c18b-flags.js の C18B_TRACKS と 同じ（かえない）
export const C18B_MUSIC = { c18b_rope: c18bRope, c18b_kuga: c18bKuga, c18b_call: c18bCall, c18b_bottle: c18bBottle, c18b_boss: c18bBoss, c18b_shelf: c18bShelf };
export const C18B_MUSIC_IDS = Object.keys(C18B_MUSIC);
