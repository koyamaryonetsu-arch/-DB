// 家族ダンジョンの かざり・遊びの 物（木馬・風車・旗・切り株・大岩・光る印・答えの 札 など）。canvas に じかに かく
//   ざひょうは 1ドット（16 = 1マス）。(0, 0) … 足もとの まん中・上が マイナス。fd_l_… は 地面に ねかせる 絵（(0, 0) … まん中）
//   読むのは client/field.js の npcSprite と client/qv-scene-view.js だけ
import { mysWin } from './mystery-kit.js'; // 謎解きの扉
import { FD_LIST } from '../../shared/data/family-dungeon.js';
import { NIGHT } from './fd-props-night.js'; // ★4「夜の遊園地」
import { STORM } from './fd-props-storm.js'; // ★5
const LINE = '#3a2838', TAU = Math.PI * 2;
const RED = ['#ff8a7a', '#ea4a48', '#b02c3c'], BLUE = ['#8ad0ff', '#3f94e4', '#2760b0'], YEL = ['#fff0a0', '#ffcc3c', '#d8902a'], GRN = ['#b4ec8c', '#62bc50', '#35803c'], WOOD = ['#eabf84', '#c08a50', '#855630'], WHITE = ['#ffffff', '#f6f0e4', '#cfc4bc'], PUR = ['#d8b4ff', '#9a6ae0', '#6640a8'], PINK = ['#ffc8dc', '#f48ab4', '#c05484'], STONE = ['#d8dce4', '#a4a8b8', '#6e7286'];
const HUES = [RED, YEL, BLUE, GRN, PUR, PINK];

