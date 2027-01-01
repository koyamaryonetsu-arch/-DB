// レース「ボスを抜く」: 5体の ボスの 走りと 技（絵は client/render/race-boss.js・決めるのは world/race.js）
//   pace … 速さの わりあい（ミッションと 人数の 倍は paceOf）・bw … 体の 横の 半分（道の 半分 w の わりあい。道の 1/3〜1/2を ふさぐ）・every … 技の 間（ミリ秒）・acts … 技の じゅん
//   技の 前に、ふり向いて 体が 光る（WIND の 間）。その 間は 当たらない
//   だれかの 技が 当たると、おそくなって よろける（STAGGER）→ その あと 少しの 間は、おこって 技が きかない（ANGRY）
import { entAt } from './race-skills.js';
// ミッション（レースの 前に、えらぶ 人が きめる）。家族は 味方: 技も 体も 当たらない。助け方は 2つ
//   ・風よけ … 家族の すぐ 後ろ（LEE）は 速い ／ ・技 … 使うと、近く（AID_R。エースには ACE_R まで とどく）の 家族も AID_S 秒 加速。回って いる人・足止めの 人・道から 落ちた 人は、すぐ 立ち直る（いちばん 大きい 助け。その 時だけ、ゲージが HELP（半分）で 使える）
//   pace … ボスの 速さの 倍・need … 止める: 当てる 数（どちらも、1人の 練習・2人・3人・4人・5人の 時の、★ごと。tools/sim-race.mjs で はかって 合わせる）。1回 当たると STAGGER＋ANGRY の 間は きかず、その 間に 打つと 怒りが はじめから やり直しに なる。さいごの 1回は、ほかの 人も 当てるか 助けるかして いないと 数えない（1人の 連打では 止まらない）。1人の 練習は、近くで 使う 技の 職業でも とどく ように、ボスを おそく・数を 少なく
export const MISSIONS = {
  all: { name: '全員で抜く', line: '1人も残さず、ボスより先にゴールする', pace: [[0.9, 0.9, 0.9, 0.9, 0.9], [0.905, 0.91, 0.925, 0.905, 0.925], [0.915, 0.92, 0.945, 0.925, 0.935], [0.93, 0.935, 0.965, 0.945, 0.945], [0.94, 0.945, 0.985, 0.965, 0.955]] },
  ace: { name: 'エースを勝たせる', line: '選んだ1人を、家族みんなで先にゴールさせる', pace: [[0.93, 0.95, 0.97, 0.98, 0.98], [0.97, 1.01, 1.045, 1.075, 1.085], [1.06, 1.1, 1.12, 1.19, 1.2], [1.1, 1.115, 1.175, 1.28, 1.285], [1.14, 1.175, 1.235, 1.37, 1.38]] },
  stop: { name: 'みんなで止める', line: 'ボスがゴールする前に、技を何回も当てて止める', pace: [[0.92, 0.9, 0.87, 0.84, 0.8], [0.95, 1, 1, 1, 1], [1, 1, 1.03, 1.05, 1.03], [1, 1, 1.03, 1, 1], [1, 1, 1.08, 1, 1]], need: [[2, 2, 2, 2, 2], [3, 3, 4, 5, 6], [4, 5, 5, 7, 7], [4, 5, 6, 7, 9], [5, 6, 7, 8, 10]] },
};
export const LEE = [2.5, 28, 3], LEE_UP = 1.4, FILL = 3, HELP = 0.5, AID_R = 70, ACE_R = 400, AID_S = 1.2, SPIRIT_S = 3; // FILL … ゲージの たまる 早さ（競う 時の 倍。助け合いに 使う 分）・SPIRIT_S … 止める: ボスに 当たる 物の ない 技（立て直し・鼓舞）を 使った 後、体当たりが きく 秒
export const aided = (r) => { r.spin = r.slow = 0; r.gone = Math.min(r.gone, 1e-3); r.boost = Math.max(r.boost, AID_S); }; // 家族の 技の 風に のった 人
export const aidR = (opt, i) => (opt.mission === 'ace' && i === opt.ace ? ACE_R : AID_R); // i 番の 人へ、技の 助けが とどく 遠さ
const byCrew = (l, star, n) => l[Math.min(5, n) - 1][star - 1];
export const needOf = (star, n) => byCrew(MISSIONS.stop.need, star, n), paceOf = (mission, star, n) => byCrew(MISSIONS[mission].pace, star, n);
export const BOSSES = [
  { id: 'tiger', hue: 'earth', pace: 0.9, bw: 0.42, every: 5400, acts: ['trail', 'tail', 'fire'] },
  { id: 'flame', hue: 'fire', pace: 0.87, bw: 0.44, every: 5400, acts: ['fire', 'trail', 'fire', 'rain'] },
  { id: 'frost', hue: 'ice', pace: 0.823, bw: 0.46, every: 5600, acts: ['trail', 'fire', 'rain', 'fire'] },
  { id: 'ghost', hue: 'purple', pace: 0.795, bw: 0.5, every: 6600, acts: ['fire', 'rain', 'trail', 'fire'] },
  { id: 'storm', hue: 'bolt', pace: 0.727, bw: 0.5, every: 6200, acts: ['rain', 'fire', 'fire', 'trail', 'rain'] },
];
export const WIND = { trail: 700, fire: 900, rain: 700, tail: 850 }, STAGGER = 1700, ANGRY = 4500;
// 技の 物（ent の 形は data/race-skills.js と 同じ。by 'B'）。b … ボス { s, x, v }・list … ねらう 人 [[s, x, v]…]・pick … 0〜1の 数（だれが 見ても 同じ に なるよう サーバーが 送る）
export function bossEnts(star, act, n, t, b, w, list, pick) {
  const B = BOSSES[star - 1], at = t + WIND[act], s0 = b.s + (b.v * WIND[act]) / 1000, mk = (j, o) => ({ id: `B_${n}_${j}`, by: 'B', f: act, hue: B.hue, t: at, t0: at, x: 0, v: 0, rx: 1.5, rs: 2.4, kind: 'spin', ...o });
  const lanes = [-0.66, 0, 0.66].map((q) => q * w), open = Math.floor(pick * 3) % 3;
  if (act === 'fire') { // 3つの 列の うち 2つへ。前に いる 人には 追いかけて 飛ぶ
    const back = !list.length || list[0][0] < b.s + 2, one = (k, wait) => lanes.map((x, j) => (j === (open + k) % 3 ? null : mk(j + k * 3, { k: 'bolt', x: b.x, tx: x, s: s0 + (back ? -4 : 4), v: back ? 13 : b.v + 24, t: at + wait, t0: at + wait, t1: at + wait + 4200 }))).filter(Boolean);
    return star > 3 ? [...one(0, 0), ...one(1, 950)] : one(0, 0);
  }
  if (act === 'trail') return Array.from({ length: star > 2 ? 4 : 3 }, (_, j) => mk(j, { k: 'trap', s: s0 + (b.v * j * 330) / 1000 - 4, x: lanes[(open + j * 2) % 3] * 0.95, t: at + j * 330, t0: at + j * 330, t1: at + 7000, rx: 1.4, rs: 2 }));
  if (act === 'rain') return list.slice(0, 5).flatMap(([s, x, v], j) => (star > 4 ? [0, 1] : [0]).map((o) => mk(j * 2 + o, { k: 'sky', big: 1, t: t + 200, t0: at + 900 + o * 500, t1: at + 1200 + o * 500, s: s + o * 8, x: o ? -x * 0.8 : x, v, rx: 2.5, rs: 3.6 })));
  if (act === 'tail') { const side = list[0] && list[0][1] < b.x ? -1 : 1; return [mk(0, { k: 'tail', side, t: t, t1: at + 420, s: b.s, x: b.x, v: b.v, rx: w * 2, rs: 8 })]; }
  return [];
}
// しっぽ・つめ: ボスの 片がわ だけ
export function tailHits(e, t, r) { if (t < e.t0 || t > e.t1 || r.y > 1.5) return false; const p = entAt(e, t); return r.s > p.s - e.rs && r.s < p.s + 4 && (r.x - p.x) * e.side > -0.6; }
