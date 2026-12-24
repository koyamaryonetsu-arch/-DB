// 第5部 第1章 第3幕（第153回）: ドンドコ村の 人・船団の 人・太鼓の 合図の 絵
// ★ 仮の 絵（作り直し）。絵の 係の 版が できたら この ファイルごと 入れかえる（名前は 記録の とおり: paintC15cSpecial・C15C_SPECIALS・C15C_SIG_BEAT）
//   c15c_sig_1〜5 … 太鼓の 合図の 絵（1 こんにちは・2 ありがとう・3 こっち・4 あぶない・5 食べよう）。下の 丸が たたき方。…_say は ふきだしつき（頭の 上に 出す）
//   人: c15c_<名前>[_face][_気持ち]（気持ち … warau・gaman・odoroku・sabishii・nemui）
// ※ ネタバレ注意（docs/plan-part5.md）
import { Painter } from './pixel.js';

export const C15C_SIG_BEAT = { 1: 'DdD', 2: 'dD', 3: 'ddD', 4: 'DDDD', 5: 'dDd' }; // 1 は 第1幕からの あいさつ「ドン、ドコ、ドン」
const MOODS = ['', 'warau', 'gaman', 'odoroku', 'sabishii', 'nemui'];
// 村の 人: [葉の ずきん, 服, 大きさ, 持ち物の 色]
const LEAF = {
  oodon: ['#7a9a4a', '#c8643c', 1.25, '#fff0d8'], doko: ['#58b04a', '#e88a4a', 0.8, null], master: ['#c86a3c', '#8a5a3c', 1, '#ffd24a'], cook: ['#e8e0c8', '#d85a3a', 1.1, '#ffffff'], watch: ['#4a8a9a', '#5a6a8a', 1, '#8ad0ff'], rope: ['#a8a04a', '#c89a64', 1, '#e8d8a8'],
  garden: ['#e88ab0', '#6aa84a', 1, '#ffb0cc'], horn: ['#f0a03a', '#a85a8a', 1, '#ff8a5a'], herb: ['#3a7a5a', '#7a8a4a', 1, '#8ad04a'], keeper: ['#8a7ad8', '#5a7a9a', 1.1, null], fisher: ['#3a8ab0', '#e0c080', 1, '#cfeaf2'], nurse: ['#f0c0d0', '#e88a8a', 1, '#fff0f4'],
  masterb: ['#e07a4c', '#6a7a4a', 0.95, '#ffd24a'], nurseb: ['#ffd0a0', '#c87aa8', 0.95, '#fff0f4'], cookb: ['#f4ecd0', '#e8a03a', 1, '#ffffff'], gardenb: ['#c8a4f0', '#58b04a', 0.95, '#ffb0cc'], ropeb: ['#d0b060', '#7a9a8a', 0.95, '#e8d8a8'],
};
// 船団の 人: [ぼうし, 服, 大きさ]
const CREW = { captain: ['#2a3a6a', '#c83a3a', 1.15], ukio: ['#e8f0f4', '#5ab0d8', 0.95], omori: ['#5a4a6a', '#7a8a9a', 1.3], reel: ['#e0b040', '#3a8a7a', 1] };
const dark = (h, k = 0.75) => `#${[1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
function face(p, x, y, s, mood) {
  const e = Math.max(1, Math.round(s * 1.4)), E = '#20242c';
  for (const d of [-1, 1]) { const X = Math.round(x + d * 2.2 * s - e / 2); if (mood === 'warau' || mood === 'nemui') p.rect(X, Math.round(y), e + 1, 1, E); else p.rect(X, Math.round(y - e / 2), e, mood === 'odoroku' ? e + 1 : e, E); if (mood === 'gaman') p.rect(X, Math.round(y - e), e, 1, E); }
  if (mood === 'warau' || mood === 'odoroku') p.ellipse(x, y + 2.6 * s, 1.1 * s, 0.9 * s, '#a84a3a'); else p.rect(Math.round(x - s * 0.8), Math.round(y + 2.4 * s), Math.max(1, Math.round(s * 1.6)), 1, mood === 'sabishii' ? '#5a6a8a' : '#a86a4a');
}
function folk(W, dir, f, mood, crew) {
  const [hood, cloth, s, item] = W, w = Math.round(18 * s), h = Math.round(24 * s), p = new Painter(w + 4, h + 2), x = w / 2 + 2, k = f % 2;
  p.rect(Math.round(x - 3 * s), h - 3 - k, Math.round(2.4 * s), 3 + k, '#5a4030'); p.rect(Math.round(x + 1 * s), h - 4 + k, Math.round(2.4 * s), 4 - k, '#5a4030');
  p.ellipse(x, h - 7 * s, 5 * s, 5 * s, dark(cloth)); p.ellipse(x - 0.5, h - 7.6 * s, 4.4 * s, 4.2 * s, cloth);
  if (crew) for (let i = 0; i < 3; i++) p.rect(Math.round(x - 3.6 * s), Math.round(h - 9.6 * s + i * 2.6 * s), Math.round(7 * s), 1, '#ffffff');
  p.ellipse(x, h - 14 * s, 6.4 * s, 6 * s, crew ? '#c89a78' : dark(hood)); p.ellipse(x - 0.4, h - 14.4 * s, 5.8 * s, 5.2 * s, crew ? '#f0c8a0' : hood);
  if (crew) { p.ellipse(x, h - 18 * s, 7.4 * s, 2 * s, dark(hood)); p.rect(Math.round(x - 4 * s), Math.round(h - 22 * s), Math.round(8 * s), Math.round(4 * s), hood); }
  else { p.ellipse(x - 1.5 * s, h - 20 * s, 2 * s, 3.2 * s, dark(hood, 0.9)); p.ellipse(x + 2 * s, h - 19.6 * s, 1.8 * s, 2.8 * s, hood); }
  if (dir !== 'up') { if (!crew) p.ellipse(x + (dir === 'left' ? -1 : dir === 'right' ? 1 : 0), h - 13 * s, 4.2 * s, 3.6 * s, '#f4d4a8'); face(p, x + (dir === 'left' ? -1.4 : dir === 'right' ? 1.4 : 0) * s, h - 13.6 * s, s, mood); }
  if (item) p.ellipse(x + 6 * s, h - 7 * s, 2.4 * s, 2.4 * s, item);
  return { p, oc: '#2a2430' };
}
function bust(W, mood, crew) { const [hood, cloth] = W, p = new Painter(40, 40); p.ellipse(20, 40, 15, 10, cloth); p.ellipse(20, 20, 15, 14, crew ? '#c89a78' : dark(hood)); p.ellipse(19.4, 19.4, 14, 13, crew ? '#f0c8a0' : hood); if (crew) { p.ellipse(20, 9, 17, 3.6, dark(hood)); p.rect(10, 1, 20, 8, hood); } else p.ellipse(20, 23, 10.6, 9, '#f4d4a8'); face(p, 20, 21, 2.2, mood); return { p, oc: '#2a2430' }; }
// チクタク: 時計の ついた 大きな わに（ひとなつこい）
function tick(dir, f, hug) { const p = new Painter(46, 24), k = f % 2, X = (x) => (dir === 'right' ? 45 - x : x); for (const x of [16, 30]) p.ellipse(X(x), 21 - k, 3, 2.6, '#3a7a4a'); p.ellipse(X(24), 14, 14, 6, '#4a9a5a'); p.ellipse(X(38), 15, 7, 2.6, '#4a9a5a'); p.ellipse(X(24), 17, 11, 3, '#e8e8b0'); p.ellipse(X(9), 13 - (hug ? 3 : 0), 9, 4, '#5ab06a'); p.ellipse(X(12), 8 - (hug ? 3 : 0), 2.6, 2.6, '#ffffff'); p.rect(X(12), 7 - (hug ? 3 : 0), 2, 2, '#20242c'); p.ellipse(X(24), 11, 4, 4, '#ffe08a'); p.vline(Math.round(X(24)), 8, 11, '#6a4a2a'); p.hline(Math.min(X(24), X(26)), Math.max(X(24), X(26)), 11, '#6a4a2a'); return { p, oc: '#1a3024' }; }
function barrel(f) { const p = new Painter(16, 18); p.ellipse(8, 10, 6.6, 7.4, '#8a5230'); p.ellipse(7, 9.6, 5, 6.6, '#b8743c'); p.rect(2, 6 + (f % 2), 12, 1, '#5a5f70'); p.rect(2, 13 - (f % 2), 12, 1, '#5a5f70'); return { p, oc: '#2a1a10' }; }
// 合図の 絵（36×36。done … もう できあがった 絵として 札にも はる）
const SIG = {
  1: (p) => { for (const x of [12, 24]) { p.ellipse(x, 14, 5, 5, x < 18 ? '#58b04a' : '#e88a4a'); p.ellipse(x, 15, 3.4, 3, '#f4d4a8'); } p.rect(16, 18, 4, 2, '#7a5a34'); },
  2: (p) => { p.ellipse(18, 10, 5, 5, '#58b04a'); p.ellipse(18, 18, 6, 4, '#e88a4a'); p.ellipse(18, 21, 4.4, 2.6, '#ffd24a'); },
  3: (p) => { p.rect(8, 12, 12, 5, '#d85a3a'); for (let i = 0; i < 7; i++) p.vline(20 + i, 8 + i, 21 - i, '#d85a3a'); },
  4: (p) => { for (let i = 0; i < 13; i++) p.hline(18 - Math.floor(i * 0.7), 18 + Math.floor(i * 0.7), 6 + i, '#e8b020'); p.rect(17, 9, 2, 5, '#3a2a1c'); p.rect(17, 16, 2, 2, '#3a2a1c'); },
  5: (p) => { p.ellipse(18, 17, 9, 4, '#a8703c'); p.ellipse(18, 14, 7, 4, '#ffd24a'); p.ellipse(15, 12, 2.4, 2.4, '#e8506a'); p.ellipse(21, 12, 2.4, 2.4, '#8ad04a'); },
};
function signal(n, f, say) {
  const H = say ? 50 : 36, W = say ? 44 : 36, p = new Painter(W, H), dx = say ? 4 : 0, q = new Painter(36, 36);
  SIG[n](q);
  const beat = [...C15C_SIG_BEAT[n]], w = 6.4; beat.forEach((c, i) => { const X = 18 + (i - (beat.length - 1) / 2) * w, on = f && i === beat.length - 1; if (c === 'D') q.ellipse(X, 29, on ? 3 : 2.6, on ? 3 : 2.6, '#c8483a'); else for (const d of [-1.4, 1.4]) q.ellipse(X + d, 29, 1.3, 1.3, '#c8483a'); });
  if (say) { p.ellipse(22, 20, 21, 19.4, '#3a2a24'); p.ellipse(22, 20, 20, 18.4, '#fff8e4'); for (let i = 0; i < 8; i++) p.hline(22 - (4 - (i >> 1)), 22 + (4 - (i >> 1)), 38 + i, '#fff8e4'); }
  for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) { const c = q.px[y * 36 + x]; if (c) p.px[(y + (say ? 2 : 0)) * W + x + dx] = c; }
  return { done: p };
}
export function paintC15cSpecial(kind, dir, f) {
  if (!kind.startsWith('c15c_')) return null;
  const s = /^c15c_sig_([1-5])(_say)?$/.exec(kind); if (s) return signal(+s[1], f % 2, !!s[2]);
  if (kind === 'c15c_barrel') return barrel(f);
  const [id, ...l] = kind.slice(5).split('_'), big = l[0] === 'face', mood = (big ? l[1] : l[0]) || '', W = LEAF[id] || CREW[id];
  if (id === 'tick') return tick(dir, f, mood === 'hug');
  if (!W || !MOODS.includes(mood)) return null;
  return big ? bust(W, mood, !!CREW[id]) : folk(W, dir, f, mood, !!CREW[id]);
}
export const C15C_SPECIALS = [...[1, 2, 3, 4, 5].flatMap((n) => [`c15c_sig_${n}`, `c15c_sig_${n}_say`]), ...[...Object.keys(LEAF), ...Object.keys(CREW)].flatMap((k) => MOODS.flatMap((m) => [`c15c_${k}${m ? `_${m}` : ''}`, `c15c_${k}_face${m ? `_${m}` : ''}`])), 'c15c_tick', 'c15c_tick_hug', 'c15c_barrel'];
