// 謎解きの扉の 床・じゅうたん・壁（1981〜2010）。render/tiles-c9a.js が まぜる
//   脱出 E1 古い洋館・E2 海の底の研究所・E3 止まった時計塔・E4 砂にうもれた王の墓・E5 空にうかぶ牢獄
//   名探偵 C1 雪の山荘・C2 夜の客船・C3 古い劇場・C4 灯台屋敷・C5 仮面舞踏会の城
//   ・variant = ばしょ（4×4マス。64×64 で つながる）。mask … 床: 壁の かげ（1 上・8 左）、じゅうたん: ふち（1 上・2 右・4 下・8 左）、壁: tiles-c17b.js と おなじ
import { T } from '../../shared/tiles.js';
import { mix } from './pixel.js';
import { C15A_EXT, wide, mod, put, H } from './tiles-c15a.js';
import { C16A_WALLS } from './tiles-c16a.js';
import { wallOf, crack } from './tiles-c16bc.js';

const TOP = 17, SIDE = 18, PL = ['E1', 'E2', 'E3', 'E4', 'E5', 'C1', 'C2', 'C3', 'C4', 'C5'];
const id = (p, k) => T[`MY_${p}_${k}`], nz = (X, Y, s, a = 8) => wide(X, Y, a, s) * 0.6 + wide(X, Y, a * 2, s + 1) * 0.4;
const tint = (c, n, lo, hi, d = 0.12) => (n > 0.64 ? mix(c, hi, d) : n < 0.34 ? mix(c, lo, d) : c);

