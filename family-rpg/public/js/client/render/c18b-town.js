// 第6部 第1章 第2幕の 一枚絵（土地の 係）: 帆の 下の 町の 遠景 c18b_town（台本 11-3。字は 出さない）※ ネタバレ注意
//   paintTown18b(W, H) → { base（うごかない 絵）, V（帆の 頂）, tick(ctx, 秒) … 帆の 明かりの 息・窓の ゆれ・流れる 霧・道を 行く 灯 5つ（前に 2つ、後ろに 3つ） }
//   谷の 向こうに、丘ほども ある 白い 帆。何十まいも ぬい合わせた 屋根の 下に、だいだい色の 町。上へ 動かしたい 時は、H を 少し 大きく かいて ずらす（c18-pics.js の birds と おなじ やり方）
import { makeCanvas } from './pixel.js';
import { hash2 } from '../../shared/rng.js';
const R = (i, s) => hash2(i, s, 1901), TAU = Math.PI * 2, cl = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t;
const glow = (g, x, y, r, c, a, sq = 1) => { g.save(); g.translate(x, y); g.scale(1, sq); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.4, `rgba(${c},${a * 0.42})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
const lin = (g, y0, y1, ...c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };

export function paintTown18b(W, H) {
  const tall = H > W, U = tall ? W * 1.25 : Math.min(W, H * 1.8), base = makeCanvas(W, H), g = base.getContext('2d');
  const cx = W * (tall ? 0.52 : 0.54), hw = W * (tall ? 0.47 : 0.39), by = H * (tall ? 0.55 : 0.6), hh = tall ? U * 0.36 : H * 0.4; // 帆: まん中・半分の はば・すその 高さ・たけ
  // 空: 嵐の かべの 内がわ。夜の 灰青
  g.fillStyle = lin(g, 0, H * 0.7, '#141c2c', '#26334a', '#45536a', '#66707e'); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 150; i++) { const x = R(i, 1) * W * 1.2 - W * 0.1, a = 0.014 + R(i, 2) * 0.034; g.strokeStyle = i & 1 ? `rgba(8,12,22,${a * 1.6})` : `rgba(170,190,216,${a})`; g.lineWidth = U * (0.004 + R(i, 3) ** 2 * 0.05); g.beginPath(); for (let j = 0; j <= 10; j++) { const v = j / 10; g.lineTo(x + Math.sin(v * 4 + i) * U * 0.03 + v * U * 0.05, v * H * 0.66); } g.stroke(); }
  glow(g, cx, by - hh * 0.4, U * 0.8, '236,190,130', 0.2);
  // 遠い 山なみ
  const hill = (y, a, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-10, H); for (let x = -10; x <= W + 10; x += W / 120) g.lineTo(x, y - a * (0.5 + 0.5 * Math.sin(x / W * 5 + s)) - a * 0.3 * Math.sin(x / W * 13 + s * 2) - a * 0.06 * Math.sin(x / W * 47 + s)); g.lineTo(W + 10, H); g.fill(); };
  hill(by - H * 0.05, H * 0.12, 1.2, '#3a475c'); hill(by - H * 0.005, H * 0.06, 4.1, '#2f3b4e');
  // 帆の 形: 支えの 柱 5本の 上が とがり、間が たるむ
  const POLE = [[-0.74, 0.5], [-0.4, 0.78], [-0.02, 1], [0.38, 0.84], [0.72, 0.52]], P = [[-1, 0.2], ...POLE, [1, 0.2]];
  const top = (u) => { let i = 0; while (i < P.length - 2 && u > P[i + 1][0]) i++; const [a, p] = P[i], [b, q] = P[i + 1], t = cl((u - a) / (b - a)); return by - hh * (mix(p, q, t) - 0.13 * Math.sin(t * Math.PI) * (0.6 + 0.4 * Math.abs(p - q))); };
  const foot = (u) => by + hh * (0.05 * Math.cos(u * 3) - 0.035 * Math.abs(Math.sin(u * 9.4))) - hh * 0.05, X = (u) => cx + u * hw * (1 + 0.02 * Math.sin(u * 7)), at = (u, v) => [X(u) + Math.sin(v * Math.PI) * hw * 0.012 * Math.sin(u * 11), mix(top(u), foot(u), v)];
  const outline = () => { g.beginPath(); for (let i = 0; i <= 120; i++) { const u = i / 60 - 1, p = at(u, 0); g.lineTo(p[0], p[1]); } for (let i = 120; i >= 0; i--) { const u = i / 60 - 1, p = at(u, 1); g.lineTo(p[0], p[1]); } g.closePath(); };
  // 町: 帆の すそから はみ出す 家と 窓（帆の 下は 明るい だいだい色）
  const town = by + hh * 0.17; g.fillStyle = lin(g, by - hh * 0.2, town, '#d98a3c', '#a85c28', '#3c2c2c'); g.beginPath(); g.moveTo(X(-0.97), town); g.lineTo(X(-0.93), by - hh * 0.1); g.lineTo(X(0.93), by - hh * 0.1); g.lineTo(X(0.97), town); g.fill();
  const WIN = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 34; i++) { const u = -0.92 + (i + R(i, 11 + r) * 0.7) / 34 * 1.84, x = X(u), w = hw * (0.026 + R(i, 14 + r) * 0.03), h = hh * (0.07 + R(i, 17 + r) * 0.07), y = by + hh * (0.05 + r * 0.055), c = ['#6e4630', '#4c3430', '#33282e'][r]; g.fillStyle = c; g.fillRect(x - w, y - h, w * 2, h + hh * 0.08); g.beginPath(); g.moveTo(x - w * 1.25, y - h); g.lineTo(x, y - h - hh * (0.03 + R(i, 20 + r) * 0.03)); g.lineTo(x + w * 1.25, y - h); g.fill(); for (let k = 0; k < 2; k++) if (R(i * 2 + k, 23 + r) > 0.34) { const a = x + (k - 0.5) * w * 0.9, b = y - h * 0.62, z = Math.max(0.8, U * 0.0026); g.fillStyle = R(i + k, 26) > 0.3 ? '#ffc46a' : '#ff9d48'; g.fillRect(a - z, b - z * 1.2, z * 2, z * 2.4); WIN.push([a, b]); } }
  // 帆: ぬい合わせた 布（列 × 段。色と 明るさが 1まいずつ ちがう）
  outline(); g.fillStyle = '#d8cdb8'; g.fill(); g.save(); g.clip();
  const NX = 22, NY = 7, C = ['226,218,202', '238,232,218', '214,206,192', '230,214,186', '206,204,200', '196,206,212', '222,190,170'], cut = (i, j) => (i / NX) * 2 - 1 + (R(i, 40 + j) - 0.5) * 0.05 + (j & 1 ? 0.035 : 0), row = (j, u) => cl(j / NY + (j > 0 && j < NY ? 0.03 * Math.sin(u * 6 + j * 2) + 0.028 * Math.sin(u * 17 + j * 3.3) : 0));
  const cell = (i, j) => { g.beginPath(); for (let k = 0; k <= 4; k++) g.lineTo(...at(mix(cut(i, j), cut(i + 1, j), k / 4), row(j, mix(cut(i, j), cut(i + 1, j), k / 4)))); for (let k = 4; k >= 0; k--) g.lineTo(...at(mix(cut(i, j), cut(i + 1, j), k / 4), row(j + 1, mix(cut(i, j), cut(i + 1, j), k / 4)))); g.closePath(); };
  for (let j = 0; j < NY; j++) for (let i = -1; i <= NX; i++) { const v = R(i + 3, 50 + j), k = v > 0.95 ? 6 : v > 0.88 ? 5 : Math.floor(v * 5.6); cell(i, j); g.fillStyle = `rgb(${C[k]})`; g.fill(); g.fillStyle = `rgba(60,58,72,${R(i + 3, 60 + j) * 0.16})`; g.fill(); }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { cell(i, j); g.strokeStyle = 'rgba(74,56,56,0.42)'; g.lineWidth = Math.max(0.6, U * 0.0013); g.stroke(); g.setLineDash([U * 0.0036, U * 0.0036]); g.strokeStyle = 'rgba(255,246,226,0.6)'; g.lineWidth = Math.max(0.5, U * 0.0009); g.save(); g.translate(0, U * 0.0024); g.stroke(); g.restore(); g.setLineDash([]); } // ぬい目: 細い かげと、返しぬいの 糸
  // 上から 当てた つぎ（ななめ・大きさが まちまち）
  const PATCH = Array.from({ length: 18 }, (_, i) => { const u = -0.82 + (i + R(i, 31) * 0.8) / 18 * 1.66, v = 0.18 + ((i * 0.38) % 1) * 0.66, w = 0.035 + R(i, 33) * 0.05, h = 0.07 + R(i, 34) * 0.09, a = (R(i, 35) - 0.5) * 0.9; return [[-w, -h], [w, -h * 0.9], [w * 0.92, h], [-w * 0.96, h * 0.92]].map(([p, q]) => at(Math.max(-0.97, Math.min(0.97, u + p * Math.cos(a) - q * 0.3 * Math.sin(a))), cl(v + q * Math.cos(a) + p * 1.6 * Math.sin(a)))); }), patch = (l) => { g.beginPath(); for (const p of l) g.lineTo(p[0], p[1]); g.closePath(); };
  PATCH.forEach((l, i) => { patch(l); g.fillStyle = `rgb(${C[[1, 4, 5, 0, 6, 2, 3][i % 7]]})`; g.fill(); g.strokeStyle = 'rgba(74,56,56,0.6)'; g.lineWidth = Math.max(0.6, U * 0.0014); g.setLineDash([U * 0.005, U * 0.003]); g.stroke(); g.setLineDash([]); });
  // 夜の かげ（外がわは 青く、すそへ いくほど 中の 明かりが すける）
  g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(g, by - hh, by, '#5a6886', '#8d8c98', '#e8bd8a', '#ffd8a0'); g.fillRect(0, 0, W, H);
  for (const [a, h] of POLE) { const x = X(a), y = by - hh * h, q = g.createLinearGradient(x - hw * 0.2, 0, x + hw * 0.2, 0); q.addColorStop(0, 'rgba(90,96,122,0)'); q.addColorStop(0.5, 'rgba(90,96,122,0.5)'); q.addColorStop(0.53, 'rgba(90,96,122,0.16)'); q.addColorStop(1, 'rgba(90,96,122,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + hw * 0.2, by + hh * 0.1); g.lineTo(x - hw * 0.2, by + hh * 0.1); g.fill(); }
  g.globalCompositeOperation = 'screen'; const LAMP = [[-0.56, 0.2, 0.3], [-0.2, 0.34, 0.42], [0.18, 0.36, 0.46], [0.54, 0.26, 0.34], [-0.8, 0.08, 0.2], [0.82, 0.08, 0.2]]; for (const [u, v, r] of LAMP) { glow(g, X(u), by - hh * v, hw * r, '255,166,78', 0.5, 0.9); glow(g, X(u), by - hh * v * 0.5, hw * r * 0.5, '255,214,140', 0.42, 0.8); }
  g.restore();
  g.strokeStyle = 'rgba(236,232,226,0.5)'; g.lineWidth = Math.max(0.8, U * 0.0018); g.beginPath(); for (let i = 0; i <= 120; i++) g.lineTo(...at(i / 60 - 1, 0)); g.stroke(); // 上の ふち
  g.strokeStyle = 'rgba(255,206,132,0.8)'; g.beginPath(); for (let i = 2; i <= 118; i++) g.lineTo(...at(i / 60 - 1, 1)); g.stroke(); // すその 明かり
  for (const [a, h] of POLE) { const x = X(a), y = top(a); g.strokeStyle = '#2a2a34'; g.lineWidth = Math.max(1, U * 0.004); g.beginPath(); g.moveTo(x, y + U * 0.006); g.lineTo(x + U * 0.002, y - U * 0.034 * (0.6 + h * 0.5)); g.stroke(); } // 柱の 先
  g.lineWidth = Math.max(0.7, U * 0.0014); g.strokeStyle = 'rgba(34,32,42,0.8)'; for (const u of [-0.98, -0.9, -0.76, 0.78, 0.9, 0.98]) { const [x, y] = at(u, u * u > 0.9 ? 0.4 : 1), d = Math.sign(u); g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * hw * 0.12, town + hh * 0.03); g.stroke(); } // はり綱
  glow(g, cx, town, hw * 1.15, '255,170,86', 0.34, 0.2);
  // 谷: 霧と、手前の 丘。道は 手前から、町へ
  const band = (y, h, c, a, s) => { for (let i = 0; i < 16; i++) { const x = R(i, s) * W * 1.3 - W * 0.15; glow(g, x, y + (R(i, s + 1) - 0.5) * h, U * (0.14 + R(i, s + 2) * 0.2), c, a, 0.16); } };
  const v0 = town + hh * 0.02, land = (x, k) => mix(v0, H * 1.02, k) - Math.sin(x / W * 4 + k * 5) * H * 0.012 * (1 + k * 2);
  g.fillStyle = lin(g, v0, H, '#4a4a54', '#323a4a', '#1c2432', '#10151f'); g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += W / 60) g.lineTo(x, land(x, 0.02)); g.lineTo(W + 10, H + 10); g.fill();
  for (let i = 0; i < 130; i++) { const k = R(i, 71) ** 0.8, x = R(i, 72) * W, y = land(x, k), l = U * (0.03 + k * 0.16); g.strokeStyle = i & 1 ? `rgba(150,160,182,${0.1})` : `rgba(6,10,18,${0.2})`; g.lineWidth = U * (0.001 + k * 0.004); g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x, y - l * 0.1, x + l, y + l * 0.04); g.stroke(); }
  const road = (t) => { const k = (1 - t) ** 1.5; return [mix(cx - hw * 0.04, W * (tall ? 0.3 : 0.24), k) + Math.sin(t * 7.4) * W * 0.12 * k ** 0.6 * (1 - k * 0.4), mix(v0 + H * 0.004, H * 0.99, k), mix(0.06, 1, k)]; }; // t 0 … 手前・1 … 町
  { const L = [], Q = []; for (let i = 0; i <= 80; i++) { const [x, y, z] = road(i / 80), w = U * 0.075 * z; L.push([x - w, y]); Q.unshift([x + w, y]); } g.fillStyle = lin(g, v0, H, '#c09468', '#857c78', '#58606e', '#3c4454'); g.globalAlpha = 0.8; g.beginPath(); for (const p of [...L, ...Q]) g.lineTo(p[0], p[1]); g.fill(); g.globalAlpha = 1; }
  band(v0 + H * 0.03, H * 0.03, '206,204,212', 0.3, 81); band(v0 + H * 0.12, H * 0.05, '170,182,204', 0.2, 85);
  for (let i = 0; i < 9; i++) { const d = i & 1 ? 1 : -1, x = W * (0.5 + d * (0.36 + R(i, 91) * 0.16)), y = H * (0.8 + R(i, 92) * 0.2), h = U * (0.12 + R(i, 93) * 0.16), l = (R(i, 94) - 0.5) * 0.3; g.strokeStyle = '#121824'; g.lineCap = 'round'; g.lineWidth = U * 0.007; g.beginPath(); g.moveTo(x, y + h * 0.1); g.lineTo(x + l * h, y - h); g.stroke(); g.lineWidth = U * 0.0036; g.beginPath(); g.moveTo(x + l * h * 0.7 - h * 0.18, y - h * 0.74); g.lineTo(x + l * h * 0.7 + h * 0.18, y - h * 0.68); g.stroke(); } // 手前の 帆柱の かげ
  const q = g.createRadialGradient(cx, by, Math.min(W, H) * 0.4, cx, by, Math.max(W, H) * 0.8); q.addColorStop(0, 'rgba(6,9,18,0)'); q.addColorStop(1, 'rgba(6,9,18,0.62)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  // うごく 物: 霧の 帯 1まい・灯の 光 1まい・帆の 明かり 1まいを 使い回す
  const fog = makeCanvas(512, 96), f = fog.getContext('2d'); for (let i = 0; i < 18; i++) glow(f, 60 + R(i, 101) * 392, 48 + (R(i, 102) - 0.5) * 20, 50 + R(i, 103) * 10, '200,206,220', 0.18, 0.42);
  const lamp = makeCanvas(64, 64), l = lamp.getContext('2d'); glow(l, 32, 32, 32, '255,190,104', 0.9); glow(l, 32, 32, 9, '255,248,220', 1);
  const WALK = [0.42, 0.385, 0.255, 0.22, 0.18], N = WIN.filter((_, i) => i % 7 === 0).slice(0, 14);
  return { base, V: { x: cx, y: by - hh }, road, tick(x, t) {
    x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.12 + 0.07 * Math.sin(t * 0.9); x.drawImage(lamp, cx - hw * 0.9, by - hh * 0.95, hw * 1.8, hh * 1.3); N.forEach(([a, b], i) => { x.globalAlpha = 0.28 + 0.2 * Math.sin(t * (1.6 + i * 0.13) + i * 2); const r = U * 0.012; x.drawImage(lamp, a - r, b - r, r * 2, r * 2); });
    x.globalCompositeOperation = 'source-over'; for (const [k, y, a, w] of [[0.012, v0 + H * 0.02, 0.6, 0.9], [-0.017, v0 + H * 0.13, 0.5, 1.3]]) for (let i = 0; i < 2; i++) { const fw = W * w, p = (((t * k + i * 0.5) % 1) + 1) % 1; x.globalAlpha = a * Math.sin(p * Math.PI); x.drawImage(fog, p * (W + fw) - fw, y - H * 0.05, fw, H * 0.11); }
    WALK.forEach((s, i) => { const u = Math.min(0.96, s + t * 0.012), [a, b, z] = road(u), d = (i % 2 ? 1 : -1) * U * 0.02 * z, h = U * 0.066 * z, px = a + d, py = b - Math.abs(Math.sin(t * 3.4 + i * 1.7)) * h * 0.03; // 後ろすがたの かげと 手の 灯
      x.globalAlpha = 0.92; x.fillStyle = '#171c28'; x.beginPath(); x.ellipse(px, py - h * 0.85, h * 0.12, h * 0.14, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(px - h * 0.2, py - h * 0.62); x.quadraticCurveTo(px - h * 0.1, py - h * 0.8, px, py - h * 0.8); x.quadraticCurveTo(px + h * 0.1, py - h * 0.8, px + h * 0.2, py - h * 0.62); x.lineTo(px + h * 0.17, py - h * 0.03); x.quadraticCurveTo(px, py + h * 0.03, px - h * 0.17, py - h * 0.03); x.fill();
      const lx = px + (i % 2 ? 1 : -1) * h * 0.27, ly = py - h * 0.36, r = Math.max(U * 0.016, h * 0.7) * (1 + 0.05 * Math.sin(t * 5 + i * 3)); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.95; x.drawImage(lamp, lx - r, ly - r, r * 2, r * 2); x.globalAlpha = 0.4; x.drawImage(lamp, lx - r * 1.4, b - r * 0.3, r * 2.8, r * 0.6); x.globalCompositeOperation = 'source-over'; });
    x.restore();
  } };
}
