// 第4部 第1章 第4幕「みなもとの約束」の 曲（F班。audio.js が 前の 曲の 上に かぶせる。書き方は docs/plan-r77-audio.md の 2）
// 曲の せつめい（キー・形・はやさ・つなぐ 所）は docs/plan-part4.md の「実装メモ（第4幕 F班 … 曲）」。
// 曲は すべて この ゲームの オリジナル（ほかの 作品の 曲を まねて いない）。
//   みなもとの ふし（`SOURCE_MOTIF`: 主音 → 2度 → 3度 → 5度 ＝ 水が わいて 上って いく）を この 幕の ふしに する:
//     みなもとの 山の A（長調。山を 上る）・水のみ竜の A（短調。3度が 半音 下がる ＝ 同じ 水を 飲みほす こわさ）・
//     約束の 場面の A（長調に もどる ＝ 水を わけあう）
//   第4部の 顔の ふし「海の 向こうの ふし」（主音 → 5度 → 6度。audio-c12a.js の SEA_MOTIF）は
//     約束の 場面の B（5小節め）と 第1章 完の 題の 画面（はじめと さいご）で 鳴らす（旅は つづく）
//
// ・c12_mt … みなもとの山（ホ長調 100。山の 洞窟を 上へ。滝の 裏・水の 流れ。ダンジョンの 階で 楽器が ふえる:
//     いちばん 下の 階〈0.4〉笛・ベース・はじく 音の 水 ／ 2階 ＋ たいこ ／ 3階 ＋ 弦の のばし ／ いちばん 上 ＋ ベルの 光。
//     上の 階ほど 明るく 広がる）
// ・c12_gabryu … 湖のぬしの目覚め（ハ短調 138。大きくて 古い 竜。こわいが 悪者では ない ＝ C は ねむりの 子守歌〈変イ長調〉。
//     水を 飲む たびに 曲が 1だん 強く なる: だん 1〈ごくり 1小節 → 大きい 形・半音 上〉・だん 2〈ごくり → 大きい 形・全音 上〉）
// ・c12_promise … 分け合う水（ト長調 76。くり返さない。王と 村の 人が 水を わける。あたたかい。さいごは 高い ソ）
// ・c12_ch1_end … 旅は続く（第1章 完の 題の 画面。ニ長調 96 → 80。くり返さない。短い しめくくり。海の 向こうの ふしで 始まり、海の 向こうの ふしで おわる）
//
// メロディは 手で 書く。ベース・きざみ・和音・アルペジオは audio-c9a.js と 同じ 小さな 道具（C9A_TOOLS）で 作る
import { C9A_TOOLS } from './audio-c9a.js?v=a6da5a1da926';
import { SEA_MOTIF } from './audio-c12a.js?v=a6da5a1da926';

const { SHARP, FLAT, bassLine, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };

// みなもとの ふし（半音の 数で。ド・レ・ミ・ソ）。竜は 短調で ド・レ・ミb・ソ
export const SOURCE_MOTIF = [0, 2, 4, 7];
export const DRAGON_MOTIF = [0, 2, 3, 7];
export { SEA_MOTIF };

