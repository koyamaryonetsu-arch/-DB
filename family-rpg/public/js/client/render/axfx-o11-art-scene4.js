// 第137回 F（o11）: 伝説の 大技の 背景（夜の 旧校舎・魔界の 空・お笑いの 舞台・光と 闇・白い 会社・かっぱの 池・天の川の 町・竜の 滝・雲の 上の 軍議）
import { scene, art, S, F, L, el, P, box, poly, alpha, lite, shade, mix, vgrad, rgrad, glowA, at, clip, INK, TAU, starP, crest, hash, softGlow, say } from './axfx-o11-kit.js';
import { stars, twinkle, ridge } from './axfx-o11-art-scene1.js';

const puffy = (x, a, b, z, C, B = [[-15, 2, 8], [-6, -3, 10], [6, -4, 10], [16, 1, 8], [0, 4, 9]]) => { B.forEach(([p, q, r]) => F(x, el(a + p * z, b + (q + 1.6) * z, r * z), C[0])); B.forEach(([p, q, r]) => F(x, el(a + p * z, b + q * z, r * z * 0.95), C[1])); B.forEach(([p, q, r]) => F(x, el(a + (p - r * 0.2) * z, b + (q - r * 0.3) * z, r * z * 0.55), C[2])); };
const shadowE = (x, a = 0.28) => F(x, el(128, 126, 94, 8), `rgba(0,0,0,${a})`);

// ── 夜の 旧校舎の 教室（月の 光・黒板・つくえ・おふだ）
scene('kyousitsu', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#1a1236'], [1, '#3e2a5e']]); x.fillRect(0, 0, 256, 144);
  S(x, box(66, 26, 124, 50, 2), '#1f5a4a', { g: [26, 76], hi: '#3a8a6c', lo: '#123a34', d: 1.6 }); L(x, box(66, 26, 124, 50, 2), '#a8703a', 3); L(x, box(64.5, 24.5, 127, 53, 2), INK, 0.8);
  x.globalAlpha = 0.6; crest(x, 128, 50, 17, '#c8f0d8', { soft: true }); x.globalAlpha = 1; for (let i = 0; i < 8; i++) L(x, P(`M${76 + (i % 2) * 86} ${34 + i * 5} l${10 + hash(i) * 10} 0`), 'rgba(220,255,235,0.45)', 0.8); S(x, box(70, 77, 116, 3.6, 1), '#a8703a', { d: 0.5, lw: 0.6 });
  // まど（月）
  for (const a of [6, 206]) { S(x, box(a, 20, 46, 62, 1), '#24346e', { d: 1, lw: 0.9 }); clip(x, box(a, 20, 46, 62, 1), () => { x.fillStyle = vgrad(x, 20, 82, [[0, '#141a4a'], [1, '#6a4a9a']]); x.fillRect(a, 20, 46, 62); if (a < 100) { glowA(x, 30, 40, 30, '#fff0b0', 0.7); F(x, el(30, 40, 11), '#fff4c8'); } else for (const [p, q] of [[214, 40], [236, 30], [228, 62]]) F(x, starP(p, q, 2), '#fff0c0'); for (let i = 0; i < 6; i++) F(x, P(`M${a + i * 9 - 4} 84 L${a + i * 9} ${66 + hash(i + a) * 10} L${a + i * 9 + 5} 84 Z`), '#1a1236'); }); L(x, P(`M${a + 23} 20 L${a + 23} 82 M${a} 51 L${a + 46} 51`), '#8a6a4a', 2); L(x, box(a, 20, 46, 62, 1), '#8a6a4a', 2.4); }
}, (x) => {
  x.fillStyle = vgrad(x, 96, 144, [[0, '#6a4a4a'], [0.4, '#4a3044'], [1, '#1c1230']]); x.fillRect(0, 98, 256, 48); for (let i = 0; i < 9; i++) L(x, P(`M${128 + (i - 4) * 22} 98 L${128 + (i - 4) * 58} 144`), 'rgba(20,8,30,0.5)', 0.9); L(x, P('M0 98 L256 98'), INK, 1);
  F(x, P('M12 98 L52 98 L92 144 L20 144 Z'), 'rgba(255,240,190,0.13)');
  for (const [a, b, z] of [[24, 112, 0.9], [232, 112, 0.9], [60, 104, 0.7], [196, 104, 0.7]]) at(x, a, b, z, () => { L(x, P('M-13 -12 L-14 4 M13 -12 L14 4 M-9 -12 L-9 0 M9 -12 L9 0'), INK, 2.8); L(x, P('M-13 -12 L-14 4 M13 -12 L14 4 M-9 -12 L-9 0 M9 -12 L9 0'), '#8a90a8', 1.4); S(x, P('M-16 -16 L16 -16 L18 -11.6 L-18 -11.6 Z'), '#c88a4a', { d: 0.8, lw: 0.8 }); });
  shadowE(x);
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const u = (p.age / 1700 + hash(i)) % 1; softGlow(x, hash(i + 4) * 256 + Math.sin(u * 7 + i) * 8, 120 - u * 100, 5, i % 2 ? '#b06aff' : '#6ab8ff', e * Math.sin(u * Math.PI) * 0.7); } });
art('ofuda', 14, 28, (x) => { S(x, box(-5, -12, 10, 24, 0.8), '#fff8e0', { d: 0.8, lw: 0.8 }); L(x, box(-3.8, -10.8, 7.6, 21.6, 0.5), '#d8243a', 0.7); F(x, starP(0, -5, 3), '#d8243a'); L(x, P('M0 -1 L0 9 M-2.4 1.4 L2.4 1.4 M-2 4.4 Q0 6.4 2 4.4 M-2 8.6 L2 8.6'), '#d8243a', 0.9); }, 4);

