// 第4部 第2章 第2幕「明かりの国」の 曲（F班。audio.js が 前の 曲の 上に かぶせる。書き方は docs/plan-r77-audio.md の 2）
// 曲の せつめい（キー・形・はやさ・つなぐ 所）は docs/plan-part4.md の「実装メモ（第2章 第2幕 F班 … 曲）」。
// 曲は すべて この ゲームの オリジナル（ボスの 曲も、もとの お話〈ドラキュラ〉の 映画や ほかの 作品の 曲を まねて いない）。
//   この 幕の ふし「ともしびの ふし」（`LAMP_MOTIF`: 主音 → 5度 → 3度 → 上の 主音 ＝ 明かりが ぽっ・ぽっ・ぽっと ともって、ぱっと 明るく なる）:
//     灯りの都の A（長調）・星見の 時間の A と B
//   夜の ふし（`NIGHT_MOTIF`: 3度が 半音 下がる ＝ 明かりの ない 夜）: 暗い 道の A・伯爵の 城の A・伯爵の ワルツの A と C
//   星見の 時間の B の はじめで、夜の ふしが 長調に なって ともしびの ふしと 同じに なる（伯爵も いっしょに 星を 見る）
//   第4部の 顔の ふし「海の 向こうの ふし」（主音 → 5度 → 6度。audio-c12a.js の SEA_MOTIF）は 星見の 時間の B の 5小節め（旅は つづく）
//
// ・c13_dusk … 北の 暗い 道（ロ短調 108。夕方〜夜の フィールド。少し こわいが 旅の 曲。C は こうもりが ぱたぱた）
// ・c13_lamp … 灯りの都（ホ長調 120。明るく きらびやか。C は かべの 外を 見る 嬰ハ短調。きらきらが 止まる）
// ・c13_castle … 伯爵の 城（ハ短調 96。オルガンと チェンバロの ような はじく 音・ろうそくの ベル。上の 階ほど 楽器が ふえる:
//     1階〈0.4〉オルガン・ベース・はじく 音 ／ ＋ たいこ ／ ＋ 弦〈歌う 声の ような のばし〉／ いちばん 上 ＋ ろうそくの ベル）
// ・c13_franken … 中ボスの 短い 曲（イ短調 138。のっし のっし 歩く 大きな 門番。ビリビリ かみなりの 音）
// ・c13_dracul … ボス戦（ト短調 3/4 176。気取った ワルツ。こうもりの むれに なって いる 間は 曲が かわる〈こうもりの 形〉。
//     本体に もどると ワルツの はじめ〈マントを ひるがえす〉から。HP が へると テンポと キーが 上がる）
// ・c13_stars … 星見の 時間（ヘ長調 76。くり返さない。明かりを 消して 星を 見る。やさしい。さいごは 高い ラ）
//
// メロディは 手で 書く。ベース・きざみ・和音・アルペジオは audio-c9a.js と 同じ 小さな 道具（C9A_TOOLS）で 作る
import { C9A_TOOLS } from './audio-c9a.js?v=9dd8a46ba8ff';
import { SEA_MOTIF } from './audio-c12a.js?v=9dd8a46ba8ff';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };

// ともしびの ふし（半音の 数で。ド・ソ・ミ・上の ド）。夜の ふしは 3度が 半音 下がる（ド・ソ・ミb・上の ド）
export const LAMP_MOTIF = [0, 7, 4, 12];
export const NIGHT_MOTIF = [0, 7, 3, 12];
export { SEA_MOTIF };

// ═════════════ c13_dusk: 北の 暗い 道（ロ短調 108）═════════════
// ずっと 夕方〜夜の 色の 道。外は 暗く、こうもりが 多い。少し こわいが、前へ 進む 旅の 曲。
//   intro → A（夜の ふし シ・ファ#・レ・シ。笛が ひとりで 歩く・はじく 音の 足音）→ B（遠くに 明かりが 見える。ニ長調の 方へ）
//   → C（こうもりが ぱたぱた。ナポリの 和音〈C〉で 少し こわい・4小節）→ A2
const DU = {
  intro: ['Bm', 'F#'],
  A: ['Bm', 'Bm', 'G', 'F#', 'Bm', 'D', 'Em F#', 'Bm'],
  B: ['G', 'D', 'A', 'Bm', 'G', 'D', 'Em', 'F#'],
  C: ['Bm', 'C', 'Bm', 'F#'],
  A2: ['Bm', 'Bm', 'G', 'F#', 'Bm', 'D', 'Em F#', 'Bm'],
};
const DUSK_A = [
  'B4:4! F#5:4 D5:4 B5:4', 'A5:4 F#5:2 E5:2 D5:8', 'G5:6 F#5:2 E5:4 D5:4', 'C#5:4 E5:4 A#4:8',
  'B4:4! F#5:4 D5:4 B5:4', 'A5:6 F#5:2 D5:8', 'E5:4 G5:4 F#5:4 A#5:4', 'B5:12 r:4',
];
// 遠くに 明かりが 見える
const DUSK_B = [
  'D5:4 G5:4 B5:6 A5:2', 'A5:8 F#5:4 D5:4', 'E5:4 A5:4 C#6:6 B5:2', 'B5:8 F#5:8',
  'G5:4 B5:4 D6:6 C#6:2', 'D6:4 A5:4 F#5:8', 'G5:4 E5:4 B5:8', 'A#5:4 C#6:4 F#5:8',
];
// こうもりが ぱたぱた
const DUSK_C = ['F#5:2 G5:2 F#5:2 r:2 D5:8', 'G5:2 A5:2 G5:2 r:2 E5:8', 'F#5:2 G5:2 F#5:2 r:2 B4:8', 'C#5:4 E5:4 F#5:8'];
const DUSK_A2 = [...DUSK_A.slice(0, 7), 'B5:8! F#5:4 D5:4'];
// 足音（はじく 音の 8分。歩く）
export const STEPS = '0:2 1:2 2:2 1:2 0:2 1:2 2:2 1:2';
// こうもりの はばたき（はじく 音の 16分）
export const FLAP = '0:1 1:1 0:1 1:1 r:4 2:1 1:1 2:1 1:1 r:4';
const DU_DR = 'k:4? r:4 R:4? r:2 sh:2?';

