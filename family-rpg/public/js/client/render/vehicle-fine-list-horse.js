// 馬の なかまの こまかい 絵（10とう。毛の 色だけで なく、たてがみ・馬具・顔つきを 1とうずつ かえる）
import {
  cloth6, fineMat, tone, gem6, mixC, shape, at, curve, lock, wing, batWing, wave, mix, dot, crest, tassel, motes, starPts, eye, TAU, INK,
} from './vehicle-fine-kit.js';
import { horse, coat, maneFront } from './vehicle-fine-horse.js';

const leather = tone('leather'), tan = tone('tan'), steel = tone('steel'), iron = tone('iron'), gold = tone('gold'), silver = tone('silver'), bronze = tone('bronze');
const white = fineMat({ r: ['#6a7098', '#a0a8ca', '#ccd4ea', '#edf1fb', '#ffffff', '#ffffff'], th: [-0.46, -0.16, 0.14, 0.5, 0.9], ln: '#56587e' });
const cream = fineMat({ r: ['#6e5a58', '#b09a8a', '#dccbb4', '#f6eedc', '#fffaf0', '#ffffff'], th: [-0.46, -0.16, 0.14, 0.5, 0.9], ln: '#5a4448' });
const whiteCoat = (w, muz) => ({ m: w, far: w === cream ? cloth6('#bba998') : cloth6('#a9b0cf'), muz: cloth6(muz), c: '#f0f0f8' });
const pinkIn = cloth6('#eaa2a8');

// 鳥の つばさ 1そろい（よこ: 人の せなかの うしろへ。まえ・うしろ: りょうがわへ）
function wings(w, o = {}) {
  const L = o.len || 26;
  const flap = (S, k = 0) => (o.base ?? -0.62) + wave(S.t, 0.05 + k) * (o.amp ?? 0.3);
  return {
    far: (cv, S, p) => wing(cv, [p[0] + 7.5, p[1] + 1], flap(S, 0.04) - 0.22, L * 0.94, 1, { ...w, m: w.far || w.m, m2: w.far2 || w.far || w.m2, m3: w.far2 || w.far || w.m3, tip: w.farTip || null, bias: -0.16 }),
    near: (cv, S, p) => wing(cv, [p[0] + 6, p[1] + 2.4], flap(S), L, 1, w),
    front: (cv, S, cx, y, v) => { for (const d of [-1, 1]) wing(cv, [cx + d * 6.5, y + (v === 'back' ? 1.5 : 0.5)], flap(S) - 0.06, L * 0.93, d, { ...w, sweep: 1.35 }); },
  };
}
const feathers = { m: white, m2: white, m3: white, far: cloth6('#aab4d6'), tip: cloth6('#a9cdf0') };

