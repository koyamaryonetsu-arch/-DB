// 第6部 第2章 第1幕の 曲（audio.js が 前の 曲の 上に かぶせる。すべて この ゲームの オリジナル）※ ネタバレ注意（docs/part6/plan-c19.md）
// 曲の せつめいと、場面・戦いの 係への 合図は docs/part6/music-c19a.md。しるし（AWAY6_MOTIF）は 1曲に 1か所・元の 音へ 帰る 曲は 無い（第1章と 同じ）
//
// ・c19_sea … 根の 海（ミ 52 ＝ こぐ 速さ）。低い 弦と、1小節 おくれて 下を ついて 来る 影。強さ 0.25 で 低い 弦 一つだけ
// ・c19_tane … 種の 島（ド 84）。五つの 土地の 曲の 出だしが、ちがう 長さで くり返して ずれる。強さ 0.2 ずつ で 土地が 一つずつ ふえる
// ・c19_ame … 雨の 島（レ♭ 63）。間の 多い ピアノ。雨は 入って いない（雨は まわりの 音 rain19 = music-rain19.js）
// ・c19_boss … ねこそぎ・ながあめ（変イ短調 138 4分の3）。だん 1 今だ ／ 2 半分より 後 ／ 3 終わった あと。しるしは C19_TAGS
// ・c19_tooru … 息が 通る（ド 60。種が 舞う 絵の 58秒に 合わせた 1回だけ）。行ったきりの ふしが、二音だけ 帰る
import { C9A_TOOLS } from './audio-c9a.js';
import { C19A_TRACKS, PART6_C19A_OPEN } from '../shared/maps/c19a-flags.js';

const { FLAT, bassLine, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const R = 'r:16';
export { C19A_TRACKS };
export const C19A_MUSIC_OPEN = PART6_C19A_OPEN;
export function hideC19aMusic(table, open = C19A_MUSIC_OPEN) {
  if (!open) for (const k of Object.values(C19A_TRACKS)) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
const name = (m) => `${FLAT[m % 12]}${Math.floor(m / 12) - 1}`;
const deg = (base, line) => line.trim().split(/\s+/).map((x) => { const [n, len] = x.split(':'); return n === 'r' ? x : `${name(base + Number(n))}:${len}`; }).join(' '); // 「半音の 数:長さ」
const lenOf = (line) => line.trim().split(/\s+/).reduce((a, x) => a + parseFloat(x.split(':')[1]), 0);
const cycle = (line, total, gap = 0) => { // おなじ ふしを、長さ total に 入る だけ くり返す（のこりは 休み）
  const n = Math.floor((total - gap) / lenOf(line)), left = total - gap - n * lenOf(line);
  return [gap && `r:${gap}`, ...Array(n).fill(line), left && `r:${left}`].filter(Boolean).join(' ');
};
const timed = (list, total, k = 4) => { // [はじまる 秒, 音, のばす 秒, しるし]（1秒 ＝ k）
  let t = 0; const out = [];
  for (const [s, n, len, m = ''] of list) { if (s * k > t) out.push(`r:${s * k - t}`); out.push(`${n}:${len * k}${m}`); t = (s + len) * k; }
  if (total * k > t) out.push(`r:${total * k - t}`);
  return out.join(' ');
};

// ═════════════ c19_sea: 根の 海（ミ 52）═════════════
export const SEA19_SHADOW = 16; // 影は 1小節 おくれて、1オクターブ 下を 行く
const E4 = 64;
const SEA = {
  A: ['r:4 0:8 2:4', '7:12 5:4', 'r:4 10:8 7:4', '5:14 r:2', 'r:4 2:8 5:4', '7:8 12:8', '10:12 7:4', '2:14 r:2'],
  B: ['0:6 7:2 5:4 7:4', '10:4 14:12', 'r:8 12:8', '10:12 7:4', 'r:4 5:8 7:4', '10:8 7:8', '5:4 2:12', '7:14 r:2'], // しるし（はじめの 2小節。1か所だけ。影は ここだけ のばす）
};
const SEA_BASS = { A: [0, 0, 5, 5, -2, 0, 5, -5], B: [0, 5, 5, 0, -2, 5, -2, -5] };
const shadow = (tune, prev) => { const l = [prev[7], ...tune.slice(0, 7)]; return tune[0].startsWith('0:6') ? [l[0], '7:16', '5:16', ...l.slice(3)] : l; };
const seaSec = (tune, prev, roots) => [
  deg(E4 - 12, tune.join(' ')), deg(E4 - 36, roots.map((r) => `${r}:4 r:12`).join(' ')), // こぐ ひと かき。のこりは 間
  deg(E4 - 24, shadow(tune, prev).join(' ')), bars(roots.map((r) => `[${name(E4 + r - 5)} ${name(E4 + r + (r === -2 || r === -5 ? 0 : 2))}]:16?`)),
  deg(E4 + 12, roots.map((r, i) => (i % 2 ? 'r:10 7:6?' : 'r:16')).join(' ')),
];
const c19Sea = {
  bpm: 52, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.15, role: 'lead', minIntensity: 0.4, pan: 0.08 },
    { i: 'cello', v: 0.19, role: 'bass', minIntensity: 0, pan: 0 }, // さいごの 一つ（6-1 さざ波）
    { i: 'cello', v: 0.09, role: 'harmony', minIntensity: 0.5, pan: -0.15, send: 1.5 },
    { i: 'strings', v: 0.045, role: 'harmony', minIntensity: 0.6, pan: 0.3 },
    { i: 'glass', v: 0.07, role: 'harmony', minIntensity: 0.8, pan: -0.35, send: 1.6 },
  ],
  sections: { A: seaSec(SEA.A, SEA.B, SEA_BASS.A), B: seaSec(SEA.B, SEA.A, SEA_BASS.B) },
  form: ['A', 'B'], loopFrom: 0,
};

