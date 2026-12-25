// 第5部 第3章 第1幕（第159回 物語の 係）: 卵番・ねむる ロボット・毛布・小物の【仮の 形】。本物の 絵は 絵の 係が 同じ 名前で かく（一覧は docs/part5-c17a.md）
//   paintC17aSpecial（render/c17a-npc-art.js）が できたら、そちらを 先に つかう ように 1行 つなぐ
import { Painter } from './pixel.js';
import { paintC17aSpecial } from './c17a-npc-art.js';
import { paintC17aRobo } from './c17a-robo-art.js';

const L = '#2c3a34', MET = '#c8ccb0', MET2 = '#a0a890', MET3 = '#e6e8d0', MOSS = '#6fa860', MOSS2 = '#8cc474', MOSS3 = '#4f8450', EYE = '#ffb858', DARK = '#4a5648', IRON = '#8c9c94';
const done = (p, oc = L) => ({ p, oc });
// 四角い 体の ひと（卵番）。sit … すわる・eye … 0 とじる 1 あく
function keeper(p, x, y, { eye = 1, sit = 0, hand = 0, leaf = 0, hold = 0, f = 0 } = {}) {
  const b = y - (sit ? 0 : 4);
  if (!sit) { p.rect(x - 5, y - 4, 4, 4, DARK); p.rect(x + 1, y - 4, 4, 4, DARK); if (f) p.rect(x - 5, y - 1, 4, 1, MET2); } else { p.rect(x - 7, y - 2, 5, 2, DARK); p.rect(x + 2, y - 2, 5, 2, DARK); }
  p.rect(x - 7, b - 13, 14, 13, MET); p.rect(x - 7, b - 3, 14, 3, MET2); p.rect(x - 7, b - 13, 14, 1, MET3);
  p.rect(x - 7, b - 15, 14, 3, MOSS); p.rect(x - 5, b - 16, 6, 1, MOSS2); p.rect(x + 3, b - 12, 4, 2, MOSS); p.rect(x - 7, b - 4, 3, 3, MOSS3);
  if (eye) { p.rect(x - 4, b - 9, 2, 3, EYE); p.rect(x + 2, b - 9, 2, 3, EYE); } else { p.hline(x - 5, x - 2, b - 7, DARK); p.hline(x + 1, x + 4, b - 7, DARK); }
  p.rect(x - 9, b - 9, 2, 6, MET2); if (hand) p.rect(x + 7, b - 16, 2, 9, MET2); else p.rect(x + 7, b - 9, 2, 6, MET2);
  if (leaf) { p.ellipse(x + 1, b - 18, 4, 1.8, '#9fb6a0'); p.set(x + 1, b - 16, L); }
  if (hold) { p.rect(x - 8, b - 8, 16, 7, MOSS2); p.hline(x - 8, x + 7, b - 6, MOSS); p.hline(x - 8, x + 7, b - 3, MOSS); }
}
const umb = (p, x, y) => { p.ellipse(x, y, 13, 5, '#9fb6a0'); p.rect(x - 13, y + 1, 27, 6, null); p.ellipse(x, y - 1, 9, 2.4, '#c2d4bc'); for (const d of [-8, -4, 0, 4, 8]) p.vline(x + d, y - 3, y, '#7f9884'); };
// ねむる ロボット（まるい 角の 箱。木の 根元に すわる）
function robo(p, x, y, { cover = 0, nest = 0, walk = 0, f = 0 } = {}) {
  if (walk) { p.rect(x - 6 + f, y - 4, 4, 4, DARK); p.rect(x + 2 - f, y - 4, 4, 4, DARK); } else { p.rect(x - 9, y - 3, 6, 3, DARK); p.rect(x + 3, y - 3, 6, 3, DARK); }
  const b = y - (walk ? 4 : 1), h = b - 12;
  p.rect(x - 8, b - 12, 16, 12, IRON); p.rect(x - 8, b - 12, 16, 2, '#aebcb0'); p.rect(x - 6, h - 9, 12, 9, '#a4b2a6'); p.rect(x - 6, h - 9, 12, 1, '#c6d2c4'); p.hline(x - 4, x - 2, h - 4 + (walk ? f : 0), DARK); p.hline(x + 1, x + 3, h - 4 + (walk ? f : 0), DARK); p.rect(x - 1, h - 12, 2, 3, DARK);
  if (cover) { p.rect(x - 10, b - 11, 20, 11, MOSS); p.rect(x - 10, b - 11, 20, 2, MOSS2); for (const [a, c] of [[-7, -6], [-1, -4], [5, -7], [-4, -2], [7, -3]]) p.rect(x + a, b + c, 2, 1, MOSS2); p.hline(x - 10, x + 9, b - 1, MOSS3); }
  if (nest) { p.ellipse(x, h - 10, 7, 2.6, '#8a6a44'); p.ellipse(x, h - 11, 5, 1.6, '#c8a26c'); for (const d of [-3, 0, 3]) p.rect(x + d - 1, h - 13, 2, 2, '#f4ecd8'); p.ellipse(x + 5, h - 14 - f, 2, 2, '#e8d070'); }
}
function pika(p, x, y, { sleep = 0, clean = 0, f = 0 } = {}) {
  p.rect(x - 6, y - 3, 5, 3, DARK); p.rect(x + 1, y - 3, 5, 3, DARK); p.ellipse(x, y - 14, 13, 12, '#d8e4ea'); p.ellipse(x - 3, y - 18, 7, 5, '#f4fafc'); p.ellipse(x - 5, y - 20, 2.4, 1.6, '#ffffff');
  if (sleep) { p.hline(x - 6, x - 3, y - 14, DARK); p.hline(x + 3, x + 6, y - 14, DARK); p.rect(x - 13, y - 10, 26, 10, MOSS); p.rect(x - 13, y - 10, 26, 2, MOSS2); } else { p.rect(x - 6, y - 16, 3, 4, '#3a78b0'); p.rect(x + 3, y - 16, 3, 4, '#3a78b0'); for (let i = 0; i < 5; i++) for (const d of [-1, 1]) { const a = x + d * (13 + (i % 2)), b = y - 22 + i * 4 + (f ? (i % 2 ? 1 : -1) : 0); p.rect(a - 1, b, 3, 1, '#c89858'); p.rect(a + (d > 0 ? 2 : -3), b - 1, 2, 3, '#f0e4c0'); } }
  if (!clean && !sleep) p.rect(x - 1, y - 12, 2, 2, '#7a5a3c');
}
export function paintC17xSpecial(kind, dir, f0) {
  if (!kind.startsWith('c17x_')) return null;
  const fine = paintC17aSpecial(kind, dir, f0) || paintC17aRobo(kind, dir, f0); if (fine) return fine; // 本物の 絵が ある 物は そちら
  const f = f0 % 2, k = kind.slice(5), flip = dir === 'left';
  if (k.startsWith('keeper')) {
    const s = k.slice(7);
    if (s === 'fly') { const p = new Painter(30, 44); keeper(p, 15, 43, { f }); p.vline(15, 8, 24, '#7f9884'); umb(p, 15, 8); return done(p); }
    if (s === 'roll') { const p = new Painter(18, 18); p.rect(2, 2, 14, 14, MET); p.rect(f ? 2 : 13, 2, 3, 14, MOSS); p.rect(6, f ? 5 : 10, 6, 2, DARK); return done(p); }
    const p = new Painter(24, 26); keeper(p, 12, 25, { f, eye: ['sleep', 'tuck'].includes(s) ? 0 : 1, sit: ['sit', 'sleep', 'tuck', 'land'].includes(s), hand: s === 'hand', leaf: s === 'leaf', hold: s === 'hold' }); // _knock・_land は 仮に、ふつう・すわった 形
    if (s === 'tuck') { p.rect(1, 15, 22, 11, MOSS); p.rect(1, 15, 22, 2, MOSS2); p.hline(1, 22, 24, MOSS3); }
    return done(p);
  }
  if (k.startsWith('robo')) { const p = new Painter(24, 40), s = k.split('_')[1]; robo(p, 12, 39, { cover: s === 'b' || s === 'nest', nest: s === 'nest', walk: s === 'walk', f }); return done(p); }
  if (k === 'shop') { const p = new Painter(34, 32); robo(p, 17, 28, {}); p.rect(1, 22, 32, 9, '#a87c50'); p.rect(1, 22, 32, 2, '#d0a878'); p.rect(6, 18, 4, 4, '#e0b050'); p.rect(24, 18, 4, 4, '#80b0c0'); return done(p); }
  if (k.startsWith('pika')) { const p = new Painter(36, 30); pika(p, 18, 29, { sleep: k === 'pika_sleep', clean: k === 'pika_clean', f }); return done(p); }
  if (k.startsWith('hold')) { const n = Number(k.slice(4)) || 1, p = new Painter(16, 12); for (let i = 0; i < n; i++) { p.rect(1, 8 - i * 3, 14, 3, i % 2 ? MOSS2 : MOSS); p.hline(1, 14, 10 - i * 3, MOSS3); } return done(p); }
  if (k === 'blanket_open') { const p = new Painter(34, 16); p.rect(1, 2 + f, 32, 11, MOSS); p.rect(1, 2 + f, 32, 2, MOSS2); for (const [a, b] of [[6, 7], [14, 9], [22, 6], [28, 10]]) p.rect(a, b + f, 2, 1, MOSS2); p.hline(1, 32, 12 + f, MOSS3); return done(p); }
  if (k === 'fold') { const p = new Painter(18, 12); p.rect(1, 6, 16, 5, MOSS); p.rect(1, 2, 16, 4, MOSS2); p.hline(1, 16, 6, MOSS3); return done(p); }
  if (k === 'corner') { const p = new Painter(8, 8); p.ellipse(4, 4, 3, 3, f ? '#fff6d0' : '#ffe9a0'); return done(p, null); } // だれかが 持って いる すみ
  if (k === 'umb') { const p = new Painter(28, 14); umb(p, 14, 10); return done(p); }
  if (k === 'egg') { const p = new Painter(12, 14); p.ellipse(6, 8, 4.6, 5.6, '#e8f0d0'); p.rect(4, 6, 2, 2, '#a8c890'); p.rect(7, 9, 2, 2, '#a8c890'); return done(p); }
  if (k === 'bug') { const p = new Painter(14, 10); p.ellipse(7, 6, 5.4, 3.6, '#c87848'); p.ellipse(6, 5, 2.4, 1.4, '#f0b080'); p.rect(flip ? 1 : 11, 5, 2, 2, DARK); p.hline(3 + f, 10, 9, DARK); return done(p); }
  if (k === 'hat') { const p = new Painter(20, 12); p.ellipse(10, 8, 9, 3, '#38406c'); p.rect(4, 2, 12, 6, '#4a5490'); p.hline(4, 15, 7, '#e8c860'); p.rect(9, 3, 3, 3, '#f4ecd8'); return done(p); }
  if (k === 'bird') { const p = new Painter(12, 10); p.ellipse(6, 6, 4, 3, '#e8d070'); p.ellipse(flip ? 3 : 9, 3, 2, 2, '#f4e294'); p.rect(4, f ? 3 : 5, 4, 2, '#c8a848'); return done(p); }
  if (k === 'dent') { const p = new Painter(20, 12); p.rect(2, 2, 16, 8, '#3c4844'); p.rect(3, 3, 14, 6, '#55625c'); return done(p, null); }
  if (k === 'wave') return done(new Painter(2, 2), null); // 見えない。葉の 絵が じぶんで 光る（c17a-ring.js の ringNow が 'ring17' の 場所と 始まりの 時を 見る）
  if (k === 'ring') { const p = new Painter(16, 16); for (let a = 0; a < 24; a++) p.set(8 + Math.cos(a / 24 * 6.29) * (f ? 7 : 5), 8 + Math.sin(a / 24 * 6.29) * (f ? 7 : 5), '#fff2c0'); p.rect(6, 5, 4, 5, '#dfeedd'); p.rect(7, 10, 2, 2, '#fff8dc'); return done(p, null); } // 葉が 鳴る 光
  return null;
}
export const C17X_HIDDEN = ['c17x_wave']; // わざと 見えない 役者（下の 一覧とは 別。c9a-npc-art.js の HIDDEN_SPECIALS）
export const C17X_SPECIALS = ['', '_fly', '_hand', '_leaf', '_roll', '_hold', '_sit', '_sleep', '_tuck', '_knock', '_land', '_cook'].map((s) => `c17x_keeper${s}`).concat(['robo', 'robo_b', 'robo_nest', 'robo_walk', 'robo_up', ...['2', '3', '4'].flatMap((n) => ['', '_b', '_nest', '_walk', '_up'].map((s) => `robo${n}${s}`)), 'shop', 'pika', 'pika_clean', 'pika_sleep', 'hold1', 'hold2', 'hold3', 'blanket_open', 'fold', 'corner', 'umb', 'egg', 'bug', 'hat', 'bird', 'dent', 'ring'].map((s) => `c17x_${s}`));
