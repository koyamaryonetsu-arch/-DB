// 第4部 第1章 第3幕「水をためる国」の 曲（F班。audio.js が 前の 曲の 上に かぶせる。書き方は docs/plan-r77-audio.md の 2）
// 曲の せつめい（キー・形・はやさ・つなぐ 所）は docs/plan-part4.md の「実装メモ（第3幕 F班 … 曲）」。
// 曲は すべて この ゲームの オリジナル（ほかの 作品の 曲を まねて いない。はかせの ボス戦も、もとの 作品の 曲を 借りて いない）。
//   第4部の 顔の ふし「海の 向こうの ふし」（主音 → 5度 → 6度。audio-c12a.js の SEA_MOTIF）を かれ川の 道と 水が 流れる 場面の はじめに 使う
//   （かれた 川では ドリアの 6度〈シ〉で 少し さみしく、水が もどると 長調で あたたかく）。
//   はかせの ふし（`DOCTOR_MOTIF`: 主音・主音・5度・オクターブ上・その 半音下・5度 ＝ 「えっへん！」）を、
//   大ダムの いちばん 下の 階の ブラス・あわの ロボの 曲の B・ボス戦の A と B の はじめに 使う（ロボを 作ったのは はかせ）
//
// ・c12_dryriver … かれ川の道（ニの ドリア 104。大陸の フィールド。かわいた 風・旅。A 海の 向こうの ふし → B 広い 空〈ヘ長調の 明るさ〉
//     → C かわいた 風〈ニ短調の 自然な 形・スネアなし〉→ A2）
// ・c12_aqua … 水の都（変ロ長調 92。水が たっぷりの 町。A は ふん水〈オルゴールが 16分で 上って 下りる〉・
//     B は きちんと した 都〈付点の 行進・ブラスの 合いの手〉→ A2）
// ・c12_dam … 大ダムの歯車（ト短調 120。機械の 中。ダンジョンの 深さで 楽器が ふえる:
//     1階〈0.4〉ふし・ベース・マリンバの 歯車 ／ 2階 ＋ たいこ ／ 3階 ＋ のばし ／ いちばん 下 ＋ ブラス〈はかせの ふし〉）
// ・c12_waidam … 赤青黄の大マシン（ホ短調 168。いばった はかせと 機械。ボディの 色が かわる たびに 曲が 1だん 上がる:
//     赤〈だん 0〉→ 青〈だん 1。サイレン 1小節・半音 上〉→ 黄〈だん 2。サイレン・全音 上・ベースが 8分で 走る 大きい 形〉）
// ・c12_flow … 流れだした水（ニ長調 80。くり返さない。川に 水が もどる・あたたかい。はじく 音の 水が 4分 → 8分 → 16分と ふえる）
// ・c12_bubble … ぷくぷくあわロボ（イ短調 152。中ボスの 短い 曲。あわが はじける オルゴール・B で はかせの ふし）
//
// メロディは 手で 書く。ベース・きざみ・和音・アルペジオは audio-c9a.js と 同じ 小さな 道具（C9A_TOOLS）で 作る
import { C9A_TOOLS } from './audio-c9a.js?v=a0bfb042960f';
import { SEA_MOTIF } from './audio-c12a.js?v=a0bfb042960f';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };

// はかせの ふし（半音の 数で。ド・ド・ソ・ド'・シ・ソ）。リズムは 8分・8分・4分・付点8分・16分・4分
export const DOCTOR_MOTIF = [0, 0, 7, 12, 11, 7];
const doctor = (n1, n5, n8, n7) => `${n1}:2! ${n1}:2. ${n5}:4 ${n8}:3 ${n7}:1 ${n5}:4`;
export { SEA_MOTIF };

// ═════════════ c12_dryriver: かれ川の道（ニの ドリア 104）═════════════
// しおさいの 港から 大陸の 西の 谷を 上る。川は かれて、かわいた 風が ふく。でも 旅は つづく。
//   intro（風）→ A（海の 向こうの ふし レ・ラ・シ。シは ドリアの 6度）→ B（広い 空。ヘ長調の 明るさ）
//   → C（かわいた 風。シb の 自然な 短調・スネアなし・はじく 音も 休む）→ A2（さいごは 高い レ）
const DR = {
  intro: ['Dm', 'G'],
  A: ['Dm', 'G', 'Dm', 'C', 'Dm', 'G', 'Am', 'Dm'],
  B: ['F', 'C', 'G', 'Dm', 'F', 'C', 'Em', 'A'],
  C: ['Dm', 'Bb', 'C', 'Am', 'Dm', 'Bb', 'Gm', 'A'],
  A2: ['Dm', 'G', 'Dm', 'C', 'Dm', 'G', 'Am', 'Dm'],
};
const DRY_A = [
  'D5:3! A5:3 B5:6 A5:2 F5:2', 'G5:6 B5:2 D6:8', 'C6:3 A5:3 F5:6 E5:2 D5:2', 'E5:6 G5:2 C6:4 B5:4',
  'D5:3! A5:3 B5:4 D6:4 E6:2', 'F6:6 E6:2 D6:4 B5:4', 'E6:6 C6:2 A5:4 G5:4', 'A5:4 F5:4 D5:8',
];
const DRY_B = [
  'A5:8 C6:4 F6:4', 'E6:8 D6:4 C6:4', 'D6:6 B5:2 G5:4 B5:4', 'A5:12 r:4',
  'A5:4 C6:4 F6:6 G6:2', 'E6:4 G6:4 E6:4 C6:4', 'B5:6 G5:2 E5:8', 'C#6:8 E6:4 A5:4',
];
// かわいた 風（ふしは 低く・長く）
const DRY_C = [
  'F5:8 E5:4 D5:4', 'D5:8 F5:4 Bb5:4', 'G5:8 E5:4 C5:4', 'E5:12 r:4',
  'A5:8 G5:4 F5:4', 'F5:8 D5:4 Bb5:4', 'Bb5:8 A5:4 G5:4', 'A5:8 C#6:4 A5:4',
];
const DRY_A2 = [...DRY_A.slice(0, 6), 'E6:4 G6:4 E6:4 C6:4', 'D6:12! r:4'];
// 旅の 足どり（はじく 音のギター。8分で 上って 下りる）
export const TRAVEL = '0:2 1:2 2:2 1:2 3:2 2:2 1:2 2:2';
const DRY_DR = 'k:4! sh:2? sh:2? R:4 sh:2? sh:2?';

