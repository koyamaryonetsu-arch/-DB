// 第4部 第3章 第2幕「五つめの国」の 曲（F班。audio.js が 前の 曲の 上に かぶせる。書き方は docs/plan-r77-audio.md の 2）
// 曲の せつめい（キー・形・はやさ・つなぐ 所）は docs/plan-part4.md の「実装メモ（第3章 第2幕 F班 … 曲と 音）」。
// 曲は すべて この ゲームの オリジナル（ほかの 作品の 曲を、ふしも 和音の ならびも まねて いない）。
//   この 幕の 曲は ぜんぶ「わけあう日の うた」（audio-c14a.js の SHARE。ト長調）の まわりに ある:
//     まつりで いちばん にぎやかに 鳴り → 夕方、楽器が 1つずつ いなくなり → 雲の 上の 大きな 人も 低く 口ずさみ → 夜、オルゴール 1つで もどって くる
//
// ・c14b_fair … まつり（ト長調 116。太鼓・笛・手びょうし。歌を 1行 集める たびに 楽器が 1つずつ ふえる〈強さ FAIR_LEVELS。audio-scene.js の fairIntensity〉）
// ・c14b_empty … 空の 荷車（同じ 歌の 夕方の 和音 84。荷車が 1台 来る たびに 楽器が 1つ いなくなる〈EMPTY_STEPS〉。さいごは レ5 の 1音だけ → 音が ない）
// ・c14b_stalk … 豆の木（ニ長調 → ホ長調 132。手で つかんで のぼる ふし。とちゅうで キーも 1つ のぼる。br は 下を 見る）
// ・c14b_house … 雲の上の 屋敷（ト短調 84。低い ブラスと 太鼓が 大またで ゆっくり 歩き、上で 小さな 足音の ふし。C は おくから 低い 鼻歌）
// ・c14b_giant … ドン・ガリガン戦（ハ短調 126。重い 足どり。C は 笛が 歌を 歌い、太鼓が 心ぞうの 音だけに なる。大皿を かばって いる 間〈plateGuard〉も C）
// ・c14b_vow … 約束の 夜（オルゴール 1つ。ホ短調 → 歌の サビ → ト長調で おわる ＝ 第1幕の 夜の 食卓〈c14_share〉と 同じ 調。だんだん おそく なって 止まり、また まかれる）
//
// メロディは 手で 書く。ベース・きざみ・和音・アルペジオは audio-c9a.js と 同じ 小さな 道具（C9A_TOOLS）で 作る
import { C9A_TOOLS } from './audio-c9a.js';
import { C14A_LINES, shift } from './audio-c14a.js';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };
// わけあう日の うた（ト長調。1番と サビ）
const SONG_A = C14A_LINES.shareA;
const SONG_B = C14A_LINES.shareB;

