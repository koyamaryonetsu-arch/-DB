// 第119回 R8: ためた 気（c.ki）の 戦いの しくみ（data/ki-r119.js。docs/plan-r118-trim.md の「R8の 実装メモ」）
//   ・気を ためる: 伝説の超勇者の「気をためる」（battle-phantom-a.js の kiCharge）。0〜KI_MAX
//   ・ドラゴンボールの 攻撃の 技（kiBoosted）を 使うと、さいしょの ダメージの 部分に ki: KI_RATE を つけて 出す
//     （物理は battle-phantom-a.js の phantomAPhys が 気を 0 に して 強く する ＝ かめはめデインと 同じ）
//     元気玉（genki）は みんなの ゲージの 技なので、倍率（mult）に かけて 気を 0 に する（集める HP・だれも HP 1 より 下に ならない 所は そのまま）
//   ・battle.js の applyAbility の はじめで kiAbility を よぶ。multi の 技は 部分ごとに よばれる ので、さいしょの 物理の 部分で 気を 使い切る
//   ・クライアントに 見せる（kiPub）: ki … ためた 数（気を ためる 技を 覚えて いる 人は 0 でも のせる）・chargeX … 力を ためた 倍（気を高める など）
// サーバーでも ブラウザでも 使う（canvas・DOM なし）
import { ABILITIES } from './data/abilities.js?v=b5f13ce0e4e4';
import { KI_MAX, KI_RATE, kiBoosted, kiMult } from './data/ki-r119.js?v=b5f13ce0e4e4';

const partsOf = (e) => (e?.type === 'multi' ? e.parts || [] : [e || {}]);
let chargeIds = null;
// 気を ためる 技を 覚えて いるか
export function knowsKiCharge(c) {
  if (!chargeIds) chargeIds = new Set(Object.keys(ABILITIES).filter((id) => partsOf(ABILITIES[id]?.effect).some((p) => p.type === 'kiCharge')));
  return (c?.abilities || []).some((id) => chargeIds.has(id));
}

// applyAbility の はじめ（c.ki が ある 時）。へんじ: 出す 技（かえない 時は a の まま）
export function kiAbility(b, c, a, ev) {
  if (!(c?.ki > 0) || !kiBoosted(a)) return a;
  const eff = a.effect;
  if (eff?.type === 'phys' && !eff.ki) return { ...a, effect: { ...eff, ki: KI_RATE } };
  if (eff?.type === 'genki') {
    const lv = Math.max(0, Math.min(KI_MAX, c.ki));
    c.ki = 0;
    ev.ki = lv;
    ev.upd.push(c);
    ev.lines.push(`ためた気を、${lv}だんかいぶん全て解き放つ！`);
    return { ...a, effect: { ...eff, mult: (eff.mult ?? 1) * kiMult(lv) } };
  }
  return a;
}

// クライアントに 見せる（pub。味方だけ）
export function kiPub(c) {
  if (c?.side !== 'ally') return {};
  // 画面は 前の 中みに かさねる（client/battle.js の Object.assign）ので、味方には いつも のせる（ない 時は null・0）
  return {
    ki: c.ki > 0 || knowsKiCharge(c) ? Math.max(0, Math.min(KI_MAX, c.ki || 0)) : null,
    chargeX: c.charge > 1 ? Math.round(c.charge * 10) / 10 : 0,
  };
}
