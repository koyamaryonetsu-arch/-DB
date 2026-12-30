// 第98回 K4班: 等価交かんの大魔道士の オート（data/jobs-r98-touka.js。新しい 戦いの しくみは ない ので オートだけ）
//   ai.js の decideAlly が battle-kizuna.js の kizunaPlan から よぶ（この 職業の 技〈a.job〉を 持つ 人だけ）
//   定食（大ぐい定食）は ドラまたと おなじ r85aPlan に まかせる。ここでは、ボスや 強い 敵に この 職業の 大きな呪文（真理のやいば・真理のとびら・大呪文）を
//   すぐ うつ ことと、ときどき 先に「とうか交換」（HP を はらって 次の 呪文を 強く し、すぐ もう 1回 動く）を 使う こと
//   第96回の 作戦の きまり: ガンガンは 攻撃の 答えだけ 通る（ai.js の only。とうか交換は 補助なので 通らない ＝ ガンガンでは 大きな呪文だけ）
import { chanting, bigFight, R85A_AI } from './battle-r85a.js';
import { mpCost } from './stats.js';

// オートの わりあい（tools/sim-r86a.mjs で 合わせた）。touka … ボスの 時・many … ほかの 強い 敵・敵が 多い 時。hp … この HP の わりあい いじょうの 時だけ はらう
export const TOUKA_AI = { touka: 0.35, hp: 0.6, many: 0.16, blade: 0.6 };

export function toukaPlan(b, c, foes, mine, allies, fw) {
  const my = mine.filter(({ a }) => a.job === 'touka_madoushi');
  if (!my.length || !foes.length || c.side !== 'ally') return null;
  const boss = foes.find((f) => f.boss);
  // 前ぶれの 間は「大わざに そなえる」に まかせる（力を ためて いる 時は うつ）
  const on = chanting(c);
  if (!on && foes.some((f) => f.telegraph)) return null;
  const sig = my.find(({ id }) => id === 'touka_madoushi_sig');
  const blade = my.find(({ id }) => id === 'tk_blade');
  const big = [sig, blade].filter(Boolean);
  if (!big.length) return null;
  // 1) とうか交換: HP が ある 時・大きな呪文を うつ MP が のこって いる 時だけ（HP が 少ない 時は 定食〈r85aPlan〉・回復に まかせる）
  const touka = my.find(({ id }) => id === 'tk_touka');
  if (!on && touka && (boss || fw?.hard || foes.length >= 3) && c.hp >= c.maxHp * TOUKA_AI.hp
    && c.mp >= mpCost(c.penChar, touka.id) + Math.min(...big.map(({ id }) => mpCost(c.penChar, id)))
    && b.rng.chance(boss ? TOUKA_AI.touka : TOUKA_AI.many)) return { type: 'ability', id: touka.id };
  // 2) ボスや 強い 敵（力を ためて いる 時は いつでも）: この 職業の 大きな呪文（1体なら 真理のやいば・ほかは 真理のとびら・大呪文）
  //   （ギガ・スレイブ〈のこりの MP を 全部〉は ドラまたの 切り札。この 職業は 自分の 呪文を 先に えらぶ）。HP が 少ない 時は 定食を 先に
  if (!on && (!bigFight(b, foes, fw) || c.hp < c.maxHp * R85A_AI.lowHp || !b.rng.chance(R85A_AI.big))) return null;
  const t = boss || foes.slice().sort((x, y) => y.hp - x.hp)[0];
  if (blade && (!sig || foes.length === 1 || (boss && foes.length <= 2 && b.rng.chance(TOUKA_AI.blade)))) return { type: 'ability', id: blade.id, target: t.id };
  return { type: 'ability', id: sig.id, target: t.id };
}
