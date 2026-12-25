// 第5部 第3章 第4幕（第159回 土地の 絵の 係）: 星の 甲板に 立てて おく 物の こまかい 絵。役者・人の 絵の 名前は c17dx_…
//   bed … 大きく なった 1024番の ゆりかご（ふかふかの 布団だけ）/ bed_sleep … 中で 相棒が ねむって いる。はな先に だけ、古い 小さな 毛布（2コマめ … 息で すこし ふくらむ）
import { Painter } from './pixel.js';
import { renderNpc, kit, paintC15Buddy } from './c15-buddy-art.js';
import { so, oval } from './c17b-scene-parts.js';
import { CREAM, RUST } from './c17a-scene-parts.js';
import { lay } from './c17b-npc-art.js';

const memo = new Map(), once = (k, fn) => { if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };
const PUFF = so(['#54785c', '#6c9068', '#8cb07c', '#b0cc90', '#d8e8b4', '#f8fcdc'], '#34503c'), OLD = so(['#c87830', '#e09838', '#f8b844', '#ffd05c', '#ffe48c', '#fff6cc'], '#6c4028'), PATCH = so(['#4888c0', '#5ca4dc', '#78c0f4', '#a0dcff', '#d0f2ff', '#ffffff'], '#2c4c74'), FRINGE = so(['#c8ac84', '#e8d0a8', '#fcecd0', '#fff8ea', '#ffffff', '#ffffff'], '#6a4a34');
const PIT17 = so(['#2c3a40', '#36464c', '#425458', '#506468', '#64787a', '#8c9c98'], '#1e282c'), PLATE = so(['#a88c5c', '#c4a870', '#dcc48c', '#f0dcac', '#fff4d4', '#ffffff'], '#5c4a34'), STARY = so(['#e0a040', '#f4c050', '#ffdc70', '#fff0a4', '#fffce0', '#ffffff'], '#6c4c30');
const INK17 = so(Array(6).fill('#b05420'), '#b05420'), RX = 35, RY = 12.4, CY = -25, arcP = (x, y, a, b, u0, u1, n = 17) => Array.from({ length: n }, (_, i) => { const q = (u0 + (u1 - u0) * i / (n - 1)) * Math.PI; return [x + Math.cos(q) * a, y + Math.sin(q) * b]; });
const DIG = { 1: [[[0, -2], [1.1, -3], [1.1, 3]]], 0: [[[1.5, -3], [3, -1.6], [3, 1.6], [1.5, 3], [0, 1.6], [0, -1.6], [1.5, -3]]], 2: [[[0, -2], [1.4, -3], [2.9, -1.8], [2.4, 0], [0, 3], [3, 3]]], 4: [[[2.3, 3], [2.3, -3], [0, 1.2], [3.2, 1.2]]] };
const layer = (k) => once(k, () => renderNpc([80, 52], 2, (cv, F) => {
  const K = kit(cv, F).sub(0, -1.2, 0, 2);
  if (k === 'back') {
    K.poly([[-37, -17], [-32, -8], [-20, -1.6], [0, 1], [20, -1.6], [32, -8], [37, -17], [32, -18], [18, -8], [0, -5], [-18, -8], [-32, -18]], RUST, { bias: 0.1 }, 5); // ゆれる ための 弓の 足
    K.poly(oval(0, CY, RX, RY, 40), CREAM, { bias: -0.1 }, 0); K.poly(oval(0, CY + 0.6, RX - 3.4, RY - 2.4, 40), PIT17, { cast: false, ol: 'none' }, 0);
    const id = K.poly([[-31, CY + 1], [-29, CY - 5], [-20, CY - 8.6], [-8, CY - 10], [6, CY - 10], [20, CY - 8.4], [29, CY - 5], [31, CY + 1], [24, CY + 9], [0, CY + 11], [-24, CY + 9]], PUFF, { cast: false, sph: [-8, CY - 6, 44, 24] }, 6); // 1まいの ふかふかの 布団（ぬい目 つき）
    for (const l of [[[-24, CY - 7], [-20, CY], [-22, CY + 8]], [[-9, CY - 9.8], [-7, CY], [-8, CY + 10]], [[8, CY - 9.8], [7, CY], [8, CY + 10]], [[23, CY - 7.4], [20, CY], [22, CY + 8]], [[-30, CY - 2.4], [0, CY - 5], [30, CY - 2.4]]]) K.crease(l, 1.3, -0.24, [id]);
    for (const x of [-21, -7.4, 7.6, 21]) K.ball(x, CY - 3.6 - (Math.abs(x) < 10 ? 1 : 0), 1, 0.8, STARY, { cast: false, ol: 'soft' });
  } else {
    const r = arcP(0, CY + 1.4, RX - 4.6, RY - 1.2, 0.97, 0.03), roll = K.tube(r, r.map(() => 3.3), PUFF, { cast: false }); for (let i = 1; i < 9; i++) { const [x, y] = arcP(0, CY + 1.4, RX - 4.6, RY - 1.2, 0.97, 0.03, 10)[i]; K.crease([[x - 0.9, y - 3], [x, y], [x + 0.6, y + 3]], 1, -0.24, [roll]); } // 手前の ふちに そった 布団の まくら
    const id = K.poly([...arcP(0, CY, RX, RY, 1, 0, 25), [33.4, -16], [27, -8.4], [14, -3.8], [0, -2.6], [-14, -3.8], [-27, -8.4], [-33.4, -16]], CREAM, { cast: false, sph: [-10, -18, 46, 26], bias: -0.1 }, 0);
    K.ink(arcP(0, CY + 0.2, RX - 0.8, RY - 0.4, 0.99, 0.01, 25), 7, '#fffdf0', 0); K.crease(arcP(0, CY + 3.4, RX - 1.4, RY - 0.4, 0.96, 0.04, 25), 1, -0.3, [id]); K.crease(arcP(0, CY + 10, RX - 6, RY - 2, 0.9, 0.1, 25), 0.8, -0.24, [id]);
    for (const x of [-26, -17.4, 17.4, 26]) { const y = CY + 5.4 + Math.sqrt(1 - (x / RX) ** 2) * RY; K.poly(Array.from({ length: 10 }, (_, i) => { const q = i & 1 ? 1.1 : 2.4, a = i * Math.PI / 5; return [x + Math.sin(a) * q, y - Math.cos(a) * q]; }), STARY, { cast: false, ol: 'soft' }, 0); }
    K.glow(0, -9, 17, 8, '#ffd080', 0.4); K.poly([[-9, -14.2], [9, -14.2], [9.4, -5], [-9.4, -5]], PLATE, { cast: false, bias: 0.24, n: 'flat' }, 2); [1, 0, 2, 4].forEach((d, i) => { const at = ([x, y]) => [-7.6 + i * 4.2 + (d === 1 ? 0.8 : 0) + x * 0.9, -9.6 + y * 0.94]; for (const l of DIG[d]) for (let j = 1; j < l.length; j++) { const [x, y] = at(l[j - 1]), [u, v] = at(l[j]), n = Math.hypot(u - x, v - y), p = (u - x) / n * 0.52, q = (v - y) / n * 0.52; K.poly([[x - p + q, y - q - p], [u + p + q, v + q - p], [u + p - q, v + q + p], [x - p - q, y - q + p]], INK17, { cast: false, ol: 'none' }, 0); } });
  }
}));
// 毛布: はな先に ちょこんと かかる。こうしじま・つぎあて・白い ふさ
const nose = () => once('nose', () => renderNpc([18, 14], 2, (cv, F) => {
  const K = kit(cv, F).sub(0, -1.6, 0, 2); for (let i = 0; i < 6; i++) K.ball(-6 + i * 2.4, -0.4 + (i % 2) * 0.3, 0.9, 1.1, FRINGE, { cast: false, ol: 'soft' });
  K.poly([[-8, 0], [-7, -3.6], [-5.6, -7], [-1.4, -8.8], [3, -8.2], [6, -5.4], [7.6, -1.6], [7.8, 0.4], [5, -0.9], [2.4, 0.5], [-0.4, -0.8], [-3.2, 0.6], [-5.6, -0.7]], OLD, { sph: [-1, -6, 10, 8] }, 3); K.ball(7.4, -0.6, 1.7, 1.5, OLD, { cast: false, ol: 'soft', bias: 0.3 });
  for (const l of [[[-3.4, -8.2], [-3.8, -1.2]], [[4.4, -7.6], [5, -1.4]]]) K.ink(l, 4, '#ec7c50', 0); K.ink([[-6.6, -3.6], [0, -2.9], [6.6, -3.6]], 4, '#fff0c0', 0);
  K.poly([[-1.8, -7.6], [2.4, -7.8], [2.6, -4.2], [-1.6, -4]], PATCH, { cast: false, ol: 'soft' }, 0); for (const [x, y] of [[-1.1, -6.9], [1.8, -7], [-1, -4.7], [1.9, -4.9]]) K.dot(x, y, 0.36, 0.36, '#ffffff');
}));
const W = 80, H = 58;
function bed(sleep, f) {
  const p = new Painter(W * 8, H * 8); p.res = 8; lay(p, layer('back'), W / 2, H);
  if (sleep) { const up = f ? 0.35 : 0; lay(p, paintC15Buddy('c15_buddy_5_sleep', 'left', f).done, W / 2 + 4, H - 18.3 - up, 1.04); lay(p, nose(), W / 2 - 19.4, H - 18.2 - up, 0.88); }
  lay(p, layer('front'), W / 2, H); return p;
}
const ART = { bed: () => bed(false, 0), bed_sleep: (f) => bed(true, f) };
export const C17DX_SPECIALS = Object.keys(ART).map((k) => `c17dx_${k}`);
export function paintC17dxSpecial(kind, dir, f) {
  if (!kind.startsWith('c17dx_')) return null; const k = kind.slice(6), g = k === 'bed_sleep' ? (f || 0) % 2 : 0; if (!ART[k]) return null;
  return { done: once(`${k}|${g}`, () => ART[k](g)) };
}
