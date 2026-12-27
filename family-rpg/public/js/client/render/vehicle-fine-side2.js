// たのまれごと・より道の ごほうびの 乗り物（data/vehicles-side.js）の こまかい 絵 2: 道具・術 8つ
//   いさり火の小舟・雑貨屋の配達三輪・青い鬼火・紙の大だこ・大きな湯おけ・風車ぐるま・黒石のすべり板・鉄の葉の舟
//   生き物の 4つは vehicle-fine-side.js。かき方の きまりは vehicle-fine-kit.js（ひだりむき・じめん y = 50・1マス = 4ドット）
import { shape, curve } from './vehicle-fine-kit.js';
import {
  gloss, rubber, pitch, snow, white, cream, chrome, gold, steel, iron, wood, board, leather, bronze, silver, inside, lampOn, lampRed, cloth6, gem6, fineMat, mix, TAU, wave, clamp,
  bandY, bandX, rr, plate, box, rod, ball, stripe, patch, seam, star, wheel, wheelF, arc, text,
  gpoly, puff, glowDot, speedLines, sparkles, jig,
} from './vehicle-fine-machine.js';

const G = 50;
const shine = (cv, y0, y1, k = 1) => bandY(cv, [[y0, 0.2 * k], [mix(y0, y1, 0.14), 0], [mix(y0, y1, 0.55), -0.16], [y1, -0.5 * k]]);
// 水の 輪と しぶき（舟・湯おけ）
const ripples = (g, S, v, w, y = 49.6, col = '#cdefff') => { const c = w / 2; for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(arc(c, y, w * 0.34 + p * w * 0.17, 1.5 + p * 1.3, 0, 360, 44), col, 0.8 * (1 - p), 2); } g.ell(c, y, w * 0.42, 2.1, '#5ab0dc', 0.34, true); void v; };
const splash = (g, S, v, w) => { const c = w / 2; for (let i = 0; i < 8; i++) { const p = (S.t + i * 0.37) % 1, d = v === 'side' ? 1 : i % 2 ? 1 : -1, x = v === 'side' ? w - 6 + p * 9 : c + d * (w * 0.4 + p * 6); g.ell(x, 49 - Math.sin(p * Math.PI) * (2.6 + (i % 3) * 1.3), 0.55, 0.6, i % 3 ? '#eafaff' : '#8ad0f0', 0.95 * (1 - p * 0.5)); } };
// 炎の かたち（cx・足もと y・はば w・高さ h。sweep … 上が うしろへ）
const flame = (t, cx, y, w, h, k = 0, sweep = 0) => { const a = Math.sin((t + k) * TAU) * w * 0.22, b = Math.sin((t + k + 0.3) * TAU) * w * 0.2; return shape([[cx - w * 0.5, y - h * 0.16], [cx - w * 0.3, y], [cx + w * 0.3, y], [cx + w * 0.5, y - h * 0.18], [cx + w * 0.34 + b + sweep * 0.4, y - h * 0.48], [cx + a + sweep, y - h], [cx - w * 0.16 + a * 0.6 + sweep * 0.5, y - h * 0.62], [cx - w * 0.42 + b * 0.5 + sweep * 0.2, y - h * 0.44]], 3); };

// ───────────── いさり火の小舟（舳先の 鉄かごの 火・網・ガラスの 浮き玉）─────────────
const squidBoat = (() => {
  const hull = fineMat({ r: ['#2c2620', '#4a3f34', '#70604c', '#968264', '#bea884', '#ecdcb8'], th: [-0.34, 0, 0.34, 0.68, 0.92], ln: '#1a140e' }), navy = gloss('#27507c', 1, 0.3), rope = cloth6('#d8bc84'), net = cloth6('#4c8a86'), glassB = gem6('#58c8b8'), ember = gem6('#ff8a2a');
  const b = (S) => wave(S.t, 0) * 0.5;
  const float = (cv, x, y, r) => { ball(cv, x, y, r, r, glassB); cv.part({ ol: 'none', cast: false }); cv.stroke(arc(x, y, r * 0.95, r * 0.4, 0, 180, 8), 0.18, rope); cv.part({ ol: 'none', cast: false }); cv.stroke([[x, y - r], [x + r * 0.3, y], [x, y + r]], 0.18, rope); };
  // 鉄かご（中に まき。火は fx）
  const basket = (cv, x, y, s) => { for (const [a, c] of [[-1.6, 1], [0.4, 0.4], [1.8, 1.1]]) rod(cv, [[x + a * s - 1.4 * s, y + 0.6], [x + a * s + 1.2 * s, y - 2.4 * s * c]], 0.7 * s, ember, { ol: 'soft' }); for (const d of [-1, -0.36, 0.36, 1]) rod(cv, [[x + d * 3.4 * s, y - 2.4 * s], [x + d * 2 * s, y + 2.6 * s]], 0.36 * s, iron); for (const [q, r] of [[-2.2, 3.5], [0.2, 2.8], [2.6, 2]]) rod(cv, curve([[x - r * s, y + q * s], [x, y + q * s + 0.8 * s], [x + r * s, y + q * s]], 4), 0.4 * s, iron); };
  const paint = (cv, v, l, S) => {
    cv.home(0, b(S)); const w = wave(S.t, 0.2);
    if (v === 'side') {
      if (l === 'back') {
        plate(cv, shape([[8, 37], [22, 36], [44, 36], [54, 35], [50, 43], [12, 43]], 3), inside, { n: [0, 0] });
        rod(cv, curve([[8, 34.6], [18, 37], [34, 37.6], [50, 35.6], [56, 33]], 5), 0.8, hull); // むこうの ふち
        rod(cv, [[10, 37], [9, 23.6], [5, 18.6]], 0.72, iron); return; // 火かごの うで
      }
      const id = plate(cv, shape([[-1, 28.4], [2.6, 30], [8, 35], [20, 38.4], [36, 38.8], [50, 36.6], [57.6, 32], [59.4, 33], [56, 42.4], [49, 48.4], [36, 49.6], [18, 49.6], [9, 46], [3.4, 38]], 4), hull, { n: [-0.05, -0.05], tex: shine(cv, 32, 50) });
      for (const P of [[[4, 37], [14, 41.6], [34, 42.6], [50, 40.6], [58, 36.6]], [[8, 42], [18, 45.4], [34, 46.2], [50, 44.4], [56, 41]]]) seam(cv, id, curve(P, 5), 0.6, 0.18);
      patch(cv, id, [...curve([[7, 45], [18, 48], [36, 48.4], [52, 45.4]], 5), [54, 52], [4, 52]], navy, { n: [-0.05, 0.2] }); stripe(cv, id, curve([[6, 44.4], [18, 47.6], [36, 48], [52, 45]], 5), 0.3, white);
      rod(cv, curve([[-1.2, 28], [3, 30.2], [8, 35], [20, 38.4], [36, 38.8], [50, 36.6], [58.6, 31.4]], 5), 0.85, wood);
      for (const x of [17, 28, 40]) { rod(cv, [[x, 37.8], [x + 0.2, 41.6]], 0.6, wood); }
      // 網と 浮き玉（ともの ほう）
      { const n = plate(cv, shape([[43, 36.4], [46, 32.6], [51, 31.6], [56, 32.8], [55, 40], [49, 42 + w * 0.3], [44, 40.4]], 4), net, { n: 'sphere' }); for (let i = 0; i < 6; i++) { cv.crease([[42 + i * 2.6, 31], [46 + i * 2.6, 43]], 0.14, -0.5, { parts: [n] }); cv.crease([[46 + i * 2.6, 31], [41 + i * 2.6, 43]], 0.14, -0.5, { parts: [n] }); } }
      float(cv, 46.4, 43.2 + w * 0.3, 2.1); float(cv, 51, 41.8 + w * 0.3, 1.8); float(cv, 9.4, 39.4 + w * 0.2, 1.7);
      basket(cv, 4.4, 19.4, 1.05); return;
    }
    const cx = 20, back = v === 'back';
    if (l === 'back') { plate(cv, shape([[cx - 15, 37], [cx, 35], [cx + 15, 37], [cx + 13, 43], [cx - 13, 43]], 3), inside, { n: [0, 0] }); if (back) { rod(cv, [[cx, 37], [cx, 18], [cx + 6, 10]], 0.7, iron); basket(cv, cx + 9, 8.6, 1); } else rod(cv, curve([[cx - 15, 37], [cx, 34.6], [cx + 15, 37]], 5), 0.8, hull); return; }
    const id = plate(cv, shape(back ? [[cx - 17, 36], [cx - 9, 37.6], [cx, 38], [cx + 9, 37.6], [cx + 17, 36], [cx + 15, 43.6], [cx + 9, 48.6], [cx, 49.8], [cx - 9, 48.6], [cx - 15, 43.6]] : [[cx - 17, 36], [cx - 9, 37], [cx - 3, 33.4], [cx, 31.4], [cx + 3, 33.4], [cx + 9, 37], [cx + 17, 36], [cx + 14, 44], [cx + 7, 48.8], [cx, 50], [cx - 7, 48.8], [cx - 14, 44]], 4), hull, { n: [-0.05, -0.05], tex: shine(cv, 33, 50) });
    patch(cv, id, [...curve([[cx - 17, 44], [cx - 8, 47], [cx, 47.8], [cx + 8, 47], [cx + 17, 44]], 5), [cx + 18, 52], [cx - 18, 52]], navy, { n: [-0.05, 0.2] }); for (const y of [40, 43.4]) seam(cv, id, curve([[cx - 17, y - 1], [cx, y + 1.4], [cx + 17, y - 1]], 5), 0.6, 0.18);
    rod(cv, curve(back ? [[cx - 17.4, 35.6], [cx - 9, 37.4], [cx, 37.8], [cx + 9, 37.4], [cx + 17.4, 35.6]] : [[cx - 17.4, 35.6], [cx - 9, 36.8], [cx - 3, 33.4], [cx, 31.2], [cx + 3, 33.4], [cx + 9, 36.8], [cx + 17.4, 35.6]], 4), 0.85, wood);
    if (back) { const n = plate(cv, shape([[cx - 8, 37], [cx - 4, 34.6], [cx + 4, 34.6], [cx + 8, 37], [cx + 6.4, 43 + w * 0.3], [cx, 44.4], [cx - 6.4, 43]], 4), net, { n: 'sphere' }); for (let i = -4; i < 5; i++) { cv.crease([[cx + i * 2.4 - 3, 34], [cx + i * 2.4 + 3, 46]], 0.14, -0.5, { parts: [n] }); cv.crease([[cx + i * 2.4 + 3, 34], [cx + i * 2.4 - 3, 46]], 0.14, -0.5, { parts: [n] }); } float(cv, cx - 9, 42.6 + w * 0.3, 2); float(cv, cx + 8.6, 43 - w * 0.2, 2.2); float(cv, cx + 4.4, 44.6, 1.6); return; }
    rod(cv, [[cx, 34], [cx, 50]], 0.8, wood); for (const d of [-1, 1]) float(cv, cx + d * 11.4, 41.4 + w * 0.3 * d, 1.9);
    rod(cv, [[cx - 7, 36.6], [cx - 10.6, 28], [cx - 15.4, 24]], 0.7, iron); basket(cv, cx - 16.6, 24.6, 1.05);
  };
  return {
    dim: [104, 94], crop: () => 33, hopY: (S) => b(S), paint,
    fx(g, v, S, l) {
      const w = v === 'side' ? 60 : 40, y0 = b(S), [x, y, s] = v === 'side' ? [4.4, 18.4 + y0, 1.05] : v === 'front' ? [3.4, 23.8 + y0, 1.05] : [29, 7.8 + y0, 1];
      if (l === 'under') { ripples(g, S, v, w); glowDot(g, x, y - 4, 13, '#ff9a3a', 0.32); if (v === 'back') { gpoly(g, flame(S.t, x, y + 1.6, 6.4 * s, 11 * s, 0, 0.6), '#ff7a1e', 0.9); gpoly(g, flame(S.t, x, y + 1, 4 * s, 7 * s, 0.3, 0.4), '#ffe070', 0.95); } return; }
      splash(g, S, v, w);
      if (v !== 'back') { const sw = v === 'side' ? 3.4 : 0.6; gpoly(g, flame(S.t, x, y + 1.6, 6.6 * s, 12 * s, 0, sw), '#ff6a1a', 0.85); gpoly(g, flame(S.t, x, y + 1.2, 4.8 * s, 8.6 * s, 0.3, sw * 0.7), '#ffb040', 0.9); gpoly(g, flame(S.t, x, y + 0.8, 2.6 * s, 5 * s, 0.6, sw * 0.4), '#fff4b0', 0.95); }
      for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; g.ell(x + (v === 'side' ? p * 9 : Math.sin(i * 2 + p * 3) * 3), y - 8 - p * 9, 0.45, 0.5, '#ffd070', 0.95 * (1 - p)); }
    },
  };
})();

