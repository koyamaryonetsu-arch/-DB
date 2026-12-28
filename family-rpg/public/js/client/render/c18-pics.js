// 第6部 第1章 第1幕（第173回 物語の 係）: 画面 いっぱいの 絵（台本の ['pic18', 絵, { … }]。出し入れは client/ui/pic18.js）※ ネタバレ注意
//   nest 空の 巣 / chart 地図の しみ / seam 返しぬい（{ tone, hand }）/ case 針の ケース / wall 嵐の かべ（{ x かべの はし, dragon, bird, ship }）/ maw うずの 口（{ open, eye }）
//   birds 頂の 鳥（土地の 係 render/c18-birds.js）/ face 目だけの 顔（{ sprite }）/ title 題 / white・dark
//   どの 絵も、かならず どこかが ゆっくり 動く（長い 間に、止まって 見えない ように）。make(W, H, o) → (g, 秒, o) => 1コマ
//   大きな 絵が 人の 係から 届いたら、PICS18 の 名前を 差しかえる
import { makeCanvas } from './pixel.js';
import { hash2 } from '../../shared/rng.js';
import { paintBirds18 } from './c18-birds.js';
import { paintMount } from './vehicle-fine.js';

const TAU = Math.PI * 2, R = (i, s = 0) => hash2(i, s, 181), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ez = (v) => { const u = cl(v); return u * u * (3 - 2 * u); };
const line = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.stroke(); };
const poly = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const rad = (g, x, y, r0, r1, ...s) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
// まわりを 暗く・火の ゆらぎ
const edge = (g, W, H, a = 0.5) => { g.fillStyle = rad(g, W / 2, H / 2, Math.min(W, H) * 0.34, Math.hypot(W, H) * 0.56, [0, 'rgba(8,8,14,0)'], [1, `rgba(8,8,14,${a})`]); g.fillRect(0, 0, W, H); };
const fire = (g, W, H, t, a = 0.2) => { const k = a * (0.72 + 0.16 * Math.sin(t * 5.1) + 0.12 * Math.sin(t * 8.7 + 1)); g.globalCompositeOperation = 'soft-light'; g.fillStyle = rad(g, W * 0.12, H * 0.9, 0, Math.hypot(W, H) * 0.95, [0, `rgba(255,176,84,${k * 3})`], [1, 'rgba(40,24,40,0.3)']); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; };

