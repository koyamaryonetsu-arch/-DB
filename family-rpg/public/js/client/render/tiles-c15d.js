// 第5部 第1章 第4幕「大あごの王」の じめん（16×16 ドット。1611〜1634。第154回）。render/tiles-c9a.js が まぜる
//   ・書き方は 第1・3幕（tiles-c15a.js・tiles-c15c.js）と おなじ。骨は 化石（白く 大きな 景色）
//   ・DUST（谷の 砂）⇔ C15A_GRASS（草の 海）・PATH（骨の かけらの 道）・SLATE（谷の 奥）は なめらかに まざる
//   ・CLIFF・DCLIFF の mask は 64 ＋ あいて いる 向き。立って いる 物の 絵は c15d-scene-parts.js
import { T } from '../../shared/tiles.js';
import { mix } from './pixel.js';
import { C15A_EXT, C15A_STAND, C15A_MOVE, blend, cell, wide, at64, mod, put, near, H, grassPx } from './tiles-c15a.js';

const t = (k) => T[`C15D_${k}`], of = (...l) => new Set(l.map(t)), TOP = 17, SIDE = 18;
const wave = (X, Y, k) => Math.sin(X * Math.PI / 32) * k + Math.sin(X * Math.PI / 16 + 1) * k * 0.4;

