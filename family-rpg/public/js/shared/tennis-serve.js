// テニスの サーブの 位置（画面と サーバーで 同じ 計算）
//   3人の 組は、番の 人から 数えて つぎの 人が 前・その つぎの 人が 後ろ（番が まわるので、立つ 所も まわる）
//   sv … { i 打つ 人, team その 組, s 自分から 見て 右なら 1・左なら -1, r 受ける 人, at トスを 上げられる 時こく, auto 待ちすぎたら トスが 上がる 時こく }
import { cl, sgn } from './tennis-ball.js';

export const TOSS_MS = 800, WALK_MS = 800; // トスから ちょうど よい 高さまで・位置に つくまで
// その 人の 位置 [x, y, 横に 動ける 分, 前後に 動ける 分]（世界の 向き）。null … 自由
export function svSpot(G, i) {
  const v = G.sv; if (!v) return null; const team = G.teams[0].includes(i) ? 0 : G.teams[1].includes(i) ? 1 : -1, S = sgn(team); if (team < 0) return null; const at = (x, y, w, h) => [x * S, y * S, w, h];
  if (i === v.i) return at(v.s * 1.7, -11.7, 1.1, 0.25); if (G.boss) return null; // 右か 左の、線の 後ろ
  const l = G.teams[team], no = (l.indexOf(i) - l.indexOf(team === v.team ? v.i : v.r) + l.length) % l.length, x = l.length > 2 ? 1.2 : 2.4; if (no > 1) return at(-v.s * 3.6, -9, 1, 0.8); // 3人目は、あいて いる 横の 後ろ（前の 人は まん中へ よる: 絵と 名前が 重ならない）
  if (team === v.team) return at(-v.s * x, -3, 1.2, 0.8); // 味方は 前
  return i === v.r ? at(v.s * 2.6, -9.3, 1.4, 1.2) : at(-v.s * x, -4.6, 1.2, 0.8); // 受ける 人は ななめ 向かい・味方は 前より
}
// 位置へ 歩く（着くまで）・着いたら はみ出さない
export function svMove(p, q, t, at, dt) {
  const dx = q[0] - p.x, dy = q[1] - p.y, d = Math.hypot(dx, dy); if (t < at && d > 0.05) { const v = Math.min(d / Math.max(0.05, (at - t) / 1000), 16), k = Math.min(1, (v * dt) / d); p.x += dx * k; p.y += dy * k; p.vx = (dx / d) * Math.min(v, 7); p.vy = (dy / d) * Math.min(v, 7); return true; }
  const x = cl(p.x, q[0] - q[2], q[0] + q[2]), y = cl(p.y, q[1] - q[3], q[1] + q[3]); if (x !== p.x) { p.x += (x - p.x) * Math.min(1, dt * 14); p.vx = 0; } if (y !== p.y) { p.y += (y - p.y) * Math.min(1, dt * 14); p.vy = 0; } return false;
}
// サーバー: サーブを 打つ 人を、線の 後ろの 決まった 所へ もどす（画面の 知らせより こちらを 信じる。ふつうの 人は もう 中に いるので 動かない）
export function svKeep(G, p) { const q = G.sv?.i === p.i && svSpot(G, p.i); if (!q) return; const w = q[2] + 0.15, h = q[3] + 0.15; p.x = cl(p.x, q[0] - w, q[0] + w); p.y = cl(p.y, q[1] - h, q[1] + h); }
export const tossBall = (id, p, t) => ({ id, by: p.i, side: p.team || 0, kind: 'toss', for: p.i, only: 1, t0: Math.round(t), t1: Math.round(t) + TOSS_MS, from: [p.x, p.y, 1.2].map((v) => Math.round(v * 100) / 100), to: [p.x, p.y].map((v) => Math.round(v * 100) / 100), h: 1, curve: 0, pow: 0, n: -1 });
