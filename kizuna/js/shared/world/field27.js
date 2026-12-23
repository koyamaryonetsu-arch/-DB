








import { MAPS } from '../maps/index.js?v=fa5bfdad8296';
import { ABILITIES } from '../data/abilities.js?v=fa5bfdad8296';
import { ITEMS } from '../data/items.js?v=fa5bfdad8296';
import { AURA_NAMES, LURE } from '../data/abilities-field27.js?v=fa5bfdad8296';
import { mpCost, itemCount, removeItem } from '../stats.js?v=fa5bfdad8296';
import { partyOf } from './party.js?v=fa5bfdad8296';
import { isDungeonMap, dungeonExit } from './escape.js?v=fa5bfdad8296';
import { secretEscape } from './secret.js?v=fa5bfdad8296';
import { SD_NAME } from '../data/secret.js?v=fa5bfdad8296';
import { warpParty } from './travel.js?v=fa5bfdad8296';
import { rollGroup } from './monsters.js?v=fa5bfdad8296';
import { ENCOUNTER_TABLES } from '../data/encounters.js?v=fa5bfdad8296';
import { MONSTERS } from '../data/monsters.js?v=fa5bfdad8296';


export const FIELD27_EFFECTS = new Set(['exit', 'repel', 'lure']);


export function auraOf(s, now) {
if (!s) return null;
if (s.lureUntil > now) return 'lure';
if (s.repelUntil > now) return 'repel';
return null;
}
export const lureOn = (s, now) => !!s && s.lureUntil > now;



export function lureGroup(world, sym) {
const table = ENCOUNTER_TABLES[sym.table];
if (!table || !Array.isArray(sym.group) || sym.sp === 'kirakira') return sym.group;
const power = (g) => g.reduce((a, sp) => a + (MONSTERS[sp]?.exp || 0), 0);
let best = sym.group;
for (let i = 1; i < LURE.strong; i++) {
const g = rollGroup(world.rng, sym.table);
if (power(g) > power(best)) best = g;
}
return best;
}


function auraTargets(world, s) {
const out = [s];
const p = partyOf(world, s);
for (const sid of p?.members || []) {
const m = world.sessions.get(sid);
if (m && m !== s && m.inWorld && m.char && m.map === s.map) out.push(m);
}
return out;
}


export function setAura(world, s, kind, seconds, name) {
const now = world.now();
const until = now + seconds * 1000;
const people = auraTargets(world, s);
for (const m of people) {
if (kind === 'lure') {
m.lureUntil = until;
m.repelUntil = 0;
} else {
m.repelUntil = until;
m.lureUntil = 0;
}
m.char.aura = { kind, until, name: name || AURA_NAMES[kind] };
if (m !== s) {
world.sendSelf(m);
world.send(m, { t: 'toast', text: kind === 'lure' ? `${s.char.name}の${name}で、魔物がどんどん寄ってくる…！` : `${s.char.name}の${name}で、弱い魔物が近よらなくなった。` });
}
}
world.markDirty?.();
return people.length;
}

const auraText = (kind, before) => {
const swap = before && before !== kind ? (kind === 'lure' ? '\n（魔物よけの力は消えた）' : '\n（魔物よせの力は消えた）') : '';
return kind === 'lure' ? `しばらく魔物がよく出て、強い魔物の組も出やすくなる！${swap}` : `しばらく弱い魔物が寄ってこない。${swap}`;
};


export function useAuraItem(world, s, id, reply) {
const c = s.char;
const it = ITEMS[id];
if (!it || itemCount(c, id) < 1) return reply(false, '持っていない');
const kind = it.effect.type;
const before = auraOf(s, world.now());
removeItem(c, id, 1);
const n = setAura(world, s, kind, it.effect.seconds, it.name);
const head = kind === 'lure' ? `${c.name}は${it.name}をふいた！\nピィーーッ…！` : `${c.name}は${it.name}をふりまいた！`;
return reply(true, `${head}\n${auraText(kind, before)}${n > 1 ? '\n（一緒にいる家族にも効く）' : ''}`);
}


export function castField27(world, s, caster, id, reply) {
const a = ABILITIES[id];
const type = a.effect?.type;
const head = `${caster.name}は${a.name}を唱えた！`;
if (type === 'exit') {

const here = MAPS[s.map];
if (!isDungeonMap(here)) return reply(false, `${head}\nしかし、何も起こらなかった…\n（${a.name}は、洞窟や塔の中で使う呪文）`);

if (here.sd?.floor) {
const cost = mpCost(caster, id);
if (caster.mp < cost) return reply(false, 'MPが足りない！');
caster.mp -= cost;
const note = secretEscape(world, s, a.name);
return reply(true, `${head}\nまばゆい光に包まれて、${SD_NAME}の入口へもどってきた！\n${note}`);
}
if (here.noEscape) return reply(false, `${head}\nしかし、不思議な力にはばまれて、何も起こらなかった！\n（${here.noEscapeHint || '来た道を歩いてもどろう'}）`);
const to = dungeonExit(world, s);
if (!to) return reply(false, `${head}\nしかし、出口が見つからない…`);
const cost = mpCost(caster, id);
if (caster.mp < cost) return reply(false, 'MPが足りない！');
caster.mp -= cost;

warpParty(world, s, to);
return reply(true, `${head}\nまばゆい光に包まれて、${here.name.split('　')[0]}の外へもどってきた！`);
}
if (type === 'repel' || type === 'lure') {
const cost = mpCost(caster, id);
if (caster.mp < cost) return reply(false, 'MPが足りない！');
const before = auraOf(s, world.now());
caster.mp -= cost;
const n = setAura(world, s, type, a.effect.seconds, a.name);
return reply(true, `${head}\n${auraText(type, before)}${n > 1 ? '\n（一緒にいる家族にも効く）' : ''}`);
}
return reply(false, '今は使えない');
}