// ── 魔界の 空: 赤い 月・いなずま・うかぶ 岩
scene('makai', [(x) => {
  x.fillStyle = vgrad(x, 0, 110, [[0, '#14041e'], [0.45, '#4a0e4e'], [0.8, '#a8245e'], [1, '#ff7a5a']]); x.fillRect(0, 0, 256, 144);
  glowA(x, 196, 40, 66, '#ff4a5a', 0.7); x.fillStyle = rgrad(x, 188, 32, 34, [[0, '#ffd8c0'], [0.6, '#ff7a6a'], [1, '#c8243e']]); x.fill(el(196, 40, 25)); for (const [a, b, r] of [[186, 34, 5], [204, 48, 7], [206, 28, 3]]) F(x, el(a, b, r), 'rgba(140,20,50,0.35)');
  for (const [a, b, z] of [[30, 16, 1.4], [84, 8, 1.1], [140, 14, 1.2], [236, 12, 1.3], [60, 36, 0.8]]) puffy(x, a, b, z, ['#1c0428', '#3e1048', '#7a2a6a']);
  for (const [a, s] of [[52, 2], [112, 7], [236, 11]]) { let d = `M${a} 14`, px = a, py = 14; for (let i = 0; i < 6; i++) { px += (hash(i + s) - 0.5) * 20; py += 11; d += ` L${px} ${py}`; } L(x, P(d), 'rgba(255,120,220,0.4)', 4); L(x, P(d), '#ffd8f4', 1.1); }
}, (x) => {
  x.fillStyle = '#2e0a38'; for (let i = 0; i < 14; i++) { const a = i * 20 - 6, h = 14 + hash(i + 3) * 40; F(x, P(`M${a - 14} 106 Q${a - 3} ${106 - h * 0.5} ${a + (hash(i) - 0.5) * 8} ${106 - h} Q${a + 4} ${106 - h * 0.5} ${a + 14} 106 Z`), i % 2 ? '#3e1048' : '#2a0834'); }
  for (const [a, b, z] of [[34, 62, 1], [94, 54, 0.6], [228, 78, 0.8]]) at(x, a, b, z, () => { S(x, P('M-22 -4 Q-10 -9 4 -8 Q18 -8 23 -3 L14 6 L6 18 L0 10 L-8 16 L-14 5 Z'), '#5a2a5a', { g: [-8, 18], hi: '#a86a9a', lo: '#260a30', d: 1.6 }); L(x, P('M-20 -4 Q-8 -8 4 -7.4 Q16 -7.4 21 -3'), '#ff9ac8', 1.2); });
  x.fillStyle = vgrad(x, 98, 144, [[0, '#6a1e4a'], [0.4, '#3a0e34'], [1, '#12041a']]); x.beginPath(); x.moveTo(-4, 102); for (let i = 0; i <= 26; i++) x.lineTo(i * 10.4 - 4, 99 + hash(i + 7) * 6); x.lineTo(262, 146); x.lineTo(-4, 146); x.fill();
  for (const d of ['M16 118 L40 122 L54 132 L90 136', 'M240 116 L212 124 L196 132 L160 138', 'M104 128 L128 132 L150 126']) { L(x, P(d), 'rgba(255,80,120,0.4)', 4.4); L(x, P(d), '#ffb0a0', 1.4); } shadowE(x, 0.35);
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; softGlow(x, 196, 40, 44 + 3 * Math.sin(p.age / 130), '#ff5a6a', e * 0.4); });
// 魔界の 気の 玉（青白い 玉・むらさきの 炎・角の ある 星）
art('makaidan', 64, 64, (x) => { glowA(x, 0, 0, 32, '#a05aff', 0.9); for (let i = 0; i < 12; i++) at(x, 0, 0, 1, () => F(x, P(`M-5 -15 Q${-2 + hash(i) * 6} -22 ${2 + hash(i) * 5} ${-25 - hash(i + 4) * 5} Q5 -20 6 -14 Z`), i % 2 ? '#7a2ae8' : '#c06aff'), i * TAU / 12); x.fillStyle = rgrad(x, -4, -5, 24, [[0, '#ffffff'], [0.45, '#b8f4ff'], [0.85, '#4a9aff'], [1, '#5a2ae0']]); x.fill(el(0, 0, 18)); L(x, el(0, 0, 18), '#ffffff', 1.4); S(x, P('M0 -11 L3 -4 L11 -7 L6 1 L8 9 L0 5 L-8 9 L-6 1 L-11 -7 L-3 -4 Z'), '#ffe25a', { d: 1.2, lw: 1, line: '#3a1a8a' }); F(x, el(0, 0, 2.6), '#c82a5a'); }, 4);

// ── お笑いの 舞台: 赤い まく・金の びょうぶ・ライト・ちょうちん
scene('warai', [(x) => {
  x.fillStyle = vgrad(x, 0, 110, [[0, '#ffb02a'], [1, '#fff0a0']]); x.fillRect(0, 0, 256, 144);
  for (let i = 0; i < 24; i++) F(x, poly([[128, 66], [128 + Math.cos(i * TAU / 24) * 220, 66 + Math.sin(i * TAU / 24) * 220], [128 + Math.cos((i + 0.5) * TAU / 24) * 220, 66 + Math.sin((i + 0.5) * TAU / 24) * 220]]), i % 2 ? 'rgba(255,110,60,0.55)' : 'rgba(255,220,90,0.6)');
  // びょうぶ
  for (let i = 0; i < 8; i++) S(x, P(`M${32 + i * 24} ${i % 2 ? 40 : 44} L${56 + i * 24} ${i % 2 ? 44 : 40} L${56 + i * 24} ${i % 2 ? 106 : 102} L${32 + i * 24} ${i % 2 ? 102 : 106} Z`), i % 2 ? '#ffe27a' : '#ffd04a', { d: 1, lw: 0.8 }); L(x, P('M32 96 Q70 70 104 92 Q140 60 176 90 Q204 74 224 92'), 'rgba(200,90,30,0.5)', 2); for (const [a, b] of [[62, 64], [190, 66], [96, 56], [164, 54]]) { F(x, starP(a, b, 5), '#ff7a5a'); }
}, (x) => {
  // まく
  const cur = (s) => { x.save(); if (s < 0) { x.translate(256, 0); x.scale(-1, 1); } S(x, P('M-4 -4 L58 -4 Q56 40 34 70 Q26 84 28 112 L-4 116 Z'), '#c8202e', { gx: [0, 56], g: [0, 0], hi: '#ff5a4a', lo: '#8a1020', d: 2 }); for (const d of ['M12 -4 Q14 50 8 114', 'M28 -4 Q28 46 16 112', 'M44 -4 Q40 40 24 84']) L(x, P(d), 'rgba(90,6,20,0.55)', 2.2); S(x, P('M4 72 Q24 80 38 66 L36 72 Q22 86 3 79 Z'), '#ffd83a', { d: 0.8, lw: 0.8 }); x.restore(); }; cur(1); cur(-1);
  S(x, P('M-4 -4 L260 -4 L260 14 ' + Array.from({ length: 10 }, (_, i) => `Q${247 - i * 26} 28 ${234 - i * 26} 14`).join(' ') + ' Z'), '#e02a34', { d: 1.6 }); for (let i = 0; i < 10; i++) F(x, starP(247 - i * 26, 13, 3.4), '#ffd83a');
  for (const a of [70, 104, 152, 186]) at(x, a, 34, 0.9, () => { L(x, P('M0 -14 L0 -8'), INK, 1); S(x, el(0, 0, 7, 8), '#ff5a3a', { d: 1.2, lw: 0.9 }); L(x, P('M-6.6 -3 Q0 -1 6.6 -3 M-6.6 3 Q0 5 6.6 3'), 'rgba(140,20,20,0.5)', 0.7); F(x, starP(0, 0.4, 3.4), '#fff0a0'); S(x, box(-3.4, -9, 6.8, 2, 0.4), '#2a2036', { d: 0.3, lw: 0.4 }); });
  x.fillStyle = vgrad(x, 106, 144, [[0, '#e8a04a'], [0.5, '#c87830'], [1, '#7a3e1a']]); x.fillRect(-2, 106, 260, 40); for (let i = 0; i < 11; i++) L(x, P(`M${128 + (i - 5) * 24} 106 L${128 + (i - 5) * 40} 144`), 'rgba(110,50,20,0.5)', 0.9); L(x, P('M0 106.4 L256 106.4'), INK, 1); shadowE(x, 0.22);
}], null);
// 大きな テレビ（わらう 太陽の 顔）
art('tv', 116, 100, (x) => {
  L(x, P('M-14 -38 L-30 -50 M10 -38 L28 -50'), INK, 4); L(x, P('M-14 -38 L-30 -50 M10 -38 L28 -50'), '#c8d0e0', 2.2); S(x, el(-30, -47, 2.6), '#ff5a4a', { d: 0.6, lw: 0.8 }); S(x, el(28, -47, 2.6), '#ff5a4a', { d: 0.6, lw: 0.8 });
  S(x, P('M-34 40 L-38 49 L-30 49 L-26 40 Z M34 40 L38 49 L30 49 L26 40 Z'), '#7a4a2a', { d: 0.6 }); S(x, box(-54, -38, 108, 80, 9), '#d8743a', { g: [-38, 42], hi: '#ffb06a', lo: '#9a4420', d: 2.6, lw: 1.2 }); S(x, box(-48, -32, 78, 66, 10), '#2a2036', { d: 1 }); x.fillStyle = rgrad(x, -9, 0, 50, [[0, '#fffbe0'], [1, '#7ad8ff']]); x.fill(box(-45, -29, 72, 60, 9));
  clip(x, box(-45, -29, 72, 60, 9), () => { for (let i = 0; i < 14; i++) at(x, -9, 1, 1, () => F(x, P('M-3 -21 L0 -28 L3 -21 Z'), i % 2 ? '#ff9a2a' : '#ffd83a'), i * TAU / 14); });
  S(x, el(-9, 1, 20), '#ffd83a', { d: 2.4 }); L(x, P('M-20 -4 Q-16 -10 -12 -4 M-6 -4 Q-2 -10 2 -4'), INK, 2); F(x, P('M-21 3 Q-9 7 3 3 Q2 17 -9 17 Q-20 17 -21 3 Z'), INK); F(x, P('M-19 5 Q-9 8 1 5 L0.4 8 Q-9 10 -18.6 8 Z'), '#ffffff'); F(x, el(-9, 14, 6, 3), '#ff5a6a'); F(x, el(-24, 2, 3.4, 2), 'rgba(255,90,70,0.6)'); F(x, el(6, 2, 3.4, 2), 'rgba(255,90,70,0.6)'); S(x, P('M-27 -5 Q-31 0 -28 3 Q-25 1 -27 -5 Z M9 -5 Q13 0 10 3 Q7 1 9 -5 Z'), '#8ae0ff', { d: 0.4, lw: 0.7 });
  L(x, P('M-40 -22 Q-34 -27 -24 -26'), 'rgba(255,255,255,0.8)', 2); for (const b of [-20, -4]) { S(x, el(41, b, 6), '#ffe08a', { d: 1, lw: 0.9 }); L(x, P(`M41 ${b - 4} L41 ${b}`), INK, 1.4); } for (let i = 0; i < 4; i++) L(x, P(`M36 ${12 + i * 5} L46 ${12 + i * 5}`), '#7a3a1a', 1.6);
}, 4);
art('sensu', 60, 40, (x) => { for (let i = 0; i < 7; i++) at(x, 0, 16, 1, () => S(x, P('M-1.4 0 L-7.4 -29 L7.4 -29 L1.4 0 Z'), i % 2 ? '#ffffff' : '#ff4a4a', { d: 0.6, lw: 0.8 }), (i - 3) * 0.36); F(x, el(0, -2, 9), '#ffd83a'); L(x, el(0, -2, 9), INK, 0.8); F(x, starP(0, -1.6, 6), '#ff5a3a'); S(x, el(0, 16, 2.6), '#7a4a2a', { d: 0.5, lw: 0.7 }); }, 4);

// ── 光と 闇: 左は 光の 雲と 神殿、右は 闇と 月
scene('meian', [(x) => {
  const g = x.createLinearGradient(60, 0, 196, 0); [[0, '#ffc94a'], [0.3, '#ffe08a'], [0.44, '#ffeec8'], [0.52, '#b8a0d8'], [0.64, '#3a1e6e'], [1, '#0c0420']].forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 256, 144);
  glowA(x, 34, 32, 46, '#fff6d8', 0.7); F(x, el(34, 32, 17), '#fffbe8'); for (let i = 0; i < 16; i++) at(x, 34, 32, 1, () => F(x, P('M-2.6 -20 L0 -29 L2.6 -20 Z'), '#fffbe8'), i * TAU / 16);
  x.save(); x.beginPath(); x.rect(136, 0, 120, 104); x.clip(); for (let i = 0; i < 60; i++) { x.globalAlpha = 0.4 + hash(i) * 0.6; F(x, el(136 + hash(i * 3) * 120, hash(i * 7) * 90, 0.3 + hash(i * 5) * 0.8), '#e8d8ff'); } x.restore(); x.globalAlpha = 1; glowA(x, 222, 32, 40, '#a06aff', 0.6); F(x, el(222, 32, 17), '#e0d0ff'); F(x, el(215, 28, 15.4), '#1c0c3c');
  for (const [a, b, z] of [[24, 84, 1.5], [70, 90, 1.2], [104, 94, 0.9]]) puffy(x, a, b, z, ['#e0b87a', '#fff0d0', '#ffffff']); for (const [a, b, z] of [[156, 94, 0.9], [192, 90, 1.2], [236, 86, 1.5]]) puffy(x, a, b, z, ['#0c0420', '#2a1258', '#5a34a0']);
}, (x) => {
  for (const [a, c0, c1, h] of [[14, '#fffaf0', '#ffd83a', 50], [46, '#fffaf0', '#ffd83a', 40], [210, '#3e2a6e', '#a06aff', 40], [242, '#3e2a6e', '#a06aff', 50]]) { S(x, box(a - 5, 104 - h, 10, h), c0, { gx: [a - 5, a + 5], g: [0, 0], d: 0.4, lw: 0.8 }); S(x, box(a - 7.4, 101 - h, 14.8, 5, 1), c1, { d: 0.7, lw: 0.7 }); S(x, box(a - 7.4, 101, 14.8, 5, 1), c1, { d: 0.7, lw: 0.7 }); L(x, P(`M${a - 2} ${108 - h} L${a - 2} 100 M${a + 2} ${108 - h} L${a + 2} 100`), alpha(shade(c0, 0.5), 0.5), 0.7); }
  const g = x.createLinearGradient(70, 0, 186, 0); [[0, '#ffe2a0'], [0.45, '#c8b0d0'], [0.6, '#4a2a7e'], [1, '#160834']].forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(-2, 103, 260, 43); L(x, P('M0 103.4 L256 103.4'), 'rgba(40,20,70,0.7)', 1); for (let i = 0; i < 9; i++) L(x, P(`M${128 + (i - 4) * 26} 103 L${128 + (i - 4) * 62} 144`), 'rgba(90,60,120,0.3)', 0.9); L(x, P('M0 114 L256 114 M0 128 L256 128'), 'rgba(90,60,120,0.25)', 0.8); shadowE(x, 0.2);
}], null);
const blade = (x, w, len, c0, c1, c2, gd, gem) => {
  S(x, P(`M0 ${-len} L${w} ${-len + w * 2.2} L${w * 0.82} 0 L${-w * 0.82} 0 L${-w} ${-len + w * 2.2} Z`), c0, { gx: [-w, w], g: [0, 0], hi: c1, lo: c2, d: w * 0.16, lw: 1.2 }); F(x, P(`M0 ${-len + 4} L${w * 0.2} 0 L${-w * 0.2} 0 Z`), alpha(c1, 0.9)); L(x, P(`M0 ${-len + 6} L0 0`), alpha(c2, 0.6), 0.8);
  S(x, P(`M${-w * 2.6} -3 Q${-w} 3 0 1 Q${w} 3 ${w * 2.6} -3 L${w * 2.1} 6 Q0 9 ${-w * 2.1} 6 Z`), gd, { d: 1.2, lw: 1.1 }); S(x, box(-w * 0.3, 6, w * 0.6, w * 2.4, 1), '#4a2a5a', { d: 0.6, lw: 0.9 }); S(x, el(0, 8 + w * 2.6, w * 0.5), gd, { d: 0.8, lw: 0.9 }); S(x, el(0, 2.6, w * 0.56), gem, { d: 0.9, lw: 0.9 }); F(x, starP(0, 2.8, w * 0.36), '#ffffff');
};
art('sword_light', 50, 96, (x) => { glowA(x, 0, -10, 24, '#fff0a0', 0.6); x.translate(0, 26); blade(x, 7, 70, '#fff2c0', '#ffffff', '#ffc84a', '#ffd83a', '#5ac8ff'); }, 4);
art('sword_dark', 50, 96, (x) => { glowA(x, 0, -10, 24, '#a05aff', 0.7); x.translate(0, 26); blade(x, 7, 70, '#5a34a8', '#c8a0ff', '#1a0838', '#8a90b0', '#ff3a6a'); }, 4);
art('sword_giant', 110, 220, (x) => { x.translate(0, 74); for (const [a, c] of [[-1, '#ffe27a'], [1, '#8a4aff']]) F(x, P(`M0 -178 Q${a * 34} -90 ${a * 26} 0 L0 0 Z`), alpha(c, 0.35)); blade(x, 17, 176, '#fff0c0', '#ffffff', '#6a3ad8', '#ffd83a', '#ff4a7a'); clip(x, P('M0 -174 L15 -138 L13 0 L0 0 Z'), () => { x.fillStyle = vgrad(x, -174, 0, [[0, 'rgba(160,100,255,0.75)'], [1, 'rgba(60,20,140,0.85)']]); x.fillRect(0, -180, 20, 180); }); L(x, P('M0 -166 L0 -4'), '#ffffff', 1.6); crest(x, 0, -30, 9); }, 3);

