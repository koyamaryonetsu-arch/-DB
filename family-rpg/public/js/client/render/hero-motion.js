// 主人公の なめらかな うごき（見本。ゲームからは まだ よばない）
//   paintHero(look, job, equip, dir, 0, res, { act, t, blink }) で つかう
//   act: 'idle'（立つ） | 'walk' | 'run' | 'swing'（右手の ぶきを ふる） | 'atk'（pose: render/hero-poses.js の 決まった 構え）  t: 0〜1  blink: 0 | 1（はんぶん） | 2（とじる）
//
// ・ほねぐみ（gait）: あしの つく 所・けり出し・ひざ・うで・こしと あたまの 上下を t から つづけて 計算する
// ・からだに おくれて つく もの（かみ・マント・スカート）は、職業ごとの 絵を さわらずに、
//   かたちの ざひょうを ぬる 直前に ずらす（MotionCanvas）。だから どの 職業・そうびにも 同じ しくみで きく
import { HeroCanvas } from './hero-raster.js';

const TAU = Math.PI * 2;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const sm = (v) => { v = cl(v); return v * v * (3 - 2 * v); };
const mix = (a, b, t) => a + (b - a) * t;
const mix2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

// えの まわりの よはく（マス）。ふつうの 32×42 より 広い（とびはねる・マントが なびく・剣を ふる）
export const MARGIN = { l: 5, t: 6, b: 2 };
export const MARGIN_SWING = { l: 14, t: 12, b: 4 };
export const MARGIN_ATK = { l: 24, t: 16, b: 8 }; // 腕を のばして 長い 武器を つき出す
export const marginOf = (act) => (act === 'swing' ? MARGIN_SWING : act === 'atk' ? MARGIN_ATK : MARGIN);

// ───────────── ずらしながら ぬる キャンバス ─────────────
export class MotionCanvas extends HeroCanvas {
  constructor(res, mg = MARGIN) {
    super(res, 32 + mg.l * 2, 42 + mg.t + mg.b);
    this.mg = mg;
    this.warp = null; // (X, Y: ひょうじの マス) → [dx, dy]
    this.spin = 0;
    this.setOff(0, 0);
  }
  // まるごと ずらす（ドットに そろえる。絵が にじまない）
  setOff(dx, dy) {
    const k = this.k;
    this.ox = this.mg.l + Math.round(dx * k) / k;
    this.oy = this.mg.t + Math.round(dy * k) / k;
  }
  // もとの ざひょうの 点を、しあがりで warp だけ ずれる ように なおす
  wp(p) {
    const T = this.T;
    const d = this.warp(this.tx(p[0]) - this.mg.l, this.ty(p[1]) - this.mg.t);
    return [p[0] + d[0] / (T ? T.sx : 1), p[1] + d[1] / (T ? T.sy : 1)];
  }
  // ながい へんは わって まげる
  wpts(pts, close, step = 1.6) {
    const out = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      out.push(this.wp(pts[i]));
      if (i === n - 1 && !close) break;
      const a = pts[i], b = pts[(i + 1) % n];
      const c = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
      for (let j = 1; j <= c; j++) out.push(this.wp(mix2(a, b, j / (c + 1))));
    }
    return out;
  }
  // もようも からだと いっしょに うごかす
  wtex(tex, x, y) {
    if (!tex) return tex;
    let dx = this.ox - this.mg.l, dy = this.oy - this.mg.t;
    if (this.warp) { const d = this.warp(this.tx(x) - this.mg.l, this.ty(y) - this.mg.t); dx += d[0]; dy += d[1]; }
    const ix0 = Math.round((dx + this.mg.l) * this.k), iy0 = Math.round((dy + this.mg.t) * this.k);
    return (ix, iy) => tex(Math.max(0, ix - ix0), Math.max(0, iy - iy0));
  }
  sphOf(o) {
    if (!o.sph || !this.warp) return o;
    const c = this.wp([o.sph[0], o.sph[1]]);
    return { ...o, sph: [c[0], c[1], o.sph[2], o.sph[3]] };
  }
  ell(cx, cy, rx, ry, m, o = {}) {
    if (o.tex) o = { ...o, tex: this.wtex(o.tex, cx, cy) };
    if (this.warp) {
      [cx, cy] = this.wp([cx, cy]);
      if (this.spin) o = { ...o, rot: (o.rot || 0) + this.spin };
    }
    super.ell(cx, cy, rx, ry, m, o);
  }
  poly(pts, m, o = {}) {
    if (o.tex) o = { ...o, tex: this.wtex(o.tex, pts[0][0], pts[0][1]) };
    if (this.warp) { o = this.sphOf(o); pts = this.wpts(pts, true); }
    super.poly(pts, m, o);
  }
  stroke(pts, rs, m, o = {}) {
    if (o.tex) o = { ...o, tex: this.wtex(o.tex, pts[0][0], pts[0][1]) };
    if (this.warp) { o = this.sphOf(o); pts = this.wpts(pts, false, 99); }
    super.stroke(pts, rs, m, o);
  }
  crease(pts, r, delta, o = {}) {
    if (this.warp) pts = this.wpts(pts, false);
    super.crease(pts, r, delta, o);
  }
  px(ix, iy, col) {
    if (this.warp) {
      const d = this.warp(ix / this.k - this.mg.l, iy / this.k - this.mg.t);
      ix += d[0] * this.k; iy += d[1] * this.k;
    }
    super.px(ix, iy, col);
  }
}

