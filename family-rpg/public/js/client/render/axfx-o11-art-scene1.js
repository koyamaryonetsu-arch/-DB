// 第137回 F（o11）: 敵の うしろの 背景 その1（百鬼夜行の 夜・大会議場・天の川の 空）。256×144、敵の 足もとは y=124
import { scene, S, F, L, el, P, box, poly, alpha, lite, shade, mix, vgrad, rgrad, glowA, at, clip, INK, TAU, starP, crest, hash, softGlow } from './axfx-o11-kit.js';

const rect = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
export function stars(x, n, h, seed = 0, a = 1) { for (let i = 0; i < n; i++) { const r = hash(i * 3 + seed); x.globalAlpha = a * (0.35 + r * 0.65); x.fillStyle = r > 0.8 ? '#ffe8b0' : r > 0.6 ? '#b0d8ff' : '#ffffff'; const s = 0.4 + r * r * 0.8; x.beginPath(); x.arc(hash(i * 7 + seed) * 256, hash(i * 13 + seed) * h, s, 0, TAU); x.fill(); } x.globalAlpha = 1; }
export const twinkle = (x, p, e, n, h, seed = 40) => { x.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const v = Math.sin(p.age / 140 + i * 2.1); if (v < 0.2) continue; softGlow(x, hash(i + seed) * 256, hash(i * 5 + seed) * h, 2.6 * v, '#dff0ff', e * v); } x.globalCompositeOperation = 'source-over'; };
// 山なみ（ぎざぎざ・まるい）
export function ridge(x, y, amp, col, seed = 1, step = 16, soft = true) { x.fillStyle = col; x.beginPath(); x.moveTo(-4, 150); let px = -4, py = y; x.lineTo(px, py); for (let a = -4 + step; a <= 276; a += step) { const ny = y - hash(a * 0.37 + seed) * amp; if (soft) x.quadraticCurveTo(px + step * 0.25, py - amp * 0.2, (px + a) / 2, (py + ny) / 2); else x.lineTo(a, ny); px = a; py = ny; } x.lineTo(270, py); x.lineTo(270, 150); x.closePath(); x.fill(); }