// ───── よろい馬 ─────
const A = { m: steel, trim: gold, blue: cloth6('#2f57a8'), red: cloth6('#c8303c'), red2: cloth6('#e85a50') };
function plume(cv, p, S, a, b, len = 9, n = 5, dir = 1) {
  for (let i = n - 1; i >= 0; i--) {
    const w = wave(S.t, -0.2 - i * 0.05) * 0.9, k = i / (n - 1);
    lock(cv, [p[0] + dir * k * 0.8, p[1]], [p[0] + dir * (1 + k * 2.4), p[1] - len * (0.95 - k * 0.3)], [p[0] + dir * (4.4 + k * 4 + w * 0.5), p[1] - len * (0.72 - k * 0.62) + w], 1.5, i % 2 ? a : b, { tip: 0.4, root: false, ol: i === n - 1 ? 'line' : 'soft', ease: 2 });
  }
}
const chanfronS = (m, trim, gem) => (cv, T) => {
  const id = cv.part({ ol: 'line' });
  cv.poly(T.all(shape([[4.4, -6.2], [6.2, -3.6], [3.4, -3.8], [0, -3.9], [-2.4, -2.6], [-3.6, 0.8], [-4.8, 2.6], [-8, 4.6], [-9.6, 3], [-6, -1], [-2.8, -4.6], [0.6, -6.2]], 4)), m, { n: 'bevel', bw: 1.3 });
  cv.part({ ol: 'none', clip: id, cast: false });
  cv.stroke(T.all(curve([[5.6, -3.6], [0, -4], [-2.6, -2.5], [-3.7, 0.9], [-5, 2.7], [-8.2, 4.6]], 4)), 0.42, trim, { n: [-0.2, -0.3] });
  for (const q of [[-7.8, 3.2], [-5.4, 0], [2.4, -5]]) { const p = T(q); cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1], 0.45, 0.45, trim); }
  if (gem) { const p = T([-2, -4]); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 1.2, 1.2, gem); }
};
const chanfronF = (m, trim, gem) => (cv, T) => {
  const id = cv.part({ ol: 'line' });
  cv.poly(T.all(shape([[0, -9.4], [3.4, -7.6], [4.6, -5.4], [2.6, -4.6], [2.1, 0], [2.8, 4.6], [3, 7.6], [0, 9.8], [-3, 7.6], [-2.8, 4.6], [-2.1, 0], [-2.6, -4.6], [-4.6, -5.4], [-3.4, -7.6]], 3)), m, { n: 'bevel', bw: 1.4 });
  cv.crease(T.all([[0, -8], [0, 9]]), 0.25, 0.5, { parts: [id] });
  cv.part({ ol: 'none', clip: id, cast: false });
  for (const d of [-1, 1]) cv.stroke(T.all(curve([[d * 4.6, -5.4], [d * 2.5, -4.5], [d * 2, 0], [d * 2.7, 4.6], [d * 2.9, 7.6], [0, 9.8]], 4)), 0.42, trim, { n: [-0.2, -0.3] });
  if (gem) { const p = T([0, -5.4]); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 1.5, 1.6, gem); }
};
// 板を ならべた よろいの たれ
function skirtSide(cv, x0, x1, y0, y1, m, trim, n) {
  const w = (x1 - x0) / n;
  for (let i = n - 1; i >= 0; i--) {
    const x = x0 + i * w;
    const id = cv.part({ ol: 'line' });
    cv.poly([[x, y0], [x + w + 0.5, y0], [x + w + 0.7, y1 - 0.8], [x + w * 0.5 + 0.2, y1 + 0.5], [x - 0.2, y1 - 0.8]], m, { n: 'bevel', bw: 0.9, tilt: [-0.05, -0.1] });
    cv.part({ ol: 'none', clip: id, cast: false });
    cv.stroke([[x - 0.2, y1 - 0.9], [x + w * 0.5 + 0.2, y1 + 0.3], [x + w + 0.7, y1 - 0.9]], 0.5, trim, { n: [-0.1, -0.3] });
    cv.part({ ol: 'none', cast: false }); cv.ell(x + w * 0.5, y0 + 1.4, 0.4, 0.4, trim);
  }
}
const armorHorse = (() => {
  const mane = cloth6('#2c2838'), mane2 = cloth6('#403a52'), g = gem6('#d83a48');
  return horse({
    coat: coat('#6a6678', { muzzle: '#46414f' }), mane, mane2, iris: ['#4a2408', '#b8641c', '#ffc65a'], lid: 0.24, tilt: 0.16, lash: false, feather: mane2, hoof: cloth6('#38323e'), shoe: steel,
    maneStyle: 'short', maneLen: 0.9, tailLen: 0.95, bridle: { m: leather, metal: gold },
    saddle: { pad: A.blue, seat: leather, trim: gold, strap: leather, w: 6.6, h: 10, mark: (x, y) => crest(cv0.c, x + 2.2, y + 2, 1.15, cloth6('#a92836')) },
    mask: chanfronS(steel, gold, g), maskF: chanfronF(steel, gold, g),
    body(cv, S, id, y) { cv0.c = cv; },
    neck(cv, S, id, nk, y) {
      // くびの よろい（かさなる 板）
      for (let i = 4; i >= 0; i--) {
        const u = i / 4, x = mix(nk.x + 7.4, 23.5, u), yy = mix(nk.y + 1, y - 6.5, u), r = mix(3.2, 5.4, u);
        const k = cv.part({ ol: 'line' });
        cv.poly(shape([[x - r * 0.2, yy - r * 0.95], [x + r * 0.72, yy - r * 0.7], [x + r * 0.5, yy + r * 0.2], [x - r * 0.5, yy + r * 0.95], [x - r * 1.05, yy + r * 0.62], [x - r * 0.62, yy - r * 0.1]], 3), steel, { n: 'sphere', cx: 0.9 });
        cv.part({ ol: 'none', clip: k, cast: false });
        cv.stroke([[x + r * 0.55, yy + r * 0.15], [x - r * 0.5, yy + r * 0.9], [x - r * 1.05, yy + r * 0.6]], 0.36, gold, { n: [-0.2, -0.3] });
      }
    },
    tack(cv, S, y) {
      cv0.c = cv;
      skirtSide(cv, 40.4, 53, y - 5.4, y + 6.2, steel, gold, 4);
      cv.part({ ol: 'line' }); cv.poly(shape([[40, y - 7.4], [47, y - 8.4], [53, y - 4], [53.2, y - 1.8], [46, y - 3], [40, y - 2.6]], 3), steel, { n: 'sphere' });
      skirtSide(cv, 17, 28, y - 1.4, y + 7, steel, gold, 4);
      const k = cv.part({ ol: 'line' }); cv.poly(shape([[16.4, y - 3.6], [22, y - 5], [28, y - 5.6], [28.4, y - 1], [22, y + 0.6], [16.6, y + 0.4]], 3), steel, { n: 'sphere' });
      cv.part({ ol: 'none', clip: k, cast: false }); cv.stroke(curve([[28.4, y - 1], [22, y + 0.4], [16.4, y + 0.2]], 4), 0.5, gold, { n: [-0.2, -0.3] });
    },
    maneF: maneFront({ mane, mane2, len: 0.7, fore: [] }),
    chest(cv, S, id, cx, y) {
      for (const [r, yy] of [[10.6, 4.6], [10.2, 0.6]]) { const k = cv.part({ ol: 'line' }); cv.poly(shape([[cx - r, y + yy - 4.6], [cx, y + yy - 2.6], [cx + r, y + yy - 4.6], [cx + r, y + yy + 0.6], [cx, y + yy + 4.6], [cx - r, y + yy + 0.6]], 3), steel, { n: 'sphere' }); cv.part({ ol: 'none', clip: k, cast: false }); cv.stroke(curve([[cx - r, y + yy + 0.5], [cx, y + yy + 4.4], [cx + r, y + yy + 0.5]], 5), 0.55, gold, { n: [-0.1, -0.3] }); }
    },
    backF(cv, S, cx, y) { for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[cx + d * 8, y - 5], [cx + d * 13.4, y - 2], [cx + d * 13.8, y + 6], [cx + d * 9, y + 7.4]], 3), steel, { n: 'sphere' }); } },
    rump(cv, S, id, cx, y) {
      for (const d of [-1, 1]) for (const k of [1, 0]) { const q = cv.part({ ol: 'line' }); const P = [[cx + d * 1.2, y - 6 + k * 5], [cx + d * 7, y - 6.6 + k * 5], [cx + d * 12, y - 2.4 + k * 5], [cx + d * 12.2, y + 2 + k * 4.4], [cx + d * 7, y + 2.4 + k * 4.8], [cx + d * 1.2, y + 1 + k * 5]]; cv.poly(shape(P, 3), steel, { n: 'sphere' }); cv.part({ ol: 'none', clip: q, cast: false }); cv.stroke(curve([P[3], P[4], P[5]], 4), 0.5, gold, { n: [-0.1, -0.3] }); }
    },
    headX(cv, T, S) { cv.part({ ol: 'line' }); const a = T([-1.6, -5.2]), b = T([-4.6, -11.4]); cv.stroke([a, b], [0.95, 0.15], gold); plume(cv, T([5.4, -6.6]), S, A.red, A.red2, 9.5, 5, 1); },
    headF(cv, T, S) { plume(cv, T([0.6, -8.4]), S, A.red, A.red2, 7, 5, 1); cv.part({ ol: 'line' }); cv.stroke([T([0, -7]), T([0, -13])], [1, 0.15], gold); },
  });
})();

// ───── 天馬 ─────
const pegasus = (() => {
  const mane = cloth6('#8ec4f0'), mane2 = cloth6('#c2e4fb');
  return horse({
    coat: whiteCoat(white, '#e6c4c6'), dark: '#5a3a50', mane, mane2, iris: ['#1c3a86', '#3f7fd6', '#a6e0ff'], lid: 0.08, earIn: pinkIn, hoof: cloth6('#c9a452'), sock: null,
    fly: true, wide: 6, fw: 64, maneLen: 1.15, tailLen: 1.12, bridle: { m: gold, metal: gold, gem: '#3aa0e8' }, breast: gold, crupper: gold,
    saddle: { pad: cloth6('#f3f6ff'), seat: cloth6('#5b86c8'), trim: gold, strap: gold, metal: gold },
    wings: wings(feathers), maneF: maneFront({ mane, mane2, len: 1.1 }),
    fx(g, v, S, l) { if (l === 'over') motes(g, S, v === 'side' ? 76 : 64, 46, ['#fff0a0', '#ffffff', '#c8ecff']); },
  });
})();

