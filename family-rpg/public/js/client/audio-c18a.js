// 第6部 第1章 第1幕の 曲（audio.js が 前の 曲の 上に かぶせる。すべて この ゲームの オリジナル）※ ネタバレ注意（docs/plan-part6.md）
// 曲の せつめいは docs/part6/music-c18a.md
//   第6部の 音: 弦が 主役（チェロの 一本の 線・高い 弦）・ピアノの 間・遠い 鐘。第5部の 笛・声・大きな 太鼓は つかわない
//   しるし「帰って 来ない ふし」（AWAY6_MOTIF: 1・5・4・5・下の7・上の2 ＝ 上がって、元の 音の 一歩 となりで 止まる）
//     ・どの 曲にも 入れる。長調か 短調かを 決める 3ばんめの 音は、ふしの 中に ない
//     ・この 幕では 一度も 元の 音へ 帰さない。どの ふしも、主音で 終わらない（test/audio-c18a.test.js が 見る）。帰るのは 部の さいご
//
// ・c18_title … 題（ニ短調 72 → 58。くり返さない。28秒で 上がって 終わる）
// ・c18_quiet … 静かな 朝（イ短調 63。よびかけの あとの 小節が、いつも 空いて いる。さいごは よびかけも とちゅうで 切れる）
// ・c18_wall … 風の 中（ホ短調 8分の6 132）。だん 0 チェロの 羽ばたきと 弦 ／ 1 ピアノと 厚い 弦、ふしは 上へ ／ 2 低い ふしが 2小節 おくれて 追いかける・太鼓
//     3 引く（大きな 鳥が 一度だけ 鳴く 所。低い ミの 一本だけ）
// ・c18_drift … 明るい 灰色の 浜（ト 66。ピアノは 上がるだけで、下りて 来ない ＝ 雲が みんな 同じ 方へ 行く）
// ・c18_wreck … 重なった 山（ハ短調 4分の5 100。かたむいた 5拍。WRECK6_LEVELS … 上の 階ほど 音が ふえる）
// ・c18_mid … 引きずる 物（ト短調 108）。だん 0 引きずる ／ 1 下ろした（どの ふしも ソへ 引きもどされる）／ 2 引き上げる（ふしが 上へ ぬける）
// ・c18_boss … 引き寄せる 物（ニ短調 124）。だん 0 遠い（広く とぶ ふし）／ 1 近い（1音おきに レへ もどり、とぶ 幅が 5度 → 半音まで せまく なる）／ 2 口の 前（低い レだけが 息を する）／ 3 終わった あと
//     … この 曲だけは、主音の レが「引かれて 行く 先」。だから ふしは レで 休まない
// ・battle6 … 第6部の ふつうの 戦い（イ短調 152）
// ・c18_birds … いちばん 上（ニ 50。はじめの 7秒は 無音 → 高い 弦が 1本 → チェロ → 弦が 一度だけ ひらく → また うすく）
import { C9A_TOOLS } from './audio-c9a.js';

