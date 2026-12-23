// 第137回 F（o11）: 敵の うしろの 背景 その3（夕やけの 橋・夜の 町・雲の 上の 武舞台・大雨・太極の 宇宙・夕方の 学校）
import { scene, art, S, F, L, el, P, box, poly, alpha, lite, shade, mix, vgrad, rgrad, glowA, at, clip, INK, TAU, starP, crest, hash, softGlow, say } from './axfx-o11-kit.js';
import { stars, twinkle, ridge } from './axfx-o11-art-scene1.js';

const puffy = (x, a, b, z, C, B = [[-15, 2, 8], [-6, -3, 10], [6, -4, 10], [16, 1, 8], [0, 4, 9]]) => { B.forEach(([p, q, r]) => F(x, el(a + p * z, b + (q + 1.6) * z, r * z), C[0])); B.forEach(([p, q, r]) => F(x, el(a + p * z, b + q * z, r * z * 0.95), C[1])); B.forEach(([p, q, r]) => F(x, el(a + (p - r * 0.2) * z, b + (q - r * 0.3) * z, r * z * 0.55), C[2])); };
const house = (x, a, b, z, w, c0, c1, lit = '#ffd870') => at(x, a, b, z, () => { S(x, box(-w / 2, -14, w, 14), c0, { d: 0.8, lw: 0.7 }); S(x, P(`M${-w / 2 - 4} -13 L${-w / 2 + 3} -22 L${w / 2 - 3} -22 L${w / 2 + 4} -13 Z`), c1, { d: 0.8, lw: 0.7 }); for (let i = 0; i < Math.floor(w / 9); i++) F(x, box(-w / 2 + 3 + i * 9, -10, 5, 5, 0.6), lit); });