// ═════════════ c19_tane: 種の 島（ド 84）═════════════
// 前の 冒険の 土地の 曲（この ゲームの 曲）の 出だしの 形を、同じ 5つの 音（0・2・5・7・10）に そろえた 物。長さが ぜんぶ ちがうので、同じ 重なり方に ならない
export const TANE19_LANDS = {
  desert: { i: 'cello', base: 60, line: '-5:2 0:2 2:3 5:1 7:6 10:2 7:4 5:4 2:12 r:8' }, // 砂漠（44）
  field: { i: 'pizz', base: 72, line: '0:2 2:2 5:2 7:4 r:2 5:2 2:4 r:10' }, // 野原（28）
  snow: { i: 'glass', base: 72, line: '0:2 2:2 7:4 12:6 10:2 7:4 5:8 r:24' }, // 雪原（52）
  sea: { i: 'piano', base: 60, line: '-5:4 0:2 5:4 2:2 0:4 -5:6 -2:4 2:8 r:2' }, // 海（36）
  jungle: { i: 'marimba', base: 60, line: '0:3 2:3 5:2 7:3 5:3 2:2 r:16' }, // 森（32）
};
const TANE = 28 * 16, L19 = TANE19_LANDS, DES = L19.desert.line;
const TANE_ROOT = [0, 0, -2, -2, 5, 5, 0, 0, -5, -5, -2, -2, 5, 5]; // 2小節ずつ
const c19Tane = {
  bpm: 84, bar: 16, reverb: 0.45, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.14, role: 'lead', minIntensity: 0, pan: -0.1 },
    { i: 'cello', v: 0.13, role: 'bass', minIntensity: 0.5, pan: 0 },
    { i: 'pizz', v: 0.15, role: 'harmony', minIntensity: 0.3, pan: 0.35 },
    { i: 'marimba', v: 0.1, role: 'harmony', minIntensity: 0.6, pan: -0.4 },
    { i: 'piano', v: 0.12, role: 'harmony', minIntensity: 0.8, pan: 0.15 },
    { i: 'glass', v: 0.09, role: 'harmony', minIntensity: 1, pan: -0.2, send: 1.5 },
    { i: 'strings', v: 0.04, role: 'harmony', minIntensity: 0.6, pan: 0.2 },
  ],
  sections: {
    A: [
      deg(60, cycle(DES, 176)) + ' ' + deg(60, '0:6 7:2 5:4 7:4 10:4 14:20 r:8') + ' ' + deg(60, cycle(DES, TANE - 176 - 48)), // しるし（まん中で 1か所だけ）
      deg(36, TANE_ROOT.map((r) => `${r}:12? r:4 ${r + 7}:8? r:8`).join(' ')),
      deg(L19.field.base, cycle(L19.field.line, TANE, 8)), deg(L19.jungle.base, cycle(L19.jungle.line, TANE, 20)),
      deg(L19.sea.base, cycle(L19.sea.line, TANE, 32)), deg(L19.snow.base, cycle(L19.snow.line, TANE, 44)),
      TANE_ROOT.map((r) => `[${name(60 + r)} ${name(60 + r + 7)}]:32?`).join(' '),
    ],
  },
  form: ['A'], loopFrom: 0,
};