const { SHARP, FLAT, bassLine, arp, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const F = { sp: FLAT };
const R = 'r:16';
const R12 = 'r:12';
const R20 = 'r:20';
export const AWAY6_MOTIF = [0, 7, 5, 7, 10, 14];
const oct = (list, n = 1) => list.map((b) => b.replace(/([A-G][#b]?)(\d)(?=[:\s\]])/g, (_, k, o) => `${k}${Number(o) + n}`));
// 弦の 広い 重ね（根音・5度・1つ 上の 3度）。lo … 根音の いちばん 低い 音
const wide = (prog, lo, { sp = SHARP, mods = '', bar = 16 } = {}) => {
  const [a, b, c] = ['1', '5', '3'].map((d) => bassLine(prog, `${d}:${bar}`, { lo, sp, bar }).split(' ').map((x) => x.split(':')[0]));
  return a.map((x, i) => `[${x} ${b[i]} ${oct([`${c[i]}:1`])[0].split(':')[0]}]:${bar}${mods}`).join(' ');
};
const each = (n, map, blank = R) => Array.from({ length: n }, (_, i) => map[i] || blank); // 決めた 小節だけ 書く（0 から）

// ═════════════ c18_title: 題（ニ短調 72 → 58）═════════════
// 上がって、終わる。0秒 チェロ（1枚め）→ 6.7秒 高い 弦（2枚め）→ 20秒 弦が 消えて ピアノだけ（さいごの 札）
const TT = { A: ['Dm', 'C'], B: ['Dm', 'C', 'Gm', 'A'] };
const TITLE_A = ['D3:6! A3:2 G3:4 A3:4', 'C4:4 E4:12'];
const TITLE_B = ['D5:6! A5:2 G5:4 A5:4', 'C6:4 E6:12', 'D6:6 Bb5:2 D6:4 F6:4', 'E6:16'];
const TITLE_LOW = ['F4:16', 'G4:8 E4:8', 'Bb3:8 D4:8', 'E4:8 C#4:8'];
const TITLE_END = ['D5:6 A5:2 G5:4 A5:4', 'C6:4 E6:12'];
const c18Title = {
  bpm: 72, bar: 16, reverb: 0.6, fill: 0, night: {}, once: true,
  parts: [
    { i: 'cello', v: 0.15, role: 'lead', pan: -0.12 },
    { i: 'strings', v: 0.13, role: 'harmony', minIntensity: 0, pan: 0.1 },
    { i: 'cello', v: 0.09, role: 'bass', minIntensity: 0, pan: 0.05 },
    { i: 'strings', v: 0.09, role: 'harmony', minIntensity: 0, pan: -0.3 },
    { i: 'piano', v: 0.17, role: 'harmony', minIntensity: 0, pan: 0.2, send: 1.4 },
    { i: 'toll', v: 0.2, role: 'harmony', minIntensity: 0, pan: -0.25, send: 1.8 },
  ],
  sections: {
    A: [bars(TITLE_A), rest(2), bassLine(TT.A, '1:16?', { lo: 38, ...F }), rest(2), bars([R, 'r:8 G5:4? C6:4?']), bars(['A3:16?', R])],
    B: [bars(TITLE_LOW), bars(TITLE_B), bassLine(TT.B, '1:16', { lo: 38, ...F }), pad(TT.B, { center: 60, ...F, mods: '?' }), arp(TT.B, 'r:2 0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2?', { center: 65, ...F }), bars(['D4:16', R, R, 'A3:16?'])],
    end: { bpm: 58, ch: [bars([R, 'E4:16?']), rest(2), 'D2:16? C3:16?', bars(['[D4 A4]:16?', '[G3 C4]:16?']), bars(TITLE_END), bars(['D4:16?', R])] },
  },
  form: ['A', 'B', 'end'],
};

// ═════════════ c18_quiet: 静かな 朝（イ短調 63）═════════════
const QT = {
  A: ['Am', 'Em', 'F', 'F', 'Am', 'G', 'F', 'F'],
  B: ['F', 'G', 'Am', 'Em', 'Dm', 'Am', 'F', 'G'],
  C: ['Am', 'C', 'F', 'F', 'Am', 'Em'],
};
const QUIET_A = ['A4:6 E5:2 D5:4 E5:4', 'G5:4 B5:12', R, R, 'C5:6 E5:2 A5:4 G5:4', 'B5:12 r:4', R, R];
const QUIET_CELLO = ['C4:12 A3:4', 'B3:8 D4:8', 'E4:12 C4:4', 'B3:12 r:4', 'D4:8 F4:8', 'E4:12 C4:4', 'A3:8 C4:8', 'D4:12 r:4'];
// よびかけが、とちゅうで 切れる
const QUIET_C = ['A4:6 E5:2 D5:4 E5:4', 'G5:4 r:12', R, R, 'E5:4? r:12', R];
const c18Quiet = {
  bpm: 63, bar: 16, reverb: 0.55, fill: 0, night: {},
  parts: [
    { i: 'piano', v: 0.2, role: 'lead', minIntensity: 0, send: 1.3 },
    { i: 'cello', v: 0.13, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { i: 'cello', v: 0.075, role: 'bass', minIntensity: 0, pan: 0.08 },
    { i: 'strings', v: 0.032, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'toll', v: 0.2, role: 'harmony', minIntensity: 0, pan: 0.3, send: 1.8 },
  ],
  sections: {
    A: [bars(QUIET_A), rest(8), bassLine(QT.A, ['1:16?', '1:16?', '1:12? r:4', R], { lo: 40, ...S }), rest(8), bars(each(8, { 2: 'r:8 C4:8?', 6: 'r:8 C4:8?' }))],
    B: [bars(each(8, { 3: 'r:4 E5:4? B5:8?', 7: 'r:8 G5:4? B5:4?' })), bars(QUIET_CELLO), bassLine(QT.B, '1:16?', { lo: 40, ...S }), pad(QT.B, { center: 67, ...S }), rest(8)],
    C: [bars(QUIET_C), rest(6), bassLine(QT.C, ['1:16?', '1:16?', '1:12? r:4', R, '1:16?', '1:12? r:4'], { lo: 40, ...S }), rest(6), bars(each(6, { 2: 'r:8 C4:8?' }))],
  },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
};

// ═════════════ c18_wall: 風の 中（ホ短調 8分の6 132）═════════════
export const WALL6_PHASES = { first: 0, second: 1, third: 2, call: 3 };
const WL = {
  a: ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'G', 'D', 'Am', 'Am', 'Em', 'Em', 'C', 'C', 'D', 'D'],
  b: ['C', 'C', 'G', 'G', 'Am', 'Am', 'Bm', 'Bm', 'C', 'C', 'D', 'D', 'Em', 'Em', 'D', 'D'],
};
const WALL_A = [
  R12, R12, R12, R12, 'E4:8! B4:4', 'A4:6 B4:6', 'D5:12', 'F#5:12~',
  'F#5:6 E5:6', 'C5:12', 'B4:8! D5:4', 'G5:12', 'G5:6 E5:6', 'D5:6 C5:6', 'A4:12~', 'A4:12',
];
const WALL_B = [
  'E5:8! G5:4', 'C6:12', 'B5:8 A5:4', 'G5:6 D5:6', 'E5:8! A5:4', 'C6:12', 'D6:8 B5:4', 'F#5:12',
  'G5:6! E5:6', 'C5:6 E5:6', 'F#5:8 G5:4', 'A5:12', 'E5:8! B5:4', 'A5:6 B5:6', 'D6:12', 'F#6:12',
];
const WALL_A1 = ['B5:12~', 'B5:6 A5:6', 'G5:12', 'F#5:6 A5:6', ...oct(WALL_A.slice(4))];
// 2小節 おくれて 追いかける（低い ふし）
const CANON_A = [
  'E3:12', 'B3:12', 'C4:12', 'A3:6 D4:6', 'E3:12', 'G3:12', 'E3:8! B3:4', 'A3:6 B3:6',
  'D4:12', 'E4:12', 'G3:6 B3:6', 'E4:6 D4:6', 'C4:12', 'G3:6 C4:6', 'D4:6 A3:6', 'F#3:6 A3:6',
];
const CANON_B = [
  'G3:6 C4:6', 'E4:12', 'D4:6 B3:6', 'G3:12', 'A3:6 C4:6', 'E4:12', 'F#4:6 D4:6', 'B3:12',
  'E4:6 C4:6', 'G3:12', 'A3:6 D4:6', 'F#4:12', 'G3:6 B3:6', 'E3:8! B3:4', 'A3:6 B3:6', 'D4:12',
];
const WING = '1:2! 5:2? 8:2? 5:2 8:2? 5:2?'; // 羽ばたき
const RUN6 = '0:2 1:2? 2:2? 3:2 2:2? 1:2?';
const B12 = { bar: 12 };
const wallSec = (prog, mel, { low, deep = '1:12', piano, inner, big, wind = 'sh:4? sh:2? sh:4? sh:2?', last } = {}) => [
  bars(mel),
  bassLine(prog, WING, { lo: 45, ...S, ...B12 }),
  bassLine(prog, deep, { lo: 33, ...S, ...B12 }),
  piano ? arp(prog, RUN6, { center: 76, ...S, ...B12 }) : rest(prog.length, 12),
  inner ? pad(prog, { center: 64, ...S, ...B12 }) : rest(prog.length, 12),
  low ? bars(low) : rest(prog.length, 12),
  drums(prog.length, wind),
  big ? drums(prog.length, big, { last }) : rest(prog.length, 12),
];
const GUST = ['k:6! th:6', 'k:6 tl:4 tl:2', 'k:6! th:6', 'k:6 tl:2 tl:2 th:2'];
const c18Wall = {
  bpm: 132, bar: 12, reverb: 0.36, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.17, role: 'lead' },
    { i: 'cello', v: 0.085, role: 'harmony', minIntensity: 0, pan: -0.22 },
    { i: 'cello', v: 0.1, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'piano', v: 0.085, role: 'harmony', minIntensity: 0, pan: 0.3 },
    { i: 'strings', v: 0.055, role: 'harmony', minIntensity: 0, pan: -0.35 },
    { i: 'cello', v: 0.1, role: 'harmony', minIntensity: 0, pan: 0.18 },
    { drums: true, v: 1.5, minIntensity: 0 },
    { drums: true, v: 0.42, minIntensity: 0 },
  ],
  sections: {
    a0: wallSec(WL.a, WALL_A),
    b0: wallSec(WL.b, WALL_B),
    a1: wallSec(WL.a, WALL_A1, { piano: 1, inner: 1 }),
    b1: wallSec(WL.b, WALL_B, { piano: 1, inner: 1 }),
    a2: wallSec(WL.a, WALL_A1, { piano: 1, inner: 1, low: CANON_A, big: GUST, last: 'k:4! tl:2 th:2 th:2 t:2' }),
    b2: wallSec(WL.b, WALL_B, { piano: 1, inner: 1, low: CANON_B, big: GUST, last: 'c:12!' }),
    call: [...Array(2).fill(rest(4, 12)), 'E2:12?~ E2:12?~ E2:12?~ E2:12?', ...Array(5).fill(rest(4, 12))],
  },
  form: ['a0', 'b0'],
  loopFrom: 0,
  phases: [
    { transpose: 0, tempo: 1, form: ['a0', 'b0'], loopFrom: 0 },
    { transpose: 0, tempo: 1.03, form: ['a1', 'b1'], loopFrom: 0 },
    { transpose: 0, tempo: 1.06, form: ['a2', 'b2'], loopFrom: 0 },
    { transpose: 0, tempo: 1.06, form: ['call'], loopFrom: 0 },
  ],
};

// ═════════════ c18_drift: 明るい 灰色（ト 66）═════════════
const DR = {
  A: ['Gsus4', 'F', 'C', 'G', 'G', 'F', 'Am', 'D'],
  B: ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'D'],
};
// 上がるだけ。下りて 来ないで、消える
const DRIFT_A = ['G4:6 D5:2 C5:4 D5:4', 'F5:4 A5:12', R, 'r:8 D5:4? B5:4?', 'B4:6 D5:2 E5:4 G5:4', 'A5:12 r:4', 'r:8 E5:4? A5:4?', 'D5:4? A5:12?'];
const DRIFT_CELLO = ['E3:12 G3:4', 'G3:8 C4:8', 'B3:12 A3:4', 'A3:12 r:4', 'G3:8 B3:8', 'E4:12 D4:4', 'C4:8 E4:8', 'A3:16'];
const DRIFT_C = ['G5:6 D6:2 C6:4 D6:4', 'F6:4 A6:12', R, R, 'B5:6 D6:2 E6:4 G6:4', 'A6:12 r:4', 'E6:8 C6:8', 'A5:16'];
const FLOW = 'r:4 0:2? 1:2? 2:2? 3:2? 4:4?'; // いつも 同じ 方へ
const c18Drift = {
  bpm: 66, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'piano', v: 0.2, role: 'lead', minIntensity: 0, send: 1.3 },
    { i: 'cello', v: 0.125, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { i: 'cello', v: 0.075, role: 'bass', minIntensity: 0, pan: 0.05 },
    { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: 0.3 },
    { i: 'piano', v: 0.085, role: 'harmony', minIntensity: 0, pan: 0.32, send: 1.5 },
    { i: 'strings', v: 0.055, role: 'harmony', minIntensity: 0, pan: -0.25, send: 1.5 },
  ],
  sections: {
    A: [bars(DRIFT_A), rest(8), bassLine(DR.A, '1:16?', { lo: 40, ...S }), pad(DR.A, { center: 64, ...S, mods: '?' }), arp(DR.A, [R, R, FLOW, R], { center: 67, ...S }), rest(8)],
    B: [bars(each(8, { 3: 'r:8 A5:4? D6:4?', 7: 'r:8 A5:4? D6:4?' })), bars(DRIFT_CELLO), bassLine(DR.B, '1:16?', { lo: 40, ...S }), pad(DR.B, { center: 67, ...S }), arp(DR.B, FLOW, { center: 67, ...S }), rest(8)],
    C: [bars(DRIFT_A), rest(8), bassLine(DR.A, '1:16?', { lo: 40, ...S }), pad(DR.A, { center: 64, ...S }), arp(DR.A, [R, R, FLOW, FLOW], { center: 67, ...S }), bars(DRIFT_C)],
  },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
};

// ═════════════ c18_wreck: かたむいた 5拍（ハ短調 100）═════════════
// 1 チェロの ふしと 足音 ／ 2 ＋ 弦と ピアノ ／ 3 ＋ 木の きしみと 鐘 ／ 4 ＋ 高い 弦と 太鼓
export const WRECK6_LEVELS = [0.4, 0.6, 0.8, 1];
export const WRECK6_LAYERS = [['cello', 'cello', 'cello'], ['strings', 'piano'], ['marimba', 'toll'], ['strings', 'drum']];
const WR = {
  A: ['Cm', 'Bb', 'Bb', 'Gm', 'Ab', 'Fm', 'Gm', 'Bb'],
  B: ['Eb', 'Bb', 'Fm', 'Cm', 'Ab', 'Eb', 'Fm', 'G'],
  C: ['Cm', 'Bb', 'Ab', 'G'],
};
const WRECK_A = ['C4:8! G4:4 F4:4 G4:4', 'Bb4:6 D5:14', 'D5:8 C5:4 Bb4:8', 'G4:16 r:4', 'Ab4:8! C5:4 Eb5:8', 'F5:8 Eb5:4 C5:8', 'D5:12 Bb4:8', 'D5:16 r:4'];
const WRECK_B = ['G4:8! Bb4:4 Eb5:8', 'F5:12 D5:8', 'C5:8 F5:4 Ab5:8', 'G5:12 Eb5:8', 'C5:8! Eb5:4 Ab5:8', 'G5:8 F5:4 Eb5:8', 'C5:8 Ab4:4 C5:8', 'D5:16 r:4'];
// 1小節に 1段
const WRECK_STEP = ['G5:12 C6:8', 'D6:16 r:4', 'C6:12 Eb6:8', 'D6:16 r:4'];
const B20 = { bar: 20 };
const TREAD = '1:4.! 5:4.? 8:4. 5:4.? 3:4.?'; // かたむいた 階段の 足音
const wreckSec = (prog, mel, { high, knock = 'r:4 2:2.? r:2 1:2.? r:2 r:4 3:2.? 2:2.?', tolls = {}, piano = 'r:8 2:4? 3:4? 4:4?', big = ['tl:12 t:8?', 'tl:8 t:4? R:4? R:4?'], last } = {}) => [
  bars(mel),
  bassLine(prog, TREAD, { lo: 48, ...F, ...B20 }),
  bassLine(prog, '1:12 1:8?', { lo: 36, ...F, ...B20 }),
  pad(prog, { center: 62, ...F, ...B20 }),
  arp(prog, piano, { center: 72, ...F, ...B20 }),
  arp(prog, knock, { center: 65, ...F, ...B20 }),
  bars(each(prog.length, tolls, R20)),
  high ? bars(high) : rest(prog.length, 20),
  drums(prog.length, big, { last }),
];
const c18Wreck = {
  bpm: 100, bar: 20, reverb: 0.42, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.165, role: 'lead', minIntensity: 0, pan: -0.08 },
    { i: 'cello', v: 0.075, role: 'harmony', minIntensity: 0, pan: 0.2 },
    { i: 'cello', v: 0.075, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'strings', v: 0.04, role: 'harmony', minIntensity: 0.55, pan: -0.32 },
    { i: 'piano', v: 0.09, role: 'harmony', minIntensity: 0.55, pan: 0.3 },
    { i: 'marimba', v: 0.1, role: 'harmony', minIntensity: 0.75, pan: 0.4 },
    { i: 'toll', v: 0.17, role: 'harmony', minIntensity: 0.75, pan: -0.3, send: 1.7 },
    { i: 'strings', v: 0.07, role: 'harmony', minIntensity: 0.95, pan: 0.12 },
    { drums: true, v: 0.36, minIntensity: 0.95 },
  ],
  sections: {
    A: wreckSec(WR.A, WRECK_A, { tolls: { 3: 'G3:20?', 7: 'F3:20?' } }),
    B: wreckSec(WR.B, WRECK_B, { high: ['G5:20', 'F5:12 Bb5:8', 'Ab5:12 C6:8', 'Eb6:12 C6:8', 'Eb6:20', 'Bb5:12 G5:8', 'Ab5:20', 'B5:12 D6:8'], tolls: { 0: 'Eb4:20?', 4: 'Ab3:20?' }, last: 'tl:4 t:4 t:4? th:4 th:4?' }),
    C: wreckSec(WR.C, Array(4).fill(R20), { high: WRECK_STEP, piano: '0:4 1:4? 2:4? 3:4? 4:4?', tolls: { 0: 'C4:20?', 2: 'Ab3:20?' }, big: ['tl:20', R20] }),
  },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
};

