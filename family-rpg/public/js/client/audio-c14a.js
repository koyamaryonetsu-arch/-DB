// 第4部 第3章 第1幕「霧の向こう」の 曲（F班。audio.js が 前の 曲の 上に かぶせる。書き方は docs/plan-r77-audio.md の 2）
// 曲の せつめい（キー・形・はやさ・つなぐ 所）は docs/plan-part4.md の「実装メモ（第3章 第1幕 F班 … 曲）」。
// 曲は すべて この ゲームの オリジナル（ほかの 作品の 曲を、ふしも 和音の ならびも まねて いない）。
//   この 章の まんなかは「わけあう日の うた」（c14_share）。4つの 国の ふしが、そのまま 1つの 歌に つながる:
//     1番 … 水の ふし（ソ・ラ・シ・レ）→ 実りの ふし（ソ・シ・レ・ミ・レ）→ ともしびの ふし（ソ・レ・シ・上の ソ）→ 風の ふし（ド・レ・ミ・ソ・ミ）
//     サビ … ひとつの 約束の ふし（第2章 第4幕の UNITED_MOTIF: ソ・ラ・シ・レ・ミ・レ・上の ソ ＝ 1オクターブの 中だけ）
//   前の 所にも この 歌の かけらを おく:
//     村（c14_town）の B は「ひとつの 約束の ふし」の さいごの 1音が いつも ない ／ 題（c14_title）の おわりは サビの はじめ
//   前の 幕の「空っぽの ふし」（HOLLOW_MOTIF）は 谷の道の 遠くの ベルと、題の はじめ
//
// ・c14_valley … 谷の道（ニの ドリア 80。霧の 中。しずかで 少し ふしぎ。遠くの ベルが 空っぽの ふし）
// ・c14_town … 谷の 村（ハ長調 3/4 108。やさしい ワルツ。`seats` で ふしの 音が ぬける ＝ 席が 空いて いる。A2 は もっと ぬける）
// ・c14_store … 空っぽの大倉（イ短調 104・はねる。木の 床の きしみ・ぬき足 さし足。上の 階ほど 笛が 近づく: 0.4 ／ 0.7 ／ 1）
// ・c14_piper … 笛ふきの ボス戦（ニ短調 152。笛が 主役。行進 → 子守歌 → おどり → くるくる。HP が へると はやく なる だけで、キーは かえない
//     ＝ 前ぶれの 合図〈sfx-c14a.js。同じ ニ短調〉と にごらない）
// ・c14_share … わけあう日の うた（ト長調 92。歌・こたえる ふし。くり返す）
// ・c14_share_flute … 同じ 歌の 短い 形（笛だけ。くり返さない）
// ・c14_share_festa … 同じ 歌の にぎやかな 形（イ長調 126。手びょうし・ブラス。まんなかに おどりの 区切り。くり返す）
// ・c14_title … 第3章「わけあう日」・第1幕の 題の 画面（ホ短調 → ト長調 92 → 80。くり返さない）
//
// メロディは 手で 書く。ベース・きざみ・和音・アルペジオは audio-c9a.js と 同じ 小さな 道具（C9A_TOOLS）で 作る
import { C9A_TOOLS } from './audio-c9a.js';
import { SEA_MOTIF } from './audio-c12a.js';
import { LAND_MOTIFS, UNITED_MOTIF, HOLLOW_MOTIF } from './audio-c13d.js';

const { SHARP, FLAT, bassLine, comp, arp, guide, pad, drums, rest, bars, oldView } = C9A_TOOLS;
const F = { sp: FLAT };
const S = { sp: SHARP };
const W = { sp: SHARP, bar: 12 };

export { SEA_MOTIF, LAND_MOTIFS, UNITED_MOTIF, HOLLOW_MOTIF };