// ═════════════ c19_ame: 雨の 島（レ♭ 63）═════════════
const AM = { A: ['Bbm7', 'Gb', 'Ebm7', 'Ab', 'Bbm7', 'Gb', 'Db', 'Ab'], B: ['Gb', 'B', 'Gb', 'Ab', 'Ebm7', 'Bbm7', 'Gb', 'Ab'] };
// ピアノは、どの 小節も どこかで 手を 止める（雨が 降って いる 間は、そこに 雨が 聞こえる。やんだ 後は、間だけが のこる）
const AME_A = ['r:4 F5:4 Db5:8', 'r:8 Bb4:4 Db5:4', 'Gb5:6 r:10', 'r:4 Eb5:4 C5:8', 'r:4 Db5:4 Ab5:8', 'r:6 Gb5:2 Bb4:8', 'F5:4 r:12', 'r:8 Eb5:8'];
const AME_B = ['Db4:6 Ab4:2 Gb4:4 Ab4:4', 'B4:4 Eb5:12', 'r:8 Db5:4 Bb4:4', 'Eb5:6 r:10', 'r:4 Gb5:4 Db5:8', 'r:8 F5:4 Ab5:4', 'Bb5:4 r:4 Gb5:8', 'r:4 Eb5:12']; // しるし（はじめの 2小節。1か所だけ）
const ameSec = (prog, tune, low, air) => [
  bars(tune), bars(low), pad(prog, { center: 58, sp: FLAT, mods: '?' }), bars(air), bassLine(prog, '1:16?', { lo: 36, sp: FLAT }),
];
const c19Ame = {
  bpm: 63, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'piano', v: 0.17, role: 'lead', minIntensity: 0, pan: 0.08, send: 1.2 },
    { i: 'piano', v: 0.12, role: 'harmony', minIntensity: 0, pan: -0.1, send: 1.2 },
    { i: 'strings', v: 0.04, role: 'harmony', minIntensity: 0.7, pan: 0.3 },
    { i: 'glass', v: 0.075, role: 'harmony', minIntensity: 0.9, pan: -0.3, send: 1.6 },
    { i: 'cello', v: 0.1, role: 'bass', minIntensity: 0.6, pan: 0 },
  ],
  sections: {
    A: ameSec(AM.A, AME_A, ['Bb2:4? F3:12?', 'Gb2:4? Db3:12?', 'Eb3:4? Bb3:12?', 'Ab2:4? Eb3:12?', 'Bb2:4? F3:12?', 'Gb2:4? Db3:12?', 'Db3:4? Ab3:12?', 'Ab2:4? Eb3:12?'], [R, 'r:12 Db6:4?', R, R, 'r:12 F5:4?', R, 'r:8 Ab5:8?', R]),
    B: ameSec(AM.B, AME_B, ['Gb2:4? Db3:12?', 'B2:4? Gb3:12?', 'Gb2:4? Db3:12?', 'Ab2:4? Eb3:12?', 'Eb3:4? Bb3:12?', 'Bb2:4? F3:12?', 'Gb2:4? Db3:12?', 'Ab2:4? Eb3:12?'], [R, R, 'r:12 Gb5:4?', 'r:8 Ab5:8?', R, R, R, 'r:8 C6:8?']),
  },
  form: ['A', 'B'], loopFrom: 0,
};