// ═════════════ c14b_fair: まつり（ト長調 116）═════════════
// 五十年前の わけあう日。太鼓・屋台・旗・長い 食卓に 人が ぎっしり。歌が ずっと 流れる。
//   intro（太鼓だけ → みんな）→ A（1番）→ B（サビ）→ M（太鼓と 笛の かけあい）→ A2（2番）→ B2（みんなで サビ）
export const FAIR_LEVELS = [0.2, 0.4, 0.6, 0.8, 1]; // 集めた 歌の 行の 数（0〜4）→ 強さ
export const FAIR_LAYERS = [
  { lines: 0, add: ['flute', 'bass', 'drums'] }, // 笛・低音・太鼓と 手びょうし
  { lines: 1, add: ['pluck'] }, // ＋ はじく 音（屋台の きざみ）
  { lines: 2, add: ['marimba'] }, // ＋ 木の 音（はずむ）
  { lines: 3, add: ['musicbox'] }, // ＋ きらきら（ちょうちん）
  { lines: 4, add: ['flute2'] }, // ＋ 2本めの 笛（上で 歌う）
];
const FA = {
  intro: ['G', 'G', 'C', 'D'],
  A: ['G', 'D', 'G', 'C', 'Em', 'D', 'C', 'D'],
  B: ['G', 'C', 'Am', 'D', 'G', 'Em', 'C D', 'G'],
  M: ['G', 'G', 'C', 'D', 'G', 'Em', 'C D', 'G'],
};
const FAIR_M = [
  'G5:2! B5:2 D6:2 B5:2 D6:4 r:4', 'B5:2 D6:2 B5:2 A5:2 G5:4 r:4', 'E6:2! G6:2 E6:2 D6:2 C6:4 r:4', 'D6:2 E6:2 D6:2 B5:2 A5:4 r:4',
  'G5:2! B5:2 D6:2 E6:2 D6:4 r:4', 'B5:2 D6:2 E6:2 D6:2 B5:4 r:4', 'C6:2! E6:2 G6:4 F#6:4 E6:2 D6:2', 'G6:4! D6:4 G5:4 r:4',
];
// 2本めの 笛（歌が のばす 所で こたえる）
const FAIR_ANSWER = [
  'r:16', 'r:8 F#5:2 A5:2 D6:4', 'r:16', 'r:8 G5:2 C6:2 E6:4',
  'r:16', 'r:8 A5:2 D6:2 F#6:4', 'r:16', 'r:4 A5:2 D6:2 F#6:4 A6:4',
];
// たいこの ならびを 太鼓と 手びょうし（p）の 2つの パートに 分ける（大きさを べつべつに きめる ため）
export const splitClaps = (line) => [line.replace(/\bp:/g, 'r:'), line.replace(/\b(?:k|R|tl|th|t|c|sh|s|h):/g, 'r:')];
// 太鼓（ドンド コド ／ ドン・カッカッカ。手びょうしは 2拍めと 4拍め）
const TAIKO = ['k:3! k:1 p:4 k:2 k:2 p:4', 'k:4! p:2 R:2 k:2 R:2 p:4'];
const TAIKO_BIG = ['k:3! k:1 p:2 tl:2 k:2 k:2 p:2 th:2', 'k:3! k:1 p:2 R:2 k:2 tl:2 p:2 p:2'];
const HOP2 = '0:2? 1:1? 2:1? 3:2? 2:2? 0:2? 1:1? 2:1? 3:2? 2:2?';
const TWINKLE2 = 'r:4 2:2? 3:2? r:4 4:2? 3:2?';

const fairSec = (prog, mel, { bassPat = '1:4! 5:4 1:4 5:4', comps = 'r:4 x:2. r:2 r:4 x:2. r:2', hop = HOP2, box = TWINKLE2, fl2, dr = TAIKO, first, last } = {}) => [
  bars(mel),
  bassLine(prog, bassPat, { lo: 38, ...S }),
  comp(prog, comps, { center: 64, ...S }),
  arp(prog, hop, { center: 71, ...S }),
  arp(prog, box, { center: 78, ...S }),
  fl2 || rest(prog.length),
  ...splitClaps(drums(prog.length, dr, { first, last })),
];

