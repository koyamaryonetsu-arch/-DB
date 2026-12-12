// 第4部 第1章 第1幕「流れついた手紙」の 曲（F班。audio.js が 前の 曲の 上に かぶせる。書き方は docs/plan-r77-audio.md の 2）
// 曲の せつめい（キー・形・はやさ・つなぐ 所）は docs/plan-part4.md の「実装メモ（第1幕 F班 … 曲）」。
// 曲は すべて この ゲームの オリジナル（ほかの 作品の 曲を まねて いない。わる者の 2人組と ねこの 曲も、もとの 作品の 曲を 借りて いない）。
//   第4部の 顔の ふし「海の 向こうの ふし」（ド・ソ・ラ ＝ 主音 → 5度 → 6度。`SEA_MOTIF`）を 題の 曲と 船出の 曲の はじめに 使う。
//   大ダコの 曲の C は 2人組の 曲の「名のり」（B の はじめの 3小節）を そのまま 使う（2人組が いっしょに いる 戦い）。
//
// ・c12_title … 雲が開く日（ニ長調 100。第4部の 題の 画面・雲が ひらく 場面。ブラスの 広い ふし・弦の のばし・
//     オルゴールが のぼって いく〈雲が ひらく〉。B は 弦の 上で 高く・A2 は 笛の 対旋律も。わくわくする 始まり）
// ・c12_port … 船大工の港町（ヘ長調 6/8 112。カモメ港の 第4部の 間の 町。笛の ふし・ベースの ブン・チャッ・マリンバ〈木の 音〉・
//     オルガンの のばし〈手風琴〉・ベル〈港の かね〉。B は 船大工の 仕事場〈リムの トン・カン〉・C は 夕方の 海を ながめる）
// ・c12_ship_dungeon … 砂にうもれた船（ホ短調 84。フリギアの ファ を まぜて なぞめいた 形。ダンジョンの 深さで 楽器が ふえる:
//     1階〈強さ 0.4〉笛・低い ベース・マリンバの ギィ… ／ 2階〈0.6〉＋ 心ぞうの タム ／ 3階〈0.8〉＋ のばし ／ 4階〈1.0〉＋ ベルの 対旋律）
// ・c12_pocket … ずっこけ悪だくみ（ト短調 → 変ロ長調 140。わる者の 2人組と しゃべる ねこ。A は ぬき足 さし足〈スタッカートと
//     半音の となり〉→ B は 名のり〈変ロ長調の えらそうな ファンファーレ〉→ A2 → C は ずっこけ〈半音で すべり 落ちて ドテッ〉）
// ・c12_boss … 進水式の大騒ぎ（ニ短調 160。大ダコの ボス戦。ブラスの ふし・8分で 走る ベース・はじく 音の 足〈4つの 音を くり返す〉。
//     C は 2人組の 名のりを ブラスで ＋ 大ダコが さえぎる。ピンチは 主音と 半音上）
// ・battle4 … 戦い・その4（イ短調 168。第4部の ふつうの 戦い。サビは ハ長調で 海の 向こうの ふし）
// ・c12_launch … 海の向こうへ（ト長調 120。船出・進水式の あと。第2幕で 海に 出る 時にも。海の 向こうの ふしで 始まる・
//     はじく 音の 波〈0 1 2 3 2 1〉・弦・ベル。C は 水平線〈しずかに 広く〉）
//
// メロディは 手で 書く。ベース・きざみ・和音・アルペジオは audio-c9a.js と 同じ 小さな 道具（C9A_TOOLS）で 作る
import { C9A_TOOLS } from './audio-c9a.js?v=a0bfb042960f';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView, FILL } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };
const F12 = { sp: FLAT, bar: 12 };

// 第4部の 顔の ふし（主音 → 5度 → 6度。上がって ひらく ＝ 海の 向こうが 見える）。半音の 数で 書く
export const SEA_MOTIF = [0, 7, 9];

// ═════════════ c12_title: 雲が開く日（ニ長調 100）═════════════
// いつも 雲の かべで 見えなかった 海の 向こうに、大きな 大陸が はじめて 見える。広く・明るく・わくわく。
//   intro（雲が ひらく: 弦の のばし・オルゴールが のぼる・タムの ロール）→ A（ブラス。海の 向こうの ふし レ・ラ・シ）
//   → B（弦の 上で 高く。いちばん 上の ソ）→ A2（笛の 対旋律も・さいごは 高い レで 大きく）
const TT = {
  intro: ['D', 'A'],
  A: ['D', 'G', 'D', 'A', 'Bm', 'G', 'Em A', 'D'],
  B: ['G', 'A', 'F#m', 'Bm', 'G', 'A', 'Bm', 'A'],
  A2: ['D', 'G', 'D', 'A', 'Bm', 'G', 'Em A', 'D'],
};
const TITLE_A = [
  'D5:4! A5:4 B5:8', 'B5:4 A5:2 G5:2 D5:8', 'F#5:4! A5:4 D6:8', 'C#6:4 B5:2 A5:2 E5:8',
  'D6:4! C#6:2 B5:2 F#5:8', 'G5:4 B5:4 D6:8', 'E6:4 D6:2 B5:2 C#6:8', 'D6:12! r:4',
];
const TITLE_B = [
  'B5:6 A5:2 G5:4 B5:4', 'C#6:6 B5:2 A5:4 E6:4', 'F#6:6! E6:2 C#6:8', 'D6:6 C#6:2 B5:8',
  'G6:6! F#6:2 D6:8', 'E6:6 C#6:2 A5:8', 'B5:4 D6:4 F#6:8', 'E6:8! C#6:4 A5:4',
];
const TITLE_A2 = [...TITLE_A.slice(0, 6), 'G6:4 F#6:2 E6:2 E6:4 C#6:4', 'D6:16!'];
// 雲が ひらく: オルゴールが 和音の 音を 下から 1つずつ のぼる（2小節で 16こ）
const TITLE_RISE = '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:2? 7:2?';
const TITLE_DR = 'k:4! r:2 k:2 s:4 r:4';