// ───── 水の馬 ─────
const waterHorse = (() => {
  const body = fineMat({ r: ['#0f3f86', '#1f6cc0', '#3f9fe4', '#74c8f6', '#b4ecff', '#ffffff'], th: [-0.4, -0.02, 0.4, 0.72, 0.92], ln: '#10346e' });
  const far = cloth6('#2f78bc'), foam = fineMat({ r: ['#3d86c8', '#7cc4ee', '#b4e6fb', '#def6ff', '#ffffff', '#ffffff'], ln: '#2a6cae' }), wat = cloth6('#4fb2ee');
  // うずまく 水の たてがみ
  const curl = (cv, x, y, r, d, m, S, k) => {
    const w = wave(S.t, k) * 0.4, pts = [];
    for (let i = 0; i <= 12; i++) { const a = -2.4 + i * 0.42, q = r * (1.25 - i * 0.075); pts.push([x + d * (Math.cos(a) * q + r * 0.6) + w, y + Math.sin(a) * q]); }
    cv.part({ ol: 'line', cast: true });
    cv.stroke(pts, pts.map((_, i) => mix(r * 0.5, r * 0.14, i / 12)), m);
  };
  const bubbles = (cv, list, id) => { for (const [x, y, r] of list) { cv.glaze(x, y, r, r, '#e8fbff', 0.5, { parts: [id] }); cv.glaze(x + r * 0.2, y + r * 0.25, r * 0.65, r * 0.65, '#3f9fe4', 0.75, { parts: [id] }); } };
  return horse({
    coat: { m: body, far, muz: cloth6('#6cc4f4'), c: '#4aa8ea' }, dark: '#0c2c66', mane: wat, mane2: foam, earIn: cloth6('#a8ecff'), iris: ['#0a2a6a', '#12b0c8', '#b0fff0'], eye: { white: '#eaffff' }, lash: true,
    hoof: foam, sock: foam, maneStyle: 'none', fore: false, bridle: { m: silver, metal: silver, gem: '#4fe0e0' }, breast: silver,
    saddle: { pad: cloth6('#e8f8ff'), seat: cloth6('#2a62b0'), trim: silver, strap: silver, metal: silver },
    tail: 'none',
    body(cv, S, id, y) { bubbles(cv, [[29, y + 3, 1.1], [33, y - 1.6, 0.8], [43.5, y + 3.4, 1.2], [48.6, y - 3, 0.8], [25, y - 2, 0.7], [38.5, y + 4.4, 0.7]], id); },
    behind(cv, S, v, cx, y) {
      if (v === 'side') { const p = [51, 28]; const w = wave(S.t, -0.3); for (let i = 0; i < 4; i++) lock(cv, [p[0], p[1] - 1 + i], [p[0] + 7, p[1] - 4 + i * 2 + w], [p[0] + 11.5 - i * 0.6, p[1] + 6 + i * 2.6 + w * 1.6], 2.5, i % 2 ? foam : wat, { tip: 0.6, ol: i ? 'soft' : 'line' }); curl(cv, p[0] + 9.4, p[1] + 13, 2.8, 1, foam, S, 0.1); curl(cv, p[0] + 11.4, p[1] + 7.6, 2.2, 1, foam, S, 0.3); }
      else for (const d of [-1, 1]) { curl(cv, cx + d * 9.6, y - 5.5, 3.4, d, foam, S, 0.2); curl(cv, cx + d * 10.8, y + 1, 3, d, wat, S, 0.5); curl(cv, cx + d * 11, y + 7, 2.4, d, foam, S, 0.8); }
    },
    headX(cv, T, S) { [[5.4, -6.6, 2.6], [8.8, -3.8, 3], [10.6, 0.6, 3], [12.6, 5, 2.8], [14.6, 9, 2.6]].reverse().forEach(([x, y, r], i) => { const p = T([x, y]); curl(cv, p[0], p[1], r, 1, i % 2 ? wat : foam, S, i * 0.16); }); const q = T([1.4, -6]); curl(cv, q[0], q[1], 1.9, -1, foam, S, 0.4); },
    headF(cv, T, S) { for (const [x, y, r, d, m] of [[2.4, -8, 2.3, 1, wat], [-2.2, -8, 2.4, -1, foam]]) { const p = T([x, y]); curl(cv, p[0], p[1], r, d, m, S, 0.4 + x * 0.05); } cv.part({ ol: 'line' }); const p = T([0, -5]); cv.ell(p[0], p[1], 1.3, 1.6, gem6('#4fe0e0')); },
    over(cv, S, v, y, cx) { if (v === 'back') { const w = wave(S.t, -0.2); for (let i = 0; i < 5; i++) lock(cv, [cx + (i - 2) * 0.4, y - 2.4], [cx + (i - 2) * 2.2 + w * 0.6, y + 5], [cx + (i - 2) * 1.8 + w * 2, y + 12.4 - Math.abs(i - 2)], 2.1, i % 2 ? foam : wat, { tip: 0.6, ol: i ? 'soft' : 'line' }); curl(cv, cx - 1.6 + w, y + 12.6, 2.4, -1, foam, S, 0); curl(cv, cx + 1.8 + w, y + 12.2, 2.2, 1, foam, S, 0.3); } },
    fx(g, v, S, l) {
      if (l !== 'over') return;
      const w = v === 'side' ? 64 : 36;
      for (let i = 0; i < 14; i++) { const p = (S.t + i * 0.29) % 1, x = ((i * 0.618) % 1) * w * 1.1 - 2 + p * 5, y = 50 - Math.sin(p * Math.PI) * (4 + (i % 4) * 2); g.ell(x, y, 0.62, 0.72, i % 3 ? '#d8f6ff' : '#7cd0f8', 0.95); g.ell(x - 0.2, y - 0.25, 0.25, 0.25, '#ffffff', 1); }
    },
  });
})();