// かく どうぐ
export function pen(c) {
  const g = {
    c,
    at(x, y, r, f, k = 1) { c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); f(); c.restore(); },
    fill(m, x0, y0, x1, y1) { if (!Array.isArray(m)) return m; const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, m[0]); q.addColorStop(0.45, m[1]); q.addColorStop(1, m[2]); return q; },
    go(m, box, o = {}) { if (m) { c.fillStyle = g.fill(m, ...box); c.fill(); } if (o.lw !== 0) { c.strokeStyle = o.line || LINE; c.lineWidth = o.lw || 0.9; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } },
    poly(l, m, o = {}) { c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (!o.open) c.closePath(); const xs = l.map((p) => p[0]), ys = l.map((p) => p[1]); g.go(m, [Math.min(...xs), Math.min(...ys), Math.min(...xs) * 0.4 + Math.max(...xs) * 0.6, Math.max(...ys)], o); },
    blob(l, m, o = {}) { // なめらかな 形
      c.beginPath(); const n = l.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.moveTo(...mid(l[n - 1], l[0])); for (let i = 0; i < n; i++) c.quadraticCurveTo(...l[i], ...mid(l[i], l[(i + 1) % n])); c.closePath();
      const xs = l.map((p) => p[0]), ys = l.map((p) => p[1]); g.go(m, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], o); },
    ell(x, y, a, b, m, o = {}) { c.beginPath(); c.ellipse(x, y, a, b, o.r || 0, 0, TAU); g.go(m, [x - a, y - b, x + a * 0.6, y + b], o); },
    box(x, y, w, h, m, o = {}) { c.beginPath(); c.roundRect(x, y, w, h, o.rad ?? 1.4); g.go(m, [x, y, x + w * 0.5, y + h], o); },
    line(l, col, w) { c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); },
    rod(l, m, w) { g.line(l, LINE, w + 1.6); g.line(l, m[1], w); g.line(l.map(([x, y]) => [x - w * 0.2, y]), m[0], w * 0.35); },
    star(x, y, r, m, o = {}) { g.poly(Array.from({ length: 10 }, (_, i) => { const R = i % 2 ? r * 0.5 : r, a = -Math.PI / 2 + (o.a || 0) + i * TAU / 10; return [x + Math.cos(a) * R, y + Math.sin(a) * R * (o.sy || 1)]; }), m, o); },
    text(s, x, y, size, col, w = 999, o = {}) { c.font = `900 ${size}px "Hiragino Maru Gothic ProN","M PLUS Rounded 1c","Noto Sans JP",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const k = Math.min(1, w / c.measureText(s).width); c.save(); c.translate(x, y); c.scale(k, k < 1 ? Math.max(k, 0.8) : 1); if (o.line) { c.strokeStyle = o.line; c.lineWidth = size * 0.22; c.lineJoin = 'round'; c.strokeText(s, 0, 0); } c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); },
  };
  return g;
}

// ───── 遊び場の かざり ─────
const flagRow = (g, x0, x1, y, dip, n, f = 0) => { const at = (t) => [x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI) * dip]; g.line(Array.from({ length: 21 }, (_, i) => at(i / 20)), LINE, 1.1); for (let i = 0; i < n; i++) { const [x, q] = at((i + 0.5) / n), s = Math.sin(f / 4 * TAU + i) * 0.8; g.poly([[x - 3.4, q], [x + 3.4, q], [x + s, q + 8]], HUES[i % 6], { lw: 0.7 }); } };
const horse = (m, mane) => (g) => {
  g.c.beginPath(); g.c.arc(0, -16, 17, 0.35, Math.PI - 0.35); g.c.strokeStyle = LINE; g.c.lineWidth = 4; g.c.lineCap = 'round'; g.c.stroke(); g.c.strokeStyle = WOOD[1]; g.c.lineWidth = 2.4; g.c.stroke();
  for (const x of [-7, 7]) g.rod([[x * 0.8, -11], [x * 1.25, -2.4]], m, 2.6);
  g.blob([[14, -20], [19, -22], [21, -14], [18, -9], [16, -14]], mane); // しっぽ
  g.blob([[-12, -20], [0, -18], [12, -21], [14, -13], [8, -9], [-8, -9], [-13, -13]], m);
  g.blob([[-6, -17], [-9, -33], [-13, -38], [-20, -34], [-23, -27], [-19, -24], [-15, -25], [-13, -14]], m);
  g.blob([[-6, -16], [-4, -24], [-7, -35], [-13, -40], [-11, -33], [-11, -24]], mane);
  g.poly([[-13.6, -36], [-13, -42], [-10, -37]], m, { lw: 0.8 });
  g.ell(-16, -31.4, 1.3, 1.7, '#2a1c2c', { lw: 0 }); g.ell(-16.4, -32, 0.5, 0.6, '#ffffff', { lw: 0 }); g.line([[-21, -27.4], [-18.6, -26.6]], LINE, 0.7);
  g.blob([[-7, -20], [0, -17.4], [7, -21], [7, -14], [-6, -14]], RED); g.rod([[-15, -23], [-9, -24]], YEL, 1.4);
};
const balloons = (m) => (g, f) => {
  const s = Math.sin(f / 4 * TAU) * 1.4, l = [[-9, -40, m], [8, -45, HUES[(HUES.indexOf(m) + 2) % 6]], [-1, -57, HUES[(HUES.indexOf(m) + 3) % 6]]];
  for (const [x, y] of l) g.line([[0, 0], [x * 0.3, y * 0.4], [x + s, y + 9]], '#7a6a80', 0.7);
  for (const [x, y, c] of l) { g.poly([[x + s - 1.6, y + 11], [x + s + 1.6, y + 11], [x + s, y + 8]], c, { lw: 0.7 }); g.ell(x + s, y, 8.4, 9.8, c); g.ell(x + s - 3, y - 4, 1.8, 2.8, 'rgba(255,255,255,0.75)', { lw: 0, r: 0.4 }); }
  g.box(-3, -3, 6, 4, WOOD);
};
const banner = (m) => (g, f) => { const s = Math.sin(f / 4 * TAU) * 1.2; g.rod([[0, 0], [0, -52]], WOOD, 2.2); g.rod([[-9, -48], [9, -48]], WOOD, 1.8); g.poly([[-8, -47], [8, -47], [8 + s, -20], [s * 1.4, -14], [-8 + s, -20]], m); g.star(s * 0.4, -34, 5.4, YEL, { lw: 0.7 }); g.ell(0, -54, 2.4, 2.4, YEL); };
const ball = (star) => (g) => { const c = g.c; g.ell(0, -8.4, 8.6, 8.4, WHITE); c.save(); c.beginPath(); c.ellipse(0, -8.4, 8.4, 8.2, 0, 0, TAU); c.clip(); if (star) { c.fillStyle = '#3f94e4'; c.fillRect(-10, -6.4, 20, 9); g.star(-0.6, -9.6, 5.6, YEL, { lw: 0.7 }); } else for (let i = 0; i < 3; i++) g.poly([[-2, -13], [Math.cos(i * TAU / 3 + 0.3) * 16 - 2, Math.sin(i * TAU / 3 + 0.3) * 16 - 13], [Math.cos(i * TAU / 3 + 1.3) * 16 - 2, Math.sin(i * TAU / 3 + 1.3) * 16 - 13]], [RED, BLUE, YEL][i], { lw: 0 }); c.restore(); g.ell(0, -8.4, 8.6, 8.4, null); g.ell(-3.4, -12.4, 2, 1.4, 'rgba(255,255,255,0.8)', { lw: 0, r: -0.5 }); };
const pedestal = (m) => (g) => { g.poly([[-8, -11], [8, -11], [10, 0], [-10, 0]], m); for (let i = -1; i <= 1; i += 2) g.poly([[i * 2.4, -11], [i * 5.4, -11], [i * 6.8, 0], [i * 3, 0]], YEL, { lw: 0 }); g.poly([[-8, -11], [8, -11], [10, 0], [-10, 0]], null); g.ell(0, -11.4, 8.4, 2.6, m); g.star(0, -5, 3, WHITE, { lw: 0.6 }); };

const P = {
  horse: [50, 48, 1, horse(WHITE, YEL)], horse2: [50, 48, 1, horse(['#f0c890', '#d49a5a', '#9a6434'], PINK)],
  stump: [26, 22, 1, (g) => { g.blob([[-10, -13], [10, -13], [10, -3], [13, 0], [5, 0], [0, 1], [-6, 0], [-13, 0], [-10, -3]], WOOD); g.ell(0, -13, 9.8, 3.6, ['#fbe4b8', '#eec68a', '#d8a868']); g.ell(0, -13, 6, 2.1, null, { lw: 0.6, line: '#b07c48' }); g.ell(0, -13, 2.6, 0.9, null, { lw: 0.6, line: '#b07c48' }); g.ell(8, -4, 3, 2, GRN, { lw: 0.7 }); g.star(8, -6, 2.4, PINK, { lw: 0.6 }); }],
  mush: [28, 28, 1, (g) => { g.blob([[-5, -11], [5, -11], [6, 0], [-6, 0]], WHITE); g.blob([[-13, -9], [-12, -19], [0, -27], [12, -19], [13, -9], [0, -7]], RED); for (const [x, y, a] of [[-6, -16, 2.6], [3, -20, 2.2], [7, -12.6, 2]]) g.ell(x, y, a, a * 0.85, WHITE, { lw: 0 }); g.ell(-2, -4.6, 0.7, 1, LINE, { lw: 0 }); g.ell(2, -4.6, 0.7, 1, LINE, { lw: 0 }); }],
  blocks: [30, 32, 1, (g) => { const b = (x, y, m, t, r = 0) => g.at(x, y, r, () => { g.box(-6, -12, 12, 12, m); g.box(-4, -10, 8, 8, null, { lw: 0.6, line: 'rgba(255,255,255,0.7)' }); if (t === '★') g.star(0, -6, 3.6, YEL, { lw: 0.5 }); else if (t === '●') g.ell(0, -6, 2.6, 2.6, WHITE, { lw: 0.5 }); else g.poly([[0, -9], [3, -3.6], [-3, -3.6]], WHITE, { lw: 0.5 }); }); b(-7, 0, BLUE, '★'); b(7, 0, GRN, '●'); b(-0.6, -12.6, RED, '▲', 0.08); }],
  slide: [44, 44, 1, (g) => { g.rod([[13, 0], [11, -28]], BLUE, 2); g.rod([[20, 0], [18, -28]], BLUE, 2); for (const y of [-5, -11, -17, -23]) g.rod([[13 - y * -0.06, y], [20 + y * 0.06, y]], YEL, 1.4); g.poly([[19, -26], [9, -26], [-4, -8], [-18, -4], [-19, 0], [-2, -2], [11, -20], [19, -20]], RED); g.line([[9, -27], [-4, -10], [-18, -6]], YEL[1], 1.4); g.rod([[19, -27], [18, -37]], BLUE, 1.4); g.rod([[10, -27], [10, -37]], BLUE, 1.4); g.poly([[6, -36], [22, -36], [14, -42]], YEL); }],
  mill: [56, 74, 12, (g, f) => { g.poly([[-9, 0], [-6, -36], [6, -36], [9, 0]], WHITE); for (const y of [-9, -20]) g.poly([[-8.4 - y * 0.08, y], [8.4 + y * 0.08, y], [8.1 + y * 0.08, y - 4], [-8.1 - y * 0.08, y - 4]], PINK, { lw: 0 }); g.box(-3, -8.6, 6, 8.6, WOOD, { rad: 3 }); g.poly([[-8.6, -35], [8.6, -35], [0, -46]], RED); g.at(0, -40, f / 12 * TAU / 4, () => { for (let i = 0; i < 4; i++) g.at(0, 0, i * TAU / 4, () => { g.rod([[0, 0], [0, -26]], WOOD, 1.4); g.poly([[1, -5], [8, -7], [8, -24], [1, -26]], [YEL, WHITE][i % 2], { lw: 0.8 }); }); g.ell(0, 0, 2.8, 2.8, YEL); }); }],
  flags: [70, 56, 4, (g, f) => { g.rod([[-32, 0], [-32, -44]], WOOD, 2); g.rod([[32, 0], [32, -44]], WOOD, 2); g.ell(-32, -46, 2.4, 2.4, YEL); g.ell(32, -46, 2.4, 2.4, YEL); flagRow(g, -32, 32, -42, 11, 7, f); }],
  balloon_r: [40, 74, 4, balloons(RED)], balloon_y: [40, 74, 4, balloons(YEL)],
  banner_b: [28, 62, 4, banner(BLUE)], banner_r: [28, 62, 4, banner(RED)], banner_y: [28, 62, 4, banner(PUR)],
  ball_r: [22, 22, 1, ball(false)], ball_s: [22, 22, 1, ball(true)],
  box_r: [26, 20, 1, pedestal(RED)], box_b: [26, 20, 1, pedestal(BLUE)],
  star: [36, 62, 4, (g, f) => { g.rod([[0, 0], [0, -40]], WHITE, 2.4); g.box(-6, -3, 12, 4, STONE); const k = 13 + Math.sin(f / 4 * TAU) * 0.7; g.star(0, -44, k, YEL, { lw: 1.2 }); g.ell(-3.4, -45, 1, 1.6, LINE, { lw: 0 }); g.ell(3.4, -45, 1, 1.6, LINE, { lw: 0 }); g.line([[-2.4, -41.4], [0, -40.2], [2.4, -41.4]], LINE, 0.9); }],
  arch: [72, 60, 1, (g) => { const at = (t) => [-Math.cos(t * Math.PI) * 27, -26 - Math.sin(t * Math.PI) * 26], l = [[-27, 0], [-27, -14], ...Array.from({ length: 17 }, (_, i) => at(i / 16)), [27, -14], [27, 0]]; g.line(l, LINE, 7.4); g.line(l, GRN[1], 5.8); g.line(l.map(([x, y]) => [x - 1, y - 1]), GRN[0], 2); const fl = (x, y, m, r = 4) => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 0.5; g.ell(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, r * 0.52, m, { lw: 0.6 }); } g.ell(x, y, r * 0.42, r * 0.42, YEL, { lw: 0.5 }); }; l.forEach(([x, y], i) => { if (i % 2) fl(x + (i % 4 ? 1.4 : -1.4), y, [PINK, WHITE, RED, PUR][(i >> 1) % 4], i % 4 ? 4 : 4.8); }); fl(-27, -5, PINK); fl(27, -6, WHITE); }],
  tent: [176, 100, 4, (g, f) => { // 主の 大テント
    const w = 78, y1 = -30, top = -78;
    for (let i = 0; i < 12; i++) { const a = -w + i * w / 6, b = a + w / 6; g.poly([[a, 0], [b, 0], [b, y1], [a, y1]], i % 2 ? WHITE : BLUE, { lw: 0 }); }
    g.poly([[-w, 0], [w, 0], [w, y1], [-w, y1]], null, { lw: 1.2 });
    g.poly([[-17, 0], [17, 0], [0, -34]], ['#4a3a78', '#2c2450', '#1c1838'], { lw: 1 }); g.poly([[-17, 0], [-26, 0], [-2, -34], [0, -34]], RED); g.poly([[17, 0], [26, 0], [2, -34], [0, -34]], RED);
    for (let i = 0; i < 12; i++) { const a = -w - 6 + i * (w + 6) / 6, b = a + (w + 6) / 6; g.poly([[a, y1], [b, y1], [b * 0.05, top], [a * 0.05, top]], i % 2 ? YEL : BLUE, { lw: 0 }); g.c.beginPath(); g.c.arc((a + b) / 2, y1, (b - a) / 2, 0, Math.PI); g.go(i % 2 ? YEL : BLUE, [a, y1, b, y1 + 8], { lw: 0.8 }); }
    g.poly([[-w - 6, y1], [w + 6, y1], [4, top], [-4, top]], null, { lw: 1.2 });
    g.rod([[0, top], [0, top - 14]], WOOD, 1.6); g.poly([[1, top - 14], [16 + Math.sin(f / 4 * TAU) * 1.5, top - 10], [1, top - 5]], RED);
    g.ell(0, -52, 13, 13, WHITE, { lw: 1.2 }); g.star(0, -52, 10, YEL, { lw: 0.9 }); }],
  curtain: [280, 78, 1, (g) => { // 答えの 舞台の まく
    for (const s of [-1, 1]) { g.rod([[s * 132, 0], [s * 132, -66]], YEL, 3); for (let i = 0; i < 4; i++) g.blob([[s * (130 - i * 7), -62], [s * (122 - i * 7), -62], [s * (121 - i * 5), -30], [s * (126 - i * 4), 0], [s * (134 - i * 4), 0], [s * (131 - i * 6), -30]], i % 2 ? RED : ['#ff7466', '#cc3a44', '#8e2434'], { lw: 0.8 }); }
    for (let i = 0; i < 9; i++) { const x = -120 + i * 30; g.c.beginPath(); g.c.ellipse(x, -62, 15, 13, 0, 0, Math.PI); g.go(i % 2 ? YEL : RED, [x - 15, -62, x + 10, -48], { lw: 0.9 }); }
    g.box(-136, -70, 272, 9, YEL); for (let i = 0; i < 17; i++) g.ell(-128 + i * 16, -65.5, 1.8, 1.8, WHITE, { lw: 0.5 }); }],
  host: [40, 46, 2, (g, f) => { // 物知りの 先生（まるい ふくろう。ぼうしと ちょうネクタイ）
    const y = f ? -0.8 : 0; for (const s of [-1, 1]) g.ell(s * 4, -1, 3, 1.6, YEL, { lw: 0.7 }); for (const s of [-1, 1]) g.blob([[s * 9, -20 + y], [s * 15, -14 + y - f * 3], [s * 13, -5 + y], [s * 8, -6]], ['#a87850', '#855a3a', '#5c3a28']);
    g.ell(0, -15 + y, 12, 14, ['#d8a878', '#b07c50', '#7c5036']); g.ell(0, -10 + y, 7.6, 8, ['#fff4dc', '#f4dcb4', '#d8b488'], { lw: 0 }); for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) g.line([[j * 4 - 1.3, -11 + i * 3.4 + y], [j * 4, -10 + i * 3.4 + y], [j * 4 + 1.3, -11 + i * 3.4 + y]], '#b88a58', 0.7);
    for (const s of [-1, 1]) { g.poly([[s * 11, -31 + y], [s * 4, -26 + y], [s * 10.6, -22 + y]], ['#d8a878', '#b07c50', '#7c5036'], { lw: 0.8 }); g.ell(s * 5, -20.5 + y, 5.4, 5.6, WHITE); g.ell(s * 4.4, -20 + y, 2.2, 2.6, '#2a1c2c', { lw: 0 }); g.ell(s * 4.4 - 0.7, -21 + y, 0.8, 0.9, '#ffffff', { lw: 0 }); }
    g.poly([[-1.8, -17.6 + y], [1.8, -17.6 + y], [0, -13.6 + y]], YEL, { lw: 0.7 }); g.poly([[-6, -12 + y], [0, -10 + y], [-6, -7.6 + y]], RED, { lw: 0.7 }); g.poly([[6, -12 + y], [0, -10 + y], [6, -7.6 + y]], RED, { lw: 0.7 }); g.ell(0, -10 + y, 1.4, 1.4, YEL, { lw: 0.6 });
    g.poly([[-9, -29 + y], [0, -33.4 + y], [9, -29 + y], [0, -25.4 + y]], BLUE); g.line([[0, -29.4 + y], [8, -26 + y], [8.4, -22 + y]], YEL[1], 0.9); }],
  // 答えの 札を 置く 台
  stand: [30, 18, 1, (g) => { g.poly([[-12, -9], [12, -9], [13.6, 0], [-13.6, 0]], WOOD); g.ell(0, -9.4, 12.4, 3.4, ['#fbe4b8', '#eec68a', '#d8a868']); }],
};
// ───── 遊びの 物 ─────
const rock = (n) => (g) => { // 0〜3 ひびの 数
  g.ell(0, -1, 26, 4, 'rgba(30,20,50,0.25)', { lw: 0 });
  g.blob([[-24, 0], [-27, -14], [-22, -30], [-10, -39], [8, -40], [21, -32], [27, -16], [24, 0]], ['#e4e0ec', '#a8a2ba', '#6c6684'], { lw: 1.2 });
  g.blob([[-17, -22], [-8, -34], [4, -34], [-4, -26], [-12, -18]], 'rgba(255,255,255,0.35)', { lw: 0 }); g.ell(-18, -3, 6, 3, GRN, { lw: 0.8 }); g.ell(17, -2.4, 8, 3.4, GRN, { lw: 0.8 });
  for (const s of [-1, 1]) { g.line([[s * 4, -20], [s * 9, -20 - (n > 1 ? 2 : 0)]], LINE, 1.4); g.ell(s * 7, -16.4, 1.7, n > 1 ? 2.8 : 1.8, LINE, { lw: 0 }); } if (n > 1) g.ell(0, -10, 2.4, 2 + n * 0.6, '#5a2438', { lw: 0.8 }); else g.line([[-3, -9.4], [0, -10.4], [3, -9.4]], LINE, 1.2); // ねむそうな 顔 → あわてる
  const C = [[[-6, -39], [-3, -31], [-8, -26], [-4, -23]], [[21, -31], [13, -27], [15, -21], [10, -14]], [[-25, -13], [-16, -12], [-14, -6], [-8, -3]]]; for (let i = 0; i < n; i++) { g.line(C[i], '#3a3048', 2.2); g.line(C[i].map(([x, y]) => [x + 0.9, y + 0.6]), '#f8f4ff', 0.6); }
};
const key = (g, f) => { const y = -11 + Math.sin(f / 4 * TAU) * 1.2; g.ell(0, y - 5, 5.6, 5.6, YEL); g.ell(0, y - 5, 2.2, 2.2, '#7a4a18', { lw: 0.6 }); g.box(-1.7, y, 3.4, 12, YEL, { rad: 1 }); g.box(1.5, y + 5, 4, 2.4, YEL, { rad: 0.6 }); g.box(1.5, y + 8.8, 3, 2.4, YEL, { rad: 0.6 }); g.star(-6, y - 10, 2, WHITE, { lw: 0 }); };
const gate = (n) => (g) => { // 出口の 門。n … のこりの 錠（0 … 開いた）
  g.box(-25, -36, 8, 36, STONE); g.box(17, -36, 8, 36, STONE); g.c.beginPath(); g.c.ellipse(0, -34, 25, 16, 0, Math.PI, TAU); g.c.lineTo(17, -34); g.c.ellipse(0, -34, 17, 9, 0, 0, Math.PI, true); g.c.closePath(); g.go(STONE, [-25, -50, 20, -30]);
  g.star(0, -46, 5, YEL, { lw: 0.8 });
  g.c.beginPath(); g.c.ellipse(0, -34, 17, 9, 0, Math.PI, TAU); g.c.lineTo(17, 0); g.c.lineTo(-17, 0); g.c.closePath();
  if (n) { g.go(WOOD, [-17, -40, 17, 0]); for (const x of [-8.5, 0, 8.5]) g.line([[x, -40], [x, -1]], WOOD[2], 0.9); g.rod([[-16, -29], [16, -29]], STONE, 1.6); g.rod([[-16, -7], [16, -7]], STONE, 1.6); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (n > 2 ? 10.6 : 13); g.ell(x, -22, 3.6, 4.4, null, { lw: 1.6 }); g.box(x - 5, -21, 10, 9, YEL); g.ell(x, -17, 1.4, 1.4, LINE, { lw: 0 }); } } else { g.go(['#fffbe0', '#ffe88a', '#ffc84a'], [0, -40, 0, 0]); g.poly([[-17, -36], [-17, 0], [-23, 2], [-23, -34]], WOOD); g.poly([[17, -36], [17, 0], [23, 2], [23, -34]], WOOD); }
};
const Q_COL = [RED, BLUE, YEL];
const board = (m, draw) => (g) => { g.rod([[-20, 0], [-20, -16]], WOOD, 2.4); g.rod([[20, 0], [20, -16]], WOOD, 2.4); g.box(-32, -40, 64, 30, m, { rad: 5, lw: 1.2 }); g.box(-29, -37, 58, 24, WHITE, { rad: 3, lw: 0.7 }); draw(g); };
const G = {
  rock_0: [60, 46, 1, rock(0)], rock_1: [60, 46, 1, rock(1)], rock_2: [60, 46, 1, rock(2)], rock_3: [60, 46, 1, rock(3)],
  key: [18, 28, 4, key], gate_0: [56, 56, 1, gate(0)], gate_1: [56, 56, 1, gate(1)], gate_2: [56, 56, 1, gate(2)], gate_3: [56, 56, 1, gate(3)],
  dizzy: [28, 12, 8, (g, f) => { for (let i = 0; i < 4; i++) { const a = (i / 4 + f / 32) * TAU; g.star(Math.cos(a) * 10, -5 + Math.sin(a) * 3, 2.6 + Math.sin(a) * 0.4, YEL, { lw: 0.6 }); } }],
};
const L = {
  ring: [184, 128, 1, (g) => { // 主の 広場の 丸い 舞台
    g.ell(0, 0, 90, 62, RED, { lw: 1.6 }); for (let i = 0; i < 24; i++) if (i % 2) { const a = i * TAU / 24, b = (i + 1) * TAU / 24; g.poly([[Math.cos(a) * 89, Math.sin(a) * 61], [Math.cos(b) * 89, Math.sin(b) * 61], [Math.cos(b) * 79, Math.sin(b) * 54], [Math.cos(a) * 79, Math.sin(a) * 54]], WHITE, { lw: 0 }); }
    g.ell(0, 0, 79, 54, ['#ffe9b8', '#f8d48c', '#ecbc6c'], { lw: 1.2 }); for (let i = 0; i < 12; i++) if (i % 2) { const a = i * TAU / 12, b = (i + 1) * TAU / 12; g.poly([[0, 0], [Math.cos(a) * 78, Math.sin(a) * 53], [Math.cos((a + b) / 2) * 78.6, Math.sin((a + b) / 2) * 53.4], [Math.cos(b) * 78, Math.sin(b) * 53]], 'rgba(255,255,255,0.35)', { lw: 0 }); }
    g.star(0, 0, 40, YEL, { lw: 1.4, sy: 0.7 }); g.star(0, 0, 25, ['#fffbe0', '#fff0a8', '#ffe070'], { lw: 0, sy: 0.7 }); }],
  mark0: [32, 32, 4, (g, f) => mark(g, f, false)], mark1: [32, 32, 4, (g, f) => mark(g, f, true)],
};
function mark(g, f, on) { const k = Math.sin(f / 4 * TAU); g.ell(0, 0, 14.4, 14.4, on ? '#fff6b0' : '#ffd23c', { lw: 0 }); g.ell(0, 0, 11.6 + (on ? 0 : k * 0.5), 11.6 + (on ? 0 : k * 0.5), on ? '#ff9a3c' : '#2f86dc', { lw: 0 }); g.ell(0, 0, 9.4, 9.4, on ? '#ffd23c' : '#8ad4ff', { lw: 0 }); for (const s of [-1, 1]) { g.ell(s * 3.2, 1.8, 2, 3.4, on ? '#b05a18' : '#1f5aa8', { lw: 0, r: s * 0.12 }); g.ell(s * 3.4, -3.4, 1.5, 1.5, on ? '#b05a18' : '#1f5aa8', { lw: 0 }); } }
const MARKS = ['●', '▲', '■'];
function qfloor(i, on) { return (g) => { const m = Q_COL[i]; g.box(-32, -34, 64, 68, on ? ['#ffffff', m[0], m[0]] : m, { rad: 8, lw: 1.6 }); g.box(-28, -30, 56, 60, null, { rad: 6, lw: 1.4, line: 'rgba(255,255,255,0.85)' }); const w = on ? m[1] : 'rgba(255,255,255,0.9)'; if (MARKS[i] === '●') g.ell(0, 0, 13, 13, w, { lw: 0 }); else if (MARKS[i] === '▲') g.poly([[0, -15], [15, 12], [-15, 12]], w, { lw: 0 }); else g.box(-12, -12, 24, 24, w, { lw: 0, rad: 2 }); }; }
// ───── わいわいの門（町の 入口）・広間 ─────
//   町の外の 入口: となりの「秘密のダンジョン」の とびらと つり合う 大きさ（はば 2マス・高さ 2マス半）
P.gate = [40, 42, 4, (g, f) => {
  const c = g.c, open = (r, y) => { c.beginPath(); c.moveTo(-r, y); c.lineTo(-r, -13); c.arc(0, -13, r, Math.PI, 0); c.lineTo(r, y); };
  for (const s of [-1, 1]) { const x = s * 13.4, q = Math.sin((f + (s > 0 ? 1 : 0)) / 4 * TAU) * 0.8; g.rod([[x, -14], [x, -35]], WOOD, 1); g.poly([[x + 0.4, -35.4], [x + 6.6, -33 + q], [x + 0.4, -30.4]], s < 0 ? BLUE : RED, { lw: 0.5 }); }
  open(8, 0); c.closePath(); g.go(['#5a4ad0', '#8a6af0', '#ffb8e4'], [0, -21, 0, 0], { lw: 0.5 }); // くぐる 所（光の うず）
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + f * TAU / 16; g.star(Math.cos(a) * 4.2, -11 + Math.sin(a) * 5.4, 1.5, ['#fffbe0', '#fff0a8', '#ffe070'], { lw: 0 }); } g.ell(0, -10.4, 2.4, 4.4, 'rgba(255,255,255,0.4)', { lw: 0 });
  [RED, YEL, GRN, BLUE].forEach((m, i) => { const r = 15.4 - i * 1.9, r2 = r - 1.9; open(r, 0); c.lineTo(r2, 0); c.lineTo(r2, -13); c.arc(0, -13, r2, 0, Math.PI, true); c.lineTo(-r2, 0); c.closePath(); g.go(m, [-r, -28, r, 0], { lw: i ? 0.25 : 0.8 }); }); // にじの アーチ
  for (let i = 1; i < 8; i++) { const a = Math.PI + i * Math.PI / 8; g.ell(Math.cos(a) * 12.4, -13 + Math.sin(a) * 12.4, 0.95, 0.95, (i + f) % 2 ? '#fffbe0' : '#ffd23c', { lw: 0.3 }); } // 豆電球
  for (const s of [-1, 1]) g.box(s * 11.6 - 5, -3.6, 10, 4, YEL, { rad: 1, lw: 0.7 });
  g.star(0, -29.6, 5.6, YEL, { lw: 0.8 }); g.ell(-1.4, -30, 0.5, 0.85, LINE, { lw: 0 }); g.ell(1.4, -30, 0.5, 0.85, LINE, { lw: 0 }); g.line([[-1.2, -28.4], [0, -27.8], [1.2, -28.4]], LINE, 0.5);
}];
const DOOR = [PINK, BLUE, GRN, YEL, PUR];
// 4つ目の 扉（テニス）の 窓: 芝の コート・ネット・ラケットと 球（field.js の fdDoorSprite は、ここに 魔物を かさねない）
function courtWin(g) {
  const c = g.c; c.save(); c.beginPath(); c.ellipse(0, -20.6, 8.4, 8, 0, 0, TAU); c.clip();
  c.fillStyle = '#58b45c'; c.fillRect(-9, -21.6, 18, 10); c.fillStyle = '#4aa352'; for (let i = 0; i < 3; i++) c.fillRect(-9, -20.4 + i * 3.2, 18, 1.6); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(-6.6, -21); c.lineTo(-9.4, -12); c.moveTo(6.6, -21); c.lineTo(9.4, -12); c.moveTo(0, -18.6); c.lineTo(0, -12); c.stroke();
  c.fillStyle = 'rgba(40,40,70,0.32)'; c.fillRect(-9, -21.6, 18, 3); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 0.22; c.beginPath(); for (let x = -9; x <= 9; x += 1.1) { c.moveTo(x, -21.6); c.lineTo(x, -18.6); } for (const y of [-20.6, -19.6]) { c.moveTo(-9, y); c.lineTo(9, y); } c.stroke(); c.fillStyle = '#ffffff'; c.fillRect(-9, -22.2, 18, 0.9); c.restore();
  c.save(); c.translate(-4.4, -14.6); c.rotate(-0.86); c.lineCap = 'round'; const hoop = (w, q) => { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(-0.6, 0); c.lineTo(4.4, 0); c.stroke(); c.beginPath(); c.ellipse(7.8, 0, 3.7, 3, 0, 0, TAU); c.stroke(); };
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(7.8, 0, 3.6, 2.9, 0, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = '#ffffff'; c.lineWidth = 0.3; c.beginPath(); for (let i = -3; i < 4; i++) { c.moveTo(7.8 + i, -4); c.lineTo(7.8 + i, 4); c.moveTo(3, i); c.lineTo(12, i); } c.stroke(); c.restore(); hoop(1.9, LINE); hoop(1.1, '#ff5a4a'); c.restore();
  g.ell(4.2, -16.4, 2.7, 2.7, ['#fbffb0', '#dcf23c', '#9ab82a'], { lw: 0.6 }); c.strokeStyle = '#ffffff'; c.lineWidth = 0.5; for (const s of [-1, 1]) { c.beginPath(); c.arc(4.2 + s * 3, -16.4, 2, s < 0 ? -0.75 : Math.PI - 0.75, s < 0 ? 0.75 : Math.PI + 0.75); c.stroke(); }
}
// 広間の 扉: d_色_o_クリアした★_名前 ／ d_色_q（まだ）
//   とびらは 人の 1.5倍ほど。名前の 札は 読める 大きさの まま、上に
const fdDoor = (n) => { const [, c, st, k = '0', name = ''] = n.split('_'), m = st === 'q' ? ['#b8b4c8', '#8a869c', '#5e5a72'] : DOOR[+c]; return (g) => {
  const a = (r, mat, lw) => { g.c.beginPath(); g.c.moveTo(-r, 0); g.c.lineTo(-r, -20); g.c.arc(0, -20, r, Math.PI, 0); g.c.lineTo(r, 0); g.c.closePath(); g.go(mat, [-r, -34, r, 0], { lw }); };
  a(14.4, STONE, 0.9); a(11, m, 0.8); g.line([[0, -31], [0, 0]], LINE, 0.6);
  if (st === 'q') { g.text('？', 0, -18, 14, '#ffffff', 99, { line: '#3a3450' }); g.rod([[-10.6, -7], [10.6, -7]], STONE, 1.3); g.box(-3.2, -8.6, 6.4, 6, YEL, { rad: 1, lw: 0.7 }); g.ell(0, -5.6, 0.9, 0.9, LINE, { lw: 0 }); return; }
  for (const s of [-1, 1]) { g.box(s * 5.4 - 3.4, -9.4, 6.8, 7.4, null, { rad: 1, lw: 0.5, line: 'rgba(255,255,255,0.75)' }); g.ell(s * 1.9, -11, 1, 1, YEL, { lw: 0.4 }); }
  g.ell(0, -20.6, 8.8, 8.4, ['#c8f0ff', '#9adcff', '#a6e07a'], { lw: 0.8 }); // 絵の 窓（主が かさなる）
  if (c === '3') courtWin(g); // テニス: 魔物の 代わりに、球と ラケット
  g.box(-27, -47, 54, 10.6, WOOD, { rad: 2.6, lw: 0.9 }); g.text(name, 0, -41.4, 7.6, '#ffffff', 50, { line: '#4a2814' });
  const N = FD_LIST[+c]?.lv.length || 3; for (let i = 0; i < N; i++) g.star((i - (N - 1) / 2) * 9.4, -52, 4.2, i < +k ? YEL : ['#e4e0ea', '#b4b0c0', '#8a8698'], { lw: 0.7 });
  if (c === '4') mysWin(g.c); // 謎解きの扉: 魔物の 代わりに、かぎ穴と 虫めがね
}; };
P.bell = [30, 44, 1, (g) => { g.rod([[-11, 0], [-11, -32]], WOOD, 2.4); g.rod([[11, 0], [11, -32]], WOOD, 2.4); g.rod([[-14, -34], [14, -34]], WOOD, 3); g.c.beginPath(); g.c.moveTo(-8, -12); g.c.quadraticCurveTo(-5, -16, -5, -22); g.c.arc(0, -24, 5, Math.PI, 0); g.c.quadraticCurveTo(5, -16, 8, -12); g.c.closePath(); g.go(YEL, [-8, -30, 8, -12], { lw: 1.1 }); g.ell(0, -11, 2.2, 2.2, YEL); g.ell(-2, -22, 1, 3, 'rgba(255,255,255,0.7)', { lw: 0 }); }];
// 名前 → [はば, 高さ, コマ, かき方, 置き方]
// dk_… … 同じ 物の 夜の 姿（暗い 色を かぶせる）
const dark = ([w, h, k, draw]) => [w, h, k, (g, f) => { draw(g, f); const c = g.c; c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(26, 14, 40, 0.58)'; c.fillRect(-w, -h - 9, w * 2, h * 2 + 9); c.globalCompositeOperation = 'source-over'; }];
function spec(n) {
  if (NIGHT[n] || STORM[n]) return NIGHT[n] || STORM[n];
  if (n.startsWith('dk_')) { const s = spec(n.slice(3)); return s && dark(s); }
  if (n.startsWith('p_')) return P[n.slice(2)];
  if (n.startsWith('l_q')) return [68, 72, 1, qfloor(+n[3], n[4] === '1')];
  if (n.startsWith('d_')) return [62, 62, 1, fdDoor(n)];
  if (n.startsWith('l_')) return L[n.slice(2)];
  // 答えの 札: s_番_t_文字 ／ s_番_n_数（星の 数）
  const s = /^s_(\d)_([tn])_(.+)$/.exec(n);
  if (s) return [70, 44, 1, board(Q_COL[+s[1]], (g) => { if (s[2] === 't') { const l = s[3].split('／'); l.forEach((t, i) => g.text(t, 0, -24.6 + (i - (l.length - 1) / 2) * 11.4, l.length > 1 ? 10.4 : 15, '#3a2838', 54)); } else { const k = +s[3], w = Math.min(12, 54 / k); for (let i = 0; i < k; i++) g.star((i - (k - 1) / 2) * w, -25 + (k > 4 ? (i % 2 ? 4.4 : -4.4) : 0), k > 4 ? 6 : 7, YEL, { lw: 0.8 }); } })];
  return G[n];
}
const cache = new Map();
export const isFdProp = (k) => k.startsWith('fd_') && !k.startsWith('fd_box') && !!spec(k.slice(3));
export const fdLays = (k) => k.startsWith('fd_l_');
// ms … 時こく（動く 物の コマ）
export function fdProp(kind, ms = 0) {
  const s = spec(kind.slice(3)); if (!s) return null;
  const [w, h, n, draw] = s, f = n > 1 ? Math.floor(ms / (n === 12 ? 110 : n === 8 ? 90 : 240)) % n : 0, key = `${kind}#${f}`;
  let c = cache.get(key);
  if (c) return c;
  if (cache.size > 160) cache.clear();
  const res = w > 150 ? 4 : w < 64 && h < 64 ? 8 : 6;
  c = document.createElement('canvas'); c.width = w * res; c.height = h * res; c.res = res; c.sw = w * 0.7;
  const x = c.getContext('2d'); x.scale(res, res); x.translate(w / 2, fdLays(kind) ? h / 2 : h - 2);
  draw(pen(x), f);
  cache.set(key, c);
  return c;
}
