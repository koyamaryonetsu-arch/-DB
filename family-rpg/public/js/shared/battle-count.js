// 「まだ 弱い 仲間」を、ボスの 人数の 手かげんで 数えない（第157回）
//   第3部からの ボスは、仲間なしの 1人・2人・3人だけの 時に やさしい 表（solo・bare）を 使う。Lv1 で 仲間に なった 魔物や、やとった ままの
//   酒場の 仲間が 1人 いるだけで、その 表が 消えて 勝てなく なって いた。まだ 弱い 仲間しか いない 時は、いない 時と 同じ 表に する
// ・見分け方は 1つ: 最大HP × 守り が、いちばん 強い 人（家族の キャラ）の WEAK_LINE より 小さい（育てた 仲間・転職した 仲間は 数える）
// ・数えない のは、仲間が みんな 弱い 時だけ。しっかりした 仲間が 1人でも いれば 今まで どおり
// ・第3部（c9〜c11）は 人が 1人の 時だけ。2人・3人の 表には 今より 強く なる 物が ある（はじまりの カビ など）
// ・自動の 人・仲間は、数えない 仲間を 生き返らせる ことに 手番を 使わない（すぐ 倒れて、くり返しに なる）。回復は する
export const WEAK_LINE = 0.34;
const tough = (a) => (a?.maxHp || 0) * (a?.dfn || 0);
const isPal = (a) => a.kind === 'support' || a.kind === 'monster';

// allies の 中の 弱い 仲間（数えない 人）。ない 時は null。act … ボスの 幕（9〜）
export function weakPals(allies, act = 12) {
  if (!Array.isArray(allies) || !(act >= 9)) return null;
  const pals = allies.filter(isPal), men = allies.filter((a) => a.kind === 'player');
  if (!pals.length || !men.length || men.length > (act < 12 ? 1 : 3)) return null;
  const line = Math.max(...men.map(tough)) * WEAK_LINE;
  return line > 0 && pals.every((a) => a.maxHp > 0 && a.dfn >= 0 && tough(a) < line) ? pals : null;
}
export function countedAllies(allies, act) {
  const w = weakPals(allies, act);
  return w ? allies.filter((a) => !w.includes(a)) : allies;
}
// ボスの 種の 名前から 幕（c9a_… → 9、c14d_… → 14。ほかは 0）
export const actOf = (sp) => Number(/^c(\d+)/.exec(sp || '')?.[1] || 0);
// しかけの 数を えらぶ 時に 見る 戦い（弱い 仲間が いない ように 見える。ほかは そのまま。弱い 仲間が いなければ b その もの）
const counts = new WeakMap();
export function counted(b, act) {
  const al = b?.allies;
  if (!Array.isArray(al) || b.weakCounted) return b;
  const key = `${act}|${al.map((a) => a.id).join()}`, hit = counts.get(b);
  if (hit?.key === key) return hit.v;
  const l = countedAllies(al, act), v = l === al ? b : Object.create(b, { allies: { value: l }, weakCounted: { value: true } });
  counts.set(b, { key, v });
  return v;
}
// 自動の えらび方（ai.js）: 倒れて いても 生き返らせない 仲間
export function skipRevive(b, x) {
  if (!isPal(x) || !b?.boss) return false;
  const act = Math.max(0, ...(b.enemies || []).map((e) => actOf(e.species)));
  const v = act >= 9 ? counted(b, act) : b;
  return v !== b && !v.allies.includes(x);
}
