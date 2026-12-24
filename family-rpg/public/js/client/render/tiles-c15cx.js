// 第5部 第1章 第3幕「ドンドコ村」の タイルの 仮の 絵（作り直し）。絵の 係の render/tiles-c15c.js（1521〜1590）が できたら、そちらに 入れかえる
// ※ ネタバレ注意（docs/plan-part5.md）
import { T, TILE_INFO } from '../../shared/tiles.js';

const hash2 = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mul = (h, k) => `#${hex(h).map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('')}`;
const col = (id) => TILE_INFO[id].mapColor;
const base = (c) => (p, v = 0, f = 0) => { p.rect(0, 0, 16, 16, c); for (let i = 0; i < 12; i++) p.set(Math.floor(hash2(i, v, 3) * 16), Math.floor(hash2(i, v, 7) * 16 + f) % 16, mul(c, i % 2 ? 0.9 : 1.1)); };
const plank = (c, tate) => (p) => { p.rect(0, 0, 16, 16, c); for (let i = 3; i < 16; i += 4) { if (tate) p.hline(0, 15, i, mul(c, 0.74)); else p.vline(i, 0, 15, mul(c, 0.74)); } };
// 立って いる 物
const box = (c) => (p) => { p.rect(2, 3, 12, 12, mul(c, 0.7)); p.rect(2, 2, 12, 10, c); p.rect(3, 3, 10, 2, mul(c, 1.2)); };
const ball = (c) => (p) => { p.rect(7, 10, 2, 5, '#7a5a34'); p.ellipse(8, 7, 7, 6, mul(c, 0.8)); p.ellipse(7, 6, 5.4, 4.4, c); p.ellipse(6, 4.6, 2.4, 1.6, mul(c, 1.25)); };
const drum = (c) => (p) => { p.rect(2, 6, 12, 9, mul(c, 0.78)); p.rect(3, 6, 10, 8, c); p.ellipse(8, 6, 6, 2.6, '#fff0d8'); };
const cage = (c) => (p) => { p.rect(1, 2, 14, 13, mul(c, 0.6)); p.rect(2, 4, 12, 10, '#3a3040'); for (let x = 2; x < 15; x += 3) p.vline(x, 3, 14, c); p.rect(1, 1, 14, 2, mul(c, 1.2)); };
const lamp = (c) => (p) => { p.rect(7, 7, 2, 8, '#7a5a34'); p.ellipse(8, 5, 4, 4.4, c); p.ellipse(7.4, 4, 2, 2.4, '#fffbe0'); };
const post = (c) => (p) => { p.rect(6, 3, 4, 12, mul(c, 0.8)); p.rect(6, 3, 2, 12, c); };
const board = (c) => (p) => { p.rect(7, 9, 2, 6, mul(c, 0.6)); p.rect(1, 2, 14, 8, mul(c, 0.75)); p.rect(2, 3, 12, 6, '#f4e6c4'); p.ellipse(8, 6, 2.4, 2, '#c8483a'); };
const pot = (c) => (p, f = 0) => { p.ellipse(8, 11, 6, 4, '#3a3440'); p.ellipse(8, 8, 6, 2.4, c); p.set(6 + (f % 3) * 2, 3 + (f % 2), '#ffffff'); };
const STAND = {
  JTREE: [ball, 'MOSS'], BROAD: [ball, 'MOSS'], ORCHID: [ball, 'MOSS'], LIANA: [ball, 'MOSS'], RIDEBUD: [ball, 'MOSS'], RIDEOPEN: [ball, 'MOSS'], HOUSE1: [box, 'EARTH'], HOUSE2: [box, 'EARTH'], HOUSE3: [box, 'EARTH'], FILL: [null, 'EARTH'],
  BIGDRUM: [drum, 'EARTH'], DRUMS: [drum, 'EARTH'], LANTERN: [lamp, 'EARTH'], TABLE: [box, 'EARTH'], POT: [pot, 'EARTH'], POST: [post, 'EARTH'], GARDEN: [null, 'GARDEN'], SIGN: [board, 'EARTH'], BASKET: [box, 'EARTH'],
  CAGE: [cage, 'PIER'], CAGE_OPEN: [cage, 'PIER'], BARREL: [drum, 'PIER'], BARRELS: [drum, 'PIER'], SCRATE: [box, 'PIER'], SPOT: [lamp, 'PIER'], POSTER: [board, 'PIER'], ANCHOR: [post, 'PIER'],
};
const id = (k) => T[`C15C_${k}`];
const FLAT = { DECK: plank(col(id('DECK'))), PIER: plank(col(id('PIER'))), BRIDGE_H: plank(col(id('BRIDGE_H'))), BRIDGE_V: plank(col(id('BRIDGE_V')), true), LADDER: plank(col(id('LADDER')), true),
  FLOWERS: (p, v) => { base(col(id('MOSS')))(p, v); for (const [x, y, c] of [[4, 5, '#ffffff'], [11, 9, '#f08ab0'], [7, 13, '#ffd24a']]) p.ellipse(x, y, 1.4, 1.4, c); }, STEP: (p, v, f) => { base(col(id('WATER')))(p, v, f); p.ellipse(8, 8, 6.4, 5.4, col(id('STEP'))); } };
const flat = (k) => FLAT[k] || base(col(id(k)));
export const C15C_STUBS = Object.fromEntries(Object.keys(T).filter((k) => /^C15C_/.test(k)).map((k) => { const n = k.slice(5), s = STAND[n]; return [T[k], (p, v = 0, f = 0) => { flat(s ? s[1] : n)(p, v, f); s?.[0]?.(col(T[k]))(p, f); }]; }));
export const C15C_STUB_FRAMES = { [id('WATER')]: 2, [id('FOAMW')]: 2, [id('POT')]: 2 }, C15C_STUB_SPEED = { [id('WATER')]: 600, [id('FOAMW')]: 300, [id('POT')]: 400 };
export const C15C_STUB_PROPS = Object.fromEntries(Object.entries(STAND).filter(([, s]) => s[0]).map(([k, s]) => [id(k), [16, 16, (p, f) => s[0](col(id(k)))(p, f)]]));
const WALLS = new Set(['JWALL', 'JCLIFF', 'CAVEWALL', 'CANOPY'].map(id));
export const c15cBlockSpec = (t, v) => (WALLS.has(t) ? { h: t === id('CANOPY') ? 0.1 : 1.5, wall: true, top: ['t', t, v, 0], side: ['t', t, v, 0] } : null);