const c14bFair = {
  bpm: 116, bar: 16, reverb: 0.3, fill: 0, night: {},
  parts: [
    { i: 'flute', v: 0.13, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.125, role: 'bass', minIntensity: 0 },
    { i: 'pluck', v: 0.11, role: 'harmony', minIntensity: 0.35, pan: -0.25 },
    { i: 'marimba', v: 0.105, role: 'harmony', minIntensity: 0.55, pan: 0.25 },
    { i: 'musicbox', v: 0.11, role: 'harmony', minIntensity: 0.75, pan: 0 },
    { i: 'flute', v: 0.085, role: 'harmony', minIntensity: 0.95, pan: 0.15 },
    // 太鼓・手びょうし（別の パート。手びょうしは スマホでも 聞こえる ように 大きめ）
    { drums: true, v: 0.27, minIntensity: 0 },
    { drums: true, v: 0.75, minIntensity: 0 },
  ],
  sections: {
    intro: fairSec(FA.intro, ['r:16', 'r:16', 'r:16', 'r:8 D5:2 C5:2 B4:2 A4:2'], {
      bassPat: ['r:16', '1:4! 5:4 1:4 5:4'], comps: ['r:16', 'r:4 x:2. r:2 r:4 x:2. r:2'], hop: ['r:16', HOP2], box: 'r:16',
      dr: ['k:4! k:4 R:2 R:2 R:4', 'k:3! k:1 p:4 k:2 k:2 p:4'], last: 'k:2! k:2 tl:2 tl:2 t:2 t:2 th:2 p:2',
    }),
    A: fairSec(FA.A, SONG_A, { first: 'c:3! k:1 p:4 k:2 k:2 p:4', last: 'k:4! p:2 R:2 k:2 p:2 p:2 p:2' }),
    // サビ（低音が 走る・2本めの 笛が 上で のばす）
    B: fairSec(FA.B, SONG_B, {
      bassPat: [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:8! 5:8'], comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', fl2: guide(FA.B, 'r:8 x:8', { center: 80, ...S }),
      first: 'c:3! k:1 p:4 k:2 k:2 p:4', last: 'k:4! p:4 R:2 R:2 p:4',
    }),
    // 太鼓と 笛の かけあい（笛が 休む 4拍めに 太鼓と 手びょうしが こたえる）
    M: fairSec(FA.M, FAIR_M, {
      bassPat: '1:4! r:4 1:4 5:4', comps: 'r:12 x:2. x:2.', hop: 'r:8 0:2? 1:2? 2:2? 3:2?', box: 'r:12 4:2? 5:2?',
      dr: ['k:3! k:1 tl:2 k:2 k:4 p:2 p:2', 'k:3! k:1 tl:2 k:2 R:2 R:2 p:4'], last: 'k:4! p:4 k:2 tl:2 t:2 th:2',
    }),
    A2: fairSec(FA.A, SONG_A, { bassPat: '1:4! 8:4 5:4 8:4', fl2: bars(FAIR_ANSWER), dr: TAIKO_BIG, last: 'k:2! k:2 tl:2 tl:2 t:2 t:2 th:2 p:2' }),
    B2: fairSec(FA.B, SONG_B, {
      bassPat: [...Array(7).fill('1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2'), '1:4! 5:4 1:4 r:4'], comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', fl2: guide(FA.B, 'x:8 x:8', { center: 81, ...S }),
      dr: TAIKO_BIG, first: 'c:3! k:1 p:2 tl:2 k:2 k:2 p:2 th:2', last: 'k:4! p:4 R:2 R:2 R:2 p:2',
    }),
  },
  form: ['intro', 'A', 'B', 'M', 'A2', 'B2'],
  loopFrom: 1,
};

// ═════════════ c14b_empty: 空の 荷車（84）═════════════
// 夕方。同じ 歌なのに、和音が かげる（ホ短調の がわの 和音）。荷車が 1台 来る たびに、楽器が 1つ いなくなる。歌は 止まらずに つづく（次の 小節の 頭で ぬける）。
//   はじめ 笛・木の 音・はじく 音・低音・手びょうし → 1台め 手びょうしが 消える → 2台め 木の 音 → 3台め 低音 → 4台め はじく 音（笛だけ）
//   → さいご だん 1（笛も やめて、レ5 を 1回だけ のばす。谷の子の 声の 高さ → そのあと 音は ない）
const EM = {
  A: ['Em', 'Bm', 'Em', 'Am', 'Em', 'Bm', 'C', 'D'],
  B: ['Em', 'C', 'Am', 'D', 'Em', 'C', 'Am D', 'Em'],
  one: ['Em'],
};
export const LAST_NOTE = 'D5:12! r:4'; // さいごの 1音（ト長調の 5度 ＝ 言いかけて 終わる 音。会話の 文字の 音 blipFreq('オワン') と 同じ 高さ）
export const EMPTY_LEVELS = [1, 0.8, 0.6, 0.4, 0.2];
// 台本の 1行（A班へ）。[0] はじめ → [1]〜[4] 荷車が 1台ずつ 着いた 時 → [5]「…もう、ないや」（1音だけ のこって 消える）
export const EMPTY_STEPS = [
  ...EMPTY_LEVELS.map((level) => ['bgm', 'c14b_empty', { level }]),
  ['bgm', 'c14b_empty', { level: 0.2, phase: 1 }],
];
const emptySec = (prog, mel, { hop = 'r:4 1:2? 2:2? r:4 3:2? 2:2?', sway = '0:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2? 2:2?', bassPat = '1:8 5:8', dr = 'r:4 p:4? r:4 p:4?', last } = {}) => [
  bars(mel),
  bassLine(prog, bassPat, { lo: 38, ...S }),
  arp(prog, sway, { center: 62, ...S }),
  arp(prog, hop, { center: 71, ...S }),
  drums(prog.length, dr, { last }),
];
const c14bEmpty = {
  bpm: 84, bar: 16, reverb: 0.48, fill: 0, night: {},
  parts: [
    { i: 'flute', v: 0.13, role: 'lead', minIntensity: 0 },
    { i: 'bass', v: 0.15, role: 'bass', minIntensity: 0.55 },
    { i: 'pluck', v: 0.15, role: 'harmony', minIntensity: 0.35, pan: -0.2 },
    { i: 'marimba', v: 0.15, role: 'harmony', minIntensity: 0.75, pan: 0.2 },
    { drums: true, v: 0.8, minIntensity: 0.95 },
  ],
  sections: {
    A: emptySec(EM.A, SONG_A),
    B: emptySec(EM.B, SONG_B, { sway: '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?', last: 'r:4 p:4? r:8' }),
    one: [LAST_NOTE, ...Array(3).fill('r:16'), 'r:16'],
    hush: Array(5).fill('r:16'),
  },
  form: ['A', 'B'],
  loopFrom: 0,
  phases: [{ transpose: 0, tempo: 1 }, { transpose: 0, tempo: 1, form: ['one', 'hush'], loopFrom: 1 }],
};

// ═════════════ c14b_stalk: 豆の木（ニ長調 → ホ長調 132）═════════════
// 空まで のびた 豆の木を のぼる。右手、左手、右手…（4つ 上がって 1つ 下がる「つかむ ふし」）。わくわく。
//   intro → A（のぼる）→ B（空が 見える）→ C（葉っぱの かげで ひと休み）→ A2（1つ 高い キーで のぼる）→ br（下を 見て しまう。4小節）→ A
export const CLIMB_MOTIF = [0, 5, 4, 9, 7, 12];
const SK = {
  intro: ['D', 'A'],
  A: ['D', 'Bm', 'G', 'A', 'D', 'F#m', 'G A', 'D'],
  B: ['G', 'D', 'Em', 'A', 'G', 'Bm', 'Em A', 'D'],
  C: ['Bm', 'F#m', 'G', 'D', 'Bm', 'F#m', 'G', 'A'],
  A2: ['E', 'C#m', 'A', 'B', 'E', 'G#m', 'A B', 'E'],
  br: ['C', 'G', 'A', 'A'],
};
const STALK_A = [
  'D5:2! G5:2 F#5:2 B5:2 A5:4 D6:4', 'D6:4 C#6:2 B5:2 F#5:8', 'G5:2! C6:2 B5:2 E6:2 D6:4 G6:4', 'E6:6 C#6:2 A5:8',
  'D5:2! G5:2 F#5:2 B5:2 A5:4 D6:4', 'C#6:4 A5:4 C#6:8', 'B5:4 D6:4 E6:4 C#6:4', 'D6:12! r:4',
];
const STALK_B = [
  'B5:6! D6:2 G6:8', 'F#6:4 D6:4 A5:8', 'G5:4 B5:4 E6:6 F#6:2', 'E6:4 C#6:4 A5:8',
  'B5:6! D6:2 G6:6 A6:2', 'F#6:4 D6:4 B5:8', 'G6:4 E6:4 C#6:4 E6:4', 'D6:8! A5:4 r:4',
];
const STALK_C = [
  'F#5:6 B5:2 D6:8', 'C#6:6 A5:2 F#5:8', 'G5:6 B5:2 D6:8', 'A5:12 r:4',
  'F#5:6 B5:2 D6:6 E6:2', 'C#6:4 E6:4 A5:8', 'B5:4 D6:4 G6:4 F#6:4', 'E6:12 r:4',
];
const STALK_A2 = shift(STALK_A, 2);
// 下を 見て しまう
const STALK_BR = ['E6:2 D6:2 C6:2 G5:2 E5:8', 'D5:4 G5:4 B5:8', 'A5:4 E5:4 A5:8', 'C#6:4 E6:4 A5:4 r:4'];
// つるが のびる（下から 上へ 16分）
const VINE = '0:1? 1:1? 2:1? 3:1? 4:2? 3:2? 1:1? 2:1? 3:1? 4:1? 5:2? 4:2?';
const SK_DR = 'k:4! sh:2? sh:2? s:4 k:2 sh:2?';
const stalkSec = (prog, mel, { bassPat = '1:4! 8:4 5:4 8:4', vine = VINE, hop = 'r:4 1:2? 2:2? r:4 3:2? 2:2?', padM = '?', padC = 62, dr = SK_DR, first, last } = {}) => [
  bars(mel),
  bassLine(prog, bassPat, { lo: 38, ...S }),
  arp(prog, vine, { center: 66, ...S }),
  pad(prog, { center: padC, mods: padM, ...S }),
  arp(prog, hop, { center: 74, ...S }),
  drums(prog.length, dr, { first, last }),
];
const c14bStalk = {
  bpm: 132, bar: 16, reverb: 0.32, fill: 0, night: {},
  parts: [
    { i: 'lead', w: 'pulse', v: 0.27, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'pluck', v: 0.07, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'strings', v: 0.032, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'marimba', v: 0.09, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.25, minIntensity: 0 },
  ],
  sections: {
    intro: stalkSec(SK.intro, ['r:16', 'r:8 A4:2 B4:2 C#5:2 E5:2'], { bassPat: '1:8! 5:8', hop: 'r:16', dr: 'k:4! r:4 sh:2? sh:2? sh:4?', last: 'k:4! r:4 tl:2 t:2 th:2 s:2' }),
    A: stalkSec(SK.A, STALK_A, { first: 'c:4! sh:2? sh:2? s:4 k:2 sh:2?', last: 'k:4! s:4 k:2 s:2 t:2 th:2' }),
    // 空が 見える（弦が ひろがる）
    B: stalkSec(SK.B, STALK_B, { bassPat: '1:6! 5:2 8:4 5:4', padM: '', padC: 64, hop: '3:2? 2:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2?', dr: 'k:4! h:2 h:2 s:4 h:2 k:2', first: 'c:4! h:2 h:2 s:4 h:2 k:2', last: 'k:4! s:4 r:4 s:2 s:2' }),
    // 葉っぱの かげ
    C: stalkSec(SK.C, STALK_C, { bassPat: '1:8 5:8', vine: 'r:4 1:2? 2:2? 3:4? 2:4?', hop: 'r:8 3:4? 2:4?', dr: 'k:4? sh:4? R:4? sh:4?', last: 'k:4 tl:2 tl:2 t:2 t:2 th:2 s:2' }),
    A2: stalkSec(SK.A2, STALK_A2, { bassPat: '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', dr: 'k:4! h:2 h:2 s:4 k:2 h:2', first: 'c:4! h:2 h:2 s:4 k:2 h:2', last: 'k:4! s:4 k:2 s:2 s:2 s:2' }),
    // 下を 見て しまう（ひゅう…。つるは 上から 下へ）
    br: stalkSec(SK.br, STALK_BR, { bassPat: '1:16', vine: '5:2? 4:2? 3:2? 2:2? 4:2? 3:2? 2:2? 1:2?', hop: 'r:16', padM: '', dr: 'k:4? r:12', last: 'k:4 r:4 tl:2 t:2 th:2 s:2' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2', 'br'],
  loopFrom: 1,
};

// ═════════════ c14b_house: 雲の上の 屋敷（ト短調 84）═════════════
// いすも さじも 山の ように 大きい。低い ブラスと 太鼓が、ゆっくり 大またで 歩く（1小節に 2歩）。上で 小さな 足音の ふしが ちょこちょこ。
//   intro（2歩 ×2）→ A → B（見上げる。変ホ長調の がわ）→ C（4小節。おくから 低い 鼻歌 ＝ わけあう日の うたの はじめ。変ロ長調）→ A2
const HO = {
  intro: ['Gm', 'Gm'],
  A: ['Gm', 'Cm', 'D', 'Gm', 'Eb', 'Bb', 'Cm D', 'Gm'],
  B: ['Eb', 'Bb', 'Cm', 'Gm', 'Eb', 'F', 'Cm', 'D'],
  C: ['Bb', 'F', 'Bb', 'Cm'],
  A2: ['Gm', 'Cm', 'D', 'Gm', 'Eb', 'Bb', 'Cm D', 'Gm'],
};
const HOUSE_A = [
  'G5:4! Bb5:4 D6:4 Bb5:4', 'C6:4 Eb6:4 G5:8', 'F#5:4 A5:4 D6:4 C6:4', 'Bb5:12 r:4',
  'G5:4! Bb5:4 Eb6:4 D6:4', 'D6:4 F6:4 Bb5:8', 'C6:4 Eb6:4 D6:4 F#5:4', 'G5:12 r:4',
];
// 見上げる
const HOUSE_B = [
  'Bb5:8! Eb6:4 G6:4', 'F6:8 D6:8', 'Eb6:4 D6:4 C6:4 G5:4', 'Bb5:12 r:4',
  'Bb5:8! Eb6:4 G6:4', 'A6:8 F6:4 C6:4', 'Eb6:4 G6:4 F6:4 Eb6:4', 'D6:8 A5:4 F#5:4',
];
const HOUSE_C = ['r:16', 'r:12 F5:4', 'r:16', 'r:8 Eb5:4 G5:4'];
const HOUSE_A2 = [...HOUSE_A.slice(0, 7), 'G5:8 D5:4 r:4'];
// おくから 低い 鼻歌（わけあう日の うたの はじめの 4小節を 変ロ長調で 低く。9半音 下）
export const HUM = shift(SONG_A.slice(0, 4), -9, FLAT);
// 大またの 1歩（ドスン … ドスン …）
const HO_DR = 'tl:4! r:4 k:4 r:4';
const STRIDE = '1:5! r:3 5:5 r:3';
const houseSec = (prog, mel, { stride = STRIDE, brass, box, padM = '?', dr = HO_DR, last } = {}) => [
  bars(mel),
  bassLine(prog, stride, { lo: 36, ...F }),
  brass || bassLine(prog, stride, { lo: 48, ...F }),
  pad(prog, { center: 62, mods: padM, ...F }),
  arp(prog, box || ['r:8 2:2? 3:2? r:4', 'r:16'], { center: 80, ...F }),
  drums(prog.length, dr, { last }),
];
const c14bHouse = {
  bpm: 84, bar: 16, reverb: 0.5, fill: 0, night: {},
  parts: [
    // 小さな 足音の ふし
    { i: 'soft_lead', v: 0.12, role: 'lead' },
    { i: 'bass', v: 0.19, role: 'bass' },
    // 大またの 低い ブラス（スマホでも 聞こえる 倍音の 多い 音）
    { i: 'brass', v: 0.085, role: 'harmony', minIntensity: 0, pan: -0.12 },
    { i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 高い 天じょうの きらめき
    { i: 'musicbox', v: 0.08, role: 'harmony', minIntensity: 0, pan: -0.1 },
    { drums: true, v: 0.3, minIntensity: 0 },
  ],
  sections: {
    intro: houseSec(HO.intro, ['r:16', 'r:8 D5:4 F#5:4'], { box: 'r:16', last: 'tl:4! r:4 k:4 tl:2? tl:2?' }),
    A: houseSec(HO.A, HOUSE_A, { last: 'tl:4! r:4 k:4 R:2? R:2?' }),
    B: houseSec(HO.B, HOUSE_B, { stride: '1:5! r:3 8:5 r:3', padM: '', box: 'r:4 3:2? 4:2? r:4 5:2? 4:2?', dr: 'tl:4! sh:4? k:4 sh:4?', last: 'tl:4! r:4 k:4 tl:4' }),
    // おくから 低い 鼻歌（足音は 止まり、時計だけ）
    C: houseSec(HO.C, HOUSE_C, { stride: '1:16?', brass: bars(HUM), box: 'r:16', dr: 'R:2? r:6 R:2? r:6', last: 'R:2? r:6 tl:4 k:4' }),
    A2: houseSec(HO.A2, HOUSE_A2, { box: ['r:16', 'r:8 3:2? 2:2? r:4'], last: 'tl:4! r:4 k:4 r:4' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c14b_giant: ドン・ガリガン戦（ハ短調 126）═════════════
// 重い。1歩ごとに 床が ゆれる。でも どこか さびしい。
//   intro（足音）→ A（大またの ふし ド・ソ・ファ・ミb）→ B（なべと さじ）→ C（急に しずか。笛が 歌を 歌う。変ホ長調・心ぞうの 音だけ）→ D（また 立ち上がる）
//   大皿を かばって いる 間（戦いの pub `plateGuard`。だん 4〜7）は C だけを くり返す ＝「今は なぐらない」が 耳で 分かる
export const GIANT_MOTIF = [0, 7, 5, 3];
const GI = {
  intro: ['Cm', 'Cm'],
  A: ['Cm', 'G#', 'Fm', 'G', 'Cm', 'G#', 'Fm G', 'Cm'],
  B: ['Fm', 'Cm', 'Bb', 'Eb', 'Fm', 'Cm', 'G#', 'G'],
  C: ['Eb', 'Bb', 'Eb', 'G#', 'Eb', 'Cm', 'G# Bb', 'Eb'],
  D: ['G#', 'Bb', 'Cm', 'Cm', 'G#', 'Bb', 'G', 'G'],
  hold: ['Eb'],
};
const GIANT_A = [
  'C5:6! G5:2 F5:4 Eb5:4', 'C6:8 G#5:4 Eb5:4', 'F5:6! C6:2 Bb5:4 G#5:4', 'G5:8 B5:4 G5:4',
  'C5:6! G5:2 F5:4 Eb5:4', 'C6:8 Eb6:8', 'F6:4 C6:4 B5:4 D6:4', 'C6:12! r:4',
];
const GIANT_B = [
  'G#5:2! G#5:2 C6:4 F6:4 Eb6:4', 'Eb6:4 C6:4 G5:8', 'F5:2! F5:2 Bb5:4 D6:4 C6:4', 'Bb5:4 G5:4 Eb6:8',
  'G#5:2! G#5:2 C6:4 F6:4 G6:4', 'G6:4 Eb6:4 C6:8', 'Eb6:4 C6:4 G#5:4 C6:4', 'B5:4 D6:4 G5:8',
];
const GIANT_D = [
  'C6:4! Eb6:4 G#6:4 G6:4', 'F6:4 D6:4 Bb5:8', 'Eb6:4! G6:4 C6:4 Eb6:4', 'D6:4 C6:4 G5:8',
  'C6:4! Eb6:4 G#6:4 G6:4', 'F6:4 D6:4 F6:4 G#6:4', 'G6:6! F6:2 D6:4 B5:4', 'D6:4 B5:4 G5:4 r:4',
];
// しずかな 所の 歌（1番の はじめの 4小節 → サビの さいごの 4小節。変ホ長調 ＝ 8半音 上）
export const GIANT_SONG = shift([...SONG_A.slice(0, 4), ...SONG_B.slice(4)], 8, FLAT);
const GI_DR = 'k:4! h:2? h:2? s:4! k:2 tl:2';
const giantSec = (prog, mel, { bassPat = '1:4! 1:2 r:2 5:4 1:2 r:2', comps = 'x:2.! r:2 r:4 x:2. r:2 r:4', padM = '', fl, box, dr = GI_DR, first, last } = {}) => [
  bars(mel),
  bassLine(prog, bassPat, { lo: 36, ...F }),
  comps ? comp(prog, comps, { center: 60, ...F }) : rest(prog.length),
  pad(prog, { center: 58, mods: padM, ...F }),
  fl || rest(prog.length),
  drums(prog.length, dr, { first, last }),
];
const c14bGiant = {
  bpm: 126, bar: 16, reverb: 0.34, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.115, role: 'lead' },
    { i: 'bass', v: 0.17, role: 'bass' },
    { i: 'pluck', v: 0.07, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'strings', v: 0.034, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // しずかな 所の 笛
    { i: 'flute', v: 0.115, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.3, minIntensity: 0 },
  ],
  sections: {
    intro: giantSec(GI.intro, ['r:16', 'r:8 G5:4 B5:4'], { bassPat: '1:4! r:4 1:4! r:4', comps: null, padM: '?', dr: 'tl:4! r:4 k:4! r:4', last: 'tl:4! r:4 k:2! s:2 s:2 s:2' }),
    A: giantSec(GI.A, GIANT_A, { first: 'c:4! h:2? h:2? s:4! k:2 tl:2', last: 'k:4! s:4 tl:2 tl:2 t:2 th:2' }),
    // なべと さじ（ガン・ガン）
    B: giantSec(GI.B, GIANT_B, { bassPat: '1:2! 1:2 8:4 5:2 5:2 8:4', comps: 'x:2.! x:2. r:4 x:2.! x:2. r:4', dr: 'k:2! k:2 R:4 s:4! k:2 R:2', first: 'c:2! k:2 R:4 s:4! k:2 R:2', last: 'k:4! r:12' }),
    // しずかな 所（笛の 歌・心ぞうの 音）
    C: giantSec(GI.C, Array(8).fill('r:16'), { bassPat: '1:16?', comps: null, padM: '?', fl: bars(GIANT_SONG), dr: 'k:2? k:2? r:12', last: 'k:2? k:2? r:4 tl:2? tl:2 t:2 th:2' }),
    D: giantSec(GI.D, GIANT_D, { bassPat: '1:2! 8:2 1:2 8:2 5:2 8:2 1:2 8:2', comps: 'x:2.! r:2 x:2. r:2 x:2. r:2 x:2. r:2', dr: 'k:4! h:2 k:2 s:4! k:2 h:2', first: 'c:4! h:2 k:2 s:4! k:2 h:2', last: 'k:2! k:2 s:2 r:2 tl:2 tl:2 t:2 th:2' }),
    // かばう（1小節。足が 止まる）
    hold: ['r:16', bassLine(GI.hold, '1:16!', { lo: 36, ...F }), 'r:16', pad(GI.hold, { center: 58, ...F }), 'r:8 Bb5:4? D6:4?', 'c:4? r:12'],
  },
  form: ['intro', 'A', 'B', 'C', 'D'],
  loopFrom: 1,
  // 0〜3 ＝ HP の だん（重いので 少しだけ はやく）・4〜7 ＝ 大皿を かばって いる 間（しずかな 所だけ。キーも はやさも もとに）
  phases: [
    { transpose: 0, tempo: 1 }, { transpose: 1, tempo: 1.04 }, { transpose: 2, tempo: 1.07 }, { transpose: 2, tempo: 1.1 },
    ...Array.from({ length: 4 }, () => ({ transpose: 0, tempo: 0.92, form: ['hold', 'C'], loopFrom: 1 })),
  ],
  pinch: { n: 'C7:2 C#7:2 C7:2 G6:2 C7:2 C#7:2 C7:2 G6:2', i: 'chip_arp', v: 0.028 },
};

// ═════════════ c14b_vow: 約束の 夜（オルゴール 1つ。69 → 46）═════════════
// 五十年前の 夜。食卓に ひとり。砂時計の 砂が 落ちて いく。鳴るのは 小さな オルゴール 1つだけ。
//   A（ホ短調の 小さな ふし）→ B（歌の サビ。1オクターブ 上）→ end（サビの さいごの 4小節。ねじが ほどけて おそく なる → ト長調の ソで 止まる）→ wind（2小節の 休み。また まかれて はじめへ）
const VO = {
  A: ['Em', 'C', 'Am', 'D', 'Em', 'C', 'Am D', 'G'],
  B: ['G', 'C', 'Am', 'D'],
  end1: ['G', 'Em'],
  end2: ['C D', 'G'],
};
const VOW_A = [
  'B5:6 G5:2 E5:8', 'G5:6 E5:2 C5:8', 'A5:4 C6:4 E6:8', 'D6:8 A5:8',
  'B5:6 G5:2 E6:8', 'E6:4 D6:4 C6:8', 'C6:4 A5:4 F#5:4 A5:4', 'G5:4 B5:4 D6:8',
];
const VOW_SONG = shift(SONG_B, 12);
export const VOW_BPM = { A: 69, B: 69, end1: 60, end2: 46, wind: 69 };
const vowSec = (bpm, prog, mel, pat) => ({ bpm, ch: [bars(mel), arp(prog, pat, { center: 62, ...S })] });
const c14bVow = {
  bpm: 69, bar: 16, reverb: 0.5, night: {},
  parts: [
    { i: 'musicbox', v: 0.27, role: 'lead' },
    // 同じ オルゴールの 低い 歯
    { i: 'musicbox', v: 0.115, role: 'harmony', minIntensity: 0, pan: 0 },
  ],
  sections: {
    A: vowSec(VOW_BPM.A, VO.A, VOW_A, '0:4 1:4? 2:4? 1:4?'),
    B: vowSec(VOW_BPM.B, VO.B, VOW_SONG.slice(0, 4), '0:2 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 1:2?'),
    end1: vowSec(VOW_BPM.end1, VO.end1, VOW_SONG.slice(4, 6), '0:4 1:4? 2:4? 1:4?'),
    end2: vowSec(VOW_BPM.end2, VO.end2, [VOW_SONG[6], 'G5:16!'], ['0:4 1:4? 2:4? 1:4?', '0:4? 1:4? 2:8?']),
    wind: { bpm: VOW_BPM.wind, ch: ['r:32', 'r:32'] },
  },
  form: ['A', 'B', 'end1', 'end2', 'wind'],
  loopFrom: 0,
};

for (const tr of [c14bFair, c14bEmpty, c14bStalk, c14bHouse, c14bGiant, c14bVow]) tr.ch = oldView(tr);

// テストが 見る ふし・和音
export const C14B_LINES = {
  songA: SONG_A, songB: SONG_B, fairM: FAIR_M, fairAnswer: FAIR_ANSWER,
  stalkA: STALK_A, stalkB: STALK_B, stalkC: STALK_C, stalkA2: STALK_A2, stalkBr: STALK_BR,
  houseA: HOUSE_A, houseB: HOUSE_B, houseC: HOUSE_C, houseA2: HOUSE_A2,
  giantA: GIANT_A, giantB: GIANT_B, giantD: GIANT_D, vowA: VOW_A, vowSong: VOW_SONG,
};
// 曲の id は 第3章 第2幕の 約束の 名前（かえない）
export const C14B_TRACKS = {
  c14b_fair: c14bFair,
  c14b_empty: c14bEmpty,
  c14b_stalk: c14bStalk,
  c14b_house: c14bHouse,
  c14b_giant: c14bGiant,
  c14b_vow: c14bVow,
};
export const C14B_IDS = Object.keys(C14B_TRACKS);
