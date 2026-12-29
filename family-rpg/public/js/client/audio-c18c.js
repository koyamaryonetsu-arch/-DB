// 第6部 第1章 第3幕の 曲（audio.js が 前の 曲の 上に かぶせる。すべて この ゲームの オリジナル）※ ネタバレ注意（docs/part6/plan-c18c.md）
// 曲の せつめいと、場面・戦いの 係への 合図は docs/part6/music-c18c.md。音の 決まりは 第1幕・第2幕（audio-c18a.js・audio-c18b.js）と 同じ
//   しるし（題の 曲の 出だし AWAY6_MOTIF）は、どの 曲にも 1か所だけ。元の 音へ 帰るのは c18c_home だけ（長調か 短調かを 決める 音は、そこでも 鳴らさない）
//
// ・c18c_town … 帆の 下（変ロ 4分の3 88）。木の 音と 低い 弦。まん中まで 行くと、来た 道を 1音ずつ 逆に もどる ＝ さいごの 音が、はじめの 音
// ・c18c_towa … おかみ（ホ短調 8分の6 80）。1針 ＝ 2つ 進んで 1つ もどる。だん 0 ぬう ／ 1 もどらない（1回 上がり切って、手が 止まる）／ 2 ほどいて、ぬい直す（だん 0 の 形へ）／ 3 とても 小さく、手の 音だけ ／ 4 おなじ 小ささで、もどらずに 上がって 終わる（第4幕 12-4）
// ・c18c_home … 返事と 桟橋（レ 60）。c18b_call の ふしが、人の 数だけ 重なる（homeLevel(人数)）。だん 0 返事 ／ 1 桟橋 ／ 2 着いて 終わる
// ・c18c_window … 窓（ト 54。ピアノだけ）。左手は いつも 3つの 音。だん 1 左手が 2つに なって、上で 終わる（そのあと 風の 音 ＝ sfx c18c_kaze）
// ・c18c_sail … 帆の 上（嬰ハ短調 96）。張ると 高い 弦（しるし haru）、ゆるむと 低い 弦（yurumu）。曲は 止まらずに 入れかわる
// ・c18c_boss … ほころび（ヘ短調 144）。8小節の ふしの 1小節ずつが、ぬい目の 1つ（しるし s1〜s8）。だん 0 裂けて いる ／ 1 ふさがった ／ 2 針が 折れた ／ 3 終わった あと
import { C9A_TOOLS } from './audio-c9a.js';
import { CALL6 } from './audio-c18b.js';
import { C18C_TRACKS, PART6_C18C_OPEN } from '../shared/maps/c18c-flags.js';