// ───── 床の もよう ─────
// 板の 床: h … 板の はば、L … 長さ、c … 板の 色たち、ln … すき間、hi … 上の ふちの 光
const planks = (h, L, c, ln, hi, s) => (X, Y) => { const r = Math.floor(Y / h), y = mod(Y, h), u = mod(X + Math.floor(H(mod(r, 64 / h), 1, s) * 4) * 16, 64), k = Math.floor(u / L), x = mod(u, L), b = c[Math.floor(H(k, mod(r, 64 / h), s + 2) * c.length)]; if (y === 0 || x === 0) return ln; const g = H(Math.floor(X / 5), Y, s + 4), n = nz(X, Y, s + 6); if (y === 1) return mix(b, hi, 0.5); if (x === 2 && y === Math.floor(h / 2)) return ln; return g > 0.86 ? mix(b, ln, 0.28) : g < 0.1 ? mix(b, hi, 0.24) : tint(b, n, ln, hi); };
// 矢ばね（ヘリンボーン）の 床
const herring = (c, ln, hi, s) => (X, Y) => { const a = mod(X, 32), d = a < 16 ? mod(X + Y, 64) : mod(31 - a + Y, 64), k = Math.floor(d / 8), y = mod(d, 8), b = c[Math.floor(H(k, a < 16 ? 0 : 1, s) * c.length)]; if (y === 0 || a === 0 || a === 16) return ln; if (y === 1) return mix(b, hi, 0.42); const n = H(Math.floor((a < 16 ? X - Y : X + Y) / 4) & 31, d, s + 3); return n > 0.86 ? mix(b, ln, 0.25) : n < 0.1 ? mix(b, hi, 0.2) : b; };
// 四角い 石の 床: w×h
const slabs = (w, h, c, ln, hi, s, o = {}) => (X, Y) => { const r = Math.floor(Y / h), u = mod(X + (o.shift === false ? 0 : (r & 1) * w / 2), 64), k = Math.floor(u / w), x = mod(u, w), y = mod(Y, h), b = c[Math.floor(H(k, mod(r, 64 / h), s) * c.length)], n = nz(X, Y, s + 5); if (x === 0 || y === 0) return ln; if (o.crack && H(k, mod(r, 64 / h), s + 9) > 0.72) { const [d] = crack(X, Y, 6, s + 11); if (d < 0.9) return mix(ln, b, 0.2); } if (x === 1 || y === 1) return mix(b, hi, 0.42); if (x === w - 1 || y === h - 1) return mix(b, ln, 0.4); return H(X, Y, s + 7) > 0.975 ? mix(b, ln, 0.4) : H(X, Y, s + 8) > 0.985 ? mix(b, hi, 0.4) : tint(b, n, ln, hi, 0.2); };
const steel = (X, Y) => { const x = mod(X, 32), y = mod(Y, 32), n = nz(X, Y, 2101); if (x === 0 || y === 0) return '#16262e'; if (x === 1 || y === 1) return '#6a8c94'; if (x === 31 || y === 31) return '#263c46'; const cx = Math.min(x, 32 - x), cy = Math.min(y, 32 - y); if (cx === 4 && cy === 4) return '#9cbcc0'; if ((cx === 4 && cy === 5) || (cx === 5 && cy === 4)) return '#22363e'; if (H(Math.floor(X / 6), Y, 2107) > 0.93) return '#527078'; if (n > 0.72 && H(X >> 1, Y >> 1, 2109) > 0.62) return '#6a5c4c'; return tint('#42606a', n, '#2c444e', '#5c7c84', 0.5); };
const check = (X, Y) => { const a = X >> 4, b = Y >> 4, d = (a + b) & 1, x = X & 15, y = Y & 15, n = nz(X, Y, 2201, 4), v = Math.abs(n - 0.5); if (x === 0 || y === 0) return '#8c8474'; if (d) { if (x === 1 || y === 1) return '#5c5470'; return v < 0.02 ? '#7c7490' : n > 0.6 ? '#3a3450' : '#2e2942'; } if (x === 1 || y === 1) return '#ffffff'; return v < 0.02 ? '#b8b0b4' : n > 0.6 ? '#efe8e0' : '#e2dad2'; };
const FLOOR = {
  E1: herring(['#6e4630', '#7a4e34', '#83573a', '#64402c'], '#3a2218', '#b48258', 2001), E2: steel,
  E3: slabs(32, 16, ['#8a7258', '#947c60', '#7e684f', '#8e7450'], '#4a3a2c', '#c4aa80', 2021), E4: slabs(32, 16, ['#cba66c', '#d4b078', '#c29c62', '#cfaa74'], '#86663a', '#f4dca4', 2031),
  E5: slabs(16, 16, ['#5e6a84', '#56627c', '#66728c', '#525c76'], '#2c3448', '#94a4c0', 2041, { crack: 1 }), C1: planks(8, 32, ['#b07c4c', '#bc8856', '#a67444', '#b68250'], '#6a4426', '#e4b884', 2051),
  C2: planks(8, 64, ['#b8885a', '#c29264', '#b08052', '#bc8c5e'], '#efe4d0', '#dcb488', 2061), C3: planks(16, 32, ['#5e4038', '#684840', '#563a34', '#624440'], '#2c1c1c', '#94706a', 2071),
  C4: planks(8, 32, ['#8a8a84', '#94948c', '#80827e', '#8e8c82'], '#4c504e', '#bcbcb0', 2081), C5: check,
};
// ───── 2つ目の 床: 地の もよう と ふち ─────
const dia = (n) => (X, Y) => Math.abs(mod(X, n) - n / 2) + Math.abs(mod(Y, n) - n / 2), d16 = dia(16), d32 = dia(32), weave = (X, Y) => ((X >> 1) + Y) % 3 === 0;
const crimson = (X, Y) => { const d = d32(X, Y), n = d16(X + 8, Y + 8); return d === 13 || d === 14 ? '#d8a848' : d < 4 ? (d < 2 ? '#f4d888' : '#c08c3c') : n < 2 && d > 16 ? '#c88c44' : d > 14 ? (weave(X, Y) ? '#7c1c2c' : '#8c2434') : weave(X, Y) ? '#9a2c3c' : '#aa3646'; };
const grate = (X, Y) => { const x = mod(X, 8), y = mod(Y, 4); return y === 0 ? '#8cacb0' : y === 3 ? '#263c44' : x < 2 ? '#54747c' : y === 1 ? '#0e2a34' : '#12343e'; };
const brass = (X, Y) => { const a = mod(X, 32) - 15.5, b = mod(Y, 32) - 15.5, r = Math.hypot(a, b), t = Math.atan2(b, a), tooth = Math.cos(t * 10) > 0 ? 13.6 : 11.4; if (mod(X, 32) === 0 || mod(Y, 32) === 0) return '#5c3e18'; if (r < 2.2) return '#4c3214'; if (r < 4) return '#f4d890'; if (r < tooth) return r > 10.4 ? '#c8983c' : r > 7.6 && r < 9 ? '#8c6424' : r > 4 && r < 5 ? '#8c6424' : a + b < 0 ? '#d8ac50' : '#b8883a'; if (r < tooth + 1.2) return '#64441c'; return a + b < 0 ? '#a07838' : '#8e6a30'; };
const lapis = (X, Y) => { const x = mod(X, 16), y = mod(Y, 16), d = Math.abs(x - 7.5) + Math.abs(y - 7.5), k = ((X >> 4) + (Y >> 4)) & 1; if (x === 0 || y === 0) return '#e4bc60'; if (x === 1 || y === 1) return k ? '#4c80cc' : '#4cb8a8'; if (d < 2.4) return '#fff0b8'; if (d < 4.4) return '#d0a040'; const n = nz(X, Y, 2131); return k ? (n > 0.6 ? '#2c5cac' : '#244c94') : n > 0.6 ? '#28887c' : '#20746c'; };
const cloudGrate = (X, Y) => { const x = mod(X, 16), y = mod(Y, 16); if (x < 3) return x === 0 ? '#a4b0c4' : x === 1 ? '#74829a' : '#3c465c'; if (y < 3) return y === 0 ? '#a4b0c4' : y === 1 ? '#74829a' : '#3c465c'; const n = nz(X, Y, 2141); return n > 0.6 ? '#e4eefc' : n > 0.48 ? '#bcd0ec' : n > 0.38 ? '#94b0dc' : '#7898cc'; };
const nordic = (X, Y) => { const x = mod(X, 16), y = mod(Y, 32), a = Math.abs(x - 8), s = Math.abs(y - 16); if (y === 3 || y === 28) return '#f4e8d8'; if (y > 3 && y < 7) return (x + y) % 4 < 2 ? '#f4e8d8' : '#a83a34'; if (y > 24 && y < 28) return (x - y + 64) % 4 < 2 ? '#f4e8d8' : '#a83a34'; const f = (!a && s < 7) || (!s && a < 7) || (a === s && a < 6) || (Math.abs(a - 4) + s < 2) || (a + Math.abs(s - 4) < 2); return f ? '#f4e8d8' : weave(X, Y) ? '#983030' : '#a83a34'; };
const navy = (X, Y) => { const d = d32(X, Y), a = Math.abs(mod(X, 32) - 16), b = Math.abs(mod(Y, 32) - 16); return d < 10 && (Math.min(a, b) < 1 || d < 3) ? '#e4c068' : d === 11 ? '#5c78b0' : weave(X, Y) ? '#1e2f5c' : '#24386a'; };
const stage = (X, Y) => { const u = mod(Y, 32) - 16, w = Math.abs(mod(X + (Y >> 5 & 1) * 16, 32) - 16), c = u + w * w * 0.08; return Math.abs(c) < 1 ? '#d8a040' : Math.abs(c - 6) < 1 ? '#8c2030' : (w < 2 && Math.abs(u + 6) < 2) ? '#f0cc78' : weave(X, Y) ? '#a42434' : '#b42c3c'; };
const sea = (X, Y) => { const w = Math.round(Math.sin(X * Math.PI / 8) * 2), y = mod(Y + w, 16); return y === 0 || y === 1 ? '#a8d4c4' : y === 7 ? '#2c6c70' : y === 8 ? '#78b4a8' : weave(X, Y) ? '#3a7c7c' : '#448a88'; };
const royal = (X, Y) => { const d = d32(X, Y), e = d16(X, Y); return d === 15 ? '#e4bc5c' : d < 5 ? (d < 2 ? '#fff0b0' : '#d4a444') : e < 2 ? '#b478d0' : weave(X, Y) ? '#4c2468' : '#58297a'; };
const RUG = { // [地の もよう, ふちの 色 3ドット（外 → 内）]
  E1: [crimson, ['#4c0e1c', '#dcb050', '#8c5c20']], E2: [grate, ['#1c2e36', '#5ce8dc', '#1a5c60']], E3: [brass, ['#4c3214', '#f0cc78', '#7c5820']], E4: [lapis, ['#7c5a28', '#f4dc94', '#a87c38']], E5: [cloudGrate, ['#262e40', '#8c9ab0', '#465066']],
  C1: [nordic, ['#f4e8d8', '#6c2024', '#f4e8d8']], C2: [navy, ['#e4c068', '#141f40', '#e4c068']], C3: [stage, ['#d8a040', '#6c1424', '#d8a040']], C4: [sea, ['#e4e8d8', '#24585c', '#a8d4c4']], C5: [royal, ['#e4bc5c', '#34164c', '#e4bc5c']],
};
// ───── 壁の おもて（y … 上から 0〜15）と 上の 面 ─────
const wood = (c, X, Y, s) => { const g = H(Math.floor(Y / 1), X >> 2, s); return g > 0.84 ? mix(c, '#000000', 0.16) : g < 0.12 ? mix(c, '#ffffff', 0.12) : c; };
const base = (y, c) => (y === 15 ? c[2] : y === 14 ? c[1] : c[0]);
const FACE = {
  E1(X, Y, y) { const u = X & 15; if (y < 1) return '#c49a5c'; if (y === 1) return '#5c3420'; if (y > 9) { if (y === 10) return '#b07c4c'; if (y === 11) return '#4c2a1a'; if (y > 13) return base(y, ['', '#8a5a38', '#4c2a1a']); return u === 0 || u === 15 ? '#4c2a1a' : u === 1 ? '#a87448' : wood('#7c4c30', X, Y, 2301); } const d = Math.abs(u - 7.5) + Math.abs(y - 5.5) * 1.2; return d < 1.4 ? '#c8b070' : d < 3.6 ? '#4c8064' : d < 4.8 ? '#7ca47c' : u === 0 || u === 8 ? '#2c5444' : '#366450'; },
  E2(X, Y, y) { const u = X & 31; if (y < 1) return '#9cbcc0'; if (y === 1) return '#1c3038'; if (y > 12) return base(y - 0, ['#2c444e', '#5c7c84', '#16262e']); if (u === 0) return '#16262e'; if (u === 1) return '#84a4a8'; if (u === 31) return '#2c444e'; if (y === 4 || y === 5) return u > 7 && u < 24 ? (y === 4 ? '#b4fff4' : '#40d8cc') : '#36525c'; if (y === 3 || y === 6) return u > 6 && u < 25 ? '#1c3a44' : '#4c6a74'; if ((u === 4 || u === 28) && (y === 3 || y === 11)) return '#a8c8cc'; if (y === 9) return '#b07048'; if (y === 8) return '#dca074'; if (y === 10) return '#6c3c28'; return nz(X, Y, 2311) > 0.62 ? '#54747e' : '#4a6872'; },
  E3(X, Y, y) { const r = y >> 2, u = mod(X + (r & 1) * 8, 16), k = (X >> 5) & 1; if (y < 2) return y ? '#7c5820' : '#ecc878'; if (y === 2) return '#4c3214'; if (y > 13) return base(y, ['', '#a88040', '#4c3214']); const a = (X & 31) - 16, b = y - 8, d = Math.hypot(a, b); if (k && d < 5.4) return d > 4 ? '#d8ac50' : Math.abs(a) < 1 && b < 1 && b > -4 ? '#2c2018' : Math.abs(b) < 1 && a > -1 && a < 3 ? '#2c2018' : '#f0e4c4'; if (y % 4 === 3 || u === 0) return '#5a4230'; const c = ['#94704c', '#8a6644', '#9c7854'][Math.floor(H((X + (r & 1) * 8) >> 4 & 3, r, 2321) * 3)]; return y % 4 === 0 ? mix(c, '#e4c090', 0.35) : c; },
  E4(X, Y, y) { const u = X & 31; if (y < 1) return '#fcecb8'; if (y === 1) return '#e0bc78'; if (y === 2 || y === 12) return '#8c6838'; if (y === 3) return (X >> 2) & 1 ? '#2c5cac' : '#e4bc60'; if (y === 13) return (X >> 2) & 1 ? '#a83c28' : '#e4bc60'; if (y > 13) return base(y, ['', '#c49c60', '#7c5a30']); const q = Math.floor(H((X >> 3) & 7, 3, 2331) * 5), x = (X & 7) - 3, w = y - 7, on = q === 0 ? Math.abs(Math.hypot(x, w) - 2) < 0.6 : q === 1 ? (!x && Math.abs(w) < 4) || (w === -1 && Math.abs(x) < 3) : q === 2 ? (Math.abs(w) === 2 || w === 0) && Math.abs(x) < 3 : q === 3 ? w === Math.abs(x) || w - 2 === Math.abs(x) - 2 && x === 0 : Math.abs(x) + Math.abs(w) === 3; if (u === 0) return '#a47c48'; return on ? '#8c6838' : nz(X, Y, 2333) > 0.6 ? '#dcb87c' : '#d0a86c'; },
  E5(X, Y, y) { const r = y >> 2, u = mod(X + (r & 1) * 8, 16), v = X & 63; if (y < 1) return '#b4c0d4'; if (y > 13) return base(y, ['', '#5c6884', '#232a3c']); if (v > 21 && v < 43 && y > 2 && y < 12) { const a = v - 32, q = (v - 22) % 5; if (y === 3 || y === 11 || v === 22 || v === 42) return '#2c3448'; return q === 0 ? '#8c98ac' : q === 1 ? '#3c465c' : a * a * 0.05 + (y - 9) ** 2 * 0.3 < 3 ? '#e8f0fc' : '#7ca0dc'; } if (y % 4 === 3 || u === 0) return '#30394e'; const c = ['#5c6880', '#545f78', '#667288'][Math.floor(H((X + (r & 1) * 8) >> 4 & 3, r, 2341) * 3)]; return y % 4 === 0 ? mix(c, '#a4b4cc', 0.35) : c; },
  C1(X, Y, y) { const w = y % 5, k = X & 63; if (y === 15) return '#4c2c18'; if (k > 56 && k < 61) return k === 57 ? '#8c5c34' : k === 60 ? '#5c3820' : '#74482a'; const c = ['#c08a54', '#d49e64', '#b67e4a', '#9c6a3c', '#6c4424'][w], n = H(X >> 3, y, 2351); return w < 4 && n > 0.88 ? mix(c, '#6c4424', 0.4) : c; },
  C2(X, Y, y) { const u = X & 31; if (y < 1) return '#fff4d0'; if (y === 1) return '#c89c48'; if (y > 11) { if (y === 12) return '#e4c068'; if (y === 15) return '#1c1c30'; return '#24386a'; } const a = u - 16, b = y - 6.5, d = Math.hypot(a, b); if (d < 4.6) return d > 3.4 ? (a + b < 0 ? '#f4d888' : '#a87c34') : a + b < -2 ? '#7c9cd8' : H(X, y, 2361) > 0.93 ? '#ffffff' : '#1c2c5c'; if (u === 0) return '#b8b4ac'; if (u === 1) return '#ffffff'; return u === 4 || u === 28 || y === 3 ? '#dcd6c8' : '#efeae0'; },
  C3(X, Y, y) { const u = X & 7, s = Math.sin((X & 7) / 8 * Math.PI * 2); if (y < 3) { const q = X & 15; return y === 0 ? '#f4d888' : q === 0 ? '#7c5020' : y > 0 && Math.hypot(q - 8, y - 0.5) < 6 ? '#8c1c2c' : '#d8a040'; } if (y === 3) return '#d8a040'; if (y > 13) return y === 15 ? '#2c1418' : (X & 1 ? '#f0cc78' : '#a87434'); return u === 0 ? '#3c0a18' : s > 0.6 ? '#c43c4c' : s > 0 ? '#a42838' : s > -0.6 ? '#84182a' : '#5c0e1e'; },
  C4(X, Y, y) { const u = X & 7; if (y < 1) return '#f4f0e4'; if (y > 8) { if (y === 9) return '#d4dcd8'; if (y === 10) return '#4c6470'; if (y === 15) return '#34444c'; return u === 0 ? '#506c78' : u === 1 ? '#a8c0c4' : wood('#84a0a8', X, Y, 2381); } const [d] = crack(X, Y + 8, 7, 2383); return d < 0.9 ? '#a4a498' : nz(X, Y, 2385) > 0.6 ? '#ece8dc' : '#dcd8cc'; },
  C5(X, Y, y) { const u = X & 31; if (y < 2) return y ? '#a87c34' : '#fce8a8'; if (y > 13) return base(y, ['', '#e8dfd4', '#4c4450']); if (u < 8) { if (y === 2 || y === 13) return '#d8ac50'; return ['#8c8290', '#c8beC0', '#fffaf4', '#f0e8e0', '#d8ced0', '#efe6de', '#bcb0b8', '#7c7284'][u]; } const a = Math.abs(u - 19.5), b = Math.abs(y - 7.5); if (Math.max(a - 5, b) > 3.6 && Math.max(a - 5, b) < 4.6) return '#d8ac50'; const d = a + b; return d < 1.6 ? '#fce8a8' : d < 3 ? '#d8ac50' : a > 10 ? '#6c1c34' : Math.max(a - 5, b) < 4 ? (weave(X, y) ? '#8c2844' : '#983050') : '#742038'; },
};
const topOf = (a, b, c, s) => (X, Y) => { const n = nz(X, Y, s); return n > 0.6 ? a : n < 0.4 ? c : b; };
const LID = { // 上の 面 [明るい, ふつう, 暗い, ふちの 光, ふち, かげ]
  E1: ['#4c3024', '#42291f', '#38221a', '#c49a5c', '#7c5434', '#1c100c'], E2: ['#30484f', '#283e46', '#20343c', '#9cbcc0', '#54747c', '#0e1a20'], E3: ['#5c4632', '#523e2c', '#483626', '#ecc878', '#8c6430', '#20160e'], E4: ['#b48c54', '#a88048', '#9c7440', '#fcecb8', '#d0a868', '#5c4020'], E5: ['#3e475c', '#363e52', '#2e3648', '#b4c0d4', '#6c7a94', '#161b28'],
  C1: ['#eef6ff', '#dfeaf8', '#cfdcee', '#ffffff', '#b8cce4', '#3c2414'], C2: ['#d8d4c8', '#ccc8bc', '#c0bcb0', '#fff4d0', '#e4c068', '#2c2c44'], C3: ['#3c1c22', '#34181e', '#2c1419', '#f4d888', '#a87434', '#180a0e'], C4: ['#5c6c74', '#526068', '#48565e', '#f4f0e4', '#9cb0b4', '#20282e'], C5: ['#5c5068', '#52475e', '#483e54', '#fce8a8', '#c8b0a0', '#241c30'],
};
const place = (v) => [(v & 3) * 16, ((v >> 2) & 3) * 16];
// 床: 壁の すぐ 下・右は かげ
const floorOf = (fn) => (p, v, f, m) => { const [X, Y] = place(v); put(p, (x, y) => { const c = fn(X + x, Y + y); let d = 0; if (m & 1) d = Math.max(d, [0.42, 0.34, 0.26, 0.16, 0.08][y] || 0); if (m & 8) d = Math.max(d, [0.3, 0.2, 0.1][x] || 0); return d ? mix(c, '#0c0814', d) : c; }); };
const rugOf = ([fn, e]) => (p, v, f, m) => { const [X, Y] = place(v); put(p, (x, y) => { let d = 9; if (m & 1) d = Math.min(d, y); if (m & 2) d = Math.min(d, 15 - x); if (m & 4) d = Math.min(d, 15 - y); if (m & 8) d = Math.min(d, x); if (d > 2) { if (m & 16) d = Math.min(d, Math.max(x, y)); if (m & 32) d = Math.min(d, Math.max(15 - x, y)); if (m & 64) d = Math.min(d, Math.max(15 - x, 15 - y)); if (m & 128) d = Math.min(d, Math.max(x, 15 - y)); } return d < 3 ? e[d] : fn(X + x, Y + y); }); };
export const MYS_PAINTERS = Object.fromEntries(PL.flatMap((p, i) => { const L = LID[p]; return [[id(p, 'FLOOR'), floorOf(FLOOR[p])], [id(p, 'RUG'), rugOf(RUG[p])], [id(p, 'WALL'), wallOf(FACE[p], topOf(L[0], L[1], L[2], 2400 + i * 2), [L[3], L[4], L[5]])]]; }));

