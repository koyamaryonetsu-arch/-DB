// 第6部 第2章 第2幕の 置き物と、地面に しく 絵（絵の 係）※ ネタバレ注意。maps/c19b.js の 終わりで decor19b(maps) を 1回 よぶ（maps に 地図が 無ければ 何も しない）
//   絵の 名前は docs/part6-c19b.md の 2。scenery の x・y は 根もと（マス。まん中が .5）、prints の x・y は 絵の まん中の マス。通れる 所は かえない（結晶と えんとつは かべの 上・かべの 手前だけ）
//   同じ 場所に 2つ: 前の 形（not: 変わる 印）と、後の 形（flag: 変わる 印。名前の うしろに b）
import { hash2 } from '../../shared/rng.js';
import { C19B, C19B_MAP as M } from './c19b-flags.js';
import { C19B_MARK as K } from './c19b-names.js';
import { C19B_ROWS as R, C19B_POS as P, PLAY19B } from './c19b-rows.js';
const H = (x, y, s) => hash2(x, y, 1971 + s), at = (id, x, y) => R[id][y]?.[x] ?? 'W', s = (k, x, y, o = {}) => ({ k, x, y, ...o }), hyp = Math.hypot, fl = Math.floor;
// 前と 後の 形を 2つとも
const both = (k, on, x, y, o = {}, after = `${k}b`) => [s(k, x, y, { ...o, not: on }), s(after, x, y, { ...o, flag: on })];
// かべの ふちに ならべる [[種類の 番号, x, y, 大きさ, うらがえし]…]。north … 歩ける 所の 北の かべの 手前・side … 東西の かべの 中・south … 南の かべ（人を かくさない 低い 物）
const edge = (id, wall, { gap = 2.3, sd = 1, clear = [], south = 0, side = 0.6 } = {}) => {
  const l = [], g = (x, y) => !wall.includes(at(id, x, y)), w = R[id][0].length, h = R[id].length, far = (x, y, d) => clear.every(([a, b, r = 2.2]) => hyp(x - a, (y - b) * 1.2) > r) && l.every((q) => hyp(q.x - x, (q.y - y) * 1.3) > d);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (g(x, y)) continue; const X = x + 0.5 + (H(x, y, sd + 1) - 0.5) * 0.6, o = { x: X, z: 0.86 + H(x, y, sd + 2) * 0.3, flip: H(x, y, sd + 3) > 0.5, r: H(x, y, sd + 4), i: l.length };
    const over = [1, 2, 3].findIndex((i) => g(x, y - i) || g(x + 1, y - i) || g(x - 1, y - i)) + 1; // うしろの 歩ける 所まで 何マスか（0 無し）。高い 物で 人を かくさない
    if (g(x, y + 1) && at(id, x, y + 1) !== 'p') { if (over !== 1 && far(X, y + 1.03, gap)) l.push({ ...o, y: y + 1.26, at: over ? 'south' : 'north' }); }
    else if ((g(x - 2, y) && !g(x - 1, y)) || (g(x + 2, y) && !g(x + 1, y))) { if (over !== 1 && H(x, y, sd + 5) < side && far(X, y + 0.9, gap + 0.8)) l.push({ ...o, y: y + 0.9, at: 'side' }); }
    else if (g(x, y - 1) && H(x, y, sd + 6) < south && far(X, y + 0.8, 2)) l.push({ ...o, y: y + 0.8, z: o.z * 0.76, at: 'south' });
  } return l;
};
const spots = (...l) => l.flat(2).filter((p) => p?.x !== undefined).map((p) => [p.x + 0.5, p.y + 0.5, 2.4]);
const o = (e, m = 1) => ({ s: +(e.z * m).toFixed(3), ...(e.flip ? { flip: true } : {}) });