const c12DryRiver = {
  bpm: 104, bar: 16, reverb: 0.24, fill: 0, night: {},
  parts: [
    // 風の 笛
    { i: 'flute', v: 0.11, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    // 旅の ギター
    { i: 'pluck', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'strings', v: 0.028, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // かわいた 木の 音（カラッ）
    { i: 'marimba', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.26, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 E5:4 F5:4',
      bassLine(DR.intro, '1:8 5:8', { lo: 38, ...F }),
      arp(DR.intro, 'r:8 0:2 1:2 2:2 3:2', { center: 64, ...F }),
      pad(DR.intro, { center: 60, mods: '?', ...F }),
      rest(2),
      drums(2, 'r:4 sh:2? sh:2? r:4 sh:2? sh:2?', { last: 'k:4! sh:2? sh:2? R:2 R:2 t:2 th:2' }),
    ],
    A: [
      bars(DRY_A),
      bassLine(DR.A, '1:4! 5:4 8:4 5:4', { lo: 38, ...F }),
      arp(DR.A, TRAVEL, { center: 64, ...F }),
      pad(DR.A, { center: 60, mods: '?', ...F }),
      comp(DR.A, 'r:4 l:2. r:2 r:4 l:2. r:2', { center: 67, ...F }),
      drums(8, DRY_DR, { last: 'k:4! sh:2? sh:2? R:2 R:2 t:2 th:2' }),
    ],
    // 広い 空
    B: [
      bars(DRY_B),
      bassLine(DR.B, '1:6! 5:2 8:4 5:4', { lo: 38, ...F }),
      arp(DR.B, '0:2 1:2 2:2 3:2 2:2 1:2 2:2 3:2', { center: 64, ...F }),
      pad(DR.B, { center: 62, mods: '?', ...F }),
      comp(DR.B, 'r:4 x:2. r:2 r:4 x:2. r:2', { center: 67, ...F }),
      drums(8, 'k:4! sh:2? k:2 R:4 sh:2? sh:2?', { last: FILL }),
    ],
    // かわいた 風（たいこは シェイカーと 低い タムだけ）
    C: [
      bars(DRY_C),
      bassLine(DR.C, '1:8 5:8', { lo: 38, ...F }),
      arp(DR.C, ['r:8 0:4? 2:4?', 'r:16'], { center: 64, ...F }),
      pad(DR.C, { center: 60, mods: '?', ...F }),
      comp(DR.C, 'r:12 l:2. r:2', { center: 67, ...F }),
      drums(8, 'tl:4? sh:2? sh:2? r:4 sh:2? sh:2?', { last: 'tl:4 sh:2? sh:2? tl:2 tl:2 t:2 th:2' }),
    ],
    A2: [
      bars(DRY_A2),
      bassLine(DR.A2, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:12 r:4'], { lo: 38, ...F }),
      arp(DR.A2, TRAVEL, { center: 67, ...F }),
      pad(DR.A2, { center: 62, mods: '?', ...F }),
      comp(DR.A2, 'r:4 l:2. r:2 r:4 l:2. r:2', { center: 67, ...F }),
      drums(8, DRY_DR, { last: 'k:4! sh:2? sh:2? r:8' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c12_aqua: 水の都（変ロ長調 92）═════════════
// 水が たっぷりの 都。ふん水・水路。きれいだが 少し かたい（王さまの 都）。
//   A（なめらかな ふし・オルゴールの ふん水が 16分で 上って 下りる）
//   → B（きちんと した 都。付点の 行進・ブラスの 合いの手・ベースは 短く 切る）→ A2
const AQ = {
  intro: ['Bb', 'F'],
  A: ['Bb', 'F', 'Gm', 'Eb', 'Bb', 'Cm F', 'Eb F', 'Bb'],
  B: ['Eb', 'Bb', 'Cm', 'F', 'Gm', 'Eb', 'C', 'F'],
  A2: ['Bb', 'F', 'Gm', 'Eb', 'Bb', 'Cm F', 'Eb F', 'Bb'],
};
const AQUA_A = [
  'Bb5:6! C6:2 D6:4 F6:4', 'C6:6 A5:2 F5:8', 'G5:4 Bb5:4 D6:4 G6:4', 'F6:6 Eb6:2 Bb5:8',
  'Bb5:6! C6:2 D6:4 F6:4', 'G6:6 Eb6:2 C6:4 A5:4', 'Bb5:4 G5:4 A5:4 C6:4', 'Bb5:12! r:4',
];
// きちんと した 都（付点の 行進）
const AQUA_B = [
  'G5:3! G5:1 Bb5:4 Eb6:6 D6:2', 'D6:4 C6:4 Bb5:8', 'C6:3! C6:1 Eb6:4 G6:6 F6:2', 'F6:4 Eb6:4 C6:8',
  'Bb5:3! Bb5:1 D6:4 G6:6 F6:2', 'Eb6:4 D6:4 Bb5:8', 'E6:4 G6:4 E6:4 C6:4', 'F6:4 C6:4 A5:4 C6:4',
];
const AQUA_A2 = [...AQUA_A.slice(0, 6), 'Bb5:4 G5:4 C6:4 A5:4', 'Bb5:16!'];
// ふん水（オルゴール。16分で 上って 下りる）
export const FOUNTAIN = '0:1? 1:1? 2:1? 3:1? 4:1? 5:1? 4:1? 3:1? r:8';
const AQUA_DR = 'k:4! sh:4? R:4? sh:4?';

const c12Aqua = {
  bpm: 92, bar: 16, reverb: 0.42, fill: 0, night: {},
  parts: [
    { i: 'soft_lead', v: 0.1, role: 'lead' },
    { i: 'bass', v: 0.14, role: 'bass' },
    { i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // ふん水
    { i: 'musicbox', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // きちんと した 都の 合いの手
    { i: 'brass', v: 0.032, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.24, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 C5:4 Eb5:4',
      bassLine(AQ.intro, '1:8 5:8', { lo: 34, ...F }),
      pad(AQ.intro, { center: 62, mods: '?', ...F }),
      arp(AQ.intro, FOUNTAIN, { center: 77, ...F }),
      rest(2),
      drums(2, 'r:4 sh:4? r:4 sh:4?', { last: 'k:4! sh:4? R:2? R:2? t:2 th:2' }),
    ],
    A: [
      bars(AQUA_A),
      bassLine(AQ.A, '1:4! 5:4 8:4 5:4', { lo: 34, ...F }),
      pad(AQ.A, { center: 62, mods: '?', ...F }),
      arp(AQ.A, FOUNTAIN, { center: 77, ...F }),
      rest(8),
      drums(8, AQUA_DR, { last: 'k:4! sh:4? R:2 R:2 th:2 t:2' }),
    ],
    // きちんと した 都（ベースは 短く・ブラスの 合いの手・小だいこの 行進）
    B: [
      bars(AQUA_B),
      bassLine(AQ.B, '1:2! r:2 1:2. r:2 5:2 r:2 5:2. r:2', { lo: 34, ...F }),
      pad(AQ.B, { center: 62, mods: '?', ...F }),
      arp(AQ.B, ['r:8 0:1? 1:1? 2:1? 3:1? r:4', 'r:16'], { center: 77, ...F }),
      guide(AQ.B, 'r:8 x:3. x:1 x:4', { center: 70, ...F }),
      drums(8, 'k:3! s:1? s:4? k:4 s:2? s:2?', { last: 'k:2! s:2 s:2 s:2 s:1 s:1 s:1 s:1 th:2 t:2' }),
    ],
    A2: [
      bars(AQUA_A2),
      bassLine(AQ.A2, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:16'], { lo: 34, ...F }),
      pad(AQ.A2, { center: 64, mods: '?', ...F }),
      arp(AQ.A2, FOUNTAIN, { center: 79, ...F }),
      guide(AQ.A2, 'r:8 x:8', { center: 70, ...F }),
      drums(8, AQUA_DR, { last: 'k:4! sh:4? r:8' }),
    ],
  },
  form: ['intro', 'A', 'B', 'A2'],
  loopFrom: 1,
};

// ═════════════ c12_dam: 大ダムの歯車（ト短調 120）═════════════
// 大きな ダムの 中。機械の 通路・レバー・シャッター。リズムの ある 曲（歯車が コチコチ・ベースが きざむ）。
//   ダンジョンの 深さで 楽器が ふえる（`DAM_LAYERS`）。ふし・形・調・テンポは かえない。
//   いちばん 下の 階の ブラスは、A の 1・5小節めで はかせの ふし（`DOCTOR_MOTIF`）を 鳴らす（この 先に はかせが いる）
const DM = {
  intro: ['Gm', 'D'],
  A: ['Gm', 'Gm', 'Eb', 'D', 'Gm', 'Gm', 'Cm', 'D'],
  B: ['Cm', 'Gm', 'Ab', 'Eb', 'Cm', 'Gm', 'Ab', 'D'],
  C: ['Eb', 'F', 'Gm', 'Gm', 'Eb', 'F', 'D', 'D'],
  A2: ['Gm', 'Gm', 'Eb', 'D', 'Gm', 'Gm', 'Cm D', 'Gm'],
};
const DAM_A = [
  'G5:2! G5:2. D6:2. G5:2 Bb5:2. A5:2. G5:4', 'D6:2! C6:2. Bb5:2. A5:2 G5:4 D5:4',
  'Eb5:2! G5:2. Bb5:2. G5:2 Eb6:4 Bb5:4', 'F#5:2! A5:2. D6:2. F#6:2 E6:2 D6:2 C6:2 A5:2',
  'G5:2! G5:2. D6:2. G5:2 Bb5:2. A5:2. G5:4', 'Bb5:2! C6:2. D6:2. F6:2 D6:4 Bb5:4',
  'Eb6:2! D6:2. C6:2. G5:2 Eb6:4 C6:4', 'D6:4! A5:2. F#5:2. D5:4 r:4',
];
// ポンプの 部屋（ふしが のびる・シb と ラb で おもく）
const DAM_B = [
  'C6:6! D6:2 Eb6:8', 'D6:6 Bb5:2 G5:8', 'Ab5:6 C6:2 Eb6:8', 'G6:6 F6:2 Eb6:4 Bb5:4',
  'C6:6! D6:2 Eb6:4 G6:4', 'F6:6 D6:2 Bb5:8', 'Eb6:6 C6:2 Ab5:4 C6:4', 'D6:4 C6:4 A5:4 F#5:4',
];
// 水の 管（8分で 上る）
const DAM_C = [
  'Eb5:2! G5:2 Bb5:2 G5:2 Eb5:2 G5:2 Bb5:2 Eb6:2', 'F5:2! A5:2 C6:2 A5:2 F5:2 A5:2 C6:2 F6:2',
  'G6:8 D6:4 Bb5:4', 'A5:4 Bb5:4 C6:4 D6:4',
  'Bb5:2! Eb6:2 G6:2 Eb6:2 Bb5:2 Eb6:2 G6:2 Eb6:2', 'C6:2! F6:2 A6:2 F6:2 C6:2 F6:2 A6:2 F6:2',
  'F#6:8 E6:4 D6:4', 'A5:4 F#5:4 D5:4 A5:4',
];
const DAM_A2 = [...DAM_A.slice(0, 6), 'Eb6:2! D6:2. C6:2. G5:2 A5:4 F#5:4', 'G5:4! D5:4 G5:4 r:4'];
// 歯車（マリンバ。コチ・コチ と 8分で）
export const GEAR = '0:2. 2:2. 1:2. 2:2. 0:2. 2:2. 1:2. 2:2.';
// はかせの ふし（ブラス。ト短調で ソ・ソ・レ・ソ・ファ#・レ）
const DAM_DOCTOR = doctor('G4', 'D5', 'G5', 'F#5');
const DAM_DR = 'k:2! h:2 R:2 h:2 k:2 k:2 R:2 h:2';
// 深さの 強さで 鳴る 物。4階の 時 0.4・0.6・0.8・1、5階の 時 0.4・0.55・0.7・0.85・1（さいごの 階は ぜんぶ）
export const DAM_LAYERS = [
  { floor: 1, intensity: 0.4, add: ['chip_square', 'bass', 'marimba'] },
  { floor: 2, intensity: 0.55, add: ['drums'] },
  { floor: 3, intensity: 0.7, add: ['pad'] },
  { floor: 4, intensity: 0.85, add: ['brass'] },
];

const c12Dam = {
  bpm: 120, bar: 16, reverb: 0.34, fill: 0, night: {},
  parts: [
    // 機械の ふし
    { i: 'chip_square', v: 0.07, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.17, role: 'bass', minIntensity: 0 },
    // 歯車
    { i: 'marimba', v: 0.05, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'pad', v: 0.045, role: 'harmony', minIntensity: 0.65, pan: -0.25 },
    // はかせの ふし（いちばん 下）
    { i: 'brass', v: 0.035, role: 'harmony', minIntensity: 0.82, pan: 0 },
    { drums: true, v: 0.3, minIntensity: 0.5 },
  ],
  sections: {
    intro: [
      'r:16 r:8 A5:4 F#5:4',
      bassLine(DM.intro, '1:2! 1:2 1:2 1:2 1:2 1:2 1:2 1:2', { lo: 31, ...F }),
      arp(DM.intro, GEAR, { center: 70, ...F }),
      pad(DM.intro, { center: 60, mods: '?', ...F }),
      rest(2),
      drums(2, 'k:2! r:2 R:2 r:2 k:2 r:2 R:2 r:2', { last: 'k:2! r:2 R:2 r:2 s:1 s:1 t:1 t:1 th:1 th:1 tl:1 tl:1' }),
    ],
    A: [
      bars(DAM_A),
      bassLine(DM.A, '1:2! 1:2 8:2 1:2 5:2 1:2 8:2 1:2', { lo: 31, ...F }),
      arp(DM.A, GEAR, { center: 70, ...F }),
      pad(DM.A, { center: 60, mods: '?', ...F }),
      `${DAM_DOCTOR} ${rest(3)} ${DAM_DOCTOR} ${rest(3)}`,
      drums(8, DAM_DR, { first: 'c:2! h:2 R:2 h:2 k:2 k:2 R:2 h:2', last: FILL }),
    ],
    // ポンプの 部屋（ベースは 4分で おもく・ブラスは のばす）
    B: [
      bars(DAM_B),
      bassLine(DM.B, '1:4! 1:2 8:2 1:4 5:4', { lo: 31, ...F }),
      arp(DM.B, '0:2. 1:2. 2:2. 1:2. 0:2. 1:2. 2:2. 3:2.', { center: 70, ...F }),
      pad(DM.B, { center: 62, mods: '?', ...F }),
      guide(DM.B, 'x:8 x:8', { center: 67, ...F }),
      drums(8, 'k:4! h:2 h:2 s:4 h:2 k:2', { last: FILL }),
    ],
    // 水の 管
    C: [
      bars(DAM_C),
      bassLine(DM.C, '1:2! 8:2 1:2 8:2 1:2 8:2 5:2 8:2', { lo: 31, ...F }),
      arp(DM.C, '0:2. 2:2. 1:2. 3:2. 2:2. 4:2. 3:2. 1:2.', { center: 70, ...F }),
      pad(DM.C, { center: 62, mods: '?', ...F }),
      guide(DM.C, 'r:8 x:4. x:4.', { center: 67, ...F }),
      drums(8, 'k:2! h:2 s:2 h:2 k:2 h:2 s:2 h:2', { last: 'k:2! r:2 s:2 r:2 tl:1 tl:1 t:1 t:1 th:1 th:1 th:1 th:1' }),
    ],
    A2: [
      bars(DAM_A2),
      bassLine(DM.A2, [...Array(7).fill('1:2! 1:2 8:2 1:2 5:2 1:2 8:2 1:2'), '1:4! r:4 1:4 r:4'], { lo: 31, ...F }),
      arp(DM.A2, GEAR, { center: 72, ...F }),
      pad(DM.A2, { center: 62, mods: '?', ...F }),
      `${DAM_DOCTOR} ${rest(3)} ${DAM_DOCTOR} ${rest(3)}`,
      drums(8, DAM_DR, { first: 'c:2! h:2 R:2 h:2 k:2 k:2 R:2 h:2', last: 'k:2! r:2 R:2 r:2 k:2 r:6' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c12_waidam: 赤青黄の大マシン（ホ短調 168）═════════════
// いばった はかせと 大きな 機械。ふしは のこぎり波（機械）・ブラスは はかせの「えっへん」・低い オルガンは 研究所。
//   A（はかせの ふしで 始まる）→ B（えっへん。ト長調で はかせの ふし）→ C（機械。半音で うなる・ヘ の 和音）→ A2
//   ボディの 色が かわる たびに 1だん 上がる（だんは 次の 小節の 頭から）:
//     だん 0 赤 … ふつうの 形
//     だん 1 青 … サイレン 1小節（`blue`）→ A・B・C・A2。半音 上・テンポ 1.04ばい
//     だん 2 黄 … サイレン 1小節（`yellow`）→ 大きい 形（yA・yB・yC・yA2。同じ ふしの まま ベースが 8分で 走る・キックが ふえる）。全音 上・1.08ばい
const WD = {
  intro: ['Em', 'B7'],
  A: ['Em', 'Em', 'C', 'B7', 'Em', 'Em', 'Am B7', 'Em'],
  B: ['G', 'D', 'Em', 'B', 'C', 'G', 'Am', 'B7'],
  C: ['Am', 'Em', 'F', 'B7', 'Am', 'Em', 'C', 'B7'],
  A2: ['Em', 'Em', 'C', 'B7', 'Em', 'Em', 'Am B7', 'Em'],
  siren: ['B7'],
};
const WAIDAM_A = [
  doctor('E5', 'B5', 'E6', 'D#6'), 'G6:2 F#6:2 E6:2 B5:2 G5:4 E5:4',
  'E5:2! G5:2. C6:2. E6:2 D6:2 C6:2 B5:2 G5:2', 'D#6:4! F#6:4 A6:4 B5:4',
  doctor('E5', 'B5', 'E6', 'D#6'), 'B5:2 C6:2 B5:2 A5:2 G5:4 F#5:4',
  'A5:2! C6:2 E6:2 C6:2 B5:2! D#6:2 F#6:2 D#6:2', 'E6:4! B5:2 G5:2 E5:4 r:4',
];
// えっへん（ト長調で はかせの ふし）
const WAIDAM_B = [
  doctor('G5', 'D6', 'G6', 'F#6'), 'F#6:4 E6:2 D6:2 A5:8',
  'G6:3 F#6:1 E6:4 B5:4 G5:4', 'F#5:4 A5:2? B5:2 D#6:8',
  'E6:3! E6:1 G6:4 E6:4 C6:4', 'D6:4 B5:2 D6:2 G6:8',
  'A6:4 G6:2 E6:2 C6:4 A5:4', 'B5:2! r:2 B5:2 r:2 D#6:2 F#6:2 A6:4',
];
// 機械（半音で うなる）
const WAIDAM_C = [
  'A5:4! G#5:2 A5:2 C6:4 B5:4', 'B5:4 A#5:2 B5:2 E6:4 D6:4',
  'C6:4! B5:2 C6:2 F6:4 E6:4', 'D#6:4 E6:2 D#6:2 A5:4 B5:4',
  'A5:2! A5:2 C6:2 E6:2 A6:4 G#6:4', 'G6:2 F#6:2 E6:2 D#6:2 E6:4 B5:4',
  'C6:2 D6:2 E6:2 G6:2 E6:4 C6:4', 'B5:2! C6:2 B5:2 A#5:2 B5:2 D#6:2 F#6:2 D#6:2',
];
const WAIDAM_A2 = [...WAIDAM_A.slice(0, 7), 'E6:4! B5:2 G5:2 E6:4 r:4'];
// サイレン（色が かわった！ シ と ラ# を 行ったり 来たり）
export const SIREN = 'B5:4! A#5:4 B5:4 A#5:4';
const WAIDAM_BASS = '1:4! 8:2 1:2 5:4 8:2 1:2';
const POWER_BASS = '1:2! 1:2 8:2 1:2 1:2 8:2 5:2 8:2';
const WAIDAM_DR = 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2';
const POWER_DR = 'k:2! k:2 s:2 k:2 k:2 k:2 s:2 k:1 k:1';
export const WAIDAM_POWER_FORM = ['yellow', 'yA', 'yB', 'yC', 'yA2'];
export const WAIDAM_BLUE_FORM = ['blue', 'A', 'B', 'C', 'A2'];

// ふつうの 形と 大きい 形の 区切りを 同じ ふしで 作る
function waidamSec(prog, mel, { power = false, first, last, bassLast, brass } = {}) {
  const bassPat = power ? POWER_BASS : WAIDAM_BASS;
  return [
    bars(mel),
    bassLine(prog, bassLast ? [...Array(prog.length - 1).fill(bassPat), bassLast] : bassPat, { lo: 35, ...S }),
    guide(prog, brass || (power ? 'x:2! r:2 x:2 r:2 x:4 r:4' : 'x:2! r:6 x:2 r:6'), { center: 67, ...S }),
    arp(prog, power ? '0:1 1:1 2:1 1:1 0:1 1:1 2:1 1:1 0:1 1:1 2:1 1:1 0:1 1:1 2:1 3:1' : '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 64, ...S }),
    pad(prog, { center: 58, mods: power ? '' : '?', ...S }),
    drums(prog.length, power ? POWER_DR : WAIDAM_DR, { first, last: last || FILL }),
  ];
}
function sirenSec() {
  return [
    SIREN,
    bassLine(WD.siren, '1:2! 1:2 1:2 1:2 1:2 1:2 1:2 1:2', { lo: 35, ...S }),
    guide(WD.siren, 'x:4! x:4 x:4 x:4', { center: 67, ...S }),
    arp(WD.siren, '0:1 1:1 2:1 3:1 0:1 1:1 2:1 3:1 0:1 1:1 2:1 3:1 0:1 1:1 2:1 3:1', { center: 64, ...S }),
    pad(WD.siren, { center: 58, ...S }),
    'k:2! s:2 k:2 s:2 s:1 s:1 s:1 s:1 t:1 t:1 th:1 th:1',
  ];
}

const c12Waidam = {
  bpm: 168, bar: 16, reverb: 0.2, fill: 0, night: {},
  parts: [
    // 機械の ふし
    { i: 'saw_lead', v: 0.07, role: 'lead' },
    { i: 'bass', v: 0.18, role: 'bass' },
    // はかせの えっへん
    { i: 'brass', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.2 },
    // 機械の きざみ
    { i: 'chip_square', v: 0.022, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 研究所の 低い オルガン
    { i: 'organ', v: 0.02, role: 'harmony', minIntensity: 0, pan: -0.05 },
    { drums: true, v: 0.36, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 D#5:2 F#5:2 A5:2 B5:2',
      bassLine(WD.intro, '1:2! 1:2 1:2 1:2 1:2 1:2 1:2 1:2', { lo: 35, ...S }),
      guide(WD.intro, 'x:2! r:6 x:2 r:6', { center: 67, ...S }),
      arp(WD.intro, ['r:8 0:2 1:2 2:2 1:2', '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2'], { center: 64, ...S }),
      pad(WD.intro, { center: 58, mods: '?', ...S }),
      drums(2, 'k:2! r:2 k:2 r:2 k:2 r:2 k:2 r:2', { last: FILL }),
    ],
    A: waidamSec(WD.A, WAIDAM_A, { first: 'c:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2' }),
    B: waidamSec(WD.B, WAIDAM_B, { brass: 'r:8 x:4. x:4.' }),
    C: waidamSec(WD.C, WAIDAM_C, { brass: 'x:4! r:4 x:4 r:4', last: 'k:2! r:2 s:2 r:2 s:1 s:1 s:1 s:1 k:2 r:2' }),
    A2: waidamSec(WD.A2, WAIDAM_A2, { bassLast: '1:4! 8:2 1:2 1:4 r:4' }),
    // 色が かわった（サイレン）
    blue: sirenSec(),
    yellow: sirenSec(),
    // 黄（だん 2）: 大きい 形
    yA: waidamSec(WD.A, WAIDAM_A, { power: true, first: 'c:2! k:2 s:2 k:2 k:2 k:2 s:2 k:1 k:1' }),
    yB: waidamSec(WD.B, WAIDAM_B, { power: true }),
    yC: waidamSec(WD.C, WAIDAM_C, { power: true }),
    yA2: waidamSec(WD.A2, WAIDAM_A2, { power: true }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  // だん 0 赤 ・ だん 1 青（半音 上）・ だん 2〜3 黄（全音 上・大きい 形）
  phases: [
    { transpose: 0, tempo: 1 },
    { transpose: 1, tempo: 1.04, form: WAIDAM_BLUE_FORM, loopFrom: 1 },
    { transpose: 2, tempo: 1.08, form: WAIDAM_POWER_FORM, loopFrom: 1 },
  ],
  // ピンチ: 主音（ミ）と 半音上の ファ
  pinch: { n: 'E7:2 F7:2 E7:2 B6:2 E7:2 F7:2 E7:2 G7:2', i: 'chip_arp', v: 0.035 },
};

// ═════════════ c12_flow: 流れだした水（ニ長調 80。くり返さない）═════════════
// 水門が 半分 開いて、かれた 川に 水が もどる。かれ川の 村の 井戸が あふれる。あたたかい。
//   intro（ぽつり ぽつり。はじく 音が 4分）→ A（海の 向こうの ふし レ・ラ・シ。水が 8分で 流れる）
//   → B（4小節。井戸が あふれる ＝ 水が 16分・ベルの きらきら。さいごは 高い レ）
const FL = {
  intro: ['D', 'A'],
  A: ['D', 'A', 'Bm', 'G', 'D', 'F#m', 'G A', 'D'],
  B: ['G', 'D', 'Em A', 'D'],
};
const FLOW_A = [
  'D5:4! A5:4 B5:8', 'C#6:6 B5:2 A5:8', 'B5:4 D6:4 F#6:6 E6:2', 'D6:6 B5:2 G5:8',
  'D5:4! A5:4 B5:4 D6:4', 'C#6:6 E6:2 A6:8', 'G6:4 F#6:4 E6:4 C#6:4', 'D6:12 r:4',
];
const FLOW_B = ['B5:6 D6:2 G6:8', 'A5:4! E6:4 F#6:8', 'G6:4 E6:4 C#6:4 E6:4', 'D6:16'];
// 水の 流れ（はじく 音。4分 → 8分 → 16分と ふえる）
export const DROPS = '0:4 r:4 2:4 r:4';
export const STREAM = '0:2 1:2 2:2 3:2 2:2 1:2 2:2 3:2';
export const SPRING = '0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1 0:1 1:1 2:1 3:1 4:1 5:1 4:1 2:1';

const c12Flow = {
  bpm: 80, bar: 16, once: true, reverb: 0.45, night: {},
  parts: [
    { i: 'soft_lead', v: 0.12, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    // 水の 流れ
    { i: 'pluck', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // 井戸が あふれる きらきら
    { i: 'bell', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.22, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 E5:4 C#5:4',
      bassLine(FL.intro, '1:16', { lo: 38, ...S }),
      arp(FL.intro, DROPS, { center: 66, ...S }),
      pad(FL.intro, { center: 62, mods: '?', ...S }),
      rest(2),
      drums(2, 'r:16', { last: 'r:8 sh:4? sh:4?' }),
    ],
    A: [
      bars(FLOW_A),
      bassLine(FL.A, '1:8 5:8', { lo: 38, ...S }),
      arp(FL.A, STREAM, { center: 66, ...S }),
      pad(FL.A, { center: 62, mods: '?', ...S }),
      arp(FL.A, ['r:12 4:4?', 'r:16'], { center: 81, ...S }),
      drums(8, 'k:4? r:4 sh:4? r:4', { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
    ],
    // 井戸が あふれる
    B: [
      bars(FLOW_B),
      bassLine(FL.B, ['1:8 5:8', '1:8 5:8', '1:8 1:8', '1:16'], { lo: 38, ...S }),
      `${arp(FL.B.slice(0, 3), SPRING, { center: 66, ...S })} ${arp(FL.B.slice(3), '0:2 1:2 2:2 3:2 4:2 5:2 6:4', { center: 66, ...S })}`,
      pad(FL.B, { center: 64, mods: '?', ...S }),
      `${arp(FL.B.slice(0, 3), '0:2? 2:2? 1:2? 3:2? 2:2? 4:2? 3:2? 5:2?', { center: 81, ...S })} ${arp(FL.B.slice(3), '0:2? 1:2? 2:2? 3:2? 4:8?', { center: 84, ...S })}`,
      drums(4, 'k:4? r:4 sh:4? sh:4?', { last: 'k:4? r:12' }),
    ],
  },
  form: ['intro', 'A', 'B'],
};

// ═════════════ c12_bubble: ぷくぷくあわロボ（イ短調 152）═════════════
// はかせが 作った あわの ロボ（中ボス）。ふしは 四角い 波（ロボ）・オルゴールの あわが ぷくっと はじける。短い くり返し。
//   A（ぽよん ぽよん と はねる）→ B（ロボを 作った はかせの ふし〈1・5小節め〉）
//   ボスの だん（HP 半分）で キーと テンポが 上がる（ふつうの しくみ）
const BB = {
  intro: ['Am', 'E'],
  A: ['Am', 'F', 'G', 'E', 'Am', 'F', 'Dm E', 'Am'],
  B: ['F', 'G', 'Em', 'Am', 'F', 'G', 'E', 'E'],
};
const BUBBLE_A = [
  'A5:2! r:2 C6:2. E6:2. A6:4 E6:2 C6:2', 'F6:2! r:2 E6:2. C6:2. A5:4 C6:2 A5:2',
  'G5:2! r:2 B5:2. D6:2. G6:4 F6:2 D6:2', 'E6:4! D6:2 B5:2 G#5:4 B5:4',
  'A5:2! r:2 C6:2. E6:2. A6:4 G6:2 E6:2', 'F6:4 E6:2 F6:2 A6:4 F6:4',
  'D6:2! F6:2 A5:2 F6:2 E6:2! B5:2 G#5:2 B5:2', 'A5:4! E5:2. E5:2. A5:4 r:4',
];
const BUBBLE_B = [
  doctor('F5', 'C6', 'F6', 'E6'), 'D6:4 B5:2 D6:2 G6:4 D6:4',
  'E6:4 G6:2 E6:2 B5:4 G5:4', 'A5:4! C6:2 E6:2 A6:4 E6:4',
  doctor('F5', 'C6', 'F6', 'E6'), 'B5:4 D6:2 G6:2 F6:4 D6:4',
  'G#5:4 B5:2 E6:2 G#6:4 E6:4', 'B5:2! r:2 B5:2 r:2 B5:2 C6:2 D6:2 D#6:2',
];
// あわが はじける（オルゴール。16分で 4つ のぼって ぷくっ）
export const POP = 'r:4 1:1? 2:1? 3:1? 4:1? r:8';
const BUBBLE_DR = 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2';

const c12Bubble = {
  bpm: 152, bar: 16, reverb: 0.26, fill: 0, night: {},
  parts: [
    // ロボの ふし
    { i: 'chip_square', v: 0.075, role: 'lead' },
    { i: 'bass', v: 0.18, role: 'bass' },
    // ぽよん（マリンバの うら拍）
    { i: 'marimba', v: 0.05, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // あわ
    { i: 'musicbox', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.34, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 G#5:2 B5:2 D6:2 E6:2',
      bassLine(BB.intro, '1:2! r:2 1:2 8:2 r:2 1:2 5:2 r:2', { lo: 33, ...S }),
      comp(BB.intro, 'r:2 l:2. r:2 l:2. r:2 l:2. r:2 l:2.', { center: 64, ...S }),
      arp(BB.intro, POP, { center: 79, ...S }),
      pad(BB.intro, { center: 60, mods: '?', ...S }),
      drums(2, BUBBLE_DR, { last: FILL }),
    ],
    A: [
      bars(BUBBLE_A),
      bassLine(BB.A, '1:2! r:2 1:2 8:2 r:2 1:2 5:2 r:2', { lo: 33, ...S }),
      comp(BB.A, 'r:2 l:2. r:2 l:2. r:2 l:2. r:2 l:2.', { center: 64, ...S }),
      arp(BB.A, POP, { center: 79, ...S }),
      pad(BB.A, { center: 60, mods: '?', ...S }),
      drums(8, BUBBLE_DR, { first: 'c:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', last: FILL }),
    ],
    // はかせの ふし
    B: [
      bars(BUBBLE_B),
      bassLine(BB.B, '1:2! 8:2 1:2 8:2 1:2 8:2 5:2 8:2', { lo: 33, ...S }),
      comp(BB.B, 'l:2! r:2 l:2. r:2 l:2 r:2 l:2. r:2', { center: 64, ...S }),
      arp(BB.B, ['r:8 1:1? 2:1? 3:1? 4:1? r:4', POP], { center: 79, ...S }),
      pad(BB.B, { center: 62, mods: '?', ...S }),
      drums(8, 'k:2! h:2 s:2 k:2 r:2 k:2 s:2 h:2', { last: 'k:2! r:2 s:2 r:2 s:1 s:1 s:1 s:1 th:1 th:1 tl:1 tl:1' }),
    ],
  },
  form: ['intro', 'A', 'B'],
  loopFrom: 1,
  // ピンチ: 主音（ラ）と 半音上の シb
  pinch: { n: 'A6:2 Bb6:2 A6:2 E6:2 A6:2 Bb6:2 A6:2 C7:2', i: 'chip_arp', v: 0.035 },
};

for (const tr of [c12DryRiver, c12Aqua, c12Dam, c12Waidam, c12Flow, c12Bubble]) tr.ch = oldView(tr);

// テストが 見る ふし・和音
export const C12C_LINES = {
  dryA: DRY_A, dryB: DRY_B, dryC: DRY_C, dryA2: DRY_A2, aquaA: AQUA_A, aquaB: AQUA_B, aquaA2: AQUA_A2,
  damA: DAM_A, damB: DAM_B, damC: DAM_C, damA2: DAM_A2, damDoctor: DAM_DOCTOR,
  waidamA: WAIDAM_A, waidamB: WAIDAM_B, waidamC: WAIDAM_C, waidamA2: WAIDAM_A2,
  flowA: FLOW_A, flowB: FLOW_B, bubbleA: BUBBLE_A, bubbleB: BUBBLE_B,
};
export const C12C_CHORDS = { dry: DR, aqua: AQ, dam: DM, waidam: WD, flow: FL, bubble: BB };

// 曲の id は docs/plan-part4.md の「実装メモ（第3幕 F班 … 曲）」（かえない）
export const C12C_TRACKS = {
  c12_dryriver: c12DryRiver,
  c12_aqua: c12Aqua,
  c12_dam: c12Dam,
  c12_waidam: c12Waidam,
  c12_flow: c12Flow,
  c12_bubble: c12Bubble,
};
export const C12C_IDS = Object.keys(C12C_TRACKS);