// ───── となりを 見て、絵を きめる ─────
const FL = new Set(PL.map((p) => id(p, 'FLOOR'))), RG = new Set(PL.map((p) => id(p, 'RUG'))), WL = new Set(PL.map((p) => id(p, 'WALL')));
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3), bit = (f) => (f(x, y - 1) ? 1 : 0) | (f(x + 1, y) ? 2 : 0) | (f(x, y + 1) ? 4 : 0) | (f(x - 1, y) ? 8 : 0);
  if (WL.has(k)) return [p, 64 | bit((i, j) => { const q = at(i, j); return q !== -1 && !WL.has(q) && !C16A_WALLS.has(q); })];
  if (RG.has(k)) { const o = (i, j) => at(i, j) !== k; return [p, bit(o) | (o(x - 1, y - 1) ? 16 : 0) | (o(x + 1, y - 1) ? 32 : 0) | (o(x + 1, y + 1) ? 64 : 0) | (o(x - 1, y + 1) ? 128 : 0)]; }
  return [p, bit((i, j) => WL.has(at(i, j))) & 9];
}
const prev = C15A_EXT.look; C15A_EXT.look = (k, at, x, y) => (k >= 1981 && k <= 2010 ? look(k, at, x, y) : prev?.(k, at, x, y));
for (const k of WL) C16A_WALLS.add(k);
void FL;
const HIGH = 1.45;
export function mysBlockSpec(k, v) { return WL.has(k) ? { h: HIGH, top: ['t', k, v & 15, TOP], side: ['t', k, v & 3, SIDE], south: ['t', k, v & 3, SIDE] } : null; }
