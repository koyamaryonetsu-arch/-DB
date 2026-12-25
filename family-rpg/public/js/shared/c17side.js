// 第5部 第3章の より道（第159回）の 小さな 計算: 風鈴合わせ（葉・ふし）・ご先祖さがし（番号の 道あんない）※ ネタバレ注意（docs/plan-part5-ch3.md の 5）
//   ・作った ふしは c.quests の 数 1つ（'qa29n'）に 入れる（5枚の 葉 × 6つの 音 ＝ 6けたの 5進数 ＋ 1）→ セーブの 形は かわらない
import { HALL_POS17B, CRADLES17B, cradle17 } from './maps/c17b-rows.js';

// ───── 葉（左から 低い → 高い。形・大きさ・しるしが ぜんぶ ちがう。色だけで 見分けない）─────
export const LEAF29 = [
  { mark: '●', name: '丸の葉', hz: 523 }, { mark: '▲', name: '三角の葉', hz: 587 }, { mark: '■', name: '四角の葉', hz: 659 }, { mark: '◆', name: 'ひしの葉', hz: 784 }, { mark: '★', name: '星の葉', hz: 880 },
];
export const TUNE_LEN = 6, TUNE_SUB = 'n';
export const ROBO29 = [[0, 2, 4], [4, 1, 3, 0], [1, 3, 2, 4, 0]]; // ロボの ふし（3・4・5つ）
const MAX = LEAF29.length ** TUNE_LEN;
export const packTune = (l) => (Array.isArray(l) && l.length === TUNE_LEN && l.every((i) => LEAF29[i]) ? l.reduce((a, i) => a * LEAF29.length + i, 0) + 1 : 0);
export function openTune(v) { // 数 → 葉の 番号 6つ（ない・おかしい 時は null）
  let n = Number(v) - 1; if (!Number.isInteger(n) || n < 0 || n >= MAX) return null;
  const out = []; for (let i = 0; i < TUNE_LEN; i++) { out.unshift(n % LEAF29.length); n = Math.floor(n / LEAF29.length); } return out;
}
export const tuneText = (l) => l.map((i) => LEAF29[i].mark).join(' ');
export const toneOf = (i, d = 0.7) => `tone:${LEAF29[i].hz}:${d}`;

// ───── 番号の 道あんない ─────
const mid = (q) => ({ x: q.x + 0.5, y: q.y + 0.5 });
// 船の あばら（よこの かべ）が 通り道で あいて いる 所 [y, x]
export const GAPS17 = HALL_POS17B.ribs.map((y) => { for (let i = 1; i < HALL_POS17B.run.length; i++) { const a = HALL_POS17B.run[i - 1], b = HALL_POS17B.run[i]; if (a.x === b.x && a.y < y && b.y > y) return [y, a.x]; } return [y, HALL_POS17B.run[0].x]; });
// s から to へ: あばらを こえる 時は、先に すき間の 方へ
export function way17(s, to) {
  const up = to.y < s.y, l = GAPS17.filter(([y]) => (up ? y + 0.5 < s.y && y + 0.5 > to.y : y + 0.5 > s.y && y + 0.5 < to.y)); if (!l.length) return to;
  const [y, x] = up ? l.reduce((a, q) => (q[0] > a[0] ? q : a)) : l.reduce((a, q) => (q[0] < a[0] ? q : a));
  const by = Math.abs(s.x - x - 0.5) < 2.2 && Math.abs(s.y - y - 0.5) < 5; return { x: x + 0.5, y: y + 0.5 + (up ? 1 : -1) * (by ? -2 : 2) }; // すき間の 前に 来たら、向こうがわへ
}
export const spot17 = (n) => mid(cradle17(n));
// いちばん 近い ゆりかごの 番号 [番号, きょり]
export function near17(s) { let b = 0, bd = 1e9; for (const q of CRADLES17B) { const d = Math.hypot(q.x + 0.5 - s.x, q.y + 0.5 - s.y); if (d < bd) { bd = d; b = q.n; } } return [b, bd]; }