// ── 白い 会社: 朝の 光・まっ白な ビル・屋上の 星・さくら並木
scene('kaisha', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#4aa8f0'], [0.6, '#a8e0ff'], [1, '#fff6d8']]); x.fillRect(0, 0, 256, 144); glowA(x, 128, 30, 110, '#fffbe0', 0.8);
  for (const [a, b, z] of [[30, 24, 1.2], [84, 44, 0.7], [208, 22, 1.2], [240, 48, 0.8]]) puffy(x, a, b, z, ['#a8c8ec', '#e8f4ff', '#ffffff']);
  for (let i = 0; i < 20; i++) { const h = 14 + hash(i + 3) * 26; S(x, box(i * 13.4 - 4, 102 - h, 12, h + 4), ['#b8d4ee', '#c8def4', '#a8c8e4'][i % 3], { d: 0.8, lw: 0.5, line: '#7a9ac0' }); }
}, (x) => {
  const g = [82, 174]; S(x, box(82, 20, 92, 86, 2), '#ffffff', { gx: g, g: [0, 0], hi: '#ffffff', lo: '#c8d8f0', d: 2, lw: 1.1 });
  for (let r = 0; r < 7; r++) for (let i = 0; i < 7; i++) { if (r > 4 && i > 1 && i < 5) continue; const a = 87 + i * 12, b = 26 + r * 10.6; S(x, box(a, b, 9.4, 7.4, 0.6), '#7ad0ff', { d: 0.5, lw: 0.6 }); F(x, P(`M${a + 1} ${b + 6.6} L${a + 4} ${b + 0.8} L${a + 6} ${b + 0.8} L${a + 3} ${b + 6.6} Z`), 'rgba(255,255,255,0.8)'); }
  S(x, box(108, 80, 40, 26, 1), '#e8f4ff', { d: 1, lw: 0.9 }); L(x, P('M128 80 L128 106'), INK, 0.9); S(x, P('M102 76 L154 76 L150 82 L106 82 Z'), '#3a9ae8', { d: 0.8, lw: 0.9 }); for (const [a, b] of [[114, 20], [142, 20]]) L(x, P(`M${a} ${b} L128 6`), '#8aa4c8', 1.4); S(x, starP(128, 6, 11), '#ffe04a', { d: 1.8, lw: 1.1 });
  x.fillStyle = vgrad(x, 104, 144, [[0, '#a8e07a'], [0.4, '#7ac85a'], [1, '#3a8a4a']]); x.fillRect(-2, 105, 260, 40); F(x, P('M112 105 L144 105 L186 146 L70 146 Z'), '#f4ecd8'); L(x, P('M112 105 L70 146 M144 105 L186 146'), '#c8b898', 1);
  for (const [a, z] of [[20, 1], [52, 0.75], [204, 0.75], [236, 1]]) at(x, a, 110, z, () => { S(x, P('M-2.4 0 L-1.6 -18 L1.6 -18 L2.4 0 Z'), '#8a5a3a', { d: 0.5, lw: 0.7 }); puffy(x, 0, -24, 0.9, ['#2a8a4a', '#5ac86a', '#b0f08a']); }); shadowE(x, 0.16);
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; softGlow(x, 128, 6, 26 + 4 * Math.sin(p.age / 90), '#fff6b0', e * 0.7); });
art('clock5', 60, 66, (x) => { S(x, el(0, 0, 26), '#3a9ae8', { d: 2.4, lw: 1.2 }); S(x, el(0, 0, 21.4), '#ffffff', { d: 1.6, lw: 1 }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; L(x, P(`M${Math.cos(a) * 17} ${Math.sin(a) * 17} L${Math.cos(a) * 19.6} ${Math.sin(a) * 19.6}`), INK, i % 3 ? 0.9 : 2); } L(x, P('M0 0 L0 -16'), INK, 2.4); L(x, P('M0 0 L5.6 9.8'), '#e8343a', 3); S(x, el(0, 0, 2.6), '#ffd83a', { d: 0.5, lw: 0.8 }); S(x, P('M-22 -20 Q-28 -30 -16 -29 Z M22 -20 Q28 -30 16 -29 Z'), '#ffd83a', { d: 0.8, lw: 1 }); }, 4);
art('bigstar', 90, 90, (x) => { glowA(x, 0, 0, 45, '#fff6c0', 1); S(x, starP(0, 2, 36, 0.5), '#ffffff', { d: 4, lw: 1.6, lo: '#ffd86a' }); clip(x, starP(0, 2, 36, 0.5), () => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; F(x, poly([[0, 2], [Math.cos(a) * 36, 2 + Math.sin(a) * 36], [Math.cos(a + TAU / 10) * 18, 2 + Math.sin(a + TAU / 10) * 18]]), 'rgba(255,216,90,0.45)'); } }); L(x, P('M-6 -2 Q-3.6 -5 -1.4 -2 M4 -2 Q6.4 -5 8.6 -2 M-4 6 Q1.4 12 7 6'), '#c87a1a', 1.8); F(x, el(-9, 3, 2.6, 1.6), 'rgba(255,120,110,0.7)'); F(x, el(12, 3, 2.6, 1.6), 'rgba(255,120,110,0.7)'); }, 4);