// ───────────── 雑貨屋の配達三輪（前の 荷台に 品物・2つの 前輪）─────────────
const shopTrike = (() => {
  const green = gloss('#2f7a62', 1, 0.3), greenD = gloss('#1f5a4a', 1, 0.2), red = cloth6('#c8443a'), cheese = cloth6('#f2c04a'), bread = cloth6('#c88444'), paper = cloth6('#e8dcc0'), bot = [gem6('#5aa0e8'), gem6('#e0608a'), gem6('#8ad068')], tan = cloth6('#8a5a34');
  const bottle = (cv, x, y, s, m) => { plate(cv, shape([[x - 1.5 * s, y], [x - 1.7 * s, y - 3.4 * s], [x - 0.6 * s, y - 5 * s], [x - 0.6 * s, y - 6.4 * s], [x + 0.6 * s, y - 6.4 * s], [x + 0.6 * s, y - 5 * s], [x + 1.7 * s, y - 3.4 * s], [x + 1.5 * s, y]], 2), m, { n: 'sphere' }); box(cv, x - 0.8 * s, y - 7.4 * s, 1.6 * s, 1.4 * s, leather, { r: 0.3 }); };
  const loaf = (cv, x, y, s) => { const id = plate(cv, shape([[x - 4.4 * s, y], [x - 4.6 * s, y - 2.4 * s], [x, y - 4 * s], [x + 4.6 * s, y - 2.4 * s], [x + 4.4 * s, y]], 3), bread, { n: 'sphere' }); for (const k of [-2, 0, 2]) cv.crease([[x + k * s - 0.7, y - 1.6 * s], [x + k * s + 0.7, y - 3.4 * s]], 0.32, 0.4, { parts: [id] }); };
  const goods = (cv, x, y, S) => { bottle(cv, x + 3.6, y, 1.08, bot[0]); bottle(cv, x + 7.4, y, 0.94, bot[1]); loaf(cv, x + 13.6, y, 0.92); { const r = plate(cv, rr(x + 9.4, y - 10.6, 2.8, 10.6, 1.2), paper, { n: 'row' }); stripe(cv, r, [[x + 9, y - 5], [x + 13, y - 5]], 0.5, red); } box(cv, x + 12.8, y - 7.6, 6, 4.4, cheese, { r: 0.6 }); for (const [a, q] of [[14.4, 6.2], [16.8, 5.2]]) { cv.part({ ol: 'none', cast: false }); cv.ell(x + a, y - q, 0.6, 0.5, tan); } void S; };
  // 看板（買い物ぶくろの しるし）
  const mark = (cv, x, y, s) => { ball(cv, x, y, 3.7 * s, 3.7 * s, cream); plate(cv, rr(x - 1.8 * s, y - 0.8 * s, 3.6 * s, 3 * s, 0.5), red, { ol: 'soft', bw: 0.5 }); cv.part({ ol: 'none', cast: false }); cv.stroke(arc(x, y - 0.8 * s, 1.1 * s, 1.4 * s, 180, 360, 8), 0.24, red); };
  return {
    step: true, dim: [100, 94], crop: () => 42,
    paint(cv, v, l, S) {
      const j = jig(S) * 0.6; cv.home(0, 0);
      if (v === 'side') {
        const F = [10.6, G - 7], R = [47, G - 9], P = [33.4, G - 9];
        const a = -S.t * TAU, ped = (k) => [P[0] + Math.cos(a) * 3.8 * k, P[1] + Math.sin(a) * 3.8 * k];
        if (l === 'back') {
          wheel(cv, F[0] + 2.4, F[1], 6.8, S, { k: 'wire', m: chrome, n: 10, tw: 1.4 }); wheel(cv, R[0], R[1], 9, S, { k: 'wire', m: chrome, n: 12, tw: 1.4, hub: green });
          { const p = ped(-1); rod(cv, [P, p], 0.6, steel); plate(cv, rr(p[0] - 2.2, p[1] - 0.7, 4.4, 1.4, 0.4), rubber, { bw: 0.4 }); }
          cv.home(0, j); goods(cv, -0.6, 25.4, S); cv.home(0, 0);
          rod(cv, curve([[20, 38], [27, 40.4], P], 4), 1.2, green); rod(cv, [P, R], 0.8, green); rod(cv, [P, [38, 30.4]], 0.95, green); rod(cv, [[38.4, 32.4], R], 0.7, green); rod(cv, [[20.4, 33], [38.2, 32.4]], 0.9, green);
          cv.part({ ol: 'none', cast: false }); cv.stroke([[P[0], P[1] - 2.8], [R[0], R[1] - 1.8]], 0.2, pitch); cv.stroke([[P[0], P[1] + 2.8], [R[0], R[1] + 1.8]], 0.2, pitch); ball(cv, P[0], P[1], 2.8, 2.8, steel); ball(cv, P[0], P[1], 1.6, 1.6, rubber, { ol: 'none' });
          rod(cv, curve([[37.4, 38.4], [42.6, 31.4], [50, 30.6], [56.6, 38]], 5), 0.8, green); // 泥よけ
          rod(cv, [[38, 31], [38, 29]], 0.8, chrome); cv.part({ ol: 'line' }); cv.poly(shape([[32.6, 28.4], [36, 28.6], [41, 27.2], [43.4, 28.2], [41.6, 31], [36.6, 31], [33, 30]], 3), leather, { n: 'sphere' });
          return;
        }
        { const p = ped(1); rod(cv, [P, p], 0.65, chrome); plate(cv, rr(p[0] - 2.4, p[1] - 0.7, 4.8, 1.5, 0.4), rubber, { bw: 0.4 }); }
        cv.home(0, j);
        const id = plate(cv, [[-1.6, 25.6], [21.6, 25.6], [20.4, 40.4], [0.4, 40.4]], green, { n: [-0.05, -0.05], tex: shine(cv, 25, 41) }); for (const y of [30.4, 35.4]) seam(cv, id, [[-2, y], [22, y]], 0.5, 0.18); plate(cv, rr(-2.6, 24.2, 25.2, 2.4, 0.8), wood, { bw: 0.7 }); plate(cv, rr(-0.6, 39.2, 22, 2.2, 0.7), wood, { bw: 0.7 }); mark(cv, 10, 33, 1.02);
        rod(cv, [[21.6, 27], [24, 21.4], [28, 21.2]], 0.7, chrome); rod(cv, [[25.6, 21], [29.6, 21.6]], 1, leather); ball(cv, 23.2, 22.6, 1.2, 1.2, gold);
        headlampS(cv, -2.6, 36.4);
        cv.home(0, 0); wheel(cv, F[0], F[1], 7, S, { k: 'wire', m: chrome, n: 10, tw: 1.5, hub: green }); rod(cv, [[F[0], F[1]], [F[0], 41]], 0.8, steel); return;
      }
      const cx = 20, back = v === 'back';
      if (l === 'back') {
        if (back) { cv.home(0, j); plate(cv, rr(cx - 14, 27, 28, 10, 1), greenD, { bw: 1 }); for (const d of [-1, 1]) { cv.home(0, 0); wheelF(cv, cx + d * 16, G, 3.2, 14, S, { up: true }); } rod(cv, curve([[cx - 10.6, 25.4], [cx, 24], [cx + 10.6, 25.4]], 4), 0.7, chrome); }
        else { wheelF(cv, cx, G, 3.2, 17, S); rod(cv, curve([[cx - 11, 24.4], [cx - 5, 22.6], [cx + 5, 22.6], [cx + 11, 24.4]], 4), 0.7, chrome); for (const d of [-1, 1]) rod(cv, [[cx + d * 8.6, 23.4], [cx + d * 11.8, 24.8]], 1, leather); }
        return;
      }
      if (back) {
        wheelF(cv, cx, G, 3.4, 18, S, { up: true }); plate(cv, rr(cx - 2.6, 30.4, 5.2, 8, 2.2), green, { bw: 1.2 }); for (const d of [-1, 1]) { rod(cv, [[cx + d * 2.8, 41], [cx + d * 2.4, 34]], 0.7, green); const y = G - 9 + d * Math.sin(-S.t * TAU) * 3.8; plate(cv, rr(cx + d * 6 - 2.2, y - 0.7, 4.4, 1.5, 0.4), rubber, { bw: 0.4 }); }
        cv.part({ ol: 'line' }); cv.poly(shape([[cx - 4.6, 28.6], [cx, 27.2], [cx + 4.6, 28.6], [cx + 3.4, 32], [cx, 32.8], [cx - 3.4, 32]], 3), leather, { n: 'sphere' }); lampS(cv, cx, 36.4); plate(cv, rr(cx - 3, 38.6, 6, 2.6, 0.4), white, { n: [-0.1, -0.2] }); text(cv, cx - 1.9, 39.2, '38', '#2a7a4a'); return;
      }
      for (const d of [-1, 1]) wheelF(cv, cx + d * 16.4, G, 3.4, 14, S);
      rod(cv, [[cx - 16, 43], [cx + 16, 43]], 0.9, steel);
      cv.home(0, j); goods(cv, cx - 9.8, 29.8, S);
      const id = plate(cv, [[cx - 15, 29.6], [cx + 15, 29.6], [cx + 13.6, 44.4], [cx - 13.6, 44.4]], green, { n: [-0.05, -0.05], tex: shine(cv, 29, 45) }); for (const y of [34.4, 39.4]) seam(cv, id, [[cx - 15, y], [cx + 15, y]], 0.5, 0.18); plate(cv, rr(cx - 16, 28.2, 32, 2.5, 0.8), wood, { bw: 0.7 }); plate(cv, rr(cx - 14.4, 43.2, 28.8, 2.2, 0.7), wood, { bw: 0.7 }); mark(cv, cx, 37, 1.16);
      for (const d of [-1, 1]) { ball(cv, cx + d * 9.8, 37.4, 2.2, 2.2, chrome); ball(cv, cx + d * 9.8, 37.4, 1.5, 1.5, lampOn, { ol: 'none' }); }
    },
    fx(g, v, S, l) { if (l === 'under' && v === 'side') for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, 56 + p * 7, 49 - p * 3, 0.7 + p * 1.3, 0.55 * (1 - p), ['#ffffff', '#e4dccc', '#b8ac98']); } },
  };
})();
function headlampS(cv, x, y) { ball(cv, x, y, 1.7, 2, chrome); ball(cv, x - 0.5, y, 1, 1.4, lampOn, { ol: 'none' }); }
function lampS(cv, x, y) { ball(cv, x, y, 1.5, 1.3, lampRed); }

