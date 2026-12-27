// たのまれごと・より道の ごほうびの 乗り物（data/vehicles-side.js）の こまかい 絵 1: 生き物 4つ
//   旅じたくのラクダ・大きなウミガメ・かけっこ鳥・星をつないだ馬（馬の ほねぐみだけ vehicle-fine-horse.js の horse を 使う）
//   道具・術の 8つは vehicle-fine-side2.js。かき方の きまりは vehicle-fine-kit.js（ひだりむき・じめん y = 50・1マス = 4ドット）
import {
  cloth6, fineMat, tone, gem6, shape, at, curve, bez, lock, step, hoofLeg, pawLeg, eye, dot, ink, tassel, fur, starPts, motes, wave, mix,
} from './vehicle-fine-kit.js';
import { rod, plate, rr, ball, stripe, patch, seam, puff, arc } from './vehicle-fine-machine.js';
import { horse, maneFront } from './vehicle-fine-horse.js';

const G = 50, gold = tone('gold'), leather = tone('leather');
const dust = (g, S, x, y, n = 4) => { for (let i = 0; i < n; i++) { const p = (S.t + i / n) % 1; puff(g, x + p * 9, y - p * 4 - (i % 2), 0.9 + p * 1.8, 0.6 * (1 - p), ['#fff6e0', '#e6d8b8', '#b8a684']); } };