// ── 百鬼夜行の 夜: 大きな 月・とりい・山・ちょうちんの 道
scene('yako', (x) => {
  x.fillStyle = vgrad(x, 0, 100, [[0, '#160a3a'], [0.45, '#3a1a6a'], [0.8, '#8a3a8a'], [1, '#e0708a']]); x.fillRect(0, 0, 256, 144);
  stars(x, 90, 70, 3);
  glowA(x, 128, 52, 84, '#ffd890', 0.75);
  x.fillStyle = rgrad(x, 118, 42, 52, [[0, '#fffdf0'], [0.6, '#ffeaa8'], [1, '#ffc86a']]); x.beginPath(); x.arc(128, 52, 41, 0, TAU); x.fill();
  clip(x, el(128, 52, 41), () => { for (const [a, b, r] of [[112, 40, 8], [140, 62, 11], [146, 36, 5], [118, 70, 6], [128, 52, 4]]) { F(x, el(a, b, r, r * 0.85), 'rgba(226,160,80,0.35)'); F(x, el(a - 0.8, b - 0.8, r * 0.8, r * 0.7), 'rgba(255,236,180,0.35)'); } });
  for (const [a, b, w] of [[40, 34, 60], [206, 46, 70], [180, 24, 44], [84, 74, 56]]) { x.fillStyle = 'rgba(80,30,110,0.55)'; x.beginPath(); x.ellipse(a, b, w / 2, 3, 0, 0, TAU); x.ellipse(a + 10, b - 2.4, w / 3, 2.6, 0, 0, TAU); x.fill(); }
  ridge(x, 88, 22, '#4a2470', 2, 30); ridge(x, 96, 16, '#2e1656', 5, 22);
  // 杉の 林
  x.fillStyle = '#1c0e3c'; for (let i = 0; i < 34; i++) { const a = i * 8 - 4 + hash(i) * 5, h = 14 + hash(i + 9) * 18; if (a > 86 && a < 168) continue; x.beginPath(); x.moveTo(a - 5, 102); x.lineTo(a, 102 - h); x.lineTo(a + 5, 102); x.fill(); }
  x.fillStyle = vgrad(x, 98, 144, [[0, '#2a1450'], [0.4, '#3c1e62'], [1, '#1a0c36']]); x.fillRect(0, 98, 256, 46);
  F(x, P('M108 98 L148 98 L214 144 L42 144 Z'), 'rgba(255,170,110,0.18)'); L(x, P('M114 98 L74 144 M142 98 L182 144'), 'rgba(255,190,130,0.25)', 1);
  // とりい
  const red = '#d83a34';
  S(x, P('M96 60 L101 60 L103 106 L95 106 Z'), red, { d: 1.2 }); S(x, P('M155 60 L160 60 L161 106 L153 106 Z'), red, { d: 1.2 });
  S(x, box(92, 66, 72, 4.6), red, { d: 1 }); S(x, P('M82 50 Q128 57 174 50 L172 57.6 Q128 63 84 57.6 Z'), red, { d: 1.4 }); S(x, P('M80 47 Q128 54 176 47 L175 51 Q128 57.6 81 51 Z'), '#2a1430', { d: 0.8 });
  S(x, box(122, 57, 12, 10, 1), '#2a1430', { d: 0.6 }); at(x, 128, 62, 0.34, () => crest(x, 0, 0, 10)); S(x, box(94, 103, 10, 5, 1), '#2a1430', { d: 0.6 }); S(x, box(152, 103, 10, 5, 1), '#2a1430', { d: 0.6 });
  L(x, P('M103 72 Q128 82 153 72'), '#ffe8b0', 1.6); for (const a of [113, 128, 143]) F(x, P(`M${a - 2} ${77} L${a + 2} ${77} L${a} ${85} Z`), '#fff8e0');
  // 石どうろう と 赤い ちょうちん
  for (const [a, s] of [[62, 1], [194, 1], [26, 1.4], [230, 1.4]]) at(x, a, 112, s, () => { glowA(x, 0, -11, 14, '#ff9a3a', 0.8); S(x, P('M-2 0 L-1.6 -8 L1.6 -8 L2 0 Z'), '#8a80a8', { d: 0.6, lw: 0.6 }); S(x, box(-4, -14, 8, 6, 1), '#ffe08a', { d: 0.6, lw: 0.7 }); S(x, P('M-6 -14 L0 -19 L6 -14 Z'), '#6a6090', { d: 0.6, lw: 0.7 }); });
}, (x, p, e) => {
  twinkle(x, p, e, 14, 44);
  x.globalCompositeOperation = 'lighter'; for (const [a, b, s] of [[62, 101, 12], [194, 101, 12], [26, 97, 17], [230, 97, 17]]) softGlow(x, a, b, s * (1 + 0.12 * Math.sin(p.age / 70 + a)), '#ffa04a', e * 0.5);
});

