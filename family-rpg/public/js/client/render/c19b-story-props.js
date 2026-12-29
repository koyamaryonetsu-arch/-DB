// 第6部 第2章 第2幕の 仮の 絵（物語の 係）※ ネタバレ注意。小道具は c18-props.js の ART に まざる（使う 時は c18x_b19_…）。絵の 係の 物（docs/part6-c19b.md の 5）が 同じ 名前で 入れば、そちらに なる
import { T, TILE_INFO } from '../../shared/tiles.js';
import { hash2 } from '../../shared/rng.js';

export const props19b = ({ oval, line, fill, box }) => {
  const sh = (x, a, b, r, s = r * 0.2) => oval(x, 'rgba(20,20,24,0.22)', a, b, r, s);
  // ふいご: じゃばらの 袋・持ち手・先の くだ。d … けむりを 押す 向き
  const side = (flip) => (x, w, h) => { if (flip) { x.translate(w, 0); x.scale(-1, 1); } sh(x, w / 2, h - 2, 11); box(x, '#3a2418', 4, h - 6, 15, 3.4, 0.6); fill(x, '#4a2a1c', [[3, 6], [18, 9], [18, 17], [3, 20]]); for (let k = 0; k < 4; k++) fill(x, k % 2 ? '#a4603c' : '#7c4028', [[4.4 + k * 3.4, 7.6 + k * 0.7], [7.8 + k * 3.4, 8.2 + k * 0.7], [7.8 + k * 3.4, 17.6 - k * 0.6], [4.4 + k * 3.4, 18.4 - k * 0.6]]); box(x, '#c8a064', 18, 11, 7, 3.6, 0.8); box(x, '#d8b47c', 1, 3, 2.6, 14, 0.8); line(x, '#e8dcc0', 1, [[1.4, 6], [3.2, 7]]); };
  const end = (up) => (x, w, h) => { sh(x, w / 2, h - 2, 8); fill(x, '#4a2a1c', [[4, up ? 9 : 5], [w - 4, up ? 9 : 5], [w - 6, h - 5], [6, h - 5]]); for (let k = 0; k < 4; k++) box(x, k % 2 ? '#a4603c' : '#7c4028', 5.4 + k * 0.4, (up ? 10 : 6) + k * 2.6, w - 10.8 - k * 0.8, 2.2, 0.4); box(x, '#c8a064', w / 2 - 1.8, up ? 2 : h - 6, 3.6, 7, 0.8); box(x, '#d8b47c', w / 2 - 6, up ? h - 6 : 2, 12, 2.4, 0.8); };
  const ten = (n) => (x) => { for (let i = 0; i < n; i++) { const a = 8 + (i - (n - 1) / 2) * 3.4; fill(x, '#7a5a20', [[a - 1.6, 9], [a, 5.4], [a + 1.6, 9], [a, 11]]); fill(x, '#ffe28a', [[a - 0.9, 8.8], [a, 6.4], [a + 0.9, 8.8], [a, 10]]); } };
  const NUM = ['一', '二', '三', '四', '五', '六', '七', '八'], te = (n) => (x) => { box(x, '#5a4630', 1, 1, 30, 30, 5); box(x, '#f2e6cc', 2.4, 2.4, 27.2, 27.2, 4); x.fillStyle = '#5a4630'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(NUM[n - 1], 16, 17); };
  const L = (n, f) => Object.fromEntries(Array.from({ length: n }, (_, i) => f(i)));
  // 台本の 小道具: 灯（_k 消えた）・油の 缶・板・わん（_f ふせた）・湯のみ・布（_k 結晶に かかった まま）・いす・毛布・ほどけた 綱と 手ぬぐい
  const hi = (on) => (x) => { sh(x, 10, 29, 7); box(x, '#5a4630', 4, 26, 12, 3, 0.8); box(x, '#7a6040', 6, 23.4, 8, 3, 0.6); box(x, on ? '#fff0c0' : '#8c96a0', 5.6, 10, 8.8, 13.6, 1.4); if (on) { oval(x, 'rgba(255,190,80,0.5)', 10, 17, 4, 5.4); fill(x, '#ff9c30', [[7.8, 20], [10, 12], [12.2, 20]]); fill(x, '#fff6c8', [[9, 20], [10, 15.6], [11, 20]]); } else { line(x, '#3a3a40', 0.9, [[10, 21], [10, 17.6]]); line(x, 'rgba(235,238,240,0.7)', 0.8, [[10, 16], [11, 14], [9.4, 12]]); } for (const a of [5.4, 14]) box(x, '#5a4630', a, 9, 1.2, 15, 0.3); fill(x, '#7a6040', [[4, 9.6], [10, 4.6], [16, 9.6]]); line(x, '#5a4630', 1, [[8, 5], [10, 2.4], [12, 5]]); };
  const kan = (x) => { sh(x, 8, 18, 6); box(x, '#6c5a3c', 3, 7, 10, 11, 1.4); box(x, '#927a50', 4, 8, 3, 9, 0.8); oval(x, '#4a3c28', 8, 7, 5, 1.6); oval(x, '#d8a850', 8, 7, 3.8, 1); fill(x, '#6c5a3c', [[12.4, 9], [16, 6], [16, 7.6], [12.8, 11.4]]); };
  const wan = (n) => (x) => { oval(x, 'rgba(20,20,24,0.2)', 6, 8.4, 4.6, 1.2); if (n) { fill(x, '#8a3c24', [[2, 8], [3.4, 4], [8.6, 4], [10, 8]]); box(x, '#6a2c1a', 4, 2.8, 4, 1.4, 0.3); return; } fill(x, '#8a3c24', [[1.4, 3.4], [10.6, 3.4], [8.4, 8], [3.6, 8]]); oval(x, '#5a2414', 6, 3.4, 4.6, 1.4); oval(x, '#f4ecd8', 6, 3, 3.8, 1.4); };
  const nuno = (x) => { sh(x, 11, 14, 9); fill(x, '#cfc4ac', [[2, 14], [5, 8], [10, 10], [15, 6.4], [20, 13], [12, 15]]); fill(x, '#ece4d0', [[3.6, 13], [6, 9], [10, 11], [14.6, 7.6], [17, 12], [11, 13.4]]); line(x, '#a89c80', 0.7, [[6, 10], [9, 13]]); line(x, '#a89c80', 0.7, [[14.6, 8.4], [13, 12.6]]); };
  const nunok = (x) => { sh(x, 14, 45, 11); fill(x, '#cfc4ac', [[2, 45], [6, 20], [12, 4], [16, 4], [22, 18], [26, 45], [20, 43], [14, 46], [8, 43]]); fill(x, '#ece4d0', [[5, 42], [8.6, 20], [13, 6], [15, 7], [14, 24], [12, 43], [8, 41]]); for (const l of [[[16, 9], [18, 40]], [[20, 20], [22, 41]], [[10, 22], [8, 38]]]) line(x, '#a89c80', 0.9, l); line(x, '#b08a4c', 1.5, [[5.6, 24], [13, 26.4], [23, 23]]); };
  const isu = (x) => { sh(x, 9, 24, 7); for (const a of [3.4, 13]) box(x, '#6a4a2c', a, 4, 1.8, 20, 0.5); for (const b of [5, 8.6]) box(x, '#8c6640', 3.4, b, 11.4, 2, 0.5); box(x, '#a47c50', 2.4, 14, 13.4, 3, 0.8); box(x, '#6a4a2c', 2.8, 17, 1.8, 7.4, 0.4); box(x, '#6a4a2c', 13.6, 17, 1.8, 7.4, 0.4); };
  const mofu = (x) => { sh(x, 9, 12, 7); box(x, '#9c4a34', 2, 4, 14, 8, 2.2); box(x, '#bc6448', 2.6, 4, 12.8, 3.4, 1.6); for (const a of [5, 8.4, 11.8]) line(x, '#e8c89c', 0.8, [[a, 4.4], [a, 11.4]]); };
  const props = { b19_akari: [20, 32, hi(1)], b19_akarik: [20, 32, hi(0)], b19_abura: [17, 20, kan], b19_ita: [16, 22, (x) => { sh(x, 8, 20.6, 7); box(x, '#8c6a44', 2, 2, 12, 18, 0.8); box(x, '#a8845a', 3, 3, 4.6, 16, 0.4); fill(x, '#2c2018', [[14, 8], [12, 9], [13, 11], [11.6, 12.6], [14, 14]]); }], b19_wan: [12, 10, wan(0)], b19_wanf: [12, 10, wan(1)], b19_yunomi: [8, 10, (x) => { box(x, '#4c6a74', 1.4, 2, 5.2, 7, 1); oval(x, '#3a5058', 4, 2.4, 2.6, 0.9); oval(x, '#a8b468', 4, 2.5, 1.9, 0.6); }], b19_nuno: [22, 17, nuno], b19_nunok: [28, 48, nunok], b19_isu: [18, 26, isu], b19_mofu: [18, 14, mofu], b19_shiwa: [18, 12, (x) => { line(x, '#8a6a40', 1.8, [[1, 8], [6, 5], [11, 8.4], [17, 6]]); fill(x, '#e4e8ea', [[7, 6], [14, 4.6], [15, 10], [8, 11]]); line(x, '#4c86a8', 0.8, [[8, 8.4], [14.6, 7]]); oval(x, '#8c8c90', 11, 10, 2, 1.3); }] };
  return { ...props, b19_fui_R: [26, 24, side(false)], b19_fui_L: [26, 24, side(true)], b19_fui_U: [20, 24, end(true)], b19_fui_D: [20, 24, end(false)], ...L(4, (i) => [`b19_ten${i + 1}`, [16, 16, ten(i + 1)]]), ...L(8, (i) => [`b19_te${i + 1}`, [32, 32, te(i + 1)]]) };
};
// 絵の 係の 人（render/c19b-people.js）が まだ 無い 間の、仮の 人（field.js の npcSprite の おわりから）
const FORM = /^(c18a_haruka|c18c_towa|c18b_seto|c18b_kuga|c18c_homori_o|c18d_seto|c19a_okumi)_[a-z_]+$/; // 前からの 人の、まだ 無い 形は ふつうの 立ち姿
export const temp19b = (kind) => FORM.exec(kind)?.[1] || ({ sae: 'onsen_granny', touji: 'innkeeper', shio: 'farmer', kago: 'merchant', hadashi: 'girl', hori: 'farmer' })[/^c19b_([a-z]+?)(?:_|$)/.exec(kind)?.[1]] || '';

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