// ───────────── 旅じたくのラクダ（赤い 敷物・水がめ・巻いた 毛布）─────────────
const camel = (() => {
  const C = fineMat({ r: ['#6e4222', '#96622f', '#be8a4a', '#d9ab6a', '#efcd94', '#fdeccb'], th: [-0.44, -0.1, 0.28, 0.64, 0.92], ln: '#3c2212' });
  const F = cloth6('#9a6c3c'), wool = cloth6('#8a5a2c'), muz = cloth6('#e6c290'), pad = cloth6('#5e4028'), red = cloth6('#b8323a'), blue = cloth6('#2f6e9c'), clay = fineMat({ r: ['#5c2a1a', '#8a4426', '#b8683a', '#d68e58', '#efb884', '#ffe2be'], ln: '#34160c' });
  const iris = ['#24140c', '#5a3418', '#a87840'];
  const legs = (t) => ({ fn: step(t, 0.5, 13, 5), ff: step(t, 0.62, 13, 5), hn: step(t, 0, 13, 5), hf: step(t, 0.12, 13, 5) }); // 右と 左が ほとんど いっしょ（ラクダの 歩き方）
  const leg = (cv, hip, foot, far, fr) => hoofLeg(cv, hip, foot, { m: far ? F : C, hoof: pad, l: fr ? [10, 9.6] : [10.4, 9.8], bend: fr ? 1 : -1, r: fr ? [3.6, 2, 1.4] : [4.6, 2.1, 1.5], hw: 2.5, bias: far ? -0.1 : 0, ol: far ? 'line' : 'soft' });
  // 水がめ（あみの ひもで つるす）
  const jar = (cv, x, y, s) => { const id = plate(cv, shape([[x - 1.6 * s, y - 4 * s], [x + 1.6 * s, y - 4 * s], [x + 1.5 * s, y - 2.6 * s], [x + 3.6 * s, y], [x + 2.6 * s, y + 3.6 * s], [x, y + 4.4 * s], [x - 2.6 * s, y + 3.6 * s], [x - 3.6 * s, y], [x - 1.5 * s, y - 2.6 * s]], 3), clay, { n: 'sphere' }); stripe(cv, id, [[x - 4 * s, y - 0.4 * s], [x, y + 0.3 * s], [x + 4 * s, y - 0.4 * s]], 0.42 * s, cloth6('#f0dcb0')); rod(cv, [[x - 1.9 * s, y - 4.2 * s], [x + 1.9 * s, y - 4.2 * s]], 0.62 * s, clay); };
  const roll = (cv, x, y, r, d = 1) => { ball(cv, x, y, r, r, blue); cv.part({ ol: 'none', cast: false }); cv.stroke(Array.from({ length: 15 }, (_, i) => { const a = i * 0.62, q = r * (0.86 - i * 0.052); return [x + Math.cos(a) * q * d, y + Math.sin(a) * q]; }), 0.16, cloth6('#bfe0f0')); };
  // 敷物の もよう（ひし形と ふち）
  const rug = (cv, P, marks, hem) => { const id = plate(cv, P, red, { n: 'row', cx: 0.5, cy: 0.4 }); for (const [x, y, r] of marks) { patch(cv, id, [[x, y - r * 1.3], [x + r, y], [x, y + r * 1.3], [x - r, y]], gold); patch(cv, id, [[x, y - r * 0.6], [x + r * 0.45, y], [x, y + r * 0.6], [x - r * 0.45, y]], blue); } stripe(cv, id, hem, 0.6, gold); for (let i = 0; i < hem.length - 1; i++) for (const k of [0.25, 0.75]) { const x = mix(hem[i][0], hem[i + 1][0], k), y = mix(hem[i][1], hem[i + 1][1], k) + 0.5; rod(cv, [[x, y], [x + 0.2, y + 1.8]], 0.3, gold, { ol: 'soft' }); } return id; };
  const headS = (cv, T, S) => {
    cv.part({ ol: 'line' }); cv.poly(T.all(shape([[3.4, -3.4], [4 + S.ear, -6.4], [6.4 + S.ear, -7.4], [6.4, -4]], 3)), F);
    const id = cv.part({ ol: 'line' }), c = T([-1, 0]);
    cv.poly(T.all(shape([[-1, -4.6], [2.6, -5.2], [5.6, -3], [5.8, 1], [3, 4], [-2, 4.2], [-6.6, 5.8], [-10.6, 5.6], [-12, 3], [-10.6, 0.4], [-6.4, -0.8], [-3.6, -3]], 4)), C, { n: 'sphere', sph: [c[0], c[1], 10.6, 6.6] });
    patch(cv, id, T.all(shape([[-12.6, 0], [-8.6, 0], [-6.8, 3], [-7.4, 6.6], [-12.6, 6.4]], 3)), muz, { n: 'sphere' });
    cv.crease(T.all([[-5.6, 4], [-2, 3], [1, 2]]), 0.24, -0.3, { parts: [id] });
    const q = T([-10.6, 1.9]); dot(cv, q[0], q[1], 0.75, 0.3, '#3a1e12', -0.5); ink(cv, T.all(curve([[-11.8, 3.6], [-9, 4.4], [-6.4, 3.7]], 3)), '#5a3420');
    { const p = T([-0.8, -1]); eye(cv, p[0], p[1], 3.6, 4, { side: 1, iris, lid: 0.3, tilt: -0.1, lash: true, bold: true, ir: 0.88, shut: S.shut, look: [-0.25, 0.1] }); }
    for (const [a, b, r] of [[[2, -5], [0.6, -6.6], 1.5], [[4, -4.8], [3.6, -7], 1.6]]) lock(cv, T(a), T(b), T([b[0] - 2, b[1] + 0.6 + S.nod * 0.2]), r, wool, { tip: 0.3 }); // ひたいの 毛
    // 手づな（赤い ひも・ふさ）
    cv.part({ ol: 'soft' }); cv.stroke(T.all(curve([[-6.4, -0.9], [-5.6, 2.4], [-6, 5.4]], 3)), 0.42, red); cv.part({ ol: 'soft' }); cv.stroke(T.all(curve([[3.6, -4.6], [2.8, 0], [-0.8, 2.6], [-5.6, 2.6]], 4)), 0.4, red);
    { const p = T([2.8, 0.6]); tassel(cv, p[0], p[1], 4.4, gold, red, S.sway * wave(S.t, 0.2) * 0.5); }
    cv.part({ ol: 'line' }); cv.poly(T.all(shape([[4.6, -3.6], [5.6 + S.ear2, -7], [8 + S.ear2, -7.4], [7.6, -3.6], [6, -2.4]], 3)), C, { n: 'sphere' });
  };
  function side(cv, S, layer) {
    const L = legs(S.t), y = 27;
    cv.home(0, 0);
    if (layer === 'back') {
      leg(cv, [23.6, y + 6 + S.bob], [24.6 + L.ff[0], G + L.ff[1]], true, true); leg(cv, [48.4, y + 5 + S.bob], [49.4 + L.hf[0], G + L.hf[1]], true, false);
      cv.home(0, S.bob); const w = wave(S.t, -0.3) * S.sway;
      rod(cv, curve([[53, y - 1], [56, y + 3], [56.4 + w, y + 9]], 4), 0.7, C); lock(cv, [56.4 + w, y + 8], [57.6 + w, y + 11], [56.4 + w * 1.8, y + 14], 1.4, wool, { tip: 0.2, ol: 'line' });
      return;
    }
    cv.home(0, S.bob);
    // くび（低く 出て、立ち上がる）
    const T = at(10 + S.nod * 0.8, 10.4 + S.nod * 0.5, -0.06 + S.nod * 0.03, 0.94);
    const N = curve([[23, y + 2], [15.6, y + 4.4], [10.8, y - 1], [11.6, y - 8], [13.4 + S.nod * 0.6, 11.4]], 6), nid = cv.part({ ol: 'line' });
    cv.stroke(N, N.map((_, i) => mix(6, 2.9, i / (N.length - 1))), C);
    // からだ
    const id = cv.part({ ol: 'soft', root: true });
    cv.poly(shape([[17, y - 1], [18, y + 5], [23, y + 9.6], [32, y + 10.2], [42, y + 8.4], [50, y + 7], [55, y + 1], [53, y - 4.4], [47, y - 7], [40, y - 9], [34, y - 9.6], [27, y - 7.6], [21, y - 4.6]], 5), C, { n: 'sphere', sph: [35, y + 1, 20, 11], cx: 0.95 });
    cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(49, y + 1.4, 6, 7.4, C, { bulge: 0.75 });
    const all = [id, nid, cv.cur]; cv.crease([[43.6, y - 4], [43, y + 2], [45.4, y + 7]], 0.45, -0.24, { parts: all }); cv.crease([[25, y + 7.6], [33, y + 8.6], [41, y + 7]], 0.5, -0.24, { parts: all });
    fur(cv, nid, [[15, y + 6.6, 1.9, 2.6], [18, y + 7.6, 1.8, 2.6], [12, y + 3.4, 2.1, 2.2], [20.6, y + 8, 1.7, 2.2]], 0.34);
    for (const [x, q, k] of [[13, y + 3.8, 0], [16, y + 6, 0.1], [19.2, y + 7, 0.2]]) lock(cv, [x, q - 1], [x - 0.4, q + 2], [x + 0.8 + wave(S.t, k) * 0.5, q + 4.4], 1.6, wool, { tip: 0.2 }); // のどの 長い 毛
    leg(cv, [23.4, y + 5.6], [22.4 + L.fn[0], G + L.fn[1] - S.bob], false, true); leg(cv, [48, y + 4.6], [47.4 + L.hn[0], G + L.hn[1] - S.bob], false, false);
    // 敷物・くら・荷
    const w = wave(S.t, -0.2) * 0.4;
    rug(cv, [...curve([[24.8, y - 7], [34, y - 10.6], [45.4, y - 8.4]], 5), ...curve([[46.6, y + 3 + w], [35.6, y + 5.2 + w], [24, y + 3.6 + w]], 5)], [[29.4, y - 1.6, 1.9], [35.4, y - 1.8, 2.1], [41.4, y - 1.8, 1.9]], curve([[24, y + 3.4 + w], [35.6, y + 5 + w], [46.6, y + 2.8 + w]], 5));
    cv.part({ ol: 'line' }); cv.poly(shape([[26.6, y - 10.4], [28.4, y - 13], [31, y - 11], [36, y - 10], [41, y - 11.4], [43, y - 14], [45, y - 11.4], [42.4, y - 7.8], [35.4, y - 6.4], [29, y - 7.4]], 4), leather, { n: 'sphere' });
    rod(cv, curve([[44, y - 8], [47.4, y - 4], [47.6, y]], 4), 0.4, leather); jar(cv, 48.4 + w * 0.6, y + 2.4, 1); rod(cv, [[46.4, y - 11], [47.4, y - 8]], 0.4, leather); roll(cv, 48.4, y - 9, 3.2);
    headS(cv, T, S);
    cv.part({ ol: 'none', cast: true }); { const p = T([-5.4, 2.6]); cv.stroke(bez(p, [mix(p[0], 27, 0.5), y - 1], [28, y - 11], 8), 0.28, red, { n: [-0.3, -0.4] }); }
  }
  const lift = (st) => Math.max(0, -st[1] * 0.62);
  function front(cv, S, layer) {
    const y = 27, cx = 18, L = legs(S.t);
    if (layer === 'back') {
      cv.home(0, 0); for (const [d, st] of [[-1, L.hn], [1, L.hf]]) hoofLeg(cv, [cx + d * 6.4, y + 6 + S.bob], [cx + d * 7.6, G - lift(st)], { m: F, hoof: pad, l: [9, 9], bend: d * 0.3, r: [3.6, 2, 1.6], hw: 2.4 });
      cv.home(0, S.bob); ball(cv, cx, y + 1, 12.4, 9.6, F);
      for (const d of [-1, 1]) { jar(cv, cx + d * 14.4, y + 3, 0.92); } plate(cv, shape([[cx - 13, y - 2], [cx - 9, y - 9], [cx, y - 11], [cx + 9, y - 9], [cx + 13, y - 2], [cx + 13.4, y + 6], [cx, y + 2], [cx - 13.4, y + 6]], 3), red, { n: 'row' });
      return;
    }
    for (const [d, st] of [[-1, L.fn], [1, L.ff]]) { cv.home(0, 0); hoofLeg(cv, [cx + d * 6, y + 8 + S.bob], [cx + d * 6.6, G - lift(st)], { m: C, hoof: pad, l: [8.6, 8.4], bend: d * 0.25, r: [3.6, 2.1, 1.6], hw: 2.6 }); }
    cv.home(0, S.bob);
    const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 11, y + 1], [cx - 6, y - 3], [cx + 6, y - 3], [cx + 11, y + 1], [cx + 10, y + 9], [cx + 5, y + 13], [cx, y + 14], [cx - 5, y + 13], [cx - 10, y + 9]], 4), C, { n: 'sphere' });
    for (const d of [-1, 1]) { const r = plate(cv, shape([[cx + d * 8, y - 3], [cx + d * 13, y - 1], [cx + d * 14, y + 7], [cx + d * 9.4, y + 8]], 2), red, { n: 'row' }); stripe(cv, r, [[cx + d * 14.4, y + 6.4], [cx + d * 9, y + 7.4]], 0.6, gold); }
    const N = [[cx, y + 9], [cx, y + 3], [cx, y - 3]]; cv.part({ ol: 'soft', root: true }); cv.stroke(N, [6.4, 5, 4.2], C); for (const [x, k] of [[-2.8, 0], [0, 0.15], [2.8, 0.3]]) lock(cv, [cx + x, y + 7], [cx + x, y + 10], [cx + x * 1.1 + wave(S.t, k) * 0.4, y + 14], 1.7, wool, { tip: 0.2 }); void id;
    const T = at(cx, y - 1.6 + S.nod * 0.5, 0, 0.98);
    for (const d of [-1, 1]) { const q = d < 0 ? S.ear : S.ear2; const e = plate(cv, shape([T([d * 4, -4.4]), T([d * (6.6 + q), -7.4]), T([d * (9.2 + q), -7]), T([d * 7, -3]), T([d * 5, -2.4])], 3), C, { n: 'sphere' }); patch(cv, e, [T([d * 5.6, -4.4]), T([d * (7.6 + q), -6.4]), T([d * 6.6, -3.8])], cloth6('#d89a80')); }
    const h = cv.part({ ol: 'line' }), c = T([0, 0]); cv.poly(T.all(shape([[0, -7], [4, -6.2], [6.4, -2.6], [6, 1.4], [4.6, 5], [5.2, 8.4], [3.4, 10.8], [0, 11.4], [-3.4, 10.8], [-5.2, 8.4], [-4.6, 5], [-6, 1.4], [-6.4, -2.6], [-4, -6.2]], 4)), C, { n: 'sphere', sph: [c[0], c[1], 8, 11] });
    patch(cv, h, T.all(shape([[-6, 6], [0, 4], [6, 6], [6, 12], [-6, 12]], 3)), muz, { n: 'sphere' });
    for (const d of [-1, 1]) { const p = T([d * 1.7, 6.6]); dot(cv, p[0], p[1], 0.36, 0.8, '#3a1e12', d * 0.5); const e = T([d * 4, -0.8]); eye(cv, e[0], e[1], 3.6, 4.2, { side: d, iris, lid: 0.3, tilt: -0.08, lash: true, bold: true, ir: 0.88, shut: S.shut, look: [-d * 0.14, 0.1] }); }
    ink(cv, T.all([[0, 7.6], [0, 8.8]]), '#5a3420'); ink(cv, T.all(curve([[-3, 9.4], [-1.4, 9], [0, 8.8], [1.4, 9], [3, 9.4]], 3)), '#5a3420');
    for (const [x, k] of [[-2.4, 0], [2.4, 0.2], [0, 0.1]]) lock(cv, T([x, -6]), T([x * 1.2, -8.4]), T([x * 1.6, -4.4 + wave(S.t, k) * 0.2]), 1.7, wool, { tip: 0.3 });
    cv.part({ ol: 'soft' }); cv.stroke(T.all(curve([[-5.2, 3.6], [0, 4.6], [5.2, 3.6]], 4)), 0.44, red); for (const d of [-1, 1]) { const p = T([d * 5.6, 3]); tassel(cv, p[0], p[1], 4.6, gold, red, wave(S.t, 0.2) * 0.4); }
  }
  function back(cv, S, layer) {
    const y = 27, cx = 18, L = legs(S.t);
    if (layer === 'back') {
      cv.home(0, 0); for (const [d, st] of [[-1, L.fn], [1, L.ff]]) hoofLeg(cv, [cx + d * 5.4, y + 6 + S.bob], [cx + d * 6, G - lift(st)], { m: F, hoof: pad, l: [9, 9], bend: d * 0.25, r: [3.4, 2, 1.6], hw: 2.4 });
      cv.home(0, S.bob); rod(cv, [[cx, y], [cx, y - 8]], [4.6, 3.6], C); ball(cv, cx, y - 12, 4.8, 4.8, C); for (const d of [-1, 1]) plate(cv, shape([[cx + d * 3, y - 14], [cx + d * 6, y - 18], [cx + d * 7.6, y - 16.4], [cx + d * 5, y - 12.6]], 3), C, { n: 'sphere' });
      return;
    }
    for (const [d, st] of [[-1, L.hn], [1, L.hf]]) { cv.home(0, 0); hoofLeg(cv, [cx + d * 6, y + 7 + S.bob], [cx + d * 7, G - lift(st)], { m: C, hoof: pad, l: [9, 8.6], bend: d * 0.25, r: [5, 2.3, 1.7], hw: 2.6 }); }
    cv.home(0, S.bob);
    const id = cv.part({ ol: 'soft', root: true }); cv.poly(shape([[cx - 12, y + 2], [cx - 10, y - 4], [cx - 5, y - 8], [cx, y - 9], [cx + 5, y - 8], [cx + 10, y - 4], [cx + 12, y + 2], [cx + 10.4, y + 9], [cx + 5, y + 12.4], [cx, y + 11], [cx - 5, y + 12.4], [cx - 10.4, y + 9]], 4), C, { n: 'sphere' });
    cv.crease([[cx, y - 1], [cx, y + 11]], 0.42, -0.36, { parts: [id] });
    const w = wave(S.t, -0.2) * S.sway; rug(cv, [...curve([[cx - 12.6, y - 3], [cx, y - 10.4], [cx + 12.6, y - 3]], 6), ...curve([[cx + 13.6, y + 4], [cx + 7, y + 0.4], [cx, y - 1], [cx - 7, y + 0.4], [cx - 13.6, y + 4]], 5)], [[cx - 7.4, y - 3.4, 1.7], [cx, y - 5.4, 1.9], [cx + 7.4, y - 3.4, 1.7]], curve([[cx - 13.4, y + 3.8], [cx - 7, y + 0.2], [cx, y - 1.2], [cx + 7, y + 0.2], [cx + 13.4, y + 3.8]], 4));
    // 巻いた 毛布（よこながに）
    { const r = plate(cv, rr(cx - 10.4, y - 13, 20.8, 6.2, 3), blue, { n: 'row', cx: 0.3, cy: 0.8 }); for (const x of [-6, 6]) stripe(cv, r, [[cx + x, y - 14], [cx + x, y - 6]], 0.7, leather); stripe(cv, r, [[cx - 11, y - 9.6], [cx + 11, y - 9.6]], 0.3, cloth6('#bfe0f0')); }
    for (const d of [-1, 1]) jar(cv, cx + d * 13.6 + w * 0.3, y + 5, 0.96);
    rod(cv, curve([[cx, y + 1], [cx + w * 0.4, y + 5], [cx + w, y + 10]], 4), 0.8, C); lock(cv, [cx + w, y + 9], [cx + w * 1.2, y + 12], [cx + w * 1.8, y + 15.6], 1.6, wool, { tip: 0.2, ol: 'line' });
  }
  return { paint(cv, v, l, S) { (v === 'side' ? side : v === 'front' ? front : back)(cv, S, l); }, fx(g, v, S, l) { if (l === 'under' && v === 'side') dust(g, S, 52, 49); } };
})();