// ───── 布と 返しぬい ─────
const TONES = { sail: ['#8d8878', '#a9a390', '#6f6a5c'], bed: ['#a08c6c', '#b8a484', '#7c6a50'], wing: ['#8c4038', '#b05a48', '#5a2826'] };
function weave(W, H, tone, u) { // 織り目の ある 厚い 布。まん中に、重ねて ぬった 合わせ目
  const [base, hi, lo] = TONES[tone] || TONES.sail, c = makeCanvas(W, H), g = c.getContext('2d'), y0 = H * 0.46, other = tone === 'wing' ? '#4c6078' : base;
  g.fillStyle = base; g.fillRect(0, 0, W, H); g.fillStyle = other; g.fillRect(0, y0, W, H - y0);
  const n = u * 0.055; for (let y = 0, j = 0; y < H; y += n, j++) for (let x = 0, i = 0; x < W; x += n * 2, i++) { const k = R(i * 7 + j * 131, 3); g.globalAlpha = 0.1 + k * 0.2; g.fillStyle = (i + j) & 1 ? hi : lo; g.fillRect(x + (j & 1 ? n : 0), y, n * 1.7, n * 0.8); } g.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const x = R(i, 11) * W, y = R(i, 12) * H, r = u * (0.5 + R(i, 13)); g.fillStyle = rad(g, x, y, 0, r, [0, 'rgba(60,52,44,0.16)'], [1, 'rgba(60,52,44,0)']); g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.fillStyle = lin(g, 0, y0 - u * 0.1, 0, y0 + u * 0.34, [0, 'rgba(255,248,226,0.22)'], [0.3, 'rgba(255,248,226,0.05)'], [0.34, 'rgba(20,16,20,0.42)'], [1, 'rgba(20,16,20,0)']); g.fillRect(0, y0 - u * 0.1, W, u * 0.44);
  if (tone === 'sail') { const P = [[0, H]]; for (let i = 0; i <= 30; i++) P.push([W * i / 30, H * 0.86 + (R(i, 20) - 0.5) * u * 0.34]); P.push([W, H]); poly(g, P, '#241f24'); for (let i = 0; i < 46; i++) { const x = W * i / 46, y = H * 0.86; line(g, [[x, y - u * 0.05], [x + (R(i, 21) - 0.5) * u * 0.3, y + u * (0.1 + R(i, 22) * 0.4)]], u * 0.012, hi); } }
  return c;
}
// 一針: 進んで、少し もどる。だから 糸が 半分ずつ 重なる
function stitches(g, W, H, u, tone) {
  const y = H * 0.415, st = u * 0.3, thr = tone === 'wing' ? '#e8dcc0' : '#efe4c8';
  for (let i = -1, x = -st; x < W + st; x += st, i++) {
    const d = (R(i, 30) - 0.5) * u * 0.018, a = [x, y + d + u * 0.014], b = [x + st * 1.26, y + d - u * 0.026]; line(g, [[a[0], a[1] + u * 0.03], [b[0], b[1] + u * 0.03]], u * 0.05, 'rgba(24,18,18,0.45)'); line(g, [a, b], u * 0.05, '#a99b7c'); line(g, [[a[0], a[1] - u * 0.006], [b[0], b[1] - u * 0.006]], u * 0.032, thr);
    for (let k = 1; k < 6; k++) { const q = k / 6, px = mix(a[0], b[0], q), py = mix(a[1], b[1], q); line(g, [[px - u * 0.012, py + u * 0.015], [px + u * 0.012, py - u * 0.02]], u * 0.006, 'rgba(120,100,70,0.7)'); } oval(g, a[0], a[1], u * 0.022, u * 0.018, 'rgba(30,22,20,0.75)');
  }
}
// 日に 焼けた 太い 親指（先が (x, y)）
function thumb(g, x, y, u, press) {
  g.save(); g.translate(x, y); g.rotate(-0.5); const s = u * (1 - press * 0.012);
  g.fillStyle = 'rgba(16,10,12,0.34)'; g.beginPath(); g.ellipse(s * 0.3, s * 0.18, s * 0.66, s * 0.3, 0.1, 0, TAU); g.fill();
  const sk = lin(g, 0, -s * 0.36, 0, s * 0.36, [0, '#d49a70'], [0.36, '#b87a52'], [0.8, '#8a5238'], [1, '#5c3226']); g.fillStyle = sk; g.beginPath(); g.moveTo(-s * 0.06, s * 0.02); g.bezierCurveTo(-s * 0.08, -s * 0.22, s * 0.16, -s * 0.32, s * 0.44, -s * 0.27); g.bezierCurveTo(s * 0.8, -s * 0.2, s, -s * 0.36, s * 1.5, -s * 0.5); g.lineTo(s * 3.6, -s * 0.9); g.lineTo(s * 3.8, s * 1.5); g.lineTo(s * 1.5, s * 0.62); g.bezierCurveTo(s * 1, s * 0.4, s * 0.8, s * 0.34, s * 0.46, s * 0.3); g.bezierCurveTo(s * 0.14, s * 0.27, -s * 0.05, s * 0.2, -s * 0.06, s * 0.02); g.fill();
  g.fillStyle = lin(g, 0, -s * 0.24, 0, s * 0.02, [0, '#f0d0b0'], [1, '#c89470']); g.beginPath(); g.ellipse(s * 0.24, -s * 0.12, s * 0.2, s * 0.11, -0.06, 0, TAU); g.fill(); g.strokeStyle = 'rgba(92,50,38,0.7)'; g.lineWidth = s * 0.014; g.stroke();
  for (const [a, b, c] of [[0.6, -0.2, 0.2], [0.66, -0.18, 0.22], [0.73, -0.19, 0.19], [1.32, -0.36, 0.3], [1.4, -0.36, 0.34]]) { g.beginPath(); g.moveTo(s * a, s * b); g.quadraticCurveTo(s * (a + 0.07), s * (b + c) / 2, s * a, s * c); g.strokeStyle = 'rgba(92,50,38,0.42)'; g.lineWidth = s * 0.016; g.stroke(); }
  line(g, [[s * 0.4, s * 0.1], [s * 0.56, s * 0.04]], s * 0.016, 'rgba(240,208,180,0.6)'); g.restore();
}
// 手の 道: 右から 左へ なでる → 止まる → 少し もどる → もう一度 / knot … 結び目を 押さえたまま
const HAND = { trace: [[0, 0.86], [1, 0.84], [5, 0.44], [6.4, 0.44], [7.4, 0.56], [8, 0.56], [10, 0.42], [99, 0.42]], knot: [[0, 0.42], [1.6, 0.36], [99, 0.355]], needle: [[0, 0.7], [99, 0.7]] };
const seam = (W, H, o) => {
  const u = Math.min(W, H) * 0.44, c = weave(Math.ceil(W * 1.06), H, o.tone, u);
  return (g, t, q, tk) => {
    const dx = -W * 0.03 + Math.sin(t * 0.3) * W * 0.012; g.save(); g.translate(dx, 0); g.drawImage(c, 0, 0); stitches(g, W * 1.06, H, u, q.tone); if (q.hand === 'knot') { oval(g, W * 0.36, H * 0.43, u * 0.07, u * 0.06, '#7c7054'); oval(g, W * 0.355, H * 0.424, u * 0.05, u * 0.042, '#efe4c8'); } g.restore();
    const L = HAND[q.hand]; if (L) { const i = L.findIndex(([s]) => s > tk), [a, x0] = L[Math.max(0, i - 1)], [b, x1] = L[Math.max(0, i)], x = mix(x0, x1, ez((tk - a) / Math.max(0.01, b - a))); if (q.hand === 'needle') { const k = (Math.sin(t * 1.5) + 1) / 2; line(g, [[W * 0.42 + k * u * 0.3, H * 0.415], [W * 0.68 + k * u * 0.3, H * 0.33]], u * 0.02, '#d8dce0'); } thumb(g, W * x + Math.sin(t * 1.1) * u * 0.006, H * 0.47 + Math.sin(t * 1.7) * u * 0.004, u, q.hand === 'knot' ? 1 : 0); }
    if (q.sand) for (let i = 0; i < 70; i++) { const a = R(i, 110) * TAU, r = Math.sqrt(R(i, 111)) * u * 0.34; oval(g, W * 0.4 + Math.cos(a) * r * 1.5 + dx, H * 0.6 + Math.sin(a) * r * 0.5, u * (0.008 + R(i, 112) * 0.01), u * 0.008, i % 3 ? '#f2ead6' : '#d8c8a4'); } // かわいた 砂
    fire(g, W, H, t, 0.24); edge(g, W, H, 0.62);
  };
};

