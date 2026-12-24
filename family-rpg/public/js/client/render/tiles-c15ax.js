// 第5部 第1章 第1幕の 物語の 係の タイル（第150回。1401〜1440 … C15AX_）。地面と 立つ 物は 絵の 係（render/tiles-c15a.js・c15-scenery.js）。render/tiles-c9a.js が まぜる
// ※ ネタバレ注意（docs/plan-part5.md）
import { T } from '../../shared/tiles.js';
import { C15A_PAINTERS, c15aBlockSpec } from './tiles-c15a.js';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mul = (h, k) => `#${hex(h).map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0')).join('')}`;

const drum = (c) => (p) => { p.rect(3, 6, 10, 8, mul(c, 0.8)); p.ellipse(8, 6, 5, 2, '#fff0d8'); };

// ───── 物語の 係の 小物 ─────
const sand = (p, v) => C15A_PAINTERS[T.C15A_SAND](p, v, 0, 0), shell = (p, v) => C15A_PAINTERS[T.C15A_SFLOOR](p, v, 0, 0);
const X = {
  TENTSPOT: (p) => { p.rect(2, 8, 12, 5, '#a8683c'); p.rect(2, 8, 12, 2, '#d89a68'); for (const x of [4, 11]) p.rect(x, 7, 1, 7, '#6a4426'); },
  ROPE: (p) => { p.rect(3, 7, 2, 7, '#8a5a30'); for (let i = 0; i < 10; i++) p.set(5 + i, 8 + Math.round(Math.sin(i / 3) * 1.4) + (i >> 2), '#e8d8a8'); },
  LID: (p) => { p.ellipse(8, 9, 7, 6.4, '#a88878'); p.ellipse(8, 8, 6, 5.4, '#d8b8a8'); for (let i = 0; i < 40; i++) { const a = i * 0.42, r = i * 0.13; p.set(Math.round(8 + Math.cos(a) * r), Math.round(8 + Math.sin(a) * r), '#8a6a60'); } },
  BATH: (p) => { p.ellipse(8, 10, 7, 4.6, '#a888c8'); p.ellipse(8, 9, 5.4, 2.8, '#8ad8e8'); },
  PICTURE: (p) => { p.rect(1, 2, 14, 11, '#b89088'); p.rect(2, 3, 12, 9, '#e8ccc0'); for (const [x, r] of [[4, 1.7], [7, 0.8], [9, 0.8], [12, 1.7]]) p.ellipse(x, 7.4, r, r, '#c8483a'); },
  BIGDRUM: drum('#d8954a'),
  DOWNHOLE: (p) => { p.ellipse(8, 8, 6.4, 5, '#8a7080'); p.ellipse(8, 8.6, 5.4, 4, '#2a2030'); },
  LINE: (p) => { p.rect(1, 2, 1, 12, '#8a5a30'); p.rect(14, 2, 1, 12, '#8a5a30'); p.hline(1, 14, 3, '#e8d8a8'); p.rect(3, 4, 4, 5, '#6ab0e0'); p.rect(9, 4, 4, 6, '#f0f0f0'); p.set(11, 8, '#c8a060'); },
  BASE: null,
};
const SHELLY = new Set(['LID', 'PICTURE', 'DOWNHOLE']);
export const C15AX_PAINTERS = Object.fromEntries(Object.entries(X).map(([k, fn]) => [T[`C15AX_${k}`], (p, v, f) => { (SHELLY.has(k) ? shell : sand)(p, v); fn?.(p, f); }]));
export const C15AX_FRAMES = {};
export const C15AX_SPEED = {};
export const C15AX_FLOOR_H = {};
// 2.5D: 貝の かべ・がけ・貝の ふたは ブロック
export function c15axBlockSpec(id, v) {
  return id === T.C15AX_LID || id === T.C15AX_PICTURE ? { ...c15aBlockSpec(T.C15A_SWALL, v), south: ['t', id, v, 0] } : null;
}
// 2.5D で 立てる 小物
const stand = (fn) => [16, 16, (p, f) => fn(p, f)];
export const C15AX_PROPS = { [T.C15AX_ROPE]: stand(X.ROPE), [T.C15AX_LINE]: stand(X.LINE), [T.C15AX_TENTSPOT]: stand(X.TENTSPOT) };
export const C15AX_PROPS_KEEP = new Set(Object.keys(C15AX_PROPS).map(Number));
export const C15AX_THEMES = {};