// ───────────── 青い鬼火（足もとの 青い 炎・ついて くる 3つの 火の玉）─────────────
const onibi = (() => {
  const B = ['#1e4ad8', '#3a8cff', '#8fe0ff', '#f0ffff'];
  // 火の玉（尾は うしろへ）
  const wisp = (g, x, y, r, S, k, v) => { const sx = v === 'side' ? r * 3.2 : Math.sin((S.t + k) * TAU) * r * 0.8, sy = v === 'side' ? -r * 1.1 : -r * 3; glowDot(g, x, y, r * 3, '#4a9aff', 0.5); [1, 0.72, 0.44].forEach((q, i) => { const w = Math.sin((S.t * 2 + k + i * 0.2) * TAU) * r * 0.36; gpoly(g, shape([[x - r * q, y + (v === 'side' ? 0 : r * 0.2)], [x - r * 0.4 * q, y + r * q], [x + r * 0.6 * q, y + r * 0.9 * q], [x + r * q, y], [x + sx * 0.5 * q + (v === 'side' ? 0 : r * 0.4 * q), y + sy * 0.45 * q + w * 0.5], [x + sx * q, y + sy * q + w], [x + sx * 0.3 * q - r * 0.3 * q, y + sy * 0.5 * q - r * 0.2 * q], [x - r * 0.6 * q, y - r * 0.8 * q]], 3), B[i + 1], 0.92); }); };
  const orb = (S, i, v) => { const a = S.t * TAU + (i * TAU) / 3; return v === 'side' ? { x: [45, 49, 40][i] + Math.cos(a) * 3, y: [14, 25, 8][i] + Math.sin(a) * 3.4, z: -1 } : { x: 26 + [-21, 21, 18][i] + Math.cos(a) * 1.6, y: [18, 24, 11][i] + Math.sin(a) * 3.4, z: 1 }; };
  return {
    dim: [100, 94], run: true, crop: () => 42, lean: () => -0.24, ghosts: (v) => (v === 'side' ? [[14, 1, 0.14], [7, 0.5, 0.3]] : v === 'front' ? [[0, -6, 0.2]] : [[0, 3, 0.18]]),
    paint() {},
    fx(g, v, S, l) {
      const s = v === 'side', cx = s ? 25 : 26, under = l === 'under';
      for (let i = 0; i < 3; i++) { const o = orb(S, i, v); if ((o.z < 0) === under) wisp(g, o.x, o.y, 2.3 - i * 0.2, S, i * 0.33, v); }
      const list = s ? [[-9, 7, 13, 0], [-3, 8, 18, 0.3], [4, 9, 20, 0.6], [11, 8, 15, 0.15], [18, 6.6, 11, 0.45], [25, 5, 8, 0.75]] : [[-13, 7, 12, 0], [-7, 8, 17, 0.35], [0, 9, 19, 0.7], [7, 8, 17, 0.2], [13, 7, 12, 0.55]];
      if (under) { g.ell(cx, 49, 20, 3, '#3a7cff', 0.55, true); for (const [d, w, h, k] of list) { gpoly(g, flame(S.t, cx + d, 50, w * 1.2, h * 1.12, k, s ? h * 0.5 : 0), B[0], 0.5); gpoly(g, flame(S.t, cx + d, 50, w, h * 0.86, k + 0.1, s ? h * 0.42 : 0), B[1], 0.72); } return; }
      // 足もとの てまえの 炎（足が 見える くらいに ひくく）
      for (const [d, w, h, k] of list) { gpoly(g, flame(S.t, cx + d + 2, 50.4, w * 0.9, h * 0.5, k + 0.4, s ? h * 0.3 : 0), B[1], 0.6); gpoly(g, flame(S.t, cx + d + 2, 50.4, w * 0.6, h * 0.34, k + 0.5, s ? h * 0.2 : 0), B[2], 0.85); gpoly(g, flame(S.t, cx + d + 2, 50.4, w * 0.3, h * 0.2, k + 0.6, 0), B[3], 0.95); }
      for (let i = 0; i < 6; i++) { const p = (S.t + i * 0.29) % 1, x = s ? cx - 8 + ((i * 9) % 30) + p * 12 : cx - 15 + ((i * 11) % 30); g.ell(x, 44 - p * 24, 0.5 * (1.3 - p), 0.7 * (1.3 - p), i % 2 ? '#c8f4ff' : '#6ab4ff', 0.95 * (1 - p)); }
      if (s) speedLines(g, S, [[42, 20, 11, 0], [44, 31, 13, 0.4]], '#cfeeff', 0.6);
    },
  };
})();

