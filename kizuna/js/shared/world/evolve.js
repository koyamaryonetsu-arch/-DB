













import { MONSTERS } from '../data/monsters.js?v=9cac4326539a';
import { ITEMS, SLOTS } from '../data/items.js?v=9cac4326539a';
import { MONSTER_FRIENDS, levelEvolveTo, stoneEvolveTo } from '../data/companions.js?v=9cac4326539a';
import { addItem, removeItem, canEquipMonster, fullHeal } from '../stats.js?v=9cac4326539a';
import { ensureCompanions, partyOf } from './party.js?v=9cac4326539a';


export function evolvedName(name, from, to) {
if (name === MONSTERS[from]?.name) return MONSTERS[to].name;
const i = (MONSTER_FRIENDS[from]?.names || []).indexOf(name);
if (i >= 0) return MONSTER_FRIENDS[to]?.names?.[i] || MONSTERS[to].name;
return name;
}



export function evolveEntry(c, e, to) {
const ch = e?.char;
if (!ch || e.kind !== 'monster' || !MONSTERS[to] || !MONSTER_FRIENDS[to]) return { ok: false };
const from = ch.species;
const oldName = ch.name;
ch.species = to;
e.species = to;
ch.name = String(evolvedName(oldName, from, to)).slice(0, 8);

const stowed = [];
ch.equip = ch.equip || {};
for (const slot of SLOTS) {
const id = ch.equip[slot];
if (!id || canEquipMonster(to, id)) continue;
addItem(c, id, 1);
ch.equip[slot] = null;
stowed.push(id);
}
delete ch.evolveTo;
fullHeal(ch);

c.bestiary = c.bestiary || {};
const b = c.bestiary[to] || (c.bestiary[to] = {});
b.friend = (b.friend || 0) + 1;
b.evolved = (b.evolved || 0) + 1;

const next = levelEvolveTo(ch);
if (next) ch.evolveTo = next;
return { ok: true, from, to, oldName, name: ch.name, stowed };
}


export function pendingEvolve(c) {
if (!Array.isArray(c?.companions)) return null;
for (const e of c.companions) {
const ch = e?.char;
if (e?.kind !== 'monster' || !ch?.evolveTo) continue;
if (levelEvolveTo(ch) !== ch.evolveTo) {
delete ch.evolveTo;
continue;
}
return e;
}
return null;
}


export function evolveAskSteps(e) {
const ch = e.char;
return [
['showMon', ch.species],
['sfx', 'sparkle'],
['say', null, `…おや？\n${ch.name}の様子が…！`],
['choice', `${ch.name}をどうする？`, ['みまもる', 'とめる'], [
[['evolve', e.key, ch.evolveTo]],
[['evolveStop', e.key]],
]],
['showMon', null],
];
}

const stowText = (ids) => (ids.length ? `\n（${ids.map((id) => ITEMS[id]?.name || id).join('と')}は装備できないので、袋にしまった）` : '');


function tellParty(world, s, text) {
const p = partyOf(world, s);
if (!p || p.members.length < 2) return;
for (const sid of p.members) {
const m = sid !== s.id && world.sessions.get(sid);
if (m) world.send(m, { t: 'toast', text });
}
}

function afterChange(world, s) {
world.sendSelf(s);
const p = partyOf(world, s);
if (p) world.sendParty(p);
world.markDirty();
}


export function evolveScriptStep(world, s, op, key, to) {
const c = ensureCompanions(s.char);
const e = c.companions.find((x) => x.key === key && x.kind === 'monster');
if (!e) return [];
const name = e.char.name;
if (op === 'evolveStop') {
delete e.char.evolveTo;
world.markDirty();
return [['say', null, `あれ…？\n${name}の進化が止まった！`]];
}
if (e.char.evolveTo !== to || levelEvolveTo(e.char) !== to) {
delete e.char.evolveTo;
return [['say', null, `${name}の様子が、もとにもどった…。`]];
}
const r = evolveEntry(c, e, to);
if (!r.ok) return [];
afterChange(world, s);
tellParty(world, s, `${c.name}の${r.oldName}が${MONSTERS[to].name}に進化した！`);
return [
['sfx', 'sparkle'], ['flash'], ['showMon', to], ['sfx', 'join'],
['say', null, `おめでとう！\n${r.oldName}は${MONSTERS[to].name}に進化した！${stowText(r.stowed)}`],
];
}



export function useEvoStone(world, s, itemId, target, reply) {
const c = ensureCompanions(s.char);
const it = ITEMS[itemId];
const e = target ? c.companions.find((x) => x.kind === 'monster' && x.char === target) : null;
if (!e) return reply(false, `${target?.name || ''}に${it.name}を使っても、何も起こらなかった…`);
const to = stoneEvolveTo(e.char.species, itemId);
if (!to) return reply(false, `${e.char.name}に${it.name}を使っても、何も起こらなかった…`);
removeItem(c, itemId, 1);
const r = evolveEntry(c, e, to);
tellParty(world, s, `${c.name}の${r.oldName}が${MONSTERS[to].name}に進化した！`);
return reply(true, `${c.name}は${r.oldName}に${it.name}を使った！\n${r.oldName}の体が光に包まれた…！\n${r.oldName}は${MONSTERS[to].name}に進化した！${stowText(r.stowed)}`);
}
