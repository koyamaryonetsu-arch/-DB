// 第6部 第2章 第2幕の 曲（audio.js が 前の 曲の 上に かぶせる。すべて この ゲームの オリジナル）※ ネタバレ注意（docs/part6/plan-c19b.md）
// 曲の せつめいと、場面・戦いの 係への 合図は docs/part6/music-c19b.md。しるし（AWAY6_MOTIF）は 1曲に 1か所・元の 音へ 帰る 曲は 無い（第1章・第1幕と 同じ）
//
// ・c19_oto … 音の 島（ロ 56）。とても 少ない ピアノ。1.6秒 おくれて、同じ 音が ガラスで 小さく 返り、もう 1.6秒 あとに もっと 遠くで 返る。強さ 0.5 では 返る 音だけが ぬける
// ・c19_kemuri … 夕けむりの 島（イ長調 76 4分の3）。強さ 0.4 で チェロ・はじく 低音・ピアノだけ。台所の 音は 入れない
// ・c19_boss2 … 鳴りやまず・くすぶり（嬰ヘ短調 112 4分の4。3＋3＋2 の きざみ）。だん 1 今だ ／ 2 半分より 後 ／ 3 終わった あと。しるしは C19B_TAGS
// ・c19_hoshi … 初めての 夜（変ト 68）。はじめの 32秒（intro）で 一つの 音から ふえ、64秒の 輪に 入る。重ねの 長さは どれも 輪を 割り切るので、つなぎ目で とぎれない
// ・c19_iki … 四つの 息（ト 60。1回だけ 64秒）。低い 弦 → ピアノ → ガラス → 弦と、息ごとに 1つずつ ふえる
import { C9A_TOOLS } from './audio-c9a.js';
import { C19B_TRACKS, PART6_C19B_OPEN } from '../shared/maps/c19b-flags.js';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const R = 'r:16';
export { C19B_TRACKS };
export const C19B_MUSIC_OPEN = PART6_C19B_OPEN;
export function hideC19bMusic(table, open = C19B_MUSIC_OPEN) {
  if (!open) for (const k of Object.values(C19B_TRACKS)) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
const nameIn = (sp) => (m) => `${sp[m % 12]}${Math.floor(m / 12) - 1}`;
const deg = (base, line, sp = SHARP) => line.trim().split(/\s+/).map((x) => { const [n, len] = x.split(':'); return n === 'r' ? x : `${nameIn(sp)(base + Number(n))}:${len}`; }).join(' '); // 「半音の 数:長さ」
// [はじまる 所, 音, 長さ, しるし] を、from から to まで（k … 1 の 長さ）
const place = (list, from, to, k = 1) => {
  let t = from; const out = [];
  for (const [s, n, len, m = ''] of list) { if (s > t) out.push(`r:${(s - t) * k}`); out.push(`${n}:${len * k}${m}`); t = s + len; }
  if (to > t) out.push(`r:${(to - t) * k}`);
  return out.join(' ');
};

// ═════════════ c19_oto: 音の 島（ロ 56）═════════════
export const OTO19_LATE = 6; // 返る までの 長さ（16分音符 6つ ＝ 1.6秒）。2回目は その 倍
const OTO = [
  '7:6 r:10', 'r:8 5:4 10:4', R, '2:6 r:4 5:6', 'r:8 7:8', R, '0:6 7:2 5:4 7:4', '10:4 14:12', // しるし（7・8小節め。1か所だけ）
  R, 'r:4 7:6 r:6', '12:4 10:12', R, '5:4 2:4 r:8', 'r:8 -5:8', 'r:4 2:4 7:8', R,
].join(' ');
const late = (line, n) => { // おなじ ふしを n だけ おくらせる（さいごの 休みを けずる）
  const l = line.split(' '), last = l.pop(), left = parseFloat(last.split(':')[1]) - n;
  if (!last.startsWith('r') || left < 0) throw new Error('c19_oto: last must rest');
  return [`r:${n}`, ...l, left && `r:${left}`].filter(Boolean).join(' ');
};
const OTO_LOW = { 0: 5, 4: 2, 8: 10, 12: 7 };
const c19Oto = {
  bpm: 56, bar: 16, reverb: 0.5, fill: 0, night: {},
  parts: [
    { i: 'piano', v: 0.19, role: 'lead', minIntensity: 0, pan: -0.05, send: 0.35 }, // 近い 音は、ひびきを 少なく
    { i: 'cello', v: 0.07, role: 'bass', minIntensity: 0, pan: 0.05, send: 0.5 },
    { i: 'glass', v: 0.085, role: 'harmony', minIntensity: 0.8, pan: 0.45, send: 1.6 },
    { i: 'glass', v: 0.042, role: 'harmony', minIntensity: 0.8, pan: -0.6, send: 2 },
  ],
  sections: { A: [deg(61, OTO), Array.from({ length: 16 }, (_, i) => (i in OTO_LOW ? deg(37, `${OTO_LOW[i]}:16`) : R)).join(' '), deg(61, late(OTO, OTO19_LATE)), deg(61, late(OTO, OTO19_LATE * 2))] },
  form: ['A'], loopFrom: 0,
};

// ═════════════ c19_kemuri: 夕けむりの 島（イ長調 76 4分の3）═════════════
const W = { bar: 12, sp: SHARP };
const KC = {
  A: ['A', 'F#m7', 'D', 'E', 'A', 'C#m', 'D', 'E7'], A2: ['A', 'F#m7', 'D', 'E', 'Bm7', 'E7', 'D', 'E'],
  B: ['E', 'F#m7', 'A', 'D', 'Bm7', 'C#m', 'D', 'E7'], B2: ['F#m7', 'C#m', 'D', 'A', 'Bm7', 'E', 'D', 'E7'],
};
const KT = {
  A: ['E4:4 C#4:4 E4:4', 'A4:8 B4:4', 'F#4:4 E4:4 D4:4', 'E4:8 r:4', 'E4:4 C#4:4 E4:4', 'G#4:8 B4:4', 'A4:6 F#4:6', 'E4:8 G#4:4'],
  A2: ['A4:4 E4:4 A4:4', 'C#5:8 A4:4', 'B4:4 F#4:4 A4:4', 'G#4:8 r:4', 'D5:4 C#5:4 B4:4', 'G#4:6 B4:6', 'F#4:4 A4:8', 'B3:4 E4:8'],
  B: ['B3:6 F#4:2 E4:4', 'F#4:4 A4:8', 'C#5:12', 'r:4 A4:4 F#4:4', 'D5:8 B4:4', 'G#4:8 E4:4', 'F#4:4 E4:4 D4:4', 'E4:8 r:4'], // しるし（はじめの 3小節。1か所だけ）
  B2: ['A4:4 C#5:8', 'B4:4 G#4:8', 'F#4:4 D5:4 A4:4', 'C#5:8 E4:4', 'D4:4 F#4:4 B4:4', 'B4:8 G#4:4', 'A4:8 F#4:4', 'E4:8 r:4'],
};
const kemSec = (k) => [
  bars(KT[k]), bassLine(KC[k], ['1:4 r:8', '1:4 r:4 5:4?'], { lo: 38, ...W }), comp(KC[k], ['r:4 x:4? x:4?', 'r:4 x:8?'], { center: 57, ...W }),
  guide(KC[k], 'x:12', { center: 66, ...W }), pad(KC[k], { center: 54, mods: '?', ...W }), bassLine(KC[k], '1:12?', { lo: 33, ...W }),
  bars(KC[k].map((_, i) => (i % 4 === 3 ? 'E4:12?' : 'r:12'))), // けむりの 息（4小節に 1度）
];
const c19Kemuri = {
  bpm: 76, bar: 12, reverb: 0.4, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.17, role: 'lead', minIntensity: 0, pan: 0.05 },
    { i: 'pizz', v: 0.16, role: 'bass', minIntensity: 0, pan: -0.05 },
    { i: 'piano', v: 0.09, role: 'harmony', minIntensity: 0.3, pan: -0.25 },
    { i: 'strings', v: 0.055, role: 'harmony', minIntensity: 0.6, pan: 0.35 },
    { i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0.6, pan: -0.35 },
    { i: 'cello', v: 0.08, role: 'harmony', minIntensity: 0.8, pan: 0 },
    { i: 'breath', v: 0.1, role: 'harmony', minIntensity: 0.9, pan: 0.2, send: 1.4 },
  ],
  sections: { A: kemSec('A'), A2: kemSec('A2'), B: kemSec('B'), B2: kemSec('B2') },
  form: ['A', 'A2', 'B', 'B2'], loopFrom: 0,
};