// ───── 針の ケース ─────
const caseP = (W, H) => {
  const u = Math.min(W, H) * 0.5, cx = W / 2, cy = H * 0.43, L = Math.min(W * 0.44, u * 1.5), h = u * 0.27, c = makeCanvas(W, H), g = c.getContext('2d'); g.fillStyle = '#2c2a30'; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) line(g, [[R(i, 40) * W, R(i, 41) * H], [R(i, 40) * W + u * 0.5, R(i, 41) * H - u * 0.06]], 1, 'rgba(120,124,132,0.08)');
  const box = (x0, y0, x1, y1, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, r); g.fill(); };
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(cx, cy + h * 1.6, L * 1.06, h * 0.6, 0, 0, TAU); g.fill(); box(cx - L, cy - h, cx + L, cy + h * 1.2, h * 0.8, lin(g, 0, cy - h, 0, cy + h * 1.2, [0, '#a87850'], [0.5, '#7c5238'], [1, '#4c3026']));
  for (let i = 0; i < 22; i++) { const y = cy - h * 0.86 + i * h * 0.095; line(g, [[cx - L * 0.92, y], [cx, y + (R(i, 43) - 0.5) * h * 0.09], [cx + L * 0.92, y]], u * 0.004, i & 1 ? 'rgba(50,28,20,0.35)' : 'rgba(220,176,130,0.22)'); }
  box(cx - L * 0.9, cy - h * 0.62, cx + L * 0.9, cy + h * 0.78, h * 0.5, lin(g, 0, cy - h * 0.6, 0, cy + h * 0.78, [0, '#241a1c'], [0.24, '#4a4440'], [1, '#5c544c']));
  for (let i = 0; i < 3; i++) { const y = cy - h * 0.28 + i * h * 0.38, a = cx - L * 0.8 + i * L * 0.04, b = cx + L * (0.78 - i * 0.07), w = u * (0.03 - i * 0.004); line(g, [[a, y + w * 1.5], [b, y + w * 1.4]], w, 'rgba(0,0,0,0.4)'); poly(g, [[a, y - w * 0.5], [a + L * 0.08, y - w], [b - L * 0.2, y - w * 0.5], [b, y], [b - L * 0.2, y + w * 0.5], [a + L * 0.08, y + w], [a, y + w * 0.5]], lin(g, 0, y - w, 0, y + w, [0, '#f4f6f8'], [0.5, '#a8b0b8'], [1, '#606870'])); oval(g, a + L * 0.05, y, L * 0.026, w * 0.36, '#2a2224'); }
  return (x, t) => { x.drawImage(c, 0, 0); for (let i = 0; i < 3; i++) { const p = ((t * 0.16 + i * 0.12) % 1), px = cx - L * 0.8 + p * L * 1.5, y = cy - h * 0.28 + i * h * 0.38; x.fillStyle = rad(x, px, y, 0, u * 0.09, [0, `rgba(255,255,255,${0.75 * Math.sin(p * Math.PI)})`], [1, 'rgba(255,255,255,0)']); x.fillRect(px - u * 0.09, y - u * 0.03, u * 0.18, u * 0.05); } edge(x, W, H, 0.55); };
};

