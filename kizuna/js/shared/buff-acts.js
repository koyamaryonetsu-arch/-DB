// 第38回 C: バフ・デバフ・じわじわ回復は「かかった 人の 行動の 回数」で 数える（docs/plan-r38.md の C）
//
// ・バフ・デバフ（攻撃力・守備力・素早さ・魔力・かいひ など）と かばう … かかった 人が BUFF_ACTS 回 行動したら、
//   その 行動の おわりに 切れる（2回 行動する 敵は 1回ずつ 数える）。かけ直すと BUFF_ACTS 回に もどる。
//   ボスの 段階の こうか など ずっと つづく ものは left: Infinity（left の ない 古い 形も ずっと つづく あつかい）
// ・じわじわ回復 … かかった 人の 行動の はじめに 回復する。仲間の 技は REGEN_SKILL 回（道具・合体技・敵の 技は REGEN_BASE 回）
// ・第118回 R1（K2）: 技の レベル（Lv1〜5）は なくした。じわじわ回復は いつも 4回。
//   使った 回数の 記録（char.skillUse）は 残る（ひらめき・幻の 職業の 条件に 使う）
//
// サーバーでも ブラウザでも つかう（battle.js・client/battle.js・ui/skillinfo.js・ui/menu.js）

export const BUFF_ACTS = 3;

// じわじわ回復の 回数: 仲間が 自分の 技で かけた 時は REGEN_SKILL（前の 技の Lv の まん中）。
//   道具・料理（合体技の ごはん など）・敵の 技は REGEN_BASE
export const REGEN_BASE = 3;
export const REGEN_SKILL = 4;

// のこりの 回数（ずっと つづく ものは Infinity）
export function leftOf(b) {
  return Number.isFinite(b?.left) ? b.left : Infinity;
}

// かけ直した ときの のこり（ずっと つづく ものは ずっと。ほかは n 回に もどる）
export function renewLeft(cur, n = BUFF_ACTS) {
  return cur && !Number.isFinite(cur.left) ? Infinity : n;
}

// 戦いの 画面の しるし（client/ui/info.js の buffNames）
export const BUFF_MARKS = { atk: '攻', def: '守', agi: '速', mag: '魔', eva: 'かわ', breath: '息' };
