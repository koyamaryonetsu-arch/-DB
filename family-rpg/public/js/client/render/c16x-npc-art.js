// 第5部 第2章 第2幕・第3幕（第157回 物語の 係）の 遊びの 物: とけない 氷・消えない 火種・石の 道（1マス。1 できたて・2 ひび・3 くずれかけ）・分けた 火・息の けむり
import { Painter } from './pixel.js';
import { paintC16bcItem } from './c16bc-item-art.js'; // とけない 氷・火種・石の 道は 絵の 係の 絵

const flame = (p, x, y, h, f) => { const s = f ? 1 : -1; p.ellipse(x, y - h * 0.32, h * 0.34, h * 0.36, '#e8481c'); p.ellipse(x + s * 0.4, y - h * 0.6, h * 0.2, h * 0.36, '#e8481c'); p.ellipse(x, y - h * 0.3, h * 0.25, h * 0.3, '#ff9a34'); p.ellipse(x - s * 0.3, y - h * 0.52, h * 0.12, h * 0.26, '#ff9a34'); p.ellipse(x, y - h * 0.24, h * 0.15, h * 0.2, '#ffe07a'); p.ellipse(x, y - h * 0.18, h * 0.08, h * 0.1, '#fffbe0'); };
export function paintC16xSpecial(kind, dir, f0) {
  const q = paintC16bcItem(kind, f0); if (q) return q;
  const f = f0 % 2;
  if (kind === 'c16x_flame' || kind === 'c16x_flame_low') { const p = new Painter(12, 14), low = kind.endsWith('low'); flame(p, 5.5, 13, low ? 7 : 12, f); return { p, oc: low ? null : '#8a2418' }; }
  if (kind === 'c16x_bigflame') { const p = new Painter(34, 50); flame(p, 16.5, 48, 44, f); return { p, oc: '#8a2418' }; } // 子どもの 竜の「ぼうっ！！」
  if (kind === 'c16x_breath') { const p = new Painter(40, 16); for (const [x, y, r] of [[8, 9, 6], [16, 7, 7], [25, 8, 7], [33, 9, 5.4]]) p.ellipse(x + (f ? 0.6 : -0.6), y, r, r * 0.72, '#dcefff'); for (const [x, y, r] of [[10, 8, 4], [20, 7, 6], [29, 8, 4.4]]) p.ellipse(x, y, r, r * 0.66, '#f6fbff'); return { p, oc: null }; }
  return null;
}
export const C16X_SPECIALS = ['c16x_ice', 'c16x_ember', 'c16x_flame', 'c16x_flame_low', 'c16x_bigflame', 'c16x_stone1', 'c16x_stone2', 'c16x_stone3', 'c16x_breath'];
