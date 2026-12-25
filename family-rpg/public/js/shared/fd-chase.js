// 家族ダンジョン: にげる 物（小さな チョロマメ・主の チョロマル）の 動き。world/qv-scenes-fd.js が 使う（ほかの 物は 読まない）
//   ・近い 人から にげる。1人が 追うだけだと、追いつかれる 前に ぴょーんと 頭の 上を 飛びこえる
//   ・need 人で はさむ（囲む）と、あわてて 止まる（panic）。その 間に だれかが 触れば つかまる
//   ・長く 追われると だんだん つかれて 遅く なる（tire 0〜1）。1に なると 飛べない … 1人でも つかまる（終わらない 事が ない）
const TAU = Math.PI * 2;
export const RUN_KINDS = {
  mame: { speed: 5.0, calm: 2.0, see: 5.5, ring: 2.7, touch: 0.95, panic: 1700, tire: 45000, leap: 3.6 },
  tobi: { speed: 4.6, calm: 2.2, see: 6, ring: 2.8, touch: 1.0, panic: 1900, tire: 40000, leap: 4.2, hop: 2400 }, // トビマメ … よく はねる
  fake: { speed: 4.8, calm: 2, see: 7, ring: 0, touch: 0, panic: 0, tire: 1e9, leap: 0 }, // 主の 分身（さわると 消える）
  nushi: { speed: 5.7, calm: 1.6, see: 6.5, ring: 3.3, touch: 1.15, panic: 1900, tire: 70000, leap: 4.6 },
};
export const newRunner = (id, kind, x, y) => ({ id, kind, x, y, d: 'left', a: 0, z: 0, think: 0, cool: 1200, panic: 0, rest: 0, tire: 0, leap: null, face: '', got: false });

// 囲んで いるか: ring の 中の 人が need 人 いて、どの すきまも 大きすぎない
export function ringOf(r, people, K = RUN_KINDS[r.kind]) {
  const near = people.filter((p) => Math.hypot(p.x - r.x, p.y - r.y) <= K.ring);
  const as = near.map((p) => Math.atan2(p.y - r.y, p.x - r.x)).sort((a, b) => a - b);
  let gap = as.length < 2 ? TAU : 0;
  for (let i = 0; i < as.length && as.length > 1; i++) gap = Math.max(gap, i ? as[i] - as[i - 1] : as[0] + TAU - as[as.length - 1]);
  return { n: near.length, gap };
}
export const ringOk = (q, need) => q.n >= need && q.gap <= (need <= 2 ? 4.45 : 3.9);

const open = (free, x, y) => [[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.3], [0.3, 0.3]].every(([a, b]) => free(Math.floor(x + a), Math.floor(y + b)));
function land(r, from, dist, people, free, rng) { // 飛びこえた 先（いちばん 人から 遠い、あいて いる 所）
  let best = null, bs = -1;
  const a0 = Math.atan2(from.y - r.y, from.x - r.x);
  for (let i = 0; i < 12; i++) {
    const a = a0 + (i - 5.5) * 0.24, d = dist * (0.8 + rng() * 0.4), x = r.x + Math.cos(a) * d, y = r.y + Math.sin(a) * d;
    if (!open(free, x, y)) continue;
    const s = Math.min(6, ...people.map((p) => Math.hypot(p.x - x, p.y - y))) - Math.abs(i - 5.5) * 0.05;
    if (s > bs) { bs = s; best = { x, y }; }
  }
  return best;
}

// 1きざみ。{ need … 囲む 人数, alone … 1人だけで 遊んで いる, free(x, y), rng() }。つかまった 時は その 人を 返す。r.ev … 起きた 事（'panic'・'leap'）
export function stepRunner(r, dt, people, { need = 2, alone = false, free, rng = Math.random }) {
  const K = RUN_KINDS[r.kind];
  r.ev = '';
  if (r.leap) {
    const l = r.leap;
    l.t += dt;
    const q = Math.min(1, l.t / l.T);
    r.x = l.x0 + (l.x1 - l.x0) * q; r.y = l.y0 + (l.y1 - l.y0) * q; r.z = Math.sin(q * Math.PI) * 1.7;
    if (q >= 1) { r.leap = null; r.z = 0; }
    return null;
  }
  const by = people.map((p) => ({ p, d: Math.hypot(p.x - r.x, p.y - r.y) })).sort((a, b) => a.d - b.d), one = by[0];
  r.cool = Math.max(0, r.cool - dt);
  if (!one) { r.face = ''; return null; }
  if (one.d < K.see) r.tire = Math.min(1, r.tire + dt / (alone ? K.tire * 0.22 : K.tire));
  const out = r.tire >= 1;
  const jump = () => {
    const to = land(r, one.p, K.leap, people, free, rng);
    if (!to) return false;
    r.leap = { x0: r.x, y0: r.y, x1: to.x, y1: to.y, t: 0, T: 480 };
    r.d = to.x > r.x ? 'right' : 'left'; r.cool = 700 + 1200 * r.tire; r.panic = 0; r.rest = 0; r.face = ''; r.ev = 'leap';
    return true;
  };
  if (r.panic > 0) {
    r.panic -= dt;
    if (one.d <= K.touch) return one.p;
    if (r.panic <= 0) { r.panic = 0; r.calm = 900; if (!jump()) r.panic = 600; }
    return null;
  }
  r.calm = Math.max(0, (r.calm || 0) - dt);
  if (!r.calm && ringOk(ringOf(r, people, K), need)) { r.panic = K.panic; r.face = 'panic'; r.ev = 'panic'; return one.d <= K.touch ? one.p : null; }
  if (out && one.d <= K.touch) return one.p;
  if (!out && r.cool <= 0 && (one.d < 1.35 || (K.hop && one.d < K.see && rng() < dt / K.hop)) && jump()) return null;
  // どちらへ 走るか
  const scared = one.d < K.see;
  r.think -= dt;
  if (r.think <= 0) {
    r.think = scared ? 130 : 900;
    if (scared) {
      let bs = -99;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU, cx = Math.cos(a), cy = Math.sin(a);
        if (!open(free, r.x + cx * 0.4, r.y + cy * 0.4)) continue;
        let far = 0.4; while (far < 2.4 && open(free, r.x + cx * (far + 0.4), r.y + cy * (far + 0.4))) far += 0.4;
        const x = r.x + cx * Math.min(far, 1.6), y = r.y + cy * Math.min(far, 1.6);
        const ds = people.map((p) => Math.hypot(p.x - x, p.y - y)).sort((m, n) => m - n);
        const s = ds[0] + 0.25 * Math.min(5, ds[1] ?? 5) + far * 0.55 + Math.cos(a - r.a) * 0.3;
        if (s > bs) { bs = s; r.a = a; }
      }
      r.go = true;
    } else { r.a = rng() * TAU; r.go = rng() < 0.55; }
  }
  const v = (scared ? K.speed * (1 - 0.5 * r.tire) : K.calm) * dt / 1000;
  if (scared || r.go) {
    const nx = r.x + Math.cos(r.a) * v, ny = r.y + Math.sin(r.a) * v;
    if (open(free, nx, r.y)) r.x = nx; else r.think = Math.min(r.think, 30);
    if (open(free, r.x, ny)) r.y = ny; else r.think = Math.min(r.think, 30);
    if (Math.abs(Math.cos(r.a)) > 0.2) r.d = Math.cos(r.a) > 0 ? 'right' : 'left';
  }
  r.face = out || r.tire > 0.7 ? 'tired' : scared ? 'run' : one.d > K.see + 1.5 && !r.go ? 'tease' : '';
  return null;
}
