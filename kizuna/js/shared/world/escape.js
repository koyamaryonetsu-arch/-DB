











import { MAPS } from '../maps/index.js?v=fa5bfdad8296';
import { ITEMS } from '../data/items.js?v=fa5bfdad8296';
import { itemCount, removeItem } from '../stats.js?v=fa5bfdad8296';
import { warpParty } from './travel.js?v=fa5bfdad8296';
import { treasureExitPoint } from './treasure.js?v=fa5bfdad8296';

import { secretEscape } from './secret.js?v=fa5bfdad8296';
import { SD_NAME } from '../data/secret.js?v=fa5bfdad8296';


export function isDungeonMap(m) {
return !!m && m.kind === 'dungeon' && !m.indoor;
}


export function noteDungeonEntry(s, from, toMap) {
const c = s?.char;
if (!c || !from || from.map === toMap) return;
const a = MAPS[from.map], b = MAPS[toMap];
if (!b) return;
if (isDungeonMap(b)) {
if (a && !isDungeonMap(a) && Number.isFinite(from.x) && Number.isFinite(from.y)) {
c.dungeonFrom = { map: from.map, x: from.x, y: from.y, dir: from.dir || 'down', in: toMap };
}
} else if (c.dungeonFrom) delete c.dungeonFrom;
}


function chainOf(mapId) {
const floors = [mapId];
const seen = new Set(floors);
const exits = [];
for (let i = 0; i < floors.length && i < 64; i++) {
for (const w of MAPS[floors[i]]?.warps || []) {
const to = w?.to;
const m = to && MAPS[to.map];
if (!m) continue;
if (isDungeonMap(m)) {
if (!seen.has(m.id)) {
seen.add(m.id);
floors.push(m.id);
}
} else if (!exits.some((e) => e.map === to.map && Math.hypot(e.x - to.x, e.y - to.y) < 1.5)) {
exits.push({ map: to.map, x: to.x, y: to.y, dir: to.dir || 'down' });
}
}
}
return { floors: seen, exits };
}


export function dungeonExit(world, s) {
const m = MAPS[s?.map];
if (!isDungeonMap(m)) return null;

if (m.tm) return treasureExitPoint(m.id);
const { floors, exits } = chainOf(m.id);
const from = s.char?.dungeonFrom;
const fromOk = from && MAPS[from.map] && !isDungeonMap(MAPS[from.map]) && (!from.in || floors.has(from.in));
if (exits.length) {
if (fromOk) {
const near = exits.filter((e) => e.map === from.map).sort((p, q) => Math.hypot(p.x - from.x, p.y - from.y) - Math.hypot(q.x - from.x, q.y - from.y))[0];
if (near) return near;
}
return exits[0];
}
return fromOk ? { map: from.map, x: from.x, y: from.y, dir: from.dir || 'down' } : null;
}



export function noEscapeText(name, map = null) {
return `${name}を使おうとした…。\nしかし、不思議な力にはばまれて、使えない！\n（${map?.noEscapeHint || 'ピラミッドの中では、来た道を歩いてもどろう'}）`;
}


export function useEscapeItem(world, s, id, reply) {
const c = s.char;
const it = ITEMS[id];
if (itemCount(c, id) < 1) return reply(false, '持っていない');
const here = MAPS[s.map];
if (!isDungeonMap(here)) return reply(false, `ここでは使えない。\n（${it.name}は、洞窟や塔の中で使う道具）`);

if (here.sd?.floor) {
removeItem(c, id, 1);
const note = secretEscape(world, s, it.name);
return reply(true, `${c.name}は${it.name}を使った！\n糸をたどって、${SD_NAME}の入口へもどってきた！\n${note}`);
}

if (here.noEscape) return reply(false, noEscapeText(it.name, here));
const to = dungeonExit(world, s);
if (!to) return reply(false, `${it.name}を使った！\nしかし、糸がどこにもつながっていない…`);
removeItem(c, id, 1);

warpParty(world, s, to);
return reply(true, `${c.name}は${it.name}を使った！\n糸をたどって、${here.name.split('　')[0]}の外へもどってきた！`);
}
