













import { shiftHits } from './battle-hits.js?v=9cac4326539a';
import { Battle, allyFromCharacter, enemyFixedScale, agiFactor, effAgi, ATB, attackReach, reachFalloff } from './battle.js?v=9cac4326539a';
import { decideAlly, isTactic, normTactic } from './ai.js?v=9cac4326539a';
import { MONSTERS } from './data/monsters.js?v=9cac4326539a';
import { ABILITIES } from './data/abilities.js?v=9cac4326539a';
import { fullHeal, mpCost, computeStats } from './stats.js?v=9cac4326539a';
import { SNAP_KEYS } from './data/monarena.js?v=9cac4326539a';
import { scaleEnemy } from './data/treasure.js?v=9cac4326539a';

export { SNAP_KEYS };


export const MON_EVEN_LV = 50;

const ALLY_CRIT = 1 / 28 - 1 / 64;

const COMBO_WINDOW = 6000;
const NO_COMBO = () => ({ count: 0, actor: null, element: null, time: -99999 });

const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));


export function monFighterChar(char, { level = null, heal = true } = {}) {
const c = clone(char);
if (Number.isFinite(level) && level > 0) c.level = Math.floor(level);
c.status = {};
if (heal) fullHeal(c);
return c;
}


export function monAllyInit(char, { controller = null, auto = true, owner = null } = {}) {
const tac = normTactic(char.tactics) || 'balanced';
const manual = tac === 'manual';
return {
char, kind: 'monster',
controller: manual ? controller : null, auto: manual && controller ? !!auto : true,
tactics: manual ? 'balanced' : tac, tacBy: owner, manual,
};
}


export function addMonFoe(b, char, { controller = null, auto = true, owner = null, name = null } = {}) {
const t0 = normTactic(char.tactics);
const tac = isTactic(t0) && t0 !== 'manual' ? t0 : 'balanced';
const c = allyFromCharacter(char, { kind: 'monster', controller, auto: controller ? !!auto : true, tactics: tac, tacBy: owner });
const sp = c.mon || char.species;
Object.assign(c, {
side: 'enemy', foe: true, species: sp, baseName: name || c.name, name: name || c.name, letter: '',
size: MONSTERS[sp]?.size || MONSTERS[char.species]?.size, boss: false, metal: false, flying: false,
turns: 1, speed: 1, actions: [], used: {}, recent: [], telegraph: null,

revived: true,
crit: (c.crit || 0) + ALLY_CRIT,

use: null, hiraNew: [],
});
c.id = 'e' + (b.nextId++);
c.slot = b.combatants.filter((x) => x.side === 'enemy').length;
c.atb = b.rng.float(0, 35) + Math.max(0, Math.min(ATB.headMax, ATB.head * (agiFactor(effAgi(c)) - 0.8)));
if (c.atb >= 100) c.atb = 99.9;
b.combatants.push(c);
return c;
}


function foeView(b) {
return new Proxy(b, {
get(t, k) {
if (k === 'aliveAllies') return () => t.aliveEnemies();
if (k === 'aliveEnemies') return () => t.aliveAllies();
if (k === 'allies') return t.enemies;
if (k === 'enemies') return t.allies;

if (k === '_fightW') return t._fightWFoe;
const v = Reflect.get(t, k, t);
return typeof v === 'function' ? v.bind(t) : v;
},
set(t, k, v) {
if (k === '_fightW') t._fightWFoe = v;
else t[k] = v;
return true;
},
});
}