// ── 国の 大会議場: 半円の せき・柱・シャンデリア・大きな 紋章の 旗
const HEAD = ['#2a2036', '#5a3a26', '#8a8a9a', '#c89a4a', '#3a3a5a', '#e8e8f0', '#7a4a2a'], SUIT = ['#3a4a8a', '#8a2a3a', '#2a6a5a', '#5a3a7a', '#a8762a', '#3a3a4a', '#c84a6a'];
export function mini(x, cx, cy, s, i, up = 0) { // うしろの せきの 人
  at(x, cx, cy, s, () => { F(x, P('M-4 6 Q-4 0 0 0 Q4 0 4 6 Z'), SUIT[i % 7]); F(x, P('M-1 0.4 L0 3 L1 0.4 Z'), '#ffffff'); if (up) { L(x, P(up > 0 ? 'M3 2 L5 -5' : 'M-3 2 L-5 -5'), SUIT[(i) % 7], 1.8); F(x, el(up > 0 ? 5.2 : -5.2, -5.8, 1.1), '#ffdcc0'); } F(x, el(0, -3, 3, 3.2), '#ffdcc0'); F(x, P('M-3.3 -3 Q-3.6 -7 0 -7 Q3.6 -7 3.3 -3 Q2.4 -5 0 -5 Q-2.4 -5 -3.3 -3 Z'), HEAD[(i * 3) % 7]); F(x, el(-1, -2.8, 0.4, 0.55), INK); F(x, el(1, -2.8, 0.4, 0.55), INK); });
}
scene('hall', [(x) => {
  x.fillStyle = vgrad(x, 0, 80, [[0, '#2c1a3e'], [0.6, '#6a3a3a'], [1, '#a8683e']]); x.fillRect(0, 0, 256, 144);
  // まるい 天じょう（光の まど）
  glowA(x, 128, 6, 100, '#ffd890', 0.8);
  for (let i = -5; i <= 5; i++) F(x, poly([[128 + i * 5, -4], [128 + i * 5 + 3, -4], [128 + i * 27 + 9, 34], [128 + i * 27 - 9, 34]]), i % 2 ? 'rgba(255,230,170,0.24)' : 'rgba(120,60,50,0.28)');
  S(x, P('M-4 30 Q128 44 260 30 L260 36 Q128 50 -4 36 Z'), '#e8b04a', { d: 1.2, lw: 0.7 });
  // かべと 大きな 旗
  x.fillStyle = vgrad(x, 36, 84, [[0, '#7a4038'], [1, '#54262e']]); x.fill(P('M-4 36 Q128 50 260 36 L260 90 L-4 90 Z'));
  for (const a of [22, 62, 194, 234]) { S(x, box(a - 6, 38, 12, 50), '#f2dcb0', { gx: [a - 6, a + 6], g: [0, 0], hi: '#fff6dc', lo: '#b08a5a', d: 0 }); L(x, P(`M${a - 3} 42 L${a - 3} 84 M${a} 42 L${a} 84 M${a + 3} 42 L${a + 3} 84`), 'rgba(140,96,60,0.6)', 0.7); S(x, box(a - 8, 36, 16, 5, 1), '#ffd870', { d: 0.8, lw: 0.7 }); S(x, box(a - 8, 84, 16, 5, 1), '#ffd870', { d: 0.8, lw: 0.7 }); }
  S(x, P('M108 40 L148 40 L148 74 L128 82 L108 74 Z'), '#b8202e', { g: [40, 82], hi: '#e84a44', lo: '#7a1226', d: 1.6 }); L(x, P('M110.6 42 L145.4 42 L145.4 72.4 L128 79.4 L110.6 72.4 Z'), '#ffd060', 1); crest(x, 128, 58, 12);
  for (const a of [84, 172]) S(x, P(`M${a - 9} 42 L${a + 9} 42 L${a + 9} 66 L${a} 72 L${a - 9} 66 Z`), '#2a4aa0', { g: [42, 72], hi: '#5a8ae8', lo: '#1a2a6a', d: 1.2 }); for (const a of [84, 172]) S(x, starP(a, 55, 5), '#ffe08a', { d: 0.8, lw: 0.6 });
}, ...[0, 1, 2].map((r) => (x) => {
  // 半円の せき 3だん
  {
    const y0 = 84 + r * 9, n = 15 - r;
    for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, a = 128 + u * (244 + r * 12), b = y0 - Math.cos(u * 2.6) * 6 + 3; mini(x, a, b, 0.95 + r * 0.1, i * 2 + r * 3, (i + r) % 4 === 0 ? (i % 2 ? 1 : -1) : 0); }
    const y = y0 + 5; S(x, P(`M-6 ${y + 3} Q128 ${y - 9} 262 ${y + 3} L262 ${y + 12} Q128 ${y} -6 ${y + 12} Z`), '#8a4a26', { g: [y - 4, y + 12], hi: '#c87a3a', lo: '#5a2a1a', d: 0.8, lw: 0.7 }); L(x, P(`M-6 ${y + 5.4} Q128 ${y - 6.6} 262 ${y + 5.4}`), '#ffd060', 0.6);
  }
}), (x) => {
  // ゆか（赤い じゅうたん）
  x.fillStyle = vgrad(x, 108, 144, [[0, '#a83a30'], [1, '#5a1626']]); x.fill(P('M-4 114 Q128 102 260 114 L260 146 L-4 146 Z')); L(x, P('M-4 117.6 Q128 105.6 260 117.6'), '#ffd060', 1);
  for (let i = 0; i < 9; i++) at(x, 16 + i * 28, 134, 1, () => F(x, poly([[-7, 0], [0, -3], [7, 0], [0, 3]]), 'rgba(255,190,90,0.25)'));
  // シャンデリア
  for (const a of [62, 194]) { L(x, P(`M${a} 0 L${a} 12`), '#ffd060', 1); glowA(x, a, 18, 26, '#ffe8a0', 0.9); S(x, P(`M${a - 11} 16 Q${a} 26 ${a + 11} 16 L${a + 8} 14 L${a - 8} 14 Z`), '#ffd060', { d: 0.8, lw: 0.6 }); for (const b of [-10, -5, 0, 5, 10]) { F(x, el(a + b, 12.4, 1.1, 2), '#fffbe0'); F(x, el(a + b, 21 - Math.abs(b) * 0.3, 0.8, 1.6), '#d8f4ff'); } }
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; for (const a of [62, 194]) softGlow(x, a, 16, 24 + Math.sin(p.age / 120 + a) * 2, '#ffe8a0', e * 0.35); });