// ── かっぱの 池: 竹林・はすの 葉・石どうろう
scene('ike', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#8ae8d0'], [0.6, '#d8ffd8'], [1, '#fffbd8']]); x.fillRect(0, 0, 256, 144); glowA(x, 128, 50, 100, '#ffffe8', 0.8); ridge(x, 88, 26, '#a8e0c0', 4, 34); ridge(x, 98, 16, '#7ac8a0', 8, 26);
  for (let i = 0; i < 22; i++) { const a = i < 11 ? i * 7.6 - 4 : 180 + (i - 11) * 7.6, c = ['#3a9a5a', '#5ab86a', '#2a7a4e'][i % 3]; L(x, P(`M${a} 108 Q${a + 2} 50 ${a + (hash(i) - 0.5) * 12} -6`), INK, 4.6); L(x, P(`M${a} 108 Q${a + 2} 50 ${a + (hash(i) - 0.5) * 12} -6`), c, 3.2); for (let q = 0; q < 6; q++) { const b = 98 - q * 18 - hash(i) * 8; L(x, P(`M${a - 1.6} ${b} L${a + 2.4} ${b}`), shade(c, 0.4), 0.9); } }
  for (let i = 0; i < 40; i++) { const a = hash(i) * (i % 2 ? 90 : -90) + (i % 2 ? -4 : 260), b = hash(i + 9) * 60; at(x, a, b, 1, () => F(x, P('M0 0 Q6 -3 13 0 Q6 3 0 0 Z'), i % 3 ? '#6ad07a' : '#a8f09a'), hash(i + 5) * 6); }
}, (x) => {
  x.fillStyle = vgrad(x, 98, 144, [[0, '#7ae0d8'], [0.4, '#3aa8b8'], [1, '#1a5a7a']]); x.fillRect(-2, 100, 260, 46); for (let i = 0; i < 24; i++) L(x, P(`M${hash(i) * 256} ${104 + hash(i + 3) * 38} l${8 + hash(i + 5) * 14} 0`), 'rgba(255,255,255,0.45)', 0.8);
  F(x, P('M-4 100 Q40 96 60 104 Q40 112 -4 112 Z M260 100 Q216 96 196 104 Q216 112 260 112 Z'), '#6ab85a'); L(x, P('M-4 112 Q40 112 60 104 M260 112 Q216 112 196 104'), INK, 0.9);
  S(x, el(128, 124, 98, 10), '#4ab86a', { d: 1.6, lw: 1 }); L(x, P('M128 124 L40 122 M128 124 L216 122 M128 124 L70 131 M128 124 L186 131 M128 124 L84 117 M128 124 L172 117'), 'rgba(30,110,70,0.5)', 1);
  for (const [a, b, z] of [[22, 134, 1], [234, 136, 1.1], [16, 118, 0.6], [242, 119, 0.6]]) at(x, a, b, z, () => { S(x, el(0, 2, 15, 4), '#4ab86a', { d: 0.8, lw: 0.8 }); for (let i = 0; i < 7; i++) at(x, 0, 0, 1, () => S(x, P('M0 1 Q-4 -5 0 -11 Q4 -5 0 1 Z'), i % 2 ? '#ffb0d8' : '#ff8ac0', { d: 0.6, lw: 0.6 }), (i - 3) * 0.42); });
}], null);
// 大きな 赤い 花の 花びら（ねもとが 下の まん中）と しべ
art('hana_petal', 46, 74, (x) => {
  const q = P('M0 37 Q-9 22 -18 4 Q-27 -20 -10 -34 Q-3 -37 0 -31 Q3 -37 10 -34 Q27 -20 18 4 Q9 22 0 37 Z');
  S(x, q, '#ee2a3e', { g: [-36, 37], hi: '#ff7a6e', lo: '#9a0c30', d: 3, lw: 1.3, line: '#5a0820' });
  clip(x, q, () => { for (let i = -3; i <= 3; i++) L(x, P(`M0 36 Q${i * 4} 8 ${i * 6.4} -30`), i % 2 ? 'rgba(130,6,40,0.35)' : 'rgba(255,190,170,0.4)', i ? 0.9 : 1.6); F(x, el(-7, -18, 5, 12, 0.3), 'rgba(255,220,200,0.32)'); });
}, 4);
art('hana_core', 44, 44, (x) => { glowA(x, 0, 0, 22, '#fff0a0', 0.8); for (let i = 0; i < 16; i++) at(x, 0, 0, 1, () => { L(x, P('M0 0 Q2 -9 0 -16'), '#ffd84a', 1.1); S(x, el(0, -17, 1.9, 2.3), '#fff27a', { d: 0.5, lw: 0.6, line: '#a8641a' }); }, i * TAU / 16 + (i % 2) * 0.06); S(x, el(0, 0, 8.6), '#ffd23a', { d: 1.6, lw: 1, line: '#a8641a' }); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Math.sqrt(i) * 1.9; F(x, el(Math.cos(a) * r, Math.sin(a) * r, 0.9), '#c87a1a'); } }, 4);
const flower = (x, n, r, w, c, c2, core, o = {}) => { for (let i = 0; i < n; i++) at(x, 0, 0, 1, () => { S(x, P(`M0 0 Q${-w} ${-r * 0.45} ${o.notch ? -w * 0.5 : 0} ${-r} ${o.notch ? `L0 ${-r * 0.84} L${w * 0.5} ${-r}` : ''} Q${w} ${-r * 0.45} 0 0 Z`), i % 2 ? c : c2, { d: 1.4, lw: 1.1 }); }, i * TAU / n); S(x, el(0, 0, r * 0.24), core, { d: 1, lw: 1 }); };
art('fl_bara', 56, 56, (x) => { for (const [n, r, w, c, rot] of [[7, 25, 13, '#c81a34', 0], [6, 19, 11, '#e83a4a', 0.4], [5, 13, 8, '#ff6a6a', 0.9], [4, 7.6, 5, '#ff9a90', 0.2]]) for (let i = 0; i < n; i++) at(x, 0, 0, 1, () => S(x, P(`M0 0 Q${-w} ${-r * 0.4} ${-w * 0.7} ${-r * 0.86} Q0 ${-r * 1.16} ${w * 0.7} ${-r * 0.86} Q${w} ${-r * 0.4} 0 0 Z`), c, { d: 1.2, lw: 0.9 }), rot + i * TAU / n); F(x, el(0, 0, 2.4), '#8a1024'); }, 4);
art('fl_tougarashi', 56, 56, (x) => { for (let i = 0; i < 8; i++) at(x, 0, 0, 1, () => { S(x, P('M-4.6 -8 Q-6 -18 1 -27 Q3.4 -18 4.6 -8 Q0 -5 -4.6 -8 Z'), i % 2 ? '#ff3a1a' : '#ff6a1a', { d: 1.4, lw: 1 }); F(x, P('M-2.4 -10 Q-3 -16 -0.6 -21 Q-0.4 -15 -1 -10 Z'), 'rgba(255,240,190,0.8)'); S(x, P('M-4.6 -8.6 Q0 -11 4.6 -8.6 L3 -4 L-3 -4 Z'), '#4ab84a', { d: 0.6, lw: 0.8 }); }, i * TAU / 8); S(x, el(0, 0, 6), '#ffe04a', { d: 1, lw: 1 }); }, 4);
art('fl_sakura', 56, 56, (x) => { flower(x, 5, 26, 14, '#ffb8d8', '#ffa0cc', '#ffe04a', { notch: 1 }); for (let i = 0; i < 10; i++) at(x, 0, 0, 1, () => { L(x, P('M0 -5 L0 -13'), '#e8508a', 0.8); F(x, el(0, -13.6, 1.3), '#ffe04a'); }, i * TAU / 10); }, 4);
art('fl_ninniku', 56, 56, (x) => { for (let i = 0; i < 6; i++) at(x, 0, 0, 1, () => { S(x, P('M0 -2 Q-11 -8 -7 -18 Q-3 -24 0 -27 Q3 -24 7 -18 Q11 -8 0 -2 Z'), '#fffaf0', { d: 1.8, lw: 1.1, lo: '#c8a8d8' }); L(x, P('M0 -5 Q-3 -14 0 -24 M-3 -7 Q-6 -14 -3 -20 M3 -7 Q6 -14 3 -20'), 'rgba(180,130,190,0.6)', 0.8); }, i * TAU / 6); S(x, el(0, 0, 6.6), '#c8f08a', { d: 1, lw: 1 }); }, 4);