// ───── 空の 巣 ─────
const feather = (g, x, y, s, a, c1 = '#e8e4da', c2 = '#b4aca0') => { g.save(); g.translate(x, y); g.rotate(a); poly(g, [[0, 0], [s * 0.1, -s * 0.24], [s * 0.13, -s * 0.6], [0, -s], [-s * 0.13, -s * 0.62], [-s * 0.1, -s * 0.24]], c1); poly(g, [[0, 0], [s * 0.1, -s * 0.24], [s * 0.13, -s * 0.6], [0, -s]], c2); line(g, [[0, s * 0.16], [0, -s * 0.92]], s * 0.016, '#7c7468'); for (let i = 0; i < 9; i++) for (const d of [-1, 1]) line(g, [[0, -s * (0.2 + i * 0.075)], [d * s * 0.1, -s * (0.27 + i * 0.075)]], s * 0.006, 'rgba(120,110,100,0.5)'); g.restore(); };
const nest = (W, H) => {
  const u = Math.min(W, H) * 0.42, c = makeCanvas(W, H), g = c.getContext('2d'), cx = W / 2, cy = H * 0.44; g.fillStyle = lin(g, 0, 0, W, H, [0, '#a8a494'], [1, '#5c6058']); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) line(g, [[W * (i / 6), 0], [W * (i / 6) - u * 0.3, H]], u * 0.01, 'rgba(50,56,54,0.35)'); for (let i = 0; i < 10; i++) oval(g, R(i, 50) * W, R(i, 51) * H, u * 0.03, u * 0.03, 'rgba(60,64,60,0.5)');
  oval(g, cx, cy + u * 0.12, u * 1.24, u * 0.9, 'rgba(24,28,24,0.4)'); for (let i = 0; i < 90; i++) { const a = R(i, 52) * TAU, r = u * (0.96 + R(i, 53) * 0.18); oval(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.76, u * 0.1, u * 0.07, ['#5c7a50', '#6c8c5c', '#4c6844'][i % 3]); }
  oval(g, cx, cy, u * 0.94, u * 0.7, '#3a2e24'); for (let i = 0; i < 260; i++) { const a = R(i, 54) * TAU, r = u * (0.62 + R(i, 55) * 0.4), b = a + 0.3 + R(i, 56) * 0.5, q = r + (R(i, 57) - 0.5) * u * 0.2; line(g, [[cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.75], [cx + Math.cos((a + b) / 2) * (r + q) * 0.52, cy + Math.sin((a + b) / 2) * (r + q) * 0.39], [cx + Math.cos(b) * q, cy + Math.sin(b) * q * 0.75]], u * (0.012 + R(i, 58) * 0.014), ['#8c7050', '#a88a64', '#6c543c', '#c0a47c'][i % 4]); }
  oval(g, cx, cy + u * 0.04, u * 0.54, u * 0.38, '#2c241e'); for (let i = 0; i < 60; i++) { const a = R(i, 60) * TAU, r = u * 0.5 * Math.sqrt(R(i, 61)); oval(g, cx + Math.cos(a) * r, cy + u * 0.05 + Math.sin(a) * r * 0.68, u * 0.07, u * 0.045, ['#6c8460', '#7c946c', '#58704c'][i % 3]); }
  return (x, t) => { x.drawImage(c, 0, 0); feather(x, cx + u * 0.12, cy + u * 0.2, u * 0.5, -0.7 + Math.sin(t * 1.3) * 0.07 + Math.sin(t * 2.9) * 0.02); edge(x, W, H, 0.4); };
};

