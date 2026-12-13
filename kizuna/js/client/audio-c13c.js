// 第4部 第2章 第3幕「風の国」の 曲（F班。audio.js が 前の 曲の 上に かぶせる。書き方は docs/plan-r77-audio.md の 2）
// 曲の せつめい（キー・形・はやさ・つなぐ 所）は docs/plan-part4.md の「実装メモ（第2章 第3幕 F班 … 曲）」。
// 曲は すべて この ゲームの オリジナル（ボスの 曲も、もとの お話〈オズ〉の 映画や ほかの 作品の 曲を まねて いない）。
//   この 幕の ふし「風の ふし」（`WIND_MOTIF`: 主音 → 2度 → 3度 → 5度 → 3度 ＝ 風が ひゅうっと 上って、風車が くるっと 回る）:
//     風車の都の A（長調）・風が もどる 場面の A（2小節に またがって さいごまで）
//   「やんだ 風の ふし」（`STILL_MOTIF`: 主音 → 2度 → 3度 で 止まって のびる ＝ 風が とちゅうで やむ）:
//     風の ない 高原の A・風が もどる 場面の はじめ（ここから さいごまで 行く ＝ 風が もどった）
//   「ぬすまれた 風の ふし」（`WIND_MINOR`: 3度が 半音 下がる）: たつまきの 塔の A・魔女の ボス戦の A
//   第4部の 顔の ふし「海の 向こうの ふし」（主音 → 5度 → 6度。audio-c12a.js の SEA_MOTIF）は 風が もどる 場面の B の 5小節め（旅は つづく）
//
// ・c13_highland … 風の ない 高原（ニ長調 92。しずかで 少し さみしい 高原の 旅。笛が ひとりで 歩く）
// ・c13_windel … 風車の都（ト長調 124。風車が くるくる 回る 明るい 都。C は 外の 村を 見る ホ短調・くるくるが 止まる）
// ・c13_tower … たつまきの 塔（ニ短調 132。風が 吹きぬける 塔を 上る。上の 階ほど 楽器が ふえる:
//     1階〈0.4〉ブラス・ベース・マリンバの 風 ／ ＋ たいこ ／ ＋ 弦 ／ いちばん 上 ＋ 高い 笛〈ひゅう〉）
// ・c13_monkeys … 中ボスの 短い 曲（ハ短調 152。空とぶ 兵たちが ばたばた・きーきー）
// ・c13_witch … ボス戦（ホ短調 160。いじわるな スキップ。たつまきの 前ぶれの 間は 曲が うずまく〈うずまきの 形〉。
//     ふつうに もどると はじめ〈ほうきに 乗りなおす〉から。HP が へると テンポと キーが 上がる）
// ・c13_wind_back … 風が もどる 場面（ト長調 84。くり返さない。村の 風車が 回り出す。あたたかい。さいごは 高い ソ）
//
// メロディは 手で 書く。ベース・きざみ・和音・アルペジオは audio-c9a.js と 同じ 小さな 道具（C9A_TOOLS）で 作る
import { C9A_TOOLS } from './audio-c9a.js?v=1d3f4cc24102';
import { SEA_MOTIF } from './audio-c12a.js?v=1d3f4cc24102';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };

// 風の ふし（半音の 数で。ド・レ・ミ・ソ・ミ）。やんだ 風は ド・レ・ミ で 止まる。ぬすまれた 風は ド・レ・ミb・ソ・ミb
export const WIND_MOTIF = [0, 2, 4, 7, 4];
export const STILL_MOTIF = [0, 2, 4];
export const WIND_MINOR = [0, 2, 3, 7, 3];
export { SEA_MOTIF };

// ═════════════ c13_highland: 風の ない 高原（ニ長調 92）═════════════
// 西の 山道。広い 高原に 風車が ぽつぽつ。どれも 止まって いる。しずかで 少し さみしい 旅。
//   intro → A（やんだ 風の ふし レ・ミ・ファ# で 止まって のびる。笛が ひとりで 歩く・はじく 音の 足どり）
//   → B（遠くに 止まった 風車が 見える。ロ短調の 方へ）→ C（ひと息 ついて 空を 見る。4小節・ベースは のばす）→ A2
const HL = {
  intro: ['D', 'A'],
  A: ['D', 'G', 'D', 'A', 'Bm', 'G', 'Em A', 'D'],
  B: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'F#'],
  C: ['G', 'D', 'Em', 'A'],
  A2: ['D', 'G', 'D', 'A', 'Bm', 'G', 'Em A', 'D'],
};
const HIGHLAND_A = [
  'D5:4! E5:4 F#5:8', 'B5:6 A5:2 G5:8', 'F#5:4 A5:4 D6:4 C#6:2 B5:2', 'C#6:6 B5:2 A5:8',
  'D5:4! E5:4 F#5:8', 'G5:4 B5:4 D6:6 B5:2', 'E6:4 D6:4 C#6:4 E6:4', 'D6:12 r:4',
];
// 遠くに 止まった 風車
const HIGHLAND_B = [
  'F#5:4 B5:4 D6:6 C#6:2', 'B5:8 G5:4 D5:4', 'A5:4 D6:4 F#6:6 E6:2', 'E6:8 C#6:8',
  'D6:4 B5:4 F#5:4 B5:4', 'D6:6 B5:2 G5:8', 'G5:4 B5:4 E6:4 D6:4', 'C#6:8 A#5:4 F#5:4',
];
// 空を 見る
const HIGHLAND_C = ['G5:8 A5:4 B5:4', 'A5:12 r:4', 'G5:4 B5:4 E6:8', 'C#6:4 E6:4 A5:8'];
const HIGHLAND_A2 = [...HIGHLAND_A.slice(0, 7), 'D6:8! A5:4 F#5:4'];
// 足どり（はじく 音の 4分。とぼとぼ 歩く）
export const TREAD = '0:4 1:4 2:4 1:4';
const HL_DR = 'k:4? r:4 sh:4? r:4';