// ───── 白馬（上様の 馬） ─────
const whiteHorse = (() => {
  const mane = cloth6('#a9acc4'), mane2 = cloth6('#d6d9e8'), red = cloth6('#cf2f3c'), black = fineMat({ r: ['#0c0a14', '#1c1826', '#2e2838', '#453d52', '#7a7088', '#d8cfe0'], th: [-0.3, 0.1, 0.5, 0.78, 0.93], ln: '#0a0812' });
  const bow = (cv, x, y, s) => { for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[x, y], [x + d * 1.9 * s, y - 1.3 * s], [x + d * 2.1 * s, y + 0.9 * s]], 3), red); } cv.part({ ol: 'line', cast: false }); cv.ell(x, y, 0.75 * s, 0.75 * s, gold); };
  return horse({
    coat: whiteCoat(white, '#b9a4ae'), dark: '#4a3444', mane, mane2, iris: ['#1a1220', '#43303e', '#8a6a70'], lid: 0.2, tilt: 0.12, lash: false, hoof: cloth6('#5a5262'),
    maneStyle: 'none', tailM: mane2, tailM2: mane, bridle: { m: red, metal: gold }, crupper: red,
    saddle: { pad: black, seat: black, trim: gold, strap: red, metal: gold, h: 9.6, mark: (x, y, id) => { void id; } },
    body(cv, S, id, y) { for (const [x, yy, r] of [[45, y - 4, 1.5], [48.6, y - 1.6, 1.3], [46.4, y + 1, 1.4], [43.6, y + 0.4, 1.1], [49.6, y + 1.8, 1], [24, y - 1.6, 1.2], [22, y + 1.6, 1]]) cv.glaze(x, yy, r, r * 0.9, '#aeb6d2', 0.45); },
    headX(cv, T, S) {
      // みじかく そろえて むすんだ たてがみ
      const nk = [[5.4, -6.4], [8.8, -4.4], [11.6, -1], [14, 3], [16.4, 7]];
      for (let i = 4; i >= 0; i--) { const p = T(nk[i]), w = wave(S.t, -i * 0.12) * 0.7; for (const k of [-1, 1]) lock(cv, p, [p[0] + 2.4, p[1] - 1.6 + k], [p[0] + 4.2 + w * 0.4, p[1] + 1.2 + k * 1.3 + w], 1.25, k > 0 ? mane : mane2, { tip: 0.6 }); cv.part({ ol: 'line' }); cv.ell(p[0] + 0.8, p[1] + 0.2, 0.85, 0.95, red); }
      const q = T([3.8, 4.6]); tassel(cv, q[0] - 1, q[1] + 1.4, 6.4, red, gold, wave(S.t, 0.1) * 1.2 + 0.6);
    },
    tack(cv, S, y) {
      cv.part({ ol: 'line' }); cv.stroke(curve([[40, y - 5], [46, y - 1.8], [52.4, y - 2]], 4), 0.7, red, { n: [-0.2, -0.3] });
      for (const [x, yy, l] of [[43.4, y - 3, 7.6], [47.8, y - 1.6, 7.2], [51.6, y - 1.6, 6.4]]) tassel(cv, x, yy, l, red, gold, wave(S.t, x * 0.05) * 1.1 + 0.6);
      cv.part({ ol: 'line' }); cv.stroke(curve([[28, y - 3], [23, y + 0.6], [17.6, y - 0.4]], 4), 0.7, red, { n: [-0.2, -0.3] });
      for (const [x, yy, l] of [[26, y - 1, 6.6], [22.4, y + 0.6, 7], [18.8, y, 6.4]]) tassel(cv, x, yy, l, red, gold, wave(S.t, x * 0.05) * 1.1 + 0.6);
    },
    over(cv, S, v, y, cx) {
      if (v === 'side') { cv.part({ ol: 'line' }); cv.ell(37.6, y - 0.6, 3.2, 3.2, gold); cv.part({ ol: 'none', cast: false }); cv.ell(37.6, y - 0.6, 2.6, 2.6, black, { n: 'flat' }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(37.6, y - 0.6, 2.2), gold, { n: [-0.3, -0.5] }); }
      if (v === 'back') for (const d of [-1, 1]) for (const k of [0, 1]) tassel(cv, cx + d * (5.2 + k * 4), y - 1.6 - k * 0.6, 7.4, red, gold, wave(S.t, k * 0.3) * 0.8);
    },
    chest(cv, S, id, cx, y) { for (const d of [-1, 1]) for (const k of [1, 0]) tassel(cv, cx + d * (6.4 + k * 3.2), y + 2.4 - k * 2, 8.4, red, gold, wave(S.t, k * 0.3 + d * 0.1) * 0.8); },
    backF(cv, S, cx, y) { for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(cx + d * 12.6, y + 1, 3.4, 5, black); cv.part({ ol: 'none', cast: false }); cv.stroke(curve([[cx + d * 12.6 - 3, y + 3.6], [cx + d * 12.6, y + 5.8], [cx + d * 12.6 + 3, y + 3.6]], 4), 0.5, gold); } },
    maneF: (cv, T, S, l) => { if (l === 'back') return; const p = T([0, -8.2]); for (const [k, m] of [[-1, mane], [1, mane2], [0, mane2]]) lock(cv, p, [p[0] + k * 1.6, p[1] - 4.4], [p[0] + k * 3.6 + wave(S.t, 0.2) * 0.5, p[1] - 4.4 + Math.abs(k) * 2], 1.5, m, { tip: 0.6, ol: 'line' }); bow(cv, p[0], p[1] + 0.6, 1.25); },
  });
})();

// ───── 勇者の天馬 ─────
const heroPegasus = (() => {
  const mane = cloth6('#e8a62c'), mane2 = cloth6('#fbd56a'), blue = cloth6('#2450c0'), ruby = gem6('#e03048');
  const cape = (cv, pts, id0) => { const id = cv.part({ ol: 'line' }); const P = shape(pts, 4); cv.poly(P, blue, { cx: 0.6, cy: 0.5 }); void id0; return [id, P]; };
  // ひたいの つばさかざり
  const winglet = (cv, p, d, s, S) => { for (let i = 3; i >= 0; i--) { const a = -1.35 + i * 0.36 + wave(S.t, 0.1) * 0.04, L = (6.6 - i * 1) * s; lock(cv, p, [p[0] + d * Math.cos(a) * L * 0.55, p[1] + Math.sin(a) * L * 0.7], [p[0] + d * Math.cos(a + 0.22) * L, p[1] + Math.sin(a + 0.22) * L], 1.05 * s, i % 2 ? gold : cream, { tip: 0.3, ol: 'line', root: false }); } };
  return horse({
    coat: whiteCoat(cream, '#e2bfae'), dark: '#5a3038', mane, mane2, iris: ['#0e2a78', '#2468d8', '#8cd4ff'], lid: 0.2, tilt: 0.2, lash: false, earIn: pinkIn, hoof: gold, shoe: ruby && gold, sock: gold,
    fly: true, wide: 6, fw: 64, maneStyle: 'wild', maneLen: 1.3, tailLen: 1.15, bridle: { m: gold, metal: gold },
    saddle: { pad: blue, seat: cloth6('#c02c3c'), trim: gold, strap: gold, metal: gold },
    wings: wings({ m: cream, m2: white, m3: gold, far: cloth6('#c8b48c'), tip: cloth6('#f4b83c') }, { len: 28, base: -0.7 }),
    mask: chanfronS(gold, cream, ruby), maskF: chanfronF(gold, cream, ruby),
    tack(cv, S, y) {
      const w = wave(S.t, -0.3), w2 = wave(S.t, -0.5);
      const [id, P] = cape(cv, [[38, y - 7.6], [46, y - 8.4], [53, y - 4.6], [56.6, y + 1 + w2 * 0.6], [58, y + 7 + w], [53, y + 6.4 + w2], [48, y + 7.6], [42, y + 6.4], [38, y + 5]]);
      cv.crease(curve([[45, y - 6], [46.6, y], [47, y + 7]], 3), 0.6, -0.35, { parts: [id] }); cv.crease(curve([[50, y - 5], [52.6, y], [54, y + 6]], 3), 0.6, -0.35, { parts: [id] }); cv.crease(curve([[48, y - 6], [49.8, y], [50.4, y + 6]], 3), 0.4, 0.25, { parts: [id] });
      cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke([...P, P[0]], 0.7, gold, { n: [-0.15, -0.35] });
      crest(cv, 43, y + 1, 1.25, cloth6('#c02c3c'));
      const k = cv.part({ ol: 'line' }); cv.poly(shape([[16, y - 4.4], [21, y - 6.6], [27.6, y - 6.6], [28.6, y], [25, y + 5.6], [19, y + 5], [16.4, y + 1]], 4), gold, { n: 'sphere' });
      cv.crease(curve([[17, y - 0.6], [22, y + 1.6], [28, y - 1.6]], 4), 0.24, -0.5, { parts: [k] }); cv.crease(curve([[19, y + 4.6], [22, y - 1], [23, y - 6]], 4), 0.24, -0.3, { parts: [k] });
      cv.part({ ol: 'line' }); cv.ell(20.4, y - 0.4, 1.7, 1.8, ruby);
    },
    chest(cv, S, id, cx, y) { const k = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 11, y - 3], [cx, y - 1], [cx + 11, y - 3], [cx + 10.6, y + 4.6], [cx + 5, y + 9], [cx, y + 10.6], [cx - 5, y + 9], [cx - 10.6, y + 4.6]], 4), gold, { n: 'sphere' }); for (const d of [-1, 1]) cv.crease(curve([[cx + d * 10, y + 1], [cx + d * 5, y + 5], [cx, y + 9.6]], 4), 0.26, -0.5, { parts: [k] }); },
    backF(cv, S, cx, y) { const w = wave(S.t, -0.2); for (const d of [-1, 1]) { const [id, P] = cape(cv, [[cx + d * 7, y - 6], [cx + d * 13, y - 2], [cx + d * (16.4 + w * 0.5), y + 8], [cx + d * (15 + w * 0.6), y + 13], [cx + d * 9, y + 12]]); cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke([...P, P[0]], 0.7, gold, { n: [-0.15, -0.35] }); } },
    rump(cv, S, i0, cx, y) {
      const w = wave(S.t, -0.2);
      const [id, P] = cape(cv, [[cx - 9.4, y - 6.4], [cx, y - 7], [cx + 9.4, y - 6.4], [cx + 13 + w * 0.4, y + 4], [cx + 13.6 + w * 0.8, y + 11.4], [cx + 6, y + 10 + w * 0.3], [cx, y + 12], [cx - 6, y + 10 - w * 0.3], [cx - 13.6 + w * 0.8, y + 11.4], [cx - 13 + w * 0.4, y + 4]]);
      for (const x of [-8, -4, 4, 8]) cv.crease(curve([[cx + x * 0.7, y - 4], [cx + x * 0.95, y + 3], [cx + x * 1.15 + w * 0.5, y + 10]], 3), 0.6, x < 0 ? -0.25 : -0.4, { parts: [id] });
      cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke([...P, P[0]], 0.8, gold, { n: [-0.15, -0.35] });
      crest(cv, cx - 6.6, y + 3, 1.3, cloth6('#c02c3c')); crest(cv, cx + 6.6, y + 3, 1.3, cloth6('#c02c3c'));
    },
    headX(cv, T, S) { winglet(cv, T([3.6, -4.2]), 1, 1.05, S); },
    headF(cv, T, S) { for (const d of [-1, 1]) winglet(cv, T([d * 3.8, -5.4]), d, 0.95, S); },
    maneF: maneFront({ mane, mane2, len: 1.1, fore: [[[0.8, -9.4], [3.4, -9.4], [3.4, -5.6], 1.3, mane2], [[-0.8, -9.4], [-3.4, -9.4], [-3.4, -5.6], 1.3, mane]] }),
    fx(g, v, S, l) { if (l === 'over') motes(g, S, v === 'side' ? 76 : 64, 46, ['#ffe07a', '#fff6cc', '#ffffff'], 8, 1.15); },
  });
})();

