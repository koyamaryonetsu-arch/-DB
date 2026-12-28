// 「フウラと飛ぶ」の 流れて くる 物（ちぎれた 船・屋根・帆柱・たる・凧・かさ・木の葉）と、風の 筋の 絵
//   絵は 1回だけ 描いて おぼえる。遠い 物は 空の 色に とける（同じ 絵を 4だんの こさで もつ）
import { TAU, cl, mix, rnd, mk, lin, rad, hexA, mixC, poly, ell } from './tennis-kit.js';
import { harukaSky } from './c18a-npc-art.js';
import { thingAt, windAt } from '../../shared/fuura-path.js';

const RES = { ship: 64, hull: 60, tall: 60, old: 60 }; // 1マスの 画素（もとの 絵。書いて いない 物は 40）
const WOOD = ['#2a1d1a', '#4c352b', '#76543f', '#a37a58', '#cfa67c'];
function planks(x, X, Y, w, h, n, seed, dir = 0) { // 板の ならび。dir 1 … たて板
  for (let i = 0; i < n; i++) {
    const k = i / n; x.fillStyle = mixC(WOOD[2], WOOD[rnd(i, seed) > 0.5 ? 3 : 1], 0.2 + 0.5 * rnd(i, seed + 1)); if (dir) x.fillRect(X + w * k, Y, w / n - 0.02, h); else x.fillRect(X, Y + h * k, w, h / n - 0.02);
    x.fillStyle = 'rgba(255,235,205,.2)'; if (dir) x.fillRect(X + w * k, Y, 0.022, h); else x.fillRect(X, Y + h * k, w, 0.022);
    for (let j = 0; j < 4; j++) { x.fillStyle = 'rgba(20,10,10,.26)'; const g = rnd(i * 7 + j, seed + 2); if (dir) x.fillRect(X + (w * (i + 0.15 + 0.7 * g)) / n, Y + h * rnd(j, seed + i), 0.015, h * 0.3); else x.fillRect(X + w * g * 0.75, Y + (h * (i + 0.2 + 0.17 * j)) / n, w * 0.22, 0.015); }
  }
}
function cloth(x, pts, a, b, seed) { // 布: ひだの かげ つき
  const p = new Path2D(); pts.forEach(([u, v], i) => (i ? p.lineTo(u, v) : p.moveTo(u, v))); p.closePath(); const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), X = Math.min(...xs), Y = Math.min(...ys), W = Math.max(...xs) - X, H = Math.max(...ys) - Y;
  x.fillStyle = lin(x, X, Y, X + W, Y + H, [0, a], [1, b]); x.fill(p); x.save(); x.clip(p);
  for (let i = 0; i < 9; i++) { const u = X + (W * i) / 8; x.save(); x.transform(1, 0, 0.3 * (rnd(i, seed + 3) - 0.5), 1, 0, 0); x.fillStyle = lin(x, u - W * 0.07, 0, u + W * 0.07, 0, [0, 'rgba(20,20,50,0)'], [0.5, `rgba(20,20,50,${0.12 + 0.18 * rnd(i, seed)})`], [0.64, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']); x.fillRect(u - W * 0.07, Y - 1, W * 0.14, H + 2); x.restore(); } x.restore(); return p;
}
const torn = (X0, X1, Y0, Y1, n, seed) => { const l = [[X0, Y0], [X1, Y0]]; for (let i = n; i >= 0; i--) l.push([X0 + ((X1 - X0) * i) / n, Y1 - (i % 2 ? 0 : (Y1 - Y0) * (0.12 + 0.34 * rnd(i, seed)))]); return l; };
const shade = (x, X, Y, w, h, ...s) => { x.fillStyle = lin(x, 0, Y, 0, Y + h, ...s); x.fillRect(X, Y, w, h); };

// まん中が 0,0。1マス = 1 の 大きさで 描く
const DRAW = {
  mast(x) { // 帆柱: よこ長。やぶれた 帆と 綱
    x.fillStyle = lin(x, 0, -1.3, 0, 1.2, [0, WOOD[3]], [1, WOOD[1]]); x.fillRect(1.32, -1.35, 0.17, 2.6); x.fillRect(-0.9, -0.95, 0.13, 1.8);
    cloth(x, [[1.3, -1.2], [1.3, 1.1], [0.6, 1.3], [0.75, 0.75], [0.1, 0.95], [0.35, 0.4], [-0.5, 0.62], [-0.78, 0.6], [-0.78, -0.8], [0.2, -0.85]], '#e8dfcf', '#a79a94', 3);
    x.fillStyle = lin(x, 0, -0.17, 0, 0.17, [0, WOOD[4]], [0.35, WOOD[3]], [1, WOOD[0]]); poly(x, [[-3.1, -0.1], [2.8, -0.15], [3.2, -0.02], [2.9, 0.1], [3.1, 0.15], [-3.1, 0.11]]); x.fill(); x.fillStyle = 'rgba(30,20,20,.5)'; for (let i = 0; i < 7; i++) x.fillRect(-2.7 + i * 0.9, -0.15, 0.07, 0.29);
    x.lineWidth = 0.035; x.strokeStyle = '#cdbb97'; for (const [a, b, q] of [[1.4, -1.3, -2.6], [1.4, 1.2, -2.8], [-0.85, 0.8, -2.9]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + q) / 2, b * 0.9, q, 0); x.stroke(); }
  },
  roof(x) { // 屋根: 瓦が ならぶ
    x.fillStyle = WOOD[1]; poly(x, [[-1.7, 0.35], [1.6, 0.5], [1.3, 0.85], [-1.4, 0.75]]); x.fill(); x.save(); poly(x, [[-1.15, -0.85], [1.1, -0.8], [2.1, 0.5], [1.5, 0.62], [1.2, 0.48], [0.6, 0.64], [-2.05, 0.5]]); x.fillStyle = lin(x, 0, -0.85, 0, 0.65, [0, '#7a8aa8'], [1, '#33405e']); x.fill(); x.clip();
    for (let j = 0; j < 7; j++) for (let i = -10; i < 11; i++) { const y = -0.8 + j * 0.21, k = 1 + (j / 7) * 0.8, X = i * 0.21 * k + (j % 2) * 0.1; x.fillStyle = mixC('#4a5878', '#93a3bf', rnd(i * 7 + j, 5)); x.beginPath(); x.ellipse(X, y + 0.1, 0.098 * k, 0.16, 0, 0, Math.PI); x.fill(); x.fillStyle = 'rgba(10,14,34,.42)'; x.fillRect(X - 0.1 * k, y + 0.2, 0.2 * k, 0.035); } x.restore();
    shade(x, -1.25, -0.98, 2.45, 0.2, [0, '#b9c5da'], [1, '#556484']); for (let i = 0; i < 5; i++) { x.fillStyle = WOOD[2]; x.save(); x.translate(-1.3 + i * 0.62, 0.72); x.rotate((rnd(i, 7) - 0.5) * 0.9); x.fillRect(-0.05, 0, 0.1, 0.3 + 0.4 * rnd(i, 8)); x.restore(); }
  },
  roof2(x) { // 屋根: わらと 梁（横から。三角の つま）
    x.fillStyle = WOOD[1]; for (const [a, X, Y, w] of [[0.08, -1.9, 0.62, 3.9], [-0.5, -0.2, 0.3, 1.7], [0.55, -1.5, -0.2, 1.7]]) { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = lin(x, 0, -0.1, 0, 0.1, [0, WOOD[4]], [1, WOOD[1]]); x.fillRect(0, -0.09, w, 0.18); x.restore(); }
    x.save(); poly(x, [[-0.25, -1.2], [0.3, -1.22], [1.25, -0.35], [2.25, 0.55], [1.7, 0.62], [1.35, 0.4], [0.95, 0.66], [0.3, 0.42], [-0.5, 0.7], [-1.1, 0.45], [-1.7, 0.72], [-2.2, 0.5], [-1.1, -0.45]]); x.fillStyle = lin(x, 0, -1.2, 0, 0.7, [0, '#c9a765'], [0.5, '#94713f'], [1, '#503a26']); x.fill(); x.clip();
    for (let i = 0; i < 150; i++) { const u = rnd(i, 71), v = rnd(i, 72), X = (u - 0.5) * 4.4 * (0.25 + v), Y = -1.2 + v * 1.85, l = 0.24 + 0.2 * rnd(i, 73); x.strokeStyle = ['rgba(255,231,170,.5)', 'rgba(60,38,20,.45)', 'rgba(214,176,108,.6)'][i % 3]; x.lineWidth = 0.03; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (X > 0 ? 1 : -1) * l * 0.7, Y + l); x.stroke(); } x.restore();
    x.fillStyle = lin(x, 0, -1.4, 0, -1.05, [0, '#e3c78c'], [1, '#7d5c34']); poly(x, [[-0.5, -1.28], [0.55, -1.32], [0.62, -1.08], [-0.58, -1.04]]); x.fill(); for (let i = 0; i < 4; i++) { x.fillStyle = WOOD[2]; x.fillRect(-0.4 + i * 0.26, -1.42, 0.06, 0.42); }
    for (let i = 0; i < 12; i++) { const X = -2 + i * 0.37; x.strokeStyle = i % 2 ? '#a98650' : '#6e5131'; x.lineWidth = 0.035; x.beginPath(); x.moveTo(X, 0.5); x.quadraticCurveTo(X + 0.05, 0.75, X + (rnd(i, 75) - 0.3) * 0.5, 0.85 + 0.35 * rnd(i, 74)); x.stroke(); }
  },
  tile(x) { for (const [X, Y, a, k] of [[-0.35, -0.12, 0.3, 1], [0.38, 0.2, -0.7, 0.85], [0.12, -0.52, 1.1, 0.62]]) { x.save(); x.translate(X, Y); x.rotate(a); x.scale(k, k); x.beginPath(); x.moveTo(-0.42, -0.3); x.quadraticCurveTo(0, -0.5, 0.42, -0.3); x.lineTo(0.42, 0.28); x.quadraticCurveTo(0, 0.1, -0.42, 0.28); x.closePath(); x.fillStyle = lin(x, -0.4, -0.4, 0.4, 0.3, [0, '#a9b8d2'], [0.45, '#66779a'], [1, '#2d3854']); x.fill(); x.strokeStyle = 'rgba(16,20,44,.65)'; x.lineWidth = 0.04; x.stroke(); x.strokeStyle = 'rgba(230,240,255,.5)'; x.beginPath(); x.moveTo(-0.36, -0.29); x.quadraticCurveTo(0, -0.46, 0.36, -0.29); x.stroke(); x.restore(); } },
  leaf(x) { // 木の葉: 折れた 枝と、はなれて 飛ぶ 葉
    x.strokeStyle = WOOD[1]; x.lineCap = 'round'; for (const [w, ...q] of [[0.1, -1.05, 0.42, -0.2, 0.12, 0.75, -0.34], [0.06, -0.3, 0.16, 0, -0.3, 0.1, -0.7], [0.06, 0.1, 0, 0.5, 0.3, 0.8, 0.36]]) { x.lineWidth = w; x.beginPath(); x.moveTo(q[0], q[1]); x.quadraticCurveTo(q[2], q[3], q[4], q[5]); x.stroke(); }
    for (let i = 0; i < 46; i++) { const a = rnd(i, 51) * TAU, d = i < 34 ? 0.8 * Math.sqrt(rnd(i, 52)) : 0.9 + 0.45 * rnd(i, 52), l = 0.17 + 0.1 * rnd(i, 53), g = rnd(i, 55); x.save(); x.translate(Math.cos(a) * d * 1.15 + 0.1, Math.sin(a) * d * 0.75 - 0.1); x.rotate(rnd(i, 54) * TAU); x.fillStyle = mixC(['#3f6b3c', '#6d8f45', '#a9a04a', '#b8683a'][Math.floor(g * 4)], '#101a30', 0.28 * (1 - rnd(i, 56))); x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -l * 0.75, l, 0); x.quadraticCurveTo(0, l * 0.75, -l, 0); x.fill(); x.strokeStyle = 'rgba(240,250,200,.45)'; x.lineWidth = 0.018; x.beginPath(); x.moveTo(-l * 0.8, 0); x.lineTo(l * 0.8, 0); x.stroke(); x.restore(); }
  },
  ship(x) { // 帆船（われた 船体と おれた 帆柱）
    x.fillStyle = WOOD[2]; x.fillRect(-0.9, -3.1, 0.17, 2.7); x.fillRect(0.85, -2.2, 0.15, 1.8); cloth(x, torn(-1.9, 0.25, -2.85, -0.95, 8, 4), '#efe6d4', '#a89b98', 6); cloth(x, torn(0.3, 1.65, -1.95, -0.7, 6, 9), '#dcd2c4', '#948a90', 8); x.fillStyle = WOOD[3]; x.fillRect(-2.1, -2.95, 2.5, 0.11); x.fillRect(0.2, -2.03, 1.6, 0.1);
    x.save(); x.beginPath(); x.moveTo(-3.2, -0.75); x.quadraticCurveTo(0, -0.25, 3.1, -1.05); x.quadraticCurveTo(2.7, 1.05, 0.9, 1.35); x.quadraticCurveTo(-1.8, 1.5, -2.6, 0.5); x.closePath(); x.fillStyle = WOOD[1]; x.fill(); x.clip(); planks(x, -3.4, -1.1, 6.8, 2.6, 10, 11); shade(x, -3.4, -1.1, 6.8, 2.8, [0, 'rgba(255,230,200,.2)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(8,8,26,.72)']); x.fillStyle = '#12101c'; poly(x, [[0.5, 0.1], [1.3, -0.1], [1.6, 0.4], [1.1, 0.75], [0.7, 0.55], [0.35, 0.6]]); x.fill(); x.restore();
    x.strokeStyle = WOOD[4]; x.lineWidth = 0.11; x.beginPath(); x.moveTo(-3.2, -0.75); x.quadraticCurveTo(0, -0.25, 3.1, -1.05); x.stroke(); x.fillStyle = WOOD[3]; x.save(); x.translate(-3.1, -0.75); x.rotate(0.35); x.fillRect(-0.5, -0.06, 0.9, 0.12); x.restore();
  },
  tall(x) { // 大きな 船（新しい）: 3本の 帆柱・高い 船尾・ならんだ 窓。少し 上から・ななめ 後ろ
    const mastAt = [[-2.1, -5.1, 3.1], [-0.1, -5.9, 3.7], [2, -4.7, 2.7]];
    for (const [X, top, w] of mastAt) { x.fillStyle = lin(x, X - 0.1, 0, X + 0.1, 0, [0, WOOD[4]], [1, WOOD[0]]); x.fillRect(X - 0.09, top, 0.18, -top - 0.4); }
    x.strokeStyle = 'rgba(214,196,160,.55)'; x.lineWidth = 0.03; for (const [X, top] of mastAt) for (const e of [-3.7, -1.2, 1, 3.4]) { x.beginPath(); x.moveTo(X, top + 0.2); x.lineTo(e, -0.75); x.stroke(); }
    for (const [i, [X, top, w]] of mastAt.entries()) for (const [k, y0, y1, ww] of [[0, top + 0.35, top + 1.75, 0.72], [1, top + 1.95, top + 3.7, 1]]) { const h = (w * ww) / 2, lost = (i === 2 && k === 0) || (i === 0 && k === 1); x.fillStyle = WOOD[3]; x.fillRect(X - h - 0.15, y0 - 0.08, h * 2 + 0.3, 0.11); if (lost) { cloth(x, torn(X - h, X + h * 0.2, y0, y0 + (y1 - y0) * 0.8, 6, 31 + i), '#d9cfc0', '#857d88', 40 + i); continue; } cloth(x, [[X - h, y0], [X + h, y0], [X + h * 1.06, mix(y0, y1, 0.5)], [X + h, y1], [X + h * 0.4, y1 - 0.16], [X - h * 0.3, y1 - 0.13], [X - h, y1], [X - h * 0.94, mix(y0, y1, 0.5)]], i % 2 ? '#e9dfcd' : '#d8cbb9', '#8b828e', 50 + i * 3 + k); }
    x.save(); x.beginPath(); x.moveTo(-3.95, -1.7); x.lineTo(-2.7, -1.6); x.lineTo(-2.55, -0.85); x.quadraticCurveTo(0.6, -0.45, 3, -0.95); x.lineTo(4.3, -1.35); x.quadraticCurveTo(3.7, 0.5, 2.4, 1.15); x.quadraticCurveTo(-0.6, 1.75, -3.1, 1.05); x.quadraticCurveTo(-3.9, 0.2, -3.95, -1.7); x.closePath(); x.fillStyle = WOOD[1]; x.fill(); x.clip(); planks(x, -4.2, -1.8, 8.8, 3.6, 13, 61); for (const [y, h, col] of [[-0.55, 0.13, '#c9a45a'], [0.05, 0.1, '#7a5a3c']]) { x.strokeStyle = col; x.lineWidth = h; x.beginPath(); x.moveTo(-4.1, y - 0.2); x.quadraticCurveTo(0.4, y + 0.42, 4.4, y - 0.42); x.stroke(); }
    for (let i = 0; i < 8; i++) { const X = -2.5 + i * 0.72, Y = 0.02 + 0.22 * Math.sin((i / 7) * Math.PI); x.fillStyle = '#0e0c18'; x.fillRect(X - 0.12, Y - 0.12, 0.24, 0.24); x.strokeStyle = WOOD[4]; x.lineWidth = 0.03; x.strokeRect(X - 0.14, Y - 0.14, 0.28, 0.28); } shade(x, -4.2, -1.9, 8.8, 3.8, [0, 'rgba(255,230,200,.22)'], [0.35, 'rgba(0,0,0,0)'], [1, 'rgba(8,8,28,.78)']); x.restore();
    x.fillStyle = '#d9b468'; for (let i = 0; i < 3; i++) x.fillRect(-3.75 + i * 0.36, -1.42, 0.2, 0.26); x.fillStyle = WOOD[3]; x.save(); x.translate(4.1, -1.3); x.rotate(-0.42); x.fillRect(-0.2, -0.05, 1.7, 0.1); x.restore(); x.strokeStyle = WOOD[4]; x.lineWidth = 0.09; x.beginPath(); x.moveTo(-2.55, -0.85); x.quadraticCurveTo(0.6, -0.45, 3, -0.95); x.lineTo(4.3, -1.35); x.stroke();
  },
  hull(x) { // 折れた 船の 後ろ半分（よける 物）: のこった 船底の 木に 骨が ならび、板が ささくれて いる・赤い 帯
    const side = () => { x.beginPath(); x.moveTo(-2.12, -1.8); x.lineTo(-0.8, -1.52); x.lineTo(-0.66, -0.72); x.quadraticCurveTo(0.1, -0.6, 0.62, -0.66); for (const [u, v] of [[0.86, -0.42], [1.42, -0.4], [0.98, -0.2], [1.2, -0.02], [1.78, 0.06], [1.06, 0.24], [0.84, 0.42], [1.36, 0.6], [0.7, 0.72], [0.98, 1.02]]) x.lineTo(u, v); x.quadraticCurveTo(-0.5, 1.34, -1.35, 0.92); x.quadraticCurveTo(-2.1, 0.5, -2.12, -1.8); x.closePath(); };
    // おく（うす暗い 船の 中）と 骨
    x.fillStyle = '#1d151b'; x.beginPath(); x.moveTo(0.3, -0.6); x.lineTo(1, -0.52); x.quadraticCurveTo(1.5, 0.3, 1.25, 0.98); x.lineTo(0.3, 1.1); x.closePath(); x.fill();
    x.lineCap = 'round'; x.strokeStyle = WOOD[2]; x.lineWidth = 0.16; x.beginPath(); x.moveTo(0.4, 1.1); x.quadraticCurveTo(1.6, 1.02, 2.42, 0.62); x.stroke(); x.strokeStyle = WOOD[4]; x.lineWidth = 0.05; x.beginPath(); x.moveTo(0.4, 1.05); x.quadraticCurveTo(1.6, 0.96, 2.4, 0.57); x.stroke();
    for (const [u, v, h, w] of [[1.12, 1, 1.62, 0.15], [1.6, 0.92, 1.2, 0.13], [2.05, 0.76, 0.66, 0.11]]) for (const [col, d, k] of [[WOOD[1], 0, 1], [WOOD[4], -0.03, 0.4]]) { x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); x.moveTo(u + d, v); x.quadraticCurveTo(u + 0.42 + d, v - h * 0.5, u + 0.16 + d, v - h); x.stroke(); }
    // 折れた 帆柱と、たれた 綱
    x.fillStyle = lin(x, -0.34, 0, -0.06, 0, [0, WOOD[4]], [1, WOOD[0]]); poly(x, [[-0.34, -0.55], [-0.27, -2], [-0.2, -2.22], [-0.16, -1.92], [-0.08, -2.1], [-0.04, -1.86], [-0.02, -0.55]]); x.fill(); x.strokeStyle = '#cdbb97'; x.lineWidth = 0.035; x.beginPath(); x.moveTo(-0.18, -1.75); x.quadraticCurveTo(-0.5, -1.1, -1.25, -1.6); x.moveTo(-0.1, -1.7); x.quadraticCurveTo(0.4, -1.2, 0.5, -0.66); x.stroke();
    x.save(); side(); x.fillStyle = WOOD[2]; x.fill(); x.clip(); planks(x, -2.3, -1.85, 4.4, 3.2, 11, 131); for (const [col, w, d] of [['#b8463c', 0.22, 0], ['#dcb562', 0.06, -0.17], ['#dcb562', 0.045, 0.15]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(-2.3, -0.5 + d); x.quadraticCurveTo(-0.4, -0.08 + d, 2, -0.34 + d); x.stroke(); }
    for (const [i, u] of [-1.82, -1.44, -1.08].entries()) { const Y = -1.34 + i * 0.05; x.fillStyle = '#15101a'; x.fillRect(u, Y, 0.22, 0.32); x.strokeStyle = '#dcb562'; x.lineWidth = 0.045; x.strokeRect(u, Y, 0.22, 0.32); x.beginPath(); x.moveTo(u + 0.11, Y); x.lineTo(u + 0.11, Y + 0.32); x.stroke(); }
    // やぶれた 穴（ささくれ）と、はがれかけの 板
    x.fillStyle = '#120d16'; poly(x, [[-0.92, 0.3], [-0.5, 0.2], [-0.34, 0.32], [0.12, 0.24], [-0.06, 0.42], [0.2, 0.56], [-0.22, 0.6], [-0.4, 0.78], [-0.58, 0.6], [-1.02, 0.62], [-0.78, 0.46]]); x.fill(); x.strokeStyle = 'rgba(236,200,150,.5)'; x.lineWidth = 0.03; x.stroke();
    shade(x, -2.4, -1.85, 4.6, 3.2, [0, 'rgba(255,238,210,.24)'], [0.45, 'rgba(0,0,0,0)'], [1, 'rgba(8,8,28,.66)']); x.restore(); x.strokeStyle = WOOD[4]; x.lineWidth = 0.09; x.beginPath(); x.moveTo(-2.14, -1.82); x.lineTo(-0.8, -1.54); x.moveTo(-0.66, -0.72); x.quadraticCurveTo(0.1, -0.6, 0.62, -0.66); x.stroke();
  },
  old(x) { // 古い 船: そり上がった へさき・1枚の 四角い 帆・貝と こけ
    const M = ['#2c2a28', '#4a4740', '#6b665a', '#8e8874', '#b6ae94']; x.fillStyle = lin(x, -0.1, 0, 0.1, 0, [0, M[4]], [1, M[0]]); x.fillRect(-0.12, -3.6, 0.2, 3.3); x.fillStyle = M[3]; x.fillRect(-1.75, -3.42, 3.5, 0.11); cloth(x, torn(-1.6, 1.6, -3.32, -1.15, 9, 77), '#b9ad92', '#5f5a5c', 78); x.strokeStyle = 'rgba(120,52,44,.5)'; x.lineWidth = 0.2; for (const u of [-1.05, 0, 1.05]) { x.beginPath(); x.moveTo(u, -3.3); x.lineTo(u * 1.04, -1.75); x.stroke(); }
    x.save(); x.beginPath(); x.moveTo(-3, -1.9); x.quadraticCurveTo(-2.7, -0.55, -1.7, -0.32); x.quadraticCurveTo(0, -0.05, 1.8, -0.36); x.quadraticCurveTo(2.9, -0.7, 3.15, -2.2); x.quadraticCurveTo(3.65, -0.4, 2.2, 0.55); x.quadraticCurveTo(0, 1.25, -2, 0.55); x.quadraticCurveTo(-3.3, -0.2, -3, -1.9); x.closePath(); x.fillStyle = M[1]; x.fill(); x.clip();
    for (let i = 0; i < 7; i++) { x.strokeStyle = mixC(M[1], M[3], rnd(i, 81)); x.lineWidth = 0.19; x.beginPath(); x.moveTo(-3.3, -1.2 + i * 0.3); x.quadraticCurveTo(0, -0.02 + i * 0.22, 3.5, -1.4 + i * 0.32); x.stroke(); x.strokeStyle = 'rgba(16,18,28,.5)'; x.lineWidth = 0.03; x.beginPath(); x.moveTo(-3.3, -1.1 + i * 0.3); x.quadraticCurveTo(0, 0.08 + i * 0.22, 3.5, -1.3 + i * 0.32); x.stroke(); }
    for (let i = 0; i < 46; i++) { const u = rnd(i, 82) * 6 - 3; x.fillStyle = ['rgba(120,146,112,.6)', 'rgba(190,196,184,.65)', 'rgba(74,104,92,.6)'][i % 3]; ell(x, u, 0.1 + 0.75 * rnd(i, 83) - Math.abs(u) * 0.12, 0.04 + 0.1 * rnd(i, 84), 0.03 + 0.06 * rnd(i, 85)); x.fill(); } shade(x, -3.6, -2.2, 7.4, 3.6, [0, 'rgba(230,235,230,.16)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(6,10,26,.75)']); x.restore();
    x.strokeStyle = M[4]; x.lineWidth = 0.08; x.beginPath(); x.moveTo(-3, -1.9); x.quadraticCurveTo(-2.7, -0.55, -1.7, -0.32); x.quadraticCurveTo(0, -0.05, 1.8, -0.36); x.quadraticCurveTo(2.9, -0.7, 3.15, -2.2); x.stroke(); for (const u of [-1.2, -0.5, 0.2, 0.9]) { x.fillStyle = M[3]; x.save(); x.translate(u, 0.25); x.rotate(0.5); x.fillRect(0, -0.03, 1.15, 0.06); x.restore(); }
  },
  boat(x) {
    x.save(); x.beginPath(); x.moveTo(-1.45, -0.35); x.quadraticCurveTo(0, -0.05, 1.45, -0.45); x.quadraticCurveTo(1.1, 0.55, 0.2, 0.62); x.quadraticCurveTo(-1.1, 0.62, -1.45, -0.35); x.closePath(); x.fillStyle = WOOD[1]; x.fill(); x.clip(); planks(x, -1.6, -0.5, 3.2, 1.2, 6, 21); shade(x, -1.6, -0.6, 3.2, 1.4, [0, 'rgba(255,235,205,.2)'], [1, 'rgba(8,8,26,.68)']); x.restore();
    x.fillStyle = '#241a1c'; ell(x, 0, -0.27, 1.25, 0.16, 0.03); x.fill(); x.strokeStyle = WOOD[4]; x.lineWidth = 0.08; x.stroke(); x.fillStyle = WOOD[3]; for (const u of [-0.55, 0.3]) x.fillRect(u, -0.42, 0.18, 0.26); x.strokeStyle = WOOD[3]; x.lineWidth = 0.07; x.beginPath(); x.moveTo(0.5, -0.3); x.lineTo(1.35, -1.05); x.stroke();
  },
  plank(x) { for (const [a, X, Y, w] of [[0.16, -0.95, -0.05, 1.9], [-0.42, -0.65, 0.12, 1.25]]) { x.save(); x.rotate(a); planks(x, X, Y - 0.13, w, 0.25, 1, 31 + w); x.fillStyle = 'rgba(8,8,26,.35)'; x.fillRect(X, Y + 0.05, w, 0.07); x.fillStyle = '#c9ccd6'; for (const u of [0.12, w - 0.16]) { ell(x, X + u, Y - 0.02, 0.028, 0.028); x.fill(); } x.restore(); } },
  barrel(x) {
    x.save(); x.beginPath(); x.moveTo(-0.42, -0.62); x.quadraticCurveTo(-0.68, 0, -0.42, 0.62); x.lineTo(0.42, 0.62); x.quadraticCurveTo(0.68, 0, 0.42, -0.62); x.closePath(); x.clip(); planks(x, -0.7, -0.65, 1.4, 1.3, 8, 41, 1); for (const y of [-0.42, -0.06, 0.32]) { x.fillStyle = lin(x, -0.6, 0, 0.6, 0, [0, '#2c3242'], [0.35, '#a9b4c8'], [1, '#262b3a']); x.fillRect(-0.7, y, 1.4, 0.11); }
    x.fillStyle = lin(x, -0.6, 0, 0.6, 0, [0, 'rgba(8,8,26,.5)'], [0.34, 'rgba(255,240,215,.2)'], [1, 'rgba(8,8,26,.65)']); x.fillRect(-0.7, -0.7, 1.4, 1.4); x.restore(); x.fillStyle = WOOD[1]; ell(x, 0, -0.62, 0.42, 0.11); x.fill(); x.strokeStyle = WOOD[3]; x.lineWidth = 0.045; x.stroke();
  },
  kite(x) {
    x.save(); poly(x, [[0, -1.05], [0.82, -0.12], [0, 0.95], [-0.82, -0.12]]); x.clip(); x.fillStyle = '#d8463e'; x.fillRect(-1, -1.1, 1, 1); x.fillStyle = '#f3e9d2'; x.fillRect(0, -1.1, 1, 1); x.fillRect(-1, -0.12, 1, 1.2); x.fillStyle = '#2f5f9e'; x.fillRect(0, -0.12, 1, 1.2); x.fillStyle = lin(x, -0.8, -1, 0.8, 1, [0, 'rgba(255,255,255,.25)'], [1, 'rgba(10,10,40,.4)']); x.fillRect(-1, -1.1, 2, 2.2); x.restore();
    x.strokeStyle = '#e4d2a8'; x.lineWidth = 0.05; x.beginPath(); x.moveTo(0, -1.05); x.lineTo(0, 0.95); x.moveTo(-0.82, -0.12); x.lineTo(0.82, -0.12); x.stroke(); x.strokeStyle = '#d8463e'; x.lineWidth = 0.08; x.beginPath(); x.moveTo(0, 0.95); x.bezierCurveTo(0.4, 1.2, -0.4, 1.45, 0.25, 1.9); x.stroke();
  },
  kasa(x) { // 紙の かさ（上から）
    const n = 16; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; x.fillStyle = mixC(i % 2 ? '#c93d4e' : '#e2606a', '#ffffff', cl(0.1 * Math.sin(a - 2) + 0.05)); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 0.95, Math.sin(a) * 0.8); x.lineTo(Math.cos(b) * 0.95, Math.sin(b) * 0.8); x.closePath(); x.fill(); }
    x.strokeStyle = '#fbf0dc'; x.lineWidth = 0.1; ell(x, 0, 0, 0.62, 0.52); x.stroke(); x.fillStyle = lin(x, -0.9, -0.8, 0.9, 0.8, [0, 'rgba(255,255,255,.22)'], [1, 'rgba(16,10,40,.5)']); ell(x, 0, 0, 0.95, 0.8); x.fill(); x.fillStyle = '#2b2230'; ell(x, 0, 0, 0.09, 0.08); x.fill();
  },
  sail(x) { cloth(x, [[-1.6, -0.9], [-0.4, -1.15], [0.9, -0.75], [1.75, -0.95], [1.35, -0.1], [1.7, 0.7], [0.8, 0.55], [0.3, 1.1], [-0.4, 0.6], [-1.2, 0.95], [-1.05, 0.1]], '#f0e7d6', '#9d9196', 13); x.strokeStyle = '#cdbb97'; x.lineWidth = 0.04; for (const [a, b, q, z] of [[1.75, -0.95, 2.4, -0.3], [-1.6, -0.9, -2.3, -0.5]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(q, b, q * 0.95, z); x.stroke(); } },
};
const HALF = { mast: [3.4, 1.6], roof: [2.3, 1.4], roof2: [2.45, 1.5], tile: [0.95, 0.95], leaf: [1.6, 1.15], ship: [3.7, 3.3], tall: [5.6, 6.1], old: [3.8, 3.8], hull: [2.75, 2.5], boat: [1.7, 1.25], plank: [1.2, 0.8], barrel: [0.75, 0.8], kite: [1.1, 2], kasa: [1.05, 0.95], sail: [2.6, 1.4] };
const cache = new Map(), FAR_ONLY = new Set(['tall', 'old']); // FAR_ONLY … 背景だけの 船（当たらない。ふちを 光らせない）
// よける 物・打つ 物の ふち: 明るい 線（背景の 船と すぐ 見分けが つく）
function rimOf(c, R) { const w = mk(c.width, c.height), x = w.getContext('2d'), k = R * 0.034; for (let i = 0; i < 10; i++) x.drawImage(c, Math.cos((i / 10) * TAU) * k, Math.sin((i / 10) * TAU) * k); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffe7b8'; x.fillRect(0, 0, w.width, w.height); return w; }
export function warmThings() { for (const k in DRAW) if (!cache.has(k)) { const [a, b] = HALF[k], R = RES[k] || 40, c = mk(a * 2 * R, b * 2 * R), x = c.getContext('2d'); x.scale(R, R); x.translate(a, b); x.lineCap = x.lineJoin = 'round'; DRAW[k](x); cache.set(k, { c, a, b, rim: rimOf(c, R) }); return false; } return true; }
let fogKey = '', fog = new Map(); // 空の 色に とかした 絵（色が かわったら 作り直す）
function hazy(k, lv, col, dim) {
  const key = col + dim.toFixed(2); if (key !== fogKey) { fogKey = key; fog = new Map(); } const id = `${k}${lv}`; let c = fog.get(id); if (c) return c; const T = cache.get(k); c = mk(T.c.width, T.c.height); const x = c.getContext('2d'); x.drawImage(T.c, 0, 0); x.globalCompositeOperation = 'source-atop';
  x.fillStyle = `rgba(12,16,44,${dim})`; x.fillRect(0, 0, c.width, c.height); if (lv) { x.fillStyle = hexA(col, lv * 0.26); x.fillRect(0, 0, c.width, c.height); } fog.set(id, c); return c;
}
// 1つ。C … カメラ・q … 物・D … 進み
export function drawThing(c, C, P, q, D, t) {
  const p = q.p || thingAt(q, D, t), d = C.near + p.z; if (d < 1.4 || !cache.has(q.k)) return null; const s0 = C.f / d, X = C.hx + (p.x - C.x) * s0, Y = C.hy - (p.y - C.y) * s0, T = cache.get(q.k), s = s0 * (q.s || 1); if (X < -s * 5 || X > C.w + s * 5 || Y < -s * 5 || Y > C.h + s * 5) return null;
  const flip = (q.h || 0) > 0.5 && !q.a ? -1 : 1; c.save(); c.globalAlpha = (q.al ?? 1) * cl((150 - p.z) / 35) * (p.z < 0 ? cl(1 + p.z / 4) * 0.8 : 1); // 通りすぎた 物は すぐ うすく（フウラを かくさない）
    const hot = !FAR_ONLY.has(q.k), box = [-T.a * s, -T.b * s, T.a * 2 * s, T.b * 2 * s]; c.translate(X, Y); c.rotate(-p.a + Math.sin(t / 500 + (q.h || 0) * 30) * 0.06); c.scale(flip, 1); if (hot && p.z < 95) { const a = c.globalAlpha; c.globalAlpha = a * 0.8 * cl((95 - p.z) / 40); c.drawImage(T.rim, ...box); c.globalAlpha = a; }
    c.drawImage(hazy(q.k, cl(Math.floor(p.z / (hot ? 42 : 30)) + (q.far || 0), 0, hot ? 3 : 2), P.fog, P.dim * (hot ? 0.42 : 0.75)), ...box); c.restore(); return { X, Y, s, z: p.z };
}
// 風の 筋: 空を 流れる 川。筋の まん中の 少し 下を、うすい 絹の 帯が おくから 手前へ 曲がりながら 流れて 来る（近いほど 広く 明るい。帯の 上に 来れば 乗れる）
//   on … 乗って いる・swirl … かべの 中（おくは 渦の むきへ 大きく 曲がる）。海の 上では 空から 下りて 来る
const HUE = ['#bff0ff', '#f2fdff', '#8fdcf6', '#ffe6b0'], RZ = []; for (let z = 88; z >= -5; z -= z > 40 ? 6 : z > 12 ? 3.5 : 1.5) RZ.push(z);
export function drawWind(c, C, P, w, D, t, on, swirl = 0) {
  const th = swirl ? w.d0 * 0.7 + D * 0.009 : 1.1, B = swirl ? 34 : 20;
  const at = (z, v) => { const e = cl(D + z, w.d0 + 0.01, w.d1 - 0.01), m = windAt(w, e), q = B * cl((z - 12) / 76) ** 1.8, tl = 0.5 * Math.sin((D + z) * 0.05 + w.d0), x = m[0] + Math.cos(th) * q + v * w.r * 1.15 + 0.22 * Math.sin((D + z) * 0.16 - t * 0.0016 + v) + 0.3 * cl((22 - z) / 18) * Math.sin(z * 0.46 + t * 0.0042 + v * 1.3), y = m[1] + Math.sin(th) * q * 0.8 - 0.95 + 0.42 * v * v + v * tl * 0.6 + 0.1 * Math.sin((D + z) * 0.22 + v * 2 - t * 0.002), s = C.f / (C.near + z); return [C.hx + (x - C.x) * s, C.hy - (y - C.y) * s, s]; };
  const amp = (z) => cl((86 - z) / 50) * cl((z + 5) / 15) * cl((D + z - w.d0) / 16) * cl((w.d1 - D - z) / 16), zs = RZ.filter((z) => D + z > w.d0 && D + z < w.d1); if (zs.length < 4) return;
  const smooth = (l) => { for (let j = 1; j < l.length - 1; j++) c.quadraticCurveTo(l[j][0], l[j][1], (l[j][0] + l[j + 1][0]) / 2, (l[j][1] + l[j + 1][1]) / 2); c.lineTo(...l.at(-1).slice(0, 2)); }, band = (L, R) => { c.beginPath(); c.moveTo(L[0][0], L[0][1]); smooth(L); R.reverse(); c.lineTo(R[0][0], R[0][1]); smooth(R); c.closePath(); c.fill(); };
  c.save(); c.globalCompositeOperation = 'lighter';
  // 川の 面: おくから 手前へ 明るく、いちばん 手前で 消える
  { const a = at(zs[0], 0), b = at(zs.at(-1), 0), st = []; for (let k = 0; k < zs.length; k++) { const q = at(zs[k], 0), u = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1); if (u >= (st.at(-1)?.[0] ?? 0) && u <= 1) st.push([u, `rgba(150,222,250,${(amp(zs[k]) * (on ? 0.16 : 0.11)).toFixed(3)})`]); } st.push([1, 'rgba(150,222,250,0)']); if (st.length > 2) for (const k of [1, 0.82, 0.62, 0.4]) { c.fillStyle = lin(c, a[0], a[1], b[0], b[1], ...st); band(zs.map((z) => at(z, -k)), zs.map((z) => at(z, k))); } }
  // 流れる 糸: ふちほど はっきり
  const N = 42, span = 112; for (let i = 0; i < N; i++) {
    const run = D * 0.5 + t * 0.017 * (0.8 + 0.4 * rnd(i, 111)) + rnd(i, 112) * span, z0 = span - (run % span) - 22, k = i + Math.floor(run / span) * 31, L = 16 + 20 * rnd(k, 113), edge = i % 3 === 0, v = edge ? (i % 2 ? 1 : -1) * (0.9 + 0.12 * rnd(k, 115)) : (rnd(k, 115) * 2 - 1) * 0.82, wide = (edge ? 0.05 : 0.02) + 0.05 * rnd(k, 114), A = [], Z = []; let sum = 0;
    for (let j = 0; j <= 14; j++) { const z = z0 + L * (1 - j / 14), m = amp(z), sc = (C.f / (C.near + z)) / C.U; /* 手前ほど 太く なりすぎない ように */ if (z < -5 || z > 88 || m <= 0) continue; const h = (wide * Math.sin(Math.PI * cl(j / 14, 0.01, 0.99)) * Math.min(1, m * 2) * Math.min(1, 1.15 / sc)) / w.r, vv = v + 0.1 * Math.sin(z * 0.12 + k); A.push(at(z, vv - h)); Z.push(at(z, vv + h)); sum += m; }
    if (A.length < 4) continue; c.fillStyle = HUE[k % 9 === 0 ? 3 : k % 3]; c.globalAlpha = cl((sum / A.length) * (on ? 1.1 : 0.8)); band(A, Z);
  }
  c.restore();
}
// 風で 流れる 細い 線と 木の葉。n … 数・front … 鳥より 手前
export function drawStreaks(c, C, P, D, t, n, front, col = '#ffffff') {
  const span = 80, p = (x, y, z) => { const s = C.f / Math.max(0.6, C.near + z); return [C.hx + (x - C.x) * s, C.hy - (y - C.y) * s, s]; }; c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const run = D * 1.6 + rnd(i, 61) * span, z = span - (run % span) - 6, cyc = Math.floor(run / span); if (front ? z > 0.5 : z <= 0.5) continue; const a = rnd(i + cyc * 13, 62) * TAU, r = 3.2 + rnd(i + cyc * 7, 63) * 9, x = Math.cos(a) * r * 1.2, y = Math.sin(a) * r * 0.75, [X, Y, s] = p(x, y, z); if (X < -80 || X > C.w + 80 || Y < -80 || Y > C.h + 80) continue; const al = cl((span - z) / 30) * cl((z + 6) / 4);
    if (i % 5 === 0) { const q = s * 0.12; c.globalAlpha = al * 0.9; c.save(); c.translate(X, Y); c.rotate(t / 170 + i * 2); c.scale(1, 0.35 + 0.6 * Math.abs(Math.sin(t / 130 + i))); c.fillStyle = mixC(['#5f7a4a', '#8a6b3c', '#7b4a3a'][i % 3], P.fog, cl(cl(z / 80) * 0.7 + P.dim * 0.5)); c.beginPath(); c.moveTo(-q, 0); c.quadraticCurveTo(0, -q * 0.8, q, 0); c.quadraticCurveTo(0, q * 0.8, -q, 0); c.fill(); c.restore(); } else { const a2 = a + 0.2, [X2, Y2] = p(Math.cos(a2) * r * 1.2, Math.sin(a2) * r * 0.75, z + 3.4 + r * 0.12), [X1, Y1] = p(Math.cos(a + 0.13) * r * 1.23, Math.sin(a + 0.13) * r * 0.78, z + 1.4 + r * 0.05); c.globalAlpha = al * 0.32; c.strokeStyle = col; c.lineWidth = cl(s * 0.014, 0.5, 2.4); c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X1, Y1, X2, Y2); c.stroke(); }
  }
  c.restore();
}