// ───────────── この 幕の 小さな 道具 ─────────────
const PCS = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
// ふしを n 半音 うつす（小節の リスト → 小節の リスト）
export function shift(list, n, sp = SHARP) {
  return list.map((b) => b.replace(/\b([A-G][#b]?)(\d):/g, (_, k, o) => {
    const m = PCS[k] + (Number(o) + 1) * 12 + n;
    return `${sp[m % 12]}${Math.floor(m / 12) - 1}:`;
  }));
}
const LEN_AT = /:(\d+)/; // 音の 長さ（'高さ:長さ'）
// 空いて いる 席: ぜんぶの 音が ある ふし full から、holes（小節の 番号 → ぬく 音の 番号。'all' は 小節 ぜんぶ）の 音を 休みに かえる
export function seats(full, holes) {
  return full.map((b, i) => {
    const h = holes[i + 1];
    if (!h) return b;
    return b.split(' ').map((t, k) => (h === 'all' || h.includes(k + 1) ? `r:${LEN_AT.exec(t)[1]}` : t)).join(' ');
  });
}

// ═════════════ c14_valley: 谷の道（ニの ドリア 80）═════════════
// 霧の 中の 細い 道。3歩 先が 見えない。しずかで 少し ふしぎ。こわくは ない。
//   intro → A（海の 向こうの ふし レ・ラ・シ が、霧の 中で ぼんやり）→ B（少し ひらける）
//   → C（霧が こい。4小節・メロディは とぎれて、遠くの ベルの「空っぽの ふし」だけ）→ A2
const VA = {
  intro: ['Dm', 'Am'],
  A: ['Dm', 'G', 'C', 'Am', 'Dm', 'G', 'F C', 'Dm'],
  B: ['G', 'Dm', 'F', 'C', 'G', 'Dm', 'Bb', 'Am'],
  C: ['Dm', 'G', 'Dm', 'C'],
  A2: ['Dm', 'G', 'C', 'Am', 'Dm', 'G', 'F C', 'Dm'],
};
const VALLEY_A = [
  'D5:4! A5:4 B5:8', 'B5:4 A5:4 G5:8', 'E5:4 G5:4 C6:6 B5:2', 'A5:12 r:4',
  'D5:4! A5:4 B5:4 D6:4', 'D6:6 B5:2 G5:8', 'A5:4 C6:4 G5:4 E5:4', 'D5:8 r:8',
];
// 少し ひらける
const VALLEY_B = [
  'B5:6 A5:2 G5:4 D5:4', 'F5:4 A5:4 D6:8', 'C6:6 A5:2 F5:4 A5:4', 'G5:12 r:4',
  'B5:4 D6:4 G6:6 F6:2', 'F6:4 D6:4 A5:8', 'D6:4 F6:4 D6:4 Bb5:4', 'C6:4 B5:4 A5:8',
];
// 霧が こい（とぎれる）
const VALLEY_C = ['r:16', 'r:8 B5:8', 'r:16', 'r:8 G5:4 E5:4'];
const VALLEY_A2 = [...VALLEY_A.slice(0, 7), 'D5:12 r:4'];
// 遠くの「空っぽの ふし」（レ・ラ・ラb・ソ。すべり 落ちた さいごの ソは 次の 小節の 頭）
export const VALLEY_FAR = ['r:4 D6:4? A6:4? G#6:4?', 'G6:8? r:8'];
const VALLEY_FAR_C = ['D6:4 A6:6 G#6:6?', 'G6:12? r:4', 'D6:4? A6:6? G#6:6?', 'G6:12? r:4'];
// 霧の しずく（オルゴール。ぽつん）
export const DROPS = ['r:6 2:2? r:8', 'r:12 4:4?'];

const c14Valley = {
  bpm: 80, bar: 16, reverb: 0.55, fill: 0, night: {},
  parts: [
    // 霧の 中の やわらかい 音
    { i: 'soft_lead', v: 0.12, role: 'lead' },
    { i: 'bass', v: 0.16, role: 'bass' },
    // 霧
    { i: 'pad', v: 0.05, role: 'harmony', minIntensity: 0, pan: 0.2 },
    // しずく
    { i: 'musicbox', v: 0.036, role: 'harmony', minIntensity: 0, pan: -0.3 },
    // 遠くの 空っぽの ふし
    { i: 'bell', v: 0.046, role: 'harmony', minIntensity: 0, pan: 0.15 },
    { drums: true, v: 0.16, minIntensity: 0 },
  ],
  sections: {
    intro: [
      'r:16 r:16',
      bassLine(VA.intro, '1:16', { lo: 38, ...F }),
      pad(VA.intro, { center: 60, mods: '?', ...F }),
      arp(VA.intro, DROPS, { center: 79, ...F }),
      'D6:4? A6:6? G#6:6? G6:12? r:4',
      drums(2, 'sh:4? r:12', { last: 'sh:4? r:4 sh:4? r:4' }),
    ],
    A: [
      bars(VALLEY_A),
      bassLine(VA.A, '1:16', { lo: 38, ...F }),
      pad(VA.A, { center: 60, mods: '?', ...F }),
      arp(VA.A, DROPS, { center: 79, ...F }),
      [rest(7), VALLEY_FAR[0]].join(' '),
      drums(8, 'k:4? r:4 sh:4? r:4', { last: 'k:4? r:4 sh:4? sh:4?' }),
    ],
    // 少し ひらける（ベースが ゆっくり 歩く。空っぽの ふしの さいごの ソ → しずか）
    B: [
      bars(VALLEY_B),
      bassLine(VA.B, '1:8 5:8', { lo: 38, ...F }),
      pad(VA.B, { center: 62, mods: '?', ...F }),
      arp(VA.B, ['r:4 1:2? 2:2? r:4 3:4?', 'r:8 3:4? 2:4?'], { center: 79, ...F }),
      [VALLEY_FAR[1], rest(7)].join(' '),
      drums(8, 'k:4? sh:4? R:4? sh:4?', { last: 'k:4? r:4 sh:4? r:4' }),
    ],
    // 霧が こい
    C: [
      bars(VALLEY_C),
      bassLine(VA.C, '1:16?', { lo: 38, ...F }),
      pad(VA.C, { center: 60, mods: '?', ...F }),
      rest(4),
      bars(VALLEY_FAR_C),
      drums(4, 'sh:4? r:12', { last: 'sh:4? r:4 sh:2? sh:2? sh:4?' }),
    ],
    A2: [
      bars(VALLEY_A2),
      bassLine(VA.A2, ['1:8 5:8', '1:16'], { lo: 38, ...F }),
      pad(VA.A2, { center: 62, mods: '?', ...F }),
      arp(VA.A2, [...DROPS].reverse(), { center: 79, ...F }),
      rest(8),
      drums(8, 'k:4? r:4 sh:4? r:4', { first: 'k:4? r:4 R:4? r:4', last: 'k:4? r:12' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c14_town: 谷の 村（ハ長調 3/4 108）═════════════
// 家は きれい。長い 食卓に お皿が 何百枚。なのに、だれも いない。やさしい ワルツ。
//   ふしは ぜんぶの 音が ある 形（TOWN_FULL_〜）を 先に 書き、`seats` で 音を ぬく ＝ 席が 空いて いる。伴奏は いつもどおり 待って いる
//   intro → A（4小節ごとの「こたえ」の 所が 空いて いる）→ B（ひとつの 約束の ふし。でも さいごの 上の ドが いつも ない）→ A2（もっと ぬける）
//   （のちの 幕で 席が うまったら、TOWN_FULL_〜 を そのまま 鳴らせば よい）
const TW = {
  intro: ['C', 'F', 'C', 'G'],
  A: ['C', 'Em', 'F', 'G', 'C', 'Am', 'Dm', 'G', 'C', 'Em', 'F', 'C', 'Dm', 'G', 'C', 'C'],
  B: ['C', 'Em', 'C', 'F', 'Am', 'Em', 'Dm', 'G', 'F', 'G', 'Em', 'Am', 'Dm', 'F', 'G', 'G'],
};
const TOWN_FULL_A = [
  'E5:8! G5:4', 'B5:8 G5:4', 'A5:4 C6:4 A5:4', 'G5:4 D5:4 G5:4',
  'E5:8! G5:4', 'C6:8 E6:4', 'D6:4 C6:4 A5:4', 'B5:4 A5:4 G5:4',
  'E5:8! G5:4', 'B5:8 G5:4', 'A5:4 C6:4 F6:4', 'E6:8 C6:4',
  'F5:4 A5:4 D6:4', 'B5:4 D6:4 G5:4', 'E5:4 G5:4 E5:4', 'C5:8 G5:4',
];
const TOWN_FULL_B = [
  'C5:4! D5:4 E5:4', 'G5:8 A5:4', 'G5:12', 'C6:12',
  'C5:4! D5:4 E5:4', 'G5:8 A5:4', 'A5:4 G5:4 F5:4', 'D5:8 G5:4',
  'A5:8! C6:4', 'B5:8 D6:4', 'G5:8 B5:4', 'C6:8 E6:4',
  'D6:4 C6:4 A5:4', 'A5:4 G5:4 F5:4', 'G5:8 B5:4', 'D6:8 G5:4',
];
// ぬける 席（小節 → 音の 番号）。A は 4小節ごとの こたえ、B は「ひとつの 約束」の さいごの 1音と おわり、A2 は フレーズの とちゅうも
export const TOWN_SEATS = {
  A: { 4: 'all', 8: [2, 3], 12: [2], 16: [2] },
  B: { 4: 'all', 8: [2], 12: [2], 16: 'all' },
  A2: { 2: [2], 4: 'all', 6: [1], 7: [3], 8: 'all', 10: [2], 11: [2], 12: 'all', 14: [2], 15: [2, 3], 16: [2] },
};
const TOWN_A = seats(TOWN_FULL_A, TOWN_SEATS.A);
const TOWN_B = seats(TOWN_FULL_B, TOWN_SEATS.B);
const TOWN_A2 = seats(TOWN_FULL_A, TOWN_SEATS.A2);
// ズン・チャッ・チャッ（はじく 音）と、1つ ぬけた 形
export const WALTZ = 'r:4 x:2.? r:2 x:2.? r:2';
export const WALTZ_GAP = 'r:4 x:2.? r:6';

const c14Town = {
  bpm: 108, bar: 12, reverb: 0.45, fill: 0, night: {},
  parts: [
    // 古い オルゴール（歯が ところどころ ない）
    { i: 'musicbox', v: 0.16, role: 'lead' },
    { i: 'bass', v: 0.16, role: 'bass' },
    { i: 'pluck', v: 0.046, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // だれかの 気配（空いた 席の あとに、そっと）
    { i: 'flute', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.15, minIntensity: 0 },
  ],
  sections: {
    intro: [
      rest(4, 12),
      bassLine(TW.intro, '1:12', { lo: 36, ...W }),
      comp(TW.intro, WALTZ, { center: 64, ...W }),
      pad(TW.intro, { center: 60, mods: '?', ...W }),
      rest(4, 12),
      drums(4, 'k:4? r:8', { last: 'k:4? sh:4? sh:4?' }),
    ],
    A: [
      bars(TOWN_A),
      bassLine(TW.A, '1:12', { lo: 36, ...W }),
      comp(TW.A, WALTZ, { center: 64, ...W }),
      pad(TW.A, { center: 60, mods: '?', ...W }),
      rest(16, 12),
      drums(16, 'k:4? sh:4? sh:4?'),
    ],
    // ひとつの 約束の ふし（さいごの 音が ない）。弦が ひろがる・ベースは 5度も
    B: [
      bars(TOWN_B),
      bassLine(TW.B, ['1:12', '1:8 5:4'], { lo: 36, ...W }),
      comp(TW.B, [WALTZ, WALTZ, WALTZ, WALTZ_GAP], { center: 64, ...W }),
      pad(TW.B, { center: 62, mods: '?', ...W }),
      [rest(8, 12), guide(TW.B.slice(8, 15), 'r:4 x:8?', { center: 74, ...W }), rest(1, 12)].join(' '),
      drums(16, ['k:4? sh:4? sh:4?', 'k:4? r:4 sh:4?'], { last: 'k:4? r:8' }),
    ],
    // もっと ぬける（伴奏も ところどころ 1つ ぬける・たいこは はじめの 足音だけ）
    A2: [
      bars(TOWN_A2),
      bassLine(TW.A, '1:12', { lo: 36, ...W }),
      comp(TW.A, [WALTZ_GAP, WALTZ, WALTZ_GAP, 'r:12'], { center: 64, ...W }),
      pad(TW.A, { center: 60, mods: '?', ...W }),
      rest(16, 12),
      drums(16, ['k:4? r:8', 'k:4? sh:4? r:4']),
    ],
  },
  form: ['intro', 'A', 'B', 'A2'],
  loopFrom: 1,
};

// ═════════════ c14_store: 空っぽの大倉（イ短調 104・はねる）═════════════
// からの 木箱と 古い 床板。ぬき足、さし足。床が ギシッ。上の 階から、笛の 音。
//   intro → A（しのび足。2歩 すすんで 止まる → 床が きしむ）→ B（木箱の かげから のぞく）→ C（いきを ひそめる。4小節・笛が よく 聞こえる）→ A2
//   笛（ボスの「おどり」の ふし）は 同じ 音を 2つの パートに 分けて、上の 階ほど 近く（大きく）聞こえる
const ST = {
  intro: ['Am', 'Am'],
  A: ['Am', 'Am', 'Dm', 'E', 'Am', 'F', 'Dm E', 'Am'],
  B: ['F', 'C', 'Dm', 'Am', 'F', 'C', 'Dm', 'E'],
  C: ['Am', 'G', 'Am', 'E'],
  A2: ['Am', 'Am', 'Dm', 'E', 'Am', 'F', 'Dm E', 'Am'],
};
const STORE_A = [
  'A5:2.! r:2 B5:2. r:2 C6:2. r:2 E6:2. D#6:2.', 'E6:2. r:10 C6:2. B5:2.', 'A5:2. r:2 D6:2. r:2 F6:2. r:2 E6:2. D6:2.', 'B5:2. r:6 G#5:2. r:2 B5:2. r:2',
  'A5:2.! r:2 B5:2. r:2 C6:2. r:2 E6:2. D#6:2.', 'C6:2. r:10 A5:2. C6:2.', 'D6:2. r:2 F6:2. r:2 E6:2. r:2 G#5:2. B5:2.', 'A5:2.! r:14',
];
// 木箱の かげから のぞく
const STORE_B = [
  'C6:4 A5:2. r:2 F6:2. r:2 E6:2. C6:2.', 'G5:2. r:2 C6:2. r:2 E6:4 r:4', 'D6:4 A5:2. r:2 F6:2. r:2 E6:2. D6:2.', 'C6:2. r:2 A5:2. r:2 E5:4 r:4',
  'A5:4 C6:2. r:2 F6:2. r:2 G6:2. F6:2.', 'E6:2. r:2 C6:2. r:2 G5:4 r:4', 'F5:2. r:2 A5:2. r:2 D6:2. r:2 F6:2. D6:2.', 'E6:2. r:2 D6:2. r:2 B5:2. r:2 G#5:2. r:2',
];
// いきを ひそめる（しのび足は 2回だけ）
const STORE_C = ['A5:2. r:14', 'r:16', 'A5:2. r:14', 'r:8 E5:2. r:2 G#5:2. r:2'];
const STORE_A2 = [...STORE_A.slice(0, 7), 'A5:2.! r:2 E5:2. r:2 A5:2. r:6'];
// 床板の きしみ（マリンバの 低い 半音。ギ・ギッ）
export const CREAK = 'r:8 D#4:1? E4:1? D#4:2? r:4';
// 遠くの 笛（ボスの おどりの ふしの はじめを イ短調で。DANCE_MOTIF と 同じ 形）
const STORE_PIPE_A = [...Array(5).fill('r:16'), 'r:16', 'r:16', 'A5:3 E5:3 C5:2 E5:3 A5:3 C6:2'];
const STORE_PIPE_C = ['A5:3 E5:3 C5:2 E5:3 A5:3 C6:2', 'B5:3 G5:3 D5:2 G5:3 B5:3 D6:2', 'C6:3 A5:3 E5:2 A5:3 C6:3 E6:2', 'D6:3 B5:3 G#5:2 B5:8'];
const STORE_PIPE_B = [...Array(3).fill('r:16'), 'r:8 A5:3 C6:3 E6:2', ...Array(3).fill('r:16'), 'r:8 B5:3 D6:3 E6:2'];
// 1階（0.4）… しのび足・低音・きしみ・とても 遠い 笛 ／ 2階（0.7）＋ 笛が 近づく ／ 3階（1）＋ 足音（たいこ）
export const STORE_LAYERS = [
  { floor: 1, intensity: 0.4, add: ['pluck', 'bass', 'marimba', 'far'] },
  { floor: 2, intensity: 0.7, add: ['near'] },
  { floor: 3, intensity: 1, add: ['drums'] },
];
const ST_DR = 'k:2? r:2 R:2? r:2 k:2? r:2 sh:2? sh:2?';

const storeSec = (prog, mel, { bassPat, creak, pipe, first, last, dr } = {}) => [
  bars(mel),
  bassLine(prog, bassPat || '1:3! r:1 5:2.? r:2 1:3 r:1 5:2.? r:2', { lo: 40, ...S }),
  creak || rest(prog.length),
  bars(pipe),
  bars(pipe),
  drums(prog.length, dr || ST_DR, { first, last }),
];

const c14Store = {
  bpm: 104, bar: 16, swing: 0.2, reverb: 0.4, fill: 0, night: {},
  parts: [
    // しのび足
    { i: 'pluck', v: 0.15, role: 'lead' },
    { i: 'bass', v: 0.21, role: 'bass' },
    // 床板の きしみ
    { i: 'marimba', v: 0.12, role: 'harmony', minIntensity: 0, pan: -0.3 },
    // とても 遠い 笛（1階から）・近づいた 笛（2階から。同じ 音）
    { i: 'flute', v: 0.045, role: 'harmony', minIntensity: 0, pan: 0.3, send: 2 },
    { i: 'flute', v: 0.05, role: 'harmony', minIntensity: 0.55, pan: 0.2 },
    { drums: true, v: 0.26, minIntensity: 0.95 },
  ],
  sections: {
    intro: storeSec(ST.intro, ['r:16', 'r:12 E5:2. G#5:2.'], { bassPat: ['1:4! r:4 1:4 5:2.? r:2', '1:4! 5:2.? r:2 1:4 5:2.? r:2'], creak: `${CREAK} ${CREAK}`, pipe: ['r:16', 'r:16'], last: 'k:2? r:2 R:2? r:2 R:2? r:2 R:1? R:1? R:2?' }),
    A: storeSec(ST.A, STORE_A, { creak: `r:16 ${CREAK} r:16 r:16 r:16 ${CREAK} r:16 r:16`, pipe: STORE_PIPE_A, last: 'k:2? r:6 R:2? r:6' }),
    B: storeSec(ST.B, STORE_B, {
      bassPat: '1:3! r:1 8:2.? r:2 5:3 r:1 8:2.? r:2', creak: arp(ST.B, ['r:12 0:2? 1:2?', 'r:4 1:2? r:2 r:8'], { center: 60, ...S }), pipe: STORE_PIPE_B,
      last: 'k:2? r:2 R:2? r:2 R:2? R:2? R:1? R:1? R:2?',
    }),
    // いきを ひそめる（ベースは のばす）
    C: storeSec(ST.C, STORE_C, { bassPat: '1:16?', creak: `r:16 ${CREAK} r:16 r:16`, pipe: STORE_PIPE_C, dr: 'k:2? r:14', last: 'k:2? r:6 R:2? r:2 R:2? R:2?' }),
    A2: storeSec(ST.A2, STORE_A2, { creak: `r:16 ${CREAK} r:16 r:16 ${CREAK} r:16 r:16 r:16`, pipe: Array(8).fill('r:16'), last: 'k:2? r:2 R:2? r:2 k:2? r:2 R:2? R:2?' }),
  },
  form: ['intro', 'A', 'B', 'C', 'A2'],
  loopFrom: 1,
};

// ═════════════ c14_piper: 笛ふきの ボス戦（ニ短調 152）═════════════
// 笛を ふくと、つい 足が 動く。3つの 曲が じゅんに 出る（合図の 音 sfx-c14a.js は それぞれの はじめの ふし）:
//   intro（笛が 口ぶえの ように 上る）→ A 行進（付点の タッカ タッタ。小だいこ）→ B 子守歌（ターラ ターラ。ゆりかご。たいこは 半分）
//   → C おどり（3・3・2。手びょうし）→ D くるくる（おどりが もっと はやく まわる）
const PI = {
  intro: ['Dm', 'A'],
  A: ['Dm', 'Dm', 'A', 'Dm', 'Gm', 'Dm', 'A', 'Dm'],
  B: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'A'],
  C: ['Dm', 'C', 'Dm', 'A', 'Dm', 'C', 'Bb A', 'Dm'],
  D: ['Gm', 'Dm', 'C', 'F', 'Gm', 'Dm', 'A', 'A'],
};
const PIPER_INTRO = ['r:8 D5:1 E5:1 F5:1 G5:1 A5:1 Bb5:1 C6:1 C#6:1', 'D6:4! C#6:2 D6:2 E6:4 A5:4'];
// 行進（レレ ファファ ラ レ）
const PIPER_A = [
  'D5:3! D5:1 F5:2 F5:2 A5:4 D6:4', 'A5:3 A5:1 F5:2 A5:2 D6:8', 'C#6:3! C#6:1 E6:2 C#6:2 A5:4 C#6:4', 'D6:4 A5:4 F5:8',
  'G5:3! G5:1 Bb5:2 Bb5:2 D6:4 G6:4', 'F6:3 F6:1 D6:2 F6:2 A5:8', 'E6:3! E6:1 C#6:2 A5:2 G5:4 E5:4', 'D5:4 F5:2 A5:2 D6:8',
];
// 子守歌（ラーファ ラーファ ソー）
const PIPER_B = [
  'A5:6! F5:2 A5:6 F5:2', 'G5:12 r:4', 'A5:6 F5:2 A5:6 D6:2', 'D6:6 C6:2 Bb5:8',
  'C6:6! A5:2 C6:6 A5:2', 'G5:6 E5:2 G5:8', 'Bb5:6 G5:2 D6:6 Bb5:2', 'A5:8 C#6:4 E6:4',
];
// おどり（レーラーファ ラーレーファ）
const PIPER_C = [
  'D6:3! A5:3 F5:2 A5:3 D6:3 F6:2', 'E6:3! C6:3 G5:2 C6:3 E6:3 G6:2', 'F6:3! D6:3 A5:2 D6:3 F6:3 A6:2', 'G6:3 E6:3 C#6:2 E6:8',
  'D6:3! A5:3 F5:2 A5:3 D6:3 F6:2', 'E6:3! C6:3 G5:2 C6:3 E6:3 G6:2', 'F6:3! D6:3 Bb5:2 E6:3 C#6:3 A5:2', 'D6:4! A5:2 C#6:2 D6:8',
];
// くるくる
const PIPER_D = [
  'G6:3! D6:3 Bb5:2 D6:2 G6:2 F6:2 D6:2', 'F6:3 D6:3 A5:2 D6:2 F6:2 E6:2 D6:2', 'E6:3! C6:3 G5:2 C6:2 E6:2 D6:2 C6:2', 'C6:4 A5:4 C6:2 F6:2 A6:4',
  'G6:3! D6:3 Bb5:2 D6:2 G6:2 A6:2 G6:2', 'A6:3 F6:3 D6:2 F6:2 A6:2 G6:2 F6:2', 'E6:2! F6:2 G6:2 F6:2 E6:2 C#6:2 A5:4', 'C#6:2 D6:2 E6:2 C#6:2 A5:4 A5:4',
];
// 3つの 曲の はじめの ふし（1つめの 音からの 半音の 数）と リズム（16分の 数）。合図の 音（sfx-c14a.js）と 大倉の 笛が 同じ 形
export const MARCH_MOTIF = [0, 0, 3, 3, 7, 12];
export const LULLABY_MOTIF = [0, -4, 0, -4, -2];
export const DANCE_MOTIF = [0, -5, -9, -5, 0, 3];
export const MARCH_RHYTHM = [3, 1, 2, 2, 4, 4];
export const LULLABY_RHYTHM = [6, 2, 6, 2, 12];
export const DANCE_RHYTHM = [3, 3, 2, 3, 3, 2];

const PIPER_PHASES = [
  { transpose: 0, tempo: 1 },
  { transpose: 0, tempo: 1.05 },
  { transpose: 0, tempo: 1.09 },
  { transpose: 0, tempo: 1.12 },
];

const c14Piper = {
  bpm: 152, bar: 16, reverb: 0.3, fill: 0, night: {},
  parts: [
    // 主役の 笛
    { i: 'flute', v: 0.13, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'pluck', v: 0.036, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 行進の あいづち・子守歌の ゆりかご
    { i: 'strings', v: 0.032, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // おどりの すず
    { i: 'marimba', v: 0.046, role: 'harmony', minIntensity: 0, pan: 0.1 },
    { drums: true, v: 0.26, minIntensity: 0 },
  ],
  sections: {
    intro: [
      bars(PIPER_INTRO),
      bassLine(PI.intro, ['1:16!', '1:4! 1:4 1:4 1:4'], { lo: 38, ...F }),
      comp(PI.intro, ['r:16', 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2'], { center: 64, ...F }),
      pad(PI.intro, { center: 60, mods: '?', ...F }),
      rest(2),
      'c:4! r:12 k:2! r:2 s:1 s:1 s:2 k:2 r:2 s:1 s:1 s:2',
    ],
    // 行進: 低音は 右・左、小だいこが タッタカ
    A: [
      bars(PIPER_A),
      bassLine(PI.A, '1:2.! r:2 5:2. r:2 1:2. r:2 5:2. r:2', { lo: 38, ...F }),
      comp(PI.A, 'r:4 x:2. r:2 r:4 x:2. r:2', { center: 64, ...F }),
      pad(PI.A, { center: 60, ...F }),
      rest(8),
      drums(8, 'k:4! s:2 s:1? s:1? k:4 s:2 s:2?', { first: 'c:4! s:2 s:1? s:1? k:4 s:2 s:2?', last: 'k:4! s:2 s:2? k:4 r:4' }),
    ],
    // 子守歌: たいこは 半分・ゆりかごの 8分
    B: [
      bars(PIPER_B),
      bassLine(PI.B, '1:8! 5:8', { lo: 38, ...F }),
      arp(PI.B, '0:2? 1:2? 2:2? 1:2? 0:2? 1:2? 2:2? 1:2?', { center: 64, ...F }),
      pad(PI.B, { center: 62, ...F }),
      arp(PI.B, 'r:8 3:4? 2:4?', { center: 72, ...F }),
      drums(8, 'k:4? r:4 R:4? r:4', { last: 'k:2 r:2 s:2? r:2 s:2 s:2 s:1 s:1 s:2' }),
    ],
    // おどり: 3・3・2 と 手びょうし
    C: [
      bars(PIPER_C),
      bassLine(PI.C, '1:3! 8:3 5:2 1:3 8:3 5:2', { lo: 38, ...F }),
      comp(PI.C, 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', { center: 64, ...F }),
      rest(8),
      arp(PI.C, 'r:2 0:1? 1:1? 2:2? r:2 r:2 0:1? 1:1? 2:2? 3:2?', { center: 74, ...F }),
      drums(8, 'k:3! h:3 p:2 k:3 h:3 p:2', { first: 'c:3! h:3 p:2 k:3 h:3 p:2', last: 'k:3! h:3 p:2 p:2 r:2 p:2 p:2' }),
    ],
    // くるくる: 手びょうしが ふえる・ベースが 走る
    D: [
      bars(PIPER_D),
      bassLine(PI.D, '1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2', { lo: 38, ...F }),
      comp(PI.D, 'x:2. r:2 r:2 x:2. r:2 x:2. r:2 x:2.', { center: 64, ...F }),
      pad(PI.D, { center: 62, mods: '?', ...F }),
      arp(PI.D, '0:2? 1:1? 2:1? 3:2? 2:2? 0:2? 1:1? 2:1? 3:2? 2:2?', { center: 74, ...F }),
      drums(8, 'k:2! h:2 p:2 h:2 k:2 k:2 p:2 h:2', { first: 'c:2! h:2 p:2 h:2 k:2 k:2 p:2 h:2', last: 'k:2! h:2 p:2 p:2 s:1 s:1 s:2 s:2 s:2' }),
    ],
  },
  form: ['intro', 'A', 'B', 'C', 'D'],
  loopFrom: 1,
  // HP が へると はやく なる だけ（キーは かえない ＝ 合図の 音と いつも 同じ ニ短調）
  phases: PIPER_PHASES,
  // ピンチ: 主音（レ）と 半音上の ミb
  pinch: { n: 'D7:2 Eb7:2 D7:2 A6:2 D7:2 Eb7:2 D7:2 A6:2', i: 'chip_arp', v: 0.028 },
};

// ═════════════ c14_share: わけあう日の うた（ト長調 92）═════════════
// 4つの 国の ふしが、そのまま 1つの 歌に なる。1オクターブ（ソ〜ソ）の 中だけ・となりの 音か 和音の 音だけ ＝ 口ずさめる。
//   1番（A）は 国を 1つずつ（2小節ずつ）、サビ（B）は「ひとつの 約束の ふし」を 2回 → さいごは 主音の ソに おりる
export const SHARE_CHORDS = {
  A: ['G', 'D', 'G', 'C', 'Em', 'D', 'C', 'D'],
  B: ['G', 'C', 'Am', 'D', 'G', 'Em', 'C D', 'G'],
};
const SHARE_A = [
  // 水（ソ・ラ・シ・レ）
  'G4:4! A4:4 B4:4 D5:4', 'D5:4 B4:4 A4:8',
  // 実り（ソ・シ・レ・ミ・レ）
  'G4:4! B4:4 D5:4 E5:2 D5:2', 'E5:4 D5:4 C5:8',
  // ともしび（ソ・レ・シ・上の ソ）
  'G4:4! D5:4 B4:4 G5:4', 'F#5:4 E5:4 D5:8',
  // 風（ド・レ・ミ・ソ・ミ）
  'C5:4! D5:4 E5:4 G5:2 E5:2', 'D5:4 A4:8 r:4',
];
const SHARE_B = [
  'G4:2! A4:2 B4:4 D5:4 E5:2 D5:2', 'G5:12 r:4', 'C5:4! E5:4 E5:4 D5:2 C5:2', 'D5:4 B4:4 A4:8',
  'G4:2! A4:2 B4:4 D5:4 E5:2 D5:2', 'G5:12 r:4', 'E5:2! E5:2 C5:4 D5:2 D5:2 B4:2 A4:2', 'G4:12! r:4',
];
// 歌詞（1音に 1つの かな）。line … どの ふしの 何小節めから（1から）・kana の 数 ＝ 音の 数（テストで たしかめる）
export const SHARE_LYRICS = [
  { part: 'A', bar: 1, land: 'water', text: '水をひとくち', kana: 'みずをひとくち' },
  { part: 'A', bar: 3, land: 'harvest', text: 'パンを半分こ', kana: 'ぱんをはんぶんこ' },
  { part: 'A', bar: 5, land: 'lamp', text: '明かりを一つ', kana: 'あかりをひとつ' },
  { part: 'A', bar: 7, land: 'wind', text: '風が運ぶよ', kana: 'かぜがはこぶよ' },
  { part: 'B', bar: 1, text: '手ぶらでおいで', kana: 'てぶらでおいで' },
  { part: 'B', bar: 3, text: 'お皿を並べて', kana: 'おさらをならべて' },
  { part: 'B', bar: 5, text: 'となりにおいで', kana: 'となりにおいで' },
  { part: 'B', bar: 7, text: '今日はわけあう日', kana: 'きょうはわけあうひ' },
];
// 歌の 合間に オルゴールが こたえる（A2。歌が のばして いる 2・4・6・8小節めに、次の 国の ふしを 先に）
const SHARE_ANSWER = [
  'r:16', 'r:8 A5:2? D6:2? F#6:4?', 'r:16', 'r:8 G5:2? C6:2? E6:4?',
  'r:16', 'r:8 D6:2? A5:2? F#6:4?', 'r:16', 'r:4 D5:2? E5:2? F#5:2? A5:2? D6:4?',
];
const SH_CH = {
  intro: ['G', 'D'],
  A: SHARE_CHORDS.A, B: SHARE_CHORDS.B,
};
const SH_DR = 'k:4? sh:2? sh:2? R:4? sh:2? sh:2?';
// ゆらす（はじく 音の 8分。下 → 上 → 下）
export const SWAY = '0:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2? 2:2?';

const shareSec = (prog, mel, { bassPat = '1:8! 5:8', sway = SWAY, padC = 62, padMods = '?', box, gd, dr = SH_DR, first, last } = {}) => [
  bars(mel),
  bassLine(prog, bassPat, { lo: 38, ...S }),
  arp(prog, sway, { center: 62, ...S }),
  gd ? guide(prog, gd, { center: 67, ...S }) : pad(prog, { center: padC, mods: padMods, ...S }),
  box || rest(prog.length),
  drums(prog.length, dr, { first, last }),
];

const c14Share = {
  bpm: 92, bar: 16, reverb: 0.4, fill: 0, night: {},
  parts: [
    // 歌（笛）
    { i: 'flute', v: 0.12, role: 'lead' },
    { i: 'bass', v: 0.14, role: 'bass' },
    { i: 'pluck', v: 0.036, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'strings', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'musicbox', v: 0.034, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.2, minIntensity: 0 },
  ],
  sections: {
    intro: shareSec(SH_CH.intro, ['r:16', 'r:16'], { bassPat: '1:16', dr: 'k:4? r:12', last: 'k:4? r:4 sh:2? sh:2? sh:4?' }),
    A: shareSec(SH_CH.A, SHARE_A, { last: 'k:4? r:4 R:2? sh:2? R:2? sh:2?' }),
    // サビ（弦が ひろがる・ベースが 歩く・オルゴールが 上る）
    B: shareSec(SH_CH.B, SHARE_B, {
      bassPat: [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:8! 5:8'], padMods: '', padC: 64, sway: '0:2? 1:2? 2:2? 3:2? 2:2? 1:2? 2:2? 3:2?',
      box: arp(SH_CH.B, ['r:16', 'r:4 2:2? 3:2? 4:4? r:4'], { center: 76, ...S }),
      dr: 'k:4! sh:2? sh:2? R:4 sh:2? k:2?', last: 'k:4! r:4 R:2? sh:2? R:2? sh:2?',
    }),
    // 2番（オルゴールが こたえる）
    A2: shareSec(SH_CH.A, SHARE_A, { sway: '0:4? 2:4? 1:4? 2:4?', padC: 64, box: bars(SHARE_ANSWER), dr: 'k:4? sh:4? R:4? sh:4?', last: 'k:4? r:4 tl:2? tl:2? t:2? th:2?' }),
    // みんなで サビ
    B2: shareSec(SH_CH.B, SHARE_B, {
      bassPat: [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:8! 5:4 r:4'], padMods: '', padC: 65, sway: '0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?',
      box: arp(SH_CH.B, 'r:4 2:2? 3:2? r:4 4:2? 3:2?', { center: 76, ...S }),
      dr: 'k:4! sh:2? sh:2? s:4? sh:2? k:2?', first: 'c:4? sh:2? sh:2? s:4? sh:2? k:2?', last: 'k:4! r:4 sh:4? r:4',
    }),
  },
  form: ['intro', 'A', 'B', 'A2', 'B2'],
  loopFrom: 1,
};

// ═════════════ c14_share_flute: わけあう日の うた（短い 形。笛だけ。くり返さない）═════════════
// 1番の 8小節 → サビの さいごの 4小節（だんだん おそく）。だれかが 笛を 1本 もって、1曲だけ ふく
const SHARE_FL_END = ['G4:2! A4:2 B4:4 D5:4 E5:2 D5:2', 'G5:12 r:4', 'E5:2! E5:2 C5:4 D5:2 D5:2 B4:2 A4:2', 'G4:16!'];
export const FLUTE_BPM = { A: 88, end: 76 };
const c14ShareFlute = {
  bpm: 88, bar: 16, once: true, reverb: 0.55, night: {},
  parts: [{ i: 'flute', v: 0.16, role: 'lead' }],
  sections: {
    A: { bpm: FLUTE_BPM.A, ch: [bars(SHARE_A)] },
    end: { bpm: FLUTE_BPM.end, ch: [bars(SHARE_FL_END)] },
  },
  form: ['A', 'end'],
};

// ═════════════ c14_share_festa: わけあう日の うた（にぎやかな 形。イ長調 126）═════════════
// みんなが 食卓を かこんで 歌う。手びょうし・ブラス・マリンバ。2つ 上の イ長調（歌は ラ〜ラ の 1オクターブ）。
//   intro（手びょうしだけ → みんな）→ A → B → D（おどり。4つの 国の ふしを 1小節ずつ）→ A2 → B2
const FE = {
  intro: ['A', 'A', 'D', 'E'],
  A: ['A', 'E', 'A', 'D', 'F#m', 'E', 'D', 'E'],
  B: ['A', 'D', 'Bm', 'E', 'A', 'F#m', 'D E', 'A'],
  D: ['A', 'D', 'E', 'A', 'F#m', 'D', 'Bm E', 'A'],
};
const FESTA_A = shift(SHARE_A, 2);
const FESTA_B = shift(SHARE_B, 2);
const FESTA_D = [
  // 水・実り・風・ともしび（1小節ずつ）→ みんなで
  'A4:2! B4:2 C#5:4 E5:8', 'D5:2! F#5:2 A5:4 B5:4 A5:4', 'E5:2! F#5:2 G#5:4 B5:4 G#5:4', 'A4:4! E5:4 C#5:4 A5:4',
  'C#6:4! A5:4 F#5:4 A5:4', 'B5:2 A5:2 F#5:4 D5:4 F#5:4', 'D6:4 B5:4 G#5:4 B5:4', 'A5:8! E5:4 r:4',
];
export const FESTA_LANDS = ['water', 'harvest', 'wind', 'lamp'];
const FE_CLAP = 'k:4! p:2 h:2 k:2 k:2 p:2 h:2';
const FE_HOP = '0:2? 1:1? 2:1? 3:2? 2:2? 0:2? 1:1? 2:1? 3:2? 2:2?';

const festaSec = (prog, mel, { bassPat = '1:4! 5:4 1:4 5:4', comps = 'r:4 x:2. r:2 r:4 x:2. r:2', hop = FE_HOP, fl, dr = FE_CLAP, first, last } = {}) => [
  bars(mel),
  bassLine(prog, bassPat, { lo: 38, ...S }),
  comp(prog, comps, { center: 64, ...S }),
  arp(prog, hop, { center: 72, ...S }),
  fl ? guide(prog, fl, { center: 80, ...S }) : rest(prog.length),
  drums(prog.length, dr, { first, last }),
];

const c14ShareFesta = {
  bpm: 126, bar: 16, reverb: 0.3, fill: 0, night: {},
  parts: [
    { i: 'brass', v: 0.095, role: 'lead' },
    { i: 'bass', v: 0.15, role: 'bass' },
    { i: 'pluck', v: 0.038, role: 'harmony', minIntensity: 0, pan: -0.25 },
    { i: 'marimba', v: 0.044, role: 'harmony', minIntensity: 0, pan: 0.25 },
    { i: 'flute', v: 0.04, role: 'harmony', minIntensity: 0, pan: 0.05 },
    { drums: true, v: 0.26, minIntensity: 0 },
  ],
  sections: {
    intro: festaSec(FE.intro, ['r:16', 'r:16', 'r:16', 'r:8 B4:4 G#4:4'], { bassPat: ['r:16', '1:4! 5:4 1:4 5:4', '1:4! 5:4 1:4 5:4', '1:4! 5:4 1:4 5:4'], comps: ['r:16', 'r:4 x:2. r:2 r:4 x:2. r:2'], hop: ['r:16', FE_HOP, FE_HOP, FE_HOP], first: 'k:4! p:4 k:4 p:4', last: 'k:4! p:2 h:2 s:2 s:2 s:1 s:1 s:2' }),
    A: festaSec(FE.A, FESTA_A, { first: 'c:4! p:2 h:2 k:2 k:2 p:2 h:2', last: 'k:4! p:2 h:2 k:2 p:2 p:2 p:2' }),
    B: festaSec(FE.B, FESTA_B, { bassPat: [...Array(7).fill('1:4! 5:4 8:4 5:4'), '1:8! 5:8'], comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', fl: 'r:8 x:8', first: 'c:4! p:2 h:2 k:2 k:2 p:2 h:2', last: 'k:4! p:4 s:2 s:2 tl:2 th:2' }),
    // おどり（4つの 国の ふし・手びょうしが ふえる）
    D: festaSec(FE.D, FESTA_D, { bassPat: '1:3! 8:3 5:2 1:3 8:3 5:2', comps: 'r:2 x:2. r:2 x:2. r:2 x:2. r:2 x:2.', dr: 'k:3! h:3 p:2 k:3 h:1 p:2 p:2', first: 'c:3! h:3 p:2 k:3 h:1 p:2 p:2', last: 'k:4! p:2 p:2 s:2 s:2 p:2 p:2' }),
    // しずかに 手びょうしだけで 歌う 2番 → もりあがる
    A2: festaSec(FE.A, FESTA_A, { bassPat: ['1:8 5:8', '1:8 5:8'], comps: 'r:16', hop: '0:4? 2:4? 1:4? 2:4?', dr: 'k:4 p:4 k:4 p:4', last: 'k:4! p:4 s:2 s:2 s:1 s:1 s:2' }),
    B2: festaSec(FE.B, FESTA_B, { bassPat: [...Array(7).fill('1:2! 8:2 5:2 8:2 1:2 8:2 5:2 8:2'), '1:4! 5:4 1:4 r:4'], comps: 'x:2. r:2 x:2. r:2 x:2. r:2 x:2. r:2', fl: 'x:8 x:8', dr: 'k:4! p:2 h:2 k:2 k:2 p:2 o:2', first: 'c:4! p:2 h:2 k:2 k:2 p:2 o:2', last: 'c:4! p:2 p:2 k:2 r:2 p:2 p:2' }),
  },
  form: ['intro', 'A', 'B', 'D', 'A2', 'B2'],
  loopFrom: 1,
};

// ═════════════ c14_title: 第3章・第1幕の 題（ホ短調 → ト長調 92 → 80。くり返さない）═════════════
//   intro（1小節。霧）→ A（4小節。空っぽの ふし ミ・シ・シb・ラ → 海の 向こうの ふし ソ・レ・ミ ＝ 霧が 晴れて いく）
//   → end（4小節。80 に おそく。わけあう日の うたの サビの はじめ → さいごは ソ と シンバル）
const TI = {
  intro: ['Em'],
  A: ['Em', 'C', 'G', 'D'],
  end: ['G', 'C', 'D', 'G'],
};
const TITLE_A = ['E5:4! B5:6 A#5:2 A5:4', 'G5:4 E5:4 G5:8', 'G5:4! D6:4 E6:8', 'D6:8 A5:4 F#5:4'];
const TITLE_END = ['G5:2! A5:2 B5:4 D6:4 E6:2 D6:2', 'G6:8! E6:4 C6:4', 'A5:4 D6:4 F#6:8', 'G6:12! r:4'];
export const TITLE_BPM = { intro: 92, A: 92, end: 80 };

const c14Title = {
  bpm: 92, bar: 16, once: true, reverb: 0.5, night: {},
  parts: [
    { i: 'flute', v: 0.11, role: 'lead' },
    { i: 'bass', v: 0.14, role: 'bass' },
    { i: 'strings', v: 0.036, role: 'harmony', minIntensity: 0, pan: -0.25 },
    // 霧の しずく → のぼる 光
    { i: 'musicbox', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0.25 },
    // 晴れて いく あたたかさ
    { i: 'brass', v: 0.03, role: 'harmony', minIntensity: 0, pan: 0 },
    { drums: true, v: 0.26, minIntensity: 0 },
  ],
  sections: {
    intro: { bpm: TITLE_BPM.intro, ch: [
      'r:16',
      bassLine(TI.intro, '1:16', { lo: 38, ...S }),
      pad(TI.intro, { center: 62, mods: '?', ...S }),
      arp(TI.intro, 'r:4 2:4? 3:4? 4:4?', { center: 76, ...S }),
      'r:16',
      'sh:4? r:4 sh:4? sh:4?',
    ] },
    A: { bpm: TITLE_BPM.A, ch: [
      bars(TITLE_A),
      bassLine(TI.A, ['1:16', '1:16', '1:8! 5:8', '1:8! 5:8'], { lo: 38, ...S }),
      pad(TI.A, { center: 62, mods: '?', ...S }),
      arp(TI.A, ['r:12 3:4?', 'r:12 4:4?', '0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?', '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:4?'], { center: 74, ...S }),
      ['r:16 r:16', guide(TI.A.slice(2), 'x:8 x:8', { center: 67, ...S })].join(' '),
      'k:4? r:12 k:4? r:12 k:4? r:4 sh:4? r:4 tl:2? tl:2? t:2? t:2? th:2 th:2 s:2 s:2',
    ] },
    end: { bpm: TITLE_BPM.end, ch: [
      bars(TITLE_END),
      bassLine(TI.end, ['1:8! 5:8', '1:8! 5:8', '1:8! 1:8', '1:16!'], { lo: 38, ...S }),
      pad(TI.end, { center: 64, ...S }),
      arp(TI.end, ['0:2? 1:2? 2:2? 3:2? 4:2? 3:2? 2:2? 1:2?', '0:2? 1:2? 2:2? 3:2? 0:2? 1:2? 2:2? 3:2?', '0:2? 1:2? 2:2? 3:2? 4:2? 5:2? 6:4?', 'r:16'], { center: 72, ...S }),
      guide(TI.end, ['x:16', 'x:8 x:8', 'x:8 x:8', 'x:16'], { center: 67, ...S }),
      'c:4? r:4 tl:4? r:4 k:4! r:4 tl:4? r:4 tl:2 tl:2 t:2 t:2 th:2 th:2 s:2 s:2 c:4! r:12',
    ] },
  },
  form: ['intro', 'A', 'end'],
};

for (const tr of [c14Valley, c14Town, c14Store, c14Piper, c14Share, c14ShareFlute, c14ShareFesta, c14Title]) tr.ch = oldView(tr);

// テストが 見る ふし・和音
export const C14A_LINES = {
  valleyA: VALLEY_A, valleyB: VALLEY_B, valleyC: VALLEY_C, valleyA2: VALLEY_A2, valleyFarC: VALLEY_FAR_C,
  townFullA: TOWN_FULL_A, townFullB: TOWN_FULL_B, townA: TOWN_A, townB: TOWN_B, townA2: TOWN_A2,
  storeA: STORE_A, storeB: STORE_B, storeC: STORE_C, storeA2: STORE_A2, storePipeA: STORE_PIPE_A, storePipeC: STORE_PIPE_C,
  piperIntro: PIPER_INTRO, piperA: PIPER_A, piperB: PIPER_B, piperC: PIPER_C, piperD: PIPER_D,
  shareA: SHARE_A, shareB: SHARE_B, shareFluteEnd: SHARE_FL_END, festaA: FESTA_A, festaB: FESTA_B, festaD: FESTA_D,
  titleA: TITLE_A, titleEnd: TITLE_END,
};
export const C14A_CHORDS = { valley: VA, town: TW, store: ST, piper: PI, share: SH_CH, festa: FE, title: TI };

// 曲の id は 第3章 第1幕の 約束の 名前（かえない）。c14_share_flute・c14_share_festa は うたの 短い 形と にぎやかな 形
export const C14A_TRACKS = {
  c14_title: c14Title,
  c14_valley: c14Valley,
  c14_town: c14Town,
  c14_store: c14Store,
  c14_piper: c14Piper,
  c14_share: c14Share,
  c14_share_flute: c14ShareFlute,
  c14_share_festa: c14ShareFesta,
};
export const C14A_IDS = Object.keys(C14A_TRACKS);