// ── 天の川の 夜と 江戸の 町
scene('amanogawa', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#040a2e'], [0.6, '#142a6e'], [1, '#3a5aa8']]); x.fillRect(0, 0, 256, 144); stars(x, 110, 90, 77);
  // 天の川（上から まん中へ おりる 光の 川）
  for (let i = 0; i < 70; i++) { const u = hash(i), a = lerpX(u) + (hash(i + 90) - 0.5) * 46, b = -4 + u * 66; glowA(x, a, b, 7 + hash(i + 40) * 12, ['#6ac8ff', '#a8a0ff', '#e8f8ff', '#8affea'][i % 4], 0.24); } for (let i = 0; i < 220; i++) { const u = hash(i * 1.7), q = hash(i + 33) - 0.5; x.globalAlpha = 0.5 + hash(i) * 0.5; F(x, el(lerpX(u) + q * Math.abs(q) * 110, -4 + u * 68, 0.3 + hash(i * 9) * 0.7), i % 6 ? '#ffffff' : '#fff0a0'); } x.globalAlpha = 1;
}, (x) => {
  ridge(x, 94, 12, '#0e1c4e', 12, 30);
  for (let i = 0; i < 15; i++) { const a = i * 19 - 6, b = 104 - (i % 3) * 2, w = 20 + hash(i) * 6; S(x, box(a - w / 2, b - 13, w, 16), '#2e3266', { d: 0.7, lw: 0.6 }); for (let q = 0; q < 2; q++) if (hash(i + q * 4) > 0.3) F(x, box(a - 6 + q * 7, b - 9, 4.6, 5, 0.4), '#ffd070'); S(x, P(`M${a - w / 2 - 4} ${b - 12} L${a - w / 2 + 2} ${b - 20} L${a + w / 2 - 2} ${b - 20} L${a + w / 2 + 4} ${b - 12} Z`), '#1a1e4a', { d: 0.6, lw: 0.6 }); }
  at(x, 36, 104, 1, () => { L(x, P('M-8 0 L-4 -52 M8 0 L4 -52 M-7 -14 L7 -14 M-6 -28 L6 -28'), INK, 3); L(x, P('M-8 0 L-4 -52 M8 0 L4 -52 M-7 -14 L7 -14 M-6 -28 L6 -28'), '#8a5a3a', 1.6); S(x, P('M-10 -52 L0 -62 L10 -52 Z'), '#2a2a5a', { d: 0.6, lw: 0.8 }); S(x, P('M-3 -50 L3 -50 L4 -44 L-4 -44 Z'), '#ffd83a', { d: 0.5, lw: 0.7 }); });
  x.fillStyle = vgrad(x, 102, 144, [[0, '#4a4a86'], [0.4, '#2e2e62'], [1, '#101236']]); x.fillRect(-2, 105, 260, 40); L(x, P('M0 105.4 L256 105.4'), '#7a80c8', 0.9); shadowE(x, 0.3);
}], (x, p, e) => twinkle(x, p, e, 20, 80, 15));
function lerpX(u) { return 214 - u * 96 + Math.sin(u * 5) * 12; }
art('matoi', 66, 104, (x) => {
  L(x, P('M0 -10 L0 50'), INK, 5); L(x, P('M0 -10 L0 50'), '#e8c070', 3); for (let i = 0; i < 11; i++) { const a = (i - 5) * 0.2; at(x, 0, -8, 1, () => { const q = P(`M-2.4 0 Q${-3 + (i % 2) * 6} 17 -1 33 L3 33 Q${2 + (i % 2) * 5} 17 2.4 0 Z`); S(x, q, i % 2 ? '#ffffff' : '#ff4a3a', { d: 0.7, lw: 0.9 }); }, a); } S(x, box(-17, -13, 34, 6, 2), '#2a2a5a', { d: 0.8, lw: 1 });
  S(x, el(0, -30, 17), '#ffffff', { d: 2.4, lw: 1.3 }); L(x, el(0, -30, 13.4), '#e8343a', 2.2); S(x, P('M0 -41 C3 -35 8 -33 7 -27 C6.4 -22 3 -20.6 0 -20.6 C-3 -20.6 -7 -22 -7 -27 C-7 -31 -3 -32 -2.6 -36 C-1.4 -35 -0.6 -38 0 -41 Z'), '#3a9aff', { d: 1, lw: 0.9 }); F(x, starP(0, -27, 3.6), '#ffffff'); S(x, el(0, -48, 3), '#ffd83a', { d: 0.6, lw: 0.9 });
}, 4);