// ───── じめんの 色 ─────
// 谷の 砂: うすい 桃いろの 土に、風の すじ
const dustPx = at64((X, Y) => { const n = wide(X, Y, 8, 501) * 0.65 + wide(X, Y, 16, 503) * 0.35, g = mod(Y + wave(X, Y, 4), 16), q = wide(X, Y, 8, 505); return H(X, Y, 507) > 0.993 ? '#fff4dc' : H(X, Y, 508) > 0.992 ? '#b8926c' : q > 0.5 && g < 1 ? '#caa880' : q > 0.5 && g < 2 ? '#f0dcb8' : n > 0.64 ? '#e8d2ae' : n < 0.33 ? '#d4b690' : '#dfc6a0'; });
const px16 = (fn) => (v) => fn(v & 15);
const dust = blend(px16(dustPx), (v) => grassPx(v & 3), ['#5aa850', 0.1, '#bf9d76', 0.14]), dustD = (p, v) => put(p, dustPx(v));
// 骨の かけらの 道: 白い かけらを しきつめた
const CHIP = Array.from({ length: 46 }, (_, i) => [H(i, 1, 511) * 64, H(i, 2, 511) * 64, 2.2 + H(i, 3, 511) * 2.8, H(i, 4, 511) * 3.14, H(i, 5, 511)]);
const pathPx = at64((X, Y) => { let c = null, z = -1; CHIP.forEach(([a, b, r, an, k], i) => { const dx = mod(X - a + 32, 64) - 32, dy = mod(Y - b + 32, 64) - 32, u = (dx * Math.cos(an) + dy * Math.sin(an)) / r, w = (-dx * Math.sin(an) + dy * Math.cos(an)) / (r * (0.5 + k * 0.3)), d = Math.hypot(u, w); if (d < 1 && i > z) { z = i; const l = -dx - dy * 1.3; c = d > 0.8 ? '#cbb193' : l > r * 0.4 ? '#fffdf0' : k > 0.6 ? '#f6ead0' : '#fbf2dc'; } }); if (c) return c; const n = wide(X, Y, 8, 513); return n > 0.6 ? '#ecd9b6' : '#e2caa4'; });
const path = blend(pathPx, dustPx, ['#d4b690', 0.1, '#cbb193', 0.12]);
// 化石の うきでた 地面（うずまき・小さな 魚・葉の あと）
const fossil = (p, v) => { put(p, dustPx(v)); const k = (v * 7 + (v >> 2)) % 4, D = '#b8987a', L = '#fff6e0', M = '#ead8ba'; if (k === 0) { p.ellipse(8, 8, 5.4, 5, D); p.ellipse(8, 7.6, 4.8, 4.4, M); for (let i = 0; i < 30; i++) { const a = i * 0.42, r = 0.4 + i * 0.145; p.set(Math.round(8 + Math.cos(a) * r), Math.round(7.8 + Math.sin(a) * r * 0.92), i % 3 ? D : L); } } else if (k === 1) { p.hline(3, 12, 8, D); p.hline(3, 12, 7, L); for (let x = 5; x < 12; x += 2) { p.vline(x, 5, 10, D); p.vline(x, 5, 6, L); } p.ellipse(3.6, 7.6, 2, 2, M); p.set(3, 7, D); p.set(13, 6, D); p.set(13, 9, D); p.set(14, 5, D); p.set(14, 10, D); } else if (k === 2) { for (let i = 0; i < 11; i++) p.set(4 + Math.round(i * 0.7), 13 - i, D); for (let i = 0; i < 5; i++) { p.hline(5 + i, 8 + i, 11 - i * 2, D); p.hline(5 + i, 7 + i, 10 - i * 2, L); } } else for (const [x, y, r] of [[5, 5, 2], [10.4, 7, 2.4], [6.6, 11, 1.9]]) { p.ellipse(x, y, r + 0.6, r + 0.4, D); p.ellipse(x - 0.2, y - 0.3, r, r - 0.2, M); p.set(Math.round(x), Math.round(y), D); } };
// 谷の 奥: 青むらさきの 岩（われ目と、ほのかな 光の つぶ）
const slatePx = at64((X, Y) => { const n = wide(X, Y, 8, 521), q = wide(X, Y, 16, 523), g = mod(X * 0.6 + Y + wave(X, Y, 6), 32), h = mod(X * 0.8 - Y + wave(Y, X, 5) + 9, 32); return H(X, Y, 527) > 0.997 ? '#c4f0f4' : g < 1 || (h < 1 && q > 0.45) ? '#5c5484' : g < 2 || (h < 2 && q > 0.45) ? '#aaa2cc' : n + q * 0.3 > 0.84 ? '#9a90bc' : n + q * 0.3 < 0.46 ? '#786e9c' : '#887eac'; });
const slate = blend(slatePx, dustPx, ['#c8aa90', 0.1, '#645a88', 0.14]);
const scrub = blend((v) => (x, y) => { const b = dustPx(v)(x, y), X = x + (v & 3) * 16, Y = y + (v >> 2) * 16; for (let j = 1; j >= 0; j--) for (let i = -1; i < 2; i++) { const A = (X >> 3) + i, C = (Y >> 3) + j, a = A & 7, c = C & 7; if (H(a, c, 531) < 0.42) continue; const cx = A * 8 + 2 + H(a, c, 532) * 4, cy = C * 8 + 4 + H(a, c, 533) * 3, h = 4 + H(a, c, 534) * 3, u = cy - Y; if (u < 0 || u > h) continue; for (const q of [-1, 0, 1]) if (Math.abs(X - cx - q * (0.6 + u * 0.5)) < 0.6 && u <= h - Math.abs(q) * 1.6) return u < 1 ? '#a08a50' : u > h - 2.4 ? '#f0e0a0' : q < 0 ? '#dcc878' : '#c4ae62'; } return b; }, (v) => grassPx(v & 3), ['#5aa850', 0.1]);
// 巣の 床: 草と 枝を あんだ
const strawPx = at64((X, Y) => { const a = mod(X + Y * 0.5 + wave(X, Y, 3), 8), b = mod(X * 0.5 - Y + wave(Y, X, 3) + 40, 8), n = H((X + (Y >> 1)) >> 2, Y >> 1, 541), z = wide(X, Y, 8, 543) > 0.5, q = z ? a : b; return q < 1 ? '#8c6634' : q < 2 ? '#f0d48c' : n > 0.86 ? '#9ab858' : n > 0.6 ? '#dcb868' : n < 0.12 ? '#a87c40' : '#cca456'; });
const straw = blend(strawPx, slatePx, ['#8c6634', 0.12, '#a87c40', 0.1]);
const pondPx = (v, f) => at64((X, Y) => { const n = wide(X, Y, 8, 551) * 0.6 + wide(X, Y, 16, 553) * 0.4, a = Math.sin((n * 2.6 + f / 4) * Math.PI * 2); return a > 0.985 ? '#e8fcff' : a > 0.93 ? '#8cd4e6' : n > 0.55 ? '#5cb4d0' : '#469cc4'; })(v);
const pond = blend(pondPx, slatePx, ['#c8f0f4', 0.09, '#2c6c98', 0.17]);
// ───── がけ: しまの 地そう ＋ 化石 ─────
// 上の 面・よこの 面・ふちの 色 → かべの 絵（第3幕の tiles-c15c.js と おなじ 作り方）
const wall = (topPx, face, lip, lip2) => (p, v, f, m) => {
  const e = m >= 64 ? m & 15 : 0;
  if (m === SIDE || (m < 64 && m !== TOP) || (!(m & 128) && e & 4 && m !== TOP)) { put(p, face(v)); if (m !== SIDE) { p.hline(0, 15, 0, lip); p.hline(0, 15, 1, lip2); p.hline(0, 15, 15, '#20242e'); if (e & 2) p.vline(15, 0, 15, '#2a3038'); if (e & 8) p.vline(0, 0, 15, '#3a4450'); } return; }
  put(p, topPx(v)); if (e & 1) { p.hline(0, 15, 0, lip); p.hline(0, 15, 1, lip2); } if (e & 4) { p.hline(0, 15, 15, lip); p.hline(0, 15, 14, lip2); } if (e & 2) { p.vline(15, 0, 15, lip); p.vline(14, 0, 15, lip2); } if (e & 8) { p.vline(0, 0, 15, lip); p.vline(1, 0, 15, lip2); }
};
const strata = (C, dk) => (v) => (x, y) => { const X = x + (v & 3) * 16, w = y + Math.sin(X * Math.PI / 32) * 1.4 + cell(x, y, 4, 381) * 1.6, i = Math.floor(w / 4), e = w / 4 - i, c = C[mod(i, 4)]; return mod(X + (i & 1) * 9 + i * 5, 21) < 1 && e > 0.16 ? mix(c, dk, 0.45) : e < 0.2 ? mix(c, '#ffffff', 0.26) : e > 0.84 ? mix(c, dk, 0.4) : c; };
const bone = (C, dk) => { const S = strata(C, dk); return (v) => (x, y) => { const X = x + (v & 3) * 16; const row = v >> 2; for (const [a, b, r] of row === 0 ? [[37, 7, 3.4]] : row === 2 ? [[9, 9, 2.8]] : []) { const d = Math.hypot(X - a, (y - b) * 1.05), an = Math.atan2(y - b, X - a); if (d < r) return mod(d * 1.1 - an / 6.283 * 1.3, 1.3) < 0.42 ? mix(C[0], '#fff4dc', 0.35) : '#f4e6cc'; if (d < r + 0.9) return mix(C[1], dk, 0.5); } if (row === 1 && X > 20 && X < 29 && y > 5 && y < 13 && (X & 1) && Math.abs(X - 24.5) * 0.7 + Math.abs(y - 9) * 0.5 < 3.4) return '#f4e6cc'; return S(v)(x, y); }; };
const cliff = wall(dustPx, bone(['#e0a48c', '#cc8878', '#f0c4a4', '#bc7a72'], '#6a3c48'), '#fff2d4', '#d8b890'), dcliff = wall(at64((X, Y) => { const n = wide(X, Y, 8, 561), g = mod(X * 0.5 + Y + wave(X, Y, 5), 21); return g < 1 ? '#332c56' : n > 0.62 ? '#5a5084' : n < 0.3 ? '#443c6a' : '#4e4476'; }), bone(['#7a6ea0', '#685c90', '#8a7eae', '#584e80'], '#201a3c'), '#b8b0dc', '#8076a8');

