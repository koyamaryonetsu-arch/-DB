// 第6部 第1章 第1幕: 場面・人・調べる 物の 場所（第173回 物語の 係）※ ネタバレ注意
//   もとの 表は 土地の 係の c18a-rows.js（*_POS18A）。ここは、台本だけが 使う 線と 立つ 所を 足す
import { DRIFT_POS18A as D, WRECK_POS18A as W, TOP_POS18A as T, ROPES18A } from './c18a-rows.js';
const q = (x, y) => ({ x, y }), box = (x, y, w, h) => ({ x, y, w, h });
export const DP = D;
// 船の 山: first … 着いて すぐの 場面の 線・rope … 帆の 綱（c18a_rope1〜5）・hole … 風の 抜ける あな（はじめの 部屋へ もどる）
const F = W.map((p, i) => ({ ...p, stand: p.arrive, rope: ROPES18A.filter((r) => r.floor === i + 1), hole: p.spouts || [] }));
export const WP = [
  { ...F[0], first: box(17, 38, 15, 1), barrel: [q(16, 32), q(32, 32)], blue: F[0].blueShip }, // はじめの 部屋を 出る 前（たるは 突風の 道 w1a を 転がる）
  { ...F[1], first: box(20, 28, 2, 10), dishes: F[1].plates },
  { ...F[2], first: box(14, 35, 17, 1), bed: F[2].hammock, line: F[2].bossTrig, bossStand: F[2].bossStart },
  { ...F[3], first: box(16, 35, 13, 1), sail: F[3].patch },
];
export const TP = { ...T, line: box(6, 20, 30, 1), stand: T.bossStart, climb: T.fuuraMast, masts: [q(8, 15), q(12, 9), q(34, 19), q(31, 25), q(9, 24), q(15, 11), q(24, 11)], gull: q(33, 20), small: q(10, 25) };