const { SHARP, FLAT, bassLine, arp, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const F = { sp: FLAT };
const R = 'r:16';
const R12 = 'r:12';
const B12 = { bar: 12 };
const each = (n, map, blank = R) => Array.from({ length: n }, (_, i) => map[i] || blank); // 決めた 小節だけ 書く（0 から）

// 名前の 約束と 旗は maps/c18c-flags.js
export { C18C_TRACKS };
export const C18C_MUSIC_OPEN = PART6_C18C_OPEN;
export function hideC18cMusic(table, open = C18C_MUSIC_OPEN) {
  if (!open) for (const k of Object.values(C18C_TRACKS)) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ═════════════ c18c_town: 帆の 下（変ロ 4分の3 88）═════════════
const mirror = (list) => [...list].reverse().map((b) => b.split(' ').reverse().join(' ')); // 1音ずつ 逆に たどる
const TW = {
  A: ['Bb', 'Gm', 'Eb', 'Bb', 'Gm', 'Eb', 'Cm', 'Eb'],
  B: ['Eb', 'Eb', 'Bb', 'Bb', 'Cm', 'Cm', 'Gm', 'Gm'],
  C: ['Gm', 'Cm', 'Eb', 'Bb', 'Gm', 'Cm', 'Eb', 'Eb'],
  M: ['Bb', 'Fm', 'Ab', 'Eb'],
};
export const TOWN_WOOD = {
  A: ['D5:4 F5:4 D5:4', 'G5:8 D5:4', 'Bb4:4 Eb5:4 G5:4', 'F5:12', 'D5:4 G5:4 F5:4', 'Eb5:8 G5:4', 'Eb5:4 C5:4 G4:4', 'G4:8 r:4'],
  C: ['r:4 G4:4 D5:4', 'G5:8 Eb5:4', 'r:4 G4:4 Eb5:4', 'F5:8 D5:4', 'r:4 D5:4 G5:4', 'C6:8 G5:4', 'Bb5:8 G5:4', 'Eb5:12'],
};
const TOWN_CELLO = {
  B: ['G3:8 Bb3:4', 'Eb4:12', 'D4:8 Bb3:4', 'F3:12', 'G3:8 C4:4', 'Eb4:12', 'D4:4 Bb3:4 G3:4', 'D4:12'],
  C: ['D4:12', 'Eb4:8 C4:4', 'G3:12', 'D4:8 F4:4', 'G4:12', 'Eb4:12', 'G4:8 Eb4:4', 'G3:12'],
};
const townSec = (prog, wood, cello, inner) => [
  wood ? bars(wood) : rest(prog.length, 12), cello ? bars(cello) : rest(prog.length, 12),
  arp(prog, ['0:2? 1:2? 2:2? 1:2? 2:2? 1:2?', '0:2? 2:2? 1:2? 2:2? 1:2? r:2'], { center: 62, ...F, ...B12 }),
  bassLine(prog, ['1:4 r:4 5:4?', '1:8 r:4'], { lo: 38, ...F, ...B12 }),
  inner ? pad(prog, { center: 60, ...F, ...B12, mods: '?' }) : rest(prog.length, 12),
];
const back = (prog) => [...prog].reverse();
const c18cTown = {
  bpm: 88, bar: 12, reverb: 0.42, fill: 0, night: {},
  parts: [
    { i: 'marimba', v: 0.15, role: 'lead', minIntensity: 0, pan: 0.08 },
    { i: 'cello', v: 0.11, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { i: 'marimba', v: 0.085, role: 'harmony', minIntensity: 0, pan: 0.32 },
    { i: 'pizz', v: 0.13, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'strings', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.32 },
  ],
  sections: {
    A: townSec(TW.A, TOWN_WOOD.A, null, 0),
    B: townSec(TW.B, null, TOWN_CELLO.B, 1),
    C: townSec(TW.C, TOWN_WOOD.C, TOWN_CELLO.C, 1),
    // しるし（1か所だけ。いちばん 遠い 所。ここから もどる）
    M: townSec(TW.M, null, ['Bb3:4 F4:4 Eb4:4', 'F4:4 Ab4:8', 'C5:12', R12], 1),
    C2: townSec(back(TW.C), mirror(TOWN_WOOD.C), mirror(TOWN_CELLO.C), 1),
    B2: townSec(back(TW.B), null, mirror(TOWN_CELLO.B), 1),
    A2: townSec(back(TW.A), mirror(TOWN_WOOD.A), null, 0),
  },
  form: ['A', 'B', 'C', 'M', 'C2', 'B2', 'A2'],
  loopFrom: 0,
};

// ═════════════ c18c_towa: おかみ（ホ短調 8分の6 80）═════════════
export const TOWA6_PHASES = { sew: 0, straight: 1, undo: 2, faint: 3, last: 4 };
const EM = ['E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5'];
const stitch = (i) => `${EM[i]}:2 ${EM[i + 2]}:2 ${EM[i + 1]}:2?`; // 1針: 2つ 進んで、1つ もどる
export const TOWA6_ROWS = [[0, 1], [2, 3], [1, 2], [3, 4], [2, 3], [4, 5], [4, 3], [2, 1]];
const TWA = { A: ['Em', 'G', 'D', 'Am', 'C', 'G', 'Em', 'Am'], B: ['Em', 'D', 'C', 'G', 'Am', 'G', 'Am', 'Em'], up: ['Em', 'G', 'D', 'D'], undo: ['D', 'G'] };
export const TOWA6_STRAIGHT = ['E4:3 F#4:3 G4:3 A4:3', 'B4:3 C5:3 D5:3 E5:3', 'F#5:12', R12];
// しるし（1か所だけ）
const TOWA_THREAD = ['E3:4 B3:2 A3:3 B3:3', 'D4:4 F#4:8', 'G4:6 E4:6', 'D4:12', 'C4:6 E4:6', 'B3:12', 'A3:6 C4:6', 'B3:12'];
const TOWA_INNER = TWA.A.map((c) => ({ D: '[D4 A3]:12?', G: '[D4 G3]:12?' })[c] || pad([c], { center: 57, ...S, ...B12, mods: '?' })); // 手の 音の となりの 音は 鳴らさない
const towaSec = (prog, hand, thread, { needle = '1:4! r:2 5:4? r:2', inner = 1, deep = '1:12?', faint = null } = {}) => {
  const n = prog.length;
  return [
    hand ? bars(hand) : arp(prog, '0:2? 2:2? 1:2? 0:2? 2:2? 1:2?', { center: 66, ...S, ...B12 }),
    thread ? bars(thread) : rest(n, 12), needle ? bassLine(prog, needle, { lo: 40, ...S, ...B12 }) : rest(n, 12),
    deep ? bassLine(prog, deep, { lo: 36, ...S, ...B12 }) : rest(n, 12), prog === TWA.A ? bars(TOWA_INNER) : inner ? pad(prog, { center: 57, ...S, ...B12, mods: '?' }) : rest(n, 12),
    faint ? bars(faint) : rest(n, 12),
  ];
};
const c18cTowa = {
  bpm: 80, bar: 12, reverb: 0.4, fill: 0, night: {},
  parts: [
    { i: 'piano', v: 0.16, role: 'lead', minIntensity: 0, pan: 0.1 },
    { i: 'cello', v: 0.12, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { i: 'pizz', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.2 },
    { i: 'cello', v: 0.06, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'strings', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.32 },
    { i: 'piano', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.1 }, // だん 3 だけ（level は 楽器の 数で、音の 大きさは かわらない）
  ],
  sections: {
    A: towaSec(TWA.A, TOWA6_ROWS.map((r) => r.map(stitch).join(' ')), null),
    B: towaSec(TWA.B, null, TOWA_THREAD),
    // もどらない: 針の 音が 消えて、まっすぐ 先へ 行く。上で 手が 止まる（そのまま 次の 合図を 待つ）
    up: towaSec(TWA.up, TOWA6_STRAIGHT, null, { needle: null, inner: 0, deep: null }),
    hold: Array(6).fill(R12),
    faint: [...Array(5).fill(rest(8, 12)), bars(TOWA6_ROWS.map((r) => r.map(stitch).join(' ')))],
    up4: [...Array(5).fill(rest(4, 12)), bars(TOWA6_STRAIGHT)],
    undo: towaSec(TWA.undo, ['F#5:3? E5:3? D5:3? C5:3?', 'B4:3? A4:3? G4:3? F#4:3?'], null, { needle: null, inner: 0, deep: null }),
  },
  form: ['A', 'B'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1, form: ['A', 'B'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['up', 'hold'], loopFrom: 1 }, { transpose: 0, tempo: 1, form: ['undo', 'A', 'B'], loopFrom: 1 }, { transpose: 0, tempo: 0.9, form: ['faint'], loopFrom: 0 }, { transpose: 0, tempo: 0.9, form: ['up4', 'hold'], loopFrom: 1 }],
};

// ═════════════ c18c_home: 返事と 桟橋（レ 60）═════════════
export const HOME6_PHASES = { answer: 0, pier: 1, end: 2 };
export const HOME6_MAX = 6; // 重なる 声の 数
export const homeLevel = (n) => Math.max(1, Math.min(HOME6_MAX, Math.floor(Number(n)) || 1)) / HOME6_MAX; // 返事を した 人の 数 → ['bgm', id, { level }]
const octave = (line, n) => line.replace(/([A-G]#?)(\d)(?=:)/g, (_, k, o) => `${k}${Number(o) + n}`);
// 1人ずつ、1.5秒 おくれて 出て、おなじ 元の 音に 着く。ふしの 音は レ・ミ・ソ・ラ・ドだけなので、いくつ 重なっても にごらない
const ANSWER = [0, 1, 0, -1, 1, 0].map((oct, k) => bars([k ? `r:${k * 6}` : '', octave(CALL6, oct), `r:${32 - k * 6}`].filter(Boolean)));
const PIER = ['E5:6 C5:4 A4:6', 'G4:4 A4:12', 'C5:6 A4:4 G4:6', 'E4:4 G4:12', 'E5:6 C5:4 A4:6', 'G4:4 A4:4 E5:8', 'D5:6 C5:4 A4:6', 'G4:4 D4:12'];
const PIER_BASS = ['C3', 'D3', 'A2', 'C3', 'C3', 'A2', 'G2', 'D3'];
const PIER_HAND = { C: ['C4', 'E4', 'G4', 'C5'], D: ['D4', 'G4', 'A4', 'D5'], A: ['A3', 'C4', 'E4', 'A4'], G: ['G3', 'D4', 'G4', 'A4'] };
const hand = (b, [p, q, r, s]) => `r:2 ${p}:2? ${q}:2? ${r}:2? ${s}:2? ${r}:2? ${q}:2? ${r}:2?`;
const PIER_LOW = ['C4:12 A3:4', 'D4:12 G3:4', 'A3:8 C4:8', 'G3:16', 'C4:12 A3:4', 'E4:8 C4:8', 'D4:8 G3:8', 'A3:4 D3:12'];
const c18cHome = {
  bpm: 60, bar: 8, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.16, role: 'lead', minIntensity: 0, pan: 0 },
    { i: 'strings', v: 0.09, role: 'harmony', minIntensity: 0.3, pan: 0.3 },
    { i: 'piano', v: 0.15, role: 'harmony', minIntensity: 0.45, pan: -0.3, send: 1.3 },
    { i: 'cello', v: 0.11, role: 'harmony', minIntensity: 0.6, pan: -0.15 },
    { i: 'glass', v: 0.09, role: 'harmony', minIntensity: 0.8, pan: 0.4, send: 1.4 },
    { i: 'strings', v: 0.09, role: 'harmony', minIntensity: 0.95, pan: -0.38 },
    { i: 'cello', v: 0.06, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'toll', v: 0.16, role: 'harmony', minIntensity: 0, pan: -0.25, send: 1.8 },
  ],
  sections: {
    answer: [...ANSWER, 'C3:10? G2:8? D2:14? D2:32?', 'r:18 D4:14? r:32'],
    pier: [
      bars(PIER_LOW), bars(PIER), bars(PIER_BASS.map((b) => hand(b, PIER_HAND[b[0]]))), bars(PIER.map((b) => octave(b, -1))),
      bars(each(8, { 1: 'r:8 A5:4? D6:4?', 3: 'r:8 G5:4? C6:4?', 5: 'r:8 E6:4? C6:4?', 7: 'r:8 A5:4? D6:4?' })),
      bars(PIER_BASS.map((b) => `[${PIER_HAND[b[0]].slice(0, 3).join(' ')}]:16?`)), bars(PIER_BASS.map((b) => `${b}:16`)), bars(each(8, { 0: 'D4:16?', 7: 'r:4 D4:12?' })),
    ],
    // みんな いっしょに 着く
    last: [CALL6, octave(CALL6, 1), CALL6, octave(CALL6, -1), 'r:18 D6:14?', CALL6, 'C3:10 G2:8 D2:14', 'r:18 D4:14'],
    still: Array(8).fill('r:8'),
  },
  form: ['answer'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1, form: ['answer'], loopFrom: 0 }, { transpose: 0, tempo: 1.12, form: ['pier'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['last', 'still'], loopFrom: 1 }],
};

// ═════════════ c18c_window: 窓（ト 54。ピアノだけ）═════════════
export const WINDOW6_PHASES = { read: 0, open: 1 };
export const WINDOW6_KAZE = 13; // だん 1 の はじまりから、風の 音（sfx c18c_kaze）までの 秒
const WD = { A: ['G', 'C', 'Em', 'D', 'G', 'F', 'C', 'D'], B: ['Em', 'C', 'G', 'D', 'Em', 'Am', 'C', 'D'], open: ['G', 'C', 'Em'] };
// しるし（5・6小節め。1か所だけ）
const WINDOW_A = ['r:4 B4:4 D5:8', 'E5:12 r:4', 'r:4 G4:4 B4:8', 'A4:12 r:4', 'G4:6 D5:2 C5:4 D5:4', 'F5:4 A5:12', 'E5:8 C5:8', 'D5:12? r:4'];
const WINDOW_B = ['r:4 E5:4 G5:8', 'C5:8 E5:8', 'r:4 D5:4 B4:8', 'A4:16', 'r:4 B4:4 E5:8', 'C5:8 A4:8', 'G4:4 E4:4 C5:8', 'A4:12 r:4'];
const THREE = '1:4 5:4? 8:8?', TWO = '1:4? 5:12?'; // 湯飲みは 三つ → 二つ
const c18cWindow = {
  bpm: 54, bar: 16, reverb: 0.5, fill: 0, night: {},
  parts: [
    { i: 'piano', v: 0.19, role: 'lead', minIntensity: 0, pan: 0.08, send: 1.3 },
    { i: 'piano', v: 0.13, role: 'bass', minIntensity: 0, pan: -0.08 },
  ],
  sections: {
    A: [bars(WINDOW_A), bassLine(WD.A, THREE, { lo: 40, ...S })],
    B: [bars(WINDOW_B), bassLine(WD.B, THREE, { lo: 40, ...S })],
    open: [bars(['r:4 B4:4 D5:8', 'E5:8 G5:8', 'B5:16?', R]), `${bassLine(WD.open, TWO, { lo: 40, ...S })} ${R}`],
    still: [R, R],
  },
  form: ['A', 'B'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1, form: ['A', 'B'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['open', 'still'], loopFrom: 1 }],
};

// ═════════════ c18c_sail: 帆の 上（嬰ハ短調 96）═════════════
export const SAIL6_TAGS = { tight: ['haru'], loose: ['yurumu'] }; // 今 いる 面の 帆。どちらでも ない 時は []
const SL = {
  A: ['C#m', 'B', 'A', 'E', 'C#m', 'F#m', 'A', 'B'],
  B: ['A', 'E', 'B', 'C#m', 'F#m', 'E', 'A', 'G#m'],
  C: ['C#m', 'A', 'F#m', 'B', 'C#m', 'A', 'G#m', 'G#m'],
};
// しるし（はじめの 2小節。1か所だけ）
const SAIL_A = ['C#4:6 G#4:2 F#4:4 G#4:4', 'B4:4 D#5:12', 'C#5:8 A4:8', 'G#4:12 E4:4', 'E4:8 G#4:8', 'A4:12 C#5:4', 'C#5:4 B4:4 A4:8', 'F#4:12 r:4'];
const SAIL_B = ['E4:8 C#4:8', 'B3:12 E4:4', 'D#4:8 F#4:8', 'G#4:12 E4:4', 'A4:8 F#4:8', 'G#4:16', 'E4:8 A4:8', 'D#4:12 r:4'];
const SAIL_C = ['r:4 E5:4 G#5:8', 'C#6:12 r:4', 'r:4 A5:4 C#6:8', 'B5:12 r:4', 'r:4 G#5:4 E5:8', 'A5:12 r:4', 'r:4 D#5:4 B5:8', 'G#5:16'];
const sailSec = (prog, tune, top) => [
  tune ? bars(tune) : rest(prog.length), arp(prog, 'r:2 0:2? 1:2? 2:2? r:2 2:2? 1:2? 2:2?', { center: 66, ...S }), top ? bars(top) : rest(prog.length),
  bassLine(prog, '1:4 r:4 5:4? r:4', { lo: 40, ...S }),
  // 張る: はずむ 高い 弦 ／ ゆるむ: 底へ すべる 低い 弦
  arp(prog, ['3:2! 4:2. r:4 4:4 2:4', '2:2! 4:2. r:4 3:4 1:4'], { center: 76, ...S }), drums(prog.length, ['sh:2 sh:2? R:4? sh:2 sh:2? R:4?']),
  bassLine(prog, '1:12! 5:4', { lo: 33, ...S }), pad(prog, { center: 52, ...S }),
];
const c18cSail = {
  bpm: 96, bar: 16, reverb: 0.5, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.15, role: 'lead', minIntensity: 0, pan: -0.08 },
    { i: 'piano', v: 0.08, role: 'harmony', minIntensity: 0, pan: 0.28 },
    { i: 'piano', v: 0.15, role: 'harmony', minIntensity: 0, pan: 0.15, send: 1.3 },
    { i: 'pizz', v: 0.13, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'strings', v: 0.075, role: 'harmony', minIntensity: 0, pan: 0.3, tag: 'haru' },
    { drums: true, v: 1.3, minIntensity: 0, tag: 'haru' },
    { i: 'cello', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.25, tag: 'yurumu' },
    { i: 'strings', v: 0.07, role: 'harmony', minIntensity: 0, pan: -0.35, tag: 'yurumu' },
  ],
  sections: { A: sailSec(SL.A, SAIL_A), B: sailSec(SL.B, SAIL_B), C: sailSec(SL.C, null, SAIL_C) },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
};

// ═════════════ c18c_boss: ほころび（ヘ短調 144）═════════════
export const TEAR6_PHASES = { torn: 0, shut: 1, broken: 2, after: 3 };
export const TEAR6_SEAMS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
const TE = {
  A: ['Fm', 'Eb', 'Db', 'Eb', 'Fm', 'Ab', 'Bbm', 'C'],
  B: ['Db', 'Eb', 'Cm', 'Fm', 'Bbm', 'Db', 'C', 'C'],
  shut: ['Db', 'Eb', 'Fm', 'Ab', 'Db', 'Eb', 'Cm', 'C'],
  broken: ['Fm', 'Fm', 'Db', 'C'],
  after: ['Db', 'Eb', 'Ab', 'C'],
};
// 1小節 ＝ ぬい目 1つ。しるし（1か所だけ）は 1つめと 2つめが そろって はじめて 聞こえる
export const TEAR6_A = ['F4:6! C5:2 Bb4:4 C5:4', 'Eb5:4 G5:12', 'F5:6! Db5:2 Ab4:8', 'Bb4:4 Eb5:4 G5:8', 'Ab5:6! F5:2 C5:8', 'Eb5:4 Ab5:4 C6:8', 'Db6:6! F5:2 Bb5:8', 'G5:8 E5:4 r:4'];
const TEAR_B = ['F5:4! Ab5:4 Db6:8', 'Bb5:8 G5:8', 'G5:4! Eb5:4 C5:8', 'Ab5:12 C6:4', 'Db6:4! F5:4 Bb5:8', 'F5:8 Ab5:8', 'E5:4! G5:4 C6:8', 'Bb5:4 G5:4 E5:4 r:4'];
const TEAR_SHUT = ['Ab5:6! F5:2 Db5:8', 'Bb5:6 G5:2 Eb5:8', 'C6:6! Ab5:2 F5:8', 'Eb6:12 C6:4', 'Db6:6! Ab5:2 F5:8', 'Eb6:6 Bb5:2 G5:8', 'Eb6:4! C6:4 G5:8', 'E5:4 G5:4 C6:4 r:4'];
const SEW = '0:2! 2:2? 1:2 0:2? 2:2 1:2? 2:2 1:2?'; // 針の きざみ
const tearSec = (prog, { seams, tune, low, bass = '1:2! 1:2. 5:2. 1:2. 8:2 5:2. 1:2. 5:2.', sew = SEW, inner, wind = 'sh:2? sh:2? sh:2 sh:2? sh:2! sh:2 sh:2? sh:2?', big, last }) => {
  const n = prog.length;
  return [
    tune ? bars(tune) : rest(n), ...TEAR6_SEAMS.map((_, k) => (seams ? bars(each(n, { [k]: seams[k] })) : rest(n))),
    bassLine(prog, bass, { lo: 36, ...F }), low ? bars(low) : rest(n), sew ? arp(prog, sew, { center: 62, ...F }) : rest(n), inner ? pad(prog, { center: 58, ...F }) : rest(n),
    drums(n, wind), big ? drums(n, big, { last }) : rest(n),
  ];
};
const TEAR_BEAT = ['k:4! tl:2 k:2 s:4 tl:2 tl:2', 'k:4 k:2 tl:2 s:4! t:2 tl:2'];
const c18cBoss = {
  bpm: 144, bar: 16, reverb: 0.36, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.19, role: 'lead', pan: 0.05 },
    ...TEAR6_SEAMS.map((tag, k) => ({ i: 'strings', v: 0.19, role: 'harmony', minIntensity: 0, pan: -0.28 + k * 0.08, tag })), // 左から 右へ ぬい進む
    { i: 'cello', v: 0.14, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'cello', v: 0.14, role: 'harmony', minIntensity: 0, pan: -0.12 },
    { i: 'piano', v: 0.1, role: 'harmony', minIntensity: 0, pan: 0.3 },
    { i: 'strings', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.35 },
    { drums: true, v: 1.8, minIntensity: 0 },
    { drums: true, v: 0.42, minIntensity: 0 },
  ],
  sections: {
    A: tearSec(TE.A, { seams: TEAR6_A, big: TEAR_BEAT, last: 'k:4! tl:2 tl:2 t:2 t:2 s:2 s:2' }),
    B: tearSec(TE.B, { seams: TEAR_B, big: TEAR_BEAT, last: 'k:4! tl:4 t:2 t:2 th:2 th:2' }),
    // ふさがった: 風が 止んで、ふしが ぜんぶ つながる
    shut: tearSec(TE.shut, { tune: TEAR_SHUT, low: ['Db4:8 F4:8', 'Eb4:8 G4:8', 'F4:8 Ab4:8', 'C5:12 Ab4:4', 'F4:8 Ab4:8', 'G4:8 Bb4:8', 'G4:8 Eb4:8', 'G4:12 r:4'], inner: 1, wind: R, big: ['k:4! k:2 s:2 k:4 s:4', 'k:4 k:4 s:4! k:2 s:2'], last: 'k:4! s:2 s:2 t:2 t:2 s:2 s:2' }),
    // 針が 折れた: ぬう 音が 消えて、風だけが 強い
    broken: tearSec(TE.broken, { low: ['C4:16', 'Ab3:16', 'F3:16', 'G3:12 r:4'], bass: '1:16', sew: null, wind: 'sh:1? sh:1? sh:1? sh:1 sh:1 sh:1 sh:1! sh:1! sh:1! sh:1! sh:1 sh:1 sh:1 sh:1? sh:1? sh:1?', big: ['tl:16', 'r:12 tl:4?'] }),
    after: tearSec(TE.after, { low: ['F4:12? Ab4:4?', 'G4:12? r:4', 'Eb4:8? C4:8?', 'G4:12? r:4'], bass: '1:16?', sew: 'r:8 1:4? 2:4?', wind: R }),
  },
  form: ['A', 'B'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1, form: ['A', 'B'], loopFrom: 0 }, { transpose: 0, tempo: 1.04, form: ['shut'], loopFrom: 0 }, { transpose: 0, tempo: 0.7, form: ['broken'], loopFrom: 0 }, { transpose: 0, tempo: 0.45, form: ['after'], loopFrom: 0 }],
};

for (const tr of [c18cTown, c18cTowa, c18cHome, c18cWindow, c18cSail, c18cBoss]) tr.ch = oldView(tr);
export const C18C_MUSIC = { c18c_town: c18cTown, c18c_towa: c18cTowa, c18c_home: c18cHome, c18c_window: c18cWindow, c18c_sail: c18cSail, c18c_boss: c18cBoss };
export const C18C_MUSIC_IDS = Object.keys(C18C_MUSIC);
