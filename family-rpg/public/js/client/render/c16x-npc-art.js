// 第5部 第2章 第2幕・第3幕（第157回 物語の 係）の 遊びの 物: とけない 氷・消えない 火種・石の 道（1マス。1 できたて・2 ひび・3 くずれかけ）・分けた 火・息の けむり
import { Painter } from './pixel.js';

const flame = (p, x, y, h, f) => { const s = f ? 1 : -1; p.ellipse(x, y - h * 0.32, h * 0.34, h * 0.36, '#e8481c'); p.ellipse(x + s * 0.4, y - h * 0.6, h * 0.2, h * 0.36, '#e8481c'); p.ellipse(x, y - h * 0.3, h * 0.25, h * 0.3, '#ff9a34'); p.ellipse(x - s * 0.3, y - h * 0.52, h * 0.12, h * 0.26, '#ff9a34'); p.ellipse(x, y - h * 0.24, h * 0.15, h * 0.2, '#ffe07a'); p.ellipse(x, y - h * 0.18, h * 0.08, h * 0.1, '#fffbe0'); };
export function paintC16xSpecial(kind, dir, f0) {
  const f = f0 % 2;
  if (kind === 'c16x_ice') {
    const p = new Painter(14, 13);
    for (let y = 2; y < 12; y++) p.hline(y < 4 ? 4 - (y - 2) : 2, y < 4 ? 10 + (y - 2) : 11, y, y < 5 ? '#d8f6ff' : y < 9 ? '#8edcf8' : '#5ab4e4');
    p.rect(3, 5, 4, 6, '#aeeaff'); p.vline(7, 4, 11, '#f4fdff'); p.hline(3, 6, 4, '#ffffff'); p.set(4, 6, '#ffffff'); p.set(4, 7, '#ffffff'); p.set(9 + f, 6, '#ffffff'); p.set(10 - f, 9, '#d8f6ff');
    return { p, oc: '#2c5c8c' };
  }
  if (kind === 'c16x_ember') {
    const p = new Painter(14, 16); flame(p, 6.5, 12, 11, f); p.ellipse(6.5, 12.4, 4.4, 2.2, '#7a2c30'); p.ellipse(6.5, 11.6, 3.2, 1.3, '#ff6a34'); p.hline(5, 8, 11, '#ffd070');
    return { p, oc: '#4a1420' };
  }
  if (kind === 'c16x_flame' || kind === 'c16x_flame_low') { const p = new Painter(12, 14), low = kind.endsWith('low'); flame(p, 5.5, 13, low ? 7 : 12, f); return { p, oc: low ? null : '#8a2418' }; }
  const m = /^c16x_stone([123])$/.exec(kind);
  if (m) { // 地面に ねかせる 1マス
    const p = new Painter(16, 16), n = Number(m[1]), hot = n === 3 ? (f ? '#ffb040' : '#ff7a2c') : n === 2 ? '#e8602c' : '#7a4a4c';
    p.rect(0, 0, 16, 16, hot); p.rect(1, 1, 14, 14, n === 3 ? '#6a3438' : '#4a424e'); p.rect(2, 2, 12, 11, n === 3 ? '#84484a' : '#665c6a'); p.hline(3, 12, 2, '#8c8090'); p.hline(3, 8, 3, '#7a707e');
    if (n === 1) { p.set(5, 7, '#544a58'); p.set(10, 9, '#544a58'); p.hline(4, 6, 11, '#544a58'); }
    if (n > 1) for (const [x, y] of [[4, 4], [5, 5], [6, 6], [6, 7], [7, 8], [8, 8], [9, 9], [10, 10], [11, 11]]) p.set(x, y, hot);
    if (n > 2) for (const [x, y] of [[11, 3], [10, 4], [10, 5], [9, 6], [8, 7], [4, 10], [5, 9], [3, 11], [12, 7], [13, 8]]) p.set(x, y, hot);
    return { p, oc: null };
  }
  if (kind === 'c16x_breath') { const p = new Painter(40, 16); for (const [x, y, r] of [[8, 9, 6], [16, 7, 7], [25, 8, 7], [33, 9, 5.4]]) p.ellipse(x + (f ? 0.6 : -0.6), y, r, r * 0.72, '#dcefff'); for (const [x, y, r] of [[10, 8, 4], [20, 7, 6], [29, 8, 4.4]]) p.ellipse(x, y, r, r * 0.66, '#f6fbff'); return { p, oc: null }; }
  return null;
}
export const C16X_SPECIALS = ['c16x_ice', 'c16x_ember', 'c16x_flame', 'c16x_flame_low', 'c16x_stone1', 'c16x_stone2', 'c16x_stone3', 'c16x_breath'];