// ── 人の 町（左）と 妖怪の 森（右）を つなぐ 赤い 大きな 橋。夕やけ
export const archY = (px) => 100 - 34 * Math.sin(Math.PI * Math.max(0, Math.min(1, (px + 12) / 280)));
scene('hashi', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#4a2a7a'], [0.35, '#c0507a'], [0.7, '#ff9a5a'], [1, '#ffe0a0']]); x.fillRect(0, 0, 256, 144);
  glowA(x, 128, 74, 110, '#fff0b0', 0.7); F(x, el(128, 66, 30), '#fff4c8'); F(x, el(128, 66, 26), '#fffbe6');
  for (const [a, b, z] of [[36, 26, 1.1], [92, 16, 0.8], [176, 20, 0.9], [226, 34, 1.2]]) puffy(x, a, b, z, ['#a8486e', '#e87a7a', '#ffc09a']);
  // 左: 人の 町　右: 妖怪の 森
  ridge(x, 92, 12, '#b0608a', 3, 26);
  for (const [a, b, z, w] of [[8, 98, 0.9, 24], [34, 96, 0.8, 20], [58, 99, 0.7, 20], [20, 106, 1.1, 26], [50, 108, 1, 22]]) house(x, a, b, z, w, '#f0d8b8', hash(a) > 0.5 ? '#4a6ab8' : '#c8503a');
  for (let i = 0; i < 9; i++) { const a = 190 + i * 9, h = 26 + hash(i) * 16; F(x, P(`M${a - 2} 108 L${a - 1} ${108 - h * 0.6} L${a + 1} ${108 - h * 0.6} L${a + 2} 108 Z`), '#2a1a40'); puffy(x, a, 108 - h * 0.8, 0.62, ['#241a4a', '#42307a', '#7a5ab8']); }
  for (const [a, b] of [[198, 98], [214, 92], [236, 100], [246, 90]]) { F(x, el(a, b, 1.3), '#fff27a'); F(x, el(a + 4, b, 1.3), '#fff27a'); }
}, (x) => {
  // 川
  x.fillStyle = vgrad(x, 100, 144, [[0, '#ffb070'], [0.3, '#c86a8a'], [1, '#4a2a6a']]); x.fillRect(0, 102, 256, 44);
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,240,190,${0.25 + hash(i) * 0.4})`; const w = 6 + hash(i + 9) * 22; x.fillRect(128 + (hash(i + 5) - 0.5) * (40 + i * 7) - w / 2, 105 + i * 1.4, w, 0.9); }
  // 橋
  const top = (o) => { let d = ''; for (let i = 0; i <= 28; i++) { const a = -12 + i * 10; d += `${i ? 'L' : 'M'}${a} ${archY(a) + o} `; } return d; };
  for (const a of [44, 86, 128, 170, 212]) { S(x, P(`M${a - 3} ${archY(a) + 4} L${a + 3} ${archY(a) + 4} L${a + 4} 118 L${a - 4} 118 Z`), '#b8302e', { d: 1, lw: 0.8 }); L(x, P(`M${a - 5} 118 L${a + 5} 118`), 'rgba(255,240,200,0.7)', 1); }
  const deck = P(`${top(0)} L268 ${archY(268) + 9} ${top(9).split(' L').reverse().map((q) => q.replace('M', '')).map((q) => 'L' + q.trim()).join(' ')} Z`);
  S(x, deck, '#d83a34', { d: 1.4, lw: 0.9 }); L(x, P(top(1.6)), '#ffb07a', 1.1); L(x, P(top(5.4)), '#7a1a2a', 0.8);
  // 川の 手前は 地面
  x.fillStyle = vgrad(x, 112, 144, [[0, '#6a8a4a'], [0.3, '#4a6a3e'], [1, '#22342a']]); x.beginPath(); x.moveTo(-4, 116); x.quadraticCurveTo(60, 111, 128, 114); x.quadraticCurveTo(200, 111, 260, 116); x.lineTo(260, 146); x.lineTo(-4, 146); x.fill(); F(x, el(128, 126, 96, 8), 'rgba(0,0,0,0.22)');
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; softGlow(x, 128, 66, 50 + 3 * Math.sin(p.age / 160), '#fff0b0', e * 0.35); });
// らんかん（人の 手前）
art('rail', 268, 60, (x) => { x.translate(-128, -78); let d = '', d2 = ''; for (let i = 0; i <= 28; i++) { const a = -12 + i * 10; d += `${i ? 'L' : 'M'}${a} ${archY(a) - 8.4} `; d2 += `${i ? 'L' : 'M'}${a} ${archY(a) - 4} `; } for (let i = 0; i < 14; i++) { const a = -6 + i * 20.6; S(x, box(a - 1.6, archY(a) - 11, 3.2, 13, 0.6), '#e8443a', { d: 0.6, lw: 0.7 }); S(x, el(a, archY(a) - 12, 2.1), '#ffd03a', { d: 0.5, lw: 0.6 }); } for (const [q, w] of [[d2, 1.4], [d, 2.4]]) { L(x, P(q), INK, w + 1.4); L(x, P(q), '#e8443a', w); } L(x, P(d), 'rgba(255,190,150,0.7)', 0.7); }, 3);

// ── 夜の 町: ビル・ネオン・ぬれた 道・パトカー
const bld = (x, a, w, h, c, s, lit) => { S(x, box(a, 102 - h, w, h + 4), c, { d: 1, lw: 0.7 }); for (let q = 0; q < Math.floor(h / 6) - 1; q++) for (let r = 0; r < Math.floor(w / 5) - 0; r++) if (hash(q * 7 + r * 3 + s) > 0.42) { x.fillStyle = hash(q + r * 5 + s) > 0.8 ? '#8ae8ff' : lit; x.fillRect(a + 2.4 + r * 4.8, 105 - h + q * 6, 2.6, 3); } };
scene('yorumachi', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#0a0e2e'], [0.6, '#28306e'], [1, '#7a4a9a']]); x.fillRect(0, 0, 256, 144); stars(x, 60, 60, 13, 0.8);
  F(x, el(206, 26, 11), '#fff6d0'); F(x, el(201, 24, 10), '#141a44'); glowA(x, 206, 26, 30, '#ffe8b0', 0.4);
  for (let i = 0; i < 18; i++) bld(x, i * 15 - 6, 14, 18 + hash(i + 2) * 34, '#222a5a', i, 'rgba(255,220,130,0.5)');
}, (x) => {
  for (const [a, w, h] of [[-6, 34, 72], [30, 26, 50], [58, 22, 64], [176, 24, 58], [202, 28, 74], [232, 30, 52]]) bld(x, a, w, h, ['#3a3f7a', '#4a3a72', '#2e4a7a'][a & 1 ? 1 : a % 3 ? 2 : 0], a, '#ffe08a');
  for (const [a, b, w, h, c] of [[2, 44, 9, 26, '#ff5a9a'], [208, 40, 9, 28, '#5affd0'], [62, 52, 14, 8, '#ffd83a']]) { glowA(x, a + w / 2, b + h / 2, h, c, 0.5); S(x, box(a, b, w, h, 1.4), shade(c, 0.6), { d: 0.5, lw: 0.6 }); L(x, box(a + 1, b + 1, w - 2, h - 2, 1), c, 1); if (h > w) for (let i = 0; i < 3; i++) F(x, starP(a + w / 2, b + 5 + i * 8, 2.6), c); }
  x.fillStyle = vgrad(x, 100, 144, [[0, '#4a4a7a'], [0.25, '#2c2e58'], [1, '#10122c']]); x.fillRect(0, 101, 256, 44); L(x, P('M0 101.6 L256 101.6'), '#8a8ac8', 1); F(x, P('M118 104 L138 104 L160 144 L96 144 Z'), 'rgba(255,255,255,0.06)');
  for (let i = 0; i < 5; i++) F(x, poly([[126 - i, 106 + i * 8], [130 + i, 106 + i * 8], [131 + i * 1.6, 111 + i * 8.6], [125 - i * 1.6, 111 + i * 8.6]]), '#ffe08a');
  for (const [a, c] of [[7, '#ff5a9a'], [212, '#5affd0'], [68, '#ffd83a'], [120, '#8a9aff']]) { x.fillStyle = vgrad(x, 102, 140, [[0, alpha(c, 0.35)], [1, alpha(c, 0)]]); x.fillRect(a - 5, 102, 11, 38); }
  F(x, el(128, 126, 96, 8), 'rgba(0,0,0,0.3)');
}], (x, p, e) => { const v = (Math.sin(p.age / 170) + 1) / 2; x.globalCompositeOperation = 'lighter'; softGlow(x, 34, 92, 54, '#ff2a3a', e * 0.4 * v); softGlow(x, 222, 92, 54, '#2a6aff', e * 0.45 * (1 - v)); });
// パトカー（右むき）
art('patrol', 72, 40, (x) => {
  glowA(x, 0, -13, 14, '#ff4a4a', 0.7);
  S(x, P('M-31 8 Q-33 -1 -26 -2 L-16 -3 Q-11 -13 -4 -13 L8 -13 Q15 -13 19 -3 L28 -1 Q33 1 32 8 L31 11 L-31 11 Z'), '#fafcff', { g: [-13, 11], hi: '#ffffff', lo: '#b8c4dc', d: 1.4 });
  S(x, P('M-32 4 L32 3.6 L32 8 L31 11 L-31 11 L-32 8 Z'), '#262a44', { d: 1, lw: 0.7 }); S(x, P('M-13 -3.4 Q-9 -10.6 -4 -10.6 L1 -10.6 L1 -3.4 Z M3.6 -3.4 L3.6 -10.6 L8 -10.6 Q12.6 -10.6 16 -3.4 Z'), '#8ad4ff', { d: 0.8, lw: 0.8 });
  S(x, box(-6, -17, 12, 4, 1.4), '#ff3a3a', { d: 0.6, lw: 0.8 }); F(x, box(-3.4, -16.2, 3, 1.4, 0.6), '#ffffff'); F(x, starP(-20, 1.4, 3), '#ffd03a'); F(x, el(30, 2.6, 1.8, 1.5), '#fff6a0');
  for (const a of [-19, 19]) { S(x, el(a, 11, 6), '#1e2038', { d: 0.8 }); S(x, el(a, 11, 3), '#c8d0e4', { d: 0.5, lw: 0.6 }); }
}, 4);

// ── 雲の 上の 武舞台: 金色の 夕空・石の 舞台・竜の 柱
scene('butai', [(x) => {
  x.fillStyle = vgrad(x, 0, 110, [[0, '#0e3a5e'], [0.4, '#1f7a8a'], [0.75, '#8ad0a8'], [1, '#fff0b8']]); x.fillRect(0, 0, 256, 144);
  glowA(x, 128, 90, 120, '#fff6c8', 0.7);
  for (let i = 0; i < 14; i++) puffy(x, (i % 7) * 42 - 4 + hash(i) * 12, i < 7 ? 14 + hash(i + 2) * 12 : 40 + hash(i + 2) * 10, 1 + hash(i + 7) * 0.7, i < 7 ? ['#0c2c4a', '#1a5a78', '#3a94a0'] : ['#1f6a80', '#3a9aa0', '#8ad8c0']);
  for (let i = 0; i < 9; i++) puffy(x, i * 32 - 4, 98 + hash(i) * 5, 1.3, ['#8ac0b8', '#d8f0d8', '#ffffff']);
}, (x) => {
  // 柱（まきついた 金の 竜の 線）
  for (const [a, z] of [[26, 1], [230, 1], [66, 0.72], [190, 0.72]]) at(x, a, 108, z, () => { S(x, box(-7, -72, 14, 72), '#c8504a', { gx: [-7, 7], g: [0, 0], hi: '#ff9a7a', lo: '#7a1e30', d: 0, lw: 0.9 }); for (let i = 0; i < 5; i++) { const q = `M-7 ${-8 - i * 13} Q0 ${-4 - i * 13} 7 ${-14 - i * 13}`; L(x, P(q), INK, 4); L(x, P(q), '#ffd03a', 2.6); } S(x, box(-10, -78, 20, 7, 1.4), '#ffd03a', { d: 1, lw: 0.8 }); S(x, box(-10, -4, 20, 7, 1.4), '#ffd03a', { d: 1, lw: 0.8 }); S(x, el(0, -83, 5), '#8af0ff', { d: 1, lw: 0.8 }); });
  // 石の 舞台
  S(x, P('M14 104 L242 104 L266 132 L-10 132 Z'), '#e8e0cc', { g: [104, 132], hi: '#fffaf0', lo: '#b8a890', d: 0, lw: 0.9 }); L(x, P('M66 104 L52 132 M108 104 L102 132 M148 104 L154 132 M190 104 L204 132 M4 112 L252 112 M-4 121 L260 121'), 'rgba(120,100,90,0.45)', 0.8);
  S(x, P('M-10 132 L266 132 L266 146 L-10 146 Z'), '#a89880', { d: 1, lw: 0.9 }); for (let i = 0; i < 9; i++) F(x, starP(12 + i * 29, 139, 3), '#ffd870');
  x.save(); x.translate(128, 118); x.scale(1, 0.24); L(x, el(0, 0, 62), 'rgba(40,150,140,0.75)', 3); L(x, el(0, 0, 54), 'rgba(40,150,140,0.5)', 1.4); x.restore(); F(x, el(128, 126, 90, 6), 'rgba(40,40,60,0.2)');
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; for (const a of [26, 230]) softGlow(x, a, 25, 13 + Math.sin(p.age / 90), '#8af0ff', e * 0.7); });

// ── 大雨の 空（いなか道・水たまり）
scene('ooame', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#0e1a3a'], [0.5, '#22406a'], [1, '#5a8aa8']]); x.fillRect(0, 0, 256, 144); glowA(x, 128, 78, 100, '#a8e0f0', 0.4);
  ridge(x, 88, 22, '#2a5070', 6, 34); ridge(x, 97, 14, '#1c3c58', 9, 24);
  for (let i = 0; i < 24; i++) puffy(x, (i % 12) * 24 - 6 + hash(i) * 8, i < 12 ? 6 + hash(i + 2) * 6 : 24 + hash(i + 2) * 12, 1 + hash(i + 7) * 0.5, i < 12 ? ['#0a1230', '#16244e', '#2a3e74'] : ['#16244a', '#2c4478', '#5a78ac']);
}, (x) => {
  x.fillStyle = vgrad(x, 98, 144, [[0, '#3a7a5a'], [0.4, '#245a4a'], [1, '#0e2a30']]); x.fillRect(0, 100, 256, 46); for (let i = 0; i < 60; i++) L(x, P(`M${hash(i) * 256} ${104 + hash(i + 3) * 38} l${(hash(i + 5) - 0.5) * 3} -3`), 'rgba(130,210,150,0.5)', 0.7);
  for (const [a, b, w] of [[60, 116, 30], [180, 113, 26], [120, 134, 46], [228, 132, 28], [24, 135, 26]]) { F(x, el(a, b, w, w * 0.14), '#1a4a6a'); F(x, el(a - 2, b - 0.6, w * 0.86, w * 0.1), '#6ab8d8'); L(x, el(a - 4, b - 0.6, w * 0.4, w * 0.05), 'rgba(255,255,255,0.6)', 0.6); }
}], (x, p, e) => { x.strokeStyle = '#c8f0ff'; for (let l = 0; l < 2; l++) { x.globalAlpha = e * (l ? 0.55 : 0.3); x.lineWidth = l ? 0.9 : 0.6; x.beginPath(); for (let i = 0; i < 46; i++) { const u = (p.age / (l ? 300 : 420) + hash(i + l * 50)) % 1, a = hash(i * 3 + l) * 290 - 10 - u * 14, b = u * 150 - 8; x.moveTo(a, b); x.lineTo(a - 1.6, b + (l ? 13 : 9)); } x.stroke(); } x.globalAlpha = e * 0.6; x.lineWidth = 0.6; for (let i = 0; i < 12; i++) { const u = (p.age / 360 + hash(i + 70)) % 1; x.globalAlpha = e * 0.6 * (1 - u); x.beginPath(); x.ellipse(hash(i + 11) * 256, 108 + hash(i + 12) * 32, 1 + u * 6, 0.4 + u * 1.4, 0, 0, TAU); x.stroke(); } });

// ── 太極の 宇宙: うずまく 銀河・八つの しるし
scene('taikyoku', [(x) => {
  x.fillStyle = rgrad(x, 128, 66, 170, [[0, '#3a2a7a'], [0.4, '#1a1048'], [1, '#04020e']]); x.fillRect(0, 0, 256, 144);
  for (let i = 0; i < 90; i++) { const a = i * 0.21, r = 14 + i * 1.5, q = i % 2 ? 0 : Math.PI; glowA(x, 128 + Math.cos(a + q) * r * 1.25, 64 + Math.sin(a + q) * r * 0.6, 7 + hash(i) * 10, i % 2 ? '#ffd8a0' : '#9a7aff', 0.16); }
  stars(x, 170, 144, 31);
}, (x) => { x.save(); x.translate(128, 128); x.scale(1, 0.2); for (const r of [128, 118, 80]) L(x, el(0, 0, r), 'rgba(200,170,255,0.6)', 2.4); for (let i = 0; i < 8; i++) at(x, Math.cos(i * TAU / 8) * 99, Math.sin(i * TAU / 8) * 99, 1, () => { for (let q = 0; q < 3; q++) { const s = (i >> q) & 1; F(x, s ? box(-14, -9 + q * 7, 28, 4) : box(-14, -9 + q * 7, 12, 4), '#ffe8b0'); if (!s) F(x, box(2, -9 + q * 7, 12, 4), '#ffe8b0'); } }); x.restore(); }], (x, p, e) => twinkle(x, p, e, 20, 120, 3));
// 太極（白と 黒の 竜の 目つき）
art('taiji', 92, 92, (x) => {
  F(x, el(0, 0, 43), '#ffd03a'); F(x, el(0, 0, 40.6), INK); x.fillStyle = rgrad(x, -12, -14, 60, [[0, '#ffffff'], [1, '#c8d0f0']]); x.fill(el(0, 0, 39.4));
  const b = P('M0 -39.4 A39.4 39.4 0 0 1 0 39.4 A19.7 19.7 0 0 1 0 0 A19.7 19.7 0 0 0 0 -39.4 Z'); x.fillStyle = rgrad(x, 16, 10, 52, [[0, '#3a2a6a'], [1, '#0a0418']]); x.fill(b);
  F(x, el(0, -19.7, 6), '#1a0c30'); F(x, starP(0, -19.7, 3.4), '#c08aff'); F(x, el(0, 19.7, 6), '#ffffff'); F(x, starP(0, 19.7, 3.6), '#ffb02a'); L(x, el(0, 0, 39.4), 'rgba(255,255,255,0.5)', 0.8);
}, 4);
// 混沌の 星（黒い 太陽。金の ふち）
art('kuroboshi', 70, 70, (x) => { glowA(x, 0, 0, 35, '#b06aff', 0.9); for (let i = 0; i < 16; i++) at(x, 0, 0, 1, () => F(x, P(`M-2.4 -20 Q0 ${-27 - hash(i) * 7} 2.4 -20 Z`), i % 2 ? '#ffd03a' : '#c08aff'), i * TAU / 16); F(x, el(0, 0, 22), '#ffe08a'); F(x, el(0, 0, 20.4), '#7a2ad8'); x.fillStyle = rgrad(x, 5, 6, 26, [[0, '#04000a'], [0.6, '#14042a'], [1, '#5a1ab0']]); x.fill(el(0, 0, 19.4)); L(x, P('M-13 -6 Q-8 -14 2 -15'), '#e8c8ff', 1.6); for (const [a, b, r] of [[-4, 3, 6], [5, -4, 4], [4, 9, 3]]) L(x, P(`M${a - r} ${b} Q${a} ${b - r} ${a + r} ${b} Q${a} ${b + r * 0.6} ${a - r * 0.5} ${b}`), 'rgba(160,100,255,0.6)', 0.8); }, 4);

// ── 夕方の 学校: 校舎・時計・さくらの 木・校庭
scene('gakkou', [(x) => {
  x.fillStyle = vgrad(x, 0, 100, [[0, '#3a6ac8'], [0.45, '#8aa8e8'], [0.8, '#ffc8a0'], [1, '#ffe8c0']]); x.fillRect(0, 0, 256, 144); glowA(x, 128, 80, 120, '#fff0c0', 0.6);
  for (const [a, b, z] of [[28, 22, 1.1], [86, 12, 0.7], [196, 18, 1], [240, 34, 0.8]]) puffy(x, a, b, z, ['#d88a9a', '#ffd0c0', '#fff6ea']);
}, (x) => {
  // 校舎
  S(x, box(34, 46, 188, 58), '#fbeed8', { g: [46, 104], hi: '#fffaf0', lo: '#e0c0a0', d: 1.6 }); S(x, box(30, 42, 196, 6, 1), '#c86a4a', { d: 1, lw: 0.8 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const a = 40 + i * 15.2, b = 53 + r * 15; if (a > 104 && a < 146) continue; S(x, box(a, b, 11, 9, 0.6), '#7ac0f0', { d: 0.6, lw: 0.6 }); L(x, P(`M${a + 5.5} ${b} L${a + 5.5} ${b + 9}`), '#ffffff', 0.8); F(x, P(`M${a + 1} ${b + 8} L${a + 4} ${b + 1} L${a + 5} ${b + 1} L${a + 2} ${b + 8} Z`), 'rgba(255,255,255,0.7)'); }
  S(x, P('M104 104 L104 34 L128 18 L152 34 L152 104 Z'), '#ffe0b8', { g: [18, 104], hi: '#fff6e4', lo: '#e0b088', d: 1.6 }); S(x, P('M100 35 L128 14 L156 35 L152 38 L128 20 L104 38 Z'), '#c86a4a', { d: 1, lw: 0.8 });
  S(x, el(128, 44, 10), '#ffffff', { d: 1, lw: 1 }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; F(x, el(128 + Math.cos(a) * 7.6, 44 + Math.sin(a) * 7.6, 0.7), INK); } L(x, P('M128 44 L128 38 M128 44 L132.6 46.4'), '#d8343a', 1.4); crest(x, 128, 68, 9); S(x, box(118, 84, 20, 20, 1), '#8a5a3a', { d: 0.8, lw: 0.8 }); L(x, P('M128 84 L128 104'), INK, 0.8);
}, (x) => {
  x.fillStyle = vgrad(x, 100, 144, [[0, '#e8c890'], [0.4, '#d0a870'], [1, '#8a6a4a']]); x.fillRect(0, 102, 256, 44); L(x, P('M-6 124 Q128 104 262 124'), '#ffffff', 1.4); L(x, P('M-6 138 Q128 114 262 138'), 'rgba(255,255,255,0.7)', 1.4); F(x, el(128, 126, 92, 7), 'rgba(80,50,40,0.25)');
  for (const [a, z] of [[16, 1.2], [240, 1.2]]) at(x, a, 108, z, () => { S(x, P('M-3 0 L-2 -24 L-8 -34 L-5 -35 L0 -28 L6 -36 L8 -34 L2 -23 L3 0 Z'), '#7a4a3a', { d: 0.8, lw: 0.8 }); for (const [p, q, r] of [[-10, -38, 11], [8, -40, 12], [0, -50, 11], [-16, -30, 7], [16, -32, 8]]) F(x, el(p, q + 1.4, r + 0.6), '#c85a8a'); for (const [p, q, r] of [[-10, -38, 11], [8, -40, 12], [0, -50, 11], [-16, -30, 7], [16, -32, 8]]) { F(x, el(p, q, r), '#ffb0d0'); F(x, el(p - r * 0.2, q - r * 0.3, r * 0.6), '#ffe0ee'); } });
}], null);