// ───────────── あし ─────────────
// p: その あしの 位相（0 = かかとが つく）  もどり: 前後 x・上がり up・つまさきの かたむき a・じく piv（0 つまさき 〜 1 かかと）
const GAIT = {
  walk: { A: 3.9, st: 0.6, lift: 1.3, toe: 0.75, heel: 0.32 },
  run: { A: 5.0, st: 0.4, lift: 3.0, toe: 1.15, heel: 0.12 },
};
function foot(p, G) {
  p = ((p % 1) + 1) % 1;
  if (p < G.st) {
    const q = p / G.st;
    let a = 0, piv = 0;
    if (q < 0.2) { a = -G.heel * (1 - q / 0.2); piv = 1; } else if (q > 0.62) { const e = (q - 0.62) / 0.38; a = G.toe * e * e; }
    return { x: G.A * (1 - 2 * q), up: 0, a, piv, down: true };
  }
  const q = (p - G.st) / (1 - G.st);
  const e = sm(q) * 0.7 + q * 0.3;
  return {
    x: -G.A + 2 * G.A * e, up: G.lift * Math.pow(Math.sin(Math.PI * Math.pow(q, 0.8)), 1.2),
    a: G.toe * Math.pow(1 - q, 1.4) * (1 + 0.6 * q) - G.heel * q * q, piv: sm(q), down: false,
  };
}
// 2つの ほねの まがる ところ。side: まがる むき（＋: まえ）
function ik(a, b, l1, l2, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6;
  const r = l1 / (l1 + l2);
  if (d >= l1 + l2 - 0.02) return [a[0] + dx * r, a[1] + dy * r];
  const t = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - t * t));
  return [a[0] + (dx / d) * t + (dy / d) * h * side, a[1] + (dy / d) * t - (dx / d) * h * side];
}

// ───────────── 剣を ふる（右手） ─────────────
// t → 手の いち と 剣の むき（ど）。よこ: かたから まえ・した へ、まえ: かたから そと・した へ
const KEY = [0, 0.18, 0.34, 0.5, 0.64, 0.82, 1];
const SW_BODY = { lean: [0, -1.1, -0.5, 1.9, 1.7, 0.7, 0], dip: [0, 0.1, -0.5, 0.9, 1.0, 0.4, 0], step: [0, -0.2, 0.6, 1, 1, 0.5, 0], twist: [0, -1, -0.6, 1, 1, 0.4, 0] };
const SW = {
  // 右むき（右手が てまえ）
  near: { ...SW_BODY, hand: [[3.5, 5.9], [-4.6, -1.4], [-1.2, -6.4], [6.4, 1.2], [4.8, 6.2], [3.9, 6.6], [3.5, 5.9]], ang: [-52, -168, -102, 8, 62, 10, -52] },
  // 左むき（右手が おく。あたまに かくれない ように 高く・遠くへ）
  far: { ...SW_BODY, hand: [[3.5, 5.9], [-6.2, -2.2], [0.6, -11.5], [6.6, 0.6], [4.8, 6.2], [3.9, 6.6], [3.5, 5.9]], ang: [-52, -160, -86, 8, 62, 10, -52] },
  front: { ...SW_BODY, lean: [0, -0.7, -0.3, 0.9, 1.0, 0.4, 0], hand: [[0.55, 7.0], [2.9, -2.2], [2.9, -5.4], [-3.4, 5.4], [-7.0, 6.4], [-3.2, 7.4], [0.55, 7.0]], ang: [-110, -146, -92, 20, 48, -24, -110] },
  // うしろむき: からだの むこうで ふる。ふり上げると あたまの 上に 見え、ふり下ろすと からだに かくれる
  // hand: [からだの まんなかから そとへ, たかさ]  ang: がめんの むき（ど）
  back: { ...SW_BODY, lean: [0, 0.6, 0.3, -0.7, -0.8, -0.3, 0], hand: [[2.6, 26.8], [6.4, 19.0], [2.6, 9.5], [-2.4, 21.0], [-2.4, 28.0], [0.6, 28.0], [2.6, 26.8]], ang: [-47, -60, -94, -196, -218, -130, -47] },
};
function key(list, t) {
  let i = 0;
  while (i < KEY.length - 2 && t >= KEY[i + 1]) i++;
  const q = sm((t - KEY[i]) / (KEY[i + 1] - KEY[i]));
  const a = list[i], b = list[i + 1];
  return Array.isArray(a) ? mix2(a, b, q) : mix(a, b, q);
}

