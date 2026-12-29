// 体に 着けて 見える アクセサリー（どれが 見えるかは shared/look-equip.js の SHOWN_ACC）。こまかい 絵（res 8・10）だけ
//   obi 綱の帯 … 服の 上に 三重に 巻く。服の 部品の 上だけに ぬるので、どの 服・よろいの はばにも 合う
//   megane びん底のめがね … 顔の 上・前髪の 下。頭の 品や 職業に めがね・面が ある 時は そちらが 先
//   akari 腰の灯 … 帯の 高さに 細い ひもを 回して、わきに 小さな ランプ（帯と おなじで どの 服にも 合う）
//   eri ぬい針のえり止め … のどの 下に よこむきの 針。後ろむきは 見えない
//   mado 丸窓の耳飾り … 耳たぶの 下。前は 両方、よこは 手前だけ
//   erimaki 白い羽のえり巻き … 首に 羽を 二だん。後ろむきも 見える
//   kanzashi ガラスのかんざし … 髪の 上・かぶり物の 下。かぶり物の 時は 耳の 所まで 下げる
import { bez, curve, arc, fineMat } from './hero-fine-canvas.js';
import { metalOf } from './hero-fine-regal-kit.js';
import { crystal } from './hero-fine-arms.js';

const FORM = { c18bf_obi: 'obi', c18bf_megane: 'megane', c18bf_kanzashi: 'kanzashi', c18cf_akari: 'akari', c18cf_eri: 'eri', c18cf_mado: 'mado', c18df_erimaki: 'erimaki', c19af_akari: 'mizu', c19bf_mimi: 'shiomimi' };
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