// ═════════════ c19_boss: ねこそぎ・ながあめ（変イ短調 138 4分の3）═════════════
export const BOSS19_PHASES = { fight: 0, open: 1, fast: 2, after: 3 };
//   me1・me2・me3 … その 所の 芽が 出て いる ／ mi1・mi2・mi3 … 実が なって いる ／ hige … ひげが のびた ／ big … 実の 力を もつ 人が いる ／ zaa … どしゃ降り ／ kami … つぎが 雷
export const C19_TAGS = ['me1', 'me2', 'me3', 'mi1', 'mi2', 'mi3', 'hige', 'big', 'zaa', 'kami'];
const BP = {
  A: ['Abm', 'Gb', 'E', 'Ebm', 'Dbm', 'Abm', 'E', 'Eb'], B: ['E', 'Gb', 'B', 'Abm', 'Dbm', 'E', 'Ebm', 'Eb'],
  open: ['E', 'Gb', 'B', 'Ebm', 'E', 'Gb', 'Dbm', 'Eb'], after: ['E', 'Gb', 'Dbm', 'Eb'],
};
const BT = {
  A: ['Ab4:4! Eb5:2 Db5:3 Eb5:3', 'Gb5:4 Bb5:8', 'Ab5:4! E5:2 B5:6', 'Bb5:6 Gb5:6', 'Ab5:4! E5:2 Db6:6', 'B5:6 Eb5:6', 'E5:4 Ab5:4 B5:4', 'Bb5:8 G5:2 r:2'], // しるし（はじめの 2小節。1か所だけ）
  A2: ['Eb5:4! B5:2 Ab5:6', 'Bb5:4 Gb5:2 Db6:6', 'B5:4! Ab5:2 E5:6', 'Gb5:4 Bb5:8', 'Db6:4! Ab5:2 E5:6', 'Eb6:6 B5:6', 'Ab5:4 B5:4 E6:4', 'Eb6:8 Bb5:2 r:2'],
  B: ['B5:6! E5:6', 'Db6:4 Bb5:8', 'Gb5:4! B5:2 Eb6:6', 'Eb6:4 B5:8', 'E6:6! Db6:6', 'B5:4 Ab5:8', 'Bb5:4! Gb5:2 Eb5:6', 'G5:6 Bb5:4 r:2'],
  B2: ['E5:3! Ab5:3 B5:6', 'Gb5:3 Bb5:3 Db6:6', 'Eb6:6! B5:6', 'Eb5:12', 'E5:3! Ab5:3 Db6:6', 'E6:8 B5:4', 'Bb5:6 Gb5:6', 'Eb5:4 G5:4 r:4'],
  open: ['B5:12!', 'Db6:8 Bb5:4', 'Eb6:12!', 'Gb5:6 Bb5:6', 'Ab5:4! B5:4 E6:4', 'Db6:12', 'E5:4! Ab5:4 Db6:4', 'Bb5:8 r:4'],
};
const O = { bar: 12, sp: FLAT };
const bossSec = (prog, { tune, bass = '1:2! 1:2 5:2 1:2 8:2 5:2', beat = 'k:4! tl:2 s:2 tl:2 t:2', last = 'k:4! t:2 t:2 s:2 s:2', on = 1, low = 0 }) => {
  const n = prog.length, z = rest(n, 12), c = (s) => (on ? s : z);
  return [
    tune ? bars(tune) : z, bassLine(prog, bass, { lo: 32, ...O }), low ? pad(prog, { center: 58, ...O }) : z,
    c(arp(prog, '0:2 r:4 0:2 r:4', { center: 56, ...O })), c(arp(prog, 'r:2 1:2 r:4 1:2 r:2', { center: 62, ...O })), c(arp(prog, 'r:4 2:2 r:4 2:2', { center: 68, ...O })),
    c(arp(prog, '0:2 1:2 2:2 1:2 0:2 1:2', { center: 68, ...O })), c(arp(prog, 'r:1 1:2 2:2 0:2 1:2 2:2 1:1', { center: 74, ...O })), c(arp(prog, '2:4 1:4 0:4', { center: 81, ...O })),
    c(guide(prog, 'x:6 x:6', { center: 44, ...O })), c(guide(prog, 'x:12', { center: 63, ...O })), c(arp(prog, '0:1 0:1 1:1 1:1 2:1 2:1 1:1 1:1 0:1 0:1 1:1 1:1', { center: 66, ...O })),
    c(arp(prog, '0:12', { center: 52, ...O })), beat ? drums(n, beat, { bar: 12, last }) : z,
  ];
};
const BOSS_TAG = [['pizz', 0.13, 'me1', -0.4], ['pizz', 0.12, 'me2', 0], ['pizz', 0.12, 'me3', 0.4], ['marimba', 0.09, 'mi1', -0.4], ['marimba', 0.08, 'mi2', 0.05], ['glass', 0.09, 'mi3', 0.4], ['cello', 0.13, 'hige', -0.2], ['cello', 0.1, 'big', 0.2], ['strings', 0.075, 'zaa', -0.3], ['toll', 0.12, 'kami', 0]];
const c19Boss = {
  bpm: 138, bar: 12, reverb: 0.36, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.16, role: 'lead', pan: 0.05 },
    { i: 'cello', v: 0.15, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'strings', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.3 },
    ...BOSS_TAG.map(([i, v, tag, pan]) => ({ i, v, role: 'harmony', minIntensity: 0, pan, tag })),
    { drums: true, v: 0.42, minIntensity: 0 },
  ],
  sections: {
    A: bossSec(BP.A, { tune: BT.A }), A2: bossSec(BP.A, { tune: BT.A2 }), B: bossSec(BP.B, { tune: BT.B }), B2: bossSec(BP.B, { tune: BT.B2 }),
    open: bossSec(BP.open, { tune: BT.open, low: 1, bass: '1:4! 5:4 8:4', beat: 'k:4! s:4 k:2 s:2', last: 'k:4! s:4 t:2 s:2' }),
    after: bossSec(BP.after, { on: 0, low: 1, bass: '1:12?', beat: null }),
  },
  form: ['A', 'A2', 'B', 'B2'], loopFrom: 0,
  phases: [[1, ['A', 'A2', 'B', 'B2']], [1, ['open']], [1.08, ['A', 'A2', 'B', 'B2']], [0.5, ['after']]].map(([tempo, form]) => ({ transpose: 0, tempo, form, loopFrom: 0 })),
};