// ═════════════ c18_mid: 引きずる 物（ト短調 108）═════════════
export const MID6_PHASES = { drag: 0, drop: 1, lift: 2 };
const MD = {
  A: ['Gm', 'Gm', 'Eb', 'F', 'Gm', 'Gm', 'Cm', 'D'],
  B: ['Cm', 'Cm', 'Gm', 'Gm', 'Ab', 'Ab', 'D', 'D'],
  drop: ['Gm', 'Gm', 'Eb', 'Eb', 'Cm', 'Cm', 'Gm', 'Gm'],
  lift: ['Eb', 'F', 'Gm', 'Bb', 'Eb', 'F', 'Bb', 'D'],
};
const MID_A = ['G4:6! D5:2 C5:4 D5:4', 'F5:4 A5:12', 'G5:6! F5:2 Eb5:4 D5:4', 'C5:12 A4:4', 'Bb4:6! D5:2 G5:8', 'F5:4 D5:4 Bb4:8', 'Eb5:6! G5:2 C6:8', 'A5:12 r:4'];
const MID_B = ['Eb5:4! G5:4 C5:8', 'r:4 C5:4 Eb5:4 G5:4', 'D5:12! Bb4:4', 'r:4 Bb4:4 D5:4 G5:4', 'Ab5:8! Eb5:4 C5:4', 'Eb5:8 Ab5:8', 'A5:6! F#5:2 D5:8', 'F#5:8 A5:4 r:4'];
// のぼろうと しては、ソへ 引きもどされる
const MID_DROP = ['G4:6! D5:2 C5:8', R, 'G4:6! Eb5:2 C5:8', R, 'G4:6! Eb5:2 D5:8', R, 'G4:6! D5:2 F5:8', 'A5:8 r:8'];
const MID_LIFT = ['G4:2! Bb4:2 Eb5:4 G5:8', 'A4:2! C5:2 F5:4 A5:8', 'Bb4:2! D5:2 G5:4 Bb5:8', 'D5:2! F5:2 Bb5:4 D6:8', 'Eb6:6! D6:2 Bb5:8', 'C6:8 A5:8', 'D6:8 F6:8', 'D6:4 A5:8 r:4'];
const PIN = bars(Array(8).fill('G2:4! G2:4. G2:4. G2:4.')); // 釘づけの ソ
const midSec = (prog, mel, { drag = '1:6! 1:2. 1:4. 5:4.', grit = '0:2.! 0:2.? 1:2.? 0:2. 2:2.? 1:2.? 0:2. 1:2.?', inner = '', piano, tolls = {}, big = ['tl:6! tl:2 k:4 R:4', 'k:6 tl:2 t:4 R:2 R:2'], last } = {}) => [
  bars(mel),
  drag === PIN ? PIN : bassLine(prog, drag, { lo: 36, ...F }),
  grit ? arp(prog, grit, { center: 57, ...F }) : rest(prog.length),
  inner === null ? rest(prog.length) : pad(prog, { center: 64, ...F, mods: inner }),
  piano ? arp(prog, piano, { center: 72, ...F }) : rest(prog.length),
  bars(each(prog.length, tolls)),
  drums(prog.length, big, { last }),
];
const c18Mid = {
  bpm: 108, bar: 16, reverb: 0.34, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.19, role: 'lead', pan: 0.05 },
    { i: 'cello', v: 0.14, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'cello', v: 0.08, role: 'harmony', minIntensity: 0, pan: -0.28 },
    { i: 'strings', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.32 },
    { i: 'piano', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'toll', v: 0.2, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { drums: true, v: 0.44, minIntensity: 0 },
  ],
  sections: {
    A: midSec(MD.A, MID_A, { tolls: { 0: 'G3:16', 4: 'G3:16' }, last: 'k:4! tl:2 tl:2 t:4 th:2 th:2' }),
    B: midSec(MD.B, MID_B, { piano: 'r:8 2:4? 3:4?', tolls: { 2: 'G3:16', 6: 'D4:16' }, last: 'k:4! tl:2 tl:2 t:2 t:2 th:2 th:2' }),
    // 下ろした: 低い 音が 1つの 音に 釘づけ・和音が 消える
    drop: midSec(MD.drop, MID_DROP, { drag: PIN, grit: null, inner: null, tolls: { 0: 'G3:16!', 2: 'G3:16', 4: 'G3:16', 6: 'G3:16' }, big: ['k:16!', 'r:8 R:4? R:4?'] }),
    // 引き上げる: 下が 軽く なり、ふしが 上へ ぬける
    lift: midSec(MD.lift, MID_LIFT, { drag: '1:4! 5:4. 8:4. 5:4.', grit: '0:2 1:2? 2:2 1:2? 2:2 1:2? 2:2 1:2?', piano: '0:2 1:2? 2:2? 3:2? 2:2 3:2? 4:2? 3:2?', big: ['k:4! sh:4 s:4 sh:4', 'k:4 k:4? s:4 sh:4'], last: 'k:4! s:4 th:2 th:2 s:2 s:2' }),
  },
  form: ['A', 'B'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 0.92, form: ['drop'], loopFrom: 0 }, { transpose: 0, tempo: 1.12, form: ['lift'], loopFrom: 0 }],
};