// ───── 音の 島 ─────  布の かかった 結晶は ところどころ（cloth）
const crystals = (id, opt, cloth = 0.2) => edge(id, 'WRw', opt).flatMap((e) => { if (e.at === 'side') return [s(`qokes${2 + (e.i & 1)}`, e.x, e.y, { ...o(e, 1.2), not: K.shizuka })]; if (e.at === 'south') return both(`qokes${e.r < 0.6 ? 0 : 1}`, K.shizuka, e.x, e.y, o(e)); if (e.at === 'north' && e.r < cloth) return both(`qonuno${e.i % 3}`, K.shizuka, e.x, e.y, o(e), 'qonunob'); return both(`qokes${[2, 1, 3, 2, 1, 3, 1][(e.i * 3 + fl(e.r * 2.9)) % 7]}`, K.shizuka, e.x, e.y, o(e)); });
const rings = (id) => (PLAY19B[id].ashi?.marks || []).map((m) => ({ art: 'rin19b', x: m.at[0], y: m.at[1], w: 3, h: 2.4 }));
// ───── 夕けむりの 島 ─────  えんとつ: けむりの 海（~）の 中にも、頭だけ
const sea = (id, sd) => { const l = [], w = R[id][0].length, h = R[id].length; for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) if (at(id, x, y) === '~' && [-1, 0, 1].every((i) => 'W~'.includes(at(id, x + i, y - 1)) || at(id, x + i, y - 1) === '.') && l.every((q) => hyp(q.x - x, (q.y - y) * 1.5) > 2.6) && H(x, y, sd) < 0.5) l.push({ x: x + 0.5, y: y + 0.9, z: 0.8 + H(x, y, sd + 1) * 0.3, r: H(x, y, sd + 2), i: l.length, at: 'sea' }); return l; };
const stacks = (id, opt) => [...edge(id, 'Wo', { gap: 3, south: 0, side: 0.5, ...opt }), ...sea(id, (opt.sd || 1) + 40)].filter((e) => e.at !== 'south').flatMap((e) => { const n = [0, 3, 1, 4, 5, 2, 1, 0, 2][(e.i * 4 + fl(e.r * 2.9)) % 9]; return both(`qhent${n}`, K.hare, e.x, e.y, o(e, 1.1)); });
// 晴れた 後の、長い 影（大きい えんとつだけ。歩ける 地面の 上）
const shades = (id, l, n = 9) => l.filter((q) => q.flag === K.hare && /qhent[0345]b/.test(q.k) && [1, 2, 3].every((i) => '.pC'.includes(at(id, fl(q.x) + i, fl(q.y))))).slice(0, n).map((q) => ({ art: 'kage19b', x: q.x + 3.2, y: q.y - 0.5, w: 7, h: 1.4, flag: K.hare }));
const stainAt = (id) => (PLAY19B[id].fuigo || []).map((f) => ({ art: 'susu19b', x: f.stand[0], y: f.stand[1], w: 2.4, h: 1.8, not: K.hare }));