// ───────────── 大きなウミガメ（古い こうら・海草・フジツボ。ひれで 泳ぐ ように）─────────────
const turtle = (() => {
  const skin = fineMat({ r: ['#1e4a4c', '#2f6e68', '#4f9a84', '#7cbf9c', '#b2dfb8', '#e8fbe2'], th: [-0.42, -0.08, 0.3, 0.66, 0.92], ln: '#0f2a30' }), far = cloth6('#2f6660');
  const shellM = fineMat({ r: ['#3a2a1c', '#5e452a', '#8a6a3c', '#b08f56', '#d6ba80', '#f8e8bc'], th: [-0.42, -0.08, 0.28, 0.62, 0.9], ln: '#22160c' }), rim = fineMat({ r: ['#54401e', '#7e642f', '#aa8c48', '#cfb26c', '#ecd89c', '#fff6d2'], ln: '#2c1e0c' }), belly = cloth6('#e2cf96'), weed = cloth6('#3f8a4a'), seat = cloth6('#2f5f92');
  const iris = ['#10222a', '#2a5a62', '#7ac0b4'];
  const spots = (cv, id, list) => { for (const [x, y, rx, ry] of list) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x, y, rx, ry, far, { bias: 0.1 }); } };
  // ひれ: つけね p → 先 q（まんなかで まがる）
  const fin = (cv, p, m, q, r, mt, o = {}) => { const id = cv.part({ ol: o.ol || 'line', root: true }); const P = curve([p, m, q], 6), n = P.length - 1; cv.stroke(P, P.map((_, i) => { const u = i / n; return r * (u < 0.25 ? 0.7 + u * 1.4 : 1.05 - (u - 0.25) * 1.02); }), mt, { bias: o.bias || 0, sw: 0.7 }); if (!o.plain) spots(cv, id, [0.4, 0.58, 0.76].map((u, i) => { const s = P[Math.round(u * n)]; return [s[0] + (i % 2 ? 0.5 : -0.4), s[1], r * 0.3, r * 0.24]; })); return id; };
  const barnacle = (cv, x, y, s) => { ball(cv, x, y, 1.1 * s, 0.9 * s, cloth6('#e4dcd0')); cv.part({ ol: 'none', cast: false }); cv.ell(x, y - 0.1 * s, 0.4 * s, 0.32 * s, cloth6('#6a5a58')); };
  const grass = (cv, S, x, y, k, h = 5) => { for (const [dx, q] of [[-0.9, 0], [0.7, 0.2], [0, 0.4]]) { const w = wave(S.t, k + q) * 0.9; lock(cv, [x + dx, y], [x + dx * 1.6 + 0.6, y - h * 0.5], [x + dx * 2 + 1.6 + w, y - h * (0.8 + q * 0.5)], 0.7, weed, { tip: 0.3, ol: 'line' }); } };
  const b = (S) => -1.2 + wave(S.t, 0) * 0.7;
  function side(cv, S, layer) {
    const y = b(S), a = wave(S.t, 0), a2 = wave(S.t, 0.12);
    cv.home(0, y);
    if (layer === 'back') { fin(cv, [20, 41], [15 + a * 3, 45], [12 + a * 8, 48.4 - Math.max(0, a) * 4], 3.2, far, { plain: true, bias: -0.1 }); fin(cv, [50, 42], [55, 44], [59 + a2 * 1.6, 47], 2.3, far, { plain: true, bias: -0.1 }); return; }
    // くび・頭
    const T = at(8.4 + S.nod * 0.7, 33.4 + S.nod * 0.6, S.nod * 0.04, 1.06), nid = cv.part({ ol: 'line' });
    cv.stroke(curve([[20, 41], [15, 38.4], [11.4, 34.6]], 5), [5, 4.8, 4.6, 4.4, 4.3, 4.2, 4.1, 4, 4, 4, 4].slice(0, curve([[20, 41], [15, 38.4], [11.4, 34.6]], 5).length), skin); cv.crease([[16.4, 35.6], [17, 39], [15.4, 42.4]], 0.24, -0.36, { parts: [nid] }); cv.crease([[14, 34.6], [14.6, 37.8], [13.2, 40.6]], 0.22, -0.3, { parts: [nid] });
    const h = cv.part({ ol: 'soft', root: true }), c = T([0, 0]);
    cv.poly(T.all(shape([[-1.6, -5.8], [2.8, -5.2], [5.6, -1.8], [5, 2.6], [1, 4.6], [-4, 4.4], [-7.4, 2.8], [-8.8, 0.2], [-6.6, -2.6], [-4.6, -4.8]], 4)), skin, { n: 'sphere', sph: [c[0], c[1], 9, 6.6] });
    spots(cv, h, [[...T([1.4, -4]), 1.5, 0.8], [...T([4, -1.8]), 1, 1.2], [...T([2.6, 1.8]), 1.3, 0.9], [...T([-3.6, -3.8]), 1, 0.6]]);
    ink(cv, T.all(curve([[-8.4, 1], [-6, 1.9], [-3, 1.4], [-0.6, 1.8]], 3)), '#123036'); { const p = T([-7.6, -0.7]); dot(cv, p[0], p[1], 0.24, 0.34, '#123036'); }
    { const p = T([-3, -1.4]); eye(cv, p[0], p[1], 3.3, 3.8, { side: 1, iris, lid: 0.2, tilt: -0.08, pr: 0.5, shut: S.shut, smile: true, look: [-0.25, 0] }); }
    // はら・こうら
    plate(cv, shape([[17, 40], [30, 41.6], [46, 41.4], [56, 39], [52, 44], [38, 46.6], [24, 45.6]], 4), belly, { n: 'row' });
    const D = cv.part({ ol: 'line' }), O = [...curve([[14.4, 40], [18, 33.4], [25, 29.4], [35, 28], [46, 29.6], [54, 34], [60.4, 40.4]], 6), ...curve([[60.4, 40.4], [48, 43.6], [34, 44], [22, 43], [14.4, 40]], 5)];
    cv.poly(O, shellM, { n: 'sphere', sph: [37, 41, 25, 14.6], cx: 0.9 });
    // こうらの もよう（六角の 板）
    for (const P of [[[24, 30.6], [28, 34], [26, 40], [20, 40]], [[28, 34], [33, 30], [39, 30], [43, 34], [40, 40], [31, 40], [28, 34]], [[43, 34], [48, 31]], [[40, 40], [43, 34], [50, 35], [54, 39]], [[33, 30], [32, 27]], [[39, 30], [40.4, 27]]]) seam(cv, D, P, 0.75, 0.22);
    for (const P of [[[30, 35], [34, 32], [38, 32]], [[45, 36], [49, 36.6]], [[22, 36], [25, 34.6]]]) cv.crease(P, 0.4, 0.26, { parts: [D] });
    { const r = plate(cv, [...curve([[13, 39.6], [22, 42.4], [35, 43.2], [49, 42.6], [61.6, 39.4]], 6), ...curve([[62, 41.4], [49, 45.8], [35, 46.4], [21, 45.4], [13.4, 41.8]], 6)], rim, { bw: 1 }); for (const x of [19, 25, 31, 37, 43, 49, 55]) seam(cv, r, [[x, 39.6], [x + 0.8, 47]], 0.6); }
    // くら（あみひもの 敷物）
    { const w = plate(cv, [...curve([[27, 29.6], [35, 27.4], [44.6, 29]], 5), ...curve([[45, 34], [36, 35.6], [27, 34.4]], 5)], seat, { n: 'row', cy: 0.4 }); stripe(cv, w, curve([[27, 33.8], [36, 35], [45, 33.4]], 5), 0.5, cloth6('#f0e6c8')); for (const x of [30, 35.6, 41]) stripe(cv, w, [[x, 27], [x + 0.4, 36]], 0.24, cloth6('#a8c8e8')); }
    grass(cv, S, 52, 33.6, 0, 5.6); barnacle(cv, 48.6, 37, 1.2); barnacle(cv, 50.8, 38.6, 0.9); barnacle(cv, 22.6, 37, 0.9);
    fin(cv, [51.6, 43.4], [56, 46], [61.6 + a2 * 1.4, 49.4 + a2], 2.6, skin); fin(cv, [22.6, 42.4], [22 + a * 4.4, 47], [26 - a * 9, 50.6 - Math.max(0, -a) * 5], 3.9, skin);
  }
  const X = 24;
  function end(cv, S, layer, bk) {
    const y = b(S), a = wave(S.t, 0);
    cv.home(0, y);
    const shellF = () => { const D = cv.part({ ol: 'line' }); cv.poly(shape([[X - 19.4, 41], [X - 15, 33.4], [X - 7, 28.8], [X, 27.8], [X + 7, 28.8], [X + 15, 33.4], [X + 19.4, 41], [X + 11, 44.6], [X, 45.6], [X - 11, 44.6]], 5), shellM, { n: 'sphere', sph: [X, 40, 20, 13.6] }); return D; };
    if (layer === 'back') {
      if (bk) { rod(cv, [[X, 36], [X, 28]], [4.4, 4], skin); ball(cv, X, 25.6, 5.2, 4.4, skin); }
      for (const d of [-1, 1]) fin(cv, [X + d * 13, 41], [X + d * (18.6), 42 - a * 2], [X + d * (23.4), 46.6 - a * 4.4], bk ? 3 : 3.6, bk ? far : skin, { plain: bk });
      if (!bk) { shellF(); plate(cv, shape([[X - 9, 30], [X, 27.4], [X + 9, 30], [X + 8.6, 36], [X - 8.6, 36]], 3), seat, { n: 'row' }); }
      return;
    }
    if (!bk) {
      const r = plate(cv, [...curve([[X - 20, 39.6], [X - 11, 36.4], [X, 35], [X + 11, 36.4], [X + 20, 39.6]], 5), ...curve([[X + 18.6, 43.6], [X + 9, 46.4], [X, 47.4], [X - 9, 46.4], [X - 18.6, 43.6]], 5)], rim, { bw: 1.4 }); for (const d of [-1, 1]) for (const k of [5, 10, 15]) seam(cv, r, [[X + d * k, 35], [X + d * k * 1.1, 48]], 0.6);
      plate(cv, shape([[X - 11, 42.4], [X, 41], [X + 11, 42.4], [X + 7, 47.6], [X, 48.6], [X - 7, 47.6]], 4), belly, { n: 'sphere' });
      cv.part({ ol: 'line' }); cv.stroke([[X, 44], [X, 40]], [6.4, 5.8], skin);
      const T = at(X, 38.4 + S.nod * 0.6, 0, 1.02), h = cv.part({ ol: 'line' }), c = T([0, 0]);
      cv.poly(T.all(shape([[0, -6.4], [4.6, -5.2], [7.2, -1.4], [6.6, 2.6], [3.6, 5.4], [0, 6.4], [-3.6, 5.4], [-6.6, 2.6], [-7.2, -1.4], [-4.6, -5.2]], 4)), skin, { n: 'sphere', sph: [c[0], c[1], 8.2, 7.6] });
      spots(cv, h, [[...T([0, -4.6]), 1.8, 1], [...T([-3.4, -4]), 1, 0.7], [...T([3.4, -4]), 1, 0.7], [...T([-6, 1.6]), 0.8, 1], [...T([6, 1.6]), 0.8, 1]]);
      for (const d of [-1, 1]) { const p = T([d * 4, -0.8]); eye(cv, p[0], p[1], 3.4, 4.2, { side: d, iris, lid: 0.18, tilt: -0.06, pr: 0.5, shut: S.shut, smile: true, look: [-d * 0.15, 0] }); const q = T([d * 0.8, 1.6]); dot(cv, q[0], q[1], 0.22, 0.32, '#123036'); }
      ink(cv, T.all(curve([[-3.6, 3.2], [-1.4, 4], [0, 3.6], [1.4, 4], [3.6, 3.2]], 3)), '#123036');
      return;
    }
    for (const d of [-1, 1]) fin(cv, [X + d * 9, 44], [X + d * 12.4, 47], [X + d * (15 + a * 0.8), 50.4 + a * 0.6], 2.6, skin);
    cv.part({ ol: 'line' }); cv.lock([X, 44], [X, 47], [X + wave(S.t, 0.2) * 1.2, 50.6], 1.6, 0.3, skin);
    const D = shellF(); for (const P of [[[X - 6, 29], [X - 7.6, 35], [X - 4, 40], [X + 4, 40], [X + 7.6, 35], [X + 6, 29]], [[X - 7.6, 35], [X - 15, 35.6]], [[X + 7.6, 35], [X + 15, 35.6]], [[X - 4, 40], [X - 6, 45]], [[X + 4, 40], [X + 6, 45]]]) seam(cv, D, P, 0.75, 0.22);
    { const w = plate(cv, [...curve([[X - 9.4, 28.6], [X, 26.8], [X + 9.4, 28.6]], 5), ...curve([[X + 9.8, 33], [X, 34.4], [X - 9.8, 33]], 5)], seat, { n: 'row', cy: 0.4 }); stripe(cv, w, curve([[X - 9.8, 32.4], [X, 33.8], [X + 9.8, 32.4]], 5), 0.5, cloth6('#f0e6c8')); }
    { const r = plate(cv, [...curve([[X - 20, 40], [X - 11, 42.8], [X, 43.8], [X + 11, 42.8], [X + 20, 40]], 5), ...curve([[X + 19, 43], [X + 10, 46.2], [X, 47.2], [X - 10, 46.2], [X - 19, 43]], 5)], rim, { bw: 1 }); for (const k of [-14, -8.6, -3, 3, 8.6, 14]) seam(cv, r, [[X + k, 39], [X + k * 1.04, 48]], 0.6); }
    grass(cv, S, X + 12.6, 33.4, 0, 5); barnacle(cv, X - 11.4, 37, 1.2); barnacle(cv, X - 13.4, 38.6, 0.9);
  }
  return {
    calm: true, dim: [108, 94],
    paint(cv, v, l, S) { if (v === 'side') side(cv, S, l); else end(cv, S, l, v === 'back'); },
    // 足もとの 水の 光（陸でも 潮の 上に いる ように）
    fx(g, v, S, l) {
      const w = v === 'side' ? 64 : 48, c = w / 2;
      if (l === 'under') { for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(arc(c, 49.6, w * 0.3 + p * w * 0.2, 1.6 + p * 1.4, 0, 360, 40), '#bff2f4', 0.75 * (1 - p), 2); } g.ell(c, 49.6, w * 0.4, 2.2, '#5ac0c8', 0.36, true); return; }
      for (let i = 0; i < 6; i++) { const p = (S.t + i * 0.31) % 1, x = v === 'side' ? 58 + p * 9 : c + (i % 2 ? 1 : -1) * (w * 0.36 + p * 8); g.ell(x, 48 - Math.sin(p * Math.PI) * (2.4 + (i % 3)), 0.55, 0.6, i % 2 ? '#e8ffff' : '#8adce0', 0.9 * (1 - p * 0.6)); }
    },
  };
})();