// ── 竜の 滝: 朝やけの 深い 谷・大きな 滝・もみじ
scene('taki', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#2a1a5e'], [0.45, '#8a3a8a'], [0.8, '#ffa06a'], [1, '#ffe8b0']]); x.fillRect(0, 0, 256, 144); glowA(x, 128, 70, 90, '#fff0b0', 0.7); for (const [a, b, z] of [[100, 18, 0.8], [160, 28, 0.9]]) puffy(x, a, b, z, ['#8a4a8a', '#e88a8a', '#ffd0a8']);
  // 滝
  x.fillStyle = vgrad(x, 24, 112, [[0, '#ffffff'], [0.4, '#a8e8ff'], [1, '#e8fbff']]); x.fill(P('M104 24 Q128 18 152 24 L160 112 L96 112 Z')); for (let i = 0; i < 12; i++) L(x, P(`M${106 + i * 4} ${26 + hash(i) * 20} L${101 + i * 5} ${84 + hash(i + 4) * 24}`), i % 2 ? 'rgba(60,140,220,0.5)' : 'rgba(255,255,255,0.9)', 1.6);
}, (x) => {
  const cl = (s) => { x.save(); if (s < 0) { x.translate(256, 0); x.scale(-1, 1); } S(x, P('M-4 -4 L58 -4 L70 12 L64 26 L84 34 L104 24 L108 44 L98 58 L106 76 L96 92 L100 112 L-4 112 Z'), '#6a4a6e', { gx: [0, 104], g: [0, 0], hi: '#4a3060', lo: '#b87a7a', d: 2.4, lw: 1.1 }); L(x, P('M20 0 L26 30 L14 60 L24 108 M48 8 L54 40 L44 70 L56 108 M78 36 L82 62 L74 88 L80 110'), 'rgba(30,14,46,0.5)', 1.5); L(x, P('M84 34 L104 24 M64 26 L58 40'), 'rgba(255,220,180,0.7)', 1.2); for (const [a, b, z] of [[12, 30, 0.9], [44, 20, 0.7], [30, 66, 0.8], [70, 46, 0.6], [8, 90, 0.9]]) puffy(x, a, b, z, ['#8a1a2a', '#e8503a', '#ffb04a']); x.restore(); }; cl(1); cl(-1);
  x.fillStyle = vgrad(x, 106, 144, [[0, '#a8e4f0'], [0.35, '#4a9ac8'], [1, '#1e3a6e']]); x.fillRect(-2, 110, 260, 36); for (let i = 0; i < 14; i++) F(x, el(86 + i * 6.4, 111 + hash(i) * 4, 5 + hash(i + 2) * 5, 3), 'rgba(255,255,255,0.85)');
  S(x, P('M20 122 Q60 113 128 114 Q196 113 236 122 Q240 134 128 137 Q16 134 20 122 Z'), '#9a8494', { g: [113, 137], hi: '#d8c0c0', lo: '#54405e', d: 2, lw: 1.1 }); shadowE(x, 0.2);
}], (x, p, e) => { x.globalAlpha = e * 0.55; x.strokeStyle = '#ffffff'; x.lineWidth = 1.4; x.beginPath(); for (let i = 0; i < 11; i++) { const u = (p.age / 340 + hash(i)) % 1, a = 105 + i * 4.6, b = 24 + u * 78; x.moveTo(a, b); x.lineTo(a, b + 11); } x.stroke(); });

