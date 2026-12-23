




import { TACTICS, isTactic } from '../ai.js?v=920969a41edb';
import { partyOf, companionOf, ensureCompanions } from './party.js?v=920969a41edb';

import { ABILITIES } from '../data/abilities.js?v=920969a41edb';
import { learnedAbilities } from '../stats.js?v=920969a41edb';
import { abilityLabel } from '../ability-label.js?v=920969a41edb';
import { offList, setOffList, toggleOffList, sameNameOff } from '../cmd-off.js?v=920969a41edb';

export function battleTactics(world, s, ctx, msg) {
const b = ctx.battle;
const no = (text) => {
world.send(s, { t: 'menuRes', ok: false, text });
return { ok: false, reason: text };
};
const t = isTactic(msg.tactics) ? String(msg.tactics) : null;
const a = b.get(String(msg.actor || ''));
const who = a && ctx.actorMap[a.id];
if (!t || !a || a.side !== 'ally' || a.fled || !who || b.over) return no('作戦は変えられない');
const self = who.type === 'human' && who.sid === s.id;
const own = who.type === 'support' && who.owner === s.char.id;
if (!self && !own) return no(`${a.name}の作戦は変えられない`);
if (self && t === 'manual') return no('自分の作戦に「命令させろ」はない');

if (self) s.char.tactics = t;
else {
const e = companionOf(ensureCompanions(s.char), who.key);
if (e) e.char.tactics = t;
if (who.char) who.char.tactics = t;
who.manual = t === 'manual' || ctx.wagonStandIn === who.key;
}

a.tactics = t === 'manual' ? 'balanced' : t;
a.manualTac = t === 'manual';
if (own) {

const standIn = ctx.wagonStandIn === who.key;
if (t === 'manual' && !a.controller) {

a.controller = s.id;
a.auto = !!s.char.battleSettings?.auto;
} else if (t !== 'manual' && a.controller === s.id && !standIn) {

a.controller = null;
b.setAuto(a.id, true);
}
}
b.emit({ t: 'tactics', id: a.id, tactics: t, controller: a.controller || null, auto: !!a.auto });
world.send(s, { t: 'menuRes', ok: true, text: `${a.name}の作戦を「${TACTICS[t].name}」にした。` });
world.sendSelf(s);
const p = partyOf(world, s);
if (p) world.sendParty(p);
world.markDirty();
return { ok: true };
}







export function battleAutoOff(world, s, ctx, msg) {
const b = ctx.battle;
const no = (text) => {
world.send(s, { t: 'menuRes', ok: false, text });
return { ok: false, reason: text };
};
const req = msg.autoOff && typeof msg.autoOff === 'object' ? msg.autoOff : {};
const op = req.op === 'on' || req.op === 'off' ? req.op : null;
const a = b.get(String(msg.actor || ''));
const who = a && ctx.actorMap?.[a.id];
if (!op || !a || a.side !== 'ally' || a.fled || !who || b.over || ctx.tactics) return no('今はかえられない');
const self = who.type === 'human' && who.sid === s.id;
const own = who.type === 'support' && who.owner === s.char.id;
if (!self && !own) return no(`${a.name}の技はかえられない`);
const chars = self ? [s.char] : [...new Set([companionOf(ensureCompanions(s.char), who.key)?.char, who.char].filter(Boolean))];
if (!chars.length) return no('今はかえられない');
const c0 = chars[0];
const id = String(req.id || '');
if (!ABILITIES[id] || !(a.abilities || []).includes(id)) return no('');

const list = toggleOffList(offList(c0), learnedAbilities(c0), op, id);
if (!list) return no('');
for (const ch of chars) setOffList(ch, list);
a.autoOff = sameNameOff(list, a.abilities);
a.cmdOff = a.autoOff.slice();
b.emit({ t: 'autoOff', id: a.id, autoOff: a.autoOff.slice() });
const name = abilityLabel(id, c0);
world.send(s, { t: 'menuRes', ok: true, text: op === 'off' ? `${a.name}は、${name}を使わない。` : `${a.name}は、${name}を使う。` });
world.sendSelf(s);
const p = partyOf(world, s);
if (p) world.sendParty(p);
world.markDirty();
return { ok: true };
}
