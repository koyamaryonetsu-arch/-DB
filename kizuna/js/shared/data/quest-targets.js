





import { MAPS, condOk } from '../maps/index.js?v=9cac4326539a';
import { T } from '../tiles.js?v=9cac4326539a';
import { SKY_OBJECTIVE_TARGETS, C3_LEAD_OBJECTIVE, SKY_MAPS, SKY_FLAG, VEIL } from './sky.js?v=9cac4326539a';
import { ruraPlaceTable, ruraPlaceIds } from './rura-places.js?v=9cac4326539a';
import { CH3_OBJECTIVE_TARGETS, ch3SubQuests } from './story-ch3.js?v=9cac4326539a';
import { CH4_OBJECTIVE_TARGETS } from './story-ch4.js?v=9cac4326539a';
import { CH5_OBJECTIVE_TARGETS } from './story-ch5.js?v=9cac4326539a';
import { CH6_OBJECTIVE_TARGETS } from './story-ch6.js?v=9cac4326539a';
import { CH7_OBJECTIVE_TARGETS } from './story-c7.js?v=9cac4326539a';
import { CH8_OBJECTIVE_TARGETS } from './story-c8.js?v=9cac4326539a';
import { CH9_OBJECTIVE_TARGETS } from './story-c9.js?v=9cac4326539a';
import { CH10_OBJECTIVE_TARGETS } from './story-c10.js?v=9cac4326539a';
import { CH11_OBJECTIVE_TARGETS } from './story-c11.js?v=9cac4326539a';
import { CH12_OBJECTIVE_TARGETS } from './story-c12.js?v=9cac4326539a';
import { CH13_OBJECTIVE_TARGETS } from './story-c13.js?v=9cac4326539a';

import { c13bSubQuests } from './story-c13b.js?v=9cac4326539a';

import { c13cSubQuests } from './story-c13c.js?v=9cac4326539a';
import { labSubQuests } from './sidequests.js?v=9cac4326539a';

import { askPinQuest } from './subquest-hints.js?v=9cac4326539a';

export const OBJECTIVE_TARGETS = {
'ホシミばあちゃんの家（村の南東）へ行こう': [{ npc: 'elder' }],
'星見の丘（村の東門の先）で星の花をつもう': [{ npc: 'star_flower' }],
'村にもどってホシミばあちゃんに星の花を渡そう': [{ npc: 'elder' }],
'北のルミナの町へ行き、町長に会おう': [{ npc: 'mayor' }],
'町長の家（町の北西の建物）を訪ねよう': [{ npc: 'mayor' }],
'大工のガンテツ（町の南東の家）に会おう': [{ npc: 'carpenter' }],
'橋を渡って、東の「なげきの洞窟」へ向かおう': [{ map: 'overworld', x: 153, y: 50 }],
'ささやきの森（町の東）の奥で精霊の木を手に入れよう': [{ npc: 'treant' }],
'ルミナの町の大工ガンテツに精霊の木を届けよう': [{ npc: 'carpenter' }],
'洞窟の奥へ進もう（地下2階にカギがあるらしい）': [{ map: 'cave_b2', x: 6, y: 26 }],
'カギで、奥のとびらを開けよう': [{ npc: 'locked_door' }],
'奥の部屋へ進もう（泉で回復してから行こう）': [{ npc: 'boss_rock' }],
'守り星の石をホシフル村のホシミばあちゃんに届けよう（奥の宝箱も忘れずに）': [{ npc: 'elder' }],
'第1章クリア！ホシミばあちゃんに話しかけると、第2章が始まるよ': [{ npc: 'elder' }],
'村の南のさんばしで、船長さんに会おう': [{ npc: 'captain_pier' }],
'さんばしの先の、しおかぜ号に話しかけて出航しよう。\nカモメ港は南西の「風の島」': [{ npc: 'ship' }],
'港長の家（町の真ん中の下）で、話を聞こう': [{ npc: 'harbor_master' }],
'南の小島の「海鳴りの洞窟」で、光の玉を取り戻そう': [{ map: 'sea', x: 18, y: 61 }, { npc: 'squid_boss' }],
'東の「灯台島」へ行って、灯台守に光の玉を渡そう': [{ npc: 'lh_keeper' }],
'光の道（嵐の島の北側）から嵐の島へ渡り、塔を登ろう': [{ npc: 'storm_tower' }],
'嵐の塔のてっぺんへ登り、嵐の将軍を倒そう': [{ npc: 'storm_general_npc' }],
'風の守り星を、カモメ港の北の「風の祭壇」にもどそう': [{ map: 'sea', x: 24, y: 29 }],
};