// ═════════════ c12_mt: みなもとの山（ホ長調 100）═════════════
// 山の 中の 洞窟を 上へ。滝の 裏・水の 流れる 道。上の 階ほど 光が さして 明るく 広がる。
//   intro（水の 音）→ A（みなもとの ふし ミ・ファ#・ソ#・シ。1歩ずつ 上る）→ B（滝の 裏。嬰ハ短調・水が 16分で 落ちる）
//   → C（光が さす。イ長調の 和音から 明るく 広がる）→ A2
//   ダンジョンの 深さで 楽器が ふえる（`MT_LAYERS`）。ふし・形・調・テンポは かえない
const MT = {
  intro: ['E', 'B'],
  A: ['E', 'B', 'C#m', 'A', 'E', 'B', 'F#m B', 'E'],
  B: ['C#m', 'A', 'B', 'G#m', 'C#m', 'A', 'F#m', 'B'],
  C: ['A', 'E', 'F#m', 'C#m', 'A', 'E', 'B', 'B'],
  A2: ['E', 'B', 'C#m', 'A', 'E', 'B', 'F#m B', 'E'],
};
const MT_A = [
  'E5:4! F#5:4 G#5:4 B5:4', 'A5:6 G#5:2 F#5:8', 'G#5:4 B5:4 E6:6 D#6:2', 'C#6:8 B5:4 A5:4',
  'E5:4! F#5:4 G#5:4 B5:4', 'D#6:6 C#6:2 B5:8', 'A5:4 C#6:4 B5:4 D#6:4', 'E6:12! r:4',
];
// 滝の 裏（ふしは 長く・少し くらい）
const MT_B = [
  'G#5:6! E5:2 C#6:8', 'C#6:6 B5:2 A5:8', 'B5:4 D#6:4 F#6:6 E6:2', 'D#6:8 B5:8',
  'G#5:6! B5:2 E6:8', 'E6:4 C#6:4 A5:4 C#6:4', 'A5:6 F#5:2 C#6:8', 'B5:4 D#6:4 F#6:4 A6:4',
];
// 光が さす（高い 所から 明るく）
const MT_C = [
  'A6:8 E6:4 C#6:4', 'B5:8 G#5:4 B5:4', 'C#6:8 A5:4 F#5:4', 'G#5:12 r:4',
  'A5:4 C#6:4 E6:4 A6:4', 'G#6:8 E6:4 B5:4', 'F#6:8 D#6:4 B5:4', 'A5:4 B5:4 D#6:4 B5:4',
];
const MT_A2 = [...MT_A.slice(0, 6), 'C#6:4 A5:4 B5:4 D#6:4', 'E6:8! B5:4 G#5:4'];
// 水の 流れ（はじく 音。8分で 上って 下りる）・滝（16分で 落ちる）
export const RIPPLE = '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2';
export const FALLS = '5:1 4:1 3:1 2:1 1:1 0:1 r:2 5:1 4:1 3:1 2:1 1:1 0:1 r:2';
const MT_DR = 'k:4! sh:2? sh:2? tl:4 sh:2? sh:2?';
// 深さの 強さで 鳴る 物。山は 下から 上へ 上る ので、いちばん 下の 階（入り口）が 0.4・いちばん 上が 1（ぜんぶ）
//   4階の 時 0.4・0.6・0.8・1、5階の 時 0.4・0.55・0.7・0.85・1
export const MT_LAYERS = [
  { floor: 1, intensity: 0.4, add: ['flute', 'bass', 'pluck'] },
  { floor: 2, intensity: 0.55, add: ['drums'] },
  { floor: 3, intensity: 0.7, add: ['strings'] },
  { floor: 4, intensity: 0.85, add: ['bell'] },
];

