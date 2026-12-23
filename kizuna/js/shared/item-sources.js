




import { ITEMS } from './data/items.js?v=9cac4326539a';
import { MONSTERS } from './data/monsters.js?v=9cac4326539a';
import { MAT_DROPS, DROP_N } from './data/loot.js?v=9cac4326539a';
import { ENCOUNTER_TABLES } from './data/encounters.js?v=9cac4326539a';
import { NIGHT_ZONES } from './data/night.js?v=9cac4326539a';
import { SHOPS } from './data/shops.js?v=9cac4326539a';
import { MAPS } from './maps/index.js?v=9cac4326539a';

import { JOB5_THEME_NAMES } from './data/items-r117-job5.js?v=9cac4326539a';
import { JOB5_TIER_LV } from './job5-loot.js?v=9cac4326539a';

let cache = null;


export const EXTRA_SOURCES = {
limit_stone: ['宝の地図の洞窟（Lv30から）の主の宝箱', '闘技場のランク9・10のごほうび', '秘密のダンジョンの30階からの休み所'],

fq_star_charm: ['お仕事いらい「ルミナの、星をこわがる子どもたち」のごほうび'],

c12d_necklace: ['水の国の王からもらう（第4部第1章の最後）'],

c13d_bracelet: ['四つの国の王からもらう（第4部第2章の最後）'],

qv_gold_antler5: ['手配書「黄金の角の大ジカ」の幻の強さのごほうび', '幻の強さの大ジカがまれに落とす'],
qv_blue_plume5: ['手配書「青い火の鳥」の幻の強さのごほうび', '幻の強さの火の鳥がまれに落とす'],
qv_rain_orb5: ['手配書「雨よびの大ガエル」の幻の強さのごほうび', '幻の強さの大ガエルがまれに落とす'],
qv_rainbow_shell5: ['手配書「七色こうらの大ガニ」の幻の強さのごほうび', '幻の強さの大ガニがまれに落とす'],
};


export function job5SourceText(id) {
const it = ITEMS[id];
if (it?.src !== 'job5') return '';
const th = JOB5_THEME_NAMES[it.theme];
const lv = JOB5_TIER_LV[it.jobTier];
return `宝の地図の主（${th ? `${th}の地図・` : ''}Lv${lv}から。金の地図で出やすい）`;
}


function zonePlaces() {
const out = new Map();
const add = (table, p) => {
if (!out.has(table)) out.set(table, []);
const list = out.get(table);
if (!list.some((x) => x.map === p.map && x.name === p.name)) list.push(p);
};
for (const m of Object.values(MAPS)) {
if (!m.spawnCounts) continue;
const zones = Object.keys(m.spawnCounts);

const names = new Map();
if (m.kind === 'field' && typeof m.zoneAt === 'function' && typeof m.areaName === 'function') {
const step = Math.max(1, Math.floor(Math.max(m.w, m.h) / 120));
const tally = new Map();
for (let y = 0; y < m.h; y += step) {
for (let x = 0; x < m.w; x += step) {
const z = m.zoneAt(x, y);
if (!z || !zones.includes(z)) continue;
const nm = m.areaName(x, y);
if (!nm) continue;
const t = tally.get(z) || new Map();
t.set(nm, (t.get(nm) || 0) + 1);
tally.set(z, t);
}
}
for (const [z, t] of tally) names.set(z, [...t].sort((a, b) => b[1] - a[1])[0][0]);
}
for (const z of zones) {
const p = { map: m.id, name: names.get(z) || m.name, field: m.kind === 'field' };
add(z, p);
if (NIGHT_ZONES[z]) add(NIGHT_ZONES[z], { ...p, night: true });
}
}
return out;
}