function akari(cv, P, body, G) {
  const X = P.side ? P.X : (u) => 16 + u, m = metalOf('bronze'), d = P.back ? -0.4 : 0.6, k = P.side ? 1.6 : P.back ? -5.4 : 5.4, y = 29.2;
  cv.part({ ol: 'line', clip: body }); cv.stroke(bez([X(-8), 27.6 - d * 0.6], [X(0), 27.6 + d], [X(8), 27.6 - d * 0.6], 10), 0.5, strap(), { lw: 0.8 });
  G('skirt', null, { y0: 28, y1: 35 });
  const at = (l) => l.map(([u, v]) => [X(k) + u, y + v]);
  cv.glaze(X(k), y + 2.7, 3.2, 3.2, '#ffc868', 0.2); // まわりの 明るさ
  cv.part({ ol: 'line' }); cv.stroke(at([[0, -1.6], [0, 0.4]]), 0.3, m, { lw: 0.6 });
  cv.part({ ol: 'line' }); cv.poly(at([[-1.25, 1.3], [1.25, 1.3], [1.5, 4.2], [-1.5, 4.2]]), glow());
  cv.glaze(X(k), y + 3.0, 0.62, 0.95, '#ff8c34', 0.95); cv.glaze(X(k), y + 3.3, 0.3, 0.5, '#fff8d0', 1);
  cv.part({ ol: 'line' }); cv.poly(at([[-0.7, 0.3], [0.7, 0.3], [1.75, 1.5], [-1.75, 1.5]]), m); cv.part({ ol: 'line' }); cv.poly(at([[-1.8, 4.0], [1.8, 4.0], [1.5, 5.0], [-1.5, 5.0]]), m);
}
// 水明かりのランタン（第6部 第2章 第1幕）: まるい びんに 水。中で 青い 灯が ゆれる。ひもで 腰に 下げる
function mizu(cv, P, body, G) {
  const X = P.side ? P.X : (u) => 16 + u, m = metalOf('silver'), d = P.back ? -0.4 : 0.6, k = P.side ? 1.6 : P.back ? -5.4 : 5.4, y = 29.0;
  cv.part({ ol: 'line', clip: body }); cv.stroke(bez([X(-8), 27.6 - d * 0.6], [X(0), 27.6 + d], [X(8), 27.6 - d * 0.6], 10), 0.46, rope(), { lw: 0.8 });
  G('skirt', null, { y0: 28, y1: 35 });
  const at = (l) => l.map(([u, v]) => [X(k) + u, y + v]);
  cv.glaze(X(k), y + 3.0, 3.6, 3.6, '#8ce4f0', 0.22);
  for (const s of [-0.8, 0.8]) { cv.part({ ol: 'line' }); cv.stroke(at([[0, -1.6], [s, 0.6]]), 0.22, rope(), { lw: 0.6 }); }
  cv.part({ ol: 'line' }); cv.ell(X(k), y + 3.0, 2.0, 2.05, WT || (WT = fineMat({ r: ['#2c7c94', '#46a0b4', '#6cc4d0', '#9ce0e4', '#ccf4f0', '#ffffff'], th: [-0.6, -0.3, 0.1, 0.6, 0.9], ln: '#1c4a5c' })), { bulge: 1 });
  cv.glaze(X(k), y + 3.5, 0.8, 0.8, '#fff6c0', 0.95); cv.glaze(X(k) - 0.8, y + 2.2, 0.4, 0.4, '#ffffff', 0.9);
  cv.part({ ol: 'line' }); cv.poly(at([[-1.0, 0.5], [1.0, 0.5], [1.2, 1.4], [-1.2, 1.4]]), m); cv.part({ ol: 'line' }); cv.poly(at([[-1.1, 4.7], [1.1, 4.7], [0.8, 5.3], [-0.8, 5.3]]), m);
}
let WT = 0;
let ST = 0, GW = 0;
const strap = () => ST || (ST = fineMat({ r: ['#1c2438', '#2c384c', '#3c4c68', '#54688a', '#7488a8', '#9cb0c8'], th: [-0.42, -0.08, 0.3, 0.68, 0.93], ln: '#141a28' })), glow = () => GW || (GW = fineMat({ r: ['#c87c2c', '#e89c3c', '#ffb84a', '#ffcc6c', '#ffe09c', '#fff4d0'], th: [-0.6, -0.3, 0.1, 0.6, 0.9], ln: '#6c3c1c' }));
function eri(cv, P) { // よこむきの 針と、短い 白い 糸
  const X = P.side ? P.X : (u) => 16 + u, k = P.side ? 2.6 : 0, y = P.side ? 23.0 : 22.6, w = P.side ? 1.9 : 3.4, sv = metalOf('silver'), at = (l) => l.map(([u, v]) => [X(k + u), y + v]);
  cv.part({ ol: 'line' }); const p = at(curve([[w * 0.55, 0.0], [w * 0.8, 1.3], [w * 0.5, 2.4], [w * 0.75, 3.5]], 5)); cv.stroke(p, 0.34, strapW(), { lw: 0.6 });
  cv.part({ ol: 'line' }); cv.stroke(at([[-w, 0.75], [w, -0.55]]), [0.46, 0.86], sv, { lw: 0.8 }); const [a, b] = at([[-w, 0.75]])[0]; cv.part({ ol: 'line' }); cv.ell(a, b, 0.8, 0.8, metalOf('bronze'));
}
let FW = 0;
function erimaki(cv, P) { // 白い 羽の えり巻き: 下の だん → 上の だん → 首の わ
  const X = P.side ? P.X : (u) => 16 + u, m = FW || (FW = fineMat({ r: ['#8c98ac', '#b0bccc', '#d4dce4', '#eef2f4', '#ffffff', '#ffffff'], th: [-0.46, -0.14, 0.22, 0.6, 0.9], ln: '#4c5468' })), w = P.side ? 4.0 : 5.6;
  const f = (u, v, l, a, z = 1) => { const c = Math.cos(a), s = Math.sin(a), q = [[-0.4, 0], [-1.05 * z, l * 0.4], [-0.7 * z, l * 0.8], [0.1, l], [0.9 * z, l * 0.7], [1.05 * z, l * 0.35], [0.4, 0]].map(([x, y]) => [X(u + x * c - y * s), v + x * s + y * c]); cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(q, m, { cx: 0.75, cy: 0.5 }); cv.crease([[X(u), v + 0.3], [X(u - l * 0.8 * s), v + l * 0.8 * c]], 0.14, -0.4, { parts: [id] }); };
  const dip = P.back ? 0.2 : 1.0;
  for (const [n, y, l] of [[P.side ? 4 : 6, 21.4, 3.7], [P.side ? 3 : 5, 20.8, 2.8]]) for (const s of [-1, 1]) for (let i = Math.ceil(n / 2) - 1; i >= 0; i--) { const t = n % 2 ? i / ((n - 1) / 2 || 1) : (i + 0.5) / (n / 2); if (!t && s > 0) continue; f(s * t * (w - 1.0), y + dip * (1 - t * t), l, -s * t * 0.75); }
  cv.part({ ol: 'line' }); const id = cv.cur; cv.stroke(bez([X(-w * 0.8), 20.6], [X(0), 20.9 + dip * 1.5], [X(w * 0.8), 20.6], 10), 1.05, m, { lw: 0.9 }); for (let i = -3; i <= 3; i++) cv.crease([[X(i * w * 0.23 - 0.3), 20.0 + dip * (0.75 - i * i * 0.07)], [X(i * w * 0.23 + 0.3), 21.5 + dip * (0.75 - i * i * 0.07)]], 0.15, -0.4, { parts: [id] });
}
let SW = 0;
const strapW = () => SW || (SW = fineMat({ r: ['#b8ac90', '#d0c6ac', '#e8e0cc', '#f4eee0', '#fffaf0', '#ffffff'], th: [-0.42, -0.08, 0.3, 0.68, 0.93], ln: '#5c4c3c' }));
function madoAcc(cv, H, view) {
  const br = metalOf('bronze'), sv = metalOf('silver'), side = view === 'side', L = side ? [[-3.0, 3.4]] : [[-7.0, 3.6], [7.0, 3.6]];
  for (const [u, v] of L) {
    const x = H.X(u), y = H.y + v; cv.part({ ol: 'none', cast: false }); cv.stroke([[x, y - 1.7], [x, y - 0.8]], 0.2, sv, { lw: 0.5 });
    cv.part({ ol: 'line' }); cv.ell(x, y + 0.5, 1.4, 1.4, br, { bulge: 0.9 }); cv.glaze(x, y + 0.5, 0.92, 0.92, '#1c2c4c', 1); cv.glaze(x, y + 0.75, 0.5, 0.55, '#ffb84a', 1); cv.glaze(x, y + 0.85, 0.22, 0.28, '#fff8d0', 1); cv.glaze(x - 0.7, y - 0.3, 0.3, 0.2, '#ffffff', 0.8);
  }
}