// ───── 地図の しみ ─────
const chart = (W, H) => {
  const u = Math.min(W, H), c = makeCanvas(Math.ceil(W * 1.08), H), g = c.getContext('2d'), w = W * 1.08, ed = w * 0.86; g.fillStyle = '#5a4636'; g.fillRect(0, 0, w, H); for (let i = 0; i < 24; i++) line(g, [[0, H * i / 24], [w, H * i / 24 + (R(i, 70) - 0.5) * 8]], 1.5, 'rgba(30,20,16,0.3)');
  poly(g, [[-5, -5], [ed, -5], [ed - u * 0.01, H * 0.3], [ed + u * 0.012, H * 0.62], [ed - 3, H + 5], [-5, H + 5]], '#e2d6b8'); for (let i = 1; i < 6; i++) { line(g, [[w * i * 0.17, 0], [w * i * 0.17, H]], 1, 'rgba(120,96,64,0.28)'); line(g, [[0, H * i / 6], [ed, H * i / 6]], 1, 'rgba(120,96,64,0.28)'); }
  const land = []; for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU; land.push([w * 0.2 + Math.cos(a) * u * (0.3 + 0.07 * Math.sin(a * 5) + 0.04 * Math.sin(a * 11)), H * 0.46 + Math.sin(a) * u * (0.27 + 0.05 * Math.sin(a * 4 + 1))]); } poly(g, land, '#cdb98c'); line(g, land, u * 0.006, '#7c5c3c'); for (let i = 0; i < 12; i++) { const x = w * 0.2 + (R(i, 71) - 0.5) * u * 0.34, y = H * 0.46 + (R(i, 72) - 0.5) * u * 0.3; line(g, [[x - u * 0.016, y], [x, y - u * 0.028], [x + u * 0.016, y]], u * 0.004, '#8c6c48'); }
  const sx = ed + u * 0.1, sy = H * 0.4; g.save(); g.beginPath(); g.rect(0, 0, ed, H); g.clip();
  g.fillStyle = rad(g, sx, sy, u * 0.05, u * 0.42, [0, 'rgba(74,80,90,0.94)'], [0.7, 'rgba(98,104,112,0.8)'], [0.93, 'rgba(116,120,124,0.6)'], [1, 'rgba(120,124,128,0)']); g.fillRect(0, 0, w, H); for (let i = 1; i < 4; i++) { g.strokeStyle = 'rgba(48,44,52,0.75)'; g.lineWidth = u * 0.004; g.setLineDash([u * 0.016, u * 0.01]); g.beginPath(); g.arc(sx, sy, u * (0.13 + i * 0.09), 0, TAU); g.stroke(); } g.setLineDash([]); g.restore();
  return (x, t) => { const p = ez(t / 9); x.drawImage(c, -W * 0.08 * p, 0); fire(x, W, H, t, 0.1); edge(x, W, H, 0.36); };
};

// ───── 嵐の かべ（東の 海）─────
let mounts = null;
const pic = (l) => { if (!l) return null; const c = makeCanvas(l.w, l.h); c.getContext('2d').putImageData(new ImageData(l.rgba, l.w, l.h), 0, 0); return { c, x: l.x, y: l.y }; };
function mount(id, f) { mounts ||= new Map(); const k = id + f; if (!mounts.has(k)) { let v = null; try { const o = paintMount({ id, view: 'side', f }); v = [pic(o.lo), pic(o.hi)].filter(Boolean); } catch { v = []; } mounts.set(k, v); } return mounts.get(k); }
const FLAP = [0, 2, 4, 2], beastAt = (g, id, x, y, s, t, o = {}) => { // o.glide … 羽ばたかない・o.flip 右むき
  const l = mount(id, o.glide ? 2 : FLAP[Math.floor(t * 2.6) % 4]); if (!l?.length) return; g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(o.flip ? -s : s, s); g.imageSmoothingEnabled = true; const x0 = Math.min(...l.map((q) => q.x)), y0 = Math.min(...l.map((q) => q.y)), x1 = Math.max(...l.map((q) => q.x + q.c.width)), y1 = Math.max(...l.map((q) => q.y + q.c.height)); for (const q of l) g.drawImage(q.c, q.x - (x0 + x1) / 2, q.y - (y0 + y1) / 2); g.restore(); };