// ───────────── 紙の大だこ（竹の 骨・日の出と 波の 絵・長い 紙の 尾）─────────────
const kite = (() => {
  const paper = fineMat({ r: ['#8c7a68', '#bca88c', '#dccbac', '#f2e8d0', '#fffbf0', '#ffffff'], th: [-0.44, -0.12, 0.22, 0.54, 0.88], ln: '#4c3c34' }), bamboo = fineMat({ r: ['#6a4a14', '#9a7424', '#ccaa40', '#ead06a', '#fbf0a8', '#ffffff'], ln: '#3c2808' }), red = cloth6('#d23c34'), indigo = cloth6('#2c4c92'), sky = cloth6('#7ab2dc');
  const Y = (S) => -0.6 + wave(S.t, 0) * 0.6;
  // 紙の 尾（ひらひら。ところどころに 赤い 紙）
  const tail = (cv, p, q, S, k, w = 1.5) => { const N = 14, up = [], lo = []; for (let i = 0; i <= N; i++) { const u = i / N, a = wave(S.t, k - u * 1.1) * (0.6 + u * 2.6), x = mix(p[0], q[0], u) + (q[0] === p[0] ? a : 0), y = mix(p[1], q[1], u) + (q[0] === p[0] ? 0 : a); if (Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1])) { up.push([x, y - w]); lo.unshift([x, y + w]); } else { up.push([x - w + a, y]); lo.unshift([x + w + a, y]); } } const id = plate(cv, [...up, ...lo], paper, { n: [-0.1, -0.2] }); for (const i of [3, 7, 11]) patch(cv, id, [up[i], up[i + 1], lo[N - i - 1], lo[N - i]], i === 7 ? indigo : red, { n: [-0.1, -0.2] }); };
  return {
    dim: [104, 94], hopY: (S) => Y(S), crop: () => 42, lean: () => -0.1,
    paint(cv, v, l, S) {
      cv.home(0, Y(S)); const w = wave(S.t, 0.15) * 0.4;
      if (v === 'side') {
        if (l === 'back') {
          tail(cv, [50, 44], [71, 47], S, 0); tail(cv, [48, 41.6], [68, 39.4], S, 0.3, 1.2);
          // 面（すこし ななめ上から）
          const id = plate(cv, [...curve([[-1, 38 + w], [16, 37], [40, 38.6]], 5), [51, 42.4], ...curve([[44, 47.6], [24, 47], [6, 44.4]], 5), [-2.4, 40.4 + w]], paper, { n: [-0.1, -0.3], tex: bandX(cv, [[-2, 0.12], [20, -0.05], [50, -0.24]]) });
          patch(cv, id, shape([[4, 41], [9, 38.4], [16, 38.6], [17.6, 41.6], [12, 44], [6, 43.6]], 4), red, { n: 'sphere' });
          patch(cv, id, [...curve([[24, 47], [27, 42.4], [31, 44], [33.4, 40.6], [37.6, 42.6], [40, 39.6], [45, 41], [52, 40]], 4), [52, 49], [24, 49]], indigo); stripe(cv, id, curve([[24, 46.6], [27, 42.4], [31, 44], [33.4, 40.6], [37.6, 42.6], [40, 39.6], [45, 41], [52, 40]], 4), 0.42, sky);
          for (const P of [[[-1, 39.4], [22, 41.8], [50, 43]], [[14, 36.8], [17, 46.4]], [[36, 38], [39, 48]]]) stripe(cv, id, curve(P, 4), 0.4, bamboo);
          rod(cv, curve([[-2.4, 40.4 + w], [6, 44.4], [24, 47], [44, 47.6], [51, 42.4]], 5), 0.62, bamboo);
          // 糸目（下で まとまる 糸）と 風きり
          cv.part({ ol: 'none', cast: false }); for (const x of [4, 24, 42]) cv.stroke([[x, 45], [16, 50.6]], 0.16, cream);
          return;
        }
        // 手に もつ 糸（先の ほうから）
        cv.part({ ol: 'none', cast: false }); cv.stroke(curve([[1, 38.6 + w], [9, 33], [17, 28.6]], 4), 0.2, red); ball(cv, 0.6, 38.6 + w, 0.9, 0.9, red); return;
      }
      const cx = 26, back = v === 'back';
      if (l === 'back') {
        if (!back) for (const d of [-1, 1]) tail(cv, [cx + d * 12, 38], [cx + d * 12, 27], S, d * 0.2, 1);
        // 六角の 面（前は 下がわ〈骨が 見える〉、うしろは 上がわ〈絵〉）
        const P = back ? [[cx, 36], [cx + 21, 39.6], [cx + 24, 45.6], [cx, 50], [cx - 24, 45.6], [cx - 21, 39.6]] : [[cx, 37], [cx + 21, 40], [cx + 24, 46], [cx, 50.4], [cx - 24, 46], [cx - 21, 40]];
        const id = plate(cv, P, paper, { n: [-0.05, back ? -0.3 : 0.1], tex: bandX(cv, [[cx - 24, 0.1], [cx, -0.04], [cx + 24, -0.22]]) });
        patch(cv, id, shape([[cx - 8, 43], [cx - 4, 39.6], [cx + 4, 39.6], [cx + 8, 43], [cx + 4, 46], [cx - 4, 46]], 4), red, { n: 'sphere' });
        for (const d of [-1, 1]) { const W = [[cx + d * 25, 40.6], [cx + d * 20.6, 42], [cx + d * 17.6, 40.2], [cx + d * 14.6, 43.4], [cx + d * 11, 42.6], [cx + d * 8.4, 47.4]]; patch(cv, id, [...curve(W, 4), [cx + d * 8, 51], [cx + d * 26, 51]], indigo); stripe(cv, id, curve(W, 4), 0.42, sky); }
        for (const q of [[[cx, 36], [cx, 50.4]], [[cx - 21, 40], [cx + 24, 46]], [[cx + 21, 40], [cx - 24, 46]]]) stripe(cv, id, q, back ? 0.36 : 0.5, bamboo); rod(cv, [...P, P[0]], 0.6, bamboo);
        return;
      }
      if (back) { for (const [d, k] of [[-1, 0], [1, 0.3]]) tail(cv, [cx + d * 12, 45], [cx + d * 12, 53], S, k, 1.4); return; }
      cv.part({ ol: 'none', cast: false }); for (const d of [-1, 1]) cv.stroke(curve([[cx + d * 14, 43.6], [cx + d * 11, 36], [cx + d * 6, 30]], 4), 0.2, red);
    },
    fx(g, v, S, l) {
      const cx = v === 'side' ? 24 : 26;
      if (l === 'under') { for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; if (v === 'side') g.line(curve([[4 + p * 30, 51], [18 + p * 30, 50 - p], [30 + p * 30, 51]], 5), '#ffffff', 0.65 * Math.sin(p * Math.PI), 2); else g.line(arc(cx, 51, 8 + p * 16, 0.8 + p * 1.2, 0, 360, 30), '#ffffff', 0.5 * (1 - p), 2); } return; }
      if (v === 'side') speedLines(g, S, [[44, 16, 12, 0], [47, 27, 13, 0.35], [44, 35, 10, 0.7]], '#ffffff', 0.75);
    },
  };
})();

