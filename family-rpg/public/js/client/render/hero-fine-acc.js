// 体に 着けて 見える アクセサリー（どれが 見えるかは shared/look-equip.js の SHOWN_ACC）。こまかい 絵（res 8・10）だけ
//   obi 綱の帯 … 服の 上に 三重に 巻く。服の 部品の 上だけに ぬるので、どの 服・よろいの はばにも 合う
//   megane びん底のめがね … 顔の 上・前髪の 下。頭の 品や 職業に めがね・面が ある 時は そちらが 先
//   kanzashi ガラスのかんざし … 髪の 上・かぶり物の 下。かぶり物の 時は 耳の 所まで 下げる
import { bez, curve, arc, fineMat } from './hero-fine-canvas.js';
import { metalOf } from './hero-fine-regal-kit.js';
import { crystal } from './hero-fine-arms.js';

const FORM = { c18bf_obi: 'obi', c18bf_megane: 'megane', c18bf_kanzashi: 'kanzashi' };
let R = 0;
const rope = () => R || (R = fineMat({ r: ['#5c4630', '#84684a', '#ac9068', '#ccb488', '#e6d4ac', '#fbf0d2'], th: [-0.42, -0.08, 0.3, 0.68, 0.93], ln: '#3a2a20' }));

// 綱: 線の 上に、ななめの より目
function cord(cv, p, r, clip) {
  cv.part({ ol: 'line', ...(clip ? { clip } : {}) });
  const id = cv.cur;
  cv.stroke(p, r, rope(), { lw: 0.8 });
  let run = 0;
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], [bx, by] = p[i], l = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l;
    for (; run < l; run += 0.78) { const x = ax + ux * run, y = ay + uy * run; cv.crease([[x - ux * 0.3 - uy * r * 0.9, y - uy * 0.3 + ux * r * 0.9], [x + ux * 0.3 + uy * r * 0.9, y + uy * 0.3 - ux * r * 0.9]], 0.11, -0.5, { parts: [id] }); }
    run -= l;
  }
  return id;
}
function obi(cv, P, body, G) {
  const X = P.side ? P.X : (u) => 16 + u, d = P.back ? -0.5 : 0.75;
  for (const [y, t] of [[28.9, 0.12], [27.9, -0.1], [26.9, 0.06]]) cord(cv, bez([X(-8), y - d * 0.8 + t], [X(0), y + d - t], [X(8), y - d * 0.8 - t], 10), 0.56, body);
  if (P.back) return;
  const k = P.side ? 2.5 : 1.7;
  G('skirt', null, { y0: 28, y1: 35 });
  for (const l of P.side ? [[[k, 28.4], [k + 0.9, 30.6], [k + 0.3, 33.0]]] : [[[k - 0.3, 28.4], [k - 1.2, 30.6], [k - 0.8, 33.4]], [[k + 0.3, 28.4], [k + 1.5, 30.2], [k + 1.3, 32.0]]]) {
    const p = curve(l.map(([u, v]) => [X(u), v]), 5), e = p.at(-1);
    cord(cv, p, 0.46);
    for (const s of [-0.42, 0, 0.42]) { cv.part({ ol: 'soft', cast: false }); cv.stroke([[e[0], e[1] + 0.2], [e[0] + s, e[1] + 1.15]], 0.15, rope(), { lw: 0.5 }); } // ほつれた 先
    cv.part({ ol: 'line' }); cv.ell(e[0], e[1], 0.62, 0.5, rope());
  }
  G('torso');
  cv.part({ ol: 'line' }); const id = cv.cur;
  cv.ell(X(k), 27.9, P.side ? 0.95 : 1.4, 1.35, rope(), { bulge: 0.95 });
  for (const v of [-0.55, 0.15]) cv.crease(bez([X(k - 1.2), 27.7 + v], [X(k), 28.5 + v], [X(k + 1.2), 27.3 + v], 5), 0.14, -0.55, { parts: [id] });
}