// ═════════════ c18_boss: 引き寄せる 物（ニ短調 124）═════════════
export const EATER6_PHASES = { far: 0, near: 1, mouth: 2, after: 3 };
const EA = {
  A: ['Dm', 'C', 'Bb', 'Gm', 'Dm', 'Dm', 'Eb', 'A'],
  B: ['F', 'C', 'Gm', 'Dm', 'Bb', 'C', 'A', 'A'],
  near: ['Dm', 'Dm', 'Gm', 'Gm', 'Bb', 'Bb', 'Dm', 'Dm'],
  nearB: ['Dm', 'Dm', 'Bb', 'Bb', 'Gm', 'Gm', 'Am', 'Am'],
  after: ['Dm', 'C', 'Bb', 'C'],
};
const EATER_A = ['D5:6! A5:2 G5:4 A5:4', 'C6:4 E6:12', 'F6:6! D6:2 Bb5:8', 'D6:8 G5:8', 'A5:6! F5:2 D5:4 F5:4', 'A5:8 C6:4 E6:4', 'Eb6:6! D6:2 Bb5:4 G5:4', 'C#6:4 E6:4 A5:4 r:4'];
const EATER_B = ['C6:6! A5:2 F5:8', 'E6:6 C6:2 G5:8', 'D6:4! Bb5:4 G5:4 Bb5:4', 'A5:12 r:4', 'D6:6! F6:2 D6:4 Bb5:4', 'E6:6 G6:2 E6:8', 'C#6:4! A5:4 E5:4 A5:4', 'C#6:8 E6:4 r:4'];
// 1音おきに レへ もどる。とぶ 幅が、だんだん せまく なる
const EATER_NEAR = ['D5:4! A5:4 D5:4 G5:4', 'D5:4! F5:4 D5:4 E5:4', 'D5:4! Bb5:4 D5:4 A5:4', 'D5:4! G5:4 D5:4 F5:4', 'D5:4! Bb5:4 D5:4 G5:4', 'D5:4! F5:4 D5:4 E5:4', 'D5:2! A5:2 D5:2 G5:2 D5:2! F5:2 D5:2 E5:2', 'D5:2! F5:2 D5:2 E5:2 D5:2! Eb5:2 r:4'];
// のぼる ふしが、1回ごとに 短く 切れる
const EATER_NEAR_B = ['D5:6! A5:2 G5:4 A5:4', 'C6:4 E6:8 r:4', 'D5:6! A5:2 G5:4 A5:4', 'C6:8 r:8', 'D5:6! A5:2 G5:4 A5:4', R, 'D5:6! A5:2 G5:8', R];
// 出だしの 2音だけが、何度も 手を のばす
const EATER_MOUTH = ['D5:6! A5:2 r:8', R, 'D5:6! A5:2 C6:8', R, 'D5:6! A5:2 C6:4 E6:4', R, 'D5:6! A5:2 G5:4 A5:4', 'C6:4 E6:4 r:8'];
const EATER_MOUTH_B = [R, R, R, R, 'D5:6! A5:2 G5:4 A5:4', 'C6:4 E6:12', R, R];
const MOUTH_PAD = ['[D4 F4 A4]:16', '[Eb4 G4 Bb4]:16!', '[D4 F4 A4]:16', '[Eb4 G4 Bb4]:16!', '[F4 A4 C5]:16', '[Eb4 G4 Bb4]:16!', '[D4 F4 A4]:16', '[E4 A4 C5]:16!'];
const MOUTH_PAD_B = ['[D4 F4 A4]:16!', '[Eb4 G4 Bb4]:16', '[D4 F4 Bb4]:16!', '[Eb4 G4 C5]:16', '[D4 F4 A4]:16', '[E4 A4 C5]:16!', '[D4 F4 A4]:16', '[Eb4 G4 Bb4]:16!'];
const EATER_AFTER = ['D3:6 A3:2 G3:4 A3:4', 'C4:4 E4:12', 'D4:8 F4:8', 'A3:12 r:4'];
const PULL = bars(Array(8).fill('D2:2! D2:2? D2:2 D2:2? D2:2! D2:2? D2:2 D2:2?'));
const eaterSec = (prog, mel, { bass = '1:4! 1:2. 5:2. 8:4. 5:4.', saw = '0:2! 1:2? 2:2? 1:2? 0:2 1:2? 2:2? 1:2?', inner = '', piano, tolls = {}, big = ['k:4! th:2? t:2 k:4 s:4', 'k:4! t:4 k:2 k:2 s:4'], air = 'sh:2? sh:2? sh:2 sh:2? sh:2? sh:2? sh:2 sh:2?', last } = {}) => [
  bars(mel),
  bass === PULL ? PULL : bassLine(prog, bass, { lo: 36, ...F }),
  saw ? arp(prog, saw, { center: 57, ...F }) : rest(8),
  Array.isArray(inner) ? bars(inner) : pad(prog, { center: 64, ...F, mods: inner }),
  piano ? arp(prog, piano, { center: 74, ...F }) : rest(8),
  bars(each(8, tolls)),
  drums(8, big, { last }),
  drums(8, air),
];
const mouthSec = (mel, inner) => eaterSec(EA.near, mel, {
  bass: PULL, saw: null, inner, tolls: { 0: 'D3:16!', 2: 'D3:16', 4: 'D3:16', 6: 'D3:16' }, big: ['k:3! k:13?', 'k:3! k:9? tl:2 tl:2'],
  air: ['sh:2? sh:2? sh:2? sh:2? sh:2 sh:2 sh:2 sh:2', 'sh:1 sh:1 sh:1 sh:1 sh:1 sh:1 sh:1 sh:1 sh:1! sh:1! sh:1! sh:1! sh:1! sh:1! sh:1! sh:1!'],
});
const c18Boss = {
  bpm: 124, bar: 16, reverb: 0.32, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.2, role: 'lead', pan: 0.05 },
    { i: 'cello', v: 0.14, role: 'bass', minIntensity: 0 },
    { i: 'cello', v: 0.09, role: 'harmony', minIntensity: 0, pan: -0.28 },
    { i: 'strings', v: 0.055, role: 'harmony', minIntensity: 0, pan: 0.32 },
    { i: 'piano', v: 0.1, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'toll', v: 0.2, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { drums: true, v: 0.42, minIntensity: 0 },
    { drums: true, v: 1, minIntensity: 0 },
  ],
  sections: {
    A: eaterSec(EA.A, EATER_A, { piano: 'r:4 2:2? 3:2? 4:4? 3:4?', last: 'k:4! t:2 t:2 th:2 th:2 s:2 s:2' }),
    B: eaterSec(EA.B, EATER_B, { piano: '0:2 1:2? 2:2? 3:2? 4:2 3:2? 2:2? 1:2?', last: 'k:4! t:2 t:2 s:2 s:2 s:2 s:2' }),
    near: eaterSec(EA.near, EATER_NEAR, { bass: PULL, saw: null, tolls: { 0: 'D4:16', 4: 'D4:16' }, big: ['k:4! tl:4 k:4 tl:4', 'k:4! tl:4 k:2 k:2 tl:4'], last: 'k:2! k:2 k:2 k:2 tl:2 tl:2 tl:2 tl:2' }),
    nearB: eaterSec(EA.nearB, EATER_NEAR_B, { bass: PULL, saw: null, piano: 'r:8 4:2? 3:2? 2:2? 1:2?', tolls: { 0: 'D4:16', 4: 'D4:16' }, big: ['k:4! tl:4 k:4 tl:4', 'k:4! tl:4 k:2 k:2 tl:4'], last: 'k:4! t:2 t:2 tl:2 tl:2 tl:2 tl:2' }),
    // 息を すう … はく（2小節で 1回）
    mouth: mouthSec(EATER_MOUTH, MOUTH_PAD),
    mouthB: mouthSec(EATER_MOUTH_B, MOUTH_PAD_B),
    after: [rest(4), 'D2:16? C2:16? Bb1:16? G2:16?', bars(EATER_AFTER), pad(EA.after, { center: 64, ...F, mods: '?' }), bars([R, R, 'r:8 D5:4? F5:4?', 'r:8 C5:4? E5:4?']), rest(4), rest(4), rest(4)],
  },
  form: ['A', 'B'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1.03, form: ['near', 'nearB'], loopFrom: 0 }, { transpose: 0, tempo: 1.06, form: ['mouth', 'mouthB'], loopFrom: 0 }, { transpose: 0, tempo: 0.55, form: ['after'], loopFrom: 0 }],
  pinch: { n: 'D6:2 A5:2 D6:2 Eb6:2', i: 'piano', v: 0.05 },
};

