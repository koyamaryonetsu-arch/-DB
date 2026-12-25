// 第133回 G1: Lv100 から 上は、もらう 経験値が へる（長く 遊べる ように。docs/plan-r133-growth.md の 1章）
//   家族の 声:「Lv100 を こえても どんどん 上がる。ドラクエ10 みたいに 長く 楽しめる ように」
//
// ・Lv99 まで … 今と 同じ（倍率 1）
// ・Lv100 から … キャラの レベルで 倍率を かける（GROW_MULT の 表。あいだは なめらかに つなぐ）
//     めやす（その レベルの 魔物と 戦った 時、1つ 上がるまでの 戦いの 回数。G1 実装メモ）
//       Lv100：6回 / Lv120：12回 / Lv140：25回 / Lv160：50回 / Lv175〜：100回 くらい
// ・物語の 追いつき … キャラの レベルが、その 戦いの「追いつきの レベル」より 低い 間は かけない（今と 同じ 早さ。battleCatchLv）。
//     追いつきの レベルに 近づく さいごの 5つで 少しずつ へらす（第135回。catchUpMult）
//     追いつきの レベル = 敵の いちばん 高い レベル。ただし
//       物語の 魔物（強さを かえていない 魔物）… ＋STORY_MARGIN（3）。ボスは その 場所の 魔物より 3つまで 上
//         （第3部 第10章 … 森の 魔物 Lv110 → フクロウの ボス Lv113 など。物語の ボスの レベルまで 今と 同じ 早さで 届く）
//       レベルを かえた 魔物（ひみつのダンジョン・宝の洞窟・強敵 など）… 物語の 魔物の いちばん 高い レベル（storyTopLv）まで
//         （ひみつのダンジョンの 深い 階など、敵の レベルが どこまでも 上がる 所で 倍率が なく ならない ように）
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

// 物語の 魔物の いちばん 高い レベル（ボス・宝の洞窟の 主・幻の主を のぞく。新しい 章の 魔物が ふえると 自動で 上がる）
let topCache = 0;
// 物語の 外の 強敵（宝の洞窟の 主・夜の 幻の主）。Lv180 の 主が いても 追いつきの 上限は 上がらない（第139回）
const OUTSIDE = /^(tm|nushi)_/;
export function storyTopLv() {
  if (!topCache) {
    for (const [id, m] of Object.entries(MONSTERS)) {
      if (!m || m.boss || OUTSIDE.test(id)) continue;
      if (Number.isFinite(m.lv) && m.lv > topCache) topCache = m.lv;
    }
  }
  return topCache || 1;
}

// 物語の 魔物の ボスは、その 場所の 魔物より ここまで 上
export const STORY_MARGIN = 3;

// 第135回 F2: 追いつきの おわりを なめらかに。追いつきの レベルの CATCH_FADE こ 下から 少しずつ へらし、追いつきの レベルで ちょうど 表の 倍率に なる
//   （前は 1つ 下まで 倍率なし・追いついた とたんに 8〜12倍 かかった）
//   へらし方は CATCH_CURVE で はじめ ゆるく・おわり きつく（物語の ボスの レベルまでに よけいに かかる 戦いを 少なく する ため。tools/exp-catchup.mjs）
//     例: 表の 倍率 0.13（Lv140）… 5つ 下 1 → 4つ 下 0.92 → 3つ 下 0.72 → 2つ 下 0.48 → 1つ 下 0.27 → 追いついた 0.13
export const CATCH_FADE = 5;
export const CATCH_CURVE = 2;
// 第154回: Lv157 から 上（第5部の 前は、追いつきが もう 終わって いた レベル）だけ 曲がり方を 少し ゆるく（表の 倍率が とても 小さい ので、さいごの 1つで 急に へりすぎない ように）。
//   Lv156 までは 前と 同じ → 前から ある 敵・場所の 経験値は どの レベルでも へらない（test/strength-same.test.js）
export const catchCurve = (lv) => (lv <= 156 ? CATCH_CURVE : 1.8);

// 追いつきの レベルまで あと いくつか（上限は 物語の 魔物の いちばん 高い レベル ＋ STORY_MARGIN。0 いか … 追いついた）
const catchGap = (lv, catchLv) => Math.min(Number(catchLv) || 0, storyTopLv() + STORY_MARGIN) - lv;

// その レベルで、その 戦いの 倍率（1 … へらない）
export function catchUpMult(level, catchLv = 0, fade = CATCH_FADE) {
  const lv = level || 1;
  if (lv < GROW_SLOW_FROM) return 1;
  const gap = catchGap(lv, catchLv);
  if (gap <= 0) return levelExpMult(lv);
  return gap >= fade ? 1 : Math.pow(levelExpMult(lv), (1 - gap / fade) ** catchCurve(lv));
}

// 追いつきの 間か（倍率が まったく かからない）
export function expCatchingUp(char, catchLv) {
  return catchGap(char?.level || 1, catchLv) >= CATCH_FADE;
}

// 実際に 入る 経験値（倍率の あと。0 で なければ 1 いじょう）
//   catchLv … その 戦いの 追いつきの レベル（battleCatchLv。戦い いがいは 0）。
//   gainExp（stats.js）の 中で かける。画面の 数（「〇ポイントの経験値をかくとく！」）も これで 出す（gainExp の 前に よぶ）
export function expGain(char, exp, catchLv = 0) {
  if (!(exp > 0)) return 0;
  const m = catchUpMult(char?.level, catchLv);
  return m >= 1 ? exp : Math.max(1, Math.round(exp * m));
}

// 敵 1体の 追いつきの レベル（物語の 魔物は ＋STORY_MARGIN・レベルや 強さを かえた 魔物は storyTopLv まで）
export function enemyCatchLv(c) {
  const lv = Number(c?.lv);
  if (!Number.isFinite(lv) || lv <= 0) return 0;
  const base = MONSTERS[c.species]?.lv;
  // 強くした（rewardK）・レベルを かえた 魔物は 物語の 魔物と しない（ひみつのダンジョンで 階と 同じ レベルの 魔物も）
  const story = Number.isFinite(base) && Math.abs(lv - base) < 0.01 && !c.rewardK && !c.rewardExpK && !OUTSIDE.test(String(c.species));
  return story ? lv + STORY_MARGIN : Math.min(lv, storyTopLv());
}

// その 戦いの 追いつきの レベル（battle.combatants の 敵で いちばん 高い もの）
export function battleCatchLv(battle) {
  let top = 0;
  for (const c of battle?.combatants || []) if (c?.side === 'enemy') top = Math.max(top, enemyCatchLv(c));
  return top;
}