const THING = { ship: (g, s) => { poly(g, [[-s, 0], [s * 1.1, -s * 0.1], [s * 0.7, s * 0.42], [-s * 0.72, s * 0.42]], '#4c4644'); line(g, [[0, 0], [s * 0.05, -s * 1.1]], s * 0.07, '#5c5450'); poly(g, [[s * 0.06, -s], [s * 0.7, -s * 0.2], [s * 0.06, -s * 0.16]], '#8c867a'); }, roof: (g, s) => { poly(g, [[-s, s * 0.3], [-s * 0.5, -s * 0.4], [s * 0.7, -s * 0.4], [s, s * 0.3]], '#6a5450'); line(g, [[-s * 0.7, 0], [s * 0.86, 0]], s * 0.05, '#483a3a'); }, umb: (g, s) => { g.fillStyle = '#5a6c7c'; g.beginPath(); g.arc(0, 0, s * 0.6, Math.PI, 0); g.fill(); line(g, [[0, 0], [0, s * 0.7]], s * 0.05, '#3c4048'); }, kite: (g, s) => { poly(g, [[0, -s * 0.7], [s * 0.4, 0], [0, s * 0.7], [-s * 0.4, 0]], '#9c4438'); line(g, [[0, s * 0.7], [s * 0.2, s * 1.2], [-s * 0.1, s * 1.7]], s * 0.04, '#7c7468'); }, leaf: (g, s) => oval(g, 0, 0, s * 0.3, s * 0.1, '#6c6850', 0.4), door: (g, s) => { g.fillStyle = '#7c5848'; g.fillRect(-s * 0.3, -s * 0.6, s * 0.6, s * 1.2); oval(g, s * 0.18, 0, s * 0.05, s * 0.05, '#c8b080'); } };
const KIND = ['leaf', 'ship', 'umb', 'leaf', 'roof', 'kite', 'door', 'leaf', 'ship', 'leaf'];
function boat(g, x, y, s, flip) { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); poly(g, [[-20, -3], [22, -5], [14, 7], [-15, 7]], '#6c4c38'); line(g, [[-20, -3], [22, -5]], 2, '#b08c64'); line(g, [[0, -4], [0, -36]], 2, '#5c4434'); poly(g, [[2, -35], [20, -10], [2, -8]], '#e4dcc8'); poly(g, [[-2, -32], [-13, -9], [-2, -8]], '#cfc6b0'); g.restore(); }
const wall = (W, H) => {
  const u = Math.min(W, H), hz = H * 0.7, folds = Array.from({ length: 26 }, (_, i) => ({ k: i / 26, w: 0.03 + R(i, 80) * 0.05, p: R(i, 81) * 6, a: 0.1 + R(i, 82) * 0.2, d: R(i, 83) < 0.5 }));
  const sky = makeCanvas(W, H), s = sky.getContext('2d'); s.fillStyle = lin(s, 0, 0, 0, hz, [0, '#7c848c'], [0.7, '#a8aeb0'], [1, '#c4c6c0']); s.fillRect(0, 0, W, hz); for (let i = 0; i < 40; i++) { const y = R(i, 84) * hz, x = R(i, 85) * W, r = u * (0.12 + R(i, 86) * 0.3); s.fillStyle = rad(s, 0, 0, 0, 1, [0, 'rgba(104,112,120,0.3)'], [1, 'rgba(104,112,120,0)']); s.save(); s.translate(x, y); s.scale(r * 1.9, r * 0.3); s.fillRect(-1, -1, 2, 2); s.restore(); }
  s.fillStyle = lin(s, 0, hz, 0, H, [0, '#7c8c92'], [0.2, '#5c7078'], [1, '#2c3c48']); s.fillRect(0, hz, W, H - hz);
  return (g, t, o) => {
    g.drawImage(sky, 0, 0); for (let i = 0; i < 30; i++) { const y = hz + (H - hz) * (i / 30) ** 1.6, x = (R(i, 87) * W + t * u * 0.03 * (1 + i / 10)) % W; line(g, [[x, y], [x + u * (0.03 + i * 0.004), y]], 1 + i * 0.06, 'rgba(210,222,224,0.28)'); }
    const X = W * o.x; if (X < W) { // かべ: 下から 上まで つづく 布。すじは 上へ 流れる。はしは 見えない
      g.save(); g.beginPath(); g.moveTo(W + 5, -5); for (let i = 0; i <= 24; i++) { const v = i / 24; g.lineTo(X + Math.sin(v * 5 + t * 0.5) * u * 0.03 + Math.sin(v * 13 - t * 0.9) * u * 0.012 + (v - 0.5) ** 2 * u * 0.12, -5 + v * (H + 10)); } g.lineTo(W + 5, H + 5); g.closePath(); for (let i = 5; i > 0; i--) { g.strokeStyle = 'rgba(70,76,86,0.09)'; g.lineWidth = u * 0.03 * i; g.stroke(); } g.fillStyle = lin(g, X, 0, X + u * 1.1, 0, [0, '#9ca2a4'], [0.14, '#868c92'], [0.6, '#666c76'], [1, '#4a505c']); g.fill(); g.clip();
      for (const f of folds) { const q = X + f.k * u * 1.2; if (q > W + u * 0.1) continue; g.beginPath(); for (let i = 0; i <= 16; i++) { const v = i / 16, y = H * (1.05 - v * 1.1), z = q + Math.sin(v * 6 + f.p - t * 0.7) * u * 0.05; g.lineTo(z, y); } g.lineWidth = f.w * u; g.strokeStyle = f.d ? `rgba(52,58,68,${f.a})` : `rgba(206,210,208,${f.a})`; g.stroke(); }
      for (let i = 0; i < 24; i++) { const sp = 0.05 + R(i, 90) * 0.06, v = (R(i, 91) + t * sp) % 1, q = X + (0.08 + R(i, 92) * 0.9) * u + Math.sin(v * 7 + i) * u * 0.04, z = u * (0.02 + R(i, 93) * 0.035); g.save(); g.globalAlpha = 0.3 + R(i, 94) * 0.45; g.translate(q, H * (1.1 - v * 1.2)); g.rotate(t * (R(i, 95) - 0.5) * 1.4 + i); THING[KIND[i % KIND.length]](g, z); g.restore(); } g.restore();
    }
    if (o.ship !== undefined) { const y = hz + (H - hz) * 0.18 + Math.sin(t * 1.4) * u * 0.006; boat(g, W * o.ship, y, u * 0.0042, !!o.back); }
    if (o.blow) for (let i = 0; i < 9; i++) { const v = (t * 0.5 + i / 9) % 1, b = o.bird || [0.4, 0.4]; g.beginPath(); for (let k = 0; k < 14; k++) { const q = k / 13; g.lineTo(W * b[0] + (q - 0.4) * u * 0.8, H * b[1] + (i - 4) * u * 0.035 * (1 + q) - Math.sin(q * 3 + v * 2) * u * 0.07 * Math.sign(4.5 - i)); } g.strokeStyle = `rgba(248,250,246,${0.5 * Math.sin(v * Math.PI)})`; g.lineWidth = u * 0.006; g.stroke(); }
    if (o.dragon) beastAt(g, 'star_dragon', W * o.dragon[0], H * o.dragon[1] + Math.sin(t * 1.6) * u * 0.012, u / 470 * (o.dragon[2] || 1), t, { flip: !o.turn, tilt: o.tilt || 0 });
    if (o.bird) beastAt(g, 'sky_bird', W * o.bird[0], H * o.bird[1] + Math.sin(t * 1.1 + 2) * u * 0.014, u / 560 * (o.bird[2] || 1), t, { flip: !o.face, glide: true, tilt: o.blow ? -0.14 + Math.sin(t * 0.8) * 0.06 : 0 });
    if (o.cloth) { const [x, y] = o.cloth, z = u * 0.018; g.save(); g.translate(W * x, H * y); g.rotate(Math.sin(t * 3) * 0.4); poly(g, [[-z, -z * 0.6], [z * 1.1, -z * 0.5], [z * 0.8, z * 0.7], [-z * 0.8, z * 0.5]], '#c4bca4'); g.restore(); }
    if (o.dim) { g.fillStyle = `rgba(14,18,40,${o.dim})`; g.fillRect(0, 0, W, H); }
    if (o.white) { g.fillStyle = `rgba(236,240,240,${o.white})`; g.fillRect(0, 0, W, H); } edge(g, W, H, 0.26);
  };
};