// ───── 金のたてがみの馬 ─────
const goldMane = (() => {
  const mane = cloth6('#e2a024'), mane2 = cloth6('#ffd85e'), red = cloth6('#a81e34'), pur = cloth6('#6a3498');
  const cloth = (cv, pts, dots, fringe) => {
    const id = cv.part({ ol: 'line' }), P = shape(pts, 4);
    cv.poly(P, red, { cx: 0.55, cy: 0.5 });
    for (const [x, y, r] of dots) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([[x, y - r * 1.4], [x + r, y], [x, y + r * 1.4], [x - r, y]], gold, { n: 'bevel', bw: 0.7 }); cv.part({ ol: 'none', cast: false, clip: cv.cur }); }
    cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke([...P, P[0]], 0.75, gold, { n: [-0.15, -0.35] });
    // ふさ
    for (const [x, y, s] of fringe) lock(cv, [x, y - 0.4], [x + s * 0.4, y + 1.2], [x + s, y + 2.6], 0.62, gold, { tip: 0.4, ol: 'line', cast: false });
  };
  return horse({
    coat: whiteCoat(cream, '#dcae9c'), dark: '#5a3038', mane, mane2, iris: ['#0c4a34', '#1f9a60', '#a8f0b0'], lid: 0.16, tilt: 0.08, earIn: pinkIn, hoof: cloth6('#8a5a2a'), feather: mane2,
    maneLen: 1.5, maneN: 10, tailLen: 1.25, bridle: { m: red, metal: gold, gem: '#e8304c' },
    saddle: { pad: pur, seat: pur, trim: gold, strap: gold, metal: gold, h: 6.6, w: 6.4 },
    tack(cv, S, y) {
      const w = wave(S.t, -0.3) * 0.5;
      cloth(cv, [[26.6, y - 6.8], [38, y - 7], [46, y - 8], [53, y - 4], [54.4, y + 2 + w], [54, y + 8 + w], [44, y + 8.6], [34, y + 9.2], [26.4, y + 8.4], [26, y]], [[29.4, y + 4.6, 1.3], [40.6, y + 4.4, 1.4], [46, y + 3.6, 1.4], [51, y + 3, 1.3], [43.4, y - 2.4, 1.1], [48.6, y - 3, 1.1]], Array.from({ length: 14 }, (_, i) => [27 + i * 2.05, y + 8.7 + (i > 9 ? -0.6 + w : 0), w]));
      cloth(cv, [[16.6, y - 2.6], [21, y - 5], [26, y - 5.4], [26, y + 7], [20.6, y + 7.6], [16.8, y + 5]], [[21.6, y + 1.4, 1.5]], [[18, y + 6.2, w], [20.2, y + 7.4, w], [22.4, y + 7.5, w], [24.6, y + 7.2, w]]);
    },
    chest(cv, S, id, cx, y) { cloth(cv, [[cx - 11, y - 3], [cx, y - 1], [cx + 11, y - 3], [cx + 11, y + 9], [cx + 5, y + 10.4], [cx, y + 9.4], [cx - 5, y + 10.4], [cx - 11, y + 9]], [[cx - 8, y + 5, 1.4], [cx + 8, y + 5, 1.4]], [-10, -8, -6, 6, 8, 10].map((x) => [cx + x, y + 9.8, 0])); },
    backF(cv, S, cx, y) { const w = wave(S.t, 0) * 0.5; for (const d of [-1, 1]) cloth(cv, [[cx + d * 7, y - 6], [cx + d * 12.6, y - 3], [cx + d * (15.4 + w * 0.4), y + 12], [cx + d * 10, y + 13]], [[cx + d * 13, y + 5, 1.3]], [11, 12.8, 14.6].map((x) => [cx + d * x, y + 12.6, d * 0.3 + w])); },
    rump(cv, S, id, cx, y) { const w = wave(S.t, 0) * 0.5; cloth(cv, [[cx - 9.6, y - 6.2], [cx, y - 7], [cx + 9.6, y - 6.2], [cx + 13.2, y + 3], [cx + 13.6 + w, y + 10], [cx + 5, y + 10.6], [cx, y + 9], [cx - 5, y + 10.6], [cx - 13.6 + w, y + 10], [cx - 13.2, y + 3]], [[cx - 9, y + 4, 1.5], [cx + 9, y + 4, 1.5], [cx - 6, y - 2.4, 1.1], [cx + 6, y - 2.4, 1.1]], [-12.4, -10, -7.6, -5, 5, 7.6, 10, 12.4].map((x) => [cx + x, y + 10.4, w])); },
    headX(cv, T, S) { plume(cv, T([4.4, -7]), S, cloth6('#e03a34'), cloth6('#ffb030'), 9.5, 5, 1); },
    headF(cv, T, S) { plume(cv, T([0, -8.6]), S, cloth6('#e03a34'), cloth6('#ffb030'), 7.4, 5, 1); cv.part({ ol: 'line' }); const p = T([0, -7]); cv.ell(p[0], p[1], 1.7, 1.7, gold); cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1], 1, 1, gem6('#e8304c')); },
    maneF: maneFront({ mane, mane2, len: 1.35 }),
    fx(g, v, S, l) { if (l === 'over') for (let i = 0; i < 5; i++) { const p = (S.t + i * 0.23) % 1; g.star((v === 'side' ? [20, 27, 58, 63, 14] : [4, 31, 8, 27, 18])[i], [14, 22, 30, 38, 24][i] + p, 1.5 * Math.sin(p * Math.PI) + 0.1, '#ffe88a'); } },
  });
})();

