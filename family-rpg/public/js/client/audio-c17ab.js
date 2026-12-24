// 第5部「名もない大地」第3章 第1幕「とびらの中」・第2幕「ねむる卵の船」の 曲（第159回。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part5.md の「実装メモ: 曲（第3章）」。すべて この ゲームの オリジナル。楽器の 決まりは audio-c15a.js（弦と オルゴールは つかわない）
//
// ・c17a … 板の 葉が 風で 鳴る 森（ニ長調 80）。右と 左の 風鈴は 7歩ごとと 5歩ごと。はやさが ちがうので、同じ 鳴り方に なかなか もどらない。はぐるまや 工場の 音は つかわない
//     はじめに 1回だけ: 葉が 1枚 ちりん → となりへ、となりへ → 森じゅうが 子守り歌（c17b）の はじめの ふしで 鳴る → さいごの 1枚（約 12秒）。まん中の 風だけの 所でも、ふしの つづきが 少し
// ・c17b … 子守り歌（ト長調 8分の6 72）。ふしは 船団の 曲 c15c_boss（CREW5_MOTIF）と 同じ 形・同じ きざみで、短調を 長調に、はやさを 半分より ゆっくりに した 物。
//     もともと 船の うたで、船長は 森の 葉が 鳴るのを 聞いて おぼえた（台本 第3幕）。曲の 名前や 家族への 文では 言わない（後で 気づく 人だけ 気づく）。庭では みんなの 声が いっしょに 歌う
// ・c17_mid … 第1〜3幕の 中ボス（ヘ長調 126）。まじめで、少し おかしい。ふしが 音の 数を かぞえる（1つ・2つ・3つ・4つ）と、太鼓が 同じ 数だけ たしかめる（COUNT5_PHASES）
//     1 数が ずれた … 3拍・5拍・3拍・5拍に くずれる（2小節の 長さは 同じなので、もどる時は きれいに もどる）／ 2 目が 回った ／ 3 おじぎ
import { C9A_TOOLS } from './audio-c9a.js';
import { drone } from './audio-c15a.js';