// ── 天の川の 空（雲の 上）
scene('tengaku', (x) => {
  x.fillStyle = vgrad(x, 0, 130, [[0, '#050a2a'], [0.5, '#12286a'], [0.82, '#3a6ab8'], [1, '#a8d8f0']]); x.fillRect(0, 0, 256, 144);
  x.save(); x.translate(128, 48); x.rotate(-0.42); for (let i = 0; i < 46; i++) { const a = (hash(i) - 0.5) * 330, b = (hash(i + 50) - 0.5) * 26, r = 10 + hash(i + 90) * 20; glowA(x, a, b, r, ['#6a8aff', '#c89aff', '#8ad8ff', '#ffb8e0'][i % 4], 0.22); } for (let i = 0; i < 260; i++) { const a = (hash(i * 2) - 0.5) * 330, q = hash(i * 5) - 0.5, b = q * Math.abs(q) * 80; x.globalAlpha = 0.4 + hash(i) * 0.6; x.fillStyle = i % 7 ? '#ffffff' : '#ffe0a0'; x.beginPath(); x.arc(a, b, 0.25 + hash(i * 9) * 0.55, 0, TAU); x.fill(); } x.restore(); x.globalAlpha = 1;
  stars(x, 110, 92, 21);
  // 遠くの 雲の 海
  const sea = (y, c0, c1, s, r) => { const B = Array.from({ length: 16 }, (_, i) => [i * 18 - 8 + hash(i + s) * 10, r * (0.7 + hash(i * 3 + s) * 0.6)]); B.forEach(([a, q]) => F(x, el(a, y + 0.4, q, q * 0.62), c1)); B.forEach(([a, q]) => F(x, el(a - q * 0.1, y + 1.8, q * 0.97, q * 0.6), c0)); rect(x, c0, -2, y + 3, 262, 60); B.forEach(([a, q]) => F(x, el(a - q * 0.3, y - q * 0.1, q * 0.4, q * 0.2), 'rgba(255,255,255,0.35)')); };
  sea(98, '#7aa8e8', '#4a78c8', 1, 17); sea(108, '#b0d4fa', '#7aa8e4', 6, 19); sea(122, '#eaf6ff', '#b0d0f4', 11, 22);
  F(x, el(128, 128, 104, 9), 'rgba(90,130,200,0.35)');
}, (x, p, e) => twinkle(x, p, e, 22, 80, 7));