// 船の 列（背景だけ。当たらない）: うずに 乗って ゆっくり 流れる。古い 船ほど 内側、新しい 船ほど 外側。34マスより 手前には 来ない・うすい まま。al … こさ
export function drawFleet(c, C, P, D, t, n, al = 1) {
  const span = 125, l = []; for (let i = 0; i < n; i++) { const k = rnd(i, 101) < 0.5 ? 'old' : 'tall', run = D * 0.3 + rnd(i, 102) * span, z = 34 + span - (run % span), cyc = Math.floor(run / span), r = k === 'old' ? 8 + 5 * rnd(i, 103) : 16 + 11 * rnd(i, 103), a = rnd(i + cyc * 37, 104) * TAU - t * 0.00016 * (20 / r) - D * 0.0016; l.push({ k, h: rnd(i, 105), s: 0.62 + 0.4 * rnd(i, 106), far: 1, al: 0.8 * al * cl((z - 34) / 22), p: { x: C.x + Math.cos(a) * r * 1.15, y: C.y + Math.sin(a) * r * 0.85, z, a: -Math.cos(a) * 0.32 + 0.1 * Math.sin(t / 900 + i) } }); }
  l.sort((a, b) => b.p.z - a.p.z); for (const q of l) if (q.p.z < 150) drawThing(c, C, P, q, D, t);
}
// 船の かげを 飛ぶ 人。u … 出来事からの 秒: 0 大きな 船が 右から → 1.2 人が 見える → 1.5 こちらを 向く → 2.75 別の 船が 間を 通る → もう いない
let MAN = null;
export function warmGhost() { if (MAN) return true; MAN = [0, 1].map((k) => { const m = harukaSky(k), a = mk(m.w, m.h); a.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(m.rgba.buffer, m.rgba.byteOffset, m.w * m.h * 4), m.w, m.h), 0, 0); return a; }); return true; }
export function drawGhost(c, C, P, u, t) {
  if (u < 0 || u > 5.4 || !MAN) return; const UC = 2.75, tall = cl(C.h / C.w - 0.6), wide = mix(1.7, 1, tall), up = mix(0.55, 1, tall), man = (v) => [C.x + mix(4.7, 2.3, cl((v - 0.8) / 2)) * wide, C.y + 2.3 * up + 0.4 * Math.sin(v * 2.6), 11], gone = u > UC, [x, y, z] = man(u); // 目の 前の 空の 決まった 所（鳥が どこに いても 全身が 見える）
  drawThing(c, C, P, { k: 'tall', h: 0.1, p: { x: C.x + mix(15, -13, u / 5.2) * wide, y: C.y + (3.8 + 0.3 * Math.sin(t / 900)) * up, z: 23, a: 0.07 * Math.sin(t / 800) } }, 0, t);
  if (!gone) { const s = C.f / (C.near + z), X = C.hx + (x - C.x) * s, Y = C.hy - (y - C.y) * s, h = 5.4 * s, look = u > 1.5 ? 1 : 0, A = MAN[look], w = (h * A.width) / A.height; c.save(); c.globalAlpha = cl((u - 0.8) / 0.35); c.translate(X, Y); c.rotate(0.12 * Math.sin(u * 3.1) - 0.1); c.scale(1, 0.96 + 0.05 * Math.sin(u * 9)); c.drawImage(tinted(A, look, P), -w / 2, -h * 0.55, w, h); c.restore(); }
  // 間を 通る 船: 人が いる 所と 画面で ちょうど 重なるように（手前なので 目からの きょりの ぶん ちぢめる）
  const [mx, my] = man(UC), q = 15.5 / 20, bx = C.x + (mx - C.x) * q - (u - UC) * 13 * wide; if (bx > -26 && bx < 30) drawThing(c, C, P, { k: 'old', h: 0.1, s: 2, p: { x: bx, y: C.y + (my - C.y) * q + 0.1, z: 6.5, a: 0.1 + 0.06 * Math.sin(t / 700) } }, 0, t);
}
let tk = '', tc = []; // 空の 色に なじませた 人（まわりの 布と おなじ 暗さ）
function tinted(A, i, P) { const key = P.fog + P.dim.toFixed(2); if (key !== tk) { tk = key; tc = []; } if (tc[i]) return tc[i]; const q = mk(A.width, A.height), x = q.getContext('2d'); x.drawImage(A, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(14,20,48,${P.dim * 0.6})`; x.fillRect(0, 0, q.width, q.height); x.fillStyle = hexA(P.fog, 0.16); x.fillRect(0, 0, q.width, q.height); return (tc[i] = q); }
