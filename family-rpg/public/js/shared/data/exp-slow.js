// 第133回 G1: Lv100 から 上は、もらう 経験値が へる（長く 遊べる ように。docs/plan-r133-growth.md の 1章）
//   家族の 声:「Lv100 を こえても どんどん 上がる。ドラクエ10 みたいに 長く 楽しめる ように」
//
// ・Lv99 まで … 今と 同じ（倍率 1）
// ・Lv100 から … キャラの レベルで 倍率を かける（GROW_MULT の 表。あいだは なめらかに つなぐ）
//     めやす（その レベルの 魔物と 戦った 時、1つ 上がるまでの 戦いの 回数。G1 実装メモ）
//       Lv100：6回 / Lv120：12回 / Lv140：25回 / Lv160：50回 / Lv175〜：100回 くらい
// ・物語の 追いつき … キャラの レベルが、その 戦いの 敵の いちばん 高い レベルより 低い 間は かけない（今と 同じ 早さ）
//     ただし 敵の レベルは 物語の 魔物の いちばん 高い レベル（storyTopLv）まで しか 見ない
//     （ひみつのダンジョンの 深い 階など、敵の レベルが どこまでも 上がる 所で 倍率が なく ならない ように）
// ・戦い いがい（経験値の 本 など）は、その キャラの レベル だけで 倍率
// ・家族・酒場の 仲間・魔物の 仲間 みんな 同じ（魔物の 仲間の 配合の 追いつき〈3倍〉は この あとに かかる。stats.js の gainExp）
// ・必要経験値の 表（stats.js の expForLevel）は かえない。今の セーブの レベル・経験値も そのまま
import { MONSTERS } from './monsters.js';

export const GROW_SLOW_FROM = 100;
// [レベル, 倍率]。あいだの レベルは 前後の 倍率を かけ算で つなぐ（段に しない）。最後の 行より 上は 最後の 倍率
export const GROW_MULT = [
  [99, 1],
  [100, 0.85],
  [105, 0.66],
  [110, 0.5],
  [115, 0.37],
  [120, 0.28],
  [125, 0.235],
  [130, 0.195],
  [135, 0.16],
  [140, 0.13],
  [145, 0.105],
  [150, 0.085],
  [155, 0.072],
  [160, 0.06],
  [165, 0.048],
  [170, 0.038],
  [175, 0.03],
];

// その レベルの 倍率（1 いか）
export function levelExpMult(level) {
  const L = Math.floor(Number(level) || 1);
  if (L < GROW_SLOW_FROM) return 1;
  const last = GROW_MULT[GROW_MULT.length - 1];
  if (L >= last[0]) return last[1];
  for (let i = 1; i < GROW_MULT.length; i++) {
    const [l1, m1] = GROW_MULT[i];
    if (L > l1) continue;
    const [l0, m0] = GROW_MULT[i - 1];
    return m0 * Math.pow(m1 / m0, (L - l0) / (l1 - l0));
  }
  return last[1];
}

// 物語の 魔物の いちばん 高い レベル（ボス・宝の洞窟の 主を のぞく。新しい 章の 魔物が ふえると 自動で 上がる）
let topCache = 0;
export function storyTopLv() {
  if (!topCache) {
    for (const [id, m] of Object.entries(MONSTERS)) {
      if (!m || m.boss || id.startsWith('tm_')) continue;
      if (Number.isFinite(m.lv) && m.lv > topCache) topCache = m.lv;
    }
  }
  return topCache || 1;
}

// 追いつきの 間か（キャラの レベルが、戦いの 敵の いちばん 高い レベル〈物語の 上限まで〉より 低い）
export function expCatchingUp(char, enemyLv) {
  const lv = char?.level || 1;
  const e = Math.min(Number(enemyLv) || 0, storyTopLv());
  return e > lv;
}

// 実際に 入る 経験値（倍率の あと。0 で なければ 1 いじょう）
//   enemyLv … その 戦いの 敵の いちばん 高い レベル（戦い いがいは 0）。
//   gainExp（stats.js）の 中で かける。画面の 数（「〇ポイントの経験値をかくとく！」）も これで 出す（gainExp の 前に よぶ）
export function expGain(char, exp, enemyLv = 0) {
  if (!(exp > 0)) return 0;
  const lv = char?.level || 1;
  if (lv < GROW_SLOW_FROM || expCatchingUp(char, enemyLv)) return exp;
  return Math.max(1, Math.round(exp * levelExpMult(lv)));
}

// その 戦いの 敵の いちばん 高い レベル（battle.combatants の 敵。強くした 魔物は 強くした あとの レベル）
export function battleEnemyLv(battle) {
  let top = 0;
  for (const c of battle?.combatants || []) if (c?.side === 'enemy' && Number.isFinite(c.lv) && c.lv > top) top = c.lv;
  return top;
}
