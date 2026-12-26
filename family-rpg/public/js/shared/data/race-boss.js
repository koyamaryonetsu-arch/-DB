// レース「ボスを抜く」: 5体の ボスの 走りと 技（絵は client/render/race-boss.js・決めるのは world/race.js）
//   pace … 速さの わりあい（2人の 時。1人 ふえる ごとに ＋1.2%）・bw … 体の 横の 半分（道の 半分 w の わりあい。道の 1/3〜1/2を ふさぐ）・every … 技の 間（ミリ秒）・acts … 技の じゅん
//   技の 前に、ふり向いて 体が 光る（WIND の 間）。その 間は 当たらない
//   だれかの 技が 当たると、おそくなって よろける（STAGGER）→ その あと 少しの 間は、おこって 技が きかない（ANGRY）
import { entAt } from './race-skills.js';
export const BOSSES = [
  { id: 'tiger', hue: 'earth', pace: 0.9, bw: 0.42, every: 7600, acts: ['trail', 'tail', 'fire'] },
  { id: 'flame', hue: 'fire', pace: 0.87, bw: 0.44, every: 7200, acts: ['fire', 'trail', 'fire', 'rain'] },
  { id: 'frost', hue: 'ice', pace: 0.823, bw: 0.46, every: 6900, acts: ['trail', 'fire', 'rain', 'fire'] },
  { id: 'ghost', hue: 'purple', pace: 0.795, bw: 0.5, every: 6600, acts: ['fire', 'rain', 'trail', 'fire'] },
  { id: 'storm', hue: 'bolt', pace: 0.727, bw: 0.5, every: 6200, acts: ['rain', 'fire', 'fire', 'trail', 'rain'] },
];
export const WIND = { trail: 700, fire: 900, rain: 700, tail: 850 }, STAGGER = 1700, ANGRY = 2600;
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
