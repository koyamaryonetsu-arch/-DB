// 第6部 第1章 第4幕の 曲（audio.js が 前の 曲の 上に かぶせる。すべて この ゲームの オリジナル）※ ネタバレ注意（docs/part6/plan-c18d.md）
// 曲の せつめいと、場面・戦いの 係への 合図は docs/part6/music-c18d.md。音の 決まりは 第1〜3幕（audio-c18a.js〜c.js）と 同じ
//   しるし（題の 曲の 出だし AWAY6_MOTIF）は、どの 曲にも 1か所だけ。元の 音へ 帰る 曲は、この 幕には 無い
//
// ・c18d_doors … 一軒ずつ（ハ短調 72 ＝ 足音の 速さ）。5人の 低い 弦。だん 1〜3 戸が 開く（ちがう 楽器が 2小節だけ）／ 4 四十軒（40秒）。強さ doorsLevel(何軒目) で 弦が 1人ずつ やめる（16軒目で 無音）
// ・c18d_nest … 森（変イ 48）。枝の かすれと、木の 笛の 息だけ。だん 1 枝だけ ／ 2 しぜんに 消える
// ・c18d_trunk … 幹（変ホ 72）。ふしと、それを 上下 さかさに した ふし。しるし omote（風が 上がる 間）・ura（止まる 間）。合図が なければ 両方
// ・c18d_boss … 息づまり（変ロ短調 126）。胸の 風が 1 で 1枚、2 で もう1枚（m11・m12 〜 m41・m42）、だれかが 3 なら full。だん 1 帆が ゆるんだ ／ 2 息を 止めた ／ 3 半分より 後 ／ 4 終わった あと
// ・c18d_top … うろ（レ 60）。75秒に 音が 6つだけ
// ・c18d_end … 一羽（レ 60。ピアノ）。21秒めの さいごの 音が、元の 音の すぐ下（ド#）で 止まる
import { C9A_TOOLS } from './audio-c9a.js';
import { C18D_TRACKS, PART6_C18D_OPEN } from '../shared/maps/c18d-flags.js';