// ───────────── 大きな湯おけ（木の 板・銅の たが・湯気・かい）─────────────
const yuoke = (() => {
  const hinoki = fineMat({ r: ['#7c5030', '#a87444', '#d09c60', '#ebc288', '#f9e2b6', '#fff8e6'], th: [-0.38, -0.05, 0.3, 0.64, 0.9], ln: '#44261a' }), dark = fineMat({ r: ['#5a3a26', '#7c5436', '#a0744a', '#c09462', '#dab484', '#f0d4a8'], ln: '#341c12' }), copper = fineMat({ r: ['#5a2414', '#8c3e20', '#c0602e', '#e68c4c', '#ffbe84', '#fff0d4'], th: [-0.3, 0.04, 0.38, 0.68, 0.88], ln: '#34120a' }), water = fineMat({ r: ['#3a8aa0', '#5cb0c0', '#8cd4da', '#bdeeee', '#e8ffff', '#ffffff'], ln: '#2a6a80' }), towel = cloth6('#f2f4fa'), indigo = cloth6('#33589c');
  const b = (S) => wave(S.t, 0) * 0.5;
  // おけの 前がわ: cx・はば W・ふちの 高さ y0。s … コマの ゆれ
  const tub = (cv, cx, W, y0, n) => {
    const w1 = W * 0.86, id = plate(cv, [...arc(cx, y0, W, 4.2, 180, 0, 18).map(([x, y]) => [x, y]), ...arc(cx, 46, w1, 3.8, 0, 180, 18)], hinoki, { n: 'row', cx: 0.85, cy: 0.1 });
    for (let i = 1; i < n; i++) { const a = Math.PI - (i * Math.PI) / n, c = Math.cos(a), q = Math.sin(a); seam(cv, id, [[cx + c * W, y0 + q * 4.2], [cx + c * w1, 46 + q * 3.8]], 0.6, 0.2); }
    for (const [u, r] of [[0.3, 0.95], [0.82, 0.95]]) { const R = mix(W, w1, u), y = mix(y0, 46, u); stripe(cv, id, arc(cx, y, R + 0.2, 4.1, 180, 0, 22), r, copper, { n: [0.1, 0.3], bias: -0.2 }); }
    return id;
  };
  const rimA = (cv, cx, W, y0, front) => rod(cv, arc(cx, y0, W, 4.2, front ? 180 : 180, front ? 0 : 360, 22), 0.95, hinoki);
  const paddle = (cv, p, q, s = 1) => { rod(cv, [p, [mix(p[0], q[0], 0.72), mix(p[1], q[1], 0.72)]], 0.72, dark); const a = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(a), n = Math.sin(a), f = (u, v) => [q[0] + c * u - n * v, q[1] + n * u + c * v]; plate(cv, shape([f(-9 * s, -0.8), f(-6 * s, -2.2 * s), f(0.4, -2 * s), f(1.4, 0), f(0.4, 2 * s), f(-6 * s, 2.2 * s), f(-9 * s, 0.8)], 3), dark, { bw: 0.8 }); ball(cv, p[0], p[1], 1, 1, dark); };
  return {
    dim: [94, 94], crop: () => 32, hopY: (S) => b(S),
    paint(cv, v, l, S) {
      cv.home(0, b(S)); const s = v === 'side', cx = s ? 24 : 20, W = s ? 21 : 18.4, y0 = 35, n = s ? 9 : 8, k = wave(S.t, 0);
      if (l === 'back') {
        plate(cv, arc(cx, y0, W, 4.6, 0, 360, 36), dark, { n: [0, 0.1] }); ball(cv, cx, y0 + 1.2, W - 1.6, 3.2, water, { n: [-0.1, -0.3] });
        cv.part({ ol: 'none', cast: false }); for (const [d, q] of [[-0.6, 0.2], [0.5, 0.6]]) cv.stroke(arc(cx + d * W * 0.5, y0 + 0.8 + q, 3.4, 0.7, 200, 340, 8), 0.2, snow);
        rimA(cv, cx, W, y0, false); if (!s && v === 'back') paddle(cv, [cx - 15.6, 18], [cx - 18 + k * 0.6, 46]); return;
      }
      tub(cv, cx, W, y0, n); rimA(cv, cx, W, y0, true);
      // ふちの 手ぬぐい
      const tx = s ? cx + 7 : v === 'front' ? cx - 8 : cx + 5, ty = y0 + 4 * Math.sin(Math.acos(clamp((tx + 3 - cx) / W, -1, 1)));
      { const id = plate(cv, [[tx, ty - 1.6], [tx + 6, ty - 1.6 + (s ? -0.6 : 0.2)], [tx + 6.2 + k * 0.2, ty + 6.4], [tx + 0.2 + k * 0.2, ty + 7]], towel, { n: [-0.1, -0.1] }); for (const q of [3.6, 5]) stripe(cv, id, [[tx - 0.4, ty + q], [tx + 6.8, ty + q - 0.3]], 0.34, indigo); }
      if (s) { const a = wave(S.t, 0.1); paddle(cv, [35 + a * 1.6, 19 - a * 0.6], [44.6 + a * 2, 48 - Math.max(0, wave(S.t, 0.35)) * 3]); }
      if (v === 'front') paddle(cv, [cx + 15.4 + k * 0.4, 20], [cx + 18 - k * 0.6, 47]);
    },
    fx(g, v, S, l) {
      const s = v === 'side', w = s ? 48 : 40, cx = w / 2;
      if (l === 'under') { ripples(g, S, v, w + 6 - (s ? 6 : 6)); return; }
      splash(g, S, v, w);
      for (let i = 0; i < 7; i++) { const p = (S.t + i * 0.36) % 1, x = cx - 15 + ((i * 13) % 31) + (s ? p * 11 : Math.sin(p * 4 + i) * 1.6); if (Math.abs(x - cx) < 8 && p < 0.7 && !s) continue; puff(g, x, 33 - p * 17, 1 + p * 2.6, 0.5 * Math.sin(Math.min(1, p * 1.6 + 0.12) * Math.PI), ['#ffffff', '#f4f8ff', '#dce8f4']); }
    },
  };
})();