Object.assign(OBJECTIVE_TARGETS, SKY_OBJECTIVE_TARGETS);

OBJECTIVE_TARGETS[C3_LEAD_OBJECTIVE] = [{ npc: 'elder' }];
Object.assign(OBJECTIVE_TARGETS, CH3_OBJECTIVE_TARGETS);

Object.assign(OBJECTIVE_TARGETS, CH4_OBJECTIVE_TARGETS);
Object.assign(OBJECTIVE_TARGETS, CH5_OBJECTIVE_TARGETS);

Object.assign(OBJECTIVE_TARGETS, CH6_OBJECTIVE_TARGETS);

Object.assign(OBJECTIVE_TARGETS, CH7_OBJECTIVE_TARGETS);

Object.assign(OBJECTIVE_TARGETS, CH8_OBJECTIVE_TARGETS);

Object.assign(OBJECTIVE_TARGETS, CH9_OBJECTIVE_TARGETS);

Object.assign(OBJECTIVE_TARGETS, CH10_OBJECTIVE_TARGETS);

Object.assign(OBJECTIVE_TARGETS, CH11_OBJECTIVE_TARGETS);

Object.assign(OBJECTIVE_TARGETS, CH12_OBJECTIVE_TARGETS);

Object.assign(OBJECTIVE_TARGETS, CH13_OBJECTIVE_TARGETS);


export function subQuests(c) {
const f = (k) => !!c.flags?.[k];
const has = (id) => (c.items || []).some((e) => e.id === id && e.n > 0) || (c.keyItems || []).includes(id);
const out = [];
if (f('q_mike_start') && !f('q_mike_done')) {
if (f('q_mike_found')) out.push({ name: '迷子のねこミケ', who: 'mike_girl', ready: true, text: 'リリに報告しよう' });
else out.push({ name: '迷子のねこミケ', who: 'mike_girl', find: 'mike', ready: false, text: '星見の丘で探そう' });
}
if (f('q_jelly_start') && !f('q_jelly_done')) {
const n = Math.min(3, (c.items || []).find((i) => i.id === 'jelly')?.n || 0);
out.push({ name: 'コックの特製ゼリー', who: 'cook', ready: n >= 3, text: n >= 3 ? '酒場のコックに届けよう' : `ぷるりんゼリー ${n}/3` });
}
if (f('q_wolf_start') && !f('q_wolf_done')) {
const n = Math.max(0, (c.kills?.wolf || 0) - (c.quests?.wolfBase || 0));
out.push({ name: 'ウルフ退治', who: 'farmer_wolf', ready: n >= 5, text: n >= 5 ? '牧場のおじさんに報告しよう' : `${Math.min(5, n)}/5ひき` });
}
if (has('bottle_letter') && !f('q_bottle_done')) out.push({ name: 'びんの手紙', who: 'mina', ready: true, text: 'カモメ港のミナに渡そう' });

if (f('q_ghost_start') && !f('q_ghost_done')) {
if (has('music_box')) out.push({ name: 'ゆうれいのオルゴール', who: 'night_ghost', ready: true, text: '夜のホシフル村で、幽霊の女の子に渡そう' });
else out.push({ name: 'ゆうれいのオルゴール', who: 'night_ghost', find: 'night_glint', ready: false, text: '夜の星見の丘で探そう' });
}

const count = (id) => (c.items || []).filter((i) => i.id === id).reduce((s, i) => s + (i.n || 0), 0);
out.push(...ch3SubQuests(c, f, has, count));

out.push(...labSubQuests(c, f, has));

out.push(...c13bSubQuests(c, f, has));

out.push(...c13cSubQuests(c, f, has));
return out;
}

