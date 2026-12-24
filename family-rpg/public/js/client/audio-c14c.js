// 第4部 第3章 第3幕「四つのほしがり」の 曲（F班。audio.js が 前の 曲の 上に かぶせる。書き方は docs/plan-r77-audio.md の 2）
// 曲の せつめい（キー・形・はやさ・つなぐ 所）は docs/plan-part4.md の「実装メモ（第3章 第3幕・第4幕 F班 … 曲）」。すべて この ゲームの オリジナル
//   国の 楽器（この 幕の 約束）: 水 ＝ はじく 音の さざなみ ／ 実り ＝ 木の 音（マリンバ）／ 明かり ＝ オルゴール ／ 風 ＝ 笛
//   パートの `tag`（music-engine.js の setTags）: 'at:水' … その 国の 場所に いる 時だけ ／ '水' … その 国に いる 時と、その 国が おわった あと（ほかの 組にも とどく）
//
// ・c14c_road … 手分けの 道（ホ短調 108。4つの 所で 同じ 曲。メロディの 楽器が 国ごとに ちがう。ほかの 組が 1つ おわる たびに、その 国の 楽器が 加わる）
// ・c14c_hoshi … ほしがり戦（ロ短調 140。空っぽの ふしに、その 国の ふしが こたえる 4通り。弱った 時〈hoshiWeak。だん 4〜7〉は 子どもの ふしだけ）
// ・c14c_table … 四人の 王の 食卓（ト長調 76。約束の 夜の オルゴールから はじまり、4人が 1行ずつ、さいごは いっしょに）
import { C9A_TOOLS } from './audio-c9a.js';
import { C14A_LINES, shift } from './audio-c14a.js';
import { C14B_LINES } from './audio-c14b.js';
import { LAND_MOTIFS, STOLEN_MOTIFS, HOLLOW_MOTIF } from './audio-c13d.js';

