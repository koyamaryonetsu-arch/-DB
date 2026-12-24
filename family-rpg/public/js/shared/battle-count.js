// 仲間を つれて 行った 方が 負けやすく なる ことを なくす（第157回）
//   第3部からの ボスは、仲間なしの 1人・2人・3人の 時に やさしい 表（solo・bare）を 使う。仲間が 1匹 いるだけで 4人用の 表に なり、
//   ひとりなら 勝てた 人が、仲間を つれると 勝てなく なって いた（Lv1 で 仲間に なった 魔物でも、よく 育てた 魔物 1匹でも）
// ・人数の 表を えらぶ 時は、戦える 人が 4人 そろうまで、家族の キャラだけを 数える（仲間は 強さに 関わらず いない ものと して 見る）
//   戦える 人 ＝ 家族の キャラ ＋ しっかりした 仲間。4人 そろって いれば 今まで どおり（転職した 酒場の 3人・人3人＋仲間1人 など）
// ・しっかりした 仲間 … 最大HP × 守り が、いちばん 強い 人（家族の キャラ）の SOLID_LINE 以上
// ・仲間なしの 表の 方が きびしい ボス（KEEP）は 今まで どおり（はじまりの カビの 3人 など）。test/weak-friend-r157.test.js が ぜんぶ 見る
// ・自動の 人・仲間は、しっかりして いない 仲間を 生き返らせる ことに 手番を 使わない（すぐ 倒れて、くり返しに なる）。回復は する
export const SOLID_LINE = 0.45;
const FULL = 4, FROM = 9; // 4人用の 表に なる 人数・c9（第3部）から
// 幕（c9a → '9a'）: 今まで どおりに する 家族の キャラの 数
const KEEP = { '9a': [2, 3], '9d': [3], '10a': [3], '10g': [3], '10r': [3], '10c': [3], '11a': [2] };

const tough = (a) => (a?.maxHp || 0) * (a?.dfn || 0);
const isPal = (a) => a.kind === 'support' || a.kind === 'monster';
const lineOf = (allies) => Math.max(0, ...allies.filter((a) => a.kind === 'player').map(tough)) * SOLID_LINE;
// しっかりした 仲間か（allies … その 戦いの 味方）
export const solidPal = (a, allies) => tough(a) >= lineOf(allies);

// 種の 名前から 幕（c9a_… → '9a'、c14d_… → '14d'。ほかは ''）
export const actOf = (sp) => { const m = /^c(\d+)([a-z]?)_/.exec(sp || ''); return m ? m[1] + m[2] : ''; };

// 表を えらぶ 時に 数える 味方。今まで どおりの 時は allies その もの
export function countedAllies(allies, act = '') {
  if (!Array.isArray(allies) || !(parseInt(act, 10) >= FROM)) return allies;
  const pals = allies.filter(isPal), men = allies.filter((a) => a.kind === 'player').length;
  if (!pals.length || !men || men >= FULL || KEEP[act]?.includes(men)) return allies;
  if (!(lineOf(allies) > 0) || pals.some((a) => !(a.maxHp > 0) || !Number.isFinite(a.dfn))) return allies; // 強さの ない 数えだけの 味方（テスト など）
  if (men + pals.filter((a) => solidPal(a, allies)).length >= FULL) return allies;
  return allies.filter((a) => !isPal(a));
}
// しかけの 数を えらぶ 時に 見る 戦い（数えない 仲間が いない ように 見える。ほかは そのまま。今まで どおりの 時は b その もの）
const seen = new WeakMap();
export function counted(b, act) {
  const al = b?.allies;
  if (!Array.isArray(al) || b.palsOut) return b;
  const key = `${act}|${al.map((a) => a.id).join()}`, hit = seen.get(b);
  if (hit?.key === key) return hit.v;
  const l = countedAllies(al, act), v = l === al ? b : Object.create(b, { allies: { value: l }, palsOut: { value: true } });
  seen.set(b, { key, v });
  return v;
}
// 自動の えらび方（ai.js）: 倒れて いても 生き返らせない 仲間（表を えらぶ 時に 数えて いない、しっかりして いない 仲間）
export function skipRevive(b, x) {
  if (!isPal(x) || !b?.boss) return false;
  const act = (b.enemies || []).map((e) => actOf(e.species)).sort((p, q) => parseInt(q || 0, 10) - parseInt(p || 0, 10))[0] || '';
  const al = b.allies;
  return countedAllies(al, act) !== al && !solidPal(x, al);
}