const c13Dusk = {
  bpm: 108, bar: 16, reverb: 0.34, fill: 0, night: {},
  parts: [
    // ひとりで 歩く 笛
    { i: 'flute', v: 0.1, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    // 足音
    { i: 'pluck', v: 0.042, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 夜の のばし
    { i: 'strings', v: 0.028, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // 遠くの 明かり
    { i: 'bell', v: 0.028, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.24, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 C#5:4 A#4:4',
      bassLine(DU.intro, '1:8! 5:8', { lo: 35, ...S }),
      arp(DU.intro, STEPS, { center: 62, ...S }),
      pad(DU.intro, { center: 58, mods: '?', ...S }),
      rest(2),
      drums(2, 'k:4? r:12', { last: 'k:4? r:4 R:2? r:2 tl:2? tl:2?' }),
    ],
    A: [
      bars(DUSK_A),
      bassLine(DU.A, '1:6! 1:2 5:8', { lo: 35, ...S }),
      arp(DU.A, STEPS, { center: 62, ...S }),
      pad(DU.A, { center: 58, mods: '?', ...S }),
      arp(DU.A, ['r:12 4:4?', 'r:16'], { center: 81, ...S }),
      drums(8, DU_DR, { last: 'k:4? r:4 R:2? R:2? tl:2? tl:2?' }),
    ],
    // 遠くに 明かり（ベルが ふえる・ベースが 歩く）
    B: [
      bars(DUSK_B),
      bassLine(DU.B, '1:4! 5:4 8:4 5:4', { lo: 35, ...S }),
      arp(DU.B, STEPS, { center: 64, ...S }),
      pad(DU.B, { center: 60, mods: '?', ...S }),
      arp(DU.B, 'r:4 2:4? r:4 3:4?', { center: 81, ...S }),
      drums(8, 'k:4 sh:2? sh:2? R:4? sh:2? sh:2?', { last: 'k:4 r:4 s:2? s:2? t:2? th:2?' }),
    ],
    // こうもり（ナポリの 和音・ベースは のばす・タム）
    C: [
      bars(DUSK_C),
      bassLine(DU.C, '1:16', { lo: 35, ...S }),
      arp(DU.C, FLAP, { center: 66, ...S }),
      pad(DU.C, { center: 58, mods: '?', ...S }),
      rest(4),
      drums(4, 'tl:2? r:2 tl:2? r:2 t:2? r:6', { last: 'tl:2? r:2 t:2? r:2 th:2? th:2? t:2? tl:2?' }),
    ],
    A2: [
      bars(DUSK_A2),
      bassLine(DU.A2, [...Array(7).fill('1:6! 1:2 5:8'), '1:8! 5:4 r:4'], { lo: 35, ...S }),
      arp(DU.A2, STEPS, { center: 62, ...S }),
      pad(DU.A2, { center: 58, mods: '?', ...S }),
      arp(DU.A2, ['r:12 4:4?', 'r:8 3:4? 4:4?'], { center: 81, ...S }),
      drums(8, DU_DR, { last: 'k:4? r:4 R:2? R:2? tl:2? tl:2?' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c13_lamp: 灯りの都（ホ長調 120）═════════════
// 高い かべの 中だけ 昼の ように まぶしい 都。大灯台の 炎。明るく きらびやか。
//   intro → A（ともしびの ふし ミ・シ・ソ#・上の ミ。ブラスと オルゴールの きらきら）→ B（光の 大通り。かねが ふえる）
//   → C（かべの 外を 見る。嬰ハ短調・きらきらが 止まる・たいこ 小さく ＝ 明かりは かべの 中だけ）→ A2
const LP = {
  intro: ['E', 'B'],
  A: ['E', 'A', 'E', 'B', 'E', 'C#m', 'A B', 'E'],
  B: ['A', 'B', 'G#m', 'C#m', 'A', 'B', 'E C#m', 'F#m B'],
  C: ['C#m', 'A', 'E', 'B', 'C#m', 'A', 'F#m', 'G#'],
  A2: ['E', 'A', 'E', 'B', 'E', 'C#m', 'A B', 'E'],
};
const LAMP_A = [
  'E5:4! B5:4 G#5:4 E6:4', 'C#6:4 A5:2 B5:2 C#6:4 E6:4', 'B5:6 G#5:2 E5:4 G#5:4', 'F#5:4 A5:2 G#5:2 F#5:4 D#5:4',
  'E5:4! B5:4 G#5:4 E6:4', 'E6:4 C#6:4 G#5:4 C#6:4', 'A5:4 C#6:4 B5:4 D#6:4', 'E6:12! r:4',
];
// 光の 大通り
const LAMP_B = [
  'C#6:2 E6:2 A6:4 E6:4 C#6:4', 'B5:2 D#6:2 F#6:4 D#6:4 B5:4', 'B5:4 D#6:4 G#6:6 F#6:2', 'E6:8 C#6:8',
  'A5:2 C#6:2 E6:4 A6:4 E6:4', 'F#6:4 D#6:4 B5:4 F#5:4', 'G#5:4 B5:4 C#6:4 E6:4', 'F#6:4 E6:4 D#6:4 B5:4',
];
// かべの 外を 見る
const LAMP_C = [
  'G#5:8 E5:4 C#5:4', 'E5:8 C#5:4 A4:4', 'B4:4 E5:4 G#5:8', 'F#5:12 r:4',
  'C#6:8 G#5:4 E5:4', 'A5:8 E5:4 C#5:4', 'F#5:4 A5:4 C#6:8', 'C6:4 D#6:4 G#5:8',
];
const LAMP_A2 = [...LAMP_A.slice(0, 7), 'E6:8! B5:4 G#5:4'];
// オルゴールの きらきら（16分で 上る）
export const SPARKLE = 'r:8 0:1? 1:1? 2:1? 3:1? 4:1? 5:1? r:2';
const LP_DR = 'k:4! sh:2? sh:2? s:4 sh:2? sh:2?';

const c13Lamp = {
  bpm: 120, bar: 16, reverb: 0.3, fill: 0, night: {},
  parts: [
    // 光の 都の ブラス
    { i: 'brass', v: 0.08, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    // きらきら
    { i: 'musicbox', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // ランプの かね
    { i: 'bell', v: 0.028, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: -0.05 },
    { drums: true, v: 0.26, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 G#4:4 B4:4',
      bassLine(LP.intro, '1:8! 5:8', { lo: 33, ...S }),
      arp(LP.intro, ['0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 4:2? 3:2?', SPARKLE], { center: 79, ...S }),
      arp(LP.intro, ['r:16', 'r:8 2:4? 4:4?'], { center: 81, ...S }),
      pad(LP.intro, { center: 62, mods: '?', ...S }),
      drums(2, 'k:4! r:4 sh:4? r:4', { last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    ],
    A: [
      bars(LAMP_A),
      bassLine(LP.A, '1:4! 5:4 8:4 5:4', { lo: 33, ...S }),
      arp(LP.A, SPARKLE, { center: 79, ...S }),
      arp(LP.A, ['r:12 4:4?', 'r:16'], { center: 81, ...S }),
      pad(LP.A, { center: 62, mods: '?', ...S }),
      drums(8, LP_DR, { first: 'c:4! sh:2? sh:2? s:4 sh:2? sh:2?', last: FILL }),
    ],
    // 光の 大通り（かねが ふえる・ベースが はねる）
    B: [
      bars(LAMP_B),
      bassLine(LP.B, '1:2! r:2 1:2 r:2 5:2 r:2 8:2 r:2', { lo: 33, ...S }),
      arp(LP.B, '0:1? 1:1? 2:1? 3:1? 4:1? 5:1? r:2 r:8', { center: 79, ...S }),
      arp(LP.B, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 81, ...S }),
      pad(LP.B, { center: 64, mods: '?', ...S }),
      drums(8, 'k:2! r:2 sh:2? k:2 s:4 sh:2? sh:2?', { last: 'k:2! r:2 s:2 r:2 s:2 s:2 t:2 th:2' }),
    ],
    // かべの 外（きらきらは 止まる・たいこ 小さく・ベースは のばす）
    C: [
      bars(LAMP_C),
      bassLine(LP.C, '1:8! 5:8', { lo: 33, ...S }),
      rest(8),
      arp(LP.C, ['r:8 2:8?', 'r:16'], { center: 79, ...S }),
      pad(LP.C, { center: 60, ...S }),
      drums(8, 'k:4? r:12', { last: 'k:4? r:4 s:2 s:2 t:2 th:2' }),
    ],
    A2: [
      bars(LAMP_A2),
      bassLine(LP.A2, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:8! 5:4 r:4'], { lo: 33, ...S }),
      arp(LP.A2, SPARKLE, { center: 79, ...S }),
      arp(LP.A2, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 81, ...S }),
      pad(LP.A2, { center: 64, mods: '?', ...S }),
      drums(8, LP_DR, { first: 'c:4! sh:2? sh:2? s:4 sh:2? sh:2?', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c13_castle: 伯爵の 城（ハ短調 96）═════════════
// 森の おくの 古い 城。ろうそく・肖像画・長い ろうか。燭台に 火を つけて 上へ 上へ。
//   intro → A（夜の ふし ド・ソ・ミb・上の ド。オルガン）→ B（肖像画の ろうか。変ホ長調で 少し 立派に）
//   → C（ろうそくが ゆれる。しずか・4小節）→ A2（4小節）
//   上の 階ほど 楽器が ふえる（`CASTLE_LAYERS`）。ふし・形・調・テンポは かえない
const CS = {
  intro: ['Cm', 'G'],
  A: ['Cm', 'G', 'Ab', 'Eb', 'Fm', 'Cm', 'Fm G', 'Cm'],
  B: ['Ab', 'Bb', 'Eb', 'Cm', 'Ab', 'Bb', 'G', 'G'],
  C: ['Fm', 'Cm', 'Ab', 'G'],
  A2: ['Cm', 'G', 'Fm G', 'Cm'],
};
const CASTLE_A = [
  'C5:4! G5:4 Eb5:4 C6:4', 'B5:6 G5:2 D5:8', 'C6:4 Ab5:4 Eb5:4 Ab5:4', 'G5:8 Bb5:4 G5:4',
  'Ab5:4 F5:4 C6:6 Ab5:2', 'G5:4 Eb5:4 C5:8', 'F5:4 Ab5:4 G5:4 B5:4', 'C6:12 r:4',
];
// 肖像画の ろうか
const CASTLE_B = [
  'Eb6:4 C6:4 Ab5:8', 'D6:4 Bb5:4 F5:8', 'G5:4 Bb5:4 Eb6:6 D6:2', 'C6:8 G5:8',
  'Ab5:4 C6:4 Eb6:4 F6:4', 'D6:6 C6:2 Bb5:8', 'B5:4 D6:4 F6:4 D6:4', 'B5:12 r:4',
];
// ろうそくが ゆれる
const CASTLE_C = ['Ab5:8 G5:4 F5:4', 'G5:8 Eb5:8', 'C6:8 Bb5:4 Ab5:4', 'G5:8 D5:8'];
const CASTLE_A2 = ['C5:4! G5:4 Eb5:4 C6:4', 'B5:6 G5:2 D5:8', 'F5:4 Ab5:4 G5:4 B5:4', 'C6:8! G5:4 Eb5:4'];
// チェンバロの ような はじく 音（8分で 上って 下りる）
export const HARPSI = '0:2 1:2 2:2 3:2 2:2 1:2 0:2 1:2';
// 上の 階ほど 鳴る 物が ふえる。1階（入り口）が 0.4・いちばん 上が 1（ぜんぶ）
//   3階の 時 0.4・0.7・1、4階の 時 0.4・0.6・0.8・1、4階 ＋ 塔の 上（top）の 時 0.4・0.55・0.7・0.85・1
export const CASTLE_LAYERS = [
  { floor: 1, intensity: 0.4, add: ['organ', 'bass', 'pluck'] },
  { floor: 2, intensity: 0.6, add: ['drums'] },
  { floor: 3, intensity: 0.8, add: ['strings'] },
  { floor: 4, intensity: 1, add: ['bell'] },
];

const c13Castle = {
  bpm: 96, bar: 16, reverb: 0.42, fill: 0, night: {},
  parts: [
    // 古い オルガン
    { i: 'organ', v: 0.075, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },
    // チェンバロの ような はじく 音
    { i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 歌う 声の ような のばし（3階から）
    { i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0.7, pan: -0.25 },
    // ろうそくの ベル（いちばん 上）
    { i: 'bell', v: 0.026, role: 'harmony', minIntensity: 0.85, pan: 0 },
    { drums: true, v: 0.22, minIntensity: 0.55 },
  ],
  sections: {
    intro: [
      'r:16 r:8 G4:4 B4:4',
      bassLine(CS.intro, '1:16', { lo: 36, ...F }),
      arp(CS.intro, HARPSI, { center: 64, ...F }),
      pad(CS.intro, { center: 60, mods: '?', ...F }),
      arp(CS.intro, ['r:16', 'r:8 2:8?'], { center: 79, ...F }),
      drums(2, 'k:4? r:12', { last: 'k:4? r:4 tl:2? r:2 tl:2? t:2?' }),
    ],
    A: [
      bars(CASTLE_A),
      bassLine(CS.A, '1:8! 5:8', { lo: 36, ...F }),
      arp(CS.A, HARPSI, { center: 64, ...F }),
      pad(CS.A, { center: 60, mods: '?', ...F }),
      arp(CS.A, ['r:8 4:8?', 'r:16'], { center: 79, ...F }),
      drums(8, 'k:4! r:4 tl:4? r:4', { last: 'k:4! r:4 tl:2? tl:2? t:2? th:2?' }),
    ],
    // 肖像画の ろうか（ベースが 歩く・たいこが すすむ）
    B: [
      bars(CASTLE_B),
      bassLine(CS.B, '1:4! 5:4 8:4 5:4', { lo: 36, ...F }),
      arp(CS.B, '0:2 1:2 2:2 1:2 3:2 2:2 1:2 2:2', { center: 66, ...F }),
      pad(CS.B, { center: 62, mods: '?', ...F }),
      arp(CS.B, 'r:4 2:4? r:4 4:4?', { center: 79, ...F }),
      drums(8, 'k:4! r:2 k:2 s:4 r:4', { last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    ],
    // ろうそくが ゆれる（しずか・ベースは のばす）
    C: [
      bars(CASTLE_C),
      bassLine(CS.C, '1:16', { lo: 36, ...F }),
      arp(CS.C, '0:4? 1:4? 2:4? 1:4?', { center: 64, ...F }),
      pad(CS.C, { center: 60, ...F }),
      arp(CS.C, 'r:4 2:2? 1:2? r:4 3:4?', { center: 81, ...F }),
      drums(4, 'k:4? r:12', { last: 'k:4? r:4 tl:2? tl:2? t:2? th:2?' }),
    ],
    A2: [
      bars(CASTLE_A2),
      bassLine(CS.A2, ['1:8! 5:8', '1:8! 5:8', '1:8! 5:8', '1:8! 5:4 r:4'], { lo: 36, ...F }),
      arp(CS.A2, HARPSI, { center: 66, ...F }),
      pad(CS.A2, { center: 62, mods: '?', ...F }),
      arp(CS.A2, 'r:8 4:4? 3:4?', { center: 79, ...F }),
      drums(4, 'k:4! r:4 tl:4? r:4', { last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c13_franken: 中ボスの 短い 曲（イ短調 138）═════════════
// 城の 門番。のっし のっし 歩く 大きな 体。頭の ボルトに かみなりが 落ちると ビリビリ。こわいけど ちょっと まぬけ。
//   A（ドスン ドスン。ブラスの スタッカート）→ B（かみなりを ためる！ 高く 上る・ビリビリが ふえる）
const FK = {
  intro: ['Am', 'E'],
  A: ['Am', 'Am', 'F', 'E', 'Am', 'Am', 'Dm E', 'Am'],
  B: ['F', 'G', 'Em', 'Am', 'F', 'G', 'E', 'E'],
};
const FRANK_A = [
  'A4:2! r:2 A4:2 r:2 E5:4. C5:2 E5:2', 'A5:4 G#5:2 A5:2 E5:8', 'F5:2! r:2 F5:2 r:2 C6:4. A5:2 C6:2', 'B5:4 G#5:4 E5:4 D5:4',
  'A4:2! r:2 A4:2 r:2 E5:4. C5:2 E5:2', 'A5:4 C6:4 E6:4 C6:4', 'D6:4 A5:4 G#5:4 B5:4', 'A5:4! E5:2. C5:2. A4:4 r:4',
];
// かみなりを ためる
const FRANK_B = [
  'C5:4! F5:4 A5:4 C6:4', 'B5:4 D6:4 G6:8', 'E6:4 B5:4 G5:4 B5:4', 'C6:4 E6:4 A6:8',
  'A6:4 F6:4 C6:4 F6:4', 'D6:4 G6:4 B5:4 D6:4', 'E6:4 G#5:4 B5:4 D6:4', 'E6:2 D6:2 C6:2 B5:2 G#5:8',
];
// ビリビリ（細い パルスの 16分）
export const ZAP = '0:1 2:1 0:1 2:1 r:12';
const FK_DR = 'k:4! r:2 k:2 s:4 r:4';

const c13Franken = {
  bpm: 138, bar: 16, reverb: 0.26, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.08, role: 'lead' },
    { i: 'bass', v: 0.18, role: 'bass' },
    // ビリビリ
    { i: 'chip_thin', v: 0.018, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 古い 城の 実験室の うなり
    { i: 'organ', v: 0.02, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'strings', v: 0.024, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.34, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 B4:4 G#4:4',
      bassLine(FK.intro, '1:4! r:4 1:4! r:4', { lo: 33, ...S }),
      arp(FK.intro, ['r:16', 'r:8 0:1 2:1 0:1 2:1 1:1 3:1 1:1 3:1'], { center: 76, ...S }),
      pad(FK.intro, { center: 57, mods: '?', ...S }),
      rest(2),
      drums(2, 'k:4! r:4 k:4! r:4', { last: FILL }),
    ],
    A: [
      bars(FRANK_A),
      bassLine(FK.A, '1:4! r:4 1:4! r:4', { lo: 33, ...S }),
      arp(FK.A, ['r:16', ZAP], { center: 76, ...S }),
      pad(FK.A, { center: 57, mods: '?', ...S }),
      guide(FK.A, 'r:8 x:8', { center: 69, ...S }),
      drums(8, FK_DR, { first: 'c:4! r:2 k:2 s:4 r:4', last: FILL }),
    ],
    // かみなりを ためる（ベースが 走る・ビリビリが ふえる）
    B: [
      bars(FRANK_B),
      bassLine(FK.B, '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', { lo: 33, ...S }),
      arp(FK.B, 'r:8 0:1 2:1 0:1 2:1 1:1 3:1 1:1 3:1', { center: 76, ...S }),
      pad(FK.B, { center: 60, mods: '?', ...S }),
      guide(FK.B, 'x:8 x:8', { center: 72, ...S }),
      drums(8, 'k:2! k:2 s:2 k:2 k:2 k:2 s:2 s:2', { last: 'k:2! r:2 s:2 r:2 s:1 s:1 s:1 s:1 th:1 th:1 tl:1 tl:1' }),
    ],
  },
  form: ['intro', 'A', 'B'],
  loopFrom: 1,
  // ピンチ: 主音（ラ）と 半音上の シb
  pinch: { n: 'A6:2 A#6:2 A6:2 E6:2 A6:2 A#6:2 A6:2 C7:2', i: 'chip_arp', v: 0.035 },
};

// ═════════════ c13_dracul: ボス戦（ト短調 3/4 176）═════════════
// 夜の 伯爵。光が まぶしくて きらい。気取った 舞踏会の ワルツ（ズン・チャッ・チャッ）。
//   1小節 ＝ 16分音符 12（3/4。拍は 0・4・8）
//   intro（マントを ひるがえす。2小節）→ A（16小節。夜の ふし ソ・レ・シb・上の ソ）→ B（16小節。変ロ長調で 気取って おどる）
//   → C（8小節。夜の ふしを ゆっくり。ひとりぼっちの 夜）→ A2（8小節）
//   こうもりの むれに なって いる 間（だん 4〜7）は こうもりの 形（`BAT_FORM`: bat → bat2 を くり返す）:
//     ワルツの ふしは 消えて、高い キイキイ声・オルゴールの はばたき・ベースの 8分・タムが ぐるぐる。
//     本体に もどると（だん 0〜3）、ワルツの はじめ（intro ＝ マントを ひるがえす）から
//   HP が へると（ふつうの しくみ）: だん 1 … 1.04ばい・だん 2〜3 … 半音 上（こうもりの 形も 同じ だけ 上がる）
const DR = {
  intro: ['Gm', 'D'],
  A: ['Gm', 'Gm', 'D', 'D', 'Cm', 'Gm', 'D', 'Gm', 'Gm', 'Gm', 'Eb', 'Eb', 'Cm', 'Gm', 'D', 'Gm'],
  B: ['Bb', 'Bb', 'F', 'F', 'Eb', 'Bb', 'F', 'F', 'Bb', 'Bb', 'Eb', 'Eb', 'Cm', 'Bb', 'F', 'D'],
  C: ['Gm', 'Gm', 'Eb', 'D', 'Cm', 'Gm', 'A', 'D'],
  A2: ['Gm', 'Gm', 'D', 'D', 'Cm', 'Gm', 'D', 'Gm'],
  bat: ['Gm', 'Ab', 'Gm', 'Ab', 'Cm', 'Db', 'D', 'D'],
  bat2: ['Cm', 'Db', 'Cm', 'Db', 'Gm', 'Ab', 'D', 'D'],
};
const DRACUL_A = [
  'G4:4! D5:4 Bb4:4', 'G5:8 F#5:2 G5:2', 'A5:4 F#5:4 D5:4', 'C6:8 A5:4',
  'Eb5:4 G5:4 C6:4', 'Bb5:8 A5:2 G5:2', 'F#5:4 A5:4 C6:4', 'Bb5:8 r:4',
  'G5:4! D6:4 Bb5:4', 'G6:8 F6:2 Eb6:2', 'C6:4 Bb5:4 G5:4', 'Bb5:8 G5:4',
  'Eb6:4 D6:4 C6:4', 'D6:4 Bb5:4 G5:4', 'A5:4 C6:4 F#5:4', 'G5:8 r:4',
];
// 気取って おどる
const DRACUL_B = [
  'D5:4! F5:4 Bb5:4', 'D6:8 C6:2 Bb5:2', 'A5:4 C6:4 F6:4', 'Eb6:8 C6:4',
  'Bb5:4 Eb6:4 G6:4', 'F6:8 D6:4', 'C6:4 A5:4 F5:4', 'A5:8 r:4',
  'D5:4! F5:4 Bb5:4', 'D6:8 Eb6:2 F6:2', 'G6:4 F6:4 Eb6:4', 'Bb5:8 G5:4',
  'C6:4 Eb6:4 G6:4', 'F6:4 D6:4 Bb5:4', 'C6:4 F6:4 A5:4', 'F#5:8 A5:4',
];
// 夜の ふしを ゆっくり
const DRACUL_C = ['G5:8! D6:4', 'Bb5:12', 'G6:8 F6:2 Eb6:2', 'D6:12', 'C6:8 Eb6:4', 'D6:8 Bb5:4', 'C#6:4 E6:4 A5:4', 'A5:4 F#5:4 D5:4'];
const DRACUL_A2 = [...DRACUL_A.slice(0, 6), 'F#5:4 A5:4 C6:4', 'G5:4! D5:4 G4:4'];
// こうもりの キイキイ声
const DRACUL_BAT = [
  'D6:1 Eb6:1 D6:2. r:2 G6:1 Ab6:1 G6:2. r:2', 'Eb6:1 F6:1 Eb6:2. r:2 Ab6:1 G6:1 Ab6:2. r:2',
  'D6:1 Eb6:1 D6:2. r:2 G6:1 Ab6:1 G6:2. r:2', 'C6:1 Db6:1 C6:2. r:2 Eb6:1 F6:1 Eb6:2. r:2',
  'G5:2. r:2 C6:2. r:2 Eb6:2. r:2', 'Ab5:2. r:2 Db6:2. r:2 F6:2. r:2', 'F#6:2. r:2 D6:2. r:2 A5:2. r:2', 'F#5:2 A5:2 C6:2 D6:2 F#6:2 A6:2',
];
const DRACUL_BAT2 = [
  'G6:1 Ab6:1 G6:2. r:2 Eb6:1 F6:1 Eb6:2. r:2', 'F6:1 Gb6:1 F6:2. r:2 Db6:1 Eb6:1 Db6:2. r:2',
  'Eb6:1 F6:1 Eb6:2. r:2 C6:1 D6:1 C6:2. r:2', 'Db6:1 Eb6:1 Db6:2. r:2 Ab5:1 Bb5:1 Ab5:2. r:2',
  'G5:2. r:2 Bb5:2. r:2 D6:2. r:2', 'Ab5:2. r:2 C6:2. r:2 Eb6:2. r:2', 'D6:2. r:2 F#6:2. r:2 A6:2. r:2', 'A6:2 F#6:2 D6:2 C6:2 A5:2 F#5:2',
];
export const BAT_FORM = ['bat', 'bat2'];
// だんの 番号: 0〜3 ＝ HP の だん（ワルツ）・4〜7 ＝ こうもりの 間（HP の だん ＋ 4）。audio-scene.js の SWARM_PHASE と 同じ
export const DRACUL_SWARM_PHASE = 4;
// ズン・チャッ・チャッ（ベースの ズン・弦の チャッ チャッ）
export const WALTZ = { bass: '1:4! r:8', comp: 'r:4 x:4. x:4.' };
// オルゴールの はばたき（16分）
export const WINGS = '0:1 1:1 2:1 1:1 0:1 1:1 2:1 1:1 0:1 1:1 2:1 1:1';
const B12 = { bar: 12 };
const WZ_DR = 'k:4! sh:4? sh:4?';

function waltzSec(prog, mel, { bassPat, compPat, box, dr, first, last } = {}) {
  return [
    bars(mel),
    bassLine(prog, bassPat || [WALTZ.bass, '5:4! r:8'], { lo: 31, ...F, ...B12 }),
    compPat === false ? rest(prog.length, 12) : comp(prog, compPat || WALTZ.comp, { center: 64, ...F, ...B12 }),
    pad(prog, { center: 57, mods: '?', ...F, ...B12 }),
    box ? arp(prog, box, { center: 79, ...F, ...B12 }) : rest(prog.length, 12),
    drums(prog.length, dr || WZ_DR, { first, last: last || 'k:4! s:2 s:2 t:2 th:2' }),
  ];
}
function batSec(prog, mel) {
  return [
    bars(mel),
    bassLine(prog, '1:2! 8:2 1:2 8:2 1:2 8:2', { lo: 31, ...F, ...B12 }),
    rest(prog.length, 12),
    pad(prog, { center: 55, mods: '?', ...F, ...B12 }),
    arp(prog, WINGS, { center: 84, ...F, ...B12 }),
    drums(prog.length, 'tl:2! t:2 th:2 tl:2 t:2 th:2', { last: 'tl:1 tl:1 t:1 t:1 th:1 th:1 s:2 s:2 s:2' }),
  ];
}

const c13Dracul = {
  bpm: 176, bar: 12, reverb: 0.34, fill: 0, night: {},
  parts: [
    // 気取った バイオリンの ような ふし
    { i: 'saw_lead', v: 0.065, role: 'lead' },
    { i: 'bass', v: 0.17, role: 'bass' },
    // チャッ チャッ
    { i: 'strings', v: 0.028, role: 'harmony', minIntensity: 0, pan: -0.2 },
    // 古い オルガンの のばし
    { i: 'organ', v: 0.016, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // きらめき・こうもりの はばたき
    { i: 'musicbox', v: 0.028, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.3, minIntensity: 0 },
  ],
  sections: {
    // マントを ひるがえす
    intro: [
      'r:12 r:4 D5:2 C5:2 Bb4:2 A4:2',
      bassLine(DR.intro, ['1:12!', '5:4! r:8'], { lo: 31, ...F, ...B12 }),
      comp(DR.intro, ['x:4! r:8', WALTZ.comp], { center: 64, ...F, ...B12 }),
      pad(DR.intro, { center: 57, mods: '?', ...F, ...B12 }),
      arp(DR.intro, ['0:1 1:1 2:1 3:1 4:1 5:1 r:6', 'r:12'], { center: 79, ...F, ...B12 }),
      'c:4! r:8 k:4! s:2 s:2 t:2 th:2',
    ],
    A: waltzSec(DR.A, DRACUL_A, { box: ['r:12', 'r:12', 'r:12', 'r:8 2:2? 4:2?'], first: 'c:4! sh:4? sh:4?' }),
    // 気取って おどる（ベースが 3拍とも うごく・きらめきが ふえる）
    B: waltzSec(DR.B, DRACUL_B, { bassPat: ['1:4! 5:4 8:4', '5:4! 8:4 5:4'], box: ['r:4 2:2? 3:2? 4:4?', 'r:12'], dr: 'k:4! s:4? sh:4?' }),
    // 夜の ふしを ゆっくり（チャッ チャッ なし・ベースは のばす・オルゴールが こだま）
    C: waltzSec(DR.C, DRACUL_C, { bassPat: '1:12!', compPat: false, box: 'r:4 2:4? 1:4?', dr: 'k:4? r:8', last: 'k:4? r:4 t:2? th:2?' }),
    A2: waltzSec(DR.A2, DRACUL_A2, { box: ['r:12', 'r:12', 'r:12', 'r:8 2:2? 4:2?'], last: 'k:4! r:4 s:2 s:2' }),
    // こうもりの 形
    bat: batSec(DR.bat, DRACUL_BAT),
    bat2: batSec(DR.bat2, DRACUL_BAT2),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  // だん 0〜3 ＝ ワルツ（HP の だん）・だん 4〜7 ＝ こうもりの 形（同じ HP の だんの テンポと キー）
  phases: [
    { transpose: 0, tempo: 1 },
    { transpose: 0, tempo: 1.04 },
    { transpose: 1, tempo: 1.06 },
    { transpose: 1, tempo: 1.08 },
    { transpose: 0, tempo: 1, form: BAT_FORM, loopFrom: 0 },
    { transpose: 0, tempo: 1.04, form: BAT_FORM, loopFrom: 0 },
    { transpose: 1, tempo: 1.06, form: BAT_FORM, loopFrom: 0 },
    { transpose: 1, tempo: 1.08, form: BAT_FORM, loopFrom: 0 },
  ],
  // ピンチ: 主音（ソ）と 半音上の ラb
  pinch: { n: 'G6:2 Ab6:2 G6:2 D6:2 G6:2 Ab6:2', i: 'chip_arp', v: 0.035 },
};

// ═════════════ c13_stars: 星見の 時間（ヘ長調 76。くり返さない）═════════════
// 夜中の 少しの 時間、明かりを 消して みんなで 星を 見る。伯爵も いっしょに。やさしい。
//   intro（明かりが 消えて、星が 1つずつ 見えて くる）→ A（ともしびの ふし ファ・ド・ラ・上の ファ を そっと）
//   → B（夜の ふしが 長調に なって ともしびの ふしと 同じに なる〈ド・ソ・ミ・上の ド〉。
//        5小節めに 海の 向こうの ふし ファ・ド・レ ＝ 旅は つづく。さいごは 高い ラ）
const ST = {
  intro: ['F', 'C'],
  A: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb C', 'F'],
  B: ['C', 'Am', 'Bb', 'F', 'Dm', 'C', 'Bb C', 'F'],
};
const STARS_A = [
  'F5:4! C6:4 A5:4 F6:4', 'E6:6 D6:2 A5:8', 'D6:4 Bb5:4 F5:4 Bb5:4', 'C6:8 G5:4 E5:4',
  'F5:4! C6:4 A5:4 F6:4', 'E6:6 C6:2 A5:8', 'Bb5:4 D6:4 C6:4 E6:4', 'F5:12 r:4',
];
const STARS_B = [
  'C5:4! G5:4 E5:4 C6:4', 'E6:6 D6:2 C6:8', 'D6:4 F6:4 Bb5:8', 'A5:8 C6:4 F6:4',
  'F5:4! C6:4 D6:8', 'E6:6 D6:2 C6:8', 'D6:4 F6:4 E6:4 G6:4', 'A6:16!',
];
// 星が またたく（オルゴール。とびとびに）
export const TWINKLE = '0:2? r:2 3:2? r:2 r:2 2:2? r:2 4:2?';
// B は 星が ふえる
const TWINKLE_B = '0:2? r:2 3:2? 1:2? r:2 2:2? r:2 4:2?';

const c13Stars = {
  bpm: 76, bar: 16, once: true, reverb: 0.5, night: {},
  parts: [
    // 星の ような ベル
    { i: 'bell', v: 0.1, role: 'lead' },
    { i: 'bass', v: 0.165, role: 'bass' },
    { i: 'strings', v: 0.038, role: 'harmony', minIntensity: 0, pan: -0.2 },
    // 星が またたく
    { i: 'musicbox', v: 0.033, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // ハープの ような はじく 音
    { i: 'pluck', v: 0.043, role: 'harmony', minIntensity: 0, pan: -0.05 },
    { drums: true, v: 0.22, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 A4:4 C5:4',
      bassLine(ST.intro, '1:16', { lo: 36, ...F }),
      pad(ST.intro, { center: 62, mods: '?', ...F }),
      arp(ST.intro, ['r:8 0:4? 3:4?', TWINKLE], { center: 81, ...F }),
      arp(ST.intro, ['r:16', '0:2? 1:2? 2:2? 3:2? 4:4? r:4'], { center: 64, ...F }),
      drums(2, 'r:16', { last: 'r:8 sh:4? sh:4?' }),
    ],
    A: [
      bars(STARS_A),
      bassLine(ST.A, '1:8 5:8', { lo: 36, ...F }),
      pad(ST.A, { center: 62, mods: '?', ...F }),
      arp(ST.A, [TWINKLE, 'r:16'], { center: 81, ...F }),
      arp(ST.A, '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?', { center: 64, ...F }),
      drums(8, 'r:4 sh:4? r:4 sh:4?', { last: 'r:4 sh:4? sh:2? sh:2? sh:2? sh:2?' }),
    ],
    // 夜の ふしが 長調に（星が ふえる・弦が 広がる）
    B: [
      bars(STARS_B),
      bassLine(ST.B, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:16'], { lo: 36, ...F }),
      pad(ST.B, { center: 64, mods: '?', ...F }),
      `${arp(ST.B.slice(0, 7), TWINKLE_B, { center: 81, ...F })} ${arp(ST.B.slice(7), '0:2? 1:2? 2:2? 3:2? 4:8?', { center: 81, ...F })}`,
      `${arp(ST.B.slice(0, 7), '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?', { center: 64, ...F })} ${arp(ST.B.slice(7), '0:2 1:2 2:2 3:2 4:2 5:2 6:4', { center: 64, ...F })}`,
      drums(8, 'k:4? sh:4? R:4? sh:4?', { last: 'k:4? r:12' }),
    ],
  },
  form: ['intro', 'A', 'B'],
};

for (const tr of [c13Dusk, c13Lamp, c13Castle, c13Franken, c13Dracul, c13Stars]) tr.ch = oldView(tr);

// テストが 見る ふし・和音
export const C13B_LINES = {
  duskA: DUSK_A, duskB: DUSK_B, duskC: DUSK_C, duskA2: DUSK_A2,
  lampA: LAMP_A, lampB: LAMP_B, lampC: LAMP_C, lampA2: LAMP_A2,
  castleA: CASTLE_A, castleB: CASTLE_B, castleC: CASTLE_C, castleA2: CASTLE_A2,
  frankA: FRANK_A, frankB: FRANK_B,
  draculA: DRACUL_A, draculB: DRACUL_B, draculC: DRACUL_C, draculA2: DRACUL_A2, draculBat: DRACUL_BAT, draculBat2: DRACUL_BAT2,
  starsA: STARS_A, starsB: STARS_B,
};
export const C13B_CHORDS = { dusk: DU, lamp: LP, castle: CS, franken: FK, dracul: DR, stars: ST };

// 曲の id は docs/plan-part4.md の「実装メモ（第2章 第2幕 F班 … 曲）」（かえない）
export const C13B_TRACKS = {
  c13_dusk: c13Dusk,
  c13_lamp: c13Lamp,
  c13_castle: c13Castle,
  c13_franken: c13Franken,
  c13_dracul: c13Dracul,
  c13_stars: c13Stars,
};
export const C13B_IDS = Object.keys(C13B_TRACKS);