// ═════════════ c19_tooru: 息が 通る（ド 60。1秒 ＝ 1小節）═════════════
// 種が 舞う 絵（cut_e_mau）の 秒: 0 五つの 土地の ふしが 1つずつ 終わる・3 何も 起こらない・7 おくの 息・10 綿毛 一つ・15 二つ、十…・24 うず・36 ハコベ・43 静か → 58
export const TOORU19 = { ends: 0, still: 3, breath: 7, one: 10, rise: 15, whirl: 24, back: 37, quiet: 44, end: 64 };
const P5 = [0, 2, 5, 7, 10, 12, 14, 17, 19, 22, 24];
const spin = (from, to, step, base, f) => { const out = []; for (let i = 0, t = from; t < to - 1e-9; i++, t += step) { const d = f(i, (t - from) / (to - from)); if (d !== null) out.push([t, name(base + P5[Math.max(0, Math.min(10, d))]), step, '?']); } return out; };
const T64 = TOORU19.end;
const c19Tooru = {
  bpm: 60, bar: 4, reverb: 0.65, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.13, role: 'lead', minIntensity: 0, pan: 0.05, send: 1.2 },
    { i: 'cello', v: 0.15, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'breath', v: 0.2, role: 'harmony', minIntensity: 0, pan: 0, send: 1.4 },
    { i: 'glass', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.25, send: 1.6 },
    { i: 'pizz', v: 0.13, role: 'harmony', minIntensity: 0, pan: 0.35 },
    { i: 'marimba', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.4 },
    { i: 'piano', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.15, send: 1.3 },
    { i: 'cello', v: 0.08, role: 'harmony', minIntensity: 0, pan: -0.15 },
  ],
  sections: {
    A: [
      // しるし（行ったきりの ふし。1か所だけ）→ うずの 上で のばして → 二音だけ、帰る（シ♭・ソ。元の 音 ドまでは 帰らない）
      timed([[24, 'C4', 2.5], [26.5, 'G4', 1], [27.5, 'F4', 1.5], [29, 'G4', 2], [31, 'Bb4', 2], [33, 'D5', 4], [37, 'Bb4', 3], [40, 'G4', 5]], T64),
      timed([[7, 'C2', 3, '?'], [15, 'C2', 5, '?'], [20, 'F2', 4, '?'], [24, 'C2', 4], [28, 'F2', 3], [31, 'Bb1', 2], [33, 'Bb1', 3], [36, 'F2', 4, '?'], [40, 'C2', 4, '?']], T64),
      timed([[7, 'C3', 3], [10.5, 'G3', 2.5, '?'], [24, 'G3', 6], [30, 'Bb3', 6], [36, 'G3', 5, '?'], [46, 'D3', 4, '?'], [53, 'G3', 5, '?'], [58, 'D3', 5, '?']], T64),
      timed([[2.25, 'D5', 0.75, '?'], [10.5, 'G4', 4, '?'], [16, 'D5', 1.5, '?'], [18.5, 'G5', 1.5, '?'], [21, 'F5', 1, '?'], [22, 'G5', 1, '?'], [23, 'Bb5', 1, '?'], ...spin(24, 36, 1, 60, (i) => [8, 7, 5, 9][i % 4]), [46, 'G5', 3, '?']], T64),
      timed([[0.75, 'F4', 0.75], ...spin(16, 24, 0.5, 60, (i, u) => (i % 4 === 1 && u < 0.4 ? null : [2, 4, 3, 5, 4, 6][i % 6] + Math.round(u * 2))), ...spin(24, 35, 0.5, 60, (i) => [3, 5, 4, 6][i % 4])], T64),
      timed([[1.25, 'G4', 0.75], ...spin(19, 24, 0.25, 48, (i, u) => (i % 3 === 2 && u < 0.5 ? null : [0, 2, 3, 5, 4, 3][i % 6] + Math.round(u * 3))), ...spin(24, 36, 0.25, 48, (i, u) => [3, 4, 5, 6, 5, 4][i % 6] + Math.round(u * 3)), ...spin(36, 41, 0.5, 60, (i, u) => (u > 0.5 && i % 2 ? null : [5, 4, 3, 2][i % 4]))], T64),
      timed([[1.75, 'Bb3', 0.75], [15, 'G4', 1, '?'], [17, 'D5', 1, '?'], ...spin(20, 24, 0.5, 60, (i) => [3, 4, 6, 5][i % 4]), ...spin(24, 36, 0.5, 60, (i, u) => [0, 3, 6, 4, 8, 6][i % 6] + Math.round(u * 2)), [39, 'D5', 2, '?'], [42, 'Bb4', 2, '?'], [48, 'F4', 4, '?']], T64),
      timed([[0, 'D4', 0.75], [24, 'G3', 4], [28, 'C4', 3], [31, 'F3', 5], [36, 'C4', 4, '?'], [40, 'G3', 4, '?']], T64),
    ],
    still: Array(8).fill('r:4'),
  },
  form: ['A', 'still'], loopFrom: 1,
};

for (const tr of [c19Sea, c19Tane, c19Ame, c19Boss, c19Tooru]) tr.ch = oldView(tr);
export const C19A_MUSIC = { c19_sea: c19Sea, c19_tane: c19Tane, c19_ame: c19Ame, c19_boss: c19Boss, c19_tooru: c19Tooru };
export const C19A_MUSIC_IDS = Object.keys(C19A_MUSIC);
