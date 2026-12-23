// 第137回 F（o11）: どの 技も つかう 小さな 絵（もこもこの 爆発・ぎざぎざの 光・雲・人だま・紙・木の葉）
import { art, O11_ART, S, F, L, el, P, poly, starP, alpha, lite, shade, rgrad, vgrad, glowA, TAU, hash, crest, INK, clip } from './axfx-o11-kit.js';

// もこもこ（光の あたる 左上が 明るい 玉の かたまり）
const PUFF = { fire: ['#fff2a0', '#ffb02a', '#f0561a', '#8a1c18'], smoke: ['#e8e0ea', '#a89cb8', '#6c5f86', '#3c3258'], white: ['#ffffff', '#eef4ff', '#c0cdec', '#7a88b8'], dark: ['#b88af0', '#6a2fb0', '#34105e', '#12061f'], pink: ['#fff0fa', '#ffb8dc', '#f070b0', '#a02a70'], aqua: ['#f2ffff', '#a8ecff', '#3aa8e8', '#1a4a9a'], green: ['#f6ffe0', '#b8f08a', '#4ab85a', '#1a6a4a'], gold: ['#ffffff', '#fff0a0', '#ffc02a', '#b86a10'], red: ['#ffd8c0', '#ff5a3a', '#c81428', '#4a0618'] };
for (const [k, [hi, mid, low, dk]] of Object.entries(PUFF)) {
  art(`puff_${k}`, 38, 38, (x) => {
    const B = [[0, 1, 11], [-8, 3, 7.5], [8, 4, 7.5], [-5, -7, 7], [6, -6, 7.4], [0, 8, 7]];
    x.fillStyle = dk; for (const [a, b, r] of B) { x.beginPath(); x.arc(a, b, r + 1, 0, TAU); x.fill(); }
    x.fillStyle = low; for (const [a, b, r] of B) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }
    x.fillStyle = mid; for (const [a, b, r] of B) { x.beginPath(); x.arc(a - r * 0.18, b - r * 0.2, r * 0.8, 0, TAU); x.fill(); }
    x.fillStyle = hi; for (const [a, b, r] of B) { x.beginPath(); x.arc(a - r * 0.3, b - r * 0.34, r * 0.46, 0, TAU); x.fill(); }
  }, 3);
  O11_ART.get(`puff_${k}`).round = true; // 回さない（axfx-o11-kit.js の drawSpr）
}
// 当たりの ぎざぎざの 光
for (const [k, a, b, d] of [['burst', '#ff9a1a', '#ffd83a', '#ffffff'], ['burst_red', '#d8142a', '#ff7a2a', '#fff6c8'], ['burst_blue', '#1a5ae0', '#6ad8ff', '#ffffff'], ['burst_violet', '#5a1ab8', '#c08aff', '#ffffff'], ['burst_green', '#0a8a5a', '#7af0a0', '#ffffff'], ['burst_pink', '#d02a8a', '#ff9ad0', '#ffffff'], ['burst_white', '#a8b8e0', '#e8f0ff', '#ffffff']]) art(k, 44, 44, (x) => {
  const J = (n, r, q, s) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * TAU, z = i % 2 ? r * q : r * (0.72 + hash(i + s) * 0.4); return [Math.cos(a) * z, Math.sin(a) * z]; }));
  F(x, J(14, 19, 0.5, 1), a); F(x, J(13, 16, 0.5, 5), b); F(x, J(12, 12.5, 0.5, 9), d);
}, 3);
// 雲（雷雲・白い 雲）
const cloud = (x, a, b, c) => { const B = [[-26, 3, 9], [-14, -3, 12], [2, -7, 14], [17, -2, 12], [28, 4, 8], [-4, 5, 12], [12, 6, 11], [-18, 6, 9]]; x.fillStyle = c; B.forEach(([p, q, r]) => { x.beginPath(); x.arc(p, q + 1.4, r + 0.7, 0, TAU); x.fill(); }); x.fillStyle = b; B.forEach(([p, q, r]) => { x.beginPath(); x.arc(p, q, r, 0, TAU); x.fill(); }); x.fillStyle = a; B.forEach(([p, q, r]) => { x.beginPath(); x.arc(p - r * 0.15, q - r * 0.25, r * 0.7, 0, TAU); x.fill(); }); };
art('cloud_dark', 84, 44, (x) => cloud(x, '#5a5a86', '#38385e', '#1a1a36'), 3);
art('cloud_white', 84, 44, (x) => cloud(x, '#ffffff', '#e2ecfa', '#a8bce0'), 3);
art('cloud_gold', 84, 44, (x) => cloud(x, '#fff8d8', '#ffdc7a', '#d8922a'), 3);
// 人だま（青・赤・金）
for (const [k, a, b, c] of [['blue', '#ffffff', '#8ae8ff', '#2a7ae0'], ['red', '#fff6c0', '#ff9a3a', '#e02a1a'], ['violet', '#ffffff', '#d8a0ff', '#7a2ad0']]) art(`tama_${k}`, 16, 22, (x) => {
  const f = (s, dy) => P(`M0 ${-10 * s + dy} C${1 * s} ${-6 * s + dy} ${6 * s} ${-3 * s + dy} ${5.6 * s} ${2 * s + dy} C${5.2 * s} ${6.5 * s + dy} ${-5.2 * s} ${6.5 * s + dy} ${-5.6 * s} ${2 * s + dy} C${-6 * s} ${-1.6 * s + dy} ${-1.6 * s} ${-3 * s + dy} 0 ${-10 * s + dy} Z`);
  F(x, f(1, 1), alpha(c, 0.85)); F(x, f(0.72, 2.4), b); F(x, f(0.42, 3.6), a);
}, 3);
// 紙・書類（文字の かわりに 線と はんこ）
art('paper', 14, 18, (x) => { S(x, P('M-5 -7 L4 -8 L6 6 L-4 8 Z'), '#fffdf4', { d: 1, lw: 0.7 }); L(x, P('M-3 -4 L3 -4.6 M-2.8 -1.6 L3.4 -2.2 M-2.5 0.8 L2 0.4'), '#8a90b0', 0.7); F(x, el(2.6, 3.6, 1.7), '#e83a3a'); }, 4);
art('leaf', 12, 8, (x) => { S(x, P('M-5 0 Q-1 -4 5 0 Q-1 4 -5 0 Z'), '#e8742a', { d: 0.7, lw: 0.6 }); L(x, P('M-5 0 L4 0'), '#8a2a1a', 0.5); }, 4);
art('sakura', 9, 9, (x) => { S(x, P('M0 -4 Q4 -1 1 3.6 L0 2.6 L-1 3.6 Q-4 -1 0 -4 Z'), '#ffb8d8', { d: 0.7, lw: 0.4, line: '#d05a90' }); }, 4);
art('crest', 30, 32, (x) => { crest(x, 0, -1, 12); }, 5);
art('crest_light', 30, 32, (x) => { glowA(x, 0, 0, 14, '#ffe08a', 0.6); crest(x, 0, -1, 11, '#ffe9a0', { soft: true }); }, 4);
art('star', 16, 16, (x) => { S(x, starP(0, 0.4, 7), '#ffd83a', { d: 1.2, lw: 0.8 }); }, 4);
art('leaf_g', 12, 8, (x) => { S(x, P('M-5 0 Q-1 -4 5 0 Q-1 4 -5 0 Z'), '#6ae07a', { d: 0.7, lw: 0.6 }); L(x, P('M-5 0 L4 0'), '#1a7a4a', 0.5); }, 4);
// 氷の つらら（上むき）
art('icicle', 14, 34, (x) => { S(x, P('M0 -16 L5 4 L4 14 L-4 14 L-5 3 Z'), '#8ae4ff', { g: [-16, 14], hi: '#ffffff', lo: '#3a9ae0', d: 1, lw: 0.9 }); F(x, P('M0 -14 L0.6 13 L-3.4 13 L-4 3 Z'), 'rgba(255,255,255,0.65)'); L(x, P('M0.4 -12 L1 13'), 'rgba(40,110,190,0.55)', 0.7); }, 4);