const c12Title = {
  bpm: 100, bar: 16, reverb: 0.42, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.075, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'strings', v: 0.034, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 雲の あいだの 光
    { i: 'musicbox', v: 0.026, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 対旋律（B・A2）
    { i: 'flute', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.3, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 A4:4 C#5:4',
      bassLine(TT.intro, '1:16', { lo: 38, ...S }),
      pad(TT.intro, { center: 62, mods: '?', ...S }),
      arp(TT.intro, TITLE_RISE, { center: 72, ...S }),
      rest(2),
      drums(2, 'tl:4? r:12', { last: 'tl:2? tl:2? tl:2? tl:2 tl:2 t:2 th:2 th:2' }),
    ],
    A: [
      bars(TITLE_A),
      bassLine(TT.A, '1:4! 1:4 5:4 1:4', { lo: 38, ...S }),
      pad(TT.A, { center: 62, mods: '?', ...S }),
      arp(TT.A, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 76, ...S }),
      rest(8),
      drums(8, TITLE_DR, { first: 'c:4! r:2 k:2 s:4 r:4', last: FILL }),
    ],
    // 弦の 上で 高く（オルゴールは 8分で ずっと）
    B: [
      bars(TITLE_B),
      bassLine(TT.B, '1:4! 5:4 8:4 5:4', { lo: 38, ...S }),
      pad(TT.B, { center: 64, mods: '?', ...S }),
      arp(TT.B, '0:2? 1:2? 2:2? 1:2? 3:2? 2:2? 1:2? 2:2?', { center: 76, ...S }),
      guide(TT.B, 'x:8 x:8', { center: 67, ...S }),
      drums(8, 'k:4! tl:2? tl:2? s:4 t:2? t:2?', { last: 'k:2! r:2 s:2 r:2 tl:2 tl:2 t:2 th:2' }),
    ],
    A2: [
      bars(TITLE_A2),
      bassLine(TT.A2, [...Array(7).fill('1:4! 1:4 5:4 1:4'), '1:16'], { lo: 38, ...S }),
      pad(TT.A2, { center: 64, mods: '?', ...S }),
      arp(TT.A2, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 79, ...S }),
      guide(TT.A2, 'x:4 x:4 x:8', { center: 69, ...S }),
      drums(8, TITLE_DR, { first: 'c:4! r:2 k:2 s:4 r:4', last: 'c:8! tl:2 tl:2 t:2 th:2' }),
    ],
  },
  form: ['intro', 'A', 'B', 'A2'],
  loopFrom: 1,
};

// ═════════════ c12_port: 船大工の港町（ヘ長調 6/8 112）═════════════
// カモメ港の 第4部の 間の 町。船大工と 海の 町。明るい 6/8（ゆれる 船）。1小節 ＝ 16分音符 12（強い 拍は 0 と 6）。
//   A 笛と ブン・チャッ・マリンバの きざみ → B 船大工の 仕事場（リムの トン・カン・ベルの かね）→ C 夕方の 海（長い 音・たいこ 小さく）→ A2
const PB = 12;
const PT = {
  intro: ['F', 'C'],
  A: ['F', 'C', 'F', 'Bb C', 'F', 'Dm', 'Gm C', 'F'],
  B: ['Bb', 'F', 'Gm', 'C', 'Bb', 'F', 'Gm', 'C7'],
  C: ['Dm', 'Am', 'Bb', 'F', 'Gm', 'Dm', 'Bb', 'C'],
  A2: ['F', 'C', 'F', 'Bb C', 'F', 'Dm', 'Gm C', 'F'],
};
const PORT_A = [
  'F5:4! A5:2 C6:4 A5:2', 'G5:4 E5:2 C5:4 E5:2', 'F5:4 A5:2 C6:4 F6:2', 'D6:4 Bb5:2 C6:4 G5:2',
  'A5:4! G5:2 F5:4 A5:2', 'D6:4 C6:2 A5:4 F5:2', 'G5:4 Bb5:2 E5:4 G5:2', 'F5:10! r:2',
];
const PORT_B = [
  'D6:4 F6:2 D6:4 Bb5:2', 'C6:4 A5:2 F5:6', 'Bb5:4 D6:2 G6:4 F6:2', 'E6:6 C6:4 G5:2',
  'F6:4 D6:2 Bb5:4 D6:2', 'C6:4 A5:2 F6:4 C6:2', 'D6:4 Bb5:2 G5:4 Bb5:2', 'C6:4 E6:2 G5:4 E5:2',
];
const PORT_C = [
  'F5:6! A5:4 D6:2', 'C6:6 A5:4 E5:2', 'F5:6 Bb5:4 D6:2', 'C6:12',
  'Bb5:6 G5:4 D6:2', 'F6:6 D6:4 A5:2', 'Bb5:6 D6:4 F6:2', 'E6:6 C6:4 G5:2',
];
const PORT_A2 = [...PORT_A.slice(0, 6), 'Bb5:4 D6:2 C6:4 E6:2', 'F6:10! r:2'];
const PORT_OOM = '1:4! r:2 5:4. r:2';
const PORT_COMP = 'r:2 x:2. x:2. r:2 x:2. x:2.';
const PORT_DR = 'k:2! sh:2? sh:2? R:2 sh:2? sh:2?';
// 船大工の トン・カン（リムと 高い タム）
export const PORT_HAMMER = 'k:2! R:2? R:2? th:2 R:2? R:2?';

