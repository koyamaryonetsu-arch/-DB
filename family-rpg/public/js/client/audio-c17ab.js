// 第5部「名もない大地」第3章 第1幕「とびらの中」・第2幕「ねむる卵の船」の 曲（第159回。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part5.md の「実装メモ: 曲（第3章）」。すべて この ゲームの オリジナル。楽器の 決まりは audio-c15a.js（弦と オルゴールは つかわない）
//
// ・c17a … 板の 葉が 風で 鳴る 森（ニ長調 80）。右と 左の 風鈴は 7歩ごとと 5歩ごと。はやさが ちがうので、同じ 鳴り方に なかなか もどらない。はぐるまや 工場の 音は つかわない
//     はじめに 1回だけ、中からの 返事（へたな「ドン、ドコ、ドン」）→ 葉が 一斉に 鳴る
import { C9A_TOOLS } from './audio-c9a.js';
import { drone } from './audio-c15a.js';

const { SHARP, bassLine, arp, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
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
  intro: ['D', 'D', 'D', 'A'],
  A: ['D', 'Bm', 'G', 'D', 'Em', 'G', 'A', 'D'],
  B: ['G', 'A', 'F#m', 'Bm', 'G', 'D', 'Em', 'A'],
  C: ['Bm', 'G', 'D', 'A'],
};
const LEAF_A = ['F#5:6! G5:2 A5:8', 'B5:6 A5:2 F#5:8', 'G5:6 A5:2 B5:4 D6:4', 'A5:12 r:4', 'G5:6! F#5:2 E5:8', 'D5:4 G5:4 B5:8', 'A5:6 C#6:2 E5:8', 'D5:12 r:4'];
const LEAF_B = ['D6:6! B5:2 G5:8', 'C#6:6 A5:2 E5:8', 'A5:6 C#6:2 F#6:8', 'D6:12 r:4', 'D6:6! E6:2 G6:8', 'F#6:6 D6:2 A5:8', 'B5:4 G5:4 E5:4 G5:4', 'A5:12 r:4'];
const LEAF_C = [R, 'r:8 B5:4 D6:4', R, 'r:8 E5:8']; // 風の 音だけを 聞く
const GUST_L = '5:1 4:1? 3:1 2:1? 1:1 0:3? r:8', GUST_R = 'r:3 4:1? 5:1 3:1? 4:1 2:1? 3:1 1:1? 0:6?'; // 風が ぬける（葉から 葉へ）
const leafSec = (prog, mel, { left, right, bass = '1:16', log = 'r:8 0:4? r:4', choir = '?', far = ['dn:16?', R], air = ['sh:6? sh:10?', 'r:4 sh:8? sh:4?'], first } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 38, ...S }),
  arp(prog, left || breeze(prog.length, 7, 2, [2, 0, 3, 1, 4]), { center: 76, ...S }),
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
    // しーん → へたな「ドン、ドコ、ドン」→ 葉が 一斉に
    intro: leafSec(LF.intro, [R, R, R, 'r:12 D5:2 E5:2'], { left: ['0:16?', R, GUST_L, '5:1 4:1? 3:1 2:1? 1:1 3:1? 2:1 1:1? 0:8?'], right: [R, 'r:12 1:4?', GUST_R, '2:1? 4:1 3:1? 5:1 4:1? 3:1 2:1? 1:1 2:8?'], bass: ['1:16?', '1:16?', '1:16', '1:16'], log: ['0:5! 1:2 1:3 0:6!', R, R, R], air: [R, R, 'sh:4? sh:4 sh:4 sh:4?', 'sh:8? sh:8?'] }),
    A: leafSec(LF.A, LEAF_A),
    B: leafSec(LF.B, LEAF_B, { bass: '1:8 5:8', log: 'r:4 0:4? r:4 1:4?', choir: '', far: ['dn:16?', 'r:12 dk:2? dk:2?'] }),
    C: leafSec(LF.C, LEAF_C, { left: [GUST_L, 'r:6 3:4? 1:6?'], right: [GUST_R, 'r:2 2:6? 0:8?'], bass: '1:16?', log: R, air: ['sh:2? sh:2 sh:4 sh:4? sh:4?', 'sh:8? sh:8?'] }),
    A2: leafSec(LF.A, [...LEAF_A.slice(0, 6), 'A5:6 C#6:2 E6:8', 'D6:12 r:4'], { bass: '1:8 5:8', log: 'r:8 0:4? 1:4?' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

for (const tr of [c17a]) tr.ch = oldView(tr);
export const C17AB_LINES = { leafA: LEAF_A };
// 曲の id は 第5部 第3章の 約束の 名前（かえない）
export const C17A_MUSIC = { c17a };
export const C17AB_MUSIC_IDS = [...Object.keys(C17A_MUSIC)];
