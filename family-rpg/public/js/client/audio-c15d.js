// 第5部「名もない大地」第1章 第4幕「大あごの王」の 曲（第154回 F班。audio.js が 前の 曲の 上に かぶせる）
// 曲の せつめいは docs/plan-part5.md の「実装メモ: 曲（第1章 第3幕・第4幕）」。すべて この ゲームの オリジナル。楽器の 決まりは audio-c15a.js（弦と オルゴールは つかわない）
//
//   「王の ふし」（KING5_MOTIF: シーー レ ド# ー ファ# ＝ 上を 見て、下を 向く）: 骨の 谷では 木の 笛が ひとり（さびしい）・戦いでは ラッパ（こわい）・ほえた あとは また 笛
//   「大地の ふし」は 走る 朝に、いちばん 大きく ひらく。「相棒の ふし」も いっしょに 走る。どちらも audio-c15a.js の ふし
// ・c15d_bone … 骨の 谷（ロ短調 66。低い 足音。奥・王が 通る 間は 楽器が ふえる BONE5_LEVELS）
// ・c15d_king … 大あごの王（ロ短調 138。だん 0 こわい・1 ほえた あと・2 大口・3 骨が 立った KING5_PHASES）
// ・c15d_run … 相棒の 背中で 走る 朝と、さいごの 夜空（トの 音階。だん 0 夜明け前・1 走り出す・2 朝日・3 夜空 RUN5_TIMES）
import { C9A_TOOLS } from './audio-c9a.js';
import { DONDOKO, drone, BUDDY5 } from './audio-c15a.js';
import { shift } from './audio-c14a.js';