function build() {
const places = zonePlaces();
const mon = new Map();
for (const [table, list] of Object.entries(ENCOUNTER_TABLES)) {
const ps = places.get(table);
if (!ps || !Array.isArray(list)) continue;
for (const e of list) {
for (const [sp] of e.group || []) {
if (!mon.has(sp)) mon.set(sp, []);
const l = mon.get(sp);
for (const p of ps) if (!l.some((x) => x.map === p.map && x.name === p.name)) l.push(p);
}
}
}

const drops = new Map();
const addDrop = (id, sp, n, kind) => {
if (!id || !ITEMS[id]) return;
if (!drops.has(id)) drops.set(id, []);
const l = drops.get(id);
if (!l.some((x) => x.species === sp)) l.push({ species: sp, n, kind });
};
for (const [sp, m] of Object.entries(MONSTERS)) {
const d = m.drops || {};
if (d.common) addDrop(d.common[0], sp, d.common[1] || DROP_N.common, 'common');
if (d.rare) addDrop(d.rare[0], sp, d.rare[1] || DROP_N.rare, 'rare');
if (d.boss) for (const id of [].concat(d.boss)) addDrop(id, sp, 1, 'boss');
if (d.bonus) for (const id of [].concat(d.bonus)) addDrop(id, sp, 1, 'boss');
}
for (const [sp, [id, n]] of Object.entries(MAT_DROPS)) addDrop(id, sp, n || DROP_N.mat, 'mat');

const shops = new Map();

for (const sh of Object.values(SHOPS)) for (const id of [...(sh.items || []), ...(sh.more || []).flatMap((m) => m.items || [])]) {
if (!shops.has(id)) shops.set(id, []);
if (!shops.get(id).includes(sh.name)) shops.get(id).push(sh.name);
}
const chests = new Map();
for (const m of Object.values(MAPS)) for (const ch of m.chests || []) {
if (!ch?.item || !ITEMS[ch.item]) continue;
if (!chests.has(ch.item)) chests.set(ch.item, []);
const nm = m.kind === 'field' && typeof m.areaName === 'function' ? m.areaName(ch.x, ch.y) || m.name : m.name;
if (!chests.get(ch.item).includes(nm)) chests.get(ch.item).push(nm);
}
return { mon, drops, shops, chests };
}
const data = () => (cache ||= build());


export function monsterPlaces(species) {
return data().mon.get(species) || [];
}




export function itemSources(id, seen = () => true) {
const d = data();
const out = [];

const lv = (sp) => MONSTERS[sp]?.lv || 99;
for (const x of (d.drops.get(id) || []).slice().sort((a, b) => lv(a.species) - lv(b.species) || a.n - b.n)) {
const ps = monsterPlaces(x.species);
if (!ps.length && x.kind !== 'boss' && !MONSTERS[x.species]?.boss) continue;
const dungeon = ps.length > 0 && ps.every((p) => !p.field);

const names = [...new Set(ps.map((p) => String(p.name).split('　')[0]))];
out.push({ kind: 'monster', species: x.species, name: seen(x.species) ? MONSTERS[x.species]?.name || x.species : '？？？', seen: !!seen(x.species), places: names, dungeon, n: x.n, boss: x.kind === 'boss' || !!MONSTERS[x.species]?.boss });
}
for (const name of d.shops.get(id) || []) out.push({ kind: 'shop', name });
for (const name of d.chests.get(id) || []) out.push({ kind: 'chest', name });
for (const name of EXTRA_SOURCES[id] || []) out.push({ kind: 'note', name });
const j5 = job5SourceText(id);
if (j5) out.push({ kind: 'note', name: j5 });
return out;
}


export function sourceText(s, maxPlaces = 2) {
if (s.kind === 'shop') return `${s.name}で売っている`;
if (s.kind === 'chest') return `${s.name}の宝箱`;
if (s.kind === 'note') return s.name;
const where = s.places.length ? `（${s.places.slice(0, maxPlaces).join('・')}${s.places.length > maxPlaces ? 'など' : ''}）` : s.boss ? '（ボス）' : '';

const often = s.boss ? '' : s.n <= 5 ? 'よく' : s.n <= 12 ? '時々' : 'たまに';
return `${s.name}が${often}落とす${where}`;
}