const { FLAT, bassLine, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const F = { sp: FLAT };
const R = 'r:16';
const each = (n, map, blank = R) => Array.from({ length: n }, (_, i) => map[i] || blank); // 決めた 小節だけ 書く（0 から）
const deg = (base, list, sign = 1) => list.map((b) => b.split(' ').map((x) => { // 「半音の 数:長さ」。sign -1 で 上下 さかさ
  const [n, len] = x.split(':');
  const m = base + sign * Number(n);
  return n === 'r' ? x : `${FLAT[m % 12]}${Math.floor(m / 12) - 1}:${len}`;
}).join(' ')).join(' ');

// 名前の 約束と 旗は maps/c18d-flags.js
export { C18D_TRACKS };
export const C18D_MUSIC_OPEN = PART6_C18D_OPEN;
export function hideC18dMusic(table, open = C18D_MUSIC_OPEN) {
  if (!open) for (const k of Object.values(C18D_TRACKS)) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ═════════════ c18d_doors: 一軒ずつ（ハ短調 72）═════════════
export const DOORS6_PHASES = { walk: 0, clock: 1, cloth: 2, lamp: 3, forty: 4 };
export const DOORS6_STRINGS = 5;
// 場面3: k 軒目（1〜16）に 着いた 時の 強さ。3軒ごとに 弦が 1人 やめて、16軒目には だれも いない
export const doorsLevel = (k) => Math.max(0, Math.min(DOORS6_STRINGS, Math.ceil((16 - Math.floor(Number(k) || 0)) / 3))) / DOORS6_STRINGS;
// 場面3-2 の 一つの 絵（sec 秒。早送りは 15）の 中で、2〜16軒目の 戸を たたく 時こく（秒）と 強さ。
//   1軒目（at: null）は 戸が もう 開いて いるので たたかない。二人の 礼の あと、戸が 静かに 閉まる 音を 近くで 1回 ＝ 音は 合わせて 十六
export const HOUSE6_SFX = { first: 'c18d_shimaru', far: 'c18d_ton_far' };
export const houses16 = (sec = 40) => Array.from({ length: 16 }, (_, i) => ({ house: i + 1, at: i === 0 ? null : Math.round((sec / 40) * (i < 3 ? 2 + (i - 1) * 8 : 17.5 + (i - 3) * 1.65) * 100) / 100, level: doorsLevel(i + 1) }));
const DO = { A: ['Cm', 'Cm', 'Ab', 'Bb', 'Cm', 'Gm', 'Ab', 'Fm'], B: ['Cm', 'Bb', 'Ab', 'Eb', 'Fm', 'Cm', 'Ab', 'Gm'], door: ['Cm', 'Bb'], forty: ['Cm', 'Bb', 'Ab', 'Eb', 'Fm', 'Cm', 'Ab', 'Bb', 'Cm', 'Gm', 'Fm', 'Gm'] };
const WALK_A = each(8, { 1: 'r:8 Eb4:4 D4:4', 2: 'C4:12 Eb4:4', 3: 'D4:16', 5: 'r:8 Bb3:4 D4:4', 6: 'Eb4:12 C4:4', 7: 'Ab3:16' });
// しるし（はじめの 2小節。1か所だけ）
const WALK_B = ['C3:6 G3:2 F3:4 G3:4', 'Bb3:4 D4:12', 'Eb4:8 C4:8', 'Bb3:16', 'Ab3:8 C4:8', 'Eb4:12 D4:4', 'C4:8 Ab3:8', 'G3:16'];
// 戸の 向こう（2小節ずつ）: 時計 7つ（木の 音）・青い びん（ガラス）・小さな 手（ピアノ 5つの 指）・弦・はじく 弦
const DOOR = {
  clock: ['G5:2 r:2 G5:2 r:2 G5:2 r:2 G5:2 r:2', 'F5:2 r:2 F5:2 r:2 F5:2 r:2 D5:4'],
  cloth: ['r:4 G5:4 Eb6:8', 'D6:4 F5:4 Bb5:8'],
  lamp: ['Eb5:2 F5:2 G5:2 Bb5:2 G5:8', 'F5:4 D5:12'],
};
const doorSec = (prog, tune, over = {}) => {
  const n = prog.length;
  return [
    tune ? bars(tune) : rest(n),
    bassLine(prog, ['1:4! 1:4? 5:4 1:4?', '1:4! 1:4? 8:4 5:4?'], { lo: 36, ...F }), // 足音
    guide(prog, 'x:8 x:8', { center: 53, ...F }), arp(prog, 'r:4 0:2 r:2 r:4 1:2 r:2', { center: 55, ...F }), pad(prog, { center: 55, ...F, mods: '?' }),
    ...['clock', 'cloth', 'lamp', 'high', 'pluck'].map((k) => (over[k] ? bars(over[k]) : rest(n))),
  ];
};
const c18dDoors = {
  bpm: 72, bar: 8, reverb: 0.42, fill: 0, night: {},
  parts: [
    { i: 'cello', v: 0.13, role: 'lead', minIntensity: 0.3, pan: -0.05 },
    { i: 'cello', v: 0.16, role: 'bass', minIntensity: 0.1, pan: 0 }, // さいごまで 残る 1人
    { i: 'cello', v: 0.07, role: 'harmony', minIntensity: 0.5, pan: -0.28 },
    { i: 'pizz', v: 0.12, role: 'harmony', minIntensity: 0.7, pan: 0.25 },
    { i: 'strings', v: 0.07, role: 'harmony', minIntensity: 0.9, pan: 0.35 },
    { i: 'marimba', v: 0.15, role: 'harmony', minIntensity: 0, pan: 0.2 },
    { i: 'glass', v: 0.18, role: 'harmony', minIntensity: 0, pan: -0.2, send: 1.4 },
    { i: 'piano', v: 0.18, role: 'harmony', minIntensity: 0, pan: 0.12, send: 1.2 },
    { i: 'strings', v: 0.09, role: 'harmony', minIntensity: 0, pan: -0.32 },
    { i: 'pizz', v: 0.17, role: 'harmony', minIntensity: 0, pan: 0.3 },
  ],
  sections: {
    A: doorSec(DO.A, WALK_A),
    B: doorSec(DO.B, WALK_B),
    clock: doorSec(DO.door, null, { clock: DOOR.clock }),
    cloth: doorSec(DO.door, null, { cloth: DOOR.cloth }),
    lamp: doorSec(DO.door, null, { lamp: DOOR.lamp }),
    // 四十軒（40秒）: 2小節ごとに ちがう 楽器。さいごの 2小節は、だれも 入らない（びんが もう 鳴らない）
    forty: doorSec(DO.forty, null, {
      lamp: each(12, { 0: 'r:4 Eb5:4 G5:8', 1: 'F5:4 D5:12' }), cloth: each(12, { 2: 'r:4 Eb5:4 C6:8', 3: 'Bb5:4 G5:12' }), high: each(12, { 4: 'Ab4:8 C5:8', 5: 'Eb5:12 r:4' }),
      clock: each(12, { 6: 'C5:4 Eb5:4 Ab5:8', 7: 'F5:4 D5:12' }), pluck: each(12, { 8: 'G4:4 Eb4:4 G4:8', 9: 'Bb4:4 D4:12' }),
    }),
  },
  form: ['A', 'B'],
  loopFrom: 0,
  phases: [['A', 'B'], ['clock', 'A', 'B'], ['cloth', 'A', 'B'], ['lamp', 'A', 'B'], ['forty', 'A', 'B']].map((form, i) => ({ transpose: 0, tempo: 1, form, loopFrom: i ? 1 : 0 })),
};

// ═════════════ c18d_nest: 森（変イ 48）═════════════
// 鳥の 声に 聞こえる 物は 入れない: 笛は 低い 所の 息だけ（シ♭4 より 上へ 行かない）。はねる・ふるえる 音も 使わない
export const NEST6_PHASES = { wood: 0, twigs: 1, fade: 2 };
export const NEST6_TOP = 70; // いちばん 高い 音（シ♭4）
const NEST_AIR = each(16, {
  1: '0:6 7:2 5:4 7:4', 2: '10:4 14:8 r:4', // しるし（1か所だけ）
  4: 'r:4 7:8 5:4', 5: '2:12 r:4', 7: 'r:8 10:8', 8: '7:4 5:8 r:4', 10: 'r:4 14:4 12:4 10:4', 11: '7:12 r:4', 13: '2:4 5:12', 14: 'r:4 10:4 7:8',
});
const TWIG = [ // 高さは 枝の 太さ（音の 高さには 聞こえない）
  ['r:3 G4:3? r:10', 'r:16', 'r:9 E4:2? D4:3 r:2', 'r:12 A4:4?', 'r:16', 'r:5 F4:4 r:7', 'r:14 C5:2?', 'G4:3? r:13'],
  ['r:16', 'r:7 C4:5? r:4', 'r:16', 'r:2 E4:2 r:12', 'r:10 B3:4? r:2', 'r:16', 'r:4 D4:3? E4:2 r:7', 'r:16'],
  ['r:11 C5:3? r:2', 'r:16', 'r:1 A4:2? r:13', 'r:16', 'r:6 B4:2 r:8', 'r:13 G4:3?', 'r:16', 'r:8 D5:2? r:6'],
];
const twigs = TWIG.map((t) => bars([...t, ...t.slice(3), ...t.slice(0, 3)]));
const c18dNest = {
  bpm: 48, bar: 4, reverb: 0.55, fill: 0, night: {},
  parts: [
    { i: 'breath', v: 0.2, role: 'lead', minIntensity: 0, pan: 0.05, send: 1.4 },
    { i: 'twig', v: 0.15, role: 'harmony', minIntensity: 0, pan: -0.45 },
    { i: 'twig', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.5 },
    { i: 'twig', v: 0.08, role: 'harmony', minIntensity: 0, pan: 0.1, send: 1.8 },
  ],
  sections: { wood: [deg(56, NEST_AIR), ...twigs], twigs: [rest(16), ...twigs], still: Array(4).fill(R) },
  form: ['wood'],
  loopFrom: 0,
  phases: [['wood'], ['twigs'], ['still']].map((form) => ({ transpose: 0, tempo: 1, form, loopFrom: 0 })),
};

// ═════════════ c18d_trunk: 幹（変ホ 72）═════════════
// 使う 音は 0・2・5・7・10 だけ。上下 さかさに しても おなじ 5つに なるので、表と 裏が いっしょに 鳴っても にごらない
export const TRUNK6_TAGS = { up: ['omote'], stop: ['ura'] };
const EB4 = 63;
export const TRUNK6_TUNE = {
  A: ['0:6 7:2 5:4 7:4', '10:4 14:12', '12:6 10:2 7:8', '5:4 7:12', '2:4 5:4 7:8', '10:12 7:4', '5:8 2:8', '7:12 r:4'], // しるし（はじめの 2小節。1か所だけ）
  B: ['r:4 7:4 10:8', '14:12 12:4', '10:8 7:8', '5:12 r:4', 'r:4 5:4 7:8', '10:8 12:8', '14:4 10:4 7:8', '2:12 r:4'],
  C: ['0:4 2:4 5:4 7:4', '10:4 12:4 14:4 r:4', '2:4 5:4 7:4 10:4', '12:4 14:4 17:4 r:4', '0:4 2:4 5:4 7:4', '10:4 12:4 14:4 r:4', '7:8 10:8', '5:12 r:4'], // 八つ 数えて、八つ目が 無い
};
const RISE = ['0:2? 2:2? 5:2? 7:2? 10:2? 12:2? 14:2? r:2', '2:2? 5:2? 7:2? 10:2? 12:2? 14:2? 17:2? r:2'];
const TB = [0, -2, 5, 7, 0, -2, 5, 7];
const DYAD = { 0: [-5, 2], '-2': [-7, 0], 5: [-7, 2], 7: [-5, 2] };
const trunkSec = (tune) => [
  deg(EB4, tune), deg(EB4, tune, -1), deg(EB4, tune.map((_, i) => RISE[i % 2])), deg(EB4, tune.map((_, i) => RISE[i % 2]), -1),
  deg(EB4 - 24, tune.map((_, i) => `${TB[i]}:4 r:4 ${TB[i]}:4? r:4`)), bars(tune.map((_, i) => `[${DYAD[TB[i]].map((x) => deg(EB4, [`${x}:1`]).split(':')[0]).join(' ')}]:16?`)),
  deg(EB4, tune.map((_, i) => (i % 2 ? 'r:16' : 'r:4 7:12?'))),
];
const c18dTrunk = {
  bpm: 72, bar: 8, reverb: 0.55, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.13, role: 'lead', minIntensity: 0, pan: 0.12, tag: 'omote' },
    { i: 'cello', v: 0.14, role: 'harmony', minIntensity: 0, pan: -0.12, tag: 'ura' },
    { i: 'marimba', v: 0.13, role: 'harmony', minIntensity: 0, pan: 0.32, tag: 'omote' },
    { i: 'marimba', v: 0.14, role: 'harmony', minIntensity: 0, pan: -0.32, tag: 'ura' },
    { i: 'pizz', v: 0.15, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'strings', v: 0.055, role: 'harmony', minIntensity: 0, pan: -0.38 },
    { i: 'breath', v: 0.13, role: 'harmony', minIntensity: 0, pan: 0.38, tag: 'omote', send: 1.4 },
  ],
  sections: { A: trunkSec(TRUNK6_TUNE.A), B: trunkSec(TRUNK6_TUNE.B), C: trunkSec(TRUNK6_TUNE.C) },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
};