export class MonArenaBattle extends Battle {

constructor(opts = {}) {
super(opts);
this.monArena = true;

this.foeCombo = NO_COMBO();
const foes = opts.foes || [];

const taken = new Set(this.allies.map((a) => a.name));
const count = {};
for (const f of foes) count[f.char.name] = (count[f.char.name] || 0) + 1;
const seen = {};
for (const f of foes) {
const nm = f.char.name;
let name = nm;
if (count[nm] > 1 || taken.has(nm)) {
const i = seen[nm] = (seen[nm] ?? -1) + 1;
name = nm + 'ABCDEFGH'[i % 8];
}
addMonFoe(this, f.char, { ...f, name });
}
}

onReady(c) {
if (!c.foe) return super.onReady(c);

if (c.status.sleep || c.status.paralyze || c.status.prison || c.status.rift) return super.onReady(c);

if (c.controller && !c.auto && !c.status.confuse) {
c.ready = true;
this.emit({ t: 'ready', id: c.id });
return;
}
this.enqueue(c, { type: 'ai' });
}

command(actorId, cmd, controller) {
const c = this.get(actorId);
if (c?.foe && cmd && typeof cmd === 'object') cmd = { ...cmd, foeManual: true };
return super.command(actorId, cmd, controller);
}


foeDecide(c) {
return decideAlly(foeView(this), c);
}

perform(c, cmd, ev) {
if (c.foe && !cmd.confused) {

if (!cmd.foeManual && cmd.type === 'attack') cmd = this.foeDecide(c);

if (cmd.type === 'attack' && attackReach(c.weaponCat) !== 'enemy') {
ev.name = '攻撃';
this.multiAttack(c, cmd, ev, attackReach(c.weaponCat));
return undefined;
}

if (cmd.type === 'ability') {
const a = ABILITIES[cmd.id];
if (a && a.kind === 'monster') {
const cost = mpCost(c.penChar, cmd.id);
if (cost > c.mp) cmd = { type: 'attack', target: cmd.target };
else c.mp -= cost;
}
}
}
return super.perform(c, cmd, ev);
}

attackPlan(c, wanted) {
if (!c?.foe) return super.attackPlan(c, wanted);
const reach = attackReach(c.weaponCat);
const foes = this.sideOf(c, false).filter((x) => x.alive);
let list;
if (reach === 'enemies') list = foes;
else {
const t = this.peekTarget(c, 'enemy', wanted);
list = !t ? [] : reach === 'group' ? [t, ...foes.filter((x) => x !== t && x.mon && x.mon === t.mon)] : [t];
}
return list.map((t, i) => ({ t, mult: reach === 'enemy' ? 1 : reachFalloff(c.weaponCat, i) }));
}


comboMult(c) {
if (!c?.foe) return super.comboMult(c);
if (!this.cur) return 1;
if (this.cur.comboCount === undefined) {
const k = this.foeCombo;
const chain = k.actor && k.actor !== c.id && this.time - k.time <= COMBO_WINDOW;
this.cur.comboCount = chain ? k.count + 1 : 1;
}
const n = this.cur.comboCount;
return n >= 2 ? Math.min(1.25, 1.05 + 0.05 * (n - 1)) : 1;
}

afterDamage(c, ev, element) {
if (!c?.foe) {
if (c?.side === 'ally' && ev.dealt) this.foeCombo = NO_COMBO();
return super.afterDamage(c, ev, element);
}
this.combo = NO_COMBO();
if (!ev.dealt) return;
const n = ev.comboCount || 1;
if (n >= 2) {
ev.combo = n;
ev.lines.splice(1, 0, `れんけい${n}！`);
shiftHits(ev, 1, 1); // 第134回 B1: 何回も 当たった 文の しるしも ずらす（battle-hits.js）
}
this.foeCombo = { count: n, actor: c.id, element: element || 'phys', time: this.time };
}


targetsFor(c, a, cmd) {
if (c.foe && a.target === 'group') {
const t = this.peekTarget(c, 'enemy', cmd.target);
if (!t) return [];
const same = this.sideOf(c, false).filter((x) => x.alive && x !== t && x.mon && x.mon === t.mon);
return [t, ...same];
}
return super.targetsFor(c, a, cmd);
}


calcMagic(c, t, eff, powMult = 1, estimate = false) {
return super.calcMagic(c, t, eff, c?.foe ? powMult / enemyFixedScale(c) : powMult, estimate);
}

heal(c, t, eff, ev, powMult = 1) {
return super.heal(c, t, eff, ev, c?.foe ? powMult / enemyFixedScale(c) : powMult);
}

healAmountOf(c, eff, powMult = 1) {
return super.healAmountOf(c, eff, c?.foe ? powMult / enemyFixedScale(c) : powMult);
}
}



export function monRankFight(R, fight) {
const enemies = (R?.fights?.[fight] || []).slice();
const champ = fight === 2 ? enemies[0] || null : null;
const L = R.foeLv || R.lv;
const enemyMod = (m) => scaleEnemy(m, L + (m.species === champ ? R.champLv || 0 : 0), m.species === champ ? R.champPow || 1 : 1, { curve: true });
return { enemies, enemyMod, champ };
}



export function monSnapshot(entry) {
const ch = entry?.char;
if (!ch || !ch.species || !MONSTERS[ch.species]) return null;
const out = { key: String(entry.key) };
for (const k of SNAP_KEYS) if (ch[k] !== undefined && ch[k] !== null) out[k] = clone(ch[k]);
out.level = Math.max(1, Math.floor(Number(ch.level) || 1));
out.name = String(ch.name || MONSTERS[ch.species].name).slice(0, 12);
return out;
}


export function snapChar(snap, ownerId = '', { level = null } = {}) {
if (!snap?.species || !MONSTERS[snap.species]) return null;
const c = {
id: `snap:${ownerId}:${snap.key}`, look: null, job: null, jobs: {},
equip: { weapon: null, armor: null, shield: null, head: null, acc: null },
items: [], seeds: {}, status: {}, flags: {}, tactics: 'balanced', exp: 0,
};
for (const k of SNAP_KEYS) if (snap[k] !== undefined) c[k] = clone(snap[k]);
c.equip = { weapon: null, armor: null, shield: null, head: null, acc: null, ...(c.equip && typeof c.equip === 'object' ? c.equip : {}) };
c.level = Math.max(1, Math.floor(Number(level) || Number(c.level) || 1));
c.name = String(c.name || MONSTERS[c.species].name);
fullHeal(c);
return c;
}


export function monStatRow(char) {
const st = computeStats(char);
return { hp: st.maxHp, mp: st.maxMp, atk: st.atk, def: st.dfn, agi: st.agi };
}