// ───── 幸運の天馬 ─────
const luckyPegasus = (() => {
  const mane = cloth6('#f27ab4'), mane2 = cloth6('#ffb4d6'), pk = cloth6('#ff9cc8'), leaf = cloth6('#3fae4e'), skin = fineMat({ r: ['#8a5878', '#cf9cb8', '#f0ccdc', '#fdeaf2', '#fffafc', '#ffffff'], th: [-0.46, -0.16, 0.14, 0.5, 0.9], ln: '#7a4468' });
  const clover = (cv, x, y, s) => { for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, c = Math.cos(a), n = Math.sin(a), f = (u, v) => [x + (c * u - n * v) * s, y + (n * u + c * v) * s]; cv.part({ ol: 'line', cast: i === 0 }); cv.poly(shape([f(0, 0), f(1.1, -1.1), f(2.1, -0.9), f(1.9, 0), f(2.1, 0.9), f(1.1, 1.1)], 3), leaf, { n: 'sphere' }); } };
  const heart = (cv, x, y, s, m) => { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[x, y + 1.9 * s], [x - 1.9 * s, y - 0.1 * s], [x - 1.5 * s, y - 1.5 * s], [x - 0.4 * s, y - 1.4 * s], [x, y - 0.7 * s], [x + 0.4 * s, y - 1.4 * s], [x + 1.5 * s, y - 1.5 * s], [x + 1.9 * s, y - 0.1 * s]], 3), m, { n: 'sphere' }); };
  // くるくるの まきげ
  const ring = (cv, p, r, d, m, S, k) => { const w = wave(S.t, k) * 0.35; const pts = []; for (let i = 0; i <= 14; i++) { const a = -1.9 + i * 0.46, q = r * (1.2 - i * 0.058); pts.push([p[0] + d * Math.cos(a) * q + w, p[1] + Math.sin(a) * q]); } cv.part({ ol: 'line' }); cv.ell(p[0] + w, p[1], r * 1.15, r * 1.15, m); cv.part({ ol: 'soft', cast: false }); cv.stroke(pts, pts.map((_, i) => mix(r * 0.36, r * 0.15, i / 14)), m, { bias: 0.12 }); };
  const wingM = { m: pk, m2: mane2, m3: skin, far: cloth6('#d88ab0'), tip: cloth6('#ff6aa8') };
  return horse({
    coat: { m: skin, far: cloth6('#d9aec6'), muz: cloth6('#f8bcd0'), c: '#fce8f0' }, dark: '#7a3458', mane, mane2, iris: ['#7a1c5c', '#e0489c', '#ffc0e4'], lid: 0.02, tilt: -0.04, earIn: pk, hoof: cloth6('#f28ab8'),
    eye: { w: 1 }, fly: true, fw: 52, hs: 0.98, hsf: 0.92, maneStyle: 'none', fore: false, tail: 'none', bridle: { m: cloth6('#e85a9a'), metal: gold }, breast: cloth6('#e85a9a'),
    saddle: { pad: cloth6('#ffe2ee'), seat: cloth6('#e8609c'), trim: gold, strap: cloth6('#e85a9a'), metal: gold, mark: (x, y) => heart(cv0.c, x + 3.4, y + 0.6, 1.25, cloth6('#ff4f8c')) },
    body(cv, S, id, y) { cv0.c = cv; heart(cv, 47.4, y - 1, 1.5, pk); },
    neck(cv, S, id) { void id; },
    mark(cv, T, id) { const p = T([1.4, 3.4]); cv.glaze(p[0], p[1], 2.1, 1.5, '#ff8ab0', 0.6, { parts: null }); void id; },
    markF(cv, T) { for (const d of [-1, 1]) { const p = T([d * 5, 6.2]); cv.glaze(p[0], p[1], 1.9, 1.3, '#ff8ab0', 0.6); } },
    wings: wings(wingM, { len: 21, base: -0.55, amp: 0.36 }),
    behind(cv, S, v) { if (v !== 'side') return; const w = wave(S.t, -0.3); [[52.6, 24.5, 2.4], [55.6, 21.6 + w * 0.4, 2.7], [59, 23.6 + w * 0.7, 2.9], [59.4, 28.4 + w, 2.7], [56.6, 31.6 + w, 2.3]].forEach(([x, y, r], i) => ring(cv, [x, y - 1.5], r, 1, i % 2 ? mane2 : mane, S, i * 0.1)); },
    headX(cv, T, S) { [[17.4, 11.4, 2.7], [15.6, 6.8, 2.9], [13, 2.4, 3], [10.4, -1.8, 2.9], [7.4, -5.2, 2.6]].forEach(([x, y, r], i) => ring(cv, T([x, y]), r, 1, i % 2 ? mane2 : mane, S, i * 0.13)); ring(cv, T([2.2, -5.8]), 2, -1, mane2, S, 0.4); const p = T([5, -9.4]); clover(cv, p[0], p[1], 1.25); },
    maneF(cv, T, S, l) { if (l === 'back') { for (const d of [-1, 1]) [[7.4, -4, 2.6], [9, 0.8, 2.8], [9.4, 6, 2.6], [8.4, 10.6, 2.2]].forEach(([x, y, r], i) => ring(cv, T([d * x, y]), r, d, i % 2 ? mane2 : mane, S, i * 0.15)); return; } ring(cv, T([-2.4, -6.6]), 2.1, -1, mane, S, 0.2); ring(cv, T([1.6, -7]), 2.4, 1, mane2, S, 0.4); const p = T([5.8, -8]); clover(cv, p[0], p[1], 1.3); },
    over(cv, S, v, y, cx) { if (v !== 'back') return; const w = wave(S.t, -0.2) * 0.8; [[0, -1.4, 2], [-1.6 + w * 0.3, 2.4, 2.7], [1.8 + w * 0.5, 5.4, 2.9], [-1.2 + w * 0.8, 8.8, 2.7], [0.8 + w, 12, 2.2]].forEach(([x, q, r], i) => ring(cv, [cx + x, y + q], r, i % 2 ? 1 : -1, i % 2 ? mane2 : mane, S, i * 0.1)); clover(cv, cx, y - 3.2, 1.1); },
    fx(g, v, S, l) { if (l !== 'over') return; const w = v === 'side' ? 64 : 52; motes(g, S, w, 46, ['#ffd0e8', '#ffffff', '#b8f0b0'], 6, 1); for (let i = 0; i < 4; i++) { const p = (S.t + i * 0.25) % 1, x = [w * 0.9, 3, w * 0.75, w * 0.1][i] + p * 2, y = 14 + i * 8 - p * 4; g.ell(x - 0.5, y, 0.75, 0.7, '#ff8abc', 0.9 * (1 - p)); g.ell(x + 0.5, y, 0.75, 0.7, '#ff8abc', 0.9 * (1 - p)); g.ell(x, y + 0.6, 0.6, 0.7, '#ff8abc', 0.9 * (1 - p)); } },
  });
})();