// 結晶の耳飾り（第6部 第2章 第2幕）: 耳たぶから、細い 塩の 結晶が 一つずつ
let SM = 0;
function shiomimi(cv, H, view) {
  const sv = metalOf('silver'), side = view === 'side', m = SM || (SM = fineMat({ r: ['#8c8aa8', '#b4b2cc', '#d8d6e8', '#f2f0f8', '#ffffff', '#ffffff'], th: [-0.5, -0.2, 0.1, 0.5, 0.9], ln: '#4a4668' }));
  for (const [u, v] of side ? [[-3.0, 3.4]] : [[-7.1, 3.6], [7.1, 3.6]]) {
    const x = H.X(u), y = H.y + v; cv.part({ ol: 'none', cast: false }); cv.stroke([[x, y - 1.7], [x, y - 0.7]], 0.22, sv, { lw: 0.5 });
    cv.part({ ol: 'line' }); const id = cv.cur; cv.poly([[x - 0.95, y - 0.6], [x + 0.95, y - 0.6], [x + 1.05, y + 1.6], [x + 0.1, y + 3.0], [x - 1.05, y + 1.7]], m, { n: 'bevel', bw: 0.4 }); cv.glaze(x - 0.45, y + 0.3, 0.32, 1.0, '#ffffff', 0.95, { parts: [id] }); cv.glaze(x + 0.7, y + 0.6, 0.3, 1.4, '#a4a2c4', 0.7, { parts: [id] }); cv.glaze(x + 0.1, y + 2.6, 1.0, 0.75, '#f0c050', 0.95, { parts: [id] });
  }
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
  if (f === 'mizu') return { body: (P, from, G) => mizu(cv, P, Array.from({ length: cv.cur - from + 1 }, (_, i) => from + i), G) };
  if (f === 'akari') return { body: (P, from, G) => akari(cv, P, Array.from({ length: cv.cur - from + 1 }, (_, i) => from + i), G) };
  if (f === 'eri') return { body: (P, from, G) => { if (P.back) return; G('torso'); eri(cv, P); } };
  if (f === 'erimaki') return { body: (P, from, G) => { G('torso'); erimaki(cv, P); } };
  if (f === 'shiomimi') return hides === 'all' || B?.hana || DEEP.has(hatType) ? null : { hair: (H, view) => (view === 'back' && LONG.has(style) ? null : shiomimi(cv, H, view)) };
  if (f === 'mado') return hides === 'all' || B?.hana || DEEP.has(hatType) ? null : { hair: (H, view) => (view === 'back' && LONG.has(style) ? null : madoAcc(cv, H, view)) };
  if (f === 'megane') return B?.hana || B?.cardGlasses || B?.monocle33 || COVER.has(hatType) ? null : { face: (H) => megane(cv, H), own: !!O.glasses };
  if (f === 'kanzashi') return hides === 'all' || B?.hana || DEEP.has(hatType) ? null : { hair: (H, view) => kanzashi(cv, H, view, !!hides, style) };
  return null;
}
const LONG = new Set(['long', 'wavy', 'hime', 'afro', 'curly', 'braid']); // 後ろむきは、毛が 耳を かくす
const TIED = new Set(['pony', 'twin', 'topknot']), BARE = new Set(['bald', 'buzz', 'mohawk', 'none']); // むすび目を よける・毛が ない 所は 耳に かける
const COVER = new Set(['glasses', 'mask', 'scouter', 'arhelmet']), DEEP = new Set(['hood', 'cowl', 'kigu']);
