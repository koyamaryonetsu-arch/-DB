// 第141回 B組: モンスター闘技場の 部ごとの しるし（たての 形の メダル）。始まりの部 … 若葉 〜 伝説の部 … つばさと 宝石
//   1まい かいたら おぼえる。まだの 部は 灰色（css の filter）で 出す
import { makeSprite, starD, INK, GOLD } from './sugoroku-pen.js';

const BRONZE = '#d08a4e', SILVER = '#c3cee2', PURPLE = '#8a5ae0';
const leaf = 'M0 0C-20-6-30-26-24-44C-4-42 8-22 0 0Z';
const crown = (p, s = 1, y = 0) => p.at(0, y, s, 0, () => { p.fill('M-28 16L-34-16L-14 0L0-26L14 0L34-16L28 16Z', '#ffd23a', { sh: 5 }); for (const [x, q] of [[-34, -18], [0, -29], [34, -18]]) p.ball(x, q, 5, 5, '#ff5a6a', { line: 3, sh: 2 }); });
// 部 → [ふち, 地の 色, 絵]
const RANK = {
  F: [BRONZE, '#8fdc78', (p) => { p.rod('M0 24V0', '#3b8a3a', 5); p.at(0, 2, 0.72, -0.5, () => p.fill(leaf, '#46b84e', { sh: 7 })); p.at(0, 2, 0.72, 1.9, () => p.fill(leaf, '#46b84e', { sh: 7 })); }],
  E: [BRONZE, '#4fae62', (p) => { p.fill('M-5 10H5L8 26H-8Z', '#a5662c', { sh: 2 }); p.fill('M0-32L18-8H10L24 12H-24L-10-8H-18Z', '#d6f58a', { sh: 6 }); }],
  D: [SILVER, '#3a8fe0', (p) => { p.fill('M-26 20Q-30-16 2-22Q26-22 24-4Q14-14 6-4Q2 10 26 12Q22 24-26 20Z', '#e6f8ff', { sh: 6 }); p.fill('M16-32L4-12H12L6 2L24-18H15Z', '#ffe84a', { line: 3, sh: 2 }); }],
  C: [SILVER, '#5a3f86', (p) => { p.fill('M-6 24C-30 18-26-8-14-16C-12-6-6-8-6-14C-4-26-8-30-10-34C8-26 8-8 4 6Z', '#ff7a3a', { sh: 5 }); p.at(15, 6, 1, 0, () => { for (let i = 0; i < 3; i++) p.at(0, 0, 1, (i * Math.PI) / 3, () => { p.stroke('M0-17V17', INK, 9); }); for (let i = 0; i < 3; i++) p.at(0, 0, 1, (i * Math.PI) / 3, () => p.stroke('M0-17V17M-5-13L0-8L5-13M-5 13L0 8L5 13', '#c8f2ff', 3.6)); }); }],
  B: [GOLD, '#e59a4a', (p) => { p.fill(starD(12, -14, 14, 10, 0.72), '#fff06a', { line: 3, sh: 2 }); p.fill('M-30 22L-4-18L26 22Z', '#ffe2a0', { sh: 0.01, hi: 0.01 }); p.fill('M-4-18L26 22H4Z', '#c98a48', { line: 0, flat: true }); }],
  A: [GOLD, '#6ab8f4', (p) => { for (const s of [-1, 1]) p.at(0, 0, 1, 0, () => { p.x.scale(s, 1); p.fill('M4 12Q8-26 34-28Q32-16 28-14Q32-10 24-4Q26 2 16 6Q14 14 4 12Z', '#ffffff', { sh: 5 }); }); p.ball(0, 4, 8, 11, '#ffd23a', { sh: 3 }); }],
  S: [GOLD, '#d8304e', (p) => { p.star(0, 9, 21, '#ffe25a', { sh: 5 }); crown(p, 0.62, -20); }],
  SS: [PURPLE, '#32206a', (p) => { p.fill('M-15-24H15Q15-6 4 1Q15 8 15 26H-15Q-15 8-4 1Q-15-6-15-24Z', '#e2f4ff', { sh: 4 }); p.fill('M-11 24Q-8 12 0 10Q8 12 11 24Z', '#ffb63a', { line: 0, sh: 2 }); p.fill('M-9-12H9Q6-3 0 0Q-6-3-9-12Z', '#ffb63a', { line: 0, sh: 2 }); p.fill('M-20-30H20V-22H-20ZM-20 22H20V30H-20Z', GOLD, { sh: 2 }); }],
  SSS: [PURPLE, '#7a1f4e', (p) => { crown(p, 0.84, 10); crown(p, 0.5, -19); }],
  EX: [PURPLE, '#1c2468', (p) => { p.stroke('M-28 24Q-8 10 8-8', INK, 17); p.stroke('M-28 24Q-8 10 8-8', '#8ad8ff', 9); p.stroke('M-26 12Q-10 2 6-10', '#ffffff', 4); p.star(12, -11, 20, '#ffe25a', { sh: 5 }); }],
  EX2: [PURPLE, '#27306e', (p) => { p.fill('M8-28A28 28 0 1 0 26 14A22 22 0 0 1 8-28Z', '#ffe98a', { sh: 6 }); p.star(18, -10, 8, '#ffffff', { line: 3, sh: 1 }); }],
  EX3: [PURPLE, '#174a5c', (p) => { p.ball(0, 0, 27, 27, '#fff6e0', { sh: 5 }); for (let i = 0; i < 12; i++) p.dot(Math.sin((i * Math.PI) / 6) * 21, Math.cos((i * Math.PI) / 6) * 21, i % 3 ? 1.6 : 2.8, INK); p.stroke('M0 0V-15M0 0L11 7', INK, 4.6); p.dot(0, 0, 4, '#e0323c'); }],
};
function paint(p, rank) {
  const [rim, col, art] = RANK[rank] || RANK.F, legend = rim === PURPLE;
  if (legend) {
    // つばさ
    for (const s of [-1, 1]) p.at(0, 0, 1, 0, () => { p.x.scale(s, 1); p.fill('M22 20Q30-26 50-34Q50-22 45-18Q50-14 43-7Q47-1 38 4Q40 12 22 20Z', '#ffe9a8', { sh: 5, line: 3.4 }); });
  }
  p.fill('M0-46Q18-37 36-37Q41 18 0 46Q-41 18-36-37Q-18-37 0-46Z', legend ? GOLD : rim, { sh: 6, line: 4 });
  p.fill('M0-36Q15-29 28-29Q31 13 0 35Q-31 13-28-29Q-15-29 0-36Z', col, { line: 2.4, sh: 7, hi: 2.4 });
  p.at(0, -1, 0.8, 0, () => art(p));
  if (legend) p.fill('M0-52L8-44L0-35L-8-44Z', '#ff6ad0', { line: 3, sh: 3 });
}
const memo = new Map();
export function crestURL(rank) {
  if (typeof document === 'undefined') return '';
  if (!memo.has(rank)) memo.set(rank, makeSprite(144, (p) => { p.x.scale(0.94, 0.94); paint(p, rank); }).toDataURL());
  return memo.get(rank);
}
export const CREST_RANKS = Object.keys(RANK);