// ───── 銀河の天馬 ─────
const galaxyPegasus = (() => {
  const body = fineMat({ r: ['#0a0a2c', '#14164a', '#20286e', '#2f3e96', '#4c66c8', '#8cb8ff'], th: [-0.42, -0.04, 0.36, 0.76, 0.95], ln: '#070720' });
  const m1 = cloth6('#c65ae8'), m2 = cloth6('#58c8f8'), m3 = cloth6('#ff8ac8');
  const web = fineMat({ r: ['#3a4a9c', '#5a78cc', '#88aeec', '#b8d8fb', '#e2f6ff', '#ffffff'], ln: '#26306e' });
  const sky = (cv, ids, list) => { for (const [x, y, c, r] of list) cv.glaze(x, y, r * 1.5, r, c, 0.4, { parts: ids }); };
  const stars = (cv, list, S) => { list.forEach(([x, y, b], i) => { cv.part({ ol: 'none', cast: false }); const X = cv.X(x), Y = cv.Y(y), on = (i + S.f) % 4; if (cv.partAt(X, Y) === 0) return; cv.px(X, Y, '#ffffff'); if (b) { for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cv.px(X + a, Y + c, on ? '#a8d8ff' : '#ffffff'); if (!on || b > 1) for (const [a, c] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) cv.px(X + a, Y + c, '#8ab0ff'); } }); };
  return horse({
    coat: { m: body, far: cloth6('#181a4c'), muz: cloth6('#3a4aa0'), c: '#26307c' }, dark: '#06061c', mane: m1, mane2: m2, iris: ['#1a6ad0', '#5ae0ff', '#f0ffff'], eye: { white: '#e8f8ff', rim: '#050518' }, lid: 0.16, tilt: 0.16, earIn: m3,
    fly: true, fw: 64, maneStyle: 'wild', maneLen: 1.4, tailLen: 1.2, tailM: m2, tailM2: m3, hoof: silver, sock: cloth6('#5a7ae0'), bridle: { m: silver, metal: silver, gem: '#ffe06a' }, breast: silver,
    saddle: { pad: cloth6('#3a2a8a'), seat: cloth6('#e0a83a'), trim: gold, strap: gold, metal: gold },
    wings: wings({ m: web, m2: cloth6('#9ac0f4'), m3: silver, far: cloth6('#5a74b8'), tip: cloth6('#e0a0f0') }, { len: 27, base: -0.75 }),
    body(cv, S, id, y) { const ids = [id, cv.cur]; sky(cv, ids, [[30, y + 2, '#a04ae0', 4], [46, y - 2, '#ff6ab8', 4], [24, y - 2, '#40b8f8', 3], [39, y - 3, '#50d0ff', 3]]); },
    tack(cv, S, y) { stars(cv, [[21, y - 2.4, 1], [24.4, y + 2.6, 0], [27.6, y + 5, 1], [43.4, y - 4.6, 0], [46.4, y - 1, 2], [49.8, y + 2, 0], [44, y + 3.6, 1], [50.4, y - 3.4, 1], [19.6, y + 1.8, 0], [30, y + 6, 0], [18, y - 7, 1], [21.4, y - 9.6, 0]], S); },
    mark(cv, T, id) { stars(cv, [[...T([4.4, 2.6]), 0], [...T([2, 4.6]), 1], [...T([5.6, 0]), 0]], { f: 0 }); void id; },
    chest(cv, S, id, cx, y) { sky(cv, [id], [[cx - 6, y + 4, '#a04ae0', 4], [cx + 7, y + 3, '#40b8f8', 4]]); stars(cv, [[cx - 8.4, y + 2, 1], [cx + 8.4, y + 4, 1], [cx - 7, y + 7, 0], [cx + 6, y + 8, 0]], S); },
    rump(cv, S, id, cx, y) { sky(cv, [id, cv.cur], [[cx - 5, y + 3, '#a04ae0', 4], [cx + 6, y, '#ff6ab8', 4], [cx - 7, y - 3, '#40b8f8', 3]]); stars(cv, [[cx - 7, y, 2], [cx + 7.4, y + 3.4, 1], [cx - 4, y + 6, 0], [cx + 4.4, y - 1, 0], [cx - 8.6, y + 5, 0], [cx + 8, y - 2, 1], [cx + 5, y + 7.6, 0]], S); },
    headX(cv, T, S) { cv.part({ ol: 'line' }); const p = T([-1.8, -4.6]); cv.poly(starPts(p[0], p[1], 2.3, 0.42, 0.1), gold, { n: 'bevel', bw: 0.8 }); },
    headF(cv, T, S) { cv.part({ ol: 'line' }); const p = T([0, -4.6]); cv.poly(starPts(p[0], p[1], 3, 0.42), gold, { n: 'bevel', bw: 1 }); },
    maneF: maneFront({ mane: m1, mane2: m2, len: 1.15, fore: [[[2, -8], [5, -7], [4.6, -3], 1.5, m2], [[-2, -8], [-5, -7], [-4.6, -3], 1.5, m3]] }),
    fx(g, v, S, l) {
      if (l !== 'over') return;
      const w = 64; motes(g, S, w, 46, ['#c89aff', '#8ae0ff', '#ffa8dc', '#fff2a0'], 8, 1.3);
      for (let i = 0; i < 5; i++) { const p = (S.t + i * 0.2) % 1; g.star([2, 60, 8, 55, 62][i], [8, 6, 26, 28, 16][i], 1.7 * Math.abs(Math.sin(p * Math.PI)), '#bcd8ff'); }
    },
  });
})();

