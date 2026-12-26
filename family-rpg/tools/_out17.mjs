// 第3章の 4つの 地図: どの 段でも 糸・リレミトで 外へ 出られるか → 着いた 所から 歩いて（出入り口だけで）もどれるか
import { MAPS, condOk, canStand } from '../public/js/shared/maps/index.js';
import { warpWorld, enterMap, useWarp, prev } from './warp-table.mjs';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { itemCount } from '../public/js/shared/stats.js';
const F = {}, N = {};
for (const k of ['c15a', 'c15b', 'c15c', 'c15d', 'c16a', 'c16b', 'c16c', 'c16d', 'c17a', 'c17b', 'c17c', 'c17d']) { F[k] = await import(`../public/js/shared/maps/${k}-flags.js`); N[k] = await import(`../public/js/shared/maps/${k}-names.js`); }
const line = (k) => F[k][`${k.toUpperCase()}_LINE`], mark = (k) => Object.values(N[k][`${k.toUpperCase()}_MARK`] || {});
const before = [...STORY_STEPS, ...['c15a', 'c15b', 'c15c', 'c15d', 'c16a', 'c16b', 'c16c', 'c16d'].flatMap((k) => [...line(k), ...mark(k)])];
const order = ['c17a', 'c17b', 'c17c', 'c17d'].flatMap(line), told = mark('c17a');
const IDS = ['c17a_iron', 'c17a_room', 'c17b_cradle', 'c17b_garden'];
const FROM = { c17a_iron: 'c17a_start', c17a_room: 'c17a_pika', c17b_cradle: 'c17b_start', c17b_garden: 'c17b_last' };
// 歩いて もどる: 出入り口（show を 見る）だけで
function back(from, to, has) {
  const seen = new Set(), q = [from]; let maps = new Set();
  while (q.length) { const p = q.shift(), m = MAPS[p[0]], x = Math.floor(p[1]), y = Math.floor(p[2]), key = `${m.id},${x},${y}`; if (seen.has(key)) continue; seen.add(key); maps.add(m.id); if (m.id === to) return { ok: true, maps: [...maps] };
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) { const nx = x + a, ny = y + b, w = (m.warps || []).find((v) => v.x === nx && v.y === ny && condOk(v.show, has)); if (w?.to && MAPS[w.to.map]) q.push([w.to.map, w.to.x, w.to.y]); else if ((a || b) && canStand(m, nx + 0.5, ny + 0.5, has)) q.push([m.id, nx, ny]); }
    if (seen.size > 400000) break; }
  return { ok: false, maps: [...maps] };
}
const ctx = await warpWorld(), { c, s } = ctx, out = new Map();
for (const id of IDS) for (let i = order.indexOf(FROM[id]); i < order.length; i++) {
  const on = [...before, ...order.slice(0, i + 1), ...(i > order.indexOf('c17a_pika') ? told : [])], flags = Object.fromEntries(on.map((f) => [f, true])), has = (f) => !!flags[f];
  for (const how of ['リレミト', '糸', '羽', 'ルーラ']) for (const walk of [true, false]) {
    c.flags = { ...flags }; if (walk && !prev.has(id)) { out.set(`${id} 道なし`, 1); continue; }
    enterMap(ctx, id, walk); const r = useWarp(ctx, how); let t = r.ok ? `→ ${r.to?.[0]}${r.to?.[3] ? '' : ' 立てない'}` : `× ${r.text.slice(0, 60)}`;
    if (r.ok && r.to && how !== '羽' && how !== 'ルーラ') { const b = back(r.to, id, has); t += b.ok ? ' もどれる' : ` ★もどれない（${b.maps.join()}）`; }
    const k = `${id} ${how}${walk ? '' : '(きろくなし)'} ${t}`; out.set(k, [...(out.get(k) || []), order[i]]);
  }
}
for (const [k, v] of out) console.log(k, '|', v.length > 3 ? `${v[0]}〜${v.at(-1)} ${v.length}段` : [].concat(v).join());
process.exit(0);