// ═════════════ c19_boss2: 鳴りやまず・くすぶり（嬰ヘ短調 112）═════════════
export const BOSS19B_PHASES = { fight: 0, open: 1, fast: 2, after: 3 };
//   nari 鳴りやまずとの 戦い（ガラスが、同じ 音を 3度、だんだん 小さく 返す）／ oto3 三つ 重なった 人が いる ／ mimi 耳を すまして いる
//   kusu くすぶりとの 戦い（けむりの 息と、火の 小さな はぜ）／ aka 火が 赤い ／ kemu けむりが 二つとも ボスに
export const C19B_TAGS = ['nari', 'oto3', 'mimi', 'kusu', 'aka', 'kemu'];
const BP = {
  A: ['F#m', 'E', 'D', 'C#m', 'F#m', 'A', 'Bm', 'C#'], B: ['D', 'E', 'F#m', 'C#m', 'D', 'E', 'Bm', 'C#'],
  open: ['D', 'E', 'A', 'F#m', 'D', 'E', 'Bm', 'E'], after: ['D', 'A', 'Bm', 'E'],
};
const BT = {
  A: ['F#4:3! C#5:3 B4:4 C#5:6', 'E5:6! G#5:10', 'D5:3! E5:3 F#5:10', 'E5:6 C#5:10', 'A4:3! C#5:3 F#5:10', 'E5:6 C#5:4 A4:6', 'D5:3! F#5:3 B4:4 F#4:6', 'G#4:6 C#5:4 F5:6'], // しるし（はじめの 2小節。1か所だけ）
  A2: ['C#5:3! F#5:3 E5:4 C#5:6', 'B4:6 G#4:6 B4:4', 'A4:3! D5:3 F#5:10', 'G#5:6 E5:10', 'F#5:3! E5:3 C#5:4 A4:6', 'C#5:6 E5:10', 'B4:3! D5:3 F#5:4 D5:6', 'C#5:10 r:6'],
  B: ['A4:6! F#4:6 A4:4', 'B4:10 E5:6', 'C#5:6! A4:6 C#5:4', 'G#4:16', 'D5:6! A4:6 D5:4', 'E5:10 G#5:6', 'F#5:6! D5:6 B4:4', 'C#5:10 r:6'],
  B2: ['F#5:6! D5:6 A4:4', 'G#4:6 B4:10', 'A4:6! C#5:6 F#5:4', 'E5:10 C#5:6', 'D5:3! D5:3 F#5:10', 'E5:3! E5:3 B4:10', 'D5:6 F#5:6 D5:4', 'F5:6 G#4:4 r:6'],
  open: ['F#5:12! A4:4', 'G#4:8 B4:8', 'C#5:12! E5:4', 'A4:16', 'D5:8! F#5:8', 'E5:12 B4:4', 'D5:6 B4:6 D5:4', 'B4:12 r:4'],
};
const bossSec = (prog, { tune, bass = '1:3! 1:3 5:2 1:3! 1:3 8:2', riff = 'l:3.! l:3. h:2. l:3.! l:3. h:2.', beat = 'k:3! k:3? s:4! tl:2? k:2 s:2?', last = 'k:3! k:3? s:2! s:2 tl:2 t:2 s:2', on = 1, calm = 0 }) => {
  const n = prog.length, z = rest(n), c = (s) => (on ? s : z);
  return [
    tune ? bars(tune) : z, bassLine(prog, bass, { lo: 33 }), riff ? comp(prog, riff, { center: 54 }) : z, pad(prog, { center: 61, mods: '?' }),
    c(calm ? z : arp(prog, ['2:3! 2:3 2:3? r:7', 'r:4 1:3! 1:3 1:3? r:3'], { center: 74 })), c(calm ? z : arp(prog, '0:2! 0:2 0:2? r:2 1:2! 1:2 1:2? r:2', { center: 79 })), c(calm ? z : guide(prog, 'x:16', { center: 80, span: 5 })),
    c(guide(prog, 'x:12 r:4', { center: 57 })), c(arp(prog, ['r:3 0:1 r:5 1:1 0:1 r:5', 'r:6 2:1 r:1 0:1 r:7'], { center: 61 })), c(arp(prog, '0:1! 1:1 2:1 0:1! 1:1 2:1 1:1! 2:1 0:1! 1:1 2:1 0:1! 1:1 2:1 1:1! 2:1', { center: 66 })), c(guide(prog, 'r:4 x:12', { center: 69 })),
    beat ? drums(n, beat, { last }) : z,
  ];
};
const BOSS_TAG = [['glass', 0.13, 'nari', 0.4], ['glass', 0.09, 'oto3', -0.4], ['strings', 0.05, 'mimi', 0], ['breath', 0.2, 'kusu', -0.3], ['marimba', 0.14, 'kusu', 0.35], ['pizz', 0.1, 'aka', 0.15], ['breath', 0.16, 'kemu', 0.4]];
const c19Boss2 = {
  bpm: 112, bar: 16, reverb: 0.34, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.21, role: 'lead', pan: 0.05 },
    { i: 'cello', v: 0.13, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'piano', v: 0.13, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'strings', v: 0.035, role: 'harmony', minIntensity: 0, pan: 0.3 },
    ...BOSS_TAG.map(([i, v, tag, pan]) => ({ i, v, role: 'harmony', minIntensity: 0, pan, tag })),
    { drums: true, v: 0.4, minIntensity: 0 },
  ],
  sections: {
    A: bossSec(BP.A, { tune: BT.A }), A2: bossSec(BP.A, { tune: BT.A2 }), B: bossSec(BP.B, { tune: BT.B }), B2: bossSec(BP.B, { tune: BT.B2 }),
    open: bossSec(BP.open, { tune: BT.open, calm: 1, bass: '1:4! 5:4 8:4 5:4', riff: 'x:8! x:8', beat: 'k:4! tl:2 s:2! k:4 s:4!', last: 'k:4! s:4! t:2 t:2 s:4' }),
    after: bossSec(BP.after, { on: 0, bass: '1:16?', riff: null, beat: null }),
  },
  form: ['A', 'A2', 'B', 'B2'], loopFrom: 0,
  phases: [[1, ['A', 'A2', 'B', 'B2']], [1, ['open']], [1.1, ['A', 'A2', 'B', 'B2']], [0.5, ['after']]].map(([tempo, form]) => ({ transpose: 0, tempo, form, loopFrom: 0 })),
};