// ───────────── 風車ぐるま（高い 門の かたちの 柱・4まいの 布の 羽根・大きな 木の 車輪）─────────────
const windmill = (() => {
  const g0 = 66, blueG = gloss('#3a6a9a', 1, 0.25), cloth = [cloth6('#f4ecd8'), cloth6('#d8574a')], rope = cloth6('#c8a86a');
  // 羽根 4まい（中心 x・y、よこの つぶれ kx）
  const rotor = (cv, x, y, r, S, kx = 1) => {
    const a0 = -(S.t * TAU) / 2; // 半回転で もとの 色に もどる
    for (let i = 0; i < 4; i++) {
      const a = a0 + (i * TAU) / 4, f = (u, w) => [x + (Math.cos(a) * u - Math.sin(a) * w) * kx, y + Math.sin(a) * u + Math.cos(a) * w];
      const id = plate(cv, [f(r * 0.24, 0.2), f(r * 0.98, 0.2), f(r, r * 0.34), f(r * 0.3, r * 0.27)], cloth[i % 2], { n: [-0.15 + Math.cos(a) * 0.15, -0.2 - Math.sin(a) * 0.1] });
      for (const u of [0.46, 0.64, 0.82]) stripe(cv, id, [f(r * u, 0), f(r * u, r * 0.4)], 0.24, board); stripe(cv, id, [f(r * 0.24, r * 0.16), f(r, r * 0.19)], 0.2, board);
      rod(cv, [[x, y], f(r * 1.03, 0)], 0.62, wood);
    }
    ball(cv, x, y, 2.3 * Math.max(0.6, kx), 2.3, iron); ball(cv, x, y, 1.1 * Math.max(0.6, kx), 1.1, gold);
  };
  const W = { k: 'wood', m: wood, sm: board, tire: iron, hub: iron, gap: pitch };
  return {
    dim: [112, 110], ms: 80, crop: () => 34, hopY: (S) => jig(S), off: [0, 0],
    paint(cv, v, l, S) {
      const j = jig(S);
      if (v === 'side') {
        if (l === 'back') {
          cv.home(0, 0); wheel(cv, 13, g0 - 7, 7, S, W); wheel(cv, 46, g0 - 9, 9, S, W);
          cv.home(0, j); rod(cv, [[50.6, 48], [48, 12]], 1.1, wood); rod(cv, [[58, 48], [49, 19]], 0.8, wood); // むこうの 柱
          plate(cv, rr(0, 47, 62, 6, 1), board, { bw: 1 }); rod(cv, [[6, 47], [6, 38.6], [40, 38.6]], 0.7, wood); return;
        }
        cv.home(0, j);
        // 柱と 羽根（人の うしろ）
        rod(cv, [[54, 50], [51, 13]], 1.35, wood); rod(cv, [[61, 50], [52, 20]], 0.95, wood); for (const [a, b] of [[[52.4, 30], [58.4, 40]], [[53.2, 42], [56, 31]]]) rod(cv, [a, b], 0.5, wood); rod(cv, [[44, 13.6], [55, 13.6]], 1.3, iron); plate(cv, shape([[46.6, 11.4], [51, 8.6], [56, 11], [55.6, 15.8], [47, 15.8]], 2), blueG, { bw: 1 });
        rotor(cv, 43.4, 13.6, 14.4, S, 0.44);
        // 回る 力を 車輪へ つたえる 帯
        cv.part({ ol: 'line', cast: false }); cv.stroke([[53.4, 14], [56.6, 34], [49.6, 57]], 0.36, leather); ball(cv, 56.4, 34, 2.2, 2.2, iron);
        // 車体
        const id = plate(cv, [[-1.6, 48.6], [63.4, 48.6], [61.6, 56], [1.4, 56]], blueG, { n: [-0.05, -0.05], tex: shine(cv, 48, 57) }); seam(cv, id, [[-2, 52.4], [64, 52.4]], 0.55, 0.18); for (const x of [16, 31, 46]) seam(cv, id, [[x, 49], [x, 56]], 0.5, 0.18); plate(cv, rr(-2.6, 46.6, 67, 2.8, 0.9), wood, { bw: 0.8 });
        for (const x of [1.6, 12, 22.4]) rod(cv, [[x, 47], [x, 40.4]], 0.55, wood); rod(cv, [[0.6, 40.2], [24, 40.2]], 0.7, wood); { ball(cv, 0.6, 44, 2.2, 2.5, iron); ball(cv, 0, 44, 1.4, 1.8, lampOn, { ol: 'none' }); }
        // 荷（粉ぶくろ）
        plate(cv, shape([[34, 47.4], [33.4, 42.6], [36, 40.4], [40.6, 40.4], [43, 42.6], [42.4, 47.4]], 3), cloth[0], { n: 'sphere' }); rod(cv, [[36, 41.6], [40.6, 41.6]], 0.42, rope);
        cv.home(0, 0); wheel(cv, 10.6, g0 - 7.6, 7.6, S, W); wheel(cv, 49, g0 - 10, 10, S, W); return;
      }
      const cx = 24, back = v === 'back';
      if (l === 'back') {
        cv.home(0, 0); for (const d of [-1, 1]) wheelF(cv, cx + d * 15, g0, 3.6, back ? 15 : 19, S, { m: board, pitch: 3, groove: false, up: back });
        cv.home(0, j); if (!back) { for (const d of [-1, 1]) rod(cv, [[cx + d * 16, 50], [cx + d * 10, 13]], 1.3, wood); rod(cv, [[cx - 11, 14], [cx + 11, 14]], 1.1, wood); rotor(cv, cx, 14, 15, S); } else { rotor(cv, cx, 14, 15, S); rod(cv, [[cx - 13, 40.4], [cx + 13, 40.4]], 0.7, wood); }
        plate(cv, rr(cx - 17, 46.6, 34, 6, 1), board, { bw: 1 }); return;
      }
      cv.home(0, j);
      if (back) { for (const d of [-1, 1]) rod(cv, [[cx + d * 17, 50], [cx + d * 10.4, 12.6]], 1.4, wood); rod(cv, [[cx - 11.6, 14], [cx + 11.6, 14]], 1.3, wood); plate(cv, shape([[cx - 4, 11.6], [cx, 9], [cx + 4, 11.6], [cx + 3.6, 16.6], [cx - 3.6, 16.6]], 2), blueG, { bw: 1 }); }
      const id = plate(cv, [[cx - 18.6, 48.6], [cx + 18.6, 48.6], [cx + 17, 57], [cx - 17, 57]], blueG, { n: [-0.05, -0.05], tex: shine(cv, 48, 58) }); seam(cv, id, [[cx - 19, 52.8], [cx + 19, 52.8]], 0.55, 0.18); plate(cv, rr(cx - 19.6, 46.6, 39.2, 2.8, 0.9), wood, { bw: 0.8 });
      if (back) { plate(cv, shape([[cx - 5, 47.4], [cx - 5.6, 42.6], [cx - 3, 40.4], [cx + 3, 40.4], [cx + 5.6, 42.6], [cx + 5, 47.4]], 3), cloth[0], { n: 'sphere' }); rod(cv, [[cx - 3, 41.6], [cx + 3, 41.6]], 0.42, rope); for (const d of [-1, 1]) { ball(cv, cx + d * 13, 53, 1.6, 1.6, lampRed); } cv.part({ ol: 'line', cast: false }); cv.stroke([[cx + 8.6, 15], [cx + 13.6, 34], [cx + 15, 58]], 0.36, leather); }
      else { for (const x of [-15, -5, 5, 15]) rod(cv, [[cx + x, 47], [cx + x, 41]], 0.55, wood); rod(cv, [[cx - 16.4, 40.8], [cx + 16.4, 40.8]], 0.7, wood); for (const d of [-1, 1]) { ball(cv, cx + d * 12, 53, 2.6, 2.6, iron); ball(cv, cx + d * 12, 53, 1.8, 1.8, lampOn, { ol: 'none' }); } star(cv, cx, 53, 2.6, gold); }
      cv.home(0, 0); for (const d of [-1, 1]) wheelF(cv, cx + d * 17.4, g0, 4, back ? 20 : 15, S, { m: board, pitch: 3, groove: false, up: back });
    },
    fx(g, v, S, l) {
      if (l === 'under') { if (v === 'side') for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, 60 + p * 8, 65 - p * 4, 0.9 + p * 1.8, 0.6 * (1 - p), ['#fff8ea', '#e4d8c0', '#b8a88c']); } return; }
      const [x, y, kx] = v === 'side' ? [43.4, 13.6, 0.44] : [24, 14, 1]; if (v === 'back') return;
      for (let i = 0; i < 2; i++) g.line(arc(x, y, 15.4 * kx, 15.4, -S.t * 90 + i * 180, -S.t * 90 + i * 180 + 46, 10), '#ffffff', 0.6, 2);
    },
  };
})();