const { SHARP, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
export { HOLLOW_MOTIF };
export const LANDS = ['water', 'bread', 'lamp', 'wind'];
export const LAND_INST = { water: 'pluck', bread: 'marimba', lamp: 'musicbox', wind: 'flute' };
const MOTIF_KEY = { water: 'water', bread: 'harvest', lamp: 'lamp', wind: 'wind' };

// 国の ふしの 1小節（base … はじめの 音の MIDI。minor … 影に うばわれた 形 ＝ 3度が 半音 下がる）
const RHYTHM = { water: [2, 2, 4, 8], bread: [2, 2, 4, 4, 4], lamp: [4, 4, 4, 4], wind: [2, 2, 4, 4, 4] };
export function landBar(land, base, minor = false) {
  const m = (minor ? STOLEN_MOTIFS : LAND_MOTIFS)[MOTIF_KEY[land]];
  return m.map((x, i) => `${SHARP[(base + x) % 12]}${Math.floor((base + x) / 12) - 1}:${RHYTHM[land][i]}${i === 0 ? '!' : ''}`).join(' ');
}
// 子どもの ふし（レ・シ・レ・ミ … ＝ 声の 高さ レ5 から はじまる、呼びかけの ふし）
export const CHILD = ['D5:4 B4:4 D5:6 E5:2', 'D5:4 B4:4 A4:8', 'D5:4 B4:4 D5:4 G5:4', 'E5:4 D5:12'];

// ═════════════ c14c_road: 手分けの 道（ホ短調 108）═════════════
const RD = {
  intro: ['Em', 'B'],
  A: ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'B'],
  B: ['G', 'D', 'Em', 'C', 'G', 'D', 'Am', 'B'],
  C: ['C', 'D', 'Em', 'B'],
  A2: ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am B', 'Em'],
};
const ROAD_A = [
  'E5:4! G5:2 A5:2 B5:4 E6:4', 'D6:4 C6:4 G5:8', 'B5:4 D6:4 G6:4 F#6:2 D6:2', 'E6:4 D6:4 A5:8',
  'E5:4! G5:2 A5:2 B5:4 E6:4', 'E6:4 D6:2 C6:2 G5:8', 'A5:4 C6:4 E6:4 D6:4', 'D#6:8 B5:8',
];
const ROAD_B = [
  'D6:6! B5:2 G5:4 B5:4', 'A5:4 D6:4 F#6:8', 'G6:6 F#6:2 E6:4 B5:4', 'C6:4 E6:4 G6:8',
  'D6:6! B5:2 G5:4 B5:4', 'A5:4 D6:4 A6:8', 'G6:4 E6:4 C6:4 E6:4', 'D#6:4 F#6:4 B5:8',
];
const ROAD_C = ['E6:8 G5:8', 'F#6:8 A5:8', 'G5:4 B5:4 E6:8', 'D#6:12 r:4'];
const ROAD_A2 = [...ROAD_A.slice(0, 6), 'A5:4 C6:4 D#6:4 F#6:4', 'E6:8! B5:4 r:4'];
// 国の 楽器の きざみ（4つ いっしょに 鳴っても 高さと 場所が 重ならない）
const LAND_PAT = {
  water: ['0:1? 1:1? 2:1? 3:1? 4:1? 3:1? 2:1? 1:1? 0:1? 1:1? 2:1? 3:1? 4:1? 3:1? 2:1? 1:1?', 62],
  bread: ['0:2 r:2 1:1 2:1 3:2 r:2 1:2 2:1 1:1 0:2', 71],
  lamp: ['r:4 2:2 3:2 r:4 4:2 3:2', 80],
  wind: ['r:4 0:1 1:1 2:1 3:1 4:8', 74],
};
const RD_DR = 'k:4! sh:2? sh:2? R:4 k:2? sh:2?';
const roadSec = (prog, mel, { bassPat = '1:4! 1:2 5:2 1:4 5:4', still = false, dr = RD_DR, first, last } = {}) => [
  ...LANDS.map(() => bars(mel)),
  bassLine(prog, bassPat, { lo: 38, ...S }),
  ...LANDS.map((k) => (still && k !== 'lamp' ? arp(prog, 'r:8 2:4? r:4', { center: LAND_PAT[k][1], ...S }) : arp(prog, LAND_PAT[k][0], { center: LAND_PAT[k][1], ...S }))),
  drums(prog.length, dr, { first, last }),
];
const at = (land, i, v, more = {}) => ({ i, v, role: land === 'water' ? 'lead' : 'harmony', minIntensity: 0, pan: 0, tag: `at:${land}`, tagDef: land === 'water', ...more });
const c14cRoad = {
  bpm: 108, bar: 16, reverb: 0.36, fill: 0, night: {},
  parts: [
    // メロディ（今 いる 国の 1つだけ）
    at('water', 'soft_lead', 0.12), at('bread', 'organ', 0.115), at('lamp', 'bell', 0.17), at('wind', 'flute', 0.12),
    { i: 'bass', v: 0.15, role: 'bass' },
    // 国の 楽器（いる 国 ＋ おわった 国）
    { i: 'pluck', v: 0.085, role: 'harmony', minIntensity: 0, pan: -0.28, tag: 'water' },
    { i: 'marimba', v: 0.062, role: 'harmony', minIntensity: 0, pan: 0.28, tag: 'bread', tagDef: false },
    { i: 'musicbox', v: 0.06, role: 'harmony', minIntensity: 0, pan: 0.1, tag: 'lamp', tagDef: false },
    { i: 'flute', v: 0.055, role: 'harmony', minIntensity: 0, pan: -0.1, tag: 'wind', tagDef: false },
    { drums: true, v: 0.26, minIntensity: 0 },
  ],
  sections: {
    intro: roadSec(RD.intro, ['r:16', 'r:8 B4:4 D#5:4'], { bassPat: '1:8! 5:8', dr: 'k:4! r:4 sh:2? sh:2? sh:4?', last: 'k:4! r:4 tl:2 t:2 th:2 th:2' }),
    A: roadSec(RD.A, ROAD_A, { last: 'k:4! sh:2? sh:2? R:2 R:2 t:2 th:2' }),
    B: roadSec(RD.B, ROAD_B, { bassPat: '1:4! 5:4 8:4 5:4', dr: 'k:4! h:2 h:2 s:4 k:2 h:2', first: 'c:4! h:2 h:2 s:4 k:2 h:2', last: 'k:4! r:4 s:4 r:4' }),
    // 遠くの 組を 思う（しずか）
    C: roadSec(RD.C, ROAD_C, { bassPat: '1:16', still: true, dr: 'k:4? r:12', last: 'k:4? r:4 tl:2 t:2 th:2 th:2' }),
    A2: roadSec(RD.A2, ROAD_A2, { bassPat: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', dr: 'k:4! h:2 h:2 s:4 k:2 h:2', first: 'c:4! h:2 h:2 s:4 k:2 h:2', last: 'k:4! r:4 R:2 R:2 t:2 th:2' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c14c_hoshi: ほしがり戦（ロ短調 140）═════════════
//   A 空っぽの ふし（オルガン）→ その 国の ふしが、国の 楽器で こたえる（明るい まま ＝ 影の 中に まだ 国の 色が ある）
//   B その 国の ふしを、国の 楽器が せいいっぱい 歌う（うばわれた 短調の 形）→ C 遠くで 子どもの ふしの かけら → A2
//   weak（だん 4〜7）… ぜんぶ 止まって、子どもの ふしだけ（オルゴール）
const HS = {
  intro: ['Bm', 'Bm'],
  A: ['Bm', 'G', 'Em', 'F#', 'Bm', 'G', 'Em F#', 'Bm'],
  B: ['Bm', 'Bm', 'Em', 'Em', 'G', 'F#', 'Em F#', 'Bm'],
  C: ['Bm', 'G', 'Em', 'F#'],
  A2: ['Bm', 'G', 'Em', 'F#', 'Bm', 'G', 'Em F#', 'Bm'],
  weak: ['G', 'D', 'G', 'C', 'G', 'D', 'C D', 'G'],
};
const HOSHI_A = [
  'B4:2! F#5:4 F5:2 E5:8', 'r:16', 'E5:2! B5:4 A#5:2 A5:8', 'r:16',
  'B4:2! F#5:4 F5:2 E5:8', 'r:16', 'E6:4 D6:4 C#6:4 A#5:4', 'B5:8! r:8',
];
const HOSHI_C = ['B4:4 F#5:12', 'r:16', 'E5:4 B5:12', 'A#5:8 F#5:8'];
const HOSHI_A2 = [...HOSHI_A.slice(0, 7), 'B5:4! F#5:4 B4:8'];
// 国が こたえる 小節（2・4・6小節め。ソ・ファ# の 上の 明るい ふし）
export const hoshiReply = (land) => ['r:16', landBar(land, 79), 'r:16', landBar(land, 78), 'r:16', landBar(land, 79), 'r:16', 'r:16'];
// 国が 歌う 8小節（はじめ・3小節めは うばわれた 形、5・6小節めは 明るい 形に もどろうと する）
export const hoshiSong = (land) => {
  const low = land === 'lamp' ? 71 : 83;
  return [
    landBar(land, low, true), 'E6:4 D6:4 C#6:4 B5:4', landBar(land, 76, true), 'B5:4 A5:4 G5:4 F#5:4',
    landBar(land, land === 'lamp' ? 67 : 79), landBar(land, 78), 'E6:4 D6:4 C#6:4 A#5:4', 'B5:12! r:4',
  ];
};
const CHILD_FAR = ['r:8 D6:4? B5:4?', 'D6:6? B5:2? r:8', 'r:8 G5:4? B5:4?', 'C#6:8? r:8'];
// 弱った 時: 子どもの ふし 8小節（さいごは ソに おりず、レ5 で 待つ）
export const CHILD_WEAK = [...CHILD, 'D5:4 B4:4 D5:6 E5:2', 'D5:4 B4:4 A4:8', 'G4:4 B4:4 A4:4 D5:4', 'D5:12 r:4'];
const HS_BEAT = 'k:2! k:2? r:4 k:2 r:2 s:2? r:2';
const hoshiSec = (prog, mel, { reply = false, song = false, child, bassPat = '1:2! r:2 1:2 8:2 1:2 r:2 5:2 8:2', comps = 'r:4 x:2. r:2 r:4 x:2. x:2.', padM = '?', dr = HS_BEAT, first, last } = {}) => [
  bars(mel),
  bassLine(prog, bassPat, { lo: 35, ...S }),
  comps ? comp(prog, comps, { center: 62, ...S }) : rest(prog.length),
  pad(prog, { center: 58, mods: padM, ...S }),
  ...LANDS.map((k) => (reply ? bars(hoshiReply(k)) : rest(prog.length))),
  ...LANDS.map((k) => (song ? bars(hoshiSong(k)) : rest(prog.length))),
  child ? bars(child) : rest(prog.length),
  drums(prog.length, dr, { first, last }),
];
const c14cHoshi = {
  bpm: 140, bar: 16, reverb: 0.4, fill: 0, night: {},
  parts: [
    { i: 'organ', v: 0.08, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'brass', v: 0.035, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'pad', v: 0.034, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // こたえる（その 国 ＋ おわった 国）
    { i: 'pluck', v: 0.16, role: 'harmony', minIntensity: 0, pan: -0.1, tag: 'water' },
    { i: 'marimba', v: 0.15, role: 'harmony', minIntensity: 0, pan: 0.1, tag: 'bread', tagDef: false },
    { i: 'musicbox', v: 0.13, role: 'harmony', minIntensity: 0, pan: 0.05, tag: 'lamp', tagDef: false },
    { i: 'flute', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.05, tag: 'wind', tagDef: false },
    // 歌う（その 国だけ）
    { i: 'pluck', v: 0.19, role: 'harmony', minIntensity: 0, pan: 0, tag: 'at:water' },
    { i: 'marimba', v: 0.19, role: 'harmony', minIntensity: 0, pan: 0, tag: 'at:bread', tagDef: false },
    { i: 'musicbox', v: 0.18, role: 'harmony', minIntensity: 0, pan: 0, tag: 'at:lamp', tagDef: false },
    { i: 'flute', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0, tag: 'at:wind', tagDef: false },
    // 子どもの ふし
    { i: 'musicbox', v: 0.13, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.26, minIntensity: 0 },
  ],
  sections: {
    intro: hoshiSec(HS.intro, ['r:16', 'r:8 F#5:4 F5:4'], { bassPat: '1:16!', comps: null, dr: 'k:2! k:2? r:12', last: 'k:2! k:2? r:4 s:2 s:2 t:2 th:2' }),
    A: hoshiSec(HS.A, HOSHI_A, { reply: true, first: 'c:2! k:2? r:4 k:2 r:2 s:2? r:2', last: 'k:2! k:2? r:4 s:2 s:2 t:2 th:2' }),
    B: hoshiSec(HS.B, Array(8).fill('r:16'), {
      song: true, bassPat: '1:2! 8:2 1:2 8:2 1:2 8:2 5:2 8:2', comps: 'x:2. r:2 r:2 x:2. r:2 x:2. r:4', padM: '',
      dr: 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', first: 'c:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', last: 'k:2! h:2 s:2 r:2 s:2 s:2 t:2 th:2',
    }),
    C: hoshiSec(HS.C, HOSHI_C, { child: CHILD_FAR, bassPat: '1:16?', comps: null, dr: 'k:2! k:2? r:12', last: 'k:2! k:2? r:4 tl:2 t:2 th:2 th:2' }),
    A2: hoshiSec(HS.A2, HOSHI_A2, { reply: true, bassPat: '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', dr: 'k:2! h:2 s:2 h:2 k:2 h:2 s:2 h:2', last: 'k:2! h:2 s:2 r:2 s:2 s:2 t:2 th:2' }),
    // 弱った 時（子どもの ふしだけ）
    weak: { bpm: 84, ch: hoshiSec(HS.weak, Array(8).fill('r:16'), { child: CHILD_WEAK, bassPat: 'r:16', comps: null, dr: 'r:16' }).map((x, i) => (i === 3 ? rest(8) : x)) },
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  phases: [
    { transpose: 0, tempo: 1 }, { transpose: 1, tempo: 1.04 }, { transpose: 2, tempo: 1.07 }, { transpose: 2, tempo: 1.1 },
    ...Array.from({ length: 4 }, () => ({ transpose: 0, tempo: 1, form: ['weak'], loopFrom: 0 })),
  ],
  pinch: { n: 'B6:2 C7:2 B6:2 F#6:2 B6:2 C7:2 B6:2 F#6:2', i: 'chip_arp', v: 0.028 },
};

// ═════════════ c14c_table: 四人の 王の 食卓（ト長調 76）═════════════
// 50年ぶりに 同じ 食卓。A は 約束の 夜の オルゴール（同じ ふし）。4小節めから 弦が そっと 入る
//   → B 王が 1人ずつ、歌の 1行を（水 やわらかい 笛・実り オルガン・明かり ベル・風 笛）→ C 4人 いっしょに サビ → 夜の 食卓と 同じ ソで おわる
const TB = {
  A: ['Em', 'C', 'Am', 'D', 'Em', 'C', 'Am D', 'G'],
  B: ['G', 'D', 'G', 'C', 'Em', 'D', 'C', 'D'],
  C: ['G', 'C', 'Am', 'D', 'G', 'Em', 'C D', 'G'],
};
const one = (from) => C14A_LINES.shareA.map((b, i) => (i >= from && i < from + 2 ? b : 'r:16'));
const tableSec = (prog, box, { bassPat, sway, padC = 62, padM = '?', v = [null, null, null, null], dr, last } = {}) => [
  bars(box),
  bassPat ? bassLine(prog, bassPat, { lo: 38, ...S }) : rest(prog.length),
  sway ? arp(prog, sway, { center: 62, ...S }) : rest(prog.length),
  pad(prog, { center: padC, mods: padM, ...S }),
  ...v.map((x) => (x ? bars(x) : rest(prog.length))),
  dr ? drums(prog.length, dr, { last }) : rest(prog.length),
];
const c14cTable = {
  bpm: 76, bar: 16, reverb: 0.46, fill: 0, night: {},
  parts: [
    { i: 'musicbox', v: 0.2, role: 'lead' },
    { i: 'bass', v: 0.14, role: 'bass' },
    { i: 'pluck', v: 0.07, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: 0.2 },
    { i: 'soft_lead', v: 0.12, role: 'harmony', minIntensity: 0, pan: -0.15 },
    { i: 'organ', v: 0.08, role: 'harmony', minIntensity: 0, pan: 0.15 },
    { i: 'bell', v: 0.15, role: 'harmony', minIntensity: 0, pan: -0.05 },
    { i: 'flute', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.18, minIntensity: 0 },
  ],
  sections: {
    A: tableSec(TB.A, C14B_LINES.vowA, { sway: '0:4? 1:4? 2:4? 1:4?' }).map((x, i) => (i === 3 ? [rest(4), pad(TB.A.slice(4), { center: 62, mods: '?', ...S })].join(' ') : x)),
    B: tableSec(TB.B, Array(8).fill('r:16'), { bassPat: '1:16', sway: '0:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2? 2:2?', v: [one(0), one(2), one(4), one(6)], dr: 'k:4? sh:4? r:4 sh:4?' }),
    C: tableSec(TB.C, shift(C14A_LINES.shareB, 12), {
      bassPat: [...Array(7).fill('1:8! 5:8'), '1:16'], sway: '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?', padC: 64, padM: '',
      v: [C14A_LINES.shareB, null, null, null], dr: 'k:4? sh:4? R:4? sh:4?', last: 'k:4? r:12',
    }).map((x, i) => (i === 7 ? guide(TB.C, 'x:8 x:8', { center: 69, ...S }).replace(/:8/g, ':8?') : x)),
  },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
};

for (const tr of [c14cRoad, c14cHoshi, c14cTable]) {
  // 前の音: 国ごとの パートは 水の 1つだけに する（4つの 国の ふしが いっしょに 鳴らない ように）
  tr.ch = oldView(tr).filter((_, i) => tr.parts[i].tagDef !== false);
}

export const C14C_LINES = { roadA: ROAD_A, roadB: ROAD_B, roadC: ROAD_C, roadA2: ROAD_A2, hoshiA: HOSHI_A, hoshiA2: HOSHI_A2, child: CHILD };
// 曲の id は 第3章 第3幕の 約束の 名前（かえない）
export const C14C_TRACKS = { c14c_road: c14cRoad, c14c_hoshi: c14cHoshi, c14c_table: c14cTable };
export const C14C_IDS = Object.keys(C14C_TRACKS);