let npcIndex = null;
function npcPos(id) {
if (!npcIndex) {
npcIndex = new Map();
for (const m of Object.values(MAPS)) for (const n of m.npcs || []) if (!npcIndex.has(n.id)) npcIndex.set(n.id, { map: m.id, x: Math.floor(n.x), y: Math.floor(n.y) });
}
return npcIndex.get(id) || null;
}


export function liveTargets(c, specs) {
const left = specs.filter((s) => !s.unless || !c?.flags?.[s.unless]);
return left.length ? left : specs;
}

function resolve(spec) {
if (spec.npc) return npcPos(spec.npc);
return MAPS[spec.map] ? { map: spec.map, x: spec.x, y: spec.y } : null;
}





let links = null;
let linksFrom = null;
function mapLinks() {
if (links) return links;
links = [];
for (const m of Object.values(MAPS)) for (const w of m.warps || []) if (w.to?.map) links.push({ from: m.id, x: w.x, y: w.y, to: w.to.map, show: w.show || null });

for (const m of Object.values(MAPS)) {
for (const l of m.links || []) {
const w = (m.warps || []).find((k) => k.x === l.x && k.y === l.y && k.to?.map === l.to);
links.push({ from: m.id, x: l.x, y: l.y, to: l.to, show: l.show || w?.show || null });
}
}

const ship = npcPos('ship');
const cap = npcPos('port_captain');
if (ship && cap) {
links.push({ from: ship.map, x: ship.x, y: ship.y, to: cap.map, show: null });
links.push({ from: cap.map, x: cap.x, y: cap.y, to: ship.map, show: null });
}


for (const m of Object.values(MAPS)) {
const other = m.c11b?.other;
if (!other || !MAPS[other]) continue;
const w0 = (m.warps || [])[0] || { x: m.w >> 1, y: m.h - 1 };
let best = null;
for (let i = 0; i < m.tiles.length; i++) {
if (m.tiles[i] !== T.C11B_DOOR) continue;
const x = i % m.w, y = Math.floor(i / m.w);
const d = Math.abs(x - w0.x) + Math.abs(y - w0.y);
if (!best || d < best.d) best = { x, y, d };
}
if (best) links.push({ from: m.id, x: best.x, y: best.y, to: other, show: null, pair: true });
}

for (const [id, r] of Object.entries(SKY_MAPS)) {
const m = MAPS[id];
if (!m) continue;
for (const [edge, to] of Object.entries(r.edges || {})) {
const need = [SKY_FLAG, ...(SKY_MAPS[to]?.need ? [SKY_MAPS[to].need] : [])];

links.push({ from: id, x: Math.floor(m.w / 2), y: edge === 'north' ? 2 : m.h - 3, to, show: { all: need }, sky: edge });
}
}
linksFrom = new Map();
for (const l of links) {
if (!linksFrom.has(l.from)) linksFrom.set(l.from, []);
linksFrom.get(l.from).push(l);
}
return links;
}




function hopEdges(c, has, mapId, rura) {
const out = [];
const m = MAPS[mapId];

if (SKY_MAPS[mapId] && has(SKY_FLAG)) {
for (const [id, r] of Object.entries(SKY_MAPS)) {
if (id === mapId || (r.need && !has(r.need))) continue;
if (r.aboveVeil && !has(VEIL.open)) continue;
out.push({ to: id, how: 'fly', name: r.name });
}
}

if (rura && m && (m.kind === 'field' || m.kind === 'town' || Object.values(ruraPlaceTable()).some((p) => p.map === mapId && p.cast))) {
for (const id of ruraPlaceIds(c?.visited, c?.flags)) {
const p = ruraPlaceTable()[id];
out.push({ to: p.map || 'overworld', how: 'rura', name: p.name, place: id });
}
}
return out;
}
function firstStep(fromMap, toMap, has = () => true, hops = null) {
if (fromMap === toMap) return null;
mapLinks();
const prev = new Map([[fromMap, null]]);
const q = [fromMap];
for (let h = 0; h < q.length; h++) {
const cur = q[h];
if (cur === toMap) break;
const edges = [...(linksFrom.get(cur) || []), ...(hops ? hopEdges(hops.c, has, cur, hops.rura) : [])];
for (const l of edges) {
if (prev.has(l.to) || (l.show && !condOk(l.show, has))) continue;
prev.set(l.to, { map: cur, link: l });
q.push(l.to);
}
}
if (!prev.has(toMap)) return null;
let node = toMap;
let step = null;
while (prev.get(node)) {
step = prev.get(node).link;
node = prev.get(node).map;
}
if (!step) return null;
return step.how ? { how: step.how, name: step.name, place: step.place || null, to: step.to } : { x: step.x, y: step.y, sky: step.sky || null };
}