// ═════════════ battle6: ふつうの 戦い（イ短調 152）═════════════
const BT = {
  intro: ['Am', 'G'],
  A: ['Am', 'Em', 'F', 'G', 'Am', 'Am', 'Dm', 'E'],
  B: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'E', 'E'],
  C: ['Am', 'Em', 'F', 'G'],
};
const BATTLE6_A = ['A4:3! E5:3 D5:2 E5:8', 'G5:4 B5:8 A5:4', 'A5:3! G5:3 F5:2 C5:8', 'D5:4 G5:4 B5:4 D6:4', 'C6:3! B5:3 A5:2 E5:8', 'A5:4 C6:4 E6:8', 'F6:4! E6:4 D6:4 A5:4', 'B5:8 G#5:4 r:4'];
const BATTLE6_B = ['C6:12! A5:4', 'B5:8 D6:8', 'B5:12! G5:4', 'E6:8 C6:8', 'F6:12! E6:4', 'D6:8 B5:8', 'G#5:4! B5:4 E6:8', 'D6:8 B5:4 r:4'];
const BATTLE6_LOW = ['A3:4! E4:4 D4:4 E4:4', 'G4:4 B4:12', 'A4:6 G4:2 F4:8', 'G4:4 B4:8 r:4'];
const LOW_A = ['r:8 A3:4 C4:4', 'B3:8 G3:8', 'C4:8 A3:8', 'B3:4 D4:4 G4:8', 'E4:8 C4:8', 'A3:4 C4:4 E4:8', 'D4:8 F4:8', 'E4:4 D4:4 B3:8'];
const battleSec = (prog, mel, { bass = '1:3! 1:3. 5:2. 8:3 5:3. 1:2.', keys = '0:2! 2:2? 1:2? 2:2 0:2? 2:2? 1:2 2:2?', low, inner, big = 'k:3! k:3 sh:2 s:4 k:2? sh:2', first, last } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 40, ...S }),
  arp(prog, keys, { center: 69, ...S }),
  low ? bars(low) : rest(prog.length),
  inner === undefined ? rest(prog.length) : pad(prog, { center: 62, ...S, mods: inner }),
  drums(prog.length, big, { first, last }),
];
const battle6 = {
  bpm: 152, bar: 16, reverb: 0.26, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.19, role: 'lead', pan: 0.05 },
    { i: 'cello', v: 0.13, role: 'bass', minIntensity: 0 },
    { i: 'piano', v: 0.11, role: 'harmony', minIntensity: 0, pan: 0.28 },
    { i: 'cello', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'strings', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.35 },
    { drums: true, v: 0.42, minIntensity: 0 },
  ],
  sections: {
    intro: battleSec(BT.intro, [R, 'r:8 B4:4 D5:4'], { first: 'k:4! r:4 tl:2 tl:2 t:4', last: 'k:4! tl:4 t:2 t:2 th:2 th:2' }),
    A: battleSec(BT.A, BATTLE6_A, { last: 'k:4! k:2 s:2 t:2 t:2 s:2 s:2' }),
    B: battleSec(BT.B, BATTLE6_B, { bass: '1:4! 5:4. 8:4 5:4.', inner: '', big: 'k:4! sh:2 sh:2? s:4 sh:2 k:2?', last: 'k:4! tl:2 tl:2 t:2 t:2 s:2 s:2' }),
    // チェロだけが 歌う
    C: battleSec(BT.C, Array(4).fill(R), { bass: '1:16', keys: '0:4? 2:4? 1:4? 2:4?', low: BATTLE6_LOW, big: 'k:8? sh:4? sh:4?', last: 'k:4! tl:2 tl:2 t:2 t:2 th:2 th:2' }),
    A2: battleSec(BT.A, [...BATTLE6_A.slice(0, 7), 'B5:4 G#5:4 E5:4 r:4'], { low: LOW_A, inner: '?', last: 'k:4! k:2 s:2 t:2 t:2 s:2 s:2' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c18_birds: いちばん 上（ニ 50）═════════════
// 鐘は 入れない（ここで 聞こえる 鐘は、遠くから 名前を 呼ぶ 音だけ ＝ sfx-c18a.js の c18a_call。浜の c18_drift も 同じ）
const BD = { B: ['Bm', 'C', 'G', 'D', 'Em', 'C', 'Am', 'D'] };
const BIRDS_A = ['D3:6 A3:2 G3:4 A3:4', 'C4:4 E4:12', R, R, 'D3:6 A3:2 C4:8', 'E4:4 G4:12', R, 'A3:4? E4:12?'];
const BIRDS_B = ['D5:6 A5:2 G5:4 A5:4', 'C6:4 E6:12', 'D6:8 B5:8', 'A5:12 r:4', 'G5:6 B5:2 E6:8', 'G6:12 E6:4', 'C6:8 E6:8', 'A5:16'];
const BIRDS_C = ['D5:6 A5:2 G5:4 A5:4', 'C6:4 E6:12', R, R, R, R];
const c18Birds = {
  bpm: 50, bar: 16, reverb: 0.7, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.14, role: 'lead', minIntensity: 0, pan: -0.1 },
    { i: 'strings', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.08 },
    { i: 'cello', v: 0.07, role: 'bass', minIntensity: 0 },
    { i: 'strings', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.3 },
    { i: 'piano', v: 0.14, role: 'harmony', minIntensity: 0, pan: 0.22, send: 1.5 },
  ],
  sections: {
    // 7.2秒の 無音（何も 鳴らない）→ 高い 弦が 1本だけ → また 無音
    hush: [rest(4), bars([R, 'r:8 A5:8?~', 'A5:16?', R]), rest(4), rest(4), rest(4)],
    A: [bars(BIRDS_A), rest(8), bars(each(8, { 0: 'D2:16?', 1: 'C2:16?', 4: 'D2:16?', 5: 'C2:16?', 6: 'G2:16?', 7: 'A2:16?' })), bars(each(8, { 4: '[D4 A4]:16?', 5: '[G4 C5]:16?', 6: '[G4 D5]:16?', 7: '[E4 A4]:16?' })), bars(each(8, { 2: 'r:8 G5:4? E6:4?', 7: 'r:12 E5:4?' }))],
    B: [bars(['r:8 F#3:8', 'G3:8 C4:8', 'B3:8 D4:8', 'F#4:12 r:4', 'E4:8 B3:8', 'C4:8 E4:8', 'E4:8 C4:8', 'A3:12 r:4']), bars(BIRDS_B), bassLine(BD.B, '1:16', { lo: 36, ...S }), wide(BD.B, 47, S), arp(BD.B, 'r:4 0:4? 2:4? 3:4?', { center: 72, ...S })],
    C: [rest(6), bars([R, R, 'E5:16?', R, R, R]), bars(each(6, { 0: 'D2:16?', 1: 'C2:12? r:4' })), rest(6), bars(BIRDS_C)],
  },
  form: ['hush', 'A', 'B', 'C'],
  loopFrom: 1,
};

for (const tr of [c18Title, c18Quiet, c18Wall, c18Drift, c18Wreck, c18Mid, c18Boss, battle6, c18Birds]) tr.ch = oldView(tr);
// テスト用: away … どの 曲の どこに「帰って 来ない ふし」が あるか
export const C18A_LINES = {
  away: {
    c18_title: [TITLE_A, TITLE_B, TITLE_END], c18_quiet: [QUIET_A], c18_wall: [WALL_A.slice(4), WALL_A1.slice(4), WALL_B.slice(12), CANON_A.slice(6)], c18_drift: [DRIFT_A, DRIFT_C], c18_wreck: [WRECK_A],
    c18_mid: [MID_A], c18_boss: [EATER_A, EATER_AFTER], battle6: [BATTLE6_A, BATTLE6_LOW], c18_birds: [BIRDS_A, BIRDS_B, BIRDS_C],
  },
  quietCut: QUIET_C, midDrop: MID_DROP, near: EATER_NEAR, flow: FLOW,
};
// 曲の id は maps/c18a-flags.js の C18A_TRACKS と 同じ（かえない）。battle6 は audio-scene.js の PART6_BATTLE
export const C18A_MUSIC = {
  c18_title: c18Title, c18_quiet: c18Quiet, c18_wall: c18Wall, c18_drift: c18Drift, c18_wreck: c18Wreck, c18_mid: c18Mid, c18_boss: c18Boss, battle6, c18_birds: c18Birds,
};
export const C18A_MUSIC_IDS = Object.keys(C18A_MUSIC);