const { SHARP, bassLine, comp, arp, drums, rest, bars, oldView } = C9A_TOOLS;
const S = { sp: SHARP };
const octDown = (x) => x.replace(/([A-G][#b]?)(\d):/g, (_, k, o) => `${k}${o - 1}:`);

// ═════════════ c15d_bone: 骨の 谷（ロ短調 66）═════════════
export const BONE5_LEVELS = [0.5, 0.75, 1]; // 谷・谷の 奥・王が 前を 通る
export const BONE5_LAYERS = [['wood_flute', 'bass', 'marimba', 'far'], ['choir'], ['stomp']];
export const KING5_MOTIF = [0, 3, 2, -5];
const BN = {
  A: ['Bm', 'Bm', 'G', 'F#m', 'Em', 'Bm', 'G', 'F#'],
  B: ['Em', 'A', 'D', 'G', 'Em', 'F#', 'Bm', 'Bm'],
  C: ['Bm', 'G', 'Em', 'F#'],
};
const BONE_A = [
  'B5:6! D6:2 C#6:8', 'F#5:12 r:4', 'D6:6 B5:2 A5:8', 'C#6:12 r:4',
  'G5:6 B5:2 E6:8', 'D6:4 C#6:4 B5:8', 'B5:4 D6:4 G5:8', 'A#5:12 r:4',
];
const BONE_B = [
  'E6:6! D6:2 B5:8', 'C#6:4 E6:4 A5:8', 'F#6:6 E6:2 D6:8', 'B5:12 r:4',
  'G6:6! F#6:2 E6:8', 'C#6:4 A#5:4 F#5:8', 'B5:6 D6:2 C#6:8', 'B5:12 r:4',
];
const BONE_C = ['r:16', 'r:8 D6:8', 'r:16', 'r:8 C#6:4 F#5:4']; // だれも いない
const boneSec = (prog, mel, { bass = '1:16', bone = ['r:6 3:1? 2:1? r:8', 'r:16', 'r:10 1:1? 3:1? r:4', 'r:16'], choir = '?', far = ['dn:16', 'r:16'], stomp = ['dn:8! dn:8!', 'dn:8! dn:8!'] } = {}) => [
  bars(mel),
  bassLine(prog, bass, { lo: 35, ...S }),
  arp(prog, bone, { center: 74, ...S }),
  drone(prog, 47, { mods: choir }),
  drums(prog.length, far),
  drums(prog.length, stomp),
];
const c15dBone = {
  bpm: 66, bar: 16, reverb: 0.6, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.158, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },
    // 骨が、からん
    { i: 'marimba', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.32 },
    { i: 'choir', v: 0.09, role: 'harmony', minIntensity: 0.7, pan: -0.12 },
    // 遠い 足音・近い 足音
    { drums: true, v: 0.34, minIntensity: 0 },
    { drums: true, v: 0.44, minIntensity: 0.95 },
  ],
  sections: {
    A: boneSec(BN.A, BONE_A),
    B: boneSec(BN.B, BONE_B, { bass: '1:8 5:8', choir: '' }),
    C: boneSec(BN.C, BONE_C, { bass: '1:16?', far: 'dn:8 dn:8?' }),
  },
  form: ['A', 'B', 'C'],
  loopFrom: 0,
};

// ═════════════ c15d_king: 大あごの王（ロ短調 138）═════════════
export const KING5_PHASES = { king: 0, calm: 1, jaw: 2, stuck: 3 };
const KG = {
  intro: ['Bm', 'F#'],
  A: ['Bm', 'Bm', 'G', 'F#', 'Bm', 'Bm', 'Em', 'F#'],
  B: ['Em', 'A', 'D', 'G', 'Em', 'F#', 'Bm', 'F#'],
  C: ['Bm', 'C', 'Bm', 'F#'],
  sad: ['Bm', 'Bm', 'G', 'F#m', 'Em', 'Bm', 'G', 'F#'],
  jaw: ['Bm', 'C', 'C#m', 'D'],
  stuck: ['D', 'D', 'G', 'D', 'C', 'G', 'Em', 'A'],
};
const KING_A = [
  'B5:3! D6:3 C#6:2 F#5:8', 'B5:3! D6:3 F#6:2 E6:4 D6:4', 'D6:3! B5:3 G5:2 B5:4 D6:4', 'C#6:4 A#5:4 F#5:8',
  'B5:3! D6:3 C#6:2 F#5:4 B5:4', 'D6:3 F#6:3 E6:2 A6:8', 'G6:4! E6:4 B5:4 E6:4', 'F#6:4 C#6:4 A#5:4 r:4',
];
const KING_C = ['F#6:2! F#6:2 r:12', 'G6:2! G6:2 r:12', 'F#6:2! F#6:2 r:4 B5:8', 'r:8 F#5:2 A#5:2 C#6:2 A#5:2'];
// 大口が 開いて いく（半音ずつ 上へ）
const KING_JAW = ['F#5:8! F#5:4 F#5:4', 'G5:8! G5:4 G5:4', 'G#5:4! G#5:4 G#5:4 G#5:4', 'A5:2! A5:2 A5:2 A5:2 A5:2 A5:2 A5:2 A5:2'];
// 今だ！（大地の ふし）
const KING_STUCK = [
  'D5:4! G5:4 A5:8', 'D6:8 C6:8', 'B5:4 D6:4 G6:8', 'F#6:4 E6:4 D6:8',
  'E6:4! C6:4 G5:4 C6:4', 'D6:4 B5:4 G5:8', 'E6:4 G6:4 B5:4 E6:4', 'C#6:4 E6:4 A5:4 r:4',
];
const TREAD = 'dn:4! r:2 dk:2 dn:4! dk:2 dk:2'; // 地面が ゆれる 足どり
const kingSec = (prog, { mel, flute, bass = '1:3! 1:3 5:2 1:4 8:4', log = '0:2 2:2? 1:2? 2:2? 3:2 2:2? 1:2? 2:2?', choir, big = TREAD, air, first, last } = {}) => [
  mel ? bars(mel) : rest(prog.length),
  bass ? bassLine(prog, bass, { lo: 35, ...S }) : rest(prog.length),
  log ? arp(prog, log, { center: 66, ...S }) : rest(prog.length),
  choir || rest(prog.length),
  flute ? bars(flute) : rest(prog.length),
  drums(prog.length, big, { first, last }),
  air ? drums(prog.length, air) : rest(prog.length),
];
const c15dKing = {
  bpm: 138, bar: 16, reverb: 0.36, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.15, role: 'lead' },
    { i: 'bass', v: 0.16, role: 'bass' },
    { i: 'marimba', v: 0.09, role: 'harmony', minIntensity: 0, pan: 0.26 },
    { i: 'choir', v: 0.105, role: 'harmony', minIntensity: 0, pan: -0.12 },
    { i: 'wood_flute', v: 0.172, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.42, minIntensity: 0 },
    { drums: true, v: 0.55, minIntensity: 0 },
  ],
  sections: {
    // ずしーん、ずしーん
    intro: kingSec(KG.intro, { mel: ['r:16', 'r:8 F#5:2 A#5:2 C#6:2 A#5:2'], bass: '1:16!', log: null, choir: drone(KG.intro, 47, { mods: '!' }), big: 'dn:8! dn:8!' }),
    A: kingSec(KG.A, { mel: KING_A, choir: drone(KG.A, 47, { mods: '?' }), last: DONDOKO }),
    // 笛だけが、谷の ふしを 歌う（こわいのに、さびしい）
    B: kingSec(KG.B, { flute: [...BONE_B.slice(0, 7), 'A#5:12 r:4'], bass: '1:4! 8:4 5:4 8:4', choir: drone(KG.B, 47), big: 'dn:4! r:4 dk:4 r:4', air: 'r:4 p:4? r:4 p:4?', last: 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2' }),
    // 大きな 声（谷じゅうに ひびく）
    C: kingSec(KG.C, { mel: KING_C, bass: '1:8! 1:8!', log: null, choir: drone(KG.C, 47, { len: 8, mods: '!' }), big: 'dn:4! r:4 dn:4! r:4', last: 'dn:4! dk:2 dk:2 dn:2 dk:2 dk:2 dk:2' }),
    A2: kingSec(KG.A, { mel: KING_A, bass: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', choir: drone(KG.A, 47), air: 'r:4 p:4 r:4 p:4', last: DONDOKO }),
    sad: kingSec(KG.sad, { flute: BONE_A, bass: '1:8! 5:8', log: '0:4? 2:4? 1:4? 2:4?', choir: drone(KG.sad, 47), big: ['dn:8! r:8', 'dn:8 r:4 dk:4?'], last: 'dn:4! dk:2 dk:2 dn:4 dk:4' }),
    jaw: kingSec(KG.jaw, { mel: KING_JAW, bass: '1:2! 1:2 1:2 1:2 1:2! 1:2 1:2 1:2', log: null, choir: drone(KG.jaw, 47, { mods: '!' }), big: ['dn:8! dn:8!', 'dn:4! dn:4 dn:4! dn:4', 'dn:4! dk:4 dn:4! dk:4', 'dn:2! dk:2 dn:2! dk:2 dn:2! dk:1 dk:1 dk:1 dk:1 dk:1 dk:1'] }),
    stuck: kingSec(KG.stuck, { mel: KING_STUCK, bass: '1:4! 8:4 5:4 8:4', log: '0:2 1:1? 2:1? 3:2 2:2? 0:2 1:1? 2:1? 3:2 2:2?', choir: drone(KG.stuck, 47, { mods: '?' }), big: 'dn:3! dk:3 dk:2 dn:3 dk:3 dk:2', air: 'r:4 p:4 r:4 p:4', last: DONDOKO }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  // 0 はじめ ／ 1 ほえた あと（相棒が 前に 出た あとも）／ 2 大口 ／ 3 口に 骨が 立った（チャンス）
  phases: [
    { transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1, form: ['sad', 'B', 'A2'], loopFrom: 0 },
    { transpose: 0, tempo: 1.06, form: ['jaw'], loopFrom: 0 }, { transpose: 0, tempo: 1.04, form: ['stuck'], loopFrom: 0 },
  ],
  pinch: { n: 'B6:2 C7:2 B6:2 F#6:2 B6:2 C7:2 B6:2 F#6:2', i: 'chip_arp', v: 0.028 },
};

// ═════════════ c15d_run: 走る 朝（トの 音階 132）と 夜空（72）═════════════
// 1つの 曲で、夜明け前 → 走り出す → 朝日 → さいごの 夜空。大地の ふしは 第1幕の 2倍に のばして、みんなの 声と いっしょに
export const RUN5_TIMES = ['dawn', 'go', 'sun', 'star'];
const RN = {
  dawn: ['G', 'C', 'G', 'D', 'Em', 'C', 'Am', 'D'],
  go: ['G', 'G'],
  pal: ['G', 'D', 'G', 'C', 'G', 'Am', 'G D', 'G'],
  sun: ['G C', 'G', 'C', 'F', 'C', 'G', 'Am', 'D', 'G C', 'G', 'Em', 'F', 'C', 'D', 'C D', 'G'],
  star: ['G', 'G', 'C', 'F', 'C', 'G', 'Am', 'D'],
  starB: ['Em', 'D', 'Em', 'C', 'G', 'Am', 'G D', 'G'],
};
// 夜明け前（相棒の ふしが、まだ ねむそう）
const RUN_DAWN = ['D5:4? G5:12', 'G5:4? B5:4 G5:8', 'A5:6 B5:2 D6:8', 'A5:12 r:4', 'B5:4 G5:4 E5:8', 'E5:4 G5:4 C6:8', 'E6:6 D6:2 C6:8', 'D6:12 r:4'];
export const RUN5_SUN = [
  'G5:8! C6:8', 'D6:16', 'G6:16!', 'F6:12 E6:4', 'E6:8 D6:4 C6:4', 'D6:12 B5:4', 'C6:8 A5:8', 'D6:12 r:4',
  'G5:8! C6:8', 'D6:16', 'G6:16!', 'A6:8 G6:8', 'E6:8 G6:8', 'F#6:8 D6:8', 'E6:4 G6:4 F#6:4 A6:4', 'G6:8 D6:4 r:4',
];
const RUN_PAL = shift(BUDDY5, 2);
const RUN_STAR = ['G5:8 C6:8', 'D6:16', 'G6:16', 'F6:12 E6:4', 'E6:8 D6:4 C6:4', 'D6:12 r:4', 'C6:8 A5:8', 'D6:12 r:4'];
const GALLOP = 'dn:2! dk:1 dk:1 dn:2 dk:1 dk:1 dn:2! dk:1 dk:1 dn:2 dk:1 dk:1'; // ぱからっ、ぱからっ
const runSec = (prog, { flute, bell, bass, log, choir, brass, big, air, last } = {}) => [
  flute ? bars(flute) : rest(prog.length),
  bass ? bassLine(prog, bass, { lo: 38, ...S }) : rest(prog.length),
  log ? arp(prog, log, { center: 71, ...S }) : rest(prog.length),
  choir || rest(prog.length),
  brass || rest(prog.length),
  bell ? bars(bell) : rest(prog.length),
  big ? drums(prog.length, big, { last }) : rest(prog.length),
  air ? drums(prog.length, air) : rest(prog.length),
];
const first = (prog) => prog.map((x) => x.split(' ')[0]);
const RUNBASS = '1:3! 8:3 5:2 1:3 8:3 5:2';
const RUNLOG = '0:2 1:1? 2:1? 3:2? 2:2? 0:2 1:1? 2:1? 4:2? 2:2?';
const c15dRun = {
  bpm: 132, bar: 16, reverb: 0.46, fill: 0, night: {},
  parts: [
    { i: 'wood_flute', v: 0.17, role: 'lead' },
    { i: 'bass', v: 0.135, role: 'bass' },
    { i: 'marimba', v: 0.12, role: 'harmony', minIntensity: 0, pan: 0.22 },
    { i: 'choir', v: 0.1, role: 'harmony', minIntensity: 0, pan: -0.1 },
    // 朝日（きらっと ひらく 和音）
    { i: 'brass', v: 0.06, role: 'harmony', minIntensity: 0, pan: 0.1 },
    { i: 'bell', v: 0.17, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.33, minIntensity: 0 },
    { drums: true, v: 0.5, minIntensity: 0 },
  ],
  sections: {
    dawn: { bpm: 80, ch: runSec(RN.dawn, { flute: RUN_DAWN, bass: '1:16?', log: ['r:8 2:4? 3:4?', 'r:16'], choir: drone(RN.dawn, 50, { mods: '?' }), big: 'dk:2? dk:2? r:12' }) },
    // ぱからっ、と 走り出す
    go: runSec(RN.go, { flute: ['r:16', 'r:8 D5:4 F#5:4'], bass: RUNBASS, log: RUNLOG, big: GALLOP, air: ['r:16', 'r:4 p:4 r:4 p:4'] }),
    pal: runSec(RN.pal, { flute: RUN_PAL, bass: RUNBASS, log: RUNLOG, choir: drone(first(RN.pal), 50, { mods: '?' }), big: GALLOP, air: 'r:4 p:4 r:4 p:4', last: DONDOKO }),
    // 朝日。大地の ふしが ひらく（声が 1オクターブ 下で いっしょに 歌う）
    sun: runSec(RN.sun, { flute: RUN5_SUN, bass: RUNBASS, log: RUNLOG, choir: octDown(bars(RUN5_SUN)), brass: comp(RN.sun, 'x:8 x:8', { center: 60, ...S }), big: GALLOP, air: 'r:4 p:4 r:4 p:4', last: DONDOKO }),
    // 夜空（ベルが ひとつずつ ともる・声は 遠く・太鼓は ない）
    star: { bpm: 72, ch: runSec(RN.star, { bell: RUN_STAR, bass: '1:16?', choir: drone(RN.star, 50, { mods: '?' }), log: ['0:8? r:8', 'r:16'] }) },
    // となりで、相棒が 鳴く
    starB: { bpm: 72, ch: runSec(RN.starB, { flute: RUN_PAL, bass: '1:16?', choir: drone(first(RN.starB), 50, { mods: '?' }), log: ['r:16', 'r:8 3:8?'] }) },
  },
  form: ['dawn'],
  loopFrom: 0,
  phases: [
    { transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1, form: ['go', 'pal'], loopFrom: 1 },
    { transpose: 0, tempo: 1, form: ['sun', 'pal'], loopFrom: 0 }, { transpose: 0, tempo: 1, form: ['star', 'starB'], loopFrom: 0 },
  ],
};

for (const tr of [c15dBone, c15dKing, c15dRun]) tr.ch = oldView(tr);
export const C15D_LINES = { boneA: BONE_A, boneB: BONE_B, kingA: KING_A, kingStuck: KING_STUCK, star: RUN_STAR };
// 曲の id は 第5部 第1章 第4幕の 約束の 名前（かえない）
export const C15D_MUSIC = { c15d_bone: c15dBone, c15d_king: c15dKing, c15d_run: c15dRun };
export const C15D_MUSIC_IDS = Object.keys(C15D_MUSIC);
