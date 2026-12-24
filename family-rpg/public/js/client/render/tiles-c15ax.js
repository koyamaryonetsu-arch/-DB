// 第5部 第1章 第1幕の 物語の 係の タイル（第150回。1401〜1440 … C15AX_）と、絵の 係の タイル（1301〜1400 … render/tiles-c15a.js）が ない 間の かわり（C15A_STUBS）。render/tiles-c9a.js が まぜる
// ※ ネタバレ注意（docs/plan-part5.md）
import { T, TILE_INFO } from '../../shared/tiles.js';
import { C15A_PAINTERS } from './tiles-c15a.js';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mul = (h, k) => `#${hex(h).map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('')}`;
const dots = (p, v, c, n) => { for (let i = 0; i < n; i++) p.set((i * 7 + v * 5 + 3) % 16, (i * 11 + v * 3 + 2) % 16, c); };

// ───── かわりの 絵（地図の 色の べた塗り ＋ 点。立って いる 物は 箱）─────
const FLAT = new Set(['SAND', 'WET', 'FOAM', 'SEA', 'PRINT', 'POOL', 'POOLRIM', 'GRASS', 'FLOWER', 'RIVER', 'STONE', 'SHELL', 'TRAIL', 'TALL', 'HILLROCK', 'GPRINT', 'REED', 'NEST', 'SFLOOR', 'SRAMP', 'UPHOLE', 'STOP', 'SKY']);
const GROUND = { TREE: 'GRASS', UMBRELLA: 'GRASS', BUD: 'GRASS', BONE: 'GRASS', THICK: 'TALL', FERN: 'GRASS', PEARL: 'SFLOOR', CORAL: 'SFLOOR', ASH: 'SFLOOR', DRUM: 'SFLOOR', HORN: 'STOP' };
const col = (id) => TILE_INFO[id].mapColor;
function stub(name, id) {
  return (p, v = 0, f = 0) => {
    if (FLAT.has(name)) {
      const c = col(id);
      p.rect(0, 0, 16, 16, c); dots(p, v + (f || 0), mul(c, 0.92), 6); dots(p, v + 2, mul(c, 1.07), 5);
      if (name === 'FLOWER') for (const [x, y, q] of [[4, 5, '#ffffff'], [11, 9, '#f08ab0'], [7, 13, '#ffd24a']]) p.ellipse(x, y, 1.4, 1.4, q);
      if (name === 'TALL' || name === 'REED') for (let i = 0; i < 6; i++) p.vline((i * 3 + v) % 16, 3 + (i % 3) * 3, 15, mul(c, i % 2 ? 0.8 : 1.12));
      if (name === 'PRINT') { p.ellipse(5, 5, 1.6, 2.2, mul(c, 0.85)); p.ellipse(11, 11, 1.6, 2.2, mul(c, 0.85)); }
      if (name === 'UPHOLE') p.ellipse(8, 8, 6, 5, '#2a2030');
      return;
    }
    if (name === 'SWALL' || name === 'CLIFF') { const c = col(id); p.rect(0, 0, 16, 16, c); p.rect(0, 0, 16, 3, mul(c, 1.15)); p.rect(0, 13, 16, 3, mul(c, 0.8)); dots(p, v, mul(c, 0.9), 7); return; }
    stub(GROUND[name] || 'SAND', T[`C15A_${GROUND[name] || 'SAND'}`])(p, v);
    prop(name, col(id))(p, f);
  };
}
const prop = (name, c) => (p, f = 0) => {
  switch (name) {
    case 'FIRE': p.ellipse(8, 12, 6, 2.6, '#6a6270'); p.ellipse(8, 9 - f % 2, 3.4, 4.6, '#ff8a2a'); p.ellipse(8, 10, 2, 3, '#ffe07a'); return;
    case 'PIT': p.ellipse(8, 11, 6, 3, '#6a6270'); p.ellipse(8, 11, 4, 1.8, '#3a3038'); return;
    case 'LOG': case 'DRIFT': p.rect(1, 7, 14, 6, mul(c, 0.8)); p.rect(1, 7, 14, 2, mul(c, 1.2)); return;
    case 'BOARD': p.rect(7, 9, 2, 6, mul(c, 0.6)); p.rect(1, 2, 14, 8, mul(c, 0.8)); p.rect(2, 3, 12, 6, c); p.hline(4, 11, 5, mul(c, 0.6)); return;
    case 'PEARL': p.ellipse(8, 9, 5, 5, mul(c, 0.86)); p.ellipse(7, 8, 3.6, 3.6, c); p.set(6, 6, '#ffffff'); return;
    case 'DRUM': case 'BIGDRUM': p.rect(3, 6, 10, 8, mul(c, 0.8)); p.ellipse(8, 6, 5, 2, '#fff0d8'); return;
    default: p.rect(1, 2, 14, 13, mul(c, 0.72)); p.rect(1, 1, 14, 11, c); p.rect(2, 2, 12, 2, mul(c, 1.15));
  }
};
export const C15A_STUBS = Object.fromEntries(Object.keys(T).filter((k) => k.startsWith('C15A_')).map((k) => [T[k], stub(k.slice(5), T[k])]));