// ───────────── くみたて ─────────────
// base: hero.js の pose（いまの 2まいの ほねぐみ。止まった ときの 形・もちかたの もとに つかう）
export function startMotion(M, dir, fem, res, base) {
  const act = M.act || 'idle';
  const t = (((M.t || 0) % 1) + 1) % 1;
  const side = dir === 'left' || dir === 'right';
  const PZ = act === 'atk' ? M.pose : null; // 決まった 構え（hero-poses.js）: 数を そのまま つかう
  const run = act === 'run', step = run || act === 'walk', swing = act === 'swing' || !!PZ;
  const G = GAIT[act] || GAIT.walk;
  const P = base(dir, 0, fem);
  const P0 = base(dir, 0, fem);
  if (side) { P0.bob = 0; }
  const F = P.facing || 1;
  const back = P.back;
  const S = PZ ? { lean: 0, dip: 0, step: 0, twist: 0, ...PZ } : side ? (F > 0 ? SW.near : SW.far) : back ? SW.back : SW.front;
  const at = PZ ? (v) => v : (list) => key(list, t);
  let base0 = null; // 'atk': 武器の 絵の もともとの むき（ど）。hero.js が 入れる

  // からだ ぜんたいの うごき（マス。ひょうじの 大きさ）
  const breath = act === 'idle' ? (1 - Math.cos(TAU * t)) / 2 : 0;
  const bobAt = (p) => (act === 'walk' ? 0.3 - 1.0 * (1 - Math.cos(2 * TAU * (p - 0.04))) / 2
    : run ? 0.7 - 1.9 * (1 - Math.cos(2 * TAU * (p - 0.15))) / 2
      : 0);
  let bob = bobAt(t);
  if (swing) bob = at(S.dip);
  const swayAt = (p) => (side || !step ? 0 : -(run ? 0.35 : 0.55) * Math.cos(TAU * (p - G.st / 2)));
  const sway = swayAt(t) + (swing && !side ? at(S.lean) * (back ? -1 : 1) * 0.8 : 0);
  // まえに たおれる（よこむき。こしから 上ほど 大きい）
  const lean = side ? (run ? 1.5 : act === 'walk' ? 0.35 : swing ? at(S.lean) : 0) : 0;

  // ── あし ──
  const bodyDx = side ? 0 : sway;
  const mkLeg = (L) => {
    const s = side ? 0 : L.s;
    const near = side ? L.near : true;
    // よこ: てまえの あし = t、おく = t+0.5。まえ・うしろ: がめん ひだり = t、みぎ = t+0.5
    const ph = t + (side ? (near ? 0 : 0.5) : (s < 0 ? 0 : 0.5));
    let f = step ? foot(ph, G) : { x: side ? (near ? 1.0 : -1.2) : 0, up: 0, a: 0, piv: 0, down: true };
    if (swing) {
      const st = at(S.step);
      // ふみこむ あし（ぶきと 反対がわ）が 前へ
      const lead = side ? near !== (F > 0) : (back ? s < 0 : s > 0);
      const lf = lead ? Math.sin(Math.PI * cl((t - 0.2) / 0.3)) * 0.9 : 0;
      if (PZ?.feet) { const [x, up, a = 0] = lead ? PZ.feet[0] : PZ.feet[1]; f = side ? { x, up, a, piv: 0, down: !up } : { x: x * 0.5, up, a: 0, piv: 0, down: !up }; } else f = side ? { x: f.x + (lead ? 1.9 : -1.9) * mix(0.35, 1, st), up: lf, a: lead ? 0 : 0.35 * st, piv: 0, down: true } : { x: (lead ? 2.0 : -1.4) * st, up: lf, a: 0, piv: 0, down: true };
    }
    const hipY = 30.4 + bob;
    if (side) {
      const fy = 39.7;
      const X = (u) => 16 + u * F;
      const pv = [f.x + mix(1.3, -1.5, f.piv), fy + 0.6];
      const ca = Math.cos(f.a), sa = Math.sin(f.a);
      // まわした あとの 点（かたむき a: ＋で かかとが 上がる）
      const rot = (u, y) => { const dx = (u - pv[0]) * 1.2, dy = y - pv[1]; return [pv[0] + (dx * ca - dy * sa) / 1.2, pv[1] + dx * sa + dy * ca - f.up]; };
      const an = rot(f.x - 0.6, fy - 1.1);
      const hip = [near ? 0.25 : -0.3, hipY];
      const kn = ik(hip, an, 4.4, 4.35, 1);
      return { near, s: L.s, hip: [X(hip[0]), hip[1]], knee: [X(kn[0]), kn[1]], ankle: [X(an[0]), an[1]], foot: [X(f.x), fy], up: f.up, ang: f.a * F, piv: [16 + (X(pv[0]) - 16) * 1.2, pv[1]], lift: f.up, fwd: f.x };
    }
    // まえ・うしろ: 前に 出た 足は 手前（まえむきなら 下・うしろむきなら 上）
    const z = f.x * (back ? -1 : 1);
    const x = 16 + s * (P.legX - (step ? (run ? 0.55 : 0.3) : 0));
    const y = z * 0.2 - f.up * 0.8 - (back ? 0 : Math.max(0, f.a) * 0.35);
    const hx = 16 + s * P.legX + bodyDx / 1.2;
    // もち上がった ひざは まえへ（まえむきは 少し 下がって 見え、つまって 見える）
    const kb = cl(f.up / 3) * 0.9;
    return { ...L, hip: [hx, hipY], knee: [mix(hx, x, 0.5) + s * (0.12 + kb * 0.35), mix(hipY, 38.5 + y, 0.53) + (back ? -kb * 0.2 : kb * 0.35)], ankle: [x + s * 0.08, 38.5 + y], foot: [x + s * 0.2, 39.5 + y], up: f.up, ang: 0, lift: f.up, fwd: f.x };
  };
  P.legs = P.legs.map(mkLeg);
  // さきに おくの 足（よこの ときは もとの 順の まま）
  if (!side) P.legs.sort((a, b) => a.foot[1] - b.foot[1]);

  // ── うで ──
  const armA = run ? 0.95 : 0.52;
  P.arms = P.arms.map((A) => {
    if (side) {
      const X = (u) => 16 + u * F;
      const ph = t + (A.near ? 0 : 0.5);
      let th = 0.06, fl = 0.3;
      if (step) {
        const c = -Math.cos(TAU * (ph - 0.03)); // ＋: まえ（同じ がわの 足と 反対）
        th = armA * c + (run ? -0.12 : 0.02);
        fl = run ? 1.35 + 0.25 * c : 0.28 + 0.3 * cl((c + 0.4) / 1.4);
      } else if (act === 'idle') { th = (A.near ? -0.05 : 0.12); fl = 0.28 + breath * 0.05; } else {
        th = -0.25 - 0.5 * at(S.twist); fl = 0.9; // ふる とき: 反対の うで
      }
      const sh = [-0.25, 22.7];
      if (PZ?.off) { // もう 片方の 手: 'grip' … 武器の 柄に そえる・[x, y] … かたから
        const q = PZ.off === 'grip' ? [PZ.hand[0] - Math.cos((PZ.ang * Math.PI) / 180) * 2.4, PZ.hand[1] - Math.sin((PZ.ang * Math.PI) / 180) * 2.4] : PZ.off, w = [q[0] * 0.86, q[1] * 0.86], e = ik([0, 0], w, 3.7, 3.2, q[1] < 0 ? 1 : -1);
        return { ...A, sh: [X(sh[0]), sh[1]], el: [X(sh[0] + e[0]), sh[1] + e[1]], wr: [X(sh[0] + w[0]), sh[1] + w[1]], hand: [X(sh[0] + q[0]), sh[1] + q[1]] };
      }
      const el = [sh[0] + Math.sin(th) * 3.4, sh[1] + Math.cos(th) * 3.65];
      const wr = [el[0] + Math.sin(th + fl) * 2.4, el[1] + Math.cos(th + fl) * 2.7];
      const hd = [el[0] + Math.sin(th + fl) * 3.1, el[1] + Math.cos(th + fl) * 3.6];
      return { ...A, sh: [X(sh[0]), sh[1]], el: [X(el[0]), el[1]], wr: [X(wr[0]), wr[1]], hand: [X(hd[0]), hd[1]] };
    }
    const s = A.s;
    const ph = t + (s < 0 ? 0 : 0.5);
    const fw = step ? -Math.cos(TAU * (ph - 0.03)) : 0;
    const out = { ...A };
    const [sx] = A.sh;
    if (!step) {
      const o = breath * 0.18;
      const tw = swing ? cl(-at(S.twist)) * 0.8 + cl(at(S.twist)) * 0.4 : 0;
      out.el = [sx + s * (0.95 + o + tw), 26.25]; out.wr = [sx + s * (1.15 + o * 1.2 + tw * 1.2), 28.95 - o * 0.6 - tw]; out.hand = [sx + s * (1.2 + o * 1.2 + tw * 1.2), 29.95 - o * 0.6 - tw * 1.2];
      return out;
    }
    const v = back ? -fw : fw; // ＋: 見る 人の ほうへ（下）
    const a = cl(fw), b = cl(-fw);
    if (run) {
      out.el = [sx + s * (1.25 - 0.2 * a + 0.25 * b), 25.9 - 0.5 * b];
      // うしろむきで 前へ ふった 手は からだに かくれるので、うちがわへ 入れない
      const n = back ? 0.15 : 1;
      out.wr = [sx + s * (0.9 - 1.5 * a * n + 0.4 * b), 27.6 - 1.5 * a - 0.4 * b + v * 0.4];
      out.hand = [sx + s * (0.7 - 2.1 * a * n + 0.4 * b), 28.0 - 2.0 * a - 0.5 * b + v * 0.4];
    } else {
      out.el = [sx + s * (1.0 - 0.1 * a + 0.1 * b), 26.2 + v * 0.12];
      out.wr = [sx + s * (1.15 - 0.55 * a * (back ? 0.3 : 1) + 0.05 * b), 28.8 + v * 0.4 - 0.2 * a];
      out.hand = [sx + s * (1.2 - 0.85 * a * (back ? 0.3 : 1) + 0.05 * b), 29.75 + v * 0.55 - 0.3 * a];
    }
    return out;
  });

  // ── ぶきの もちかた（止まった ときの 形 P0 に そろえて、手だけ うごく） ──
  let weaponRot = 0;
  P.carry = (a, long) => {
    if (back) return; // うしろむきは hold
    const i = P.arms.indexOf(a);
    const r = P0.arms[i];
    P0.carry(r, long);
    const c = step ? Math.sin(2 * TAU * t) : act === 'idle' ? -Math.cos(TAU * t) * 0.5 : 0;
    if (!swing) {
      const fw = step ? -Math.cos(TAU * (t + (side ? (a.near ? 0 : 0.5) : (a.s < 0 ? 0 : 0.5)))) : 0;
      const d = side ? [F * fw * (run ? 0.9 : 0.5), c * 0.25 - (run ? 0.6 : 0)] : [0, fw * (run ? 0.6 : 0.35) - (run ? 0.8 : 0)];
      a.el = [r.el[0] + d[0] * 0.5, r.el[1] + d[1] * 0.4];
      a.wr = [r.wr[0] + d[0] * 0.9, r.wr[1] + d[1] * 0.9];
      a.hand = [r.hand[0] + d[0], r.hand[1] + d[1]];
      weaponRot = (side ? F : -1) * (step ? (run ? 0.10 : 0.06) * Math.cos(TAU * t + 0.6) : 0.02 * c);
      return;
    }
    // ふる: かたからの いち
    const h = at(S.hand);
    const m = side ? F : -1;
    a.hand = [(side ? a.sh[0] : r.sh[0]) + h[0] * m, 22.7 + h[1]];
    const up = h[1] < 0;
    const loc = [(a.hand[0] - a.sh[0]) * m, h[1]];
    const wrL = [loc[0] * 0.86, loc[1] * 0.86];
    const el = ik([0, 0], wrL, 3.7, 3.2, side ? (up ? 1 : -1) : (loc[0] < -1 ? -1 : 1));
    a.el = [a.sh[0] + el[0] * m, a.sh[1] + el[1]];
    a.wr = [a.sh[0] + wrL[0] * m, a.sh[1] + wrL[1]];
    // 剣の むき: 絵の もともとの むき（hero-gear.js の もちかた。よこは 右むきで -52、まえは -110）との さ
    const d = ((at(S.ang) - (base0 ?? (side ? -52 : -110))) * Math.PI) / 180;
    weaponRot = side ? d * F : d;
  };

  // うしろむき: からだの まえ（むこうがわ）に かまえた うで。r: 止まった ときの 形
  const hold = (a, r, isWeapon) => {
    if (swing && isWeapon) {
      const h = at(S.hand), up = cl((24 - h[1]) / 12);
      a.hand = [16 + a.s * h[0], h[1]];
      a.el = [a.sh[0] + a.s * (0.75 + up * 0.5), 26.0 - up * 3.4];
      a.wr = mix2(a.el, a.hand, 0.72);
      weaponRot = ((at(S.ang) - (base0 ?? -47)) * Math.PI) / 180;
      return;
    }
    const c = step ? Math.sin(2 * TAU * t) : act === 'idle' ? -Math.cos(TAU * t) * 0.5 : 0;
    const fw = step ? -Math.cos(TAU * (t + (a.s < 0 ? 0 : 0.5))) : 0;
    const d = [a.s * fw * -0.25, c * 0.2 - fw * (run ? 0.6 : 0.3) - (run ? 0.6 : 0)];
    a.el = [r.el[0], r.el[1] + d[1] * 0.4];
    a.wr = [r.wr[0] + d[0] * 0.8, r.wr[1] + d[1] * 0.8];
    a.hand = [r.hand[0] + d[0], r.hand[1] + d[1]];
    if (isWeapon) weaponRot = step ? (run ? 0.1 : 0.06) * Math.cos(TAU * t + 0.6) : 0.02 * c;
  };

  // ── おくれて つく うごき ──
  const lag = 0.12;
  const dBob = bobAt(t - lag) - bobAt(t); // からだが 上がると、かみは おくれて 下に のこる
  const dSway = swayAt(t - lag) - swayAt(t);
  const w2 = Math.sin(2 * TAU * (t - 0.18));
  const twL = PZ ? S.flow || 0 : swing ? key(S.twist, cl(t - 0.13)) - at(S.twist) : 0; // ふりに おくれる
  const hairBack = side ? (run ? 1.7 : act === 'walk' ? 0.55 : swing ? -twL * 1.1 : 0) : 0;
  const bodyOff = [side ? 0 : sway, bob];
  const headOff = side ? [F * lean * 1.05, bob - breath * 0.5] : [sway * 0.9, bob - breath * 0.5 + (run ? 0.35 : 0)];
  const torsoW = (X, Y) => {
    const u = cl((31 - Y) / 10, 0, 1.1);
    const c = cl((29.5 - Y) / 8);
    return [F * lean * u + breath * (X - 16) * 0.035 * c, -breath * 0.45 * c];
  };
  const soft = (X, Y, amp) => {
    // あたまの まるの 外に 出た かみほど よく ゆれる。前がみの さきは ほんの すこし
    const u = X - 16, v = Y - 13.9;
    const r = Math.hypot(u, v * 0.97) - 9.6;
    let w = cl(r / 5, 0, 2.6);
    if (Math.abs(u) < 8 && v > -2.6 && v < 4.5) w = Math.max(w, 0.24 * cl((v + 2.6) / 3.2));
    if (v > 5) w = Math.max(w, cl((v - 5) / 4) * 0.5);
    if (!w) return [0, 0];
    const idle = act === 'idle' ? 0.34 * Math.sin(TAU * t - 0.9 - v * 0.05) : 0;
    let dx = side ? -F * (hairBack * cl(0.4 + v * 0.05, 0.3, 1.3) + (step ? (run ? 0.55 : 0.35) * w2 : 0) + idle) : dSway * 1.7 + idle + twL * (back ? -1 : 1);
    let dy = dBob * (run ? 0.8 : 1.0) - (run && v > 0 ? cl(r / 5) : 0);
    if (side && u * F > 4) dx *= 0.35;
    dx *= w * amp; dy *= w * amp;
    return [cl(dx, -4, 4), cl(dy, -2.2, 2.2)];
  };
  const capeW = (X, Y) => {
    const q = cl((Y - 22) / 13, 0, 1.15);
    const e = Math.pow(q, 1.4);
    const n = step ? 2 : 1;
    if (side) {
      const flow = run ? 4.6 : act === 'walk' ? 1.1 : swing ? -twL * 2.6 : -0.9;
      const wave = (run ? 1.0 : act === 'walk' ? 0.75 : 0.35) * Math.sin(n * TAU * t - q * 2.6);
      const up = (run ? 3.0 : act === 'walk' ? 0.35 : cl(-twL) * 1.2) + (step ? 0.35 : 0.1) * Math.sin(n * TAU * t - q * 2 - 1);
      const ed = cl((16 - X) * F / 5 + 0.4, 0.25, 1.1); // うしろの はし ほど
      return [F * lean * cl((31 - Y) / 10) - F * (flow + wave) * e * ed, -up * e * ed];
    }
    const x = (X - 16) / 8;
    const sw = dSway * 2.0 + (step ? (run ? 0.8 : 0.55) : 0.4) * Math.sin(TAU * t - q * 1.8) + twL * (back ? -1 : 1) * 1.8;
    const flare = ((run ? 1.2 : act === 'walk' ? 0.35 : 0) + (step ? 0.35 : 0.18) * Math.sin(2 * TAU * t - q * 2)) * x;
    const hem = Math.sin(TAU * (t + x * 0.55)) * (step ? 0.5 : 0.22) * q * q;
    return [(sw + flare) * e, (dBob * 0.8 - (run ? 1.5 : 0)) * e + hem];
  };
  const skirtW = (y0, y1) => (X, Y) => {
    const q = cl((Y - y0) / Math.max(1, y1 - y0), 0, 1.1);
    const e = q * q;
    if (side) {
      let lo = 0, hi = 0;
      const long = cl((y1 - 32) / 6);
      for (const L of P.legs) { const kx = (mix(L.knee[0], L.ankle[0], long) - 16) * F * 1.2; lo = Math.min(lo, kx); hi = Math.max(hi, kx); }
      const u = (X - 16) * F;
      const need = u > 0 ? Math.max(0, hi + 1.5 - 4.2) * cl(u / 4) : -Math.max(0, -lo + 1.5 - 4.2) * cl(-u / 4);
      return [F * (need * q + (step ? 0.45 : 0.15) * w2 * e - (run ? 0.8 : 0.28) * e), (dBob * 0.4 - (run ? 0.5 : 0)) * e];
    }
    const x = (X - 16) / 6;
    return [(dSway * 1.5 + (step ? 0.45 : 0.18) * Math.sin(TAU * t - 0.8)) * e + (step ? (run ? 0.7 : 0.2) * x * e : 0), dBob * 0.5 * e + (step ? 0.3 : 0.1) * Math.sin(TAU * (t + x * 0.4)) * e];
  };

  // 長い 武器の 先が えの はしを こえる ときは、そのぶん 立てる（reach: hero-gear.js の drawWeapon 'reach'）
  const inFrame = (a, hx, pts, ml) => {
    if (!step || !pts?.length) return a;
    const L = side && F < 0; // うしろむきは みぎの はし
    for (let i = 0; i < 16; i++) {
      const c = Math.cos(a), s = Math.sin(a);
      let over = 0, wy = 0;
      for (const [x, y] of pts) { const X = hx + x * c - y * s, o = L ? -ml + 0.9 - X : X - (32 + ml - 0.9); if (o > over) { over = o; wy = x * s + y * c; } }
      if (over <= 0) break;
      a += (L ? 1 : -1) * (wy < 0 ? 1 : -1) * Math.min(0.08, over / Math.max(3, Math.abs(wy)));
    }
    return a;
  };
  const restArm = (A) => P0.arms[P.arms.indexOf(A)] || A;
  // 盾の 所: 歩く・走る・ふる ときは うでより おちついて うごく（大きい 盾が 顔や 武器の 手に かぶらない。かばんは 手と いっしょ）
  // 回転切りの うしろ姿: 盾は むねの まえ（体の むこう）。そとへ 出しすぎない
  const shieldAt = (p0, p, A) => (!PZ ? mix2(p0, p, 0.45) : back ? [p[0] - A.s * 2.2, p[1]] : p);
  // 攻撃の 構え（よこむき）: 盾の うでは 体の まえに かまえた まま、すこしだけ うごく（武器の 手だけで ふる）
  const keepShield = (A) => {
    if (!PZ || !side) return;
    const r = restArm(A);
    for (const k of ['sh', 'el', 'wr', 'hand']) A[k] = mix2(r[k], A[k], 0.15);
  };
  return {
    P, P0, act, t, blink: M.blink || 0, side, run, step, swing, restArm, hold, keepShield,
    bodyOff, headOff, breath, lean, bob, sway, get weaponRot() { return weaponRot; }, twL,
    atk: !!PZ, aim(deg) { base0 = deg; },
    // 剣の さき（ひかりの あと を かく ため）: 手の いち と むき（ラジアン）
    grip: null,
    reach: null,
    // かく まえに よぶ: いまから かく ものの うごきかた
    group(cv, g, A = null, L = null) {
      cv.spin = 0;
      if (g === 'leg') { cv.warp = null; cv.setOff(0, 0); return; }
      if (g === 'foot') {
        // かかと・つまさきを じくに まわす（よこむき）
        cv.setOff(0, 0);
        if (!side || (!A.ang && !A.lift)) { cv.warp = null; return; }
        const c = Math.cos(A.ang), s = Math.sin(A.ang), [px, py] = A.piv;
        cv.warp = (X, Y) => { const dx = X - px, dy = Y - py; return [dx * c - dy * s - dx, dx * s + dy * c - dy - A.lift]; };
        cv.spin = A.ang;
        return;
      }
      if (g === 'head' || g === 'hair' || g === 'hat') {
        cv.setOff(headOff[0], headOff[1]);
        cv.warp = g === 'head' ? null : g === 'hair' ? (X, Y) => soft(X, Y, 1) : (X, Y) => soft(X, Y, 0.6);
        return;
      }
      cv.setOff(bodyOff[0], bodyOff[1]);
      if (g === 'cape') { cv.warp = capeW; return; }
      if (g === 'skirt') { const w = skirtW(L.y0, L.y1); cv.warp = (X, Y) => { const a = w(X, Y), b = torsoW(X, Y); return [a[0] + b[0], a[1] + b[1]]; }; return; }
      if (g === 'weapon' || g === 'shield') {
        const r = restArm(A);
        const mid = (a) => (g === 'weapon' ? a.hand : mix2(a.el, a.wr, 0.5));
        const T = cv.T;
        const f = (p) => [T ? T.ax + p[0] * T.sx : p[0], T ? T.ay + p[1] * T.sy : p[1]];
        const o = f(mid(r)), n0 = f(g === 'weapon' || L.kind === 'case' ? mid(A) : shieldAt(mid(r), mid(A), A)), w = torsoW(n0[0], n0[1]);
        const n = [n0[0] + w[0], n0[1] + w[1]];
        const a = g === 'weapon' ? inFrame(weaponRot, n[0] + bodyOff[0], this.reach, cv.mg.l) : 0, c = Math.cos(a), s = Math.sin(a);
        if (g === 'weapon' && (!PZ || A.right)) this.grip = { x: n[0] + bodyOff[0], y: n[1] + bodyOff[1], a: a + (base0 ?? (side ? (F > 0 ? -52 : 232) : back ? -47 : -110)) * Math.PI / 180 };
        cv.warp = (X, Y) => { const dx = X - o[0], dy = Y - o[1]; return [n[0] + dx * c - dy * s - X, n[1] + dx * s + dy * c - Y]; };
        cv.spin = a;
        return;
      }
      cv.warp = torsoW; // torso・arm
    },
  };
}