// ── 雲の 上の 軍議: 青い 空・雲の 海・うかぶ 山と お堂
scene('gungi', [(x) => {
  x.fillStyle = vgrad(x, 0, 110, [[0, '#1a5ab8'], [0.5, '#6ac0f0'], [1, '#fff2c8']]); x.fillRect(0, 0, 256, 144); glowA(x, 128, 60, 110, '#fffbe0', 0.7);
  for (const [a, b, z] of [[24, 20, 1.1], [232, 18, 1.2], [70, 50, 0.6], [190, 54, 0.6]]) puffy(x, a, b, z, ['#a8c8f0', '#eaf6ff', '#ffffff']);
  for (const [a, b, z] of [[36, 76, 1], [220, 72, 1.1]]) at(x, a, b, z, () => { S(x, P('M-30 0 Q-20 -10 -10 -8 L-4 -26 L4 -32 L10 -20 L16 -24 L22 -6 Q30 -4 32 2 L18 12 L6 28 L-2 16 L-12 24 L-20 10 Z'), '#6a8a9a', { g: [-32, 28], hi: '#a8e0a0', lo: '#3a4a7a', d: 2 }); at(x, -6, -8, 0.6, () => { S(x, box(-9, -12, 18, 12), '#fff0d8', { d: 0.8 }); S(x, P('M-15 -11 Q-6 -16 0 -23 Q6 -16 15 -11 Z'), '#e8503a', { d: 0.8 }); }); });
}, (x) => {
  for (let i = 0; i < 10; i++) puffy(x, i * 30 - 6, 100 + hash(i) * 5, 1.4, ['#a8c4ec', '#e0effc', '#ffffff']); for (let i = 0; i < 9; i++) puffy(x, i * 34 - 6, 116 + hash(i + 4) * 4, 1.7, ['#c8dcf6', '#f4faff', '#ffffff']); x.fillStyle = '#f4faff'; x.fillRect(-2, 122, 260, 24); F(x, el(128, 126, 94, 8), 'rgba(90,130,190,0.35)');
}], (x, p, e) => twinkle(x, p, e, 10, 70, 60));
// ひらいた 巻物（星の 作戦図）・旗・羽の うちわ
art('makimono', 200, 92, (x) => {
  S(x, P('M-86 -34 Q0 -40 86 -34 L86 34 Q0 40 -86 34 Z'), '#fff4d0', { g: [-38, 38], hi: '#fffdf0', lo: '#f0d090', d: 1.4, lw: 1.1 }); L(x, P('M-80 -29 Q0 -34 80 -29 M-80 29 Q0 34 80 29'), '#d83a3a', 1.4);
  L(x, el(0, 0, 24), '#3a6ab8', 1.2); L(x, el(0, 0, 18), 'rgba(58,106,184,0.5)', 0.8); for (let i = 0; i < 8; i++) at(x, 0, 0, 1, () => { L(x, P('M0 -18 L0 -24'), '#3a6ab8', 1.4); F(x, P('M0 -29 L-2.6 -25 L2.6 -25 Z'), '#3a6ab8'); }, i * TAU / 8); crest(x, 0, 0, 11);
  const S7 = [[-70, -14], [-60, -20], [-50, -12], [-42, -2], [-52, 8], [-40, 14], [-64, 18]], T7 = [[40, -20], [52, -10], [64, -18], [72, -6], [58, 4], [70, 14], [44, 16]]; for (const Q of [S7, T7]) { L(x, P(Q.map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${b}`).join(' ')), '#5a7ac8', 1); for (const [a, b] of Q) S(x, starP(a, b, 3.6), '#ffd83a', { d: 0.5, lw: 0.7 }); } for (const [d, h] of [['M-34 22 Q-10 34 22 24', 'M22 24 L15 22 L17 29 Z'], ['M34 -24 Q8 -34 -24 -25', 'M-24 -25 L-17 -23 L-18 -30 Z']]) { L(x, P(d), '#e8343a', 2); F(x, P(h), '#e8343a'); }
  for (const a of [-90, 90]) { S(x, box(a - 5.6, -42, 11.2, 84, 4), '#c8803a', { gx: [a - 5, a + 5], g: [0, 0], hi: '#f0b870', lo: '#7a4420', d: 1, lw: 1.1 }); for (const b of [-44, 40]) S(x, box(a - 3.6, b, 7.2, 5, 1.6), '#ffd83a', { d: 0.6, lw: 0.9 }); }
}, 4);
art('hata', 34, 76, (x) => { L(x, P('M-10 -34 L-10 37'), INK, 3.6); L(x, P('M-10 -34 L-10 37'), '#e8c070', 2); S(x, P('M-13.6 -34 L-10 -40 L-6.4 -34 L-10 -31 Z'), '#ffd83a', { d: 0.6, lw: 0.9 }); S(x, P('M-8.4 -31 Q0 -35 13 -29 L10 -18 L14 -8 Q2 -13 -8.4 -8 Z'), '#ffb02a', { g: [-33, -8], hi: '#ffe27a', lo: '#e8641a', d: 1.4, lw: 1.1 }); F(x, starP(2, -20.6, 6), '#ffffff'); L(x, P('M-8.4 -28 Q0 -31 12 -26.6'), '#d8343a', 1.4); }, 4);
art('uwauchi', 92, 92, (x) => { for (let i = 0; i < 9; i++) at(x, 0, 16, 1, () => { S(x, P('M0 0 Q-9 -26 -4 -46 Q0 -53 4 -46 Q9 -26 0 0 Z'), i % 2 ? '#ffffff' : '#e8f2ff', { d: 1, lw: 1 }); L(x, P('M0 -6 L0 -44'), '#a8bce0', 0.8); F(x, P('M-4 -42 Q0 -53 4 -42 Q0 -38 -4 -42 Z'), '#5ac0d8'); }, (i - 4) * 0.27); S(x, P('M-6 8 Q0 2 6 8 L3 20 L-3 20 Z'), '#ffd83a', { d: 0.9, lw: 1 }); S(x, el(0, 12, 3), '#e8343a', { d: 0.6, lw: 0.8 }); S(x, box(-2, 18, 4, 20, 1.6), '#8a4a2a', { d: 0.6, lw: 1 }); L(x, P('M0 38 Q5 42 2 46'), '#e8343a', 1.6); }, 4);