const c13Highland = {
  bpm: 92, bar: 16, reverb: 0.4, fill: 0, night: {},
  parts: [
    // ひとりで 歩く 笛
    { i: 'flute', v: 0.1, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    // 足どり
    { i: 'pluck', v: 0.042, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 高原の のばし
    { i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // 遠くの かね
    { i: 'bell', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.2, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 A4:4 C#5:4',
      bassLine(HL.intro, '1:8! 5:8', { lo: 38, ...S }),
      arp(HL.intro, TREAD, { center: 62, ...S }),
      pad(HL.intro, { center: 58, mods: '?', ...S }),
      rest(2),
      drums(2, 'k:4? r:12', { last: 'k:4? r:4 sh:4? sh:2? sh:2?' }),
    ],
    A: [
      bars(HIGHLAND_A),
      bassLine(HL.A, '1:8! 5:8', { lo: 38, ...S }),
      arp(HL.A, TREAD, { center: 62, ...S }),
      pad(HL.A, { center: 58, mods: '?', ...S }),
      arp(HL.A, ['r:12 4:4?', 'r:16'], { center: 81, ...S }),
      drums(8, HL_DR, { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
    ],
    // 遠くに 止まった 風車（足どりが 8分に・ベースが 歩く）
    B: [
      bars(HIGHLAND_B),
      bassLine(HL.B, '1:4! 5:4 8:4 5:4', { lo: 38, ...S }),
      arp(HL.B, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 62, ...S }),
      pad(HL.B, { center: 60, mods: '?', ...S }),
      arp(HL.B, 'r:4 2:4? r:4 3:4?', { center: 81, ...S }),
      drums(8, 'k:4? sh:2? sh:2? R:4? sh:2? sh:2?', { last: 'k:4? r:4 R:2? R:2? tl:2? tl:2?' }),
    ],
    // 空を 見る（足どりが 止まる・ベースは のばす）
    C: [
      bars(HIGHLAND_C),
      bassLine(HL.C, '1:16', { lo: 38, ...S }),
      rest(4),
      pad(HL.C, { center: 60, ...S }),
      arp(HL.C, 'r:8 2:8?', { center: 81, ...S }),
      drums(4, 'k:4? r:12', { last: 'k:4? r:4 sh:2? sh:2? sh:2? sh:2?' }),
    ],
    A2: [
      bars(HIGHLAND_A2),
      bassLine(HL.A2, [...Array(7).fill('1:8! 5:8'), '1:8! 5:4 r:4'], { lo: 38, ...S }),
      arp(HL.A2, TREAD, { center: 62, ...S }),
      pad(HL.A2, { center: 58, mods: '?', ...S }),
      arp(HL.A2, ['r:8 3:4? 4:4?', 'r:16'], { center: 81, ...S }),
      drums(8, HL_DR, { first: 'k:4? r:4 R:4? r:4', last: 'k:4? r:4 sh:2? sh:2? tl:2? tl:2?' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c13_windel: 風車の都（ト長調 124）═════════════
// 大きな 風車の 塔が ある 都。都の 中だけ 風が ふいて、どの 風車も くるくる 回る。明るい。
//   intro → A（風の ふし ソ・ラ・シ・レ・シ。マリンバの くるくる）→ B（風車の 広場。ベースが はねる・くるくるが 1小節 ずっと）
//   → C（都の 外の 村を 見る。ホ短調・くるくるが 止まる・たいこ 小さく ＝ 風は 都の 中だけ）→ A2
const WD = {
  intro: ['G', 'D'],
  A: ['G', 'C', 'G', 'D', 'Em', 'C', 'Am D', 'G'],
  B: ['C', 'D', 'Bm', 'Em', 'C', 'D', 'G Em', 'Am D'],
  C: ['Em', 'C', 'Am', 'B', 'Em', 'C', 'Am', 'D'],
  A2: ['G', 'C', 'G', 'D', 'Em', 'C', 'Am D', 'G'],
};
const WINDEL_A = [
  'G5:2! A5:2 B5:4 D6:4 B5:4', 'C6:4 E6:4 D6:2 C6:2 G5:4', 'B5:6 A5:2 G5:4 B5:4', 'A5:4 F#5:4 D5:8',
  'G5:2! A5:2 B5:4 E6:4 B5:4', 'C6:4 G5:4 E6:6 D6:2', 'E6:4 C6:4 D6:4 F#6:4', 'G6:12! r:4',
];
// 風車の 広場
const WINDEL_B = [
  'E6:4 D6:2 C6:2 G5:4 C6:4', 'F#6:4 E6:2 D6:2 A5:4 D6:4', 'D6:4 B5:4 F#5:4 B5:4', 'G5:8 B5:4 E6:4',
  'E6:4 G6:4 E6:4 C6:4', 'F#6:4 A6:4 F#6:4 D6:4', 'G6:4 D6:4 E6:4 B5:4', 'C6:4 A5:4 D6:4 C6:4',
];
// 都の 外を 見る
const WINDEL_C = [
  'B5:8 G5:4 E5:4', 'G5:8 E5:4 C5:4', 'C5:4 E5:4 A5:8', 'F#5:12 r:4',
  'E5:4! G5:4 B5:8', 'C6:8 G5:4 E5:4', 'A5:4 C6:4 E6:8', 'D6:4 F#5:4 A5:8',
];
const WINDEL_A2 = [...WINDEL_A.slice(0, 7), 'G5:8! D5:4 B4:4'];
// 風車の くるくる（マリンバの 16分。半小節 回って ひと休み）
export const SPIN = '0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? r:8';
const SPIN_FULL = '0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1?';
const WD_DR = 'k:4! h:2? h:2? s:4 h:2? h:2?';

const c13Windel = {
  bpm: 124, bar: 16, reverb: 0.28, fill: 0, night: {},
  parts: [
    { i: 'lead', v: 0.055, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    // 風車の くるくる
    { i: 'marimba', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // うらの きざみ
    { i: 'pluck', v: 0.034, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.26, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 D5:4 F#5:4',
      bassLine(WD.intro, '1:8! 5:8', { lo: 36, ...S }),
      arp(WD.intro, [SPIN, SPIN_FULL], { center: 74, ...S }),
      comp(WD.intro, ['r:16', 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.'], { center: 64, ...S }),
      pad(WD.intro, { center: 60, mods: '?', ...S }),
      drums(2, 'k:4! r:4 h:4? r:4', { last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    ],
    A: [
      bars(WINDEL_A),
      bassLine(WD.A, '1:4! 5:4 8:4 5:4', { lo: 36, ...S }),
      arp(WD.A, SPIN, { center: 74, ...S }),
      comp(WD.A, 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', { center: 64, ...S }),
      pad(WD.A, { center: 60, mods: '?', ...S }),
      drums(8, WD_DR, { first: 'c:4! h:2? h:2? s:4 h:2? h:2?', last: FILL }),
    ],
    // 風車の 広場（くるくるが ずっと・ベースが はねる）
    B: [
      bars(WINDEL_B),
      bassLine(WD.B, '1:2! r:2 1:2 r:2 5:2 r:2 8:2 r:2', { lo: 36, ...S }),
      arp(WD.B, SPIN_FULL, { center: 74, ...S }),
      comp(WD.B, 'r:4 x:2. r:2 r:4 x:2. x:2.', { center: 64, ...S }),
      pad(WD.B, { center: 62, mods: '?', ...S }),
      drums(8, 'k:2! r:2 h:2? k:2 s:4 h:2? h:2?', { last: 'k:2! r:2 s:2 r:2 s:2 s:2 t:2 th:2' }),
    ],
    // 外の 村を 見る（くるくるが 止まる・たいこ 小さく・ベースは のばす）
    C: [
      bars(WINDEL_C),
      bassLine(WD.C, '1:8! 5:8', { lo: 36, ...S }),
      rest(8),
      comp(WD.C, ['r:8 x:8?', 'r:16'], { center: 64, ...S }),
      pad(WD.C, { center: 60, ...S }),
      drums(8, 'k:4? r:12', { last: 'k:4? r:4 s:2 s:2 t:2 th:2' }),
    ],
    A2: [
      bars(WINDEL_A2),
      bassLine(WD.A2, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:8! 5:4 r:4'], { lo: 36, ...S }),
      arp(WD.A2, SPIN, { center: 74, ...S }),
      comp(WD.A2, 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', { center: 64, ...S }),
      pad(WD.A2, { center: 62, mods: '?', ...S }),
      drums(8, WD_DR, { first: 'c:4! r:4 s:4 h:2? h:2?', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c13_tower: たつまきの 塔（ニ短調 132）═════════════
// 西の 荒れ野の 塔。風が ごうごう 吹きぬける 中を 上る。レバーで 風を 止めて 足場を わたる。
//   intro → A（ぬすまれた 風の ふし レ・ミ・ファ・ラ・ファ。5小節めから 長調で 上へ 上へ）→ B（風が 強まる。高く）
//   → C（レバーで 風を 止めた しずかな 足場。4小節）→ A2
//   上の 階ほど 楽器が ふえる（`TOWER_LAYERS`）。ふし・形・調・テンポは かえない
const TW = {
  intro: ['Dm', 'A'],
  A: ['Dm', 'Dm', 'Bb', 'C', 'F', 'Bb', 'Gm A', 'Dm'],
  B: ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'E', 'A'],
  C: ['Dm', 'Bb', 'Gm', 'A'],
  A2: ['Dm', 'Dm', 'Bb', 'C', 'F', 'Bb', 'Gm A', 'Dm'],
};
const TOWER_A = [
  'D5:2! E5:2 F5:4 A5:4 F5:4', 'D6:6 C6:2 A5:8', 'Bb5:4 D6:4 F6:4. D6:2 Bb5:2', 'E6:4 C6:4 G5:4 E5:4',
  'F5:2! G5:2 A5:4 C6:4 A5:4', 'Bb5:2 C6:2 D6:4 F6:4 D6:4', 'G6:4 F6:2 E6:2 C#6:4 E6:4', 'D6:12! r:4',
];
// 風が 強まる
const TOWER_B = [
  'F6:4 D6:4 Bb5:4 D6:4', 'E6:4 G6:4 C6:4 E6:4', 'A6:6 G6:2 E6:8', 'F6:4 E6:4 D6:4 A5:4',
  'Bb5:4 D6:4 F6:4 D6:4', 'C6:4 E6:4 G6:4 E6:4', 'G#6:4 E6:4 B5:4 D6:4', 'C#6:8 E6:4 A6:4',
];
// 風を 止めた 足場
const TOWER_C = ['A5:8 F5:4 D5:4', 'D5:8 F5:4 Bb5:4', 'G5:8 Bb5:4 D6:4', 'C#6:8 E6:4 A5:4'];
const TOWER_A2 = [...TOWER_A.slice(0, 7), 'D6:8! A5:4 F5:4'];
// 吹きぬける 風（マリンバの 16分で 上る）
export const GUST = '0:1? 1:1? 2:1? 3:1? r:4 0:1? 1:1? 2:1? 3:1? r:4';
// 上の 階ほど 鳴る 物が ふえる。1階（入り口）が 0.4・いちばん 上が 1（ぜんぶ）
//   3階の 時 0.4・0.7・1、4階の 時 0.4・0.6・0.8・1、4階 ＋ 塔の 上（top）の 時 0.4・0.55・0.7・0.85・1
export const TOWER_LAYERS = [
  { floor: 1, intensity: 0.4, add: ['brass', 'bass', 'marimba'] },
  { floor: 2, intensity: 0.6, add: ['drums'] },
  { floor: 3, intensity: 0.8, add: ['strings'] },
  { floor: 4, intensity: 1, add: ['flute'] },
];

const c13Tower = {
  bpm: 132, bar: 16, reverb: 0.36, fill: 0, night: {},
  parts: [
    // 上へ 上へ の ブラス
    { i: 'brass', v: 0.075, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.15, role: 'bass', minIntensity: 0 },
    // 吹きぬける 風
    { i: 'marimba', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // ごうごう（3階から）
    { i: 'strings', v: 0.026, role: 'harmony', minIntensity: 0.7, pan: -0.25 },
    // 高い 笛の ひゅう（いちばん 上）
    { i: 'flute', v: 0.03, role: 'harmony', minIntensity: 0.85, pan: 0 },
    { drums: true, v: 0.24, minIntensity: 0.55 },
  ],
  sections: {
    intro: [
      'r:16 r:8 A4:4 C#5:4',
      bassLine(TW.intro, '1:16', { lo: 38, ...F }),
      arp(TW.intro, GUST, { center: 69, ...F }),
      pad(TW.intro, { center: 60, mods: '?', ...F }),
      arp(TW.intro, ['r:16', 'r:8 2:8?'], { center: 84, ...F }),
      drums(2, 'k:4? r:12', { last: 'k:4? r:4 tl:2? r:2 t:2? th:2?' }),
    ],
    A: [
      bars(TOWER_A),
      bassLine(TW.A, '1:2! r:2 1:2 r:2 5:2 r:2 1:2 r:2', { lo: 38, ...F }),
      arp(TW.A, GUST, { center: 69, ...F }),
      pad(TW.A, { center: 60, mods: '?', ...F }),
      arp(TW.A, ['r:8 4:8?', 'r:16'], { center: 84, ...F }),
      drums(8, 'k:4! r:2 k:2 s:4 r:4', { last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    ],
    // 風が 強まる（風が 1小節 ずっと・ベースが 走る）
    B: [
      bars(TOWER_B),
      bassLine(TW.B, '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', { lo: 38, ...F }),
      arp(TW.B, '0:1? 1:1? 2:1? 3:1? 1:1? 2:1? 3:1? 4:1? 2:1? 3:1? 4:1? 5:1? r:4', { center: 69, ...F }),
      pad(TW.B, { center: 62, mods: '?', ...F }),
      arp(TW.B, 'r:4 3:4? r:4 4:4?', { center: 84, ...F }),
      drums(8, 'k:2! r:2 sh:2? k:2 s:4 sh:2? sh:2?', { last: 'k:2! r:2 s:2 r:2 s:2 s:2 t:2 th:2' }),
    ],
    // 風を 止めた 足場（しずか・ベースは のばす）
    C: [
      bars(TOWER_C),
      bassLine(TW.C, '1:16', { lo: 38, ...F }),
      arp(TW.C, '0:4? r:12', { center: 69, ...F }),
      pad(TW.C, { center: 60, ...F }),
      arp(TW.C, 'r:8 2:8?', { center: 84, ...F }),
      drums(4, 'k:4? r:12', { last: 'k:4? r:4 tl:2? tl:2? t:2? th:2?' }),
    ],
    A2: [
      bars(TOWER_A2),
      bassLine(TW.A2, [...Array(7).fill('1:2! r:2 1:2 r:2 5:2 r:2 1:2 r:2'), '1:8! 5:4 r:4'], { lo: 38, ...F }),
      arp(TW.A2, GUST, { center: 69, ...F }),
      pad(TW.A2, { center: 62, mods: '?', ...F }),
      arp(TW.A2, 'r:8 4:4? 3:4?', { center: 84, ...F }),
      drums(8, 'k:4! r:2 k:2 s:4 r:4', { first: 'c:4! r:2 k:2 s:4 r:4', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c13_monkeys: 中ボスの 短い 曲（ハ短調 152）═════════════
// つばさの ある 兵たちが 3びき。ばたばた 飛んで、きーきー さわぐ。仲間を つかんで 飛び上がる。
//   A（きーきー。16分の 2つ ＋ 短い 音の さえずり）→ B（ばたばた 飛びまわる。高く 上る）
const MK = {
  intro: ['Cm', 'G'],
  A: ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Fm', 'Ab G', 'Cm'],
  B: ['Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Bb', 'G', 'G'],
};
const MONKEY_A = [
  'G5:1 Ab5:1 G5:2. C6:4. G5:1 Ab5:1 G5:2. Eb6:4.', 'C6:1 D6:1 C6:2. G6:4. Eb6:2. D6:2. C6:4.',
  'C6:1 Db6:1 C6:2. Ab5:4. Eb6:1 F6:1 Eb6:2. C6:4.', 'B5:1 C6:1 B5:2. D6:4. G6:4. F6:2. D6:2.',
  'G5:1 Ab5:1 G5:2. C6:4. G5:1 Ab5:1 G5:2. Eb6:4.', 'Ab5:1 Bb5:1 Ab5:2. C6:4. F6:1 G6:1 F6:2. C6:4.',
  'Eb6:2. C6:2. Ab5:4 D6:2. B5:2. G5:4', 'C6:2! G5:2 Eb5:2 G5:2 C6:4 r:4',
];
// ばたばた 飛びまわる
const MONKEY_B = [
  'Eb6:2. C6:2. Eb6:2. C6:2. Ab6:4. Eb6:4.', 'F6:2. D6:2. F6:2. D6:2. Bb5:4. D6:4.',
  'D6:2. Bb5:2. D6:2. Bb5:2. G6:4. D6:4.', 'Eb6:2. C6:2. G5:2. C6:2. Eb6:8',
  'C6:1 Eb6:1 Ab6:2. r:4 C6:1 Eb6:1 Ab6:2. r:4', 'D6:1 F6:1 Bb5:2. r:4 D6:1 F6:1 Bb5:2. r:4',
  'B5:1 D6:1 G6:2. r:4 B5:1 D6:1 G6:2. r:4', 'G6:1 F6:1 D6:1 B5:1 G5:4 r:8',
];
// ばたばた（細い パルスの 16分の はばたき）
export const FLUTTER = '0:1 1:1 0:1 1:1 0:1 1:1 r:2 0:1 1:1 0:1 1:1 0:1 1:1 r:2';
const MK_DR = 'k:2! r:2 s:2 k:2 r:2 k:2 s:4';

const c13Monkeys = {
  bpm: 152, bar: 16, reverb: 0.24, fill: 0, night: {},
  parts: [
    // きーきー
    { i: 'chip_lead', v: 0.045, role: 'lead' },
    { i: 'bass', v: 0.17, role: 'bass' },
    // ばたばた
    { i: 'chip_thin', v: 0.016, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'strings', v: 0.024, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // はねる きざみ
    { i: 'pluck', v: 0.034, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.32, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 B5:1 C6:1 B5:2. D6:1 Eb6:1 D6:2.',
      bassLine(MK.intro, '1:4! r:4 1:4! r:4', { lo: 36, ...F }),
      arp(MK.intro, ['r:16', FLUTTER], { center: 76, ...F }),
      pad(MK.intro, { center: 60, mods: '?', ...F }),
      rest(2),
      drums(2, 'k:4! r:4 k:4! r:4', { last: FILL }),
    ],
    A: [
      bars(MONKEY_A),
      bassLine(MK.A, '1:2! r:2 1:2 r:2 5:2! r:2 1:2 r:2', { lo: 36, ...F }),
      arp(MK.A, ['r:8 0:1 1:1 0:1 1:1 0:1 1:1 r:2', FLUTTER], { center: 76, ...F }),
      pad(MK.A, { center: 60, mods: '?', ...F }),
      comp(MK.A, 'r:4 x:2. r:2 r:4 x:2. r:2', { center: 64, ...F }),
      drums(8, MK_DR, { first: 'c:2! r:2 s:2 k:2 r:2 k:2 s:4', last: FILL }),
    ],
    // ばたばた 飛びまわる（はばたきが ずっと・ベースが 走る）
    B: [
      bars(MONKEY_B),
      bassLine(MK.B, '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', { lo: 36, ...F }),
      arp(MK.B, FLUTTER, { center: 79, ...F }),
      pad(MK.B, { center: 62, mods: '?', ...F }),
      comp(MK.B, 'x:2. r:6 x:2. r:6', { center: 64, ...F }),
      drums(8, 'k:2! k:2 s:2 k:2 k:2 k:2 s:2 s:2', { last: 'k:2! r:2 s:2 r:2 s:1 s:1 s:1 s:1 th:1 th:1 tl:1 tl:1' }),
    ],
  },
  form: ['intro', 'A', 'B'],
  loopFrom: 1,
  // ピンチ: 主音（ド）と 半音上の レb
  pinch: { n: 'C7:2 Db7:2 C7:2 G6:2 C7:2 Db7:2 C7:2 Eb7:2', i: 'chip_arp', v: 0.035 },
};

// ═════════════ c13_witch: ボス戦（ホ短調 160。スキップの はね）═════════════
// 西の 魔女。ほうきで 空を 飛ぶのが 大すきで、国じゅうの 風を ぬすんだ。いじわるで、ひっひっひと わらう。
//   intro（ほうきに 乗る。2小節）→ A（ぬすまれた 風の ふし ミ・ファ#・ソ・シ・ソ を 短く はねて。さいごは ひっひっひ）
//   → B（ほうきで 空を 飛びまわる。ト長調の 方へ）→ C（4小節。空を 飛ぶのが 大すき ＝ 少し 明るく なめらかに）→ A2
//   たつまきの 前ぶれの 間（だん 4〜7）は うずまきの 形（`WHIRL_FORM`: whirl → whirl2 を くり返す）:
//     ふしが ぐるぐる 回る 8分の うず・オルゴールの 16分の うず・ベースの 8分・タムが ぐるぐる。
//     ふつうに もどると（だん 0〜3）、曲の はじめ（intro ＝ ほうきに 乗りなおす）から
//   HP が へると（ふつうの しくみ）: だん 1 … 1.04ばい・だん 2〜3 … 半音 上（うずまきの 形も 同じ だけ 上がる）
const WT = {
  intro: ['Em', 'B'],
  A: ['Em', 'Em', 'C', 'B', 'Em', 'Am', 'Am B', 'Em'],
  B: ['C', 'D', 'G', 'Em', 'C', 'D', 'B', 'B'],
  C: ['G', 'C', 'Am', 'B'],
  A2: ['Em', 'Em', 'C', 'B', 'Em', 'Am', 'Am B', 'Em'],
  whirl: ['Em', 'F', 'Em', 'F', 'Am', 'Bb', 'B', 'B'],
  whirl2: ['Am', 'Bb', 'Am', 'Bb', 'Em', 'F', 'B', 'B'],
};
const WITCH_A = [
  'E5:2! F#5:2 G5:2. r:2 B5:4. G5:4.', 'B5:2 A#5:2 B5:2 C6:2 B5:4. G5:4.', 'C6:2! D6:2 E6:2. r:2 G6:4. E6:4.', 'F#6:2 G6:2 F#6:2 E6:2 D#6:4. B5:4.',
  'E5:2! F#5:2 G5:2. r:2 B5:4. G5:4.', 'C6:2 B5:2 A5:2 G#5:2 A5:4. E6:4.', 'C6:2 E6:2 A6:4 F#6:2 D#6:2 B5:4', 'E6:4! B5:2. G5:2. E5:4 r:4',
];
// ほうきで 飛びまわる
const WITCH_B = [
  'G5:4 C6:4 E6:4. D6:2 C6:2', 'F#6:4 D6:4 A5:4. B5:2 C6:2', 'D6:4 B5:4 G5:8', 'E6:2 D#6:2 E6:2 F#6:2 G6:4. E6:4.',
  'E6:4 G6:4 C6:4. B5:2 A5:2', 'A5:4 D6:4 F#6:4. E6:2 D6:2', 'D#6:2 E6:2 F#6:2 G6:2 F#6:4 D#6:4', 'B5:2 C6:2 B5:2 A#5:2 B5:8',
];
// 空を 飛ぶのが 大すき
const WITCH_C = ['B5:8 D6:4 G6:4', 'E6:8 C6:8', 'A5:8 C6:4 E6:4', 'D#6:8 B5:8'];
const WITCH_A2 = [...WITCH_A.slice(0, 7), 'E6:4! B5:2. G5:2. E5:8'];
// うずまき（ふしが 和音の 上を ぐるぐる 回る）
const WITCH_WHIRL = [
  'B5:2 E6:2 G6:2 E6:2 B5:2 G5:2 E5:2 G5:2', 'C6:2 F6:2 A6:2 F6:2 C6:2 A5:2 F5:2 A5:2',
  'B5:2 E6:2 G6:2 E6:2 B5:2 G5:2 E5:2 G5:2', 'C6:2 F6:2 A6:2 F6:2 C6:2 A5:2 F5:2 A5:2',
  'C6:2 E6:2 A6:2 E6:2 C6:2 A5:2 E5:2 A5:2', 'D6:2 F6:2 Bb5:2 F6:2 D6:2 Bb5:2 F5:2 Bb5:2',
  'D#6:2 F#6:2 B5:2 F#6:2 D#6:2 B5:2 F#5:2 B5:2', 'B5:2 C6:2 D#6:2 E6:2 F#6:4 D#6:4',
];
const WITCH_WHIRL2 = [
  'C6:2 E6:2 A6:2 E6:2 C6:2 A5:2 E5:2 A5:2', 'D6:2 F6:2 Bb5:2 F6:2 D6:2 Bb5:2 F5:2 Bb5:2',
  'E6:2 A6:2 E6:2 C6:2 A5:2 C6:2 E6:2 A5:2', 'F6:2 Bb5:2 D6:2 Bb5:2 F6:2 D6:2 Bb5:2 F5:2',
  'G5:2 B5:2 E6:2 B5:2 G5:2 B5:2 E6:2 G6:2', 'F6:2 C6:2 A5:2 C6:2 F6:2 A6:2 F6:2 C6:2',
  'B5:2 D#6:2 F#6:2 D#6:2 B5:2 F#5:2 D#5:2 F#5:2', 'F#6:2 D#6:2 B5:2 A5:2 F#5:4 B5:4',
];
export const WHIRL_FORM = ['whirl', 'whirl2'];
// だんの 番号: 0〜3 ＝ HP の だん・4〜7 ＝ たつまきの 前ぶれの 間（HP の だん ＋ 4）。audio-scene.js の SWARM_PHASE と 同じ
export const WITCH_WHIRL_PHASE = 4;
// オルゴールの うず（16分で 上って 下りる）
export const SWIRL = '0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1 0:1 1:1 2:1 3:1 4:1 3:1 2:1 1:1';
// いじわるな きざみ（はじく 音の 短い 和音）
const SNEAK = 'x:2. r:2 r:2 x:2. r:2 x:2. x:2. r:2';
const WT_DR = 'k:2! r:2 h:2 r:2 s:2 r:2 h:2 h:2';

function witchSec(prog, mel, { bassPat, comps, box, dr, first, last } = {}) {
  return [
    bars(mel),
    bassLine(prog, bassPat || '1:2! r:2 5:2 r:2 1:2 r:2 5:2 r:2', { lo: 36, ...S }),
    comps === false ? rest(prog.length) : comp(prog, comps || SNEAK, { center: 64, ...S }),
    pad(prog, { center: 58, mods: '?', ...S }),
    box ? arp(prog, box, { center: 79, ...S }) : rest(prog.length),
    drums(prog.length, dr || WT_DR, { first, last: last || FILL }),
  ];
}
function whirlSec(prog, mel) {
  return [
    bars(mel),
    bassLine(prog, '1:2! 8:2 1:2 8:2 1:2 8:2 1:2 8:2', { lo: 36, ...F }),
    rest(prog.length),
    pad(prog, { center: 58, mods: '?', ...F }),
    arp(prog, SWIRL, { center: 81, ...F }),
    drums(prog.length, 'tl:2! t:2 th:2 t:2 tl:2 t:2 th:2 t:2', { last: 'tl:1 tl:1 t:1 t:1 th:1 th:1 th:1 th:1 s:2 s:2 s:2 s:2' }),
  ];
}

const c13Witch = {
  bpm: 160, bar: 16, swing: 0.12, reverb: 0.3, fill: 0, night: {},
  parts: [
    // いじわるな ふし
    { i: 'saw_lead', v: 0.05, role: 'lead' },
    { i: 'bass', v: 0.17, role: 'bass' },
    // いじわるな きざみ
    { i: 'pluck', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.2 },
    // あやしい オルガンの のばし
    { i: 'organ', v: 0.01, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // 風の きらめき・うず
    { i: 'musicbox', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.24, minIntensity: 0 },
  ],
  sections: {
    // ほうきに 乗る
    intro: [
      'r:16 r:8 F#5:2. G5:2. F#5:2. D#5:2.',
      bassLine(WT.intro, ['1:16!', '1:8! 5:8'], { lo: 36, ...S }),
      comp(WT.intro, ['x:2! r:14', 'r:8 x:2. r:2 x:2. r:2'], { center: 64, ...S }),
      pad(WT.intro, { center: 58, mods: '?', ...S }),
      arp(WT.intro, ['0:1 1:1 2:1 3:1 4:1 5:1 r:10', 'r:16'], { center: 79, ...S }),
      'c:4! r:12 k:4! r:4 s:2 s:2 t:2 th:2',
    ],
    A: witchSec(WT.A, WITCH_A, { box: ['r:16', 'r:12 2:2? 4:2?'], first: 'c:2! r:2 h:2 r:2 s:2 r:2 h:2 h:2' }),
    // ほうきで 飛びまわる（ベースが 走る・きらめきが ふえる）
    B: witchSec(WT.B, WITCH_B, { bassPat: '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', box: 'r:4 2:2? 3:2? r:4 4:2? 3:2?', dr: 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2' }),
    // 空を 飛ぶのが 大すき（きざみ なし・ベースは のばす・きらめきが こだま）
    C: witchSec(WT.C, WITCH_C, { bassPat: '1:16!', comps: false, box: 'r:4 2:4? r:4 1:4?', dr: 'k:4? r:4 sh:4? r:4', last: 'k:4? r:4 t:2? t:2? th:2? th:2?' }),
    A2: witchSec(WT.A2, WITCH_A2, { box: ['r:12 2:2? 4:2?', 'r:16'], first: 'c:4! h:2 r:2 s:2 r:2 h:2 h:2', last: 'k:4! r:4 s:2 s:2 t:2 th:2' }),
    // うずまきの 形
    whirl: whirlSec(WT.whirl, WITCH_WHIRL),
    whirl2: whirlSec(WT.whirl2, WITCH_WHIRL2),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
  // だん 0〜3 ＝ ふつう（HP の だん）・だん 4〜7 ＝ うずまきの 形（同じ HP の だんの テンポと キー）
  phases: [
    { transpose: 0, tempo: 1 },
    { transpose: 0, tempo: 1.04 },
    { transpose: 1, tempo: 1.06 },
    { transpose: 1, tempo: 1.08 },
    { transpose: 0, tempo: 1, form: WHIRL_FORM, loopFrom: 0 },
    { transpose: 0, tempo: 1.04, form: WHIRL_FORM, loopFrom: 0 },
    { transpose: 1, tempo: 1.06, form: WHIRL_FORM, loopFrom: 0 },
    { transpose: 1, tempo: 1.08, form: WHIRL_FORM, loopFrom: 0 },
  ],
  // ピンチ: 主音（ミ）と 半音上の ファ
  pinch: { n: 'E7:2 F7:2 E7:2 B6:2 E7:2 F7:2 E7:2 G7:2', i: 'chip_arp', v: 0.035 },
};

// ═════════════ c13_wind_back: 風が もどる 場面（ト長調 84。くり返さない）═════════════
// 都の 大風車の 風が 外へも 流れて、村の 風車が ぎい…と 回り出す。小麦が 粉に なる。あたたかい。
//   intro（止まって いた 風車が ゆっくり 動き出す）→ A（やんだ 風の ふし ソ・ラ・シ が、次の 小節で レ・シ と さいごまで 行く ＝ 風が もどった。
//        5小節めから 1小節で 風の ふし ＝ 風車が 回り出す）
//   → B（風車が くるくる。5小節めに 海の 向こうの ふし ソ・レ・ミ ＝ 旅は つづく。さいごは 高い ソ）
const WB = {
  intro: ['G', 'D'],
  A: ['G', 'Em', 'C', 'D', 'G', 'Bm', 'C D', 'G'],
  B: ['C', 'D', 'Bm', 'Em', 'G', 'C', 'Am D', 'G'],
};
const BACK_A = [
  'G5:4! A5:4 B5:8', 'D6:4 B5:4 G5:8', 'C6:6 B5:2 A5:4 G5:4', 'F#5:4 A5:4 D6:8',
  'G5:2! A5:2 B5:4 D6:4 B5:4', 'D6:6 E6:2 F#6:8', 'E6:4 G6:4 F#6:4 D6:4', 'G6:8 D6:4 B5:4',
];
const BACK_B = [
  'C6:4! E6:4 G6:6 F#6:2', 'F#6:6 E6:2 D6:8', 'B5:4 D6:4 F#6:6 E6:2', 'E6:8 B5:4 G5:4',
  'G5:4! D6:4 E6:8', 'E6:4 G6:4 C6:8', 'C6:4 E6:4 D6:4 F#6:4', 'G6:16!',
];
// 風車が 回る（マリンバ。A の はじめは ゆっくり 8分 → 5小節めから 16分）
export const TURN_SLOW = '0:2? 1:2? 2:2? 3:2? 0:2? 1:2? 2:2? 3:2?';
export const TURN = '0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1? 0:1? 1:1? 2:1? 3:1?';

const c13WindBack = {
  bpm: 84, bar: 16, once: true, reverb: 0.45, night: {},
  parts: [
    // 高原の 笛（こんどは さいごまで 歌う）
    { i: 'flute', v: 0.1, role: 'lead' },
    { i: 'bass', v: 0.165, role: 'bass' },
    { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: -0.2 },
    // 風車が 回る
    { i: 'marimba', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // ハープの ような はじく 音
    { i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: -0.05 },
    { drums: true, v: 0.2, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 D5:4 F#5:4',
      bassLine(WB.intro, '1:16', { lo: 36, ...S }),
      pad(WB.intro, { center: 62, mods: '?', ...S }),
      arp(WB.intro, ['0:8? 1:8?', '0:4? 1:4? 2:4? 3:4?'], { center: 74, ...S }),
      arp(WB.intro, ['r:16', 'r:8 0:4? 2:4?'], { center: 64, ...S }),
      drums(2, 'r:16', { last: 'r:8 sh:4? sh:4?' }),
    ],
    A: [
      bars(BACK_A),
      bassLine(WB.A, '1:8 5:8', { lo: 36, ...S }),
      pad(WB.A, { center: 62, mods: '?', ...S }),
      arp(WB.A.slice(0, 4), TURN_SLOW, { center: 74, ...S }) + ' ' + arp(WB.A.slice(4), TURN, { center: 74, ...S }),
      arp(WB.A, '0:4? 1:4? 2:4? 1:4?', { center: 64, ...S }),
      drums(8, 'k:4? sh:4? r:4 sh:4?', { last: 'k:4? sh:4? sh:2? sh:2? sh:2? sh:2?' }),
    ],
    // 風車が くるくる（弦が 広がる・はじく 音が 8分に）
    B: [
      bars(BACK_B),
      bassLine(WB.B, [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:16'], { lo: 36, ...S }),
      pad(WB.B, { center: 64, mods: '?', ...S }),
      `${arp(WB.B.slice(0, 7), TURN, { center: 74, ...S })} ${arp(WB.B.slice(7), '0:2? 1:2? 2:2? 3:2? 4:8?', { center: 74, ...S })}`,
      `${arp(WB.B.slice(0, 7), '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?', { center: 64, ...S })} ${arp(WB.B.slice(7), '0:2 1:2 2:2 3:2 4:2 5:2 6:4', { center: 64, ...S })}`,
      drums(8, 'k:4? sh:4? R:4? sh:4?', { last: 'k:4? r:12' }),
    ],
  },
  form: ['intro', 'A', 'B'],
};

for (const tr of [c13Highland, c13Windel, c13Tower, c13Monkeys, c13Witch, c13WindBack]) tr.ch = oldView(tr);

// テストが 見る ふし・和音
export const C13C_LINES = {
  highlandA: HIGHLAND_A, highlandB: HIGHLAND_B, highlandC: HIGHLAND_C, highlandA2: HIGHLAND_A2,
  windelA: WINDEL_A, windelB: WINDEL_B, windelC: WINDEL_C, windelA2: WINDEL_A2,
  towerA: TOWER_A, towerB: TOWER_B, towerC: TOWER_C, towerA2: TOWER_A2,
  monkeyA: MONKEY_A, monkeyB: MONKEY_B,
  witchA: WITCH_A, witchB: WITCH_B, witchC: WITCH_C, witchA2: WITCH_A2, witchWhirl: WITCH_WHIRL, witchWhirl2: WITCH_WHIRL2,
  backA: BACK_A, backB: BACK_B,
};
export const C13C_CHORDS = { highland: HL, windel: WD, tower: TW, monkeys: MK, witch: WT, back: WB };

// 曲の id は docs/plan-part4.md の「実装メモ（第2章 第3幕 F班 … 曲）」（かえない）
export const C13C_TRACKS = {
  c13_highland: c13Highland,
  c13_windel: c13Windel,
  c13_tower: c13Tower,
  c13_monkeys: c13Monkeys,
  c13_witch: c13Witch,
  c13_wind_back: c13WindBack,
};
export const C13C_IDS = Object.keys(C13C_TRACKS);