const o1 = P[M.o1], o2 = P[M.o2], o3 = P[M.o3], k1 = P[M.k1], k2 = P[M.k2], k3 = P[M.k3];
const make = () => {
  const S = {
    [M.o1]: [...crystals(M.o1, { sd: 1, clear: [...spots(o1.south, o1.north, o1.okumi, o1.hashira), [14, 28.6, 5]] }), s('qohashira', o1.hashira.x + 0.5, o1.hashira.y + 0.98), s('qokuwa', o1.hori.x + 1.9, o1.hori.y + 0.9), s('qokago', o1.kago.x - 0.7, o1.kago.y + 0.9), s('qotsuna', 13.4, 29.4, { flag: K.shizuka })],
    [M.o2]: [...crystals(M.o2, { sd: 11, clear: [...spots(o2.south, o2.north, o2.ishi, o2.ie), [10, 35, 3.4], [16.4, 35, 3], [11, 41, 6]] }), s('qoie0', 9.9, 35.4), s('qoie1', 16.3, 35.4), s('qotsubo', 9, 39.98), s('qokago', 13.4, 39.98), s('qoishi', o2.ishi.x + 0.5, o2.ishi.y + 0.98, { not: K.o4 }), s('qoishic', o2.ishi.x + 0.5, o2.ishi.y + 0.98, { flag: K.o4, not: K.shizuka }), s('qoishib', o2.ishi.x + 0.5, o2.ishi.y + 0.98, { flag: K.shizuka }), s('qokoshi', o2.koshi.x + 0.5, o2.koshi.y + 0.98), s('qokuwa', o2.hori.x + 1.7, o2.hori.y + 0.9)],
    [M.o3]: [...crystals(M.o3, { sd: 21, clear: [...spots(o3.south, o3.naru), [o3.ana.x + 0.5, o3.ana.y, 5]] }, 0.08), s('qokasa', o3.ana.x + 0.5, o3.ana.y + 1.4, { s: 1.3, not: C19B.otoBoss }), s('qoana', o3.ana.x + 0.5, o3.ana.y + 1.4, { s: 1.3, flag: C19B.otoBoss }), s('qonaru', o3.naru.x + 0.5, o3.naru.y + 0.98)],
    [M.k1]: stacks(M.k1, { sd: 31, clear: spots(k1.south, k1.north) }),
    [M.k2]: [...stacks(M.k2, { sd: 41, clear: spots(k2.south, k2.north) }).filter((q) => !(q.x > 29 && ((q.y > 11 && q.y < 23) || q.y > 38))), s('qyie', k2.door[0].x + 1.06, k2.door[0].y + 0.96, { s: 1.24 }), s('qyhashira', k2.hashira.x + 0.5, k2.hashira.y + 0.4), s('qykutsu', k2.kutsu.x + 0.5, k2.kutsu.y - 0.1), s('qymaki', k2.kutsu.x + 2.9, k2.kutsu.y - 0.1), ...k2.isu.map((p) => s('qyisu', p.x + 0.5, p.y + 0.9, { flag: C19B.kemuri })),
      s('qyhashira', 30.7, 42.2, { s: 0.9 }), s('qytana', 39.2, 42.4), s('qykama', 41.6, 42.6, { not: K.k4 }), s('qykama', 41.6, 42.6, { flag: K.hare }), s('qykamak', 41.6, 42.6, { flag: K.k4, not: K.hare }), s('qynabe', 41.05, 42.62, { s: 0.8 }), s('qynagashi', 44, 42.6), s('qytaku', k2.taku.x + 1.5, k2.taku.y + 1.9, { s: 1.06 }), s('qykoyomi', 36.6, 42.05), s('qyfuton', 32.4, 47.5), s('qyfuton', 43.6, 47.5, { flip: true })],
    [M.k3]: [...stacks(M.k3, { sd: 51, clear: [...spots(k3.south), [k3.ana.x + 0.5, k3.ana.y - 1.4, 6]] }), ...both('qhfuru', K.hare, k3.ana.x + 0.5, k3.ana.y - 1.1, { s: 1.2 }), s('qhana', k3.ana.x + 0.5, k3.ana.y + 1.2, { flag: C19B.kemuriBoss })],
  };
  const bowl = { art: 'kubo19b', x: 23, y: 8.4, w: 31, h: 15 };
  const G = {
    [M.o1]: [...rings(M.o1), { art: 'hiki19b', x: o1.hashira.x + 2, y: o1.hashira.y - 0.4, w: 2, h: 6.4 }], [M.o2]: rings(M.o2), [M.o3]: [{ ...bowl, not: K.shizuka }, { ...bowl, after: true, flag: K.shizuka }, ...rings(M.o3)],
    [M.k1]: [...stainAt(M.k1), ...shades(M.k1, S[M.k1])], [M.k2]: [...stainAt(M.k2), { art: 'mizo19b', x: k2.hashira.x, y: k2.hashira.y + 0.7, w: 2.6, h: 0.8 }, ...shades(M.k2, S[M.k2])], [M.k3]: [{ art: 'hai19b', x: 20, y: 8, w: 25, h: 11.4 }, ...stainAt(M.k3), ...shades(M.k3, S[M.k3])],
  };
  return [S, G];
};
export function decor19b(maps) { if (!Object.values(M).some((id) => maps[id])) return; const [S, G] = make(); for (const id of Object.keys(S)) { const m = maps[id]; if (m) { m.scenery = [...(m.scenery || []), ...S[id]]; m.prints = [...(m.prints || []), ...G[id]]; } } }