// とじた 目（どの 目の 形からも つくる）。b: 1 はんぶん・2 とじる
export function blinkArt(art, b) {
  if (!b) return art;
  const h = art.length, w = art[0].length;
  const cut = b >= 2 ? Math.ceil(h * 0.6) : Math.floor(h * 0.4);
  const span = Array.from({ length: w }, (_, i) => art.some((r) => r[i] !== '.' && r[i] !== 'L'));
  return art.map((r, j) => {
    if (j < cut) return '.'.repeat(w);
    if (j === cut) return span.map((v) => (v ? 'K' : '.')).join('');
    return b >= 2 ? '.'.repeat(w) : r;
  });
}

// ───────────── ふった 剣の ひかりの あと（しあげの あとの 絵に うすく かさねる） ─────────────
// grips: startMotion の grip（むかし → いま）  len: 剣の 長さ（マス）  under: 人の うしろに かく
export function swingTrail(img, grips, len, under = false, col = [226, 242, 255]) {
  const k = img.res / 2, { w, h, rgba, mg } = img;
  const n = grips.length - 1;
  const best = new Float32Array(w * h);
  // むかし → いま へ、剣の すじを ならべて ぬる（いまに 近いほど こい）
  for (let g = 0; g < n; g++) {
    const a = grips[g], b = grips[g + 1];
    let d = b.a - a.a;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    const N = Math.ceil(Math.abs(d) * len * k * 2.4) + 2;
    for (let i = 0; i <= N; i++) {
      const q = (g + i / N) / n, A = a.a + (d * i) / N, gx = mix(a.x, b.x, i / N), gy = mix(a.y, b.y, i / N);
      const r0 = mix(len * 0.9, len * 0.4, q), M = Math.ceil((len - r0) * k * 1.6);
      for (let j = 0; j <= M; j++) {
        const r = mix(r0, len, j / M), x = Math.floor((gx + mg.l + Math.cos(A) * r) * k), y = Math.floor((gy + mg.t + Math.sin(A) * r) * k);
        const al = 0.95 * Math.pow(q, 1.3) * (0.4 + 0.6 * (j / M));
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        if (al > best[y * w + x]) best[y * w + x] = al;
      }
    }
  }
  for (let i = 0; i < w * h; i++) {
    let al = Math.round(best[i] * 5) / 5; // だんだんに（ドット絵らしく）
    if (!al) continue;
    const o = i * 4, ba = rgba[o + 3] / 255;
    if (under) { if (ba > 0.99) continue; } else if (ba) al *= 0.45;
    const oa = al + ba * (1 - al);
    for (let c = 0; c < 3; c++) rgba[o + c] = (col[c] * al + rgba[o + c] * ba * (1 - al)) / oa;
    rgba[o + 3] = oa * 255;
  }
  return img;
}