// ───── うずの 口 ─────
const maw = (W, H) => (g, t, o) => {
  const u = Math.min(W, H), cx = W / 2, cy = H * 0.4, op = o.open || 0; g.fillStyle = lin(g, 0, 0, 0, H, [0, '#686e78'], [1, '#8c9092']); g.fillRect(0, 0, W, H);
  for (let r = 13; r > 0; r--) { const q = r / 13, rr = u * (0.13 + q * 0.8); g.strokeStyle = r & 1 ? `rgba(196,200,198,${0.1 + q * 0.12})` : `rgba(52,58,68,${0.34 - q * 0.16})`; g.lineWidth = u * 0.07; for (let a = 0; a < 3; a++) { g.beginPath(); for (let i = 0; i <= 16; i++) { const v = i / 16, th = a * TAU / 3 + v * 1.7 + t * (0.5 + (1 - q) * 0.8) + r * 0.4, z = rr * (1 - v * 0.24); g.lineTo(cx + Math.cos(th) * z * 1.3, cy + Math.sin(th) * z * 0.72); } g.stroke(); } }
  const a = u * (0.14 + op * 0.17), b = a * (0.42 + op * 0.36); g.fillStyle = rad(g, 0, 0, 0.55, 1.18, [0, '#0a0c12'], [0.7, 'rgba(14,16,24,0.94)'], [1, 'rgba(24,28,38,0)']); g.save(); g.translate(cx, cy); g.scale(a * 1.3, b); g.fillRect(-1.3, -1.3, 2.6, 2.6); g.restore();
  if (op > 0.2) for (let i = 0; i < 26; i++) { const up = i & 1, th = (i / 26) * Math.PI * 0.94 + 0.1, x = cx - Math.cos(th) * a * 1.14, y = cy + (up ? -1 : 1) * Math.sin(th) * b * 0.86, l = u * (0.05 + R(i, 100) * 0.07) * op, d = up ? 1 : -1; line(g, [[x, y - d * l * 0.3], [x + (R(i, 101) - 0.5) * l * 0.4, y + d * l]], u * 0.012, '#8c8474'); if (i % 3 === 0) line(g, [[x - l * 0.24, y + d * l * 0.4], [x + l * 0.24, y + d * l * 0.36]], u * 0.006, '#a89c84'); }
  if (o.eye) { const k = 0.7 + 0.3 * Math.sin(t * 0.9); oval(g, cx + u * 0.012, cy - b * 0.1, u * 0.007, u * 0.006, `rgba(196,232,214,${k})`); g.fillStyle = rad(g, cx + u * 0.012, cy - b * 0.1, 0, u * 0.05, [0, `rgba(140,214,190,${0.4 * k})`], [1, 'rgba(140,214,190,0)']); g.fillRect(cx - u * 0.05, cy - b * 0.1 - u * 0.06, u * 0.12, u * 0.12); }
  if (o.ship !== undefined) { const v = o.ship, x = mix(W * 1.05, cx, v), y = mix(H * 0.16, cy, v), s = u * 0.0046 * (1 - v * 0.62); if (v < 0.995) { g.save(); g.translate(x, y); g.rotate(-v * 0.5); boat(g, 0, 0, s, false); g.restore(); } }
  for (let i = 0; i < 14; i++) { const v = (t * 0.22 + R(i, 102)) % 1, th = R(i, 103) * TAU + v * 3, z = u * 0.9 * (1 - v); oval(g, cx + Math.cos(th) * z * 1.2, cy + Math.sin(th) * z * 0.7, u * 0.006 * (1.4 - v), u * 0.003, 'rgba(70,60,52,0.8)', th); } edge(g, W, H, 0.4);
};