// ───────────── かけっこ鳥（長い 足・三色の 尾羽・頭だけ ゆれない）─────────────
const dashBird = (() => {
  const teal = fineMat({ r: ['#0e4450', '#1a6470', '#2c8c92', '#52b4b0', '#92dacc', '#e0fbf0'], th: [-0.42, -0.08, 0.3, 0.66, 0.92], ln: '#08262e' }), tealD = cloth6('#1c6a72'), creamM = fineMat({ r: ['#96785a', '#c4a47c', '#e6cca0', '#f8e8c8', '#fffaea', '#ffffff'], th: [-0.42, -0.1, 0.24, 0.56, 0.9], ln: '#5a4030' }), coral = cloth6('#ec6a52'), coralD = cloth6('#a8443a'), orange = cloth6('#f0962e'), orangeD = cloth6('#b4682a'), nav = cloth6('#30406e');
  const iris = ['#3a1a10', '#8a4418', '#e8a04a'], g0 = 56, by = 30;
  const leg = (cv, hip, foot, far) => pawLeg(cv, hip, foot, { m: far ? tealD : teal, m2: far ? orangeD : orange, paw: far ? orangeD : orange, l: [10.6, 13], r: [4.6, 1.8, 1.4], pw: 3.4, bend: -1, claw: cloth6('#4a2a20'), bias: far ? -0.1 : 0, ol: far ? 'line' : 'soft' });
  const stride = (t, k) => step(t, k, 21, 9, 0.34);
  // 尾羽（コンマの かたち）
  const plume = (cv, p, q, r, m, S, k) => { const w = wave(S.t, k) * 1.4, mx = mix(p[0], q[0], 0.5), my = mix(p[1], q[1], 0.5) - 3; const id = cv.part({ ol: 'line' }); cv.lock(p, [mx, my], [q[0] + w * 0.4, q[1] + w], r, 0.3, m, { seg: 8, ease: 2 }); cv.crease(curve([p, [mx, my], [q[0] + w * 0.4, q[1] + w]], 5), 0.16, -0.36, { parts: [id] }); };
  function side(cv, S, layer) {
    const A = stride(S.t, 0.5), B = stride(S.t, 0), up = Math.abs(wave(S.t, 0.1)) * -1.4;
    cv.home(0, 0);
    if (layer === 'back') {
      leg(cv, [37, by + 8 + up], [36 + A[0], g0 + A[1]], true);
      cv.home(0, up);
      for (const [q, r, m, k] of [[[64, by - 1], 2.7, tealD, 0], [[66, by - 7], 3, coral, 0.08], [[64, by - 13], 2.8, creamM, 0.16], [[59.6, by - 17.6], 2.6, teal, 0.24]]) plume(cv, [48, by + 0.6], q, r, m, S, k);
      return;
    }
    // くびは ゆれない: からだは up で 上下、頭は そのまま
    cv.home(0, 0);
    const H = [11, 8], N = curve([[24, by + 3 + up], [15.4, by - 0.6 + up * 0.8], [12.6, by - 10], [12.8, 11]], 6), nid = cv.part({ ol: 'line' });
    cv.stroke(N, N.map((_, i) => mix(5.6, 2.5, Math.min(1, i / (N.length - 1) * 1.25))), creamM); for (const y of [15, 18, 21]) cv.crease([[9.4, y], [12.4, y + 0.7], [15.6, y]], 0.2, -0.24, { parts: [nid] });
    cv.home(0, up);
    const id = cv.part({ ol: 'line' }); cv.poly(shape([[19, by - 1], [23, by - 6], [32, by - 8.6], [43, by - 7], [51, by - 1.6], [52, by + 2.6], [46, by + 8.6], [35, by + 11], [25, by + 9.4], [19.6, by + 5]], 5), teal, { n: 'sphere', sph: [35, by + 1, 18, 11], cx: 0.95 });
    // むねの 白い 羽毛
    for (const [x, y, k] of [[19.4, by + 1, 0], [21, by + 4.6, 0.1], [24, by + 7.4, 0.2], [22.6, by - 2.4, 0.3]]) lock(cv, [x, y - 1.6], [x + 0.6, y + 2.4], [x + 3.6, y + 4.4 + wave(S.t, k) * 0.4], 2.5, creamM, { tip: 0.25, ol: 'line' });
    leg(cv, [36, by + 7.4], [35 + B[0], g0 + B[1] - up], false);
    cv.part({ ol: 'soft', root: true }); cv.ell(37, by + 4.6, 7, 6.6, teal, { bulge: 0.8 });
    // つばさ（小さく ばたつく）
    const f = wave(S.t, 0.2) * 1.8; for (const [i, m] of [[3, tealD], [2, coral], [1, teal], [0, teal]]) lock(cv, [28 + i * 1.4, by - 1 + i * 0.7], [38 + i * 1.6, by - 1.4 + i * 1.8 + f * 0.4], [49 + i * 0.6, by - 1 + i * 2.6 + f], 2.7, m, { tip: 0.25, ol: 'line', ease: 1.9 });
    // くら（紺の 布・金の ふち）
    { const w = plate(cv, [...curve([[27.6, by - 6.6], [35, by - 9.6], [43.4, by - 7]], 5), ...curve([[43, by - 0.6], [35, by + 1.4], [28, by - 0.8]], 5)], nav, { n: 'row', cy: 0.4 }); stripe(cv, w, curve([[27.8, by - 1.2], [35, by + 1], [43.2, by - 1.2]], 5), 0.55, gold); rod(cv, curve([[28, by - 4], [23.4, by + 1], [19.6, by + 2]], 4), 0.5, leather); }
    // 頭
    cv.home(0, 0);
    const T = at(H[0], H[1], 0, 1.08), c = T([0, 0]);
    for (const [q, r, k] of [[[8.4, -6.6], 1.2, 0], [[9.6, -3.2], 1.1, 0.14], [[8.6, 0.2], 1, 0.28]]) lock(cv, T([2, -2.4]), T([5.6, q[1] - 0.6]), T([q[0] + wave(S.t, k) * 0.5, q[1] + wave(S.t, k) * 0.7]), r, coral, { tip: 0.4, ol: 'line' });
    const h = cv.part({ ol: 'line' }); cv.poly(T.all(shape([[-3.4, -3.4], [0.6, -5], [4.2, -3], [4.6, 0.8], [2, 3.6], [-2, 3.4], [-4.6, 1]], 4)), creamM, { n: 'sphere', sph: [c[0], c[1], 6, 5.6] });
    cv.part({ ol: 'line' }); cv.poly(T.all(shape([[-3.4, -1.6], [-7, -0.6], [-10.6, 1.8], [-7, 2.8], [-3, 2.2]], 3)), orange, { n: 'sphere' }); ink(cv, T.all([[-10, 1.7], [-6.6, 1.5], [-3, 1]]), '#7a3a10');
    cv.glaze(...T([1.4, 1.6]), 1.5, 1, '#ff8a6a', 0.55, { parts: [h] });
    { const p = T([-1, -1.3]); eye(cv, p[0], p[1], 3.6, 4.2, { side: 1, iris, lid: 0.12, tilt: 0.16, pr: 0.5, shut: S.shut, look: [-0.35, 0] }); }
  }
  const cx = 20;
  function end(cv, S, layer, bk) {
    const A = stride(S.t, 0.5), B = stride(S.t, 0), up = Math.abs(wave(S.t, 0.1)) * -1.4, lift = (s) => Math.max(0, -s[1] * 0.75);
    const legsF = () => { cv.home(0, 0); for (const [d, s] of [[-1, A], [1, B]]) pawLeg(cv, [cx + d * 5, by + 9 + up], [cx + d * 5.4, g0 - lift(s)], { m: teal, m2: orange, paw: orange, l: [8.4, 10], r: [4.4, 1.9, 1.5], pw: 3.6, bend: d * 0.2, dir: 0, claw: bk ? null : cloth6('#4a2a20') }); cv.home(0, up); };
    if (layer === 'back') {
      cv.home(0, up);
      if (!bk) { for (const [q, r, m, k] of [[[cx - 14, by - 11], 2.7, tealD, 0], [[cx + 14, by - 11], 2.7, tealD, 0.3], [[cx - 8, by - 16], 2.9, coral, 0.1], [[cx + 8, by - 16], 2.9, coral, 0.2]]) plume(cv, [cx, by], q, r, m, S, k); ball(cv, cx, by + 1, 12, 9, tealD); }
      else { cv.home(0, 0); rod(cv, [[cx, by], [cx, 12]], [4.4, 2.8], creamM); ball(cv, cx, 8, 4.8, 4.8, creamM); for (const d of [-1, 0, 1]) lock(cv, [cx, 6], [cx + d * 3, 1.6], [cx + d * 5 + wave(S.t, d * 0.2) * 0.4, -0.6 + Math.abs(d) * 1.6], 1.2, coral, { tip: 0.4, ol: 'line' }); }
      return;
    }
    legsF();
    const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 12, by - 1], [cx - 7, by - 6.6], [cx, by - 8], [cx + 7, by - 6.6], [cx + 12, by - 1], [cx + 10.6, by + 7], [cx + 5, by + 11], [cx, by + 12], [cx - 5, by + 11], [cx - 10.6, by + 7]], 4), teal, { n: 'sphere' });
    for (const d of [-1, 1]) { const f = wave(S.t, 0.2) * 1.4; for (const [i, m] of [[2, tealD], [1, coral], [0, teal]]) lock(cv, [cx + d * 9, by - 2 + i], [cx + d * (13.6 - i * 0.6), by + 3 + i - f * 0.3], [cx + d * (15.4 - i * 1.4), by + 7 + i * 1.6 - f], 2.4, m, { tip: 0.3, ol: 'line' }); }
    if (bk) {
      const w = plate(cv, [...curve([[cx - 10, by - 5], [cx, by - 9.6], [cx + 10, by - 5]], 5), ...curve([[cx + 11, by + 0.6], [cx, by - 1.6], [cx - 11, by + 0.6]], 5)], nav, { n: 'row', cy: 0.4 }); stripe(cv, w, curve([[cx - 11, by + 0.2], [cx, by - 2], [cx + 11, by + 0.2]], 5), 0.55, gold);
      for (const [q, r, m, k] of [[[cx - 9.6, by + 11], 2.8, tealD, 0], [[cx + 9.6, by + 11], 2.8, tealD, 0.3], [[cx - 5.4, by + 14.6], 3, coral, 0.1], [[cx + 5.4, by + 14.6], 3, coral, 0.2], [[cx, by + 16], 3.2, creamM, 0.16]]) { const x = wave(S.t, k) * 0.9; cv.part({ ol: 'line' }); cv.lock([cx, by + 1], [mix(cx, q[0], 0.9), mix(by, q[1], 0.45)], [q[0] + x, q[1]], r, 0.3, m, { seg: 8, ease: 1.9 }); }
      return;
    }
    for (const d of [-1, 1]) { const w = plate(cv, shape([[cx + d * 7, by - 6], [cx + d * 12, by - 2.6], [cx + d * 12.6, by + 3], [cx + d * 8, by + 1.6]], 2), nav, { n: 'row' }); stripe(cv, w, [[cx + d * 13, by + 2.4], [cx + d * 7.6, by + 1]], 0.55, gold); }
    for (const [x, y, k] of [[-5.4, 3, 0], [5.4, 3, 0.2], [-2.6, 6, 0.1], [2.6, 6, 0.3], [0, 7, 0.15]]) lock(cv, [cx + x, by + y - 5], [cx + x * 1.1, by + y - 1], [cx + x * 0.8 + wave(S.t, k) * 0.4, by + y + 3], 2.7, creamM, { tip: 0.25, ol: 'line' });
    cv.home(0, 0); cv.part({ ol: 'soft', root: true }); cv.stroke([[cx, by + 3 + up], [cx, by - 2]], [5, 4], creamM);
    const T = at(cx, by - 4.4, 0, 1.14), c = T([0, 0]); for (const d of [-1, 0, 1]) lock(cv, T([d * 1.4, -3.6]), T([d * 3.6, -7]), T([d * 5.6 + wave(S.t, d * 0.2) * 0.4, -7.6 - (d ? 0 : 1.4)]), 1.15, coral, { tip: 0.4, ol: 'line' });
    const h = cv.part({ ol: 'line' }); cv.poly(T.all(shape([[0, -5.2], [4, -4], [5.8, -0.6], [4.6, 3], [0, 4.6], [-4.6, 3], [-5.8, -0.6], [-4, -4]], 4)), creamM, { n: 'sphere', sph: [c[0], c[1], 6.6, 6] });
    for (const d of [-1, 1]) { cv.glaze(...T([d * 4, 1.8]), 1.3, 0.9, '#ff8a6a', 0.55, { parts: [h] }); const p = T([d * 3.1, -1]); eye(cv, p[0], p[1], 3.2, 4.2, { side: d, iris, lid: 0.12, tilt: 0.16, pr: 0.5, shut: S.shut, look: [-d * 0.2, 0] }); }
    cv.part({ ol: 'line' }); cv.poly(T.all(shape([[-2.2, 0.6], [0, -0.6], [2.2, 0.6], [1.6, 3], [0, 5.4], [-1.6, 3]], 3)), orange, { n: 'sphere' }); ink(cv, T.all(curve([[-1.7, 2.2], [0, 3], [1.7, 2.2]], 3)), '#7a3a10');
  }
  return { calm: true, dim: [108, 100], hopY: (S) => Math.abs(wave(S.t, 0.1)) * -1.4, paint(cv, v, l, S) { if (v === 'side') side(cv, S, l); else end(cv, S, l, v === 'back'); }, fx(g, v, S, l) { if (l === 'under' && v === 'side') dust(g, S, 50, 55, 5); } };
})();