// ───── 地図の 見本に 出る 小さな 絵 ─────
const G = { d: dustD, s: (p, v) => put(p, slatePx(v)), w: (p, v) => put(p, strawPx(v)) }, B = '#a89484', W = '#fbf2dc', dots = (g, ...l) => (p, v) => { G[g](p, v & 15); for (const [x, y, a, b, c] of l) p.ellipse(x, y, a, b, c); };
const SMALL = {
  FILL: dots('d'), BONES: dots('d', [4, 8, 1.6, 5, B], [4, 7, 1.2, 4.6, W], [8, 7, 1.6, 6, B], [8, 6, 1.2, 5.4, W], [12, 8, 1.6, 5, B], [12, 7, 1.2, 4.6, W]), VERT: dots('d', [8, 9, 6.6, 5, B], [8, 8, 6, 4.4, W], [8, 5, 2, 3.4, W], [8, 8, 1.8, 1.6, B]), FEMUR: dots('d', [8, 9, 7.6, 2.6, B], [8, 8, 7.4, 2, W], [2, 7, 2, 2, W], [2, 10, 2, 2, W]),
  HIDE: dots('d', [8, 9, 7.6, 6, B], [8, 8, 7, 5.6, W], [8, 9, 2.6, 2.4, B]), AMMON: dots('d', [8, 9, 6.4, 5.8, '#8a5c48'], [8, 8, 5.8, 5.2, '#d8a47c'], [8, 8, 3.4, 3, '#a87458'], [8, 8, 1.8, 1.6, '#f0c89c']), BTREE: dots('d', [8, 12, 2, 4, W], [8, 6, 7.4, 5.6, '#b8504c'], [6, 5, 4.6, 3.4, '#f08a70']), BUSH: dots('d', [8, 9, 6.8, 4.8, '#b8504c'], [6, 8, 4, 2.8, '#f08a70']),
  ROCK: dots('d', [8, 9, 6.8, 5.4, '#8a6a58'], [7, 8, 5.2, 3.8, '#c8a888']), TUSK: dots('d', [8, 8, 3.4, 7.6, B], [7.6, 7, 2.6, 6.8, W]), GLOW: dots('s', [6, 9, 3.4, 3, '#4ab0c4'], [6, 8, 2.8, 2, '#c4fcf4'], [11, 11, 2.6, 2.2, '#4ab0c4'], [11, 10, 2, 1.4, '#c4fcf4']), SKULL: dots('d', [8, 8, 7.8, 6.6, B], [8, 7, 7.2, 6, W], [6, 7, 2, 2, '#5a4a54'], [12, 7, 1.4, 1.6, '#5a4a54']),
  LAMP: dots('d', [8, 11, 1.4, 4.6, W], [8, 5, 3.8, 3.8, '#ffb84c'], [7.6, 4.4, 2, 2, '#fff6c8']), SIGN: dots('d', [8, 12, 1, 3.6, W], [8, 6, 6.4, 4.4, '#c8a888'], [8, 5.6, 5.2, 3.2, '#fff0d8']), NESTRIM: dots('w', [8, 8, 7.8, 4.4, '#7a5230'], [8, 7, 7.2, 3, '#b8864c']),
};
const GROUND = { DUST: dust, PATH: path, FOSSIL: fossil, SLATE: slate, CLIFF: cliff, DCLIFF: dcliff, SCRUB: scrub, STRAW: straw, POND: pond };
const named = (o) => Object.fromEntries(Object.entries(o).map(([k, f]) => [t(k), f]));
export const C15D_PAINTERS = { ...named(SMALL), ...named(GROUND) }, C15D_FRAMES = named({ POND: 4 }), C15D_SPEED = named({ POND: 420 });