// ───── 頂の 鳥: ゆっくり 横へ。光の すじと 雲の かげだけが 動く ─────
const birds = (W, H) => { const P = paintBirds18(Math.round(W * 1.12), H); return (g, t) => { const p = ez(t / 15), dx = -W * 0.12 * p; g.save(); g.translate(dx, 0); g.drawImage(P.base, 0, 0); P.tick?.(g, t); g.restore(); for (let i = 0; i < 3; i++) { const x = ((t * 0.012 + i / 3) % 1) * W * 1.6 - W * 0.3, a = 0.05 + 0.035 * Math.sin(t * 0.5 + i * 2); g.save(); g.globalCompositeOperation = 'soft-light'; poly(g, [[x, 0], [x + W * 0.16, 0], [x - W * 0.02, H], [x - W * 0.3, H]], `rgba(255,250,230,${a * 3})`); g.restore(); } }; };

// ───── 目だけの 顔（火の 明かり）─────
const face = (W, H, o, env) => (g, t, q) => { const c = env.npcSprite?.(q.sprite, 'down', 0), u = Math.min(W, H); g.fillStyle = '#0e0c12'; g.fillRect(0, 0, W, H); if (c) { const w = Math.max(W, u * 1.5), h = w * c.height / c.width; g.imageSmoothingEnabled = true; g.drawImage(c, (W - w) / 2, H * 0.42 - h * 0.52 + Math.sin(t * 1.2) * u * 0.004, w, h); } fire(g, W, H, t, 0.3); g.fillStyle = lin(g, 0, 0, 0, H, [0, '#0a080e'], [0.2, 'rgba(10,8,14,0.6)'], [0.38, 'rgba(10,8,14,0.05)'], [0.5, 'rgba(10,8,14,0.08)'], [0.57, 'rgba(10,8,14,0.7)'], [0.64, '#0a080e'], [1, '#0a080e']); g.fillRect(0, 0, W, H); };
const flat = (c) => () => (g, t, o, tk) => { g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); };
const white = (W, H) => (g, t) => { g.fillStyle = '#e8ecec'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { const y = H * (0.1 + i * 0.2) + Math.sin(t * 0.4 + i) * H * 0.03; g.fillStyle = lin(g, 0, y - H * 0.1, 0, y + H * 0.1, [0, 'rgba(214,220,222,0)'], [0.5, 'rgba(214,220,222,0.6)'], [1, 'rgba(214,220,222,0)']); g.fillRect(0, y - H * 0.1, W, H * 0.2); } };

export const PICS18 = { nest, chart, seam, case: caseP, wall, maw, birds, face, white, dark: flat('#08080c'), title: flat('#050509') };