// ───────────── 黒石のすべり板（冷えた 溶岩・ひびの 赤い 光）─────────────
const lavaBoard = (() => {
  const rock = fineMat({ r: ['#15121a', '#25212c', '#3a3542', '#544e5e', '#7c7688', '#c0bccc'], th: [-0.3, 0.02, 0.38, 0.7, 0.92], ln: '#0a080e' }), hot = gem6('#ff6a1e'), hot2 = gem6('#ffc04a');
  const Y = (S) => [0, -0.25, -0.5, -0.25, 0, 0][S.f];
  const crack = (cv, id, P, r = 0.42) => { stripe(cv, id, P, r, hot, { n: [0, 0] }); stripe(cv, id, P, r * 0.36, hot2, { n: [0, 0] }); };
  return {
    dim: [100, 94], hopY: (S) => Y(S), crop: () => 42, lean: () => -0.08,
    paint(cv, v, l, S) {
      cv.home(0, Y(S));
      if (v === 'side') {
        if (l !== 'back') { // 足もとの 石の とめ具
          for (const x of [14, 31]) plate(cv, shape([[x - 2.4, 45], [x - 1.4, 43.4], [x + 1.8, 43.2], [x + 2.8, 45]], 2), rock, { bw: 0.6 }); return;
        }
        const id = plate(cv, [[-5, 37.4], [-1.4, 38.4], [2.6, 42.4], [8, 44.6], [20, 45.2], [36, 44.8], [45, 43.6], [52, 40.6], [52.6, 42.4], [48, 46.4], [41, 48.6], [34, 48], [27, 49.4], [18, 48.4], [10, 49], [3, 46.4], [-2, 42.6], [-5.6, 39.2]], rock, { bw: 1.5, bs: 0.8 });
        for (const P of [[[6, 45], [10, 47], [14, 46.2]], [[24, 46], [28, 48], [33, 46.6]], [[40, 46], [44, 44.6]]]) cv.crease(P, 0.3, 0.36, { parts: [id] });
        crack(cv, id, [[-3.6, 39.4], [0.6, 42.6], [3.6, 45], [8.6, 46.6], [15, 46.4], [19, 47.4]]); crack(cv, id, [[19, 47.4], [25, 46.6], [31, 47.2], [38, 46.4], [45, 45.6], [50.6, 42]]); crack(cv, id, [[8.6, 46.6], [10.4, 48.8]], 0.32); crack(cv, id, [[31, 47.2], [33, 45], [36, 44.6]], 0.32);
        rod(cv, [[3, 47.4], [10, 49.6], [18, 49], [27, 50], [34, 48.7], [41, 49.2], [47, 47.2]], 0.42, hot, { ol: 'none' }); return;
      }
      const cx = 18, back = v === 'back';
      if (l === 'back') {
        const id = plate(cv, back ? [[cx - 6, 40.6], [cx + 6, 40.6], [cx + 9, 44], [cx + 9.6, 47.6], [cx + 5, 49.6], [cx, 48.8], [cx - 5, 49.8], [cx - 9.6, 47.6], [cx - 9, 44]] : [[cx - 7, 41.4], [cx + 7, 41.4], [cx + 9.4, 45], [cx + 7.4, 48.6], [cx + 2.6, 50], [cx - 3, 49.4], [cx - 7.6, 48.4], [cx - 9.4, 45]], rock, { bw: 1.8, bs: 0.8 });
        crack(cv, id, [[cx - 7.6, 44.6], [cx - 3, 46.2], [cx, 44.6], [cx + 3.6, 47], [cx + 8, 45.4]], 0.46); crack(cv, id, [[cx, 44.6], [cx - 1, 41.6]], 0.34); crack(cv, id, [[cx + 3.6, 47], [cx + 2.6, 49.6]], 0.34); crack(cv, id, [[cx - 3, 46.2], [cx - 4.6, 49]], 0.34);
        rod(cv, [[cx - 8.8, 48.4], [cx - 4, 50.2], [cx, 49.6], [cx + 5, 50.2], [cx + 8.8, 48.4]], 0.4, hot, { ol: 'none' }); return;
      }
      if (!back) { // そり上がった 先（てまえ）
        const id = plate(cv, [[cx - 6.4, 44.6], [cx, 43.4], [cx + 6.4, 44.6], [cx + 7.4, 47.4], [cx + 3.4, 49.8], [cx - 3, 50], [cx - 7.4, 47.4]], rock, { bw: 1.4, bs: 0.85 }); crack(cv, id, [[cx - 5.4, 46.6], [cx - 1.4, 47.8], [cx + 1.6, 46.2], [cx + 5.6, 47.4]], 0.46);
      }
    },
    fx(g, v, S, l) {
      const s = v === 'side', cx = s ? 23 : 18, p0 = 0.75 + wave(S.t, 0) * 0.25;
      if (l === 'under') { g.ell(cx, 49.8, s ? 27 : 13, 2.6, '#ff6a1e', 0.62 * p0, true); g.ell(cx, 49.8, s ? 19 : 9, 1.5, '#ffd060', 0.7 * p0, true); if (s) for (let i = 0; i < 6; i++) { const p = (S.t + i / 6) % 1, x = 48 + p * 16, y = 48.6 - (i % 3) * 1.4 - p * 2; gpoly(g, [[x - 3 * (1 - p), y - 0.8 * (1 - p)], [x + 4.4 * (1 - p), y], [x - 3 * (1 - p), y + 0.8 * (1 - p)]], i % 2 ? '#ffc04a' : '#ff6a1e', 0.9 * (1 - p)); } return; }
      for (let i = 0; i < 8; i++) { const p = (S.t + i * 0.29) % 1, x = s ? 6 + ((i * 13) % 42) + p * 11 : cx + (i % 2 ? 1 : -1) * (8 + ((i * 5) % 5) + p * 3); g.ell(x, 47 - p * (12 + (i % 3) * 5), 0.55 * (1.2 - p), 0.6 * (1.2 - p), i % 3 ? '#ffb04a' : '#ff5a1a', 0.98 * (1 - p)); }
      if (s) speedLines(g, S, [[44, 20, 11, 0], [46, 33, 12, 0.45]], '#ffd8a8', 0.6);
    },
  };
})();

