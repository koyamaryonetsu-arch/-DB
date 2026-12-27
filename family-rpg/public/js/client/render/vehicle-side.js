// たのまれごと・より道の ごほうびの 乗り物 12（data/vehicles-side.js）の res 4 の 絵
//   こまかい 絵（vehicle-fine-side.js・vehicle-fine-side2.js）を 1マス（4×4 ドット）ずつ まとめて 作る（2つの 絵が くいちがわない）。
//   使うのは こまかい 絵が まだの 間と、res 4 の 画面だけ。作った 絵は 1回だけ（おぼえておく）
//   この ファイルに 書くのは 大きさ・乗る 人の いち（どちらの 絵も ここの いちを 使う）
import { VehCanvas, Glow, VX, VY, wave } from './vehicle-fine-kit.js';
import { SIDE_BEASTS } from './vehicle-fine-side.js';
import { SIDE_TOOLS } from './vehicle-fine-side2.js';

const FINE = { ...SIDE_BEASTS, ...SIDE_TOOLS };
// [よこの 大きさ, 前・後ろの 大きさ, よこの 人 [x, y, crop], 前・後ろの 人, かげ, 人の コマ]
const SPOT = {
  sr_camel: [[64, 52], [36, 52], [19, -8, 34], [2, -7, 34], 1.8, 0],
  sr_turtle: [[64, 52], [48, 52], [19, 0, 34], [8, 0, 34], 2, 0],
  sr_dash_bird: [[68, 58], [40, 58], [20, -5, 34], [4, -4, 34], 1.4, 0],
  sr_star_horse: [[64, 52], [36, 52], [19, -5, 34], [2, -4, 34], 1.7, 0],
  sr_squid_boat: [[60, 52], [40, 52], [13, 6, 33], [4, 6, 33], 1.9, 0],
  sr_shop_trike: [[56, 52], [40, 52], [22, -4, null], [4, -4, null], 1.7, 0],
  sr_onibi: [[60, 52], [52, 52], [10, 8, null], [10, 8, null], 1, 0],
  sr_kite: [[68, 52], [52, 52], [9, 0, null], [10, 0, null], 1.6, 1],
  sr_yuoke: [[48, 52], [40, 52], [8, 5, 32], [4, 5, 32], 1.7, 0],
  sr_windmill: [[68, 68], [48, 68], [10, 15, 34], [8, 15, 34], 2.2, 0],
  sr_lava_board: [[52, 52], [36, 52], [8, 4, null], [2, 4, null], 1.4, 1],
  sr_iron_leaf: [[66, 52], [42, 52], [14, 5, 32], [5, 5, 32], 1.9, 0],
};
// コマ f（0〜2）→ こまかい 絵の うごき（6コマの 0・2・4）
const stateOf = (f) => { const t = (f % 3) / 3; return { f: (f % 3) * 2, t, shut: false, alt: false, bob: -(0.5 - 0.5 * Math.cos(t * Math.PI * 2)), nod: wave(t, 0.1), ear: wave(t, 0.3) * 0.5, ear2: wave(t, 0.55) * 0.5, sway: 1 }; };
const hex2 = (v) => Math.min(255, Math.round(v / 8) * 8).toString(16).padStart(2, '0');
const MEMO = new Map();
// 4×4 ドット → 1マス。cut … この 数より 多く うまって いる 所だけ。りんかくの くらい 色は 軽く 数える（つぶれない）
function shrink({ w, h, rgba }, [W, H], cut) {
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let n = 0, s = 0, r = 0, g = 0, b = 0;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const X = (x + VX) * 4 + i, Y = (y + VY) * 4 + j;
      if (X >= w || Y >= h) continue;
      const k = (Y * w + X) * 4, a = rgba[k + 3] / 255;
      if (a < 0.1) continue;
      const q = a * (Math.max(rgba[k], rgba[k + 1], rgba[k + 2]) < 70 ? 0.35 : 1);
      n += a; s += q; r += rgba[k] * q; g += rgba[k + 1] * q; b += rgba[k + 2] * q;
    }
    if (n > cut) out.push([x, y, `#${hex2(r / s)}${hex2(g / s)}${hex2(b / s)}`]);
  }
  return out;
}
function cells(id, view, f, layer, size) {
  const key = `${id}:${view}:${f}:${layer}`;
  let v = MEMO.get(key);
  if (v) return v;
  const A = FINE[id], S = stateOf(f), glow = (l) => { const g = new Glow(A.dim); A.fx(g, view, S, l); return shrink(g.done() || { w: 0, h: 0, rgba: [] }, size, 7); };
  if (layer === 'fx') v = glow('over');
  else {
    const cv = new VehCanvas(A.dim);
    A.paint(cv, view, layer, S);
    v = shrink(cv.finish({ cast: 0.6 }), size, 7);
    if (id === 'sr_onibi' && layer === 'back') v = glow('under'); // 火だけの 乗り物
  }
  MEMO.set(key, v);
  return v;
}

export function addSideVehicleArt(ART) {
  for (const [id, [side, end, rs, re, shadowScale, frame]] of Object.entries(SPOT)) {
    const size = (view) => (view === 'side' ? side : end);
    const put = (p, list) => { for (const [x, y, c] of list) p.set(x, y, c); };
    ART[id] = {
      frames: 3, size, shadowScale,
      rider: (view, f) => { const [x, y, crop] = view === 'side' ? rs : re, h = FINE[id].hopY; return { x, y: y + (f ? Math.round(h ? h(stateOf(f)) : FINE[id].calm ? 0 : stateOf(f).bob) : 0), crop, frame }; },
      paint(p, view, f, layer) { put(p, cells(id, view, f % 3, layer, size(view))); },
      fx(p, view, f) { put(p, cells(id, view, f % 3, 'fx', size(view))); },
    };
  }
}
export const SIDE_ART_IDS = Object.keys(SPOT);
