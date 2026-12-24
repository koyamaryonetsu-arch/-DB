// 第5部 第2章の マップを 作る 小さな 道具（第157回 物語の 係。c16b.js・c16c.js が つかう）
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
export { npc };
export const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe); // 出る 表が まだ ない 間は 魔物は 出ない
export const after = (f, not) => ({ all: [f].flat(), ...(not ? { not: [not].flat() } : {}) });
export const warp = (m, from, map, to, dir, show) => { m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) }); m.links.push({ x: from.x, y: from.y, to: map, ...(show ? { show } : {}) }); };
export const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
export const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });
export const gate = (m, p, closed, open, flag) => m.gates.push({ x: p.x, y: p.y, open, closed, flag });
export const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
export const base = (id, name, rows, legend, safe, extra) => {
  const t = parseRows16(rows, legend);
  return {
    id, name, kind: 'field', w: t.w, h: t.h, tiles: t.tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
    areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => safe, dark: false, c15: true, ...extra,
  };
};
export const chests = (m, spots, ids, what) => spots.forEach(([x, y], i) => m.chests.push({ id: ids[i], x, y, ...what[ids[i]] }));
export const add = (maps, list) => { for (const m of list) { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); maps[m.id] = m; } };