// ───────────── 星をつないだ馬（すきとおる 夜の 体・星と 線）─────────────
const starHorse = (() => {
  const night = fineMat({ r: ['#101c48', '#182c68', '#23428c', '#3560ae', '#5a8cd0', '#a8d4f8'], th: [-0.42, -0.04, 0.36, 0.74, 0.94], ln: '#0a1230' }), pale = cloth6('#9ac4f0'), mist = cloth6('#c8e4ff'), silver = tone('silver');
  const st = (cv, x, y, r, on) => { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(x, y, r * (on ? 1.18 : 1), 0.34), gem6('#ffe9a0'), { n: [-0.4, -0.6], bias: 0.5 }); };
  // 線で つなぐ（星の あいだ）
  const link = (cv, P, S, r = 1.25) => { cv.part({ ol: 'none', cast: false }); cv.stroke(P, 0.17, mist, { n: [-0.4, -0.6], bias: 0.5 }); P.forEach(([x, y], i) => st(cv, x, y, r * (i % 2 ? 0.86 : 1.1), (i + S.f) % 3 === 0)); };
  return horse({
    coat: { m: night, far: cloth6('#1a2c60'), muz: cloth6('#4a78bc'), c: '#2c509c' }, dark: '#080e28', mane: pale, mane2: mist, iris: ['#3a5ac0', '#a8d8ff', '#ffffff'], eye: { white: '#eaf6ff', rim: '#060c24' }, lid: 0.14, tilt: 0.1, earIn: cloth6('#7aa8e0'),
    maneStyle: 'wild', maneLen: 1.15, tailLen: 1.15, hoof: silver, sock: cloth6('#6a9ad8'), sock2: cloth6('#3a5a98'), bridle: { m: silver, metal: gold }, breast: silver,
    saddle: { pad: cloth6('#e8eefc'), seat: cloth6('#38549c'), trim: gold, strap: silver, metal: gold, h: 7.6 },
    tack(cv, S, y) { link(cv, [[18.4, y + 1.6], [23.6, y - 1.6], [26, y + 4.6], [31, y + 6.6]], S); link(cv, [[42.4, y + 5], [44.6, y - 4.4], [49.6, y + 0.4], [47, y + 5.6]], S); },
    neck(cv, S, id, nk, y) { link(cv, [[18.4, y + 1.6], [18.8, y - 5.6], [nk.x + 7.6, nk.y + 2.4]], S, 1.1); },
    chest(cv, S, id, cx, y) { link(cv, [[cx - 8, y + 1], [cx - 5.4, y + 6.4], [cx, y + 9], [cx + 5.4, y + 6.4], [cx + 8, y + 1]], S); },
    rump(cv, S, id, cx, y) { link(cv, [[cx - 8.6, y - 1.6], [cx - 6.4, y + 4.4], [cx - 2.6, y + 8]], S); link(cv, [[cx + 8.6, y - 1.6], [cx + 6.4, y + 4.4], [cx + 2.6, y + 8]], S); },
    headX(cv, T, S) { const p = T([-1.6, -4.2]); st(cv, p[0], p[1], 2.1, S.f % 3 === 0); },
    headF(cv, T, S) { const p = T([0, -4]); st(cv, p[0], p[1], 2.4, S.f % 3 === 0); },
    maneF: maneFront({ mane: pale, mane2: mist, len: 1.05 }),
    fx(g, v, S, l) {
      const w = v === 'side' ? 64 : 36;
      if (l === 'under') { g.ell(w / 2, 49, w * 0.36, 1.8, '#7ab0ff', 0.4, true); if (v === 'side') for (let i = 0; i < 5; i++) { const p = (S.t + i / 5) % 1; g.star(50 + p * 14, 48 - (i % 3) * 3 - p * 3, 1.5 * (1 - p) + 0.2, '#fff0b8', 0.9 * (1 - p)); } return; }
      motes(g, S, w, 46, ['#d8ecff', '#fff2b8', '#9ac8ff'], 6, 0.9);
    },
  });
})();

export const SIDE_BEASTS = { sr_camel: camel, sr_turtle: turtle, sr_dash_bird: dashBird, sr_star_horse: starHorse };
