// 第6部 第2章 第2幕の 仮の 絵（物語の 係）※ ネタバレ注意。小道具は c18-props.js の ART に まざる（使う 時は c18x_b19_…）。絵の 係の 物（docs/part6-c19b.md の 5）が 同じ 名前で 入れば、そちらに なる
import { T, TILE_INFO } from '../../shared/tiles.js';
import { hash2 } from '../../shared/rng.js';

export const props19b = ({ oval, line, fill, box }) => {
  const sh = (x, a, b, r, s = r * 0.2) => oval(x, 'rgba(20,20,24,0.22)', a, b, r, s);
  // ふいご: じゃばらの 袋・持ち手・先の くだ。d … けむりを 押す 向き
  const side = (flip) => (x, w, h) => { if (flip) { x.translate(w, 0); x.scale(-1, 1); } sh(x, w / 2, h - 2, 11); box(x, '#3a2418', 4, h - 6, 15, 3.4, 0.6); fill(x, '#4a2a1c', [[3, 6], [18, 9], [18, 17], [3, 20]]); for (let k = 0; k < 4; k++) fill(x, k % 2 ? '#a4603c' : '#7c4028', [[4.4 + k * 3.4, 7.6 + k * 0.7], [7.8 + k * 3.4, 8.2 + k * 0.7], [7.8 + k * 3.4, 17.6 - k * 0.6], [4.4 + k * 3.4, 18.4 - k * 0.6]]); box(x, '#c8a064', 18, 11, 7, 3.6, 0.8); box(x, '#d8b47c', 1, 3, 2.6, 14, 0.8); line(x, '#e8dcc0', 1, [[1.4, 6], [3.2, 7]]); };
  const end = (up) => (x, w, h) => { sh(x, w / 2, h - 2, 8); fill(x, '#4a2a1c', [[4, up ? 9 : 5], [w - 4, up ? 9 : 5], [w - 6, h - 5], [6, h - 5]]); for (let k = 0; k < 4; k++) box(x, k % 2 ? '#a4603c' : '#7c4028', 5.4 + k * 0.4, (up ? 10 : 6) + k * 2.6, w - 10.8 - k * 0.8, 2.2, 0.4); box(x, '#c8a064', w / 2 - 1.8, up ? 2 : h - 6, 3.6, 7, 0.8); box(x, '#d8b47c', w / 2 - 6, up ? h - 6 : 2, 12, 2.4, 0.8); };
  const ten = (n) => (x) => { for (let i = 0; i < n; i++) { const a = 8 + (i - (n - 1) / 2) * 3.4; fill(x, '#7a5a20', [[a - 1.6, 9], [a, 5.4], [a + 1.6, 9], [a, 11]]); fill(x, '#ffe28a', [[a - 0.9, 8.8], [a, 6.4], [a + 0.9, 8.8], [a, 10]]); } };
  const ring = (n) => (x) => { for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i + 0.5) * Math.PI / 4, on = i < n; oval(x, on ? '#8a6414' : '#9a8c6c', 14 + Math.cos(a) * 11, 14 + Math.sin(a) * 11, on ? 2.1 : 1.1, on ? 2.1 : 1.1); if (on) oval(x, '#ffe07a', 14 + Math.cos(a) * 11, 14 + Math.sin(a) * 11, 1.4, 1.4); } };
  const NUM = ['一', '二', '三', '四', '五', '六', '七', '八'], te = (n) => (x) => { box(x, '#5a4630', 1, 1, 30, 30, 5); box(x, '#f2e6cc', 2.4, 2.4, 27.2, 27.2, 4); x.fillStyle = '#5a4630'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(NUM[n - 1], 16, 17); };
  const L = (n, f) => Object.fromEntries(Array.from({ length: n }, (_, i) => f(i)));
  return { b19_fui_R: [26, 24, side(false)], b19_fui_L: [26, 24, side(true)], b19_fui_U: [20, 24, end(true)], b19_fui_D: [20, 24, end(false)], ...L(4, (i) => [`b19_ten${i + 1}`, [16, 16, ten(i + 1)]]), ...L(9, (i) => [`b19_ring${i}`, [28, 28, ring(i)]]), ...L(8, (i) => [`b19_te${i + 1}`, [32, 32, te(i + 1)]]) };
};
// 絵の 係の 人（render/c19b-people.js）が まだ 無い 間の、仮の 人（field.js の npcSprite の おわりから）
export const temp19b = (kind) => ({ sae: 'onsen_granny', touji: 'innkeeper', shio: 'farmer', kago: 'merchant', hadashi: 'girl', hori: 'farmer' })[/^c19b_([a-z]+?)(?:_|$)/.exec(kind)?.[1]] || '';

// ───── 絵の 係の タイル（render/tiles-c19b.js）が 入る までの 仮の 地面 ─────  render/tiles.js が、絵の 無い 番号だけに 使う（入れば、ひとりでに 使わなく なる）
const mix = (c, k) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')}`;
const RING = { OMARK: '#fff0b0', OMARKON: '#ffffff', OSTEP: '#8c7c58', OSTEPON: '#fff6c8', OPLATE: '#d8d0c4', OPLATEON: '#4c443e' }, SMOKE = new Set(['KTHIN', 'KTHICK', 'KSEA']);
const HIGH = { OCRYS: 1.2, OCRYS2: 1.2, OCLIFF: 0.9, OCLIFF2: 0.9, OWALL: 1.4, OGATE: 1.3, KWALL: 1.4, KWALL2: 1.4, KRING: 0.45, YWALL: 1.4 };
const paint = (k, id) => (p, v = 0, f = 0) => {
  const c = TILE_INFO[id].mapColor, A = [mix(c, 0.93), c, mix(c, 1.05)]; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, A[Math.floor(hash2(x >> 1, y >> 1, (id % 97) + (v & 3)) * 3)]);
  if (RING[k]) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5); if (d < 7 && d > 4.6) p.set(x, y, RING[k]); }
  if (SMOKE.has(k)) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (k === 'KTHIN' ? (x + y + f * 2) % 5 === 0 : Math.hypot((x % 8) - 3.5, (y % 8) - 3.5) < 3) p.set(x, y, mix(c, 1.1));
  if (/^O(THIN|THINON|BRIDGE)$/.test(k)) for (let i = 0; i < 16; i++) { p.set(i, (i * 3 + 2) % 16, mix(c, 1.12)); p.set(i, 0, mix(c, 0.8)); p.set(0, i, mix(c, 0.8)); }
  if (k === 'KSTAIR' || k === 'KDOCK' || k === 'ODOCK') for (let y = 0; y < 16; y += 4) for (let x = 0; x < 16; x++) p.set(x, y, mix(c, 0.72));
};
const NAMES = Object.keys(T).filter((k) => k.startsWith('C19B_'));
export const STUB19B = Object.fromEntries(NAMES.map((k) => [T[k], paint(k.slice(5), T[k])]));
const H = Object.fromEntries(NAMES.map((k) => [T[k], HIGH[k.slice(5)]]).filter(([, h]) => h));
export const stubSpec19b = (id) => (H[id] ? { h: H[id], top: ['t', id, 0, 0], side: ['t', id, 1, 0] } : null);