function megane(cv, H) {
  const m = metalOf('#8a6038'), at = (l) => l.map(([u, v]) => [H.X(u), H.y + v]), v = 1.5;
  const L = H.side ? [[H.rx - 2.0, 1.75]] : [[-3.0, 2.25], [3.0, 2.25]];
  if (H.side) { cv.part({ ol: 'none', cast: false }); cv.stroke(at([[H.rx - 3.7, v - 0.3], [-0.8, v - 0.7]]), 0.26, m, { lw: 0.6 }); }
  for (const [u, r] of L) { // あつい ガラス: まわりが くもり、まん中は 目が すける
    cv.glaze(H.X(u), H.y + v, r, 2.15, '#9cdcc4', 0.42);
    for (const [q, a] of [[0.78, 0.85], [0.44, 0.6]]) for (const [x, y] of arc(u, v, r * q, 2.15 * q, 0, 345, 22)) cv.glaze(H.X(x), H.y + y, 0.16, 0.16, '#eafff6', a);
    cv.part({ ol: 'none', cast: false }); cv.stroke(at(arc(u, v, r, 2.15, 0, 360, 20)), 0.36, m, { lw: 0.7 });
    cv.glaze(H.X(u - r * 0.45), H.y + v - 1.05, 0.62, 0.3, '#ffffff', 0.95, { rot: -0.5 });
    cv.glaze(H.X(u + r * 0.4), H.y + v + 1.1, 0.34, 0.18, '#ffffff', 0.7, { rot: -0.5 });
  }
  if (!H.side) { cv.part({ ol: 'none', cast: false }); cv.stroke(at([[-0.8, v - 0.3], [0, v - 0.8], [0.8, v - 0.3]]), 0.32, m, { lw: 0.6 }); }
}

function kanzashi(cv, H, view, low, style) {
  const at = (u, v) => [H.X(u), H.y + v], side = view === 'side', s = view === 'back' ? -1 : 1, sv = metalOf('silver');
  // o: 玉の 所、軸は 髪の 中から ななめに 出る（先は 丸い）
  const q = low ? [-3.0, -0.7, 7.1, -0.4] : TIED.has(style) ? [-0.8, -3.0, 6.8, -2.6] : BARE.has(style) ? [-3.4, -1.9, 7.3, -1.5] : [-2.6, -4.4, 6.5, -4.6]; // 横むき・前後
  const o = side ? q.slice(0, 2) : [q[2] * s, q[3]], d = side ? -1 : s;
  if (!low) { cv.part({ ol: 'line' }); cv.stroke([at(o[0] - 3.4 * d, o[1] + 1.3), at(o[0] + 3.0 * d, o[1] - 1.5)], [0.22, 0.34], sv, { lw: 0.7 }); cv.part({ ol: 'line' }); const e = at(o[0] + 3.1 * d, o[1] - 1.55); cv.ell(e[0], e[1], 0.52, 0.52, sv); }
  for (const [i, u] of [-0.7, 0.75].entries()) { // さがり
    const a = at(o[0] + u, o[1] + 0.8), n = i ? 2.3 : 3.3;
    cv.part({ ol: 'none', cast: false }); cv.stroke([a, [a[0], a[1] + n]], 0.13, sv, { lw: 0.5 });
    cv.part({ ol: 'line' }); cv.ell(a[0], a[1] + n + 0.5, 0.52, 0.78, crystal(i ? '#8cb8f0' : '#5cc8bc')); cv.glaze(a[0] - 0.16, a[1] + n + 0.25, 0.15, 0.2, '#ffffff', 0.9);
  }
  for (const [u, v, r, c] of [[1.5 * d, -1.0, 0.95, '#8cb8f0'], [-1.4 * d, 0.7, 0.85, '#e4f0c4'], [0, 0, 1.6, '#4cc0b4']]) {
    const p = at(o[0] + u, o[1] + v);
    cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r * 1.1, r * 0.92, crystal(c), { bulge: 0.9, rot: -0.5 * d * (H.facing || 1) });
    cv.glaze(p[0] - r * 0.34, p[1] - r * 0.4, r * 0.3, r * 0.22, '#ffffff', 0.95, { rot: -0.5 });
    cv.glaze(p[0] + r * 0.3, p[1] + r * 0.4, r * 0.34, r * 0.2, '#e8fffa', 0.5, { rot: -0.5 });
  }
}

// hero.js の 組み立てから。a: { eq, O, B, hides, hat }
//   → { body(P, 服の はじめの 部品の 番号, G), face(H), hair(H, view) } の うち 着けて いる 物だけ
export function wornAcc(cv, { acc, O, B, hides, hatType, style }) {
  const f = FORM[acc];
  if (f === 'obi') return { body: (P, from, G) => obi(cv, P, Array.from({ length: cv.cur - from + 1 }, (_, i) => from + i), G) };
  if (f === 'megane') return B?.hana || B?.cardGlasses || B?.monocle33 || COVER.has(hatType) ? null : { face: (H) => megane(cv, H), own: !!O.glasses };
  if (f === 'kanzashi') return hides === 'all' || B?.hana || DEEP.has(hatType) ? null : { hair: (H, view) => kanzashi(cv, H, view, !!hides, style) };
  return null;
}
const TIED = new Set(['pony', 'twin', 'topknot']), BARE = new Set(['bald', 'buzz', 'mohawk', 'none']); // むすび目を よける・毛が ない 所は 耳に かける
const COVER = new Set(['glasses', 'mask', 'scouter', 'arhelmet']), DEEP = new Set(['hood', 'cowl', 'kigu']);
