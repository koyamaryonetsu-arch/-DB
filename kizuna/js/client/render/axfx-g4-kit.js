
import { rnd } from './axkit.js?v=fa5bfdad8296';


export function add(c, kind, o) {
const x = o.x ?? o.x0 ?? (o.pts ? o.pts[0][0] : 0), y = o.y ?? o.y0 ?? (o.pts ? o.pts[0][1] : 0);
c.fx.add({ life: 600, delay: 0, seed: Math.random() * 100, ...o, kind, x, y });
}

export const obj = (c, shape, o) => add(c, 'g4Obj', { shape, ...o });

export const bg = (c, v, o = {}) => add(c, 'g4Bg', { v, x: 0, y: 0, life: c.len - 120, fout: 360, ...o });

export function darken(c, a, o = {}) {
c.k.tint(o.color || '#04020c', { a, life: o.life ?? c.len, fin: o.fin ?? 60, fout: o.fout ?? 260, delay: o.delay || 0 });
}

export const hands = (c, up = 22) => ({ x: c.from.x, y: c.fromAlly ? Math.max(c.H - 36, c.from.y - up) : c.from.y + 4 });

export const ground = (c, t, dy = 20) => Math.min(c.H - 4, t.y + dy);

export const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

export const ringPts = (x, y, r, n = 6, sy = 0.5) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * r, y + Math.sin((i / n) * Math.PI * 2) * r * sy]);
export const jitter = (v, a) => v + rnd(-a, a);

export const per = (c, n, min = 1) => (c.n === 1 ? n : Math.max(min, Math.round((n * 1.4) / c.n)));

export const solo = (c, n) => (c.all ? 0 : n);