const { SHARP, FLAT, bassLine, comp, arp, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const F = { sp: FLAT };
const R = 'r:16';

// 風鈴: off 歩めから gap 歩ごとに 1つ鳴る（n 小節ぶんの 型。degs は 和音の 下から 何番目。3つに 1つは 少し 強い）
export const breeze = (n, gap, off, degs) => {
  const hits = [];
  for (let t = off, k = 0; t < n * 16; t += gap, k++) hits.push({ t, d: degs[k % degs.length], m: k % 3 === 0 ? '' : '?' });
  return Array.from({ length: n }, (_, b) => {
    const mine = hits.filter((h) => h.t >= b * 16 && h.t < b * 16 + 16).map((h) => ({ ...h, t: h.t - b * 16 }));
    if (!mine.length) return R;
    const out = mine[0].t ? [`r:${mine[0].t}`] : [];
    mine.forEach((h, i) => out.push(`${h.d}:${(mine[i + 1]?.t ?? 16) - h.t}${h.m}`));
    return out.join(' ');
  });
};

// ═════════════ c17a: 風鈴の 森（ニ長調 80）═════════════
export const LEAF5_LEVELS = [0.7, 1]; // はじめて 来た・第1幕の あと（声と、遠い 太鼓も）
export const LEAF5_LAYERS = [['wood_flute', 'bass', 'bell', 'bell', 'marimba', 'air'], ['choir', 'drum']];
const LF = {
  intro: ['D', 'D', 'D A', 'D', 'A'],
  A: ['D', 'Bm', 'G', 'D', 'Em', 'G', 'A', 'D'],
  B: ['G', 'A', 'F#m', 'Bm', 'G', 'D', 'Em', 'A'],
  C: ['Bm', 'G', 'D', 'A'],
};
const LEAF_A = ['F#5:6! G5:2 A5:8', 'B5:6 A5:2 F#5:8', 'G5:6 A5:2 B5:4 D6:4', 'A5:12 r:4', 'G5:6! F#5:2 E5:8', 'D5:4 G5:4 B5:8', 'A5:6 C#6:2 E5:8', 'D5:12 r:4'];
const LEAF_B = ['D6:6! B5:2 G5:8', 'C#6:6 A5:2 E5:8', 'A5:6 C#6:2 F#6:8', 'D6:12 r:4', 'D6:6! E6:2 G6:8', 'F#6:6 D6:2 A5:8', 'B5:4 G5:4 E5:4 G5:4', 'A5:12 r:4'];
const LEAF_C = [R, 'r:8 B5:4 D6:4', R, 'r:8 E5:8']; // 風の 音だけを 聞く
const GUST_R = 'r:3 4:1? 5:1 3:1? 4:1 2:1? 3:1 1:1? 0:6?'; // 風が ぬける（葉から 葉へ）
// 葉が 鳴らす 子守り歌（12歩で 1小節の ふしが、16歩の 小節を こえて 流れる）。left に 文字で わたすと、そのまま 音に なる
const LEAF_SONG = ['r:8 A6:8!', 'D6:4! A5:2 D6:4 E6:2 F#6:4!', 'E6:2 D6:6 C#6:4! E6:2 A6:2~', 'A6:2 G6:2 F#6:4! D6:2 A5:4 r:2', 'r:6 D6:10?'];
const LEAF_ALL = ['r:12 3:4?', '0:1 2:1? 1:1 3:1? 0:1 2:1? 1:1 3:1? 0:1 2:1? 1:1 3:1? 0:1 2:1? 1:1 3:1?', '2:1 0:1? 3:1 1:1? 2:1 0:1? 3:1 1:1? 2:1 0:1? 3:1 1:1? 2:1 0:1? 3:1 1:1?', '0:2 2:2? 1:2? 3:2? 0:3? 1:5?', R];
const LEAF_SONG2 = ['r:4 A5:2? D6:2? F#6:4? D6:4?', 'B5:4 D6:2? G6:4 F#6:2? F#6:4', 'E6:2? D6:4 A5:2? r:8', 'r:10 C#6:2? E6:4?'];
const leafSec = (prog, mel, { left, right, bass = '1:16', log = 'r:8 0:4? r:4', choir = '?', far = ['dn:16?', R], air = ['sh:6? sh:10?', 'r:4 sh:8? sh:4?'], first } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 38, ...S }),
  left || arp(prog, breeze(prog.length, 7, 2, [2, 0, 3, 1, 4]), { center: 76, ...S }),
  arp(prog, right || breeze(prog.length, 5, 1, [1, 3, 0, 2]), { center: 73, ...S }),
  arp(prog, log, { center: 62, ...S }),
  drums(prog.length, air),
  drone(prog, 50, { mods: choir }),
  drums(prog.length, far, { first }),
];
const c17a = {
  bpm: 80, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.165, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.12, role: 'bass', minIntensity: 0 },
    // 板の 葉（左の 木・右の 木）
    { i: 'bell', v: 0.125, role: 'harmony', minIntensity: 0, pan: -0.36 },
    { i: 'bell', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.36 },
    { i: 'marimba', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.1 },
    { drums: true, v: 0.42, minIntensity: 0 },
    { i: 'choir', v: 0.085, role: 'harmony', minIntensity: 0.95, pan: 0 },
    { drums: true, v: 0.26, minIntensity: 0.95 },
  ],
  sections: {
    // ちりん（1枚）→ 森じゅう → さいごの 1枚
    intro: leafSec(LF.intro, [R, R, R, R, 'r:12 D5:2 E5:2'], { left: bars(LEAF_SONG), right: LEAF_ALL, bass: ['1:16?', '1:16?', '1:8? 1:8?', '1:16?', '1:16?'], log: R, air: ['r:8 sh:8?', 'sh:4? sh:4 sh:4 sh:4', 'sh:4 sh:4 sh:4 sh:4', 'sh:4 sh:4? sh:8?', R] }),
    A: leafSec(LF.A, LEAF_A),
    B: leafSec(LF.B, LEAF_B, { bass: '1:8 5:8', log: 'r:4 0:4? r:4 1:4?', choir: '', far: ['dn:16?', 'r:12 dk:2? dk:2?'] }),
    C: leafSec(LF.C, LEAF_C, { left: bars(LEAF_SONG2), right: [GUST_R, 'r:2 2:6? 0:8?'], bass: '1:16?', log: R, air: ['sh:2? sh:2 sh:4 sh:4? sh:4?', 'sh:8? sh:8?'] }),
    A2: leafSec(LF.A, [...LEAF_A.slice(0, 6), 'A5:6 C#6:2 E6:8', 'D6:12 r:4'], { bass: '1:8 5:8', log: 'r:8 0:4? 1:4?' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c17b: 子守り歌（ト長調 8分の6 72）═════════════
export const LULL5_LEVELS = { c17b_cradle: 0.6, c17b_garden: 1 }; // ゆりかごの 間・船の 庭
export const LULL5_LAYERS = [['wood_flute', 'bass', 'marimba', 'choir'], ['bell', 'choir']];
const LL = {
  A: ['G', 'G', 'D', 'G', 'C', 'G', 'D', 'G'],
  B: ['Em', 'Bm', 'C', 'G', 'Am', 'Em', 'D', 'D'],
};
// 1〜6小節めは 船団の ふし（CREW_A）と 音の 上がり下がりも 長さも 同じ。船団は 7小節めで つまずくが、こちらは つまずかない
const LULL_A = ['G5:4! D5:2 G5:4 A5:2', 'B5:4 A5:2 G5:6', 'F#5:4 A5:2 D6:4 C6:2', 'B5:4 G5:2 D5:4 r:2', 'E5:4! G5:2 C6:4 B5:2', 'B5:4 A5:2 G5:4 D5:2', 'D5:4 E5:2 F#5:4 A5:2', 'G5:9 r:3'];
const LULL_B = ['G5:4! B5:2 E6:6', 'D6:4 B5:2 F#5:6', 'E5:4 G5:2 C6:6', 'B5:4 G5:2 D5:6', 'C6:4! E6:2 A5:6', 'B5:4 G5:2 E5:6', 'F#5:4 A5:2 D6:4 C6:2', 'A5:9 r:3'];
const LULL_A2 = [...LULL_A.slice(0, 6), 'D5:4 F#5:2 A5:4 F#5:2', 'G5:9 r:3'];
const octDown = (list) => bars(list).replace(/([A-G]#?)(\d):/g, (_, k, o) => `${k}${o - 1}:`);
const S12 = { sp: SHARP, bar: 12 };
const drone12 = (prog, lo, mods) => drone(prog, lo, { mods }).replace(/:16/g, ':12');
const lullSec = (prog, mel, { bass = '1:12', rock = '0:2 2:2? 1:2? 2:2 3:2? 1:2?', star = ['r:8 4:4?', 'r:2 3:4? r:6', 'r:12', 'r:6 2:2? 3:4?'] } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 38, ...S12 }),
  arp(prog, rock, { center: 62, ...S12 }), // ゆりかごが ゆれる
  drone12(prog, 50, '?'),
  arp(prog, star, { center: 78, ...S12 }), // 天井の 空の、小さな 光
  octDown(mel), // みんなの 声
];
const c17b = {
  bpm: 72, bar: 12, reverb: 0.55, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.155, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.12, role: 'bass', minIntensity: 0 },
    { i: 'marimba', v: 0.13, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'choir', v: 0.075, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'bell', v: 0.11, role: 'harmony', minIntensity: 0.95, pan: 0.3 },
    { i: 'choir', v: 0.095, role: 'harmony', minIntensity: 0.95, pan: 0.1 },
  ],
  sections: {
    A: lullSec(LL.A, LULL_A),
    B: lullSec(LL.B, LULL_B, { bass: '1:6 5:6' }),
    A2: lullSec(LL.A, LULL_A2, { bass: '1:6 5:6?' }),
  },
  form: ['A', 'B', 'A2'],
  loopFrom: 0,
};

// ═════════════ c17_mid: まじめな 数え係（ヘ長調 126）═════════════
export const COUNT5_PHASES = { count: 0, slip: 1, dizzy: 2, bow: 3 };
const CT = {
  A: ['F', 'F', 'Bb', 'C', 'F', 'Dm', 'Gm C', 'F'],
  B: ['Dm', 'Am', 'Bb', 'F', 'Gm', 'C', 'F', 'C'],
  dizzy: ['F', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Gm', 'C'],
  bow: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'F', 'F'],
};
// 1つ。2つ。3つ。4つ（ちゃんと かぞえられたので、得意そうに かけおりる）
const COUNT_A = ['C6:4! r:12', 'A5:4! C6:4 r:8', 'Bb5:4! C6:4 D6:4 r:4', 'C6:4! D6:4 E6:4 G6:4', 'A6:2! G6:2 F6:2 E6:2 F6:4 C6:4', 'D6:2 C6:2 A5:2 C6:2 D6:4 F6:4', 'G6:4 Bb5:4 E6:4 C6:4', 'F6:4! C6:4 F5:4 r:4'];
const CHECK = ['r:8 dk:4! r:4', 'r:8 dk:4! dk:4', 'r:12 dk:1! dk:1 dk:2', 'dk:4 dk:4 dk:4 dk:4']; // 太鼓が、同じ 数だけ たしかめる
const COUNT_B = ['A5:3! A5:3 D6:2 F6:4 D6:4', 'E6:3 E6:3 C6:2 A5:8', 'D6:3 D6:3 F6:2 Bb5:4 D6:4', 'C6:4 A5:4 F5:4 r:4', 'G5:3! A5:3 Bb5:2 D6:4 G6:4', 'E6:4 C6:4 G5:8', 'A5:4 C6:4 F6:4 A6:4', 'G6:4 E6:4 C6:4 r:4'];
// 数が 合わない: 2小節（32歩）を 3拍 ＋ 5拍 に 切る。ふし・低音・合いの手・太鼓が、みんな いっしょに ずれる
const SLIP = [
  'F5:4! G5:4 A5:4 F5:4! A5:4 C6:4 A5:4 r:4', 'G5:4! A5:4 Bb5:4 G5:4! Bb5:4 D6:4 Bb5:4 r:4',
  'A5:4! Bb5:4 C6:4 A5:4! C6:4 E6:4 C6:4 r:4', 'Bb5:4! C6:4 D6:4 E6:3! E6:3 E6:3 G6:3 C6:4 r:4',
];
const slipBass = [['F2', 'C3'], ['G2', 'D3'], ['A2', 'E3'], ['C3', 'G3']].map(([a, b]) => `${a}:4! ${b}:4? ${b}:4? ${a}:4! ${b}:4? ${b}:4? ${b}:4? ${b}:4?`);
const slipStab = [['A4', 'C5'], ['Bb4', 'D5'], ['C5', 'E5'], ['C5', 'E5']].map((v) => { const x = `[${v.join(' ')}]:2. r:2`; return `r:4 ${x} ${x} r:4 ${x} ${x} ${x} ${x}`; });
const SLIP_DRUM = Array(4).fill('dn:4! dk:4? dk:4? dn:4! dk:4? dk:4? dk:4? dk:4?').join(' ');
// ぐるぐる（3つずつ まわる ふしが、手びょうしに 合わない）
const DIZZY = ['A5:3! C6:3 F6:3 C6:3 A5:2 C6:2', 'A5:3! D6:3 F6:3 D6:3 A5:2 D6:2', 'Bb5:3! D6:3 F6:3 D6:3 Bb5:2 D6:2', 'C6:3! E6:3 G6:3 E6:3 C6:2 E6:2', 'C6:3! F6:3 A6:3 F6:3 C6:2 F6:2', 'D6:3! F6:3 A6:3 F6:3 D6:2 A5:2', 'Bb5:3! D6:3 G6:3 D6:3 Bb5:2 D6:2', 'G6:4! E6:4 C6:4 r:4'];
const BOW5 = ['C6:4! A5:4 F5:8', 'G5:4 C6:4 E6:8', 'D6:4 A5:4 F5:8', 'Bb5:4 D6:4 F6:8', 'A5:4! C6:4 F6:8', 'E6:4 D6:4 C6:4 G5:4', 'A5:4 G5:4 F5:8', 'r:4 C6:2 A5:2 F5:4 r:4'];
const countSec = (prog, { brass, flute, bass = '1:4! 5:4? 1:4 5:4?', stab = 'r:2 x:2. r:2 x:2.? r:2 x:2. r:2 x:2.?', choir, big = 'dn:4! r:4 dn:4 r:4', check, last } = {}) => [
  brass ? bars(brass) : rest(prog.length),
  bassLine(prog, bass, { lo: 41, ...F }),
  comp(prog, stab, { center: 65, ...F }),
  flute ? bars(flute) : rest(prog.length),
  choir ? drone(prog, 48, { ...F, mods: choir }) : rest(prog.length),
  drums(prog.length, big, { last }),
  check || rest(prog.length),
];
const c17Mid = {
  bpm: 126, bar: 16, reverb: 0.28, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.15, role: 'lead' },
    { i: 'bass', v: 0.155, role: 'bass' },
    { i: 'pluck', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.22 },
    { i: 'wood_flute', v: 0.185, role: 'harmony', minIntensity: 0, pan: 0 },
    { i: 'choir', v: 0.085, role: 'harmony', minIntensity: 0, pan: -0.12 },
    { drums: true, v: 0.36, minIntensity: 0 },
    { drums: true, v: 0.42, minIntensity: 0 }, // たしかめる 太鼓
  ],
  sections: {
    A: countSec(CT.A, { brass: COUNT_A, check: [...CHECK, 'p:4 r:4 p:4 r:4', 'p:4 r:4 p:4 r:4', 'p:4 r:4 p:4 r:4', 'r:4 p:4 r:4 dk:4!'].join(' ') }),
    B: countSec(CT.B, { flute: COUNT_B, bass: '1:3! 1:3 5:2 1:4 5:4', choir: '?', check: drums(8, 'r:4 dk:4? r:4 dk:2? dk:2?', { last: 'dk:4! dk:4 dk:4 dk:4!' }) }),
    A2: countSec(CT.A, { brass: COUNT_A, bass: '1:2! 1:2 5:2 5:2 1:2 1:2 5:2 5:2', choir: '?', big: 'dn:4! dk:2? dk:2? dn:4 dk:4?', last: 'dn:4! r:4 dn:4! r:4', check: [...CHECK, ...Array(3).fill('p:4 p:4 p:4 p:4'), 'r:4 p:4 r:4 dk:4!'].join(' ') }),
    slip: [bars(SLIP), bars(slipBass), bars(slipStab), rest(8), rest(8), SLIP_DRUM, rest(8)],
    dizzy: countSec(CT.dizzy, { flute: DIZZY, bass: '1:4! 8:4 5:4 8:4', choir: '?', big: 'dn:3! dk:3 dk:2 dn:3 dk:3 dk:2', check: drums(8, 'r:4 p:4 r:4 p:4') }),
    bow: countSec(CT.bow, { flute: BOW5, bass: '1:8 5:8', stab: 'r:4 x:4? r:4 x:4?', choir: '?', big: ['dn:4? r:12', R] }),
  },
  form: ['A', 'B', 'A2'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1, form: ['slip'], loopFrom: 0 }, { transpose: 0, tempo: 1.1, form: ['dizzy'], loopFrom: 0 }, { transpose: 0, tempo: 0.72, form: ['bow'], loopFrom: 0 }],
  pinch: { n: 'F6:2 F#6:2 F6:2 C6:2 F6:2 F#6:2 F6:2 C6:2', i: 'chip_arp', v: 0.026 },
};

for (const tr of [c17a, c17b, c17Mid]) tr.ch = oldView(tr);
export const C17AB_LINES = { leafA: LEAF_A, leafSong: LEAF_SONG, lullA: LULL_A, countA: COUNT_A, slip: SLIP };
// 曲の id は 第5部 第3章の 約束の 名前（かえない）
export const C17A_MUSIC = { c17a, c17_mid: c17Mid };
export const C17B_MUSIC = { c17b };
export const C17AB_MUSIC_IDS = [...Object.keys(C17A_MUSIC), ...Object.keys(C17B_MUSIC)];