const c12Port = {
  bpm: 112, bar: PB, reverb: 0.22, fill: 0, night: {},
  parts: [
    { i: 'flute', v: 0.1, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    // 木の 音（船の 木・ゆれる きざみ）
    { i: 'marimba', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 手風琴の のばし
    { i: 'organ', v: 0.024, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // 港の かね
    { i: 'bell', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.26, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:12 r:6 C5:2 D5:2 E5:2',
      bassLine(PT.intro, PORT_OOM, { lo: 41, ...F12 }),
      comp(PT.intro, PORT_COMP, { center: 64, ...F12 }),
      pad(PT.intro, { center: 60, mods: '?', ...F12 }),
      arp(PT.intro, ['r:6 4:2? r:4', 'r:12'], { center: 79, ...F12 }),
      drums(2, PORT_DR, { last: 'k:2! sh:2? sh:2? R:2 R:2 th:2' }),
    ],
    A: [
      bars(PORT_A),
      bassLine(PT.A, PORT_OOM, { lo: 41, ...F12 }),
      comp(PT.A, PORT_COMP, { center: 64, ...F12 }),
      pad(PT.A, { center: 60, mods: '?', ...F12 }),
      rest(8, PB),
      drums(8, PORT_DR, { last: 'k:2! R:2 R:2 th:2 th:2 t:2' }),
    ],
    // 船大工の 仕事場（トン・カン・港の かね）
    B: [
      bars(PORT_B),
      bassLine(PT.B, '1:4! r:2 5:2 3:2 5:2', { lo: 41, ...F12 }),
      comp(PT.B, 'x:2. r:2 x:2. r:2 x:2. x:2.', { center: 65, ...F12 }),
      pad(PT.B, { center: 62, mods: '?', ...F12 }),
      arp(PT.B, ['r:6 4:2? r:4', 'r:2 3:2? r:8'], { center: 79, ...F12 }),
      drums(8, PORT_HAMMER, { last: 'k:2! R:2 R:2 th:2 R:2 th:2' }),
    ],
    // 夕方の 海（長い 音・たいこ 小さく）
    C: [
      bars(PORT_C),
      bassLine(PT.C, '1:6 5:6', { lo: 41, ...F12 }),
      arp(PT.C, '0:2? 1:2? 2:2? 0:2? 1:2? 2:2?', { center: 62, ...F12 }),
      pad(PT.C, { center: 62, mods: '?', ...F12 }),
      arp(PT.C, ['r:6 4:4? r:2', 'r:12'], { center: 81, ...F12 }),
      drums(8, 'k:2? r:4 sh:2? r:4', { last: 'k:2? r:4 R:2 R:2 th:2' }),
    ],
    A2: [
      bars(PORT_A2),
      bassLine(PT.A2, [...Array(7).fill(PORT_OOM), '1:10 r:2'], { lo: 41, ...F12 }),
      comp(PT.A2, PORT_COMP, { center: 67, ...F12 }),
      pad(PT.A2, { center: 62, mods: '?', ...F12 }),
      arp(PT.A2, ['r:6 4:2? r:4', 'r:6 3:2? 4:2? r:2'], { center: 79, ...F12 }),
      drums(8, PORT_DR, { first: 'k:2! R:2? R:2? th:2 R:2? R:2?', last: 'k:2! sh:2? sh:2? k:2 r:4' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c12_ship_dungeon: 砂にうもれた船（ホ短調 84）═════════════
// 砂漠に うもれた 大昔の 船。上から 下へ 4階。なぞめいた・少し こわい くらい（こわすぎない）。
//   ホ短調に フリギアの ファ（F の 和音）を まぜる。マリンバの「ギィ…」（船の 木の きしみ）。
//   ダンジョンの 深さで 楽器が ふえる（`SHIP_LAYERS`）: 下へ 行くほど にぎやか・こわく なる
const SH = {
  intro: ['Em', 'B'],
  A: ['Em', 'F', 'Em', 'Am', 'C', 'F', 'Em', 'B'],
  B: ['Am', 'F', 'Dm', 'Em', 'Am', 'F', 'B', 'B'],
  A2: ['Em', 'F', 'Em', 'Am', 'C', 'F', 'C', 'B'],
};
const SHIP_A = [
  'E5:6! G5:2 B5:8', 'C6:6 B5:2 A5:8', 'G5:4 F#5:2 E5:2 B4:8', 'C5:6 E5:2 A5:8',
  'G5:6 E5:2 C6:8', 'A5:6 C6:2 F5:8', 'G5:4 B5:4 E6:8', 'D#6:12 r:4',
];
const SHIP_B = [
  'E6:6 C6:2 A5:8', 'F6:6 C6:2 A5:8', 'D6:6 A5:2 F5:8', 'G5:4 B5:4 E5:8',
  'A5:6 B5:2 C6:8', 'C6:4 F6:4 A5:8', 'B5:6 A5:2 F#5:8', 'D#5:8 F#5:4 B5:4',
];
const SHIP_A2 = [...SHIP_A.slice(0, 6), 'E6:6 D6:2 C6:8', 'B5:12 r:4'];
// 船の 木の きしみ（マリンバ。強い 拍は 和音の 音）
const CREAK = '0:2. r:2 1:2? r:2 0:2. r:2 2:2? r:2';
// 心ぞう（低い タム 2つ）と 砂の さらさら
const SHIP_DR = 'tl:2! tl:2? r:4 sh:2? r:2 R:2? r:2';
// 深さの 強さ（1〜4階 → 0.4・0.6・0.8・1）で 鳴る 物。足される だけ（ふし・形・調・テンポは かえない）
export const SHIP_LAYERS = [
  { floor: 1, intensity: 0.4, add: ['flute', 'sub_bass', 'marimba'] },
  { floor: 2, intensity: 0.6, add: ['drums'] },
  { floor: 3, intensity: 0.8, add: ['pad'] },
  { floor: 4, intensity: 1, add: ['bell'] },
];

const c12Ship = {
  bpm: 84, bar: 16, reverb: 0.5, fill: 0, night: {},
  parts: [
    { i: 'flute', v: 0.1, role: 'lead', minIntensity: 0 },
    { i: 'sub_bass', v: 0.17, role: 'bass', minIntensity: 0 },
    { i: 'marimba', v: 0.045, role: 'harmony', minIntensity: 0, pan: -0.2 },
    { i: 'pad', v: 0.05, role: 'harmony', minIntensity: 0.7, pan: 0.25 },
    { i: 'bell', v: 0.032, role: 'harmony', minIntensity: 0.9, pan: -0.05 },
    { drums: true, v: 0.26, minIntensity: 0.55 },
  ],
  sections: {
    intro: [
      'r:16 r:8 B4:8',
      bassLine(SH.intro, '1:16', { lo: 40, ...S }),
      arp(SH.intro, CREAK, { center: 60, ...S }),
      pad(SH.intro, { center: 60, mods: '?', ...S }),
      rest(2),
      drums(2, 'tl:2! tl:2? r:12'),
    ],
    A: [
      bars(SHIP_A),
      bassLine(SH.A, '1:6! 1:2 5:8', { lo: 40, ...S }),
      arp(SH.A, CREAK, { center: 60, ...S }),
      pad(SH.A, { center: 60, mods: '?', ...S }),
      guide(SH.A, 'r:4 x:4 r:4 x:4', { center: 79, ...S }),
      drums(8, SHIP_DR, { last: 'tl:2! tl:2? r:4 tl:2 tl:2 t:2 t:2' }),
    ],
    // もっと 下へ（ふしが 高く・ベースが 動く）
    B: [
      bars(SHIP_B),
      bassLine(SH.B, '1:4! 5:4 1:4 8:4', { lo: 40, ...S }),
      arp(SH.B, '0:2. r:2 2:2? r:2 1:2. r:2 3:2? r:2', { center: 60, ...S }),
      pad(SH.B, { center: 62, mods: '?', ...S }),
      guide(SH.B, 'r:8 x:4 x:4', { center: 79, ...S }),
      drums(8, 'tl:2! tl:2? r:2 sh:2? tl:2 r:2 R:2? r:2', { last: 'tl:2! tl:2 tl:2 t:2 t:2 t:2 th:2 th:2' }),
    ],
    A2: [
      bars(SHIP_A2),
      bassLine(SH.A2, [...Array(7).fill('1:6! 1:2 5:8'), '1:12 r:4'], { lo: 40, ...S }),
      arp(SH.A2, CREAK, { center: 62, ...S }),
      pad(SH.A2, { center: 60, mods: '?', ...S }),
      guide(SH.A2, 'x:4 r:4 x:4 r:4', { center: 81, ...S }),
      drums(8, SHIP_DR, { last: 'tl:2! tl:2? r:12' }),
    ],
  },
  form: ['intro', 'A', 'B', 'A2'],
  loopFrom: 1,
};

// ═════════════ c12_pocket: ずっこけ悪だくみ（ト短調 → 変ロ長調 140）═════════════
// わる者の 2人組と しゃべる ねこ。笑える・にくめない。
//   A ぬき足 さし足（スタッカート・となりの 半音で ちょこちょこ）→ B 名のり（変ロ長調の えらそうな ファンファーレ・ブラスの 合いの手）
//   → A2 → C ずっこけ（半音で すべって、さいごは 1オクターブ 半音ずつ 落ちて ドテッ）
const PK = {
  intro: ['Gm', 'D'],
  A: ['Gm', 'Gm', 'Cm', 'D7', 'Gm', 'Eb', 'Cm D7', 'Gm'],
  B: ['Bb', 'Eb', 'Bb', 'F', 'Bb', 'Eb', 'C', 'F'],
  A2: ['Gm', 'Gm', 'Cm', 'D7', 'Gm', 'Eb', 'Cm D7', 'Gm'],
  C: ['Gm', 'Gm', 'Eb', 'D', 'Cm', 'Gm', 'D', 'D'],
};
const POCKET_A = [
  'G5:2. r:2 F#5:1 G5:1 r:2 Bb5:2. r:2 A5:1 Bb5:1 r:2',
  'D6:2. r:2 C#6:1 D6:1 r:2 Bb5:2. r:2 G5:4.',
  'C6:2. r:2 B5:1 C6:1 r:2 Eb6:2. r:2 G5:4.',
  'F#5:2. r:2 A5:2. r:2 C6:2. r:2 D6:4',
  'G5:2. r:2 F#5:1 G5:1 r:2 Bb5:2. r:2 A5:1 Bb5:1 r:2',
  'Eb6:2. r:2 D6:1 Eb6:1 r:2 G6:2. r:2 Bb5:4.',
  'C6:2. Eb6:2. G5:2. C6:2. A5:2. F#5:2. D5:4.',
  'G5:2! r:2 D5:2. r:2 G4:4! r:4',
];
// 名のり（大ダコの 曲の C も この 3小節）
export const POCKET_NAME = ['F5:3! F5:1 Bb5:4 D6:8', 'Eb6:4 D6:2 C6:2 Bb5:8', 'F5:3 F5:1 Bb5:4 F6:8'];
const POCKET_B = [
  ...POCKET_NAME, 'F6:4 Eb6:2 D6:2 C6:8',
  'Bb5:3 Bb5:1 D6:4 F6:8', 'G6:4 F6:2 Eb6:2 Bb5:8', 'C6:4 E6:4 G6:4 E6:4', 'F6:8! r:4 C6:4',
];
const POCKET_A2 = [...POCKET_A.slice(0, 7), 'G5:2! r:2 Bb5:2. r:2 D6:4! r:4'];
// ずっこけ: さいごの 小節は レから 半音ずつ 12こ 落ちて ドテッ
export const POCKET_FALL = 'D6:1 C#6:1 C6:1 B5:1 Bb5:1 A5:1 G#5:1 G5:1 F#5:1 F5:1 E5:1 Eb5:1 D5:2! r:2';
const POCKET_C = [
  'D6:2 C#6:2 D6:2 r:2 Bb5:2 A5:2 Bb5:2 r:2', 'G5:2 F#5:2 G5:2 r:2 Bb5:4. r:4',
  'Eb6:2 D6:2 Eb6:2 r:2 G6:2 F#6:2 G6:2 r:2', 'F#6:2 F6:2 E6:2 Eb6:2 D6:2 C#6:2 C6:2 B5:2',
  'C6:2 Bb5:2 G5:2 Eb5:2 C6:2 Bb5:2 G5:2 Eb5:2', 'D6:2 Bb5:2 G5:2 D5:2 G5:4 r:4',
  'A5:2 Bb5:2 A5:2 G#5:2 A5:2 r:2 F#5:2 r:2', POCKET_FALL,
];
const SNEAK = '1:2. r:2 5:2. r:2 1:2. r:2 5:2. r:2';
const SNEAK_DR = 'k:2 r:2 R:2? r:2 k:2 r:2 R:2? r:2';

const c12Pocket = {
  bpm: 140, bar: 16, reverb: 0.2, fill: 0, night: {},
  parts: [
    { i: 'lead', w: 'pulse', v: 0.13, role: 'lead' },
    { i: 'bass', v: 0.24, role: 'bass' },
    // こそこそ（マリンバの うら拍）
    { i: 'marimba', v: 0.068, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 名のりの 合いの手・ドテッ
    { i: 'brass', v: 0.063, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { drums: true, v: 0.46, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 D5:2. r:2 D5:2. r:2',
      bassLine(PK.intro, SNEAK, { lo: 36, ...F }),
      comp(PK.intro, 'r:2 l:2. r:4 r:2 l:2. r:4', { center: 62, ...F }),
      `${rest(1)} ${comp(PK.intro.slice(1), 'r:12 x:2. x:2.', { center: 65, ...S })}`,
      drums(2, SNEAK_DR, { last: 'k:2 r:2 R:2? r:2 s:2 s:2 s:1 s:1 s:1 s:1' }),
    ],
    A: [
      bars(POCKET_A),
      bassLine(PK.A, SNEAK, { lo: 36, ...F }),
      comp(PK.A, 'r:2 l:2. r:4 r:2 l:2. r:4', { center: 62, ...F }),
      comp(PK.A, ['r:16', 'r:16', 'r:16', 'r:12 x:2. x:2.'], { center: 65, ...F }),
      drums(8, SNEAK_DR, { last: 'k:2! r:2 s:2 r:2 k:2! r:2 s:2 s:2' }),
    ],
    // 名のり（えらそうに）
    B: [
      bars(POCKET_B),
      bassLine(PK.B, '1:4! 1:4 5:4 1:4', { lo: 36, ...F }),
      comp(PK.B, 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', { center: 64, ...F }),
      comp(PK.B, 'x:3! x:1 r:4 x:8', { center: 65, ...F }),
      drums(8, 'k:4! s:4 k:2 k:2 s:4', { first: 'c:4! s:4 k:2 k:2 s:4', last: FILL }),
    ],
    A2: [
      bars(POCKET_A2),
      bassLine(PK.A2, SNEAK, { lo: 36, ...F }),
      comp(PK.A2, 'r:2 l:2. r:2 l:2. r:2 l:2. r:2 l:2.', { center: 62, ...F }),
      comp(PK.A2, ['r:16', 'r:12 x:2. x:2.'], { center: 65, ...F }),
      drums(8, 'k:2 h:2? R:2? h:2? k:2 h:2? R:2? h:2?', { last: 'k:2! r:2 s:2 r:2 k:2! r:2 s:2 s:2' }),
    ],
    // ずっこけ
    C: [
      bars(POCKET_C),
      bassLine(PK.C, '1:2 r:2 8:2 r:2 1:2 r:2 5:2 r:2', { lo: 36, ...F }),
      comp(PK.C, 'r:2 h:2. r:2 h:2. r:2 h:2. r:2 h:2.', { center: 67, ...F }),
      `${rest(7)} ${comp(PK.C.slice(7), 'r:12 x:2! r:2', { center: 62, ...S })}`,
      drums(8, 'k:2 h:2 s:2 h:2 k:2 h:2 s:2 h:2', { last: 'th:1 th:1 t:1 t:1 tl:1 tl:1 t:1 t:1 tl:1 tl:1 tl:1 tl:1 k:2! s:2!' }),
    ],
  },
  form: ['intro', 'A', 'B', 'A2', 'C'],
  loopFrom: 1,
  // ピンチ: 主音（ソ）と 半音上の ラb
  pinch: { n: 'G6:2 Ab6:2 G6:2 D6:2 G6:2 Ab6:2 G6:2 Bb6:2', i: 'chip_arp', v: 0.035 },
};

// ═════════════ c12_boss: 進水式の大騒ぎ（ニ短調 160）═════════════
// 進水式の まっ最中に 大ダコが 来る。はげしい・でも 家族で 楽しめる。
//   はじく 音の 足（和音の 4つの 音を 0 1 2 1 で くり返す ＝ うねうね）。A → B（足が あばれる。高く）→ A2 →
//   C（2人組の 名のり〈POCKET_NAME〉を ブラスで。4小節めで 大ダコが さえぎる）
const BS = {
  intro: ['Dm', 'A'],
  A: ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'Bb A', 'Dm'],
  B: ['Bb', 'C', 'Am', 'Dm', 'Gm', 'C', 'A', 'A'],
  A2: ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'Bb A', 'Dm'],
  C: ['Bb', 'Eb', 'Bb', 'A', 'Dm', 'Bb', 'Gm', 'A'],
};
const BOSS_A = [
  'D5:4! F5:4 A5:6 G5:2', 'F5:4 E5:2 D5:2 A4:8', 'Bb4:4 D5:4 F5:6 G5:2', 'A5:8! C#6:4 E6:4',
  'D6:4! C6:2 A5:2 F5:8', 'G5:4 Bb5:4 D6:6 C6:2', 'Bb5:4 A5:2 G5:2 A5:4 C#6:4', 'D6:8! r:4 A5:4',
];
const BOSS_B = [
  'D6:2 D6:2 F6:4 D6:2 Bb5:2 F5:4', 'E6:2 E6:2 G6:4 E6:2 C6:2 G5:4', 'A5:4 C6:4 E6:6 D6:2', 'F6:4 E6:2 D6:2 A5:8',
  'G5:2 Bb5:2 D6:2 F6:2 G6:4 D6:4', 'E6:4 C6:4 G5:4 C6:4', 'C#6:4 E6:4 A6:6 G6:2', 'E6:4 C#6:4 A5:8',
];
const BOSS_A2 = [...BOSS_A.slice(0, 6), 'D6:4 C6:2 Bb5:2 C#6:4 E6:4', 'D6:8! A5:4 F5:4'];
const BOSS_C = [
  ...POCKET_NAME, 'E6:4 C#6:4 A5:8',
  'D6:4 A5:4 F5:4 D5:4', 'F5:4 Bb5:4 D6:8', 'D6:4 Bb5:4 G5:4 Bb5:4', 'A5:4 C#6:4 E6:4 C#6:4',
];
// 大ダコの 足（4つの 音を くり返す）
export const LEGS = '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2';
const RUN = '1:2! 1:2 8:2 1:2 1:2 8:2 1:2 5:2';
const BOSS_DR = 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2';

const c12Boss = {
  bpm: 160, bar: 16, reverb: 0.2, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.075, role: 'lead' },
    { i: 'bass', v: 0.17, role: 'bass' },
    { i: 'strings', v: 0.032, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 大ダコの 足
    { i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 深い 海（低い オルガン）
    { i: 'organ', v: 0.022, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.34, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 A4:4 C#5:4',
      bassLine(BS.intro, RUN, { lo: 38, ...F }),
      pad(BS.intro, { center: 62, mods: '?', ...S }),
      arp(BS.intro, LEGS, { center: 62, ...S }),
      pad(BS.intro, { center: 55, mods: '?', ...S }),
      drums(2, 'k:2! r:2 k:2 r:2 k:2! r:2 k:2 r:2', { last: 'k:2! r:2 s:2 s:2 tl:2 tl:2 t:2 th:2' }),
    ],
    A: [
      bars(BOSS_A),
      bassLine(BS.A, RUN, { lo: 38, ...F }),
      pad(BS.A, { center: 62, mods: '?', ...F }),
      arp(BS.A, LEGS, { center: 62, ...S }),
      pad(BS.A, { center: 55, mods: '?', ...F }),
      drums(8, BOSS_DR, { first: 'c:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', last: FILL }),
    ],
    // 足が あばれる
    B: [
      bars(BOSS_B),
      bassLine(BS.B, '1:2! 8:2 1:2 8:2 1:2 8:2 5:2 8:2', { lo: 38, ...F }),
      pad(BS.B, { center: 65, mods: '?', ...S }),
      arp(BS.B, '0:1 1:1 2:1 1:1 0:2 1:2 2:2 1:2 3:2 2:2', { center: 64, ...S }),
      pad(BS.B, { center: 55, mods: '?', ...S }),
      drums(8, 'k:2! k:2 s:2 k:2 k:2 h:2 s:2 s:1 s:1', { last: 'k:2! r:2 s:2 r:2 t:1 t:1 t:1 t:1 tl:1 tl:1 tl:1 tl:1' }),
    ],
    A2: [
      bars(BOSS_A2),
      bassLine(BS.A2, RUN, { lo: 38, ...F }),
      pad(BS.A2, { center: 64, mods: '?', ...F }),
      arp(BS.A2, LEGS, { center: 64, ...S }),
      pad(BS.A2, { center: 55, mods: '?', ...F }),
      drums(8, BOSS_DR, { first: 'c:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', last: FILL }),
    ],
    // 2人組の 名のり → 大ダコが さえぎる
    C: [
      bars(BOSS_C),
      bassLine(BS.C, ['1:4! 1:4 5:4 1:4', '1:4! 1:4 5:4 1:4', '1:4! 1:4 5:4 1:4', RUN, RUN, RUN, RUN, RUN], { lo: 38, ...F }),
      pad(BS.C, { center: 62, mods: '?', ...F }),
      `${comp(BS.C.slice(0, 3), 'x:3! x:1 r:4 x:4 r:4', { center: 65, ...F })} ${arp(BS.C.slice(3), LEGS, { center: 62, ...S })}`,
      pad(BS.C, { center: 55, mods: '?', ...F }),
      drums(8, BOSS_DR, { first: 'c:4! s:4 k:2 k:2 s:4', last: FILL }),
    ],
  },
  form: ['intro', 'A', 'B', 'A2', 'C'],
  loopFrom: 1,
  // ピンチ: 主音（レ）と 半音上の ミb
  pinch: { n: 'D7:2 Eb7:2 D7:2 A6:2 D7:2 Eb7:2 D7:2 F7:2', i: 'chip_arp', v: 0.035 },
};

// ═════════════ c12_launch: 海の向こうへ（ト長調 120）═════════════
// 船は 守れた。海の 向こうへ 出る。第2幕で 海に 出る 時にも 使える（くり返す）。
//   A 海の 向こうの ふし（ソ・レ・ミ）で 始まる・はじく 音の 波 → B 広い 海（和音が ひろがる）→ A2（いちばん 上の ラ）
//   → C 水平線（しずかに 広く。たいこは 小さく・ベルの 対旋律）
const LN = {
  intro: ['G', 'D'],
  A: ['G', 'D', 'Em', 'C', 'G', 'Bm', 'C D', 'G'],
  B: ['C', 'G', 'Am', 'Em', 'C', 'D', 'Em', 'D'],
  A2: ['G', 'D', 'Em', 'C', 'G', 'Bm', 'C D', 'G'],
  C: ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'D'],
};
const LAUNCH_A = [
  'G5:4! D6:4 E6:8', 'D6:4 C6:2 B5:2 A5:8', 'B5:4 E6:4 G6:8', 'G6:4 E6:2 D6:2 C6:8',
  'B5:4! D6:4 G6:8', 'F#6:4 D6:2 B5:2 F#5:8', 'E6:4 C6:4 D6:4 F#6:4', 'G6:12! r:4',
];
const LAUNCH_B = [
  'E6:6 D6:2 C6:4 G5:4', 'B5:6 A5:2 G5:4 D5:4', 'C6:6 B5:2 A5:4 E5:4', 'G5:8 B5:8',
  'E6:6 D6:2 C6:4 E6:4', 'F#6:6 E6:2 D6:4 A5:4', 'G6:6 F#6:2 E6:4 B5:4', 'A5:8! D6:4 F#6:4',
];
const LAUNCH_A2 = [...LAUNCH_A.slice(0, 6), 'E6:4 G6:4 F#6:4 A6:4', 'G6:16!'];
const LAUNCH_C = [
  'B5:8 G5:4 E5:4', 'G5:8 E5:4 C5:4', 'D5:8 G5:4 B5:4', 'A5:12 r:4',
  'E6:8 B5:4 G5:4', 'C6:8 G5:4 E5:4', 'A5:8 C6:4 E6:4', 'D6:8 A5:4 F#5:4',
];
// 波（0 1 2 3 2 1 …）
export const WAVE = '0:2 1:2 2:2 3:2 2:2 1:2 0:2 1:2';
const LAUNCH_DR = 'k:4! h:2? h:2? s:4 h:2? h:2?';

const c12Launch = {
  bpm: 120, bar: 16, reverb: 0.3, fill: 0, night: {},
  parts: [
    { i: 'lead', w: 'pulse', v: 0.09, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'strings', v: 0.032, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 波
    { i: 'pluck', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 光る 海（ベル）
    { i: 'bell', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.3, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 D5:4 F#5:4',
      bassLine(LN.intro, '1:8 5:8', { lo: 38, ...S }),
      pad(LN.intro, { center: 62, mods: '?', ...S }),
      arp(LN.intro, WAVE, { center: 67, ...S }),
      arp(LN.intro, ['r:8 4:4? r:4', 'r:16'], { center: 79, ...S }),
      drums(2, 'k:4! r:12', { last: 'k:4! r:4 tl:2 tl:2 t:2 th:2' }),
    ],
    A: [
      bars(LAUNCH_A),
      bassLine(LN.A, '1:4! 1:2 5:2 8:4 5:4', { lo: 38, ...S }),
      pad(LN.A, { center: 62, mods: '?', ...S }),
      arp(LN.A, WAVE, { center: 67, ...S }),
      arp(LN.A, ['r:4 4:2? r:10', 'r:12 3:2? r:2'], { center: 79, ...S }),
      drums(8, LAUNCH_DR, { first: 'c:4! h:2? h:2? s:4 h:2? h:2?', last: FILL }),
    ],
    // 広い 海
    B: [
      bars(LAUNCH_B),
      bassLine(LN.B, '1:4! 5:4 8:4 5:4', { lo: 38, ...S }),
      pad(LN.B, { center: 64, mods: '?', ...S }),
      arp(LN.B, '0:2 1:2 2:2 3:2 4:2 3:2 2:2 1:2', { center: 67, ...S }),
      guide(LN.B, 'x:8 x:8', { center: 74, ...S }),
      drums(8, 'k:2! h:2? k:2 h:2? s:4 h:2? o:2?', { last: 'k:2! r:2 s:2 r:2 tl:2 tl:2 t:2 th:2' }),
    ],
    A2: [
      bars(LAUNCH_A2),
      bassLine(LN.A2, [...Array(7).fill('1:4! 1:2 5:2 8:4 5:4'), '1:16'], { lo: 38, ...S }),
      pad(LN.A2, { center: 64, mods: '?', ...S }),
      arp(LN.A2, WAVE, { center: 69, ...S }),
      guide(LN.A2, 'x:4 x:4 x:8', { center: 76, ...S }),
      drums(8, LAUNCH_DR, { first: 'c:4! h:2? h:2? s:4 h:2? h:2?', last: 'c:8! tl:2 tl:2 t:2 th:2' }),
    ],
    // 水平線（しずかに 広く）
    C: [
      bars(LAUNCH_C),
      bassLine(LN.C, '1:8 5:8', { lo: 38, ...S }),
      pad(LN.C, { center: 62, mods: '?', ...S }),
      arp(LN.C, '0:4 1:4 2:4 1:4', { center: 67, ...S }),
      guide(LN.C, 'r:4 x:4 r:4 x:4', { center: 81, ...S }),
      drums(8, 'k:4? r:4 sh:4? r:4', { last: 'k:4 r:4 tl:2 tl:2 t:2 th:2' }),
    ],
  },
  form: ['intro', 'A', 'B', 'A2', 'C'],
  loopFrom: 1,
};

// ═════════════ battle4: 戦い・その4（イ短調 → サビ C は ハ長調 168）═════════════
// 第4部の ふつうの 戦い（第1部 battle ホ短調 164・第2部 battle2 ト短調 170・第3部 battle3 ロ短調 166 と ちがう 調）。
//   client/audio-scene.js の battleBgm が 第4部の マップ（c12〜c14）で 自動で 使う（PART4_BATTLE）。
//   A → A2 → B（シンコペーションで せまる）→ C（サビ。ハ長調で 海の 向こうの ふし〈ド・ソ・ラ〉＝ 第4部の 顔）
const B4 = {
  intro: ['Am', 'E'],
  A: ['Am', 'Am', 'F', 'G', 'Am', 'Dm', 'F G', 'E'],
  A2: ['Am', 'Am', 'F', 'G', 'Am', 'Dm', 'F G', 'E'],
  B: ['Dm', 'Am', 'Dm', 'E', 'F', 'C', 'Dm', 'E'],
  C: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'E'],
};
const B4_A = [
  'A5:4! C6:2 E6:2 A6:4 G6:2 E6:2', 'C6:4 B5:2 A5:2 E5:8', 'F5:4! A5:2 C6:2 F6:4 E6:2 C6:2', 'D6:4 B5:2 G5:2 D6:8',
  'E6:4! D6:2 C6:2 A5:4 C6:4', 'D6:4 F6:4 A6:6 G6:2', 'F6:4 E6:2 C6:2 D6:4 B5:4', 'G#5:8! B5:4 E6:4',
];
const B4_A2 = [...B4_A.slice(0, 6), 'A6:4 G6:2 F6:2 G6:4 D6:4', 'E6:8! r:4 B5:4'];
const B4_B = [
  'D6:2 D6:2 r:2 F6:2 A6:4 F6:4', 'E6:2 E6:2 r:2 C6:2 A5:8', 'F6:2 F6:2 r:2 A6:2 D6:4 F6:4', 'E6:4 B5:4 G#5:4 B5:4',
  'C6:2 C6:2 r:2 F6:2 A6:4 F6:4', 'G6:4 E6:2 C6:2 G5:8', 'A5:4 D6:4 F6:4 A6:4', 'G#6:8! E6:4 B5:4',
];
const B4_C = [
  'C6:4! G6:4 A6:8', 'G6:4 F6:2 E6:2 D6:8', 'E6:4 A6:4 C6:8', 'A5:4 C6:4 F6:8',
  'C6:4! G6:4 A6:8', 'G6:4 B5:4 D6:8', 'C6:4 F6:4 A6:8', 'G#6:4 E6:4 B5:8',
];
const B4_RUN = '1:2! 1:2 8:2 1:2 1:2 8:2 5:2 8:2';
const B4_DR = 'k:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2';

const battle4 = {
  bpm: 168, bar: 16, reverb: 0.18, fill: 0, night: {},
  parts: [
    { i: 'lead', w: 'pulse', v: 0.09, role: 'lead' },
    { i: 'bass', v: 0.18, role: 'bass' },
    { i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 波の 8分（はじく 音）
    { i: 'pluck', v: 0.038, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 合いの手（ブラス）
    { i: 'brass', v: 0.032, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.34, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:8 E5:4 G#5:4',
      bassLine(B4.intro, B4_RUN, { lo: 36, ...S }),
      pad(B4.intro, { center: 62, mods: '?', ...S }),
      arp(B4.intro, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 64, ...S }),
      comp(B4.intro, ['x:2! r:14', 'x:2! r:6 x:2 x:2 x:4'], { center: 64, ...S }),
      drums(2, 'k:2! r:2 k:2 r:2 k:2! r:2 k:2 r:2', { last: FILL }),
    ],
    A: [
      bars(B4_A),
      bassLine(B4.A, B4_RUN, { lo: 36, ...S }),
      pad(B4.A, { center: 62, mods: '?', ...S }),
      arp(B4.A, '0:2 1:2 2:2 1:2 0:2 1:2 2:2 3:2', { center: 64, ...S }),
      comp(B4.A, ['r:16', 'r:12 x:2. x:2.'], { center: 64, ...S }),
      drums(8, B4_DR, { first: 'c:2! h:2 s:2 h:2 k:2 k:2 s:2 h:2', last: FILL }),
    ],
    A2: [
      bars(B4_A2),
      bassLine(B4.A2, B4_RUN, { lo: 36, ...S }),
      pad(B4.A2, { center: 65, mods: '?', ...S }),
      arp(B4.A2, '0:2 2:2 1:2 3:2 2:2 4:2 3:2 1:2', { center: 64, ...S }),
      comp(B4.A2, 'x:2! r:6 x:2. r:6', { center: 64, ...S }),
      drums(8, B4_DR, { last: 'k:2! r:2 s:2 r:2 tl:2 tl:2 t:2 th:2' }),
    ],
    // シンコペーションで せまる
    B: [
      bars(B4_B),
      bassLine(B4.B, '1:2! 1:2 r:2 1:2 8:2 1:2 5:2 1:2', { lo: 36, ...S }),
      pad(B4.B, { center: 64, mods: '?', ...S }),
      arp(B4.B, '0:2 1:2 r:2 2:2 3:2 2:2 1:2 0:2', { center: 64, ...S }),
      comp(B4.B, 'x:2! x:2 r:2 x:2 r:8', { center: 64, ...S }),
      drums(8, 'k:2! r:2 s:2 k:2 r:2 k:2 s:2 r:2', { last: FILL }),
    ],
    // サビ（ハ長調・海の 向こうの ふし）
    C: [
      bars(B4_C),
      bassLine(B4.C, '1:2! 8:2 1:2 8:2 1:2 8:2 5:2 8:2', { lo: 36, ...S }),
      pad(B4.C, { center: 65, mods: '?', ...S }),
      arp(B4.C, '0:2 1:2 2:2 3:2 2:2 1:2 0:2 1:2', { center: 67, ...S }),
      comp(B4.C, 'x:4! r:4 x:4 r:4', { center: 62, ...S }),
      drums(8, 'k:2! h:2 s:2 h:2 k:2 h:2 s:2 o:2', { first: 'c:2! h:2 s:2 h:2 k:2 h:2 s:2 o:2', last: FILL }),
    ],
  },
  form: ['intro', 'A', 'A2', 'B', 'C'],
  loopFrom: 1,
  // ピンチ: 主音（ラ）と 半音上の シb
  pinch: { n: 'A6:2 Bb6:2 A6:2 E6:2 A6:2 Bb6:2 A6:2 C7:2', i: 'chip_arp', v: 0.035 },
};

for (const tr of [c12Title, c12Port, c12Ship, c12Pocket, c12Boss, c12Launch, battle4]) tr.ch = oldView(tr);

// テストが 見る ふし・和音
export const C12A_LINES = {
  titleA: TITLE_A, titleB: TITLE_B, titleA2: TITLE_A2, portA: PORT_A, portB: PORT_B, portC: PORT_C, portA2: PORT_A2,
  shipA: SHIP_A, shipB: SHIP_B, shipA2: SHIP_A2, pocketA: POCKET_A, pocketB: POCKET_B, pocketA2: POCKET_A2, pocketC: POCKET_C,
  bossA: BOSS_A, bossB: BOSS_B, bossA2: BOSS_A2, bossC: BOSS_C, launchA: LAUNCH_A, launchB: LAUNCH_B, launchA2: LAUNCH_A2, launchC: LAUNCH_C,
  battle4A: B4_A, battle4A2: B4_A2, battle4B: B4_B, battle4C: B4_C,
};
export const C12A_CHORDS = { title: TT, port: PT, ship: SH, pocket: PK, boss: BS, launch: LN, battle4: B4 };

// 曲の id は docs/plan-part4.md の「実装メモ（第1幕 F班 … 曲）」（かえない）。battle4 は audio-scene.js の PART4_BATTLE
export const C12A_TRACKS = {
  c12_title: c12Title,
  c12_port: c12Port,
  c12_ship_dungeon: c12Ship,
  c12_pocket: c12Pocket,
  c12_boss: c12Boss,
  c12_launch: c12Launch,
  battle4,
};
export const C12A_IDS = Object.keys(C12A_TRACKS);