const c12Mt = {
  bpm: 100, bar: 16, reverb: 0.4, fill: 0, night: {},
  parts: [
    // 山の 風の 笛
    { i: 'flute', v: 0.11, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },
    // 水の 流れ
    { i: 'pluck', v: 0.05, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 広がる（3階から）
    { i: 'strings', v: 0.032, role: 'harmony', minIntensity: 0.65, pan: -0.25 },
    // 上から さす 光（いちばん 上）
    { i: 'bell', v: 0.03, role: 'harmony', minIntensity: 0.82, pan: 0 },
    { drums: true, v: 0.26, minIntensity: 0.5 },
  ],
  sections: {
    intro: [
      'r:16 r:8 B4:4 D#5:4',
      bassLine(MT.intro, '1:8 5:8', { lo: 33, ...S }),
      arp(MT.intro, RIPPLE, { center: 64, ...S }),
      pad(MT.intro, { center: 62, mods: '?', ...S }),
      arp(MT.intro, ['r:12 4:4?', 'r:8 3:4? 4:4?'], { center: 84, ...S }),
      drums(2, 'r:4 sh:2? sh:2? r:4 sh:2? sh:2?', { last: 'k:4! sh:2? sh:2? tl:2 tl:2 t:2 th:2' }),
    ],
    A: [
      bars(MT_A),
      bassLine(MT.A, '1:4! 5:4 8:4 5:4', { lo: 33, ...S }),
      arp(MT.A, RIPPLE, { center: 64, ...S }),
      pad(MT.A, { center: 62, mods: '?', ...S }),
      arp(MT.A, ['r:12 4:4?', 'r:8 3:4? 2:4?'], { center: 84, ...S }),
      drums(8, MT_DR, { last: 'k:4! sh:2? sh:2? tl:2 tl:2 t:2 th:2' }),
    ],
    // 滝の 裏（水が 16分で 落ちる・ベースは のばす）
    B: [
      bars(MT_B),
      bassLine(MT.B, '1:8! 5:8', { lo: 33, ...S }),
      arp(MT.B, FALLS, { center: 64, ...S }),
      pad(MT.B, { center: 60, mods: '?', ...S }),
      arp(MT.B, ['r:8 4:8?', 'r:16'], { center: 84, ...S }),
      drums(8, 'k:4! sh:2? sh:2? tl:4? r:4', { last: FILL }),
    ],
    // 光が さす（ベルが ふえる・小だいこも 小さく）
    C: [
      bars(MT_C),
      bassLine(MT.C, '1:4! 5:4 8:4 5:4', { lo: 33, ...S }),
      arp(MT.C, '0:2 2:2 1:2 3:2 2:2 4:2 3:2 5:2', { center: 64, ...S }),
      pad(MT.C, { center: 64, mods: '?', ...S }),
      arp(MT.C, '0:4? 2:4? 4:4? 2:4?', { center: 86, ...S }),
      drums(8, 'k:4! sh:2? sh:2? s:4? sh:2? sh:2?', { last: 'k:4! sh:2? sh:2? s:2 s:2 t:2 th:2' }),
    ],
    A2: [
      bars(MT_A2),
      bassLine(MT.A2, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:8! 5:8'], { lo: 33, ...S }),
      arp(MT.A2, RIPPLE, { center: 67, ...S }),
      pad(MT.A2, { center: 64, mods: '?', ...S }),
      arp(MT.A2, ['r:12 4:4?', 'r:8 4:4? 3:4?'], { center: 86, ...S }),
      drums(8, MT_DR, { last: 'k:4! sh:2? sh:2? tl:4 r:4' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c12_gabryu: 湖のぬしの目覚め（ハ短調 138）═════════════
// みなもと湖で ねむって いた 大きくて 古い 竜が 目を さます。こわい。でも 悪者では ない（のどが かわいた だけ）。
//   ふしは ブラス（大きく・古い）・低い オルガン（古さ）・はじく 音の 水の うねり・たいこは 大きな 足音（低い タム）。
//   intro（目覚め）→ A（みなもとの ふしを 短調で ド・レ・ミb・ソ。ゆっくり 大きく）→ B（水が うねる。変イ・変ロ・変ホ）
//   → C（ねむりの 子守歌。変イ長調・やさしく ＝ 本当は ねむりたい だけ）→ A2
//   水を 飲む たびに 1だん 強く なる（だんは 次の 小節の 頭から）:
//     だん 0 … ふつうの 形
//     だん 1 … 1回 飲んだ: ごくり 1小節（`gulp`）→ 大きい 形（wA・wB・wC・wA2。同じ ふしの まま ベースが 8分で 走る・
//              キックと タムが ふえる・水が 16分で うねる）。半音 上・テンポ 1.04ばい
//     だん 2 … 2回 飲んだ: ごくり → 大きい 形。全音 上・1.08ばい
const GB = {
  intro: ['Cm', 'G'],
  A: ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Cm', 'Fm G', 'Cm'],
  B: ['Ab', 'Bb', 'Eb', 'Cm', 'Ab', 'Bb', 'G', 'G'],
  C: ['Ab', 'Eb', 'Fm', 'Bb', 'Ab', 'Eb', 'Fm Bb', 'G'],
  A2: ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Cm', 'Fm G', 'Cm'],
  gulp: ['Cm'],
};
const GAB_A = [
  'C5:6! D5:2 Eb5:4 G5:4', 'C6:8 Bb5:4 G5:4', 'Ab5:6 G5:2 Eb5:4 C5:4', 'D5:4 G5:4 B5:6 G5:2',
  'C5:6! D5:2 Eb5:4 G5:4', 'Eb6:8 D6:4 C6:4', 'F5:4 Ab5:4 G5:4 B5:4', 'C6:12 r:4',
];
// 水が うねる
const GAB_B = [
  'Eb6:6! C6:2 Ab5:8', 'D6:6 Bb5:2 F5:8', 'G5:4 Bb5:4 Eb6:4 G6:4', 'G6:6 F6:2 Eb6:8',
  'Ab6:6 G6:2 F6:4 Eb6:4', 'D6:6 Bb5:2 F6:8', 'G6:4 F6:4 D6:4 B5:4', 'G5:4 B5:4 D6:4 F6:4',
];
// ねむりの 子守歌（本当は ねむりたい だけ）
const GAB_C = [
  'C6:8 Bb5:4 Ab5:4', 'G5:12 Bb5:4', 'Ab5:8 C6:4 F6:4', 'D6:12 r:4',
  'C6:8 Eb6:4 Ab6:4', 'G6:12 F6:2 Eb6:2', 'F6:4 Eb6:4 D6:8', 'B5:8 D6:4 G5:4',
];
const GAB_A2 = [...GAB_A.slice(0, 6), 'F5:4 Ab5:4 G5:4 D6:4', 'C6:8! G5:4 C5:4'];
// ごくり（水を 飲む。ごっくん ごっくん）
export const GULP = 'G5:3! Eb5:1 C5:4 G5:3! Eb5:1 C5:4';
const GAB_BASS = '1:4! 1:2 8:2 5:4 1:4';
const POWER_BASS = '1:2! 1:2 8:2 1:2 5:2 1:2 8:2 1:2';
const GAB_DR = 'k:4! tl:2 k:2 s:4 tl:2 tl:2';
const POWER_DR = 'k:2! k:2 tl:2 k:2 s:2 k:2 tl:1 tl:1 s:2';
export const GABRYU_DRINK_FORM = ['gulp', 'wA', 'wB', 'wC', 'wA2'];

// ふつうの 形と 大きい 形の 区切りを 同じ ふしで 作る
function gabSec(prog, mel, { power = false, bassPat, first, last, organ, water, dr } = {}) {
  const bp = bassPat || (power ? POWER_BASS : GAB_BASS);
  return [
    bars(mel),
    bassLine(prog, bp, { lo: 36, ...F }),
    pad(prog, { center: 62, mods: power ? '' : '?', ...F }),
    guide(prog, organ || (power ? 'x:4! x:4 x:4 x:4' : 'x:8 x:8'), { center: 58, ...F }),
    arp(prog, water || (power ? '0:1 1:1 2:1 1:1 0:1 1:1 2:1 3:1 0:1 1:1 2:1 1:1 0:1 1:1 2:1 3:1' : '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2'), { center: 67, ...F }),
    drums(prog.length, dr || (power ? POWER_DR : GAB_DR), { first, last: last || FILL }),
  ];
}
const LULLABY = {
  bassPat: '1:8! 5:8', organ: 'x:16', water: '0:4 1:4 2:4 1:4', dr: 'tl:4? r:4 sh:4? r:4',
};

const c12Gabryu = {
  bpm: 138, bar: 16, reverb: 0.36, fill: 0, night: {},
  parts: [
    // 大きく 古い ふし
    { i: 'brass', v: 0.08, role: 'lead' },
    { i: 'bass', v: 0.18, role: 'bass' },
    { i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 古さ（低い オルガン）
    { i: 'organ', v: 0.022, role: 'harmony', minIntensity: 0, pan: 0 },
    // 水の うねり
    { i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { drums: true, v: 0.34, minIntensity: 0 },
  ],
  sections: {
    // 目覚め（大きな 足音）
    intro: [
      'r:16 r:8 G4:4 B4:4',
      bassLine(GB.intro, '1:16', { lo: 36, ...F }),
      pad(GB.intro, { center: 62, mods: '?', ...F }),
      guide(GB.intro, 'x:16', { center: 58, ...F }),
      arp(GB.intro, ['r:8 0:2 1:2 2:2 1:2', '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2'], { center: 67, ...F }),
      drums(2, 'tl:4! r:4 tl:4 r:4', { last: 'tl:2! tl:2 tl:2 tl:2 t:2 t:2 th:2 th:2' }),
    ],
    A: gabSec(GB.A, GAB_A, { first: 'c:4! tl:2 k:2 s:4 tl:2 tl:2' }),
    B: gabSec(GB.B, GAB_B, { organ: 'x:4 x:4 x:8' }),
    C: gabSec(GB.C, GAB_C, { ...LULLABY, last: 'tl:4? r:4 tl:2 tl:2 t:2 th:2' }),
    A2: gabSec(GB.A2, GAB_A2, { bassPat: [...Array(7).fill(GAB_BASS), '1:4! 5:4 1:4 r:4'] }),
    // ごくり（水を 飲んだ！）
    gulp: [
      GULP,
      bassLine(GB.gulp, '1:2! 1:2 1:2 1:2 1:2 1:2 1:2 1:2', { lo: 36, ...F }),
      pad(GB.gulp, { center: 62, ...F }),
      guide(GB.gulp, 'x:4! x:4 x:4 x:4', { center: 58, ...F }),
      arp(GB.gulp, '5:1 4:1 3:1 2:1 1:1 0:1 r:2 5:1 4:1 3:1 2:1 1:1 0:1 r:2', { center: 67, ...F }),
      'tl:2! tl:2 tl:2 tl:2 tl:2 tl:2 t:1 t:1 th:1 th:1',
    ],
    // 大きい 形（水を 飲んで 強く なった）
    wA: gabSec(GB.A, GAB_A, { power: true, first: 'c:2! k:2 tl:2 k:2 s:2 k:2 tl:1 tl:1 s:2' }),
    wB: gabSec(GB.B, GAB_B, { power: true }),
    wC: gabSec(GB.C, GAB_C, { power: true, organ: 'x:8 x:8', water: '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2' }),
    wA2: gabSec(GB.A2, GAB_A2, { power: true }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  // だん 0 ふつう ・ だん 1（1回 飲んだ。半音 上）・ だん 2〜3（2回 飲んだ。全音 上）
  phases: [
    { transpose: 0, tempo: 1 },
    { transpose: 1, tempo: 1.04, form: GABRYU_DRINK_FORM, loopFrom: 1 },
    { transpose: 2, tempo: 1.08, form: GABRYU_DRINK_FORM, loopFrom: 1 },
  ],
  // ピンチ: 主音（ド）と 半音上の レb
  pinch: { n: 'C7:2 Db7:2 C7:2 G6:2 C7:2 Db7:2 C7:2 Eb7:2', i: 'chip_arp', v: 0.035 },
};

// ═════════════ c12_promise: 分け合う水（ト長調 76。くり返さない）═════════════
// 竜が ねむり、王と かれ川の 村の 人が 水を わける 約束を する。あたたかい。
//   intro（ハープが のぼる）→ A（みなもとの ふしを 長調で ソ・ラ・シ・レ ＝ 水を わけあう）
//   → B（弦が 広がる。5小節めに 海の 向こうの ふし ソ・レ・ミ ＝ 旅は つづく。さいごは 高い ソ）
const PR = {
  intro: ['G', 'D'],
  A: ['G', 'D', 'Em', 'C', 'G', 'Bm', 'C D', 'G'],
  B: ['C', 'G', 'Am', 'Em', 'C', 'G', 'Am D', 'G'],
};
const PROMISE_A = [
  'G5:4! A5:4 B5:4 D6:4', 'F#6:6 E6:2 D6:8', 'E6:4 G6:4 B5:6 A5:2', 'C6:6 B5:2 A5:4 G5:4',
  'G5:4! A5:4 B5:4 D6:4', 'F#6:6 E6:2 D6:4 B5:4', 'C6:4 E6:4 D6:4 F#6:4', 'G6:12 r:4',
];
const PROMISE_B = [
  'E6:6! D6:2 C6:8', 'B5:6 A5:2 G5:8', 'A5:4 C6:4 E6:6 D6:2', 'B5:12 r:4',
  'G5:4! D6:4 E6:8', 'D6:6 B5:2 G5:8', 'A5:4 C6:4 F#6:4 A6:4', 'G6:16!',
];
// ハープ（はじく 音。8分で 上って 下りる）
export const HARP_UP = '0:2 1:2 2:2 3:2 4:2 5:2 6:4';

const c12Promise = {
  bpm: 76, bar: 16, once: true, reverb: 0.5, night: {},
  parts: [
    { i: 'soft_lead', v: 0.12, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: -0.2 },
    // ハープ
    { i: 'pluck', v: 0.05, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // 水の きらきら
    { i: 'bell', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.2, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 D5:4 F#5:4',
      bassLine(PR.intro, '1:16', { lo: 36, ...S }),
      pad(PR.intro, { center: 62, mods: '?', ...S }),
      arp(PR.intro, HARP_UP, { center: 64, ...S }),
      arp(PR.intro, ['r:16', 'r:8 2:4? 4:4?'], { center: 79, ...S }),
      drums(2, 'r:16', { last: 'r:8 sh:4? sh:4?' }),
    ],
    A: [
      bars(PROMISE_A),
      bassLine(PR.A, '1:8 5:8', { lo: 36, ...S }),
      pad(PR.A, { center: 62, mods: '?', ...S }),
      arp(PR.A, '0:2 1:2 2:2 3:2 2:2 1:2 2:2 3:2', { center: 64, ...S }),
      arp(PR.A, ['r:12 4:4?', 'r:16'], { center: 81, ...S }),
      drums(8, 'k:4? r:4 sh:4? r:4', { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
    ],
    // 弦が 広がる（ベルが ふえる）
    B: [
      bars(PROMISE_B),
      bassLine(PR.B, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:16'], { lo: 36, ...S }),
      pad(PR.B, { center: 64, mods: '?', ...S }),
      `${arp(PR.B.slice(0, 7), '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', { center: 64, ...S })} ${arp(PR.B.slice(7), HARP_UP, { center: 64, ...S })}`,
      `${arp(PR.B.slice(0, 7), '0:2? 2:2? 1:2? 3:2? 2:2? 4:2? 3:2? 5:2?', { center: 79, ...S })} ${arp(PR.B.slice(7), '0:2? 1:2? 2:2? 3:2? 4:8?', { center: 81, ...S })}`,
      drums(8, 'k:4 sh:2? sh:2? tl:4? sh:2? sh:2?', { last: 'k:4 r:12' }),
    ],
  },
  form: ['intro', 'A', 'B'],
};

// ═════════════ c12_ch1_end: 第1章 完の 題の 画面（ニ長調 96 → 80。くり返さない）═════════════
// 「第1章 海の向こうへ 完」。短い しめくくり。第4部の 題の 曲と 同じ ニ長調で、海の 向こうの ふし（レ・ラ・シ）で 始まり、
//   さいごも 海の 向こうの ふしで おわる（ニ長調の 和音・シンバル）。
//   intro（1小節。オルゴールが のぼる・タムの ロール）→ A（4小節。ブラスの 海の 向こうの ふし）→ end（4小節。80 に おそく。さいごは レ）
const EN = {
  intro: ['D'],
  A: ['D', 'G', 'Em', 'A'],
  end: ['G', 'Em A', 'D', 'D'],
};
const END_A = ['D5:4! A5:4 B5:8', 'B5:4 D6:4 G6:8', 'G6:6 F#6:2 E6:4 B5:4', 'C#6:4 E6:4 A6:8'];
const END_END = ['D6:8 G6:4 B5:4', 'E6:4 G6:4 F#6:4 C#6:4', 'D5:4! A5:4 B5:4 A5:4', 'D6:12! r:4'];
export const END_BPM = { intro: 96, A: 96, end: 80 };

const c12Ch1End = {
  bpm: 96, bar: 16, once: true, reverb: 0.45, night: {},
  parts: [
    { i: 'brass', v: 0.08, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 雲の あいだの 光（のぼる）
    { i: 'musicbox', v: 0.028, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'bell', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.3, minIntensity: 0 },
  ],
  sections: {
    intro: { bpm: END_BPM.intro, ch: [
      'r:8 A5:4 C#6:4',
      bassLine(EN.intro, '1:16', { lo: 38, ...S }),
      pad(EN.intro, { center: 62, mods: '?', ...S }),
      arp(EN.intro, '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:2? 7:2?', { center: 67, ...S }),
      'r:16',
      'tl:2? tl:2? tl:2? tl:2 t:2 t:2 th:2 th:2',
    ] },
    A: { bpm: END_BPM.A, ch: [
      bars(END_A),
      bassLine(EN.A, '1:4! 1:4 5:4 1:4', { lo: 38, ...S }),
      pad(EN.A, { center: 62, ...S }),
      arp(EN.A, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 76, ...S }),
      arp(EN.A, ['r:12 4:4?', 'r:16'], { center: 81, ...S }),
      drums(4, 'k:4! r:2 k:2 s:4 r:4', { first: 'c:4! r:2 k:2 s:4 r:4', last: 'k:4! r:2 k:2 s:2 s:2 t:2 th:2' }),
    ] },
    // おそく して しめくくる
    end: { bpm: END_BPM.end, ch: [
      bars(END_END),
      bassLine(EN.end, ['1:8! 5:8', '1:8! 1:8', '1:8! 5:8', '1:16!'], { lo: 38, ...S }),
      pad(EN.end, { center: 64, ...S }),
      arp(EN.end, ['0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?', '0:2? 1:2? 2:2? 3:2? 0:2? 1:2? 2:2? 3:2?', '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:4?', 'r:16'], { center: 72, ...S }),
      arp(EN.end, ['r:16', 'r:16', 'r:8 4:8?', '2:16?'], { center: 81, ...S }),
      // 3小節めで タムの ロール → さいごは シンバル
      'k:4! r:4 tl:4? r:4 k:4! r:4 tl:4? r:4 tl:2 tl:2 t:2 t:2 th:2 th:2 s:2 s:2 c:4! r:12',
    ] },
  },
  form: ['intro', 'A', 'end'],
};

for (const tr of [c12Mt, c12Gabryu, c12Promise, c12Ch1End]) tr.ch = oldView(tr);

// テストが 見る ふし・和音
export const C12D_LINES = {
  mtA: MT_A, mtB: MT_B, mtC: MT_C, mtA2: MT_A2,
  gabA: GAB_A, gabB: GAB_B, gabC: GAB_C, gabA2: GAB_A2,
  promiseA: PROMISE_A, promiseB: PROMISE_B, endA: END_A, endEnd: END_END,
};
export const C12D_CHORDS = { mt: MT, gabryu: GB, promise: PR, end: EN };

// 曲の id は docs/plan-part4.md の「実装メモ（第4幕 F班 … 曲）」（かえない）
export const C12D_TRACKS = {
  c12_mt: c12Mt,
  c12_gabryu: c12Gabryu,
  c12_promise: c12Promise,
  c12_ch1_end: c12Ch1End,
};
export const C12D_IDS = Object.keys(C12D_TRACKS);