// ───── ぜんまい馬 ─────
const zenmaiHorse = (() => {
  const brass = tone('gold'), wood = cloth6('#a8703c'), copper = bronze, dk = cloth6('#5a4030');
  const gear = (cv, x, y, r, n, a, m = brass, hub = steel) => {
    const pts = [];
    for (let i = 0; i < n * 4; i++) { const q = a + (i / (n * 4)) * TAU, R = i % 4 < 2 ? r : r * 0.78; pts.push([x + Math.cos(q) * R, y + Math.sin(q) * R]); }
    cv.part({ ol: 'line' }); cv.poly(pts, m, { n: 'sphere', cx: 0.7 });
    cv.part({ ol: 'line', cast: false }); cv.ell(x, y, r * 0.52, r * 0.52, dk, { n: 'flat' });
    for (let i = 0; i < 3; i++) { const q = a + (i / 3) * TAU; cv.part({ ol: 'none', cast: false }); cv.stroke([[x, y], [x + Math.cos(q) * r * 0.55, y + Math.sin(q) * r * 0.55]], r * 0.1, m); }
    cv.part({ ol: 'line', cast: false }); cv.ell(x, y, r * 0.24, r * 0.24, hub);
  };
  const seam = (cv, pts, id) => { cv.crease(pts, 0.2, -0.7, { parts: [id] }); for (const p of [pts[0], pts[Math.floor(pts.length / 2)], pts[pts.length - 1]]) { cv.part({ ol: 'none', cast: false }); cv.ell(p[0] + 0.7, p[1], 0.36, 0.36, brass); } };
  const key = (cv, x, y, t, s = 1) => { const c = Math.cos(t * TAU); cv.part({ ol: 'line' }); cv.stroke([[x, y], [x, y - 5 * s]], 0.7 * s, steel); for (const d of [-1, 1]) { const w = Math.max(0.5, Math.abs(c) * 2.5) * s; cv.part({ ol: 'line' }); cv.ell(x + d * w, y - 6.6 * s, w * 1.05, 2.1 * s, brass, { bias: d * c > 0 ? 0.1 : -0.15 }); if (w > 1.4) { cv.part({ ol: 'none', cast: false }); cv.ell(x + d * w, y - 6.6 * s, w * 0.45, 0.9 * s, dk, { n: 'flat' }); } } };
  const crestPlates = (cv, pts, S) => pts.forEach(([x, y, a], i) => { const w = wave(S.t, -i * 0.12) * 0.12; const f = at(x, y, a + w); cv.part({ ol: 'line' }); cv.poly(f.all([[-1.2, 0.8], [1.2, 0.8], [2, -3.6], [0.4, -4.8], [-1, -3.4]]), i % 2 ? steel : iron, { n: 'bevel', bw: 0.8 }); });
  return horse({
    coat: { m: wood, far: cloth6('#6e4a30'), muz: copper, c: '#a8703c' }, dark: '#2a160c', mane: steel, mane2: iron, iris: ['#8a3a08', '#ffa02c', '#fff0a0'], eye: { white: '#ffe9b0', rim: '#2a160c', pupil: 'round', pr: 0.34, hy: 0.6 }, lash: false, lid: 0.02, earIn: dk,
    hoof: iron, sock: brass, maneStyle: 'none', fore: false, tail: 'none', bridle: { m: brass, metal: steel, gem: '#5ad0c0' },
    saddle: { pad: cloth6('#5a3496'), seat: cloth6('#7a4ab8'), trim: brass, strap: brass, metal: steel, w: 5.6 },
    body(cv, S, id, y) { const ids = id; seam(cv, curve([[29.4, y - 6], [28.4, y], [29.6, y + 7]], 4), ids); seam(cv, curve([[40.6, y - 6.6], [41.6, y], [40, y + 6.4]], 4), ids); },
    tack(cv, S, y) { gear(cv, 23.4, y + 0.6, 4.6, 9, S.t * TAU / 9 * 3, brass); gear(cv, 46.8, y, 5.2, 10, -S.t * TAU / 10 * 3, brass, copper); gear(cv, 28.6, y + 4.4, 2.5, 7, -S.t * TAU / 7 * 3, copper); },
    mark(cv, T, id) { seam(cv, T.all(curve([[-5.8, -1.4], [-5.2, 3], [-5.4, 7.6]], 3)), id); },
    markF(cv, T, id) { for (const q of [[-3, -3], [3, -3], [-2.6, 5.4], [2.6, 5.4]]) { const p = T(q); cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1], 0.5, 0.5, brass); } cv.crease(T.all([[0, -7], [0, 8]]), 0.22, -0.6, { parts: [id] }); },
    // まゆの 金具（やさしい 目）
    headX(cv, T, S) { crestPlates(cv, [[17, 10, 0.95], [15, 6, 0.85], [12.6, 2, 0.75], [10, -2, 0.62], [7.4, -5, 0.45]].map(([x, y, a]) => [...T([x, y]), a]), S); const p = T([-0.4, -0.5]); cv.part({ ol: 'none', cast: false }); cv.stroke(arcPts(p[0], p[1], 4.6, 5.5), 0.42, brass); },
    headF(cv, T, S) { for (const d of [-1, 1]) { const p = T([d * 4.5, 0]); cv.part({ ol: 'none', cast: false }); cv.stroke(arcPts(p[0], p[1], 4.3, 5.7), 0.4, brass); } crestPlates(cv, [[-2.6, -7, -0.42], [2.6, -7, 0.3], [0, -7.6, -0.05]].map(([x, y, a]) => [...T([x, y]), a]), S); },
    behind(cv, S, v, cx, y) { if (v === 'side') { const w = wave(S.t, -0.3) * 0.12; for (let i = 0; i < 7; i++) { const u = i / 6, a = 0.2 + u * 1 + w * i * 0.5; cv.part({ ol: 'line' }); cv.ell(52 + u * 8.6, 27 + u * u * 11 + w * i * 3, 2.3 - u * 0.7, 1.7, i % 2 ? steel : iron, { rot: a }); } } },
    over(cv, S, v, y, cx) {
      if (v === 'side') key(cv, 49.6, y - 8, S.t);
      if (v === 'back') { gear(cv, cx - 6, y + 2.4, 4.6, 9, S.t * TAU / 3, brass); gear(cv, cx + 6, y + 2.4, 4.6, 9, -S.t * TAU / 3, brass, copper); for (let i = 0; i < 6; i++) { const u = i / 5; cv.part({ ol: 'line' }); cv.ell(cx + wave(S.t, -u * 0.4) * u * 1.8, y - 1 + u * 13, 2 - u * 0.5, 1.7, i % 2 ? steel : iron); } key(cv, cx, y - 6, S.t, 1.15); }
    },
    chest(cv, S, id, cx, y) { for (const d of [-1, 1]) gear(cv, cx + d * 9.6, y + 2.4, 3.6, 8, d * S.t * TAU / 8 * 3, brass); },
  });
})();
function arcPts(x, y, rx, ry) { return Array.from({ length: 21 }, (_, i) => [x + Math.cos((i / 20) * TAU) * rx * 0.97, y + Math.sin((i / 20) * TAU) * ry * 0.97]); }
const cv0 = { c: null };

export const HORSES = {
  horse: horse({
    coat: coat('#b06f3c', { muzzle: '#7a4a34' }), mane: cloth6('#4a2c22'), mane2: cloth6('#6a4430'), blaze: cloth6('#f6ecdc'), sock: cloth6('#f0e4d2'), iris: ['#3a2014', '#7a4a24', '#c98a48'],
    bridle: { m: leather, metal: steel }, breast: leather, crupper: leather,
    saddle: { pad: cloth6('#b03a3e'), seat: tan, trim: cloth6('#e8c878'), strap: leather, girth: leather },
    maneF: maneFront({ mane: cloth6('#4a2c22'), mane2: cloth6('#6a4430') }),
  }),
  armor_horse: armorHorse, pegasus, water_horse: waterHorse, white_horse: whiteHorse, hero_pegasus: heroPegasus,
  gold_mane_horse: goldMane, lucky_pegasus: luckyPegasus, galaxy_pegasus: galaxyPegasus, zenmai_horse: zenmaiHorse,
};
void mixC; void batWing; void dot; void eye; void INK;
