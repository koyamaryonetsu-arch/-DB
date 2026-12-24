// 第153回: 太鼓の 言葉（第5部 第1章 第3幕）。ドンドコ族は 太鼓で 話す。合図を おぼえた 分だけ、せりふの 言葉が 読める ように なる
//   ・たたき方（D＝ドン 1つ・d＝ドコ 2つ）は 絵の 係の client/render/c15c-npc-art.js の C15C_SIG_BEAT と 同じ（テストで たしかめる）
//   ・せりふの 書き方: '{1こんにちは}、{3旅の人}！' … 数字は どの 合図で 読める ように なるか。1 人と あいさつ・2 気持ち・3 場所と 動き・4 危ない こと と 生き物・5 食べ物と お祝い
//     まだの 言葉は「ドンドコ」に なる（同じ 言葉は いつも 同じ 音。長さは 元の 言葉より 長く ならない）
export const SIGS = [
  { n: 1, word: 'こんにちは', beat: 'DdD' },
  { n: 2, word: 'ありがとう', beat: 'dD' },
  { n: 3, word: 'こっち', beat: 'ddD' },
  { n: 4, word: '危ない', beat: 'DDDD' },
  { n: 5, word: '食べよう', beat: 'dDd' },
];
export const sigOf = (n) => SIGS[n - 1];
export const sigFlag = (n) => `c15c_sig${n}`;
export const hitsOf = (beat) => [...beat].reduce((a, c) => a + (c === 'd' ? 2 : 1), 0);
export const beatWords = (beat) => [...beat].map((c) => (c === 'd' ? 'ドコ' : 'ドン')).join('　');
// たたいた 数だけ 丸が うまる
export function beatDots(beat, done = 0) { let i = 0; return [...beat].map((c) => Array.from({ length: c === 'd' ? 2 : 1 }, () => (i++ < done ? '●' : '○')).join('')).join('　'); }
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
export function drumNoise(word) {
  const n = Math.max(1, Math.floor([...word].length / 3 + 0.5)), h = hash(word);
  return Array.from({ length: n }, (_, i) => ((h >> i) & 1 ? 'ドコ' : 'ドン')).join('');
}
export const drumLine = (text, has) => text.replace(/\{(\d)([^}]*)\}/g, (_, n, w) => (has(sigFlag(Number(n))) ? w : drumNoise(w)));
// どれくらい 読めるか（0〜1）
export function drumKnown(text, has) { let a = 0, b = 0; for (const [, n, w] of text.matchAll(/\{(\d)([^}]*)\}/g)) { b += w.length; if (has(sigFlag(Number(n)))) a += w.length; } return b ? a / b : 1; }
// たたいた 時こくの ならび → { n: 数が 合う, great: 長い 間と 短い 間も 合う }。ずれ・通信の おくれに 強い（まん中の テンポは 見ない）
export function judgeBeat(beat, times) {
  const want = []; for (const [i, c] of [...beat].entries()) { if (i) want.push('L'); if (c === 'd') want.push('S'); }
  if (times.length !== hitsOf(beat)) return { n: false, great: false };
  const gap = times.slice(1).map((t, i) => t - times[i]), S = gap.filter((_, i) => want[i] === 'S'), L = gap.filter((_, i) => want[i] === 'L');
  if (!S.length) return { n: true, great: Math.max(...L) < Math.min(...L) * 2.2 };
  return { n: true, great: Math.max(...S) < Math.min(...L) };
}