// ═════════════ c18d_boss: 息づまり（変ロ短調 126）═════════════
export const IKI6_PHASES = { fight: 0, loose: 1, hold: 2, half: 3, after: 4 };
export const IKI6_TAGS = ['m11', 'm12', 'm21', 'm22', 'm31', 'm32', 'm41', 'm42', 'full']; // m＋人（1〜4）＋枚（1〜2）
const IK = {
  A: ['Bbm', 'Ab', 'Gb', 'Fm', 'Ebm', 'Bbm', 'Gb', 'F'],
  B: ['Gb', 'Ab', 'Db', 'Bbm', 'Ebm', 'Gb', 'Fm', 'F'],
  loose: ['Gb', 'Ab', 'Fm', 'Bbm', 'Gb', 'Ab', 'Db', 'F'],
  hold: ['Ebm', 'F'],
  after: ['Gb', 'Ab', 'Ebm', 'F'],
};
// しるし（はじめの 2小節。1か所だけ）
const IKI_A = ['Bb4:6! F5:2 Eb5:4 F5:4', 'Ab5:4 C6:12', 'Bb5:6! Gb5:2 Db5:8', 'C5:4 F5:4 Ab5:8', 'Gb5:6! Eb5:2 Bb5:8', 'Db6:8 F5:8', 'Gb5:4 Bb5:4 Db6:8', 'C6:8 A5:4 r:4'];
const IKI_B = ['Db6:4! Bb5:4 Gb5:8', 'Eb5:4 Ab5:4 C6:8', 'F5:6! Ab5:2 Db6:8', 'Bb5:4 F5:12', 'Eb5:4! Gb5:4 Bb5:8', 'Db6:8 Bb5:8', 'C6:4! Ab5:4 F5:8', 'A5:4 C6:8 r:4'];
const IKI_LOOSE = ['Db6:6! Bb5:2 Gb5:8', 'Eb6:6 C6:2 Ab5:8', 'F5:4! Ab5:4 C6:8', 'Db6:4 F6:12', 'Db6:6! Bb5:2 Gb5:8', 'Eb6:6 C6:2 Ab5:8', 'Ab5:4! Db6:4 F6:8', 'C6:4 A5:4 F5:4 r:4'];
// すう（だんだん 大きく）→ 止まる
const HALE = 'sh:2? sh:2? sh:2? sh:2 sh:2 sh:2! sh:2! r:2';
const ikiSec = (prog, { tune, low, chest = 1, inner = 0, bass = '1:2! 1:2. 1:4 5:2. 1:2. 8:4', wind = HALE, big, last }) => {
  const n = prog.length, c = (s) => (chest ? s : rest(n));
  return [
    tune ? bars(tune) : rest(n), bassLine(prog, bass, { lo: 34, ...F }),
    c(guide(prog, 'x:8 x:8', { center: 55, ...F })), c(arp(prog, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 1:2', { center: 53, ...F })),
    c(arp(prog, '0:4 1:4 2:4 1:4', { center: 62, ...F })), c(arp(prog, 'r:2 2:2 r:2 1:2 r:2 2:2 r:2 0:2', { center: 74, ...F })),
    c(guide(prog, 'x:16', { center: 67, ...F })), c(guide(prog, 'x:8 x:8', { center: 74, ...F })),
    c(arp(prog, '0:2! r:2 1:2 r:2 0:2! r:2 2:2 r:2', { center: 57, ...F })), c(arp(prog, '2:2 1:2 0:2 1:2 2:2 1:2 0:2 1:2', { center: 69, ...F })),
    c(arp(prog, '0:1 r:1 0:1 r:1 0:1 r:1 0:1 r:1 1:1 r:1 1:1 r:1 1:1 r:1 1:1 r:1', { center: 81, ...F })),
    low ? bars(low) : rest(n), inner ? pad(prog, { center: 60, ...F }) : rest(n), drums(n, wind), big ? drums(n, big, { last }) : rest(n),
  ];
};
const IKI_BEAT = ['k:4! r:4 k:2 tl:2 s:4', 'k:4! tl:4 k:4 s:2 tl:2'];
const c18dBoss = {
  bpm: 126, bar: 16, reverb: 0.38, fill: 0, night: {},
  parts: [
    { i: 'strings', v: 0.15, role: 'lead', pan: 0.05 },
    { i: 'cello', v: 0.14, role: 'bass', minIntensity: 0, pan: 0 },
    { i: 'cello', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.35, tag: 'm11' }, // 1人め（左）
    { i: 'cello', v: 0.08, role: 'harmony', minIntensity: 0, pan: -0.4, tag: 'm12' },
    { i: 'piano', v: 0.12, role: 'harmony', minIntensity: 0, pan: -0.15, tag: 'm21' }, // 2人め
    { i: 'piano', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.18, tag: 'm22' },
    { i: 'strings', v: 0.07, role: 'harmony', minIntensity: 0, pan: 0.18, tag: 'm31' }, // 3人め
    { i: 'strings', v: 0.07, role: 'harmony', minIntensity: 0, pan: 0.2, tag: 'm32' },
    { i: 'pizz', v: 0.14, role: 'harmony', minIntensity: 0, pan: 0.38, tag: 'm41' }, // 4人め（右）
    { i: 'marimba', v: 0.09, role: 'harmony', minIntensity: 0, pan: 0.4, tag: 'm42' },
    { i: 'glass', v: 0.09, role: 'harmony', minIntensity: 0, pan: 0, tag: 'full' }, // だれかの 胸が いっぱい
    { i: 'cello', v: 0.14, role: 'harmony', minIntensity: 0, pan: -0.1 },
    { i: 'strings', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.3 },
    { drums: true, v: 1.5, minIntensity: 0 },
    { drums: true, v: 0.42, minIntensity: 0 },
  ],
  sections: {
    A: ikiSec(IK.A, { tune: IKI_A, big: IKI_BEAT, last: 'k:4! tl:4 s:2 t:2 t:2 s:2' }),
    B: ikiSec(IK.B, { tune: IKI_B, big: IKI_BEAT, last: 'k:4! tl:4 t:2 t:2 th:2 th:2' }),
    // 帆が ゆるんだ: 風の 音が 流れて、ふしが 広がる
    loose: ikiSec(IK.loose, { tune: IKI_LOOSE, low: ['Bb3:8 Db4:8', 'C4:8 Eb4:8', 'Ab3:8 C4:8', 'Db4:12 F4:4', 'Bb3:8 Db4:8', 'C4:8 Eb4:8', 'F4:8 Db4:8', 'C4:12 r:4'], inner: 1, wind: 'sh:2 sh:2? sh:2 sh:2? sh:2 sh:2? sh:2 sh:2?', big: ['k:4! k:2 s:2 k:4 s:4', 'k:4 k:4 s:4! k:2 s:2'], last: 'k:4! s:4 t:2 t:2 s:2 s:2' }),
    // 息を 止めた: 胸の 音も 止まる。心臓だけ
    hold: ikiSec(IK.hold, { chest: 0, bass: '1:16?', wind: R, big: 'k:2 k:2? r:12' }),
    after: ikiSec(IK.after, { chest: 0, low: ['Db4:12? Bb3:4?', 'C4:12? r:4', 'Gb3:8? Eb3:8?', 'C4:12? r:4'], bass: '1:16?', inner: 1, wind: R }),
  },
  form: ['A', 'B'],
  loopFrom: 0,
  phases: [[1, ['A', 'B']], [1, ['loose']], [1, ['hold']], [1.08, ['A', 'B']], [0.5, ['after']]].map(([tempo, form]) => ({ transpose: 0, tempo, form, loopFrom: 0 })),
};

// ═════════════ c18d_top: うろ（レ 60。75秒に 音が 6つ）═════════════
// しるしの 6つの 音だけ。[はじまる 秒, 音, のばす 秒]: 鳥が 見え始める・鳥・フウラが 歩き出す・目が 開く・隣に 座る・二羽が 外を 向く（72秒で 消える）
export const TOP6_NOTES = [[10, 'D3', 8], [18, 'A3', 8], [30, 'G3', 8], [40, 'A3', 9], [54, 'C4', 7], [61, 'E4', 11]];
const TOP_LINE = (() => { let t = 0; const out = []; for (const [s, n, len] of TOP6_NOTES) { if (s > t) out.push(`r:${(s - t) * 4}`); out.push(`${n}:${len * 4}?`); t = s + len; } out.push(`r:${(80 - t) * 4}`); return out.join(' '); })();
const c18dTop = {
  bpm: 60, bar: 16, reverb: 0.7, fill: 0, night: {},
  parts: [{ i: 'strings', v: 0.06, role: 'lead', minIntensity: 0, pan: 0, send: 1.6 }],
  sections: { A: [TOP_LINE], still: [R] },
  form: ['A', 'still'],
  loopFrom: 1,
};

// ═════════════ c18d_end: 一羽（レ 60。ピアノ）═════════════
export const END6_LAST = 21; // さいごの 音が 鳴る 秒（この 音を 4秒 聞いてから 暗く して、c18_title へ）
const c18dEnd = {
  bpm: 60, bar: 16, reverb: 0.55, fill: 0, night: {},
  parts: [
    { i: 'piano', v: 0.17, role: 'lead', minIntensity: 0, pan: 0.06, send: 1.3 },
    { i: 'piano', v: 0.15, role: 'bass', minIntensity: 0, pan: -0.06, send: 1.2 },
  ],
  sections: {
    // しるし（はじめの 2小節）→ 下りて 来て、ミ → 元の 音を とびこして、すぐ下の ド#。レは 鳴らさない（つぎの c18_title が レから 始まる）
    A: [
      bars(['D4:6 A4:2 G4:4 A4:4', 'C5:6 E5:10', 'E5:4 C5:4 A4:8', 'G4:4 A4:4 C5:8', 'A4:6 G4:2 E4:8', 'r:4 C#4:12']),
      bars(['D2:4? A2:12?', 'C3:4? G3:12?', 'A2:4? E3:12?', 'C3:4? G3:12?', 'A2:4? E3:12?', R]),
    ],
    still: [R, R],
  },
  form: ['A', 'still'],
  loopFrom: 1,
};

for (const tr of [c18dDoors, c18dNest, c18dTrunk, c18dBoss, c18dTop, c18dEnd]) tr.ch = oldView(tr);
export const C18D_MUSIC = { c18d_doors: c18dDoors, c18d_nest: c18dNest, c18d_trunk: c18dTrunk, c18d_boss: c18dBoss, c18d_top: c18dTop, c18d_end: c18dEnd };
export const C18D_MUSIC_IDS = Object.keys(C18D_MUSIC);