// ───── 物語の 係の 小物 ─────
const sand = (p, v) => C15A_PAINTERS[T.C15A_SAND](p, v), shell = (p, v) => C15A_PAINTERS[T.C15A_SFLOOR](p, v);
const X = {
  TENTSPOT: (p) => { p.rect(2, 8, 12, 5, '#a8683c'); p.rect(2, 8, 12, 2, '#d89a68'); for (const x of [4, 11]) p.rect(x, 7, 1, 7, '#6a4426'); },
  ROPE: (p) => { p.rect(3, 7, 2, 7, '#8a5a30'); for (let i = 0; i < 10; i++) p.set(5 + i, 8 + Math.round(Math.sin(i / 3) * 1.4) + (i >> 2), '#e8d8a8'); },
  LID: (p) => { p.ellipse(8, 9, 7, 6.4, '#a88878'); p.ellipse(8, 8, 6, 5.4, '#d8b8a8'); for (let i = 0; i < 40; i++) { const a = i * 0.42, r = i * 0.13; p.set(Math.round(8 + Math.cos(a) * r), Math.round(8 + Math.sin(a) * r), '#8a6a60'); } },
  BATH: (p) => { p.ellipse(8, 10, 7, 4.6, '#a888c8'); p.ellipse(8, 9, 5.4, 2.8, '#8ad8e8'); },
  PICTURE: (p) => { p.rect(1, 2, 14, 11, '#b89088'); p.rect(2, 3, 12, 9, '#e8ccc0'); for (const [x, r] of [[4, 1.7], [7, 0.8], [9, 0.8], [12, 1.7]]) p.ellipse(x, 7.4, r, r, '#c8483a'); },
  BIGDRUM: prop('DRUM', '#d8954a'),
  DOWNHOLE: (p) => { p.ellipse(8, 8, 6.4, 5, '#8a7080'); p.ellipse(8, 8.6, 5.4, 4, '#2a2030'); },
  LINE: (p) => { p.rect(1, 2, 1, 12, '#8a5a30'); p.rect(14, 2, 1, 12, '#8a5a30'); p.hline(1, 14, 3, '#e8d8a8'); p.rect(3, 4, 4, 5, '#6ab0e0'); p.rect(9, 4, 4, 6, '#f0f0f0'); p.set(11, 8, '#c8a060'); },
  BASE: null,
};
const SHELLY = new Set(['LID', 'PICTURE', 'DOWNHOLE']);
export const C15AX_PAINTERS = Object.fromEntries(Object.entries(X).map(([k, fn]) => [T[`C15AX_${k}`], (p, v, f) => { (SHELLY.has(k) ? shell : sand)(p, v); fn?.(p, f); }]));
export const C15AX_FRAMES = { [T.C15A_FIRE]: 2, [T.C15A_SEA]: 2, [T.C15A_POOL]: 2, [T.C15A_RIVER]: 2, [T.C15A_FOAM]: 2 };
export const C15AX_SPEED = { [T.C15A_FIRE]: 180, [T.C15A_SEA]: 700, [T.C15A_POOL]: 700, [T.C15A_RIVER]: 500, [T.C15A_FOAM]: 600 };
export const C15AX_FLOOR_H = {};
// 2.5D: 貝の かべ・がけ・貝の ふたは ブロック
export function c15axBlockSpec(id, v) {
  if (id === T.C15A_SWALL || id === T.C15A_CLIFF) return { h: 1.5, wall: true, top: ['t', id, v, 0], side: ['t', id, v, 0] };
  if (id === T.C15AX_LID || id === T.C15AX_PICTURE) return { h: 1.5, wall: true, top: ['t', T.C15A_SWALL, v, 0], side: ['t', T.C15A_SWALL, v, 0], south: ['t', id, v, 0] };
  return null;
}
// 2.5D で 立てる 小物（絵の 係の 立つ 絵が できるまでは、本体の かわりの 物も）
const stand = (fn) => [16, 16, (p, f) => fn(p, f)];
export const C15AX_PROPS = { [T.C15AX_ROPE]: stand(X.ROPE), [T.C15AX_LINE]: stand(X.LINE), [T.C15AX_TENTSPOT]: stand(X.TENTSPOT) };
export const C15AX_PROPS_KEEP = new Set(Object.keys(C15AX_PROPS).map(Number));
export const C15AX_THEMES = {};