// ───────────── 鉄の葉の舟（1まいの 鉄の 葉・まいた 葉先に 風鈴・じくの かじ）─────────────
const ironLeaf = (() => {
  const leafM = fineMat({ r: ['#1c3038', '#2f4c54', '#4a6f74', '#74999a', '#abccc8', '#effdf8'], th: [-0.32, 0.02, 0.36, 0.66, 0.88], ln: '#0e1a20' }), leafIn = fineMat({ r: ['#16242c', '#223840', '#355056', '#4c6c70', '#6c9090', '#a8c8c4'], th: [-0.32, 0.02, 0.4, 0.72, 0.92], ln: '#0c161c' }), rust = cloth6('#b0693c'), stem = fineMat({ r: ['#3a2a22', '#5e4434', '#86644a', '#ae8a68', '#d6b892', '#f8e8cc'], ln: '#221610' }), slip = cloth6('#f0e8d8'), glassM = gem6('#9adcf0');
  const b = (S) => wave(S.t, 0) * 0.5;
  // 風鈴（鉄の かね・ゆれる 短冊）
  const chime = (cv, x, y, s, S) => { const w = wave(S.t, 0.1) * 1.1; rod(cv, [[x, y - 3 * s], [x, y]], 0.18, pitch, { ol: 'none' }); plate(cv, shape([[x - 2.6 * s, y + 3 * s], [x - 2.2 * s, y + 0.8 * s], [x, y - 0.6 * s], [x + 2.2 * s, y + 0.8 * s], [x + 2.6 * s, y + 3 * s]], 3), bronze, { n: 'sphere' }); rod(cv, [[x, y + 3 * s], [x + w * 0.4, y + 5.6 * s]], 0.16, pitch, { ol: 'none' }); const id = plate(cv, [[x - 1 * s + w * 0.4, y + 5.4 * s], [x + 1 * s + w * 0.4, y + 5.4 * s], [x + 1.1 * s + w, y + 10.6 * s], [x - 0.9 * s + w, y + 10.8 * s]], slip, { n: [-0.1, -0.1] }); patch(cv, id, [[x - 2 * s + w, y + 8.4 * s], [x + 2 * s + w, y + 8.2 * s], [x + 2 * s + w, y + 12 * s], [x - 2 * s + w, y + 12 * s]], cloth6('#4a8ab8')); };
  return {
    dim: [104, 94], crop: () => 32, hopY: (S) => b(S),
    paint(cv, v, l, S) {
      cv.home(0, b(S)); const w = wave(S.t, 0.15) * 0.4;
      if (v === 'side') {
        if (l === 'back') {
          // むこうの ふち（葉の うちがわ）
          const id = plate(cv, [...curve([[5, 32], [14, 34.4], [26, 33], [38, 33.6], [50, 32.4], [57, 34]], 5), ...curve([[52, 43], [30, 44], [10, 42]], 4)], leafIn, { n: [0.1, 0.2] }); for (const x of [16, 27, 38, 48]) stripe(cv, id, [[x, 32], [x + 3, 44]], 0.3, leafM); return;
        }
        // 葉先: くるりと まく
        const tip = curve([[10, 42], [2.6, 36], [-1, 28], [1, 20.6], [7, 18.4], [10.4, 22.4], [8, 26], [4.8, 24.6]], 6); cv.part({ ol: 'line' }); cv.stroke(tip, tip.map((_, i) => mix(4.2, 0.9, (i / (tip.length - 1)) ** 0.8)), leafM); cv.crease(tip.slice(4, -5).map(([x, y]) => [x + 0.7, y + 0.3]), 0.2, 0.4, { parts: [cv.cur] });
        // 舟の よこ（ぎざぎざの ふち・葉脈）
        const E = [[5, 35.6], [9, 38.4], [13, 36.6], [17, 39.4], [21.4, 37.2], [26, 39.8], [30.6, 37.4], [35, 39.6], [39.6, 36.8], [44, 38.6], [48, 35.6], [52, 36.8], [55.4, 33.6], [60, 33]];
        const id = plate(cv, [...E, ...curve([[60, 33], [57, 41], [49, 47.6], [34, 49.8], [18, 49.2], [8, 44.6], [4, 38]], 6)], leafM, { n: [-0.05, -0.05], tex: shine(cv, 34, 50) });
        stripe(cv, id, curve([[4, 41], [14, 46], [32, 47.6], [48, 45], [59, 36]], 6), 0.7, leafIn); cv.crease(curve([[4, 40], [14, 45], [32, 46.6], [48, 44], [59, 35]], 6), 0.22, 0.5, { parts: [id] });
        for (const [x, y, X, Q] of [[14, 45.6], [22, 47], [31, 47.4], [40, 46.4], [48, 43.6]].map(([x, y], i) => [x, y, [17, 26, 35, 44, 52][i], [39.6, 40, 39.8, 38.8, 37][i]])) seam(cv, id, curve([[x, y], [mix(x, X, 0.4), mix(y, Q, 0.6)], [X, Q]], 3), 0.65, 0.2);
        for (const [x, y, r] of [[11, 42, 1.3], [37.6, 43, 1.1], [54, 38.6, 1]]) patch(cv, id, shape([[x - r, y], [x, y - r * 0.6], [x + r * 1.2, y], [x + r * 0.2, y + r * 0.7]], 2), rust);
        rod(cv, E, 0.42, silver, { ol: 'none' });
        // 葉の じく（かじ）
        { const P = curve([[52, 39], [59, 33.4], [62, 25], [60, 17.6]], 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => mix(1.6, 0.85, i / (P.length - 1))), stem); ball(cv, 60, 17, 1.3, 1.1, stem); }
        chime(cv, 1.2, 33 + w * 0.2, 0.92, S); return;
      }
      const cx = 21, back = v === 'back';
      if (l === 'back') { const id = plate(cv, shape([[cx - 16, 34], [cx - 8, 36], [cx, 33.4], [cx + 8, 36], [cx + 16, 34], [cx + 13, 43], [cx - 13, 43]], 3), leafIn, { n: [0.1, 0.2] }); if (back) { const P = curve([[cx, 36], [cx + 1, 24], [cx, 12], [cx + 5, 8], [cx + 8, 11]], 5); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => mix(3.6, 1, i / (P.length - 1))), leafM); } return; }
      const E = [[cx - 19, 34], [cx - 15.4, 37], [cx - 11.6, 35.6], [cx - 7.6, 38.4], [cx - 3.4, 37], [cx, 39], [cx + 3.4, 37], [cx + 7.6, 38.4], [cx + 11.6, 35.6], [cx + 15.4, 37], [cx + 19, 34]];
      const id = plate(cv, [...E, ...curve([[cx + 19, 34], [cx + 15.6, 43], [cx + 8, 49], [cx, 50.2], [cx - 8, 49], [cx - 15.6, 43], [cx - 19, 34]], 5)], leafM, { n: 'row', cx: 0.7, cy: 0.4, tex: shine(cv, 35, 50, 0.6) });
      for (const d of [-1, 1]) for (const [y, X, Q] of [[48.4, 6.6, 40], [47.4, 12, 38.4], [45.8, 16.4, 37]]) seam(cv, id, curve([[cx, y], [cx + d * X * 0.6, mix(y, Q, 0.4)], [cx + d * X, Q]], 3), 0.65, 0.2); stripe(cv, id, [[cx, 38], [cx, 51]], 0.62, leafIn); cv.crease([[cx - 0.6, 38], [cx - 0.6, 51]], 0.2, 0.5, { parts: [id] });
      for (const [x, y, r] of [[-10, 43, 1.2], [8, 45.4, 1]]) patch(cv, id, shape([[cx + x - r, y], [cx + x, y - r * 0.6], [cx + x + r * 1.2, y], [cx + x, y + r * 0.7]], 2), rust);
      rod(cv, E, 0.42, silver, { ol: 'none' });
      if (back) { const P = curve([[cx, 47], [cx + 1, 38], [cx + 4, 31], [cx + 9, 27]], 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => mix(1.8, 0.95, i / (P.length - 1))), stem); ball(cv, cx + 9.4, 26.6, 1.4, 1.2, stem); return; }
      // 前: まいた 葉先（むねの まえ）と 風鈴
      { const P = curve([[cx, 46], [cx - 0.6, 38], [cx, 32.4], [cx + 4.6, 30.6], [cx + 6, 34], [cx + 3, 35.4]], 6); cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => mix(4, 0.95, (i / (P.length - 1)) ** 0.8)), leafM); cv.crease(P.slice(2, -5).map(([x, y]) => [x - 0.7, y]), 0.2, 0.42, { parts: [cv.cur] }); chime(cv, cx - 9.4, 36.4 + w * 0.2, 0.86, S); }
    },
    fx(g, v, S, l) {
      const w = v === 'side' ? 62 : 42; if (l === 'under') { ripples(g, S, v, w, 49.6, '#d8f4f0'); return; } splash(g, S, v, w);
      // 風鈴の 音の 輪
      if (v !== 'back') { const [x, y] = v === 'side' ? [1.2, 35] : [11.6, 38]; for (let i = 0; i < 2; i++) { const p = (S.t + i / 2) % 1; for (const d of [-1, 1]) g.line(arc(x, y, 3 + p * 5, 3 + p * 5, d > 0 ? -30 : 150, d > 0 ? 30 : 210, 6), '#e8ffff', 0.85 * (1 - p), 2); } } sparkles(g, S, v === 'side' ? [[24, 40, 1.6], [46, 41, 1.4, 0.5]] : [[10, 42, 1.4], [31, 40, 1.5, 0.5]], ['#ffffff', '#d8fff4']);
    },
  };
})();

export const SIDE_TOOLS = { sr_squid_boat: squidBoat, sr_shop_trike: shopTrike, sr_onibi: onibi, sr_kite: kite, sr_yuoke: yuoke, sr_windmill: windmill, sr_lava_board: lavaBoard, sr_iron_leaf: ironLeaf };