export function questRoute(c, from, to, hops = false) {
return hops ? stepOf(c, from, to, routeHas(c)) : firstStep(from, to, routeHas(c));
}
function stepOf(c, from, to, has) {
return firstStep(from, to, has) || firstStep(from, to, has, { c, rura: false }) || firstStep(from, to, has, { c, rura: true });
}



export function objectiveLines(objective) {

const text = (objective || '').replace(/を尋ねよう$/, 'を訪ねよう');
const lines = text.split('\n');
if (lines.length < 2 || !lines.every((l) => OBJECTIVE_TARGETS[l])) return [{ specs: OBJECTIVE_TARGETS[text], label: '次の行き先' }];
return lines.map((l) => {
const head = l.split('：')[0];
return { specs: OBJECTIVE_TARGETS[l], label: head.length <= 2 && head !== l ? `${head}の行き先` : '次の行き先' };
});
}




const routeHas = (c) => (f) => (typeof f === 'string' && f[0] === '@') || !!c?.flags?.[f];
export function questMarks(c, mapId, objective = c?.objective) {
const out = [];
const has = routeHas(c);
const add = (specs, kind, label) => {
const spots = specs.map(resolve).filter(Boolean);
if (!spots.length) return;
const here = spots.filter((p) => p.map === mapId);
if (here.length) {
for (const p of here) out.push({ x: p.x, y: p.y, kind, label, via: false });
return;
}


for (const p of spots) {
const step = stepOf(c, mapId, p.map, has);
if (!step) continue;
if (!step.how) out.push({ x: step.x, y: step.y, kind, label, via: true, ...(step.sky ? { sky: step.sky } : {}) });
return;
}
};
for (const { specs, label } of objectiveLines(objective)) if (specs) add(liveTargets(c, specs), 'main', label);
for (const q of subQuests(c || {})) {
if (q.find) add([{ npc: q.find }], 'sub', q.name);

if (q.at) add([q.at], 'sub', q.name);
add([{ npc: q.who }], q.ready ? 'subReady' : 'sub', q.name);
}

const ask = askPinQuest(c);
if (ask) add([{ npc: ask.npc }], 'ask', ask.who);

const rank = { main: 0, subReady: 1, sub: 2, ask: 3 };
const seen = new Map();
for (const m of out) {
const k = `${m.x},${m.y}`;
const was = seen.get(k);

if (was && was.kind === 'main' && m.kind === 'main' && was.label !== m.label) { seen.set(k, { ...was, label: '次の行き先' }); continue; }
if (!was || rank[m.kind] < rank[was.kind]) seen.set(k, m);
}
return [...seen.values()];
}



export function questHop(c, mapId, objective = c?.objective) {
const has = routeHas(c);
const marks = questMarks(c, mapId, objective).filter((m) => m.kind === 'main');
if (marks.length) return null;
for (const { specs, label } of objectiveLines(objective)) {
if (!specs) continue;
for (const p of liveTargets(c, specs).map(resolve).filter(Boolean)) {
if (p.map === mapId) continue;
const step = stepOf(c, mapId, p.map, has);
if (!step) continue;
return step.how ? { ...step, label } : null;
}
}
return null;
}


export function whereName(spec) {
const p = resolve(spec);
const m = p && MAPS[p.map];
if (!m) return '';

return m.areaName?.(Math.floor(p.x), Math.floor(p.y)) || m.name || '';
}