// ═════════════ c19_hoshi: 初めての 夜（変ト 68）═════════════
// 時間は 16分音符。-144〜0 が はじめの 1回だけの 所（intro）、0〜288 が 輪（sky）。重ねは [くり返しの 長さ, 入る 時, 中み] で、長さは どれも 288 を 割り切る
export const HOSHI19 = { intro: 144, sky: 288 };
const AB = 68;
const HOSHI_LEAD = {
  intro: [[-144, 5, 12], [-120, 5, 12], [-96, 5, 8], [-84, 7, 12], [-60, 5, 12], [-36, 10, 8], [-24, 7, 12]], // 一つの 音から
  sky: [[4, 5, 4], [8, 7, 8], [16, 10, 12], [36, 12, 4], [40, 10, 4], [44, 5, 16], [72, 0, 6], [78, 7, 2], [80, 5, 4], [84, 7, 4], [88, 10, 4], [92, 14, 16], // しるし（まん中。1か所だけ）
    [120, 12, 8], [128, 7, 4], [132, 10, 12], [156, 5, 4], [160, 7, 4], [164, 10, 8], [172, 12, 14], [192, 10, 6], [198, 7, 6], [204, 5, 12], [228, 2, 4], [232, 5, 4], [236, 7, 16], [264, 5, 12], [280, 7, 8]],
};
export const HOSHI19_LAYERS = [
  { i: 'glass', v: 0.085, min: 0, pan: -0.45, send: 1.5, every: 36, at: -112, base: AB, notes: [[4, 12, 6], [22, 17, 6]] },
  { i: 'piano', v: 0.09, min: 0.4, pan: 0.25, send: 1.2, every: 32, at: -72, base: AB, notes: [[6, 0, 6], [24, -5, 6]] },
  { i: 'cello', v: 0.1, min: 0.3, pan: 0, role: 'bass', every: 144, at: -72, base: AB - 36, notes: [[0, 10, 36], [36, 10, 36], [72, 5, 36], [108, 7, 24], [132, 7, 12, '?']] }, // 長い 音は 早めに 切れる ので、低い 弦と 弦の 弾き直しを ずらす（いっしょに だまらない）
  { i: 'pizz', v: 0.1, min: 0.6, pan: 0.45, send: 1.3, every: 48, at: -60, base: AB, notes: [[10, 10, 4, '?'], [34, 14, 4, '?']] },
  { i: 'strings', v: 0.04, min: 0.6, pan: 0.15, every: 144, at: -60, base: AB - 12, notes: [[0, [-2, 5], 18], [18, [0, 7], 36], [54, [0, 7], 36], [90, [-2, 5], 30], [120, [-2, 5], 24]] },
  { i: 'glass', v: 0.055, min: 0.9, pan: 0.6, send: 1.8, every: 96, at: -48, base: AB, notes: [[14, 19, 6], [46, 22, 6], [78, 14, 6]] },
  { i: 'marimba', v: 0.07, min: 0.9, pan: -0.25, send: 1.2, every: 72, at: -36, base: AB, notes: [[28, 7, 3, '?'], [31, 12, 3, '?'], [62, 2, 4, '?']] },
];
const flat = nameIn(FLAT), tone = (base, d) => (Array.isArray(d) ? `[${d.map((x) => flat(base + x)).join(' ')}]` : flat(base + d));
const wheel = (o, from, to) => { // 輪の 中の どこで 切っても、同じ 所に 同じ 音
  const out = [];
  for (let c = Math.floor(from / o.every) * o.every; c < to; c += o.every) for (const [s, d, len, m] of o.notes) if (c + s >= Math.max(from, o.at) && c + s < to) out.push([c + s, tone(o.base, d), Math.min(len, to - c - s), m]);
  return place(out, from, to);
};
const leadOf = (k, from, to) => place(HOSHI_LEAD[k].map(([s, d, len]) => [s, tone(AB, d), len]), from, to);
const c19Hoshi = {
  bpm: 68, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [{ i: 'piano', v: 0.16, role: 'lead', minIntensity: 0, pan: -0.05, send: 1.2 }, ...HOSHI19_LAYERS.map((o) => ({ i: o.i, v: o.v, role: o.role || 'harmony', minIntensity: o.min, pan: o.pan, ...(o.send ? { send: o.send } : {}) }))],
  sections: {
    intro: [leadOf('intro', -HOSHI19.intro, 0), ...HOSHI19_LAYERS.map((o) => wheel(o, -HOSHI19.intro, 0))],
    sky: [leadOf('sky', 0, HOSHI19.sky), ...HOSHI19_LAYERS.map((o) => wheel(o, 0, HOSHI19.sky))],
  },
  form: ['intro', 'sky'], loopFrom: 1,
};