// ───── となりを 見て、絵を きめる ─────
const WALLS = of('CLIFF', 'DCLIFF'), DUSTY = of('DUST', 'FOSSIL', 'SCRUB', 'CLIFF', 'PATH'), GR = new Set(['GRASS', 'TALL', 'THICK', 'FLOWER'].map((k) => T[`C15A_${k}`])), grass = (k) => GR.has(k), dusty = (k) => DUSTY.has(k) || grass(k), PLACE = of('FOSSIL');
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3);
  if (WALLS.has(k)) { const o = (i, j) => { const q = at(i, j); return q !== -1 && !WALLS.has(q); }; return [p, 64 | (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0)]; }
  if (k === t('DUST') || k === t('SCRUB')) return [p, near(at, x, y, grass)];
  if (k === t('PATH') || k === t('SLATE')) return [p, near(at, x, y, k === t('PATH') ? (q) => q !== -1 && q !== k : dusty)];
  if (k === t('STRAW')) return [p, near(at, x, y, (q) => q !== -1 && q !== k && q !== t('NESTRIM'))];
  if (k === t('POND')) return [p, near(at, x, y, (q) => q !== -1 && q !== k)];
  return PLACE.has(k) ? [p, 0] : [Math.floor(H(x, y, 17) * 4), 0];
}
const prev = C15A_EXT.look;
C15A_EXT.look = (k, at, x, y) => (k >= 1611 && k <= 1660 ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.under.push([of('DUST', 'FOSSIL', 'SCRUB', 'CLIFF'), t('DUST')], [of('PATH'), t('PATH')], [of('SLATE', 'DCLIFF', 'POND'), t('SLATE')], [of('STRAW', 'NESTRIM'), t('STRAW')]);
for (const k of Object.keys(SMALL)) C15A_STAND.add(t(k));
C15A_MOVE.add(t('POND'));

// ───── 2.5D ─────
const HI = named({ CLIFF: 1.8, DCLIFF: 2 });
export function c15dBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 3, TOP], side: ['t', id, v & 3, SIDE], south: ['t', id, v & 3, SIDE] } : null; }
export const C15D_WALLS = WALLS; // field3d.js の shellTop（かべの 上の 面）で C15C_WALLS と いっしょに 見る