// ═════════════ c19_iki: 四つの 息（ト 60。1秒 ＝ 4つ）═════════════
export const IKI19 = { at: [0, 14, 28, 42], end: 64 }; // 息の はじまる 秒（吸う 5秒・はく 6秒・間）
const sec = (list) => place(list, 0, IKI19.end, 4);
const c19Iki = {
  bpm: 60, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.16, role: 'lead', minIntensity: 0, pan: 0.05, send: 1.2 },
    { i: 'cello', v: 0.12, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'breath', v: 0.2, role: 'harmony', minIntensity: 0, pan: 0, send: 1.4 },
    { i: 'piano', v: 0.11, role: 'harmony', minIntensity: 0, pan: -0.35, send: 1.2 }, // 2つめの 息から
    { i: 'glass', v: 0.075, role: 'harmony', minIntensity: 0, pan: 0.4, send: 1.6 }, // 3つめから
    { i: 'strings', v: 0.06, role: 'harmony', minIntensity: 0, pan: -0.1, send: 1.2 }, // 4つめから
  ],
  sections: {
    A: [
      sec([[2, 'G3', 2], [4, 'D4', 4], [8, 'C4', 3], [16, 'C4', 2], [18, 'D4', 2], [20, 'F4', 4], [24, 'D4', 2.5], [30, 'D4', 2], [32, 'F4', 2], [34, 'G4', 4], [38, 'F4', 1.5], [39.5, 'D4', 1.5],
        [43, 'G3', 1.5], [44.5, 'D4', 0.5], [45, 'C4', 1], [46, 'D4', 1], [47, 'F4', 1.5], [48.5, 'A4', 5.5], [54, 'F4', 2.5], [56.5, 'D4', 3.5]]), // しるし（四つめの 息。1か所だけ）
      sec([[2, 'G2', 8, '?'], [16, 'F2', 9, '?'], [30, 'C2', 10, '?'], [43, 'G2', 5.5], [48.5, 'D2', 5.5], [54, 'C2', 7, '?']]),
      sec([[0, 'G3', 5, '?'], [5, 'D3', 6], [14, 'C4', 5, '?'], [19, 'F3', 6], [28, 'D4', 5, '?'], [33, 'G3', 6], [42, 'D4', 5], [47, 'A3', 7], [54, 'F3', 7, '?']]),
      sec([[15, 'F3', 1, '?'], [16, 'C4', 1, '?'], [17, 'F4', 1], [18, 'G4', 5], [23, 'C4', 3, '?'], [29, 'C4', 1, '?'], [30, 'G4', 1], [31, 'C5', 1], [32, 'D5', 5], [37, 'G4', 3, '?'], [43, 'D4', 1], [44, 'G4', 1], [45, 'A4', 1], [46, 'D5', 2.5], [48.5, 'F4', 1], [49.5, 'A4', 1], [50.5, 'D5', 3.5], [54, 'C5', 2, '?'], [56, 'G4', 4, '?']]),
      sec([[30.5, 'G5', 1, '?'], [31.5, 'A5', 1, '?'], [32.5, 'D6', 4], [37.5, 'C6', 3, '?'], [43.5, 'G5', 1, '?'], [44.5, 'A5', 1], [45.5, 'C6', 1], [46.5, 'D6', 2], [49, 'A5', 2], [51.5, 'F5', 2, '?'], [55, 'G5', 3, '?'], [59, 'D6', 3, '?']]),
      sec([[43, '[G3 D4]', 5.5], [48.5, '[A3 F4]', 5.5], [54, '[C4 G4]', 6, '?']]),
    ],
    still: Array(6).fill(R),
  },
  form: ['A', 'still'], loopFrom: 1, // さいごは 無音の まま まつ（1回だけ）
};

for (const tr of [c19Oto, c19Kemuri, c19Boss2, c19Hoshi, c19Iki]) tr.ch = oldView(tr);
export const C19B_MUSIC = { c19_oto: c19Oto, c19_kemuri: c19Kemuri, c19_boss2: c19Boss2, c19_hoshi: c19Hoshi, c19_iki: c19Iki };
export const C19B_MUSIC_IDS = Object.keys(C19B_MUSIC);
